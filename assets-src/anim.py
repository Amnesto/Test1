"""动作：CMU 动捕重定向 + 手部反向动力学持枪。输出每帧每骨骼 4x4 全局矩阵"""
from man import *
FPS=20
nz=lambda v:np.asarray(v,float)/max(np.linalg.norm(v),1e-9)
def euler(yaw=0,pitch=0,roll=0): # 度; yaw 左转为正, pitch 前俯为正, roll 向左倾为正
    a,b,c=map(math.radians,(yaw,pitch,roll)); return rodr((0,1,0),a)@rodr((1,0,0),b)@rodr((0,0,1),-c)
def align(a,b):
    a,b=nz(a),nz(b); v=np.cross(a,b); s=np.linalg.norm(v); c=a@b
    if s<1e-7: return np.eye(3) if c>0 else rodr(nz(np.cross(a,[.3,.9,.1])),math.pi)
    return rodr(v/s,math.atan2(s,c))
def frame(y,z): y=nz(y); x=nz(np.cross(y,z)); return np.stack([x,y,np.cross(x,y)],1)
def rot_log(R): 
    c=np.clip((np.trace(R)-1)/2,-1,1); a=math.acos(c); 
    if a<1e-6: return np.zeros(3)
    w=np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]]); n=np.linalg.norm(w)
    return w/n*a if n>1e-6 else np.array([a,0,0])
def slerp(A,B,t): w=rot_log(A.T@B); a=np.linalg.norm(w); return A if a<1e-7 else A@rodr(w/a,a*t)
CH={n:i for i,n in enumerate(BN)}
REST=RJ
TIP={'thigh':'shin','shin':'foot','uarm':'farm','farm':'hand'}
rd=lambda b:nz(RJ[BI[TIP[b[:-1]]+b[-1]]]-RJ[BI[b]])
# 手: 拳轴(拇指侧)、掌心、手指方向 (静止姿态)
HAND={}
for s in 'LR':
    w=RJ[BI['hand'+s]]; ids=WT[:,BI['hand'+s]]>.9; kn=nz(b0('finger2-1.'+s)-b0('finger5-1.'+s)); fd=nz((b0('finger3-1.'+s)+b0('finger4-1.'+s))/2-w); fd=nz(fd-kn*(fd@kn)); kb=(b0('finger3-1.'+s)+b0('finger4-1.'+s))/2; pn=nz(np.cross(kn,fd)); 
    # 掌侧法线方向: 指向握拳空腔
    cav=np.mean([HJ[f'finger{i}-3.'+s] for i in(3,4)],0); pn=pn if (cav-kb)@pn>0 else -pn; HAND[s]=dict(w=w,kn=kn,fd=fd,pn=pn,pc=kb+pn*.037-fd*.022)
def fk(R,hip):
    """R: 每骨全局旋转 dict-> 位置"""
    M=np.zeros((NB,4,4)); M[:,3,3]=1; pos=np.zeros((NB,3))
    for i,n in enumerate(BN):
        if i==0: pos[0]=hip
        elif n=='weapon': continue
        else: p=PAR[i]; pos[i]=pos[p]+R[p]@(RJ[i]-RJ[p])
        M[i,:3,:3]=R[i]; M[i,:3,3]=pos[i]
    return M,pos
def limb(R,pos,a,b,c,tgt,pole):
    """两骨 IK: a 肩/髋 b 肘/膝 c 腕/踝"""
    ia,ib,ic=BI[a],BI[b],BI[c]; p=PAR[ia]; A=pos[p]+R[p]@(RJ[ia]-RJ[p]); l1=np.linalg.norm(RJ[ib]-RJ[ia]); l2=np.linalg.norm(RJ[ic]-RJ[ib]); d=tgt-A; D=min(np.linalg.norm(d),(l1+l2)*.9985); D=max(D,abs(l1-l2)+.02); u=nz(d); x=(l1*l1-l2*l2+D*D)/(2*D); h=math.sqrt(max(l1*l1-x*x,0)); q=np.asarray(pole,float); q=q-u*(q@u); q=nz(q); E=A+u*x+q*h; W=A+u*D
    # 保持弯曲平面: 静止时的弯曲参考
    r1=nz(RJ[ib]-RJ[ia]); r2=nz(RJ[ic]-RJ[ib]); 
    def fr(y,zz): zz=zz-y*(zz@y); return frame(y,nz(zz))
    ref=np.array([0,0,1.]) if a.startswith('thigh') else np.array([0,0,-1.]) # 膝朝前、肘朝后
    n1=nz(E-A); n2=nz(W-E); R[ia]=fr(n1,q)@fr(r1,ref).T; R[ib]=fr(n2,q)@fr(r2,ref).T; pos[ia]=A; pos[ib]=E; pos[ic]=W; return W
