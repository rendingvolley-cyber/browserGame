"""Build Tree-of-Savior-style 3D chibi A-girl v4 in Blender 5.3.1 (headless).
Exports:
  - phase0a/assets/blender/agirl_tos.glb (real-time Three.js 0.180 asset)
  - phase0a/assets/blender/agirl_tos.blend
  - prototype-2d/tos-3d-lab/agirl_atlas.png (8-dir x 5-action transparent watercolor atlas!)
  - prototype-2d/tos-3d-lab/agirl_atlas.json (frame metadata for zero-slip playback!)
  - scratch/blender_agirl_v4_sheet.png (preview sheet)
"""
import json
import math
import os
import bpy
import bmesh
from mathutils import Vector

ROOT = r"c:\work\browserGame\phase0a\assets\blender"
TEX_DIR = os.path.join(ROOT, "tex")
LAB_DIR = r"c:\work\browserGame\prototype-2d\tos-3d-lab"
SCRATCH = r"C:\Users\rendi\.gemini\antigravity\brain\a2809e99-3051-47fe-840e-144fbd7f70a2\scratch"
os.makedirs(ROOT, exist_ok=True)
os.makedirs(LAB_DIR, exist_ok=True)
os.makedirs(SCRATCH, exist_ok=True)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

# --- Matte hand-painted ToS materials ---
def make_tex_mat(name, filename, roughness=0.95, emit_strength=0.48):
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.05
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

def make_solid_mat(name, rgb, roughness=0.92, emit_strength=0.38):
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.08
    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*rgb, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat

mats = {
    "face": make_tex_mat("MatFace", "face_tex.png", 0.96, 0.65),
    "skin": make_solid_mat("MatSkin", (0.95, 0.84, 0.74), 0.96, 0.56),
    "hair": make_tex_mat("MatHair", "hair_tex.png", 0.92, 0.48),
    "beret": make_tex_mat("MatBeret", "beret_tex.png", 0.94, 0.40),
    "feather": make_tex_mat("MatFeather", "feather_tex.png", 0.84, 0.56),
    "vest": make_tex_mat("MatVest", "vest_tex.png", 0.92, 0.42),
    "cream": make_tex_mat("MatCream", "cream_tex.png", 0.94, 0.48),
    "skirt": make_tex_mat("MatSkirt", "skirt_tex.png", 0.94, 0.38),
    "tights": make_tex_mat("MatTights", "tights_tex.png", 0.94, 0.36),
    "leather": make_tex_mat("MatLeather", "leather_tex.png", 0.86, 0.36),
    "sole": make_solid_mat("MatSole", (0.28, 0.17, 0.11), 0.95, 0.25),
    "gold": make_solid_mat("MatGold", (0.86, 0.68, 0.28), 0.38, 0.42),
    "steel": make_tex_mat("MatSteel", "steel_tex.png", 0.32, 0.52),
    "ink": make_solid_mat("MatInk", (0.22, 0.14, 0.10), 1.0, 0.0),
}
mats["ink"].use_backface_culling = True

# --- Armature (ToS Chibi ~2.25 heads tall, front = -Y!) ---
arm_data = bpy.data.armatures.new("AGirlArmature")
rig = bpy.data.objects.new("AGirlRig", arm_data)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
rig.select_set(True)

bpy.ops.object.mode_set(mode='EDIT')
def add_bone(n, h, t, parent=None):
    b = arm_data.edit_bones.new(n)
    b.head = h; b.tail = t
    if parent:
        b.parent = arm_data.edit_bones[parent]
    return b

add_bone("root", (0, 0, 0), (0, 0, 0.20))
add_bone("hips", (0, 0, 0.45), (0, 0, 0.62), "root")
add_bone("chest", (0, 0, 0.62), (0, 0, 0.89), "hips")
add_bone("head", (0, 0, 0.89), (0, 0, 1.38), "chest")

