"""士兵几何：真人体 + 制服 + 装备。每个部件 = (V, F, 每角UV, 每点骨骼权重, 图集分区)"""
from numba import njit
import sys; sys.path.insert(0,'/home/user/total-war/assets-src'); sys.path.insert(0,'/home/user/total-war/art')
from mh import *; import math
from noise2 import vnoise,fbm
BN=['hips','spine','chest','neck','head','clavL','uarmL','farmL','handL','clavR','uarmR','farmR','handR','thighL','shinL','footL','thighR','shinR','footR','weapon','tailL','tailR']
BI={n:i for i,n in enumerate(BN)}; NB=len(BN)
PAR=[-1,0,1,2,3,2,5,6,7,2,9,10,11,0,13,14,0,16,17,2,0,0]
def bmap(n):
    s='L' if n.endswith('.L') else 'R' if n.endswith('.R') else ''; b=n.split('.')[0]
    if b in('root','pelvis'): return 'hips'
    if b in('spine05','spine04','spine03'): return 'spine'
    if b in('spine02','spine01','breast'): return 'chest'
    if b.startswith('neck'): return 'neck'
    if b.startswith('clavicle') or b.startswith('shoulder'): return 'clav'+s
    if b.startswith('upperarm'): return 'uarm'+s
    if b.startswith('lowerarm'): return 'farm'+s
    if b.startswith(('wrist','metacarpal','finger')): return 'hand'+s
    if b.startswith('upperleg'): return 'thigh'+s
    if b.startswith('lowerleg'): return 'shin'+s
    if b.startswith(('foot','toe')): return 'foot'+s
    return 'head'
V0,F0,G0,B0,W0=human(); N0=len(V0)
WT=np.zeros((N0,NB))
for b,l in W0.items():
    for i,w in l: WT[int(i),BI[bmap(b)]]+=w
WT/=np.maximum(WT.sum(1,keepdims=True),1e-9)
b0=lambda n,e=0:np.array(B0[n][e])
RJ=np.zeros((NB,3))
def _s(n,v): RJ[BI[n]]=v
_s('hips',(0,.90,0)); _s('spine',b0('spine04')); _s('chest',b0('spine02')); _s('neck',b0('neck01')); _s('head',b0('head'))
for s in 'LR':
    _s('clav'+s,b0('clavicle.'+s)); _s('uarm'+s,b0('upperarm01.'+s)); _s('farm'+s,b0('lowerarm01.'+s)); _s('hand'+s,b0('wrist.'+s)); _s('thigh'+s,b0('upperleg01.'+s)); _s('shin'+s,b0('lowerleg01.'+s)); _s('foot'+s,b0('foot.'+s)); sx=1 if s=='L' else -1; _s('tail'+s,(sx*.07,.98,-.11))
_s('weapon',(0,0,0))
# ---- 图集分区 (x,y,w,h) ----
REG=dict(torso=(0,0,.5,.375),armL=(.5,0,.25,.3),armR=(.75,0,.25,.3),legL=(0,.375,.25,.35),legR=(.25,.375,.25,.35),head=(.5,.3,.3,.3),hat=(.8,.3,.2,.2),tail=(.5,.6,.2,.2),pack=(.7,.6,.3,.2),shoe=(0,.725,.2,.12),hand=(.2,.725,.12,.12),musket=(0,.86,.6,.14),misc=(.6,.8,.4,.2),collar=(.8,.5,.2,.1),plate=(.32,.725,.18,.12))
PAD=.012
class Part:
    def __init__(s,name,V,F,UV,W,reg): s.name=name; s.V=np.asarray(V,float); s.F=F; s.UV=UV; s.W=np.asarray(W,float); s.reg=reg
def one(b,n): w=np.zeros((n,NB)); w[:,BI[b]]=1; return w
def sub(faces,V=V0,W=WT):
    ids=sorted({i for f in faces for i in f}); m={i:k for k,i in enumerate(ids)}; return V[ids].copy(),[[m[i] for i in f] for f in faces],W[ids].copy(),ids
def adj(F,n):
    a=[set() for _ in range(n)]
    for f in F:
        for i in range(len(f)): a[f[i]].add(f[i-1]); a[f[i-1]].add(f[i])
    return a
def bound(F):
    from collections import Counter
    c=Counter(); 
    for f in F:
        for i in range(len(f)): c[tuple(sorted((f[i-1],f[i])))]+=1
    e=[k for k,v in c.items() if v==1]; return e,{i for k in e for i in k}
def smooth(V,F,it=5,l=.5,fix=(),mask=None):
    a=adj(F,len(V)); V=V.copy(); mx=max(map(len,a)); I=np.array([list(x)+[i]*(mx-len(x)) for i,x in enumerate(a)]); k=np.array([[1]*len(x)+[0]*(mx-len(x)) for x in a],float); d=np.maximum(k.sum(1,keepdims=True),1)
    fx=np.zeros(len(V),bool); fx[list(fix)]=1
    for _ in range(it):
        A=(V[I]*k[...,None]).sum(1)/d; m=l if mask is None else (l*mask)[:,None]; N=V+(A-V)*m; N[fx]=V[fx]; V=N
    return V
