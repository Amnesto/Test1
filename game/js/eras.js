// 1492 到 1763 的三段：大航海、三十年战争、七年战争。兵种数值、价格、国家与部队番号。
// 特有字段：pike 长枪阵 · nosq 没有刺刀，结不成方阵 · fd 前几排能开火 · proj 射的是箭 · shd 盾牌 · lance 骑枪冲锋 · parr/pbul 甲对箭、枪弹的折扣 · walk 将领步行
const inf=(o)=>({cls:'inf',range:120,reload:15,acc:1,atk:1,def:1,mor:88,ranks:3,...o}),gun=(o)=>({cls:'art',gun:'fr_gun',range:560,reload:18,acc:.9,atk:.6,def:.8,mor:78,...o}),cav=(o)=>({cls:'cav',atk:2,def:1.5,mor:86,...o}),gen=(o)=>({cls:'gen',atk:1.6,def:5,mor:100,label:'将领',...o});
const PIKE={range:0,ranks:6,pike:1,parr:.6,set:'pik'},SHOT={nosq:1,parr:.8,ranks:4},SWD={range:0,nosq:1,shd:1,set:'swd',ranks:4};
export const KIND2={
 // ---- 大航海 1492–1559 ----
 es_pike:inf({...PIKE,atk:1.12,def:1.12,mor:94,label:'长枪兵'}),
 es_sword:inf({...SWD,steel:1,w:.6,atk:1.52,def:1.30,mor:94,parr:.42,label:'剑盾兵'}),
 es_arq:inf({...SHOT,range:100,reload:19,acc:1.32,atk:.78,def:.86,mor:84,label:'火绳枪手'}),
 es_lance:cav({lance:1,atk:2.1,def:2.05,mor:95,parr:.3,pbul:.8,set:'lan',label:'重甲枪骑兵'}),
 es_gin:cav({lance:1,spd:1.15,atk:1.72,def:1.3,mor:86,parr:.6,set:'lan',label:'轻装枪骑兵'}),
 es_art:gun({range:520,reload:23,acc:0.54,label:'野战炮'}),
 es_gen:gen(),
 fv_pike:inf({...PIKE,atk:1.22,def:1.06,mor:98,label:'瑞士长枪兵'}),
 fv_xbow:inf({...SHOT,w:.7,range:105,reload:15.5,acc:1.12,proj:'bolt',set:'inf',bolt:1,atk:.80,def:.92,mor:80,label:'弩手'}),
 fv_arq:inf({...SHOT,range:100,reload:19.5,acc:1.26,atk:.76,def:.84,mor:80,label:'火绳枪手'}),
 fv_gend:cav({lance:1,atk:2.35,def:2.2,mor:100,parr:.25,pbul:.76,set:'lan',label:'敕令骑士'}),
 fv_arch:cav({lance:1,spd:1.08,atk:1.88,def:1.6,mor:88,parr:.45,set:'lan',label:'随从枪骑兵'}),
 fv_art:gun({range:560,reload:21,acc:0.62,label:'野战炮'}),
 fv_gen:gen(),
 az_war:inf({...SWD,w:1.5,ranks:5,atk:.97,def:.82,mor:81,parr:.72,label:'盾棒战士'}),
 az_eag:inf({...SWD,w:.55,ranks:4,atk:1.34,def:1.04,mor:105,parr:.6,label:'雄鹰武士'}),
 az_jag:inf({...SWD,w:.55,ranks:4,atk:1.48,def:.95,mor:104,parr:.6,label:'美洲虎武士'}),
 az_bow:inf({w:.9,nosq:1,skirm:1,range:125,reload:7.2,acc:.62,proj:'arrow',set:'bow',ranks:4,atk:.72,def:.74,mor:76,label:'弓箭手'}),
 az_gen:gen({walk:1,set:'swd',atk:1.7,def:4,label:'统帅'}),
 // ---- 三十年战争 1618–1648 ----
 sw_musk:inf({...SHOT,ranks:3,fd:3,range:112,reload:20,acc:1.02,atk:.92,def:.92,mor:90,label:'火枪手'}),
 sw_pike:inf({...PIKE,w:.7,ranks:5,atk:1.12,def:1.10,mor:94,label:'长枪兵'}),
 sw_cav:cav({atk:2.18,def:1.62,mor:92,label:'甲骑兵'}),
 sw_hakk:cav({spd:1.12,atk:2.0,def:1.34,mor:90,label:'芬兰轻骑'}),
 sw_art:gun({spd:1.7,range:460,reload:13,acc:0.66,mor:82,label:'团属轻炮'}),
 sw_gen:gen(),
 hr_musk:inf({...SHOT,range:115,reload:19.5,acc:1.16,atk:.86,def:.92,mor:84,label:'火枪手'}),
 hr_pike:inf({...PIKE,ranks:7,atk:1.10,def:1.14,mor:92,label:'长枪兵'}),
 hr_cuir:cav({spd:.94,atk:2.1,def:2.3,mor:94,pbul:.78,label:'黑甲骑兵'}),
 hr_croa:cav({spd:1.18,atk:1.72,def:1.22,mor:82,label:'克罗地亚轻骑'}),
 hr_art:gun({spd:.85,range:620,reload:23,acc:0.76,label:'重炮'}),
 hr_gen:gen(),
 sp_musk:inf({...SHOT,range:120,reload:18.5,acc:1.27,atk:.94,def:.96,mor:96,label:'老兵火枪手'}),
 sp_pike:inf({...PIKE,ranks:7,atk:1.24,def:1.22,mor:106,label:'老兵长枪兵'}),
 sp_cav:cav({atk:2.05,def:1.64,mor:88,label:'甲骑兵'}),
 sp_art:gun({range:580,reload:21,acc:0.7,label:'野战炮'}),
 sp_gen:gen(),
 fb_musk:inf({...SHOT,range:112,reload:18.5,acc:1.13,atk:.90,def:.92,mor:86,label:'火枪手'}),
 fb_pike:inf({...PIKE,atk:1.10,def:1.08,mor:90,label:'长枪兵'}),
 fb_cav:cav({spd:1.04,atk:2.22,def:1.58,mor:94,label:'甲骑兵'}),
 fb_art:gun({range:560,reload:19,acc:0.7,label:'野战炮'}),
 fb_gen:gen(),
 // ---- 七年战争 1740–1763 ----
 px_line:inf({reload:12.4,acc:.96,atk:1.04,def:1.02,mor:94,label:'线列步兵'}),
 px_gren:inf({reload:12.2,acc:1.05,atk:1.34,def:1.22,mor:108,label:'掷弹兵'}),
 px_cuir:cav({atk:2.3,def:1.9,mor:98,label:'胸甲骑兵'}),
 px_drag:cav({atk:2.12,def:1.56,mor:92,label:'龙骑兵'}),
 px_hus:cav({spd:1.14,atk:1.84,def:1.36,mor:88,label:'骠骑兵'}),
 px_art:gun({range:620,reload:18,acc:.95,label:'12磅炮连'}),
 px_gen:gen(),
 au_line:inf({reload:14.6,acc:1.0,atk:1.04,def:1.03,mor:89,label:'线列步兵'}),
 au_gren:inf({reload:14,acc:1.08,atk:1.36,def:1.24,mor:106,label:'掷弹兵'}),
 au_cro:inf({skirm:1,range:128,reload:15.5,acc:1.14,ranks:3,atk:1.0,def:.92,mor:82,label:'边防兵'}),
 au_cuir:cav({atk:2.15,def:1.85,mor:93,label:'胸甲骑兵'}),
 au_hus:cav({spd:1.15,atk:1.76,def:1.32,mor:86,label:'骠骑兵'}),
 au_art:gun({range:660,reload:17.2,acc:1.06,mor:84,label:'12磅炮连'}),
 au_gen:gen(),
 fk_line:inf({reload:15.2,acc:.95,atk:1.10,def:1.0,mor:86,label:'线列步兵'}),
 fk_guard:inf({reload:14.2,acc:1.05,atk:1.22,def:1.14,mor:98,label:'法兰西近卫'}),
 fk_gren:inf({reload:14.2,acc:1.05,atk:1.42,def:1.24,mor:106,label:'掷弹兵'}),
 fk_cav:cav({atk:2.12,def:1.62,mor:90,label:'骑兵'}),
 fk_hus:cav({spd:1.14,atk:1.76,def:1.32,mor:85,label:'骠骑兵'}),
 fk_art:gun({range:620,reload:17.5,acc:.98,mor:80,label:'12磅炮连'}),
 fk_gen:gen(),
 ge_line:inf({reload:13.4,acc:1.08,atk:1.0,def:1.03,mor:93,label:'线列步兵'}),
 ge_gren:inf({reload:13,acc:1.14,atk:1.30,def:1.22,mor:108,label:'掷弹兵'}),
 ge_cav:cav({atk:2.3,def:1.55,mor:92,label:'龙骑兵'}),
 ge_ldr:cav({spd:1.13,atk:1.85,def:1.32,mor:86,label:'轻龙骑兵'}),
 ge_art:gun({gun:'br_gun',range:600,reload:17.5,acc:.98,mor:80,label:'12磅炮连'}),
 ge_gen:gen()};
