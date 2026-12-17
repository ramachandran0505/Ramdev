import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(import.meta.dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const appRouteHtml = fs.readFileSync(path.join(root, 'healthtracker/index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const js = fs.readFileSync(path.join(root, 'script.js'), 'utf8');

function createClassList(initial = []) {
  const set = new Set(initial);
  return {
    add: (...cls) => cls.forEach((c) => set.add(c)),
    remove: (...cls) => cls.forEach((c) => set.delete(c)),
    toggle: (c, force) => {
      if (force === undefined) {
        if (set.has(c)) { set.delete(c); return false; }
        set.add(c); return true;
      }
      if (force) set.add(c); else set.delete(c);
      return force;
    },
    contains: (c) => set.has(c),
  };
}

function createElement(tag, { id = '', classes = [], attrs = {}, text = '' } = {}) {
  const listeners = {};
  const attrMap = new Map(Object.entries(attrs));
  const el = {
    tagName: tag.toUpperCase(),
    id,
    textContent: text,
    hidden: false,
    style: {},
    offsetWidth: 80,
    offsetLeft: 10,
    offsetHeight: 0,
    children: [],
    classList: createClassList(classes),
    getAttribute: (k) => (attrMap.has(k) ? attrMap.get(k) : null),
    setAttribute: (k, v) => attrMap.set(k, String(v)),
    removeAttribute: (k) => attrMap.delete(k),
    addEventListener: (ev, fn) => {
      listeners[ev] = listeners[ev] || [];
      listeners[ev].push(fn);
    },
    dispatchEvent: (evObj) => {
      const list = listeners[evObj.type] || [];
      list.forEach((fn) => fn.call(el, evObj));
    },
    click: () => el.dispatchEvent({ type: 'click', target: el }),
    focus: () => { el.focused = true; },
    contains: (node) => node === el || el.children.includes(node),
    select: () => {},
    appendChild: (child) => el.children.push(child),
    removeChild: (child) => {
      el.children = el.children.filter((c) => c !== child);
    },
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 100, width: 400, height: 300 }),
  };
  return el;
}

function runScriptHarness() {
  const docListeners = {};
  const winListeners = {};
  let copiedText = null;

  const yr = createElement('span', { id: 'yr', text: '2026' });
  const hdr = createElement('header', { id: 'hdr' });
  const menuBtn = createElement('button', { id: 'menuBtn', attrs: { 'aria-expanded': 'false' } });
  const nav = createElement('nav', { id: 'nav' });
  const navPill = createElement('span', { id: 'navPill' });
  const navLinks = ['#services', '#work', '#stack', '#experience', '#about', '#contact'].map((href, idx) =>
    createElement('a', { attrs: { href }, text: href.slice(1) })
  );
  navLinks.forEach((a, idx) => { a.offsetLeft = idx * 90; });
  nav.querySelectorAll = (sel) => (sel === 'a' ? navLinks : []);
  nav.querySelector = (sel) => {
    const m = sel.match(/a\[href="(#[^"]+)"\]/);
    if (m) return navLinks.find((a) => a.getAttribute('href') === m[1]) || null;
    if (sel === 'a[aria-current="true"]') return navLinks.find((a) => a.getAttribute('aria-current') === 'true') || null;
    return null;
  };

  const bar = createElement('div', { id: 'bar' });
  const toTop = createElement('a', { id: 'toTop' });
  const expTimeline = createElement('div', { id: 'expTimeline' });
  const expSpine = createElement('div', { id: 'expSpine' });

  const workbench = createElement('div', { id: 'workbench' });
  const wbTabs = ['profile', 'stack', 'status'].map((name, i) =>
    createElement('button', {
      classes: i === 0 ? ['wb-tab', 'is-active'] : ['wb-tab'],
      attrs: { 'data-tab': name, 'aria-selected': i === 0 ? 'true' : 'false' },
    })
  );
  const wbPanes = ['profile', 'stack', 'status'].map((name, i) => {
    const p = createElement('pre', {
      classes: i === 0 ? ['wb-pane', 'is-active'] : ['wb-pane'],
      attrs: { 'data-pane': name },
    });
    p.hidden = i !== 0;
    return p;
  });
  workbench.querySelectorAll = (sel) => {
    if (sel === '.wb-tab') return wbTabs;
    if (sel === '.wb-pane') return wbPanes;
    return [];
  };

  const filterBtns = ['all', 'web', 'api', 'tooling'].map((f, i) =>
    createElement('button', {
      classes: i === 0 ? ['filter-btn', 'is-active'] : ['filter-btn'],
      attrs: { 'data-filter': f },
    })
  );
  const stackChips = [
    createElement('div', { classes: ['stack-chip'], attrs: { 'data-cat': 'web' } }),
    createElement('div', { classes: ['stack-chip'], attrs: { 'data-cat': 'api' } }),
    createElement('div', { classes: ['stack-chip'], attrs: { 'data-cat': 'tooling' } }),
  ];

  const contact = createElement('section', { id: 'contact' });
  const spotlight = createElement('div', { id: 'spotlight' });
  const toast = createElement('div', { id: 'toast' });
  const copyLabel = createElement('span', { classes: ['copy-label'], text: 'Copy email' });
  const copyBtn = createElement('button', { id: 'copyBtn', attrs: { 'data-copy': 'ramachandranboominathan@gmail.com' } });
  copyBtn.querySelector = (sel) => (sel === '.copy-label' ? copyLabel : null);

  const byId = {
    yr, hdr, menuBtn, nav, navPill, bar, toTop, expTimeline, expSpine,
    workbench, contact, spotlight, toast, copyBtn,
  };

  const docEl = {
    scrollHeight: 2000,
    clientHeight: 800,
    scrollTop: 700,
  };

  const documentMock = {
    documentElement: docEl,
    body: createElement('body'),
    getElementById: (id) => byId[id] || null,
    querySelectorAll: (sel) => {
      if (sel === '.filter-btn') return filterBtns;
      if (sel === '.stack-chip') return stackChips;
      if (sel === '.reveal') return [];
      if (sel === '.magnetic') return [];
      return [];
    },
    createElement: (tag) => createElement(tag),
    execCommand: () => true,
    addEventListener: (ev, fn) => {
      docListeners[ev] = docListeners[ev] || [];
      docListeners[ev].push(fn);
    },
  };

  const windowMock = {
    innerWidth: 1280,
    innerHeight: 800,
    isSecureContext: true,
    matchMedia: () => ({ matches: false }),
    addEventListener: (ev, fn) => {
      winListeners[ev] = winListeners[ev] || [];
      winListeners[ev].push(fn);
    },
    IntersectionObserver: function () {
      return { observe: () => {}, unobserve: () => {} };
    },
  };

  const context = {
    window: windowMock,
    document: documentMock,
    navigator: {
      clipboard: {
        writeText: (val) => {
          copiedText = val;
          return Promise.resolve();
        },
      },
    },
    requestAnimationFrame: (fn) => fn(),
    setTimeout,
    clearTimeout,
    Date,
    IntersectionObserver: windowMock.IntersectionObserver,
  };

  vm.runInNewContext(js, context);

  return {
    byId, wbTabs, wbPanes, filterBtns, stackChips, copyLabel, navLinks,
    docListeners,
    getCopiedText: () => copiedText,
  };
}

test('index.html links styles.css and script.js and has valid internal anchors', () => {
  assert.match(html, /<link\s+rel="stylesheet"\s+href="styles\.css">/);
  assert.match(html, /<script\s+src="script\.js"\s+defer><\/script>/);
  assert.match(html, /rel="canonical"/);
  assert.match(html, /application\/ld\+json/);

  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const internalLinks = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  assert.ok(internalLinks.length > 0, 'Expected internal anchor links');
  for (const target of internalLinks) {
    assert.ok(ids.has(target), `Missing target id="${target}" in index.html`);
  }
});

test('index.html includes accessibility and security attributes', () => {
  assert.match(html, /<html\s+lang="en">/);
  assert.match(html, /<a\s+class="skip"\s+href="#main">/);
  assert.match(html, /<main\s+id="main">/);
  assert.match(html, /role="status"\s+aria-live="polite"/);
  assert.match(html, /aria-controls="pane-profile"/);
  assert.match(html, /role="tabpanel"\s+aria-labelledby="tab-profile"/);
  assert.match(html, /aria-pressed="true"/);

  const blankLinks = [...html.matchAll(/<a[^>]*target="_blank"[^>]*>/g)];
  assert.ok(blankLinks.length > 0);
  for (const tag of blankLinks) {
    assert.match(tag[0], /rel="noopener"/, `External link missing rel="noopener": ${tag[0]}`);
  }
});

test('styles.css defines palette tokens, responsive rules, and reduced-motion support', () => {
  for (const token of ['--canvas:', '--ink:', '--signal:', '--volt:', '--dark-bg:']) {
    assert.ok(css.includes(token), `Missing CSS token ${token}`);
  }
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)/);
  assert.match(css, /@media\s*\(max-width:\s*520px\)/);
  assert.match(css, /@media\s*\(max-height:\s*520px\)\s*and\s*\(orientation:\s*landscape\)/);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /overflow-x:\s*hidden/);
  assert.match(css, /min\(100%,/);
  assert.match(css, /@keyframes\s+navDrop/);
  assert.match(css, /@font-face/);
  assert.match(css, /font-family:'Inter Variable'/);
  assert.match(css, /font-weight:100 900/);
  assert.match(css, /--font-sans:'Inter Variable',sans-serif/);
  assert.doesNotMatch(css, /-apple-system|Segoe UI|Roboto|SF Pro/);
  assert.match(css, /-webkit-font-smoothing:\s*antialiased/);
  assert.match(css, /-moz-osx-font-smoothing:\s*grayscale/);
  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
  assert.doesNotMatch(appRouteHtml, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
});

