"""Page 7's branch, cut from the user's own reference screen (art_user_src/page7_reference.png, 2026-12-03):
the wooden branch reaching in from the right edge, two twigs (up / down) with a pair of small leaves each,
and the big outlined leaf at its tip that the grasshopper lands on.
The light page background is keyed out (alpha from the distance to the page colour, then un-mixed), and the
big leaf is split off onto its own layer so it can sway. Both layers share ONE canvas, so they line up at 0,0.
    python make_g4_branch_ref.py -> art_keyed/prop_branch_g4_ref.png, art_keyed/prop_branch_g4_ref_leaf.png"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(HERE, "art_keyed")
src = Image.open(os.path.join(HERE, "art_user_src", "page7_reference.png")).convert("RGB")
BOX = (1270, 350, 1774, 580)                    # the branch in the 1774 x 887 reference (the strip card ends at x 1275)
A = np.asarray(src.crop(BOX)).astype(float)
BG = np.array([237., 245., 254.])               # the page colour around the branch (sampled)
dist = np.sqrt(((A - BG) ** 2).sum(-1))
alpha = np.clip((dist - 26) / 70, 0, 1)         # 26: the white strip card and the soft shadow stay out
a = np.maximum(alpha, 1e-3)[..., None]
rgb = np.clip((A - (1 - a) * BG) / a, 0, 255)   # un-mix the page colour from the anti-aliased edge
rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)

H, W = alpha.shape
ys, xs = np.mgrid[0:H, 0:W]
# the big leaf: left of its stalk (x 1466) and below the upper twig's leaves (y 418), in reference pixels
leaf_mask = ((xs + BOX[0]) < 1466) & ((ys + BOX[1]) > 418) & (rgb[..., 1] > rgb[..., 0] + 8)   # green only: the twig's brown stem stays on the branch
leaf = rgba.copy(); leaf[~leaf_mask, 3] = 0
wood = rgba.copy(); wood[leaf_mask, 3] = 0

# trim both to the union of what is drawn, keeping them on one canvas
drawn = rgba[..., 3] > 8
yy, xx = np.where(drawn); crop = (xx.min(), yy.min(), xx.max() + 1, yy.max() + 1)
Image.fromarray(wood).crop(crop).save(os.path.join(K, "prop_branch_g4_ref.png"))
Image.fromarray(leaf).crop(crop).save(os.path.join(K, "prop_branch_g4_ref_leaf.png"))
lm = leaf[..., 3] > 8; ly, lx = np.where(lm)
print("canvas", (crop[2] - crop[0], crop[3] - crop[1]),
      "leaf box", (lx.min() - crop[0], ly.min() - crop[1], lx.max() - crop[0], ly.max() - crop[1]),
      "stalk", (1466 - BOX[0] - crop[0], 458 - BOX[1] - crop[1]))
