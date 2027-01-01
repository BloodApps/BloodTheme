# The websites of the apps

Every BloodApps app gets a website at `<app>.bloodapps.org`, and they all look the same. This folder holds what they
share: the theme Vein, the fonts Anybody and Archivo, the menu with the logos, the footer, Bloody, the blood between the
pages and the switches for language, light and dark and movement. An app repository only keeps its own texts and
pictures.

The pages are plain files, in English at `/` and in German at `/de/`. The one thing they load from another host is the
menu, from BloodTheme (see below). They store nothing in the browser, except one cookie while the menu is folded.

## The menu

The menu on the left is the same on every website and is not built into the pages. Each page loads `menu.js` from
`https://bloodtheme.bloodapps.org/` when it is shown, so a change to `menu.js` or to [`sites.js`](sites.js) is on all
websites as soon as BloodTheme is published. The list needs no new build of any website. The blood on the way to a newly
added website starts on a page once that page is built again, until then it is a plain link.

A website that does not use the template includes it like this, and allows `https://bloodtheme.bloodapps.org` in the
`script-src` and `img-src` of its content security policy, if it has one:

```html
<header class="side" data-blood-menu data-current="BloodLabel">
  <a href="https://bloodapps.org/" data-blood-menu-fallback>BloodApps</a>
  <!-- buttons of the page itself, in a <div class="controls"> -->
</header>
<script type="module" async src="https://bloodtheme.bloodapps.org/menu.js"></script>
```

The header stands in a `<div class="shell">` that is a grid of two columns, see [`shell.css`](shell.css). `data-current`
is the name of the page in `sites.js`, or `BloodApps`. The menu follows `lang` of the page (English or German).

On a wide window the menu folds to a strip of logos. It stays folded on every website: one cookie for bloodapps.org and
its subdomains holds `blood-menu=folded`, and it is removed when the menu is opened again.

## Movement

`menu.js` also brings [`movement.js`](movement.js), which moves every page by the rules of
[`docs/motion.md`](../docs/motion.md). A page has nothing to do for it:

- Parts of `.page > main` that are below the window at the start appear when they are first scrolled into view.
- The light of a choice glides when the group has the class `seg` and the chosen one has `aria-pressed="true"` or is a
  checked radio button with its label text behind it.
- Light and dark fade when the button has `data-switch-mode`.
- `<details>` unfolds, in browsers that can animate to the height of a content.

Its rules for how something looks have no weight, so a page can set its own `transition`.

## Try it

```sh
node web/build.mjs web/example _site
python3 -m http.server -d _site
```

## Use it in an app repository

Put these files in `site/`:

```
site/
  app.json        texts in both languages, see below
  light.png       one screenshot for light and one for dark, both of the same size
  dark.png
  build.sh        fetches this template at a pinned commit and builds the page
```

and add the line `_site/` to `.gitignore`.

`site/build.sh`, with the newest commit of `main` of this repository:

```sh
#!/usr/bin/env sh
# Builds the website of this app with the template of BloodTheme: site/build.sh [folder]
set -eu
BLOODTHEME=0000000000000000000000000000000000000000
cd "$(dirname "$0")/.."
template=$(mktemp -d)
git init -q "$template"
git -C "$template" fetch -q --depth 1 https://github.com/BloodApps/BloodTheme "$BLOODTHEME"
git -C "$template" checkout -q FETCH_HEAD
node "$template/web/build.mjs" site "${1:-_site}"
```

Renovate proposes newer commits when `renovate.json` of the app repository has this:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "customManagers": [
    {
      "customType": "regex",
      "managerFilePatterns": ["/^site/build\\.sh$/"],
      "matchStrings": ["BLOODTHEME=(?<currentDigest>[a-f0-9]{40})"],
      "depNameTemplate": "BloodTheme",
      "packageNameTemplate": "https://github.com/BloodApps/BloodTheme",
      "currentValueTemplate": "main",
      "datasourceTemplate": "git-refs"
    }
  ]
}
```

## app.json

[`example/app.json`](example/app.json) is a complete one. `build.mjs` names what is missing or wrong.

| Field | What it is |
| --- | --- |
| `name` | the name of the app as in [`sites.js`](sites.js), for example `BloodLabel` |
| `status` | `build` (in development) or `idea` |
| `source` | where the source or the discussion is (`https://…`) |
| `mood` | optional: how Bloody looks on this page, see [`bloody/bloody.js`](bloody/bloody.js) |
| `shot` | optional: `light`, `dark` (file names), `width`, `height`. Without it the page says that there is no picture |
| `en`, `de` | the texts, with the same entries in both |

In `en` and `de`:

| Field | What it is |
| --- | --- |
| `title` | the headline, a few words |
| `description` | one or two sentences |
| `features` | list of `title`, `text` and, for what does not exist yet, `"planned": true` |
| `requirements` | list of sentences |
| `try` | `steps` (list) and optionally `code` (commands). Needed unless the app is an idea |
| `join` | how to join in |
| `questions` | list of open questions. Needed for an idea |
| `shot` | `alt` (what the screenshot shows) and optionally `caption`, if the picture is not a screenshot with invented data |

Screenshots show invented data only: no real names, files or paths of a computer.

## Put a page online

Each page is one Cloudflare Worker with static files, built on every push to `main` (Workers Builds, build command
`sh site/build.sh _site`). `wrangler.jsonc` in the app repository:

```jsonc
{
  "$schema": "https://unpkg.com/wrangler/config-schema.json",
  "name": "bloodlabel",
  "compatibility_date": "2026-12-17",
  "assets": { "directory": "./_site", "not_found_handling": "404-page" },
  "previews": {},
  "routes": [{ "pattern": "bloodlabel.bloodapps.org", "custom_domain": true }]
}
```

A new Worker and its address need the agreement of the maintainer. Once the page is online, delete its `until` line in
[`sites.js`](sites.js): until then the menu of every page links to the repository or the issue instead.

## The shared files

| File | What it is |
| --- | --- |
| `sites.js` | all pages, for the menu and the blood |
| `menu.js`, `movement.js` | the menu on the left and how the pages move, loaded by every website at runtime |
| `shell.mjs`, `shell.css`, `shell.js` | the column of the menu with its buttons, and the footer |
| `build.mjs`, `page.css`, `theme.mjs` | the page of one app; the colours come from `stylesheet/themes.css` |
| `blood.js`, `blood-in.js` | the blood between the pages. bloodapps.org has copies of `blood.js`, `blood-logos.js` and `bloody/`, so change them there too. BloodCode fetches them when its page is built |
| `blood-logos.js`, `logos/` | the logos and how they move; the menu takes both from BloodTheme |
| `bloody/`, `fonts/` | the mascot and the two fonts (SIL Open Font License) |
| `showcase.mjs` | puts menu and footer into the page of BloodTheme, see [`../site/`](../site) |

Tests: `node --test web/build.test.mjs web/menu.test.mjs web/movement.test.mjs`.
