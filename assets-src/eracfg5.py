"""古典时代：约前 500—公元 200 年各兵种的配色、部件清单与上色。几何在 era5.py"""
import numpy as np, json, os
from man import *
D=dict; BZ='#b08544'; IR='#8d9094'; TN='#c9b98a'
C_=lambda b,**k:{**b,**k}
B5=D(type='med',cl=1,strap='coat',turn='coat',mud=.35,neck='skin',nocol=1,belt='#4a2f1c',hair='#2c1f16',pipe='#5b4a30',legs5='bare',arm5=.15,shoe5='sandal',hmet=BZ,trou='#8a2a20')
SETS={'dory':('swd','spr'),'framea':('swd','spr'),'jis':('swd','spr'),'jih':('pike','axe'),'jav':('swd','jav'),'pila':('swd','leg'),'soli':('swd','leg'),'gaes':('swd','leg'),'glad':('swd','swd'),'kopis':('swd','swd'),'celt':('swd','swd'),'jian':('swd','swd'),'hdao':('swd','swd'),'club':('swd','swd'),'sag':('swd','swd'),'pike':('pike','pik'),'pi':('pike','pik'),'ji':('pike','axe'),'xbow':('gun',None),'rbow':('bow','bow'),'goad':('swd','swd'),'whip':('swd','swd')}
def f(b,coat,hat,arm,**k):
    d=C_(b,coat=coat,hat=hat,arm=arm,cuff=coat,collar=coat,skc=k.pop('skc',coat),**k); a,s=SETS[arm]; d.setdefault('foot',a); d.setdefault('skirt',(.60,0,0)); (d.setdefault('sset',s) if s else 0); return d
def h(b,coat,hat,arm='lance0',**k):
    k.setdefault('skirt',(.66,.16,.30)); d=C_(b,coat=coat,hat=hat,arm=arm,cuff=coat,collar=coat,skc=k.pop('skc',coat),mount=1,**k); s={'lance0':'lan','kontos':'lan','jih':'lan','jav':'hjv','rbow':'hbw'}.get(arm)
    if s: d['mset']=s
    d.setdefault('shab','#7a5a34'); d.setdefault('lace','#b08a3a'); d.setdefault('horse','#4a2412'); d.setdefault('noroll',1); return d
