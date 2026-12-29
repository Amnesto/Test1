"""500–1453 与 1853–1900 各兵种的配色、部件清单与上色。eracfg.py 载入后并进 CFG2"""
import numpy as np
from era2 import *
D=dict
def C_(b,**k): return {**b,**k}
M_=D(type='med',strap='coat',turn='coat',mud=.45,neck='skin',nocol=1,belt='#3b2415',trou='#6b5a44',hat='bare',hair='#4a3220',pipe='#5b4a30')
def m(b,coat,trou,hat,arm,**k):
    d=C_(b,coat=coat,trou=trou,hat=hat,arm=arm,cuff=coat,collar=coat,skc=k.pop('skc',coat),**k); d.setdefault('skirt',(.60,0,0) if d.get('skb') not in('mail','lam','brig') else (.62,.02,.10))
    if not d.get('mount') and d['skirt'] and d['skirt'][1]<=.16: d['skirt']=(d['skirt'][0],0,0) if d.get('skb') not in('mail','lam','brig') else (d['skirt'][0],.02,.10)
    st={'spear':('swd','spr'),'pspear':('pike','pik'),'dane':('pike','axe'),'bill':('pike','axe'),'poleaxe':('pike','axe'),'gaxe':('pike','axe'),'glaive':('pike','axe'),'modao':('pike','axe'),'haxe':('swd','swd'),'msw':('swd','swd'),'sword':('swd','swd'),'scim':('swd','swd'),'dao':('swd','swd'),'lbow':('bow','bow'),'rbow':('bow','bow'),'xbow':('bow','bow'),'hgun':('gun',None),'iklwa':('swd','swd'),'staff':(None,None)}.get(arm)
    if st and not d.get('mount'): 
        if st[0]: d.setdefault('foot',st[0])
        if st[1]: d.setdefault('sset',st[1])
    return d
def mh(b,coat,trou,hat,arm='lance0',**k):
    """骑兵：长衣前后开衩"""
    k.setdefault('skirt',(.58,.50,.34)); k.setdefault('boot',1); d=m(b,coat,trou,hat,arm,mount=1,**k)
    if arm in('lance0','mlance'): d.setdefault('mset','lan')
    if arm=='rbow': d.setdefault('mset','hbw')
    d.setdefault('shab','#5b2a22'); d.setdefault('lace','#b08a3a'); d.setdefault('horse','#4a2412'); d.setdefault('noroll',1); return d
CFG3={}
mf=C_(M_,wrapc='#8a7a5a',hair='#6b4a2a'); vk=C_(M_,wrapc='#7a6f5a',hair='#a8854e'); ag=C_(M_,wrapc='#8a7f68',hair='#8a6a3a'); nm=C_(M_,wrapc='#7a5a3a',hair='#5b3f26')
um=C_(M_,hair='#17100c',tone=1); tg=C_(M_,hair='#15100d',tone=2,boot=1)
CFG3.update(
 mf_spear=m(mf,'#6b7a4a','#7a6a4e','spang','spear',shield='rnd',shc=('#8a2a20','#c9b88a'),shp='cross',trim='#b08a3a',gambb=1,body='gamb'),
 mf_axe=m(mf,'#7a3a26','#5b5344','bare','haxe',shield='rnd',shc=('#24406b','#c9b88a'),shp='ring',trim='#c9b88a',locks=1),
 mf_bow=m(mf,'#7f7350','#6b5a44','bare','rbow',quiver=2,trim='#5b4a30'),
 mf_cav=mh(mf,'#5b6a72','#7a6a4e','spang',body='mail',skb='mail',shield='rnd',shc=('#8a2a20','#b08a3a'),shp='gyron',shab='#24406b',horse='#5b2f16',skirt=(.66,.50,.30)),
 mf_gen=mh(mf,'#7a1f1c','#c9b88a','spangc','msw',body='lam',lamc='#8f9092',skb='cloth',cape='#24406b',gild=1,trim='#c2a23f',shab='#7a1f1c',horse='#8a8a86',grey=1),
 vk_shield=m(vk,'#6b5a44','#5b5344','spec','spear',shield='rnd',shc=('#8a2a20','#1c1a19'),shp='half',body='mail',skb='mail',skirt=(.68,.10,.20)),
 vk_axe=m(vk,'#5b6670','#6b5a44','spang','dane',body='mail',skb='mail',avc=1,trim='#b08a3a',cloth_sk='#5b6670'),
 vk_bers=m(vk,'#4a3a2a','#6b5a44','wolf','gaxe2' if 0 else 'dane',body='fur',arms='bare',skb='fur',sk='#b98668',locks=1,skirt=(.68,.20,.30),paintf='#24303a'),
 vk_bow=m(vk,'#4e6a5a','#6b5a44','bare','rbow',quiver=2,trim='#c9b88a',locks=1),
 vk_gen=mh(vk,'#24406b','#5b5344','spec','msw',body='mail',skb='mail',cape='#8a2a20',gild=1,trim='#c2a23f',shab='#4a3a2a',horse='#241712'),
 ag_fyrd=m(ag,'#8a7040','#6b5a44','bare','spear',shield='rnd',shc=('#c9b88a','#8a5a2a'),shp='ring',trim='#7a3a26'),
 ag_husc=m(ag,'#7a3a26','#5b5344','spang','dane',body='mail',skb='mail',avc=1,trim='#c2a23f'),
 ag_bow=m(ag,'#6b7a52','#7a6a4e','hood','rbow',quiver=2,hoodk='#7a5a34'),
 ag_gen=mh(ag,'#7a2a22','#c9b88a','spang','msw',body='mail',skb='mail',avc=1,cape='#b08a3a',gild=1,trim='#c2a23f',shab='#7a2a22',horse='#5b2f16'),
 nm_spear=m(nm,'#7a4a2a','#5b5344','spang','spear',shield='kite',shc=('#c9b88a','#8a2a20'),shp='wyv',body='gamb',skb='gamb',trim='#5b3a20'),
 nm_bow=m(nm,'#5b6a4a','#7a6a4e','bare','rbow',quiver=2,trim='#c9b88a'),
 nm_kn=mh(nm,'#7a7468','#6b5a44','spang',body='mail',skb='mail',avc=1,shield='kite',shc=('#24406b','#c9b88a'),shp='cross',shab='#8a2a20',horse='#3a1f12',skirt=(.62,.50,.32)),
 nm_gen=mh(nm,'#8a2a20','#c9b88a','spang','msw',body='mail',skb='mail',avc=1,cape='#24406b',gild=1,trim='#c2a23f',shab='#8a2a20',horse='#17110e'),
 um_spear=m(um,'#c2b48e','#a8987a','turban','spear',shield='rnd',shc=('#7a5a34','#c2a23f'),shp='rivet',hatc='#cfc7b0',body='cloth',skirt=(.44,.10,.24),tailc=1,trim='#7a2a22',sandal=1,sk='#a8805e'),
 um_bow=m(um,'#8f6b3e','#c2b48e','turban','rbow',quiver=2,hatc='#8a2a20',skirt=(.48,.10,.24),trim='#cfc7b0'),
 um_cav=mh(um,'#cfc7b0','#8f7a55','turbhelm',body='mail',skb='cloth',hatc='#cfc7b0',shield='rnd',shc=('#1f1c1a','#c2a23f'),shp='rivet',shab='#24303a',horse='#6b3a1e',belt='#7a2a22'),
 um_light=mh(um,'#e0d8c2','#cfc7b0','turban',hatc='#24406b',shield='mam',shc=('#a88a5a','#7a2a22'),shp='ring',shab='#8a2a20',horse='#8a8a86',grey=1,tailc=1),
 um_gen=mh(um,'#1c2a24','#cfc7b0','mam','scim',hatc='#e0d8c2',body='mail',skb='cloth',gild=1,cape='#e0d8c2',trim='#c2a23f',plume='#e0d8c2',shab='#1f5a3a',horse='#c9c2ae',grey=1),
 tg_spear=m(tg,'#8a2a20','#4a4236','tang','pspear',body='lam',lamc='#3a3835',skb='lam',tuftc='#a8281f',skirt=(.62,.30,.30)),
 tg_modao=m(tg,'#8a2a20','#4a4236','tang','modao',body='lam',lamc='#8f9092',skb='lam',arms='cloth',paul=1,tuftc='#a8281f',tuft='up',skirt=(.56,.30,.30),gild=1),
 tg_bow=m(tg,'#7a4a26','#4a4236','fut','xbow',hatc='#17130f',skirt=(.52,.16,.26),trim='#c9b88a',quiver=2),
 tg_cav=mh(tg,'#1c1a1a','#4a4236','tang',body='lam',lamc='#1f1f20',skb='lam',paul=1,tuftc='#1c1a1a',tuft='up',shab='#5b1c18',horse='#17110e'),
 tg_ha=mh(tg,'#8f6b3e','#4a4236','fut','rbow',hatc='#17130f',trim='#8a2a20',quiver=2,shab='#8a2a20',horse='#7a4a26'),
 tg_gen=mh(tg,'#8a2a20','#c9b88a','tang','msw',body='lam',lamc='#b08a3a',skb='lam',gild=1,cape='#8a2a20',tuftc='#d8d4c8',tuft='up',shab='#c2a23f',horse='#c9c2ae',grey=1))
