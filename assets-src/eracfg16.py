"""第十六批兵种：冷战。1960 年代 va 美 vb 英 vr 苏 vc 中 vn 越（北越正规军与南方游击队）；1980 年代 za 美 zb 英 zr 苏 zc 中。
_rif 步兵 _crw 炮手机枪手 _hq 军官 _tnk 坦克兵 _plt 直升机机组 _jet 喷气机飞行员，其余是各国有代表性的兵种；另补一战、二战的飞行员。兵器由游戏另外挂到手上。"""
import numpy as np
from man import *
from era2 import *
import era5 as E5,eracfg5 as C5,eracfg2 as C2,eracfg13 as C13,eracfg15 as C15
from eracfg5 import C_
bx=C13.bx; bell=C15.bell
HAT16={'m1c','pasgt','mk4t','mk6','gk80','ssh60','pith16','boon','jiefang','pcap','pana','cvc','tkvn','sph','hgu','zsh','fly','bere16','par16'}
_hat=E5.hat6; E5.HAT6|=HAT16; E5.hat6=lambda k,c:hat16(k,c) if k in HAT16 else _hat(k,c)
C5.HATD5.update({k:(.115,.13) for k in HAT16}); C5.HATD5.update({'pith16':(.12,.16),'boon':(.10,.18),'bere16':(.09,.14),'sph':(.13,.15),'hgu':(.13,.15),'zsh':(.13,.15),'pana':(.10,.17)})
X16=(dict(vst16=320,pch16=200,bag16=200,vis16=90,msk16=110,scf16=130,gog16=130,ear16=130,gre16=110),dict(vst16=90,pch16=70,bag16=64,vis16=40,msk16=34,scf16=40,gog16=30,ear16=24,gre16=40),dict(vst16=26,pch16=18,bag16=16,vis16=14,msk16=8,scf16=10,gog16=8,ear16=6,gre16=12))
def out(V,F):
    """让面朝外：按到中心的方向判断，反了就翻"""
    c=V.mean(0); q=sum(float(np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]])@(V[f].mean(0)-c)) for f in F if len(f)>2); return F if q>0 else [f[::-1] for f in F]
def hat16(k,c):
    P=[]; fr=lambda a:max(0,math.cos(a)); bk=lambda a:max(0,-math.cos(a)); sd=lambda a:abs(math.sin(a))
    if k=='m1c': # M1 盔加迷彩布罩：锅体略胖一圈，布罩边缘打褶
        P+=bell([(.1095,-.022),(.1120,-.012),(.1138,.014),(.1118,.046),(.1015,.077),(.077,.101),(.041,.113),(0,.116)],lambda a:.007+.019*fr(a)**2.2+.007*bk(a)**2+.003*sd(a),lambda a:.004+.010*sd(a)+.005*fr(a))
    elif k=='pasgt': # 1983 年起的凯夫拉盔：前檐短而平，两侧往下包到耳朵，颈后外张
        def side(a): b=abs(a); t=min(max((b-.62)/.40,0),1); return t*t*(3-2*t)
        P+=bell([(.1105,.004),(.1130,.020),(.1135,.044),(.1070,.076),(.087,.101),(.050,.117),(0,.121)],lambda a:.008+.016*fr(a)**3+side(a)*(.006+.012*bk(a)**1.3),lambda a:.022+.042*side(a)+.010*side(a)*bk(a))
    elif k=='mk4t': # 英国 Mk IV “龟壳”盔：圆而深，四周一圈短沿
        P+=bell([(.1085,-.018),(.1110,-.006),(.1120,.018),(.1095,.050),(.099,.079),(.075,.102),(.040,.114),(0,.117)],lambda a:.013+.006*fr(a)+.004*sd(a),lambda a:.012+.006*sd(a))
    elif k=='mk6': # 英国 Mk 6 尼龙盔（1985）：护耳低，额前平
        def side(a): b=abs(a); t=min(max((b-.70)/.35,0),1); return t*t*(3-2*t)
        P+=bell([(.1110,.002),(.1135,.018),(.1140,.044),(.1075,.077),(.087,.103),(.050,.119),(0,.123)],lambda a:.004+.006*fr(a)**2+side(a)*.006,lambda a:.020+.044*side(a))
    elif k in('gk80','ssh60'): # 苏联 60/68 式、中国 80 式钢盔：近似半球，前沿略翘
        s=1. if k=='ssh60' else .985
        P+=bell([(.1090*s,-.020),(.1108*s,-.006),(.1108*s,.018),(.1075*s,.050),(.0955*s,.080),(.071*s,.102),(.037*s,.113),(0,.116)],lambda a:.007+.010*fr(a)**2+.006*sd(a),lambda a:.013+.011*sd(a)+.005*bk(a))
    elif k=='pith16': # 越南人民军的软木盔：低圆顶、宽沿斜着往下压
        P+=dome('hat',[(.103,-.012),(.110,-.010),(.1115,.016),(.1065,.044),(.092,.068),(.064,.084),(.018,.091),(.012,.099),(0,.100)],30)+C13.brim13(lambda u,v:(lambda a:(math.sin(a)*(.110+.058*v)*.93,-.006-.034*v**1.2-.006*v*abs(math.cos(a)),math.cos(a)*(.110+.066*v)*1.09))(u*2*math.pi-math.pi),46)
    elif k in('boon','pana'): # 软檐丛林帽（美、英、越）；苏联的南方巴拿马帽帽檐更硬、更宽
        w=.056 if k=='boon' else .062
        P+=dome('hat',[(.096,-.012),(.1025,-.012),(.1030,.014),(.1005,.046),(.093,.066),(.060,.074),(0,.072)],26)+C13.brim13(lambda u,v:(lambda a:(math.sin(a)*(.1025+w*v)*.93,-.010-(.026 if k=='boon' else .012)*v+(.010*math.sin(a*3+.6) if k=='boon' else .004*math.cos(2*a))*v,math.cos(a)*(.1025+w*v)*1.09))(u*2*math.pi-math.pi),44)
    elif k=='jiefang': # 解放帽：软圆顶，一圈帽墙，短帽舌
        P+=dome('hat',[(.094,-.022),(.1005,-.022),(.1015,.008),(.1050,.022),(.1070,.034),(.100,.050),(.070,.062),(0,.060)],28); V=P[0].V; t=np.clip((V[:,1]-HC[1])/.06,0,1); V[:,1]-=.13*t*np.clip(V[:,2]-HC[2],-.03,.12); P[0].V=V; P+=visor(2.3,.099,.046,dip=.024)
    elif k=='pcap': # 美军作训帽：直筒平顶，帽舌
        P+=dome('hat',[(.094,-.022),(.1005,-.022),(.1010,.016),(.0985,.046),(.094,.056),(.060,.060),(0,.058)],26); V=P[0].V; t=np.clip((V[:,1]-HC[1])/.06,0,1); V[:,1]-=.10*t*np.clip(V[:,2]-HC[2],-.03,.12); P[0].V=V; P+=visor(2.1,.098,.052,dip=.022)
    elif k in('bere16','par16'): # 贝雷帽：帽墙低，往右耷拉
        P+=dome('hat',[(.094,-.004),(.1005,-.004),(.1015,.012),(.118,.028),(.123,.042),(.108,.056),(.06,.062),(0,.060)],28); V=P[0].V; q=V-HC; t=np.clip((q[:,1]-.008)/.03,0,1); V[:,1]+=t*.40*q[:,0]; V[:,0]-=t*.014; P[0].V=V
    def cups(r0=.036,x=.104,y=-.030,dz=-.004,d=.020): # 耳罩：半个扁球
        Q=[]
        for sx in(1,-1):
            V,F=lathe([(0,d),(r0*.6,d*.92),(r0*.92,d*.5),(r0,0),(r0,-.012)],14); V=np.c_[sx*(x+V[:,1]),y+V[:,0]*1.18,dz+V[:,2]]+HC; F=out(V,F); Q.append(Part('ear16',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.84,.0,.13,.16)),hd_(V),'misc'))
        return Q
    if k=='cvc': # 美国 DH-132 坦克兵盔：硬壳，耳部鼓出，话筒臂
        import era2 as E2
        q=dome('hat',E2.fine([(.098,-.086),(.106,-.086),(.1120,-.062),(.1125,-.004),(.1125,.034),(.103,.070),(.080,.097),(.043,.112),(0,.116)]),38); V=q[0].V; r=V-HC; g=np.exp(-((r[:,1]+.040)/.034)**2)*np.exp(-((r[:,2]+.004)/.044)**2); V[:,0]+=np.sign(r[:,0])*.014*g; q[0].V=V
        P+=E2.inner(E2.faceop(E2.snug(q,.006),.069,1.588,None,2.5),-.03); P+=boom()
    elif k=='tkvn': # 单层夏用坦克帽（中、越）：三道棱、护耳
        P+=cowl([(.094,-.108),(.0995,-.108),(.1025,-.066),(.105,-.024),(.1060,.006),(.1030,.040),(.093,.067),(.069,.088),(.036,.099),(0,.101)])
        for x0 in(-.042,0,.042): P+=plume([(x0*1.05,-.004,.112-abs(x0)*.35),(x0*1.05,.044,.104-abs(x0)*.3),(x0,.086-abs(x0)*.28,.068),(x0,.105-abs(x0)*.34,.010),(x0,.092-abs(x0)*.3,-.056),(x0*1.05,.048,-.102+abs(x0)*.3),(x0*1.05,-.010,-.112+abs(x0)*.35)],[(.012,.011)]*7,'pad15',SC_,7)
        P+=plume([(-.096,.000,.040),(-.060,.004,.096),(0,.006,.114),(.060,.004,.096),(.096,.000,.040)],[(.012,.011)]*5,'pad15',SC_,7)
    elif k in('sph','hgu','zsh'): # 飞行头盔：大圆壳、耳部鼓包、前面的面罩；喷气机的再加氧气面罩
        import era2 as E2
        q=dome('hat',E2.fine([(.099,-.098),(.108,-.098),(.1150,-.074),(.1165,-.030),(.1185,.018),(.1130,.058),(.095,.091),(.060,.113),(.024,.121),(0,.122)]),38); V=q[0].V; r=V-HC; g=np.exp(-((r[:,1]+.045)/.036)**2)*np.exp(-((r[:,2]+.004)/.046)**2); V[:,0]+=np.sign(r[:,0])*.012*g; q[0].V=V # 两耳处鼓出来
        P+=E2.inner(E2.faceop(E2.snug(q,.006),.069,1.603,None,2.5),-.03)
        P+=vis(c.get('visd',1))
        if c.get('mask16'): P+=mask()
        else: P+=boom()
    elif k=='fly': # 皮飞行帽：贴头，护耳，风镜推在额上或戴着
        P+=cowl([(.093,-.104),(.0975,-.104),(.1005,-.066),(.1035,-.028),(.1045,.004),(.1015,.040),(.091,.066),(.067,.087),(.035,.097),(0,.099)])+cups(.024,.1015,-.046,-.004,.012)
        up=c.get('gogu',0); y0=.040 if up else -.045; z0=.121 if up else .116
        for sx in(1,-1):
            V,F=lathe([(0,.012),(.022,.010),(.027,.004),(.029,-.006)],12); R=rodr((0,1,0),sx*.34)@rodr((1,0,0),math.pi/2-(.35 if up else .04)); V=V@R.T+HC+np.array([sx*.034,y0,z0-.012]); F=out(V,F); P.append(Part('gog16',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.84,.17,.13,.16)),hd_(V),'misc'))
        P+=plume([(math.sin(a)*.1090*.94,y0-.004*math.cos(a),math.cos(a)*.1090*1.08) for a in np.linspace(.62,2*math.pi-.62,15)],[(.003,.011)]*15,'pad15',SC_,6)
        if c.get('mask16'): P+=mask()
    dy={'m1c':-.012,'ssh60':-.012,'gk80':-.012,'mk4t':-.010}.get(k,0)
    if dy:
        for q in P: q.V[:,1]+=dy
    return joinp(P)
