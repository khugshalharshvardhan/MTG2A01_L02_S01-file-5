"""Both of the rabbit's ears down (user, 2026-12-02): in the user's rabbit pictures the left ear stands up and the
right one flops. For each picture: the standing ear is removed above the line of the head (its base inside the
head is repainted as head fur and the head's outline is drawn where the ear used to cover it), and a mirror copy
of the flopped ear is seated on the left side of the head. All points are in each sprite's own pixels.
  lesson_rabbit_carrot_hold  (G5)          the removed ear's background is transparent
  spaceport_rabbit           (space game)  it is the helmet: glass, rim (its radial profile copied from the top
                                           of the rim) or transparent outside, from the fitted helmet circle
Sources stay in art_user_src/*_ears_up.webp; outputs replace the art_keyed files.
Run make_rabbit_eat.py afterwards (it splits the G5 rabbit).
    python make_rabbit_ears.py"""
import os, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
K, SRC = os.path.join(HERE, "art_keyed"), os.path.join(HERE, "art_user_src")
LINE = (190, 140, 110)

RABBITS = {
    "lesson_rabbit_carrot_hold": dict(
        ear_up=[(2, 60), (14, 8), (45, -4), (82, 8), (112, 48), (133, 108), (138, 160), (126, 182), (102, 198), (80, 204), (54, 192), (30, 152), (8, 112)],
        head=[(20, 290), (40, 250), (60, 222), (85, 200), (110, 183), (135, 168), (160, 158), (190, 150)],
        ear_flop=[(163, 168), (176, 98), (212, 56), (262, 50), (304, 68), (334, 110), (340, 162), (312, 172), (262, 146), (238, 126), (224, 152), (198, 164)],
        mirror=340, drop=16, fur=(252, 233, 214), helmet=None),
    "lesson_rabbit_cute": dict(   # G5 (page 8): the clean sitting rabbit, empty paws
        ear_up=[(215, 140), (225, 40), (265, -5), (325, -10), (395, 35), (445, 115), (476, 205), (478, 292), (432, 322), (392, 346), (342, 392), (298, 382), (256, 302), (226, 222)],
        head=[(300, 430), (330, 380), (370, 340), (420, 320), (480, 300), (530, 290)],
        ear_flop=[(530, 290), (540, 220), (580, 170), (660, 150), (740, 160), (810, 210), (840, 280), (830, 360), (790, 370), (720, 330), (660, 290), (620, 300), (570, 320)],
        mirror=1090, drop=40, fur=(250, 236, 222), helmet=None),
    "spaceport_rabbit": dict(
        ear_up=[(128, 60), (160, 10), (206, -4), (262, 18), (308, 76), (338, 156), (346, 232), (336, 298), (300, 320), (266, 306), (232, 264), (190, 204), (142, 142)],
        head=[(170, 420), (192, 378), (214, 338), (240, 302), (270, 272), (300, 252), (330, 236), (362, 226)],
        ear_flop=[(368, 254), (382, 188), (428, 138), (500, 122), (572, 138), (624, 198), (644, 272), (622, 304), (560, 294), (500, 244), (470, 220), (452, 244), (420, 262)],
        mirror=745, drop=22, fur=(248, 233, 215), helmet=dict(cx=388.6, cy=356.3, r_out=301.5, r_in=270.0)),
}

def poly_mask(size, pts):
    m = Image.new("L", size, 0); ImageDraw.Draw(m).polygon(pts, fill=255); return np.asarray(m) > 127

def below(size, line):
    """True under the polyline (the head), extended flat past its ends."""
    W, H = size; xs = np.array([p[0] for p in line], float); ys = np.array([p[1] for p in line], float)
    yline = np.interp(np.arange(W), xs, ys)
    return np.arange(H)[:, None] >= yline[None, :]

for name, c in RABBITS.items():
    src = os.path.join(SRC, name + "_ears_up.webp")
    if not os.path.isfile(src):
        shutil.copy2(os.path.join(K, name + ".webp"), src)              # keep the user's original once
    im = Image.open(src).convert("RGBA"); W, H = im.size
    A = np.asarray(im).astype(np.float32); out = A.copy()
    ear = poly_mask((W, H), c["ear_up"]); head = below((W, H), c["head"])
    # 1) the standing ear above the head goes: transparent, or for the helmet glass / rim / nothing
    grown = np.asarray(Image.fromarray((ear * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 127
    gone = grown & ~head                                                  # a few px wider: no stray outline left behind
    if c["helmet"]:
        h = c["helmet"]; yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot(xx - h["cx"], yy - h["cy"])
        top = A[:, int(round(h["cx"]))]                                   # the rim's radial profile, read straight up from the centre
        ry = np.clip(np.round(h["cy"] - r).astype(int), 0, H - 1)
        gy = np.clip(np.round(h["cy"] - np.clip(r, 175, h["r_in"] - 2)).astype(int), 0, H - 1)   # glass: the same radius on that ray (its gradient)
        rim = gone & (r <= h["r_out"]) & (r > h["r_in"]); inside = gone & (r <= h["r_in"]); outside = gone & (r > h["r_out"])
        out[rim] = top[ry[rim]]; out[inside] = top[gy[inside]]; out[outside] = 0
    else:
        out[gone] = 0
    # 2) the ear's base inside the head becomes head fur, and the head's outline is drawn where the ear covered it
    base = ear & head
    out[base, :3] = c["fur"]; out[base, 3] = np.maximum(out[base, 3], 250)
    edge = Image.new("L", (W, H), 0); ImageDraw.Draw(edge).line(c["head"], fill=255, width=4)
    near_ear = np.asarray(Image.fromarray((ear * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 127
    edge = (np.asarray(edge) > 127) & near_ear
    out[edge, :3] = LINE; out[edge, 3] = 255
    # 3) a mirror copy of the flopped ear, seated on the left of the head
    flop = poly_mask((W, H), c["ear_flop"]) & (A[..., 3] > 0)
    ys, xs = np.where(flop); nx, ny = c["mirror"] - xs, ys + c["drop"]
    ok = (nx >= 0) & (nx < W) & (ny < H)
    layer = np.zeros_like(A); layer[ny[ok], nx[ok]] = A[ys[ok], xs[ok]]
    a = layer[..., 3:] / 255
    out[..., :3] = layer[..., :3] * a + out[..., :3] * (1 - a); out[..., 3] = np.maximum(out[..., 3], layer[..., 3])
    Image.fromarray(out.clip(0, 255).astype(np.uint8), "RGBA").save(os.path.join(K, name + ".webp"), "WEBP", quality=95, method=6)
    print(f"{name}: standing ear removed ({int(gone.sum())} px), flopped ear mirrored at x={c['mirror']} (+{c['drop']} px)")
