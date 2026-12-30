#!/usr/bin/env bash
# Opens a window with the player bar in an app outside this repository that gets `ui`, `theme` and
# `controls` the way a real app does: app/get-library.sh fetches a commit of this repository and runs ui.sh. check.sh calls this.
# Needs `blood` on the PATH.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
repo=$(dirname "$here")
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_OBJECT_DIRECTORY GIT_COMMON_DIR
tmp=$(mktemp -d)
# Out of the folder first: Windows cannot delete the current one, and that must not fail a passed run.
trap 'cd /; rm -rf "$tmp" || true' EXIT
app="$tmp/app"
cp -R "$here/app" "$app"

# The app fetches a commit. Uncommitted changes go into one that no branch holds.
commit=$(git -C "$repo" rev-parse HEAD)
if [ -n "$(git -C "$repo" status --porcelain)" ]; then
  tree=$(export GIT_INDEX_FILE="$tmp/index"; git -C "$repo" add -A && git -C "$repo" write-tree)
  commit=$(GIT_AUTHOR_NAME=test GIT_AUTHOR_EMAIL=test@example.invalid GIT_COMMITTER_NAME=test \
    GIT_COMMITTER_EMAIL=test@example.invalid git -C "$repo" commit-tree "$tree" -p HEAD -m "window test")
fi
get_library() { BLOODTHEME_URL="$repo" BLOODTHEME_COMMIT="$commit" bash "$app/get-library.sh"; }
get_library

# get-library.sh must never touch the repository of the app, also when its own folder there is broken or a
# git hook exported the variables of the app.
mine() {
  git -C "$app" -c core.hooksPath=.git/no-hooks -c commit.gpgsign=false \
    -c user.name=test -c user.email=test@example.invalid "$@"
}
mine init -q
echo build/ >"$app/.gitignore"
echo committed >"$app/mine.txt"
mine add -A
mine commit -qm app
echo "not committed" >"$app/mine.txt"
state() { mine rev-parse HEAD; mine status --porcelain; cat "$app/mine.txt" 2>&1; }
before=$(state)
unharmed() { [ "$(state)" = "$before" ] || { echo "get-library.sh changed the repository of the app $1" >&2; exit 1; }; }
rm -rf "$app/build/bloodtheme"
mkdir -p "$app/build/bloodtheme/.git"
get_library
unharmed "when build/bloodtheme/.git is broken"
GIT_DIR="$app/.git" GIT_WORK_TREE="$app" GIT_INDEX_FILE="$app/.git/index" get_library
unharmed "with the variables of a git hook"

cd "$app"
# On Linux ui.sh made a wrapper that knows where wgpu-native is.
if [ -x build/cc/clang ]; then export BLOOD_CC="$PWD/build/cc/clang"; fi
blood check window
blood lint window
case "$(uname -s)" in MINGW* | MSYS*) out=build/window.exe ;; *) out=build/window ;; esac
blood build window.main -o "$out"

has() { local tool; for tool in "$@"; do command -v "$tool" >/dev/null || return 1; done; }
# Ends a program that hangs.
limited() {
  # macOS has no `timeout`.
  if ! has timeout; then perl -e 'alarm 120; exec @ARGV' "$@"; return; fi
  local code=0; timeout 120 "$@" || code=$?
  [ "$code" != 124 ] || echo "Stopped after 120 seconds: $*" >&2
  return "$code"
}
# Runs the window in its own X11 and its own Wayland desktop that nobody sees.
on_both_desktops() {
  local run="$tmp/desktop" code=0
  mkdir -m 700 "$run"
  echo "X11:"
  # xvfb-run breaks on a TMPDIR with spaces.
  XDG_RUNTIME_DIR="$run" WAYLAND_DISPLAY= TMPDIR=/tmp limited xvfb-run -a -s "-screen 0 1280x800x24" "$1" --check
  echo "Wayland:"
  XDG_RUNTIME_DIR="$run" weston --backend=headless --socket=bloodtheme --idle-time=0 >"$run/log" 2>&1 & local weston=$!
  for _ in $(seq 50); do [ -S "$run/bloodtheme" ] && break; sleep 0.1; done
  DISPLAY= XDG_RUNTIME_DIR="$run" WAYLAND_DISPLAY=bloodtheme limited "$1" --check || { code=$?; cat "$run/log" >&2; }
  kill "$weston" 2>/dev/null || true; wait "$weston" 2>/dev/null || true
  return "$code"
}
if [ "$(uname -s)" != Linux ]; then limited "./$out" --check
elif has xvfb-run weston; then on_both_desktops "./$out"
elif [ -n "${CI:-}" ] || [ -z "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]; then
  echo "Cannot test the window: install xvfb and weston, or run this on a desktop" >&2; exit 1
else limited "./$out" --check; fi
echo "The window opened"
