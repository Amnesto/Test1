"""第五批部件：古典时代（前 5 世纪—公元 2 世纪）的头盔、盾牌、甲衣与兵器。上色在 eracfg5.py"""
from era2 import *
import era2 as E2_
from man import normals,bound
HAT6={'corinth','chalc','phryg','pilosh','pilosf','boeo','monte','gallic','lamh','qinb','heguan','zeh','wubian','suebi','limeh','cone5','tiara5','bareh','ibcap','pibian'}
CK=(0,.92,.3,.08)
def cheeks(a0=.62,a1=1.50,lo=.135,top=-.018,r=.103,fw=.10,tip=.45,cut=0.):
    """两片护颊：a0/a1 前后缘离正前方的角，lo 下端"""
    P=[]
    for sx in(1,-1):
        def fn(u,v):
            w=1-(1-tip)*v**1.6; m=(a0+a1)/2-fw*v; a=m+(a1-a0)*(u-.5)*w-cut*math.sin(v*math.pi)*(1-u)*-.0; a+=cut*(1-u)*math.sin(min(1,v*1.25)*math.pi); q=r-.016*v**1.5+.004*math.sin(v*math.pi); return (sx*math.sin(a)*q*.94,top-(lo+top*-1*0-0)*v,math.cos(a)*q*1.10-.004)
        P+=sheet('cheek',fn,6,7,'hat',CK,hd_,flip=sx<0,T=pl,two=.004)
    return joinp(P)
def nape(hw=1.25,top=-.030,lo=-.085,fl=.05,name='tail2'): return tail3(hw,top,lo,r=.102,fl=fl,n=14,sz=1.10)
def comb(h=.055,w=.013,y0=.085,front=.115,back=-.19,name='crest',n=9,tail=0.,s=SC_):
    """纵向马鬃冠：从额顶贴着盔脊弯到后颈"""
    pts=[];rad=[]
    for i in range(n):
        t=i/(n-1); a=math.radians(38+t*(150+40*tail)); R=.112+.0*t; pts.append((0,math.sin(a)*R*1.02+h*.45+.0,math.cos(a)*R*1.22-.012)); k=math.sin(min(1,t*3.5)*math.pi/2)*(1-.35*max(0,t-.75)*4*(1-tail)); rad.append((w,max(.006,h*.62*k)))
    pts=[(p[0],p[1]-(.10*tail*max(0,i/(n-1)-.7)/.3),p[2]) for i,p in enumerate(pts)]; return plume(pts,rad,name,s,8)
def comb_t(h=.075,w=.014,name='crest'):
    """横冠：百夫长的那种，左右展开的扇面"""
    pts=[];rad=[]
    for i in range(11):
        t=i/10; a=math.radians(12+t*156); pts.append((math.cos(a)*.115,math.sin(a)*.115+h*.40+.004,.0)); k=.55+.45*math.sin(t*math.pi); rad.append((w,h*.60*k))
    return plume(pts,rad,name,SC_,8)
def tailp(h=.06,dn=.16,name='crest'):
    """盔顶小管里垂到脑后的马尾"""
    return plume([(0,.098,-.0),(0,.098+h,-.004),(0,.098+h*1.05,-.035),(0,.085,-.085),(0,.02,-.135),(0,.098-dn-.02,-.150)],[.005,.009,.016,.022,.022,.006],name,SC_,7)
def feathers3():
    P=[]
    for i,x in enumerate((-.016,0,.016)): P+=plume([(x,.105,-.0),(x*1.6,.20,-.004),(x*2.1,.34,-.012),(x*2.3,.42,-.022)],[(.003,.003),(.014,.004),(.017,.004),(.004,.002)],'crest',SC_,6)
    return P
def hair5(l=.0):
    """露出来的头发：和 bare 同一顶，后颈略短"""
    return open5(dome('hair5',E2_.fine([(.080,-.112),(.100,-.06),(.104,-.01),(.101,.04),(.084,.078),(.05,.098),(0,.102)]),30))
def open5(P,hw=.069,top=1.626,gap=.0085):
    """头发贴着头皮，脸前按发际线整齐裁开"""
    return E2_.inner(E2_.faceop(E2_.snug(P,gap),hw,top,None,2.3),-.04)
