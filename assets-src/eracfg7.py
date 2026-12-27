"""第七批兵种：线膛枪时代西化之前的大清 qb、日本 bk；帝国黄昏的法国 fz、德国 gz、美国 uz。
qb：绿营号衣镶边、胸背圆补，凉帽红缨；护军黄衣黑边；藤牌兵虎衣虎帽；鸟枪前端带叉架。
bk：幕府与诸藩旧军：阵笠、阵羽织、筒袖股引、胴、火绳枪；也有人把祖传具足穿上阵（下关、鹿儿岛都有记载）。
fz：1877 式铁灰蓝大衣、茜红裤、平顶军帽、勒贝尔枪；gz：深蓝上衣、勃兰登堡袖口、尖顶盔、88 式步枪；uz：深蓝法兰绒衬衫、天蓝裤、帆布护腿、宽檐帽、克拉格枪。"""
import numpy as np,math
from man import *
from era import *
from era2 import *
import era5 as E5,era6 as E6,eracfg5 as C5,eracfg6 as C6
from eracfg5 import C_,D
HAT8={'kurh','tigh','chon'}
def hat8(k,c):
    P=[]
    if k=='kurh': # 普鲁士胸甲骑兵钢盔：圆顶、尖刺、一片片叠下来的长护颈
        P+=dome('hat',[(.096,-.036),(.102,-.036),(.105,-.010),(.104,.040),(.091,.085),(.062,.114),(.030,.126),(.020,.130),(.012,.140),(0,.142)],24)+plume([(0,.130,0),(0,.150,0),(0,.165,0),(0,.222,0)],[.018,.011,.010,.0015],'crest',SC_,8)+visor(2.3,.099,.050,dip=.018)+tail3(1.75,-.030,-.165,r=.101,fl=.058,n=22)
    elif k=='tigh': # 虎帽：布帽连披肩，头顶两只耳朵
        P+=E2_hood(c)
        for sx in(1,-1): P+=plume([(sx*.058,.082,-.004),(sx*.074,.112,-.006),(sx*.082,.136,-.008)],[(.028,.012),(.026,.010),(.010,.005)],'crest',SC_,7)
    elif k=='chon': # 丁髷：月代剃光，发束向前折
        P+=E5.hair5(); V=P[0].V; y=V[:,1]-HC[1]; z=V[:,2]-HC[2]; m=y>.040; V[m,0]*=.955; V[m,2]=HC[2]+z[m]*.955; V[m,1]-=.006; P+=plume([(0,.062,-.082),(0,.098,-.072),(0,.108,-.030),(0,.104,.018)],[(.014,.014),(.012,.012),(.011,.009),(.008,.007)],'bun',SP_,7)
        if c.get('band'): V,F=lathe([(.101,.006),(.106,.006),(.107,.030),(.102,.030)],24,.93,1.13); P.append(Part('band2',pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=(0,0,1,.20)),hd_(V),'hat')); P+=plume([(.01,.018,-.118),(.024,-.02,-.136),(.034,-.08,-.140)],[(.006,.004),(.010,.003),(.008,.002)],'knot',(.35,.93,.15,.07),5)
    return P
def E2_hood(c):
    import era2; return era2.hat3('hood',{**c,'hat':'hood'})
E5.HAT6|=HAT8; _hat=E5.hat6; E5.hat6=lambda k,c:joinp(hat8(k,c)) if k in HAT8 else _hat(k,c)
C5.HATD5.update({'beret0':(.10,.16),'kurh':(.20,.14),'tigh':(.16,.14),'chon':(.11,.11)}); C5.SETS.update({'kata':('pike','axe'),'niao':('gun',0),'staff':('',0)})
def niao():
    """兵丁鸟枪：管长柄短，前端一副可以放倒的木叉"""
    A=E6.tane()
    for p in A:
        if p.name in('stock','barrel','band','rod'): m=p.V[:,1]>.12; p.V[m,1]=.12+(p.V[m,1]-.12)*1.12
    for sx in(1,-1): V,F=tubeg([(sx*.012,.98,.000),(sx*.020,.80,-.024),(sx*.024,.50,-.034)],[.0065,.0065,.0035],5); A.append(Part('fork7',V,F,uvw(V,F),wpn(V),'musket'))
    return A
