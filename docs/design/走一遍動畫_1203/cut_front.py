import numpy as np,glob
from PIL import Image,ImageFilter
fs=sorted(glob.glob('a_*.png'));out=[]
for f in fs:
  I=Image.open(f).convert('RGB');im=np.asarray(I).astype(float)
  L=im.mean(2);sat=im.max(2)-im.min(2);blue=im[...,2]-im[...,0]
  bg=np.percentile(L,90)
  a=np.clip((bg-L-10)/30,0,1)
  shadow=(blue>3)&(sat<40)&(L>120)   # 藍色陰影：去掉
  a[shadow]=0
  a=np.maximum(a,np.clip((sat-18)/20,0,1)*(~shadow))
  from scipy import ndimage
  a[:4]=0;a[-4:]=0;a[:,:8]=0;a[:,-8:]=0
  lab,n=ndimage.label(a>0.3)
  if n: big=np.argmax(ndimage.sum(np.ones_like(a),lab,range(1,n+1)))+1; keep=ndimage.binary_dilation(lab==big,iterations=4); a=a*keep
  ys=np.nonzero(a.max(1)>0.3)[0]
  if len(ys):
    y0=ys.min()+int((ys.max()-ys.min())*.55);cool=(im[...,2]>=im[...,0]-4)|((sat<16)&(L>150));cool[:y0]=False;a[cool]=0
    lab,n=ndimage.label(a>0.3)
    if n: big=np.argmax(ndimage.sum(np.ones_like(a),lab,range(1,n+1)))+1; a=a*ndimage.binary_dilation(lab==big,iterations=2)
  m=ndimage.binary_fill_holes(ndimage.binary_closing(a>0.3,iterations=4));a=np.where(m&(a<1),np.maximum(a,ndimage.binary_erosion(m,iterations=2)*1.0),a)
  A=Image.fromarray((a*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
  out.append(Image.fromarray(np.dstack([im,np.asarray(A)]).astype(np.uint8),'RGBA'))
# 依腳底對齊：每格找最低的不透明列與其中心
def feet(o):
  a=np.asarray(o)[...,3];ys,xs=np.nonzero(a>140);yb=ys.max();m=ys>yb-40;return float(xs[m].mean()),int(yb)
F=[feet(o) for o in out];import json
bb=[o.getbbox() for o in out];print(F[:3],bb[:3])
json.dump(F,open('feet.json','w'))
for i,o in enumerate(out): o.save(f'c_{i:03d}.png')
