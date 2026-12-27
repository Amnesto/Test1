// 1899 年的英军，克里米亚战争的英军与俄军。字段含义见 eras.js / eras2.js。
const cav=o=>({cls:'cav',atk:2,def:1.5,mor:88,...o}),lan=o=>cav({lance:1,set:'lan',...o}),gen=o=>({cls:'gen',atk:1.7,def:5,mor:100,label:'将领',...o});
const RIF=o=>({cls:'inf',range:190,reload:16.5,acc:.8,atk:1.05,def:1,mor:90,ranks:2,skirm:2,...o}),BRE=o=>RIF({reload:7.2,acc:.5,set:'rif',...o}),gun=o=>({cls:'art',gun:'np_gun',range:640,reload:16,acc:1,atk:.6,def:.8,mor:82,shell:1,...o}),mgun=o=>gun({gun:'gat_gun',shell:0,mg:1,range:380,reload:5.4,acc:1,...o});
const X=(A,n,f)=>{const r=[];for(let j=1;j<=n;j++)for(const a of A)r.push(f(a,j));return r},L=(A,s='')=>A.map(a=>a+s),N_=(A,n,t,q='队')=>X(A,n,(a,j)=>`${a} ${t}${j}${q}`),B_=(A,n,q='营')=>X(A,n,(a,j)=>`${a} ${j}${q}`);
// 俄军滑膛枪：打不远、装得慢，靠纵队压上去拼刺刀
const SMB=o=>({cls:'inf',range:115,reload:16.5,acc:.80,atk:1.08,def:.94,mor:84,ranks:4,...o});
export const KIND4={
 // ---- 克里米亚 1853–1856 ----
 bc_line:RIF({acc:1.06,reload:15.4,atk:1.22,def:1.10,mor:104,label:'线列步兵'}),
 bc_gd:RIF({w:.4,acc:1.08,reload:15.4,atk:1.48,def:1.22,mor:116,label:'近卫步兵'}),
 bc_high:RIF({w:.5,acc:1.02,reload:15.6,atk:1.40,def:1.16,mor:110,label:'高地步兵'}),
 bc_rif:RIF({skirm:1,noflag:1,w:.35,range:205,acc:1.10,atk:1.0,def:.96,mor:100,label:'步枪旅'}),
 bc_hvy:cav({atk:2.26,def:1.62,mor:102,label:'重骑兵旅'}),
 bc_lan:lan({spd:1.07,atk:2.10,def:1.42,mor:103,label:'枪骑兵'}),
 bc_hus:cav({spd:1.12,atk:1.86,def:1.34,mor:98,label:'骠骑兵'}),
 bc_art:gun({gun:'br_gun',range:620,reload:15.5,acc:.98,mor:90,label:'9磅野炮'}),
 bc_gen:gen(),
 rs_line:SMB({label:'线列步兵'}),
 rs_jag:SMB({skirm:2,w:.6,range:120,acc:.86,atk:1.12,def:.98,mor:94,label:'猎兵团'}),
 rs_sht:RIF({skirm:1,noflag:1,w:.3,range:200,reload:19,acc:1.12,atk:.96,def:.94,mor:95,label:'线膛枪射手'}),
 rs_gd:SMB({w:.3,acc:.90,reload:15.8,atk:1.46,def:1.18,mor:114,label:'近卫步兵'}),
 rs_hus:cav({spd:1.10,atk:1.88,def:1.36,mor:88,label:'骠骑兵'}),
 rs_cos:lan({spd:1.17,atk:1.70,def:1.16,mor:80,label:'顿河哥萨克'}),
 rs_art:gun({gun:'fr_gun',range:640,reload:16.8,acc:.93,mor:90,label:'12磅野炮'}),
 rs_gen:gen(),
 // ---- 1899 英军 ----
 bw_inf:BRE({range:265,reload:5.5,acc:.70,atk:1.14,def:1.12,mor:101,label:'卡其步兵'}),
 bw_high:BRE({w:.45,range:265,reload:5.5,acc:.72,atk:1.40,def:1.18,mor:111,label:'高地步兵'}),
 bw_gd:BRE({w:.35,range:265,reload:5.3,acc:.76,atk:1.42,def:1.24,mor:117,label:'近卫步兵'}),
 bw_rif:BRE({skirm:1,noflag:1,w:.4,range:275,reload:5.6,acc:.88,atk:1.02,def:1.08,mor:104,label:'步枪团'}),
 bw_lan:lan({spd:1.06,atk:2.14,def:1.52,mor:97,label:'枪骑兵'}),
 bw_drag:cav({spd:1.02,atk:2.12,def:1.58,mor:98,label:'龙骑兵'}),
 bw_art:gun({gun:'kr_gun',range:840,reload:12,acc:1.15,mor:92,label:'15磅野炮'}),
 bw_how:gun({model:'bw_art',spd:.85,w:.45,range:720,reload:28,acc:.9,mor:92,label:'5英寸榴弹炮'}),
 bw_mg:mgun({model:'bw_art',gun:'mx_gun',range:430,reload:4.5,acc:1.05,mor:90,label:'马克沁机枪'}),
 bw_gen:gen()};
