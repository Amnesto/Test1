"""第十一批兵种：大航海时代的明朝 mi（嘉靖抗倭、万历援朝）与印加 ic（1530 年代）。几何在 era7.py。
mi 依据：greatmingmilitary 站对《纪效新书》《练兵实纪》《倭寇图卷》《平番得胜图》的整理。
   南兵（义乌兵）：白布包头，红、白、蓝、黄几色无袖短褂，里衣袖子另一色，绑腿草鞋；北兵马军：红或褐布面铁甲、铁片臂缚、尖顶盔插小旗。
   狼筅、长枪、镋钯、藤牌各成一队（鸳鸯阵），鸟铳手戴朱漆笠盔。
ic 依据：1530 年代西班牙人记载、瓜曼·波马图、出土棋盘格 uncu（大都会 1995.109、洛杉矶、达拉斯）。
   棋盘格黑白衣配红色阶梯披肩是御林队的号衣；平民兵穿素色短衣、夹棉甲、藤编盔；方盾下面垂一块织锦；大耳贵族戴金耳盘、金胸盘。"""
import numpy as np
from man import *
from era2 import *
import era5 as E5,era6 as E6,era7 as E7,eracfg5 as C5,eracfg2 as C2
from era7 import HAT11,hat11
from eracfg5 import C_
_hat=E5.hat6; E5.HAT6|=HAT11; E5.hat6=lambda k,c:hat11(k,c) if k in HAT11 else _hat(k,c)
C5.HATD5.update({'tou':(.10,.12),'lizi':(.15,.15),'cane':(.15,.12),'oref':(.22,.17),'llau':(.24,.12),'anti':(.17,.15)})
C5.SETS.update({'mace11':('swd','swd'),'tumi':('swd','swd'),'champi':('pike','axe'),'ispear':('pike','pik'),'sling':(None,'slg'),'bola':(None,'slg')})
W11={'qiang':E7.qiang,'xian':E7.xian,'tang':E7.tang,'sanyan':E7.sanyan,'mace11':E7.mace,'tumi':E7.tumi,'champi':E7.champi,'ispear':E7.ispear,'sling':E7.sling,'bola':E7.bola,'tpai':lambda:E5.joinp(E5.javr()+C5_dao())}
def C5_dao(): # 藤牌手的腰刀：和标枪各占一根骨骼
    return E2_.scim(.62,.06,.021,.7)
