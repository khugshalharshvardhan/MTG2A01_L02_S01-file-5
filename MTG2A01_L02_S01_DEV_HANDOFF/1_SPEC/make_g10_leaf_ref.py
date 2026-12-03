"""Page 10's leaf, cut from the user's own reference screen (art_user_src/page10_reference.png, 2026-12-03):
the light-green leaf with a brown stalk that waits on box 100 for the earthworm. The page colour (and the white
strip card under its lower edge) is keyed out: alpha from the distance to the page colour, then un-mixed.
    python make_g10_leaf_ref.py -> art_keyed/prop_leaf_g10_ref.png (+ its box in reference px)"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(HERE, "art_keyed")
src = Image.open(os.path.join(HERE, "art_user_src", "page10_reference.png")).convert("RGB")
BOX = (1185, 350, 1360, 462)
A = np.asarray(src.crop(BOX)).astype(float)
ys, xs = np.mgrid[0:A.shape[0], 0:A.shape[1]]
# below y 444 the leaf lies over the white strip card, above it over the page
BG = np.where(((ys + BOX[1]) >= 444)[..., None], np.array([252., 254., 255.]), np.array([238., 246., 254.]))
dist = np.sqrt(((A - BG) ** 2).sum(-1))
alpha = np.clip((dist - 22) / 70, 0, 1)
a = np.maximum(alpha, 1e-3)[..., None]
rgb = np.clip((A - (1 - a) * BG) / a, 0, 255)
rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)
yy, xx = np.where(alpha > .03); crop = (xx.min(), yy.min(), xx.max() + 1, yy.max() + 1)
Image.fromarray(rgba).crop(crop).save(os.path.join(K, "prop_leaf_g10_ref.png"))
print("leaf box (reference px)", (crop[0] + BOX[0], crop[1] + BOX[1], crop[2] + BOX[0], crop[3] + BOX[1]))