// 人数、价格、一句话特点
export const BUY2={
 es_pike:[132,700,'长枪如林，骑兵冲不动'],es_sword:[108,720,'钻进枪阵里砍，近身最强'],es_arq:[110,560,'火力凶，近身就垮'],es_lance:[46,720,'骑枪冲锋，浑身铁甲'],es_gin:[56,540,'跑得快，抄后路'],es_art:[24,620,'装得慢，打密集枪阵'],
 fv_pike:[144,790,'推枪最狠，正面几乎无敌'],fv_xbow:[110,500,'无声无烟，装得比火枪快'],fv_arq:[110,540,'火力凶，近身就垮'],fv_gend:[44,820,'最重的骑枪冲锋'],fv_arch:[52,600,'轻甲骑枪，灵活些'],fv_art:[24,700,'这时代最好的炮兵'],
 az_war:[190,560,'便宜人多，一拥而上'],az_eag:[124,740,'精锐，扛得住也打得动'],az_jag:[118,740,'精锐，黑曜石刃最利'],az_bow:[130,520,'射得快，对铁甲不灵'],
 sw_musk:[120,640,'三排齐放，一轮打垮'],sw_pike:[100,560,'护住火枪手，挡骑兵'],sw_cav:[54,640,'拔剑直冲，不停下放枪'],sw_hakk:[60,560,'轻快凶猛，抄后路'],sw_art:[24,640,'推得快、装得快，跟着步兵走'],
 hr_musk:[126,640,'火力稳，近身吃亏'],hr_pike:[132,690,'厚实枪阵，骑兵冲不动'],hr_cuir:[48,690,'全身黑甲，最耐打'],hr_croa:[62,520,'跑得最快，抄后路、追溃兵'],hr_art:[24,740,'打得远，挪得慢'],
 sp_musk:[118,630,'老兵，枪准心稳'],sp_pike:[132,725,'百年老方阵，极难打垮'],sp_cav:[54,590,'中规中矩的重骑'],sp_art:[24,710,'稳当的野战炮'],
 fb_musk:[124,630,'装得快，敢往前压'],fb_pike:[122,650,'护住火枪手，挡骑兵'],fb_cav:[56,660,'冲得猛，正面突破'],fb_art:[24,700,'稳当的野战炮'],
 px_line:[150,790,'装填最快，火力压人'],px_gren:[132,900,'尖帽精锐，专啃硬仗'],px_cuir:[54,700,'墙一样冲过去'],px_drag:[56,620,'冲击力强'],px_hus:[62,570,'跑得快，抄后路、追溃兵'],px_art:[24,780,'打方阵和纵队'],
 au_line:[156,750,'人多，站得住'],au_gren:[130,880,'熊皮帽精锐'],au_cro:[130,600,'能散开打，也能列队'],au_cuir:[52,650,'胸甲护身，正面硬冲'],au_hus:[62,550,'老牌轻骑，来去如风'],au_art:[24,860,'欧洲最好的炮兵'],
 fk_line:[158,740,'敢拼刺刀，火力一般'],fk_guard:[142,810,'近卫，站得稳'],fk_gren:[130,890,'白刃最强的精锐'],fk_cav:[54,620,'重骑，冲击力强'],fk_hus:[62,550,'跑得快，抄后路、追溃兵'],fk_art:[24,800,'打方阵和纵队'],
 ge_line:[142,750,'枪准，近距离齐射狠'],ge_gren:[128,890,'尖帽精锐，枪准心稳'],ge_cav:[54,650,'冲击最猛，护身差'],ge_ldr:[60,560,'跑得快，抄后路、追溃兵'],ge_art:[24,790,'稳当的主力火炮']};