def vis(dn): # 深色护目面罩：dn 放下遮住眼睛，否则推在额上
    y0,h=(.022,.078) if dn else(.082,.060); r0=.1222 if dn else .1225
    return sheet('vis16',lambda u,v:(lambda a,q:(math.sin(a)*r0*q*.93,y0-h*v-.006*math.sin(a)**2,math.cos(a)*r0*q*1.09))((u-.5)*2.25,(1.0-(.10*(1-v) if not dn else .0))),18,6,'misc',(.70,.0,.13,.16),hd_,T=pl)
def mask(): # 氧气面罩和软管
    P=[]; V,F=lathe([(0,.040),(.020,.038),(.035,.026),(.044,.006),(.046,-.022)],14); R=rodr((1,0,0),math.pi/2+.35); V=V*np.array([1,1,1.15])@R.T+HC+np.array([0,-.078,.100]); F=out(V,F); P.append(Part('msk16',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.70,.17,.13,.16)),hd_(V),'misc'))
    pts=[HC+np.array(q) for q in((0,-.096,.120),(.012,-.150,.128),(.040,-.215,.150),(.070,-.300,.158))]; V,F=tubeg(pts,.0125,8); W=np.clip((V[:,1]-(HC[1]-.24))/.12,0,1)[:,None]; P.append(Part('msk16',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.70,.17,.13,.16)),hd_(V)*W+one('chest',len(V))*(1-W),'misc')); return P