def hat6(k,c):
    P=[]; cr=c.get('crest')
    if k=='corinth': # 科林斯盔：整块铜打出来，只留眼缝和口缝
        P+=dome('hat',[(.092,-.150),(.090,-.120),(.096,-.075),(.103,-.030),(.106,.005),(.103,.048),(.087,.085),(.052,.106),(0,.112)],28,.93,1.13); V=P[0].V; y=V[:,1]-HC[1]; z=V[:,2]-HC[2]; b=z<-.03; V[b,2]-=.55*np.clip(-.085-y[b],0,.1); f=z>.02; V[f,2]+=.10*np.clip(-.02-y[f],0,.16); V[f,1]-=.22*np.clip(z[f]-.04,0,.1)*(y[f]<-.11); P[0].V=V
    elif k in('chalc','phryg','monte','gallic'):
        pr={'chalc':[(.096,-.034),(.1025,-.032),(.104,.0),(.102,.046),(.087,.084),(.052,.105),(0,.111)],'phryg':[(.096,-.034),(.1025,-.032),(.104,.0),(.101,.048),(.088,.092),(.062,.128),(.030,.150),(0,.156)],'monte':[(.095,-.030),(.103,-.030),(.104,-.010),(.100,.042),(.083,.082),(.048,.107),(.013,.116),(.010,.121),(.014,.128),(.010,.137),(0,.139)],'gallic':[(.095,-.030),(.103,-.030),(.105,.0),(.103,.040),(.088,.076),(.052,.098),(0,.104)]}[k]; P+=dome('hat',pr,24,.92,1.13)
        if k=='phryg': V=P[0].V; t=np.clip((V[:,1]-HC[1]-.055)/.10,0,1); V[:,2]+=.075*t**1.6; V[:,1]-=.020*t**3; P[0].V=V
        if k=='chalc': P+=nape(1.2,-.030,-.105,.026)+cheeks(.60,1.42,.120,cut=.16); P+=plume([(0,.020,.112),(0,-.020,.121),(0,-.048,.122)],[(.007,.004),(.006,.005),(.007,.004)],'nasal',S_,6)
        if k=='phryg': P+=nape(1.2,-.030,-.095,.030)+cheeks(.56,1.45,.140,tip=.55)+visor(1.9,.100,.018,-.022,.006)
        if k=='monte': P+=tail3(1.10,-.026,-.044,r=.100,fl=.048,n=12)+cheeks(.58,1.40,.130,cut=.12)
        if k=='gallic': P+=tail3(1.30,-.040,-.078,r=.100,fl=.066,n=14)+cheeks(.50,1.46,.142,cut=.13,tip=.62); t=np.linspace(-1.15,1.15,13); V,F=tubeg([(math.sin(a)*.110*.93,.006,math.cos(a)*.110*1.13) for a in t],[(.004,.013)]*13,6); P.append(Part('nasal',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=S_),hd_(V),'hat'))
    elif k=='pilosh': P+=dome('hat',[(.100,-.026),(.108,-.034),(.110,-.022),(.103,.012),(.090,.060),(.066,.110),(.034,.150),(0,.166)],24,.92,1.12)
    elif k=='pilosf': P+=hair5()+dome('hat',[(.102,.006),(.108,.0),(.109,.012),(.100,.048),(.076,.088),(.040,.112),(0,.120)],22,.92,1.10)
    elif k=='boeo': P+=dome('hat',[(.097,-.020),(.103,-.020),(.104,.0),(.101,.045),(.088,.084),(.056,.110),(0,.120)],24,.92,1.12); P+=sheet('brim',lambda u,v:(lambda a:(lambda q,d:(math.sin(a)*q*.95,-.018-.020*v**1.3-d*v,math.cos(a)*q*1.10))(.102+(.030+.020*max(0,-math.cos(a))+.006*max(0,math.cos(a)))*v,.034*math.exp(-((abs(a)-1.05)/.38)**2)-.010*math.exp(-((abs(a)-1.62)/.22)**2)+.026*max(0,-math.cos(a))**2-.004*max(0,math.cos(a))))(u*2*math.pi-math.pi),40,4,'hat',BR,hd_,T=pl)
    elif k=='lamh': # 铁片编缀的胄：战国到汉
        P+=dome('hat',[(.094,-.030),(.101,-.028),(.105,.004),(.102,.046),(.086,.084),(.046,.104),(0,.108)],24,.92,1.12); P+=tail3(2.15,-.026,-.135,r=.101,fl=.026,n=22); V,F=tubeg([(0,.100,0),(0,.120,0),(0,.128,0)],[.016,.012,.003],8); P.append(Part('nasal',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=S_),hd_(V),'hat'))
        if c.get('tuftc'): P+=plume([(0,.118,0),(0,.150,0),(0,.175,-.022),(0,.160,-.055),(0,.115,-.080)],[.006,.017,.019,.014,.004],'crest',SC_,7)
    elif k=='qinb': # 秦俑式：右侧圆髻、发带
        P+=hair5(); P+=dome('hat',[(.0,.0)]*2,3) if 0 else []; P+=plume([(-.028,.070,-.020),(-.034,.108,-.026),(-.036,.140,-.030),(-.036,.156,-.030)],[.020,.030,.026,.006],'bun',SP_,9); V,F=tubeg([(-.012,.128,-.020),(-.060,.128,-.040)],[.004,.004],5); P.append(Part('nasal',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=S_),hd_(V),'hat')); t=2*math.pi*np.linspace(0,1,21); V,F=tubeg([(math.sin(a)*.104*.93,.030+.012*math.cos(a),math.cos(a)*.104*1.12) for a in t],[(.004,.010)]*21,5,False); P.append(Part('band2',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=(0,0,1,.20)),hd_(V),'hat'))
    elif k=='zeh': # 赤帻：红布包头，前有高起的颜题，后垂短耳
        P+=dome('hat',[(.094,-.034),(.101,-.034),(.104,-.005),(.103,.030),(.092,.062),(.058,.086),(0,.090)],22,.92,1.12); V=P[0].V; z=V[:,2]-HC[2]; y=V[:,1]-HC[1]; V[:,1]+=.25*np.clip(y-.02,0,1)*(1-np.clip(z*7,-1,1)*-.8)*.5; P[0].V=V; P+=sheet('fold',lambda u,v:(lambda a,q:(math.sin(a)*q*.93,-.020+.072*v*(1-.35*abs(u-.5)*2),math.cos(a)*q*1.13))((u-.5)*3.4,.1055+.004*v),16,3,'hat',(0,.21,1,.10),hd_,T=pl)
    elif k in('wubian','heguan'): # 武弁大冠：赤帻外罩漆纱笼冠；鹖冠再插两根鹖尾
        P+=dome('hat',[(.094,-.034),(.101,-.034),(.104,-.005),(.103,.030),(.092,.060),(.058,.082),(0,.086)],22,.92,1.12); P+=sheet('gauze',lambda u,v:(lambda a,q:(math.sin(a)*q*.98,-.052*(1-v)*(abs(math.sin(a))**2)+.122*v+.004,math.cos(a)*q*1.08-.018-.010*v))(u*2*math.pi,.1065+.012*math.sin(v*2.2)+.010*v),28,5,'hat',(0,.21,1,.20),hd_,T=pl); V,F=lathe([(.1165,.122),(.10,.128),(0,.130)],28,.98,1.08); V[:,2]-=.028; P.append(Part('gauze',pl(V),F,planar_uv(V,F,'hat',(0,2),sub_=(0,.21,.2,.18)),hd_(V),'hat'))
        if k=='heguan':
            for sx in(1,-1): P+=plume([(sx*.108,.04,-.01),(sx*.122,.15,-.015),(sx*.128,.27,-.035),(sx*.122,.345,-.075)],[(.004,.004),(.007,.016),(.008,.020),(.003,.005)],'crest',SC_,6)
    elif k=='suebi': # 苏维汇髻：头发拢到右边打个结
        P+=hair5(); P+=plume([(-.060,.052,.020),(-.104,.052,.012),(-.120,.030,.010),(-.108,.012,.014),(-.092,.026,.016)],[.022,.020,.019,.016,.008],'bun',SP_,8)
    elif k=='limeh': # 石灰水抹硬、往后梳的刺猬头
        P+=dome('hair5',[(.082,-.130),(.104,-.065),(.110,-.01),(.110,.045),(.098,.090),(.066,.122),(.028,.134),(0,.130)],30); V=P[0].V; z=V[:,2]-HC[2]; y=V[:,1]-HC[1]; a=np.arctan2(V[:,0],z); V[:,2]-=.45*np.clip(y-.03,0,1); V+=normals(V,P[0].F)*(.010*np.sin(a*11)*np.clip(y*9,0,1))[:,None]; P[0].V=V; P=open5(P); P+=plume([(0,-.02,-.115),(0,-.075,-.142),(.004,-.14,-.150),(.0,-.18,-.140)],[(.062,.020),(.058,.022),(.040,.016),(.012,.006)],'bun',SP_,9)
    elif k=='bareh': P+=hair5()
    elif k=='pibian': # 秦骑兵的小皮弁，系在颔下
        P+=hair5()+dome('hat',[(.080,.036),(.086,.032),(.088,.044),(.082,.074),(.060,.100),(.030,.112),(0,.115)],22,.94,1.12)
    elif k=='ibcap': P+=dome('hat',[(.097,-.036),(.103,-.036),(.104,-.005),(.102,.040),(.090,.076),(.056,.100),(0,.107)],24,.92,1.12)
    elif k=='cone5': # 帕提亚、萨尔马提亚的尖顶盔，护颈鳞片
        P+=dome('hat',[(.096,-.034),(.103,-.034),(.105,-.006),(.100,.040),(.080,.090),(.046,.136),(.014,.166),(.006,.186),(0,.188)],24,.92,1.13); P+=tail3(2.05,-.030,-.150,r=.102,fl=.036,n=22)+cheeks(.60,1.30,.110)
    elif k=='tiara5': # 波斯软毡帽：包住两颊和下巴，帽尖软塌
        q=E2_.snug(dome('hat',E2_.fine([(.092,-.09),(.100,-.06),(.106,-.01),(.106,.042),(.094,.088),(.066,.118),(.034,.134),(0,.138)]),34)); V=q[0].V; t=np.clip((V[:,1]-HC[1]-.05)/.09,0,1); V[:,2]+=(.05*t*t)*(1 if not c.get('tback') else -1.2); q[0].V=V; P+=E2_.faceop(q,.061,1.592,1.449); P+=avent(-.02,.150,1.400,name='hoodc',hw=.061)
        for sx in(1,-1): P+=plume([(sx*.098,-.060,.022),(sx*.118,-.15,.036),(sx*.126,-.24,.050)],[(.006,.024),(.005,.026),(.003,.018)],'bag',SP_,6)
    if cr=='comb': P+=comb(**c.get('combk',{}))
    if cr=='trans': P+=comb_t()
    if cr=='tail': P+=tailp()
    if cr=='feath': P+=feathers3()
    if cr=='horn2': # 盔侧两根羽
        for sx in(1,-1): P+=plume([(sx*.100,.02,.02),(sx*.116,.12,.016),(sx*.126,.24,.0),(sx*.124,.31,-.02)],[(.003,.003),(.005,.013),(.005,.016),(.002,.004)],'crest',SC_,6)
    if any(p.name=='hat' for p in P): # 盔下露出的头发另占一块贴图
        for p in P:
            if p.name=='hair5': k_=1-.09*np.clip((p.V[:,1]-HC[1]+.02)/.03,0,1); p.V=np.c_[p.V[:,0]*k_,HC[1]+(p.V[:,1]-HC[1])*np.where(p.V[:,1]>HC[1],.90,1.),HC[2]+(p.V[:,2]-HC[2])*k_]; u=np.concatenate([np.asarray(q) for q in p.UV]); lo,hi=u.min(0),u.max(0); R=sub_rect('misc',(.005,.365,.27,.32)); p.UV=[np.c_[R[0]+(np.asarray(q)[:,0]-lo[0])/(hi[0]-lo[0])*R[2],R[1]+(np.asarray(q)[:,1]-lo[1])/(hi[1]-lo[1])*R[3]] for q in p.UV]
    return joinp(P)
