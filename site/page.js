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

// The address keeps the choice (#theme-mode), so that a look can be shared. The state belongs to blood.js.
function show(theme, mode) {
  root.dataset.theme = theme;
  root.dataset.mode = mode;
  press(document.querySelectorAll("[data-theme-set]"), document.querySelector(`[data-theme-set="${theme}"]`));
  press(document.querySelectorAll("[data-mode-set]"), document.querySelector(`[data-mode-set="${mode}"]`));
  history.replaceState(history.state, "", `#${theme}-${mode}`);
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
  for (const element of document.querySelectorAll("[data-de-label]")) {
    element.dataset.enLabel ??= element.getAttribute("aria-label");
    element.setAttribute("aria-label", lang === "de" ? element.dataset.deLabel : element.dataset.enLabel);
  }
  const play = document.getElementById("play");
  const playing = play.getAttribute("aria-label") === play.dataset.pause;
  play.dataset.play = lang === "de" ? "Abspielen" : "Play";
  play.setAttribute("aria-label", playing ? play.dataset.pause : play.dataset.play);
  press(document.querySelectorAll("[data-lang]"), document.querySelector(`[data-lang="${lang}"]`));
  changes();
  tuning();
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

// The controls on the page. A block with data-state shows only the parts whose data-in names its state,
// and data-go moves it on; data-auto="busy:done" goes on by itself, as the app would when its work ends.
const say = (en, de) => (root.lang === "de" ? de : en);
const all = (selector, within = document) => [...within.querySelectorAll(selector)];

// The first button of the block that moves it on and can be seen takes the keyboard.
const refocus = (block) => all("[data-go]", block).find((b) => b.offsetParent && !b.disabled)?.focus();

function state(block, now) {
  const focused = block.contains(document.activeElement) ? document.activeElement : null;
  block.dataset.state = now;
  for (const part of all("[data-in]", block)) {
    if (part.parentElement.closest("[data-state]") === block) part.classList.toggle("off", !part.dataset.in.split(" ").includes(now));
  }
  // The button with the keyboard may be gone now: keep it in the same block.
  if (focused && !focused.offsetParent) refocus(block);
  clearTimeout(block.timer);
  const [from, to] = (block.dataset.auto || ":").split(":");
  if (from === now) block.timer = setTimeout(() => state(block, to), 1400);
}

// The one light of a list: under the mouse or the keyboard, else under the marked line.
function glide(list, line) {
  const light = list.querySelector(".light");
  const at = line || list.querySelector("[data-line][aria-current]:not([hidden])");
  light.style.opacity = at && at.offsetParent ? "1" : "0";
  if (!at) return;
  light.style.height = `${at.offsetHeight}px`;
  light.style.transform = `translateY(${at.getBoundingClientRect().top - list.getBoundingClientRect().top}px)`;
}

function changes() {
  const taken = all('.drow[role="switch"][aria-checked="true"]').length;
  const apply = document.getElementById("apply");
  const noun = say(taken === 1 ? "change" : "changes", taken === 1 ? "Änderung" : "Änderungen");
  apply.textContent = say(`Apply ${taken} ${noun}`, `${taken} ${noun} übernehmen`);
  apply.disabled = taken === 0;
  document.getElementById("applied").textContent = say(`${taken} ${noun} applied`, `${taken} ${noun} übernommen`);
  const count = (kind) => all(`.drow.${kind}[aria-checked="true"]`).length;
  document.getElementById("summary").textContent = say(
    `${count("added")} added · ${count("removed")} removed · ${count("changed")} changed`,
    `${count("added")} neu · ${count("removed")} entfernt · ${count("changed")} geändert`);
}

function tuning() {
  const card = document.getElementById("tune");
  let edited = false;
  for (const field of all(".scrub", card)) {
    const changed = field.getAttribute("aria-valuenow") !== field.dataset.start;
    field.classList.toggle("changed", changed);
    edited ||= changed;
  }
  edited ||= card.querySelector(".segmented button").getAttribute("aria-pressed") !== "true";
  const mark = document.getElementById("tunemark");
  mark.textContent = edited ? say("✓ Edited", "✓ Geändert") : say("Adjust", "Anpassen");
  mark.classList.toggle("edited", edited);
}

function setValue(field, value) {
  const next = Math.min(Math.max(value, 0), Number(field.getAttribute("aria-valuemax")));
  field.setAttribute("aria-valuenow", String(next));
  field.querySelector("b").textContent = String(next);
  tuning();
}

// A knob as controls/knob.blood behaves: 200 points of travel cross the range, Shift is ten times finer.
function turn(knob, value) {
  const min = Number(knob.getAttribute("aria-valuemin"));
  const max = Number(knob.getAttribute("aria-valuemax"));
  const next = Math.min(Math.max(value, min), max);
  const text = `${Math.round(next)}${knob.dataset.unit}`;
  knob.setAttribute("aria-valuenow", String(next));
  knob.setAttribute("aria-valuetext", text);
  knob.parentElement.querySelector("b").textContent = text;
  const angle = ((next - min) / (max - min) * 2 - 1) * 135;
  knob.querySelector("line").setAttribute("transform", `rotate(${angle} 17 17)`);
}

function knobs() {
  for (const knob of all(".knob")) {
    const now = () => Number(knob.getAttribute("aria-valuenow"));
    const min = Number(knob.getAttribute("aria-valuemin"));
    const max = Number(knob.getAttribute("aria-valuemax"));
    const step = (fine) => (max - min) / (fine ? 1000 : 100);
    let last = null;
    knob.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      knob.setPointerCapture(event.pointerId);
      last = [event.clientX, event.clientY];
    });
    knob.addEventListener("pointermove", (event) => {
      if (!knob.hasPointerCapture(event.pointerId) || !last) return;
      const moved = event.clientX - last[0] + last[1] - event.clientY;
      last = [event.clientX, event.clientY];
      turn(knob, now() + (moved / (event.shiftKey ? 2000 : 200)) * (max - min));
    });
    knob.addEventListener("dblclick", () => turn(knob, Number(knob.dataset.start)));
    knob.addEventListener("wheel", (event) => {
      event.preventDefault();
      const roll = event.deltaY || event.deltaX;
      // A touchpad sends many small moves, which add up.
      const part = event.deltaMode === 0 ? Math.min(Math.abs(roll) / 24, 1) : 1;
      if (roll) turn(knob, now() - Math.sign(roll) * part * step(event.shiftKey));
    }, { passive: false });
    knob.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const by = step(event.shiftKey);
      const to = { ArrowUp: now() + by, ArrowRight: now() + by, ArrowDown: now() - by, ArrowLeft: now() - by,
        PageUp: now() + by * 10, PageDown: now() - by * 10, Home: min, End: max }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      turn(knob, to);
    });
    turn(knob, now());
  }
}

