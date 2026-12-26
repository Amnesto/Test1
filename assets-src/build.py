"""农庄与村舍、树木布点、庄稼卡片、墙瓦贴图"""
import sys; sys.path.insert(0,'/home/user/total-war/assets-src')
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from world import *; from man import tubeg,box; from mathutils import Vector; from mathutils.bvhtree import BVHTree
from scipy.ndimage import gaussian_filter
def nm(H,k): gy,gx=np.roll(H,-1,0)-np.roll(H,1,0),np.roll(H,-1,1)-np.roll(H,1,1); n=np.stack([-gx*k,gy*k,np.ones_like(H)],-1); return n/np.linalg.norm(n,axis=-1,keepdims=True)
def tfb(n,f,o,s): # 可平铺噪声
    y,x=np.mgrid[0:n,0:n]/n; a=lambda u,v:fbm(u*f+50,v*f+50,o,s); wx,wy=ss(0,1,x),ss(0,1,y); return (a(x,y)*(1-wx)+a(x-1,y)*wx)*(1-wy)+(a(x,y-1)*(1-wx)+a(x-1,y-1)*wx)*wy
def save(nm_,C,N,R,q=86): cv2.imwrite(OUT+nm_+'_c.webp',(np.clip(C,0,1)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]); cv2.imwrite(OUT+nm_+'_n.webp',(np.stack([np.clip(R,0,1),N[...,1]*.5+.5,N[...,0]*.5+.5],-1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def tex():
    n=1024; y,x=np.mgrid[0:n,0:n]/n; f=tfb(n,60,3,1)-.5; m=tfb(n,14,4,2)-.5; b=tfb(n,4,4,3)-.5
    # 白灰砖墙: 6m 一格
    rows=72; r=np.floor(y*rows); u=(x*24+.5*(r%2)); bu=u%1; bv=(y*rows)%1; id_=(np.floor(u)%24)*7.13+r*3.7; rn=(np.sin(id_*12.9898)*43758.5453)%1; mort=np.minimum(np.minimum(bu,1-bu)*3.2,np.minimum(bv,1-bv)); br=ss(.03,.14,mort); H=br*.8+rn*.25*br+f*.5+m*.5; wash=ss(.40,.20,b+.7*m+.25*f-.02); brick=(np.array([.42,.22,.15])*(1-rn[...,None])+np.array([.55,.31,.21])*rn[...,None])*(br[...,None])+np.array([.50,.46,.40])*(1-br[...,None]); lime=np.array([.74,.715,.65])*(1+.10*f+.20*m+.16*b)[...,None]*(.90+.10*br)[...,None]; C=brick*(1+.5*f)[...,None]*(1-wash[...,None])+lime*wash[...,None]; save('wall',C,nm(gaussian_filter(H,1,mode='wrap'),1.0),.9+0*H)
    # 瓦: 5m 一格
    ny,nx=20,22; r=np.floor(y*ny); u=x*nx; bu=u%1; bv=(y*ny)%1; id_=np.floor(u)*5.17+r*11.3; rn=(np.sin(id_*12.9898)*43758.5453)%1; H=.55*np.sin(bu*2*math.pi)+1.1*bv+rn*.15; a,c=np.array([.40,.17,.10]),np.array([.56,.29,.18]); C=(a*(1-rn[...,None])+c*rn[...,None])*(1+.7*f+.6*m+.6*b)[...,None]*(.55+.45*ss(0,.16,1-bv)*ss(0,.10,bv))[...,None]*(.82+.18*np.sin(bu*2*math.pi))[...,None]; moss=ss(.02,.42,b*.5+.5*m+.5*f); C=C*(1-.45*moss[...,None])+np.array([.23,.21,.13])*(1+f)[...,None]*.45*moss[...,None]; save('roof',C,nm(H*1.6,1.6),.85+0*H)
    # 木板 (上半) + 门窗 (下半) 2x2
    C=np.zeros((n,n,3)); H=np.zeros((n,n)); u=x*10; bu=u%1; rn=(np.sin(np.floor(u)*78.2)*4375.5)%1; gr=fbm(x*160,y*7,4,6)-.5; w=np.array([.21,.15,.10])*(1+.5*(rn-.5)+1.2*gr)[...,None]*ss(0,.07,np.minimum(bu,1-bu))[...,None]; C[:]=w; H[:]=gr*2+ss(0,.08,np.minimum(bu,1-bu))*1.5
    def rect(x0,y0,x1,y1): return (x>x0)&(x<x1)&(y>y0)&(y<y1)
    # 窗: 右上 .5-.75
    k=rect(.5,0,.75,.35); C[k]=np.array([.70,.68,.62])*(1+f[k]*.2)[:,None]; g=rect(.525,.03,.725,.32); xx=((x-.525)/.2*2)%1; yy=((y-.03)/.29*3)%1; mu=np.minimum(np.minimum(xx,1-xx)*.1/.1,np.minimum(yy,1-yy)); pane=g&(mu>.07); C[pane]=np.array([.035,.045,.055]); C[g&~pane]=np.array([.62,.60,.54]); H[pane]=-3
    k=rect(.75,0,1,.35); C[k]=(np.array([.10,.20,.15])*(1+.6*gr+.3*f)[...,None])[k]; H[k]=(np.sin(y*220)*1.2)[k]
    k=rect(.5,.35,1,1); u=(x-.5)*2*9; bu=u%1; C[k]=(np.array([.13,.21,.17])*(1+.6*gr+.3*f)[...,None]*ss(0,.08,np.minimum(bu,1-bu))[...,None])[k]; b_=rect(.5,.42,1,.45)|rect(.5,.88,1,.91)|(np.abs((x-.75))<.004)&k; C[b_]=C[b_]*.45; H[k]=(ss(0,.08,np.minimum(bu,1-bu))*2)[k]; save('wood',C,nm(H,1.2),.8+0*H)
    # 鹅卵石路 3m 一格
    rng=np.random.default_rng(2); g=16; P=[(i+.5+.22*(rng.random()-.5)+(.5 if j%2 else 0),j+.5+.22*(rng.random()-.5)) for j in range(g) for i in range(g)]; P=np.array(P)/g; Q=np.concatenate([P+[a,b] for a in(-1,0,1) for b in(-1,0,1)]); from scipy.spatial import cKDTree; t=cKDTree(Q); d,i=t.query(np.c_[x.ravel(),y.ravel()],k=2); e=((d[:,1]-d[:,0])*g).reshape(n,n); id_=(i[:,0]%(g*g)).reshape(n,n); rn=(np.sin(id_*12.98)*43758.5)%1; dm=ss(.03,.30,e); H=dm*2.2+f*.8; C=np.array([.36,.345,.32])*(.72+.5*rn+.35*f+.4*m)[...,None]*dm[...,None]+np.array([.20,.165,.12])*(1+f)[...,None]*(1-dm[...,None]); save('cobble',C,nm(gaussian_filter(H,1.5,mode='wrap'),1.6),.62+.25*(1-dm))
    for s,o in(('ground037_alb_ht','grass_c'),('ground037_nrm_rgh','grass_n')):
        im=cv2.imread('/tmp/src/t3d/project/demo/assets/textures/'+s+'.png',cv2.IMREAD_UNCHANGED); 
        if o[-1]=='c': cv2.imwrite(OUT+o+'.webp',im[...,:3],[cv2.IMWRITE_WEBP_QUALITY,84])
        else: cv2.imwrite(OUT+o+'.webp',np.dstack([im[...,3] if im.shape[2]>3 else im[...,0]*0+220,im[...,1],im[...,2]]),[cv2.IMWRITE_WEBP_QUALITY,84])
    D='/tmp/src/ez/package/src/app/public/'; d=cv2.imread(D+'dirt_color.jpg'); dn=cv2.imread(D+'dirt_normal.jpg'); print('dirt',d.shape); d=cv2.resize(d,(1024,1024),interpolation=cv2.INTER_AREA); dn=cv2.resize(dn,(1024,1024),interpolation=cv2.INTER_AREA); cv2.imwrite(OUT+'dirt_c.webp',d,[cv2.IMWRITE_WEBP_QUALITY,84]); dn[...,0]=200; cv2.imwrite(OUT+'dirt_n.webp',dn,[cv2.IMWRITE_WEBP_QUALITY,84])
def crops():
    """庄稼卡片: 黑麦 | 小麦 | 草 | 杂草"""
    S=2; W,H=512*S,512*S; out=[]; rng=np.random.default_rng(9)
    for k in range(4):
        rgb=np.zeros((H,W,3),np.float32); al=np.zeros((H,W),np.float32); N=[70,75,130,70][k]
        for i in range(N):
            t=i/N; x0=W*(.06+.88*rng.random()); h=H*({0:.80,1:.80,2:.50,3:.45}[k]+.18*rng.random())*(1 if k<2 else rng.uniform(.5,1.6)*.8); b=rng.normal(0,{0:.07,1:.05,2:.20,3:.25}[k])*W; s=np.linspace(0,1,14); px=x0+b*s**2; py=H-1-h*s*(1-.06*np.abs(b)/W); dk=.45+.55*t; base=np.array({0:(.62,.56,.31),1:(.50,.53,.25),2:(.30,.40,.14),3:(.27,.36,.14)}[k])*rng.uniform(.8,1.2)*dk; w0={0:3.2,1:3.4,2:6,3:7}[k]*S*.8
            for j in range(13):
                w=max(1,w0*(1-(s[j] if k>1 else .45*s[j]))); c=base*(.45+.65*s[j]); p=(int(px[j]),int(py[j])),(int(px[j+1]),int(py[j+1])); cv2.line(rgb,*p,c.tolist(),int(round(w)),cv2.LINE_8); cv2.line(al,*p,1.,int(round(w)),cv2.LINE_8)
            if k<2:
                a=math.atan2(py[-1]-py[-2],px[-1]-px[-2]); L=(46 if k==0 else 34)*S; dr=(.6 if k==0 else .15)*np.sign(b); ec=np.array((.74,.66,.40) if k==0 else (.68,.62,.34))*dk*rng.uniform(.85,1.15)
                for q in range(9): 
                    qx=px[-1]+L*q/8*math.cos(a+dr*q/8); qy=py[-1]+L*q/8*math.sin(a+dr*q/8); cv2.circle(rgb,(int(qx),int(qy)),int((3.4 if q%2 else 2.6)*S*.9),(ec*(1.1 if q%2 else .85)).tolist(),-1); cv2.circle(al,(int(qx),int(qy)),int(3*S*.9),1.,-1)
                    if k==0 and q%2==0: 
                        for sg in(1,-1): e=(int(qx+26*S*math.cos(a+sg*.35)),int(qy+26*S*math.sin(a+sg*.35))); cv2.line(rgb,(int(qx),int(qy)),e,(ec*.95).tolist(),1,cv2.LINE_8); cv2.line(al,(int(qx),int(qy)),e,1.,1,cv2.LINE_8)
                if rng.random()<.5: j=rng.integers(4,9); sg=rng.choice([-1,1]); e=np.array([[px[j],py[j]],[px[j]+sg*30*S,py[j]-26*S],[px[j]+sg*58*S,py[j]-4*S]]); cv2.polylines(rgb,[e.astype(np.int32)],False,(base*np.array([.8,1.05,.8])).tolist(),int(2.4*S)); cv2.polylines(al,[e.astype(np.int32)],False,1.,int(2.4*S))
        _,(iy,ix)=distance_transform_edt(al<.5,return_indices=True); rgb=rgb[iy,ix]; rgb=cv2.resize(rgb,(512,512),interpolation=cv2.INTER_AREA); al=cv2.resize(al,(512,512),interpolation=cv2.INTER_AREA); out.append(np.dstack([rgb[...,::-1],al]))
    a=np.hstack(out); cv2.imwrite(OUT+'crops.webp',(np.clip(a,0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]); w=a[...,3:]; cv2.imwrite('/tmp/r/crops.png',((np.array([.35,.3,.25])*(1-w)+a[...,:3]*w)*255).astype(np.uint8))
class Geo:
    def __init__(s): s.m={k:[] for k in('wall','roof','wood')}
    def quad(s,m,p,uv,c=1.): s.m[m].append((np.array(p,float),np.array(uv,float),c))
G=Geo()
def house(cx,cz,L,W,eave,ridge,rot=0,y0=None,win=0,doors=(),hip=False,chim=(),half=None,base=1.5):
    """L 沿局部 x (屋脊方向), W 沿局部 z"""
    c,s=math.cos(rot),math.sin(rot); 
    if y0 is None: y0=float(height(np.array([cx]),np.array([cz]))[0])
    T=lambda x,y,z:(cx+c*x+s*z,y0+y,cz-s*x+c*z); a,b=L/2,W/2; o=.45
    for (p,q) in (((-a,b),(a,b)),((a,-b),(-a,-b)),((a,b),(a,-b)),((-a,-b),(-a,b))):
        l=math.hypot(q[0]-p[0],q[1]-p[1]); n=max(1,int(l/3)); 
        for i in range(n):
            f0,f1=i/n,(i+1)/n; P=lambda f,y:T(p[0]+(q[0]-p[0])*f,y,p[1]+(q[1]-p[1])*f); u0,u1=(f0*l+cx)/6,(f1*l+cx)/6
            for (ya,yb) in((-base,.7),(.7,eave)): G.quad('wall',[P(f0,ya),P(f1,ya),P(f1,yb),P(f0,yb)],[(u0,-ya/6),(u1,-ya/6),(u1,-yb/6),(u0,-yb/6)],'plinth' if yb<1 else 1.)
    if not hip:
        for sx in(1,-1): x=sx*a; g=[T(x,eave,sx*b),T(x,eave,-sx*b),T(x,ridge,0)]; G.quad('wall',[g[0],g[1],g[2],g[2]],[(0,-eave/6),(W/6,-eave/6),(W/12,-ridge/6),(W/12,-ridge/6)])
    sl=math.hypot(b,ridge-eave); dy=o*(ridge-eave)/b; n=max(1,int(L/4)); hx_=min(a*.9,b*.9) if hip else 0
    for sg in(1,-1):
        for i in range(n):
            f0,f1=i/n,(i+1)/n; e0,e1=-a-o+(2*a+2*o)*f0,-a-o+(2*a+2*o)*f1; r0,r1=[-(a+o-hx_)+(2*(a+o-hx_))*f for f in(f0,f1)]; p=[T(e0*sg,eave-dy,sg*(b+o)),T(e1*sg,eave-dy,sg*(b+o)),T(r1*sg,ridge,0),T(r0*sg,ridge,0)]; G.quad('roof',p,[(e0/5,(sl+o)/5),(e1/5,(sl+o)/5),(r1/5,0),(r0/5,0)]); G.quad('wood',[p[3],p[2],p[1],p[0]],[(0,0),(.4,0),(.4,.4),(0,.4)],.5)
        if hip: p=[T(sg*(a+o),eave-dy,sg*(b+o)),T(sg*(a+o),eave-dy,-sg*(b+o)),T(sg*(a+o-hx_),ridge,0)]; G.quad('roof',[p[0],p[1],p[2],p[2]],[(0,(sl+o)/5),(W/5,(sl+o)/5),(W/10,0),(W/10,0)])
    # 屋脊瓦
    if not hip: V,F=tubeg([T(-a-o,ridge+.02,0),T(a+o,ridge+.02,0)],.16,6); [G.quad('roof',[V[i] for i in f] if len(f)==4 else [V[f[0]],V[f[1]],V[f[2]],V[f[2]]],[(0,0),(.2,0),(.2,.1),(0,.1)]) for f in F if len(f)==4]
    def decal(side,u,y,w,h,uv,off=.05):
        z=side*(b+off) if side in(1,-1) else None; sg=side
        if z is not None: p=[T(u-sg*w/2,y,z),T(u+sg*w/2,y,z),T(u+sg*w/2,y+h,z),T(u-sg*w/2,y+h,z)]
        else: sg=1 if side=='e' else -1; x=sg*(a+off); p=[T(x,y,u+sg*w/2),T(x,y,u-sg*w/2),T(x,y+h,u-sg*w/2),T(x,y+h,u+sg*w/2)]
        x0,y0_,x1,y1=uv; G.quad('wood',p,[(x0,y1),(x1,y1),(x1,y0_),(x0,y0_)])
    WN=(.505,.005,.745,.345); SH=(.755,.01,.995,.34); DR=(.505,.355,.995,.995)
    if win:
        for sd in(1,-1):
            for i in range(win):
                u=-a+L*(i+.5)/win
                if any(d[0]==sd and abs(d[1]-u)<d[2]/2+1.2 for d in doors): continue
                for y in((1.1,) if eave<4.6 else (1.1,3.6)): decal(sd,u,y,1.05,1.5,WN); decal(sd,u-.85,y,.55,1.5,SH,.07); decal(sd,u+.85,y,.55,1.5,SH,.07)
    for d in doors: decal(d[0],d[1],0,d[2],d[3],DR)
    for x in chim: 
        for f in box((0,0,0),(.55,1.3,.45))[1]: V=box((0,0,0),(.55,1.3,.45))[0]; G.quad('wall',[T(x+V[i][0],ridge+.35+V[i][1],V[i][2]) for i in f],[(0,0),(.18,0),(.18,.43),(0,.43)],.75)
def wall(pts,h=2.4,t=.45):
    for p,q in zip(pts[:-1],pts[1:]):
        p,q=np.array(p,float),np.array(q,float); l=np.linalg.norm(q-p); n=max(1,int(l/4)); d=(q-p)/l; nn=np.array([-d[1],d[0]])*t/2
        for i in range(n):
            a,b=p+(q-p)*i/n,p+(q-p)*(i+1)/n; ya=float(height(np.array([a[0]]),np.array([a[1]]))[0]); yb=float(height(np.array([b[0]]),np.array([b[1]]))[0]); u0,u1=l*i/n/6,l*(i+1)/n/6
            for sg in(1,-1):
                A,B=(a+nn*sg,b+nn*sg); P=[(A[0],ya-1,A[1]),(B[0],yb-1,B[1]),(B[0],yb+h,B[1]),(A[0],ya+h,A[1])]; P=P if sg>0 else P[::-1]; uv=[(u0,1/6),(u1,1/6),(u1,-h/6),(u0,-h/6)]; G.quad('wall',P,uv if sg>0 else uv[::-1])
            A,B,C_,D_=a+nn*1.6,b+nn*1.6,b-nn*1.6,a-nn*1.6; G.quad('roof',[(A[0],ya+h-.02,A[1]),(B[0],yb+h-.02,B[1]),(b[0],yb+h+.28,b[1]),(a[0],ya+h+.28,a[1])],[(u0,.1),(u1,.1),(u1,0),(u0,0)]); G.quad('roof',[(C_[0],yb+h-.02,C_[1]),(D_[0],ya+h-.02,D_[1]),(a[0],ya+h+.28,a[1]),(b[0],yb+h+.28,b[1])],[(u0,.1),(u1,.1),(u1,0),(u0,0)])
def farm():
    house(-24,-35,30,9.5,5.6,11,0,win=7,doors=((1,-1.5,1.4,2.3),(-1,6,1.3,2.2)),chim=(-10,2,11)); house(-47,-6,36,8.5,4.0,8.6,math.pi/2,win=0,doors=((1,-10,2.6,2.8),(1,0,1.3,2.2),(1,9,2.6,2.8),(-1,4,1.3,2.2))); house(-22,23,34,11,5.2,12.2,0,doors=((-1,-6,4,4.4),(1,-6,3.6,4.2),('w',0,3.4,4.0)))
    house(4.5,-10,5.4,5.4,7.6,10.6,0,hip=True,doors=((-1,0,1,2),)); house(3.5,7,16,5,3,5.8,math.pi/2,doors=((-1,2,1.2,2),(-1,-3,1.2,2)))
    wall([(-8.5,-31),(6,-31),(6,-13)]); wall([(6,-7),(6,-1)]); wall([(6,15),(6,19),(-5,19)]); wall([(-47,12),(-47,24),(-39,24)]); wall([(-47,-24),(-47,-32),(-39,-32)]); wall([(-9,-40),(4,-46),(4,-82),(-48,-82),(-48,-40)],1.5)
    # 大门
    y=float(height(np.array([6.]),np.array([-4.]))[0]); 
    # 南北村舍
    r=np.random.default_rng(4)
    for (x,z,l,w,e,rg,ro,wi) in ((160,1075,20,9,4.4,9,.1,5),(182,1050,14,7,3.4,7.2,1.6,0),(-20,-830,34,10,5,11,.05,6),(-52,-855,30,9,4,9,1.6,0),(8,-870,26,9,4.4,9.6,.0,0),(1240,-40,26,9,4.4,9.6,.3,5),(1265,-70,22,8,3.6,8,1.8,0),(1520,150,24,9,4,9,.9,4),(1660,60,20,8,4,8,.2,4),(-1080,330,34,11,6,13,.4,6),(-1105,300,30,9,4,10,1.9,0),(-1050,295,26,9,4,10,.4,0)): house(x,z,l,w,e,rg,ro,win=wi,base=4,chim=(-l/3,l/3) if wi else ())
    for i in range(26): x,z=r.normal(-60,150),r.normal(-1240,110); house(x,z,r.uniform(9,16),7,3.6,7.6,r.uniform(0,3),win=3,base=4,chim=(3,))
    for i in range(22): x,z=r.normal(1500,130),r.normal(1750,110); house(x,z,r.uniform(9,16),7,3.6,7.6,r.uniform(0,3),win=3,base=4,chim=(3,))
    for (x,z) in((1500,1740),(-70,-1290)): house(x,z,9,9,16,30,0,hip=True,base=4); house(x-14,z,22,11,8,15,0,base=4)
    out={}; V=[];F=[]
    for k in G.m:
        for p,uv,c in G.m[k]: F.append([len(V)+i for i in range(4 if not np.allclose(p[2],p[3]) else 3)]); V+=list(p[:len(F[-1])])
    Vn=np.array(V); T=BVHTree.FromPolygons([v.tolist() for v in V],F); n=20; u=(np.arange(n)+.5)/n; ph=np.arange(n)*2.39996; rr=np.sqrt(u); D=np.stack([rr*np.cos(ph),rr*np.sin(ph),np.sqrt(1-u)],1); blob=b''; meta={}; tot=0
    for k in G.m:
        P=[];N=[];U=[];C=[]
        for p,uv,c in G.m[k]:
            t=[(0,1,2)] if np.allclose(p[2],p[3]) else [(0,1,2),(0,2,3)]; nn=np.cross(p[1]-p[0],p[2]-p[0]); nn/=max(np.linalg.norm(nn),1e-9); far=abs(p[0][0])>200 or abs(p[0][2])>200; cl=[]
            for i in range(4):
                if far: a=1.
                else:
                    tn=np.cross(nn,[.3,.8,.5]); tn/=np.linalg.norm(tn); bn=np.cross(nn,tn); q=p[i]*.94+p.mean(0)*.06+nn*.06; h=0
                    for d in D: w=tn*d[0]+bn*d[1]+nn*d[2]; r_=T.ray_cast(Vector(q),Vector(w),7.); h+=(1-r_[3]/7.*.8) if r_[0] is not None else 0; h+=(.55 if w[1]<0 and k!='roof' else 0)
                    a=1-min(.8,h/n)
                cc=np.array([.16,.15,.14])*1.0 if c=='plinth' else np.ones(3)*c; cl.append(cc*a)
            for tr in t:
                for i in tr: P.append(p[i]);N.append(nn);U.append(uv[i]);C.append(cl[i])
        P=np.array(P,'<f4'); m=dict(verts=len(P)); tot+=len(P)//3
        for nm_,a in(('V',P),('N',np.c_[np.round(np.array(N)*127),np.zeros(len(P))].astype('i1')),('U',np.array(U,'<f4')),('C',np.c_[np.clip(np.array(C),0,1)*255,np.full(len(P),255)].astype('u1'))): m[nm_]=[len(blob),int(a.size)]; blob+=a.tobytes()
        meta[k]=m
    open(OUT+'build.bin','wb').write(blob); json.dump(meta,open(OUT+'build.json','w'),separators=(',',':')); print('build tris',tot,len(blob))
def props():
    r=np.random.default_rng(12); T=[] # type,x,z,scale,rot : 0 oak 1 oak2 2 ash 3 aspen 4 bush 5 hedge
    def add(t,x,z,s,a=None): T.append((t,x,z,s,r.uniform(0,6.28) if a is None else (a+(np.pi if r.random()<.5 else 0))%6.2832))
    rd=lambda z:np.interp(z,ROAD_[:,1],ROAD_[:,0]); oh=lambda x:np.interp(x,OH_[:,0],OH_[:,1])
    add(1,rd(-236)-11,-236,1.0) # 惠灵顿的榆树
    for z in np.arange(-1150,-290,15):
        for sg in(1,-1):
            if r.random()<.8: add(3 if r.random()<.7 else 2,rd(z)+sg*(7.8+r.normal(0,.3)),z+r.normal(0,1.5),r.uniform(.75,1.1))
    for z in np.arange(150,1050,16):
        for sg in(1,-1):
            if r.random()<.55: add(3 if r.random()<.7 else 2,rd(z)+sg*(7.8+r.normal(0,.3)),z+r.normal(0,1.5),r.uniform(.7,1.05))
    for x in np.arange(-52,8,9.5):
        for z in np.arange(42,112,9.5):
            if r.random()<.86: add(r.choice([0,2]),x+r.normal(0,.7),z+r.normal(0,.7),r.uniform(.30,.42))
    for (x,z,t,s) in((-55,-46,0,.7),(12,-52,2,.6),(-58,30,0,.75),(-30,-60,2,.35),(-14,-66,0,.33),(82,-80,0,.5),(48,-86,5,1.),(74,-52,4,1.)): add(t,x,z,s)
    # 奥安路树篱
    # 每侧连续成篱，隔一段留豁口（炮位和通道）
    for a,b,p in((36,455,.90),(-250,-20,.45)):
        for sg in(1,-1):
            x=a; on=r.random()<p; left=r.uniform(14,34) if on else r.uniform(4,9)
            while x<b:
                if on: d=np.arctan2(-(oh(x+1)-oh(x-1)),2.); add(5,x+r.normal(0,.12),oh(x)+sg*(6.6+r.normal(0,.14)),r.uniform(.86,1.10),d)
                step=2.05; x+=step; left-=step
                if left<0: on=(not on) if on or r.random()<p+.1 else False; left=r.uniform(16,40) if on else r.uniform(3,7)
                if on and r.random()<.045: add(4,x,oh(x)+sg*(6.9+r.normal(0,.3)),r.uniform(.8,1.15))
    for z in np.arange(36,114,2.05): add(5,-57+r.normal(0,.12),z,r.uniform(.8,1.),np.pi/2)
    for x in np.arange(-56,12,2.05): add(5,x,115+r.normal(0,.12),r.uniform(.8,1.),0.)
    for i in range(70): x,z=r.uniform(-690,690),r.uniform(-690,690); (abs(x)>330 or abs(z)>420) and add(r.choice([0,1,2]),x,z,r.uniform(.6,1.))
    # 远处树林: 替身
    g=np.load(SC+'world.npz')['wd']; n=len(g); k=0
    while k<5200:
        x=r.normal(0,2600); z=r.normal(-600,2300); 
        if abs(x)>5900 or abs(z)>5900 or max(abs(x),abs(z))<700: continue
        if g[int((z+6000)/12000*n),int((x+6000)/12000*n)]>.5: add(r.choice([0,1,2,2]),x,z,r.uniform(.8,1.25)); k+=1
    for i in range(1500):
        x,z=r.uniform(-4500,4500),r.uniform(-3800,4500)
        if max(abs(x),abs(z))>700: 
            for j in range(r.integers(1,5)): add(r.choice([0,1,2,3]),x+j*r.uniform(8,14),z+r.normal(0,3),r.uniform(.6,1.1))
    A=np.array(T); y=height(A[:,1],A[:,2]); B=np.c_[A[:,0],A[:,1],y,A[:,2],A[:,3],A[:,4]].astype('<f4'); open(OUT+'props.bin','wb').write(B.tobytes()); print('props',len(B),np.bincount(A[:,0].astype(int)))
if __name__=='__main__':
    for f in sys.argv[1:]: t=time.time(); globals()[f](); print(f,round(time.time()-t,1))