def hold(R,pos,s,grip,axis,fdir,pole,tw=.5):
    """手握住 grip 点; axis=拇指侧方向; fdir=手背->指根方向"""
    H=HAND[s]; axis=nz(axis); f=np.asarray(fdir,float); f=nz(f-axis*(f@axis)); g=np.cross(axis,f); A=np.stack([H['kn'],H['fd'],np.cross(H['kn'],H['fd'])],1); B=np.stack([axis,f,g],1); Rh=B@A.T; w=grip-Rh@(H['pc']-H['w']); limb(R,pos,'uarm'+s,'farm'+s,'hand'+s,w,pole); R[BI['hand'+s]]=Rh; pos[BI['hand'+s]]=pos[BI['hand'+s]]
    # 前臂分担扭转
    i=BI['farm'+s]; d=nz(pos[BI['hand'+s]]-pos[i]); rel=Rh@R[i].T; l=rot_log(rel); t=float(l@d); t=np.clip(t,-1.6,1.6); R[i]=rodr(d,t*tw)@R[i]
def pose(P):
    """参数化姿态 -> 全局矩阵"""
    R=np.repeat(np.eye(3)[None],NB,0); hip=np.array(P.get('hip',(0,.90,0)),float); H=euler(*P.get('hipR',(0,0,0))); S=euler(*P.get('spR',(0,0,0))); half=slerp(np.eye(3),S,.45)
    R[0]=H; R[BI['spine']]=H@half; R[BI['chest']]=H@S; hd=P.get('head',(0,0,0)); Hd=euler(*hd); R[BI['head']]=(np.eye(3) if P.get('headabs',1) else H@S)@Hd; R[BI['neck']]=slerp(R[BI['chest']],R[BI['head']],.5)
    for s in 'LR': R[BI['clav'+s]]=R[BI['chest']]@euler(*(P.get('cl'+s,(0,0,0)))); R[BI['tail'+s]]=H
    M,pos=fk(R,hip)
    for s,sx in(('L',1),('R',-1)):
        x,y,z,yaw,pit=P.get('f'+s,(sx*.10,0,0,sx*8,0)); Fr=euler(yaw,pit); ank=np.array([x,y,z])+Fr@np.array([0,.07,-.0]); kd=euler(yaw*.8+P.get('kn'+s,0))@np.array([0,0,1.]); limb(R,pos,'thigh'+s,'shin'+s,'foot'+s,ank,kd+np.array([0,P.get('ku'+s,0),0])); R[BI['foot'+s]]=Fr@euler(-sx*6)
    weapon(R,pos,P); M=np.zeros((NB,4,4)); M[:,3,3]=1; M[:,:3,:3]=R
    # 重算位置(锁骨等)
    for i,n in enumerate(BN):
        if n=='weapon': continue
        if n[:-1] in('uarm','farm','hand','thigh','shin','foot') : 
            continue
        if i>0: pos[i]=pos[PAR[i]]+R[PAR[i]]@(RJ[i]-RJ[PAR[i]])
    M[:,:3,3]=pos; return M
def base(R,pos,fr): # 参照系: 世界 / 胸 / 髋
    if fr in('chest','c'): i=BI['chest']; return R[i],pos[i]-R[i]@RJ[i]
    if fr=='hip': return R[0],pos[0]-R[0]@RJ[0]
    return np.eye(3),np.zeros(3)
def wframe(R,pos,P):
    if 'wmix' in P: a,b,t=P['wmix']; A,pa=wframe(R,pos,a); B,pb=wframe(R,pos,b); return slerp(A,B,t),pa*(1-t)+pb*t
    B,o=base(R,pos,P.get('wf','abs')); return B@frame(P['wd'],P['wu']),B@np.array(P['wp'],float)+o
def hspec(R,pos,W,wp,h):
    if h[0]=='mix': a=hspec(R,pos,W,wp,h[1]); b=hspec(R,pos,W,wp,h[2]); t=h[3]; return [x*(1-t)+y*t for x,y in zip(a,b)]
    q=[np.array(x,float) for x in h[1:5]]
    if h[0]=='w': return [wp+W@q[0],W@q[1],W@q[2],q[3]]
    B,o=base(R,pos,h[0]); return [B@q[0]+o,B@q[1],B@q[2],B@q[3]]
def weapon(R,pos,P):
    W=np.eye(3); wp=np.zeros(3)
    if 'wp' in P or 'wmix' in P: W,wp=wframe(R,pos,P); R[BI['weapon']]=W; pos[BI['weapon']]=wp
    for s in 'LR':
        h=P.get('h'+s)
        if h is not None: hold(R,pos,s,*hspec(R,pos,W,wp,h))
