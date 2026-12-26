"""手腕求解：武器和掌心位置都不动，在 绕握把转 θ / 握法倾斜 a,b / 手肘外摆 ψ 四个自由度里
找出手腕最自然、前后帧最连贯的姿态。先粗网格 + 动态规划定大方向，再逐级细化。由 animbake.clean 调用"""
from anim import *
D=math.degrees; nzv=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def rodv(ax,a):
    """ax (...,3) 单位轴, a (...) 弧度 -> (...,3,3)"""
    sh=np.broadcast_shapes(np.shape(ax)[:-1],np.shape(a)); a=np.broadcast_to(a,sh); ax=np.broadcast_to(ax,sh+(3,)); c,s=np.cos(a),np.sin(a); x,y,z=ax[...,0],ax[...,1],ax[...,2]; t=1-c
    return np.stack([np.stack([t*x*x+c,t*x*y-s*z,t*x*z+s*y],-1),np.stack([t*x*y+s*z,t*y*y+c,t*y*z-s*x],-1),np.stack([t*x*z-s*y,t*y*z+s*x,t*z*z+c],-1)],-2)
def frv(y,zz): z=nzv(zz-y*(zz*y).sum(-1,keepdims=True)); x=np.cross(y,z); return np.stack([x,y,z],-1)
class Arm:
    def __init__(s,sd):
        H=HAND[sd]; s.sd=sd; s.ia,s.ib,s.ic=(BI[k+sd] for k in('uarm','farm','hand')); s.kn=H['kn']; s.fd=H['fd']; s.pn=nz(np.cross(s.kn,s.fd)); s.off=H['pc']-H['w']
        r1=RJ[s.ib]-RJ[s.ia]; r2=RJ[s.ic]-RJ[s.ib]; s.l1,s.l2=np.linalg.norm(r1),np.linalg.norm(r2); ref=np.array([0,0,-1.]); s.B1=frv(nz(r1),ref).T; s.B2=frv(nz(r2),ref).T
        u=nz(r2); s.u=u; s.k=nz(H['kn']-u*(H['kn']@u)); p=np.cross(s.k,u); s.p=p if p@H['pn']>0 else -p
    def solve(s,A,G,R0,q0,x):
        """A 肩 G 掌心 R0 原手向 q0 原肘向; x[...,4]=(θ,a,b,ψ) 弧度"""
        O=rodv(s.kn,x[...,0])@rodv(s.fd,x[...,1])@rodv(s.pn,x[...,2]); Rh=R0@O; W=G-Rh@s.off; d=W-A; n=np.linalg.norm(d,axis=-1,keepdims=True); L=s.l1+s.l2; Dd=np.clip(n,abs(s.l1-s.l2)+.02,L*.9985); u=d/np.maximum(n,1e-6)
        X=(s.l1**2-s.l2**2+Dd**2)/(2*Dd); h=np.sqrt(np.maximum(s.l1**2-X*X,0)); q=nzv(q0-u*(q0*u).sum(-1,keepdims=True)); q=(rodv(u,x[...,3])@q[...,None])[...,0]; E=A+u*X+q*h; W2=A+u*Dd
        n1=nzv(E-A); n2=nzv(W2-E); Ra=frv(n1,q)@s.B1; Rb=frv(n2,q)@s.B2; Q=np.swapaxes(Rb,-1,-2)@Rh; v=Q@s.u; fl=np.arctan2(v@s.p,v@s.u); dv=np.arcsin(np.clip(v@s.k,-1,1))
        # 扭转: 去掉弯折后绕前臂轴的转角
        c=(v@s.u); ax=np.cross(np.broadcast_to(s.u,v.shape),v); K=1/np.maximum(1+c,.02); S=np.eye(3)+_sk(ax)+(_sk(ax)@_sk(ax))*K[...,None,None]; T=np.swapaxes(S,-1,-2)@Q; e=T@s.k; tw=np.arctan2(np.cross(np.broadcast_to(s.k,e.shape),e)@s.u,e@s.k)
        return dict(O=O,Rh=Rh,W=W2,E=E,Ra=Ra,Rb=Rb,fl=fl,dv=dv,tw=tw,miss=(n[...,0]-Dd[...,0]),axis=n2,q=q)
