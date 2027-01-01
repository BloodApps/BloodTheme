// Bloody as a ball of liquid without gravity: the surface swings like a real drop, small drops come loose when he moves and follow him home.
(function (root) {
const TAU = Math.PI * 2, { clamp, mix, jerk, rng } = root.BloodyEase, R0 = 72, G = 1.6, smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
// A free drop swings in modes 2, 3, 4, 5; their speeds have the proportions sqrt(n(n-1)(n+2)).
const MODES = [2, 3, 4, 5].map(n => ({ n, f: .62 * Math.sqrt(n * (n - 1) * (n + 2) / 8), z: .3 + n * .07 }));
// resting shape for a mood: [mode, strength, direction of its bulge]
const SHAPE = { asleep: [[2, .06, 0], [3, .02, -Math.PI / 2]], peek: [[2, .05, 0]], tired: [[2, .05, 0]], sad: [[2, .03, 0], [3, .035, -Math.PI / 2]], surprised: [[2, .06, Math.PI / 2]], happy: [[2, .015, 0]], laugh: [[2, .03, 0]], determined: [[2, .02, 0]] };
const mixHex = (a, b, u) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], clamp(u, 0, 1)))).join(',')})`; };

class BloodyLiquid extends root.Bloody {
  constructor(o) { super({ edge: 63, ...o }); this.drops = []; this.rd = rng((o.seed || 7) + 50); this.way = 0; this.next = 12; this.step(true); this.ready = true; }
  ang(px, py) { return Math.atan2(py, px); }
  radius(a) { let r = 1; for (const { n } of MODES) r += this.get('c' + n) * Math.cos(n * a) + this.get('s' + n) * Math.sin(n * a); return R0 * r; }
  kick(a, k) { for (const { n } of MODES) { const c = this.s['c' + n], s = this.s['s' + n]; c.v += k * Math.cos(n * a) / n; s.v += k * Math.sin(n * a) / n; } }
  // a drop that leaves in direction a; drift: where it goes on its own, stay: how long before it comes home
  shed(a, r, o = {}) { const q = this.radius(a) - r * 1.1; this.drops.push({ x: this.cx + Math.cos(a) * q * this.S, y: this.cy + Math.sin(a) * q * this.S, vx: this.vx * .25 + Math.cos(a) * (o.push || 95), vy: this.vy * .25 + Math.sin(a) * (o.push || 95), r, g: 0, t: this.t, stay: o.stay ?? .5 + this.rd() * .5, f: o.f || .5 + this.rd() * .22, ph: this.rd() * TAU, out: false, free: o.free }); }
  call() { for (const d of this.drops) d.stay = Math.min(d.stay, this.t - d.t); }
  step(q) {
    super.step(q); const dt = 1 / 240, t = this.t;
    // weightless: a slow wander instead of up and down on the spot
    const k = 1 - .45 * this.get('sleep'); this.fx = (Math.sin(t * .83) * 9 + Math.sin(t * .37 + 1) * 7) * k; this.fy = this.bob * 1.5 + Math.sin(t * .51 + 2) * 6 * k;
    this.cx = this.x + this.fx; this.cy = this.y + this.fy + this.get('sink') * this.S * .5;
    const v = Math.hypot(this.vx, this.vy), dir = Math.atan2(this.vy, this.vx), pull = Math.tanh(v / 620), gig = this.get('giggle');
    for (const { n, f, z } of MODES) {
      let c = 0, s = 0; const add = (m, a) => { c += m * Math.cos(n * a); s += m * Math.sin(n * a); };
      // never at rest: every mode wanders on its own
      const A = [0, 0, .024, .015, .007, .003][n] * (1 - .35 * this.get('sleep')); c += A * (Math.sin(t * (1.1 + n * .31) + n) + .5 * Math.sin(t * .67 * n)); s += A * (Math.cos(t * (.93 + n * .37) + 2 * n) + .5 * Math.sin(t * .53 * n + 1));
      if (n === 2) { add(.1 * pull, dir); add(.035 * gig * Math.sin(t * TAU * 2.5), 0); } if (n === 3) add(.035 * pull, dir + Math.PI);          // long in the way he flies, with a tail
      for (const [m, a, d] of SHAPE[this.name] || []) if (m === n) add(a, d);
      this.spring('c' + n, c, f, z, dt); this.spring('s' + n, s, f, z, dt);
    }
    if (!this.ready || q) return;
    // small drops come loose at the back while he is fast
    this.way += v * dt; const mv = this.move, early = mv && (t - mv.t) / mv.d < .6;                     // only while he still has way to go, so that every drop really comes free
    if (v > 200 && early && this.way > this.next) { this.way = 0; this.next = 40 + this.rd() * 50; if (this.drops.length < 7) this.shed(dir + Math.PI + (this.rd() - .5) * 1.5, 5 + this.rd() ** 2 * 10); }
    if (v < 60) { this.way = 0; this.next = 12; }
    for (const d of this.drops) {
      const age = t - d.t; if (!d.out && !d.free && age > .42) { d.stay = 0; d.f = .95; } const home = age > d.stay, dx = this.cx - d.x, dy = this.cy - d.y, L = Math.hypot(dx, dy) || 1, gap = L / this.S - this.radius(Math.atan2(-dy, -dx));
      d.g = smooth(age / .22); d.gap = gap - d.r; if (d.gap > 3) d.out = true;
      const pullF = home ? TAU * d.f * mix(1, 1.5, smooth((age - d.stay) / 1.2)) : 0, w2 = pullF * pullF;
      // drifting: slows down gently; called home: eases in on a curve
      const side = Math.sin(t * 1.3 + d.ph) * 26; d.vx += (w2 * dx - (home ? 1.7 * pullF : .9) * d.vx - dy / L * side * (home ? 1 : .5)) * dt; d.vy += (w2 * dy - (home ? 1.7 * pullF : .9) * d.vy + dx / L * side * (home ? 1 : .5)) * dt;
      d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.out && d.gap < -d.r * 1.7) { d.dead = true; this.kick(Math.atan2(-dy, -dx), .012 * d.r); }                   // he takes it in, and the surface answers
      if (!d.out && age > 1.6) d.dead = true;
    }
    // two free drops that touch pull together and become one
    for (const a of this.drops) for (const b of this.drops) if (a !== b && a.out && b.out && (a.r > b.r || (a.r === b.r && a.t < b.t))) {
      const dx = a.x - b.x, dy = a.y - b.y, L = Math.hypot(dx, dy) || 1; if (L / this.S > a.r + b.r + 2) continue;
      b.vx += dx * 90 * dt - (b.vx - a.vx) * 9 * dt; b.vy += dy * 90 * dt - (b.vy - a.vy) * 9 * dt;
      const m = Math.min(b.r * b.r, 130 * dt); a.r = Math.sqrt(a.r * a.r + m); b.r = Math.sqrt(b.r * b.r - m); if (b.r < .6) b.dead = true;
    }
    this.drops = this.drops.filter(d => !d.dead);
  }
  // the skin: where the smooth union of the body and all drops is zero. Near drops get a neck, far drops are free.
  field() {
    const S = this.S, D = this.drops.map(d => ({ x: (d.x - this.cx) / S, y: (d.y - this.cy) / S, r: d.r * d.g, d })), pad = 8; let x0 = -95, x1 = 95, y0 = -95, y1 = 95;
    for (const d of D) { x0 = Math.min(x0, d.x - d.r - pad); x1 = Math.max(x1, d.x + d.r + pad); y0 = Math.min(y0, d.y - d.r - pad); y1 = Math.max(y1, d.y + d.r + pad); }
    const TAB = Array.from({ length: 721 }, (_, i) => this.radius(i / 720 * TAU)), rad = a => { const u = ((a / TAU) % 1 + 1) % 1 * 720, i = u | 0; return mix(TAB[i], TAB[i + 1] ?? TAB[0], u - i); };
    x0 = Math.floor(x0 / G) * G; y0 = Math.floor(y0 / G) * G; const nx = Math.ceil((x1 - x0) / G) + 1, ny = Math.ceil((y1 - y0) / G) + 1, F = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + i * G, y = y0 + j * G, l = Math.hypot(x, y); let f = l < 30 ? -40 : l - rad(Math.atan2(y, x));
      for (const d of D) if (d.r > .4) { const e = Math.hypot(x - d.x, y - d.y) - d.r, k = 6 + d.r * .55, h = clamp(.5 + .5 * (f - e) / k, 0, 1); f = mix(f, e, h) - k * h * (1 - h); }
      F[j * nx + i] = f;
    }
    return { F, nx, ny, x0, y0, D };
  }
  skins() {                                       // marching squares, joined to closed lines
    const { F, nx, ny, x0, y0, D } = this.field(), P = new Map(), next = new Map();
    const H = (i, j) => { const k = j * nx + i, key = k * 2; if (!P.has(key)) { const a = F[k], b = F[k + 1]; P.set(key, [x0 + (i + a / (a - b)) * G, y0 + j * G]); } return key; };
    const Vt = (i, j) => { const k = j * nx + i, key = k * 2 + 1; if (!P.has(key)) { const a = F[k], b = F[k + nx]; P.set(key, [x0 + i * G, y0 + (j + a / (a - b)) * G]); } return key; };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const k = j * nx + i, c = (F[k] < 0 ? 1 : 0) | (F[k + 1] < 0 ? 2 : 0) | (F[k + nx + 1] < 0 ? 4 : 0) | (F[k + nx] < 0 ? 8 : 0); if (!c || c === 15) continue;
      const t = () => H(i, j), b = () => H(i, j + 1), l = () => Vt(i, j), r = () => Vt(i + 1, j), e = (p, q) => next.set(p, q);
      // inside always on the same side of the line
      switch (c) { case 1: e(l(), t()); break; case 2: e(t(), r()); break; case 3: e(l(), r()); break; case 4: e(r(), b()); break; case 5: e(l(), t()); e(r(), b()); break; case 6: e(t(), b()); break; case 7: e(l(), b()); break; case 8: e(b(), l()); break; case 9: e(b(), t()); break; case 10: e(t(), r()); e(b(), l()); break; case 11: e(b(), r()); break; case 12: e(r(), l()); break; case 13: e(r(), t()); break; case 14: e(t(), l()); break; }
    }
    const loops = []; while (next.size) { const s = next.keys().next().value, L = []; let k = s; while (next.has(k)) { L.push(P.get(k)); const n = next.get(k); next.delete(k); k = n; } if (L.length > 5) loops.push(L); }
    return { loops: loops.map(L => { for (let k = 0; k < 2; k++) L = L.map((q, i) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; }); return L; }), D };
  }
  draw(c) {
    const S = this.S, C = root.BLOODY_COLORS, { loops, D } = this.skins(); c.save(); c.translate(this.cx, this.cy); c.scale(S, S);
    for (const L of loops) {
      let ax = 0, ay = 0, w = 0; for (const p of L) { ax += p[0]; ay += p[1]; } ax /= L.length; ay /= L.length; for (const p of L) w = Math.max(w, Math.hypot(p[0] - ax, p[1] - ay));
      const main = w > 45; c.beginPath(); this.poly(c)(L); let g;
      if (main) { g = c.createRadialGradient(-24, -30, 62, -24, -30, 136); g.addColorStop(0, C.body); g.addColorStop(.45, '#be1f39'); g.addColorStop(1, '#98162c'); }
      else {                                       // a free drop starts in the colour of the skin it left and gets its own light with the distance
        const d = Math.hypot(ax + 24, ay + 30), skin = d < 62 ? C.body : mixHex(C.body, '#98162c', (d - 62) / 74), gap = Math.hypot(ax, ay) - this.radius(Math.atan2(ay, ax)) - w, u = smooth(gap / 26);
        g = c.createRadialGradient(ax - w * .35, ay - w * .4, w * .5, ax - w * .35, ay - w * .4, w * 1.6); g.addColorStop(0, mixHex2(skin, C.body, u)); g.addColorStop(1, mixHex2(skin, '#a81a33', u));
      }
      c.fillStyle = g; c.fill();
    }
    c.rotate((this.get('lean') * .8 + Math.sin(this.t * .7) * 1.6) * Math.PI / 180); c.translate(-100 + this.get('c2') * 20, -139); this.drawFace(c); c.restore();
  }
}
const toRGB = s => s[0] === '#' ? [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)) : s.match(/\d+/g).map(Number), mixHex2 = (a, b, u) => { const A = toRGB(a), B = toRGB(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], u))).join(',')})`; };
root.BloodyLiquid = BloodyLiquid;
})(typeof window === 'undefined' ? globalThis : window);