# ---- 1071–1291 ----
cr=C_(M_,wrapc=None,hair='#6b4a2a'); ay=C_(M_,hair='#17100c',tone=1,boot=1); mo=C_(M_,hair='#120e0c',tone=2,boot=1); sg=C_(M_,hair='#15100d',tone=2)
CFG3.update(
 cr_spear=m(cr,'#8a7a5a','#6b5a44','kettle','spear',shield='heat',shc=('#d8d0ba','#a8281f'),shp='cross',body='gamb',skb='gamb',arms='gamb',cross='#a8281f'),
 cr_xbow=m(cr,'#7a5a3a','#5b5344','kettle','xbow',body='gamb',skb='gamb',arms='gamb',quiver=2,avc=1),
 cr_serg=mh(cr,'#1f1c1b','#4a4236','kettle',body='cloth',arms='mail',skb='cloth',cross='#a8281f',avc=1,shield='heat',shc=('#1f1c1b','#a8281f'),shp='cross',shab='#1f1c1b',horse='#4a2412',legs='mail'),
 cr_kn=mh(cr,'#ddd6c4','#8d8f92','great',body='cloth',arms='mail',skb='cloth',cross='#a8281f',shield='heat',shc=('#ddd6c4','#a8281f'),shp='cross',shab='#ddd6c4',capar='#ddd6c4',caparx='#a8281f',horse='#3a1f12',legs='mail'),
 cr_gen=mh(cr,'#a8281f','#8d8f92','coif','msw',body='cloth',arms='mail',skb='cloth',herald='lion',cape='#a8281f',crown=1,gild=1,shab='#a8281f',capar='#a8281f',caparh='lion',horse='#17110e',legs='mail'),
 ay_spear=m(ay,'#b8a878','#8f7a55','turban','spear',shield='rnd',shc=('#c2a23f','#1f5a3a'),shp='ring',hatc='#d8d0ba',body='gamb',skirt=(.52,.10,.24),trim='#8a2a20'),
 ay_bow=m(ay,'#2f5a6b','#c2b48e','turban','rbow',hatc='#c2a23f',quiver=2,skirt=(.52,.10,.24),trim='#c2a23f'),
 ay_mam=mh(ay,'#c2952a','#8a2a20','mam',hatc='#d8d0ba',body='lam',lamc='#8f9092',skb='cloth',shield='mam',shc=('#8f9092','#c2a23f'),shp='rivet',plume='#a8281f',trim='#8a2a20',shab='#c2952a',horse='#6b3a1e'),
 ay_ha=mh(ay,'#6b7a3a','#8a2a20','furcap','rbow',hatc='#8a2a20',furc='#3a2417',quiver=2,trim='#c2a23f',shab='#8a2a20',horse='#7a4a26'),
 ay_gen=mh(ay,'#1f5a3a','#d8d0ba','mam','scim',hatc='#e0d8c2',body='lam',lamc='#b08a3a',skb='cloth',cape='#c2952a',gild=1,plume='#e0d8c2',trim='#c2a23f',shab='#c2952a',horse='#c9c2ae',grey=1),
 mo_ha=mh(mo,'#3f5a7a','#4a4236','furcap','rbow',hatc='#7a2a22',furc='#5b4028',quiver=2,lapelx=1,trim='#b08a3a',shab='#7a2a22',horse='#7a5230'),
 mo_lan=mh(mo,'#4a3426','#4a4236','mong',body='lam',lamc='#6a5f54',skb='lam',tailk='lam',arms='cloth',paul=1,tuftc='#8a2a20',tuft='up',shab='#5b2a22',horse='#3a1f12',bard=1,bardk='lam'),
 mo_inf=m(mo,'#5b6a4a','#5b5344','mong','spear',shield='mam',shc=('#7a5a34','#8a2a20'),shp='ring',body='gamb',tailk='cloth',tuftc='#8a2a20'),
 mo_gen=mh(mo,'#24406b','#4a4236','mong','scim',body='lam',lamc='#8f9092',skb='cloth',cape='#5b4028',capef=1,gild=1,tailk='lam',tuftc='#d8d4c8',tuft='up',trim='#c2a23f',shab='#c2a23f',horse='#c9c2ae',grey=1),
 sg_spear=m(sg,'#8a2a20','#cfc7b0','song','pspear',body='lam',lamc='#7f8082',skb='lam',tailk='lam',tuftc='#a8281f',wrapc='#cfc7b0',skirt=(.60,.30,.30)),
 sg_xbow=m(sg,'#8a2a20','#cfc7b0','fut','xbow',hatc='#17130f',wrapc='#cfc7b0',quiver=2,trim='#17130f'),
 sg_axe=m(sg,'#7a2a22','#cfc7b0','song','gaxe',body='lam',lamc='#8f9092',skb='lam',tailk='lam',paul=1,tuftc='#a8281f',wrapc='#cfc7b0',skirt=(.54,.30,.30)),
 sg_dao=m(sg,'#a8562a','#cfc7b0','fut','dao',hatc='#8a2a20',shield='ratt',shc=('#c2952a','#1c1a19'),shp='tiger',body='gamb',wrapc='#cfc7b0'),
 sg_cav=mh(sg,'#8a2a20','#5b5344','song',body='lam',lamc='#7f8082',skb='lam',tailk='lam',tuftc='#a8281f',shab='#24406b',horse='#5b2f16'),
 sg_gen=mh(sg,'#6b1f1c','#c9b88a','song','msw',body='lam',lamc='#b08a3a',skb='lam',tailk='lam',gild=1,cape='#8a2a20',tuftc='#a8281f',shab='#8a2a20',horse='#c9c2ae',grey=1))
# ---- 1337–1453 ----
en=C_(M_,hair='#6b4a2a'); fq=C_(M_,hair='#4a3220'); ot=C_(M_,hair='#17100c',tone=1,boot=1); mg=C_(M_,hair='#15100d',tone=2,boot=1)
PL=D(body='cloth',arms='plate',legs='plate',glove='steel',boot=1,skirt=(.70,.20,.20))
CFG3.update(
 en_long=m(en,'#d8d0ba','#7a2a22','kettle','lbow',body='gamb',skb='gamb',arms='cloth',armc='#6b5a44',cross='#a8281f',quiver=2),
 en_bill=m(en,'#a8281f','#5b5344','bascop','bill',body='brig',arms='mail',skb='mail',cross='#e0d8c6'),
 en_maa=m(en,'#a8281f','#8d8f92','basc','poleaxe',herald='lion',**{**PL,'tass':.78}),
 en_kn=mh(en,'#a8281f','#8d8f92','basc',herald='quart',shab='#a8281f',capar='#a8281f',caparh='quart',horse='#4a2412',paul=1,**PL),
 en_gen=mh(en,'#a8281f','#8d8f92','bascop','msw',herald='quart',crown=1,gild=1,shab='#a8281f',capar='#a8281f',caparh='quart',horse='#c9c2ae',grey=1,paul=1,**PL),
 fq_kn=mh(fq,'#24407c','#8d8f92','basc',herald='fleur',shab='#24407c',capar='#24407c',caparh='fleur',horse='#5b2f16',paul=1,**PL),
 fq_maa=m(fq,'#24407c','#8d8f92','basc','poleaxe',cross='#e0d8c6',**{**PL,'tass':.78}),
 fq_xbow=m(fq,'#8a2a20','#c9b88a','bascop','xbow',body='brig',arms='cloth',armc='#7a5a3a',skb='mail',quiver=2,skirt=(.74,.10,.16)),
 fq_inf=m(fq,'#7a7a5a','#6b5a44','kettle','pspear',body='gamb',skb='gamb',arms='gamb',cross='#e0d8c6',avc=1),
 fq_gen=mh(fq,'#24407c','#8d8f92','bascop','msw',herald='fleur',crown=1,gild=1,shab='#24407c',capar='#24407c',caparh='fleur',horse='#c9c2ae',grey=1,paul=1,**PL),
 ot_jan=m(ot,'#24406b','#a8281f','bork','rbow',hatc='#ddd6c4',quiver=2,skirt=(.42,.46,.26),trim='#c2a23f',belt='#c2a23f'),
 ot_azb=m(ot,'#8a2a20','#c2b48e','turban','spear',shield='mam',shc=('#a88a5a','#8a2a20'),shp='ring',hatc='#8a2a20',body='cloth',trim='#c2a23f'),
 ot_sip=mh(ot,'#1f5a3a','#a8281f','turbhelm',hatc='#e0d8c2',body='mail',skb='cloth',platem=1,shield='mam',shc=('#a8281f','#c2a23f'),shp='ring',trim='#c2a23f',shab='#a8281f',horse='#6b3a1e'),
 ot_aki=mh(ot,'#a8562a','#24406b','furcap','rbow',hatc='#a8281f',furc='#6b4a2a',quiver=2,trim='#c2a23f',shab='#24406b',horse='#5b2f16'),
 ot_gen=mh(ot,'#a8281f','#24406b','turban','scim',hatc='#e8e2d0',body='cloth',cape='#1f5a3a',gild=1,turbp=1,trim='#c2a23f',shab='#a8281f',horse='#c9c2ae',grey=1),
 mg_spear=m(mg,'#8a2a20','#4a4236','ming','pspear',body='brig',skb='brig',arms='cloth',tuftc='#a8281f',tailk='cloth',spt=1),
 mg_gun=m(mg,'#24406b','#4a4236','ming','hgun',body='cloth',tuftc='#a8281f',neckg=0,trim='#8a2a20',belt='#17130f'),
 mg_dao=m(mg,'#c2952a','#4a4236','ming','dao',body='gamb',shield='ratt',shc=('#c2952a','#1c1a19'),shp='tiger',tuftc='#a8281f',neckg=0),
 mg_cav=mh(mg,'#24406b','#4a4236','ming',body='brig',skb='brig',arms='cloth',tailk='cloth',tuftc='#a8281f',tuft='up',spt=1,shab='#8a2a20',horse='#4a2412'),
 mg_art=m(mg,'#24406b','#4a4236','ming','staff',body='cloth',neckg=0,tuftc='#a8281f',trim='#8a2a20'),
 mg_gen=mh(mg,'#8a2a20','#4a4236','ming','msw',body='lam',lamc='#b08a3a',skb='brig',arms='cloth',tailk='lam',gild=1,cape='#8a2a20',tuftc='#a8281f',tuft='up',shab='#c2952a',horse='#c9c2ae',grey=1))
# ---- 1853–1871 ----
U_=D(type='c19',strap='coat',turn='coat',mud=.6,neck='linen',hair='#4a3220',pipe='#c2a23f',button='#b08a3a',wbelt='#141112',lapel=None,skirt=(.72,0,.05),trou='#5b7a99')
def u(b,coat,trou,hat,arm='rifle',**k):
    d=C_(b,coat=coat,trou=trou,hat=hat,arm=arm,cuff=k.pop('cuff',coat),collar=k.pop('collar',coat),skc=k.pop('skc',coat),**k)
    if arm in('rifle','needle','bolt'): d.setdefault('foot','gun'); d.setdefault('kit',1)
    if arm=='needle' or arm=='bolt': d.setdefault('sset','rif')
    return d
def uh(b,coat,trou,hat,arm='sword',**k):
    k.setdefault('skirt',(.74,.45,.30)); k.setdefault('boot',2 if k.get('jack') else 1); d=u(b,coat,trou,hat,arm,mount=1,**k)
    if arm=='mlance': d['mset']='lan'
    d.setdefault('shab','#24303f'); d.setdefault('lace','#c2a23f'); d.setdefault('horse','#4a2412'); return d
