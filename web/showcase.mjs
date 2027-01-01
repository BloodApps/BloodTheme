// Puts the column of the menu, the footer and the list of pages that every website of BloodApps has into the page of
// BloodTheme:
//
//   node web/showcase.mjs <output folder>
//
// site/build.sh calls it. The page has its own buttons for the language and for light and dark, so the column has none,
// and its words change in the browser (data-de).

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connect, footer, menu, skip } from './shell.mjs';

const site = join(dirname(fileURLToPath(import.meta.url)), '../site');
const out = process.argv[2];
if (!out) {
  console.error('usage: node web/showcase.mjs <output folder>');
  process.exit(2);
}

const credit = '<a href="https://github.com/BloodApps/BloodTheme">BloodApps/BloodTheme</a>\n    <span><span data-de="Aussehen nach">Look after</span> <a href="https://www.beautifului.dev/">Beautiful UI</a> (<a href="https://github.com/slev12397/beautiful-ui">slev12397/beautiful-ui</a>, MIT, Shane Levine)</span>';
const parts = {
  '__CONNECT__': connect(),
  '<!-- skip -->': skip({ toggle: true }),
  '<!-- menu -->': menu({ current: 'BloodTheme', toggle: true, mode: false }),
  '<!-- footer -->': footer({ toggle: true, extra: credit }),
};
let page = readFileSync(join(site, 'index.html'), 'utf8');
for (const [mark, html] of Object.entries(parts)) {
  if (!page.includes(mark)) throw new Error(`site/index.html has no ${mark}`);
  page = page.replace(mark, () => html);
}
writeFileSync(join(out, 'index.html'), page);
