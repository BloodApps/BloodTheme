// Blood between the pages of BloodApps. On the way to another page of ours, Bloody grows until he fills the window. The next
// page starts in the same color, and the blood gathers in him again. Back and forward do that too, but only on arrival, because a
// browser gives a page no time to do something before it goes there.
//
// The source of this file is web/ in BloodTheme, and the pages it knows are in sites.js. bloodapps.org and BloodCode have
// copies. It needs the lines about blood in the head of the page (or blood-in.js), which cover it before the first paint.
// Without them, links are plain links.
//
// history.state remembers for each step of the history: `blood`, if someone came or left through blood here, and `away`,
// if a link to another website, or to another page of this one, was used after that. Then coming back has nothing to do with our
// pages.

import { PAGES } from './sites.js';

const FULL = '#cf2440'; // The color of Bloody, also in the head of each page
const FILL = 750; // Milliseconds
const DRAIN = 1150;
const POINTS = 180;
const root = document.documentElement;
const slow = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => slow.matches || 'calm' in root.dataset;
let canvas;

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const note = (more) => history.replaceState({ ...history.state, ...more }, '');

/** The place of Bloody that can be seen best, in window pixels, or null. He is the one the blood comes from and goes to. */
function bloody() {
  let best = null, most = 0.4;
  for (const spot of document.querySelectorAll('[data-bloody]')) {
    const { left, top, width, height, bottom } = spot.getBoundingClientRect();
    const seen = (Math.min(bottom, innerHeight) - Math.max(top, 0)) / height;
    if (seen > most) [best, most] = [{ x: left + width / 2, y: top + height / 2, r: Math.min(width, height) * 0.36 }, seen];
  }
  const now = window.BloodyWeb?.state; // He may be on his way between two places.
  if (best && now?.running && now.r > 1 && now.x > 0 && now.x < innerWidth && now.y > 0 && now.y < innerHeight) return { x: now.x, y: now.y, r: now.r * 0.92 };
  return best;
}

/** Waves in the edge, each with a drop: where they point (in turns), how far they stand out, how wide they are, and the size of the drop. */
const ARMS = [[0.07, 0.7, 0.62, 13], [0.28, 1, 0.5, 24], [0.47, 0.8, 0.7, 10], [0.56, 1.25, 0.42, 18], [0.81, 0.9, 0.6, 21]];

/**
 * Draws flat blood around `from`, with its edge `reach` away. `pull` says how far the waves stand out, as a part of `reach`, and
 * `away` how far the drops are from the edge, in pixels.
 */
function shape(pen, from, reach, pull, away, time) {
  const points = [];
  for (let i = 0; i < POINTS; i++) {
    const turn = i / POINTS;
    let far = 1 + 0.02 * Math.sin(turn * 12.566 + time * 3) + 0.012 * Math.sin(turn * 31.416 - time * 4);
    for (const [at, long, wide] of ARMS) {
      const off = (Math.abs(((turn - at + 1.5) % 1) - 0.5) * 6.283) / wide;
      far += pull * long * Math.exp(-off * off);
    }
    points.push([from.x + Math.cos(turn * 6.283) * far * reach, from.y + Math.sin(turn * 6.283) * far * reach]);
  }
  // A smooth line through the middles between the points
  pen.beginPath();
  for (let i = 0; i <= POINTS; i++) {
    const [x, y] = points[i % POINTS], [nx, ny] = points[(i + 1) % POINTS];
    if (i) pen.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
    else pen.moveTo((x + nx) / 2, (y + ny) / 2);
  }
  for (const [at, long, , size] of ARMS) {
    const far = reach * (1 + pull * long) + away * long - size, x = from.x + Math.cos(at * 6.283) * far, y = from.y + Math.sin(at * 6.283) * far;
    pen.moveTo(x + size, y);
    pen.arc(x, y, size, 0, 6.283);
  }
  pen.fill();
}

const farthest = ({ x, y }) => Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.06;

/** Bloody grows until he fills the window. `part` runs from 0 to 1. */
function flood(from) {
  const full = farthest(from);
  return (pen, part) => {
    const grown = part * part * (1.6 - 0.6 * part);
    shape(pen, from, from.r + (full - from.r) * grown, 0.26 * Math.sin(Math.PI * part), 90 * smooth(0.15, 0.6, part), part * 2);
    face(1 - smooth(0.45, 0.8, part)); // At the end, only the color is left. The next page starts with it.
  };
}

