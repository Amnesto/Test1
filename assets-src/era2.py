"""500–1453 与 1853–1900 的头盔、盾牌、甲衣、兵器几何。沿用 era.py 的工具；上色在 eracfg2.py"""
from era import *
BR=(0,0,1,.20); TL=(0,.21,1,.20)
S_=(.35,.93,.15,.07); SC_=(.55,.93,.2,.07); SP_=(.78,.93,.2,.07)
def dome(name,prof,n=22,sx=.90,sz=1.12,fl=0,k=0,v0=0):
    V,F=lathe(prof,n,sx,sz)
    if fl: a=np.arctan2(V[:,0],V[:,2]); V[:,[0,2]]*=(1+fl*np.cos(a*k))[:,None]
    ys=[p[1] for p in prof]; Tt,Tb=.32-max(ys),.32-min(ys); d=(Tb-Tt)/.48; a0=Tt-.43*d; return [Part(name,pl(V),F,cyl_uv(V,F,(0,.32,0),(0,-.05,0),'hat',(0,0,1),v0=a0,v1=a0+d),hd_(V),'hat')]
def visor(w=2.5,r=.098,d=.052,y=-.028,dip=.020,sag=.012): return sheet('visor',lambda u,v:(lambda a,q:(math.sin(a)*q*.92,y-dip*v-sag*v*math.cos(a*1.3),math.cos(a)*q*1.12))((u-.5)*w,r+d*v*math.cos((u-.5)*(w-.4))),12,3,'hat',(0,.92,.3,.08),hd_,T=pl,two=.003)
def brimr(w=.05,dip=.02,n=36,front=0.,back=0.,r=.103,y=-.034,side=0.,sx=.92,sz=1.12):
    """一圈帽檐：front/back/side 各方向再加宽"""
    def fn(u,v):
        a=u*2*math.pi-math.pi; c=math.cos(a); q=w+front*max(0,c)**2+back*max(0,-c)**2+side*math.sin(a)**2; return (math.sin(a)*(r+q*v)*sx,y-dip*v**1.3*(1+.0*c),math.cos(a)*(r+q*v)*sz)
    return sheet('brim',fn,n,3,'hat',BR,hd_,T=pl)
def tail3(hw=1.35,top=-.034,lo=-.17,r=.103,fl=.030,name='tail2',n=16,sz=1.10,flare2=0.):
    """护颈帘：从盔沿垂到肩后。hw 半角（从正后方量）"""
    return sheet(name,lambda u,v:(lambda a,q:(math.sin(a)*q*.95,top+(lo-top)*v,math.cos(a)*q*sz-.018*v*v))(math.pi+(u-.5)*2*hw,r+fl*v**1.3+flare2*v**4),n,6,'hat',TL,hd_,T=pl)
def avent(top=-.045,face=.62,r1=.150,lo=1.395,n=34,name='avent'):
    """锁子甲护颈：脸前敞开，下摆铺在肩上"""
    def fn(u,v):
        a=face*(1-.45*v)+u*(2*math.pi-2*face*(1-.45*v)); r=.100+.010*math.sin(v*math.pi)+(r1-.100)*max(0,(v-.45)/.55)**1.3; y0=HC[1]+top-.055*math.exp(-((a if a<math.pi else 2*math.pi-a)/.75)**2); y=y0+(lo-y0)*v-.012*v*max(0,math.cos(a)); return (math.sin(a)*r*(.96+.24*max(0,(v-.5)*2)),y,HC[2]-.014-.012*v+math.cos(a)*r*(1.08-.20*max(0,(v-.5)*2)))
    def w(V): t=np.clip((1.50-V[:,1])/.08,0,1)[:,None]; return one('head',len(V))*(1-t)+(one('chest',len(V))*.7+one('neck',len(V))*.3)*t
    return sheet(name,fn,n,8,'misc',(.55,.36,.44,.62),w,flip=True)
def coif(r1=.155,lo=1.385):
    """锁子甲头罩：整个头包住，只露脸"""
    P=dome('hat',[(.088,-.09),(.098,-.06),(.102,-.01),(.099,.04),(.082,.078),(.048,.099),(0,.104)],22); V=P[0].V; z=V[:,2]-HC[2]; y=V[:,1]-HC[1]; m=(z>.03)&(y<.022); V[m,2]-=.09; V[m,0]*=.62; P[0].V=V; return P+avent(-.02,.60,r1,lo)
def wrapt(r=.108,y=.0,h=.045,n=3,th=.024,name='tw'):
    """一圈圈缠上去的头巾"""
    P=[]
    for i in range(n):
        t=2*math.pi*np.linspace(0,1,17); s=(i-(n-1)/2)*.35; R=r+.006*math.sin(i*2); V,F=tubeg([(math.sin(a)*R*.94,y+i*h/max(1,n-1)+.018*math.sin(a+i*2.1)*s,math.cos(a)*R*1.12) for a in t],[(th*.72,th)]*17,8,False); P.append(Part(name,pl(V),F,cyl_uv(V,F,(0,.32,0),(0,-.05,0),'hat',(0,0,1),v0=.32-y-h-.045,v1=.32-y-h-.045+(h+.09)/.40),hd_(V),'hat'))
    return joinp(P)
