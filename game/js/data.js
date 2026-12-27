// 兵种数值与滑铁卢战斗序列（缩编）。1763 年以前的兵种和国家在 eras.js
import {arm} from './guns.js';import {KIND2,BUY2,NAT2,ERA as ERA2,FAME as FAME2} from './eras.js';
import {KIND3,BUY3,NAT3,ERA3,FAME3} from './eras2.js';import {more} from './eras3.js';import {KIND4,BUY4,NAT4,FAME4,rename} from './eras4.js';import {KIND5,BUY5,NAT5,ERA5,FAME5} from './eras5.js';import {KIND6,BUY6,NAT6,ERA6,FAME6} from './eras6.js';
export const ERA={...ERA6,...ERA5,em:ERA3.em,hm:ERA3.hm,lm:ERA3.lm,...ERA2,in:ERA3.in,bx:ERA3.bx},FAME={...FAME5,...FAME2,...FAME3};for(const M of[FAME4,FAME6])for(const e in M)FAME[e]=[...M[e],...FAME[e]||[]].sort((a,b)=>a.y-b.y);
export const KIND={
 fr_line:{cls:'inf',ranks:3,range:120,reload:15,acc:1.0,atk:1.1,def:1.01,mor:90,label:'线列步兵'},
 br_line:{cls:'inf',ranks:2,range:120,reload:14,acc:1.06,atk:1.02,def:1.02,mor:92,label:'线列步兵'},
 br_rifle:{cls:'inf',skirm:1,noflag:1,ranks:2,range:185,reload:21,acc:1.55,atk:.9,def:.95,mor:92,label:'来复枪兵'},
 nl_line:{cls:'inf',model:'br_line',ranks:2,range:115,reload:16.5,acc:.85,atk:.9,def:.9,mor:62,label:'民兵步兵',look:2},
 fr_cuir:{cls:'cav',atk:2.15,def:1.95,mor:94,label:'胸甲骑兵'},
 br_grey:{shop:'苏格兰灰骑兵',cls:'cav',atk:2.35,def:1.55,mor:92,label:'重龙骑兵'},
 br_roy:{cls:'cav',atk:2.3,def:1.55,mor:92,label:'重龙骑兵'},
 fr_art:{cls:'art',gun:'fr_gun',range:680,reload:17.5,acc:1.03,atk:.6,def:.8,mor:80,label:'12磅炮连'},
 br_art:{cls:'art',gun:'br_gun',range:620,reload:18.5,acc:1,atk:.6,def:.8,mor:80,label:'9磅炮连'},
 fr_gen:{cls:'gen',atk:1.6,def:5,mor:100,label:'将领'},
 br_gen:{cls:'gen',atk:1.6,def:5,mor:100,label:'将领'}
};
// 遭遇战才有的兵种
Object.assign(KIND,{
 fr_light:{cls:'inf',skirm:1,ranks:3,range:125,reload:14.5,acc:1.12,atk:1.02,def:.98,mor:90,label:'轻步兵'},
 fr_guard:{cls:'inf',ranks:3,range:120,reload:13.2,acc:1.25,atk:1.5,def:1.42,mor:118,label:'老近卫掷弹兵'},
 br_guard:{cls:'inf',ranks:2,range:120,reload:12.8,acc:1.22,atk:1.28,def:1.25,mor:112,label:'近卫步兵'},
 br_high:{cls:'inf',ranks:2,range:120,reload:13.4,acc:1.13,atk:1.25,def:1.14,mor:102,label:'高地步兵'},
 pr_line:{cls:'inf',ranks:3,range:120,reload:15.6,acc:.92,atk:1.0,def:.95,mor:80,label:'线列步兵'},
 pr_land:{cls:'inf',ranks:3,range:115,reload:17.5,acc:.74,atk:.96,def:.83,mor:62,label:'后备军'},
 pr_jag:{cls:'inf',skirm:1,noflag:1,ranks:2,range:175,reload:21,acc:1.42,atk:.9,def:.92,mor:86,label:'线膛枪猎兵'},
 fr_drag:{cls:'cav',atk:2.05,def:1.6,mor:88,label:'龙骑兵'},
 fr_chas:{cls:'cav',spd:1.13,atk:1.75,def:1.35,mor:84,label:'猎骑兵'},
 br_ldr:{cls:'cav',spd:1.13,atk:1.8,def:1.32,mor:84,label:'轻龙骑兵'},
 pr_drag:{cls:'cav',atk:1.95,def:1.46,mor:82,label:'龙骑兵'},
 pr_hus:{cls:'cav',spd:1.13,atk:1.72,def:1.3,mor:80,label:'骠骑兵'},
 fr_art6:{cls:'art',model:'fr_art',gun:'fr_gun',spd:1.5,range:560,reload:15.5,acc:.86,atk:.6,def:.8,mor:78,label:'6磅炮连'},
 br_art6:{cls:'art',model:'br_art',gun:'br_gun',spd:1.5,range:560,reload:15.5,acc:.9,atk:.6,def:.8,mor:80,label:'6磅炮连'},
 pr_art:{cls:'art',gun:'br_gun',range:660,reload:18.5,acc:.94,atk:.6,def:.8,mor:78,label:'12磅炮连'},
 pr_art6:{cls:'art',model:'pr_art',gun:'br_gun',spd:1.5,range:560,reload:15.5,acc:.86,atk:.6,def:.8,mor:76,label:'6磅炮连'},
 pr_gen:{cls:'gen',atk:1.6,def:5,mor:100,label:'将领'}});
