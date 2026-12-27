"""战象、战车的五套动作：elt 背塔象 · elj 轻装象 · chs 镰刀车 · chq 三人驷马车 · chc 双马轻车
骨骼顺序见 LAY（combine.py 拼模型时用同一份表）。用法: bigsets.py <套>..."""
import sys,os,json; sys.path.insert(0,'/home/user/total-war/assets-src')
from anim import *; from moves import P,sm; import horse as HS,eleph as EL
from animbake import bake; RAW='/home/user/total-war/assets-src/raw/'
Rx,Ry,Rz=HS.Rx,HS.Ry,HS.Rz; HN=HS.HN; pi2=2*math.pi; FPS=20
LAY={'elt':[('A',NB),('E',EL.EN+1),('B1',NB),('B2',NB),('C1',NB+1),('C2',NB+1)],'elj':[('A',NB),('E',EL.EN+1),('B1',NB)],
 'chs':[('A',NB),('V',3)]+[(f'H{i}',HN) for i in range(1,5)],'chq':[('A',NB),('V',3)]+[(f'H{i}',HN) for i in range(1,5)]+[('B1',NB+1),('C1',NB)],'chc':[('A',NB),('V',3),('H1',HN),('H2',HN),('B1',NB)],
 'che':[('A',NB),('V',3),('H1',HN),('H2',HN),('B1',NB+1)],'chm':[('A',NB),('V',3),('H1',HN),('H2',HN),('B1',NB)],'chh':[('A',NB),('V',3),('H1',HN),('H2',HN),('B1',NB),('C1',NB)],'cht':[('A',NB),('V',3),('H1',HN),('H2',HN),('B1',NB+1),('C1',NB)],'chn':[('A',NB),('V',3)]+[(f'H{i}',HN) for i in range(1,5)]+[('B1',NB+1),('C1',NB)]}
OFF={s:dict((k,sum(n for _,n in L[:i])) for i,(k,_) in enumerate(L)) for s,L in LAY.items()}
E_={0:EL.Ele(0),1:EL.Ele(1)}; SC={'elt':1.,'elj':.86}
def T4(t=(0,0,0),R=None): M=np.eye(4); M[:3,3]=t; M[:3,:3]=np.eye(3) if R is None else R; return M
def orth(R): U,_,V=np.linalg.svd(R); return U@V
_raw={}
def raw(s):
    if s not in _raw: _raw[s]=np.load(RAW+s+'.npy',allow_pickle=True).item()
    return _raw[s]
def samp(s,c,f):
    """取现成人物动作的第 f 帧（可带小数；循环动作自动绕回）"""
    v=raw(s)[c]; M=np.asarray(v[0]); n=len(M); f=f%n if v[1] else min(max(f,0),n-1); a=int(f); b=(a+1)%n if v[1] else min(a+1,n-1); t=f-a; o=M[a]*(1-t)+M[b]*t; o[:,:3,:3]=orth(o[:,:3,:3]); return o
def mix(A,B,t):
    t=float(np.clip(t,0,1)); 
    if t<=0: return A
    if t>=1: return B
    o=A*(1-t)+B*t; o[:,:3,:3]=orth(o[:,:3,:3]); return o
def rest(s):
    R=[]
    for k,n in LAY[s]:
        if k=='E': e=E_[int(s=='elj')]; R.append(np.concatenate([e.R,[TWR]])*SC[s])
        elif k=='V': c=CART[s]; R.append(np.array([[0,0,0],[c['x'],c['r'],c['z']],[-c['x'],c['r'],c['z']]]))
        elif k[0]=='H': R.append(HS.HR)
        else: R.append(np.concatenate([RJ,RJ[BI['weapon']][None]]) if n==NB+1 else RJ)
    return np.concatenate(R)
TWR=np.array([0,2.90,-.20])
CART=dict(chq=dict(x=.94,r=.675,z=-1.36,fl=.80,ns=30,hx=(.37,-.37,1.13,-1.13),hz=(.36,.36,.20,.20),hs=.90),chs=dict(x=1.02,r=.66,z=-1.36,fl=.82,ns=12,hx=(.37,-.37,1.10,-1.10),hz=(.38,.38,.38,.38),hs=.92),chc=dict(x=.70,r=.46,z=-1.02,fl=.56,ns=12,hx=(.32,-.32),hz=(.34,.34),hs=.80),
 # 青铜时代双马：che 御手+弓手（埃及、埃兰）；chm 御手+矛手（迈锡尼）；chh 三人（赫梯）；cht 三人（商）；chn 四马三人（亚述）。D 御手站位
 che=dict(x=.82,r=.48,z=-1.34,fl=.56,ns=6,hx=(.34,-.34),hz=(.34,.34),hs=.82,D=(.21,-1.14)),chm=dict(x=.80,r=.47,z=-1.14,fl=.56,ns=4,hx=(.34,-.34),hz=(.34,.34),hs=.82,D=(.21,-1.04)),chh=dict(x=.90,r=.50,z=-1.24,fl=.60,ns=6,hx=(.35,-.35),hz=(.34,.34),hs=.84,D=(.25,-.92)),cht=dict(x=1.04,r=.70,z=-1.36,fl=.80,ns=18,hx=(.37,-.37),hz=(.36,.36),hs=.90,D=(0,-1.08)),chn=dict(x=.98,r=.72,z=-1.46,fl=.82,ns=8,hx=(.37,-.37,1.10,-1.10),hz=(.38,.38,.38,.38),hs=.92,D=(.25,-1.04)))
