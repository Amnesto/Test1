// 大航海的明朝（嘉靖抗倭、万历援朝）与印加（1530 年代）；拿破仑战争的西班牙、奥地利、俄国。
// 字段含义见 eras.js / eras2.js / eras5.js。新弹种 proj:'stone' 投石索 · 'bola' 流星索（缠住马腿） · dryT 打光以后的说法
const inf=o=>({cls:'inf',range:0,atk:1,def:1,mor:88,ranks:4,nosq:1,...o}),cav=o=>({cls:'cav',atk:2,def:1.5,mor:88,...o}),lan=o=>cav({lance:1,set:'lan',...o}),gen=o=>({cls:'gen',atk:1.7,def:5,mor:100,label:'将领',...o});
const PK={pike:1,nosq:0,ranks:6,parr:.6,set:'pik'},AXE={set:'axe',ranks:4,parr:.8},SWD={shd:1,set:'swd',ranks:4,parr:.42},BOW={skirm:1,range:125,reload:7.4,acc:.62,proj:'arrow',set:'bow',atk:.74,def:.74,mor:80};
const SHOT=o=>({cls:'inf',nosq:1,parr:.8,ranks:4,range:110,reload:19,acc:1.15,atk:.84,def:.90,mor:84,...o}),FL=o=>({cls:'inf',range:120,reload:15,acc:1,atk:1,def:1,mor:88,ranks:3,...o}),hc=o=>({cls:'cav',atk:2,def:1.5,mor:88,...o}),gun=o=>({cls:'art',range:640,reload:18,acc:1,atk:.6,def:.8,mor:80,...o});
export const KIND7={
 // ---- 明朝 ----
 mi_spear:inf({...PK,w:1.2,atk:1.12,def:1.02,mor:97,label:'长枪手'}),
 mi_xian:inf({...PK,w:.55,spd:.93,atk:.64,def:1.50,mor:97,parr:.36,pbul:.94,label:'狼筅手'}),
 mi_teng:inf({shd:1,set:'leg',ranks:4,parr:.36,w:.85,pil:1,spd:1.10,atk:1.46,def:1.14,mor:103,label:'藤牌手'}),
 mi_tang:inf({...AXE,w:.6,acav:1,parr:.6,atk:1.52,def:1.12,mor:99,label:'镋钯手'}),
 mi_shot:SHOT({w:1.15,range:104,reload:17.4,acc:1.32,atk:.82,def:.88,mor:91,label:'鸟铳手'}),
 mi_cav:lan({w:1,spd:1.04,atk:1.98,def:1.72,mor:92,parr:.42,pbul:.9,label:'边军马队'}),
 mi_san:cav({w:.8,set:'hgn',range:42,reload:3.6,acc:1.05,jn:3,atk:1.84,def:1.62,mor:92,parr:.45,pbul:.9,dryT:'三眼铳打空了，抡起来当铁锤使',label:'三眼铳骑兵'}),
 mi_art:gun({w:1,spd:1.35,range:430,reload:9.5,acc:.62,mor:84,label:'佛郎机队'}),
 mi_big:gun({w:.7,model:'mi_art',spd:.8,range:560,reload:26,acc:.78,mor:84,label:'大将军炮队'}),
 mi_gen:gen(),
 // ---- 印加 ----
 ic_sling:inf({...BOW,w:1.2,set:'slg',proj:'stone',range:112,reload:6.0,acc:.70,pen:.72,atk:.80,def:.76,mor:84,label:'投石手'}),
 ic_bola:inf({...BOW,w:.45,set:'slg',proj:'bola',range:36,reload:6.8,acc:.92,pen:.3,jn:4,spd:1.08,atk:.90,def:.78,mor:86,dryT:'流星索用完了，改用短棍',label:'流星索手'}),
 ic_bow:inf({...BOW,w:.45,range:122,reload:7.2,acc:.62,atk:.74,def:.70,mor:76,label:'安蒂弓手'}),
 ic_mace:inf({...SWD,w:1.4,ranks:5,parr:.68,atk:.97,def:.85,mor:82,label:'星锤兵'}),
 ic_axe:inf({...AXE,w:.7,acav:1,parr:.75,atk:1.38,def:.90,mor:90,label:'长柄斧兵'}),
 ic_spear:inf({...PK,w:.9,ranks:5,parr:.77,atk:.86,def:.84,mor:82,label:'长矛兵'}),
 ic_ore:inf({...SWD,w:.45,parr:.56,atk:1.50,def:1.10,mor:121,label:'大耳贵族'}),
 ic_gen:gen({walk:1,set:'swd',def:4.2,label:'统帅'}),
 es_cana:inf({...PK,vs:'ic',model:'ic_spear',w:1.2,ranks:5,parr:.76,atk:1.02,def:.90,mor:92,label:'卡尼亚里盟军'}),
 // ---- 西班牙 1808–1814 ----
 ep_line:FL({reload:16.8,acc:.81,atk:.94,def:.90,mor:68,label:'线列步兵'}),
 ep_gren:FL({w:.42,reload:15.2,acc:.95,atk:1.24,def:1.08,mor:92,label:'掷弹兵'}),
 ep_light:FL({skirm:1,w:.5,range:125,reload:15.8,acc:.98,atk:.94,def:.92,mor:80,label:'轻步兵'}),
 ep_guard:FL({w:.4,reload:14.4,acc:1.04,atk:1.24,def:1.16,mor:104,label:'王家近卫'}),
 ep_guer:FL({w:.4,skirm:1,noflag:1,nosq:1,ranks:2,spd:1.10,range:130,reload:17.5,acc:1.12,atk:.92,def:.78,mor:64,label:'游击队'}),
 ep_cav:hc({atk:1.94,def:1.46,mor:80,label:'线列骑兵'}),
 ep_drag:hc({spd:1.05,atk:1.86,def:1.40,mor:79,label:'龙骑兵'}),
 ep_garr:lan({set:'lan',spd:1.15,atk:1.92,def:1.18,mor:90,label:'牧牛人骑枪手'}),
 ep_art:gun({range:600,reload:17.8,acc:.90,mor:84,label:'8磅炮连'}),
 ep_art4:gun({model:'ep_art',spd:1.5,range:520,reload:14.6,acc:.76,mor:82,label:'4磅骑炮连'}),
 ep_gen:gen({atk:1.6}),
 // ---- 奥地利 1805–1815 ----
 ao_line:FL({reload:15.4,acc:.92,atk:1.02,def:1.0,mor:84,label:'线列步兵'}),
 ao_hun:FL({w:.8,reload:15.6,acc:.90,atk:1.16,def:1.02,mor:90,label:'匈牙利步兵'}),
 ao_gren:FL({w:.36,reload:14.0,acc:1.08,atk:1.38,def:1.30,mor:115,label:'掷弹兵'}),
 ao_grz:FL({w:.5,skirm:2,range:122,reload:15.4,acc:1.0,atk:1.02,def:.96,mor:84,label:'边屯步兵'}),
 ao_jag:FL({skirm:1,noflag:1,ranks:2,range:175,reload:21,acc:1.46,atk:.9,def:.92,mor:89,label:'线膛枪猎兵'}),
 ao_land:FL({w:.35,range:115,reload:17.5,acc:.74,atk:.94,def:.83,mor:61,label:'后备军'}),
 ao_cuir:hc({atk:2.20,def:1.80,mor:95,label:'胸甲骑兵'}),
 ao_hus:hc({spd:1.14,atk:1.84,def:1.36,mor:90,label:'骠骑兵'}),
 ao_ula:lan({spd:1.11,atk:2.0,def:1.38,mor:90,label:'枪骑兵'}),
 ao_art:gun({range:660,reload:18.2,acc:.96,label:'12磅炮连'}),
 ao_art6:gun({model:'ao_art',spd:1.5,range:560,reload:15.5,acc:.86,label:'6磅骑炮连'}),
 ao_gen:gen({atk:1.6}),
 // ---- 俄国 1805–1814 ----
 ru_line:FL({reload:16.2,acc:.84,atk:1.15,def:1.05,mor:98,label:'线列步兵'}),
 ru_gd:FL({w:.36,reload:14.2,acc:1.08,atk:1.44,def:1.34,mor:118,label:'近卫步兵'}),
 ru_pav:FL({w:.42,reload:14.8,acc:.98,atk:1.38,def:1.18,mor:113,label:'帕夫洛夫斯克掷弹兵'}),
 ru_jag:FL({w:.6,skirm:1,range:125,reload:15.2,acc:1.05,atk:1.04,def:.98,mor:92,label:'猎兵'}),
 ru_opol:inf({...PK,w:.3,ranks:5,parr:1,atk:.80,def:.72,mor:62,label:'民兵'}),
 ru_cuir:hc({atk:2.18,def:1.94,mor:96,label:'胸甲骑兵'}),
 ru_drag:hc({spd:1.03,atk:1.96,def:1.46,mor:86,label:'龙骑兵'}),
 ru_hus:hc({spd:1.14,atk:1.82,def:1.36,mor:89,label:'骠骑兵'}),
 ru_cos:lan({spd:1.20,atk:1.62,def:1.08,mor:76,label:'哥萨克'}),
 ru_art:gun({range:670,reload:17.8,acc:1.0,mor:90,label:'12磅重炮连'}),
 ru_ein:gun({model:'ru_art',spd:1.35,range:560,reload:16.4,acc:.88,mor:88,label:'独角兽炮连'}),
 ru_gen:gen({atk:1.6})};
