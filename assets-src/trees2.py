"""各地的树和灌木：叶丛是画出来的一张张小叶，枝干按树种的长法现长。用法 python3 trees2.py leaves|mesh|imp [组]
出 t2_<组>.b64.json/.json、t2_<组>_leaf.webp、t2_<组>_ic.webp、t2_<组>_in.webp"""
import sys,os,json,math,base64,numpy as np,cv2
OUT='/home/user/total-war/game/assets/tree2/';TMP=os.environ.get('T2TMP','/tmp/r/tree2/');os.makedirs(OUT,exist_ok=True);os.makedirs(TMP,exist_ok=True)
CS=512;S=1280;BK='/tmp/src/ez/package/src/lib/assets/bark/'
# 组 -> 树种：高、叶丛
SETS=dict(a=['fir','pine','poplar','willow','sugi','larch','bamboo','bare'],b=['olive','cypress','palm','thorn','fruit','mulb','maq','thornb'],c=['sage','dry','fern','cact','ichu','agave'])
HT=dict(fir=22,pine=19,poplar=23,willow=12,sugi=25,larch=19,bamboo=9.5,bare=14,olive=6.2,cypress=14,palm=14,thorn=6.6,fruit=5.6,mulb=7.5,maq=1.9,thornb=1.6,sage=.95,dry=1.7,fern=1.0,cact=2.1,ichu=.75,agave=1.35)
WF=dict(willow=1.12,thorn=1.18,olive=1.05,mulb=1.08,fruit=1.02,maq=1.75,thornb=1.75,sage=1.75,dry=1.55,fern=1.6,ichu=1.75,agave=1.45,cact=1.1)# 替身画面比树高宽多少
R=np.random.default_rng
class Ink:
    """一张叶丛卡：从后往前盖叶子，后面的暗"""
    def __init__(s,seed):s.C=np.zeros((S,S,3),np.float32);s.A=np.zeros((S,S),np.float32);s.r=R(seed)
    def poly(s,P,c,sh=3):
        P=np.asarray(P,np.float32);x0,y0=np.floor(P.min(0)-2).astype(int);x1,y1=np.ceil(P.max(0)+3).astype(int);x0,y0=max(0,x0),max(0,y0);x1,y1=min(S,x1),min(S,y1)
        if x1<=x0 or y1<=y0:return
        m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(m,[np.round((P-[x0,y0])*16).astype(np.int32)],255,cv2.LINE_AA,4);a=m.astype(np.float32)/255;q=s.C[y0:y1,x0:x1];q*=1-a[...,None];q+=a[...,None]*np.float32(c)[::-1];s.A[y0:y1,x0:x1]=np.maximum(s.A[y0:y1,x0:x1],a)
    def leaf(s,x,y,ang,L,W,c,k=1.,tip=.55,bend=0.):
        """一片叶：两半明暗不同，带弯"""
        t=np.linspace(0,1,9);w=np.sin(np.pi*t**tip)**.9*W/2;u=np.array([math.cos(ang),math.sin(ang)]);n=np.array([-u[1],u[0]]);cx=np.array([x,y])+t[:,None]*L*u+(t**2)[:,None]*bend*L*n;c=np.float32(c)*k
        s.poly(np.r_[cx,(cx+n*w[:,None])[::-1]],c*1.12);s.poly(np.r_[cx,(cx-n*w[:,None])[::-1]],c*.86)
    def twig(s,P,w0,w1,c):
        P=np.asarray(P,float);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;n=np.c_[-d[:,1],d[:,0]];w=np.linspace(w0,w1,len(P))[:,None]/2;s.poly(np.r_[P+n*w,(P-n*w)[::-1]],c)
    def out(s,edge=14):
        a=s.A.copy();e=np.minimum.reduce([np.arange(S),np.arange(S)[::-1]]);a*=np.clip(np.minimum(e[None],np.where(np.arange(S)[:,None]>S/2,99,e[:,None]))/edge,0,1);o=np.dstack([np.clip(s.C/np.maximum(s.A,1e-3)[...,None]*0+s.C,0,255),a*255]);return cv2.resize(o,(CS,CS),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8)
def path(x,y,a,L,n=10,cur=0.,jit=0.,r=None):
    P=[(x,y)];
    for i in range(n):a+=cur/n+(r.normal(0,jit) if jit else 0);x+=math.cos(a)*L/n;y+=math.sin(a)*L/n;P.append((x,y))
    return np.array(P),a
