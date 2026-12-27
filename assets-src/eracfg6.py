"""第六批兵种：战国日本 jn、葡萄牙 pt、英国内战 ec、荷兰 nd、埃及 eg、赫梯 ht、迈锡尼 my、商 yi、周 zw、亚述 nv、埃兰 el、晋 ji、楚 cu。
配色、部件清单与上色；几何在 era6.py。eracfg.py 在调用 eracfg5.apply() 之前导入本文件，这里把自己的钩子挂到 era5 / eracfg5 上"""
import numpy as np
from man import *
import era5 as E5,era6 as E6,eracfg5 as C5
from eracfg5 import C_,B5,BZ,IR,D
import eracfg3 as C3
C5.SETS.update({'naga':('pike','pik'),'yari':('pike','axe'),'jumonji':('pike','axe'),'nagi':('pike','axe'),'nodachi':('pike','axe'),'yumi':('bow','bow'),'tane':('gun',0),'abow':('bow','bow'),'sbow':('bow','bow'),'spr6':('swd','spr'),'spr6l':('swd','spr'),'ge1':('swd','swd'),'ge2':('pike','axe'),'jit':('pike','axe'),'yue':('pike','axe'),'khop':('swd','swd'),'egaxe':('swd','swd'),'naue':('swd','swd'),'assw':('swd','swd'),'lspr':('pike','axe'),'geh':('pike','axe')})
def f(b,coat,hat,arm,**k): return C5.f(b,coat,hat,arm,**k)
def h(b,coat,hat,arm='lance0',**k):
    d=C5.h(b,coat,hat,arm,**k); s={'yaric':'lan','tachi':None,'abow':'hbw','yumi':'hbw','spr6l':'lan','naue':None}.get(arm); (d.setdefault('mset',s) if s else 0); return d
N={}
# ==================== 战国日本 1540–1600 ====================
jn=C_(B5,legs5='trou',arm5=9,shoe5='waraji',hair='#120e0c',tone=2,stache=0,jp6=1,lapelx=1,trim='#2a2f3a',skb='cloth',skirt=(.76,0,0))
JND=(['#3a4a63','#5b4a38','#6b6a5a','#46563f','#7a5a3a','#54565e'],['#3a4152','#5b5344','#4a4a44','#2f3a52']) # 蓝染、柿涩、鼠色、青朽叶
OK=D(cuir=1,dou='#1c1716',kusa=1,odo='#3a4f86',kusac='#1c1716')                                     # 御贷具足：黑漆桶侧胴
SG=D(cuir=1,kusa=1,sode=1,haid=1,daisho=1,kote=1)
N['jn_yari']=f(jn,'#3a4a63','jing','naga',trou='#3a4152',mon='#a8281f',hatc='#1c1716',tailc6='#2f3a52',greave='kya',kyac='#5b5344',daisho=2,dye=JND,**OK)
N['jn_tepp']=f(jn,'#5b4a38','jing','tane',trou='#5b5344',mon='#a8281f',hatc='#1c1716',tailc6='#2f3a52',greave='kya',kyac='#3a4152',pouches='#4a3020',daisho=2,dye=JND,**OK)
N['jn_yumi']=f(jn,'#46563f','jing','yumi',trou='#4a4a44',mon='#c2a23f',hatc='#1c1716',tailc6='#2f3a52',greave='kya',kyac='#3a4152',utsu=1,dye=JND,**OK)
N['jn_sam']=f(jn,'#2f3a52','kab','yari',trou='#3a3230',dou='#26201f',odo='#a8281f',kusac='#26201f',hatc='#1a1615',maed='cres',sashc='#e0d8c4',sashi=1,mask6='#1c1716',greave='sun',dye=(['#2f3a52','#5b2a22','#46563f','#6b6a5a','#4a3a52'],['#3a3230','#3a4152','#5b5344']),**SG)
N['jn_noda']=f(jn,'#5b2a22','kab','nodachi',trou='#2f3a52',dou='#6b1f1a',odo='#e0d4b8',kusac='#6b1f1a',hatc='#5b1a16',maed='horn',mask6='#5b1a16',greave='sun',dye=(['#5b2a22','#2f3a52','#46563f'],['#2f3a52','#3a3230']),**SG)
N['jn_sohe']=f(jn,'#e0d8c4','kasho','nagi',trou='#cfc7b0',hatc='#e6dfcc',dou='#26201f',odo='#5b4a38',kusac='#26201f',cuir=1,kusa=1,kote=1,greave='kya',kyac='#26201f',daisho=1,robe6='#26201f')
N['jn_cav']=h(jn,'#5b2a22','kab','yaric',trou='#3a3230',dou='#7a1f1a',odo='#e0d4b8',kusac='#7a1f1a',hatc='#7a1f1a',maed='horn',mask6='#6b1a16',sashc='#7a1f1a',sashi=1,greave='sun',boot=0,shab='#26201f',lace='#a8281f',horse='#4a2412',**SG)
N['jn_gen']=h(jn,'#26304a','kab','tachi',trou='#3a2a22',dou='#1a1615',odo='#c2a23f',kusac='#1a1615',hatc='#1a1615',maed='tall',maedc='#c2a23f',mask6='#1a1615',horo='#a8281f',gild=1,greave='sun',boot=0,shab='#7a1f1c',lace='#c2a23f',horse='#17110e',**SG)
for _k in('jn_cav','jn_gen'): N[_k]['skirt']=(.82,.16,.30)
# ==================== 葡萄牙 1492–1600 / 英格兰 1625–1651 / 尼德兰联省 1600–1648 ====================
def west(G,C):
    B16,B17,m17,p17,c17=[G[k] for k in('B16','B17','m17','p17','c17')]; RN,TY=C3.RN,C3.TY
    pt=C_(B16,button='#8a6a3a',hair='#241812'); ec=C_(B17,hair='#6b4a2c'); nd=C_(B17,hair='#8a6a42')
    C.update(
     pt_pike=C_(pt,coat='#5b3a2a',trou='#8b8171',cuff='#5b3a2a',pipe='#d8cfae',collar='#5b3a2a',hat='cabas',arm='pike',slash='#d8cfae',puff=(.70,.036),hose='#4a4236',foot='pike',sset='pik',sword=1,cuir=1,tass=.70,dye=RN),
     pt_esp=C_(pt,coat='#8a7a5a',trou='#4a4236',cuff='#8a7a5a',pipe='#2f5a3a',collar='#8a7a5a',hat='beret0',hatc='#1c1a1a',arm='match',slash='#d8cfae',puff=(.70,.036),hose='#6b5a44',foot='gun',flask=1,sword=1,dye=RN),
     pt_best=C_(pt,coat='#8a6a2a',trou='#3f4f6b',cuff='#8a6a2a',pipe='#3a1f16',collar='#8a6a2a',hat='cabas',arm='xbow',slash='#d8cfae',puff=(.70,.034),hose='#5b4a3a',foot='bow',sset='bow',sword=1,jack=1,dye=RN),
     pt_rod=C_(pt,coat='#e0d8c4',trou='#2c2622',cuff='#e0d8c4',pipe='#a8281f',collar='#e0d8c4',hat='morion',arm='sword',shield='steel',slash='#a8281f',puff=(.68,.040),hose='#a8281f',foot='swd',sset='swd',cuir=1,tass=.70,paul=1),
     pt_lan=C_(pt,coat='#8d8f92',trou='#8d8f92',cuff='#8d8f92',pipe='#3a3a3c',collar='#8d8f92',hat='close',arm='lance',plate=1,cuir=1,tass=.66,paul=1,mount=1,mset='lan',shab='#e0d8c4',lace='#a8281f',horse='#3a2214',bard=1,skirt=(.66,.55,.30),skc='#e0d8c4',boot=1,glove='steel',plume='#3f6b34'),
     pt_gin=C_(pt,coat='#3f5a3a',trou='#8a7a5a',cuff='#3f5a3a',pipe='#c2a23f',collar='#3f5a3a',hat='cabas',arm='lance0',mount=1,mset='lan',shield='adarga',shab='#3f5a3a',lace='#c2a23f',horse='#5b2f16',mail=1,boot=1,skirt=(.66,.45,.30),skc='#3f5a3a'),
     pt_art=C_(pt,coat='#6b5a44',trou='#3f4f6b',cuff='#6b5a44',pipe='#3a2c20',collar='#6b5a44',hat='beret0',hatc='#8a2620',arm='staff',slash='#d8cfae',puff=(.68,.036),hose='#8a7a62',dye=RN),
     pt_gen=C_(pt,coat='#1c1a1a',trou='#1c1a1a',cuff='#c2a23f',pipe='#c2a23f',collar='#1c1a1a',hat='beret',hatc='#17130f',plume='#d8d4c8',arm='sword',mount=1,cuir=1,gild=1,tass=.68,paul=1,shab='#e0d8c4',lace='#a8281f',horse='#8a8a86',grey=1,boot=1,skirt=(.62,.40,.35),skc='#1c1a1a',slash='#c2a23f',beard=1,hair='#5b544a'),
     ec_musk=C_(m17(ec,'#8e2c22','#7a7468','#8a8272','#2a211b'),plume=None),
     ec_pike=C_(p17(ec,'#8e2c22','#7a7468','#8a8272'),locks=0),
     ec_whit=C_(p17(ec,'#cfc6b0','#a89a7a','#8a7a5a'),hat='wide0',hatc='#3a2c20',cuir=None,tass=None,jskirt=1),
     ec_drag=C_(ec,coat='#8a3226',trou='#6b5a40',cuff='#8a3226',pipe='#5b4a30',collar='#8a3226',hat='wide0',hatc='#241c18',arm='flint',foot='gun',boot=2,sword=1,fcol=1,jskirt=1,pack=None),
     ec_iron=C_(c17(ec,'#b8955a','#c2691f',shab='#6b4a2c',lace='#c2a23f',horse='#4a2412'),locks=0),
     ec_lobs=C_(ec,coat='#7a7c80',trou='#7a7c80',cuff='#7a7c80',pipe='#8a6a3a',collar='#7a7c80',hat='close',arm='sword',plate=1,cuir=1,tass=.50,paul=1,mount=1,boot=2,glove='steel',sash='#c2691f',shab='#3f4a5a',lace='#b08a3a',horse='#241712',locks=0),
     ec_art=C_(ec,coat='#5b4a38',trou='#4a4436',cuff='#cfc9b8',pipe='#3a2c20',collar='#5b4a38',hat='wide0',hatc='#241c18',arm='staff',puff=(.50,.050),hose='#8a8272',fcol=1,jskirt=1,dye=TY),
     ec_gen=C_(ec,coat='#b08a4e',trou='#5b4a3a',cuff='#cfc9b8',pipe='#c2a23f',collar='#b08a4e',hat='wide',hatc='#17130f',arm='sword',mount=1,boot=2,cuir=1,skirt=(.60,.30,.32),skc='#b08a4e',fcol=1,sash='#c2691f',shab='#5b1c18',lace='#c2a23f',horse='#17110e',glove='buff'),
     nd_musk=m17(nd,'#7a5a34','#6b5a40','#a89a7a','#241c18',plume='#d2701e',sash='#d2701e',dye=TY),
     nd_pike=C_(p17(nd,'#6b6450','#4a4436','#a89a7a',sash='#d2701e',dye=TY),locks=0),
     nd_gard=m17(nd,'#2f4a78','#2f4a78','#d8d0bc','#1c1715',plume='#d8d4c8',sash='#d2701e',cuff='#d2701e'),
     nd_cui=C_(nd,coat='#2a2928',trou='#2a2928',cuff='#2a2928',pipe='#b08a3a',collar='#2a2928',hat='close',arm='sword',plate=1,dark=1,cuir=1,tass=.50,paul=1,mount=1,boot=2,glove='steel',sash='#d2701e',shab='#24344f',lace='#d2701e',horse='#241712',plume='#d2701e',locks=0),
     nd_arq=C_(c17(nd,'#b08a4e','#d2701e',shab='#2f4a78',lace='#c2a23f',horse='#5b2f16'),locks=0),
     nd_art=C_(nd,coat='#5b5a4a',trou='#4a3a2c',cuff='#cfc9b8',pipe='#3a3426',collar='#5b5a4a',hat='wide0',hatc='#241c18',arm='staff',puff=(.50,.050),hose='#8a8272',fcol=1,jskirt=1,sash='#d2701e',dye=TY),
     nd_gen=C_(nd,coat='#8a6a3e',trou='#7a5a34',cuff='#cfc9b8',pipe='#c2a23f',collar='#8a6a3e',hat='wide',hatc='#2a211b',plume='#d2701e',arm='sword',mount=1,boot=2,cuir=1,gild=1,skirt=(.60,.30,.32),skc='#8a6a3e',fcol=1,sash='#d2701e',shab='#24344f',lace='#c2a23f',horse='#6b3a1e',locks=0,beard=1,glove='buff'))
