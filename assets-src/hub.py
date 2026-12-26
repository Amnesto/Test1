"""盾心加一枚小盾帽：减面时圆心那圈退化三角被删掉，留了洞。改 raw/*.bin 与 json，每个导出只做一次（json 记 hub）"""
import json,sys,math,numpy as np
import scipy.sparse as sp, scipy.sparse.csgraph as cg
from anim import BI
R='/home/user/total-war/assets-src/raw/'; A='/home/user/total-war/game/assets/'
TY=dict(V='<f4',N='i1',U='<u2',J='u1',W='u1',C='u1')
for k in sys.argv[1:]:
    J=json.load(open(A+k+'.json'))
    if J.get('hub'): print(k,'已有'); continue
    b=open(R+k+'.bin','rb').read(); out=b''; log=[]
    for li,e in enumerate(J['lods']):
        n=e['verts']; D={q:np.frombuffer(b,t,e[q][1],e[q][0]).reshape(n,-1).copy() for q,t in TY.items()}; I=np.frombuffer(b,'<u4' if e.get('idx32') else '<u2',e['I'][1],e['I'][0]).reshape(-1,3).copy()
        V=D['V']; m=D['J'][:,0]==BI['handL']; T=I[m[I].all(1)]; best=None
        if len(T) and li<3:
            key=np.unique(np.round(V,4),axis=0,return_inverse=True)[1].ravel(); K=key[T]; G=sp.coo_matrix((np.ones(len(T)*2),(np.r_[K[:,0],K[:,1]],np.r_[K[:,1],K[:,2]])),shape=(key.max()+1,)*2); ls=cg.connected_components(G,False)[1][K[:,0]]
            for c in np.unique(ls):
                t=T[ls==c]; v=V[np.unique(t)]
                if np.ptp(v,axis=0).max()>.45 and (best is None or len(t)>len(best)): best=t
        if best is not None:
            nn=np.cross(V[best[:,1]]-V[best[:,0]],V[best[:,2]]-V[best[:,0]]).sum(0); nn/=np.linalg.norm(nn); ids=np.unique(best); x=np.cross([0,1,0],nn); x/=np.linalg.norm(x); y=np.cross(nn,x)
            q=np.c_[V[ids]@x,V[ids]@y]; ctr=(q.max(0)+q.min(0))/2; q=q-ctr; r=np.linalg.norm(q,axis=1); h=V[ids]@nn; inn=(r<.22) if (r<.22).sum()>3 else r<9; a=np.polyfit(r[inn]**2,h[inn],1); M=np.linalg.lstsq(np.c_[q,np.ones(len(q))],D['U'][ids].astype(float),rcond=None)[0]
            rad,ns=(.060,12) if li==0 else (.060,8) if li==1 else (.065,5); P=[(0,0)]+[(rad*math.sin(2*math.pi*i/ns),rad*math.cos(2*math.pi*i/ns)) for i in range(ns)]; j0=ids[np.argmin(r)]
            for t in D: D[t]=np.r_[D[t],np.repeat(D[t][j0][None],ns+1,0)]
            for i,(px,py) in enumerate(P):
                rr=math.hypot(px,py); top=a[1]+a[0]*rr*rr; D['V'][n+i]=x*(px+ctr[0])+y*(py+ctr[1])+nn*(top+(.020 if i==0 else .004)); nm=nn+(x*px+y*py)*(7 if i else 0); nm/=np.linalg.norm(nm); D['N'][n+i][:3]=np.round(nm*127); D['U'][n+i]=np.clip(np.round(np.array([px,py,1.])@M),0,65535)
            F=[(n,n+1+(i+1)%ns,n+1+i) for i in range(ns)]; f=F[0]; g=np.cross(D['V'][f[1]]-D['V'][f[0]],D['V'][f[2]]-D['V'][f[0]])
            if g@nn<0: F=[t[::-1] for t in F]
            I=np.r_[I,np.array(F,I.dtype)]; e['verts']=n+ns+1; e['tris']=len(I); log.append(ns)
        D['I']=I
        for t in 'VNUJWCI': out+=b'\0'*((-len(out))%4); a_=D[t]; e[t]=[len(out),int(a_.size)]; out+=a_.tobytes()
    J['hub']=1; open(R+k+'.bin','wb').write(out); json.dump(J,open(A+k+'.json','w'),separators=(',',':')); print('盾帽',k,log)
