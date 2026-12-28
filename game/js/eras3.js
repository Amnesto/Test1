// 细化兵种：给每个年代、每支军队补上有代表性的部队。数值字段含义见 eras.js / eras2.js。
// vs:'az' 只在对上这个国家时出现 · not:'az' 对上它时不出现 · eras:['hm'] 国家跨年代时只在这一段出现
const inf=o=>({cls:'inf',range:0,atk:1,def:1,mor:88,ranks:4,nosq:1,...o}),cav=o=>({cls:'cav',atk:2,def:1.5,mor:88,...o}),lan=o=>cav({lance:1,set:'lan',...o}),gun=o=>({cls:'art',gun:'fr_gun',range:560,reload:18,acc:.9,atk:.6,def:.8,mor:80,...o});
const SP={spear:1,wall:1,shd:1,set:'spr',ranks:5,parr:.55},PK={pike:1,nosq:0,ranks:5,parr:.7,set:'pik'},AXE={set:'axe',ranks:4,parr:.75},SWD={shd:1,set:'swd',ranks:4,parr:.5},BOW={skirm:1,range:125,reload:7.4,acc:.62,proj:'arrow',set:'bow',atk:.72,def:.74,mor:78},XB={pen:.8,range:135,reload:15,acc:1.3,proj:'bolt',set:'inf',bolt:1,atk:.78,def:.86,mor:82,fd:3},HA={range:108,reload:6,acc:.60,proj:'arrow',set:'hbw',spd:1.18,atk:1.55,def:1.25,mor:86,parr:.7};
const SHOT={parr:.8,ranks:4,range:100,reload:19},FL=o=>({cls:'inf',range:120,reload:15,acc:1,atk:1,def:1,mor:88,ranks:3,...o}),RIF=o=>({cls:'inf',range:190,reload:16.5,acc:.8,atk:1.05,def:1,mor:90,ranks:2,skirm:2,...o}),BRE=o=>RIF({reload:7.2,acc:.5,set:'rif',...o});
// 兵种：[数值, 人数, 价格, 一句话特点, 番号]
const X=(A,n,f)=>{const r=[];for(let j=1;j<=n;j++)for(const a of A)r.push(f(a,j));return r},L=(A,s='')=>A.map(a=>a+s),N_=(A,n,t,q='队')=>X(A,n,(a,j)=>`${a} ${t}${j}${q}`),B_=(A,n,q='营')=>X(A,n,(a,j)=>`${a} ${j}${q}`);
export const MORE={
 // ---- 中世纪早期 ----
 mf_scar:[inf({...SWD,w:.5,wall:1,atk:1.72,def:1.40,mor:110,parr:.40,label:'近卫剑士'}),104,745,'宫廷亲兵，鳞甲长剑，专打硬仗',N_(['宫廷','亚琛','苏瓦松'],4,'亲兵')],
 um_sword:[inf({...SWD,w:.8,atk:1.32,def:1.04,mor:93,label:'剑士'}),118,620,'贴身砍杀，撕开盾墙的口子',N_(['大马士革','库法','巴士拉'],5,'剑')],
 um_ha:[cav({...HA,acc:.60,mor:87,label:'呼罗珊骑射手'}),60,585,'东方来的骑射手，引对方追出来',N_(['木鹿','巴里黑','尼沙布尔'],4,'骑射')],
 vk_hird:[inf({...SWD,w:.5,wall:1,atk:1.68,def:1.38,mor:113,parr:.40,label:'近卫战士'}),104,765,'国王的亲兵，锁甲铁盔，盾剑双全',N_(['哈拉尔','西格瓦特','托斯蒂格'],4,'亲兵')],
 ag_thgn:[inf({...SWD,w:.7,wall:1,atk:1.34,def:1.20,mor:101,parr:.42,label:'塞恩'}),112,640,'有地的武士，锁甲圆盾，顶在民兵前面',N_(['威塞克斯','麦西亚','肯特','东盎格利亚'],4,'塞恩')],
 nm_xbow:[inf({...XB,w:.4,range:128,reload:16,acc:1.18,mor:80,label:'诺曼弩手'}),96,475,'早期的弩，慢，但能穿锁甲',N_(['诺曼底','普瓦图'],5,'弩')],
 tg_tiao:[inf({...SWD,w:.5,spd:1.06,atk:1.50,def:1.14,mor:106,label:'跳荡'}),104,665,'先登选锋，持刀盾抢先破阵',N_(['安西','北庭','河西'],4,'跳荡')],
 // ---- 十字军与蒙古 ----
 cr_turc:[cav({...HA,acc:.58,mor:84,label:'突厥雇佣骑射'}),58,560,'本地招来的骑射手，护住两翼',N_(['圣殿','耶路撒冷','安条克'],4,'突厥')],
 cr_hosp:[lan({atk:2.44,def:2.24,mor:106,parr:.3,label:'医院骑士'}),46,955,'黑袍白十字，和圣殿骑士一样死战',N_(['医院骑士团'],10,'骑')],
 ay_axe:[inf({...AXE,w:.5,atk:1.56,def:1.18,mor:108,parr:.5,label:'苏丹亲卫斧手'}),100,700,'苏丹身边的长斧卫士',N_(['苏丹亲卫','开罗城堡'],5,'斧')],
 mo_kes:[cav({...HA,range:118,reload:5.3,acc:.72,spd:1.12,atk:1.95,def:1.7,mor:114,parr:.5,label:'怯薛亲卫'}),52,810,'大汗亲军，射完还能拔刀冲',N_(['也可怯薛','博尔术怯薛','木华黎怯薛'],3,'','百户')],
 mo_xb:[inf({...XB,eras:['hm'],w:.6,range:142,reload:15,acc:1.22,mor:78,label:'汉军弩手'}),112,600,'归附的北方汉军，弩强人不够硬',N_(['真定','东平','大名'],4,'弩')],
 sg_bow:[inf({...BOW,w:.6,range:130,reload:7,acc:.66,mor:78,label:'弓箭手'}),122,520,'射得快，给神臂弩填空当',N_(['两浙','淮东','荆湖'],4,'弓')],
 // ---- 百年战争 ----
 en_hob:[lan({spd:1.13,atk:1.78,def:1.32,mor:87,parr:.65,label:'霍比拉轻骑'}),56,535,'小马轻甲，侦察抄掠',N_(['诺森伯兰','坎伯兰','爱尔兰'],4,'轻骑')],
 fq_serg:[lan({atk:2.08,def:1.8,mor:91,parr:.42,label:'随从骑兵'}),50,665,'骑士的随从，跟着扩大缺口',N_(['诺曼底','皮卡第','昂古莱姆'],4,'随从')],
 fq_art:[gun({range:500,reload:23,acc:.60,label:'皇家野战炮'}),24,680,'比罗兄弟的炮，卡斯蒂永就靠它',N_(['比罗兄弟','国王','布列塔尼'],3,'炮','组')],
 ot_jgun:[inf({...SHOT,w:.6,range:98,reload:18.5,acc:1.22,ranks:3,fd:3,atk:1.10,def:1.0,mor:110,label:'耶尼切里火枪手'}),108,655,'苏丹亲军换上火绳枪，近身也不怕',N_(['禁卫','苏丹亲军'],5,'火枪')],
 ot_art:[gun({range:520,reload:24,acc:.58,label:'奥斯曼火炮'}),24,800,'攻城的炮拉上战场，声势吓人',N_(['托普丘','埃迪尔内'],4,'炮','组')],
 mg_ha:[cav({...HA,range:110,reload:6,acc:.62,mor:88,label:'朵颜三卫骑射'}),60,625,'归附的蒙古骑射手',N_(['朵颜卫','泰宁卫','福余卫'],3,'骑射')],
 mg_bow:[inf({...BOW,w:.6,range:130,reload:7,acc:.66,mor:84,label:'弓箭手'}),120,540,'护着火铳手装药的空当',N_(['左掖','右掖','左哨'],4,'弓')],
 // ---- 大航海 ----
 es_land:[inf({...PK,not:['az','ic'],w:.7,ranks:6,parr:.6,atk:1.20,def:1.06,mor:97,label:'德意志长枪兵'}),138,755,'皇帝的雇佣兵，推枪凶狠',N_(['弗伦茨贝格','埃姆斯','齐廷根'],4,'长枪')],
 es_zwei:[inf({...AXE,not:['az','ic'],steel:1,w:.35,atk:1.80,def:1.14,mor:110,parr:.55,label:'双手剑士'}),100,620,'拿双饷的老兵，抡大剑劈开枪林',N_(['弗伦茨贝格','埃姆斯'],5,'双饷兵')],
 es_tlax:[inf({...SWD,vs:'az',w:1.2,ranks:5,atk:1.08,def:.84,mor:92,parr:.7,label:'特拉斯卡拉盟军'}),180,560,'阿兹特克的死敌，人多敢拼',N_(['特拉斯卡拉','特佩蒂克帕克','奥科特卢尔科','基亚维斯特兰'],4,'盟军')],
 fv_halb:[inf({...AXE,steel:1,w:.45,atk:1.64,def:1.10,mor:104,parr:.6,acav:1,label:'瑞士戟兵'}),108,615,'守着军旗的戟手，钩人劈马都行',N_(['伯尔尼','苏黎世','卢塞恩'],4,'戟')],
 fv_stra:[lan({spd:1.17,atk:1.70,def:1.24,mor:85,parr:.7,label:'阿尔巴尼亚轻骑'}),58,575,'高帽轻骑，来去如风',N_(['梅尔库里奥·布阿','丰特拉耶','卡斯特里奥塔'],4,'轻骑')],
 az_cua:[inf({...SWD,w:.35,ranks:4,atk:1.66,def:1.02,mor:128,parr:.62,label:'剃发武士'}),96,760,'发过誓一步不退的敢死队',N_(['特诺奇蒂特兰','特斯科科'],5,'剃发')],
 // ---- 三十年战争 ----
 sw_drag:[cav({spd:1.04,atk:1.88,def:1.42,mor:86,label:'龙骑兵'}),58,560,'骑马赶路的火枪手，便宜能干',N_(['陶帕德尔','维兰德','乌普兰'],3,'龙骑')],
 hr_arqb:[cav({spd:1.04,atk:1.98,def:1.74,mor:88,pbul:.88,label:'骑铳兵'}),54,615,'半身甲，黑甲骑兵的搭档',L(['皮科洛米尼','施波克','韦特','戈茨','布雷达','内拉'],' 骑铳团')],
 sp_arq:[inf({cls:'inf',...SHOT,w:.5,skirm:2,range:104,reload:16.5,acc:1.06,ranks:3,atk:.84,def:.86,mor:92,label:'火绳轻步兵'}),110,545,'轻火绳枪装得快，枪阵外头打冷枪',N_(['阿尔武凯克','韦兰迪亚','伊迪亚克斯'],4,'火绳')],
 fb_gard:[inf({...SHOT,w:.45,range:114,reload:17.6,acc:1.22,ranks:4,atk:1.04,def:1.02,mor:98,label:'法兰西近卫'}),124,705,'国王近卫，火枪手里的头一份',N_(['法兰西近卫','瑞士近卫'],5,'','连')],
 fb_gend:[cav({spd:.98,atk:2.34,def:2.0,mor:99,pbul:.82,label:'宪兵骑士'}),50,745,'最后一批披全甲的贵族骑兵',L(['苏格兰','王后','昂吉安亲王','奥尔良','吉什','孔代亲王'],' 宪兵连')],
 // ---- 七年战争 ----
 px_fus:[FL({w:.8,reload:12.9,acc:.93,atk:1.0,def:1.0,mor:90,label:'燧发枪团'}),148,735,'新编的团，矮尖帽，火力不差',['第35团 亨利亲王','第40团 克赖岑','第41团 维德','第45团 黑森-卡塞尔','第47团 罗尔','第48团 萨尔穆特','第33团 富凯','第46团 比洛','第43团 齐滕','第49团 迪里克']],
 px_jag:[FL({skirm:1,noflag:1,range:170,reload:22,acc:1.42,ranks:2,atk:.84,def:.88,mor:88,label:'猎兵'}),70,680,'林务官子弟，线膛枪打冷枪，怕骑兵',N_(['徒步猎兵军'],6,'','连')],
 au_hun:[FL({w:.8,reload:15,acc:.96,atk:1.20,def:1.02,mor:92,label:'匈牙利步兵'}),148,790,'紧身裤短靴，冲起来比德意志团更凶',['第19团 帕尔菲','第2团 卡尔大公','第31团 哈勒','第37团 约瑟夫·埃斯特哈齐','第32团 福尔加奇','第52团 贝特伦','第39团 普赖萨赫','第34团 鲍蒂亚尼']],
 au_drag:[cav({spd:1.04,atk:2.08,def:1.5,mor:90,label:'龙骑兵'}),56,570,'德利涅、萨伏伊，科林一战成名',L(['利涅','萨伏伊','达姆施塔特','科洛弗拉特','符腾堡','茨韦布吕肯'],'龙骑')],
 fk_sui:[FL({w:.45,reload:14.2,acc:1.03,atk:1.16,def:1.10,mor:100,label:'瑞士团'}),142,810,'红衣雇佣兵，全军最靠得住的线列',B_(['迪斯巴赫团','普朗塔团','萨利斯团','维特默团','雷丁团'],2)],
 fk_drag:[cav({spd:1.05,atk:1.98,def:1.46,mor:87,label:'龙骑兵'}),56,580,'蓝衣红翻领，什么都能干',L(['奥尔良','阿普雄','欧特福尔','蒂昂热','卡拉芒','国王'],' 龙骑团')],
 ge_high:[FL({w:.45,reload:13.6,acc:1.03,atk:1.30,def:1.10,mor:102,label:'高地团'}),130,840,'格子裙大剑，冲锋最狠',B_(['第87高地团 基思','第88高地团 坎贝尔','第42高地团'],2)],
 ge_blue:[cav({spd:1.0,atk:2.34,def:1.66,mor:97,label:'蓝衣近卫骑'}),50,660,'格兰比侯爵亲自带着冲的蓝衣团',N_(['皇家近卫骑兵团'],6,'','中队')],
 // ---- 拿破仑战争 ----
 fr_yg:[FL({w:.45,skirm:2,reload:14.2,acc:1.10,atk:1.22,def:1.10,mor:101,label:'青年近卫'}),146,850,'近卫的新兵，能散开也敢冲',B_(['近卫第1选锋团','近卫第1腾跃兵团','近卫第3选锋团','近卫第3腾跃兵团'],2)],
 fr_lanc:[lan({spd:1.12,atk:2.12,def:1.46,mor:99,label:'近卫红枪骑兵'}),54,680,'红衣方顶帽，近卫里的长枪手，方阵外也够得着',N_(['近卫红枪骑兵团'],8,'','中队')],
 fl_lanc:[lan({spd:1.13,atk:2.04,def:1.36,mor:90,label:'线列枪骑兵'}),52,600,'绿衣铜盔，滑铁卢上追着英国重骑兵扎',L(['第3','第4','第1','第2','第5','第6'],'枪骑兵团')],
 fr_hus:[cav({spd:1.15,atk:1.80,def:1.34,mor:86,label:'骠骑兵'}),58,515,'最快最张扬，抄后路、追溃兵',L(['第7','第1','第4','第5','第6','第2'],'骠骑兵团')],
 br_lite:[FL({w:.6,skirm:2,ranks:2,range:125,reload:13.6,acc:1.13,atk:1.06,def:1.03,mor:97,label:'轻步兵'}),136,750,'第52团那样的老兵，能散能聚',['第52团 牛津郡轻步兵','第71团 高地轻步兵','第51团 约克郡轻步兵','第85团 巴克斯轻步兵','第43团 蒙茅斯轻步兵','第68团 达勒姆轻步兵']],
 br_lg:[cav({spd:1.0,atk:2.36,def:1.60,mor:97,label:'禁卫骑兵'}),50,670,'国王身边的重骑兵，黑马红衣，一冲到底',['第1禁卫骑兵团','第2禁卫骑兵团','皇家近卫骑兵团（蓝衣）','国王龙骑近卫团']],
 br_hus:[cav({spd:1.14,atk:1.84,def:1.34,mor:86,label:'骠骑兵'}),58,525,'高毛帽，反冲锋好手',L(['第7','第10','第15','第18'],'骠骑兵团')],
 pr_fus:[FL({w:.5,skirm:2,ranks:3,range:122,reload:15.2,acc:1.02,atk:1.02,def:.98,mor:87,label:'燧发枪营'}),148,765,'每个团的第三营，散兵战的行家',L(['第2','第9','第12','第15','第18','第24','第25','第26'],'步兵团 燧发枪营')],
 pr_ula:[lan({spd:1.08,atk:1.90,def:1.36,mor:82,label:'枪骑兵'}),56,600,'骑枪冲锋，追击好手',L(['第1西普鲁士','第2西里西亚','第3勃兰登堡','第6','第7','第8'],'枪骑兵团')],
 // ---- 线膛枪时代 ----
 us_iron:[RIF({w:.4,acc:.85,atk:1.26,def:1.10,mor:112,label:'铁旅'}),124,945,'黑帽子，打光了也不退',['威斯康星第2团','威斯康星第6团','威斯康星第7团','印第安纳第19团','密歇根第24团']],
 us_shar:[BRE({skirm:1,noflag:1,w:.35,range:215,reload:9.6,acc:1.0,atk:.86,def:.94,mor:97,label:'伯丹神枪手'}),76,825,'绿军装，夏普斯后装枪，专打军官炮手',N_(['美国第1神枪手团','美国第2神枪手团'],4,'','连')],
 cs_shar:[RIF({skirm:1,noflag:1,w:.35,range:230,reload:18.5,acc:1.36,atk:.95,def:.92,mor:98,label:'神枪手营'}),74,740,'惠特沃思步枪，全场打得最远',['布莱克福德神枪手营','帕尔梅托神枪手团','佐治亚第1神枪手营','麦高恩神枪手营']],
 pk_cui:[cav({spd:.98,atk:2.28,def:1.86,mor:99,label:'胸甲骑兵'}),52,640,'白衣铁甲，「死亡之骑」',L(['第7','近卫','第4','第2','第8','第1'],'胸甲骑兵团')],
 pk_hus:[cav({spd:1.12,atk:1.92,def:1.38,mor:91,label:'骠骑兵'}),58,605,'快马追击，抄后路',L(['第3齐滕','近卫','第11','第16','第10','第9'],'骠骑兵团')],
 fi_chas:[BRE({skirm:1,noflag:1,w:.45,range:240,reload:7.6,acc:.62,atk:1.04,def:.98,mor:97,label:'徒步猎兵'}),96,875,'夏塞波枪配散兵队形，压着对方打',L(['第2','第5','第15','第20','近卫','第8'],'徒步猎兵营')],
 fi_afr:[cav({spd:1.12,atk:1.98,def:1.38,mor:95,label:'非洲猎骑兵'}),56,610,'北非沙场磨出来的轻骑',L(['第1','第2','第3','第4'],'非洲猎骑兵团')],
 ah_hus:[cav({spd:1.13,atk:1.94,def:1.38,mor:92,label:'骠骑兵'}),58,595,'骠骑兵的老家，追击一流',L(['第9 列支敦士登','第1 皇帝','第5 拉德茨基','第2 俄国大公','第12 哈勒尔','第8 黑森'],' 骠骑')],
 ah_cui:[cav({spd:1.0,atk:2.24,def:1.58,mor:95,label:'胸甲骑兵'}),52,665,'1866 年已不穿胸甲，冲劲还在',L(['第1 皇帝','第3 萨克森','第4 斐迪南','第9 斯塔迪翁','第12 奈佩格','第8 普鲁士'],' 胸甲骑')],
 // ---- 帝国黄昏 ----
 bx_nav:[BRE({w:.35,range:235,reload:6.8,acc:.72,atk:1.36,def:1.02,mor:106,label:'海军旅'}),112,820,'上岸的水兵，步枪弯刀都使得来',L(['「活跃」号','「沙赫」号','「特内多斯」号','「博阿迪西亚」号'],' 登陆队')],
 bx_gd:[BRE({w:.35,range:235,reload:6.3,acc:.80,atk:1.50,def:1.18,mor:118,label:'近卫步兵'}),128,1075,'熊皮帽红上衣，常驻本土，枪稳人硬',['掷弹兵近卫团 1营','冷溪近卫团 1营','苏格兰近卫团 1营','掷弹兵近卫团 2营','冷溪近卫团 2营','苏格兰近卫团 2营','掷弹兵近卫团 3营']],
 zu_gun:[inf({skirm:1,noflag:1,nosq:1,w:.35,spd:1.16,range:130,reload:22,acc:.62,ranks:3,atk:.86,def:.76,mor:92,label:'火枪散兵'}),110,390,'缴来买来的旧枪，打得响、打不准',N_(['乌迪','因戈巴马科西','乌姆比西波'],4,'火枪')],
 qg_mao:[inf({...PK,nosq:1,w:.4,atk:.86,def:.88,mor:70,label:'长矛练勇'}),140,520,'枪不够分，还端着长矛',N_(['练军','奉天','盛字'],4,'长矛')],
 qg_new:[BRE({w:.4,range:250,reload:6.2,acc:.62,atk:1.10,def:1.06,mor:95,ns:1,label:'新建陆军'}),136,955,'朝廷在小站新练的洋操军，曼利夏连珠枪',['左翼第1营','左翼第2营','右翼第1营','右翼第2营','右翼第3营'].flatMap(a=>[...'前后左右'].map(b=>`${a} ${b}队`))],
 jp_kob:[BRE({w:.35,model:'jp_inf',range:230,reload:7.4,acc:.52,atk:1.02,def:.98,mor:94,label:'后备步兵'}),146,745,'召回的老兵，用旧枪，纪律还在',B_(['后备步兵第10联队','后备步兵第6联队','后备步兵第20联队'],2,'大队')]};