WK=('wf','wp','wd','wu','wmix')
def lerpP(A,B,t):
    out={}; wA={k:A[k] for k in WK if k in A}; wB={k:B[k] for k in WK if k in B}
    if wA and wB:
        if 'wmix' not in wA and 'wmix' not in wB and wA.get('wf','abs')==wB.get('wf','abs') and nz(wA['wd'])@nz(wB['wd'])>.2: out['wf']=wA.get('wf','abs'); out.update({k:np.array(wA[k],float)*(1-t)+np.array(wB[k],float)*t for k in('wp','wd','wu')})
        else: out['wmix']=(wA,wB,t)
    else: out.update(wA or wB)
    for k in {**A,**B}:
        if k in WK: continue
        a,b=A.get(k),B.get(k)
        if a is None or b is None: out[k]=a if a is not None else b; continue
        if k in('hL','hR'): out[k]=(a[0],)+tuple(np.array(p,float)*(1-t)+np.array(q,float)*t for p,q in zip(a[1:],b[1:])) if a[0]==b[0]!='mix' else ('mix',a,b,t)
        elif isinstance(a,(str,int)) and isinstance(b,(str,int)) and k=='headabs': out[k]=a if t<.5 else b
        else: out[k]=np.array(a,float)*(1-t)+np.array(b,float)*t
    return out
def blendM(A,B,t):
    M=A.copy()
    for i in range(NB): M[i,:3,:3]=slerp(A[i,:3,:3],B[i,:3,:3],t); M[i,:3,3]=A[i,:3,3]*(1-t)+B[i,:3,3]*t
    return M
def ortho(M):
    u,_,v=np.linalg.svd(M[...,:3,:3]); d=np.linalg.det(u@v); u=u.copy(); u[...,:,2]*=d[...,None]; M=M.copy(); M[...,:3,:3]=u@v; return M
def smooth(M,sig,loop):
    if sig<=.01: return M
    r=int(math.ceil(sig*3)); w=np.exp(-.5*(np.arange(-r,r+1)/sig)**2); w/=w.sum(); n=len(M); o=np.zeros_like(M)
    for j,a in zip(range(-r,r+1),w): i=np.arange(n)+j; o+=a*M[i%n if loop else np.clip(i,0,n-1)]
    return ortho(o)
def _tr(a,b): # 最小旋转 a->b
    c=np.cross(a,b); n=np.linalg.norm(c); return np.eye(3) if n<1e-9 else rodr(c/n,math.atan2(n,a@b))
def _swing(u,q,lim,sg):
    """沿轴 u[k] 的转角曲线，遇到超过 lim 度/帧的突跳就地抹平，返回每帧需要补转的角度"""
    n=len(u); e=[nz(q[0]-u[0]*(q[0]@u[0]))]
    for k in range(1,n): v=_tr(u[k-1],u[k])@e[-1]; e.append(nz(v-u[k]*(v@u[k])))
    f=np.unwrap([math.atan2(np.cross(e[k],q[k])@u[k],e[k]@q[k]) for k in range(n)]); st=np.abs(np.diff(f)); w=np.zeros(n)
    for k in np.where(st>math.radians(lim))[0]: d=np.abs(np.arange(n)-k-.5); w=np.maximum(w,np.clip((9-d)/4,0,1))
    r=int(sg*3); g=np.exp(-.5*(np.arange(-r,r+1)/sg)**2); g/=g.sum(); h=np.convolve(np.pad(f,r,mode='edge'),g,'valid'); return (h-f)*w
