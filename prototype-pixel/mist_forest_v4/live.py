"""Mist Forest v4 live compositor: layered forest mist wisps, fireflies, glints & depth.png (2560x1440)!"""
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit')
sys.path[:0] = [KIT, HERE]
import pvtiny as T
import pvwater as water
from pvlivekit import Live, R2
from plan import *

ID = os.path.basename(HERE)
OUT = os.path.join(HERE, '..', 'live', ID)
os.makedirs(OUT, exist_ok=True)

def bed(K):
    K.low = K.land(K.mat('mist_stream'), WATER_Z)
    K.bed(K.mat('mist_stream'), K.low)

def apply_mist_bands(rgb, mood):
    """Layered translucent forest mist drifting gently through Z3 waterfall & Z4 cedar ravine!"""
    out = rgb.astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    strength = {'morning': 0.22, 'sunset': 0.18, 'night': 0.14}[mood]
    col = np.array({'morning': [224, 244, 244], 'sunset': [250, 218, 206], 'night': [126, 162, 210]}[mood], np.float32)
    # 3 subtle soft bands (waterfall gorge, deep cedar clearing, wolf shrine aura)
    total = np.zeros((H, W), np.float32)
    for cx, cy, rx, ry, w in (
        (1140, 380, 360, 140, 1.0),
        (1580, 660, 420, 170, 0.72),
        (1960, 740, 300, 130, 0.65),
    ):
        d2 = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
        wisp = 0.72 + 0.28 * np.sin(xx * 0.018 + yy * 0.03) * np.cos(xx * 0.011 - yy * 0.04)
        total = np.maximum(total, np.exp(-d2 * 1.4) * wisp * w)
    a = (total * strength)[..., None]
    out = out * (1.0 - a) + col[None, None, :] * a
    return np.clip(out, 0, 255).astype(np.uint8)

K = Live(os.path.join(HERE, 'work', 'place.npz'), sys.argv[1], sys.argv[2], dict(morning='day', sunset='sunset', night='night'), OUT, bed)
B, M = K.B, K.moods
K.way = np.zeros((H, W), bool)
scr = lambda x, y, z=0.0: (W / 2 + KX * ((x - CX) + (y - CY)), H / 2 + KY * ((x - CX) - (y - CY)) - KZ * z)
same = lambda a: K.each(lambda m: a)
wet = K.mat('mist_stream') & (K.own < 0)

S = K.surface()
S.loop(water.reflect(wet, K.low, K.still[M[0]].astype(np.float32) @ [.30, .59, .11] / 255, K.c.hit & ~wet), every=2)
print('ripples', K.ripples(wet), 'crests', K.crests(wet))
K.wash(wet, K.low)
print('glints', K.glints(wet & ~np.logical_or.reduce([K.shade[m] for m in M]) & (K.shore > 8), n=120))
K.close()

# Bake gentle translucent mist wisps into the static WebP plates for true Mist Forest atmosphere!
for mood in ('morning', 'sunset', 'night'):
    webp_p = os.path.join(OUT, f'still_{mood}.webp')
    if os.path.exists(webp_p):
        arr = np.asarray(Image.open(webp_p).convert('RGB'))
        Image.fromarray(apply_mist_bands(arr, mood)).save(webp_p, format='WEBP', lossless=True, method=4)
        print(f'Mist baked {mood}: {os.path.getsize(webp_p) // 1024} KB')

# Fireflies across all 6 zones at sunset/night!
glow = [B.frame(same(T.art(r, {'a': ('#b8f8c0', 155), 'b': ('#f0ffd8', 255)})), whole=True) for r in (['a'], ['.a.', 'aba', '.a.'])]
B.track('firefly', 941, m=['night', 'sunset'], f=glow, at=[[int(q) for q in scr(*p)] for p in (
    P3(-38, 19, 0.8), P3(-25, 22, 0.6), P3(-12, 8, 0.7), P3(-11, -24, 1.5),
    P3(-6, -28, 1.8), P3(12, -4, 1.0), P3(22, -11, 0.9), P3(30, 2, 1.1),
    P3(33, 0, 1.0), P3(-13, 36, 0.5), P3(46, -12, 3.2),
)])

dep = np.clip((K.dep + 60) * 50, 0, 65535).astype(np.uint16)
Image.fromarray(np.dstack([dep >> 8, dep & 255, np.where(K.c.hit, 0, 255)]).astype(np.uint8)).save(os.path.join(OUT, 'depth.png'), optimize=True)
B.save(dict(id=ID, name=NAME, focus=[W // 2, H // 2], depth=dict(file='depth.png', unit='(x - y) / sqrt(2) in metres = (R * 256 + G) / 50 - 60; larger is nearer to the viewer')))
print('Saved mist_forest_v4 live pack!')
