"""第十二批兵种：拿破仑时代的西班牙 ep（1805 式军服，1808 年）、奥地利 ao（1805–1809 年）、俄国 ru（1812 年）。
步兵、炮兵、将军沿用滑铁卢那套裁剪（paint.py），骑兵和民兵用十九世纪军服的部件（eracfg2.u/uh）；这里只加帽子、斜披的皮毛外衣、裹腿、斜背的大衣卷。
ep：白衣配各团团色翻领，双角帽红帽徽；掷弹兵熊皮帽后垂绣花长帽袋；龙骑兵黄衣；安达卢西亚骑手的矮帽短衣和赶牛长杆。
ao：白衣单排扣；德意志团白裤黑绑腿，匈牙利团浅蓝紧身裤加黄黑绦；前后都有帽檐的皮筒帽；掷弹兵前高后低的皮帽；猎兵和炮手戴卷边圆帽；胸甲骑兵只有前胸甲、漆成黑色。
ru：深绿双排扣，1812 式凹顶皮筒帽挂白绳；帕夫洛夫斯克团留着铜面尖帽；胸甲骑兵白衣、前后黑甲；民兵灰褐长褂、帽上铜十字；哥萨克深蓝衣、高皮帽。"""
import numpy as np
from man import *
from era2 import *
from man import hat as hat0_
import era5 as E5,eracfg5 as C5,eracfg2 as C2
from eracfg5 import C_
HAT12={'kiv','aosh','cors','aogr','bearb','andal','opol','cosh','rhelm','bico'}
_hat=E5.hat6; E5.HAT6|=HAT12; E5.hat6=lambda k,c:hat12(k,c) if k in HAT12 else _hat(k,c)
C5.HATD5.update({'kiv':(.17,.12),'aosh':(.17,.12),'cors':(.10,.15),'aogr':(.24,.12),'bearb':(.24,.12),'andal':(.08,.18),'opol':(.09,.11),'cosh':(.22,.12),'rhelm':(.18,.11),'bico':(.13,.13)})
X12=(dict(brd12=150,cord12=70,bag12=60,pel12=200,pelf12=80,pels12=50,tass12=36,rib12=60),dict(brd12=48,cord12=22,bag12=20,pel12=64,pelf12=22,pels12=16,tass12=10,rib12=16),dict(brd12=16,bag12=8,pel12=22,pelf12=8,pels12=6))
def rvisor(w=2.0,r=.099,d=.030,y=-.030,dip=.016): # 帽后檐
    return sheet('visor',lambda u,v:(lambda a,q:(math.sin(a)*q*.92,y-dip*v,math.cos(a)*q*1.12))(math.pi+(u-.5)*w,r+d*v*math.cos((u-.5)*(w-.3))),12,3,'hat',(.3,.92,.05,.06),hd_,T=pl,two=.003)
