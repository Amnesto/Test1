"""第十五批兵种：第二次世界大战（1937–1945），八国。兵器同样不画在人身上，由游戏里另外挂到手上。
xb 英 xf 法 xd 德 xu 美 xi 意 xr 苏 xj 日 xc 中；_rif 步兵 _crw 炮手机枪手 _hq 军官，其余是各国有代表性的兵种。"""
import numpy as np
from man import *
from era2 import *
import era5 as E5,eracfg5 as C5,eracfg2 as C2,eracfg13 as C13
from eracfg5 import C_
bx=C13.bx
HAT15={'m42','m1h','m33','m33b','ssh','t90','t90c','para15','pilo','bere','ush','cnc','straw','adr26','brdn','fkap','tkus','tkru','tkit','tkfr','tkjp','tkde','lcap'}
_hat=E5.hat6; E5.HAT6|=HAT15; E5.hat6=lambda k,c:hat15(k,c) if k in HAT15 else _hat(k,c)
C5.HATD5.update({k:(.115,.13) for k in HAT15}); C5.HATD5.update({'straw':(.13,.20),'pilo':(.10,.12),'bere':(.09,.14)})
X15=(dict(pad15=90,pch15=170,bag15=190,rol15=130,cape15=260,brst15=180,swd15=70,net15=120),dict(pad15=34,pch15=60,bag15=60,rol15=40,cape15=70,brst15=60,swd15=20,net15=40),dict(pad15=10,pch15=16,bag15=16,rol15=14,cape15=20,brst15=16,swd15=8))
def bell(prof,w,dn,n=44,s=(0,0,1,.20)):
    """一体冲压的钢盔：盔体 prof，沿一圈外张 w(a)、下垂 dn(a)"""
    r0,y0=prof[0]
    def fn(u,v):
        a=u*2*math.pi-math.pi; r=r0+w(a)*v**1.25; return (math.sin(a)*r*.90,y0-dn(a)*v,math.cos(a)*r*1.12)
    return dome('hat',prof,28)+C13.brim13(fn,n,s)
def m42():
    def side(a): b=abs(a); t=min(max((b-.85)/.45,0),1); return t*t*(3-2*t)
    bk=lambda a:max(0,-math.cos(a)); fr=lambda a:max(0,math.cos(a))
    return bell([(.1085,.000),(.1095,.018),(.1070,.046),(.097,.073),(.076,.094),(.044,.107),(0,.112)],lambda a:.010+.013*fr(a)**3+side(a)*(.004+.017*bk(a)**1.4),lambda a:.014+.034*side(a)+.016*side(a)*bk(a)**.8)
