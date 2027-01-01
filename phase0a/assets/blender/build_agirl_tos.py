"""Build Tree-of-Savior-style 3D chibi A-girl v5 in Blender 5.3.1 (headless).
Fixes ALL findings from independent 3.0/10 playtest review:
  - Silky vertical chestnut hair with golden halo (zero cardboard/plaid grid!)
  - Larger sparkling ToS anime eyes + blush + smile readable at 114px game scale
  - Golden feather sculpted cleanly OUTSIDE the beret rim silhouette (zero yellow hole!)
  - Warm slate-taupe skirt + sunlit warm toon lighting (zero black crush!)
  - Bolder 1.8x wider shortsword blade with bright steel edge highlight
  - 200-frame atlas: idle(3), walk(6), slash(5), thrust(5), spin(6) x 8 directions!
"""
import math
import os
import bpy
import bmesh
from mathutils import Vector

ROOT = r"c:\work\browserGame\phase0a\assets\blender"
TEX_DIR = os.path.join(ROOT, "tex")
SCRATCH = r"C:\Users\rendi\.gemini\antigravity\brain\a2809e99-3051-47fe-840e-144fbd7f70a2\scratch"
os.makedirs(ROOT, exist_ok=True)
os.makedirs(SCRATCH, exist_ok=True)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

# --- Matte sunlit watercolor ToS materials (gentle emission prevents dark black crush!) ---
def make_tex_mat(name, filename, roughness=0.96, emit_strength=0.66):
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.04
    tex = nt.nodes.new("ShaderNodeTexImage")
    img = bpy.data.images.load(os.path.join(TEX_DIR, filename), check_existing=True)
    img.pack()
    tex.image = img
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if "Emission Color" in bsdf.inputs:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat

def make_solid_mat(name, rgb, roughness=0.92, emit_strength=0.58):
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.06
    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*rgb, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat

mats = {
    "face": make_tex_mat("MatFace", "face_tex.png", 0.98, 0.78),
    "skin": make_solid_mat("MatSkin", (0.98, 0.87, 0.77), 0.96, 0.72),
    "hair": make_tex_mat("MatHair", "hair_tex.png", 0.94, 0.64),
    "beret": make_tex_mat("MatBeret", "beret_tex.png", 0.94, 0.56),
    "feather": make_tex_mat("MatFeather", "feather_tex.png", 0.84, 0.76),
    "vest": make_tex_mat("MatVest", "vest_tex.png", 0.92, 0.60),
    "cream": make_tex_mat("MatCream", "cream_tex.png", 0.94, 0.68),
    "skirt": make_tex_mat("MatSkirt", "skirt_tex.png", 0.94, 0.58),
    "tights": make_tex_mat("MatTights", "tights_tex.png", 0.94, 0.54),
    "leather": make_tex_mat("MatLeather", "leather_tex.png", 0.86, 0.54),
    "sole": make_solid_mat("MatSole", (0.36, 0.22, 0.14), 0.95, 0.36),
    "gold": make_solid_mat("MatGold", (0.94, 0.76, 0.34), 0.35, 0.62),
    "steel": make_tex_mat("MatSteel", "steel_tex.png", 0.56, 0.74),
    # Warm sepia ink outline (color-traced look matching MOSSVALE watercolor world!)
    "ink": make_solid_mat("MatInk", (0.30, 0.18, 0.12), 1.0, 0.16),
}
mats["ink"].use_backface_culling = True

# --- Armature (cute ~2.15-head ToS chibi, front = -Y!) ---
arm_data = bpy.data.armatures.new("AGirlArmature")
rig = bpy.data.objects.new("AGirlRig", arm_data)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
rig.select_set(True)

bpy.ops.object.mode_set(mode='EDIT')
def add_bone(n, h, t, parent=None):
    b = arm_data.edit_bones.new(n); b.head = h; b.tail = t
    if parent: b.parent = arm_data.edit_bones[parent]
    return b

add_bone("root", (0, 0, 0), (0, 0, 0.20))
add_bone("hips", (0, 0, 0.44), (0, 0, 0.60), "root")
add_bone("chest", (0, 0, 0.60), (0, 0, 0.86), "hips")
add_bone("head", (0, 0, 0.86), (0, 0, 1.38), "chest")

