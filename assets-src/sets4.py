"""大航海时代补充的动作：slg 投石索（在头顶抡圆了甩出去，套石索也用这一套）、hgn 马上三眼铳（端平了放，放完三响抡起来当锤）。
用法: sets4.py slg|hgn ..."""
import sys; from sets3 import *; import sets as S0, sets3 as S3
TP=2*math.pi
def slg():
    C=S0.swd(); R0=M.RDY; HN=lambda sw=0.:dict(hL=('c',(.213,.80,.03+sw),(-.1,.15,1),(.05,-1,0),(.35,0,-1)))
    # 索子垂在手下，走路时跟着前后荡
    G=lambda p,d,po=(-1,-.4,-.5),fd=(.2,-1,.25),**k:dict(wf='chest',wp=p,wd=d,wu=(0,.2,1),hR=('w',(0,0,0),(0,1,0),fd,po),**k)
    car=lambda A:(lambda ph:P(G((-.245,.90+.02*math.cos(4*math.pi*ph),.06+A*math.cos(TP*ph)),(-.03,-1,.05-3.2*A*math.cos(TP*ph-.9)),(-.6,-.1,-1)),HN(-A*math.cos(TP*ph))))
    PO=P(G((-.27,1.06,.20),(-.05,-1,.10),(-1,-.3,-.6)),HN(.10)); R=P(ST,PO,hip=(0,.880,0),hipR=(-14,2,0),spR=(-4,4,0),fL=(.10,0,.12,8,0),fR=(-.12,0,-.10,-36,0),head=(8,3,0)); M.RDY=R; old=dict(C); W={}; S0.walkset(W,car,PO,PO); C.update(W)
    s0=P(ST,car(0.)(.25)); s1=P(s0,hip=(.028,.888,0),hipR=(4,0,3),spR=(3,1,-4),fL=(.11,0,.07,16,0),head=(16,2,0)); s2=P(s0,hip=(-.028,.888,0),hipR=(-3,0,-3),spR=(-3,2,4),fL=(.13,0,.11,20,0),head=(-20,3,0))
    C['idle']=K([(0,s0),(2.2,P(s0,spR=(0,-.6,.4),head=(5,1,0),hip=(.008,.896,0))),(4.4,P(s0,head=(-6,0,0),hip=(-.007,.896,0))),(6.4,s0)],6.4,True,fps=8,sig=.18,live=.6); C['order']=K([(0,s0),(1.8,s1),(3.6,s1),(5.0,P(s0,head=(-6,0,0))),(6.4,s2),(8.6,P(s2,head=(4,4,0))),(10.2,P(s0,head=(8,1,0))),(12,s0)],12,True,fps=7,sig=.22,live=.9); C['order2']=C['order']
    C['ready']=K([(0,R),(1.6,P(R,head=(14,4,0),hip=(.01,.877,.01),wd=(-.10,-1,.16))),(3.2,P(R,spR=(-7,3,0),head=(4,4,0),wd=(.02,-1,.02))),(4.6,R)],4.6,True,fps=9,sig=.15,live=1.)
    # 出手：左肩朝前，右臂举过头，索子水平转圈
    st=dict(hipR=(-46,2,0),spR=(-14,-4,0),head=(8,-2,0),fL=(.07,0,.26,-6,0),fR=(-.10,0,-.24,-78,0)); AR=dict(hL=A_((.16,1.36,.56),(-.3,.2,1),(-.5,-.6,.3),(.9,-.6,0)))
    FIST=lambda p:A_((p[0],p[1]-.005,p[2]),(-.35,.10,1),(-.5,1,.15),(-1,.1,-.3)) # 手一直朝上攥着，只有绳子在转
    def wh(ph,y=1.80,t=0.,**k): # ph 圈数，从上往下看顺着转
        a=TP*ph; d=(math.sin(a),-.10+.10*math.cos(a+.6)+t,math.cos(a)); p=(-.17+.035*math.sin(a-1.3),y,-.02+.035*math.cos(a-1.3)); return P(ST,dict(wf='abs',wp=p,wd=d,wu=(0,1,0),hR=FIST(p)),AR,st,hip=(0,.872,-.02),**k)
    lft=P(R,G((-.24,1.40,.10),(-.3,-.9,-.35),(-1,-.1,-.4)),AR,hipR=(-30,2,0),spR=(-10,0,0)); n=3; ks=[(0,R),(.26,lft),(.46,wh(.60,1.74))]
    for i in range(1,n*4+1): ph=.60+i*.25; ks.append((.46+.064*sum(1.35-.05*j for j in range(i)),wh(ph)))
    t1=ks[-1][0]; T=t1; C['aim']=K(ks,T,fps=30,sig=.010,ease=0.,live=0); C['aimK']=C['aim']; endp=.60+n
    L=lambda ph,y=1.80,**k:wh(ph,y,**k); u0=wh(endp); u1=P(wh(endp+.22,1.80),spR=(-24,-6,0),hip=(-.01,.866,-.08)); v0=P(R,dict(wf='abs',wp=(-.16,1.76,.38),wd=(.05,.18,1),wu=(0,1,0),hR=A_((-.16,1.755,.375),(-.6,.2,.8),(-.2,.8,.6),(-1,.4,0))),SFX(),hip=(.01,.848,.14),hipR=(10,8,0),spR=(16,10,0),head=(-12,4,0),fL=(.07,0,.30,-2,0),fR=(-.10,.02,-.20,-54,28)); v1=P(v0,dict(wf='abs',wp=(-.02,1.20,.50),wd=(.35,-.75,.55),wu=(0,1,0),hR=('w',(0,0,0),(0,1,0),(.3,-1,-.2),(-1,.1,-.1))),spR=(28,20,0),hip=(.02,.832,.18),hipR=(20,10,0),head=(-20,6,0)); v2=P(R,G((-.16,1.02,.26),(.10,-1,-.10),(-1,-.3,-.5)),HN(.08),hip=(0,.868,.04))
    C['fire']=K([(0,u0),(.12,u1),(.24,v0),(.38,v1),(.58,v1),(.86,v2),(1.05,R)],1.05,fps=28,sig=.012,ease=.2); C['fireK']=C['fire']
    # 装石头：左手从挎袋里摸一颗，放进兜里
    HB=lambda x,y,z,ax=(-.3,.4,1),fd=(-.6,-.7,.3):dict(hL=('c',(x,y,z),ax,fd,(.8,-.6,-.2))); b0=P(R,HB(.15,1.02,.16),head=(22,16,0)); b1=P(R,G((-.13,1.26,.30),(.12,-1,.05),(-1,-.5,-.4)),HB(.02,.86,.34),head=(8,24,0),spR=(-2,10,0)); b2=P(b1,G((-.15,1.32,.30),(.10,-1,.06),(-1,-.5,-.4)),HB(.05,.90,.33)); C['reload']=K([(0,R),(.50,b0),(.90,b0),(1.45,b1),(1.90,b2),(2.35,b1),(2.9,R),(3.1,R)],3.1,fps=14,sig=.06)
    # 近身：绳子对折当鞭子抽，动作沿用剑手的劈砍
    for k in('guard','thrust','thrustH','butt','parry','parryB'): C[k]=old[k]
    k0=P(R,hip=(0,.52,-.05),fL=(.10,0,.24,4,0),fR=(-.13,.028,-.40,-16,62),kuR=-1.5); C['kneel']=K([(0,k0),(2,P(k0,head=(4,6,0))),(4.4,k0)],4.4,True,fps=6,sig=.16,live=.8)
    S0.flinch(C,R); c0=wh(0.,1.80,head=(0,-8,0)) if 0 else None; rg=[(i*.12,P(wh(i*.25,1.84),hipR=(-6,0,0),spR=(0,-5,0),head=(0,-14,0),fL=(.11,0,.08,12,0),fR=(-.12,0,-.06,-20,0),hL=A_((.30,1.62,.20),(.2,.2,1),(.1,1,.1),(.9,-.4,-.3)))) for i in range(9)]; C['cheer']=K(rg,.96,True,fps=22,sig=.012,ease=0.); C['cheer2']=C['cheer']
    M.RDY=R0; return C
