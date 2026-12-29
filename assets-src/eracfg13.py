"""第十三批兵种：第一次世界大战（1916–1918），七国的步兵、突击兵、机枪炮手、军官。
兵器不画在人身上（arm='none'）：一个班里各拿各的，由游戏里另外挂到手上。
wb 英 wf 法 wd 德 wu 美 wi 意 wr 俄 wa 奥匈；_rif 步兵 _sto 突击 _crw 炮手机枪手 _hq 军官。"""
import numpy as np
from man import *
from era2 import *
import era5 as E5,eracfg5 as C5,eracfg2 as C2
from eracfg5 import C_
HAT13={'brod','adri','stah','bern','fura','papa','alph','bers','akap','offc','cmpg','tarc','gob'}
_hat=E5.hat6; E5.HAT6|=HAT13; E5.hat6=lambda k,c:hat13(k,c) if k in HAT13 else _hat(k,c)
C5.HATD5.update({'brod':(.11,.15),'adri':(.12,.13),'stah':(.11,.13),'bern':(.11,.13),'fura':(.08,.13),'papa':(.14,.13),'alph':(.12,.14),'bers':(.12,.13),'akap':(.09,.11),'offc':(.08,.13),'cmpg':(.13,.17),'tarc':(.10,.13),'gob':(.09,.12)})
X13=(dict(pch13=150,bag13=230,spk13=240,tin13=60,lug13=40,crst13=70,fea13=80,flp13=210,jrk13=300,rol13=130,dag13=30,bino13=60,brs13=60),dict(pch13=60,bag13=60,spk13=64,tin13=20,lug13=8,crst13=24,fea13=26,flp13=60,jrk13=90,rol13=40,dag13=10,bino13=18,brs13=16),dict(pch13=16,bag13=14,spk13=18,tin13=8,crst13=8,fea13=10,flp13=8,jrk13=26,rol13=14,bino13=6))
def brim13(fn,n=36,s=(0,0,1,.20)): return sheet('brim',fn,n,3,'hat',s,hd_,T=pl)
def stahl(aus=0):
    """M16 钢盔：圆顶，前檐平伸，到鬓角一折，两侧和脑后往下外张；aus=奥匈贝恩多夫式，张得平缓，顶上一枚圆钮"""
    P=dome('hat',[(.104,-.012),(.1085,-.010),(.1095,.012),(.1075,.042),(.098,.070),(.078,.092),(.046,.106),(.018,.111),(0,.112)],26)
    def fn(u,v):
        a=u*2*math.pi-math.pi; b=abs(a); t=min(max((b-.86)/.34,0),1); t=t*t*(3-2*t); bk=max(0,-math.cos(a)); fr=max(0,math.cos(a))
        dn=(.020*(1-t)+(.060+.012*bk)*t)*(1 if not aus else .84); w=(.024+.012*fr**3)*(1-t)+(.017+.016*bk**1.5)*t; q=v**(1.2 if t<.5 else 1.0)
        r=.1085+w*(v**(1.0-.0*t) if t<.5 else v**1.55); return (math.sin(a)*r*.90,-.010-dn*q,math.cos(a)*r*1.12)
    P+=brim13(fn,48)
    for sx in(1,-1): V,F=tubeg([(sx*.092,.024,.020),(sx*.110,.026,.022),(sx*.112,.026,.022)],[.0095,.0085,.002],8); P.append(Part('lug13',pl(V),F,planar_uv(V,F,'hat',(1,2),sub_=SC_),hd_(V),'hat'))
    if aus: P+=[p for p in plume([(0,.108,0),(0,.116,0),(0,.1165,0)],[.014,.011,.002],'lug13',SC_,8)]
    return P
def adrian(crest=1):
    P=dome('hat',[(.099,-.030),(.106,-.028),(.1085,-.004),(.106,.032),(.093,.066),(.066,.092),(.030,.104),(0,.106)],24)
    def fn(u,v):
        a=u*2*math.pi-math.pi; c=math.cos(a); w=.010+.030*max(0,c)**1.6+.028*max(0,-c)**1.6; r=.106+w*v; return (math.sin(a)*r*.90,-.027-(.010+.016*max(0,c)**2+.020*max(0,-c)**2)*v**1.2,math.cos(a)*r*1.12)
    P+=brim13(fn,40)
    if crest: P+=plume([(0,.050,.108),(0,.082,.088),(0,.108,.050),(0,.120,0),(0,.112,-.050),(0,.086,-.088),(0,.054,-.108)],[(.004,.005),(.009,.010),(.013,.011),(.015,.011),(.013,.011),(.009,.010),(.004,.005)],'crst13',SC_,7)
    return P
def pkcap(r=.122,h=.050,tilt=.0,w=.046,dip=.030,sag=.0):
    """大檐帽：帽圈、往外撑开的软顶、帽檐"""
    P=dome('hat',[(.094,-.024),(.1005,-.024),(.1015,.010),(r*.97,h*.72),(r,h),(r*.93,h+.012),(r*.55,h+.013),(0,h+.010)],26); V=P[0].V; t=np.clip((V[:,1]-HC[1]-.01)/.04,0,1); z=V[:,2]-HC[2]; V[:,1]+=t*(tilt*z-sag*np.abs(V[:,0])); P[0].V=V; return P+visor(2.3,.098,w,y=-.019,dip=dip)