HATD6={'jing':(.13,.20),'kab':(.18,.14),'kasho':(.15,.13),'eboshi':(.18,.11),'wig6':(.13,.12),'khepr':(.21,.13),'nubh':(.12,.11),'sherd':(.17,.12),'hith':(.22,.12),'boart':(.22,.12),'warv':(.15,.12),'shanh':(.19,.12),'zhouh':(.17,.12),'topk':(.13,.11),'assh':(.25,.12),'assc':(.20,.12),'elam':(.11,.11)}
C5.HATD5.update(HATD6)
# ==================== 青铜时代 约前1600–前1000 ====================
BR=D(bron=1)
WH=(['#e6e0d0','#ddd6c4','#d6ccb4','#e0d4bc'],['#c9b088','#8a5a3a','#e0d4bc','#4a3226','#a87a4a'])          # 麻布本色 / 牛皮盾面
eg=C_(B5,hair='#15100d',bron=1,shoe5='sandal',barefoot=1,eg6=1,bless='#6b4a2c',belt='#d8ccb0')
N['eg_spr']=f(eg,'#e6e0d0','wig6','spr6',shield='egs',dev='cow',trou='#c9b088',body5='nude',arms5='bare',band6='#e0d8c4',skirt=(.60,.06,.10),dye=WH)
N['eg_khp']=f(eg,'#e6e0d0','wig6','khop',shield='egs',dev='cow',trou='#8a5a3a',quilt6='#d8ccb0',quilb='#7a3a2a',hatw6='#e0d4bc',skirt=(.60,.06,.10),arm5=.16,dye=WH)
N['eg_axe']=f(eg,'#e6e0d0','wig6','egaxe',shield='egs',dev='cow',trou='#4a3226',quilt6='#e0d8c4',quilb='#3f5a7a',skirt=(.60,.06,.10),arm5=.16,dye=WH)
N['eg_arc']=f(eg,'#e6e0d0','wig6','abow',quiver=1,body5='nude',arms5='bare',band6='#8a5a3a',trou='#8a5a3a',skirt=(.60,.06,.10),dye=WH)
N['eg_nub']=f(C_(eg,hair='#0c0908'),'#8a4a2c','nubh','sbow',quiver=2,body5='nude',arms5='bare',band6='#a83a2a',trou='#8a4a2c',crestc='#e6e0d0',skirt=(.66,.02,.06),leop=1,dye=(['#8a4a2c','#a8562a','#7a3a24','#c9a06a'],['#8a4a2c']))
N['eg_shd']=f(C_(eg,barefoot=0),'#e0d8c4','sherd','naue',shield='shd',dev='stud',trou='#a8794a',quilt6='#d8c8a8',quilb='#8a2f22',skirt=(.62,.05,.08),arm5=.16,stache=0)
N['eg_chd']=f(eg,'#e6e0d0','wig6','whip',quilt6='#d8ccb0',quilb='#7a3a2a',trou='#8a5a3a',skirt=(.60,.06,.10),arm5=.16)
N['eg_cha']=f(eg,'#e6e0d0','wig6','abow',body5='scale',scalec='#a8792f',cuir=0,quiver=2,trou='#8a5a3a',skirt=(.52,.06,.08),arm5=.18)
N['eg_gen']=f(eg,'#ece6d8','khepr','abow',body5='scale',scalec='#c2a04e',gild=1,quiver=2,trou='#ece6d8',skirt=(.44,.06,.08),arm5=.18,coll6=1)
HTD=(['#d8ccb0','#a84a34','#4a5f7a','#c2a25a','#8a3a2a','#cfc09a'],['#a87a4a','#8a5a3a','#c9b088','#5b3a26'])
ht=C_(B5,hair='#1a120d',bron=1,shoe5='boot',boot5='#7a4a2a',locks5=1,belt='#5b3a24')
N['ht_spr']=f(ht,'#d8ccb0','hith','spr6',shield='hit',dev='cow',trou='#a87a4a',crestc='#1c1613',skirt=(.52,.05,.08),arm5=.18,fring6='#8a2f22',trim='#8a2f22',dye=HTD)
N['ht_jav']=f(ht,'#a84a34','bareh','jav',shield='hit',dev='cow',trou='#8a5a3a',band='#d8ccb0',skirt=(.60,.04,.08),arm5=.16,trim='#d8ccb0',dye=HTD)
N['ht_arc']=f(ht,'#4a5f7a','bareh','abow',quiver=2,band='#a84a34',skirt=(.58,.04,.08),arm5=.18,trim='#d8ccb0',dye=HTD)
N['ht_mes']=f(ht,'#a83a2a','hith','lspr',crestc='#a83a2a',body5='scale',scalec='#a8792f',skirt=(.46,.05,.08),sksc=1,arm5=.20,fring6='#d8ccb0',trim='#c2a23f')
N['ht_chd']=f(ht,'#d8ccb0','hith','whip',crestc='#1c1613',body5='scale',scalec='#a8792f',skirt=(.46,.05,.08),arm5=.18,fring6='#8a2f22',dye=HTD)
N['ht_chs']=f(ht,'#a84a34','hith','lspr',crestc='#1c1613',body5='scale',scalec='#a8792f',skirt=(.46,.05,.08),arm5=.18,fring6='#d8ccb0',dye=HTD)
N['ht_chb']=f(ht,'#4a5f7a','hith','glad',crestc='#8a2f22',shield='hit',dev='cow',trou='#c9b088',skirt=(.52,.05,.08),arm5=.18,fring6='#d8ccb0',dye=HTD)
N['ht_gen']=f(C_(ht,beard=0),'#5b2a4a','hith','lspr',crestc='#c2a23f',body5='scale',scalec='#c2a04e',gild=1,skirt=(.40,.05,.08),arm5=.20,fring6='#c2a23f',trim='#c2a23f',cape='#8a2a22',capeb='#c2a23f')
MYD=(['#8a3a2a','#5b3a2a','#d8ccb0','#a8752e','#4a4a4a'],['#c9b088','#8a5a3a','#e0d4bc','#3a2a20'])
my=C_(B5,hair='#1a120d',beard=1,bron=1,greave='leg6',grc='#d8ccb0',belt='#4a2f1c')
N['my_war']=f(my,'#5b3a2a','warv','spr6',shield='myr',dev='mrim',devc='#e0d4bc',trou='#8a2f22',crestc='#1c1613',quilt6='#4a2f22',quilb='#d8ccb0',skirt=(.62,.05,.08),arm5=.30,fring6='#d8ccb0',dye=(MYD[0],['#8a2f22','#3a2a20','#a8752e','#5b3a2a']))
N['my_twr']=f(my,'#d8ccb0','boart','spr6l',shield='fg8',dev='cow',trou='#c9b088',crestc='#1c1613',skirt=(.64,.03,.06),arm5=.18,trim='#8a2f22',dye=MYD)
N['my_swd']=f(my,'#8a3a2a','boart','naue',shield='myr',dev='mrim',devc='#e0d4bc',trou='#3a2a20',crestc='#8a2f22',quilt6='#d8ccb0',quilb='#8a2f22',skirt=(.62,.05,.08),arm5=.18,fring6='#5b3a2a')
N['my_jav']=f(C_(my,greave=None),'#a8752e','bareh','jav',skirt=(.64,.03,.06),arm5=.14,trim='#5b3a2a',trou='#5b3a2a',shield='wkr',dev='wkr',dye=MYD)
N['my_arc']=f(C_(my,greave=None),'#d8ccb0','bareh','sbow',quiver=1,skirt=(.64,.03,.06),arm5=.14,band='#8a2f22',trim='#8a2f22',dye=MYD)
N['my_chd']=f(my,'#d8ccb0','boart','whip',crest='none',skirt=(.50,.05,.08),arm5=.24,trim='#8a2f22',dye=MYD)
N['my_chs']=f(my,'#8a3a2a','boart','lspr',crestc='#1c1613',dend=1,skirt=(.56,.05,.08),arm5=.18,trim='#d8ccb0')
N['my_gen']=f(my,'#7a2a4a','boart','lspr',crestc='#c9b088',dend=1,gild=1,skirt=(.54,.05,.08),arm5=.18,trim='#c2a23f',cape='#7a2a22',capeb='#c2a23f',greave=BZ)
YID=(['#8a7a5a','#6b4a34','#a89470','#7a3a2a','#5b5a44'],['#3a1f1a','#5b2a1c','#26201c','#6b3a22'])
yi=C_(B5,hmet='#a8823f',hair='#120e0c',tone=2,legs5='trou',arm5=9,shoe5='cloth',bron=1,stache=0,lapelx=1,trim='#3a2a22',wrap5='#8a7a5a',belt='#4a2f1c')
YL=D(body='lam',lamc='#33201a',lacec='#a83a2e',lams=2.3,arms='cloth')
N['yi_gdn']=f(yi,'#8a7a5a','topk','ge1',shield='shr',dev='tao',trou='#5b2a1c',band='#a83a2e',skirt=(.60,.10,.12),dye=YID,**YL)
N['yi_mao']=f(yi,'#6b4a34','topk','lspr',trou='#6b5a44',band='#d8ccb0',skirt=(.58,.10,.12),dye=YID,**YL)
N['yi_arc']=f(yi,'#a89470','topk','rbow',quiver=2,trou='#5b4a34',band='#a83a2e',skirt=(.56,.10,.12),dye=YID)
N['yi_yue']=f(yi,'#7a2a20','shanh','yue',crestc='#a83a2e',trou='#3a2a22',skirt=(.56,.10,.12),trim='#c2a23f',**C_(YL,lamc='#241713',paul=1,paulk='lam'))
N['yi_lev']=f(yi,'#a89470','bareh','lspr',trou='#8a7a5a',skirt=(.66,.04,.08),band='#6b5a44',barefoot=0,dye=(['#a89470','#8a7a5a','#7a6a4e','#b8a582'],['#8a7a5a','#7a6a4e']))
N['yi_chd']=f(yi,'#6b4a34','topk','whip',trou='#5b4a34',band='#a83a2e',skirt=(.58,.10,.12),dye=YID,**YL)
N['yi_cha']=f(yi,'#7a3a2a','shanh','rbow',crestc='#a83a2e',quiver=2,trou='#5b4a34',skirt=(.58,.10,.12),**YL)
N['yi_chg']=f(yi,'#8a7a5a','shanh','geh',crestc='#1c1613',trou='#5b4a34',skirt=(.58,.10,.12),dye=YID,**YL)
N['yi_gen']=f(C_(yi,beard=1),'#ddd6c4','shanh','yue',crestc='#e0d8c4',trou='#3a2a22',skirt=(.44,.10,.12),trim='#1c1613',cape='#e0d8c4',capeb='#1c1613',gild=1,**C_(YL,lamc='#241713'))
ZWD=(['#7a2f22','#5b4a34','#8a7a5a','#6b3a2a','#4a5a4a'],['#5b1f18','#3a2a22','#7a3a22'])
zw=C_(yi,trim='#a83a2e')
ZH=D(body='lam',lamc='#5b1f18',lacec='#d8ccb0',lams=2.1,arms='cloth')
N['zw_gdn']=f(zw,'#7a2f22','zhouh','ge1',shield='shr',dev='zhou',trou='#5b1f18',crestc='#a83a2e',skirt=(.60,.10,.12),dye=ZWD,**ZH)
N['zw_hub']=f(zw,'#a83a2a','zhouh','jit',crestc='#a83a2e',trou='#3a2a22',skirt=(.56,.10,.12),tig6=1,**C_(ZH,paul=1,paulk='lam'))
N['zw_mao']=f(zw,'#5b4a34','topk','lspr',trou='#6b5a44',band='#a83a2e',skirt=(.60,.08,.10),fur6='#8a6a42',dye=(['#5b4a34','#7a6a4e','#8a5a34','#4a4a3a'],['#6b5a44','#5b4a34']))
N['zw_arc']=f(zw,'#8a7a5a','topk','rbow',quiver=2,trou='#5b4a34',band='#a83a2e',skirt=(.56,.10,.12),dye=ZWD)
N['zw_chd']=f(zw,'#5b4a34','topk','whip',trou='#5b4a34',band='#a83a2e',skirt=(.58,.10,.12),dye=ZWD,**ZH)
N['zw_cha']=f(zw,'#7a2f22','zhouh','rbow',crestc='#a83a2e',quiver=2,trou='#5b4a34',skirt=(.58,.10,.12),**ZH)
N['zw_chg']=f(zw,'#7a2f22','zhouh','geh',jit=1,crestc='#a83a2e',trou='#5b4a34',skirt=(.58,.10,.12),dye=ZWD,**ZH)
N['zw_gen']=f(C_(zw,beard=1),'#7a1f1a','zhouh','yue',crestc='#e0d8c4',trou='#3a2a22',skirt=(.44,.10,.12),trim='#c2a23f',cape='#7a1f1a',capeb='#c2a23f',gild=1,**ZH)
# ==================== 亚述与春秋 前900–前500 ====================
NVD=(['#7a2f3a','#3f4f7a','#a8562a','#8a7a5a','#5b3a5a'],['#8a6a3a','#a88a5a','#6b4a2c'])
nv=C_(B5,hair='#120d0a',beard=1,bigb6=1,shoe5='boot',boot5='#4a3626',belt='#4a2f1c')
NS=D(body5='scale',scalec='#8d8f92',sksc=1)
N['nv_spr']=f(nv,'#7a2f3a','assh','spr6',shield='ast',dev='wkr',trou='#a88a5a',hmet='#8d8f92',skirt=(.56,.05,.08),arm5=.20,fring6='#c2a23f',trim='#3f4f7a',dye=NVD,**NS)
N['nv_aux']=f(nv,'#a8562a','assc','spr6',shield='wkr',dev='wkr',trou='#a88a5a',crestc='#a83a2a',disc6=1,skirt=(.62,.05,.08),arm5=.18,fring6='#3f4f7a',trim='#e0d8c4',dye=NVD)
N['nv_arc']=f(nv,'#3f4f7a','bareh','abow',quiver=1,band='#a83a2a',disc6=0,skirt=(.60,.05,.08),arm5=.18,fring6='#c2a23f',trim='#a83a2a',dye=NVD)
N['nv_gar']=f(nv,'#7a2a4a','assh','assw',shield='asr',dev='ros6',trou='#a8792f',hmet='#a8792f',gild=1,skirt=(.40,.05,.08),arm5=.20,fring6='#c2a23f',trim='#c2a23f',**C_(NS,scalec='#a8792f'))
N['nv_lan']=h(nv,'#7a2f3a','assh','spr6l',hmet='#8d8f92',body5='scale',scalec='#8d8f92',shab='#7a2f3a',lace='#c2a23f',horse='#4a2412',boot=1,skirt=(.66,.14,.28),arm5=.20,trim='#c2a23f',dye=NVD)
N['nv_hac']=h(nv,'#3f4f7a','assh','abow',hmet='#a8792f',quiver=1,shab='#3f4f7a',lace='#c2a23f',horse='#6b3a1a',boot=1,skirt=(.66,.14,.28),arm5=.20,trim='#c2a23f',dye=NVD)
N['nv_gen']=h(nv,'#5b2a4a','assh','naue',hmet='#c2a04e',body5='scale',scalec='#c2a04e',gild=1,cape='#5b2a4a',capeb='#c2a23f',shab='#7a2f3a',lace='#c2a23f',horse='#17110e',boot=1,skirt=(.60,.14,.28),arm5=.20,trim='#c2a23f')
N['nv_chd']=f(nv,'#7a2f3a','assh','whip',hmet='#8d8f92',skirt=(.44,.05,.08),arm5=.20,fring6='#c2a23f',**NS)
N['nv_cha']=f(nv,'#3f4f7a','assh','abow',hmet='#8d8f92',quiver=2,skirt=(.44,.05,.08),arm5=.20,fring6='#c2a23f',**NS)
N['nv_chs']=f(nv,'#a8562a','assh','glad',hmet='#a8792f',shield='asr',dev='ros6',trou='#a8792f',skirt=(.50,.05,.08),arm5=.20,fring6='#3f4f7a')
ELD=(['#d8ccb0','#a8752e','#8a3a2a','#5b6a4a','#c9a06a'],['#a88a5a','#8a6a3a','#6b4a2c'])
el=C_(B5,bigb6=1,hair='#120d0a',beard=1,barefoot=1,belt='#c9b088')
N['el_arc']=f(el,'#d8ccb0','elam','abow',quiver=1,band='#a83a2a',skirt=(.58,.04,.08),arm5=.18,fring6='#8a3a2a',trim='#8a3a2a',dye=ELD)
N['el_spr']=f(el,'#a8752e','elam','spr6',shield='wkr',dev='wkr',trou='#a88a5a',band='#d8ccb0',skirt=(.58,.04,.08),arm5=.18,fring6='#d8ccb0',trim='#5b3a26',dye=ELD)
N['el_axe']=f(el,'#8a3a2a','assc','egaxe',shield='wkr',dev='wkr',trou='#8a6a3a',crestc='#a8792f',body5='scale',scalec='#a8792f',skirt=(.50,.04,.08),arm5=.18,fring6='#d8ccb0',barefoot=0,shoe5='boot',boot5='#6b4a2c')
N['el_gar']=f(el,'#c2952a','elam','abow',quiver=1,band='#e0c060',skirt=(.40,.05,.08),arm5=.60,fring6='#7a2f4a',trim='#7a2f4a',ros=1,barefoot=0,shoe5='boot',boot5='#c9a03a')
N['el_hac']=h(el,'#5b6a4a','elam','abow',quiver=1,band='#a83a2a',shab='#8a3a2a',horse='#7a5230',boot=1,skirt=(.66,.14,.28),arm5=.18,trim='#c2a23f',dye=ELD)
N['el_gen']=f(el,'#7a2f4a','assh','abow',quiver=1,hmet='#a8792f',gild=1,skirt=(.36,.05,.08),arm5=.60,fring6='#c2a23f',trim='#c2a23f',ros=1,barefoot=0,shoe5='boot',boot5='#5b3a26')
N['el_chd']=f(el,'#d8ccb0','elam','whip',band='#a83a2a',skirt=(.58,.04,.08),arm5=.18,fring6='#8a3a2a',dye=ELD)
JID=(['#3f4a5a','#5b4a3a','#6b6a5a','#7a5a3a','#4a3a4a'],['#26201c','#3a2a22','#2f3a4a'])
CUD=(['#8a2f22','#a8562a','#6b2a3a','#5b4a2a','#7a3a2a'],['#7a1f18','#3a1f1a','#8a3a1c'])
ji=C_(yi,trim='#c9b088',stache=1); cu=C_(yi,trim='#1c1613',stache=1)
JL=D(body='lam',lamc='#241a17',lacec='#c9b088',lams=1.8,arms='cloth',paul=1,paulk='lam'); CL=D(body='lam',lamc='#4a1610',lacec='#d8ccb0',lams=1.8,arms='cloth',paul=1,paulk='lam')
for p_,b_,DY,L_,c1,c2,cc in(('ji',ji,JID,JL,'#3f4a5a','#26201c','#1c1613'),('cu',cu,CUD,CL,'#8a2f22','#7a1f18','#a83a2e')):
    N[p_+'_gdn']=f(b_,c1,'zhouh','ge1',shield='han',dev='cloud',devc='#c9b088' if p_=='ji' else '#d8b85a',trou=c2,crestc=cc,skirt=(.58,.12,.12),dye=DY,**L_)
    N[p_+'_jit']=f(b_,c1,'zhouh','jit',trou='#4a4236',crestc=cc,skirt=(.56,.12,.12),dye=DY,**L_)
    N[p_+'_arc']=f(b_,c1,'topk','rbow',quiver=2,trou='#5b4a34',band='#a83a2e' if p_=='cu' else '#c9b088',skirt=(.54,.12,.12),dye=DY)
    N[p_+'_wng']=f(b_,'#a83a2a' if p_=='cu' else '#2c3440','zhouh','jian',shield='han',dev='beast',devc='#d8b85a',trou='#5b1410' if p_=='cu' else '#17120f',crestc='#a83a2e',skirt=(.52,.12,.12),**C_(L_,lams=1.4))
    N[p_+'_chd']=f(b_,c1,'topk','whip',trou='#5b4a34',band='#c9b088',skirt=(.56,.12,.12),dye=DY,**L_)
    N[p_+'_cha']=f(b_,c1,'zhouh','rbow',crestc=cc,quiver=2,trou='#5b4a34',skirt=(.56,.12,.12),dye=DY,**L_)
    N[p_+'_chg']=f(b_,c1,'zhouh','geh',jit=1,crestc=cc,trou='#5b4a34',skirt=(.56,.12,.12),dye=DY,**L_)
    N[p_+'_gen']=f(C_(b_,beard=1),'#1f1c1b' if p_=='ji' else '#7a1f1a','zhouh','rbow',crestc='#e0d8c4' if p_=='ji' else '#a83a2e',quiver=2,trou='#3a2a22',skirt=(.44,.12,.12),trim='#c2a23f' if 0 else '#c9b088',cape='#1f1c1b' if p_=='ji' else '#7a1f1a',capeb='#c2a23f',gild=1,**C_(L_,lams=1.3,paul=0))
