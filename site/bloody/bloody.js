// Bloody: rig and behaviour of the BloodCode mascot. One clock, fixed steps, seeded randomness: any frame can be drawn again.
// Order of every movement: eyes first, then the face, then the body, the tip last. Nothing bounces.
(function (root) {
const TAU = Math.PI * 2, STEP = 1 / 240;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
const jerk = u => { u = clamp(u, 0, 1); return u * u * u * (10 + u * (-15 + 6 * u)); };      // soft start, soft stop
const soft = (v, m) => m * Math.tanh(v / m);                                                  // a limit without a hard stop
const out = u => { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const COLORS = { body: '#cf2440', shade: '#a91932', visor: '#17080c', eye: '#ff6b80' };
const N = 120;                                  // points of an eye outline, the same for every shape so that all can morph

// ---- Outlines ----------------------------------------------------------------------------------------------------------
function resample(pts, n) {                     // n points at equal distances, starting at pts[0]
  const L = [0]; const m = pts.length;
  for (let i = 1; i <= m; i++) L.push(L[i - 1] + Math.hypot(pts[i % m][0] - pts[i - 1][0], pts[i % m][1] - pts[i - 1][1]));
  const T = L[m] || 1, r = []; let j = 0;
  for (let i = 0; i < n; i++) {
    const d = T * i / n; while (j < m - 1 && L[j + 1] < d) j++;
    const u = (d - L[j]) / ((L[j + 1] - L[j]) || 1), a = pts[j], b = pts[(j + 1) % m];
    r.push([mix(a[0], b[0], u), mix(a[1], b[1], u)]);
  }
  return r;
}
function soften(p, passes) {                    // rounds the corners where a lid cuts the eye
  for (let k = 0; k < passes; k++) { const n = p.length; p = p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; }); }
  return p;
}
function stroke(line, w) {                      // closed outline of a thick line with round ends, starting at the middle of its upper side
  const up = [], dn = [], n = line.length, r = w / 2;
  for (let i = 0; i < n; i++) { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; up.push([line[i][0] + nx * r, line[i][1] + ny * r]); dn.push([line[i][0] - nx * r, line[i][1] - ny * r]); }
  const cap = (c, a0) => { const o = []; for (let i = 1; i < 10; i++) { const a = a0 + Math.PI * i / 10; o.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } return o; };
  const e = Math.atan2(up[n - 1][1] - line[n - 1][1], up[n - 1][0] - line[n - 1][0]), s = Math.atan2(dn[0][1] - line[0][1], dn[0][0] - line[0][0]);
  const all = [...up, ...cap(line[n - 1], e), ...dn.reverse(), ...cap(line[0], s)], k = n >> 1;
  return resample([...all.slice(k), ...all.slice(0, k)], N);
}
const curve = (f, n = 24) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
function heart(s) {
  const p = curve(u => { const a = u * TAU, x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); return [x * s, (y + 2.5) * s]; }, 160); p.pop();
  return soften(resample(p, N), 2);
}
// Shapes the eyes turn into, for the left (0) and the right eye (1), around the middle of the eye.
const arc = (w, h, y = 0) => curve(u => [(u - .5) * w, y - h * (Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)) + 1e-9, .8) - .5)]);
const GLYPHS = {
  laugh: [0, 1].map(() => stroke(arc(25, 12, 1), 7)),
  sleep: [0, 1].map(() => stroke(arc(24, -5, 4), 5)),
  heart: [0, 1].map(() => heart(.92)),
  // the tick: the left eye becomes the short stroke, the right eye the long one
  check: [stroke(curve(u => [mix(-2, 15, u), mix(1, 17, u)]), 9), stroke(curve(u => [mix(-29, 4, u), mix(17, -17, u)]), 9)],
};
const HOLE = heart(.43);