// 遭遇战编制：人数、价格、一句话特点
export const BUY7={
 mi_spear:[132,610,'戚继光练出来的长枪，专等狼筅架住敌人再捅'],mi_xian:[100,520,'五米长的带枝大毛竹，挡箭挡马，自己不大伤人'],mi_teng:[108,650,'藤牌腰刀，先掷标枪再滚进去砍'],mi_tang:[104,565,'三股镋钯，架得住刀枪，也拦得住马'],mi_shot:[112,540,'鸟铳打得准，近身得靠杀手队护着'],mi_cav:[54,625,'辽东、宣大的披甲马队，长枪快马'],mi_san:[54,595,'每人三响，打空了抡起来砸'],mi_art:[24,600,'换子铳就能接着放，打得快，弹小'],mi_big:[24,680,'千斤重炮，平壤城墙就是它轰开的，装得慢'],
 ic_sling:[132,620,'羊毛投石索，鸡蛋大的石头能打瘪头盔'],ic_bola:[96,400,'三个石球一甩出去，专缠马腿'],ic_bow:[116,470,'雨林来的弓手，射得快，不经打'],ic_mace:[176,635,'青铜星锤加方盾，全军的主力'],ic_axe:[132,610,'两米长的铜斧，砍人也砍马'],ic_spear:[156,605,'长矛排成墙，挡得住马'],ic_ore:[110,795,'戴大金耳盘的库斯科贵族，死战不退'],
 es_cana:[160,560,'被印加征服过的卡尼亚里人，跟着西班牙人来报仇'],
 ep_line:[150,715,'新兵多，挨打容易动摇'],ep_gren:[138,805,'挑出来的高个子，比线列团硬气'],ep_light:[128,630,'能散开打，也能列队'],ep_guard:[138,910,'西班牙近卫和瓦隆近卫，全军最靠得住'],ep_guer:[96,460,'熟门熟路的山里人，打冷枪，见骑兵就跑'],ep_cav:[54,600,'马不够好，人还算敢冲'],ep_drag:[56,565,'黄衣龙骑兵，什么都干'],ep_garr:[52,530,'赶牛的长杆当骑枪，拜伦一仗成名'],ep_art:[24,790,'西班牙炮兵的底子一直不差'],ep_art4:[24,700,'炮小跟得快，打得也快'],
 ao_line:[166,815,'营头大，一板一眼，中规中矩'],ao_hun:[164,860,'蓝马裤短靴，拼刺刀比德意志团更凶'],ao_gren:[138,990,'皮帽掷弹兵，全军的预备队'],ao_grz:[142,700,'军政国境边的屯垦兵，散兵打得好'],ao_jag:[76,660,'线膛枪打得远，怕骑兵'],ao_land:[162,650,'便宜，靠人数压'],ao_cuir:[54,670,'只有前胸一块甲，追着砍不如法国人'],ao_hus:[60,560,'匈牙利轻骑，跑得快，抄后路'],ao_ula:[56,615,'波兰来的长枪骑兵，方阵外也够得着'],ao_art:[24,840,'射程远，打方阵和纵队'],ao_art6:[24,735,'炮手骑在弹药车上走，来得快'],
 ru_line:[158,800,'枪打得一般，站得住，刺刀最硬'],ru_gd:[136,965,'普列奥布拉任斯基这几个老团，死也不退'],ru_pav:[138,885,'战功换来的铜牌高帽，全军独一份'],ru_jag:[134,665,'绿衣黑皮带，专打散兵战'],ru_opol:[196,480,'1812 年的农民民兵，一人一根长矛'],ru_cuir:[52,680,'黑漆胸甲，正面硬冲'],ru_drag:[56,585,'骑兵里人最多的一种，什么都干'],ru_hus:[60,555,'跑得快，抄后路、追溃兵'],ru_cos:[66,455,'来去如风，骚扰追击，别硬冲'],ru_art:[24,860,'阵地炮兵，炮多手也稳'],ru_ein:[24,790,'短管“独角兽”，实心弹爆炸弹都能打']};
