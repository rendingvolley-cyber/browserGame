"""Old Mine v2 — Astra OLD_MINE_ASTRA.md blue-slate & terracotta underground boss quarry (1440x810)."""
import argparse, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import bpy
import pvkit
from pvkit import *
import pvparts as pp
from pvparts import *
import pvlive
from pvnature import land
from plan import *

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--name', default='r')
ap.add_argument('--spp', type=int, default=14)
ap.add_argument('--mood', default='night')
ap.add_argument('--px', action='store_true')
ap.add_argument('--walk', action='store_true')
ap.add_argument('--live', default='')
ap.add_argument('--jobs', default='')
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
os.makedirs(A.out, exist_ok=True)
pvkit.PIXEL[0] = True

V = View(W, H, CX, CY, 0)
sc = new_scene()
V.make(sc)
P = pal()

# Astra blue-slate & terracotta palette!
P['water'] = water('mine_seepage', '#102936', '#205063', '#57969b', rough=.06, wave=.75, glossy=.38)
P['slate_dk'] = bricks('om_slate_dk', '#324152', '#273447', '#1c2432', .74, .34, .022)
P['slate_mid'] = bricks('om_slate_mid', '#54687c', '#485c70', '#2c3a4c', .72, .34, .022)
P['slate_hi'] = flat('om_slate_hi', '#6c7e8c', vary=.09)
P['terra'] = bricks('om_terra', '#975340', '#7e4234', '#4d2b28', .70, .30, .022)
P['floor'] = bricks('om_floor', '#68717a', '#5b646e', '#3e454e', .82, .82, .026)
P['floor_deck'] = planks('om_deck', '#76503a', '#62412f', '#382a29', .24, 2.4)
P['timber'] = flat('om_timber', '#6b4734', vary=.08)
P['timber_dk'] = flat('om_timber_dk', '#3d2c28', vary=.08)
P['iron'] = flat('om_iron', '#48555c', rough=.52, metal=.70, vary=.06)
P['iron_dk'] = flat('om_iron_dk', '#2b353e', rough=.58, metal=.65, vary=.06)
P['rust'] = flat('om_rust', '#9a4c30', rough=.72, metal=.35, vary=.08)
P['void'] = flat('om_void', '#12101a', rough=1.0, spec=0.0, vary=0.0)
P['lamp_glow'] = litglass('om_lamp_glow', '#b85621', '#ffaa43', '#ffe6a0', s=2.6, scale=1.6, cam=1.0)
P['rune_glow'] = litglass('om_rune_glow', '#35666d', '#65b7b4', '#b5f1de', s=1.8, scale=2.2, cam=1.0)

# 1. Subterranean Seepage Water Pool (WATER_Z = -1.65) — bounded strictly inside the cutaway quarry!
wb = MB('Water', 'Water')
wb.face([(-15.0, -9.0, WATER_Z), (-8.5, -9.0, WATER_Z), (-8.5, -3.0, WATER_Z), (-15.0, -3.0, WATER_Z)], P['water'])
wb.done()

# 2. Clean Cutaway Isometric Diorama (ZERO infinite ±52m dead slabs — field ends where gameplay ends!)
SLAB_BOT = WATER_Z - 1.4

#    Lower Yard surrounding the seepage pool (X=-15..-7, Y=-9..10, notched cleanly for POOL!)
lb = MB('LowerYard', 'Ground')
lb.box(-15.2, -3.5, SLAB_BOT, -7.0, 10.6, LOWER_YARD, P['slate_mid'], P['slate_dk'])
lb.box(-9.0, -8.9, SLAB_BOT, -7.0, -3.5, LOWER_YARD, P['slate_mid'], P['slate_dk'])
lb.box(-15.2, -8.9, SLAB_BOT, -14.3, -3.5, LOWER_YARD, P['slate_mid'], P['slate_dk'])
lb.box(-15.2, -9.3, SLAB_BOT, -8.6, -8.5, LOWER_YARD, P['slate_mid'], P['slate_dk'])
lb.done()

#    Main Octagonal Boss Arena Floor + South Entry Jetty + North Bell Dais (strictly playable footprint!)
ab = MB('BossArena', 'Ground')
# Playable center core (X=-7..8, Y=-6.6..12.2) + cutaway rock base
ab.box(-7.0, -6.6, SLAB_BOT, 8.0, 12.2, BOSS_ARENA, P['floor'], P['slate_mid'])
# Entry landing projecting cleanly OUT to the front diorama edge (portalWest sits RIGHT at the edge!)
ab.box(ENTRY[0], -8.6, SLAB_BOT, ENTRY[2], -6.4, ENTRY_Z, P['slate_hi'], P['slate_dk'])
# Beveled subtle side aprons wrapping octagonal feel
ab.box(-6.8, -6.6, BOSS_ARENA - 0.1, 7.8, 8.2, BOSS_ARENA + 0.01, P['floor'], P['slate_mid'])
ab.done()

