"""
Turn a portrait photo into a pixel-art avatar that matches the portfolio:
the person is cut out of the background, reduced to a small grid with a
limited palette, outlined like the site's sprites and set on the dusk sky.

    python scripts/photo-avatar.py design/photo.png            # writes src/assets/portrait.png
    python scripts/photo-avatar.py design/photo.png --grid 48  # chunkier pixels
    python scripts/photo-avatar.py design/photo.png --real     # real photo on the dusk sky: src/assets/photo.png

The cut-out is tuned for a head-and-shoulders photo against a light wall
(the plant on the left is excluded by PLANT_BOX). Needs Pillow and numpy.
"""
import argparse
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUTLINE = (26, 16, 32)
SKY = ["#2a1846", "#3d1f5c", "#5e2a6e", "#8f3b78", "#c75a77", "#f08a6c"]
SUN = (255, 209, 102)

# Square crop of the photo (drops a dark strip on its right edge).
CROP = (2, 2, 198, 198)
# Region (in cropped pixels) that is background even though it is dark: the plant.
PLANT_BOX = (0, 0, 54, 136)


def hexrgb(h):
    return tuple(int(h[i : i + 2], 16) for i in (1, 3, 5))


def cut_out(rgb):
    """Boolean mask of the person: everything not reachable from the border through wall-coloured pixels."""
    a = rgb.astype(float)
    lum = a.mean(-1)
    sat = (a.max(-1) - a.min(-1)) / (a.max(-1) + 1)
    wall = (lum > 150) & (sat < 0.35)
    x0, y0, x1, y1 = PLANT_BOX
    wall[y0:y1, x0:x1] = True
    # below the plant, only the very dark blazer belongs to the person
    wall[:, :x1] |= lum[:, :x1] > 60

    h, w = wall.shape
    seen = np.zeros_like(wall)
    stack = [(y, x) for y in range(h) for x in (0, w - 1)] + [(0, x) for x in range(w)]
    while stack:
        y, x = stack.pop()
        if 0 <= y < h and 0 <= x < w and wall[y, x] and not seen[y, x]:
            seen[y, x] = True
            stack += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    return largest(~seen)  # holes (bright highlights on the face) stay part of the person


def largest(mask):
    """Keep only the biggest connected region (drops stray leaves of the plant)."""
    h, w = mask.shape
    label = np.zeros(mask.shape, int)
    best, best_n, n = 0, 0, 0
    for sy, sx in zip(*np.nonzero(mask)):
        if label[sy, sx]:
            continue
        n += 1
        size, stack = 0, [(sy, sx)]
        label[sy, sx] = n
        while stack:
            y, x = stack.pop()
            size += 1
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not label[ny, nx]:
                    label[ny, nx] = n
                    stack.append((ny, nx))
        if size > best_n:
            best, best_n = n, size
    return label == best


def shrink(rgb, mask, grid):
    """Average each cell over the person's pixels only, so the wall never bleeds into the edges."""
    h, w = mask.shape
    out = np.zeros((grid, grid, 3))
    cover = np.zeros((grid, grid))
    ys = np.linspace(0, h, grid + 1).astype(int)
    xs = np.linspace(0, w, grid + 1).astype(int)
    for j in range(grid):
        for i in range(grid):
            m = mask[ys[j] : ys[j + 1], xs[i] : xs[i + 1]]
            c = rgb[ys[j] : ys[j + 1], xs[i] : xs[i + 1]]
            cover[j, i] = m.mean()
            if m.any():
                out[j, i] = c[m].mean(0)
    return out, cover > 0.5