@njit(cache=True)
def _nrm(V,I,S,N):
    for k in range(len(S)-1):
        a,b=S[k],S[k+1]
        for i in range(a+1,b-1):
            p=V[I[a]]; q=V[I[i]]; r=V[I[i+1]]; x0,x1,x2=q[0]-p[0],q[1]-p[1],q[2]-p[2]; y0,y1,y2=r[0]-p[0],r[1]-p[1],r[2]-p[2]; n0,n1,n2=x1*y2-x2*y1,x2*y0-x0*y2,x0*y1-x1*y0
            for j in range(a,b):
                d=False
                for h in range(a,j): d=d or I[h]==I[j] # 同一面里重复的点只加一次
                if not d: N[I[j],0]+=n0; N[I[j],1]+=n1; N[I[j],2]+=n2
def normals(V,F):
    N=np.zeros_like(V,dtype=float); V=np.ascontiguousarray(V,float)
    if len(F): _nrm(V,np.concatenate([np.asarray(f,np.int64) for f in F]),np.r_[0,np.cumsum([len(f) for f in F])].astype(np.int64),N)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def subdiv(V,F,W,lv=1):
    import bpy
    m=bpy.data.meshes.new('t'); m.from_pydata(V.tolist(),[],[list(map(int,f)) for f in F]); m.update(); o=bpy.data.objects.new('t',m); bpy.context.scene.collection.objects.link(o)
    for b in range(NB): 
        g=o.vertex_groups.new(name=str(b)); 
        for i in np.where(W[:,b]>1e-4)[0]: g.add([int(i)],float(W[i,b]),'REPLACE')
    s=o.modifiers.new('s','SUBSURF'); s.levels=lv; s.render_levels=lv; s.boundary_smooth='PRESERVE_CORNERS'; dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); q=e.to_mesh(); n=len(q.vertices); P=np.zeros(n*3); q.vertices.foreach_get('co',P); w=np.zeros((n,NB))
    for i,v in enumerate(q.vertices):
        for g in v.groups: w[i,g.group]=g.weight
    f=[list(p.vertices) for p in q.polygons]; bpy.data.objects.remove(o); w/=np.maximum(w.sum(1,keepdims=True),1e-9); return P.reshape(-1,3),f,w
def cyl_uv(V,F,ax_a,ax_b,reg,front,flip=False,mid=None,v0=None,v1=None):
    """沿 a->(mid)->b 轴展开圆柱UV；front=角度零方向"""
    pts=[np.array(ax_a,float)]+([np.array(mid,float)] if mid is not None else [])+[np.array(ax_b,float)]; L=[np.linalg.norm(pts[i+1]-pts[i]) for i in range(len(pts)-1)]; tot=sum(L)
    best=np.full(len(V),1e9); T=np.zeros(len(V)); A=np.zeros(len(V)); acc=0
    for i in range(len(pts)-1):
        d=(pts[i+1]-pts[i])/L[i]; t=(V-pts[i])@d; tc=np.clip(t,-.3 if i==0 else 0,L[i]+(.3 if i==len(pts)-2 else 0)); r=V-pts[i]-tc[:,None]*d; ds=np.linalg.norm(r,axis=1); f=np.array(front,float); f=f-d*(f@d); f/=np.linalg.norm(f); g=np.cross(d,f); an=np.arctan2(r@g,r@f); m=ds<best; best=np.where(m,ds,best); T=np.where(m,acc+tc,T); A=np.where(m,an,A); acc+=L[i]
    v=(T-(v0 if v0 is not None else T.min()))/((v1 if v1 is not None else T.max())-(v0 if v0 is not None else T.min())); u=A/(2*np.pi)+.5; X,Y,w,h=REG[reg]; UV=[]
    for f in F:
        uu=u[f].copy(); 
        if uu.max()-uu.min()>.5: uu[uu<.5]+=1
        if uu.mean()>1.02: uu-=1
        UV.append(np.c_[X+PAD+(w-2*PAD)*(.03+.94*uu/1.0*.97),Y+PAD+(h-2*PAD)*np.clip(v[f],0,1)])
    return UV
def planar_uv(V,F,reg,ax=(0,1),box=None,sub_=(0,0,1,1)):
    X,Y,w,h=REG[reg]; X+=w*sub_[0]; Y+=h*sub_[1]; w*=sub_[2]; h*=sub_[3]; p=.006; P=V[:,list(ax)]; lo,hi=(P.min(0),P.max(0)) if box is None else (np.array(box[0]),np.array(box[1])); q=(P-lo)/np.maximum(hi-lo,1e-6); q[:,1]=1-q[:,1]
    return [np.c_[X+p+(w-2*p)*q[f][:,0],Y+p+(h-2*p)*q[f][:,1]] for f in F]
