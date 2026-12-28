"""第十四批兵种：拿破仑时代的美国 am（1812–1815 年）。
正规军沿用滑铁卢那套裁剪（paint.py），猎装、骑兵用十九世纪军服的部件（eracfg2.u/uh）。
正规步兵：1813 年式全蓝单排扣短上衣，只剩领口一道白滚边；仿英军比利时式的「墓碑」皮筒帽，白绳、左侧白羽，白铁长方帽徽。
斯科特旅（第 9、11、22、25 团）：蓝呢不够，穿灰色短夹克、白裤，奇佩瓦一战成名。
步枪团：绿色亚麻猎装镶浅黄流苏，毡筒帽菱形帽徽、绿羽；哈珀斯费里 1803 式线膛枪不装刺刀。
田纳西、肯塔基民兵：各色土布猎装带披肩和流苏，宽檐毡帽，自带的长步枪。约翰逊团：黑猎装红流苏，白羽红尖。
轻龙骑兵：蓝衣白绦，皮盔披白马鬃；陆战队：蓝衣红领红袖、黄扣；炮兵：蓝衣红领红袖、黄绦；将军：1813 年式全蓝，胸前黑绦，不镶色。"""
import numpy as np
from man import *
from era2 import *
from man import hat as hat0_
import era5 as E5,eracfg5 as C5,eracfg2 as C2
from eracfg5 import C_
HAT14={'amcap','amfelt','amrnd','amdrag','amchap'}
_hat=E5.hat6; E5.HAT6|=HAT14; E5.hat6=lambda k,c:hat14(k,c) if k in HAT14 else _hat(k,c)
C5.HATD5.update({'amcap':(.17,.11),'amfelt':(.16,.11),'amrnd':(.12,.15),'amdrag':(.17,.12),'amchap':(.13,.13)})
_w=C5.weap; C5.weap=lambda c:musket(False) if c.get('nobay') else _w(c)
X14=(dict(cap14=260,cord14=70,plt14=24,hrs14=90,ptip14=34),dict(cap14=84,cord14=22,plt14=8,hrs14=28,ptip14=12),dict(cap14=24,plt14=2,hrs14=10,ptip14=4))
TP_=(.305,.93,.04,.07) # 羽尖单独一块，贴图上羽毛太细，分不出两截颜色
def hat14(k,c):
    P=[]
    if k=='amcap': # 皮制高筒帽，正面一块高出帽顶的皮面，左侧插羽
        P+=[p for p in hat0_('shako_br')]
        if c.get('cord14'): # 前面垂一道辫绳，右边两根穗
            P+=plume([(math.sin(a)*.110*.93,.112-.070*math.sin((a+1.35)/2.7*math.pi)**.85,math.cos(a)*.110*1.13+.004) for a in np.linspace(-1.35,1.35,11)],[.0058]*11,'cord14',SC_,6)
            P+=plume([(-.106,.110,.030),(-.114,.070,.034),(-.116,.020,.032)],[.0045]*3,'cord14',SC_,5)
            for dz in(0,-.016): P+=plume([(-.116,.026,.032+dz),(-.118,.012,.032+dz),(-.119,-.014,.031+dz),(-.118,-.030,.030+dz)],[.0065,.010,.011,.006],'cord14',SP_,6)
    elif k=='amfelt': # 步枪团的毡筒帽：上下一般粗，前面菱形帽徽，正前插绿羽
        P+=dome('hat',[(.094,-.034),(.101,-.034),(.102,-.004),(.101,.070),(.101,.138),(.098,.148),(.088,.151),(0,.149)],24)+visor(2.3,.099,.046,dip=.022)
        P+=plume([(0,.120,.118),(0,.165,.124),(0,.215,.124),(0,.250,.118),(0,.272,.110)],[.007,.014,.017,.014,.004])
        P+=plume([(math.sin(a)*.108*.93,.108-.052*math.sin((a+1.35)/2.7*math.pi)**.85,math.cos(a)*.108*1.13+.004) for a in np.linspace(-1.35,1.35,11)],[.0055]*11,'cord14',SC_,6)
    elif k=='amrnd': # 平民的圆顶宽边毡帽，帽檐一边高一边低
        P+=dome('hat',[(.095,-.030),(.102,-.030),(.102,.018),(.099,.070),(.095,.104),(.080,.118),(0,.120)],24); V=P[0].V; V[:,1]-=.012*np.clip((V[:,1]-HC[1]-.07)/.05,0,1)*np.exp(-((V[:,0])/.03)**2)
        def fn(u,v): a=u*2*math.pi-math.pi; r=.101+.055*v; return (math.sin(a)*r*.95,-.026+(.016*abs(math.sin(a))**1.6-.010*abs(math.cos(a))**2+.006*math.sin(a*2+.7))*v,math.cos(a)*r*1.10)
        P+=sheet('brim',fn,34,3,'hat',BR,hd_,T=pl)
        if c.get('plume'): P+=plume([(.100,.010,.030),(.112,.080,.028),(.116,.150,.023),(.116,.170,.021)],[.006,.014,.016,.015])+plume([(.116,.158,.022),(.115,.190,.018),(.112,.228,.012)],[.0165,.0165,.005],'ptip14',TP_)
    elif k=='amdrag': # 1808 式龙骑兵皮盔：矮圆盔，高脊上一溜白马鬃往后披
        P+=dome('hat',[(.096,-.040),(.103,-.040),(.105,-.012),(.103,.035),(.093,.080),(.067,.110),(.030,.124),(0,.127)],22)+visor(2.2,.100,.046,dip=.024)
        a=np.radians(np.linspace(40,168,8)); P+=plume([(0,.142*math.sin(q)-.004,.134*math.cos(q)) for q in a],[(.008,.010)]+[(.010,.024)]*6+[(.008,.010)],'crest',SC_,8)
        P+=plume([(0,.150,.070),(0,.176,.030),(0,.174,-.030),(0,.140,-.090),(0,.070,-.130),(0,-.030,-.146),(0,-.130,-.146)],[(.008,.010),(.016,.020),(.019,.024),(.022,.026),(.026,.022),(.028,.018),(.012,.008)],'hrs14',SP_,8)
        P+=plume([(.101,.010,.040),(.108,.090,.040),(.111,.160,.037),(.111,.178,.036)],[.006,.014,.016,.015])+plume([(.111,.168,.0365),(.110,.200,.034),(.108,.238,.030)],[.0165,.0165,.005],'ptip14',TP_)
    elif k=='amchap':
        P+=hat0_('bicorne')
        if c.get('plume'): P+=plume([(.052,.070,.075),(.056,.135,.080),(.058,.205,.074),(.054,.245,.064)],[.006,.016,.017,.005])
    return joinp(P)