def att(M,Rj,m,comp=.6,at=None):
    """把人固定在动物骨骼上：M 骨骼矩阵，Rj 该骨骼静止位置，m 人的矩阵（静止坐标），comp 抵消掉多少倾斜"""
    R=M[:3,:3]; p=np.array(Rj if at is None else at,float); w=M[:3,3]+R@(p-Rj); Q=slerp(R,np.array([[R[2,2],0,R[0,2]],[0,1,0],[-R[0,2],0,R[2,2]]])/max(1e-6,math.hypot(R[2,2],R[0,2]))+np.array([[0,0,0],[0,1-1/max(1e-6,math.hypot(R[2,2],R[0,2])),0],[0,0,0]]),comp); S=T4(w-Q@p,Q); return S@m
# ==================== 战象 ====================
def foot(ph,z0,amp,duty,lift,kn):
    """相位 -> 足 (z,y)、俯仰。触地期足底贴地匀速后移，腿像撑杆一样绕落点转"""
    ph%=1; sw=lambda d:-math.atan(d/2.)*1.15
    if ph<duty: d=amp*(.5-ph/duty); return (z0+d,0.),sw(d)
    u=(ph-duty)/(1-duty); e=u*u*(3-2*u); d=amp*(-.5+e); return (z0+d,lift*math.sin(math.pi*u)**.9),sw(d)+kn*math.sin(math.pi*u)*(1-.35*u)
PHL=dict(HL=0,FL=.25,HR=.5,FR=.75)
def eg(E,k,n,amp,duty,lf,lh,ph=PHL,wide=0.,kn=.55):
    f=k/n; return {q:foot(f+p,E.F0 if q[0]=='F' else E.H0,amp,duty,lf if q[0]=='F' else lh,kn if q[0]=='F' else kn*.55) for q,p in ph.items()}
