"""战马：解剖比例的距离场塑形 -> 网格 + 骨骼权重；程序化步态"""
import sys; sys.path.insert(0,'/home/user/total-war/assets-src'); sys.path.insert(0,'/home/user/total-war/art')
import numpy as np, math
from skimage.measure import marching_cubes
from noise2 import fbm
HB=['body','fore','neck1','neck2','head','tail1','tail2','fuL','ffL','fcL','fhL','fuR','ffR','fcR','fhR','htL','hgL','hcL','hhL','htR','hgR','hcR','hhR']; HI={n:i for i,n in enumerate(HB)}; HN=len(HB)
HP=[-1,0,1,2,3,0,5,1,7,8,9,1,11,12,13,0,15,16,17,0,19,20,21]
FX,HX=.155,.165
HJT=dict(body=(0,1.38,-.35),fore=(0,1.38,.18),neck1=(0,1.40,.56),neck2=(0,1.66,.86),head=(0,1.93,1.12),tail1=(0,1.43,-.74),tail2=(0,1.05,-.90))
for s,sx in(('L',1),('R',-1)):
    HJT.update({'fu'+s:(sx*.17,1.20,.62),'ff'+s:(sx*FX,.93,.44),'fc'+s:(sx*FX*.95,.50,.475),'fh'+s:(sx*FX*.93,.165,.455),'ht'+s:(sx*.15,1.26,-.50),'hg'+s:(sx*.185,.95,-.36),'hc'+s:(sx*HX*.95,.60,-.70),'hh'+s:(sx*HX*.92,.175,-.665)})
HR=np.array([HJT[n] for n in HB],float)
def cap(P,a,b,ra,rb,sq=1.):
    a=np.array(a,float);b=np.array(b,float); d=b-a; q=P-a; t=np.clip((q@d)/(d@d),0,1); v=q-t[...,None]*d; v=v*np.array([1/sq,1,1]); return np.linalg.norm(v,axis=-1)-(ra+(rb-ra)*t)
def ell(P,c,r,pit=0):
    q=P-np.array(c,float); 
    if pit: k=math.radians(pit); y=q[...,1]*math.cos(k)+q[...,2]*math.sin(k); z=-q[...,1]*math.sin(k)+q[...,2]*math.cos(k); q=np.stack([q[...,0],y,z],-1)
    r=np.array(r,float); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def loft(P,st,n=2.):
    """沿 z 的截面: (z, y顶, y底, 半宽)"""
    st=np.array(st,float); z=np.clip(P[...,2],st[0,0],st[-1,0]); from scipy.interpolate import PchipInterpolator as I; f=I(st[:,0],st[:,1:]); s=f(z); cy=(s[...,0]+s[...,1])/2; ry=(s[...,0]-s[...,1])/2; rx=s[...,2]; X=P[...,0]/rx; Y=(P[...,1]-cy)/ry; k=(np.abs(X)**n+np.abs(Y)**n)**(1/n); d=(k-1)*np.minimum(rx,ry); dz=np.maximum(np.maximum(st[0,0]-P[...,2],P[...,2]-st[-1,0]),0); return np.where(dz>0,np.hypot(np.maximum(d,0),dz)+np.minimum(d,0)*0+.0,d)
