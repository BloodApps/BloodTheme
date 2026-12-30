#!/usr/bin/env bash
# Gets `ui` and `theme` from BloodTheme into build/ of this app. An app copies this file, puts the commit
# of BloodTheme in it and runs it before `blood`. See docs/window.md of BloodTheme.
set -euo pipefail
cd "$(dirname "$0")"

# The full commit id. Git checks what it downloads against it.
commit=${BLOODTHEME_COMMIT:?name the commit of BloodTheme here}
url=${BLOODTHEME_URL:-https://github.com/BloodApps/BloodTheme.git}

dir=build/bloodtheme
[ -d "$dir/.git" ] || git init -q "$dir"
git -C "$dir" cat-file -e "$commit^{commit}" 2>/dev/null || git -C "$dir" fetch -q --depth 1 "$url" "$commit"
# Exactly the files of that commit, also when somebody changed them here.
git -C "$dir" -c advice.detachedHead=false checkout -qf "$commit"
git -C "$dir" clean -qfdx
"$dir/ui.sh" "$PWD"
