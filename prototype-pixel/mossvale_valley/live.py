"""Mossvale Valley (1440x810 seamless scrolling world) comes alive: python live.py RUN_DIR NAME"""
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
    K.low = K.land(K.mat('valley_water'), LOW)
    K.bed(K.mat('valley_water'), K.low)


K = Live(os.path.join(HERE, 'work', 'place.npz'), sys.argv[1], sys.argv[2], dict(morning='day', sunset='sunset', night='night'), OUT, bed)
B, M = K.B, K.moods
K.way = np.zeros((H, W), bool)
scr = lambda x, y, z=0.0: (W / 2 + KX * ((x - CX) + (y - CY)), H / 2 + KY * ((x - CX) - (y - CY)) - KZ * z)
same = lambda a: K.each(lambda m: a)
near = lambda i: (K.items[i]['x'] - K.items[i]['y']) * R2
wet = K.mat('valley_water') & (K.own < 0)

# Continuous canal reflections, ripples, crests, foam lace & sunlit glints
S = K.surface()
S.loop(water.reflect(wet, K.low, K.still[M[0]].astype(np.float32) @ [.30, .59, .11] / 255, K.c.hit & ~wet), every=2)
print('ripples', K.ripples(wet), 'crests', K.crests(wet))
K.wash(wet, K.low)
print('glints', K.glints(wet & ~np.logical_or.reduce([K.shade[m] for m in M]) & (K.shore > 12), n=90))
K.close()

# Continuous river current west -> east
brook = [scr(*uv(u, 6.2), LOW) for u in (-16, -8, 0, 8, 16)]
K.stream(wet, brook, 48, -997)

# Chimney smoke from Heron Mill cottage
cx, cy = (int(q) for q in scr(*uv(-9.8, -3.8), 5.2))
puff = []
for a in T.smoke():
    r = a.shape[0] // 2
    v = B.frame(K.lit(a, cx, cy, {m: np.clip(K.C[m].tint(cx, cy), 0, 1.1) for m in M}), whole=True)
    puff.append([v[0], v[1] - r, v[2] - r])
B.track('smoke', 8, f=puff, x=cx, y=cy, dx=18, dy=64, life=5.2, every=.85, b=[cx - 60, cy - 120, cx + 50, cy])

# Birds across the wide valley sky
F = {m: np.clip(K.C[m].tint(W * .7, H * .25), .12, 1.15) for m in M}
fl = []
for a in pvdrawn.bird():
    v = B.frame(K.lit(a, 0, 0, F), whole=True)
    fl.append([v[0], v[1] - a.shape[1] // 2, v[2] - a.shape[0] // 2])
for k, (gx, gy, rx, ry, per, way) in enumerate(((460, 160, 260, 80, 26, 1), (980, 140, 280, 75, 32, -1))):
    B.track('bird', 955 + k * .1, m=['morning', 'sunset'], f=fl, dirs=16, wings=3, cx=gx, cy=gy, rx=rx, ry=ry, per=per, ph=round(.17 + .37 * k, 2), dir=way, glide=2, b=[gx - rx - 20, gy - ry - 20, gx + rx + 20, gy + ry + 20])

# Heron animated loop
hi = K.index(mv='heron')
if hi:
    i = hi[0]
    it, fr = K.items[i], []
    for a in pvdrawn.heron():
        fr.append(B.frame(K.lit(a, 0, 0, {m: K.C[m].F.get(i, np.ones(3)) for m in M}), it['X0'], it['Y0'], whole=True))
    B.track('loop', near(i), f=fr, fps=2, q=[0] * 13 + [1] * 6 + [0] * 9 + [2] * 5 + [0] * 7)

# Fireflies along canal & sluice gate at night
glow = [B.frame(same(T.art(r, {'a': ('#d8f58a', 155), 'b': ('#f6ffc4', 255)})), whole=True) for r in (['a'], ['.a.', 'aba', '.a.'])]
B.track('firefly', 941, m=['night'], f=glow, at=[[int(q) for q in scr(*uv(u, v), z)] for u, v, z in ((-10, 4.5, .4), (-4, 5.2, .5), (2, 4.4, .4), (7, 4.2, .6), (11, -3.6, 1.4), (8.5, -3.8, 1.8), (13, 3.8, .5), (-1, -4.4, 1.2))])

# Soft streetlamp halos (scaled slightly smaller & gentler so foliage stays crisp)
rng = np.random.RandomState(13)
o = rng.permutation(max(1, len(K.c.lights)))
big, small = T.halo(22, '#ffc070'), T.halo(15, '#ffb45c')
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

# Falling cherry petals & swaying valley plants
pt = [B.frame(K.lit(T.art(r, {'a': '#ffd3df', 'b': '#f29bb4'}), 420, 120), whole=True) for r in (['ab'], ['a', 'b'], ['ab', '.a'], ['aa'])]
for i in K.index(name='tree_pink'):
    it = K.items[i]
    w, h = it['rect'][2:]
    B.track('petals', 950, f=pt, x=it['X0'] + w // 2, y=it['Y0'] + int(h * .4), w=int(w * .8), h=int(h * .4), n=8, b=[it['X0'] - 20, it['Y0'], it['X0'] + w + 60, it['Y0'] + h + 160])
K.leaves(keep=K.way)

dep = np.clip((K.dep + 60) * 50, 0, 65535).astype(np.uint16)
Image.fromarray(np.dstack([dep >> 8, dep & 255, np.where(K.c.hit, 0, 255)]).astype(np.uint8)).save(os.path.join(OUT, 'depth.png'), optimize=True)
B.save(dict(id=ID, name=NAME, focus=[W // 2, H // 2], depth=dict(file='depth.png', unit='(x - y) / sqrt(2) in metres = (R * 256 + G) / 50 - 60; larger is nearer to the viewer')))
