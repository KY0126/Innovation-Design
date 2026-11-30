import bpy, math, sys, mathutils
OUT=sys.argv[sys.argv.index('--')+1]; SAMPLES=int(sys.argv[sys.argv.index('--')+2])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=SAMPLES; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True
sc.render.resolution_x=2048; sc.render.resolution_y=2048; sc.render.film_transparent=True; sc.view_settings.view_transform='AgX'
def srgb(h):
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(((x+0.055)/1.055)**2.4 if x>0.04045 else x/12.92 for x in c)
def mat(n,h,r=0.35,met=0,tr=0,coat=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*srgb(h),1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=met
    if tr: b.inputs['Transmission Weight'].default_value=tr; b.inputs['IOR'].default_value=1.49
    if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=0.08
    return m
W=mat('body','F3F3F1',0.28,coat=0.6); G=mat('gray','D9DADB',0.4); S=mat('steel','CDD0D3',0.22,1); D=mat('dark','6E7276',0.4)
A=mat('lid','DDEBF2',0.03,tr=1.0); K=mat('knob','EDEDEB',0.3,coat=0.4); B=mat('btn','C9CDD1',0.3)
def rbox(sx,sy,sz,loc,m,bev=0.02,rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.active_object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(scale=True)
    md=o.modifiers.new('b','BEVEL'); md.width=bev; md.segments=6; md.limit_method='ANGLE'; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
    if rot: o.rotation_euler=rot
    return o
def cyl(r,dep,loc,m,rot=None,v=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=dep,vertices=v,location=loc); o=bpy.context.active_object; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
    md=o.modifiers.new('b','BEVEL'); md.width=min(0.004,dep/4); md.segments=3; md.limit_method='ANGLE'
    if rot: o.rotation_euler=rot
    return o
# body (x width, y depth (+y back), z up)
body=rbox(0.60,0.62,0.80,(0,0,0.44),W,0.035)
top=rbox(0.60,0.62,0.05,(0,0,0.865),W,0.02)
# opening via boolean
cut=cyl(0.225,0.30,(0,-0.03,0.80),G); 
for o in (top,):
    md=o.modifiers.new('cut','BOOLEAN'); md.object=cut; md.operation='DIFFERENCE'
cut.hide_render=True; cut.hide_viewport=True
# drum
ring=cyl(0.228,0.012,(0,-0.03,0.885),G)
md=ring.modifiers.new('cut','BOOLEAN'); c2=cyl(0.205,0.05,(0,-0.03,0.885),G); md.object=c2; md.operation='DIFFERENCE'; c2.hide_render=True; c2.hide_viewport=True
drum=cyl(0.205,0.38,(0,-0.03,0.70),S); dc=cyl(0.198,0.40,(0,-0.03,0.72),S); m2=drum.modifiers.new('c','BOOLEAN'); m2.object=dc; m2.operation='DIFFERENCE'; dc.hide_render=True; dc.hide_viewport=True
for i in range(40):
    a=i/40*2*math.pi; z=0.62+0.08*(i%3)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.007,location=(0.2*math.cos(a),-0.03+0.2*math.sin(a),z)); h=bpy.context.active_object; h.data.materials.append(D)
pul=cyl(0.16,0.03,(0,-0.03,0.53),D); hub=cyl(0.04,0.10,(0,-0.03,0.57),G)
# control panel at back, sloped
panel=rbox(0.60,0.13,0.13,(0,0.245,0.95),W,0.025,rot=(math.radians(-18),0,0))
k1=cyl(0.035,0.03,(-0.14,0.225,0.99),K,rot=(math.radians(-18)+math.pi/2*0,0,0)); k1.rotation_euler=(math.radians(72),0,0); k1.location=(-0.15,0.205,0.975)
k2=cyl(0.035,0.03,(0,0,0),K); k2.rotation_euler=(math.radians(72),0,0); k2.location=(0.0,0.205,0.975)
b1=cyl(0.018,0.012,(0,0,0),B); b1.rotation_euler=(math.radians(72),0,0); b1.location=(0.17,0.206,0.975)
# lid open (hinged at back of opening), tilted ~ 65deg
lid=rbox(0.50,0.46,0.014,(0,0,0),A,0.02)
frame=rbox(0.52,0.48,0.012,(0,0,0),W,0.02); fc=rbox(0.44,0.40,0.05,(0,0,0),W,0.0)
fm=frame.modifiers.new('c','BOOLEAN'); fm.object=fc; fm.operation='DIFFERENCE'; fc.hide_render=True; fc.hide_viewport=True
piv=bpy.data.objects.new('piv',None); bpy.context.collection.objects.link(piv); piv.location=(0,0.19,0.895)
for o in (lid,frame,fc):
    o.parent=piv; o.location=(0,-0.24,0.0)
piv.rotation_euler=(math.radians(68),0,0)
handle=rbox(0.16,0.02,0.012,(0,0,0),W,0.006); handle.parent=piv; handle.location=(0,-0.475,0.01)
# side recessed grip
rbox(0.012,0.22,0.05,(0.301,0.05,0.80),G,0.006)
# feet
for x in (-0.25,0.25):
    for y in (-0.26,0.26): cyl(0.03,0.04,(x,y,0.02),D)
# service hatch bottom front
rbox(0.14,0.008,0.12,(0.18,-0.311,0.12),W,0.01)
# ground shadow catcher
bpy.ops.mesh.primitive_plane_add(size=10,location=(0,0,0)); pl=bpy.context.active_object; pl.is_shadow_catcher=True
# lights
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs['Color'].default_value=(1,1,1,1); bg.inputs['Strength'].default_value=0.6
def area(loc,rot,e,s):
    bpy.ops.object.light_add(type='AREA',location=loc); L=bpy.context.active_object; L.data.energy=e; L.data.size=s; L.rotation_euler=rot; return L
def aim(L,t=(0,0,0.5)):
    d=mathutils.Vector(t)-L.location; L.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
k=area((-1.6,-2.0,2.4),(0,0,0),380,1.6); aim(k)
f=area((2.2,-1.4,1.2),(0,0,0),140,2.0); aim(f)
r=area((0.6,2.2,2.2),(0,0,0),200,1.2); aim(r)
# camera: front-right ~30deg, slightly above
bpy.ops.object.camera_add(); cam=bpy.context.active_object; sc.camera=cam; cam.data.lens=60
ang=math.radians(-60); dist=3.1
cam.location=(dist*math.cos(ang)*0.62, dist*math.sin(ang), 1.75)
t=mathutils.Vector((0.0,0.0,0.50)); cam.rotation_euler=(t-cam.location).to_track_quat('-Z','Y').to_euler()
sc.render.filepath=OUT; sc.render.image_settings.color_mode='RGBA'
bpy.ops.render.render(write_still=True)