def kata(): # 打刀，双手握
    A=E6.nodachi()
    for p in A: m=p.V[:,1]>.2; p.V[m,1]=.2+(p.V[m,1]-.2)*.76; p.V[~m,1]=.2+(p.V[~m,1]-.2)*.78
    return A
_w=C5.weap
def weap(c): return {'niao':niao,'kata':kata,'tane':E6.tane}[c['arm']]() if c['arm'] in('niao','kata') or (c['arm']=='tane' and not c.get('cl')) else _w(c) if c.get('cl') else None
C5.weap=weap
X7=(dict(fork7=24,front7=80),dict(fork7=8,front7=26),dict(front7=10))
N={}
# ==================== 幕末日本（改用洋枪洋操之前） ====================
jn=C6.jn; BKD=(['#2f3a52','#3a3a40','#4a4238','#46563f','#54505a'],['#3a4152','#3a3634','#4a4a44','#2f3a52'])
bk=C_(jn,notail=1,tailc6='#17130f',skirt=(.66,0,0))
N['bk_tepp']=C6.f(bk,'#2f3a52','jing','tane',trou='#3a4152',mon='#c9b27a',hatc='#17130f',mon7='#d8cfba',greave='kya',kyac='#5b5344',daisho=2,pouches='#4a3020',dye=BKD)
N['bk_yari']=C6.f(bk,'#3a3a40','jing','yari',trou='#3a3634',mon='#c9b27a',hatc='#17130f',greave='kya',kyac='#2f3a52',daisho=1,cuir=1,dou='#1c1716',kusa=1,odo='#54607a',kusac='#1c1716',dye=BKD)
N['bk_sam']=C6.f(C_(bk,skirt=(.60,0,0)),'#4a4238','chon','kata',trou='#3a3a40',band='#e4dcc8',greave='kya',kyac='#2a2d38',daisho=1,cuir=1,dou='#231b1a',puff=(.40,.050),hose='#2a2d38',dye=(['#4a4238','#2f3a52','#6b6a5a','#5b2f2a','#3a3a40'],['#3a3a40','#4a4a54','#4a4238']))
N['bk_yumi']=C6.f(C_(bk,skirt=(.60,0,0)),'#46563f','jing','yumi',trou='#4a4a54',mon='#c9b27a',hatc='#17130f',mon7='#d8cfba',greave='kya',kyac='#2a2d38',utsu=1,puff=(.40,.050),hose='#2a2d38',dye=BKD)
N['bk_kab']=C6.f(jn,'#2a2d38','kab','jumonji',trou='#3a3230',dou='#1e1918',odo='#3a4f7a',kusac='#1e1918',hatc='#1a1615',maed='cres',greave='sun',dye=(['#2a2d38','#4a2a26','#46563f','#5b5a50'],['#3a3230','#3a4152']),**C6.SG)
N['bk_cav']=C6.h(bk,'#2f3a52','jing','yaric',trou='#4a4a54',mon='#c9b27a',hatc='#17130f',jinb='#7a1f1a',greave='kya',kyac='#2a2d38',daisho=1,cuir=1,dou='#1c1716',boot=0,shab='#26304a',lace='#c9b27a',horse='#5b2f16')
N['bk_art']=C6.f(bk,'#3a3a40','jing','staff',trou='#3a3634',mon='#c9b27a',hatc='#17130f',mon7='#d8cfba',greave='kya',kyac='#5b5344',daisho=2,dye=BKD)
N['bk_gen']=C6.h(bk,'#26262c','jing','tachi',trou='#5b5344',mon='#c2a23f',hatc='#17130f',jinb='#c9b27a',greave='kya',kyac='#1f2230',daisho=1,cuir=1,dou='#1a1615',gild=1,boot=0,shab='#7a1f1c',lace='#c2a23f',horse='#c9c2ae',grey=1)
for _k in('bk_cav','bk_gen'): N[_k]['skirt']=(.74,.16,.30)
N={k:v for k,v in N.items() if v}
def reg(): C5.N.update(N)
def west(C):
    """19 世纪的几家：直接写进总表"""
    import eracfg2 as E; u,uh,U_=E.u,E.uh,E.U_; qg=E.qg; W={}
    # ---- 大清，1850 年代：绿营、八旗、蒙古马队 ----
    qb=C_(qg,queue=1); ST='#d8ceb0'; q=dict(hatc=ST,plume='#a8281f',boot=1,skirt=(.68,0,.05))
    W['qb_niao']=u(qb,'#2a4a78','#4a5560','qingh','niao',edge='#a8281f',disc='#ddd6c4',foot='gun',pouches='#5b3a20',wbelt='#3b2415',**q)
    W['qb_mao']=u(qb,'#7a2a22','#4a5560','qingt','pspear',edge='#17171a',disc='#ddd6c4',hatc='#17171a',boot=1,skirt=(.68,0,.05))
    W['qb_teng']=u(qb,'#c98a2e','#c98a2e','tigh','dao',hatc='#c98a2e',tig7=1,foot='swd',sset='swd',shield='ratt',shc=('#c2952a','#1c1a19'),shp='tiger',boot=1,skirt=(.80,0,.03))
    W['qb_gong']=u(qb,'#c2952a','#3a4a5a','qingh','rbow',edge='#17171a',foot='bow',sset='bow',quiver=2,**{**q,'skirt':(.56,.10,.12)})
    W['qb_ha']=uh(qb,'#2f4a7a','#3a4a5a','qingh','rbow',edge='#d8d0ba',mset='hbw',quiver=2,hatc=ST,plume='#a8281f',shab='#5b2a22',horse='#7a5230',boot=1,skirt=(.56,.40,.28))
    W['qb_mon']=uh(qb,'#6b3a2a','#4a4236','qingw','mlance',penn=('#c2952a','#a8281f'),hatc='#8e2420',furc='#2a1c14',plume='#a8281f',edge='#17171a',shab='#7a2a22',horse='#8a6a44',boot=1,skirt=(.56,.40,.28),dye=(['#6b3a2a','#3f5a7a','#7a6a3a','#5b4a5a'],['#4a4236','#5b5344']))
    W['qb_art']=u(qb,'#2a4a78','#4a5560','qingh','staff',edge='#a8281f',disc='#ddd6c4',**q)
    W['qb_gen']=uh(qb,'#1f2a44','#24406b','qingh','scim',hatc=ST,plume='#a8281f',edge='#1f2a44',yellow=1,rank=1,gild=1,shab='#24406b',horse='#17110e',skirt=(.50,.45,.30),boot=1)
    # ---- 新建陆军（1895 小站，1899 年起称武卫右军）：兵丁号衣鞋袜一律黑色，不缀号补不镶边，黑布包头，奥地利曼利夏步枪 ----
    W['qg_new']=u(qg,'#25272d','#25272d','qingt','bolt',hatc='#141417',wbelt='#5b3a20',pouches='#5b3a20',kitc='#8a7f62',pipe='#25272d',button='#17171a',boot=1,bootl=1,skirt=(.72,0,.05),queue=1)
    # ---- 法国，1890 年代 ----
    fz=C_(U_,hair='#3a2a1c',stache=1,pipe='#c2a23f'); CAP='#46566e'; GAR='#9a2a22'; BL=dict(wbelt='#141112',pouches='#141112',brace='#141112',pack='fr',packc7='#1c1a19')
    W['fz_line']=u(fz,CAP,GAR,'kepi','bolt',hatc=GAR,hatb='#1f2a48',collar=GAR,dbl=1,skirt=(.50,.05,.12),gaits='#17130f',**BL)
    W['fz_zou']=u(fz,'#24304f',GAR,'fez','bolt',hatc=GAR,skirt=None,puff=(.42,.075),hose='#d8d2c2',zou=1,braid19='#a8281f',gaits='#d8d2c2',sash19='#5b84ac',hair='#241812',**BL)
    W['fz_alp']=u(C_(fz,button='#c9c7bf'),'#1f2a48','#4a5766','beret0','bolt',hatc='#1a2338',collar='#1f2a48',stripe='#c2a23f',putt='#26304a',skirt=(.70,0,.05),roll19=1,rollc='#4a5766',wbelt='#141112',pouches='#141112',kitc='#6b7a84')
    W['fz_mar']=u(fz,'#1f2a48','#55657c','pith','bolt',hatc='#e2ddcd',nobadge=1,dbl=1,stripe=GAR,collar='#1f2a48',skirt=(.64,0,.06),gaits='#17130f',**{**BL,'pack':None,'packc7':None})
    W['fz_cuir']=uh(fz,'#1f2a48',GAR,'helm','sword',cuir=1,plume='#a8281f',helmc='#a4a6a8',cuff='#1f2a48',collar=GAR,jack=1,boot=2,shab='#1f2a48',lace='#1f2a48',horse='#241712')
    W['fz_drag']=uh(C_(fz,button='#c9c7bf'),'#1c2438',GAR,'helm','mlance',plume='#a8281f',helmc='#a4a6a8',cuff='#1c2438',collar='#ddd8ca',stripe='#1f2a48',jack=1,boot=2,wbelt='#ddd8ca',shab='#1f2a48',lace='#ddd8ca',horse='#5b2f16')
    W['fz_art']=u(fz,'#1a2136','#1a2136','kepi','staff',hatc='#1a2136',stripe='#a8281f',collar='#a8281f',pipe='#a8281f',gaits='#17130f',wbelt='#141112',skirt=(.74,0,.05))
    W['fz_gen']=uh(fz,'#1a2136',GAR,'kepi','sword',hatc=GAR,hatg=1,gild=1,dbl=1,braid19=None,stripe='#17171a',jack=1,boot=2,shab='#1a2136',horse='#5b2f16')
    # ---- 德国，1890 年代 ----
    gz=C_(U_,hair='#8a6a3a',pipe='#8e2420',stache=1); PB='#1f2a4a'; RD='#9a2620'; BK='#26272c'; gl=dict(boot=1,bootl=1,pack='fr')
    W['gz_inf']=u(gz,PB,BK,'pickel','bolt',cuff=RD,collar=RD,wbelt='#1a1614',pouches='#1a1614',brace='#1a1614',strap2='#d8d4c8',**gl)
    W['gz_gd']=u(gz,PB,BK,'pickel','bolt',cuff=RD,collar=RD,litz='#d8d4c8',wbelt='#e4dfd2',pouches='#1a1614',brace='#e4dfd2',strap2='#d8d4c8',**gl)
    W['gz_jag']=u(gz,'#2a4632',BK,'shako66','bolt',hatc='#121214',cuff=RD,collar=RD,strap2=RD,wbelt='#1a1614',pouches='#1a1614',brace='#1a1614',**gl)
    KZ='#a89a6c'; W['gz_sea']=u(C_(gz,button='#c2a23f'),KZ,KZ,'pith','bolt',hatc='#d0c6a6',collar='#ddd8ca',cuff=KZ,wbelt='#5b3a20',pouches='#5b3a20',brace='#5b3a20',skirt=(.74,0,.05),boot=1,bootl=1,pock=1)
    W['gz_ula']=uh(gz,PB,BK,'czap','mlance',hatc='#121214',czc=RD,plast=RD,cuff=RD,collar=RD,epau='#c2a23f',jack=1,boot=2,shab=PB,lace=RD,horse='#4a2412',penn=('#d8d4c8','#17171a'))
    W['gz_hus']=uh(gz,'#17171c','#17171c','kolpak','mlance',furc='#17110e',bagc=RD,skull7=1,hus=1,braid19='#d8d4c8',cuff='#17171c',collar='#17171c',jack=1,boot=2,shab='#17171c',lace=RD,horse='#8a8a86',grey=1,skirt=(.82,.02,.10),penn=('#d8d4c8','#17171a'))
    W['gz_cuir']=uh(gz,'#ddd8ca',BK,'kurh','sword',cuff='#3f6a9a',collar='#3f6a9a',stripe=None,jack=1,boot=2,wbelt='#ddd8ca',shab='#3f6a9a',lace='#d8d4c8',horse='#17110e')
    W['gz_art']=u(gz,PB,BK,'pickel','staff',cuff='#121214',collar='#121214',boot=1,bootl=1,strap2=RD,wbelt='#1a1614')
    W['gz_gen']=uh(gz,PB,BK,'pickelp','sword',plume='#e0dccf',dbl=1,cuff=RD,collar=RD,gild=1,epau='#c2a23f',stripe='#a8281f',jack=1,boot=2,shab=PB,horse='#5b2f16')
    # ---- 美国，1898 ----
    uz=C_(U_,hair='#4a3220',mud=.9,pipe='#26344f'); SH='#26344f'; SK='#7288a0'; HT='#93805e'; LG='#b3a582'; us=dict(hatc=HT,skirt=None,legg7=LG,wbelt='#3c4c6c')
    W['uz_inf']=u(uz,SH,SK,'wide0','bolt',roll19=1,rollc='#8d8772',kitc='#8a7f62',stripe='#d8d4c8' if 0 else None,**us)
    W['uz_buf']=u(uz,SH,SK,'wide0','bolt',roll19=1,rollc='#8d8772',kitc='#8a7f62',**us)
    W['uz_vol']=u(uz,'#1b2540',SK,'wide0','rifle',sset='rif',foot='gun',roll19=1,rollc='#77787a',kitc='#6b7a84',hatc='#7a6a4e',skirt=(.74,0,.05),legg7=LG,wbelt='#1a1614')
    W['uz_rr']=u(uz,'#a08a5e','#a08a5e','wide0','bolt',hatc='#a08d68',ker7='#2a4a80',nobay=1,skirt=(.80,0,.03),legg7='#a08a5e',wbelt='#8a7a56',pock=1)
    W['uz_cav']=uh(uz,SH,SK,'wide0','sword',hatc=HT,ker7='#c2952a',stripe='#c2a23f',skirt=(.88,.02,.06),boot=1,legg7=LG,shab='#26344f',lace='#c2a23f',horse='#6b3a1e',wbelt='#3c4c6c')
    W['uz_art']=u(uz,SH,SK,'wide0','staff',stripe='#a8281f',**us)
    W['uz_gen']=uh(uz,'#1b2540',SK,'wide0','sword',hatc=HT,dbl=1,gild=1,strapg=1,stripe='#c2a23f',jack=1,boot=2,shab='#1b2540',horse='#4a2412')
    for c in W.values():
        for a in[a for a,v in c.items() if v is None and a in('stripe','pack','braid19','packc7')]: c.pop(a)
    C.update(W)