import era2 as E2_
_w=C5.weap
C5.weap=lambda c: W11[c['arm']]() if c['arm'] in W11 else _w(c)
X11=(dict(bamb=40,xbr0=400,xbr1=520,xbr2=560,cord=64,stone11=110,pouch11=70,starh=100,fth=50,feat11=220,feat11a=200,fring=30,ear11=60,barrel=110,band=140,tassl=40),dict(bamb=14,xbr0=150,xbr1=90,cord=26,stone11=30,pouch11=24,starh=36,fth=16,feat11=60,feat11a=50,fring=8,ear11=16,barrel=34,band=30,tassl=12),dict(bamb=8,xbr0=56,cord=8,stone11=8,starh=10,fth=6,feat11=22,feat11a=16,barrel=10,tassl=6))
RD,WH,BU,YL='#8e2a22','#cfc8b4','#2f4a72','#b88a32'
SD=([RD,WH,BU,YL],['#b8ad94','#8a7f6a','#5b6470','#a89a7c'])   # 南兵短褂四色
def west(C):
    W={}; m,mh=C2.m,C2.mh; mi=C_(C2.M_,hair='#15100d',tone=2,wrapc='#a89a7c'); sk=(.70,0,0)
    W['mi_spear']=m(mi,RD,'#b8ad94','tou','qiang',body='gamb',skb='cloth',arms='cloth',armc='#cfc8b4',belt='#2c3a56',foot='pike',sset='pik',skirt=sk,nosl=1,dye=SD)
    W['mi_xian']=m(mi,BU,'#b8ad94','tou','xian',body='gamb',skb='cloth',arms='cloth',armc='#b8ad94',belt='#7a2a22',foot='pike',sset='pik',skirt=sk,nosl=1,sword=0,dye=([BU,RD,WH,YL],SD[1]))
    W['mi_teng']=m(mi,YL,'#8a7f6a','tou','tpai',body='cloth',skb='cloth',arms='cloth',armc='#cfc8b4',belt='#17130f',foot='swd',sset='leg',shield='ratt',shc=('#b08a4a','#6b4a24'),shp='weave11',skirt=sk,nosl=1,dye=([YL,RD,BU,WH],SD[1]))
    W['mi_tang']=m(mi,WH,'#5b6470','tou','tang',body='cloth',skb='cloth',arms='cloth',armc='#8a3a2e',belt='#3b2415',foot='pike',sset='axe',skirt=sk,nosl=1,dye=([WH,YL,RD,BU],SD[1]))
    W['mi_shot']=m(mi,RD,'#8a7f6a','lizi','tane',body='gamb',skb='cloth',arms='cloth',armc='#7a2a22',belt='#17130f',foot='gun',sword=1,pouches='#5b3a20',flask=1,skirt=sk,hatc='#8e1f18',tuftc='#a8281f',dye=([RD,BU,'#7a2a22',YL],SD[1]))
    W['mi_cav']=mh(mi,'#8a2620','#4a4236','ming','mlance',body='brig',skb='brig',arms='plate',arml=1,tailk='cloth',tuftc='#a8281f',tuft='up',spt=1,penn=('#a8281f','#a8281f'),quiver=2,shab='#27364f',horse='#4a2412',dye=(['#8a2620','#5b2f24','#6b2a20'],['#4a4236']))
    W['mi_san']=mh(mi,'#5b2f24','#4a4236','lizi','sanyan',body='brig',skb='brig',arms='plate',arml=1,spt=1,hatc='#3a3634',tuftc='#a8281f',mset='hgn',shab='#7a2a22',horse='#6b3a1e',dye=(['#5b2f24','#8a2620','#2f3a52'],['#4a4236']))
    W['mi_art']=m(mi,BU,'#8a7f6a','tou','staff',body='cloth',skb='cloth',arms='cloth',armc='#cfc8b4',belt='#17130f',skirt=sk,nosl=1,dye=([BU,RD,YL],SD[1]))
    W['mi_gen']=mh(mi,'#7a1f1c','#4a4236','ming','msw',body='lam',lamc='#c2a045',skb='brig',arms='plate',arml=1,tailk='lam',gild=1,cape='#8a2620',tuftc='#a8281f',tuft='up',shab='#26406b',horse='#d0ccc2',grey=1)
    for k in W: W[k]={a:v for a,v in W[k].items() if v is not None or a=='skirt'}
    C.update(W)