// 商店里排在谁后面
const AFTER={mf_scar:'mf_axe',um_sword:'um_spear',vk_hird:'vk_shield',ag_thgn:'ag_fyrd',tg_tiao:'tg_modao',ay_axe:'ay_spear',es_land:'es_pike',es_zwei:'es_sword',es_tlax:'es_sword',fv_halb:'fv_pike',az_cua:'az_jag',px_fus:'px_line',au_hun:'au_line',fk_sui:'fk_line',ge_high:'ge_gren',fr_yg:'fr_light',br_lite:'br_line',pr_fus:'pr_line',us_iron:'us_inf',us_shar:'us_iron',cs_shar:'cs_tex',fi_chas:'fi_gd',jp_kob:'jp_inf',bx_nav:'bx_high',bx_gd:'bx_inf',qg_mao:'qg_dao',qg_new:'qg_inf',cr_hosp:'cr_kn',sp_arq:'sp_musk',fb_gard:'fb_musk'};
const NATOF={fr:'fr',fl:'fr',br:'gb',pr:'pr'};
export function more(KIND,NAT){for(const k in MORE){const[K,n,cost,tip,names]=MORE[k],q=k.slice(0,2),nat=NATOF[q]||q,N=NAT[nat],a=AFTER[k];KIND[k]={...K,n,cost,tip,nat};N.names[k]=names;const L=N.kinds,i=a?L.indexOf(a):L.map(z=>KIND[z].cls).lastIndexOf(K.cls);if(!L.includes(k))L.splice(i<0?L.length:i+1,0,k)}
 // 番号跟着新兵种各归各队
 {const G=NAT.ge.names.ge_cav,B=NAT.gb.names.br_line,r=(L,o)=>{for(const a in o){const i=L.findIndex(s=>s.startsWith(a));if(i>=0)L[i]=o[a]}};r(G,{'蓝衣近卫骑':'第2近卫龙骑'});r(B,{'第52团':'第35团 苏塞克斯','第51团':'第54团 西诺福克','第71团':'第59团 第二诺丁汉'})}
 KIND.cr_kn.label='圣殿骑士';NAT.cr.names.cr_kn=N_(['圣殿骑士团'],10,'骑');NAT.bx.names.bx_high=X(['第91阿盖尔郡高地团'],8,(a,j)=>`${a} ${'ABCDEFGH'[j-1]}连`);NAT.fb.names.fb_musk=NAT.fb.names.fb_musk.filter(s=>!s.startsWith('法兰西近卫'));NAT.fb.names.fb_pike=NAT.fb.names.fb_pike.map(s=>s.replace('法兰西近卫','旺多姆团'))}
