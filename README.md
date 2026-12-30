# BloodTheme

Shared colour themes for apps, as a package for the [Blood language](https://blood-lang.org/) ([source](https://github.com/anomalyco/blood)).

It is for people who write apps in Blood, such as the BloodApps programs, and want them to look alike without keeping their own list of colours. The package needs no access rights (`caps: []`), has no dependencies and does not depend on `ui`.

## Status

**The themes do not exist yet.** The package is a skeleton with one function:

| Function | Result |
|---|---|
| `theme.hex(rgb)` | the colour `0xRRGGBB` as the text `#rrggbb` |

Planned in [issue #2](https://github.com/BloodApps/BloodTheme/issues/2):

- a selection of themes, each in dark and light, with colours and a corner radius
- a list that an app can show in its settings, so that its users choose a theme
- the same values as a CSS file for apps and websites without Blood

## Add it to an app

You need Blood 0.0.26, the version this package is built and tested with. There is no release or tag yet, so name the full commit you want. In the folder of your app's `package.blood`:

```sh
blood pkg add https://github.com/BloodApps/BloodTheme.git --rev <full commit SHA> --path theme
```

`--path theme` is required, because the package is in that folder. The command adds the dependency to `package.blood` and pins it in `package.lock`. No `Grant` is needed. `git ls-remote https://github.com/BloodApps/BloodTheme.git main` prints the newest commit. Then call it:

```blood
let accent = theme.hex(0xe01e37) // "#e01e37"
```

## The window library

This repository also hands out Blood's window library `ui` to apps, with a patch for text and input methods on Linux. An app gets `ui` and `theme` with [`ui.sh`](ui.sh). [The guide](docs/window.md) says what an app has to do and what `ui` cannot do yet. An app that only needs the colours does not need it.

## Work on it

```sh
./check.sh
```

This installs the pinned Blood compiler into `build/` and runs all checks. [CONTRIBUTING.md](CONTRIBUTING.md) says what you need and how changes get in.

## License

[MIT](LICENSE). `ui.sh`, `ui-patch/` and parts of `window-test/` come from BloodRunner, and parts of the patch from `ui`; the notices are in [`ui-patch/`](ui-patch).
