/* The triage model, in the browser.
 *
 * A line-by-line port of src/landslide_triage/triage.py, screening.py,
 * guardrails.py and whatif.py. The constants come from the data bundle, which
 * the Python build writes from those modules. Keep the arithmetic in the same
 * order as the Python code: selfCheck() below re-computes the pipeline's own
 * results for the preset scenarios and reports any difference (Method page,
 * and tests/test_website.py in Node.js).
 *
 * No DOM here, so the same file runs in Node for the test.
 */
(function () {
  'use strict';
  const D = window.LST_DATA;
  const K = D.constants;
  const CLASSES = ['RED', 'AMBER', 'GREEN'];
  const CODE = { GREEN: 0, AMBER: 1, RED: 2 };      // compact class codes for the Europe grid
  const STEP = D.region.grid_step_deg;

  // ---- Python-compatible arithmetic ---------------------------------------

  // round(x, n) as Python does it: the exact decimal value of the double,
  // ties to even. Fast path when x is clearly not at a tie.
  function pyRound(x, n) {
    const m = n === 3 ? 1000 : n === 2 ? 100 : Math.pow(10, n);
    const y = x * m, fl = Math.floor(y), fr = y - fl;
    if (Math.abs(fr - 0.5) > 1e-7) return (fr < 0.5 ? fl : fl + 1) / m;
    return exactRound(x, n);
  }
  function exactRound(x, n) {
    const neg = x < 0, s = Math.abs(x).toFixed(n + 25);
    const dot = s.indexOf('.');
    const frac = s.slice(dot + 1);
    let digits = s.slice(0, dot) + frac.slice(0, n);
    const d = +frac[n], rest = frac.slice(n + 1), tail = /[1-9]/.test(rest);
    const up = d > 5 || (d === 5 && (tail || (+digits[digits.length - 1]) % 2 === 1));
    if (up) {
      const a = digits.split('');
      let i = a.length - 1;
      while (i >= 0 && a[i] === '9') { a[i] = '0'; i--; }
      if (i < 0) a.unshift('1'); else a[i] = String(+a[i] + 1);
      digits = a.join('');
    }
    const v = parseFloat(n ? digits.slice(0, digits.length - n) + '.' + digits.slice(digits.length - n) : digits);
    return neg ? -v : v;
  }
  const pyRoundInt = x => exactRound(x, 0);

  // sum() of floats as Python 3.12+ does it (Neumaier compensated summation).
  function pySum(xs) {
    let s = 0, c = 0;
    for (const x of xs) {
      const t = s + x;
      if (Math.abs(s) >= Math.abs(x)) c += (s - t) + x; else c += (x - t) + s;
      s = t;
    }
    return c ? s + c : s;
  }

  function km(lat1, lon1, lat2, lon2) {
    const p1 = lat1 * Math.PI / 180, p2 = lat2 * Math.PI / 180;
    const dphi = p2 - p1, dlmb = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dphi / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dlmb / 2) ** 2;
    return 6371.0 * 2 * Math.asin(Math.sqrt(a));
  }

  const daysBetween = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);

  // ---- parameters ---------------------------------------------------------

  function defaults() {
    return {
      scenario: 'storm',        // calm | storm | drought_storm | custom
      rainScale: 1,             // forecast uncertainty: x0.5 .. x2
      climate: 0,               // degrees C of warming; extreme rain +7 % per degree (Clausius-Clapeyron)
      dryDays: null,            // null: as the scenario says
      storm: { lat: 46.3, lon: 13.6, peak: 170, radius: 260 },   // "your own storm": centre, mm in 72 h, km
      rainThreshold: K.RAIN_THRESHOLD_MM,
      droughtDays: K.DROUGHT_DAYS,
      droughtAmp: K.DROUGHT_AMPLIFIER,
      redHazard: K.RED_HAZARD, redRisk: K.RED_RISK,
      amberHazard: K.AMBER_HAZARD, amberRisk: K.AMBER_RISK,
      shared: true,             // the road operator's inspections reach the triage (data space)
    };
  }
  const CLIMATE_PER_DEGREE = 0.07;
  function rainFactor(P) { return P.rainScale * (1 + CLIMATE_PER_DEGREE * P.climate); }
  function isDefault(P) {
    const d = defaults();
    return ['rainScale', 'climate', 'dryDays', 'rainThreshold', 'droughtDays', 'droughtAmp',
      'redHazard', 'redRisk', 'amberHazard', 'amberRisk'].every(k => P[k] === d[k]) && P.scenario !== 'custom';
  }

  // ---- hazard, exposure, classes (triage.py, screening.py) ------------------

  function zoneHazard(susc, rain, dry, P) {
    const s = 0.1 + 0.225 * (susc - 1);                 // class 1 -> 0.1, class 5 -> 1.0
    let ratio = rain / P.rainThreshold;
    if (dry >= P.droughtDays && rain >= K.DROUGHT_MIN_RAIN_MM) ratio *= P.droughtAmp;
    const trigger = 0.1 + 0.9 * Math.min(1.0, ratio);
    return pyRound(Math.min(1.0, s * trigger), 3);
  }
  function triggerOf(rain, dry, P) {
    let ratio = rain / P.rainThreshold;
    if (dry >= P.droughtDays && rain >= K.DROUGHT_MIN_RAIN_MM) ratio *= P.droughtAmp;
    return 0.1 + 0.9 * Math.min(1.0, ratio);
  }
  function classify(h, r, P) {
    if (h >= P.redHazard && r >= P.redRisk) return 'RED';
    if (h >= P.amberHazard || r >= P.amberRisk) return 'AMBER';
    return 'GREEN';
  }
  function cellExposure(pop) {
    if (pop <= 1) return 0.0;
    return pyRound(Math.min(1.0, Math.log10(pop) / Math.log10(K.FULL_EXPOSURE_PEOPLE)), 3);
  }
  function assetExposure(a) {
    return pyRound(Math.max(a.criticality, Math.min(1.0, a.population / 500.0)), 3);
  }

  // ---- level 1: Europe screening ------------------------------------------

  const C = D.cells, NC = C.id.length;
  const EXPO = Float64Array.from(C.pop, cellExposure);
  const CELL_INDEX = new Map(C.id.map((id, i) => [id, i]));
  const PILOT_INDEX = CELL_INDEX.get(D.region.pilot_cell);

  function stormBump(lat, lon, P) {
    const s = P.storm, sig = s.radius / 2, d = km(lat, lon, s.lat, s.lon);
    return s.peak * Math.exp(-0.5 * (d / sig) * (d / sig));
  }

  function cellWeather(P) {
    const rain = new Float64Array(NC), dry = new Float64Array(NC), f = rainFactor(P);
    if (P.scenario === 'custom') {
      const base = D.cellRain.calm;
      for (let i = 0; i < NC; i++) {
        rain[i] = (base.rain[i] + stormBump(C.lat[i] + STEP / 2, C.lon[i] + STEP / 2, P)) * f;
        dry[i] = P.dryDays === null ? 4 : P.dryDays;
      }
    } else {
      const w = D.cellRain[P.scenario];
      for (let i = 0; i < NC; i++) {
        rain[i] = f === 1 ? w.rain[i] : w.rain[i] * f;
        dry[i] = P.dryDays === null ? w.dry[i] : P.dryDays;
      }
    }
    return { rain, dry };
  }

  function screen(P) {
    const { rain, dry } = cellWeather(P);
    const hazard = new Float64Array(NC), risk = new Float64Array(NC), cls = new Uint8Array(NC);
    for (let i = 0; i < NC; i++) {
      const h = zoneHazard(C.susc[i], rain[i], dry[i], P);
      const r = pyRound(h * EXPO[i], 3);
      hazard[i] = h; risk[i] = r; cls[i] = CODE[classify(h, r, P)];
    }
    return { hazard, risk, cls, rain, dry, exposure: EXPO };
  }

  // Cells to look at first: RED before AMBER, then by risk (screening.hotspots).
  function hotspots(sc, n) {
    const idx = [];
    for (let i = 0; i < NC; i++) if (sc.cls[i]) idx.push(i);
    idx.sort((a, b) => (sc.cls[b] - sc.cls[a]) || (sc.risk[b] - sc.risk[a]));
    return n ? idx.slice(0, n) : idx;
  }

  // ---- level 2: asset triage in the pilot valley (triage.py) ------------------

  const Z = D.zones, NZ = Z.length;
  const ZONE_AT_CELL = new Map(Z.map(z => [z.col + ',' + z.row, z]));
  const ASSETS = D.assets;
  const ASSET = Object.fromEntries(ASSETS.map(a => [a.asset_id, a]));
  const INSPECTION = Object.fromEntries(D.inspections.map(i => [i.asset_id, i]));
  const LATEST_INVENTORY = D.landslides.reduce((m, e) => (e.date > m ? e.date : m), '');

  function zoneWeather(P) {
    const rain = new Float64Array(NZ), dry = new Float64Array(NZ), f = rainFactor(P);
    if (P.scenario === 'custom') {
      const base = D.zoneRain.calm;
      for (let i = 0; i < NZ; i++) {
        const z = Z[i];
        rain[i] = (base.rain[i] + stormBump((z.lat_min + z.lat_max) / 2, (z.lon_min + z.lon_max) / 2, P)) * f;
        dry[i] = P.dryDays === null ? 4 : P.dryDays;
      }
    } else {
      const w = D.zoneRain[P.scenario];
      for (let i = 0; i < NZ; i++) {
        rain[i] = f === 1 ? w.rain[i] : w.rain[i] * f;
        dry[i] = P.dryDays === null ? w.dry[i] : P.dryDays;
      }
    }
    return { rain, dry };
  }

  function zoneHazards(P) {
    const { rain, dry } = zoneWeather(P);
    const out = {};
    Z.forEach((z, i) => { out[z.zone_id] = { hazard: zoneHazard(z.susceptibility, rain[i], dry[i], P), rain: rain[i], dry: dry[i] }; });
    return out;
  }

  function midpoint(a) {
    if (a.lat2 !== '' && a.lat2 !== null && a.lat2 !== undefined) return [(a.lat + a.lat2) / 2, (a.lon + a.lon2) / 2];
    return [a.lat, a.lon];
  }

  function zoneAt(lat, lon) {
    for (const z of Z) if (z.lat_min <= lat && lat < z.lat_max && z.lon_min <= lon && lon < z.lon_max) return z;
    let best = null, bd = Infinity;
    for (const z of Z) {
      const d = km(lat, lon, (z.lat_min + z.lat_max) / 2, (z.lon_min + z.lon_max) / 2);
      if (d < bd) { bd = d; best = z; }
    }
    return best;
  }

  // Python's f"{x:.0f}" and f"{x:.1f}" (ties to even), so the reasons read the same as the pipeline's.
  const f0 = x => exactRound(x, 0).toFixed(0);
  const f1 = x => exactRound(x, 1).toFixed(1);

  function triage(P, opts) {
    opts = opts || {};
    const shared = 'shared' in opts ? opts.shared : P.shared;
    const cut = opts.cut || {};
    const zh = opts.zh || zoneHazards(P);
    const results = [];
    for (const a of ASSETS) {
      const [lat, lon] = midpoint(a);
      const home = zoneAt(lat, lon);
      let best = zh[home.zone_id].hazard, bz = home;
      for (let dc = -1; dc <= 1; dc++) {
        for (let dr = -1; dr <= 1; dr++) {
          const n = ZONE_AT_CELL.get((home.col + dc) + ',' + (home.row + dr));
          if (n && n !== home) {
            const h = zh[n.zone_id].hazard * K.NEIGHBOUR_WEIGHT;
            if (h > best) { best = h; bz = n; }
          }
        }
      }
      let hazard = best;
      const zi = zh[bz.zone_id];
      const reasons = ['Susceptibility class ' + bz.susceptibility + ' at zone ' + bz.zone_id + (bz === home ? '' : ' (upslope neighbour)')];
      const ev = [
        { kind: 'zone', label: 'Susceptibility zone ' + bz.zone_id, value: 'class ' + bz.susceptibility, layer: 'zones', record_id: bz.zone_id, url: '', shared_under: '' },
        { kind: 'rainfall', label: '72 h rain at ' + bz.zone_id, value: f0(zi.rain) + ' mm, ' + f0(zi.dry) + ' dry days before', layer: 'scenarios', record_id: (P.scenario) + '/' + bz.zone_id, url: '', shared_under: '' },
      ];
      reasons.push(f0(zi.rain) + ' mm rain in 72 h (threshold ' + f0(P.rainThreshold) + ' mm)');
      const drought = zi.dry >= P.droughtDays && zi.rain >= K.DROUGHT_MIN_RAIN_MM;
      if (drought) reasons.push('Storm after ' + f0(zi.dry) + ' dry days: cracked soil lets water in deeper');

      let confidence = 0.6;
      const nearBh = D.boreholes.map(b => [km(lat, lon, b.lat, b.lon), b])
        .filter(x => x[0] <= K.BOREHOLE_RADIUS_KM).sort((x, y) => x[0] - y[0]);
      if (nearBh.length) {
        const [d, b] = nearBh[0];
        const factor = b.soil in K.SOIL_FACTOR ? K.SOIL_FACTOR[b.soil] : 1.0;
        hazard *= factor;
        confidence += 0.15;
        reasons.push('Borehole ' + b.borehole_id + ' (' + f1(d) + ' km): ' + b.soil.replace(/_/g, ' ') + ', bedrock at ' + f1(b.depth_to_bedrock_m) + ' m');
        ev.push({ kind: 'borehole', label: 'Borehole ' + b.borehole_id, value: b.soil + ', bedrock ' + f1(b.depth_to_bedrock_m) + ' m', layer: 'boreholes', record_id: b.borehole_id, url: b.record_url, shared_under: '' });
      } else {
        reasons.push('No borehole within 2 km: soil assumed average');
      }

      const past = D.landslides.map(e => [km(lat, lon, e.lat, e.lon), e])
        .sort((x, y) => x[0] - y[0]).filter(x => x[0] <= K.HISTORY_RADIUS_KM);
      if (past.length) {
        hazard += K.HISTORY_BONUS;
        const latest = past.reduce((m, x) => (x[1].date > m ? x[1].date : m), '');
        reasons.push(past.length + ' past landslide(s) within ' + f0(K.HISTORY_RADIUS_KM) + ' km, latest ' + latest);
        for (const [d, e] of past) {
          ev.push({ kind: 'landslide', label: 'Past landslide ' + e.event_id, value: e.kind + ', ' + e.date + ', ' + f1(d) + ' km away', layer: 'landslides', record_id: e.event_id, url: e.record_url, shared_under: '' });
        }
      }
      if (LATEST_INVENTORY && daysBetween(K.TODAY, LATEST_INVENTORY) > 3 * 365) {
        confidence -= 0.05;
        reasons.push('Landslide inventory last updated ' + LATEST_INVENTORY.slice(0, 4) + ': history may be incomplete');
      }

      const insp = shared ? INSPECTION[a.asset_id] : undefined;
      if (insp) {
        const bonus = (insp.cracks_observed ? K.CRACKS_BONUS : 0) + (insp.drainage_blocked ? K.DRAINAGE_BONUS : 0);
        hazard += bonus;
        if (daysBetween(K.TODAY, insp.date) <= 60) confidence += 0.15;
        const found = [['tension cracks', insp.cracks_observed], ['blocked drainage', insp.drainage_blocked]].filter(x => x[1]).map(x => x[0]);
        reasons.push('Operator inspection ' + insp.date + ': ' + (found.length ? found.join(', ') : 'no defects'));
        ev.push({ kind: 'inspection', label: 'Inspection ' + insp.inspection_id, value: insp.note, layer: 'inspections', record_id: insp.inspection_id, url: '', shared_under: 'policy-inspections-safety' });
      }

      const c = cut[a.asset_id] || 0;
      if (c) {
        hazard *= (1 - c);
        reasons.push('Planned measures reduce hazard by ' + Math.round(c * 100) + '%');
      }
      hazard = pyRound(Math.min(1.0, hazard), 3);
      const exp = assetExposure(a);
      const risk = pyRound(hazard * exp, 3);
      results.push({
        id: a.asset_id, asset: a, cls: classify(hazard, risk, P), hazard, risk, exposure: exp,
        confidence: pyRound(Math.max(0.1, Math.min(0.95, confidence)), 2),
        reasons, evidence: ev, zone: bz.zone_id, home: home.zone_id, rain: zi.rain, dry: zi.dry, drought,
      });
    }
    results.sort((x, y) => (CLASSES.indexOf(x.cls) - CLASSES.indexOf(y.cls)) || (y.risk - x.risk));
    return results;
  }

  // Is a storm active anywhere in the valley? (the input to rule G3)
  function stormRain(zh) {
    let m = 0;
    for (const k in zh) m = Math.max(m, zh[k].rain);
    return m;
  }

  // ---- guardrails (guardrails.py) ---------------------------------------------

  const PEOPLE_TYPES = new Set(['settlement', 'building']);
  const ROAD_TYPES = new Set(['road_segment', 'bridge']);

  function immediateActions(asset, result, rain72h) {
    const t = asset.type, cls = result.cls, out = [];
    const propose = (name, rule) => out.push({ name, kind: 'action', allowed: !rule, rule: rule || '' });
    if (cls === 'RED') {
      propose('Close to traffic and sign a diversion', ROAD_TYPES.has(t) ? null : 'G2');
      propose('Issue evacuation advice', (PEOPLE_TYPES.has(t) && asset.population > 0) ? null : 'G1');
      propose('Emergency inspection by a geotechnical engineer', null);
      propose('Start construction of protection works', rain72h >= K.ACTIVE_STORM_MM ? 'G3' : null);
    } else if (cls === 'AMBER') {
      propose('Inspect within 48 hours', null);
      if (ROAD_TYPES.has(t)) propose('Clear drainage and culverts', null);
      if (PEOPLE_TYPES.has(t)) {
        propose('Issue evacuation advice', 'G1');
        propose('Tell residents to prepare and watch for alerts', null);
      }
    } else {
      propose('Routine monitoring', null);
    }
    return out;
  }

  function measureAllowed(m, asset, enforce) {
    if (enforce === undefined) enforce = true;
    const applies = m.applies_to;
    if (applies.indexOf('any') < 0 && applies.indexOf(asset.type) < 0) return { name: m.name, allowed: false, rule: 'G5', measure_id: m.measure_id };
    if (enforce && m.category === 'excavation') return { name: m.name, allowed: false, rule: 'G4', measure_id: m.measure_id };
    return { name: m.name, allowed: true, rule: '', measure_id: m.measure_id };
  }

  const CITIZEN = new Map(D.citizen.map(([t, c, msg]) => [t + '|' + c, msg]));
  const citizenMessage = (type, cls) => CITIZEN.get(type + '|' + cls) || 'No action needed.';

  // ---- what-if budget planner (whatif.py) ---------------------------------------

  function choices(risk, allowed) {
    const mains = allowed.filter(m => m.category !== 'monitoring');
    const monitors = allowed.filter(m => m.category === 'monitoring');
    const out = [[0, 0.0, [], 0.0]];
    for (const main of [null, ...mains]) {
      for (const mon of [null, ...monitors]) {
        const picked = [main, mon].filter(m => m !== null);
        if (!picked.length) continue;
        let keep = 1.0;
        for (const m of picked) keep *= 1 - m.hazard_reduction;
        let cost = 0;
        for (const m of picked) cost += pyRoundInt(m.cost_eur / K.UNIT);
        out.push([cost, risk * (1 - keep), picked, 1 - keep]);
      }
    }
    return out;
  }

  function plan(P, budget, opts) {
    opts = opts || {};
    const shared = 'shared' in opts ? opts.shared : P.shared;
    const guardrails = 'guardrails' in opts ? opts.guardrails : true;
    const zh = zoneHazards(P);
    const base = triage(P, { shared, zh });
    const groups = [], blocked = [];
    for (const r of base) {
      if (r.cls === 'GREEN') continue;
      const allowed = [];
      for (const m of D.measures) {
        const v = measureAllowed(m, ASSET[r.id], guardrails);
        if (v.allowed) allowed.push(m);
        else if (v.rule === 'G4') blocked.push({ asset_id: r.id, measure: m.name, rule: 'G4' });
      }
      groups.push([r.id, choices(r.risk, allowed)]);
    }
    const cap = Math.floor(budget / K.UNIT);
    let best = new Array(cap + 1).fill(0.0);
    let picksAt = Array.from({ length: cap + 1 }, () => []);
    for (const [aid, ch] of groups) {
      const nb = best.slice(), np = picksAt.map(p => p.slice());
      for (let b = 0; b <= cap; b++) {
        for (const [cost, gain, ms, c] of ch) {
          if (cost && cost <= b && best[b - cost] + gain > nb[b] + 1e-12) {
            nb[b] = best[b - cost] + gain;
            np[b] = picksAt[b - cost].concat([[aid, ms, c]]);
          }
        }
      }
      best = nb; picksAt = np;
    }
    const chosen = picksAt[cap];
    const cut = {};
    for (const [aid, , c] of chosen) cut[aid] = c;
    const picks = [];
    for (const [aid, ms] of chosen) for (const m of ms) picks.push({ asset_id: aid, measure_id: m.measure_id, name: m.name, cost: m.cost_eur, category: m.category });
    const after = triage(P, { shared, zh, cut });
    const count = (rs, c) => rs.filter(r => r.cls === c).length;
    return {
      budget, spent: picks.reduce((s, p) => s + p.cost, 0), picks, blocked,
      risk_before: pyRound(pySum(base.map(r => r.risk)), 3), risk_after: pyRound(pySum(after.map(r => r.risk)), 3),
      red_before: count(base, 'RED'), red_after: count(after, 'RED'),
      amber_before: count(base, 'AMBER'), amber_after: count(after, 'AMBER'),
      after: Object.fromEntries(after.map(r => [r.id, r.cls])), base, afterResults: after, cut,
    };
  }

  // ---- model check: does the browser reproduce the Python pipeline? -----------

  function selfCheck() {
    const fails = [];
    let total = 0;
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    for (const s of D.scenarios) {
      const ref = D.reference[s.id];
      const P = Object.assign(defaults(), { scenario: s.id });
      const sc = screen(P);
      let cs = '';
      for (let i = 0; i < NC; i++) cs += 'GAR'[sc.cls[i]];
      total++;
      if (cs !== ref.cell_classes) {
        const i = [...cs].findIndex((ch, k) => ch !== ref.cell_classes[k]);
        fails.push(s.id + ': Europe cell ' + C.id[i] + ' is ' + cs[i] + ' here, ' + ref.cell_classes[i] + ' in Python');
      }
      total++;
      const bad = ref.cell_hazard.findIndex((h, i) => h !== sc.hazard[i]);
      if (bad >= 0) fails.push(s.id + ': hazard of cell ' + C.id[bad] + ' is ' + sc.hazard[bad] + ' here, ' + ref.cell_hazard[bad] + ' in Python');
      for (const mode of ['shared', 'open']) {
        total++;
        const mine = triage(P, { shared: mode === 'shared' }).map(r => [r.id, r.cls, r.hazard, r.risk, r.confidence]);
        if (!same(mine, ref.assets[mode])) {
          const k = mine.findIndex((row, j) => !same(row, ref.assets[mode][j]));
          fails.push(s.id + '/' + mode + ': asset row ' + JSON.stringify(mine[k]) + ' vs Python ' + JSON.stringify(ref.assets[mode][k]));
        }
      }
      for (const key of Object.keys(ref.plans)) {
        total++;
        const [b, g] = key.split('/');
        const p = plan(P, +b, { shared: true, guardrails: g === 'guarded' });
        const mine = { spent: p.spent, risk_before: p.risk_before, risk_after: p.risk_after, red_after: p.red_after, amber_after: p.amber_after,
          picks: p.picks.map(x => x.asset_id + ':' + x.measure_id).sort() };
        if (!same(mine, ref.plans[key])) fails.push(s.id + ' plan ' + key + ': ' + JSON.stringify(mine) + ' vs Python ' + JSON.stringify(ref.plans[key]));
      }
    }
    return { total, passed: total - fails.length, fails };
  }

  window.LST = window.LST || {};
  window.LST.model = {
    K, CLASSES, CODE, STEP, NC, PILOT_INDEX, CELL_INDEX, ASSET, INSPECTION, CLIMATE_PER_DEGREE,
    defaults, isDefault, rainFactor, pyRound, pySum, km, zoneHazard, triggerOf, classify, cellExposure, assetExposure,
    cellWeather, screen, hotspots, zoneWeather, zoneHazards, triage, stormRain, midpoint,
    immediateActions, measureAllowed, citizenMessage, plan, selfCheck,
  };
})();
