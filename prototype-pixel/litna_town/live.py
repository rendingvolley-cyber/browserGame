"""Litna Town v2 comes alive: bobbing boat, spinning 12-paddle wheel, smoke x2, birds, heron, dragonflies, fireflies, lamps, sakura petals & ripples!"""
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
    K.low = K.land(K.mat('harbour'), LOW)
    K.bed(K.mat('harbour'), K.low)


K = Live(os.path.join(HERE, 'work', 'place.npz'), sys.argv[1], sys.argv[2], dict(morning='day', sunset='sunset', night='night'), OUT, bed)
B, M = K.B, K.moods
K.way = np.zeros((H, W), bool)
scr = lambda x, y, z=0.0: (W / 2 + KX * ((x - CX) + (y - CY)), H / 2 + KY * ((x - CX) - (y - CY)) - KZ * z)
same = lambda a: K.each(lambda m: a)
near = lambda i: (K.items[i]['x'] - K.items[i]['y']) * R2
wet = K.mat('harbour') & (K.own < 0)

# ---------------- Bobbing teal Rowboat!
im, d, x0, y0 = K.solo('boat', ('Boat',))
under, e = K.mirror(im, x0, y0, h=7)
fr = K.front(im, d, x0, y0, [(a, b) for a in (-1, 0, 1) for b in (-2, 0, 2)], but=wet, under=(np.logical_or.reduce([u[M[0]][..., 3] > 0 for u in under]), x0 - e, y0))
B.track('move', float(np.median(d[im[M[0]][..., 3] > 0])), f=[B.frame(im, x0, y0, whole=True)], fps=1, p=dict(ay=1.3, ty=4.6, vx=1.1, vt=37), under=[B.frame(u, x0 - e, y0) for u in under], **(dict(front=fr) if fr else {}))

# ---------------- Spinning 12-paddle Waterwheel!
wheel = []
for k in range(STEPS):
    im, d, x0, y0 = K.solo('wheel', ('Wheel',), '_%d_%d' % (k, STEPS), above=LOW + .04)
    q = np.s_[y0:y0 + d.shape[0], x0:x0 + d.shape[1]]
    for m in M:
        im[m][K.dep[q] > d + .2] = 0
    K.way[q] |= im[M[0]][..., 3] > 0
    wheel.append(B.frame(im, x0, y0))
B.track('loop', float(np.median(d)), f=wheel, fps=7)

# ---------------- Water reflections, ripples, crests, foam wash & sun glints
S = K.surface()
S.loop(water.reflect(wet, K.low, K.still[M[0]].astype(np.float32) @ [.30, .59, .11] / 255, K.c.hit & ~wet), every=2)
print('ripples', K.ripples(wet), 'crests', K.crests(wet))
K.wash(wet, K.low)
print('glints', K.glints(wet & ~np.logical_or.reduce([K.shade[m] for m in M]) & (K.shore > 14), n=85))
K.close()

brook = [scr(x, y, LOW) for x, y in ((3.9, 14), (3.9, 8), (3.9, 4), (3.9, 0), (3.9, -3.5), (3.9, -6.5))]
yy, xx = np.mgrid[0:H, 0:W]
u, v = (xx - W / 2) / KX, (yy - H / 2 + KZ * LOW) / KY
K.stream(wet & ((u - v) / 2 + CY > -6.5), brook, 36, -997)
a, b = scr(WHEEL[0], WHEEL[1] - 1.0, LOW), scr(WHEEL[0], WHEEL[1] + 1.0, LOW)
x0, y0 = max(0, int(a[0]) - 26), max(0, int(b[1]) - 16)
K.foot(water.foot(wet[y0:y0 + 56, x0:x0 + 96], [(a[0] - x0, a[1] - y0), (b[0] - x0, b[1] - y0)], N=16, r=(1.4, 3.6), out=12., drops=8, up=9., mist=False, bank=2.6), x0, y0, -996)