def hat3(k,c={}):
    from era3 import HAT4,hat4
    if k in HAT4: return hat4(k,c)
    P=[]
    if k in('spang','spangc','spec'):
        P+=dome('hat',[(.099,-.040),(.105,-.040),(.107,-.015),(.103,.030),(.088,.078),(.060,.120),(.026,.152),(.008,.166),(0,.170)],22)
        if k!='spec': P+=plume([(0,-.030,.119),(0,-.055,.128),(0,-.092,.130)],[(.011,.003),(.009,.003),(.012,.003)],'nasal',SP_,6)
        else:
            for sx in(1,-1): t=np.linspace(-.3,math.pi+.3,9); P+=plume([(sx*.034+.030*math.cos(a)*sx,-.045-.030*math.sin(a),.118-.35*abs(sx*.034+.030*math.cos(a)*sx)**1.3) for a in t],.0055,'nasal',SP_,5)
            P+=plume([(0,-.030,.121),(0,-.085,.130)],[(.010,.003),(.012,.003)],'nasal',SP_,6)
        if k=='spangc':
            for sx in(1,-1): P+=sheet('cheek',lambda u,v:(sx*(.097-.010*v),-.040-.095*v,-.020+.080*u*(1-.30*v)+.018*v),4,5,'hat',(0 if sx>0 else .5,0,.5,.20),hd_,flip=sx<0,T=pl)
            P+=tail3(1.25,-.038,-.150)
    elif k=='great':
        P+=dome('hat',[(.108,-.205),(.113,-.200),(.112,-.12),(.114,-.02),(.113,.030),(.110,.085),(.100,.105),(.05,.112),(0,.113)],26,.94,1.16); V=P[0].V; m=V[:,2]>HC[2]; V[m,2]+=.016*np.clip(1-np.abs(V[m,0])/.10,0,1); P[0].V=V; P[0].UV=cyl_uv(P[0].V-HC,P[0].F,(0,.32,0),(0,-.24,0),'hat',(0,0,1),v0=-.30,v1=.56)
    elif k=='kettle':
        P+=dome('hat',[(.098,-.036),(.105,-.036),(.108,-.012),(.107,.030),(.098,.072),(.074,.105),(.036,.122),(0,.127)],24); P+=brimr(.062,.034,front=.010,back=.014)
    elif k in('basc','bascop'):
        P+=dome('hat',[(.092,-.115),(.100,-.10),(.104,-.05),(.107,-.01),(.105,.035),(.092,.085),(.064,.132),(.028,.172),(.006,.190),(0,.192)],24,.94,1.14); V=P[0].V; z=V[:,2]-HC[2]; y=V[:,1]-HC[1]; V[:,2]-=.10*np.clip(y,0,.2); 
        if k=='bascop': m=(z>.045)&(y<.012); V[m,2]-=.10; V[m,0]*=.62
        P[0].V=V; P+=avent(-.075 if k=='bascop' else -.10,.70 if k=='bascop' else .10,.165,1.36)
        if k=='basc': # 猪嘴面罩
            def fn(u,v):
                a=(u-.5)*2.5; q=math.exp(-((v-.55)/.30)**2)*max(0,math.cos(a))**2.2; r=.110+.082*q; return (math.sin(a)*r*.92,.022-.150*v,math.cos(a)*r*1.10+.004)
            P+=sheet('cheek',fn,18,10,'hat',(0,.0,1,.20),hd_,T=pl,two=.004)
    elif k=='turban':
        P+=dome('hat',[(.094,-.03),(.100,-.02),(.104,.03),(.090,.075),(.050,.100),(0,.106)],18); P+=wrapt(.112,.004,.052,3,.030)
        if c.get('tailc'): P+=plume([(-.03,-.0,-.118),(-.045,-.07,-.140),(-.05,-.16,-.150),(-.05,-.22,-.150)],[(.020,.012),(.028,.008),(.032,.006),(.020,.004)],'bag',SP_)
    elif k in('turbhelm','mam'):
        P+=dome('hat',[(.100,-.034),(.105,-.034),(.106,.0),(.100,.050),(.080,.100),(.050,.142),(.020,.178),(.006,.215),(0,.220)],24,fl=.012,k=16); P+=wrapt(.110,-.018,.020,2,.020,'tw')
        P+=avent(-.030,.72,.160,1.385)
        if k=='mam': P+=plume([(0,.210,0),(0,.250,.0),(0,.300,-.012),(0,.330,-.045)],[.005,.012,.018,.006])
    elif k in('mong','ming','tang','song'):
        prof={'mong':[(.100,-.034),(.107,-.034),(.108,-.010),(.103,.034),(.086,.080),(.056,.118),(.022,.146),(.010,.160),(0,.162)],'ming':[(.098,-.034),(.106,-.034),(.107,-.010),(.104,.040),(.088,.085),(.058,.118),(.022,.138),(.008,.152),(0,.154)],'tang':[(.100,-.034),(.106,-.034),(.109,-.005),(.107,.040),(.092,.085),(.062,.114),(.026,.128),(0,.132)],'song':[(.100,-.034),(.106,-.034),(.109,-.005),(.107,.040),(.092,.085),(.062,.114),(.026,.128),(0,.132)]}[k]; P+=dome('hat',prof,24)
        if k=='ming': P+=brimr(.034,.022)
        if k=='mong': P+=brimr(.012,.010,front=.020); P+=tail3(1.75,-.036,-.180,fl=.020)
        if k=='tang': P+=tail3(1.75,-.034,-.165,fl=.034,flare2=.030)
        if k=='song': P+=brimr(.014,.008,front=.022); P+=tail3(1.80,-.036,-.200,fl=.050)
        if k=='ming' and c.get('neckg',1): P+=tail3(1.55,-.036,-.150,fl=.022)
        top=prof[-1][1]; P+=plume([(0,top-.01,0),(0,top+.045,0),(0,top+.055,.012),(.0,top+.030,.045),(0,top-.02,.060)] if c.get('tuft','drop')=='drop' else [(0,top-.01,0),(0,top+.05,0),(0,top+.12,-.010),(0,top+.16,-.035)],[(.005,.005),(.010,.010),(.026,.022),(.026,.018),(.008,.006)] if c.get('tuft','drop')=='drop' else [.005,.014,.020,.006])
    elif k=='furcap':
        V,F=lathe([(.098,-.040),(.120,-.036),(.130,-.010),(.124,.022),(.104,.026)],20,.94,1.08); P.append(Part('band2',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=(0,0,1,.20)),hd_(V),'hat')); P+=dome('hat',[(.104,.010),(.098,.045),(.074,.090),(.040,.132),(.014,.160),(0,.166)],20)
        for sx in(1,-1): P+=plume([(sx*.100,-.03,.0),(sx*.106,-.08,.005),(sx*.098,-.125,.015)],[(.020,.030),(.018,.032),(.010,.020)],'bag',SP_)
    elif k=='bork':
        P+=dome('hat',[(.096,-.036),(.103,-.036),(.105,.02),(.103,.09)],20,v0=.05)
        P+=plume([(0,.02,0),(0,.10,.001),(0,.19,-.004),(0,.245,-.030),(0,.255,-.075),(0,.205,-.122),(0,.09,-.146),(0,-.04,-.152)],[(.103,.108),(.101,.106),(.098,.094),(.097,.062),(.097,.036),(.099,.020),(.101,.015),(.096,.009)],'fold',(0,0,1,.41),16); P+=plume([(0,-.02,.120),(0,.06,.124)],[(.012,.006),(.010,.006)],'crest',SC_,6)
    elif k in('kepi','jcap'):
        V,F=lathe([(.095,-.034),(.101,-.034),(.102,.0),(.099,.050),(.095,.078),(.088,.086),(0,.080)] if k=='kepi' else [(.095,-.034),(.101,-.034),(.102,-.004),(.106,.034),(.112,.062),(.104,.074),(0,.076)],22,.90,1.12)
        if k=='kepi': t=np.clip(V[:,1]/.08,0,1); V[:,2]+=.014*t-.0; V[:,1]-=.32*t*np.clip(V[:,2]+.02,-.05,.12)*1.0
        P.append(Part('hat',pl(V),F,cyl_uv(V,F,(0,.32,0),(0,-.05,0),'hat',(0,0,1),v0=.18,v1=.37),hd_(V),'hat')); P+=visor(2.4,.098,.052,dip=.018 if k=='kepi' else .026)
    elif k in('pickel','pickelp'):
        P+=dome('hat',[(.096,-.036),(.102,-.036),(.104,-.010),(.103,.040),(.090,.085),(.062,.114),(.030,.126),(.020,.130),(.012,.140),(0,.142)] if 1 else 0,22)
        P+=plume([(0,.130,0),(0,.150,0),(0,.165,0),(0,.215,0)],[.016,.010,.009,.0015],'crest',SC_,8) if k=='pickel' else plume([(0,.130,0),(0,.185,0),(.0,.200,.0)],[.012,.010,.012],'crest',SC_,8)+plume([(0,.200,0),(.0,.220,.010),(.04,.180,.045),(.05,.09,.075)],[(.010,.010),(.034,.030),(.044,.030),(.016,.012)])+plume([(0,.200,0),(.0,.222,-.010),(-.04,.180,-.045),(-.05,.08,-.080)],[(.010,.010),(.034,.030),(.044,.030),(.016,.012)])
        P+=visor(2.4,.098,.050,dip=.022); P+=tail3(1.15,-.034,-.080,r=.099,fl=.034,n=12)
        pass
    elif k=='fez':
        P+=dome('hat',[(.094,-.024),(.099,-.024),(.098,.03),(.090,.085),(.080,.104),(0,.106)],20); V=P[0].V; V[:,2]-=.35*np.clip(V[:,1]-HC[1],0,1); P[0].V=V
        if c.get('wrap'): P+=wrapt(.107,-.010,.026,2,.020,'tw')
        P+=plume([(0,.108,-.035),(-.03,.112,-.075),(-.045,.070,-.115),(-.045,.0,-.128)],[.003,.003,.004,.014],'plume')
    elif k in('shako66','jagh'):
        if k=='shako66': P+=dome('hat',[(.094,-.034),(.101,-.034),(.102,-.012),(.098,.060),(.094,.118),(.086,.126),(0,.122)],22); V=P[0].V; V[:,2]+=.10*np.clip(V[:,1]-HC[1],0,.2)-.0; P[0].V=V; P+=visor(2.4); P+=tail3(.95,-.034,-.062,r=.099,fl=.024,n=8)
        else: P+=dome('hat',[(.095,-.034),(.101,-.034),(.103,0),(.099,.050),(.088,.082),(.05,.092),(0,.092)],22); P+=brimr(.042,-.012,side=-.010,front=.010)
        if k=='shako66': P+=plume([(0,.105,.112),(0,.128,.112),(0,.142,.112)],[.012,.015,.005],'pom',S_) if not c.get('horsetail') else plume([(0,.12,.10),(0,.150,.10),(.0,.11,.122),(0,.03,.124)],[.008,.016,.018,.006])
        else: P+=plume([(-.085,.02,.04),(-.110,.10,.02),(-.118,.17,-.03),(-.105,.17,-.09),(-.10,.10,-.12)],[(.012,.018),(.022,.040),(.026,.048),(.024,.040),(.008,.014)])
    elif k=='czap':
        P+=dome('hat',[(.094,-.034),(.101,-.034),(.103,-.005),(.100,.045),(.078,.080)],22); q=np.array([[(-1,-1),(1,-1),(1,1),(-1,1)]],float)[0]; pr=[(.055,.078),(.060,.100),(.098,.150),(.112,.158),(.112,.164),(0,.166)]; V=[];F=[]
        for r,y in pr:
            for x,z in q: V.append((x*r,y,z*r-.10*(y-.08)))
        for i in range(len(pr)-1):
            for j in range(4): F.append([i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4])
        V=np.array(V)@rodr((0,1,0),math.pi/4).T; P.append(Part('front',pl(V),F,planar_uv(V,F,'pack',(0,1),box=((-.17,.06),(.17,.18)),sub_=(0,.0,.25,.40)),hd_(V),'pack')); P+=visor(2.4); P+=plume([(.045,.16,.085),(.050,.215,.085),(.055,.265,.070),(.055,.275,.045)],[.008,.018,.018,.005])
    elif k=='pith':
        P+=dome('hat',[(.099,-.020),(.106,-.020),(.110,.012),(.109,.050),(.097,.092),(.070,.126),(.034,.143),(.014,.146),(.012,.156),(0,.158)],22,.92,1.14); P+=brimr(.032,.034,front=.034,back=.062,r=.104,y=-.018)
    elif k=='zuluh':
        P+=dome('hat',[(.080,-.080),(.098,-.045),(.101,-.005),(.099,.040),(.083,.074),(.05,.092),(0,.096)],18); V=P[0].V; z=V[:,2]-HC[2]; y=V[:,1]-HC[1]; m=(z>.03)&(y<.040); V[m,2]-=.08; V[m,0]*=.55; P[0].V=V
        t=2*math.pi*np.linspace(0,1,15); V,F=tubeg([(math.sin(a)*.103*.93,.018,math.cos(a)*.103*1.12) for a in t],[(.012,.017)]*15,7,False); P.append(Part('band2',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=(0,0,1,.20)),hd_(V),'hat')); P+=plume([(-.055,.035,.100),(-.062,.13,.092),(-.075,.23,.060),(-.085,.27,.040)],[(.003,.003),(.010,.004),(.011,.004),(.003,.002)])
        for sx in(1,-1): P+=plume([(sx*.098,.0,.01),(sx*.108,-.05,.015),(sx*.104,-.11,.02)],[(.010,.020),(.010,.026),(.004,.014)],'bag',SP_)
    elif k in('qingt','qingh','qingw'):
        if k=='qingt': P+=dome('hat',[(.094,-.03),(.099,-.02),(.102,.02),(.088,.064),(.050,.084),(0,.088)],18); P+=wrapt(.107,-.004,.034,2,.022)
        elif k=='qingh': # 红缨凉帽
            V,F=lathe([(.094,-.028),(.150,-.034),(.156,-.030),(.110,.022),(.060,.075),(.018,.112),(0,.118)],24,.96,1.06); P.append(Part('hat',pl(V),F,cyl_uv(V,F,(0,.32,0),(0,-.05,0),'hat',(0,0,1),v0=.12,v1=.37),hd_(V),'hat')); P+=plume([(0,.10,0),(0,.128,0),(0,.140,0)],[.008,.010,.003],'crest',SC_,7); V,F=lathe([(.012,.118),(.040,.108),(.092,.052),(.096,.046),(.050,.088),(.010,.110)],18,.96,1.06); P.append(Part('plume',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=S_),hd_(V),'hat'))
        else: # 暖帽，卷起的黑绒檐
            V,F=lathe([(.096,-.034),(.112,-.034),(.128,.012),(.130,.030),(.118,.030),(.104,.0)],22,.94,1.08); P.append(Part('band2',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=(0,0,1,.20)),hd_(V),'hat')); P+=dome('hat',[(.106,.006),(.098,.045),(.066,.080),(.020,.096),(0,.100)],20); P+=plume([(0,.09,0),(0,.120,0),(0,.132,0)],[.008,.011,.003],'crest',SC_,7); V,F=lathe([(.012,.102),(.045,.094),(.088,.056),(.092,.050),(.050,.076),(.010,.094)],18,.96,1.06); P.append(Part('plume',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=S_),hd_(V),'hat')); P+=plume([(0,.085,-.03),(0,.06,-.13),(0,-.02,-.20)],[(.006,.006),(.012,.008),(.018,.005)],'bag',SP_)
    elif k=='hood':
        P+=dome('hat',[(.088,-.09),(.100,-.06),(.106,-.01),(.105,.04),(.090,.085),(.058,.112),(.018,.126),(0,.128)],20); V=P[0].V; z=V[:,2]-HC[2]; y=V[:,1]-HC[1]; m=(z>.03)&(y<.030); V[m,2]-=.09; V[m,0]*=.60; V[:,2]-=.35*np.clip(y-.05,0,1); P[0].V=V; P+=avent(-.02,.62,.170,1.375,name='hoodc'); P+=plume([(0,.11,-.045),(0,.09,-.105),(-.01,.02,-.145),(-.015,-.06,-.155)],[.030,.022,.014,.005],'bag',SP_)
    elif k in('coif','coift'): P+=coif()
    elif k=='fut': # 幞头：前低后高，脑后两条软脚
        P+=dome('hat',[(.095,-.034),(.101,-.034),(.103,.0),(.102,.040),(.094,.075),(.070,.112),(.040,.130),(0,.132)],22); V=P[0].V; y=V[:,1]-HC[1]; V[:,2]-=.22*np.clip(y,0,.2); V[:,0]*=1+.10*np.clip((y-.07)/.06,0,1)
        for sx in(1,-1): P+=plume([(sx*.018,.02,-.118),(sx*.030,-.02,-.140),(sx*.040,-.09,-.150),(sx*.042,-.15,-.146)],[(.012,.006),(.016,.004),(.018,.003),(.012,.002)],'bag',SP_,6)
    elif k=='bicorne19':
        P+=hat('bicorne'); V,F=lathe([(0,.10),(.050,.11),(.080,.13),(.070,.17),(.030,.19),(0,.19)],12,2.0,.8); P.append(Part('plume',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=(.35,.93,.15,.07)),hd_(V),'hat'))
    elif k in('bare','wolf'):
        P+=dome('hat',[(.080,-.115),(.100,-.06),(.104,-.01),(.101,.04),(.084,.078),(.05,.098),(0,.102)],20); V=P[0].V; z=V[:,2]-HC[2]; y=V[:,1]-HC[1]; m=(z>.03)&(y<.040); V[m,2]-=.08; V[m,0]*=.55; P[0].V=V
        if k=='wolf': # 披在头上的狼头皮
            P+=plume([(0,.085,.060),(0,.092,.120),(0,.080,.170),(0,.070,.182)],[(.074,.040),(.050,.032),(.030,.022),(.012,.012)],'beak',(0,.0,.5,.20),12); P+=sheet('ear',lambda u,v:(lambda a,q:(math.sin(a)*q,.115-.14*v,math.cos(a)*q*1.05-.012))(math.pi*.5+u*math.pi,.070+.050*v),14,6,'hat',TL,hd_,T=pl)
            for sx in(1,-1): P+=plume([(sx*.055,.110,.030),(sx*.066,.150,.022),(sx*.070,.172,.018)],[(.022,.010),(.015,.008),(.003,.003)],'ear',(.55 if sx>0 else .75,0,.18,.20))
    else: return hat2(k)
    return joinp(P)