def parts(P):
    X=P.copy(); X[...,0]=np.abs(X[...,0]); D={}
    tr=loft(P,[(-.85,1.27,1.20,.05),(-.79,1.37,1.05,.16),(-.68,1.46,.99,.235),(-.50,1.535,.975,.272),(-.30,1.535,.925,.283),(-.08,1.495,.845,.30),(.12,1.495,.80,.295),(.30,1.545,.80,.265),(.45,1.575,.84,.235),(.60,1.55,.92,.215),(.74,1.44,1.02,.18),(.84,1.30,1.12,.09)],2.15)
    D['body']=np.where(1,tr,tr)
    D['body']=smin(D['body'],ell(X,(.135,1.30,-.52),(.155,.26,.26),20),.07); D['body']=smin(D['body'],ell(X,(.13,1.17,-.66),(.125,.24,.17),-12),.06)
    D['body']=smin(D['body'],ell(X,(.140,1.25,.50),(.10,.28,.17),28),.09); D['body']=smin(D['body'],ell(X,(.085,1.13,.70),(.105,.14,.13)),.09)
    # 颈
    n1=cap(P,(0,1.36,.50),(0,1.70,.85),.265,.158,.60); n2=cap(P,(0,1.70,.85),(0,1.90,1.06),.158,.122,.66); cr=cap(P,(0,1.60,.50),(0,2.00,1.10),.065,.05,.7); D['neck1']=smin(smin(n1,cr,.08),cap(P,(0,1.24,.66),(0,1.54,.92),.13,.085,.8),.10); D['neck2']=smin(n2,cr,.06)
    # 头: 从枕到鼻
    a=np.array([0,1.965,1.13]); b=np.array([0,1.44,1.53]); d=(b-a)/np.linalg.norm(b-a); L=np.linalg.norm(b-a); up=np.array([0,-d[2],d[1]])*-1.; q=P-a; t=q@d; u=q@up; from scipy.interpolate import PchipInterpolator as I
    st=np.array([(-.05,.04,-.05,.045),(.0,.068,-.115,.082),(.11,.080,-.178,.110),(.22,.074,-.192,.112),(.33,.064,-.150,.088),(.44,.055,-.108,.068),(.55,.051,-.090,.066),(.62,.044,-.094,.073),(.67,.020,-.072,.058),(.69,-.005,-.040,.028)]); f=I(st[:,0],st[:,1:]); s=f(np.clip(t,st[0,0],st[-1,0])); cy=(s[...,0]+s[...,1])/2; ry=(s[...,0]-s[...,1])/2; k=np.sqrt((P[...,0]/s[...,2])**2+((u-cy)/ry)**2); hd=(k-1)*np.minimum(ry,s[...,2]); dz=np.maximum(np.maximum(st[0,0]-t,t-st[-1,0]),0); hd=np.where(dz>0,np.hypot(np.maximum(hd,0),dz),hd)
    ey=a+d*.20+up*.026; hd=smin(hd,ell(X,ey+[.086,0,0],(.022,.028,.034)),.03); hd=smax(hd,-ell(X,a+d*.625+up*(-.004)+[.056,0,0],(.016,.016,.022)),.012); hd=smax(hd,-ell(X,a+d*.62+up*(-.052)+[.055,0,0],(.02,.004,.05)),.008)
    ea=cap(X,(.052,2.00,1.105),(.070,2.115,1.115),.026,.008,.8); ea=smax(ea,-cap(X,(.060,2.02,1.145),(.075,2.12,1.150),.018,.010),.01); hd=smin(hd,ea,.02); D['head']=hd
    J=HJT
    for s,sx in(('L',1),('R',-1)):
        Q=P*np.array([sx,1,1]); g=lambda n:np.array(J[n+'L'],float)
        D['fu'+s]=smin(cap(Q,g('fu')+[-.02,0,-.02],g('ff')+[0,.03,.0],.115,.080,.85),ell(Q,g('ff')+[0,.03,.015],(.066,.13,.090)),.05)
        k=g('fc'); D['ff'+s]=smin(cap(Q,g('ff'),k+[0,.02,0],.072,.040,.85),ell(Q,g('ff')+[0,-.10,.02],(.052,.15,.066)),.03); D['ff'+s]=smin(D['ff'+s],ell(Q,k+[0,.0,.004],(.044,.058,.046)),.02)
        ft=g('fh'); D['fc'+s]=smin(cap(Q,k,ft,.031,.026,.85),cap(Q,k+[0,-.03,-.026],ft+[0,.02,-.018],.017,.018),.012); D['fc'+s]=smin(D['fc'+s],ell(Q,ft+[0,0,-.004],(.034,.040,.040)),.014)
        D['fh'+s]=hoof(Q,ft,ft+[0,-.105,.055])
        h=g('ht'); st_=g('hg'); D['ht'+s]=smin(cap(Q,h,st_+[-.02,.02,0],.185,.130,.62),ell(Q,(.175,1.05,-.52),(.085,.22,.17),-10),.06)
        hk=g('hc'); D['hg'+s]=smin(cap(Q,st_+[-.02,0,-.02],hk+[0,.05,.015],.135,.046,.72),ell(Q,(.168,.89,-.50),(.066,.17,.115),-35),.06); D['hg'+s]=smin(D['hg'+s],cap(Q,(.16,.90,-.66),hk+[0,.055,-.045],.040,.016),.04); D['hg'+s]=smin(D['hg'+s],ell(Q,hk+[0,0,0],(.040,.062,.052)),.025)
        ft=g('hh'); D['hc'+s]=smin(cap(Q,hk+[0,-.01,.0],ft,.036,.028,.85),cap(Q,hk+[0,.03,-.045],ft+[0,.02,-.020],.018,.018),.014); D['hc'+s]=smin(D['hc'+s],ell(Q,ft,(.035,.042,.042)),.014)
        D['hh'+s]=hoof(Q,ft,ft+[0,-.115,.050])
    return D