function searching() {
  const input = document.getElementById("q");
  const card = input.closest(".search");
  const wanted = input.value.trim().toLowerCase();
  let first = null;
  for (const line of all("[data-result]", card)) {
    line.hidden = !line.textContent.toLowerCase().includes(wanted);
    line.removeAttribute("aria-current");
    if (!line.hidden) first ||= line;
  }
  first?.setAttribute("aria-current", "true");
  for (const group of all(".group", card)) group.hidden = !group.querySelector("[data-result]:not([hidden])");
  card.querySelector(".results").hidden = !first;
  card.querySelector(".empty").hidden = Boolean(first);
  document.getElementById("qclear").hidden = !input.value;
  glide(card.querySelector(".results"));
}

function selectedRecords() {
  const boxes = all("[data-record]");
  const on = boxes.filter((box) => box.getAttribute("aria-checked") === "true").length;
  document.getElementById("all").setAttribute("aria-checked", on === 0 ? "false" : on === boxes.length ? "true" : "mixed");
}

const flip = (button) => button.setAttribute("aria-checked", String(button.getAttribute("aria-checked") !== "true"));

function controls() {
  for (const block of all("[data-state]")) state(block, block.dataset.state);
  for (const list of all(".glide")) {
    const over = (event) => { const line = event.target.closest("[data-line]"); if (line) glide(list, line); };
    list.addEventListener("pointerover", over);
    list.addEventListener("focusin", over);
    list.addEventListener("pointerleave", () => glide(list));
    new ResizeObserver(() => glide(list)).observe(list);
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("main button");
    if (!button) return;
    if (button.matches('.switch, .tick, [data-record], .drow[role="switch"]')) flip(button);
    if (button.matches(".segmented button, .tabs button, .tiles button")) press(button.parentElement.querySelectorAll("button"), button);
    if (button.matches(".step")) press(all(".step", button.parentElement), button);
    if (button.matches(".tick")) {
      const card = button.closest("[data-state]");
      card.querySelector("[data-needs-tick]").disabled = !card.querySelector('.tick[aria-checked="true"]');
    }
    if (button.id === "all") {
      const on = String(button.getAttribute("aria-checked") !== "true");
      for (const box of [button, ...all("[data-record]")]) box.setAttribute("aria-checked", on);
    }
    if (button.matches("[data-record]")) selectedRecords();
    if (button.matches("[data-reset]")) for (const row of all('.drow[role="switch"]')) row.setAttribute("aria-checked", "true");
    if (button.matches('.drow[role="switch"], [data-reset]')) changes();
    if (button.dataset.filter) {
      for (const chip of all("[data-filter]")) chip.setAttribute("aria-checked", String(chip === button));
      for (const row of all("[data-s]")) row.hidden = button.dataset.filter !== "all" && row.dataset.s !== button.dataset.filter;
    }
    if (button.matches("[data-nav]")) {
      for (const line of all("[data-nav]")) line.toggleAttribute("aria-current", line === button);
    }
    if (button.matches("[data-result]")) {
      for (const line of all("[data-result]")) line.toggleAttribute("aria-current", line === button);
    }
    if (button.matches("[data-navfold]")) {
      const folded = button.closest(".nav").classList.toggle("folded");
      button.setAttribute("aria-expanded", String(!folded));
    }
    if (button.matches("[data-remove]")) button.parentElement.hidden = true;
    if (button.matches("[data-more]")) {
      const extra = button.parentElement.querySelector(".extra");
      extra.hidden = !extra.hidden;
      button.setAttribute("aria-expanded", String(!extra.hidden));
    }
    if (button.id === "qclear") { document.getElementById("q").value = ""; searching(); document.getElementById("q").focus(); }
    if (button.dataset.page) {
      const card = document.getElementById("insights");
      const count = all(".insight", card).length;
      const next = (Number(card.dataset.state) + Number(button.dataset.page) + count) % count;
      state(card, String(next));
      document.getElementById("place").textContent = `${next + 1} / ${count}`;
    }
    if (button.dataset.step) {
      const field = button.parentElement.querySelector(".scrub");
      setValue(field, Number(field.getAttribute("aria-valuenow")) + Number(button.dataset.step));
    }
    if (button.id === "treset") {
      for (const field of all("#tune .scrub")) setValue(field, Number(field.dataset.start));
      press(all("#tune .segmented button"), document.querySelector("#tune .segmented button"));
    }
    if (button.closest("#tune")) tuning();
    if (button.dataset.go) {
      const block = button.closest("[data-state]");
      state(block, button.dataset.go);
      // Where the browser gave the button no focus of its own, a key press still keeps it in the block.
      if (!button.offsetParent && event.detail === 0 && !block.contains(document.activeElement)) refocus(block);
    }
  });

  for (const field of all(".scrub")) {
    const drag = (event) => {
      if (!field.hasPointerCapture(event.pointerId)) return;
      const box = field.getBoundingClientRect();
      setValue(field, Math.round(((event.clientX - box.left) / box.width) * Number(field.getAttribute("aria-valuemax"))));
    };
    field.addEventListener("pointerdown", (event) => field.setPointerCapture(event.pointerId));
    field.addEventListener("pointermove", drag);
    field.addEventListener("keydown", (event) => {
      const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
      if (!by) return;
      event.preventDefault();
      setValue(field, Number(field.getAttribute("aria-valuenow")) + by);
    });
  }
  document.getElementById("q").addEventListener("input", searching);
  const prompt = document.getElementById("prompt");
  prompt.addEventListener("input", () => { document.getElementById("send").disabled = !prompt.value.trim(); });
  changes();
  tuning();
}

