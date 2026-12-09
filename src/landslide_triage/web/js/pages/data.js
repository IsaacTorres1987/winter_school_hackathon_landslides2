/* Data & sources page: catalogue, data-space policy, knowledge graph, SPARQL, downloads. */
(function () {
  'use strict';
  const LST = window.LST, M = LST.model, U = LST.ui, D = window.LST_DATA;
  const { state, R, icon, esc, fmt } = U;
  const $ = U.$;
  let built = false, qTab = 'europe_hotspots';

  const LAYER = {
    europe_cells: { icon: 'globe', what: 'Mean ground susceptibility and population for each 0.5° land cell. Feeds the Europe screening.' },
    europe_rain: { icon: 'rain', what: 'Rain in the next 72 hours and dry days before, per cell and scenario: the trigger of the Europe screening.' },
    zones: { icon: 'layers', what: 'Susceptibility class (1–5) and slope for 192 zones of about 1 km in the pilot valley.' },
    scenarios: { icon: 'rain', what: 'Rain in 72 hours and dry days before, per zone and scenario.' },
    assets: { icon: 'road', what: 'The roads, bridge, settlements and buildings to triage, with criticality and people.' },
    boreholes: { icon: 'drill', what: 'Soil type and depth to bedrock. Linked to the survey record by URL, not copied.' },
    landslides: { icon: 'slide', what: 'Past landslides with date and type. Within 1 km they raise the hazard.' },
    inspections: { icon: 'clipboard', what: 'The road operator\'s latest inspections. Sensitive: used only under the usage policy.' },
    measures: { icon: 'euro', what: 'Catalogue of measures with cost and hazard reduction, for the budget planner.' },
  };
  const GROUPS = [
    ['Level 1 · Europe screening', 'globe', ['europe_cells', 'europe_rain']],
    ['Level 2 · Pilot valley', 'mountain', ['zones', 'scenarios', 'assets', 'boreholes', 'landslides', 'measures']],
    ['Restricted · through the data space', 'lock', ['inspections']],
  ];
  const preset = () => (state.P.scenario === 'custom' ? 'storm' : state.P.scenario);
  const short = v => String(v).replace('https://example.org/landslide-triage/id/', 'id:').replace('https://example.org/landslide-triage/def#', 'lst:');

  function sources() {
    let h = '';
    GROUPS.forEach(([title, ic, layers]) => {
      h += '<p class="src-group">' + icon(ic) + title + '</p><div class="src-list">';
      layers.forEach(k => {
        const s = D.sources[k], L = LAYER[k];
        if (!s) return;
        h += '<div class="src card"><span class="src-ic' + (k === 'inspections' ? ' lock' : '') + '">' + icon(L.icon) + '</span>' +
          '<div><h3>' + esc(s.dataset) + (s.status === 'example' ? '<span class="tag tag-example">example</span>' : '<span class="tag tag-real">real</span>') + '</h3><p>' + esc(L.what) + '</p>' +
          '<p class="src-meta">' + esc(s.publisher) + ' · ' + esc(s.date) + ' · ' + esc(s.licence) + ' · <code>' + esc(s.path) + '</code></p></div>' +
          '<div class="next-src"><b>' + icon('arrow') + ' Real source</b><br>' + esc(s.real_candidate) + '</div></div>';
      });
      h += '</div>';
    });
    h += '<div class="callout" style="margin-top:16px"><div class="callout-ic" style="color:var(--accent)">' + icon('info') + '</div><div><h3>Connect a real source in three steps</h3>' +
      '<p>1. Write its loader in <code>src/landslide_triage/sources.py</code> (each one has a TODO saying how). 2. Point <code>path</code> in <code>config/sources.toml</code> to the file or endpoint and set <code>status = "real"</code>. 3. Run <code>python -m landslide_triage build</code>. The tags on this page turn green by themselves.</p></div></div>';
    $('#ds-sources-body').innerHTML = h;
  }

  function space() {
    const p = D.policies[0];
    const on = M.triage(state.P, { shared: true }), off = M.triage(state.P, { shared: false });
    const offBy = Object.fromEntries(off.map(r => [r.id, r]));
    const diffs = on.filter(r => { const o = offBy[r.id]; return r.cls !== o.cls || r.hazard !== o.hazard || r.confidence !== o.confidence; });
    const count = (list, c) => list.filter(r => r.cls === c).length;
    const tally = list => '<span class="effect-tally">' + U.badge('RED', { small: true }) + '<b>' + count(list, 'RED') + '</b>' + U.badge('AMBER', { small: true }) + '<b>' + count(list, 'AMBER') + '</b></span>';
    let h = '<div class="card odrl"><h3 style="margin-bottom:2px">' + icon('lock') + ' Usage policy <code>' + esc(p.uid) + '</code></h3><p class="muted" style="font-size:13px;margin:0">An ODRL agreement, also stored in the knowledge graph.</p>' +
      '<div class="odrl-flow"><div class="party"><span>Assigner</span><b>' + esc(p.assigner) + '</b></div><div class="odrl-arrow">' + icon('arrow') + 'may use</div><div class="party"><span>Assignee</span><b>' + esc(p.assignee) + '</b></div></div>' +
      '<dl class="kv"><dt>Data</dt><dd>' + esc(D.sources[p.target].dataset) + '</dd><dt>Action</dt><dd>' + esc(p.action) + '</dd><dt>Purpose</dt><dd>' + esc(p.constraint.purpose) + '</dd><dt>Valid until</dt><dd>' + fmt.date(p.constraint.until) + '</dd>' +
      '<dt>Duty</dt><dd>' + esc(p.duty) + '</dd><dt>Prohibited</dt><dd>' + esc(p.prohibition) + '</dd></dl></div>';
    h += '<div class="card effect"><h3>What sharing changes, right now</h3><p class="muted" style="font-size:13px">Scenario: ' + esc(U.scenarioLine(state.P)) + '. Each row compares the triage with and without the operator\'s inspections.</p>';
    h += '<div class="effect-sum"><div><span>Without the inspections</span>' + tally(off) + '</div><div><span>With them</span>' + tally(on) + '</div></div>';
    if (!diffs.length) h += '<p class="empty">No difference in this simulation.</p>';
    diffs.forEach(r => {
      const o = offBy[r.id], what = [];
      if (r.hazard !== o.hazard) what.push('hazard ' + o.hazard.toFixed(2) + ' → ' + r.hazard.toFixed(2));
      if (r.confidence !== o.confidence) what.push('confidence ' + fmt.pct(o.confidence) + ' → ' + fmt.pct(r.confidence));
      h += '<div class="effect-row"><span><b>' + esc(r.asset.name) + '</b><br><small class="muted">' + what.join(' · ') + '</small></span>' +
        U.badge(o.cls, { small: true }) + icon('arrow') + U.badge(r.cls, { small: true }) + '</div>';
    });
    h += '<p class="p-note" style="margin-top:10px">Toggle the share under <a href="#/map">Live map → Simulation → Data space</a> and watch the alerts change.</p></div>';
    h += '<div class="roles" style="grid-column:1/-1"><h3 style="margin-bottom:10px">Who sees what</h3><div class="role-cards">' +
      Object.entries(D.roles).map(([k, r]) => '<div class="card role-card' + (state.role === k ? ' on' : '') + '"><h3>' + icon(k === 'citizen' ? 'users' : k === 'road_operator' ? 'road' : 'shield') + esc(r.label) +
        (state.role === k ? '<span class="tag" style="margin-left:auto">you</span>' : '') + '</h3><p>' + esc(r.sees) + '</p></div>').join('') + '</div></div>';
    $('#ds-space-body').innerHTML = h;
  }

  function provSvg(r) {
    const evs = r.evidence.filter(e => e.kind !== 'inspection' || U.canSeeInspections());
    const W = 860, rowH = 50, T = 58, H = Math.max(240, evs.length * rowH + T + 4);
    const cx = [20, 300, 600], bw = [210, 240, 240];
    const ry = i => T + i * rowH;
    const midY = T + (evs.length - 1) * rowH / 2;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Provenance of one triage result">';
    s += '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#9fb0c6"/></marker></defs>';
    const node = (x, y, w, title, sub, fill, stroke) => '<g><rect x="' + x + '" y="' + (y - 18) + '" width="' + w + '" height="38" rx="9" fill="' + fill + '" stroke="' + stroke + '"/>' +
      '<text x="' + (x + 10) + '" y="' + (y - 2) + '" font-size="12.5" font-weight="650" fill="#142033" font-family="Inter, system-ui">' + esc(title) + '</text>' +
      '<text x="' + (x + 10) + '" y="' + (y + 13) + '" font-size="11" fill="#6f7b8c" font-family="Inter, system-ui">' + esc(sub) + '</text></g>';
    const link = (x1, y1, x2, y2, label) => {
      const mx = (x1 + x2) / 2;
      return '<path d="M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + (x2 - 2) + ' ' + y2 + '" fill="none" stroke="#9fb0c6" stroke-width="1.4" marker-end="url(#ah)"/>' +
        (label ? '<text x="' + mx + '" y="' + ((y1 + y2) / 2 - 5) + '" font-size="10.5" fill="#6f7b8c" text-anchor="middle" font-family="ui-monospace, Consolas, monospace">' + label + '</text>' : '');
    };
    const datasets = [];
    evs.forEach(e => { if (datasets.indexOf(e.layer) < 0) datasets.push(e.layer); });
    const dy = k => T + k * (evs.length * rowH / Math.max(1, datasets.length)) + (evs.length * rowH / Math.max(1, datasets.length) - rowH) / 2;
    const head = (x, title, pred) => '<text x="' + x + '" y="16" font-size="10.5" font-weight="700" letter-spacing=".06em" fill="#6f7b8c" font-family="Inter, system-ui">' + title + '</text>' +
      (pred ? '<text x="' + x + '" y="31" font-size="11" fill="#2a5db0" font-family="ui-monospace, Consolas, monospace">' + pred + '</text>' : '');
    s += head(cx[0], 'TRIAGE RESULT', '') + head(cx[1], 'RECORDS IT WAS DERIVED FROM', '← prov:qualifiedDerivation') + head(cx[2], 'DATASETS', '← prov:wasDerivedFrom');
    evs.forEach((e, i) => { s += link(cx[0] + bw[0], midY, cx[1], ry(i), ''); });
    evs.forEach((e, i) => {
      const k = datasets.indexOf(e.layer);
      s += link(cx[1] + bw[1], ry(i), cx[2], dy(k), '');
    });
    s += node(cx[0], midY, bw[0], 'Result · ' + r.asset.name.replace(/, segment (\d)/, ' $1'), 'level ' + U.CLS[r.cls].n + ' · hazard ' + r.hazard.toFixed(2) + ' · risk ' + r.risk.toFixed(2), '#e9f1fe', '#9cc0f5');
    evs.forEach((e, i) => { s += node(cx[1], ry(i), bw[1], e.label, e.value.length > 38 ? e.value.slice(0, 36) + '…' : e.value, e.shared_under ? '#f1ecfe' : '#ffffff', e.shared_under ? '#c6b6f5' : '#d0d8e2'); });
    datasets.forEach((l, k) => {
      const src = D.sources[l];
      s += node(cx[2], dy(k), bw[2], 'dataset/' + l, (src ? src.publisher : '') + (src && src.status === 'example' ? ' · example' : ''), '#f8fafc', '#d0d8e2');
    });
    return s + '</svg>';
  }

  function graph() {
    const L = D.linked;
    const vocab = [['GeoSPARQL', 'where: zones, assets, cells'], ['SOSA', 'rain as observations'], ['PROV-O', 'where results came from'], ['ODRL', 'the usage policy'], ['DCTERMS', 'dataset metadata'], ['lst:', 'our own terms']];
    const id = state.selAsset && R.byId[state.selAsset] ? state.selAsset : 'H2';
    const r = R.byId[id];
    let h = '<div class="vocab">' + vocab.map(v => '<span><b>' + v[0] + '</b>' + v[1] + '</span>').join('') + '</div>';
    h += '<div class="kpis kpis-3" style="margin-bottom:14px">' + D.scenarios.map(s => '<div class="kpi"><div class="kpi-label">' + icon(U.SCEN[s.id].icon) + U.SCEN[s.id].label + '</div><div class="kpi-value">' + fmt.int(L[s.id].triples.shared) + '</div><div class="kpi-sub">triples, with the inspections (' + fmt.int(L[s.id].triples.open) + ' without)</div></div>').join('') + '</div>';
    h += '<div class="card prov"><div class="chart-head"><h3>Provenance of one result: ' + esc(r.asset.name) + '</h3><select id="ds-prov-asset" aria-label="Asset">' +
      R.triage.slice().sort((a, b) => a.asset.name.localeCompare(b.asset.name)).map(x => '<option value="' + x.id + '"' + (x.id === id ? ' selected' : '') + '>' + esc(x.asset.name) + '</option>').join('') + '</select></div>' +
      provSvg(r) + '<p class="chart-note">Each result points to the records it was derived from, and each record to its dataset and publisher. A purple record came through the data space.</p></div>';
    $('#ds-graph-body').innerHTML = h;
  }

  function highlight(q) {
    return esc(q).split('\n').map(line => {
      if (/^\s*#/.test(line)) return '<span class="cm">' + line + '</span>';
      return line.replace(/(\?[A-Za-z]+)/g, '<span class="var">$1</span>')
        .replace(/\b(PREFIX|SELECT|WHERE|OPTIONAL|FILTER|GROUP BY|ORDER BY|LIMIT|DESC|AS|COUNT|GROUP_CONCAT|IF|DISTINCT|separator)\b/g, '<span class="kw">$1</span>')
        .replace(/(&quot;[^&]*&quot;)/g, '<span class="str">$1</span>');
    }).join('\n');
  }

  function sparql() {
    const sid = preset(), L = D.linked[sid];
    U.$$('#page-data .scen-name').forEach(e => { e.textContent = '“' + U.SCEN[sid].label + '”'; });
    const tabs = [['europe_hotspots', 'Europe hotspots'], ['red_assets', 'Act-now assets'], ['evidence', 'Evidence per result']];
    const rows = L[qTab] || [];
    const cols = rows.length ? Object.keys(rows[0]) : [];
    const shown = rows.slice(0, 40);
    let h = '<div class="card card-flush"><div class="qtabs" role="tablist">' + tabs.map(t => '<button type="button" role="tab" data-q="' + t[0] + '" class="' + (qTab === t[0] ? 'on' : '') + '" aria-selected="' + (qTab === t[0]) + '">' + t[1] + '</button>').join('') + '</div>' +
      '<div class="qpane"><pre class="code">' + highlight(D.queries[qTab]) + '</pre><div class="qres">' +
      (rows.length ? '<table class="tbl"><thead><tr>' + cols.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' +
        shown.map(row => '<tr>' + cols.map(c => '<td>' + esc(short(row[c])).slice(0, 80) + '</td>').join('') + '</tr>').join('') + '</tbody></table>'
        : '<div class="empty">The query returns no rows in this scenario.</div>') + '</div></div>' +
      '<div class="qmeta"><span>' + rows.length + ' row' + (rows.length === 1 ? '' : 's') + (rows.length > shown.length ? ', first ' + shown.length + ' shown' : '') + ' · graph of ' + fmt.int(L.triples.shared) + ' triples</span>' +
      '<span>Run it yourself: <code>python -m landslide_triage query ' + qTab + ' --scenario ' + sid + '</code></span></div></div>';
    $('#ds-sparql-body').innerHTML = h;
  }

  function downloads() {
    const files = [];
    D.scenarios.forEach(s => ['shared', 'open-only'].forEach(m => files.push(['graph/' + s.id + '_' + m + '.ttl', U.SCEN[s.id].label + ' · ' + (m === 'shared' ? 'with inspections' : 'open data only'), 'Turtle (RDF)', 'graph'])));
    Object.entries(D.sources).forEach(([k, s]) => { const name = s.path.split('/').pop(); files.push(['data/csv/' + name, s.dataset, 'CSV · ' + (s.status === 'example' ? 'example' : 'real'), 'download']); });
    $('#ds-downloads-body').innerHTML = '<p>The knowledge graph of each preset scenario, and every input table. Generated by <code>python -m landslide_triage build</code>.</p><div class="dl-list">' +
      files.map(f => '<a class="card dl" href="' + f[0] + '" download>' + icon(f[3]) + '<span><b>' + esc(f[0].split('/').pop()) + '</b><small>' + esc(f[1]) + ' · ' + f[2] + '</small></span></a>').join('') + '</div>';
  }

  function init() {
    if (built) return;
    built = true;
    sources();
    downloads();
    $('#ds-sparql-body').addEventListener('click', e => {
      const b = e.target.closest('[data-q]');
      if (b) { qTab = b.dataset.q; sparql(); }
    });
    $('#ds-graph-body').addEventListener('change', e => {
      if (e.target.id === 'ds-prov-asset') U.set({ selAsset: e.target.value }, { recompute: false });
    });
  }
  function render() {
    space();
    graph();
    sparql();
  }

  LST.pages = LST.pages || {};
  LST.pages.data = { init, render };
})();
