"""战象、战车、挽马 -> 部件包 cache/pc_<名>.npz（四级网格 + 颜色/法线/粗糙度图），交给 combine.py 拼成兵种。
用法: beast.py as|af|qn|zo|pe|se|ga|h_<配色> ..."""
import sys,os; sys.path.insert(0,'/home/user/total-war/assets-src')
from export import *; import eleph as EL
from scipy.spatial import cKDTree
SS=2048; CA='/home/user/total-war/assets-src/cache/'
def vol(V,F): return sum(np.dot(V[f[0]],np.cross(V[f[i]],V[f[i+1]])) for f in F for i in range(1,len(f)-1))
def ori(V,F): return F if vol(V-V.mean(0),F)>0 else [list(f)[::-1] for f in F]
class PT(Part):
    def __init__(s,name,V,F,UV,W,mat='',sharp=55): super().__init__(name,V,F,UV,W,'b'); s.mat=mat; s.sharp=sharp
hx3=lambda c:hx(c)[None,None,:]
def fin(C,H,Rg,Mt,ok,k=.5):
    _,(iy,ix)=distance_transform_edt(~ok,return_indices=True); C,H,Rg,Mt=C[iy,ix],H[iy,ix],Rg[iy,ix],Mt[iy,ix]; H=gaussian_filter(H,.8); gy,gx=np.gradient(H); n=np.stack([-gx*k,gy*k,np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); return np.clip(C,0,1),n,np.clip(Rg,.05,1),Mt
def cells(X,Y,s,seed=0,j=.42):
    """裂纹网：到细胞边界的距离（0 在缝上）"""
    gx,gy=X/s,Y/s; ix,iy=np.floor(gx),np.floor(gy); d1=np.full(X.shape,9.); d2=d1.copy(); h=lambda a,b,q:(lambda t:t-np.floor(t))(np.sin(a*127.1+b*311.7+q+seed)*43758.5453)
    for a in(-1,0,1):
        for b in(-1,0,1): cx,cy=ix+a,iy+b; d=np.hypot(gx-cx-.5-(h(cx,cy,0)-.5)*2*j,gy-cy-.5-(h(cx,cy,7.7)-.5)*2*j); d2=np.where(d<d1,d1,np.minimum(d2,d)); d1=np.minimum(d1,d)
    return d2-d1
# ==================== 象 ====================
RB=dict(ear=(0,.5,.20,.5),tusk=(.20,.5,.06,.5),tail=(.26,.5,.05,.5),cloth=(.31,.5,.25,.5),front=(.56,.5,.11,.22),crest=(.56,.72,.11,.28),wall=(.67,.5,.18,.20),inn=(.67,.70,.18,.16),deck=(.67,.86,.18,.14),post=(.85,.5,.04,.5),shield=(.89,.5,.11,.20),rope=(.89,.70,.11,.12),bell=(.89,.82,.11,.18))
def rct(n,q,p=.02): x,y,w,h=RB[n]; return np.c_[x+w*(p+(1-2*p)*q[:,0]),y+h*(p+(1-2*p)*q[:,1])]
def euv(V):
    z=V[:,2]; ax=np.abs(V[:,0]); u=z+.55*np.tanh(z/.9)*(-1)*ax*-1*np.where(z>0,-1,-1)*-1; y=V[:,1]-.30*ax*np.clip((V[:,1]-2.0)/.6,0,1); return np.c_[np.clip((u+2.15)/5.0,.002,.998),.497*(1-np.clip((y+.02)/3.30,0,1))]
def surf(E,o,d,r1=1.4):
    t=np.linspace(0,r1,220)[:,None]; f=E.field(np.asarray(o)+t*np.asarray(d))[0]; i=np.where((f[:-1]<0)&(f[1:]>=0))[0]; i=i[0] if len(i) else 0; a=t[i,0]+(t[1,0])*(-f[i])/(f[i+1]-f[i]+1e-9); return a
def ringp(E,c,z,off=.03,n=44,lo=-math.pi,hi=math.pi,tilt=0.):
    P=[]
    for a in np.linspace(lo,hi,n,endpoint=not(hi-lo>6.2)): d=np.array([math.sin(a),math.cos(a),0]); r=surf(E,(c[0],c[1],z),d); P.append(np.array([c[0],c[1],z])+d*(r+off))
    return np.array(P)
def tubeW(name,pts,r,mat,E,T,rc,k=6,cl=False,reg=None):
    if cl: pts=np.r_[pts,pts[:1]]
    V,F=tubeg(pts,r,k,not cl); F=[f[::-1] for f in F]; F=ori(V,F) if not cl else F; n=len(pts); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; u/=u[-1]; q=np.c_[np.tile((np.arange(k)+.5)/k,n),np.repeat(u,k)]; uv=rct(rc,q); return PT(name,V,F,[uv[f] for f in F],T(V),mat)
def ele_parts(af):
    E=EL.Ele(af); f=CA+f'ele{af}.npz'
    if not os.path.exists(f) or os.path.getmtime(f)<os.path.getmtime(EL.__file__): V,F=E.mesh(.026); W=E.weights(V); np.savez(f,V=V,F=F,W=W)
    z=np.load(f); V,W=z['V'],z['W']; F=[q[::-1] for q in z['F'].tolist()]; nb=EL.EN+1; W=np.c_[W,np.zeros(len(W))]; tree=cKDTree(V); near=lambda Q:W[tree.query(Q)[1]]; hb=np.zeros(nb); hb[EL.EI['head']]=1; fix=lambda b:(lambda Q:np.tile(np.eye(nb)[b],(len(Q),1)))
    uv=euv(V); P=[PT('eleph',V,F,[uv[f] for f in F],W,'skin',80)]; N=normals(V,F); X,Y,Z=np.abs(V[:,0]),V[:,1],V[:,2]
    for q in 'LR': v,f_,u,w=E.ear(q); u2=rct('ear',u); P.append(PT('ear',v,f_,[u2[a] for a in f_],np.c_[w,np.zeros(len(w))],'skin',80))
    for q in 'LR': v,f_,w=E.tusk(q); f_=ori(v,f_); n=len(v)//8; u2=rct('tusk',np.c_[np.tile(np.arange(8)/8,n),np.repeat(np.arange(n)/(n-1),8)]); P.append(PT('tusk',v,f_,[u2[a] for a in f_],np.c_[w,np.zeros(len(w))],'ivory',80))
    v,f_,w=E.tail(); f_=ori(v,f_); u2=rct('tail',np.c_[np.tile(np.arange(7)/7,7),np.repeat(np.arange(7)/6,7)]); P.append(PT('tail',v,f_,[u2[a] for a in f_],np.c_[w,np.zeros(len(w))],'skin',80))
    for sx in(1,-1): # 眼珠
        c=E.eye*[sx,1,1]+[.012*sx,0,.004]; v=[];n=8; v=[c+.034*np.array([math.sin(a)*math.cos(b),math.sin(b),math.cos(a)*math.cos(b)]) for b in np.linspace(-1.4,1.4,6) for a in np.arange(n)*2*math.pi/n]; f_=[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(5) for j in range(n)]; v=np.array(v); f_=ori(v,f_); u2=rct('bell',np.tile([[.9,.05]],(len(v),1))); P.append(PT('eye',v,f_,[u2[a]+np.array([[0,0],[.002,0],[.002,.002],[0,.002]]) for a in f_],fix(EL.EI['head'])(v),'eye',80))
    def shellp(nm,g,off,mat,rc,ax,hm=.03):
        v,f_,_,w=clipf(V+N*off,F,[np.zeros((len(a),2)) for a in F],W,g); v,f_,w=hem(v,f_,w,hm); A=v[:,ax].copy(); 
        if ax==[2,1]: A[:,1]-=.55*np.abs(v[:,0]); 
        lo,hi=A.min(0),A.max(0); q=(A-lo)/(hi-lo); q[:,1]=1-q[:,1]; u=rct(rc,q); P.append(PT(nm,v,f_,[u[a] for a in f_],w,mat,75))
    bod=np.maximum(-(1.45-.35-Z),0)
    if af: shellp('cloth',np.max([-.72-Z+.05*np.sin(Y*13),Z-.46-.05*np.sin(Y*11),1.86+.05*np.sin(Z*14)-Y],axis=0),.030,'cloth','cloth',[2,1])
    else: shellp('cloth',np.max([-1.08-Z,Z-.68,1.62+.0*Z-Y],axis=0),.030,'cloth','cloth',[2,1]); shellp('front',np.max([X-.25+.10*np.clip((2.45-Y)/.3,0,1),2.24-Y,Y-2.90+.6*np.clip(.10-X,0,.1),1.62-Z,.12-N[:,2]],axis=0),.030,'bronze','front',[0,1],.02)
    # 肚带、胸带、尾绊
    for zc in((-.18,) if af else (-.36,.30)): P.append(tubeW('rope',ringp(E,(0,1.95),zc,.046),.026,'rope',E,near,'rope',6,True))
    if not af:
        bp=np.array([(x*sx,y,z_) for sx in(1,) for x,y,z_ in((.74,2.35,.28),(.66,2.10,.75),(.46,1.86,1.10),(.20,1.72,1.28),(0,1.68,1.32))]); bp=np.r_[bp,(bp[:-1]*[-1,1,1])[::-1]]; q=np.array([a-(lambda n_,d_:n_*d_)(N[tree.query(a)[1]],0)*0 for a in bp]); q=np.array([V[tree.query(a)[1]]+N[tree.query(a)[1]]*.036 for a in bp]); P.append(tubeW('rope',q,.022,'rope',E,near,'rope'))
        cr=np.array([(.60,2.30,-1.02),(.44,2.12,-1.36),(.12,2.02,-1.52)]); cr=np.r_[cr,(cr*[-1,1,1])[::-1]]; q=np.array([V[tree.query(a)[1]]+N[tree.query(a)[1]]*.036 for a in cr]); P.append(tubeW('rope',q,.022,'rope',E,near,'rope'))
        nr=ringp(E,(0,2.30),1.16,.04,36); P.append(tubeW('rope',nr,.020,'rope',E,near,'rope',6,True)); lo=nr[np.argmin(nr[:,1])]; pr=[(0,.0),(.03,-.01),(.055,-.05),(.065,-.12),(.085,-.19),(.0,-.185)]; k=12; v=np.array([lo+[r*math.cos(a),y-.02,r*math.sin(a)] for r,y in pr for a in np.arange(k)*2*math.pi/k]); f_=[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(5) for j in range(k)]; f_=ori(v,f_); u2=rct('bell',np.c_[np.tile(np.arange(k)/k*.8,6),np.repeat(np.arange(6)/5,k)*.9+.08]); P.append(PT('bell',v,f_,[u2[a] for a in f_],fix(EL.EI['neck'])(v),'bronze',60))
        hd=EL.EI['head'] # 冠饰：三束羽
        for j,(x,zz,h_,ln) in enumerate(((0,1.84,.52,-.30),(.13,1.80,.40,-.24),(-.13,1.80,.40,-.24))):
            b=np.array([x*.8,3.02 if not j else 3.10,zz]); pts=[b+[x*.4*t,h_*math.sin(t*1.5)**.8,ln*t*t*1.4+.05*math.sin(t*3)] for t in np.linspace(0,1,7)]; v,f_=tubeg(pts,[(.018,.018),(.05,.03),(.085,.045),(.105,.055),(.10,.05),(.07,.035),(.01,.01)],8); f_=ori(v,f_); u2=rct('crest',np.c_[np.tile(np.arange(8)/8,7),np.repeat(1-np.arange(7)/6,8)]); P.append(PT('crest',v,f_,[u2[a] for a in f_],fix(hd)(v),'plume',80))
        P+=tower(nb-1,nb)
    return E,P
TW=dict(y=2.99,z=-.20,hx=.60,hz=.68,h=1.02)
def bx(name,c,h,R,rc,W,mat,sc=1.,q0=None):
    V,F=box(c,h,R); F=ori(V,F); UV=[]
    for f in F:
        p=(V[f]-np.array(c))@R; n=np.abs(np.cross(p[1]-p[0],p[2]-p[0])); a=int(np.argmax(n)); ij=[i for i in range(3) if i!=a]; ij=ij[::-1] if ij==[1,2] else ij; e=np.array([h[i] for i in ij]); q=(p[:,ij]/e+1)/2; q[:,1]=1-q[:,1]; q=q*sc if q0 is None else np.array(q0)[:2]+q*np.array(q0)[2:]; UV.append(rct(rc,q))
    return PT(name,V,F,UV,W(V),mat,40)
def tower(b,nb):
    I=np.eye(3); W=lambda V:np.tile(np.eye(nb)[b],(len(V),1)); P=[]; y,z,hx_,hz,h=TW['y'],TW['z'],TW['hx'],TW['hz'],TW['h']; t=.022
    P.append(bx('deck',(0,y-.03,z),(hx_,.03,hz),I,'deck',W,'plank'))
    for sx in(1,-1): P.append(bx('beam',(sx*(hx_-.06),y-.12,z),(.045,.065,hz+.10),I,'post',W,'wood'))
    for s in(1,-1): P.append(bx('beam',(0,y-.075,z+s*(hz-.12)),(hx_+.05,.03,.045),I,'post',W,'wood'))
    for sx in(1,-1): P.append(bx('wall',(sx*(hx_-t),y+h/2,z),(t,h/2,hz),I,'wall',W,'wall'))
    for s in(1,-1): P.append(bx('wall',(0,y+h/2,z+s*(hz-t)),(hx_-2*t,h/2,t),I,'wall',W,'wall'))
    for sx in(1,-1):
        for s in(1,-1): P.append(bx('post',(sx*hx_,y+h/2-.05,z+s*hz),(.040,h/2+.12,.040),I,'post',W,'wood'))
    for sx in(1,-1): # 雉堞
        for q in(-.44,0,.44): P.append(bx('merl',(sx*(hx_-t),y+h+.07,z+q),(t+.004,.075,.125),I,'wall',W,'wall',q0=(.05,.02,.2,.13)))
    for s in(1,-1):
        for q in(-.20,.20): P.append(bx('merl',(q,y+h+.07,z+s*(hz-t)),(.115,.075,t+.004),I,'wall',W,'wall',q0=(.05,.02,.2,.13)))
    for sx in(1,-1): # 挂在塔侧的圆盾
        n=20; c=np.array([sx*(hx_+.012),y+.52,z+.02]); pr=[(0,.085),(.12,.08),(.24,.055),(.30,.020),(.335,.018),(.335,.0)]; v=np.array([c+[sx*o,r*math.cos(a),r*math.sin(a)] for r,o in pr for a in np.arange(n)*2*math.pi/n]); f_=[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(5) for j in range(n)]; f_=f_ if (np.cross(v[f_[25][1]]-v[f_[25][0]],v[f_[25][2]]-v[f_[25][0]])[0]*sx>0) else [a[::-1] for a in f_]; u2=rct('shield',np.array([[.5+.5*r/.335*math.cos(a),.5+.5*r/.335*math.sin(a)] for r,o in pr for a in np.arange(n)*2*math.pi/n])); P.append(PT('shield',v,f_,[u2[a] for a in f_],W(v),'shield',60))
    return P
def paint_ele(P_,af,S=SS):
    E,parts=P_; P,N,ID=raster(parts,S); x,y,z=np.abs(P[...,0]),P[...,1],P[...,2]; yy,xx=np.mgrid[0:S,0:S]/S; mt=np.array([p.mat for p in parts]+['']); M=mt[ID]; nm=np.array([p.name for p in parts]+[''])[ID]; f1=fbm(z*60+7,y*60,3,s=3)-.5; f2=fbm(z*9,y*9,4,s=4)-.5; f3=fbm(z*2.4,y*2.4,4,s=6)-.5; fu=fbm(xx*220,yy*220,3,s=8)-.5; fv=fbm(xx*40,yy*40,4,s=9)-.5
    C=np.zeros((S,S,3)); C[:]=.2; Rg=np.full((S,S),.8); Mt=np.zeros((S,S)); H=np.zeros((S,S)); mix=lambda m,c:np.where(m[...,None],c,C); L=lambda c,v:hx3(c)*v[...,None]
    sk=M=='skin'; ear=nm=='ear'; tl=nm=='tail'
    # 皮：两级裂纹网 + 鼻子环纹 + 腿膝褶
    W=f2*.10; X_=np.where(ear,xx*3.,z+W+.35*x); Y_=np.where(ear,yy*3.,y+f3*.06+.35*x*(y>2.4)); c1=cells(X_,Y_*.8,.062,1); c2=cells(X_*1.0,Y_,.024,3); tr=ss(1.90,2.02,z)*ss(2.45,2.2,y)*(~ear); lg=ss(1.35,1.0,y)*(z<1.6)*(~ear)
    s_=np.where(y<2.3,-y,0); ring=np.abs(((y+.35*(z-2.2)+f2*.03)/.048)%1-.5)*2; kn=np.exp(-((y-.60)/.16)**2)+.9*np.exp(-((y-.16)/.08)**2)+.6*np.exp(-((y-1.2)/.14)**2); rk=np.abs(((y+f2*.05)/.034)%1-.5)*2
    crk=(1-ss(.0,.15,c1))*.62*(1-tr*.8); crf=(1-ss(.0,.22,c2))*.42; fold=(1-ss(0,.45,ring))*tr*1.2+(1-ss(0,.4,rk))*lg*np.clip(kn,0,1)*.9; hs=np.clip(crk*(.45+.75*ss(-.2,.3,f3))+crf+fold,0,1.6)
    base=hx3('#746a5f' if not af else '#7a6a59')*(1+.16*f3+.14*f2+.10*f1)[...,None]; dust=np.clip(ss(1.6,2.8,y)*.55+ss(.7,.1,y)*.65+f3*.7,0,1); base=base*(1-.45*dust[...,None])+hx3('#a08a6e' if af else '#94846c')*(.45*dust)[...,None]
    if not af: # 印度象额头、耳缘、鼻根的粉斑
        sp=ss(.55,.66,fbm(np.where(ear,xx*160,z*26),np.where(ear,yy*160,y*26),3,s=12))*np.clip(np.where(ear,ss(.10,.20,xx)*.9,ss(1.75,2.0,z)*ss(1.5,2.2,y)*.75),0,1); base=base*(1-.55*sp[...,None])+hx3('#c49a84')*(.55*sp)[...,None]
    base=base*(1-.27*np.clip(hs,0,1.2))[...,None]; und=ss(1.35,1.10,y)*ss(.9,.3,np.abs(z))*(~ear); base*=(1-.18*und)[...,None]
    if ear.any(): q=(xx/.20); vn=(1-ss(0,.10,np.abs(((yy*16+4*np.sin(q*3))%1)-.5)*2))*ss(.95,.5,q); base=np.where(ear[...,None],base*(1-.12*vn[...,None])*(1.04-.10*q[...,None]),base)
    base=np.where(tl[...,None],base*np.where(((yy-.5)/.5>.68)[...,None],.25,1.),base)
    for fr,c in((1,E.J['fcL']+[0,0,.02]),(0,E.J['hhL']+[0,0,.07])): # 趾甲
        r=np.hypot(x-c[0],z-c[2]); a=np.arctan2(P[...,0]*np.sign(P[...,0])-c[0],z-c[2]); m=np.zeros_like(x)
        for a0 in(-.75,-.25,.25,.75): m=np.maximum(m,ss(.16,.12,np.abs(a-a0))*ss(.115,.10,y)*ss(.012,.03,y))
        m=m*(r<.30)*(r>.12)*sk*(~ear); base=base*(1-.8*m[...,None])+hx3('#b9a88c')*(.8*m*(1+.3*f1))[...,None]; H+=m*3.
    e=np.exp(-((z-E.eye[2])**2+(y-E.eye[1])**2)/.075**2)*sk*(x>.2)*(~ear); base*=(1-.5*e)[...,None]; tp=np.exp(-((z-1.80-.05*(y-2.5))**2/.03**2+(np.clip(y-2.60,-1,0)+.0)**2/.22**2))*sk*(~ear)*(y<2.62)*(y>2.2); base*=(1-.35*tp)[...,None]
    C=mix(sk,base); Rg=np.where(sk,.86,Rg); H+=sk*(-hs*3.6+f1*1.4+f2*1.2)
    iv=M=='ivory'; t=(yy-.5)/.5; C=mix(iv,L('#d9caa6',1+.10*fv)*(1-.35*ss(.25,.0,t))[...,None]*(1-.18*ss(.8,1,t))[...,None]); Rg=np.where(iv,.35,Rg)
    ey=M=='eye'; C=mix(ey,L('#1a0f08',1+0*fu)); Rg=np.where(ey,.10,Rg)
    r=lambda n:((xx-RB[n][0])/RB[n][2],(yy-RB[n][1])/RB[n][3]); cl=M=='cloth'; u,v=r('cloth'); ec=np.minimum(np.minimum(u,1-u)*1.0,(1-v)*.8)
    if af: c=L('#7a2a20',1+.22*fv+.12*fu); c=np.where(((ec>.05)&(ec<.085))[...,None],L('#c9b27a',1+.2*fu),c); bnd=(np.abs((v*7)%1-.5)<.09)&(ec>.1); c=np.where(bnd[...,None],L('#26304a',1+.2*fu),c); C=mix(cl,c)
    else:
        c=L('#7a2028',1+.34*fv+.16*fu)*(1-.25*ss(.35,.7,fbm(xx*14,yy*14,4,s=31)))[...,None]; bd=(ec>.02)&(ec<.115); c=np.where(bd[...,None],L('#2a2450',1+.2*fu),c); mnd=(np.abs(((u+v)*26)%1-.5)<.17)&(ec>.045)&(ec<.09); c=np.where(mnd[...,None],L('#c9a24a',1+.2*fu),c); c=np.where((((ec>.115)&(ec<.128))|((ec>.012)&(ec<.022)))[...,None],L('#d8b45a',1+.2*fu),c)
        ru,rv=(u*5)%1-.5,(v*6)%1-.5; st=(np.hypot(ru,rv)<.13+.05*np.cos(np.arctan2(rv,ru)*8))&(ec>.15); c=np.where(st[...,None],L('#c9a24a',1+.2*fu),c); C=mix(cl,c)
    Rg=np.where(cl,.94,Rg); H+=cl*(np.sin(xx*1700)*.5+np.sin(yy*1700)*.5+fv*5)
    ro=M=='rope'; u,v=r('rope'); C=mix(ro,L('#6b5436' if af else '#5a3a22',.75+.5*(np.abs(((v*60+u*2)%1)-.5)*2)+.3*fu)); H+=ro*np.abs(((v*60+u*2)%1)-.5)*5
    bz=M=='bronze'; C=mix(bz,L('#b8873f',1+.22*fv+.12*fu)); Mt=np.where(bz,1.,Mt); Rg=np.where(bz,.36+.2*np.clip(fv,0,1),Rg)
    if not af:
        fr=nm=='front'; u,v=r('front'); ed_=np.minimum(np.minimum(u,1-u),np.minimum(v,1-v)); du,dv=u-.5,v-.40; rr=np.hypot(du,dv*1.6); rel=np.where((ed_>.03)&(ed_<.08),1.,0)+np.where(np.abs(rr-.20)<.02,1.,0)+np.where(rr<.10+.05*np.cos(np.arctan2(dv*1.6,du)*8),1.2,0)+np.where((np.abs(du)<.02)&(v>.6),1,0); H+=fr*gaussian_filter(rel*1.0,2)*5; C=np.where((fr&(rel<.5))[...,None],C*.80,C); rv=fr&(ed_>.03)&(ed_<.08)&(np.hypot(((u*14)%1)-.5,((v*18)%1)-.5)<.3); C=np.where(rv[...,None],C*1.2,C)
        pl=M=='plume'; u,v=r('crest'); c=np.where((v<.45)[...,None],L('#efe6d2',1+.2*fu),L('#a8201e',1+.2*fu)); C=mix(pl,c*(.75+.5*np.abs(((u*24+v*10)%1)-.5)*2)[...,None]); H+=pl*np.abs(((u*24+v*10)%1)-.5)*4; Rg=np.where(pl,.9,Rg)
        wl=M=='wall'; u,v=r('wall'); bd=u*7; g_=fbm(xx*900,yy*60,3,s=21)-.5; c=L('#8a6238',1+.30*g_+.20*fv)*(1-.12*((np.floor(bd)*.37)%1))[...,None]; c=np.where(((v>.02)&(v<.17))[...,None],L('#9a2a22',1+.25*g_+.2*fv),c); c=np.where(((v>.86)&(v<.97))[...,None],L('#9a2a22',1+.25*g_+.2*fv),c); zz=np.abs(((u*9)%1)-.5)*2; c=np.where(((v>.19)&(v<.275)&((v-.19)/.085<zz))[...,None],L('#e0d2ac',1+.2*g_),c); gp=np.abs(bd%1-.5)>.47; c=np.where(gp[...,None],c*.35,c); C=mix(wl,c); H+=wl*(g_*3-gp*4)
        st=wl&((np.abs(v-.18)<.012)|(np.abs(v-.85)<.012)); C=np.where(st[...,None],L('#a87a3a',1+.2*fu),C); Mt=np.where(st,1,Mt); Rg=np.where(st,.4,np.where(wl,.82,Rg)); H+=st*3
        sh=M=='shield'; u,v=r('shield'); du,dv=(u-.5)*2,(v-.5)*2; rr=np.hypot(du,dv); th=np.arctan2(dv,du); c=L('#b8873f',1+.2*fv); star=rr<.30+.26*np.abs(((th/(2*np.pi)*8)%1)-.5)*2; c=np.where((rr<.86)[...,None],L('#26305a',1+.2*fv),c); c=np.where(star[...,None],L('#e0c06a',1+.15*fu),c); C=mix(sh,c); Mt=np.where(sh&((rr>.86)),1,Mt); Rg=np.where(sh,.42,Rg); H+=sh*(rr>.86)*3
    wd=(M=='wood')|(M=='plank'); g_=fbm(xx*900,yy*60,3,s=23)-.5; C=mix(wd,L('#6b4a2a',1+.4*g_+.2*fv)); u,v=r('deck'); gp=(M=='plank')&(np.abs((u*8)%1-.5)>.46); C=np.where(gp[...,None],C*.4,C); H+=wd*g_*3
    return fin(C,H,Rg,Mt,ID>=0,.5)
# ==================== 车 ====================
class Kit:
    """按材质盒子展开：同一个 key 的零件共用一块贴图"""
    def __init__(s): s.P=[]; s.R={}
    def key(s,k,mat,w,h): s.R.setdefault(k,[mat,w,h,None])
    def pack(s,S=1.0):
        # 架子装箱；高度按比例缩放直到装下
        K=sorted(s.R,key=lambda k:-s.R[k][2])
        for sc in np.linspace(.9,.05,120):
            x=y=0.; rh=0; ok=True; T={}
            for k in K:
                w=min(1.,s.R[k][1]*sc*2)+.012; h=s.R[k][2]*sc+.008
                if x+w>1: x=0; y+=rh; rh=0
                if y+h>1 or w>1.02: ok=False; break
                T[k]=(x+.006,y+.004,w-.012,h-.008); x+=w; rh=max(rh,h)
            if ok: break
        for k in K: s.R[k][3]=T[k]
    def add(s,name,V,F,q,k,b,sharp=45): s.P.append((name,np.asarray(V,float),F,q,k,b,sharp))
    def tube(s,name,pts,r,k,mat,b,n=6,cap=True,sharp=60):
        pts=np.array(pts,float); V,F=tubeg(pts,r,n,cap); F=ori(V,F); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; L=u[-1]; rr=float(np.max(r)); s.key(k,mat,max(.03,2*math.pi*rr),L); q=np.c_[np.tile((np.arange(n)+.3)/n,len(pts)),np.repeat(u/L,n)]; s.add(name,V,F,[q[f] for f in F],k,b,sharp)
    def box(s,name,c,h,k,mat,b,R=np.eye(3)):
        V,F=box(c,h,R); F=ori(V,F); UV=[]; o=sorted(h)[::-1]; s.key(k,mat,2*o[1],2*o[0])
        for f in F: p=(V[f]-np.array(c))@R; n=np.abs(np.cross(p[1]-p[0],p[2]-p[0])); a=int(np.argmax(n)); ij=sorted([i for i in range(3) if i!=a],key=lambda i:h[i]); UV.append((p[:,ij]/np.array([h[i] for i in ij])+1)/2)
        s.add(name,V,F,UV,k,b,40)
    def ring(s,name,c,r0,r1,hw,k,mat,b,n=28,sq=1):
        """绕 x 轴的轮辋：矩形截面"""
        c=np.array(c,float); A=np.arange(n)*2*math.pi/n; pr=[(r0,-hw),(r1,-hw),(r1,hw),(r0,hw)]; V=np.array([c+[o,r*math.cos(a),r*math.sin(a)] for a in A for r,o in pr]); F=[[i*4+j,i*4+(j+1)%4,((i+1)%n)*4+(j+1)%4,((i+1)%n)*4+j] for i in range(n) for j in range(4)]; F=F if vol(V-c,F)>0 else [f[::-1] for f in F]; s.key(k,mat,2*(r1-r0)+4*hw,1.4); UV=[]
        for f in F: UV.append(np.array([[((v%4)/4+ (.25 if False else 0)),(v//4)/n] for v in f])); m=UV[-1]; m[:,0]=np.where((m[:,0]==0)&(m[:,0].max()>.6),1.,m[:,0]); m[:,1]=np.where((m[:,1]==0)&(m[:,1].max()>.6),1.,m[:,1])
        s.add(name,V,F,UV,k,b,40)
    def plate(s,name,out,t,k,mat,b,T=lambda p:p):
        """平面多边形加厚 t；out 为 (a,b) 轮廓，T 把 (a,b,c) 放到空间"""
        o=np.array(out,float); n=len(o); V=np.array([T((*p,c)) for c in(-t/2,t/2) for p in o],float); F=[list(range(n))[::-1],[n+i for i in range(n)]]+[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)]; F=ori(V,F); lo,hi=o.min(0),o.max(0); q=(o-lo)/(hi-lo+1e-9); w,h=hi-lo; sw=w>h; q=q[:,::-1] if sw else q; q=np.r_[q,q]; s.key(k,mat,min(w,h),max(w,h)); s.add(name,V,F,[q[f] for f in F],k,b,40)
    def parts(s,nb):
        O=[]
        for name,V,F,q,k,b,sh in s.P: x,y,w,h=s.R[k][3]; W=np.zeros((len(V),nb)); W[:,b]=1; O.append(PT(name,V,F,[np.c_[x+w*np.clip(a[:,0],0,1),y+h*np.clip(a[:,1],0,1)] for a in q],W,s.R[k][0],sh))
        return O
def wheel(K,b,sx,x,y,z,r,ns,L,rim,hub,tyre,kw,mw,stud=0,sr=.017):
    nr=[max(24,ns),18,12,8][L]; c=(sx*x,y,z); K.ring('rim',c,r-rim,r-.012,.026 if rim>.05 else .02,kw+'rim',mw,b,nr); K.ring('tyre',c,r-.012,r,.024,kw+'tyre',tyre,b,nr)
    if L<3: K.tube('hub',[(sx*(x-hub),y,z),(sx*(x-hub*.55),y,z),(sx*x,y,z),(sx*(x+hub*.55),y,z),(sx*(x+hub),y,z)],[.052,.075,.095,.075,.050],kw+'hub',mw,b,[12,8,5][L]); K.tube('cap',[(sx*(x+hub),y,z),(sx*(x+hub+.05),y,z),(sx*(x+hub+.10),y,z)],[.045,.038,.030],kw+'cap','bronze',b,[10,6,4][L])
    n=ns if L<2 else min(ns,10) if L==2 else 4
    for i in range(n):
        a=2*math.pi*(i+.5)/n; d=np.array([0,math.cos(a),math.sin(a)]); p=np.array(c); w=sr*(1 if L<2 else ns/n*.8 if L==2 else 2.4); K.tube('spoke',[p+d*.07,p+d*(r-rim+.01)],[(w,w*.62),(w*.8,w*.62)],kw+'spk',mw,b,[5,4,3,3][L],False)
    if stud and L<2:
        for i in range(stud): a=2*math.pi*i/stud; d=np.array([0,math.cos(a),math.sin(a)]); K.box('stud',np.array(c)+d*(r+.004),(.014,.010,.010),kw+'stud',tyre,b,np.stack([[1,0,0],d,np.cross([1,0,0],d)],1))
import cart6; C6=cart6.mk(wheel)
NBC=3; CARTS={}
def cart(kind,L,K):
    """骨骼 0 车体 1 左轮 2 右轮"""
    I=np.eye(3)
    if kind in C6: return C6[kind](L,K)
    if kind in('qn','zo','zw','ji','cu'): # 四马单辕：轮径 1.35 米、三十辐，漆木车舆，后面开口
        r,x,zc=.675,.94,-1.36; fl=.80; hx_,z0,z1=.70,-1.92,-.76
        for b,sx in((1,1),(2,-1)): wheel(K,b,sx,x,r,zc,r,24 if kind=='zw' else 30,L,.075,.17,'iron2' if kind in('qn','zo') else 'lacq','w','lacq',0,.0135)
        K.tube('axle',[(-x-.20,r,zc),(x+.20,r,zc)],.048,'axle','lacq',0,[8,6,4,3][L]); K.tube('pole',[(0,.70,-2.02),(0,.70,-1.4),(0,.71,-.78),(0,.80,-.30),(0,1.00,.22),(0,1.24,.74),(0,1.34,1.08),(0,1.36,1.20)],[.045,.048,.046,.042,.038,.034,.030,.02],'pole','lacq',0,[8,6,4,3][L])
        K.box('floor',(0,fl-.02,(z0+z1)/2),(hx_,.022,(z1-z0)/2),'floor','plank',0)
        for s in(1,-1): K.box('sill',(s*hx_,fl,(z0+z1)/2),(.030,.040,(z1-z0)/2+.03),'sill','lacq',0)
        K.box('sill',(0,fl,z1),(hx_+.03,.040,.030),'sill','lacq',0); K.box('sill',(0,fl,z0),(hx_+.03,.036,.028),'sill','lacq',0)
        # 舆板与栏：前高后低
        for s in(1,-1):
            K.plate('panel',[(z0,fl+.03),(z1,fl+.03),(z1,fl+.42),(z0+.35,fl+.36),(z0+.10,fl+.30),(z0,fl+.14)],.018,'side','pnl',0,lambda p,s=s:(s*(hx_-.006)+p[2],p[1],p[0]))
            if L<3: K.tube('rail',[(s*hx_,fl+.14,z0),(s*hx_,fl+.31,z0+.10),(s*hx_,fl+.37,z0+.35),(s*hx_,fl+.43,z1)],.019,'rail','lacq',0,[6,4,3][min(L,2)])
        K.plate('panel',[(-hx_,fl+.03),(hx_,fl+.03),(hx_,fl+.42),(-hx_,fl+.42)],.018,'frt','pnl',0,lambda p:(p[0],p[1],z1+p[2]))
        if L<3: K.tube('rail',[(-hx_,fl+.43,z1),(hx_,fl+.43,z1)],.021,'rail','lacq',0,[6,4,3][L]); K.tube('rail',[(-hx_,fl+.43,z1-.02),(-hx_+.02,fl+.62,z1-.22),(hx_-.02,fl+.62,z1-.22),(hx_,fl+.43,z1-.02)],.020,'shi','lacq',0,[6,4,3][L]) # 轼
        if L<2:
            for s in(1,-1):
                for q in np.linspace(z0+.2,z1-.1,6): K.box('stud',(s*(hx_+.012),fl+.20,q),(.006,.018,.018),'bstud','bronze',0)
        # 衡与两轭：压在服马颈上
        K.tube('yoke',[(-.62,1.36,1.10),(-.30,1.39,1.10),(0,1.39,1.10),(.30,1.39,1.10),(.62,1.36,1.10)],[.018,.024,.028,.024,.018],'heng','lacq',0,[7,5,4,3][L])
        if L<3:
            for s in(1,-1):
                for q in(1,-1): K.tube('fork',[(s*.37,1.44,1.10),(s*.37+q*.05,1.37,1.09),(s*.37+q*.12,1.20,1.06),(s*.37+q*.155,1.04,1.04),(s*.37+q*.19,1.00,1.05)],[.022,.022,.019,.016,.012],'fork','lacq',0,[6,4,3][L])
                K.tube('cap',[(s*.37,1.43,1.10),(s*.37,1.51,1.10)],[.024,.018],'fcap','bronze',0,[8,5,3][L])
        # 车侧竖插的长兵与弓韬
        if L<2: K.tube('spare',[(hx_+.03,fl-.1,z1-.10),(hx_+.06,fl+1.75,z1-.44)],.013,'spare','wood',0,5); K.plate('sblade',[(-.03,0),(.03,0),(.012,.24),(0,.28),(-.012,.24)],.012,'sbl','bronze',0,lambda p:(hx_+.06+p[2],fl+1.75+p[1],z1-.44+p[0]))
    elif kind in('pe','se'): # 镰刀车：高及肘的厚木车斗，长车轴，横刃与下刃，辕端矛头
        r,x,zc=.66,1.02,-1.36; fl=.82; hx_,z0,z1=.50,-1.82,-.90; ns=12 if kind=='pe' else 8
        for b,sx in((1,1),(2,-1)): wheel(K,b,sx,x,r,zc,r,ns,L,.095,.15,'iron','w','wood',36 if kind=='pe' else 0,.022)
        K.tube('axle',[(-x-.26,r,zc),(x+.26,r,zc)],.055,'axle','wood',0,[8,6,4,3][L]); K.tube('pole',[(0,.70,-1.9),(0,.70,-.9),(0,.80,-.35),(0,1.02,.25),(0,1.26,.80),(0,1.32,1.20),(0,1.30,1.95)],[.048,.05,.046,.042,.038,.034,.024],'pole','wood',0,[8,6,4,3][L])
        bl=lambda n,w,l,c=0.:[(0,-w/2),(l*.35,-w/2-c*.3),(l*.75,-w*.35-c*.9),(l,-c*1.4),(l*.72,w*.22-c*.7),(l*.35,w/2-c*.2),(0,w/2)]
        for s in(1,-1):
            K.plate('blade',bl(0,.085,.98,.10),.010,'scy','steel',0,lambda p,s=s:(s*(x+.24+p[0]),r+p[2]-.01,zc+p[1]*-1)); K.tube('sock',[(s*(x+.12),r,zc),(s*(x+.30),r,zc)],[.062,.044],'sock','iron',0,[8,6,4,3][L])
            K.plate('blade',bl(0,.07,.44,.06),.010,'scd','steel',0,lambda p,s=s:(s*(x+.20),r-.04-p[0],zc+p[1]*-1)); K.plate('blade',bl(0,.075,.42,.05),.010,'scd','steel',0,lambda p,s=s:(s*(.34),r-.02-p[0]*.92,zc+.02+p[1]*-1))
            if L<3: K.plate('blade',bl(0,.075,.62,.06),.010,'scy2','steel',0,lambda p,s=s:(s*(1.36+p[0]),1.24+p[2],1.10-p[1]))
        K.plate('spear',[(-.035,0),(.035,0),(.028,.20),(0,.42),(-.028,.20)],.016,'psp','steel',0,lambda p:(p[0],1.30+p[2],1.93+p[1]))
        K.box('floor',(0,fl-.03,(z0+z1)/2),(hx_,.035,(z1-z0)/2),'floor','plank',0); h=.94
        for s in(1,-1): K.box('wall',(s*(hx_-.02),fl+h/2,(z0+z1)/2),(.024,h/2,(z1-z0)/2),'wallS','wal',0)
        K.box('wall',(0,fl+h/2,z1-.02),(hx_-.04,h/2,.024),'wallF','wal',0); K.box('wall',(0,fl+.16,z0+.02),(hx_-.04,.16,.022),'wallB','wal',0)
        if L<3:
            for s in(1,-1):
                K.box('edge',(s*(hx_-.02),fl+h+.012,(z0+z1)/2),(.034,.020,(z1-z0)/2+.012),'edge','bronze',0)
                for q in(z0+.02,z1-.02): K.box('post',(s*(hx_-.015),fl+h/2,q),(.034,h/2+.03,.034),'cpost','wood',0)
            K.box('edge',(0,fl+h+.012,z1-.02),(hx_,.020,.034),'edge','bronze',0)
        K.tube('yoke',[(-1.42,1.24,1.12),(-.62,1.30,1.12),(0,1.31,1.12),(.62,1.30,1.12),(1.42,1.24,1.12)],[.022,.028,.032,.028,.022],'heng','wood',0,[7,5,4,3][L])
        if L<2:
            for s in(-1.10,-.37,.37,1.10): K.tube('pad',[(s-.13,1.12,1.08),(s-.09,1.27,1.10),(s,1.33,1.11),(s+.09,1.27,1.10),(s+.13,1.12,1.08)],[.022,.030,.034,.030,.022],'pad','leather',0,6)
    else: # 凯尔特双马轻车：铁箍小轮、皮条编底、两侧双拱
        r,x,zc=.46,.70,-1.02; fl=.56; hx_,z0,z1=.52,-1.52,-.50
        for b,sx in((1,1),(2,-1)): wheel(K,b,sx,x,r,zc,r,12,L,.05,.13,'iron','w','wood',0,.017)
        K.tube('axle',[(-x-.17,r,zc),(x+.17,r,zc)],.034,'axle','wood',0,[8,6,4,3][L]); K.tube('pole',[(0,.52,-1.5),(0,.52,-.5),(0,.62,.0),(0,.90,.55),(0,1.04,.95),(0,1.05,1.12)],[.034,.036,.033,.030,.026,.02],'pole','wood',0,[8,6,4,3][L]); K.box('floor',(0,fl,(z0+z1)/2),(hx_-.03,.012,(z1-z0)/2-.03),'floor','weave',0)
        for s in(1,-1): K.tube('sill',[(s*hx_,fl,z0),(s*hx_,fl,z1)],.026,'sill','wood',0,[7,5,4,3][L])
        for q in(z0,z1): K.tube('sill',[(-hx_,fl,q),(hx_,fl,q)],.024,'sill','wood',0,[7,5,4,3][L])
        nn=[10,7,5,4][L]
        for s in(1,-1):
            for q in(z0+.26,z1-.27): K.tube('hoop',[(s*(hx_+.0),fl+.40*math.sin(a)**.75,q-.23*math.cos(a)) for a in np.linspace(0,math.pi,nn)],.017,'hoop','wood',0,[6,4,3,3][L])
            if L<3:
                for q in(z0+.26,z1-.27): K.plate('wick',[(q-.215*math.cos(a),fl+.375*math.sin(a)**.75) for a in np.linspace(0,math.pi,9)],.012,'wick','hide',0,lambda p,s=s:(s*(hx_-.008)+p[2],p[1],p[0]))
        K.tube('yoke',[(-.50,1.02,1.02),(-.32,1.10,1.02),(-.12,1.05,1.02),(.12,1.05,1.02),(.32,1.10,1.02),(.50,1.02,1.02)],[.018,.026,.022,.022,.026,.018],'heng','wood',0,[7,5,4,3][L])
        if L<2:
            for s in(-.42,-.20,.20,.42): K.tube('ter',[(s,1.07,1.02),(s,1.115,1.02)],[.012,.024],'ter','bronze',0,7)
STY={'qn':dict(lacq='#33201a',pat='#a83226',pat2='#d8c9a4',pn='#3a2018'),'zo':dict(lacq='#6e1f18',pat='#1c1614',pat2='#d8c28a',pn='#7a241a'),'pe':dict(wood='#64462c',wal='#8a3a2a',pat='#d8b45a',pat2='#2f5a6a'),'se':dict(wood='#5f452e',wal='#5b2a5a',pat='#d8b45a',pat2='#e0d6bc'),'ga':dict(wood='#6b5136',wal='#7a5a36',pat='#a83a2a',pat2='#d8c28a')}
STY.update(cart6.STY6)
def paint_cart(kind,K,S=SS):
    q=STY[kind]; C=np.full((S,S,3),.2); Rg=np.full((S,S),.8); Mt=np.zeros((S,S)); H=np.zeros((S,S)); ok=np.zeros((S,S),bool); yy,xx=np.mgrid[0:S,0:S]/S; g=fbm(xx*1100,yy*90,3,s=5)-.5; f=fbm(xx*50,yy*50,4,s=6)-.5; fu=fbm(xx*400,yy*400,2,s=7)-.5
    for k,(m,w,h,(x,y,rw,rh)) in K.R.items():
        a,b,c,d=[int(round(t*S)) for t in(x-.005,y-.003,x+rw+.005,y+rh+.003)]; s=np.s_[max(0,b):d,max(0,a):c]; u=(xx[s]-x)/rw; v=(yy[s]-y)/rh; G,F_,U=g[s],f[s],fu[s]; ok[s]=True; L=lambda c_,t:hx3(c_)*np.clip(t,0,3)[...,None]; ed_=np.minimum(np.minimum(u,1-u)*w,np.minimum(v,1-v)*h)
        o=None; ro=.8; me=0; hh=G*2
        if m=='wood': o=L(q.get('wood','#6b4a2a'),1+.45*G+.25*F_)
        elif m=='lacq':
            o=L(q['lacq'],1+.10*G+.18*F_); ro=.34; hh=G*.4
            if 'rim' in k: o=np.where((np.abs((v*30)%1-.5)<.045)[...,None],L(q['pat'],.8+.2*F_),o)
            elif k in('pole','axle','heng','sill'): e_=np.minimum(v,1-v)*h; o=np.where((((e_>.10)&(e_<.125))|((e_>.145)&(e_<.155)))[...,None],L(q['pat'],.9+.2*F_),o)
        elif m=='pnl':
            o=L(q['pn'],1+.12*G+.2*F_); ro=.38; X,Y=v*h,u*w; bd=(ed_>.02)&(ed_<.05); o=np.where(bd[...,None],L(q['pat'],1+.2*F_),o); cx=((X/.115)%1)-.5; cy=((Y/.115)%1)-.5; loz=np.abs(np.abs(cx)+np.abs(cy)-.36)<.055; dot=np.hypot(cx,cy)<.09; o=np.where(((loz|dot)&(ed_>.06))[...,None],L(q['pat2'],.9+.2*F_),o); hh=G*.4+loz*.6
        elif m=='plank': bd=u*max(3,round(w/.13)); gp=np.abs(bd%1-.5)>.46; o=L('#6b5034',1+.45*G+.25*F_)*np.where(gp,.35,1)[...,None]; hh=G*2-gp*4
        elif m=='wal':
            X,Y=v*h,u*w
            o=L(q['wal'],1+.22*G+.25*F_); bd=(ed_>.03)&(ed_<.065); o=np.where(bd[...,None],L(q['pat'],1+.2*F_),o); cx=((X/.23)%1)-.5; cy=((Y/.23)%1)-.5; r_=np.hypot(cx,cy); th=np.arctan2(cy,cx); ros=(r_<.30+.08*np.cos(th*8)); rin=(r_<.15); o=np.where((ros&(ed_>.09))[...,None],L(q['pat2'],1+.2*F_),o); o=np.where((rin&(ed_>.09))[...,None],L(q['pat'],1+.2*F_),o); hh=G*1.5+ros*.8
        elif m=='bronze': o=L('#b8873f',1+.2*F_+.1*U); me=1; ro=.36
        elif m in('iron','iron2'): o=L('#5e5c5a' if m=='iron' else '#6a5a48',1+.35*F_+.2*U); me=1 if m=='iron' else 0; ro=.55
        elif m=='steel': o=L('#a9adb0',1+.12*F_+.08*U); eg=np.minimum(u,1-u)<.12; o=np.where(eg[...,None],o*1.25,o); me=1; ro=.30
        elif m=='leather': o=L('#4a2e1c',1+.25*F_+.2*U); ro=.6
        elif m=='ivory': o=L('#d8ccae',1+.15*F_); ro=.45
        elif m=='hide2': o=L('#4a3422',1+.35*F_+.15*U); ro=.7
        elif m=='hide' and kind=='my': o=np.where((f[s]+.35*fu[s]>.10)[...,None],L('#d8ccb4',1+.12*U),L('#5b3222',1+.3*F_)); ro=.8; hh=U*2
        elif m=='hide': o=L(q.get('hide','#6a2f22'),1+.35*F_+.15*U); e2=(ed_>.03)&(ed_<.05); X,Y=(v-.5)*h,(u-.5)*w; sw=np.abs(np.hypot(X-.10*np.sign(X)*(np.abs(X)>.0),Y)-.055)<.010; o=np.where((e2|sw)[...,None],L(q['pat2'],.95+.2*F_),o); ro=.65
        elif m=='rope': o=L('#6b5436',.7+.6*np.abs(((v*h*40+u*2)%1)-.5)*2); hh=np.abs(((v*h*40+u*2)%1)-.5)*5
        elif m=='weave': a1=np.sin(v*h*160); a2=np.sin(u*w*160); ov=np.where(((np.floor(v*h*160/np.pi)+np.floor(u*w*160/np.pi))%2)<1,np.abs(a1),np.abs(a2)); o=L('#7a5630',.55+.6*ov+.2*F_); hh=ov*4
        C[s]=o; Rg[s]=ro; Mt[s]=me; H[s]=hh
    return fin(C,H,Rg,Mt,ok,.5)
# ==================== 导出 ====================
T3=dict(eleph=170,ear=10,tusk=6,tail=4,cloth=26,wall=8,front=4)
TB=(dict(eleph=6400,ear=300,tusk=150,tail=60,eye=60,cloth=900,front=200,rope=240,bell=90,crest=90,deck=12,beam=12,wall=12,post=12,merl=12,shield=200),dict(eleph=1900,ear=90,tusk=44,tail=24,cloth=240,front=60,rope=90,bell=30,crest=36,wall=12,post=12,merl=12,shield=60),dict(eleph=560,ear=26,tusk=14,tail=8,cloth=70,front=14,crest=10,wall=12,merl=10,shield=16))
def emit(name,levels,tex,S,refparts,colmap=None):
    """levels: 四级部件表（每项 (part, 目标面数)）"""
    C,n,R,M=tex; bl=cv2.GaussianBlur(lin(C).astype(np.float32),(0,0),S/170); refs={}
    for p in refparts: uv=np.zeros((len(p.V),2)); uv[np.concatenate(p.F)]=np.concatenate(p.UV); g=bl[np.clip((uv[:,1]*S).astype(int),0,S-1),np.clip((uv[:,0]*S).astype(int),0,S-1)]; refs.setdefault(p.name,[]).append((p.V,g))
    allp=[a for v in refs.values() for a in v]; out={}; tt=[]
    for L,ps in enumerate(levels):
        ch=[]; tn=0
        for p,tg in ps:
            V,N,uv,W,k=dec(p,tg,getattr(p,'sharp',55)); tn+=k; col=np.ones((len(V),3))
            if L>=2: q=refs.get(p.name) or allp; pv=np.concatenate([a for a,_ in q]); gv=np.concatenate([b for _,b in q]); dd,ii=cKDTree(pv).query(V,k=min(10,len(pv))); w=1/(dd+.01); col=(gv[ii]*w[...,None]).sum(1)/w.sum(1)[:,None]
            ch.append((V,N,uv,W,col))
        for i,k in enumerate('VNUWC'): out[f'{k}{L}']=np.concatenate([c[i] for c in ch]).astype(np.float32)
        tt.append(tn)
    b=np.where(M>.5,.52+.48*R,.48*R); np.savez(CA+f'pc_{name}.npz',tex=(np.clip(C,0,1)*255+.5).astype(np.uint8),nrm=(np.stack([n[...,0]*.5+.5,n[...,1]*.5+.5,b],-1)*255+.5).clip(0,255).astype(np.uint8),**out); print(name,'三角形',tt,'贴图',C.shape[:2],flush=True)
def main_(k):
    bpy.ops.wm.read_factory_settings(use_empty=True); t=time.time()
    if k in('as','af'):
        af=int(k=='af'); Q=ele_parts(af); E,P=Q; tex=list(paint_ele(Q,af)); a=ao(P,n=24,dist=.9); b_=ao([p for p in P if p.name!='ear'],n=24,dist=.9); it=iter(b_); a=[q if p.name=='ear' else .35*q+.65*next(it) for p,q in zip(P,a)]; a=[.45+.55*q if p.name=='ear' else q for p,q in zip(P,a)]; tex[0]=tex[0]*(.34+.66*raster_scalar(P,a,SS)**1.1)[...,None]; lv=[[(p,T[p.name]) for p in P if p.name in T] for T in TB+(T3,)]; emit(k,lv,tex,SS,P)
    elif k in STY:
        K0=Kit(); cart(k,0,K0); K0.pack(); P=K0.parts(NBC); tex=list(paint_cart(k,K0)); a=ao(P,n=24,dist=.5); tex[0]=tex[0]*(.42+.58*raster_scalar(P,a,SS)**1.1)[...,None]; lv=[]
        for L in range(4):
            K=Kit(); cart(k,L,K); 
            for q in K.R: K.R[q]=K0.R[q]
            lv.append([(p,1e9) for p in K.parts(NBC)])
        emit(k,lv,tex,SS,P)
    else: # h_<cfg>：挽马
        c=k[2:]; P=horse_parts(c); S=1536; a=ao(P,n=24,dist=.6); tex=list(paint_horse(P,c,S)); tex[0]=tex[0]*(.30+.70*raster_scalar(P,a,S)**1.1)[...,None]; lv=[[(p,T[p.name]) for p in P if p.name in T] for T in(H0,H1,H2)]+[[(p,9999) for p in lod3h() if p.name!='shab']]; emit(k,lv,tex,S,P)
    print(k,round(time.time()-t,1),'秒',flush=True)
if __name__=='__main__':
    for k in sys.argv[1:]: main_(k)
