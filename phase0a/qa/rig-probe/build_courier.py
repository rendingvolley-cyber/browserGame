"""Phase 0A character production feasibility probe, original geometry only.
Visual design awaits Muse's selected turnaround; this script proves reusable rig, weapon sockets and clips.
"""
import bpy, math, os
from mathutils import Vector
from math import pi
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def material(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=.85
 return m
palette={k:material(k,c) for k,c in {
 'linen':(.69,.58,.38),'leather':(.20,.105,.055),'hair':(.047,.035,.028),'skin':(.79,.55,.36),'dark':(.035,.028,.022),'iris':(.18,.092,.045),'light':(.93,.86,.66),'red':(.44,.065,.035),'green':(.19,.29,.135),'cape':(.06,.25,.24),'metal':(.50,.52,.47),'brass':(.65,.36,.10),'alt':(.25,.36,.39)}.items()}
arm=bpy.data.armatures.new('CourierSkeleton');rig=bpy.data.objects.new('CourierRig',arm);bpy.context.collection.objects.link(rig);bpy.context.view_layer.objects.active=rig;rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
def bone(n,h,t,parent=None):
 b=arm.edit_bones.new(n);b.head=h;b.tail=t
 if parent:b.parent=arm.edit_bones[parent]
 return b
bone('root',(0,0,0),(0,0,.25))
bone('hips',(0,0,.66),(0,0,.88),'root')
bone('chest',(0,0,.88),(0,0,1.30),'hips')
bone('head',(0,0,1.30),(0,0,1.82),'chest')
for side,sgn in [('L',-1),('R',1)]:
 x=sgn*.165
 bone('thigh.'+side,(x,0,.72),(x,0,.39),'hips')
 bone('shin.'+side,(x,0,.39),(x,0,.13),'thigh.'+side)
 bone('foot.'+side,(x,0,.13),(x,-.16,.08),'shin.'+side)
 x=sgn*.29
 bone('upperArm.'+side,(x,0,1.24),(x+sgn*.055,0,1.01),'chest')
 bone('forearm.'+side,(x+sgn*.055,0,1.01),(x+sgn*.065,-.015,.80),'upperArm.'+side)
 bone('hand.'+side,(x+sgn*.065,-.015,.80),(x+sgn*.065,-.026,.72),'forearm.'+side)
bone('weaponSocket',(.355,-.035,.75),(.355,-.20,.75),'hand.R')
bpy.ops.object.mode_set(mode='OBJECT')
def attach(obj,n,mat,b):
 obj.name=n; obj.data.materials.append(palette[mat])
 # rigid weights per garment/body segment; genuine deformable armature pipeline.
 group=obj.vertex_groups.new(name=b);group.add(list(range(len(obj.data.vertices))),1,'REPLACE')
 mod=obj.modifiers.new('Shared skeleton','ARMATURE');mod.object=rig
 obj.parent=rig
 for f in obj.data.polygons:f.use_smooth=True
 return obj
def sphere(n,loc,scale,mat,b,seg=12,rings=8):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=loc)
 o=bpy.context.object;o.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return attach(o,n,mat,b)
def limb(n,a,b,r0,r1,mat,bone_name,vertices=10):
 a,b=Vector(a),Vector(b);d=b-a
 bpy.ops.mesh.primitive_cone_add(vertices=vertices,radius1=r0,radius2=r1,depth=d.length,location=(a+b)/2)
 o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();bpy.ops.object.transform_apply(location=False,rotation=True,scale=True);return attach(o,n,mat,bone_name)
def cube(n,loc,scale,mat,b,bevel=.035):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:
  m=o.modifiers.new('Soft edges','BEVEL');m.width=bevel;m.segments=2;bpy.ops.object.modifier_apply(modifier=m.name)
 return attach(o,n,mat,b)
