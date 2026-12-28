// 火炮总表：每种炮用哪个模型、打什么弹、炸多大。data.js 合并完兵种后套上来。
// am 弹种配比：ball 实心弹 · shell 爆炸弹（落地炸） · shr 榴霰弹（空中炸开，弹丸向前洒） · he 立德炸药高爆弹
// R 爆炸半径 · kp 中心杀伤 · nb 榴霰弹里的弹丸数 · fe 空炸远近误差（米） · tf 时间引信失灵的比例 · dud 哑弹 · can 改打霰弹的距离（0 不配霰弹）
// pen_ 实心弹能穿透的余力 · sm 小炮：烟小、散子少
// near 最近射程 · lob 曲射，能越过自己人头顶 · bl 后装，不用炮刷 · ns 无烟火药 · rc 后坐幅度
export const SHOT={ball:'实心弹',shell:'爆炸弹',shr:'榴霰弹',he:'高爆弹',can:'霰弹'};
const old=(gun,o)=>({gun,am:{ball:1},...o}),S='实心弹，不会爆炸，落地弹跳着穿过队列；敌人靠近后改打霰弹';
export const ARM={
 fq_art:old('md_gun'),ot_art:old('ot_gun'),mg_art:old('cn_gun',{label:'碗口铳'}),
 es_art:old('rn_gun'),fv_art:old('rn_gun'),hr_art:old('rn_gun'),sp_art:old('rn_gun'),fb_art:old('rn_gun'),sw_art:old('sw_gun'),
 px_art:old('pr_gun'),au_art:old('au_gun'),fk_art:old('fk_gun'),ge_art:old('gb_gun'),
 fr_art:old('fr_gun'),fr_art6:old('fr_gun'),pr_art:old('pr_gun'),pr_art6:old('pr_gun'),
 br_art:{am:{ball:.8,shr:.2},nb:44,fe:15,tf:.12,shot:'实心弹为主，夹带少量榴霰弹：在敌人头上炸开，当时只有英军有'},
 br_art6:{am:{ball:.8,shr:.2},nb:32,fe:15,tf:.12,shot:'实心弹为主，夹带少量榴霰弹：在敌人头上炸开，当时只有英军有'},
 bc_art:{am:{ball:.6,shr:.4},nb:44,fe:14,tf:.1,shot:'实心弹和空中炸开的榴霰弹，近处打霰弹'},
 rs_art:{am:{ball:.62,shell:.38},R:5.4,kp:.36,tf:.15,shot:'加农炮打实心弹，混编的短管“独角兽”炮打爆炸弹'},
 us_art:{am:{ball:.4,shr:.4,shell:.2},R:5.2,kp:.36,nb:78,fe:13,tf:.12,shot:'实心弹、榴霰弹、爆炸弹都带，近处打霰弹'},
 cs_art:{am:{ball:.45,shr:.35,shell:.2},R:5.2,kp:.36,nb:78,fe:15,tf:.25,shot:'弹种和北军一样，引信差些，哑弹、早炸更多'},
 pk_art:{am:{shell:1},R:6,kp:.33,dud:.07,can:140,bl:1,shot:'爆炸弹，碰炸引信，落地就炸，很少失灵'},
 fi_art:{gun:'lh_gun',am:{shell:.85,shr:.15},R:5.7,kp:.37,nb:85,fe:15,tf:.27,can:150,shot:'爆炸弹，时间引信只能定几个距离，常常早炸或不炸'},
 fi_mit:{gun:'mi_gun',bl:1,shot:'25 根枪管一次装好，一摇打完'},
 ah_art:{gun:'ah_gun',am:{shell:.65,shr:.35},R:5.6,kp:.35,nb:80,fe:12,tf:.1,can:150,shot:'爆炸弹落地炸，榴霰弹空中炸'},
 bx_art:{gun:'r9_gun',am:{shr:.6,shell:.4},R:5.6,kp:.36,nb:63,fe:11,dud:.06,can:150,label:'9磅前装炮',shot:'前装线膛炮：榴霰弹空中炸，爆炸弹落地炸'},
 qg_art:{am:{shell:1},R:6,kp:.36,dud:.3,can:140,bl:1,shot:'爆炸弹落地炸，炮是好炮，弹药质量差，哑弹多'},
 jp_art:{gun:'jp_gun',am:{shr:.55,shell:.45},R:5.4,kp:.35,nb:95,fe:11,dud:.08,can:140,bl:1,label:'七厘野炮',shot:'榴霰弹空中炸，爆炸弹落地炸'},
 bw_art:{gun:'p15_gun',am:{shr:1},nb:200,fe:8,can:120,bl:1,ns:1,rc:.55,shot:'榴霰弹：在敌人前上方炸开，约 200 颗弹丸往前洒；没有高爆弹，打不动房子里的人'},
 bw_how:{gun:'h5_gun',am:{he:1},R:10.5,kp:.38,dud:.13,can:0,near:80,lob:1,bl:1,ns:1,rc:.6,shot:'立德炸药高爆弹，落地大爆炸，专打房屋和密集队伍；能从自己人头顶打过去，八十米内打不了'},
 pt_art:old('rn_gun'),te_art:old('rn_gun'),ec_art:old('rn_gun'),nd_art:old('rn_gun'),
 mi_art:{gun:'fl_gun',am:{ball:1},pen_:3,sm:1,bl:1,can:130,rc:.3,shot:'一斤上下的小铅弹，后头换子铳接着放；近处改装散子'},
 mi_big:old('dj_gun',{shot:'七斤的大铅弹，落地弹跳着穿过队列；近处改打霰弹'}),
 ep_art:old('ep_gun'),ep_art4:old('ep_gun'),ao_art:old('au_gun'),ao_art6:old('au_gun'),ru_art:old('ru_gun'),am_art:old('gb_gun'),am_art6:old('gb_gun'),am_big:old('ru_gun'),
 ru_ein:{gun:'re_gun',am:{ball:.35,shell:.65},R:5.0,kp:.34,tf:.16,shot:'锥形药室的短管炮：爆炸弹为主，也打实心弹，近处打霰弹'},
 qb_art:old('qo_gun'),bk_art:old('bk_gun',{shot:'实心弹，不会爆炸，落地弹跳着穿过队列；照荷兰书铸的滑膛炮，比洋人的线膛炮差一大截'}),
 qb_tq:{gun:'tq_gun',am:{ball:1},pen_:3,sm:1,can:120,rc:.25,shot:'一两多重的大铅丸，一枪能穿两三个人；近处改装一把散子'},
 fz_art:{gun:'c75_gun',am:{shr:.55,he:.45},R:6.4,kp:.36,nb:260,fe:8,dud:.04,can:120,bl:1,ns:1,rc:.12,shot:'榴霰弹空中炸，高爆弹落地炸；炮身自己缩回来，不用重新瞄，打得飞快'},
 fz_how:{gun:'c120_gun',am:{he:1},R:10.5,kp:.38,dud:.10,can:0,near:80,lob:1,bl:1,ns:1,rc:.4,shot:'苦味酸高爆弹，落地大爆炸，专打房屋和密集队伍；能从自己人头顶打过去，八十米内打不了'},
 gz_art:{gun:'k77_gun',am:{shr:.72,he:.28},R:5.6,kp:.35,nb:220,fe:8,dud:.06,can:120,bl:1,ns:1,rc:.55,shot:'榴霰弹空中炸，约 300 颗弹丸往前洒；也带一些高爆弹'},
 gz_how:{gun:'f105_gun',am:{he:1},R:9.6,kp:.38,dud:.08,can:0,near:80,lob:1,bl:1,ns:1,rc:.6,shot:'高爆弹，落地大爆炸，能从自己人头顶打过去，八十米内打不了'},
 uz_art:{gun:'m32_gun',am:{shr:.6,shell:.4},R:5.6,kp:.35,nb:160,fe:10,tf:.08,dud:.08,can:140,bl:1,rc:.7,shot:'榴霰弹空中炸，爆炸弹落地炸；用的还是黑火药，一开炮就暴露'},
 bx_gat:{bl:1},qg_gat:{bl:1},uz_gat:{bl:1,ns:1},bw_mg:{bl:1,ns:1}};
export const GUNS=new Set(['br_gun','kr_gun','np_gun','gat_gun','mx_gun',...Object.values(ARM).map(a=>a.gun).filter(Boolean)]);
export function arm(KIND){for(const k in ARM)if(KIND[k]){const a=ARM[k],o=KIND[k];Object.assign(o,a);if(!o.mg&&!o.am)o.am={ball:1};if(!o.shot&&!o.mg)o.shot=S;delete o.shell}
 for(const k in KIND)if(/^(bw|fz|gz|uz)_/.test(k)&&!/^uz_(vol|art)$/.test(k)&&KIND[k].cls!=='gen')KIND[k].ns=1}