S=lambda k,n,m=1,b=0.: math.sin(pi2*m*k/n+b)
def eclips(af):
    """象身动作：名 -> (矩阵, 循环, 速度, 时长)"""
    E=E_[af]; C={}; ps=E.pose; st={q:((E.F0 if q[0]=='F' else E.H0,0.),0.) for q in PHL}
    def put(n,fr,loop=1,v=0.): C[n]=(np.array(fr),loop,v,(len(fr))/FPS if loop else (len(fr)-1)/FPS)
    N=96; ear=lambda k,n,a,b,m: a+b*max(0,S(k,n,m))**1.5
    put('idle',[ps(by=.008*S(k,N),br=.012*S(k,N),bx=.02*S(k,N),nk=(.05+.03*S(k,N,1,1),.05*S(k,N,1)),hd=(.02+.02*S(k,N,2),.05*S(k,N,1,-.5),.02*S(k,N)),tr=[.02,.05,.06+.05*S(k,N,2),.10+.10*S(k,N,2,-.6),.16+.18*S(k,N,2,-1.2)],trx=.10*S(k,N,1,.7),ear=(ear(k,N,.10,.55,4),ear(k,N,.10,.55,4)),tl=(.05,.06*S(k,N,3),.22*S(k,N,3)),legs=st) for k in range(N)])
    o=[]
    for k in range(N): # 抬鼻嗅风，换一条腿
        t=k/N; u=sm((t-.10)/.16)*(1-sm((t-.62)/.18)); lf=math.sin(math.pi*np.clip((t-.66)/.26,0,1)); L=dict(st); L['FL']=((E.F0+.06*lf,.14*lf),.55*lf); o.append(ps(by=-.012*lf,br=.02*lf,bx=-.03*lf,nk=(.05-.18*u,.10*S(k,N)),hd=(-.02-.20*u,.12*u*S(k,N,2),0),tr=[.02+.75*u,.05+.65*u,.08+.35*u+.10*S(k,N,3)*u,.12+.10*u,.2-.45*u+.2*S(k,N,3)],trx=.12*S(k,N,2),ear=(.15+.45*u,.15+.45*u),tl=(.05,.06*S(k,N,3),.25*S(k,N,4)),legs=L))
    put('idle2',o)
    def g(n,v,duty,amp,lf,lh,by,bp,nk,hd,tr,er,ph=PHL,mad=0.,rep=1,kn=.55,dy=-.02):
        o=[]; m=n*rep
        for k in range(m):
            f=pi2*k/n; q=pi2*k/m; o.append(ps(by=by*math.cos(2*f+.6)-by*.6+dy,bp=bp*math.sin(2*f),br=.022*math.sin(f)+.05*mad*math.sin(q),bx=.030*math.sin(f+.4),byaw=.02*math.sin(f)+.06*mad*math.sin(q),nk=(nk+.035*math.sin(2*f+.8)-.15*mad*math.sin(2*q),.03*math.sin(f)+.22*mad*math.sin(q)),hd=(hd+.03*math.sin(2*f+.3)-.12*mad*math.sin(2*q),.03*math.sin(f-.5)+.28*mad*math.sin(q),.10*mad*math.sin(q+1)),tr=[a+b*math.sin(f+c) for a,b,c in tr],trx=.10*math.sin(f-1)+.25*mad*math.sin(q),ear=(er[0]+er[1]*math.sin(2*f),er[0]+er[1]*math.sin(2*f+.5)),tl=(.10+.5*mad,.10*math.sin(f),.20*math.sin(f+.5)),legs=eg(E,k,n,amp,duty,lf,lh,ph,kn=kn)))
        return o
    ht=[(.02,.03,0),(.06,.06,-.5),(.10,.09,-1.),(.14,.12,-1.5),(.20,.14,-2.)]; up=[(.75,.05,0),(.95,.06,0),(.80,.06,0),(.30,.10,0),(-.45,.15,0)]; md=[(.35,.05,0),(.55,.06,0),(.65,.08,0),(.70,.10,0),(.55,.12,0)]
    put('walk',g(30,1.4,.68,.95 if 0 else 1.40*1.5*.68,.17,.13,.016,.006,.06,.03,ht,(.10,.10)),1,1.4)
    put('trot',g(18,2.6,.52,2.6*.9*.52,.26,.20,.030,.010,.02,.0,ht,(.25,.12),dy=-.05),1,2.6)
    run=dict(HL=0,FL=.16,HR=.5,FR=.66)
    put('charge',g(13,4.8,.40,4.8*.65*.40,.34,.26,.045,.018,-.10,-.06,md,(.95,.10),run,kn=.8,dy=-.07),1,4.8)
    put('mad',g(13,4.8,.40,4.8*.65*.40,.36,.26,.05,.022,-.16,-.12,up,(1.05,.14),run,1.,2,kn=.8,dy=-.07),1,4.8)
    N=60; put('guard',[ps(by=.01*S(k,N),br=.02*S(k,N),bx=.03*S(k,N),byaw=.03*S(k,N),nk=(-.12+.04*S(k,N,2),.12*S(k,N)),hd=(-.08+.05*S(k,N,2,1),.14*S(k,N,1,-.4),.04*S(k,N)),tr=[.40+.12*S(k,N,2),.60,.55+.10*S(k,N,2,-1),.50,.35+.2*S(k,N,3)],trx=.16*S(k,N,1,1),ear=(.85+.12*S(k,N,3),.85+.12*S(k,N,3)),tl=(.35,.1*S(k,N,3),.3*S(k,N,4)),legs={**st,'FR':((E.F0+.05*max(0,S(k,N)),.07*max(0,S(k,N))),.3*max(0,S(k,N)))}) for k in range(N)])
    for nm,sd in(('goreL',1),('goreR',-1)): # 低头、挑起、甩开；命中在 .55 秒
        o=[]; n=34
        for k in range(n):
            t=k/FPS; a=sm(t/.38)*(1-sm((t-.40)/.18)); b=sm((t-.42)/.20)*(1-sm((t-.95)/.65)); c=sm(t/.2)*(1-sm((t-1.25)/.42)); o.append(ps(by=-.05*a+.03*b,bp=.05*a-.05*b,bz=-.10*a+.22*b,br=-.03*sd*b,byaw=.05*sd*b,nk=(.42*a-.34*b-.06*c,.18*sd*a-.06*sd*a+.30*sd*b*(1 if t>.6 else sm((t-.42)/.2))),hd=(.34*a-.42*b,-.10*sd*a+.28*sd*b,-.18*sd*a+.22*sd*b),tr=[.25*c+.55*b,.5*c+.3*b,.7*c,.7*c,.4*c],trx=.3*sd*(b-a),ear=(.4+.5*c,.4+.5*c),tl=(.4*c,0,.2*sd),legs={**st,'FL':((E.F0+.16*b*(sd>0),.05*math.sin(math.pi*np.clip((t-.4)/.4,0,1))*(sd>0)),.1*b*(sd>0)),'FR':((E.F0+.16*b*(sd<0),.05*math.sin(math.pi*np.clip((t-.4)/.4,0,1))*(sd<0)),.1*b*(sd<0))}))
        put(nm,o,0)
    o=[]; n=40
    for k in range(n): # 抬起前身，双脚跺下；命中在 .80 秒
        t=k/FPS; a=sm(t/.52)*(1-sm((t-.58)/.20)); b=sm((t-.74)/.08)*(1-sm((t-.95)/.7)); L=dict(st); L['FL']=((E.F0+.26*a,.62*a),.9*a); L['FR']=((E.F0+.34*a,.46*a),.8*a); o.append(ps(by=.05*a-.06*b,bp=-.20*a+.05*b,bz=-.16*a+.10*b,nk=(-.18*a+.30*b,0),hd=(-.10*a+.22*b,.05,0),tr=[.5*a+.35,.6*a+.3,.5,.4,.3],ear=(.6+.35*a,.6+.35*a),tl=(.5*a,0,.1),legs=L))
    put('stomp',o,0)
    o=[]; n=52
    for k in range(n): # 扬鼻长鸣
        t=k/FPS; a=sm(t/.45)*(1-sm((t-1.85)/.65)); w=math.sin(t*26)*.03*a; o.append(ps(by=.02*a,bp=-.045*a,nk=(-.20*a,.05*math.sin(t*2.4)*a),hd=(-.28*a+w,0,0),tr=[.80*a+.02,1.0*a+.04,.75*a+w,.10*a+.1,-.55*a+.15],trx=.12*math.sin(t*3)*a,ear=(.1+1.0*a+w*3,.1+1.0*a+w*3),tl=(.55*a,.1,.15*math.sin(t*6)*a),legs=st))
    put('trumpet',o,0)
    o=[]; n=60
    for k in range(n): # 倒毙：前膝先跪，后身塌下，再往左侧倒
        t=k/FPS; a=sm(t/.75); h=sm((t-.45)/.75); r=sm((t-1.15)/1.0)**1.25; j=math.exp(-max(0,t-2.15)*7)*math.sin(max(0,t-2.15)*22)*.035*(t>2.15); L={'FL':((E.F0+.12*a+.20*r,.10*a+.12*r),1.0*a),'FR':((E.F0-.10*a,.10*a),1.15*a),'HL':((E.H0+.42*h,.05*h),.10*h),'HR':((E.H0+.34*h,.05*h),.15*h)}
        M=ps(by=-.80*a*.55-.80*h*.45-.02,bp=.26*a*(1-h)+.02*h,bz=.10*a,nk=(.22*a-.42*a*(1-h)*0-.10*r,.18*r),hd=(-.30*a*(1-h)+.10*r,.10*r,.20*r),tr=[.35*a*(1-r)+.05,.5*a*(1-r)+.05,.4*a*(1-r)+.10,.3*(1-r)+.25*r,.4*(1-r)+.40*r],trx=-.25*r,ear=(.5*a*(1-r)+.04,.5*a*(1-r)+.10),tl=(.1,.1,.25*r),legs=L); th=-r*1.26+j; piv=np.array([.62,.02,0]); G=T4(R=Rz(th)); G[:3,3]=piv-G[:3,:3]@piv+[.10*r,.10*r,0]; o.append(G@M)
    put('die',o,0); return C