// The waveform of controls.waveform. The sound is made up here, and what is chosen is kept by the
// page, as an app does it: the control only draws and says what is wanted.
function waveformDemo() {
  const box = document.getElementById("wf");
  const canvas = box.querySelector("canvas");
  const LENGTH = 16000;
  const STEP = LENGTH / 100;
  const EDGE = 12;
  const WORDS = {
    en: { waveform: "Waveform", start: "Selection start", end: "Selection end", mark: "Cut mark", fadeIn: "Fade in", fadeOut: "Fade out", cursor: "Cursor", selected: "selected", to: "to", decimal: "." },
    de: { waveform: "Wellenform", start: "Anfang der Auswahl", end: "Ende der Auswahl", mark: "Schnittmarke", fadeIn: "Einblenden", fadeOut: "Ausblenden", cursor: "Position", selected: "ausgewählt", to: "bis", decimal: "," },
  };
  // A hit on every second and a softer one between them, over a quiet bed.
  const sound = Array.from({ length: 1600 }, (_, i) => {
    const t = i / 100;
    const hit = Math.exp(-(t % 1) * 5) * 0.8 + Math.exp(-((t + 0.5) % 1) * 9) * 0.4;
    return Math.min(1, (0.12 + hit * (0.75 + 0.25 * Math.sin(t * 0.9))) * (0.55 + 0.45 * Math.abs(Math.sin(i * 12.9898))));
  });
  const take = { cursor: 3000, selection: [3000, 6500], marks: [2000, 8000, 12000], fadeIn: 1200, fadeOut: 2400 };

  const within = (v, low, high) => Math.round(Math.min(Math.max(v, low), high));
  const words = () => WORDS[root.lang === "de" ? "de" : "en"];
  const time = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}${words().decimal}${String(ms % 1000).padStart(3, "0")}`;
  const across = () => box.clientWidth - 2 * EDGE;
  const x = (ms) => EDGE + (ms / LENGTH) * across();
  const at = (event) => within(((event.clientX - box.getBoundingClientRect().left - EDGE) / across()) * LENGTH, 0, LENGTH);

  const point = (ms) => { take.cursor = within(ms, 0, LENGTH); take.selection = null; };
  const select = (a, b) => { take.selection = a === b ? null : [Math.min(a, b), Math.max(a, b)]; take.cursor = Math.min(a, b); };
  const add = (ms) => { if (!take.marks.includes(ms)) take.marks = [...take.marks, ms].sort((a, b) => a - b); };

  const part = (name, before = null) => {
    const element = document.createElement("div");
    element.className = name;
    element.tabIndex = 0;
    element.setAttribute("role", "slider");
    element.setAttribute("aria-valuemin", "0");
    box.insertBefore(element, before);
    return element;
  };
  // A press that does not travel is no drag, as in the control. `drag` is told how far the pointer has
  // gone, and 0 once it is back where it started.
  const hold = (element, drag, press = () => {}, tap = null) => {
    let from = null;
    let moved = false;
    const gone = (event) => (Math.abs(event.clientX - from) < 3 ? 0 : event.clientX - from);
    element.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      element.setPointerCapture(event.pointerId);
      from = event.clientX;
      moved = false;
      press();
    });
    element.addEventListener("pointermove", (event) => {
      if (from === null || (!moved && !gone(event))) return;
      moved = true;
      drag(event, from, gone(event));
      render();
    });
    element.addEventListener("pointerup", (event) => {
      if (from !== null && tap && !gone(event)) { tap(at({ clientX: from })); render(); }
      from = null;
    });
    element.addEventListener("pointercancel", () => { from = null; });
  };
  // A handle goes as far as the pointer has gone, and back to where it was taken.
  const handle = (element, value, to, turn = 1) => {
    let taken = 0;
    hold(element, (event, from, way) => to(taken + turn * Math.round((way / across()) * LENGTH)), () => { taken = value(); });
  };
  // The part that takes the mouse. Two handles closer than one is wide split at the middle between them.
  const zone = (element, here, near, after) => {
    let from = here - EDGE;
    let to = here + EDGE;
    if (near !== null && Math.abs(near - here) < 2 * EDGE) {
      const middle = (here + near) / 2;
      from = after ? middle - 2 * EDGE : middle;
      to = from + 2 * EDGE;
    }
    from = Math.max(from, 0);
    to = Math.min(to, box.clientWidth);
    element.style.left = `${(from + to) / 2}px`;
    element.style.width = `${to - from}px`;
    element.style.setProperty("--off", `${here - (from + to) / 2}px`);
  };
  const keys = (element, press) => element.addEventListener("keydown", (event) => {
    const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key] || 0;
    if (press(event, way, STEP * (event.shiftKey ? 10 : 1)) === false) return;
    event.preventDefault();
    render();
  });

  const wave = part("wfwave");
  hold(wave, (event, from) => select(at({ clientX: from }), at(event)), undefined, point);
  wave.addEventListener("dblclick", (event) => { add(at(event)); render(); });
  keys(wave, (event, way) => {
    const from = take.cursor;
    if (way && event.shiftKey) {
      const [a, b] = take.selection || [from, from];
      if (way < 0) select(within(a - STEP, 0, LENGTH), b); else select(a, within(b + STEP, 0, LENGTH));
    } else if (way) point(from + way * STEP);
    else if (event.key === "Home") point(0);
    else if (event.key === "End") point(LENGTH);
    else if (event.key === "Escape" && take.selection) point(from);
    else if (event.key === "Enter") add(from);
    else return false;
  });

  const edges = [0, 1].map((side) => {
    const element = part("wfedge");
    const to = (ms) => {
      const [a, b] = take.selection;
      select(side ? a : within(ms, 0, b - 1), side ? within(ms, a + 1, LENGTH) : b);
    };
    handle(element, () => take.selection[side], to);
    keys(element, (event, way, by) => { if (!way) return false; to(take.selection[side] + way * by); });
    return element;
  });

  const marks = [];
  const mark = () => {
    const index = marks.length;
    const element = part("wfmark", edges[0]);
    element.append(document.createElement("b"));
    const move = (ms) => { take.marks[index] = within(ms, 0, LENGTH); };
    const remove = () => { take.marks.splice(index, 1); wave.focus(); };
    handle(element, () => take.marks[index], move);
    element.addEventListener("dblclick", () => { remove(); render(); });
    keys(element, (event, way, by) => {
      if (way) move(take.marks[index] + way * by);
      else if (event.key === "Enter") point(take.marks[index]);
      else if (event.key === "Delete" || event.key === "Backspace") remove();
      else return false;
    });
    marks.push(element);
  };

  // The fade in ends where it says, the fade out starts there.
  const fades = ["fadeIn", "fadeOut"].map((key) => {
    const element = part("wffade");
    const most = () => LENGTH - take[key === "fadeIn" ? "fadeOut" : "fadeIn"];
    const turn = key === "fadeIn" ? 1 : -1;
    const to = (long) => { take[key] = within(long, 0, most()); };
    handle(element, () => take[key], to, turn);
    keys(element, (event, way, by) => {
      if (way) to(take[key] + turn * way * by);
      else if (event.key === "Home") to(0);
      else if (event.key === "End") to(most());
      else return false;
    });
    return { element, key, most };
  });

  const slider = (element, name, ms, most, place, text = time(ms)) => {
    element.setAttribute("aria-label", name);
    element.setAttribute("aria-valuemax", String(most));
    element.setAttribute("aria-valuenow", String(ms));
    element.setAttribute("aria-valuetext", text);
    if (place !== null) element.style.left = `${place}px`;
  };

  const draw = () => {
    const ratio = devicePixelRatio || 1;
    const wide = box.clientWidth;
    const high = box.clientHeight;
    canvas.width = Math.round(wide * ratio);
    canvas.height = Math.round(high * ratio);
    const c = canvas.getContext("2d");
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    const style = getComputedStyle(root);
    const colour = (key) => style.getPropertyValue("--" + key).trim();
    const top = 18;
    const middle = (top + high - 2) / 2;
    const room = high - 2 - top;
    const rect = (from, y, width, height, fill) => { c.fillStyle = fill; c.fillRect(from, y, width, height); };
    const count = Math.max(1, Math.floor(across() / 6));
    c.lineCap = "round";
    for (let i = 0; i < count; i++) {
      const from = Math.floor((i * sound.length) / count);
      const level = Math.max(...sound.slice(from, Math.max(from + 1, Math.floor(((i + 1) * sound.length) / count))));
      const long = Math.max(level * room - 4, 0.5);
      const mid = EDGE + ((i + 0.5) * across()) / count;
      line(c, [[mid, middle - long / 2], [mid, middle + long / 2]], colour("accent-text"), 4);
    }
    // What a fade takes away is dimmed, outside of its shape.
    const crest = 25;
    const foot = 2 * middle - crest;
    for (const [end, long, full] of [[0, take.fadeIn, take.fadeIn], [LENGTH, take.fadeOut, LENGTH - take.fadeOut]]) {
      if (!long) continue;
      // Taken out of what is drawn, so that no box of another shade stands on the card.
      c.globalCompositeOperation = "destination-out";
      c.fillStyle = "rgb(0 0 0 / 0.7)";
      for (const [near, far] of [[0, crest], [high, foot]]) {
        c.beginPath();
        for (const point of [[x(end), near], [x(full), near], [x(full), far], [x(end), middle]]) c.lineTo(...point);
        c.fill();
      }
      c.globalCompositeOperation = "source-over";
      line(c, [[x(full), crest], [x(end), middle], [x(full), foot]], colour("quiet"), 1.5);
    }
    // The selection's ground goes behind everything, so that a fade dims towards it and leaves it whole.
    if (take.selection) {
      const [a, b] = take.selection;
      c.globalCompositeOperation = "destination-over";
      rect(x(a), 0, x(b) - x(a), high, mix(colour("panel"), colour("accent-text"), 0.14));
      c.globalCompositeOperation = "source-over";
    }
    rect(x(take.cursor) - 0.75, 16, 1.5, high - 16, colour("text"));
    for (const ms of take.marks) rect(x(ms) - 1, 1, 2, high - 1, colour("text"));
    for (const ms of take.selection || []) rect(x(ms) - 1, 16, 2, high - 16, colour("accent-text"));
  };

  function render() {
    const w = words();
    const picked = take.selection ? `${w.selected} ${time(take.selection[0])} ${w.to} ${time(take.selection[1])}` : "";
    box.setAttribute("aria-label", w.waveform);
    slider(wave, w.waveform, take.cursor, LENGTH, null, [time(take.cursor), picked].filter(Boolean).join(", "));
    while (marks.length < take.marks.length) mark();
    marks.forEach((element, i) => {
      element.hidden = i >= take.marks.length;
      if (element.hidden) return;
      element.firstChild.textContent = String(i + 1);
      element.classList.toggle("on", take.selection?.[0] === take.marks[i]);
      slider(element, `${w.mark} ${i + 1}`, take.marks[i], LENGTH, x(take.marks[i]));
    });
    edges.forEach((element, side) => {
      element.hidden = !take.selection;
      if (!take.selection) return;
      slider(element, side ? w.end : w.start, take.selection[side], LENGTH, null);
      zone(element, x(take.selection[side]), x(take.selection[1 - side]), !side);
    });
    const spots = [x(take.fadeIn), x(LENGTH - take.fadeOut)];
    const both = take.fadeIn < LENGTH && take.fadeOut < LENGTH;
    fades.forEach(({ element, key, most }, side) => {
      slider(element, w[key], take[key], most(), null);
      zone(element, spots[side], both ? spots[1 - side] : null, !side);
      // A handle that cannot move lies under the other one, which then is on the same spot.
      element.style.zIndex = most() ? "3" : "2";
    });
    document.getElementById("wfsay").textContent = picked ? picked[0].toUpperCase() + picked.slice(1) : `${w.cursor} ${time(take.cursor)}`;
    draw();
  }

  new ResizeObserver(render).observe(box);
  new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-mode", "lang"] });
}
waveformDemo();

// The piano roll of controls.piano_roll. The notes are made up here and kept by the page, as an app does it.
function pianoDemo() {
  const grid = document.querySelector("#roll canvas");
  const strip = document.querySelector("#rollstrip canvas");
  const NAMES = ["C3", "B2", "A2", "G2", "F2", "E2", "D2", "C2", "B1", "A1", "G1", "F1", "E1", "D1", "C1", "B0"];
  const KEYS = 52;
  const ROW = 24;
  const STEPS = 16;
  const GRIP = 8;
  const WORDS = {
    en: { roll: "Piano roll", strength: "Strength", empty: "empty", selected: "selected", length: "length" },
    de: { roll: "Notenraster", strength: "Anschlagstärke", empty: "leer", selected: "ausgewählt", length: "Länge" },
  };
  const notes = [[0, 2, 9, 45], [2, 1, 9, 80], [3, 1, 7, 55], [4, 2, 5, 90], [6, 1, 5, 65], [7, 1, 4, 100], [8, 2, 9, 75], [10, 1, 12, 50], [11, 1, 11, 85], [12, 2, 9, 60], [14, 2, 7, 95]]
    .map(([start, length, row, strength]) => ({ start, length, row, strength, on: false }));
  const cursor = { step: 0, row: 0, shown: false };
  let held = null;
  let newLength = 1;

  const within = (v, low, high) => Math.min(Math.max(v, low), high);
  const words = () => WORDS[root.lang === "de" ? "de" : "en"];
  const drawing = () => document.querySelector(".rolltool button").getAttribute("aria-pressed") === "true";
  const each = () => (grid.clientWidth - KEYS) / STEPS;
  const spot = (event) => {
    const box = grid.getBoundingClientRect();
    const at = within((event.clientX - box.left - KEYS) / each(), 0, STEPS - 0.001);
    return { at, step: Math.floor(at), row: within(Math.floor((event.clientY - box.top) / ROW), 0, NAMES.length - 1) };
  };
  const noteAt = (row, at) => [...notes].sort((a, b) => b.on - a.on).find((n) => n.row === row && at >= n.start && at < n.start + n.length);
  const only = (note) => notes.forEach((n) => { n.on = n === note; });
  const add = (row, start) => {
    const note = { start, length: Math.min(newLength, STEPS - start), row, strength: 80, on: true };
    only();
    note.on = true;
    notes.push(note);
    return note;
  };
  const remove = (gone) => gone.forEach((note) => notes.splice(notes.indexOf(note), 1));
  // What an edit changes: the selected notes, or the one at the cursor.
  const targets = () => {
    const picked = notes.filter((n) => n.on);
    const here = noteAt(cursor.row, cursor.step);
    return picked.length ? picked : here ? [here] : [];
  };
  // Moves notes together, no further than the grid goes.
  const move = (picked, rows, steps) => {
    if (!picked.length) return;
    const dr = within(rows, -Math.min(...picked.map((n) => n.row)), NAMES.length - 1 - Math.max(...picked.map((n) => n.row)));
    const ds = within(steps, -Math.min(...picked.map((n) => n.start)), STEPS - Math.max(...picked.map((n) => n.start + n.length)));
    for (const n of picked) { n.row += dr; n.start += ds; }
  };
  const stretch = (picked, steps) => picked.forEach((n) => { n.length = within(n.length + steps, 1, STEPS - n.start); });

  grid.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.button !== 2) return;
    grid.setPointerCapture(event.pointerId);
    const p = spot(event);
    const note = noteAt(p.row, p.at);
    Object.assign(cursor, { step: p.step, row: p.row, shown: false });
    if (event.button === 2) { held = { erase: true }; if (note) remove([note]); }
    else if (note && event.shiftKey && note.on) note.on = false;
    else if (note) {
      if (!event.shiftKey && !note.on) only(note);
      note.on = true;
      const grip = Math.min(GRIP / each(), note.length / 2);
      held = { note, stretch: p.at >= note.start + note.length - grip, from: p, start: note.start, end: note.start + note.length,
        alone: !event.shiftKey, lengths: notes.filter((n) => n.on).map((n) => [n, n.length]) };
    } else if (drawing()) held = { note: add(p.row, p.step), draw: true, from: p };
    else {
      if (!event.shiftKey) only();
      held = { band: p, to: p, kept: notes.filter((n) => n.on) };
    }
    render();
  });
  grid.addEventListener("pointermove", (event) => {
    if (!held) return;
    const p = spot(event);
    if (held.erase) { const note = noteAt(p.row, p.at); if (note) remove([note]); }
    else if (held.band) {
      held.to = p;
      const [low, high] = [Math.min(held.band.at, p.at), Math.max(held.band.at, p.at)];
      const [top, bottom] = [Math.min(held.band.row, p.row), Math.max(held.band.row, p.row)];
      for (const n of notes) n.on = held.kept.includes(n) || (n.row >= top && n.row <= bottom && n.start <= high && n.start + n.length > low);
    } else if (held.draw) {
      if (p.step === held.from.step && !held.moved) return;
      held.moved = true;
      held.note.length = Math.max(p.step + 1 - held.note.start, 1);
    } else if (held.stretch) {
      if (!held.moved && Math.abs(p.at - held.from.at) < 0.5) return;
      held.moved = true;
      // The end goes as far as the pointer has, and every change starts from the lengths of then.
      const long = Math.max(Math.round(held.end + p.at - held.from.at) - held.note.start, 1);
      for (const [n, length] of held.lengths) n.length = length;
      // Back where it was taken, every note is as long as it was.
      stretch(held.lengths.map(([n]) => n), Math.abs(p.at - held.from.at) < 0.5 ? 0 : long - (held.end - held.note.start));
    } else {
      if (!held.moved && p.row === held.from.row && Math.abs(p.at - held.from.at) < 0.5) return;
      held.moved = true;
      const to = Math.max(Math.round(held.start + p.at - held.from.at), 0);
      move(notes.filter((n) => n.on), p.row - held.note.row, to - held.note.start);
    }
    render();
  });
  const release = () => {
    if (held?.note && (held.draw || (held.stretch && held.moved))) newLength = held.note.length;
    // A press on one of several selected notes that did not pull selects only that one.
    else if (held?.note && held.alone && !held.moved) only(held.note);
    held = null;
    render();
  };
  grid.addEventListener("pointerup", release);
  grid.addEventListener("pointercancel", release);
  grid.addEventListener("contextmenu", (event) => event.preventDefault());
  grid.addEventListener("dblclick", (event) => {
    const p = spot(event);
    const note = noteAt(p.row, p.at);
    if (note) { remove([note]); render(); }
  });
  grid.addEventListener("keydown", (event) => {
    const way = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[event.key];
    if (way && event.altKey) {
      const picked = targets();
      const was = picked[0] && { row: picked[0].row, start: picked[0].start };
      move(picked, ...way);
      if (was) Object.assign(cursor, { row: cursor.row + picked[0].row - was.row, step: cursor.step + picked[0].start - was.start });
    } else if (way && event.shiftKey && way[1]) stretch(targets(), way[1]);
    else if (way) Object.assign(cursor, { row: within(cursor.row + way[0], 0, NAMES.length - 1), step: within(cursor.step + way[1], 0, STEPS - 1) });
    else if (event.key === "Home") cursor.step = 0;
    else if (event.key === "End") cursor.step = STEPS - 1;
    else if (event.key === "PageUp") cursor.row = 0;
    else if (event.key === "PageDown") cursor.row = NAMES.length - 1;
    else if (event.key === "Enter") {
      const note = noteAt(cursor.row, cursor.step);
      if (event.shiftKey) { if (note) note.on = !note.on; }
      else if (note) only(note);
      else add(cursor.row, cursor.step);
    } else if (event.key === "Delete" || event.key === "Backspace") remove(targets());
    else if (event.key === "Escape" && notes.some((n) => n.on)) only();
    else if (event.key.toLowerCase() === "a" && (event.ctrlKey || event.metaKey)) notes.forEach((n) => { n.on = true; });
    else return;
    event.preventDefault();
    cursor.shown = true;
    render();
  });

  // The strip: the pointer sets the bars it passes, of the selected notes only when it starts at one.
  const bar = (note) => KEYS + note.start * each() + 4;
  let stroke = null;
  const paint = (event) => {
    const box = strip.getBoundingClientRect();
    const here = event.clientX - box.left;
    const level = Math.round(within(1 - (event.clientY - box.top - 4) / (box.height - 8), 0, 1) * 100);
    const [low, high] = [Math.min(stroke.last, here) - 6, Math.max(stroke.last, here) + 6];
    for (const n of notes) if ((!stroke.only || n.on) && bar(n) >= low && bar(n) <= high) n.strength = level;
    stroke.last = here;
    render();
  };
  strip.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    strip.setPointerCapture(event.pointerId);
    const here = event.clientX - strip.getBoundingClientRect().left;
    stroke = { last: here, only: notes.some((n) => n.on && Math.abs(bar(n) - here) <= 6) };
    paint(event);
  });
  strip.addEventListener("pointermove", (event) => { if (stroke) paint(event); });
  for (const end of ["pointerup", "pointercancel"]) strip.addEventListener(end, () => { stroke = null; });
  strip.addEventListener("keydown", (event) => {
    const by = { ArrowUp: 5, ArrowDown: -5, PageUp: 20, PageDown: -20, Home: -100, End: 100 }[event.key];
    const ordered = [...notes].sort((a, b) => a.start - b.start || a.row - b.row);
    const here = noteAt(cursor.row, cursor.step);
    if (by) for (const n of here && !here.on ? [here] : targets()) n.strength = within(n.strength + by, 0, 100);
    else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      const way = event.key === "ArrowLeft" ? -1 : 1;
      const next = ordered[here && cursor.shown ? within(ordered.indexOf(here) + way, 0, ordered.length - 1) : 0];
      if (next) Object.assign(cursor, { row: next.row, step: next.start });
    } else return;
    event.preventDefault();
    cursor.shown = true;
    render();
  });

  const context = (canvas) => {
    const ratio = devicePixelRatio || 1;
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    const c = canvas.getContext("2d");
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    return c;
  };

  function render() {
    const w = words();
    const style = getComputedStyle(root);
    const colour = (key) => style.getPropertyValue("--" + key).trim();
    const c = context(grid);
    const wide = grid.clientWidth;
    const high = NAMES.length * ROW;
    const rect = (x, y, width, height, fill) => { c.fillStyle = fill; c.fillRect(x, y, width, height); };
    const box = (x, y, width, height, fill) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, Math.max(width, 1), Math.max(height, 1), 5); c.fill(); };
    // A selected one is a ring with a gap inside it, which shows in every theme.
    const noted = (x, y, width, height, on) => {
      if (!on) return box(x, y, width, height, colour("accent-text"));
      box(x, y, width, height, colour("text"));
      box(x + 2, y + 2, width - 4, height - 4, colour("panel"));
      box(x + 3, y + 3, width - 6, height - 6, colour("accent-text"));
    };
    c.font = `12px ${style.getPropertyValue("--font-text") || "sans-serif"}`;
    c.textBaseline = "middle";
    NAMES.forEach((name, row) => {
      const marked = name.startsWith("A");
      if (marked) rect(0, row * ROW, wide, ROW, colour("raised"));
      rect(0, (row + 1) * ROW - 1, wide, 1, colour("line"));
      c.fillStyle = colour(marked ? "accent-text" : "quiet");
      c.fillText(name, 10, (row + 0.5) * ROW);
    });
    for (let step = 0; step < STEPS; step++) {
      rect(KEYS + step * each(), 0, 1, high, step % 4 ? colour("line") : mix(colour("line"), colour("quiet"), 0.6));
    }
    for (const n of [...notes].sort((a, b) => a.on - b.on)) {
      const x = KEYS + n.start * each() + 1;
      const width = n.length * each() - 1.5;
      noted(x, n.row * ROW + 2, width, ROW - 4, n.on);
      if (width >= 14) rect(x + width - 6, n.row * ROW + 6, 2, ROW - 12, mix(colour("accent-text"), colour("panel"), 0.55));
    }
    const here = noteAt(cursor.row, cursor.step);
    c.strokeStyle = colour("text");
    if (cursor.shown) {
      c.lineWidth = 2;
      const [start, length] = here ? [here.start, here.length] : [cursor.step, 1];
      c.beginPath();
      c.roundRect(KEYS + start * each() + 1, cursor.row * ROW + 1, length * each() - 2, ROW - 2, 5);
      c.stroke();
    }
    if (held?.band) {
      const x = KEYS + Math.min(held.band.at, held.to.at) * each();
      const y = Math.min(held.band.row, held.to.row) * ROW;
      const width = Math.abs(held.to.at - held.band.at) * each();
      const height = (Math.abs(held.to.row - held.band.row) + 1) * ROW;
      c.globalAlpha = 0.16;
      rect(x, y, width, height, colour("accent-text"));
      c.globalAlpha = 1;
      c.lineWidth = 1;
      c.strokeStyle = colour("accent-text");
      c.strokeRect(x, y, width, height);
    }

    const s = context(strip);
    for (const n of [...notes].sort((a, b) => a.on - b.on)) {
      const thick = n.on ? 9 : 5;
      const long = Math.max((n.strength / 100) * 56, 2);
      const layers = n.on ? [[0, "text"], [2, "panel"], [3, "accent-text"]] : [[0, "accent-text"]];
      for (const [inset, key] of layers) {
        s.fillStyle = colour(key);
        s.beginPath();
        s.roundRect(bar(n) - thick / 2 + inset, 60 - long + inset, thick - 2 * inset, Math.max(long - 2 * inset, 1), 2.5);
        s.fill();
      }
    }

    const time = (step) => `1.${Math.floor(step / 4) + 1}.${(step % 4) + 1}`;
    const count = notes.filter((n) => n.on).length;
    const said = [NAMES[cursor.row], time(cursor.step), here ? `${w.length} ${here.length}, ${here.strength} %` : w.empty,
      here?.on && w.selected, count > (here?.on ? 1 : 0) && `${count} ${w.selected}`].filter(Boolean).join(", ");
    grid.setAttribute("aria-label", `${w.roll}, ${said}`);
    const aimed = here || targets()[0];
    strip.setAttribute("aria-label", w.strength);
    strip.setAttribute("aria-valuenow", String(aimed ? aimed.strength : 0));
    strip.setAttribute("aria-valuetext", aimed ? `${NAMES[aimed.row]}, ${time(aimed.start)}, ${aimed.strength} %` : w.empty);
    document.getElementById("rollsay").textContent = said;
  }

  document.querySelector(".rolltool").addEventListener("click", () => render());
  new ResizeObserver(render).observe(grid);
  new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-mode", "lang"] });
}
pianoDemo();

// The curve of controls.value_curve, with the points kept by the page.
function curveDemo() {
  const box = document.getElementById("vc");
  const shape = box.querySelector("polyline");
  const EDGE = 12;
  const WORDS = { en: { curve: "Value curve", point: "Point", at: "at" }, de: { curve: "Wertkurve", point: "Punkt", at: "bei" } };
  const words = () => WORDS[root.lang === "de" ? "de" : "en"];
  const points = [[0, 20], [25, 36], [50, 80], [75, 50], [100, 50]];
  let cursor = 40;
  const within = (v, low, high) => Math.round(Math.min(Math.max(v, low), high));
  const x = (at) => EDGE + (at / 100) * (box.clientWidth - 2 * EDGE);
  const y = (value) => EDGE + (1 - value / 100) * (box.clientHeight - 2 * EDGE);
  const place = (event) => {
    const r = box.getBoundingClientRect();
    return [within(((event.clientX - r.left - EDGE) / (r.width - 2 * EDGE)) * 100, 0, 100),
      within((1 - (event.clientY - r.top - EDGE) / (r.height - 2 * EDGE)) * 100, 0, 100)];
  };
  const level = (at) => {
    const i = points.findIndex(([time]) => time > at);
    if (!points.length) return 50;
    if (i === 0) return points[0][1];
    if (i < 0) return points[points.length - 1][1];
    const [[a, from], [b, to]] = [points[i - 1], points[i]];
    return Math.round(from + ((to - from) * (at - a)) / (b - a));
  };
  const add = (at, value) => {
    const i = points.findIndex(([time]) => time > at);
    points.splice(i < 0 ? points.length : i, 0, [at, value]);
  };
  // A point stays between its neighbours.
  const move = (i, at, value) => {
    points[i] = [within(at, points[i - 1]?.[0] ?? 0, points[i + 1]?.[0] ?? 100), within(value, 0, 100)];
  };
  const slider = (className) => {
    const element = document.createElement("div");
    element.className = className;
    element.tabIndex = 0;
    element.setAttribute("role", "slider");
    element.setAttribute("aria-valuemin", "0");
    element.setAttribute("aria-valuemax", "100");
    box.append(element);
    return element;
  };
  const field = slider("vcfield");
  field.addEventListener("pointerup", (event) => { cursor = place(event)[0]; render(); });
  field.addEventListener("dblclick", (event) => { add(...place(event)); render(); });
  field.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") cursor = within(cursor - 1, 0, 100);
    else if (event.key === "ArrowRight") cursor = within(cursor + 1, 0, 100);
    else if (event.key === "Home") cursor = 0;
    else if (event.key === "End") cursor = 100;
    else if (event.key === "Enter") add(cursor, level(cursor));
    else return;
    event.preventDefault();
    render();
  });
  const handles = [];
  const handle = () => {
    const i = handles.length;
    const element = slider("vcpoint");
    let taken = null;
    const remove = () => { points.splice(i, 1); field.focus(); render(); };
    element.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      element.setPointerCapture(event.pointerId);
      taken = [event.clientX, event.clientY, ...points[i]];
    });
    element.addEventListener("pointermove", (event) => {
      if (!taken) return;
      const [left, top, at, value] = taken;
      if (Math.abs(event.clientX - left) < 3 && Math.abs(event.clientY - top) < 3) return;
      move(i, at + ((event.clientX - left) / (box.clientWidth - 2 * EDGE)) * 100, value - ((event.clientY - top) / (box.clientHeight - 2 * EDGE)) * 100);
      render();
    });
    element.addEventListener("pointerup", () => { taken = null; });
    element.addEventListener("pointercancel", () => { taken = null; });
    element.addEventListener("dblclick", remove);
    element.addEventListener("keydown", (event) => {
      const [at, value] = points[i];
      const by = event.shiftKey ? 10 : 1;
      if (event.key === "ArrowLeft") move(i, at - by, value);
      else if (event.key === "ArrowRight") move(i, at + by, value);
      else if (event.key === "ArrowUp") move(i, at, value + by);
      else if (event.key === "ArrowDown") move(i, at, value - by);
      else if (event.key === "Home") move(i, at, 0);
      else if (event.key === "End") move(i, at, 100);
      else if (event.key === "Enter") cursor = at;
      else if (event.key === "Delete" || event.key === "Backspace") remove();
      else return;
      event.preventDefault();
      render();
    });
    handles.push(element);
  };
  function render() {
    const w = words();
    const said = (element, name, now, value) => {
      element.setAttribute("aria-label", name);
      element.setAttribute("aria-valuenow", String(now));
      element.setAttribute("aria-valuetext", `${value}, ${w.at} ${element === field ? cursor : now}`);
    };
    box.setAttribute("aria-label", w.curve);
    said(field, w.curve, cursor, level(cursor));
    while (handles.length < points.length) handle();
    handles.forEach((element, i) => {
      element.hidden = i >= points.length;
      if (element.hidden) return;
      const [at, value] = points[i];
      element.style.left = `${x(at)}px`;
      element.style.top = `${y(value)}px`;
      element.setAttribute("aria-label", `${w.point} ${i + 1}`);
      element.setAttribute("aria-valuenow", String(value));
      element.setAttribute("aria-valuetext", `${value}, ${w.at} ${at}`);
    });
    const line = [[0, level(0)], ...points, [100, level(100)]];
    shape.setAttribute("points", line.map(([at, value]) => `${x(at)},${y(value)}`).join(" "));
    document.getElementById("vcsay").textContent = `${w.curve}: ${level(cursor)}, ${w.at} ${cursor}`;
  }
  new ResizeObserver(render).observe(box);
  new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ["lang"] });
}
curveDemo();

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

// The example app hides and shows its side areas, as an app with controls.window_bar does.
for (const button of document.querySelectorAll(".wintoggle")) {
  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(open));
    button.closest(".app").classList.toggle(`no${button.dataset.side}`, !open);
  });
}

// Who stops Bloody also stops the blood between the pages (blood.js reads data-calm).
const pause = document.querySelector("[data-bloody-pause]");
new MutationObserver(() => root.toggleAttribute("data-calm", pause.getAttribute("aria-pressed") === "true"))
  .observe(pause, { attributeFilter: ["aria-pressed"] });

// The bar chart, as controls.bar_chart behaves: one stop for the keyboard, the last bar marked.
function barChart() {
  const chart = document.querySelector(".bars");
  const values = [0.22, 0, 0.68, 1.17, 0.4, 0.14, 0, 0, 0.82, 1.55, 0.66, 0.29, 1.05, 1.28];
  const days = values.map((_, i) => (i < 13 ? i + 19 : 1));
  const top = Math.max(...values);
  const marked = values.length - 1;
  let read;
  const text = (i) => say(`${i < 13 ? "December" : "January"} ${days[i]}: ${values[i].toFixed(2)} USD`,
    `${days[i]}. ${i < 13 ? "Dezember" : "Januar"}: ${values[i].toFixed(2)} USD`);
  const draw = () => {
    chart.setAttribute("aria-label", say("Costs per day", "Kosten pro Tag"));
    chart.replaceChildren(...values.map((value, i) => {
      const bar = document.createElement("span");
      bar.setAttribute("role", "img");
      bar.setAttribute("aria-label", text(i));
      bar.className = [i === marked ? "marked" : "", i === read ? "read" : ""].join(" ");
      const fill = document.createElement("i");
      fill.style.height = `${value > 0 ? Math.max((value / top) * 140, 5) : 2}px`;
      const day = document.createElement("small");
      day.textContent = days[i];
      bar.append(fill, day);
      return bar;
    }));
    document.querySelector(".barread").textContent = read === undefined ? "" : text(read);
  };
  const pick = (i) => { read = Math.max(0, Math.min(marked, i)); draw(); };
  const drag = (event) => {
    if (!chart.hasPointerCapture(event.pointerId)) return;
    const box = chart.getBoundingClientRect();
    pick(Math.floor(((event.clientX - box.left) / box.width) * values.length));
  };
  chart.addEventListener("pointerdown", (event) => {
    chart.setPointerCapture(event.pointerId);
    drag(event);
  });
  chart.addEventListener("pointermove", drag);
  chart.addEventListener("keydown", (event) => {
    const from = read ?? marked;
    const to = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: marked, Enter: from, " ": from }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    pick(to);
  });
  for (const button of document.querySelectorAll("[data-lang]")) button.addEventListener("click", () => setTimeout(draw));
  draw();
}

// controls.fader: press, drag, wheel, keys and a double click back to where it started.
function faders() {
  for (const fader of document.querySelectorAll(".fader")) {
    const lying = fader.classList.contains("lying");
    const set = (value) => {
      const now = Math.round(Math.min(100, Math.max(0, value)));
      fader.setAttribute("aria-valuenow", now);
      fader.style.setProperty("--at", now / 100);
    };
    const now = () => Number(fader.getAttribute("aria-valuenow"));
    const back = () => set(Number(fader.dataset.reset));
    // How far from its middle the pointer took hold of the handle.
    let off = 0;
    const along = (event) => {
      const box = fader.getBoundingClientRect();
      return { at: lying ? event.clientX - box.left : box.bottom - event.clientY, long: lying ? box.width : box.height };
    };
    const drag = (event) => {
      if (!fader.hasPointerCapture(event.pointerId)) return;
      const { at, long } = along(event);
      set(((at - off - 5) / (long - 10)) * 100);
    };
    fader.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      fader.setPointerCapture(event.pointerId);
      const { at, long } = along(event);
      const held = 5 + (now() / 100) * (long - 10);
      off = Math.abs(at - held) <= 6 ? at - held : 0;
      if (!off) drag(event);
    });
    fader.addEventListener("pointermove", drag);
    fader.addEventListener("dblclick", back);
    fader.addEventListener("wheel", (event) => { event.preventDefault(); set(now() + (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? Math.sign(event.deltaX) : -Math.sign(event.deltaY)) * 2); }, { passive: false });
    fader.addEventListener("keydown", (event) => {
      const to = { ArrowUp: now() + 1, ArrowRight: now() + 1, ArrowDown: now() - 1, ArrowLeft: now() - 1,
        PageUp: now() + 10, PageDown: now() - 10, Home: 0, End: 100, Delete: Number(fader.dataset.reset), Backspace: Number(fader.dataset.reset) }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      set(to);
    });
    set(now());
  }
}

// controls.step_row and controls.step_levels as controls/steps.blood behaves.
function steps() {
  const box = document.getElementById("steps");
  const rows = [
    { name: "Kick", colour: "var(--accent-text)", every: 4, at: 0 },
    { name: "Snare", colour: "var(--warn)", every: 8, at: 4 },
    { name: "Hat", colour: "var(--ok)", every: 2, at: 0 },
  ].map((row) => ({ ...row, on: Array.from({ length: 64 }, (_, i) => i % row.every === row.at), level: Array(64).fill(1), cursor: 0 }));
  let count = 16;
  const make = (row, strip) => {
    const line = document.createElement("div");
    line.className = strip ? "stepstrip" : "steprow";
    line.tabIndex = 0;
    line.setAttribute("role", "slider");
    line.style.setProperty("--step", row.colour);
    let last = null;
    let paint = false;
    const draw = () => {
      row.cursor = Math.min(row.cursor, count - 1);
      while (line.children.length < count) line.append(document.createElement("i"));
      while (line.children.length > count) line.lastChild.remove();
      [...line.children].forEach((step, i) => {
        step.classList.toggle("on", row.on[i]);
        step.classList.toggle("here", i === row.cursor);
        step.style.setProperty("--level", row.level[i]);
      });
      const i = row.cursor;
      const percent = strip && row.on[i] && row.level[i] < 1 ? `, ${Math.round(row.level[i] * 100)} %` : "";
      line.setAttribute("aria-label", strip ? say(`Strength of ${row.name}`, `Stärke von ${row.name}`) : row.name);
      line.setAttribute("aria-valuemin", "1");
      line.setAttribute("aria-valuemax", String(count));
      line.setAttribute("aria-valuenow", String(i + 1));
      line.setAttribute("aria-valuetext", `${say("Step", "Schritt")} ${i + 1} ${say("of", "von")} ${count}, ${row.on[i] ? say("on", "an") : say("off", "aus")}${percent}`);
    };
    const place = (event) => {
      let at = 0;
      [...line.children].forEach((step, i) => { if (event.clientX >= step.getBoundingClientRect().left) at = i; });
      return at;
    };
    const height = (event) => {
      const area = line.getBoundingClientRect();
      return Math.min(Math.max((area.bottom - event.clientY) / area.height, 0), 1);
    };
    const across = (to, event) => {
      for (let i = Math.min(last, to); i <= Math.max(last, to); i++) {
        if (!strip) row.on[i] = paint;
        else if (row.on[i]) row.level[i] = height(event);
      }
      last = row.cursor = to;
      all();
    };
    line.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      line.setPointerCapture(event.pointerId);
      last = place(event);
      paint = !row.on[last];
      across(last, event);
    });
    line.addEventListener("pointermove", (event) => {
      if (line.hasPointerCapture(event.pointerId) && last !== null) across(place(event), event);
    });
    line.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const i = row.cursor;
      const moved = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: count - 1 }[event.key];
      const louder = strip ? { ArrowUp: 0.1, ArrowDown: -0.1, PageUp: 0.5, PageDown: -0.5 }[event.key] : undefined;
      if (moved !== undefined) row.cursor = Math.min(Math.max(moved, 0), count - 1);
      else if (louder !== undefined) { if (row.on[i]) row.level[i] = Math.min(Math.max(row.level[i] + louder, 0), 1); }
      else if (!strip && (event.key === "Enter" || event.key === " ")) row.on[i] = !row.on[i];
      else return;
      event.preventDefault();
      all();
    });
    box.append(line);
    return draw;
  };
  const drawn = [...rows.map((row) => make(row, false)), make(rows[0], true)];
  const all = () => {
    box.style.setProperty("--count", count);
    drawn.forEach((draw) => draw());
  };
  // The texts for screen readers follow the language of the page.
  new MutationObserver(all).observe(root, { attributeFilter: ["lang"] });
  document.getElementById("stepcount").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    count = Number(button.textContent);
    all();
  });
  all();
}

// controls.level_meter with a made-up signal. With reduced motion it stands still.
function meters() {
  const levels = [...document.querySelectorAll(".level")].map((box) => ({ box, peak: 0, held: 0, clipped: 0 }));
  const draw = (time) => {
    levels.forEach((meter, n) => {
      const level = still ? 0.8 : Math.min(1, Math.abs(Math.sin(time / 310 + n)) * 0.6 + Math.abs(Math.sin(time / 1900 + n * 2)) * 0.42);
      if (level >= meter.peak || time - meter.held > 1200) { meter.peak = level; meter.held = time; }
      if (level >= 1) meter.clipped = time;
      meter.box.classList.toggle("clipped", meter.clipped > 0 && time - meter.clipped < 2000);
      meter.box.style.setProperty("--peak-colour", meter.peak >= 0.9 ? "var(--bad)" : meter.peak >= 0.75 ? "var(--warn)" : "var(--ok)");
      meter.box.style.setProperty("--level", level);
      meter.box.style.setProperty("--peak", meter.peak);
    });
    if (!still) requestAnimationFrame(draw);
  };
  draw(0);
}

// The tabs of the second window bar choose and add, as with controls.window_tab_bar.
for (const bar of document.querySelectorAll(".wintabs")) {
  bar.addEventListener("click", (event) => {
    let tab = event.target.closest(".wintab");
    if (event.target.closest(".winadd")) {
      if (bar.querySelectorAll(".wintab").length >= 6) return;
      tab = bar.querySelector(".wintab i.idle").parentElement.cloneNode(true);
      const name = tab.querySelector(".tabname");
      name.dataset.en = "new";
      name.dataset.de = "neu";
      name.textContent = name.dataset[root.lang] ?? "new";
      bar.querySelector(".winadd").before(tab);
    }
    if (tab) press(bar.querySelectorAll(".wintab"), tab);
  });
}

controls();
knobs();
faders();
meters();
steps();
const [wanted, mode] = location.hash.slice(1).split("-");
const dark = matchMedia("(prefers-color-scheme: dark)").matches;
show(ids.includes(wanted) ? wanted : ids[0], mode === "light" || mode === "dark" ? mode : dark ? "dark" : "light");
if (navigator.language.startsWith("de")) language("de");
player();
barChart();