def hem(V,F,W,n_in=.014,sel=None):
    """给敞口加内折边，避免看到纸片厚度"""
    e,bv=bound(F); N=normals(V,F); m={}; V=list(V); W=list(W); F=[list(f) for f in F]; fe={}
    for f in F:
        for i in range(len(f)): fe[(f[i-1],f[i])]=1
    for a,b in e:
        if sel is not None and not(sel(V[a]) and sel(V[b])): continue
        if (a,b) not in fe: a,b=b,a
        for i in(a,b):
            if i not in m: m[i]=len(V); V.append(np.asarray(V[i])-N[i]*n_in+np.array([0,.012,0])*(1 if V[i][1]<1.2 else 0)); W.append(W[i])
        F.append([b,a,m[a],m[b]])
    return np.array(V),F,np.array(W)
TF=[f for f,g in zip(F0,G0) if g=='helper-tights']; BF=[f for f,g in zip(F0,G0) if g=='body']
cen=lambda f:V0[f].mean(0)
armw=WT[:,[BI[x] for x in('uarmL','farmL','handL','uarmR','farmR','handR')]].sum(1)
def wrinkle(V,sd,amp,fx=9,fy=26):
    return amp*(fbm(V[:,0]*fx+V[:,2]*fx*.8+sd,V[:,1]*fy+V[:,0]*6+sd*2,4,s=sd)-.5)*2
def nearestW(P,k=6,body=True):
    from scipy.spatial import cKDTree
    ids=np.array(sorted({i for f in TF for i in f})); t=cKDTree(V0[ids]); d,i=t.query(P,k=k); w=1/(d+1e-3)**2; w/=w.sum(1,keepdims=True); return (WT[ids[i]]*w[...,None]).sum(1)
def coat(kind='fr'):
    waist=lambda x,z:.985-(.018 if z<0 else 0)
    f=[q for q in TF if (cen(q)[1]>waist(cen(q)[0],cen(q)[2]) or armw[q].mean()>.5)]
    V,F,W,ids=sub(f); e,bv=bound(F); aw=armw[ids]
    V,F,W=subdiv(V,F,W,1); aw=W[:,[BI[x] for x in('uarmL','farmL','handL','uarmR','farmR','handR')]].sum(1); e,bv=bound(F)
    for i in bv:
        if V[i][1]<1.05 and abs(V[i][0])<.3: V[i][1]=.978-(.02 if V[i][2]<-.02 else 0)
    V=smooth(V,F,10,.6,bv,1-.75*aw); N=normals(V,F); t=aw; y=V[:,1]
    off=.017*(1-t)+.014*t; chest=np.exp(-((y-1.20)/.10)**2)*np.clip(V[:,2]*8,0,1)*(1-t)*.012; off=off+chest
    # 肘部褶皱与袖口
    for s,sx in(('L',1),('R',-1)):
        el=RJ[BI['farm'+s]]; wr=RJ[BI['hand'+s]]; d=np.linalg.norm(V-el,axis=1); off=off+t*np.exp(-(d/.10)**2)*wrinkle(V,3+sx,.007,16,30); d2=np.linalg.norm(V-wr,axis=1); off=off+t*np.exp(-(d2/.055)**2)*.007
    off=off+(1-t)*wrinkle(V,11,.0035,6,20)*np.clip((1.18-y)/.12,.2,1)
    V=V+N*off[:,None]; V,F,W=hem(V,F,W)
    isarm=lambda q:W[q][:,[BI[x] for x in('uarmL','farmL','handL','uarmR','farmR','handR')]].sum(1).mean()>.5
    P=[]
    for nm,sel in(('torso',lambda q:not isarm(q)),('armL',lambda q:isarm(q) and V[q][:,0].mean()>0),('armR',lambda q:isarm(q) and V[q][:,0].mean()<0)):
        ff=[q for q in F if sel(q)]; v,g,w,_=sub(ff,V,W)
        if nm=='torso': uv=cyl_uv(v,g,(0,.95,-.01),(0,1.42,-.01),'torso',(0,0,1),v0=0,v1=.53); uv=[np.c_[a[:,0],2*REG['torso'][1]+REG['torso'][3]-a[:,1]] for a in uv]
        else: s=nm[-1]; uv=cyl_uv(v,g,RJ[BI['uarm'+s]],RJ[BI['hand'+s]],nm,(0,0,1),mid=RJ[BI['farm'+s]],v0=-.06,v1=.60)
        P.append(Part(nm,v,g,uv,w,nm))
    return P