def boom(): V,F=tubeg([HC+np.array(q) for q in((.104,-.050,.020),(.092,-.082,.075),(.030,-.090,.108),(.006,-.090,.112))],[.0035,.0035,.0035,.008],6); return[Part('msk16',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.70,.17,.13,.16)),hd_(V),'misc')]
def extra(c):
    P=[]; k=c.get('kit16')
    if not k: return P
    PS=(.40,.36,.28,.16); BS=(0,.36,.38,.40); VS=(.40,.0,.28,.34)
    if k.get('vest'): # 防弹背心：前后两片，肩上搭过去，腋下留口
        wc=lambda V:(lambda t:one('spine',len(V))*(1-t)+one('chest',len(V))*t)(np.clip((V[:,1]-1.08)/.16,0,1)[:,None])
        top=1.405; lo=.985 if k['vest']==1 else 1.02
        def f(s):
            def g(u,v):
                y=lo+(top-lo)*v; a=(u-.5)*2*(1.62-.62*max(0,(v-.58)/.42)**.8); r=1+.05*math.sin(v*3.1); th=np.clip((y-1.30)/.12,0,1)
                return (math.sin(a)*(.196*r-.040*th),y,s*math.cos(a)*(.150+.030*math.sin(v*2.7)-(.030 if s>0 else .022)*th)+(.014 if s>0 else -.014))
            return g
        P+=sheet('vst16',f(1),18,14,'misc',VS,wc); P+=sheet('vst16',(lambda h:lambda u,v:h(1-u,v))(f(-1)),18,14,'misc',VS,wc)
        for sx in(1,-1): P+=sheet('vst16',lambda u,v,sx=sx:(sx*(.070+.066*(u if sx>0 else 1-u)),1.400+.034*math.sin(v*math.pi)-.05*(u if sx>0 else 1-u),(.5-v)*.205-.006),6,8,'misc',(.70,.36,.12,.12),lambda V:one('chest',len(V)))
        if k['vest']==2: P+=plume([(math.sin(a)*.088,1.432-HC[1]+.004*math.cos(a),math.cos(a)*.078-.008) for a in np.linspace(.35,2*math.pi-.35,15)],[(.010,.022)]*15,'vst16',VS,7,lambda V:one('chest',len(V))) if False else []
    if k.get('rig'): # 56 式胸挂弹袋：三只长弹匣袋居中，两侧各两只小袋，交叉背带
        for x0 in(-.070,0,.070): a=x0/.165; P.append(bx('pch16',(math.sin(a)*.190,1.105,.172*math.cos(a)-.008+.006),(.032,.098,.026),'spine',rodr((0,1,0),a)@rodr((1,0,0),-.03),PS,r=.02))
        for sx in(1,-1):
            for i in range(2): a=.72+i*.30; P.append(bx('pch16',(sx*math.sin(a)*.182,1.085,math.cos(a)*.166-.004),(.022,.050,.018),'spine',rodr((0,1,0),sx*a),PS,r=.04))
    if k.get('akp'): # 苏军皮/帆布四联弹匣包：右前胯；左边小包装桥夹
        P.append(bx('pch16',(-.118,.955,.132),(.062,.086,.036),'hips',rodr((0,1,0),-.72),PS,r=.03)); P.append(bx('pch16',(.120,.985,.128),(.036,.040,.022),'hips',rodr((0,1,0),.74),PS,r=.05))
    if k.get('alice'): # 美军：腰前两只大弹匣包、后臀包、两侧水壶
        for sx in(1,-1): P.append(bx('pch16',(sx*.098,.985,.142),(.044,.066,.032),'hips',rodr((0,1,0),sx*.58),PS,r=.03)); P.append(bx('pch16',(sx*.172,.965,-.050),(.032,.064,.044),'hips',rodr((0,0,1),sx*.05),PS,ax=(2,1),r=.10))
        P.append(bx('bag16',(0,.985,-.170),(.100,.062,.052),'hips',None,BS,r=.05))
    if k.get('p58'): # 英国 58 式：前面两只大弹匣包，后腰两只肾形包加卷起的雨披
        for sx in(1,-1): P.append(bx('pch16',(sx*.108,.990,.136),(.050,.080,.036),'hips',rodr((0,1,0),sx*.62),PS,r=.03)); P.append(bx('bag16',(sx*.072,1.000,-.168),(.066,.080,.050),'hips',rodr((0,1,0),-sx*.16),BS,r=.05))
        V,F=tubeg([(x,.905,-.172) for x in np.linspace(-.13,.13,6)],[.022]+[.038]*4+[.022],10); P.append(Part('bag16',V,F,planar_uv(V,F,'misc',(0,1),sub_=BS),one('hips',len(V)),'misc'))
    if k.get('ruck'): # 背囊：1 小（苏空降 РД-54）、2 大（美 ALICE、中式背包）
        b=k['ruck']; P.append(bx('bag16',(0,1.205,-.198),(.128,.120,.060) if b==1 else(.150,.170,.080),'chest',None,BS,r=.05));
        if b==2:
            for sx in(1,-1): P.append(bx('bag16',(sx*.090,1.135,-.292),(.048,.062,.022),'chest',None,BS,r=.08))
    if k.get('bed'): # 打成方块的被包：中国步兵
        P.append(bx('bag16',(0,1.215,-.196),(.135,.120,.052),'chest',None,BS,r=.05)); V,F=tubeg([(x,1.350,-.190) for x in np.linspace(-.13,.13,6)],[.026]+[.034]*4+[.026],9); P.append(Part('bag16',V,F,planar_uv(V,F,'misc',(0,1),sub_=BS),one('chest',len(V)),'misc'))
    if k.get('gren'): # 腰后四颗木柄手榴弹（中、越）
        for i in range(4): x0=-.075+.05*i; V,F=tubeg([(x0,1.085,-.176),(x0,.985,-.182),(x0,.980,-.182),(x0,.900,-.180)],[.0115,.0115,.0215,.0215],8); P.append(Part('gre16',V,F,planar_uv(V,F,'misc',(0,1),sub_=(0,0,.38,.34)),one('hips',len(V))*.5+one('spine',len(V))*.5,'misc'))
    if k.get('scarf'): # 围在脖子上的格子巾
        P+=plume([(math.sin(a)*.086,1.418-HC[1]+.008*math.cos(a)-.010*max(0,math.cos(a)),math.cos(a)*.080-.002) for a in np.linspace(0,2*math.pi,19)],[(.021,.018)]*19,'scf16',SC_,8)
        for sx in(1,-1): V,F=tubeg([(sx*.012,1.392,.086),(sx*.026,1.330,.142),(sx*.030,1.240,.158)],[(.014,.010),(.022,.008),(.026,.006)],7); P.append(Part('scf16',V,F,planar_uv(V,F,'misc',(0,1),sub_=SC_),one('chest',len(V)),'misc'))
        for q in P:
            if q.name=='scf16' and q.W.shape==(len(q.V),NB): q.W=one('chest',len(q.V))*.65+one('neck',len(q.V))*.35
    if k.get('cant'): # 水壶挂右后腰，短刺刀挂左胯
        V,F=lathe([(0,.074),(.020,.073),(.022,.060),(.044,.050),(.052,.030),(.052,-.050),(.040,-.064),(0,-.066)],14); V=V*np.array([1,1,.62]); V=V@rodr((0,1,0),1.15).T+np.array([-.182,.925,-.055]); F=out(V,F); P.append(Part('bag16',V,F,planar_uv(V,F,'misc',(2,1),sub_=BS),one('hips',len(V)),'misc'))
        V,F=tubeg([(.176,1.000,.020),(.184,.930,.012),(.187,.905,.010),(.194,.790,-.004),(.195,.775,-.005)],[(.009,.013),(.009,.013),(.0075,.014),(.0065,.012),(.003,.006)],7); P.append(Part('dag13',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.72,0,.1,.3)),one('hips',len(V)),'misc'))
    if k.get('surv'): # 飞行员：救生背带、胸前的小包
        for sx in(1,-1): P.append(bx('pch16',(sx*.090,1.235,.150),(.036,.048,.018),'chest',rodr((0,1,0),sx*.42),PS,r=.05)); P.append(bx('pch16',(sx*.120,1.120,.130),(.034,.040,.018),'spine',rodr((0,1,0),sx*.62),PS,r=.05))
    if k.get('mae'): # 一战后到二战的充气救生衣：胸前两道、绕过脖子
        for sx in(1,-1): V,F=tubeg([(sx*.060,1.425,-.040),(sx*.086,1.400,.060),(sx*.080,1.300,.148),(sx*.074,1.180,.160),(sx*.070,1.110,.150)],[(.020,.018),(.030,.022),(.040,.026),(.040,.026),(.026,.016)],9); P.append(Part('bag16',V,F,planar_uv(V,F,'misc',(0,1),sub_=BS),one('chest',len(V)),'misc'))
    return joinp(P)
