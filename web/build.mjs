// Builds the website of one app from its texts and pictures, see README.md:
//
//   node web/build.mjs <folder with app.json> <output folder>
//
// It writes an English page, a German page under de/, a page for wrong addresses and everything they need. It needs
// Node.js and nothing else.

import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MENU, connect, escape, footer, logo, menu, skip } from './shell.mjs';
import { SITES } from './sites.js';
import { veinCss } from './theme.mjs';

const WEB = dirname(fileURLToPath(import.meta.url));
export const LANGUAGES = ['en', 'de'];
export const MOODS = ['neutral', 'happy', 'laugh', 'curious', 'listen', 'think', 'surprised', 'skeptical', 'sad', 'annoyed', 'determined', 'tired', 'asleep', 'peek', 'wink', 'love', 'done'];

// What is shared by all pages and copied as it is.
const SHARED = ['shell.css', 'shell.js', 'page.css', 'blood.js', 'blood-in.js', 'blood-logos.js', 'sites.js', '_headers', 'bloody', 'fonts', 'logos'];

const WORDS = {
  en: {
    build: 'In development', idea: 'Idea', source: 'Source on GitHub', discuss: 'Discuss the idea',
    features: 'What it does', planned: 'Planned', meant: 'What it is meant to do', try: 'How to try it',
    needs: 'Requirements', join: 'Join in', questions: 'Open questions', shot: 'Screenshot with invented example data',
    noShot: 'No screenshot yet.', noShotIdea: 'No picture yet. This app is an idea and is not being built yet.',
    lost: 'There is no page here', home: 'Go to the start', other: { name: 'Deutsch', lang: 'de' },
  },
  de: {
    build: 'In Entwicklung', idea: 'Idee', source: 'Quelltext auf GitHub', discuss: 'Idee mitdiskutieren',
    features: 'Was sie kann', planned: 'Geplant', meant: 'Was sie können soll', try: 'So probierst du sie aus',
    needs: 'Voraussetzungen', join: 'Mitmachen', questions: 'Offene Fragen', shot: 'Bildschirmfoto mit erfundenen Beispieldaten',
    noShot: 'Noch kein Bild.', noShotIdea: 'Noch kein Bild. Diese App ist eine Idee und wird noch nicht gebaut.',
    lost: 'Hier gibt es keine Seite', home: 'Zum Start', other: { name: 'English', lang: 'en' },
  },
};

const path = (lang) => (lang === 'en' ? '/' : `/${lang}/`);

/** Throws one error that names everything that is wrong or missing in app.json. */
export function check(app, folder) {
  const problems = [];
  const need = (holds, what) => { if (!holds) problems.push(what); };
  const text = (value, what) => need(typeof value === 'string' && value.trim() !== '', `${what} is missing`);
  const list = (value, what) => {
    need(Array.isArray(value) && value.length > 0, `${what} needs at least one entry`);
    return Array.isArray(value) ? value : [];
  };
  const https = (value, what) => need(typeof value === 'string' && value.startsWith('https://'), `${what} must be an https address`);
  const idea = app.status === 'idea';

  text(app.name, 'name');
  need(app.example || SITES.some((site) => site.name === app.name), `name "${app.name}" is not in web/sites.js`);
  need(['build', 'idea'].includes(app.status), 'status must be "build" or "idea"');
  need(app.mood === undefined || MOODS.includes(app.mood), `mood must be one of ${MOODS.join(', ')}`);
  https(app.source, 'source');
  if (app.shot) {
    for (const side of ['light', 'dark']) {
      const file = app.shot[side];
      need(typeof file === 'string' && /^[\w-][\w.-]*\.(png|jpe?g|webp|svg)$/.test(file) && existsSync(join(folder, file)),
        `shot.${side} must name a picture next to app.json`);
    }
    for (const size of ['width', 'height']) need(Number.isInteger(app.shot[size]), `shot.${size} must be a number of pixels`);
  }
  for (const lang of LANGUAGES) {
    const page = app[lang];
    if (!page) { problems.push(`${lang} is missing`); continue; }
    text(page.title, `${lang}.title`);
    text(page.description, `${lang}.description`);
    text(page.join, `${lang}.join`);
    list(page.features, `${lang}.features`).forEach((feature, i) => {
      text(feature.title, `${lang}.features[${i}].title`);
      text(feature.text, `${lang}.features[${i}].text`);
    });
    list(page.requirements, `${lang}.requirements`).forEach((entry, i) => text(entry, `${lang}.requirements[${i}]`));
    if (app.shot) text(page.shot?.alt, `${lang}.shot.alt`);
    if (!idea || page.try) list(page.try?.steps, `${lang}.try.steps`).forEach((step, i) => text(step, `${lang}.try.steps[${i}]`));
    if (idea || page.questions) list(page.questions, `${lang}.questions`).forEach((question, i) => text(question, `${lang}.questions[${i}]`));
  }
  // The two languages say the same things.
  const shape = (page) => JSON.stringify([
    page?.features?.map((feature) => Boolean(feature.planned)), page?.requirements?.length, page?.try?.steps?.length,
    Boolean(page?.try?.code), page?.questions?.length,
  ]);
  if (app.en && app.de) need(shape(app.en) === shape(app.de), 'en and de differ in their number of entries or in what is planned');
  if (problems.length) throw new Error(`app.json:\n  ${problems.join('\n  ')}`);
}