# 每个人自己的衣色、盾面底色（没有制服的年代）
GKD=(['#e0d8c2','#a8442f','#cfc09a','#8a3024','#d8ccb0','#8f8264'],['#8a2a20','#26313c','#c9b88a','#2f4a3a','#5b2a1c','#ddd4bc','#a8752e'])
MKD=(['#ddd4bc','#8a3a6a','#a8442f','#cfc09a','#5b6a86'],['#a8752e','#8a2a20','#b88a3c'])
PED=(['#c2952a','#8a2f5a','#c98a34','#5b3a6a','#a83a2a','#2f6a72','#d8c48a'],['#a83a2a','#2f5a7a','#6b3a5a','#c2952a','#3f6b4a'])
QND=(['#4a7a52','#7a3f7a','#a83a2e','#3f6a8a','#8a5a3a','#c98a7a','#5b5a7a'],['#5b6a4a','#7a4a5a','#4a5a7a','#8a7a5a'])
ZOD=(['#8a2f26','#3f5a7a','#6b5a3a','#7a3f4a','#4a6a5a','#a8562a'],['#4a4a5a','#6b5a44','#5b3a34'])
ROD_=(['#d8ccb0','#e0d8c2','#a84a34','#cfc09a','#b8654a'],['#8a2a20','#9a6a2a','#c9b88a','#2f4a3a','#7a3a1f'])
RID=(['#a03a28','#b04a34','#8f3022','#d0c4a4'],['#9a2a1e'])
CAD=(['#e0d8c2','#a8442f','#c9b88a','#8a5a7a','#8f8264'],['#ddd4bc','#8a2a20','#26313c','#a8752e'])
GAD=(['#7a5a34','#5b7a4a','#a8562a','#4a6a8a','#8a3a2a','#c2a24a','#6b5a7a'],['#6b7a3a','#8a4a2a','#3f5a7a','#a88a3a','#7a2a2a','#4a4a3a'])
DED=(['#6b5a40','#7a6a4e','#5b5344','#8a7a5a','#4e4a3c'],['#6b5a44','#4a4236','#7a6a4e'])
PAD=(['#2f6a72','#a83a2a','#c2952a','#6b3a5a','#8a7a4a','#3f5a86'],['#7a3a2a','#2f5a6a','#8a6a2a','#5b3a5a'])
HAD=(['#8a2a20','#7a2a22','#5b3a2a','#94352a'],['#4a4236','#5b4a3a'])
XND=(['#6b4a30','#5b5a44','#7a3a26','#4a5a6b','#8a7352','#3f3a34'],['#5b4a34','#4a4236','#6b3a26'])
gk=C_(B5,beard=1); mk=C_(B5); pe=C_(B5,beard=1,legs5='trou',arm5=9,shoe5='shoe',hair='#1a120d'); qn=C_(B5,bron=1,legs5='trou',arm5=9,shoe5='cloth',hair='#120e0c',tone=2,wrap5='#8a7a6a',stache=1); zo=C_(qn,bron=0,legs5='trou'); ro=C_(B5,hair='#33241a'); ca=C_(B5,beard=1,hair='#1a120d'); se=C_(B5); ga=C_(B5,hair='#a87a3e',legs5='trou',shoe5='shoe',arm5=.12,stache=1,torc='#b08a3a'); ri=C_(B5,shoe5='caliga',hair='#33241a',focale='#a8442f'); pa=C_(pe,shoe5='boot',boot=1); de=C_(B5,hair='#a8854e',legs5='trou',shoe5='shoe',arm5=9,beard=1); ha=C_(qn,bron=0,hair='#120e0c'); xn=C_(B5,hair='#120e0c',legs5='trou',arm5=9,boot=1,tone=2,stache=1,shoe5='boot')
LINO=D(cuir=1,body5='lino',pter='#ddd2b4',epom=1,skirt=(.56,0,0)); MUSC=D(cuir=1,body5='musc',pter='#ddd2b4',slv=1,skirt=(.58,0,0)); GRV=D(greave=BZ); SEG=D(cuir=1,body5='seg',paul5=1,skirt=(.54,0,0)); MAIL=D(body='mail',mailsk=.74,skirt=(.56,0,0))
N={}
# ======== 希腊城邦 ========
N['gk_hop']=f(gk,'#d8ccb0','corinth','dory',crest='comb',crestc='#1c1a19',shield='hop',dev='tri',devc='#e6dcc0',rimc=BZ,lincol='#e0d8c2',linb='#8a2a20',dye=GKD,**LINO,**GRV)
N['gk_spa']=f(C_(gk,hair='#3a2a1c'),'#8e2a20','pilosh','dory',locks5=1,shield='hop',dev='lambda',devc='#8e2a20',trou=BZ,shmet=1,rimc=BZ,**C_(MUSC,slv=0,pter=None,skirt=(.56,0,0)),**GRV)
N['gk_ekd']=f(gk,'#d8ccb0','pilosh','dory',shield='hop',dev='club',devc='#e6dcc0',rimc=BZ,exomis=1,skirt=(.60,0,0),dye=GKD,trim='#8a2a20')
N['gk_pel']=f(gk,'#a8442f','tiara5','jav',hatc='#8a5a30',furh=1,shield='pel',dev='eyes',devc='#e6dcc0',trou='#b89a64',boot5='#6b4a2c',shoe5='boot',boot=0,zig='#2c2418',dye=(GKD[0],['#b89a64','#a88450','#ddd4bc','#7a5a34']),skirt=(.62,0,0),trim='#e0d8c2')
N['gk_arc']=f(gk,'#8e2a20','bareh','rbow',quiver=2,trim='#e0d8c2',band='#e0d8c2',skirt=(.66,0,0),dye=(['#8e2a20','#a8442f','#cfc09a','#7a5a34'],['#8a2a20']))
N['gk_cav']=h(gk,'#e0d8c2','boeo','jav',cape='#7a3a5a',capeb='#e0d8c2',trim='#8a2a20',shoe5='boot',boot5='#6b4a2c',shab='#8a2a20',horse='#5b2f16',dye=(['#e0d8c2','#cfc09a','#a8442f'],['#8a2a20']))
N['gk_gen']=h(gk,'#8e2a20','corinth','kopisc',crest='comb',crestc='#8e2a20',cape='#8e2a20',gild=1,shab='#24406b',horse='#c9c2ae',grey=1,**C_(MUSC,skirt=(.62,.14,.28)))
# ======== 马其顿 ========
N['mk_pha']=f(mk,'#a8442f','phryg','pike',shield='sar',slung=1,dev='star',devc='#e6c67a',trou=BZ,shmet=1,lincol='#ddd4bc',linb='#5b2a5a',crestc=None,dye=(MKD[0],['#a8752e','#b88a3c','#9a6a2a']),**LINO,**GRV)
N['mk_hyp']=f(mk,'#7a2f5a','phryg','dory',crest='horn2',crestc='#e0d8c2',shield='hop',dev='star',devc='#f0dc9a',trou='#7a2f5a',rimc=BZ,lincol='#6b2a50',linb='#e0d8c2',**LINO,**GRV)
N['mk_agr']=f(C_(mk,beard=1),'#7a6a4a','bareh','jav',shield='pel',dev='rings',devc='#e6dcc0',trou='#8a4a2a',boot5='#6b4a2c',shoe5='boot',skirt=(.62,0,0),trim='#8a2a20',dye=(['#7a6a4a','#a8442f','#8f8264','#5b6a4a'],['#8a4a2a','#4a3a2a','#a8752e']))
N['mk_com']=h(mk,'#7a2f5a','boeo','lance0',cape='#c2952a',capeb='#7a2f5a',lincol='#ddd4bc',linb='#7a2f5a',shoe5='boot',boot5='#7a5a34',shab='#7a2f5a',horse='#3a1f12',**C_(LINO,skirt=(.62,.14,.28)))
N['mk_tho']=h(mk,'#e0d8c2','boeo','jav',cape='#4a2a5a',capeb='#e0d8c2',shoe5='boot',boot5='#7a5a34',trim='#4a2a5a',shab='#c2952a',horse='#17110e',**C_(MUSC,slv=0,skirt=(.62,.14,.28)))
N['mk_gen']=h(C_(mk,hair='#a87a3e'),'#5b2a6a','phryg','kopisc',crest='horn2',crestc='#f0ead8',cape='#5b2a6a',capeb='#c2952a',gild=1,lincol='#e0d8c2',linb='#5b2a6a',shoe5='boot',boot5='#7a5a34',shab='#8a5a2a',horse='#17110e',**C_(LINO,skirt=(.62,.14,.28)))
# ======== 波斯 ========
ZG=D(zig='#7a2f4a')
N['pe_imm']=f(pe,'#c2952a','tiara5','dory',hatc='#d8c48a',shield='dip',dev='wick',devc='#c2a56a',trou='#7a2f4a',quiver=2,skirt=(.50,0,0),slvb='#7a2f4a',trim='#7a2f4a',ros=1,earr=1,**ZG)
N['pe_spa']=f(pe,'#a83a2a','tiara5','dory',hatc='#c9b88a',shield='spa',dev='rods',devc='#c2a56a',trou='#2f5a7a',skirt=(.52,0,0),slvb='#c2952a',trim='#c2952a',dye=PED,zig='#e0d0a0')
N['pe_arc']=f(pe,'#8a2f5a','tiara5','rbow',hatc='#d0b070',quiver=2,trou='#c2952a',skirt=(.52,0,0),slvb='#e0d0a0',trim='#e0d0a0',dye=PED,zig='#7a2f4a')
N['pe_tak']=f(pe,'#2f6a72','tiara5','sag',hatc='#a8562a',shield='pel',dev='eyes',devc='#e6dcc0',trou='#6b3a5a',skirt=(.58,0,0),slvb='#c2952a',trim='#c2952a',dye=PED,zig='#e0d0a0')
N['pe_cav']=h(pe,'#a83a2a','tiara5','jav',hatc='#e0d0a0',body='scale',scalec='#9a9384',arms='cloth',armc='#a83a2a',slvb='#e0d0a0',trou='#2f5a7a',shab='#7a2f4a',shabt=1,horse='#c9c2ae',grey=1,dye=PED,zig='#e0d0a0',skirt=(.60,.20,.30),boot=1,shoe5='boot')
N['pe_sak']=h(pe,'#7a4a2a','tiara5','rbow',hatc='#8a5a2a',tpeak=1,quiver=2,trou='#5b3a2a',slvb='#c2952a',trim='#c2952a',shab='#5b3a2a',horse='#7a5230',dye=(['#7a4a2a','#5b6a4a','#8a3a2a','#4a5a6b'],['#5b3a2a','#8a7a5a','#4a4236']),zig='#e0d0a0',boot=1,shoe5='boot',skirt=(.62,.20,.30))
N['pe_gen']=h(pe,'#5b2a6a','tiara5','glad',hatc='#e0d8c2',tup=1,cape='#5b2a6a',capeb='#c2952a',gild=1,trou='#a83a2a',slvb='#c2952a',trim='#c2952a',shab='#a83a2a',shabt=1,horse='#c9c2ae',grey=1,zig='#e6d08a',boot=1,shoe5='boot',skirt=(.52,.20,.30))
# ======== 秦 ========
QL=D(body='lam',lamc='#4a3e36',lacec='#a83a2e',lams=1.7,arms='cloth',paul=1,paulk='lam')
N['qn_ji']=f(qn,'#4a7a52','qinb','ji',trou='#7a4a5a',skirt=(.56,.20,.12),skb='cloth',dye=QND,trim='#c98a7a',**QL)
N['qn_pi']=f(qn,'#7a3f7a','qinb','pi',trou='#4a5a7a',skirt=(.56,.20,.12),dye=QND,trim='#c98a7a',**QL)
N['qn_xb']=f(qn,'#3f6a8a','qinb','xbow',trou='#8a7a5a',skirt=(.50,.20,.12),prodw='wood',quiver=2,dye=QND,trim='#a83a2e',lapelx=1,wrap5='#a89a84')
N['qn_rui']=f(qn,'#a83a2e','zeh','jian',hatc='#7a3428',shield='han',dev='cloud',devc='#e0d8c2',trou='#3f6a8a',shc5='#2f5a5a',skirt=(.56,.20,.12),dye=(QND[0],['#2f5a5a','#3f6a8a','#5b3a5a']),**QL)
N['qn_cav']=h(qn,'#4a7a52','pibian','rbow',guan=1,hatc='#5b3a2a',trou='#7a4a5a',quiver=2,skirt=(.62,.20,.26),shab='#a83a2e',horse='#5b2f16',boot=1,shoe5='boot',dye=QND,**C_(QL,paul=0))
N['qn_gen']=h(qn,'#5b3a6a','heguan','jianc',hatc='#1c1816',trou='#3f6a5a',skirt=(.50,.20,.26),cape='#1f1d24',gild=1,trim='#c2a23f',shab='#1f1d24',horse='#17110e',boot=1,shoe5='boot',**C_(QL,paul=0,lamc='#6b5648',lams=1.,lacec='#8a2f26'))
# ======== 赵 ========
ZL=D(body='lam',lamc='#6b6a66',lacec='#3a2a24',arms='cloth',paul=1,paulk='lam',skb='lam')
N['zo_ji']=f(zo,'#8a2f26','lamh','ji',trou='#4a4a5a',skirt=(.62,.20,.20),dye=ZOD,**ZL)
N['zo_dun']=f(zo,'#8a2f26','lamh','jian',shield='han',dev='cloud',devc='#c9b88a',trou='#5b2a22',skirt=(.62,.20,.20),tuftc='#a8281f',dye=(ZOD[0],['#5b2a22','#26313c','#4a3a2a']),**ZL)
N['zo_xb']=f(zo,'#6b5a3a','fut','xbow',hatc='#2c2420',trou='#4a4a5a',skirt=(.54,.16,.20),prodw='wood',quiver=2,lapelx=1,trim='#8a2f26',dye=ZOD)
N['zo_ha']=h(zo,'#a8562a','furcap','rbow',hatc='#8a2f26',furc='#4a3424',trou='#4a4a5a',quiver=2,lapelx=1,trim='#c2a23f',shab='#6b3a26',horse='#7a5230',boot=1,shoe5='boot',skirt=(.66,.20,.28),dye=ZOD)
N['zo_lan']=h(zo,'#8a2f26','lamh','lance0',trou='#4a4a5a',tuftc='#a8281f',shab='#3a2a24',horse='#4a2412',boot=1,shoe5='boot',skirt=(.66,.20,.28),dye=ZOD,**C_(ZL,skb='cloth'))
N['zo_gen']=h(zo,'#8a2f26','heguan','jianc',hatc='#1c1816',trou='#3a2a24',cape='#8a2f26',gild=1,trim='#c2a23f',shab='#c2a23f',horse='#c9c2ae',grey=1,boot=1,shoe5='boot',skirt=(.52,.20,.28),**C_(ZL,paul=0,lamc='#8f9092',lacec='#a8281f',skb='cloth'))
# ======== 罗马共和国 ========
SC=D(shield='scu',dev='rwing',devc='#d8c48a',rimc='#8a6a3a')
N['ro_vel']=f(ro,'#d8ccb0','wolf','jav',shield='rpar',dev='ringd',devc='#8a2a20',trou='#c9b88a',skirt=(.62,0,0),dye=(ROD_[0],['#c9b88a','#a88450','#8a2a20']))
N['ro_has']=f(ro,'#d8ccb0','monte','pila',crest='feath',crestc='#4a1f3a',body5='pect',skirt=(.60,0,0),dye=ROD_,greave=BZ,grv1=1,**SC)
N['ro_pri']=f(ro,'#d8ccb0','monte','pila',crest='feath',crestc='#4a1f3a',dye=ROD_,greave=BZ,grv1=1,**{**SC,'dev':'boar'},**MAIL)
N['ro_tri']=f(C_(ro,beard=1),'#d8ccb0','monte','dory',crest='tail',crestc='#1c1a19',dye=ROD_,greave=BZ,**{**SC,'dev':'spine'},**MAIL)
N['ro_all']=f(ro,'#e0d8c2','chalc','pila',crest='horn2',crestc='#e6dcc0',body5='pect3',belt='#b08544',bbelt=1,skirt=(.66,0,0),dye=ROD_,greave=BZ,trim='#8a2a20',**{**SC,'dev':'stripe'})
N['ro_equ']=h(ro,'#d8ccb0','boeo','lance0',crest='tail',crestc='#e0d8c2',shield='rpar',dev='ringd',devc='#e0d8c2',trou='#8a2a20',shab='#8a2a20',horse='#5b2f16',body='mail',skirt=(.62,.14,.28),dye=ROD_)
N['ro_gen']=h(ro,'#e0d8c2','chalc','glad',crest='comb',crestc='#8a1f1c',cape='#9a1f1c',gild=1,shab='#8a1f1c',horse='#c9c2ae',grey=1,shoe5='boot',boot5='#5b3a20',trim='#5b2a5a',**C_(MUSC,skirt=(.62,.14,.28)))
# ======== 迦太基 ========
N['ca_lib']=f(ca,'#a8442f','phryg','dory',shield='hop',dev='cres',devc='#e6dcc0',rimc=BZ,lincol='#ddd4bc',linb='#26406b',dye=CAD,**LINO,**GRV)
N['ca_sac']=f(ca,'#e0d8c2','chalc','dory',crest='comb',crestc='#e0d8c2',shield='hop',dev='palm',devc='#a8752e',trou='#e6e0d0',rimc=BZ,**MUSC,**GRV)
N['ca_ibe']=f(C_(ca,beard=0,hair='#241812'),'#e6e0d0','ibcap','soli',shield='thu',dev='rings',devc='#e6dcc0',trou='#8a2a20',belt='#b08544',bbelt=1,trim='#7a1f3a',trimw=1,skirt=(.64,0,0),dye=(['#e6e0d0'],['#8a2a20','#26313c','#a8752e','#5b2a1c']),boot5='#7a5a34',sword5='kopis')
N['ca_jav']=f(ca,'#cfc09a','bareh','jav',shield='num',dev='hide',devc='#6b4a2c',trou='#b89a64',skirt=(.66,0,0),barefoot=1,dye=(['#cfc09a','#a88450','#e0d8c2','#8f6b3e'],['#b89a64','#8a6a44','#ddd4bc']))
N['ca_num']=h(ca,'#cfc09a','bareh','jav',shield='num',dev='hide',devc='#6b4a2c',trou='#b89a64',noshab=1,shab='#8a6a44',horse='#8a8a86',grey=1,barefoot=1,skirt=(.72,.10,.24),dye=(['#cfc09a','#e0d8c2','#a88450'],['#b89a64','#8a6a44','#ddd4bc']))
N['ca_cav']=h(ca,'#e0d8c2','monte','lance0',crest='tail',crestc='#8a1f1c',shield='num',dev='cres',devc='#e6dcc0',trou='#26406b',cape='#26406b',shab='#a8442f',horse='#3a1f12',body='mail',shoe5='boot',boot5='#5b3a20',skirt=(.62,.14,.28),dye=CAD)
N['ca_gen']=h(ca,'#7a1f3a','chalc','kopisc',crest='comb',crestc='#7a1f3a',cape='#5b1f4a',capeb='#c2a23f',gild=1,shab='#5b1f4a',shabt=1,horse='#17110e',shoe5='boot',boot5='#5b3a20',**C_(MUSC,skirt=(.62,.14,.28)))
# ======== 塞琉古 ========
N['se_pha']=f(se,'#5b6a86','pilosf','pike',shield='sar',slung=1,dev='cresr',devc='#e6c67a',trou=BZ,shmet=1,lincol='#ddd4bc',linb='#26406b',dye=(['#5b6a86','#8a3a6a','#a8442f','#cfc09a'],['#a8752e','#b88a3c']),**LINO,**GRV)
N['se_arg']=f(se,'#8a2a5a','phryg','pike',hmet='#b9bcc0',crest='horn2',crestc='#8a2a5a',shield='sar',slung=1,dev='star',devc='#e6dcc0',trou='#b9bcc0',shmet=1,lincol='#8a2a5a',linb='#e0d8c2',**LINO,**D(greave='#b9bcc0'))
N['se_tho']=f(se,'#a8442f','pilosf','dory',hmet=IR,shield='thu',dev='bolt',devc='#e6dcc0',trou='#c9b88a',greave=BZ,dye=(['#a8442f','#5b6a86','#cfc09a','#6b7a4a'],['#c9b88a','#ddd4bc','#8a2a20','#26406b']),**MAIL)
N['se_cat']=h(se,'#8a2a5a','chalc','kontos',hmet='#b9bcc0',maskf=1,crest='comb',crestc='#8a2a5a',body='scale',scalec='#a8a9aa',arms='segarm',legs5='segleg',shab='#8a2a5a',horse='#3a1f12',bard=1,bardk='lam',lamc='#a8a9aa',skirt=(.64,.16,.28),skb='scale',shoe5='boot',boot5='#5b3a20')
N['se_aga']=h(se,'#26406b','boeo','lance0',hmet='#b9bcc0',crest='tail',crestc='#e0d8c2',cape='#26406b',capeb='#c2a23f',shab='#c2952a',horse='#c9c2ae',grey=1,shoe5='boot',boot5='#7a5a34',**C_(MUSC,skirt=(.62,.14,.28)))
N['se_gen']=h(se,'#5b1f4a','boeo','kopisc',crest='horn2',crestc='#e0d8c2',cape='#5b1f4a',capeb='#c2a23f',gild=1,shab='#c2a23f',shabt=1,horse='#17110e',shoe5='boot',boot5='#7a5a34',**C_(MUSC,skirt=(.62,.14,.28)))
# ======== 高卢 ========
TH=D(shield='thu',dev='swirl',devc='#e0cf9a')
N['ga_sw']=f(ga,'#7a5a34','limeh','celt',trou='#8a4a2a',plaid=1,ctk=1,skirt=(.72,0,0),scab=1,dye=GAD,**TH)
N['ga_nak']=f(ga,'#8a4a2a','limeh','gaes',body='nude',arms='bare',trou='#8a4a2a',plaid=1,nudesk=1,skirt=None,sword5='celt',scab=1,armlet=1,dye=GAD,**{**TH,'dev':'spine2'})
N['ga_sp']=f(ga,'#5b7a4a','bareh','framea',trou='#3f5a7a',plaid=1,skirt=(.68,0,0),dye=GAD,**{**TH,'dev':'bands'})
N['ga_jav']=f(C_(ga,stache=0,torc=None),'#c2a24a','bareh','jav',trou='#7a2a2a',plaid=1,skirt=(.70,0,0),shield='ide',dev='plain',devc='#e0cf9a',dye=GAD)
N['ga_cav']=h(ga,'#4a6a8a','monte','lance0',crest='tail',crestc='#8a2a20',body='mail',shield='ide',dev='swirl',devc='#e0cf9a',trou='#8a4a2a',plaid=1,shab='#6b7a3a',horse='#5b2f16',skirt=(.66,.16,.30),dye=GAD)
N['ga_gen']=h(ga,'#8a3a2a','monte','celtc',crest='horn2',crestc='#1c1a19',body='mail',trou='#3f5a7a',plaid=1,cape='#5b7a4a',capeb='#c2a23f',gild=1,shab='#8a3a2a',horse='#c9c2ae',grey=1,skirt=(.66,.16,.30))
# ======== 罗马帝国 ========
RC=D(shield='scr',dev='wings',devc='#e0c06a',rimc='#a8823c',trou='#9a2a1e')
N['ri_leg']=f(ri,'#a03a28','gallic','pila',hmet=IR,hmet2=BZ,apron5=1,dye=(RID[0],['#9a2a1e','#9a2a1e','#9a2a1e','#8f2a1e']),**RC,**SEG)
N['ri_pra']=f(ri,'#e0d8c2','chalc','pila',hmet=BZ,crest='comb',crestc='#7a1f1c',apron5=1,**{**RC,'trou':'#2a3350','dev':'wings2'},**C_(MAIL,body='scale',scalec='#a8a9aa',skb='cloth',mailsk=.78))
N['ri_aux']=f(ri,'#6b7a52','gallic','dory',hmet=BZ,shield='ide',dev='auxr',devc='#e0d8c2',trou='#2f4a6b',capri='#5b3a2a',apron5=1,dye=(['#6b7a52','#a8764a','#8f3022','#cfc09a'],['#2f4a6b','#8a2a20','#c2a23f','#3f6b4a']),**MAIL)
N['ri_arc']=f(C_(ri,beard=1,hair='#1a120d'),'#7a8a5a','cone5','rbow',hmet=BZ,quiver=2,arm5=9,body='mail',arms='cloth',armc='#7a8a5a',mailsk=.84,skirt=(.34,.02,.08),trim='#8a2a20',dye=(['#7a8a5a','#a8442f','#c9b88a','#5b6a86'],['#8a2a20']))
N['ri_cav']=h(ri,'#8f3022','gallic','lance0',hmet=IR,hmet2=BZ,shield='ide',dev='auxr',devc='#e0d8c2',trou='#2f5a4a',capri='#5b3a2a',body='mail',shab='#8a2a20',horse='#5b2f16',skirt=(.64,.14,.28),dye=(['#8f3022','#cfc09a','#6b7a52'],['#2f5a4a','#8a2a20','#2f4a6b']))
N['ri_gen']=h(ri,'#e0d8c2','chalc','glad',crest='comb',crestc='#9a1f1c',cape='#7a1f3a',gild=1,shab='#8a1f1c',shabt=1,horse='#c9c2ae',grey=1,shoe5='boot',boot5='#8a2a20',trim='#7a1f3a',**C_(MUSC,skirt=(.62,.14,.28)))
# ======== 帕提亚 ========
N['pa_cat']=h(pa,'#8a2f26','cone5','kontos',hmet=IR,body='scale',scalec='#8f9296',arms='segarm',legs5='trou',trou='#6a6d70',legsc='scale',skb='scale',avc5=1,shab='#8a2f26',horse='#3a1f12',bard=1,bardk='lam',lamc='#8f9296',skirt=(.62,.20,.28))
N['pa_ha']=h(pa,'#2f6a72','bareh','rbow',band='#e0d8c2',quiver=2,lapelx=1,trou='#8a6a2a',slvb='#c2952a',trim='#c2952a',shab='#7a3a2a',horse='#7a5230',dye=PAD,skirt=(.64,.20,.28))
N['pa_inf']=f(C_(pa,boot=0,shoe5='shoe'),'#6b5a3a','tiara5','dory',hatc='#8a7a5a',shield='spa',dev='hide2',devc='#5b3a20',trou='#7a3a2a',skirt=(.56,0,0),dye=PAD,trim='#c2952a')
N['pa_arc']=f(C_(pa,boot=0,shoe5='shoe'),'#8a7a4a','bareh','rbow',band='#a83a2a',quiver=2,trou='#5b3a5a',skirt=(.56,0,0),dye=PAD,trim='#a83a2a')
N['pa_gen']=h(pa,'#8a1f2c','cone5','glad',hmet=BZ,body='scale',scalec='#c2a24a',arms='cloth',armc='#8a1f2c',slvb='#c2a23f',trou='#3f5a86',cape='#8a1f2c',capeb='#c2a23f',gild=1,trim='#c2a23f',shab='#c2a23f',shabt=1,horse='#c9c2ae',grey=1,skirt=(.56,.20,.28))
# ======== 日耳曼 ========
HX=D(shield='hex',dev='bands',devc='#d8c48a')
N['de_fra']=f(de,'#6b5a40','suebi','framea',trou='#8a2a20',arm5=.14,skirt=(.72,0,0),brc='#5b5344',dye=(DED[0],['#8a2a20','#c9b88a','#26313c','#6b7a3a','#a8752e']),**HX)
N['de_clu']=f(de,'#5b5344','suebi','club',body='nude',arms='bare',nudesk=1,skirt=None,trou='#7a6a4e',shield='hex',dev='bands',devc='#1c1a19',shc5='#8a6a44',dye=(['#5b5344'],['#7a6a4e','#5b5344','#6b5a40']))
N['de_jav']=f(C_(de,beard=0),'#7a6a4e','suebi','jav',arm5=.10,trou='#c9b88a',skirt=(.74,0,0),brc='#6b5a44',dye=(DED[0],['#c9b88a','#8a6a44','#8a2a20']),**HX)
N['de_ret']=f(de,'#4a5a4a','suebi','celt',trou='#26313c',body='mail',arm5=.14,mailsk=.80,skirt=(.66,0,0),brc='#5b4a3a',scab=1,dye=(DED[0],['#26313c','#8a2a20','#a8752e']),**{**HX,'dev':'swirl'})
N['de_cav']=h(de,'#7a6a4e','suebi','jav',trou='#8a2a20',brc='#5b5344',shield='hex',dev='bands',devc='#d8c48a',noshab=1,shab='#5b4a34',horse='#6b4a2a',skirt=(.70,.12,.26),dye=(DED[0],['#8a2a20','#c9b88a','#26313c']))
N['de_gen']=h(de,'#5b2a22','monte','celtc',hmet=IR,crest='tail',crestc='#1c1a19',body='mail',trou='#4a4236',brc='#4a4236',cape='#4a3a2a',capef=1,gild=1,shab='#8a2a20',horse='#17110e',skirt=(.66,.12,.26))
# ======== 汉 ========
HL=D(body='lam',lamc='#46484c',lacec='#7a2a20',lams=1.15,arms='cloth',paul=1,paulk='lam')
N['ha_ji']=f(ha,'#8a2a20','lamh','jis',shield='han',dev='cloud',devc='#c9b88a',trou='#4a2a24',shc5='#26201e',skirt=(.56,.20,.14),tuftc='#a8281f',dye=(HAD[0],['#26201e','#5b1f1a','#3a2a24']),**HL)
N['ha_xb']=f(ha,'#8a2a20','zeh','xbow',hatc='#a83026',trou='#5b4a3a',skirt=(.52,.20,.14),prodw='wood',quiver=2,lapelx=1,trim='#26201e',dye=HAD,**{**HL,'paul':0})
N['ha_dao']=f(ha,'#8a2a20','lamh','hdao',shield='han',dev='beast',devc='#c2a23f',trou='#8a2a20',shc5='#8a2a20',skirt=(.56,.20,.14),dye=(HAD[0],['#8a2a20','#26201e']),**HL)
N['ha_cav']=h(ha,'#8a2a20','wubian','jih',hatc='#a83026',trou='#4a4236',shab='#26201e',horse='#5b2f16',boot=1,shoe5='boot',skirt=(.62,.20,.28),dye=HAD,**HL)
N['ha_ha']=h(ha,'#8a2a20','zeh','rbow',hatc='#a83026',quiver=2,lapelx=1,trim='#26201e',trou='#4a4236',shab='#7a2a20',horse='#7a4a26',boot=1,shoe5='boot',skirt=(.60,.20,.28),dye=HAD)
N['ha_gen']=h(ha,'#5b1f2c','heguan','hdaoc',hatc='#a83026',trou='#26201e',cape='#8a1f1c',gild=1,trim='#c2a23f',shab='#c2a23f',horse='#17110e',boot=1,shoe5='boot',skirt=(.52,.20,.28),**C_(HL,paul=0,lamc='#7a7c80',lams=.9,lacec='#8a2a20'))
# ======== 匈奴 ========
N['xn_ha']=h(xn,'#6b4a30','furcap','rbow',hatc='#5b3a26',furc='#7a5a3a',quiver=2,lapelx=1,trim='#b08a3a',trou='#5b4a34',shab='#5b3a26',horse='#7a5230',dye=XND)
N['xn_gd']=h(xn,'#7a3a26','furcap','rbow',hatc='#7a2a22',furc='#2c2018',quiver=2,lapelx=1,trim='#c2a23f',trou='#3f3a34',body='lam',lamc='#6b4a34',lacec='#2c1c14',arms='cloth',shab='#7a2a22',horse='#17110e',dye=XND)
N['xn_lan']=h(xn,'#4a5a6b','furcap','lance0',hatc='#4a4236',furc='#5b4028',lapelx=1,trim='#8a7352',trou='#5b4a34',body='lam',lamc='#5b4434',lacec='#c9b88a',arms='cloth',shab='#4a4236',horse='#6b4a2a',dye=XND)
N['xn_inf']=f(xn,'#5b5a44','furcap','rbow',hatc='#6b4a30',furc='#8a7352',quiver=2,lapelx=1,trim='#8a7352',trou='#4a4236',skirt=(.60,.16,.24),dye=XND)
N['xn_gen']=h(xn,'#8a2a20','furcap','hdaoc',hatc='#8a2a20',furc='#17120f',eagle5=1,lapelx=1,trim='#c2a23f',trou='#3f3a34',cape='#5b4028',capef=1,gild=1,shab='#c2a23f',horse='#c9c2ae',grey=1)
# ======== 战象、战车的乘员与挽马（beast.py / combine.py 用，不单独成兵种） ========
N['ca_el1']=f(ca,'#cfc09a','bareh','goad',trou='#b89a64',skirt=(.68,0,0),barefoot=1,trim='#8a2a20',dye=(['#cfc09a','#a88450','#e0d8c2','#a8442f'],['#b89a64']))
N['ca_el2']=f(ca,'#a8442f','bareh','jav',trou='#ddd4bc',skirt=(.66,0,0),barefoot=1,trim='#e0d8c2',dye=(['#a8442f','#cfc09a','#8a5a7a','#e0d8c2'],['#ddd4bc','#8a6a44']))
N['se_el1']=f(C_(se,hair='#120e0c',stache=1),'#e6e0d0','turban','goad',hatc='#e6dcc8',body='nude',arms='bare',nudesk=1,skirt=(.62,0,0),skc='#e6e0d0',trou='#e6e0d0',barefoot=1,belt='#8a2a20')
N['se_el2']=f(se,'#8a2a5a','phryg','jav',hmet=BZ,trou='#c9b88a',lincol='#ddd4bc',linb='#26406b',**LINO)
N['se_el3']=f(C_(se,beard=1),'#5b6a86','bareh','rbow',quiver=2,trim='#e0d8c2',band='#e0d8c2',skirt=(.66,0,0),trou='#c9b88a')
N['pe_chd']=f(pe,'#8a2f5a','chalc','whip',hmet=BZ,body5='scale',scalec='#a8792f',trou='#a83a2a',skirt=(.58,0,0),slvb='#c2952a',trim='#c2952a',zig='#e0d0a0',cuir=1)
N['se_chd']=f(se,'#5b2a5a','pilosf','whip',hmet='#b9bcc0',trou='#c9b88a',lincol='#ddd4bc',linb='#5b2a5a',**LINO)
N['qn_chd']=f(qn,'#4a7a52','zeh','whip',hatc='#7a3428',trou='#7a4a5a',skirt=(.56,.20,.12),skb='cloth',dye=QND,trim='#c98a7a',**QL)
N['qn_cha']=f(qn,'#7a3f7a','qinb','rbow',quiver=2,trou='#5b6a4a',skirt=(.56,.20,.12),skb='cloth',dye=QND,trim='#c98a7a',**QL)
N['qn_chj']=f(qn,'#a83a2e','qinb','jih',trou='#4a5a7a',skirt=(.56,.20,.12),skb='cloth',dye=QND,trim='#c98a7a',**QL)
N['zo_chd']=f(zo,'#8a2f26','fut','whip',hatc='#2c2420',trou='#4a4a5a',skirt=(.60,.20,.20),dye=ZOD,**ZL)
N['zo_cha']=f(zo,'#3f5a7a','lamh','rbow',quiver=2,trou='#6b5a44',skirt=(.60,.20,.20),dye=ZOD,**ZL)
N['zo_chj']=f(zo,'#8a2f26','lamh','jih',trou='#4a4a5a',skirt=(.62,.20,.20),dye=ZOD,**ZL)
N['ga_chd']=f(C_(ga,torc=None),'#5b7a4a','bareh','whip',trou='#8a4a2a',plaid=1,skirt=(.70,0,0),dye=GAD)
N['ga_chw']=f(ga,'#8a3a2a','monte','jav',crest='tail',crestc='#1c1a19',shield='ide',dev='swirl',devc='#e0cf9a',trou='#3f5a7a',plaid=1,dye=GAD,**MAIL)
for a_,h1_,h2_,k_ in(('qn','#4a2412','#2a1710',{}),('zo','#6b3a1a','#3a1f12',{}),('pe','#5b2f16','#3a1f12',dict(bard='cf',bardk='lam',lamc='#b08544')),('se','#3a1f12','#6b3a1a',dict(bard='cf',bardk='lam',lamc='#a8a9aa')),('ga','#6b4a2a','#8a6a44',{})):
    N[a_+'_h1']=h(C_(B5),'#7a5a34','bareh','glad',horse=h1_,draft=1,**k_); N[a_+'_h2']=h(C_(B5),'#7a5a34','bareh','glad',horse=h2_,draft=1,**k_)
