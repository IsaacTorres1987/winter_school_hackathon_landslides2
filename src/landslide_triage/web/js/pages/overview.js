/* Overview page: the situation now, scenario picker, three steps. */
(function () {
  'use strict';
  const LST = window.LST, M = LST.model, U = LST.ui, D = window.LST_DATA;
  const { state, R, icon, esc, fmt } = U;
  const $ = U.$;
  let built = false, proj = null, cache = { key: '', data: null };

  // Lambert azimuthal equal-area, centred on Europe (the projection of EU maps, EPSG:3035).
  function laea(lat, lon) {
    const f0 = 52 * Math.PI / 180, l0 = 10 * Math.PI / 180, f = lat * Math.PI / 180, l = lon * Math.PI / 180;
    const k = Math.sqrt(2 / (1 + Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l - l0)));
    return [k * Math.cos(f) * Math.sin(l - l0), -k * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l - l0))];
  }

  function drawDots() {
    const cv = $('#ov-dots');
    if (!cv || !cv.clientWidth) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); proj = null; }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const C = D.cells, n = M.NC, S = M.STEP;
    if (!proj) {
      const pts = new Float64Array(n * 2);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < n; i++) {
        const p = laea(C.lat[i] + S / 2, C.lon[i] + S / 2);
        pts[2 * i] = p[0]; pts[2 * i + 1] = p[1];
        x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      }
      const pad = 14, sc = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0));
      const ox = (W - (x1 - x0) * sc) / 2, oy = (H - (y1 - y0) * sc) / 2;
      const r = sc * (S * Math.PI / 180) * 0.36;
      proj = { pts, x0, y0, sc, ox, oy, r };
    }
    const { pts, x0, y0, sc, ox, oy, r } = proj, cls = R.screen.cls;
    const col = ['#c9d3df', U.CLS.AMBER.color, U.CLS.RED.color];
    for (let pass = 0; pass < 3; pass++) {           // calm cells first, hotspots on top
      g.fillStyle = col[pass];
      g.beginPath();
      for (let i = 0; i < n; i++) {
        if (cls[i] !== pass) continue;
        const x = ox + (pts[2 * i] - x0) * sc, y = oy + (pts[2 * i + 1] - y0) * sc;
        const rr = pass ? r * 1.25 : r;
        g.moveTo(x + rr, y); g.arc(x, y, rr, 0, Math.PI * 2);
      }
      g.fill();
    }
    const i = M.PILOT_INDEX, px = ox + (pts[2 * i] - x0) * sc, py = oy + (pts[2 * i + 1] - y0) * sc;
    g.strokeStyle = '#12355b'; g.lineWidth = 2;
    g.beginPath(); g.arc(px, py, r * 3.2, 0, Math.PI * 2); g.stroke();
    // label to the west, where it does not cover the Alpine hotspots east of the valley
    g.font = '600 11.5px Inter, system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'right';
    const tx = px - r * 3.2 - 6, tw = g.measureText('Pilot valley').width;
    g.fillStyle = 'rgba(255,255,255,.88)'; g.fillRect(tx - tw - 4, py - 8, tw + 8, 16);
    g.fillStyle = '#12355b'; g.fillText('Pilot valley', tx, py);
    g.textAlign = 'left';
  }

  function presetCounts() {
    const P = state.P;
    const key = JSON.stringify(Object.assign({}, P, { scenario: '' }));
    if (cache.key === key) return cache.data;
    const out = {};
    D.scenarios.forEach(s => {
      const Q = Object.assign({}, P, { scenario: s.id, storm: P.storm });
      const sc = M.screen(Q);
      let red = 0, amber = 0;
      for (let i = 0; i < M.NC; i++) { if (sc.cls[i] === 2) red++; else if (sc.cls[i] === 1) amber++; }
      const t = M.triage(Q);
      out[s.id] = { red, amber, pRed: t.filter(r => r.cls === 'RED').length };
    });
    cache = { key, data: out };
    return out;
  }

  function init() {
    if (built) return;
    built = true;
    $('#ov-n-cells').textContent = fmt.int(M.NC);
    $('#ov-n-assets').textContent = fmt.int(D.assets.length);
    $('#ov-scen-cards').addEventListener('click', e => {
      const b = e.target.closest('[data-s]');
      if (!b) return;
      U.set({ P: { scenario: b.dataset.s } });
      if (b.dataset.s === 'custom') { location.hash = '#/map'; LST.app.goEurope(); }
    });
    $('#ov-dots').addEventListener('click', () => { location.hash = '#/map'; });
    $('#ov-dots').style.cursor = 'pointer';
    window.addEventListener('resize', () => { proj = null; if (LST.app.current() === 'overview') drawDots(); });
  }

  function render() {
    const e = R.europe, P = state.P;
    $('#ov-scen-title').textContent = U.scenarioLine(P);
    $('#ov-kpis').innerHTML =
      '<div class="kpi kpi-red"><div class="kpi-label"><span class="chipdot">3</span>Act now</div><div class="kpi-value">' + e.red + '</div><div class="kpi-sub">cells · ' + fmt.people(e.pRed) + ' people</div></div>' +
      '<div class="kpi kpi-amber"><div class="kpi-label"><span class="chipdot">2</span>Inspect</div><div class="kpi-value">' + e.amber + '</div><div class="kpi-sub">cells · ' + fmt.people(e.pAmber) + ' people</div></div>' +
      '<div class="kpi kpi-plain"><div class="kpi-label"><span class="chipdot">' + icon('mountain') + '</span>Pilot valley</div><div class="kpi-value">' + R.pilot.red + '<span style="font-size:15px;color:var(--ink-3);font-weight:600"> / ' + D.assets.length + '</span></div><div class="kpi-sub">assets to act on now</div></div>';
    $('#ov-dots-legend').innerHTML = U.badge('RED', { small: true }) + U.badge('AMBER', { small: true });
    const counts = presetCounts();
    const cards = D.scenarios.map(s => {
      const c = counts[s.id], sc = U.SCEN[s.id], on = P.scenario === s.id;
      return '<button class="scen-card' + (on ? ' on' : '') + '" type="button" data-s="' + s.id + '" aria-pressed="' + on + '">' +
        '<span class="sc-ic">' + icon(sc.icon) + '</span><h3>' + sc.label + '</h3><p>' + esc(sc.desc) + '</p>' +
        '<div class="sc-stats">' + (c.red ? '<span class="lvl lvl-red lvl-sm"><b>3</b>' + c.red + ' cells</span>' : '') + (c.amber ? '<span class="lvl lvl-amber lvl-sm"><b>2</b>' + c.amber + ' cells</span>' : '') +
        (!c.red && !c.amber ? '<span class="lvl lvl-green lvl-sm"><b>1</b>all calm</span>' : '') + '</div>' + (on ? '<span class="sc-on">' + icon('check') + ' Showing now</span>' : '') + '</button>';
    });
    const on = P.scenario === 'custom';
    cards.push('<button class="scen-card' + (on ? ' on' : '') + '" type="button" data-s="custom" aria-pressed="' + on + '"><span class="sc-ic">' + icon('target') + '</span><h3>Your own storm</h3>' +
      '<p>Drag a storm anywhere in Europe, set its size and strength, and watch the hotspots move.</p><div class="sc-stats"><span class="tag">' + icon('map') + 'opens the live map</span></div>' + (on ? '<span class="sc-on">' + icon('check') + ' Showing now</span>' : '') + '</button>');
    $('#ov-scen-cards').innerHTML = cards.join('');
    drawDots();
  }

  LST.pages = LST.pages || {};
  LST.pages.overview = { init, render };
})();
