"""World Map v2 — Astra WORLD_MAP_V2_ASTRA.md unified continuous Blender 5.3.1 pixel-art overworld."""
import math
import numpy as np

W, H = 1440, 810
CX, CY = 0.0, 0.0
SEED = 270102
KX, KY, KZ = 22.627416998, 11.313708499, 27.712812921

WATER_SEA_Z = 0.00

AREAS = {
    'litna_town':       dict(x=-4.0,  y=-14.0, z=0.50, label=(313, 617)),
    'riverside_meadow': dict(x=2.0,   y=-6.0,  z=0.85, label=(629, 569)),
    'mist_forest':      dict(x=0.0,   y=7.0,   z=1.65, label=(878, 396)),
    'old_mine':         dict(x=11.0,  y=9.0,   z=3.40, label=(1173, 456)),
    'ch2_port':         dict(x=-15.0, y=-3.0,  z=0.40, label=(313, 346)),
}

# Exact Astra Catmull-Rom control points: (x, y, water_z, full_width)
# Stop main river ribbon at estuary mouth (-13.5, -10.2) to avoid coplanar Z-fighting with Sea!
RIVER = [
    (-2.0,  14.5, 2.86, 1.15),
    (-2.0,  13.0, 2.80, 1.25),
    (-2.0,  10.1, 2.65, 1.50),
    (-2.0,   9.4, 0.65, 1.85),  # Waterfall plunge pool
    (-2.0,   7.0, 0.55, 2.15),
    (-4.0,   4.0, 0.40, 2.45),
    (-5.0,   0.0, 0.28, 2.75),
    (-5.0,  -4.0, 0.18, 3.05),
    (-6.0,  -8.0, 0.12, 3.35),
    (-7.0, -12.0, 0.08, 3.70),
    (-10.0,-12.0, 0.04, 4.85),
    (-13.2,-10.4, 0.015, 6.20),
]

MEADOW_CREEK = [
    ( 5.4, -0.6, 0.74, 0.80),
    ( 3.2, -3.8, 0.62, 1.00),
    ( 1.0, -6.0, 0.50, 1.22),
    (-1.0, -7.0, 0.35, 1.38),
    (-3.0, -6.0, 0.24, 1.48),
    (-5.0, -4.0, 0.18, 1.65),
]

ROADS = {
    'town_meadow': [
        (-4.0, -14.0), (-2.0, -12.0), (0.0, -10.0),
        (1.0, -8.0), (1.0, -6.0), (2.0, -6.0),
    ],
    'meadow_forest': [
        (2.0, -6.0), (3.0, -3.0), (2.0, 0.0),
        (1.0, 3.0), (0.0, 5.0), (0.0, 7.0),
    ],
    'forest_mine': [
        (0.0, 7.0), (3.0, 7.0), (5.0, 6.0),
        (7.0, 7.0), (9.0, 8.0), (11.0, 9.0),
    ],
}

FERRY_ROUTE = [
    (-6.5, -13.0, 0.08),
    (-7.0, -12.0, 0.08),
    (-6.0,  -8.0, 0.12),
    (-5.0,  -4.0, 0.18),
    (-5.0,   0.0, 0.28),
    (-4.0,   4.0, 0.40),
    (-2.0,   7.0, 0.55),
    (-1.65,  7.0, 0.55),
]

STEPPING_STONES = [
    (-1.45, -7.35), (-1.15, -7.12), (-0.85, -6.88),
    (-0.55, -6.64), (-0.25, -6.40), (0.05, -6.18),
]


def screen_px(x, y, z=0.0):
    return (
        W / 2.0 + KX * (x + y),
        H / 2.0 + KY * (x - y) - KZ * z,
    )


def catmull(pts, step=0.22):
    arr = [np.asarray(p, float) for p in pts]
    out = []
    m = len(arr)
    for i in range(m - 1):
        p0 = arr[max(0, i - 1)]
        p1 = arr[i]
        p2 = arr[i + 1]
        p3 = arr[min(m - 1, i + 2)]
        dist = float(np.linalg.norm(p2[:2] - p1[:2]))
        n = max(4, int(math.ceil(dist / step)))
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            val = 0.5 * (
                (2.0 * p1)
                + (p2 - p0) * t
                + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
                + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
            )
            out.append(val)
    out.append(arr[-1])
    return np.asarray(out, float)


