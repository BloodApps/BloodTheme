// The menu on the left of every website of BloodApps. The pages do not carry a copy: each one loads this file from
// https://bloodtheme.bloodapps.org/menu.js, so a change here or in sites.js reaches all of them when BloodTheme is
// published.
//
//   <header class="side" data-blood-menu data-current="BloodLabel">
//     <a class="brand" href="https://bloodapps.org/" data-blood-menu-fallback>BloodApps</a>
//     ... what the page itself has in this column, such as its buttons ...
//   </header>
//   <script type="module" async src="https://bloodtheme.bloodapps.org/menu.js"></script>
//
// The menu goes to the top of that header and its list of pages in front of `.controls` or `.end`, or to the bottom.
// Without a script, or when this file cannot be loaded, the fallback link stays.
//
// On a wide window it folds to a strip of logos; on a small one a button opens and closes the list. The colours and
// fonts are those of the page (the theme Vein, Anybody and Archivo).
//
// A folded menu stays folded on every website: while it is folded, and only then, one cookie for bloodapps.org and its
// subdomains holds `blood-menu=folded`. The script in the head of a page (blood-in.js) reads it too, so that the column
// is narrow from the first picture on.

import './blood-logos.js';
import { HOME, SITES, linkTo } from './sites.js';

const WORDS = {
  en: {
    nav: 'BloodApps', all: 'All apps', fold: 'Close the menu', unfold: 'Open the menu', away: 'GitHub',
    awayLong: 'page not online yet, opens GitHub',
  },
  de: {
    nav: 'BloodApps', all: 'Alle Apps', fold: 'Menü zuklappen', unfold: 'Menü aufklappen', away: 'GitHub',
    awayLong: 'Seite noch nicht online, öffnet GitHub',
  },
};

export const words = (lang) => WORDS[String(lang).toLowerCase().startsWith('de') ? 'de' : 'en'];

/** The links of the menu for the page `current` in the language `lang`: the home of BloodApps first, then the apps. */
export function entries(current, lang) {
  const german = words(lang) === WORDS.de;
  return [HOME, ...SITES].map((site) => {
    const here = site.name === current;
    const own = german && site.template ? '/de/' : '/';
    return {
      name: site.name,
      mood: site.mood,
      here,
      away: !here && Boolean(site.until),
      // The page that is shown stays on its own host, also while it is tried on a computer.
      href: here ? own : linkTo(site, german ? 'de' : 'en'),
    };
  });
}

const COOKIE = 'blood-menu=folded';
const YEAR = 365 * 24 * 60 * 60;

/** Whether the menu was folded on this or another website of BloodApps. */
export const remembered = (cookies) => cookies.split('; ').includes(COOKIE);

/** The cookie that keeps the menu folded on all pages of `host`, or takes it away again. */
export function remember(folded, host) {
  const domain = host === 'bloodapps.org' || host.endsWith('.bloodapps.org') ? '; Domain=bloodapps.org; Secure' : '';
  return `${COOKIE}; Path=/; Max-Age=${folded ? YEAR : 0}; SameSite=Lax${domain}`;
}