def _sk(a): z=np.zeros(a.shape[:-1]); return np.stack([np.stack([z,-a[...,2],a[...,1]],-1),np.stack([a[...,2],z,-a[...,0]],-1),np.stack([-a[...,1],a[...,0],z],-1)],-2)
sq=lambda v:v*v
def cost(r,x,held,Ci,Co,A,free=None):
    """held: 0..1 是否握着武器; Ci,Co 胸骨逆变换，用来避开躯干"""
    r_=math.radians; f=r['fl']; dv=r['dv']; t=r['tw']
    c=sq(np.where(f>0,f/r_(48),f/r_(42)))+sq(np.where(dv>0,dv/r_(16),dv/r_(26)))+.55*sq(t/r_(62))
    c=c+9*sq(np.maximum(f-r_(66),0)/r_(15))+9*sq(np.maximum(-f-r_(58),0)/r_(15))+9*sq(np.maximum(dv-r_(20),0)/r_(10))+9*sq(np.maximum(-dv-r_(34),0)/r_(10))+9*sq(np.maximum(np.abs(t)-r_(85),0)/r_(18))
    tl=x[...,1]**2+x[...,2]**2; c=c+(.25+.75*held)*(.8*tl/sq(r_(38)))+.10*sq(x[...,0]/r_(90))+(.12+.5*(1-held))*0+.30*sq(x[...,3]/r_(45))
    e=((r['E']-Co)[...,None,:]@np.swapaxes(Ci,-1,-2))[...,0,:]; ex=np.abs(e[...,0])/.215; ez=(e[...,2]-.0)/.15; ins=np.maximum(1.15-np.sqrt(ex*ex+ez*ez),0)*((e[...,1]>-.42)&(e[...,1]<.18)); c=c+14*ins**1.0
    up=np.maximum(r['E'][...,1]-A[...,1]-.02,0); c=c+5*up/.15
    return c+400*np.abs(r['miss'])/.10
def fixhand(M,loop,sd,fixed=None,lam=1.8,turn=None):
    """fixed: 固定偏转矩阵（盾手），只调手肘"""
    n=len(M); a=Arm(sd); A=M[:,a.ia,:3,3]; R0=M[:,a.ic,:3,:3]; W0=M[:,a.ic,:3,3]; G=W0+np.einsum('nij,j->ni',R0,a.off)
    E=M[:,a.ib,:3,3]; u=nzv(W0-A); q0=E-A; q0=q0-u*(q0*u).sum(-1,keepdims=True); bad=np.linalg.norm(q0,axis=-1)<.02; q0=np.where(bad[:,None],np.array([0,-.3,-1.]),q0); q0=nzv(q0)
    ch=BI['chest']; Ci=np.swapaxes(M[:,ch,:3,:3],-1,-2); Co=M[:,ch,:3,3]
    Wp=M[:,BI['weapon']]; ax=Wp[:,:3,1]; dd=G-Wp[:,:3,3]; ds=np.linalg.norm(dd-ax*(dd*ax).sum(-1,keepdims=True),axis=-1); al=np.abs(np.einsum('ni,ni->n',np.einsum('nij,j->ni',R0,a.kn),ax)); held=((ds<.06)&(al>.75)).astype(float)
    if turn is not None: R0=R0@turn; held=np.zeros(n)
    if fixed is not None: R0=R0@fixed; held=np.full(n,3.)
    st0=np.array([np.linalg.norm(rot_log(R0[i].T@R0[(i+1)%n])) for i in range(n)]); ab=st0>math.radians(35)
    r_=math.radians
    if fixed is None: th=np.arange(-180,180,20); tl=[(0,0)]+[(t*math.cos(p),t*math.sin(p)) for t in(22,45,68) for p in np.arange(8)*math.pi/4]
    else: th=[0]; tl=[(0,0)]+[(t*math.cos(p),t*math.sin(p)) for t in(14,28) for p in np.arange(8)*math.pi/4]
    ps=[-80,-60,-40,-20,0,20,40,60,80]; g=np.array([(t,x,y,p) for t in th for p in ps for x,y in tl],float)*math.pi/180; nt=len(tl); m=len(g)//nt
    U=np.zeros((n,m)); X=np.zeros((n,m,4)); OO=np.zeros((n,m,3,3)); ex=lambda v,k:v[k][None]
    for i in range(n):
        r=a.solve(A[i],G[i],R0[i],q0[i],g); c=cost(r,g,held[i],Ci[i],Co[i],A[i]).reshape(m,nt); j=c.argmin(1); k=np.arange(m)*nt+j; U[i]=c[np.arange(m),j]; X[i]=g[k]; OO[i]=(r['O'])[k]
    # 动态规划；循环动作跑三遍取中间
    idx=np.arange(n) if not loop else np.concatenate([np.arange(n)]*3); N=len(idx); F=U[idx[0]].copy(); bk=np.zeros((N,m),int); I9=OO.reshape(n,m,9)
    for t in range(1,N):
        i,j=idx[t-1],idx[t]; P=np.maximum((R0[i]@OO[i]).reshape(m,9)@(R0[j]@OO[j]).reshape(m,9).T,-9 if ab[i] else I9[i]@I9[j].T)
        an=np.arccos(np.clip((P-1)/2,-1,1)); dp=X[i][:,3][:,None]-X[j][:,3][None]; Z=F[:,None]+lam*(sq(an/r_(30))+.5*sq(dp/r_(30))); bk[t]=Z.argmin(0); F=Z.min(0)+U[j]
    s=int(F.argmin()); seq=np.zeros(N,int)
    for t in range(N-1,-1,-1): seq[t]=s; s=bk[t][s]
    seq=seq[n:2*n] if loop else seq; x=X[np.arange(n),seq].copy()
    # 逐级细化：红黑交替，邻帧连贯
    nx=(np.arange(n)+1); pv=np.arange(n)-1
    if loop: nx%=n; pv%=n
    has_n=(nx<n); has_p=(pv>=0); nx=np.minimum(nx,n-1); pv=np.maximum(pv,0)
    def sm(On,xn,i,O,xx): # 与邻帧之差
        o=np.zeros(xn.shape[:-1])
        for nb,has,ab_ in((nx[i],has_n[i],ab[i]),(pv[i],has_p[i],ab[pv[i]])):
            Pa=np.einsum('nkab,nab->nk',On,O[nb]); Pb=np.einsum('nkab,nab->nk',R0[i][:,None]@On,R0[nb]@O[nb]); an=np.arccos(np.clip((np.where(ab_[:,None],Pb,np.maximum(Pa,Pb))-1)/2,-1,1)); o+=has[:,None]*(sq(an/r_(12))+.5*sq((xn[...,3]-xx[nb][:,None,3])/r_(14)))
        return lam*o
    for st in(12,12,8,8,5,5,3,3,2,2,1,1,1):
        dl=np.concatenate([np.zeros((1,4)),np.eye(4),-np.eye(4)])*r_(st)
        if fixed is not None: dl=dl[[0,2,3,4,6,7,8]]
        for col in(0,1):
            i=np.arange(col,n,2)
            if not len(i): continue
            O=a.solve(A,G,R0,q0,x)['O']; xn=x[i][:,None]+dl[None]
            if fixed is not None: t_=np.hypot(xn[...,1],xn[...,2]); xn[...,1:3]*=np.minimum(1,r_(30)/np.maximum(t_,1e-6))[...,None]
            r=a.solve(A[i][:,None],G[i][:,None],R0[i][:,None],q0[i][:,None],xn); c=cost(r,xn,held[i][:,None],Ci[i][:,None],Co[i][:,None],A[i][:,None])+sm(r['O'],xn,i,O,x); x[i]=xn[np.arange(len(i)),c.argmin(1)]
    r=a.solve(A,G,R0,q0,x); T=M.copy(); T[:,a.ia,:3,:3]=r['Ra']; T[:,a.ib,:3,3]=r['E']; T[:,a.ic,:3,3]=r['W']; T[:,a.ic,:3,:3]=r['Rh']; T[:,a.ib,:3,:3]=rodv(r['axis'],np.clip(r['tw'],-1.75,1.75)*.62)@r['Rb']; return T,r