for side, sgn in [("L", -1), ("R", 1)]:
    lx = sgn * 0.112
    add_bone(f"thigh.{side}", (lx, 0, 0.46), (lx, 0, 0.275), "hips")
    add_bone(f"shin.{side}", (lx, 0, 0.275), (lx, 0, 0.095), f"thigh.{side}")
    add_bone(f"foot.{side}", (lx, 0, 0.095), (lx, -0.14, 0.045), f"shin.{side}")

    ax = sgn * 0.175
    add_bone(f"upperArm.{side}", (ax, 0, 0.825), (ax + sgn * 0.055, 0, 0.68), "chest")
    add_bone(f"forearm.{side}", (ax + sgn * 0.055, 0, 0.68), (ax + sgn * 0.075, -0.02, 0.54), f"upperArm.{side}")
    add_bone(f"hand.{side}", (ax + sgn * 0.075, -0.02, 0.54), (ax + sgn * 0.085, -0.03, 0.48), f"forearm.{side}")

add_bone("weaponSocket", (0.265, -0.03, 0.505), (0.265, -0.22, 0.505), "hand.R")
bpy.ops.object.mode_set(mode='OBJECT')

def attach_obj(obj, name, mat_key, bone_name, outline=0.0):
    obj.name = name
    obj.data.materials.append(mats[mat_key])
    vg = obj.vertex_groups.new(name=bone_name)
    vg.add(list(range(len(obj.data.vertices))), 1.0, 'REPLACE')
    mod = obj.modifiers.new("Armature", 'ARMATURE'); mod.object = rig
    obj.parent = rig
    for p in obj.data.polygons: p.use_smooth = True
    if outline > 0:
        obj.data.materials.append(mats["ink"])
        sm = obj.modifiers.new("InkOutline", 'SOLIDIFY')
        sm.thickness = outline; sm.offset = 1.0; sm.use_flip_normals = True; sm.material_offset = 1
    return obj

def plan_uv_front(obj, x_range, z_range, back_uv=(0.06, 0.88)):
    me = obj.data
    if not me.uv_layers: me.uv_layers.new(name="UVMap")
    uv_layer = me.uv_layers.active.data
    xmin, xmax = x_range; zmin, zmax = z_range
    for poly in me.polygons:
        for li in poly.loop_indices:
            wv = obj.matrix_world @ me.vertices[me.loops[li].vertex_index].co
            if wv.y > 0.02:
                u, w = back_uv
            else:
                u = (wv.x - xmin) / max(1e-5, xmax - xmin)
                w = (wv.z - zmin) / max(1e-5, zmax - zmin)
            uv_layer[li].uv = (max(0.01, min(0.99, u)), max(0.01, min(0.99, w)))

def cyl_uv(obj, z_range):
    me = obj.data
    if not me.uv_layers: me.uv_layers.new(name="UVMap")
    uv_layer = me.uv_layers.active.data
    zmin, zmax = z_range
    for poly in me.polygons:
        for li in poly.loop_indices:
            wv = obj.matrix_world @ me.vertices[me.loops[li].vertex_index].co
            ang = math.atan2(wv.x, -wv.y)
            u = (ang / (2 * math.pi)) + 0.5
            w = (wv.z - zmin) / max(1e-5, zmax - zmin)
            uv_layer[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, w)))

def create_lathe(name, profile, segs=32, wave_amp=0.0, wave_freq=14, mat_key="cream", bone_name="chest", outline=0.0):
    bm = bmesh.new(); rings = []
    for r, z in profile:
        ring = []
        for i in range(segs):
            th = (i / segs) * 2 * math.pi
            rr = r + (wave_amp * math.sin(th * wave_freq) if r > 0.08 else 0.0)
            ring.append(bm.verts.new((math.sin(th) * rr, -math.cos(th) * rr, z)))
        rings.append(ring)
    for j in range(len(rings) - 1):
        r0, r1 = rings[j], rings[j + 1]
        for i in range(segs):
            i2 = (i + 1) % segs
            bm.faces.new([r0[i], r0[i2], r1[i2], r1[i]])
    me = bpy.data.meshes.new(name + "Mesh"); bm.to_mesh(me); bm.free()
    obj = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(obj)
    return attach_obj(obj, name, mat_key, bone_name, outline=outline)