# ---------- 身上 ----------
def capes(lo=.42,w=.30,fl=.16):
    """披风：从两肩垂到小腿"""
    def fn(u,v): a=(u-.5)*2; x=a*(w*.72+fl*v**.8); y=1.415-.030*a*a-(1.415-lo)*v; z=-.115-.075*math.sin(min(1,v*1.4)*math.pi*.5)-.075*v+.10*a*a*(1-v*.55)+.016*math.sin(a*8+1)*v; return (x,y,z)
    def wt(V): t=np.clip((1.05-V[:,1])/.35,0,1)[:,None]; return one('chest',len(V))*(1-t)+legw(V,.95,.55,.40)*t
    return sheet('cape',fn,16,12,'pack',(0,0,.5,1),wt,flip=False,two=.006)
def croll():
    """斜挎的毯子卷：左肩到右胯绕一圈"""
    P=[]; t=np.linspace(-.17,2*math.pi+.17,23); V,F=tubeg([(.02+.20*math.cos(a)*.80+.0,1.18+.245*math.cos(a),.155*math.sin(a)*(1.08 if math.sin(a)>0 else 1.05)-.012) for a in t],[.037]+[.040]*21+[.037],9,False); V[:,2]+=np.where(V[:,2]>0,.026*np.exp(-((V[:,1]-1.20)/.12)**2),0); P.append(Part('croll',V,F,planar_uv(V,F,'misc',(0,1),sub_=(0,.36,.28,.30)),one('chest',len(V))*.75+one('spine',len(V))*.25,'misc')); return P