N['ga_h2'].update(grey=1)
def apply(C,G):
    import eracfg2 as E
    for k,c in N.items():
        for a in('pter','crestc','skirt','torc'):
            if c.get(a,0) is None: c.pop(a)
        if c.get('shield'): c['shp']='cl'; c.setdefault('shc',(c.get('shc5') or c['trou'],c.get('devc','#e0d8c2')))
        if c.get('body') in('lam','mail','scale') and c['type']=='med': c.setdefault('arms','cloth')
        if c.get('body') in('scale','nude'): c['body5']=c['body']; c['body']='cloth'
        if c.get('arms') in('segarm','bare'): c['arms5']=c['arms']; c['arms']='cloth'
        if c.get('skb')=='scale': c['skb']='cloth'; c['sksc']=1
        c.setdefault('skb','cloth'); c.setdefault('armc',c['coat'])
        if c.get('mount') and c['legs5']=='bare' and not c.get('boot'): c.setdefault('skirt',(.66,.14,.28))
    C.update(N); G['NEW5']=list(N); Z=1024
    json.dump(dict(bare=[k for k,c in N.items() if c['legs5']=='bare' or c.get('body5')=='nude' or c.get('arm5',9)<1 or c.get('arms5')=='bare'],beard={k:c['hair'] for k,c in N.items() if c.get('beard')},keepf=__import__('eracfg6').KEEPF),open(os.path.dirname(os.path.abspath(__file__))+'/cl.json','w')) if not os.path.exists(os.path.dirname(os.path.abspath(__file__))+'/cl.json') or os.environ.get('CLJ') else 0
