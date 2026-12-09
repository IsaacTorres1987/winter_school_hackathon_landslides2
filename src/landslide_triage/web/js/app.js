/* Router, header and start-up. Pages live in js/pages/; each has init() and render(). */
(function () {
  'use strict';
  const LST = window.LST, M = LST.model, U = LST.ui, D = window.LST_DATA;
  const { state, icon } = U;
  const $ = U.$, $$ = U.$$;
  const PAGES = { overview: 'Overview', map: 'Live map', assets: 'Assets & actions', data: 'Data & sources', method: 'How it works' };
  let current = null;

  function hydrateIcons(root) {
    $$('i[data-icon]', root).forEach(el => { el.outerHTML = icon(el.dataset.icon); });
  }

  function parseHash() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    const [name, anchor] = h.split('/');
    return { name: PAGES[name] ? name : 'overview', anchor: anchor || '' };
  }

  function show(name, anchor) {
    const changed = current !== name;
    current = name;
    $$('.page').forEach(s => s.classList.toggle('active', s.id === 'page-' + name));
    $$('#nav a').forEach(a => {
      const on = a.dataset.page === name;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.body.classList.toggle('on-map', name === 'map');
    document.body.classList.remove('menu-open', 'ins-open');
    $('#menu-btn').setAttribute('aria-expanded', 'false');
    document.title = PAGES[name] + ' · Landslide Triage';
    const page = LST.pages[name];
    if (page && page.init) page.init();
    if (page && page.render) page.render();
    if (name === 'map') requestAnimationFrame(() => {
      LST.map.resize();
      if (pending && LST.map.isReady()) { if (pending === 'pilot') LST.map.goPilot(); else LST.map.goEurope(); }
      pending = null;
    });
    if (anchor) {
      const el = document.getElementById(anchor);
      if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: changed ? 'auto' : 'smooth', block: 'start' }));
    } else if (changed) {
      window.scrollTo(0, 0);
    }
  }

  function route() {
    const { name, anchor } = parseHash();
    show(name, anchor);
  }

  // In-page links (#some-id) scroll inside the current page instead of changing it.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href.startsWith('#/')) return;
    const el = document.getElementById(href.slice(1));
    if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); history.replaceState(null, '', '#/' + current + '/' + href.slice(1)); }
  });

  // Table-of-contents highlighting on the long pages.
  function watchToc() {
    const links = $$('.toc a');
    const targets = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const id = en.target.id;
        links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    targets.forEach(t => io.observe(t));
  }

  // ---- header -----------------------------------------------------------------------------------------
  function renderHeader() {
    const P = state.P, R = U.R;
    const worst = R.europe.red ? U.CLS.RED.color : R.europe.amber ? U.CLS.AMBER.color : U.CLS.GREEN.color;
    $('#scen-pill').innerHTML = '<span class="dot" style="background:' + worst + '"></span>' + icon(U.SCEN[P.scenario].icon) + '<span>' + U.esc(U.scenarioLine(P)) + '</span>';
    $('#nav-status').innerHTML = '<span class="dot" style="background:' + worst + '"></span>Simulation: <b>' + U.esc(U.scenarioLine(P)) + '</b><a class="example-pill" style="display:inline-block;margin-left:auto" href="#/data">Example data</a>';
    $('#role').value = state.role;
  }

  // Level changes from any page: if the map is not on screen yet, fly once it is.
  let pending = null;
  function goPilot() {
    U.set({ level: 'pilot', selCell: null }, { recompute: false });
    if (current !== 'map') { pending = 'pilot'; location.hash = '#/map'; return; }
    LST.map.goPilot();
  }
  function goEurope() {
    U.set({ level: 'europe', selAsset: null }, { recompute: false });
    if (current !== 'map') { pending = 'europe'; location.hash = '#/map'; return; }
    LST.map.goEurope();
  }

  function boot() {
    hydrateIcons(document);
    U.load();
    U.compute();
    $('#role').addEventListener('change', e => U.set({ role: e.target.value }, { recompute: false }));
    $('#scen-pill').addEventListener('click', () => {
      location.hash = '#/map';
      if (window.matchMedia('(max-width: 860px)').matches) {
        const b = document.querySelector('#mobile-tabs button[data-tab="sim"]');
        if (b) b.click();
      }
    });
    $('#menu-btn').addEventListener('click', () => {
      const open = !document.body.classList.contains('menu-open');
      document.body.classList.toggle('menu-open', open);
      $('#menu-btn').setAttribute('aria-expanded', String(open));
    });
    U.on(() => {
      renderHeader();
      const page = LST.pages[current];
      if (page && page.render) page.render();
    });
    document.addEventListener('lst:map-ready', () => {
      if (state.level === 'pilot') LST.map.goPilot(false);
    });
    window.addEventListener('hashchange', route);
    renderHeader();
    route();
    watchToc();
    window.addEventListener('resize', () => { if (current === 'map') LST.map.resize(); });
  }

  LST.app = { goPilot, goEurope, current: () => current };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
