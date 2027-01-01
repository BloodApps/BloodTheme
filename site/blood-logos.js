// Animated logos of all Blood apps.
// Every logo is a pure function of two times: i = seconds since the entrance began,
// l = seconds inside the idle loop (0..LOOP). Same times, same picture.
// Rest pose = (i >= INTRO, l = 0) and equals the approved logo.svg.
// Character of movement: calm and liquid. No bounce.
(function (root) {
const INTRO = 1.6, LOOP = 4, BG = '#1c1517', T = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, p) => a + (b - a) * p;
const out = x => 1 - (1 - x) ** 4;                            // arriving
const io = x => x * x * x * (x * (x * 6 - 15) + 10);          // travelling
const inn = x => x * x * x;                                   // leaving
const P = (t, a, b, e = out) => e(clamp((t - a) / (b - a)));  // progress a..b
const W = (t, a, b) => { const x = clamp((t - a) / (b - a)); return (1 - Math.cos(T * x)) / 2; }; // swell 0-1-0
const hold = (t, a, b, c, d) => P(t, a, b, io) - P(t, c, d, io); // go, stay, return
const n = x => +x.toFixed(2);
const hex = (a, b, p) => '#' + [1, 3, 5].map(k => Math.round(mix(parseInt(a.substr(k, 2), 16), parseInt(b.substr(k, 2), 16), p)).toString(16).padStart(2, '0')).join('');

// The drop. p: 0 = round bead, 1 = drop with its tip. lean: the tip trails sideways.
const shape = (p = 1, lean = 0) => {
  const ty = mix(322, 70, p), c = mix(169, 66, p), cy = mix(322, 250, p), y2 = mix(459, 392, p), x = 512 + lean;
  return `M${n(x)} ${n(ty)}C${n(512 + c + lean * .55)} ${n(cy)} 818 ${n(y2)} 818 628A306 306 0 1 1 206 628C206 ${n(y2)} ${n(512 - c + lean * .55)} ${n(cy)} ${n(x)} ${n(ty)}Z`;
};
const drop = (x, y, s, fill, { p = 1, k = 1, sq = 0, lean = 0, rot = 0, o = 1, more = '' } = {}) => k * s <= .002 ? '' :
  `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${(s * k * (1 + sq)).toFixed(5)} ${(s * k / (1 + sq)).toFixed(5)}) translate(-512 -628)" fill="${fill}" opacity="${n(o)}" ${more} d="${shape(p, lean)}"/>`;
// A bead swells out of nothing, then pulls up its tip.
const bead = (i, a) => ({ k: P(i, a, a + .5), p: P(i, a + .12, a + .7, io), sq: .07 * W(i, a + .3, a + .8) });
const line = (d, c, w, p = 1, o = 1) => p <= .001 ? '' : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w * out(clamp(p * 9)))}" stroke-linecap="round" stroke-linejoin="round" opacity="${n(o)}"${p < 1 ? ` pathLength="1" stroke-dasharray="${p.toFixed(4)} 3"` : ''}/>`;
const g = (tr, s, o = 1) => `<g transform="${tr}" opacity="${n(o)}">${s}</g>`;
const about = (x, y, s, r = 0, sy = s) => `translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${s.toFixed(4)} ${sy.toFixed(4)}) translate(${-x} ${-y})`;