test('script.js initializes year, scroll indicators, and mobile menu toggle', () => {
  const env = runScriptHarness();
  assert.equal(String(env.byId.yr.textContent), String(new Date().getFullYear()));
  assert.equal(env.byId.toTop.classList.contains('show'), true);
  assert.equal(env.byId.hdr.classList.contains('is-scrolled'), true);

  env.byId.menuBtn.click();
  assert.equal(env.byId.hdr.classList.contains('nav-open'), true);
  assert.equal(env.byId.menuBtn.getAttribute('aria-expanded'), 'true');

  (env.docListeners.keydown || []).forEach((fn) => fn({ key: 'Escape' }));
  assert.equal(env.byId.hdr.classList.contains('nav-open'), false);
  assert.equal(env.byId.menuBtn.getAttribute('aria-expanded'), 'false');

  env.byId.menuBtn.click();
  assert.equal(env.byId.hdr.classList.contains('nav-open'), true);
  (env.docListeners.click || []).forEach((fn) => fn({ target: env.byId.contact }));
  assert.equal(env.byId.hdr.classList.contains('nav-open'), false);

  // Hovering a nav link moves pill and sets .is-pill-active only on hovered link
  env.navLinks[1].dispatchEvent({ type: 'mouseenter', target: env.navLinks[1] });
  assert.equal(env.byId.navPill.classList.contains('is-ready'), true);
  assert.equal(env.navLinks[1].classList.contains('is-pill-active'), true);
  assert.equal(env.navLinks[0].classList.contains('is-pill-active'), false);

  // Leaving nav with no active section hides pill and clears .is-pill-active
  env.byId.nav.dispatchEvent({ type: 'mouseleave', target: env.byId.nav });
  assert.equal(env.byId.navPill.classList.contains('is-ready'), false);
  assert.equal(env.navLinks[1].classList.contains('is-pill-active'), false);
});

