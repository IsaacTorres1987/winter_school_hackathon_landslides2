/* The map: MapLibre GL JS on OpenFreeMap vector tiles, with terrain and
 * Sentinel-2 imagery. No API key needed. Results reach the map as feature
 * state, so moving a slider recolours 3,000 cells without rebuilding them.
 */
(function () {
  'use strict';
  const LST = window.LST, M = LST.model, U = LST.ui, D = window.LST_DATA;
  const { state, R } = U;

  const STYLE = 'https://tiles.openfreemap.org/styles/positron';
  const TERRARIUM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
  const S2 = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg';
  const DEM_ATTR = 'Terrain: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Tilezen / AWS Open Data</a>';
  const S2_ATTR = '<a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless</a> by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2020)';

  const b = D.region.bbox, pb = D.pilot.bbox;
  const EU_BOUNDS = [[b[1], b[0]], [b[3], b[2]]];
  const PILOT_BOUNDS = [[pb[1], pb[0]], [pb[3], pb[2]]];
  const STEP = M.STEP;

  // Sequential ramps: one hue each, light to dark (validated with the dataviz checks).
  const RAMP = {
    hazard: ['#ffedea', '#fed2c9', '#fdb2a2', '#fd8771', '#f4543a', '#d33318', '#ac1d02', '#811402', '#5c0e03'],
    rain: ['#eef5fe', '#cce3fd', '#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac', '#0e3d7e', '#0a2a5a'],
    ground: ['#ffefe1', '#f6d8bf', '#e9be9a', '#d8a171', '#be844f', '#a16933', '#854f15', '#653907', '#492702'],
    people: ['#f4efff', '#e3d6fe', '#d1b9ff', '#bc97fc', '#a278e4', '#875cc6', '#6d41a9', '#522d81', '#3d1569'],
  };
  const STOPS = {
    hazard: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1],
    rain: [0, 20, 40, 60, 90, 120, 160, 220, 300],
    ground: [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5],
    people: [3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7],
  };
  const CLASS_COLOR = ['match', ['coalesce', ['feature-state', 'c'], 0], 2, U.CLS.RED.color, 1, U.CLS.AMBER.color, U.CLS.GREEN.color];

  let map = null, ready = false, stormMarker = null, pilotPin = null, tip = null;
  let hoverCell = null, hoverAsset = null, hoverZone = null, dragging = false;
  const prev = { h: null, c: null, r: null };

  function interp(input, key) {
    const e = ['interpolate', ['linear'], input];
    STOPS[key].forEach((s, i) => e.push(s, RAMP[key][i]));
    return e;
  }

  // ---- GeoJSON from the bundle --------------------------------------------------
  function rect(lat, lon, dlat, dlon) {
    return [[[lon, lat], [lon + dlon, lat], [lon + dlon, lat + dlat], [lon, lat + dlat], [lon, lat]]];
  }
  function cellsGeo() {
    const C = D.cells, f = [];
    for (let i = 0; i < C.id.length; i++) {
      f.push({ type: 'Feature', id: i + 1, properties: { s: C.susc[i], lp: Math.log10(Math.max(1, C.pop[i])) },
        geometry: { type: 'Polygon', coordinates: rect(C.lat[i], C.lon[i], STEP, STEP) } });
    }
    return { type: 'FeatureCollection', features: f };
  }
  function centersGeo() {
    const C = D.cells, f = [];
    for (let i = 0; i < C.id.length; i++) {
      f.push({ type: 'Feature', id: i + 1, properties: {}, geometry: { type: 'Point', coordinates: [C.lon[i] + STEP / 2, C.lat[i] + STEP / 2] } });
    }
    return { type: 'FeatureCollection', features: f };
  }
  function pilotFrameGeo() {
    const i = M.PILOT_INDEX, C = D.cells;
    return { type: 'FeatureCollection', features: [
      { type: 'Feature', properties: { k: 'cell' }, geometry: { type: 'Polygon', coordinates: rect(C.lat[i], C.lon[i], STEP, STEP) } },
      { type: 'Feature', properties: { k: 'valley' }, geometry: { type: 'Polygon', coordinates: rect(pb[0], pb[1], pb[2] - pb[0], pb[3] - pb[1]) } },
    ] };
  }
  function zonesGeo() {
    return { type: 'FeatureCollection', features: D.zones.map((z, i) => ({ type: 'Feature', id: i + 1,
      properties: { zid: z.zone_id, s: z.susceptibility },
      geometry: { type: 'Polygon', coordinates: rect(z.lat_min, z.lon_min, z.lat_max - z.lat_min, z.lon_max - z.lon_min) } })) };
  }
  const isLine = a => a.lat2 !== '' && a.lat2 !== null && a.lat2 !== undefined;
  function assetsGeo() {
    return { type: 'FeatureCollection', features: D.assets.map((a, i) => ({ type: 'Feature', id: i + 1,
      properties: { aid: a.asset_id, name: a.name, kind: isLine(a) ? 'line' : 'point', type: a.type },
      geometry: isLine(a) ? { type: 'LineString', coordinates: [[a.lon, a.lat], [a.lon2, a.lat2]] } : { type: 'Point', coordinates: [a.lon, a.lat] } })) };
  }
  function assetLabelsGeo() {
    return { type: 'FeatureCollection', features: D.assets.map((a, i) => {
      const [lat, lon] = M.midpoint(a);
      return { type: 'Feature', id: i + 1, properties: { name: shortName(a.name), kind: isLine(a) ? 'line' : 'point' }, geometry: { type: 'Point', coordinates: [lon, lat] } };
    }) };
  }
  const shortName = n => n.replace(/, segment (\d)/, ' $1');
  const pointsGeo = (rows, idKey) => ({ type: 'FeatureCollection', features: rows.map((r, i) => ({ type: 'Feature', id: i + 1,
    properties: { rid: r[idKey], label: r[idKey] }, geometry: { type: 'Point', coordinates: [r.lon, r.lat] } })) });
  const ASSET_INDEX = Object.fromEntries(D.assets.map((a, i) => [a.asset_id, i + 1]));

  function circleGeo(lat, lon, rkm) {
    const pts = [];
    for (let k = 0; k <= 72; k++) {
      const t = (k / 72) * 2 * Math.PI;
      const dlat = (rkm / 111.32) * Math.sin(t);
      const dlon = (rkm / (111.32 * Math.cos((lat + dlat) * Math.PI / 180))) * Math.cos(t);
      pts.push([lon + dlon, lat + dlat]);
    }
    return { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [pts] } }] };
  }

  // Small symbol images drawn on a canvas: past landslides (triangle), boreholes (square).
  function glyph(kind, fill) {
    const s = 44, c = document.createElement('canvas');
    c.width = c.height = s;
    const g = c.getContext('2d');
    g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.fillStyle = fill; g.lineJoin = 'round';
    g.beginPath();
    if (kind === 'triangle') { g.moveTo(s / 2, 5); g.lineTo(s - 5, s - 7); g.lineTo(5, s - 7); g.closePath(); }
    else { g.rect(9, 9, s - 18, s - 18); }
    g.stroke(); g.fill();
    if (kind === 'square') { g.fillStyle = '#ffffff'; g.fillRect(s / 2 - 2.5, 14, 5, s - 28); }
    return g.getImageData(0, 0, s, s);
  }

  // ---- set-up ---------------------------------------------------------------------------
  function init(container) {
    if (!window.maplibregl) { offline(container); return null; }
    map = new maplibregl.Map({
      container, style: STYLE, bounds: EU_BOUNDS, fitBoundsOptions: { padding: 24 },
      attributionControl: false, maxPitch: 72, dragRotate: true, touchPitch: true,
    });
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric', maxWidth: 110 }), 'bottom-right');
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
    tip = document.createElement('div');
    tip.className = 'map-tip';
    tip.setAttribute('role', 'tooltip');
    container.appendChild(tip);
    map.on('style.load', () => {
      try { map.setProjection({ type: 'globe' }); } catch (e) { /* older engine: mercator */ }
      addLayers();
      if (state.level === 'europe') goEurope(false);
      ready = true;
      refresh(true);
      document.dispatchEvent(new CustomEvent('lst:map-ready'));
    });
    map.on('error', e => { if (e && e.error) console.warn('[map]', e.error.message || e.error); });
    return map;
  }

  function offline(container) {
    container.classList.add('map-offline');
    container.innerHTML = '<div class="offline-card">' + U.icon('globe') + '<h3>The map needs an internet connection</h3><p>It loads MapLibre and the map tiles from the web. The simulation, alerts and tables still work.</p></div>';
  }

  function firstSymbolId() {
    const l = map.getStyle().layers.find(x => x.type === 'symbol');
    return l ? l.id : undefined;
  }

  function addLayers() {
    const before = map.getLayer('waterway') ? 'waterway' : firstSymbolId();
    const labels = firstSymbolId();
    map.addSource('sat', { type: 'raster', tiles: [S2], tileSize: 256, maxzoom: 15, attribution: S2_ATTR });
    map.addSource('dem', { type: 'raster-dem', tiles: [TERRARIUM], encoding: 'terrarium', tileSize: 256, maxzoom: 14, attribution: DEM_ATTR });
    map.addSource('dem3d', { type: 'raster-dem', tiles: [TERRARIUM], encoding: 'terrarium', tileSize: 256, maxzoom: 14 });
    map.addSource('cells', { type: 'geojson', data: cellsGeo() });
    map.addSource('centers', { type: 'geojson', data: centersGeo() });
    map.addSource('pilot-frame', { type: 'geojson', data: pilotFrameGeo() });
    map.addSource('zones', { type: 'geojson', data: zonesGeo() });
    map.addSource('assets', { type: 'geojson', data: assetsGeo() });
    map.addSource('asset-labels', { type: 'geojson', data: assetLabelsGeo() });
    map.addSource('boreholes', { type: 'geojson', data: pointsGeo(D.boreholes, 'borehole_id') });
    map.addSource('landslides', { type: 'geojson', data: pointsGeo(D.landslides, 'event_id') });
    map.addSource('storm', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addImage('g-slide', glyph('triangle', '#8a3b12'), { pixelRatio: 2 });
    map.addImage('g-bh', glyph('square', '#1d4e5f'), { pixelRatio: 2 });

    const firstFill = map.getStyle().layers.find(x => x.type === 'fill');
    map.addLayer({ id: 'sat', type: 'raster', source: 'sat', layout: { visibility: 'none' }, paint: { 'raster-fade-duration': 150 } }, firstFill ? firstFill.id : before);
    map.addLayer({ id: 'hillshade', type: 'hillshade', source: 'dem', layout: { visibility: 'none' },
      paint: { 'hillshade-exaggeration': 0.45, 'hillshade-shadow-color': '#3b4a5c', 'hillshade-highlight-color': '#ffffff', 'hillshade-accent-color': '#55667a' } }, before);

    // data fills sit under the water, so the sea masks the edge of the grid
    map.addLayer({ id: 'cells-fill', type: 'fill', source: 'cells', paint: { 'fill-color': CLASS_COLOR, 'fill-opacity': 0.7, 'fill-antialias': false } }, before);
    map.addLayer({ id: 'zones-fill', type: 'fill', source: 'zones', layout: { visibility: 'none' }, paint: { 'fill-color': '#fff', 'fill-opacity': 0.5, 'fill-antialias': false } }, before);
    if (map.getLayer('water') && map.getLayer('waterway')) map.moveLayer('water', 'waterway');

    map.addLayer({ id: 'zones-line', type: 'line', source: 'zones', layout: { visibility: 'none' }, minzoom: 10.5,
      paint: { 'line-color': '#ffffff', 'line-width': 0.6, 'line-opacity': 0.55 } }, labels);
    map.addLayer({ id: 'cells-hover', type: 'line', source: 'cells', filter: ['==', ['id'], -1], paint: { 'line-color': '#142033', 'line-width': 1.2 } }, labels);
    map.addLayer({ id: 'cells-sel', type: 'line', source: 'cells', filter: ['==', ['id'], -1], paint: { 'line-color': '#142033', 'line-width': 2.6 } }, labels);
    map.addLayer({ id: 'hot', type: 'circle', source: 'centers', layout: { visibility: 'none' },
      paint: {
        'circle-color': CLASS_COLOR,
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, ['match', ['coalesce', ['feature-state', 'c'], 0], 2, 3.6, 1, 2.6, 0], 7, ['match', ['coalesce', ['feature-state', 'c'], 0], 2, 8, 1, 6, 0]],
        'circle-stroke-color': '#ffffff', 'circle-stroke-width': ['match', ['coalesce', ['feature-state', 'c'], 0], 0, 0, 1.2],
      } }, labels);
    map.addLayer({ id: 'pilot-cell', type: 'line', source: 'pilot-frame', filter: ['==', ['get', 'k'], 'cell'],
      paint: { 'line-color': '#12355b', 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 1.6, 8, 3], 'line-dasharray': [2, 1.2] } }, labels);
    map.addLayer({ id: 'pilot-valley', type: 'line', source: 'pilot-frame', filter: ['==', ['get', 'k'], 'valley'], minzoom: 7,
      paint: { 'line-color': '#12355b', 'line-width': 1.4, 'line-opacity': 0.7, 'line-dasharray': [3, 2] } }, labels);
    map.addLayer({ id: 'storm-fill', type: 'fill', source: 'storm', paint: { 'fill-color': '#1f6feb', 'fill-opacity': 0.07 } }, labels);
    map.addLayer({ id: 'storm-line', type: 'line', source: 'storm', paint: { 'line-color': '#1f6feb', 'line-width': 1.6, 'line-dasharray': [2, 2] } }, labels);

    // level 2: the valley
    const vis = { visibility: 'none' };
    map.addLayer({ id: 'asset-sel-line', type: 'line', source: 'assets', filter: ['all', ['==', ['get', 'kind'], 'line'], ['==', ['id'], -1]],
      layout: Object.assign({ 'line-cap': 'round' }, vis), paint: { 'line-color': '#142033', 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 11, 15, 20], 'line-opacity': 0.9 } });
    map.addLayer({ id: 'asset-casing', type: 'line', source: 'assets', filter: ['==', ['get', 'kind'], 'line'],
      layout: Object.assign({ 'line-cap': 'round', 'line-join': 'round' }, vis), paint: { 'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 7, 15, 14] } });
    map.addLayer({ id: 'asset-line', type: 'line', source: 'assets', filter: ['==', ['get', 'kind'], 'line'],
      layout: Object.assign({ 'line-cap': 'round', 'line-join': 'round' }, vis),
      paint: { 'line-color': CLASS_COLOR, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 4, 15, 8.5] } });
    map.addLayer({ id: 'landslides', type: 'symbol', source: 'landslides',
      layout: Object.assign({ 'icon-image': 'g-slide', 'icon-size': ['interpolate', ['linear'], ['zoom'], 10, 0.7, 14, 1.1], 'icon-allow-overlap': true }, vis) });
    map.addLayer({ id: 'boreholes', type: 'symbol', source: 'boreholes',
      layout: Object.assign({ 'icon-image': 'g-bh', 'icon-size': ['interpolate', ['linear'], ['zoom'], 10, 0.7, 14, 1.1], 'icon-allow-overlap': true }, vis) });
    map.addLayer({ id: 'asset-point', type: 'circle', source: 'assets', filter: ['==', ['get', 'kind'], 'point'], layout: vis,
      paint: {
        'circle-color': CLASS_COLOR,
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 6.5, 15, 13],
        'circle-stroke-color': ['case', ['boolean', ['feature-state', 'sel'], false], '#142033', '#ffffff'],
        'circle-stroke-width': ['case', ['boolean', ['feature-state', 'sel'], false], 4, 2.5],
      } });
    map.addLayer({ id: 'asset-label', type: 'symbol', source: 'asset-labels', minzoom: 11, layout: Object.assign({
      'text-field': ['get', 'name'], 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 11, 11, 15, 14],
      'text-offset': ['case', ['==', ['get', 'kind'], 'point'], ['literal', [0, 1.35]], ['literal', [0, 1.1]]], 'text-anchor': 'top',
      'text-max-width': 9, 'text-padding': 4, 'symbol-sort-key': ['case', ['==', ['get', 'kind'], 'point'], 0, 1],
    }, vis), paint: { 'text-color': '#142033', 'text-halo-color': 'rgba(255,255,255,0.96)', 'text-halo-width': 1.8 } });

    bindEvents();
  }

  // ---- interaction -----------------------------------------------------------------------------
  function showTip(e, html) {
    tip.innerHTML = html;
    tip.style.display = 'block';
    const w = tip.offsetWidth, h = tip.offsetHeight, cw = map.getContainer().clientWidth;
    let x = e.point.x + 14, y = e.point.y + 14;
    if (x + w > cw - 8) x = e.point.x - w - 14;
    if (y + h > map.getContainer().clientHeight - 8) y = e.point.y - h - 14;
    tip.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  }
  function hideTip() { if (tip) tip.style.display = 'none'; }

  function cellTip(i) {
    const C = D.cells, sc = R.screen, c = U.CLS_BY_CODE[sc.cls[i]];
    if (U.isCitizen()) return '<b>' + U.esc(C.near[i]) + '</b><div>' + U.badge(c, { small: true }) + '</div>';
    return '<b>' + U.esc(C.near[i]) + '</b><span class="tip-id">' + C.id[i] + '</span>' +
      '<div class="tip-row">' + U.badge(c, { small: true }) + '</div>' +
      '<dl><dt>Hazard</dt><dd>' + sc.hazard[i].toFixed(2) + '</dd><dt>Risk</dt><dd>' + sc.risk[i].toFixed(2) + '</dd>' +
      '<dt>Rain 72 h</dt><dd>' + U.fmt.mm(sc.rain[i]) + '</dd><dt>Dry days</dt><dd>' + Math.round(sc.dry[i]) + '</dd>' +
      '<dt>Ground</dt><dd>' + C.susc[i].toFixed(1) + ' / 5</dd><dt>People</dt><dd>' + U.fmt.people(C.pop[i]) + '</dd></dl>' +
      (i === M.PILOT_INDEX ? '<div class="tip-hint">Pilot valley inside: click to open it</div>' : '');
  }

  function bindEvents() {
    map.on('mousemove', 'cells-fill', e => {
      if (state.level !== 'europe' || dragging || !e.features.length) return;
      const id = e.features[0].id;
      map.getCanvas().style.cursor = 'pointer';
      if (hoverCell !== id) { hoverCell = id; map.setFilter('cells-hover', ['==', ['id'], id]); }
      showTip(e, cellTip(id - 1));
    });
    map.on('mouseleave', 'cells-fill', () => {
      hoverCell = null; map.setFilter('cells-hover', ['==', ['id'], -1]);
      map.getCanvas().style.cursor = ''; hideTip();
    });
    map.on('click', 'cells-fill', e => {
      if (state.level !== 'europe' || !e.features.length) return;
      const i = e.features[0].id - 1;
      if (i === M.PILOT_INDEX && state.selCell === i) { LST.app.goPilot(); return; }
      U.set({ selCell: i }, { recompute: false });
    });

    const assetMove = e => {
      if (state.level !== 'pilot' || !e.features.length) return;
      const f = e.features[0];
      map.getCanvas().style.cursor = 'pointer';
      hoverAsset = f.properties.aid;
      const r = R.byId[hoverAsset], a = r.asset, c = U.shownClass(a.asset_id);
      showTip(e, '<b>' + U.esc(a.name) + '</b><div class="tip-row">' + U.badge(c, { small: true }) + '</div>' +
        (U.isCitizen() ? '<div class="tip-msg">' + U.esc(M.citizenMessage(a.type, c)) + '</div>'
          : '<dl><dt>Hazard</dt><dd>' + r.hazard.toFixed(2) + '</dd><dt>Risk</dt><dd>' + r.risk.toFixed(2) + '</dd><dt>Confidence</dt><dd>' + U.fmt.pct(r.confidence) + '</dd></dl>'));
    };
    const assetLeave = () => { hoverAsset = null; map.getCanvas().style.cursor = ''; hideTip(); };
    const assetClick = e => { if (state.level === 'pilot' && e.features.length) U.set({ selAsset: e.features[0].properties.aid }, { recompute: false }); };
    ['asset-line', 'asset-point'].forEach(id => {
      map.on('mousemove', id, assetMove); map.on('mouseleave', id, assetLeave); map.on('click', id, assetClick);
    });

    map.on('mousemove', 'zones-fill', e => {
      if (state.level !== 'pilot' || hoverAsset || !e.features.length || U.isCitizen()) return;
      const p = e.features[0].properties, z = R.zh[p.zid];
      hoverZone = p.zid;
      showTip(e, '<b>Zone ' + p.zid + '</b><dl><dt>Ground</dt><dd>class ' + p.s + ' / 5</dd><dt>Hazard</dt><dd>' + z.hazard.toFixed(2) + '</dd><dt>Rain 72 h</dt><dd>' + U.fmt.mm(z.rain) + '</dd><dt>Dry days</dt><dd>' + Math.round(z.dry) + '</dd></dl>');
    });
    map.on('mouseleave', 'zones-fill', () => { hoverZone = null; if (!hoverAsset) hideTip(); });
    ['landslides', 'boreholes'].forEach(id => {
      map.on('mousemove', id, e => {
        if (state.level !== 'pilot' || !e.features.length) return;
        map.getCanvas().style.cursor = 'default';
        const rid = e.features[0].properties.rid;
        if (id === 'landslides') {
          const ev = D.landslides.find(x => x.event_id === rid);
          showTip(e, '<b>Past landslide ' + rid + '</b><div>' + U.esc(ev.kind) + ', ' + U.fmt.date(ev.date) + '</div><div class="tip-hint">From the landslide inventory (example)</div>');
        } else {
          const bh = D.boreholes.find(x => x.borehole_id === rid);
          showTip(e, '<b>Borehole ' + rid + '</b><div>' + U.esc(bh.soil.replace(/_/g, ' ')) + ', bedrock at ' + bh.depth_to_bedrock_m + ' m</div><div class="tip-hint">Linked by URL, not copied</div>');
        }
      });
      map.on('mouseleave', id, () => { map.getCanvas().style.cursor = ''; hideTip(); });
    });
    map.on('movestart', hideTip);
  }

  // ---- paint by mode ------------------------------------------------------------------------
  function cellPaint() {
    const m = state.colorBy;
    if (m === 'class') return [CLASS_COLOR, ['match', ['coalesce', ['feature-state', 'c'], 0], 2, 0.74, 1, 0.66, 0.08]];
    if (m === 'hazard') return [interp(['coalesce', ['feature-state', 'h'], 0], 'hazard'), 0.78];
    if (m === 'rain') return [interp(['coalesce', ['feature-state', 'r'], 0], 'rain'), 0.78];
    if (m === 'ground') return [interp(['get', 's'], 'ground'), 0.74];
    return [interp(['get', 'lp'], 'people'), 0.74];
  }
  function zonePaint() {
    const m = state.zoneColorBy;
    if (m === 'rain') return interp(['coalesce', ['feature-state', 'r'], 0], 'rain');
    if (m === 'ground') return interp(['get', 's'], 'ground');
    return interp(['coalesce', ['feature-state', 'h'], 0], 'hazard');
  }

  function setVis(id, on) {
    if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
  }

  const BASE_FILLS = ['park', 'water', 'landcover_ice_shelf', 'landcover_glacier', 'landuse_residential', 'landcover_wood', 'building', 'aeroway-area', 'road_area_pier'];
  function applyBasemap() {
    const sat = state.basemap === 'satellite';
    setVis('sat', sat);
    setVis('hillshade', state.basemap === 'terrain' || (state.level === 'pilot' && !sat));
    BASE_FILLS.forEach(id => setVis(id, !sat));
    if (map.getLayer('background')) map.setPaintProperty('background', 'background-opacity', sat ? 0 : 1);
    map.setPaintProperty('hillshade', 'hillshade-exaggeration', state.level === 'pilot' ? 0.6 : 0.42);
  }

  // ---- results -> map -----------------------------------------------------------------------
  function applyCells() {
    const sc = R.screen, n = M.NC;
    const first = !prev.h;
    if (first) { prev.h = new Float64Array(n).fill(-1); prev.c = new Int8Array(n).fill(-1); prev.r = new Float64Array(n).fill(-1); }
    for (let i = 0; i < n; i++) {
      const h = sc.hazard[i], c = sc.cls[i], r = Math.round(sc.rain[i] * 10) / 10;
      if (h === prev.h[i] && c === prev.c[i] && r === prev.r[i]) continue;
      prev.h[i] = h; prev.c[i] = c; prev.r[i] = r;
      map.setFeatureState({ source: 'cells', id: i + 1 }, { h, c, r });
      map.setFeatureState({ source: 'centers', id: i + 1 }, { c });
    }
  }
  function applyPilot() {
    D.zones.forEach((z, i) => {
      const v = R.zh[z.zone_id];
      map.setFeatureState({ source: 'zones', id: i + 1 }, { h: v.hazard, r: v.rain });
    });
    D.assets.forEach((a, i) => {
      map.setFeatureState({ source: 'assets', id: i + 1 }, { c: M.CODE[U.shownClass(a.asset_id)], sel: state.selAsset === a.asset_id });
    });
    const sel = state.selAsset ? ASSET_INDEX[state.selAsset] : -1;
    map.setFilter('asset-sel-line', ['all', ['==', ['get', 'kind'], 'line'], ['==', ['id'], sel]]);
  }

  function applyLevel() {
    const eu = state.level === 'europe';
    setVis('cells-fill', true);
    map.setPaintProperty('cells-fill', 'fill-opacity-transition', { duration: 400 });
    setVis('hot', eu && state.colorBy !== 'class');
    setVis('cells-hover', eu); setVis('cells-sel', eu);
    ['zones-fill', 'zones-line', 'asset-sel-line', 'asset-casing', 'asset-line', 'asset-point', 'asset-label', 'landslides', 'boreholes']
      .forEach(id => setVis(id, !eu));
    setVis('pilot-valley', true);
    if (!eu) {
      map.setPaintProperty('cells-fill', 'fill-opacity', 0);
      map.setPaintProperty('zones-fill', 'fill-color', zonePaint());
      const k = state.basemap === 'satellite' ? 0.85 : 1;
      map.setPaintProperty('zones-fill', 'fill-opacity', ['interpolate', ['linear'], ['zoom'], 10, 0.5 * k, 13, 0.36 * k, 15, 0.28 * k]);
    } else {
      const [color, opacity] = cellPaint();
      map.setPaintProperty('cells-fill', 'fill-color', color);
      map.setPaintProperty('cells-fill', 'fill-opacity', state.basemap === 'satellite' && typeof opacity === 'number' ? opacity * 0.85 : opacity);
    }
    map.setFilter('cells-sel', ['==', ['id'], state.selCell === null ? -1 : state.selCell + 1]);
    pin(eu);
    storm();
  }

  function pin(show) {
    if (!show) { if (pilotPin) { pilotPin.remove(); pilotPin = null; } return; }
    if (pilotPin) return;
    const i = M.PILOT_INDEX, el = document.createElement('button');
    el.type = 'button';
    el.className = 'pilot-pin';
    el.innerHTML = '<span class="pin-dot"></span>Pilot valley' + U.icon('chevron');
    el.title = 'Open the asset triage for the pilot valley';
    el.addEventListener('click', ev => { ev.stopPropagation(); LST.app.goPilot(); });
    pilotPin = new maplibregl.Marker({ element: el, anchor: 'right', offset: [-6, 0] })
      .setLngLat([D.cells.lon[i], D.cells.lat[i] + STEP / 2]).addTo(map);
  }

  function storm() {
    const P = state.P;
    const show = P.scenario === 'custom' && state.level === 'europe';
    if (!show) {
      if (stormMarker) { stormMarker.remove(); stormMarker = null; }
      map.getSource('storm').setData({ type: 'FeatureCollection', features: [] });
      return;
    }
    if (!stormMarker) {
      const el = document.createElement('div');
      el.className = 'storm-pin';
      el.innerHTML = U.icon('rain') + '<span>Drag the storm</span>';
      el.title = 'Drag to move the storm';
      stormMarker = new maplibregl.Marker({ element: el, draggable: true }).setLngLat([P.storm.lon, P.storm.lat]).addTo(map);
      let raf = 0;
      stormMarker.on('drag', () => {
        const ll = stormMarker.getLngLat();
        map.getSource('storm').setData(circleGeo(ll.lat, ll.lng, P.storm.radius));
        if (raf) return;
        raf = requestAnimationFrame(() => { raf = 0; const p = stormMarker.getLngLat(); U.set({ P: { storm: Object.assign({}, state.P.storm, { lat: p.lat, lon: p.lng }) } }); });
      });
      stormMarker.on('dragstart', () => { dragging = true; hideTip(); });
      stormMarker.on('dragend', () => { dragging = false; el.classList.add('moved'); });
    } else {
      stormMarker.setLngLat([P.storm.lon, P.storm.lat]);
    }
    map.getSource('storm').setData(circleGeo(P.storm.lat, P.storm.lon, P.storm.radius));
  }

  // Called after every change of the store.
  function refresh(full) {
    if (!ready) return;
    applyCells();
    applyPilot();
    applyBasemap();
    applyLevel();
  }

  // ---- navigation ---------------------------------------------------------------------------
  function goPilot(animate) {
    if (!map) return;
    map.fitBounds(PILOT_BOUNDS, { padding: 48, duration: animate === false ? 0 : 2400, pitch: state.is3d ? 58 : 0, bearing: state.is3d ? -18 : 0, essential: true });
  }
  // fitBounds aims at the Mercator middle of the box (58 deg N for Europe), which on the
  // globe cuts off the Mediterranean. Aim at the geographic middle instead and find the
  // largest zoom that keeps the edges of the box inside the padded map.
  function fitView(bounds, pad) {
    const [[w, s], [e, n]] = bounds, c = map.getContainer(), W = c.clientWidth, H = c.clientHeight;
    const center = [(w + e) / 2, (s + n) / 2], edge = [];
    for (let k = 0; k <= 6; k++) {
      const x = w + (e - w) * k / 6, y = s + (n - s) * k / 6;
      edge.push([x, s], [x, n], [w, y], [e, y]);
    }
    const saved = { center: map.getCenter(), zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() };
    let lo = 0, hi = 14;
    for (let it = 0; it < 16; it++) {
      const z = (lo + hi) / 2;
      map.jumpTo({ center, zoom: z, bearing: 0, pitch: 0 });
      const fits = edge.every(p => { const q = map.project(p); return q.x >= pad.left && q.x <= W - pad.right && q.y >= pad.top && q.y <= H - pad.bottom; });
      if (fits) lo = z; else hi = z;
    }
    map.jumpTo(saved);
    return { center, zoom: lo };
  }
  function euPad() {
    const h = map.getContainer().clientHeight;
    return { top: h > 560 ? 64 : 52, bottom: h > 560 ? 36 : 16, left: 20, right: 20 };
  }
  function goEurope(animate) {
    if (!map) return;
    if (state.is3d) set3d(false, true);
    const v = fitView(EU_BOUNDS, euPad());
    if (animate === false) map.jumpTo({ center: v.center, zoom: v.zoom, pitch: 0, bearing: 0 });
    else map.flyTo({ center: v.center, zoom: v.zoom, pitch: 0, bearing: 0, duration: 1800, essential: true });
  }
  function flyToCell(i) {
    if (!map) return;
    const C = D.cells;
    map.flyTo({ center: [C.lon[i] + STEP / 2, C.lat[i] + STEP / 2], zoom: Math.max(map.getZoom(), 5.2), duration: 1200, essential: true });
  }
  function flyToAsset(id) {
    if (!map) return;
    const a = M.ASSET[id], [lat, lon] = M.midpoint(a);
    map.easeTo({ center: [lon, lat], zoom: Math.max(map.getZoom(), 12.6), duration: 800 });
  }
  function set3d(on, silent) {
    state.is3d = on;
    if (!map) return;
    if (on) {
      map.setTerrain({ source: 'dem3d', exaggeration: 1.4 });
      if (!silent) map.easeTo({ pitch: 58, bearing: -18, duration: 1000 });
    } else {
      map.setTerrain(null);
      if (!silent) map.easeTo({ pitch: 0, bearing: 0, duration: 800 });
    }
  }
  function resize() { if (map) map.resize(); }

  LST.map = { init, refresh, goPilot, goEurope, flyToCell, flyToAsset, set3d, resize, RAMP, STOPS, get: () => map, isReady: () => ready };
})();
