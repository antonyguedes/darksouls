# /// script
# dependencies = ["numpy", "pillow"]
# ///
"""Burn transition assets (public/media/burn/), read by src/scripts/burn.ts.

For each ignition pattern, a "field" F (480x270, the prologue art's grid): the order in which the page burns
(bright = first).
- <name>-field.png : F itself (8-bit gray); the browser draws the fire front from it
- <name>-mask.png  : 40 frames (8x5 sheet) of what is still there at each step, as a 1-bit alpha mask
Frame k burns every pixel with F > T_k, T_k = 1.03 - 1.06 * k / 39 (same formula as burn.ts).
"rise": the bottom catches first (the hero); "spread": the middle catches first, where the last words burn.

usage: uv run tools/burn_assets.py public/media/burn
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
FW, FH, COLS, ROWS = 480, 270, 8, 5
N = COLS * ROWS
rng = np.random.default_rng(9)


def value_noise(w, h, cell):
    gw, gh = int(np.ceil(w / cell)) + 2, int(np.ceil(h / cell)) + 2
    g = rng.random((gh, gw)).astype(np.float32)
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    x, y = xs / cell, ys / cell
    x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - x0, y - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b = g[y0, x0], g[y0, x0 + 1]
    c, d = g[y0 + 1, x0], g[y0 + 1, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def fbm(w, h, base, octaves=5):
    acc, amp, tot = np.zeros((h, w), np.float32), 1.0, 0.0
    for o in range(octaves):
        acc += value_noise(w, h, max(1.2, base / 2**o)) * amp
        tot += amp
        amp *= 0.55
    return acc / tot


def norm(a):
    return (a - a.min()) / (a.max() - a.min())


ys, xs = np.mgrid[0:FH, 0:FW].astype(np.float32)
noise = norm(fbm(FW, FH, FW / 4.5))
fine = norm(fbm(FW, FH, FW / 18, 3))
cx, cy = 0.5, 0.45  # where the last words burn (the text sits a little above the middle)
dist = np.sqrt(((xs / FW - cx) / 0.5) ** 2 + ((ys / FH - cy) / 0.5) ** 2) / np.sqrt(2)
fields = {
    # the bottom edge catches first and uneven tongues of fire climb the page
    "rise": norm(0.5 * noise + 0.12 * fine + 0.38 * (ys / FH) ** 1.15),
    # the middle catches first (the burning words) and the fire eats outwards
    "spread": norm(0.36 * noise + 0.08 * fine + 0.56 * (1 - dist)),
}

for name, F in fields.items():
    f8 = np.round(F * 255).astype(np.uint8)
    Image.fromarray(f8, "L").save(out / f"{name}-field.png", optimize=True)
    Fq = f8.astype(np.float32) / 255  # what the browser will read
    sheet = np.zeros((FH * ROWS, FW * COLS), np.uint8)
    for k in range(N):
        T = 1.03 - 1.06 * k / (N - 1)
        alive = (Fq <= T).astype(np.uint8)
        if k == 0:
            alive[:] = 1
        if k == N - 1:
            alive[:] = 0
        r, c = divmod(k, COLS)
        sheet[r * FH:(r + 1) * FH, c * FW:(c + 1) * FW] = alive
    img = Image.fromarray(sheet, "P")
    img.putpalette([0, 0, 0, 255, 255, 255])
    img.info["transparency"] = 0
    img.save(out / f"{name}-mask.png", optimize=True, bits=1, transparency=0)
    print(name, "ok")
