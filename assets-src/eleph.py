"""战象：距离场塑形 -> 网格 + 骨骼权重；步态。as=印度象（塞琉古），af=矮小的北非象（迦太基）"""
import sys; sys.path.insert(0,'/home/user/total-war/assets-src'); sys.path.insert(0,'/home/user/total-war/art')
import numpy as np, math
from skimage.measure import marching_cubes
from horse import cap,ell,smin,smax,Rx,Ry,Rz
from scipy.interpolate import PchipInterpolator as Pch
EB=['body','fore','neck','head','tr1','tr2','tr3','tr4','tr5','earL','earR','tail1','tail2','fuL','ffL','fcL','fuR','ffR','fcR','htL','hgL','hhL','htR','hgR','hhR']; EI={n:i for i,n in enumerate(EB)}; EN=len(EB)
EP=[-1,0,1,2,3,4,5,6,7,3,3,0,11,1,13,14,1,16,17,0,19,20,0,22,23]
def loftz(P,st,n=2.2):
    st=np.array(st,float); z=np.clip(P[...,2],st[0,0],st[-1,0]); s=Pch(st[:,0],st[:,1:])(z); cy=(s[...,0]+s[...,1])/2; ry=(s[...,0]-s[...,1])/2; rx=s[...,2]; Y=(P[...,1]-cy)/ry; k=(np.abs(P[...,0]/rx)**n+np.abs(Y)**n)**(1/n); d=(k-1)*np.minimum(rx,ry); dz=np.maximum(np.maximum(st[0,0]-P[...,2],P[...,2]-st[-1,0]),0); return np.where(dz>0,np.hypot(np.maximum(d,0),dz),d)
