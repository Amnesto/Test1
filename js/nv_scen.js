// 海上遭遇战：地图、布阵、按设置搭出一场仗
import {ALL,NAT,ENS,crewUp,cost} from './nv_fleet.js';
import {NAT as LN} from './data.js';
import {Land} from './nv_land.js';
import {brg} from './nv_data.js';
import {skcmd} from './nv_skai.js';
import {MAPS0,ERAS0} from './nv_maps0.js';
const {sin,cos,min,max,abs,PI,ceil,round,hypot}=Math,D=PI/180,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
// 没有自带漆色的风帆舰按国家和年代上漆
const PT={gb:['gb'],fr:['fy','fy','fr2','fy1'],ge:['geo'],fk:['lou'],rs:['rus']};
export const ERAS=[...ERAS0,'dis','tyw','syw','nap','in','bx'];
// n 名称 y 年份 nat 当年的双方（不在可选国家里的留空） ax 从第一方看第二方的方位 pos 两边各在哪 w 风向风力（节） s 涌浪高、长、来向 bio 地貌 base 水深 land 海岸与浅滩 fm 当年的队形 T 开打的钟点

export const MAPS={...MAPS0,
 dis:[
  {n:'第乌',tw:[[6,46,420,'s'],[352,20,300,'s'],[28,16,260,'v']],ft:[[10,70,'s']],y:1509,nat:['pt',null],ax:10,pos:['外海','港口一侧'],w:[205,9],s:[.7,90,215],T:11,bio:'dry',base:22,land:[{b:4,d:2500,h:26,w:1500,n:420,s:60},{x:-300,z:-2100,r:900,q:3.2,a:92,h:16,w:300,cl:7,n:120,s:50}],tip:'印度西北角的小岛港口。葡萄牙人趁海风冲进来，把埃及和古吉拉特的舰队堵在岸边打光。'},
  {n:'特斯科科湖',tw:[[281,120,620,'s'],[268,50,420,'a'],[95,22,300,'a'],[205,18,260,'a']],py:[-2700,-480],y:1521,nat:['es','az'],lake:1,ax:285,pos:['东岸','城那边'],w:[95,7],s:[.06,14,95],T:9,bio:'mex',base:11,land:[{x:-2600,z:-500,r:900,q:1,h:5,w:300,n:160,s:120},{b:85,d:2600,h:420,w:2600,n:300,s:160,rl:2200},{b:200,d:2900,h:300,w:2400,n:260,s:160,rl:2000}],tip:'墨西哥城四面都是湖。科尔特斯把十三条双桅船拆开运过山，在这里撞翻了成百条独木舟。真的湖更浅，这里挖深了些，好让别的船也开得进来。'},
  {n:'索伦特',tw:[[352,44,340,'b'],[330,16,220,'b'],[186,14,240,'v']],ft:[[4,60,'g']],y:1545,nat:['te','fv'],no:[['te_ark','te_rev'],['fv_gal']],ax:105,pos:['斯皮特黑德，靠朴次茅斯','怀特岛东头'],w:[290,8],s:[.25,38,290],T:9,bio:'kent',base:16,land:[{b:352,d:2700,h:10,w:1400,n:320,s:70},{b:178,d:3300,h:130,w:1800,n:320,s:40,rl:1900}],tip:'法国两百多条船开进怀特岛海峡，桨帆船趁没风先出来打。风一起，「玛丽玫瑰」掉头时翻沉，亨利八世就站在岸上看着。'},
  {n:'勒班陀',tw:[[14,34,320,'w'],[176,18,240,'w']],ft:[[30,58,'s']],y:1571,nat:['es',null],ax:88,pos:['西边，外海','东边，海湾口'],w:[265,6],s:[.25,45,265],T:11.5,bio:'med',base:38,land:[{b:12,d:2700,h:760,w:2300,n:420,s:22,rl:2300},{x:-3600,z:-2900,r:620,q:1.3,h:260,w:420,cl:12,n:90,s:14},{b:172,d:5200,h:380,w:2600,n:300,s:40,rl:2000}],tip:'希腊帕特雷湾口，最后一场桨帆船大决战。北岸是高山，浅滩能掩护侧翼。'},
  {n:'木津川口',tw:[[80,80,620,'j'],[62,46,420,'j'],[100,40,420,'j'],[22,18,260,'v']],y:1578,nat:['jn','jn'],who:['毛利水军','织田水军'],no:[['jn_tek'],[]],ax:80,pos:['大阪湾','河口'],w:[250,6],s:[.18,30,250],T:8,bio:'jp',base:16,land:[{b:78,d:2300,h:10,w:1800,n:380,s:90,g:[[200,260,-700]]},{b:20,d:4700,h:420,w:2400,n:240,s:40,rl:1900}],tip:'大阪本愿寺的补给靠毛利水军从海上送。织田信长的铁甲船堵在河口，第二次就没让他们过去。'},
  {n:'格拉沃利讷',tw:[[150,40,360,'b'],[120,18,300,'b'],[176,16,280,'v']],ft:[[146,90,'b',160]],y:1588,nat:['es','te'],no:[['es_gly'],['te_car']],ax:285,pos:['下风，靠岸一侧','上风，外海'],w:[275,14],s:[.95,85,270],T:9,bio:'flem',base:24,land:[{b:150,d:2700,h:13,w:700,n:200,s:75},{b:150,d:2250,top:-3.2,n:300,l:700,s:60}],tip:'火船冲散无敌舰队的第二天早上，英国人贴近了轰，西班牙船差点被风推上佛兰德的沙洲。'}],
 tyw:[
  {n:'唐斯',tw:[[284,36,320,'b'],[262,20,240,'b']],ft:[[274,56,'g'],[296,56,'g']],y:1639,nat:['nd','sp'],ax:290,pos:['外海一侧','靠英国海岸'],w:[320,10],s:[.4,60,340],T:9,bio:'kent',base:20,land:[{b:283,d:2500,h:42,w:300,cl:26,n:170,s:45},{x:3300,z:300,r:900,q:2.4,a:15,top:-1.2,n:260,l:600,s:55}],tip:'西班牙舰队躲进英国锚地，以为中立水域没人敢动手。特龙普等到凑够船，照打不误。'},
  {n:'科尔贝格海德',tw:[[180,26,300,'b'],[158,14,260,'v'],[104,16,240,'v']],y:1644,nat:['sw',null],ax:70,pos:['西边，基尔湾','东边，费马恩岛'],w:[250,11],s:[.5,50,255],T:10,bio:'balt',base:20,land:[{b:176,d:2900,h:34,w:700,n:260,s:50,cl:6},{x:4100,z:-900,r:1300,q:1.5,a:80,h:16,w:500,n:180,s:50}],tip:'波罗的海西口。丹麦国王克里斯蒂安四世在这里被打瞎一只眼，还站着指挥。'}],
 syw:[
  {n:'拉古什',tw:[[352,24,260,'w'],[18,20,240,'w']],ft:[[6,46,'s']],y:1759,nat:['ge','fk'],ax:285,pos:['东边','西边'],w:[95,11],s:[.8,95,100],T:14,bio:'med',base:40,land:[{b:4,d:2900,h:210,w:2200,cl:34,n:300,s:18,rl:1500}],tip:'博斯科恩追着土伦舰队从直布罗陀打到葡萄牙南岸，在中立国岸边烧掉了海洋号。'},
  {n:'基伯龙湾',tw:[[66,24,300,'g'],[42,16,260,'v'],[92,14,240,'v']],y:1759,nat:['ge','fk'],ax:85,pos:['上风，外海','下风，湾内'],w:[290,21],s:[2.6,130,285],T:14.5,wx:'dull',bio:'bret',base:28,land:[{b:62,d:3300,h:32,w:900,cl:12,n:420,s:36},{x:-1500,z:2300,r:240,q:1.4,h:12,w:120,cl:6,n:70,l:260,s:9},{x:-650,z:3000,r:180,h:8,w:90,cl:5,n:60,l:220,s:8},{x:-3700,z:-1500,r:560,q:2.6,a:140,h:34,w:240,cl:18,n:120,s:16},{x:2100,z:1700,r:420,q:2,top:-3.4,n:160,l:300,s:20}],tip:'十一月的大风里，霍克不要领航员，跟着法国人冲进满是暗礁的海湾。法国入侵英国的计划就此报销。'},
  {n:'什切青潟湖',tw:[[182,26,300,'b'],[352,16,260,'v'],[266,14,240,'v']],y:1759,nat:['px',null],ax:355,pos:['南边，奥得河口','北边'],w:[270,9],s:[.12,18,270],T:10,bio:'balt',base:10,land:[{b:180,d:2700,h:12,w:900,n:320,s:150},{b:350,d:3300,h:38,w:1100,n:380,s:130},{b:268,d:4300,h:14,w:900,n:300,s:150}],tip:'普鲁士用十三条改装商船和小炮船守奥得河口，瑞典划桨舰队把它们一锅端了。真的潟湖平均只有四米深，这里挖深了，大船也能进。'}],
 nap:[
  {n:'阿布基尔湾',tw:[[214,30,300,'s'],[196,16,260,'a']],ft:[[232,70,'s']],y:1798,nat:['gb','fr'],ax:160,pos:['上风，北边','下风，湾内'],w:[340,10],s:[.5,70,340],T:17.5,bio:'dry',base:17,land:[{b:222,d:2600,h:11,w:700,n:300,s:110},{x:-1700,z:-1900,r:330,q:1.8,a:40,h:9,w:140,n:80,l:300,s:60},{b:190,d:3900,h:9,w:900,n:220,s:110}],tip:'法国舰队在埃及岸边一字锚泊，纳尔逊天快黑时到，当晚就打，还派船钻到岸这一侧夹着打。'},
  {n:'特拉法加角',tw:[[84,22,300,'s']],y:1805,nat:['gb','fr'],ax:85,pos:['上风，西边','下风，靠西班牙海岸'],w:[292,7],s:[2.0,150,285],T:11.75,bio:'med',base:60,land:[{b:84,d:5200,h:60,w:1500,cl:12,n:320,s:45,rl:1200}],tip:'西南季风停了，涌浪从大西洋推过来，风轻得船几乎走不动。'}],
 in:[
  {n:'锡诺普',tw:[[296,60,420,'w'],[318,26,300,'w']],ft:[[290,50,'g'],[312,44,'g']],y:1853,nat:['rs',null],ax:290,pos:['外海','港湾里'],w:[95,12],s:[.5,60,90],T:12.5,wx:'dull',bio:'pont',base:30,land:[{b:295,d:2700,h:330,w:2100,n:300,s:20,rl:1500},{x:200,z:-3000,r:1100,q:2.2,a:80,h:150,w:600,cl:14,n:150,s:18}],tip:'纳希莫夫把爆炸弹炮开到五百米内，一个半小时烧光了一支木头分舰队，各国从此都想要铁甲。'},
  {n:'汉普顿锚地',tw:[[344,34,360,'b'],[180,30,380,'b'],[8,18,260,'b']],ft:[[356,130,'g']],y:1862,nat:['us','cs'],ax:225,pos:['门罗堡一侧','诺福克一侧'],w:[60,5],s:[.08,20,60],T:8.5,bio:'flem',base:15,land:[{b:345,d:2500,h:8,w:700,n:260,s:80},{b:178,d:2900,h:7,w:700,n:320,s:90,g:[[-500,420,-1500]]}],tip:'弗吉尼亚号头一天撞沉一条、烧掉一条木壳大船，第二天早上遇见了一只「放在木筏上的奶酪盒子」。'},
  {n:'利萨',tw:[[176,30,280,'w'],[150,16,220,'w']],ft:[[166,44,'s'],[186,40,'s']],y:1866,nat:['ah',null],ax:160,pos:['北边，外海','靠利萨岛'],w:[315,12],s:[.8,70,320],T:10.7,bio:'med',base:60,land:[{b:172,d:3300,h:430,w:1500,cl:22,n:320,s:9,rl:1300}],tip:'特格特霍夫把舰队排成三个楔子，直插意大利的铁甲舰队。烟雾里谁也看不清谁，最后靠船头撞赢。'},
  {n:'下关海峡',tw:[[352,60,460,'j'],[8,26,300,'j'],[172,24,300,'v']],ft:[[343,46,'g'],[358,40,'g'],[14,46,'g']],y:1863,nat:['us','bk'],ax:262,pos:['东口，田野浦外','下关港前'],w:[80,6],s:[.2,30,90],T:10.8,bio:'jp',base:26,land:[{b:355,d:2900,h:210,w:2100,n:320,s:26,rl:1500},{b:172,d:3000,h:360,w:2100,n:300,s:22,rl:1600},{x:-4300,z:900,r:620,q:1.5,a:20,h:110,w:380,cl:14,n:120,s:20}],tip:'长州藩封了海峡，见外国船就打。美国的怀俄明号单舰闯进来，一个钟头打沉两条、打坏一条，还一路顶着岸上炮台的炮火。真海峡最窄处只有六七百米，这里放宽了。'}],
 bx:[
  {n:'大东沟',tw:[[352,18,300,'v'],[8,16,300,'v']],y:1894,nat:['jp','qg'],ax:32,pos:['西南，外海','东北，鸭绿江口'],w:[80,8],s:[.45,60,90],T:12.8,bio:'north',base:26,land:[{b:350,d:7200,h:240,w:2600,n:500,s:75,rl:2000},{x:3900,z:-6200,r:520,q:1.5,h:90,w:300,cl:14,n:100,s:30}],tip:'北洋舰队排成横阵迎上来，联合舰队纵队从阵前穿过去，专打两翼。打了四个半小时，两边都快打光了弹药。'},
  {n:'马尼拉湾',tw:[[178,50,460,'w'],[196,26,320,'v'],[82,60,520,'w']],ft:[[172,80,'g']],y:1898,nat:['uz',null],ax:182,pos:['湾内','靠甲米地'],w:[60,5],s:[.12,25,60],T:5.7,wx:'sun',bio:'trop',base:24,land:[{b:176,d:5200,h:16,w:1500,n:420,s:75},{b:272,d:8200,h:900,w:3200,n:400,s:40,rl:2600},{b:80,d:8600,h:60,w:2600,n:300,s:75}],tip:'杜威天亮前溜进湾口，绕着西班牙舰队来回走了五趟，中间还停下来吃早饭。'},
  {n:'圣地亚哥',tw:[[14,16,240,'w']],ft:[[3,80,'s'],[352,46,'s']],y:1898,nat:['uz',null],ax:5,pos:['外海，封锁线','港口一侧'],w:[120,9],s:[.6,70,130],T:9.6,wx:'sun',bio:'trop',base:60,land:[{b:2,d:4600,h:980,w:4200,cl:24,n:260,s:10,rl:2600}],tip:'西班牙四条巡洋舰挨个冲出港口往西跑，三小时里全被追上，烧着了冲上海滩。'}]};