test('script.js switches workbench tabs and filters stack chips', () => {
  const env = runScriptHarness();

  // Switch to stack tab
  env.wbTabs[1].click();
  assert.equal(env.wbTabs[1].classList.contains('is-active'), true);
  assert.equal(env.wbTabs[1].getAttribute('aria-selected'), 'true');
  assert.equal(env.wbPanes[1].hidden, false);
  assert.equal(env.wbPanes[0].hidden, true);

  // Filter stack to "api"
  env.filterBtns[2].click();
  assert.equal(env.stackChips[0].classList.contains('is-hidden'), true);
  assert.equal(env.stackChips[1].classList.contains('is-hidden'), false);
  assert.equal(env.stackChips[2].classList.contains('is-hidden'), true);
  assert.equal(env.filterBtns[2].getAttribute('aria-pressed'), 'true');
  assert.equal(env.filterBtns[0].getAttribute('aria-pressed'), 'false');

  // ArrowRight keyboard navigation on workbench tabs
  env.wbTabs[1].dispatchEvent({ type: 'keydown', key: 'ArrowRight', preventDefault: () => {} });
  assert.equal(env.wbTabs[2].classList.contains('is-active'), true);
  assert.equal(env.wbTabs[2].focused, true);
  assert.equal(env.wbPanes[2].hidden, false);
});