OG='#646746'; JF='#62663f'; UKG='#66684a'; DPM=('dpm','#8c8058','#4d5b36','#5d412b','#24241d'); DEN=('dpm','#7d7650','#475634','#5f412c','#4a4a35'); WDL=('wood','#8a7a56','#4b5636','#4a3626','#1f2019'); KLM=('klmk','#6d7a4a','#a9a878','#55613a','#6d7a4a'); BUT=('wood','#7e7a4e','#55633a','#5e4a30','#3a4128'); CN8=('wood','#7d8456','#4c5e36','#66523a','#33402a')
def west(C):
    W={}; u=C2.u; b=C_(C2.U_,mud=.9,arm='none',nb=None)
    def N(base,coat,trou,hat,kit=None,k16=None,k15=None,**k): return u(base,coat,trou,hat,'none',kit13=kit or {},kit15=k15 or {},kit16=k16 or {},**k)
    # ---- 美国 1960 年代：热带丛林服（斜兜外穿）、M1 盔加树叶迷彩罩、M1956 编织装具、帆布帮丛林靴；陆战队 M55 防弹背心 ----
    wu='#6d6a48'; us=C_(b,hair='#5b3f26',button='#4f4a34',pipe=JF,hatc='#4a4d33',wbelt=wu,brace=wu,web13=wu,skirt=(.80,0,.045),kit=1,kitc='#5a5a3c',hid=1,pock=1,strapc=JF,jboot=1)
    W['va_rif']=N(us,JF,JF,'m1c',{},dict(alice=1),hcam16=('mitch','#7f7350','#56613a','#5b4028','#3a3a26'),band16=1,roll16=1)
    W['va_mar']=N({**us,'brace':None},JF,JF,'m1c',{},dict(vest=1,alice=1),hcam16=('mitch','#7f7350','#56613a','#5b4028','#3a3a26'),band16=1,vc16='#5d6044',dirt16=1)
    W['va_crw']=N({**us,'kit':None,'brace':None},JF,JF,'m1c',{},{},hatc='#50533a',tee16='#5b5e3e')
    W['va_hq']=N({**us,'kit':None},JF,JF,'boon',dict(bino=1),{},hatc=JF)
    W['va_tnk']=N({**us,'kit':None,'brace':None,'pock':None},OG,OG,'cvc',{},dict(vest=1),hatc='#4c5038',vc16='#5a5c42')
    W['va_plt']=N({**us,'kit':None,'brace':None,'pock':None},OG,OG,'sph',{},dict(vest=1,surv=1),hatc='#4a4e36',visd=1,vc16='#55583c')
    W['va_jet']=N({**us,'kit':None,'brace':None,'pock':None},'#6b6d4c','#6b6d4c','hgu',{},dict(surv=1),hatc='#d9d9d4',visd=1,mask16=1,harn16='#4d5038')
    # ---- 英国 1960 年代：1960 式绿色作战服、Mk IV 盔罩网、58 式装具、高帮绑腿靴；空降兵丹尼森罩衫红贝雷；丛林绿 ----
    w58='#5a5d42'; gb=C_(b,hair='#6b4a2a',button='#4f4a34',pipe=UKG,hatc='#4c5136',wbelt=w58,brace=w58,web13=w58,skirt=(.80,0,.04),kit=1,kitc='#565940',hid=1,pock=1,strapc=UKG,gait15='#5a5a40')
    W['vb_rif']=N(gb,UKG,UKG,'mk4t',{},dict(p58=1),net16=1)
    W['vb_par']=N({**gb,'skirt':(.78,0,.05)},DEN[1],UKG,'par16',{},dict(p58=1),hatc='#6e2a33',cam16=(DEN,0),bdg16='#b9bcc0')
    JG='#56603a'; W['vb_jgl']=N({**gb,'pipe':JG,'strapc':JG,'gait15':None,'jboot':1,'hid':None},JG,JG,'boon',{},dict(p58=1),hatc=JG,neck15=1,roll16=1)
    W['vb_crw']=N({**gb,'kit':None,'brace':None},UKG,UKG,'mk4t',{},{},net16=1)
    W['vb_hq']=N({**gb,'kit':None,'brace':None},UKG,UKG,'offc',dict(bino=1),{},hatc='#6d6142',stache=1)
    W['vb_tnk']=N({**gb,'kit':None,'brace':None,'pock':None,'gait15':None},'#5b5e42','#5b5e42','bere16',{},{},hatc='#17171b',coi15=1,bdg16='#c0c2c4',phn16=1)
    W['vb_plt']=N({**gb,'kit':None,'brace':None,'pock':None,'gait15':None},'#5f6244','#5f6244','sph',{},dict(surv=1),hatc='#4d5038',visd=1,harn16='#3c4030')
    W['vb_jet']=N({**gb,'kit':None,'brace':None,'pock':None,'gait15':None},'#5d6a58','#5d6a58','hgu',{},dict(surv=1),hatc='#c9ccc8',visd=1,mask16=1,harn16='#39423a')
    # ---- 苏联 1960 年代：套头军衣马裤长靴、60 式钢盔；空降兵连身迷彩；黑色的海军步兵 ----
    RK='#857c54'; ru=C_(b,hair='#6b4a2a',button='#6b5a34',pipe=RK,hatc='#535a3b',wbelt='#4a2f1c',brace=None,skirt=(.74,0,.07),kit=1,kitc='#6a6546',gym=1,pchc='#6f6a4a',strapc='#8a2a22',strap2='#8a2a22',boot=1,bootl=1)
    W['vr_rif']=N({**ru,'roll19':None},RK,'#7d7450','ssh60',dict(gas='bag',spade=1),dict(akp=1),bag='#6a6546')
    W['vr_vdv']=N({**ru,'gym':None,'strapc':None,'strap2':None,'brace':'#6b6a4a','web13':'#6b6a4a','wbelt':'#5b3a22'},KLM[1],KLM[1],'par16',{},dict(akp=1,ruck=1),hatc='#3d6aa0',cam16=(KLM,1),bdg16='#b8322a',tel16='#4a7ab8')
    BK='#1d1f24'; W['vr_nav']=N({**ru,'gym':None,'strapc':None,'strap2':None,'pipe':BK},BK,BK,'par16',{},dict(akp=1),hatc='#17181c',bdg16='#b8322a',tel16='#2b3a5a',pchc='#2a2a24')
    W['vr_crw']=N({**ru,'kit':None},RK,'#7d7450','pilo',{},{},hatc=RK,star15=1)
    W['vr_hq']=N({**ru,'kit':None,'gym':None},'#6f7050','#59624f','fura',dict(bino=1),{},hatc='#6b6e4e',hatb='#8a2a22',sam='#5b3a22',strapg=1,pock=1)
    W['vr_tnk']=N({**ru,'kit':None,'gym':None,'strapc':None,'strap2':None,'skirt':(.88,0,.03)},'#1f2023','#1f2023','tkru',{},{},hatc='#1b1b1e',coi15=1,wbelt='#3a2414')
    W['vr_plt']=N({**ru,'kit':None,'gym':None,'strapc':None,'strap2':None},'#4a5668','#4a5668','fly',{},dict(surv=1),hatc='#4a2f1c',coi15=1,harn16='#5a5a44',phn16=1,gogu=1)
    W['vr_jet']=N({**ru,'kit':None,'gym':None,'strapc':None,'strap2':None},'#58616a','#58616a','hgu',{},dict(surv=1),hatc='#dcdcd6',visd=1,mask16=1,harn16='#4a4d42')
    # ---- 中国 1960 年代：65 式草绿军装、红领章红五星、解放鞋、56 式胸挂；冬季棉衣羊皮帽加白披风（珍宝岛） ----
    CG='#5f6a42'; cn=C_(b,hair='#120e0b',button='#3f4630',pipe=CG,hatc=CG,wbelt='#5b3a20',brace=None,skirt=(.78,0,.05),kit=1,kitc='#59633e',pock=1,tone=2,pchc='#6c6b48',tab16='#a8281f',jshoe=1)
    W['vc_rif']=N(cn,CG,CG,'jiefang',{},dict(rig=1,gren=1),star15=0,star16='#b8281f')
    WS='#d9dad4'; W['vc_win']=N({**cn,'pock':None,'tab16':None,'skirt':(.60,.02,.10),'pipe':WS,'jshoe':None,'boot':1,'bootl':1},WS,'#c9cabf','ush',{},dict(rig=1,gren=1),hatc='#5f6a42',furc='#7d6a50',cam16=(('snow',WS,'#b9bcb6','#c4c6bf',WS),0),hid=1)
    W['vc_crw']=N({**cn,'kit':None},CG,CG,'jiefang',{},{},star16='#b8281f')
    W['vc_hq']=N({**cn,'kit':None},CG,CG,'jiefang',dict(bino=1),{},star16='#b8281f',sam='#4a2c18',wbelt='#4a2c18')
    W['vc_tnk']=N({**cn,'kit':None,'pock':None,'tab16':None},'#59623f','#59623f','tkvn',{},{},hatc='#50583a',coi15=1)
    W['vc_plt']=N({**cn,'kit':None,'pock':None,'tab16':None,'jshoe':None,'boot':1},'#4a3524','#5f6a42','fly',{},dict(surv=1),hatc='#3f2817',lea15=1,harn16='#6b6a50',gogu=1,mask16=0)
    # ---- 越南 1960 年代：人民军草绿军装、软木盔、胶胎凉鞋；南方游击队黑布衫格子巾；特工短裤赤脚涂泥 ----
    VG='#6a7049'; vn=C_(b,hair='#120e0b',button='#4a4a34',pipe=VG,hatc='#626a46',wbelt='#6c6b48',brace=None,skirt=(.80,0,.05),kit=1,kitc='#59633e',pock=1,tone=2,pchc='#6c6b48',tire16=1)
    W['vn_reg']=N(vn,VG,VG,'pith16',{},dict(rig=1,gren=0,ruck=1),star16='#b8281f')
    PJ='#242428'; W['vn_vc']=N({**vn,'pock':None,'pipe':PJ},PJ,PJ,'boon',{},dict(rig=1,scarf=1),hatc='#4d5338',neck15=0)
    W['vn_sap']=N({**vn,'pock':None,'kit':None,'pipe':'#4a4d35','skirt':(.86,0,.03)},'#4a4d35','#3f4230','none',dict(dag=1),dict(gren=1),short15=1,hosec='#8a6547',hose='#8a6547',puff=(.56,.018),roll16=1,mud16=1)
    W['vn_crw']=N({**vn,'kit':None},VG,VG,'pith16',{},{},star16='#b8281f')
    W['vn_hq']=N({**vn,'kit':None},VG,VG,'pith16',dict(bino=1),{},star16='#b8281f',tab16='#a8281f',wbelt='#4a2c18')
    W['vn_tnk']=N({**vn,'kit':None,'pock':None},'#666c47','#666c47','tkvn',{},{},hatc='#4a4f36',coi15=1)
    W['vn_plt']=N({**vn,'kit':None,'pock':None,'tire16':None,'boot':1},'#4a3524','#5f6a42','fly',{},dict(surv=1),hatc='#3f2817',lea15=1,harn16='#6b6a50',gogu=1)
    # ---- 美国 1980 年代：林地迷彩、“弗里茨”盔、ALICE 装具；游骑兵软帽 ----
    al='#4f5638'; uz=C_(us,jboot=None,bboot=1,wbelt=al,brace=al,web13=al,kitc='#4c5236',pipe=WDL[1],strapc=None)
    W['za_rif']=N(uz,WDL[1],WDL[1],'pasgt',{},dict(alice=1,vest=1),cam16=(WDL,1),hcam16=WDL,vcam16=WDL)
    W['za_ran']=N(uz,WDL[1],WDL[1],'pcap',{},dict(alice=1,ruck=2),cam16=(WDL,1),hcam16=WDL)
    W['za_crw']=N({**uz,'kit':None,'brace':None},WDL[1],WDL[1],'pasgt',{},{},cam16=(WDL,1),hcam16=WDL)
    W['za_hq']=N({**uz,'kit':None},WDL[1],WDL[1],'pcap',dict(bino=1),{},cam16=(WDL,1),hcam16=WDL)
    W['za_tnk']=N({**uz,'kit':None,'brace':None,'pock':None},'#6d7050','#6d7050','cvc',{},dict(vest=1),hatc='#474b35',vc16='#4f533a',coi15=1)
    W['za_plt']=N({**uz,'kit':None,'brace':None,'pock':None},'#6d7050','#6d7050','sph',{},dict(surv=1),hatc='#474b35',visd=1,harn16='#4c5038',coi15=1)
    W['za_jet']=N({**uz,'kit':None,'brace':None,'pock':None},'#6b6f50','#6b6f50','hgu',{},dict(surv=1),hatc='#8f9290',visd=1,mask16=1,harn16='#474c38')
    # ---- 英国 1980 年代：全身 DPM 迷彩、Mk 6 盔（空降兵用无檐盔/红贝雷）、58 式装具 ----
    gz=C_(gb,pipe=DPM[1],strapc=None,gait15=None,bboot=1)
    W['zb_rif']=N(gz,DPM[1],DPM[1],'mk6',{},dict(p58=1),cam16=(DPM,1),hcam16=DPM,elas16=1)
    W['zb_par']=N({**gz,'skirt':(.78,0,.05)},DEN[1],'#5b5e42','par16',{},dict(p58=1,ruck=2),hatc='#6e2a33',cam16=(DEN,0),bdg16='#b9bcc0')
    W['zb_crw']=N({**gz,'kit':None,'brace':None},DPM[1],DPM[1],'mk6',{},{},cam16=(DPM,1),hcam16=DPM)
    W['zb_hq']=N({**gz,'kit':None,'brace':None},DPM[1],DPM[1],'bere16',dict(bino=1),{},cam16=(DPM,1),hatc='#2a2c22',bdg16='#b8a050')
    W['zb_tnk']=N({**gz,'kit':None,'brace':None,'pock':None,'bboot':1},'#5b5e42','#5b5e42','bere16',{},{},hatc='#17171b',coi15=1,bdg16='#c0c2c4',phn16=1)
    W['zb_plt']=N({**gz,'kit':None,'brace':None,'pock':None,'bboot':1},'#5d6148','#5d6148','sph',{},dict(surv=1),hatc='#474b37',visd=1,harn16='#3c4030',coi15=1)
    W['zb_jet']=N({**gz,'kit':None,'brace':None,'pock':None,'bboot':1},'#5b6350','#5b6350','hgu',{},dict(surv=1),hatc='#4f5648',visd=1,mask16=1,harn16='#39423a')
    # ---- 苏联 1980 年代：69 式/“阿富汗”作训服、68 式盔、6B 系防弹背心；空降兵蓝贝雷海魂衫 ----
    AF='#867d58'; rz=C_(ru,gym=None,pipe=AF,strapc=AF,strap2=None,pock=1,pchc='#6c6a4a')
    W['zr_rif']=N(rz,AF,AF,'ssh60',dict(gas='bag',spade=1),dict(akp=1,vest=2),bag='#6a6546',vc16='#6f6d4b',hatc='#4f573b')
    W['zr_vdv']=N({**rz,'brace':'#6b6a4a','web13':'#6b6a4a'},BUT[1],BUT[1],'par16',{},dict(rig=1,ruck=1),hatc='#3d6aa0',cam16=(BUT,1),bdg16='#b8322a',tel16='#4a7ab8')
    W['zr_crw']=N({**rz,'kit':None},AF,AF,'pana',{},{},hatc='#958a62',star16='#b8281f')
    W['zr_hq']=N({**rz,'kit':None},AF,AF,'fura',dict(bino=1),{},hatc='#6b6e4e',hatb='#8a2a22',sam='#5b3a22',strapg=1)
    W['zr_tnk']=N({**rz,'kit':None,'pock':None,'strapc':None,'skirt':(.88,0,.03)},'#23242a','#23242a','tkru',{},{},hatc='#1b1b1e',coi15=1,wbelt='#3a2414')
    W['zr_plt']=N({**rz,'kit':None,'pock':None,'strapc':None},'#6f6f56','#6f6f56','zsh',{},dict(surv=1),hatc='#c9cac2',visd=1,harn16='#5a5a44',coi15=1)
    W['zr_jet']=N({**rz,'kit':None,'pock':None,'strapc':None},'#58616a','#58616a','zsh',{},dict(surv=1),hatc='#dcdcd6',visd=1,mask16=1,harn16='#4a4d42')
    # ---- 中国 1980 年代：85 式草绿军装配 80 式钢盔；老山侦察兵迷彩服 ----
    G8='#58653f'; cz=C_(cn,pipe=G8,kitc='#535f3b')
    W['zc_rif']=N(cz,G8,G8,'gk80',{},dict(rig=1,gren=1,ruck=0),hatc='#4b563a',net16=1)
    W['zc_rec']=N({**cz,'tab16':None,'pock':None},CN8[1],CN8[1],'gk80',{},dict(rig=1,ruck=1),cam16=(CN8,1),hcam16=CN8)
    W['zc_crw']=N({**cz,'kit':None},G8,G8,'jiefang',{},{},hatc=G8,star16='#b8281f')
    W['zc_hq']=N({**cz,'kit':None},G8,G8,'fura',dict(bino=1),{},hatc='#5a6642',hatb='#a8281f',sam='#4a2c18',wbelt='#4a2c18')
    W['zc_tnk']=N({**cz,'kit':None,'pock':None,'tab16':None},'#566040','#566040','tkvn',{},{},hatc='#3a3f2c',coi15=1)
    W['zc_plt']=N({**cz,'kit':None,'pock':None,'tab16':None,'jshoe':None,'boot':1},'#5b5a44','#5b5a44','sph',{},dict(surv=1),hatc='#d0d2cc',visd=0,harn16='#4d5038',coi15=1)
    W['zc_jet']=N({**cz,'kit':None,'pock':None,'tab16':None,'jshoe':None,'boot':1},'#4a3a2c','#5b5a44','hgu',{},dict(surv=1),hatc='#d8d8d2',visd=1,mask16=1,harn16='#5a5a48',lea15=1)
    # ---- 补上一战、二战的飞行员 ----
    pl0=C_(b,hair='#5b3f26',button='#3a2a1a',pipe='#4a3322',hatc='#4a2e1a',wbelt='#3a2414',brace=None,skirt=(.72,0,.06),kit=None,boot=1,bootl=1)
    W['ww_plt']=N({**pl0,'skirt':(.55,.02,.10)},'#4b3222','#5b5138','fly',{},{},lea15=1,scfw=1,collar='#8a7a5c')
    W['xb_plt']=N(pl0,'#4a5a70','#46556a','fly',{},dict(mae=1),mae16='#c9a23a',mask16=1,hatc='#3d2616')
    W['xd_plt']=N(pl0,'#5a6a74','#5c6b72','fly',{},dict(mae=1),mae16='#c2a040',mask16=1,hatc='#4a3a28')
    W['xu_plt']=N(pl0,'#6a4a30','#7d7450','fly',{},dict(mae=1),mae16='#c9a23a',lea15=1,mask16=1,hatc='#5a3a20')
    W['xr_plt']=N(pl0,'#5a4a34','#5a4a34','fly',{},{},coi15=1,harn16='#7a7250',hatc='#3a2414')
    W['xj_plt']=N({**pl0,'tone':2,'hair':'#15100c'},'#6b5c3a','#6b5c3a','fly',{},dict(mae=1),mae16='#77704a',coi15=1,hatc='#5a4026')
    for q in W.values():
        if q.get('kit'): q['kit16']={**(q.get('kit16') or {}),'cant':1}; q['kit']=None
        q['n13']=1; q['n15']=1; q['n16']=1; q['kit13']=q.get('kit13') or {}
        if q.get('coi15') or q.get('harn16') or q.get('mae16'): q['skirt']=(.93,0,.008)
        for a in[a for a,v in q.items() if v is None and a not in('lapel',)]: q.pop(a)
    C.update(W)
