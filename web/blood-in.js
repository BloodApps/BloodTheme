// Runs before the first paint. Who arrives from another page of BloodApps, also with back or forward, starts in blood, and
// blood.js lets it gather in Bloody. bloodapps.org and BloodCode have these lines in their head; here, no script may stand
// in the page. The class `js` tells shell.css that the buttons of the menu work, and `blood-menu-folded` that the menu is
// folded (see menu.js), so the page is laid out for that from the start.
"use strict";
document.documentElement.classList.add("js");
if (document.cookie.split("; ").includes("blood-menu=folded")) {
  document.documentElement.classList.add("blood-menu-folded");
  // Without menu.js there is no button to open the menu again, so the column does not stay narrow then.
  addEventListener("load", () => {
    if (!document.querySelector("[data-blood-menu] .bm-head")) document.documentElement.classList.remove("blood-menu-folded");
  });
}
{
  const { blood, away } = history.state ?? {}, arrived = location.hash === "#blood-in";
  const back = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
  if (arrived) history.replaceState({ blood: true }, "", location.pathname + location.search);
  else if (away) history.replaceState({ blood }, "");
  if ((arrived || (back && blood && !away)) && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("blood-in");
}