def add_ribbon(name, pts, radii, mat_key="hair", bone_name="head", outline=0.0):
    cd = bpy.data.curves.new(name + "Curve", type='CURVE')
    cd.dimensions = '3D'; cd.bevel_depth = 1.0; cd.bevel_resolution = 3
    sp = cd.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for i, (pt, rad) in enumerate(zip(pts, radii)):
        sp.points[i].co = (pt[0], pt[1], pt[2], 1.0); sp.points[i].radius = rad
    sp.use_endpoint_u = True; sp.resolution_u = 8
    co = bpy.data.objects.new(name, cd); bpy.context.collection.objects.link(co)
    bpy.ops.object.select_all(action='DESELECT')
    co.select_set(True); bpy.context.view_layer.objects.active = co
    bpy.ops.object.convert(target='MESH')
    obj = bpy.context.object; cyl_uv(obj, (0.85, 1.45))
    return attach_obj(obj, name, mat_key, bone_name, outline=outline)

# 1) HEAD (slightly larger adorable chibi scale!)
bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=22, radius=1.0, location=(0, -0.015, 1.155))
head = bpy.context.object; head.scale = (0.282, 0.246, 0.258); bpy.ops.object.transform_apply(scale=True)
for v in head.data.vertices:
    zr = (v.co.z - 1.155) / 0.258
    if zr < 0:
        t = -zr; v.co.x *= (1.0 - 0.14 * t * t)
        if v.co.y < 0: v.co.y *= (1.0 - 0.05 * t)
plan_uv_front(head, (-0.305, 0.305), (0.90, 1.395))
attach_obj(head, "Head", "face", "head", outline=0.004)

bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.048, depth=0.10, location=(0, 0.0, 0.88))
attach_obj(bpy.context.object, "Neck", "skin", "head")
for side in (-1, 1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1.0, location=(side * 0.264, 0.015, 1.115))
    ear = bpy.context.object; ear.scale = (0.042, 0.036, 0.056); bpy.ops.object.transform_apply(scale=True)
    attach_obj(ear, f"Ear.{side}", "skin", "head")

# 2) SILKY FLARED BOB HAIR SHELL
bm = bmesh.new(); segs = 40
a_min, a_max = math.radians(-128), math.radians(128)
rings_cfg = [
    (0.02, 1.40, 0.0), (0.20, 1.385, 0.0), (0.305, 1.255, 0.005),
    (0.312, 1.11, 0.009), (0.328, 0.985, 0.013), (0.358, 0.905, 0.016),
]
rings = []
for r, z, wave in rings_cfg:
    row = []
    for i in range(segs + 1):
        t = i / segs; ang = a_min + t * (a_max - a_min)
        rr = r + wave * math.sin(t * math.pi * 7.0)
        x = math.sin(ang) * rr; y = math.cos(ang) * (rr * 0.92) + 0.030
        zz = z + (0.022 * math.sin(t * math.pi * 6.0) if z < 0.96 else 0.0)
        row.append(bm.verts.new((x, y, zz)))
    rings.append(row)
for j in range(len(rings) - 1):
    for i in range(segs):
        bm.faces.new([rings[j][i], rings[j][i + 1], rings[j + 1][i + 1], rings[j + 1][i]])
bob_me = bpy.data.meshes.new("HairBobMesh"); bm.to_mesh(bob_me); bm.free()
bob = bpy.data.objects.new("HairBob", bob_me); bpy.context.collection.objects.link(bob)
sol = bob.modifiers.new("Thick", 'SOLIDIFY'); sol.thickness = 0.052; sol.offset = -0.35
bpy.context.view_layer.objects.active = bob; bpy.ops.object.modifier_apply(modifier=sol.name)
cyl_uv(bob, (0.87, 1.44))
attach_obj(bob, "HairBob", "hair", "head", outline=0.004)

bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=1.0, location=(0, 0.020, 1.26))
hcap = bpy.context.object; hcap.scale = (0.300, 0.270, 0.212); bpy.ops.object.transform_apply(scale=True)
cyl_uv(hcap, (1.03, 1.48))
attach_obj(hcap, "HairCrown", "hair", "head", outline=0.004)

