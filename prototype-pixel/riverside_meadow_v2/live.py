"""Riverside Meadow v2 live compositor: ripples, glints, birds, heron, dragonflies, dandelions, fireflies & shrine glow!"""
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit')
sys.path[:0] = [KIT, HERE]
import pvdrawn
import pvtiny as T
import pvwater as water
from pvlivekit import Live, R2
from pvplace import KX, KY, KZ
from plan import *

ID = os.path.basename(HERE)
OUT = os.path.join(HERE, '..', 'live', ID)


def bed(K):
    K.low = K.land(K.mat('meadow_river'), WATER_Z)
    K.bed(K.mat('meadow_river'), K.low)


K = Live(os.path.join(HERE, 'work', 'place.npz'), sys.argv[1], sys.argv[2], dict(morning='day', sunset='sunset', night='night'), OUT, bed)
B, M = K.B, K.moods
K.way = np.zeros((H, W), bool)
scr = lambda x, y, z=0.0: (W / 2 + KX * ((x - CX) + (y - CY)), H / 2 + KY * ((x - CX) - (y - CY)) - KZ * z)
same = lambda a: K.each(lambda m: a)
near = lambda i: (K.items[i]['x'] - K.items[i]['y']) * R2
wet = K.mat('meadow_river') & (K.own < 0)

S = K.surface()
S.loop(water.reflect(wet, K.low, K.still[M[0]].astype(np.float32) @ [.30, .59, .11] / 255, K.c.hit & ~wet), every=2)
print('ripples', K.ripples(wet), 'crests', K.crests(wet))
K.wash(wet, K.low)
print('glints', K.glints(wet & ~np.logical_or.reduce([K.shade[m] for m in M]) & (K.shore > 10), n=95))
K.close()

# Circling meadow birds
F = {m: np.clip(K.C[m].tint(W * .6, H * .3), .12, 1.15) for m in M}
fl = []
for a in pvdrawn.bird():
    v = B.frame(K.lit(a, 0, 0, F), whole=True)
    fl.append([v[0], v[1] - a.shape[1] // 2, v[2] - a.shape[0] // 2])
for k, (gx, gy, rx, ry, per, way) in enumerate(((460, 175, 220, 75, 22, 1), (960, 160, 240, 68, 29, -1))):
    B.track('bird', 955 + k * .1, m=['morning', 'sunset'], f=fl, dirs=16, wings=3, cx=gx, cy=gy, rx=rx, ry=ry, per=per, ph=round(.15 + .39 * k, 2), dir=way, glide=2, b=[gx - rx - 20, gy - ry - 20, gx + rx + 20, gy + ry + 20])

# Wading Heron at the shallows
heron_idxs = K.index(mv='heron')
if heron_idxs:
    i = heron_idxs[0]
    it, fr = K.items[i], []
    for a in pvdrawn.heron():
        fr.append(B.frame(K.lit(a, 0, 0, {m: K.C[m].F.get(i, np.ones(3)) for m in M}), it['X0'], it['Y0'], whole=True))
    B.track('loop', near(i), f=fr, fps=2, q=[0] * 13 + [1] * 6 + [0] * 9 + [2] * 5 + [0] * 7)

# Dragonflies skimming over the shallows & stepping stones
fly = [B.frame(K.lit(a, 0, 0, F), whole=True) for a in pvdrawn.dragonfly()]
at = [[int(q) for q in scr(*p)] for p in ((-0.2, -9.2, WATER_Z + 0.6), (4.2, -9.6, WATER_Z + 0.7), (-13.6, -6.2, WATER_Z + 0.5))]
B.track('flutter', 940, m=['morning', 'sunset'], f=fly, at=at, stay=4.2, fly=[0, 1, 2], rest=[3])

# Drifting white dandelion puffs & golden oak pollen (morning & sunset!)
pt = [B.frame(K.lit(T.art(r, {'a': '#fffdf0', 'b': '#e8f0d8'}), 680, 180), whole=True) for r in (['ab'], ['a', 'b'], ['a'], ['ab', '.a'])]
for px, py, pw, ph in ((680, 140, 260, 120), (360, 260, 220, 100)):
    B.track('petals', 950, m=['morning', 'sunset'], f=pt, x=px, y=py, w=pw, h=ph, n=8, b=[px - 100, py - 40, px + pw + 80, py + ph + 240])

# Night fireflies glowing around Hero Oak, Wayshrine & Ford!
glow = [B.frame(same(T.art(r, {'a': ('#d8f58a', 150), 'b': ('#f6ffc4', 255)})), whole=True) for r in (['a'], ['.a.', 'aba', '.a.'])]
B.track('firefly', 941, m=['night'], f=glow, at=[[int(q) for q in scr(*p)] for p in (
    (-3.2, 8.2, 1.5), (0.8, 9.4, 1.8), (8.2, 6.2, 1.6), (-1.2, -8.5, -0.2), (3.8, -8.2, -0.2), (14.5, 8.2, 1.5), (-8.5, 2.2, 0.5),
)])

# Wayshrine lantern & warm halos
rng = np.random.RandomState(5)
o = rng.permutation(max(1, len(K.c.lights)))
big, small = T.halo(24, '#ffd080'), T.halo(16, '#ffb860')
for k, l in enumerate(K.c.lights):
    it = K.items[l['item']]
    x, y, w, h = it['rect']
    a = K.c.lit[y:y + h, x:x + w]
    seen = np.zeros((h, w), bool)
    ys, xs = np.mgrid[it['Y0']:it['Y0'] + h, it['X0']:it['X0'] + w]
    ok = (ys >= 0) & (ys < H) & (xs >= 0) & (xs < W)
    seen[ok] = K.own[ys[ok], xs[ok]] == l['item']
    a = np.where((seen & (a[..., 3] > 0))[..., None], a, 0).astype(np.uint8)
    if a.any():
        hl = big if it['plane'] == 'V' else small
        r = hl.shape[0] // 2
        B.track('lamp', 1000, f=[B.frame(same(a), it['X0'], it['Y0'], whole=True)], halo=B.frame(same(hl), l['px'][0] - r, l['px'][1] - r, whole=True), o=round(float(o[k] / len(o)), 3), s=round(near(l['item']), 2))

K.leaves(keep=K.way)

dep = np.clip((K.dep + 60) * 50, 0, 65535).astype(np.uint16)
Image.fromarray(np.dstack([dep >> 8, dep & 255, np.where(K.c.hit, 0, 255)]).astype(np.uint8)).save(os.path.join(OUT, 'depth.png'), optimize=True)
B.save(dict(id=ID, name=NAME, focus=[W // 2, H // 2], depth=dict(file='depth.png', unit='(x - y) / sqrt(2) in metres = (R * 256 + G) / 50 - 60; larger is nearer to the viewer')))
