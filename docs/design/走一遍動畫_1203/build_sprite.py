import numpy as np,json
from PIL import Image
OUT='/home/claude/innovation-design/jiujujia/home/walk/'
VID={'front':('/tmp/vf',list(range(22,91))),'back':('/tmp/vid',list(range(19,56)))}
meta={}
for k,(d,cy) in VID.items():
  F=json.load(open(d+'/feet.json'))
  fe=np.array([F[i] for i in cy]);ax,ay=float(np.median(fe[:,0])),float(np.percentile(fe[:,1],70))
  bbs=np.array([Image.open(f'{d}/c_{i:03d}.png').getbbox() for i in cy]);BB=(int(bbs[:,0].min()),int(bbs[:,1].min()),int(bbs[:,2].max()),int(bbs[:,3].max()))
  HV=ay-BB[1];s=192/HV;fw=round((BB[2]-BB[0])*s);fh=round((BB[3]-BB[1])*s)
  sel=cy[::2]
  # 站姿：兩腳最近
  best=None
  for j,i in enumerate(sel):
    a=np.asarray(Image.open(f'{d}/c_{i:03d}.png'))[...,3]>128;ys,xs=np.nonzero(a);m=ys>ys.max()-(ys.max()-ys.min())*.08;w=xs[m].max()-xs[m].min()
    if best is None or w<best[0]: best=(w,j)
  sheet=Image.new('RGBA',(fw*len(sel),fh),(0,0,0,0))
  for j,i in enumerate(sel): sheet.paste(Image.open(f'{d}/c_{i:03d}.png').crop(BB).resize((fw,fh),Image.LANCZOS),(j*fw,0))
  sheet.save(OUT+f'elder_{k}.webp',quality=82,method=6)
  meta[k]=dict(src=f'home/walk/elder_{k}.webp',w=fw,h=fh,n=len(sel),ax=round((ax-BB[0])*s,1),ay=round((ay-BB[1])*s,1),hv=192,stand=best[1])
print(json.dumps(meta,ensure_ascii=False))