# Soft angled curtain bangs sitting cleanly ABOVE big sparkling eyes!
bang_specs = [
    [(-0.22, -0.14, 1.35), (-0.27, -0.20, 1.20), (-0.25, -0.19, 1.05)],
    [(-0.14, -0.18, 1.37), (-0.15, -0.26, 1.29), (-0.12, -0.255, 1.245)],
    [(-0.04, -0.19, 1.38), (-0.02, -0.27, 1.30), (0.02, -0.265, 1.255)],
    [(0.05, -0.19, 1.38), (0.10, -0.265, 1.295), (0.14, -0.25, 1.245)],
    [(0.14, -0.17, 1.37), (0.21, -0.24, 1.27), (0.24, -0.22, 1.18)],
    [(0.22, -0.14, 1.35), (0.27, -0.19, 1.19), (0.25, -0.18, 1.04)],
]
for i, pts in enumerate(bang_specs):
    add_ribbon(f"Bang_{i}", pts, [0.068, 0.052, 0.016], outline=0.0)

# 3) RED BERET + PROUD 3D GOLDEN FEATHER STICKING CLEARLY OUTSIDE RIM!
beret_prof = [(0.21, 0.0), (0.265, 0.028), (0.345, 0.084), (0.320, 0.138), (0.19, 0.172), (0.04, 0.180), (0.001, 0.180)]
beret = create_lathe("Beret", beret_prof, segs=32, mat_key="beret", bone_name="head", outline=0.004)
beret.location = (0.04, 0.02, 1.30); beret.rotation_euler = (0.10, 0.20, 0.06)
cyl_uv(beret, (1.28, 1.52))
bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.014, depth=0.052, location=(0.075, 0.04, 1.49))
stem = bpy.context.object; stem.rotation_euler = (0.10, 0.22, 0.0)
attach_obj(stem, "BeretStem", "beret", "head")

# Sculpted flat feather leaf mounted CLEARLY OUTSIDE right side of beret sweeping upward past rim!
bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1.0, location=(0, 0, 0))
feath = bpy.context.object
feath.scale = (0.016, 0.058, 0.175)
bpy.ops.object.transform_apply(scale=True)
feath.rotation_euler = (-0.25, 0.85, 0.22)
bpy.ops.object.transform_apply(rotation=True)
feath.location = (0.355, -0.145, 1.455) # Sits proudly OUTSIDE beret silhouette!
bpy.ops.object.transform_apply(location=True)
cyl_uv(feath, (1.28, 1.66))
attach_obj(feath, "BeretFeather", "feather", "head", outline=0.003)
bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.026, location=(0.245, -0.185, 1.355))
attach_obj(bpy.context.object, "FeatherPin", "gold", "head", outline=0.002)

# 4) TORSO + COLLAR
vest_prof = [(0.145, 0.58), (0.122, 0.66), (0.148, 0.76), (0.158, 0.84), (0.118, 0.885)]
vest = create_lathe("VestTorso", vest_prof, segs=32, mat_key="vest", bone_name="chest", outline=0.004)
for v in vest.data.vertices: v.co.y *= 0.74
plan_uv_front(vest, (-0.16, 0.16), (0.58, 0.885))
create_lathe("ShirtCollar", [(0.084, 0.87), (0.078, 0.91), (0.082, 0.925)], segs=20, mat_key="cream", bone_name="chest")

# 5) FLUTED 14-PLEAT WARM TAUPE SKIRT (no black crush!)
skirt_prof = [(0.300, 0.33), (0.272, 0.41), (0.232, 0.50), (0.176, 0.575), (0.136, 0.62)]
skirt = create_lathe("PleatedSkirt", skirt_prof, segs=56, wave_amp=0.020, wave_freq=14, mat_key="skirt", bone_name="hips", outline=0.004)
for v in skirt.data.vertices: v.co.y *= 0.85
cyl_uv(skirt, (0.33, 0.62))

# 6) CONTINUOUS PUFF SLEEVES & HANDS
for side, sgn in [("L", -1), ("R", 1)]:
    sx = sgn * 0.162
    add_ribbon(f"Sleeve.{side}", [(sx, 0.0, 0.84), (sx + sgn * 0.048, -0.005, 0.76), (sx + sgn * 0.068, -0.012, 0.68)],
               [0.062, 0.078, 0.046], mat_key="cream", bone_name=f"upperArm.{side}", outline=0.003)
    add_ribbon(f"Forearm.{side}", [(sx + sgn * 0.065, -0.010, 0.70), (sx + sgn * 0.082, -0.020, 0.62), (sx + sgn * 0.092, -0.028, 0.53)],
               [0.045, 0.039, 0.031], mat_key="cream", bone_name=f"forearm.{side}", outline=0.003)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=10, radius=1.0, location=(sx + sgn * 0.096, -0.032, 0.51))
    hnd = bpy.context.object; hnd.scale = (0.035, 0.033, 0.040); bpy.ops.object.transform_apply(scale=True)
    attach_obj(hnd, f"Hand.{side}", "skin", f"hand.{side}", outline=0.002)

