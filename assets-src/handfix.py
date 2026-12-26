"""给已导出的兵种换手：旧版把手指往手背弯，这里把手的顶点从旧网格映到新网格，盾牌跟着拳心平移。只对旧手生效，可反复运行。
用法: handfix.py 旧man.py [兵种...]   直接改 raw/ 和 game-bin/ 里的 .bin"""
import sys,json,glob,os,importlib.util,numpy as np
from scipy.spatial import cKDTree
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
def mod(n,p): s=importlib.util.spec_from_file_location(n,p); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
def surf(m):
    o={}
    for p,s in zip(m.hands(),'LR'): T=np.array([[q[0],q[i],q[i+1]] for q in p.F for i in range(1,len(q)-1)]); o[s]=(p.V,T)
    return o
def pcs(m,old):
    o={}
    for s in 'LR':
        w=m.RJ[m.BI['hand'+s]]; z=lambda v:v/np.linalg.norm(v); b=m.b0; kn=z(b('finger2-1.'+s)-b('finger5-1.'+s)); kb=(b('finger3-1.'+s)+b('finger4-1.'+s))/2; fd=kb-w; fd=z(fd-kn*(fd@kn)); bk=np.cross(kn,fd)*(1 if s=='L' else -1); o[s]=kb+bk*.030-fd*.005 if old else kb-bk*.037-fd*.022
    return o
def main():
    A=mod('m_old',sys.argv[1]); B=mod('m_new',R+'assets-src/man.py'); so,sn=surf(A),surf(B); po,pn=pcs(A,1),pcs(B,0); BI=B.BI; rg=np.random.default_rng(1); K={}
    for s in 'LR':
        Vo,T=so[s]; Vn=sn[s][0]; b=np.concatenate([np.eye(3),rg.dirichlet([1,1,1],40)]); f=lambda V:np.einsum('kj,tjd->tkd',b,V[T]).reshape(-1,3); fn=lambda V:np.repeat((lambda n:n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12))(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])),len(b),0)
        K[s]=(cKDTree(f(Vo)),f(Vn),fn(Vo),fn(Vn),cKDTree(f(Vn)),pn[s]-po[s])
    ks=sys.argv[2:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(R+'assets-src/raw/*.bin') if not f.endswith('_norod.bin')); cnt=[0,0,0]
    for k in ks:
        J=json.load(open(R+f'game-bin/{k}.json')); 
        if J.get('bones',0)<20: continue
        for path in(R+f'assets-src/raw/{k}.bin',R+f'assets-src/raw/{k}_norod.bin',R+f'game-bin/{k}.bin'):
            if not os.path.exists(path): continue
            J=json.load(open(path[:-4]+'.json' if path.endswith('_norod.bin') else R+f'game-bin/{k}.json')); b=bytearray(open(path,'rb').read()); ch=0; log=[]; fx=set()
            for li,e in enumerate(J['lods']):
                nv=e['verts']; V=np.frombuffer(bytes(b),'<f4',e['V'][1],e['V'][0]).reshape(-1,3).copy(); N=np.frombuffer(bytes(b),'i1',e['N'][1],e['N'][0]).reshape(nv,-1).copy(); Jt=np.frombuffer(bytes(b),'u1',e['J'][1],e['J'][0]).reshape(nv,-1); W=np.frombuffer(bytes(b),'u1',e['W'][1],e['W'][0]).reshape(nv,-1); I=np.frombuffer(bytes(b),'<u4' if e.get('idx32') else '<u2',e['I'][1],e['I'][0]).reshape(-1,3).astype(int)
                for s in 'LR':
                    m=((Jt==BI['hand'+s])*(W>250)).any(1)
                    if not m.any(): continue
                    # 连通块（按位置焊接接缝）
                    _,wid=np.unique(np.round(V*5000).astype(int),axis=0,return_inverse=True); wid=wid.ravel(); from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
                    n=wid.max()+1; E=np.concatenate([I[:,[0,1]],I[:,[1,2]]]); lab=cc(coo_matrix((np.ones(len(E)),(wid[E[:,0]],wid[E[:,1]])),shape=(n,n)),directed=False)[1][wid]
                    to,fnw,no,nn,tn,dp=K[s]
                    att=[]
                    for c in np.unique(lab[m]):
                        q=lab==c
                        if (~m[q]).mean()>.02: continue # 袖子之类，不动
                        d,ix=to.query(V[q]); d2=tn.query(V[q])[0]; mo,mn=np.median(d),np.median(d2)
                        if min(mo,mn)<(.006 if li<2 else .016) and np.ptp(V[q],0).max()<.24:
                            if mn<=mo*1.0 and np.percentile(d2,90)<np.percentile(d,90): continue # 已经是新手
                            v=V[q]; n0=N[q][:,:3]/127.; 
                            # 同一处取法线方向一致的样本，薄指头不会映到另一面
                            dd,kk=to.query(v,k=24 if li<2 else 4); g=np.einsum('ij,ikj->ik',n0,no[kk]); j=(dd+(g<0)*.004).argmin(1); ix=kk[np.arange(len(v)),j]; off=v-to.data[ix]; V[q]=fnw[ix]+off*.5; w1=nn[ix]; w0=no[ix]; nw=n0-w0+w1; nw/=np.maximum(np.linalg.norm(nw,axis=1,keepdims=True),1e-6); N[np.flatnonzero(q)[:,None],[0,1,2]]=np.round(nw*127).clip(-127,127).astype('i1'); ch+=1
                            fx.add(s)
                        else: att.append(q)
                    if s in fx:
                        for q in att: V[q]+=dp; log.append(f'{s}{li}:{q.sum()}')
                b[e['V'][0]:e['V'][0]+V.nbytes]=V.astype('<f4').tobytes(); b[e['N'][0]:e['N'][0]+N.nbytes]=N.tobytes()
            if ch: open(path,'wb').write(b); cnt[0]+=1
            else: cnt[1]+=1
            if path.endswith(f'game-bin/{k}.bin') and (log or not ch): print(k,ch,'附着物',*log)
    print('改',cnt[0],'未改',cnt[1])
if __name__=='__main__': main()