HATD5={'corinth':(.19,.13),'chalc':(.18,.12),'phryg':(.22,.12),'pilosh':(.23,.12),'pilosf':(.18,.12),'boeo':(.17,.15),'monte':(.20,.12),'gallic':(.17,.13),'lamh':(.18,.12),'qinb':(.18,.10),'heguan':(.24,.13),'zeh':(.15,.12),'wubian':(.22,.13),'suebi':(.12,.11),'limeh':(.16,.12),'cone5':(.25,.12),'tiara5':(.17,.13),'bareh':(.10,.10),'ibcap':(.14,.12),'pibian':(.14,.11)}
# ---------- 组装 ----------
def extra(A,c):
    """build2 里在下摆之后调用：收细裸臂裸腿、皮条裙、胫甲、肩片、剑鞘"""
    import era5 as E
    ar=c.get('arm5',9); bare=c.get('arms5')=='bare'; leg=0 if c['legs5']!='bare' else (.9 if not c.get('skirt') else 1.2)
    E.slim(A,0. if bare else (ar if ar<1 else None),leg)
    if c.get('body5')=='nude':
        for p in A:
            if p.name=='torso': V=p.V.copy(); n=normals(V,p.F); e,bv=bound(p.F); S=smooth(V,p.F,5,.5,bv); k=np.clip((V[:,1]-1.0)/.03,0,1)[:,None]; p.V=V+(S-V)*.6*k-n*.0125*k
    if c.get('greave'): A+=[p for p in E.greaves(A)] if not c.get('grv1') else [p for p in E.greaves([q for q in A if q.name!='legR']+[q for q in A if q.name=='legR'])]
    if c.get('pter'): A+=E.pter(c.get('pterl',.735 if not c.get('mount') else .77))
    if c.get('slv'): A+=E.sleevep()
    if c.get('epom'): A+=E.epom(A,-84 if not c.get('cape') else -22)
    if c.get('paul5'): A+=E.segsh(A)
    if c.get('scab'): A+=E.scab5(.72,.024,-1)
    elif c['arm'] in('pila','soli','gaes','dory','jav') and c.get('sword5')!='celt' and not c.get('mount') and c.get('body5')!='nude' and (c['arm'] in('pila',) or c.get('greave')): A+=E.scab5(.50,.026,-1 if c['arm']=='pila' else 1)
    return A
def weap(c):
    import era5 as E,era2 as E2; a=c['arm']; sw={'kopis':lambda:E.kopis(),'celt':lambda:E.gladius(.72,.024,0,'cel')}.get(c.get('sword5'),lambda:E.gladius())
    J=E.joinp; M={'goad':E.goad,'whip':E.whip,'dory':lambda:E.dory(),'framea':E.framea,'lance0':lambda:E.dory(-.98,1.52,.22,.022,.0125),'jav':E.jav5,'jis':lambda:E.ji5(-.80,1.15),'pila':lambda:J(E.pilum()+sw()),'soli':lambda:J(E.soliferro()+sw()),'gaes':lambda:J(E.javr()+sw()),'glad':lambda:E.gladius(),'kopis':E.kopis,'kopisc':lambda:E.kopis(.60),'celt':lambda:E.gladius(.72,.024,0,'cel'),'celtc':lambda:E.gladius(.74,.024,0,'cel'),'jian':lambda:E.gladius(.70,.018,0,'jian'),'jianc':lambda:E.gladius(.78,.018,0,'jian'),'hdao':lambda:E.gladius(.72,.017,-.02,'ring'),'hdaoc':lambda:E.gladius(.76,.017,-.02,'ring'),'club':E.club5,'sag':E.sagaris,'pi':E.pi5,'ji':lambda:E.ji5(),'kontos':E.kontos,'jih':lambda:E.ji5(-.95,1.62)}
    if a=='glad' and c.get('mount') and c['hair']!='#33241a': return E.gladius(.62,.021,0,'gre')
    return M[a]() if a in M else None
# ---------- 上色 ----------
def gear5_(g,c):
    gear5b_(g,c)
    if os.environ.get('DBGP'):
        import colorsys
        for i,n in enumerate(sorted({p.name for p in g['parts']})): h_=(i*.381966)%1; col=np.array(colorsys.hsv_to_rgb(h_,.9 if i%2 else .55,1. if i%3 else .6)); g['put'](g['mk'](n),col,1.); print(n,(col*255).astype(int))