def mahout(k,n,sc,yN,zN,w=0,mode='idle'):
    """骑在颈上：两腿夹在耳后，右手象钩"""
    a=.03*math.sin(pi2*k/n); hy=yN+.085; d=dict(idle=((-.20,hy+.24,zN+.30),(.25,.30,1)),go=((-.24,hy+.34,zN+.34),(.10,.10,1)),hit=((-.22,hy+.62,zN+.24),(.15,.95,-.35)),up=((-.30,hy+.72,zN+.20),(.10,1,.15)))[mode]
    if mode=='hit': q=.5+.5*math.sin(pi2*k/n*2); d=((-.22,hy+.44+.24*q,zN+.36-.10*q),(.10,-.25+1.2*q,1-1.1*q))
    return P(hip=(0,hy,zN),hipR=(0,(4 if mode!='go' else 12)+w,0),spR=(0,2+2*a*30,0),head=(0,0,0),fL=(.44*sc,yN-.62,zN+.12,10,-22),fR=(-.44*sc,yN-.62,zN+.12,-10,-22),knL=52,knR=-52,wf='abs',wp=d[0],wd=d[1],wu=(0,1,.1) if abs(d[1][1])<.8 else (0,.1,1),hR=('w',(0,0,0),(0,1,0),(.3,-.3,1),(-1,-.4,-.5)),hL=('a',(.16,hy+.10,zN+.30),(-1,.1,.2),(.1,-.3,1),(1,-.4,-.5)))
def rider(k,n,sc,yB,zB,mode='idle'):
    a=.02*math.sin(pi2*k/n); return P(hip=(0,yB+.09,zB),hipR=(0,2,0),spR=(0,3,0),fL=(.62*sc,yB-.50,zB+.22,24,-20),fR=(-.62*sc,yB-.50,zB+.22,-24,-20),knL=66,knR=-66)
THR=[(0,'ready',0),(8,'ready',9)] # 占位
def thrower(kind,f,L,rel):
    """投枪手/弓手一个射击周期 L 帧，在第 rel 帧出手；返回该帧的人物矩阵"""
    s=kind; r=raw(s); na,nf,nr=len(r['aim'][0]),len(r['fire'][0]),len(r['reload'][0]); f=f%L
    # 出手帧在 fire 动作里：jav .32 秒、bow .10 秒
    fo=int({'jav':0,'bow':0}[s]); t0=rel-fo; a0=t0-na
    if f>=t0 and f<t0+nf: o=samp(s,'fire',f-t0); 
    elif a0<=f<t0 or a0<=f-L<t0: g=f if a0<=f<t0 else f-L; o=samp(s,'aim',g-a0)
    else:
        g=f-(t0+nf) if f>=t0+nf else f+L-(t0+nf); G=L-nf-na; o=samp(s,'reload',g/max(1,G-1)*(nr-1)) if G>nr*.6 else samp(s,'aim',0)
        b=min(1,(g+1)/4.); o=mix(samp(s,'fire',nf-1),o,b)
        e=G-g; o=mix(samp(s,'aim',0),o,min(1,e/4.)) if e<4 else o
    return o
