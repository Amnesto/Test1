"""古典时代的动作：jav 投枪散兵（盾+短标枪）、leg 军团兵（先掷重标枪再拔短剑）、hjv 马上投枪。
用法: sets3.py jav|leg|hjv ..."""
import sys; from sets2 import *; import sets as S0, sets2 as S2
WB=BI['weapon']
def hide(v,on):
    """on(t)=0 时兵器不在手里（掷出去了，或还没从束里抽出来）"""
    A=np.array(v[0]); n=len(A)
    for k in range(n):
        if not on(k/max(1,n-(0 if v[1] else 1))*v[3]): A[k,WB,:3,:3]=0
    return (A,)+tuple(v[1:])
def toss(R,cg):
    """举枪、引身、掷出、随势前倾、从左手盾后再抽一支"""
    T=lambda p,d,po=(-1,.5,-.3),**k:SR(p,d,(.25,.9,-.15),po,(0,1,0),**k); st=dict(fL=(.09,0,.30,6,0),fR=(-.14,0,-.26,-58,6))
    u0=P(R,T((-.30,1.56,.06),(.02,.10,1),(-1,.2,-.4)),SF(.16,1.22,.36),st,hip=(0,.872,-.02),hipR=(-20,0,0),spR=(-16,-2,0),head=(16,2,0))
    u1=P(R,T((-.34,1.66,-.24),(.05,.20,1),(-1,.4,-.2)),SF(.18,1.36,.36),st,hip=(-.01,.862,-.10),hipR=(-34,-4,0),spR=(-30,-9,-2),head=(40,2,0))
    v0=P(R,dict(T((-.16,1.74,.42),(.02,.02,1),(-1,.5,.0)),wf='abs'),SF(.20,1.08,.26),st,hip=(.01,.846,.16),hipR=(20,8,0),spR=(16,10,0),head=(-20,4,0),fR=(-.14,.02,-.22,-40,30))
    v1=P(R,dict(T((-.02,1.24,.52),(.10,-.50,.86),(-1,.1,-.1)),wf='abs'),SF(.20,1.06,.22),st,hip=(.02,.826,.20),hipR=(28,10,0),spR=(26,22,0),head=(-26,6,0),fR=(-.14,.03,-.20,-36,34))
    g0=P(R,SR((.06,1.12,.30),(-.35,.55,.76),(.6,.2,.8),(-1,-.6,-.2),(0,1,0)),SF(.18,1.14,.34),head=(8,14,0)); g1=P(R,SR((-.20,1.30,.22),(-.10,.70,.70),(.3,.1,1),(-1,-.4,-.4),(0,1,0)),SF(.16,1.18,.36),head=(6,6,0))
    C={}; C['aim']=K([(0,R),(.30,u0),(.80,u1),(1.1,P(u1,hip=(-.01,.860,-.11)))],1.1,fps=20,sig=.04,live=.2); C['aimK']=C['aim']
    C['fire']=hide(K([(0,u1),(.12,v0),(.26,v1),(.48,v1),(.90,P(R,hip=(0,.868,.02)))],.95,fps=26,sig=.016,ease=.3),lambda t:t<.11); C['fireK']=C['fire']
    C['reload']=hide(K([(0,R),(.55,g0),(.95,g0),(1.5,g1),(2.1,R),(2.4,R)],2.4,fps=14,sig=.06),lambda t:t>.80)
    C['throw']=hide(K([(0,cg),(.22,u0),(.62,u1),(.74,v0),(.88,v1),(1.04,v1),(1.45,cg)],1.45,fps=26,sig=.018,ease=.3),lambda t:t<.73)
    return C
def jav():
    C=spr(); R=M.RDY; C.update(toss(R,R)); return C
def leg():
    """骨骼 weapon 是短剑，另加一根骨骼放重标枪；两样轮着出现"""
    S=S0.swd(); RS=M.RDY; V=spr(); RV=M.RDY; T=toss(RV,RV); O={}
    def put(v,mode,on=lambda t:1): # mode 0 手里是标枪 1 手里是剑
        A=np.array(v[0]); n=len(A); X=np.zeros((n,1,4,4)); X[:,0]=A[:,WB]; X[:,0,3,3]=1
        if mode: X[:,0,:3,:3]=0
        else: A[:,WB,:3,:3]=0
        return (np.concatenate([A,X],1),)+tuple(v[1:])
    Q=('idle','order','order2','ready','step','march','jog','run','turn','sideL','sideR','back','sideLP','sideRP','backP','kneel','duck','cheer')
    for k in V: O[k]=put(V[k],0) if k in Q else put(S.get(k,V[k]),1)
    for k in S: O.setdefault(k,put(S[k],1))
    for k in('aim','aimK','fire','fireK','reload','throw'): O[k]=put(T[k],0)
    for k in('idle','order','ready','step','march','jog','run'): O[k+'S']=put(S[k],1)     # 标枪掷光以后
    M.RDY=RS; return O
