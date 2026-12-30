#!/usr/bin/env bash
# Runs every check, the same way in CI and by hand.
set -euo pipefail
cd "$(dirname "$0")"
PATH="$(./setup.sh):$PATH"

# Blood silently skips files outside the packages in `members`, unless they are named.
while IFS= read -r file; do
  blood check "${file#./}" </dev/null >/dev/null || { echo "${file#./} has an error or is in no package of workspace.blood" >&2; exit 1; }
done < <(find . -path ./build -prune -o -name '*.blood' ! -name package.blood ! -name workspace.blood -print)
# A package without its own `caps` gets every right.
while IFS= read -r manifest; do
  grep -q '^    caps:' "$manifest" || { echo "${manifest#./} has no caps" >&2; exit 1; }
done < <(find . -path ./build -prune -o -name package.blood -print)
# Every app must be able to load theme/: no rights, nothing else to fetch or compile.
grep -Eq '^    caps: \[\][[:space:]]*$' theme/package.blood || { echo "theme/package.blood must have caps: []" >&2; exit 1; }
if grep -Eq '^[[:space:]]*(deps|ffi):' theme/package.blood; then
  echo "theme/package.blood must have no deps and no ffi" >&2; exit 1
fi
blood check
blood lint
blood test
echo "All checks passed"
