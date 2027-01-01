#!/usr/bin/env bash
# Usage: ui.sh <app folder>
# Puts into build/deps of the app: Blood's window library `ui`, with our patch for text and input methods
# on Linux, and the packages of this repository. On Linux it also installs wgpu-native, which `ui` draws
# with, and writes build/cc/clang. docs/window.md says what an app has to do.
# From BloodRunner, see ui-patch/LICENSE-bloodrunner.
set -euo pipefail
# A git hook exports these, and git would then work on the repository of the app.
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_OBJECT_DIRECTORY GIT_COMMON_DIR
here=$(cd "$(dirname "$0")" && pwd)
[ $# = 1 ] && [ -f "$1/workspace.blood" ] || { echo "Usage: ui.sh <folder of the app, with its workspace.blood>" >&2; exit 1; }
cd "$1"

# The packages of this repository that go to the app. Their version is the commit of this checkout.
packages_here="theme controls signin"
# The Blood release that `ui` belongs to, and its commit. Change both together.
version=0.0.30
commit=c28f09053cb2fdabfd3bd6ee6aa8222ad3614309
wgpu=29.0.1.1
wgpu_sha256=95a4d90c071005a98d03eab348beaa6b07e16eb00d1dcdb9f8348f75eb97ec5a

toolchain=$(sed -n 's/^ *toolchain: *"\([^"]*\)".*/\1/p' workspace.blood)
[ "$toolchain" = "$version" ] || { echo "ui.sh brings the \`ui\` of Blood $version, but workspace.blood in $PWD has toolchain \"$toolchain\". Use a commit of BloodTheme for your Blood version, or change the toolchain." >&2; exit 1; }

hash() { if command -v sha256sum >/dev/null; then sha256sum "$@"; else shasum -a 256 "$@"; fi; }
# The hash of the names and contents of the files in folder $1, without .installed and the folders named after it.
files_hash() {
  [ -d "$1" ] || return 0
  (
    cd "$1"; shift
    skip=(! -name .installed)
    for folder in "$@"; do skip+=(! -path "./$folder/*"); done
    # One process for all files: Git Bash is slow at starting them.
    if command -v sha256sum >/dev/null; then sum=(sha256sum); else sum=(shasum -a 256); fi
    find . -type f "${skip[@]}" -print0 | LC_ALL=C sort -z | xargs -0 "${sum[@]}" | hash
  )
}
# .installed holds what was installed from and the hash of what came out, so that changed files are replaced.
want="$commit $(cd "$here" && cat ui.sh ui-patch/ui.patch $(find ui-patch/files -type f | LC_ALL=C sort) | hash)"
if [ "$(cat build/deps/.installed 2>/dev/null)" != "$want $(files_hash build/deps $packages_here)" ]; then
  echo "Installing the Blood package ui" >&2
  rm -rf build/deps build/ui-src
  git init -q build/ui-src
  (
    cd build/ui-src
    # Never the repository of the app around it, and no hook of yours.
    git() { command git --git-dir=.git --work-tree=. -c core.hooksPath=.git/no-hooks "$@"; }
    git config core.autocrlf false
    git config core.longpaths true
    # Through stdin, because Git Bash would turn arguments like /pkg/ui/ into Windows paths.
    git sparse-checkout set --no-cone --stdin <<'END'
/LICENSE
/pkg/abi/
/pkg/color/
/pkg/gpu/
/pkg/motion/
/pkg/ui/
!/pkg/ui/android/
!/pkg/ui/app/
!/pkg/ui/desktop/
!/pkg/ui/examples/
!/pkg/ui/terminal/
!/pkg/ui/web/
!*_tests.blood
END
    # Git checks the content against the commit id. Give up when the download stands still, also in checkout.
    git config http.lowSpeedLimit 1000
    git config http.lowSpeedTime 60
    git fetch -q --depth 1 --filter=blob:none https://github.com/anomalyco/blood "$commit"
    git -c advice.detachedHead=false checkout -q "$commit"
    git apply --directory=pkg/ui "$here/ui-patch/ui.patch" || { echo "ui-patch/ui.patch does not fit this version of ui" >&2; exit 1; }
  )
  cp -R "$here/ui-patch/files/." build/ui-src/pkg/ui/
  mv build/ui-src/LICENSE build/ui-src/pkg/
  mv build/ui-src/pkg build/deps
  rm -rf build/ui-src
  echo "$want $(files_hash build/deps $packages_here)" > build/deps/.installed
fi
# Copied on every run, so that a new checkout of this repository arrives in the app.
for package in $packages_here; do
  rm -rf "build/deps/$package"
  cp -R "$here/$package" "build/deps/$package"
  find "build/deps/$package" -name '*_tests.blood' -exec rm {} +
  # In this repository `ui` and `motion` come from Blood itself. In an app they are the ones in build/deps.
  sed -e 's/, source: \.Blood, allow_ffi: true, allow_callbacks: \[[^]]*\]/, allow_ffi: true/' -e 's/, source: \.Blood }/ }/' "$here/$package/package.blood" > "build/deps/$package/package.blood"
  cp "$here/LICENSE" "build/deps/$package/"
done
# BLOOD_NO_WINDOW=1 is for checks that need the packages, because workspace.blood lists them, but no window.
[ "$(uname -s)" = Linux ] && [ -z "${BLOOD_NO_WINDOW:-}" ] || exit 0

packages="libwayland-dev libxcb1-dev libxcb-randr0-dev libxcb-imdkit-dev libxkbcommon-dev libfreetype-dev libharfbuzz-dev libfontconfig-dev libfribidi-dev"
missing() { ! pkg-config --exists wayland-client xcb xcb-randr xkbcommon freetype2 harfbuzz fontconfig fribidi 2>/dev/null; }
if missing || { [ "${CI:-}" = true ] && ! pkg-config --exists xcb-imdkit; }; then
  # GitHub sets CI. Nobody else gets packages installed without asking.
  if [ "${CI:-}" = true ]; then
    # The mirror is sometimes very slow. A new connection helps, and apt continues where it stopped.
    apt() { sudo timeout 180 apt-get -q "$@" >&2; }
    apt update || apt update
    ci="$packages clang-19 lld-19 unzip pkg-config xvfb weston xdotool xclip mesa-vulkan-drivers fonts-inter fonts-noto-core fonts-wqy-microhei fonts-noto-color-emoji"
    for _ in 1 2 3; do apt install -y --no-install-recommends --download-only $ci && break; done
    apt install -y --no-install-recommends $ci
  else
    echo "The window needs development packages:
  Ubuntu, Debian: sudo apt install $packages clang-19 lld-19 unzip pkg-config
  Arch, CachyOS:  sudo pacman -S --needed clang lld wayland libxcb xcb-imdkit libxkbcommon freetype2 harfbuzz fontconfig fribidi unzip pkgconf" >&2
    exit 1
  fi
fi
pkg-config --exists xcb-imdkit || echo "Without libxcb-imdkit-dev (Arch: xcb-imdkit) the window has no input methods on X11." >&2

if [ "$(cat "build/wgpu-$wgpu/.installed" 2>/dev/null)" != "$wgpu_sha256 $(files_hash "build/wgpu-$wgpu")" ]; then
  echo "Installing wgpu-native $wgpu" >&2
  tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
  curl -fsSL --retry 3 --speed-limit 1000 --speed-time 60 -o "$tmp/w.zip" "https://github.com/gfx-rs/wgpu-native/releases/download/v$wgpu/wgpu-linux-x86_64-release.zip"
  sum=$(hash < "$tmp/w.zip")
  [ "${sum%% *}" = "$wgpu_sha256" ] || { echo "wgpu-native does not match its checksum in ui.sh" >&2; exit 1; }
  rm -rf build/wgpu-*; mkdir -p "build/wgpu-$wgpu"
  unzip -q "$tmp/w.zip" -d "build/wgpu-$wgpu"
  # Only the static library stays, so the program needs no extra file.
  rm "build/wgpu-$wgpu/lib/libwgpu_native.so"
  echo "$wgpu_sha256 $(files_hash "build/wgpu-$wgpu")" > "build/wgpu-$wgpu/.installed"
fi

# `ui` needs #embed, so Clang 19 or newer.
for cc in ${BLOOD_WINDOW_CC:-clang clang-19 clang-20 clang-21 clang-22}; do
  if printf '#if __clang_major__ < 19\n#error\n#endif\n' | "$cc" -E - >/dev/null 2>&1; then break; fi
  cc=
done
[ -n "$cc" ] || { echo "${BLOOD_WINDOW_CC:-clang} is missing or too old. The window needs Clang 19 or newer. Ubuntu 24.04: sudo apt install clang-19 lld-19" >&2; exit 1; }
mkdir -p build/cc
printf '#!/bin/sh\nexec %s -DUI_LINUX_HAS_WGPU=1 -I"%s/include" -L"%s/lib" "$@"\n' "$cc" "$PWD/build/wgpu-$wgpu" "$PWD/build/wgpu-$wgpu" > build/cc/clang.new
chmod +x build/cc/clang.new
# Blood keys its caches on this file, so replace it only when it changed.
cmp -s build/cc/clang.new build/cc/clang || mv build/cc/clang.new build/cc/clang