for side, sgn in [("L", -1), ("R", 1)]:
    lx = sgn * 0.112
    add_bone(f"thigh.{side}", (lx, 0, 0.47), (lx, 0, 0.28), "hips")
    add_bone(f"shin.{side}", (lx, 0, 0.28), (lx, 0, 0.095), f"thigh.{side}")
    add_bone(f"foot.{side}", (lx, 0, 0.095), (lx, -0.14, 0.045), f"shin.{side}")

    ax = sgn * 0.175
    add_bone(f"upperArm.{side}", (ax, 0, 0.845), (ax + sgn * 0.055, 0, 0.70), "chest")
    add_bone(f"forearm.{side}", (ax + sgn * 0.055, 0, 0.70), (ax + sgn * 0.075, -0.02, 0.56), f"upperArm.{side}")
    add_bone(f"hand.{side}", (ax + sgn * 0.075, -0.02, 0.56), (ax + sgn * 0.085, -0.03, 0.50), f"forearm.{side}")

add_bone("weaponSocket", (0.265, -0.03, 0.525), (0.265, -0.22, 0.525), "hand.R")
bpy.ops.object.mode_set(mode='OBJECT')

def attach_obj(obj, name, mat_key, bone_name, outline=0.0):
    obj.name = name
    obj.data.materials.append(mats[mat_key])
    vg = obj.vertex_groups.new(name=bone_name)
    vg.add(list(range(len(obj.data.vertices))), 1.0, 'REPLACE')
    mod = obj.modifiers.new("Armature", 'ARMATURE'); mod.object = rig
    obj.parent = rig
    for p in obj.data.polygons:
        p.use_smooth = True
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

# 1) HEAD
bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=22, radius=1.0, location=(0, -0.015, 1.155))
head = bpy.context.object; head.scale = (0.266, 0.232, 0.246); bpy.ops.object.transform_apply(scale=True)
for v in head.data.vertices:
    zr = (v.co.z - 1.155) / 0.246
    if zr < 0:
        t = -zr; v.co.x *= (1.0 - 0.14 * t * t)
        if v.co.y < 0: v.co.y *= (1.0 - 0.05 * t)
plan_uv_front(head, (-0.285, 0.285), (0.90, 1.385))
attach_obj(head, "Head", "face", "head", outline=0.004)

bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.050, depth=0.10, location=(0, 0.0, 0.90))
attach_obj(bpy.context.object, "Neck", "skin", "head")
for side in (-1, 1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1.0, location=(side * 0.248, 0.015, 1.115))
    ear = bpy.context.object; ear.scale = (0.040, 0.036, 0.054); bpy.ops.object.transform_apply(scale=True)
    attach_obj(ear, f"Ear.{side}", "skin", "head")

# 2) SMOOTH ROUNDED FLARED BOB HAIR SHELL
bm = bmesh.new(); segs = 40
a_min, a_max = math.radians(-128), math.radians(128)
rings_cfg = [
    (0.02, 1.385, 0.0), (0.19, 1.37, 0.0), (0.292, 1.25, 0.006),
    (0.298, 1.11, 0.010), (0.312, 0.985, 0.014), (0.340, 0.905, 0.016),
]
rings = []
for r, z, wave in rings_cfg:
    row = []
    for i in range(segs + 1):
        t = i / segs; ang = a_min + t * (a_max - a_min)
        rr = r + wave * math.sin(t * math.pi * 7.0)
        x = math.sin(ang) * rr; y = math.cos(ang) * (rr * 0.92) + 0.028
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
cyl_uv(bob, (0.87, 1.43))
attach_obj(bob, "HairBob", "hair", "head", outline=0.004)

bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=1.0, location=(0, 0.020, 1.245))
hcap = bpy.context.object; hcap.scale = (0.285, 0.258, 0.205); bpy.ops.object.transform_apply(scale=True)
cyl_uv(hcap, (1.03, 1.46))
attach_obj(hcap, "HairCrown", "hair", "head", outline=0.004)