def sky(grid, seed=7):
    img = np.zeros((grid, grid, 3))
    band = grid / len(SKY)
    for y in range(grid):
        img[y] = hexrgb(SKY[min(int(y / band), len(SKY) - 1)])
    rnd = random.Random(seed)
    for _ in range(grid // 3):
        x, y = rnd.randrange(grid), rnd.randrange(int(grid * 0.4))
        img[y, x] = (255, 255, 255)
    # a low pixel sun behind the shoulders, as on the title screen
    cx, cy, r = grid * 0.78, grid * 0.62, grid * 0.16
    for y in range(grid):
        for x in range(grid):
            if (x - cx) ** 2 + (y - cy) ** 2 <= r * r:
                img[y, x] = SUN
    return img


def smooth_sky(size, seed=11):
    """Soft dusk gradient with a low sun and a few stars, for the real photo."""
    stops = np.array([hexrgb(c) for c in SKY], float)
    t = np.linspace(0, 1, size)[:, None] * (len(SKY) - 1)
    i = np.minimum(t.astype(int), len(SKY) - 2)
    f = t - i
    col = stops[i[:, 0]] * (1 - f) + stops[i[:, 0] + 1] * f
    img = np.repeat(col[:, None, :], size, 1)
    yy, xx = np.mgrid[0:size, 0:size]
    cx, cy, r = size * 0.8, size * 0.6, size * 0.15
    d = np.hypot(xx - cx, yy - cy)
    glow = np.clip(1 - (d - r) / (size * 0.18), 0, 1)[..., None] * 0.35
    img = img * (1 - glow) + np.array(SUN) * glow
    sun = np.clip(r - d + 0.5, 0, 1)[..., None]  # anti-aliased disc
    img = img * (1 - sun) + np.array(SUN) * sun
    rnd = random.Random(seed)
    for _ in range(size // 12):
        x, y = rnd.randrange(size), rnd.randrange(int(size * 0.35))
        img[y, x] = (255, 255, 255)
    return img


def real_photo(path, out):
    photo = Image.open(path).convert("RGB").crop(CROP)
    rgb = np.asarray(photo).astype(float)
    mask = Image.fromarray(cut_out(np.asarray(photo)).astype(np.uint8) * 255)
    # shave the light fringe left by the wall, then feather the edge
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    alpha = np.asarray(mask).astype(float)[..., None] / 255
    img = smooth_sky(rgb.shape[0])
    img = rgb * alpha + img * (1 - alpha)
    Image.fromarray(img.round().astype(np.uint8)).save(out, optimize=True)
    print("wrote", out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("photo")
    ap.add_argument("--grid", type=int, default=64)
    ap.add_argument("--colors", type=int, default=20)
    ap.add_argument("--out", default=str(ROOT / "src/assets/portrait.png"))
    ap.add_argument("--real", action="store_true", help="keep the real photo, only replace the background")
    args = ap.parse_args()
    if args.real:
        out = args.out if args.out != ap.get_default("out") else str(ROOT / "src/assets/photo.png")
        return real_photo(args.photo, out)
    g = args.grid

    photo = Image.open(args.photo).convert("RGB").crop(CROP)
    photo = photo.filter(ImageFilter.UnsharpMask(radius=2, percent=120, threshold=2))
    photo = ImageEnhance.Contrast(photo).enhance(1.2)
    photo = ImageEnhance.Color(photo).enhance(1.12)
    rgb = np.asarray(photo)
    # lift the darks so the black blazer keeps its folds against the outline
    dark = rgb.mean(-1, keepdims=True) < 70
    lifted = np.where(dark, 255 * (rgb / 255.0) ** 0.8, rgb).astype(np.uint8)
    mask = cut_out(rgb)
    small, keep = shrink(lifted, mask, g)

    # limited palette for the person only
    person = Image.fromarray(np.where(keep[..., None], small, 0).astype(np.uint8))
    pal = person.quantize(colors=args.colors + 1, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    flat = np.asarray(pal.convert("RGB")).astype(float)

    img = sky(g)
    img[keep] = flat[keep]
    # 1-cell dark outline around the silhouette
    pad = np.pad(keep, 1)
    edge = pad[:-2, 1:-1] | pad[2:, 1:-1] | pad[1:-1, :-2] | pad[1:-1, 2:]
    edge &= ~keep
    img[edge] = OUTLINE

    scale = max(1, 512 // g)
    Image.fromarray(img.astype(np.uint8)).resize((g * scale, g * scale), Image.NEAREST).save(args.out)
    print("wrote", args.out, f"({g * scale}px, {g}x{g} grid)")


if __name__ == "__main__":
    main()