// 人数、价格、一句话特点
export const BUY4={
 bc_line:[146,740,'米涅步枪配两列横队，打得比对面远'],bc_gd:[132,920,'熊皮帽近卫，顶着炮火照样往上走'],bc_high:[134,840,'“细红线”就是他们，枪准也敢拼'],bc_rif:[84,745,'墨绿军装，散开了打冷枪'],bc_hvy:[50,650,'逆着坡也敢往骑兵堆里冲'],bc_lan:[54,665,'迎着炮口冲锋的轻骑旅'],bc_hus:[58,590,'跑得快，抄后路、追溃兵'],bc_art:[24,830,'爆炸弹打远，霰弹守近'],
 rs_line:[156,745,'人多，滑膛枪打不远，靠纵队拼刺刀'],rs_jag:[146,740,'能散开打，也能上刺刀'],rs_sht:[76,615,'全军仅有的线膛枪，专打冷枪'],rs_gd:[144,960,'沙皇近卫，刺刀冲锋最硬'],rs_hus:[56,590,'冲锋凑合，追击好用'],rs_cos:[60,520,'便宜，骚扰、抄后路、追溃兵'],rs_art:[24,960,'俄军最拿得出手的兵种，炮重又准'],
 bw_inf:[132,980,'弹仓步枪，打得快又远，卡其布还不显眼'],bw_high:[128,1090,'裙子外罩卡其围布，拼刺刀最狠'],bw_gd:[128,1160,'近卫旅，枪快人稳'],bw_rif:[90,890,'散兵好手，远处一枪一个'],bw_lan:[54,680,'最后一代长枪冲锋'],bw_drag:[54,650,'马刀重骑，追击利落'],bw_art:[24,960,'榴霰弹凌空炸开，开阔地上谁也躲不掉'],bw_how:[24,1020,'高爆弹落地大炸，专砸房子和人堆'],bw_mg:[24,960,'自动机枪，扣住扳机就不停']};
