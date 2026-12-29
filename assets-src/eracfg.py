"""1492–1763 各兵种的配色与部件清单，以及新部件的上色。paint.py 在两处回调 cloth_() 与 gear_()"""
import numpy as np
from era import *
# 预先换算成 skin.py 提亮后的肤色，四肢与脸才接得上
def skinhex(c,g=2.9):
    l=(np.array([int(c[i:i+2],16) for i in(1,3,5)])/255.)**2.2; n=l**.93*g*np.array([.93,1.,1.06]); n=n/(1+n*.35); return '#%02x%02x%02x'%tuple((np.clip(n,0,1)**(1/2.2)*255).round().astype(int))
D=dict
B16=D(type='plain',strap='coat',turn='coat',belts=None,mud=.45,neck='skin')
B17=D(type='plain',strap='coat',turn='coat',belts=None,mud=.6,neck='linen',locks=1,foot=1)
B18=D(type='c18',strap='coat',belts='#cfc8b6',nb=1,mud=.55,neck='linen',queue=1,foot=1,hat='tricorne',lace='#cfcabd',wool='#cfcabd',gait='#1c1a1a',trou='#cfc7b2',skirt=(.55,.40,.42),hair='#b9b4aa')
def C_(b,**k): return {**b,**k}
CFG2={}
# ---- 1492–1559 ----
es=C_(B16,button='#8a6a3a',hair='#2a1c12')
CFG2.update(
 es_pike=C_(es,coat='#7a2a22',trou='#8b8171',cuff='#7a2a22',pipe='#c2a23f',collar='#7a2a22',hat='morion',arm='pike',slash='#c2a23f',puff=(.70,.052),hose='#6e2a24',foot='pike',sset='pik',sword=1,cuir=1,tass=.70,coif=0),
 es_sword=C_(es,coat='#4a3426',trou='#3d2c22',cuff='#4a3426',pipe='#8a6a3a',collar='#4a3426',hat='cabas',arm='sword',shield='steel',slash='#8a2620',puff=(.70,.050),hose='#5b4a3a',foot='swd',sset='swd',cuir=1,tass=.72,paul=1),
 es_arq=C_(es,coat='#8a5a2a',trou='#4a2a20',cuff='#8a5a2a',pipe='#3a1f16',collar='#8a5a2a',hat='morion',arm='match',slash='#d8cfae',puff=(.70,.055),hose='#7a2a22',foot='gun',apost=1,sword=1),
 es_lance=C_(es,coat='#8d8f92',trou='#8d8f92',cuff='#8d8f92',pipe='#3a3a3c',collar='#8d8f92',hat='close',arm='lance',plate=1,cuir=1,tass=.66,paul=1,mount=1,mset='lan',shab='#8a2620',lace='#c2a23f',horse='#2a1a12',bard=1,skirt=(.66,.55,.30),skc='#8a2620',boot=1,glove='steel',plume='#b03028'),
 es_gin=C_(es,coat='#9a8a64',trou='#7a2a22',cuff='#9a8a64',pipe='#7a2a22',collar='#9a8a64',hat='cabas',arm='lance0',mount=1,mset='lan',shield='adarga',adg='#2f2723',shab='#7a2a22',lace='#c2a23f',horse='#6b3a1e',mail=1,boot=1,skirt=(.66,.45,.30),skc='#9a8a64'),
 es_art=C_(es,coat='#5b4632',trou='#4a3a2c',cuff='#5b4632',pipe='#3a2c20',collar='#5b4632',hat='beret0',hatc='#2a1f1c',arm='staff',slash='#8a2620',puff=(.68,.050),hose='#8a7a62'),
 es_gen=C_(es,coat='#2c2622',trou='#2c2622',cuff='#c2a23f',pipe='#c2a23f',collar='#2c2622',hat='beret',hatc='#5b1c18',plume='#d8d4c8',arm='sword',mount=1,cuir=1,gild=1,tass=.68,paul=1,shab='#7a1f1c',lace='#c2a23f',horse='#1f1510',boot=1,skirt=(.62,.40,.35),skc='#5b1c18',slash='#c2a23f'),
 fv_pike=C_(B16,coat='#8a2620',trou='#8a2620',cuff='#d8cfae',pipe='#d8cfae',collar='#8a2620',hat='beret',hatc='#7a1f1c',plume='#d8d4c8',arm='pike',slash='#d8cfae',puff=(.56,.060),hose='#d0c6a4',foot='pike',sset='pik',sword=1,hair='#7a5630',cross='#d8d4c8',cuirf=.35),
 fv_xbow=C_(B16,coat='#2f4a78',trou='#5b5348',cuff='#2f4a78',pipe='#d8cfae',collar='#2f4a78',hat='pot',arm='xbow',slash='#d8cfae',puff=(.74,.040),hose='#8a7a5a',foot='bow',sset='bow',sword=1,hair='#4a3220',jack=1,cross='#d8d4c8'),
 fv_arq=C_(B16,coat='#3a5a86',trou='#a88a4a',cuff='#d8cfae',pipe='#d8cfae',collar='#3a5a86',hat='beret0',hatc='#1c1a1a',arm='match',slash='#c2a23f',puff=(.62,.056),hose='#3a5a86',foot='gun',apost=1,sword=1,hair='#4a3220',cross='#d8d4c8'),
 fv_gend=C_(B16,coat='#9a9b9c',trou='#9a9b9c',cuff='#9a9b9c',pipe='#3a3a3c',collar='#9a9b9c',hat='close',arm='lance',plate=1,cuir=1,tass=.64,paul=1,mount=1,mset='lan',shab='#24407c',lace='#c2a23f',horse='#3a2214',bard=1,skirt=(.64,.55,.30),skc='#24407c',boot=1,glove='steel',plume='#d8d4c8',fleur=1),
 fv_arch=C_(B16,coat='#24407c',trou='#5b5348',cuff='#24407c',pipe='#c2a23f',collar='#24407c',hat='pot',arm='lance0',mount=1,mset='lan',cuir=1,shab='#24407c',lace='#c2a23f',horse='#5b2f16',boot=1,skirt=(.66,.45,.30),skc='#24407c',paul=1),
 fv_art=C_(B16,coat='#5a5a4a',trou='#6b5a40',cuff='#5a5a4a',pipe='#2c2a24',collar='#5a5a4a',hat='beret0',hatc='#24304a',arm='staff',slash='#d8cfae',puff=(.68,.048),hose='#8a7a5a',hair='#4a3220'),
 fv_gen=C_(B16,coat='#24407c',trou='#d0c6a4',cuff='#c2a23f',pipe='#c2a23f',collar='#24407c',hat='beret',hatc='#1c1a1a',plume='#d8d4c8',arm='sword',mount=1,cuir=1,gild=1,tass=.68,paul=1,shab='#24407c',lace='#c2a23f',horse='#8a8a86',grey=1,boot=1,skirt=(.62,.40,.35),skc='#24407c',slash='#c2a23f',fleur=1,hair='#4a3220'))
AZ=D(type='az',coat='#8f5a3c',trou='#8f5a3c',cuff='#8f5a3c',pipe='#8f5a3c',collar='#8f5a3c',strap='coat',turn='coat',belts=None,mud=.25,neck='skin',hair='#0e0a08',sk='#8a5a40',nocol=1,bare=1,foot='swd',sset='swd',flap=1,sandal=1)
CFG2.update(
 az_war=C_(AZ,hat='azhair',arm='macua',shield='chim',vest='#cfc6ae',shc=('#c8a83c','#9a2a22','#1f5a4a'),paintf='#8e2420'),
 az_eag=C_(AZ,hat='eagle',arm='macua',shield='chim',suit='eagle',coat='#6b4a30',trou='#6b4a30',cuff='#c9a23c',shc=('#d8cfae','#24407c','#9a2a22'),bare=0),
 az_jag=C_(AZ,hat='jaguar',arm='macua',shield='chim',suit='jaguar',coat='#b8802e',trou='#b8802e',cuff='#b8802e',shc=('#24407c','#c8a83c','#d8cfae'),bare=0),
 az_bow=C_(AZ,hat='azhair',arm='bow',foot='bow',sset='bow',vest=None,quiver=1,paintf='#24407c'),
 az_gen=C_(AZ,hat='penacho',arm='macua',shield='chim',suit='eagle',coat='#1b4f3c',trou='#1b4f3c',cuff='#c9a23c',shc=('#c8a83c','#1b4f3c','#9a2a22'),bare=0,banner='#1b4f3c',mantle='#d8cfae'))
