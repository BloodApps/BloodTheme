#!/usr/bin/env sh
# Puts the showcase page together with the themes and fonts of this commit and the shared parts of web/: site/build.sh <folder>
set -eu
cd "$(dirname "$0")/.."
out=${1:?usage: site/build.sh <folder>}
mkdir -p "$out/stylesheet" "$out/theme/fonts" "$out/bloody"
cp site/index.html site/page.css site/page.js site/favicon.svg site/_headers "$out/"
cp web/blood.js web/blood-in.js web/blood-logos.js web/sites.js "$out/"
cp web/bloody/* "$out/bloody/"
cp stylesheet/themes.css "$out/stylesheet/"
cp theme/fonts/* "$out/theme/fonts/"