def tasl(p,L=.055,r=.011): return plume([(p[0],p[1],p[2]),(p[0],p[1]-.012,p[2]),(p[0],p[1]-L*.8,p[2]),(p[0],p[1]-L,p[2])],[r*.6,r*.9,r,r*.6],'tass12',SP_,6)
def hat12(k,c):
    P=[]
    if k=='kiv': # 1812 式：上口外撇、前后高中间塌，帽顶下凹
        P+=dome('hat',[(.094,-.034),(.101,-.034),(.102,-.006),(.104,.050),(.112,.105),(.122,.142),(.1235,.150),(.118,.151),(.086,.128),(0,.120)],26); V=P[0].V; q=V-HC; t=np.clip((q[:,1]-.06)/.09,0,1); V[:,1]+=t*(.018*(np.abs(q[:,2])/.13)**2-.006); P+=visor(2.4,.099,.050,dip=.022)
        if c.get('sultan'): P+=plume([(0,.135,.132),(0,.20,.134),(0,.36,.130),(0,.50,.122),(0,.545,.117)],[.008,.017,.021,.019,.005])   # 近卫的细高羽缨
        elif not c.get('noplume'): P+=plume([(0,.140,.134),(0,.160,.137),(0,.188,.136),(0,.200,.133)],[(.010,.007),(.019,.010),(.018,.010),(.007,.005)],'pom')
        if c.get('cord12'):
            for z0,dy in((1,.050),(-1,.036)): P+=plume([(math.sin(a)*.112*.93,.118-dy*math.sin((a+1.45)/2.9*math.pi)**.8,z0*math.cos(a)*.108*1.13+z0*.004) for a in np.linspace(-1.45,1.45,11)],[.0060]*11,'cord12',SC_,6)
            P+=plume([(-.108,.122,.004),(-.120,.075,.002),(-.124,.02,-.004)],[.0045]*3,'cord12',SC_,5)+tasl((-.124,.030,.004))+tasl((-.119,.022,-.014))
    elif k=='aosh': # 1806 式：略向上撇的毡筒，前后都有皮檐
        P+=dome('hat',[(.094,-.034),(.101,-.034),(.102,0),(.104,.070),(.110,.128),(.112,.146),(.106,.150),(0,.148)],24)+visor(2.3,.099,.046,dip=.020)+rvisor()
        P+=plume([(0,.128,.120),(0,.150,.126),(0,.176,.126),(0,.190,.122)],[(.009,.006),(.018,.010),(.017,.010),(.005,.004)],'pom')
        if c.get('plume'): P+=plume([(0,.17,.124),(0,.23,.126),(0,.31,.120),(0,.35,.112)],[.007,.014,.014,.004])
    elif k=='cors': # 圆筒毡帽，左边帽檐卷起
        P+=dome('hat',[(.095,-.034),(.101,-.034),(.102,-.004),(.099,.060),(.096,.092),(.086,.102),(0,.104)],24)
        def fn(u,v): a=u*2*math.pi-math.pi; s=max(0,math.sin(a)); up=s**2.2; w=.056*(1-.40*up); r=.102+w*v*(1-.35*up); return (math.sin(a)*r*.93,-.030-.007*v*(1-up)+.078*up*v**.9,math.cos(a)*r*1.12)
        P+=sheet('brim',fn,36,3,'hat',BR,hd_,T=pl)
        if c.get('plume'): P+=plume([(.108,.030,.02),(.119,.10,.018),(.122,.18,.012),(.118,.225,.004)],[.006,.015,.015,.004])
    elif k=='aogr': # 前脸高、后脑低的皮帽，正面一块铜牌，后顶是团色呢
        V,F=lathe([(.098,-.034),(.112,-.026),(.122,.030),(.124,.120),(.118,.210),(.092,.258),(.045,.272),(0,.274)],26,.92,1.10); f=.5+.5*np.cos(np.arctan2(V[:,0],V[:,2])); r_=np.hypot(V[:,0],V[:,2]); f=np.where(r_<.02,.5,f); k_=.50+.50*f**.8; y=V[:,1]; V[:,1]=np.where(y>0,y*k_,y); V[:,2]+=np.clip(y,0,1)*.05-.010*np.clip(y/.27,0,1); a=np.arctan2(V[:,0],V[:,2]); V=V*(1+.05*(fbm(a*3+V[:,1]*9,V[:,1]*30,3)-.5)*2)[:,None]
        ys=[-.034,.274]; P.append(Part('hat',pl(V),F,cyl_uv(np.c_[V[:,0],y,V[:,2]],F,(0,.274,0),(0,-.034,0),'hat',(0,0,1),v0=-.276,v1=.366),hd_(V),'hat'))
        P+=sheet('front',lambda u,v:(lambda a,q:(math.sin(a)*q*.93,.004+.150*v*math.cos(a*1.25)**.5+.0*v,math.cos(a)*q*1.11+.022*v))((u-.5)*1.25,.128),12,6,'hat',(.0,.21,.30,.20),hd_,T=pl)+visor(1.9,.104,.026,y=-.026,dip=.012)
    elif k=='bearb': # 熊皮帽，脑后垂一条绣花长帽袋
        b=[p for p in hat0_('bear') if p.name=='hat'][0]; Y,h=REG['hat'][1],REG['hat'][3]; b.UV=[np.c_[np.asarray(u)[:,0],Y+h*(.43+((np.asarray(u)[:,1]-Y)/h-.14)*.585)] for u in b.UV]; P.append(b) # 贴图往下让，给帽袋腾地方
        P+=sheet('bag12',lambda u,v:((u-.5)*(.120-.052*v**1.5),.215-.36*v+.012*math.cos((u-.5)*3),-.098-.052*math.sin(min(v*2.2,1)*math.pi*.5)-.010*math.cos((u-.5)*3)-.006*v),8,10,'hat',(.34,.21,.32,.20),hd_,T=pl,two=.004)+tasl((0,-.135,-.158),.070,.015)
    elif k=='andal': # 安达卢西亚矮帽：平顶矮筒、宽平檐，底下先扎一块头巾
        P+=dome('hat',[(.095,-.030),(.103,-.030),(.104,.0),(.100,.045),(.094,.058),(0,.062)],24)+brimr(.074,-.012,y=-.012,r=.102)
        P+=plume([(math.sin(a)*.101*.93,-.034,math.cos(a)*.101*1.12) for a in np.linspace(0,2*math.pi,17)],[(.007,.013)]*17,'rib12',SC_,6)+plume([(-.01,-.030,-.112),(-.026,-.075,-.128),(-.030,-.125,-.130)],[(.010,.006),(.018,.004),(.010,.002)],'rib12',SC_,6)
    elif k=='opol': # 民兵圆帽，正面铜十字
        P+=dome('hat',[(.094,-.034),(.101,-.034),(.102,.012),(.112,.042),(.111,.056),(.096,.066),(0,.070)],24)
    elif k=='cosh': # 高筒羊皮帽，右侧垂红帽袋，白绳
        V,F=lathe([(.098,-.032),(.114,-.024),(.118,.030),(.117,.110),(.113,.180),(.100,.212),(0,.216)],24,.92,1.10); a=np.arctan2(V[:,0],V[:,2]); V=V*(1+.045*(fbm(a*4+V[:,1]*9,V[:,1]*34,3)-.5)*2)[:,None]; P.append(Part('hat',pl(V),F,cyl_uv(V,F,(0,.216,0),(0,-.032,0),'hat',(0,0,1),v0=-.222,v1=.295),hd_(V),'hat'))
        P+=sheet('bag12',lambda u,v:(-.060-.066*math.sin(min(v*2,1)*math.pi*.5)-.006*v,.222-.012*(1-v)-.235*v**1.15,(u-.5)*(.150-.120*v)*1.0-.006),6,8,'hat',(.34,.21,.32,.20),hd_,T=pl,two=.004)+tasl((-.134,-.012,-.006),.045,.010)
        P+=plume([(math.sin(a)*.121*.93,.150-.085*math.sin((a+1.5)/3.0*math.pi)**.8,math.cos(a)*.118*1.12+.004) for a in np.linspace(-1.5,1.5,11)],[.0055]*11,'cord12',SC_,6)
        if c.get('plume'): P+=plume([(.098,.12,.03),(.110,.20,.03),(.112,.30,.028),(.108,.35,.02)],[.006,.013,.013,.004])
    elif k=='rhelm': # 俄国 1808 式皮盔：铜饰前牌，高脊上一排直立的细马鬃
        P+=dome('hat',[(.096,-.040),(.103,-.040),(.105,-.012),(.103,.035),(.093,.080),(.067,.112),(.030,.127),(0,.130)],22)+visor(2.2,.100,.048,dip=.024)+rvisor(2.1,.101,.034,y=-.036,dip=.022)
        a=np.radians(np.linspace(30,176,9)); P+=plume([(0,.146*math.sin(q)-.004,.136*math.cos(q)) for q in a],[(.009,.012)]+[(.011,.026)]*7+[(.009,.012)],'crest',SC_,8)+plume([(0,.184*math.sin(q)-.006,.168*math.cos(q)) for q in a],[(.006,.010)]+[(.0135,.028)]*7+[(.006,.010)],'mane',SP_,8)
    elif k=='bico':
        P+=hat0_('bicorne')
        if c.get('plume'): P+=plume([(.052,.070,.075),(.056,.135,.080),(.058,.205,.074),(.054,.245,.064)],[.006,.016,.017,.005])
    return joinp(P)