# ---- 1618–1648 ----
sw=C_(B17,hair='#9a7a48'); hr=C_(B17,hair='#4a3220'); sp=C_(B17,hair='#241812'); fb=C_(B17,hair='#4a3220')
def m17(b,coat,br,st,hc,**k): return C_(b,coat=coat,trou=br,cuff=k.pop('cuff','#cfc9b8'),pipe='#5b4a30',collar=coat,hat=k.pop('hat','wide'),hatc=hc,arm='match',puff=(.50,.052),hose=st,foot='gun',apost=1,sword=1,fcol=1,jskirt=1,**k)
def p17(b,coat,br,st,**k): return C_(b,coat=coat,trou=br,cuff='#cfc9b8',pipe='#5b4a30',collar=coat,hat='pot',arm='pike',puff=(.50,.052),hose=st,foot='pike',sset='pik',cuir=1,tass=.64,sword=1,fcol=1,**k)
def c17(b,buff,sash,**k): return C_(b,coat=buff,trou=k.pop('br','#4a3a2c'),cuff=buff,pipe='#5b4a30',collar=buff,hat=k.pop('hat','lobster'),arm='sword',mount=1,cuir=1,boot=2,skirt=(.62,.32,.30),skc=buff,fcol=1,sash=sash,glove='buff',**k)
CFG2.update(
 sw_musk=m17(sw,'#2c4a7a','#6b5a40','#a89a7a','#3a2c22',plume='#c2a23f'),
 sw_pike=p17(sw,'#b8963a','#5b5348','#a89a7a'),
 sw_cav=c17(sw,'#b08a4e','#2c4a7a',shab='#2c4a7a',lace='#c2a23f',horse='#4a2412'),
 sw_hakk=C_(sw,coat='#6b5236',trou='#4a3f34',cuff='#4a3a28',pipe='#3a2c20',collar='#6b5236',hat='wide0',hatc='#2c241e',arm='sword',mount=1,boot=2,skirt=(.60,.34,.30),skc='#6b5236',sash='#2c4a7a',shab='#5b4a34',lace='#8a7a5a',horse='#7a5230',fcol=1),
 sw_art=C_(sw,coat='#6b6450',trou='#4a4436',cuff='#cfc9b8',pipe='#3a3426',collar='#6b6450',hat='wide0',hatc='#2c241e',arm='staff',puff=(.50,.050),hose='#8a8272',fcol=1,jskirt=1),
 sw_gen=C_(sw,coat='#b8945a',trou='#7a6a4e',cuff='#cfc9b8',pipe='#c2a23f',collar='#b8945a',hat='wide',hatc='#4a4038',plume='#d8d4c8',arm='sword',mount=1,boot=2,skirt=(.60,.30,.32),skc='#b8945a',fcol=1,sash='#c9a23c',shab='#24407c',lace='#c2a23f',horse='#8a8a86',grey=1,locks=0,beard=1,glove='buff'),
 hr_musk=m17(hr,'#6b4a30','#7a2a22','#8a7a5a','#241c18',plume='#9a2620',sash='#a8281f'),
 hr_pike=p17(hr,'#7a2a22','#6b4a30','#a89a7a',sash='#a8281f'),
 hr_cuir=C_(hr,coat='#2c2b2a',trou='#2c2b2a',cuff='#2c2b2a',pipe='#b08a3a',collar='#2c2b2a',hat='close',arm='sword',plate=1,dark=1,cuir=1,tass=.50,paul=1,mount=1,boot=2,glove='steel',sash='#a8281f',shab='#5b1c18',lace='#b08a3a',horse='#17110e',plume='#1a1716',locks=0),
 hr_croa=C_(hr,coat='#8a2620',trou='#2f4a78',cuff='#c2a23f',pipe='#c2a23f',collar='#8a2620',hat='kolpak',furc='#3a2417',bagc='#8a2620',plume='#d8d4c8',arm='sword',mount=1,boot=1,skirt=(.62,.34,.30),skc='#8a2620',braid='#c2a23f',shab='#2f4a78',lace='#c2a23f',horse='#7a4a26',fcol=0),
 hr_art=C_(hr,coat='#5b4a38',trou='#5b2a22',cuff='#cfc9b8',pipe='#3a2c20',collar='#5b4a38',hat='wide0',hatc='#1f1917',arm='staff',puff=(.50,.050),hose='#8a7a5a',fcol=1,jskirt=1,sash='#a8281f'),
 hr_gen=C_(hr,coat='#1f1c1c',trou='#1f1c1c',cuff='#cfc9b8',pipe='#c2a23f',collar='#1f1c1c',hat='wide',hatc='#17130f',plume='#a8281f',arm='sword',mount=1,boot=2,cuir=1,dark=1,gild=1,skirt=(.60,.30,.32),skc='#8a2620',fcol=1,sash='#a8281f',shab='#7a1f1c',lace='#c2a23f',horse='#241712',locks=0,beard=1,glove='buff'),
 sp_musk=m17(sp,'#8a7038','#5b2a22','#a89a7a','#1c1614',plume='#9a2620',sash='#b0302a'),
 sp_pike=p17(sp,'#5b2a22','#8a7038','#a8322a',sash='#b0302a'),
 sp_cav=c17(sp,'#a88a50','#b0302a',hat='morion',shab='#7a1f1c',lace='#c2a23f',horse='#3a2214',paul=1),
 sp_art=C_(sp,coat='#4a3a2c',trou='#6b5a40',cuff='#cfc9b8',pipe='#2c221a',collar='#4a3a2c',hat='wide0',hatc='#241c16',arm='staff',puff=(.50,.050),hose='#a8322a',fcol=1,jskirt=1),
 sp_gen=C_(sp,coat='#1c1a1a',trou='#1c1a1a',cuff='#cfc9b8',pipe='#c2a23f',collar='#1c1a1a',hat='wide',hatc='#141110',plume='#d8d4c8',arm='sword',mount=1,boot=2,cuir=1,gild=1,skirt=(.60,.30,.32),skc='#2c2622',ruff=1,sash='#b0302a',shab='#7a1f1c',lace='#c2a23f',horse='#1f1510',locks=0,beard=1),
 fb_musk=m17(fb,'#7a8088','#2f4a78','#c9c0a8','#2c2420',plume='#d8d4c8',sash='#d8d4c8'),
 fb_pike=p17(fb,'#2f4a78','#7a8088','#c9c0a8',sash='#d8d4c8'),
 fb_cav=c17(fb,'#b8985e','#d8d4c8',shab='#24407c',lace='#d8d4c8',horse='#5b2f16'),
 fb_art=C_(fb,coat='#4e5a68',trou='#5b5348',cuff='#cfc9b8',pipe='#2c343e',collar='#4e5a68',hat='wide0',hatc='#241f1c',arm='staff',puff=(.50,.050),hose='#c9c0a8',fcol=1,jskirt=1),
 fb_gen=C_(fb,coat='#24407c',trou='#7a6a4e',cuff='#cfc9b8',pipe='#c2a23f',collar='#24407c',hat='wide',hatc='#3a322c',plume='#d8d4c8',arm='sword',mount=1,boot=2,cuir=1,gild=1,skirt=(.60,.30,.32),skc='#24407c',fcol=1,sash='#d8d4c8',shab='#24407c',lace='#d8d4c8',horse='#8a8a86',grey=1,glove='buff',fleur=1))
# ---- 1740–1763 ----
def l18(coat,face,wc,**k): return C_(B18,coat=coat,lapel=k.pop('lapel',face),cuff=face,collar=k.pop('collar',face),pipe=k.pop('pipe',face),turn=k.pop('turn',face),waist=wc,arm='flint',foot='gun',cart=1,**k)
def h18(coat,face,wc,**k): return C_(B18,coat=coat,lapel=k.pop('lapel',face),cuff=face,collar=k.pop('collar',face),pipe=k.pop('pipe',face),turn=k.pop('turn',face),waist=wc,arm='sword',mount=1,foot=0,boot=2,glove='buff',**k)
def u18(coat,br,fur,bag,**k): return C_(B18,coat=coat,lapel=coat,cuff=k.pop('cuff',coat),collar=coat,pipe=k['braid'],turn=coat,waist=coat,hat='kolpak',furc=fur,bagc=bag,arm='sword',mount=1,foot=0,boot=1,skirt=None,trou=br,gait=None,**k)
def a18(coat,face,wc,**k): return C_(B18,coat=coat,lapel=k.pop('lapel',face),cuff=face,collar=k.pop('collar',face),pipe=face,turn=k.pop('turn',face),waist=wc,arm='staff',foot=0,**k)
def g18(coat,face,wc,**k): return C_(B18,coat=coat,lapel=coat,cuff=face,collar=face,pipe='#c2a23f',turn=face,waist=wc,arm='sword',mount=1,foot=0,boot=2,lace='#c2a23f',gold=1,wool='#c2a23f',glove='buff',**k)
CFG2.update(
 px_line=l18('#22335c','#9a2620','#cfc7b2',buttonc='#c9c7bf',horse=0),
 px_gren=l18('#22335c','#9a2620','#cfc7b2',hat='mitre',plate_='#b9bcc0',bagc='#9a2620',buttonc='#c9c7bf',stache=1),
 px_cuir=h18('#cfc8b4','#7a1f1c','#7a1f1c',cuir=1,dark=1,lapel='#cfc8b4',shab='#7a1f1c',lace='#d8d4c8',horse='#241712',stache=1,trou='#cbbf9e',buff=1),
 px_drag=h18('#5b84ac','#9a2620','#cfc7b2',shab='#5b84ac',lace='#d8d4c8',horse='#4a2412'),
 px_hus=u18('#9a2620','#22335c','#2a1c14','#22335c',braid='#d8d4c8',shab='#22335c',lace='#d8d4c8',sheep='#1d1a19',horse='#5b2f16',stache=1,cuff='#22335c'),
 px_art=a18('#22335c','#22335c','#cfc7b2',turn='#9a2620'),
 px_gen=g18('#22335c','#9a2620','#c9b88a',shab='#22335c',horse='#8a8a86',grey=1),
 au_line=l18('#cfcabb','#9a2620','#cfcabb',buttonc='#b08a3a',hatlace='#cfcabd'),
 au_gren=l18('#cfcabb','#22335c','#cfcabb',hat='bear',plume=None,stache=1,buttonc='#b08a3a'),
 au_gren_=None,
 au_cro=l18('#6b3f28','#2f4a78','#2f4a78',hat='shell',hatc='#17130f',bagc='#9a2620',lapel='#6b3f28',braid='#c9a23c',trou='#2f4a78',gait=None,skirt=(.72,.30,.30),stache=1,cloak='#8a2620'),
 au_cuir=h18('#cfcabb','#9a2620','#cfcabb',cuir=1,dark=1,lapel='#cfcabb',shab='#9a2620',lace='#c2a23f',horse='#1f1510',stache=1,trou='#cbbf9e',halfc=1),
 au_hus=u18('#2f5a86','#8a2620','#4a2f1c','#8a2620',braid='#c2a23f',shab='#8a2620',lace='#c2a23f',sheep='#c9c1ae',horse='#7a4a26',stache=1),
 au_art=a18('#7a5636','#9a2620','#7a5636'),
 au_gen=g18('#cfcabb','#9a2620','#9a2620',shab='#9a2620',horse='#3a2214'),
 fk_line=l18('#c6c3b8','#2f4a78','#c6c3b8',buttonc='#b08a3a',lapel='#c6c3b8',collar='#c6c3b8',gait='#c9c2ae'),
 fk_guard=l18('#24407c','#9a2620','#9a2620',buttonc='#c9c7bf',braid='#d8d4c8',trou='#9a2620',gait='#c9c2ae',lapel='#24407c'),
 fk_gren=l18('#c6c3b8','#9a2620','#c6c3b8',hat='bear',plume=None,stache=1,buttonc='#b08a3a',lapel='#c6c3b8',gait='#c9c2ae'),
 fk_cav=h18('#c6c3b8','#9a2620','#c2ad7c',shab='#24407c',lace='#d8d4c8',horse='#241712'),
 fk_hus=u18('#3a6a86','#9a2620','#2a1c14','#9a2620',braid='#d8d4c8',shab='#24407c',lace='#d8d4c8',sheep='#c9c1ae',horse='#7a4a26',stache=1),
 fk_art=a18('#24407c','#9a2620','#9a2620',lapel='#24407c'),
 fk_gen=g18('#24407c','#9a2620','#9a2620',shab='#24407c',horse='#8a8a86',grey=1),
 ge_line=l18('#962a22','#c2a23f','#962a22',buttonc='#c9c7bf',pipe='#cfc9b8',braid='#d8d4c8',trou='#962a22',turn='#cfc9b8',gait='#c9c2ae',hair='#8a7a62'),
 ge_gren=l18('#962a22','#24366b','#962a22',hat='mitre',plate_='#24366b',mcl=1,bagc='#962a22',pipe='#cfc9b8',braid='#d8d4c8',trou='#24366b',turn='#24366b',gait='#c9c2ae',buttonc='#c9c7bf',hair='#8a7a62'),
 ge_cav=h18('#962a22','#24366b','#c2ad7c',shab='#24366b',lace='#c2a23f',horse='#17110e',trou='#c2ad7c'),
 ge_ldr=h18('#962a22','#2c5a40','#cfc7b2',hat='pot18',shab='#2c5a40',lace='#d8d4c8',horse='#5b2f16'),
 ge_art=a18('#22335c','#9a2620','#22335c',gait='#c9c2ae'),
 ge_gen=g18('#962a22','#24366b','#c9b88a',shab='#24366b',horse='#4a2412'))
