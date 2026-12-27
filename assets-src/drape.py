"""衣摆不穿腿：读 raw 之后的成品 game-bin/<k>.bin，按这个兵种真正会做的动作，
1) 骑手的袍摆改挂到大腿上，搭着腿走；2) 还戳在布外面的腿面往腿心收，收回布里。
只动顶点和权重，数量、贴图、索引都不变。用法: drape.py [-n 只量不改] 兵种...   原件留在 cache/drape/，可反复跑"""
import sys,os,json,shutil,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; import dress as DR; from mathutils.bvhtree import BVHTree; from mathutils import Vector
from scipy.sparse import coo_matrix
R=DR.R; KEEP=R+'assets-src/cache/drape/'; os.makedirs(KEEP,exist_ok=True)
from anim import BI,RJ,NB
import export as X; from paint import raster
CLOTH=('skirt','lining','kilt','pter','fringe','apron','sporr'); LEGS=('legL','legR','bootL','bootR')
def labels(k,d,cav):
    """每个顶点属于哪个部件：用三角形中心的贴图坐标去查部件图"""
    global _c
    if _c[0]!=k: A,c=X.build(k); _,_,ID=raster(A,1024); _c=(k,[p.name for p in A],ID)
    _,nm,ID=_c; U,I=d['U'],d['I']; t=U[I].mean(1); man=(t[:,0]<.5) if cav else np.ones(len(t),bool); u=t[:,0]*(2 if cav else 1); q=ID[np.clip((t[:,1]*1024).astype(int),0,1023),np.clip((u*1024).astype(int),0,1023)]; q=np.where(man,q,-1); L=np.full(len(U),-1); L[I.ravel()]=np.repeat(q,3); return np.array(nm+['?'],object)[L]
_c=(None,)
TH=[BI['thighL'],BI['thighR']]; SH=[BI['shinL'],BI['shinR']]; TL=[BI['tailL'],BI['tailR']]
CAV=('cav','lan','hbw','hjv')
def poses(s):
    m=DR.A.setdefault('anim' if s in('inf','cav') else 'anim-'+s,json.load(open(R+f'game/assets/{"anim" if s in("inf","cav") else "anim-"+s}.json')))[s]['clips']; o=[]
    skip=('die','fall','loose','dead','gone','get'); 
    for c,e in m.items():
        if c.startswith(skip) or c.startswith('hurt'): continue
        for f in ((0,.34,.67) if e['n']>8 else (0,)): o.append(DR.anim(s,c,f))
    return o
def weld(V): _,inv=np.unique(np.round(V*2000).astype(int),axis=0,return_inverse=True); return inv.ravel()
def smooth(x,I,inv,n,it=2,keep=.5):
    m=inv.max()+1; a=np.zeros(m); np.maximum.at(a,inv,x); E=inv[np.r_[I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]]; G=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(m,m)).tocsr(); G.data[:]=1; d=np.maximum(np.asarray(G.sum(1)).ravel(),1)
    for _ in range(it): a=np.maximum(a*keep,0)+(1-keep)*np.asarray(G@a).ravel()/d
    return a[inv]