const X=(A,n,f)=>{const r=[];for(let j=1;j<=n;j++)for(const a of A)r.push(f(a,j));return r},L=(A,s='')=>A.map(a=>a+s);
const TER=['那不勒斯','伦巴第','西西里','马拉加'],CAP=['阿尔瓦拉多','奥利德','桑多瓦尔','奥尔达斯','帕雷德斯','瓦尔加斯','莱瓦','皮萨罗'],GAS=['加斯科涅','皮卡第','多菲内','朗格多克'],CAN=['伯尔尼','苏黎世','卢塞恩','乌里','施维茨','翁特瓦尔登','楚格','格拉鲁斯','巴塞尔','弗里堡','索洛图恩','沙夫豪森'],ALT=['特诺奇蒂特兰','特斯科科','特拉科潘','特拉特洛尔科','霍奇米尔科','科约阿坎','查尔科','伊斯塔帕拉帕'];
const SWR=['黄团','蓝团','绿团','红团','白团','乌普兰团','斯莫兰团','达拉纳团'],HRR=['布罗伊纳团','老蒂利团','萨韦利团','格拉纳团','科洛雷多团','巴尔德龙团','盖斯团','瓦尔施泰因团'],SPT=['阿尔武凯克','韦兰迪亚','伊迪亚克斯','加尔西耶斯','卡斯特尔维','托拉尔托'],FBR=['皮卡第团','皮埃蒙特团','香槟团','纳瓦尔团','朗比尔团','海军团','佩尔桑团','法兰西近卫'];
const FKR=['皮卡第团','香槟团','纳瓦尔团','皮埃蒙特团','奥弗涅团','普瓦图团','图赖讷团','利翁团','国王团','诺曼底团'];
export const NAT2={
 es:{era:'dis',name:'西班牙军',short:'西班牙',css:'#9c4a1c',css2:'#7d3a14',rgb:[1,.62,.34],gen:['es_gen','佩斯卡拉侯爵','莱瓦统领'],vs:{az:'埃尔南·科尔特斯'},kinds:['es_pike','es_sword','es_arq','es_lance','es_gin','es_art'],names:{es_pike:X(TER,4,(a,j)=>`${a} 长枪${j}队`),es_sword:X(CAP,2,(a,j)=>`${a} 剑盾${j}队`),es_arq:X(TER,4,(a,j)=>`${a} 火绳${j}队`),es_lance:L(['阿尔瓦','佩斯卡拉','拉努瓦','瓦斯托','阿拉尔孔','巴斯托'],' 枪骑连'),es_gin:X(['格拉纳达','安达卢西亚','科尔多瓦'],4,(a,j)=>`${a} 轻骑${j}连`),es_art:X(['梅迪纳','布尔戈斯'],4,(a,j)=>`${a} 炮${j}组`)}},
 fv:{era:'dis',name:'法兰西王军',short:'法兰西',css:'#2f4f9c',css2:'#263f80',rgb:[.45,.62,1],gen:['fv_gen','弗朗索瓦一世','拉特雷穆瓦耶'],col:1,kinds:['fv_pike','fv_arq','fv_xbow','fv_gend','fv_arch','fv_art'],names:{fv_pike:L([...CAN,...L(CAN.slice(0,4),'第二')],' 州长枪队').map(s=>s.replace('第二 州长枪队',' 州长枪2队')),fv_arq:X(GAS,4,(a,j)=>`${a} 火绳${j}队`),fv_xbow:X(GAS,4,(a,j)=>`${a} 弩${j}队`),fv_gend:L(['巴亚尔','拉帕利斯','博尼韦','蒙莫朗西','洛特雷克','奥比尼','阿朗松','圣波尔'],' 骑士连'),fv_arch:L(['巴亚尔','拉帕利斯','博尼韦','蒙莫朗西','洛特雷克','奥比尼','阿朗松','圣波尔'],' 随从骑'),fv_art:X(['加利奥','巴黎'],4,(a,j)=>`${a} 炮${j}组`)}},
 az:{era:'dis',name:'阿兹特克军',short:'阿兹特克',css:'#1f6b4c',css2:'#17543b',rgb:[.4,.95,.66],gen:['az_gen','奎特拉瓦克','夸乌特莫克'],melee:1,kinds:['az_war','az_eag','az_jag','az_bow'],names:{az_war:X(ALT,2,(a,j)=>`${a} 战士${j}团`),az_eag:X(['特诺奇蒂特兰','特斯科科'],5,(a,j)=>`${a} 雄鹰${j}团`),az_jag:X(['特诺奇蒂特兰','特拉科潘'],5,(a,j)=>`${a} 虎${j}团`),az_bow:X(['奥托米','特斯科科','霍奇米尔科'],5,(a,j)=>`${a} 弓${j}团`)}},
 sw:{era:'tyw',name:'瑞典军',short:'瑞典',css:'#24589a',css2:'#1c477e',rgb:[.42,.68,1],gen:['sw_gen','古斯塔夫二世·阿道夫','托尔斯滕松'],kinds:['sw_musk','sw_pike','sw_cav','sw_hakk','sw_art'],names:{sw_musk:X(SWR,2,(a,j)=>`${a} 火枪${j}营`),sw_pike:X(SWR,2,(a,j)=>`${a} 长枪${j}营`),sw_cav:L(['斯莫兰','东约特兰','西约特兰','乌普兰','南曼兰','利沃尼亚','库尔兰','韦斯特曼兰'],' 骑兵团'),sw_hakk:X(['斯塔尔汉斯克','卡累利阿','新地'],3,(a,j)=>`${a} 芬兰骑${j}队`),sw_art:X(['黄团','蓝团','绿团','红团'],2,(a,j)=>`${a} 轻炮${j}组`)}},
 hr:{era:'tyw',name:'帝国军',short:'帝国',css:'#6e5118',css2:'#574012',rgb:[1,.82,.40],gen:['hr_gen','蒂利伯爵','瓦伦斯坦'],kinds:['hr_musk','hr_pike','hr_cuir','hr_croa','hr_art'],names:{hr_musk:X(HRR,2,(a,j)=>`${a} 火枪${j}营`),hr_pike:X(HRR,2,(a,j)=>`${a} 长枪${j}营`),hr_cuir:L(['帕彭海姆','皮科洛米尼','格茨','布隆哈特','贝恩施泰因','哈茨费尔特','兰戈尼','斯特罗齐'],' 黑甲骑'),hr_croa:X(['伊索拉尼','福尔加奇','科尔皮斯'],4,(a,j)=>`${a} 轻骑${j}队`),hr_art:X(['维也纳','布拉格','因戈尔施塔特'],3,(a,j)=>`${a} 重炮${j}组`)}},
 sp:{era:'tyw',name:'西班牙军',short:'西班牙',css:'#93302a',css2:'#782521',rgb:[1,.45,.38],gen:['sp_gen','枢机亲王费尔南多','梅洛侯爵'],kinds:['sp_musk','sp_pike','sp_cav','sp_art'],names:{sp_musk:X(SPT,3,(a,j)=>`${a} 火枪${j}队`),sp_pike:X(SPT,3,(a,j)=>`${a} 长枪${j}队`),sp_cav:L(['阿尔武凯克','维拉尔','巴兰松','布克瓦','拉姆博伊','贝克','弗洛伦维尔','托雷斯'],' 骑兵队'),sp_art:X(['布鲁塞尔','梅赫伦'],4,(a,j)=>`${a} 炮${j}组`)}},
 fb:{era:'tyw',name:'法军',short:'法国',css:'#2c6e7e',css2:'#225866',rgb:[.45,.88,1],gen:['fb_gen','昂吉安公爵','蒂雷纳子爵'],kinds:['fb_musk','fb_pike','fb_cav','fb_art'],names:{fb_musk:X(FBR,2,(a,j)=>`${a} 火枪${j}营`),fb_pike:X(FBR,2,(a,j)=>`${a} 长枪${j}营`),fb_cav:L(['皇家','加西翁','舍尔克','阿夸维瓦','马尔加尼','希罗','隆卡普','勒农库尔'],' 骑兵团'),fb_art:X(['巴黎','亚眠'],4,(a,j)=>`${a} 炮${j}组`)}},
 px:{era:'syw',name:'普军',short:'普鲁士',css:'#2c4474',css2:'#22365e',rgb:[.52,.68,1],gen:['px_gen','腓特烈二世','莫里茨亲王'],kinds:['px_line','px_gren','px_cuir','px_drag','px_hus','px_art'],names:{px_line:['第26团 迈耶林克','第13团 伊岑普利茨','第5团 不伦瑞克','第18团 普鲁士亲王','第19团 卡尔侯爵','第1团 温特费尔特','第23团 福卡德','第8团 格斯勒','第10团 克诺布劳赫','第20团 博恩施泰特','第36团 明乔','第3团 卡尔施泰因','第15近卫团 1营','第15近卫团 2营','第27团 阿瑟堡','第34团 斐迪南亲王'],px_gren:L(['克莱斯特','韦德尔','曼施泰因','拉明','厄斯特赖希','乌恩鲁','格赖芬贝格','迪林斯霍芬'],'掷弹兵营'),px_cuir:['第8塞德利茨胸甲骑','第10宪兵团','第13近卫骑','第5弗里德里希','第2普鲁士亲王','第11骑枪团','第12基奥','第3近卫胸甲'],px_drag:['第5拜罗伊特龙骑','第12符腾堡龙骑','第1诺曼龙骑','第4切特里茨龙骑','第2克罗科龙骑','第11施特肖龙骑'],px_hus:['第2齐滕骠骑','第5黑骠骑','第1绿骠骑','第4普特卡默骠骑','第6维尔纳骠骑','第8马拉霍夫斯基'],px_art:X(['迪斯考','莫勒'],4,(a,j)=>`${a} 重炮${j}连`)}},
 au:{era:'syw',name:'奥军',short:'奥地利',css:'#8a6714',css2:'#6e520f',rgb:[1,.84,.42],gen:['au_gen','道恩元帅','洛林的卡尔'],kinds:['au_line','au_gren','au_cro','au_cuir','au_hus','au_art'],names:{au_line:['第3团 洛林','第17团 科洛弗拉特','第20团 科洛雷多','第42团 盖斯鲁克','第1团 皇帝','第47团 哈拉赫','第59团 道恩','第33团 埃斯特哈齐','第11团 瓦利斯','第12团 博塔','第15团 帕拉维奇尼','第21团 阿伦贝格','第28团 舍费尔','第36团 布劳恩','第41团 拜罗伊特','第49团 安格恩'],au_gren:L(['索罗','劳东','潘托伊','西斯科维奇','温克海姆','普鲁格','贝洛伊','奥唐奈'],'掷弹兵营'),au_cro:X(['瓦拉日丁','卡尔施塔特','巴纳尔','斯拉沃尼亚'],3,(a,j)=>`${a} 边防${j}营`),au_cuir:L(['卢凯西','塞尔贝洛尼','比尔肯费尔德','特劳特曼斯多夫','布亨','安哈尔特','施塔姆帕赫','奥唐奈'],' 胸甲骑'),au_hus:L(['纳达斯第','哈迪克','巴拉诺亚','德塞夫菲','卡尔诺基','埃斯特哈齐'],' 骠骑'),au_art:X(['利希滕施泰因','福伊尔施泰因'],4,(a,j)=>`${a} 炮${j}连`)}},
 fk:{era:'syw',name:'法军',short:'法国',css:'#2f7ab0',css2:'#25628e',rgb:[.5,.82,1],gen:['fk_gen','萨克斯元帅','布罗伊公爵'],col:1,kinds:['fk_line','fk_guard','fk_gren','fk_cav','fk_hus','fk_art'],names:{fk_line:X(FKR,2,(a,j)=>`${a} ${j}营`),fk_guard:Array.from({length:6},(_,i)=>`法兰西近卫 ${i+1}营`),fk_gren:X(['法兰西掷弹兵','皇家掷弹兵'],4,(a,j)=>`${a} ${j}营`),fk_cav:L(['皇家','克拉瓦特','布尔戈涅','贝里','国王宪兵','王后','康代','奥尔良'],' 骑兵团'),fk_hus:L(['贝尔谢尼','图尔平','波勒雷茨基','拿骚','菲舍尔'],' 骠骑'),fk_art:X(['拉费尔','梅斯'],4,(a,j)=>`${a} 炮${j}连`)}},
 ge:{era:'syw',name:'英军',short:'英国',css:'#a83027',css2:'#8e251e',rgb:[1,.42,.34],gen:['ge_gen','格兰比侯爵','坎伯兰公爵'],kinds:['ge_line','ge_gren','ge_cav','ge_ldr','ge_art'],names:{ge_line:['第12团 纳皮尔','第20团 金斯利','第23团 威尔士','第25团 爱丁堡','第37团 斯图尔特','第51团 布鲁德内尔','第5团 霍奇森','第8团 国王','第11团 博克兰','第24团 康沃利斯','第33团 格里芬','第50团 卡尔','第3团 巴夫斯','第13团 普尔特尼','第19团 格林','第31团 汉德赛德'],ge_gren:L(['马克斯韦尔','丹尼特','贝克维思','沃波尔','近卫','凯利'],'掷弹兵营'),ge_cav:['第1皇家龙骑','第6因尼斯基伦','第2灰骑兵','第1近卫龙骑','第3近卫龙骑','蓝衣近卫骑','第10莫当特龙骑','第11安克拉姆龙骑'],ge_ldr:['第15埃利奥特轻骑','第16伯戈因轻骑','第17轻龙骑','第18轻龙骑'],ge_art:X(['菲利普斯','麦克宾','福伊'],3,(a,j)=>`${a} 炮${j}连`)}}};