# ---------- 盾：名字 → (半宽, 上高, 下高, 鼓起, 离手距离, 形状, 弯法) ----------
SH={'hop':(.45,.45,.45,.115,.035,'o','ball'),'sar':(.31,.31,.31,.075,.05,'o','ball'),'pel':(.30,.24,.34,.045,.045,'pel','ball'),'spa':(.27,.66,.74,.03,.055,'box','cyl'),'thu':(.29,.56,.58,.035,.050,'o','cyl'),'scu':(.34,.60,.62,.145,.055,'sq2','cyl'),'scr':(.33,.50,.54,.165,.055,'box','cyl'),'hex':(.27,.54,.56,.020,.050,'hex','cyl'),'han':(.24,.36,.38,.050,.045,'han','ridge'),'rpar':(.37,.37,.37,.055,.045,'o','ball'),'num':(.30,.30,.30,.030,.045,'o','ball'),'ide':(.29,.44,.46,.030,.050,'o','cyl'),'dip':(.27,.42,.46,.050,.050,'dip','ball')}
EDGE={}
def shield5(kind,tilt=0.,yaw=0.):
    r,H,dn,cur,off,sh,be=SH[kind]; c0,up,fd,n=lhand(); up=np.array([0,1.,0])*.75+up*.25; up=up-n*(n@up); up/=np.linalg.norm(up); t_=math.radians(tilt); up=up*math.cos(t_)-np.cross(up,n)*math.sin(t_); x=np.cross(up,n); y_=math.radians(yaw); n=n*math.cos(y_)+x*math.sin(y_); x=np.cross(up,n); C=c0-up*(.10 if yaw else 0)+n*(off+.012+(.04 if be=='cyl' and cur>.1 else 0))-fd*.06
    def edge(a):
        s,c=math.sin(a),math.cos(a); Q=H if c>0 else dn
        if sh in EDGE: return EDGE[sh](sh,r,H,Q,s,c)
        if sh=='o': return s*r,c*Q
        if sh=='sq2': q=(abs(s)**2.7+abs(c)**2.7)**(-1/2.7); return s*q*r,c*q*Q                                    # 共和国长盾：两头圆的长椭圆
        if sh=='dip': return s*r*(1-.34*math.exp(-(c/.26)**2)),c*Q
        if sh=='box': q=(abs(s)**14+abs(c)**14)**(-1/14); return s*q*r,c*q*Q
        if sh=='hex': q=min(1/max(abs(s),1e-6),1/max(abs(c)+.42*abs(s),1e-6)); return s*q*r,c*q*Q
        if sh=='pel': return s*r*1.10,(c*Q*(1 if c<0 else 1-.0)-(.17*math.exp(-(s/.42)**2) if c>0 else 0))
        if sh=='han': # 上缘双弧、两肩收腰
            yy_=c*Q*(1 if c<0 else (1-.10*math.cos(s*math.pi*2))); q=(abs(s)**5+abs(c)**5)**(-1/5); X=s*q*r; Y=c*q*Q; t=Y/H if Y>0 else 0; return X*(1-.34*max(0,(t-.45)/.55)**.8+.0),Y*(1-.07*math.cos(X/r*5.5)*(Y>0)*max(0,t))
    def dep(X,Y):
        if be=='ball': q=min(1,(X/r)**2+(Y/max(H,dn))**2); return cur*(1-q) if kind!='hop' else cur*(1-max(0,(q-.10)/.90)**1.8)
        if be=='ridge': return cur*(1-abs(X)/r)
        return cur*(1-(X/r)**2)
    rim=kind=='hop'
    def at(u,v):
        ex,ey=edge(u*2*math.pi); v=.08+.92*v; z=0
        if rim: q=min(1,v/.90); X,Y=ex*v,ey*v; z=dep(ex*q,ey*q)-cur*.35+(0 if v<=.9 else .0)
        else: X,Y=ex*v,ey*v; z=dep(X,Y)-cur*.35
        return C+x*X+up*Y+n*z
    w=lambda V:one('handL',len(V)); P=sheet('shield',at,40,7 if rim else 6,'pack',(.5,0,.5,1),w,back='shback',two=.012); rc=sub_rect('pack',(.5,0,.5,.72)); rx=max(abs(edge(a)[0]) for a in np.linspace(0,6.28,60))
    for p in P:
        q=np.c_[(p.V-C)@x/(2*rx)*.98+.5,1-((p.V-C)@up+dn)/(H+dn)*.98-.01]; p.UV=[np.c_[rc[0]+rc[2]*q[f][:,0],rc[1]+rc[3]*q[f][:,1]] for f in p.F]; p.rect=rc
        if (normals(p.V,p.F)@n).mean()*(1 if p.name=='shield' else -1)<0: p.F=[f[::-1] for f in p.F]; p.UV=[u[::-1] for u in p.UV]
    r2=sub_rect('misc',(0,.70,.28,.28)); P[1].UV=[(np.asarray(u)-[rc[0],rc[1]])/[rc[2],rc[3]]*[r2[2],r2[3]]+[r2[0],r2[1]] for u in P[1].UV]; P[1].rect=r2
    # 盾心：长盾是一条木脊加铁盾帽，圆盾只补上网格中心的洞
    bz=dep(0,0)-cur*.35; cc=C+n*bz; spine=kind in('thu','scu','ide'); hb={'thu':.035,'scu':.040,'ide':.035,'scr':.050,'hex':.055,'han':.004,'rpar':.045,'num':.030}.get(kind,.004); rb=.062
    if kind in('hop','sar','pel','spa','han'): rb=.052
    V=[cc+n*(hb+.003)]+[cc+(x*math.sin(a)*rb*q+up*math.cos(a)*rb*q)+n*(hb*z+.002+dep(0,0)*0) for q,z in((.62,.80),(1.,.22),(1.32,-.05)) for a in np.arange(12)*math.pi/6]; F=[[0,1+(i+1)%12,1+i] for i in range(12)]+[[1+j*12+i,1+j*12+(i+1)%12,1+(j+1)*12+(i+1)%12,1+(j+1)*12+i] for j in range(2) for i in range(12)]; V=np.array(V)
    if (normals(V,F)@n).mean()<0: F=[f[::-1] for f in F]
    q=np.c_[(V-cc)@x,(V-cc)@up]/rb/2.8+.5; R=sub_rect('pack',(.52,.75,.20,.22)); b=Part('boss',V,F,[np.c_[R[0]+R[2]*q[f][:,0],R[1]+R[3]*(1-q[f][:,1])] for f in F],w(V),'pack'); b.rect=R; P.append(b)
    V2=V-n*.014; V2=V2-n*((V-cc)@n)[:,None]*.9; F2=[f[::-1] for f in F]; q2=np.clip((q-.5)*.35+.5,0,1); P.append(Part('shback',V2,F2,[np.c_[r2[0]+r2[2]*q2[f][:,0],r2[1]+r2[3]*q2[f][:,1]] for f in F2],w(V2),'misc'))
    if spine: V,F=tubeg([cc+up*y+n*(.004) for y in np.linspace(-dn*.92,H*.92,9)],[(.004+.013*(1-abs(t)**1.5),.004+.013*(1-abs(t)**1.5)) for t in np.linspace(-1,1,9)],7); P.append(Part('spine5',V,F,planar_uv(V,F,'pack',(0,1),sub_=(.76,.75,.10,.22)),w(V),'pack'))
    if kind=='spa': 
        for sx in(-.55,-.18,.18,.55): V,F=tubeg([C+x*(sx*r)+up*y+n*(dep(sx*r,0)-cur*.35-.020) for y in(-dn*.98,0,H*.98)],[.009]*3,5); P.append(Part('spine5',V,F,planar_uv(V,F,'pack',(0,1),sub_=(.76,.75,.10,.22)),w(V),'pack'))
    return joinp(P)
