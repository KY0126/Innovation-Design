import bpy, math, json, math, sys, mathutils
K=sys.argv[sys.argv.index('--')+1]; MODE=sys.argv[sys.argv.index('--')+2]; OUT=sys.argv[sys.argv.index('--')+3]
SAMPLES=int(sys.argv[sys.argv.index('--')+4]) if len(sys.argv)>sys.argv.index('--')+4 else 96
P=json.load(open('plans.json'))[K]
NL={'A':[[2950,1500],[4200,4050],[4950,3700]],'B':[[3150,1600],[4100,5500],[4350,7400]],'C':[[8700,4300],[8350,2900],[9750,2550]],'D':[[7500,1300],[5400,3800],[3400,3650]],'E':[[2100,1500],[2500,3500],[3500,2250]],'F':[[1550,5800],[3400,5400],[3900,3500]],'G2':[[2200,14300],[4400,10000],[4400,7900]]}
night=MODE=='night'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SAMPLES; sc.cycles.use_denoising=True
try: sc.cycles.denoiser='OPENIMAGEDENOISE'
except: pass
sc.cycles.use_adaptive_sampling=True; sc.cycles.max_bounces=6
sc.render.resolution_x=1600; sc.render.resolution_y=1200; sc.render.film_transparent=True
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Base Contrast' if False else 'None'
mm=lambda v:v/1000.0
# ---------- materials
def mat(name,color,rough=0.6,metal=0,trans=0,emit=None,estr=0,spec=0.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if trans: b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=1.45
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=estr
    return m
def srgb(h):
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((x+0.055)/1.055)**2.4 if x>0.04045 else x/12.92 for x in c)
def plank_mat(name,base,dark,scale_x,scale_y,mortar,mcol,rough=0.55,square=False):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,1)
    br=nt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value=1.0
    br.inputs['Mortar Size'].default_value=mortar; br.inputs['Brick Width'].default_value=scale_x; br.inputs['Row Height'].default_value=scale_y
    br.offset=0.5 if not square else 0.0; br.squash=1.0
    br.inputs['Color1'].default_value=(*base,1); br.inputs['Color2'].default_value=(*dark,1); br.inputs['Mortar'].default_value=(*mcol,1)
    nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=60 if not square else 8; nz.inputs['Detail'].default_value=6
    if not square: 
        mp2=nt.nodes.new('ShaderNodeMapping'); mp2.inputs['Scale'].default_value=(1,12,1); nt.links.new(tc.outputs['Object'],mp2.inputs['Vector']); nt.links.new(mp2.outputs['Vector'],nz.inputs['Vector'])
    else: nt.links.new(tc.outputs['Object'],nz.inputs['Vector'])
    mix=nt.nodes.new('ShaderNodeMix'); mix.data_type='RGBA'; mix.blend_type='MULTIPLY'; mix.inputs['Factor'].default_value=0.18 if not square else 0.06
    nt.links.new(tc.outputs['Object'],mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'],br.inputs['Vector'])
    nt.links.new(br.outputs['Color'],mix.inputs['A']); nt.links.new(nz.outputs['Color'],mix.inputs['B']); nt.links.new(mix.outputs['Result'],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=rough
    return m
M={}
M['wall']=mat('wall',srgb('F6F4F0'),0.92)
M['cap']=mat('cap',srgb('D8D3CC'),0.95)
M['wood']=plank_mat('woodfloor',srgb('CFA678'),srgb('B98F60'),1.2,0.16,0.004,srgb('8E6A45'),0.5)
M['tile']=plank_mat('tile',srgb('E6E4E0'),srgb('DDDAD5'),0.3,0.3,0.006,srgb('BDB8B1'),0.35,square=True)
M['white']=mat('white',srgb('F2F1EE'),0.5)
M['ceramic']=mat('ceramic',srgb('F7F7F5'),0.12)
M['oak']=mat('oak',srgb('B88A5A'),0.45)
M['fabric']=mat('fabric',srgb('C9C7C3'),0.95)
M['linen']=mat('linen',srgb('EEEDEA'),0.9)
M['duvet']=mat('duvet',srgb('CFD3DA'),0.9)
M['steel']=mat('steel',srgb('C9CBCD'),0.25,1.0)
M['black']=mat('black',srgb('1C1C1E'),0.15)
M['glass']=mat('glass',srgb('E9F1F4'),0.02,0,1.0)
M['rug']=mat('rug',srgb('E3DFD8'),1.0)
M['altar']=mat('altar',srgb('7A4A2A'),0.35)
M['slab']=mat('slab',srgb('EFEDE9'),0.9)
M['scoot']=mat('scoot',srgb('B8BCC2'),0.3,0.3)
M['iron']=mat('iron',srgb('3A3D42'),0.45,0.8)
M['terr']=plank_mat('terr',srgb('D9D6D0'),srgb('CFCBC4'),0.6,0.3,0.003,srgb('B9B4AC'),0.3,square=True)
M['shut']=mat('shut',srgb('B9BCC0'),0.4,0.7)
M['thresh']=mat('thresh',srgb('9C9690'),0.5)
M['lamp']=mat('lamp',srgb('E0303A'),0.4,emit=srgb('FF3A2A'),estr=6)
def box(x,y,w,d,z0,h,m,bev=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o=bpy.context.active_object; o.scale=(mm(w),mm(d),mm(h)); o.location=(mm(x+w/2),-mm(y+d/2),mm(z0+h/2))
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m)
    if bev>0:
        md=o.modifiers.new('b','BEVEL'); md.width=mm(bev); md.segments=4; md.limit_method='ANGLE'
        bpy.ops.object.shade_smooth()
    return o
def cyl(x,y,r,z0,h,m,rot=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=mm(r),depth=mm(h),vertices=48,location=(mm(x),-mm(y),mm(z0+h/2)))
    o=bpy.context.active_object; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    if rot: o.rotation_euler=rot
    return o
X0,Y0,X1,Y1=P['X']
box(X0-200,Y0-200,X1-X0+400,Y1-Y0+400,-180,180,M['slab'],20)
for x,y,w,d,f in P['rooms']: box(x,y,w,d,0,10,M['tile'] if f=='tile' else M['wood'])
WH=1000; SILL=750
grp={}
for o_,c,p,q,t,ext in P['walls']: grp.setdefault((o_,c,t),[]).append([p,q])
WALLS=[]
for (o_,c,t),iv in grp.items():
    iv.sort(); cur=[iv[0][:]]
    for a,b in iv[1:]:
        if a<=cur[-1][1]+0.5: cur[-1][1]=max(cur[-1][1],b)
        else: cur.append([a,b])
    for a,b in cur: WALLS.append((o_,c,a,b,t,0))
for o_,c,p,q,t,ext in WALLS:
    segs=[[p,q]]; wins=[]
    for x1,y1,x2,y2 in P['wins']:
        if o_=='h' and y1==y2==c: wins.append([min(x1,x2),max(x1,x2)])
        if o_=='v' and x1==x2==c: wins.append([min(y1,y2),max(y1,y2)])
    for a,b in wins:
        n=[]
        for s,e in segs:
            if b<=s or a>=e: n.append([s,e])
            else:
                if a>s: n.append([s,a])
                if b<e: n.append([b,e])
        segs=n
    def put(s,e,z0,h,m):
        if e-s<1: return
        if o_=='h': box(s-75,c-t/2,e-s+150,t,z0,h,m)
        else: box(c-t/2,s,t,e-s,z0,h-2,m)
    for s,e in segs:
        hh=WH if o_=='h' else WH-2
        put(s,e,0,WH,M['wall']); put(s,e,hh,6,M['cap'])
    for a,b in wins:
        s,e=max(a,p),min(b,q)
        if e<=s: continue
        if o_=='h': box(s,c-t/2,e-s,t,0,SILL,M['wall']); box(s,c-t/2,e-s,t,SILL,6,M['cap']); box(s,c-15,e-s,30,SILL,WH-SILL,M['glass'])
        else: box(c-t/2,s,t,e-s,0,SILL,M['wall']); box(c-t/2,s,t,e-s,SILL,6,M['cap']); box(c-15,s,30,e-s,SILL,WH-SILL,M['glass'])
# 12/03 真實家具：和網頁 3D（cad3d.js）用同一組 Poly Haven CC0 模型（jiujujia/home/models）
import os
from mathutils import Vector
MDIR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','jiujujia','home','models')
GLBK={'sofa':'sofa_02','stand':'painted_wooden_nightstand','ward':'painted_wooden_cabinet','shoe':'painted_wooden_cabinet','chair':'dining_chair_02'}
TABLES=[(f[1]+f[3]/2,f[2]+f[4]/2) for f in P['furn'] if f[0]=='table']
def roomc(px,py):
    for x,y,w,d,fn in P['rooms']:
        if x<=px<=x+w and y<=py<=y+d: return (x+w/2,y+d/2)
    return (px,py)
def glb(name,x,y,w,d,face):
    fp=os.path.join(MDIR,name+'.glb')
    if not os.path.exists(fp): return False
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=fp)
    objs=[o for o in bpy.data.objects if o not in before]
    root=bpy.data.objects.new('m_'+name,None); bpy.context.collection.objects.link(root)
    for o in objs:
        if o.parent is None: o.parent=root
    a=math.atan2(face[0],face[1]); a=round(a/(math.pi/2))*(math.pi/2); root.rotation_euler=(0,0,a)
    bpy.context.view_layer.update()
    pts=[o.matrix_world@Vector(c) for o in objs if o.type=='MESH' for c in o.bound_box]
    if not pts: return False
    mn=Vector((min(q.x for q in pts),min(q.y for q in pts),min(q.z for q in pts))); mx=Vector((max(q.x for q in pts),max(q.y for q in pts),max(q.z for q in pts)))
    sc=min(mm(w)/max(mx.x-mn.x,1e-6),mm(d)/max(mx.y-mn.y,1e-6)); root.scale=(sc,sc,sc); bpy.context.view_layer.update()
    pts=[o.matrix_world@Vector(c) for o in objs if o.type=='MESH' for c in o.bound_box]
    cx=(min(q.x for q in pts)+max(q.x for q in pts))/2; cy=(min(q.y for q in pts)+max(q.y for q in pts))/2; mz=min(q.z for q in pts)
    root.location=(root.location.x+mm(x+w/2)-cx, root.location.y+(-mm(y+d/2))-cy, root.location.z-mz)
    return True
for f in P['furn']:
    k,x,y,w,d=f[:5]; dr=f[5] if len(f)>5 else 'n'
    if k in GLBK:
        ccx,ccy=x+w/2,y+d/2
        if k=='chair' and TABLES: t=min(TABLES,key=lambda t:(t[0]-ccx)**2+(t[1]-ccy)**2); face=(t[0]-ccx,t[1]-ccy)
        else: rc=roomc(ccx,ccy); face=(rc[0]-ccx,rc[1]-ccy)
        if k=='sofa': face={'n':(0,1),'s':(0,-1),'e':(-1,0),'w':(1,0)}.get(dr,(0,-1))
        if abs(face[0])+abs(face[1])<1: face=(0,-1)
        if glb(GLBK[k],x,y,w,d,face): continue
    if k=='bed':
        box(x,y,w,d,0,300,M['oak'],25); box(x+40,y+40,w-80,d-80,300,190,M['linen'],60)
        hx=dr in 'ns'; n=2 if (w if hx else d)>1100 else 1
        if hx:
            py=y+90 if dr=='n' else y+d-90-330; pw=(w-160-(n-1)*60)/n
            for i in range(n): box(x+80+i*(pw+60),py,pw,330,490,120,M['linen'],55)
            by=y+d*0.42 if dr=='n' else y+60; box(x+25,by,w-50,d*0.58-50,488,45,M['duvet'],20)
            box(x,y-60 if dr=='n' else y+d,w,60,0,850,M['oak'],15)
        else:
            px=x+90 if dr=='w' else x+w-90-330; ph=(d-160-(n-1)*60)/n
            for i in range(n): box(px,y+80+i*(ph+60),330,ph,490,120,M['linen'],55)
            bx=x+w*0.42 if dr=='w' else x+60; box(bx,y+25,w*0.58-60,d-50,488,45,M['duvet'],20)
            box(x-60 if dr=='w' else x+w,y,60,d,0,850,M['oak'],15)
    elif k=='stand': box(x,y,w,d,0,520,M['oak'],15)
    elif k=='ward': box(x,y,w,d,0,1700,M['white'],10)
    elif k=='basin': box(x,y,w,d,0,820,M['white'],15); box(x+w*0.18,y+d*0.18,w*0.64,d*0.64,812,18,M['ceramic'],40)
    elif k=='toilet':
        if dr in 'ns': box(x,y if dr=='n' else y+d-170,w,170,0,780,M['ceramic'],30); cyl(x+w/2,y+d*0.62 if dr=='n' else y+d*0.38,min(w,d)*0.42,0,400,M['ceramic'])
        else: box(x if dr=='w' else x+w-170,y,170,d,0,780,M['ceramic'],30); cyl(x+w*0.62 if dr=='w' else x+w*0.38,y+d/2,min(w,d)*0.42,0,400,M['ceramic'])
    elif k=='shower': box(x,y,w,d,0,40,M['ceramic'],10); box(x,y,w,12,40,960,M['glass']); box(x,y,12,d,40,960,M['glass'])
    elif k=='washer': box(x,y,w,d,0,860,M['ceramic'],40); cyl(x+w/2,y+d/2+40,min(w,d)*0.3,858,6,M['steel']); box(x,y,w,120,860,140,M['ceramic'],20)
    elif k=='counter': box(x,y,w,d,0,850,M['white'],5); box(x,y,w,d,850,30,M['oak'],4)
    elif k=='stove': box(x,y,w,d,880,8,M['black'],3)
    elif k=='sink': box(x+60,y+60,w-120,d-120,876,8,M['steel'],8)
    elif k=='fridge': box(x,y,w,d,0,1650,M['ceramic'],25)
    elif k=='sofa':
        box(x,y,w,d,0,420,M['fabric'],60); b=170
        if dr=='s': box(x,y+d-b,w,b,0,780,M['fabric'],60)
        elif dr=='n': box(x,y,w,b,0,780,M['fabric'],60)
        elif dr=='w': box(x,y,b,d,0,780,M['fabric'],60)
        else: box(x+w-b,y,b,d,0,780,M['fabric'],60)
        if dr in 'ns': box(x,y,140,d,0,600,M['fabric'],50); box(x+w-140,y,140,d,0,600,M['fabric'],50)
        else: box(x,y,w,140,0,600,M['fabric'],50); box(x,y+d-140,w,140,0,600,M['fabric'],50)
    elif k=='tv':
        box(x,y,w,d,0,450,M['oak'],10)
        if w>d: box(x+w*0.15,y+d/2-15,w*0.7,30,450,560,M['black'],4)
        else: box(x+d/2-15,y+d*0.15,30,d*0.7,450,560,M['black'],4)
    elif k=='table':
        hh=740 if w*d>850000 else 420; box(x,y,w,d,hh-35,35,M['oak'],8)
        for a,b in [[x+40,y+40],[x+w-90,y+40],[x+40,y+d-90],[x+w-90,y+d-90]]: box(a,b,50,50,0,hh-35,M['oak'])
    elif k=='chair': box(x,y,w,d,420,40,M['oak'],10); [box(a,b,35,35,0,420,M['oak']) for a,b in [[x+20,y+20],[x+w-55,y+20],[x+20,y+d-55],[x+w-55,y+d-55]]]
    elif k=='shoe': box(x,y,w,d,0,950,M['oak'],8)
    elif k=='desk': box(x,y,w,d,700,35,M['oak'],8); box(x,y,40,d,0,700,M['oak']); box(x+w-40,y,40,d,0,700,M['oak'])
    elif k=='altar':
        box(x,y,w,d,0,880,M['altar'],10); box(x+w*0.38,y+d*0.25,w*0.24,d*0.5,880,260,M['altar'],10)
        for lx in (x+w*0.15,x+w*0.78): box(lx,y+d*0.3,110,110,880,170,M['lamp'],30)
    elif k=='stairs':
        n=15; sd=d/n
        for i in range(n): box(x,y+d-(i+1)*sd,w,sd,0,(i+1)*190,M['terr'])
        for i in range(0,n,3): box(x+w-60,y+d-(i+1)*sd+sd/2-20,40,40,(i+1)*190,900,M['iron'])
        for i in range(n): box(x+w-70,y+d-(i+1)*sd,60,sd,(i+1)*190+900,50,M['oak'],10)
    elif k=='scooter': box(x,y,w,d,150,450,M['scoot'],200); cyl(x+w/2,y+150,170,0,140,M['black'],(0,math.pi/2,0)); cyl(x+w/2,y+d-150,170,0,140,M['black'],(0,math.pi/2,0))
    elif k=='rug': box(x,y,w,d,10,8,M['rug'],3)
    elif k=='rail':
        box(x,y,w,d,0,60,M['iron']); box(x,y,w,d,940,60,M['iron'],8); box(x,y,w,d,470,30,M['iron'])
        i=x+60
        while i<x+w-40: box(i,y+d/2-12,24,24,60,880,M['iron']); i+=180
        for j in range(int(w//360)): cyl(x+180+j*360,y+d/2,90,700,24,M['iron'],(math.pi/2,0,0))
    elif k=='shutter':
        for j in range(14): box(x,y,w,d,j*72,64,M['shut'],6)
        box(x-40,y-40,80,d+80,0,1000,M['iron']); box(x+w-40,y-40,80,d+80,0,1000,M['iron'])
    elif k=='thresh': box(x,y,w,d,0,30,M['thresh'],4)
# shadow catcher
bpy.ops.mesh.primitive_plane_add(size=80,location=(mm((X0+X1)/2),-mm((Y0+Y1)/2),-0.181)); pl=bpy.context.active_object; pl.is_shadow_catcher=True
# world & lights
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']
cx,cy=mm((X0+X1)/2),-mm((Y0+Y1)/2); span=max(mm(X1-X0),mm(Y1-Y0))
if not night:
    bg.inputs['Color'].default_value=(1,1,1,1); bg.inputs['Strength'].default_value=0.9
    bpy.ops.object.light_add(type='SUN',location=(cx,cy,10)); s=bpy.context.active_object; s.data.energy=3.2; s.data.angle=math.radians(8)
    s.rotation_euler=(math.radians(38),0,math.radians(-140))
    bpy.ops.object.light_add(type='AREA',location=(cx+span,cy-span,6)); a=bpy.context.active_object; a.data.energy=400; a.data.size=6
    a.rotation_euler=(math.radians(50),0,math.radians(45))
else:
    bg.inputs['Color'].default_value=srgb('2E3A55')+(1,); bg.inputs['Strength'].default_value=0.22
    for px,py in NL[K]:
        bpy.ops.object.light_add(type='POINT',location=(mm(px),-mm(py),0.18)); L=bpy.context.active_object; L.data.energy=12; L.data.color=srgb('FFB565'); L.data.shadow_soft_size=0.05
        em=mat('em'+str(px),srgb('FFF1D8'),0.4,emit=srgb('FFC27A'),estr=12)
        box(px-55,py-55,110,110,100,90,em,20)
# camera
bpy.ops.object.camera_add(); cam=bpy.context.active_object; sc.camera=cam; cam.data.type='ORTHO'
dv=mathutils.Vector((0.8,-1.0,1.35)).normalized()   # +x right, -y front (plan y down maps to -y), up z
tgt=mathutils.Vector((cx,cy,0)); cam.location=tgt+dv*40
cam.rotation_euler=(tgt-cam.location).to_track_quat('-Z','Y').to_euler()
bpy.context.view_layer.update()
inv=cam.matrix_world.inverted(); xs=[];ys=[]
for o in bpy.data.objects:
    if o.type!='MESH' or o==pl: continue
    for v in o.bound_box:
        p=inv @ (o.matrix_world @ mathutils.Vector(v)); xs.append(p.x); ys.append(p.y)
asp=1600/1200; wv=max(xs)-min(xs); hv=max(ys)-min(ys); pad=1.12
cam.data.ortho_scale=max(wv,hv*asp)*pad
cam.data.shift_x=((max(xs)+min(xs))/2)/cam.data.ortho_scale; cam.data.shift_y=((max(ys)+min(ys))/2)/cam.data.ortho_scale
sc.render.filepath=OUT; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
bpy.ops.render.render(write_still=True)
