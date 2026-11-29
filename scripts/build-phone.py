"""Build the phone on the desk (it opens My apps) from Susana's artwork.

Usage: python3 scripts/build-phone.py      (or: npm run scene:phone)
Requires Pillow and numpy. Reads portfolio-website-assets/phone/phone-source.webp (her transparent
phone, not in Git). Writes:

  public/media/scene/phone.webp             the phone with its screen asleep (dark glass, the icons
                                            just visible), toned to the room, with a soft contact
                                            shadow baked in (kept under the tracer's and the halo's
                                            alpha thresholds, so neither counts it as the phone)
  public/media/scene/glow/phone-sheen.webp  the screen awake: its own lit pixels only, laid exactly
                                            over the phone; the site fades it in on hover

Then run `npm run scene:trace` and `npm run scene:glows` so the outline and the halo follow.
The overlay's box in src/scene/scene-layout.json must keep this image's proportions (`intrinsic`).
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

root = Path(__file__).resolve().parent.parent
source = root / 'portfolio-website-assets/phone/phone-source.webp'
out_phone = root / 'public/media/scene/phone.webp'
out_sheen = root / 'public/media/scene/glow/phone-sheen.webp'

OUT_WIDTH = 450  # about 3 px per canvas px at the phone's size on the 1920 canvas
PAD = 60  # source px of room around the phone for the shadow
SHADOW_OFFSET = (34, 30)  # source px: away from the lamp (left) and toward the viewer
SHADOW_BLUR = 26
SHADOW_ALPHA = 54  # below the tracer's 64 and the halo's 96
WEBP = dict(quality=92, alpha_quality=100, method=6, exact=True)


def tone(rgb: np.ndarray) -> np.ndarray:
    """Into the painting: a touch less saturated and contrasty, a little warmer."""
    luma = (rgb * [0.299, 0.587, 0.114]).sum(axis=2, keepdims=True)
    rgb = luma + (rgb - luma) * 0.9  # saturation
    rgb = 0.5 + (rgb - 0.5) * 0.94  # contrast
    return (rgb * [1.0, 0.975, 0.93]).clip(0, 1)  # warmth


def convex_hull(points: np.ndarray) -> list[tuple[float, float]]:
    """Andrew's monotone chain, for the screen's outline from its dark pixels."""
    pts = sorted(set(map(tuple, points.tolist())))
    if len(pts) < 3:
        return pts

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    lower: list = []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    upper: list = []
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    return lower[:-1] + upper[:-1]


def component(mask: np.ndarray, seed: tuple[int, int]) -> np.ndarray:
    """The 4-connected region of `mask` around `seed` (x, y)."""
    h, w = mask.shape
    out = np.zeros_like(mask)
    stack = [seed]
    while stack:
        x, y = stack.pop()
        if x < 0 or y < 0 or x >= w or y >= h or out[y, x] or not mask[y, x]:
            continue
        out[y, x] = True
        stack.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    return out


def main():
    art = Image.open(source).convert('RGBA')
    art = art.crop(art.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    w, h = art.size
    canvas = Image.new('RGBA', (w + 2 * PAD, h + 2 * PAD), (0, 0, 0, 0))
    canvas.paste(art, (PAD, PAD))
    px = np.asarray(canvas, np.float32) / 255.0
    rgb, alpha = px[..., :3], px[..., 3]

    # The screen: the dark glass between the icons, grown to its outline (icons and bezel inside).
    luma = (rgb * [0.299, 0.587, 0.114]).sum(axis=2)
    dark = (alpha > 0.98) & (luma < 0.26)
    seed = (PAD + int(w * 0.5), PAD + int(h * 0.48))
    ys, xs = np.nonzero(dark[seed[1] - 60:seed[1] + 60, seed[0] - 60:seed[0] + 60])
    seed = (seed[0] - 60 + int(xs[0]), seed[1] - 60 + int(ys[0]))
    glass = component(dark, seed)
    gy, gx = np.nonzero(glass)
    hull = convex_hull(np.stack([gx, gy], axis=1)[:: 7])
    screen_img = Image.new('L', canvas.size, 0)
    from PIL import ImageDraw

    ImageDraw.Draw(screen_img).polygon(hull, fill=255)
    screen_img = screen_img.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.5))
    screen = np.asarray(screen_img, np.float32) / 255.0

    toned = tone(rgb)

    # Asleep: the glass goes dark, the icons just readable under it, with a faint slanted reflection.
    yy, xx = np.mgrid[0:canvas.size[1], 0:canvas.size[0]].astype(np.float32)
    band = np.exp(-(((xx - yy * 0.9) - canvas.size[0] * 0.35) / (canvas.size[0] * 0.16)) ** 2)
    glass_rgb = np.array([0.105, 0.08, 0.078], np.float32)
    asleep = glass_rgb + toned * 0.16 + band[..., None] * 0.035
    off_rgb = toned * (1 - screen[..., None]) + asleep * screen[..., None]

    # The contact shadow, from the phone's own silhouette.
    sil = Image.fromarray((alpha * 255).astype(np.uint8))
    shadow = Image.new('L', canvas.size, 0)
    shadow.paste(sil, SHADOW_OFFSET)
    shadow = shadow.filter(ImageFilter.GaussianBlur(SHADOW_BLUR))
    sh = np.asarray(shadow, np.float32) / 255.0 * (SHADOW_ALPHA / 255.0)
    shadow_rgb = np.array([0.12, 0.06, 0.04], np.float32)

    out_a = alpha + sh * (1 - alpha)
    safe = np.maximum(out_a, 1e-6)[..., None]
    out_rgb = (off_rgb * alpha[..., None] + shadow_rgb * (sh * (1 - alpha))[..., None]) / safe

    size = (OUT_WIDTH, round(OUT_WIDTH * canvas.size[1] / canvas.size[0]))
    phone = Image.fromarray(np.concatenate([out_rgb, out_a[..., None]], axis=2).__mul__(255).clip(0, 255).astype(np.uint8))
    phone.resize(size, Image.LANCZOS).save(out_phone, **WEBP)

    lit_a = screen * alpha
    sheen = Image.fromarray(np.concatenate([toned, lit_a[..., None]], axis=2).__mul__(255).clip(0, 255).astype(np.uint8))
    sheen.resize(size, Image.LANCZOS).save(out_sheen, **WEBP)
    print(f'phone {size[0]}x{size[1]} (source {canvas.size[0]}x{canvas.size[1]}), screen hull {len(hull)} points')


if __name__ == '__main__':
    main()
