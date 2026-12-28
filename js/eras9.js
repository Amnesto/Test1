// 拿破仑战争时代的美国：1812–1815 年第二次对英战争。字段含义见 eras.js / eras7.js
const FL=o=>({cls:'inf',range:120,reload:15,acc:1,atk:1,def:1,mor:88,ranks:2,...o}),hc=o=>({cls:'cav',atk:2,def:1.5,mor:88,...o}),gun=o=>({cls:'art',range:640,reload:18,acc:1,atk:.6,def:.8,mor:88,...o});
export const KIND9={
 am_line:FL({reload:15.2,acc:.96,atk:.96,def:.96,mor:80,label:'正规步兵'}),
 am_scott:FL({w:.6,reload:13.7,acc:1.14,atk:1.14,def:1.08,mor:104,label:'斯科特灰衣旅'}),
 am_mar:FL({w:.35,reload:13.8,acc:1.14,atk:1.18,def:1.10,mor:107,label:'海军陆战队'}),
 am_rifle:FL({w:.6,skirm:1,noflag:1,range:180,reload:21,acc:1.52,atk:.80,def:.92,mor:91,label:'步枪团'}),
 am_mil:FL({w:.9,skirm:1,nosq:1,range:150,reload:21,acc:1.20,atk:.70,def:.78,mor:60,label:'西部民兵'}),
 am_drag:hc({w:.8,spd:1.10,atk:1.86,def:1.40,mor:84,label:'轻龙骑兵'}),
 am_ken:hc({w:.5,set:'hgn',spd:1.06,range:80,reload:9,acc:1.05,jn:2,atk:1.78,def:1.24,mor:86,dryT:'步枪打空了，抡起枪托往里冲',label:'骑马步枪兵'}),
 am_art:gun({range:660,reload:17.4,acc:1.05,mor:92,label:'12磅炮连'}),
 am_art6:gun({model:'am_art',spd:1.5,range:560,reload:15.0,acc:.94,mor:92,label:'6磅炮连'}),
 am_big:gun({w:.5,model:'am_art',spd:.68,range:760,reload:25,acc:1.06,mor:94,label:'24磅重炮队'}),
 am_gen:{cls:'gen',atk:1.6,def:5,mor:100,label:'将领'}};
export const BUY9={
 am_line:[140,680,'两列横队，枪打得不差，老兵不多'],am_scott:[136,840,'灰夹克，操练了三个月，敢和英国正规军对拼刺刀'],am_mar:[132,830,'人少，最硬气，布莱登斯堡别人跑光了他们还在打'],am_rifle:[76,670,'哈珀斯费里线膛枪，打得远，没刺刀，怕骑兵'],am_mil:[128,520,'自带长步枪，躲在工事后面最好使，拼刺刀就跑'],am_drag:[56,545,'人不多，抄后路、追溃兵'],am_ken:[60,570,'两响打完直接骑马冲过去，泰晤士河就是这么赢的'],
 am_art:[24,845,'美军最拿得出手的兵种，又快又准'],am_art6:[24,745,'推得快、装得快，射程短'],am_big:[24,900,'要塞里拖出来的长炮，射程最远，挪一步都费劲']};
const N_=(A,n,t,q='队')=>{const r=[];for(let j=1;j<=n;j++)for(const a of A)r.push(`${a} ${t}${j}${q}`);return r},no=(A,f)=>A.map(f);
export const NAT9={
 am:{era:'nap',name:'美军',short:'美国',css:'#2f6a72',css2:'#24545b',rgb:[.44,.90,.92],gen:['am_gen','温菲尔德·斯科特准将','安德鲁·杰克逊少将'],mix:[.70,.11,.19],kinds:['am_line','am_scott','am_mar','am_rifle','am_mil','am_drag','am_ken','am_art','am_art6','am_big'],
  names:{am_line:no([21,23,1,6,7,44,13,16,15,5,4,19,2,39],n=>`第${n}步兵团`),am_scott:['第25步兵团 康涅狄格','第11步兵团 佛蒙特','第22步兵团 宾夕法尼亚','第9步兵团 马萨诸塞'],am_mar:['海军陆战队 米勒分队','海军陆战队 卡米克分队','海军陆战队 华盛顿营区分队'],am_rifle:N_(['第1步枪团','第4步枪团'],4,'','连'),
   am_mil:['田纳西 卡罗尔旅1营','田纳西 科菲旅1营','肯塔基 阿代尔旅1营','宾夕法尼亚 芬顿团1营','纽约 斯威夫特旅1营','奥尔良营 普劳谢','有色自由民营 达坎','有色自由民营 拉科斯特','田纳西 卡罗尔旅2营','田纳西 科菲旅2营','肯塔基 阿代尔旅2营','俄亥俄 卡斯旅1营','新奥尔良步枪队 比尔'],
   am_drag:['第1轻龙骑兵团','第2轻龙骑兵团','欣兹的密西西比龙骑兵','第2轻龙骑兵团 鲍尔分队','第1轻龙骑兵团 哈里斯分队'],am_ken:N_(['约翰逊团 第1营','约翰逊团 第2营'],3,'','连'),
   am_art:['陶森炮连','比德尔炮连','里奇炮连','威廉斯炮连','里德炮连'],am_art6:N_(['轻炮兵团'],6,'','连'),am_big:['汉弗莱炮台','尤和贝吕什的海盗炮台','诺里斯水兵炮台','斯波茨炮台','克劳利水兵炮台']}}};
export const VS9={gb:{am:'德拉蒙德中将'}};
export const FAME9={
 nap:[{n:'泰晤士河',y:1813,nat:['am','gb'],field:'farm',g:['威廉·哈里森少将','普罗克特少将'],wx:'dull',no:['am_scott','am_mar','am_big','am_line','br_guard','br_high','br_grey','br_roy','br_rifle'],add:[{am_ken:3,am_mil:2},{br_line:1}],rule:'hold',att:'me'},
  {n:'奇佩瓦',y:1814,nat:['am','gb'],field:'east',g:['温菲尔德·斯科特准将','里亚尔少将'],wx:'sun',no:['am_mar','am_ken','am_big','am_drag','br_guard','br_grey','br_roy','br_rifle'],add:[{am_scott:3,am_art:1},{br_line:1,br_ldr:1}]},
  {n:'兰迪斯巷',y:1814,nat:['am','gb'],field:'west',g:['雅各布·布朗少将','德拉蒙德中将'],wx:'dull',no:['am_mar','am_ken','am_big','br_guard','br_grey','br_roy'],add:[{am_scott:2,am_line:1},{br_art:1,br_line:1}],rule:'hold',att:'me'},
  {n:'新奥尔良',y:1815,nat:['am','gb'],field:'south',g:['安德鲁·杰克逊少将','帕克南中将'],wx:'mist',no:['am_scott','am_ken','br_guard','br_grey','br_roy'],add:[{am_big:2,am_mil:3,am_mar:1},{br_line:2,br_high:1,br_rifle:1}],rule:'hold',att:'foe'}]};