export const NAT4={
 bc:{era:'in',name:'英军',short:'英国',css:'#a83027',css2:'#8e251e',rgb:[1,.42,.34],gen:['bc_gen','拉格伦勋爵','科林·坎贝尔爵士'],mix:[.66,.15,.19],kinds:['bc_line','bc_gd','bc_high','bc_rif','bc_hvy','bc_lan','bc_hus','bc_art'],names:{bc_line:['第7团 皇家燧发枪','第23团 皇家威尔士燧发枪','第33团 威灵顿公爵','第95团 德比郡','第55团 威斯特摩兰','第30团 剑桥郡','第19团 约克郡绿装','第88团 康诺特游骑兵','第77团 东米德尔塞克斯','第41团 威尔士','第49团 赫特福德郡','第47团 兰开夏','第4团 国王直属','第28团 北格洛斯特','第44团 东埃塞克斯','第20团 东德文','第63团 西萨福克','第68团 达勒姆轻步兵'],bc_gd:['掷弹兵近卫团 3营','冷溪近卫团 1营','苏格兰燧发枪近卫团 1营','掷弹兵近卫团 1营','冷溪近卫团 2营','苏格兰燧发枪近卫团 2营'],bc_high:X(['第93团 萨瑟兰高地人','第42团 黑卫士','第79团 卡梅伦高地人'],2,(a,j)=>`${a} ${j>1?'左':'右'}翼`),bc_rif:X(['步枪旅 1营','步枪旅 2营'],4,(a,j)=>`${a} ${j}连`),bc_hvy:['近卫第4龙骑兵团','近卫第5龙骑兵团','第1皇家龙骑兵团','第6因尼斯基林龙骑兵团'],bc_lan:N_(['第17枪骑兵团'],4,'','中队'),bc_hus:N_(['第11骠骑兵团','第8骠骑兵团'],3,'','中队'),bc_art:N_(['皇家炮兵第3营','皇家炮兵第8营','皇家炮兵第11营'],4,'炮','连')}},
 rs:{era:'in',name:'俄军',short:'俄国',css:'#2f5a44',css2:'#254a38',rgb:[.52,.94,.70],col:1,gen:['rs_gen','缅什科夫亲王','利普兰季将军'],mix:[.66,.12,.22],kinds:['rs_line','rs_jag','rs_sht','rs_gd','rs_hus','rs_cos','rs_art'],names:{rs_line:B_(['弗拉基米尔团','苏兹达尔团','明斯克团','莫斯科团','布列斯特团','别洛斯托克团','叶卡捷琳堡团','托博尔斯克团'],3),rs_jag:B_(['喀山猎兵团','博罗季诺猎兵团','塔鲁季诺猎兵团','敖德萨猎兵团'],3),rs_sht:N_(['第6步枪营','第4步枪营'],4,'','连'),rs_gd:B_(['普列奥布拉任斯基团','谢苗诺夫斯基团','伊兹梅洛沃团'],2),rs_hus:N_(['基辅骠骑兵团','英格曼兰骠骑兵团'],4,'','中队'),rs_cos:N_(['顿河第57团','顿河第53团','乌拉尔第1团'],3,'','百人队'),rs_art:N_(['第16炮兵旅','第17炮兵旅','第12炮兵旅'],4,'炮','连')}},
 bw:{era:'bx',name:'英军（1899）',short:'英国（1899）',css:'#8a7440',css2:'#6f5d33',rgb:[1,.88,.56],gen:['bw_gen','罗伯茨勋爵','雷德弗斯·布勒'],mix:[.66,.12,.22],kinds:['bw_inf','bw_gd','bw_high','bw_rif','bw_lan','bw_drag','bw_art','bw_how','bw_mg'],names:{bw_inf:['皇家都柏林燧发枪团 2营','德文郡团 1营','曼彻斯特团 1营','兰开夏燧发枪团 2营','诺森伯兰燧发枪团 1营','女王皇家西萨里团 2营','东萨里团 2营','康诺特游骑兵团 1营','皇家威尔士燧发枪团 1营','约克郡轻步兵团 2营','格洛斯特郡团 1营','皇家爱尔兰步枪团 2营','莱斯特郡团 1营','埃塞克斯团 1营','康沃尔公爵轻步兵团 2营','什罗普郡轻步兵团 2营'],bw_gd:['掷弹兵近卫团 3营','冷溪近卫团 1营','冷溪近卫团 2营','苏格兰近卫团 1营','掷弹兵近卫团 2营','苏格兰近卫团 2营'],bw_high:['黑卫士团 2营','锡福斯高地人团 2营','阿盖尔与萨瑟兰高地人团 1营','戈登高地人团 1营','戈登高地人团 2营','卡梅伦高地人团 1营'],bw_rif:X(['国王皇家步枪团 1营','国王皇家步枪团 2营','步枪旅 2营'],3,(a,j)=>`${a} ${'ABC'[j-1]}连`),bw_lan:L(['第5','第9','第12','第16','第17','第21'],'枪骑兵团'),bw_drag:['近卫第5龙骑兵团','近卫第6龙骑兵团 卡宾枪','第1皇家龙骑兵团','近卫第7龙骑兵团'],bw_art:L([7,14,18,62,66,75,21,42],'').map(n=>`皇家野战炮兵 第${n}连`),bw_how:L([37,61,65,43,86,87],'').map(n=>`皇家野战炮兵 第${n}榴弹炮连`),bw_mg:L(['近卫旅','高地旅','第2旅','第5旅','第6旅','第9旅'],' 马克沁组')}}};
export const FAME4={in:[{n:'阿尔马河',y:1854,nat:['bc','rs'],field:'west',g:['拉格伦勋爵','缅什科夫亲王'],rule:'hold',att:'me'},{n:'巴拉克拉瓦',y:1854,nat:['bc','rs'],field:'south',g:['拉格伦勋爵','利普兰季将军']},{n:'因克尔曼',y:1854,nat:['bc','rs'],field:'farm',g:['拉格伦勋爵','丹嫩贝格将军'],rule:'hold',att:'foe'}]};
export function rename(NAT){Object.assign(NAT.bx,{name:'英军（1879）',short:'英国（1879）'})}
