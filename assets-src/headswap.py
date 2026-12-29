"""把 raw/ 里旧的头（减坏了的那一段）换成 head_lod.npz 里的新头；新导出的兵种本来就是新头，原样返回"""
import json,os,math,numpy as np
D=os.path.dirname(os.path.abspath(__file__))+'/'; Z=np.load(D+'head_lod.npz'); TY=dict(V='<f4',N='i1',U='<u2',J='u1',W='u1',C='u1'); CN=dict(V=3,N=4,U=2,J=4,W=4,C=4)
def get(b,e):
    g={k:np.frombuffer(b,TY[k],e[k][1],e[k][0]).reshape(-1,CN[k]) for k in TY}; g['I']=np.frombuffer(b,'<u4' if e.get('idx32') else '<u2',e['I'][1],e['I'][0]).reshape(-1,3).astype(np.int64); return g
def seg(g,cav,L):
    """旧头在索引流里的一段 [a,b)：贴图落在头那一格、紧跟着两只眼珠（近景档）"""
    u=g['U'][g['I']]/65535.*[2 if cav else 1,1]; y=g['V'][g['I']][...,1]; h=((u[...,0]>.499)&(u[...,0]<.801)&(u[...,1]>.299)&(u[...,1]<.601)).all(1)&(y>1.36).all(1); i=np.where(h)[0]; n=820 if L==0 else 130
    if len(i)<n*.9: return None
    i=max(np.split(i,np.where(np.diff(i)>3)[0]+1),key=len) # 别的部件偶尔有一两个三角的贴图也落在这一格，只认连着的那一大段
    if len(i)<n*.9 or len(i)>n: return None
    a=int(i[0])
    b=int(i[-1])+1; assert b-a<=n+1,(a,b)
    # 两头各可能有一个跨接缝的三角
    r=np.zeros(len(y),bool); r[a:b]=True; p=g['V'][g['I']]; nr=lambda t:(np.abs(p[t][:,0])<.12).all() and (p[t][:,1]>1.36).all() and (p[t][:,1]<1.67).all()
    if L==0:
        e=(np.abs(np.abs(p[...,0])-.0284)<.016).all(1)&(np.abs(p[...,1]-1.552)<.016).all(1)&(p[...,2]>.10).all(1); j=np.where(e)[0]; j=j[j>=b-1]; j=j[j<b+40]; assert len(j)>=28,len(j); b=int(j[-1])+1
    return a,b
def swap(b,J,cav):
    out=b'';M=dict(J);M['lods']=[]
    for L,e in enumerate(J['lods']):
        g=get(b,e)
        if L<2:
            s=seg(g,cav,L)
            if s is None: return bytes(b),J
            a,z=s; I=g['I']; old=I[a:z]; dy=g['C'][old[0,0]].copy(); W=Z[f'W{L}'].astype(float); o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=np.maximum(w.sum(1,keepdims=True),1e-9); w8=np.floor(w*255+.5).astype(int); w8[:,0]+=255-w8.sum(1); N=Z[f'N{L}']; U=Z[f'U{L}'].astype(float)/[2 if cav else 1,1]
            n=dict(V=Z[f'V{L}'],N=np.c_[np.round(N*127),np.zeros(len(N))],U=np.round(np.clip(U,0,1)*65535),J=o,W=w8,C=np.tile(dy,(len(N),1)))
            key=np.c_[np.round(n['V']*4000),np.round(N*60),np.round(U*4096)].astype(np.int64); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
            I=np.concatenate([I[:a],inv.reshape(-1,3)+len(g['V']),I[z:]]); g={k:np.concatenate([g[k],n[k][ix].astype(TY[k])]) for k in TY}
            used=np.unique(I); mp=np.zeros(len(g['V']),np.int64); mp[used]=np.arange(len(used)); g={k:v[used] for k,v in g.items()}; g['I']=mp[I]
        big=len(g['V'])>=65536; E=dict(tris=len(g['I']),verts=len(g['V']),idx32=big)
        for k in 'VNUJWCI':
            q=g[k].astype(TY[k] if k!='I' else '<u4' if big else '<u2'); out+=b'\0'*((-len(out))%4); E[k]=[len(out),int(q.size)]; out+=q.tobytes()
        M['lods'].append(E)
    return out,M