def slung(kind='sar'):
    """马其顿长枪手的小圆盾：两手都要握枪，盾用带子挂在左小臂外侧"""
    P=shield5(kind); c0,up,fd,n=lhand(); a=RJ[BI['farmL']]; b=RJ[BI['handL']]; d=(b-a)/np.linalg.norm(b-a); o=np.array([1.,0,.35]); o=o-d*(o@d); o/=np.linalg.norm(o); t=a+d*.13+o*.075; up2=np.array([0,1.,0])-o*o[1]; up2/=np.linalg.norm(up2); U=np.array([0,1.,0])*.75+up*.25; U=U-n*(n@U); U/=np.linalg.norm(U); X0=np.cross(U,n); X1=np.cross(up2,o); R=np.outer(X1,X0)+np.outer(up2,U)+np.outer(o,n); C=c0+n*.05-fd*.06
    for p in P: p.V=(p.V-C)@R.T+t; p.W=one('farmL',len(p.V)); 
    return P
def sidesh(kind):
    """骑兵的盾挂在身体左侧，不挡在胸前"""
    P=shield5(kind); c0,up,fd,n=lhand(); U=np.array([0,1.,0])*.75+up*.25; U=U-n*(n@U); U/=np.linalg.norm(U); X0=np.cross(U,n); o=np.array([.95,.10,.30]); o/=np.linalg.norm(o); u2=np.array([0,1.,0])-o*o[1]; u2/=np.linalg.norm(u2); R=np.outer(np.cross(u2,o),X0)+np.outer(u2,U)+np.outer(o,n); C=c0+n*.05-fd*.06; t=np.array([.335,1.17 if SH[kind][1]<.42 else 1.20,.075])
    for p in P: p.V=(p.V-C)@R.T+t; p.W=one('chest',len(p.V))
    return P