def trousers(loose=1.,lo=.055):
    f=[q for q in TF if .05<cen(q)[1]<1.03 and armw[q].mean()<.4]; V,F,W,_=sub(f); V,F,W=subdiv(V,F,W,1); e,bv=bound(F); V=smooth(V,F,9,.6,bv); N=normals(V,F); y=V[:,1]; off=np.full(len(V),.008)
    for s in 'LR':
        k=RJ[BI['shin'+s]]; an=RJ[BI['foot'+s]]; m=(V[:,0]*(1 if s=='L' else -1)>0); d=an-k; L=np.linalg.norm(d); d/=L; tt=(V-k)@d; r=V-k-tt[:,None]*d; rl=np.linalg.norm(r,axis=1); z=np.clip(tt/L,0,1.1); tr=.068+.006*z; w=np.clip((tt+.02)/.10,0,1)*loose; V=np.where((m&(y<.60))[:,None],V+r/np.maximum(rl,1e-4)[:,None]*(np.maximum(tr-rl,0)*w)[:,None],V)
        off=off+m*np.exp(-((y-k[1])/.07)**2)*wrinkle(V,21,.007,14,34)+m*np.exp(-((y-.12)/.06)**2)*wrinkle(V,25,.008,10,40)+m*np.exp(-((y-.80)/.06)**2)*wrinkle(V,29,.005,12,30)
    V=V+N*off[:,None]; e,bv=bound(F); 
    # 裤脚收成平整的环
    lo_=[i for i in bv if V[i][1]<.25]; nb={i:[] for i in lo_}
    for p,q in e:
        if p in nb and q in nb: nb[p].append(q); nb[q].append(p)
    for _ in range(30):
        N2={i:(V[i]*.5+np.mean([V[j] for j in nb[i]],0)*.5) if nb[i] else V[i] for i in lo_}
        for i in lo_: V[i]=N2[i]
    for i in lo_: V[i][1]=lo+.010+.30*max(0,V[i][2]-.02)
    V,F,W=hem(V,F,W,sel=lambda p:p[1]<.3); P=[]
    for s,sx in(('L',1),('R',-1)):
        ff=[q for q in F if V[q][:,0].mean()*sx>=0]; v,g,w,_=sub(ff,V,W); uv=cyl_uv(v,g,RJ[BI['thigh'+s]]+[0,.12,0],RJ[BI['foot'+s]],'leg'+s,(0,0,1),mid=RJ[BI['shin'+s]],v0=0,v1=.98); P.append(Part('leg'+s,v,g,uv,w,'leg'+s))
    return P
def shoes(boot=False):
    P=[]
    for s,sx in(('L',1),('R',-1)):
        top=.47 if boot else .125; f=[q for q in TF if cen(q)[1]<top and cen(q)[0]*sx>0]; V,F,W,_=sub(f); e,bv=bound(F); V,F,W=subdiv(V,F,W,1); e,bv=bound(F); V=smooth(V,F,4,.5,bv); N=normals(V,F); V=V+N*(.007 if not boot else .010); V[:,1]=np.where(V[:,1]<.012,np.where(V[:,2]<.03,-.004,0.002),V[:,1])
        if boot: P.append(Part('boot'+s,V,F,cyl_uv(V,F,(RJ[BI['shin'+s]]),RJ[BI['foot'+s]]-[0,.07,0],'leg'+s,(0,0,1)),W,'leg'+s))
        else: P.append(Part('shoe'+s,V,F,planar_uv(V,F,'shoe',(2,1),sub_=(0 if sx>0 else .5,0,.5,1)),W,'shoe'))
    return P
def rodr(ax,a):
    ax=np.asarray(ax,float)/np.linalg.norm(ax); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
def curl(V):
    """手指握拢"""
    V=V.copy()
    for s in 'LR':
        ch=[]
        for fi in range(2,6): ch.append([f'finger{fi}-{k}.{s}' for k in(1,2,3)])
        ch.append([f'finger1-{k}.{s}' for k in(1,2,3)])
        kn=b0('finger2-1.'+s)-b0('finger5-1.'+s); kn/=np.linalg.norm(kn); fd=b0('finger3-1.'+s,1)-b0('wrist.'+s); fd/=np.linalg.norm(fd); 
        for fi,c in enumerate(ch):
            for k,b in enumerate(c):
                ax=kn*(-1 if s=='L' else 1); ang=[.76,.88,.50][k]-.05*(fi==0) # 往掌心弯：左手绕 -拇指轴，右手绕 +拇指轴
                if fi==4: ax=np.cross(kn,fd)+ax*[.0,.35,.5][k]; ang=[.34,.46,.40][k] # 拇指从对面搭过来，扣住握把
                R=rodr(ax,ang)
                kids=c[k:]; w=np.zeros(len(V))
                for q in kids:
                    for i,x in W0.get(q,[]): w[int(i)]+=x
                # 父关节当前位置：由已旋转的顶点近似
                S=np.array([V[int(i)] for i,x in W0.get(b,[])]); o=HJ[b]; V=V+w[:,None]*(((V-o)@R.T)+o-V)
                for q in c[k+1:]: HJ[q]=(HJ[q]-o)@R.T+o
    return V
HJ={k:np.array(v[0]) for k,v in B0.items()}
VC=curl(V0)
def hands():
    P=[]
    for s,sx in(('L',1),('R',-1)):
        wr=RJ[BI['hand'+s]]; f=[q for q in BF if WT[q][:,BI['hand'+s]].mean()>.55]; V,F,W,_=sub(f,VC); P.append(Part('hand'+s,V,F,planar_uv(V,F,'hand',(0,1),sub_=(0 if sx>0 else .5,0,.5,1)),one('hand'+s,len(V)),'hand'))
    return P