# 7) LEGS & ROUNDED FLAT-SOLED BOOTS
for side, sgn in [("L", -1), ("R", 1)]:
    lx = sgn * 0.112
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.056, depth=0.22, location=(lx, 0, 0.365))
    attach_obj(bpy.context.object, f"Thigh.{side}", "tights", f"thigh.{side}", outline=0.003)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.045, depth=0.18, location=(lx, 0, 0.21))
    attach_obj(bpy.context.object, f"Shin.{side}", "tights", f"shin.{side}", outline=0.003)
    bpy.ops.mesh.primitive_cone_add(vertices=18, radius1=0.056, radius2=0.058, depth=0.135, location=(lx, 0, 0.115))
    attach_obj(bpy.context.object, f"BootShaft.{side}", "leather", f"foot.{side}", outline=0.004)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1.0, location=(lx, -0.068, 0.045))
    toe = bpy.context.object; toe.scale = (0.055, 0.095, 0.046); bpy.ops.object.transform_apply(scale=True)
    attach_obj(toe, f"BootToe.{side}", "leather", f"foot.{side}", outline=0.004)
    bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=1.0, depth=0.022, location=(lx, -0.048, 0.011))
    sole = bpy.context.object; sole.scale = (0.056, 0.104, 1.0); bpy.ops.object.transform_apply(scale=True)
    attach_obj(sole, f"BootSole.{side}", "sole", f"foot.{side}")

# 8) SATCHEL & MAP
bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-0.21, 0.03, 0.54))
bag = bpy.context.object; bag.scale = (0.11, 0.19, 0.16); bag.rotation_euler = (0.08, 0.22, 0.15)
bpy.ops.object.transform_apply(scale=True)
bv = bag.modifiers.new("Bevel", 'BEVEL'); bv.width = 0.025; bv.segments = 2; bpy.ops.object.modifier_apply(modifier=bv.name)
attach_obj(bag, "Satchel", "leather", "hips", outline=0.004)
bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-0.265, 0.02, 0.54))
bk = bpy.context.object; bk.scale = (0.02, 0.042, 0.046); bpy.ops.object.transform_apply(scale=True)
attach_obj(bk, "SatchelBuckle", "gold", "hips")
bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.024, depth=0.14, location=(-0.22, 0.095, 0.645))
mp = bpy.context.object; mp.rotation_euler = (0.28, -0.25, 0.0)
attach_obj(mp, "RolledMap", "cream", "hips", outline=0.002)
add_ribbon("BagStrap", [(0.11, -0.09, 0.855), (0.0, -0.148, 0.74), (-0.12, -0.11, 0.63), (-0.21, -0.03, 0.57)],
           [0.017, 0.017, 0.017, 0.017], mat_key="leather", bone_name="chest")

# 9) HEROIC BOLDER SHORTSWORD (1.8x wider gleaming blade clearly readable in combat!)
bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.020, depth=0.15, location=(0.265, -0.01, 0.505))
grip = bpy.context.object; grip.rotation_euler = (math.pi / 2, 0, 0)
attach_obj(grip, "SwordGrip", "leather", "weaponSocket")
bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.030, location=(0.265, 0.072, 0.505))
attach_obj(bpy.context.object, "SwordPommel", "gold", "weaponSocket")
bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.265, -0.088, 0.505))
cg = bpy.context.object; cg.scale = (0.19, 0.034, 0.040); bpy.ops.object.transform_apply(scale=True)
attach_obj(cg, "SwordGuard", "gold", "weaponSocket", outline=0.003)
bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.072, radius2=0.004, depth=0.72, location=(0, 0, 0))
bl = bpy.context.object; bl.rotation_euler = (math.pi / 2, math.pi / 4, 0)
bpy.ops.object.transform_apply(rotation=True)
bl.scale = (1.0, 1.0, 0.28); bpy.ops.object.transform_apply(scale=True)
bl.location = (0.265, -0.45, 0.505); bpy.ops.object.transform_apply(location=True)
attach_obj(bl, "SwordBlade", "steel", "weaponSocket", outline=0.003)

