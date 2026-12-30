#!/usr/bin/env bash
# Gets `ui` and `theme` from BloodTheme into build/ of this app. An app copies this file, puts the commit
# of BloodTheme in it and runs it before `blood`. See docs/window.md of BloodTheme.
set -euo pipefail
cd "$(dirname "$0")"

# The full commit id. Git checks what it downloads against it.
commit=${BLOODTHEME_COMMIT:?name the commit of BloodTheme here}
url=${BLOODTHEME_URL:-https://github.com/BloodApps/BloodTheme.git}

# A git hook exports these, and git would then work on the repository of the app.
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_OBJECT_DIRECTORY GIT_COMMON_DIR

dir=build/bloodtheme
# Always names the repository: without that, git uses the one of the app when build/bloodtheme/.git is broken.
# The hooks path does not exist, so no hook of yours runs.
theirs() { git -C "$dir" --git-dir=.git --work-tree=. -c core.hooksPath=.git/no-hooks "$@"; }
if ! theirs rev-parse --git-dir >/dev/null 2>&1; then
  rm -rf "$dir"
  git init -q "$dir"
fi
theirs cat-file -e "$commit^{commit}" 2>/dev/null || theirs fetch -q --depth 1 "$url" "$commit"
# Exactly the files of that commit, also when somebody changed them here.
theirs -c advice.detachedHead=false checkout -qf "$commit"
theirs clean -qfdx
"$dir/ui.sh" "$PWD"