const items = (entries) => entries.map((entry) => `<li>${escape(entry)}</li>`).join('\n');

function head({ lang, title, description, app, address, extra = '' }) {
  const menuHost = new URL(MENU).origin;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'self' ${menuHost}; font-src 'self'; img-src 'self' ${menuHost} data:; connect-src ${connect()}; base-uri 'none'; form-action 'none'">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#f6f7f8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#161718" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/logos/${app.logo}.svg" type="image/svg+xml">${address ? `
<link rel="canonical" href="${address}${path(lang).slice(1)}">
${LANGUAGES.map((other) => `<link rel="alternate" hreflang="${other}" href="${address}${path(other).slice(1)}">`).join('\n')}
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${address}${path(lang).slice(1)}">` : ''}${extra}
<link rel="stylesheet" href="/theme.css">
<link rel="stylesheet" href="/shell.css">
<link rel="stylesheet" href="/page.css">
<script src="/blood-in.js"></script>
<script src="/shell.js" defer></script>
<script src="/bloody/bloody.js" defer></script>
<script src="/bloody/liquid.js" defer></script>
<script src="/bloody/bloody-web.js" defer></script>
<script src="/blood-logos.js" defer></script>
<script src="/blood.js" type="module"></script>
<script src="${MENU}" type="module" async></script>
</head>`;
}

function frame({ app, lang, main }) {
  return `<body>
${skip({ lang })}
<div class="shell">
  ${menu({ current: app.name, lang, language: { href: path(WORDS[lang].other.lang), ...WORDS[lang].other } })}
  <div class="page">
    <main id="main" tabindex="-1">
${main}
    </main>
    ${footer({ lang })}
  </div>
</div>
</body>
</html>
`;
}

export function render(app, lang) {
  const page = app[lang], words = WORDS[lang], idea = app.status === 'idea';
  const site = SITES.find((entry) => entry.name === app.name);
  const name = escape(app.name);
  const source = `<a class="btn main" href="${escape(app.source)}" data-bloody-react="love">${idea ? words.discuss : words.source}</a>`;
  const features = idea ? words.meant : words.features;

  const picture = (side) => `<img class="only-${side}" src="/shots/${app.shot[side]}" alt="${escape(page.shot.alt)}" width="${app.shot.width}" height="${app.shot.height}" loading="lazy">`;
  const shot = app.shot
    ? `<figure class="shot">
        ${picture('light')}
        ${picture('dark')}
        <figcaption>${escape(page.shot.caption ?? words.shot)}</figcaption>
      </figure>`
    : `<p class="noshot">${idea ? words.noShotIdea : words.noShot}</p>`;

  const feature = (entry) => `<li class="card">
          <h3>${escape(entry.title)}${entry.planned ? ` <span class="pill">${words.planned}</span>` : ''}</h3>
          <p>${escape(entry.text)}</p>
        </li>`;

  const main = `      <section class="hero">
        <div>
          <p class="pill ${idea ? 'idea' : 'ok'}">${idea ? words.idea : words.build}</p>
          <h1><span class="appname">${logo(app.logo, 44)}${name}</span> <span class="line">${escape(page.title)}</span></h1>
          <p class="lead">${escape(page.description)}</p>
          <p class="actions">${source} <a class="btn" href="#features" data-bloody-react="curious">${features}</a></p>
        </div>
        <div class="bloody" data-bloody="hero" data-mood="${app.mood ?? site?.mood ?? 'neutral'}" aria-hidden="true"></div>
      </section>
      ${shot}
      <section id="features">
        <h2>${features}</h2>
        <ul class="features">
        ${page.features.map(feature).join('\n        ')}
        </ul>
      </section>${page.try ? `
      <section id="try">
        <h2>${words.try}</h2>
        <ol class="steps">
${items(page.try.steps)}
        </ol>${page.try.code ? `
        <pre tabindex="0"><code>${escape(page.try.code)}</code></pre>` : ''}
      </section>` : ''}${page.questions ? `
      <section id="questions">
        <h2>${words.questions}</h2>
        <ul class="card questions">
${items(page.questions)}
        </ul>
      </section>` : ''}
      <div class="pair">
        <section class="card" id="requirements">
          <h2>${words.needs}</h2>
          <ul class="needs">
${items(page.requirements)}
          </ul>
        </section>
        <section class="card join" id="join">
          <h2>${words.join}</h2>
          <p>${escape(page.join)}</p>
          ${source}
        </section>
      </div>`;

  const address = site?.url;
  const extra = app.example ? '\n<meta name="robots" content="noindex">' : '';
  return `${head({ lang, title: `${app.name}: ${page.title}`, description: page.description, app, address, extra })}
${frame({ app, lang, main })}`;
}

/** Cloudflare shows this page for every address that has none. */
function lost(app) {
  const main = `      <section class="hero">
        <div>
          <h1><span class="line">${WORDS.en.lost}</span></h1>
          <p class="lead" lang="de">${WORDS.de.lost}.</p>
          <p class="actions"><a class="btn main" href="/">${WORDS.en.home}</a> <a class="btn" href="/de/" hreflang="de" lang="de">${WORDS.de.home}</a></p>
        </div>
        <div class="bloody" data-bloody="hero" data-mood="surprised" aria-hidden="true"></div>
      </section>`;
  return `${head({ lang: 'en', title: `${app.name}: ${WORDS.en.lost}`, description: WORDS.en.lost, app, extra: '\n<meta name="robots" content="noindex">' })}
${frame({ app, lang: 'en', main })}`;
}

export function build(folder, out) {
  const app = JSON.parse(readFileSync(join(folder, 'app.json'), 'utf8'));
  check(app, folder);
  // The example has no logo of its own.
  app.logo = SITES.some((site) => site.name === app.name) ? app.name : 'BloodApps';

  mkdirSync(join(out, 'shots'), { recursive: true });
  for (const name of SHARED) cpSync(join(WEB, name), join(out, name), { recursive: true });
  writeFileSync(join(out, 'theme.css'), veinCss(readFileSync(join(WEB, '../stylesheet/themes.css'), 'utf8')));
  for (const side of app.shot ? ['light', 'dark'] : []) copyFileSync(join(folder, app.shot[side]), join(out, 'shots', app.shot[side]));
  for (const lang of LANGUAGES) {
    mkdirSync(join(out, path(lang)), { recursive: true });
    writeFileSync(join(out, path(lang), 'index.html'), render(app, lang));
  }
  writeFileSync(join(out, '404.html'), lost(app));
}

// Node resolves links in import.meta.url but not in argv, and a temporary folder can be behind one (macOS).
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const [folder, out] = process.argv.slice(2);
  if (!folder || !out) {
    console.error('usage: node web/build.mjs <folder with app.json> <output folder>');
    process.exit(2);
  }
  try {
    build(resolve(folder), resolve(out));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
