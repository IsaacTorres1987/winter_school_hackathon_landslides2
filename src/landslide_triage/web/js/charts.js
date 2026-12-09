/* Two small SVG charts for the Method page, drawn from the live simulation. */
(function () {
  'use strict';
  const LST = window.LST, M = LST.model, U = LST.ui;
  const NS = 'http://www.w3.org/2000/svg';
  // Ground classes 1-5 as an ordinal single-hue ramp (light end clears 2:1 on white).
  const GROUND = ['#d8a171', '#be844f', '#a16933', '#854f15', '#492702'];

  function frame(el, h, m) {
    const w = Math.max(320, el.clientWidth || 640);
    return { w, h, m, iw: w - m.l - m.r, ih: h - m.t - m.b };
  }
  function tipFor(el) {
    let t = el.querySelector('.chart-tip');
    if (!t) { t = document.createElement('div'); t.className = 'chart-tip'; el.appendChild(t); }
    return t;
  }
  function placeTip(el, t, x, y) {
    t.style.display = 'block';
    const w = t.offsetWidth, cw = el.clientWidth;
    t.style.left = Math.min(cw - w - 4, Math.max(4, x + 14)) + 'px';
    t.style.top = Math.max(0, y - 10) + 'px';
  }

  // ---- hazard by rain, one line per ground class ------------------------------------
  function hazardCurves(el, P, drought) {
    const F = frame(el, 320, { l: 46, r: 74, t: 16, b: 42 });
    const xMax = 300, X = v => F.m.l + v / xMax * F.iw, Y = v => F.m.t + (1 - v) * F.ih;
    const dry = drought ? Math.max(P.droughtDays, 48) : 4;
    let s = '<svg viewBox="0 0 ' + F.w + ' ' + F.h + '" role="img" aria-label="Hazard by 72-hour rain for ground classes 1 to 5">';
    // level bands
    s += '<rect x="' + F.m.l + '" y="' + Y(1) + '" width="' + F.iw + '" height="' + (Y(P.redHazard) - Y(1)) + '" fill="#fdeded"/>';
    s += '<rect x="' + F.m.l + '" y="' + Y(P.redHazard) + '" width="' + F.iw + '" height="' + (Y(P.amberHazard) - Y(P.redHazard)) + '" fill="#fff5d9"/>';
    // grid + axes
    s += '<g class="grid">' + [0, 0.25, 0.5, 0.75, 1].map(v => '<line x1="' + F.m.l + '" x2="' + (F.m.l + F.iw) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/>').join('') + '</g>';
    s += '<g class="ax">' + [0, 0.25, 0.5, 0.75, 1].map(v => '<text x="' + (F.m.l - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v.toFixed(2) + '</text>').join('') +
      [0, 50, 100, 150, 200, 250, 300].map(v => '<text x="' + X(v) + '" y="' + (F.m.t + F.ih + 17) + '" text-anchor="middle">' + v + '</text>').join('') +
      '<line x1="' + F.m.l + '" x2="' + (F.m.l + F.iw) + '" y1="' + Y(0) + '" y2="' + Y(0) + '"/></g>';
    s += '<text class="axt" x="' + (F.m.l + F.iw / 2) + '" y="' + (F.h - 4) + '" text-anchor="middle">Rain in 72 hours (mm)</text>';
    s += '<text class="axt" transform="translate(12 ' + (F.m.t + F.ih / 2) + ') rotate(-90)" text-anchor="middle">Hazard</text>';
    // thresholds
    const thr = (v, col, label) => '<line x1="' + F.m.l + '" x2="' + (F.m.l + F.iw) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + col + '" stroke-width="1.5" stroke-dasharray="5 4"/>' +
      '<text class="lbl" x="' + (F.m.l + 6) + '" y="' + (Y(v) - 5) + '" fill="' + col + '">' + label + '</text>';
    s += thr(P.redHazard, '#a3191b', 'Act now from ' + P.redHazard.toFixed(2)) + thr(P.amberHazard, '#7a4d00', 'Inspect from ' + P.amberHazard.toFixed(2));
    s += '<line x1="' + X(P.rainThreshold) + '" x2="' + X(P.rainThreshold) + '" y1="' + Y(1) + '" y2="' + Y(0) + '" stroke="#48566a" stroke-width="1.2" stroke-dasharray="3 3"/>' +
      '<text class="lbl" x="' + (X(P.rainThreshold) + 5) + '" y="' + (Y(0) - 8) + '" fill="#48566a">full trigger ' + P.rainThreshold + ' mm</text>';
    // curves
    const ends = [];
    for (let c = 1; c <= 5; c++) {
      let d = '';
      for (let r = 0; r <= xMax; r += 2) d += (r ? 'L' : 'M') + X(r).toFixed(1) + ' ' + Y(M.zoneHazard(c, r, dry, P)).toFixed(1);
      s += '<path d="' + d + '" fill="none" stroke="' + GROUND[c - 1] + '" stroke-width="2" stroke-linejoin="round"/>';
      ends.push({ c, y: Y(M.zoneHazard(c, xMax, dry, P)) });
    }
    // direct labels at the right end, nudged apart
    ends.sort((a, b) => a.y - b.y);
    for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 13) ends[k].y = ends[k - 1].y + 13;
    ends.forEach(e => { s += '<text class="lbl" x="' + (F.m.l + F.iw + 6) + '" y="' + (e.y + 4) + '" fill="#48566a">class ' + e.c + '</text>'; });
    s += '<line class="xh" x1="0" x2="0" y1="' + Y(1) + '" y2="' + Y(0) + '" stroke="#142033" stroke-width="1" visibility="hidden"/>';
    s += '<rect class="hit" x="' + F.m.l + '" y="' + F.m.t + '" width="' + F.iw + '" height="' + F.ih + '" fill="transparent"/></svg>';
    el.innerHTML = s;
    const svg = el.querySelector('svg'), xh = svg.querySelector('.xh'), tip = tipFor(el);
    const hit = svg.querySelector('.hit');
    hit.addEventListener('mousemove', ev => {
      const box = svg.getBoundingClientRect(), k = F.w / box.width;
      const px = (ev.clientX - box.left) * k;
      const rain = Math.max(0, Math.min(xMax, Math.round((px - F.m.l) / F.iw * xMax)));
      xh.setAttribute('x1', X(rain)); xh.setAttribute('x2', X(rain)); xh.setAttribute('visibility', 'visible');
      let h = '<b>' + rain + ' mm in 72 h</b>' + (drought ? ' · after ' + dry + ' dry days' : '');
      for (let c = 5; c >= 1; c--) {
        const hz = M.zoneHazard(c, rain, dry, P), lv = hz >= P.redHazard ? 'RED' : hz >= P.amberHazard ? 'AMBER' : 'GREEN';
        h += '<div style="display:flex;gap:8px;align-items:center;margin-top:3px"><i style="width:12px;height:3px;border-radius:2px;background:' + GROUND[c - 1] + '"></i>class ' + c +
          '<b style="margin-left:auto">' + hz.toFixed(2) + '</b>' + (lv !== 'GREEN' ? U.badge(lv, { small: true }) : '') + '</div>';
      }
      tip.innerHTML = h;
      placeTip(el, tip, X(rain) / k, (ev.clientY - box.top));
    });
    hit.addEventListener('mouseleave', () => { xh.setAttribute('visibility', 'hidden'); tip.style.display = 'none'; });
  }

  // ---- every asset by hazard and risk, on top of the level regions ---------------------------
  function riskMatrix(el, results, P, label) {
    const F = frame(el, 360, { l: 48, r: 20, t: 14, b: 44 });
    const X = v => F.m.l + v * F.iw, Y = v => F.m.t + (1 - v) * F.ih;
    let s = '<svg viewBox="0 0 ' + F.w + ' ' + F.h + '" role="img" aria-label="Assets by hazard and risk, with the areas of the three levels">';
    s += '<rect x="' + X(0) + '" y="' + Y(1) + '" width="' + F.iw + '" height="' + F.ih + '" fill="#e6f6e9"/>';
    s += '<rect x="' + X(P.amberHazard) + '" y="' + Y(1) + '" width="' + (X(1) - X(P.amberHazard)) + '" height="' + F.ih + '" fill="#fff5d9"/>';
    s += '<rect x="' + X(0) + '" y="' + Y(1) + '" width="' + F.iw + '" height="' + (Y(P.amberRisk) - Y(1)) + '" fill="#fff5d9"/>';
    s += '<rect x="' + X(P.redHazard) + '" y="' + Y(1) + '" width="' + (X(1) - X(P.redHazard)) + '" height="' + (Y(P.redRisk) - Y(1)) + '" fill="#fdeded"/>';
    s += '<g class="grid">' + [0.25, 0.5, 0.75].map(v => '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + Y(0) + '" y2="' + Y(1) + '" stroke-opacity=".6"/><line x1="' + X(0) + '" x2="' + X(1) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke-opacity=".6"/>').join('') + '</g>';
    s += '<line x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(1) + '" y2="' + Y(1) + '" stroke="#9aa7b8" stroke-dasharray="4 4"/>';
    s += '<text class="lbl" x="' + (X(0.56)) + '" y="' + (Y(0.6) - 6) + '" fill="#6f7b8c" transform="rotate(-' + (Math.atan(F.ih / F.iw) * 180 / Math.PI).toFixed(1) + ' ' + X(0.56) + ' ' + (Y(0.6) - 6) + ')">risk = hazard (full exposure)</text>';
    s += '<text class="lbl" x="' + (X(1) - 6) + '" y="' + (Y(1) + 16) + '" text-anchor="end" fill="#a3191b">3 · Act now</text>';
    s += '<text class="lbl" x="' + (X(P.amberHazard) + 6) + '" y="' + (Y(0) - 8) + '" fill="#7a4d00">2 · Inspect</text>';
    s += '<text class="lbl" x="' + (X(0) + 6) + '" y="' + (Y(0) - 8) + '" fill="#0b6a1c">1 · Monitor</text>';
    s += '<g class="ax">' + [0, 0.25, 0.5, 0.75, 1].map(v => '<text x="' + X(v) + '" y="' + (Y(0) + 17) + '" text-anchor="middle">' + v.toFixed(2) + '</text><text x="' + (X(0) - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v.toFixed(2) + '</text>').join('') +
      '<line x1="' + X(0) + '" x2="' + X(1) + '" y1="' + Y(0) + '" y2="' + Y(0) + '"/></g>';
    s += '<text class="axt" x="' + (F.m.l + F.iw / 2) + '" y="' + (F.h - 4) + '" text-anchor="middle">Hazard</text>';
    s += '<text class="axt" transform="translate(12 ' + (F.m.t + F.ih / 2) + ') rotate(-90)" text-anchor="middle">Risk = hazard × exposure</text>';
    const pts = results.map(r => ({ r, x: X(r.hazard), y: Y(r.risk), c: label ? label(r) : r.cls }));
    pts.forEach((p, i) => {
      s += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="6.5" fill="' + U.CLS[p.c].color + '" stroke="#fff" stroke-width="2" data-i="' + i + '"/>';
    });
    // selective direct labels: the act-now assets, skipping collisions
    const placed = [];
    pts.filter(p => p.c === 'RED').sort((a, b) => a.y - b.y).forEach(p => {
      const ly = p.y + 4;
      if (placed.some(q => Math.abs(q - ly) < 13)) return;
      placed.push(ly);
      const left = p.x > F.m.l + F.iw * 0.72;
      s += '<text class="lbl" x="' + (p.x + (left ? -10 : 10)) + '" y="' + ly + '" text-anchor="' + (left ? 'end' : 'start') + '" fill="#142033">' + U.esc(p.r.asset.name.replace(/, segment (\d)/, ' $1')) + '</text>';
    });
    s += '</svg>';
    el.innerHTML = s;
    const tip = tipFor(el), svg = el.querySelector('svg');
    svg.querySelectorAll('circle[data-i]').forEach(c => {
      c.style.cursor = 'pointer';
      c.addEventListener('mouseenter', ev => {
        const p = pts[+c.dataset.i], box = svg.getBoundingClientRect(), k = box.width / F.w;
        c.setAttribute('r', '8.5');
        tip.innerHTML = '<b>' + U.esc(p.r.asset.name) + '</b><div style="margin:4px 0">' + U.badge(p.c, { small: true }) + '</div>hazard <b>' + p.r.hazard.toFixed(2) + '</b> · risk <b>' + p.r.risk.toFixed(2) + '</b><br>exposure ' + p.r.exposure.toFixed(2);
        placeTip(el, tip, p.x * k, p.y * k);
      });
      c.addEventListener('mouseleave', () => { c.setAttribute('r', '6.5'); tip.style.display = 'none'; });
    });
  }

  LST.charts = { hazardCurves, riskMatrix, GROUND };
})();
