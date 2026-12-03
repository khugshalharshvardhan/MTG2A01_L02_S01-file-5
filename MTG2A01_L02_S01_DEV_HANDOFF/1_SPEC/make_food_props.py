"""The food on pages 8–9's last number, cut from those pages' own decorations so the style matches (user, 2026-12-02):
  prop_food_carrot.png  the right-hand carrot of page 8's bottom-left pair (prop_rabbit_garden_edges_v1)
  prop_food_acorn.png   the left acorn of page 9's bottom-left pair (prop_squirrel_woodland_edges_v1)
Each is the connected shape around a seed point, kept by colour so touching grass / rock / the other item stay behind.
    python make_food_props.py"""
import os, colorsys
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(HERE, "art_keyed")

def cut(src, box, seed, keep, name, inner=None):
    im = Image.open(os.path.join(K, src)).convert("RGBA").crop(box)
    A = np.asarray(im).astype(float); H, W = A.shape[:2]
    hsv = np.array([[colorsys.rgb_to_hsv(*(p[:3] / 255)) for p in row] for row in A])
    ok = keep(hsv, A) & (A[..., 3] > 40)
    core = np.asarray(Image.fromarray(((ok & (inner(hsv) if inner else True)) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))) > 127
    b = np.zeros_like(core); sy, sx = seed[1] - box[1], seed[0] - box[0]; st = [(sy, sx)]; b[sy, sx] = True
    while st:
        y, x = st.pop()
        for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
            if 0 <= ny < H and 0 <= nx < W and core[ny, nx] and not b[ny, nx]:
                b[ny, nx] = True; st.append((ny, nx))
    b = (np.asarray(Image.fromarray((b * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 127) & (A[..., 3] > 0) & (ok | (A[..., 3] < 200))
    out = np.zeros_like(A); out[b] = A[b]
    ys, xs = np.where(b); out = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    img = Image.fromarray(out.astype(np.uint8)); img.save(os.path.join(K, name)); print(name, img.size)

# carrot: the two carrots touch with no clear edge between them, so the right one is traced by hand (outline in the
# decoration's own pixels), then kept by colour (no grass below it)
from PIL import ImageDraw
CARROT = [(150, 833), (160, 826), (172, 822), (172, 801), (180, 797), (188, 801), (195, 795), (207, 799), (215, 811), (213, 822),
          (222, 829), (225, 840), (216, 846), (201, 845), (201, 858), (196, 871), (185, 884), (170, 895), (150, 901), (135, 899),
          (130, 888), (132, 872), (136, 860), (142, 848)]
def carrot_cut():
    box = (125, 790, 230, 906)
    im = Image.open(os.path.join(K, "prop_rabbit_garden_edges_v1.webp")).convert("RGBA").crop(box)
    A = np.asarray(im).astype(float)
    m = Image.new("L", im.size, 0); ImageDraw.Draw(m).polygon([(x - box[0], y - box[1]) for x, y in CARROT], fill=255)
    m = np.asarray(m.filter(ImageFilter.MaxFilter(3))) > 127
    hsv = np.array([[colorsys.rgb_to_hsv(*(p[:3] / 255)) for p in row] for row in A])
    yy = np.arange(A.shape[0])[:, None] + box[1]
    grass = (hsv[..., 0] >= .14) & (yy > 860)
    keep = m & ~grass & (A[..., 3] > 0)
    # a smooth silhouette with one continuous outline on the body (the cut along the other carrot left a ragged seam)
    sil = np.asarray(Image.fromarray((keep * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.3))) > 140
    sil = np.asarray(Image.fromarray((sil * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))) > 127
    inner = np.asarray(Image.fromarray((sil * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5))) > 127
    body = (hsv[..., 0] < .13) | (hsv[..., 0] > .95)
    ring = sil & ~inner & body
    A0 = A; A = A.copy(); A[ring, :3] = (196, 84, 24)
    soft = np.asarray(Image.fromarray((sil * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(float)
    near_body = np.asarray(Image.fromarray(((sil & body) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 127
    leafy = (m & ~grass & ~near_body)                         # the leaves keep their own soft edge
    A[..., 3] = np.where(near_body, soft, np.where(leafy, A0[..., 3], 0))
    keep = A[..., 3] > 0
    out = np.zeros_like(A); out[keep] = A[keep]
    ys, xs = np.where(keep & (A[..., 3] > 0)); out = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    img = Image.fromarray(out.astype(np.uint8)); img.save(os.path.join(K, "prop_food_carrot.png")); print("prop_food_carrot.png", img.size)
# carrot_cut()   # page 8's carrot is now the user's own (make_user_g5_art.py)
# acorn: everything but grass green and the grey stones
def acorn(hsv, A):
    return ~(((hsv[..., 0] > .15) & (hsv[..., 0] < .45) & (hsv[..., 1] > .25)) | (hsv[..., 1] < .12))
cut("prop_squirrel_woodland_edges_v1.webp", (80, 750, 166, 870), (125, 815), acorn, "prop_food_acorn.png")