UP=-math.pi/2
# 颜色是 sRGB 0..255，和旧的叶子一个调子（偏暗的绿）
def spray(k):
    I=Ink(sum(map(ord,k)));r=I.r;J=lambda c,v=.16:np.float32(c)*r.uniform(1-v,1+v)*np.float32([r.uniform(.93,1.07),1,r.uniform(.9,1.06)])
    bark=(70,58,44)
    if k in('fir','larch','sugi'):# 一枝：主轴往上，两侧排小枝，针叶密
        col=dict(fir=(46,66,44),larch=(92,104,50),sugi=(56,78,40))[k];den=dict(fir=1,larch=.8,sugi=1.1)[k]
        for ly in range(3):
            v=.55+.24*ly;main,_=path(S*.5+r.normal(0,12),S*.985,UP+r.normal(0,.05),S*.94,20,r.normal(0,.1));I.twig(main,11,3,np.array(bark)*v)
            for i in range(2,40):
                t=i/40;q=main[min(20,int(t*20))]
                for sd in(-1,1):
                    if r.random()<.10:continue
                    L=S*(.43*(1-t)**.75+.05)*r.uniform(.72,1.06)*(1 if ly else 1.06);an=UP+sd*(1.08-.35*t+r.normal(0,.08));P,_=path(q[0],q[1],an,L,12,-sd*(.35 if k!='sugi' else .7));I.twig(P,4,1.5,np.array(bark)*v)
                    for j in np.arange(.6,12,.34/den):
                        a=P[int(j)];d=P[min(12,int(j)+1)]-P[max(0,int(j)-1)];da=math.atan2(d[1],d[0])
                        for s2 in(-1,1):
                            ln=(23 if k!='sugi' else 17)*r.uniform(.75,1.2);I.leaf(a[0]+r.normal(0,3),a[1]+r.normal(0,3),da+s2*r.uniform(.5,1.0),ln,5.4 if k!='sugi' else 7,J(col)*v*(1.16 if r.random()<.2 else 1))
    elif k=='pine':# 一簇簇长针
        for ly in range(3):
            v=.55+.24*ly
            for b in range(15):
                a0=UP+r.uniform(-1.25,1.25);P,a=path(S*.5,S*.93,a0,S*r.uniform(.25,.72),10,r.normal(0,.3));I.twig(P,8,3,np.array((96,70,48))*v)
                for q in range(3,11,2):
                    c=P[q];
                    for n in range(34):an=a+r.uniform(-2.0,2.0)*(.75 if q<10 else 1.);I.leaf(c[0]+r.normal(0,8),c[1]+r.normal(0,8),an,r.uniform(58,92),4.6,J((62,84,46))*v)
    elif k in('poplar','mulb','fruit'):
        col=dict(poplar=(74,98,40),mulb=(66,96,36),fruit=(72,96,42))[k];sz=dict(poplar=44,mulb=60,fruit=46)[k]
        for ly in range(3):
            v=.52+.26*ly
            for b in range(17):
                an=UP+r.normal(0,.45 if k=='poplar' else .85);P,a=path(S*.5+r.normal(0,30),S*r.uniform(.80,.97),an,S*r.uniform(.4,.78),12,r.normal(0,.3));I.twig(P,7,2,np.array(bark)*v)
                for q in range(2,13):
                    for s2 in(-1,1):
                        if r.random()<.12:continue
                        an=a+s2*r.uniform(.5,1.4);I.leaf(P[q][0],P[q][1],an,sz*r.uniform(.8,1.25),sz*(.74 if k!='fruit' else .52),J(col)*v*(1.2 if r.random()<.12 else 1),tip=.75 if k=='poplar' else .6)
    elif k=='willow':# 垂条：卡片顶是枝，往下挂
        for ly in range(3):
            v=.58+.22*ly
            for b in range(15):
                x=S*r.uniform(.12,.88);P,a=path(x,S*r.uniform(.0,.10),-UP+r.normal(0,.08),S*r.uniform(.55,.93),18,r.normal(0,.12));I.twig(P,4,1.5,np.array((104,98,52))*v)
                for q in np.arange(1,18,.55):
                    p=P[int(q)];
                    for s2 in(-1,1):I.leaf(p[0],p[1]+r.normal(0,8),-UP+s2*r.uniform(.25,.75),r.uniform(46,68),9.5,J((82,97,56))*v,bend=r.normal(0,.12))
    elif k=='bamboo':
        for ly in range(3):
            v=.55+.24*ly
            for b in range(13):
                P,a=path(S*.5+r.normal(0,60),S*r.uniform(.85,.97),UP+r.normal(0,.7),S*r.uniform(.35,.8),10,r.normal(0,.6));I.twig(P,4,1.5,np.array((104,112,56))*v)
                for q in range(3,11):
                    for s2 in(-1,1,0):I.leaf(P[q][0],P[q][1],a+s2*r.uniform(.4,1.0)+r.normal(0,.25)+.35*np.sign(math.cos(a)),r.uniform(82,124),17,J((90,116,50))*v*(1.18 if r.random()<.15 else 1),bend=r.normal(0,.14),tip=.5)
    elif k in('bare','dry'):# 冬天的细枝
        col=(82,72,62) if k=='bare' else (112,92,64)
        def br(x,y,a,L,w,d,v):
            P,e=path(x,y,a,L,8,r.normal(0,.35),.04,r);I.twig(P,w,w*.55,np.array(col)*v)
            if d:
                for q in r.choice(np.arange(2,9),4 if d>1 else 3,replace=False):br(P[q][0],P[q][1],a+r.choice([-1,1])*r.uniform(.35,.95),L*r.uniform(.45,.68),w*.55,d-1,v)
        for ly in range(3):
            for b in range(4 if k=='bare' else 6):br(S*.5+r.normal(0,24),S*.98,UP+r.normal(0,.38),S*r.uniform(.42,.6),11,3,.6+.2*ly)
        if k=='dry':
            for n in range(170):x,y=S*r.uniform(.12,.88),S*r.uniform(.08,.75);I.leaf(x,y,r.uniform(0,6.28),r.uniform(20,34),13,J((132,100,58)))
    elif k in('olive','maq','sage','thornb','thorn'):
        col=dict(olive=(98,106,76),maq=(70,82,44),sage=(122,124,94),thornb=(102,100,60),thorn=(84,94,48))[k];L,W=dict(olive=(46,11),maq=(27,13),sage=(26,9),thornb=(16,8),thorn=(13,6.5))[k];nb,sub=dict(olive=(19,14),maq=(26,16),sage=(26,16),thornb=(24,18),thorn=(24,24))[k];wide=dict(olive=.85,maq=1.0,sage=.75,thornb=1.1,thorn=1.15)[k]
        for ly in range(3):
            v=.55+.25*ly
            for b in range(nb):
                an=UP+r.uniform(-wide,wide);P,a=path(S*.5+r.normal(0,40),S*r.uniform(.82,.98),an,S*r.uniform(.35,.80),14,r.normal(0,.5),.03,r);I.twig(P,6,1.8,np.array((98,84,64) if k!='olive' else bark)*v)
                for q in np.linspace(3,14,sub):
                    p=P[int(q)]
                    for s2 in(-1,1):
                        if k=='thorn':# 羽状小叶
                            Pq,a2=path(p[0],p[1],a+s2*r.uniform(.6,1.2),r.uniform(46,78),6)
                            for e in range(1,7):
                                for s3 in(-1,1):I.leaf(Pq[e][0],Pq[e][1],a2+s3*1.1,L*1.3,W,J(col)*v)
                        else:I.leaf(p[0]+r.normal(0,6),p[1]+r.normal(0,6),a+s2*r.uniform(.4,1.2),L*r.uniform(.8,1.25),W,J(col)*v*(1.25 if k=='olive' and r.random()<.3 else 1))
    elif k=='cypress':
        for ly in range(3):
            v=.55+.22*ly
            for b in range(26):
                P,a=path(S*.5+r.normal(0,130),S*r.uniform(.45,1.0),UP+r.normal(0,.22),S*r.uniform(.3,.55),12,r.normal(0,.2))
                for q in np.arange(0,12,.4):
                    p=P[int(q)];
                    for s2 in(-1,1):I.leaf(p[0]+r.normal(0,5),p[1],UP+s2*r.uniform(.2,.6)+r.normal(0,.1),r.uniform(26,42),12,J((48,66,38))*v)
    elif k=='palm':# 整片羽叶：根在下
        main,_=path(S*.5,S*.99,UP,S*.96,30);
        for t in np.linspace(.10,.99,86):
            p=main[int(t*30)]
            for sd in(-1,1):
                L=S*.46*math.sin(math.pi*min(1,(t*.86+.12)))**.7*r.uniform(.88,1.05);I.leaf(p[0],p[1],UP+sd*(1.12-.55*t+r.normal(0,.06)),L,19,J((92,104,58),.12)*(1.1 if sd>0 else .86),bend=sd*r.uniform(.02,.10),tip=.42)
        I.twig(main,16,5,(136,124,74))
    elif k=='fern':
        for ly in range(3):
            v=.55+.24*ly
            for b in range(7):
                P,a=path(S*.5+r.normal(0,30),S*.97,UP+r.uniform(-1.05,1.05),S*r.uniform(.6,.9),20,r.uniform(-.7,.7));
                for q in range(2,21):
                    d=P[min(20,q)]-P[q-1];da=math.atan2(d[1],d[0]);Lq=150*(1-q/21)**.8+16
                    for sd in(-1,1):I.leaf(P[q][0],P[q][1],da+sd*1.15,Lq*r.uniform(.85,1.1),Lq*.24+6,J((74,100,40))*v,tip=.45)
                I.twig(P,5,2,np.array((110,104,58))*v)
    elif k in('ichu','agave','cact'):
        if k=='ichu':
            for n in range(560):
                u=n/560;a=UP+r.normal(0,.44);P,_=path(S*.5+r.normal(0,110),S*.985,a,S*r.uniform(.45,.93),12,(a-UP)*r.uniform(.4,1.5));I.twig(P,8,1.5,J((172,148,84),.2)*(.5+.55*u))
        elif k=='agave':# 单片肉叶
            t=np.linspace(0,1,24);w=np.interp(t,[0,.25,.6,1],[.30,.36,.27,.0])*S/2;P=np.c_[S*.5+0*t,S*(.99-t*.97)]
            for i in range(14):q=i/14;I.poly(np.r_[P+np.c_[w*(1-q),0*w],(P-np.c_[w*(1-q),0*w])[::-1]],np.array((96,118,104))*(.66+.5*q)*r.uniform(.97,1.03))
            for i in range(3,23):
                for sd in(-1,1):I.leaf(P[i][0]+sd*w[i]*.98,P[i][1],UP+sd*1.2,17,9,(88,66,44))
        else:# 仙人掌掌片：椭圆带刺点
            t=np.linspace(0,2*np.pi,60)
            for i in range(16):q=1-i/16;I.poly(np.c_[S*.5+np.cos(t)*S*.40*q-14*(1-q)*5,S*.52+np.sin(t)*S*.47*q],np.array((86,112,62))*(.62+.55*(1-q)))
            for n in range(120):x,y=r.uniform(-1,1,2);\
                (x*x+y*y<.86) and I.leaf(S*.5+x*S*.38,S*.52+y*S*.45,r.uniform(0,6.28),15,5,(196,184,132))
    return I.out(14 if k!='willow' else 2)