from eracfg2 import CFG3,HATD,cloth2_,gear2_,Y0,Y1,Y2; import era2 as E2
CFG2.update(CFG3)
import eracfg3,era4,eracfg4; eracfg3.apply(CFG2,globals()); eracfg4.apply(CFG2,globals()); import era5 as E5,eracfg5,eracfg6,eracfg7,eracfg8,eracfg9,eracfg10,eracfg11,eracfg12,eracfg13,eracfg14,eracfg15,eracfg16; eracfg6.reg(); eracfg7.reg(); eracfg11.reg(); eracfg6.west(globals(),CFG2); eracfg7.west(CFG2); eracfg8.west(CFG2,None); eracfg9.west(globals(),CFG2); eracfg10.west(CFG2); eracfg11.west(CFG2); eracfg12.west(CFG2); eracfg13.west(CFG2); eracfg14.west(CFG2); eracfg15.west(CFG2); eracfg16.west(CFG2); eracfg5.apply(CFG2,globals()); HATD.update(eracfg5.HATD5)
CFG2={k:v for k,v in CFG2.items() if v}
for k,c in CFG2.items():
    c['era']=1; c.setdefault('lapel',c['coat']); c.setdefault('hair','#4a3220'); c.setdefault('sheep','#43291a')
    if c.get('turn') in(None,'coat'): c['turn']=c['coat']
    if c.get('plume',0) is None: c['noplume']=1; del c['plume']
    if c.get('belts') is None: c.pop('belts',None)
def dims(c): # 远景棱柱用的帽高与半径
    if c['type'] in('med','c19') or c.get('zulu') or c['hat'] in HATD: return {**{'wide':(.11,.17),'wide0':(.10,.17),'bear':(.25,.12)},**HATD}.get(c['hat'],(.10,.12))
    return {'tricorne':(.10,.150),'morion':(.17,.12),'pot':(.15,.14),'pot18':(.15,.12),'cabas':(.17,.11),'lobster':(.13,.12),'close':(.14,.12),'wide':(.11,.17),'wide0':(.10,.17),'beret':(.12,.15),'beret0':(.07,.15),'mitre':(.27,.10),'kolpak':(.17,.12),'shell':(.17,.11),'eagle':(.24,.14),'jaguar':(.18,.14),'azhair':(.14,.10),'penacho':(.40,.20),'bear':(.25,.12)}[c['hat']]
def build2(kind):
    """-> 部件表, 配置"""
    c=CFG2[kind]; a=c['arm']; boot=c.get('boot'); tight=bool(c.get('plate') or c.get('puff') or c['type'] in('c18','az','med') or boot or c.get('kilt'))
    A=coat()+trousers(loose=0 if tight else 1)+hands()+head()
    if not c.get('nocol') and c['hat']!='close': A+=collar(.045 if c['type']!='c18' else .040)
    if c.get('puff'): puff(A,*c['puff'])
    if boot: # 长靴单独占一块贴图，不和裤子抢
        for p in shoes(True): p.UV=planar_uv(p.V,p.F,'shoe',(2,1),sub_=(0 if p.name[-1]=='L' else .5,0,.5,1)); A.append(p)
    else: A+=shoes()
    if boot==2: # 翻口长靴
        V,F=lathe([(.066,0),(.070,.05),(.098,.105),(.104,.112),(.094,.106),(.066,.06)],16)
        for s,sx in(('L',1),('R',-1)): k=RJ[BI['shin'+s]]; w=np.clip((V[:,1]-.03)/.08,0,1)[:,None]; P=Part('btop',V*[1,1,1.02]+[k[0]*.99,k[1]-.075,k[2]-.004],F,guv(5,16,sub_rect('plate',(.0 if sx>0 else .37,0,.36,.9))),one('shin'+s,len(V))*(1-.5*w)+one('thigh'+s,len(V))*.5*w,'plate'); A.append(P)
    if boot and c['type'] in('med','c19'): # 靴筒里的裤腿不要了，免得从脚踝钻出来
        for p in A:
            if p.name in('legL','legR'): ok=[i for i,f in enumerate(p.F) if p.V[f][:,1].max()>.34]; p.F=[p.F[i] for i in ok]; p.UV=[p.UV[i] for i in ok]
    if c.get('cuir'): A=cuirass(A,front=c.get('frontc',0))
    if c.get('tass'): A+=tassets(A,c['tass'])
    if c.get('paul'): A+=pauldrons(A)
    if c.get('plate'):
        for s in 'LR':
            for j,src,r in(('farm','arm',.075),('shin','leg',.085)):
                p=[q for q in A if q.name==src+s]; 
                if p: c0=RJ[BI[j+s]]+np.array([0,0,(-.03 if j=='farm' else .05)]); A+=shell(A,src+s,lambda V,N,c0=c0,r=r:np.linalg.norm(V-c0,axis=1)-r,.014,'cop','misc',({'armL':0,'armR':.125,'legL':.25,'legR':.375}[src+s],.0,.12,.25),(0,1),.012,2)
    if c.get('kilt'): A+=kilt()
    if c.get('pack'): A+=pack(c['pack'])
    if c.get('kit'): A+=[p for p in acc('br') if p.name!='haver' or not(c.get('pack') or c.get('roll19') or c.get('queue'))]
    if c.get('roll19'): A+=E2.croll()
    if c.get('pouches'): A+=E2.pouch2()
    if c.get('fursk'): A+=E2.fursk()
    if c.get('tufts'): A+=E2.tufts()
    if c.get('cape'): A+=E2.capes()
    if c.get('avc') and c['hat'] not in('basc','bascop','coif','turbhelm','mam'): A+=E2.avent(-.03,.155,1.385)
    if c.get('skirt'): s=c['skirt']; A+=skirt(s[0],s[1],s[2],fl=.085*min(1,((.985-s[0])/.27)**1.3)) # 短上衣的下摆别撇成裙子
    elif c.get('jskirt'): A+=skirt(.80,.12,.10,fl=.045,pleat=.004,n=30)
    if c.get('cl'): eracfg5.extra(A,c)
    if c.get('fcol'): A+=fcollar()
    if c.get('ruff'): A+=ruff()
    if c.get('locks'): A+=locks(top={'lobster':-.092,'pot':-.048,'morion':-.048}.get(c['hat'],-.030))
    if c.get('queue'): A+=queue()
    if c.get('apost'): A+=apost(A)
    A+=eracfg12.extra(c)+eracfg13.extra(c)+eracfg14.extra(c)+eracfg15.extra(c)+eracfg16.extra(c)
    if c.get('flask'): A+=eracfg3.flask()
    if c.get('sword'): A+=side_sword()
    if c.get('cart'): A+=cartbox()
    if c.get('flap'): A+=flap()
    if c.get('banner'): A+=banner()
    if c.get('quiver'): A+=quiver() if c['quiver']==1 else E2.quiver2()
    if c.get('shield') in E5.SH and c.get('cl'): A+=E5.slung(c['shield']) if c.get('slung') else E5.sidesh(c['shield']) if c.get('mount') else E5.shield5(c['shield'],33.)
    elif c.get('shield') and c.get('shp'): A+=E2.shield2(c['shield'])
    elif c.get('shield'): A+=shield(**dict(steel=dict(r=.29),adarga=dict(r=.30,oval=1.28,cur=.018,lobe=1),chim=dict(r=.27,cur=.028,fr=.62))[c['shield']])
    if c.get('shield') and not c.get('mount') and not c.get('slung'): # 盾手在动作里摆正了手腕，盾面反向转回原位
        from wristfix import DSH; from anim import HAND; pc=HAND['L']['pc']
        for p in A:
            if p.name in('shield','shback','boss','fringe','spine5'): p.V=pc+(p.V-pc)@DSH
    W5=[] if a=='none' else eracfg5.weap(c)
    A+=E5.hat6(c['hat'],c) if c['hat'] in E5.HAT6 or c['hat']=='ibcap' else E2.hat3(c['hat'],c) if c['type'] in('med','c19') or c.get('zulu') or c['hat'] in eracfg3.HAT4 else hat2(c['hat']) if c['hat']!='pot18' else hat2('lobster')[:2]+[p for p in hat2('lobster') if p.name=='brim']
    A+=W5 if W5 is not None else {'pike':lambda:pike(),'match':matchlock,'flint':lambda:musket(True),'sword':lambda:sword(.88,.020,.75,0 if c['type']=='plain' and not c.get('mount') else 1),'macua':macua,'xbow':lambda:eracfg3.xbow2(c['prodw']) if c.get('prodw') else xbow(),'zwei':eracfg3.zwei,'ddao':eracfg3.ddao,'halb':lambda:E2.polearm('halb'),'bow':bow,'lance':lambda:lance(),'lance0':lambda:lance(-1.0,1.75,0),'staff':staff,'spear':lambda:E2.spear(),'pspear':lambda:E2.spear(-1.0,2.0,.30,.024,0,1),'dane':E2.daneaxe,'bill':lambda:E2.polearm('bill'),'poleaxe':lambda:E2.polearm('poleaxe'),'gaxe':lambda:E2.polearm('gaxe'),'modao':lambda:E2.polearm('modao'),'haxe':E2.handaxe,'scim':lambda:E2.scim(),'dao':lambda:E2.scim(.68,.05,.020,.7),'lbow':lambda:E2.bow2('long'),'rbow':lambda:E2.bow2('rec'),'iklwa':E2.iklwa,'msw':lambda:E2.scim(.80,0,.021,-.12),'mlance':lambda:E2.mlance(1 if c.get('penn') else 0),'hgun':E2.handgonne,'rifle':lambda:musket(True),'needle':lambda:E2.rifle(1,'sword'),'bolt':lambda:E2.rifle(1,'tri'),'martini':lambda:era4.rifle2('martini'),'lee':lambda:era4.rifle2('lee')}[a]()
    c.pop('stache',None)
    if c.get('putt') and not boot and not c.get('n16'): eracfg4.wrapleg(A)
    eracfg16.fin(A,c)
    if c.get('noplume'): A=[p for p in A if p.name!='plume']
    if c.get('nomane'): A=[p for p in A if p.name!='mane']
    if c.get('nobay'): A=[p for p in A if p.name!='scab']
    if c.get('crest9'): # 毛冠：从额前到后颈一条粗绒，替掉光溜溜的盔脊
        A=[p for p in A if p.name!='crest']; import eracfg8 as E8
        A+=E8.plume([(0,.100,.128),(0,.158,.112),(0,.196,.050),(0,.194,-.030),(0,.156,-.098),(0,.085,-.128)],[(.012,.014),(.024,.024),(.030,.028),(.030,.028),(.026,.025),(.010,.012)],'crest',(.55,.93,.2,.07),10)
    if c['hat'] in eracfg8.HAT9: A+=eracfg8.hat9(c['hat'],c)
    A=eracfg7.geo(A,c)
    return joinp(A),c