# ---------- 甲衣 ----------
def pter(lo=.70,n=22,top=.978,r0=.142,fl=.060,row=0,gap=0.):
    """腰下的皮条裙：一根根分开的宽皮条"""
    P=[]
    for i in range(n):
        a=2*math.pi*(i+.5)/n; w=2*math.pi/n*.94; l=(top-lo)*(.97+.03*math.sin(i*2.1)); P+=sheet('pter',lambda u,v:(math.sin(a+(u-.5)*w)*(r0+fl*v**.8+.018*math.sin(min(v*2,1)*1.57)+.004*(i%2))*1.17,top-l*v,math.cos(a+(u-.5)*w)*(r0+fl*v**.8+.018*math.sin(min(v*2,1)*1.57)+.004*(i%2))-.006),1,4,'misc',(i/n,0,1/n,.34),lambda V:legw(V),two=.004)
    P=joinp(P); 
    for p in P: p.rect=sub_rect('misc',(0,0,1,.34))
    return P
def sleevep(n=9):
    """肩头垂下的一圈短皮条"""
    P=[]
    for s in 'LR':
        p=RJ[BI['uarm'+s]]; q=RJ[BI['farm'+s]]; d=(q-p)/np.linalg.norm(q-p); e=np.cross(d,[0,0,1.]); e/=np.linalg.norm(e); g=np.cross(d,e)
        for i in range(n):
            a=2*math.pi*(i+.5)/n; w=2*math.pi/n*.92; P+=sheet('pter',lambda u,v:p+d*(.035+.115*v)+(e*math.cos(a+(u-.5)*w)+g*math.sin(a+(u-.5)*w))*(.066+.012*v),1,2,'misc',(i/22,.0,1/22,.17),lambda V:one('uarm'+s,len(V)),flip=True,two=.003)
    return joinp(P)
