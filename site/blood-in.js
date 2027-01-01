// Runs before the first paint. Who arrives from another page of BloodApps, also with back or forward, starts in blood, and
// blood.js lets it gather in Bloody. The other pages have these lines in their head; here, no script may stand in the page.
"use strict";
{
  const { blood, away } = history.state ?? {}, arrived = location.hash === "#blood-in";
  const back = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
  if (arrived) history.replaceState({ blood: true }, "", location.pathname + location.search);
  else if (away) history.replaceState({ blood }, "");
  if ((arrived || (back && blood && !away)) && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("blood-in");
}