def run(k,s,write=True):
    f=R+f'game-bin/{k}.bin'; src=KEEP+k+'.bin'
    if not os.path.exists(src): shutil.copy(f,src) if write else None
    if write: shutil.copy(src,f)
    J=json.load(open(R+f'game-bin/{k}.json')); blob=bytearray(open(f,'rb').read()); PS=poses(s); rep=[]
    for li in (0,1):
        if li>=len(J['lods']): continue
        d=DR.load(k,li); V0=d['V']; n=len(V0); W=np.zeros((n,len(PS[0]))); np.add.at(W,(np.repeat(np.arange(n),4),np.minimum(d['J'].ravel(),len(PS[0])-1)),d['W'].ravel()); W=W/np.maximum(W.sum(1,keepdims=True),1e-9); I=d['I']; Wm=W[:,:NB]; man=Wm.sum(1)>.5
        lb=labels(k,d,s in CAV); cloth=np.isin(lb,CLOTH); leg=np.isin(lb,LEGS)&(V0[:,1]>.40)
        if cloth.sum()<30 or leg.sum()<30: return k,'没有衣摆'
        Vh=np.c_[V0,np.ones(n)]; pos=lambda B,W_,ix:np.einsum('nb,bij,nj->ni',W_[ix],B,Vh[ix]); ci=np.where(cloth)[0]; lg=np.where(leg)[0]; side=(V0[lg,0]<0).astype(int); inv=weld(V0)
        hipJ=RJ[TH]; kneJ=RJ[SH]; jt=lambda B,b,p:B[b,:,:3]@p+B[b,:,3]
        Fc=I[cloth[I].all(1)]; mp=np.full(n,-1); mp[ci]=np.arange(len(ci))
        def poke(Wx,V=None):
            """每个腿面顶点要收到原来的几成"""
            Vq=Vh if V is None else np.c_[V,np.ones(n)]; fac=np.ones(len(lg)); cnt=0; tot=0
            for B in PS:
                C=np.einsum('nb,bij,nj->ni',Wx[ci],B,Vq[ci]); T=BVHTree.FromPolygons(C.tolist(),mp[Fc].tolist()); L=np.einsum('nb,bij,nj->ni',Wx[lg],B,Vq[lg])
                for q in(0,1):
                    a,b=jt(B,TH[q],hipJ[q]),jt(B,TH[q],kneJ[q]); u=(b-a)/np.linalg.norm(b-a); m=np.where(side==q)[0]; h=np.clip((L[m]-a)@u,-.02,np.linalg.norm(b-a)+.02); c=a+h[:,None]*u; r=L[m]-c; D=np.linalg.norm(r,axis=1); 
                    for j,cc,rr,dd in zip(m,c,r,D):
                        if dd<.01: continue
                        hit=T.ray_cast(Vector(cc),Vector(rr/dd),dd+.03); tot+=1
                        if hit[0] is None: continue
                        g=hit[3]-.007
                        if g<dd: cnt+=dd-hit[3]>.004; fac[j]=min(fac[j],max(g/dd,.35))
            return fac,cnt/max(tot,1)
        f0,p0=poke(W); W2=W
        if s in CAV: # 袍摆挂到大腿上
            rl=[]; 
            for q in(0,1): m=lg[side==q]; x=V0[m]-hipJ[q]; u=(kneJ[q]-hipJ[q]); ln=np.linalg.norm(u); u=u/ln; h=x@u; r=np.linalg.norm(x-h[:,None]*u,axis=1); rl.append([np.quantile(r[(h>i*ln/6)&(h<(i+1)*ln/6)],.85) if ((h>i*ln/6)&(h<(i+1)*ln/6)).sum()>4 else .09 for i in range(6)])
            cs=(V0[ci,0]<0).astype(int); best=np.zeros(len(ci)); done=np.zeros(len(ci),bool); hip=W[ci]; T1=np.zeros_like(hip); T1[np.arange(len(ci)),np.array(TH)[cs]]=1
            for t in np.linspace(0,1,9):
                Wt=hip*(1-t)+T1*t; ok=np.ones(len(ci),bool)
                for B in PS[::3]:
                    C=np.einsum('nb,bij,nj->ni',Wt,B,Vh[ci])
                    for q in(0,1):
                        a,b=jt(B,TH[q],hipJ[q]),jt(B,TH[q],kneJ[q]); ln=np.linalg.norm(b-a); u=(b-a)/ln; h=(C-a)@u; r=np.linalg.norm(C-a-h[:,None]*u,axis=1); lim=np.array(rl[q])[np.clip((h/ln*6).astype(int),0,5)]+.012; ok&=~((h>.03)&(h<ln)&(r<lim))
                new=ok&~done; best[new]=t; done|=ok
            best[~done]=.85; best*=np.clip((np.abs(V0[ci,0])-.006)/.045,0,1)*np.clip((.99-V0[ci,1])/.06,0,1); b=np.zeros(n); b[ci]=best; b=smooth(b,I,inv,n,3,.45)*cloth; W2=W.copy(); T=np.zeros((n,W.shape[1])); T[np.arange(n),np.where(V0[:,0]<0,TH[1],TH[0])]=1; W2[ci]=(W*(1-b[:,None])+T*b[:,None])[ci]
        fac,_=poke(W2); g=np.zeros(n); g[lg]=1-fac; g=np.maximum(g,smooth(g,I,inv,n,2,.4))*leg; V2=V0.copy()
        for q in(0,1): m=lg[side==q]; u=(kneJ[q]-hipJ[q]); ln=np.linalg.norm(u); u=u/ln; h=np.clip((V0[m]-hipJ[q])@u,-.02,ln+.02); c=hipJ[q]+h[:,None]*u; V2[m]=c+(V0[m]-c)*(1-g[m])[:,None]
        _,p1=poke(W2,V2); rep.append((round(p0*100,1),round(p1*100,1)))
        if write:
            e=J['lods'][li]; np.frombuffer(blob,'<f4',e['V'][1],e['V'][0])[:]=V2.astype('<f4').ravel(); ch=np.where(np.abs(W2-W).max(1)>1e-3)[0]; o=np.argsort(-W2[ch],1)[:,:4]; w=np.take_along_axis(W2[ch],o,1); w/=w.sum(1,keepdims=True); w8=np.floor(w*255+.5).astype(int); w8[:,0]+=255-w8.sum(1); np.frombuffer(blob,'u1',e['J'][1],e['J'][0]).reshape(-1,4)[ch]=o; np.frombuffer(blob,'u1',e['W'][1],e['W'][0]).reshape(-1,4)[ch]=w8
    if write: open(f,'wb').write(blob)
    return k,rep
if __name__=='__main__':
    a=sys.argv[1:]; w=True
    if a[0]=='-n': w=False; a=a[1:]
    S=json.load(open('/tmp/r/sets.json'))
    for k in a: k,_,s=k.partition(':'); s=s or S.get(k,'inf'); print(*run(k,s,w),flush=True)