def pouch2():
    """腰带前的两个皮弹盒"""
    P=[]
    for sx in(1,-1): V,F=box((sx*.085,.965,.140),(.046,.034,.022),rodr((0,1,0),sx*.35)); P.append(Part('pouch',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.40,.36,.13,.16)),one('hips',len(V)),'misc'))
    return joinp(P)
def bedroll():
    """小背囊顶上捆的卷毯，配 pack('fr') 用不上时的轻装"""
    V,F=tubeg([(x,1.36-.02*abs(x)*5,-.150) for x in np.linspace(-.19,.19,7)],[.045]*7,10); return [Part('roll',V,F,planar_uv(V,F,'misc',(0,1),sub_=(0,0,.5,.3)),one('chest',len(V)),'misc')]
def fursk(lo=.66,n=18,nm='fskirt'):
    """祖鲁战士前后的兽皮条裙"""
    P=[]
    for i in range(n):
        a=2*math.pi*(i+.5)/n; l=(.965-lo)*(.86+.14*math.sin(i*2.7)); P+=sheet(nm,lambda u,v:(math.sin(a+(u-.5)*.30)*(.140+.05*v)*1.14,.970-l*v,math.cos(a+(u-.5)*.30)*(.140+.045*v)-.008),2,3,'tail',(i/n,.0,1/n,.70),lambda V:legw(V),two=.004)
    return joinp(P)