# ---------- 长树 ----------
class Tree:
    def __init__(s,seed):s.V=[];s.N=[];s.U=[];s.C=[];s.F=[];s.Q=[];s.r=R(seed)
    def tube(s,P,r0,r1,n=6,c=.7):
        P=np.asarray(P,float);m=len(P);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;o=len(s.V);a0=np.array([1,0,0]) if abs(d[0][0])<.8 else np.array([0,0,1.]);ln=0
        for i in range(m):
            x=np.cross(d[i],a0);x/=np.linalg.norm(x)+1e-9;y=np.cross(d[i],x);w=r0+(r1-r0)*(i/(m-1));ln+=np.linalg.norm(P[i]-P[i-1]) if i else 0
            for k in range(n+1):t=k/n*2*np.pi;v=x*math.cos(t)+y*math.sin(t);s.V.append(P[i]+v*w);s.N.append(v);s.U.append((k/n*max(.5,round(w*6)*.5)/6,ln/5));s.C.append(c)
        for i in range(m-1):
            for k in range(n):a=o+i*(n+1)+k;b=a+n+1;s.F+=[(a,b,a+1),(a+1,b,b+1)]
    def card(s,b,up,side,w,h,uv=None,n=None,bend=0.):
        """一张叶丛：b 底边中点"""
        b,up,side=(np.asarray(q,float) for q in(b,up,side));s.Q.append((np.array([b-side*w/2+up*h,b-side*w/2,b+side*w/2,b+side*w/2+up*h]),n))