N['cu_man']=f(C_(cu,lapelx=0,legs5='bare',barefoot=1,arm5=.10),'#a8562a','topk','lspr',band='#a83a2e',trou='#5b3a26',skirt=(.70,.03,.06),fur6='#6b4a2c',dye=CUD)
N['ji_bu']=f(ji,'#6b5a44','topk','jian',shield='shr',dev='zhou',trou='#3a2a22',band='#3f4a5a',skirt=(.62,.08,.10),dye=JID)
# ---------- 挂钩：帽子、盾、甲片、兵器、上色 ----------
E5.HAT6|=E6.HAT7; _hat=E5.hat6; E5.hat6=lambda k,c:E6.hat7(k,c) if k in E6.HAT7 else _hat(k,c)
E5.SH.update(E6.SH6); E5.EDGE.update({k:E6.edge6 for k in('egy','f8','hit','twr','myr','trap')})
_extra=C5.extra; _weap=C5.weap; _gear=C5.gear5_
def extra(A,c):
    g=c.get('greave')
    if g in('kya','sun','leg6'): c={**c,'greave':None}
    A=_extra(A,c)
    if g in('kya','sun','leg6'): A+=E6.kyahan(A,t=.006 if g!='sun' else .010)
    if c.get('kusa'): A+=E6.kusa(c.get('kusal',.735) if not c.get('mount') else .79)
    if c.get('sode'): A+=E6.sode()
    if c.get('sashi'): A+=E6.sashi()
    if c.get('horo'): A+=E6.horo()
    if c.get('daisho'): A+=E6.daisho(1 if c['daisho']==1 else 0)
    if c.get('utsu'): A+=E6.utsubo()
    if c.get('bigb6'): A+=E6.beard6()
    return A