def hjv():
    import ride as RD; SEAT,seat_,Pt=RD.SEAT,RD.seat_,RD.Pt; S_=RD.S_; RF=RD.RF
    out=S0.lan(); HNB=out['idle'][0].shape[1]-NB; H_=lambda n:np.asarray(out[n][0])[:,NB:NB+HNB]; G=RD.GUARD; CY=RD.CARRY
    L=lambda p,d,fd=(.25,.9,-.15),po=(-1,.4,-.3),**k:S_(p,d,fd,po,(0,1,0),rein=RF,**k)
    u0=L((-.30,2.20,.05),(.02,.06,1),spR=(-16,-2,0),hipR=(-8,2,0),head=(12,2,0)); u1=L((-.34,2.28,-.26),(.05,.16,1),spR=(-34,-8,-2),hipR=(-12,0,0),head=(30,2,0)); v0=L((-.18,2.36,.44),(.0,-.02,1),po=(-1,.4,0),spR=(16,10,0),hipR=(6,8,0),head=(-14,6,0)); v1=L((-.10,1.90,.58),(.06,-.5,.86),po=(-1,.0,0),spR=(24,20,0),hipR=(8,10,0),head=(-20,8,0))
    q0=S_((-.10,1.72,.26),(-.2,.6,.75),(.5,.2,.8),(-1,-.5,-.2),(0,1,0),rein=RF,spR=(-2,8,0),head=(8,20,0))
    def seq(kf,Hm,T,on,comp=.6,lift=0.,loop=0,v=0,sig=.4):
        n=len(Hm); A=[]
        for k,m in enumerate(Hm):
            t=k/max(1,n-(0 if loop else 1))*T; q=Pt(kf,t); q=P(q,hip=(q['hip'][0],q['hip'][1]+lift,q['hip'][2])) if lift else q; A.append(seat_(m,q,comp))
        A=np.concatenate([np.array(A),np.asarray(Hm)],1); s=smooth(A,sig,bool(loop)); return hide((s,int(loop),v,T),on)
    I=H_('idle'); hold=lambda n:np.repeat(I[:1],n,0)
    out['aim']=seq([(0,CY),(.30,u0),(.80,u1),(1.1,u1)],hold(23),1.1,lambda t:1); out['fire']=seq([(0,u1),(.12,v0),(.28,v1),(.5,v1),(1.0,CY),(1.2,CY)],hold(28),1.2,lambda t:t<.11,sig=.25)
    out['reload']=seq([(0,CY),(.7,q0),(1.1,q0),(2.0,CY),(3.2,CY)],I[:min(len(I),45)],3.2,lambda t:t>1.0)
    GL=H_('gallop'); T1=out['gallop'][3]; Tg=T1*6; hs_=np.concatenate([GL]*6); e=Tg/3.3
    c=lambda a,b,d,f:[(t*e,q) for t,q in((0,CY),(.55,q0),(.95,q0),(1.45,CY),(1.75,a),(2.20,b),(2.50,b),(2.60,d),(2.72,f),(2.95,f),(3.3,CY))]; on=lambda t:.85*e<t<2.58*e
    out['gshoot']=seq(c(u0,u1,v0,v1),hs_,Tg,on,.62,.035,1,out['gallop'][2],.3)
    b0=L((-.30,2.20,-.02),(-.5,.1,-.8),spR=(-40,-2,0),hipR=(-12,2,0),head=(-20,0,0)); b1=L((-.16,2.28,.16),(-.3,.12,-1),po=(-.6,.4,.6),spR=(-58,-2,0),hipR=(-14,2,0),head=(-60,0,0)); b2=L((-.42,2.26,-.36),(-.3,.0,-1),po=(-1,.4,.2),spR=(-80,4,0),hipR=(-16,4,0),head=(-60,4,0)); b3=L((-.44,1.92,-.46),(-.3,-.5,-.8),po=(-1,.1,.2),spR=(-84,8,0),hipR=(-16,4,0),head=(-60,6,0))
    out['gshootB']=seq(c(b0,b1,b2,b3),hs_,Tg,on,.62,.035,1,out['gallop'][2],.3)
    return out
if __name__=='__main__':
    from animbake import bake,wrists,clean; import json; import horse as HS; from wristfix import DSH
    for n in sys.argv[1:]:
        M.RDY=g0['RDY']; C0={'jav':jav,'leg':leg,'hjv':hjv}[n](); Z={k:[(b,np.abs(np.asarray(v[0])[:,b,:3,:3]).sum((1,2))<1e-6) for b in((WB,NB) if n=='leg' else (WB,))] for k,v in C0.items()}; C=clean(C0); np.save(f'/home/user/total-war/assets-src/raw/{n}.npy',C,allow_pickle=True)
        C=wrists(C,DSH if n in('jav','leg') else None)
        for k,q in Z.items(): # 平滑和手腕修正会把藏起来的兵器又摆出来，重新藏一遍
            for b,m in q: C[k][0][m,b,:3,:3]=0
        r=np.concatenate([RJ,HS.HR]) if n=='hjv' else np.concatenate([RJ,RJ[WB][None]]) if n=='leg' else np.asarray(RJ)
        A,m=bake(C,r); assert len(A)<=2048,A.shape; open(f'/home/user/total-war/game-bin/anim-{n}.bin','wb').write(A.tobytes()); json.dump({n:dict(off=0,frames=len(A),bones=A.shape[1],clips=m)},open(f'/home/user/total-war/game/assets/anim-{n}.json','w'),separators=(',',':')); np.save(f'/tmp/r/{n}.npy',{k:np.asarray(v[0]).astype(np.float32) for k,v in C.items()},allow_pickle=True); print(n,A.shape,round(A.nbytes/1e6,2),flush=True)
