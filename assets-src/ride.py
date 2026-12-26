"""骑兵动作：马 (horse.py) + 骑手。含两侧劈砍、突刺、飞驰中劈砍、人立、马匹中弹、骑手中弹、空马"""
import horse as hs
from moves import *
HNB=len(hs.HR)
def noise(k,n,a,b=0): return a*math.sin(2*math.pi*k/n+b)
def seat_(M,Q,comp=.6,dy=0.,post=0.):
    """骑手随马背起伏，上身抵消一部分俯仰；下肢贴马"""
    b=M[0]; f=M[1]; S=np.eye(4); R=slerp(b[:3,:3],f[:3,:3],.5); piv=np.array([0,1.52,.02]); w=(b@np.r_[piv-hs.HR[0],1]+f@np.r_[piv-hs.HR[1],1])[:3]/2; S[:3,:3]=R; S[:3,3]=w-R@piv; m=pose(Q); up=slerp(np.eye(3),R.T,comp); T=np.eye(4); hp=m[0,:3,3]; T[:3,:3]=up; T[:3,3]=hp-up@hp+[0,dy,post]; low=[BI[x] for x in('thighL','shinL','footL','thighR','shinR','footR','tailL','tailR','hips')]
    U=np.eye(4); U[1,3]=dy*.55; return np.array([S@(U@m[i] if BN[i] in('hips','thighL','thighR','tailL','tailR') else m[i]) if i in low else S@T@m[i] if comp==0 else S@(T@m[i]) for i in range(NB)])
SEAT=dict(hip=(0,1.665,-.02),hipR=(0,4,0),spR=(0,-2,0),head=(0,0,0),fL=(.36,.86,.20,14,-14),fR=(-.36,.86,.20,-14,-14),knL=38,knR=-38)
REIN=('a',(.05,1.80,.30),(-.5,.8,.3),(-1,0,.4),(1,-.6,-.6)); RF=('a',(.05,1.76,.46),(-.5,.8,.3),(-1,0,.4),(1,-.6,-.6))
S_=lambda p,d,fd=(.3,-.3,1),po=(-1,-.3,-.5),u=(0,.1,1),**k:P(SEAT,hL=k.pop('rein',REIN),wf='abs',wp=p,wd=d,wu=u,hR=('w',(0,0,0),(0,1,0),fd,po),**k)
CARRY=S_((-.24,1.62,.20),(.02,1,-.14),(.3,.0,1),(-1,-.4,-.5)); GUARD=S_((-.30,1.86,.34),(.10,.92,.22),(.3,-.1,1),(-1,-.6,-.3),hipR=(0,9,0),spR=(2,6,0),rein=RF); POINT=S_((-.20,2.02,.72),(.05,.06,1),(.2,-1,.0),(-1,-.6,-.3),(0,1,0),hipR=(0,18,0),spR=(12,16,0),head=(0,4,0),rein=RF)
def Pt(Kf,t):
    j=max(i for i in range(len(Kf)) if Kf[i][0]<=t+1e-6)
    if j==len(Kf)-1: return dict(Kf[-1][1])
    A,B=Kf[j],Kf[j+1]; a=(t-A[0])/(B[0]-A[0]); a=a*.5+a*a*(3-2*a)*.5; return lerpP(A[1],B[1],a)
def gone(A,sl,p):
    """整组骨骼收到同一点，看不见；空马的缰绳搭在鬐甲上"""
    A=np.array(A); A[:,sl,:3,:3]=0; A[:,sl,:3,3]=p; return A