def head():
    f=[q for q in BF if WT[q][:,BI['head']].mean()+WT[q][:,BI['neck']].mean()>.55 and cen(q)[1]>1.36 and np.abs(V0[q][:,0]).max()<.12]; 
    ins=[q for q in f if not(abs(cen(q)[0])<.03 and cen(q)[2]<.115 and 1.49<cen(q)[1]<1.55 and False)]; V,F,W,_=sub(ins); P=[Part('head',V,F,cyl_uv(V,F,(0,1.68,.05),(0,1.36,.03),'head',(0,0,1),v0=0,v1=.32),W,'head')]
    for s in 'lr':
        fe=[q for q,g in zip(F0,G0) if g==f'helper-{s}-eye']; V,F,W,_=sub(fe); X,Y,w,h=REG['plate']; c=V.mean(0); r=np.abs(V-c).max(); uv=[np.c_[X+w*(.85+(V[q][:,0]-c[0])/r*.10),Y+h*(.2-(V[q][:,1]-c[1])/r*.15)] for q in F]; P.append(Part('eye'+s,V,F,uv,one('head',len(V)),'plate'))
    return P
def lathe(prof,n=20,sx=1,sz=1):
    V=[];F=[]
    for r,y in prof:
        for j in range(n): a=2*math.pi*j/n; V.append((r*math.sin(a)*sx,y,r*math.cos(a)*sz))
    for i in range(len(prof)-1):
        for j in range(n): F.append([i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j])
    return np.array(V),F
def grid(fn,nu,nv,flip=False):
    V=[fn(i/nu,j/nv) for i in range(nu+1) for j in range(nv+1)]; F=[[i*(nv+1)+j,(i+1)*(nv+1)+j,(i+1)*(nv+1)+j+1,i*(nv+1)+j+1] for i in range(nu) for j in range(nv)]
    if flip: F=[f[::-1] for f in F]
    return np.array(V,float),F
def box(c,h,R=np.eye(3),bev=0):
    s=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],float); V=s*np.array(h); F=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]
    return V@np.asarray(R).T+np.array(c),F
def tubeg(pts,rad,n=8,cap=True):
    pts=np.array(pts,float); rad=np.broadcast_to(np.array(rad,float).reshape(-1,*([1] if np.ndim(rad)<2 else [2])) if np.ndim(rad) else np.array([[rad]]),(len(pts),1 if np.ndim(rad)<2 else 2)); V=[];F=[]; up=None
    for i,p in enumerate(pts):
        d=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]; d=d if np.linalg.norm(d)>1e-6 else pts[min(i+1,len(pts)-1)]-p; d=d if np.linalg.norm(d)>1e-6 else (dl if i else np.array([0,1.,0])); d=d/np.linalg.norm(d); dl=d; u=np.cross([0,1,0.] if abs(d[1])<.9 else [0,0,1.],d) if up is None else up-d*(up@d); u/=np.linalg.norm(u); up=u; w=np.cross(d,u); ra=rad[i][0]; rb=rad[i][-1]
        for j in range(n): a=2*math.pi*j/n; V.append(p+ra*math.cos(a)*u+rb*math.sin(a)*w)
    for i in range(len(pts)-1):
        for j in range(n): F.append([i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j])
    if cap: F.append(list(range(n))[::-1]); F.append([(len(pts)-1)*n+j for j in range(n)])
    return np.array(V),F