def hoof(Q,ft,cr):
    p=cap(Q,ft,cr+[0,.015,0],.030,.033,.95); y=np.clip((cr[1]-Q[...,1])/cr[1],0,1.2); r=.046+.016*y; c=cr+np.array([0,0,.010]); dx=Q[...,0]-c[0]; dz=Q[...,2]-c[2]-.028*y; d=np.hypot(dx,dz*.90)-r; d=smax(d,Q[...,1]-cr[1]-.004,.006); d=smax(d,.0-Q[...,1],.003); return smin(p,d,.012)
def field(P,only=None):
    D=parts(P); b=D['body']; o=smin(b,D['neck1'],.09); o=smin(o,D['neck2'],.05); o=smin(o,D['head'],.035)
    for s in 'LR':
        l=smin(smin(smin(D['fu'+s],D['ff'+s],.03),D['fc'+s],.015),D['fh'+s],.008); o=smin(o,l,.055); l=smin(smin(smin(D['ht'+s],D['hg'+s],.05),D['hc'+s],.02),D['hh'+s],.008); o=smin(o,l,.055)
    return o,D
def mesh(h=.014):
    x=np.arange(-.40,.401,h); y=np.arange(-.02,2.16,h); z=np.arange(-.90,1.60,h); vol=np.zeros((len(x),len(y),len(z)),np.float32); m=len(x)//2
    G=np.stack(np.meshgrid(x,y,z,indexing='ij'),-1); vol=field(G)[0]
    V,F,_,_=marching_cubes(vol,0,spacing=(h,)*3); V=V+[x[0],y[0],z[0]]; e=.004
    for _ in range(2): d=field(V)[0]; g=np.stack([field(V+np.eye(3)[i]*e)[0]-field(V-np.eye(3)[i]*e)[0] for i in range(3)],-1)/(2*e); g/=np.maximum(np.linalg.norm(g,axis=1,keepdims=True),.3); V=V-g*np.clip(d,-.01,.01)[:,None]
    return V,F[:,::-1] 
def weights(V):
    D=parts(V); W=np.zeros((len(V),HN)); k=.030
    for n,d in D.items():
        if n=='body': 
            t=np.clip((V[:,2]+.15)/.35,0,1); w=np.exp(-np.maximum(d,0)/k); W[:,0]+=w*(1-t); W[:,1]+=w*t
        else: W[:,HI[n]]+=np.exp(-np.maximum(d,-.0)/(k if n[0] not in'fh' or n[1] in'ut' else .016))*(1.3 if n[1:2] in('f','c','h','g') else .9)
    for s,sx in(('L',1),('R',-1)): 
        for n in('fu','ff','fc','fh','ht','hg','hc','hh'): W[:,HI[n+s]]*=(V[:,0]*sx>-.02)
    # 胸腹不随腿: 高处衰减
    for s in 'LR': W[:,HI['fu'+s]]*=np.clip((1.42-V[:,1])/.25,0,1)*np.clip((np.abs(V[:,0])-.05)/.06,0,1); W[:,HI['ht'+s]]*=np.clip((1.48-V[:,1])/.28,0,1)*np.clip((np.abs(V[:,0])-.03)/.07,0,1)
    W/=np.maximum(W.sum(1,keepdims=True),1e-9); return W

