"""Split the user's carrot-holding rabbit (art_keyed/lesson_rabbit_carrot_hold.webp) for G5's eating animation:
  lesson_rabbit_nocarrot.png   the same rabbit with the carrot painted out (belly diffused in; paws kept)
  prop_carrot_piece.png        the carrot itself, cut out, the gaps behind the paws filled with carrot colour
and print the numbers mtg_modules.js needs (piece offset/size, tip and leaf-base points, fur colour).
    python make_rabbit_eat.py"""
import os, colorsys
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(HERE, "art_keyed")
im = Image.open(os.path.join(K, "lesson_rabbit_carrot_hold.webp")).convert("RGBA")
A = np.asarray(im).astype(np.float32); H, W = A.shape[:2]
hsv = np.array([[colorsys.rgb_to_hsv(*(A[y, x, :3] / 255)) for x in range(W)] for y in range(H)])
h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
alpha = A[..., 3] > 40
yy, xx = np.mgrid[0:H, 0:W]
region = (xx >= 160) & (yy >= 290) & (yy <= 525) & ~((xx < 249) & (yy < 352))   # the carrot and its leaves; never the mouth
orange = (h > .02) & (h < .11) & (s > .55) & (v > .45)
green = (h > .2) & (h < .45) & (s > .35)
core = alpha & region & (orange | green)
def morph(mask, f, n):
    m = Image.fromarray((mask * 255).astype(np.uint8))
    for _ in range(n): m = m.filter(f(3))
    return np.asarray(m) > 127
closed = morph(morph(core, ImageFilter.MaxFilter, 10), ImageFilter.MinFilter, 10) & region   # carrot shape, paw gaps filled
area = morph(closed, ImageFilter.MaxFilter, 6) & region                                     # plus its outline
fur = (s < .3) & (v > .72) & ((h < .16) | (h > .9))                    # cream fur (paws, belly): never carrot
carrot = area & (A[..., 3] > 0) & ~fur                                          # every carrot pixel: body, leaves, pale edges, outline
def hull(mask):                                                       # convex hull of a mask, filled
    pts = sorted(set(map(tuple, np.argwhere(mask)[:, ::-1].tolist())))
    def half(P):
        h = []
        for p in P:
            while len(h) >= 2 and (h[-1][0]-h[-2][0])*(p[1]-h[-2][1]) - (h[-1][1]-h[-2][1])*(p[0]-h[-2][0]) <= 0: h.pop()
            h.append(p)
        return h
    poly = half(pts)[:-1] + half(pts[::-1])[:-1]
    from PIL import ImageDraw
    m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).polygon(poly, fill=255)
    return np.asarray(m) > 127
def largest(mask):                                                    # the biggest 4-connected blob
    seen = np.zeros_like(mask); best = None
    for y0_, x0_ in zip(*np.where(mask)):
        if seen[y0_, x0_]: continue
        stack = [(y0_, x0_)]; seen[y0_, x0_] = True; blob = []
        while stack:
            y_, x_ = stack.pop(); blob.append((y_, x_))
            for ny, nx in ((y_+1, x_), (y_-1, x_), (y_, x_+1), (y_, x_-1)):
                if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True; stack.append((ny, nx))
        if best is None or len(blob) > len(best): best = blob
    m = np.zeros_like(mask); m[tuple(np.array(best).T)] = True; return m
orange_shape = hull(largest(core & orange & (v > .6)))                # the carrot's body is convex: its hull fills the paw notches
carrotish = ((h < .12) | (h > .97)) & (s > .45) | ((h > .18) & (h < .45) & (s > .25)) | (v < .45)
gaps = orange_shape & ~(carrot & carrotish)                           # the paws in front of the carrot (refilled orange)
def diffuse(img, known, todo, iters=120):
    img = img.copy(); known = known.copy()
    for _ in range(iters):
        if not (todo & ~known).any(): break
        acc = np.zeros_like(img); cnt = np.zeros(known.shape, np.float32)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            k = np.roll(np.roll(known, dy, 0), dx, 1); c = np.roll(np.roll(img, dy, 0), dx, 1)
            acc += c * k[..., None]; cnt += k
        new = todo & ~known & (cnt > 0)
        img[new] = acc[new] / cnt[new][:, None]; known |= new
    return img