const STYLE = `
[data-blood-menu] { font: 1rem/1.4 Archivo, system-ui, sans-serif; }
[data-blood-menu] .bm-head { display: flex; align-items: center; gap: 0.25rem; }
[data-blood-menu] .bm-brand { display: flex; flex: 1; min-width: 0; align-items: center; gap: 0.6rem; min-height: 44px; padding: 0 0.25rem; color: inherit; font: 800 1.25rem/1 Anybody, "Arial Black", system-ui, sans-serif; text-decoration: none; }
[data-blood-menu] button { display: inline-grid; flex: none; place-items: center; min-width: 44px; min-height: 44px; margin: 0; padding: 0 0.625rem; border: 1px solid var(--line, #ccc); border-radius: var(--radius-round, 999px); background: var(--panel, transparent); color: var(--text, inherit); font: 650 0.9375rem/1 Archivo, system-ui, sans-serif; cursor: pointer; }
[data-blood-menu] button:hover { background: var(--raised, #eee); }
[data-blood-menu] .bm-fold svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; transition: rotate 180ms; }
[data-blood-menu] .bm-nav { display: block; margin: 0; padding: 0; overflow: visible; }
[data-blood-menu] .bm-list { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
[data-blood-menu] .bm-list a { display: flex; align-items: center; justify-content: flex-start; gap: 0.6rem; min-height: 40px; padding: 0 0.5rem; border-radius: var(--radius-m, 10px); color: var(--side-quiet, inherit); font-weight: 600; text-decoration: none; }
[data-blood-menu] .bm-list a::before { content: none; }
[data-blood-menu] .bm-list a:hover, [data-blood-menu] .bm-list a[aria-current] { background: var(--raised, #eee); color: var(--side-text, inherit); }
[data-blood-menu] .bm-list a[aria-current] { box-shadow: inset 3px 0 0 var(--accent-text, currentColor); }
[data-blood-menu] .bm-logo { flex: none; line-height: 0; }
[data-blood-menu] .bm-logo img { display: block; }
[data-blood-menu] .bm-away { margin-left: auto; font-size: 0.75rem; font-weight: 500; }
[data-blood-menu] .bm-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
[data-blood-menu] a:focus-visible, [data-blood-menu] button:focus-visible { outline: 3px solid var(--accent-text, currentColor); outline-offset: -3px; }

@media (min-width: 60.0625rem) {
  .shell:has(> [data-blood-menu]) { grid-template-columns: 16.5rem minmax(0, 1fr); }
  .shell:has(> [data-blood-menu].bm-folded) { grid-template-columns: 4.5rem minmax(0, 1fr); }
  [data-blood-menu] { gap: 0.75rem; overflow-x: clip; }
  [data-blood-menu] .bm-open { display: none; }
  [data-blood-menu].bm-folded { padding-inline: 0.5rem; }
  [data-blood-menu].bm-folded .bm-head { flex-direction: column; }
  [data-blood-menu].bm-folded .bm-brand { flex: none; justify-content: center; padding: 0; }
  [data-blood-menu].bm-folded .bm-list a { justify-content: center; padding: 0; }
  [data-blood-menu].bm-folded .bm-fold svg { rotate: 180deg; }
  [data-blood-menu].bm-folded .bm-name, [data-blood-menu].bm-folded .bm-away { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  /* The page's own links do not fit the strip; its buttons stand on top of each other. */
  [data-blood-menu].bm-folded > nav:not(.bm-nav), [data-blood-menu].bm-folded > .end > a { display: none; }
  [data-blood-menu].bm-folded > .controls, [data-blood-menu].bm-folded > .end, [data-blood-menu].bm-folded .modes { display: flex; flex-direction: column; align-items: center; gap: 0.375rem; padding: 0; }
  [data-blood-menu].bm-folded > .controls > * { min-width: 44px; padding-inline: 0; font-size: 0.75rem; }
}

@media (max-width: 60rem) {
  [data-blood-menu] .bm-head { flex: 1 1 auto; }
  [data-blood-menu] .bm-brand { margin-right: auto; }
  [data-blood-menu] .bm-fold { display: none; }
  header[data-blood-menu] .bm-nav { display: none; width: 100%; }
  header[data-blood-menu].bm-open-list .bm-nav { display: block; }
  [data-blood-menu] .bm-list { grid-template-columns: repeat(auto-fill, minmax(min(11rem, 100%), 1fr)); }
  [data-blood-menu] .bm-list a { min-height: 44px; }
}
@media (prefers-reduced-motion: reduce) { [data-blood-menu] .bm-fold svg { transition: none; } }
@media (forced-colors: active) { [data-blood-menu] .bm-list a[aria-current] { border: 2px solid; } }
@media print { [data-blood-menu] { display: none; } }
`;