def geo(A,c):
    if c.get('nobay'): A=[p for p in A if p.name not in('bay','sock')]
    if c.get('notail'): A=[p for p in A if p.name!='tail2']
    return A
def paint_(g,c):
    if not(c['hat'] in HAT8 or any(c.get(a) for a in('mon7','jinb','tig7','legg7','ker7','skull7','packc7')) or c['arm'] in('niao','kata')): return
    mk,put,ed,cloth,hx,ss,dots,seg,fbm=[g[k] for k in('mk','put','ed','cloth','hx','ss','dots','seg','fbm')]; x,y,z,P,N_,H,ax,fr,mid,fine,big,xx,yy=[g[k] for k in('x','y','z','P','N','H','ax','fr','mid','fine','big','xx','yy')]; S1=lambda a:a[...,None]; scr=S1(1+.06*fine+.14*big+.12*mid); T=mk('torso'); k=c['hat']; hy=y-HC[1]; hz=z-HC[2]; ht=mk('hat'); ah=np.arctan2(x,hz)
    if k=='kurh':
        m=mk('hat','visor','tail2'); put(m,np.array([.60,.61,.63])*scr,1.,rough=.22,metal=1.); gd=hx('#b08a3a'); put(mk('crest'),gd,1.,rough=.3,metal=1.); put(ht,gd,ed(np.abs(hy+.026)-.006,.0015),rough=.35,metal=1.,h=1.6); dx,dy=ax,hy-.034; eg=np.minimum(np.hypot(dx/.55,dy)-.017,np.maximum(np.abs(dy-.004-.4*dx)-.013,dx-.044)); put(ht&(z>HC[2]),gd,ed(eg,.002),rough=.33,metal=1.,h=3.); t=mk('tail2'); v=((y-1.40)/.036)%1; put(t,hx('#1a1a1c'),ed(np.minimum(v,1-v)-.05,.03),h=-2.5); put(t,gd,ed(np.abs(v-.5)-.0,.02)*0)
    if k=='chon':
        H5=mk('hair5'); sk=(hy>.040)&(np.abs(x)<.060)&(hz>-.045); put(H5&sk,hx('#c89878')*S1(1+.06*mid),1.,rough=.6,metal=0); put(H5&sk,hx('#7a8088'),.22); (put(mk('band2','knot'),cloth(c['band']),1.,rough=.9,metal=0) if c.get('band') else 0); put(mk('bun'),hx('#17110e')*S1(1+.5*np.sin(xx*3000)),1.,rough=.6,metal=0); put(mk('bun'),hx('#d8cfba'),ed(np.abs(hz+.070)-.005,.002)*(hy>.08),rough=.8)
    if c.get('mon7'): # 羽织背心与两胸的家纹
        w=cloth(c['mon7']); r=np.where(fr,np.hypot(ax-.105,y-1.285)-.017,np.hypot(x,y-1.235)-.052); r2=np.where(fr,np.hypot(ax-.105,y-1.285)-.010,np.hypot(x,y-1.235)-.034); th=np.arctan2(y-np.where(fr,1.285,1.235),np.where(fr,ax-.105,x)); put(T&(np.abs(N_[...,2])>.25),w,np.clip(ed(np.abs(r+.003)-.003,.0015)+ed(r2-.004*np.cos(th*3)*np.where(fr,.5,2.),.0015),0,1),rough=.9)
    if c.get('jinb'): # 阵羽织：罩在胴外，前襟敞开
        j=cloth(c['jinb']); op=.050+.045*ss(1.35,1.05,y); cu=mk('cuirass','skirt','torso'); m=cu&((ax>op)|~fr); put(m,j*S1(1+.06*np.sin((x+y)*700)),1.,rough=.9,metal=0); put(cu&fr,hx('#c2a23f') if c.get('gild') else hx('#17130f'),ed(np.abs(ax-op)-.007,.0015),rough=.7,h=1.4); r=np.hypot(x,y-1.24); put(cu&~fr,hx('#17130f') if c.get('gild') else hx('#e0d8c4'),np.clip(ed(np.abs(r-.055)-.005,.0015)+ed(r-.030,.0015),0,1),rough=.9)
    if c.get('tig7'): # 虎衣
        A_=mk('torso','armL','armR','legL','legR','skirt','hat','hoodc','bag','crest'); ye=hx('#cc8c30')*S1(1+.16*fine+.12*mid); put(A_,ye,1.,rough=.94,metal=0); a_=np.arctan2(x,z); w=fbm(x*9+3,y*22,3,s=33)-.5; st=np.abs(((y+.05*np.abs(np.sin(a_*2.))+.05*w)/.058)%1-.5); ln=.15+.10*np.sin(a_*5+np.floor(y/.058)*2.1); put(A_,hx('#1a1512'),ed(st-ln*.75,.05)*.95,rough=.94); put(mk('torso')&fr,hx('#ddd2b8'),ed(ax-.030-.012*np.sin(y*60),.006)*.9); 
        f_=(ht|mk('hoodc'))&(z>HC[2]+.02); put(ht&fr,hx('#ddd2b8'),ed(np.hypot(ax-.040,(hy-.050)*1.2)-.016,.002)); put(ht&fr,hx('#17130f'),ed(np.hypot(ax-.040,(hy-.050)*1.2)-.008,.0015)); put(ht&fr,hx('#a8281f'),ed(np.maximum(np.abs(x)-.022,np.abs(hy-.020)-.004),.002)); put(mk('crest'),hx('#17130f'),ed(-(hy-.120),.004)*.8)
    if c.get('legg7'): # 帆布护腿：外侧系带
        lg=mk('legL','legR','bootL','bootR','shoeL','shoeR'); m=lg&(y<.43)&(y>.07); lc=cloth(c['legg7']); put(m,lc*S1(.95+.08*mid),1.,rough=.95,metal=0); al=np.arctan2(x-np.sign(x)*.095,z)*np.sign(x); lb=np.abs(al-1.45); put(m,lc*.55,ed(lb*.055-.0022,.0015)+ed(np.maximum(lb*.055-.014,np.abs(((y*34)%1)-.5)/34-.0018),.0015),h=1.6); put(lg,lc*.6,ed(np.abs(y-.425)-.004,.0015),h=1.5)
        put(lg&(y<=.07),hx('#4a3220'),1.,rough=.6)
    if c.get('ker7'): # 脖子上的大方巾
        n=(T|mk('collar'))&(y>1.375+.0*x); q=y-1.425+.55*np.clip(ax-.03,0,1)*0; kc=cloth(c['ker7']); m=(T|mk('collar'))&(np.where(fr,1.385+.22*ax-.055*(ax<.03)*(1-ax/.03),1.405)<y); put(m,kc,1.,rough=.9,metal=0); put(m,hx('#e0dccf'),ed(dots_(xx,yy)-.0032,.001)*(c['ker7']=='#2a4a80'),rough=.9); H[:]=H+m*1.5
    if c.get('packc7'): pk=mk('pack'); put(pk,hx(c['packc7'])*S1(1+.12*fine+.10*mid),1.,rough=.75,metal=0)
    if c.get('skull7'):
        f=mk('hat')&(z>HC[2]); X,Y=x,hy-.060; sk=np.minimum(np.hypot(X/.95,Y-.006)-.013,np.maximum(np.abs(X)-.0075,np.abs(Y+.010)-.006)); bn=np.minimum(np.maximum(np.abs(Y+.020-.45*X)-.0026,np.abs(X)-.021),np.maximum(np.abs(Y+.020+.45*X)-.0026,np.abs(X)-.021)); s_=hx('#c9c7bf'); put(f,s_,ed(np.minimum(sk,bn),.0012),rough=.35,metal=.8,h=3.); put(f,hx('#17110e'),ed(np.minimum(np.hypot(np.abs(X)-.0052,Y-.004)-.0036,np.hypot(X,Y+.004)-.0016),.001))
    if c['arm']=='niao': put(mk('stock','fork7'),hx('#6b4024')*S1(1+.30*(fbm(xx*30,yy*400,3,s=51)-.5)*2),1.,rough=.5,metal=0); put(mk('barrel'),np.array([.24,.24,.25])*scr,1.,rough=.45,metal=1.); put(mk('lock','cock','band','guard'),hx('#8a8078')*scr,1.,rough=.45,metal=1.); put(mk('match'),hx('#b8a67a'),1.,rough=.95,metal=0)
def dots_(xx,yy): g=.020; return np.hypot(((xx/g+.5*(np.floor(yy/g)%2))%1-.5)*g,((yy/g)%1-.5)*g)