def tame(M,loop,lim=38):
    """消除手臂一帧内翻转：肘的摆角、前臂扭转、手与手中武器"""
    M=np.array(M,float); N=len(M); T=np.concatenate([M]*3) if loop else M
    for s in 'LR':
        a,b,c=(BI[x+s] for x in('uarm','farm','hand'))
        if abs(np.linalg.det(T[0,a,:3,:3]))<.1: continue
        A,E,W=T[:,a,:3,3],T[:,b,:3,3].copy(),T[:,c,:3,3]; u=np.array([nz(x) for x in W-A]); y=nz(RJ[b]-RJ[a]); z=nz(np.array([0,0,-1.])-y*-y[2]); q=T[:,a,:3,:3]@z; q=np.array([nz(x-v*(x@v)) for x,v in zip(q,u)]); d=_swing(u,q,lim,2.2)
        for k in np.where(np.abs(d)>1e-4)[0]: r=rodr(u[k],d[k]); T[k,a,:3,:3]=r@T[k,a,:3,:3]; T[k,b,:3,:3]=r@T[k,b,:3,:3]; T[k,b,:3,3]=A[k]+r@(E[k]-A[k])
        E=T[:,b,:3,3]
        for it in range(3): # 上臂自身的扭转
            u=np.array([nz(x) for x in E-A]); y=nz(RJ[b]-RJ[a]); z=nz(np.array([0,0,-1.])-y*-y[2]); q=T[:,a,:3,:3]@z; q=np.array([nz(x-v*(x@v)) for x,v in zip(q,u)]); d=_swing(u,q,lim,2.4)
            for k in np.where(np.abs(d)>1e-4)[0]: T[k,a,:3,:3]=rodr(u[k],d[k])@T[k,a,:3,:3]
        u=np.array([nz(x) for x in W-E]); y=nz(RJ[c]-RJ[b]); z=nz(np.array([0,0,-1.])-y*-y[2]); q=T[:,b,:3,:3]@z; q=np.array([nz(x-v*(x@v)) for x,v in zip(q,u)]); d=_swing(u,q,lim,2.0)
        for k in np.where(np.abs(d)>1e-4)[0]: T[k,b,:3,:3]=rodr(u[k],d[k])@T[k,b,:3,:3]
    for g in((BI['handL'],),(BI['handR'],),(BI['weapon'],)):
        for i in g:
            for it in range(3):
                j=[np.linalg.norm(rot_log(T[k,i,:3,:3].T@T[k+1,i,:3,:3])) for k in range(len(T)-1)]; k=int(np.argmax(j))
                if j[k]<math.radians(55): break
                for k in [x for x in np.where(np.array(j)>math.radians(55))[0]]:
                    x0,x1=max(0,k-2),min(len(T)-1,k+3); X,Y=T[x0,i,:3,:3].copy(),T[x1,i,:3,:3].copy()
                    for m in range(x0+1,x1): T[m,i,:3,:3]=slerp(X,Y,(m-x0)/(x1-x0))
    return T[N:2*N] if loop else T
FINE=60
def keyed(K,dur,loop=False,fps=FPS,sig=.055,ease=.6,live=0.):
    """K: [(t,pose)] 秒; sig 平滑秒数; ease 0 匀速 1 缓入缓出; live 呼吸与微晃幅度"""
    n=int(round(dur*FINE)); m=n if loop else n+1; out=[]; rod=[]; hr=any('rod' in k[1] for k in K)
    for k in range(m):
        t=k/FINE; j=max(i for i in range(len(K)) if K[i][0]<=t+1e-6)
        if j==len(K)-1: Q=dict(K[-1][1])
        else: a=(t-K[j][0])/(K[j+1][0]-K[j][0]); a=a*(1-ease)+a*a*(3-2*a)*ease; Q=lerpP(K[j][1],K[j+1][1],a)
        if live: w=2*math.pi*k/n; b=live*np.array([.5*math.sin(w),.9*math.sin(w*max(1,round(dur/3.4)))+.3*math.sin(w*2),.5*math.sin(w+1.2)]); Q['spR']=np.array(Q.get('spR',(0,0,0)),float)+b; Q['hip']=np.array(Q.get('hip',(0,.9,0)),float)+[.004*live*math.sin(w+.4),-.002*live*(1-math.cos(w*2)),0]
        out.append(pose(Q)); rod.append(np.array(Q.get('rod',(0,0,0)),float))
    M=smooth(np.array(out),sig*FINE,loop); rod=np.array(rod)
    if hr:
        W=M[:,BI['weapon']]; q=W.copy(); q[:,:3,3]+=np.einsum('nij,nj->ni',W[:,:3,:3],rod); M=np.concatenate([M,q[:,None]],1)
    o=int(round(dur*fps)); i=np.round(np.arange(o if loop else o+1)*FINE/fps).astype(int); return M[np.minimum(i,len(M)-1)]
