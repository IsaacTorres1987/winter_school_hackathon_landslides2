/* How it works: live formula values, two charts, factors, rules, measures, model check. */
(function () {
  'use strict';
  const LST = window.LST, M = LST.model, U = LST.ui, D = window.LST_DATA;
  const { state, R, icon, esc, fmt } = U;
  const $ = U.$;
  const K = M.K;
  let built = false, check = null;

  const RULE_EXAMPLE = {
    G1: 'A road is never told to evacuate; a hamlet at level 2 is told to prepare, not to leave.',
    G2: 'A village cannot be "closed to traffic"; that action is for roads and the bridge.',
    G3: 'During the storm the tool proposes securing and inspecting, and keeps building works for afterwards.',
    G4: 'Controlled blasting is cheap and cuts hazard on paper, so an unguarded optimiser picks it. G4 blocks it everywhere.',
    G5: 'Rockfall netting fits a road cut, not a settlement; a debris barrier fits a village, not a road.',
  };

  function factors() {
    const S = K.SOIL_FACTOR;
    $('#me-factors').innerHTML = '<thead><tr><th>Evidence</th><th>Where from</th><th class="num">Effect on hazard</th></tr></thead><tbody>' +
      '<tr><td>Soil at the nearest borehole within ' + K.BOREHOLE_RADIUS_KM + ' km</td><td>Borehole registry, linked by URL</td><td class="num">colluvium ×' + S.colluvium.toFixed(2) + ' · clay ×' + S.clay.toFixed(2) + ' · weathered rock ×' + S.weathered_rock.toFixed(2) + ' · bedrock ×' + S.bedrock.toFixed(2) + '</td></tr>' +
      '<tr><td>A past landslide within ' + K.HISTORY_RADIUS_KM + ' km</td><td>Landslide inventory</td><td class="num">+' + K.HISTORY_BONUS.toFixed(2) + '</td></tr>' +
      '<tr><td>Tension cracks found at the last inspection</td><td>Road operator, through the data space</td><td class="num">+' + K.CRACKS_BONUS.toFixed(2) + '</td></tr>' +
      '<tr><td>Blocked drainage found at the last inspection</td><td>Road operator, through the data space</td><td class="num">+' + K.DRAINAGE_BONUS.toFixed(2) + '</td></tr>' +
      '<tr><td>A steeper zone next door (slides travel downslope)</td><td>Neighbouring susceptibility zones</td><td class="num">its hazard ×' + K.NEIGHBOUR_WEIGHT.toFixed(2) + ', if higher</td></tr></tbody>';
  }

  function rules() {
    $('#me-rules-body').innerHTML = Object.entries(D.rules).map(([k, v]) => '<div class="rule card"><span class="tag tag-rule">' + k + '</span><div><p>' + esc(v) + '</p><small>' + esc(RULE_EXAMPLE[k] || '') + '</small></div></div>').join('');
  }

  function measures() {
    const cat = { drainage: 'drainage', structural: 'structural', nature_based: 'nature-based', monitoring: 'monitoring', excavation: 'excavation' };
    $('#me-measures').innerHTML = '<thead><tr><th>Measure</th><th>Fits</th><th>Kind</th><th class="num">Cost</th><th class="num">Cuts hazard by</th></tr></thead><tbody>' +
      D.measures.map(m => '<tr><td><b>' + esc(m.name) + '</b>' + (m.category === 'excavation' ? ' <span class="tag tag-rule" title="' + esc(D.rules.G4) + '">blocked: G4</span>' : '') + '</td>' +
        '<td>' + m.applies_to.map(t => t === 'any' ? 'any asset' : U.TYPE[t].label.toLowerCase()).join(', ') + '</td><td>' + cat[m.category] + '</td><td class="num">' + fmt.eur(m.cost_eur) + '</td><td class="num">' + Math.round(m.hazard_reduction * 100) + ' %</td></tr>').join('') + '</tbody>';
  }

  function values() {
    const P = state.P, set = (cls, v) => U.$$('.' + cls).forEach(e => { e.textContent = v; });
    set('v-thr', P.rainThreshold); set('v-dd', P.droughtDays); set('v-amp', P.droughtAmp.toFixed(2));
    set('v-rh', P.redHazard.toFixed(2)); set('v-rr', P.redRisk.toFixed(2)); set('v-ah', P.amberHazard.toFixed(2)); set('v-ar', P.amberRisk.toFixed(2));
  }

  function modelCheck() {
    if (!check) {
      const t0 = performance.now();
      check = M.selfCheck();
      check.ms = Math.round(performance.now() - t0);
      if (check.fails.length) console.warn('[model check]', check.fails);
    }
    const ok = !check.fails.length;
    $('#me-check-body').innerHTML = '<div class="card check-ok' + (ok ? '' : ' check-bad') + '"><span class="big-ic">' + icon(ok ? 'check' : 'alert') + '</span><div>' +
      '<h3>' + (ok ? 'The browser gives the same answers as the Python pipeline' : 'The browser and the Python pipeline disagree') + '</h3>' +
      '<p>' + check.passed + ' of ' + check.total + ' checks pass (' + check.ms + ' ms). Checked for every preset scenario: the class and hazard of all ' + fmt.int(M.NC) + ' Europe cells, every asset with and without the shared inspections, and the budget plan at ' + K.BUDGET_STEPS.length + ' budgets, with and without guardrails.</p>' +
      (ok ? '' : '<ul class="reasons" style="margin-top:8px">' + check.fails.slice(0, 6).map(f => '<li>' + esc(f) + '</li>').join('') + '</ul>') + '</div></div>' +
      '<p class="p-note" style="margin-top:10px">The same check runs in the test suite (<code>tests/test_website.py</code>), so the two versions of the model cannot drift apart unnoticed.</p>';
  }

  function charts() {
    const dry = $('#ch-hazard-dry');
    LST.charts.hazardCurves($('#ch-hazard'), state.P, dry && dry.checked);
    LST.charts.riskMatrix($('#ch-matrix'), R.triage, state.P, r => U.shownClass(r.id));
  }

  function init() {
    if (built) return;
    built = true;
    factors();
    rules();
    measures();
    $('#ch-hazard-dry').addEventListener('change', charts);
    let t = 0;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (LST.app.current() === 'method') charts(); }, 150); });
  }
  function render() {
    values();
    charts();
    modelCheck();
  }

  LST.pages = LST.pages || {};
  LST.pages.method = { init, render };
})();