def cape14():
    """猎装的披肩：从领口铺到上臂，边上撕成流苏"""
    def fn(u,v):
        a=u*2*math.pi; s=abs(math.sin(a)); q=v**.85; x=math.sin(a)*(.072+.158*q); z=math.cos(a)*(.066+.088*min(1,q*1.35))+.010+.012*(math.cos(a)>0)*math.sin(v*math.pi); y=1.452-(.052*s**2+.170*(1-s**2))*v-.070*s**4*max(0,v-.72)/.28+.004*math.sin(a*13)*v; return (x,y,z)
    def wt(V):
        n=len(V); w=one('chest',n).copy(); k=np.clip((np.abs(V[:,0])-.150)/.09,0,1)*.55; 
        for s,m in(('L',V[:,0]>0),('R',V[:,0]<=0)): t=(k*m)[:,None]; w=w*(1-t)+one('uarm'+s,n)*t
        t=np.clip((1.452-V[:,1])/.03,0,1)[:,None]; return w*(.6+.4*t)+one('neck',n)*(.4*(1-t))
    return sheet('cap14',fn,40,7,'misc',(.55,.36,.44,.62),wt,flip=True,two=.006)
def extra(c): return cape14() if c.get('hunt14') else []
def west(C):
    """猎装步兵、骑马步枪兵、轻龙骑兵"""
    W={}; u,uh=C2.u,C2.uh; a=C_(C2.U_,hair='#5b3f26',wbelt='#3a2414',mud=.5,neck='linen',button='#8f8a7c',nobay=1); HS=(.60,.06,.07)
    W['am_rifle']=u(a,'#42583a','#42583a','amfelt','flint',foot='gun',hunt14='#c6b076',hatc='#17161a',plume='#3f6b34',cord14='#c2952a',badge='dia',skirt=HS,wbelt='#17120f',pipe='#c6b076',mud=.35,tone=1,kit=1,flask=1,roll19=1,kitc='#6b7a84')
    W['am_mil']=u(a,'#a8946c','#6b5a44','amrnd','flint',foot='gun',hunt14='#c9bb95',hatc='#3a3028',skirt=(.56,.06,.08),pipe='#8a7750',tone=1,flask=1,croll12='#7a6a50',dye=(['#a8946c','#8a7452','#5b4a34','#4f5a66','#7a5a3a','#b8ab8a'],['#6b5a44','#4f4a40','#7a6a4e','#3f4652']))
    W['am_ken']=uh(a,'#211f22','#3c3a40','amrnd','flint',hunt14='#9a2620',hatc='#1b1917',plume='#d8d4c8',plume2='#9a2620',skirt=(.62,.10,.12),pipe='#9a2620',boot=2,mset='hgn',shab='#5b4a34',lace='#3a2c20',horse='#6b3a1e',tone=1)
    W['am_drag']=uh(C_(C2.U_,hair='#5b3f26',wbelt='#c9b88a',mud=.35),'#1f2943','#d3cdbb','amdrag','sword',plume='#3a5080',plume2='#d8d4c8',mane14='#d8d4c8',hus=1,braid19='#d8d4c8',cuff='#1f2943',collar='#1f2943',pipe='#d8d4c8',button='#c9c7bf',glove='buff',boot=2,shab='#1f2943',lace='#d8d4c8',horse='#4a2412',skirt=(.86,.02,.10))
    for q in W.values(): q['n14']=1
    C.update(W)