class Ele:
    def __init__(s,af=0):
        s.af=af; J=dict(body=(0,2.05,-.55),fore=(0,2.10,.40),neck=(0,2.40,1.02),head=(0,2.52,1.42),tr1=(0,2.26,2.02),tr2=(0,1.80,2.21),tr3=(0,1.34,2.29),tr4=(0,.90,2.31),tr5=(0,.50,2.36),tail1=(0,2.30,-1.42),tail2=(0,1.70,-1.60))
        for q,x in(('L',1),('R',-1)): J.update({'ear'+q:(x*.40,2.62,1.52),'fu'+q:(x*.40,2.02,.78),'ff'+q:(x*.43,1.30,.66),'fc'+q:(x*.41,.58,.74),'ht'+q:(x*.34,1.92,-.80),'hg'+q:(x*.42,1.14,-.66),'hh'+q:(x*.40,.42,-.92)})
        s.tip=np.array([0,.17,2.50]); s.J={k:np.array(v,float) for k,v in J.items()}
        if af: # 头低一点、背在肩后凹下去
            for k in('head','neck','tr1','tr2','tr3','tr4','tr5','earL','earR'): s.J[k]=s.J[k]+[0,.03,-.02]
        s.R=np.array([s.J[n] for n in EB])
        s.F0=s.J['fcL'][2]; s.H0=s.J['hhL'][2]
        if af: s.back=[(-1.50,2.10,1.80,.10),(-1.42,2.40,1.46,.42),(-1.20,2.70,1.26,.60),(-.85,2.78,1.20,.70),(-.40,2.66,1.15,.74),(.0,2.60,1.13,.74),(.40,2.70,1.16,.69),(.75,2.84,1.24,.60),(1.05,2.80,1.42,.48),(1.30,2.62,1.66,.34)]
        else: s.back=[(-1.50,2.00,1.75,.10),(-1.42,2.28,1.45,.42),(-1.20,2.55,1.24,.61),(-.85,2.76,1.17,.71),(-.40,2.91,1.12,.77),(.0,2.94,1.12,.78),(.40,2.86,1.18,.72),(.75,2.76,1.26,.62),(1.05,2.70,1.42,.50),(1.30,2.60,1.65,.36)]
    def parts(s,P):
        X=P.copy(); X[...,0]=np.abs(X[...,0]); D={}; J=s.J; b=loftz(P,s.back)
        b=smin(b,ell(X,(.30,1.98,-.92),(.36,.62,.46),-8),.14); b=smin(b,ell(X,(.33,2.02,.74),(.24,.62,.36),6),.14); b=smin(b,ell(X,(0,1.50,.98),(.36,.34,.34)),.14)
        if not s.af: b=smin(b,cap(P,(0,2.70,-1.00),(0,2.86,.20),.09,.09),.12)
        else: b=smin(b,cap(P,(0,2.70,-1.0),(0,2.54,-.10),.08,.08),.10)
        D['body']=b
        D['neck']=smin(cap(P,(0,2.22,.95),(0,2.42,1.46),.55,.43,.86),cap(P,(0,2.60,.80),(0,2.72,1.40),.20,.22,1.1),.12)
        if s.af: h=ell(P,(0,2.56,1.66),(.39,.44,.44),-24); h=smin(h,ell(P,(0,2.78,1.52),(.27,.22,.30),-20),.14); h=smin(h,cap(P,(0,2.72,1.74),(0,2.30,2.06),.24,.24,1.1),.12)
        else: h=ell(P,(0,2.58,1.70),(.42,.48,.40),-8); h=smin(h,ell(X,(.17,2.98,1.62),(.19,.20,.24)),.12); h=smin(h,cap(P,(0,2.76,1.88),(0,2.30,2.06),.25,.25,1.08),.14); h=smax(h,-ell(P,(0,3.14,1.72),(.045,.22,.30)),.10); h=smin(h,ell(X,(.12,2.70,2.00),(.14,.12,.09)),.08)
        h=smin(h,ell(X,(.25,2.26,1.66),(.16,.27,.28)),.12) # 腮
        h=smin(h,cap(P,(0,2.02,1.52),(0,1.90,1.92),.17,.10,1.15),.10) # 下颌
        h=smin(h,cap(X,(.17,2.30,1.94),(.215,2.02,2.10),.12,.085),.08) # 象牙根的肉鞘
        ey=np.array([.335 if s.af else .345,2.42,1.90]); h=smax(h,-ell(X,ey+[.05,0,.0],(.09,.075,.10)),.07); h=smin(h,ell(X,ey-[.022,0,0],(.05,.042,.052)),.025); s.eye=ey
        tm=ell(X,(.40,2.62,1.80),(.06,.14,.10)); h=smax(h,-tm,.10) # 太阳穴凹
        D['head']=h
        ch=[J['tr1']+[0,.10,-.06],J['tr2'],J['tr3'],J['tr4'],J['tr5'],s.tip]; r=[.255,.185,.145,.118,.092,.066]
        for i in range(5): D['tr%d'%(i+1)]=cap(P,ch[i],ch[i+1],r[i],r[i+1],1.06)
        d=D['tr5']; d=smax(d,-cap(P,s.tip+[0,-.03,.015],s.tip+[0,.10,-.02],.034,.02),.012); D['tr5']=d
        for q,x in(('L',1),('R',-1)):
            Q=P*np.array([x,1,1]); g=lambda n:J[n+'L']
            a,e,w=g('fu'),g('ff'),g('fc'); D['fu'+q]=smin(cap(Q,a+[-.02,0,-.02],e+[0,.02,0],.33,.245,.80),ell(Q,e+[0,.06,-.10],(.15,.22,.16)),.08)
            D['ff'+q]=smin(cap(Q,e,w+[0,.02,0],.235,.188,.92),ell(Q,w+[0,.02,.03],(.178,.17,.178)),.05); D['fc'+q]=s.foot(Q,w,(w[0],0,w[2]+.02),.180,.215)
            a,e,w=g('ht'),g('hg'),g('hh'); D['ht'+q]=smin(cap(Q,a+[.02,0,-.02],e+[0,.02,0],.45,.265,.74),ell(Q,e+[.0,.02,.05],(.19,.22,.20)),.07)
            D['hg'+q]=smin(cap(Q,e,w+[0,.02,0],.240,.170,.92),ell(Q,w+[0,.03,-.05],(.13,.15,.13)),.05); D['hh'+q]=s.foot(Q,w,(w[0],0,w[2]+.07),.165,.200)
        return D
    @staticmethod
    def foot(Q,w,c,r0,r1):
        c=np.array(c); p=cap(Q,w,c+[0,.10,0],r0,r1*.95,.97); y=Q[...,1]; d=np.hypot(Q[...,0]-c[0],(Q[...,2]-c[2])*.94)-(r1+.012*np.clip(1-y/.12,0,1)); d=smax(d,y-.18,.10); d=smax(d,.004-y,.02); o=smin(p,d,.07)
        for a in(-.75,-.25,.25,.75): o=smin(o,ell(Q,c+[math.sin(a)*(r1+.004),.05,math.cos(a)*(r1+.010)],(.044,.052,.022)),.010)
        return smax(o,-y,.004)
    def field(s,P):
        D=s.parts(P); o=smin(D['body'],D['neck'],.16); o=smin(o,D['head'],.10); t=D['tr1']
        for i in range(2,6): t=smin(t,D['tr%d'%i],.03)
        o=smin(o,t,.09)
        for q in 'LR': o=smin(o,smin(smin(D['fu'+q],D['ff'+q],.05),D['fc'+q],.03),.10); o=smin(o,smin(smin(D['ht'+q],D['hg'+q],.07),D['hh'+q],.03),.11)
        return o,D
    def mesh(s,h=.030):
        x=np.arange(-.96,.961,h); y=np.arange(-.04,3.32,h); z=np.arange(-1.62,2.80,h); vol=np.zeros((len(x),len(y),len(z)),np.float32)
        for i in range(0,len(x),8): vol[i:i+8]=s.field(np.stack(np.meshgrid(x[i:i+8],y,z,indexing='ij'),-1))[0]
        V,F,_,_=marching_cubes(vol,0,spacing=(h,)*3); V=V+[x[0],y[0],z[0]]; e=.006
        for _ in range(2):
            d=s.field(V)[0]; g=np.stack([s.field(V+np.eye(3)[i]*e)[0]-s.field(V-np.eye(3)[i]*e)[0] for i in range(3)],-1)/(2*e); g/=np.maximum(np.linalg.norm(g,axis=1,keepdims=True),.3); V=V-g*np.clip(d,-.02,.02)[:,None]
        return V,F[:,::-1]
    def weights(s,V):
        D=s.parts(V); W=np.zeros((len(V),EN))
        for n,d in D.items():
            k=.075 if n in('body','neck','head') or n[:2] in('fu','ht') else .045; w=np.exp(-np.maximum(d,0)/k)
            if n=='body': t=np.clip((V[:,2]+.45)/.8,0,1); t=t*t*(3-2*t); W[:,0]+=w*(1-t); W[:,1]+=w*t
            else: W[:,EI[n]]+=w*(1.25 if n[0] in 'fht' and n!='head' else 1)
        for q,x in(('L',1),('R',-1)):
            for n in('fu','ff','fc','ht','hg','hh'): W[:,EI[n+q]]*=np.clip((V[:,0]*x+.03)/.10,0,1)
            for n in('fu','ht'): W[:,EI[n+q]]*=np.clip((2.30-V[:,1])/.85,0,1)*np.clip((np.abs(V[:,0])-.12)/.16,0,1)
            W[:,EI['ff'+q]]*=V[:,1]<1.62; W[:,EI['hg'+q]]*=V[:,1]<1.50
        for i in range(5): W[:,EI['tr%d'%(i+1)]]*=V[:,2]>1.72
        W[:,EI['tr1']]*=np.clip((2.62-V[:,1])/.5,0,1)
        # 鼻子：沿长度平滑过渡
        ch=np.array([s.J['tr%d'%i] for i in range(1,6)]+[s.tip]); m=(W[:,EI['tr2']:EI['tr5']+1].sum(1)+W[:,EI['tr1']])>.5
        W/=np.maximum(W.sum(1,keepdims=True),1e-9); return W
    # ---- 耳朵、象牙、尾巴 ----
    def ear(s,q):
        """一片薄扇：外缘波浪，贴着颈侧，耳根在头后。返回 V,F,uv(0..1),W"""
        x=1 if q=='L' else -1; nu,nv=14,16; a=s.J['ear'+q]*[x,1,1]
        if s.af: top=[(0,.20),(.18,.36),(.5,.40),(.80,.20),(1,-.10)]; bot=[(0,-.30),(.25,-.62),(.55,-.92),(.80,-.80),(1,-.42)]; L=.98
        else: top=[(0,.12),(.2,.24),(.55,.20),(.80,.06),(1,-.16)]; bot=[(0,-.26),(.25,-.50),(.55,-.70),(.80,-.60),(1,-.34)]; L=.58
        tf,bf=(Pch(*np.array(k).T) for k in(top,bot)); V=[]; UV=[]
        for side in(0,1):
            for i in range(nu):
                u=i/(nu-1); 
                for j in range(nv):
                    v=j/(nv-1); y=tf(u)*(1-v)+bf(u)*v; w=.035*math.sin(v*9+u*3)*u**1.5; o=-.05+.36*math.sin(min(1,u*1.35)*1.5)*(1 if s.af else .82)+w-(.12*u*u); fold=.05*np.clip(1-v*6,0,1)*u; th=(.016*(1-u*.6))*(1 if side==0 else -1)*(0 if i==nu-1 or j in(0,nv-1) else 1); z=-u*L*(.86-.10*v); V.append(((a[0]-.04+o+fold+th)*x,a[1]+y,a[2]+.04+z)); UV.append((u,v))
        V=np.array(V); F=[]; N=nu*nv; id_=lambda k,i,j:k*N+i*nv+j
        for i in range(nu-1):
            for j in range(nv-1): f=[id_(0,i,j),id_(0,i+1,j),id_(0,i+1,j+1),id_(0,i,j+1)]; g=[id_(1,i,j),id_(1,i,j+1),id_(1,i+1,j+1),id_(1,i+1,j)]; F+=[f,g] if x>0 else [f[::-1],g[::-1]]
        W=np.zeros((len(V),EN)); u=np.array(UV)[:,0]; k=np.clip(u*3.2,0,1); W[:,EI['ear'+q]]=k; W[:,EI['head']]=1-k; return V,F,np.array(UV),W
    def tusk(s,q):
        x=1 if q=='L' else -1; c=np.array([(.205,2.12,2.04),(.245,1.86,2.22),(.275,1.70,2.48),(.265,1.68,2.76),(.22,1.80,3.02)]) if not s.af else np.array([(.205,2.14,2.02),(.245,1.92,2.22),(.27,1.76,2.46),(.25,1.72,2.70),(.21,1.78,2.90)]); f=Pch(np.arange(5),c); n=12; V,F=tubeg([f(t)*[x,1,1] for t in np.linspace(0,4,n)],[ .062*(1-(i/(n-1))**1.7)+.007 for i in range(n)],8); W=np.zeros((len(V),EN)); W[:,EI['head']]=1; return V,F,W
    def tail(s):
        a,b=s.J['tail1'],s.J['tail2']; p=[a+[0,.02,.10],a+[0,-.10,-.06],(a+b)/2+[0,0,-.02],b,b+[0,-.35,-.01],b+[0,-.55,-.0],b+[0,-.78,.01]]; V,F=tubeg(p,[.075,.060,.042,.032,.026,.045,.008],7); W=np.zeros((len(V),EN)); k=np.repeat(np.arange(7),7); W[:,0]=np.array([1,.5,0,0,0,0,0])[k]; W[:,EI['tail1']]=np.array([0,.5,1,.5,0,0,0])[k]; W[:,EI['tail2']]=1-W[:,0]-W[:,EI['tail1']]; return V,F,W
    # ---- 姿势 ----
    def pose(s,by=0,bp=0,br=0,byaw=0,fp=0,nk=(0,0),hd=(0,0,0),tr=(0,)*5,trx=0,ear=(0,0),tl=(0,0,0),legs=None,bz=0,bx=0):
        """nk 颈俯仰/偏航；hd 头俯仰/偏航/侧倾；tr 鼻各节俯仰（正=往前上卷），trx 横摆；ear 张开角；legs 每条腿 ((z,y),末节俯仰,(横移))"""
        R=np.repeat(np.eye(3)[None],EN,0); H=s.R; p=np.zeros((EN,3)); R[0]=Ry(byaw)@Rx(bp)@Rz(br); p[0]=H[0]+[bx,by,bz]
        def put(i,Q): a=EP[i]; p[i]=p[a]+R[a]@(H[i]-H[a]); R[i]=R[a]@Q
        put(1,Rx(fp)); put(2,Ry(nk[1])@Rx(nk[0])); put(3,Ry(hd[1])@Rx(hd[0])@Rz(hd[2]))
        for i in range(5): put(4+i,Rx(-tr[i])@Rz(trx*(.35+.2*i)))
        put(EI['earL'],Ry(ear[0])); put(EI['earR'],Ry(-ear[1])); put(EI['tail1'],Rx(tl[0])@Rz(tl[2])); put(EI['tail2'],Rx(tl[1])@Rz(tl[2]))
        for q in 'LR':
            for fr in(1,0):
                a,b,c=[EI[n+q] for n in(('fu','ff','fc') if fr else ('ht','hg','hh'))]; (z,y),pa,*ex=(legs or {}).get(('F' if fr else 'H')+q,((s.F0 if fr else s.H0,0),0)); xo=ex[0] if ex else 0; P0=EP[a]; p[a]=p[P0]+R[P0]@(H[a]-H[P0]); Rf=Rx(pa); so=np.array([H[c][0],0,H[c][2]]); tg=np.array([H[c][0]+xo,y,z])-Rf@(so-H[c]); v=tg-p[a]; l1=np.linalg.norm((H[b]-H[a])[1:]); l2=np.linalg.norm((H[c]-H[b])[1:]); d=np.clip(np.linalg.norm(v[1:]),abs(l1-l2)+.05,(l1+l2)*.9995); u=np.array([0,v[1],v[2]])/np.linalg.norm(v[1:]); x=(l1*l1-l2*l2+d*d)/(2*d); h=math.sqrt(max(l1*l1-x*x,0)); n=np.array([0,-u[2],u[1]]); n=n if (n[2]<0)==bool(fr) else -n; E=p[a]+u*x+n*h; K=p[a]+u*d; ang=lambda e:math.atan2(e[2],-e[1]); lx=math.atan2(tg[0]-p[a][0]-(H[c][0]-H[a][0]),d)
                R[a]=Rz(lx)@Rx(-(ang(E-p[a])-ang(H[b]-H[a]))); R[b]=Rz(lx)@Rx(-(ang(K-E)-ang(H[c]-H[b]))); p[b]=p[a]+R[a]@(H[b]-H[a]); p[c]=p[b]+R[b]@(H[c]-H[b]); R[c]=Rf
        M=np.zeros((EN,4,4)); M[:,3,3]=1; M[:,:3,:3]=R; M[:,:3,3]=p; return M
    def skin(s,V,W,M):
        S=np.zeros((EN,3,4)); S[:,:,:3]=M[:,:3,:3]; S[:,:,3]=M[:,:3,3]-np.einsum('nij,nj->ni',M[:,:3,:3],s.R); A=np.einsum('vb,bij->vij',W,S); return np.einsum('vij,vj->vi',A[:,:,:3],V)+A[:,:,3]