us=C_(U_,trou='#6b8aa8'); cs=C_(U_,wbelt='#3b2415',mud=.8,hair='#6b4a2a'); pk=C_(U_,hair='#8a6a3a',pipe='#8e2420'); fi=C_(U_,hair='#3a2a1c'); ah=C_(U_,hair='#6b4a2a')
CFG3.update(
 us_inf=u(us,'#1f2c4a','#6b8aa8','kepi',hatc='#1f2c4a',roll19=1,skirt=(.80,0,.05),kitc='#6b7a84'),
 us_cav=uh(us,'#1f2c4a','#6b8aa8','kepi',hatc='#1f2c4a',pipe='#c2a23f',skirt=(.84,.02,.10),stripe='#c2a23f',shab='#1f2c4a'),
 us_art=u(us,'#1f2c4a','#6b8aa8','kepi','staff',hatc='#1f2c4a',pipe='#a8281f',skirt=(.84,0,.05),stripe='#a8281f'),
 us_gen=uh(us,'#1b2540','#1b2540','wide0','sword',hatc='#15161a',dbl=1,strapg=1,gild=1,sash='#c2a23f',stripe='#c2a23f',shab='#1b2540',horse='#5b2f16'),
 cs_inf=u(cs,'#8a857a','#8f7a55','wide0',hatc='#6b5a44',roll19=1,skirt=(.82,0,.05),kitc='#8a7f68',mud=.9),
 cs_tex=u(cs,'#7a7468','#6b7a84','kepi',hatc='#7a7468',roll19=1,skirt=(.84,0,.05),kitc='#8a7f68',pipe='#5b7a99',cuff='#5b7a99',collar='#5b7a99'),
 cs_cav=uh(cs,'#8a857a','#6b7a84','wide',hatc='#7a7060',plume='#1a1716',pipe='#c2a23f',cuff='#c2a23f',collar='#c2a23f',shab='#5b4a34',horse='#3a1f12',skirt=(.82,.02,.10)),
 cs_art=u(cs,'#8a857a','#8a857a','kepi','staff',hatc='#8e2420',pipe='#8e2420',cuff='#8e2420',collar='#8e2420',skirt=(.84,0,.05)),
 cs_gen=uh(cs,'#8f8a80','#6b7a84','wide0','sword',hatc='#8a857a',dbl=1,gild=1,braid19='#c2a23f',cuff='#cfc2a0',collar='#cfc2a0',sash='#c2a23f',beardg=1,shab='#5b5a56',horse='#a8a69e',grey=1),
 pk_line=u(pk,'#1f2a4a','#3a3c42','pickel','needle',cuff='#8e2420',collar='#8e2420',pack='fr',boot=1,bootl=1,wbelt='#1a1614',strap2='#d8d4c8'),
 pk_gd=u(pk,'#1f2a4a','#d8d4c8','pickelp','needle',plume='#e0dccf',cuff='#8e2420',collar='#8e2420',litz='#d8d4c8',pack='fr',boot=1,bootl=1,wbelt='#d8d2c2',strap2='#d8d4c8'),
 pk_jag=u(pk,'#23402c','#3a3c42','shako66','needle',hatc='#121214',cuff='#8e2420',collar='#8e2420',pack='fr',boot=1,bootl=1,horsetail=1,plume='#121214',strap2='#8e2420'),
 pk_ula=uh(pk,'#1f2a4a','#3a3c42','czap','mlance',hatc='#121214',czc='#8e2420',plume='#e0dccf',plast='#8e2420',cuff='#8e2420',collar='#8e2420',epau='#c2a23f',shab='#1f2a4a',lace='#8e2420',horse='#4a2412',penn=('#d8d4c8','#17171a')),
 pk_art=u(pk,'#1f2a4a','#3a3c42','pickel','staff',cuff='#121214',collar='#121214',boot=1,bootl=1,strap2='#8e2420'),
 pk_gen=uh(pk,'#1f2a4a','#3a3c42','pickelp','sword',plume='#e0dccf',dbl=1,cuff='#8e2420',collar='#8e2420',gild=1,epau='#c2a23f',stripe='#a8281f',shab='#1f2a4a',horse='#17110e'),
 fi_line=u(fi,'#24304f','#9a2a22','kepi','needle',hatc='#9a2a22',hatb='#24304f',cuff='#24304f',collar='#c2a23f',pack='fr',gaits='#d8d2c2',epau='#8e2420',pipe='#c2a23f'),
 fi_zou=u(fi,'#24304f','#9a2a22','fez','needle',hatc='#9a2a22',wrap=1,hatw='#d8d2c2',skirt=None,puff=(.42,.075),hose='#d8d2c2',zou=1,braid19='#a8281f',gaits='#d8d2c2',sash19='#5b84ac',pack='fr',hair='#241812',tone=3),
 fi_gd=u(fi,'#24304f','#3a4a6a','bear','needle',plume='#a8281f',cuff='#a8281f',collar='#24304f',litz='#d8d4c8',pack='fr',gaits='#d8d2c2',epau='#a8281f',wbelt='#d8d2c2',stache=1),
 fi_cuir=uh(fi,'#24304f','#9a2a22','helm','sword',cuir=1,plume='#a8281f',helmc='#9a9b9d',cuff='#a8281f',collar='#a8281f',epau='#a8281f',jack=1,boot=2,shab='#24304f',lace='#d8d4c8',horse='#241712'),
 fi_art=u(fi,'#1f2a44','#1f2a44','kepi','staff',hatc='#1f2a44',stripe='#a8281f',cuff='#1f2a44',collar='#1f2a44',pipe='#a8281f',epau='#a8281f',gaits='#17171a'),
 fi_gen=uh(fi,'#1f2a44','#9a2a22','kepi','sword',hatc='#9a2a22',hatg=1,gild=1,dbl=1,epau='#c2a23f',braid19='#c2a23f',stripe='#17171a',sash='#c2a23f',shab='#1f2a44',horse='#5b2f16'),
 ah_line=u(ah,'#ddd8ca','#6b8aa8','shako66',hatc='#17171a',cuff='#b0402a',collar='#b0402a',pack='fr',wbelt='#e4dfd2',belts='#e4dfd2',nb=1,pipe='#b0402a',hair='#5b3f26'),
 ah_jag=u(ah,'#8a9490','#8a9490','jagh',hatc='#17171a',cuff='#3f6b34',collar='#3f6b34',plume='#1c2a20',pack='fr',pipe='#3f6b34',wbelt='#17171a'),
 ah_ula=uh(ah,'#2c4a3a','#2c4a3a','czap','mlance',hatc='#17171a',czc='#8e2420',plume='#17171a',plast='#8e2420',cuff='#8e2420',collar='#8e2420',shab='#8e2420',lace='#c2a23f',horse='#5b2f16',penn=('#17171a','#c2a23f'),stripe='#8e2420'),
 ah_art=u(ah,'#6b4a34','#6b8aa8','shako66','staff',hatc='#17171a',cuff='#8e2420',collar='#8e2420',pipe='#8e2420'),
 ah_gen=uh(ah,'#ddd8ca','#9a2a22','bicorne19','sword',plume='#3f7a4a',dbl=1,gild=1,cuff='#a8281f',collar='#a8281f',stripe='#c2a23f',sash='#c2a23f',shab='#9a2a22',horse='#8a8a86',grey=1))
# ---- 1879–1900 ----
bx=C_(U_,hair='#6b4a2a',pipe='#d8d4c8',button='#c2a23f'); qg=C_(U_,hair='#15100d',tone=2); jp=C_(U_,hair='#120e0c',tone=2,pipe='#8e2420')
ZU=D(type='az',coat='#6b4a34',trou='#6b4a34',cuff='#6b4a34',pipe='#6b4a34',collar='#6b4a34',skc='#6b4a34',strap='coat',turn='coat',mud=.2,neck='skin',hair='#0b0807',sk='#8a5a40',nocol=1,bare=1,zulu=1,hat='zuluh',arm='iklwa',foot='swd',sset='swd',shield='zulu',tufts=1,fursk=1)
CFG3.update(
 bx_inf=u(bx,'#a8281f','#1f2438','pith','bolt',cuff='#4a7a4a',collar='#4a7a4a',wbelt='#e4dfd2',belts='#e4dfd2',nb=2,pouches='#e4dfd2',gaits='#17130f',stripe='#a8281f',hatc='#d8ceb0',skirt=(.80,0,.05)),
 bx_high=u(bx,'#a8281f','#c2a68a','pith','bolt',cuff='#c2a23f',collar='#c2a23f',wbelt='#e4dfd2',belts='#e4dfd2',nb=2,pouches='#e4dfd2',kilt=1,hatc='#d8ceb0',skirt=None),
 bx_lan=uh(bx,'#1f2a4a','#1f2438','pith','mlance',hatc='#d8ceb0',plast='#d8d4c8',cuff='#d8d4c8',collar='#d8d4c8',stripe='#d8d4c8',shab='#5b3a20',horse='#5b2f16',penn=('#a8281f','#e0dccf'),skirt=(.82,.02,.10)),
 bx_art=u(bx,'#1f2a4a','#1f2438','pith','staff',hatc='#d8ceb0',cuff='#a8281f',collar='#a8281f',stripe='#a8281f',gaits='#17130f',skirt=(.80,0,.05)),
 bx_gen=uh(bx,'#2a3350','#c9bd9a','pith','sword',hatc='#d8ceb0',braid19='#17171a',gild=1,cuff='#2a3350',collar='#2a3350',jack=1,boot=2,shab='#5b3a20',horse='#4a2412'),
 zu_ud=C_(ZU,shc=('#1c1816','#d8d0ba'),shp='zblack'),
 zu_vet=C_(ZU,shc=('#ddd6c4','#6b3a1e'),shp='zwhite',vet=1),
 zu_gen=C_(ZU,shc=('#ddd6c4','#ddd6c4'),shp='zwhite',vet=1,cape='#b8802e',capel=1,mount=1,mset='cav' if 0 else None,arm='iklwa',foot=0,shab='#6b4a2a',lace='#6b4a2a',horse='#3a1f12',noroll=1),
 qg_inf=u(qg,'#24406b','#3a4a5a','qingt','bolt',hatc='#17171a',cuff='#8e2420',collar='#24406b',edge='#8e2420',disc='#ddd6c4',boot=1,bootl=1,wbelt='#3b2415',skirt=(.74,0,.05),queue=1),
 qg_dao=u(qg,'#24406b','#3a4a5a','qingt','dao',hatc='#8e2420',edge='#8e2420',disc='#ddd6c4',foot='swd',sset='swd',shield='ratt',shc=('#c2952a','#1c1a19'),shp='tiger',queue=1,skirt=(.74,0,.05),boot=1),
 qg_cav=uh(qg,'#24406b','#3a4a5a','qingh','mlance',penn=('#8e2420','#c2952a'),hatc='#d8ceb0',plume='#a8281f',edge='#8e2420',disc='#ddd6c4',queue=1,shab='#8e2420',horse='#7a4a26',boot=1),
 qg_art=u(qg,'#24406b','#3a4a5a','qingh','staff',hatc='#d8ceb0',plume='#a8281f',edge='#8e2420',disc='#ddd6c4',queue=1,skirt=(.74,0,.05),boot=1),
 qg_gen=uh(qg,'#1f2a44','#24406b','qingw','scim',hatc='#17171a',furc='#17120f',plume='#a8281f',edge='#1f2a44',yellow=1,rank=1,gild=1,queue=1,shab='#24406b',horse='#c9c2ae',grey=1,skirt=(.50,.45,.30)),
 jp_inf=u(jp,'#1f2438','#ddd8ca','jcap','bolt',hatc='#1f2438',hatb='#c2a23f',cuff='#1f2438',collar='#a8281f',pack='fr',gaits='#e0dccf',pouches='#2a1c14',wbelt='#2a1c14',skirt=(.82,0,.05)),
 jp_gd=u(jp,'#1f2438','#ddd8ca','jcap','bolt',hatc='#1f2438',hatb='#a8281f',cuff='#a8281f',collar='#a8281f',pack='fr',gaits='#e0dccf',pouches='#2a1c14',wbelt='#2a1c14',skirt=(.82,0,.05),strap2='#a8281f'),
 jp_cav=uh(jp,'#1f2438','#a8281f','jcap','sword',hatc='#1f2438',hatb='#a8281f',braid19='#c2a23f',cuff='#1f2438',collar='#3f6b34',shab='#1f2438',lace='#3f6b34',horse='#5b2f16',skirt=(.84,.02,.10)),
 jp_art=u(jp,'#1f2438','#1f2438','jcap','staff',hatc='#1f2438',hatb='#c2a23f',cuff='#1f2438',collar='#c2a23f',stripe='#a8281f',gaits='#e0dccf',skirt=(.82,0,.05)),
 jp_gen=uh(jp,'#1b2036','#1b2036','kepi','sword',hatc='#1b2036',hatg=1,braid19='#17171a',gild=1,cuff='#1b2036',collar='#1b2036',stripe='#a8281f',jack=1,boot=2,shab='#1b2036',horse='#17110e'))
for k_,c_ in CFG3.items():
    if c_.get('lapel',0) is None: c_['lapel']=c_['coat']
