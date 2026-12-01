import sys,os
from PIL import Image
D='/home/claude/innovation-design/jiujujia/home/tpl'
for k in 'ABCDEF':
    im=Image.open(f'/home/claude/plans/plan_{k}.png').convert('RGB').resize((1024,1024),Image.LANCZOS); im.save(f'{D}/{k}_2d.png',optimize=True)
    for m,bg in [('day',(255,255,255)),('night',(29,36,51))]:
        f=f'/home/claude/bl/final_{k}_{m}.png'
        if not os.path.exists(f): f=f'/home/claude/r3d/out_{k}_{m}.png'
        a=Image.open(f).convert('RGBA'); b=Image.new('RGBA',a.size,bg+(255,)); b.alpha_composite(a)
        b.convert('RGB').resize((1200,900),Image.LANCZOS).save(f'{D}/{k}_{"3d" if m=="day" else "night"}.jpg',quality=86,optimize=True)
print('placed')