# ---------- 动捕 ----------
def bvh(path):
    L=open(path).read().split('\n'); J=[]; st=[]; i=0; par=[]; off=[]; ch=[]; nm=[]
    while not L[i].startswith('MOTION'):
        w=L[i].split(); 
        if w:
            if w[0] in('ROOT','JOINT','End'): nm.append(w[1] if w[0]!='End' else nm[st[-1]]+'_e'); par.append(st[-1] if st else -1); off.append(None); ch.append([]); st.append(len(nm)-1)
            elif w[0]=='OFFSET': off[st[-1]]=[float(x) for x in w[1:4]]
            elif w[0]=='CHANNELS': ch[st[-1]]=w[2:]
            elif w[0]=='}': st.pop()
        i+=1
    ft=float(L[i+2].split(':')[1]); D=np.array([[float(x) for x in l.split()] for l in L[i+3:] if l.strip()]); n=len(D); G=np.zeros((n,len(nm),3,3)); P=np.zeros((n,len(nm),3)); c=0; O=np.array(off)
    for j in range(len(nm)):
        R=np.repeat(np.eye(3)[None],n,0); t=np.repeat(O[j][None],n,0)
        for k in ch[j]:
            v=D[:,c]; c+=1
            if k.endswith('position'): 
                if j==0: t=t.copy(); t[:,'XYZ'.index(k[0])]=v
            else:
                a=np.radians(v); C,S=np.cos(a),np.sin(a); Q=np.zeros((n,3,3)); q='XYZ'.index(k[0]); u,w=(q+1)%3,(q+2)%3; Q[:,q,q]=1; Q[:,u,u]=C; Q[:,w,w]=C; Q[:,u,w]=-S; Q[:,w,u]=S; R=R@Q
        if par[j]<0: G[:,j]=R; P[:,j]=t
        else: G[:,j]=G[:,par[j]]@R; P[:,j]=P[:,par[j]]+np.einsum('nij,j->ni',G[:,par[j]],O[j])
    return nm,O,par,G,P,ft
MAP=dict(hips='Hips',spine='LowerBack',chest='Spine1',neck='Neck',head='Head',clavL='LeftShoulder',uarmL='LeftArm',farmL='LeftForeArm',handL='LeftHand',clavR='RightShoulder',uarmR='RightArm',farmR='RightForeArm',handR='RightHand',thighL='LeftUpLeg',shinL='LeftLeg',footL='LeftFoot',thighR='RightUpLeg',shinR='RightLeg',footR='RightFoot')
def mocap(path,t0=None,t1=None,fps=FPS,face=True,rate=1.):
    """返回 [(R全局 NBx3x3, hip)] ，朝向 +z，单位米"""
    nm,O,par,G,P,ft=bvh(path); ix={n:i for i,n in enumerate(nm)}; n=len(G); leg=np.linalg.norm(O[ix['LeftLeg']])+np.linalg.norm(O[ix['LeftFoot']]); tl=np.linalg.norm(RJ[BI['shinL']]-RJ[BI['thighL']])+np.linalg.norm(RJ[BI['footL']]-RJ[BI['shinL']]); sc=tl/leg
    a=int((t0 or 0)/ft); b=int(t1/ft) if t1 else n; T=np.arange(a,min(b,n)-1,rate/fps/ft); al={}
    for t,s in MAP.items():
        if t[:-1] in TIP: kid={'thigh':'Leg','shin':'Foot','uarm':'ForeArm','farm':'Hand'}[t[:-1]]; ds=O[ix[('Left' if t[-1]=='L' else 'Right')+kid]]; al[t]=align(rd(t),ds)
        elif t[:4]=='hand': al[t]=al['farm'+t[-1]]
        elif t[:4]=='foot': al[t]=np.eye(3)
        else: al[t]=np.eye(3)
    fr=[]
    for x in T:
        i=int(x); u=x-i; R=np.repeat(np.eye(3)[None],NB,0)
        for t,s in MAP.items(): R[BI[t]]=slerp(G[i,ix[s]],G[min(i+1,n-1),ix[s]],u)@al[t]
        fr.append([R,(P[i,0]*(1-u)+P[min(i+1,n-1),0]*u)*sc])
    if face: # 统一朝向: 用起止位移或首帧髋方向
        d=fr[-1][1]-fr[0][1]; d[1]=0; f=fr[0][0][0]@np.array([0,0,1.]); d=d if np.linalg.norm(d)>.6 and face!='hip' else f; y=euler(-math.degrees(math.atan2(d[0],d[2]))); o=fr[0][1]*[1,0,1]
        for q in fr: q[0]=np.einsum('ij,njk->nik',y,q[0]); q[1]=y@(q[1]-o)
    return fr
def footlow(M): return min(M[BI['foot'+s],1,3]-.07+min(0,(M[BI['foot'+s],:3,:3]@np.array([0,-.035,.13]))[1]+.035)*1. for s in 'LR')
def fromR(R,hip,P=None):
    M,pos=fk(R,hip); R=R.copy()
    for s in 'LR': R[BI['tail'+s]]=slerp(R[0],R[BI['thigh'+s]],.35)
    if P: weapon(R,pos,P)
    M=np.zeros((NB,4,4)); M[:,3,3]=1; M[:,:3,:3]=R; M[:,:3,3]=pos; return M
