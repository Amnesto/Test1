"""考据修正 (FIX) 与新增兵种 (CFG4)。eracfg.py 载入 CFG3 之后调用 apply()。
dye=(衣色表, 裤色/纹章色表)：没有统一军服的年代，同一队里每个人穿的颜色不一样，由着色器按人挑"""
from eracfg2 import *
from era3 import *
import era2 as E2
D=dict
# ---------- 染色表 ----------
EU=(['#7a5a34','#6b4a30','#8a7a5a','#5b6a4a','#7a3a26','#4e5a68','#9a8a64'],['#6b5a44','#5b5344','#7a6a4e','#4a4236'])                 # 早中世纪的麻、毛本色与茜草、菘蓝
NO=(['#6b5a44','#5b6670','#7a3a26','#4e6a5a','#8a7a5a','#3f4f63'],['#6b5a44','#5b5344','#4a4a4a','#7a5a3a'])
AR=(['#c2b48e','#d8d0ba','#8f6b3e','#7a4a3a','#5b6a6b','#a8987a'],['#c2b48e','#a8987a','#8f7a55'])
TK=(['#7a2a22','#2f5a6b','#6b7a3a','#8f6b3e','#5b3a4a','#3f5a7a'],['#8a2a20','#c2b48e','#4a4236','#5b5344'])
ST=(['#4a5a6b','#6b4a34','#7a3a2a','#5b6a4a','#8a7a5a','#3f4f63'],['#4a4236','#5b5344','#3a3a3c'])
LM=(['#7a5a34','#6b7a5a','#5b6a7a','#8a7a5a','#7a3a2a','#4e4a5a'],['#6b5a44','#5b5344','#4a5a6b','#7a2a22'])
RN=(['#7a2a22','#8a6a2a','#3f4f6b','#4a5a3a','#5b3a2a','#8a7a5a','#2c2622'],['#7a2a22','#c2a23f','#4a4236','#3f4f6b','#8a7a5a'])       # 1492–1559
LK=(['#a8281f','#c2952a','#2f5a86','#3f6b34','#d8cfae','#5b2a4a'],['#c2952a','#a8281f','#24407c','#d8cfae','#1f1c1b','#3f6b34'])         # 雇佣兵越花越好
TY=(['#7a5a34','#6b6450','#5b4a38','#8a7a5a','#4e5a68','#7a3a2a','#5b5a4a'],['#6b5a40','#4a4436','#5b2a22','#3f4f63','#7a6a4e'])         # 1618–1648
KN=(['#a8281f','#24407c','#d8d0ba','#c2952a','#1f1c1b','#2f5a3a'],['#c2a23f','#d8d0ba','#24407c','#a8281f','#d8d0ba','#c2a23f'])         # 骑士各人的纹章：底色与图案成对
def apply(C,G):
    m17,p17,c17,l18,h18,u18,a18=[G[k] for k in('m17','p17','c17','l18','h18','u18','a18')]; B16,B17,es,sw,hr,sp,fb,AZ=[G[k] for k in('B16','B17','es','sw','hr','sp','fb','AZ')]
    def fx(k,**q):
        for a,v in q.items():
            if v is None: C[k].pop(a,None)
            else: C[k][a]=v
    # ================= 修正 =================
    fx('mf_spear',shc=('#7a3a26','#c9b88a'),shp='spir'); fx('ag_fyrd',shp='spir')
    for k in('mf_bow','vk_bow','ag_bow','nm_bow'): fx(k,arm='lbow')                        # 西欧此时用的是单体木弓
    for k in('tg_bow','sg_xbow'): fx(k,prodw='wood')                                       # 唐宋弩臂是叠合木/竹角
    fx('cr_xbow',prodw='horn')                                                             # 十字军用角筋复合弩
    fx('sg_dao',shield='tall',shc=('#7a2a20','#c9b88a'),shp='tallv',coat='#8a2a20',skc='#8a2a20',cuff='#8a2a20',collar='#8a2a20',hatc='#1c1613'); fx('mg_dao',shield='tall',shc=('#6b4a2c','#8a2a20'),shp='tallv',coat='#8a2a20',skc='#8a2a20',cuff='#8a2a20',collar='#8a2a20')
    fx('qg_dao',shield=None,shc=None,shp=None,arm='ddao',foot='pike',sset='axe')                  # 虎面藤牌是绿营藤牌兵的东西，练军大刀队双手使刀
    # 1879 年祖鲁战争的英军：茶水染黄的盔、摘掉帽徽；作训红衫只有领尖是团色，袖口是白绦花结；1871 式背负具前面两条直带、背后交叉
    for k in('bx_inf','bx_high','bx_lan','bx_art','bx_gen'): fx(k,nobadge=1,hatc='#c6ad80')
    fx('bx_inf',belts=None,nb=None,p71=1,cuff='#a8281f',collar='#a8281f',pipe='#a8281f',patch='#3a6640',knot=1)
    # 第 91 团是开战时唯一的高地团：穿考德的坎贝尔格呢长裤，不穿裙；大衣卷成筒斜挎左肩
    fx('bx_art',cuff='#1f2a4a',pipe='#c2a23f') # 皇家炮兵：红领、蓝袖口、黄绦
    fx('bx_high',belts=None,nb=None,p71=1,cuff='#a8281f',collar='#a8281f',pipe='#a8281f',patch='#c2a23f',gaunt=1,kilt=None,trou='#1d2f33',trews=1,gaits='#17130f',skirt=(.84,0,.05),roll19=1,rollc='#4c4d50')
    fx('en_bill',coat='#d8d0ba',skc='#d8d0ba',cross='#a8281f'); fx('en_maa',herald=None,coat='#ddd6c4',skc='#ddd6c4',cuff='#ddd6c4',collar='#ddd6c4',cross='#a8281f')
    fx('en_kn',herald='chev',caparh='chev',chg='#c2a23f'); fx('fq_kn',herald='bend',caparh='bend',chg='#d8d0ba')
    for k in('um_gen','ay_gen'): pass
    fx('ot_gen',turbb=1.12,kavuk=1); fx('ot_azb',kavuk=1); 
    fx('es_pike',hat='sallet',puff=(.70,.032)); fx('es_sword',hat='sallet',puff=(.70,.030)); fx('es_arq',hat='beret0',hatc='#2a1f1c',apost=None,flask=1,puff=(.70,.034)); fx('es_gin',hat='sallet'); fx('fv_arq',apost=None,flask=1,puff=(.62,.040)); fx('fv_xbow',hat='sallet'); fx('fv_arch',hat='sallet')
    fx('ge_art',trou='#22335c'); fx('ge_ldr',hat='raupe',helmk='#17131a',raupc='#a8281f',turb=1,hatw='#2c5a40',plume='#d8d4c8')
    fx('px_cuir',frontc=1); fx('au_cuir',frontc=1); fx('px_hus',bagc='#9a2620',trou='#cbbf9e')
    fx('fi_gd',coat='#1f2a44',skc='#1f2a44',cuff='#a8281f',collar='#1f2a44',trou='#9a2a22',stripe='#1f2a44',litz=None,braid19='#d8d4c8',skirt=(.68,0,.05),plate=None,bplate='#c2a23f')
    fx('fi_line',coat='#4e5f78',skc='#4e5f78',cuff='#4e5f78',collar='#4e5f78',skirt=(.52,.05,.12)); fx('fi_zou',hatw='#d8d2c2')
    fx('pk_gd',hat='pickel',plume=None,trou='#3a3c42'); fx('pk_gd',noplume=None)
    # 每人衣色不同的部队
    for k in('zu_ud','zu_vet','zu_gen'): fx(k,sandal=1,barefoot=1) # 祖鲁人赤脚作战
    dy=lambda t,*ks:[fx(k,dye=t) for k in ks]
    dy(EU,'mf_spear','mf_axe','mf_bow','ag_fyrd','ag_bow','nm_spear','nm_bow'); dy(NO,'vk_shield','vk_axe','vk_bow','ag_husc'); dy(AR,'um_spear','um_bow','um_light','ay_spear'); dy(TK,'ay_bow','ay_ha','ot_aki','ot_azb'); dy(ST,'mo_ha','mo_inf'); dy(LM,'en_long','fq_inf','fq_xbow','cr_xbow'); dy(RN,'es_pike','es_sword','es_arq','es_art','fv_xbow','fv_art'); dy(LK,'fv_pike','fv_arq'); dy(TY,'sw_hakk','sw_art','sw_pike','hr_musk','hr_pike','hr_art','sp_musk','sp_pike','sp_art','fb_musk','fb_pike','fb_art'); dy(KN,'en_kn','fq_kn')
    fx('cs_inf',dye=(['#8a857a','#8f7a55','#7a7468','#9a8a64','#6b6a66'],['#6b7a84','#8f7a55','#8a857a','#7a6a4e'])); fx('cs_cav',dye=(['#8a857a','#8f7a55','#7a7468'],['#6b7a84','#8a857a','#7a6a4e']))
    # ================= 新兵种 =================
    N={}
    # ---- 500–1066 ----
    N.update(
     mf_scar=m(mf,'#7a2f22','#5b5344','spang','msw',shield='rnd',shc=('#24406b','#b08a3a'),shp='gyron',body='mail',skb='mail',skirt=(.66,.10,.20),trim='#c2a23f'),
     um_sword=m(um,'#a8987a','#c2b48e','turbhelm','msw',shield='rnd',shc=('#7a5a34','#c2a23f'),shp='rivet',hatc='#cfc7b0',body='mail',skb='cloth',skirt=(.50,.10,.24),sandal=1,sk='#a8805e',trim='#7a2a22',dye=AR),
     um_ha=mh(um,'#7a2a22','#8f7a55','furcap','rbow',hatc='#24406b',furc='#3a2a1c',quiver=2,trim='#c2a23f',shab='#24406b',horse='#5b2f16',dye=TK),
     vk_hird=m(vk,'#7a2a22','#5b5344','spang','msw',shield='rnd',shc=('#1c1a19','#c2a23f'),shp='half',body='mail',skb='mail',trim='#c2a23f',avc=1,skirt=(.66,.10,.20)),
     ag_thgn=m(ag,'#24406b','#5b5344','spang','msw',shield='rnd',shc=('#d8d0ba','#24406b'),shp='spir',body='mail',skb='mail',trim='#c2a23f',avc=1,skirt=(.66,.10,.20)),
     nm_xbow=m(nm,'#6b4a30','#7a6a4e','bare','xbow',quiver=2,trim='#c9b88a',prodw='horn',dye=EU),
     tg_tiao=m(tg,'#8a2a20','#4a4236','tang','dao',shield='tall',shc=('#7a2a20','#1c1a19'),shp='tallv',body='lam',lamc='#7f8082',skb='lam',tuftc='#a8281f',skirt=(.62,.30,.30)))
    # ---- 1066–1291 ----
    N.update(
     cr_turc=mh(cr,'#c2b48e','#7a2a22','turban','rbow',hatc='#d8d0ba',body='gamb',skb='gamb',quiver=2,trim='#8a2a20',shab='#d8d0ba',horse='#7a4a26',hair='#17100c',dye=AR),
     cr_hosp=mh(cr,'#1f1c1b','#8d8f92','great',body='cloth',arms='mail',skb='cloth',cross='#ddd6c4',shield='heat',shc=('#a8281f','#ddd6c4'),shp='cross',shab='#1f1c1b',capar='#1f1c1b',caparx='#ddd6c4',horse='#17110e',legs='mail'),
     ay_axe=m(ay,'#c2952a','#8a2a20','mam','dane',hatc='#d8d0ba',body='lam',lamc='#8f9092',skb='cloth',plume='#c2952a',trim='#8a2a20',skirt=(.50,.40,.26)),
     mo_kes=mh(mo,'#24406b','#4a4236','mong','rbow',body='lam',lamc='#8f9092',skb='lam',tailk='lam',arms='cloth',paul=1,quiver=2,tuftc='#d8d4c8',tuft='up',shab='#24406b',horse='#4a2412'),
     mo_xb=m(mo,'#5b6a7a','#5b5344','mong','xbow',body='gamb',quiver=2,tailk='cloth',tuftc='#8a2a20',prodw='wood',dye=ST),
     sg_bow=m(sg,'#8a2a20','#cfc7b0','fut','rbow',hatc='#8a2a20',wrapc='#cfc7b0',quiver=2,trim='#17130f'))
    # ---- 1337–1453 ----
    N.update(
     en_hob=mh(en,'#7a5a34','#5b5344','kettle','lance0',body='gamb',skb='gamb',arms='gamb',cross='#a8281f',shab='#5b4a34',horse='#6b3a1e',avc=1,dye=LM),
     fq_serg=mh(fq,'#3f4f6b','#8d8f92','bascop','lance0',body='brig',arms='mail',skb='mail',legs='mail',shab='#3f4f6b',horse='#4a2412',dye=LM),
     fq_art=m(fq,'#5b6a7a','#7a2a22','kettle','staff',body='gamb',skb='gamb',dye=LM),
     ot_jgun=m(ot,'#8a2a20','#24406b','bork','match',hatc='#ddd6c4',foot='gun',flask=1,skirt=(.42,.46,.26),trim='#c2a23f',belt='#c2a23f'),
     ot_art=m(ot,'#24406b','#a8281f','turban','staff',hatc='#ddd6c4',kavuk=1,trim='#c2a23f',skirt=(.50,.30,.26)),
     mg_ha=mh(mg,'#4a5a6b','#4a4236','furcap','rbow',hatc='#7a2a22',furc='#5b4028',quiver=2,lapelx=1,trim='#b08a3a',shab='#5b3a2a',horse='#7a5230',dye=ST),
     mg_bow=m(mg,'#8a2a20','#4a4236','ming','rbow',body='cloth',neckg=0,quiver=2,tuftc='#a8281f',trim='#17130f',skirt=(.52,.30,.26)))
    # ---- 1492–1559 ----
    med=lambda b,**k:C_(M_,hair=b.get('hair','#4a3220'),**k)
    N.update(
     es_land=C_(es,coat='#c2952a',trou='#a8281f',cuff='#c2952a',pipe='#d8cfae',collar='#c2952a',hat='beret',hatc='#8a2620',plume='#d8d4c8',arm='pike',slash='#d8cfae',puff=(.56,.058),hose='#d0c6a4',foot='pike',sset='pik',sword=1,hair='#8a6a3a',dye=LK),
     es_zwei=C_(es,coat='#a8281f',trou='#24407c',cuff='#a8281f',pipe='#c2a23f',collar='#a8281f',hat='beret',hatc='#1f1c1b',plume='#d8d4c8',arm='zwei',slash='#c2a23f',puff=(.56,.060),hose='#c2952a',foot='pike',sset='axe',cuir=1,tass=.70,hair='#8a6a3a',dye=LK),
     es_tlax=C_(AZ,hat='azhair',arm='macua',shield='chim',vest='#cfc6ae',shc=('#d8cfae','#a8281f','#a8281f'),paintf='#a8281f',band='#d8cfae'),
     fv_halb=C_(B16,coat='#a8281f',trou='#d8cfae',cuff='#a8281f',pipe='#d8cfae',collar='#a8281f',hat='beret',hatc='#a8281f',plume='#d8d4c8',arm='halb',slash='#d8cfae',puff=(.56,.046),hose='#a8281f',foot='pike',sset='axe',cuir=1,tass=.70,hair='#7a5630',dye=LK),
     fv_stra=mh(med(fb),'#7a2a22','#24406b','strad','lance0',hatc='#3a2a20',body='gamb',skb='gamb',trim='#c2a23f',belt='#c2a23f',shab='#5b2a22',horse='#7a4a26',beard=1,dye=TK),
     az_cua=C_(AZ,hat='cuach',arm='macua',shield='chim',suit='quilt',coat='#c2952a',trou='#c2952a',cuff='#c2952a',shc=('#d8cfae','#24407c','#c2952a'),bare=0,paintf='#24407c',hsk='#8a5a40'))
    # ---- 1618–1648 ----
    N.update(
     sw_drag=C_(sw,coat='#4a5a6e',trou='#7a6a4e',cuff='#cfc9b8',pipe='#3a3426',collar='#4a5a6e',hat='wide0',hatc='#2c241e',arm='sword',mount=1,boot=2,skirt=(.60,.34,.30),skc='#4a5a6e',shab='#4a4436',lace='#8a7a5a',horse='#5b2f16',fcol=1,dye=TY),
     hr_arqb=c17(hr,'#a88a50','#a8281f',shab='#5b2a22',lace='#b08a3a',horse='#4a2412',br='#7a2a22'),
     sp_arq=C_(sp,coat='#6b5236',trou='#4a4236',cuff='#cfc9b8',pipe='#3a2c20',collar='#6b5236',hat='wide0',hatc='#1c1614',arm='match',puff=(.50,.044),hose='#8a7a5a',foot='gun',flask=1,sword=1,fcol=1,sash='#b0302a',dye=TY),
     fb_gard=m17(fb,'#8a9098','#24407c','#24407c','#1f1b19',plume='#d8d4c8',sash='#d8d4c8',cuff='#24407c'),
     fb_gend=C_(fb,coat='#8d8f92',trou='#8d8f92',cuff='#8d8f92',pipe='#c2a23f',collar='#8d8f92',hat='close',arm='sword',plate=1,cuir=1,tass=.50,paul=1,mount=1,boot=2,glove='steel',sash='#d8d4c8',shab='#24407c',lace='#c2a23f',horse='#3a1f12',plume='#d8d4c8',locks=0))
    # ---- 1740–1763 ----
    N.update(
     px_fus=l18('#22335c','#9a2620','#cfc7b2',hat='fmitre',plate_='#c2a23f',bagc='#c2a23f',buttonc='#c2a23f'),
     px_jag=l18('#2f4a34','#9a2620','#4a6a4a',buttonc='#c2a23f',lapel='#2f4a34',wool='#2f4a34',cock='#2f4a34',trou='#c2b48e',belts='#7a5a34',nb=1),
     au_hun=l18('#cfcabb','#2f5a86','#2f5a86',hat='shell',hatc='#17130f',bagc='#2f5a86',lapel='#cfcabb',braid='#c9a23c',trou='#2f5a86',gait=None,skirt=(.70,.34,.32),stache=1,buttonc='#b08a3a'),
     au_drag=h18('#2c4a34','#9a2620','#c2ad7c',shab='#9a2620',lace='#c2a23f',horse='#4a2412',stache=1),
     fk_sui=l18('#962a22','#24407c','#24407c',buttonc='#c9c7bf',lapel='#962a22',trou='#cfc7b2',gait='#c9c2ae',turn='#cfc7b2'),
     fk_drag=h18('#2f5a86','#9a2620','#9a2620',lapel='#2f5a86',shab='#9a2620',lace='#d8d4c8',horse='#5b2f16'),
     ge_high=l18('#962a22','#24366b','#962a22',hat='beret0',hatc='#22335c',buttonc='#c9c7bf',pipe='#cfc9b8',braid='#d8d4c8',lapel='#962a22',turn='#962a22',gait=None,skirt=None,kilt=1,trou='#962a22',hair='#7a4a26'),
     ge_blue=h18('#24366b','#962a22','#962a22',shab='#962a22',lace='#c2a23f',horse='#241712',trou='#c2ad7c'))
    # ---- 1815（军官团里各国补充；用十九世纪军服的部件搭） ----
    n15=C_(U_,hair='#5b3f26',wbelt='#e4dfd2',mud=.4)
    N.update(
     fr_lanc=uh(n15,'#a8281f','#24407c','czap','mlance',hatc='#121214',czc='#a8281f',plume='#e0dccf',plast='#24407c',cuff='#24407c',collar='#24407c',stripe='#a8281f',epau='#c2a23f',shab='#24407c',lace='#c2a23f',horse='#5b2f16',penn=('#a8281f','#e0dccf'),skirt=(.86,.02,.10),glove='white'),
     fr_hus=uh(n15,'#2c5a3a','#9a2a22','shako_fr','sword',pom='#c2a23f',plume=None,hus=1,braid19='#c2a23f',cuff='#9a2a22',collar='#9a2a22',stripe='#c2a23f',shab='#2c5a3a',lace='#c2a23f',horse='#7a4a26',skirt=(.90,.02,.10),sheep='#c9c1ae'),
     br_hus=uh(n15,'#1f2d52','#6d6e76','kolpak','sword',furc='#4a2f1c',bagc='#a8281f',plume='#d8d4c8',hus=1,braid19='#d8d4c8',cuff='#a8281f',collar='#a8281f',stripe='#a8281f',shab='#1f2d52',lace='#d8d4c8',horse='#4a2412',skirt=(.90,.02,.10)),
     # 1815 线列枪骑兵：绿衣，第3团玫红、第4团绛红翻领；铜盔黑毛冠，枪旗上红下白
     fl_lanc=uh(n15,'#22402c','#22402c','helm','mlance',helmc='#a8823c',plume=None,nomane=1,crest9='#121013',plast='#8a2436',cuff='#8a2436',collar='#8a2436',stripe='#8a2436',shab='#22402c',lace='#d8d4c8',horse='#4a2412',penn=('#a8281f','#e0dccf'),skirt=(.86,.02,.10),glove='white'),
     # 英国禁卫骑兵（近卫骑兵第1、2团）：红衣蓝翻边金饰，钢盔铜件，蓝红毛冠，黑马
     br_lg=uh(n15,'#861f1a','#6d6e76','helm','sword',helmc='#8f9092',plume='#d8d4c8',nomane=1,crest9='#24366b',cuff='#24366b',collar='#24366b',stripe='#a8281f',glove='white',belts='#e4dfd2',nb=1,shab='#24366b',lace='#c2a23f',horse='#17120f',skirt=(.86,.02,.10)),
     pr_ula=uh(n15,'#20283f','#77777c','shako_fr','mlance',cover=1,plume=None,cuff='#9a2620',collar='#9a2620',stripe='#9a2620',epau='#cfc9b8',shab='#20283f',lace='#9a2620',horse='#3a1f12',penn=('#d8d4c8','#17171a'),skirt=(.80,.02,.10)))
    # ---- 1853–1871 ----
    N.update(
     us_iron=u(us,'#1b2540','#1f2c4a','hardee',hatc='#141314',plume='#141314',pipe='#6b8aa8',gaits='#d8d2c2',roll19=1,skirt=(.58,.02,.10),kitc='#6b7a84'),
     us_shar=u(us,'#23402c','#23402c','kepi',hatc='#23402c',pack='fr',skirt=(.62,0,.06),gaits='#4a3424',button='#17130f',pipe='#23402c'),
     cs_shar=u(cs,'#7a7468','#8f7a55','wide0',hatc='#7a7060',skirt=(.82,0,.05),kitc='#8a7f68',cuff='#1c1a19',collar='#1c1a19',dye=(['#8a857a','#8f7a55','#7a7468','#6b6a66'],['#6b7a84','#8f7a55','#8a857a'])),
     pk_cui=uh(pk,'#ddd8ca','#cfc9b8','pkuras','sword',cuir=1,cuff='#c2a23f',collar='#c2a23f',jack=1,boot=2,shab='#c2a23f',lace='#d8d4c8',horse='#241712',glove='buff'),
     pk_hus=uh(pk,'#9a2620','#3a3c42','kolpak','sword',furc='#241812',bagc='#24407c',plume='#d8d4c8',hus=1,braid19='#d8d4c8',cuff='#9a2620',collar='#9a2620',shab='#24407c',lace='#d8d4c8',horse='#5b2f16',skirt=(.82,.02,.10)),
     fi_chas=u(fi,'#1f2a44','#5b6470','kepi','needle',hatc='#1f2a44',pipe='#c2a23f',epau='#3f6b34',pack='fr',gaits='#17171a',cuff='#1f2a44',collar='#1f2a44',skirt=(.70,0,.05),stripe='#c2a23f',belts=None),
     fi_afr=uh(fi,'#7a9ab8','#9a2a22','kepi','sword',hatc='#9a2a22',hatb='#7a9ab8',braid19='#17171a',cuff='#c2a23f',collar='#c2a23f',sash19='#9a2a22',shab='#5b7a99',lace='#c2a23f',horse='#8a8a86',grey=1,skirt=(.86,.02,.10),tone=1),
     ah_hus=uh(ah,'#2f4a86','#2f4a86','kolpak','sword',furc='#241812',bagc='#9a2620',plume='#17171a',hus=1,braid19='#c2a23f',cuff='#2f4a86',collar='#2f4a86',shab='#9a2620',lace='#c2a23f',horse='#7a4a26',skirt=(.82,.02,.10),stache=1),
     ah_cui=uh(ah,'#ddd8ca','#6b8aa8','raupe','sword',helmk='#17131a',raupc='#c2952a',cuff='#9a2620',collar='#9a2620',shab='#9a2620',lace='#c2a23f',horse='#241712',skirt=(.72,.30,.24)))
    # ---- 1879–1900 ----
    N.update(
     bx_nav=u(bx,'#1f2a44','#1f2a44','sennet','bolt',hatc='#cfbf8a',cuff='#1f2a44',collar='#1f2a44',wbelt='#3b2415',pouches='#3b2415',gaits='#4a3424',navc=1,pipe='#d8d4c8',skirt=(.84,0,.05)),
     zu_gun=C_(ZU,sandal=1,barefoot=1,arm='rifle',shield=None,foot='gun',sset=None,tufts=1),
     qg_mao=u(qg,'#24406b','#3a4a5a','qingt','pspear',hatc='#17171a',foot='pike',sset='pik',edge='#8e2420',disc='#ddd6c4',queue=1,skirt=(.74,0,.05),boot=1))
    for k,c in N.items():
        if c.get('lapel',0) is None: c['lapel']=c['coat']
        if c.get('sset',0) is None: c.pop('sset')
    C.update(N); G['NEW3']=list(N)