def cavclips(KF=None):
    H=hs.clipsH(); out={}; cat=lambda r,M:np.concatenate([np.asarray(r),np.asarray(M)],1); Z=lambda A:gone(A,slice(0,NB),(0,1.50,.42))
    def put(n,r,M,loop,v,T,sig=.6): out[n]=(smooth(cat(r,M),sig,loop),int(loop),v,T)
    ST0=hs.ST0; hp=hs.hpose
    # 原地：换蹄、甩头、摆尾
    def stand(n,T,toss=0,paw=0,down=0):
        o=[]
        for k in range(n):
            t=k/n; w=2*math.pi*t; g=lambda c,s:math.exp(-((t-c)/s)**2); L=dict(ST0); q=paw*max(0,math.sin((t-.45)*math.pi/.3)) if .45<t<.75 else 0; L['FL']=((hs.F0+.12*q*math.sin(t*60),.20*q),1.0*q,.25*q); r=g(.22,.06); L['HR']=((hs.H0+.05*r,.05*r),.5*r,.05*r)
            j=toss*(g(.60,.035)-.8*g(.66,.03)+.5*g(.72,.03)); o.append(hp(.004*math.sin(w),.0,.012*math.sin(w),0,(.10+.05*math.sin(w+.6)+down*1.12-.40*j,.06+down*.42,-.04*math.sin(w*2)-down*.42+.35*j),(-.02,.10*math.sin(w*3)+.12*math.sin(w*5)*g(.3,.15)),L,lat=.16*math.sin(w)+.10*math.sin(w*2)))
        return np.array(o)
    M=stand(56,7,.8,0); put('idle',[seat_(m,P(CARRY,head=(noise(k,56,9),1,0),spR=(noise(k,56,3),-2,noise(k,56,1,1)))) for k,m in enumerate(M)],M,1,0,7)
    M=stand(56,7,.3,1); put('idle2',[seat_(m,P(CARRY,head=(noise(k,56,-14,.8),2,0),spR=(noise(k,56,-5,.8),-1,0))) for k,m in enumerate(M)],M,1,0,7)
    # 步态：快步打浪，飞驰离鞍
    for nm,src,q,ps in(('walk','walk',CARRY,0),('trot','trot',P(CARRY,hipR=(0,7,0)),.055),('canter','canter',P(CARRY,spR=(0,8,0),hipR=(0,10,0),hip=(0,1.68,.01)),.02),('gallop','gallop',P(CARRY,spR=(0,12,0),hipR=(0,14,0),hip=(0,1.70,.03)),.02),('charge','gallop',P(POINT,hip=(0,1.70,.04)),.02)):
        M=H[src][0]; n=len(M); yb=np.array([(m[0]@np.array([0,0,0,1]))[1] for m in M]); yb=yb-yb.mean(); r=[]
        for k,m in enumerate(M): w=2*math.pi*k/n; dy=ps*.5*(1-math.cos(w))-.45*yb[k] if src=='trot' else -.45*yb[k]+ps*math.sin(w+.5); a=dict(q); a['spR']=np.array(q['spR'],float)+([0,2.0*math.sin(w+.8),0] if src in('gallop','canter') else [0,.8*math.sin(2*w),noise(k,n,1.2)]); r.append(seat_(m,a,.62,dy))
        put(nm,r,M,1,H[src][2],H[src][1],.35)
    lg=out['gallop']; out['lgallop']=(Z(lg[0]),1,lg[2],lg[3]); lw=out['walk']; out['lwalk']=(Z(lw[0]),1,lw[2],lw[3]); M=stand(48,8,.0,0,1.); out['graze']=(Z(cat([seat_(m,CARRY) for m in M],M)),1,0,8)
    # 白刃 (命中时刻都在 .42 s)
    pr=lambda s,x=-.05:dict(hipR=(0,6,0),head=(0,10,0),rein=RF)
    cR=[(0,GUARD),(.24,S_((-.40,2.38,-.06),(.10,.55,-.85),(.3,-.3,1),(-1,-.1,-.6),spR=(-26,-8,-5),hipR=(0,4,0),head=(-18,4,0),rein=RF)),(.36,S_((-.52,2.16,.36),(-.25,.55,.80),(.3,-.8,.6),(-1,-.2,-.4),spR=(6,12,-14),hipR=(0,8,-4),head=(-24,14,0),rein=RF)),(.44,S_((-.56,1.72,.50),(-.40,-.30,.90),(.3,-1,.2),(-1,-.2,-.3),spR=(18,24,-20),hipR=(0,10,-6),head=(-24,20,0),rein=RF)),(.58,S_((-.46,1.42,.14),(-.42,-.85,-.10),(.4,-.6,-.6),(-1,.2,-.3),spR=(24,24,-18),hipR=(0,10,-5),head=(-20,20,0),rein=RF)),(.92,GUARD),(1.15,GUARD)]
    cL=[(0,GUARD),(.24,S_((-.10,2.42,.02),(-.55,.55,-.70),(.3,-.3,1),(-1,.1,-.2),spR=(-16,-6,4),hipR=(0,4,0),head=(18,4,0),rein=RF)),(.36,S_((.12,2.14,.48),(.50,.40,.75),(.3,-.9,.3),(-.9,-.1,.3),spR=(20,14,14),hipR=(0,8,4),head=(26,14,0),rein=RF)),(.44,S_((.36,1.86,.42),(.75,-.25,.55),(.3,-1,.1),(-.6,-.2,.7),spR=(34,20,20),hipR=(0,10,6),head=(30,20,0),rein=RF)),(.58,S_((.40,1.66,.18),(.80,-.55,-.25),(.4,-.9,-.3),(-.5,-.1,.8),spR=(38,20,18),hipR=(0,10,5),head=(26,18,0),rein=RF)),(.92,GUARD),(1.15,GUARD)]
    tR=[(0,GUARD),(.24,S_((-.38,1.92,-.10),(-.10,.10,1),(.2,-1,.1),(-1,-.2,-.6),(0,1,0),spR=(-22,2,-4),hipR=(0,6,0),head=(-14,6,0),rein=RF)),(.42,S_((-.36,1.80,.80),(-.16,-.30,1),(.2,-1,.0),(-1,-.6,-.3),(0,1,0),spR=(16,26,-14),hipR=(0,16,-5),head=(-16,14,0),rein=RF)),(.54,S_((-.36,1.78,.76),(-.16,-.32,1),(.2,-1,.0),(-1,-.6,-.3),(0,1,0),spR=(15,26,-14),hipR=(0,16,-5),head=(-16,14,0),rein=RF)),(.95,GUARD),(1.15,GUARD)]
    if KF: cR,cL,tR=KF
    def spar(n,s): # 近战时马踏步扭头
        o=[]
        for k in range(n):
            t=k/(n-1); w=2*math.pi*t; L=dict(ST0); a=max(0,math.sin(w)); b=max(0,-math.sin(w)); L['F'+s]=((hs.F0+.12*a,.18*a),.9*a,.22*a); L['H'+('R' if s=='L' else 'L')]=((hs.H0+.08*a,.10*a),.8*a,.1*a); L['F'+('R' if s=='L' else 'L')]=((hs.F0+.08*b,.12*b),.8*b,.15*b); o.append(hp(.02*math.sin(2*w),-.05*math.sin(w)**2,.02*math.sin(w),0,(.16-.18*math.sin(w)**2,.14,.05),(-.35,.25*math.sin(2*w)),L,lat=(.30 if s=='L' else -.30)*math.sin(w/2)))
        return np.array(o)
    for nm,kf,s in(('cutR',cR,'R'),('cutL',cL,'L'),('stab',tR,'R')): M=spar(28,s); put(nm,[seat_(m,Pt(kf,k/27*1.15)) for k,m in enumerate(M)],M,0,0,1.15,.45)
    M=stand(24,2.0,.6,.6); put('guard',[seat_(m,P(GUARD,head=(noise(k,24,14),3,0),spR=(2+noise(k,24,5),6,0))) for k,m in enumerate(M)],M,1,0,2.0)
    # 飞驰中劈砍：两个步态周期一刀
    G=H['gallop'][0]; n=len(G); T2=2*H['gallop'][1]
    for nm,kf in(('gcutR',cR),('gcutL',cL)): M=np.concatenate([G,G]); put(nm,[seat_(m,P(Pt(kf,min(1.15,k/(2*n)*T2*1.15)),hip=(0,1.70,.03)),.62) for k,m in enumerate(M)],M,1,H['gallop'][2],T2,.3)
    # 在方阵前拒进：急停、人立、落地
    o=[]; r=[]; n=36; Tr=2.0
    for k in range(n):
        t=k/(n-1)*Tr; u=sm((t-.10)/.50)*(1-sm((t-1.05)/.50)); pre=math.exp(-((t-.12)/.12)**2); ld=math.exp(-((t-1.62)/.12)**2); a=-.80*u+.10*pre+.07*ld; wv=math.sin(t*11)*u; c,s=math.cos(a),math.sin(a); pv=np.array([.86,hs.H0+.02]); d=np.array([hs.HR[0][1]-pv[0],hs.HR[0][2]-pv[1]]); y=d[0]*c-d[1]*s+pv[0]-hs.HR[0][1]; z=d[0]*s+d[1]*c+pv[1]-hs.HR[0][2]; fx=hs.F0+z; fy=1.02*u
        L=dict(HL=((hs.H0+.06,0),0,0),HR=((hs.H0-.10,0),0,0),FL=((fx-.10*u+.16*wv,fy+.10*wv),1.5*u,.30*u),FR=((fx-.18*u-.16*wv,fy-.12-.10*wv if u>.12 else max(0,fy-.12)),1.6*u,.26*u)); m=hp(y-.03*pre-.05*ld,a,0,0,(.10-.30*u+.2*ld,-.10*u,.35*u),(-.3*u,.1),L,hz=z,lat=.25*u*math.sin(t*3)); o.append(m); r.append(seat_(m,lerpP(P(CARRY,rein=0) if 0 else CARRY,P(CARRY,hipR=(0,34,0),spR=(0,22,0),head=(0,20,0),hip=(0,1.70,.06),hL=RF),u),.0 if 0 else .25))
    put('rear',r,np.array(o),0,0,Tr,.6)
    # 马中弹：前肢跪折、侧翻；骑手越过马肩摔出
    D=H['die'][0]; n=len(D); Td=1.5; g=lambda t:lerpP
    fly=[(0,CARRY),(.16,S_((-.34,1.90,.40),(-.2,.9,.4),spR=(0,20,0),hipR=(0,16,0),hip=(0,1.62,.04),head=(0,6,0),rein=RF))]
    fr=lambda hip,hipR,spR,head,hl,hr,fl,ff,**k:dict(hip=hip,hipR=hipR,spR=spR,head=head,headabs=1,hL=G_(hl),hR=G_(hr),fL=fl,fR=ff,wf='abs',wp=(-1.35,.05,1.75),wd=(-.4,.02,1),wu=(1,.25,0),**k)
    a1=fr((-.22,1.50,.62),(0,58,-10),(0,16,-6),(0,44,0),(.18,1.36,1.32),(-.60,1.30,1.28),(.12,1.02,.10,10,70),(-.42,1.00,.05,-10,70)); a2=fr((-.55,.86,1.25),(6,92,-14),(4,12,-8),(10,70,0),(-.22,.58,1.98),(-.96,.52,1.92),(-.30,1.02,.46,10,110),(-.74,.92,.40,-10,110)); a3=fr((-.80,.24,1.72),(8,84,-8),(6,8,-4),(40,84,0),(-.46,.09,2.42),(-1.16,.08,2.28),(-.62,.20,.88,14,100),(-.98,.14,.90,-14,100)); a4=fr((-.84,.13,1.86),(10,88,2),(4,2,2),(56,88,0),(-.50,.06,2.46),(-1.22,.06,2.34),(-.66,.09,1.00,16,100),(-1.02,.09,1.02,-18,100))
    ks=[(.16,fly[1][1]),(.42,a1),(.72,a2),(.98,a3),(1.15,a4),(1.5,a4)]; r=[]
    for k,m in enumerate(D):
        t=k/(n-1)*Td; on=seat_(m,fly[0][1] if t<.02 else lerpP(CARRY,fly[1][1],sm(t/.16))); 
        if t<=.16: r.append(on); continue
        off=pose(Pt([(.16,ks[1][1])]+ks[1:],t)); w=sm((t-.16)/.26); r.append(blendM(seat_(D[k],fly[1][1]),off,w))
    put('die',r,D,0,0,Td,.7)
    # 骑手中弹：后仰、歪向左侧、滑落；此段不含马
    I0=stand(36,2,0,0); b0=S_((-.44,1.98,.10),(-.5,.8,-.2),spR=(-8,-20,0),hipR=(0,-14,4),hip=(.02,1.64,-.08),head=(0,-24,0)); b0=P(b0,hL=G_((.34,2.02,.36),(0,1,0),(.4,.3,.6),(1,-.4,0)))
    sd=lambda hip,hipR,spR,head,hl,hr,fl,ff,**k:dict(hip=hip,hipR=hipR,spR=spR,head=head,headabs=1,hL=G_(hl),hR=G_(hr),fL=fl,fR=ff,wf='abs',wp=(-.95,.05,-.2),wd=(-.5,.02,1),wu=(1,.25,0),**k)
    s1=sd((.30,1.52,-.14),(6,-30,48),(4,-8,16),(0,-24,50),(.98,1.56,.10),(.36,2.10,-.10),(.44,.90,.22,20,-6),(-.10,1.36,.30,-10,0)); s2=sd((.78,.92,-.26),(16,-46,78),(4,-4,10),(10,-40,70),(1.36,.72,-.34),(1.02,1.44,-.66),(.64,.64,.42,24,-20),(.40,1.10,.46,0,-20)); s3=sd((1.00,.19,-.34),(24,-76,20),(6,-4,4),(10,-80,0),(1.62,.07,-.72),(.60,.10,-.98),(1.18,.06,.44,26,-50),(.86,.10,.46,-20,-50)); s4=sd((1.00,.13,-.36),(26,-88,4),(4,-2,0),(26,-88,0),(1.62,.06,-.78),(.54,.06,-1.02),(1.20,.05,.46,30,-62),(.88,.04,.48,-26,-50))
    ks=[(.26,s1),(.62,s1),(.90,s2),(1.18,s3),(1.30,s4),(1.7,s4)]; r=[]; n=36
    for k in range(n):
        t=k/(n-1)*1.7; m=I0[0]
        if t<.26: r.append(seat_(m,lerpP(CARRY,b0,sm(t/.26))))
        else: r.append(blendM(seat_(m,b0),pose(Pt(ks[1:] if t>=.62 else [(.26,s1),(.62,s1)],t)),sm((t-.26)/.36)))
    A=gone(cat(r,I0),slice(NB,None),(0,-3,0)); out['dieR']=(np.concatenate([smooth(A[:,:NB],.8,0),A[:,NB:]],1),0,0,1.7)
    return out
if __name__=='__main__': C=cavclips(); print({k:(len(v[0]),v[3]) for k,v in C.items()},sum(len(v[0]) for v in C.values()))