HATD={'albert':(.17,.12),'fcap':(.08,.12),'spang':(.18,.11),'spangc':(.18,.12),'spec':(.18,.11),'great':(.13,.13),'kettle':(.14,.16),'basc':(.20,.13),'bascop':(.20,.13),'turban':(.13,.15),'turbhelm':(.22,.13),'mam':(.26,.13),'mong':(.19,.13),'ming':(.19,.14),'tang':(.17,.14),'song':(.18,.14),'furcap':(.17,.14),'bork':(.26,.12),'kepi':(.09,.11),'jcap':(.09,.12),'pickel':(.20,.12),'pickelp':(.24,.14),'fez':(.12,.12),'shako66':(.14,.11),'jagh':(.13,.14),'czap':(.18,.13),'pith':(.16,.15),'zuluh':(.16,.12),'qingt':(.11,.13),'qingh':(.14,.15),'qingw':(.12,.14),'hood':(.14,.13),'coif':(.12,.12),'bare':(.10,.10),'wolf':(.15,.14),'fut':(.15,.11),'bicorne19':(.14,.16),'helm':(.17,.12),'sallet':(.13,.12),'strad':(.18,.12),'sennet':(.07,.15),'cuach':(.11,.10),'stove':(.16,.11),'hardee':(.13,.15),'fmitre':(.18,.11),'raupe':(.17,.12),'pkuras':(.20,.13),'shako_fr':(.20,.12),'kolpak':(.17,.12)}
def tiger_(put,m_,c1,c2,X,Y,r,a_,hx,ed,S1,fbm,ratt):
    """盾面虎头：额上「王」字，粗眉圆睛，两颊斑纹收向盾心，阔口獠牙；颜料旧了会掉色"""
    P=lambda q,d,e=.010,h=.4:put(m_,hx(q) if isinstance(q,str) else q,ed(d,e),rough=.85,h=h); A=np.abs(X); aa=np.abs(a_); ell=lambda x0,y0,a,b,Z=A:(np.hypot((Z-x0)/a,(Y-y0)/b)-1)*min(a,b)
    n1=fbm(X*4+1,Y*4+7,4,s=83)-.5; n2=fbm(X*9+3,Y*9,3,s=29)-.5; wb=.018*np.sin(Y*9+1)+.05*n2
    put(m_,c1*S1((1+.10*np.sin(r*150) if ratt else 1)*(1+.45*n1)),1.,rough=.88)
    P('#c9b78e',ell(0,.45,.60,.33)+.04*n2,.03); P('#c9b78e',ell(.30,-.40,.21,.11)+.03*n2,.03)          # 口鼻与眉上的浅毛
    for t0,L,w in((.36,.66,.050),(.62,.60,.060),(.90,.64,.055),(1.18,.60,.065),(1.46,.66,.055),(1.74,.62,.065),(2.02,.68,.055),(2.30,.74,.050)): q=np.clip((r-L)/(.95-L),0,1); P(c2,np.where(r>L,np.abs(aa-t0-.10*np.sin((r-L)*7)-.4*n2*.2)*r-w*q,9),.012)
    for y0,b in((-.76,.13),(-.655,.10),(-.55,.15)): P(c2,np.maximum(np.abs(Y-y0+.10*A*A)-.024,A-b),.010)
    P(c2,np.maximum(A-.024,np.abs(Y+.655)-.115),.010)                                                       # 王
    br=-.375-.32*(A-.10)+.42*(A-.10)**2; P(c2,np.where((A>.09)&(A<.62),np.abs(Y-br)-.052*np.clip((.64-A)/.30,0,1)**.7,9),.012)
    P(c2,ell(.33,-.20,.180,.145)+.02*n2,.012); P('#d3c8a6',ell(.33,-.20,.140,.110)); P('#5b6b34',ell(.32,-.20,.088,.088)); P('#120f0d',ell(.32,-.20,.046,.060)); P('#ded6c0',ell(.345,-.225,.014,.014),.006)
    P(c2,np.where((Y>-.30)&(Y<.10),np.abs(A-.075-.22*np.clip(Y+.05,0,1))-.014,9),.010); P('#6b3222',ell(0,.02,.225,.155)); P(c2,np.abs(ell(0,.02,.235,.165))-.014,.008); P(c2,ell(.10,.075,.045,.030))
    P(c2,np.maximum(A-.014,np.abs(Y-.24)-.07),.008); lip=.29+.10*np.cos(A*6.4)*(A<.5)-.02; M=np.maximum(ell(0,.47,.50,.215),lip-Y); P(c2,M-.028,.010); P('#7d231b',M,.010); P('#a8483a',np.maximum(M+.03,ell(0,.62,.24,.10)),.02)
    tp=np.maximum(np.maximum(M,Y-lip-.050-.012*np.abs(((A*13)%1)-.5)*2),.010-np.abs(((A*13)%1)-.5)*.077); P('#d8cfb4',tp,.007)
    for x0,yy_,sg,l,w in((.27,.325,1,.20,.052),(.20,.665,-1,.13,.040)): q=(Y-yy_)*sg/l; P('#e0d8c2',np.where((q>-.05)&(q<1),np.abs(A-x0+.03*q)-w*np.clip(1-q,0,1)**.8,9),.008); 
    for x0,y0 in((.40,.26),(.48,.33),(.43,.38)): P(c2,ell(x0,y0,.013,.013),.006)
    wear=ed(fbm(X*5+9,Y*5+2,5,s=11)-.36-.25*np.maximum(r-.75,0),.05); put(m_,(c1*.55+hx('#8a6a42')*.45),wear*.75,rough=.92,h=-.6); P('#241a14',.945-r,.012,1.)
WPR={'spear':('shaft',[(-.95,.020),(1.0,.020),(1.50,.004)]),'pspear':('shaft',[(-1.0,.022),(1.8,.022),(2.35,.004)]),'dane':('shaft',[(-.42,.022),(.80,.022),(.92,.10),(1.02,.02)]),'bill':('shaft',[(-.62,.022),(1.0,.022),(1.2,.07),(1.5,.01)]),'poleaxe':('shaft',[(-.50,.022),(.9,.022),(1.0,.09),(1.3,.01)]),'gaxe':('shaft',[(-.50,.022),(.85,.022),(.97,.11),(1.1,.01)]),'modao':('ahead',[(-.46,.02),(.60,.022),(1.4,.025),(1.65,.004)]),'haxe':('shaft',[(-.12,.02),(.40,.02),(.50,.08),(.56,.02)]),'msw':('blade',[(0,.024),(.86,.006)]),'scim':('blade',[(0,.024),(.85,.006)]),'dao':('blade',[(0,.024),(.80,.02)]),'lbow':('bowst',[(-.92,.012),(0,.024),(.92,.012)]),'rbow':('bowst',[(-.58,.012),(0,.024),(.58,.012)]),'iklwa':('phead',[(-.36,.014),(.45,.014),(.62,.035),(.94,.004)]),'mlance':('shaft',[(-1.0,.018),(1.6,.018),(1.95,.003)]),'ddao':('blade',[(-.34,.018),(.22,.018),(.24,.036),(.27,.02),(.80,.038),(.92,.03),(1.0,.004)]),'zwei':('blade',[(-.32,.018),(.24,.018),(.25,.10),(.30,.02),(1.2,.018),(1.32,.004)]),'halb':('shaft',[(-.62,.022),(1.0,.022),(1.10,.09),(1.4,.01)]),'hgun':('barrel',[(-.5,.02),(.3,.024),(.79,.03)])}
# ================= 上色 =================
def lim(g,s,a,b): A=RJ[BI[a+s]]; B=RJ[BI[b+s]]; d=B-A; L=np.linalg.norm(d); return (g['P']-A)@(d/L),L
def fab(g,m,kind,col,u_,v_,c,k=1.):
    """一块衣料：mail 锁甲 / lam 札甲 / gamb 绗缝 / brig 布面甲 / fur 皮毛 / plate 板甲 / cloth"""
    put,ed,hx,H=g['put'],g['ed'],g['hx'],g['H']; fine,mid,big,xx,yy,x,y,z=g['fine'],g['mid'],g['big'],g['xx'],g['yy'],g['x'],g['y'],g['z']; S1=lambda a:a[...,None]; steel=np.array([.60,.61,.63]); scr=S1(1+.06*fine+.12*big+.10*mid)
    if kind=='cloth': put(m,g['cloth'](col),1.,rough=.93,metal=0); return
    if kind=='mail': q=.5+.5*np.sin(u_*620+np.sin(v_*620)*1.2)*np.sin(v_*620); put(m,np.array([.29,.295,.305])*S1(.42+.95*q)*scr,1.,rough=.42,metal=0); g['H'][:]=H+m*q*1.6; return
    if kind=='plate': put(m,steel*scr,1.,rough=.30,metal=1.); return
    if kind=='lam':
        lc=hx(c.get('lamc','#7f8082')); r_=v_/.036; f=r_%1; w=((u_/.020)+.5*(np.floor(r_)%2)); q=np.abs(w%1-.5); br=lc.mean()>.12; put(m,lc*scr*S1(.62+.55*f),1.,rough=.38,metal=1. if br or 1 else 0); put(m,lc*.22,ed(.5-q-.05,.05)*.85,h=-1.6); put(m,lc*.18,ed(f-.09,.05),h=-2.4); g['H'][:]=H+m*f*2.4
        la=hx(c.get('lacec','#8a2a20' if lc.mean()<.3 else '#5b2a1c')); put(m,la,ed(np.maximum(np.abs(q-.0)*.020-.0028,np.abs(f-.42)*.036-.0055),.0012),rough=.9,metal=0,h=1.); return
    if kind=='gamb': q=np.abs((u_/.034)%1-.5); put(m,g['cloth'](col),1.,rough=.96,metal=0); put(m,hx(col)*.45,ed(.5-q-.045,.05)*.75,h=-2.6); g['H'][:]=H+m*np.clip((.5-q)*4,0,1)*1.8; return
    if kind=='brig': put(m,g['cloth'](col),1.,rough=.9,metal=0); d=np.hypot(((u_/.036+.5*(np.floor(v_/.032)%2))%1-.5)*.036,((v_/.032)%1-.5)*.032); put(m,hx('#c2a23f'),ed(d-.0046,.0014),rough=.35,metal=1.,h=2.2); return
    if kind=='fur': f=g['fbm'](xx*500,yy*70,3,s=91)-.5; put(m,hx(col)*S1(1+1.5*f+.5*mid),1.,rough=.97,metal=0); g['H'][:]=H+m*f*7; return
def heraldry(g,m,X,Y,c,kind,sc=1.):
    """X 横 Y 竖(向下)，米"""
    put,ed,hx=g['put'],g['ed'],g['hx']; gold=hx('#c2a23f'); fl=lambda X,Y:np.minimum(np.hypot(X*1.7,Y)-.16,np.maximum(np.abs(Y-.08)-.05,np.abs(X)-.24)); s=.10*sc
    def lys(): q=np.floor(X/s); a=(X/s)%1-.5; b=(Y/s/1.15+q%2*.5)%1-.5; return ed(fl(a,b),.06)
    def lion(): b=np.abs(((Y+.02)/(.11*sc))%1-.5)*.11*sc; a=np.abs(X)%(.16*sc)-.08*sc; return ed(np.maximum(b-.014*sc-.007*sc*np.sin(a*110/sc),np.abs(a)-.055*sc),.003)
    if kind in('chev','bend'):
        cg=g['cloth'](c.get('chg','#c2a23f')); X2=(X+.17*sc)%(.34*sc)-.17*sc; Y2=(Y+.20*sc)%(.40*sc)-.20*sc
        put(m,cg,ed(np.abs(Y2-.9*np.abs(X2)+.05*sc)-.030*sc,.003) if kind=='chev' else ed(np.abs((X2-Y2*.85)*.76)-.026*sc,.003),rough=.9,metal=0); return
    if kind=='fleur': put(m,gold,lys(),rough=.5,metal=.5)
    if kind=='lion': put(m,gold,lion(),rough=.5,metal=.5)
    if kind=='quart':
        q=((X>0)!=(Y>0)); bl=m&q; put(bl,g['cloth']('#24407c'),1.,rough=.9,metal=0); put(bl,gold,lys(),rough=.5,metal=.5); put(m&~q,gold,lion(),rough=.5,metal=.5)