def tufts():
    """小腿和上臂的牛尾白穗"""
    P=[]
    for s,b,y0,j in(('L','shin',.40,0),('R','shin',.40,1),('L','uarm',0,2),('R','uarm',0,3)):
        p=RJ[BI[b+s]]; q=RJ[BI[{'shin':'foot','uarm':'farm'}[b]+s]]; d=(q-p)/np.linalg.norm(q-p); e=np.cross(d,[0,0,1.]); e/=np.linalg.norm(e); g=np.cross(d,e); f0=.10 if b=='shin' else .55; L=np.linalg.norm(q-p); R0,R1=(.066,.082) if b=='shin' else (.060,.072)
        P+=sheet('tuft',lambda u,v:p+d*(L*f0+(.17 if b=='shin' else .10)*v)+(e*math.cos(u*2*math.pi)+g*math.sin(u*2*math.pi))*(R0+(R1-R0)*v+.006*math.sin(u*40)*v),14,3,'plate',(.36*(j%2),.5*(j//2),.35,.5),lambda V:one(b+s,len(V)),flip=True,two=.003)
    return joinp(P)
# ---------- 盾 ----------
def shield2(kind):
    """左手盾。rnd 圆木盾 kite 鸢形盾 heat 熨斗盾 zulu 长牛皮盾 ratt 藤牌 mam 小铁圆盾 tall 长方立牌"""
    r,H,dn,cur,off={'rnd':(.41,.41,.41,.035,.045),'kite':(.29,.36,.86,.10,.045),'heat':(.26,.30,.46,.07,.045),'zulu':(.29,.62,.62,.05,.045),'ratt':(.39,.39,.39,.13,.045),'mam':(.30,.30,.30,.09,.045),'tall':(.27,.52,.60,.09,.045),'targ':(.29,.29,.29,.05,.045)}[kind]
    c0,up,fd,n=lhand(); up=np.array([0,1.,0])*.75+up*.25; up=up-n*(n@up); up/=np.linalg.norm(up); x=np.cross(up,n); C=c0+n*(off+.012)-fd*.06
    def edge(a): # a: 从正上方量起的角 → (横, 竖)
        s,c=math.sin(a),math.cos(a)
        if kind in('rnd','ratt','mam','targ'): return s*r,c*r
        if kind=='zulu': return (abs(s)**.85)*(1 if s>0 else -1)*r*(1-.10*abs(c)),c*H
        if kind=='tall': q=(abs(s)**6+abs(c)**6)**(-1/6); return s*q*r,(c*q*H if c>0 else c*q*dn)
        if c>=0: return s*r,(abs(c)**(.95 if kind=='kite' else .30))*H*(1 if kind=='kite' else .55+.45*abs(c)*.2)
        return (abs(s)**(1.55 if kind=='kite' else 1.05))*(1 if s>0 else -1)*r,-(1-abs(s)**(1.1 if kind=='kite' else 1.5))**(.95)*dn if abs(s)<1 else 0
    def at(u,v):
        ex,ey=edge(u*2*math.pi); v=.10+.90*v; X=ex*v; Y=ey*v; z=cur*(1-(X/r)**2) if kind in('kite','heat','tall') else cur*(1-(X/r)**2-(Y/max(H,.01))**2*(1 if kind!='zulu' else .15)); return C+x*X+up*Y+n*(z-cur*.35)
    w=lambda V:one('handL',len(V)); P=sheet('shield',at,32,5,'pack',(.5,0,.5,1),w,back='shback',two=.012); rc=sub_rect('pack',(.5,0,.5,.72)); lo,hi=-dn,H
    for p in P:
        q=np.c_[(p.V-C)@x/(2*r)*.98+.5,1-((p.V-C)@up-lo)/(hi-lo)*.98-.01]; p.UV=[np.c_[rc[0]+rc[2]*q[f][:,0],rc[1]+rc[3]*q[f][:,1]] for f in p.F]; p.rect=rc
        if (normals(p.V,p.F)@n).mean()*(1 if p.name=='shield' else -1)<0: p.F=[f[::-1] for f in p.F]; p.UV=[u[::-1] for u in p.UV]
    r2=sub_rect('misc',(0,.70,.28,.28)); P[1].UV=[(np.asarray(u)-[rc[0],rc[1]])/[rc[2],rc[3]]*[r2[2],r2[3]]+[r2[0],r2[1]] for u in P[1].UV]; P[1].rect=r2
    # 盾心：圆帽盖住网格中心的洞
    rb=.055 if kind not in('ratt','zulu','heat','tall','kite') else .060 if kind!='kite' else .045; h=.045 if kind in('rnd','mam') else .030 if kind=='targ' else .006; cc=C+n*(cur*.65)
    V=[cc+n*(h+.004)]+[cc+(x*math.sin(a)+up*math.cos(a))*rb*q+n*(h*z+.002) for q,z in((.62,.80),(1.,.22),(1.32,.0)) for a in np.arange(12)*math.pi/6]; F=[[0,1+(i+1)%12,1+i] for i in range(12)]+[[1+j*12+i,1+j*12+(i+1)%12,1+(j+1)*12+(i+1)%12,1+(j+1)*12+i] for j in range(2) for i in range(12)]; V=np.array(V)
    if (normals(V,F)@n).mean()<0: F=[f[::-1] for f in F]
    rb_=(.0,.76,.12,.22); q=np.c_[(V-cc)@x,(V-cc)@up]/rb/2.8+.5; R=sub_rect('pack',(.52,.75,.20,.22)); b=Part('boss',V,F,[np.c_[R[0]+R[2]*q[f][:,0],R[1]+R[3]*(1-q[f][:,1])] for f in F],w(V),'pack'); b.rect=R; P.append(b)
    V2=V-n*(.014+h*0); V2=V2-n*((V-cc)@n)[:,None]*.9; F2=[f[::-1] for f in F]; q2=np.clip((q-.5)*.35+.5,0,1); P.append(Part('shback',V2,F2,[np.c_[r2[0]+r2[2]*q2[f][:,0],r2[1]+r2[3]*q2[f][:,1]] for f in F2],w(V2),'misc'))
    if kind=='zulu':
        V,F=tubeg([C+up*y-n*.018 for y in(-.68,0,.70)],[.010,.012,.008],6); P.append(Part('shaft',V,F,uvw(np.c_[V[:,0]*0,V[:,1],V[:,2]*.1],F,.39,.0),w(V),'musket')); V,F=tubeg([C+up*y-n*.018 for y in(.64,.70,.78)],[.012,.024,.006],6); P.append(Part('ztuft',V,F,planar_uv(V,F,'pack',(0,1),sub_=(.76,.75,.10,.22)),w(V),'pack'))
    return joinp(P)
# ---------- 兵器 ----------
def shaft(lo,hi,r=.0155,n=7,rz=1.): V,F=tubeg([(0,lo,0),(0,lo+(hi-lo)*.5,0),(0,hi,0)],[(r*.95,r*rz),(r,r*rz),(r*.85,r*.85*rz)],n); return Part('shaft',V,F,uvw(V,F,.39,.0),wpn(V),'musket')
def leaf(hi,L=.26,w=.026,name='phead',dy=0): V,F=tubeg([(0,hi-.10,0),(0,hi+.02,0),(0,hi+.05,0),(0,hi+.05+L*.35,0),(0,hi+.05+L,0)],[(.0165,.0165),(.013,.013),(.007,.012),(.006,w),(.001,.001)],6); return Part(name,V,F,uvw(V,F,1.,-hi+1.0),wpn(V),'musket')
def spear(lo=-.95,hi=1.22,L=.26,w=.028,wings=0,tass=0):
    P=[shaft(lo,hi),leaf(hi,L,w)]
    if wings: V,F=box((0,hi+.03,0),(.005,.010,.055)); P.append(Part('phead',V,F,uvw(V,F,1.,-hi+1.0),wpn(V),'musket'))
    if tass: V,F=lathe([(.016,hi-.03),(.030,hi-.06),(.038,hi-.13),(.012,hi-.15)],8); P.append(Part('tassl',V,F,uvw(V,F,.4,.70-hi*.4),wpn(V),'musket'))
    return joinp(P)
def plate_(pts,t=.004,name='ahead',s=(.80,0,.2,.33)):
    """平面多边形刀头：pts 为 (z,y)"""
    n=len(pts); V=np.array([(sx*t,y,z) for sx in(1,-1) for z,y in pts]); F=[list(range(n)),[n+i for i in range(n)][::-1]]+[[i,n+i,n+(i+1)%n,(i+1)%n] for i in range(n)]; N=normals(V,F[:1])
    if N[0]@np.array([1,0,0])<0: F=[f[::-1] for f in F]
    return Part(name,V,F,planar_uv(V,F,'musket',(2,1),sub_=s),wpn(V),'musket')
def axeh(y,s=1.,z0=.012): return plate_([(z0*-1.4,y-.022*s),(z0,y-.024*s),(.055*s,y-.040*s),(.105*s,y-.105*s),(.132*s,y-.060*s),(.140*s,y+.0*s),(.132*s,y+.062*s),(.112*s,y+.100*s),(.055*s,y+.030*s),(z0,y+.024*s),(z0*-1.4,y+.022*s)])
def daneaxe(): return joinp([shaft(-.42,.98,.0150,rz=1.25),axeh(.92,1.18)])
def handaxe(fr=0): return joinp([shaft(-.12,.52,.0140,rz=1.25),axeh(.47,.92)])
def polearm(k):
    """双手长兵：右手在下握原点，左手在上"""
    lo,hi={'bill':(-.62,1.10),'poleaxe':(-.50,1.02),'glaive':(-.62,.98),'modao':(-.46,.62),'halb':(-.62,1.10),'gaxe':(-.50,1.02),'dao2':(-.24,.20)}[k]; P=[shaft(lo,hi,.0155)]
    if k=='bill': P+=[plate_([(-.012,hi-.06),(.020,hi-.06),(.052,hi+.06),(.050,hi+.20),(.085,hi+.27),(.095,hi+.32),(.060,hi+.31),(.018,hi+.26),(-.006,hi+.30),(-.004,hi+.44),(-.016,hi+.30),(-.060,hi+.16),(-.014,hi+.18)])]
    if k in('poleaxe','halb'): P+=[axeh(hi-.02,.82),plate_([(-.012,hi-.05),(-.012,hi+.01),(-.095,hi-.035)],.010),leaf(hi,.24,.013)]
    if k=='gaxe': P+=[axeh(hi-.05,1.35),leaf(hi-.02,.12,.014)]
    if k=='glaive': P+=[plate_([(-.012,hi-.04),(.014,hi-.04),(.034,hi+.05),(.052,hi+.24),(.030,hi+.40),(-.018,hi+.50),(-.004,hi+.30),(-.018,hi+.10)])]
    if k=='modao': P+=[plate_([(-.018,hi-.04),(.020,hi-.04),(.026,hi+.45),(.022,hi+.92),(0,hi+1.06),(-.022,hi+.92),(-.024,hi+.45)],.0045)]
    if k=='dao2': P+=[plate_([(-.016,hi-.02),(.016,hi-.02),(.034,hi+.45),(.044,hi+.62),(-.010,hi+.72),(-.014,hi+.40)],.004)]
    return joinp(P)
def scim(L=.80,cur=.10,w=.018,wide=0,guard=1):
    """弯刀 / 腰刀"""
    P=[]; q=np.linspace(0,1,8); V,F=tubeg([(0,.055+L*t,-cur*t*t*1.0+cur*.25*t) for t in q],[(.0042*(1-.5*t),(w*(1+wide*t*(1.6-t)*1.2))*(1 if t<.95 else .25)) for t in q],6); P.append(Part('blade',V,F,uvw(V,F,.9,.55),wpn(V),'musket')); V,F=tubeg([(0,-.085,-.012),(0,-.04,0),(0,.050,0)],.0135,7); P.append(Part('grip',V,F,uvw(V,F,1,-.3),wpn(V),'musket'))
    if guard: V,F=tubeg([(0,.053,-.060),(0,.056,0),(0,.053,.060)],[.006,.009,.006],6); P.append(Part('hilt',V,F,uvw(V,F,1,.22),wpn(V),'musket'))
    V,F=lathe([(0,-.018),(.016,-.010),(.018,0),(.012,.012),(0,.014)],7); V=V+[0,-.095,-.014]; P.append(Part('hilt',V,F,uvw(V,F,1,.10),wpn(V),'musket')); return joinp(P)
def iklwa(): V,F=tubeg([(0,.42,0),(0,.50,0),(0,.60,0),(0,.86,0),(0,.94,0)],[(.010,.010),(.006,.012),(.005,.030),(.004,.026),(.001,.001)],6); return joinp([shaft(-.36,.44,.0125),Part('phead',V,F,uvw(V,F,1.,.35),wpn(V),'musket')])
def bow2(kind='long'):
    """long 紫杉长弓 / rec 复合反曲弓"""
    L=.93 if kind=='long' else .60; P=[]; Y=np.linspace(-1,1,19)
    def z(y): a=abs(y); return -.17*a**2.+.012 if kind=='long' else -.26*a**1.6+.12*max(0,(a-.62)/.38)**1.7+.012
    ye=.985; zs=-.157; e=z(1.) if kind=='long' else z(1.)
    k=(zs-e); V,F=tubeg([(0,y*L,z(y)+k*abs(y)**3) for y in Y],[(.007+.006*(1-abs(y)),.006+(.012 if kind=='long' else .008)*(1-abs(y))) for y in Y],7); P.append(Part('bowst',V,F,uvw(V,F,.75,.5),wpn(V),'musket'))
    for sg in(1,-1): V,F=tubeg([(0,sg*L*ye,-.157),(0,0,-.157)],.0024,4); P.append(Part('strg',V,F,planar_uv(V,F,'musket',(2,1),sub_=(.70,.5,.05,.4)),rodw(len(V),(np.abs(V[:,1])<.01).astype(float)),'musket'))
    V,F=tubeg([(.010,0,-.157),(.010,.0,.50),(.010,0,.60)],[.0042,.0042,.001],5); P.append(Part('bolt',V,F,planar_uv(V,F,'musket',(2,1),sub_=(.0,.6,.4,.3)),rodw(len(V),np.ones(len(V))),'musket')); V,F=box((.010,.0,-.10),(.001,.014,.05)); P.append(Part('fletch',V,F,planar_uv(V,F,'musket',(2,1),sub_=(.42,.6,.1,.3)),rodw(len(V),np.ones(len(V))),'musket')); return joinp(P)
def quiver2():
    """右胯箭囊"""
    V,F=tubeg([(-.185,.72,.03),(-.205,1.02,-.06)],[(.030,.045),(.036,.058)],8); P=[Part('quiv',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.28,.36,.12,.30)),one('hips',len(V)),'misc')]
    for i in range(7): x,z=.018*math.cos(i*2.4),.034*math.sin(i*2.4); V,F=tubeg([(-.205+x,1.00,-.055+z),(-.212+x*1.3,1.13,-.09+z*1.3)],[.004,.012],4); P.append(Part('fletch2',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.44,.54,.1,.16)),one('hips',len(V)),'misc'))
    return joinp(P)