def weap(c):
    a=c['arm']; M={'naga':E6.naga,'yari':E6.yari,'jumonji':lambda:E6.yari(cross=1),'yaric':E6.yaric,'nagi':E6.nagi,'nodachi':E6.nodachi,'tachi':E6.tachi,'yumi':E6.yumi,'tane':E6.tane,'abow':lambda:E6.bow6('ang'),'sbow':lambda:E6.bow6('self'),'spr6':E6.spr6,'spr6l':lambda:E6.spr6(-.98,1.42,.22,.020,.0125),'lspr':lambda:E6.spr6(-1.0,1.50,.24,.024,.0145),'ge1':lambda:E6.ge6(-.30,.80),'ge2':lambda:E6.ge6(-.95,1.45),'jit':lambda:E6.ge6(-.95,1.50,1),'geh':lambda:E6.ge6(-.95,1.75,c.get('jit',0)),'yue':E6.yue,'khop':E6.khop,'egaxe':E6.egaxe,'naue':E6.naue,'assw':lambda:E5.gladius(.62,.020,0,'rom')}
    return M[a]() if a in M else _weap(c)
def gear5_(g,c): _gear(g,{**c,'greave':BZ} if c.get('greave') in('kya','sun','leg6') else c); gear6_(g,c)
C5.extra,C5.weap,C5.gear5_=extra,weap,gear5_
# ---------- 上色 ----------
def gear6_(g,c):
    mk,put,ed,cloth,hx,ss,dots,seg,fbm=[g[k] for k in('mk','put','ed','cloth','hx','ss','dots','seg','fbm')]; x,y,z,P,N_,H,ax,fr,mid,fine,big,xx,yy,parts=[g[k] for k in('x','y','z','P','N','H','ax','fr','mid','fine','big','xx','yy','parts')]; S1=lambda a:a[...,None]; T=mk('torso'); lg=mk('legL','legR'); sh=mk('shoeL','shoeR'); gold=hx('#b8923f'); scr=S1(1+.06*fine+.14*big+.12*mid)
    from eracfg import skinhex; sk=hx(skinhex(c.get('sk5','#b98668')))
    def uv(n):
        p=[q for q in parts if q.name==n]
        if not p or getattr(p[0],'rect',None) is None: return None
        X,Y,w,h_=p[0].rect; return (xx-X)/w,(yy-Y)/h_
    def met(m,col,a=1.,r=.33): put(m,hx(col)*scr,a,rough=r,metal=1.)
    lac=lambda m,col,a=1.,r=.34:put(m,hx(col)*S1(1+.05*fine+.16*big+.10*mid),a,rough=r,metal=0)
    k=c['hat']; hy=y-HC[1]; hz=z-HC[2]; fz=hz>0; ah=np.arctan2(x,hz); ht=mk('hat'); uT=np.arctan2(x,z+.01)*.15
    if c.get('jp6'): japan_(locals())
    else: old_(locals())