def pelisse():
    """斜披在左肩的皮毛外衣：衣身搭在左后背，一只空袖子垂着，边上一圈毛"""
    W=lambda V:one('chest',len(V))*.85+one('spine',len(V))*.15
    def fn(u,v): # u 从左前绕到脊背右侧
        a=math.radians(68+u*150); y=1.425-.030*math.cos(u*math.pi*2)*0-.50*v-.020*math.sin(u*math.pi); r=.93+.12*math.sin(min(v*1.6,1)*math.pi*.5)+.05*v+.018*math.sin(u*13+v*3)*v; s=1-.42*(1-min(v/.16,1))**2; return (math.sin(a)*.232*r*s+.012,y,math.cos(a)*.158*r*s-.030)
    P=sheet('pel12',fn,18,10,'pack',(0,0,.62,.68),W,flip=True,two=.012); ex=[]
    e=lambda q:[fn(*x) for x in q]; n=np.linspace(0,1,9)
    for pts in(e([(0,t) for t in n]),e([(t,1) for t in n]),e([(1,t) for t in n]),e([(t,.02) for t in n])): V,F=tubeg(pts,[.016]*9,6); P.append(Part('pelf12',V,F,planar_uv(V,F,'pack',(0,1),sub_=(0,.72,1,.26)),W(V),'pack'))
    V,F=tubeg([(.236,1.335,-.088),(.262,1.22,-.112),(.272,1.08,-.130),(.268,.97,-.132)],[(.046,.040),(.050,.036),(.046,.032),(.040,.028)],8); P.append(Part('pels12',V,F,planar_uv(V,F,'pack',(2,1),sub_=(.66,0,.32,.68)),W(V),'pack'))
    V,F=tubeg([(.268,.985,-.132),(.267,.955,-.132)],[(.047,.036)]*2,8); P.append(Part('pelf12',V,F,planar_uv(V,F,'pack',(0,1),sub_=(0,.72,1,.26)),W(V),'pack')); return joinp(P)
def beard12():
    """俄国庄稼汉和哥萨克的大胡子：两鬓连着下巴，下巴上厚厚一把，嘴上还有八字须"""
    j=[(.074,-.046,.016),(.072,-.078,.030),(.061,-.112,.056),(.036,-.138,.084),(0,-.147,.094),(-.036,-.138,.084),(-.061,-.112,.056),(-.072,-.078,.030),(-.074,-.046,.016)]
    P=plume(j,[(.004,.008),(.010,.016),(.014,.019),(.016,.021),(.016,.021),(.016,.021),(.014,.019),(.010,.016),(.004,.008)],'brd12',(.72,.22,.26,.18),8)
    P+=plume([(0,-.127,.099),(0,-.146,.104),(0,-.176,.103),(0,-.205,.094),(0,-.224,.083)],[(.024,.007),(.042,.020),(.044,.025),(.032,.019),(.008,.006)],'brd12',(.72,.22,.26,.18),10)
    return P+plume([(.042,-.122,.092),(.024,-.1065,.106),(0,-.1025,.1125),(-.024,-.1065,.106),(-.042,-.122,.092)],[(.003,.003),(.0055,.0050),(.0055,.0050),(.0055,.0050),(.003,.003)],'brd12',(.72,.22,.26,.18),6)
def extra(c):
    P=[]
    if c.get('brd12'): P+=beard12()
    if c.get('pel12'): P+=pelisse()
    if c.get('croll12'): P+=croll()
    return P
def west(C):
    """骑兵与民兵"""
    W={}; u,uh=C2.u,C2.uh
    n=C_(C2.U_,hair='#241812',wbelt='#17120f',mud=.4,stache=0); a=C_(C2.U_,hair='#5b3f26',wbelt='#17120f',mud=.35,stache=1); r=C_(C2.U_,hair='#6b4a2a',wbelt='#17120f',mud=.45)
    W['ep_guer']=u(n,'#6b4a2c','#4f4a40','kerch','flint',hatc='#8a2620',foot='gun',sash19='#9a2a24',skirt=(.86,0,.03),gaits='#cfc7b2',pipe='#3a2a1c',button='#8f8a7c',croll12='#8a6a44',beard=1,tone=1,dye=(['#6b4a2c','#4a3a2c','#3d4a5c','#5b5a3a','#7a3a2a'],['#4f4a40','#7a6a4e','#3a3a42']))
    W['ep_garr']=uh(n,'#5b3a22','#c2ab7c','andal','mlance',hatc='#241c18',kerc='#9a2a24',penn=None,sash19='#9a2a24',skirt=(.90,0,.02),braid19='#17120f',boot=2,shab='#8a7a5c',lace='#5b4a34',horse='#6b3a1e',tone=1,button='#c9c7bf',dye=(['#5b3a22','#3d4a5c','#3a342c'],['#c2ab7c','#8a7a5c','#6b5a44']))
    W['ao_cuir']=uh(a,'#ddd8ca','#d3cdbb','raupe','sword',cuir=1,frontc=1,cuirc='#1b1c20',helmk='#17131a',raupc='#c2952a',cuff='#9a2620',collar='#9a2620',glove='buff',boot=2,shab='#9a2620',lace='#c2a23f',horse='#241712',skirt=(.78,.10,.14))
    W['ao_hus']=uh(a,'#4a6a9c','#4a6a9c','aosh','sword',hatc='#141316',pomc='#c2952a',plume='#c2952a',plume2='#17130f',hus=1,braid19='#c2a23f',cuff='#4a6a9c',collar='#4a6a9c',stripe='#c2a23f',pel12='#4a6a9c',pelf='#1b1512',sash19='#c2952a',shab='#9a2620',lace='#c2a23f',horse='#5b2f16',skirt=(.90,.02,.10))
    W['ao_ula']=uh(a,'#2c4a34','#2c4a34','czap','mlance',hatc='#17171a',czc='#c2952a',plume='#17171a',plast='#9a2620',cuff='#9a2620',collar='#9a2620',epau='#c2a23f',stripe='#9a2620',shab='#2c4a34',lace='#9a2620',horse='#4a2412',penn=('#17171a','#c2a23f'),skirt=(.84,.02,.10))
    W['ru_opol']=u(r,'#76695a','#5b5348','opol','pspear',hatc='#4a4238',foot='pike',sset='pik',sash19='#7a2a22',skirt=(.52,.26,.20),brd12='#4a3018',boot=1,pipe='#4a4238',button='#5b4a34',dye=(['#76695a','#8a7f6a','#5f5a52','#6b5236'],['#5b5348']))
    W['ru_cuir']=uh(r,'#ddd8ca','#d3cdbb','rhelm','sword',cuir=1,cuirc='#1b1c20',cuirr='#9a2a24',cuff='#3f6b4a',collar='#3f6b4a',glove='buff',boot=2,stache=1,shab='#3f6b4a',lace='#c2a23f',horse='#1d1411',skirt=(.80,.06,.12))
    W['ru_drag']=uh(r,'#22382c','#d3cdbb','rhelm','sword',dbl=1,cuff='#9a2a24',collar='#9a2a24',strap2='#9a2a24',turn='#9a2a24',belts='#d8d2c2',nb=1,boot=2,stache=1,glove='white',shab='#22382c',lace='#9a2a24',horse='#4a2412',skirt=(.78,.10,.14))
    W['ru_hus']=uh(r,'#5b3a24','#2f4066','kiv','sword',cord12='#c2a23f',badge='star',pomc='#c2a23f',hus=1,braid19='#c2a23f',cuff='#c2952a',collar='#c2952a',stripe='#c2a23f',pel12='#5b3a24',pelf='#6b6660',sash19='#2f4066',stache=1,shab='#2f4066',lace='#c2a23f',horse='#5b2f16',skirt=(.90,.02,.10))
    W['ru_cos']=uh(r,'#24304f','#24304f','cosh','mlance',hatc='#9a2a24',furc='#15110e',cord12='#d8d4c8',penn=None,cuff='#24304f',collar='#24304f',pipe='#9a2a24',stripe='#9a2a24',sash19='#9a2a24',brd12='#2a1a10',skirt=(.78,.06,.12),shab='#24304f',lace='#9a2a24',horse='#6b4a2a')
    for q in W.values(): q['n12']=1
    C.update(W)
