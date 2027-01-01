"""Canal & Ridge (水路と尾根) comes alive: python live.py RUN_DIR NAME"""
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
    K.low = K.land(K.mat('canal'), LOW)
    K.bed(K.mat('canal'), K.low)


K = Live(os.path.join(HERE, 'work', 'place.npz'), sys.argv[1], sys.argv[2], dict(sunset='sunset', morning='day'), OUT, bed)
B, M = K.B, K.moods
K.way = np.zeros((H, W), bool)
scr = lambda x, y, z=0.0: (W / 2 + KX * ((x - CX) + (y - CY)), H / 2 + KY * ((x - CX) - (y - CY)) - KZ * z)
same = lambda a: K.each(lambda m: a)
near = lambda i: (K.items[i]['x'] - K.items[i]['y']) * R2
wet = K.mat('canal') & (K.own < 0)

# ---------------- water surface: reflections, ripples, crests, shoreline foam, sunlit glints
S = K.surface()
S.loop(water.reflect(wet, K.low, K.still[M[0]].astype(np.float32) @ [.30, .59, .11] / 255, K.c.hit & ~wet), every=2)
print('ripples', K.ripples(wet), 'crests', K.crests(wet))
K.wash(wet, K.low)
print('glints', K.glints(wet & ~np.logical_or.reduce([K.shade[m] for m in M]) & (K.shore > 12), n=55))
K.close()

# ---------------- gentle canal current flowing past both bridges
brook = [scr(x, y, LOW) for x, y in ((3.6, 12.0), (3.8, 6.0), (3.6, 0.5), (3.4, -5.0), (3.2, -11.0))]
K.stream(wet, brook, 36, -997)

# ---------------- birds & dragonflies
F = {m: np.clip(K.C[m].tint(W * .8, H * .3), .12, 1.15) for m in M}
fl = []
for a in pvdrawn.bird():
    v = B.frame(K.lit(a, 0, 0, F), whole=True)
    fl.append([v[0], v[1] - a.shape[1] // 2, v[2] - a.shape[0] // 2])
for k, (gx, gy, rx, ry, per, way) in enumerate(((420, 110, 180, 62, 24, 1), (260, 82, 200, 46, 30, -1))):
    B.track('bird', 955 + k * .1, m=['sunset', 'morning'], f=fl, dirs=16, wings=3, cx=gx, cy=gy, rx=rx, ry=ry, per=per, ph=round(.21 + .33 * k, 2), dir=way, glide=2, b=[gx - rx - 20, gy - ry - 20, gx + rx + 20, gy + ry + 20])

fly = [B.frame(K.lit(a, 0, 0, F), whole=True) for a in pvdrawn.dragonfly()]
at = [[int(q) for q in scr(*p)] for p in ((4.2, -3.5, LOW + .5), (5.0, 1.4, LOW + .8), (2.8, 2.2, LOW + .5), (3.6, -7.2, LOW + .5))]
B.track('flutter', 940, m=['sunset', 'morning'], f=fly, at=at, stay=4.5, fly=[0, 1, 2], rest=[3])

# ---------------- street lamps (sunset glow)
rng = np.random.RandomState(5)
o = rng.permutation(max(1, len(K.c.lights)))
big, small = T.halo(27, '#ffc070'), T.halo(17, '#ffb45c')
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

# ---------------- pink petals & wind-swaying plants
pt = [B.frame(K.lit(T.art(r, {'a': '#ffd3df', 'b': '#f29bb4'}), 420, 90), whole=True) for r in (['ab'], ['a', 'b'], ['ab', '.a'], ['aa'])]
for i in K.index(name='tree_pink'):
    it = K.items[i]
    w, h = it['rect'][2:]
    B.track('petals', 950, f=pt, x=it['X0'] + w // 2, y=it['Y0'] + int(h * .4), w=int(w * .8), h=int(h * .4), n=9, b=[it['X0'] - 20, it['Y0'], it['X0'] + w + 60, it['Y0'] + h + 160])
K.leaves(keep=K.way)

dep = np.clip((K.dep + 60) * 50, 0, 65535).astype(np.uint16)
Image.fromarray(np.dstack([dep >> 8, dep & 255, np.where(K.c.hit, 0, 255)]).astype(np.uint8)).save(os.path.join(OUT, 'depth.png'), optimize=True)
B.save(dict(id=ID, name=NAME, focus=[W // 2, H // 2], depth=dict(file='depth.png', unit='(x - y) / sqrt(2) in metres = (R * 256 + G) / 50 - 60; larger is nearer to the viewer')))