function eyeShape(e) {                          // e: w h lt la lb lc -> outline around 0,0. Lids are cut with a soft edge.
  const top = [], bot = [], n = 2.25, K = 60, smax = (a, b, k) => { const d = clamp(.5 + .5 * (a - b) / k, 0, 1); return mix(b, a, d) + k * d * (1 - d); };
  for (let i = 0; i <= K; i++) {
    const c = -Math.cos(Math.PI * i / K), x = c * e.w / 2, h = e.h / 2 * Math.pow(1 - Math.pow(Math.abs(c), n), 1 / n);
    let a = -h, b = h;
    if (e.lt > .005) a = smax(a, -e.h / 2 + e.h * e.lt + e.la * c * e.w / 2 - e.h * .05 * (1 - c * c), 1.2);
    if (e.lb > .005) b = -smax(-b, -(e.h / 2 - e.h * e.lb + e.lc * e.h * (c * c - .15)), 1.2);
    if (a > b) a = b = (a + b) / 2;
    top.push([x, a]); bot.push([x, b]);
  }
  const k = K >> 1, all = [...top.slice(k), ...bot.reverse().slice(1, -1), ...top.slice(0, k)];
  return soften(resample(all, N), 9);
}

// ---- Expressions: numbers from the expression sheet ---------------------------------------------------------------------
// w h size, lt la upper lid and its slant (+ angry), lb lc lower lid and its curve, big right eye, dy, tilt of the eyes, roll of the head, tip: posture of the tip
const BASE = { w: 28, h: 23, lt: 0, la: 0, lb: 0, lc: .5, big: 1, small: 1, dy: 0, tilt: 0, roll: 0, droop: 0, up: 0, gL: '', gR: '', ltL: null, sink: 0 };
const MOODS = {
  neutral: {}, happy: { lb: .5, h: 25, up: .03 }, laugh: { gL: 'laugh', gR: 'laugh', up: .04 },
  curious: { big: 1.25, dy: -2, roll: 7, h: 24, up: .05 }, listen: { w: 29, h: 28, up: .05 }, think: { lt: .28, big: .84, roll: -4 },
  surprised: { w: 25, h: 32, up: .1 }, skeptical: { ltL: .48, big: 1.08, roll: 4 }, sad: { h: 27, lt: .34, la: -.36, tilt: 8, dy: 2, droop: .95, sink: 9 },
  annoyed: { lt: .48, droop: .12 }, determined: { lt: .34, la: .26, tilt: -7, up: .04 }, tired: { w: 28, lt: .62, dy: 3, droop: .8, sink: 5 },
  asleep: { gL: 'sleep', gR: 'sleep', droop: 1.5, sink: 12, dy: 5 }, peek: { lt: .55, dy: 4, gR: 'sleep', droop: 1.2, sink: 9 },
  wink: { gR: 'laugh', lb: .18, roll: 6, up: .04 }, love: { gL: 'heart', gR: 'heart', up: .05 }, done: { gL: 'check', gR: 'check', up: .06 },
};

class Bloody {
  constructor(o = {}) {
    this.t = 0; this.acc = 0; this.r = rng(o.seed || 7); this.S = o.scale || 2.2;
    this.x = o.x || 960; this.y = o.y || 560; this.move = null; this.s = {};          // s: springs by name
    this.m = { ...BASE, ...MOODS[o.mood || 'neutral'] }; this.name = o.mood || 'neutral';
    this.target = null; this.nodAt = -9; this.nodK = 1; this.blinks = []; this.nextBlink = 2.5; this.lastBlink = -9; this.calm = false;
    this.fix = { x: 0, y: 0 }; this.sac = null; this.lastSac = -9; this.dart = { x: 0, y: 0 }; this.nextDart = 1;
    this.edge = o.edge || 60.5; this.hist = []; this.glyph = [{ n: '' }, { n: '' }]; this.vx = this.vy = 0; this.poke = 0;
    for (let i = 0; i < 480; i++) this.step(true);                                   // settle into the first pose
    this.t = 0; this.lastBlink = -9;
  }
  // -- what a scene can ask for --
  mood(n, o = {}) { this.m = { ...BASE, ...MOODS[n], ...o }; this.name = n; }
  look(f) { this.target = f; }                                                     // null: at the viewer; [x,y] or a function: a place on the screen; {g:[x,y]}: a direction
  blink(close = .065, hold = .03, open = .15, depth = 1) { this.blinks.push({ t: this.t, c: close, h: hold, o: open, d: depth }); this.lastBlink = this.t; }
  go(x, y, d, arc = 0) { this.move = { t: this.t, x0: this.x, y0: this.y, vx: this.vx, vy: this.vy, x, y, d, arc }; }   // a new way starts with the speed he has
  nod(k = 1) { this.nodAt = this.t; this.nodK = k; }                              // a small yes, with the whole face