# 1.90 m / ~0.54 m head = 3.5 heads. Front is -Y.
sphere('Tunic',(0,0,1.00),(.29,.18,.34),'linen','chest')
sphere('Hips',(0,.005,.75),(.255,.17,.16),'leather','hips')
cube('Belt',(0,0,.81),(.52,.32,.075),'leather','hips',.025)
cube('Belt clasp',(0,-.177,.81),(.10,.04,.07),'brass','hips',.012)
sphere('Neck',(0,0,1.34),(.105,.10,.10),'skin','head')
sphere('Face',(0,-.016,1.60),(.245,.215,.267),'skin','head',20,12)
sphere('Hair crown',(0,.055,1.72),(.251,.203,.190),'hair','head',16,10)
for i,(x,y,z,rx,ry,rz) in enumerate([(-.16,-.09,1.78,.12,.15,.115),(-.07,-.16,1.81,.12,.12,.08),(.06,-.14,1.82,.12,.13,.12),(.17,-.055,1.78,.10,.14,.13),(-.22,.015,1.65,.065,.14,.14),(.22,.025,1.65,.065,.13,.13)]):
 sphere('Hair lock '+str(i),(x,y,z),(rx,ry,rz),'hair','head')
for side in [-1,1]:
 sphere('Ear',(side*.233,-.003,1.58),(.052,.057,.083),'skin','head')
 sphere('Eye white',(side*.091,-.210,1.61),(.053,.024,.062),'light','head',12,8)
 sphere('Eye iris',(side*.091,-.233,1.61),(.032,.012,.048),'iris','head')
 sphere('Eye glint',(side*.085,-.244,1.63),(.011,.007,.014),'light','head')
 sphere('Brow',(side*.092,-.210,1.69),(.054,.021,.014),'hair','head')
sphere('Nose',(0,-.234,1.56),(.029,.035,.035),'skin','head')
sphere('Mouth',(0,-.218,1.503),(.041,.013,.009),'leather','head')
# Selection A: bob hair, teal cape, brass clip and red shoulder satchel.
sphere('Bob back',(0,.12,1.61),(.25,.16,.235),'hair','head',16,10)
sphere('Bob left',(-.19,.025,1.53),(.088,.151,.185),'hair','head')
sphere('Bob right',(.19,.025,1.53),(.088,.151,.185),'hair','head')
cube('Hair clip',(.195,-.135,1.72),(.052,.025,.032),'brass','head',.009)
sphere('Cape collar',(0,.012,1.30),(.29,.205,.091),'cape','chest')
# Tailored half cape wraps front shoulders around back in a curved, fluted shell.
v=[];f=[];n=24
for row in range(5):
 t=row/4
 for j in range(n+1):
  angle=-2.45+j/n*4.9
  # Front gap and uneven hem at back, keeps the shoulder bag readable.
  rx=.16+.13*t;ry=.115+.115*t
  if row==3:rx+=.045
  if row==4:rx+=.03
  z=1.34-.48*t+( .09*math.cos(angle*3)+.025*math.sin(angle*7))*t*t
  x=rx*math.sin(angle);y=ry*math.cos(angle)
  v.append((x,y,z))
for row in range(4):
 for j in range(n):
  a=row*(n+1)+j;f.append((a,a+1,a+n+2,a+n+1))
me=bpy.data.meshes.new('CapeMesh');me.from_pydata(v,[],f);me.update()
ob=bpy.data.objects.new('Cape garment',me);bpy.context.collection.objects.link(ob);attach(ob,'Cape garment','cape','chest')
solid=ob.modifiers.new('Cloth thickness','SOLIDIFY');solid.thickness=.021
cube('Cape clasp',(0,-.18,1.26),(.067,.035,.067),'brass','chest',.015)
cube('Satchel',(.285,.055,.85),(.30,.19,.32),'red','hips',.04)
cube('Satchel flap',(.285,.16,.94),(.30,.06,.16),'leather','hips',.026)
cube('Satchel clasp',(.285,.20,.89),(.045,.03,.055),'brass','hips',.01)
strap=limb('Shoulder strap',(-.20,-.18,1.24),(.23,-.18,.86),.032,.032,'leather','chest',6)
for side,sgn in [('L',-1),('R',1)]:
 x=sgn*.165
 limb('Trouser '+side,(x,0,.73),(x,0,.39),.12,.105,'green','thigh.'+side)
 limb('Shin '+side,(x,0,.41),(x,0,.13),.095,.105,'leather','shin.'+side)
 cube('Boot '+side,(x,-.055,.087),(.224,.33,.174),'leather','foot.'+side,.05)
 x=sgn*.29
 limb('Sleeve '+side,(x,0,1.24),(x+sgn*.055,0,1.01),.115,.08,'linen','upperArm.'+side)
 limb('Forearm '+side,(x+sgn*.055,0,1.01),(x+sgn*.065,-.015,.80),.071,.064,'skin','forearm.'+side)
 sphere('Glove '+side,(x+sgn*.065,-.025,.76),(.081,.075,.095),'leather','hand.'+side)