def cfg(CFG):
    """正规步兵、炮兵、陆战队、将军"""
    D=dict; WH='#d8d2c2'; BL='#1f2943'; am=D(type='br',hair='#5b3f26',mud=.35,nolace=1,nobp=1,pack='br',belts=WH,hat='amcap',footg=1)
    f=lambda b,**k:{**b,**k}
    CFG.update(
     am_line=f(am,coat=BL,lapel=BL,pipe=BL,cuff=BL,cpipe=BL,collar=BL,strap='coat',turn=WH,trou='#d0cab9',colr14=WH,plate14='#b9bcc0',cord14='#dcd8cc',plume='#d8d4c8',obp14='#b9bcc0'),
     am_scott=f(am,coat='#8d9295',lapel='#8d9295',pipe='#8d9295',cuff='#8d9295',cpipe='#8d9295',collar='#8d9295',strap='coat',turn='#8d9295',trou='#d0cab9',notail=1,plate14='#b9bcc0',cord14='#dcd8cc',plume='#d8d4c8',obp14='#b9bcc0',mud=.5),
     am_mar=f(am,coat=BL,lapel=BL,pipe='#9a2a24',cuff='#9a2a24',cpipe='#c2a23f',collar='#9a2a24',strap='coat',turn='#9a2a24',trou='#d0cab9',colr14='#c2a23f',bars14='#c2a23f',plate14='#b8923c',cord14='#9a2a24',plume='#a8281f',obp14='#b8923c'),
     am_art=D(type='br',nolace=1,nobp=1,coat=BL,lapel=BL,pipe='#c2a23f',cuff='#9a2a24',cpipe='#c2a23f',collar='#9a2a24',strap='coat',turn='#9a2a24',trou='#d0cab9',belts=WH,nb=1,hat='amcap',colr14='#c2a23f',plate14='#b8923c',cord14='#c2a23f',plume='#d8d4c8',hair='#5b3f26',mud=.4),
     am_gen=D(type='gen',mount=1,boot12=1,coat='#1e2740',lapel='#1e2740',pipe='#1e2740',cuff='#1e2740',cpipe='#1e2740',collar='#1e2740',strap='#b08a3a',turn='#1e2740',trou='#c9b88a',hat='amchap',ckd='#17151a',plume='#d8d4c8',epau='#c09a48',brd14='#0f1014',sash12='#a8281f',glove=1,mud=.25,hair='#a9a498',shab='#1e2740',horse='#b9b7ae',grey=1))