const L = {
  // One drop is cut into four; then a pulse runs around the parts.
  BloodApps(i, l) {
    const parts = [
      ['#e8213f', 0, -1, 'M512 70C546.9 165.2 630.6 249.9 701.6 343.4A34 34 0 0 1 698.6 388L536 550.5A34 34 0 0 1 488 550.5L325.4 388A34 34 0 0 1 322.4 343.4C393.4 249.9 477.1 165.2 512 70Z'],
      ['#ff7486', 1, 0, 'M763.2 435.3C795.9 493.3 818 556.3 818 628A306 306 0 0 1 777.8 779.6A34 34 0 0 1 724.2 786.8L561.5 624A34 34 0 0 1 561.5 576L709.5 427.9A34 34 0 0 1 763.2 435.3Z'],
      ['#a50f2b', 0, 1, 'M701.2 868.5A306 306 0 0 1 322.8 868.5A34 34 0 0 1 319.7 817.7L488 649.5A34 34 0 0 1 536 649.5L704.3 817.7A34 34 0 0 1 701.2 868.5Z'],
      ['#ff7486', -1, 0, 'M260.8 435.3C228.1 493.3 206 556.3 206 628A306 306 0 0 0 246.2 779.6A34 34 0 0 0 299.8 786.8L462.5 624A34 34 0 0 0 462.5 576L314.5 427.9A34 34 0 0 0 260.8 435.3Z']];
    let s = '';
    const b = bead(i, 0), cut = P(i, .62, 1, io), gone = P(i, 1, 1.2, io);
    if (gone < 1) {
      s += drop(512, 628, 1, '#e8213f', { ...b, o: 1 - gone });
      const r = 420 * cut;
      if (cut > 0) s += `<path d="M${n(512 - r)} ${n(600 - r)}L${n(512 + r)} ${n(600 + r)}M${n(512 + r)} ${n(600 - r)}L${n(512 - r)} ${n(600 + r)}" stroke="${BG}" stroke-width="36"/>`;
    }
    parts.forEach(([c, x, y, d], k) => {
      const m = 16 * W(i, .9 + k * .05, 1.45 + k * .05) + 30 * W(l, .5 + k * .32, 1.9 + k * .32);
      s += g(`translate(${n(x * m)} ${n(y * m)})`, `<path fill="${c}" d="${d}"/>`, P(i, .74 + k * .05, 1.02 + k * .05, io));
    });
    return s;
  },
  // Dabs of paint land on the palette; each one washes its colour over the drop.
  BloodTheme(i, l, id) {
    const b = bead(i, 0), dabs = [[328, 667, '#ffffff'], [377, 497, '#ffd0d6'], [545, 443, '#ff95a3'], [684, 552, '#8a0c1f']];
    const tr = `translate(512 628) scale(${(b.k * (1 + b.sq)).toFixed(4)} ${(b.k / (1 + b.sq)).toFixed(4)}) translate(-512 -628)`;
    let s = `<defs><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024"><path transform="${tr}" d="${shape(b.p)}" fill="#fff"/><circle cx="597" cy="749" r="${n(80 * P(i, 1, 1.5) + 8 * W(l, 2.3, 3.5))}" fill="#000"/></mask></defs><g mask="url(#${id}m)"><path d="M0 0H1024V1024H0Z" fill="#e8213f"/>`;
    dabs.forEach(([x, y, c], k) => { const a = .3 + k * .5, q = clamp((l - a) / 1.7); if (q > 0 && q < 1) s += `<circle cx="${x}" cy="${y}" r="${n(64 + 520 * out(q))}" fill="${c}" opacity="${n(.42 * (1 - io(q)))}"/>`; });
    s += '</g>';
    dabs.forEach(([x, y, c], k) => s += `<circle cx="${x}" cy="${y}" r="${n(64 * P(i, .6 + k * .09, 1.05 + k * .09) + 13 * W(l, .15 + k * .5, 1.15 + k * .5))}" fill="${c}"/>`);
    return s;
  },
  // The prompt is written, the cursor drop flows out of its point and blinks.
  BloodCode(i, l) {
    const q = P(i, .5, 1.2, io), b = { k: P(i, .5, 1.05), p: P(i, .85, 1.45, io) }, push = 26 * W(l, .1, 1.3);
    const blink = Math.max(hold(l, 1.3, 1.55, 1.85, 2.1), hold(l, 2.5, 2.75, 3.05, 3.3));
    return drop(mix(440, 690, q) + 16 * W(l, .25, 1.5), mix(512, 668, q) - 50 * Math.sin(Math.PI * q) * (q < 1), .490196, '#f4909f', { ...b, lean: -60 * W(i, .6, 1.25) - 26 * W(l, .15, 1.3), o: 1 - .88 * blink })
      + g(`translate(${n(push)} 0)`, line('M200 300L440 512L200 724', '#e8213f', 128, P(i, 0, .7, io)));
  },
  // The record grows out of its label; the label makes one turn.
  BloodLabel(i, l, id) {
    const r = P(i, .2, .85), turn = 360 * P(l, .2, 3.8, io), play = hold(l, .2, 1.2, 2.8, 3.8);
    let s = `<circle cx="512" cy="512" r="${n(330 * r)}" fill="#fca311"/>`;
    if (play > 0) { // light on the grooves, stays still while the record turns
      const w = (a, b) => `M512 512L${n(512 + 330 * Math.cos(a))} ${n(512 + 330 * Math.sin(a))}A330 330 0 0 1 ${n(512 + 330 * Math.cos(b))} ${n(512 + 330 * Math.sin(b))}Z`, j = .05 * Math.sin(l * T);
      s += `<path d="${w(-1.05 + j, -.55 + j)}${w(2.09 + j, 2.59 + j)}" fill="#fff" opacity="${n(.3 * play)}"/>`;
    }
    const c = P(i, .5, 1.25, io);
    s += c >= 1 ? `<circle cx="512" cy="512" r="196" fill="none" stroke="${BG}" stroke-width="22"/>` : line('M512 316A196 196 0 0 1 512 708A196 196 0 0 1 512 316', BG, 22, c);
    s += `<circle cx="512" cy="512" r="${n(128 * P(i, .35, .9))}" fill="${BG}"/>`;
    return s + g(`rotate(${n(turn)} 512 512)`, drop(512, 530, .202614, '#fed188', { ...bead(i, 0), k: mix(P(i, 0, .4) * 1.7, 1, P(i, .25, .9, io)) }));
  },
  // Two drops, the stems grow out of them; then the heads play in turn.
  BloodMusic(i, l) {
    const beat = k => W(l, .1 + k * .9, 1.1 + k * .9), a = 34 * (beat(0) + beat(2)), b = 34 * (beat(1) + beat(3));
    const h = P(i, .35, .9, io), m = P(i, .86, 1.36, io), r = 2.2 * Math.sin(T * l / LOOP) * hold(l, 0, .8, 3.2, 4);
    return g(`rotate(${n(r)} 512 560)`,
      line('M400 720V250', '#b57bff', 84, h) + line('M780 650V180', '#b57bff', 84, P(i, .45, 1, io))
      + line('M400 250L780 180', '#b57bff', 84, m) + line('M400 360L780 290', '#b57bff', 84, P(i, .94, 1.45, io))
      + drop(300, 720 - a, .418301, '#dabdff', { ...bead(i, 0), ...(i > 1 ? { sq: -.0016 * a } : {}) })
      + drop(680, 650 - b, .418301, '#dabdff', { ...bead(i, .12), ...(i > 1 ? { sq: -.0016 * b } : {}) }));
  },
  // Layers settle on the stack; the stack breathes and a light runs down.
  BloodModels(i, l) {
    const lay = (a, from) => ({ y: from * (1 - P(i, a, a + .75)), o: P(i, a, a + .3, io) });
    const c = lay(0, 130), b = lay(.18, 130), t = lay(.36, -150), f = k => hold(l, .2 + k * .12, 1.5 + k * .12, 2.3 + k * .12, 3.6 + k * .12);
    return g(`translate(0 ${n(c.y + 26 * f(0))})`, line('M200 690L512 843L824 690', hex('#4da3ff', '#a6d1ff', W(l, 1.9, 2.9)), 86), c.o)
      + g(`translate(0 ${n(b.y)})`, line('M200 515L512 668L824 515', hex('#4da3ff', '#a6d1ff', W(l, 1.5, 2.5)), 86), b.o)
      + g(`translate(0 ${n(t.y - 44 * f(2))})`, `<path fill="${hex('#a6d1ff', '#ffffff', .8 * W(l, 1.1, 2.1))}" d="M512 170L840 330L512 490L184 330Z"/>`, t.o);
  },
  // Deck, towers, cables, and a drop that drips from the deck.
  BloodBridge(i, l) {
    const d = P(i, 0, .55, io), h = P(i, .3, .8), c = P(i, .66, 1.22, io), C = '#35c7c0';
    const sway = 16 * W(l, 1.55, 2.4) - 9 * W(l, 2.2, 3.1), fall = P(l, .5, 1.45, inn), born = P(l, 1.75, 3.2, io);
    let s = '';
    const hang = (k, p, dy, st = 0) => { // hung from the tip, so it swells out of the deck
      const S = .287582, tip = 840 - 558 * S; return drop(512, tip + 558 * S * k + dy, S, '#9ae3e0', { k, p, sq: -st });
    };
    if (l < 1.45 || i < INTRO) s += hang(P(i, .85, 1.55, io), P(i, .85, 1.5), 440 * fall + 14 * W(l, 0, .9) * (1 - fall), .1 * fall);
    if (l > 1.75) s += hang(born, P(l, 1.75, 3), 0);
    if (d > 0) s += line(`M${n(512 - 362 * d)} 690H${n(512 + 362 * d)}`, C, 80);
    if (h > 0) s += line(`M340 690V${n(690 - 390 * h)}M684 690V${n(690 - 390 * h)}`, C, 64);
    if (c >= 1) s += line(`M160 550Q280 520 340 300Q512 ${n(760 + sway * 2)} 684 300Q744 520 864 550`, C, 40);
    else s += line('M340 300Q280 520 160 550', C, 40, c) + line('M684 300Q744 520 864 550', C, 40, c) + line('M340 300Q426 530 512 530', C, 40, c) + line('M684 300Q598 530 512 530', C, 40, c);
    return s;
  },
  // The phone is drawn and turns on its side; the liquid stays level.
  BloodNative(i, l) {
    const t = hold(l, .4, 1.5, 2.4, 3.5), v = W(l, .4, 1.5) - W(l, 2.4, 3.5), p = P(i, 0, .9, io), a = P(i, .6, 1.4);
    const frame = p >= 1 ? '<rect x="280" y="150" width="464" height="724" rx="96" fill="none" stroke="#7ed957" stroke-width="76"/>'
      : line('M512 874H376A96 96 0 0 1 280 778V246A96 96 0 0 1 376 150H512', '#7ed957', 76, p) + line('M512 874H648A96 96 0 0 0 744 778V246A96 96 0 0 0 648 150H512', '#7ed957', 76, p);
    return g(`rotate(${n(-90 * t)} 512 512)`, frame)
      + drop(512 + 20 * v, mix(585, 556, t) - 90 * (1 - a), .418301, '#beecab', { k: P(i, .6, 1.1) * mix(1, .84, t), p: P(i, .7, 1.4, io), lean: 105 * v, sq: .05 * Math.abs(v) + .06 * W(i, 1, 1.55) });
  },
  // Two streams run in and one full wave travels through them.
  BloodFlow(i, l) {
    const K = T / 710, run = (y, c, a, d) => {
      const ph = T * P(l, d, 3.6 + d, io); let pts = '';
      const bez = (q, A, B, C, D) => (1 - q) ** 3 * A + 3 * q * (1 - q) ** 2 * B + 3 * q * q * (1 - q) * C + q ** 3 * D;
      for (const [X, Y] of [[[160, 340, 470, 560], [360, 230, 300, 370]], [[560, 650, 760, 870], [370, 440, 470, 360]]]) for (let k = 0; k <= 20; k++) {
        const q = k / 20, x = bez(q, ...X), yy = bez(q, ...Y), S = z => -72 * Math.sin(K * (x - 160) - z);
        pts += `${pts ? 'L' : 'M'}${n(x)} ${n(yy + y + S(ph) - S(0))}`;
      }
      return line(pts, c, 104, P(i, a, a + 1, io));
    };
    return run(0, '#5f8dff', 0, 0) + run(260, '#afc6ff', .3, .35);
  },
  // Blocks slide into the grid; each turns once in place while the drop floats.
  BloodStudio(i, l) {
    const box = (x, y, a, dx, dy, k) => {
      const p = P(i, a, a + .65), t = P(l, .3 + k * .4, 1.6 + k * .4, io), z = 1 - .24 * W(l, .3 + k * .4, 1.6 + k * .4);
      return g(`translate(${n(dx * (1 - p))} ${n(dy * (1 - p))}) ` + about(x + 150, y + 150, z, 90 * t), `<rect x="${x}" y="${y}" width="300" height="300" rx="48" fill="#f2cd78"/>`, P(i, a, a + .3, io));
    };
    return box(170, 560, 0, 0, 180, 0) + box(510, 560, .16, 180, 0, 2) + box(170, 220, .32, -180, 0, 1)
      + drop(678, 358 - 70 * (1 - P(i, .65, 1.4)) - 22 * W(l, .5, 3.5), .490196, '#f8e6bc', { ...bead(i, .65), lean: 30 * W(l, .6, 2) - 30 * W(l, 2, 3.4) });
  },
  // The bag rises, gets its handle and swings from it.
  BloodStore(i, l) {
    const r = P(i, 0, .7), e = hold(l, 0, .9, 1.6, 4), sw = z => 4.2 * Math.sin(T * (l - z) / 2) * Math.max(0, hold(l, 0, .9, 1.9, 4));
    const wide = 1 + .05 * W(i, .35, .95);
    return g(`rotate(${n(sw(0))} 512 205)`, line('M382 400V330C382 160 642 160 642 330V400', '#ffc49e', 64, P(i, .45, 1.1, io))
      + (r > 0 ? g(about(512, 872, (.7 + .3 * r) * wide, 0, Math.max(.001, r) / wide), '<path fill="#ff8a3d" d="M230 360H794L836 820Q840 872 788 872H236Q184 872 188 820Z"/>') : '')
      + drop(512, 650, .343137, BG, { ...bead(i, .8), rot: -sw(.18) * .9, lean: 16 * sw(.3) * e }));
  },
  // A machine inside the machine: the small window comes out, goes back in and returns.
  BloodVM(i, l) {
    const q = Math.max(1 - P(i, .75, 1.45, io), hold(l, .4, 1.5, 2.1, 3.3)), k = P(i, .5, .9), p = P(i, 0, .8, io);
    const rear = p >= 1 ? '<rect x="150" y="190" width="560" height="460" rx="64" fill="none" stroke="#a7b4c2" stroke-width="72"/>'
      : line('M150 420V254A64 64 0 0 1 214 190H646A64 64 0 0 1 710 254V420', '#a7b4c2', 72, p) + line('M710 420V586A64 64 0 0 1 646 650H214A64 64 0 0 1 150 586V420', '#a7b4c2', 72, p);
    const z = mix(1, .78, q) * k;
    return rear + (z > .01 ? g(`translate(${n(mix(630, 430, q))} ${n(mix(624, 420, q))}) scale(${z.toFixed(4)}) translate(-630 -624)`,
      `<rect x="386" y="414" width="488" height="420" rx="64" fill="#d3dae0" stroke="${BG}" stroke-width="44"/>` + drop(630, 645, .326797, BG, { ...bead(i, .8), lean: 70 * (W(l, .4, 1.5) - W(l, 2.1, 3.3)) })) : '');
  },
  // The letter is closed and sealed, flies off and the next one arrives.
  BloodMail(i, l) {
    const go = P(l, .55, 1.25, inn), come = P(l, 1.3, 2.6), x = l < 1.28 ? -34 * W(l, 0, 1.1) * (1 - go) + 1000 * go : -1000 * (1 - come);
    const lag = l < 1.28 ? -60 * go : -60 * (1 - come) * (come > 0), z = .7 + .3 * P(i, 0, .6), f = P(i, .4, .95, io);
    return g(`translate(${n(x)} 0)`, g(about(512, 512, z), '<rect x="140" y="260" width="744" height="504" rx="72" fill="#ff5fae"/>', P(i, 0, .3, io))
      + (f >= 1 ? line('M190 320L512 560L834 320', BG, 48) : line('M190 320L512 560', BG, 48, f) + line('M834 320L512 560', BG, 48, f))
      + drop(512 + lag, 650, .385621, '#ffafd6', { ...bead(i, .8), lean: lag * 2, sq: .07 * W(i, 1.1, 1.6) + .05 * W(l, 2.3, 3.3), more: `stroke="${BG}" stroke-width="80" paint-order="stroke"` }));
  },
  // The sheet rises, its corner folds over; now and then the corner opens and folds again.
  BloodOffice(i, l) {
    const r = P(i, 0, .7), f = P(i, .6, 1.2, io) * (1 - hold(l, .5, 1.4, 1.8, 2.8)), vx = mix(784, 600, f), vy = mix(150, 334, f);
    // Rounded tip of the folding corner; same radius as the logo.
    const ux = 784 - vx, uy = 334 - vy, a = Math.hypot(ux, uy) || 1, bx = 600 - vx, by = 150 - vy, b = Math.hypot(bx, by) || 1, R = Math.min(mix(60, 30, f), a * .3);
    const flap = Math.abs(f - .5) < .004 ? '' : `<path fill="${f < .5 ? hex('#6fd39a', '#4fb47d', f * 2) : hex('#8fdcb0', '#b7e9cc', f * 2 - 1)}" d="M600 150L784 334L${n(vx + ux / a * R)} ${n(vy + uy / a * R)}Q${n(vx)} ${n(vy)} ${n(vx + bx / b * R)} ${n(vy + by / b * R)}Z"/>` +
      (f < .5 ? `<path d="M603 153L781 331" stroke="#6fd39a" stroke-width="6" opacity="${n(1 - f * 2)}"/>` : ''); // closes the seam of the flat corner
    return g(`translate(0 ${n(170 * (1 - r))})`, '<path fill="#6fd39a" d="M240 210Q240 150 300 150H600L784 334V814Q784 874 724 874H300Q240 874 240 814Z"/>' + flap, P(i, 0, .35, io))
      + drop(512, 660, .408497, BG, { ...bead(i, .8), sq: .07 * W(i, 1.1, 1.6) + .05 * W(l, 2.3, 3.5) });
  }
};
let uid = 0;
// Whole picture as SVG text, clipped to the tile.
const svg = (name, i, l, id = 'x' + uid++) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><defs><clipPath id="${id}c"><rect width="1024" height="1024" rx="210"/></clipPath></defs><rect width="1024" height="1024" rx="210" fill="${BG}"/><g clip-path="url(#${id}c)">${L[name](i, l, id)}</g></svg>`;
// Seconds since start -> entrance, then the loop without end.
const at = (name, t, id) => t < INTRO ? svg(name, t, 0, id) : svg(name, INTRO, (t - INTRO) % LOOP, id);
root.BloodLogos = { names: Object.keys(L), svg, at, INTRO, LOOP };
})(typeof window === 'undefined' ? globalThis : window);

// Web part. Markup stays a plain picture that works without JavaScript:
//   <span data-blood-logo="BloodTheme"><img src="logo.svg" alt="BloodTheme"></span>
// The entrance plays once when the logo is first seen; the loop runs while the pointer
// or keyboard focus is on it (or on the link around it) and always finishes its round.
// At rest, with reduced motion and while the page is paused (data-calm on <html>, set by its pause button)
// only the picture is shown and nothing is drawn.
// data-bare: without the dark tile, for logos whose picture has none.
(function () {
  if (typeof document === 'undefined') return;
  const B = window.BloodLogos, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quiet = () => calm.matches || document.documentElement.hasAttribute('data-calm');
  let id = 0;
  const mount = host => {
    const name = host.dataset.bloodLogo, still = host.firstElementChild;
    if (host.bloodLogo || !still || !B.names.includes(name)) return;
    const me = 'bl' + id++, area = host.closest('a,button') || host;
    let frame = 0, t = 0, last = 0, over = false, film = null;
    host.bloodLogo = true;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    if (getComputedStyle(host).display === 'inline') host.style.display = 'inline-block';
    const rest = () => { cancelAnimationFrame(frame); frame = 0; film?.remove(); film = null; still.style.opacity = ''; };
    const draw = () => {
      let s = t < B.INTRO ? B.svg(name, t, 0, me) : B.svg(name, B.INTRO, (t - B.INTRO) % B.LOOP, me);
      if ('bare' in host.dataset) s = s.replace(/<rect width="1024"[^>]*fill="#1c1517"\/>/, '');
      film.innerHTML = s;
    };
    const tick = now => {
      if (quiet()) return rest();
      const was = Math.floor((t - B.INTRO) / B.LOOP);
      t += Math.min(.05, Math.max(0, now - last) / 1000); last = now;
      if (!over && t >= B.INTRO && Math.floor((t - B.INTRO) / B.LOOP) !== was) return rest();
      draw(); frame = requestAnimationFrame(tick);
    };
    const play = from => {
      if (frame || quiet()) return;
      t = from; last = performance.now();
      const a = still.getBoundingClientRect(), h = host.getBoundingClientRect(); // also works for inline SVG
      film = document.createElement('span'); film.setAttribute('aria-hidden', 'true');
      film.style.cssText = `position:absolute;pointer-events:none;left:${a.left - h.left - host.clientLeft}px;top:${a.top - h.top - host.clientTop}px;width:${a.width}px;height:${a.height}px`;
      host.append(film); draw(); still.style.opacity = '0'; frame = requestAnimationFrame(tick);
    };
    const on = () => { over = true; play(B.INTRO); }, off = () => { over = false; };
    area.addEventListener('pointerenter', e => e.pointerType === 'mouse' && on());
    area.addEventListener('pointerleave', off);
    area.addEventListener('focusin', () => area.matches(':focus-visible') && on());
    area.addEventListener('focusout', off);
    calm.addEventListener('change', () => calm.matches && rest());
    const seen = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { seen.disconnect(); play(0); } }, { threshold: .4 });
    seen.observe(host);
  };
  B.mount = (root = document) => root.querySelectorAll('[data-blood-logo]').forEach(mount);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => B.mount()); else B.mount();
})();