# 帽子压得太低、帽檐挡住眼睛的：前沿抬起来（米），越往后脑抬得越少；第二个数是往前推
UP=dict(akap=(.021,0),cnc=(.021,0),fkap=(.021,0),jcap=(.021,0),t90c=(.017,0),jiefang=(.015,0),kettle=(.021,0),kab=(.016,.002),rhelm=(.016,0),amdrag=(.016,0),offc=(.008,0),pickel=(.009,0),pickelp=(.009,0),sph=(.008,0),kiv=(.008,0),pcap=(.008,0),amfelt=(.009,0),cosh=(.012,.003),opol=(.012,.003),adri=(.004,0))
def hat(b,J,cav,h):
    """帽子抬高"""
    if h not in UP: return b
    b=bytearray(b); s=lambda a,c,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1))
    for e in J['lods']:
        g=get(bytes(b),e); V=g['V'].astype(float).copy(); u=g['U']/65535.*[2 if cav else 1,1]; hd=(u[:,0]>.499)&(u[:,0]<.801)&(u[:,1]>.299)&(u[:,1]<.601); ey=(u[:,0]>.42)&(u[:,0]<.51)&(u[:,1]>.72)&(u[:,1]<.80)&(np.abs(V[:,1]-1.552)<.0165)&(np.abs(np.abs(V[:,0])-.0284)<.0165); wh=((g['J']==4)*g['W'].astype(float)).sum(1)/255.; w=wh*~(hd|ey)
        dy,dz=UP[h]; f=w*s(-.05,.085,V[:,2])*s(1.500,1.535,V[:,1]); V[:,1]+=dy*f; V[:,2]+=dz*f
        o,n=e['V']; b[o:o+n*4]=V.astype('<f4').tobytes()
    return bytes(b)
def ankle(b,J):
    """裤管底端比鞋口宽，会从鞋面里戳出一圈尖刺：鞋口高度以下的收进鞋里。裤脚本来就盖在鞋外面的（宽裤腿）不动"""
    b=bytearray(b); wide=None
    for e in J['lods']:
        g=get(bytes(b),e); V=g['V'].astype(float).copy(); u=g['U']/65535.; j=np.take_along_axis(g['J'],g['W'].argmax(1)[:,None],1)[:,0]
        X,Y,Z=V.T; lg=(u[:,0]<.499)&(u[:,1]>.374)&(u[:,1]<.72)&np.isin(j,[14,15,17,18]); r=np.hypot((np.abs(X)-.193)/.038,(Z-.01)/.050)
        if wide is None:
            m=lg&(Y>.135)&(Y<.2); wide=not m.any() or np.median(r[m])>1.35
        if wide: return bytes(b)
        q=lg&(Y<.135)&(r>.88)
        if not q.any(): continue
        t=.88/r[q]; V[q,0]=np.sign(X[q])*(.193+(np.abs(X[q])-.193)*t); V[q,2]=.01+(Z[q]-.01)*t
        o,n=e['V']; b[o:o+n*4]=V.astype('<f4').tobytes()
    return bytes(b)
def edges(V,F):
    """敞开的边（只有一个三角形用到的边），返回两端顶点号"""
    q=np.unique(np.round(V*1e4).astype(int),axis=0,return_inverse=True)[1].ravel(); n=q.max()+1
    E0=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); S=np.sort(q[E0],1); _,iv,cn=np.unique(S[:,0].astype(np.int64)*n+S[:,1],return_inverse=True,return_counts=True)
    return E0[cn[iv.ravel()]==1]
def onto(P,A,B):
    """P 各点落到线段组 A–B 上最近的位置，返回位置、距离、最近那段"""
    d=B-A; t=np.clip(((P[:,None]-A[None])*d[None]).sum(2)/np.maximum((d*d).sum(1),1e-12)[None],0,1); q=A[None]+t[...,None]*d[None]; D=np.linalg.norm(P[:,None]-q,axis=2); i=D.argmin(1); r=np.arange(len(P)); return q[r,i],D[r,i],i,t[r,i]
