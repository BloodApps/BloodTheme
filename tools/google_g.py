#!/usr/bin/env python3
"""Writes controls/brand_logo_google.blood, Google's "G", from Google's own button files.

Usage: google_g.py <unpacked signin-assets.zip of https://developers.google.com/identity/branding-guidelines>

Needs Pillow (`pip install pillow`). The outline is the mask path of the square icon button in
"Android + Web/SVG", unchanged. The SVG makes the colours with a conic gradient and blurred
ellipses, which `ui` cannot draw, so they are read from "PNG @4x" of the same button: a grid of
colours is fitted to the pixels that lie wholly inside the letter (least squares, bilinear
between the grid points). Those are the pixels that the light and the dark button share.
"""

import pathlib
import re
import sys

from PIL import Image

OUT = pathlib.Path(__file__).resolve().parent.parent / "controls" / "brand_logo_google.blood"
# The letter lies in the square from 10 to 30 of the button of 40 by 40. The PNG has 4 pixels a unit.
ORIGIN, SIDE, SCALE = 10, 20, 4
# Intervals of the colour grid along a side.
N = 16
# Pulls neighbouring grid points together a little, which also sets those away from the letter.
SMOOTH = 0.02


def button(base, folder, mode, ending):
    name = f"Theme={mode}, Show text=No, Shape=Square, Platform=Android+Web{ending}"
    return base / "Android + Web" / folder / mode / name


def inside_pixels(base):
    light, dark = (Image.open(button(base, "PNG @4x", m, "@4x.png")).convert("RGB") for m in ("Light", "Dark"))
    out = []
    for y in range(ORIGIN * SCALE, (ORIGIN + SIDE) * SCALE):
        for x in range(ORIGIN * SCALE, (ORIGIN + SIDE) * SCALE):
            a, b = light.getpixel((x, y)), dark.getpixel((x, y))
            if a != (255, 255, 255) and max(abs(i - j) for i, j in zip(a, b)) <= 1:
                out.append(((x + 0.5) / SCALE - ORIGIN, (y + 0.5) / SCALE - ORIGIN, a))
    return out


def weights(u, v):
    step = SIDE / N
    i, j = min(int(u / step), N - 1), min(int(v / step), N - 1)
    fu, fv = u / step - i, v / step - j
    k = j * (N + 1) + i
    return ((k, (1 - fu) * (1 - fv)), (k + 1, fu * (1 - fv)), (k + N + 1, (1 - fu) * fv), (k + N + 2, fu * fv))


def fit(pixels):
    side = N + 1
    a = [{} for _ in range(side * side)]
    b = [[0.0] * 3 for _ in a]
    for u, v, colour in pixels:
        w = weights(u, v)
        for k, p in w:
            for m, q in w:
                a[k][m] = a[k].get(m, 0.0) + p * q
            for c in range(3):
                b[k][c] += p * colour[c]
    for k in range(side * side):
        i, j = k % side, k // side
        for x, y in ((i + 1, j), (i, j + 1), (i - 1, j), (i, j - 1)):
            if 0 <= x < side and 0 <= y < side:
                a[k][k] = a[k].get(k, 0.0) + SMOOTH
                a[k][y * side + x] = a[k].get(y * side + x, 0.0) - SMOOTH
    out = [[128.0] * 3 for _ in a]
    for _ in range(1500):
        for k, row in enumerate(a):
            for c in range(3):
                out[k][c] += 1.6 * (b[k][c] - sum(p * out[m][c] for m, p in row.items())) / row[k]
    return [[min(255, max(0, round(v))) for v in colour] for colour in out]


def main():
    base = pathlib.Path(sys.argv[1])
    paths = set()
    for mode in ("Light", "Dark"):
        svg = button(base, "SVG", mode, ".svg").read_text()
        paths.add(re.search(r'<mask id="mask0.*?<path d="([^"]+)"', svg, re.S).group(1))
    (path,) = paths
    if not re.fullmatch(r"[MLHVCZ0-9. \-]+", path):
        sys.exit("The path has commands that brand_logo.blood does not know.")
    pixels = inside_pixels(base)
    grid = fit(pixels)
    errors = sorted(
        abs(sum(p * grid[k][c] for k, p in weights(u, v)) - colour[c]) for u, v, colour in pixels for c in range(3)
    )
    print(f"{len(pixels)} pixels, difference of the grid in steps of 255: mean {sum(errors) / len(errors):.2f}, "
          f"99% {errors[int(0.99 * len(errors))]:.2f}, largest {errors[-1]:.2f}")

    pieces = re.findall(r".{1,90}(?=[MLHVCZ]|$)", path)
    assert "".join(pieces) == path
    colours = [f"0x{r:02x}{g:02x}{b:02x}" for r, g, b in grid]
    rows = [", ".join(colours[i : i + N + 1]) for i in range(0, len(colours), N + 1)]
    OUT.write_text(
        "// Written by tools/google_g.py from Google's button files. Do not edit.\n"
        "// The \"G\" is a trademark of Google LLC, see brand_logo.blood.\n"
        "namespace controls\n\n"
        "// The outline of the \"G\", on the button of 40 by 40 of Google's icon file.\n"
        f"priv const GOOGLE_PATH: [str; {len(pieces)}] = [\n"
        + "".join(f'    "{p}",\n' for p in pieces)
        + "]\n\n"
        "// The colours of the \"G\": rows from the top, each from the left, on a grid over its square.\n"
        f"priv const GOOGLE_GRID: u64 = {N}\n"
        f"priv const GOOGLE_COLOURS: [u32; {len(colours)}] = [\n"
        + "".join(f"    {row},\n" for row in rows)
        + "]\n"
    )


if __name__ == "__main__":
    main()