def greaves(A,boot=0,nm='greave'):
    """胫甲：从小腿上剥一层，前面一直护到膝盖"""
    out=[]
    for s,sx in(('L',1),('R',-1)):
        k=RJ[BI['shin'+s]]; out+=shell(A,('leg')+s,lambda V,N,k=k:np.max([V[:,1]-(k[1]+.045-.10*np.clip(.02-V[:,2]+k[2]-.05,0,1)),.095-V[:,1],-(V[:,2]-k[2]+.085)*.8+.0],axis=0),.009,nm,'plate',(.0 if sx>0 else .37,0,.36,.9),(0,1),.008,3)
    return joinp(out)
def epom(A,back=-84):
    """亚麻胸甲的肩片：贴着胸甲和肩头翻过来，系在胸前"""
    P=[]; Q=np.concatenate([p.V for p in A if p.name in('cuirass','torso')]); c=np.array([1.300,-.004])
    def rad(X,th):
        m=np.abs(np.abs(Q[:,0])-X)<.016; q=Q[m][:,1:]-c; a=np.arctan2(q[:,1],q[:,0]); r=np.hypot(q[:,0],q[:,1]); d=np.abs(a-th); k=d<.20; return r[k].max() if k.any() else .13
    TH=np.radians(np.linspace(back,80,15)); XS=[.046,.066,.086,.106]; R=np.array([[rad(X,t) for t in TH] for X in XS]); R=np.pad(R,1,mode='edge'); R=(R[1:-1,1:-1]*2+R[:-2,1:-1]*.5+R[2:,1:-1]*.5+R[1:-1,:-2]*.75+R[1:-1,2:]*.75)/4.5+.0075
    for sx in(1,-1):
        def fn(u,v):
            fu=u*(len(XS)-1); i=min(int(fu),len(XS)-2); f=fu-i; fv=v*(len(TH)-1); j=min(int(fv),len(TH)-2); g=fv-j; r=(R[i,j]*(1-g)+R[i,j+1]*g)*(1-f)+(R[i+1,j]*(1-g)+R[i+1,j+1]*g)*f; t=TH[0]+(TH[-1]-TH[0])*v; X=XS[0]+(XS[-1]-XS[0])*u; w=1-.18*np.clip((v-.80)/.2,0,1); return (sx*(.076+(X-.076)*w-.012*v**3),c[0]+r*math.cos(t),c[1]+r*math.sin(t))
        P+=sheet('epom',fn,3,14,'misc',(.58 if sx>0 else .70,.36,.11,.34),lambda V:one('chest',len(V)),flip=sx<0,two=.006)
    return P