def sew(b,J,dbg=None):
    """赤膊的兵种身子和胳膊各自放大过，腋下、肩头真的裂着一圈口子：把两边的边线对到一起，骨骼权重跟着胳膊走。本来就合着的、外面套胸甲背心的不动"""
    b=bytearray(b); op={}
    for l,e in enumerate(J['lods'][:3]):
        g=get(bytes(b),e); V=g['V'].astype(float).copy(); u=g['U']/65535.; Jt=g['J'].copy(); W=g['W'].copy(); E=edges(g['V'],g['I'])
        M=(V[E[:,0]]+V[E[:,1]])/2; z=(np.abs(M[:,0])>.10)&(np.abs(M[:,0])<.26)&(M[:,1]>1.10)&(M[:,1]<1.52); body=((u[:,0]<.4)&(u[:,1]<.4))[E].all(1); slv=((u[:,0]>=.4)&(u[:,1]<.22))[E].all(1); n=0
        for sd in(-1,1):
            s=z&(M[:,0]*sd>0); T,A=E[s&body],E[s&slv]
            if len(T)<3 or len(A)<3: continue
            t,a=np.unique(T),np.unique(A); _,dm,_,_=onto(V[t],V[A[:,0]],V[A[:,1]])
            if dbg is not None: dbg.append((l,sd,len(t),round(float(np.median(dm)),4)))
            if l==0: op[sd]=.006<np.median(dm)<.02 # 裂没裂只看近景那一级
            if not op.get(sd): continue
            for it in range(3):
                q,d,i,f=onto(V[t],V[A[:,0]],V[A[:,1]]); ok=d<.045; V[t[ok]]=q[ok]
                if it==0: c=np.where(f<.5,A[i,0],A[i,1]); Jt[t[ok]]=g['J'][c[ok]]; W[t[ok]]=g['W'][c[ok]]
                q,d,i,f=onto(V[a],V[T[:,0]],V[T[:,1]]); ok=d<.03; V[a[ok]]=q[ok]
            n+=1
        if n:
            for k,x,ty in(('V',V,'<f4'),('J',Jt,Jt.dtype),('W',W,W.dtype)): o,m=e[k]; y=x.astype(ty).tobytes(); b[o:o+len(y)]=y
    return bytes(b)
def ray(P,O,D,A,B,C):
    """从 O 朝 D 的射线打三角 A,B,C 的最近、最远距离（没有就是 nan）"""
    e1,e2=B-A,C-A; nr=np.full(len(D),np.nan); fr=nr.copy()
    for i in range(len(D)):
        h=np.cross(D[i],e2); a=(e1*h).sum(1); ok=np.abs(a)>1e-12; f=np.where(ok,1/np.where(ok,a,1),0); q=O[i]-A; u=f*(q*h).sum(1); r=np.cross(q,e1); v=f*(r@D[i]); t=f*(e2*r).sum(1); m=ok&(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)&(t>.03)
        if m.any(): nr[i]=t[m].min(); fr[i]=t[m].max()
    return nr,fr
def tuck(b,J,dbg=None):
    """中、远景的帽子只剩几个面，额头、后脑会从里面戳出来：近景里被帽子盖住的头皮，在这几级里收到帽子内侧"""
    b=bytearray(b); cav=J['bones']>30; sc=[2 if cav else 1,1]; ref=None
    for l,e in enumerate(J['lods']):
        g=get(bytes(b),e); V=g['V'].astype(float).copy(); u=g['U']/65535.*sc; I=g['I']; hd=(u[:,0]>.499)&(u[:,0]<.801)&(u[:,1]>.299)&(u[:,1]<.601)&(V[:,1]>1.40)&(np.abs(V[:,0])<.14); wh=((g['J']==4)*g['W'].astype(float)).sum(1)/255.
        T=I[(~hd[I]).all(1)&(wh[I]>.5).all(1)&(V[I][...,1].max(1)>1.50)]; ey=((u[T][...,0]>.42)&(u[T][...,0]<.51)&(u[T][...,1]>.72)&(u[T][...,1]<.80)).all(1); T=T[~ey]
        if len(T)<4: return bytes(b)
        A,B,C=(V[T[:,i]] for i in range(3))
        if l==0: ref=(A,B,C); continue
        s=np.where(hd&(wh>.5)&(V[:,1]>1.53))[0]
        if not len(s): continue
        O=np.c_[np.zeros(len(s)),V[s,1],np.full(len(s),.055)]; O[:,1]=np.minimum(O[:,1],1.63); D=V[s]-O; r=np.linalg.norm(D,axis=1); D/=np.maximum(r,1e-6)[:,None]
        _,f0=ray(None,O,D,*ref); n1,_=ray(None,O,D,A,B,C); m=np.isfinite(f0)&(f0>r-.012)&np.isfinite(n1)&(r>n1-.006)&(r>.04)
        if dbg is not None: dbg.append((l,len(s),int(m.sum()),round(float((r-n1)[m].max()),3) if m.any() else 0))
        V[s[m]]=O[m]+D[m]*np.maximum(n1[m]-.007,.03)[:,None]; o,n=e['V']; b[o:o+n*4]=V.astype('<f4').tobytes()
    return bytes(b)