def low(M,ref): # 上身取 M，下身取 ref：接在 ref 的髋上
    o=ref.copy(); up=[i for i,n in enumerate(BN) if n not in('hips','thighL','shinL','footL','thighR','shinR','footR','tailL','tailR')]; up=up+list(range(NB,len(M))); D=T4(ref[0][:3,3]-M[0][:3,3])
    if len(o)<len(M): o=np.concatenate([o,M[len(o):]])
    for i in up: o[i]=D@M[i]
    return o
def fall(s,clip,k,k0,k1,M0,to,yaw):
    """被甩出去：k0 前还在原位，k0..k1 抛物线落地，之后接倒地动作的后半段"""
    n=len(raw(s)[clip][0]); 
    if k<=k0: return M0
    u=np.clip((k-k0)/(k1-k0),0,1); D=samp(s,clip,2+max(0,(k-k0))*1.0*(n-3)/(n+2)); G=T4(to,Ry(yaw)); g=G@D; h0=M0[0][:3,3]; h1=g[0][:3,3]; e=u; o=mix(M0,g,sm(u*1.15)); dy=.55*math.sin(math.pi*u)*(1-u*.4)
    p=h0*(1-e)+h1*e; p[1]=h0[1]+(h1[1]-h0[1])*u*u+dy*(1-u); sh=p-o[0][:3,3]; o=o.copy(); o[:,:3,3]+=sh; return o
def elephants(st):
    af=int(st=='elj'); E=E_[af]; sc=SC[st]; K=eclips(af); C={}; RR=E.R*sc; nk,bd,fo=EL.EI['neck'],0,EL.EI['fore']; zN=(1.06 if not af else 1.08)*sc; V=np.load('/home/user/total-war/assets-src/cache/ele%d.npz'%af)['V']; q=V[(np.abs(V[:,0])<.05)&(np.abs(V[:,2]-zN/sc)<.05)]; yN=q[:,1].max()*sc; q=V[(np.abs(V[:,0])<.05)&(np.abs(V[:,2]+.22)<.05)]; yB=(q[:,1].max()+.04)*sc; print(st,'颈高',round(yN,2),'背高',round(yB,2))
    crew=[(.29,.30,.10),(-.29,.20,-.12),(.27,-.40,.35),(-.28,-.34,-.45)] if not af else [(0,0,0)] # 塔内站位：横、纵、偏角
    ks=['jav','jav','bow','bow'] if not af else ['jav']; TY=2.99
    def frame(eM,k,n,mode,cm,tower=None,shoot=None,L=0,rel=0):
        M=eM.copy(); M[:,:3,3]*=sc; B=M[bd]; TB=T4(R=slerp(B[:3,:3],np.eye(3),.15)); TB[:3,3]=B[:3,3]+B[:3,:3]@(TWR*sc-RR[bd]); TB=TB if tower is None else tower; m=pose(mahout(k,n,sc,yN,zN,mode=mode)); N_=slerp(M[nk][:3,:3],M[fo][:3,:3],.6); base=T4(M[nk][:3,3],N_); A=att(base,RR[nk],m,.45); out=[A,np.concatenate([M,TB[None]])]
        for i,(s,(x,z,yw)) in enumerate(zip(ks,crew)):
            if shoot is not None: b=thrower(s,k+(0 if i in(0,) else [0,3,1,5][i]),L,rel); yy=yw*.25
            else: b=cm(i,s,k); yy=yw
            if af: b=low(b[:NB],pose(rider(k,n,sc,yB,-.24*sc))); G=att(M[bd],RR[bd],b,.5); out.append(G)
            else:
                b=b if s=='bow' else b[:NB]; p=np.array([x,TY,z+TWR[2]]); loc=T4(p,Ry(yy))@b; out.append(att(TB,TWR,loc,.55))
        return np.concatenate(out)
    idl=lambda i,s,k:samp(s,['idle','ready','ready','idle'][i] if not af else 'ready',k+13*i); rdy=lambda i,s,k:samp(s,'ready',k*1.+9*i)
    md=dict(idle='idle',idle2='idle',walk='go',trot='go',charge='go',mad='hit',guard='go',goreL='go',goreR='go',stomp='up',trumpet='up')
    for c,(eM,loop,v,T) in K.items():
        n=len(eM)
        if c=='die': continue
        def cm(i,s,k,c=c,n=n,loop=loop):
            q='ready' if c not in('idle','idle2') or (i in(1,2)) else 'idle'; m=len(raw(s)[q][0]); return samp(s,q,(k/n*m*max(1,round(n/m)) if loop else k)+m*.21*i) # 循环动作取整数周期，首尾相接
        C[c]=(np.array([frame(eM[k],k,n,md[c],cm) for k in range(n)]),loop,v*sc if v else 0,T)
    # 边走边射、站着射：一个周期 90 帧（4.5 秒），出手在第 40 帧
    L,rel=90,40
    for c,base,rep in(('shoot','idle',None),('wshoot','walk',3)):
        eM,_,v,T=K[base]; n=len(eM); fr=[]
        for k in range(L): e=eM[k%n] if rep else eM[int(k/L*n)]; fr.append(frame(e,k,L,'idle' if not rep else 'go',None,shoot=1,L=L,rel=rel))
        C[c]=(np.array(fr),1,v*sc if rep else 0,L/FPS)
    # 倒毙
    eM=K['die'][0]; fr=[]; n=len(eM); M0=None
    for k in range(n):
        M=eM[k].copy(); M[:,:3,3]*=sc; t=k/FPS; B=M[bd]; f=frame(eM[k],k,n,'idle',lambda i,s,k:samp(s,'ready',0)); o=OFF[st]; out=f.copy()
        def crew_(name,s,clip,k0,k1,to,yaw,ln):
            a=o[name]; out[a:a+ln]=fall(s,clip,k,k0,k1,f[a:a+ln],to,yaw)
        crew_('A','jav','dieF',16,30,(.55,0,3.0*sc+.5),.5,NB)
        if af: crew_('B1','jav','dieS',20,34,(2.4,0,.3),1.2,NB)
        else:
            r=sm((t-1.35)/.95); G=T4(R=Rz(-r*.42)@Ry(.12*r)); a=o['E']+EL.EN; pv=np.array([1.55,.05,-.2]); T_=out[a]; D=T4(pv-G[:3,:3]@pv+np.array([.35*r,-.0*r,-.10*r]),G[:3,:3]); out[a]=D@T_ # 塔继续翻过去，落在地上
            crew_('B1','jav','dieF',25,41,(4.0,0,.75),1.5,NB); crew_('B2','jav','dieS',29,46,(3.5,0,1.7),.9,NB); crew_('C1','bow','dieT',27,43,(4.3,0,-.75),1.9,NB+1); crew_('C2','bow','dieB',32,49,(3.4,0,-1.75),2.6,NB+1)
        fr.append(out)
    for _ in range(14): fr.append(fr[-1]) # 等人都落定
    a=np.array(fr); 
    for j in range(14): # 乘员的倒地动作往后接着走完
        k=n+j
        for name,s,clip,k0,k1,to,yaw,ln in([('A','jav','dieF',16,30,(.55,0,3.0*sc+.5),.5,NB)]+([('B1','jav','dieS',20,34,(2.4,0,.3),1.2,NB)] if af else [('B1','jav','dieF',25,41,(4.0,0,.75),1.5,NB),('B2','jav','dieS',29,46,(3.5,0,1.7),.9,NB),('C1','bow','dieT',27,43,(4.3,0,-.75),1.9,NB+1),('C2','bow','dieB',32,49,(3.4,0,-1.75),2.6,NB+1)])): o_=OFF[st][name]; a[k,o_:o_+ln]=fall(s,clip,k,k0,k1,a[n-1,o_:o_+ln],to,yaw)
    C['die']=(a,0,0,(len(a)-1)/FPS); return C