def paint_(g,c):
    if not(c['hat'] in HAT14 or c.get('n14')): return
    k=c['hat']; mk,put,ed,cloth,hx,ss,fbm,seg,dots=[g[q] for q in('mk','put','ed','cloth','hx','ss','fbm','seg','dots')]; x,y,z,P,N_,H,ax,fr,mid,fine,big,xx,yy,parts=[g[q] for q in('x','y','z','P','N','H','ax','fr','mid','fine','big','xx','yy','parts')]; S1=lambda a:a[...,None]; hy=y-HC[1]; hz=z-HC[2]; fz=hz>0; ah=np.arctan2(x,hz); T=mk('torso'); gold=hx('#b08a3a'); st=fbm(xx*300,yy*60,3,s=93)-.5; felt=lambda col:hx(col)*S1(1+.30*fine+.25*mid); ht=mk('hat'); scr=S1(1+.06*fine+.14*big+.12*mid)
    def uv(n):
        p=[q for q in parts if q.name==n]
        if not p or getattr(p[0],'rect',None) is None: return None
        X,Y,w,h_=p[0].rect; return (xx-X)/w,(yy-Y)/h_
    def arm(s): el,wr=RJ[BI['farm'+s]],RJ[BI['hand'+s]]; L=np.linalg.norm(wr-el); return mk('arm'+s),(P-el)@((wr-el)/L),L
    pm=mk('plume')
    if pm.any(): put(pm,hx(c.get('plume') or '#d8d4c8')*S1(1+.4*st),1.,rough=.95,metal=0); H[:]=H+pm*st*6; put(mk('ptip14'),hx(c.get('plume2') or '#d8d4c8')*S1(1+.4*st),1.,rough=.95,metal=0)
    put(mk('cord14'),hx(c.get('cord14') or '#d8d4c8')*S1(1+.35*np.sin((x+hy*1.4)*620)),1.,rough=.85,metal=0); put(mk('visor'),hx('#0c0b0c')*S1(1+.3*mid),1.,rough=.32,metal=0)
    # ---- 帽 ----
    if k=='amcap':
        f=mk('front'); put(ht|f,hx('#131113')*S1(1+.45*mid+.25*fine),1.,rough=.46,metal=0); put(ht,hx('#070607'),ed(np.abs(hy+.024)-.009,.002),rough=.34,h=1.2)
        X,Y=ax,hy-.082; pw,ph=.033,.043; cc=(X/pw+np.abs(Y)/ph)/1.72; d=np.max([X/pw,np.abs(Y)/ph,cc],0)-1; m14=hx(c.get('plate14','#b9bcc0')); put(f|(ht&fz),m14*scr,ed(d,.05),rough=.33,metal=1.,h=2.4) # 长方帽徽切去四角
        eg=np.min([np.hypot(X/.6,Y-.004)-.011,np.hypot(X-.006,Y-.020)-.0045,np.maximum(np.abs(Y-.008-.5*np.minimum(X,.014)+.7*np.clip(X-.014,0,1))-(.010-.18*X),X-.025),np.maximum(X-.013,np.abs(Y+.020)-.006)],0); put(f|(ht&fz),m14*.42,ed(np.abs(eg)-.0011,.0011)*.9,h=-1.); put(f|(ht&fz),m14*1.08,ed(eg,.002)*.5,h=2.); put(f|(ht&fz),m14*.45,ed(np.abs(d+.10)-.025,.03)*.7)
        ck=(ht&(x>.080)); r=np.hypot(hz-.030,hy-.090); put(ck,hx('#17151a'),ed(r-.017,.002),rough=.6,h=1.6); put(ck,m14,ed(r-.006,.002),rough=.35,metal=1.,h=1.4)
    if k=='amfelt':
        put(ht,felt('#17161a'),1.,rough=.92,metal=0); put(ht,hx('#0b0a0b'),np.clip(ed(np.abs(hy+.026)-.008,.002)+ed(np.abs(hy-.142)-.005,.002),0,1),rough=.4,h=1.); X,Y=ax,hy-.050; d=X/.026+np.abs(Y)/.034-1; m14=hx('#b8923c'); put(ht&fz,m14*scr,ed(d,.05),rough=.33,metal=1.,h=2.4); put(ht&fz,m14*.4,ed(np.minimum(np.abs(d+.16)-.03,np.maximum(np.abs(np.hypot(X-.0065,(Y-.003)/1.1)-.0048)-.0013,-1)*30),.05)*.8,h=-1.)
        r=np.hypot(x,hy-.118); put(ht&fz,hx('#0d0c0e'),ed(r-.015,.002),rough=.6,h=1.4); put(ht&fz,m14,ed(r-.005,.002),rough=.35,metal=1.,h=1.2)
    if k=='amrnd':
        put(ht|mk('brim'),felt(c['hatc'])*S1(1+.35*big),1.,rough=.96,metal=0); put(ht,hx('#0f0d0c'),ed(np.abs(hy+.012)-.010,.002),rough=.7,h=1.); put(mk('brim'),hx(c['hatc'])*1.5,.25*(st>.05))
        if c.get('plume'): r=np.hypot(hz-.030,hy-.030); put(ht&(x>.06),hx('#0d0c0e'),ed(r-.018,.002),h=1.4); put(ht&(x>.06),hx('#b9bcc0'),ed(r-.006,.002),metal=1.,rough=.35)
    if k=='amdrag':
        put(ht,hx('#151214')*S1(1+.3*mid),1.,rough=.32,metal=0); put(mk('crest'),hx('#151214')*S1(1+.3*mid),1.,rough=.32,metal=0); mn=mk('hrs14'); put(mn,hx(c.get('mane14','#d8d4c8'))*S1(1+.75*st),1.,rough=.9,metal=0); H[:]=H+mn*st*8
        pw=hx('#a9adb2'); put(ht,pw*scr,ed(np.abs(hy+.034)-.006,.002),rough=.34,metal=1.,h=1.2); X,Y=ax,hy-.030; d=np.max([X/.050-.35*(Y+.03)/.06,np.abs(Y)/.030],0)-1; put(ht&fz,pw*scr,ed(d,.05),rough=.33,metal=1.,h=2.2); put(ht&fz,pw*.45,ed(np.minimum(np.min([np.hypot((x-.004)/1.7,Y+.002)-.0065,np.hypot(x+.012,Y-.008)-.0042,np.hypot(x-.002,Y-.014)-.0040,np.maximum(np.abs(np.abs(x-.004)-.008)-.0016,np.abs(Y+.012)-.007)],0),np.abs(d+.09)*.05-.0012),.0012)*.75); put(ht,pw*S1(1+.35*np.sin(hy*560)),ed(np.abs(hz)-.008,.002)*(ax>.07)*(hy<.05),rough=.36,metal=1.,h=1.4)
        for q in(-.6,.6): put(ht,pw,ed(np.abs(ah-q*2.6)*.09-.0045,.002)*(hy>-.02)*(hy<.10)*.9,rough=.36,metal=1.,h=1.)
    if k=='amchap':
        put(ht,felt('#151316'),1.,rough=.9,metal=0); put(ht,hx('#0b0a0c'),ed(-(hy-.126*np.clip(np.cos(x*6.4),0,1)**.55+.016),.003),rough=.6,h=1.); r=np.hypot(x-.05,hy-.034); put(ht&fz,hx('#0c0b0d'),ed(r-.026,.002),rough=.6,h=1.6); put(ht&fz,gold,ed(np.minimum(np.hypot((x-.05)/1.6,hy-.036)-.006,np.maximum(np.abs(hy-.038-.5*np.abs(x-.05))-.003,np.abs(x-.05)-.014)),.0015),rough=.34,metal=1.,h=2.); put(ht&fz,gold,ed(np.maximum(np.abs(x-.05)-.0035,np.abs(hy-.006)-.016),.0015),rough=.5,metal=.7,h=1.4)
    if c.get('nobay'): put(mk('barrel','rod','bay'),hx('#3a2a20')*S1(1+.25*mid),1.,rough=.42,metal=.0); put(mk('band','guard','cock','lock'),hx('#a8843c') if k!='amrnd' else hx('#6b6660'),1.,rough=.36,metal=1.) # 枪管擦成棕色，不反光
    # ---- 衣 ----
    if c.get('colr14'):
        nk,nb=g['neckm'](T,x,y,z); m=nk|mk('collar'); put(m,hx(c['colr14']),ed(np.minimum(np.abs(nb-.040)-.0036,np.abs(nb-.004)-.0026),.0014),rough=.75,h=1.); q=np.minimum(np.maximum(np.abs(nb-.024)-.0032,np.abs(ax-.036)-.020),np.hypot(ax-.058,nb-.024)-.0055); put(m&(z>.02),hx(c['colr14']),ed(q,.0014),rough=.7,h=1.)
    def rows(col,n,w,hw,inn=0): # 胸前横绦
        W=.050+.022*ss(1.0,1.30,y); pt=(1.350-1.02)/n; v=(y-1.02)/pt; dy=np.abs(v-np.round(v))*pt; put(T&fr&(y>1.0)&(y<1.368),hx(col)*S1(1+.2*np.sin(x*900)),ed(np.maximum(dy-hw,np.abs(ax-W*w)-W*(w-inn)),.0014),rough=.75,metal=0,h=1.)
    if c.get('bars14'): rows(c['bars14'],7,.50,.0032,.06)
    if c.get('brd14'): # 将军：黑绦人字纹
        W=.062+.030*ss(1.0,1.30,y); pt=(1.350-1.02)/9; v=(y+ax*.45-1.03)/pt; dy=np.abs(v-np.round(v))*pt; put(T&fr&(y>1.0)&(y<1.362),hx(c['brd14']),ed(np.maximum(dy-.0062,ax-W),.0014),rough=.6,metal=0,h=1.2)
        for s in 'LR': a,d,L=arm(s); lat=np.abs(N_[...,2]-.55); put(a,hx(c['brd14']),ed(np.min([np.abs(d-(L-v)-.05*lat) for v in(.050,.075,.100)],0)-.0050,.0015)*(lat<.42),h=.9)
    if c.get('obp14'): q=np.hypot(x/.022,(y-1.222)/.028)-1; put(mk('torso','belt')&fr,hx(c['obp14']),ed(q,.06),rough=.34,metal=1.,h=2.)
    if c.get('hunt14'): # 猎装：披肩、下摆、袖口的流苏，粗布纹
        F_=hx(c['hunt14']); tw=lambda q:S1(.80+.24*np.sin(q)+.10*st); f=uv('cap14'); cm=mk('cap14')
        if f:
            fu,fv=f; put(cm,cloth(c['coat'])*S1(1+.10*np.sin(xx*2600)*np.sin(yy*2600)+.18*big),1.,rough=.95,metal=0); lo=fv<.5; e=np.where(np.abs(fv-.5)<=.5,1-fv,1.); edge=np.clip(fv,0,1); put(cm,F_*tw(fu*300),ed(.845-edge,.012),rough=.95,h=1.6); put(cm,F_,ed(np.abs(edge-.825)-.012,.006),h=1.2); put(cm,hx('#000000'),ed(.90-edge,.01)*(np.sin(fu*300)<-.5)*.45)
        s_=mk('skirt'); lo=c['skirt'][0]; put(s_,F_*tw(np.arctan2(x,z)*52),ed(y-(lo+.040),.004),rough=.95,h=1.6); put(s_,F_,ed(np.abs(y-(lo+.044))-.004,.002),h=1.2)
        for s in 'LR': a,d,L=arm(s); put(a,F_*tw(np.arctan2(N_[...,0],N_[...,2])*14),ed(np.abs(d-(L-.018))-.018,.002),rough=.95,h=1.2)
        put(T&fr,F_*tw(y*330),ed(ax-.011,.002)*(y>.99)*(y<1.40),rough=.95,h=1.2)
