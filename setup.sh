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
    sha256=634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab ;;
  "Darwin arm64")
    file="blood-$version-macos-arm64.tar.gz"
    sha256=302e8fa1c7cdf15822870f8c4577eb7fd1f4796f06beedba6f545f2ac55007ed ;;
  MINGW*" x86_64" | MSYS*" x86_64")
    file="blood-$version-windows-x86_64.zip"
    sha256=cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec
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