# ==================== 战车 ====================
def driver(st,k,n,mode='idle'):
    c=CART[st]; w=math.sin(pi2*k/n); fl=c['fl']; q=.5+.5*math.sin(pi2*k/n)
    if st=='chc': hip=(0,fl+.20,-.80); F=dict(fL=(.17,fl-.05,-.34,8,8),fR=(-.17,fl-.05,-.34,-8,8),knL=6,knR=-6); H=np.array([0,fl+.20,-.80])
    else: x_,z=c.get('D',(0,-1.10 if st=='chq' else -1.40)); hip=(x_,fl+.875+.006*w,z); F=dict(fL=(x_+.13,fl,z+.10,14,0),fR=(x_-.13,fl,z-.12,-18,0)); H=np.array([x_,fl+.875,z])
    lean=dict(idle=0,go=6,whip=9)[mode]; g=dict(idle=0,go=.05,whip=.08)[mode]; hy=.27 if st!='chc' else .30
    wp=H+[-.16,hy+.02,.36+g]; wd=(.10,.85,.55); wu=(0,-.5,.85)
    if mode=='whip': wp=H+[-.24,hy+.10+.34*q,.40-.10*q]; wd=(.05,.25+.8*q,1-1.2*q); wu=(0,1,.15) if q<.5 else (0,.3,1)
    return P(hip=hip,hipR=(0,lean+1.5*w,0),spR=(0,lean*.6+1.*w,0),wf='abs',wp=wp,wd=wd,wu=wu,hR=('w',(0,0,0),(0,1,0),(.35,-.3,1),(-1,-.6,-.4)),hL=('a',H+[.13,hy,.38+g],(-.5,.85,.2),(-.35,-.2,1),(1,-.6,-.4)),**F)
