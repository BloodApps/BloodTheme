# The window library `ui`

BloodTheme hands out Blood's window library `ui` to all apps, with our patch for text and input methods on Linux. `ui` and the patch come from [BloodRunner](https://github.com/BloodApps/BloodRunner).

- [Use it in your app](#use-it-in-your-app)
- [What works and what does not](#what-works-and-what-does-not)
- [The patch](#the-patch)
- [Move to a new Blood release](#move-to-a-new-blood-release)

## Use it in your app

The script [`ui.sh`](../ui.sh) puts `ui`, `theme`, `controls` and `signin` into the `build/` folder of an app. You cannot load `ui` with `blood pkg add`, because it needs the patch. A whole app that does the steps below is in [`window-test/app/`](../window-test/app).

### 1. Install what your system needs

| System | What you need |
|---|---|
| Linux x86-64 | `git`, `curl`, `unzip`, Clang 19 or newer with lld, a Vulkan driver, and the development packages below |
| macOS 15 or newer, Apple Silicon | Apple's command line tools (`xcode-select --install`), version 16.3 or newer |
| Windows x86-64 | [Git for Windows](https://git-scm.com/downloads/win), [LLVM](https://github.com/llvm/llvm-project/releases) 16 or newer, and the [Visual Studio Build Tools](https://visualstudio.microsoft.com/downloads/) with the C++ desktop workload and a Windows SDK. Run the commands in Git Bash and keep the path of the app short |

On Linux:

| Distribution | Command |
|---|---|
| Ubuntu 24.04 | `sudo apt install git curl unzip pkg-config clang-19 lld-19 mesa-vulkan-drivers libwayland-dev libxcb1-dev libxcb-randr0-dev libxcb-imdkit-dev libxkbcommon-dev libfreetype-dev libharfbuzz-dev libfontconfig-dev libfribidi-dev` |
| Arch, CachyOS | `sudo pacman -S --needed git curl unzip pkgconf clang lld wayland libxcb xcb-imdkit libxkbcommon freetype2 harfbuzz fontconfig fribidi`, and the Vulkan driver for your card |

To see all languages and emoji you also need fonts, on Ubuntu `fonts-noto-core`, `fonts-noto-cjk` and `fonts-noto-color-emoji`.

`ui.sh` stops and prints the command when a development package is missing. Only `xcb-imdkit` may be missing: then the window has no input methods on X11. Where `CI=true`, as on GitHub, it installs the packages itself, together with the tools to test a window without a screen.

### 2. Fetch it

Copy [`window-test/app/get-library.sh`](../window-test/app/get-library.sh) into your app, next to its `workspace.blood`. Replace `${BLOODTHEME_COMMIT:?...}` with the full id of a commit of BloodTheme. This prints the newest one:

```sh
git ls-remote https://github.com/BloodApps/BloodTheme.git main
```

The script fetches that commit into `build/bloodtheme/`, and git checks what it downloads against the id. Then it runs `ui.sh`. Run it before the first `blood` command, and again after you changed the commit. Put `build/` into your `.gitignore`. If it stops with a git error, delete `build/bloodtheme/` and run it again.

Also put `*.sh text eol=lf` into your `.gitattributes`. Without it, Git on Windows can check the script out with Windows line endings, and then Bash cannot run it.

It fills these folders. They belong to the script, which deletes and rewrites them:

| Folder | Content |
|---|---|
| `build/deps/` | `ui`, the packages it needs, `theme` and [`controls`](../README.md#controls) |
| `build/wgpu-*/` | Linux: [wgpu-native](#wgpu-native) |
| `build/cc/clang` | Linux: calls Clang and tells it where wgpu-native is |

What a run checks and repairs:

| What | How |
|---|---|
| `build/bloodtheme/` | Set back to the files of the commit on every run |
| `theme`, `controls`, `signin` | Copied again on every run |
| `ui`, the packages it needs, wgpu-native | Compared with a hash that was taken when they were installed, and installed again when a file was changed, added or removed |
| `build/cc/clang` | Written again when it differs |

This finds accidents. It does not protect against somebody who can also change `.installed`, the file with the hash. The download of `ui` is checked against its commit, and that of wgpu-native against a SHA-256, only when they are installed. Nothing checks your copy of `get-library.sh`, your compiler, the system packages or the cache of Blood.

`ui` belongs to one Blood release. If the `toolchain` in your `workspace.blood` names another one, the script stops and says so.

### 3. Name the packages

In `workspace.blood`, your own packages come first, then these:

```blood
Workspace {
    members: ["window",
        "build/deps/abi", "build/deps/color", "build/deps/gpu", "build/deps/motion", "build/deps/ui", "build/deps/ui/authority", "build/deps/ui/doc", "build/deps/ui/handoff", "build/deps/ui/render_plan", "build/deps/ui/tokens",
        "build/deps/theme", "build/deps/controls", "build/deps/signin"]
    toolchain: "0.0.30"
}
```

In the `package.blood` of a package that opens a window, `allow_ffi: true` allows the C code in `ui`:

```blood
Package {
    name: "window"
    caps: [.Env, .Stdio]
    deps: [Dep { name: "ui", allow_ffi: true }, Dep { name: "theme" }, Dep { name: "controls", allow_ffi: true }]
}
```

`theme` and `controls` are only needed where you use them. An app without `controls` leaves it out of both files.

Do not also load a package that brings its own `ui`. That does not work next to the `ui` of the workspace.

### 4. Build

On Linux, point Blood at the wrapper before you build or test:

```sh
bash get-library.sh
if [ -x build/cc/clang ]; then export BLOOD_CC="$PWD/build/cc/clang"; fi
blood build window.main -o build/window
```

On Windows, name the program `build/window.exe`.

**Do not forget `BLOOD_CC` on Linux.** Without it, `blood build` still reports success, but the program cannot open a window. It says that it was built without the wgpu-native renderer.

`blood lint` without names also reports advice about `ui`, so name your own packages: `blood lint window`.

These environment variables change what `ui.sh` does:

| Variable | What it does |
|---|---|
| `BLOOD_WINDOW_CC` | Linux: the Clang to use, if it is not `clang` or `clang-19` to `clang-22` |
| `BLOOD_NO_WINDOW=1` | Only the packages, without the Linux development packages and wgpu-native. For jobs that build no window |

If your app only needs the colours, you do not need any of this: see the [README](../README.md#add-it-to-an-app).

## What works and what does not

Two words are used on purpose:

- **Tested**: someone ran it.
- **Read**: it was only found in the source code of `ui`. It can be wrong. The Windows part was read less closely.

### Checked here on every change

`./check.sh` fetches the current commit into an app outside the repository, as in the steps above, and runs its window with `--check`:

| Check | Linux (X11 and Wayland) | macOS | Windows |
|---|---|---|---|
| The window opens and frames reach it | yes | yes | yes |
| Latin, Arabic and Chinese are in the picture, Chinese is not boxes | yes | yes | yes |
| Arabic letters are joined, right-to-left order, coloured emoji | yes | yes | no, `ui` cannot do it yet |

The pictures are drawn without a window. Nothing here checks typing, the clipboard, input methods or scrolling.

### Tested in BloodRunner

BloodRunner tested this with its chat window, with `ui` 0.0.26 and the patch, on Ubuntu 24.04 where the processor did the drawing:

- Text: Latin, Arabic, Hebrew, mixed directions, Chinese, Japanese, Korean, Thai, Hindi, and colour emoji with skin tones, families, flags and keycaps.
- Scrolling through 5,000 messages, writing, sending, copy and paste, on X11 and Wayland.
- Input methods: on X11 with fcitx5 and ibus, on Wayland with a small test input method in sway.

On KDE with Wayland, the window has a normal title bar and the sample texts look right. Not tested on Linux: GNOME, input methods on KDE, a real pinyin engine. On macOS and Windows nobody has looked at the window yet.

### Tested with `ui` 0.0.30

On Ubuntu 24.04 without a graphics card, with fcitx5 and its pinyin engine, on X11 (openbox) and Wayland (sway): typing, fast typing, pasting mixed text with an emoji, and an input method. Also scale 1.5 on both, and on Wayland (weston) maximizing and restoring a window with its own frame. Not tested: a real desktop with GNOME or KDE.

### Known faults on Linux

- Wrapped Arabic text has the right order but starts at the left edge.
- Tall marks of some fonts are slightly cut off.
- Emoji fonts in the COLRv1 format stay without colour. Noto Color Emoji with bitmaps works.
- An input method that stops while you type can take the last few keys with it. The window goes on, and connects again when the input method is back.
- GNOME with Wayland offers no title bar and `ui` draws none (read). Until then, start the program with `WAYLAND_DISPLAY=` to use X11.
- On Wayland, the first key of a new keyboard got lost in one test with `wtype`. The cause is not known.
- In a field with mixed directions, the selection is one rectangle and can mark the wrong letters (read).
- `ui` keeps the shapes of texts up to a size, which the patch raises from 512 to 2,048 bytes. Longer texts are shaped again in each frame and are slow, so split them into paragraphs.
- Scrolling through long chats had single late frames ([BloodRunner #81](https://github.com/BloodApps/BloodRunner/issues/81)).

### What `ui` lacks

Mostly **read**. The Linux column is `ui` with the patch.

| Feature | Linux | macOS | Windows |
|---|---|---|---|
| Arabic and mixed text | yes, tested | yes | wrong order, probably |
| Colour emoji | yes, tested | yes | no |
| Input methods | yes, tested | yes | yes |
| Bold, italic, code and links in one paragraph, coloured code | no | no | no |
| Scrolling sideways | no | no | no |
| Tables, long chats | part | part | part |
| Selecting text across messages | no | no | no |
| Text field with several lines, undo | part | yes | not checked |
| Dropping files into the window | no | no | no |
| Copying and pasting pictures and files | no | yes | yes |
| File dialogs, opening links and folders | no | yes | yes |
| Notifications | no | yes | no |
| Screen readers | no | yes | yes |
| Own title bar | no | yes | part |
| Fractional scaling | yes | yes | yes |
| Embedded browser, video, microphone | no | no | no |

Menus, dialogs, tabs, tooltips, pictures, light and dark theme, and shortcuts are there on all three systems.

### wgpu-native

On Linux, `ui` draws through [wgpu-native](https://github.com/gfx-rs/wgpu-native), a library in Rust with the MIT or Apache 2.0 licence. macOS and Windows do not need it. It is linked into the program, so users need no extra file. It adds about 7 MB. `ui.sh` pins the version and its SHA-256. That proves the file does not change. It does not prove what is inside: it is a finished binary that we do not build ourselves.

The maintainer decided on 2026-12-29 that it may stay on Linux for now.

### Before you ship a program

It needs the licence notices of `ui` (`build/deps/LICENSE`), and on Linux of the patch ([`ui-patch/`](../ui-patch)), `wgpu-native` and the Rust libraries in it, FriBidi, xcb-imdkit and the Wayland protocol.

## The patch

`ui.sh` downloads `ui` at a fixed commit, applies [`ui-patch/ui.patch`](../ui-patch/ui.patch) and adds the files in `ui-patch/files/`. Without the patch, `ui` on Linux draws Arabic and mixed text wrong, shows boxes for Chinese and has no input method on X11.

| Part | What it does |
|---|---|
| `br_shape.h` | Orders mixed text (FriBidi) and finds a font for each character (Fontconfig), also for emoji. `ui` itself draws them in colour |
| `br_xim.h` | Input methods on X11, through the XIM protocol and `libxcb-imdkit` |
| `text-input-unstable-v3-*` | Generated files of the Wayland protocol for input methods |
| `ui.patch` | Connects these files to `ui`, sends the Wayland requests at the right time, and keeps fast typing on X11 from losing keys |

`libxcb-imdkit` 1.0.6 has faults of its own. It frees memory twice when it reconnects by itself, so `br_xim.h` reconnects instead. It also loses about 80 bytes for each key event, which cannot be fixed from outside.

A patch is smaller than a copy of `ui` and needs no second repository, as a fork would. The price is that a new release of `ui` can break it. If `ui` takes over these changes, the patch can go. Nobody has offered them yet.

## Move to a new Blood release

`ui` belongs to the Blood release, so both move together. The example moves to 0.0.30.

1. Set `toolchain` in `workspace.blood` and in `window-test/app/workspace.blood`. Replace the three checksums in `setup.sh` with the ones from `SHA256SUMS.txt` in the [release](https://github.com/anomalyco/blood/releases).
2. In `ui.sh`, set `version`, and set `commit` to the commit of that release. This command prints it:

   ```sh
   git ls-remote https://github.com/anomalyco/blood refs/tags/v0.0.30
   ```

   If the README of `ui` names another version of wgpu-native, change `wgpu` and `wgpu_sha256` too.
3. Install it into this repository: `./ui.sh .`. If it says that `ui.patch` does not fit, repair the patch (below).
4. Change our own code. On Linux or macOS, because `blood rewrite --to` does not work on Windows: commit, put the new compiler on your `PATH` with `export PATH="$(./setup.sh):$PATH"`, then run `blood rewrite --to <new> --from <old>` to preview and add `--apply` to write. Always pass `--from`, or the command finds nothing to change and reports no error. Read `UPGRADE.md` of the release in `build/<new>/share/migrations/` for what it cannot do. It does not reach `window-test/app/`, which is an app of its own: change that by hand if step 6 fails there.
5. If `ui` got or lost packages, change the folders in `ui.sh` and the `members` in `window-test/app/workspace.blood` and in this guide.
6. Run `./check.sh`. In the pull request, say that apps must move to the same Blood version when they take the new commit.

### Repair the patch

When the patch does not fit, the new source of `ui` stays in `build/ui-src`. Apply what still fits:

```sh
cd build/ui-src
git apply --reject --directory=pkg/ui ../../ui-patch/ui.patch
```

The parts that failed are in files ending in `.rej`. Make these changes by hand, delete the `.rej` files, then write the new patch and try again:

```sh
git diff --relative=pkg/ui > ../../ui-patch/ui.patch
cd ../..
./ui.sh .
./check.sh
```

Do not run `./ui.sh` before the new patch is written. It deletes `build/ui-src`.

`./check.sh` sees only part of what the patch does (see [above](#checked-here-on-every-change)). Try typing, copy and paste and an input method by hand on X11 and Wayland in an app with a text field.