// 遭遇战编制：人数、价格、一句话特点
const BUY={/* 价格反映史实里的战力差距，不强求各国五五开 */fr_line:[160,760,'三列横队，冲锋有力'],fr_light:[130,635,'能散开打，也能列队'],fr_guard:[130,980,'枪准、敢冲，极难打垮'],fr_cuir:[52,670,'胸甲护身，正面硬冲'],fr_drag:[56,570,'什么都能干的重骑'],fr_chas:[60,530,'跑得快，抄后路、追溃兵'],fr_art:[24,840,'射程最远，打方阵和纵队'],fr_art6:[24,740,'推得快、装得快，射程短'],
 br_line:[138,690,'两列横队，火力密'],br_guard:[136,950,'装填最快，站得住'],br_high:[137,820,'比线列更能打，敢拼刺刀'],br_rifle:[72,680,'线膛枪打得远，怕骑兵'],nl_line:[130,520,'便宜，挨打就动摇'],br_grey:[52,680,'冲击最猛，护身差'],br_roy:[52,620,'重骑，冲击力强'],br_ldr:[60,500,'跑得快，抄后路、追溃兵'],br_art:[24,800,'稳当的主力火炮'],br_art6:[24,740,'推得快、装得快，射程短'],
 pr_line:[156,780,'人多，中规中矩'],pr_land:[160,665,'便宜，靠人数压'],pr_jag:[76,640,'线膛枪打得远，怕骑兵'],pr_drag:[54,650,'重骑，冲击力强'],pr_hus:[60,560,'跑得快，抄后路、追溃兵'],pr_art:[24,830,'射程远，打方阵和纵队'],pr_art6:[24,730,'推得快、装得快，射程短']};