def hat15(k,c):
    P=[]; fr=lambda a:max(0,math.cos(a)); bk=lambda a:max(0,-math.cos(a)); sd=lambda a:abs(math.sin(a))
    if k=='m42': P+=m42()
    elif k=='m1h': # 美国 M1：深锅形，前头一点短檐，两侧略低
        P+=bell([(.1085,-.022),(.1110,-.012),(.1125,.014),(.1105,.046),(.100,.076),(.076,.099),(.040,.111),(0,.114)],lambda a:.007+.019*fr(a)**2.2+.007*bk(a)**2+.003*sd(a),lambda a:.004+.010*sd(a)+.005*fr(a))
    elif k in('m33','m33b'): # 意大利 M33：光圆的盔，边缘略张
        P+=bell([(.1080,-.026),(.1095,-.014),(.1095,.012),(.107,.044),(.096,.074),(.072,.097),(.038,.109),(0,.112)],lambda a:.004+.007*fr(a)**2+.007*bk(a)**1.5,lambda a:.006+.012*sd(a)+.006*bk(a))
        if k=='m33b':
            for i in range(7): a=-.55+i*.16; P+=plume([(-.098,.020,.030-.012*i),(-.125,.050-.006*i,.010-.030*i),(-.140-.004*i,.040-.020*i,-.030-.036*i),(-.128,-.012-.018*i,-.070-.030*i)],[(.004,.006),(.010,.017),(.010,.020),(.003,.008)],'fea13',SP_,6)
    elif k=='ssh': # 苏联 40 式：近乎半球，四周略外撇
        P+=bell([(.1090,-.020),(.1105,-.006),(.1105,.018),(.107,.050),(.095,.079),(.070,.101),(.036,.112),(0,.115)],lambda a:.009+.013*fr(a)**2+.007*sd(a),lambda a:.012+.013*sd(a)+.006*bk(a))
    elif k in('t90','t90c'): # 日本 90 式：小碗，窄沿外翻；t90c 是战斗帽加垂布
        if k=='t90': P+=bell([(.1060,-.012),(.1080,-.002),(.1080,.022),(.103,.052),(.089,.079),(.064,.098),(.032,.107),(0,.109)],lambda a:.012+.004*fr(a),lambda a:.013+.003*sd(a))
        else:
            P+=dome('hat',[(.094,-.030),(.1005,-.030),(.1005,.006),(.097,.044),(.088,.066),(.060,.078),(0,.076)],24)+visor(2.2,.097,.042,dip=.024)
            for i,(a0,a1) in enumerate([(1.35,2.21),(2.27,3.11),(3.17,4.01),(4.07,4.93)]):
                P+=sheet('cape15',lambda u,v,a0=a0,a1=a1:(lambda a:(math.sin(a)*(.103+.020*v+.004*math.sin(u*9+i))*.92,-.026-.150*v,math.cos(a)*(.103+.026*v)*1.12))(a0+(a1-a0)*u),6,6,'hat',(0,0,.5,.16),hd_,T=pl)
    elif k=='para15': # 伞兵盔：没有沿
        P+=bell([(.1080,-.020),(.1100,-.006),(.1110,.018),(.1085,.050),(.097,.080),(.072,.102),(.038,.113),(0,.116)],lambda a:.002+.002*fr(a),lambda a:.004+.012*sd(a)+.008*bk(a))
    elif k=='adr26': P+=C13.adrian()
    elif k=='brdn': # 英国 Mk II 浅盔，罩伪装网
        P+=C13.hat13('brod',c)
    elif k=='pilo': # 船形帽：斜戴，中间一道棱
        P+=dome('hat',[(.094,-.004),(.1005,-.004),(.0995,.022),(.074,.054),(.030,.074),(.006,.080),(0,.080)],26); V=P[0].V; q=V-HC; t=np.clip((q[:,1])/.07,0,1); V[:,0]=HC[0]+q[:,0]*(1-.55*t); V[:,1]+=.10*np.abs(q[:,2])*t; V[:,1]+=-.16*(q[:,0]); P[0].V=V
        P+=sheet('flp13',lambda u,v:(lambda a:(math.sin(a)*.1045*.92,-.006+.036*v-.16*math.sin(a)*.096+.016*abs(math.cos(a))**4*v,math.cos(a)*.1045*1.125))(u*2*math.pi-math.pi),36,3,'hat',TL,hd_,T=pl)
    elif k=='bere': # 贝雷帽：往右耷拉
        P+=dome('hat',[(.094,-.004),(.1005,-.004),(.1015,.012),(.122,.030),(.128,.044),(.112,.058),(.06,.064),(0,.062)],28); V=P[0].V; q=V-HC; t=np.clip((q[:,1]-.008)/.03,0,1); V[:,1]+=t*.36*q[:,0]; V[:,0]-=t*.012; P[0].V=V
    elif k=='ush': # 护耳冬帽：翻起来系在顶上
        P+=dome('hat',[(.096,-.024),(.104,-.024),(.105,.020),(.102,.056),(.090,.080),(.050,.090),(0,.088)],24)
        P+=sheet('flp13',lambda u,v:(lambda a:(math.sin(a)*(.113+.012*math.sin(v*math.pi))*.92,-.024+(.066+.016*abs(math.sin(a))-.012*max(0,math.cos(a)))*v,math.cos(a)*(.113+.012*math.sin(v*math.pi))*1.12))(u*2*math.pi-math.pi),40,5,'hat',TL,hd_,T=pl)
    elif k=='cnc' or k=='fkap': # 中国军便帽、德国 M43：圆筒软顶，护耳翻起、两粒扣，短帽舌
        P+=dome('hat',[(.094,-.030),(.100,-.030),(.1005,.000),(.0985,.040),(.092,.060),(.070,.070),(0,.066)],24); V=P[0].V; t=np.clip((V[:,1]-HC[1])/.07,0,1); V[:,1]-=.12*t*np.clip(V[:,2]-HC[2],-.03,.12); P[0].V=V
        P+=sheet('flp13',lambda u,v:(lambda a:(math.sin(a)*.1045*.92,-.024+(.046-.022*max(0,math.cos(a))**3)*v,math.cos(a)*.1045*1.125))(u*2*math.pi-math.pi),36,3,'hat',TL,hd_,T=pl)+visor(2.2,.097,.044,dip=.026)
    elif k=='straw': # 斗笠似的草帽，压在军便帽上
        P+=dome('hat',[(.098,-.010),(.104,-.010),(.103,.030),(.090,.056),(.05,.066),(0,.068)],24)+C13.brim13(lambda u,v:(lambda a:(math.sin(a)*(.103+.088*v),-.010-.030*v-.012*v*abs(math.sin(a)),math.cos(a)*(.103+.088*v)*1.06))(u*2*math.pi-math.pi),40)
    # 坦克兵的头盔：都有盖住耳朵的护片
    def ears(w=.030,h=.085,dz=.0,r=.107):
        Q=[]
        for sx in(1,-1): Q+=sheet('flp13',lambda u,v,sx=sx:(sx*(r+.004*math.sin(u*math.pi))*.93,.004-(h)*v,dz+(u-.5)*2*w*(1-.35*v)*1.0-.010*v),8,7,'hat',TL,hd_,T=pl)
        return Q
    if k=='tkus': # 美国坦克兵盔：皮和压制纤维的硬壳，几排透气孔，两侧护耳
        P+=dome('hat',[(.099,-.020),(.107,-.018),(.1105,.006),(.1085,.040),(.099,.070),(.076,.094),(.040,.108),(0,.112)],28)+ears(.040,.105,-.004,.110)
        P+=sheet('flp13',lambda u,v:(lambda a:(math.sin(a)*(.1085+.003*v)*.92,-.012-.062*v,math.cos(a)*(.1085+.003*v)*1.10))(math.pi-.85+u*1.7),14,4,'hat',TL,hd_,T=pl)
    elif k=='tkru': # 苏联棉坦克帽：三道棉棱纵贯头顶，两侧大护耳
        P+=dome('hat',[(.098,-.026),(.106,-.024),(.1075,.006),(.1045,.040),(.094,.068),(.070,.090),(.036,.101),(0,.103)],28)+ears(.050,.115,-.006,.109)
        for x0 in(-.044,0,.044): P+=plume([(x0*1.05,-.004,.114-abs(x0)*.35),(x0*1.05,.044,.106-abs(x0)*.3),(x0,.088-abs(x0)*.28,.070),(x0,.108-abs(x0)*.34,.010),(x0,.094-abs(x0)*.3,-.058),(x0*1.05,.048,-.104+abs(x0)*.3),(x0*1.05,-.010,-.114+abs(x0)*.35)],[(.013,.012)]*7,'pad15',SC_,7)
        P+=plume([(-.098,.000,.040),(-.062,.004,.098),(0,.006,.116),(.062,.004,.098),(.098,.000,.040)],[(.013,.012)]*5,'pad15',SC_,7)
        P+=sheet('flp13',lambda u,v:(lambda a:(math.sin(a)*(.1065+.002*v)*.92,-.018-.070*v,math.cos(a)*(.1065+.002*v)*1.10))(math.pi-.95+u*1.9),14,4,'hat',TL,hd_,T=pl)
    elif k=='tkit': # 意大利黑皮盔：一圈鼓鼓的皮垫圈
        P+=dome('hat',[(.099,-.014),(.106,-.012),(.1075,.012),(.105,.046),(.095,.074),(.072,.097),(.038,.109),(0,.112)],28)+ears(.038,.100,-.006,.108)
        P+=plume([(math.sin(a)*.112*.92,.004,math.cos(a)*.112*1.11) for a in np.linspace(-math.pi,math.pi,17)],[(.014,.013)]*17,'pad15',SC_,7)
        P+=sheet('flp13',lambda u,v:(lambda a:(math.sin(a)*(.107+.003*v)*.92,-.012-.080*v,math.cos(a)*(.107+.003*v)*1.10))(math.pi-1.0+u*2.0),14,4,'hat',TL,hd_,T=pl)
    elif k=='tkfr': # 法国 1935 式摩托化部队盔：没有前檐，额头一块皮垫，后面有护颈沿
        P+=dome('hat',[(.099,-.024),(.107,-.022),(.1100,.002),(.1080,.038),(.097,.070),(.072,.095),(.036,.108),(0,.111)],28)
        P+=C13.brim13(lambda u,v:(lambda a,b:(math.sin(a)*(.108+.026*v*b)*.90,-.020-.026*v*b,math.cos(a)*(.108+.026*v*b)*1.12))(u*2*math.pi-math.pi,max(0,-math.cos(u*2*math.pi-math.pi))**.6),40)
        P+=plume([(-.088,-.006,.066),(-.052,-.002,.106),(0,.0,.121),(.052,-.002,.106),(.088,-.006,.066)],[(.010,.020)]*5,'pad15',SC_,7)
    elif k=='tkjp': # 日本坦克帽：帆布面的软木盔，短前檐，护耳
        P+=dome('hat',[(.099,-.018),(.108,-.016),(.1105,.010),(.1080,.044),(.098,.074),(.074,.097),(.038,.110),(0,.113)],28)+ears(.036,.095,-.006,.110)+visor(1.9,.104,.020,dip=.016)
        P+=plume([(math.sin(a)*.1105*.92,-.008,math.cos(a)*.1105*1.11) for a in np.linspace(-math.pi,math.pi,17)],[(.008,.006)]*17,'pad15',SC_,6)
    elif k=='tkde': # 德国 A7V 车组：皮盔加护颈
        P+=dome('hat',[(.098,-.022),(.106,-.020),(.1075,.006),(.105,.040),(.095,.068),(.072,.090),(.038,.102),(0,.104)],28)+ears(.044,.110,-.006,.108)
        P+=plume([(math.sin(a)*.110*.92,.000,math.cos(a)*.110*1.11) for a in np.linspace(-math.pi,math.pi,17)],[(.010,.010)]*17,'pad15',SC_,6)
        P+=sheet('flp13',lambda u,v:(lambda a:(math.sin(a)*(.1065+.004*v)*.92,-.018-.085*v,math.cos(a)*(.1065+.004*v)*1.10))(math.pi-1.0+u*2.0),14,4,'hat',TL,hd_,T=pl)
    elif k=='lcap': # 俄国装甲车兵：黑皮大檐帽
        P+=C13.pkcap(.118,.046,.10,.040,.026,.04)
    if k in('m1h','ssh','para15','m33','m33b'): # 深盔要压到眉上
        dy={'m1h':-.012,'ssh':-.012,'para15':-.010,'m33':-.010,'m33b':-.010}[k]
        for q in P: q.V[:,1]+=dy
    return joinp(P)