# --- 5 MATHEMATICALLY EXACT WORLD-SPACE ToS ACTIONS (aim_bone solves exact direction, ZERO axis guessing!) ---
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='POSE')
for pb in rig.pose.bones:
    pb.rotation_mode = 'QUATERNION'

def reset_pose():
    for pb in rig.pose.bones:
        pb.location = (0, 0, 0)
        pb.rotation_quaternion = (1, 0, 0, 0)

def aim_bone(bone_name, target_dir):
    """Orient pose bone's local +Y (tail direction) EXACTLY along character-local target_dir!"""
    pb = rig.pose.bones[bone_name]
    bpy.context.view_layer.update()
    td = Vector(target_dir).normalized()
    cur_y = (pb.matrix.to_3x3() @ Vector((0, 1, 0))).normalized()
    dq = cur_y.rotation_difference(td)
    pb.rotation_quaternion = (pb.matrix.to_3x3().inverted() @ dq.to_matrix() @ pb.matrix.to_3x3()).to_quaternion() @ pb.rotation_quaternion
    bpy.context.view_layer.update()

def set_loc(bone_name, world_delta):
    pb = rig.pose.bones[bone_name]
    rest_inv = pb.bone.matrix_local.to_3x3().inverted()
    pb.location = rest_inv @ Vector(world_delta)

def rotate_bone_world(bone_name, axis, angle):
    pb = rig.pose.bones[bone_name]
    bpy.context.view_layer.update()
    from mathutils import Quaternion
    dq = Quaternion(Vector(axis).normalized(), angle)
    bm = pb.matrix.to_3x3()
    pb.rotation_quaternion = (bm.inverted() @ dq.to_matrix() @ bm).to_quaternion() @ pb.rotation_quaternion
    bpy.context.view_layer.update()

def insert_all(frame):
    for pb in rig.pose.bones:
        pb.keyframe_insert(data_path="location", frame=frame)
        pb.keyframe_insert(data_path="rotation_quaternion", frame=frame)

def new_action(name):
    a = bpy.data.actions.new(name=name)
    if not rig.animation_data: rig.animation_data_create()
    rig.animation_data.action = a
    return a

# Remember: Front = -Y, Right = +X, Left = -X, Up = +Z!
# Idle (3 frames: gentle rhythmic breathing, relaxed sword pointing down-forward!)
act_idle = new_action("Idle")
for fr, drop, sw_ang in [(1, 0.0, -0.35), (5, -0.015, -0.30), (9, 0.0, -0.35)]:
    reset_pose()
    set_loc("hips", (0, 0, drop))
    aim_bone("upperArm.R", (0.45, -0.15, -0.88))
    aim_bone("forearm.R", (0.28, -0.45, -0.85))
    aim_bone("weaponSocket", (0.18, -0.92, sw_ang))
    aim_bone("upperArm.L", (-0.42, -0.05, -0.90))
    aim_bone("forearm.L", (-0.25, -0.25, -0.93))
    insert_all(fr)

# Walk (6 frames: silky lively stride, opposite arm/leg swing, grounded upright knees!)
act_walk = new_action("Walk")
walk_keys = [
    (1,  1.0, 0.00), (5,  0.0, 0.032), (9, -1.0, 0.00),
    (13, 0.0, 0.032), (17, 1.0, 0.00),
]
for fr, sgn, bob in walk_keys:
    reset_pose()
    set_loc("hips", (0, 0, bob - 0.012))
    rotate_bone_world("chest", (0, 0, 1), -sgn * 0.08)
    aim_bone("thigh.L", (-0.08, -sgn * 0.50, -0.86))
    aim_bone("shin.L", (-0.04, max(0, sgn) * 0.48 - sgn * 0.10, -0.88))
    aim_bone("thigh.R", (0.08, sgn * 0.50, -0.86))
    aim_bone("shin.R", (0.04, max(0, -sgn) * 0.48 + sgn * 0.10, -0.88))
    aim_bone("upperArm.L", (-0.40, sgn * 0.42, -0.82))
    aim_bone("forearm.L", (-0.24, sgn * 0.28 - 0.25, -0.88))
    aim_bone("upperArm.R", (0.42, -sgn * 0.34, -0.84))
    aim_bone("forearm.R", (0.28, -sgn * 0.25 - 0.35, -0.85))
    aim_bone("weaponSocket", (0.15, -0.95, -0.25))
    insert_all(fr)