def un(v):v=np.asarray(v,float);return v/(np.linalg.norm(v)+1e-9)
def rnd3(r):return un(r.normal(0,1,3))
def grow(k):
    H=HT[k];T=Tree(sum(map(ord,k))+7);r=T.r;Y=np.array([0,1.,0])
    def clump(c,rad,n,size,sq=.8,up=.5):# 一团叶子：卡片朝外散
        for i in range(n):
            o=rnd3(r);o[1]=o[1]*.9+.15;o=un(o);p=np.asarray(c)+o*[rad,rad*sq,rad]*r.uniform(.45,1.)**.6;u=un(o+Y*up+rnd3(r)*.5);sd=un(np.cross(u,rnd3(r)));h=size*r.uniform(.8,1.25);T.card(p-u*h*.55,u,sd,h,h)
    if k in('fir','sugi','larch'):
        T.tube([(math.sin(i*1.3)*.05,H*.97*i/8,math.cos(i)*.05) for i in range(9)],H*.017,H*.002,7);b0=dict(fir=.07,sugi=.30,larch=.16)[k];sp=dict(fir=.185,sugi=.125,larch=.17)[k];lv=dict(fir=27,sugi=27,larch=22)[k]
        for i in range(lv):
            t=b0+(1-b0)*(i+r.uniform(-.2,.2))/lv;t=min(t,.985);n=6;ph=r.uniform(0,6.28);L=H*sp*((1-t)/(1-b0))**(.85 if k!='sugi' else .55)+.35
            for j in range(n):
                a=ph+j/n*6.283+r.normal(0,.12);d=np.array([math.cos(a),0,math.sin(a)]);dr=dict(fir=-.30+.55*t,sugi=.10+.3*t,larch=-.05+.2*t)[k]+r.normal(0,.07);u=un(d+Y*dr);b=np.array([0,H*t,0]);l=L*r.uniform(.8,1.1);sd=un(np.cross(u,Y));
                if t<.75:T.tube([b,b+u*l*.7],.035,.012,3,.5)
                tl=r.normal(0,.35);sd=un(sd*math.cos(tl)+np.cross(sd,u)*math.sin(tl));T.card(b+u*l*.02,u,sd,l*.92,l*1.08)
                if l>.8:# 立着、垂着的两片，侧看也有厚度
                    v=un(np.cross(sd,u));v=v*np.sign(v[1] or 1);T.card(b+u*l*.20,un(u+v*.42),un(sd+v*.5),l*.70,l*.74)
                    if k!='larch':T.card(b+u*l*.28,un(u-v*.50),un(sd-v*.4),l*.70,l*.66)
        T.card((0,H*.90,0),Y,(1,0,0),.9,H*.105);T.card((0,H*.90,0),Y,(0,0,1),.9,H*.105)
    elif k=='pine':
        T.tube([(math.sin(i*.9)*.16*i/4,H*.9*i/8,math.cos(i*1.1)*.13*i/4) for i in range(9)],H*.017,H*.005,7)
        for i in range(17):
            t=.46+.5*(i/17)+r.normal(0,.015);a=i*2.4+r.normal(0,.3);L=H*(.20*(1-(t-.46)/.62)**.7+.03)*r.uniform(.75,1.15);d=un([math.cos(a),r.uniform(.05,.55),math.sin(a)]);b=np.array([0,H*t*.96,0]);P=[b,b+d*L*.5+Y*.05*L,b+d*L];T.tube(P,.07,.02,4,.6);clump(P[2],1.05+.2*L*.5,11,1.75,.55,.7)
            if L>2.2:clump((P[1]+P[2])/2+rnd3(r)*.5,.8,6,1.5,.5,.7)
        clump((0,H*.94,0),1.3,16,1.8,.7,.8)
    elif k=='poplar':
        T.tube([(0,H*.96*i/8,0) for i in range(9)],H*.014,H*.002,7)
        for i in range(210):
            t=.10+.88*(i/210);w=H*.075*math.sin(math.pi*min(1,(t-.05)/.98)**.62)**.8+.25;a=i*2.4;q=r.uniform(.35,1.)**.6*w;p=np.array([math.cos(a)*q,H*t,math.sin(a)*q]);u=un(Y+np.array([math.cos(a),0,math.sin(a)])*r.uniform(.15,.5));sd=un(np.cross(u,rnd3(r)));h=r.uniform(1.7,2.5);T.card(p-u*h*.55,u,sd,h*.85,h)
            if i%5==0:T.tube([(0,H*t*.86,0),p],.04,.012,3,.5)
    elif k=='willow':
        T.tube([(0,0,0),(.1,H*.16,.05),(.05,H*.30,0)],H*.040,H*.032,8)
        for j in range(13):# 十来根大枝，长短高低不一，各自垂一蓬
            a=j*2.4+r.normal(0,.25);d=np.array([math.cos(a),0,math.sin(a)]);L=H*r.uniform(.13,.38);tp=H*r.uniform(.70,.97)-L*.35;P=[Y*H*.28,d*L*.30+Y*H*r.uniform(.44,.52),d*L*.72+Y*tp,d*L+Y*(tp-H*.05)];T.tube(P,.15,.03,5,.6);P=np.array(P)
            for i in range(17):
                f=r.uniform(.25,1.)**.7*2+1;q0=P[int(min(2,f))]+(P[int(min(2,f))+1]-P[int(min(2,f))])*(f-int(min(2,f)));q=q0+rnd3(r)*[H*.085,H*.045,H*.085];h=min(q[1]-H*.10,H*r.uniform(.17,.30)*(1+.55*(r.random()<.3))*(.75+.6*L/(H*.38)));o=un(np.array([q[0],0,q[2]])+1e-6);T.card(q-(Y*.985-o*.12)*h,un(Y-o*.12),un(np.cross(Y,rnd3(r))),h*.52,h)
        for i in range(46):o=rnd3(r);o[1]=abs(o[1])*.8;q=o*[H*.24,H*.17,H*.24]*r.uniform(.6,1.1)+Y*H*.74;h=H*r.uniform(.13,.21);u=un(-Y*.6+np.array([o[0],0,o[2]])*.9);T.card(q-u*h*.2,-u,un(np.cross(u,rnd3(r))),h*.8,h)
    elif k=='bamboo':
        for j in range(9):
            a=j*2.4;q=np.array([math.cos(a),0,math.sin(a)])*(.18+.10*j);ln=q*.9+rnd3(r)*[.5,0,.5];h=H*r.uniform(.78,1.);P=[q+ln*(t**2.2)*1.1+Y*h*t*(1-.10*t**3) for t in np.linspace(0,1,7)];T.tube(P,.045,.012,5,1.25)
            for i in range(19):t=r.uniform(.32,1.);p=np.array([np.interp(t,np.linspace(0,1,7),[x[c] for x in P]) for c in range(3)]);u=un(rnd3(r)+Y*.5+ln*.4);T.card(p-u*.12,u,un(np.cross(u,rnd3(r))),1.15,1.35*r.uniform(.8,1.2))
    elif k=='bare':
        def br(p,d,L,w,dp):
            P=[p];q=p.copy();e=d.copy()
            for i in range(4):e=un(e+rnd3(r)*.16+Y*.07);q=q+e*L/4;P.append(q.copy())
            T.tube(P,w,w*.62,6 if dp>2 else 4 if dp>1 else 3,.75)
            if dp==0:return
            for j in range(3 if dp>1 else 3):f=un(e+rnd3(r)*.85+Y*.12);br(P[r.integers(2,5)],f,L*r.uniform(.58,.80),w*.58,dp-1)
            if dp<=2:
                for j in range(3 if dp==2 else 4):u=un(e+rnd3(r)*.7+Y*.25);h=1.9*r.uniform(.8,1.2);T.card(P[-1]-u*.15,u,un(np.cross(u,rnd3(r))),h,h)
        T.tube([(0,0,0),(.05,H*.14,0),(0,H*.27,.04)],H*.022,H*.018,8);[br(np.array([0,H*.26,0.]),un([math.cos(a),1.25+r.normal(0,.2),math.sin(a)]),H*.27,H*.0125,3) for a in(0.3,2.2,4.4)]
    elif k in('olive','fruit','mulb'):
        T.tube([(0,0,0),(.12,H*.12,.05),(-.05,H*.24,.1)],H*(.045 if k=='olive' else .022),H*(.034 if k=='olive' else .017),8);n=6
        for j in range(n):
            a=j/n*6.283+r.normal(0,.25);d=np.array([math.cos(a),0,math.sin(a)]);e=d*H*(.27+.06*r.random())+Y*H*r.uniform(.52,.72);T.tube([(0,H*.22,0),d*H*.12+Y*H*.40,e],.09 if k=='olive' else .06,.02,5,.6);clump(e,H*.17,17,H*.24,.8,.6)
        clump((0,H*.76,0),H*.20,26,H*.25,.75,.7)
    elif k=='cypress':
        T.tube([(0,0,0),(0,H*.5,0)],.16,.05,6)
        for i in range(210):
            t=.035+.93*(i/210);w=H*.062*(min(1,t/.16)**.6)*(1-max(0,(t-.35)/.68)**1.7)+.10;a=i*2.4;q=w*r.uniform(.55,1.);p=np.array([math.cos(a)*q,H*t,math.sin(a)*q]);u=un(Y+np.array([math.cos(a),0,math.sin(a)])*r.uniform(.05,.28));o=np.array([math.cos(a),0,math.sin(a)]);sd=un(np.cross(u,o)+rnd3(r)*.35);h=r.uniform(1.2,1.75);T.card(p-u*h*.5,u,sd,h*.75,h)
    elif k=='palm':
        P=[(math.sin(t*1.4)*.5,H*.80*t,math.sin(t*2)*.15) for t in np.linspace(0,1,9)];T.tube(P,.24,.17,8,.8);top=np.array(P[-1])
        for i in range(34):
            a=i*2.4;el=1.25-1.9*(i/34)+r.normal(0,.08);L=H*.27*r.uniform(.9,1.08);d=np.array([math.cos(a),0,math.sin(a)]);p=top.copy();u=un(d*math.cos(el)+Y*math.sin(el));sd=un(np.cross(u,Y));m=5
            for j in range(m):v=un(u-Y*.27*(j+.4)/m*2.1);q=p+v*L/m;T.Q.append((np.array([p-sd*L*.15,p-sd*L*.15,p+sd*L*.15,p+sd*L*.15]),None,(j/m,(j+1)/m),p,q,sd*L*.17));p=q;u=v
    elif k=='thorn':
        T.tube([(0,0,0),(.08,H*.18,.04),(.02,H*.30,0)],.15,.12,7)
        for j in range(6):
            a=j/6*6.283+r.normal(0,.2);d=np.array([math.cos(a),0,math.sin(a)]);e=d*H*r.uniform(.30,.50)+Y*H*r.uniform(.70,.84);T.tube([(0,H*.28,0),d*H*.12+Y*H*.50,e],.075,.02,5,.6)
            for q in range(17):p=e+rnd3(r)*[H*.17,H*.035,H*.17];u=un(rnd3(r)*[1,.25,1]+Y*.45);T.card(p-u*.5,u,un(np.cross(u,Y)+rnd3(r)*.25),H*.21,H*.21)
        for q in range(22):p=rnd3(r)*[H*.25,H*.03,H*.25]+Y*H*.86;u=un(rnd3(r)*[1,.2,1]+Y*.4);T.card(p-u*.5,u,un(np.cross(u,Y)+rnd3(r)*.25),H*.22,H*.22)
    elif k in('maq','thornb','sage','dry'):
        for j in range(5):a=j*1.257;T.tube([(0,-.05,0),(math.cos(a)*H*.3,H*.5,math.sin(a)*H*.3)],.009+.004*H,.004,3,.8)
        n=dict(maq=46,thornb=36,sage=30,dry=26)[k];w=dict(maq=.62,thornb=.75,sage=.55,dry=.45)[k]
        for i in range(n):a=i*2.4;q=math.sqrt((i+.5)/n)*H*w;p=np.array([math.cos(a)*q,H*(.10+.52*(1-(q/(H*w))**2)*r.uniform(.2,1.)),math.sin(a)*q]);u=un(Y*.9+np.array([math.cos(a),0,math.sin(a)])*q/H*1.3+rnd3(r)*.35);h=H*(.46 if k!='dry' else .62)*r.uniform(.8,1.2);T.card(p-u*h*.25,u,un(np.cross(u,rnd3(r))),h,h)
    elif k in('fern','ichu'):
        for i in range(9 if k=='fern' else 7):a=i*.75+r.normal(0,.1);d=np.array([math.cos(a),0,math.sin(a)]);u=un(Y+np.cross(Y,d)*r.uniform(-.35,.35));T.card(-u*.03+d*0+rnd3(r)*[.12,0,.12],u,d,H*1.5,H*1.02)
    elif k=='cact':
        def pad(b,u,s,d):
            v=un(rnd3(r)*[1,.1,1]);sd=un(np.cross(u,v));nrm=un(np.cross(sd,u))
            for q in(-1,1):T.card(b+nrm*.035*q*s,u,sd,s*.80,s,n=nrm*q)
            if d:
                for j in range(2+(r.random()<.5)):w=un(u+rnd3(r)*[.9,.1,.9]*1.+Y*.35);pad(b+u*s*r.uniform(.72,.95)+sd*s*r.uniform(-.25,.25),w,s*r.uniform(.72,.92),d-1)
        [pad(np.array([math.cos(a)*.25,-.06,math.sin(a)*.25]),un([math.cos(a)*.35,1,math.sin(a)*.35]),.60,2) for a in(0,2.1,4.2)]
    elif k=='agave':
        for i in range(30):
            a=i*2.4;el=.25+1.15*(i/30);d=np.array([math.cos(a),0,math.sin(a)]);u=un(d*math.cos(el)+Y*math.sin(el));sd=un(np.cross(u,Y));L=H*r.uniform(.85,1.05);nr=un(np.cross(sd,u));p=d*.08;T.card(p,u,sd,L*.42,L,n=nr if nr[1]>0 else -nr)
    return T