#    Raised East Loading Deck (X=8..14.6, Y=-3..8.8, Z = LOADING_DECK = 1.20)
db = MB('LoadingDeck', 'Ground')
db.box(DECK[0], DECK[1], SLAB_BOT, 14.6, 8.8, LOADING_DECK, P['floor_deck'], P['terra'])
db.done()

# 3. Layered Stratified Cliff Backing Wall framing ONLY North & West edges (crisp diorama cross-section!)
cb = MB('QuarryCliffs', 'Ground')
# Deep calm indigo-slate subterranean chasm backdrop (ZERO pure #000000 void, ZERO noisy brick repeat outside quarry!)
cb.box(-56.0, -56.0, SLAB_BOT - 3.6, 56.0, 56.0, SLAB_BOT - 0.15, P['void'])
# Outer sculpted cavern rock buttresses (crag silhouettes, NOT floating cubes or brick carpet!)
from pvnature import crag as om_crag
for ox, oy, oz0, oz1, r_, sd_ in (
    (-22.0, -9.0, SLAB_BOT - 0.5, LOWER_YARD + 0.8, 4.2, 501),
    (-20.5, 4.0, SLAB_BOT - 0.5, 4.8, 4.6, 502),
    (-16.0, 18.5, SLAB_BOT - 0.5, 8.2, 5.2, 503),
    (-3.0, 18.8, SLAB_BOT - 0.5, 8.8, 5.4, 504),
    (11.0, 18.2, SLAB_BOT - 0.5, 8.4, 5.0, 505),
    (21.0, 8.0, SLAB_BOT - 0.5, 5.2, 4.6, 506),
    (21.5, -5.5, SLAB_BOT - 0.5, LOWER_YARD + 0.4, 4.0, 507),
):
    om_crag(cb, [P['slate_dk'], P['void']], ox, oy, oz0, oz1, r_, sd_)
# Stratified quarry cliffs behind North & West edges
for z0, z1, y0, mat in (
    (BOSS_ARENA, 1.8, 11.4, P['slate_dk']),
    (1.8, 2.5, 11.8, P['terra']),
    (2.5, 4.4, 12.2, P['slate_mid']),
    (4.4, 5.2, 12.6, P['terra']),
    (5.2, 7.2, 13.0, P['slate_dk']),
):
    cb.box(-15.8, y0, z0, 14.6, 14.8, z1, mat)
# West quarry rock backing behind Timber Mine Portal
for z0, z1, x1, mat in (
    (LOWER_YARD, 1.2, -14.8, P['slate_dk']),
    (1.2, 2.1, -15.2, P['terra']),
    (2.1, 4.2, -15.6, P['slate_mid']),
    (4.2, 5.8, -16.0, P['slate_dk']),
):
    cb.box(-17.4, -3.6, z0, x1, 14.8, z1, mat)
# Subtle east back corner outcrop behind loading deck winch
cb.box(13.8, 4.6, LOADING_DECK, 15.6, 11.6, LOADING_DECK + 2.2, P['slate_mid'])
cb.box(14.0, 5.2, LOADING_DECK + 2.2, 15.6, 11.6, LOADING_DECK + 2.9, P['terra'])
cb.done()

# 4. Two Smooth Stone Staircases connecting Lower Yard <-> Boss Arena <-> Loading Deck!
stb = MB('Stairs', 'Ground')
stairs(stb, P, LOWER_STAIRS[0], LOWER_STAIRS[1], LOWER_STAIRS[2], LOWER_STAIRS[3], LOWER_YARD, BOSS_ARENA, '+x')
stairs(stb, P, DECK_STAIRS[0], DECK_STAIRS[1], DECK_STAIRS[2], DECK_STAIRS[3], BOSS_ARENA, LOADING_DECK, '+x')
stb.done()