export const FORM={line:{name:'一字纵列',tip:'一条跟一条，侧面对着敌人。舷侧炮最多，最不容易乱。',old:'一条跟一条。方便赶路和绕到侧面，正面迎敌时后面的船帮不上忙。'},two:{name:'两路纵队',tip:'并排两列直插过去，把对方截成几段。冲的时候挨打，冲进去以后近战占便宜。',old:'并排两列直插过去，穿过敌人的横队再回头撞它的船尾。'},row:{name:'横队',tip:'一字排开，船头朝前。桨帆船和船头炮重的铁甲舰这么打。',old:'一字排开，船头朝前。撞角、弓手都对着敌人，桨船的本行。'},wedge:{name:'楔形',tip:'中间在前、两翼在后，靠撞角和近战撕开口子。'}};
export const DIST={near:[.62,'近'],std:[1,'标准'],far:[1.5,'远']},WIND={map:[0,'照当年'],lt:[5,'微风'],mid:[10,'和风'],hi:[17,'劲风']},SKY={map:'照当年',sun:'晴天',clear:'多云',dull:'阴天',mist:'薄雾'};
const SEP={bz:1000,ia:1000,gp:1100,rr:1100,re:1100,em:1100,hm:1150,lm:1200,dis:1500,tyw:1900,syw:2200,nap:2300,in:2700,bx:6200},RAD={bz:2900,ia:2900,gp:3000,rr:3000,re:3000,em:3000,hm:3100,lm:3200,dis:3300,tyw:3900,syw:4500,nap:4700,in:5000,bx:9000};
export const yr=y=>y<0?'前'+-y:''+y;
export const mapOf=c=>MAPS[c.era].find(m=>m.n===c.map)||MAPS[c.era][0];
// 自动选队形
export function autoF(n,A){const L=Object.keys(A);let oar=0,all=0;for(const k of L){const c=ALL[k],w=A[k]*(c.pack||1)*c.L;all+=w;if(c.prop!=='sail'&&c.prop!=='steam')oar+=w}if(oar>all*.55)return'row';return{gb:'two',ah:'wedge',qg:'wedge',az:'row',jn:'row'}[n]||'line'}
const lite=h=>{const q=parseInt(h.slice(1),16),f=v=>round(v+(255-v)*.45);return`rgb(${f(q>>16)},${f(q>>8&255)},${f(q&255)})`};
const RN=s=>()=>{s=Math.imul(s^s>>>15,1|s);s=s+Math.imul(s^s>>>7,61|s)^s;return((s^s>>>14)>>>0)/4294967296};
let LC=null;
const landOf=(m,era)=>{const k=era+m.n;if(LC?.k!==k)LC={k,l:new Land({p:m.land,base:m.base,seed:m.y},RAD[era])};return LC.l};
// 一支舰队的站位：u 横向（面朝敌人时的右手边为负） v 朝前
function array(L,f,era){const tb=L.filter(s=>ALL[s.cls].tb),B=L.filter(s=>!ALL[s.cls].tb),c=s=>ALL[s.cls],O=[],small=c(B[0]||L[0]).prop==='oar'||c(B[0]||L[0]).prop==='mix';const big=B.length?max(...B.map(s=>s.cost)):0;let di=0;const div=[];
 // 轻快船不进战列
 const ln=B.filter(s=>!(['syw','nap'].includes(era)&&(c(s).d<2||c(s).fam)&&s.cost<big*.5&&big>=600)),aux=B.filter(s=>!ln.includes(s));
 if(f==='line'){const G=max(1,ceil(ln.length/9)),gp=s=>c(s).L*1.75+34;let tot=0;for(const s of ln)tot+=gp(s);/* 旗舰放在第一队中间偏前 */const A=ln.slice(1);A.splice(min(A.length,ln.length>4?2:ln.length>2?1:0),0,ln[0]);let u=tot/2;A.forEach((s,i)=>{const g=min(G-1,i*G/A.length|0);O.push({s,u:u-gp(s)/2,v:0,div:g,li:i,fm:'line',turn:1});u-=gp(s)});for(let i=0;i<G;i++)div.push(G>1?['前队','中队','后队'][G===2&&i?2:i]:'主队');di=G}
 else if(f==='two'){const A=[[],[]];ln.forEach((s,i)=>A[i%2].push(s));A.forEach((Q,g)=>{let v=0;Q.forEach((s,i)=>{O.push({s,u:(g?-1:1)*(c(s).L*3.4+110),v:-v,div:g,li:i,fm:'two'});v+=c(s).L*1.9+36})});div.push('右路纵队','左路纵队');if(!A[1].length)div.pop();di=div.length}
 else{const w=f==='wedge',sp=small?max(...ln.map(s=>c(s).B))*2.1+(small?16:60):max(...ln.map(s=>c(s).L),30)*(era==='bx'?2.6:1.9),per=small?16:w?99:12;ln.forEach((s,i)=>{const r=i/per|0,j=i%per,n=min(per,ln.length-r*per),k=(j+1>>1)*(j&1?1:-1);O.push({s,u:k*sp+(n%2?0:-sp/2)*0,v:-r*max(50,c(s).L*2.2)-(w?abs(k)*sp*.55:abs(k)*2),div:min(2,r),li:i,fm:w?'wedge':'row'})});const R_=max(1,ceil(ln.length/per));for(let i=0;i<min(3,R_);i++)div.push(w?'楔形阵':['第一排','第二排','第三排'][i]);di=div.length}
 const back=min(0,...O.map(o=>o.v));if(aux.length){aux.forEach((s,i)=>O.push({s,u:((i+1>>1)*(i&1?1:-1))*(c(s).L*3+60),v:back-420,div:di,li:i,fm:'free',aux:1}));div.push('轻快船');di++}
 if(tb.length){tb.forEach((s,i)=>O.push({s,u:((i+1>>1)*(i&1?1:-1))*90,v:back-500,div:di,li:i,fm:'free'}));div.push('鱼雷艇')}return{O,div}}