# 1) the rabbit without its carrot. Every carrot pixel becomes belly fur: colour from a wide normalised blur of the
#    surrounding fur (the shading carries on, no streaks), or the measured fur colour where the blur has nothing.
#    Where the leaves stuck out past the body (rows 290–410, right side) the body ends on a measured line from the
#    cheek's edge (x 312, y 290) to the arm's edge (x 300, y 410), outlined like the rest. The paws are never touched.
def blur(a, r):
    return np.asarray(Image.fromarray(a.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
fill = carrot
furc0 = A[340:360, 215:245, :3].reshape(-1, 3).mean(0)
known = (~carrot) & (A[..., 3] > 200) & (s < .35)
w = blur(known * 255., 12) / 255
furfill = np.stack([blur(A[..., c] * known, 12) for c in range(3)], -1) / np.maximum(w, 1e-3)[..., None]
furfill = np.where((w > .25)[..., None], furfill, furc0)
out = A.copy()
out[fill, :3] = furfill[fill]; out[fill, 3] = 255
# the neck curves in under the cheek before the shoulder: bow the line inward (up to 30 px at the middle)
edge_x = {y: 312 - 12 * (y - 290) / 120 - 30 * np.sin(np.pi * (y - 290) / 120) for y in range(290, 411)}
for y, xe in edge_x.items():
    x_ = int(round(xe))
    cut_ = (xx[y] > xe) & (fill[y] if y < 300 else True); out[y, cut_, 3] = 0   # below the cheek, nothing past the line
    if out[y, x_ - 3, 3] > 0:
        out[y, x_ - 2:x_ + 1, 3] = 255
        for d_ in range(3, 12):                                        # soft fur shading in from the edge
            out[y, x_ - d_, :3] = np.minimum(out[y, x_ - d_, :3], furc0 * (1 - .08 * (1 - d_ / 12)))
        out[y, x_ - 2:x_ + 1, :3] = (196, 150, 118)
Image.fromarray(out.clip(0, 255).astype(np.uint8), "RGBA").save(os.path.join(K, "lesson_rabbit_nocarrot.png"))
# 2) the carrot alone: its convex body (original orange where it shows, the carrot's own median orange where the
#    paws covered it) with a darker rim, plus its leaves (the largest green blob and their dark outline)
rgb = A[..., :3]
good = orange_shape & ((h < .12) | (h > .97)) & (s > .45) & (v > .45)
med = np.median(rgb[good], axis=0)
leaves = morph(largest(core & green), ImageFilter.MaxFilter, 2) & alpha & (((h > .18) & (h < .45)) | (v < .5)) & ~orange_shape
rim = orange_shape & ~morph(orange_shape, ImageFilter.MinFilter, 3)
pa = np.zeros((H, W, 4), np.float32)
pa[..., :3] = np.where(good[..., None], rgb, med)
pa[rim, :3] = (181, 82, 27)
pa[leaves, :3] = rgb[leaves]
pa[..., 3] = np.where(orange_shape, 255, np.where(leaves, A[..., 3], 0))
ys, xs = np.where(pa[..., 3] > 0); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
Image.fromarray(pa[y0:y1, x0:x1].clip(0, 255).astype(np.uint8), "RGBA").save(os.path.join(K, "prop_carrot_piece.png"))
# 3) the carrot's axis: tip = the orange pixel farthest from the leaves; base = where orange meets green
gy, gx = np.where(core & green); oy, ox = np.where(core & orange)
gc = np.array([gx.mean(), gy.mean()])
d = (ox - gc[0]) ** 2 + (oy - gc[1]) ** 2; tip = np.array([ox[d.argmax()], oy[d.argmax()]], float)
near = d < np.percentile(d, 8); base = np.array([ox[near].mean(), oy[near].mean()])
furc = A[340:360, 215:245, :3].reshape(-1, 3).mean(0)
print(f"sprite {W}x{H}  piece at ({x0},{y0}) size {x1-x0}x{y1-y0}")
print(f"tip ({tip[0]:.0f},{tip[1]:.0f})  base ({base[0]:.0f},{base[1]:.0f})  fur #{int(furc[0]):02x}{int(furc[1]):02x}{int(furc[2]):02x}")