def hat13(k,c):
    P=[]
    if k=='brod': # 浅碟形钢盔，宽沿略微下垂
        P+=dome('hat',[(.105,-.020),(.110,-.018),(.111,.004),(.106,.034),(.092,.060),(.066,.080),(.032,.090),(0,.092)],26)
        P+=brim13(lambda u,v:(lambda a:(math.sin(a)*(.110+.046*v)*.95,-.017-.014*v**1.3-.005*v*abs(math.sin(a)),math.cos(a)*(.110+.041*v)*1.10))(u*2*math.pi-math.pi),40)
    elif k=='adri': P+=adrian()
    elif k=='bers': # 神射手：头盔右侧一大把公鸡尾羽
        P+=adrian()
        for i in range(7): a=-.55+i*.16; P+=plume([(-.098,.020,.030-.012*i),(-.125,.050-.006*i,.010-.030*i),(-.140-.004*i,.040-.020*i,-.030-.036*i),(-.128,-.012-.018*i,-.070-.030*i)],[(.004,.006),(.010,.017),(.010,.020),(.003,.008)],'fea13',SP_,6)
    elif k=='stah': P+=stahl()
    elif k=='bern': P+=stahl(1)
    elif k=='fura': P+=pkcap(.121,.056,.10,.040,.026,.05)
    elif k=='offc': P+=pkcap(.128,.050,.12 if not c.get('stiff') else .22,.046,.030,.03)
    elif k=='tarc': # 水兵无檐帽：窄帽圈，上面往外撑的平顶；法国的顶上一个红绒球，德俄奥的帽后垂两根飘带
        P+=dome('hat',[(.094,-.026),(.1005,-.026),(.1010,.012),(.112,.026),(.1225,.042),(.121,.055),(.098,.064),(.05,.067),(0,.067)],28)
        if c.get('pomc'): P+=plume([(0,.062,0),(0,.076,0),(0,.090,0)],[.012,.021,.008],'pom')
        if c.get('rib13'):
            for sx in(1,-1): P+=plume([(sx*.012,-.010,-.112),(sx*.020,-.055,-.126),(sx*.026,-.105,-.128),(sx*.032,-.160,-.132)],[(.010,.0015),(.011,.0015),(.011,.0015),(.010,.0012)],'crst13',SC_,5)
    elif k=='gob': # 美国水兵的白帆布帽：帽边一圈翻上来
        P+=dome('hat',[(.095,-.020),(.101,-.020),(.100,.014),(.090,.044),(.058,.062),(0,.066)],26)
        P+=brim13(lambda u,v:(lambda a:(math.sin(a)*(.1025+.013*v)*.95,-.019+.050*v,math.cos(a)*(.1025+.013*v)*1.10))(u*2*math.pi-math.pi),40)
    elif k=='papa': # 羊皮高帽
        V,F=lathe([(.098,-.030),(.116,-.024),(.122,.020),(.119,.070),(.106,.098),(.060,.106),(0,.104)],24,.92,1.10); a=np.arctan2(V[:,0],V[:,2]); V=V*(1+.05*(fbm(a*4+V[:,1]*9,V[:,1]*34,3)-.5)*2)[:,None]; P.append(Part('hat',pl(V),F,cyl_uv(V,F,(0,.32,0),(0,-.05,0),'hat',(0,0,1),v0=.18,v1=.37),hd_(V),'hat'))
    elif k=='alph': # 山地兵毡帽：后檐翻起，左侧一根羽毛插在绒球里
        P+=dome('hat',[(.095,-.030),(.102,-.030),(.101,.010),(.094,.050),(.080,.078),(.045,.092),(0,.086)],24)
        P+=brim13(lambda u,v:(lambda a,c_:(math.sin(a)*(.101+.040*v*(1-.35*max(0,-c_)))*.94,-.027-.016*v*max(0,c_)+.050*v*max(0,-c_)**1.4,math.cos(a)*(.101+.042*v*(1-.45*max(0,-c_)))*1.10))(u*2*math.pi-math.pi,math.cos(u*2*math.pi-math.pi)),40)
        P+=plume([(.096,.000,.010),(.106,.014,.008),(.100,.030,.006)],[.004,.014,.004],'pom')+plume([(.104,.016,.006),(.118,.090,-.012),(.122,.180,-.040),(.112,.250,-.082),(.104,.272,-.104)],[(.003,.004),(.004,.011),(.004,.014),(.003,.011),(.001,.003)],'fea13',SP_,6)
    elif k=='akap': # 奥匈野战便帽：矮筒，两侧护耳翻起在前面用两粒扣子扣住，短软檐
        P+=dome('hat',[(.094,-.034),(.100,-.034),(.101,-.004),(.0985,.040),(.095,.062),(.082,.070),(0,.066)],24); V=P[0].V; t=np.clip((V[:,1]-HC[1])/.07,0,1); V[:,1]-=.16*t*np.clip(V[:,2]-HC[2],-.03,.12); P[0].V=V
        P+=sheet('flp13',lambda u,v:(lambda a:(math.sin(a)*(.1045-.001*v)*.92,-.026+(.048-.020*max(0,math.cos(a))**3)*v,math.cos(a)*(.1045-.001*v)*1.125))(u*2*math.pi-math.pi),36,3,'hat',TL,hd_,T=pl)+visor(2.2,.097,.040,dip=.026)
        if c.get('fea'): P+=plume([(.100,.010,-.01),(.118,.060,-.030),(.126,.100,-.070),(.112,.095,-.112),(.100,.070,-.130)],[(.003,.004),(.007,.014),(.008,.020),(.006,.016),(.002,.004)],'fea13',SP_,7)
    elif k=='cmpg': # 美军宽檐军官帽：四凹尖顶
        P+=dome('hat',[(.095,-.030),(.102,-.030),(.101,.020),(.092,.068),(.066,.100),(.028,.114),(0,.116)],28); V=P[0].V; q=V-HC; a=np.arctan2(q[:,0],q[:,2]); t=np.clip((q[:,1]-.02)/.06,0,1)*np.clip((.114-q[:,1])/.03,0,1); V[:,[0,2]]=HC[[0,2]]+q[:,[0,2]]*(1-.20*t*np.abs(np.cos(2*a))**2)[:,None]; P[0].V=V
        P+=brimr(.066,.006,y=-.028,r=.102)
    return joinp(P)
# ---------- 身上 ----------
def bx(nm,c,h,b,R=None,s=(0,.36,.28,.30),reg='misc',ax=(0,1),r=.0):
    if r: # 布包、皮盒：圆角的软方块，面朝最薄的那个方向
        t=int(np.argmin(h)); o=[i for i in range(3) if i!=t]; V,F=lathe([(0,-1),(.90,-1),(1,-.72),(1.02,0),(1,.72),(.90,1),(0,1)],20); a=np.arctan2(V[:,0],V[:,2]); q=np.hypot(V[:,0],V[:,2]); k=(np.abs(np.sin(a))**7+np.abs(np.cos(a))**7)**(-1/7); L=np.zeros_like(V); L[:,o[0]]=np.sin(a)*k*q*h[o[0]]; L[:,o[1]]=np.cos(a)*k*q*h[o[1]]; L[:,t]=V[:,1]*h[t]*(1+.10*(1-q**2)); 
        if sum(np.dot(L[f[0]]-L.mean(0),np.cross(L[f[1]]-L[f[0]],L[f[2]]-L[f[0]])) for f in F if len(f)>2)<0: F=[list(f)[::-1] for f in F]
        V=(L@np.asarray(R).T if R is not None else L)+np.array(c); return Part(nm,V,F,planar_uv(V,F,reg,ax,sub_=s),one(b,len(V)),reg)
    V,F=box(c,h,R) if R is not None else box(c,h)
    if r: V=smooth(V,F,1,r)
    return Part(nm,V,F,planar_uv(V,F,reg,ax,sub_=s),one(b,len(V)),reg)
