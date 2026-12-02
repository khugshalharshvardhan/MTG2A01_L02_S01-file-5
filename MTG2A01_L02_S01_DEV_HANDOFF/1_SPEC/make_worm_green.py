"""G7's earthworm in green (SME, 2026-12-02): only the salmon body turns green (shading kept); the cap, the
brown eyes, the pink cheeks and the red mouth stay as drawn.
    python make_worm_green.py  ->  art_keyed/lesson_earthworm_green.png"""
import os, colorsys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(HERE, "art_keyed")
im = Image.open(os.path.join(K, "lesson_earthworm_cute.webp")).convert("RGBA")
A = np.asarray(im).astype(np.float32) / 255
out = A.copy(); H, W = A.shape[:2]; n = 0
EYES = [(812, 262), (978, 232)]                             # the two eyes' centres, sprite px (1297×696)
for y in range(H):
    for x in range(W):
        r, g, b, a = A[y, x]
        if a < .05: continue
        h, s, v = colorsys.rgb_to_hsv(r, g, b)
        eye = any((x - ex) ** 2 / 62 ** 2 + (y - ey) ** 2 / 70 ** 2 < 1 for ex, ey in EYES)
        if .015 <= h <= .11 and s > .25 and v > .45 and not (eye and s > .5 and v < .8):   # the salmon body; the brown eyes, cheeks, mouth and cap stay
            out[y, x, :3] = colorsys.hsv_to_rgb(.29 + (h - .05) * .6, min(1, s * .92), v * .96); n += 1
Image.fromarray((out * 255).clip(0, 255).astype(np.uint8), "RGBA").save(os.path.join(K, "lesson_earthworm_green.png"))
print("lesson_earthworm_green.png", n, "px recoloured")
