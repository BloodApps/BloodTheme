// Bloody on the website. Load after bloody.js and liquid.js. One Bloody on one fixed canvas; he swims between the spots of the page.
//
//   <div data-bloody="hero" data-mood="happy" aria-hidden="true"></div>   a spot: an empty box, its size and place are his
//   <a data-bloody-react="love">                                          hover, keyboard focus or a tap shows this mood
//   <button data-bloody-pause aria-pressed="false">                       stops all movement (he then stands still in every spot)
//   <div data-bloody="hero" data-bloody-still>                          a page with such a spot never moves, so it needs no pause button
//   ?bloody=all                                                           a still Bloody in every spot, part of the page, for screenshots
//
// He keeps his approved proportions: the rig always runs at the size of the film (S = 2.75), the camera scales the result to the spot.
// All places below are page pixels; only drawing subtracts the scroll position.
(function () {
'use strict';
const B = window.BloodyLiquid, MOODS = window.BLOODY_MOODS; if (!B || !document.querySelector) return;
const { clamp, mix, jerk } = window.BloodyEase, TAU = Math.PI * 2, STEP = 1 / 240, S = 2.75;
const CFG = {
  reach: 98,                 // rig units from his centre to the edge of a spot: body, drift and sleep posture fit inside
  way: [.95, 1.55],          // seconds for a short and a long way
  eyesFirst: .17,            // the eyes leave before the body
  watch: 3.5,                // seconds he keeps watching a pointer that rests
  sleep: 40,                 // seconds without any input until he sleeps
  nap: 7,                    // the same in a spot with data-mood="asleep"
  intent: .07, letGo: .35,   // a react element counts after this time and is let go after that time
  glyph: 2.2,                // eyes that became a sign (heart, tick) turn back into eyes after this time
  lag: .1,                   // how far he trails behind a scrolling page, in parts of the spot size
  dpr: 2, maxStep: .05,      // limits of work per frame
};
const SIGNS = { love: 1, laugh: 1, done: 1, wink: 1 }, known = m => Object.hasOwn(MOODS, m || '') ? m : 'neutral';

// ---- The rig with a camera ------------------------------------------------------------------------------------------------
class WebBloody extends B {
  place(x, y, way) { this.move = { t: way ? way.t : -9, d: way ? way.d : .001, x0: x, y0: y, x, y, vx: 0, vy: 0, arc: 0 }; }   // the next step() puts him exactly here and takes the speed from it
  drawFace(c) { const s = this.S; this.S = s * this.px; super.drawFace(c); this.S = s; }                                     // the glow of the eyes is given in canvas pixels
  draw(c) {                                                                                                                 // drops that are clear of the body are plain circles: the skin grid stays small
    const all = this.drops, far = d => d.out && !(d.gap < 20); this.drops = all.filter(d => !far(d));
    for (const d of all) if (far(d)) {
      const r = d.r * d.g * this.S, u = clamp((d.gap - 0) / 26, 0, 1), g = c.createRadialGradient(d.x - r * .35, d.y - r * .4, r * .5, d.x - r * .35, d.y - r * .4, r * 1.6);
      g.addColorStop(0, u < 1 ? '#c41f3b' : window.BLOODY_COLORS.body); g.addColorStop(1, '#a81a33'); c.fillStyle = g; c.beginPath(); c.arc(d.x, d.y, r, 0, TAU); c.fill();
    }
    super.draw(c); this.drops = all;
  }
}

// ---- Spots ----------------------------------------------------------------------------------------------------------------
let spots = [];
const find = () => { spots = [...document.querySelectorAll('[data-bloody]')].map(el => ({ el, mood: known(el.dataset.mood) })); };
const box = s => { const r = s.el.getBoundingClientRect(); return { w: r.width, h: r.height, x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY, size: Math.min(r.width, r.height), top: r.top, bottom: r.bottom }; };
const zoom = size => Math.max(.02, size / 2 / CFG.reach / S);

// ---- Still: reduced motion, pause button, ?bloody=all ----------------------------------------------------------------------
const ALL = new URLSearchParams(location.search).get('bloody') === 'all', calm = matchMedia('(prefers-reduced-motion: reduce)');
let paused = !!document.querySelector('[data-bloody-still]'), stills = null, watch = null;
function still() {
  if (stills) return; stills = [];
  for (const s of spots) {
    const c = document.createElement('canvas'), b = new WebBloody({ x: 0, y: 0, scale: S, mood: s.mood, seed: 11 });
    b.x = b.y = 0; for (let i = 0; i < 720; i++) { b.place(0, 0); b.step(true); } b.blinks = []; b.px = 1;
    // stand in the middle, without the moment of the drift he happens to be in
    b.cx = 0; b.cy = b.get('sink') * S * .5;
    if (getComputedStyle(s.el).position === 'static') s.el.style.position = 'relative';
    c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none'; c.setAttribute('aria-hidden', 'true'); s.el.appendChild(c); stills.push({ s, c, b });
  }
  const paint = () => { for (const { s, c, b } of stills) { const w = s.el.clientWidth, h = s.el.clientHeight, d = Math.min(CFG.dpr, devicePixelRatio || 1); if (!w || !h) continue; c.width = Math.round(w * d); c.height = Math.round(h * d); const g = c.getContext('2d'), z = zoom(Math.min(w, h)) * d; g.setTransform(z, 0, 0, z, c.width / 2, c.height / 2); b.px = z; b.draw(g); } };
  paint(); if (window.ResizeObserver) { watch = new ResizeObserver(paint); spots.forEach(s => watch.observe(s.el)); }
}
function unstill() { if (!stills) return; watch && watch.disconnect(); stills.forEach(q => q.c.remove()); stills = null; }

// ---- The one who moves ----------------------------------------------------------------------------------------------------
let cv, c, b, raf = 0, last = 0, T = 0, W = 0, H = 0, dpr = 1, dirty = null, cost = 0, drawn = 0, odd = 0;
let cur = null, goal = null, trip = null, due = null;                    // his spot, its box, the way he is on, the way he is about to start
const pos = { x: 0, y: 0, vx: 0, vy: 0, z: 1 }, lag = { x: 0, y: 0, vx: 0, vy: 0 }; let rest0 = 0, sv = 0, sy = 0, born = 0;
const ptr = { x: 0, y: 0, at: -99, on: false, touch: false }; let input = 0, asleep = true, scene = null, moodNow = '', act = null, nextAct = 9, glance = null, nextGlance = 3, pokes = [];
const react = { el: null, mood: '', since: 0, left: 0, want: null, wantAt: 0, focus: false };

const view = () => ({ x: pos.x - scrollX, y: pos.y - scrollY }), radius = () => 76 * S * pos.z;
const toRig = (x, y) => { const v = view(); return [b.x + (x - v.x) / pos.z, b.y + (y - v.y) / pos.z]; };
const visible = (m = 1.3) => { const v = view(), r = radius() * m; return v.x > -r && v.x < W + r && v.y > -r && v.y < H + r; };

function size() {                                                        // the canvas covers the large viewport, so a moving address bar of a phone changes nothing
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(CFG.dpr, devicePixelRatio || 1); if (w === W && h === H && d === dpr) return;
  W = w; H = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); dirty = null;
}
function focus() {                                                       // the height in the window that counts: the middle, sliding to the lower edge at the end of the page, so that the footer gets him too
  const vh = innerHeight, left = document.documentElement.scrollHeight - vh - scrollY; return vh / 2 + (scrollY > 0 ? vh / 2 * clamp(1 - left / (vh * .35), 0, 1) : 0);
}
function score(s) { const q = box(s); if (q.size < 24) return 0; const seen = clamp((Math.min(q.bottom, innerHeight) - Math.max(q.top, 0)) / q.h, 0, 1); return seen < .4 ? 0 : seen * (1 - .6 * clamp(Math.abs((q.top + q.bottom) / 2 - focus()) / innerHeight, 0, 1)); }
function choose() {
  if (Math.abs(sv) > 3200) return;                                       // the page flies past: wait where it stops
  let best = null, top = 0; for (const s of spots) { const k = score(s); if (k > top) { top = k; best = s; } }
  if (!best || best === (due ? due.s : cur)) return;
  const now = due ? due.s : cur, had = now ? score(now) : 0; if (top < had + .12) return;      // no back and forth between two equal spots
  if (best === cur && due && !trip) { due = null; return; }
  due = { s: best, at: T + (trip ? 0 : CFG.eyesFirst) }; if (T - b.lastBlink > .5 || !trip) b.blink(.06, .01, .13, .9);
  if (asleep) wake(true);
}
function depart() {
  cur = due.s; due = null; goal = box(cur); const z1 = zoom(goal.size);
  if (!visible()) {                                                      // he was left behind out of sight: start just outside the window, on the side he comes from
    const r = radius() * 1.25, v = view(); pos.y = scrollY + clamp(v.y, -r, H + r); pos.x = scrollX + clamp(v.x, -r, W + r); pos.vx = pos.vy = 0; b.drops = [];
  }
  const dx = goal.x - pos.x, dy = goal.y - pos.y, L = Math.hypot(dx, dy) || 1, d = mix(CFG.way[0], CFG.way[1], clamp((L - 250) / 1100, 0, 1));
  // a shallow arc that leaves the text in the middle alone
  const out = (pos.x + goal.x) / 2 - scrollX > W / 2 ? 1 : -1, r = Math.max(radius(), 76 * S * z1), mid = (pos.x + goal.x) / 2 - scrollX, room = Math.max(0, out > 0 ? W - r - mid : mid - r), bow = Math.min(.1 * L, 70, room) * out;
  trip = { t: b.t, d, x0: pos.x, y0: pos.y, vx: pos.vx, vy: pos.vy, z0: pos.z, z1, ax: bow * Math.abs(dy) / L, ay: -Math.min(.08 * L, 50) * Math.abs(dx) / L };
  lag.x = lag.y = lag.vx = lag.vy = 0;
}
function simulate(dt) {                                                  // fixed steps; the scroll only reaches him as a soft trailing
  rest0 += dt / STEP; const n = Math.floor(rest0 + 1e-6); rest0 -= n; if (!n) return; const q = box(cur), rest = !trip, z1 = zoom(q.size);
  if (rest && goal && Math.hypot(q.x - goal.x, q.y - goal.y) > 30 && Math.abs(sv) < 30) { lag.x -= q.x - goal.x; lag.y -= q.y - goal.y; }   // the layout moved his spot: float over, no jump
  const g0 = goal || q; goal = q; const want = CFG.lag * q.size * Math.tanh(sv / 1400);
  for (let i = 1; i <= n; i++) {
    const gx = mix(g0.x, q.x, i / n), gy = mix(g0.y, q.y, i / n); let x, y;
    if (trip) {
      const a = trip, w = clamp((b.t + STEP - a.t) / a.d, 0, 1), e = jerk(w), h = a.d * (w - w ** 3 * (6 - 8 * w + 3 * w * w)), s = Math.sin(Math.PI * e), r = radius(), y0 = clamp(a.y0, scrollY - r, scrollY + H + r);      // scrolled far away meanwhile: he comes from just outside the window
      x = mix(a.x0, gx, e) + a.vx * h + a.ax * s; y = mix(y0, gy, e) + a.vy * h + a.ay * s; pos.z = a.z0 * Math.pow(z1 / a.z0, e);
    } else {
      const w = TAU * 1.5; for (const [k, v, to] of [['x', 'vx', 0], ['y', 'vy', want]]) { lag[v] += (w * w * (to - lag[k]) - 2 * w * lag[v]) * STEP; lag[k] += lag[v] * STEP; }
      x = gx + lag.x; y = gy + lag.y; pos.z += (z1 - pos.z) * .03;
    }
    b.place(b.x + (x - pos.x) / pos.z, b.y + (y - pos.y) / pos.z, trip);
    pos.vx = (x - pos.x) / STEP; pos.vy = (y - pos.y) / STEP; pos.x = x; pos.y = y; b.step();
    if (trip && b.t >= trip.t + trip.d) { trip = null; arrived(); }
  }
}
let since = 0;
function arrived() { since = T; nextAct = T + 7; glance = null; nextGlance = T + 1.2; if (cur.mood === 'asleep') input = Math.max(input, T - 1); }

// ---- What he feels and where he looks: one answer per frame, the first rule that fits wins -----------------------------------
function play(list) { scene = { t: T, list }; }
function wake(quick) { asleep = false; input = T; if (!b) return; play(quick ? [[0, 'surprised', { h: 28, w: 27 }], [.45]] : [[0, 'peek'], [.5, 'surprised', { h: 28, w: 27 }], [1, 'neutral'], [1.3]]); }
function mood() {
  if (scene) { const u = T - scene.t, L = scene.list; if (u >= L[L.length - 1][0]) scene = null; else { let k = 0; while (L[k + 1][0] <= u) k++; return [L[k][1], L[k][2]]; } }
  if (asleep) return ['asleep'];
  if (react.mood) { const u = T - react.since; return [SIGNS[react.mood] && u > CFG.glyph ? 'happy' : react.mood]; }
  if (trip || due) return ['neutral'];
  const nap = cur.mood === 'asleep', end = nap ? CFG.nap : CFG.sleep;
  if (T - input > end) { asleep = true; return ['asleep']; }
  if (nap || T - input > end - 6) return ['tired'];
  if (act) { if (T < act.end) return [act.mood]; act = null; }
  if (T > nextAct && T - ptr.at > 2) { act = { mood: ['curious', 'think', 'happy', 'curious'][Math.random() * 4 | 0], end: T + 1.5 + Math.random() }; if (act.mood === cur.mood) act = null; nextAct = T + 9 + Math.random() * 8; }
  return [SIGNS[cur.mood] && T - since > CFG.glyph * 1.5 ? 'happy' : cur.mood];          // a spot with a sign as its mood: shown on arrival, then his eyes come back
}
const centre = el => { const r = el.getBoundingClientRect(); return [r.left + Math.min(r.width / 2, 260), r.top + r.height / 2]; };
function look() {
  if (asleep && !scene) return null;
  if (due || trip && b.t < trip.t + trip.d * .72) { const g = due ? box(due.s) : goal; return toRig(g.x - scrollX, g.y - scrollY); }     // where he goes, until he is nearly there
  if (SIGNS[moodNow] || SIGNS[react.mood] && T - react.since < CFG.glyph) return null;                                                   // hearts and ticks are for the visitor, and have no room at the edge of the visor
  if (react.focus && react.el) return toRig(...centre(react.el));
  if (ptr.on && T - ptr.at < (ptr.touch ? 1.8 : react.mood ? 30 : CFG.watch)) return toRig(ptr.x, ptr.y);
  if (T > nextGlance) {                                                  // alone: mostly at the visitor, now and then somewhere else, sometimes at the pointer that rests
    const r = Math.random(); glance = r < .55 || glance ? null : r < .7 && ptr.on && !ptr.touch ? 'ptr' : { g: [(Math.random() < .5 ? -1 : 1) * (10 + Math.random() * 16), Math.random() * 20 - 11] };
    nextGlance = T + (glance ? .9 + Math.random() * 1.1 : 2 + Math.random() * 3.5);
  }
  return glance === 'ptr' ? toRig(ptr.x, ptr.y) : glance;
}
function feel() {
  if (react.want !== null && T >= react.wantAt) { const el = react.want; react.want = null; if (el) { react.el = el; react.mood = known(el.dataset.bloodyReact); react.since = T; } else { react.el = null; react.mood = ''; react.focus = false; } }
  const [m, o] = mood(), key = m + (o ? '+' : '');
  if (key !== moodNow) { if (moodNow && !SIGNS[m] && m !== 'asleep' && m !== 'peek' && T - b.lastBlinkT > .9) { b.blink(.06, .02, .15); b.lastBlinkT = T; } b.mood(m, o); moodNow = key; }
  b.look(look());
}

// ---- Frame ----------------------------------------------------------------------------------------------------------------
function clear() { if (dirty) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(...dirty); dirty = null; } }
function paint() {
  clear(); const v = view(), r = radius() * 1.5; let x0 = v.x - r, y0 = v.y - r, x1 = v.x + r, y1 = v.y + r;
  for (const d of b.drops) { const x = v.x + (d.x - b.x) * pos.z, y = v.y + (d.y - b.y) * pos.z, k = (d.r * S + 6) * pos.z + 2; x0 = Math.min(x0, x - k); y0 = Math.min(y0, y - k); x1 = Math.max(x1, x + k); y1 = Math.max(y1, y + k); }
  x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W, x1); y1 = Math.min(H, y1); if (x1 <= x0 || y1 <= y0) return;
  const k = pos.z * dpr; c.setTransform(k, 0, 0, k, (v.x - b.x * pos.z) * dpr, (v.y - b.y * pos.z) * dpr); c.globalAlpha = 1; b.px = k; b.draw(c);
  dirty = [Math.floor(x0 * dpr) - 1, Math.floor(y0 * dpr) - 1, Math.ceil((x1 - x0) * dpr) + 3, Math.ceil((y1 - y0) * dpr) + 3];
}
function frame(now) {
  raf = 0; const gap = (now - last) / 1000;
  if (gap < (asleep && !trip && !scene && !due && Math.abs(sv) < 5 ? .03 : .0125)) { raf = requestAnimationFrame(frame); return; }      // never more than about 72 pictures a second, 30 while he sleeps
  if (cost > 9 && (odd ^= 1)) { raf = requestAnimationFrame(frame); return; }                                                          // a slow device: every second picture
  last = now; const t0 = performance.now(), dt = clamp(gap, 0, CFG.maxStep); T += dt; size();
  const s = scrollY, v = (s - sy) / Math.max(gap, .004); sy = s; sv += (v - sv) * (1 - Math.exp(-dt * 14));
  if (!cur) { let k = 0; for (const q of spots) { const a = score(q); if (a > k) { k = a; cur = q; } } if (!cur) return; goal = box(cur); pos.x = goal.x; pos.y = goal.y; pos.z = zoom(goal.size); born = T; input = T; }
  choose(); if (due && T >= due.at) depart();
  if (!trip && !due && !visible(1.6)) { clear(); if (Math.abs(sv) > 5) raf = requestAnimationFrame(frame); return; }                     // out of sight and nowhere to go: rest until the page moves
  if (born && asleep && T - born > .9) { born = 0; since = T + 1; wake(); }                                                                            // he opens his eyes shortly after the page has appeared
  feel(); simulate(dt); paint();
  cost += (performance.now() - t0 - cost) * .05; drawn++; raf = requestAnimationFrame(frame);
}
function run() { if (raf || stills || document.hidden || !b) return; last = performance.now() - 16; sy = scrollY; raf = requestAnimationFrame(frame); }
function stop() { cancelAnimationFrame(raf); raf = 0; }