for(const k in BUY){const[n,cost,tip]=BUY[k];Object.assign(KIND[k],{n,cost,tip})}
for(const k in KIND)KIND[k].nat=k[0]==='f'?'fr':k[0]==='p'?'pr':'gb';
// 国家：旗号、颜色、可选兵种、部队番号（按顺序取用，尽量用百日战争的真番号）
const no=(L,f)=>L.map(f),G_=(L)=>L.map(s=>s+'炮连');
export const NAT={
 fr:{name:'法军',short:'法国',css:'#31509f',css2:'#2a4488',rgb:[.45,.62,1],gen:['fr_gen','奈伊元帅','达武元帅'],kinds:['fr_line','fr_light','fr_guard','fr_cuir','fr_drag','fr_chas','fr_art','fr_art6'],
  names:{fr_line:no([54,55,28,105,45,21,46,19,17,13,51,61,95,85,29,25],n=>`第${n}团 1营`),fr_light:no([13,1,2,4,6,11,5,7,3,9,8,12,10,15,14,16],n=>`第${n}轻步兵团 1营`),fr_guard:['近卫第1掷弹兵团 1营','近卫第1掷弹兵团 2营','近卫第2掷弹兵团 1营','近卫第2掷弹兵团 2营','近卫第3掷弹兵团 1营','近卫第3掷弹兵团 2营','近卫第4掷弹兵团 1营','近卫第4掷弹兵团 2营'],fr_cuir:no([1,4,7,12,5,10,6,9,8,11,2,3],n=>`第${n}胸甲骑兵团`),fr_drag:no([2,7,12,13,15,20,5,14,17,16,4,18],n=>`第${n}龙骑兵团`),fr_chas:no([1,6,3,4,9,11,12,7,8,2,5,10],n=>`第${n}猎骑兵团`),fr_art:no([10,11,4,2,17,19,20,6],n=>`第${n}重炮连`),fr_art6:no([1,2,5,7,8,12,18,20],n=>`第${n}轻炮连`)}},
 gb:{name:'英军',short:'英国',css:'#a83027',css2:'#8e251e',rgb:[1,.42,.34],gen:['br_gen','威灵顿公爵','希尔勋爵'],kinds:['br_line','br_guard','br_high','br_rifle','br_grey','br_roy','br_ldr','br_art','br_art6'],
  names:{br_line:['第28团 北格洛斯特','第32团 康沃尔','第1团 皇家苏格兰','第44团 东埃塞克斯','第27团 因尼斯基伦','第4团 国王直属','第40团 萨默塞特','第30团 剑桥','第33团 西约克','第69团 南林肯','第73团','第52团 牛津','第23团 威尔士','第51团 南约克','第14团 白金汉','第71团 高地轻步兵'],br_guard:['冷溪近卫团 2营','第1近卫团 2营','第1近卫团 3营','苏格兰近卫团 2营','冷溪近卫团 1营','第1近卫团 1营','苏格兰近卫团 1营'],br_high:['第92团 戈登高地人','第42团 黑卫士','第79团 卡梅伦高地人','第93团 萨瑟兰高地人','第78团 罗斯郡高地人'],br_rifle:['第95来复枪团 1营','第95来复枪团 2营','第95来复枪团 3营','国王德意志军团 第1轻步兵营'],br_grey:['苏格兰灰骑兵团','苏格兰灰骑兵团 第2分队'],br_roy:['第1皇家龙骑兵团','第6因尼斯基伦龙骑兵团','国王龙骑近卫团','第1近卫骑兵团','第2近卫骑兵团'],br_ldr:no([12,16,13,23,11],n=>`第${n}轻龙骑兵团`),br_art:G_(['罗杰斯','桑达姆','劳埃德','辛克莱','克利夫斯','博尔顿']),br_art6:G_(['默瑟','拉姆齐','拜勒费尔德','加德纳','韦伯-史密斯'])}},
 pr:{name:'普军',short:'普鲁士',css:'#3f4a55',css2:'#333d47',rgb:[.72,.82,.92],gen:['pr_gen','布吕歇尔元帅','格奈森瑙中将'],kinds:['pr_line','pr_land','pr_jag','pr_drag','pr_hus','pr_art','pr_art6'],
  names:{pr_line:no([15,18,25,2,10,11,14,9,26,23,22,6,12,24,28,19],n=>`第${n}步兵团 1营`),pr_land:[...no([1,2,3],n=>`西里西亚后备军 ${n}营`),...no([1,2,3],n=>`波美拉尼亚后备军 ${n}营`),...no([1,2,3],n=>`新马克后备军 ${n}营`),...no([1,2,3],n=>`威斯特伐利亚后备军 ${n}营`),...no([1,2,3],n=>`易北后备军 ${n}营`)],pr_jag:['西里西亚射手营','志愿猎兵 1连队','志愿猎兵 2连队','莱茵射手营'],pr_drag:['女王龙骑兵团','新马克龙骑兵团','勃兰登堡龙骑兵团','诺伊马克龙骑兵团'],pr_hus:['勃兰登堡骠骑兵团','西里西亚骠骑兵团','波美拉尼亚骠骑兵团','第10骠骑兵团'],pr_art:no([3,4,6,13],n=>`第${n}重炮连`),pr_art6:no([2,14,5,34,37],n=>`第${n}轻炮连`)}}};