const X=(A,n,f)=>{const r=[];for(let j=1;j<=n;j++)for(const a of A)r.push(f(a,j));return r},N_=(A,n,t,q='队')=>X(A,n,(a,j)=>`${a} ${t}${j}${q}`),B_=(A,n,q='营')=>X(A,n,(a,j)=>`${a} ${j}${q}`),L=(A,s='')=>A.map(a=>a+s),no=(A,f)=>A.map(f);
const YIN=['中营','左营','右营','前营','后营'],SUY=['钦察苏尤','科利亚苏尤','昆蒂苏尤','基多'],BOR=['辽东','宣府','大同','蓟镇'];
export const NAT7={
 mi:{era:'dis',name:'明军（嘉靖万历）',short:'明朝',css:'#8a6a10',css2:'#6f550c',rgb:[1,.84,.36],gen:['mi_gen','戚继光','李如松'],vs:{pt:'汪鋐',mi:'刘綎'},mix:[.72,.14,.14],kinds:['mi_spear','mi_xian','mi_teng','mi_tang','mi_shot','mi_cav','mi_san','mi_art','mi_big'],names:{mi_spear:N_(YIN,3,'长枪'),mi_xian:N_(YIN,3,'狼筅'),mi_teng:N_(YIN,3,'藤牌'),mi_tang:N_(YIN,3,'镋钯'),mi_shot:N_(YIN,3,'鸟铳'),mi_cav:N_(BOR,3,'马'),mi_san:N_(BOR,3,'三眼铳'),mi_art:N_(YIN,2,'佛郎机','组'),mi_big:N_(['神机营','辽东镇'],3,'大将军炮','组')}},
 ic:{era:'dis',name:'印加军',short:'印加',css:'#6b4a90',css2:'#563b75',rgb:[.82,.68,1],gen:['ic_gen','基斯基斯','曼科·印加'],melee:1,mix:[1,0,0],kinds:['ic_mace','ic_spear','ic_axe','ic_ore','ic_sling','ic_bola','ic_bow'],names:{ic_mace:N_(SUY,4,'星锤'),ic_spear:N_(SUY,4,'长矛'),ic_axe:N_(['科利亚','卢帕卡','昌卡'],4,'长斧'),ic_ore:N_(['上库斯科','下库斯科'],5,'贵族'),ic_sling:N_(['科利亚','卢卡纳','万卡'],4,'投石'),ic_bola:N_(['科利亚','卢帕卡'],4,'流星索'),ic_bow:N_(['安蒂','昌查'],4,'弓')}},
 ep:{era:'nap',name:'西班牙军',short:'西班牙',css:'#a8741a',css2:'#885d14',rgb:[1,.80,.36],gen:['ep_gen','卡斯塔尼奥斯将军','雷丁将军'],mix:[.68,.17,.15],kinds:['ep_line','ep_gren','ep_light','ep_guard','ep_guer','ep_cav','ep_drag','ep_garr','ep_art','ep_art4'],
  names:{ep_line:B_(['王后团','王冠团','哈恩团','爱尔兰团','休达团','军团骑士团','布尔戈斯团','非洲团','穆尔西亚团','萨拉戈萨团'],2),ep_gren:B_(['安达卢西亚省掷弹兵','旧卡斯蒂利亚省掷弹兵','新卡斯蒂利亚省掷弹兵','加利西亚省掷弹兵'],2),ep_light:L(['巴巴斯特罗','加泰罗尼亚第1','赫罗纳','坎波马约尔','巴塞罗那第1','塔拉戈纳','纳瓦拉','布拉干萨'],'志愿轻步兵营'),ep_guard:B_(['瓦隆近卫团','西班牙近卫团'],3),ep_guer:N_(['“倔汉子”','胡利安·桑切斯','米纳','波利尔'],3,'游击'),ep_cav:L(['国王','王后','亲王','法尔内塞','阿尔坎塔拉','阿尔加维','波旁','西班牙'],'骑兵团'),ep_drag:L(['努曼西亚','萨贡托','帕维亚','阿尔曼萨','比利亚维西奥萨','卢西塔尼亚'],'龙骑兵团'),ep_garr:N_(['赫雷斯','乌特雷拉'],4,'骑枪'),ep_art:N_(['王家炮兵第3团','王家炮兵第1团'],4,'','连'),ep_art4:N_(['王家骑炮兵'],6,'','连')}},
 ao:{era:'nap',name:'奥军',short:'奥地利',css:'#6f7f78',css2:'#596760',rgb:[.86,.97,.92],col:1,gen:['ao_gen','卡尔大公','施瓦岑贝格亲王'],mix:[.62,.20,.18],kinds:['ao_line','ao_hun','ao_gren','ao_grz','ao_jag','ao_land','ao_cuir','ao_hus','ao_ula','ao_art','ao_art6'],
  names:{ao_line:B_(['第3团 卡尔大公','第4团 条顿骑士团长','第7团 卡尔·施罗德','第15团 扎赫','第20团 考尼茨','第42团 埃尔巴赫','第47团 福格尔桑','第35团 阿尔真托'],2),ao_hun:B_(['第2团 希勒','第33团 斯塔雷','第34团 达维多维奇','第39团 杜卡','第60团 伊格纳茨·久洛伊','第31团 本约夫斯基'],2),ao_gren:L(['莱宁根','普泰亚尼','布热津斯基','斯科沃','让布林','乔治','波特纳','哈恩'],'掷弹兵营'),ao_grz:B_(['第1 利卡边屯团','第3 奥古林边屯团','第4 斯卢因边屯团','第9 彼得瓦尔代因边屯团'],2),ao_jag:no([1,2,3,4,5,6,7,8,9],n=>`第${n}猎兵营`),ao_land:B_(['下奥地利后备军','上奥地利后备军','波希米亚后备军','摩拉维亚后备军','施蒂利亚后备军'],3),ao_cuir:['第1胸甲骑兵团 皇帝','第2胸甲骑兵团 弗朗茨大公','第3胸甲骑兵团 阿尔贝特大公','第6胸甲骑兵团 利希滕施泰因','第7胸甲骑兵团 洛林','第8胸甲骑兵团 霍恩措伦'],ao_hus:['第1骠骑兵团 皇帝','第4骠骑兵团 黑森-洪堡','第6骠骑兵团 布兰肯施泰因','第7骠骑兵团 利希滕施泰因','第8骠骑兵团 金迈尔','第10骠骑兵团 施蒂普希茨'],ao_ula:['第1枪骑兵团 梅尔费尔特','第2枪骑兵团 施瓦岑贝格','第3枪骑兵团 卡尔大公'],ao_art:N_(['第1炮兵团','第2炮兵团','第3炮兵团'],3,'12磅炮','连'),ao_art6:N_(['第1炮兵团','第2炮兵团'],4,'骑炮','连')}},
 ru:{era:'nap',name:'俄军',short:'俄国',css:'#33683f',css2:'#285332',rgb:[.50,.93,.60],col:1,gen:['ru_gen','库图佐夫元帅','巴格拉季昂亲王'],mix:[.60,.18,.22],kinds:['ru_line','ru_gd','ru_pav','ru_jag','ru_opol','ru_cuir','ru_drag','ru_hus','ru_cos','ru_art','ru_ein'],
  names:{ru_line:B_(['斯摩棱斯克团','纳尔瓦团','波尔塔瓦团','拉多加团','奥廖尔团','布特尔斯克团','托木斯克团','乌法团','莫斯科团','普斯科夫团'],2),ru_gd:B_(['普列奥布拉任斯基近卫团','谢苗诺夫斯基近卫团','伊兹梅洛夫斯基近卫团'],3),ru_pav:B_(['帕夫洛夫斯克掷弹兵团'],3),ru_jag:B_(['第5猎兵团','第6猎兵团','第42猎兵团','第19猎兵团','第40猎兵团','第20猎兵团'],2),ru_opol:N_(['莫斯科民兵','斯摩棱斯克民兵','卡卢加民兵'],4,'第','营'),ru_cuir:L(['军功勋章','叶卡捷琳诺斯拉夫','格卢霍夫','小俄罗斯','诺夫哥罗德','阿斯特拉罕'],'胸甲骑兵团'),ru_drag:L(['哈尔科夫','切尔尼戈夫','基辅','新俄罗斯','莫斯科','英格曼兰'],'龙骑兵团'),ru_hus:L(['阿赫特尔卡','苏梅','马里乌波尔','伊久姆','伊丽莎白格勒','帕夫洛格勒'],'骠骑兵团'),ru_cos:N_(['普拉托夫','伊洛瓦伊斯基','卡尔波夫','瑟索耶夫'],3,'哥萨克','团'),ru_art:no([26,24,7,3,11,12],n=>`第${n}重炮连`),ru_ein:no([12,46,47,33,45,13],n=>`第${n}轻炮连`)}}};
