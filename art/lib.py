"""代码建模工具库：SDF 人体/马/象 + 网格道具 + Cycles 渲染。单位:米, 角色面向 +Y"""
import numpy as np, bpy, json, math, time, os
from skimage.measure import marching_cubes
A=np.array
def V(*a): return np.array(a,float)
def nrm(v): v=np.asarray(v,float); return v/(np.linalg.norm(v)+1e-9)
# ---------- noise ----------
_r=np.random.default_rng(7); _P=_r.permutation(4096); _G=_r.random(4096)
def vnoise(x,y,s=0):
    xi=np.floor(x).astype(np.int64); yi=np.floor(y).astype(np.int64); fx=x-xi; fy=y-yi
    u=fx*fx*fx*(fx*(fx*6-15)+10); v=fy*fy*fy*(fy*(fy*6-15)+10)
    h=lambda a,b:_G[_P[(_P[(a+s*131)&4095]+b)&4095]]
    return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v
def fbm(x,y,o=5,s=0,g=.5):
    x=np.asarray(x,float); y=np.asarray(y,float); t=0; a=1; n=0
    for i in range(o):
        t=t+a*vnoise(x,y,s+i); n+=a; a*=g; x,y=(x*1.6+y*1.2+11.3),(-x*1.2+y*1.6+4.7)
    return t/n
# ---------- SDF ----------
def cap(a,b,ra,rb=None,flat=None):
    a=A(a,float); b=A(b,float); rb=ra if rb is None else rb
    def f(P):
        ba=b-a; pa=P-a; t=np.clip(pa@ba/(ba@ba+1e-9),0,1); d=pa-t[:,None]*ba
        if flat is not None: d=d*A(flat)
        return np.sqrt((d*d).sum(1))-(ra+(rb-ra)*t)
    return f
def ell(c,r,R=None):
    c=A(c,float); r=A(r,float)
    def f(P):
        q=P-c
        if R is not None: q=q@R
        k0=np.linalg.norm(q/r,axis=1); k1=np.linalg.norm(q/(r*r),axis=1)
        return k0*(k0-1)/(k1+1e-6)
    return f
def bx(c,h,R=None,rd=.02):
    c=A(c,float); h=A(h,float)-rd
    def f(P):
        q=P-c
        if R is not None: q=q@R
        q=np.abs(q)-h
        return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-rd
    return f
def cut(f,g): return lambda P:np.maximum(f(P),-g(P))
def above(z,f): return lambda P:np.maximum(f(P),z-P[:,2])
def below(z,f): return lambda P:np.maximum(f(P),P[:,2]-z)
def smin(a,b,k):
    if k<=0: return np.minimum(a,b)
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def skirt(top,bot,rt,rb,folds=11,amp=.018,flat=.72,cx=0,cy=0):
    """下摆/战袍：带褶皱的圆台"""
    def f(P):
        z=P[:,2]; t=np.clip((top-z)/(top-bot),0,1); x=P[:,0]-cx; y=(P[:,1]-cy)/flat
        a=np.arctan2(y,x); r=np.hypot(x,y); R=rt+(rb-rt)*t**.8+amp*t*np.sin(a*folds+np.sin(a*3)*1.5)
        return np.maximum(np.maximum((r-R)*.7,z-top),bot-z)
    return f