def catmull_river(pts, step=0.18):
    """Interpolates XY with Catmull-Rom, water_z monotonically linearly per segment (keeps waterfall crisp!)."""
    arr = [np.asarray(p, float) for p in pts]
    out = []
    m = len(arr)
    for i in range(m - 1):
        p0 = arr[max(0, i - 1)]
        p1 = arr[i]
        p2 = arr[i + 1]
        p3 = arr[min(m - 1, i + 2)]
        dist = float(np.linalg.norm(p2[:2] - p1[:2]))
        n = max(4, int(math.ceil(dist / step)))
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            xy = 0.5 * (
                (2.0 * p1[:2])
                + (p2[:2] - p0[:2]) * t
                + (2.0 * p0[:2] - 5.0 * p1[:2] + 4.0 * p2[:2] - p3[:2]) * t2
                + (-p0[:2] + 3.0 * p1[:2] - 3.0 * p2[:2] + p3[:2]) * t3
            )
            z = p1[2] + (p2[2] - p1[2]) * t
            w = p1[3] + (p2[3] - p1[3]) * t
            out.append((float(xy[0]), float(xy[1]), float(z), float(w)))
    out.append(tuple(float(v) for v in arr[-1]))
    return np.asarray(out, float)


RIVER_SAMPLES = catmull_river(RIVER, step=0.22)
CREEK_SAMPLES = catmull_river(MEADOW_CREEK, step=0.20)


def _sstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))) if b != a else (1.0 if x >= a else 0.0)
    return t * t * (3.0 - 2.0 * t)


def _gauss(x, y, cx, cy, sx, sy, h):
    dx = (x - cx) / sx
    dy = (y - cy) / sy
    return h * math.exp(-0.5 * (dx * dx + dy * dy))


def _nearest_stream(x, y, samples):
    d2 = (samples[:, 0] - x) ** 2 + (samples[:, 1] - y) ** 2
    idx = int(np.argmin(d2))
    return math.sqrt(float(d2[idx])), float(samples[idx, 2]), float(samples[idx, 3])


def _sea_depth(x, y):
    # Open estuary bay occupying the upper-left corner & flowing out west
    bay = (
        (x + 21.0) / 10.5
    )
    est = _sstep(-11.0, -16.5, x + 0.35 * (y + 8.0))
    north_sea = _sstep(-10.5, -18.0, x - 0.12 * (y + 6.0)) * _sstep(6.0, -1.0, y)
    # Keep ch2_port peninsula solidly dry around (-15, -3)
    port_dx = (x - (-15.0)) / 5.4
    port_dy = (y - (-2.8)) / 4.2
    port_mask = math.exp(-0.5 * (port_dx * port_dx + port_dy * port_dy))
    # Keep litna_town southern shore dry around (-4, -14)
    lit_dx = (x - (-3.5)) / 6.2
    lit_dy = (y - (-14.5)) / 5.5
    lit_mask = math.exp(-0.5 * (lit_dx * lit_dx + lit_dy * lit_dy))
    s = max(est, north_sea * 0.95, 1.0 - _sstep(-22.0, -13.0, x))
    return max(0.0, min(1.0, s - port_mask * 1.15 - lit_mask * 1.05))