def extra(c):
    P=[]; k=c.get('kit13')
    if not k: return P
    PS=(.40,.36,.28,.16); BS=(0,.36,.38,.40)
    if k.get('web'): # 英 1908、美 1910 式编织带：腰前两侧各一排弹袋
        for sx in(1,-1):
            for i in range(3):
                a=.40+i*.34; P.append(bx('pch13',(sx*math.sin(a)*.176,1.012 if k['web']==1 else .995,math.cos(a)*.150-.002),(.024,.046 if k['web']==1 else .034,.016),'hips',rodr((0,1,0),sx*a),PS))
            if k['web']==1:
                for i in range(2): a=.52+i*.34; P.append(bx('pch13',(sx*math.sin(a)*.180,1.078,math.cos(a)*.154-.002),(.022,.024,.014),'spine',rodr((0,1,0),sx*a),PS))
    if k.get('lea'): # 皮弹盒：n 个一侧
        for sx in(1,-1):
            for i in range(k['lea']): a=(.34 if k['lea']>1 else .50)+i*.30; P.append(bx('pch13',(sx*math.sin(a)*.174,.986,math.cos(a)*.150),(.024 if k['lea']>1 else .036,.032,.020),'hips',rodr((0,1,0),sx*a),PS))
    if k.get('gas')=='sbr': P.append(bx('bag13',(0,1.235,.158),(.088,.082,.030),'chest',rodr((1,0,0),-.08),BS,r=.05)) # 胸前小盒式防毒面具包
    if k.get('gas')=='tin': # 德国防毒面具铁罐，挂在左后腰
        V,F=tubeg([(.150,.90,-.105),(.150,1.055,-.112)],.050,12); P.append(Part('tin13',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.70,.0,.28,.34)),one('hips',len(V)),'misc'))
    if k.get('gas')=='bag': P.append(bx('bag13',(-.175,.955,-.020),(.034,.075,.080),'hips',None,BS,ax=(2,1),r=.06))
    if k.get('bread'): P.append(bx('spk13',(-.115,.905,-.128),(.080,.080,.030),'hips',rodr((0,1,0),.55),BS,r=.06)) # 干粮袋
    if k.get('two'): P+= [bx('spk13',(sx*.180,.885,-.050),(.030,.090,.085),'hips',rodr((0,0,1),sx*.10),BS,ax=(2,1),r=.06) for sx in(1,-1)] # 法军左右两个挎包
    if k.get('gren'): # 腋下两只手榴弹袋
        for sx in(1,-1): P.append(bx('bag13',(sx*.158,1.105,.072),(.052,.088,.040),'spine',rodr((0,1,0),sx*.70),BS,r=.08))
    if k.get('pack'): # 背上的小包，steel 盔下的卷毯
        P.append(bx('spk13',(0,1.215,-.178),(.128,.120,.050),'chest',None,BS,r=.05))
        if k['pack']>1:
            t=np.linspace(-1.9,1.9,15); V,F=tubeg([(math.sin(a)*.158,1.205+math.cos(a)*.158 if abs(a)<1.57 else 1.205-(abs(a)-1.57)*.30,-.182) for a in t],[.030]*15,8); P.append(Part('rol13',V,F,planar_uv(V,F,'misc',(0,1),sub_=(0,0,.5,.3)),one('chest',len(V)),'misc'))
        if k['pack']>2: V,F=tubeg([(x,1.350,-.180) for x in np.linspace(-.17,.17,7)],[.028]+[.043]*5+[.028],10); P.append(Part('rol13',V,F,planar_uv(V,F,'misc',(0,1),sub_=(0,0,.5,.3)),one('chest',len(V)),'misc'))
    if k.get('spade'): # 小锹，别在左后腰
        P.append(bx('dag13',(.168,.965,-.060),(.006,.070,.055),'hips',rodr((0,0,1),.06),(.72,0,.1,.3),ax=(2,1))); V,F=tubeg([(.170,.90,-.060),(.182,.66,-.075)],.012,6); P.append(Part('dag13',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.72,0,.1,.3)),one('hips',len(V)),'misc'))
    if k.get('dag'): V,F=tubeg([(.150,1.045,.075),(.158,.98,.080),(.166,.83,.080),(.168,.80,.080)],[(.008,.010),(.012,.016),(.010,.013),(.003,.004)],6); P.append(Part('dag13',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.72,0,.1,.3)),one('hips',len(V)),'misc'))
    if k.get('bino'): # 军官：胸前望远镜、右胯手枪套
        P.append(bx('bino13',(0,1.150,.158),(.062,.040,.026),'chest',None,(.40,.36,.13,.16),r=.03)); P.append(bx('bino13',(-.176,.945,.020),(.024,.075,.040),'hips',rodr((0,0,1),-.10),(.40,.36,.13,.16),ax=(2,1),r=.05))
    return joinp(P)