  spring(k, to, f, z, dt) { let a = this.s[k]; if (!a) a = this.s[k] = { v: 0, x: to }; const w = TAU * f; a.v += (w * w * (to - a.x) - 2 * z * w * a.v) * dt; a.x += a.v * dt; return a.x; }
  get(k) { return this.s[k] ? this.s[k].x : 0; }

  gaze() {                                                                          // wanted gaze in face units
    let t = this.target; if (typeof t === 'function') t = t(this.t); if (!t) return [0, 0]; if (t.g) return t.g;
    return [34 * Math.tanh((t[0] - this.x) / 380), 24 * Math.tanh((t[1] - this.y) / 330)];
  }
  step(quiet) {
    const dt = STEP, t = this.t += dt, m = this.m, sp = (k, to, f, z = 1) => this.spring(k, to, f, z, dt), asleep = this.name === 'asleep' || this.name === 'peek';
    // place on the screen
    const ox = this.x, oy = this.y;
    if (this.move) { const a = this.move, u = (t - a.t) / a.d, e = jerk(u), w = clamp(u, 0, 1), h = a.d * (w - w ** 3 * (6 - 8 * w + 3 * w * w)); this.x = mix(a.x0, a.x, e) + a.vx * h; this.y = mix(a.y0, a.y, e) + a.vy * h - Math.sin(Math.PI * e) * a.arc; if (u >= 1) this.move = null; }
    this.vx = (this.x - ox) / dt; this.vy = (this.y - oy) / dt;

    // 1. Eyes. They jump to a new target, hold still, and make tiny darts while they hold.
    const [gx, gy] = this.gaze(), ex = gx - this.fix.x, ey = gy - this.fix.y, err = Math.hypot(ex, ey), F = this.fix;
    if (this.sac) {
      const a = this.sac, u = (t - a.t) / a.d, e = jerk(u); F.x = mix(a.x0, a.x, e); F.y = mix(a.y0, a.y, e);
      if (u >= 1) { this.sac = null; this.lastSac = t; }
    } else if (err > 4.5 && t - this.lastSac > .16) {
      this.sac = { t, d: .05 + Math.min(.06, err * .0017), x0: F.x, y0: F.y, x: F.x + ex * .96, y: F.y + ey * .96, dir: Math.atan2(ey, ex), amp: Math.min(1, err / 26) };
      this.dart = { x: 0, y: 0 }; this.nextDart = t + .5 + this.r() * .6;
      if (err > 24 && t - this.lastBlink > .9 && !asleep && !quiet) this.blink(.06, .01, .13, .9);      // a large look carries a blink
    } else { const k = 1 - Math.exp(-dt * 11); F.x += ex * k; F.y += ey * k; }
    if (t > this.nextDart && !asleep) { const a = this.r() * TAU, d = .9 + this.r() * 1.5; this.dart = this.r() < .35 ? { x: 0, y: 0 } : { x: Math.cos(a) * d * 1.25, y: Math.sin(a) * d * .7 }; this.nextDart = t + .35 + this.r() * this.r() * 2.2; }
    const ds = 9; sp('dx', this.dart.x, ds); sp('dy', this.dart.y, ds);

    // 2. Face: turns after the eyes, the eyes then move back towards the middle of the visor.
    const H = this.hist; H.push([F.x, F.y]); if (H.length > 30) H.shift(); const late = H[Math.max(0, H.length - 20)];
    sp('hx', clamp(late[0] * .7, -24, 24), 1.75); const nd = (t - this.nodAt) / .42; sp('hy', clamp(late[1] * .55 + m.sink * .2, -11, 7), 1.75); sp('nod', nd > 0 && nd < 1 ? 9 * this.nodK * Math.sin(Math.PI * jerk(nd)) : 0, 6);
    const hx = this.get('hx'), hy = this.get('hy');
    // the eyes keep a clear margin to the edge of the visor, however big they are
    const mw = Math.max(4, 29 - (this.get('w') || 28) * .5 * Math.max(1, this.get('big')) * 1.05), mh = Math.max(3, 30 - (this.get('h') || 23) * .5 * Math.max(1, this.get('big')) - Math.abs(this.get('edy')));
    this.ex = soft(F.x - hx + this.get('dx'), mw); this.ey = soft(F.y - hy + this.get('dy'), Math.min(14, mh));
    sp('roll', m.roll + (this.name === 'love' ? 5 * Math.sin(t * TAU * .42) : 0), 1.6);

    // 3. Body: leans into the way and after the face, floats.
    const sl = sp('sleep', asleep ? 1 : 0, .8);
    this.ph = (this.ph || 0) + dt * mix(.4, .24, sl); this.bob = Math.sin(this.ph * TAU) * mix(8, 5, sl) - sp('giggle', this.name === 'laugh' ? 1 : 0, 1.6) * (1 - Math.cos(t * TAU * 2.5)) * 3.2;
    sp('lean', 11 * Math.tanh(this.vx / 900) + hx * .1 + m.roll * .5, 1.25); sp('sink', m.sink + this.get('nod') * .35, 1.2);
    sp('stretch', .05 * Math.tanh(Math.hypot(this.vx, this.vy) / 1100) * (Math.abs(this.vy) > Math.abs(this.vx) ? 1 : -.5) + .011 * Math.cos(this.ph * TAU) * (1 + sl) - m.sink * .0022, 2.2);

    // 4. Tip: only trails. It bends with everything above and arrives last.
    const drag = -1.05 * Math.tanh(this.vx / 1000) - this.s.lean.v * .012;
    const a = sp('a', m.droop * (this.side || 1) + drag + Math.sin(t * 1.55) * .05, 1.5, .78); sp('b', a, 1.7, .72); sp('len', 1 + m.up, 1.8);

    // Eye shapes. Lids are quicker than the size, so an expression runs through the eye.
    sp('w', m.w, 4.2); sp('h', m.h, 3.8); sp('ltL', m.ltL ?? m.lt, 4.6); sp('ltR', m.lt, 4.6); sp('la', m.la, 3.6); sp('lb', m.lb, 4.4); sp('lc', m.lc, 4); sp('big', m.big, 3); sp('edy', m.dy, 3); sp('tilt', m.tilt, 3);
    [m.gL, m.gR].forEach((g, i) => { const q = this.glyph[i]; if (g && q.n !== g) { if (!q.n || this.get('g' + i) < .06) q.n = g; else { sp('g' + i, 0, 9); return; } } sp('g' + i, g ? 1 : 0, 5.2); });
    this.blinks = this.blinks.filter(b => t - b.t < b.c + b.h + b.o + .05);
    const open = !m.gL && !m.gR && !asleep; if (!open || this.calm) this.nextBlink = Math.max(this.nextBlink, t + 1.2);
    if (t > this.nextBlink && !quiet) { if (t - this.lastBlink > 1.3) { this.blink(); if (this.r() < .22) this.again = t + .26; } this.nextBlink = t + 1.9 + this.r() * 2.9; }
    if (this.again && t > this.again) { this.blink(.055, .01, .13); this.again = 0; }
  }
  advance(to) { while (this.t + STEP / 2 < to) this.step(); }