def raw_land_z(x, y):
    # Gentle organic base elevation rising from SW estuary (0.4) toward NE massif (5.5+)
    z = 0.48 + 0.042 * (x + 12.0) + 0.068 * (y + 10.0)
    # Subtle natural undulations
    z += 0.14 * math.sin(x * 0.18 + 0.4) * math.cos(y * 0.16 - 0.3)
    z += 0.08 * math.sin((x + y) * 0.27)

    # Tiered regional shaping matching WORLD_MAP_V2_ASTRA.md:
    # 1. Litna town flat terrace at (-4, -14) -> 0.50
    w_lit = math.exp(-((x + 3.5) ** 2 / 24.0 + (y + 13.8) ** 2 / 18.0))
    z = z * (1.0 - w_lit * 0.92) + 0.50 * (w_lit * 0.92)

    # 2. Riverside meadow broad sunlit basin at (2, -6) -> 0.85
    w_mdw = math.exp(-((x - 2.2) ** 2 / 34.0 + (y + 5.6) ** 2 / 26.0))
    z = z * (1.0 - w_mdw * 0.88) + 0.85 * (w_mdw * 0.88)

    # 3. Mist forest valley/ledge rising north of y=5 -> 1.65 to 2.65
    w_for = math.exp(-((x - 0.2) ** 2 / 30.0 + (y - 7.0) ** 2 / 16.0))
    z = z * (1.0 - w_for * 0.78) + 1.65 * (w_for * 0.78)
    # Waterfall shelf north of y=9.7
    z += 1.05 * _sstep(8.7, 10.6, y) * _sstep(14.0, 2.0, abs(x + 2.0))

    # 4. Old Mine craggy massif & portal terrace (11, 9) -> 3.40, peak (10, 13) -> 5.80
    z += _gauss(x, y, 11.2, 10.6, 5.8, 4.6, 2.05)
    z += _gauss(x, y, 10.4, 14.2, 5.4, 4.4, 2.95)
    z += _gauss(x, y, 16.5, 12.2, 5.8, 5.6, 2.25)
    # Wide flat carved quarry terrace directly in front of mine portal & ore cart rails!
    w_mine = math.exp(-((x - 10.9) ** 2 / 14.0 + (y - 7.3) ** 2 / 9.2))
    z = z * (1.0 - w_mine * 0.96) + 3.40 * (w_mine * 0.96)

    # 5. Ch.2 Port peninsula flat terrace (-15, -3) -> 0.40
    w_port = math.exp(-((x + 15.0) ** 2 / 18.0 + (y + 2.8) ** 2 / 12.0))
    z = z * (1.0 - w_port * 0.90) + 0.40 * (w_port * 0.90)

    # Distant northern cliff wall behind Mist Forest so top edge stays scenic
    z += _gauss(x, y, -3.5, 18.5, 9.0, 5.5, 2.6)
    z += _gauss(x, y, 3.8, 17.5, 7.5, 5.0, 2.4)

    return z


def terrain_z(x, y):
    z = raw_land_z(x, y)

    # Carve bay/estuary coast
    sd = _sea_depth(x, y)
    if sd > 0.0:
        z = z * (1.0 - sd) + (-1.05) * sd

    # Carve main river bed cleanly beneath RIVER_SAMPLES
    dr, wzr, wr = _nearest_stream(x, y, RIVER_SAMPLES)
    half_r = wr * 0.56
    bank_r = wr * 0.56 + 1.15
    if dr < bank_r:
        t = _sstep(half_r * 0.62, bank_r, dr)
        bed = wzr - 0.62
        z = bed * (1.0 - t) + z * t

    # Carve meadow creek bed cleanly beneath CREEK_SAMPLES
    dc, wzc, wc = _nearest_stream(x, y, CREEK_SAMPLES)
    half_c = wc * 0.56
    bank_c = wc * 0.56 + 0.82
    if dc < bank_c:
        t = _sstep(half_c * 0.62, bank_c, dc)
        bed = wzc - 0.42
        z = min(z, bed * (1.0 - t) + z * t)

    # Slight organic bevels around town & port waterlines
    return z


def stream_info(x, y):
    dr, wzr, wr = _nearest_stream(x, y, RIVER_SAMPLES)
    dc, wzc, wc = _nearest_stream(x, y, CREEK_SAMPLES)
    in_r = dr <= wr * 0.62
    in_c = dc <= wc * 0.62
    return (in_r or in_c), min(dr / max(0.2, wr * 0.5), dc / max(0.2, wc * 0.5)), wzr if dr < dc else wzc