def mesh(k):
    T=grow(k);H=HT[k];Q=T.Q;P=[];Nn=[];U=[];uv=np.array([[0,0],[0,1],[1,1],[1,0]],float)
    pts=np.array([q[0].mean(0) if len(q)<4 else (q[3]+q[4])/2 for q in Q]);cc=np.array([pts[:,0].mean(),np.percentile(pts[:,1],45),pts[:,2].mean()]);sc=np.maximum(np.percentile(np.abs(pts-cc),90,axis=0),.12*H);col=[]
    for q in Q:
        if len(q)>3:# 椰枣叶一节
            _,_,(a,b),p0,p1,sd=q;V=np.array([p1-sd,p0-sd,p0+sd,p1+sd]);u=np.array([[0,1-b],[0,1-a],[1,1-a],[1,1-b]])
        else:V=q[0];u=uv
        o=(V-cc)/sc;l=np.linalg.norm(o,axis=1);dep=np.clip(l,0,1.2);ao=np.clip(.34+.50*dep**1.5+.14*o[:,1],.24,1.);n=q[1] if len(q)>1 and q[1] is not None else None
        nn=np.tile(n,(4,1)) if n is not None else o/np.maximum(l,1e-6)[:,None]*.8+[0,.35,0];nn=nn/np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6);P.append(V);Nn.append(nn);U.append(u);col.append(ao*T.r.uniform(.90,1.10))
    P=np.concatenate(P);Nn=np.concatenate(Nn);U=np.concatenate(U);C=np.concatenate(col);F=np.concatenate([np.array([[0,1,2],[0,2,3]])+4*i for i in range(len(Q))])
    return dict(wood=(np.array(T.V),np.array(T.N),np.array(T.U)/8*8,np.array(T.C),np.array(T.F)),leaf=(P,Nn,U,C,F))