def segsh(A):
    """环片甲的护肩：三四道弧片层叠"""
    return pauldrons(A,.150,.022)
def slim(A,arm=None,leg=0):
    """露在外面的胳膊、腿收回到皮肉的粗细；arm=袖口离肩的距离"""
    for p in A:
        if p.name in('armL','armR') and arm is not None:
            s=p.name[-1]; a=RJ[BI['uarm'+s]]; b=RJ[BI['farm'+s]]; w=RJ[BI['hand'+s]]; V=p.V.copy(); d1=(b-a)/np.linalg.norm(b-a); d2=(w-b)/np.linalg.norm(w-b); L=np.linalg.norm(b-a); t1=(V-a)@d1; t2=(V-b)@d2; t=np.where((t1<L)&(t2<0),t1,L+np.maximum(t2,0)); k=np.clip((t-arm)/.012,0,1); N=normals(V,p.F); e,bv=bound(p.F); S=smooth(V,p.F,4,.5,bv); V=V+(S-V)*(k*.8)[:,None]-N*(k*.0125)[:,None]; p.V=V
        if leg and p.name in('legL','legR'): V=p.V.copy(); N=normals(V,p.F); e,bv=bound(p.F); S=smooth(V,p.F,6,.5,bv); k=np.clip((leg-V[:,1])/.03,0,1); p.V=V+(S-V)*(k*.9)[:,None]-N*(k*.0072)[:,None]
    return A
# ---------- 兵器 ----------
def tb(P,nm,pts,r,n=6,a=1.,b=0.,wt=None): V,F=tubeg(pts,r,n); P.append(Part(nm,V,F,uvw(V,F,a,b),(wt or wpn)(V),'musket'))
def dory(lo=-.98,hi=1.22,L=.24,w=.026,r=.0125):
    P=[shaft(lo,hi,r),leaf(hi,L,w)]; tb(P,'phead',[(0,lo+.06,0),(0,lo-.02,0),(0,lo-.05,0),(0,lo-.20,0)],[.013,.0125,.010,.002],6,1,1.95); return joinp(P)
def framea(): return joinp([shaft(-.85,1.02,.0120),leaf(1.02,.15,.017)])
def jav5(L0=-.58,hi=.72): return joinp([shaft(L0,hi,.0085,6),leaf(hi,.13,.014)])
def rodp(V): return rodw(len(V),np.ones(len(V)))
def pilum():
    """重标枪：木杆、方块接头、细长铁颈、四棱尖。挂在另一根骨骼上，掷出去就不见"""
    P=[]
    tb(P,'shaft5',[(0,-.62,0),(0,-.20,0),(0,.38,0),(0,.44,0)],[.0105,.0125,.0135,.015],7,.39,0,rodp); tb(P,'pil',[(0,.40,0),(0,.50,0),(0,.56,0),(0,1.02,0),(0,1.03,0),(0,1.06,0),(0,1.10,0)],[(.016,.022),(.016,.022),(.006,.006),(.0042,.0042),(.0085,.0085),(.007,.007),(.001,.001)],6,1,-.2,rodp); return joinp(P)
def soliferro(): P=[]; tb(P,'pil',[(0,-.62,0),(0,0,0),(0,.90,0),(0,.93,0),(0,1.02,0)],[.0055,.0068,.0055,.010,.001],6,1,.25,rodp); return joinp(P)
def javr(): P=[]; tb(P,'shaft5',[(0,-.62,0),(0,0,0),(0,.74,0)],[.0085,.0098,.0082],6,.39,0,rodp); tb(P,'pil',[(0,.66,0),(0,.76,0),(0,.80,0),(0,.92,0)],[(.0098,.0098),(.008,.008),(.004,.014),(.001,.001)],6,1,-.2,rodp); return joinp(P)
def gladius(L=.52,w=.0235,leafy=.10,hilt='rom'):
    P=[]; tb(P,'blade',[(0,.05,0),(0,.05+L*.35,0),(0,.05+L*.68,0),(0,.05+L*.84,0),(0,.05+L,0)],[(.0042,w),(.0040,w*(1-leafy)),(.0036,w*(1+leafy*.4)),(.0030,w*.80),(.001,.002)],6,.9,.55); tb(P,'grip',[(0,-.048,0),(0,.040,0)],[.0135,.0135],7,1,-.3)
    if hilt=='rom': 
        V,F=lathe([(0,-.022),(.017,-.015),(.022,0),(.017,.014),(0,.018)],9); V=V+[0,-.064,0]; P.append(Part('hilt',V,F,uvw(V,F,1,-.3),wpn(V),'musket')); tb(P,'hilt',[(0,.036,0),(0,.044,0),(0,.054,0)],[(.014,.026),(.017,.031),(.012,.026)],8,1,-.4)
    elif hilt=='gre': tb(P,'hilt',[(0,.042,-.036),(0,.048,0),(0,.042,.036)],[(.009,.006),(.011,.008),(.009,.006)],6,1,-.4); V,F=lathe([(0,-.012),(.012,-.008),(.014,0),(0,.010)],8); V=V+[0,-.056,0]; P.append(Part('hilt',V,F,uvw(V,F,1,-.3),wpn(V),'musket'))
    elif hilt=='cel': tb(P,'hilt',[(0,.040,-.024),(0,.052,0),(0,.040,.024)],[(.010,.005),(.012,.007),(.010,.005)],6,1,-.4); tb(P,'hilt',[(0,-.052,-.020),(0,-.064,0),(0,-.052,.020)],[(.010,.007),(.012,.009),(.010,.007)],6,1,-.3)
    elif hilt=='jian': tb(P,'hilt',[(0,.038,0),(0,.046,0),(0,.054,0)],[(.010,.026),(.012,.029),(.008,.020)],6,1,-.4); V,F=lathe([(0,-.006),(.016,-.006),(.018,.004),(0,.008)],10); V=V+[0,-.056,0]; P.append(Part('hilt',V,F,uvw(V,F,1,-.3),wpn(V),'musket'))
    elif hilt=='ring': t=np.linspace(0,2*math.pi,13); tb(P,'hilt',[(0,-.072+.022*math.cos(a),.022*math.sin(a)) for a in t],[.0052]*13,5,1,-.3)
    return joinp(P)