def handgonne():
    """神机营火铳：铜铳管装在木柄上"""
    P=[]; V,F=tubeg([(0,-.55,-.02),(0,-.10,-.006),(0,.25,.0)],[.014,.016,.017],7); P.append(Part('stock',V,F,uvw(V,F),wpn(V),'musket')); V,F=lathe([(.018,.20),(.026,.22),(.026,.26),(.022,.27),(.036,.33),(.036,.42),(.022,.47),(.020,.50),(.025,.51),(.025,.54),(.020,.55),(.019,.74),(.027,.75),(.027,.79),(.010,.79),(.009,.70),(0,.70)],10); P.append(Part('barrel',V,F,uvw(V,F),wpn(V),'musket')); return joinp(P)
def rifle(bolt=1,bay='sword',L=1.):
    P=[p for p in musket(False) if p.name not in(('cock','rod') if bolt else ())]
    if bolt: V,F=tubeg([(.012,.030,.030),(.050,.022,.026),(.062,.020,.022)],[.006,.0055,.011],6); P.append(Part('lock',V,F,uvw(V,F),wpn(V),'musket')); V,F=tubeg([(0,-.045,.030),(0,.10,.032)],.0165,8); P.append(Part('barrel',V,F,uvw(V,F),wpn(V),'musket')); V,F=box((.0,.34,.050),(.006,.030,.008)); P.append(Part('lock',V,F,uvw(V,F),wpn(V),'musket'))
    if bay=='sword': V,F=tubeg([(0,.98,-.012),(0,1.08,-.012)],[.011,.011],6); P.append(Part('sock',V,F,uvw(V,F),wpn(V),'musket')); V,F=box((0,1.085,.006),(.006,.006,.030)); P.append(Part('sock',V,F,uvw(V,F),wpn(V),'musket')); V,F=tubeg([(0,1.08,-.012),(0,1.30,-.014),(0,1.50,-.010),(0,1.56,-.006)],[(.0035,.0135),(.003,.0125),(.0025,.010),(.001,.002)],5); P.append(Part('bay',V,F,uvw(V,F),wpn(V),'musket'))
    elif bay: P+=[p for p in musket(True) if p.name in('sock','bay')]
    return joinp(P)

def mlance(penn=1):
    P=lance(-1.0,1.75,0)
    if penn: P+=sheet('penn',lambda u,v:(.012*math.sin(u*7+v*2)*u,1.62-.17*v,-.02-.34*u*(1-.35*abs(math.sin(math.pi*v))*u)),6,4,'musket',(.80,.36,.2,.30),wpn,two=.003)
    return joinp(P)