KH='#6f6040'; HB='#768a99'; FG='#5c6152'; SG='#5f615b'; OD='#665a3a'; GV='#6a705a'; RK='#7f7550'; HG_='#757e82'; AF='#696c5c'
def west(C):
    W={}; u=C2.u; b=C_(C2.U_,mud=1.1,arm='none',nb=None); N=lambda base,coat,trou,hat,kit=None,**k:u(base,coat,trou,hat,'none',kit13=kit or {},**k)
    ln='#4a3220'
    # ---- 英国：1902 式卡其常服、绑腿、1908 式编织装具；突击兵套皮背心 ----
    gb=C_(b,hair='#6b4a2a',button='#8a6a35',pipe=KH,hatc='#5d563c',putt='#7a6c49',wbelt='#877a52',brace='#877a52',pock=1,skirt=(.76,0,.05),kit=1,kitc='#5b5540',web13='#877a52',strapc=KH)
    W['wb_rif']=N(gb,KH,KH,'brod',dict(web=1,gas='sbr',pack=1,spade=1))
    W['wb_sto']=N(gb,KH,KH,'brod',dict(web=1,gas='sbr',gren=1),jerk='#6b4a2c')
    W['wb_crw']=N({**gb,'kit':None},KH,KH,'brod',dict(gas='sbr'))
    W['wb_hq']=N({**gb,'kit':None},'#746344','#8a7a58','offc',dict(bino=1),hatc='#746344',wbelt='#5b3018',brace=None,sam='#5b3018',lapel13=1,skirt=(.72,0,.06),stache=1)
    # ---- 法国：天蓝灰双排扣大衣、亚德里安盔、同色绑腿、三只皮弹盒、左右挎包；外籍军团穿芥末卡其 ----
    fr=C_(b,hair='#3a2a1c',stache=1,button='#8f8a78',pipe=HB,hatc='#5f7384',putt='#6d8294',wbelt='#4a2c18',brace='#4a2c18',dbl=1,skirt=(.48,.05,.14),kit=1,kitc='#5f7384',bag='#8d8468',badge='gren')
    W['wf_rif']=N(fr,HB,'#7c90a2','adri',dict(lea=1,two=1,pack=3))
    W['wf_sto']=N({**fr,'dbl':None,'skirt':(.76,0,.05)},HB,'#7c90a2','adri',dict(two=1,gren=1,dag=1),pock=1)
    W['wf_crw']=N({**fr,'dbl':None,'skirt':(.76,0,.05),'kit':None},HB,'#7c90a2','adri',dict(gas='bag'))
    MU='#7f6d42'; W['wf_leg']=N({**fr,'pipe':MU},MU,MU,'adri',dict(lea=1,two=1,pack=2),hatc='#6a5f42',putt='#7a6c49',kitc='#6a5f42')
    W['wf_hq']=N({**fr,'dbl':None,'kit':None,'skirt':(.74,0,.05)},'#7f94a8','#8297ab','kepi',dict(bino=1),hatc='#7f94a8',hatg=1,wbelt='#4a2c18',brace=None,sam='#4a2c18',cuffr='#b08a3a',pock=1)
    # ---- 德国：原野灰 1915 式短上衣、M16 钢盔、三联弹盒、防毒面具罐；突击队打绑腿、膝肘贴皮、盔上画迷彩 ----
    de=C_(b,hair='#8a6a3a',button='#4a4a3c',pipe=FG,hatc='#565c4c',wbelt='#241a12',brace='#2c2016',skirt=(.74,0,.05),kit=1,kitc='#4c5044',hid=1,collar='#4a5142',strapc='#4a5142')
    W['wd_rif']=N(de,FG,SG,'stah',dict(lea=3,gas='tin',bread=1,pack=2,spade=1),boot=1,bootl=1)
    W['wd_sto']=N({**de,'kit':None},FG,SG,'stah',dict(lea=2,gas='tin',gren=1,spade=1),putt='#565a4c',camo=('#5b6144','#6b4a2c','#8a7a48'),knee='#4a3220')
    W['wd_crw']=N({**de,'kit':None},FG,SG,'stah',dict(gas='tin'),boot=1,bootl=1)
    W['wd_hq']=N({**de,'kit':None},'#666c5c','#5c5f58','offc',dict(bino=1,gas='tin'),stiff=1,hatc='#666c5c',hatb='#8a2a22',wbelt='#5b3a20',brace=None,boot=1,bootl=1,strapg=1,skirt=(.72,0,.06))
    # ---- 美国：橄榄褐立领上衣、M1917 盔、编织子弹带；陆战队穿森林绿 ----
    us=C_(b,hair='#5b3f26',button='#4a3a20',pipe=OD,hatc='#585338',putt='#7d7046',wbelt='#8d8158',brace='#8d8158',pock=1,skirt=(.80,0,.04),kit=1,kitc='#6b6440',web13='#8d8158')
    W['wu_rif']=N(us,OD,OD,'brod',dict(web=2,gas='sbr',pack=1))
    W['wu_sto']=N(us,OD,OD,'brod',dict(web=2,gren=1,gas='sbr'),band13='#7d7046')
    W['wu_crw']=N({**us,'kit':None},OD,OD,'brod',dict(gas='sbr'))
    MG_='#4f5640'; W['wu_mar']=N({**us,'pipe':MG_},MG_,MG_,'brod',dict(web=2,gas='sbr',pack=1),badge='ega')
    W['wu_hq']=N({**us,'kit':None},OD,'#77694a','cmpg',dict(bino=1),hatc='#8a774c',cordc='#b08a3a',wbelt='#5b3018',brace=None,sam='#5b3018',boot=1,bootl=2)
    # ---- 意大利：灰绿，亚德里安盔，领上兵种火焰章；阿尔迪蒂敞领露黑毛衣；神射手的羽毛；山地兵毡帽 ----
    it=C_(b,hair='#241812',button='#5b5a48',pipe=GV,hatc='#5f6652',putt='#666c57',wbelt='#5a5f48',brace=None,skirt=(.74,0,.05),kit=1,kitc='#5f6652',neckst='#5a5f48')
    W['wi_rif']=N(it,GV,GV,'adri',dict(lea=2,gas='bag',bread=1,pack=2),pat13='#7a2620',badge='gren',pchc='#6b7058')
    W['wi_sto']=N({**it,'neckst':None},GV,GV,'adri',dict(gren=1,dag=1,gas='bag'),open13='#1c2420',pat13='#121214',badge=None,wbelt='#3a2a1c')
    W['wi_crw']=N({**it,'kit':None,'neckst':None},GV,GV,'adri',dict(gas='bag'),pat13='#121214',badge='gren')
    W['wi_ber']=N(it,GV,GV,'bers',dict(lea=2,gas='bag',pack=1),pat13='#8a1f2a',badge='gren',pchc='#6b7058',feac='#14201c')
    W['wi_alp']=N(it,GV,GV,'alph',dict(lea=2,bread=1,pack=2),hatc='#666b55',pat13='#33523a',pomc='#8a2a22',feac='#1a1410',pchc='#6b7058',beard=1)
    W['wi_hq']=N({**it,'kit':None,'neckst':None},'#737963','#737963','kepi',dict(bino=1),hatc='#737963',hatg=1,wbelt='#5b3a20',sam='#5b3a20',boot=1,bootl=1,pat13='#7a2620',pock=1)
    # ---- 俄国：卡其套头军衣、大檐帽、长靴、斜挎大衣卷；西伯利亚射手戴羊皮帽 ----
    ru=C_(b,hair='#6b4a2a',stache=1,button='#5b4a34',pipe=RK,hatc='#7a7050',wbelt='#5b3a22',brace=None,skirt=(.72,0,.07),boot=1,bootl=1,kit=1,kitc='#8a7f60',roll19=1,rollc='#7d776a',gym=1,pchc='#5b3a22')
    W['wr_rif']=N(ru,RK,RK,'fura',dict(lea=1,bread=1))
    W['wr_sto']=N({**ru,'roll19':None,'kit':None},RK,'#6b6446','adri',dict(lea=1,gren=1,spade=1,dag=1),hatc='#6b6448',badge='eag')
    W['wr_crw']=N({**ru,'roll19':None,'kit':None},RK,RK,'fura',dict(gas='bag'))
    W['wr_sib']=N(ru,'#7a704e',RK,'papa',dict(lea=1,bread=1),furc='#6a665e',strapc='#8a2a22',strap2='#8a2a22',beard=1)
    W['wr_hq']=N({**ru,'roll19':None,'kit':None,'gym':None},'#857a55','#4c5a66','fura',dict(bino=1),hatc='#857a55',sam='#5b3a22',strapg=1,pock=1)
    # ---- 奥匈：狗鱼灰，野战便帽，领章；冲锋队戴贝恩多夫盔穿原野灰；帝国猎兵帽上黑鸡羽 ----
    ah=C_(b,hair='#5b3f26',stache=1,button='#6a6a60',pipe=HG_,hatc='#707c84',putt='#707b82',wbelt='#5b3a22',brace='#5b3a22',pock=1,skirt=(.76,0,.05),kit=1,kitc='#6a747a',pchc='#5b3a22')
    W['wa_rif']=N(ah,HG_,HG_,'akap',dict(lea=2,bread=1,pack=2,spade=1),pat13='#7a5230')
    W['wa_sto']=N({**ah,'kit':None,'pipe':AF},AF,AF,'bern',dict(lea=2,gren=1,gas='tin',dag=1,spade=1),hatc='#5d5a42',putt='#666a5a',pat13='#33523a')
    W['wa_crw']=N({**ah,'kit':None},HG_,HG_,'akap',dict(gas='tin'),pat13='#7a2620')
    W['wa_kai']=N(ah,HG_,HG_,'akap',dict(lea=2,bread=1,pack=2),pat13='#3f6b34',fea=1,feac='#10181a')
    W['wa_hq']=N({**ah,'kit':None},'#808c94','#808c94','akap',dict(bino=1),pat13='#7a5230',hatg13=1,boot=1,bootl=1)
    # ---- 各国军舰上的水兵和军官：深蓝套头水兵服、大方领镶三道白边；军官双排扣藏青短大衣、大檐帽 ----
    NV='#1d2638'; tr=C_(b,hair='#6b4a2a',mud=.05,clean13=1,hid=1,tar13='#456488',tarv='#d6d2c6',pipe=NV,hatc='#171d2b',wbelt=None,brace=None,skirt=(.84,0,.035),kit=None,putt=None)
    W['wb_tar']=N(tr,NV,NV,'tarc',rbn='#0e1016')
    W['wd_tar']=N({**tr,'hair':'#8a6a3a'},NV,NV,'tarc',rbn='#0e1016',rib13=1,tar13='#3d5f8c')
    W['wf_tar']=N({**tr,'hair':'#3a2a1c'},NV,NV,'tarc',pomc='#a02420',rbn='#0e1016',stache=1,tarv='stripe')
    W['wu_tar']=N({**tr,'hair':'#5b3f26'},NV,NV,'gob',hatc='#dcd8cc',tar13='#1d2638')
    # 二战：日本、中国水兵夏天的白色水兵服、藏青大方领、白帽套黑飘带；美国水兵的蓝布衬衫、丹宁裤、白帆布帽
    WS='#d2cec0'; W['xj_tar']=N({**tr,'hair':'#15100c','tone':2,'pipe':WS},WS,WS,'tarc',rbn='#11141c',rib13=1,hatc='#d9d5c8',tar13='#33456b',tarv='#d6d2c6')
    W['xu_tar']=N({**tr,'hair':'#5b3f26','tar13':None,'pipe':'#7d90a5'},'#7d90a5','#2c3a50','gob',hatc='#dcd8cc',button='#c9c6ba')
    W['ww_noff']=N({**tr,'tar13':None,'hid':None},'#1a2130','#1a2130','offc',hatc='#1a2130',button='#b08a3a',dbl=1,cuffr='#b08a3a',lapel13=2,skirt=(.72,0,.05),stache=1)
    for q in W.values():
        q['n13']=1; q['kit13']=q.get('kit13') or {}
        for a in[a for a,v in q.items() if v is None and a not in('lapel',)]: q.pop(a)
    C.update(W)