def SFX(): return dict(hL=('c',(.24,1.02,.10),(-.2,.2,1),(-.2,-1,.1),(.8,-.3,-.5)))
def hgn():
    """三眼铳：右手攥柄、左手松缰托住铳身，端平了放；放完三响调过来当锤"""
    import ride as RD; seat_,Pt=RD.seat_,RD.Pt; S_=RD.S_; RF=RD.RF; CY=S_((-.27,1.60,.26),(-.10,1,.16),(.3,.0,1),(-1,-.4,-.5)); keep=RD.CARRY; RD.CARRY=CY
    out=RD.cavclips(); RD.CARRY=keep; HNB=out['idle'][0].shape[1]-NB; H_=lambda n:np.asarray(out[n][0])[:,NB:NB+HNB]
    LV=lambda y,z,p,**k:P(S_((-.13,y,z),(.05,p,1),(.2,-1,.0),(-1,-.5,-.4),(0,1,0),**k),hL=('w',(0,.33,.0),(.1,1,0),(.5,-.9,-.1),(.9,-.7,0)))
    u0=LV(1.92,.26,.20,spR=(-10,4,0),hipR=(0,6,0),head=(8,6,0)); u1=LV(1.98,.24,-.02,spR=(-14,6,0),hipR=(0,8,0),head=(12,10,0)); r1=LV(2.02,.16,.16,spR=(-16,1,0),hipR=(0,5,0),head=(8,4,0))
    q0=S_((-.10,1.66,.30),(-.25,.95,.20),(.5,.2,.8),(-1,-.5,-.2),(0,0,1),spR=(-2,8,0),head=(6,24,0)); q0=P(q0,hL=('w',(0,.86,.02),(.3,.2,1),(-.6,-.6,-.3),(.9,-.2,.2))); q1=P(q0,hL=('w',(0,.98,.02),(.3,.2,1),(-.6,-.6,-.3),(.9,-.2,.2)))
    def seq(kf,Hm,T,comp=.6,lift=0.,loop=0,v=0,sig=.35):
        n=len(Hm); A=[]
        for k,m in enumerate(Hm):
            t=k/max(1,n-(0 if loop else 1))*T; q=Pt(kf,t); q=P(q,hip=(q['hip'][0],q['hip'][1]+lift,q['hip'][2])) if lift else q; A.append(seat_(m,q,comp))
        return smooth(np.concatenate([np.array(A),np.asarray(Hm)],1),sig,bool(loop)),int(loop),v,T
    I=H_('idle'); hold=lambda n:np.repeat(I[:1],n,0)
    out['aim']=seq([(0,CY),(.40,u0),(.80,u1),(1.1,u1)],hold(23),1.1); out['fire']=seq([(0,u1),(.06,r1),(.20,r1),(.5,u1),(.75,u1),(1.2,CY)],hold(28),1.2,sig=.2)
    out['reload']=seq([(0,CY),(.7,q0),(1.0,q1),(1.3,q0),(1.6,q1),(2.2,CY),(3.2,CY)],I[:min(len(I),45)],3.2)
    GL=H_('gallop'); T1=out['gallop'][3]; Tg=T1*6; hs_=np.concatenate([GL]*6); e=Tg/3.3; c=lambda a,b,d:[(t*e,q) for t,q in((0,CY),(.55,CY),(1.35,CY),(1.75,a),(2.10,b),(2.52,b),(2.58,d),(2.72,d),(2.95,b),(3.3,CY))]
    out['gshoot']=seq(c(u0,u1,r1),hs_,Tg,.62,.035,1,out['gallop'][2],.3); sd=lambda y,z,p,sp:LV(y,z,p,spR=sp,hipR=(0,6,0),head=(40,6,0))
    out['gshootB']=out['gshoot']; return out
