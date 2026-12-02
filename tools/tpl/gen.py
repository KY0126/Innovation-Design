import json, math
FLOOR='#F4F2F0'; WALL_EXT='#4A4A4A'; WALL_INT='#7A7A7A'; LINE='#8A8A8A'; THIN='#B5B5B5'
TILE={'tile'}
def plan(P):
    rooms=P['rooms']; cuts=P.get('open',[]); doors=P['doors']; wins=P.get('wins',[]); furn=P['furn']
    xs=[r[0] for r in rooms]+[r[0]+r[2] for r in rooms]; ys=[r[1] for r in rooms]+[r[1]+r[3] for r in rooms]
    X0,Y0,X1,Y1=min(xs),min(ys),max(xs),max(ys)
    W,H=X1-X0,Y1-Y0; S=1024; m=0.06*S; sc=min((S-2*m)/W,(S-2*m)/H)
    ox=(S-W*sc)/2-X0*sc; oy=(S-H*sc)/2-Y0*sc
    T=lambda x,y:(ox+x*sc,oy+y*sc)
    def inside(x,y): return any(r[0]<x<r[0]+r[2] and r[1]<y<r[1]+r[3] for r in rooms)
    out=[]
    # floors
    for r in rooms:
        x,y=T(r[0],r[1]); out.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{r[2]*sc:.1f}" height="{r[3]*sc:.1f}" fill="{FLOOR}"/>')
        if r[4] in TILE:
            g=300
            for k in range(1,int(r[2]/g)+1):
                xx=r[0]+k*g
                if xx<r[0]+r[2]: a=T(xx,r[1]);b=T(xx,r[1]+r[3]); out.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#E4E1DE" stroke-width="0.7"/>')
            for k in range(1,int(r[3]/g)+1):
                yy=r[1]+k*g
                if yy<r[1]+r[3]: a=T(r[0],yy);b=T(r[0]+r[2],yy); out.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#E4E1DE" stroke-width="0.7"/>')
    # wall pieces
    H_=set(); V_=set()
    for r in rooms:
        H_.add(r[1]);H_.add(r[1]+r[3]);V_.add(r[0]);V_.add(r[0]+r[2])
    bx=sorted(set(xs)); by=sorted(set(ys))
    pieces=[]
    for r in rooms:
        for y in (r[1],r[1]+r[3]):
            pts=[r[0]]+[b for b in bx if r[0]<b<r[0]+r[2]]+[r[0]+r[2]]
            for a,b in zip(pts,pts[1:]): pieces.append(('h',y,a,b))
        for x in (r[0],r[0]+r[2]):
            pts=[r[1]]+[b for b in by if r[1]<b<r[1]+r[3]]+[r[1]+r[3]]
            for a,b in zip(pts,pts[1:]): pieces.append(('v',x,a,b))
    pieces=sorted(set(pieces))
    def cutlist(o,c):
        L=[]
        for (x1,y1,x2,y2) in cuts+[d['span'] for d in doors]:
            if o=='h' and y1==y2==c: L.append((min(x1,x2),max(x1,x2)))
            if o=='v' and x1==x2==c: L.append((min(y1,y2),max(y1,y2)))
        return L
    walls=[]
    for o,c,a,b in pieces:
        mid=(a+b)/2
        s1=inside(mid,c-5) if o=='h' else inside(c-5,mid); s2=inside(mid,c+5) if o=='h' else inside(c+5,mid)
        ext=not(s1 and s2); t=150 if ext else 110
        segs=[(a,b)]
        for ca,cb in cutlist(o,c):
            n=[]
            for p,q in segs:
                if cb<=p or ca>=q: n.append((p,q))
                else:
                    if ca>p: n.append((p,ca))
                    if cb<q: n.append((cb,q))
            segs=n
        for p,q in segs:
            if q-p<1: continue
            walls.append((o,c,p,q,t,ext))
    global LAST; LAST=dict(walls=walls,X=(X0,Y0,X1,Y1))
    for o,c,p,q,t,ext in sorted(walls,key=lambda w:w[5]):
        e=t/2
        if o=='h': x,y=T(p-e,c-e); w,h=(q-p+t)*sc,t*sc
        else: x,y=T(c-e,p-e); w,h=t*sc,(q-p+t)*sc
        out.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{WALL_EXT if ext else WALL_INT}"/>')
    # windows
    for (x1,y1,x2,y2) in wins:
        t=150
        if y1==y2:
            a=T(min(x1,x2),y1-t/2); out.append(f'<rect x="{a[0]:.1f}" y="{a[1]:.1f}" width="{abs(x2-x1)*sc:.1f}" height="{t*sc:.1f}" fill="#fff" stroke="{WALL_EXT}" stroke-width="1"/>')
            for d in (-t/2,0,t/2):
                p=T(min(x1,x2),y1+d);q=T(max(x1,x2),y1+d); out.append(f'<line x1="{p[0]:.1f}" y1="{p[1]:.1f}" x2="{q[0]:.1f}" y2="{q[1]:.1f}" stroke="{WALL_EXT}" stroke-width="1"/>')
        else:
            a=T(x1-t/2,min(y1,y2)); out.append(f'<rect x="{a[0]:.1f}" y="{a[1]:.1f}" width="{t*sc:.1f}" height="{abs(y2-y1)*sc:.1f}" fill="#fff" stroke="{WALL_EXT}" stroke-width="1"/>')
            for d in (-t/2,0,t/2):
                p=T(x1+d,min(y1,y2));q=T(x1+d,max(y1,y2)); out.append(f'<line x1="{p[0]:.1f}" y1="{p[1]:.1f}" x2="{q[0]:.1f}" y2="{q[1]:.1f}" stroke="{WALL_EXT}" stroke-width="1"/>')
    # doors
    for d in doors:
        (hx,hy),cv,ov,w=d['h'],d['c'],d['o'],d['w']
        e=(hx+cv[0]*w,hy+cv[1]*w); l=(hx+ov[0]*w,hy+ov[1]*w)
        H=T(hx,hy);E=T(*e);Lp=T(*l)
        sweep=1 if (ov[0]*cv[1]-ov[1]*cv[0])>0 else 0
        out.append(f'<line x1="{H[0]:.1f}" y1="{H[1]:.1f}" x2="{Lp[0]:.1f}" y2="{Lp[1]:.1f}" stroke="#555" stroke-width="2"/>')
        out.append(f'<path d="M{Lp[0]:.1f},{Lp[1]:.1f} A{w*sc:.1f},{w*sc:.1f} 0 0 {sweep} {E[0]:.1f},{E[1]:.1f}" fill="none" stroke="#999" stroke-width="1"/>')
    # furniture
    for f in furn: out.append(furniture(f,T,sc))
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}"><rect width="{S}" height="{S}" fill="#fff"/>'+''.join(out)+'</svg>'
def R(x,y,w,h,T,sc,fill='#fff',st=LINE,sw=1.3,rx=0):
    a=T(x,y); return f'<rect x="{a[0]:.1f}" y="{a[1]:.1f}" width="{w*sc:.1f}" height="{h*sc:.1f}" rx="{rx*sc:.1f}" fill="{fill}" stroke="{st}" stroke-width="{sw}"/>'