def tubeg(pts,r,k=6,cap_=True):
    P=np.array(pts,float); n=len(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; V=[]; a=np.array([1.,0,0]) if abs(T[0][0])<.9 else np.array([0,1.,0])
    for i in range(n): 
        u=a-T[i]*(a@T[i]); u/=np.linalg.norm(u); a=u; w=np.cross(T[i],u); rr=np.atleast_1d(r[i]); rx,ry=rr[0],rr[-1]
        for j in range(k): t=2*math.pi*j/k; V.append(P[i]+u*rx*math.cos(t)+w*ry*math.sin(t))
    F=[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(n-1) for j in range(k)]
    if cap_: F+=[list(range(k))[::-1],[(n-1)*k+j for j in range(k)]]
    return np.array(V),F
if __name__=='__main__':
    import time; from view import *; clear()
    for i,af in enumerate((0,1)):
        t=time.time(); E=Ele(af); V,F=E.mesh(); W=E.weights(V); np.savez('/home/user/total-war/assets-src/cache/ele%d.npz'%af,V=V,F=F,W=W); print(len(V),len(F),time.time()-t)
        sc=1 if not af else .86
        for k,(M,ry) in enumerate(((E.pose(),math.pi/2-.45),(E.pose(),.30),(E.pose(by=-.03,nk=(.05,.1),hd=(-.1,.1,0),tr=(.3,.3,.4,.4,.4),ear=(.8,.8),legs=dict(FL=((E.F0+.6,.0),-.1),FR=((E.F0-.6,.12),.7),HL=((E.H0+.5,.12),.4),HR=((E.H0-.5,0),.2))),math.pi/2-.35))):
            R=Ry(ry); lo=(k*4.6-4.6,-i*4.2,0); add(E.skin(V,W,M)@R.T*sc,F.tolist(),(.23,.21,.20),loc=lo,rough=.8,name='e%d%d'%(i,k))
            for q in 'LR': v,f,_,w=E.ear(q); add(E.skin(v,w,M)@R.T*sc,f,(.25,.22,.21),loc=lo,rough=.8,name='r'); v,f,w=E.tusk(q); add(E.skin(v,w,M)@R.T*sc,f,(.75,.70,.58),loc=lo,rough=.4,name='t')
            v,f,w=E.tail(); add(E.skin(v,w,M)@R.T*sc,f,(.2,.18,.17),loc=lo,rough=.8,name='l')
    shot('/tmp/r/el.png',(0,.2,30),(0,-.75,0),66,1500,1000,8)