// 老国家碰上新对手时换将领
export const VS7={jn:{mi:'小西行长'},pt:{mi:'马丁·阿方索·德·梅洛'},es:{ic:'弗朗西斯科·皮萨罗'},fr:{ep:'苏尔特元帅',ao:'拉纳元帅',ru:'达武元帅'}};
const PRO=['李如松标兵','杨元中协','李如柏左协','张世爵右协'];
export const FAME7={
 dis:[{n:'基帕伊潘',y:1532,fg:['ic','ic_hu'],sn:['基多军','库斯科军'],hs:[{inf:['基多','卡兰基','帕斯托']},{inf:['库斯科','科利亚','昌卡']}],nat:['ic','ic'],field:'east',g:['查尔库奇马','瓦斯卡尔'],add:[{ic_sling:1},{ic_ore:1}]},
  {n:'萨克塞瓦曼',y:1536,nat:['es','ic'],field:'west',g:['胡安·皮萨罗','曼科·印加'],no:['es_art','es_pike'],add:[{es_cana:2,es_gin:2},{ic_ore:1,ic_sling:2}],rule:'hold',att:'me'},
  {n:'奥扬泰坦博',y:1537,nat:['ic','es'],field:'south',g:['曼科·印加','埃尔南多·皮萨罗'],no:['es_art','es_pike'],add:[{ic_sling:2,ic_bow:1},{es_cana:2,es_lance:1}],rule:'hold',att:'foe'},
  {n:'台州花街',y:1561,fg:[null,'jn_wo'],sn:['戚家军','倭寇'],hs:[null,{inf:['倭寇']}],nat:['mi','jn'],field:'farm',g:['戚继光','倭寇头目'],wx:'dull',no:['mi_cav','mi_san','mi_big','jn_cav','jn_sohe','jn_yari'],add:[{mi_xian:1,mi_teng:1},{jn_noda:2}]},
  {n:'平壤',y:1593,hs:[{inf:PRO,cav:PRO},{inf:['小西家','宗家','松浦家','有马家','大村家']}],nat:['mi','jn'],field:'west',g:['李如松','小西行长'],no:['jn_noda','jn_sohe','jn_cav'],add:[{mi_big:2,mi_cav:1},{jn_tepp:2}],rule:'hold',att:'me'},
  {n:'碧蹄馆',y:1593,hs:[{inf:PRO,cav:PRO},{inf:['立花家','小早川家','毛利家','吉川家']}],nat:['mi','jn'],field:'east',g:['李如松','小早川隆景'],wx:'mist',no:['mi_big','mi_xian','jn_noda','jn_sohe'],add:[{mi_cav:2,mi_san:2},{jn_sam:1}]}],
 nap:[{n:'奥斯特里茨',y:1805,sn:[null,'俄奥联军'],nat:['fr','ru'],field:'west',g:['拿破仑','库图佐夫'],wx:'mist',no:['ru_opol','ru_ein','fr_lanc','fl_lanc','fr_yg'],add:[{fr_drag:1},{ru_gd:1}],rule:'hold',att:'me'},
  {n:'埃劳',y:1807,nat:['fr','ru'],field:'east',g:['拿破仑','本尼希森'],wx:'dull',no:['ru_opol','fr_lanc','fl_lanc','fr_yg'],add:[{fr_cuir:1,fr_guard:1},{ru_art:1}]},
  {n:'拜伦',y:1808,land:'dry',nat:['ep','fr'],field:'east',g:['雷丁将军','杜邦将军'],wx:'sun',no:['ep_guer','fr_guard','fr_yg','fr_lanc','fl_lanc','fr_hus'],add:[{ep_garr:1,ep_guard:1},{fr_cuir:1}],rule:'hold',att:'foe'},
  {n:'阿斯佩恩',y:1809,nat:['ao','fr'],field:'farm',g:['卡尔大公','马塞纳元帅'],no:['ao_land','ao_ula','fl_lanc','fr_lanc'],add:[{ao_hun:1,ao_gren:1},{fr_cuir:1}],rule:'hold',att:'me'},
  {n:'瓦格拉姆',y:1809,nat:['fr','ao'],field:'south',g:['拿破仑','卡尔大公'],wx:'sun',no:['fl_lanc','fr_lanc'],add:[{fr_art:1},{ao_art:1}],rule:'hold',att:'me'},
  {n:'博罗季诺',y:1812,nat:['fr','ru'],field:'west',g:['拿破仑','库图佐夫'],wx:'dull',no:['fr_lanc'],add:[{fr_cuir:1},{ru_art:1,ru_jag:1}],rule:'hold',att:'me'},
  {n:'圣马西亚尔',y:1813,nat:['ep','fr'],field:'west',g:['弗莱雷将军','雷耶将军'],wx:'mist',no:['ep_guard','ep_gren','fr_guard','fr_yg','fr_cuir','fr_lanc','fl_lanc'],rule:'hold',att:'foe'},
  {n:'莱比锡',y:1813,nat:['ao','fr'],field:'farm',g:['施瓦岑贝格亲王','拿破仑'],wx:'dull',add:[{ao_cuir:1},{fr_yg:1}],rule:'hold',att:'me'}]};
