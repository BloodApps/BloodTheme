// Every website of BloodApps. The menu of all pages and the blood between them (blood.js) read this list, in the
// browser and when a page is built.
//
// template  the page uses this template (web/build.mjs or, for BloodCode, its menu and footer) and has a German page under /de/
// until     the page is not online yet: the menu links here meanwhile. Delete the line once the page is published.
// mood      how Bloody looks at it, and how he looks on its page. See bloody/bloody.js.

export const HOME = { name: 'BloodApps', url: 'https://bloodapps.org/', mood: 'wink' };

const ORG = 'https://github.com/BloodApps/';
const IDEA = `${ORG}BloodApps.github.io/issues/`;
const site = (name, mood, more) => ({ name, mood, url: `https://${name.toLowerCase()}.bloodapps.org/`, ...more });

export const SITES = [
  site('BloodCode', 'happy', { template: true }),
  site('BloodLabel', 'listen', { template: true, until: `${ORG}BloodLabel` }),
  site('BloodTheme', 'wink', {}),
  site('BloodModels', 'curious', { template: true, until: `${ORG}BloodModels` }),
  site('BloodMusic', 'love', { template: true, until: `${ORG}BloodMusic` }),
  site('BloodBridge', 'happy', { template: true, until: `${ORG}BloodBridge` }),
  site('BloodNative', 'determined', { template: true, until: `${ORG}BloodNative` }),
  site('BloodStudio', 'think', { template: true, until: `${ORG}BloodStudio/issues/1` }),
  site('BloodStore', 'curious', { template: true, until: `${IDEA}27` }),
  site('BloodVM', 'surprised', { template: true, until: `${IDEA}35` }),
  site('BloodMail', 'peek', { template: true, until: `${IDEA}36` }),
  site('BloodOffice', 'neutral', { template: true, until: `${IDEA}37` }),
];

/** The addresses that change into each other through blood. */
export const PAGES = [HOME.url, ...SITES.flatMap(({ url }) => [url, `${url}de/`])];