// ---- Input: every handler only notes what happened ----------------------------------------------------------------------------
const live = () => b && !stills;
function stir(quick) { if (!live()) return; if (asleep && !born && moodNow) wake(quick); input = T; run(); }
function want(el, focus) { if (!live()) return; if (el) { if (el === react.el && react.mood && react.want === null) return; react.want = el === react.el ? null : el; react.wantAt = T + CFG.intent; react.focus = !!focus; } else if (react.el || react.want) { react.want = undefined; react.wantAt = T + CFG.letGo; } }
const own = e => e.target && e.target.closest ? e.target.closest('[data-bloody-react]') : null;
function listen() {
  const on = (t, n, f) => t.addEventListener(n, f, { passive: true });
  on(document, 'pointermove', e => { const far = Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) > 2; ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; ptr.touch = e.pointerType === 'touch'; if (far) { ptr.at = T; stir(); } });
  on(document.documentElement, 'pointerleave', () => { ptr.on = false; });
  on(document, 'pointerover', e => { if (e.pointerType !== 'touch') want(own(e)); });
  on(document, 'pointerdown', e => {
    if (!live()) return; ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; ptr.at = T; ptr.touch = e.pointerType === 'touch'; const was = asleep; stir(true);
    const v = view(), dx = e.clientX - v.x, dy = e.clientY - v.y;
    if (Math.hypot(dx, dy) < radius()) {                                // someone touches him: the surface swings, he looks up; too often and he has had enough
      pokes = pokes.filter(t => T - t < 6); pokes.push(T); b.kick(Math.atan2(dy, dx) + Math.PI, .4);
      if (!was && !trip) play(pokes.length > 3 ? [[0, 'annoyed'], [1.9]] : [[0, 'surprised', { h: 28, w: 27 }], [.5, 'happy'], [1.9]]);
    } else if (ptr.touch) { const el = own(e); if (el) { want(el); react.touch = T; setTimeout(() => { if (react.touch !== undefined && live()) want(null); }, 1500); } }
  });
  on(document, 'focusin', e => { const el = own(e); stir(); if (el && e.target.matches(':focus-visible')) want(el, true); });
  on(document, 'focusout', e => { if (react.focus) want(null); });
  on(document, 'keydown', () => stir());
  on(window, 'scroll', () => stir(true)); on(window, 'resize', run);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : run());
  calm.addEventListener('change', mode);
  document.addEventListener('click', e => { const q = e.target.closest && e.target.closest('[data-bloody-pause]'); if (q) api.pause(!paused); });
  if (window.ResizeObserver) new ResizeObserver(run).observe(document.documentElement);
}
function mode() {
  if (ALL || paused || calm.matches) { stop(); if (c) clear(); still(); } else {
    unstill();
    if (!b) {
      cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.dataset.bloodyCanvas = '';
      cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;pointer-events:none;z-index:40'; document.body.appendChild(cv); c = cv.getContext('2d'); if (!c) { b = null; return; }
      b = new WebBloody({ x: 0, y: 0, scale: S, mood: 'asleep', seed: 11 }); b.lastBlinkT = -9;
    }
    run();
  }
  document.querySelectorAll('[data-bloody-pause]').forEach(q => { q.setAttribute('aria-pressed', String(paused)); });
}
const api = window.BloodyWeb = {
  config: CFG, pause(v = true) { paused = v; if (!v) input = T; mode(); },
  refresh() { const again = !!stills; unstill(); find(); cur = spots.find(s => cur && s.el === cur.el) || null; trip = due = null; again ? mode() : run(); },   // after spots were added or removed
  get state() { return { spot: cur && cur.el.dataset.bloody, mood: moodNow, asleep, travelling: !!trip, drops: b ? b.drops.length : 0, x: pos.x - scrollX, y: pos.y - scrollY, r: radius(), cost, drawn, running: !!raf, still: !!stills }; },
};
function start() { find(); if (!spots.length) return; listen(); mode(); }
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