NAT.pr.names.pr_drag[3]='第4龙骑兵团';for(const k in NAT)NAT[k].era='nap';NAT.fr.col=NAT.pr.col=1;
for(const[K,B]of[[KIND2,BUY2],[KIND3,BUY3],[KIND4,BUY4],[KIND5,BUY5],[KIND6,BUY6]])for(const k in K){const b=B[k];KIND[k]={...K[k],...(b?{n:b[0],cost:b[1],tip:b[2]}:{}),nat:k.slice(0,2)}}Object.assign(NAT,NAT5,NAT2,NAT3,NAT4,NAT6);rename(NAT);more(KIND,NAT);arm(KIND);
// 守拉海圣的德意志军团轻步兵：绿衣、贝克步枪；战力仍按线列营算
KIND.kg_lite={...KIND.br_line,model:'br_rifle',label:'德意志军团轻步兵'};
// 这一仗里某国能用的兵种：盟军、敌对限定、跨年代限定在这里筛
export const kinds=(nat,foe,era)=>NAT[nat].kinds.filter(k=>{const K=KIND[k];return(!K.vs||[].concat(K.vs).includes(foe))&&(!K.not||![].concat(K.not).includes(foe))&&(!K.eras||!era||K.eras.includes(era))});
// 蒙古军横跨两个年代
export const inEra=(k,e)=>!!NAT[k]&&[].concat(NAT[k].era).includes(e),nats=e=>Object.keys(NAT).filter(k=>inEra(k,e)).sort((a,b)=>([].concat(NAT[a].era)[0]!==e)-([].concat(NAT[b].era)[0]!==e));
const S=Math.PI, N=0; // dir: 0 = 朝南(+z), PI = 朝北(-z)
export const SCEN={
 id:'waterloo',title:'滑铁卢 · 拉海圣',date:'1815年6月18日 13:30',time:1500,
 farm:{x0:-51.6,x1:6.8,z0:-40,z1:28.8,name:'拉海圣农庄'},
 cross:{x:17,z:-250,r:60,name:'十字路口'},
 sides:[
  {name:'法军',cmd:'戴尔隆',home:680,units:[
   ['fr_line','第54团 1营',160,-150,372,S,'column'],['fr_line','第55团 1营',160,-85,372,S,'column'],
   ['fr_line','第28团 1营',160,75,352,S,'column'],['fr_line','第105团 1营',160,140,352,S,'column'],['fr_line','第45团 1营',160,215,352,S,'column'],['fr_line','第21团 1营',160,290,352,S,'column'],
   ['fr_line','第46团 2营',160,110,410,S,'column'],['fr_line','第19团 1营',160,250,410,S,'column'],
   ['fr_cuir','第1胸甲骑兵团',52,-240,400,S,'line'],['fr_cuir','第4胸甲骑兵团',52,-190,455,S,'line'],['fr_cuir','第7胸甲骑兵团',52,370,400,S,'line'],
   ['fr_art','第10炮连',24,100,268,S,'battery'],['fr_art','第11炮连',24,190,262,S,'battery'],['fr_art','近卫第4炮连',24,285,268,S,'battery'],
   ['fr_gen','戴尔隆伯爵',9,40,425,S,'line']]},
  {name:'英荷联军',cmd:'皮克顿',home:-680,units:[
   ['kg_lite','国王德意志军团 第2轻步兵营',114,-22,-6,N,'garrison',1],
   ['br_rifle','第95来复枪团',75,72,-92,N,'skirm'],
   ['br_line','第28团 北格洛斯特',143,95,-292,N,'line'],['br_line','第32团 康沃尔',143,172,-296,N,'line'],['br_line','第1团 皇家苏格兰',143,262,-300,N,'line'],['br_line','第44团 东埃塞克斯',143,350,-298,N,'line'],
   ['br_line','国王德意志军团 第5营',143,-75,-272,N,'line'],['nl_line','荷兰第7民兵营',135,215,-243,N,'line'],
   ['br_roy','第1皇家龙骑兵团',52,130,-372,N,'line'],['br_grey','苏格兰灰骑兵团',52,215,-378,N,'line'],['br_roy','第6因尼斯基伦龙骑兵团',52,-10,-368,N,'line'],
   ['br_art','罗杰斯炮连',24,52,-262,N,'battery'],['br_art','拜勒费尔德炮连',24,305,-262,N,'battery'],
   ['br_gen','皮克顿中将',9,140,-330,N,'line']]}
 ]
};
