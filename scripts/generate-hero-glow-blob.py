"""Hero glow blob: sharp at bottom center, blur increases along both sides of the arc."""

import numpy as np
from PIL import Image, ImageFilter

W, H = 1600, 1600
cx, cy = W / 2, H * 0.16
radius = W * 0.58

yy, xx = np.ogrid[0:H, 0:W]
dx = xx - cx
dy = yy - cy
dist = np.sqrt(dx * dx + dy * dy)

fx, fy = cx, cy + radius * 0.9
rd = np.clip(np.sqrt((xx - fx) ** 2 + (yy - fy) ** 2) / (radius * 1.5), 0.0, 1.0)
def boost_saturation(color, factor=1.1):
    mean = float(np.mean(color))
    return np.clip(mean + (color - mean) * factor, 0.0, 255.0)

deep = boost_saturation(np.array([236.0, 132.0, 188.0]))
light = boost_saturation(np.array([255.0, 240.0, 248.0]))
rgb = deep * (1.0 - rd[..., None]) + light * rd[..., None]

aa = 1.6
sharp = np.clip((radius - dist) / aa, 0.0, 1.0)
sharp_img = Image.fromarray((sharp * 255).astype(np.uint8), "L")

# Fine steps so the sharp→blur transition along the arc stays smooth.
blur_radii = (0, 10, 20, 32, 48, 68, 92, 120, 155, 195, 240)
layers = [sharp]
for b in blur_radii[1:]:
    layers.append(np.array(sharp_img.filter(ImageFilter.GaussianBlur(radius=b)), dtype=np.float32) / 255.0)
stack = np.stack(layers, axis=0)

along_arc = np.clip(np.abs(np.arctan2(dx, dy)) / (np.pi * 0.5), 0.0, 1.0)
# Cosine ease: blur ramps up gently from the nadir, no hard zone change.
t = 0.5 - 0.5 * np.cos(along_arc * np.pi)
pos = t * (len(blur_radii) - 1)
i0 = np.floor(pos).astype(np.int32)
i1 = np.clip(i0 + 1, 0, len(blur_radii) - 1)
f = (pos - i0).astype(np.float32)
i0 = np.clip(i0, 0, len(blur_radii) - 1)

ys = np.arange(H)[:, None]
xs = np.arange(W)[None, :]
alpha = stack[i0, ys, xs] * (1.0 - f) + stack[i1, ys, xs] * f

white = np.array([255.0, 255.0, 255.0])
out = white * (1.0 - alpha[..., None]) + rgb * alpha[..., None]
out = np.clip(out, 0, 255).astype(np.uint8)

path = "/Users/kellychoi/Documents/Cursor Projects/Pregnancy Nutrition AI/assets/images/hero-glow-blob.png"
Image.fromarray(out, "RGB").save(path, optimize=True)
print("wrote", path)
