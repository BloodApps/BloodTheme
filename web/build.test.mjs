// node --test web/build.test.mjs

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build, check, render } from './build.mjs';
import { linkTo } from './shell.mjs';
import { PAGES, SITES } from './sites.js';
import { veinCss } from './theme.mjs';

const web = dirname(fileURLToPath(import.meta.url));
const example = JSON.parse(readFileSync(join(web, 'example/app.json'), 'utf8'));
const temp = mkdtempSync(join(tmpdir(), 'bloodweb-'));
after(() => rmSync(temp, { recursive: true, force: true }));

const copy = () => structuredClone(example);
/** An idea for one of the apps of the list: no screenshot and nothing to try. */
function idea() {
  const app = { ...copy(), name: 'BloodStore', example: undefined, status: 'idea', shot: undefined };
  for (const page of [app.en, app.de]) { delete page.try; delete page.shot; }
  return app;
}
/** Every address a page loads or links to on its own host. */
const local = (html) => [...html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)].map((found) => found[1]);

test('the list has the twelve pages and bloodapps.org, each with a logo', () => {
  assert.equal(SITES.length, 12);
  assert.ok(PAGES.includes('https://bloodapps.org/'));
  for (const { name, url } of SITES) {
    assert.ok(PAGES.includes(url) && PAGES.includes(`${url}de/`), name);
    assert.ok(existsSync(join(web, 'logos', `${name}.svg`)), name);
  }
});

test('the logo script knows every name of the list', () => {
  const script = readFileSync(join(web, 'blood-logos.js'), 'utf8');
  for (const name of ['BloodApps', ...SITES.map((site) => site.name)]) assert.match(script, new RegExp(`\\b${name}\\(i`), name);
});

test('the example becomes a page in both languages, and every file it needs is there', () => {
  const out = join(temp, 'example');
  build(join(web, 'example'), out);
  for (const file of ['index.html', 'de/index.html', '404.html']) {
    const html = readFileSync(join(out, file), 'utf8');
    for (const path of local(html)) assert.ok(existsSync(join(out, path.endsWith('/') ? `${path}index.html` : path)), `${file}: ${path}`);
    assert.doesNotMatch(html, /\sstyle="|\son[a-z]+="|<script(?![^>]*src=)/, `${file} has something the content security policy blocks`);
    assert.match(html, /name="robots" content="noindex"/);
  }
  assert.match(readFileSync(join(out, 'index.html'), 'utf8'), /<html lang="en">[\s\S]*href="\/de\/" hreflang="de"/);
  assert.match(readFileSync(join(out, 'de/index.html'), 'utf8'), /<html lang="de">[\s\S]*Datenschutz/);
  assert.equal(readdirSync(join(out, 'shots')).length, 2);
});

test('the page of an app has its sections, its menu entry and the footer', () => {
  const app = { ...copy(), name: 'BloodLabel', example: undefined, logo: 'BloodLabel' };
  const html = render(app, 'en');
  for (const id of ['features', 'try', 'questions', 'requirements', 'join']) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(html, /<a href="\/"[^>]* aria-current="page">/);
  assert.match(html, /<span class="pill">Planned<\/span>/);
  assert.match(html, /rel="canonical" href="https:\/\/bloodlabel\.bloodapps\.org\/"/);
  for (const page of ['privacy', 'terms']) assert.match(html, new RegExp(`href="https://bloodapps\\.org/${page}"`));
  assert.match(render(app, 'de'), /href="https:\/\/bloodapps\.org\/privacy">Datenschutz/);
});

test('an idea has no screenshot, says so and asks its questions', () => {
  const app = idea();
  check(app, temp);
  const html = render({ ...app, logo: app.name }, 'en');
  assert.match(html, /class="noshot">No picture yet/);
  assert.match(html, /id="questions"/);
  assert.doesNotMatch(html, /id="try"|class="shot"/);
});

test('the menu links to every page, and not to one that is not online', () => {
  const html = render({ ...idea(), logo: 'BloodStore' }, 'de');
  for (const site of SITES) {
    if (site.name !== 'BloodStore') assert.ok(html.includes(`href="${linkTo(site, 'de')}"`), site.name);
  }
  const url = 'https://x.bloodapps.org/';
  assert.equal(linkTo({ url, template: true }, 'de'), `${url}de/`);
  assert.equal(linkTo({ url }, 'de'), url);
  assert.equal(linkTo({ url, template: true, until: 'https://example.org/' }, 'de'), 'https://example.org/');
});

test('texts cannot become HTML', () => {
  const app = { ...copy(), logo: 'BloodApps' };
  app.en.title = '<img src=x onerror=alert(1)>';
  app.en.try.code = '</code><script>';
  const html = render(app, 'en');
  assert.doesNotMatch(html, /<img src=x|<\/code><script>/);
});

test('what is missing or wrong is named', () => {
  const app = copy();
  app.name = 'BloodNothing';
  delete app.example;
  app.source = 'javascript:alert(1)';
  app.shot.light = '../../secret.png';
  delete app.de.join;
  app.de.features.pop();
  assert.throws(() => check(app, join(web, 'example')), (error) => {
    for (const part of ['web/sites.js', 'source must be', 'shot.light', 'de.join is missing', 'en and de differ']) {
      assert.match(error.message, new RegExp(part), part);
    }
    return true;
  });
});

test('the command builds a folder and fails with a message for a broken one', () => {
  const run = (...args) => execFileSync(process.execPath, [join(web, 'build.mjs'), ...args], { stdio: 'pipe' });
  run(join(web, 'example'), join(temp, 'run'));
  assert.ok(existsSync(join(temp, 'run/theme.css')));
  writeFileSync(join(temp, 'app.json'), '{}');
  assert.throws(() => run(temp, join(temp, 'broken')), /name is missing/);
});

test('the command also builds when its path goes through a link', { skip: process.platform === 'win32' }, () => {
  symlinkSync(web, join(temp, 'link'));
  execFileSync(process.execPath, [join(temp, 'link/build.mjs'), join(web, 'example'), join(temp, 'linked')]);
  assert.ok(existsSync(join(temp, 'linked/index.html')));
});

test('the button that opens the list of apps comes before the list', () => {
  const html = render({ ...copy(), logo: 'BloodApps' }, 'en');
  assert.ok(html.indexOf('class="ctl apps-toggle"') < html.indexOf('<nav '));
});

test('the colours come from the theme Vein, light and dark', () => {
  const css = veinCss(readFileSync(join(web, '../stylesheet/themes.css'), 'utf8'));
  assert.equal(css.match(/--accent:/g).length, 3);
  assert.match(css, /prefers-color-scheme: dark/);
  assert.match(css, /:root\[data-mode="dark"\] \{\n  --bg:/);
});

test('the page of BloodTheme gets the same menu, footer and transition', () => {
  const out = mkdtempSync(join(temp, 'show-'));
  execFileSync(process.execPath, [join(web, 'showcase.mjs'), out]);
  const html = readFileSync(join(out, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /__CONNECT__|<!-- (menu|footer|skip) -->/);
  assert.match(html, /aria-current="page"[^>]*>.*BloodTheme/);
  assert.match(html, /class="site-foot"[\s\S]*data-de="Datenschutz"/);
  assert.match(html, /href="https:\/\/github\.com\/BloodApps\/BloodTheme"/);
  assert.doesNotMatch(html, /title="Pause animations"/);
  assert.match(html, /src="blood\.js" type="module"/);
  assert.match(html, /connect-src https:\/\/bloodapps\.org https:\/\/bloodcode\.bloodapps\.org /);
});