BKF=lambda k:BK+{'pine':'pine','larch':'pine','fir':'pine','sugi':'pine','poplar':'birch','willow':'willow','olive':'oak'}.get(k,'oak')+'_color_1k.jpg'
def leaves(g):
    from scipy.ndimage import distance_transform_edt;L=[]
    for k in SETS[g]:
        im=spray(k);cv2.imwrite(TMP+k+'.png',im);_,(iy,ix)=distance_transform_edt(im[...,3]<128,return_indices=True);L.append(np.dstack([im[...,:3][iy,ix],im[...,3]]))
    cv2.imwrite(OUT+f't2_{g}_leaf.webp',np.hstack(L),[cv2.IMWRITE_WEBP_QUALITY,90]);a=np.hstack(L);bg=np.full(a[...,:3].shape,150.);w=a[...,3:]/255.;cv2.imwrite(TMP+f'leaf_{g}.jpg',bg*(1-w)+a[...,:3]*w)
def pack(g):
    blob=b'';meta={}
    for i,k in enumerate(SETS[g]):
        M=mesh(k);e={}
        for nm,(V,N,U,C,F) in M.items():
            if not len(F):V,N,U,C,F=np.zeros((3,3)),np.tile([0,1.,0],(3,1)),np.zeros((3,2)),np.ones(3),np.array([[0,1,2]])
            U=np.clip(U-(np.floor(U.min(0)) if nm=='wood' else 0),0,None);U=U/8 if nm=='wood' else U;c=np.clip(C*(.62+.38*np.clip(V[:,1]/HT[k]*1.6,0,1) if nm=='wood' else 1.),0,1)
            d=dict(V=V.astype(np.float32).ravel(),N=(np.c_[N,0*N[:,:1]]*127).astype(np.int8).ravel(),U=(np.clip(U,0,1)*65535).astype(np.uint16).ravel(),C=(np.c_[c,c,c,0*c+1]*255).astype(np.uint8).ravel(),I=F.astype(np.uint16).ravel());assert len(V)<65536
            e[nm]=dict(tris=len(F),verts=len(V))
            for kk in'VNUCI':blob+=b'\0'*((-len(blob))%4);e[nm][kk]=[len(blob),int(d[kk].size)];blob+=d[kk].tobytes()
        e.update(h=HT[k],ih=HT[k]*WF.get(k,1),lx=i);meta[k]=e;print(k,e['wood']['tris'],e['leaf']['tris'])
    json.dump([base64.b64encode(blob).decode()],open(OUT+f't2_{g}.b64.json','w'));json.dump(meta,open(OUT+f't2_{g}.json','w'),separators=(',',':'))
