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
  press(document.querySelectorAll("[data-lang]"), document.querySelector(`[data-lang="${lang}"]`));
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