def paint_(g,c):
    if not c.get('n13'): return
    k=c['hat']; mk,put,ed,cloth,hx,ss,fbm,seg,dots=[g[q] for q in('mk','put','ed','cloth','hx','ss','fbm','seg','dots')]; x,y,z,P,N_,H,ax,fr,mid,fine,big,xx,yy=[g[q] for q in('x','y','z','P','N','H','ax','fr','mid','fine','big','xx','yy')]; S1=lambda a:a[...,None]; hy=y-HC[1]; hz=z-HC[2]; fz=hz>0; ah=np.arctan2(x,hz); T=mk('torso'); gold=hx('#b08a3a'); K=c['kit13']; nk,nb=g['neckm'](T,x,y,z); B_=T&~nk
    grit=fbm(xx*900,yy*900,2,s=91)-.5; ht=mk('hat','brim'); hc=c.get('hatc','#5d563c')
    # ---- 钢盔：哑光漆，磕碰处露底，沾泥 ----
    if k in('brod','adri','stah','bern','bers'):
        m=ht|mk('lug13','crst13'); put(m,hx(hc)*S1(1+.16*mid+.22*grit+.14*big),1.,rough=.74,metal=0); H[:]=H+m*grit*1.6
        if c.get('camo'): # 1918 年的多边形迷彩，色块之间一道黑线
            a1,a2,a3=c['camo']; r1=np.sin(ah*2+hy*16+.6)+.8*np.sin(ah*3-hy*24+1.3); lv=np.floor((r1+1.8)*.95); put(m,hx(a2)*S1(1+.2*mid+.2*grit),(lv%3==1)*1.,rough=.76); put(m,hx(a3)*S1(1+.2*mid+.2*grit),(lv%3==2)*1.,rough=.76); e=np.abs(((r1+1.8)*.95)%1-.5); put(m,hx('#17160f'),ed(.5-e-.035,.02),rough=.8)
        put(m,hx('#7a6a4c')*S1(1+.3*mid),np.clip((big+.18)*2.0,0,.42),rough=.92); put(ht,np.array([.30,.30,.29]),np.clip((grit-.36)*6,0,.6),rough=.5,metal=.6)
        if k in('adri','bers'):
            b=c.get('badge'); q=None
            if b=='gren': q=np.minimum(np.hypot(x,hy-.026)-.013,np.maximum(ax-.010*np.clip(1-(hy-.050)/.03,0,1)*(1+.4*np.sin(hy*400)),np.abs(hy-.050)-.018))
            if b=='eag': q=np.min([np.hypot(x/.5,hy-.034)-.018,np.maximum(np.abs(hy-.046-.3*ax)-.010,ax-.030),np.hypot(ax-.009,hy-.062)-.006],0)
            if q is not None: put(mk('hat')&fz,hx(hc)*.62,ed(q-.0022,.0015)); put(mk('hat')&fz,hx(hc)*1.16,ed(q,.0015),rough=.6,h=3.)
            put(mk('hat'),hx(hc)*.55,ed(np.abs(hy+.024)-.0022,.0015))
        if k=='brod': put(mk('hat'),hx(hc)*.6,ed(np.abs(hy+.016)-.0025,.002)); (put(mk('hat')&fz,hx('#2a2118'),ed(np.minimum(np.hypot(x,hy-.030)-.011,np.maximum(np.abs(hy-.036)-.004,ax-.020)),.0015),rough=.45,metal=.6,h=2.) if c.get('badge')=='ega' else 0)
        hd=mk('head'); sd=np.where(ax>.030,seg(z,y,(.030,1.60),(.092,1.468)),np.abs(z-.092)+9*(y>1.478)); put(hd,hx('#3a2718'),ed(sd-.0052,.0012),rough=.6,h=1.2) # 盔带
    if k in('fura','offc'):
        put(mk('hat'),cloth(hc),1.,rough=.94,metal=0); put(mk('hat'),cloth(c.get('hatb') or hc)*(1. if c.get('hatb') else .86),ed(np.abs(hy+.007)-.019,.0015),rough=.92,h=.8); put(mk('visor'),hx(hc)*.82 if k=='fura' or c['coat']!='#666c5c' else hx('#0d0c0c'),1.,rough=.7 if k=='fura' else .35,metal=0)
        q=np.hypot(x/.011,(hy+.004)/.0145); 
        if c['hair']=='#6b4a2a' and k=='fura': put(mk('hat')&fz,hx('#c9b88a'),ed(q-1,.1),rough=.45,h=2.); put(mk('hat')&fz,hx('#17130f'),ed(q-.72,.1)); put(mk('hat')&fz,hx('#b8742a'),ed(q-.42,.1))
        elif c.get('stiff'): put(mk('hat')&fz,hx('#17130f'),ed(np.hypot(x,hy+.004)-.009,.001)); put(mk('hat')&fz,hx('#d8d4c8'),ed(np.hypot(x,hy+.004)-.006,.001)); put(mk('hat')&fz,hx('#17130f'),ed(np.hypot(x,hy-.028)-.009,.001)); put(mk('hat')&fz,hx('#a8281f'),ed(np.hypot(x,hy-.028)-.004,.001))
        else: put(mk('hat')&fz,hx('#8a6a35'),ed(np.hypot(x/.013,(hy-.004)/.016)-1,.1),rough=.35,metal=1.,h=2.)
        put(mk('hat')&fz,hx('#3a2414') if k=='offc' else hx(hc)*.7,ed(np.abs(hy+.019)-.0045,.0012)*(np.abs(ah)<1.3),rough=.5,h=1.4)
    if k=='tarc':
        put(ht,cloth(hc),1.,rough=.95,metal=0); put(mk('hat'),hx(c['rbn']),ed(np.abs(hy+.006)-.0145,.0012),rough=.55,h=1.2); put(mk('hat')&fz,hx('#b89a52'),ed(np.abs(hy+.006)-.0036,.001)*(np.abs(ah)<.52)*(np.abs((ah*26)%1-.5)<.34),rough=.45,metal=.5); put(mk('hat'),cloth(hc)*.6,ed(np.abs(hy-.045)-.0014,.001)); put(mk('pom'),cloth(c.get('pomc','#a02420')),1.,rough=.96,metal=0); put(mk('crst13'),hx(c['rbn']),1.,rough=.55,metal=0)
    if k=='gob': put(ht,cloth(hc)*S1(1+.05*mid),1.,rough=.95,metal=0); put(mk('brim'),cloth(hc)*.82,ed(np.abs((hy*150)%1-.5)-.12,.08)*.5)
    if k=='papa': st=fbm(xx*160,yy*160,3,s=5)-.5; m=mk('hat'); put(m,hx(c['furc'])*S1(1+1.0*st+.4*mid),1.,rough=.97,metal=0); H[:]=H+m*st*9; put(m,cloth(RK),ed(-(hy-.094),.004)); q=np.hypot(x/.011,(hy-.030)/.0145); put(m&fz,hx('#c9b88a'),ed(q-1,.1),h=2.); put(m&fz,hx('#17130f'),ed(q-.70,.1))
    if k=='alph':
        put(ht,hx(hc)*S1(1+.30*fine+.25*mid),1.,rough=.96,metal=0); put(mk('hat'),hx(hc)*.62,ed(np.abs(hy+.012)-.012,.002),rough=.9,h=1.); put(mk('pom'),cloth(c.get('pomc','#8a2a22')),1.,rough=.96,metal=0); q=np.min([np.maximum(np.abs(hy-.034-.35*ax)-.007,ax-.030),np.hypot(x,hy-.030)-.010],0); put(mk('hat')&fz,hx('#2a2a22'),ed(q,.0015),rough=.6,h=2.)
    if k=='akap':
        put(mk('hat','flp13'),cloth(hc),1.,rough=.94,metal=0); put(mk('flp13'),hx(hc)*.62,ed(ax-.0016,.001)*fz); put(mk('flp13')&fz,hx('#8a8a80'),ed(np.minimum(np.hypot(ax-.009,hy+.006)-.0045,9),.001),rough=.4,metal=1.,h=2.); put(mk('visor'),hx(hc)*.8,1.,rough=.8,metal=0); q=np.hypot(x,hy-.036); put(mk('hat')&fz,hx('#8a6a35'),ed(q-.010,.001),rough=.35,metal=1.,h=2.); put(mk('hat')&fz,hx('#3a2a14'),ed(q-.005,.001))
        if c.get('hatg13'): put(mk('hat')&fz,gold,ed(np.abs(ah-.0)-.05,.02)*0)
    if k=='cmpg':
        put(ht,hx(hc)*S1(1+.26*fine+.22*mid),1.,rough=.96,metal=0); put(mk('hat'),hx(hc)*.6,ed(np.abs(hy+.016)-.010,.0015),h=1.); put(mk('hat'),hx(c.get('cordc','#b08a3a'))*S1(1+.3*np.sin(ah*120)),ed(np.abs(hy+.012)-.0035,.001),rough=.7,h=2.)
    if k=='kepi' and c.get('hatg'): put(mk('visor'),hx('#0f0d0d'),1.,rough=.3,metal=0)
    fm=mk('fea13')
    if fm.any(): q=fbm(xx*500,yy*60,3,s=93)-.5; put(fm,hx(c.get('feac','#14181a'))*S1(1+1.1*q),1.,rough=.55,metal=0); H[:]=H+fm*q*5
    # ---- 衣 ----
    if c.get('jerk'): # 皮背心
        m=T&(y>.90); ja=np.where(ax>.150,1,0); jc=hx(c['jerk'])*S1(1+.30*mid+.12*fine+.20*big); put(B_,jc,ed(ax-.158,.004),rough=.62,h=1.2); put(B_,jc*.5,ed(np.abs(ax-.156)-.003,.002)); put(B_&fr,hx('#0f0a07'),ed(np.abs(x-.004)-.0014,.001)); put(B_&fr,hx('#3a2414'),ed(dots(x,y,[(.022,b) for b in np.linspace(1.04,1.34,4)],.0105)-1,.12),rough=.5,h=2.); sk_=mk('skirt'); put(sk_,jc,ed(-(y-.90),.004),rough=.62)
    if c.get('open13'): # 敞领：露出黑毛衣和衬衣领
        w=np.clip((y-1.130)/.27,0,1)*.075; m=B_&fr&(y>1.13); put(m,cloth(c['open13'])*S1(1+.25*np.sin(x*900)),ed(ax-w,.002),h=-1.); put(m,cloth(c['coat'])*1.08,ed(np.abs(ax-w-.016)-.015,.002)*(y>1.20),h=1.6); put(m,cloth(c['coat'])*.55,ed(np.abs(ax-w)-.0016,.001)+ed(np.abs(ax-w-.031)-.0014,.001)*(y>1.20)); fl=np.maximum(np.abs(ax-w-.016)-.012*np.clip((y-1.27)/.09,0,1),np.abs(y-1.320)-.046); put(m,hx(c.get('pat13','#121214')),ed(fl,.0015),h=1.); put(mk('collar')|nk,cloth(c['open13']),1.,rough=.95)
    if c.get('tar13'): # 水兵服：胸前开口露出里面的汗衫，方领在背后垂成一块，三道白边，胸前黑绸巾
        w=np.clip((y-1.215)/.19,0,1)*.066; m=B_&fr&(y>1.215); iv=hx('#d6d2c6')*S1(1+.05*fine); st=c['tarv']=='stripe'; iv=np.where(S1(np.abs((y*42)%1-.5)<.20),hx('#26385c'),iv) if st else iv; put(m,iv,ed(ax-w,.0015),h=-1.); d=ax-w; cc=cloth(c['tar13']); lf=np.where(y>1.20,d,9.); put(B_&fr&(y>1.20),cc,ed(np.abs(lf-.021)-.021,.0015),h=1.2)
        bk=~fr; bd=np.maximum(ax-.150,1.255-y); put(B_&bk,cc,ed(bd,.0015),h=1.2)
        for q in(.006,.0115,.017): put(B_&fr&(y>1.20),hx('#d8d4c8'),ed(np.abs(lf-.042+q)-.0013,.0009)); put(B_&bk,hx('#d8d4c8'),ed(np.abs(bd+q)-.0013,.0009))
        put(mk('collar')|nk,cc,1.,rough=.93); put((mk('collar')|nk)&(z>.02),iv,ed(ax-.050,.002)); put(B_&fr,hx('#12141a'),ed(np.minimum(np.maximum(ax-.012-.010*np.clip((1.222-y)/.10,0,1),np.abs(y-1.165)-.058),np.maximum(ax-.020,np.abs(y-1.216)-.014)),.0015),rough=.45,h=2.4)
    if c.get('lapel13')==2: # 海军军官：白衬衣黑领带
        w=np.clip((y-1.235)/.165,0,1)*.056; m=B_&fr&(y>1.23); put(m,hx('#dcd9cf'),ed(ax-w,.0015),h=-1.); put(m,hx('#0f1116'),ed(ax-.012,.0015)*(y>1.24)); put(m,cloth(c['coat'])*1.10,ed(np.abs(ax-w-.018)-.018,.002),h=1.6); put(m,cloth(c['coat'])*.5,ed(np.abs(ax-w-.036)-.0014,.001)+ed(np.abs(ax-w)-.0014,.001)); put(mk('collar')|nk,hx('#dcd9cf'),1.,rough=.85); put((mk('collar')|nk)&(z>.03),hx('#0f1116'),ed(ax-.009,.001))
    if c.get('lapel13')==1: # 英国军官：翻领、衬衣领带
        w=np.clip((y-1.215)/.185,0,1)*.058; m=B_&fr&(y>1.21); put(m,hx('#8d8162')*S1(1+.05*fine),ed(ax-w,.0015),h=-1.); put(m,hx('#4a4630'),ed(ax-.013,.0015)*(y>1.225)); put(m,cloth(c['coat'])*1.06,ed(np.abs(ax-w-.017)-.017,.002),h=1.6); put(m,cloth(c['coat'])*.55,ed(np.abs(ax-w-.034)-.0014,.001)); put(m,cloth(c['coat'])*.55,ed(np.abs(ax-w)-.0014,.001)); put(mk('collar')|nk,hx('#8d8162'),1.,rough=.9); put((mk('collar')|nk)&(z>.03),hx('#4a4630'),ed(ax-.010,.001))
    if c.get('hid'): # 暗门襟：盖掉前襟扣子
        put(B_&fr&(y>1.03)&(y<1.375),cloth(c['coat']),ed(ax-.016,.002)*.96,rough=.93,metal=0); put(B_&fr,cloth(c['coat'])*.55,ed(np.abs(x+.014)-.0013,.001)*(y>1.03)*(y<1.39))
    if c.get('gym'): # 套头军衣：半开襟
        put(B_&fr&(y<1.21),cloth(c['coat']),ed(ax-.016,.002)*.96,rough=.94,metal=0); put(B_&fr,cloth(c['coat'])*.6,ed(np.abs(ax-.018)-.0013,.001)*(y>1.20)); put(B_&fr,cloth(c['coat'])*.6,ed(np.abs(y-1.202)-.0013,.001)*(ax<.018))
    if c.get('knee'): # 膝、肘贴皮
        for s,sx in(('L',1),('R',-1)): q=RJ[BI['shin'+s]]; put(mk('leg'+s)&(z>-.01),hx(c['knee'])*S1(1+.3*mid),ed(np.maximum(np.abs(x-q[0])/.055,np.abs(y-q[1]-.01)/.070)-1,.05),rough=.6,h=1.4); q=RJ[BI['farm'+s]]; put(mk('arm'+s),hx(c['knee'])*S1(1+.3*mid),ed(np.linalg.norm(P-q-np.array([0,0,-.035]),axis=-1)/.050-1,.05),rough=.6,h=1.4)
    if c.get('cuffr'): 
        for s in 'LR': a=mk('arm'+s); el,wr=RJ[BI['farm'+s]],RJ[BI['hand'+s]]; L=np.linalg.norm(wr-el); lo=(P-el)@((wr-el)/L); put(a,gold,np.clip(sum(ed(np.abs(lo-(L-.07-i*.012))-.0028,.001) for i in range(3)),0,1),rough=.4,metal=.8)
    if c.get('pat13') and not c.get('open13'): C0=mk('collar')|nk; put(C0&(z>.02),cloth(c['pat13']),ed(np.maximum(np.abs(ax-.034)-.013,np.abs(y-1.415)-.013),.002),rough=.9,h=.6)
    # ---- 装具：背带、腰带、弹盒、包 ----
    br=c.get('brace')
    if br:
        bc=hx(br)*S1(1+.14*mid+.10*fine); f_=np.abs(ax-.100+.030*ss(1.34,1.02,y)); b_=np.minimum(seg(x,y,(.085,1.42),(-.095,1.02)),seg(x,y,(-.085,1.42),(.095,1.02))); wd=.021 if c.get('web13') else .0125; d=np.where(fr,f_,b_); put(B_,bc,ed(d-wd,.0015)*(y>1.02),rough=.9 if c.get('web13') else .55,h=2.4); put(B_,bc*.5,ed(np.abs(d-wd)-.0008,.001)*(y>1.02)*.6)
    if c.get('sam'): put(B_,hx(c['sam'])*S1(1+.2*mid),ed(np.where(fr,seg(x,y,(-.095,1.41),(.150,1.0)),seg(x,y,(-.085,1.42),(.150,1.0)))-.0115,.0015)*(y>1.02),rough=.42,h=2.4)
    if c.get('band13'): d=np.where(fr,seg(x,y,(.095,1.41),(-.150,1.0)),seg(x,y,(.085,1.42),(-.150,1.0))); q=(y*26)%1; put(B_,hx(c['band13'])*S1(1+.15*mid),ed(d-.022,.0015)*(y>1.02),rough=.9,h=2.4); put(B_,hx('#7a2a1c'),ed(d-.013,.0015)*(np.abs(q-.5)<.34)*(y>1.03),rough=.6,h=3.); put(B_,hx('#a8823c'),ed(np.abs(d-.013)-.003,.0015)*(np.abs(q-.5)<.34)*(y>1.03),rough=.4,metal=.8)
    if c.get('neckst') and not br: d=np.abs(ax-.052-.05*ss(1.05,1.40,y)); put(B_&fr,hx(c['neckst']),ed(d-.0085,.0012)*(y>1.02),rough=.6,h=2.)
    if K.get('gas')=='sbr': put(B_,hx('#7d7452'),ed(np.abs(ax-.062-.02*ss(1.30,1.42,y))-.0075,.0012)*(y>1.28),rough=.92,h=2.) # 面具包挂脖子上
    if K.get('gren'): put(B_,hx('#857a58'),ed(np.abs(ax-.100)-.0085,.0012)*(y>1.12),rough=.92,h=1.8)
    web=c.get('web13'); pc=web or c.get('pchc') or c.get('wbelt','#3a2414'); m=mk('pch13')
    if m.any(): put(m,hx(pc)*S1(1+.16*mid+(.16*np.sin(yy*3400) if web else .06*fine)),1.,rough=.92 if web else .52,metal=0); f_=fbm(xx*120,yy*120,2,s=8)-.5; put(m,hx(pc)*.5,ed(np.abs(y-(1.020 if web else .985)-0)-.0016,.0012)*(np.abs(N_[...,1])<.5)*.8); H[:]=H+m*f_*2
    m=mk('bag13'); bc=c.get('bag','#7d7452' if c['coat'] in(KH,OD,'#4f5640') else '#756d55'); put(m,hx(bc)*S1(1+.22*mid+.14*fine),1.,rough=.95,metal=0); put(m,hx(bc)*.5,ed(np.abs(y-(1.262 if K.get('gas')=='sbr' else 1.13))-.0018,.0014)*(np.abs(N_[...,2])>.4)); H[:]=H+m*mid*4
    m=mk('spk13'); sc=c.get('bag') or web or dict(wd='#5a5a4a').get(None) or '#6d6650'; put(m,hx(sc)*S1(1+.20*mid+.12*fine),1.,rough=.95,metal=0); put(m,hx(sc)*.5,ed(np.abs(y-1.235)-.002,.0015)+ed(np.abs(ax-.060)-.006,.0015)*(y>1.09)*.7); H[:]=H+m*mid*4
    m=mk('rol13'); put(m,hx(c.get('rollc') or ('#6d7f8e' if c['coat']==HB else '#5f5c50'))*S1(1+.24*mid+.14*fine),1.,rough=.97,metal=0); put(m,hx('#2a1c10'),ed(np.abs(((x*7)%1)-.5)-.05,.02)*.8,h=1.); H[:]=H+m*mid*6
    m=mk('tin13'); put(m,hx('#575d4b')*S1(1+.2*mid+.2*grit),1.,rough=.62,metal=0); q=np.abs(((ah*0+np.arctan2(x-.15,z+.108))/(2*np.pi)*14)%1-.5); put(m,hx('#575d4b')*.5,ed(q-.09,.05)*(y<1.03),h=-1.5); put(m,hx('#3a3a30'),ed(np.abs(y-1.034)-.0025,.0012))
    put(mk('dag13'),hx('#4a3a26')*S1(1+.3*mid),1.,rough=.6,metal=0); put(mk('bino13'),hx('#2a1c12')*S1(1+.3*mid),1.,rough=.48,metal=0); put(mk('bino13')&(y>1.1)&(np.abs(N_[...,1])>.6),hx('#0c0c0c'),1.,rough=.4)
    put(mk('canteen'),hx(c.get('kitc','#6b6a5a'))*S1(1+.2*mid),1.,rough=.92); put(mk('cbox','haver'),hx('#5b4a32')*S1(1+.2*mid),1.,rough=.8); put(mk('scab'),hx('#3a2a1a')*S1(1+.3*mid),1.,rough=.6)
    if c.get('bootl')==2 or (c.get('boot') and c['hair']=='#6b4a2a'): put(mk('bootL','bootR'),hx('#1c1511')*S1(1+.5*mid),1.,rough=.5)
    # ---- 泥：战壕里爬出来的 ----
    if c.get('clean13'): return
    q=np.clip((fbm(x*9+z*7,y*9,4,s=31)-.52)*4,0,1); lo=ss(1.05,.25,y); m=mk('torso','armL','armR','legL','legR','skirt','bootL','bootR','shoeL','shoeR'); put(m,hx('#6d5b41')*S1(1+.25*mid),np.clip(q*(.20+.55*lo),0,.72),rough=.97)
    el=np.minimum(np.linalg.norm(P-RJ[BI['farmL']],axis=-1),np.linalg.norm(P-RJ[BI['farmR']],axis=-1)); kn=np.minimum(np.linalg.norm(P-RJ[BI['shinL']]-np.array([0,0,.05]),axis=-1),np.linalg.norm(P-RJ[BI['shinR']]-np.array([0,0,.05]),axis=-1)); put(m,hx('#66553c')*S1(1+.3*mid),np.clip(1.15-np.minimum(el/.075,kn/.095)+.5*mid,0,.62),rough=.97)
