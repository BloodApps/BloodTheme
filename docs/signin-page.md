# The page after a sign-in

When an app signs a user in through the browser, the browser comes back to the app at the end. The package [`signin`](../signin) makes the page it then shows, in the app's theme and name, for a sign-in that worked and for one that did not.

The page is in German and English, dark or light as the browser asks, and fits a phone. The package has `caps: []`, depends only on `theme` and needs no window.

## Add it to your app

[`ui.sh`](../ui.sh) brings `signin` to `build/deps/`, with `theme`. Follow [the guide](window.md) to fetch this repository, then add the package to `members` in your `workspace.blood`:

```blood
"build/deps/theme", "build/deps/signin"
```

and to the `deps` of the package that answers the browser:

```blood
Dep { name: "signin" }
```

If your code calls `theme` too, for example for `theme.hex` in [your own drawing](#your-own-drawing), add `Dep { name: "theme" }` there as well.

A program without a window runs `ui.sh` with `BLOOD_NO_WINDOW=1`, which leaves out what only the window needs on Linux, and lists only the packages it uses.

## Make the page

```blood
let html = signin.page(app: "BloodExample", theme: settings.theme, worked: true)
```

| Field | What it is |
|---|---|
| `app` | the name of the app as people read it. Plain text: the page escapes it |
| `theme` | the id of the [theme](../README.md#themes). An unknown id gives Vein |
| `worked` | whether the sign-in worked |
| `drawing` | optional: the app's own drawing, see below |

Send the text as the answer to the browser, with `Content-Type: text/html; charset=utf-8`. The function does not see the request, so nothing from it can get into the page. Do not put anything from the request into `app` either.

## Your own drawing

Without `drawing`, the page shows a check or a cross on a flat shape in the theme's `ok` or `bad` colour. An app can give its own drawing instead, as the source of one SVG file. The page then shows a small check or cross above the heading.

```blood
let html = signin.page(app: "BloodExample", theme: settings.theme, worked: true, drawing: .Some(logo))
```

The browser shows it as a picture in a `data:` address, so:

- Put `xmlns="http://www.w3.org/2000/svg"` on the `<svg>` element, or nothing shows.
- Give it a `viewBox`. It is shown up to 220 points wide, 160 on a phone.
- Scripts in it do not run, and it cannot load fonts, pictures or styles from anywhere.
- It does not see the colours of the page. Write them into the SVG with `theme.hex`, and use `@media (prefers-color-scheme: light)` in its `<style>` for light mode.
- Keep it flat, without gradients.

## What the page loads

Nothing. Style and drawings are inside the page, and it has a `Content-Security-Policy` that allows nothing else. The fonts of the theme are therefore named, not sent: a computer that does not have them installed uses its system font.
