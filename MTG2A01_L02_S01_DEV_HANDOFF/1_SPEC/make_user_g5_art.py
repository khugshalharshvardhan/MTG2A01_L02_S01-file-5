"""Page 8's rabbit and carrot are the user's own pictures (2026-12-02; art_user_src/rabbit_user.png, carrot_user.png):
only each picture's main shape is kept (stray specks dropped), cropped tight.
    python make_user_g5_art.py -> art_keyed/lesson_rabbit_user.png, art_keyed/prop_food_carrot.png"""
import os
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); K, SRC = os.path.join(HERE, "art_keyed"), os.path.join(HERE, "art_user_src")

def main_shape(src, dst):
    im = Image.open(os.path.join(SRC, src)).convert("RGBA"); A = np.asarray(im).copy()
    solid = np.asarray(Image.fromarray(((A[..., 3] > 10) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 127
    H, W = solid.shape; lab = np.zeros((H, W), np.int32); sizes = []; n = 0
    for y0, x0 in zip(*np.where(solid)):
        if lab[y0, x0]: continue
        n += 1; st = [(y0, x0)]; lab[y0, x0] = n; c = 0
        while st:
            y, x = st.pop(); c += 1
            for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                if 0 <= ny < H and 0 <= nx < W and solid[ny, nx] and not lab[ny, nx]:
                    lab[ny, nx] = n; st.append((ny, nx))
        sizes.append(c)
    big = 1 + int(np.argmax(sizes)); A[lab != big, 3] = 0
    ys, xs = np.where(A[..., 3] > 0); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    out = Image.fromarray(A).crop(box); out.save(os.path.join(K, dst))
    print(dst, out.size, "crop", box, "dropped", n - 1, "specks")

main_shape("rabbit_user.png", "lesson_rabbit_user.png")
main_shape("carrot_user.png", "prop_food_carrot.png")