# 5. Weathered Timber Mine Portal (-11.5, 7.5, LOWER_YARD, opening toward -Y)
mp = MB('MinePortal', 'Ground')
px, py, pz = MINE_PORTAL
# Dark recessed tunnel interior
mp.box(px - 2.2, py + 0.1, pz, px + 2.2, py + 4.4, pz + 3.6, P['void'])
# Three sets of heavy timber shoring arches!
for dy in (0.0, 1.35, 2.70):
    mp.box(px - 2.55, py + dy - 0.22, pz, px - 2.12, py + dy + 0.22, pz + 3.7, P['timber'])
    mp.box(px + 2.12, py + dy - 0.22, pz, px + 2.55, py + dy + 0.22, pz + 3.7, P['timber'])
    mp.box(px - 2.72, py + dy - 0.26, pz + 3.55, px + 2.72, py + dy + 0.26, pz + 4.10, P['timber_dk'])
# Cross braces & iron straps
mp.box(px - 2.65, py - 0.28, pz + 3.45, px + 2.65, py - 0.18, pz + 3.58, P['iron'])
mp.done()

# 6. Iron Rails, Wooden Sleepers & Rusting Minecart on Loading Deck!
rb = MB('RailsAndCart', 'Ground')
for rx, y0, y1, rz in RAILS:
    y = y0
    while y <= y1:
        rb.box(rx - 0.85, y - 0.09, rz, rx + 0.85, y + 0.09, rz + 0.10, P['timber_dk'])
        y += SLEEPER_INTERVAL
    for off in (-RAIL_GAUGE * 0.5, RAIL_GAUGE * 0.5):
        rb.box(rx + off - 0.05, y0, rz + 0.09, rx + off + 0.05, y1, rz + 0.20, P['iron'])

# Rusting Minecart parked at MINECART (11.0, 2.0, LOADING_DECK)
mx, my, mz = MINECART
rb.box(mx - 0.86, my - 1.05, mz + 0.42, mx + 0.86, my + 1.05, mz + 1.48, P['rust'])
rb.box(mx - 0.72, my - 0.90, mz + 1.15, mx + 0.72, my + 0.90, mz + 1.62, P['slate_dk'])
for wx in (-0.68, 0.68):
    for wy in (-0.62, 0.62):
        rb.cyl(mx + wx, my + wy, mz + 0.16, mz + 0.44, 0.26, P['iron_dk'], n=10)
# Loading deck wooden winch frame
wx_, wy_, wz_ = WINCH
rb.box(wx_ - 0.55, wy_ - 0.15, wz_, wx_ - 0.35, wy_ + 0.15, wz_ + 1.9, P['timber'])
rb.box(wx_ + 0.35, wy_ - 0.15, wz_, wx_ + 0.55, wy_ + 0.15, wz_ + 1.9, P['timber'])
rb.box(wx_ - 0.65, wy_ - 0.12, wz_ + 1.4, wx_ + 0.65, wy_ + 0.12, wz_ + 1.65, P['iron'])
rb.done()

# 7. MASSIVE Ancient Cracked Iron Bell & Broken Timber Frame (Centerpiece Landmark!)
bf = MB('BellFrame', 'Ground')
bx, by, bz = BELL_CENTER
# Raised stone dais plinth (strictly at y >= 8.0 so zero foreground combat obstruction!)
bf.box(-4.6, 8.2, bz, 4.6, 12.2, bz + 0.48, P['slate_dk'], P['slate_hi'])
# Twin colossal weathered timber pillars + heavy top crossbeam!
for px_ in (BELL_LEFT[0], BELL_RIGHT[0]):
    bf.box(px_ - 0.36, by - 0.36, bz + 0.48, px_ + 0.36, by + 0.36, bz + 6.95, P['timber'])
    bf.box(px_ - 0.42, by - 0.42, bz + 2.0, px_ + 0.42, by + 0.42, bz + 2.28, P['iron'])
    bf.box(px_ - 0.42, by - 0.42, bz + 5.2, px_ + 0.42, by + 0.42, bz + 5.48, P['iron'])
bf.box(-4.4, by - 0.42, bz + 6.55, 4.4, by + 0.42, bz + 7.25, P['timber_dk'])
bf.box(-4.5, by - 0.48, bz + 7.25, 4.5, by + 0.48, bz + 7.42, P['iron'])
# Heavy hanging chains (one intact, one snapped shorter!)
bf.box(-0.75, by - 0.10, bz + 5.2, -0.55, by + 0.10, bz + 6.65, P['iron_dk'])
bf.box(0.55, by - 0.10, bz + 5.85, 0.75, by + 0.10, bz + 6.65, P['iron_dk'])
bf.done()