def cfg(CFG):
    """步兵、炮兵、将军：滑铁卢那套裁剪"""
    D=dict; WH='#d8d2c2'; BK='#17151a'; ep=D(type='fr',hair='#241812',mud=.35,pack='fr'); ao=D(type='br',hair='#5b3f26',mud=.35,nolace=1,nobp=1,kitt='fr',pack='fr'); ru=D(type='fr',hair='#6b4a2a',mud=.4,pack='ru',stache=1,croll12='#8d877b')
    f=lambda b,**k:{**b,**k}; GN='#22382c'
    CFG.update(
     ep_line=f(ep,coat='#d8d2c2',lapel='#8a2436',pipe=WH,cuff='#8a2436',cpipe=WH,collar='#8a2436',strap='coat',turn=WH,trou=WH,tight=1,gait12=(BK,.47),belts=WH,nb=1,hat='bico',ckd='#a01e1e',footg=1),
     ep_gren=f(ep,coat='#d8d2c2',lapel='#8a2436',pipe=WH,cuff='#8a2436',cpipe=WH,collar='#8a2436',strap='coat',turn=WH,trou=WH,tight=1,gait12=(BK,.47),belts=WH,hat='bearb',bagc='#8a2436',bagl='#d8c89a',sard12='#8a2436',stache=1,footg=1),
     ep_light=f(ep,coat='#24335a',lapel='#24335a',pipe='#c2a23f',cuff='#9a2a24',cpipe='#c2a23f',collar='#9a2a24',strap='coat',turn='#9a2a24',trou=WH,tight=1,gait12=(BK,.40),belts=WH,nb=1,hat='shako_fr',ckd12='#a01e1e',pom='#3f6b34',footg=1),
     ep_guard=f(ep,coat='#24335a',lapel='#9a2a24',pipe=WH,cuff='#9a2a24',cpipe=WH,collar='#9a2a24',strap='coat',turn='#9a2a24',trou=WH,tight=1,gait12=(BK,.47),belts=WH,bars12='#dcd6c6',hat='bico',ckd='#a01e1e',hatl='#d8d4c8',plume='#a8281f',footg=1),
     ep_cav=D(type='fr',mount=1,boot12=1,coat='#24335a',lapel='#9a2a24',pipe=WH,cuff='#9a2a24',cpipe=WH,collar='#9a2a24',strap='coat',turn='#9a2a24',trou='#c9bd9c',belts=WH,nb=1,hat='bico',ckd='#a01e1e',hatl='#d8d4c8',hair='#241812',glove=1,mud=.35,shab='#24335a',lace='#d8d4c8',horse='#3a1f12'),
     ep_drag=D(type='fr',mount=1,boot12=1,coat='#c2992f',lapel='#8a2436',pipe=WH,cuff='#8a2436',cpipe=WH,collar='#8a2436',strap='coat',turn='#8a2436',trou='#c2992f',belts=WH,nb=1,hat='bico',ckd='#a01e1e',hatl='#d8d4c8',hair='#241812',glove=1,mud=.35,shab='#c2992f',lace='#d8d4c8',horse='#5b2f16'),
     ep_art=D(type='frart',coat='#1f2a48',lapel='#1f2a48',pipe='#9a2a24',cuff='#9a2a24',collar='#9a2a24',strap='coat',turn='#9a2a24',trou='#1f2a48',tight=1,gait12=(BK,.47),belts=WH,nb=1,hat='bico',ckd='#a01e1e',hatl='#c2a23f',hair='#241812'),
     ep_gen=D(type='gen',mount=1,boot12=1,coat='#1f2a52',lapel='#1f2a52',pipe='#b08a3a',cuff='#9a2a24',cpipe='#b08a3a',collar='#9a2a24',strap='#b08a3a',turn='#9a2a24',trou=WH,hat='bico',ckd='#a01e1e',plume='#d8d4c8',epau='#c09a48',sash12='#a8281f',glove=1,mud=.2,hair='#8a8478',shab='#9a2a24',horse='#5b2f16'),
     ao_line=f(ao,coat=WH,lapel=WH,pipe='#7fa3c0',cuff='#7fa3c0',cpipe='#7fa3c0',collar='#7fa3c0',strap='coat',turn='#7fa3c0',trou=WH,tight=1,gait12=(BK,.44),belts=WH,hat='aosh',footg=1),
     ao_hun=f(ao,coat=WH,lapel=WH,pipe='#c2952a',cuff='#c2952a',cpipe='#c2952a',collar='#c2952a',strap='coat',turn='#c2952a',trou='#7fa3c0',tight=1,stripe='#c2952a',knot12='#c2952a',gait12=(BK,.13),paw12='#d8d4c8',belts=WH,hat='aosh',stache=1,footg=1),
     ao_gren=f(ao,coat=WH,lapel=WH,pipe='#9a2a24',cuff='#9a2a24',cpipe='#9a2a24',collar='#9a2a24',strap='coat',turn='#9a2a24',trou=WH,tight=1,gait12=(BK,.44),belts=WH,hat='aogr',bagc='#9a2a24',bagl='#c2952a',stache=1,footg=1),
     ao_grz=f(ao,coat='#5b3a26',lapel='#5b3a26',pipe='#8a2436',cuff='#8a2436',cpipe='#8a2436',collar='#8a2436',strap='coat',turn='#8a2436',trou='#7fa3c0',tight=1,stripe='#c2952a',knot12='#c2952a',gait12=(BK,.13),belts='#1b1613',hat='aosh',stache=1,mud=.5,hair='#2a1c14',footg=1),
     ao_jag=f(ao,coat='#77858a',lapel='#77858a',pipe='#3f6b34',cuff='#3f6b34',cpipe='#3f6b34',collar='#3f6b34',strap='coat',turn='#3f6b34',trou='#77858a',tight=1,gait12=(BK,.44),belts='#1b1613',nb=1,hat='cors',hatb='#3f6b34',plume='#2c4a2a',badge='horn',button='#b08a3a',footg=1),
     ao_land=f(ao,coat='#8b8678',lapel='#8b8678',pipe='#9a2a24',cuff='#9a2a24',cpipe='#9a2a24',collar='#9a2a24',strap='coat',turn='#8b8678',trou='#c9c1ac',gait12=(BK,.30),belts='#cfc8b6',nb=1,hat='cors',hatb='#c2952a',badge='cock',mud=.55,footg=1),
     ao_art=D(type='br',nolace=1,nobp=1,coat='#6b482c',lapel='#6b482c',pipe='#9a2a24',cuff='#9a2a24',cpipe='#9a2a24',collar='#9a2a24',strap='coat',turn='#9a2a24',trou=WH,tight=1,gait12=(BK,.44),belts=WH,nb=1,hat='cors',hatb='#c2952a',plume='#c2952a',plume2='#17151a',badge='cock',hair='#5b3f26',mud=.4),
     ao_gen=D(type='gen',mount=1,boot12=1,coat=WH,lapel=WH,pipe='#b08a3a',cuff='#9a2a24',cpipe='#b08a3a',collar='#9a2a24',strap='#b08a3a',turn='#9a2a24',trou='#9a2a24',hat='bico',ckd='#17151a',plume='#3f7a4a',plume2='#5b9a5b',sash12='#c2952a',glove=1,mud=.2,hair='#5b3f26',shab='#9a2a24',horse='#b9b7ae',grey=1),
     ru_line=f(ru,coat=GN,lapel=GN,pipe=GN,cuff='#9a2a24',cpipe='#9a2a24',collar='#9a2a24',strap='#9a2a24',turn='#9a2a24',trou=WH,tight=1,spat12=1,belts=WH,hat='kiv',cord12='#d8d4c8',badge='gren',pomc='#9a2a24',footg=1),
     ru_gd=f(ru,coat=GN,lapel=GN,pipe='#9a2a24',cuff='#9a2a24',cpipe='#9a2a24',collar='#9a2a24',litz12='#c2a23f',strap='#9a2a24',turn='#9a2a24',trou=WH,tight=1,spat12=1,belts=WH,hat='kiv',sultan=1,plume='#121113',cord12='#d8d4c8',badge='eagle',footg=1),
     ru_pav=f(ru,coat=GN,lapel=GN,pipe=GN,cuff='#9a2a24',cpipe='#9a2a24',collar='#9a2a24',strap='#9a2a24',turn='#9a2a24',trou=WH,tight=1,spat12=1,belts=WH,hat='fmitre',plate_='#b8923c',mitb='#9a2a24',footg=1),
     ru_jag=f(ru,coat=GN,lapel=GN,pipe='#9a2a24',cuff=GN,cpipe='#9a2a24',collar=GN,strap='#6b8fae',turn=GN,trou=GN,tight=1,belts='#17130f',nb=2,hat='kiv',badge='gren',pomc='#6b8fae',footg=1),
     ru_art=D(type='frart',coat=GN,lapel=GN,pipe='#9a2a24',cuff='#17151a',cpipe='#9a2a24',collar='#17151a',strap='#9a2a24',turn='#9a2a24',trou=WH,tight=1,spat12=1,belts=WH,nb=1,hat='kiv',cord12='#9a2a24',badge='gren',pomc='#9a2a24',hair='#6b4a2a',stache=1),
     ru_gen=D(type='gen',mount=1,boot12=1,coat='#1f3326',lapel='#1f3326',pipe='#b08a3a',cuff='#9a2a24',cpipe='#b08a3a',collar='#9a2a24',strap='#b08a3a',turn='#9a2a24',trou=WH,hat='bico',ckd='#17151a',plume='#d8d4c8',plume2='#17151a',epau='#c09a48',sash12='#c9c7bf',glove=1,mud=.25,hair='#a9a498',shab='#1f3326',horse='#a8a69e',grey=1))
