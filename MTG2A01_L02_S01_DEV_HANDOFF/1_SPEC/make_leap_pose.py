"""Derive टप्पू's mid-air "legs spread" frame from the sitting sprite (no second pose exists).
Everything below the hip line is warped: stretched downward and fanned out sideways, back feet trailing
behind (left, since he faces right). The head and body above the hips are untouched.
    python make_leap_pose.py  ->  art_keyed/lesson_frog_leap.png (same width scale as lesson_frog)"""
import os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
src = np.asarray(Image.open(os.path.join(HERE, "art_keyed", "lesson_frog.webp")).convert("RGBA")).astype(np.float32)
H, W = src.shape[:2]
HIP = .50 * H            # rows above this stay as they are
STRETCH = 1.75           # the legs get this much longer
SPREAD = 1.05            # the feet fan out this much wider at the bottom
TRAIL = .16 * W          # and the whole lower part trails back by this much at the feet
CX = .52 * W
PADX, PADB = int(.36 * W), int((STRETCH - 1) * (H - HIP)) + 8
OW, OH = W + 2 * PADX, H + PADB
ys, xs = np.mgrid[0:OH, 0:OW].astype(np.float32)
x = xs - PADX
t = np.clip((ys - HIP) / (OH - HIP), 0, 1)                 # 0 at the hips, 1 at the stretched feet
t = t * t * (3 - 2 * t)                                    # ease, so the hips stay joined to the body
sy = np.where(ys < HIP, ys, HIP + (ys - HIP) / STRETCH)
sx = CX + (x - CX + TRAIL * t) / (1 + SPREAD * t)
def sample(img, X, Y):
    X0 = np.clip(np.floor(X).astype(int), 0, W - 2); Y0 = np.clip(np.floor(Y).astype(int), 0, H - 2)
    fx = (X - X0)[..., None]; fy = (Y - Y0)[..., None]
    a = img[Y0, X0] * (1 - fx) + img[Y0, X0 + 1] * fx
    b = img[Y0 + 1, X0] * (1 - fx) + img[Y0 + 1, X0 + 1] * fx
    out = a * (1 - fy) + b * fy
    out[(X < 0) | (X > W - 1) | (Y < 0) | (Y > H - 1)] = 0
    return out
out = sample(src, sx, sy).clip(0, 255).astype(np.uint8)
im = Image.fromarray(out, "RGBA")
im.save(os.path.join(HERE, "art_keyed", "lesson_frog_leap.png"))
print("lesson_frog_leap.png", im.size, f"-> MTG_LEAP_CANVAS = {OW} / {W} in mtg_modules.js")
