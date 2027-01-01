// How things move on every website of BloodApps, by the rules of docs/motion.md. menu.js imports this file and every page
// loads menu.js from https://bloodtheme.bloodapps.org/, so a change here is on all websites when BloodTheme is published.
//
// The pages carry no code for it. They are complete without this file, and then nothing moves. What it does:
//
//   Press   buttons get smaller while they are pressed, and colours under the pointer fade
//   Switch  the light of a choice (`.seg`) glides, light and dark fade into each other
//   Open    parts of a page appear when they are first scrolled into view, and so do messages of a form
//   Room    `<details>` unfolds; menu.js uses `glide` and `unfold` for the menu
//
// The times come from the theme of the page (--press-time and so on). With reduced motion, or after the button "Pause
// animations" (`data-calm` on <html>), everything changes at once. All selectors of the style have no weight (`:where`),
// so a page can set its own.

const STYLE = `
:root {
  --bm-press: var(--press-time, 90ms); --bm-switch: var(--switch-time, 180ms);
  --bm-open: var(--open-time, 240ms); --bm-move: var(--move-time, 300ms);
}
:root[data-calm] { --bm-press: 0s; --bm-switch: 0s; --bm-open: 0s; --bm-move: 0s; }
@media (prefers-reduced-motion: reduce) { :root { --bm-press: 0s; --bm-switch: 0s; --bm-open: 0s; --bm-move: 0s; } }

:where(.btn, .ctl, .mode, .seg button, .choices span, [data-blood-menu] button, .copy) {
  transition: background-color var(--bm-press) ease-out, color var(--bm-switch) ease-out, border-color var(--bm-press) ease-out, scale var(--bm-press) ease-out;
}
:where(.btn, .ctl, .mode, [data-blood-menu] button):active { scale: var(--press-scale, 0.98); }
:where(.row, .side nav a, .toc a, .bm-list a) { transition: background-color var(--bm-press) ease-out, color var(--bm-press) ease-out; }

:where(.problem:not([hidden]), .sent) { transition: opacity var(--bm-open) ease-out, translate var(--bm-open) var(--ease, ease-out); }
:where(.result > *) { transition: opacity var(--bm-switch) ease-out; }
@starting-style {
  :where(.problem:not([hidden]), .sent) { opacity: 0; translate: 0 var(--open-distance, 8px); }
  :where(.result > *) { opacity: 0; }
}

@supports (interpolate-size: allow-keywords) and selector(::details-content) {
  :where(details) { interpolate-size: allow-keywords; }
  :where(details)::details-content { height: 0; overflow: clip; transition: height var(--bm-move) ease-out, content-visibility var(--bm-move) allow-discrete; }
  :where(details[open])::details-content { height: auto; }
}

/* Light and dark. The page below can be used while it fades. */
[data-bm-passing] * { transition: none !important; }
::view-transition { pointer-events: none; }
::view-transition-group(root), ::view-transition-old(root), ::view-transition-new(root) { animation-duration: var(--bm-switch); animation-timing-function: linear; }

/* Waits below the window until it is scrolled into view. On paper and without movement, everything is there. */
@media screen and (prefers-reduced-motion: no-preference) { :root:not([data-calm]) [data-bm-waits] { opacity: 0; } }

/* While the light of a choice is on its way: it lies below the words, and the choices have no light of their own. */
[data-bm-gliding] { position: relative; isolation: isolate; }
[data-bm-gliding] > * { position: relative; z-index: 1; }
[data-bm-gliding] > .bm-light { position: absolute; z-index: 0; top: 0; left: 0; margin: 0; padding: 0; pointer-events: none; }
[data-bm-bare] { transition: none !important; }
[data-bm-bare="on"] { background: none !important; box-shadow: none !important; }
`;

/** What a page uses when its theme does not say it: Vein, in milliseconds. */
const VEIN = { press: 90, switch: 180, open: 240, move: 300 };
const EASE = 'cubic-bezier(0.3, 0.7, 0.2, 1)';

/** `"300ms"` or `"0.3s"` of a style as milliseconds, or `otherwise`. */
export function milliseconds(value, otherwise) {
  const found = /^\s*([\d.]+)(m?s)\s*$/.exec(value);
  return found ? Number(found[1]) * (found[2] === 's' ? 1000 : 1) : otherwise;
}

/** The curve for what may not swing past its end: that of the theme, unless it does. */
export function calmEase(ease) {
  const points = /^\s*cubic-bezier\(([^)]*)\)\s*$/.exec(ease)?.[1].split(',').map(Number);
  if (points) return points[1] > 1 || points[3] > 1 ? EASE : ease.trim();
  return ease.trim() || EASE;
}

/** Whether nothing may move now. */
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || 'calm' in document.documentElement.dataset;

const ofTheme = (name) => getComputedStyle(document.documentElement).getPropertyValue(name);

/** The time of a movement (`press`, `switch`, `open` or `move`) in the theme of the page, 0 while nothing may move. */
export const time = (movement) => (still() ? 0 : milliseconds(ofTheme(`--${movement}-time`), VEIN[movement]));

/** Moves `element` with the time and the curve of the theme. `swing` is for what may go past its end. */
export const play = (element, frames, movement, { swing = false, ...more } = {}) =>
  element.animate(frames, { duration: time(movement), easing: swing ? ofTheme('--ease').trim() || EASE : calmEase(ofTheme('--ease')), ...more });

/**
 * Lets `element` come from where it was to where it is now. `before` is its rectangle from before the change, so a
 * movement that is turned around goes on from the place it had reached.
 */