def extra(c):
    P=[]; k=c.get('kit15')
    if not k: return P
    PS=(.40,.36,.28,.16); BS=(0,.36,.38,.40)
    if k.get('bren'): # 1937 式两只大弹药包
        for sx in(1,-1): P.append(bx('pch15',(sx*.088,1.075,.152),(.050,.086,.034),'spine',rodr((0,1,0),sx*.42),PS,r=.02))
    if k.get('p37'): # 背上的小背包
        P.append(bx('bag15',(0,1.210,-.176),(.125,.135,.050),'chest',None,BS,r=.04))
    if k.get('tin2'): # 德国长筒防毒面具罐，斜挂后腰
        V,F=tubeg([(.165,.925,-.120),(-.075,.985,-.165)],.050,12); P.append(Part('tin13',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.70,.0,.28,.34)),one('hips',len(V)),'misc'))
    if k.get('zelt'): V,F=tubeg([(x,1.150,-.175) for x in np.linspace(-.15,.15,6)],[.030]+[.048]*4+[.030],10); P.append(Part('rol15',V,F,planar_uv(V,F,'misc',(0,1),sub_=(0,0,.5,.3)),one('chest',len(V)),'misc'))
    if k.get('smgp'): # 冲锋枪弹匣包：腰前两侧，三联竖条
        for sx in(1,-1):
            for i in range(3): a=.30+i*.26; P.append(bx('pch15',(sx*math.sin(a)*.182,.975,math.cos(a)*.158),(.019,.092,.020),'hips',rodr((0,1,0),sx*a),PS))
    if k.get('drum'): # 圆弹鼓包
        P.append(bx('pch15',(-.120,.965,.128),(.070,.074,.032),'hips',rodr((0,1,0),-.75),PS,r=.05))
    if k.get('cloth'): # 腰间一排布弹袋
        for i in range(9): a=-1.35+i*.3375; P.append(bx('pch15',(math.sin(a)*.182,1.004,math.cos(a)*.156),(.026,.046,.018),'hips',rodr((0,1,0),a),PS,r=.03))
    if k.get('sn42'): # 苏联 SN-42 胸甲
        P+=sheet('brst15',lambda u,v:(lambda a,y:(math.sin(a)*(.172+.018*math.sin(v*3.0)),y,math.cos(a)*(.150+.034*math.sin(v*2.6))+.012))((u-.5)*2.0,1.005+.385*v),14,12,'misc',(.40,.0,.28,.34),lambda V:one('spine',len(V))*.5+one('chest',len(V))*.5)
        P+=sheet('brst15',lambda u,v:(math.sin((u-.5)*1.7)*.160,1.000-.150*v,math.cos((u-.5)*1.7)*(.160+.02*v)+.022),12,6,'misc',(.40,.0,.28,.34),lambda V:one('hips',len(V)))
    if k.get('dao'): # 背后斜插的大刀：红布缠柄
        R=rodr((0,0,1),.52); P.append(bx('swd15',(.02,1.16,-.176),(.034,.30,.004),'chest',R,(.80,0,.08,.3))); q=np.array([.02,1.16,-.176])+R@np.array([0,.40,0]); a=np.array([.02,1.16,-.176])+R@np.array([0,.30,0]); b=np.array([.02,1.16,-.176])+R@np.array([0,.50,0])
        V,F=tubeg([a,b],.016,8); P.append(Part('net15',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.70,0,.07,.3)),one('chest',len(V)),'misc'))
        V,F=lathe([(.018,-.006),(.030,-.006),(.030,.006),(.018,.006)],12); V=V@np.array([[1,0,0],[0,0,1],[0,1,0]])+b+R@np.array([0,.03,0]); P.append(Part('net15',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.70,0,.07,.3)),one('chest',len(V)),'misc'))
    if k.get('gun15'): # 日本军官的军刀
        V,F=tubeg([(.176,1.04,.10),(.196,.80,-.02),(.212,.52,-.20)],[.013,.013,.012],7); P.append(Part('swd15',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.80,0,.08,.3)),one('hips',len(V)),'misc')); V,F=tubeg([(.166,1.05,.105),(.150,1.17,.170)],[.014,.013],7); P.append(Part('net15',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.70,0,.07,.3)),one('hips',len(V)),'misc'))
    return joinp(P)