def gear5b_(g,c):
    from eracfg import skinhex; from eracfg2 import fab
    mk,put,ed,cloth,hx,ss,dots,seg,fbm=[g[k] for k in('mk','put','ed','cloth','hx','ss','dots','seg','fbm')]; x,y,z,P,N,H,ax,fr,mid,fine,big,xx,yy,parts=[g[k] for k in('x','y','z','P','N','H','ax','fr','mid','fine','big','xx','yy','parts')]; S1=lambda a:a[...,None]; T=mk('torso'); lg=mk('legL','legR'); sh=mk('shoeL','shoeR'); gold=hx('#b8923f'); scr=S1(1+.06*fine+.14*big+.12*mid); sk=hx(skinhex(c.get('sk5','#b98668')))
    SK=lambda m,a=1.,k=1.:put(m,sk*k*S1(1+.05*fine+.09*mid),a,rough=.56,metal=0)
    def uv(n):
        p=[q for q in parts if q.name==n]
        if not p or getattr(p[0],'rect',None) is None: return None
        X,Y,w,h_=p[0].rect; return (xx-X)/w,(yy-Y)/h_
    def met(m,col,a=1.,r=.33): put(m,hx(col)*scr,a,rough=r,metal=1.)
    def scale(m,u_,v_,col,s=1.): # 鳞甲
        rh=.020*s; rw=.017*s; row=np.floor(v_/rh); f=(v_/rh)%1; q=((u_/rw)+.5*(row%2))%1-.5; e=f-.62-.38*np.sqrt(np.clip(1-(q*2)**2,0,1)); put(m,hx(col)*scr*S1(.70+.45*f),1.,rough=.36,metal=1.); put(m,hx(col)*.18,ed(np.minimum(np.abs(e)*rh,(.5-np.abs(q))*rw)-.0009,.0012),h=-1.4); H[:]=H+m*f*1.6
    uT=np.arctan2(x,z+.01)*.15
    # ---- 躯干 ----
    b5=c.get('body5'); cu=mk('cuirass'); nk,_=g['neckm'](T,x,y,z); SK(nk) if not c.get('focale') and not c.get('lapelx') else 0
    if c.get('focale'): fo=np.sin(y*520+x*60); put(nk|(T&(y>1.365)&(np.hypot(x,z-.018)<.088)),hx(c['focale'])*S1(1+.14*fo+.08*mid),1.,rough=.93,h=1.4)
    if b5 is None and c['type']=='med' and c.get('body')=='cloth' and not c.get('lapelx') and not c.get('cuir'): # 圆领口略敞
        SK(T&(np.hypot(x*1.05,(y-1.43)*1.0)<.080)&fr&(y>1.355))
    if c.get('trim') and c['legs5']=='bare' and c.get('body')=='cloth' and not c.get('cuir') and b5 is None: put(T&fr&(ax<.030)&(y>1.20)&(y<1.352),cloth(c['coat']),1.,rough=.93)
    if b5=='nude':
        m=T|((lg)&(y>.93)); SK(T); t_=T&fr; dk=sk*.60; put(t_,dk,np.clip(np.exp(-(ax/.0055)**2)*(y>1.04)*(y<1.33)*.45+np.exp(-((y-1.243+.33*np.clip(ax-.03,0,1))/.009)**2)*(ax<.125)*(ax>.008)*.5,0,1),rough=.56,h=-.8); put(t_,dk,np.clip(sum(np.exp(-((y-b)/.0065)**2) for b in(1.185,1.135,1.085))*(ax<.055)*.30+np.exp(-((ax-.062)/.008)**2)*(y>1.04)*(y<1.21)*.28,0,1),h=-.6); put(t_,sk*.52,ed(np.hypot(ax-.078,y-1.266)-.0085,.004)*.7); put(t_,sk*.35,ed(np.hypot(x,y-1.058)-.0055,.003)*.8); put(T&~fr,dk,np.exp(-(ax/.007)**2)*(y<1.36)*.4,h=-.8)
        put(T,cloth(c['trou']),ed(y-.995,.003),rough=.93,h=1.); put(T,hx(c['belt'])*S1(1+.2*mid),ed(np.abs(y-1.002)-.014,.002),rough=.6,h=1.8); put(T&fr,gold,ed(np.maximum(ax-.018,np.abs(y-1.002)-.013),.0015),rough=.35,metal=1.,h=1.2)
    if b5=='scale': scale(T,uT,1.45-y,c['scalec'],1.25); put(T,hx(c['belt'])*S1(1+.2*mid),ed(np.abs(y-1.010)-.0145,.002),rough=.6,metal=0,h=1.8); put(T&fr,gold,ed(np.abs(np.hypot(x-.02,y-1.010)-.013)-.003,.0012),rough=.35,metal=1.,h=1.2)
    if c.get('body')=='mail' and c.get('mailsk'): fab(g,T&(y<1.03),'mail','#000000',uT*1.13,1.-y,c); put(T,hx(c['belt'])*S1(1+.2*mid),ed(np.abs(y-1.012)-.0145,.002),rough=.6,metal=0,h=1.8); put(T&fr,gold,ed(np.abs(np.hypot(x-.01,y-1.012)-.014)-.003,.0012),rough=.35,metal=1.,h=2.)
    if c.get('body')=='mail': # 锁甲肩部加厚的一层，前面一副搭扣
        e=np.maximum(np.abs(ax-.075)-.040,1.262-y); m=T&(y<1.42)&((fr)|(y>1.30)); put(T,hx('#6b4a2c'),ed(np.abs(e)-.0035,.0015)*m*(c.get('mount') is None or 1),rough=.7,metal=0,h=1.); put(T&fr,gold,ed(np.maximum(ax-.045,np.abs(y-1.287)-.0045),.0015)+ed(np.hypot(ax-.046,y-1.287)-.008,.0015),rough=.35,metal=1.,h=2.)
    if b5=='lino':
        lc=hx(c['lincol']); bd=hx(c['linb']); m=cu|mk('epom'); put(m,lc*S1(1+.08*mid+.06*fine),1.,rough=.86,metal=0); put(cu,lc*.62,ed(np.abs(ax-.0)-.0012,.001)*(~fr)*0+ed(np.abs(np.abs(x-.115)-.0)-.0016,.0012)*fr*.8,h=-.8)
        for y0,w in((1.004,.010),(1.112,.006),(1.150,.006)): put(cu,bd,ed(np.abs(y-y0)-w,.0015),rough=.85,h=.6)
        kx=np.abs(((uT*26)%1)-.5); put(cu,bd,ed(np.minimum(np.maximum(np.abs(y-1.131)-.0095,np.abs(kx-.25)-.10),np.maximum(np.abs(y-1.131)-.0025,kx-.5)),.02 if 0 else .003)*(np.abs(y-1.131)<.011)); scm=cu&(y>1.030)&(y<1.100); scale(scm,uT,1.1-y,c.get('linm',BZ),.95) if not c.get('nosc') else 0
        put(cu,hx('#6b4a2c'),ed(np.abs(y-1.203)-.004,.0015)*fr,rough=.7,h=1.5); put(cu&fr,hx('#6b4a2c'),ed(np.minimum(np.abs(x-.012-.6*(y-1.203)),np.abs(x+.012+.6*(y-1.203)))-.0028,.0012)*(y>1.16)*(y<1.225),h=1.5)
        ep=mk('epom')
        for p_ in [q for q in parts if q.name=='epom']: X_,Y_,w_,h__=p_.rect; eu=((xx-X_)/w_,(yy-Y_)/h__); ep=mk('epom')&(eu[0]>-.02)&(eu[0]<1.02); put(ep,bd,ed(np.minimum(eu[0],1-eu[0])-.085,.02)+ed(np.minimum(eu[1],1-eu[1])-.035,.01),rough=.85,h=.6); put(ep,hx(BZ),ed(np.hypot((eu[0]-.5)*.7,(eu[1]-.90)*2.6)-.13,.03),rough=.35,metal=1.,h=1.6)
    if b5=='musc':
        mc=c.get('muscol',BZ if not c.get('gild') else '#c2a04e'); met(cu,mc); d=np.zeros_like(x); F_=cu&fr; ln=lambda q,w:np.exp(-(q/w)**2)
        pec=ln(y-1.232+.42*np.clip(ax-.02,0,1)**1.0-.10*np.clip(.05-ax,0,1),.0075)*(ax<.13); mid_=ln(ax,.0055)*(y>1.02)*(y<1.335); ab=sum(ln(y-b-.10*ax,.0055) for b in(1.183,1.136,1.090))*(ax<.058); sd=ln(ax-.064-.10*np.clip(1.15-y,0,1),.007)*(y>1.02)*(y<1.215); il=ln(y-1.030-1.0*np.clip(ax-.045,0,1),.007)*(ax>.035)*(ax<.12); L_=np.clip(pec+mid_*.8+ab*.7+sd*.7+il*.8,0,1); put(F_,hx(mc)*.30,L_*.62,h=-2.4); put(F_,hx(mc)*1.25,np.clip(np.exp(-(np.hypot(ax-.066,y-1.285)/.034)**2)+sum(np.exp(-(np.hypot(ax-.030,y-b)/.017)**2) for b in(1.207,1.159,1.112,1.066)),0,1)*.35,h=1.4); put(F_,hx(mc)*.5,ed(np.hypot(ax-.082,y-1.262)-.006,.002),h=1.6); put(F_,hx(mc)*.25,ed(np.hypot(x,y-1.050)-.005,.002),h=-2.)
        put(cu&~fr,hx(mc)*.32,np.clip(ln(ax,.006)*(y<1.36)+ln(y-1.255-.5*(ax-.06),.007)*(ax>.03)*(ax<.12)*.8,0,1)*.6,h=-2.); rim=ed(np.abs(y-1.000)-.007,.002)+ed(np.abs(np.hypot(x,(y-1.415))-.112)-.005,.002)*fr; put(cu,hx(mc)*1.18,np.clip(rim,0,1),h=2.)
        if c.get('gild'): put(cu,hx('#7a1f1c'),ed(np.abs(y-1.120)-.013,.002),rough=.8,metal=0,h=1.6); put(cu&fr,hx('#7a1f1c'),ed(np.minimum(np.abs(np.hypot(ax-.022,y-1.120)-.016),9)-.005,.002),rough=.8,metal=0,h=2.)
    if b5=='seg':
        ir=c.get('segc',IR); met(cu,ir); v=(y-1.0)/.0365; f_=v%1; bn=cu&(y<1.225); put(bn,hx(ir)*1.12,np.clip(f_-.55,0,1)*.9,h=0); put(bn,hx('#0d0d0e'),ed(np.minimum(f_,1-f_)*.0365-.0016,.0012),rough=.6,h=-2.6); H[:]=H+bn*(1-f_)*2.6; put(bn,hx('#0d0d0e'),ed(ax-.0016,.001)*fr,h=-2.); put(bn&fr,gold,ed(np.maximum(np.abs(ax-.017)-.0085,np.abs(f_-.5)*.0365-.006),.0012),rough=.4,metal=1.,h=1.6)
        up=cu&(y>=1.225); put(up,hx('#0d0d0e'),ed(np.minimum(ax,np.abs(y-1.300))-.0014,.001)+ed(np.abs(y-1.225)-.0022,.001),h=-2.4); put(up&fr,gold,ed(dots(x,y,[(s*q,b) for s in(-1,1) for q in(.022,.082) for b in(1.245,1.283,1.322)],.0075)-1,.15)+ed(np.maximum(ax-.020,np.abs(y-1.262)-.007),.0012),rough=.38,metal=1.,h=1.8)
        up=T&(y>1.01)&((np.hypot(x,z-.018)>.090)|(y<1.34)); met(up,ir); put(up,hx('#0d0d0e'),ed(np.abs(((np.abs(z+.01)/.052)%1)-.5)*.052-.0016,.001)+ed(np.abs(ax-.108)-.0016,.001),h=-2.4)
        pl=mk('paul'); met(pl,ir)
        for s in 'LR': q=RJ[BI['uarm'+s]]; e_=RJ[BI['farm'+s]]; d_=(e_-q)/np.linalg.norm(e_-q); t=((P-q)@d_+.10)/.043; f2=t%1; m=pl&(x*(1 if s=='L' else -1)>0); put(m,hx('#0d0d0e'),ed(np.minimum(f2,1-f2)*.043-.0017,.0012),rough=.6,h=-2.6); H[:]=H+m*(1-f2)*2.4; put(m,gold,ed(np.hypot((f2-.5)*.043,z-q[2]-.055)-.0055,.0015),rough=.38,metal=1.,h=1.6)
    if b5 in('pect','pect3'): # 护心镜
        pts=[(0,1.195)] if b5=='pect' else [(-.050,1.232),(.050,1.232),(0,1.145)]; sq=np.maximum(ax-.082,np.abs(y-1.200)-.082); d=sq if b5=='pect' else np.min([np.hypot(x-a,y-b)-.050 for a,b in pts],0)
        for a,b in(((-.085,1.40),(-.075,1.20)),((.085,1.40),(.075,1.20)),((-.17,1.17),(.17,1.17))): put(T,hx('#6b4a2c')*S1(1+.2*mid),ed(seg(x,y,a,b)-.014,.002),rough=.65,h=1.6)
        met(T&(d<.001),BZ); put(T,hx(BZ)*scr,ed(d,.0015),rough=.33,metal=1.,h=3.2); put(T,hx(BZ)*.42,ed(np.abs(d+.010)-.0014,.001),h=-1.); 
        if b5=='pect3': put(T,hx(BZ)*.42,ed(np.abs(d+.030)-.0014,.001),h=-1.)
        else: put(T&fr,hx(BZ)*.42,ed(np.abs(np.hypot(x,y-1.2)-.045)-.0016,.001)+ed(np.abs(np.hypot(x,y-1.2)-.028)-.0016,.001),h=-1.)
    if c.get('lams') and c.get('body')=='lam': # 大片革甲/铁甲：重画一遍，片子更大
        s_=c['lams']; lc=hx(c['lamc']); la=hx(c['lacec']); u_=uT; v_=(1.45-y); rh,rw=.036*s_,.026*s_; f_=(v_/rh)%1; q=np.abs((u_/rw)%1-.5); lr=lc.mean()<.33; m=T&(y<1.40); put(m,lc*scr*S1(.80+.32*f_),1.,rough=.52 if lr else .38,metal=.25 if lr else 1.); put(m,lc*.25,ed((.5-q)*rw-.0012,.001)+ed(np.minimum(f_,1-f_)*rh-.0013,.001),h=-2.2); put(m,la,ed(np.minimum(np.hypot((q-.25)*rw,(f_-.24)*rh),np.hypot((q-.25)*rw,(f_-.76)*rh))-.0030,.0012),rough=.8,metal=0,h=1.6); H[:]=H+m*f_*1.6
        put(m,cloth(c['trim'] if c.get('trim') else c['coat']),ed(np.abs(y-1.395)-.006,.002)); put(T,hx(c['belt'])*S1(1+.2*mid),ed(np.abs(y-1.050)-.0125,.002),rough=.6,metal=0,h=1.8); put(T&fr,hx('#a8a08a'),ed(np.maximum(np.abs(x-.006)-.022,np.abs(y-1.050)-.0055),.0015),rough=.4,metal=1.,h=1.6)
        pl=mk('paul'); 
        if pl.any(): u2=np.arctan2(z,ax-.13)*.10; v2=np.hypot(ax-.13,y-1.42); rh2,rw2=.030*s_**.5,.026*s_**.5; f_=(v2/rh2)%1; q=np.abs((u2/rw2)%1-.5); put(pl,lc*scr*S1(.80+.32*f_),1.,rough=.52 if lr else .38,metal=.25 if lr else 1.); put(pl,lc*.25,ed((.5-q)*rw2-.0012,.001)+ed(np.minimum(f_,1-f_)*rh2-.0013,.001),h=-2.2); put(pl,la,ed(np.hypot((q-.25)*rw2,(f_-.5)*rh2)-.0030,.0012),rough=.8,metal=0,h=1.6)
    if c.get('exomis'): SK(T&(x<-.02)&(y>1.405+.62*(x+.02)-.0)&(y>1.16)); put(T,cloth(c.get('trim','#8a2a20')),ed(np.abs(y-1.405-.62*(x+.02))-.005,.002)*(x<-.02)*(y>1.16),rough=.9)
    if c.get('ctk') : # 花格外衣
        k1=np.abs(((uT*13)%1)-.5); k2=np.abs(((y*13)%1)-.5); put(T,cloth(c['coat'])*.62,ed(.12-(.5-k1)*1.+0,.03)*0+np.clip(ed(k1-.09,.03)+ed(k2-.09,.03),0,1)*.6,h=.3); put(T,cloth('#d8c48a'),np.clip(ed(np.abs(k1-.27)-.015,.02)+ed(np.abs(k2-.27)-.015,.02),0,1)*.6)
    if c.get('torc') and b5!='seg': r=np.hypot(x,(y-1.402)*1.0); tq=np.hypot(x*1.0,z-.018); put(T|mk('head'),hx(c['torc'])*S1(1+.35*np.sin(np.arctan2(x,z)*70)),ed(np.abs(y-1.408+.35*np.clip(z-.02,0,.1))-.0058,.0015)*(tq<.115),rough=.32,metal=1.,h=3.5)
    if c.get('bbelt'): put(T,hx(BZ)*scr,ed(np.abs(y-1.010)-.026,.002),rough=.35,metal=1.,h=2.); put(T,hx(BZ)*.4,ed(np.abs(np.abs(y-1.010)-.019)-.0014,.001),h=-1.)
    if b5!='nude' and c['arm'] in('pila','soli','glad','celt') and not c.get('mount'): d=np.where(fr,seg(x,y,(.095,1.41),(-.165,1.02)),seg(x,y,(.085,1.42),(-.16,1.02))); put(T|cu,hx('#4a2f1c')*S1(1+.2*mid),ed(d-.0115,.0015)*(y>1.02)*(y<1.40),rough=.65,metal=0,h=2.2)
    if c.get('ros'): qx=(uT/.034)%1-.5; qy=((y)/.034)%1-.5; m=T&(y>1.03)&(y<1.36); put(m,hx('#e6dcc0'),ed(np.hypot(qx,qy)*.034-.0085,.0015)*.95); put(m,hx('#2f5a7a'),ed(np.hypot(qx,qy)*.034-.0045,.0012))
    if c.get('slvb') and T.any() and b5!='scale': put(T&fr,cloth(c['slvb']),ed(ax-.020,.002)*(y<1.40),rough=.88,h=.6)
    # ---- 胳膊 ----
    ar=c.get('arm5',9); BR_=c.get('arms5')
    for s in 'LR':
        a=mk('arm'+s); q=RJ[BI['uarm'+s]]; e_=RJ[BI['farm'+s]]; w_=RJ[BI['hand'+s]]; d1=(e_-q)/np.linalg.norm(e_-q); d2=(w_-e_)/np.linalg.norm(w_-e_); L=np.linalg.norm(e_-q); Lf=np.linalg.norm(w_-e_); t1=(P-q)@d1; t2=(P-e_)@d2; t=np.where((t1<L)&(t2<0),t1,L+np.maximum(t2,0)); an=np.arctan2(z-q[2],y-q[1])
        if BR_=='bare': SK(a); put(a,hx('#8a5a40'),0)
        elif BR_=='segarm': f_=(t/.026)%1; met(a,c.get('scalec',IR)); put(a,hx('#101011'),ed(np.minimum(f_,1-f_)*.026-.0014,.001),h=-2.4); H[:]=H+a*(1-f_)*2.2
        elif ar<1: put(a,cloth(c['coat']),1.,rough=.93,metal=0) if b5!='x' else 0; SK(a,ed(-(t-ar),.0025)); put(a,cloth(c.get('trim') or c['coat'])*(1. if c.get('trim') else .7),ed(np.abs(t-ar+.007)-(.006 if not c.get('trimw') else .012),.002)*(t<ar+.002),rough=.9,h=.6)
        elif c.get('slvb'): b_=cloth(c['slvb']); put(a,b_,ed(np.abs(t-(L+Lf-.028))-.018,.002),rough=.88,h=.6); put(a,b_,ed(np.abs(np.abs(an-1.2)-.0)-.16,.03)*(t<L+Lf-.05),rough=.88,h=.5)
        if c.get('armlet') and ar!=9 or c.get('armlet'): put(a,gold,ed(np.abs(t-.12)-.007,.0015)+ed(np.abs(t-(L+Lf-.02))-.007,.0015),rough=.32,metal=1.,h=2.5)
        if c.get('exomis') and s=='R': SK(a)
    if (c.get('body')=='mail' and c.get('arms')!='mail') or (b5=='scale' and not c.get('paul')): 
        lim=.176-.05*np.clip((1.36-y)/.12,0,1)*0; out=T&(ax>lim)&(y>1.20); put(out,cloth(c['coat'] if ar<9 or not c.get('armc') else c['armc']),1.,rough=.93,metal=0); am=mk('armL','armR')&(ax<=lim)&(y>1.27)
        (scale(am,uT,1.45-y,c['scalec'],1.25) if b5=='scale' else fab(g,am,'mail','#000000',uT*1.13,1.-y,c)); put(T|mk('armL','armR'),hx('#6b4a2c'),ed(np.abs(ax-lim)-.0035,.0015)*(y>1.24),rough=.7,metal=0,h=1.2)
    # ---- 腿 ----
    hem=c['skirt'][0] if c.get('skirt') else 1.; L5=c['legs5']; al=np.arctan2(x-np.sign(x)*.095,z)
    if L5=='bare':
        m=lg&(y<hem+.045) if not c.get('mount') else lg&(y<.715); SK(m); put(lg&(y>.715),cloth(c['skc']),1.,rough=.93,metal=0); put(lg,cloth(c.get('trim') or c['skc'])*(1. if c.get('trim') else .7),ed(np.abs(y-.722)-.009,.002),rough=.9,h=.8); put(m,sk*.62,np.clip(np.exp(-((y-.468)/.010)**2)*.35+np.exp(-((y-.520)/.012)**2)*.22,0,1)*(z>.02),h=-.4); put(m,hx('#7a6448'),ss(.30,.05,y)*.28*(.6+.8*fbm(xx*90,yy*90,3,s=23)),rough=.9)
        if c.get('mount') and c.get('skirt'): sx=np.where(x>0,1,-1); m_=lg&(y>max(.74,hem+.02))&(N[...,0]*sx-.45*np.clip(N[...,2],0,1)>.10); put(m_,cloth(c['skc']),1.,rough=.93,metal=0); put(lg&(y>.93),cloth(c['skc']),1.,rough=.93,metal=0)
    elif L5=='segleg': f_=(y/.034)%1; met(lg,c.get('scalec',IR)); put(lg,hx('#101011'),ed(np.minimum(f_,1-f_)*.034-.0016,.001),h=-2.4); H[:]=H+lg*f_*2.2
    else:
        tc=c['brc'] if c.get('brc') else c.get('capri') or c['trou']; 
        if c.get('legsc'): scale(lg,al*.075,1.-y,c['scalec'],1.1)
        else:
            m=lg if c.get('mount') or not c.get('skirt') else lg&(y<hem+.045); put(m,cloth(tc),1.,rough=.93,metal=0); fd=fbm(x*22+z*14,y*26,4,s=17)-.5; H[:]=H+m*fd*1.6; g['C'][:]=g['C']*(1+m[...,None]*np.clip(fd*.5,-.2,.16)[...,None])
            if c.get('plaid'): k1=np.abs(((al/(2*np.pi)*8)%1)-.5); k2=np.abs(((y*15)%1)-.5); put(m,cloth(tc)*.55,np.clip(ed(k1-.12,.04)+ed(k2-.12,.04),0,1)*.62); put(m,cloth('#d8c48a'),np.clip(ed(np.abs(k1-.30)-.022,.02)+ed(np.abs(k2-.30)-.020,.02),0,1)*.72)
            if c.get('zig'): zz=np.abs(((al/(2*np.pi)*9)%1)-.5)*.055; r_=(y+zz)/.062; f_=np.abs(r_%1-.5); put(m,cloth(c['zig']),ed(np.abs(f_-.25)-.055,.02)*.95,rough=.9)
            if c.get('capri'): SK(lg&(y<.44)); put(lg,cloth(tc)*.7,ed(np.abs(y-.447)-.007,.002),h=1.)
            if c.get('wrap5') and not c.get('boot'): w=(y*15+al/(2*np.pi))%1; m2=lg&(y<.455)&(y>.07); put(m2,cloth(c['wrap5']),1.,rough=.95); put(m2,hx(c['wrap5'])*.5,ed(w-.10,.06),h=-1.6); put(lg,hx('#6b3a30'),ed(np.abs(y-.448)-.009,.002)+ed(np.abs(y-.10)-.008,.002),h=1.)
            if c.get('mount') and c.get('skirt'): sx=np.where(x>0,1,-1); m_=lg&(y>max(.74,hem+.02))&(N[...,0]*sx-.45*np.clip(N[...,2],0,1)>.28); put(m_,cloth(c['skc']),1.,rough=.93,metal=0)
            put(m,hx('#5b4a34'),ss(.34,.05,y)*.35*(.5+.9*fbm(xx*110,yy*110,3,s=23)),rough=.95)
    hp=lg&(y>.90) if b5!='nude' and not c.get('mount') else lg&(y>2)
    if hp.any():
        ub=np.arctan2(x,z+.006)*.17
        if b5=='scale' or c.get('sksc'): scale(hp,ub,1.2-y,c['scalec'],1.25)
        elif c.get('body')=='mail': fab(g,hp,'mail','#000000',ub,1.-y,c)
        elif c.get('body')=='lam' and c.get('skb')=='lam': fab(g,hp,'lam','#000000',ub,1.-y,c)
        elif c.get('body')=='lam' and c.get('lams'): put(hp,hx(c['lamc'])*scr*.9,1.,rough=.5,metal=.3)
        elif c.get('pter'): put(hp,hx(c['pter'])*S1(1+.1*mid),1.,rough=.85,metal=0)
        else: put(hp,cloth(c['skc']),1.,rough=.93,metal=0)
    # ---- 脚 ----
    s5=c['shoe5']; leat=hx('#5b3a20')*S1(1+.35*mid); fa=lg|sh
    if s5 in('sandal','caliga') or c.get('barefoot'):
        SK(sh,1.,.94)
        if not c.get('barefoot'):
            st=np.clip(ed(y-.013,.002)+ed(np.abs(((z+.02)*26+ax*5)%1-.5)*.038-.0062,.002)*(y>.02)*(z>-.04)+ed(np.abs(y-.082)-.007,.002)+ed(np.abs(z+.040)-.012,.003)*(y<.09),0,1); put(sh,leat,st,rough=.7,h=1.6)
            if s5=='caliga' or 1: k=c.get('greave') is None; q=np.abs(((y*15.+al/(2*np.pi)*2)%1)-.5)*.066; q2=np.abs(((y*15.-al/(2*np.pi)*2)%1)-.5)*.066; put(lg,leat,ed(np.minimum(q,q2)-.0038,.002)*(y<(.27 if s5=='caliga' else .20))*(.9 if k else 0),rough=.7,h=1.4)
    elif s5=='boot' and not c.get('boot'): bo=hx(c.get('boot5','#6b4a2c'))*S1(1+.3*mid); put(sh,bo,1.,rough=.68,metal=0); m=lg&(y<.375); put(m,bo,1.,rough=.68,metal=0); put(lg,bo*1.25,ed(np.abs(y-.365-.012*np.sin(al*5))-.016,.003),h=2.); put(lg|sh,hx('#c9b88a'),ed(np.minimum(np.abs(((y*20+al*.8)%1)-.5),np.abs(((y*20-al*.8)%1)-.5))*.05-.0022,.0012)*(z>.02)*(np.abs(al)<.8)*(y>.09)*(y<.34),h=1.)
    elif s5=='cloth': put(sh,hx('#2a2422')*S1(1+.3*mid),1.,rough=.85,metal=0); put(sh,hx('#c9bfa4'),ed(y-.012,.002),rough=.9); put(sh,hx('#8a2f26'),ed(np.abs(y-.075)-.006,.002)*.8)
    elif s5=='shoe': put(sh,leat,1.,rough=.75,metal=0); put(sh,leat*.5,ed(np.abs(y-.070)-.005,.002),h=1.4); put(sh,leat*.55,ed(ax-.112+0*z,.001)*0)
    if c.get('boot'): put(mk('bootL','bootR'),hx(c.get('bootc','#4a3020' if c.get('tone')!=2 else '#231a15'))*S1(1+.35*mid),1.,rough=.62,metal=0)
    gv=mk('greave')
    if gv.any(): met(gv,c['greave']); put(gv,hx(c['greave'])*.45,np.clip(np.exp(-((np.abs(al)-.55-.3*(y-.3))/.05)**2)*(y>.14)*(y<.40)+np.exp(-((y-.445)/.007)**2)*(z>.03),0,1)*.6,h=-1.6); put(gv,hx(c['greave'])*1.2,ed(np.abs(y-.108)-.006,.002)+ed(np.abs(y-.50)-.005,.002),h=1.4)
    # ---- 下摆 ----
    sg=mk('skirt')
    if sg.any():
        su,sv=uv('skirt'); put(sg,cloth(c['skc']),1.,rough=.93,metal=0) if not (c.get('skb')=='lam') else 0; fo=np.sin(su*2*np.pi*17+np.sin(sv*4)*.6); fd=fbm(x*16+z*10,y*9,4,s=15)-.5
        if c.get('skb')!='lam': H[:]=H+sg*(fo*1.6+fd); g['C'][:]=g['C']*(1+sg[...,None]*(fo*.07)[...,None])
        if c.get('trim'): put(sg,cloth(c['trim']),ed(np.abs(sv-.945)-(.030 if not c.get('trimw') else .055),.008),rough=.88,h=.6)
        if c.get('ctk') or c.get('plaid') and c.get('ctk'): k1=np.abs(((su*9)%1)-.5); k2=np.abs(((y*13)%1)-.5); put(sg,cloth(c['coat'])*.62,np.clip(ed(k1-.09,.03)+ed(k2-.09,.03),0,1)*.6); put(sg,cloth('#d8c48a'),np.clip(ed(np.abs(k1-.27)-.015,.02)+ed(np.abs(k2-.27)-.015,.02),0,1)*.6)
        if c.get('ros'): qx=(su*1.0/.034)%1-.5; qy=(y/.034)%1-.5; m=sg&(sv<.86); put(m,hx('#e6dcc0'),ed(np.hypot(qx,qy)*.034-.0085,.0015)*.95); put(m,hx('#2f5a7a'),ed(np.hypot(qx,qy)*.034-.0045,.0012))
        if c.get('mailsk') or c.get('sksc'):
            yl=c.get('mailsk',0) or hem+.03; m=sg&(y>yl); ub=np.arctan2(x,z+.006)*.17
            if c.get('body5')=='scale' or c.get('sksc'): scale(m,ub,1.2-y,c['scalec'],1.25)
            else: fab(g,m,'mail','#000000',ub,1.-y,c)
            put(sg,hx('#7a5a34'),ed(np.abs(y-yl)-.004,.0015)*(.8 if c.get('mailsk') else 0),rough=.8,metal=0,h=1.)
        if c.get('body')=='mail' and c.get('mount'): m=sg&(sv<.45); fab(g,m,'mail','#000000',np.arctan2(x,z+.006)*.17,1.-y,c); put(sg,hx('#7a5a34'),ed(np.abs(sv-.45)-.012,.004),rough=.8,metal=0)
        if c.get('body')=='lam' and c.get('lams'): # 甲身比腰带长出一截
            s_=c['lams']; lc=hx(c['lamc']); la=hx(c['lacec']); yl=.86; m=sg&(y>yl); ub=np.arctan2(x,z+.006)*.17; rh,rw=.036*s_,.026*s_; f_=((1.45-y)/rh)%1; q=np.abs((ub/rw)%1-.5); lr=lc.mean()<.33; put(m,lc*scr*S1(.80+.32*f_),1.,rough=.52 if lr else .38,metal=.25 if lr else 1.); put(m,lc*.25,ed((.5-q)*rw-.0012,.001)+ed(np.minimum(f_,1-f_)*rh-.0013,.001),h=-2.2); put(m,la,ed(np.minimum(np.hypot((q-.25)*rw,(f_-.24)*rh),np.hypot((q-.25)*rw,(f_-.76)*rh))-.0030,.0012),rough=.8,metal=0,h=1.6); put(sg,cloth(c.get('trim') or c['coat'])*.8,ed(np.abs(y-yl)-.006,.002),h=.8)
        put(mk('lining'),cloth(c['skc'])*.55,1.,rough=.95,metal=0)
    pt=mk('pter')
    if pt.any():
        pu,pv=uv('pter'); pc=hx(c['pter'] if c.get('pter') else '#ddd2b4'); put(pt,pc*S1(1+.10*mid+.08*fine),1.,rough=.85,metal=0); i_=(pu*22)%1; put(pt,hx(c.get('linb') or '#8a2a20'),ed(np.minimum(i_,1-i_)-.12,.05)*.0+ed(np.abs(pv-.80)-.022,.01),rough=.85); put(pt,pc*.35,ed(np.minimum(i_,1-i_)-.05,.04)*.8,h=-1.); put(pt,hx('#c2a23f' if c.get('gild') else '#8a2a20'),(pv>.90)*(np.sin(pu*22*2*np.pi*5)>-.2)*.9,rough=.8); put(pt,gold,ed(np.hypot((i_-.5)*.05,(pv-.62)*.26)-.010,.003)*(1 if c.get('gild') else 0),rough=.35,metal=1.,h=1.5)
    # ---- 披风镶边 ----
    cp=mk('cape')
    if cp.any() and c.get('capeb'): cu_,cv_=uv('cape'); put(cp,cloth(c['capeb']),ed(np.minimum(np.minimum(cu_,1-cu_)*.55,(1-cv_))-.045,.006),rough=.9,h=.6)
    if c.get('apron5'): m=(sg if sg.any() else T)&(z>0); ap=np.abs(((x/.020)%1)-.5)*.020; pn=(y<.985)&(y>.80)&(ax<.040); put(m&pn,hx('#4a2f1c'),ed(ap-.0068,.0012),rough=.7,h=2.); put(m&pn,hx(BZ),ed(np.hypot(ap,(((y/.022)%1)-.5)*.022)-.0052,.0012),rough=.35,metal=1.,h=2.6); put(T|cu,hx('#4a2f1c'),ed(np.abs(y-1.006)-.013,.002),rough=.6,metal=0,h=2.); put(T|cu,hx('#b9a46a'),ed(np.maximum(np.abs(((uT/.040)%1)-.5)*.040-.0155,np.abs(y-1.006)-.010),.0012),rough=.36,metal=1.,h=2.8)
    sc=mk('scab'); put(sc,hx('#4a2418')*S1(1+.25*mid),1.,rough=.6,metal=0); 
    if sc.any(): y0,y1=y[sc].min(),y[sc].max(); put(sc,hx(BZ),ed(np.minimum(np.minimum(np.abs(y-y1+.03),np.abs(y-y0-.05)),np.abs(y-(y0+y1)/2-.03))-.011,.002),rough=.38,metal=1.,h=1.2)
    # ================= 头 =================
    k=c['hat']; hy=y-HC[1]; hz=z-HC[2]; fz=hz>0; ah=np.arctan2(x,hz); ht=mk('hat'); H5=mk('hair5','bun'); hm=c['hmet']
    if k in('corinth','chalc','phryg','pilosh','pilosf','boeo','monte','gallic','cone5'):
        A_=mk('hat','brim','cheek','tail2','visor','nasal'); met(A_,hm); hc=hx(hm)
        put(ht,hc*.42,ed(np.abs(hy-(.020 if k!='pilosh' else -.004))-.0016,.001)*(k not in('corinth',)),h=-1.4); put(mk('cheek','tail2','brim'),hc*.8,ed(np.abs(fine)-0,.5)*0)
        if k=='corinth':
            eye=np.maximum(np.hypot((ax-.036)/1.45,(hy+.012+.22*(ax-.036)))-.0135,0-1); sl=np.maximum(ax-.0075-.05*np.clip(-hy-.06,0,1),np.abs(hy+.095)-.055); d=np.minimum(eye,sl)*1.; ns=np.maximum(ax-.0065+.0*hy,np.abs(hy+.022)-.026); put(ht,hx('#070606'),ed(d,.0012)*fz,rough=.8,metal=0,h=-3.); put(ht,hc*1.12,ed(np.abs(d-.0035)-.0028,.0015)*fz,h=1.8); put(ht,hc*scr,ed(ns,.0012)*fz,rough=.33,metal=1.,h=3.); put(ht,hc*.5,ed(np.abs(hy-.048-.018*np.cos(ah*2.2))-.0022,.0015)*(np.abs(ah)<1.5),h=-1.5)
        if k in('chalc','phryg'): put(ht&fz,hc*1.15,ed(np.abs(hy-.028-.022*np.cos(ah*2.0)**2)-.0036,.0018)*(np.abs(ah)<1.2),h=2.2); vol=np.abs(np.hypot((ah-np.sign(ah)*1.35)*.10,hy-.045)-.016)-.0025; put(ht,hc*1.15,ed(vol,.0015),h=1.8)
        if k=='gallic':
            put(ht&fz,hc*.35,sum(ed(np.abs(hy-.048-i*.011-.020*np.abs(np.sin(ah*1.5)))-.0016,.001) for i in range(3))*(np.abs(ah)>.18)*(np.abs(ah)<.95),h=-1.8); bz=hx(c.get('hmet2') or hm); put(mk('nasal'),bz*scr,1.,rough=.33,metal=1.); put(ht,bz,ed(np.hypot(((ah/(2*np.pi)*10)%1-.5)*.06,hy+.012)-.0062,.002),rough=.35,metal=1.,h=2.); t_=uv('tail2'); put(mk('tail2'),hc*.4,ed(np.abs(t_[1]-.30)-.02,.02)+ed(np.abs(t_[1]-.46)-.02,.02),h=-1.5); put(mk('tail2'),bz,ed(-(t_[1]-.93),.02),rough=.35,metal=1.)
        if k=='monte': put(ht,hc*.4,sum(ed(np.abs(hy-b)-.0014,.001) for b in(-.018,-.012,.106,.112)),h=-1.2); put(ht,hc*1.15,ed(np.abs(hy+.022)-.004,.0015)*(np.sin(ah*60)>0),h=1.)
        if k=='cone5': rb=.5-np.abs((ah/(2*np.pi)*6)%1-.5); put(ht,hx(BZ),ed(rb-.035,.015)*(hy>.012)+ed(np.abs(hy+.012)-.014,.002),rough=.36,metal=1.,h=1.6); t_=uv('tail2'); scale(mk('tail2'),t_[0]*.42,t_[1]*.12,c.get('scalec',IR) if c.get('scalec') else IR)
        ck=mk('cheek'); cu_=uv('cheek')
        if ck.any(): put(ck,hc*.45,ed(np.abs(np.minimum(np.minimum(cu_[0],1-cu_[0]),np.minimum(cu_[1],1-cu_[1]))-.10)-.018,.015),h=-1.2); put(ck,hx(BZ) if hm!=BZ else hx('#d0a45a'),ed(np.minimum(np.hypot((cu_[0]-.5)*.8,(cu_[1]-.30)),np.hypot((cu_[0]-.5)*.8,(cu_[1]-.72)))-.055,.02),rough=.35,metal=1.,h=1.5)
        if c.get('maskf'): fc=mk('head')&(y<1.63)&(y>1.45)&(z>.02); met(fc,'#b9bcc0'); put(fc,hx('#0a0909'),ed(np.hypot((ax-.031)/1.5,y-1.578)-.0085,.0015)+ed(np.maximum(ax-.018,np.abs(y-1.4855)-.0022),.0012),rough=.8,metal=0,h=-3.); put(fc,hx('#6b6d70'),ed(np.abs(y-1.600+.0*ax)-.002,.0015)*(ax>.012)*(ax<.05),h=1.5)
    if H5.any(): st=fbm(xx*(420 if k!='limeh' else 260),yy*40,3,s=95)-.5; hh=hx(c['hair'] if k!='limeh' else '#c9ab6a'); put(H5,hh*S1(1+.9*st+.2*mid),1.,rough=.72,metal=0); H[:]=H+H5*st*(5 if k!='limeh' else 11); (put(mk('hair5'),hx(c['band']),ed(np.abs(hy-.030-.012*np.cos(ah))-.009,.002),rough=.85,h=2.) if c.get('band') else 0)
    if k=='qinb': put(mk('band2'),hx('#a83a2e'),1.,rough=.85,metal=0); put(mk('nasal'),hx('#c9b88a'),1.,rough=.5,metal=0); put(mk('bun'),hx('#a83a2e'),ed(np.abs(hy-.098)-.007,.002)*.9,rough=.85)
    if k=='lamh': rh=.024; f_=((hy+.03)/rh)%1; q=np.abs((ah*.10/.026+.5*(np.floor((hy+.03)/rh)%2))%1-.5); lc=hx(c.get('hlam','#77797c' if hx(c.get('lamc','#777777')).mean()>.3 else '#4f5155')); put(ht,lc*scr*S1(1.1-.3*f_),1.,rough=.38,metal=1.); put(ht,lc*.22,ed((.5-q)*.026-.0012,.001)+ed(np.minimum(f_,1-f_)*rh-.0012,.001),h=-2.); t_=uv('tail2'); tl=mk('tail2'); f2=(t_[1]*5)%1; q2=np.abs((t_[0]*22)%1-.5); put(tl,lc*scr*S1(1.1-.3*f2),1.,rough=.38,metal=1.); put(tl,lc*.22,ed(.5-q2-.05,.04)+ed(np.minimum(f2,1-f2)-.05,.04),h=-2.); put(tl,hx(c.get('lacec','#7a2a20')),ed(np.hypot((q2-.25)*.02,(f2-.5)*.022)-.0024,.001),rough=.8,metal=0); put(mk('nasal'),lc,1.,rough=.38,metal=1.)
    if k in('zeh','wubian','heguan'):
        put(ht,cloth(c['hatc']) if not (k=='heguan' and c['hatc']=='#1c1816') else cloth('#7a2f26'),1.,rough=.9,metal=0); put(mk('fold'),cloth(c['hatc'])*.92,1.,rough=.9,metal=0); put(mk('fold')|ht,hx('#17120f'),ed(np.abs(hy+.020)-.005,.002),rough=.8,h=1.)
        gz=mk('gauze'); lac=hx('#15110f') if not c.get('guan') else hx('#3a2418'); wv=np.maximum(np.abs(((ah*24)%1)-.5),np.abs(((hy*230)%1)-.5)); put(gz,lac*S1(1+.35*mid),1.,rough=.42,metal=0); put(gz,hx('#5b2a22') if k!='heguan' else hx('#4a2a24'),ed(.32-wv,.05)*0+(wv<.34)*.38); hd=mk('head'); put(hd,hx('#17120f'),ed(np.abs(ax-.066+.10*np.clip(1.58-y,0,1)*0)-.0045,.0015)*(z>.005)*(z<.055)*(y<1.60)*(y>1.45),rough=.8,h=1.5); put(gz&fz,gold,ed(np.maximum(ax-.014,np.abs(hy-.045)-.016),.0015)*(1 if c.get('gild') else 0),rough=.35,metal=1.,h=2.)
    if k=='tiara5':
        hc=mk('hat','hoodc','bag'); 
        if c.get('furh'): q=fbm(xx*420,yy*90,3,s=91)-.5; put(hc,hx(c['hatc'])*S1(1+1.2*q+.4*mid),1.,rough=.97,metal=0); H[:]=H+hc*q*7
        else: put(hc,cloth(c['hatc']),1.,rough=.95,metal=0); put(ht,cloth(c.get('slvb') or '#8a2a20'),ed(np.abs(hy-.022-.004*np.sin(ah*6))-.009,.002)*(1 if c.get('tup') or c.get('ros') or c.get('gild') else 0),rough=.85,h=1.); (put(ht,gold,ed(np.abs(hy-.022)-.004,.002),rough=.35,metal=1.,h=2.) if c.get('gild') else 0)
    if k=='pibian': put(ht,hx(c['hatc'])*S1(1+.2*mid+.1*fine),1.,rough=.6,metal=0); put(ht,hx('#e0d4b8'),(np.abs(((ah*7)%1)-.5)<.07)*(np.abs(((hy*70)%1)-.5)<.2)*.7); put(mk('head'),hx('#5b3a2a'),ed(np.abs(ax-.066)-.0055,.0015)*(z>.0)*(z<.06)*(y<1.60)*(y>1.45),rough=.8,h=1.5)
    if k=='ibcap': q=np.abs(np.sin(hy*300)); put(ht,hx('#5b3a24')*S1(1+.25*q+.2*mid),1.,rough=.8,metal=0); H[:]=H+ht*q*1.6; put(ht,hx('#8a2a20'),ed(np.abs(hy+.022)-.008,.002),rough=.85,h=1.)
    if k=='wolf': pass
    cr=mk('crest')
    if cr.any():
        st=fbm(xx*700,yy*70,3,s=97)-.5; cc=hx(c.get('crestc') or c.get('tuftc') or '#8a2a20'); (cc:=hx('#8a7a64') if k=='heguan' else cc); put(cr,cc*S1(1+.7*st),1.,rough=.93,metal=0); H[:]=H+cr*st*8
        if c.get('crest')=='comb': rr=np.hypot((hy)/1.02,(hz+.012)/1.22); put(cr,hx(hm if not c.get('gild') else '#c2a23f'),ed(rr-.120,.003),rough=.38,metal=1.,h=1.); put(cr,hx('#e6dcc0')*S1(1+.5*st),(np.abs(((ah*0+np.arctan2(hy,hz)*6)%1)-.5)<.12)*(rr>.123)*(.8 if c.get('crestw') else 0))
        if k=='heguan': put(cr,hx('#e0d4b8'),ed(-(hy-.27),.01)*.9)
    if c.get('locks5'): pass
    # ================= 盾 =================
    m_=mk('shield')
    if m_.any() and c.get('shp')=='cl':
        su,sv=uv('shield'); X,Y=(su-.5)*2.04,(sv-.5)*2.04; r=np.hypot(X,Y); a_=np.arctan2(X,-Y); kd=c['shield']; base=c.get('shc5') if (c.get('shc5') and not c.get('dye')) else c['trou']; asp={'hop':1,'sar':1,'rpar':1,'num':1,'pel':1,'thu':1.96,'scu':1.79,'scr':1.57,'hex':2.04,'ide':1.55,'spa':2.6,'han':1.54,'dip':1.5}.get(kd) or (lambda q:(q[1]+q[2])/2/q[0])(__import__('era5').SH[kd]); Yr=Y*asp; dv=c.get('dev','plain'); dc=hx(c.get('devc','#e0d8c2')); wd=S1(1+.16*(fbm(X*3,Y*.6+X*12,3,s=61)-.5)*2+.12*mid); ed2=lambda d,w=.014:ed(d,w)
        irn=kd in('scu','scr','thu','ide','hex','rpar','num'); bs=mk('boss')
        if not irn: # 盾心的小圆片跟着盾面图案走
            import era5 as E; r_,H_,d_=E.SH[kd][:3]; bu_,bv_=uv('boss'); rb=.052 if kd in('hop','sar','pel','spa','han') else .062; X=np.where(bs,(bu_-.5)*2.8*rb/r_,X); Y=np.where(bs,((bv_-.5)*2.8*rb+(H_-d_)/2)/((H_+d_)/2),Y); m_=m_|bs
        Yr=Y*asp; r=np.hypot(X,Y); a_=np.arctan2(X,-Y); R=np.hypot(X,Yr); wd=S1(1+.16*(fbm(X*3,Y*.6+X*12,3,s=61)-.5)*2+.12*mid)
        if c.get('shmet'): put(m_,hx(base)*scr,1.,rough=.33,metal=1.)
        else: put(m_,cloth(base)*wd if 0 else hx(base)*wd,1.,rough=.78,metal=0)
        bk=mk('shback'); bu=uv('shback'); put(bk,hx('#7a5a36')*S1(1+.25*mid),1.,rough=.85,metal=0); put(bk,hx('#2a1a10'),ed(np.minimum(np.abs((bu[0]-.5)*2-.25),np.abs((bu[0]-.5)*2+.3))-.05,.02),h=2.)
        DV=lambda d,w=.014,col=None,rg=.75:put(m_,(dc if col is None else hx(col))*S1(1+.10*mid),ed(d,w),rough=rg,metal=(.0 if not c.get('shmet') or 1 else 1),h=.8)
        sg2=lambda a,b:seg(X,Yr,a,b)
        if dv=='lambda': DV(np.minimum(sg2((0,-.62),(-.46,.58)),sg2((0,-.62),(.46,.58)))-.085)
        if dv=='star':
            n=16; aa=np.abs(((a_/(2*np.pi)*n)%1)-.5)*2*np.pi/n; ray=np.maximum(R*np.sin(aa)*1.-.075*(1-R/.74),R-.72); DV(np.minimum(ray,R-.17)); put(m_,hx(base)*.6,ed2(np.abs(R-.20)-.012)); put(m_,dc,ed2(np.abs(R-.86)-.018))
            if kd=='sar': put(m_,hx(base)*.45,ed2(np.abs(R-.80)-.010),h=-1.)
        if dv=='tri':
            d=np.full_like(X,9.)
            for i in range(3): b=a_+i*2*np.pi/3; px,py=R*np.sin(b),R*np.cos(b); d=np.minimum(d,np.minimum(np.minimum(seg(px,py,(0,0),(.16,.34))-.085,seg(px,py,(.16,.34),(-.06,.58))-.060),seg(px,py,(-.06,.58),(.12,.68))-.045))
            DV(np.minimum(d,R-.13))
        if dv=='club': t=np.clip((Yr+.62)/1.24,0,1); DV(np.maximum(np.abs(X+.06*np.sin(Yr*3))-(.045+.105*(1-t)),np.abs(Yr)-.64)); put(m_,hx(base),ed2(np.hypot(((Yr*5)%1-.5)*.2,X*1.-.05*np.sin(np.floor(Yr*5)*2.4))-.022)*(Yr<.1))
        if dv=='eyes': d=np.minimum(np.hypot((ax_:=np.abs(X))-.36,(Yr+.05)*1.5)-.20,9); DV(d); put(m_,hx('#17120f'),ed2(np.hypot(ax_-.36,Yr+.05)-.085)); put(m_,dc,ed2(np.abs(np.hypot(ax_-.36,(Yr+.05)*1.5)-.245)-.016))
        if dv=='rings': d=np.min([np.abs(np.hypot(X-a,Yr-b)-.17)-.040 for a,b in((0,-.95 if asp>1.3 else -.50),(-.40,0),(.40,0),(0,.95 if asp>1.3 else .50))],0); DV(d); DV(np.min([np.hypot(X-a,Yr-b)-.06 for a,b in((0,-.95 if asp>1.3 else -.50),(-.40,0),(.40,0),(0,.95 if asp>1.3 else .50))],0))
        if dv=='ringd': DV(np.abs(R-.62)-.055); DV(np.abs(R-.36)-.020)
        if dv=='cres': d1=np.hypot(X,Yr-.02)-.46; d2=np.hypot(X,Yr+.17)-.40; DV(np.maximum(d1,-d2)); DV(np.hypot(X,Yr+.20)-.15)
        if dv=='cresr':
            n=8; aa=((a_/(2*np.pi)*n)%1-.5)*2*np.pi/n; px,py=R*np.sin(aa),R*np.cos(aa)-.66; DV(np.maximum(np.hypot(px,py)-.20,-(np.hypot(px,py-.10)-.17))); DV(np.abs(R-.40)-.018); DV(np.hypot(X,Yr)-.10)
        if dv=='palm': d=np.maximum(np.abs(X)-.028,np.abs(Yr-.12)-.52); 
        if dv=='palm':
            for i in range(4): d=np.minimum(d,np.minimum(seg(np.abs(X),Yr,(0,-.36+i*.02),(.46-i*.05,-.52+i*.22))-.034,9))
            DV(d)
        if dv in('swirl',):
            for sgn in(-1,1): px,py=X*sgn*1.,(Yr*sgn-.62*(asp>1.3))/1.; rr=np.hypot(px,py); th=np.arctan2(px,py); sp=np.abs(((rr*6.5-th/(2*np.pi))%1)-.5)/6.5; DV(np.maximum(sp-.026,rr-.44)); DV(np.minimum(seg(X,Yr,(.42*sgn*0,.24*sgn),(.30*sgn,.05*sgn))-.03,9))
        if dv in('spine','spine2','boar','rwing','stripe','bolt','plain'):
            if dv=='spine': DV(np.abs(np.abs(X)-.52)-.040)
            if dv=='spine2': DV(np.abs(np.abs(X)-.30-.12*np.cos(Yr*2.2))-.035); DV(np.hypot(np.abs(X)-.60,np.abs(Yr)-.85)-.11)
            if dv=='stripe': DV(np.abs(((Yr*1.3)%1)-.5)*.77-.14)
            if dv=='bolt': DV(np.minimum(seg(X,Yr,(.10,-1.4),(-.22,-.35)),np.minimum(seg(X,Yr,(-.22,-.35),(.22,.35)),seg(X,Yr,(.22,.35),(-.10,1.4))))-.060)
            if dv=='boar':
                cap=lambda px,py,p0,r0,p1,r1:(lambda t:np.hypot(px-p0[0]-(p1[0]-p0[0])*t,py-p0[1]-(p1[1]-p0[1])*t)-r0-(r1-r0)*t)(np.clip(((px-p0[0])*(p1[0]-p0[0])+(py-p0[1])*(p1[1]-p0[1]))/((p1[0]-p0[0])**2+(p1[1]-p0[1])**2),0,1))
                for s_ in(-1,1):
                    py=(Yr-s_*.88); d=np.min([cap(X,py,(-.34,.02),.135,(.12,-.02),.170),cap(X,py,(.12,-.01),.150,(.50,.10),.045),cap(X,py,(-.38,.05),.075,(-.44,.34),.026),cap(X,py,(-.26,.08),.070,(-.24,.34),.026),cap(X,py,(.10,.08),.070,(.08,.34),.026),cap(X,py,(.20,.06),.060,(.26,.33),.024),cap(X,py,(-.47,-.04),.020,(-.60,-.12),.016),cap(X,py,(.20,-.13),.030,(.17,-.25),.010)],0); ridge=np.maximum(np.maximum(-(py+.235+.02*np.sin(X*70)),py+.10),np.maximum(X-.10,-.42-X)); DV(np.minimum(d,ridge),.012); put(m_,hx(base),ed2(np.hypot(X-.30,py-.005)-.018)+ed2(cap(X,py,(.40,.07),.010,(.44,-.01),.006))+ed2(np.abs(py+.125)-.007)*(X<.08)*(X>-.40),h=0)
            if dv=='rwing':
                for s_ in(-1,1):
                    py=Yr*s_-.35; d=np.min([np.maximum(np.abs(np.abs(X)*.9-.10-i*.13-.10*py)-.045,np.maximum(-py,py-.95+i*.20)) for i in range(4)],0); DV(d,.016)
        if dv in('wings','wings2'): # 展翅与闪电
            aX=np.abs(X); aY=np.abs(Yr); d=np.full_like(X,9.)
            for i in range(5): d=np.minimum(d,np.maximum(np.abs(aY-.34-i*.15-.42*aX**1.6)-.052,np.maximum(.14-aX,aX-.86+i*.09)))
            d=np.minimum(d,np.maximum(np.abs(aX-.14)-.04,np.maximum(.26-aY,aY-1.10))); DV(d,.016); bo=np.minimum(seg(X,aY,(0,.22),(.05,.62)),np.minimum(seg(X,aY,(.05,.62),(-.05,.72)),seg(X,aY,(-.05,.72),(0,1.32))))-.026; DV(bo,.014); ar_=np.maximum(np.abs(X)-.09*(1.44-aY)/.14*(aY>1.28),np.abs(aY-1.36)-.08); DV(np.where(aY>1.28,ar_,9.),.014)
            if dv=='wings2': st=np.minimum(np.hypot(aX-.62,aY-1.28),9); aa=np.arctan2(aX-.62,aY-1.28); DV(st-.10*(1+.4*np.cos(aa*5)))
        if dv=='auxr': DV(np.abs(R-.74-.0)-.045); DV(np.maximum(np.abs(np.abs(X)-.0)-.05,np.abs(np.abs(Yr)-.78)-.36)); DV(np.maximum(np.abs(Yr)-.05,np.abs(np.abs(X)-.58)-.22))
        if dv=='bands': DV(np.abs(np.abs(Yr)-.80)-.10); DV(np.maximum(np.abs(X)-.05,.0-1)); 
        if dv=='wick': # 柳条盾，皮条编缀
            u_=np.abs(((X*11)%1)-.5); put(m_,dc*wd*S1(1.1-.45*u_),1.,rough=.88); H[:]=H+m_*(.5-u_)*5; zz=np.abs(((X*3.2+(np.floor(Yr*4.2)%2)*.5)%1)-.5); put(m_,hx(c['trou'])*wd,ed2(np.abs(((Yr*4.2)%1)-.5)*.24-.050-.05*zz),rough=.75,h=1.2); put(m_,hx('#3a2216'),ed2(.93-np.maximum(np.abs(X),np.abs(Y))*1.,.02)*0)
        if dv=='rods': u_=np.abs(((X*9)%1)-.5); put(m_,dc*wd*S1(1.1-.5*u_),1.,rough=.88); H[:]=H+m_*(.5-u_)*6; v_=np.abs(((Yr*1.55+zz_)%1)-.5) if 0 else np.abs((((Yr+.35*np.abs(((X*1.8)%1)-.5))*2.1)%1)-.5); put(m_,hx(c['trou'])*wd,ed2(v_*.47-.085),rough=.75,h=1.2)
        if dv in('hide','hide2'): q=fbm(X*1.7+4,Yr*1.5+2,4,s=77); put(m_,dc*wd,ed2(.55-q,.03),rough=.9); put(m_,hx('#2a1a10'),ed2(np.abs(R-.90 if dv=='hide' else np.maximum(np.abs(X)-.90,np.abs(Y)-.95))-.014),h=1.) if dv=='hide' else 0
        if dv in('cloud','beast'):
            lac=.55; put(m_,dc,ed2(np.abs(np.maximum(np.abs(X)*1.12,np.abs(Y)*1.02)-.84)-.020),rough=.6,h=.6)
            for s1 in(-1,1):
                for s2 in(-1,1):
                    for s3 in((.42,-.32),(.42,.36),(.0,-.78)) if s1>0 or 1 else (): px,py=X*s1-s3[0],Yr*s2*1.-s3[1]*1.2; rr=np.hypot(px,py); th=np.arctan2(px,py); DV(np.maximum(np.abs(((rr*8-th/(2*np.pi))%1)-.5)/8-.016,rr-.21),.012)
            DV(np.maximum(np.abs(X)-.022,np.abs(Y)-.80),.012)
            if dv=='beast': put(m_,gold,ed2(np.maximum(np.hypot(X*1.2,Yr*.95)-.34,-9)),rough=.36,metal=1.,h=2.); put(m_,hx('#2a1a10'),ed2(np.minimum(np.hypot(np.abs(X)-.12,Yr+.08)-.05,np.abs(np.hypot(X,Yr-.12)-.13)-.020)*1.),rough=.6)
        rc_=c.get('rimc'); edgeR=(R if asp==1 else r) 
        if rc_ and kd=='hop': put(m_,hx(rc_)*scr,ed2(.885-R),rough=.33,metal=1.,h=2.); put(m_,hx(rc_)*.45,ed2(np.abs(R-.895)-.010),h=-1.2); put(m_,hx(rc_)*.5,ed2(np.abs(R-.945)-.006)*(np.sin(a_*60)>0),h=.6)
        elif kd=='scr': q=np.maximum(np.abs(X),np.abs(Y)); put(m_,hx(rc_)*scr,ed2(.945-q,.01),rough=.36,metal=1.,h=2.)
        elif kd=='scu': q=np.abs(Y); put(m_,hx(rc_)*scr,ed2(.90-q,.01),rough=.4,metal=1.,h=1.6)
        elif kd in('thu','ide','hex','rpar'): q=(np.abs(X)**2+np.abs(Y)**2)**.5 if kd!='hex' else np.maximum(np.abs(X),np.abs(Y)+.42*np.abs(X)); put(m_,hx('#5b3a20')*S1(1+.2*mid),ed2(.93-q,.012),rough=.7,h=1.4)
        elif kd in('sar',): put(m_,hx(base)*1.15,ed2(.93-R),h=1.6)
        elif kd in('pel','spa','dip'): put(m_,hx('#5b3a20'),ed2((.95 if kd!='pel' else 1.3)-(np.maximum(np.abs(X),np.abs(Y)) if kd=='spa' else r),.012)*(0 if kd=='pel' else 1),rough=.7,h=1.2)
        if irn: put(bs,hx(BZ if kd in('scr','scu') and c.get('rimc') else IR)*scr,1.,rough=.34,metal=1.)
        elif dv in('wick','rods'): put(bs,hx('#7a5a36')*S1(1+.2*mid),1.,rough=.8,metal=0)
        sp5=mk('spine5'); put(sp5,(hx('#7a5a36') if kd!='spa' else hx('#8a6a42'))*S1(1+.25*fine+.2*mid),1.,rough=.8,metal=0)
    # ================= 兵器 =================
    br=c.get('bron',0); W_=hx('#b08a4e') if br else np.array([.62,.63,.65]); put(mk('blade','ahead'),W_*scr,1.,rough=.26,metal=1.); put(mk('phead'),(np.array([.58,.59,.61]) if not k in('qinb',) else W_)*scr,1.,rough=.3,metal=1.); put(mk('pil'),np.array([.36,.37,.39])*scr,1.,rough=.42,metal=1.)
    wood=hx('#8a6840')*S1(1+.30*(fbm(xx*30,yy*700,3,s=51)-.5)*2+.1*fine); put(mk('shaft5'),wood,1.,rough=.6,metal=0); put(mk('shaft'),wood if c['arm']!='club' else hx('#5b4028')*S1(1+.5*mid+.3*fine),1.,rough=.62,metal=0)
    if c['arm'] in('ji','jis','jih','pi'): put(mk('shaft'),hx('#5b2a1e')*S1(1+.15*fine),1.,rough=.42,metal=0)
    put(mk('grip'),hx('#c9b48a' if c['arm'] in('pila','glad') else '#3a2418')*S1(1+.2*mid),1.,rough=.6,metal=0); put(mk('hilt'),hx('#8a6034') if c['arm'] in('pila','glad') and not c.get('gild') else gold if c.get('gild') or k in('qinb','zeh','lamh','heguan') else np.array([.42,.42,.43]),1.,rough=.45,metal=0 if c['arm'] in('pila','glad') and not c.get('gild') else 1.)
    if c['arm']=='xbow': put(mk('prod'),hx('#5b2a1e')*S1(1+.2*mid),1.,rough=.45,metal=0); put(mk('stock'),hx('#4a2a1c')*S1(1+.25*fine),1.,rough=.45)
    if c.get('barefoot') and 0: pass
