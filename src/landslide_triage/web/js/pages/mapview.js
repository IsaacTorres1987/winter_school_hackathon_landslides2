/* Live map page: simulation panel (left), results (right), legend and tools on the map. */
(function () {
  'use strict';
  const LST = window.LST, M = LST.model, U = LST.ui, D = window.LST_DATA;
  const { state, R, icon, esc, fmt } = U;
  const $ = U.$;
  let built = false;

  // ---- what each role may see about an asset ---------------------------------------
  function fullAccess(a) {
    if (state.role === 'authority') return true;
    if (state.role === 'road_operator') return a.type === 'road_segment' || a.type === 'bridge';
    return false;
  }
  const CELL_SAY = {
    RED: 'Heavy rain may set off landslides here. Follow civil protection advice and avoid mountain roads until the all-clear.',
    AMBER: 'Landslides are possible here. Check local warnings before you travel.',
    GREEN: 'No raised landslide hazard expected.',
  };

  // ---- controls -----------------------------------------------------------------------------------
  function slider(o) {
    return '<div class="ctl"><div class="ctl-top"><label for="' + o.id + '">' + o.label + '</label><output id="' + o.id + '-out"></output></div>' +
      '<input type="range" id="' + o.id + '" min="' + o.min + '" max="' + o.max + '" step="' + o.step + '">' +
      (o.scale ? '<div class="ctl-scale"><span>' + o.scale[0] + '</span><span>' + o.scale[1] + '</span></div>' : '') + '</div>';
  }
  const SLIDERS = [
    { id: 's-peak', key: 'storm.peak', label: 'Rain at the centre', min: 40, max: 320, step: 5, out: v => v + ' mm in 72 h', scale: ['40 mm', '320 mm'] },
    { id: 's-radius', key: 'storm.radius', label: 'Size of the storm', min: 60, max: 700, step: 10, out: v => v + ' km', scale: ['compact', 'continental'] },
    { id: 's-scale', key: 'rainScale', label: 'Forecast amount', min: 0.5, max: 2, step: 0.05, out: v => '×' + Number(v).toFixed(2) + (Number(v) === 1 ? ' · as forecast' : ''), scale: ['half', 'double'] },
    { id: 's-dry', key: 'dryDays', label: 'Dry days before the rain', min: 0, max: 90, step: 1, out: v => v + ' days', scale: ['0', '90 days'] },
    { id: 's-thr', key: 'rainThreshold', label: 'Full trigger at', min: 80, max: 250, step: 5, out: v => v + ' mm in 72 h' },
    { id: 's-dd', key: 'droughtDays', label: 'Drought counts from', min: 10, max: 60, step: 1, out: v => v + ' dry days' },
    { id: 's-amp', key: 'droughtAmp', label: 'Drought makes rain count', min: 1, max: 2.5, step: 0.05, out: v => '×' + Number(v).toFixed(2) },
    { id: 's-rh', key: 'redHazard', label: 'Act now: hazard at least', min: 0.3, max: 0.95, step: 0.01, out: v => Number(v).toFixed(2) },
    { id: 's-rr', key: 'redRisk', label: '… and risk at least', min: 0.2, max: 0.9, step: 0.01, out: v => Number(v).toFixed(2) },
    { id: 's-ah', key: 'amberHazard', label: 'Inspect: hazard at least', min: 0.2, max: 0.9, step: 0.01, out: v => Number(v).toFixed(2) },
    { id: 's-ar', key: 'amberRisk', label: '… or risk at least', min: 0.1, max: 0.8, step: 0.01, out: v => Number(v).toFixed(2) },
  ];
  const byId = Object.fromEntries(SLIDERS.map(s => [s.id, s]));
  const getKey = k => k.startsWith('storm.') ? state.P.storm[k.slice(6)] : state.P[k];

  function buildSim() {
    const s = byId;
    $('#sim').innerHTML =
      '<div class="p-head"><div><h2>' + icon('sliders') + 'Simulation</h2><p>Changes apply at once, on every page.</p></div>' +
      '<button class="btn btn-sm btn-ghost" id="sim-reset" type="button" title="Back to the storm with default settings">' + icon('reset') + 'Reset</button></div>' +
      '<div class="p-sec"><h3>Weather</h3><div class="opts" id="sim-scen">' +
      [['calm', 'sun', 'Calm week', 'light autumn rain'], ['storm', 'rain', 'Storm', '72 h of heavy rain'], ['drought_storm', 'sunrain', 'After drought', 'storm after 7 dry weeks'], ['custom', 'target', 'Your storm', 'drag it on the map']]
        .map(o => '<button class="opt" type="button" data-s="' + o[0] + '"><span class="opt-t">' + icon(o[1]) + o[2] + '</span><span class="opt-s">' + o[3] + '</span></button>').join('') +
      '</div><p class="scen-desc" id="sim-scen-desc"></p></div>' +
      '<div class="p-sec" id="sim-custom"><h3>Your storm</h3>' + slider(s['s-peak']) + slider(s['s-radius']) +
      '<p class="p-note">Drag the blue storm marker on the Europe map. <button class="reset-link" type="button" id="storm-here">Move it to the map centre</button></p></div>' +
      '<div class="p-sec"><h3>Rainfall</h3>' + slider(s['s-scale']) +
      '<div class="ctl"><div class="ctl-top"><label>Warmer climate</label><output id="clim-out"></output></div>' +
      '<div class="seg" id="clim-seg">' + [[0, 'Today'], [1.5, '+1.5 °C'], [2, '+2 °C'], [3, '+3 °C']].map(c => '<button type="button" data-c="' + c[0] + '">' + c[1] + '</button>').join('') + '</div>' +
      '<p class="p-note">Extreme rain gets about 7 % heavier per degree of warming (Clausius–Clapeyron), a common stress test.</p></div></div>' +
      '<div class="p-sec"><h3>Ground <button class="reset-link" type="button" id="dry-reset">As scenario</button></h3>' + slider(s['s-dry']) +
      '<p class="p-note" id="dry-note"></p></div>' +
      '<div class="p-sec" id="sim-share"><h3>Data space</h3><label class="switch"><input type="checkbox" id="sim-shared"><span></span>Use the road operator\'s inspections</label>' +
      '<div class="policy-box">' + icon('lock') + ' Shared under <b>policy-inspections-safety</b>: purpose <i>landslide safety triage</i>, until 31 Dec 2027. <a href="#/data/ds-space">What this means</a></div></div>' +
      '<details class="more" id="sim-model"><summary>Model settings ' + icon('chevronDown') + '</summary><div class="p-sec">' +
      slider(s['s-thr']) + slider(s['s-dd']) + slider(s['s-amp']) + slider(s['s-rh']) + slider(s['s-rr']) + slider(s['s-ah']) + slider(s['s-ar']) +
      '<p class="p-note">Placeholders until ticket 08 calibrates them from the literature. <button class="reset-link" type="button" id="model-reset">Restore defaults</button></p></div></details>';

    $('#sim-scen').addEventListener('click', e => {
      const b = e.target.closest('button[data-s]');
      if (!b) return;
      const patch = { scenario: b.dataset.s };
      U.set({ P: patch });
      if (b.dataset.s === 'custom' && state.level !== 'europe') LST.app.goEurope();
    });
    SLIDERS.forEach(o => {
      const el = $('#' + o.id);
      el.addEventListener('input', () => {
        const v = Number(el.value);
        if (o.key.startsWith('storm.')) U.set({ P: { storm: Object.assign({}, state.P.storm, { [o.key.slice(6)]: v }) } });
        else U.set({ P: { [o.key]: v } });
        paintSlider(o);
      });
    });
    $('#clim-seg').addEventListener('click', e => {
      const b = e.target.closest('button[data-c]');
      if (b) U.set({ P: { climate: Number(b.dataset.c) } });
    });
    $('#dry-reset').addEventListener('click', () => U.set({ P: { dryDays: null } }));
    $('#sim-shared').addEventListener('change', e => U.set({ P: { shared: e.target.checked } }));
    $('#storm-here').addEventListener('click', () => {
      const m = LST.map.get();
      if (!m) return;
      const c = m.getCenter();
      U.set({ P: { storm: Object.assign({}, state.P.storm, { lat: c.lat, lon: c.lng }) } });
    });
    $('#sim-reset').addEventListener('click', () => {
      const d = M.defaults();
      U.set({ P: d, showAfter: false });
      U.toast('Simulation reset to the storm scenario');
    });
    $('#model-reset').addEventListener('click', () => {
      const d = M.defaults();
      U.set({ P: { rainThreshold: d.rainThreshold, droughtDays: d.droughtDays, droughtAmp: d.droughtAmp, redHazard: d.redHazard, redRisk: d.redRisk, amberHazard: d.amberHazard, amberRisk: d.amberRisk } });
    });
  }

  function scenarioDry() {
    if (state.P.scenario === 'custom') return 4;
    const w = D.zoneRain[state.P.scenario];
    return w ? w.dry[0] : 4;
  }

  function paintSlider(o) {
    const el = $('#' + o.id);
    if (!el) return;
    let v = getKey(o.key);
    if (o.key === 'dryDays' && v === null) v = scenarioDry();
    if (document.activeElement !== el) el.value = v;
    const pct = (Number(el.value) - o.min) / (o.max - o.min) * 100;
    el.style.setProperty('--fill', pct + '%');
    const out = $('#' + o.id + '-out');
    if (out) out.textContent = (o.key === 'dryDays' && state.P.dryDays === null) ? 'as scenario · ' + v + ' days' : o.out(Number(el.value));
  }

  function syncSim() {
    const P = state.P;
    U.$$('#sim-scen .opt').forEach(b => b.classList.toggle('on', b.dataset.s === P.scenario));
    $('#sim-scen-desc').textContent = U.SCEN[P.scenario].desc;
    $('#sim-custom').hidden = P.scenario !== 'custom';
    SLIDERS.forEach(paintSlider);
    U.$$('#clim-seg button').forEach(b => b.classList.toggle('on', Number(b.dataset.c) === P.climate));
    $('#clim-out').textContent = P.climate ? '+' + Math.round(M.CLIMATE_PER_DEGREE * P.climate * 100) + ' % rain' : 'no change';
    $('#dry-reset').hidden = P.dryDays === null;
    const dd = P.droughtDays, amp = P.droughtAmp;
    $('#dry-note').innerHTML = 'From <b>' + dd + '</b> dry days, a storm of 50 mm or more counts <b>×' + amp.toFixed(2) + '</b>: cracked soil lets the water in deeper.' +
      (P.scenario === 'drought_storm' && P.dryDays === null ? ' In this scenario the south of Europe had 48 dry days, the north fewer.' : '');
    $('#sim-shared').checked = P.shared;
    $('#sim-share').hidden = U.isCitizen();
  }

  // ---- map tools, level, crumbs ---------------------------------------------------------------
  function buildTools() {
    $('#map-tools').innerHTML =
      '<div class="seg" id="basemap-seg" role="radiogroup" aria-label="Base map">' +
      [['light', 'map', 'Map'], ['terrain', 'terrain', 'Terrain'], ['satellite', 'satellite', 'Satellite']]
        .map(b => '<button type="button" role="radio" data-b="' + b[0] + '" title="' + b[2] + '">' + icon(b[1]) + '<span>' + b[2] + '</span></button>').join('') + '</div>' +
      '<button class="tool-btn" type="button" id="btn-3d" title="Tilt the valley in 3D">' + icon('cube') + '3D</button>' +
      '<button class="tool-btn tool-ins" type="button" id="btn-ins">' + icon('alert') + 'Results</button>';
    $('#basemap-seg').addEventListener('click', e => {
      const b = e.target.closest('button[data-b]');
      if (b) U.set({ basemap: b.dataset.b }, { recompute: false });
    });
    $('#btn-3d').addEventListener('click', () => {
      if (state.level !== 'pilot') { LST.app.goPilot(); setTimeout(() => LST.map.set3d(true), 2500); return; }
      LST.map.set3d(!state.is3d);
      syncTools();
    });
    $('#btn-ins').addEventListener('click', () => document.body.classList.toggle('ins-open'));
    $('#level-seg').addEventListener('click', e => {
      const b = e.target.closest('button[data-level]');
      if (!b) return;
      if (b.dataset.level === 'pilot') LST.app.goPilot(); else LST.app.goEurope();
    });
    U.$$('#mobile-tabs button').forEach(b => b.addEventListener('click', () => mobileTab(b.dataset.tab)));
    mobileTab('insights');
  }
  function mobileTab(t) {
    U.$$('#mobile-tabs button').forEach(b => { b.classList.toggle('on', b.dataset.tab === t); b.setAttribute('aria-selected', b.dataset.tab === t); });
    $('#sim').classList.toggle('mob-on', t === 'sim');
    $('#insights').classList.toggle('mob-on', t === 'insights');
  }
  function syncTools() {
    U.$$('#basemap-seg button').forEach(b => { const on = b.dataset.b === state.basemap; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    const b3 = $('#btn-3d');
    b3.classList.toggle('on', state.is3d && state.level === 'pilot');
    b3.title = state.level === 'pilot' ? 'Tilt the valley in 3D' : 'Open the pilot valley in 3D';
    U.$$('#level-seg button').forEach(b => { const on = b.dataset.level === state.level; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    const C = D.cells;
    let html = '';
    if (state.level === 'europe') {
      html = state.selCell === null ? '<span>Europe</span><span class="muted" style="font-weight:500">· click a cell or a hotspot</span>'
        : '<button type="button" data-go="clear">Europe</button>' + icon('chevron') + '<span>' + esc(C.near[state.selCell]) + '</span>';
    } else {
      html = '<button type="button" data-go="europe">Europe</button>' + icon('chevron') + '<button type="button" data-go="cell">' + D.region.pilot_cell + '</button>' + icon('chevron') + '<span>Pilot valley</span>';
    }
    const cr = $('#crumbs');
    cr.innerHTML = html;
    cr.onclick = e => {
      const g = e.target.closest('button[data-go]');
      if (!g) return;
      if (g.dataset.go === 'clear') U.set({ selCell: null }, { recompute: false });
      else if (g.dataset.go === 'europe') LST.app.goEurope();
      else { LST.app.goEurope(); U.set({ selCell: M.PILOT_INDEX }, { recompute: false }); }
    };
  }

  // ---- legend ---------------------------------------------------------------------------------------
  function ramp(key, ticks, marks) {
    const stops = LST.map.STOPS[key], cols = LST.map.RAMP[key];
    const lo = stops[0], hi = stops[stops.length - 1];
    const pos = v => ((v - lo) / (hi - lo) * 100);
    const grad = 'linear-gradient(to right,' + cols.map((c, i) => c + ' ' + pos(stops[i]).toFixed(1) + '%').join(',') + ')';
    return '<div class="lg-ramp" style="background:' + grad + '">' +
      (marks || []).map(m => '<span class="lg-mark" style="left:calc(' + Math.min(100, Math.max(0, pos(m[0]))).toFixed(1) + '% - 1px)" title="' + esc(m[1]) + '"></span>').join('') + '</div>' +
      '<div class="lg-ticks">' + ticks.map(t => '<span style="left:' + pos(t[0]).toFixed(1) + '%">' + t[1] + '</span>').join('') + '</div>';
  }
  function legendHead(id, modes, cur, label) {
    return '<div class="lg-head"><div class="seg" id="' + id + '" role="radiogroup" aria-label="' + label + '">' +
      modes.map(m => '<button type="button" role="radio" aria-checked="' + (cur === m[0]) + '" data-m="' + m[0] + '"' + (cur === m[0] ? ' class="on"' : '') + '>' + m[1] + '</button>').join('') + '</div>' +
      '<button class="icon-btn lg-toggle" type="button" aria-label="Show or hide the legend">' + icon('chevronDown') + '</button></div>';
  }
  function classGrid(n, unit) {
    return '<div class="lg-cls">' + ['RED', 'AMBER', 'GREEN'].map(c => '<div>' + U.badge(c, { small: true }) + '<span>' + fmt.int(n[c]) + (unit ? ' ' + unit : '') + '</span></div>').join('') + '</div>';
  }
  const HOT_DOTS = '<div class="lg-sym"><span><span class="sym-dot" style="background:' + U.CLS.RED.color + '"></span>Act now</span><span><span class="sym-dot" style="background:' + U.CLS.AMBER.color + '"></span>Inspect</span><span class="muted">dots: hotspot cells</span></div>';
  // the level definitions sit one click from the legend, as on the Swiss and NASA hazard sites
  const LG_MORE = '<a class="lg-more" href="#/method/me-risk">What the levels mean' + icon('arrow') + '</a>';
  function renderLegend() {
    const P = state.P;
    let h = '';
    if (state.level === 'europe') {
      const e = R.europe;
      h += legendHead('lg-mode', [['class', 'Level'], ['hazard', 'Hazard'], ['rain', 'Rain'], ['ground', 'Ground'], ['people', 'People']], state.colorBy, 'Colour the cells by') + '<div class="lg-body">';
      if (state.colorBy === 'class') {
        h += classGrid({ RED: e.red, AMBER: e.amber, GREEN: M.NC - e.red - e.amber }, 'cells') +
          '<p class="lg-note">One square per 0.5° cell, about 55 × 40 km.</p>';
      } else if (state.colorBy === 'hazard') {
        h += '<p class="lg-cap">Hazard, 0 to 1</p>' + ramp('hazard', [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']], [[P.amberHazard, 'Inspect'], [P.redHazard, 'Act now']]) +
          '<p class="lg-note">Ground × rain trigger. Marks: Inspect ' + P.amberHazard.toFixed(2) + ', Act now ' + P.redHazard.toFixed(2) + '.</p>' + HOT_DOTS;
      } else if (state.colorBy === 'rain') {
        h += '<p class="lg-cap">Rain in the next 72 hours</p>' + ramp('rain', [[0, '0'], [60, '60'], [120, '120'], [220, '220'], [300, '300 mm']], [[P.rainThreshold, 'Full trigger']]) +
          '<p class="lg-note">Mark: full trigger at ' + P.rainThreshold + ' mm' + (M.rainFactor(P) !== 1 ? '. Includes your ×' + M.rainFactor(P).toFixed(2) + '.' : '.') + '</p>' + HOT_DOTS;
      } else if (state.colorBy === 'ground') {
        h += '<p class="lg-cap">Landslide susceptibility, class 1 to 5</p>' + ramp('ground', [[1, '1 stable'], [3, '3'], [5, '5 prone']]) +
          '<p class="lg-note">Mean of the cell (ELSUS v2 in the real version).</p>' + HOT_DOTS;
      } else {
        h += '<p class="lg-cap">People living in the cell</p>' + ramp('people', [[3, '1k'], [4, '10k'], [5, '100k'], [6, '1M'], [7, '10M']]) +
          '<p class="lg-note">Log scale (GHSL in the real version).</p>' + HOT_DOTS;
      }
      h += LG_MORE + '</div>';
    } else {
      const t = R.triage, cnt = c => t.filter(r => U.shownClass(r.id) === c).length;
      const zl = { hazard: 'Slope zones: hazard, 0 to 1', rain: 'Slope zones: rain in 72 hours', ground: 'Slope zones: susceptibility 1 to 5' };
      h += legendHead('lg-zmode', [['hazard', 'Hazard'], ['rain', 'Rain'], ['ground', 'Ground']], state.zoneColorBy, 'Colour the slope zones by') + '<div class="lg-body">';
      h += '<p class="lg-cap">' + zl[state.zoneColorBy] + '</p>';
      if (state.zoneColorBy === 'hazard') h += ramp('hazard', [[0, '0'], [0.5, '0.5'], [1, '1']], [[P.amberHazard, 'Inspect'], [P.redHazard, 'Act now']]);
      else if (state.zoneColorBy === 'rain') h += ramp('rain', [[0, '0'], [120, '120'], [300, '300 mm']], [[P.rainThreshold, 'Full trigger']]);
      else h += ramp('ground', [[1, '1 stable'], [3, '3'], [5, '5 prone']]);
      h += '<p class="lg-cap" style="margin-top:9px">Roads and places' + (state.showAfter ? ', after the plan' : '') + '</p>' + classGrid({ RED: cnt('RED'), AMBER: cnt('AMBER'), GREEN: cnt('GREEN') });
      h += '<div class="lg-sym"><span><span class="sym-line"></span>road</span><span><span class="sym-dot"></span>place</span><span><span class="sym-tri"></span>past landslide</span><span><span class="sym-sq"></span>borehole</span></div>' + LG_MORE + '</div>';
    }
    const lg = $('#legend');
    if (!lg.dataset.ready) {
      // on a phone the map is small: start with the legend folded to its switch row
      lg.dataset.ready = '1';
      if (window.matchMedia('(max-width: 860px)').matches) lg.classList.add('collapsed');
    }
    const collapsed = lg.classList.contains('collapsed');
    lg.innerHTML = h;
    lg.classList.toggle('collapsed', collapsed);
    const tg = lg.querySelector('.lg-toggle');
    tg.setAttribute('aria-expanded', String(!collapsed));
    tg.onclick = () => { const c = lg.classList.toggle('collapsed'); tg.setAttribute('aria-expanded', String(!c)); };
    ($('#lg-mode') || $('#lg-zmode')).onclick = e => {
      const b = e.target.closest('button[data-m]');
      if (!b) return;
      if (state.level === 'europe') U.set({ colorBy: b.dataset.m }, { recompute: false });
      else U.set({ zoneColorBy: b.dataset.m }, { recompute: false });
    };
  }

  // ---- insights: Europe -----------------------------------------------------------------------------
  function kpi(cls, label, value, sub) {
    const dot = cls === 'red' ? '<span class="chipdot">3</span>' : cls === 'amber' ? '<span class="chipdot">2</span>' : cls === 'green' ? '<span class="chipdot">1</span>' : '<span class="chipdot">' + icon('users') + '</span>';
    return '<div class="kpi kpi-' + cls + '"><div class="kpi-label">' + dot + label + '</div><div class="kpi-value">' + value + '</div>' + (sub ? '<div class="kpi-sub">' + sub + '</div>' : '') + '</div>';
  }

  function cellDetail(i) {
    const C = D.cells, sc = R.screen, c = U.CLS_BY_CODE[sc.cls[i]], P = state.P;
    const pilot = i === M.PILOT_INDEX;
    let h = '<div class="detail"><button class="icon-btn detail-close" type="button" data-close="cell" aria-label="Close">' + icon('close') + '</button>' +
      '<h3 class="dt">' + esc(C.near[i]) + '</h3><div class="dt-sub">' + U.badge(c) + '<code>' + C.id[i] + '</code>' + (pilot ? '<span class="tag">' + icon('mountain') + 'pilot valley</span>' : '') + '</div>';
    if (U.isCitizen()) {
      h += '<div class="citizen-msg c-' + c.toLowerCase() + '">' + CELL_SAY[c] + '</div>';
    } else {
      h += '<div class="metrics"><div class="metric"><span>Hazard</span><b>' + sc.hazard[i].toFixed(2) + '</b></div><div class="metric"><span>Risk</span><b>' + sc.risk[i].toFixed(2) + '</b></div><div class="metric"><span>Rain 72 h</span><b>' + fmt.mm(sc.rain[i]) + '</b></div></div>';
      const drought = sc.dry[i] >= P.droughtDays && sc.rain[i] >= M.K.DROUGHT_MIN_RAIN_MM;
      h += '<h4>Why</h4><ul class="reasons"><li>Mean ground susceptibility ' + C.susc[i].toFixed(1) + ' of 5</li>' +
        '<li>' + fmt.mm(sc.rain[i]) + ' of rain in 72 h (full trigger at ' + P.rainThreshold + ' mm)</li>' +
        (drought ? '<li>After ' + Math.round(sc.dry[i]) + ' dry days: the rain counts ×' + P.droughtAmp.toFixed(2) + '</li>' : '<li>' + Math.round(sc.dry[i]) + ' dry days before: no drought effect</li>') +
        '<li>' + fmt.people(C.pop[i]) + ' people in the cell (exposure ' + sc.exposure[i].toFixed(2) + ')</li></ul>';
    }
    if (pilot) h += '<div style="margin-top:12px"><button class="btn btn-primary btn-block" type="button" data-go-pilot>' + icon('mountain') + 'Open the asset triage for this cell' + icon('chevron') + '</button></div>';
    else if (!U.isCitizen()) h += '<p class="p-note" style="margin-top:10px">No asset data here yet. The same loader will triage this cell once OpenStreetMap assets are fetched for its box (ticket 06).</p>';
    return h + '</div>';
  }

  function renderEurope(box) {
    const e = R.europe, sc = R.screen, C = D.cells;
    let h = '<div class="p-head"><div><h2>' + icon('globe') + 'Europe screening</h2><p>' + esc(U.scenarioLine(state.P)) + ' · ' + fmt.int(M.NC) + ' cells</p></div><button class="icon-btn ins-close" type="button" data-close-ins aria-label="Close the results">' + icon('close') + '</button></div>';
    h += '<div class="p-sec"><div class="ins-kpis">' + kpi('red', 'Act now', e.red, 'cells') + kpi('amber', 'Inspect', e.amber, 'cells') +
      kpi('plain', 'People', fmt.people(e.pRed), 'in act-now cells') + '</div></div>';
    if (state.selCell !== null) h += '<div class="p-sec">' + cellDetail(state.selCell) + '</div>';
    const hot = R.hot.slice(0, 30);
    h += '<div class="p-sec"><h3>Hotspots <span style="text-transform:none;letter-spacing:0;font-weight:600">' + R.hot.length + ' cells</span></h3>';
    if (!hot.length) {
      h += '<div class="empty">' + icon('check') + 'No hotspots in this scenario. Every cell is at level 1.</div>';
    } else {
      h += '<ul class="list">' + hot.map((i, k) => {
        const c = U.CLS_BY_CODE[sc.cls[i]];
        return '<li><button class="li' + (state.selCell === i ? ' on' : '') + '" type="button" data-cell="' + i + '">' +
          '<span class="li-rank">' + (k + 1) + '</span><span class="li-main"><span class="li-t">' + esc(C.near[i]) + (i === M.PILOT_INDEX ? ' · pilot' : '') + '</span>' +
          '<span class="li-s">' + (U.isCitizen() ? C.id[i] : fmt.mm(sc.rain[i]) + ' · ' + fmt.people(C.pop[i]) + ' people') + '</span></span>' +
          '<span class="li-r">' + U.badge(c, { small: true }) + (U.isCitizen() ? '' : '<span>risk ' + sc.risk[i].toFixed(2) + '</span>') + '</span></button></li>';
      }).join('') + '</ul>';
      if (R.hot.length > hot.length) h += '<p class="ins-sub">Showing the first ' + hot.length + '. Every hotspot is on the map.</p>';
      h += '<p class="ins-sub">' + icon('graph') + ' In the pipeline, this list is a SPARQL query over the knowledge graph (europe_hotspots.rq).</p>';
    }
    h += '</div>';
    box.innerHTML = h;
  }

  // ---- insights: pilot -------------------------------------------------------------------------------
  const EV_ICON = { zone: 'layers', rainfall: 'rain', borehole: 'drill', landslide: 'slide', inspection: 'clipboard' };
  function evidenceList(r) {
    return '<ul class="ev">' + r.evidence.filter(ev => ev.kind !== 'inspection' || U.canSeeInspections()).map(ev => {
      const src = D.sources[ev.layer];
      return '<li><span class="ev-ic">' + icon(EV_ICON[ev.kind] || 'link') + '</span><div><b>' + esc(ev.label) + '</b> · ' + esc(ev.value) +
        '<div class="ev-src">' + esc(src ? src.dataset : ev.layer) + (src && src.status === 'example' ? '<span class="tag tag-example">example</span>' : '') +
        (ev.shared_under ? '<span class="tag tag-lock">' + icon('lock') + 'shared under policy</span>' : '') +
        (ev.url ? '<a href="' + esc(ev.url) + '" target="_blank" rel="noopener">record ' + icon('external') + '</a>' : '') + '</div></div></li>';
    }).join('') + '</ul>';
  }
  function confBar(c) {
    const n = Math.round(c * 10);
    let s = '<span class="conf" aria-label="confidence ' + Math.round(c * 100) + ' %">';
    for (let k = 0; k < 10; k++) s += '<i class="' + (k < n ? 'on' : '') + '"></i>';
    return s + '</span>';
  }
  function actionsHtml(r) {
    const acts = M.immediateActions(r.asset, { cls: U.shownClass(r.id) }, R.stormRain);
    const ok = acts.filter(a => a.allowed), no = acts.filter(a => !a.allowed);
    let h = '<h4>' + icon('check') + 'Do now</h4><ul class="acts">' + ok.map(a => '<li class="ok">' + icon('check') + '<span>' + esc(a.name) + '</span></li>').join('') + '</ul>';
    if (no.length) h += '<h4>' + icon('shield') + 'Blocked by guardrails</h4><ul class="acts">' + no.map(a => '<li class="no">' + icon('close') + '<span><s>' + esc(a.name) + '</s> <span class="tag tag-rule" title="' + esc(D.rules[a.rule]) + '">' + a.rule + '</span><br><small>' + esc(D.rules[a.rule]) + '</small></span></li>').join('') + '</ul>';
    return h;
  }
  function assetDetail(id, compact) {
    const r = R.byId[id], a = r.asset, c = U.shownClass(id);
    let h = '<div class="detail"><button class="icon-btn detail-close" type="button" data-close="asset" aria-label="Close">' + icon('close') + '</button>' +
      '<h3 class="dt">' + esc(a.name) + '</h3><div class="dt-sub">' + U.badge(c) + '<span class="tag">' + icon(U.assetIcon(a)) + U.TYPE[a.type].label + '</span>' +
      (a.population ? '<span class="tag">' + icon('users') + fmt.int(a.population) + '</span>' : '') + '</div>';
    if (state.showAfter && c !== r.cls) h += '<p class="p-note">' + icon('euro') + ' Level ' + U.CLS[r.cls].n + ' before the plan, level ' + U.CLS[c].n + ' after it.</p>';
    if (!fullAccess(a)) {
      h += '<div class="citizen-msg c-' + c.toLowerCase() + '">' + esc(M.citizenMessage(a.type, c)) + '</div>';
      if (state.role === 'road_operator') h += '<p class="p-note">The road operator sees settlements and buildings by level only (role policy).</p>';
      return h + '</div>';
    }
    h += '<div class="metrics"><div class="metric"><span>Hazard</span><b>' + r.hazard.toFixed(2) + '</b></div><div class="metric"><span>Risk</span><b>' + r.risk.toFixed(2) + '</b></div><div class="metric"><span>Confidence</span><b>' + fmt.pct(r.confidence) + '</b></div></div>';
    h += '<h4>Why</h4><ul class="reasons">' + r.reasons.filter(x => U.canSeeInspections() || !/^Operator inspection/.test(x)).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
    h += actionsHtml(r);
    if (!compact) h += '<h4>' + icon('link') + 'Evidence</h4>' + evidenceList(r);
    return h + '</div>';
  }

  function renderPilot(box) {
    const p = R.pilot, t = R.triage;
    const shown = c => t.filter(r => U.shownClass(r.id) === c && U.visibleAsset(r.asset));
    let h = '<div class="p-head"><div><h2>' + icon('mountain') + 'Pilot valley</h2><p>' + esc(U.scenarioLine(state.P)) + (state.showAfter ? ' · after the plan' : '') + '</p></div><button class="icon-btn ins-close" type="button" data-close-ins aria-label="Close the results">' + icon('close') + '</button></div>';
    const red = shown('RED').length, amber = shown('AMBER').length, green = shown('GREEN').length;
    h += '<div class="p-sec"><div class="ins-kpis">' + kpi('red', 'Act now', red, 'assets') + kpi('amber', 'Inspect', amber, 'assets') +
      kpi('plain', 'People', fmt.int(p.people), 'in places at level 2–3') + '</div>' +
      (state.P.shared && !U.isCitizen() ? '' : (!U.isCitizen() ? '<p class="ins-sub">' + icon('unlock') + ' Without the operator\'s inspections. Switch the data space on in the simulation panel.</p>' : '')) + '</div>';
    if (state.selAsset && R.byId[state.selAsset]) h += '<div class="p-sec">' + assetDetail(state.selAsset) + '</div>';
    h += '<div class="p-sec"><h3>Alerts</h3>';
    ['RED', 'AMBER', 'GREEN'].forEach(c => {
      const rows = shown(c);
      if (!rows.length) return;
      h += '<div class="group-h">' + U.badge(c, { small: true }) + '<span>' + rows.length + '</span></div><ul class="list">' + rows.map(r => {
        const a = r.asset;
        const sub = U.isCitizen() || !fullAccess(a) ? M.citizenMessage(a.type, c) : (M.immediateActions(a, { cls: c }, R.stormRain).find(x => x.allowed) || {}).name;
        return '<li><button class="li' + (state.selAsset === r.id ? ' on' : '') + '" type="button" data-asset="' + r.id + '">' +
          '<span class="li-ic c-' + c.toLowerCase() + '">' + icon(U.assetIcon(a)) + '</span><span class="li-main"><span class="li-t">' + esc(a.name) + '</span><span class="li-s">' + esc(sub || '') + '</span></span>' +
          '<span class="li-r">' + (fullAccess(a) ? '<span>risk ' + r.risk.toFixed(2) + '</span>' + U.bar(r.risk, 'rk') : '') + '</span></button></li>';
      }).join('') + '</ul>';
    });
    h += '</div>';
    if (!U.isCitizen()) {
      const pl = R.plan;
      h += '<div class="p-sec"><h3>Budget</h3><div class="teaser"><div><div class="ins-sub" style="margin:0">With ' + fmt.eur(state.budget) + ', act-now assets go</div>' +
        '<div class="big">' + pl.red_before + icon('arrow') + pl.red_after + '</div></div><a class="btn btn-sm" style="margin-left:auto" href="#/assets/planner">' + icon('euro') + 'Open the planner</a></div>' +
        '<label class="switch" style="margin-top:10px"><input type="checkbox" id="ins-after"' + (state.showAfter ? ' checked' : '') + '><span></span>Show the valley after the plan</label></div>';
    }
    box.innerHTML = h;
    const af = $('#ins-after');
    if (af) af.onchange = e => U.set({ showAfter: e.target.checked }, { recompute: false });
  }

  function renderInsights() {
    const box = $('#insights');
    const st = box.scrollTop;
    if (state.level === 'europe') renderEurope(box); else renderPilot(box);
    box.scrollTop = st;
  }

  function bindInsights() {
    $('#insights').addEventListener('click', e => {
      const cell = e.target.closest('[data-cell]');
      if (cell) { const i = Number(cell.dataset.cell); U.set({ selCell: i }, { recompute: false }); LST.map.flyToCell(i); return; }
      const as = e.target.closest('[data-asset]');
      if (as) { U.set({ selAsset: as.dataset.asset }, { recompute: false }); LST.map.flyToAsset(as.dataset.asset); $('#insights').scrollTo({ top: 0, behavior: 'smooth' }); return; }
      const cl = e.target.closest('[data-close]');
      if (cl) { U.set(cl.dataset.close === 'cell' ? { selCell: null } : { selAsset: null }, { recompute: false }); return; }
      if (e.target.closest('[data-go-pilot]')) LST.app.goPilot();
      if (e.target.closest('[data-close-ins]')) document.body.classList.remove('ins-open');
    });
  }

  // ---- page hooks -------------------------------------------------------------------------------------
  function init() {
    if (built) return;
    built = true;
    buildSim();
    buildTools();
    bindInsights();
    LST.map.init($('#map'));
  }
  function render() {
    if (!built) return;
    syncSim();
    syncTools();
    renderLegend();
    renderInsights();
    LST.map.refresh();
  }

  LST.pages = LST.pages || {};
  LST.pages.map = { init, render, fullAccess, assetDetail, evidenceList, actionsHtml, confBar, CELL_SAY };
})();