# ================= 上色 =================
def cloth_(g,c,ph):
    """衣裤：在泥点之前。g 是 paint() 的局部命名空间"""
    mk,put,ed,cloth,hx,ss=g['mk'],g['put'],g['ed'],g['cloth'],g['hx'],g['ss']; x,y,z,P,N,H,C=g['x'],g['y'],g['z'],g['P'],g['N'],g['H'],g['C']; fine,mid,big,ax,fr=g['fine'],g['mid'],g['big'],g['ax'],g['fr']; fbm,xx,yy,dots,seg=g['fbm'],g['xx'],g['yy'],g['dots'],g['seg']; S1=lambda a:a[...,None]
    T=mk('torso'); Ar=mk('armL','armR'); lg=mk('legL','legR'); ty=c['type']; steel=np.array([.60,.61,.63]) if not c.get('dark') else np.array([.145,.145,.15]); scr=S1(1+.06*fine+.12*big+.10*mid)
    def limb(s,a,b): # 沿肢体的 (距离, 总长)
        A=RJ[BI[a+s]]; B=RJ[BI[b+s]]; d=B-A; L=np.linalg.norm(d); return (P-A)@(d/L),L
    for s in ('LR' if ph==1 else ''): # 每条胳膊
        a=mk('arm'+s); up,Lu=limb(s,'uarm','farm'); lo,Ll=limb(s,'farm','hand'); q=RJ[BI['uarm'+s]]; an=np.arctan2(z-q[2],(x-q[0])*(1 if s=='L' else -1)*.7+(y-q[1])*.7)
        if c.get('slash') and ty=='plain': # 开缝袖
            m=ed(np.abs(((an/(2*np.pi)*9)%1)-.5)-.19,.05)*ss(.0,.05,up)*ss(Lu-.02,Lu-.07,up); put(a,cloth(c['slash'])*.82,m*.92,h=-1.2); put(a,hx('#1a100c'),ed(np.abs(np.abs(((an/(2*np.pi)*9)%1)-.5)-.21)-.012,.02)*m*.6)
            m2=ed(np.abs(((an/(2*np.pi)*8)%1)-.5)-.13,.05)*ss(.03,.08,lo)*ss(Ll-.05,Ll-.09,lo); put(a,cloth(c['slash']),m2*.85,h=-.8)
        if ty=='c18': # 大翻袖
            cu=ed(-(lo-(Ll-.150)),.0015); put(a,cloth(c['cuff']),cu,h=1.6); put(a,cloth(c.get('braid') or c['pipe']) if not c.get('gold') else hx('#c2a23f'),ed(np.abs(lo-(Ll-.150))-.0040,.0015),h=.6); put(a,hx('#cfc9b8'),ed(-(lo-(Ll-.016)),.002),rough=.9)
            bt=[(0,i) for i in(-1,0,1)]; an2=an; put(a,hx(c.get('buttonc','#b08a3a')),ed(np.min([np.hypot((an-1.2-i*.42)*.045,lo-(Ll-.112)) for i in(-1,0,1)],axis=0)/.0085-1,.2),rough=.35,metal=1,h=1.6)
        if ty=='plain' and not c.get('plate'): put(a,hx('#cfc9b8'),ed(-(lo-(Ll-.018)),.002),rough=.9,h=.6)
        if c.get('plate'):
            put(a,steel*scr,rough=.32,metal=1.); ln=np.minimum(np.abs(((up)*16)%1-.5)*2,1); put(a&(up<Lu-.05),steel*.35,ed(np.abs((up*13)%1-.5)-.035,.04)*(up>.04),h=-1.5); put(a,steel*.35,ed(np.abs(lo-.055)-.003,.002)+ed(np.abs(lo-Ll+.09)-.003,.002),h=-1.2)
    if ph==1 and ty=='plain' and not c.get('plate'): # 对襟紧身衣：中缝一排小扣
        inn=T&fr&(y>.98); put(inn,hx('#0c0806'),ed(ax-.0014,.001)*.7,h=-.8); d=dots(x,y,[(.007,b) for b in np.linspace(1.0,1.41,15)],.0062); put(inn,hx(c.get('button','#7a5a30')),ed(d-1,.2),rough=.4,metal=1,h=1.8)
        if c.get('slash') and not c.get('cuir'):
            m=ed(np.abs(((x*13)%1)-.5)-.15,.05)*(y>1.10)*(y<1.34)*(ax>.03); put(T,cloth(c['slash'])*.80,m*.85,h=-1.); put(T,hx('#1a100c'),ed(np.abs(y-1.09)-.003,.002)*.5)
        if c.get('jack'): k=np.minimum(np.abs((x*14)%1-.5),np.abs((y*14)%1-.5)); put(T,hx('#a89a78')*(1+.12*mid)[...,None],1.,rough=.95); put(T,hx('#6b5f48'),ed(.5-np.maximum(np.abs((x*14)%1-.5),np.abs((y*14)%1-.5))-.03,.03)*.6,h=-1.6)
        if c.get('cross'): m=np.minimum(np.maximum(ax-.018,np.abs(y-1.20)-.105),np.maximum(ax-.085,np.abs(y-1.235)-.018)); put(T,cloth(c['cross']),ed(m,.002)*(np.abs(N[...,2])>.35),h=.5)
        if c.get('mail'): k=.5+.5*np.sin(x*620+np.sin(y*620)*1.2)*np.sin(y*620); put(T|Ar,np.array([.34,.34,.35])*S1(.55+.75*k)*scr,rough=.5,metal=1.); H+=(T|Ar)*k*1.6
    if ph==1 and c.get('braid') and (c['hat'] in('kolpak','shell') or ty!='c18'): # 骠骑兵横向盘绳
        inn=T&fr&(y<1.385)&(y>1.0); W=.045+.045*ss(1.0,1.32,y); k=(y-1.0)/.021; dy=(k-np.round(k))*.021; put(inn,hx(c['braid'])*(1+.35*np.sin(x*700))[...,None],ed(np.maximum(np.abs(dy)-.0042,ax-W),.0014),rough=.7,h=1.5); d=dots(x,y,[(s*.062,1.02+i*.042) for i in range(9) for s in(-1,0,1)],.0075); put(inn,hx('#c9c7bf'),ed(d-1,.2),rough=.35,metal=1,h=1.8)
    if ph==1 and ty=='c18' and c['hat'] not in('kolpak',): # 敞开的长外衣，露出背心
        op=.028+.052*ss(1.20,1.0,y); inn=T&fr&(y>.97); lw=c['lapel']!=c['coat']; put(inn,cloth(c['waist']),ed(ax-op,.002),h=-1.2); put(inn,hx('#0f0c0a'),ed(np.abs(ax-op)-.0018,.001)*.55); d=dots(x,y,[(0,b) for b in np.linspace(1.0,1.37,11)],.0068); put(inn,hx(c.get('buttonc','#b08a3a')),ed(d-1,.2),rough=.35,metal=1,h=1.4)
        w=op+.050; 
        if lw: put(inn&(y>1.05)&(y<1.385),cloth(c['lapel']),ed(np.maximum(op+.001-ax,ax-w),.002),h=1.1)
        put(inn&(y<1.385),cloth(c.get('braid') or c['pipe']) if not c.get('gold') else hx('#c2a23f'),ed(np.abs(ax-(w if lw else op+.006))-.0028,.0014)*(.9 if (lw or c.get('braid') or c.get('gold')) else 0),h=.6); bt=[(s*(.028+.052*float(ss(1.20,1.0,b))+.032),b) for b in np.linspace(1.03,1.365,8) for s in(-1,1)]; d=dots(x,y,bt,.0085); put(inn,hx(c.get('buttonc','#b08a3a')),ed(d-1,.15),rough=.35,metal=1,h=2.2)
        if c.get('braid'): m=np.min([np.maximum(np.abs(y-b)-.0042,np.abs(ax-(op+.030))-.024) for b in np.linspace(1.03,1.365,8)],axis=0); put(inn,cloth(c['braid']),ed(m,.0012),h=.6)
    # 腿与裸露的身体
    cloth2_(g,c,ph)
    if ph==1: return
    if c.get('puff'):
        lo_=c['puff'][0]; m=lg&(y>lo_); a_=np.arctan2(x-np.sign(x)*.095,z); put(m,cloth(c['trou']),1.)
        if c.get('slash'): k=np.abs(((a_/(2*np.pi)*11)%1)-.5); sm=ed(k-.20,.05)*ss(lo_+.004,lo_+.03,y)*ss(.95,.90,y); put(m,cloth(c['slash'])*.82,sm*.92,h=-1.6); put(m,hx('#160d0a'),ed(np.abs(k-.22)-.016,.02)*ss(lo_,lo_+.03,y)*.6)
        put(lg&(y<=lo_),cloth(c['hose']),1.,rough=.9); put(lg,hx('#1a120e') if not c.get('slash') else cloth(c['trou'])*.7,ed(np.abs(y-lo_)-.009,.002),h=1.4)
    if c.get('gait'): put(lg&(y<.60),cloth(c['gait']),1.,rough=.85); put(lg,hx('#0c0b0b'),ed(np.abs(y-.555)-.008,.002),h=1.2); d=np.abs(((y*38)%1)-.5)/38; put(lg&(y<.59)&(np.abs(N[...,0])>.55),hx('#b8b4a8' if c['gait']=='#1c1a1a' else '#8a8474'),ed(np.hypot(d,z-.012)-.0052,.0015)*(x*N[...,0]>0),rough=.4,metal=1,h=1.2); put(mk('shoeL','shoeR'),cloth(c['gait']),ed(-(y-.055),.004)*(z<.09))
    if c.get('plate'): put(lg,steel*scr,rough=.32,metal=1.); put(lg,steel*.35,ed(np.abs(np.abs(y-.50)-.055)-.003,.002)+ed(np.abs(y-.075)-.003,.002),h=-1.3)
    if ty=='az':
        sk=hx(skinhex(c['sk'])); musc=S1(1+.05*fine+.10*mid-.10*np.clip(N[...,2]*-1,0,1)*0)
        if c.get('bare'):
            put(T|Ar|lg,sk*musc,1.,rough=.55); put(T&(y>1.415),sk*.86*musc,1.,rough=.6); put(T&fr,sk*.62,(np.exp(-(ax/.006)**2)*(y>1.05)*(y<1.32)*.5+np.exp(-((y-1.235+.35*np.clip(ax-.03,0,1))/.010)**2)*(ax<.13)*.45),rough=.55); put(T&fr,sk*.5,ed(np.hypot(ax-.075,y-1.262)-.010,.004)*.7); put(T&fr,sk*.35,ed(np.hypot(x,y-1.055)-.006,.003)*.8)
            if not c.get('zulu'): put(lg,cloth('#cfc6ae'),ed(-(y-.86),.006),rough=.95,h=1.); put(lg,hx('#8e2420'),ed(np.abs(y-.875)-.007,.002)); put(lg,hx('#7a5a34'),ed(np.abs(y-.40)-.012,.003)*.9,h=1.5)
            else: put(lg,hx('#5b4028'),ed(-(y-.84),.006),rough=.95,h=1.)
        if c.get('vest') and ph==2: # 盐水浸过的绗缝棉甲
            m=(T&(y<1.425-.12*np.clip(z,0,1)))|(Ar&(np.hypot(ax-.165,y-1.37)<.105)); v_=hx(c['vest'])*S1(1+.10*mid+.08*fine); put(m,v_,1.,rough=.97); dg=np.minimum(np.abs(((x+y)*15)%1-.5),np.abs(((x-y)*15)%1-.5)); gap=.5-np.maximum(np.abs(((x+y)*15)%1-.5),np.abs(((x-y)*15)%1-.5)); put(m,v_*.55,ed(gap-.035,.04)*.75,h=-2.6); H+=m*np.clip(gap*4,0,1)*1.8; put(m,hx('#8e2420'),ed(np.abs(y-.995)-.010,.002)+ed(np.abs(ax-.0)-.0,.001)*0,h=.5); put(lg,v_,ed(-(y-.80),.004),h=1.2); put(lg,hx('#8e2420'),ed(np.abs(y-.812)-.007,.002))
        if c.get('suit')=='eagle': # 羽毛战服：一层层压下来的羽片
            m=T|Ar|lg; u=np.where(T|lg,np.arctan2(x-np.where(lg,np.sign(x)*.095,0),z)*(.13 if 0 else 1)*np.where(lg,3.2,6.0),0); 
            for s in 'LR': a=mk('arm'+s); q=RJ[BI['uarm'+s]]; u=np.where(a,np.arctan2(z-q[2],(y-q[1]+abs(q[0])*0+(x-q[0])*(1 if s=='L' else -1)))*3.2,u)
            v=y*21; r_=np.floor(v); uu=u+.5*(r_%2); f1=np.abs(uu%1-.5)*2; f2=v%1; edge=f1**2*.55; pal=np.array([hx(c['coat']),hx(c['coat'])*1.45,hx(c['coat'])*.62]); rn=((np.sin(np.floor(uu)*12.9+r_*78.2)*43758.5)%1); col=pal[np.clip((rn*3).astype(int),0,2)]; col=col*S1(.55+.65*np.clip(f2-edge+.35,0,1)); put(m,col,1.,rough=.8); put(m,col*.35,ed(np.abs(f2-edge)-.05,.05)*.7,h=-2.); put(m,col*.6,ed(f1*0+np.abs(uu%1-.5)-.03,.02)*.4); 
            for b,cc in((1.31,'#c9a23c'),(1.02,'#8e2420')): put(T,hx(cc),ed(np.abs(y-b)-.012,.002),rough=.7,h=1.2)
            put(lg,hx('#c9a23c'),ed(np.abs(y-.33)-.014,.003),h=1.2)
        if c.get('suit')=='quilt': eracfg3.suit3_(g,c)
        if c.get('suit')=='jaguar':
            m=T|Ar|lg; base=cloth(c['coat'])*S1(1+.18*(fbm(xx*70,yy*420,3,s=33)-.5)*2); put(m,base,1.,rough=.9); put((T|lg)&(z>.02)&(ax<.10)&(y>.95),hx('#d0b98a'),.45); q=fbm(x*26+z*22,y*26+z*9,2,s=71); w_=fbm(x*60+7,y*60+z*50,2,s=72); ro=np.abs(np.sin(x*62+3*q+z*40)*np.sin(y*58+z*22+4*q)); put(m,hx('#1a110b'),ed(np.abs(ro-.60)-.13,.06)*(w_>.40),rough=.9); put(m,hx('#7a4a1c'),ed(.80-ro,.06)*.7); put(T,hx('#8e2420'),ed(np.abs(y-1.0)-.014,.002),h=1.2)
