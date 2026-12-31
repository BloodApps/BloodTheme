// Switches theme, mode and language. The themes are read from themes.css, so a new one
// shows up here by itself.
"use strict";
const root = document.documentElement;
const COLOURS = ["bg", "side", "panel", "raised", "line", "text", "quiet", "accent", "accent-text", "ok", "warn", "bad"];

function themeIds() {
  const ids = [];
  for (const sheet of document.styleSheets) {
    for (const rule of sheet.cssRules) {
      const found = /\[data-theme="([a-z0-9-]+)"\]/.exec(rule.selectorText || "");
      if (found && !ids.includes(found[1])) ids.push(found[1]);
    }
  }
  return ids;
}

// The name a person reads: the id with a capital, and "X-ray" as the package writes it.
const themeName = (id) => (id === "xray" ? "X-ray" : id[0].toUpperCase() + id.slice(1));

function swatches() {
  const style = getComputedStyle(root);
  const list = document.getElementById("swatches");
  list.replaceChildren(...COLOURS.map((name) => {
    const value = style.getPropertyValue("--" + name).trim();
    const item = document.createElement("li");
    const box = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const fill = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    fill.setAttribute("width", "100%");
    fill.setAttribute("height", "100%");
    fill.setAttribute("fill", value);
    box.append(fill);
    const label = document.createElement("span");
    label.textContent = `${name} ${value}`;
    item.append(box, label);
    return item;
  }));
}

function press(buttons, chosen) {
  for (const button of buttons) button.setAttribute("aria-pressed", String(button === chosen));
}

// The address keeps the choice (#theme-mode), so that a look can be shared.
function show(theme, mode) {
  root.dataset.theme = theme;
  root.dataset.mode = mode;
  press(document.querySelectorAll("[data-theme-set]"), document.querySelector(`[data-theme-set="${theme}"]`));
  press(document.querySelectorAll("[data-mode-set]"), document.querySelector(`[data-mode-set="${mode}"]`));
  history.replaceState(null, "", `#${theme}-${mode}`);
  swatches();
  document.getElementById("code").textContent = `theme.find("${theme}").${mode}.accent`;
}

function language(lang) {
  root.lang = lang;
  for (const element of document.querySelectorAll("[data-de]")) {
    element.dataset.en ??= element.textContent;
    element.textContent = element.dataset[lang];
  }
  for (const element of document.querySelectorAll("[data-de-placeholder]")) {
    element.dataset.enPlaceholder ??= element.placeholder;
    element.placeholder = lang === "de" ? element.dataset.dePlaceholder : element.dataset.enPlaceholder;
  }
  const play = document.getElementById("play");
  const playing = play.getAttribute("aria-label") === play.dataset.pause;
  play.dataset.play = lang === "de" ? "Abspielen" : "Play";
  play.setAttribute("aria-label", playing ? play.dataset.pause : play.dataset.play);
  press(document.querySelectorAll("[data-lang]"), document.querySelector(`[data-lang="${lang}"]`));
}

// The music player of the controls, drawn as controls/track.blood draws it: each theme has its own progress.
const PROGRESS = { vein: "calm", arterial: "pulsing", plasma: "thick", oxygen: "thin", monitor: "ecg", xray: "marked", rescue: "stripes" };
// How far the wave swings and how fast, how far a heartbeat pushes it and how far it bulges.
const WAVES = { calm: [1.8, 1.6, 0, 0], pulsing: [1.2, 2.4, 5, 0], thick: [0.8, 0.7, 0, 6], thin: [1.2, 3.4, 0, 0] };
// The corners of one beat of the heart line, as parts of it.
const BEAT = [0, 0.14, 0.2, 0.26, 0.34, 0.36, 0.38, 0.4, 0.42, 0.44, 0.47, 0.56, 0.66, 0.76];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

const bump = (x, middle, wide, high) => high * Math.exp(-(((x - middle) / wide) ** 2));
// Two short knocks each second, like a heart.
const knock = (t) => bump(t - Math.floor(t), 0.12, 0.05, 1) + bump(t - Math.floor(t), 0.34, 0.06, 0.6);
const ecg = (s) => bump(s, 0.2, 0.03, 0.14) - bump(s, 0.36, 0.012, 0.16) + bump(s, 0.4, 0.014, 1) - bump(s, 0.44, 0.014, 0.3) + bump(s, 0.66, 0.05, 0.24);

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, part) => `rgb(${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * part))})`;
const light = (hex) => rgb(hex).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);

function liquid(c, x, high, turn, [swing, , , bulge], colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(0, 0);
  for (let i = 0; i <= 12; i++) {
    const y = i / 12;
    const ripple = Math.sin(y * 4.4 + turn) + 0.5 * Math.sin(y * 8.3 - turn * 1.4);
    c.lineTo(Math.max(x + swing * ripple + bulge * (Math.sin(Math.PI * y) - 0.5), 0), high * y);
  }
  c.lineTo(0, high);
  c.fill();
}

function line(c, points, colour, width) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.stroke();
}

