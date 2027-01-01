#!/usr/bin/env sh
# Puts the showcase page together with the themes and fonts of this commit and the shared parts of web/: site/build.sh <folder>
set -eu
cd "$(dirname "$0")/.."
out=${1:?usage: site/build.sh <folder>}
mkdir -p "$out/stylesheet" "$out/theme/fonts"
cp site/page.css site/page.js site/_headers "$out/"
cp web/shell.css web/shell.js web/blood.js web/blood-in.js web/blood-logos.js web/sites.js web/menu.js web/movement.js "$out/"
cp -r web/bloody web/logos web/fonts "$out/"
cp stylesheet/themes.css "$out/stylesheet/"
cp theme/fonts/* "$out/theme/fonts/"
node web/showcase.mjs "$out"