def gear_(g,c):
    """帽子、甲片、盾牌、兵器：在尘土之前"""
    mk,put,ed,cloth,hx,ss=g['mk'],g['put'],g['ed'],g['cloth'],g['hx'],g['ss']; x,y,z,P,N,H,C=g['x'],g['y'],g['z'],g['P'],g['N'],g['H'],g['C']; fine,mid,big,ax,fr=g['fine'],g['mid'],g['big'],g['ax'],g['fr']; fbm,xx,yy,dots,seg,parts=g['fbm'],g['xx'],g['yy'],g['dots'],g['seg'],g['parts']; S1=lambda a:a[...,None]; names=g['names']
    steel=np.array([.60,.61,.63]) if not c.get('dark') else np.array([.145,.145,.15]); scr=S1(1+.06*fine+.12*big+.10*mid); bright=np.array([.62,.63,.65]); gold=hx('#b08a3a'); k=c['hat']; hy=y-HC[1]; hz=z-HC[2]; fz=hz>0
    def uv(n):
        p=[q for q in parts if q.name==n]; 
        if not p or getattr(p[0],'rect',None) is None: return None
        X,Y,w,h=p[0].rect; return (xx-X)/w,(yy-Y)/h
    # ---- 颈与头发 ----
    hd=mk('head'); nk=c.get('neck'); sk=hx(c.get('sk','#b98668'))
    if c.get('sk'):
        put(hd,sk*S1(1+.05*fine+.05*mid),1.,rough=.55); put(mk('handL','handR'),sk*.95*S1(1+.06*fine+.08*mid),rough=.6); red=np.exp(-((ax-.030)**2/.020**2+(y-1.592)**2/.010**2))*(z>.08); put(hd,sk*.45,red*.5); put(hd,sk*.62,np.exp(-(ax**2/.022**2+(y-1.519)**2/.0062**2))*(z>.10)*.8); put(hd,hx('#0e0a08'),ed(np.abs(y-1.6085)-.0032,.003)*(ax>.012)*(ax<.052)*(z>.08)*.85)
        if c.get('paintf'): put(hd,hx(c['paintf']),ed(np.abs(y-1.555)-.010,.002)*(z>.03)*.85); put(hd,hx('#14100e'),ed(np.abs(y-1.535)-.005,.002)*(z>.03)*.8)
    nkm=hd&((y<1.446)|((z<.060)&(y<1.446+.55*np.clip(.060-z,0,.10))))
    if nk=='skin': put(nkm,sk*.86*S1(1+.05*fine+.08*mid),1.,rough=.6); put(hd&(y<1.412),hx('#cfc9b8') if not c.get('sk') else sk*.8,1.)
    if nk=='linen': put(nkm,hx('#cfc9b8')*S1(1+.05*fine+.10*mid),1.,rough=.9); H+=nkm*np.sin(y*320)*.5

    if c.get('locks'):
        m=mk('locks'); wv=.0022*np.sin(yy*110+xx*40); st=fbm((xx+wv)*760,yy*46,3,s=81)-.5; s2=fbm((xx+wv)*170,yy*16,2,s=82)-.5; put(m,hx(c['hair'])*S1(np.clip(1+1.0*st+.75*s2,.35,1.7)),1.,rough=.68); H+=m*(st*7+s2*9)
    for n in('queue',):
        m=mk(n); put(m,hx(c['hair'])*S1(1+.45*(fbm(xx*600,yy*30,3,s=81)-.5)*2+.2*mid),rough=.75); H+=m*(fbm(xx*600,yy*30,3,s=81)-.5)*6
    put(mk('queue'),hx('#161314')*S1(1+.25*np.sin(y*420+x*80)),ed(np.maximum(y-1.475,1.262-y),.004),rough=.8,h=1.)
    # ---- 头盔与帽 ----
    ht=mk('hat','brim','front','visor'); hf=hx(c.get('hatc','#1a1717'))*S1(1+.35*fine+.30*mid); br=uv('brim')
    if k in('morion','pot','cabas','lobster','close','pot18'):
        m=mk('hat','brim','crest','tail2','cheek','nasal'); put(m,steel*scr,rough=.30,metal=1.)
        put(mk('hat'),gold if c.get('gild') or k=='morion' and c.get('mount') else steel*.5,ed(np.abs(hy+.028)-.006,.002)*(1 if k!='close' else 0),rough=.4,metal=1.); d=np.abs(((np.arctan2(x,hz)/(2*np.pi)*22)%1)-.5)*.029; put(mk('hat'),hx('#a8823c') if k!='close' else steel,ed(np.hypot(d,hy+.012)-.0045,.0015)*(1 if k!='close' else 0),rough=.35,metal=1.,h=2.)
        if br: put(mk('brim'),steel*.55,ed(np.abs(br[1]-.92)-.02,.02),h=1.)
        if k=='close':
            h_=mk('hat'); put(h_,hx('#050505'),ed(np.maximum(np.abs(hy+.004)-.0045,ax-.062)*1.,.0015)*fz,rough=.8,metal=0,h=-3); put(h_,hx('#070707'),ed(dots(x,y,[(s*(.022+.016*i),1.545-.015*j) for i in range(3) for j in range(3) for s in(-1,1)],.0042)-1,.3)*fz,rough=.8,metal=0,h=-2); put(h_,steel*.32,ed(np.abs(hy+.032-.012*np.cos(x*20))-.0022,.001)*fz+ed(np.abs(hy-.022)-.002,.001)*fz+ed(np.abs(hy+.165)-.003,.001),h=-1.6); put(h_,gold,ed(np.abs(hy+.205)-.010,.002)*(1 if not c.get('dark') else 0)); d=np.hypot(hz-.005,hy-.012); put(h_&(ax>.07),steel*.45,ed(np.abs(d-.012)-.0025,.001),h=2.)
    if k in('wide','wide0','tricorne','beret','beret0','shell'):
        put(ht,hf,1.,rough=.92,metal=0)
        if k in('wide','wide0'): put(mk('hat'),hx(c.get('sash') or '#6b5a3a')*S1(1+.1*mid),ed(np.abs(hy+.012)-.012,.002),h=1.)
        if k=='tricorne' and br: lc=hx(c['wool']); put(mk('brim'),lc*S1(1+.12*fine),ed(-(br[1]-.86),.02)*(1 if 1 else 0),rough=.8 if not c.get('gold') else .45,metal=0 if not c.get('gold') else .8,h=1.4); an=np.arctan2(x,hz); r=np.hypot((an-.62)*.115,hy-.045); put(mk('brim'),hx(c.get('cock','#121011')),ed(r-.020,.002),h=1.5); put(mk('brim'),hx(c.get('buttonc','#b08a3a')),ed(r-.005,.002),metal=1,rough=.4,h=1.)
        if k in('beret','beret0'): a_=np.arctan2(x,hz)/(2*np.pi)*16; put(mk('hat'),hf*.5,ed(np.abs(a_%1-.5)-.05,.04)*(hy>.0)*.7,h=-1.2); put(mk('hat'),hx(c.get('slash','#c2a23f')),ed(np.abs(a_%1-.5)-.10,.04)*(hy>.022)*(hy<.05)*(.8 if k=='beret' else 0))
        if k=='shell': put(mk('hat'),cloth(c['bagc']),ed(hy-.024,.002),rough=.9)
    if k=='mitre':
        f=mk('front'); uvf=uv('front'); fu,fv=uvf; h=(hy+.034)/.292; edge_=np.sqrt(np.clip(1-h**2.1,0,1))
        if c.get('mcl'): # 英军绣花布面
            put(f,cloth(c['plate_']),1.,rough=.95,metal=0); put(f,hx('#cfc9b8'),ed(.5-np.abs(fu-.5)-.030,.012)+ed(h-.0,.01)*0,h=1.); put(f,cloth('#962a22'),ed(h-.20,.01)); put(f,hx('#cfc9b8'),ed(np.abs(h-.215)-.012,.006)); r=np.hypot((fu-.5)*.26,(h-.52)*.20); put(f,hx('#d8d4c8'),ed(np.abs(r-.030)-.006,.003),h=1.2); put(f,hx('#b08a3a'),ed(np.abs(r-.016)-.005,.003)+ed(np.hypot((fu-.5)*.20,(h-.74)*.26)-.013,.004),h=1.4); put(f,hx('#d8d4c8'),ed(np.maximum(np.abs(np.abs(fu-.5)-.22-.10*(h-.4))-.014,np.abs(h-.42)-.16),.01),h=1.)
        else: # 普军压花铜/白铜牌
            m_=hx(c['plate_']); put(f,m_*scr,1.,rough=.34,metal=1.); r=np.hypot((fu-.5)*.26,(h-.36)*.29); put(f,m_*.55,ed(np.abs(r-.040)-.004,.002)+ed(np.abs(.5-np.abs(fu-.5)-.06)-.008,.006),h=1.6); dx,dy=np.abs(fu-.5)*.26,(h-.37)*.29; wing=np.maximum(np.abs(dy-.004-.35*np.minimum(dx,.022)+.9*np.clip(dx-.022,0,1))-(.013-.10*dx+.004*np.sin(dx*700)),dx-.036); eg=np.min([np.hypot(dx/.55,dy)-.013,np.hypot(dx,dy-.021)-.006,np.maximum(dx-.004-.45*np.clip(-dy-.010,0,1),np.maximum(-dy-.030,dy+.008)),wing],axis=0); eg=np.where(dx>.0,eg,eg); cr_=np.minimum(np.maximum(np.abs(dy-.062)-.008,dx-.020+.5*(dy-.062)),np.hypot(dx,dy-.074)-.005); put(f,m_*.5,ed(cr_,.002),h=2.); put(f,m_*.45,ed(eg,.002),h=2.2); put(f,m_*.6,ed(np.abs(((np.arctan2(fu-.5,(h-.36)))*7)%1-.5)-.10,.06)*(r>.05)*.35,h=.8)
        hb=mk('hat'); put(hb,cloth(c['bagc']),1.,rough=.95,metal=0); put(hb,cloth('#22335c' if not c.get('mcl') else '#24366b'),ed(hy-.045,.002)); put(hb,hx('#cfc9b8'),ed(np.abs(hy-.048)-.005,.0015)+ed(np.abs(((np.arctan2(x,hz)/(2*np.pi)*4+.125)%1)-.5)*.12-.004,.002)*(hy>.05),h=1.); put(mk('pom'),hx('#cfc9b8')*S1(1+.3*fine),rough=.95)
    if k in('kolpak',): fur=(fbm(xx*500,yy*90,3,s=91)-.5); m=mk('hat'); put(m,hx(c['furc'])*S1(1+1.3*fur+.4*mid),1.,rough=.96,metal=0); H+=m*fur*7; put(m,cloth(c['bagc']),ed(-(hy-.156),.003))
    put(mk('bag'),cloth(c.get('bagc','#9a2620')),1.,rough=.95)
    if k=='bear' : pass
    pm=mk('plume')
    if c.get('plume'): put(pm,hx(c['plume'])*S1(1+.30*(fbm(xx*300,yy*60,3,s=93)-.5)*2),1.,rough=.95); H+=pm*(fbm(xx*300,yy*60,3,s=93)-.5)*6
    if k in('eagle','jaguar'):
        h_=mk('hat')
        if k=='eagle':
            v=hy*30+np.abs(np.sin(np.arctan2(x,hz)*9))*1.2; f2=v%1; cc=hx('#5b3a22') if c['coat']!='#1b4f3c' else hx('#1b4f3c'); put(h_,cc*S1(.6+.7*f2)*S1(1+.3*fine),1.,rough=.85); H+=h_*f2*2.5; put(h_,hx('#d8cfae'),ed(hy-.0,.02)*(hz>.02)*.5); e=np.hypot(hz-.080,hy-.082); put(h_&(ax>.05),hx('#d8a82c'),ed(e-.019,.003),rough=.3,h=2); put(h_&(ax>.05),hx('#050505'),ed(e-.009,.002),rough=.2); put(mk('beak'),hx('#c98a24')*S1(1+.15*mid-.25*ss(.17,.24,hz)),1.,rough=.45)
        else:
            q=fbm(x*30,y*30+z*30,2,s=71); ro=np.abs(np.sin(x*70+3*q+z*44)*np.sin(y*64+z*26+4*q)); base=hx('#b8802e')*S1(1+.35*(fbm(xx*200,yy*200,3,s=33)-.5)); m=mk('hat','beak','ear'); put(m,base,1.,rough=.9); put(mk('hat','ear'),hx('#1a110b'),ed(np.abs(ro-.6)-.13,.06),rough=.9); put(mk('beak'),hx('#d8c8a0'),ed(-(hz-.165),.01)*.8); put(mk('beak'),hx('#1c0f0c'),ed(np.hypot(x/.016,(hy-.080)/.010)-1,.2)*(hz>.19),rough=.3); e=np.hypot(ax-.052,hy-.112); put(mk('hat','beak')&(hz>.05),hx('#d8b84c'),ed(e-.013,.002),rough=.2); put(mk('hat','beak')&(hz>.05),hx('#050505'),ed(e-.006,.002)); put(mk('fang'),hx('#e6dcc0'),1.,rough=.35)
    if k in('azhair','penacho'): h_=mk('hat','knot'); st=fbm(xx*500,yy*40,3,s=95)-.5; put(h_,hx('#120d0b')*S1(1+.9*st),1.,rough=.55); H+=h_*st*5; put(mk('band2'),hx('#8e2420') if k=='azhair' else hx('#c2a23f'),1.,rough=.7 if k=='azhair' else .35,metal=0 if k=='azhair' else 1)
    ft=mk('feat')
    if ft.any():
        t=np.clip(np.hypot(x,hy-.04)/.45,0,1); iu=np.floor((xx-.84)/.16*21); g1=hx('#17482f') if k!='eagle' or c['coat']=='#1b4f3c' else hx('#4a3220'); tip=hx('#1f7048') if k!='eagle' or c['coat']=='#1b4f3c' else hx('#d8cfae'); 
        if k=='azhair': g1,tip=hx('#d8cfae'),hx('#9a2a22')
        L_={'penacho':.40,'azhair':.20,'eagle':.25,'jaguar':.17}[k]; r=np.hypot(x,hy-.05)/L_; put(ft,g1*S1(1+.35*(fbm(xx*900,yy*60,3,s=97)-.5)*2),1.,rough=.7); put(ft,tip,ss(.55,.95,r)*.9); 
        if k=='penacho': put(ft,hx('#a8281f'),ed(np.abs(r-.30)-.05,.02)); put(ft,hx('#c2a23f'),ed(np.abs(r-.40)-.03,.02),rough=.4,metal=1); put(ft,hx('#2c5aa0'),ed(np.abs(r-.20)-.05,.02))
    # ---- 甲 ----
    m=mk('cuirass','tasset','paul','cop'); 
    if m.any():
        put(m,steel*scr,1.,rough=.30,metal=1.); cu=mk('cuirass'); put(cu,gold if c.get('gild') else steel*.5,np.clip(ed(np.abs(y-1.002)-.007,.002)+ed(np.abs(np.hypot(x,(y-1.415))-.112)-.006,.002)*fr,0,1),h=1.2); put(cu,steel*.4,ed(ax-.0015,.0012)*fr*(y<1.33)*.6,h=.8); d=dots(x,y,[(s*(.138-.02*abs(b-1.2)),b) for b in np.linspace(1.03,1.33,8) for s in(-1,1)],.0055); put(cu,gold if not c.get('dark') else np.array([.4,.4,.4]),ed(d-1,.2),rough=.35,h=1.5)
        if c.get('gild'): put(cu,gold,(ed(np.abs(ax-.060-.02*np.sin(y*60))-.005,.002)+ed(np.abs(y-1.33)-.004,.002))*fr,rough=.35,metal=1.,h=1.)
        st=ed(np.abs(ax-.095-.02*(1.36-y))-.016,.002)*(y>1.27); put(cu,hx('#4a2f1c'),st,rough=.6,metal=0,h=1.2); put(cu,hx('#3b2415'),ed(np.abs(y-1.045)-.012,.002),rough=.6,metal=0,h=.8)
        ta=mk('tasset'); k_=(y*19)%1; put(ta,steel*.30,ed(np.abs(k_-.06)-.05,.03),h=-2.); H+=ta*k_*2.; put(ta,gold if c.get('gild') else hx('#a8823c'),ed(np.hypot(((y*19)%1-.45)/19,np.minimum(np.abs(ax-.045),np.abs(ax-.150)))-.0045,.0015),rough=.4,metal=1.,h=1.6); pa=mk('paul'); k2=(np.hypot(ax-.13,y-1.42)*26)%1; put(pa,steel*.30,ed(np.abs(k2-.06)-.05,.03),h=-1.6)
        if c.get('halfc'): pass
    if c.get('cuirf') and 0: pass
    sg=mk('skirt'); 
    if sg.any():
        sc=c.get('skc') or c['coat']; su,sv=uv('skirt'); put(sg,cloth(sc),1.,rough=.93); fd=fbm(x*16+z*10,y*9,4,s=15)-.5; H+=sg*fd*1.2; 
        if c['type']=='c18' and not c.get('cloak_'):
            tb=np.minimum(su,1-su); w_=.045+.105*sv; put(sg,cloth(c['turn']),ed(tb-w_,.006),h=1.); lcol=hx('#c2a23f') if c.get('gold') else cloth(c.get('braid') or c['turn']); put(sg,lcol,ed(np.abs(tb-w_)-.004,.003)*(1 if c.get('gold') or c.get('braid') else 0),h=.8); an=np.abs(su-.5); put(sg,cloth(c['turn']),ed(np.abs(an-.045*(sv))-.010*sv,.004)*(sv>.35)*.8); pk=ed(np.maximum(np.abs(np.abs(su-.5)-.235)-.052,np.abs(sv-.30)-.030),.004); put(sg,cloth(sc)*.78,pk,h=1.6); put(sg,hx(c.get('buttonc','#b08a3a')),ed(np.min([np.hypot((np.abs(su-.5)-.235-i*.032)*.9,(sv-.345)*.43) for i in(-1,0,1)],axis=0)-.0085,.002),rough=.35,metal=1,h=1.4)
        elif c.get('gild') or c['type']=='plain' and c.get('mount'): put(sg,hx(c.get('pipe','#c2a23f')),ed(np.abs(sv-.93)-.022,.01),rough=.7,h=1.)
        if c.get('fleur'): fu,fv=(su*22)%1-.5,(sv*7+np.floor(su*22)%2*.5)%1-.5; put(sg,gold,ed(np.minimum(np.hypot(fu*1.7,fv)-.16,np.maximum(np.abs(fv-.08)-.05,np.abs(fu)-.24)),.06),rough=.5,metal=.6)
        put(mk('lining'),cloth(c.get('turn') if c['type']=='c18' and c.get('turn')!='coat' else sc)*.62,1.,rough=.95)
    put(mk('fcol'),hx('#d3cdbd')*S1(1+.05*fine+.08*mid),1.,rough=.92); fc=uv('fcol')
    if fc and c.get('fcol'): put(mk('fcol'),hx('#8f897a'),(ed(np.abs(((fc[0]*46)%1)-.5)-.22,.08)*(fc[1]>.80)*(fc[1]<.95))*.55,h=-.8)
    put(mk('btop'),hx('#4a2f1c')*S1(1+.3*mid),1.,rough=.6); 
    if c.get('boot')==2 and c['type']!='c18': put(mk('bootL','bootR'),hx('#4a2f1c')*S1(1+.35*mid),.85,rough=.6)
    if c.get('plate') and not c.get('boot')==2: put(mk('bootL','bootR'),steel*scr,1.,rough=.32,metal=1.); put(mk('bootL','bootR'),steel*.35,ed(np.abs(((y*14)%1)-.5)-.06,.05)*(y<.10)*(z>.03),h=-1.2)
    if c.get('boot') and c['type']=='c18': put(mk('bootL','bootR','btop'),hx('#131010')*S1(1+.5*mid),1.,rough=.42)
    gl=c.get('glove'); hh=mk('handL','handR')
    if gl=='steel': put(hh,steel*scr,1.,rough=.34,metal=1.); put(hh,steel*.35,ed(np.abs(((fbm(x*4,y*4,1,s=1)*0+y*70)%1)-.5)-.08,.05),h=-1.)
    elif gl=='buff': put(hh,hx('#b8955c')*S1(1+.1*mid),1.,rough=.8)
    # 绶带、斜背带
    if c.get('sash'):
        sc=cloth(c['sash']); mt=mk('torso','cuirass'); a,b=((-.105,1.40),(.150,.99)); d=np.where(fr,seg(x,y,a,b),seg(x,y,(a[0],a[1]),(b[0],b[1]))); fo=np.sin(d*900+x*20)*.5; put(mt,sc*S1(1+.18*np.sin(d*520)),ed(d-.030,.003),rough=.88,metal=0,h=3.) if c.get('mount') or c.get('cuir') else put(mk('torso'),sc*S1(1+.18*np.sin(y*520)),ed(np.abs(y-1.015)-.026,.003),rough=.88,h=2.5)
    if c.get('apost'):
        d=np.where(fr,seg(x,y,(.112,1.40),(-.170,.98)),seg(x,y,(.09,1.41),(-.165,.98))); put(mk('torso'),hx('#6b4a2c')*S1(1+.2*mid),ed(d-.017,.0015),rough=.65,h=2.6); put(mk('apost'),hx('#5b3a20')*S1(1+.3*fine+.2*mid),1.,rough=.6); put(mk('apost'),hx('#2c1c10'),ed(-(((y*60)%1)-.86),.05)*.5)
    if c.get('sword') or c.get('cart'): put(mk('scab'),hx('#241813'),1.,rough=.5); put(mk('hilt2'),steel*.9 if not c.get('gild') else gold,1.,rough=.4,metal=1.)
    if c.get('sword'): put(mk('torso'),hx('#3b2415'),ed(np.abs(y-.992)-.011,.002)*(0 if c.get('sash') and not c.get('cuir') else 1),rough=.6,h=1.8)
    if c.get('cart'): put(mk('cbox'),hx('#110e0e')*S1(1+.3*mid),1.,rough=.35); r=np.hypot(z+.085,y-.845); put(mk('cbox'),hx('#b08a3a'),ed(r-.024,.002),rough=.35,metal=1.); put(mk('torso')&fr,hx('#a8823c'),ed(np.maximum(np.abs(x+.030)-.016,np.abs(y-1.20)-.020),.0015)*0,metal=1)
    # ---- 阿兹特克 ----
    if c.get('flap'): m=mk('flap'); fu=uv('flap'); put(m,hx('#cfc6ae')*S1(1+.1*mid),1.,rough=.95); put(m,hx('#8e2420'),ed(np.abs(y-.62)-.012,.002)+ed(np.abs(y-.655)-.004,.002)+ed(np.abs(ax-.050)-.004,.002)); put(m,hx('#1f5a4a'),ed(np.abs(y-.59)-.006,.002)); put(m,hx('#cfc6ae')*.6,(y<.585)*(np.sin(x*900)>0)*.6)
    if c.get('sandal'): sh=mk('shoeL','shoeR'); put(sh,hx(skinhex(c['sk']))*(.92 if not c.get('barefoot') else S1(.86-.10*np.clip((.03-y)/.03,0,1)+.06*mid)),1.,rough=.6)
    if c.get('sandal') and c.get('barefoot'): put(sh,hx('#2a1810'),ed(np.abs(((ax*78)%1)-.5)-.06,.05)*(z>.135)*(y<.035)*.6,h=-1.2)
    elif c.get('sandal'): put(sh,hx('#8a6a42'),np.clip(ed(y-.014,.002)+ed(np.abs(z-.06-.0)-.007,.002)+ed(np.abs(y-.075)-.006,.002)+ed(np.abs(z+.035)-.022,.004)*(y<.06),0,1),rough=.8,h=1.5)
    m=mk('bcloth')
    if m.any():
        bu,bv=uv('bcloth'); put(m,hx(c['banner'])*S1(1+.3*(fbm(xx*300,yy*300,3,s=99)-.5)*2),1.,rough=.85); r=np.hypot((bu-.5)*.46,(bv-.45)*.95); put(m,hx('#c2a23f'),ed(np.abs(r-.13)-.02,.004),rough=.4,metal=1); put(m,hx('#a8281f'),ed(r-.085,.004)); put(m,hx('#d8cfae'),ed(np.abs(((np.arctan2(bu-.5,bv-.45)/(2*np.pi)*12)%1)-.5)-.2,.05)*(r<.075)); put(m,hx('#1f7048'),ed(np.minimum(np.minimum(bu,1-bu)*.46,np.minimum(bv,1-bv)*.95)-.035,.004)); put(mk('bpole'),hx('#7a5a34'),1.,rough=.7)
    # 盾
    m=mk('shield')
    if m.any():
        su,sv=uv('shield'); X,Y=(su-.5)*2.04,(sv-.5)*2.04; r=np.hypot(X,Y); a_=np.arctan2(X,Y); bk=mk('shback'); bu,bv=uv('shback'); bX=(bu-.5)*2.04; put(bk,hx('#4a3424')*S1(1+.3*mid),1.,rough=.8); put(bk,hx('#2a1a10'),ed(np.minimum(np.abs(bX-.25),np.abs(bX+.3))-.06,.02),h=2.)
        if c['shield']=='steel': put(m,bright*.92*scr,1.,rough=.30,metal=1.); put(m,bright*.45,ed(np.abs(r-.90)-.012,.008)+ed(np.abs(r-.22)-.012,.008),h=1.2); put(m,hx('#a8823c'),ed(np.hypot((((a_/(2*np.pi)*20)%1)-.5)*.29,r-.95)-.018,.008),rough=.35,metal=1,h=2.); put(m,bright*.7,ed(np.abs(((a_/(2*np.pi)*8)%1)-.5)-.03,.02)*(r>.25)*(r<.86)*.5,h=.8)
        if c['shield']=='adarga': # 几层硬皮缝成一整面：边上一圈针脚，正中竖棱两侧各一道红金线脚，上半边两个系绳的圆座，下面斜着两条缝线
            from era import adarga_rim
            px,py=X*.30,-Y*.30*1.28; an=np.arctan2(px,py); ro=np.hypot(px,py)/adarga_rim(an); dk=c.get('adg'); ax=np.abs(px); nz=fbm(xx*260,yy*260,3,s=71)-.5
            put(m,hx(dk or '#b8986a')*S1(1+.16*mid)*S1(1+.22*nz),1.,rough=.62 if dk else .74); put(m,hx('#1c1512' if dk else '#7a5834'),ed(ax-.004,.003),h=2.); put(m,hx('#120e0c' if dk else '#6b4a2c'),ed(np.abs(ro-.985)-.016,.006),h=1.4)
            put(m,hx('#8a7a5c' if dk else '#5b3f26'),ed(np.hypot((((an/(2*np.pi)*84)%1)-.5)*.026,(ro-.945)*.33)-.0034,.0014),h=1.4)
            rd=hx('#a8452a' if dk else '#8a2a20'); put(m,rd,ed(np.abs(ax-.026)-.0042,.0018)*(np.abs(py+.0)<.325),h=1.8); put(m,rd,ed(np.abs(np.hypot(ax-.043,np.abs(py)-.325)-.017)-.0042,.0018)*(ax>.026),h=1.8)
            q=np.hypot(ax-.082,py-.205); put(m,rd,ed(np.abs(q-.034)-.0055,.002),h=1.8); put(m,hx('#15100e'),ed(q-.014,.002),h=2.6)
            t_=(ax-.050)*.80+(.100-py)*.60; w_=np.abs((ax-.050)*.60-(.100-py)*.80); put(m,hx('#b98d45' if dk else '#8a2a20'),ed(np.abs(w_-.015)-.0032,.0016)*(t_>0)*(t_<.215),h=1.6)
        if c['shield']=='chim':
            c1,c2,c3=[hx(q) for q in c['shc']]; fe=S1(1+.30*(fbm(a_*40,r*8,3,s=61)-.5)*2); put(m,c1*fe,1.,rough=.85); put(m,c2*fe,ed(np.abs(r-.86)-.09,.012),h=.8); stp=np.floor((np.abs(X)+.0)*7); g_=np.abs(Y-.10+.0)-.0; dz=np.abs(((X*3.2+np.floor(Y*5)*.5)%1)-.5); put(m,c3*fe,ed(np.abs(Y)-.13-.10*(np.abs(((X*4)%1)-.5)>.25),.01)*(r<.74),h=.6); put(m,c2*fe,ed(np.min([np.hypot(X-p,Y-q) for p,q in((0,.42),(-.32,-.40),(.32,-.40),(0,-.52))],axis=0)-.105,.012),h=.8); put(m,hx('#c2a23f'),ed(np.abs(r-.965)-.02,.01),rough=.5,metal=.6)
    m=mk('fringe')
    if m.any(): c1,c2,c3=[hx(q) for q in c['shc']]; i_=np.floor(((xx-.70)/.30-.5)/.055); pal=np.stack([c2,c1,c3]); put(m,pal[np.clip(i_%3,0,2).astype(int)]*S1(1+.4*(fbm(xx*900,yy*60,3,s=63)-.5)*2),1.,rough=.85)
    put(mk('quiv'),hx('#8a5a34')*S1(1+.2*mid),1.,rough=.8); put(mk('fletch','fletch2'),hx('#d8cfae')*S1(1+.3*fine),1.,rough=.9)
    # ---- 兵器 ----
    wood=hx('#6b4a2c' if c['arm'] in('pike','lance0') else '#4b2a17')*S1(1+.30*(fbm(xx*30,yy*700,3,s=51)-.5)*2+.1*fine); put(mk('shaft'),wood,1.,rough=.6); put(mk('phead'),bright*scr,1.,rough=.28,metal=1.); put(mk('vamp'),steel*scr,1.,rough=.3,metal=1.)
    if c['arm']=='lance': sh_=mk('shaft'); yy_=(xx*30)%1; put(sh_,cloth(c['shab']),ed(np.abs(yy_-.5)-.24,.03),rough=.6)
    put(mk('obs'),hx('#0d0f10')*S1(1+.8*fine),1.,rough=.12); put(mk('bowst'),hx('#7a4a24')*S1(1+.25*mid),1.,rough=.5); put(mk('strg'),hx('#c9c0a4'),1.,rough=.8); put(mk('bolt'),hx('#b89a64'),1.,rough=.7); put(mk('prod'),np.array([.42,.43,.45])*scr,1.,rough=.35,metal=1.); put(mk('match'),hx('#a89a78')*S1(1+.3*np.sin((xx+yy)*900)),1.,rough=.95)
    gear2_(g,c); eracfg3.gear3_(g,c); eracfg4.gear4_(g,c)
    if c.get('cl'): eracfg5.gear5_(g,c)
    eracfg7.paint_(g,c); eracfg8.paint_(g,c); eracfg9.paint_(g,c); eracfg11.paint_(g,c); eracfg12.paint_(g,c); eracfg13.paint_(g,c); eracfg14.paint_(g,c); eracfg15.paint_(g,c); eracfg16.paint_(g,c)
    if c['arm']=='sword': put(mk('hilt'),gold if c.get('gild') or c.get('gold') else np.array([.5,.5,.52]) if c['type']=='plain' else hx('#a8823c'),1.,rough=.35,metal=1.)
    if c['arm']=='macua': put(mk('stock'),hx('#7a4a24')*S1(1+.25*(fbm(xx*30,yy*700,3,s=51)-.5)*2),1.,rough=.55)