def chariots(st):
    c=CART[st]; HC=HS.clipsH(); C={}; nh=len(c['hx']); hs=c['hs']; o_=OFF[st]; tot=sum(n for _,n in LAY[st]); men={'chq':[('B1','bow',(.42,c['fl'],-1.46),.25),('C1','axe',(-.42,c['fl'],-1.50),-.20)],'chc':[('B1','jav',(.0,c['fl'],-1.24),.12)],'chs':[],'che':[('B1','bow',(-.21,c['fl'],-1.17),.10)],'chm':[('B1','axe',(-.22,c['fl'],-1.10),-.10)],'chh':[('B1','axe',(.05,c['fl'],-1.46),0.),('C1','swd',(-.26,c['fl'],-.98),-.12)],'cht':[('B1','bow',(.42,c['fl'],-1.46),.25),('C1','axe',(-.42,c['fl'],-1.50),-.20)],'chn':[('B1','bow',(-.25,c['fl'],-1.10),.08),('C1','swd',(.04,c['fl'],-1.66),.05)]}[st]; HP=[0,.5,.27,.77][:nh]

    def horse(i,M):
        M=M.copy(); M[:,:3,3]*=hs; M[:,:3,:3]*=hs; return T4((c['hx'][i],0,c['hz'][i]))@M # 马按比例缩小
    def cartm(k,n,dist,b=0.,r=0.,p=0.):
        """车体以车轴为支点随辕上下；轮子按路程转"""
        A=np.array([0,c['r'],c['z']]); R=Rz(r)@Rx(p); B=T4(A-R@A+[0,b,0],R); W=[]
        for sx in(1,-1): W.append(B@T4((sx*c['x'],c['r'],c['z']),Rx(dist/c['r'])))
        return np.array([B]+W)
    def build(k,n,hM,cart,dm,mm,jx=0.):
        o=np.zeros((tot,4,4)); o[:,3,3]=1; o[o_['V']:o_['V']+3]=cart; B=cart[0]
        for i in range(nh): o[o_[f'H{i+1}']:o_[f'H{i+1}']+HN]=horse(i,hM[i])
        at=lambda m,p,cp:att(B,np.zeros(3),m,cp,at=p); m=pose(driver(st,k,n,dm)); o[:NB]=at(m,(0,c['fl'],-1.1),.6)
        for name,s,(x,y,z),yw in men: b=mm(name,s,k); b=b if s=='bow' else b[:NB]; b=T4((x,y,z),Ry(yw))@b; o[o_[name]:o_[name]+len(b)]=at(b,(x,y,z),.6)
        return o
    lp=lambda s,q,k,n,b=0.:samp(s,q,k/n*len(raw(s)[q][0])*max(1,round(n/len(raw(s)[q][0])))+b)
    stand=lambda n,loop=1:(lambda name,s,k:lp(s,'idle' if s!='axe' else 'ready',k,n) if loop else samp(s,'ready',k))
    N=96; hf=lambda nm,k,i,n:HC[nm][0][int(round((k/n*len(HC[nm][0])*max(1,round(n/len(HC[nm][0]))))+HP[i]*len(HC[nm][0])))%len(HC[nm][0])]
    C['idle']=(np.array([build(k,N,[hf('idle',k,i,N) for i in range(nh)],cartm(k,N,0,.0,.002*S(k,N)),'idle',stand(N)) for k in range(N)]),1,0,N/FPS)
    sp=pi2/c['ns'] # 一圈动作里车轮正好转过整数根辐条，循环处看不出跳
    def gt(nm,src,v,T,n,dm,mm,rep=1,bob=.010,vis=1.):
        m=n*rep; D=v*T*rep; turn=max(1,round(D/c['r']/sp))*sp; fr=[]
        for k in range(m):
            f=pi2*k/n; hM=[]
            for i in range(nh): A=HC[src][0]; q=(k/n+[0,.06,.13,-.05][i]+(0 if src in('gallop','canter') else [0,.5,.25,.75][i]))%1*len(A); a=int(q)%len(A); t=q-int(q); X=A[a]*(1-t)+A[(a+1)%len(A)]*t; X[:,:3,:3]=orth(X[:,:3,:3]); hM.append(X)
            fr.append(build(k,m,hM,cartm(k,m,k/m*turn*c['r'],bob*(.6*math.sin(f+.5)+.4*math.sin(3*f)),bob*.9*math.sin(2*f+1.3)+bob*.5*math.sin(5*f),bob*.8*math.sin(f*1+2)),dm,mm))
        C[nm]=(np.array(fr),1,v,m/FPS)
    ready=lambda n:(lambda name,s,k:lp(s,'ready',k,n)); gv={k:HC[k][2] for k in('walk','trot','canter','gallop')}
    gt('walk','walk',1.5*hs,1.15,23,'idle',lambda name,s,k:lp(s,'ready',k,46),2,.004); gt('trot','trot',3.6*hs,.72,14,'go',lambda name,s,k:lp(s,'ready',k,42),3,.010); gt('canter','canter',6.*hs,.58,12,'go',lambda name,s,k:lp(s,'ready',k,36),3,.018); gt('gallop','gallop',9.5*hs,.5,10,'whip',lambda name,s,k:lp(s,'ready',k,40),4,.024)
    C['charge']=C['gallop']; del C['gallop']; gg=C['charge']
    if st!='chs': gt('gallop','gallop',9.5*hs,.5,10,'go',lambda name,s,k:lp(s,'guard',k,40),4,.024); C['charge'],C['gallop']=C['gallop'],gg
    # 站着射 / 跑着射 / 站着打 / 跑着打
    if any(s in('bow','jav') for _,s,*_ in men):
        L,rel=90,40; sh=lambda name,s,k:thrower(s,k,L,rel) if s in('bow','jav') else lp(s,'ready' if s=='axe' else 'guard',k,L)
        C['shoot']=(np.array([build(k,L,[hf('idle',k,i,L) for i in range(nh)],cartm(k,L,0,0,.002*S(k,L)),'idle',sh) for k in range(L)]),1,0,L/FPS)
        gt('wshoot','trot',3.6*hs,.72,15,'go',sh,6,.010); gt('gshoot','canter',6.*hs,.58,12,'go',lambda name,s,k:thrower(s,k*90/84,L,rel) if s in('bow','jav') else lp(s,'ready' if s=='axe' else 'guard',k,84),7,.018)
    hit=lambda name,s,k,m:samp(s,'thrust' if s=='axe' else 'throw' if s=='jav' and 0 else 'thrust' if s=='jav' else 'ready',k%m*1.)
    n=60; mt=lambda name,s,k:(samp(s,'thrust',(k%30)) if s in('axe','swd') else samp(s,'thrust',(k%30)) if s=='jav' else thrower(s,k*1.5,90,40))
    rock=lambda k,i:hf('idle',(k*2)%N,i,N)
    fr=[]
    for k in range(n): # 陷在人堆里：马踏步、扬头，车前后晃
        hM=[]
        for i in range(nh): X=HC['walk'][0][int((k*.66+HP[i]*20))%20]; Y=HC['idle'][0][int(k/n*48)%48]; X=mix(Y.copy(),X.copy(),.45); hM.append(X)
        d=.10*S(k,n,2); fr.append(build(k,n,[T4((0,0,.10*S(k,n,2)))@h for h in hM],cartm(k,n,d,.004*S(k,n,4),.010*S(k,n,3),.008*S(k,n,2)),'whip',mt))
    C['guard']=(np.array(fr),1,0,n/FPS)
    # 撞毁：马倒、车往前翻、人摔出去
    n=56; fr=[]; dh=HC['die'][0]; nd=len(dh); ord_=[0,6,2,9][:nh]
    for k in range(n):
        t=k/FPS; hM=[]
        for i in range(nh):
            q=min(nd-1,max(0,(k-ord_[i])*.95)); a=int(q); X=dh[a]
            if i%2: MI=np.diag([-1.,1,1,1]); ix=[HS.HI[(b[:-1]+('R' if b[-1]=='L' else 'L')) if b[-1] in 'LR' and b not in('tail1','tail2') else b] for b in HS.HB]; X=np.array([MI@X[j]@MI for j in ix]) # 一半往另一边倒
            hM.append(T4((0,0,.25*sm(t/.8)))@X)
        a=sm((t-.10)/.55); tip=sm((t-.25)/.85); j=math.exp(-max(0,t-1.1)*6)*math.sin(max(0,t-1.1)*18)*.05*(t>1.1); A=np.array([c['x'],0.,c['z']]); R=Rz(-(1.05*tip+j))@Rx(.10*a); B=T4(A-R@A+[.12*tip,.03*tip,.35*a],R); W=[]
        for sx in(1,-1): W.append(B@T4((sx*c['x'],c['r'],c['z']),Rx(2.2*(1-math.exp(-t*1.6)))))
        f=build(k,n,hM,np.array([B]+W),'idle',lambda name,s,k:samp(s,'ready',0)); T=lambda name,s,clip,k0,k1,to,yaw,ln:f.__setitem__(slice(o_[name],o_[name]+ln),fall(s,clip,k,k0,k1,f[o_[name]:o_[name]+ln].copy(),to,yaw))
        T('A','jav','dieF',7,22,(.1,0,1.9 if nh>2 else 2.0),.25,NB)
        for q,(name,s,_,_) in enumerate(men): T(name,s,['dieS','dieT'][q],9+3*q,23+3*q,[(2.8,0,-1.1),(-1.3,0,-3.1)][q],[1.3,2.4][q],NB+1 if s=='bow' else NB)
        fr.append(f)
    C['die']=(np.array(fr),0,0,(n-1)/FPS); return C
if __name__=='__main__':
    from wristfix import fixclip
    for st in sys.argv[1:]:
        import time; t=time.time(); C=elephants(st) if st[:2]=='el' else chariots(st); np.save(f'/tmp/r/{st}.npy',{k:np.asarray(v[0]).astype(np.float32) for k,v in C.items()},allow_pickle=True); A,m=bake(C,rest(st)); assert len(A)<=2048,A.shape; assert np.isfinite(A.astype(float)).all()
        open(f'/home/user/total-war/game-bin/anim-{st}.bin','wb').write(A.tobytes()); json.dump({st:dict(off=0,frames=len(A),bones=A.shape[1],clips=m)},open(f'/home/user/total-war/game/assets/anim-{st}.json','w'),separators=(',',':')); print(st,A.shape,round(A.nbytes/1e6,2),'MB',{k:(v['n'],v['v']) for k,v in m.items()},round(time.time()-t,1),flush=True)