# Soft angled bangs matching player_nb_a.webp!
bang_specs = [
    [(-0.21, -0.13, 1.33), (-0.25, -0.20, 1.19), (-0.23, -0.19, 1.05)],
    [(-0.14, -0.17, 1.35), (-0.13, -0.25, 1.26), (-0.10, -0.245, 1.20)],
    [(-0.05, -0.18, 1.36), (-0.02, -0.26, 1.275), (0.02, -0.255, 1.21)],
    [(0.04, -0.18, 1.36), (0.08, -0.255, 1.275), (0.12, -0.24, 1.21)],
    [(0.13, -0.16, 1.35), (0.19, -0.235, 1.25), (0.22, -0.215, 1.17)],
    [(0.21, -0.13, 1.33), (0.255, -0.19, 1.18), (0.235, -0.18, 1.04)],
]
for i, pts in enumerate(bang_specs):
    add_ribbon(f"Bang_{i}", pts, [0.068, 0.055, 0.018], outline=0.0)

# 3) RED BERET + FLAT LEAF-SHAPED GOLDEN FEATHER (flush outside beret!)
beret_prof = [(0.20, 0.0), (0.255, 0.028), (0.33, 0.082), (0.305, 0.135), (0.18, 0.168), (0.04, 0.176), (0.001, 0.176)]
beret = create_lathe("Beret", beret_prof, segs=32, mat_key="beret", bone_name="head", outline=0.004)
beret.location = (0.04, 0.02, 1.285); beret.rotation_euler = (0.10, 0.22, 0.06)
cyl_uv(beret, (1.26, 1.49))
bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.013, depth=0.05, location=(0.075, 0.04, 1.47))
stem = bpy.context.object; stem.rotation_euler = (0.10, 0.25, 0.0)
attach_obj(stem, "BeretStem", "beret", "head")
# Sleek flat golden feather leaf resting against beret curve!
bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=1.0, location=(0, 0, 0))
feath = bpy.context.object; feath.scale = (0.012, 0.042, 0.115); bpy.ops.object.transform_apply(scale=True)
feath.rotation_euler = (-0.42, 0.65, 0.45); bpy.ops.object.transform_apply(rotation=True)
feath.location = (0.235, -0.175, 1.375); bpy.ops.object.transform_apply(location=True)
cyl_uv(feath, (1.24, 1.50))
attach_obj(feath, "BeretFeather", "feather", "head", outline=0.002)
bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.020, location=(0.185, -0.195, 1.318))
attach_obj(bpy.context.object, "FeatherPin", "gold", "head")

# 4) TORSO + COLLAR
vest_prof = [(0.145, 0.60), (0.122, 0.68), (0.148, 0.78), (0.158, 0.855), (0.118, 0.90)]
vest = create_lathe("VestTorso", vest_prof, segs=32, mat_key="vest", bone_name="chest", outline=0.004)
for v in vest.data.vertices: v.co.y *= 0.74
plan_uv_front(vest, (-0.16, 0.16), (0.60, 0.90))
create_lathe("ShirtCollar", [(0.084, 0.885), (0.078, 0.925), (0.082, 0.94)], segs=20, mat_key="cream", bone_name="chest")

# 5) FLUTED 14-PLEAT SKIRT
skirt_prof = [(0.295, 0.34), (0.268, 0.42), (0.228, 0.51), (0.174, 0.585), (0.136, 0.63)]
skirt = create_lathe("PleatedSkirt", skirt_prof, segs=56, wave_amp=0.018, wave_freq=14, mat_key="skirt", bone_name="hips", outline=0.004)
for v in skirt.data.vertices: v.co.y *= 0.85
cyl_uv(skirt, (0.34, 0.63))