# 每档三角形预算
X0=D(brim=360,tail2=140,cheek=60,nasal=14,spec2=112,beak=90,ear=24,fang=12,feat=150,knot=20,band2=40,bag=40,skirt=460,lining=200,tasset=220,paul=180,cop=120,locks=200,queue=40,fcol=170,apost=330,hilt2=36,flap=60,bcloth=60,bpole=20,shield=150,shback=70,fringe=70,quiv=30,fletch2=42,fletch=8,shaft=60,phead=40,vamp=40,obs=150,bowst=60,strg=16,bolt=16,prod=70,match=30,btop=130)
X1=D(brim=110,tail2=36,cheek=16,beak=26,feat=60,bag=12,skirt=130,lining=60,tasset=64,paul=50,cop=24,locks=50,queue=12,fcol=50,apost=70,flap=16,bcloth=24,shield=44,shback=20,fringe=22,quiv=12,shaft=18,phead=12,vamp=12,obs=28,bowst=16,bolt=6,prod=16,btop=36,cbox=12,scab=8)
X2=D(brim=26,tail2=8,beak=8,feat=22,bag=4,skirt=40,tasset=16,paul=14,locks=14,fcol=14,apost=12,flap=4,bcloth=8,shield=14,fringe=6,shaft=8,phead=6,obs=6,bowst=6,prod=6,btop=8)
X0.update(Y0); X1.update(Y1); X2.update(Y2)
X0.update(hair5=260,bun=70,gauze=150,fold=60,hoodc=160,pter=380,greave=260,epom=90,spine5=60,shaft5=30,pil=40,blade=60,ahead=60,crest=160,scab=40,boss=40); X1.update(hair5=70,bun=18,gauze=36,fold=14,hoodc=44,pter=90,greave=60,epom=20,spine5=12,shaft5=8,pil=10,crest=44,boss=12); X2.update(hair5=20,bun=4,gauze=10,hoodc=12,pter=24,greave=16,spine5=4,shaft5=4,pil=4,crest=14)
for _a,_b in zip((X0,X1,X2),eracfg6.X6): _a.update(_b)
for _a,_b in zip((X0,X1,X2),eracfg7.X7): _a.update(_b)
for _q in(eracfg11.X11,eracfg12.X12,eracfg13.X13,eracfg14.X14,eracfg15.X15,eracfg16.X16):
    for _a,_b in zip((X0,X1,X2),_q): _a.update({k:v for k,v in _b.items() if k not in _a})