# ================= 上色 =================
def pal_(c): return c
def gear3_(g,c):
    mk,put,ed,cloth,hx,ss=g['mk'],g['put'],g['ed'],g['cloth'],g['hx'],g['ss']; x,y,z,P,N,H=g['x'],g['y'],g['z'],g['P'],g['N'],g['H']; fine,mid,big,ax,fr=g['fine'],g['mid'],g['big'],g['ax'],g['fr']; fbm,xx,yy,dots,seg,parts=g['fbm'],g['xx'],g['yy'],g['dots'],g['seg'],g['parts']; S1=lambda a:a[...,None]
    steel=np.array([.60,.61,.63]); scr=S1(1+.06*fine+.12*big+.10*mid); gold=hx('#b08a3a'); k=c['hat']; hy=y-HC[1]; hz=z-HC[2]; fz=hz>0; ah=np.arctan2(x,hz); ht=mk('hat'); br=mk('brim'); tl=mk('tail2'); felt=lambda col:hx(col)*S1(1+.30*fine+.25*mid)
    def uv(n):
        p=[q for q in parts if q.name==n]
        if not p or getattr(p[0],'rect',None) is None: return None
        X,Y,w,h=p[0].rect; return (xx-X)/w,(yy-Y)/h
    if k=='turban': # 帽芯：奥斯曼红色棱纹芯，其余同布色
        put(ht,felt('#8a2420' if c.get('kavuk') else c.get('hatc','#cfc7b0')),1.,rough=.93,metal=0); w_=mk('tw'); tv=np.interp(hy,[-.037,-.031,-.012,.018,.049,.077,.095,.102,.104],[0,.05,.22,.42,.60,.76,.88,.96,1]); tb=np.abs((ah+np.pi)%(2*np.pi)-np.pi)/np.pi; tp=(tv*5.6+1.15*tb+.12*np.sin(ah*2+1))%1.; te=np.minimum(tp,1-tp); tc=hx(c.get('hatc','#cfc7b0')); put(w_,tc*.62,.55*tp**2.2); put(w_,tc*.26,.80*ed(te-.030,.045),h=-3.2); put(w_,tc*.70,.35*ed(np.abs(np.sin(tp*np.pi*3+ah*1.3))-.10,.12),h=-1.)
    if k=='sallet': put(ht|br|tl,steel*scr,1.,rough=.30,metal=1.); put(ht,steel*.45,ed(ax-.0022,.0015)*(hy>.0)*.6,h=1.); put(ht,hx('#a8823c'),ed(np.hypot(((ah/(2*np.pi)*20)%1-.5)*.033,hy+.022)-.0040,.0015),rough=.35,metal=1.,h=1.8); t_=uv('tail2'); (put(tl,steel*.5,ed(-(t_[1]-.90),.03),h=1.) if t_ else 0)
    if k=='strad': put(ht|br,felt(c['hatc']),1.,rough=.95,metal=0); put(ht,hx('#c2a23f'),ed(np.abs(hy+.004)-.006,.002),rough=.5,h=1.)
    if k=='sennet': q=np.sin(np.hypot(x,hz)*900+hy*700); put(ht|br,hx(c['hatc'])*S1(1+.16*q+.12*mid),1.,rough=.92,metal=0); H[:]=H+(ht|br)*q*1.2; put(ht,hx('#121114'),ed(np.abs(hy+.004)-.015,.002),rough=.7,h=1.2); put(ht&fz,hx('#c2a23f'),ed(np.maximum(np.abs(hy+.004)-.005,np.abs(((x*90)%1)-.5)-.28),.05)*(ax<.045)*.8,rough=.5)
    if k=='cuach':
        st=fbm(xx*500,yy*60,3,s=95)-.5; put(mk('hat','knot'),hx('#120d0b')*S1(1+.9*st),1.,rough=.6,metal=0); H[:]=H+mk('hat','knot')*st*6; put(mk('band2'),hx('#a8281f'),1.,rough=.8,metal=0); hd=mk('head'); up=hd&(y>1.566)&~((z>.075)&(y<1.60)); put(up,hx('#24508a')*S1(1+.12*mid),(x>=0)*.86,rough=.7); put(up,hx('#c2952a')*S1(1+.12*mid),(x<0)*.86,rough=.7)
    if k=='stove': put(ht,felt('#141315'),1.,rough=.86,metal=0); put(ht,hx('#0b0a0b'),ed(np.abs(hy+.026)-.006,.002),rough=.4,h=1.); bg=np.minimum(np.abs(np.hypot(x,hy-.062)-.019)-.0042,np.maximum(np.abs(np.hypot(x-.020,hy-.078))-.009,-1)); put(ht&fz,hx('#c9c7bf') if c.get('silver') else gold,ed(bg,.002),rough=.35,metal=1.,h=2.2); r=np.hypot(x,hy-.132); put(ht&fz,hx('#0a0a0a'),ed(r-.019,.002),rough=.7,h=1.); put(mk('plume'),hx(c.get('plume','#3f6b34'))*S1(1+.3*fine),1.,rough=.95,metal=0); put(mk('visor'),hx('#0b0a0b'),1.,rough=.3)
    if k=='hardee': put(ht|br,felt(c['hatc']),1.,rough=.93,metal=0); put(ht,hx('#6b8aa8'),ed(np.abs(hy+.012)-.007,.002)*(1-.3*np.abs(np.sin(ah*40))),rough=.7,h=1.4); q=np.minimum(np.abs(np.hypot(x,hy-.040)-.020)-.0045,np.hypot(x/1.1,hy-.082)-.007); put(ht&fz,gold,ed(q,.002),rough=.35,metal=1.,h=2.2); put(br&(x>.09),gold,ed(np.hypot(z-HC[2],hy-.022)-.011,.002),rough=.4,metal=1.,h=1.5); st=fbm(xx*300,yy*60,3,s=93)-.5; put(mk('plume'),hx('#131214')*S1(1+.7*st),1.,rough=.9,metal=0); H[:]=H+mk('plume')*st*6
    if k=='fmitre':
        f=mk('front'); fu,fv=uv('front'); h=(hy+.034)/.215; m_=hx(c['plate_']); put(f|ht,m_*.92*scr,1.,rough=.34,metal=1.); rb=.5-np.abs((ah/(2*np.pi)*6)%1-.5); put(ht,m_*.5,ed(rb-.05,.03)+ed(np.abs(hy+.010)-.018,.002),h=1.4); r=np.hypot((fu-.5)*.26,(h-.42)*.215); put(f,m_*.5,ed(np.abs(r-.036)-.004,.002)+ed(np.abs(.5-np.abs(fu-.5)-.06)-.008,.006),h=1.6); dx,dy=np.abs(fu-.5)*.26,(h-.42)*.215; eg=np.min([np.hypot(dx/.55,dy)-.012,np.hypot(dx,dy-.019)-.005,np.maximum(np.abs(dy-.004-.35*np.minimum(dx,.020)+.9*np.clip(dx-.020,0,1))-(.011-.10*dx),dx-.032)],axis=0); put(f,m_*.42,ed(eg,.002),h=2.); put(f,m_*.6,ed(np.abs(((np.arctan2(fu-.5,(h-.40)))*7)%1-.5)-.10,.06)*(r>.05)*.35,h=.8); put(mk('pom'),m_,1.,rough=.35,metal=1.)
    if k=='raupe':
        put(mk('hat','visor','tail2'),hx(c.get('helmk','#17131a'))*S1(1+.3*mid),1.,rough=.34,metal=0); put(ht,gold,np.clip(ed(np.abs(hy+.032)-.005,.002)+ed(np.abs(ax-.045-.02*np.clip(hy,0,1))-.0035,.0015)*(hy>.0)*(hz<.09),0,1),rough=.36,metal=1.,h=1.6); st=fbm(xx*400,yy*60,3,s=93)-.5; put(mk('mane'),hx(c.get('raupc','#17110e'))*S1(1+.8*st),1.,rough=.9,metal=0); H[:]=H+mk('mane')*st*8; put(ht&fz,np.array([.62,.63,.65]) if c.get('turb') else gold,ed(np.hypot(x/.046,(hy-.045)/.034)-1,.08),rough=.33,metal=1.,h=2.); 
        if c.get('raupc')=='#c2952a': put(mk('mane'),hx('#14100e'),ed(np.abs(ax-.0)-.009,.004)*.9)
        put(mk('visor'),gold,ed(-((uv('visor') or (0,yy*0))[1]-.88),.03),rough=.35,metal=1.)
    if k=='pkuras': put(mk('hat','visor','tail2'),np.array([.66,.67,.69])*scr,1.,rough=.24,metal=1.); put(mk('crest'),gold,1.,rough=.3,metal=1.); dx,dy=ax,hy-.036; r=np.hypot(dx,dy); st=np.minimum(np.abs(np.arctan2(dx,dy)*4/np.pi%1-.5)*.05+r-.030,r-.016); put(ht&fz,gold,ed(st,.002),rough=.32,metal=1.,h=2.6); put(ht,gold,ed(np.abs(hy+.030)-.005,.002),rough=.35,metal=1.,h=1.4)
    if k=='bork': st=(fbm(xx*90,yy*90,3,s=5)-.5); m=ht|mk('fold'); put(m,hx(c['hatc'])*S1(1+.05*fine+.06*st),1.,rough=.98,metal=0); put(ht,hx('#c2a23f')*S1(1+.25*np.sin(ah*30)),ed(np.abs(hy+.008)-.024,.002),rough=.42,metal=.9,h=1.5); put(mk('crest'),hx('#c2a23f'),1.,rough=.35,metal=1.); put(mk('plume'),hx(c.get('plume','#d8d4c8')),1.,rough=.9)
    if c.get('kilt') and c['type']=='c18': put(mk('legL','legR')&(y>.90),cloth(c['coat']),1.,rough=.93)
    if k=='azhair' and c.get('band'): q=np.sin(ah*9+hy*160); put(mk('band2'),np.where(S1(q>0),hx('#d8cfae'),hx('#a8281f')),1.,rough=.85,metal=0)
    # 弩臂
    if c.get('prodw'): m=mk('prod'); put(m,(hx('#7a5a34') if c['prodw']=='wood' else hx('#5b4634'))*S1(1+.35*(fbm(xx*40,yy*700,3,s=51)-.5)),1.,rough=.6,metal=0); put(m,hx('#2a1a10'),ed(np.abs(((x*(17 if c['prodw']=='wood' else 26))%1)-.5)-.10,.04),rough=.8,h=1.5)
    if c['arm']=='ddao': b=mk('blade'); put(b,np.array([.56,.57,.59])*scr,1.,rough=.34,metal=1.); put(mk('grip'),hx('#8a2620')*S1(1+.28*np.sin(yy*1900)+.2*mid),1.,rough=.92,metal=0); put(mk('hilt'),np.array([.30,.30,.31])*scr,1.,rough=.5,metal=1.)
    if c['arm']=='zwei': b=mk('blade'); put(b,np.array([.64,.65,.67])*scr,1.,rough=.26,metal=1.); put(mk('grip'),hx('#3a2418')*S1(1+.3*np.sin(yy*2600)),1.,rough=.7,metal=0); put(mk('hilt'),np.array([.5,.5,.52]),1.,rough=.4,metal=1.)
    if c.get('flask'): put(mk('pouch'),hx('#6b4a2a')*S1(1+.3*mid),1.,rough=.5); put(mk('torso')&fr,hx('#3b2415'),ed(seg(x,y,(.10,1.40),(-.17,1.0))-.007,.0015),rough=.65,h=2.)
    if c.get('bplate'): f=ht&fz; q=np.maximum(np.abs(x)-.050*np.sqrt(np.clip(1-((hy-.02)/.075)**2,0,1)),-(hy+.03)); put(f,gold,ed(np.maximum(q,hy-.085),.003),rough=.34,metal=1.,h=3.)
    if c.get('navc'): # 水兵服大翻领与白色领巾绳
        T=mk('torso'); d=np.where(fr,np.abs(ax-.10*np.clip((y-1.24)/.18,0,1)-.012)-.0,np.maximum(ax-.135,1.27-y)); put(T&~fr,hx('#26406b'),ed(d,.002),h=1.); put(T&~fr,hx('#d8d4c8'),ed(np.abs(d+.012)-.0022,.001)); put(T&fr&(y>1.24),hx('#26406b'),ed(d-.018,.002),h=1.); put(T&fr&(y>1.24)&(ax<.10*np.clip((y-1.24)/.18,0,1)),hx('#cfcabd'),1.); put(T&fr,hx('#121114'),ed(np.maximum(ax-.016,np.abs(y-1.215)-.035),.002),h=1.5)
    if c.get('p71'): brit79_(g,c)
    # 盾
    m=mk('shield')
    if m.any() and c.get('shp') in('spir','tallv'):
        su,sv=uv('shield'); X,Y=(su-.5)*2.04,(sv-.5)*2.04; r=np.hypot(X,Y); a_=np.arctan2(X,Y); c1,c2=[hx(q) for q in c['shc']]
        if c['shp']=='spir': q=np.abs(((a_/(2*np.pi)+.16*r)*6)%1-.5); put(m,c2*S1(1+.12*mid),ed(q-.10-.03*r,.02)*(r>.20)*(r<.92),rough=.8,h=.5); put(m,hx('#3a2a1c'),ed(np.abs(r-.945)-.03,.01),rough=.6,h=1.2); put(m,hx('#c9b88a'),ed(np.hypot(((a_/(2*np.pi)*16)%1-.5)*.36,r-.945)-.016,.006),rough=.4,metal=.6,h=1.5)
        else: pl=np.abs(((X*2.4)%1)-.5); put(m,c1*S1(1+.14*(fbm(X*3,Y*.6+X*12,3,s=61)-.5)*2),1.,rough=.75,metal=0); put(m,c1*.45,ed(.5-pl-.02,.02)*.8,h=-1.); e=np.minimum(1-np.abs(X),1-np.abs(Y)); put(m,hx('#2a1f18'),ed(e-.10,.02),rough=.6,h=1.5); put(m,hx('#a8823c'),ed(np.minimum(np.hypot(((X*5)%1-.5)*.4,np.abs(Y)-.94),np.hypot(((Y*7)%1-.5)*.28,np.abs(X)-.94))-.02,.01),rough=.4,metal=.8,h=1.5); put(m,c2*S1(1+.1*mid),ed(np.abs(np.abs(Y)-.30)-.045,.012)+ed(np.abs(np.abs(X)+np.abs(Y)*1.2-.62)-.03,.012)*(np.abs(Y)<.30),rough=.7,h=.6)
        put(mk('boss'),c1 if c['shp']=='tallv' else np.array([.5,.5,.52])*scr,1.,rough=.5,metal=0 if c['shp']=='tallv' else 1.)