class Fig:
    def __init__(s): s.g={}; s.m=[]
    def add(s,mat,f,k=.03): s.g.setdefault(mat,[]).append((f,k)); return s
    def mesh(s,mat,vf): s.m.append((mat,vf[0],vf[1])); return s
    def build(s,vox=.016,lo=(-1,-1.1,-.02),hi=(1,1.1,2.15),tf=None):
        out=[]; lo=A(lo,float); hi=A(hi,float)
        n=np.ceil((hi-lo)/vox).astype(int)+1
        ax=[lo[i]+np.arange(n[i])*vox for i in range(3)]
        for mat,fs in s.g.items():
            # 粗网格先定位再细算
            st=4; c=[a[::st] for a in ax]; C=np.stack(np.meshgrid(*c,indexing='ij'),-1).reshape(-1,3)
            d=None
            for f,k in fs: e=f(C); d=e if d is None else smin(d,e,k)
            m=(d<vox*st*1.8)
            if not m.any(): continue
            I=np.stack(np.unravel_index(np.where(m)[0],[len(q) for q in c]),1)
            a0=np.maximum(I.min(0)*st-st,0); a1=np.minimum(I.max(0)*st+st+1,n)
            g=[ax[i][a0[i]:a1[i]] for i in range(3)]; sh=[len(q) for q in g]
            Q=np.stack(np.meshgrid(*g,indexing='ij'),-1).reshape(-1,3); d=np.full(len(Q),9.)
            cm=np.zeros([len(q) for q in c],bool); cm[tuple(I.T)]=1
            ii=[np.minimum((np.arange(a0[i],a1[i])+st//2)//st,len(c[i])-1) for i in range(3)]
            act=cm[np.ix_(*ii)].reshape(-1); QA=Q[act]; dd=None
            for f,k in fs: e=f(QA); dd=e if dd is None else smin(dd,e,k)
            d[act]=dd; D=np.pad(d.reshape(sh),1,constant_values=9.)
            try: v,fc,_,_=marching_cubes(D,0.,spacing=(vox,)*3)
            except Exception: continue
            v=v+A([g[i][0] for i in range(3)])-vox
            out.append((mat,v,fc[:,::-1]))
        return out+s.m
# ---------- mesh props ----------
def basis(d):
    d=nrm(d); u=nrm(np.cross(d,V(0,0,1) if abs(d[2])<.95 else V(1,0,0))); return u,np.cross(d,u),d
def tube(pts,rad,n=8):
    pts=A(pts,float); rad=np.broadcast_to(rad,(len(pts),)); v=[];f=[]
    for i,p in enumerate(pts):
        d=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]; u,w,_=basis(d)
        for j in range(n): a=2*np.pi*j/n; v.append(p+rad[i]*(np.cos(a)*u+np.sin(a)*w))
    for i in range(len(pts)-1):
        for j in range(n): f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    f.append(tuple(range(n))[::-1]); f.append(tuple((len(pts)-1)*n+j for j in range(n)))
    return A(v),f
def rod(a,b,ra,rb=None,n=8): return tube([a,b],[ra,ra if rb is None else rb],n)
def boxm(c,h,R=None):
    s=A([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],float)*A(h)
    if R is not None: s=s@np.asarray(R).T
    return s+A(c),[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def lathe(prof,n=20,c=(0,0,0),R=None):
    v=[];f=[];m=len(prof)
    for r,z in prof:
        for j in range(n): a=2*np.pi*j/n; v.append((r*np.cos(a),r*np.sin(a),z))
    for i in range(m-1):
        for j in range(n): f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    v=A(v)
    if R is not None: v=v@np.asarray(R).T
    return v+A(c),f
def sheet(fn,nu,nv,thick=0):
    v=[fn(i/nu,j/nv) for i in range(nu+1) for j in range(nv+1)]
    f=[(i*(nv+1)+j,(i+1)*(nv+1)+j,(i+1)*(nv+1)+j+1,i*(nv+1)+j+1) for i in range(nu) for j in range(nv)]
    return A(v,float),f
def flagm(p0,w,h,seed=0,dirv=(1,0,0),wave=.12,drop=.15):
    d=nrm(dirv); n=np.cross(d,V(0,0,1)); p0=A(p0,float)
    def fn(u,v): return p0+d*w*u*(1-.06*v)+V(0,0,-h*v-drop*u*u*w)+n*wave*w*np.sin(u*7+seed+v*1.5)*u**.6
    return sheet(fn,24,10)
def rot(ax,deg):
    a=math.radians(deg); c,s=math.cos(a),math.sin(a)
    return A({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def xf(vf,R=None,t=(0,0,0),s=1):
    v=vf[0]*s
    if R is not None: v=v@np.asarray(R).T
    return v+A(t),vf[1]
def move(parts,R=None,t=(0,0,0),s=1): return [(m,)+xf((v,f),R,t,s) for m,v,f in parts]
# ---------- IK 人体 ----------
def ik(a,b,l1,l2,pole):
    a=A(a,float); b=A(b,float); d=b-a; L=np.linalg.norm(d); M=(l1+l2)*.999
    if L>M: b=a+d/L*M; d=b-a; L=M
    x=(L*L+l1*l1-l2*l2)/(2*L); h=math.sqrt(max(l1*l1-x*x,0)); u=d/L; p=A(pole,float); p=p-u*(p@u)
    return a+u*x+nrm(p)*h,b
def joints(pel=(0,0,.92),lean=(0,.03),yaw=0,fl=(-.12,.0),fr=(.12,.0),hl=(-.28,.1,.9),hr=(.28,.1,.9),head=(0,0),flz=.08,frz=.08,el=(-1,-.6,-.3),er=(1,-.6,-.3)):
    j={}; p=A(pel,float); up=nrm(V(lean[0],lean[1],1)*V(1,1,1)); c,s=math.cos(yaw),math.sin(yaw); rt=V(c,s,0)
    j['pel']=p; j['wst']=p+up*.14; j['ch']=p+up*.36; j['nk']=p+up*.53; j['hd']=p+up*.60+V(head[0]*.05,.02+head[1]*.05,.11)
    j['sl']=p+up*.475-rt*.185; j['sr']=p+up*.475+rt*.185
    j['pl']=p-rt*.095-V(0,0,.02); j['pr']=p+rt*.095-V(0,0,.02)
    fwd=V(-s,c,0)
    j['fl']=V(fl[0],fl[1],flz); j['fr']=V(fr[0],fr[1],frz)
    j['kl'],j['fl']=ik(j['pl'],j['fl'],.43,.43,fwd); j['kr'],j['fr']=ik(j['pr'],j['fr'],.43,.43,fwd)
    j['el'],j['hl']=ik(j['sl'],hl,.29,.27,el); j['er'],j['hr']=ik(j['sr'],hr,.29,.27,er)
    j['up']=up; j['fwd']=fwd; j['rt']=rt; return j
def body(F,j,top='cloth',arm=None,fore='skin',leg='skin',boot='leather',skin='skin',bulk=1.,foot=True):
    arm=arm or top; b=bulk
    F.add(top,cap(j['pel']+V(0,0,-.02),j['wst'],.135*b,.125*b,(1,1.3,1)),.05).add(top,cap(j['wst'],j['ch'],.13*b,.155*b,(1,1.3,1)),.06)
    F.add(top,cap(j['sl'],j['sr'],.075*b),.06)
    F.add(skin,cap(j['nk']-V(0,0,.03),j['hd']-V(0,0,.05),.052),.02).add(skin,ell(j['hd'],(.076,.095,.115)),.02).add(skin,ell(j['hd']+V(0,.095,-.012),(.014,.022,.03)),.015)
    for q in 'lr':
        F.add(arm,cap(j['s'+q],j['e'+q],.062*b,.05*b),.03).add(fore,cap(j['e'+q],j['h'+q],.045*b,.033),.02).add(skin,ell(j['h'+q],(.04,.045,.045)),.015)
        F.add(leg,cap(j['p'+q],j['k'+q],.088,.06),.03).add(leg,cap(j['k'+q],j['f'+q],.06,.042),.02)
        f=j['f'+q]; F.add(boot,cap(f+V(0,0,.05),f-V(0,0,.0),.052,.05),.02)
        if foot: F.add(boot,cap(f+V(0,-.02,-.035),f+j['fwd']*.15+V(0,0,-.045),.042,.032),.02)
    return F
# ---------- 马 ----------
def horse(coat='horse_bay',mane='hair_dark',gait='stand',tack='leather',cloth=None,seed=0):
    F=Fig(); H=1.18
    neck=V(0,.95,1.62) if gait!='gallop' else V(0,1.08,1.52)
    head=neck+(V(0,.40,-.16) if gait!='gallop' else V(0,.46,-.12))
    F.add(coat,ell((0,-.42,1.15),(.27,.40,.31)),.1).add(coat,ell((0,.05,1.10),(.27,.52,.28)),.12).add(coat,ell((0,.48,1.14),(.235,.33,.33)),.12)
    F.add(coat,cap((0,.55,1.22),neck,.205,.115,(1.35,1,1)),.12)
    F.add(coat,cap(neck+V(0,.02,.0),head,.105,.062,(1.15,1,1)),.05).add(coat,ell(neck+V(0,.13,-.09),(.07,.12,.11)),.05)
    for x in(-.05,.05): F.add(coat,cap(neck+V(x,.0,.07),neck+V(x*1.4,-.0,.19),.028,.008),.02)
    G={'stand':[(-.14,.55,0),(.14,.52,0),(-.15,-.62,0),(.15,-.58,0)],'walk':[(-.14,.82,.0),(.14,.42,.10),(-.15,-.85,.04),(.15,-.42,.0)],
       'gallop':[(-.12,1.25,.42),(.12,.95,.62),(-.13,-1.15,.22),(.13,-1.32,.42)],'rear':[(-.12,1.0,.8),(.12,.9,1.0),(-.15,-.62,0),(.15,-.5,0)]}[gait]
    for i,(x,y,z) in enumerate(G):
        fr=i<2; hip=V(x*1.05,.52 if fr else -.52,1.02); hoof=V(x,y,z+.09)
        k,h2=ik(hip,hoof,.50,.52,(0,1,.2) if fr else (0,1,0)) if fr else ik(hip,hoof,.52,.56,(0,-1,0) if gait!='x' else (0,1,0))
        F.add(coat,cap(hip,k,.13 if fr else .16,.062),.08).add(coat,cap(k,h2,.052,.036),.02).add('hoof',cap(h2,h2+V(0,.03,-.07),.042,.058),.01)
    tl=[V(0,-.80,1.28),V(0,-.98,1.18),V(0,-1.06,.85),V(0,-1.05,.5)] if gait!='gallop' else [V(0,-.80,1.30),V(0,-1.05,1.36),V(0,-1.38,1.24),V(0,-1.66,1.05)]
    for i in range(3): F.add(mane,cap(tl[i],tl[i+1],[.05,.075,.07][i],[.075,.07,.02][i]),.03)
    for i in range(9):
        t=i/8; p=V(0,.55,1.45)*(1-t)+(neck+V(0,-.05,.12))*t; F.add(mane,cap(p,p+V(.05*(-1)**i,-.13,-.10 if gait!='gallop' else .02),.045,.02),.03)
    F.add(mane,cap(neck+V(0,.05,.12),neck+V(0,.17,.0),.035,.015),.02)
    if cloth: F.add(cloth,below(1.36,above(.86,ell((0,-.12,1.12),(.30,.56,.31)))),.02)
    F.add(tack,ell((0,.02,1.42),(.18,.30,.07)),.03).add(tack,cap((0,.28,1.43),(0,.3,1.52),.07,.04),.03).add(tack,cap((0,-.24,1.43),(0,-.28,1.54),.10,.05,(.7,1,1)),.03)
    return F
def ride(j_kw=None,h=1.50,**k):
    """骑手关节：骨盆在马鞍上，双脚在马镫"""
    d=dict(pel=(0,.02,h),fl=(-.36,.16),fr=(.36,.16),flz=.78,frz=.78); d.update(k); j=joints(**d)
    for q,sx in(('l',-1),('r',1)):
        j['k'+q],j['f'+q]=ik(j['p'+q],j['f'+q],.43,.43,(sx*.9,1,.3))
    return j
# ---------- Blender ----------
_M={}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _M.clear(); PUFFS.clear(); SMK.clear()
def mat(name,col,rough=.8,metal=0,var=.18,scale=14,rnd=.18,emit=0,sss=0,bump=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N.get('Principled BSDF')
    c=A([(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in [int(col[i:i+2],16)/255 for i in(1,3,5)]])
    tc=N.new('ShaderNodeTexCoord'); nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=scale; nz.inputs['Detail'].default_value=5; L.new(tc.outputs['Object'],nz.inputs['Vector'])
    oi=N.new('ShaderNodeObjectInfo'); r=N.new('ShaderNodeMath'); r.operation='MULTIPLY_ADD'; r.inputs[1].default_value=2*rnd; r.inputs[2].default_value=1-rnd; L.new(oi.outputs['Random'],r.inputs[0])
    q=N.new('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=4*var; q.inputs[2].default_value=1-2*var; L.new(nz.outputs[0],q.inputs[0])
    w=N.new('ShaderNodeMath'); w.operation='MULTIPLY'; L.new(r.outputs[0],w.inputs[0]); L.new(q.outputs[0],w.inputs[1])
    mx=N.new('ShaderNodeVectorMath'); mx.operation='SCALE'; mx.inputs[0].default_value=tuple(c); L.new(w.outputs[0],mx.inputs['Scale']); L.new(mx.outputs[0],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if sss: b.inputs['Subsurface Weight'].default_value=sss
    if emit: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=emit
    if bump:
        bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02; L.new(nz.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    m.use_backface_culling=False; _M[name]=m; return m
def mats(d):
    for k,v in d.items(): mat(k,*((v,) if isinstance(v,str) else (v[0],)),**({} if isinstance(v,str) else v[1]))
def me(name,parts,smooth=True,flat=()):
    vs=[];li=[];ls=[];mi=[];sm=[];o=0;slots=[];lc=0
    for m,v,f in parts:
        if m not in slots: slots.append(m)
        s=slots.index(m); vs.append(np.asarray(v,float)); 
        if isinstance(f,np.ndarray):
            li.append((f+o).ravel()); n=len(f); ls.append(np.full(n,f.shape[1])); mi.append(np.full(n,s)); sm.append(np.full(n,m not in flat))
        else:
            for q in f: li.append(A(q)+o)
            n=len(f); ls.append(A([len(q) for q in f])); mi.append(np.full(n,s)); sm.append(np.full(n,(m not in flat) and n>8))
        o+=len(v)
    vs=np.concatenate(vs); li=np.concatenate(li); ls=np.concatenate(ls); mi=np.concatenate(mi); sm=np.concatenate(sm)
    M=bpy.data.meshes.new(name); M.vertices.add(len(vs)); M.vertices.foreach_set('co',vs.astype(np.float32).ravel())
    M.loops.add(len(li)); M.loops.foreach_set('vertex_index',li.astype(np.int32)); M.polygons.add(len(ls))
    M.polygons.foreach_set('loop_start',np.concatenate([[0],np.cumsum(ls)[:-1]]).astype(np.int32))
    for s in slots: M.materials.append(_M[s])
    M.polygons.foreach_set('material_index',mi.astype(np.int32)); M.polygons.foreach_set('use_smooth',(sm if smooth else sm*0).astype(bool)); M.update(calc_edges=True); return M
def put(M,x,y,z,rz=0,s=1,rx=0,ry=0):
    o=bpy.data.objects.new(M.name,M); o.location=(x,y,z); o.rotation_euler=(rx,ry,rz); o.scale=(s,s,s) if np.isscalar(s) else s
    bpy.context.scene.collection.objects.link(o); return o
def ground(h,cam,mat_,ang=(-.9,.9),yaw=0,r0=.6,r1=3000,na=620,nr=520,uvc=None):
    a=np.linspace(ang[0],ang[1],na)+yaw; r=r0*(r1/r0)**(np.linspace(0,1,nr)); R,Aa=np.meshgrid(r,a,indexing='ij')
    x=cam[0]+np.sin(Aa)*R; y=cam[1]+np.cos(Aa)*R; z=h(x,y); v=np.stack([x,y,z],-1).reshape(-1,3)
    i=np.arange(nr-1)[:,None]*na+np.arange(na-1); i=i.ravel(); f=np.stack([i,i+1,i+na+1,i+na],1)[:,::-1]
    M=me('ground',[(mat_,v,f)]); return put(M,0,0,0)
def grass(name,mat_,n=900,size=1.5,hgt=.35,w=.012,seed=0,bend=.5):
    r=np.random.default_rng(seed); p=r.random((n,2))*size-size/2; a=r.random(n)*6.28; hh=hgt*(.4+.9*r.random(n)); b=r.random(n)*6.28; be=bend*hh*r.random(n)
    c=np.stack([np.cos(a),np.sin(a)],1)*w; d=np.stack([np.cos(b),np.sin(b)],1)*be[:,None]
    z=np.zeros(n); v=np.stack([np.c_[p-c,z-.03],np.c_[p+c,z-.03],np.c_[p+d*.35+c*.7,hh*.6],np.c_[p+d*.35-c*.7,hh*.6],np.c_[p+d,hh]],1).reshape(-1,3)
    i=np.arange(n)[:,None]*5; q=[(m) for m in (i+A([0,1,2,3])).tolist()]+[(m) for m in (i+A([3,2,4])).tolist()]
    return me(name,[(mat_,v,q)],smooth=False)
PUFFS=[]; SMK={}
def smokem(name,col=(.9,.9,.9),a=.6,sh=(.35,.35,.4),fire=0,k=2.0,soft=.35,rim=1.,e=1.): SMK[name]=dict(col=col,a=a,sh=sh,fire=fire,k=k,soft=soft,rim=rim,e=e)
def puff(mat_,x,y,z,rx,ry=None,rz=None,a=1.): PUFFS.append([mat_,float(x),float(y),float(z),float(rx),float(rz or rx),float(a)])
def light(kind,loc=(0,0,0),dir_=None,col=(1,1,1),e=1,size=.05):
    l=bpy.data.lights.new('l',kind); l.color=col; l.energy=e
    if kind=='SUN': l.angle=size
    else: l.shadow_soft_size=size
    o=bpy.data.objects.new('l',l); o.location=loc
    if dir_ is not None:
        from mathutils import Vector; o.rotation_euler=Vector(dir_).to_track_quat('-Z','Y').to_euler()
    bpy.context.scene.collection.objects.link(o); return o
def world(hor,zen,gnd,sun=None,glow=(0,0,0),pw=6,k=1):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; nt=w.node_tree; N=nt.nodes; L=nt.links; bg=N['Background']; bg.inputs[1].default_value=k
    g=N.new('ShaderNodeNewGeometry'); sp=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Incoming'],sp.inputs[0])
    r=N.new('ShaderNodeValToRGB'); mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=1; mr.inputs[2].default_value=-1; L.new(sp.outputs[2],mr.inputs[0]); L.new(mr.outputs[0],r.inputs[0])
    e=r.color_ramp.elements; e[0].position=.0; e[0].color=(*gnd,1); e[1].position=1; e[1].color=(*zen,1); q=e.new(.49); q.color=(*gnd,1); q=e.new(.52); q.color=(*hor,1); q=e.new(.72); q.color=tuple(A(hor)*.45+A(zen)*.55)+(1,)
    last=r.outputs[0]
    if sun is not None:
        d=N.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; L.new(g.outputs['Incoming'],d.inputs[0]); d.inputs[1].default_value=tuple(-nrm(sun)); m=N.new('ShaderNodeMath'); m.operation='MAXIMUM'; m.inputs[1].default_value=0; L.new(d.outputs['Value'],m.inputs[0])
        p=N.new('ShaderNodeMath'); p.operation='POWER'; p.inputs[1].default_value=pw; L.new(m.outputs[0],p.inputs[0]); s=N.new('ShaderNodeVectorMath'); s.operation='SCALE'; s.inputs[0].default_value=glow; L.new(p.outputs[0],s.inputs['Scale'])
        a=N.new('ShaderNodeVectorMath'); a.operation='ADD'; L.new(last,a.inputs[0]); L.new(s.outputs[0],a.inputs[1]); last=a.outputs[0]
    L.new(last,bg.inputs[0])
def camera(loc,look,lens=35,dof=None,fstop=2.8):
    from mathutils import Vector
    c=bpy.data.cameras.new('c'); c.lens=lens; c.sensor_width=36; c.clip_end=20000; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if dof: c.dof.use_dof=True; c.dof.focus_distance=dof; c.dof.aperture_fstop=fstop
    bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o; return o
def render(name,w=1000,h=420,spp=24,mist=(5,1500),bounces=4,vb=2,meta=None,out='/tmp/r'):
    s=bpy.context.scene; s.render.engine='CYCLES'; cy=s.cycles; cy.device='CPU'; cy.samples=spp; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'
    cy.max_bounces=bounces; cy.diffuse_bounces=2; cy.glossy_bounces=2; cy.volume_bounces=vb; cy.transparent_max_bounces=12; cy.sample_clamp_indirect=4; cy.caustics_reflective=False; cy.caustics_refractive=False
    s.render.film_transparent=True; s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.render.use_persistent_data=False
    vl=s.view_layers[0]; vl.use_pass_mist=True; s.world.mist_settings.start=mist[0]; s.world.mist_settings.depth=mist[1]; s.world.mist_settings.falloff='LINEAR'
    im=s.render.image_settings; 
    try: im.media_type='MULTI_LAYER_IMAGE'
    except Exception: pass
    im.file_format='OPEN_EXR_MULTILAYER'; im.color_depth='32'
    os.makedirs(out,exist_ok=True); s.render.filepath=f'{out}/{name}.exr'; t=time.time(); bpy.ops.render.render(write_still=True)
    c=s.camera; mw=c.matrix_world.to_3x3()
    json.dump(dict(R=[list(r) for r in mw],loc=list(c.location),lens=c.data.lens,w=w,h=h,mist=mist,puffs=PUFFS,smk=SMK,**(meta or {})),open(f'{out}/{name}.json','w'))
    print(f'[{name}] {w}x{h}@{spp} {time.time()-t:.1f}s objs={len(bpy.data.objects)}',flush=True)
