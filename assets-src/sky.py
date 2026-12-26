"""体积云天空全景 (自写光线步进). 输出: 上半球 等距柱状 u=方位 v=仰角 -4°..90°"""
import numpy as np, math, sys, time, cv2
from numba import njit, prange, set_num_threads
SUN=np.array([-.55,.60,.50]); SUN/=np.linalg.norm(SUN)
def worley(n,cells,seed):
    r=np.random.default_rng(seed); p=r.random((cells,cells,cells,3)); return p
@njit(parallel=True,fastmath=True)
def mk(n,P1,c1,P2,c2,P3,c3,G1,G2,G3,g1,g2,g3):
    out=np.zeros((n,n,n,2),np.float32)
    def w(P,c,x,y,z):
        X=x*c;Y=y*c;Z=z*c;i=int(X);j=int(Y);k=int(Z);d=9.
        for a in(-1,0,1):
            for b in(-1,0,1):
                for e in(-1,0,1):
                    q=P[(i+a)%c,(j+b)%c,(k+e)%c]; dx=i+a+q[0]-X;dy=j+b+q[1]-Y;dz=k+e+q[2]-Z; s=dx*dx+dy*dy+dz*dz
                    if s<d: d=s
        return 1-min(1.,math.sqrt(d))
    def pn(G,c,x,y,z):
        X=x*c;Y=y*c;Z=z*c;i=int(X);j=int(Y);k=int(Z);fx=X-i;fy=Y-j;fz=Z-k;u=fx*fx*(3-2*fx);v=fy*fy*(3-2*fy);t=fz*fz*(3-2*fz);s=0.
        for a in(0,1):
            for b in(0,1):
                for e in(0,1): s+=(u if a else 1-u)*(v if b else 1-v)*(t if e else 1-t)*G[(i+a)%c,(j+b)%c,(k+e)%c]
        return s
    for i in prange(n):
        for j in range(n):
            for k in range(n):
                x=i/n;y=j/n;z=k/n; W=.6*w(P1,c1,x,y,z)+.27*w(P2,c2,x,y,z)+.13*w(P3,c3,x,y,z); N=.57*pn(G1,g1,x,y,z)+.28*pn(G2,g2,x,y,z)+.15*pn(G3,g3,x,y,z); out[i,j,k,0]=N; out[i,j,k,1]=W
    return out
@njit(fastmath=True)
def smp(T,x,y,z,c):
    n=T.shape[0]; X=(x-math.floor(x))*n;Y=(y-math.floor(y))*n;Z=(z-math.floor(z))*n;i=int(X)%n;j=int(Y)%n;k=int(Z)%n;u=X-int(X);v=Y-int(Y);w=Z-int(Z);a=(i+1)%n;b=(j+1)%n;d=(k+1)%n
    return ((T[i,j,k,c]*(1-u)+T[a,j,k,c]*u)*(1-v)+(T[i,b,k,c]*(1-u)+T[a,b,k,c]*u)*v)*(1-w)+((T[i,j,d,c]*(1-u)+T[a,j,d,c]*u)*(1-v)+(T[i,b,d,c]*(1-u)+T[a,b,d,c]*u)*v)*w
B0,B1=1000.,2300.
@njit(fastmath=True)
def cov(T,x,z):
    a=smp(T,x/10500.+.13,.31,z/10500.+.57,0); b=smp(T,x/4300.+.4,.77,z/4300.+.1,0); return a*.55+b*.45
@njit(fastmath=True)
def dens(T,x,y,z,det):
    h=(y-B0)/(B1-B0)
    if h<=0 or h>=1: return 0.
    c=cov(T,x,z); c=(c-.505-.17*h**1.3)/.13
    if c<=0: return 0.
    c=min(c,1.); top=.22+.78*c*c*(3-2*c)*(.55+.9*smp(T,x/9000.,.5,z/9000.,1))
    if h>top: return 0.
    prof=min(1.,h/.05)*min(1.,(top-h)/(.55*top+.02)); W=smp(T,x/1900.,y/1900.,z/1900.,1); d=c*1.25*prof-(1-W)*1.10+.10
    if d<=0: return 0.
    if det:
        e=smp(T,x/520.,y/520.,z/520.,1); d-=(1-e)*.36*(1-min(1.,d*1.4))
        e=smp(T,x/150.,y/150.,z/150.,1); d-=(1-e)*.16*(1-min(1.,d*2))
        if d<=0: return 0.
    return min(1.,d*2.6)
def atmos(D):
    """晴空: 简化瑞利/米氏观感, 返回线性 rgb"""
    pass
@njit(fastmath=True)
def skyc(dx,dy,dz,S):
    mu=dx*S[0]+dy*S[1]+dz*S[2]; y=max(dy,0.); m=1/(y+.12*math.exp(-y*9)+.015); t=1-math.exp(-.16*m)
    r=.075+.62*t; g=.170+.60*t; b=.42+.46*t
    k=.75+.25*mu*mu; hz=math.exp(-y*7.5); r=r*k*(1-hz)+hz*.80; g=g*k*(1-hz)+hz*.86; b=b*k*(1-hz)+hz*.92
    mi=.0; g_=.80; p=(1-g_*g_)/(1+g_*g_-2*g_*mu)**1.5; mi=.030*p*(1+1.5*hz); r+=mi*1.0; g+=mi*.93; b+=mi*.80; 
    s=.62+.28*max(0.,mu); return r*s,g*s,b*s
