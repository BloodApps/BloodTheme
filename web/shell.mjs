// The menu and the footer that every website of BloodApps has, as HTML. Used by build.mjs for the app pages and by
// showcase.mjs for the page of BloodTheme.

import { HOME, PAGES, SITES } from './sites.js';

const WORDS = {
  en: {
    skip: 'Skip to content', menu: 'BloodApps', apps: 'All apps', away: 'GitHub', awayLong: 'page not online yet, opens GitHub',
    privacy: 'Privacy', terms: 'Terms', mode: 'Switch between light and dark', pause: 'Pause animations',
  },
  de: {
    skip: 'Zum Inhalt', menu: 'BloodApps', apps: 'Alle Apps', away: 'GitHub', awayLong: 'Seite noch nicht online, öffnet GitHub',
    privacy: 'Datenschutz', terms: 'Nutzungsbedingungen', mode: 'Zwischen hell und dunkel wechseln', pause: 'Animationen anhalten',
  },
};

export const escape = (text) => String(text)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** What the content security policy has to allow, so that the next page can be loaded early. */
export const connect = () => [...new Set(PAGES.map((page) => new URL(page).origin))].join(' ');

/** An animated logo (blood-logos.js). Without a script it is the plain picture. The name stands next to it as text. */
export const logo = (name, size) =>
  `<span class="logo" data-blood-logo="${escape(name)}"><img src="/logos/${escape(name)}.svg" alt="" width="${size}" height="${size}"></span>`;

/**
 * Words of the shell. With `toggle`, the page changes its language in the browser: each word then carries its German
 * form in data-de, which the script of that page puts in its place.
 */
function words(lang, toggle) {
  const now = WORDS[lang], de = WORDS.de;
  return {
    text: (key) => (toggle ? `<span data-de="${escape(de[key])}">${escape(now[key])}</span>` : escape(now[key])),
    label: (key) => `aria-label="${escape(now[key])}"${toggle ? ` data-de-label="${escape(de[key])}"` : ''}`,
    // No tooltip on a page that changes its language in the browser: it would stay in the first one.
    hint: (key) => (toggle ? '' : `title="${escape(now[key])}"`),
  };
}

/** Where a page of another language, or the place that stands in for it, is. */
export function linkTo(entry, lang) {
  if (entry.until) return entry.until;
  return lang === 'de' && entry.template ? `${entry.url}de/` : entry.url;
}

const MOOD_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18zM12 1a11 11 0 1 1 0 22 11 11 0 0 1 0-22z"/></svg>';
const PAUSE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="ic-bars" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/><path class="ic-play" d="M8 5l11 7-11 7z"/></svg>';

/**
 * The skip link is not part of this: it is the first thing of a page, see `skip`.
 * `current` is the name of this page, `language` the link to the other language, if there is one. `mode` adds the
 * button for light and dark, which a page with its own switch does not want.
 */
export function menu({ current, lang = 'en', toggle = false, language, mode = true }) {
  const { text, label, hint } = words(lang, toggle);
  const entries = SITES.map((entry) => {
    const here = entry.name === current;
    const href = here ? (lang === 'de' && entry.template ? '/de/' : '/') : linkTo(entry, lang);
    const away = !here && entry.until
      ? `<span class="away" aria-hidden="true">${text('away')}</span><span class="hidden">, ${text('awayLong')}</span>`
      : '';
    return `<li><a href="${escape(href)}" data-bloody-react="${entry.mood}"${here ? ' aria-current="page"' : ''}>${logo(entry.name, 24)}<span class="name">${entry.name}</span>${away}</a></li>`;
  });
  return `<header class="side">
    <a class="brand" href="${HOME.url}" data-bloody-react="${HOME.mood}">${logo(HOME.name, 36)}<span>${HOME.name}</span></a>
    <button class="ctl apps-toggle" type="button" aria-expanded="false" aria-controls="menu">${text('apps')}</button>
    <nav ${label('menu')}>
      <ul class="menu" id="menu">
        ${entries.join('\n        ')}
      </ul>
    </nav>
    <div class="controls">
      ${language ? `<a class="ctl" href="${escape(language.href)}" hreflang="${language.lang}" lang="${language.lang}">${escape(language.name)}</a>` : ''}
      ${mode ? `<button class="ctl" type="button" data-switch-mode ${label('mode')} ${hint('mode')}>${MOOD_ICON}</button>` : ''}
      <button class="ctl" type="button" data-bloody-pause aria-pressed="false" ${label('pause')} ${hint('pause')}>${PAUSE_ICON}</button>
    </div>
  </header>`;
}

export const skip = ({ lang = 'en', toggle = false } = {}) =>
  `<a class="skip" href="#main">${words(lang, toggle).text('skip')}</a>`;

/** `extra` is HTML of the page's own, after the links that all pages share. */
export function footer({ lang = 'en', toggle = false, extra = '' } = {}) {
  const { text } = words(lang, toggle);
  return `<footer class="site-foot">
    <a href="${HOME.url}">bloodapps.org</a>
    <a href="https://github.com/BloodApps">GitHub</a>
    <a href="${HOME.url}privacy">${text('privacy')}</a>
    <a href="${HOME.url}terms">${text('terms')}</a>${extra && `\n    ${extra}`}
  </footer>`;
}