// 名仗：一键配好两军与战场
export const FAME={
 dis:[{n:'奥通巴',y:1520,nat:['es','az'],field:'east'},{n:'帕维亚',y:1525,nat:['es','fv'],field:'farm'}],
 tyw:[{n:'布赖滕费尔德',y:1631,nat:['sw','hr'],field:'east'},{n:'罗克鲁瓦',y:1643,nat:['fb','sp'],field:'south'}],
 syw:[{n:'洛伊滕',y:1757,nat:['px','au'],field:'farm'},{n:'明登',y:1759,nat:['ge','fk'],field:'east'}],
 nap:[{n:'利尼',y:1815,nat:['fr','pr'],field:'farm'}]};
export const ERA={
 dis:{name:'大航海',yr:'1492–1600',tip:'长枪方阵、火绳枪、骑枪骑士；英国人还抱着长弓和钩镰。美洲有阿兹特克武士和印加的投石兵、星锤兵，东亚有戚继光的鸳鸯阵和日本战国大名。'},
 tyw:{name:'三十年战争',yr:'1618–1648',tip:'长枪护着火枪，黑甲骑兵与轻炮登场。'},
 syw:{name:'七年战争',yr:'1740–1763',tip:'人人有刺刀，横队对着横队比装填快慢。'},
 nap:{name:'拿破仑战争',yr:'1792–1815',tip:'纵队冲锋、散兵开路、重炮集中，会战规模最大。法国对面是英国、普鲁士、奥地利、俄国和西班牙。'}};