ICD=(['#a8583a','#8a2f26','#b8863a','#cfc0a0','#5b3a2a','#7a4a5a'],['#8a6a44','#cfc0a0','#5b3a2a'])
N={}
ic=C_(C5.B5,hair='#0f0b0a',tone=2,trou='#cfc0a0',beard=0,belt='#7a2a22')
f=C5.f; sk=(.62,0,0); QT=C_(ic,body='gamb',quilt11=1)
N['ic_sling']=f(ic,'#a8583a','bareh','sling',band='#d8c9a4',tun='toc',skirt=sk,arm5=.17,bag11=1,dye=ICD)
N['ic_bola']=f(ic,'#5b3a2a','cane','bola',tun='toc',skirt=sk,arm5=.17,bag11=1,dye=(['#5b3a2a','#a8583a','#b8863a','#3a4a5a'],ICD[1]))
N['ic_bow']=f(ic,'#8a5a34','anti','abow',body5='nude',arms5='bare',trou='#8a5a34',skirt=(.70,.03,.06),barefoot=1,quiver=1,paint11=1,neck11=1)
N['ic_mace']=f(ic,'#cfc0a0','cane','mace11',shield='inq',shc5='#8a2f26',tun='quilt',skirt=(.66,0,0),arm5=.17,disc11='#b06a3a',dye=(['#cfc0a0','#b8a47c','#a8583a'],['#8a2f26','#26313c','#b8863a','#5b3a2a']),trou='#8a2f26')
N['ic_axe']=f(ic,'#8a2f26','cane','champi',tun='quilt',skirt=(.66,0,0),arm5=.17,disc11='#b06a3a',dye=(['#8a2f26','#b8863a','#cfc0a0','#3a4a5a'],ICD[1]))
N['ic_spear']=f(ic,'#b8863a','cane','ispear',tun='toc',skirt=sk,arm5=.17,dye=(['#b8863a','#a8583a','#cfc0a0','#5b3a2a'],ICD[1]))
N['ic_ore']=f(ic,'#d8d0ba','oref','tumi',shield='inq',shc5='#d8d0ba',tun='chk',skirt=(.60,0,0),arm5=.17,ear11=1,disc11='#c9a040',knee11=1,trou='#d8d0ba')
N['ic_gen']=f(ic,'#d8d0ba','llau','tumi',shield='inq',shc5='#a8281f',tun='toca',skirt=(.56,0,0),arm5=.17,ear11=1,disc11='#c9a040',knee11=1,cape='#8a1f1c',capeb='#c2952a',gild=1,trou='#a8281f')
def reg(): C5.N.update(N)
def paint_(g,c):
    k=c['hat']
    if not(k in HAT11 or c['arm'] in W11 or c.get('tun') or c.get('arml') or c.get('nosl') or c.get('shield')=='inq'): return
    mk,put,ed,cloth,hx,ss,fbm,seg=[g[q] for q in('mk','put','ed','cloth','hx','ss','fbm','seg')]; x,y,z,P,N_,H,ax,fr,mid,fine,big,xx,yy,parts=[g[q] for q in('x','y','z','P','N','H','ax','fr','mid','fine','big','xx','yy','parts')]; S1=lambda a:a[...,None]; hy=y-HC[1]; hz=z-HC[2]; ah=np.arctan2(x,hz); T=mk('torso'); scr=S1(1+.06*fine+.14*big+.12*mid); gold=hx('#c9a040'); st=fbm(xx*300,yy*60,3,s=93)-.5
    def uv(n):
        p=[q for q in parts if q.name==n]
        if not p or getattr(p[0],'rect',None) is None: return None
        X,Y,w,h_=p[0].rect; return (xx-X)/w,(yy-Y)/h_
    TRI=lambda v:np.abs(((v)%1)-.5)*2
    # ---- 帽、盔 ----
    ht=mk('hat'); b2=mk('band2')
    if k=='tou':
        w_=hx(c.get('hatc','#d6d0be')); m=mk('hat','band2','knot'); fo=np.sin(hy*260+np.sin(ah*2+1)*2.2+ah*1.2); put(m,w_*S1(1+.10*mid+.05*fine),1.,rough=.94,metal=0); H[:]=H+m*fo*1.3; put(m,w_*.62,np.clip(-fo-.55,0,1)*.7); put(ht,w_*.5,ed(np.abs(hy-.016)-.003,.004)*.7)
    if k=='lizi':
        col=hx(c.get('hatc','#8e1f18')); put(mk('hat','brim'),col*S1(1+.14*mid+.10*fine),1.,rough=.36,metal=0); put(ht,col*.45,ed(np.abs(((ah/(2*np.pi)*8)%1)-.5)-.022,.012)*(hy>-.01)*.8,h=-1.); put(ht,hx('#a88a3c'),ed(np.abs(hy+.016)-.006,.002),rough=.4,metal=.8,h=1.2); put(ht,hx('#a88a3c'),ed(np.abs(hy-.108)-.006,.002),rough=.4,metal=.8,h=1.2); put(mk('brim'),hx('#1c1716'),ed(-(np.hypot(x,hz)-.146),.003)*.9,rough=.45); put(mk('plume'),hx(c.get('tuftc','#a8281f'))*S1(1+.6*st),1.,rough=.95,metal=0)
        r=np.hypot(x,hy-.040); fz=hz>0; put(ht&fz,hx('#d8cfb4'),ed(r-.022,.0015),rough=.8,metal=0); 
        for a_,b_,w in(((-.010,.056),(.010,.056),.0017),((.010,.056),(.001,.049),.0016),((-.011,.049),(.011,.049),.0015),((-.011,.049),(-.011,.038),.0015),((.011,.049),(.011,.038),.0015),((-.011,.0435),(.011,.0435),.0014),((-.011,.038),(.011,.038),.0015),((0,.049),(0,.038),.0014),((-.013,.032),(.012,.032),.0017),((.012,.032),(.009,.022),.0017),((0,.036),(-.012,.022),.0017)): put(ht&fz,hx('#17110e'),ed(seg(x,hy,a_,b_)-w,.0008),rough=.8)
    if k in('cane','oref'): # 一圈圈藤条，竖篾压着
        ph=hy/.0105; q=np.abs(ph%1-.5); v_=np.sin(ah*26+np.floor(ph)*np.pi); ca=hx('#a07a44'); put(ht,ca*S1(.78+.30*(.5-q)*2+.14*v_+.12*mid),1.,rough=.75,metal=0); H[:]=H+ht*((.5-q)*3+v_*.8); put(ht,ca*.35,ed(.5-q-.42,.05)*.0+np.clip((q-.40)*8,0,1)*.7)
        if k=='cane': f_=ht&(hz>0); put(f_,hx('#b06a3a')*scr,ed(np.hypot(x,hy-.052)-.024,.002),rough=.35,metal=1.,h=2.); put(f_,hx('#b06a3a')*.45,ed(np.abs(np.hypot(x,hy-.052)-.017)-.0013,.001),h=-1.)
        else:
            for s_ in(1,-1): put(ht,gold*scr,ed(np.abs(ah-s_*.0)-.30,.02)*(hy>.030)*(hy<.050),rough=.32,metal=1.,h=1.6)
    if b2.any() and k in('cane','oref','llau','anti'):
        a_=ah/(2*np.pi); base={'cane':'#8a2f26','oref':'#a8281f','llau':'#a8281f','anti':'#c2a04a'}[k]; put(b2,hx(base),1.,rough=.9,metal=0); zz=TRI(a_*22)*.010; q=hy-(.0 if k in('cane','oref') else .033); put(b2,hx('#e0d6b8'),ed(np.abs(q-zz+.005)-.0022,.001),h=.6); put(b2,hx('#17130f'),ed(np.abs(np.abs(q)-.014)-.0012,.001))
        if k=='llau':
            for i,cl in enumerate(('#c2952a','#1f3a5a','#d8d0ba')): put(b2,hx(cl),ed(np.abs(q-.013+.012*i)-.0032,.001)*(TRI(a_*30+.3*i)>.35),h=.8)
    put(mk('feat11'),{'anti':hx('#a8281f'),'llau':hx('#e6e0d0'),'oref':hx('#a8281f')}.get(k,hx('#c2952a'))*S1(1+.5*st),1.,rough=.85,metal=0); put(mk('feat11a'),{'anti':hx('#2a5a9a'),'llau':hx('#17130f'),'oref':hx('#d8a830')}.get(k,hx('#c2952a'))*S1(1+.5*st),1.,rough=.85,metal=0)
    put(mk('fring'),hx('#a8201a')*S1(1+.5*np.sin(xx*2600)),1.,rough=.95,metal=0); put(mk('ear11'),gold*scr,1.,rough=.28,metal=1.)
    if k=='llau': put(mk('crest'),gold*scr,1.,rough=.3,metal=1.)
    # ---- 明军 ----
    if c.get('nosl'): # 无袖短褂：肩口露出另一色袖子，对襟、滚边
        for s in 'LR':
            q=RJ[BI['uarm'+s]]; a=mk('arm'+s); r_=np.sqrt(((P-q)**2).sum(-1)); d=ax-(.196+.06*np.clip(1.40-y,0,.2)); put(T&(ax>.12)&(y>1.18),cloth(c['coat']),1.,rough=.93); put(a,cloth(c['coat']),ed(d,.0020),rough=.93,metal=0); put(a,cloth(c['coat'])*.50,ed(np.abs(d)-.0045,.0015),rough=.9,h=1.4)
        put(T&fr,cloth(c['coat'])*.55,ed(np.abs(x-.004)-.0022,.0012)*(y>1.02)*(y<1.42),h=-1.); 
        for i in range(5): put(T&fr,hx('#d8cfb4') if i%5 else hx('#d8cfb4'),ed(np.maximum(np.abs(x-.004)-.016,np.abs(y-(1.36-.068*i))-.0024),.001),rough=.85,h=1.2)
        put(T&fr,cloth(c['coat'])*.6,ed(np.abs(np.hypot(x*1.05,y-1.43)-.082)-.005,.0015)*(y<1.42),h=.8)
    if c.get('arml'): # 臂缚：一片片横叠的铁叶，手背另有一片
        for s in 'LR':
            q=RJ[BI['uarm'+s]]; e_=RJ[BI['farm'+s]]; w_=RJ[BI['hand'+s]]; d1=(e_-q)/np.linalg.norm(e_-q); d2=(w_-e_)/np.linalg.norm(w_-e_); L=np.linalg.norm(e_-q); t1=(P-q)@d1; t2=(P-e_)@d2; t=np.where((t1<L)&(t2<0),t1,L+np.maximum(t2,0)); a=mk('arm'+s); f_=(t/.021)%1; put(a,np.array([.50,.51,.53])*scr*S1(.72+.36*f_),1.,rough=.36,metal=1.); put(a,hx('#101011'),ed(np.minimum(f_,1-f_)*.021-.0012,.001),h=-2.2); H[:]=H+a*(1-f_)*2.; put(a,cloth(c['coat']),ed(t-.075-.02*np.cos(np.arctan2(z-q[2],y-q[1])),.003),rough=.93,metal=0,h=1.)
    A_=c['arm']
    if A_ in('qiang','xian','tang','tpai','sanyan'):
        wd=hx('#a8895a' if A_ in('qiang','tpai') else '#6b4a2c')*S1(1+.30*(fbm(xx*30,yy*700,3,s=51)-.5)*2+.1*fine); put(mk('shaft','shaft5'),wd,1.,rough=.6,metal=0); put(mk('pil','phead','ahead'),np.array([.56,.57,.59])*scr,1.,rough=.33,metal=1.); put(mk('tassl'),hx('#a8281f')*S1(1+.6*st),1.,rough=.95,metal=0)
        if A_=='tpai': put(mk('blade'),np.array([.60,.61,.63])*scr,1.,rough=.27,metal=1.); put(mk('hilt'),hx('#8a6a34'),1.,rough=.4,metal=1.); put(mk('grip'),hx('#5b1f1a'),1.,rough=.75,metal=0)
        if A_=='xian':
            m=mk('bamb'); p=[q for q in parts if q.name=='bamb'][0]; ny=y/.30; put(m,hx('#9a9a52')*S1(1+.12*mid),1.,rough=.45,metal=0); put(m,hx('#5b5a30'),ed(np.abs(ny%1-.5)-.030,.02),h=2.); put(mk('xbr0','xbr1'),hx('#8a8a48')*S1(1+.25*fine),1.,rough=.6,metal=0); put(mk('xbr2'),hx('#6b7a3a')*S1(1+.3*fine),1.,rough=.7,metal=0)
        if A_=='sanyan': put(mk('barrel'),np.array([.20,.20,.21])*scr,1.,rough=.5,metal=1.); put(mk('band'),np.array([.27,.265,.26])*scr,1.,rough=.45,metal=1.)
    if c.get('shp')=='weave11': # 藤牌：螺旋盘藤，篾条压缝
        m=mk('shield'); su,sv=uv('shield') if uv('shield') else (x*0,x*0); X,Y=(su-.5)*2.04,(sv-.5)*2.04; r=np.hypot(X,Y); a_=np.arctan2(X,Y); c1,c2=[hx(q) for q in c['shc']]; ph=r*17+a_/(2*np.pi); q=np.abs(ph%1-.5); w_=np.sin(a_*34+np.floor(ph)*2.1); put(m,c1*S1(.80+.36*(.5-q)*2+.10*w_+.12*mid),1.,rough=.72,metal=0); put(m,c2*.6,np.clip((q-.40)*9,0,1)*.8,h=-1.); H[:]=H+m*((.5-q)*4+w_); put(m,c2,ed(np.abs(r-.965)-.03,.01),rough=.7,h=1.5); put(mk('boss'),c1*.8,1.,rough=.7,metal=0); put(mk('shback'),c2*S1(1+.2*mid),1.,rough=.8,metal=0)
    # ---- 印加 ----
    if c.get('tun'):
        su=uv('skirt'); S=mk('skirt'); uT=np.arctan2(x,z+.01)*.15; lg=mk('legL','legR'); body=T|S; t=c['tun']; hem=c['skirt'][0]; u_=np.arctan2(x,z+.01)*.17; W_=hx('#e0d8c2'); K_=hx('#1a1614'); R_=hx('#a02a20'); Y_=hx('#c89a34'); sl=mk('armL','armR')
        def slv_(fn): # 短袖接着大身的格子
            for s in 'LR':
                q=RJ[BI['uarm'+s]]; e_=RJ[BI['farm'+s]]; d1=(e_-q)/np.linalg.norm(e_-q); t1=(P-q)@d1; m=mk('arm'+s)&(t1<c['arm5']-.004)&(((P-q)-t1[...,None]*d1)**2).sum(-1).__lt__(.02); an=np.arctan2(z-q[2],y-q[1])*.055; put(m,K_*S1(1+.2*mid),fn(np.floor(an/.058+.5),np.floor(t1/.058))*1.,rough=.92,metal=0); put(m,R_,ed(np.abs(t1-c['arm5']+.012)-.007,.0015),rough=.92)
        if t in('chk','toca'):
            n_=.066; i=np.floor(u_/n_+.5); j=np.floor((1.44-y)/n_)
            if t=='chk': chk=((i+j)%2)>.5; put(body|(sl&(ax<.30)),np.where(S1(chk),K_,W_)*S1(1+.10*mid+.05*fine),1.*(body|(sl&(ax<.30)&(y>1.15))),rough=.92,metal=0) if 0 else (put(body,W_*S1(1+.08*mid),1.,rough=.92,metal=0),put(body,K_*S1(1+.2*mid),chk*1.,rough=.92,metal=0)); slv_(lambda i_,j_:(((i_+j_)%2)>.5))
            else: # tocapu：满幅小方格几何纹
                n_=.050; fu,fv=(u_/n_)%1-.5,((1.44-y)/n_)%1-.5; i=np.floor(u_/n_); j=np.floor((1.44-y)/n_); h_=(np.sin(i*12.9+j*78.2)*4375.5)%1; pal=np.stack([R_,Y_,W_,K_,hx('#2a4a6a')]); a1=pal[(h_*5).astype(int)%5]; a2=pal[(h_*5+1+(h_*97%1)*3).astype(int)%5]; put(body,a1,1.,rough=.92,metal=0); pt=np.select([h_*31%1<.3,h_*31%1<.6],[np.abs(np.abs(fu)-.25)<.09,(np.abs(fu)+np.abs(fv))<.30],(np.abs(fu)<.10)|(np.abs(fv)<.10)); put(body,a2,pt*1.); put(body,W_,ed(.5-np.maximum(np.abs(fu),np.abs(fv))-.03,.02),h=.5)
            # 红色阶梯披肩：胸前背后各一个倒三角，边缘一级一级
            stp=np.floor(ax/.026)*.026; yk=(y-(1.20+.0+stp*1.25)); 
            if t=='chk': put(T,R_*S1(1+.10*mid),ed(-yk,.0015)*(ax<.21),rough=.92,metal=0,h=.5)
            else: put(T,R_,ed(-(yk-.09),.0015)*(ax<.21),rough=.92,metal=0,h=.5)
        else:
            if t=='quilt': # 夹棉甲：一格格绗缝
                q1=np.abs((u_/.040)%1-.5); q2=np.abs((y/.052)%1-.5); e=np.minimum(.5-q1,.5-q2); put(body,cloth(c['coat'])*.55,ed(np.minimum((.5-q1)*.040,(.5-q2)*.052)-.0020,.0016)*.9,h=-2.2); H[:]=H+body*np.sqrt(np.clip(e*2,0,1))*4.
            yb=1.055 if t=='toc' else hem+.10; n_=.046; fu=(u_/n_)%1-.5; i=np.floor(u_/n_)%3; bd=np.abs(y-yb)-.026; put(body,hx('#d8cba6'),ed(bd,.0015),rough=.92,metal=0,h=.6); dy=(y-yb)/.026; put(body,hx('#7a2520'),ed(bd,.0015)*np.where(i==0,(np.abs(fu)+np.abs(dy)*.45<.38),np.where(i==1,np.abs(np.abs(fu)-.22)<.08,(np.abs(dy)<.30)|(np.abs(fu)<.09)))*1.); put(body,hx('#231c18'),ed(np.abs(np.abs(y-yb)-.027)-.0022,.001))
            stp=np.floor(ax/.022)*.022; put(T,cloth(c['coat'])*.62,ed(-(y-(1.30+stp*.9)),.0015)*(ax<.12)*(1. if t=='toc' else 0),rough=.92,h=.4)
        put(S,hx('#d8cba6') if t!='chk' else R_,ed(np.abs(y-hem-.012)-.006,.002)*(S if su is not None else 0),rough=.92,h=.8)
        put(T|S,hx(c['belt'])*S1(1+.25*np.sin(uT*500)),ed(np.abs(y-1.010)-.015,.002),rough=.9,metal=0,h=1.8); put(T,hx('#d8cba6'),ed(np.abs(y-1.010)-.0045,.001)*(TRI(uT*32)>.4),rough=.9)
    if c.get('disc11'):
        for F_,Y0 in((T&fr,1.235),(T&~fr,1.255)): r=np.hypot(x,y-Y0); dc=hx(c['disc11'])*scr; put(F_,dc,ed(r-.056,.0016),rough=.30,metal=1.,h=3.); put(F_,dc*.45,ed(np.abs(r-.044)-.0014,.001)+ed(np.abs(r-.018)-.0014,.001),h=-1.); put(F_,dc*.5,ed(np.abs(((np.arctan2(x,y-Y0)/(2*np.pi)*12)%1)-.5)-.06,.04)*(r>.021)*(r<.041)*.7)
        put(T&fr,hx('#7a2a22'),ed(np.minimum(seg(x,y,(.05,1.42),(.020,1.285)),seg(x,y,(-.05,1.42),(-.020,1.285)))-.0045,.0015),rough=.8,h=1.4)
    if c.get('bag11'): # 石袋挎带（chuspa）
        d=np.where(fr,seg(x,y,(-.09,1.41),(.16,1.02)),seg(x,y,(-.09,1.42),(.16,1.02))); put(T,hx('#d8cba6'),ed(d-.0135,.0015),rough=.9,h=2.); put(T,hx('#7a2520'),ed(d-.0045,.001)*(TRI(y*42)>.4),rough=.9)
    if c.get('knee11'): # 膝下、脚踝的红毛穗
        lg=mk('legL','legR'); al=np.arctan2(x-np.sign(x)*.095,z)
        for y0,h_ in((.455,.040),(.135,.030)): fr_=np.abs(np.sin(al*16+y*20)); put(lg,hx('#a8201a')*S1(.7+.5*fr_),ed(np.abs(y-y0+.010)-h_*(.6+.4*fr_),.004),rough=.95,metal=0,h=3.)
    if c.get('paint11'): # 雨林弓手的红黑彩绘、籽珠项链
        hd=mk('head'); sk_=mk('armL','armR')|T; put(hd,hx('#8a1f18'),ed(np.abs(y-1.560)-.007,.003)*(z>.03)*.85,rough=.6); put(T&(y>1.05)&(y<1.36),hx('#8a1f18'),ed(np.abs(((y*13+TRI(x*9)*.25)%1)-.5)-.09,.03)*.75,rough=.6); put(mk('armL','armR'),hx('#17100c'),ed(np.abs(np.abs(ax-.36)-.02)-.005,.002)*.9,rough=.6)
        r=np.hypot(x,(y-1.44)*1.05)
        for i,cl in enumerate(('#a8281f','#d8c9a4','#17100c')): put(T&fr,hx(cl)*S1(1+.4*np.sin(np.arctan2(x,y-1.44)*90)),ed(np.abs(r-.088-.014*i)-.0052,.0012),rough=.4,h=2.5)
    put(mk('cord'),hx('#cfbf98')*S1(1+.45*np.sin(yy*2200+xx*900)),1.,rough=.95,metal=0); put(mk('pouch11'),hx('#a8683a')*S1(1+.35*np.sin(yy*1500)*np.sin(xx*1500)),1.,rough=.9,metal=0); put(mk('stone11'),hx('#8a8780')*S1(1+.25*mid),1.,rough=.75,metal=0); 
    if A_ in('mace11','champi','tumi','ispear'):
        bz=hx('#a8743a')*scr; put(mk('shaft'),hx('#4a2c1a')*S1(1+.30*(fbm(xx*30,yy*700,3,s=51)-.5)*2),1.,rough=.5,metal=0); put(mk('ahead','phead'),bz,1.,rough=.34,metal=1.); put(mk('starh'),hx('#77756e')*S1(1+.2*mid) if A_=='mace11' else bz,1.,rough=.55 if A_=='mace11' else .34,metal=0 if A_=='mace11' else 1.); put(mk('fth'),(hx('#c2952a') if c.get('gild') or A_=='tumi' else hx('#a8281f'))*S1(1+.6*st),1.,rough=.9,metal=0)
    if c.get('shield')=='inq':
        m=mk('shield'); su,sv=uv('shield'); X=(su-.5)*2.04; Yd=1-sv; r2=.235+.52; Ym=.235-(sv*r2); bd=cloth(c['shc5']); wv=np.sin(yy*1400)*.05
        if c['tun'] in('chk',):
            up_=Ym>-.225; ck=((np.floor(X*3/1.0+.5)+np.floor((Ym)/.0785))%2)>.5; put(m,hx('#e0d8c2'),1.,rough=.9,metal=0); put(m&up_,hx('#1a1614'),ck*1.,rough=.9); put(m&up_,hx('#a02a20'),ed(np.abs(X)*.235+np.abs(Ym)*1.-.10,.002),rough=.9)
        else:
            up_=Ym>-.225; put(m,bd,1.,rough=.9,metal=0); q=np.maximum(np.abs(X)*.235,np.abs(Ym)); put(m&up_,hx('#d8cba6'),ed(np.abs(q-.165)-.010,.002)+ed(np.abs(q-.060)-.012,.002),rough=.9,h=.6); put(m&up_,hx('#1a1614'),ed(np.abs(np.abs(X)*.235-np.abs(Ym))-.010,.002)*(q>.075)*(q<.150),rough=.9)
        put(m,hx('#4a2f1c'),ed(np.minimum(.235-np.abs(X)*.235,.235-np.abs(Ym))-.012,.002)*(Ym>-.235),rough=.7,h=2.) # 上半盾框
        lo=Ym<-.225; put(m&lo,hx('#d8cba6')*S1(1+wv),1.,rough=.95,metal=0); s_=np.floor(np.abs(((X*3)%1)-.5)*8)/8*.10; w=(Ym+.225); put(m&lo,bd,ed(np.abs(w+.10+s_)-.030,.0015),rough=.95); put(m&lo,hx('#1a1614'),ed(np.abs(w+.185+s_*0)-.008,.0015)+ed(np.abs(w+.015)-.008,.0015),rough=.95); put(m&lo,hx('#7a2520')*S1(1+.5*np.sin(X*160)),ed(w+.235,.002),rough=.95,h=1.)
        put(mk('boss'),hx('#a02a20') if c['tun']=='chk' else hx('#d8cba6'),1.,rough=.9,metal=0); put(mk('shback'),hx('#8a6a44')*S1(1+.2*mid),1.,rough=.85,metal=0)
