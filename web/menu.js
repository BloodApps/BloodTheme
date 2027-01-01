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
// The column and everything in it moves over when the menu folds, with the times of the theme: movement.js, which also
// moves the rest of the page.
//
// A folded menu stays folded on every website: while it is folded, and only then, one cookie for bloodapps.org and its
// subdomains holds `blood-menu=folded`. The script in the head of a page (blood-in.js) reads it too, so that the column
// is narrow from the first picture on.

import './blood-logos.js';
import * as movement from './movement.js';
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
[data-blood-menu] .bm-fold svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; transition: rotate var(--bm-switch) ease-out; }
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
  [data-blood-menu].bm-folded .bm-head { flex-direction: column; align-items: flex-start; }
  /* The logos stand in the middle of the strip, but not because they are centred: so they keep their place while it folds. */
  [data-blood-menu].bm-folded .bm-head, [data-blood-menu].bm-folded .bm-nav { width: 3.5rem; }
  [data-blood-menu].bm-folded .bm-brand { flex: none; padding: 0 0 0 0.75rem; }
  [data-blood-menu].bm-folded .bm-fold { margin-left: 0.375rem; }
  [data-blood-menu].bm-folded .bm-list a { padding: 0 0 0 0.875rem; }
  [data-blood-menu].bm-folded .bm-fold svg { rotate: 180deg; }
  [data-blood-menu].bm-folded:not(.bm-moving) .bm-name, [data-blood-menu].bm-folded .bm-away { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  /* The page's own links do not fit the strip; its buttons stand on top of each other. */
  [data-blood-menu].bm-folded > nav:not(.bm-nav), [data-blood-menu].bm-folded > .end > a { display: none; }
  [data-blood-menu].bm-folded > .controls, [data-blood-menu].bm-folded > .end, [data-blood-menu].bm-folded .modes { display: flex; flex-direction: column; align-items: center; gap: 0.375rem; padding: 0; }
  [data-blood-menu].bm-folded > .controls > * { min-width: 44px; padding-inline: 0; font-size: 0.75rem; }
  /* On the way, everything has the width it gets, and the column covers what does not fit yet. */
  [data-blood-menu].bm-moving > * { flex-shrink: 0; width: var(--bm-room); }
  [data-blood-menu].bm-moving .bm-brand, [data-blood-menu].bm-moving .bm-list a { overflow: clip; }
  [data-blood-menu].bm-moving .bm-name { flex: none; white-space: nowrap; }
}

@media (max-width: 60rem) {
  [data-blood-menu] .bm-head { flex: 1 1 auto; }
  [data-blood-menu] .bm-brand { margin-right: auto; }
  [data-blood-menu] .bm-fold { display: none; }
  header[data-blood-menu] .bm-nav { display: none; width: 100%; }
  header[data-blood-menu].bm-open-list .bm-nav, header[data-blood-menu] .bm-nav.bm-closing { display: block; }
  [data-blood-menu] .bm-list { grid-template-columns: repeat(auto-fill, minmax(min(11rem, 100%), 1fr)); }
  [data-blood-menu] .bm-list a { min-height: 44px; }
}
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

const WIDE = '(min-width: 60.0625rem)';
const SMALL_LIST = '(max-width: 60rem)';

/**
 * Folds or opens the column with `change`, and lets everything in it move there from where it is now, also in the middle
 * of the same movement. The logos and buttons move over, the words fade, and the page beside it gets the room.
 */
function makeRoom(header, change) {
  const shell = header.parentElement;
  if (movement.still() || !movement.time('move') || !matchMedia(WIDE).matches || !shell.matches('.shell')) return change();
  const rows = [...header.querySelectorAll('.bm-brand, .bm-list a')];
  const own = [...header.children].filter((part) => !part.matches('.bm-head, .bm-nav, nav'));
  const signs = [header.querySelector('.bm-fold'), ...own.flatMap((part) => [...part.children])];
  const look = (row) => {
    const { paddingLeft } = getComputedStyle(row), { width, left, top } = row.getBoundingClientRect();
    return { left, top, width, paddingLeft, words: getComputedStyle(row.querySelector('.bm-name')).opacity };
  };
  const hidden = (element) => !element.getClientRects().length;
  const wide = header.getBoundingClientRect().width;
  const before = new Map(rows.map((row) => [row, look(row)]));
  const places = new Map(signs.map((sign) => [sign, hidden(sign) ? null : sign.getBoundingClientRect()]));
  const links = [...header.querySelectorAll(':scope > nav:not(.bm-nav)')];
  const without = header.classList.contains('bm-folded') && !header.classList.contains('bm-moving');

  header.bmMoving?.forEach((animation) => animation.cancel());
  header.classList.remove('bm-moving');
  change();
  const folded = header.classList.contains('bm-folded');
  const { paddingLeft, paddingRight } = getComputedStyle(header);
  const after = new Map(rows.map((row) => [row, look(row)]));
  const end = header.getBoundingClientRect().width;
  header.style.setProperty('--bm-room', `${header.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)}px`);
  const moving = [];
  for (const sign of signs) {
    if (hidden(sign)) continue;
    const place = places.get(sign);
    moving.push(place ? movement.glide(sign, place) : movement.play(sign, { opacity: [0, 1] }, 'move'));
  }
  // The page's own links stand where the logos pass, so they come when those are nearly there.
  const late = { delay: movement.time('move') - movement.time('switch'), fill: 'backwards' };
  if (!folded) for (const part of links) moving.push(movement.play(part, { opacity: [0, 1] }, 'switch', late));
  // Last, because every place above is the one in the finished column.
  const column = movement.play(shell, { gridTemplateColumns: [`${wide}px minmax(0, 1fr)`, `${end}px minmax(0, 1fr)`] }, 'move');
  moving.push(column);
  header.classList.add('bm-moving');
  for (const row of rows) {
    const from = before.get(row), to = after.get(row);
    moving.push(movement.play(row, {
      transform: [`translate(${from.left - to.left}px, ${from.top - to.top}px)`, 'none'],
      width: [`${from.width}px`, `${to.width}px`], paddingLeft: [from.paddingLeft, to.paddingLeft],
    }, 'move'));
    const words = { opacity: [without ? 0 : from.words, folded ? 0 : 1] };
    moving.push(movement.play(row.querySelector('.bm-name'), words, folded ? 'switch' : 'move', { fill: 'forwards' }));
  }
  header.bmMoving = moving.filter(Boolean);
  column.onfinish = () => {
    header.classList.remove('bm-moving');
    header.bmMoving.forEach((animation) => animation.cancel());
    header.bmMoving = null;
  };
}

/** Opens or closes the list of a small window with `change`. The page below moves over. */
function unfoldList(nav, change) {
  const from = nav.getClientRects().length ? nav.getBoundingClientRect().height : 0;
  nav.bmMoving?.cancel();
  nav.classList.remove('bm-closing');
  nav.inert = false;
  change();
  if (movement.still() || !movement.time('move') || !matchMedia(SMALL_LIST).matches) return;
  const to = nav.getBoundingClientRect().height;
  if (!to) { // Stays there until it is closed, but takes no more focus and no presses.
    nav.classList.add('bm-closing');
    nav.inert = true;
  }
  nav.bmMoving = movement.unfold(nav, from, to);
  nav.bmMoving.onfinish = () => {
    nav.classList.remove('bm-closing');
    nav.inert = false;
  };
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
      makeRoom(header, show);
    });
    all.addEventListener('click', () => { open = !open; unfoldList(nav, show); });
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
  movement.style(STYLE);
  headers.forEach(fill);
  movement.start();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
}