def paint_(g,c):
    if not c.get('n16'): return
    k=c['hat']; mk,put,ed,cloth,hx,ss,fbm,seg,dots=[g[q] for q in('mk','put','ed','cloth','hx','ss','fbm','seg','dots')]; x,y,z,P,N_,H,ax,fr,mid,fine,big,xx,yy=[g[q] for q in('x','y','z','P','N','H','ax','fr','mid','fine','big','xx','yy')]; S1=lambda a:a[...,None]; hy=y-HC[1]; hz=z-HC[2]; fz=hz>0; ah=np.arctan2(x,hz); T=mk('torso'); K=c.get('kit16') or {}; nk,nb=g['neckm'](T,x,y,z); B_=T&~nk; hc=c.get('hatc','#5d563c'); ht=mk('hat','brim'); grit=fbm(xx*900,yy*900,2,s=91)-.5
    skin=hx('#a87a5e' if c.get('tone')!=2 else '#a5784f')
    def camo(cm,m,P3,sc=1.):
        """迷彩花纹：cm=(类型, 底色, 色1, 色2, 色3)"""
        if not m.any(): return
        X,Y,Z=P3[...,0],P3[...,1],P3[...,2]; a=np.arctan2(X,Z+.02)*.17+np.where(np.abs(X)>.20,X*.9,0)+np.where(Z<0,.31,0); t,c0,c1,c2,c3=cm; n=lambda fx,fy,ox,oy,s,o=3:fbm(a*fx*sc+ox,Y*fy*sc+oy,o,s=s)-.5
        put(m,cloth(c0),1.,rough=.95)
        if t=='wood': q=n(9,8,3,1,11); put(m,cloth(c1),ed(-(q+.015),.008)); q=n(10,8,13,7,12); put(m,cloth(c2),ed(-(q-.045),.008)); q=n(12,10,31,3,13); put(m,cloth(c3),ed(-(q-.085),.008))
        elif t=='dpm': q=n(10,17,3,1,21,4); put(m,cloth(c1),ed(-(q-.005),.007)); q=n(9,19,17,5,22,4); put(m,cloth(c2),ed(-(q-.048),.007)); q=n(11,24,41,9,23,4); put(m,cloth(c3),ed(-(q-.088),.007))
        elif t=='klmk': # 桦叶式：碎的浅色叶斑
            u,v=np.floor(a*95*sc)/95,np.floor(Y*95*sc)/95; q=fbm(u*26,v*26,2,s=31)-.5; put(m,cloth(c1),ed(-(q-.060),.006)); q=fbm(u*22+9,v*24+5,2,s=32)-.5; put(m,cloth(c2),ed(-(q-.085),.006))
        elif t=='mitch': q=n(22,24,3,1,41,2); put(m,cloth(c1),ed(-(q-.015),.008)); q=n(24,26,13,7,42,2); put(m,cloth(c2),ed(-(q-.070),.008)); q=np.abs(n(22,24,3,1,41,2)-.015)-.006; put(m,cloth(c3),ed(q,.004)*.7)
        elif t=='snow': q=n(12,7,3,1,51); put(m,cloth(c1),ed(-(q-.05),.05)*.6); H[:]=H+m*n(20,9,5,2,52)*5
    # ---- 盔帽 ----
    if k in('m1c','pasgt','mk6','gk80','ssh60','mk4t'):
        put(ht,hx(hc)*S1(1+.14*mid+.18*grit+.12*big),1.,rough=.82,metal=0); H[:]=H+ht*grit*1.4
        if c.get('hcam16'): camo(c['hcam16'],ht,(P-HC)*1.05+np.array([0,1.2,0]),1.35); H[:]=H+ht*(fbm(xx*90,yy*90,2,s=7)-.5)*6
        if c.get('net16'): u=ah*.11; q=np.minimum(np.abs(((u+hy)*62)%1-.5),np.abs(((u-hy)*62)%1-.5)); put(ht,hx(hc)*.52,ed(q-.075,.03)*.85,rough=.95,h=1.6); r=fbm(ah*3.1,hy*46,3,s=17)-.5; put(ht,hx('#6b7044'),ed(-(r-.11),.02)*.85,rough=.97,h=2.); put(ht,hx('#6b5230'),ed((r+.14),.02)*.8,rough=.97,h=2.)
        if c.get('band16'): put(mk('hat'),hx('#4d5136'),ed(np.abs(hy+.006)-.0052,.001),rough=.85,h=1.8); q=np.maximum(np.abs(np.where(fz,x+.052,9.))-.016,np.abs(hy+.004)-.012); put(mk('hat')&fz,hx('#c9c6b8'),ed(q,.001)*(hash(c['coat'])%2==0),rough=.8,h=2.)
        if c.get('elas16'): put(mk('hat'),hx('#3a3d2a'),ed(np.abs(hy-.028)-.0045,.001),rough=.85,h=1.8)
        put(ht,hx('#7a6a4c')*S1(1+.3*mid),np.clip((big+.10)*1.4,0,.24),rough=.92)
        hd=mk('head'); sd=np.where(ax>.030,seg(z,y,(.030,1.60),(.092,1.468)),np.abs(z-.092)+9*(y>1.478)); put(hd,hx('#4a4a34' if k!='gk80' and k!='ssh60' else '#4a3a26'),ed(sd-.0055,.0012),rough=.7,h=1.2)
        if k=='ssh60': put(mk('hat')&fz,hx('#9a2a22'),ed(starf(x,hy-.040,.012),.001),rough=.6,h=1.)
    if k=='pith16':
        put(ht,cloth(hc)*S1(1+.08*mid),1.,rough=.95,metal=0); put(mk('hat'),cloth(hc)*.70,ed(np.abs(hy+.004)-.0052,.001),rough=.8,h=1.6);
        for i in range(4): put(mk('hat'),cloth(hc)*.62,ed(np.abs(np.sin(ah-i*math.pi/4-.4))*.10-.0010,.001)*(hy>.0))
        put(mk('brim'),cloth(hc)*.72,ed(np.abs((np.hypot(x,hz)*36)%1-.5)-.06,.04)*.4)
    if k in('boon','pana','jiefang','pcap'):
        put(ht|mk('visor'),cloth(hc)*S1(1+.08*mid),1.,rough=.96,metal=0)
        if c.get('hcam16'): camo(c['hcam16'],ht|mk('visor'),(P-HC)+np.array([0,1.2,0]),1.3)
        if k in('boon','pana'): put(mk('brim'),cloth(hc)*.74,ed(np.abs((np.hypot(x,hz)*80)%1-.5)-.07,.04)*.55); put(mk('hat'),cloth(hc)*.66,ed(np.abs(hy+.001)-.0065,.001)*(1. if k=='pana' else .8),rough=.9,h=1.2)
        if k=='jiefang': put(mk('hat'),cloth(hc)*.66,ed(np.abs(hy-.014)-.0014,.001)); put(mk('hat'),cloth(hc)*.7,ed(np.abs(hy+.014)-.0014,.001)); put(mk('visor'),cloth(hc)*.9,1.,rough=.9)
        if k=='pcap': put(mk('hat'),cloth(hc)*.6,ed(np.abs(hy-.046)-.0014,.001)); put(mk('visor'),cloth(hc)*.7,ed(np.abs((hz*150)%1-.5)-.08,.05)*.3)
    if c.get('star16'): yc={'pith16':.030,'jiefang':.004,'pana':.030}.get(k,.02); put(mk('hat')&fz,hx(c['star16']),ed(starf(x,hy-yc,.0125),.001),rough=.4,h=2.4); (put(mk('hat')&fz,hx('#c9a23a'),ed(np.abs(starf(x,hy-yc,.0125)-.0010)-.0006,.0006),rough=.4) if k!='jiefang' else 0)
    if k in('bere16','par16'):
        put(mk('hat'),cloth(hc)*S1(1+.10*mid),1.,rough=.96,metal=0); put(mk('hat'),hx('#15110e'),ed(np.abs(hy+.001)-.0042,.001),rough=.5,h=1.); put(mk('hat')&fz,hx(c.get('bdg16','#b8a050')),ed(np.hypot((ah*.1-.030),(hy-.022)*.8)-.0095,.001),rough=.35,metal=.7,h=2.6)
    if c.get('phn16'): # 耳机：头带加两只圆罩
        put(mk('hat'),hx('#1a1a18'),ed(np.abs(hz+.010)-.008,.001),rough=.5,h=3.); hd=mk('head','flp13'); q=np.hypot(z-.0-HC[2]+.004,hy+.035); put(hd&(ax>.05),hx('#1a1a18'),ed(q-.030,.002),rough=.5,h=5.)
    if k in('cvc','sph','hgu','zsh'):
        put(ht|mk('flp13'),hx(hc)*S1(1+.05*mid+.03*fine),1.,rough=.45 if k!='cvc' else .7,metal=0); put(ht,hx('#17171a'),ed(-(hy+.040),.002)*.0); put(mk('ear16'),hx(hc)*S1(.93+.05*mid),1.,rough=.45,metal=0); put(mk('ear16'),hx('#1c1c1a'),ed(np.abs(np.hypot(hz+.004,(hy+.044)*.85)-.034)-.0022,.001),rough=.6)
        put(mk('vis16'),hx('#0e1013' if k!='zsh' else '#1d1a12'),1.,rough=.08,metal=.35); put(ht,hx('#2a2a26'),ed(np.abs(hy-.050)-.0016,.001)*fz*.7)
        hd=mk('head'); put(hd,hx('#2a2a24'),ed(np.where(ax>.030,seg(z,y,(.020,1.60),(.090,1.468)),9)-.007,.0012),rough=.7,h=1.2)
    if k=='fly':
        put(ht|mk('flp13','pad15'),hx(hc)*S1(1+.22*mid+.12*fine),1.,rough=.52,metal=0); H[:]=H+ht*(fbm(xx*60,yy*60,3,s=63)-.5)*5; put(mk('hat'),hx(hc)*.55,ed(np.abs(ax-.032)-.0012,.001)); put(mk('ear16'),hx('#1c1916'),1.,rough=.45,metal=0); put(mk('pad15'),hx('#1f1a14'),1.,rough=.8); r=np.minimum(np.hypot(x-.034,hy-(.040 if c.get('gogu') else -.045)),np.hypot(x+.034,hy-(.040 if c.get('gogu') else -.045))); put(mk('gog16'),hx('#3a332a'),1.,rough=.5,metal=.2); put(mk('gog16'),hx('#17201f'),ed(r-.0205,.001),rough=.06,metal=.3)
    if k in('tkvn',): put(ht|mk('flp13','pad15'),cloth(hc)*S1(1+.10*mid),1.,rough=.95,metal=0); q=np.hypot(hz+.010,hy+.055); put(mk('hat')&(ax>.055),hx(hc)*.6,ed(np.abs(q-.024)-.002,.001),h=1.5)
    put(mk('msk16'),hx('#2b2d28' if k!='hgu' or c['hatc'][1] in'cd' else '#4a4f44')*S1(1+.08*mid),1.,rough=.6,metal=0); H[:]=H+mk('msk16')*np.sin(yy*2200)*1.2*(y<1.50)
    # ---- 衣服 ----
    hd=mk('head'); put(hd&(y<1.475),hx(c.get('sk','#b98668'))*S1(1+.05*fine+.05*mid)*(1. if c.get('tone')!=2 else np.array([.93,.86,.80])),ed(y-1.468,.008),rough=.58)
    put((mk('collar')|nk),cloth(c['coat']),1.,rough=.95); nw=np.clip((y-1.300)/.10,0,1)*.030; put(B_&fr&(y>1.30),skin,ed(ax-nw,.002),h=-1.,rough=.6); put((mk('collar')|nk)&(z>.03),skin,ed(ax-.026,.002),rough=.6); put(T,hx(c.get('wbelt','#3a2a1c'))*S1(1+.10*mid),ed(np.abs(y-1.005)-.021,.0015),rough=.8,metal=0,h=1.); put(T&fr,hx('#23231f' if c.get('web13') else '#8a6a35'),ed(np.maximum(ax-.024,np.abs(y-1.005)-.018),.001),rough=.4,metal=.0 if c.get('web13') else .6,h=2.)
    if c.get('cam16'):
        cm,lg=c['cam16']; ms=(mk('torso','armL','armR','skirt','collar')|(mk('legL','legR') if lg else False))&~nk; camo(cm,ms,P); camo(cm,mk('collar')|nk,np.stack([x*2.,y*2.,0*x+.15],-1)); put((mk('collar')|nk)&(z>.03),skin,ed(ax-.022,.002),rough=.6); put(B_&fr,cloth(cm[1])*.42,ed(np.abs(x-.006)-.0016,.001)*(y>1.02)*(y<1.42))
        if c.get('pock'):
            for s in(1,-1): q=np.maximum(np.abs(x-s*.082)-.040,np.abs(y-1.250)-.046); put(B_&fr,cloth(cm[1])*.45,ed(np.abs(q)-.0014,.001)*.8); q=np.maximum(np.abs(x-s*.088)-.046,np.abs(y-1.075)-.052); put(B_&fr,cloth(cm[1])*.45,ed(np.abs(q)-.0014,.001)*.8)
    elif c.get('hid') and c.get('pock') and c['coat'] in(JF,): # 丛林服斜兜
        for s in(1,-1): r=(x-s*.080)*s*.28; q=np.maximum(np.abs(x-s*.082)-.040,np.abs(y-1.245-r)-.048); put(B_&fr,cloth(c['coat'])*.55,ed(np.abs(q)-.0014,.001))
    if c.get('tel16'): # 海魂衫：领口露出横条
        w=np.clip((y-1.215)/.19,0,1)*.056; st=np.abs((y*46)%1-.5)<.22; m=B_&fr&(y>1.215); put(m,np.where(S1(st),hx(c['tel16']),hx('#dcdad0')),ed(ax-w,.0015),h=-1.); C0=(mk('collar')|nk)&(z>.02); put(C0,np.where(S1(st),hx(c['tel16']),hx('#dcdad0')),ed(ax-.046,.002),rough=.85)
    if c.get('tab16'): C0=mk('collar')|nk; put(C0&(z>.02),hx(c['tab16']),ed(np.maximum(np.abs(ax-.036)-.016,np.abs(y-1.415)-.012),.0015),rough=.85,h=1.2)
    if c.get('tee16'): m=mk('torso','armL','armR')&~nk; el=np.minimum(np.linalg.norm(P-RJ[BI['farmL']],axis=-1),np.linalg.norm(P-RJ[BI['farmR']],axis=-1)); put(m,cloth(c['tee16'])*S1(1+.08*mid),1.,rough=.95,metal=0); put(mk('skirt'),cloth(c['trou']),1.); put(mk('collar')|nk,skin,ed(-(y-1.395),.002)); armskin(mk,put,ed,skin,P,S1,mid,-.02)
    if c.get('roll16'): armskin(mk,put,ed,skin,P,S1,mid,.05);
    if c.get('mud16'): # 特工：脸和手脚抹泥、炭灰
        m=mk('head','face','armL','armR','legL','legR','handL','handR'); q=fbm(x*22+z*17,y*24,3,s=77)-.5; put(m,hx('#4a4030')*S1(1+.3*mid),np.clip(.42+q*2.6,0,.86),rough=.95)
    # 背带、腰带压在迷彩上面
    br=c.get('brace')
    if c.get('cam16') or K.get('vest'):
        if br: bc=hx(br)*S1(1+.14*mid+.10*fine); f_=np.abs(ax-.100+.030*ss(1.34,1.02,y)); b_=np.minimum(seg(x,y,(.085,1.42),(-.095,1.02)),seg(x,y,(-.085,1.42),(.095,1.02))); d=np.where(fr,f_,b_); put(B_,bc,ed(d-.021,.0015)*(y>1.02),rough=.9,h=2.4)
        put(T,hx(c.get('wbelt','#3a2a1c')),ed(np.abs(y-1.005)-.021,.0015),rough=.7,h=2.)
    if c.get('harn16'): # 伞具背带
        hn=hx(c['harn16'])*S1(1+.12*mid); f_=np.minimum(np.abs(ax-.088+.02*ss(1.3,1.05,y)),np.abs(y-1.225)+9*(ax>.10)); put(B_,hn,ed(np.where(fr,f_,np.minimum(seg(x,y,(.085,1.42),(-.095,1.02)),seg(x,y,(-.085,1.42),(.095,1.02))))-.019,.0015)*(y>1.0),rough=.85,h=2.6); put(T,hn,ed(np.abs(y-1.005)-.019,.0015),rough=.85,h=2.4); put(B_&fr,np.array([.42,.42,.40]),ed(np.hypot(x,y-1.225)-.018,.002),rough=.3,metal=.8,h=4.)
        for s in 'LR': m=mk('leg'+s); put(m,hn,ed(np.abs(y-.80-.25*np.abs(x-RJ[BI['shin'+s]][0]))-.016,.0015),rough=.85,h=2.4)
    # 防弹背心
    m=mk('vst16')
    if m.any():
        vc=c.get('vc16','#5a5d42'); put(m,cloth(vc)*S1(1+.14*mid+.08*fine),1.,rough=.93,metal=0); (camo(c['vcam16'],m,np.stack([(xx-.82)*5.5,(yy-.86)*5.5+.6,0*x+.12],-1)) if c.get('vcam16') else 0); q=fbm(xx*70,yy*40,3,s=66)-.5; H[:]=H+m*q*8; put(m&fr,cloth(vc)*.45,ed(np.abs(x-.010)-.0018,.001));
        if K['vest']==2:
            for i in range(4): put(m,cloth(vc)*.52,ed(np.abs(y-1.06-i*.085)-.0016,.001)*.8)
        for s in(1,-1): q=np.maximum(np.abs(x-s*.090)-.044,np.abs(y-1.095)-.040); put(m&fr,cloth(vc)*.50,ed(np.abs(q)-.0016,.001)*.8)
        if br: bc=hx(br)*S1(1+.14*mid); f_=np.abs(ax-.100+.030*ss(1.34,1.02,y)); b_=np.minimum(seg(x,y,(.085,1.42),(-.095,1.02)),seg(x,y,(-.085,1.42),(.095,1.02))); put(m,bc,ed(np.where(fr,f_,b_)-.021,.0015),rough=.9,h=2.6)
        put(m,hx(c.get('wbelt','#3a2a1c')),ed(np.abs(y-1.005)-.021,.0015),rough=.7,h=2.6)
    web=c.get('web13'); pc=web or c.get('pchc') or c.get('wbelt','#3a2414'); m=mk('pch16')
    if m.any():
        put(m,hx(pc)*S1(1+.16*mid+.10*np.sin(yy*3400)),1.,rough=.94,metal=0); H[:]=H+m*(fbm(xx*80,yy*80,2,s=71)-.5)*5; yf=1.150 if K.get('rig') else 1.012; put(m,hx(pc)*.52,ed(np.abs(y-yf)-.0018,.0012)*(np.abs(N_[...,1])<.5)*.9)
        if K.get('rig'): q=seg(x,y,(.085,1.42),(.060,1.17)); q=np.minimum(q,seg(x,y,(-.085,1.42),(-.060,1.17))); b_=np.minimum(seg(x,y,(.085,1.42),(-.120,1.10)),seg(x,y,(-.085,1.42),(.120,1.10))); put(B_,hx(pc)*S1(.95+.12*mid),ed(np.where(fr,q,b_)-.013,.0015)*(y>1.06),rough=.93,h=2.4); put(B_,hx(pc)*.9,ed(np.abs(y-1.075)-.010,.0015)*(~fr),rough=.93,h=2.)
    m=mk('bag16'); bc=c.get('mae16') or(web if web else c.get('pchc','#6c6b48')); put(m,hx(bc)*S1(1+.18*mid+.10*fine),1.,rough=.95,metal=0); H[:]=H+m*(fbm(xx*70,yy*70,2,s=72)-.5)*7
    put(mk('gre16')&(y>.985),hx('#8a6a3e')*S1(1+.2*mid),1.,rough=.7,metal=0); put(mk('gre16')&(y<.988),hx('#4a4d3c')*S1(1+.2*mid),1.,rough=.6,metal=.2)
    if K.get('ruck') or K.get('p58') or K.get('alice'): put(m,hx(bc)*.52,ed(np.abs(ax-.062)-.0065,.0015)*(z<-.15)*.8,h=1.2)
    if K.get('ruck') or K.get('bed'): f_=np.abs(ax-.100+.030*ss(1.34,1.02,y)); put(B_&fr,hx(bc)*S1(.95+.1*mid),ed(f_-.014,.0015)*(y>1.10)*(0. if br else 1.),rough=.93,h=2.2)
    m=mk('scf16'); u=np.abs(((ah*1.0)*9)%1-.5)<.25; v=np.abs(((y)*62)%1-.5)<.25; put(m,np.where(S1(u^v),hx('#d2cfc2'),hx('#232326'))*S1(1+.1*mid),1.,rough=.96,metal=0)
    if c.get('scfw'): put(mk('collar')|nk,hx('#cfc8b4')*S1(1+.12*mid),1.,rough=.9)
    if c.get('jboot'): # 丛林靴：黑皮鞋头鞋跟，草绿帆布靴筒
        sh=mk('legL','legR','shoeL','shoeR','bootL','bootR'); m=sh&(y<.255); put(m,hx('#4d5236')*S1(1+.14*mid),1.,rough=.95,h=1.); put(m&(y<.105),hx('#1c1a18')*S1(1+.3*mid),1.,rough=.55); put(m,hx('#1c1a18'),ed(np.abs(z-RJ[BI['shinL']][2]+.075)-.012,.002)*(y>.10)); put(sh,hx('#33361f'),ed(np.abs(y-.258)-.004,.0012),h=2.)
    elif c.get('bboot'): # 高腰黑皮靴
        sh=mk('legL','legR','shoeL','shoeR','bootL','bootR'); m=sh&(y<.255); put(m,hx('#1b1917')*S1(1+.35*mid),1.,rough=.5,h=1.); put(m&(z>.02),hx('#0c0b0a'),ed(np.abs((y*42)%1-.5)-.10,.05)*(y>.10)*.8); put(sh,hx('#33361f'),ed(np.abs(y-.258)-.004,.0012),h=2.)
    elif c.get('jshoe'): # 解放鞋：绿帆布面，黑胶底和鞋头
        sh=mk('shoeL','shoeR'); put(sh,hx('#5a6640')*S1(1+.14*mid),1.,rough=.95); put(sh&(y<.030),hx('#17171a'),1.,rough=.75); put(sh&(z>.135),hx('#1f1f20'),1.,rough=.7)
    elif c.get('tire16'): # 胶胎凉鞋：露着脚，几条黑带
        sh=mk('shoeL','shoeR'); put(sh,skin*S1(1+.06*mid),1.,rough=.6,metal=0); put(sh&(y<.022),hx('#17171a'),1.,rough=.85); q=np.minimum(np.abs((z*13)%1-.5)*.077-.0085,9); put(sh,hx('#17171a'),ed(q,.0015)*(y>.02),rough=.8,h=3.)
    if not any(c.get(q) for q in('jboot','bboot','jshoe','tire16','boot')): put(mk('shoeL','shoeR'),hx('#1b1917')*S1(1+.35*mid),1.,rough=.5)
    if c.get('gait15') and c.get('n16') and c['gait15']=='#5a5a40': put(mk('shoeL','shoeR')&(y<.075),hx('#17151a')*S1(1+.3*mid),1.,rough=.45)