def cloth2_(g,c,ph):
    mk,put,ed,cloth,hx,ss=g['mk'],g['put'],g['ed'],g['cloth'],g['hx'],g['ss']; x,y,z,P,N,H=g['x'],g['y'],g['z'],g['P'],g['N'],g['H']; fine,mid,big,ax,fr=g['fine'],g['mid'],g['big'],g['ax'],g['fr']; dots,seg=g['dots'],g['seg']; S1=lambda a:a[...,None]
    T=mk('torso'); lg=mk('legL','legR'); ty=c['type']; steel=np.array([.60,.61,.63]); uT=np.arctan2(x,z+.01)*.15; gold=hx('#c2a23f')
    if ty=='med' and ph==1:
        bd=c.get('body','cloth'); ar=c.get('arms','gamb' if bd=='gamb' and 0 else 'mail' if bd=='mail' else 'cloth'); 
        if bd=='gamb': ar=c.get('arms','cloth')
        fab(g,T,bd,c['coat'],uT,1.45-y,c)
        for s in 'LR':
            a=mk('arm'+s); up,Lu=lim(g,s,'uarm','farm'); lo,Ll=lim(g,s,'farm','hand'); q=RJ[BI['uarm'+s]]; an=np.arctan2(z-q[2],(x-q[0])*(1 if s=='L' else -1)*.7+(y-q[1])*.7); v=np.where(up<Lu,up,Lu+lo)
            if ar=='bare': sk=hx(skinhex2(c.get('sk','#b98668'))); put(a,sk*S1(1+.05*fine+.10*mid),1.,rough=.55); put(a,hx('#4a2f1c'),ed(np.abs(lo-.17)-.055,.003),rough=.7,h=1.5); continue
            fab(g,a,ar,c.get('armc',c['coat']),an*.05,v,c)
            if bd in('cloth','brig') and ar in('mail','plate'): put(a,cloth(c['coat']),ed(up-.030-.012*np.cos(an),.003),rough=.93,metal=0,h=1.); (heraldry(g,a&(up<.030),x,1.20-y,c,c['herald'],.9) if c.get('herald') else 0)
            if ar=='plate': put(a&(up<Lu-.05),steel*.35,ed(np.abs((up*13)%1-.5)-.035,.04)*(up>.04),h=-1.5); put(a,steel*.35,ed(np.abs(lo-.055)-.003,.002)+ed(np.abs(lo-Ll+.09)-.003,.002),h=-1.2)
            if ar in('mail','lam') and bd in('mail',): put(a,cloth(c.get('cloth_sk',c['coat'])),ed(-(lo-.10),.003),rough=.93,metal=0,h=-1.)
            if c.get('trim') and ar=='cloth': put(a,hx(c['trim'])*(1+.2*np.sin(an*60))[...,None],ed(np.abs(lo-(Ll-.030))-.014,.002),rough=.8,h=.8)
            if ar=='cloth': put(a,cloth(c.get('armc',c['coat']))*.55,ed(np.abs(lo-(Ll-.005))-.004,.002),h=-.6)
        if bd in('cloth','gamb') and c.get('trim'): put(T,hx(c['trim'])*(1+.2*np.sin(x*900))[...,None],np.clip(ed(np.abs(np.hypot(x,(y-1.415))-.088)-.010,.002)*fr*(y<1.42)+(ed(ax-.012,.002)*fr*(y>1.24)*(y<1.36)),0,1),rough=.8,h=.8)
        if c.get('lapelx'): d=seg(x,y,(.085,1.40),(-.13,1.10)); put(T&fr,hx(c['trim']),ed(d-.010,.002),rough=.8,h=1.)   # 蒙古袍右衽
        if bd=='cloth' and c.get('boot') and not c.get('cross') and not c.get('herald') and not c.get('lapelx') and ar=='cloth': d=seg(x,y,(-.07,1.41),(.10,1.12)); put(T&fr,cloth(c.get('trim') or c['coat'])*.8,ed(d-.008,.002),h=.8)
        if c.get('cross'): m_=np.minimum(np.maximum(ax-.022,np.abs(y-1.18)-.115),np.maximum(ax-.095,np.abs(y-1.225)-.022)); put(T,cloth(c['cross']),ed(m_,.002)*(np.abs(N[...,2])>.35),rough=.9,metal=0,h=.5)
        if c.get('herald'): heraldry(g,T,x,1.20-y,c,c['herald'],.9)
        if c.get('platem'): m_=T&fr&(ax<.095)&(y>1.06)&(y<1.30); put(m_,steel*(1+.1*mid)[...,None],1.,rough=.3,metal=1.,h=1.5); put(m_,steel*.3,ed(np.abs(((y-1.06)/.048)%1-.5)-.44,.05)*0+ed(np.minimum(ax,np.abs(((y-1.06)/.06)%1-.0)*.06)-.0025,.0015),h=-1.5)
        if c.get('spt'): m_=np.minimum(np.abs(ax-.062)-.0,9); put(T&fr,cloth('#17130f'),ed(np.abs(ax-.0)-.010,.002)*(y<1.36),h=.8)
        put(T,hx(c['belt'])*S1(1+.2*mid),ed(np.abs(y-1.010)-.0145,.002),rough=.6,metal=0,h=1.8); put(T&fr,gold if c.get('gild') else steel*.8,ed(np.abs(np.hypot(x-.02,y-1.010)-.013)-.003,.0012),rough=.35,metal=1.,h=1.2)
        if c.get('quiver'): d=np.where(fr,seg(x,y,(.10,1.40),(-.16,1.02)),seg(x,y,(.09,1.41),(-.16,1.02))); put(T,hx('#4a2f1c')*S1(1+.2*mid),ed(d-.0125,.0015),rough=.65,metal=0,h=2.2)
    if ty=='med' and ph==2:
        L=c.get('legs','cloth')
        if L in('mail','plate'): fab(g,lg,L,c['trou'],np.arctan2(x-np.sign(x)*.095,z)*.07,1.-y,c)
        if L=='plate': put(lg,steel*.35,ed(np.abs(np.abs(y-.50)-.055)-.003,.002)+ed(np.abs(y-.075)-.003,.002),h=-1.3)
        if c.get('wrapc') and not c.get('boot'):
            a_=np.arctan2(x-np.sign(x)*.10,z)/(2*np.pi); w=(y*17+a_)%1; m_=lg&(y<.47); put(m_,cloth(c['wrapc']),1.,rough=.95); put(m_,hx(c['wrapc'])*.45,ed(w-.10,.06),h=-1.8); put(lg,hx('#4a2f1c'),ed(np.abs(y-.468)-.010,.002),h=1.)
        if c.get('sandal'): sh=mk('shoeL','shoeR'); put(sh,hx('#6b4a2c')*S1(1+.3*mid),1.,rough=.7)
        elif not c.get('boot'): put(mk('shoeL','shoeR'),hx('#4a2f1c')*S1(1+.4*mid),1.,rough=.7)
        if not c.get('mount') and c.get('skirt'): # 大腿根与下摆同料，迈步顶出来也看不出
            m_=lg&(y>c['skirt'][0]+.05); sb=c.get('skb','cloth'); fab(g,m_,sb,c['skc'],np.arctan2(x,z+.01)*.18,1.-y,c)
    if c.get('mount') and c.get('skirt') and ph==2 and ty in('med','c19'): # 骑手抬腿时大腿外侧顶出衣摆：同料
        sx=np.where(x>0,1,-1); m_=lg&(y>max(.70,c['skirt'][0]-.03))&(N[...,0]*sx-.45*np.clip(N[...,2],0,1)>.30); fab(g,m_,c.get('skb','cloth'),c['skc'],np.arctan2(x,z+.01)*.18,1.-y,c)
    if ty=='c19' and ph==1:
        co=cloth(c['coat']); put(T|mk('armL','armR'),co,1.,rough=.93); edge=c.get('pipe'); bt=hx(c.get('button','#b08a3a')); inn=T&fr&(y<1.385)
        if c.get('zou'): # 短外套敞开，露出背心
            op=.030+.075*ss(1.30,1.06,y); put(inn,cloth(c['coat'])*.8,ed(ax-op,.002),h=-1.2); put(inn,cloth('#24304f'),ed(ax-op+.0,.002)); put(inn,hx(c['braid19']),ed(np.abs(ax-op-.004)-.004,.0015)+ed(np.abs(np.hypot(ax-op-.045,y-1.17)-.022)-.0035,.0015)*(ax>op)+ed(np.abs(ax-.0)-.004,.0015)*(y>1.04),rough=.8,h=1.4)
        elif c.get('plast'):
            W=.052+.045*ss(1.02,1.32,y); put(inn,cloth(c['plast']),ed(ax-W,.002),h=1.); d=dots(x,y,[(s*(.040+.040*(b-1.02)/.3),b) for b in np.linspace(1.04,1.34,7) for s in(-1,1)],.0085); put(inn,bt,ed(d-1,.15),rough=.35,metal=1,h=2.2)
        else:
            put(inn,hx('#0a0a0c'),ed(np.abs(ax-.006)-.0011,.001)*.55,h=-.8)
            if edge and c['coat']!=edge: put(inn,hx(edge),ed(np.abs(x-.012)-.0017,.0012),h=.4)
            w=.052 if c.get('dbl') else 0; pts=[(s*(w+.022*(b-1.02)/.33*(1 if w else 0)),b) for b in np.linspace(1.035,1.36,9 if not w else 8) for s in((-1,1) if w else (1,))]; d=dots(x,y,pts,.0085); put(inn,bt,ed(d-1,.15),rough=.35,metal=1,h=2.2)
        if c.get('braid19') and not c.get('zou'): sp_=.027 if c.get('hus') else .040 if c.get('bplate') else .050; bw=(.050 if not c.get('hus') else .058)+.040*ss(1.0,1.32,y); k=(y-1.0)/sp_; dy=(k-np.round(k))*sp_; put(inn,hx(c['braid19'])*(1+.3*np.sin(x*700))[...,None],ed(np.maximum(np.abs(dy)-.0045,ax-bw),.0014),rough=.7,h=1.5)
        if c.get('hus') and c.get('braid19'): d=dots(x,y,[(q*(.050+.036*float(ss(1.0,1.32,b))),b) for b in np.arange(1.0,1.37,.027) for q in(-1,0,1)],.0068); put(inn,bt if c['braid19']!='#d8d4c8' else hx('#c9c7bf'),ed(d-1,.2),rough=.35,metal=1,h=2.)
        for s in 'LR':
            a=mk('arm'+s); lo,Ll=lim(g,s,'farm','hand'); q=RJ[BI['uarm'+s]]; pt=.030*np.clip(1-np.abs((x*(1 if s=='L' else -1)-abs(RJ[BI['farm'+s]][0]))*0+N[...,2]-.8),0,1); cu=ed(-(lo-(Ll-.075-pt)),.0015); put(a,cloth(c['cuff']),cu,h=1.); put(a,hx(edge if edge else c['cuff']),ed(np.abs(lo-(Ll-.075-pt))-.0022,.0012))
            if c.get('gild') or c.get('hatg'): 
                for i in range(3): put(a,gold,ed(np.abs(lo-(Ll-.090-i*.018-pt*1.6))-.0036,.0012),rough=.4,metal=.8,h=.8)
            top=N[...,1]>.35; dd=np.abs(z-q[2]); sm=mk('torso','arm'+s)&top&(ax>.075)&(ax<.215)&(np.sign(x)==(1 if s=='L' else -1))
            if c.get('strap2') or c.get('strapg') or c.get('gild'): put(sm,gold if c.get('strapg') or c.get('gild') else cloth(c['strap2']),ed(dd-.021,.0015),rough=.8,h=1.6); put(sm,hx(edge or '#111111')*.8,ed(np.abs(dd-.020)-.002,.001),h=.4)
            if c.get('epau'): e=hx(c['epau']); r=np.hypot(x-q[0]*1.02,z-q[2]); mt=c['epau']=='#c2a23f'; put(mk('torso','arm'+s)&(y>q[1]-.03),e*S1(1+.35*np.sin(np.arctan2(z-q[2],x-q[0])*60)),ed(r-.064,.003)*(ax>.15),rough=.4 if mt else .8,metal=.9 if mt else 0,h=2); put(sm,e,ed(dd-.021,.0015),rough=.7,h=1.4)
        if c.get('edge'): put(T,cloth(c['edge']),np.clip(ed(np.abs(ax-.0)-.012,.002)*fr+ed(np.abs(np.hypot(x,y-1.42)-.085)-.010,.002),0,1),rough=.9,h=.8)   # 清军号衣镶边
        if c.get('disc'): 
            r=np.hypot(x,y-1.19); mm=T&(np.abs(N[...,2])>.3); put(mm,cloth(c['disc']),ed(r-.072,.002),rough=.9,h=.6); put(mm,cloth(c.get('edge','#8e2420')),ed(np.abs(r-.072)-.006,.0015)); gl=np.minimum.reduce([np.maximum(np.abs(y-1.222)-.0045,ax-.036),np.maximum(ax-.0045,np.abs(y-1.190)-.044),np.maximum(np.abs(y-1.190)-.004,ax-.028),np.maximum(np.abs(np.abs(x)-.020-.35*(1.18-y))-.004,np.abs(y-1.158)-.018)]); put(mm,hx('#141112'),ed(gl,.0014))
        if c.get('yellow'): put(T,cloth('#c2952a'),1.,rough=.85); put(T,hx('#1f2a44'),ed(np.abs(ax)-.006,.002)*fr); 
        if c.get('rank'): b_=np.maximum(ax-.085,np.abs(y-1.18)-.085); put(T&(np.abs(N[...,2])>.3),hx('#24303f'),ed(b_,.002),h=.6); put(T&(np.abs(N[...,2])>.3),gold,np.clip(ed(np.abs(b_)-.005,.0015)+ed(np.hypot(x,y-1.18)-.030-.008*np.sin(np.arctan2(x,y-1.18)*7),.002),0,1),rough=.45,metal=.7)
        if c.get('sash19'): put(T,cloth(c['sash19'])*S1(1+.25*np.sin(y*600)),ed(np.abs(y-1.035)-.042,.003),rough=.9,h=2.)
        else:
            if c.get('wbelt'): put(mk('torso','cuirass'),hx(c['wbelt'])*S1(1+.15*mid),ed(np.abs(y-1.012)-.0165,.0015),rough=.5,metal=0,h=2.2); put(mk('torso','cuirass')&fr,hx('#b08a3a') if c['wbelt']!='#d8d2c2' or 1 else gold,ed(np.maximum(ax-.024,np.abs(y-1.012)-.019),.0015),rough=.35,metal=1.,h=1.4)
        if c.get('kit') and not c.get('p71'): d=np.where(fr,seg(x,y,(.10,1.40),(-.16,1.02)),seg(x,y,(.09,1.41),(-.16,1.02))); put(T,hx(c.get('kitc','#d3cdbd') if not c.get('belts') else '#e4dfd2'),ed(d-.0105,.0015)*(1 if not c.get('belts') else 0),rough=.8,h=1.8); 
        if c.get('pack'): put(T&fr,hx(c['wbelt'])*S1(1+.12*mid),ed(np.abs(ax-.112+.02*(1.36-y))-.0145,.0015)*(y>1.02),rough=.6,h=1.8)
    if ty=='c19' and ph==2:
        if not c.get('mount') and c.get('skirt') and not c.get('kilt'): put(lg&(y>c['skirt'][0]+.035),cloth(c['skc']),1.,rough=.93)
        if c.get('gaits'): put(lg&(y<.23),cloth(c['gaits']),1.,rough=.85); put(lg,hx('#0c0b0b'),ed(np.abs(y-.232)-.004,.002),h=1.); put(mk('shoeL','shoeR'),cloth(c['gaits']),ed(-(y-.060),.004)*(z<.08))
        if c.get('bootl'): put(lg&(y<.34),hx('#14100e')*S1(1+.5*mid),1.,rough=.5)
        if c.get('puff'): lo_=c['puff'][0]; put(lg&(y<=lo_)&(y>.23),cloth(c['hose']),1.,rough=.9); put(lg,hx('#141112'),ed(np.abs(y-lo_)-.007,.002),h=1.2)