const picture = (name, size) =>
  `<span class="bm-logo" data-blood-logo="${name}"><img src="${new URL(`logos/${name}.svg`, import.meta.url)}" alt="" width="${size}" height="${size}"></span>`;

const CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg>';

/** Loads a page of another website as soon as someone is about to follow its link, as blood.js does for the other links. */
function early(event) {
  const link = event.target.closest?.('.bm-brand, .bm-list a');
  if (!link || link.origin === location.origin) return;
  if ([...document.querySelectorAll('link[rel=prefetch]')].some((known) => known.href === link.href)) return;
  const next = document.createElement('link');
  next.rel = 'prefetch';
  next.href = link.href;
  document.head.append(next);
}

/** Builds the menu into `header`, and builds its words again when the page changes its language. */
function fill(header) {
  const root = document.documentElement;
  const head = document.createElement('div');
  head.className = 'bm-head';
  const nav = document.createElement('nav');
  nav.className = 'bm-nav';
  let open = false, folded = remembered(document.cookie);

  const draw = () => {
    const text = words(root.lang);
    const [home, ...apps] = entries(header.dataset.current, root.lang);
    const attributes = ({ href, mood, here }) =>
      `href="${href}" data-bloody-react="${mood}"${here ? ' aria-current="page"' : ''}`;
    head.innerHTML = `<a class="bm-brand" ${attributes(home)}>${picture(home.name, 32)}<span class="bm-name">${home.name}</span></a>
      <button class="bm-fold" type="button" aria-controls="blood-menu">${CHEVRON}</button>
      <button class="bm-open" type="button" aria-controls="blood-menu">${text.all}</button>`;
    nav.setAttribute('aria-label', text.nav);
    nav.innerHTML = `<ul class="bm-list" id="blood-menu">${apps.map((app) => `<li><a ${attributes(app)}>${picture(app.name, 28)}<span class="bm-name">${app.name}</span>${app.away
      ? `<span class="bm-away" aria-hidden="true">${text.away}</span><span class="bm-hidden">, ${text.awayLong}</span>` : ''}</a></li>`).join('')}</ul>`;

    const fold = head.querySelector('.bm-fold'), all = head.querySelector('.bm-open');
    const show = () => {
      header.classList.toggle('bm-folded', folded);
      root.classList.toggle('blood-menu-folded', folded);
      header.classList.toggle('bm-open-list', open);
      fold.setAttribute('aria-expanded', String(!folded));
      fold.setAttribute('aria-label', folded ? text.unfold : text.fold);
      fold.title = folded ? text.unfold : text.fold;
      all.setAttribute('aria-expanded', String(open));
      // The names are out of sight in the strip, so the pointer shows them.
      for (const link of header.querySelectorAll('.bm-brand, .bm-list a')) {
        if (folded) link.title = link.querySelector('.bm-name').textContent;
        else link.removeAttribute('title');
      }
    };
    fold.addEventListener('click', () => {
      folded = !folded;
      document.cookie = remember(folded, location.hostname);
      show();
    });
    all.addEventListener('click', () => { open = !open; show(); });
    show();
    window.BloodLogos.mount(header);
  };

  for (const old of header.querySelectorAll('[data-blood-menu-fallback]')) old.remove();
  header.prepend(head);
  header.insertBefore(nav, header.querySelector(':scope > .controls, :scope > .end'));
  draw();
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['lang'] });
  header.addEventListener('pointerover', early);
  header.addEventListener('focusin', early);
  // Back and forward can show a page as it was left. The menu may have been folded or opened on another page since.
  addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    folded = remembered(document.cookie);
    draw();
  });
}

function start() {
  const headers = document.querySelectorAll('[data-blood-menu]');
  if (!headers.length) return;
  // A constructed style sheet needs nothing from the content security policy of the page.
  const style = new CSSStyleSheet();
  style.replaceSync(STYLE);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, style];
  headers.forEach(fill);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
}