def imp(g):
    import bpy;from scipy.ndimage import distance_transform_edt
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False;s.render.film_transparent=True;s.view_settings.view_transform='Raw';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.resolution_x=s.render.resolution_y=512;s.cycles.transparent_max_bounces=32;s.cycles.max_bounces=0
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';co=bpy.data.objects.new('c',cam);s.collection.objects.link(co);s.camera=co
    def ob(V,F,uv,cols,img,alpha,emit):
        m=bpy.data.meshes.new('m');m.from_pydata(np.c_[V[:,0],-V[:,2],V[:,1]].tolist(),[],F.tolist());l=m.uv_layers.new();l.data.foreach_set('uv',np.c_[uv[:,0],1-uv[:,1]][F.ravel()].astype(np.float32).ravel());a=m.color_attributes.new('C','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[cols,np.ones(len(V))].astype(np.float32).ravel());M=bpy.data.materials.new('m');M.use_nodes=True;nt=M.node_tree;nt.nodes.clear();out=nt.nodes.new('ShaderNodeOutputMaterial');E=nt.nodes.new('ShaderNodeEmission');vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='C';t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img,check_existing=True);t.image.colorspace_settings.name='Non-Color'
        if emit=='c':mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;nt.links.new(t.outputs[0],mx.inputs[6]);nt.links.new(vc.outputs[0],mx.inputs[7]);nt.links.new(mx.outputs[2],E.inputs[0])
        else:nt.links.new(vc.outputs[0],E.inputs[0])
        if alpha:tr=nt.nodes.new('ShaderNodeBsdfTransparent');ms=nt.nodes.new('ShaderNodeMixShader');gt=nt.nodes.new('ShaderNodeMath');gt.operation='GREATER_THAN';gt.inputs[1].default_value=.42;nt.links.new(t.outputs[1],gt.inputs[0]);nt.links.new(gt.outputs[0],ms.inputs[0]);nt.links.new(tr.outputs[0],ms.inputs[1]);nt.links.new(E.outputs[0],ms.inputs[2]);nt.links.new(ms.outputs[0],out.inputs[0])
        else:nt.links.new(E.outputs[0],out.inputs[0])
        m.materials.append(M);o=bpy.data.objects.new('m',m);s.collection.objects.link(o);return o
    CI=[];NI=[]
    for k in SETS[g]:
        M=mesh(k);H=HT[k];H*=WF.get(k,1);cam.ortho_scale=H*1.10;co.location=(0,-60,H*.5);co.rotation_euler=(math.pi/2,0,0);r2=[]
        for md in'cn':
            O=[]
            for nm in('wood','leaf'):
                V,N,U,C,F=M[nm]
                if not len(F):continue
                c=np.repeat(C[:,None],3,1)*(.6 if nm=='wood' else 1.) if md=='c' else N*[1,1,1]*.5+.5;O.append(ob(V,F,U,np.clip(c,0,1.2),BKF(k) if nm=='wood' else TMP+k+'.png',nm=='leaf',md))
            s.render.filepath=TMP+f'imp_{g}.png';bpy.ops.render.render(write_still=True);r2.append(cv2.imread(TMP+f'imp_{g}.png',-1));[bpy.data.objects.remove(o) for o in O]
        c,nr=r2;al=c[...,3];_,(iy,ix)=distance_transform_edt(al<200,return_indices=True);CI.append(np.dstack([c[...,:3][iy,ix],al]));NI.append(nr[...,:3][iy,ix])
    cv2.imwrite(OUT+f't2_{g}_ic.webp',np.hstack(CI),[cv2.IMWRITE_WEBP_QUALITY,90]);cv2.imwrite(OUT+f't2_{g}_in.webp',np.hstack(NI),[cv2.IMWRITE_WEBP_QUALITY,90]);a=np.hstack(CI);bg=np.full(a[...,:3].shape,170.);w=a[...,3:]/255.;cv2.imwrite(TMP+f'imp_{g}.jpg',bg*(1-w)+a[...,:3]*w)
if __name__=='__main__':
    m,g=sys.argv[1],sys.argv[2]
    if 'l' in m:leaves(g)
    if 'm' in m:pack(g)
    if 'i' in m:imp(g)