@njit(parallel=True,fastmath=True)
def render(T,W,H,S,e0,e1,LS,PS,NP):
    out=np.zeros((H,W,4),np.float32); R=6.0e5
    for j in prange(H):
        el=e1+(e0-e1)*(j+.5)/H; cy=math.sin(el); ch=math.cos(el)
        for i in range(W):
            az=2*math.pi*(i+.5)/W; dx=ch*math.sin(az); dz=-ch*math.cos(az); dy=cy; r,g,b=skyc(dx,dy,dz,S); mu=dx*S[0]+dy*S[1]+dz*S[2]
            # 高空卷云
            if dy>.03:
                q=8500./dy; x=dx*q;z=dz*q; c=smp(T,x/21000.+z/60000.,.2,z/9000.,0); c2=smp(T,x/5200.+z/14000.,.6,z/1900.,0); a=max(0.,(c-.50)*3.2)*max(0.,(c2-.28)*1.9)*min(1.,(dy-.03)*7)*.50; a=min(a,.6); r=r*(1-a)+a*(.98+.4*max(0,mu)**6); g=g*(1-a)+a*(.97+.36*max(0,mu)**6); b=b*(1-a)+a*(.96+.3*max(0,mu)**6)
            if dy>.012:
                # 弧面近似: 有效距离
                f=lambda h:0
                de=dy+.0; t0=B0/(de+.0028/(de+.05)); t1=min(B1/(de+.0028/(de+.05)),t0+16000.); t0=min(t0,60000.); t1=min(t1,64000.); n=int(56+70*(1-dy)); dt=(t1-t0)/n; tr=1.; cr=0.;cg=0.;cb=0.; dist=0.;wd=0.; h_=math.sin(i*12.9898+j*78.233)*43758.5453; h_=h_-math.floor(h_)+PS/NP; t=t0+dt*(h_-math.floor(h_)); cs=(B1-B0)/(t1-t0)
                while t<t1 and tr>.012:
                    y=B0+(t-t0)*cs; x=dx*t; z=dz*t; d=dens(T,x,y,z,True)
                    if d>0:
                        od=0.; st=45.
                        for l in range(LS): 
                            q=st*(1.55**l); s_=st*(1.55**l-1)/.55+q*.5; od+=dens(T,x+S[0]*s_,y+S[1]*s_,z+S[2]*s_,l<3)*q
                        od*=.020; h=(y-B0)/(B1-B0); g1=.62; ph=.72*(1-g1*g1)/(1+g1*g1-2*g1*mu)**1.5+.40; ph=min(ph,3.2); sun=0.; a_=1.;b_=1.
                        for o in range(4): sun+=b_*math.exp(-od*a_)*(ph if o==0 else .75); a_*=.38; b_*=.52
                        pw=1-math.exp(-d*5.); sun*=.55*(.45+.55*pw); am=.30+.62*h; ex=d*.030*dt; a=1-math.exp(-ex); 
                        cr+=tr*a*(sun*1.02+am*.40); cg+=tr*a*(sun*.985+am*.455); cb+=tr*a*(sun*.93+am*.54); dist+=tr*a*t; wd+=tr*a; tr*=1-a; t+=dt
                    else: t+=dt
                if wd>0:
                    dist/=wd; hz=1-math.exp(-dist/21000.); A=1-tr; hr,hg,hb=skyc(dx,max(dy*.35,0.),dz,S); cr=cr*(1-hz)+hr*hz*A; cg=cg*(1-hz)+hg*hz*A; cb=cb*(1-hz)+hb*hz*A
                r=r*tr+cr; g=g*tr+cg; b=b*tr+cb; out[j,i,3]=1-tr
            out[j,i,0]=r;out[j,i,1]=g;out[j,i,2]=b
    return out
if __name__=='__main__':
    W=int(sys.argv[1]); H=W//4; t=time.time(); r=np.random.default_rng(int(sys.argv[2]) if len(sys.argv)>2 else 5); n=96; gr=lambda c:r.random((c,c,c)); wr=lambda c:r.random((c,c,c,3)); T=mk(n,wr(5),5,wr(10),10,wr(21),21,gr(4),gr(9),gr(19),4,9,19)
    for c in range(2): a=T[...,c]; T[...,c]=(a-a.min())/(a.max()-a.min())
    print('noise',round(time.time()-t,1),T.mean((0,1,2))); e0,e1=math.radians(-4),math.radians(90); NP=5; I=sum(render(T,W,H,SUN,e0,e1,6,p,NP) for p in range(NP))/NP; print('render',round(time.time()-t,1),I[...,:3].max(),I[...,3].mean())
    np.save('/home/user/total-war/assets-src/cache/sky.npy',I); L=I[...,:3]; t_=lambda x:np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)**(1/2.2); cv2.imwrite('/tmp/r/sky.png',(t_(L*.95)[...,::-1]*255).astype(np.uint8)[:, :])
