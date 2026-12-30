#!/usr/bin/env bash
# Installs the Blood compiler named in workspace.blood and prints its folder.
# To call blood yourself: export PATH="$(./setup.sh):$PATH"
set -euo pipefail
cd "$(dirname "$0")"

version=$(sed -n 's/^ *toolchain: *"\([^"]*\)".*/\1/p' workspace.blood)
[ -n "$version" ] || { echo "No toolchain version in workspace.blood" >&2; exit 1; }
dir="$PWD/build/$version"
bin="$dir"
# A new version needs new checksums: SHA256SUMS.txt in the release has them.
case "$(uname -sm)" in
  "Linux x86_64")
    file="blood-$version-linux-x86_64.tar.gz"
    sha256=48d8559540831112ae35d5699db990eec5176566eee8e3ac29505fd34e62c1e6 ;;
  "Darwin arm64")
    file="blood-$version-macos-arm64.tar.gz"
    sha256=d057a989731a975d68da322a5cee546b72dff5a0553ae9a7df0bf3cdbe2bf028 ;;
  MINGW*" x86_64" | MSYS*" x86_64")
    file="blood-$version-windows-x86_64.zip"
    sha256=99ce754484151e748bb0a02d67c5e2889c25ba56f1b1a805a28bc4d96d3f3cbb
    bin="$dir/bin" ;;
  *) echo "setup.sh supports x86-64 Linux, a Mac with Apple Silicon, or Git Bash on x86-64 Windows, not $(uname -sm)." >&2; exit 1 ;;
esac

# The marker is written last, so an interrupted install starts again.
if [ ! -f "$dir/.installed" ]; then
  echo "Installing Blood $version" >&2
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  curl -fsSL --retry 3 -o "$tmp/$file" "https://github.com/anomalyco/blood/releases/download/v$version/$file"
  if command -v sha256sum >/dev/null; then sum=$(sha256sum < "$tmp/$file"); else sum=$(shasum -a 256 < "$tmp/$file"); fi
  [ "${sum%% *}" = "$sha256" ] || { echo "$file does not match its checksum in setup.sh" >&2; exit 1; }
  # Unpacked in place: Windows can refuse to rename a folder while a virus scanner reads it.
  rm -rf "$dir"
  mkdir -p "$dir"
  case "$file" in
    # Git Bash has no unzip, but the tar of Windows itself reads zip files.
    *.zip) "$(cygpath -S)/tar.exe" -xf "$(cygpath -w "$tmp/$file")" -C "$(cygpath -w "$dir")" ;;
    *) tar -xzf "$tmp/$file" -C "$dir" ;;
  esac
  touch "$dir/.installed"
fi
echo "$bin"