# 6) CONTINUOUS PUFF SLEEVES & HANDS
for side, sgn in [("L", -1), ("R", 1)]:
    sx = sgn * 0.162
    add_ribbon(f"Sleeve.{side}", [(sx, 0.0, 0.86), (sx + sgn * 0.048, -0.005, 0.78), (sx + sgn * 0.068, -0.012, 0.70)],
               [0.062, 0.076, 0.046], mat_key="cream", bone_name=f"upperArm.{side}", outline=0.003)
    add_ribbon(f"Forearm.{side}", [(sx + sgn * 0.065, -0.010, 0.72), (sx + sgn * 0.082, -0.020, 0.64), (sx + sgn * 0.092, -0.028, 0.55)],
               [0.045, 0.039, 0.031], mat_key="cream", bone_name=f"forearm.{side}", outline=0.003)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=10, radius=1.0, location=(sx + sgn * 0.096, -0.032, 0.53))
    hnd = bpy.context.object; hnd.scale = (0.035, 0.033, 0.040); bpy.ops.object.transform_apply(scale=True)
    attach_obj(hnd, f"Hand.{side}", "skin", f"hand.{side}", outline=0.002)

# 7) LEGS & ROUNDED FLAT-SOLED BOOTS
for side, sgn in [("L", -1), ("R", 1)]:
    lx = sgn * 0.112
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.056, depth=0.22, location=(lx, 0, 0.37))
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
bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-0.21, 0.03, 0.55))
bag = bpy.context.object; bag.scale = (0.11, 0.19, 0.16); bag.rotation_euler = (0.08, 0.22, 0.15)
bpy.ops.object.transform_apply(scale=True)
bv = bag.modifiers.new("Bevel", 'BEVEL'); bv.width = 0.025; bv.segments = 2; bpy.ops.object.modifier_apply(modifier=bv.name)
attach_obj(bag, "Satchel", "leather", "hips", outline=0.004)
bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-0.265, 0.02, 0.55))
bk = bpy.context.object; bk.scale = (0.02, 0.042, 0.046); bpy.ops.object.transform_apply(scale=True)
attach_obj(bk, "SatchelBuckle", "gold", "hips")
bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.024, depth=0.14, location=(-0.22, 0.095, 0.655))
mp = bpy.context.object; mp.rotation_euler = (0.28, -0.25, 0.0)
attach_obj(mp, "RolledMap", "cream", "hips", outline=0.002)
add_ribbon("BagStrap", [(0.11, -0.09, 0.87), (0.0, -0.148, 0.75), (-0.12, -0.11, 0.64), (-0.21, -0.03, 0.58)],
           [0.017, 0.017, 0.017, 0.017], mat_key="leather", bone_name="chest")

# 9) SHORTSWORD
bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.017, depth=0.135, location=(0.265, -0.01, 0.525))
grip = bpy.context.object; grip.rotation_euler = (math.pi / 2, 0, 0)
attach_obj(grip, "SwordGrip", "leather", "weaponSocket")
bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.025, location=(0.265, 0.062, 0.525))
attach_obj(bpy.context.object, "SwordPommel", "gold", "weaponSocket")
bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.265, -0.082, 0.525))
cg = bpy.context.object; cg.scale = (0.145, 0.026, 0.030); bpy.ops.object.transform_apply(scale=True)
attach_obj(cg, "SwordGuard", "gold", "weaponSocket", outline=0.002)
bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.042, radius2=0.003, depth=0.60, location=(0, 0, 0))
bl = bpy.context.object; bl.rotation_euler = (math.pi / 2, math.pi / 4, 0)
bpy.ops.object.transform_apply(rotation=True)
bl.scale = (1.0, 1.0, 0.28); bpy.ops.object.transform_apply(scale=True)
bl.location = (0.265, -0.385, 0.525); bpy.ops.object.transform_apply(location=True)
attach_obj(bl, "SwordBlade", "steel", "weaponSocket", outline=0.002)

# --- 5 SNAPPY HAND-KEYED ToS ACTIONS (correct right-handed signs verified!) ---
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='POSE')
for pb in rig.pose.bones: pb.rotation_mode = 'XYZ'

def key_pose(action, frame, loc_map=None, rot_map=None):
    for pb in rig.pose.bones:
        pb.location = (0, 0, 0); pb.rotation_euler = (0, 0, 0)
    if loc_map:
        for k, v in loc_map.items(): rig.pose.bones[k].location = v
    if rot_map:
        for k, v in rot_map.items(): rig.pose.bones[k].rotation_euler = v
    for pb in rig.pose.bones:
        pb.keyframe_insert(data_path="location", frame=frame)
        pb.keyframe_insert(data_path="rotation_euler", frame=frame)

