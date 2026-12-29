"""重做中景、远景两级模型（人、马、战车、战象通用）。放在 skin → saddle → drape → keep 之后，最后一步；重跑过 skin.py 的兵种要再跑一次。
lod12.py [-d 目录] 兵种…    兵器沿用导出时专门减好的那份"""
import sys,os,json,subprocess,cv2,numpy as np,headswap as HW
from numba import njit
D=os.path.dirname(os.path.abspath(__file__))+'/'; A=sys.argv[1:]; B=D+'../game-bin/'
if A and A[0]=='-d': B=A[1].rstrip('/')+'/'; A=A[2:]
X=os.environ.get('LODTMP','/tmp/lod12'); O=os.environ.get('LODOUT',B); os.makedirs(X,exist_ok=True); os.makedirs(O,exist_ok=True)
def bake(im,U,I,n):
    """顶点色：周围三角在贴图上那一片的平均颜色（线性里平均）"""
    h,w=im.shape[:2]; t=U[I]; S=np.array([(a,b) for a in(.12,.38,.62,.85) for b in(.12,.38,.62,.85) if a+b<.99]); c=np.zeros((len(I),3))
    for a,b in S: p=t[:,0]*(1-a-b)+t[:,1]*a+t[:,2]*b; c+=im[np.clip((p[:,1]*h).astype(int),0,h-1),np.clip((p[:,0]*w).astype(int),0,w-1)]
    c/=len(S); s=np.zeros((n,3)); q=np.zeros(n)
    for i in range(3): np.add.at(s,I[:,i],c); np.add.at(q,I[:,i],1)
    return s/np.maximum(q,1)[:,None]
@njit(cache=True)
def _cov(V,F,N,G,C,R,sk):
    """每个面：从中心和三个角附近沿法线往外 4.5 厘米内，都有同一段身体上的另一层挡着 → 盖住了"""
    n=len(F); o=np.zeros(n,np.uint8); S=((1/3,1/3,1/3),(.8,.1,.1),(.1,.8,.1),(.1,.1,.8)); idx=np.argsort(C[:,1]); Y=C[idx,1]
    for t in range(n):
        if sk[t]: continue
        a=np.searchsorted(Y,C[t,1]-.13-R[t]); b=np.searchsorted(Y,C[t,1]+.13+R[t]); ok=0
        for w in S:
            hit=False; p=V[F[t,0]]*w[0]+V[F[t,1]]*w[1]+V[F[t,2]]*w[2]; d=N[t]
            for j in range(a,b):
                q=idx[j]
                if q==t or G[q]!=G[t] or sk[q]==2 or N[q]@d<.2: continue
                if (C[q,0]-p[0])**2+(C[q,1]-p[1])**2+(C[q,2]-p[2])**2>(R[q]+.05)**2: continue
                A=V[F[q,0]]; e1=V[F[q,1]]-A; e2=V[F[q,2]]-A; h=np.cross(d,e2); de=e1@h
                if abs(de)<1e-12: continue
                f=1/de; s=p-A; u=f*(s@h)
                if u<-.01 or u>1.01: continue
                r=np.cross(s,e1); v=f*(d@r)
                if v<-.01 or u+v>1.01: continue
                z=f*(e2@r)
                if z>.0004 and z<.045: hit=True; break
            if not hit: break
            ok+=1
        o[t]=ok==4
    return o
def covered(k):
    J=json.load(open(B+k+'.json')); g=HW.get(open(B+k+'.bin','rb').read(),J['lods'][0]); V=g['V'].astype(np.float64); F=g['I'].astype(np.int64); n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); n/=np.linalg.norm(n,axis=1)[:,None]+1e-12; C=V[F].mean(1); R=np.linalg.norm(V[F]-C[:,None],axis=2).max(1)
    d=np.take_along_axis(g['J'],g['W'].argmax(1)[:,None],1)[:,0].astype(np.int64)[F]; bo=np.where(d[:,1]==d[:,2],d[:,1],d[:,0]); bo=np.where(np.isin(bo,[0,1,2,3,5,9]),0,bo) if J['bones']<60 else bo
    return np.where(_cov(V,F,n,bo,C,R,((bo==19)*2).astype(np.int64)))[0].tolist()
