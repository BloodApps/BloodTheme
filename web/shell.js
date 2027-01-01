// What the buttons below the menu do: light and dark, and stopping all movement. Nothing is stored in the browser; the
// menu itself, and what it remembers, is in menu.js.
"use strict";
{
  const root = document.documentElement;

  // Who stops Bloody (bloody/bloody-web.js marks the button) also stops the blood between the pages and the logos.
  const pause = document.querySelector("[data-bloody-pause]");
  if (pause) {
    new MutationObserver(() => root.toggleAttribute("data-calm", pause.getAttribute("aria-pressed") === "true"))
      .observe(pause, { attributeFilter: ["aria-pressed"] });
  }

  // Light and dark, until the page is closed. Without a choice, the page follows the system.
  const dark = matchMedia("(prefers-color-scheme: dark)");
  document.querySelector("[data-switch-mode]")?.addEventListener("click", () => {
    const now = root.dataset.mode ?? (dark.matches ? "dark" : "light");
    root.dataset.mode = now === "dark" ? "light" : "dark";
  });
}