def skinhex2(c):
    import eracfg; return eracfg.skinhex(c)
def gear2_(g,c):
    mk,put,ed,cloth,hx,ss=g['mk'],g['put'],g['ed'],g['cloth'],g['hx'],g['ss']; x,y,z,P,N,H=g['x'],g['y'],g['z'],g['P'],g['N'],g['H']; fine,mid,big,ax,fr=g['fine'],g['mid'],g['big'],g['ax'],g['fr']; fbm,xx,yy,dots,seg,parts=g['fbm'],g['xx'],g['yy'],g['dots'],g['seg'],g['parts']; S1=lambda a:a[...,None]; ty=c['type']
    steel=np.array([.60,.61,.63]); scr=S1(1+.06*fine+.12*big+.10*mid); bright=np.array([.62,.63,.65]); gold=hx('#b08a3a'); k=c['hat']; hy=y-HC[1]; hz=z-HC[2]; fz=hz>0; ah=np.arctan2(x,hz)
    def uv(n):
        p=[q for q in parts if q.name==n]
        if not p or getattr(p[0],'rect',None) is None: return None
        X,Y,w,h=p[0].rect; return (xx-X)/w,(yy-Y)/h
    ht=mk('hat'); br=mk('brim'); tl=mk('tail2'); felt=lambda col:hx(col)*S1(1+.30*fine+.25*mid)
    def fur(m_,col): f=fbm(xx*500,yy*90,3,s=91)-.5; put(m_,hx(col)*S1(1+1.3*f+.4*mid),1.,rough=.97,metal=0); H[:]=H+m_*f*7
    # ---- 头 ----
    if k in('spang','spangc','spec','great','kettle','basc','bascop','turbhelm','mam','mong','ming','tang','song'):
        hm=steel if not c.get('lamc') or hx(c['lamc']).mean()>.12 or c.get('gild') else steel*.42
        if c.get('gild') and k in('tang','song','ming','mong'): hm=np.array([.66,.56,.34])
        put(mk('hat','brim','cheek','nasal','spec2','tail2'),hm*scr,1.,rough=.32,metal=1.)
        if k in('spang','spangc','spec'):
            rb=np.abs((ah/(2*np.pi)*4+.0)%1-.5); rb=.5-rb; put(ht,(gold if c.get('gild') or c.get('trim')=='#c2a23f' else steel*.55),np.clip(ed(rb-.055,.02)*(hy>.0)+ed(np.abs(hy+.022)-.017,.002),0,1),rough=.36,metal=1.,h=1.6); put(ht,steel*.3,ed(np.hypot(((ah/(2*np.pi)*24)%1-.5)*.028,hy+.022)-.0042,.0015),h=1.5)
        if k=='great':
            put(ht,hx('#040404'),ed(np.maximum(np.abs(hy+.004)-.0050,np.abs(ax-.045)-.038),.0015)*fz,rough=.8,metal=0,h=-3); put(ht,gold if c.get('gild') else steel*.7,np.clip(ed(np.maximum(ax-.0085,hy-.085),.002)*fz*(hy>-.17)+ed(np.maximum(np.abs(hy+.004)-.014,ax-.095),.002)*fz*(np.abs(hy+.004)>.0065),0,1)*.9,h=1.2); put(ht,hx('#060606'),ed(dots(x,hy,[(s*(.028+.018*i),-.060-.020*j) for i in range(3) for j in range(4) for s in(-1,1)],.0042)-1,.3)*fz,rough=.8,metal=0,h=-2); put(ht,steel*.3,ed(np.abs(hy-.040)-.0018,.001)+ed(np.abs(hy+.095)-.0018,.001),h=-1.2)
        if k in('basc','bascop'):
            cu=uv('cheek')
            if cu: u_,v_=cu; ch=mk('cheek'); put(ch,hx('#040404'),ed(np.maximum(np.abs(v_-.20)-.022,np.abs(np.abs(u_-.5)-.17)-.12),.012),rough=.8,metal=0,h=-3); put(ch,steel*.75,ed(np.abs(np.abs(v_-.20)-.055)-.012,.01)*(np.abs(np.abs(u_-.5)-.17)<.13),h=1.); put(ch,hx('#060606'),ed(np.min([np.hypot((u_-.5-s*(.05+.05*i))*.27,(v_-.58-.11*j)*.15) for s in(-1,1) for i in range(3) for j in range(3)],axis=0)-.0036,.0015),rough=.8,metal=0,h=-2)
            put(ht,gold if c.get('gild') else steel*.6,ed(np.abs(hy-.004)-.004,.002)*(k=='bascop')*(hz>-.02),h=1.)
        if k=='kettle': put(ht,steel*.45,ed(np.abs(hy+.024)-.004,.002)+ed(ax-.003,.002)*(hy>-.01),h=1.); 
        if k in('ming','song','tang','mong'):
            rb=.5-np.abs((ah/(2*np.pi)*8)%1-.5); put(ht,hm*.45,ed(rb-.03,.02)*(hy>-.01),h=-1.4); put(ht,gold if c.get('gild') else hm*.7,ed(np.abs(hy+.022)-.012,.002),rough=.36,metal=1.,h=1.4); tk=c.get('tailk','lam' if k=='tang' else 'cloth'); t_=uv('tail2')
            if t_: fab(g,tl,tk if tk=='lam' else 'brig' if k=='ming' else 'gamb' if k=='mong' else tk,c['coat'],t_[0]*.40,t_[1]*.15,c); put(tl,hx(c.get('trim') or '#8a2a20'),ed(-(t_[1]-.90),.02)+ed(np.minimum(t_[0],1-t_[0])-.03,.01),rough=.85,metal=0,h=.8)
        tu=mk('plume'); st=fbm(xx*300,yy*60,3,s=93)-.5
        if k in('tang','song','ming','mong'): put(tu,hx(c.get('tuftc','#a8281f'))*S1(1+.5*st),1.,rough=.95,metal=0); H[:]=H+tu*st*6
        if k in('turbhelm','mam'): put(ht,steel*.4,ed(np.abs((ah/(2*np.pi)*16)%1-.5)-.05,.03)*(hy>.02),h=-.8); put(ht,gold if c.get('gild') or c.get('trim') else steel*.6,ed(np.abs(hy-.024)-.006,.002),rough=.36,metal=1.,h=1.)
    w_=mk('tw')
    if w_.any(): tc=c.get('hatw') or c.get('hatc','#cfc7b0'); s_=np.sin((hy*1.0+.012*np.sin(ah*2))*520); put(w_,hx(tc)*S1(1+.12*s_+.10*mid+.08*fine),1.,rough=.94,metal=0); H[:]=H+w_*s_*1.6
    if k in('turban','qingt'): put(ht,felt('#7a2a22' if k=='turban' else '#17171a'),1.,rough=.93,metal=0); put(mk('bag'),hx(c.get('hatc','#cfc7b0'))*S1(1+.1*mid),1.,rough=.94)
    if c.get('turbp'): put(w_&fz,hx('#a8281f'),ed(np.hypot(x,hy-.045)-.012,.002),rough=.2,metal=0,h=3); put(w_&fz,gold,ed(np.abs(np.hypot(x,hy-.045)-.015)-.0035,.0015),rough=.35,metal=1,h=2)
    if c.get('crown'): cr_=ed(np.abs(hy-.040-.012*np.abs(np.sin(ah*5)))-.018,.002); put(mk('hat'),hx('#c2a23f'),cr_,rough=.3,metal=1.,h=3); put(ht,hx('#8a1f1c'),ed(np.hypot(((ah/(2*np.pi)*10)%1-.5)*.06,hy-.036)-.006,.002),rough=.2,metal=0,h=1.5)
    av=mk('avent','hoodc')
    if av.any():
        a_=np.arctan2(x,z-.02)*.12
        if k=='hood': put(ht|av|mk('bag'),cloth(c.get('hoodk','#7a5a34')),1.,rough=.95,metal=0)
        else: fab(g,av,'mail','#000000',a_,1.6-y,c); t_=uv('avent') or (xx,xx*0); put(mk('avent'),gold if c.get('gild') else hx('#a8823c') if k in('turbhelm','mam') else np.array([.42,.42,.43]),ed(-(t_[1]-.93),.02),rough=.4,metal=1.)
    if k=='coif': fab(g,ht,'mail','#000000',ah*.11,1.7-y,c); (put(ht,hx('#c2a23f'),ed(np.abs(hy-.036-.012*np.abs(np.sin(ah*5)))-.018,.002),rough=.3,metal=1.,h=3) if c.get('crown') else 0)
    if k in('bare','wolf','zuluh'):
        hc=hx(c['hair']); st=fbm(xx*(500 if k!='zuluh' else 300),yy*(40 if k!='zuluh' else 300),3,s=95)-.5; put(ht,hc*S1(1+.9*st+.2*mid),1.,rough=.72,metal=0); H[:]=H+ht*st*(5 if k!='zuluh' else 9)
        if k=='wolf': fur(mk('beak','ear'),'#5b5348'); put(mk('beak'),hx('#17120f'),ed(np.hypot(x/.013,(hy-.080)/.010)-1,.2)*(hz>.165),rough=.3); put(mk('beak'),hx('#c9a23c'),ed(np.hypot(ax-.034,hy-.105)-.007,.002)*(hz>.05),rough=.2)
        if k=='zuluh': fur(mk('band2'),'#7a5a34' if not c.get('vet') else '#8a7a62'); fur(mk('bag'),'#6b4a2a'); put(mk('plume'),hx('#24303a')*S1(1+.4*st),1.,rough=.8); put(ht,hx('#17120f'),ed(np.abs(hy-.062)-.006,.002)*bool(c.get('vet')),rough=.35,h=5)
    if k in('furcap','qingw'): fur(mk('band2','bag') if k=='furcap' else mk('band2'),c['furc']); put(ht,cloth(c['hatc']),1.,rough=.92,metal=0); rb=.5-np.abs((ah/(2*np.pi)*4)%1-.5); put(ht,hx(c.get('trim','#b08a3a')),ed(rb-.02,.012)*.8,h=.8)
    if k in('qingw','qingh'):
        st=fbm(xx*300,yy*50,3,s=93)-.5; pm=mk('plume'); put(pm,hx(c['plume'])*S1(1+.6*st),1.,rough=.9); H[:]=H+pm*st*6; put(mk('crest'),hx('#b03028') if k=='qingw' else hx('#cfc9b8'),1.,rough=.2)
        if k=='qingh': put(ht,hx(c['hatc'])*S1(1+.18*np.sin(np.hypot(x,hz)*900)+.1*mid),1.,rough=.9,metal=0); put(ht,hx('#24406b'),ed(-(np.hypot(x/.96,hz/1.06)-.146),.002))
        else: u_=uv('bag'); put(mk('bag'),hx('#1f5a4a'),1.,rough=.5); put(mk('bag'),hx('#c2a23f'),ed(np.hypot(ax,(z+.20)*.8)-.012,.003),metal=.5,rough=.4)
    if k=='bork': put(ht|mk('fold'),felt(c['hatc']),1.,rough=.96,metal=0); put(ht,hx('#c2a23f'),ed(np.abs(hy+.010)-.022,.002),rough=.4,metal=.9,h=1.5); put(mk('crest'),hx('#c2a23f'),1.,rough=.35,metal=1.)
    if k=='fut': # 幞头/头巾
        put(ht,felt(c['hatc']),1.,rough=.85,metal=0); put(ht,hx(c['hatc'])*.5,ed(np.abs(hy+.004)-.004,.002),h=1.5); put(mk('bag'),felt(c['hatc']),1.,rough=.85)
    if k in('kepi','jcap'):
        put(ht,cloth(c['hatc']),1.,rough=.92,metal=0); put(ht,cloth(c.get('hatb') or c['hatc'])*(1. if c.get('hatb') else .8),ed(hy-.018,.002),rough=.9,h=.6); put(ht,hx(c['pipe']) if not c.get('hatg') else gold,np.clip(ed(np.abs(hy-.019)-.0016,.001)+(ed(np.abs(ax-.0)-.0016,.001)+ed(np.abs(np.abs(ah)-1.57)-.018,.01))*(hy>.019)*(k=='kepi'),0,1)*(.9 if c.get('hatb') or c.get('hatg') else .0),rough=.6,h=.6)
        if c.get('hatg'): put(ht,gold,np.clip(ed(np.abs(hy-.006)-.010,.002)+ed(np.abs(hy-.032)-.004,.0015),0,1),rough=.42,metal=.8,h=1.)
        put(ht,hx('#111012'),ed(np.abs(hy+.024)-.0055,.0015)*fz,rough=.4,h=1.); put(ht&fz,gold,ed((np.hypot(x/.016,(hy-.034)/.012)-1 if k=='kepi' else np.hypot(x,hy-.028)/.0085-1),.15)*(0 if c.get('hatg') else 1),rough=.35,metal=1.,h=1.6)
    if k in('pickel','pickelp'):
        put(mk('hat','visor','tail2'),hx('#0b0a0b')*S1(1+.3*mid),1.,rough=.26,metal=0); put(mk('crest'),hx('#b08a3a') if 1 else bright,1.,rough=.3,metal=1.); vi=uv('visor'); put(mk('visor'),gold,ed(-(vi[1]-.90),.02),rough=.35,metal=1.); 
        dx,dy=ax,hy-.034; wing=np.maximum(np.abs(dy-.006-.45*np.minimum(dx,.026)+1.0*np.clip(dx-.026,0,1))-(.017-.13*dx+.005*np.sin(dx*600)),dx-.046); eg=np.min([np.hypot(dx/.55,dy)-.016,np.hypot(dx,dy-.027)-.008,np.maximum(dx-.005-.45*np.clip(-dy-.012,0,1),np.maximum(-dy-.036,dy+.010)),wing],axis=0); put(ht&fz,gold*S1(1+.2*mid),ed(eg,.002),rough=.33,metal=1.,h=3.); r=np.hypot(hz-.02,hy+.018); put(ht&(ax>.07),gold,ed(np.abs(hy+.024+.12*np.clip(hz,0,1))-.0055,.002)*fz*S1(1+.0*x)[...,0],rough=.4,metal=1.,h=1.4)
    if k=='fez': put(ht,cloth(c['hatc']),1.,rough=.93,metal=0); put(mk('plume'),hx('#24406b'),1.,rough=.9)
    if k=='shako66': put(ht,felt(c['hatc']),1.,rough=.8 if ty else .5,metal=0); put(mk('tail2','visor'),hx('#0b0a0b'),1.,rough=.3,metal=0); put(ht,hx('#c2a23f') if c['hatc']=='#17171a' else hx('#0c0c0d'),ed(-(hy-.112),.002)*.9,rough=.6,h=1.); r=np.hypot(x,hy-.050); put(ht&fz,gold,ed(np.hypot(x/.024,(hy-.046)/.028)-1,.1),rough=.35,metal=1.,h=2.2); put(mk('pom'),hx('#c2a23f' if not c.get('horsetail') else '#d8d4c8'),1.,rough=.8)
    if k=='jagh': put(ht|br,felt(c['hatc']),1.,rough=.8,metal=0); put(ht,hx('#3f6b34'),ed(np.abs(hy+.012)-.012,.002),h=1.); put(ht&fz,gold,ed(np.abs(np.hypot(x-.0,hy-.030)-.015)-.004,.0015),rough=.35,metal=1.,h=1.6)
    if k=='czap': put(ht,hx('#0d0c0d')*S1(1+.3*mid),1.,rough=.35,metal=0); f_=mk('front'); put(f_,cloth(c['czc']),1.,rough=.92,metal=0); put(f_,hx('#c2a23f' if c['czc']!='#d8d4c8' else '#8e2420'),ed(np.abs(hy-.156)-.004,.0015),rough=.6,h=1.); put(ht&fz,gold,ed(np.hypot(x/.034,(hy-.045)/.034)-1+.25*np.abs(np.sin(np.arctan2(x,hy-.045)*6)),.1),rough=.35,metal=1.,h=2.4)
    if k=='pith': put(ht|br,hx(c['hatc'])*S1(1+.10*mid+.08*fine),1.,rough=.95,metal=0); s6=.5-np.abs((ah/(2*np.pi)*6)%1-.5); put(ht,hx(c['hatc'])*.72,ed(s6-.010,.008)*(hy>.022),h=-1.); put(ht,hx(c['hatc'])*.86,ed(np.abs(hy-.004)-.016,.002),h=1.4); put(ht&fz,gold,ed(np.hypot(x/.018,(hy-.046)/.022)-1,.12)*(0 if c.get('nobadge') else 1),rough=.35,metal=1.,h=2.)
    if k=='bicorne19': pass
    if k=='helm': put(ht,hx(c.get('helmc','#9a9b9d'))*scr,1.,rough=.28,metal=1.); put(mk('crest'),gold,1.,rough=.34,metal=1.); put(mk('mane'),hx('#17110e'),1.,rough=.8); (put(mk('crest'),hx(c['crest9'])*S1(1+.5*(fbm(xx*300,yy*90,3,s=77)-.5)),1.,rough=.95,metal=0) if c.get('crest9') else 0)
    if c.get('type')=='c19' and k in('wide','wide0'): put(ht,hx(c['hatc'])*.6,ed(np.abs(hy+.012)-.012,.002),h=1.); (put(ht,gold,ed(np.abs(hy+.012)-.005,.002),rough=.4,metal=.8) if c.get('gild') else 0)
    pm=mk('plume')
    if c.get('plume') and k in('pickelp','jagh','czap','shako66','wide','bear','helm','mam','bicorne19'): st=fbm(xx*300,yy*60,3,s=93)-.5; put(pm,hx(c['plume'])*S1(1+.35*st),1.,rough=.95,metal=0); H[:]=H+pm*st*6
    # ---- 衣甲 ----
    sg=mk('skirt')
    if sg.any() and ty=='med':
        su,sv=uv('skirt'); sb=c.get('skb','cloth'); fab(g,sg,sb,c['skc'],(su-.5)*1.15,1.-y,c); fd=fbm(x*16+z*10,y*9,4,s=15)-.5; H[:]=H+sg*fd*1.2
        if sb in('cloth','gamb','brig') and c.get('trim'): put(sg,hx(c['trim'])*S1(1+.2*np.sin(su*900)),ed(np.abs(sv-.94)-.030,.01),rough=.8,metal=0,h=.8)
        if c.get('herald') and sb=='cloth': heraldry(g,sg,(su-.5)*1.15,.80-y,c,c['herald'],.9)
        if c.get('cross') and sb=='cloth' and c.get('mount') and 0: pass
        put(mk('lining'),cloth(c['skc'])*.6 if sb!='mail' else np.array([.10,.09,.08]),1.,rough=.95,metal=0)
    if sg.any() and ty=='c19':
        su,sv=uv('skirt'); put(sg,cloth(c['skc']),1.,rough=.93,metal=0); fd=fbm(x*16+z*10,y*9,4,s=15)-.5; H[:]=H+sg*fd*1.2
        if c.get('pipe') and c['pipe']!=c['coat'] and not c.get('edge'): tb=np.minimum(su,1-su); put(sg,hx(c['pipe']),ed(np.abs(tb-.006)-.0025,.002)+ed(np.abs(np.abs(su-.5)-.045)-.002,.002)*.8,h=.5)
        if c.get('edge'): tb=np.minimum(su,1-su); put(sg,cloth(c['edge']),np.clip(ed(tb-.022,.004)+ed(-(sv-.88),.015),0,1),rough=.9,h=.8)
        put(mk('lining'),cloth(c['skc'])*.6,1.,rough=.95)
    if c.get('paul') and ty=='med': pa=mk('paul'); (fab(g,pa,'lam',c['coat'],np.arctan2(z,ax-.13)*.10,np.hypot(ax-.13,y-1.42),c) if c.get('body')=='lam' else 0)
    cp=mk('cape')
    if cp.any():
        cu,cv=uv('cape'); (fur(cp,c['cape']) if c.get('capef') or c.get('capel') else put(cp,cloth(c['cape']),1.,rough=.93,metal=0)); fo=np.sin(cu*42+cv*2); H[:]=H+cp*fo*1.2; 
        if c.get('capel'): q=fbm(cu*14,cv*16,2,s=71); ro=np.abs(np.sin(cu*30+3*q)*np.sin(cv*44+4*q)); put(cp,hx('#1a110b'),ed(np.abs(ro-.6)-.13,.06),rough=.95)
        elif not c.get('capef'): put(cp,gold,ed(np.minimum(np.minimum(cu,1-cu)*.55,(1-cv)*1.0)-.022,.004)*(1 if c.get('gild') else 0),rough=.45,metal=.7,h=1.)
        put(mk('capein'),cloth(c['cape'])*.55,1.,rough=.95)
    if c.get('gild') and ty=='med' and c.get('body')=='mail': put(mk('torso')&fr,gold,ed(np.abs(np.hypot(x,(y-1.415))-.100)-.008,.002),rough=.4,metal=.9,h=1.5)
    put(mk('fskirt'),hx('#6b4a2a')*S1(1+.9*(fbm(xx*600,yy*60,3,s=91)-.5)),1.,rough=.95); fs=mk('fskirt'); H[:]=H+fs*(fbm(xx*600,yy*60,3,s=91)-.5)*7
    if fs.any(): i_=np.floor((xx-.5)/.2*18); put(fs,hx('#ddd6c4')*S1(1+.3*fine),(np.sin(i_*2.4)>.55)*1.,rough=.95)
    tf=mk('tuft'); put(tf,hx('#e0d8c6')*S1(1+.7*(fbm(xx*900,yy*60,3,s=92)-.5)),1.,rough=.96); H[:]=H+tf*(fbm(xx*900,yy*60,3,s=92)-.5)*8
    # 五金与行囊
    put(mk('croll'),hx(c['rollc'] if c.get('rollc') else '#7a7468' if c.get('type')=='c19' and c['coat']=='#1f2c4a' else '#8a7a5a')*S1(1+.2*mid+.12*np.sin(y*300+x*200)*.6),1.,rough=.95); put(mk('pouch'),hx(c.get('pouches') or '#1a1412')*S1(1+.2*mid),1.,rough=.55); put(mk('pouch'),gold,ed(np.hypot(ax-.085,y-.955)-.005,.0015),metal=1.,rough=.4)
    if ty=='c19':
        put(mk('cbox'),hx(c.get('brace') or '#15110f')*S1(1+.3*mid),1.,rough=.4,metal=0); put(mk('canteen'),hx(c.get('kitc','#6b6a5a'))*S1(1+.2*mid),1.,rough=.9); put(mk('haver'),hx('#a89e84' if c['coat']!='#1f2c4a' else '#17171a')*S1(1+.15*mid),1.,rough=.9)
        if c.get('pack'): put(mk('roll'),hx('#6b6a66' if c['coat']!='#24304f' else '#4a5a72')*S1(1+.16*mid+.16*fine),1.,rough=.95)
    gl=c.get('glove'); 
    if gl=='steel' and ty=='med': hh=mk('handL','handR'); put(hh,steel*scr,1.,rough=.34,metal=1.); put(hh,steel*.35,ed(np.abs(((y*70)%1)-.5)-.08,.05),h=-1.); 
    if c.get('legs')=='plate' and ty=='med': put(mk('bootL','bootR'),steel*scr,1.,rough=.32,metal=1.); put(mk('bootL','bootR'),steel*.35,ed(np.abs(((y*14)%1)-.5)-.06,.05)*(y<.10)*(z>.03),h=-1.2)
    elif c.get('legs')=='mail': fab(g,mk('bootL','bootR'),'mail','#000000',np.arctan2(x-np.sign(x)*.11,z+.02)*.07,y+z*.5,c)
    elif c.get('boot') and ty=='med': put(mk('bootL','bootR'),hx('#3a2616' if c.get('tone')!=2 else '#17130f')*S1(1+.4*mid),1.,rough=.6,metal=0)
    elif c.get('boot') and ty=='c19': put(mk('bootL','bootR','btop'),hx('#131010')*S1(1+.5*mid),1.,rough=.42,metal=0)
    # ---- 盾 ----
    m_=mk('shield')
    if m_.any() and c.get('shp'):
        su,sv=uv('shield'); X,Y=(su-.5)*2.04,(sv-.5)*2.04; r=np.hypot(X,Y); a_=np.arctan2(X,Y); c1,c2=[hx(q) for q in c['shc']]; pl_=S1(1+.16*(fbm(X*3,Y*.6+X*12,3,s=61)-.5)*2+.10*mid); bk=mk('shback'); put(bk,hx('#6b4a2c')*S1(1+.25*mid),1.,rough=.85); bu=uv('shback'); put(bk,hx('#2a1a10'),ed(np.minimum(np.abs((bu[0]-.5)*2-.25),np.abs((bu[0]-.5)*2+.3))-.05,.02),h=2.)
        put(m_,c1*pl_,1.,rough=.8,metal=0); sp=c['shp']
        ag_=(a_/(2*np.pi)*8)%1
        if sp=='cross': put(m_,c2*pl_,ed(np.minimum(np.abs(X)-.13,np.abs(Y+.12*(c['shield']!='rnd'))-.10),.012),rough=.8,h=.5)
        if sp=='ring': put(m_,c2*pl_,ed(np.abs(r-.66)-.12,.012),h=.5)
        if sp=='gyron': put(m_,c2*pl_,(np.abs(((a_+r*.9)/(2*np.pi)*8)%2-1)<.5)*1.)
        if sp=='half': put(m_,c2*pl_,((X>0)!=(Y>0))*1.)
        if sp=='wyv': q=np.abs(Y-.05-.32*np.sin(X*4.2+.5)*(1-np.abs(X)*.4)); put(m_,c2*pl_,ed(np.maximum(q-.085,np.abs(X)-.72),.015),h=.5); put(m_,c2*pl_,ed(np.hypot(X-.50,Y+.52)-.10,.015))
        if sp=='rivet': put(m_,c2,ed(np.hypot((ag_-.5)*r*.8,(r*3)%1-.5)-.075,.02),rough=.35,metal=1.,h=2.5)
        if sp=='tiger':
            tiger_(put,m_,c1,c2,X,Y,r,a_,hx,ed,S1,fbm,c['shield']=='ratt')
        if sp in('zblack','zwhite'):
            hide=fbm(X*1.6+4,Y*1.8+2,4,s=77); put(m_,c2*pl_,ed((.62 if sp=='zblack' else .60)-hide,.02),rough=.85); sl=np.maximum(np.abs(np.abs(X)-.115)-.045,np.abs(((Y*11)%1)-.5)*.18-.040); put(m_,(hx('#ddd6c4') if sp=='zblack' else hx('#17120f')),ed(np.maximum(sl,np.abs(Y)-.86),.012),rough=.9,h=1.2)
        if c['shield'] in('rnd','kite','heat') and sp!='rivet': put(m_,hx('#5b3a20')*S1(1+.2*mid),ed(.94-r if c['shield']=='rnd' else np.zeros_like(r)+1,.012),rough=.7,h=1.2); put(m_,c1*.6,ed(np.abs(((X*4.5)%1)-.5)-.012,.01)*.45*(c['shield']=='rnd'),h=-.8)
        if c['shield']=='mam': put(m_,gold,ed(np.abs(r-.93)-.03,.01),rough=.35,metal=1.,h=1.4)
        bs=mk('boss'); put(bs,(steel if sp not in('tiger','zblack','zwhite') else c1)*scr,1.,rough=.32 if sp not in('tiger','zblack','zwhite') else .85,metal=1. if sp not in('tiger','zblack','zwhite') else 0)
        if c['shield'] in('heat','kite') and sp=='cross': put(bs,c2,1.,rough=.8,metal=0)
        elif c['shield'] in('heat',): put(bs,c1,1.,rough=.8,metal=0)
        if sp=='tiger': put(bs,hx('#6b3222')*S1(1+.2*mid),1.,rough=.8,metal=0)
        put(mk('ztuft'),hx('#5b4028')*S1(1+.5*fine),1.,rough=.95)
    # ---- 兵器 ----
    wood=hx('#7a5a36')*S1(1+.30*(fbm(xx*30,yy*700,3,s=51)-.5)*2+.1*fine); put(mk('shaft'),wood if c['arm']!='mlance' else hx('#5b3a20')*S1(1+.2*fine),1.,rough=.6,metal=0); put(mk('ahead'),bright*scr,1.,rough=.26,metal=1.); put(mk('tassl'),hx('#a8281f')*S1(1+.5*(fbm(xx*300,yy*60,3,s=93)-.5)),1.,rough=.95)
    pn=mk('penn')
    if pn.any(): u_,v_=uv('penn'); put(pn,cloth(c['penn'][0]),1.,rough=.9); put(pn,cloth(c['penn'][1]),ed(-(v_-.5),.01),rough=.9)
    if c['arm'] in('rbow','lbow'): put(mk('bowst'),hx('#7a4a24' if c['arm']=='rbow' else '#a87a42')*S1(1+.25*mid),1.,rough=.5)
    if c['arm']=='hgun': put(mk('barrel'),hx('#8a6a35')*scr,1.,rough=.4,metal=1.); put(mk('stock'),wood,1.,rough=.6)
    if c['arm'] in('rifle','needle','bolt','martini','lee'): put(mk('stock'),hx('#5b3a22')*S1(1+.35*(fbm(xx*30,yy*700,3,s=51)-.5)*2+.1*fine),1.,rough=.45); put(mk('barrel','rod','bay','sock','cock','lock'),np.array([.34,.35,.38] if c['arm']!='rifle' else [.50,.51,.53])*scr,1.,rough=.34,metal=1.); put(mk('bay'),bright*scr,1.,rough=.28,metal=1.); (put(mk('guard','band'),gold,1.,rough=.4,metal=1.) if c['arm']=='needle' else 0)
    if c['arm'] in('sword','msw','scim','dao'): put(mk('blade'),bright*scr,1.,rough=.25,metal=1.); put(mk('hilt'),gold if c.get('gild') or ty=='c19' or c.get('tone') else np.array([.45,.45,.46]),1.,rough=.38,metal=1.); put(mk('grip'),hx('#2a1a12'),1.,rough=.7,metal=0)
    put(mk('quiv'),hx('#6b4428')*S1(1+.2*mid),1.,rough=.8)
Y0=D(avent=230,hoodc=170,fold=200,tw=230,cape=240,capein=90,croll=120,pouch=24,fskirt=220,tuft=170,boss=50,ztuft=30,ahead=60,tassl=36,penn=40)
Y1=D(avent=64,hoodc=48,fold=60,tw=60,cape=70,capein=26,croll=36,pouch=24,fskirt=80,tuft=50,boss=16,ztuft=8,ahead=24,tassl=10,penn=16)
Y2=D(avent=18,hoodc=14,fold=20,tw=20,cape=24,capein=8,croll=12,fskirt=30,tuft=14,boss=5,ahead=8,tassl=4,penn=6)