def Rx(a): c,s_=math.cos(a),math.sin(a); return np.array([[1,0,0],[0,c,-s_],[0,s_,c]])
def Rz(a): c,s_=math.cos(a),math.sin(a); return np.array([[c,-s_,0],[s_,c,0],[0,0,1]])
def Ry(a): c,s_=math.cos(a),math.sin(a); return np.array([[c,0,s_],[0,1,0],[-s_,0,c]])
D2=math.radians
def leg(R,pos,s,fore,hoof,past,up,xo=0):
    """hoof: 蹄尖目标(z,y) 世界; past: 系部俯仰(rad)"""
    a,b,c,d=(('fu','ff','fc','fh') if fore else ('ht','hg','hc','hh')); a,b,c,d=[HI[q+s] for q in(a,b,c,d)]; p=HP[a]; pos[a]=pos[p]+R[p]@(HR[a]-HR[p]); R[a]=R[p]@Rx(-up); pos[b]=pos[a]+R[a]@(HR[b]-HR[a])
    R[d]=Rx(past); tip=np.array([HR[d][0],0,HR[d][2]+.055]); tgt=np.array([HR[d][0]+xo,hoof[1],hoof[0]])-R[d]@(tip-HR[d]); 
    A=pos[b]; l1=np.linalg.norm((HR[c]-HR[b])[1:]); l2=np.linalg.norm((HR[d]-HR[c])[1:]); v=tgt-A; D=np.clip(np.linalg.norm(v[1:]),abs(l1-l2)+.03,(l1+l2)*.999); u=v/np.linalg.norm(v[1:]); u=np.array([0,u[1],u[2]]); u/=np.linalg.norm(u); x=(l1*l1-l2*l2+D*D)/(2*D); h=math.sqrt(max(l1*l1-x*x,0)); q=np.array([0,-u[2],u[1]]); q=q if (q[2]>0)==fore else -q
    E=A+u*x+q*h; W=A+u*D; ang=lambda e:math.atan2(e[2],-e[1])
    for i,e,r in((b,E-A,HR[c]-HR[b]),(c,W-E,HR[d]-HR[c])): R[i]=Rx(-(ang(e)-ang(r)))
    # 侧向跟随身体
    pos[c]=E+[HR[c][0]-HR[b][0],0,0]; pos[d]=np.array([W[0]+HR[d][0]-HR[b][0],W[1],W[2]]); 
def hpose(by=0,bp=0,br=0,fp=None,nk=(0,0,0),tl=(0,0),legs=None,lat=0,hz=0):
    R=np.repeat(np.eye(3)[None],HN,0); pos=np.zeros((HN,3)); R[0]=Rx(bp)@Rz(br); pos[0]=HR[0]+[0,by,hz]; R[1]=R[0]@Rx(fp or 0); pos[1]=pos[0]+R[0]@(HR[1]-HR[0])
    for i,a in((2,nk[0]),(3,nk[1]),(4,nk[2]),(5,tl[0]),(6,tl[1])): p=HP[i]; pos[i]=pos[p]+R[p]@(HR[i]-HR[p]); R[i]=R[p]@Rx(a)@(Ry(lat*.4) if i in(2,3,4) else np.eye(3))
    for s in 'LR':
        leg(R,pos,s,True,*legs['F'+s]); leg(R,pos,s,False,*legs['H'+s])
    M=np.zeros((HN,4,4)); M[:,3,3]=1; M[:,:3,:3]=R; M[:,:3,3]=pos; return M
F0,H0=.51,-.61
def gait(n,T,v,ph,duty,liftF,liftH,ampF,ampH,bob,pit,neck,tail,by=0,reach=0):
    out=[]
    for k in range(n):
        t=k/n; L={}
        for l,o in ph.items():
            x=(t-o)%1; fore=l[0]=='F'; a=(ampF if fore else ampH); c=(F0+reach*.5 if fore else H0+reach*(-.1)); up=0
            if x<duty: q=x/duty; z=a*(1-2*q); y=0; pa=-.05-.25*(1-q)*0+ (.55*max(0,(q-.75)/.25)**2); y=.05*max(0,(q-.8)/.2)
            else:
                q=(x-duty)/(1-duty); e=q*q*(3-2*q); z=a*(-1+2*e)+(.10*a*math.sin(math.pi*q)*(1 if q>.5 else -1)); lf=liftF if fore else liftH; y=lf*math.sin(math.pi*min(1,q*1.02))**1.0*(1.15-.5*q)+.05*(1-q)**3; pa=(1.9 if fore else 1.35)*math.sin(math.pi*min(q*1.15,1))**.8*min(1,lf/.25)*(1-q*.35)+.55*(1-q)**4-.25*max(0,q-.8)*5*.4
            L[l]=((c+z,max(y,0)),pa,(z/max(a,.01))*(.32 if fore else .42)*min(1,a/.35)+(.18 if fore else .10)*(y/.35))
        w=2*math.pi*t; b,bo=bob; p_,po,pf=pit; out.append(hpose(by+b*math.cos(w*(1 if n>0 and pf==1 else 2)+bo),p_*math.sin(w*pf+po),0,-.3*p_*math.sin(w*pf+po),(neck[0]+neck[3]*math.sin(w*pf+po+math.pi),neck[1],neck[2]-.5*neck[3]*math.sin(w*pf+po+math.pi)),(tail[0]+.06*math.sin(w),tail[1]+.10*math.sin(w+1)),L))
    return np.array(out),T,2*ampF/(duty*T) # 速度取着地蹄的真实后移速度，不打滑