# Slash (5 frames: HUGE dramatic high-right windup -> horizontal mid-cleave -> sweeping follow-through left!)
act_slash = new_action("Slash")
slash_seq = [
    (1,  (0.42, 0.35, 0.84),  (0.25, 0.15, 0.96),  (0.15, -0.25, 0.95), -0.45, (0, 0.04, -0.02)),
    (4,  (0.85, -0.15, 0.50), (0.85, -0.45, 0.25), (0.65, -0.72, 0.22), -0.20, (0, 0.01, -0.03)),
    (7,  (0.25, -0.95, 0.16), (-0.15, -0.98, 0.08),(-0.45, -0.88, 0.04), 0.35, (0, -0.08, -0.05)),
    (10, (-0.52, -0.84, -0.12),(-0.78, -0.60, -0.18),(-0.92, -0.35, -0.12),0.58, (0, -0.09, -0.05)),
    (13, (0.40, -0.20, -0.88), (0.25, -0.45, -0.85),(0.18, -0.92, -0.30), 0.12, (0, -0.02, -0.01)),
]
for fr, ua, fa, sw, yaw, hloc in slash_seq:
    reset_pose()
    set_loc("hips", hloc)
    rotate_bone_world("chest", (0, 0, 1), yaw)
    aim_bone("upperArm.R", ua)
    aim_bone("forearm.R", fa)
    aim_bone("weaponSocket", sw)
    aim_bone("thigh.L", (-0.12, -0.28, -0.95))
    aim_bone("thigh.R", (0.12, 0.28, -0.95))
    insert_all(fr)

# Thrust (5 frames: DEEP coil beside waist -> FULL STRAIGHT FORWARD HORIZONTAL ARM & SWORD LUNGE!)
act_thrust = new_action("Thrust")
# Frame 1 & 4: Wide low fencing coil — elbow pulled RIGHT/BACK, blade ALREADY aimed straight forward (0, -1, 0)!
for fr, pull in [(1, 0.65), (4, 0.85)]:
    reset_pose()
    set_loc("hips", (0, 0.06, -0.07))
    rotate_bone_world("chest", (0, 0, 1), -0.38)
    aim_bone("thigh.L", (-0.12, -0.58, -0.80))
    aim_bone("shin.L", (-0.08, -0.10, -0.99))
    aim_bone("thigh.R", (0.12, 0.56, -0.82))
    aim_bone("shin.R", (0.08, 0.25, -0.96))
    aim_bone("upperArm.R", (0.65, pull, -0.35))
    aim_bone("forearm.R", (0.35, -0.92, -0.10))
    aim_bone("weaponSocket", (0.05, -0.995, 0.02)) # Blade strictly LEVEL forward!
    aim_bone("upperArm.L", (-0.58, -0.52, -0.62))
    insert_all(fr)
# Frame 7 & 10: EXPLOSIVE FULL STRAIGHT FORWARD HORIZONTAL ARM & BLADE EXTENSION!
for fr, reach in [(7, 1.0), (10, 0.88)]:
    reset_pose()
    set_loc("hips", (0, -0.18 * reach, -0.085))
    rotate_bone_world("chest", (0, 0, 1), 0.22)
    rotate_bone_world("chest", (1, 0, 0), -0.22) # Lean forward dynamically toward target!
    aim_bone("thigh.L", (-0.12, -0.72, -0.68))
    aim_bone("shin.L", (-0.08, -0.05, -0.99))
    aim_bone("thigh.R", (0.12, 0.72, -0.68))
    aim_bone("shin.R", (0.08, 0.35, -0.93))
    aim_bone("upperArm.R", (0.12, -0.99, 0.06)) # Arm straight FORWARD at shoulder height!
    aim_bone("forearm.R", (0.05, -0.998, 0.02))
    aim_bone("weaponSocket", (0.0, -1.0, 0.0))   # Blade strictly horizontal pointing straight at enemy!
    aim_bone("upperArm.L", (-0.55, 0.65, -0.52))
    insert_all(fr)
# Frame 13: Recover smoothly
reset_pose()
set_loc("hips", (0, -0.04, -0.02))
aim_bone("upperArm.R", (0.42, -0.25, -0.87))
aim_bone("forearm.R", (0.25, -0.55, -0.80))
aim_bone("weaponSocket", (0.10, -0.96, -0.25))
insert_all(13)

