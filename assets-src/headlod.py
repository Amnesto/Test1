"""所有兵种共用的头：去掉口腔、眼窝内壁，左右对称减面，五官处多留面，法线取自高模 -> head_lod.npz（export.py 和 headfix.py 都用它）
直接减 man.head() 会把嘴唇撕成一片、左眼下多一个黑三角，所有兵种都会中招"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,bpy,math
import man
from mathutils import Vector
from mathutils.bvhtree import BVHTree
OUTF=os.environ.get('HOUT') or os.path.dirname(os.path.abspath(__file__))+'/head_lod.npz'
def vn(V,F):
    N=np.zeros_like(V)
    for f in F:
        a=V[f]; n=np.zeros(3)
        for i in range(1,len(f)-1): n+=np.cross(a[i]-a[0],a[i+1]-a[0])
        N[f]+=n
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def fnorm(V,F): return np.array([np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]]) for f in F])
def sph(n):
    i=np.arange(n)+.5; z=1-2*i/n; r=np.sqrt(1-z*z); a=i*2.399963; return np.c_[r*np.cos(a),r*np.sin(a),z]
def outer(V,F,eyes):
    """只留从外面看得到的面"""
    A=V; B=[list(f) for f in F]
    for e in eyes: B+=[[i+len(A) for i in map(int,f)] for f in e.F]; A=np.concatenate([A,e.V])
    T=BVHTree.FromPolygons(A.tolist(),B); D=sph(120); vis=[]; E={}
    for q,f in enumerate(F):
        c=V[f].mean(0); n=np.cross(V[f[1]]-V[f[0]],V[f[-1]]-V[f[0]]); n/=np.linalg.norm(n)+1e-12; dd=D[D@n>.2]; vis.append(np.mean([T.ray_cast(Vector(c+n*8e-4),Vector(d),.5)[0] is None for d in dd]))
        for a,b in zip(f,f[1:]+f[:1]): E.setdefault((min(a,b),max(a,b)),[]).append(q)
    nb=[[] for _ in F]
    for l in E.values():
        if len(l)==2: nb[l[0]].append(l[1]); nb[l[1]].append(l[0])
    vis=np.array(vis); s_=vis.copy()
    for _ in range(3): s_=np.array([.5*s_[i]+.5*np.mean(s_[n]) if n else s_[i] for i,n in enumerate(nb)])
    X=np.array([V[f].mean(0) for f in F]); face=(X[:,2]>.05)&(X[:,1]>1.46)&(np.abs(X[:,0])<.05) # 只有口腔、眼窝、鼻孔要剥，别处的面全留
    G=[f for f,v,q in zip(F,s_,face) if v>.05 or not q]; par=list(range(len(V)))
    def fd(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for f in G:
        for a in f[1:]: par[fd(a)]=fd(f[0])
    r=[fd(f[0]) for f in G]; top=max(set(r),key=r.count); return [f for f,q in zip(G,r) if q==top] # 剩在里面的一截咽喉也丢掉
def loops(F):
    E={}
    for f in F:
        for a,b in zip(f,f[1:]+f[:1]): E[(a,b)]=1
    nx={a:b for a,b in E if (b,a) not in E}; L=[]
    while nx:
        s=next(iter(nx)); l=[s]; c=nx.pop(s)
        while c!=s and c in nx: l.append(c); c=nx.pop(c)
        L.append(l)
    return L
def qem(V,F,tgt,wt,lock=None):
    """带权重的二次误差减面：wt 越大越舍不得动；lock：x=0 的中线点只许在中线上滑"""
    import heapq
    V=V.copy(); n=len(V); Q=np.zeros((n,4,4)); fs=[set() for _ in range(n)]; F=[list(f) for f in F]; al=[True]*len(F); mid=np.abs(V[:,0])<1e-6 if lock else np.zeros(n,bool)
    def pl(f):
        a=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]]); l=np.linalg.norm(a); return (a/l,l/2) if l>1e-14 else (np.zeros(3),0)
    for i,f in enumerate(F):
        m,ar=pl(f); q=np.r_[m,-m@V[f[0]]]; K=np.outer(q,q)*ar
        for a in f: fs[a].add(i); Q[a]+=K*wt[a]
    E={}
    for i,f in enumerate(F):
        for a,b in zip(f,f[1:]+f[:1]): E.setdefault((min(a,b),max(a,b)),[]).append(i)
    for (a,b),l in E.items(): # 边界（眼眶、颈根、中线）加一面垂直的墙，不让它缩
        if len(l)==1:
            m,ar=pl(F[l[0]]); d=V[b]-V[a]; e=np.cross(d,m); L=np.linalg.norm(e); e=e/max(L,1e-12); q=np.r_[e,-e@V[a]]; K=np.outer(q,q)*(d@d)*(30 if not(mid[a] and mid[b]) else 2)
            for c in(a,b): Q[c]+=K*max(wt[c],1.)
    ver=[0]*n; H=[]
    def cand(a,b):
        K=Q[a]+Q[b]; C=[V[a],V[b],(V[a]+V[b])/2]
        if mid[a]!=mid[b]: C=[V[a] if mid[a] else V[b]]
        elif not mid[a]:
            try: x=np.linalg.solve(K[:3,:3]+np.eye(3)*1e-12,-K[:3,3]); C+=[x] if np.linalg.norm(x-C[2])<np.linalg.norm(V[a]-V[b])*1.5 else []
            except np.linalg.LinAlgError: pass
        c=[float(np.r_[x,1]@K@np.r_[x,1]) for x in C]; j=int(np.argmin(c)); return c[j]+1e-9*float(((V[a]-V[b])**2).sum())*(wt[a]+wt[b])*.05,C[j]
    def push(a,b): c,x=cand(a,b); heapq.heappush(H,(c,a,b,ver[a],ver[b],tuple(x)))
    for a,b in E: push(a,b)
    cnt=len(F); dead=[False]*n
    while cnt>tgt and H:
        c,a,b,va,vb,x=heapq.heappop(H)
        if dead[a] or dead[b] or ver[a]!=va or ver[b]!=vb: continue
        x=np.array(x); na={v for i in fs[a] for v in F[i]}-{a}; nb={v for i in fs[b] for v in F[i]}-{b}
        if len((na&nb))>2: continue # 会捏出非流形
        ok=True
        for u,o in((a,b),(b,a)):
            for i in fs[u]:
                f=F[i]
                if o in f: continue
                m0,_=pl(f); p=[x if v==u else V[v] for v in f]; m1=np.cross(p[1]-p[0],p[2]-p[0]); l=np.linalg.norm(m1); lm=max(np.linalg.norm(p[1]-p[0]),np.linalg.norm(p[2]-p[1]),np.linalg.norm(p[0]-p[2]))
                if l<1e-12 or m0@m1/l<.35 or l/lm**2<.06: ok=False; break
            if not ok: break
        if not ok: continue
        V[a]=x; Q[a]+=Q[b]; dead[b]=True; wt[a]=max(wt[a],wt[b]); mid[a]=mid[a] or mid[b]
        for i in list(fs[b]):
            f=F[i]
            if a in f:
                al[i]=False; cnt-=1
                for v in f: fs[v].discard(i)
            else: f[f.index(b)]=a; fs[a].add(i)
        ver[a]+=1
        for v in {v for i in fs[a] for v in F[i]}-{a}: push(min(a,v),max(a,v))
    F=[f for f,k in zip(F,al) if k]; u=sorted({i for f in F for i in f}); mp={a:i for i,a in enumerate(u)}; return V[u],[[mp[i] for i in f] for f in F]
def deci(V,F,W,tgt,wt=None,half=False):
    """half：只减左半边再镜像，保证两边一样"""
    F=[[f[0],f[i],f[i+1]] for f in F for i in range(1,len(f)-1)]; wt=np.ones(len(V)) if wt is None else wt
    if half: F=[f for f in F if V[f].mean(0)[0]>0]; tgt/=2
    u=sorted({i for f in F for i in f}); mp={a:i for i,a in enumerate(u)}; V=V[u].copy(); F=[[mp[i] for i in f] for f in F]; wt=wt[u].copy()
    if half: V[np.abs(V[:,0])<5e-4,0]=0
    v,f=qem(V,F,tgt,wt,half)
    if half:
        mid=np.abs(v[:,0])<1e-6; n=len(v); idx=np.arange(n)+n; idx[mid]=np.where(mid)[0]; f=f+[[int(idx[a]) for a in t[::-1]] for t in f]; v=np.r_[v,v*[-1,1,1]]
        u=sorted({i for t in f for i in t}); mp={a:i for i,a in enumerate(u)}; v=v[u]; f=[[mp[i] for i in t] for t in f]
    return v,f
RX,RY,RS=505,300,322 # 头在 1024 图集里的窗口（左上角、边长）
def maps(V,N,tr,eye,out,balls):
    """头的贴图窗口里每个像素对应的人体坐标、法线、遮挡、到眼缘的距离"""
    from scipy.spatial import cKDTree
    uv=out['U0'][:out['n0'][0]*3].astype(float)*1024-[RX,RY]; p=out['V0'][:out['n0'][0]*3].astype(float); T=uv.reshape(-1,3,2); Q=p.reshape(-1,3,3); PM=np.full((RS,RS,3),9.); best=np.full((RS,RS),-1.); wide=np.full((RS,RS),9.)
    for t,q in zip(T,Q):
        x0,y0=np.floor(t.min(0)).astype(int)-2; x1,y1=np.ceil(t.max(0)).astype(int)+3; x0,y0=max(x0,0),max(y0,0); gx,gy=np.meshgrid(np.arange(x0,min(x1,RS)),np.arange(y0,min(y1,RS))); D=(t[1,1]-t[2,1])*(t[0,0]-t[2,0])+(t[2,0]-t[1,0])*(t[0,1]-t[2,1])
        if abs(D)<1e-6 or not gx.size: continue
        l0=((t[1,1]-t[2,1])*(gx+.5-t[2,0])+(t[2,0]-t[1,0])*(gy+.5-t[2,1]))/D; l1=((t[2,1]-t[0,1])*(gx+.5-t[2,0])+(t[0,0]-t[2,0])*(gy+.5-t[2,1]))/D; L=np.stack([l0,l1,1-l0-l1],-1); mn=L.min(-1); sz=np.linalg.norm(t.max(0)-t.min(0)); ex=np.maximum(0,-mn)*sz # 出边多少像素
        P_=(L.clip(-.3,1.3)[...,None]*q[None,None]).sum(2); r=np.hypot(P_[...,0],P_[...,2]-.045); s_=(slice(y0,y0+gx.shape[0]),slice(x0,x0+gx.shape[1])); w=wide[s_]; ok=(ex<2.2)&((ex<w-.3)|((np.abs(ex-w)<=.3)&(r>best[s_]))); PM[s_][ok]=P_[ok]; wide[s_][ok]=ex[ok]; best[s_][ok]=r[ok]
    K=cKDTree(V); f=PM[...,1]<5; d,i=K.query(PM[f],k=3); w=1/(d+1e-5); w/=w.sum(1,keepdims=True)
    B=[list(map(int,t)) for t in tr]; A=V
    for e in balls: B+=[[a+len(A) for a in map(int,g)] for g in e.F]; A=np.concatenate([A,e.V])
    BT=BVHTree.FromPolygons(A.tolist(),B); D=sph(300); ao=np.zeros(len(V))
    for k in range(len(V)):
        n=N[k]; h=0; c=0
        for d_ in D[D@n>.05]:
            wt=d_@n; hit=BT.ray_cast(Vector(V[k]+n*6e-4),Vector(d_),.030); c+=wt
            if hit[0] is not None: h+=wt*(1-hit[3]/.030)
        ao[k]=1-h/c
    NM=np.zeros((RS,RS,3)); NM[f]=(N[i]*w[...,None]).sum(1); AO=np.ones((RS,RS)); AO[f]=(ao[i]*w).sum(1); up=np.concatenate([V[l][V[l][:,1]>=np.interp(np.abs(V[l][:,0]),[.016,.043],[1.5455,1.5505])] for l in eye]); lo=np.concatenate([V[l] for l in eye]); EU=np.full((RS,RS),9.); EL=EU.copy(); EU[f]=cKDTree(up).query(PM[f])[0]; EL[f]=cKDTree(lo).query(PM[f])[0]
    return dict(PM=PM.astype(np.float32),NM=NM.astype(np.float32),AO=AO.astype(np.float32),EU=EU.astype(np.float32),EL=EL.astype(np.float32),ex=wide.astype(np.float32))
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True); P=man.head(); h=P[0]; V=np.array(h.V,float); F=[list(map(int,f)) for f in h.F]; W=h.W; N0=vn(V,F)
    G=outer(V,F,P[1:]); L=[l for l in loops(G)]; print('外表面',len(F),'->',len(G),'洞',[(len(l),V[l].mean(0).round(3).tolist()) for l in L])
    for l in L:
        c=V[l].mean(0)
        if abs(c[0])<.01 and 1.45<c[1]<1.52 and c[2]>.09: # 唇缝：两唇的内缘并到中线，再补一片
            print('唇',len(l)); y=c[1]
            V=np.r_[V,[c+[0,0,-.0015]]]; W=np.r_[W,W[l].mean(0,keepdims=True)]; N0=np.r_[N0,[[0,0,1.]]]; k=len(V)-1; G+=[[b,a,k] for a,b in zip(l,l[1:]+l[:1])]
        elif c[1]>1.45 and len(l)<40 and not 1.53<c[1]<1.57:
            V=np.r_[V,[c]]; W=np.r_[W,W[l].mean(0,keepdims=True)]; N0=np.r_[N0,[N0[l].mean(0)]]; k=len(V)-1; G+=[[b,a,k] for a,b in zip(l,l[1:]+l[:1])]
    u=sorted({i for f in G for i in f}); mp={a:i for i,a in enumerate(u)}; V,W,N0=V[u],W[u],N0[u]; G=[[mp[i] for i in f] for f in G]
    # 五官权重：眼、鼻、嘴、耳最细，颅顶后脑（帽子盖着）最粗
    X,Y,Z=np.abs(V[:,0]),V[:,1],V[:,2]; g=lambda x,y,sx,sy:np.exp(-((X-x)/sx)**2-((Y-y)/sy)**2)*(Z>.07)
    from scipy.spatial import cKDTree
    edge=np.concatenate([V[l] for l in loops(G) if 1.53<V[l].mean(0)[1]<1.57]); lipe=np.array([[0,1.482,.146]]); de=cKDTree(edge).query(V)[0]
    wt=1+18*g(.029,1.553,.022,.015)+90*np.exp(-(de/.0035)**2)+14*g(0,1.508,.020,.018)+34*g(0,1.482,.030,.010)+6*g(0,1.52,.07,.07)+9*(X>.072)*(Y>1.495)*(Y<1.565)*(Z>-.012); wt=np.where(Y>1.605,.12,wt); wt=np.where((Z<.0)&(X<.07),.12,wt); wt=np.where(Y<1.44,.25,wt)
    from scipy.spatial import cKDTree
    T=cKDTree(V); out={}
    tr=np.array([[f[0],f[i],f[i+1]] for f in G for i in range(1,len(f)-1)])
    for lv,(n,ne) in enumerate(((int(os.environ.get('N0',3200)),64),(int(os.environ.get('N1',640)),20))):
        v,f=deci(V,G,W,n,wt,True); w=np.zeros((len(v),W.shape[1])); d,i=T.query(v,k=4); q=1/(d+1e-5)**2; q/=q.sum(1,keepdims=True); w=(W[i]*q[...,None]).sum(1); nn=(N0[i]*q[...,None]).sum(1); own=vn(v,f)
        nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9; bad=(nn*own).sum(1)<.35; nn[bad]=own[bad]
        uv=man.cyl_uv(v,f,(0,1.68,.05),(0,1.36,.03),'head',(0,0,1),v0=0,v1=.32); f=np.array(f); A=[(v[f].reshape(-1,3),nn[f].reshape(-1,3),np.concatenate(uv),w[f].reshape(-1,W.shape[1]))]; ch=[len(f)]
        for e in P[1:]: # 眼珠
            ev=np.array(e.V); ef=[list(map(int,a)) for a in e.F]; eu=np.zeros((len(ev),2)); eu[np.concatenate(ef)]=np.concatenate(e.UV); c=ev.mean(0); fr=[a for a in ef if ev[a].mean(0)[2]>c[2]+.001]; v2,f2=deci(ev,fr,None,ne); f2=np.array(f2); j=cKDTree(ev).query(v2,k=3); q=1/(j[0]+1e-6); q/=q.sum(1,keepdims=True); u2=(eu[j[1]]*q[...,None]).sum(1); n2=v2-c; n2/=np.linalg.norm(n2,axis=1,keepdims=True); A.append((v2[f2].reshape(-1,3),n2[f2].reshape(-1,3),u2[f2].reshape(-1,2),np.repeat(e.W[:1],f2.size,0))); ch.append(len(f2))
        for k,a in zip('VNUW',map(np.concatenate,zip(*A))): out[f'{k}{lv}']=a.astype(np.float32)
        out[f'n{lv}']=np.array(ch); print('第',lv,'档',ch)
    out.update(maps(V,N0,tr,[l for l in loops(G) if 1.53<V[l].mean(0)[1]<1.57],out,P[1:])); np.savez_compressed(OUTF,**out)
if __name__=='__main__': main()