def fin(A,c):
    """裤脚：穿靴的扎进靴筒，上面鼓一圈；不扎的收窄一点"""
    if not c.get('n16') or c.get('boot'): return
    bl=c.get('bboot') or c.get('jboot') or c.get('gait15') or c.get('putt')
    for p in A:
        if p.name in('legL','legR'):
            s=p.name[-1]; y=p.V[:,1]; a,b=RJ[BI['shin'+s]],RJ[BI['foot'+s]]; t=np.clip((a[1]-y)/(a[1]-b[1]),0,1)[:,None]; q=a*(1-t)+b*t; sm=lambda v:v*v*(3-2*v); k=(1-.36*sm(np.clip((.300-y)/.045,0,1))+.05*np.exp(-((y-.325)/.03)**2)) if bl else 1-.13*np.clip((.42-y)/.35,0,1)
            for i in(0,2): p.V[:,i]=q[:,i]+(p.V[:,i]-q[:,i])*k
def armskin(mk,put,ed,skin,P,S1,mid,off): # 卷起袖子：肘以下露胳膊
    for s in 'LR': a=mk('arm'+s); el,wr=RJ[BI['farm'+s]],RJ[BI['hand'+s]]; L=np.linalg.norm(wr-el); lo=(P-el)@((wr-el)/L); put(a,skin*S1(1+.06*mid),ed(-(lo-off),.003),rough=.6,h=-3.)
def starf(x,y,r): a=np.arctan2(x,y); return np.hypot(x,y)-r*(.42+.58*np.abs(((a/(2*np.pi/5))%1)-.5)*2)**1.25