def new_action(name):
    a = bpy.data.actions.new(name=name)
    if not rig.animation_data: rig.animation_data_create()
    rig.animation_data.action = a
    return a

act_idle = new_action("Idle")
key_pose(act_idle, 1, rot_map={"upperArm.R": (0.14, 0.0, 0.14), "forearm.R": (-0.28, 0, 0), "upperArm.L": (0.04, 0, -0.10), "forearm.L": (-0.14, 0, 0), "head": (0.04, -0.04, 0)})
key_pose(act_idle, 9, loc_map={"hips": (0, -0.014, 0)}, rot_map={"chest": (0.03, 0, 0), "upperArm.R": (0.18, 0.0, 0.16), "forearm.R": (-0.34, 0, 0), "upperArm.L": (0.08, 0, -0.12), "forearm.L": (-0.18, 0, 0), "head": (0.02, -0.02, 0)})
key_pose(act_idle, 17, rot_map={"upperArm.R": (0.14, 0.0, 0.14), "forearm.R": (-0.28, 0, 0), "upperArm.L": (0.04, 0, -0.10), "forearm.L": (-0.14, 0, 0), "head": (0.04, -0.04, 0)})

act_walk = new_action("Walk")
for fr, sgn, bob in [(1, 1, 0.0), (5, 0, 0.030), (9, -1, 0.0), (13, 0, 0.030), (17, 1, 0.0)]:
    key_pose(act_walk, fr, loc_map={"hips": (0, bob - 0.012, 0)}, rot_map={
        "hips": (0.04, sgn * 0.07, 0), "chest": (0.05, -sgn * 0.08, 0), "head": (-0.03, sgn * 0.04, 0),
        "thigh.L": (sgn * 0.54, 0, 0), "shin.L": (max(0, -sgn) * 0.50 + 0.08, 0, 0),
        "thigh.R": (-sgn * 0.54, 0, 0), "shin.R": (max(0, sgn) * 0.50 + 0.08, 0, 0),
        "upperArm.L": (-sgn * 0.44, 0, -0.10), "forearm.L": (-0.22, 0, 0),
        "upperArm.R": (sgn * 0.34 + 0.12, 0, 0.12), "forearm.R": (-0.34, 0, 0),
    })

act_slash = new_action("Slash")
# Frame 1: windup raised high-right! Frame 5: mid sweeping cleave! Frame 9: dramatic follow-through low-left!
key_pose(act_slash, 1, loc_map={"hips": (0, -0.03, 0.02)}, rot_map={
    "chest": (-0.08, -0.45, 0), "head": (0.06, 0.32, 0),
    "upperArm.R": (1.55, 0, 0.65), "forearm.R": (0.35, 0, 0),
    "thigh.L": (0.28, 0, 0), "thigh.R": (-0.24, 0, 0),
})
key_pose(act_slash, 5, loc_map={"hips": (0, -0.05, -0.07)}, rot_map={
    "chest": (0.18, 0.18, 0), "head": (-0.10, -0.15, 0),
    "upperArm.R": (0.55, 0, 1.05), "forearm.R": (0.05, 0, 0),
    "thigh.L": (-0.30, 0, 0), "thigh.R": (0.36, 0, 0),
})
key_pose(act_slash, 9, loc_map={"hips": (0, -0.045, -0.08)}, rot_map={
    "chest": (0.20, 0.52, 0), "head": (-0.12, -0.35, 0),
    "upperArm.R": (-0.25, 0, 0.35), "forearm.R": (-0.15, 0, 0),
    "thigh.L": (-0.35, 0, 0), "thigh.R": (0.42, 0, 0),
})