ST0=dict(FL=((F0,0),0,0),FR=((F0,0),0,0),HL=((H0,0),0,0),HR=((H0,0),0,0))
def clipsH():
    C={}; n=48; o=[]
    for k in range(n): w=2*math.pi*k/n; o.append(hpose(.004*math.sin(w),0,.008*math.sin(w),0,(.10+.05*math.sin(w+.6),.06,-.04*math.sin(w*2)),(-.02,.05*math.sin(w*3)),ST0,lat=.12*math.sin(w)))
    C['idle']=(np.array(o),4.8,0)
    C['walk']=gait(20,1.15,1.5,dict(HL=0,FL=.25,HR=.5,FR=.75),.62,.12,.10,.48,.48,(.010,0),(.012,0,2),(.10,.03,-.05,.035),(-.05,0))
    C['trot']=gait(16,.72,3.6,dict(HL=0,FR=.0,HR=.5,FL=.5),.42,.24,.18,.50,.48,(.030,.8),(.012,0,2),(-.02,-.02,.05,.02),(.35,-.15))
    C['gallop']=gait(14,.50,9.5,dict(HR=.0,HL=.13,FR=.40,FL=.54),.24,.40,.30,.62,.62,(.055,2.2),(.085,.9,1),(.26,.10,-.10,.10),(.95,-.35),-.05,.10)
    C['canter']=gait(14,.58,6,dict(HR=.0,HL=.20,FR=.22,FL=.46),.30,.30,.22,.52,.52,(.045,2.0),(.055,.9,1),(.16,.06,-.05,.07),(.65,-.25),-.02,.05)
    # 倒毙: 前跪 -> 侧倒
    o=[]; n=26
    for k in range(n):
        t=k/(n-1)*1.3; a=min(1,t/.45); a=a*a*(3-2*a); b=np.clip((t-.35)/.65,0,1); b=b*b*(3-2*b); q=np.clip((t-1.0)/.3,0,1); bn=.03*math.sin(q*math.pi)
        L=dict(FL=((F0+.10*a,.10*a),.9*a,.1*a),FR=((F0-.22*a,.10*a),1.4*a,-.1*a),HL=((H0+.15*a,.05*a),.4*a,.1),HR=((H0-.15*a,.03*a),.3*a,0)); M=hpose(-.42*a*(1-b)-.10*b,.30*a*(1-b),0,0,(.35*a+.25*b,.2*a,-.1*a),(0,0),L)
        G=np.eye(4); th=-b*1.50; G[:3,:3]=Rz(th); piv=np.array([.0,.30*b,0]); G[:3,3]=np.array([b*.65,-.0+b*.235+bn,.5*a]); M=G@M; o.append(M)
    C['die']=(np.array(o),1.3,0)
    return C
def skinH(V,W,M):
    S=np.zeros((HN,3,4)); S[:,:3,:3]=M[:,:3,:3]; S[:,:,3]=M[:,:3,3]-np.einsum('nij,nj->ni',M[:,:3,:3],HR); A=np.einsum('vb,bij->vij',W,S); return np.einsum('vij,vj->vi',A[:,:,:3],V)+A[:,:,3]
if __name__=='__main__':
    import time; t=time.time(); V,F=mesh(.018); W=weights(V); np.savez('/home/user/total-war/assets-src/cache/horse.npz',V=V,F=F,W=W); print(len(V),len(F),time.time()-t); C=clipsH()
    from view import *; clear(); it=[('idle',0),('walk',3),('walk',13),('trot',2),('trot',10)]+[('gallop',i) for i in(0,3,5,7,9,11)]+[('die',6),('die',14),('die',25)]; per=5
    Fq=F
    for i,(k,f) in enumerate(it):
        ry=math.pi/2-.25; R=Ry(ry); add(skinH(V,W,C[k][0][f])@R.T,F,(.28,.14,.07),loc=((i%per-2)*2.75,-(i//per)*2.5,0),rough=.45,name='h%d'%i)
    shot('/tmp/r/h.png',(0,-1.3,22),(0,-1.45,0),50,1800,1000,10)
