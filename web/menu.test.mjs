// node --test web/menu.test.mjs

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { entries, remember, remembered, words } from './menu.js';
import { HOME, SITES, linkTo } from './sites.js';

const web = dirname(fileURLToPath(import.meta.url));

test('the menu lists the home of BloodApps and every page of sites.js, each with a logo', () => {
  const list = entries('BloodLabel', 'en');
  assert.deepEqual(list.map((entry) => entry.name), [HOME, ...SITES].map((site) => site.name));
  for (const { name } of list) assert.ok(existsSync(join(web, 'logos', `${name}.svg`)), name);
});

test('the page that is shown is marked and stays on its host, the others lead to their websites', () => {
  const list = entries('BloodLabel', 'de');
  assert.deepEqual(list.filter((entry) => entry.here).map((entry) => [entry.name, entry.href]), [['BloodLabel', '/de/']]);
  for (const site of SITES.filter((site) => site.name !== 'BloodLabel')) {
    assert.equal(list.find((entry) => entry.name === site.name).href, linkTo(site, 'de'), site.name);
  }
  assert.equal(entries('BloodApps', 'de')[0].href, '/');
  assert.equal(entries('BloodTheme', 'de').find((entry) => entry.here).href, '/');
});

test('a link follows the language only to a page that has it, and not to one that is not online', () => {
  const url = 'https://x.bloodapps.org/';
  assert.equal(linkTo({ url, template: true }, 'de'), `${url}de/`);
  assert.equal(linkTo({ url }, 'de'), url);
  assert.equal(linkTo({ url, template: true, until: 'https://example.org/' }, 'de'), 'https://example.org/');
});

test('the words are German for a German page and English for every other', () => {
  assert.equal(words('de').all, 'Alle Apps');
  assert.equal(words('de-CH').all, 'Alle Apps');
  assert.equal(words('en').all, 'All apps');
  assert.equal(words('').all, 'All apps');
});

test('only a folded menu is remembered, for all websites of BloodApps', () => {
  assert.equal(remembered('a=1; blood-menu=folded'), true);
  assert.equal(remembered(''), false);
  assert.match(remember(true, 'bloodlabel.bloodapps.org'), /^blood-menu=folded; .*Max-Age=31536000; .*Domain=bloodapps\.org; Secure$/);
  assert.match(remember(true, 'bloodapps.org'), /Domain=bloodapps\.org/);
  assert.match(remember(false, 'bloodlabel.bloodapps.org'), /Max-Age=0;.*Domain=bloodapps\.org/);
  // While the page is tried on a computer, and on a host that only ends the same way.
  assert.doesNotMatch(remember(true, 'localhost'), /Domain/);
  assert.doesNotMatch(remember(true, 'notbloodapps.org'), /Domain/);
  assert.match(readFileSync(join(web, 'blood-in.js'), 'utf8'), /"blood-menu=folded"/);
});

test('another website may load the menu and everything it imports', () => {
  const headers = readFileSync(join(web, '../site/_headers'), 'utf8');
  const script = readFileSync(join(web, 'menu.js'), 'utf8');
  const modules = ['menu.js', ...[...script.matchAll(/^import (?:.* from )?'\.\/([^']+)';$/gm)].map((found) => found[1])];
  assert.equal(modules.length, 3);
  for (const name of modules) {
    assert.match(headers, new RegExp(`^/${name.replace('.', '\\.')}\\n  Access-Control-Allow-Origin: \\*$`, 'm'), name);
  }
});