BD='#66583c'; KD='#a8926a'; FK='#77694a'; FG='#565d4e'; SG='#5c5e58'; OD='#6b6142'; HBT='#667058'; TN='#8a7a55'; GV='#66705e'; RK='#7d7149'; JK='#80744a'; CG='#6a7050'; CB='#566375'; GR='#6d7279'
def west(C):
    W={}; u=C2.u; b=C_(C2.U_,mud=.9,arm='none',nb=None)
    def N(base,coat,trou,hat,kit=None,k15=None,**k): return u(base,coat,trou,hat,'none',kit13=kit or {},kit15=k15 or {},**k)
    # ---- 英国：1940 式战斗服（短上衣）、Mk II 盔罩网、1937 式编织装具、短绑腿；沙漠里衬衫短裤；空降兵丹尼森罩衫 ----
    wb='#8f8560'; gb=C_(b,hair='#6b4a2a',button='#5a4c34',pipe=BD,hatc='#55583c',gait15='#8f8560',wbelt=wb,brace=wb,web13=wb,pock=1,skirt=(.93,0,.02),kit=1,kitc='#6b6244',hid=1,strapc=BD)
    W['xb_rif']=N(gb,BD,BD,'brdn',{},dict(bren=1,p37=1),net15=1)
    W['xb_des']=N({**gb,'skirt':(.94,0,.02),'hid':None,'pipe':KD,'strapc':KD,'gait15':None},KD,KD,'brdn',{},dict(bren=1),hatc='#a08a60',short15=1,puff=(.56,.020),neck15=1,hosec='#8a7a52',hose='#8a7a52')
    W['xb_par']=N({**gb,'skirt':(.78,0,.05),'pipe':'#6e6a45','strapc':'#6e6a45'},'#6e6a45',BD,'para15',{},dict(bren=1,p37=1),cam15=('#6e6a45','#5a4128','#3f5232',1,0),net15=1,hatc='#4d5236')
    W['xb_crw']=N({**gb,'kit':None},BD,BD,'brdn',{},{},net15=1)
    W['xb_hq']=N({**gb,'kit':None},BD,BD,'offc',dict(bino=1),{},hatc='#746344',tie15=('#8d8162','#4a4630'),wbelt='#8f8560',brace=None,stache=1)
    # ---- 法国 1940：卡其大衣下摆别起、亚德里安 1926 盔、绑腿；阿尔卑斯猎兵大贝雷帽 ----
    fr=C_(b,hair='#3a2a1c',button='#6a5a38',pipe=FK,hatc='#5c5a3e',putt='#7a6c4b',wbelt='#5b3a22',brace='#5b3a22',dbl=1,skirt=(.50,.04,.13),kit=1,kitc='#6b6244',bag='#857a58')
    W['xf_rif']=N(fr,FK,FK,'adr26',dict(lea=1,two=1,pack=2),{},badge='gren')
    W['xf_cor']=N({**fr,'dbl':None,'skirt':(.78,0,.05)},FK,FK,'adr26',dict(lea=1,gren=1,dag=1),{},badge='gren',jerk='#5c4326')
    BL='#2c3548'; W['xf_alp']=N({**fr,'dbl':None,'skirt':(.78,0,.05),'pipe':BL,'putt':'#2c3548'},BL,BL,'bere',dict(lea=1,bread=1,pack=2),{},hatc='#1c2333',ber15=.12,neckst='#5b3a22')
    W['xf_crw']=N({**fr,'dbl':None,'skirt':(.80,0,.05),'kit':None},FK,FK,'adr26',dict(gas='bag'),{},badge='gren')
    W['xf_hq']=N({**fr,'dbl':None,'kit':None,'skirt':(.76,0,.05)},'#837350','#94866a','kepi',dict(bino=1),{},putt=None,hatc='#7a2a22',hatg=1,sam='#5b3a22',brace=None,tie15=('#a89a78','#4a4028'),boot=1,bootl=1)
    # ---- 德国：原野灰上衣、M35/42 盔、长靴；装甲掷弹兵穿迷彩罩衣；空降猎兵碎片迷彩跳伞罩衫、无檐盔 ----
    de=C_(b,hair='#8a6a3a',button='#55584a',pipe=FG,hatc='#4c5145',wbelt='#17130f',brace='#1c1712',skirt=(.78,0,.04),kit=1,kitc='#5a5a48',collar='#3d463a',strapc='#3d463a',pock=1,litz15=1)
    W['xd_rif']=N(de,FG,SG,'m42',dict(lea=3,bread=1,spade=1),dict(tin2=1,zelt=1),boot=1,bootl=1)
    W['xd_gre']=N({**de,'skirt':(.80,0,.05),'pock':None,'litz15':None,'hid':1},'#7a7352',FG,'m42',dict(bread=1,gren=0),dict(smgp=1,tin2=1),cam15=('#7a7352','#4e5a38','#6b4a30',2,0),hcam15=1,gait15='#55573f')
    W['xd_fjg']=N({**de,'skirt':(.70,0,.05),'pock':None,'litz15':None,'hid':1},'#7d8064',SG,'para15',dict(gren=1),{},cam15=('#7d8064','#55603f','#5e4530',2,0),hatc='#565b4a',band15='#6d7055')
    W['xd_crw']=N({**de,'kit':None},FG,SG,'m42',{},dict(tin2=1),boot=1,bootl=1)
    W['xd_hq']=N({**de,'kit':None},'#5b6354','#666862','offc',dict(bino=1),{},stiff15=1,hatc='#5b6354',hatb='#33402f',wbelt='#3a2618',brace=None,boot=1,bootl=1,strapg=1)
    # ---- 美国：1941 式短夹克、M1 盔罩网、帆布护腿；空降兵 M42 跳伞服；陆战队青灰人字呢、迷彩盔罩 ----
    w2='#8a8360'; us=C_(b,hair='#5b3f26',button='#5a5238',pipe='#8a7f5c',hatc='#4a4d33',gait15='#8b8360',wbelt=w2,brace=w2,web13=w2,skirt=(.90,0,.02),kit=1,kitc='#6b6440',strapc='#8a7f5c')
    W['xu_rif']=N(us,'#8a7f5c','#6a5f42','m1h',dict(web=2,bread=1),dict(p37=1),net15=1,hid=1)
    W['xu_par']=N({**us,'skirt':(.78,0,.05),'pipe':TN,'strapc':TN,'gait15':None},TN,TN,'m1h',dict(web=2,gren=0,dag=1),dict(p37=1),net15=1,pock=1,cpk15=1,flag15=1)
    W['xu_mar']=N({**us,'skirt':(.80,0,.04),'pipe':HBT,'strapc':HBT,'gait15':'#7c7654'},HBT,HBT,'m1h',dict(web=2,dag=1),dict(p37=1),hcam15=2,hatc='#6b6a48')
    W['xu_crw']=N({**us,'kit':None},'#8a7f5c','#6a5f42','m1h',{},{},net15=1,hid=1)
    W['xu_hq']=N({**us,'kit':None},'#5c5238','#94855f','offc',dict(bino=1),{},hatc='#5c5238',tie15=('#a8986e','#8a7a52'),wbelt='#5c5238',brace=None,gait15=None,skirt=(.76,0,.05))
    # ---- 意大利：灰绿、M33 盔；神射手公鸡羽；“闪电”伞兵沙漠罩衫 ----
    it=C_(b,hair='#241812',button='#5b5a48',pipe=GV,hatc='#5b6350',putt='#6a705c',wbelt='#5a5f48',brace=None,skirt=(.76,0,.05),kit=1,kitc='#5f6652',neckst='#5a5f48',pock=1)
    W['xi_rif']=N(it,GV,GV,'m33',dict(lea=2,gas='bag',bread=1,pack=1),{},tie15=('#6f775f','#4b5342'),pchc='#5f5a40')
    W['xi_ber']=N(it,GV,GV,'m33b',dict(lea=2,gas='bag',pack=1),{},pat13='#8a1f2a',pchc='#5f5a40',feac='#14201c')
    SH='#a89468'; W['xi_fol']=N({**it,'pipe':SH,'putt':None},SH,SH,'para15',dict(bread=1,dag=1),dict(smgp=1),hatc='#9a865a',cam15=('#a89468','#6e7048','#7a5636',1,0),short15=1,puff=(.56,.020),hosec='#9a8a66',hose='#9a8a66')
    W['xi_crw']=N({**it,'kit':None,'neckst':None},GV,GV,'m33',dict(gas='bag'),{},tie15=('#6f775f','#4b5342'))
    W['xi_hq']=N({**it,'kit':None,'neckst':None},'#737963','#8a8c78','offc',dict(bino=1),{},hatc='#737963',wbelt='#5b3a20',sam='#5b3a20',putt=None,boot=1,bootl=1,tie15=('#7d836e','#4b5342'))
    # ---- 苏联：1943 式立领套头军衣、40 式钢盔、雨披卷；冲锋枪连棉袄棉裤护耳帽；突击工兵胸甲加迷彩罩衣 ----
    ru=C_(b,hair='#6b4a2a',button='#5b4a34',pipe=RK,hatc='#4f5338',wbelt='#5b3a22',brace=None,skirt=(.74,0,.07),kit=1,kitc='#6a6244',gym=1,pchc='#5b3a22',strapc='#8a2a22',strap2='#8a2a22')
    W['xr_rif']=N({**ru,'roll19':1,'rollc':'#6f6a4c'},RK,'#746a46','ssh',dict(lea=1,bread=1,spade=1),{},putt='#5c5338')
    W['xr_gd']=N({**ru,'gym':None,'skirt':(.72,0,.05)},'#776b48','#6f6544','ush',dict(bread=1),dict(drum=1),quilt15=1,hatc='#776b48',furc='#6e675c',boot=1,bootl=1)
    W['xr_sap']=N({**ru,'gym':None,'strap2':None,'skirt':(.76,0,.05)},'#6b6e42','#6b6e42','ssh',dict(gren=0,dag=1),dict(sn42=1,drum=1),cam15=('#6b6e42','#54432a','#3f4a2a',3,1),boot=1,bootl=1)
    W['xr_crw']=N({**ru,'kit':None},RK,'#746a46','pilo',{},{},hatc=RK,star15=1,boot=1,bootl=1)
    W['xr_hq']=N({**ru,'kit':None},'#857850','#48556a','fura',dict(bino=1),{},hatc='#7d7149',hatb='#8a2a22',sam='#5b3a22',strapg=1,pock=1,boot=1,bootl=1)
    # ---- 日本：98 式茶褐色军服、90 式盔、绑腿；海军陆战队青绿；挺身队战斗帽加垂布 ----
    jp=C_(b,hair='#15100c',button='#6a5a38',pipe=JK,hatc='#6f6440',putt='#7d7350',wbelt='#5b3a22',brace=None,skirt=(.80,0,.05),kit=1,kitc='#6b6440',pock=1,tone=2,pchc='#5b3a22')
    W['xj_rif']=N(jp,JK,JK,'t90',dict(lea=1,bread=1,pack=1),{},net15=1,star15=2)
    GN='#5d6a4c'; W['xj_nav']=N({**jp,'pipe':GN,'putt':'#6d7052'},GN,GN,'t90',dict(lea=1,bread=1),{},hatc='#59603f',star15=3,neck15=1)
    W['xj_tei']=N({**jp,'kit':None},'#8a7d52','#8a7d52','t90c',dict(gren=1,dag=1),{},hatc='#857a50',star15=1,neck15=1)
    W['xj_crw']=N({**jp,'kit':None},JK,JK,'t90',{},{},star15=2)
    W['xj_hq']=N({**jp,'kit':None},'#857748','#857748','t90c',dict(bino=1),dict(gun15=1),nocape=1,hatc='#857748',star15=1,boot=1,bootl=1,sam='#4a2c18',neck15=1,putt=None)
    # ---- 中国：德械师 M35 盔草绿军服、绑腿布鞋；一般部队灰蓝布军服军便帽；大刀队；远征军英盔卡其；八路军灰布军装 ----
    cn=C_(b,hair='#120e0b',button='#5a5238',pipe=CG,hatc='#5a5f4a',putt='#6d6c4e',wbelt='#4a2f1c',brace=None,skirt=(.80,0,.05),kit=1,kitc='#6b6440',pock=1,tone=2,pchc='#4a2f1c')
    W['xc_cen']=N(cn,CG,CG,'m42',dict(lea=3,bread=1),dict(tin2=1),hatc='#5c6153',sun15=2,brace='#4a2f1c')
    W['xc_reg']=N({**cn,'pipe':CB,'putt':'#5e6876'},CB,CB,'cnc',dict(bread=1),dict(cloth=1),hatc=CB,sun15=1,sandal15=1,pchc='#5f6a78',wbelt='#5f6a78')
    W['xc_dao']=N({**cn,'pipe':'#5f6670','putt':'#5f6670','kit':None},'#5f6670','#5f6670','cnc',dict(gren=1),dict(dao=1,cloth=1),hatc='#5f6670',sun15=1,sandal15=1,pchc='#666d76',wbelt='#666d76')
    W['xc_exp']=N({**cn,'pipe':'#8a7a50','putt':None,'brace':w2,'web13':w2,'wbelt':w2},'#8a7a50','#8a7a50','brdn',{},dict(bren=1,p37=1),hatc='#5d5f42',gait15='#8b8360',net15=1)
    W['xc_bal']=N({**cn,'pipe':GR,'putt':'#62676e'},GR,GR,'cnc',dict(bread=1),dict(cloth=1),hatc=GR,sun15=1,sandal15=1,pchc='#8a8468',wbelt='#4a2f1c',band15='#8a8468')
    W['xc_crw']=N({**cn,'kit':None},CG,CG,'cnc',{},{},hatc=CG,sun15=1)
    W['xc_hq']=N({**cn,'kit':None},'#6d7250','#6d7250','offc',dict(bino=1),{},hatc='#6d7250',sun15=1,putt=None,sam='#4a2c18',boot=1,bootl=1,wbelt='#4a2c18')
    # ---- 坦克兵：各国自己的一套 ----
    BK='#1e1e21'; W['xb_tnk']=N({**gb,'kit':None,'brace':None},BD,BD,'bere',{},{},hatc='#15161a')
    W['xf_tnk']=N({**fr,'dbl':None,'skirt':(.66,0,.06),'kit':None,'brace':None,'putt':None},'#4b3524',FK,'tkfr',{},{},hatc='#5b5a3e',lea15=1,boot=1,bootl=1,wbelt='#3a2414')
    W['xd_tnk']=N({**de,'kit':None,'brace':None,'litz15':None,'pock':None,'skirt':(.92,0,.02)},BK,BK,'fkap',{},{},hatc=BK,collar=BK,strapc=BK,tie15=('#7d8078','#141416'),shoe15=1)
    W['xu_tnk']=N({**us,'kit':None,'brace':None,'skirt':(.88,0,.02)},'#8a7a56','#7d7450','tkus',{},{},hatc='#5a4128',earc='#4a3320',hid=1,gait15=None)
    W['xi_tnk']=N({**it,'kit':None,'neckst':None,'pock':None,'putt':None,'skirt':(.72,0,.06)},'#17171a','#434a55','tkit',{},{},hatc='#17161a',lea15=1,boot=1,wbelt='#2a1d14')
    W['xr_tnk']=N({**ru,'kit':None,'gym':None,'strapc':None,'strap2':None,'skirt':(.88,0,.03)},'#40444a','#40444a','tkru',{},{},hatc='#1f1f22',coi15=1,boot=1,bootl=1,wbelt='#4a2f1c')
    W['xj_tnk']=N({**jp,'kit':None,'pock':None,'skirt':(.88,0,.03)},'#8a7d52','#8a7d52','tkjp',{},{},hatc='#7a6c45',coi15=1)
    W['xc_tnk']=N({**cn,'kit':None,'brace':None,'pock':None,'putt':None,'skirt':(.88,0,.03)},'#5b6069','#5b6069','tkru',{},{},hatc='#3a3a36',coi15=1,wbelt='#4a2f1c')
    W['wb_tnk']=N({**C['wb_crw']},'#7a6a48','#7a6a48','brod',{},{},coi15=1); W['wb_tnk'].update(kit13={},brace=None)
    W['wf_tnk']=N({**C['wf_crw'],'kit13':{}},'#2c2118','#7c90a2','adri',{},{},lea15=1,wbelt='#3a2414')
    W['wd_tnk']=N({**C['wd_crw'],'kit13':{},'brace':None},'#6e6a5a','#6e6a5a','tkde',{},{},hatc='#3a2a1c',coi15=1)
    W['wu_tnk']=N({**C['wu_crw'],'kit13':{},'brace':None},'#6b6142','#6b6142','brod',{},{},jerk='#5c4326')
    W['wr_tnk']=N({**C['wr_crw'],'kit13':{}},'#19181a','#19181a','lcap',{},{},hatc='#19181a',lea15=1,boot=1,bootl=1)
    for q in W.values():
        q['n13']=1; q['n15']=1; q['kit13']=q.get('kit13') or {}
        for a in[a for a,v in q.items() if v is None and a not in('lapel',)]: q.pop(a)
    C.update(W)
