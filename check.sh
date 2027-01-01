#!/usr/bin/env bash
# Runs every check, the same way in CI and by hand.
set -euo pipefail
cd "$(dirname "$0")"
PATH="$(./setup.sh):$PATH"

# The workspace first: the checks of the single files below then reuse its results, which is much faster.
blood check
# Blood silently skips files outside the packages in `members`, unless they are named.
# window-test/app is an app of its own, checked by window-test/run.sh.
while IFS= read -r file; do
  blood check "${file#./}" </dev/null >/dev/null || { echo "${file#./} has an error or is in no package of workspace.blood" >&2; exit 1; }
done < <(find . \( -path ./build -o -path ./window-test \) -prune -o -name '*.blood' ! -name package.blood ! -name workspace.blood -print)
# A package without its own `caps` gets every right.
while IFS= read -r manifest; do
  grep -q '^    caps:' "$manifest" || { echo "${manifest#./} has no caps" >&2; exit 1; }
done < <(find . -path ./build -prune -o -name package.blood -print)
# Every app must be able to load theme/: no rights, nothing else to fetch or compile.
grep -Eq '^    caps: \[\][[:space:]]*$' theme/package.blood || { echo "theme/package.blood must have caps: []" >&2; exit 1; }
if grep -Eq '^[[:space:]]*(deps|ffi):' theme/package.blood; then
  echo "theme/package.blood must have no deps and no ffi" >&2; exit 1
fi
blood lint
blood test
# An app outside this repository gets the window library with ui.sh and opens a window with the player bar.
window-test/run.sh
echo "All checks passed"