def lining(k):
    """衣摆的里子：外面那层现在两面都画，里子就用不着了（留着会戳出黑点）。返回 (整张里子里有外层挡着的, 戳出来的)"""
    J=json.load(open(B+k+'.json'))
    if J['bones']>60: return [],[]
    g=HW.get(open(B+k+'.bin','rb').read(),J['lods'][0]); V=g['V'].astype(float); sc=2 if J['bones']>30 else 1; u=(g['U']/65535.*[sc,1])[g['I']].mean(1); T=V[g['I']]; t=(u[:,0]>.499)&(u[:,0]<.701)&(T[...,1].mean(1)<1.2)&(T[...,1].mean(1)>.2); li=np.where(t&(u[:,1]>.7435)&(u[:,1]<.7985))[0]; ou=np.where(t&(u[:,1]>.60)&(u[:,1]<.7425))[0]
    if not len(li) or len(ou)<20: return [],[]
    A,e1,e2=T[ou,0],T[ou,1]-T[ou,0],T[ou,2]-T[ou,0]; hid=[]; out=[]
    for i in li:
        r=[]
        for q in(T[i].mean(0),*(T[i]*.7+T[i].mean(0)*.3)):
            d=np.array([q[0],0,q[2]+.01]); d/=np.linalg.norm(d)+1e-9; h=np.cross(d,e2); a=(e1*h).sum(1); ok=np.abs(a)>1e-10; f=np.where(ok,1/np.where(ok,a,1),0); s=q-A; x=f*(s*h).sum(1); w=np.cross(s,e1); y=f*(w@d); z=f*(e2*w).sum(1); m=ok&(x>=-.02)&(y>=-.02)&(x+y<=1.02)&(np.abs(z)<.07); r.append(z[m][np.abs(z[m]).argmin()] if m.any() else np.nan)
        r=np.array(r)
        if np.isfinite(r).any(): (out if np.nanmin(r)<.0005 else hid).append(int(i))
    return hid+out,hid+out
def one(k):
    J=json.load(open(B+k+'.json')); b=open(B+k+'.bin','rb').read(); R=json.load(open(f'{X}/{k}.idx')); G=[HW.get(b,e) for e in J['lods']]; im=cv2.imread(B+k+'_c.webp')[...,::-1].astype(np.float32)/255.; im=im**2.2; out=b''; M=dict(J); M['lods']=[]; g0=G[0]
    for l,g in enumerate(G):
        if l==0 and POK.get(k): I=np.delete(g['I'],POK[k],0); used=np.unique(I); mp=np.zeros(len(g['V']),np.int64); mp[used]=np.arange(len(used)); g={q:v[used] for q,v in g.items() if q!='I'}; g['I']=mp[I]
        if l in(1,2):
            I=np.array(R['lod'][l-1],np.int64).reshape(-1,3); I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]; w=np.take_along_axis(g['J'],g['W'].argmax(1)[:,None],1)[:,0]==19; hq=lambda q,u:(u[:,0]>.499)&(u[:,0]<.801)&(u[:,1]>.299)&(u[:,1]<.601)&(q['V'][:,1]>1.36)&(np.abs(q['V'][:,0])<.14); sc=[2 if J['bones']>30 else 1,1]; wi=g['I'][w[g['I']].all(1)]; n0=len(g0['V'])
            if l==1 and J['bones']<60: # 中景的头用 headlod.py 单独减好的那份
                hd=g['I'][hq(g,g['U']/65535.*sc)[g['I']].all(1)]
                if len(hd)>=400: I=I[~hq(g0,g0['U']/65535.*sc)[I].all(1)]; wi=np.concatenate([wi,hd])
            g={q:np.concatenate([g0[q],g[q]]) for q in 'VNUJWC'}; I=np.concatenate([I,wi+n0])
            if l==2: nw=I.max(1)<n0; c=bake(im,g['U']/65535.,I[nw],n0); C=g['C'].copy(); C[:n0,:3]=np.round(c**(1/2.2)*255); g['C']=C
            if l==2: # 盾牌正反两面只隔一厘米，远景减面后会互相穿：各往外撑一点
                u=g['U']/65535.*[2 if J['bones']>30 else 1,1]; m=(np.take_along_axis(g['J'],g['W'].argmax(1)[:,None],1)[:,0]==8)&(u[:,0]>.70)&(u[:,1]>.6)&(u[:,1]<.8)&(J['bones']<60); m[n0:]=False; g['V']=g['V'].copy(); g['V'][m]+=g['N'][m,:3]/127.*.013
            used=np.unique(I); mp=np.zeros(len(g['V']),np.int64); mp[used]=np.arange(len(used)); g={q:v[used] for q,v in g.items()}; g['I']=mp[I]
        big=len(g['V'])>=65536; E=dict(J['lods'][l]); E.update(tris=len(g['I']),verts=len(g['V']),idx32=big)
        for q in 'VNUJWCI':
            v=g[q].astype(HW.TY[q] if q!='I' else '<u4' if big else '<u2'); out+=b'\0'*((-len(out))%4); E[q]=[len(out),int(v.size)]; out+=v.tobytes()
        M['lods'].append(E)
    out=HW.tuck(out,M); open(O+k+'.bin.t','wb').write(out); os.replace(O+k+'.bin.t',O+k+'.bin'); open(O+k+'.json','w').write(json.dumps(M,separators=(',',':')))
    return [e['tris'] for e in M['lods']]
POK={}
if __name__=='__main__':
    for k in A: h,POK[k]=lining(k); open(f'{X}/{k}.lin','w').write(json.dumps([h,covered(k)]))
    print(subprocess.run(['node',D+'lod12.mjs',B,X,*A],check=True,capture_output=True,text=True).stdout,end='')
    for k in A: print(k,one(k),'戳出来的里子',len(POK[k]))