act_thrust = new_action("Thrust")
# Frame 1: wide low fencing brace coil! Frame 5: explosive straight horizontal lunge! Frame 9: recover!
key_pose(act_thrust, 1, loc_map={"hips": (0, -0.055, 0.05)}, rot_map={
    "hips": (0.08, -0.24, 0), "chest": (0.06, -0.38, 0), "head": (-0.04, 0.42, 0),
    "thigh.L": (0.50, 0, 0), "shin.L": (0.30, 0, 0),
    "thigh.R": (-0.48, 0, 0), "shin.R": (0.24, 0, 0),
    "upperArm.R": (-0.52, 0, 0.25), "forearm.R": (0.75, 0, 0),
})
key_pose(act_thrust, 5, loc_map={"hips": (0, -0.068, -0.17)}, rot_map={
    "hips": (0.14, 0.16, 0), "chest": (0.18, 0.28, 0), "head": (-0.16, -0.28, 0),
    "thigh.L": (0.68, 0, 0), "shin.L": (0.40, 0, 0),
    "thigh.R": (-0.68, 0, 0), "shin.R": (0.16, 0, 0),
    "upperArm.R": (0.35, 0, 0.08), "forearm.R": (0.04, 0, 0),
})
key_pose(act_thrust, 9, loc_map={"hips": (0, -0.025, -0.05)}, rot_map={
    "chest": (0.08, 0.12, 0), "upperArm.R": (0.16, 0, 0.14), "forearm.R": (-0.22, 0, 0),
})

act_spin = new_action("Spin")
for fr, yaw in [(1, 0.0), (4, math.pi * 0.5), (7, math.pi), (10, math.pi * 1.5), (13, math.pi * 2.0)]:
    key_pose(act_spin, fr, loc_map={"hips": (0, -0.035, 0)}, rot_map={
        "root": (0, yaw, 0), "chest": (0.12, 0.14, 0),
        "upperArm.R": (0.08, 0, 1.15), "forearm.R": (0.05, 0, 0),
        "upperArm.L": (0.08, 0, -0.95), "forearm.L": (-0.15, 0, 0),
    })

rig.animation_data.action = act_idle
bpy.ops.object.mode_set(mode='OBJECT')
for act in (act_idle, act_walk, act_slash, act_thrust, act_spin):
    act.use_fake_user = True
    tr = rig.animation_data.nla_tracks.new(); tr.name = act.name
    tr.strips.new(act.name, int(act.frame_range[0]), act)

# Save .blend & export .glb
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, "agirl_tos.blend"))
bpy.ops.export_scene.gltf(
    filepath=os.path.join(ROOT, "agirl_tos.glb"), export_format='GLB',
    export_apply=False, export_yup=True, export_skins=True,
    export_animations=True, export_nla_strips=True,
)

# --- BAKE 8-DIRECTION × 5-ACTION TRANSPARENT WATERCOLOR SPRITE ATLAS! ---
# Directions match standard top-down 8-way: 0=S, 1=SE, 2=E, 3=NE, 4=N, 5=NW, 6=W, 7=SW
# (Front of model = -Y, so camera at (0, -d, h) sees South/front!)
CELL = 192
DIRS = ["S", "SE", "E", "NE", "N", "NW", "W", "SW"]
CLIP_FRAMES = [
    ("idle", act_idle, [1, 9]),
    ("walk", act_walk, [1, 5, 9, 13]),
    ("slash", act_slash, [1, 5, 9]),
    ("thrust", act_thrust, [1, 5, 9]),
    ("spin", act_spin, [1, 4, 7, 10]),
]
TOTAL_COLS = sum(len(fs) for _, _, fs in CLIP_FRAMES) # 16 columns x 8 rows = 128 cells!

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
    bg.inputs[1].default_value = 1.15

bpy.ops.object.light_add(type='SUN', location=(2.5, -3.5, 4.5))
sun = bpy.context.object; sun.data.energy = 1.9; sun.data.color = (1.0, 0.95, 0.84)
sun.rotation_euler = (0.76, 0.24, 0.50)