SETT=[(2,'#9c2c22'),(1,'#0f1012'),(8,'#1e2b50'),(8,'#0f1012'),(8,'#24503a'),(1,'#0f1012'),(2,'#7fa6bf')] # 考德的坎贝尔：红 黑 蓝 黑 绿 黑 浅蓝，两头对折
def sett_(t,hx):
    w=np.cumsum([a for a,_ in SETT]); f=np.abs(((t+1)%2)-1)*w[-1]; return np.array([hx(c) for _,c in SETT])[np.clip(np.searchsorted(w,f,side='right'),0,len(SETT)-1)]
def brit79_(g,c):
    """1871 式背负具（前直后叉）、干粮袋与水壶的细背带、领尖团色、袖口白绦、格呢长裤"""
    mk,put,ed,hx,ss,seg=g['mk'],g['put'],g['ed'],g['hx'],g['ss'],g['seg']; x,y,z,N,P,H=g['x'],g['y'],g['z'],g['N'],g['P'],g['H']; ax,fr,mid,fine=g['ax'],g['fr'],g['mid'],g['fine']; RJ,BI=g['RJ'],g['BI']; S1=lambda a:a[...,None]
    T=mk('torso'); wh=hx(c.get('brace','#dcd6c6'))*S1(1+.10*mid+.05*fine); bk=T&~fr; nk,nb=g['neckm'](T,x,y,z) # nk：衣身自带的那圈立领
    B_=T&~nk; a_=np.where(fr,seg(x,y,(-.095,1.41),(.165,.98)),seg(x,y,(-.080,1.42),(.165,.98))); put(B_,hx('#4a2f1c')*S1(1+.2*mid),ed(np.abs(a_-.0205)-.0055,.0015)*(y>1.03),rough=.6,h=1.6); put(B_,hx('#b9ae94' if not c.get('brace') else '#8f8260')*S1(1+.2*mid),ed(a_-.0125,.0015)*(y>1.03),rough=.9,h=1.8)
    f_=np.abs(ax-.100+.030*ss(1.34,1.02,y)); b_=np.minimum(seg(x,y,(.085,1.42),(-.105,1.02)),seg(x,y,(-.085,1.42),(.105,1.02))); d=np.where(fr,f_,b_); put(B_,wh,ed(d-.0135,.0015)*(y>1.02),rough=.72,h=2.6); put(B_,wh*.55,ed(np.abs(d-.0118)-.0008,.001)*(y>1.02)*.6); put(bk,hx('#b08a3a'),ed(np.hypot(x,y-1.235)-.007,.0015),rough=.35,metal=1.,h=2.)
    put(T&fr,hx('#b08a3a'),ed(np.abs(np.maximum(np.abs(ax-.071)-.012,np.abs(y-1.045)-.010))-.0025,.0012),rough=.35,metal=1.,h=2.)
    C=mk('collar')|nk; pa=hx(c.get('patch') or c['collar'])*S1(1+.08*mid); put(C&(z>.02)&(y>1.392),pa,ed(ax-.052,.002)*bool(c.get('patch')),rough=.9); put(nk,wh,ed(np.abs(nb-.005)-.0018,.0012)*(not c.get('brace')),h=.8); put(C&(z>.03),hx('#0d0d0f'),ed(ax-.0022,.0012),rough=.8)
    for s in 'LR': # 袖口：绕手臂轴线量角度，朝外那面是花结
        a=mk('arm'+s); el,wr=RJ[BI['farm'+s]],RJ[BI['hand'+s]]; L=np.linalg.norm(wr-el); u_=(wr-el)/L; q=P-el; lo=q@u_; o_=np.array([.75*(1 if s=='L' else -1),.55,-.35]); o_=o_-(o_@u_)*u_; o_/=np.linalg.norm(o_); r_=q-lo[...,None]*u_; lat=np.arctan2(r_@np.cross(u_,o_),r_@o_)*.044; al=np.abs(lat)
        if c.get('knot'): pt=.046*np.clip(1-al/.046,0,1); put(a,pa,ed(-(lo-(L-.062-pt)),.0015)*(al<.046),rough=.9); e=np.abs(lo-(L-.062-pt))*.72-.0026; e=np.minimum(e,np.abs(np.hypot(lat,lo-(L-.123))-.010)-.0024); e=np.minimum(e,np.abs(np.hypot(al-.017,lo-(L-.108))-.0075)-.0022); put(a,wh,ed(e,.0012),h=1.2)
        if c.get('gaunt'): put(a,wh,ed(np.abs(lo-(L-.112))-.0028,.0012)+ed(np.maximum(np.abs(lat-.030)-.0022,np.abs(lo-(L-.055))-.055),.0012),h=1.2); put(a,wh,ed(np.min([np.maximum(np.abs(lo-(L-v))-.0024,np.abs(lat-.008)-.020) for v in(.030,.056,.082)],0),.0012),h=1.); put(a,hx('#b08a3a'),ed(np.min([np.hypot(lat-.024,lo-(L-v)) for v in(.030,.056,.082)],0)-.0065,.0015),rough=.35,metal=1.,h=2.)
        q=RJ[BI['uarm'+s]]; sm=mk('torso','arm'+s)&~nk&(N[...,1]>.35)&(ax>.120)&(ax<.215); put(sm,wh if not c.get('brace') else hx(c['coat'])*.7,ed(np.abs(np.abs(z-q[2])-.021)-.002,.001),h=.6)
    if c.get('trews'):
        m=mk('legL','legR')&(y>.234)&(y<c['skirt'][0]+.05); u=np.arctan2(x-np.sign(x)*.098,z+.005)*.078/.045; v=y/.045; t=.5*sett_(u,hx)+.5*sett_(v,hx); put(m,t*S1(1+.10*mid+.10*fine),1.,rough=.93)
def suit3_(g,c):
    """剃发武士的黄色连身战衣：绗缝棉底上缀羽，手腕脚腕收口"""
    mk,put,ed,hx=g['mk'],g['put'],g['ed'],g['hx']; x,y,z,N,H=g['x'],g['y'],g['z'],g['N'],g['H']; S1=lambda a:a[...,None]; m=mk('torso','armL','armR','legL','legR'); q=g['fbm'](g['xx']*420,g['yy']*160,3,s=61)-.5
    put(m,hx(c['coat'])*S1(1+.45*q+.10*g['mid']),1.,rough=.92,metal=0); H[:]=H+m*q*5; d=np.minimum(np.abs(((x+y)*12)%1-.5),np.abs(((x-y)*12)%1-.5)); put(m,hx(c['coat'])*.6,ed(.5-np.maximum(np.abs(((x+y)*12)%1-.5),np.abs(((x-y)*12)%1-.5))-.03,.04)*.5,h=-1.5); put(m,hx('#a8281f'),np.clip(ed(np.abs(y-.115)-.012,.003)*mk('legL','legR')+ed(np.abs(y-1.0)-.012,.002)*mk('torso'),0,1),h=1.)