def Ln(x1,y1,x2,y2,T,st=LINE,sw=1):
    a=T(x1,y1);b=T(x2,y2); return f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{st}" stroke-width="{sw}"/>'
def C(x,y,r,T,sc,fill='#fff',st=LINE,sw=1.2):
    a=T(x,y); return f'<circle cx="{a[0]:.1f}" cy="{a[1]:.1f}" r="{r*sc:.1f}" fill="{fill}" stroke="{st}" stroke-width="{sw}"/>'
def E(x,y,rx,ry,T,sc,st=LINE):
    a=T(x,y); return f'<ellipse cx="{a[0]:.1f}" cy="{a[1]:.1f}" rx="{rx*sc:.1f}" ry="{ry*sc:.1f}" fill="#fff" stroke="{st}" stroke-width="1.2"/>'
def furniture(f,T,sc):
    k,x,y,w,h=f[:5]; d=f[5] if len(f)>5 else 'n'  # d = side of the back/head (n,s,e,w)
    o=[]
    if k=='bed':
        o.append(R(x,y,w,h,T,sc,rx=40))
        # pillows at head side
        if d in 'ns':
            py=y+80 if d=='n' else y+h-80-350; n=2 if w>1100 else 1; pw=(w-120-(n-1)*60)/n
            for i in range(n): o.append(R(x+60+i*(pw+60),py,pw,350,T,sc,rx=60))
            fy=y+h*0.45 if d=='n' else y+h*0.55; o.append(Ln(x,fy,x+w,fy,T))
        else:
            px=x+80 if d=='w' else x+w-80-350; n=2 if h>1100 else 1; ph=(h-120-(n-1)*60)/n
            for i in range(n): o.append(R(px,y+60+i*(ph+60),350,ph,T,sc,rx=60))
            fx=x+w*0.45 if d=='w' else x+w*0.55; o.append(Ln(fx,y,fx,y+h,T))
    elif k=='stand': o.append(R(x,y,w,h,T,sc)); o.append(C(x+w/2,y+h/2,min(w,h)*0.25,T,sc))
    elif k=='ward': o.append(R(x,y,w,h,T,sc)); o.append(Ln(x,y,x+w,y+h,T,THIN)); o.append(Ln(x+w,y,x,y+h,T,THIN))
    elif k=='basin': o.append(R(x,y,w,h,T,sc,rx=40)); o.append(E(x+w/2,y+h/2,w*0.32,h*0.3,T,sc))
    elif k=='toilet':
        if d in 'ns':
            ty=y if d=='n' else y+h-180; o.append(R(x,ty,w,180,T,sc,rx=30)); cy=y+h*0.6 if d=='n' else y+h*0.4; o.append(E(x+w/2,cy,w*0.42,h*0.33,T,sc))
        else:
            tx=x if d=='w' else x+w-180; o.append(R(tx,y,180,h,T,sc,rx=30)); cx=x+w*0.6 if d=='w' else x+w*0.4; o.append(E(cx,y+h/2,w*0.33,h*0.42,T,sc))
    elif k=='shower': o.append(R(x,y,w,h,T,sc)); o.append(Ln(x,y,x+w,y+h,T,THIN)); o.append(Ln(x+w,y,x,y+h,T,THIN)); o.append(C(x+w/2,y+h/2,60,T,sc))
    elif k=='washer': o.append(R(x,y,w,h,T,sc,rx=30)); o.append(C(x+w/2,y+h/2,min(w,h)*0.33,T,sc))
    elif k=='counter': o.append(R(x,y,w,h,T,sc))
    elif k=='sink': o.append(R(x,y,w,h,T,sc,rx=30)); o.append(R(x+60,y+60,w-120,h-120,T,sc,rx=30))
    elif k=='stove': o.append(R(x,y,w,h,T,sc)); o.append(C(x+w*0.3,y+h/2,min(w,h)*0.22,T,sc)); o.append(C(x+w*0.7,y+h/2,min(w,h)*0.22,T,sc))
    elif k=='fridge': o.append(R(x,y,w,h,T,sc)); o.append(Ln(x,y,x+w,y+h,T,THIN)); o.append(Ln(x+w,y,x,y+h,T,THIN))
    elif k=='sofa':
        o.append(R(x,y,w,h,T,sc,rx=60))
        b=180
        if d=='n': o.append(R(x+b,y+b,w-2*b,h-b,T,sc,rx=40))
        elif d=='s': o.append(R(x+b,y,w-2*b,h-b,T,sc,rx=40))
        elif d=='w': o.append(R(x+b,y+b,w-b,h-2*b,T,sc,rx=40))
        else: o.append(R(x,y+b,w-b,h-2*b,T,sc,rx=40))
    elif k=='tv': o.append(R(x,y,w,h,T,sc)); 
    elif k=='table': o.append(R(x,y,w,h,T,sc,rx=30))
    elif k=='chair': o.append(R(x,y,w,h,T,sc,rx=60))
    elif k=='shoe': o.append(R(x,y,w,h,T,sc)); o.append(Ln(x,y,x+w,y+h,T,THIN))
    elif k=='desk': o.append(R(x,y,w,h,T,sc))
    elif k=='altar': o.append(R(x,y,w,h,T,sc)); o.append(R(x+w*0.35,y+h*0.2,w*0.3,h*0.6,T,sc))
    elif k=='stairs':
        o.append(R(x,y,w,h,T,sc,fill='#fff'))
        n=int((h if d in 'ns' else w)/260)
        for i in range(1,n):
            if d in 'ns': yy=y+i*h/n; o.append(Ln(x,yy,x+w,yy,T))
            else: xx=x+i*w/n; o.append(Ln(xx,y,xx,y+h,T))
        if d in 'ns': o.append(Ln(x+w/2,y+200,x+w/2,y+h-200,T,'#999',1))
        else: o.append(Ln(x+200,y+h/2,x+w-200,y+h/2,T,'#999',1))
    elif k=='scooter':
        o.append(R(x,y,w,h,T,sc,rx=min(w,h)/2)); o.append(Ln(x-120,y+180,x+w+120,y+180,T,LINE,2))
    elif k=='rug': o.append(R(x,y,w,h,T,sc,fill='none',st='#D8D4D0',sw=1))
    elif k=='rail':o.append(R(x,y,w,h,T,sc,fill='#fff',st=THIN))
    elif k=='shutter': o.append(R(x,y,w,h,T,sc,fill='#E6E6E6',st=LINE))
    elif k=='thresh': o.append(R(x,y,w,h,T,sc,fill='#D8D8D8',st=THIN))
    return ''.join(o)
def D(hx,hy,c,o,w): 
    cv={'+x':(1,0),'-x':(-1,0),'+y':(0,1),'-y':(0,-1)}
    a=cv[c];b=cv[o]; e=(hx+a[0]*w,hy+a[1]*w)
    return {'h':(hx,hy),'c':a,'o':b,'w':w,'span':(hx,hy,e[0],e[1])}