cam_data = bpy.data.cameras.new("Cam")
cam_data.type = 'ORTHO'; cam_data.ortho_scale = 1.95
cam = bpy.data.objects.new("Cam", cam_data)
bpy.context.collection.objects.link(cam)
scene.camera = cam

# Fixed MOSSVALE 32° elevated orthographic camera looking at origin!
def place_cam_for_dir(dir_idx):
    # Rotate camera around Z so dir_idx=0 (S) views front (-Y), dir_idx=2 (E) views right (+X? wait: character facing East -> camera sees character's RIGHT side = from -Y rotated!)
    yaw = math.radians(dir_idx * 45.0)
    dist = 4.2
    height = 2.45
    cx = -math.sin(yaw) * dist
    cy = -math.cos(yaw) * dist
    target = Vector((0.0, 0.0, 0.68))
    cam.location = (cx, cy, height)
    cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()

rig.animation_data.use_nla = False
tmp_dir = os.path.join(SCRATCH, "atlas_tmp")
os.makedirs(tmp_dir, exist_ok=True)

meta = {
    "cell": CELL, "cols": TOTAL_COLS, "rows": len(DIRS),
    "dirs": DIRS, "anchorX": 0.5, "anchorY": 0.885,
    "clips": {},
}
col_cursor = 0
for cname, act, frames in CLIP_FRAMES:
    meta["clips"][cname] = {"startCol": col_cursor, "count": len(frames)}
    col_cursor += len(frames)

# Render all 8 directions x 16 frames!
for r_idx, dname in enumerate(DIRS):
    place_cam_for_dir(r_idx)
    c_idx = 0
    for cname, act, frames in CLIP_FRAMES:
        rig.animation_data.action = act
        for fr in frames:
            scene.frame_set(fr)
            scene.render.filepath = os.path.join(tmp_dir, f"cell_{r_idx}_{c_idx}.png")
            bpy.ops.render.render(write_still=True)
            c_idx += 1

# Pack atlas via PIL (saves crisp RGBA PNG!)
from PIL import Image, ImageDraw
atlas = Image.new("RGBA", (TOTAL_COLS * CELL, len(DIRS) * CELL), (0, 0, 0, 0))
for r_idx in range(len(DIRS)):
    for c_idx in range(TOTAL_COLS):
        cell_im = Image.open(os.path.join(tmp_dir, f"cell_{r_idx}_{c_idx}.png")).convert("RGBA")
        atlas.paste(cell_im, (c_idx * CELL, r_idx * CELL))

atlas_path = os.path.join(LAB_DIR, "agirl_atlas.png")
meta_path = os.path.join(LAB_DIR, "agirl_atlas.json")
atlas.save(atlas_path, optimize=True)
with open(meta_path, "w", encoding="utf-8") as f:
    json.dump(meta, f, indent=2)

# Also save quick visual preview sheet (rows: S, E, N, W showing key poses!)
prev = Image.new("RGB", (10 * 160, 4 * 175), (235, 226, 206))
dr = ImageDraw.Draw(prev)
pick_cols = [0, 2, 3, 4, 6, 7, 8, 9, 10, 14] # idle, walk x3, slash x3, thrust x2, spin back
for ri, di in enumerate([0, 2, 4, 6]):
    for pi, ci in enumerate(pick_cols):
        cell = atlas.crop((ci * CELL, di * CELL, (ci + 1) * CELL, (di + 1) * CELL)).resize((152, 152), Image.BICUBIC)
        bg = Image.new("RGBA", (152, 152), (214, 198, 166, 255)); bg.alpha_composite(cell)
        prev.paste(bg.convert("RGB"), (pi * 160 + 4, ri * 175 + 4))
    dr.text((8, ri * 175 + 158), f"dir={DIRS[di]}", fill=(45, 34, 24))
prev_path = os.path.join(SCRATCH, "blender_agirl_v4_sheet.png")
prev.save(prev_path)
print("ATLAS SAVED:", atlas_path, atlas.size, os.path.getsize(atlas_path), "bytes")
print("PREVIEW:", prev_path)
