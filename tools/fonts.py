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
    ("archivo", "Archivo", {f"Archivo-{n}": ("Archivo[wdth,wght].ttf", {"wght": w, "wdth": 100}) for n, w in (("Regular", 400), ("Bold", 700))}),
    ("jetbrainsmono", "JetBrainsMono", {"JetBrainsMono-Regular": ("JetBrainsMono[wght].ttf", {"wght": 400})}),
    ("barlow", "Barlow", {"Barlow-Regular": ("Barlow-Regular.ttf", None)}),
    # The headings of Arterial are wider than normal.
    ("anybody", "Anybody", {"Anybody-ExtraBold": ("Anybody[wdth,wght].ttf", {"wght": 800, "wdth": 120})}),
    ("nunito", "Nunito", {f"Nunito-{n}": ("Nunito[wght].ttf", {"wght": w}) for n, w in (("Regular", 400), ("Bold", 700))}),
    ("fredoka", "Fredoka", {"Fredoka-SemiBold": ("Fredoka[wdth,wght].ttf", {"wght": 600, "wdth": 100})}),
    ("dmmono", "DMMono", {"DMMono-Regular": ("DMMono-Regular.ttf", None)}),
    ("figtree", "Figtree", {"Figtree-Regular": ("Figtree[wght].ttf", {"wght": 400})}),
    ("outfit", "Outfit", {f"Outfit-{n}": ("Outfit[wght].ttf", {"wght": w}) for n, w in (("Light", 300), ("Medium", 500))}),
    ("ibmplexmono", "IBMPlexMono", {f"IBMPlexMono-{n}": (f"IBMPlexMono-{n}.ttf", None) for n in ("Regular", "SemiBold")}),
    ("atkinsonhyperlegiblenext", "AtkinsonHyperlegibleNext", {f"AtkinsonHyperlegibleNext-{n}": ("AtkinsonHyperlegibleNext[wght].ttf", {"wght": w}) for n, w in (("Regular", 400), ("Bold", 700))}),
    ("atkinsonhyperlegiblemono", "AtkinsonHyperlegibleMono", {"AtkinsonHyperlegibleMono-Regular": ("AtkinsonHyperlegibleMono[wght].ttf", {"wght": 400})}),
    ("overpass", "Overpass", {f"Overpass-{n}": ("Overpass[wght].ttf", {"wght": w}) for n, w in (("Regular", 400), ("ExtraBold", 800))}),
    ("overpassmono", "OverpassMono", {"OverpassMono-Regular": ("OverpassMono[wght].ttf", {"wght": 400})}),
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