# Turned giant ancient iron bell mesh with glowing teal rune band!
def build_bell():
    me = bpy.data.meshes.new('AncientBell')
    segs = 28
    verts, faces, fmat = [], [], []
    bell_z0 = bz + 2.15
    for ri, (rad, lz) in enumerate(BELL_PROFILE):
        for s in range(segs):
            a = s * math.tau / segs
            # Jagged ancient crack notch running up camera-facing side!
            r_mod = rad
            if s == 20 and ri <= 5:
                r_mod *= 0.86
            verts.append((bx + math.cos(a) * r_mod, by + math.sin(a) * r_mod, bell_z0 + lz))
    for ri in range(len(BELL_PROFILE) - 1):
        for s in range(segs):
            # Missing sliver for dramatic crack!
            if s == 20 and ri <= 4:
                continue
            s2 = (s + 1) % segs
            a = ri * segs + s
            b = ri * segs + s2
            c = (ri + 1) * segs + s2
            d = (ri + 1) * segs + s
            faces.append((a, b, c, d))
            # Glowing ancient teal rune band near lower belly!
            fmat.append(1 if ri == 2 else (2 if ri == 0 else 0))
    me.from_pydata(verts, [], faces)
    for m in (P['iron_dk'], P['rune_glow'], P['rust']):
        me.materials.append(m)
    me.polygons.foreach_set('material_index', fmat)
    me.update()
    ob = bpy.data.objects.new('AncientBell', me)
    coll('Ground').objects.link(ob)

build_bell()

# Safety lantern physical posts
lp = MB('LanternPosts', 'Ground')
for lx, ly, lz in LANTERNS:
    lp.box(lx - 0.08, ly - 0.08, lz, lx + 0.08, ly + 0.08, lz + 0.98, P['timber_dk'])
    lp.box(lx - 0.13, ly - 0.13, lz + 0.96, lx + 0.13, ly + 0.13, lz + 1.24, P['lamp_glow'])
lp.done()


def light(mood):
    pvlive.clear_lights()
    if mood == 'morning':
        world_gradient('#718da7', '#bbc5c8', .58)
        sun('Shaft', (-.68, -.90, 1.04), '#ffe0af', 3.8, 1.5)
        sun('Bounce', (.9, -.5, .38), '#a8c9db', .68, 55)
        power = 12
    elif mood == 'sunset':
        world_gradient('#685c80', '#c48364', .62)
        sun('Shaft', (.88, -.40, .42), '#ffad63', 3.4, 2.0)
        sun('Bounce', (-.6, -.75, .55), '#a8afdf', .60, 60)
        power = 24
    else:
        world_gradient('#24334f', '#344663', .48)
        sun('Moon', (-.55, -.80, 1.25), '#a6c3ef', 1.45, 2.0)
        sun('Bounce', (.8, -.6, .35), '#8299ce', .44, 60)
        power = 38
    for i, (x, y, z) in enumerate(LANTERNS):
        point('MineLamp_%02d' % i, (x, y, z + 1.15), '#ffb454', power, .24)
    point('BellRuneGlow', (BELL_CENTER[0], BELL_CENTER[1] - 1.2, 3.0), '#65b7b4', 32 if mood == 'night' else 16, .55)
    # Soft rim fill so subterranean cavern ledges stay legible blue-slate (never dead flat black!)
    point('CavernRimW', (-19.0, -4.0, 1.6), '#5ca4b0', 28 if mood == 'night' else 18, 1.2)
    point('CavernRimE', (18.2, 1.5, 1.8), '#5ca4b0', 26 if mood == 'night' else 16, 1.2)


GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
if A.walk:
    from pvwalk import walkcheck
    if A.live:
        pvlive.stage(GONE, CAST)
    walkcheck(V, [tuple(SPAWN)], {
        'portal_west': tuple(PORTAL_WEST),
        'iron_bud': tuple(ENEMIES['om_iron_bud']),
        'soot_lamp': tuple(ENEMIES['om_soot_lamp']),
        'bell_eater': tuple(ENEMIES['om_bell_eater']),
        'arena_left': (-5.5, 0.0, BOSS_ARENA),
        'arena_right': (5.5, 0.0, BOSS_ARENA),
        'arena_back': (0.0, 6.5, BOSS_ARENA),
        'lower_yard': (-11.0, -1.5, LOWER_YARD),
        'loading_deck': (9.0, 0.0, LOADING_DECK),
    }, BOUNDS, os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)

setup_cycles(W, H, A.spp, transparent=True, exposure=-.04)
if A.live:
    from pvjobs import run
    run(A, globals(), dict(
        gone=GONE, cast=CAST, afloat=(),
        solo={}, poses={}, houses=(),
        dark=.2,
    ))