# 盾手：手摆正的固定偏转；盾的网格在 era.py 里反向转回去，所以盾不动
DSH=np.array([[0.5757,-0.412,0.7062],[0.7704,0.5626,-0.2999],[-0.2737,0.7168,0.6413]])
def lim(r): return np.maximum.reduce([r['fl']/math.radians(80),-r['fl']/math.radians(70),r['dv']/math.radians(25),-r['dv']/math.radians(40),np.abs(r['tw'])/math.radians(95)])
def now(M,sd):
    """现状是否超限（按肘平面定前臂的中立扭转）"""
    a=Arm(sd); A=M[:,a.ia,:3,3]; R0=M[:,a.ic,:3,:3]; W0=M[:,a.ic,:3,3]; G=W0+np.einsum('nij,j->ni',R0,a.off); u=nzv(W0-A); q0=M[:,a.ib,:3,3]-A; return a.solve(A,G,R0,nzv(q0),np.zeros((len(M),4)))
def fixclip(M,loop,shield=None,die=False):
    M=np.array(M,float); o=[]
    for sd in 'LR':
        r=now(M,sd); b=lim(r).max()
        sh=shield if sd=='L' else None
        if b<=.8 and sh is None: o.append((b,b)); continue
        M,r2=fixhand(M,loop,sd,None if die else sh,turn=sh if die else None); o.append((b,lim(r2).max()))
    return M,o
if __name__=='__main__':
    import time; K=sys.argv[1]; C=np.load(f'/home/user/total-war/assets-src/raw/{K}.npy' if K in('men','cav') else f'/home/user/total-war/assets-src/raw/{K}.npy',allow_pickle=True).item(); t=time.time()
    for n in sys.argv[2:] or C: v=C[n]; M,o=fixclip(v[0],v[1],DSH if K in('swd','spr') else None,n[:3]=='die' or n[:4]=='hurt'); print(n,len(M),[f'{a:.2f}→{b:.2f}' for a,b in o],round(time.time()-t,1),flush=True)