function progress(c, kind, colour, x, wide, high, t) {
  const rect = (from, top, width, height, fill) => { c.fillStyle = fill; c.fillRect(from, top, width, height); };
  const end = () => rect(Math.max(x - 2, 0), 0, 2, high, colour("accent-text"));
  if (kind === "ecg") {
    const step = Math.max(8, wide / 80);
    for (let at = step; at < wide; at += step) line(c, [[at, 0], [at, high]], colour("line"), 1);
    line(c, [[0, high / 2], [wide, high / 2]], colour("line"), 1);
    if (x <= 0) return;
    const period = Math.max(90, wide / 10);
    const height = (part) => high * 0.72 - ecg(part) * high * 0.62;
    const points = [[0, height(0)]];
    for (let i = 1; ; i++) {
      const part = BEAT[i % BEAT.length];
      const at = (Math.floor(i / BEAT.length) + part) * period;
      if (at >= x) {
        const [lx, ly] = points[points.length - 1];
        points.push([x, ly + ((height(part) - ly) * (x - lx)) / (at - lx)]);
        break;
      }
      points.push([at, height(part)]);
    }
    line(c, points, colour("accent-text"), 1.5);
    c.fillStyle = colour("accent-text");
    c.beginPath();
    c.arc(...points[points.length - 1], 2 + knock(t), 0, Math.PI * 2);
    c.fill();
    return;
  }
  if (x <= 0) return;
  if (kind === "marked") {
    rect(0, 0, x, high, colour("accent"));
    for (let i = 1; i < 10; i++) if ((wide * i) / 10 < x) rect((wide * i) / 10 - 1, high * 0.55, 2, high * 0.45, colour("bg"));
    end();
  } else if (kind === "stripes") {
    rect(0, 0, x, high, colour("accent"));
    const apart = Math.max(20, wide / 50);
    c.save();
    c.beginPath();
    c.rect(0, 0, x, high);
    c.clip();
    // Lighter stripes on a dark accent, dark ones on a light accent.
    c.fillStyle = 1.05 / (light(colour("accent")) + 0.05) >= 3 ? mix(colour("accent"), "#ffffff", 0.25) : colour("on-accent");
    for (let from = ((t * 22) % apart) - apart; from < x + high; from += apart) {
      c.beginPath();
      for (const [px, py] of [[from, high], [from + apart / 2, high], [from + apart / 2 + high, 0], [from + high, 0]]) c.lineTo(px, py);
      c.fill();
    }
    c.restore();
    end();
  } else {
    const wave = still ? [0, 0, 0, 0] : WAVES[kind];
    const push = wave[2] * knock(t * 1.1);
    if (!still) liquid(c, x + push + 4, high, t * wave[1] + 2.2, wave, mix(colour("accent"), colour("panel"), 0.5));
    liquid(c, x + push, high, t * wave[1], wave, colour("accent"));
  }
}

function player() {
  const canvas = document.getElementById("fill");
  const seek = document.getElementById("seek");
  const button = document.getElementById("play");
  const context = canvas.getContext("2d");
  let at = Number(seek.value);
  let playing = !still;
  let last = performance.now();
  const name = () => button.setAttribute("aria-label", playing ? button.dataset.pause : button.dataset.play);
  button.addEventListener("click", () => { playing = !playing; name(); });
  seek.addEventListener("input", () => { at = Number(seek.value); });
  name();
  const frame = (now) => {
    if (playing) at = (at + (now - last) / 1000) % Number(seek.max);
    last = now;
    seek.value = String(Math.floor(at));
    const clock = `${Math.floor(at / 60)}:${String(Math.floor(at % 60)).padStart(2, "0")}`;
    document.getElementById("at").textContent = clock;
    seek.setAttribute("aria-valuetext", clock);
    const ratio = devicePixelRatio || 1;
    const wide = canvas.clientWidth;
    const high = canvas.clientHeight;
    if (canvas.width !== Math.round(wide * ratio) || canvas.height !== Math.round(high * ratio)) {
      canvas.width = Math.round(wide * ratio);
      canvas.height = Math.round(high * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, wide, high);
    const style = getComputedStyle(root);
    const colour = (key) => style.getPropertyValue("--" + key).trim();
    progress(context, PROGRESS[root.dataset.theme] || "calm", colour, (wide * at) / Number(seek.max), wide, high, at);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

const ids = themeIds();
document.getElementById("themes").replaceChildren(...ids.map((id) => {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.themeSet = id;
  button.textContent = themeName(id);
  return button;
}));

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.themeSet) show(button.dataset.themeSet, root.dataset.mode);
  if (button.dataset.modeSet) show(root.dataset.theme, button.dataset.modeSet);
  if (button.dataset.lang) language(button.dataset.lang);
});

const [wanted, mode] = location.hash.slice(1).split("-");
const dark = matchMedia("(prefers-color-scheme: dark)").matches;
show(ids.includes(wanted) ? wanted : ids[0], mode === "light" || mode === "dark" ? mode : dark ? "dark" : "light");
if (navigator.language.startsWith("de")) language("de");
player();