# Sword and bow as distinct equip mesh instances with a common hand socket.
cube('Sword grip',(.355,-.08,.745),(.055,.16,.055),'leather','weaponSocket',.01)
cube('Sword crossguard',(.355,-.18,.745),(.19,.045,.055),'brass','weaponSocket',.01)
limb('Sword blade',(.355,-.19,.745),(.355,-.80,.745),.057,.006,'metal','weaponSocket',4)
# Separate bow model stored on same skeleton and selectable by visibility in runtime.
pts=[(.355,-.10,.35),(.355,-.27,.46),(.355,-.34,.74),(.355,-.27,1.02),(.355,-.10,1.13)]
for i in range(4):limb('Bow limb '+str(i),pts[i],pts[i+1],.032,.032,'leather','weaponSocket',8)
limb('Bowstring',pts[0],pts[-1],.006,.006,'linen','weaponSocket',6)
for o in rig.children:
 if o.name.startswith('Bow'):o.hide_viewport=True
# NLA actions use the one skeleton. Frame times are normalized for comparison.
bpy.context.view_layer.objects.active=rig
for b in rig.pose.bones:b.rotation_mode='XYZ'
def reset():
 for b in rig.pose.bones:b.rotation_euler=(0,0,0);b.location=(0,0,0)
def key(f):
 for b in rig.pose.bones:
  b.keyframe_insert('rotation_euler',frame=f,group=b.name)
  b.keyframe_insert('location',frame=f,group=b.name)
def setrot(n,x=0,y=0,z=0):rig.pose.bones[n].rotation_euler=(x,y,z)
def animate(name,length,pose):
 rig.animation_data_create();action=bpy.data.actions.new(name);rig.animation_data.action=action
 for f in range(1,length+1):
  reset();pose((f-1)/max(1,length-1));key(f)
 rig.animation_data.action=None
 track=rig.animation_data.nla_tracks.new();track.name=name;track.strips.new(name,1,action);track.mute=True
def idle(t):
 setrot('chest',.025*math.sin(2*pi*t));setrot('upperArm.L',0,0,-.1);setrot('upperArm.R',0,0,.1)
def walk(t):
 w=2*pi*t
 for side,sgn in [('L',1),('R',-1)]:
  setrot('thigh.'+side,.46*sgn*math.sin(w));setrot('shin.'+side,max(0,-.45*sgn*math.sin(w)));setrot('upperArm.'+side,-.32*sgn*math.sin(w))
 setrot('chest',.04*math.sin(2*w))
def attack(t):
 swing=math.sin(pi*t)
 setrot('chest',0,0,-.34*swing);setrot('upperArm.R',-1.25*swing,0,-.4*swing);setrot('forearm.R',-.75*swing)
def dodge(t):
 w=math.sin(pi*t);setrot('chest',.66*w);setrot('thigh.L',-.85*w);setrot('thigh.R',-.85*w);setrot('shin.L',1.1*w);setrot('shin.R',1.1*w)
def hit(t):setrot('chest',-.5*math.sin(pi*t));setrot('upperArm.L',.3*math.sin(pi*t));setrot('upperArm.R',.3*math.sin(pi*t))
def death(t):
 setrot('hips',1.32*t);setrot('chest',.27*t);setrot('thigh.L',-.25*t);setrot('thigh.R',.30*t)
for n,length,fn in [('Idle',31,idle),('Walk',25,walk),('Attack',15,attack),('Dodge',16,dodge),('Hit',10,hit),('Death',24,death)]:animate(n,length,fn)
reset()
# export NLA tracks individually; keep their animation data and both weapons.
for track in rig.animation_data.nla_tracks:track.mute=False
for o in rig.children:o.hide_viewport=False
bpy.context.scene.render.fps=30
bpy.context.scene.frame_set(1)
output=os.environ.get('RIG_OUTPUT','/tmp/courier-rig.glb')
bpy.ops.export_scene.gltf(filepath=output,export_format='GLB',export_animation_mode='NLA_TRACKS',export_animations=True,export_skins=True,export_materials='EXPORT')
print('RIG_EXPORT',output)