test('script.js copies email and updates button and toast state', async () => {
  const env = runScriptHarness();
  env.byId.copyBtn.click();
  await new Promise((r) => setTimeout(r, 10));

  assert.equal(env.getCopiedText(), 'ramachandranboominathan@gmail.com');
  assert.equal(env.byId.copyBtn.classList.contains('is-copied'), true);
  assert.equal(env.copyLabel.textContent, 'Copied!');
  assert.equal(env.byId.toast.classList.contains('show'), true);
});

test('Apps section and /healthtracker route include Health Tracker details and valid links', () => {
  assert.match(html, /href="#apps"/);
  assert.match(html, /id="apps"/);
  assert.match(html, /Health Tracker/);
  assert.match(html, /com\.ram\.healthtracker/);
  assert.match(html, /https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.ram\.healthtracker/);
  assert.match(html, /https:\/\/mcatechspace\.in\/healthtracker/);
  assert.match(html, /href="healthtracker\/index\.html"/);

  assert.match(appRouteHtml, /<link\s+rel="stylesheet"\s+href="\.\.\/styles\.css">/);
  assert.match(appRouteHtml, /<script\s+src="\.\.\/script\.js"\s+defer><\/script>/);
  assert.match(appRouteHtml, /rel="canonical"/);
  assert.match(appRouteHtml, /application\/ld\+json/);
  assert.match(appRouteHtml, /href="\.\.\/index\.html#apps"/);
  assert.match(appRouteHtml, /Health Tracker/);
  assert.match(appRouteHtml, /com\.ram\.healthtracker/);
  assert.match(appRouteHtml, /https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.ram\.healthtracker/);
});

test('Reference portfolio projects, grades, phone, and social links are present', () => {
  for (const url of [
    'https://ramachandran0505.github.io/skmcart/',
    'https://ramachandran0505.github.io/Map-Route/',
    'https://ramachandran0505.github.io/Eyeball/',
    'https://ramachandran0505.github.io/Ball-Moving/',
    'https://ramachandran0505.github.io/Calculator/',
    'https://www.instagram.com/ram__pvtz?evlk=YnVuOTRnY3UzOTB2',
    'tel:+916381122084',
  ]) {
    assert.ok(html.includes(url), `Missing reference link: ${url}`);
  }
  assert.match(html, /83\.75%/);
  assert.match(html, /Thiruvarur, TN/);
  assert.match(css, /@keyframes\s+phoneFloat/);
  assert.match(css, /\.mini-work/);
});