# Spin (6 frames: FULL-BODY 360° whirlwind with sword extended HORIZONTALLY outward rotating WITH root yaw!)
act_spin = new_action("Spin")
for fr, yaw in [(1, 0.0), (3, math.pi / 3), (5, 2 * math.pi / 3), (7, math.pi), (9, 4 * math.pi / 3), (11, 5 * math.pi / 3), (13, 2 * math.pi)]:
    reset_pose()
    set_loc("hips", (0, 0, -0.04))
    rotate_bone_world("root", (0, 0, 1), yaw)
    rotate_bone_world("chest", (0, 0, 1), 0.12)
    from mathutils import Matrix
    rm = Matrix.Rotation(yaw, 3, 'Z')
    aim_bone("upperArm.R", rm @ Vector((0.98, -0.18, 0.05)))
    aim_bone("forearm.R", rm @ Vector((0.99, -0.12, 0.02)))
    aim_bone("weaponSocket", rm @ Vector((0.99, -0.15, 0.0)))
    aim_bone("upperArm.L", rm @ Vector((-0.88, 0.35, -0.25)))
    insert_all(fr)

rig.animation_data.action = act_idle
bpy.ops.object.mode_set(mode='OBJECT')
for act in (act_idle, act_walk, act_slash, act_thrust, act_spin):
    act.use_fake_user = True
    tr = rig.animation_data.nla_tracks.new(); tr.name = act.name
    tr.strips.new(act.name, int(act.frame_range[0]), act)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, "agirl_tos.blend"))
bpy.ops.export_scene.gltf(
    filepath=os.path.join(ROOT, "agirl_tos.glb"), export_format='GLB',
    export_apply=False, export_yup=True, export_skins=True,
    export_animations=True, export_nla_strips=True,
)

# --- RENDER 8-DIR x 25-COL = 200 TRANSPARENT FRAMES! ---
CELL = 192
DIRS = ["S", "SE", "E", "NE", "N", "NW", "W", "SW"]
CLIP_FRAMES = [
    ("idle", act_idle, [1, 5, 9]),
    ("walk", act_walk, [1, 3, 5, 9, 11, 13]),
    ("slash", act_slash, [1, 4, 7, 10, 13]),
    ("thrust", act_thrust, [1, 4, 7, 10, 13]),
    ("spin", act_spin, [1, 3, 5, 7, 9, 11]),
]

scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.resolution_x = CELL
scene.render.resolution_y = CELL
if hasattr(scene.view_settings, "view_transform"):
    scene.view_settings.view_transform = 'Standard'

world = bpy.data.worlds.new("WarmWorld")
scene.world = world
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs[0].default_value = (1.0, 0.96, 0.88, 1.0)
    bg.inputs[1].default_value = 1.35

bpy.ops.object.light_add(type='SUN', location=(2.5, -3.5, 4.5))
sun = bpy.context.object; sun.data.energy = 1.65; sun.data.color = (1.0, 0.96, 0.86)
sun.rotation_euler = (0.76, 0.24, 0.50)

cam_data = bpy.data.cameras.new("Cam")
cam_data.type = 'ORTHO'; cam_data.ortho_scale = 2.45
cam = bpy.data.objects.new("Cam", cam_data)
bpy.context.collection.objects.link(cam)
scene.camera = cam

def place_cam(dir_idx):
    yaw = math.radians(dir_idx * 45.0)
    dist, height = 4.2, 2.38
    cam.location = (-math.sin(yaw) * dist, -math.cos(yaw) * dist, height)
    cam.rotation_euler = (Vector((0, 0, 0.68)) - cam.location).to_track_quat('-Z', 'Y').to_euler()

rig.animation_data.use_nla = False
tmp_dir = os.path.join(SCRATCH, "atlas_v5_tmp")
os.makedirs(tmp_dir, exist_ok=True)
for r_idx in range(len(DIRS)):
    place_cam(r_idx)
    c_idx = 0
    for cname, act, frames in CLIP_FRAMES:
        rig.animation_data.action = act
        for fr in frames:
            scene.frame_set(fr)
            scene.render.filepath = os.path.join(tmp_dir, f"cell_{r_idx}_{c_idx}.png")
            bpy.ops.render.render(write_still=True)
            c_idx += 1

print("V5 200 FRAMES RENDERED!")