def palm(C):
    """投石索软，手怎么转绳头都在拳心里：武器骨的位置直接取右手掌心"""
    from anim import HAND; H=HAND['R']; h,w=BI['handR'],BI['weapon']; out={}
    for k,v in C.items():
        A=np.array(v[0],float); A[:,w,:3,3]=A[:,h,:3,3]+np.einsum('fij,j->fi',A[:,h,:3,:3],H['pc']-H['w']); out[k]=(A,)+tuple(v[1:])
    return out
if __name__=='__main__':
    from animbake import bake,wrists,clean; import json; import horse as HS
    for n in sys.argv[1:]:
        M.RDY=g0['RDY']; C=clean({'slg':slg,'hgn':hgn}[n]()); np.save(f'/home/user/total-war/assets-src/raw/{n}.npy',C,allow_pickle=True); C=wrists(C,None); C=palm(C) if n=='slg' else C; C={k:(np.asarray(v[0])[:,:NB+(len(HS.HR) if n=='hgn' else 0)],)+tuple(v[1:]) for k,v in C.items()}
        A,m=bake(C,np.concatenate([RJ,HS.HR]) if n=='hgn' else np.asarray(RJ)); assert len(A)<=2048,A.shape; open(f'/home/user/total-war/game-bin/anim-{n}.bin','wb').write(A.tobytes()); json.dump({n:dict(off=0,frames=len(A),bones=A.shape[1],clips=m)},open(f'/home/user/total-war/game/assets/anim-{n}.json','w'),separators=(',',':')); np.save(f'/tmp/r/{n}.npy',{k:np.asarray(v[0]).astype(np.float32) for k,v in C.items()},allow_pickle=True); print(n,A.shape,round(A.nbytes/1e6,2),{k:(c['n'],c['T']) for k,c in m.items() if k in('aim','fire','reload','gshoot')},flush=True)