/** The blood gathers in Bloody again. */
function ebb(to) {
  const full = farthest(to);
  return (pen, part) => {
    const left = (1 - smooth(0, 0.8, part)) ** 1.4; // The last part belongs to the drops, which come after.
    shape(pen, to, to.r + (full - to.r) * left, 0.24 * smooth(0, 0.3, part) * smooth(0, 0.35, left), 190 * smooth(0.1, 0.5, part) * (1 - smooth(0.55, 1, part)), part * 3);
    face(smooth(0, 0.14, part));
  };
}

/** How much of Bloody can be seen in front of the blood */
function face(much) {
  const other = document.querySelector('[data-bloody-canvas]');
  if (other) other.style.opacity = much === 1 ? '' : much;
}

/** Lays a canvas over the page, but behind Bloody. */
function cover() {
  clear();
  canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position: fixed; inset: 0; z-index: 39; width: 100%; height: 100%';
  document.body.append(canvas);
}

function clear() {
  canvas?.remove();
  canvas = null;
  face(1);
}

/** Draws `picture` for `time` milliseconds. `done` is not called when something else has started. */
function play(picture, time, done) {
  const own = canvas, pen = own.getContext('2d');
  const scale = Math.min(devicePixelRatio || 1, 2);
  own.width = innerWidth * scale;
  own.height = innerHeight * scale;
  pen.scale(scale, scale);
  pen.fillStyle = FULL;
  let first;
  const draw = (now) => {
    if (canvas !== own) return;
    first ??= now;
    const part = Math.min(1, (now - first) / time);
    pen.clearRect(0, 0, innerWidth, innerHeight);
    picture(pen, part);
    root.classList.remove('blood-in'); // From here on, the canvas covers the page.
    if (part < 1) requestAnimationFrame(draw);
    else done();
  };
  requestAnimationFrame(draw);
}

function leave(address, from) {
  cover();
  const own = canvas; // After coming back, the timers below run on, but this canvas is gone.
  let gone = false;
  const go = () => {
    if (gone || canvas !== own) return;
    gone = true;
    note({ blood: true, away: false });
    location.href = `${address}#blood-in`;
    setTimeout(() => canvas === own && clear(), 8000); // If the next page does not come, this one is needed again.
  };
  play(flood(from), FILL, () => {
    canvas.style.background = FULL;
    requestAnimationFrame(go); // The full window has to be visible once.
  });
  setTimeout(go, FILL + 800); // Also when the browser draws nothing
}

async function arrive() {
  // The blood uncovers a finished page, but nobody waits long for it.
  const loaded = document.readyState === 'complete' || new Promise((done) => addEventListener('load', done, { once: true }));
  await Promise.race([Promise.all([loaded, document.fonts.ready]), wait(900)]);
  // On a slow connection the red cover has already left. Then nobody wants to see red again.
  if (getComputedStyle(root, '::after').visibility === 'hidden') return root.classList.remove('blood-in');
  const to = bloody() ?? { x: innerWidth / 2, y: innerHeight * 1.1, r: 0 }; // Without him, it runs off at the bottom.
  cover();
  canvas.style.pointerEvents = 'none';
  play(ebb(to), DRAIN, clear);
}

document.addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href]');
  if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (link.target === '_blank' || !link.protocol.startsWith('http')) return;
  if (link.origin === location.origin && link.pathname === location.pathname) return;
  if (link.origin === location.origin) return note({ away: true }); // The other language of this page
  if (!PAGES.includes(link.href) || still()) return note({ away: true });
  event.preventDefault();
  const { left, top, width, height } = link.getBoundingClientRect();
  leave(link.href, bloody() ?? { x: left + width / 2, y: top + height / 2, r: 0 });
});

// Loads the next page as soon as someone is about to go there.
for (const link of document.querySelectorAll('a[href]')) {
  if (!PAGES.includes(link.href) || link.origin === location.origin) continue;
  const prepare = () => {
    if (document.querySelector('link[rel=prefetch]')) return;
    const early = document.createElement('link');
    early.rel = 'prefetch';
    early.href = link.href;
    document.head.append(early);
  };
  link.addEventListener('pointerenter', prepare);
  link.addEventListener('focus', prepare);
}

// Browsers keep a page as it was left and show it again on back and forward. So it is covered while it goes.
addEventListener('pagehide', () => {
  const { blood, away } = history.state ?? {};
  if (blood && !away && !still()) root.classList.add('blood-in');
});
addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  clear();
  if (history.state?.away) note({ away: false });
  if (!root.classList.contains('blood-in')) return;
  // Starts the time of the cover again. It may have run on while the page was away.
  root.classList.remove('blood-in');
  void root.offsetWidth;
  root.classList.add('blood-in');
  arrive();
});

if (root.classList.contains('blood-in')) arrive();