def japan_(L):
    c,mk,put,ed,cloth,hx,ss,dots,seg,fbm,x,y,z,P,N_,H,ax,fr,mid,fine,big,xx,yy,parts,T,lg,sh,gold,scr,uv,met,lac,k,hy,hz,fz,ah,ht,uT,S1=[L[q] for q in 'c mk put ed cloth hx ss dots seg fbm x y z P N_ H ax fr mid fine big xx yy parts T lg sh gold scr uv met lac k hy hz fz ah ht uT S1'.split()]
    od=hx(c.get('odo','#3a4f86')); dk=hx('#0e0c0b')
    def lame(m,u,v,col,n,rows,dense=0): # 一段段的横札板 + 威毛
        lac(m,col); f_=(v*rows)%1; put(m,dk,ed(np.minimum(f_,1-f_)-.05,.03),h=-2.4); put(m,hx(col)*1.7,ed(np.abs(f_-.12)-.03,.03)*.35); H[:]=H+m*f_*1.8
        q=np.abs((u*n)%1-.5); t=np.sin(v*rows*2*np.pi*3+u*40)
        put(m,od*S1(1+.18*t+.12*mid),(ed(np.abs(q-.16)-.060,.03) if not dense else ed(.44-q,.03))*ed(np.abs(f_-.62)-.36,.04),rough=.88,h=1.6)
    # ---- 胴 ----
    cu=mk('cuirass')
    if cu.any():
        lac(cu,c['dou']); v=(y-1.0)/.052; f_=v%1; put(cu&(y<1.30),dk,ed(np.minimum(f_,1-f_)*.052-.0013,.001)*.85,h=-1.8); put(cu&(y<1.30),hx(c['dou'])*2.2,ed(np.abs(f_-.10)*.052-.0016,.0015)*.35)
        put(cu,dk,ed(np.abs(np.abs(uT)-.225)-.0016,.001),h=-2.); put(cu,hx('#7a6a4a'),ed(np.abs(y-1.345-.0*ax)-.0035,.0015)*(ax<.10)*.8,rough=.4,metal=1.,h=1.2)
        if c.get('mon'): put(cu&fr,hx(c['mon'])*S1(1+.08*mid),ed(np.hypot(x,y-1.225)-.048,.0018),rough=.5)
        if c.get('gild'): put(cu&fr,gold,ed(np.minimum(np.abs(np.hypot(x,y-1.225)-.046)-.004,np.hypot(x,y-1.225)-.020),.0015),rough=.35,metal=1.,h=1.6)
    ob=cloth('#d8cfba' if c.get('sode') else '#4a4438'); put(T|cu,ob*S1(1+.16*np.sin(y*900+x*40)),ed(np.abs(y-1.018)-.017,.002),rough=.9,metal=0,h=2.); put((T|cu)&fr,ob*.85,ed(np.maximum(np.abs(x-.02)-.026,np.abs(y-1.012)-.022),.004),rough=.9,metal=0,h=3.)
    m=mk('kusa'); u_=uv('kusa')
    if m.any(): i=(u_[0]*7)%1; lame(m,i,u_[1],c['kusac'],5,5,1 if c.get('gild') else 0); put(m,dk,ed(np.minimum(i,1-i)-.03,.02),h=-1.)
    m=mk('sode')
    if m.any(): lame(m,((xx-.7)/.3/.25)%1,((yy-.6)/.2-.56)/.42,c['kusac'],9,6,1)
    # ---- 臂：笼手 ----
    for s in 'LR':
        a=mk('arm'+s); q=RJ[BI['uarm'+s]]; e_=RJ[BI['farm'+s]]; w_=RJ[BI['hand'+s]]; d1=(e_-q)/np.linalg.norm(e_-q); d2=(w_-e_)/np.linalg.norm(w_-e_); L1=np.linalg.norm(e_-q); Lf=np.linalg.norm(w_-e_); t1=(P-q)@d1; t2=(P-e_)@d2; t=np.where((t1<L1)&(t2<0),t1,L1+np.maximum(t2,0)); an=np.arctan2(z-q[2],y-q[1])
        if c.get('kote'):
            m=a&(t>.12); put(m,hx('#26232a')*S1(1+.12*fine),1.,rough=.9,metal=0); r_=np.sin(t*620)*np.sin(an*34); put(m,np.array([.33,.33,.35]),(r_>.25)*.85,rough=.45,metal=1.,h=1.2)
            f=np.abs(((an/(2*np.pi))*9)%1-.5); pl_=ed(np.maximum(np.abs(t-(L1+Lf*.52))-Lf*.36,(f-.36)*.12),.003); lac(a,'#1c1716',pl_); H[:]=H+a*pl_*2.2; put(a,hx('#5b1f1a'),ed(np.abs(t-(L1+Lf*.10))-.006,.002)+ed(np.abs(t-(L1+Lf*.94))-.006,.002),rough=.85,metal=0,h=1.4)
        else: put(a,cloth(c['coat'])*.62,ed(np.abs(t-(L1+Lf*.60))-.0045,.002),h=1.2)
    # ---- 腿 ----
    al=np.arctan2(x-np.sign(x)*.095,z); gv=mk('greave')
    if c.get('haid'):
        m=lg&(y>.50)&(y<.84)&(np.abs(al)<1.75); lac(m,'#231d1b'); a_=np.abs(((al*3.4)%1)-.5); b_=((y*26)%1); put(m,dk,ed(np.minimum(.5-a_,np.minimum(b_,1-b_))-.07,.03),h=-2.2); put(m,od,ed(np.hypot((a_-.0)*.5,b_-.5)-.10,.03)*.9,rough=.85); put(lg,hx('#5b1f1a'),ed(np.abs(y-.50)-.008,.002)*(np.abs(al)<1.8),h=1.4)
    if gv.any():
        if c['greave']=='kya': kc=cloth(c['kyac']); put(gv,kc,1.,rough=.93,metal=0); put(gv,kc*.55,ed(np.minimum(np.abs(y-.40),np.abs(y-.17))-.0055,.002),h=1.8)
        else: lac(gv,'#1c1716'); q=np.abs(((al*3.0)%1)-.5); put(gv,dk,ed(.5-q-.05,.03),h=-2.6); put(gv,hx('#3a2a20'),ed(np.minimum(np.abs(y-.38),np.abs(y-.18))-.010,.002),rough=.85,h=1.8)
    st=hx('#b3955c')*S1(1+.3*np.sin(z*900+x*300)); ta=c.get('mount') or c.get('sode'); put(sh,cloth('#2a2d38') if ta else hx(L['skinhex']('#b98668')),1.,rough=.9 if ta else .56,metal=0); put(sh,st,np.clip(ed(y-.016,.002)+ed(np.abs(ax-.150-.10*np.clip(.10-z,0,1))-.005,.002)*(y>.02)*0+ed(np.abs(y-.075+.35*np.clip(z-.02,0,1))-.006,.002)+ed(np.abs(z-.055-.4*np.abs(ax-.20))-.006,.002)*(y>.02),0,1),rough=.95,h=1.6)
    # ---- 刀 ----
    sc=mk('scab')
    if sc.any(): lac(sc,'#17100e' if not c.get('gild') else '#6b1a16',1.,.28); put(sc,hx('#c9b88a')*S1(1+.3*np.sin(z*900)),ed(np.abs(z-.02)-.016,.002),rough=.8,h=1.6)
    h2=mk('hilt2'); q=np.abs(np.sin(z*230+y*60)*np.sin(z*230-y*60)); put(h2,hx('#d8cfba'),1.,rough=.8,metal=0); put(h2,hx('#1c1a22'),ed(.36-q,.08),rough=.85,h=1.2)
    qv=mk('quiv')
    if qv.any(): q=fbm(xx*420,yy*60,3,s=91)-.5; put(qv,hx('#3a2a1e')*S1(1+1.4*q),1.,rough=.96,metal=0); H[:]=H+qv*q*7
    # ---- 头 ----
    if k=='jing':
        lac(ht,c['hatc']); r=np.hypot(x,hz); put(ht,hx(c['hatc'])*2.,ed(np.abs(((ah/(2*np.pi)*8)%1)-.5)*r*.78-.0012,.0012)*.5,h=1.2); put(ht,dk,ed(-(r-.196),.002)*.7); up=N_[...,1]>-.2; put(ht&up,hx(c['mon']),ed(np.hypot(x,(hz-.128)*1.1)-.030,.002),rough=.5); put(ht&~up,hx('#4a2a1e'),1.,rough=.6); put(mk('tail2'),cloth(c['tailc6']),1.,rough=.95,metal=0)
    if k=='kab':
        lac(mk('hat','visor','cheek'),c['hatc']); q=np.abs(((ah/(2*np.pi)*12)%1)-.5); put(ht,hx(c['hatc'])*2.1,ed((.5-q)*np.hypot(x,hz)*.52-.0014,.0012)*(hy>-.01)*.6,h=1.8); put(ht,gold,ed(np.hypot(((ah/(2*np.pi)*14)%1-.5)*.048,hy+.020)-.0036,.0012)*.9,rough=.35,metal=1.,h=1.6); put(ht,gold,ed(np.hypot(x,hz)-.016,.002)*(hy>.08),rough=.35,metal=1.,h=1.5)
        t_=uv('tail2'); lame(mk('tail2'),t_[0],t_[1],c['hatc'],20,5,1); put(mk('cheek'),gold,ed(np.abs(((xx-.8)/.2/.15)%1-.5)-.12,.05)*0,rough=.4); cr=mk('crest'); cc=c.get('maedc','#c2a23f'); put(cr,hx(cc)*scr*S1(1+0*x),1.,rough=.30,metal=1.)
    if k=='kasho': m=mk('hat','hoodc')|(mk('head')&(y<1.530)); fd=fbm(x*30+z*18,y*30,4,s=19)-.5; put(m,cloth(c['hatc'])*S1(1+.16*fd),1.,rough=.95,metal=0); H[:]=H+m*fd*5
    if c.get('mask6'):
        m=mk('head')&(y<1.556+.10*np.clip(ax-.03,0,.1))&(y>1.44)&(z>.015); lac(m,c['mask6'],1.,.32); put(m,dk,ed(np.maximum(ax-.020,np.abs(y-1.4870)-.0030),.0012),h=-3.); put(m,hx('#7a1a16'),ed(np.maximum(ax-.022,np.abs(np.abs(y-1.4870)-.0052)-.0016),.0012)); put(m,hx('#cfc7b4')*S1(1+.5*np.sin(x*900)),ed(np.maximum(np.abs(ax-.020)-.016,np.abs(y-1.503+.35*(ax-.02))-.0036),.0015)*.9,rough=.9,h=1.5); put(m,hx(c['mask6'])*2.6,ed(np.abs(np.hypot((ax-.030)*.9,y-1.520)-.017)-.0016,.0015)*.4)
    # ---- 指物、母衣 ----
    pb=mk('sashp'); put(pb,hx('#a88a4e')*S1(1+.2*fine),1.,rough=.6,metal=0)
    m=mk('sashf')
    if m.any():
        su,sv=uv('sashf'); wv=.5+.5*np.sin(su*300)*np.sin(sv*560)
        if c.get('horo'): put(m,cloth(c['horo'])*S1(.90+.2*wv),1.,rough=.85,metal=0); q=np.abs(((su*6)%1)-.5); put(m,cloth(c['horo'])*.55,ed(.5-q-.04,.03),h=-1.5); put(m,gold,ed(np.hypot((su-.5),(sv-.45))-.11,.006),rough=.4,metal=1.)
        else:
            put(m,cloth(c['sashc'])*S1(.92+.16*wv),1.,rough=.88,metal=0); d=np.hypot((su-.5)*.34,(sv-.24)*.74)-.105; col=hx('#a8281f') if hx(c['sashc']).mean()>.4 else hx('#d8cfba'); put(m,col,ed(d,.004)); put(m,hx('#17130f') if hx(c['sashc']).mean()>.4 else col,ed(np.abs(sv-.86)-.045,.006)+ed(np.abs(sv-.66)-.045,.006),rough=.88)
    # ---- 兵器 ----
    lac(mk('shaft'),'#1d1614' if c['arm'] in('naga','nagi') else '#4a1c14',1.,.36); put(mk('phead','blade','ahead'),np.array([.66,.67,.70])*scr,1.,rough=.20,metal=1.); g_=mk('grip'); q=np.abs(np.sin(yy*1500+xx*900)*np.sin(yy*1500-xx*900)); put(g_,hx('#d8cfba'),1.,rough=.8,metal=0); put(g_,hx('#1c1a22'),ed(.42-q,.08),rough=.85,h=1.2); put(mk('hilt'),hx('#2a2624'),1.,rough=.5,metal=1.)
    if c['arm']=='yumi': b=mk('bowst'); lac(b,'#1f1512',1.,.30); put(b,hx('#cdbb8c'),ed(np.abs(((y*5+x*0+xx*60)%1)-.5)-.07,.03)*.0+ed(np.abs(((yy*160)%1)-.5)-.10,.04)*.9,rough=.8,h=1.4)
    if c['arm']=='tane': put(mk('stock'),hx('#5b3018')*S1(1+.30*(fbm(xx*30,yy*400,3,s=51)-.5)*2),1.,rough=.40,metal=0); put(mk('barrel'),np.array([.20,.20,.21])*scr,1.,rough=.42,metal=1.); put(mk('lock','cock','band','guard'),hx('#a8843e')*scr,1.,rough=.36,metal=1.); put(mk('match'),hx('#b8a67a'),1.,rough=.95,metal=0)