def kopis(L=.56):
    """希腊劈刀、伊比利亚弯刀：刀尖重，刃口向前弯"""
    P=[]; S=np.linspace(0,1,9); tb(P,'blade',[(0,.05+L*s,.012*math.sin(s*3.6)-.036*math.sin(max(0,s-.30)*2.6)*-1*(1-s*.55)) for s in S],[(.0044-.002*s,.017+.014*math.exp(-((s-.70)/.20)**2)-.014*max(0,s-.86)*7) for s in S],6,.9,.55); tb(P,'grip',[(0,-.045,-.004),(0,.046,0)],[(.012,.017)]*2,7,1,-.3); tb(P,'hilt',[(0,-.040,-.010),(0,-.062,.006),(0,-.052,.036),(0,-.030,.046),(0,.030,.036)],[(.011,.010),(.010,.010),(.006,.006),(.004,.004),(.004,.004)],6,1,-.3); return joinp(P)
def ji5(lo=-.85,hi=1.35):
    """戟：矛头加横出的戈援"""
    P=[shaft(lo,hi,.0130,rz=1.25),leaf(hi-.03,.17,.016)]
    P.append(plate_([(-.012,hi-.20),(.016,hi-.205),(.10,hi-.118),(.175,hi-.090),(.245,hi-.072),(.175,hi-.052),(.10,hi-.060),(.016,hi-.050),(-.012,hi-.050)],.0045)); P.append(plate_([(-.012,hi-.105),(-.075,hi-.120),(-.088,hi-.092),(-.012,hi-.070)],.0045)); return joinp(P)
def pi5(): P=[shaft(-.95,1.75,.0140)]; tb(P,'phead',[(0,1.60,0),(0,1.76,0),(0,1.78,0),(0,1.92,0),(0,2.05,0)],[(.016,.018),(.014,.017),(.0055,.017),(.0045,.014),(.001,.001)],6,1,-.85); return joinp(P)
def club5(): P=[]; tb(P,'shaft',[(0,-.14,0),(0,.05,0),(0,.35,0),(0,.58,0),(0,.68,0),(0,.70,0)],[.013,.0145,.022,.034,.030,.010],8,.39,0); return joinp(P)
def sagaris(): return joinp([shaft(-.14,.52,.0125,rz=1.2),plate_([(-.016,.44),(.012,.435),(.070,.418),(.082,.47),(.076,.52),(.012,.495),(-.016,.49)],.007),plate_([(-.012,.452),(-.085,.442),(-.098,.448),(-.012,.482)],.007)])
def kontos(): return dory(-1.20,1.98,.30,.022,.0165)
def goad(): return joinp([shaft(-.10,.46,.0105,rz=1.),leaf(.44,.10,.011),plate_([(.004,.40),(.030,.405),(.060,.425),(.072,.455),(.062,.468),(.046,.442),(.024,.428),(.004,.428)],.006)])
def whip():
    P=[shaft(-.10,.62,.0075,rz=1.)]; tb(P,'shaft',[(0,.61,0),(.01,.74,.06),(.02,.78,.20),(.03,.70,.33),(.03,.55,.40)],[.0052,.0045,.004,.0034,.002],4,.39,0); return joinp(P)
def scab5(L=.55,w=.026,side=1,cl=0):
    """腰侧的剑鞘。side=1 左侧，-1 右侧"""
    d=np.array([.10*side,-1,-.16]); d/=np.linalg.norm(d); p=np.array([.178*side,.985,.0]); V,F=tubeg([p,p+d*L*.5,p+d*L*.95,p+d*L],[(.012,w),(.011,w*.95),(.009,w*.75),(.003,.004)],7); P=[Part('scab',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.30,.36,.09,.34)),legw(V,.95,.35,.6),'misc')]; return P