def fix(b,J): return sew(ankle(b,J),J)
def skinc(b,J,im):
    """脸颊到鼻梁的中位色（线性空间，im 是 BGR 贴图）：写进参数，着色器拿它认出手、胳膊、胸口的皮肤，全身肤色一致"""
    g=get(bytes(b),J['lods'][0]); V=g['V']; m=(V[:,1]>1.500)&(V[:,1]<1.532)&(V[:,2]>.08)&(np.abs(V[:,0])<.05)
    if m.sum()<12: return None
    h,w=im.shape[:2]; u=g['U'][m]/65535.; c=np.median((im[np.clip((u[:,1]*h).astype(int),0,h-1),np.clip((u[:,0]*w).astype(int),0,w-1)][:,2::-1]/255.)**2.2,0)
    return [round(float(x),3) for x in c] if c[0]>c[1]*1.12 and c[1]>c[2]*1.02 else None
def bare(k,c):
    """领口敞着、露脖子的兵种（古典、青铜、美洲、祖鲁）"""
    return bool((c.get('cl') and not c.get('focale') and not c.get('lapelx')) or (c.get('type')=='az' and c.get('neck')=='skin') or k in('xn_gd','xn_ha','xn_lan','zo_xb'))
_NK=None
def neckr(a,y):
    """脖子（不含下巴）在方位 a、高度 y 处的半径，轴过 z=.03"""
    global _NK
    if _NK is None:
        V=Z['V0'].astype(float); r=np.hypot(V[:,0],V[:,2]-.03); q=np.abs(np.arctan2(V[:,0],V[:,2]-.03)); T=np.full((11,13),np.nan)
        for i in range(11):
            for j in range(13):
                m=(np.abs(V[:,1]-(1.38+.01*i))<.0075)&(np.abs(q-math.pi*j/12)<.17)&(r>.035)
                if m.any(): T[i,j]=r[m].min()
        for j in range(13):
            o=np.where(np.isfinite(T[:,j]))[0]; T[:,j]=np.interp(np.arange(11),o,T[o,j]) if len(o) else .055
        _NK=np.clip(T,.043,.064)
    from scipy.ndimage import map_coordinates
    return map_coordinates(_NK,[np.clip((y-1.38)/.01,0,10),np.abs(a)/math.pi*12],order=1,mode='nearest')
def neck(b,J,cav,k,c):
    """躯干网格带着军服立领的形状；露脖子的兵种把这一圈收进脖子里，不然就是一圈肉色的领子"""
    if not bare(k,c): return b
    b=bytearray(b); s=lambda a,c,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1))
    for e in J['lods']:
        g=get(bytes(b),e); V=g['V'].astype(float).copy(); u=g['U']/65535.*[2 if cav else 1,1]; a=np.arctan2(V[:,0],V[:,2]-.03); r=np.hypot(V[:,0],V[:,2]-.03); fr=np.maximum(0,np.cos(a)); y1=1.450-.036*fr**1.5; m=(u[:,0]<.5)&(u[:,1]<.375)&(V[:,1]>1.365)&(V[:,1]<1.50)&(r<.150)
        t=s(0,1,(V[:,1]-(y1-.052))/.052)*s(.150,.105,r)*m; n=neckr(a,V[:,1])-.004; q=np.where(r>n,r*(1-t)+n*t,r); f=q/np.maximum(r,1e-6); V[:,0]*=f; V[:,2]=.03+(V[:,2]-.03)*f; V[:,1]-=.010*t*s(1.43,1.48,V[:,1])
        N=g['N'].astype(float).copy(); d=np.c_[np.sin(a)*.62,np.full(len(a),.70),np.cos(a)*.62]; w=(t*(1-t)*4).clip(0,1)[:,None]*.8; M=N[:,:3]/127*(1-w)+d*w; N[:,:3]=np.round(M/np.maximum(np.linalg.norm(M,axis=1,keepdims=True),1e-6)*127); N=np.where(m[:,None],N,g['N'])
        o,n_=e['V']; b[o:o+n_*4]=V.astype('<f4').tobytes(); o,n_=e['N']; b[o:o+n_]=N.astype('i1').tobytes()
    return bytes(b)
def load(k,R,G):
    """-> (模型, 参数)。旧参数留一份在 raw/k.json，免得第二次跑时对不上"""
    b=open(R+k+'.bin','rb').read(); f=R+k+'.json'; J=json.load(open(G+k+'.json')); end=lambda J:J['lods'][-1]['I'][0]+J['lods'][-1]['I'][1]*(4 if J['lods'][-1].get('idx32') else 2)
    if os.path.exists(f) and end(json.load(open(f)))==len(b): J=json.load(open(f))
    elif end(J)==len(b): json.dump(J,open(f,'w'),separators=(',',':'))
    else: raise SystemExit(k+' 的 raw 模型和参数对不上')
    return b,J