def paint_(g,c):
    if not(c['hat'] in HAT12 or c.get('n12') or any(c.get(q) for q in('gait12','pel12','croll12','cuirc','ckd12','bars12','sash12','sard12','knot12','litz12','mitb','spat12')) or c.get('pack')=='ru'): return
    k=c['hat']; mk,put,ed,cloth,hx,ss,fbm,seg,dots=[g[q] for q in('mk','put','ed','cloth','hx','ss','fbm','seg','dots')]; x,y,z,P,N_,H,ax,fr,mid,fine,big,xx,yy,parts=[g[q] for q in('x','y','z','P','N','H','ax','fr','mid','fine','big','xx','yy','parts')]; S1=lambda a:a[...,None]; hy=y-HC[1]; hz=z-HC[2]; fz=hz>0; ah=np.arctan2(x,hz); T=mk('torso'); gold=hx('#b08a3a'); scr=S1(1+.06*fine+.14*big+.12*mid); st=fbm(xx*300,yy*60,3,s=93)-.5; felt=lambda col:hx(col)*S1(1+.30*fine+.25*mid); ht=mk('hat')
    def uv(n):
        p=[q for q in parts if q.name==n]
        if not p or getattr(p[0],'rect',None) is None: return None
        X,Y,w,h_=p[0].rect; return (xx-X)/w,(yy-Y)/h_
    def arm(s): el,wr=RJ[BI['farm'+s]],RJ[BI['hand'+s]]; L=np.linalg.norm(wr-el); return mk('arm'+s),(P-el)@((wr-el)/L),L
    # ---- 帽 ----
    if k in HAT12:
        pm=mk('plume')
        if pm.any(): put(pm,hx(c.get('plume') or '#d8d4c8')*S1(1+.4*st),1.,rough=.95,metal=0); H[:]=H+pm*st*6; (put(pm,hx(c['plume2'])*S1(1+.4*st),ed(np.where(k=='cors' or c.get('hus'),.24,.16)-hy if k in('cors','aosh') else hy-.15,.012)) if c.get('plume2') else 0)
        cd=mk('cord12','tass12'); put(cd,hx(c.get('cord12') or c.get('bagl') or '#d8d4c8')*S1(1+.35*np.sin((x+hy*1.4)*620)),1.,rough=.85,metal=0)
        put(mk('visor'),hx('#0c0b0c')*S1(1+.3*mid),1.,rough=.32,metal=0)
        bm=mk('brd12')
        if bm.any(): cu_=fbm(xx*900,yy*90,3,s=77)-.5; put(bm,hx(c['brd12'])*S1(1+.9*cu_+.3*mid),1.,rough=.9,metal=0); H[:]=H+bm*(cu_*3+st*3)
    if k=='kiv':
        put(ht,felt('#141315'),1.,rough=.84,metal=0); put(ht,hx('#0b0a0b'),np.clip(ed(np.abs(hy-.138)-.010,.002)+ed(np.abs(hy+.026)-.008,.002)+ed(np.abs(np.abs(ax*1.25)-(.085-.05*(hy+.03)/.17))-.006,.002)*(hy>-.02)*(hy<.13),0,1),rough=.36,h=1.); put(mk('pom'),cloth(c.get('pomc','#9a2a24')),1.,rough=.95,metal=0); put(mk('pom'),hx('#d8d4c8'),ed(np.hypot(x,hy-.176)-.008,.002))
        put(ht&fz,gold*S1(1+.35*np.sin(hy*560)),ed(np.abs(ax-.088-.02*np.clip(hy,0,1))-.008,.002)*(hy<.030),rough=.36,metal=1.,h=1.6) # 鳞片颏带
        b=c.get('badge'); q=np.minimum(np.hypot(x,(hy-.034)/1.05)-.019,np.maximum(np.abs(x)-.014*np.clip(1.15-(hy-.045)/.040,0,1)*(1+.35*np.sin(hy*300)),np.abs(hy-.062)-.024))
        if b=='eagle': dx=ax; q=np.min([np.hypot(x/.55,hy-.050)-.022,np.hypot(ax-.010,hy-.082)-.007,np.maximum(np.abs(hy-.062-.45*np.minimum(dx,.030)+.8*np.clip(dx-.030,0,1))-(.016-.18*dx),dx-.046),np.maximum(np.abs(x)-.010,np.abs(hy-.022)-.010)],0)
        if b=='star': q=np.hypot(x,hy-.050)-.017
        put(ht&fz,gold*S1(1+.3*mid),ed(q,.002),rough=.34,metal=1.,h=2.6)
        if b=='star': r=np.hypot(x,hy-.050); put(ht&fz,hx('#17151a'),ed(r-.012,.002)); put(ht&fz,hx('#c2782a'),ed(r-.008,.002))
    if k=='aosh':
        put(ht,felt(c.get('hatc','#17161a')),1.,rough=.86,metal=0); put(ht,hx('#0b0a0b'),np.clip(ed(np.abs(hy-.138)-.008,.002)+ed(np.abs(hy+.026)-.008,.002),0,1),rough=.36,h=1.); r=np.hypot(x,hy-.100); put(ht&fz,gold*S1(1+.2*np.cos(ah*200)),ed(r-.022,.002),rough=.36,metal=1.,h=2.); put(ht&fz,hx('#17151a'),ed(r-.012,.002),metal=0); put(ht&fz,hx('#c2952a'),ed(r-.006,.002),metal=0); put(ht&fz,hx('#c2952a'),ed(np.maximum(np.abs(np.abs(x)-.006)-.0025,np.abs(hy-.062)-.030),.0015),rough=.6,h=1.2)
        put(mk('pom'),cloth('#c2952a'),1.,rough=.95,metal=0); put(mk('pom'),hx('#17151a'),ed(np.hypot(x,hy-.160)-.009,.003))
    if k=='cors':
        put(ht|mk('brim'),felt(c.get('hatc','#17161a')),1.,rough=.93,metal=0); put(ht,hx(c.get('hatb','#0b0a0b')),ed(np.abs(hy+.014)-.008,.002),rough=.75,h=1.2); r=np.hypot(hz-.0,hy-.050); sd=mk('brim')&(x>.085)
        if c.get('badge')=='horn': put(ht&fz,gold,ed(np.abs(np.hypot(x,hy-.040)-.016)-.0042,.002),rough=.34,metal=1.,h=2.4)
        else: q=np.hypot(x,hy-.040); put(ht&fz,hx('#17151a'),ed(q-.020,.002),h=1.4); put(ht&fz,hx('#c2952a'),ed(q-.012,.002))
        put(sd,hx('#c2952a'),ed(np.maximum(np.abs(hz)-.005,np.abs(hy-.02)-.026),.002),rough=.6,h=1.2); put(sd,hx('#17151a'),ed(np.hypot(hz,hy-.036)-.011,.002),h=1.2)
    if k in('aogr','bearb','cosh'):
        fc=c.get('furc','#120e0b'); fu=fbm(xx*300,yy*60,3,s=8)-.5; put(ht,hx(fc)*S1(1+1.6*fine+.8*mid+.6*fu),1.,rough=.95,metal=0); H[:]=H+ht*fu*6
    if k=='aogr':
        bk=ht&(((N_[...,1]>.30)&(hz<.004))|((hz<-.03)&(hy>.075))); put(bk,cloth(c['bagc']),1.,rough=.92,metal=0); put(bk,hx(c['bagl']),ed(np.minimum(np.abs(x),np.abs(hz+.03))-.0045,.002),rough=.7,h=1.); f=uv('front')
        if f: fu,fv=f; fm=mk('front'); put(fm,hx('#b8923c')*scr,1.,rough=.33,metal=1.); dx,dy=np.abs(fu-.5)*.16,(fv-.52)*.150; eg=np.min([np.hypot(dx/.55,dy)-.014,np.hypot(dx-.007,dy-.024)-.005,np.maximum(np.abs(dy-.006-.4*np.minimum(dx,.022)+.8*np.clip(dx-.022,0,1))-(.013-.14*dx),dx-.036)],0); put(fm,hx('#5b431a'),ed(np.abs(eg)-.0014,.0012)*.9,h=-1.); put(fm,hx('#b8923c')*1.1,ed(eg,.002)*.5,h=2.6); put(fm,hx('#5b431a'),ed(np.abs(np.minimum(np.minimum(fu,1-fu)*.16,np.minimum(fv,1-fv)*.15)-.008)-.0012,.001)*.7)
    if k=='bearb' or k=='cosh':
        b=uv('bag12'); bm=mk('bag12'); put(bm,cloth(c.get('bagc') or c.get('hatc','#9a2a24')),1.,rough=.92,metal=0)
        if b and k=='bearb': bu,bv=b; L=hx(c['bagl']); e=np.minimum(bu,1-bu); wv=np.abs(bu-.5-.16*np.sin(bv*26)); put(bm,L,np.clip(ed(np.abs(e-.10)-.025,.02)+ed(wv-.040,.03)*(bv<.92)+ed(np.hypot((bu-.5+.16*np.sin(bv*26+1.2))*1.,((bv*8.27)%1-.5)*.35)-.075,.03)*(bv<.9),0,1),rough=.7,h=1.2)
    if k=='andal':
        put(ht|mk('brim'),felt(c['hatc']),1.,rough=.93,metal=0); put(ht,hx('#0d0b0b'),ed(np.abs(hy-.004)-.009,.002),rough=.5,h=1.); put(mk('rib12'),hx(c.get('kerc','#9a2a24'))*S1(1+.2*np.sin(ah*30)),1.,rough=.9,metal=0); put(mk('brim'),hx('#0d0b0b'),ed(-(np.hypot(x/.92,hz/1.12)-.168),.002),rough=.5)
    if k=='opol':
        put(ht,felt(c['hatc']),1.,rough=.95,metal=0); put(ht,hx('#2a231c'),ed(np.abs(hy+.018)-.014,.002),rough=.9,h=1.); q=np.minimum(np.maximum(np.abs(x)-.0060,np.abs(hy-.016)-.026),np.maximum(np.abs(x)-.022,np.abs(hy-.020)-.0060)); q=np.minimum(q,np.maximum(np.abs(x)-.012,np.abs(hy+.004)-.0045)); put(ht&fz,gold,ed(q,.002),rough=.34,metal=1.,h=2.6)
    if k=='rhelm':
        put(ht,hx('#17131a')*S1(1+.3*mid),1.,rough=.34,metal=0); put(mk('crest'),hx('#17131a'),1.,rough=.34,metal=0); put(mk('mane'),hx('#17120f')*S1(1+.9*st),1.,rough=.9,metal=0); H[:]=H+mk('mane')*st*8; q=np.hypot(x/.040,(hy-.040)/.040); put(ht&fz,gold*scr,ed(q-1-.12*np.abs(np.sin(np.arctan2(x,hy-.040)*4)),.08),rough=.34,metal=1.,h=2.4); put(ht&fz,gold*.45,ed(np.abs(q-.45)-.06,.06)); put(ht,gold,ed(np.abs(hy+.032)-.004,.002),rough=.36,metal=1.,h=1.2)
        put(ht,gold*S1(1+.35*np.sin(hy*560)),ed(np.abs(np.abs(hz)-.0)-.010,.002)*(ax>.07)*(hy<.02),rough=.36,metal=1.,h=1.4)
    if k=='bico':
        put(ht,felt('#151316'),1.,rough=.9,metal=0); e=ed(-(hy-.126*np.clip(np.cos(x*6.4),0,1)**.55+.012),.003); (put(ht,gold if c['type']=='gen' else hx(c['hatl']),e,rough=.5,metal=.8 if c['type']=='gen' else 0,h=1.) if c['type']=='gen' or c.get('hatl') else 0)
        r=np.hypot(x-.05,hy-.034); put(ht&fz,hx(c.get('ckd','#a01e1e')),ed(r-.023,.002),rough=.8,h=1.4); put(ht&fz,hx('#c2952a') if c.get('ckd')=='#17151a' else hx('#7a1614'),ed(r-(.012 if c.get('ckd')=='#17151a' else .008),.002)); put(ht&fz,gold if c['type']=='gen' else hx(c.get('hatl') or '#d8d4c8'),ed(np.maximum(np.abs(x-.05)-.0035,np.abs(hy-.012)-.017),.0015),rough=.5,h=1.4)
    if c.get('mitb'): put(ht,cloth(c['mitb']),ed(-(hy-.012),.002),rough=.93,metal=0); put(ht,hx('#dcd6c6'),ed(np.abs(hy+.010)-.021,.002),rough=.85,metal=0,h=1.); put(ht,hx('#dcd6c6'),ed(np.minimum(ax,np.abs(np.abs(ah)-1.57)*.09)-.0045,.002)*(hy>.012),rough=.85,metal=0,h=1.); put(ht,gold,ed(np.min([np.hypot(((ah/(2*np.pi)*8)%1-.5)*.075,hy+.010)-.008],0),.002),rough=.35,metal=1.,h=1.6)
    if c.get('ckd12'): r=np.hypot(x,hy-.140); put(ht&fz,hx(c['ckd12']),ed(r-.018,.002),rough=.8); put(ht&fz,hx('#7a1614'),ed(r-.007,.002))
    # ---- 衣 ----
    if c.get('bars12'):
        W=.058+.030*ss(1.0,1.30,y)-.012*ss(1.30,1.36,y); pt=(1.345-1.02)/6; v=(y-1.02)/pt; dy=np.abs(v-np.round(v))*pt; put(T&fr&(y>1.0)&(y<1.365),hx(c['bars12'])*S1(1+.2*np.sin(x*900)),ed(np.maximum(dy-.0060,np.abs(ax-W*.62)-W*.36),.0015),rough=.75,h=1.)
        for s in 'LR': a,d,L=arm(s); put(a,hx(c['bars12']),ed(np.min([np.abs(d-(L-v)) for v in(.022,.044,.066)],0)-.0045,.0015)*(N_[...,2]>-.2),h=.8)
    if c.get('sard12'):
        for s in 'LR': a,d,L=arm(s); lat=np.abs(N_[...,2]-.55); put(a,hx(c['sard12']),ed(np.min([np.abs(d-(L-v)-.05*lat) for v in(.102,.120,.138)],0)-.0050,.0015)*(lat<.42),h=.9)
    if c.get('litz12'):
        nk,nb=g['neckm'](T,x,y,z); q=np.minimum(np.maximum(np.abs(np.abs(nb-.024)-.007)-.0034,np.abs(ax-.034)-.022),np.hypot(ax-.058,nb-.024)-.007); put((nk|mk('collar'))&(z>.02),hx(c['litz12']),ed(q,.0014),rough=.5,metal=.6,h=1.)
        for s in 'LR': a,d,L=arm(s); put(a,hx(c['litz12']),ed(np.min([np.maximum(np.abs(d-(L-v))-.0045,np.abs(N_[...,2]-.6)-.36) for v in(.022,.044,.066)],0),.002),rough=.5,metal=.6,h=.8)
    if c.get('paw12'):
        for s in 'LR': a,d,L=arm(s); lat=N_[...,2]-.45; put(a,hx(c['paw12']),ed(np.minimum(np.maximum(np.abs(d-(L-.050))-.004,np.abs(lat)-.38),np.hypot(lat*.09,d-(L-.090))-.007),.0015),h=1.)
    if c.get('sash12'): put(T,cloth(c['sash12'])*S1(1+.18*np.sin(y*620)),ed(np.abs(y-1.012)-.026,.003),rough=.8,h=2.4)
    if c.get('cuirc'):
        cu=mk('cuirass'); put(cu,hx(c['cuirc'])*S1(1+.25*mid+.3*big),1.,rough=.36,metal=0); d=dots(x,y,[(s*(.138-.02*abs(b-1.2)),b) for b in np.linspace(1.03,1.33,8) for s in(-1,1)],.0060); put(cu,gold,ed(d-1,.2),rough=.35,metal=1.,h=1.5); put(cu,hx(c.get('cuirr','#9a2620')),np.clip(ed(np.abs(y-.996)-.006,.002)+ed(np.abs(np.hypot(x,(y-1.415))-.108)-.006,.002)*fr,0,1),rough=.9,metal=0,h=1.); s_=ed(np.abs(ax-.092-.02*(1.36-y))-.016,.002)*(y>1.235); put(cu,gold*S1(1+.25*(np.sin(y*420)>0)),s_,rough=.4,metal=1.,h=1.2)
    if c.get('pel12'):
        f=uv('pel12'); m=mk('pel12','pels12'); col=c['pel12']; put(m,cloth(col),1.,rough=.93,metal=0); fold=np.sin(x*60+z*40)*.5; H[:]=H+m*fold*.8; br=hx(c.get('braid19') or '#c2a23f'); pm=mk('pel12')
        if f: fu,fv=f; put(pm,br*S1(1+.2*np.sin(fu*300)),ed(np.maximum(np.abs(((fv*13)%1)-.5)-.13,fu-.22),.05)*(fv<.85),rough=.6,h=1.4); put(pm,br,np.clip(ed(np.abs(fu-.235)-.008,.006)+ed(np.abs(fu-.60)-.007,.006)+ed(np.abs(fu-.88)-.007,.006),0,1)*(fv<.94),rough=.6,h=1.)
        put(mk('pels12'),br,ed(np.minimum(np.abs(y-1.03)-.0045,np.abs(y-1.045)-.003),.002),h=1.); fu_=fbm(xx*420,yy*420,3,s=9)-.5; put(mk('pelf12'),hx(c.get('pelf','#1b1512'))*S1(1+1.5*fu_),1.,rough=.95,metal=0); H[:]=H+mk('pelf12')*fu_*7
        put(T&fr,br*S1(1+.3*np.sin((x+y)*700)),ed(seg(x,y,(.12,1.385),(-.12,1.30))-.0055,.0015),rough=.6,h=2.2)
    if c.get('croll12'): m=mk('croll'); put(m,hx(c['croll12'])*S1(1+.2*mid+.10*np.sin(y*300+x*200)),1.,rough=.96,metal=0); H[:]=H+m*(fbm(x*50,z*8+y*9,3,s=41)-.5)*3
    if c.get('pack')=='ru': pk=mk('pack'); put(pk,hx('#17151a')*S1(1+.3*mid),1.,rough=.5,metal=0); q=np.min([np.abs(x-a) for a in(-.085,.085)],0); put(pk,hx('#cfc8b6'),ed(q-.010,.0015)*((z<-.2)|(np.abs(N_[...,1])>.5)),rough=.75,h=2.2); put(pk&(z<-.2),hx('#0d0c0d'),ed(np.abs(y-1.14)-.003,.002),h=-1.5)
    # ---- 腿 ----
    lg=mk('legL','legR')
    if c.get('boot12') or (c.get('mount') and c.get('boot')): put(lg,hx('#16120f')*S1(1+.3*mid),ed(y-.462,.003),rough=.55,metal=0) # 靴筒里的裤腿：膝盖一弯就从靴口、脚踝顶出来，涂成靴色
    if c.get('mount') and c['type']=='c19': put(lg,cloth(c['skc'] if c.get('skc') else c['coat']),ed(.952-y,.003),rough=.93)
    if c.get('knot12'): lx=ax-.095; q=np.min([np.abs(np.hypot(lx,(y-.800))-.018),np.abs(np.hypot(lx,(y-.765)/1.3)-.013),np.abs(np.hypot(np.abs(lx)-.020,y-.835)-.011)],0)-.0032; put(lg&(N_[...,2]>.25),hx(c['knot12']),ed(q,.0014),rough=.7,h=1.2)
    if c.get('gait12'):
        col,yt=c['gait12']; m=lg&(y<yt+.01); sx=np.where(x>0,1,-1); put(m,hx(col)*S1(1+.22*mid+.2*fine),ed(y-yt-.018*np.clip(z*8,-1,1),.003),rough=.86,h=1.2)
        if yt>.2: lat=N_[...,0]*sx; d=np.hypot(((y*22)%1-.5)/22,z+.010); put(m&(lat>.5)&(y<yt-.02),gold,ed(d-.0055,.002),rough=.4,metal=1.,h=1.4)
    if c.get('spat12'): sx=np.where(x>0,1,-1); lat=N_[...,0]*sx; d=np.hypot(((y*20)%1-.5)/20,z+.010); put(lg&(lat>.5)&(y<.30),hx('#b9b2a0'),ed(d-.0055,.002),rough=.5,h=1.4); put(lg&(lat>.4)&(y<.32),hx('#8a8474'),ed(np.abs(z+.018)-.0012,.001),h=-1.)