  lid() { let v = 1; for (const b of this.blinks) { const d = this.t - b.t; let c = d < 0 ? 0 : d < b.c ? jerk(d / b.c) : d < b.c + b.h ? 1 : 1 - out((d - b.c - b.h) / b.o) * 1; if (d >= b.c + b.h) c = 1 - jerk(Math.pow(clamp((d - b.c - b.h) / b.o, 0, 1), .75)); v = Math.min(v, 1 - c * b.d); } return v; }

  // -- geometry --
  toWorld(x, y) { const a = this.get('lean') * Math.PI / 180, q = this.get('stretch'), X = (x - 100) * (1 - q) * this.S, Y = (y - 138) * (1 + q) * this.S; return [this.x + X * Math.cos(a) - Y * Math.sin(a), this.y + this.bob + this.get('sink') * this.S * .5 + X * Math.sin(a) + Y * Math.cos(a)]; }
  spine() {                                       // the upper part of the drop hangs on a bendable line
    const A = this.get('a'), B = this.get('b'), L = 98 * this.get('len'), K = 48, r = [[100, 112, 0]]; let x = 100, y = 112;
    for (let i = 1; i <= K; i++) { const s = (i - .5) / K, th = A * .55 * Math.pow(s, 1.5) + B * .55 * Math.pow(s, 2.3); x += Math.sin(th) * L / K; y -= Math.cos(th) * L / K; const e = i / K; r.push([x, y, A * .55 * Math.pow(e, 1.5) + B * .55 * Math.pow(e, 2.3)]); }
    return r;
  }
  outline() {
    const sp = this.spine(), slim = 1 - .28 * clamp((this.get('len') - 1) / .35, 0, 1.2);
    const bz = (u, i) => { const P = [[100, 14], [103, 44], [166, 88], [166, 138]], v = 1 - u; return v * v * v * P[0][i] + 3 * v * v * u * P[1][i] + 3 * v * u * u * P[2][i] + u * u * u * P[3][i]; };
    const warp = (dx, y) => { if (y >= 112) return [100 + dx, y]; const s = clamp((112 - y) / 98, 0, 1) * (sp.length - 1), i = Math.min(sp.length - 2, Math.floor(s)), f = s - i, a = sp[i], b = sp[i + 1], th = mix(a[2], b[2], f), k = dx * mix(1, slim, Math.sin(Math.PI * clamp((112 - y) / 98, 0, 1)) ** 2); return [mix(a[0], b[0], f) + k * Math.cos(th), mix(a[1], b[1], f) + k * Math.sin(th)]; };
    const R = [], Lf = []; for (let i = 0; i <= 70; i++) { const u = (i / 70) ** 1.25, dx = bz(u, 0) - 100, y = bz(u, 1); R.push(warp(dx, y)); Lf.push(warp(-dx, y)); }
    const bot = []; for (let i = 1; i < 60; i++) { const a = Math.PI * i / 60; bot.push([100 + 66 * Math.cos(a), 138 + 66 * Math.sin(a)]); }
    return [...R, ...bot, ...Lf.reverse()];
  }
  face(x, y) {                                    // a point of the flat face, laid on a ball and turned. Looking straight ahead changes nothing.
    const R = 84, yaw = this.get('hx') / R, pit = (this.get('hy') + this.get('nod')) / R, ro = (this.get('roll') * .55) * Math.PI / 180;
    const turn = v => R * Math.sin(Math.asin(clamp(v / R, -.98, .98)) + yaw), E = Math.abs(turn(yaw > 0 ? 58 : -58));
    let X = turn(x); if (E > this.edge && X * yaw > 0) X *= 1 - (1 - this.edge / E) * Math.min(1, X / E * (X / E));        // the visor never reaches the edge of the body
    let Y = R * Math.sin(Math.asin(clamp(y / R, -.98, .98)) + pit); Y *= 1 - .0009 * Math.abs(X) * Math.abs(yaw) * 2;
    return [100 + X * Math.cos(ro) - Y * Math.sin(ro), 139 + X * Math.sin(ro) + Y * Math.cos(ro)];
  }
  eye(i) {
    const side = i ? 1 : -1, g = this.get('g' + i), lid = this.lid(), sac = this.sac, up = -this.ey / 14, outer = side * this.ex / 15;
    let sq = 0; if (sac) sq = Math.sin(Math.PI * clamp((this.t - sac.t) / sac.d, 0, 1)) * sac.amp;
    let k = (i ? this.get('big') : 1 - (this.get('big') - 1) * .25) * (1 + .09 * outer) * (1 + (up > 0 ? .07 : .1) * up);
    const e = { w: this.get('w') * k * (1 + .1 * sq), h: this.get('h') * k * (1 - .2 * sq), lt: this.get(i ? 'ltR' : 'ltL'), la: -side * this.get('la'), lb: this.get('lb'), lc: this.get('lc') };
    let p = eyeShape(e); const q = GLYPHS[this.glyph[i].n];
    const beat = this.glyph[i].n === 'heart' ? 1 + .07 * Math.max(0, Math.sin(this.t * TAU * 1.15)) ** 3 : 1;
    if (q && g > .001) p = p.map((a, j) => [mix(a[0], q[i][j][0] * beat, g), mix(a[1], q[i][j][1] * beat, g)]);
    const isCheck = this.glyph[i].n === 'check' ? g : 0, th = 2.2, ti = -side * this.get('tilt') * Math.PI / 180 * (1 - g), c = Math.cos(ti), s = Math.sin(ti);
    const mid = Math.min(e.h * .12, 3) * (1 - lid), wide = 1 + .13 * (1 - lid);
    const cx = side * 22 * (1 - .03 * (1 - lid)) + this.ex * (1 - isCheck), cy = (this.ey + this.get('edy')) * (1 - isCheck);
    const put = a => { let x = a[0] * wide, y = a[1]; const end = e.w * wide / 2 - Math.abs(x), t = end < th ? Math.sqrt(Math.max(0, th * th - (th - end) ** 2)) : th; y = y * lid + Math.sign(y) * (g > .5 ? Math.min(Math.abs(y), th) : Math.min(Math.abs(y) * 2, t)) * (1 - lid) + mid; return this.face(cx + x * c - y * s, cy + x * s + y * c); };
    const hole = this.glyph[i].n === 'heart' && g > .5 ? HOLE.map(a => put([a[0] * (g * 2 - 1) * beat, a[1] * (g * 2 - 1) * beat - .4])) : null;
    return { p: p.map(put), hole };
  }
  poly(c) { return p => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); }; }
  draw(c) {
    const S = this.S, poly = this.poly(c);
    // shadow: smaller and lighter the higher he floats
    const hgt = (8 - this.bob) / 16 - this.get('sink') / 30; c.save(); c.translate(this.x, this.y + 86 * S); c.scale(1, .13); const g0 = c.createRadialGradient(0, 0, 0, 0, 0, (64 - 7 * hgt) * S); g0.addColorStop(0, `rgba(0,0,0,${.5 - .1 * hgt})`); g0.addColorStop(.55, `rgba(0,0,0,${.3 - .07 * hgt})`); g0.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g0; c.beginPath(); c.arc(0, 0, 70 * S, 0, TAU); c.fill(); c.restore();
    const a = this.get('lean') * Math.PI / 180, q = this.get('stretch');
    c.save(); c.translate(this.x, this.y + this.bob + this.get('sink') * S * .5); c.rotate(a); c.scale(S * (1 - q), S * (1 + q)); c.translate(-100, -138);
    // matte body: one soft light from the upper left, no highlight and no rim
    const sh = c.createRadialGradient(74, 104, 62, 74, 104, 128); sh.addColorStop(0, COLORS.body); sh.addColorStop(.45, '#be1f39'); sh.addColorStop(1, '#98162c');
    c.beginPath(); poly(this.outline()); c.fillStyle = c.strokeStyle = sh; c.lineJoin = 'round'; c.lineWidth = 1.4; c.fill(); c.stroke();
    this.drawFace(c); c.restore();
  }
  drawFace(c) {
    const S = this.S, poly = this.poly(c); c.save();
    // visor and eyes
    const V = []; const w = 58, h = 37, r = 32; for (const [x, y, s] of [[w - r, -h + r, -Math.PI / 2], [w - r, h - r, 0], [-w + r, h - r, Math.PI / 2], [-w + r, -h + r, Math.PI]]) for (let i = 0; i <= 16; i++) { const k = s + Math.PI / 2 * i / 16; V.push([x + r * Math.cos(k), y + r * Math.sin(k)]); }
    c.beginPath(); poly(resample(V, 180).map(p => this.face(p[0], p[1]))); c.fillStyle = COLORS.visor; c.fill(); c.clip();
    const eyes = [this.eye(0), this.eye(1)], path = () => { c.beginPath(); for (const e of eyes) { poly(e.p); if (e.hole) poly(e.hole); } };
    c.save(); c.globalAlpha = .2; c.filter = `blur(${5 * S}px)`; path(); c.fillStyle = COLORS.eye; c.fill('evenodd'); c.restore();
    c.beginPath(); for (const e of eyes) { c.beginPath(); poly(e.p); if (e.hole) poly(e.hole); c.fillStyle = COLORS.eye; c.fill('evenodd'); }
    c.restore();
  }
}
root.Bloody = Bloody; root.BLOODY_MOODS = MOODS; root.BloodyEase = { jerk, out, clamp, mix, rng }; root.BLOODY_COLORS = COLORS;
})(typeof window === 'undefined' ? globalThis : window);
