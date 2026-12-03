"""Page 7's branch = the same branch as page 8's top-left (prop_rabbit_garden_edges_v1, user, 2026-12-02), mirrored
so it reaches in from the right; its tip leaf is drawn big, for the grasshopper to land on.
    python make_g4_branch.py -> art_keyed/prop_branch_g4.png, art_keyed/prop_branch_g4_leaf.png (+ placement numbers)"""
import os, colorsys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(HERE, "art_keyed")
src = Image.open(os.path.join(K, "prop_rabbit_garden_edges_v1.webp")).convert("RGBA")
S = 2                                                     # work at twice the source size (it is shown about that big)
br = src.crop((0, 0, 271, 177))
A = np.asarray(br).copy(); A0 = A.copy().astype(float)
A[0:16, 60:100, 3] = 0                                    # the twig cut by the picture's top edge: trimmed to the leaves
# the tip leaf: the connected green shape around its middle (x 220, y 70), with its soft edge pixels
H_, W_ = A.shape[:2]
hsv = np.array([[colorsys.rgb_to_hsv(*(p[:3] / 255)) for p in row] for row in A.astype(float)])
green = (hsv[..., 0] > .12) & (hsv[..., 0] < .42) & (hsv[..., 1] > .25) & (A[..., 3] > 20)
from PIL import ImageFilter
core = np.asarray(Image.fromarray((green * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(7))) > 127   # leaves that touch come apart
blob = np.zeros_like(green); stack = [(70, 220)]; blob[70, 220] = True
while stack:
    y, x = stack.pop()
    for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
        if 0 <= ny < H_ and 0 <= nx < W_ and core[ny, nx] and not blob[ny, nx]:
            blob[ny, nx] = True; stack.append((ny, nx))
blob = (np.asarray(Image.fromarray((blob * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 127) & green   # back to full size
grow = np.asarray(Image.fromarray((blob * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 127
edge = grow & ~blob & (hsv[..., 0] > .13) & (hsv[..., 0] < .45) & (A[..., 3] > 0)        # its soft green outline, never the brown branch
mask = blob | edge
ys, xs = np.where(mask); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
leaf = np.zeros_like(A); leaf[mask] = A[mask]; leaf = leaf[box[1]:box[3], box[0]:box[2]].astype(float)
A[mask, 3] = 0                                            # take it off the branch; it comes back big
print("tip leaf box", box, int(blob.sum()), "px")
brown = (hsv[..., 0] < .1) & (hsv[..., 1] > .3)
LEAF_TURN = 200                                           # degrees counter-clockwise
branch = Image.fromarray(A).transpose(Image.FLIP_LEFT_RIGHT).resize((271 * S, 177 * S), Image.LANCZOS)
# the big leaf is the branch's own bottom-right leaf (x 210..263, y 103..147), which stands clear of the branch, so its
# edge is perfect; enlarged, it is turned to lie along the branch's tip (base on the right, tip pointing left)
def clean_leaf(y0, x0):
    b = np.zeros_like(core); st = [(y0, x0)]; b[y0, x0] = True
    while st:
        y, x = st.pop()
        for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
            if 0 <= ny < H_ and 0 <= nx < W_ and core[ny, nx] and not b[ny, nx]:
                b[ny, nx] = True; st.append((ny, nx))
    b = (np.asarray(Image.fromarray((b * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 127) & (A0[..., 3] > 0) & ~brown
    ys, xs = np.where(b); out = np.zeros_like(A0); out[b] = A0[b]
    return out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
leaf = clean_leaf(125, 235)
big = Image.fromarray(leaf.astype(np.uint8)).rotate(LEAF_TURN, resample=Image.BICUBIC, expand=True)
BIG = 2.2
big = big.crop(big.getbbox()); big = big.resize((int(big.width * S * BIG), int(big.height * S * BIG * .78)), Image.LANCZOS)   # a little flatter: a leaf to stand on
branch.save(os.path.join(K, "prop_branch_g4.png")); big.save(os.path.join(K, "prop_branch_g4_leaf.png"))
# where the leaf's base sat on the branch (mirrored, x2): its right end, lower part
bx = (271 - box[0]) * S; by = box[3] * S
print(f"branch {branch.size}  leaf {big.size}  leaf base on branch at ({bx},{by})")