export function scen(c){const m=mapOf(c),era=c.era,R=RAD[era],R0=RN(c.seed||m.y),sep=SEP[era]*(DIST[c.dist]||DIST.std)[0],kn=(WIND[c.wind]||WIND.map)[0]||m.w[1],sw=kn/m.w[1],wx=c.wx&&c.wx!=='map'?c.wx:m.wx||'clear',ld=landOf(m,era);const fw=[[sin(m.ax*D),-cos(m.ax*D)],[-sin(m.ax*D),cos(m.ax*D)]],wf=brg(m.w[0]);const sides=[],all=[];
 for(const k of[0,1]){const i=k===c.me?0:1,n=c.nat[i],A=c.army[i],L=crewUp(A,n,R0).sort((a,b)=>b.cost-a.cost),f=c.fm?.[i]&&c.fm[i]!=='auto'?c.fm[i]:autoF(n,A),N=NAT[n],Ln=LN[n],same=c.nat[0]===c.nat[1]&&i===1;const{O,div}=L.length?array(L,f,era):{O:[],div:[]};const[fx,fz]=fw[k],rx=-fz,rz=fx;/* 左手边 */const cx=-fx*sep/2,cz=-fz*sep/2,h0=Math.atan2(fx,fz);
  const mir=c.nat[0]===c.nat[1],W=mir&&m.who&&m.nat[0]===n?m.who[k]:!mir&&m.nm&&m.nat[k]===n&&(m.nat[1-k]==null||m.nat[1-k]===c.nat[1-i])?m.nm[k]||'':'',en=W&&m.fg?.[k]||ENS[n],sh=W?W.replace(/舰队$|水军$|军$/,''):same?'敌方'+Ln.short:Ln.short;sides.push({name:W||sh+'舰队',short:sh,css:same?'#8a6420':Ln.css,l:lite(same?'#b98a34':Ln.css),div,nat:n,f});
  /* 纵列开场就侧着走：挑不顶风、朝着开阔水面的那一头 */let dir=1;if(f==='line'&&O.length){const v=e=>{const h=wrap(h0+e*1.05);let q=abs(wrap(h-wf))<1.2?3:0;for(const d of[400,900])q+=ld.dep(cx+sin(h)*d,cz+cos(h)*d)<11?1:0;return q};dir=v(1)<=v(-1)?1:-1}
  for(const o of O){const s=o.s,C=ALL[s.cls],u=o.turn?-o.u*dir:o.u;let x=cx-rx*u+fx*o.v,z=cz-rz*u+fz*o.v,h=o.turn?wrap(h0+dir*1.05):h0;if(C.prop==='sail'&&abs(wrap(h-wf))<1.22)h=wrap(wf+(wrap(h-wf)<0?-1:1)*1.25);/* 站在浅水或岸上：朝战场中间挪 */for(let q=0;q<40&&ld.dep(x,z)<C.dr*1.5+1;q++){x*=.94;z*=.94}
   const sk=N.sk*(.94+.12*R0()),wl=N.wl*(.94+.12*R0());all.push({...s,side:k,nat:n,x,z,h,div:o.div,li:o.li,fm:o.fm==='free'?'free':f==='row'||f==='wedge'?f:f==='two'?'two':'line',aux:o.aux,k:'line',g:C.g||0,cap:'',crew:max(6,round(C.crew*(.95+.08*R0()))),sk,will:wl,pt:C.pt||PT[n]?.[all.length%PT[n].length],ens:en,v:min(2,C.prop==='steam'?C.vk*.3:C.kt?C.kt*.25:.9),fh:Math.atan2(-fx,-fz)})}
  const q=all.filter(s=>s.side===k).sort((a,b)=>b.cost-a.cost)[0];if(q){q.adm=true;q.flag=en==='-'?null:'a:'+en;q.at=1}}
 const T=c.time===0?1e9:(c.time||40)*60;return{id:'sk',era,title:m.n+' '+yr(m.y),date:'',map:m,cfg:c,sides,t0:m.T*3600,t1:1e9,T,wx,vis:wx==='mist'?(era==='bx'?2600:1100):0,wind:{from:m.w[0],kn},swell:{from:m.s[2],h:m.s[0]*max(.5,min(1.7,sw)),L:m.s[1]},R,land:ld,bio:m.bio,sep,cmd:skcmd,ships:()=>all}}
