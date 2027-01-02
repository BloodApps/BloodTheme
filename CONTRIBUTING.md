# Contributing to BloodTheme

Thank you for helping. Contributions are released under the [MIT license](LICENSE). The [guidelines for every BloodApps app](https://github.com/BloodApps/BloodApps.github.io/blob/main/GUIDELINES.md) and the [way of working in BloodFlow](https://github.com/BloodApps/BloodFlow/blob/main/instructions/INDEX.md) apply.

## In short

1. Open or pick an [issue](https://github.com/BloodApps/BloodTheme/issues) first.
2. Make a branch from the current `main`, called `issue-<number>-<short-name>`, for example `issue-2-themes`.
3. Change one thing, and run `./check.sh`.
4. Open a pull request against `main` with `Closes #<number>`.

## Set up

You need:

- Linux or Windows on an x86-64-v3 processor (roughly: one with AVX2), or a Mac with Apple Silicon (macOS 15 or newer)
- Bash (on Windows: Git Bash) and `curl`
- Clang 16 or newer. Set `BLOOD_CC` if it is not the `clang` on your `PATH`.
- on Linux, Clang 19 or newer and the development packages for the window, see [the guide](docs/window.md#1-install-what-your-system-needs)
- on Windows also `lld-link`, the MSVC C++ Build Tools and the Windows SDK

You do not need to install Blood. `./setup.sh` downloads the version named in `workspace.blood` into `build/`, checks its checksum and prints its folder. To call `blood` yourself:

```sh
export PATH="$(./setup.sh):$PATH"
```

A new Blood version needs a new `toolchain` in `workspace.blood` and new checksums in `setup.sh`. The release lists them in `SHA256SUMS.txt`.

## Checks

`./check.sh` runs the same checks as CI, which runs it on Linux and Windows (macOS is [left out for now](https://github.com/BloodApps/BloodApps.github.io/issues/44)). It fails if:

- a `.blood` file has an error or belongs to no package in `workspace.blood`
- a `package.blood` has no `caps`
- `theme/package.blood` has other than `caps: []`, or has `deps` or `ffi`
- `blood lint` reports a warning
- a test fails
- the app in `window-test/app/` cannot get `ui` and `theme` with `ui.sh`, or its window does not open. On Linux with `xvfb` and `weston` this happens on hidden X11 and Wayland desktops, otherwise the window shows on your desktop for a moment

Change `stylesheet/themes.css` only with the command under "Add a theme". A test fails when it is out of date. `example/` uses Blood's `ui` library, which is pinned in `package.lock`; run `blood pkg lock` after a new Blood version.

A control in `controls/` takes every colour, size and corner from the theme, works with the keyboard and has names for screen readers. It only draws and returns what the user wants. In this repository it gets `ui` from Blood; `ui.sh` changes its `package.blood` so that it uses the `ui` of the app.

The package in `theme/` keeps `caps: []`, no dependencies and no use of `ui`, so that every app can load it. Add a test for what you add or fix.

## Fonts

[`tools/fonts.py`](tools/fonts.py) builds `theme/fonts/` from [Google Fonts](https://github.com/google/fonts) at a fixed commit. Add a font there, not by hand, and run it with `python3 tools/fonts.py` (needs `pip install fonttools`).

## Add a theme

1. In [`theme/theme.blood`](theme/theme.blood), add a private function like `fn vein()` with an `id` (lower case, never changed later), a `name`, one sentence in `about`, and a `dark` and a `light` palette with all colours and a `radius`, the shadows of both modes, and a `design` with sizes, corners and movement. All scales must rise.
2. Add it to the list in `all()`. Keep Vein first: it is the default.
3. Add its id to the list in `theme/theme_tests.blood`.
4. Rewrite the CSS file and run the checks:

   ```sh
   blood run stylesheet.main > stylesheet/themes.css
   ./check.sh
   ```

The contrast test names every pair that is too weak: it needs 4.5:1 for `text`, `quiet`, `accent_text`, `ok`, `warn` and `bad` on `bg`, `panel` and `raised`, for `side_text` and `side_quiet` on `side`, and for `on_accent` on `accent`.

5. Add the theme to the table in [README.md](README.md).

## Commits

Commit messages follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/), for example `feat: add a theme` or `docs: explain the setup`.

Commit with your GitHub noreply address (`<id>+<user>@users.noreply.github.com`, shown in your [email settings](https://github.com/settings/emails)):

```sh
git config user.email "<your noreply address>"
```

Never commit private data: names of people, mail addresses, keys or paths of a computer.

## Pull requests

- One topic per pull request. Link the issue with `Closes #<number>`.
- The title has the format of a commit message, because it becomes the commit message on `main`. With a single commit, give that commit the same message.
- Say what changed, why and how you checked it.
- A change that users notice adds a line to [CHANGELOG.md](CHANGELOG.md) under `Unreleased`, which follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

CI must pass. A pull request is merged only after the maintainer's OK, even when every check is green. After that OK, the maintainer or the agent may squash-merge, once CI is green.