HC=np.array([0,1.60,.045]) # 头顶帽座中心
def hat(kind):
    P=[]; tilt=rodr((1,0,0),-.06); pl=lambda V:(V@tilt.T)+HC
    def L(name,prof,n=22,sx=.90,sz=1.12,reg='hat',v0=None,v1=None): V,F=lathe(prof,n,sx,sz); uv=cyl_uv(V,F,(0,.32,0),(0,-.05,0),reg,(0,0,1),v0=0,v1=.37); P.append(Part(name,pl(V),F,uv,one('head',len(V)),reg))
    if kind=='shako_fr':
        L('hat',[(.094,-.035),(.100,-.035),(.101,-.012),(.100,.03),(.106,.11),(.117,.175),(.119,.19),(.114,.194),(0,.186)])
        V,F=grid(lambda u,v:((lambda a,r:(math.sin(a)*r*.92,-.028-.020*v-.012*v*math.cos(a*1.3),math.cos(a)*r*1.12))((u-.5)*2.5,.098+.052*v*math.cos((u-.5)*2.1))),12,3); P.append(Part('visor',pl(V),F,planar_uv(V,F,'hat',(0,2),sub_=(.0,.92,.3,.08)),one('head',len(V)),'hat'))
        V,F=lathe([(0,-.02),(.017,-.012),(.022,.006),(.017,.024),(0,.031)],10); P.append(Part('pom',pl(V+[0,.212,.122]),F,planar_uv(V,F,'hat',(0,1),sub_=(.35,.93,.15,.07)),one('head',len(V)),'hat'))
    elif kind=='shako_br':
        L('hat',[(.094,-.035),(.100,-.035),(.102,-.01),(.101,.05),(.101,.12),(.099,.133),(.090,.137),(0,.134)])
        V,F=grid(lambda u,v:((lambda a:(math.sin(a)*(.106)*.92,.06+.125*v*math.cos(a*.95)**.5,math.cos(a)*(.106)*1.13+.003))((u-.5)*2.6)),14,5); P.append(Part('front',pl(V),F,[a for a in planar_uv(V,F,'hat',(0,1),box=((-.13,-.06),(.13,.20)),sub_=(.28,.14,.44,.72))],one('head',len(V)),'hat'))
        V,F=grid(lambda u,v:((lambda a,r:(math.sin(a)*r*.92,-.028-.018*v-.010*v*math.cos(a*1.3),math.cos(a)*r*1.12))((u-.5)*2.4,.098+.045*v*math.cos((u-.5)*2.1))),12,3); P.append(Part('visor',pl(V),F,planar_uv(V,F,'hat',(0,2),sub_=(.0,.92,.3,.08)),one('head',len(V)),'hat'))
        V,F=tubeg([(-.099,.08,.03),(-.103,.15,.032),(-.106,.21,.035),(-.106,.255,.037)],[.013,.019,.021,.006],8); P.append(Part('plume',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=(.35,.93,.15,.07)),one('head',len(V)),'hat'))
    elif kind=='bear':
        V,F=lathe([(.100,-.035),(.122,-.02),(.130,.05),(.133,.13),(.125,.20),(.095,.245),(.045,.262),(0,.266)],22,.92,1.1); a=np.arctan2(V[:,0],V[:,2]); V=V*(1+.05*(fbm(a[:]*3+V[:,1]*9,V[:,1]*30,3)-.5)*2)[:,None]*1.0; P.append(Part('hat',pl(V),F,cyl_uv(V,F,(0,.32,0),(0,-.05,0),'hat',(0,0,1),v0=0,v1=.37),one('head',len(V)),'hat'))
        V,F=tubeg([(-.122,.03,.03),(-.140,.12,.03),(-.146,.22,.03),(-.140,.27,.03)],[.014,.022,.024,.006],8); P.append(Part('plume',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=(.35,.93,.15,.07)),one('head',len(V)),'hat'))
    elif kind=='helm':
        L('hat',[(.097,-.045),(.104,-.045),(.106,-.02),(.104,.03),(.095,.075),(.072,.108),(.040,.126),(0,.131)])
        V,F=grid(lambda u,v:((lambda a,r:(math.sin(a)*r*.92,-.030-.016*v,math.cos(a)*r*1.12))((u-.5)*2.4,.100+.045*v*math.cos((u-.5)*2.1))),12,3); P.append(Part('visor',pl(V),F,planar_uv(V,F,'hat',(0,2),sub_=(.0,.92,.3,.08)),one('head',len(V)),'hat'))
        cr=[(0,.095,.105),(0,.150,.085),(0,.185,.03),(0,.175,-.04),(0,.135,-.09)]; V,F=tubeg(cr,[.012,.014,.014,.013,.010],8); P.append(Part('crest',pl(V),F,planar_uv(V,F,'hat',(2,1),sub_=(.55,.93,.2,.07)),one('head',len(V)),'hat'))
        mn=[(0,.196,.035),(0,.200,-.03),(0,.165,-.095),(0,.09,-.135),(0,-.01,-.150),(0,-.12,-.150)]; V,F=tubeg(mn,[.016,.022,.028,.032,.032,.010],8); P.append(Part('mane',pl(V),F,planar_uv(V,F,'hat',(2,1),sub_=(.78,.93,.2,.07)),one('head',len(V)),'hat'))
        V,F=tubeg([(-.104,.02,.04),(-.108,.10,.04),(-.110,.19,.04),(-.108,.24,.04)],[.008,.015,.017,.005],8); P.append(Part('plume',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=(.35,.93,.15,.07)),one('head',len(V)),'hat'))
    elif kind=='cap':
        L('hat',[(.094,-.035),(.100,-.035),(.101,0),(.103,.026),(.120,.058),(.123,.066),(.117,.074),(.06,.086),(0,.088)])
        V,F=grid(lambda u,v:((lambda a,r:(math.sin(a)*r*.92,-.028-.020*v-.012*v*math.cos(a*1.3),math.cos(a)*r*1.12))((u-.5)*2.5,.098+.048*v*math.cos((u-.5)*2.1))),12,3); P.append(Part('visor',pl(V),F,planar_uv(V,F,'hat',(0,2),sub_=(.0,.92,.3,.08)),one('head',len(V)),'hat'))
    elif kind=='bicorne':
        def fn(u,v): a=(u-.5)*math.pi*1.0; x=math.sin(a)*.215*(1-.28*v); return (x,-.02+.155*v*(math.cos(a)**.55 if abs(a)<1.57 else 0)-.03*abs(math.sin(a))**3,(.112*math.cos(a)**.8 if abs(a)<1.57 else 0)*(1-.22*v)+.012)
        for sg in(1,-1): V,F=grid(lambda u,v:(lambda p:(p[0],p[1]+(0 if sg>0 else .012),p[2]*sg))(fn(u,v)),18,5,flip=sg<0); P.append(Part('hat',pl(V),F,planar_uv(V,F,'hat',(0,1),box=((-.24,-.06),(.24,.17)),sub_=(0,0,1,.9)),one('head',len(V)),'hat'))
    return P
