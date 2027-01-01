// Every website of BloodApps. The menu of all pages (menu.js) and the blood between them (blood.js) read this list, in
// the browser and when a page is built. Every website loads the menu from bloodtheme.bloodapps.org, so a new line here
// shows up on all of them once BloodTheme is published.
//
// template  the page uses this template (web/build.mjs or, for BloodCode, its menu and footer) and has a German page under /de/
// until     the address the menu links to while a page is not online yet. Delete it once the page is published.
// mood      how Bloody looks at it, and how he looks on its page. See bloody/bloody.js.

export const HOME = { name: 'BloodApps', url: 'https://bloodapps.org/', mood: 'wink' };

const site = (name, mood, more) => ({ name, mood, url: `https://${name.toLowerCase()}.bloodapps.org/`, ...more });

export const SITES = [
  site('BloodCode', 'happy', { template: true }),
  site('BloodLabel', 'listen', { template: true }),
  site('BloodTheme', 'wink', {}),
  site('BloodModels', 'curious', { template: true }),
  site('BloodMusic', 'love', { template: true }),
  site('BloodBridge', 'happy', { template: true }),
  site('BloodNative', 'determined', { template: true }),
  site('BloodStudio', 'think', { template: true }),
  site('BloodStore', 'curious', { template: true }),
  site('BloodVM', 'surprised', { template: true }),
  site('BloodMail', 'peek', { template: true }),
  site('BloodOffice', 'neutral', { template: true }),
];

/** Where a page of another language, or the place that stands in for it, is. */
export function linkTo(entry, lang) {
  if (entry.until) return entry.until;
  return lang === 'de' && entry.template ? `${entry.url}de/` : entry.url;
}

/** The addresses that change into each other through blood. */
export const PAGES = [HOME.url, ...SITES.flatMap(({ url }) => [url, `${url}de/`])];
