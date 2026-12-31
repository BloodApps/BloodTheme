#!/usr/bin/env python3
"""Rebuilds theme/fonts/ from the Google Fonts repository at a fixed commit.

Needs fontTools 4 (`pip install fonttools`). Fonts that come as static files are copied
unchanged. Variable fonts are fixed to one weight (and width), because Blood's window
library cannot choose a weight inside a font file. None of those has a Reserved Font Name,
so the SIL Open Font License allows this under the same name.
"""

import hashlib
import pathlib
import tempfile
import urllib.parse
import urllib.request

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

COMMIT = "d50d12f162efc7bde4ce60f64b03949c56c9f317"
OUT = pathlib.Path(__file__).resolve().parent.parent / "theme" / "fonts"

# Folder in google/fonts, licence name, and the files to make: name -> (source file, axes).
FONTS = [
    ("inter", "Inter", {f"Inter-{n}": ("Inter[opsz,wght].ttf", {"wght": w, "opsz": 14}) for n, w in (("Regular", 400), ("SemiBold", 600))}),
    ("jetbrainsmono", "JetBrainsMono", {"JetBrainsMono-Regular": ("JetBrainsMono[wght].ttf", {"wght": 400})}),
    ("atkinsonhyperlegiblenext", "AtkinsonHyperlegibleNext", {f"AtkinsonHyperlegibleNext-{n}": ("AtkinsonHyperlegibleNext[wght].ttf", {"wght": w}) for n, w in (("Regular", 400), ("Bold", 700))}),
    ("atkinsonhyperlegiblemono", "AtkinsonHyperlegibleMono", {"AtkinsonHyperlegibleMono-Regular": ("AtkinsonHyperlegibleMono[wght].ttf", {"wght": 400})}),
    # No theme uses it: Google asks for it on its sign-in button (`controls.sign_in_button`).
    # opsz 17 is the smallest size the file has, the nearest to the 14 point words of the button.
    ("googlesans", "GoogleSans", {"GoogleSans-Medium": ("GoogleSans[GRAD,opsz,wght].ttf", {"wght": 500, "opsz": 17, "GRAD": 0})}),
]


def fetch(folder, name, cache):
    target = cache / name
    if not target.exists():
        url = f"https://raw.githubusercontent.com/google/fonts/{COMMIT}/ofl/{folder}/{urllib.parse.quote(name)}"
        with urllib.request.urlopen(url, timeout=60) as response:
            target.write_bytes(response.read())
    return target


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for folder, licence, files in FONTS:
            cache = pathlib.Path(tmp) / folder
            cache.mkdir()
            (OUT / f"{licence}-OFL.txt").write_bytes(fetch(folder, "OFL.txt", cache).read_bytes())
            for name, (source, axes) in files.items():
                path = fetch(folder, source, cache)
                out = OUT / f"{name}.ttf"
                if axes is None:
                    out.write_bytes(path.read_bytes())
                    continue
                # Keep the time stamp of the source, so that the same input gives the same file.
                font = TTFont(path, recalcTimestamp=False)
                instancer.instantiateVariableFont(font, axes, inplace=True)
                font["OS/2"].usWeightClass = axes["wght"]
                font.save(out)
    for path in sorted(OUT.glob("*.ttf")):
        print(hashlib.sha256(path.read_bytes()).hexdigest()[:16], path.stat().st_size, path.name)


if __name__ == "__main__":
    main()