export function glide(element, before, movement = 'move') {
  const now = element.getBoundingClientRect();
  const x = before.left - now.left, y = before.top - now.top;
  return x || y ? play(element, { transform: [`translate(${x}px, ${y}px)`, 'none'] }, movement) : null;
}

/** Opens or closes `element` in height. `from` is the height it had, `to` the one it gets. Returns the animation. */
export const unfold = (element, from, to) =>
  play(element, { height: [`${from}px`, `${to}px`], overflow: ['clip', 'clip'] }, 'move');

/** The light of a choice glides from the old button to the new one. */
function choices() {
  const chosen = (group) => group.querySelector('[aria-pressed="true"]') ?? group.querySelector('input:checked + *');
  const known = new WeakMap(), waiting = new WeakSet();
  for (const group of document.querySelectorAll('.seg')) known.set(group, chosen(group));

  const move = (group) => {
    waiting.delete(group);
    const old = known.get(group), next = chosen(group);
    known.set(group, next);
    if (!old?.isConnected || !next || old === next || still()) return;
    const last = group.querySelector(':scope > .bm-light');
    const from = (last ?? old).getBoundingClientRect(), to = next.getBoundingClientRect(), box = group.getBoundingClientRect();
    last?.remove();
    for (const other of group.querySelectorAll('[data-bm-bare]')) other.removeAttribute('data-bm-bare');
    next.dataset.bmBare = 'look'; // Without its transition, so the colour is the one at the end.
    const { backgroundColor, borderRadius, boxShadow } = getComputedStyle(next);
    const light = document.createElement('i');
    light.className = 'bm-light';
    light.setAttribute('aria-hidden', 'true');
    Object.assign(light.style, { backgroundColor, borderRadius, boxShadow, width: `${to.width}px`, height: `${to.height}px` });
    old.dataset.bmBare = next.dataset.bmBare = 'on';
    group.dataset.bmGliding = '';
    group.append(light);
    const place = ({ left, top }) => `translate(${left - box.left - group.clientLeft + group.scrollLeft}px, ${top - box.top - group.clientTop}px)`;
    const run = play(light, { transform: [place(from), place(to)], width: [`${from.width}px`, `${to.width}px`] }, 'switch', { swing: true, fill: 'forwards' });
    run.onfinish = () => {
      if (light.parentNode !== group) return;
      old.dataset.bmBare = next.dataset.bmBare = 'look';
      light.remove();
      delete group.dataset.bmGliding;
      void next.offsetWidth; // The own light is there again before its transition is.
      for (const part of [old, next]) part.removeAttribute('data-bm-bare');
    };
  };
  const later = (event) => {
    const group = event.target.closest?.('.seg');
    if (!group || waiting.has(group)) return;
    if (!known.has(group)) known.set(group, chosen(group));
    waiting.add(group);
    requestAnimationFrame(() => move(group)); // By then, the page has done what the click asks for.
  };
  document.addEventListener('click', later, true);
  document.addEventListener('change', later, true);
}

/** Light and dark, and on the page of BloodTheme its themes, fade into each other. */
function colours() {
  if (!document.startViewTransition) return;
  const root = document.documentElement;
  let passing = false;
  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('[data-switch-mode], [data-mode-set], [data-theme-set]');
    if (!button || passing || still() || document.hidden) return;
    // The click waits until the browser has a picture of the old colours, and then goes its normal way.
    event.preventDefault();
    event.stopImmediatePropagation();
    const fade = document.startViewTransition(() => {
      passing = true;
      // The pictures fade, so the parts of the page do not fade a second time.
      root.dataset.bmPassing = '';
      button.click();
      void root.offsetWidth;
      delete root.dataset.bmPassing;
      passing = false;
    });
    fade.ready.catch(() => {}); // Another click came first. Both changes are made.
  }, true);
}

const STEP = 30; // Milliseconds between parts that appear together, for the first six
/** How long the part with the number `place` waits for those that appear with it. */
export const delay = (place) => Math.min(place, 5) * STEP;

/** The parts of the page that appear on their own: what stands in a section, and each card of a group of cards. */
function parts(main) {
  const groups = '.features, .pair, .two, .tiers';
  const open = (element) => (element.matches(`section:not(.card, .panel), ${groups}`) ? [...element.children].flatMap(open) : [element]);
  return [...main.children].flatMap(open);
}

/**
 * Parts below the window appear when they are first scrolled into view. What can be seen at the start stays as it is:
 * there the blood makes the entrance. Not on the page of BloodTheme, where people look things up.
 */
function appearing() {
  const main = document.querySelector('.page > main');
  if (!main || document.documentElement.dataset.theme || still()) return;
  const waiting = parts(main).filter((part) => part.getBoundingClientRect().top > innerHeight);
  const seen = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }, place) => {
      seen.unobserve(target);
      target.removeAttribute('data-bm-waits');
      const distance = ofTheme('--open-distance').trim() || '8px';
      if (!still()) play(target, { opacity: [0, 1], transform: [`translateY(${distance})`, 'none'] }, 'open', { delay: delay(place), fill: 'backwards' });
    });
  }, { rootMargin: '0px 0px -40px' });
  for (const part of waiting) {
    part.dataset.bmWaits = '';
    seen.observe(part);
  }
}

/** Adds `text` as a style sheet. A constructed one needs nothing from the content security policy of the page. */
export function style(text) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(text);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}

/** Starts everything that needs no word from the page. menu.js calls it once. */
export function start() {
  style(STYLE);
  choices();
  colours();
  appearing();
}