def collar(h=.055):
    V,F=lathe([(.066,0),(.074,0),(.074,h),(.068,h+.003),(.064,h-.004)],20,1.0,1.0); m=.5+.5*np.cos(np.arctan2(V[:,0],V[:,2])); V[:,1]-=m*.014; V=V+np.array([0,1.392,.018]); V[:,2]+=(V[:,1]-1.39)*.35; W=one('neck',len(V))*.6+one('chest',len(V))*.4; return [Part('collar',V,F,cyl_uv(V,F,(0,1.47,.02),(0,1.38,.01),'collar',(0,0,1),v0=0,v1=.10),W,'collar')]
def tails(lo=.70):
    P=[]
    for s,sx in(('L',1),('R',-1)):
        def fn(u,v): # u 从背中线到侧缝, v 从腰到下摆
            y=.985-(.985-lo)*v; a=(.03+u*(1.25-.55*v)); r=.118+.030*math.sin(min(v*1.5,1)*math.pi*.5)+.012*v; w=.004*math.sin(u*9+v*2)*v; return (sx*math.sin(a)*(r*1.18+w),y,-.012-math.cos(a)*(r+.018*math.sin(v*2.2)+w))
        V,F=grid(fn,6,8,flip=sx<0); W=one('tail'+s,len(V)); vv=np.clip((.985-V[:,1])/.12,0,1)[:,None]; W=W*vv+one('hips',len(V))*(1-vv); P.append(Part('tail'+s,V,F,planar_uv(V,F,'tail',(0,1),sub_=(0 if sx>0 else .5,0,.5,1)),W,'tail'))
    return P
def kilt(lo=.535):
    """苏格兰裙：绕腰一圈，下摆随两腿"""
    def fn(u,v):
        a=u*2*math.pi+math.pi; y=1.0-(1.0-lo)*v; pl=.006*math.sin(a*20)*v*(math.cos(a)<.45); r=.128+.062*v**.8+.030*math.sin(min(v*2.2,1)*math.pi*.5)+pl; return (math.sin(a)*r*1.16,y,-.006+math.cos(a)*r)
    V,F=grid(fn,40,7,flip=True); s=np.clip(V[:,0]/.16*.5+.5,0,1); s=s*s*(3-2*s); v=np.clip((.93-V[:,1])/.30,0,1)*.80; W=one('hips',len(V))*(1-v)[:,None]+one('thighL',len(V))*(v*s)[:,None]+one('thighR',len(V))*(v*(1-s))[:,None]
    return [Part('kilt',V,F,cyl_uv(V,F,(0,1.0,0),(0,lo,0),'tail',(0,0,1),v0=0,v1=1.0-lo),W,'tail')]
def pack(kind='fr'):
    P=[]; W=lambda V:one('chest',len(V)); c=np.array([0,1.185,-.190]); h=np.array([.165,.135,.062]); 
    V,F=lathe([(0,-1),(.94,-1),(1,-.92),(1,.92),(.94,1),(0,1)],24); a=np.arctan2(V[:,0],V[:,2]); r=np.hypot(V[:,0],V[:,2]); q=(np.abs(np.sin(a))**8+np.abs(np.cos(a))**8)**(-1/8); V=np.c_[np.sin(a)*q*r*h[0],V[:,1]*h[1],np.cos(a)*q*r*h[2]]*(1+.02*np.sin(V[:,1:2]*5+3)); P.append(Part('pack',V+c,F,cyl_uv(V,F,(0,.16,0),(0,-.16,0),'pack',(0,0,-1),v0=0,v1=.32),W(V),'pack'))
    V,F=tubeg([(x,1.352+(-.012 if abs(x)>.15 else 0),-.185) for x in np.linspace(-.20,.20,9)],[.030]+[.050]*7+[.030],12); V[:,1]+=.003*np.sin(V[:,0]*90); P.append(Part('roll',V,F,planar_uv(V,F,'misc',(0,1),sub_=(0,0,.5,.3)),W(V),'misc'))
    return P
def strap(pts,w,nm,reg_sub,th=.004):
    """贴身皮带：折线沿人体外轮廓"""
    from scipy.spatial import cKDTree
    return None
def acc(kind='fr'):
    P=[]; R=rodr((0,0,1),.10)
    V,F=box((-.165,.865,-.075),(.030,.055,.095),R); P.append(Part('cbox',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.5,0,.2,.3)),one('hips',len(V)),'misc'))
    V,F=tubeg([(.165,.93,-.06),(.195,.72,-.14),(.21,.55,-.19)],[(.017,.009),(.015,.008),(.008,.005)],6); P.append(Part('scab',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.72,0,.1,.3)),one('hips',len(V)),'misc'))
    if kind=='br':
        V,F=lathe([(0,-.05),(.075,-.05),(.082,-.03),(.082,.03),(.075,.05),(0,.05)],14); V=V@rodr((0,0,1),1.5).T@rodr((0,1,0),.25).T+[.205,.90,.01]; P.append(Part('canteen',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.84,0,.16,.3)),one('hips',len(V)),'misc'))
        V,F=box((.185,.86,-.09),(.020,.085,.09),rodr((0,0,1),-.12)); V=smooth(V,F,1,.1); P.append(Part('haver',V,F,planar_uv(V,F,'misc',(2,1),sub_=(0,.35,.25,.35)),one('hips',len(V)),'misc'))
    return P