# ---------------- Chimney smoke (Inn + Forge!), birds, heron, dragonflies, fireflies
for bld, dx_c, dy_c, h_c in ((INN, 1.1, -1.2, 6.8), (WORKSHOP, 0.9, -0.9, 4.7)):
    cx, cy = (int(q) for q in scr(bld[0] + dx_c, bld[3] + dy_c, h_c))
    puff = []
    for a in T.smoke():
        r = a.shape[0] // 2
        v = B.frame(K.lit(a, cx, cy, {m: np.clip(K.C[m].tint(cx, cy), 0, 1.1) for m in M}), whole=True)
        puff.append([v[0], v[1] - r, v[2] - r])
    B.track('smoke', 8, f=puff, x=cx, y=cy, dx=16, dy=62, life=5.2, every=.85, b=[cx - 60, cy - 110, cx + 40, cy])

F = {m: np.clip(K.C[m].tint(W * .8, H * .3), .12, 1.15) for m in M}
fl = []
for a in pvdrawn.bird():
    v = B.frame(K.lit(a, 0, 0, F), whole=True)
    fl.append([v[0], v[1] - a.shape[1] // 2, v[2] - a.shape[0] // 2])
for k, (gx, gy, rx, ry, per, way) in enumerate(((460, 180, 220, 75, 23, 1), (860, 160, 240, 60, 31, -1))):
    B.track('bird', 955 + k * .1, m=['morning', 'sunset'], f=fl, dirs=16, wings=3, cx=gx, cy=gy, rx=rx, ry=ry, per=per, ph=round(.17 + .37 * k, 2), dir=way, glide=2, b=[gx - rx - 20, gy - ry - 20, gx + rx + 20, gy + ry + 20])

i = K.index(mv='heron')[0]
it, fr = K.items[i], []
for a in pvdrawn.heron():
    fr.append(B.frame(K.lit(a, 0, 0, {m: K.C[m].F.get(i, np.ones(3)) for m in M}), it['X0'], it['Y0'], whole=True))
B.track('loop', near(i), f=fr, fps=2, q=[0] * 13 + [1] * 6 + [0] * 9 + [2] * 5 + [0] * 7)

fly = [B.frame(K.lit(a, 0, 0, F), whole=True) for a in pvdrawn.dragonfly()]
at = [[int(q) for q in scr(*p)] for p in ((5.8, -6.2, LOW + .5), (7.6, -5.2, LOW + 1.2), (4.4, -7.8, .35), (3.4, -9.6, LOW + .5))]
B.track('flutter', 940, m=['morning', 'sunset'], f=fly, at=at, stay=4.5, fly=[0, 1, 2], rest=[3])
glow = [B.frame(same(T.art(r, {'a': ('#d8f58a', 150), 'b': ('#f6ffc4', 255)})), whole=True) for r in (['a'], ['.a.', 'aba', '.a.'])]
B.track('firefly', 941, m=['night'], f=glow, at=[[int(q) for q in scr(*p)] for p in ((7.6, -5.2, .4), (6.8, -3.0, .3), (1.9, -9.8, .3), (-3.0, -6.8, .8), (8.2, -1.6, .5), (-7.2, -2.2, 1.4))])

# ---------------- Warm glowing lamps & drifting sakura petals!
rng = np.random.RandomState(3)
o = rng.permutation(len(K.c.lights))
big, small = T.halo(24, '#ffc070'), T.halo(16, '#ffb45c')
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

pt = [B.frame(K.lit(T.art(r, {'a': '#ffd3df', 'b': '#f29bb4'}), 470, 90), whole=True) for r in (['ab'], ['a', 'b'], ['ab', '.a'], ['aa'])]
for i in K.index(name='tree_pink'):
    it = K.items[i]
    w, h = it['rect'][2:]
    B.track('petals', 950, f=pt, x=it['X0'] + w // 2, y=it['Y0'] + int(h * .4), w=int(w * .8), h=int(h * .4), n=9, b=[it['X0'] - 20, it['Y0'], it['X0'] + w + 60, it['Y0'] + h + 160])
K.leaves(keep=K.way)

dep = np.clip((K.dep + 60) * 50, 0, 65535).astype(np.uint16)
Image.fromarray(np.dstack([dep >> 8, dep & 255, np.where(K.c.hit, 0, 255)]).astype(np.uint8)).save(os.path.join(OUT, 'depth.png'), optimize=True)
B.save(dict(id=ID, name=NAME, focus=[W // 2, H // 2], depth=dict(file='depth.png', unit='(x - y) / sqrt(2) in metres = (R * 256 + G) / 50 - 60; larger is nearer to the viewer')))