def paint_(g,c):
    if not c.get('n15'): return
    k=c['hat']; mk,put,ed,cloth,hx,ss,fbm,seg,dots=[g[q] for q in('mk','put','ed','cloth','hx','ss','fbm','seg','dots')]; x,y,z,P,N_,H,ax,fr,mid,fine,big,xx,yy=[g[q] for q in('x','y','z','P','N','H','ax','fr','mid','fine','big','xx','yy')]; S1=lambda a:a[...,None]; hy=y-HC[1]; hz=z-HC[2]; fz=hz>0; ah=np.arctan2(x,hz); T=mk('torso'); K=c.get('kit15') or {}; nk,nb=g['neckm'](T,x,y,z); B_=T&~nk; hc=c.get('hatc','#5d563c'); ht=mk('hat','brim'); grit=fbm(xx*900,yy*900,2,s=91)-.5
    skin=hx('#a87a5e' if c.get('tone')!=2 else '#a5784f')
    STEEL=('m42','m1h','m33','m33b','ssh','t90','para15','adr26','brdn')
    def blot(cols,sc,m,P3,ang=0.,streak=0.):
        """迷彩：1 笔刷形 2 碎片形 3 大块锯齿"""
        kind=cols[3]; X,Y,Z=P3[...,0],P3[...,1],P3[...,2]; a=np.arctan2(X,Z+.02)*.17+np.where(np.abs(X)>.20,X*.9,0)
        if kind==1: q1=fbm(a*9+7,Y*22,3,s=41)-.5; q2=fbm(a*8+31,Y*19+5,3,s=43)-.5; m1=ed(-(q1-.055),.008); m2=ed(-(q2-.060),.008)
        elif kind==2:
            cell=lambda s,r,g1,g2:(lambda u,v:(np.sin(np.floor(u*g1+.35*np.floor(v*g2)+s)*12.9898+np.floor(v*g2+.4*np.floor(u*g1*.5))*78.233+s*3.1)*43758.5453)%1<r)(a*.80+Y*.60,-a*.55+Y*.83); m1=(cell(1.,.40,17,21)|cell(3.7,.16,31,27))*1.; m2=((cell(5.3,.26,15,24)|cell(8.9,.10,36,22))&(m1<.5))*1.
        else: q1=np.sin(a*26+np.sin(Y*40)*.5)+np.sin(Y*17+2)*.9+.6*np.sign(np.sin(Y*150+a*90))*.35; m1=ed(-(q1-.75),.05); q2=np.sin(a*21+3+np.sin(Y*33)*.6)+np.sin(Y*19+5)*.9+.2*np.sign(np.sin(Y*140-a*70)); m2=ed(-(q2-.95),.05)
        put(m,cloth(cols[1]),m1,rough=.95); put(m,cloth(cols[2]),m2*(1-m1*.6),rough=.95)
    if c.get('cam15'):
        cm=c['cam15']; ms=mk('torso','armL','armR','skirt')|(mk('legL','legR') if cm[4] else False); blot(cm,1,ms&~nk,P)
        put(B_&fr,cloth(cm[0])*.45,ed(np.abs(x-.006)-.0016,.001)*(y>1.02)*(y<1.42)) # 前襟
        for e in('pch13',): pass
        # 重画压在罩衣上的背带腰带
        br=c.get('brace')
        if br: bc=hx(br)*S1(1+.14*mid+.10*fine); f_=np.abs(ax-.100+.030*ss(1.34,1.02,y)); b_=np.minimum(seg(x,y,(.085,1.42),(-.095,1.02)),seg(x,y,(-.085,1.42),(.095,1.02))); wd=.021 if c.get('web13') else .0125; d=np.where(fr,f_,b_); put(B_,bc,ed(d-wd,.0015)*(y>1.02),rough=.9 if c.get('web13') else .55,h=2.4)
        put(T,hx(c.get('wbelt','#3a2a1c')),ed(np.abs(y-1.005)-.021,.0015),rough=.6,h=2.)
    if c.get('band15'): # 斜挎的布子弹带：一格一格
        f_=seg(x,y,(.095,1.41),(-.150,1.0)); b_=seg(x,y,(.085,1.42),(-.150,1.0)); d=np.where(fr,f_,b_); put(B_,hx(c['band15'])*S1(1+.15*mid),ed(d-.026,.0015)*(y>1.02),rough=.93,h=3.); put(B_,hx(c['band15'])*.5,ed(d-.026,.0015)*(np.abs((y*17)%1-.5)>.45)*(y>1.02)); put(B_,hx(c['band15'])*.55,ed(np.abs(d-.026)-.0014,.001)*(y>1.02))
    # ---- 钢盔 ----
    if k in STEEL:
        m=ht|mk('crst13'); put(m,hx(hc)*S1(1+.14*mid+.20*grit+.12*big),1.,rough=.80,metal=0); H[:]=H+m*grit*1.5
        if c.get('hcam15')==1: blot(('#6b6a48','#4e5a38','#6b4a30',2),1,m,P-HC+np.array([0,1.2,0]))
        if c.get('hcam15')==2: blot(('#7a7350','#4a5a35','#5e4a2e',1),1,m,(P-HC)*1.0+np.array([0,1.2,0])); H[:]=H+m*(fbm(xx*90,yy*90,2,s=7)-.5)*5
        if c.get('net15'): # 伪装网：斜网格，插几条布片
            u=ah*.11; q=np.minimum(np.abs(((u+hy)*62)%1-.5),np.abs(((u-hy)*62)%1-.5)); put(m,hx(hc)*.52,ed(q-.075,.03)*.85,rough=.95,h=1.6); r=fbm(ah*3.1,hy*46,3,s=17)-.5; put(m,hx('#5d6a3c'),ed(-(r-.15),.02)*.8,rough=.97,h=2.); put(m,hx('#6b5230'),ed((r+.17),.02)*.8,rough=.97,h=2.)
        put(m,hx('#7a6a4c')*S1(1+.3*mid),np.clip((big+.10)*1.6,0,.30),rough=.92)
        if k=='adr26': put(mk('hat'),hx(hc)*.55,ed(np.abs(hy+.024)-.0022,.0015)); q=np.minimum(np.hypot(x,hy-.028)-.016,9); put(mk('hat')&fz,hx(hc)*1.3,ed(q,.0015),rough=.6,h=3.)
        hd=mk('head'); sd=np.where(ax>.030,seg(z,y,(.030,1.60),(.092,1.468)),np.abs(z-.092)+9*(y>1.478)); put(hd,hx('#5a4a30' if c.get('web13') else '#33241a'),ed(sd-.0052,.0012),rough=.6,h=1.2)
        if c.get('sun15')==2: # 德式钢盔左侧的青天白日徽
            q=np.hypot(hz-.012,hy-.040); L=mk('hat')&(x>.05); put(L,hx('#d8d8d2'),ed(q-.0165,.001)); put(L,hx('#24408a'),ed(q-.0150,.001)); put(L,hx('#dedbd0'),ed(q-.0062,.001)); r=np.arctan2(hy-.040,hz-.012); put(L,hx('#dedbd0'),ed(q-.0125,.001)*(q>.0074)*(np.abs((r/(2*np.pi)*12)%1-.5)<.26*(1-np.clip((q-.0074)/.0052,0,1))+.02))
        if c.get('star15') in(2,3): # 日本：盔前五角星 / 锚
            r=np.hypot(x,hy-.030); a_=np.arctan2(x,hy-.030); st=r*np.cos((a_+np.pi/5)%(2*np.pi/5)-np.pi/5)/.0092*1.0; sr=.0115*np.cos(np.pi/5*1)/np.cos(((a_)%(2*np.pi/5))-np.pi/5)
            five=r-(.0060+.0070*np.abs(((a_/(2*np.pi/5))%1)-.5)*2)
            put(mk('hat')&fz,hx('#a8925a'),ed(five if c['star15']==2 else np.minimum(np.maximum(ax-.0018,np.abs(hy-.030)-.013),np.minimum(np.abs(np.hypot(x,hy-.028)-.010)+9*(hy>.024),np.hypot(x,hy-.043)-.0035)),.001),rough=.5,metal=.4,h=2.)
    # ---- 布帽 ----
    if k in('pilo','cnc','fkap','t90c','bere','ush'):
        put(mk('hat','flp13'),cloth(hc),1.,rough=.95,metal=0); put(mk('visor'),cloth(hc)*.86,1.,rough=.85,metal=0); put(mk('flp13'),hx(hc)*.62,ed(ax-.0014,.001)*fz*(k!='pilo'))
        if k in('cnc','fkap'): put(mk('flp13')&fz,hx('#6a604a'),ed(np.hypot(ax-.009,hy+.004)-.0045,.001),rough=.5,h=2.)
        if k=='t90c': put(mk('cape15'),cloth(hc)*1.03,1.,rough=.95,metal=0); put(mk('hat'),hx('#3a2414'),ed(np.abs(hy+.020)-.0042,.001)*(np.abs(ah)<1.5),rough=.5,h=1.4)
        if k=='bere': put(mk('hat'),hx('#15110e'),ed(np.abs(hy+.001)-.0040,.001),rough=.6); put(mk('hat')&fz,hx('#b8a050'),ed(np.hypot(ah*.1+.045,hy-.022)-.009,.001),rough=.4,metal=.7,h=2.)
        if k=='ush': st=fbm(xx*190,yy*190,3,s=5)-.5; m=mk('flp13'); put(m,hx(c.get('furc','#6e675c'))*S1(1+1.0*st+.4*mid),1.,rough=.98,metal=0); H[:]=H+m*st*9; put(m&fz,hx('#a8281f'),ed(np.hypot(x,hy-.012)-.010,.001),rough=.5,h=2.)
        if c.get('star15')==1: a_=np.arctan2(x,hy-.028); r=np.hypot(x,hy-.028); put(mk('hat','flp13')&fz,hx('#a8281f' if k=='pilo' else '#b89a4a'),ed(r-(.0055+.0070*np.abs(((a_/(2*np.pi/5))%1)-.5)*2),.001),rough=.5,h=2.)
    if k in('tkus','tkru','tkit','tkfr','tkjp','tkde','lcap'): # 坦克兵盔
        lea=k in('tkit','tkde','lcap','tkus'); r_=.42 if k in('tkit','lcap') else .60 if k=='tkus' else .62 if k=='tkfr' else .95
        put(mk('hat','brim','crst13','visor'),hx(hc)*S1(1+.16*mid+.12*fine+.10*big),1.,rough=r_,metal=0); put(mk('flp13'),hx(c.get('earc',hc))*S1(1+.18*mid+.10*fine),1.,rough=.55 if lea else .95,metal=0); put(mk('pad15'),hx(c.get('padc',hc))*S1(1+.16*mid+.14*fine),1.,rough=.55 if lea or k=='tkfr' else .95,metal=0)
        put(mk('flp13'),hx(c.get('earc',hc))*.55,ed(np.abs((hy+.02)*70%1-.5)-.03,.02)*.25)
        if k=='tkus': # 一排排透气孔、皮条接缝
            q=np.hypot(((ah*.11)*42)%1-.5,((hy+.004)*36)%1-.5); put(mk('hat'),hx('#1c130c'),ed(q-.17,.03)*(hy>.010)*(hy<.088),rough=.9); put(mk('hat'),hx('#4a3320'),ed(np.abs(x)-.0055,.0015),rough=.6,h=1.5); put(mk('hat'),hx('#4a3320'),ed(np.abs(hy+.010)-.007,.0015),rough=.6,h=1.5); q=np.hypot(hz+.012,hy+.052); put(mk('flp13'),hx('#1c1a18'),ed(q-.022,.002),rough=.6,h=2.5)
        if k=='tkru': q=np.hypot(hz+.010,hy+.055); put(mk('flp13'),hx(hc)*1.25,ed(q-.024,.003),h=3.); H[:]=H+mk('hat')*(np.sin(x*300)*.8)
        if k=='tkfr': put(mk('pad15'),hx('#4a2e1a')*S1(1+.2*mid),1.,rough=.55); q=np.hypot(x,hy-.036); put(mk('hat')&fz,hx('#8a7a4a'),ed(q-.012,.001),rough=.5,metal=.5,h=2.)
        if k=='tkjp': a_=np.arctan2(x,hy-.034); q=np.hypot(x,hy-.034); put(mk('hat')&fz,hx('#b89a4a'),ed(q-(.0060+.0075*np.abs(((a_/(2*np.pi/5))%1)-.5)*2),.001),rough=.5,h=2.); put(mk('hat'),hx(hc)*.62,ed(np.abs(x)-.0014,.001))
        if k=='tkit': put(mk('hat'),hx(hc)*.5,ed(np.abs(np.abs((ah/(2*np.pi)*6)%1-.5)-.5)*.1-.0016,.001),rough=.6)
        if k=='lcap': put(mk('visor'),hx('#0d0c0c'),1.,rough=.28,metal=0); q=np.hypot(x/.011,(hy-.0)/.0145); put(mk('hat')&fz,hx('#c9b88a'),ed(q-.8,.1),h=2.)
        hd=mk('head'); sd=np.where(ax>.030,seg(z,y,(.030,1.60),(.092,1.468)),np.abs(z-.092)+9*(y>1.478)); put(hd,hx('#33241a'),ed(sd-.0060,.0012),rough=.6,h=1.2)
    if c.get('lea15'): # 皮夹克：发亮的皱褶
        m=mk('torso','armL','armR','skirt')&~nk; w_=fbm(xx*60,yy*26,3,s=63)-.5; put(m,cloth(c['coat'])*S1(1+.9*np.clip(w_,-.3,.5)),1.,rough=.46,metal=0); H[:]=H+m*w_*6; put(B_&fr,cloth(c['coat'])*.4,ed(np.abs(x-.020)-.0016,.001)*(y>1.02))
        if c.get('wbelt'): put(T,hx(c['wbelt']),ed(np.abs(y-1.005)-.021,.0015),rough=.6,h=2.)
    if c.get('coi15'): # 连身工装：一条长拉链或一排扣，腰带勒住
        put(B_&fr,cloth(c['coat']),ed(ax-.016,.002)*.96,rough=.94,metal=0); put(B_&fr,cloth(c['coat'])*.55,ed(np.abs(ax-.017)-.0012,.001)*(y>.95)*(y<1.39)); put(mk('skirt','legL','legR')&fr,cloth(c['coat'])*.6,ed(ax-.0014,.001)*(y>.86)); q=np.maximum(np.abs(ax-.082)-.036,np.abs(y-1.245)-.040); put(B_&fr,cloth(c['coat'])*.58,ed(np.abs(q)-.0014,.001)); put(T,hx(c.get('wbelt','#3a2a1c')),ed(np.abs(y-1.005)-.021,.0015),rough=.6,h=2.)
    if c.get('sun15')==1: # 帽徽：青天白日
        yc=.030 if k!='offc' else .018; q=np.hypot(x,hy-yc); L=mk('hat')&fz; put(L,hx('#dedbd0'),ed(q-.0140,.001),rough=.4,h=2.); put(L,hx('#24408a'),ed(q-.0126,.001),rough=.4); r=np.arctan2(hy-yc,x); put(L,hx('#e4e0d4'),ed(q-.0052,.001)); put(L,hx('#e4e0d4'),ed(q-.0108,.001)*(q>.0062)*(np.abs((r/(2*np.pi)*12)%1-.5)<.25*(1-np.clip((q-.0062)/.0048,0,1))+.02))
    if k=='offc' and c.get('stiff15'): # 德国军官：黑漆皮檐，银饰绳，黑白红帽徽（不画纳粹徽）
        put(mk('visor'),hx('#0d0c0c'),1.,rough=.25,metal=0); put(mk('hat')&fz,hx('#b8b8b0'),ed(np.abs(hy+.017)-.0035,.001)*(np.abs(ah)<1.3)*(np.abs((ah*30)%1-.5)<.4),rough=.45,metal=.6,h=2.); q=np.hypot(x,hy-.004)
        for rr,cl in((.0085,'#17130f'),(.0062,'#d8d4c8'),(.0034,'#a8281f')): put(mk('hat')&fz,hx(cl),ed(q-rr,.001))
    # ---- 衣裤 ----
    if c.get('tie15') and not c.get('open13'): # 翻领，衬衣领带
        sc,tc=c['tie15']; w=np.clip((y-1.255)/.145,0,1)*.052; m=B_&fr&(y>1.25); put(m,hx(sc)*S1(1+.05*fine),ed(ax-w,.0015),h=-1.); put(m,hx(tc),ed(ax-.012,.0015)*(y>1.26)); put(m,cloth(c['coat'])*1.06,ed(np.abs(ax-w-.017)-.017,.002),h=1.6); put(m,cloth(c['coat'])*.55,ed(np.abs(ax-w-.034)-.0014,.001)+ed(np.abs(ax-w)-.0014,.001)); put(mk('collar')|nk,hx(sc),1.,rough=.9); put((mk('collar')|nk)&(z>.03),hx(tc),ed(ax-.010,.001))
    if c.get('neck15'): put(B_&fr&(y>1.13),skin,ed(ax-np.clip((y-1.170)/.24,0,1)*.060,.002),h=-1.,rough=.6); w=np.clip((y-1.170)/.24,0,1)*.060; put(B_&fr&(y>1.17),cloth(c['coat'])*1.06,ed(np.abs(ax-w-.016)-.016,.002),h=1.4); put(B_&fr&(y>1.17),cloth(c['coat'])*.55,ed(np.abs(ax-w-.033)-.0013,.001)+ed(np.abs(ax-w)-.0013,.001)); put(mk('collar')|nk,skin,ed(ax-.050,.002)*(z>.0),rough=.6)
    if c.get('litz15'): # 德国领章
        C0=mk('collar')|nk; put(C0&(z>.02),hx('#8a8f84'),ed(np.minimum(np.abs(np.abs(y-1.415)-.0055)-.0028,9)+9*(np.abs(ax-.036)>.016),.001),rough=.8,h=.8)
    if c.get('quilt15'): # 棉袄棉裤：一道道绗线
        m=mk('torso','armL','armR','legL','legR','skirt')&~nk; th=np.where(mk('armL','armR'),np.arctan2(y-1.36,z)*.05,np.arctan2(x,z)*.16); q=np.abs((th*26)%1-.5); put(m,cloth(c['coat'])*.52,ed(q-.045,.03)*.8); H[:]=H+m*(np.clip(q*2,0,1)-.5)*9; put(B_&fr,cloth(c['coat'])*.45,ed(np.abs(x-.006)-.0016,.001)*(y>1.02)); put(T,hx(c['wbelt']),ed(np.abs(y-1.005)-.021,.0015),rough=.6,h=2.)
    if c.get('gait15'): # 帆布短绑腿
        sh=mk('legL','legR','shoeL','shoeR','bootL','bootR'); m=sh&(y>.075)&(y<.262); put(m,hx(c['gait15'])*S1(1+.14*mid+.10*fine),1.,rough=.95,h=2.); put(m,hx(c['gait15'])*.5,ed(np.abs((y*34)%1-.5)-.07,.03)*(ax>.12)*.8); put(sh,hx(c['gait15'])*.55,ed(np.abs(y-.262)-.002,.0012)+ed(np.abs(y-.076)-.002,.0012)); put(mk('shoeL','shoeR')&(y<.075),hx('#3a2618')*S1(1+.3*mid),1.,rough=.7)
    if c.get('short15'): # 短裤、长筒袜
        lg=mk('legL','legR'); put(lg&(y<.585),skin*S1(1+.05*mid),1.,rough=.6,h=-2.); put(lg&(y<.42),hx(c['hosec'])*S1(1+.10*fine),1.,rough=.95,h=1.); put(lg,hx(c['hosec'])*.7,ed(np.abs(y-.415)-.014,.001)); put(lg,cloth(c['trou'])*.5,ed(np.abs(y-.588)-.003,.0015)); fa=mk('armL','armR'); el=np.minimum(np.linalg.norm(P-RJ[BI['farmL']],axis=-1),np.linalg.norm(P-RJ[BI['farmR']],axis=-1))
    if c.get('sandal15'): # 布鞋草鞋
        sh=mk('shoeL','shoeR'); put(sh,hx('#6b5a3a')*S1(1+.16*np.sin(yy*2600)+.3*mid),1.,rough=.97)
    if c.get('cpk15'): # 跳伞服大口袋
        for s,sx in(('L',1),('R',-1)): m=mk('leg'+s); q=np.maximum(np.abs(z-.0)-.062,np.abs(y-.63)-.080); put(m&(sx*x>.10),cloth(c['trou'])*.55,ed(np.abs(q)-.0016,.001)); put(m&(sx*x>.10),cloth(c['trou'])*.6,ed(np.abs(y-.685)-.0016,.001)*(np.abs(z)<.062)); H[:]=H+(m&(sx*x>.10))*ed(q,.004)*5
    if c.get('flag15'): # 右臂上的国旗
        m=mk('armR'); q=np.maximum(np.abs(z+.012)-.030,np.abs(y-1.315)-.020); sel=m&(x<-.17); st=(np.floor((y-1.295)/.0031)%2)==0; put(sel,np.where(S1(st),hx('#a8281f'),hx('#d8d4c8')),ed(q,.001)); put(sel,hx('#24305a'),ed(np.maximum(np.abs(z-.004)-.013,np.abs(y-1.324)-.011),.001))
    # ---- 身上带的 ----
    web=c.get('web13'); pc=web or c.get('pchc') or c.get('wbelt','#3a2414'); m=mk('pch15')
    if m.any(): put(m,hx(pc)*S1(1+.16*mid+(.14*np.sin(yy*3400) if web else .08*fine)),1.,rough=.92,metal=0); put(m,hx(pc)*.5,ed(np.abs(y-(1.105 if K.get('bren') else 1.012))-.0016,.0012)*(np.abs(N_[...,1])<.5)*.8)
    put(mk('bag15'),hx(web or '#7d7452')*S1(1+.20*mid+.12*fine),1.,rough=.95,metal=0); put(mk('bag15'),hx(web or '#7d7452')*.5,ed(np.abs(y-1.235)-.002,.0015)+ed(np.abs(ax-.060)-.007,.0015)*.7)
    q=mk('rol15'); put(q,hx('#6b6a48')*S1(1+.2*mid),1.,rough=.96,metal=0); (blot(('#7a7352','#4e5a38','#6b4a30',2),1,q,P) if q.any() else 0)
    m=mk('brst15'); put(m,hx('#59603f')*S1(1+.16*mid+.2*grit),1.,rough=.50,metal=.35); put(m,hx('#2f3422'),ed(np.abs(np.abs(x)-.085*np.clip((y-1.0)/.2,.4,1))-.0025,.002)*(y>1.01)*.7,h=1.5); put(m,np.array([.34,.34,.33]),np.clip((grit-.30)*5,0,.6),rough=.4,metal=.8)
    m=mk('swd15'); put(m,hx('#b9bcc0' if K.get('dao') else '#5b5a3c')*S1(1+.12*mid),1.,rough=.34 if K.get('dao') else .7,metal=.85 if K.get('dao') else 0)
    put(mk('net15'),hx('#a8281f' if K.get('dao') else '#4a3a26')*S1(1+.25*np.sin(yy*2600)),1.,rough=.9,metal=0)