# 武器：原点=右手握把处(枪颈), +y 枪口方向, +z 枪托下沿(扳机)方向反面
def musket(bay=True):
    P=[]; S=[(-.40,-.045),(-.39,-.047),(-.30,-.030),(-.18,-.012),(-.10,-.004),(0,0),(.10,.004),(.55,.010),(.94,.012)]; ry=[.036,.060,.052,.040,.026,.021,.023,.019,.014]; rx=[.014,.021,.021,.020,.018,.018,.021,.018,.014]
    pts=[(0,y,z) for y,z in S]; V=[];F=[]; n=10
    for (x,y,z),a,b in zip(pts,rx,ry):
        for j in range(n): t=2*math.pi*j/n; V.append((x+a*math.cos(t),y,z+b*math.sin(t)))
    for i in range(len(pts)-1):
        for j in range(n): F.append([i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n])
    F.append(list(range(n))); F.append([(len(pts)-1)*n+j for j in range(n)][::-1]); V=np.array(V); uvb=((-.42,-.09),(1.55,.09))
    U=lambda V,F:planar_uv(np.c_[V[:,1],V[:,2],V[:,0]],F,'musket',(0,1),box=uvb)
    P.append(Part('stock',V,F,U(V,F),one('weapon',len(V)),'musket'))
    V,F=tubeg([(0,.06,.024),(0,.30,.026),(0,1.10,.028)],[.0145,.013,.0105],8); P.append(Part('barrel',V,F,U(V,F),one('weapon',len(V)),'musket'))
    for y in(.36,.66,.90): V,F=tubeg([(0,y-.018,.016),(0,y+.018,.016)],[(.021,.026)],8); P.append(Part('band',V,F,U(V,F),one('weapon',len(V)),'musket'))
    V,F=box((.020,.075,.010),(.006,.055,.014)); P.append(Part('lock',V,F,U(V,F),one('weapon',len(V)),'musket')); V,F=box((.026,.055,.036),(.005,.010,.020),rodr((1,0,0),.4)); P.append(Part('cock',V,F,U(V,F),one('weapon',len(V)),'musket'))
    V,F=tubeg([(0,.075,-.022),(0,.055,-.045),(0,.0,-.045),(0,-.025,-.024)],.0045,5); P.append(Part('guard',V,F,U(V,F),one('weapon',len(V)),'musket'))
    V,F=tubeg([(0,.95,-.002),(0,1.08,-.002)],.004,5); P.append(Part('rod',V,F,U(V,F),one('weapon',len(V)),'musket'))
    if bay: V,F=tubeg([(.0,1.045,.028),(.0,1.095,.028)],.0165,8); P.append(Part('sock',V,F,U(V,F),one('weapon',len(V)),'musket')); V,F=tubeg([(0,1.09,.010),(0,1.12,.002),(0,1.30,.002),(0,1.52,.004)],[.006,.0105,.008,.001],3); P.append(Part('bay',V,F,U(V,F),one('weapon',len(V)),'musket'))
    return P
def sabre():
    P=[]; uvb=((-.42,-.09),(1.55,.09)); U=lambda V,F:planar_uv(np.c_[V[:,1]+.6,V[:,2],V[:,0]],F,'musket',(0,1),box=uvb)
    V,F=tubeg([(0,.06,0),(0,.5,.004),(0,.90,.0),(0,.98,-.006)],[(.0045,.018),(.004,.016),(.003,.013),(.001,.002)],6); P.append(Part('blade',V,F,U(V,F),one('weapon',len(V)),'musket')); V,F=tubeg([(0,-.075,0),(0,.055,0)],.014,7); P.append(Part('grip',V,F,U(V*[1,1,1]-[0,.9,0],F),one('weapon',len(V)),'musket')); V,F=tubeg([(0,.055,.03),(0,.05,-.04),(0,.0,-.062),(0,-.07,-.03)],.006,6); P.append(Part('hilt',V,F,U(V*[1,1,1]-[0,.62,0],F),one('weapon',len(V)),'musket')); return P

def staff():
    P=[]; uvb=((-.42,-.09),(1.55,.09)); U=lambda V,F:planar_uv(np.c_[(V[:,1]+1.2)*.7-.42,V[:,2],V[:,0]],F,'musket',(0,1),box=uvb)
    V,F=tubeg([(0,-.9,0),(0,1.35,0)],.017,7); P.append(Part('linst',V,F,U(V,F),one('weapon',len(V)),'musket')); V,F=tubeg([(0,1.32,0),(0,1.34,0),(0,1.56,0),(0,1.58,0)],[.02,.055,.055,.03],9); P.append(Part('sponge',V,F,U(V,F),one('weapon',len(V)),'musket')); return P
