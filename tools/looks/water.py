# The rings on water (fx_rings): how the surface really moves after a drop falls in, solved once here and played by
# src/water.js. Linear gravity-capillary waves on deep water: w² = g k + (T/rho) k³. A small hollow with a rim (radius
# A) is let go; its waves are the sum over all wavelengths (Hankel integral). Because short and long waves run at
# different speeds, one drop makes a whole packet of rings around a calm middle that grows at 17.8 cm/s, as on photos.
# looks/s_wave.webp (lossless): x = distance 0..RM cm, y = time 0..TM s, red = slope, green = height (128 = flat); every
# row uses its full range, how strong the waves are is up to src/water.js.
import os, numpy as np
from PIL import Image
g, st, nu, A = 981.0, 73.0, 0.012, 1.0
RM, TM, NR, NT = 64.0, 2.0, 512, 240
k = np.linspace(0.01, 7.5, 1500); dk = k[1] - k[0]; w = np.sqrt(g * k + st * k**3); S0 = k**2 * np.exp(-(k * A) ** 2 / 4)
r = (np.arange(NR) + 0.0) * RM / (NR - 1); t = 0.0 + np.arange(NT) * TM / (NT - 1)
th = (np.arange(160) + 0.5) * np.pi / 160  # Bessel functions as means of cosines
kr = np.outer(r, k); J0 = np.zeros_like(kr); J1 = np.zeros_like(kr)
for a in th: J0 += np.cos(kr * np.sin(a)); J1 += np.cos(a - kr * np.sin(a))
J0 /= len(th); J1 /= len(th)
# the hollow springs back, throws up a small column, that falls in again ...: the middle goes on beating for a moment and
# sends out more rings (seen on the photos: five to eight of them behind each other)
T = 0
for j in range(9):
    q = np.maximum(t - j * 0.055, 0); T = T + (-1) ** j * np.exp(-j / 4.0) * np.where(t >= j * 0.055, 1, 0)[:, None] * np.cos(np.outer(q, w)) * np.exp(-2 * nu * np.outer(q, k**2))
T = T * S0 * k * dk
h = -(T @ J0.T); s = (T * k) @ J1.T  # height and slope
fade = np.clip((RM - r) / 6, 0, 1); h *= fade; s *= fade
h /= np.abs(h).max(1, keepdims=True); s /= np.abs(s).max(1, keepdims=True)
im = np.zeros((NT, NR, 3), np.uint8); im[..., 0] = np.round(128 + 127 * s); im[..., 1] = np.round(128 + 127 * h)
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../looks/s_wave.webp")
Image.fromarray(im).save(O, lossless=True, quality=100, method=6); print(os.path.getsize(O) // 1024, "KB")
if os.environ.get("SHOW"): Image.fromarray(im[..., 0]).resize((1024, 600)).save(os.environ["SHOW"])