# ---------- 减面预算 ----------
X6=(dict(beard6=90,kusa=460,sode=240,sashf=150,sashp=60,comb6=60,knot=20),dict(beard6=26,kusa=130,sode=64,sashf=44,sashp=16,comb6=16,knot=8),dict(beard6=10,kusa=40,sode=18,sashf=20,sashp=8,comb6=6))
# 挽马
for a_,h1_,h2_ in(('eg','#6b3a1a','#3a1f12'),('ht','#5b2f16','#2a1710'),('my','#8a6a44','#4a2412'),('yi','#4a2412','#6b3a1a'),('zw','#7a4420','#5b2f16'),('nv','#3a1f12','#1f1411'),('el','#8a6a48','#6b5a48'),('ji','#3a1f12','#5b2f16'),('cu','#5b2f16','#2a1710')):
    N[a_+'_h1']=C5.h(C_(B5),'#7a5a34','bareh','glad',horse=h1_,draft=1); N[a_+'_h2']=C5.h(C_(B5),'#7a5a34','bareh','glad',horse=h2_,draft=1)
def reg(): C5.N.update(N)
def old_(L):
    c,mk,put,ed,cloth,hx,ss,dots,seg,fbm,x,y,z,P,N_,H,ax,fr,mid,fine,big,xx,yy,parts,T,lg,sh,gold,scr,uv,met,lac,k,hy,hz,fz,ah,ht,uT,S1,sk,g=[L[q] for q in 'c mk put ed cloth hx ss dots seg fbm x y z P N_ H ax fr mid fine big xx yy parts T lg sh gold scr uv met lac k hy hz fz ah ht uT S1 sk g'.split()]
    SK=lambda m,a=1.:put(m,sk*S1(1+.05*fine+.09*mid),a,rough=.56,metal=0); bz=BZ if not c.get('gild') else '#c2a04e'; sg=mk('skirt'); al=np.arctan2(x-np.sign(x)*.095,z)
    if not any(c.get(q) for q in('eg6','bron','bigb6','fring6','hatw6')) and c['hat'] not in E6.HAT7: return
    # ---- 躯干 ----
    if c.get('band6'): bd=hx(c['band6'])*S1(1+.12*np.sin((x+y)*700)+.1*mid); put(T,bd,ed(np.where(fr,seg(x,y,(.11,1.41),(-.165,1.02)),seg(x,y,(.10,1.42),(-.16,1.02)))-.024,.002)*(y>1.01)*(y<1.44),rough=.85,metal=0,h=1.8)
    if c.get('quilt6'):
        q=hx(c['quilt6'])*S1(1+.08*fine+.10*mid); m=T&(y<1.395); f_=((y-1.0)/.034)%1; put(m,q,1.,rough=.92,metal=0); put(m,q*.55,ed(np.minimum(f_,1-f_)*.034-.0022,.0015),h=-2.); H[:]=H+m*np.sin(f_*np.pi)*2.2; b=np.floor((y-1.0)/.034)%3==1; put(m,hx(c['quilb'])*S1(1+.1*mid),b*.92,rough=.9,metal=0); put(T,hx(c['quilb']),ed(np.abs(y-1.395)-.006,.002),rough=.9,h=1.)
        if c.get('dot6',1) and c['hat']=='warv': qx=((uT/.030)%1)-.5; qy=(((y-1.0)/.034*1.)%1)-.5; put(m,hx('#e0d4bc'),ed(np.hypot(qx*.030,qy*.034)-.0052,.0012)*(~b),rough=.85)
    if c.get('dend'): # 登德拉铜甲：几道大圈套成的筒甲
        m=T&(y<1.40); met(m,bz); f_=((y-1.0)/.088)%1; put(m,hx('#1a120a'),ed(np.minimum(f_,1-f_)*.088-.0022,.0015)*(y<1.27),h=-3.); H[:]=H+m*(1-f_)*3.*(y<1.27); put(T&fr,hx(bz)*.4,ed(np.abs(ax-.0)-.0,.001)*0); put(T,hx(bz)*1.15,ed(np.abs(y-1.392)-.010,.002),rough=.33,metal=1.,h=2.6)
        for s in 'LR': q=RJ[BI['uarm'+s]]; e_=RJ[BI['farm'+s]]; d_=(e_-q)/np.linalg.norm(e_-q); t=(P-q)@d_; a=mk('arm'+s)&(t<.10); met(a,bz); put(a,hx('#1a120a'),ed(np.abs(t-.03)-.002,.0015),h=-2.)
    if c.get('disc6') is not None:
        for A_ in(((.115,1.41),(-.150,1.03)),((-.115,1.41),(.150,1.03))): put(T,hx('#7a4a2a')*S1(1+.2*mid),ed(seg(x,y,*A_)-.015,.002)*(y>1.02)*(y<1.44),rough=.65,metal=0,h=2.)
        if c['disc6']: r=np.hypot(x,y-1.225); met(T&(r<.062),BZ); put(T,hx(BZ),ed(r-.060,.0015),rough=.33,metal=1.,h=3.2); put(T,hx(BZ)*.42,ed(np.minimum(np.abs(r-.045),np.abs(r-.020))-.0016,.001),h=-1.)
    if c.get('coll6'): r=np.hypot(x*1.,(y-1.44)*1.15); m=T&(r<.155)&(y>1.27); i=np.floor(r/.0135)%3; put(m,np.where((i==0)[...,None],hx('#1f4a7a'),np.where((i==1)[...,None],hx('#c2a04e'),hx('#a83a2a'))),1.,rough=.45,metal=0,h=1.); put(m,hx('#1a120a'),ed(np.abs(((np.arctan2(x,1.44-y)*24)%1)-.5)-.06,.04)*.35)
    if c.get('fur6'): m=T&(y>1.10)&(y<1.40)&(x>-.3); q=fbm(xx*420,yy*70,3,s=91)-.5; w=ed(-(y-1.13-.05*np.sin(uT*40)-.45*np.clip(-x,0,1)),.02); put(m,hx(c['fur6'])*S1(1+1.3*q),w,rough=.97,metal=0); H[:]=H+m*w*q*8
    if c.get('tig6'): # 虎皮
        q=fbm(xx*420,yy*70,3,s=91)-.5; m=mk('paul')|(T&(y>1.31)&(y<1.42)); st=np.abs(((y*15+np.sin(uT*22)*.35+.4*q)%1)-.5); put(m,hx('#c98a3a')*S1(1+.6*q),1.,rough=.97,metal=0); put(m,hx('#1c1512'),ed(st-.15,.08),rough=.97); H[:]=H+m*q*7
    # ---- 下摆 ----
    if sg.any():
        su,sv=uv('skirt')
        if c.get('leop'): q=np.hypot(((su*22+.5*(np.floor(sv*9)%2))%1)-.5,((sv*9)%1)-.5); put(sg,hx('#2a1a12'),ed(np.abs(q-.26)-.08,.06)*.8,rough=.95)
        elif c.get('eg6'): f_=np.abs(((su*64)%1)-.5); put(sg,cloth(c['skc'])*.70,ed(f_-.10,.10)*.55,h=-1.2); a_=np.abs(np.arctan2(x,z)); put(sg,cloth(c['skc'])*1.05,ed(a_-(.34-.16*sv),.02),rough=.8,h=2.2); put(sg,cloth(c['skc'])*.6,ed(np.abs(a_-(.34-.16*sv))-.012,.01),h=-1.)
        if c.get('fring6'): fr_=hx(c['fring6'])*S1(1+.10*mid); st=np.abs(((su*150)%1)-.5); put(sg,fr_,ed(np.abs(sv-.905)-.095,.006),rough=.92,metal=0,h=1.); put(sg,fr_*.45,ed(st-.13,.10)*(sv>.835),h=-1.6); put(sg,cloth(c.get('trim') or c['skc'])*.7,ed(np.abs(sv-.805)-.012,.006),rough=.9,h=.8)
    if c.get('greave')=='leg6': gv=mk('greave'); gc=hx(c['grc'])*S1(1+.08*mid); put(gv,gc,1.,rough=.92,metal=0); put(gv,gc*.5,ed(np.abs(((y*17+al*.16)%1)-.5)-.06,.05)*.6,h=-1.2); put(gv,hx('#5b3a24'),ed(np.minimum(np.abs(y-.425),np.abs(y-.125))-.008,.002),rough=.8,h=1.6)
    m=mk('beard6')
    if m.any(): u_=uv('beard6') or (xx*9,yy*9); cu_=np.sin(yy*1900)*.6+np.sin(xx*1500+np.floor(yy*300)*1.6)*.6; put(m,hx(c['hair'])*S1(1+.55*cu_),1.,rough=.75,metal=0); H[:]=H+m*cu_*4; f=mk('head')&(z>.0)&(y<1.512+.40*np.clip(ax-.030,0,.06))&(y>1.40)&(np.hypot(ax,(y-1.4870)*2.2)>.021); put(f,hx(c['hair'])*S1(1+.5*np.sin(y*800)*np.sin(x*800)),1.,rough=.85,metal=0)
    # ---- 头 ----
    hc=hx(BZ if not c.get('hmet') else c['hmet'])
    if k in('hith','assh','assc','sherd','shanh','zhouh'): A_=mk('hat','cheek','tail2','nasal','comb6'); met(A_,c.get('hmet') or BZ)
    if k=='hith': put(ht,hc*.4,ed(np.abs(hy-.030)-.0018,.001)+ed(np.abs(hy+.014)-.0018,.001),h=-1.4); put(ht,hc*1.15,ed(np.abs(hy+.024)-.007,.002),h=1.8)
    if k in('assh','assc'): put(ht,hc*.4,sum(ed(np.abs(hy-b)-.0016,.001) for b in((-.014,.012,.026) if k=='assh' else(-.014,.016))),h=-1.4); put(ht,hx(BZ)*scr,ed(np.abs(hy+.002)-.010,.002)*(c.get('hmet')!=BZ),rough=.35,metal=1.,h=1.4); (put(ht,hc*.55,ed(np.abs(((ah/(2*np.pi)*10)%1)-.5)*(.12-.5*np.clip(hy-.05,0,1))-.0018,.001)*(hy>.05)*.6,h=-1.) if k=='assh' else 0)
    if k=='sherd': put(ht,hc*.4,ed(np.abs(hy-.004)-.0018,.001),h=-1.4); put(ht,hc*1.15,ed(np.hypot(((ah/(2*np.pi)*12)%1-.5)*.052,hy+.010)-.006,.002),h=2.); n_=mk('nasal'); put(n_&(ax>.03),hx('#d8ccb0')*S1(1+.2*mid),1.,rough=.5,metal=0)
    if k in('shanh','zhouh'):
        put(ht,hc*S1(1-.35*np.clip(fbm(xx*60,yy*60,4,s=33)-.45,0,1)),1.,rough=.42,metal=1.); put(ht,hx('#5b8a72'),np.clip(fbm(xx*90,yy*90,4,s=35)-.62,0,1)*1.2,rough=.7,metal=.2); put(ht,hc*.4,ed(np.abs(hy-(.0 if k=='zhouh' else -.012)*1.)-.0016,.001)*fz*0+ed(np.abs(np.abs(ah)-1.5)-.012,.01)*(hy<.0)*0,h=-1.4)
        if k=='shanh': # 兽面：双目、鼻梁、卷角
            F_=ht&fz&(hy>-.02); e=np.hypot((ax-.040)/1.5,hy-.028)-.0085; put(F_,hx('#17100a'),ed(np.abs(e-.0045)-.0022,.0015),h=-2.4); put(F_,hc*1.25,ed(e,.002),h=3.4); put(F_,hc*1.18,ed(np.maximum(ax-.0065,np.abs(hy-.030)-.045),.002),h=2.6); cl_=np.abs(np.hypot((ax-.045)*.9,hy-.068)-.018)-.0042; put(F_,hc*1.2,ed(np.maximum(cl_,-(hy-.054)),.002),h=2.6); put(F_,hx('#17100a'),ed(np.abs(cl_-.0045)-.0014,.001)*(hy>.05)*.8,h=-1.4); put(F_,hc*1.2,ed(np.abs(hy+.008)-.0045,.002)*(ax<.085),h=2.4)
        put(mk('crest'),hx(c.get('crestc','#a83a2e'))*S1(1+.7*(fbm(xx*700,yy*70,3,s=97)-.5)),1.,rough=.93,metal=0)
    if k=='boart': # 一圈圈切开的野猪牙片
        rh=.036; f_=((hy+.036)/rh)%1; row=np.floor((hy+.036)/rh); n_=30-5*row; dr=np.where(row%2==0,1,-1); q=(((ah/(2*np.pi))*n_+dr*.35*np.sin(f_*np.pi))%1); A_=mk('hat','cheek','tail2'); put(A_,hx('#dccfae')*S1(1+.10*mid),1.,rough=.42,metal=0); put(ht,hx('#4a3420'),ed(np.minimum(q,1-q)-.075,.05),rough=.8,h=-2.4); put(ht,hx('#4a3420'),ed(np.minimum(f_,1-f_)*rh-.0022,.0015),rough=.8,h=-2.); H[:]=H+ht*np.sin(q*np.pi)*2.4
        for nm in('cheek','tail2'): u_=uv(nm); m=mk(nm); (put(m,hx('#4a3420'),ed(np.abs(((u_[0]*(5 if nm=='cheek' else 26)+.3*np.sin(u_[1]*3.1))%1)-.5)*-1+.44,.04)*.85,rough=.8,h=-2.) if m.any() else 0)
    if k=='warv': A_=mk('hat','tail2'); put(A_,hx('#33241a')*S1(1+.2*mid),1.,rough=.75,metal=0); q=np.hypot((((ah/(2*np.pi))*20+.5*(np.floor((hy+.03)/.024)%2))%1-.5)*.034,((((hy+.03)/.024)%1)-.5)*.024)-.0055; put(ht,hx('#e0d4bc'),ed(q,.0015),rough=.8,h=.8); put(mk('nasal'),hx('#e0d4bc'),1.,rough=.5,metal=0)
    H5=mk('hair5')
    if k=='wig6':
        A_=mk('hair5','tail2'); hw=c.get('hatw6')
        if hw: s_=np.abs((((ah/(2*np.pi))*34)%1)-.5); put(A_,cloth(hw),1.,rough=.92,metal=0); put(A_,cloth(c['quilb'] if c.get('quilb') else '#3f5a7a'),ed(s_-.11,.05)*.9,rough=.92); H[:]=H+A_*s_*1.6
        else: q=np.sin((hy+.0)*620)*.5+np.sin(ah*46)*.5; st=fbm(xx*420,yy*60,3,s=95)-.5; put(A_,hx('#17100d')*S1(1+.55*q+.8*st),1.,rough=.75,metal=0); H[:]=H+A_*q*3.
        put(mk('hair5'),hx('#e0d8c4' if not hw else '#a83a2a'),ed(np.abs(hy-.020)-.006,.002)*(1 if hw else .0),rough=.85,h=1.4)
    if k=='khepr': put(ht,hx('#1c3f7a')*S1(1+.08*mid),1.,rough=.40,metal=0); q=np.hypot((((ah/(2*np.pi))*26+.5*(np.floor(hy/.017)%2))%1-.5)*.026,((hy/.017)%1-.5)*.017); put(ht,hx('#c2a04e'),ed(np.abs(q-.0045)-.0014,.001)*(hy>.0),rough=.35,metal=1.,h=1.6); put(ht,hx('#c2a04e'),ed(np.abs(hy+.018)-.010,.002),rough=.32,metal=1.,h=2.); put(mk('crest'),hx('#c2a04e')*scr,1.,rough=.3,metal=1.)
    if k=='nubh': q=np.sin(xx*2600)*np.sin(yy*2600); put(H5,hx('#120d0b')*S1(1+.6*q),1.,rough=.85,metal=0); H[:]=H+H5*q*4; put(H5,hx('#a83a2a'),ed(np.abs(hy-.020)-.007,.002),rough=.85,h=2.); put(mk('crest'),hx('#e6e0d0')*S1(1+.25*np.sin(yy*900)),1.,rough=.9,metal=0)
    if k=='elam': put(mk('knot'),hx(c.get('band','#a83a2a')),1.,rough=.85,metal=0)
    if k=='topk' and c.get('band'): put(mk('bun'),hx(c['band']),ed(np.abs(hy-.098)-.008,.002),rough=.85,h=1.5)
    if k in('hith','boart','warv','assc') and mk('crest').any(): st=fbm(xx*700,yy*70,3,s=97)-.5; cc=hx(c.get('crestc','#1c1613')); m=mk('crest'); put(m,cc*S1(1+.7*st),1.,rough=.93,metal=0); H[:]=H+m*st*8
    # ---- 盾 ----
    kd=c.get('shield')
    if kd in E6.SH6:
        r_,U_,D_=E6.SH6[kd][:3]; asp=(U_+D_)/2/r_; su,sv=uv('shield'); X,Y=(su-.5)*2.04,(sv-.5)*2.04; m=mk('shield'); bs=mk('boss'); bu,bv=uv('boss'); X=np.where(bs,(bu-.5)*2.8*.062/r_,X); Y=np.where(bs,((bv-.5)*2.8*.062+(U_-D_)/2)/((U_+D_)/2),Y); A_=m|bs; Yr=Y*asp; R=np.hypot(X,Yr); r2=np.hypot(X,Y); base=hx(c['trou']); dv=c.get('dev'); sp6=E6.SH6[kd][5]; ex=ey=None
        q=np.linspace(0,2*np.pi,241); E_=np.array([E6.edge6(sp6,r_,U_,U_ if math.cos(a)>0 else D_,math.sin(a),math.cos(a)) if sp6!='o' else (math.sin(a)*r_,math.cos(a)*U_) for a in q]); px,py=E_[:,0]/r_,((U_-D_)/2-E_[:,1])/((U_+D_)/2); th=np.arctan2(px,-py); o=np.argsort(th); rad=np.hypot(px,py)[o]; e_=np.interp(np.arctan2(X,-Y),th[o],rad,period=2*np.pi); rim=1-r2/np.maximum(e_,1e-3)   # 离盾沿的比例
        put(A_,base*S1(1+.12*mid+.06*fine),1.,rough=.85,metal=0)
        if dv=='cow':
            f_=fbm(X*1.5+3.1,Yr*1.3+1.7,4,s=61); q=fbm(xx*300,yy*300,3,s=62)-.5; put(A_,hx('#3a2418' if base.mean()>.42 else '#d8c8a4')*S1(1+.3*q),ed(.56-f_,.03),rough=.92,metal=0); H[:]=H+A_*q*4; put(A_,hx('#5b3a22')*S1(1+.2*mid),ed(rim-.075,.012),rough=.7,h=2.); put(A_,hx('#1f140d'),ed(np.abs(rim-.085)-.008,.006),h=-1.4); st=np.abs(((np.arctan2(X,-Y)/(2*np.pi)*46)%1)-.5); put(A_,hx('#d8c8a4'),ed(np.maximum(np.abs(rim-.040)-.014,st-.10),.01)*.9)
            if kd=='egs': put(A_,hx(BZ)*scr,ed(np.hypot(X,(Y+.42)*asp)-.18,.012),rough=.35,metal=1.,h=3.); put(A_,hx(BZ)*.45,ed(np.abs(np.hypot(X,(Y+.42)*asp)-.10)-.012,.01),h=-1.)
            if kd=='fg8': put(A_,hx('#5b3a22'),ed(np.abs(X)-.055,.012)*(np.abs(Yr)<1.2),rough=.7,h=3.)
        if dv=='mrim': put(A_,hx(c['devc']),ed(np.abs(rim-.10)-.045,.010),rough=.85,h=.8); st=np.hypot((((np.arctan2(X,-Y)/(2*np.pi)*28)%1)-.5)*.22,rim-.10); put(A_,base*.6,ed(st-.030,.010)); put(A_,hx(BZ)*scr,ed(R-.16,.012),rough=.35,metal=1.,h=3.); put(A_,hx(BZ)*.45,ed(np.abs(R-.10)-.010,.008),h=-1.); put(A_,hx('#2a1a10'),ed(rim-.035,.01),h=1.6)
        if dv=='stud': put(A_,hx('#5b3a22'),ed(rim-.06,.01),rough=.7,h=2.); d=np.full_like(X,9.)
        if dv=='stud':
            for rr,n in((.0,1),(.36,6),(.68,12)):
                for i in range(n): a=2*np.pi*i/n; d=np.minimum(d,np.hypot(X-rr*np.sin(a),Yr-rr*np.cos(a)))
            put(A_,hx(BZ)*scr,ed(d-.085,.012),rough=.33,metal=1.,h=3.4); put(A_,hx('#1f140d'),ed(np.abs(d-.095)-.010,.008)*.8)
        if dv in('tao','zhou'):
            rd,bk=hx('#a83a2e'),hx('#17100d'); put(A_,hx('#2a1a14' if dv=='tao' else '#5b1f18')*S1(1+.1*mid),1.,rough=.45,metal=0); b_=np.maximum(np.abs(X),np.abs(Y)); put(A_,rd if dv=='tao' else hx('#d8ccb0'),ed(np.abs(b_-.86)-.030,.012)+ed(np.abs(b_-.74)-.012,.010),rough=.5,h=.8)
            for s in(-1,1): yb=(Yr-.0)-s*.55; e=np.hypot((np.abs(X)-.30)/1.35,yb)-.085; put(A_,rd if dv=='tao' else hx('#d8ccb0'),ed(np.abs(e-.055)-.022,.01)*(b_<.70)); put(A_,hx(BZ)*scr,ed(e,.01)*(b_<.70),rough=.35,metal=1.,h=2.6); cl_=np.abs(np.hypot(np.abs(X)-.36,yb+.22)-.13)-.030; put(A_,rd if dv=='tao' else hx('#d8ccb0'),ed(cl_,.01)*(b_<.70)); put(A_,rd if dv=='tao' else hx('#d8ccb0'),ed(np.maximum(np.abs(X)-.045,np.abs(yb)-.24),.01)*(b_<.70)); put(A_,hx('#e0d4bc'),ed(np.maximum(np.abs(yb-.24)-.030,np.abs(X)-.34+.0*yb),.01)*(np.sin(X*40)>-.3)*(b_<.70))
        if dv=='wkr': a_=np.arctan2(X,-Yr); q=np.floor(R*13)%2; w_=np.sin(a_*np.maximum(np.round(R*13)*4,4)+q*np.pi); put(A_,base*S1(1+.24*w_),1.,rough=.9,metal=0); H[:]=H+A_*(w_*2.+np.cos(R*13*2*np.pi)*1.6); put(A_,hx('#5b3a22'),ed(rim-.07,.012),rough=.7,h=2.4); put(A_,hx(BZ)*scr,ed(R-.19,.012),rough=.35,metal=1.,h=3.)
        if dv=='wkr' and kd=='ast': f_=np.abs(((Yr*2.2)%1)-.5); put(A_,hx('#5b3a22'),ed(np.abs(np.abs(Yr)-.62)-.045,.01),rough=.7,h=2.6)
        if dv=='ros6': a_=np.arctan2(X,-Yr); put(A_,hx(c['trou'])*scr,1.,rough=.33,metal=1.); put(A_,hx(c['trou'])*.40,sum(ed(np.abs(R-b)-.010,.008) for b in(.26,.52,.60,.90)),h=-1.6); pt=np.abs(((a_/(2*np.pi)*16)%1)-.5); put(A_,hx('#7a2a22'),ed(np.maximum(np.abs(R-.40)-.10,pt-.30+.0*R),.02)*.0+ed(np.maximum(np.abs(R-.40)-.11,.16-pt+.6*np.abs(R-.40)),.03)*.85,rough=.5,metal=0); H[:]=H+A_*np.cos(R*18)*1.2
        put(mk('spine5'),hx('#7a5a36')*S1(1+.25*fine+.2*mid),1.,rough=.8,metal=0)
    # ---- 兵器 ----
    if c.get('bron') or c['arm'] in('ge1','ge2','jit','geh','yue'): W_=hx('#b8924a' if not c.get('gild') else '#c9a64e')*scr; put(mk('blade','ahead','phead'),W_,1.,rough=.30,metal=1.)
    if c['arm'] in('ge1','ge2','jit','geh','yue'): put(mk('shaft'),hx('#4a1c14')*S1(1+.15*fine),1.,rough=.42,metal=0); put(mk('shaft'),hx('#c9b088'),ed(np.abs(((yy*160)%1)-.5)-.08,.04)*.5,rough=.8)
    if c['arm']=='yue': b=mk('ahead','blade'); put(b,hx('#17100a'),ed(np.abs(np.hypot(xx*0+((xx*40)%1)-.5,((yy*40)%1)-.5)-.25)-.05,.05)*.25,h=-1.)
    if c['arm'] in('abow','sbow'): b=mk('bowst'); put(b,hx('#8a5a30' if c['arm']=='sbow' else '#5b3420')*S1(1+.2*fine),1.,rough=.5,metal=0); put(b,hx('#d8c8a4'),ed(np.abs(((yy*120)%1)-.5)-.10,.05)*(.7 if c['arm']=='abow' else .3),rough=.8)
KEEPF=[k for k,c in N.items() if c.get('mask6') or c.get('bigb6') or c['hat']=='kasho']   # 脸上画了面颊、胡子、裹布：调肤色时别盖掉
