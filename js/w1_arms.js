// 一战的兵器。每个人手里拿什么由这里定；命中、压制、装填都按单兵算。纯数据。
// r 有效射程(米) · c 两次击发隔多久(秒) · mag 弹仓能打几次 · ml 换弹(秒) · nb 一次击发掷几回命中 · p 贴脸命中 · L 命中随距离衰减 · q 底数 · sp 每次击发给对方多少压制 · mv 走着能打
import {ARM2,BURST2,RG2,HG2,NW2,VEH2,AIR2} from './w2_arms.js';import {ARM3,BURST3,RG3,HG3,NW3,VEH3,AIR3} from './w3_arms.js';
const rif=(o)=>({t:'rif',r:380,c:4.6,mag:5,ml:3.2,nb:1,p:.46,L:140,q:.022,sp:1.5,snd:'rif',...o});
export const ARM={
 // 步枪
 smle:rif({n:'李-恩菲尔德短步枪',c:3.7,mag:10,ml:5}),leb:rif({n:'勒贝尔步枪',c:4.8,mag:8,ml:8}),ber:rif({n:'贝蒂埃步枪',c:4.6,mag:5,ml:3.6}),g98:rif({n:'毛瑟 98 步枪',c:4.4,mag:5,ml:3.2,p:.48,L:150}),k98:rif({n:'98a 卡宾枪',c:4.1,mag:5,ml:3.2,r:330}),
 m17:rif({n:'M1917 恩菲尔德',c:4.1,mag:5,ml:3.2,p:.47,L:148}),m03:rif({n:'春田 M1903',c:4.0,mag:5,ml:3.0,p:.52,L:165}),car:rif({n:'卡尔卡诺 91 步枪',c:4.5,mag:6,ml:3.2,L:130}),mos:rif({n:'莫辛-纳甘',c:4.8,mag:5,ml:3.4}),m95:rif({n:'曼利夏 M95',c:3.9,mag:5,ml:3.0}),
 snp:rif({n:'狙击步枪',r:620,c:6.5,mag:5,ml:4,p:.92,L:480,q:.06,sp:5,snd:'snp'}),
 atr:rif({n:'13 毫米反坦克步枪',r:420,c:9,mag:1,ml:4,p:.6,L:260,sp:4,snd:'atr',ap:22}),
 // 轻机枪
 lew:{t:'lmg',n:'刘易斯机枪',r:420,c:1.5,mag:9,ml:5.5,nb:3,p:.27,L:170,q:.012,sp:4.2,snd:'lew'},
 cha:{t:'lmg',n:'绍沙机枪',r:340,c:2.2,mag:4,ml:5,nb:2,p:.25,L:130,q:.010,sp:3.2,snd:'cha',jam:.05,mv:.3},
 m08:{t:'lmg',n:'MG 08/15',r:450,c:1.6,mag:16,ml:9,nb:3,p:.27,L:185,q:.012,sp:4.6,snd:'m08',set:1.6},
 bar:{t:'lmg',n:'勃朗宁自动步枪',r:360,c:1.4,mag:4,ml:3.4,nb:2,p:.33,L:150,q:.012,sp:3.4,snd:'bar',mv:.35},
 mad:{t:'lmg',n:'麦德森机枪',r:400,c:1.6,mag:6,ml:4.5,nb:3,p:.26,L:160,q:.012,sp:4,snd:'cha'},
 szl:{t:'lmg',n:'施瓦茨洛泽轻架机枪',r:440,c:1.8,mag:16,ml:9,nb:3,p:.26,L:180,q:.012,sp:4.4,snd:'m08',set:1.8},
 // 冲锋枪、霰弹枪、手枪、火焰喷射器
 mp18:{t:'smg',n:'MP 18 冲锋枪',r:110,c:.8,mag:8,ml:4.2,nb:2,p:.40,L:42,q:.004,sp:2.6,snd:'mp',mv:.6},
 vil:{t:'smg',n:'维拉·佩罗萨冲锋枪',r:130,c:.7,mag:3,ml:3.4,nb:3,p:.34,L:46,q:.004,sp:4,snd:'vil',mv:.4},
 sho:{t:'smg',n:'温彻斯特 M97 堑壕枪',r:50,c:1.3,mag:6,ml:6,nb:3,p:.62,L:20,q:0,sp:3,snd:'sho',mv:.7},
 pst:{t:'pst',n:'手枪',r:45,c:1.3,mag:7,ml:3,nb:1,p:.36,L:20,q:0,sp:.8,snd:'pst',mv:.6},
 flm:{t:'flm',n:'火焰喷射器',r:26,c:2.4,mag:7,ml:30,nb:0,p:0,L:1,q:0,sp:26,snd:'flm',mv:.3}};
// 一次点射打几发、隔多久：画面上的枪口焰和声音都照这个来
export const BURST={lew:[4,.11],cha:[2,.23],m08:[4,.115],bar:[3,.11],mp:[4,.12],vil:[8,.042],hmg:[5,.115]};
// 枪榴弹：配发射器的步枪手。r 最近最远 · m 每人身上带几发（1916 年索姆河的英军榴弹班，枪榴弹手两人一组带 20 发），打完就没了
export const RG={gb:{n:'米尔斯枪榴弹',r:[55,185],c:9,R:4.2,k:.5,m:10},fr:{n:'VB 枪榴弹',r:[60,170],c:8,R:4,k:.48,m:10},de:{n:'枪榴弹 1914',r:[60,180],c:10,R:4,k:.48,m:8},us:{n:'VB 枪榴弹',r:[60,170],c:8.5,R:4,k:.48,m:10},it:{n:'贝尔托内枪榴弹',r:[60,170],c:10,R:4,k:.45,m:8},ru:{n:'季亚科诺夫枪榴弹',r:[60,170],c:10,R:4,k:.45,m:8},ah:{n:'M16 枪榴弹',r:[60,170],c:10,R:4,k:.45,m:8}};
// 手榴弹（每人带几颗写在兵种的 gr 里，扔完为止）：投多远、引信、半径、杀伤
export const HG={gb:{n:'米尔斯手榴弹',s:'mills',r:30,R:5.2,k:.60},fr:{n:'F1 手榴弹',s:'f1',r:30,R:5,k:.58},de:{n:'长柄手榴弹',s:'stk',r:38,R:4.4,k:.52},us:{n:'Mk II 手榴弹',s:'mills',r:32,R:5.2,k:.60},it:{n:'泰夫诺手榴弹',s:'oto',r:34,R:4.2,k:.48},ru:{n:'诺维茨基手榴弹',s:'rg14',r:30,R:4.8,k:.54},ah:{n:'长柄手榴弹',s:'stk',r:36,R:4.4,k:.52}};
export const NW={wb:'gb',wf:'fr',wd:'de',wu:'us',wi:'it',wr:'ru',wa:'ah'};
// 载具。len 长 wid 宽 hgt 高(米) · arm 装甲 [正,侧,后] 毫米 · v 平路 vr 烂地(米/秒) · tr 能越多宽的壕 · turn 每秒转多少弧度 · hp · crew 车组
// 武器 w：k 枪炮 · p 车上位置(右,上,前) · a 朝向 · h 射界一半 · tur 在炮塔上
const MG=(p,a,h,o)=>({k:'mg',p,a,h,r:420,c:1.5,nb:4,q:.20,...o}),PI=Math.PI;
export const VEH={
 mk5:{len:8.06,wid:3.95,hgt:2.64,arm:[14,12,8],v:2.05,vr:1.45,tr:3.3,turn:.20,hp:100,crew:8,wt:29,trk:1,w:[{k:'gun',cal:57,p:[1.9,1.25,.9],a:.55,h:.95,r:620,c:4.2,he:.28},{k:'gun',cal:57,p:[-1.9,1.25,.9],a:-.55,h:.95,r:620,c:4.2,he:.28},MG([0,1.75,2.6],0,.5),MG([1.8,1.3,-.9],1.6,.7),MG([-1.8,1.3,-.9],-1.6,.7)]},
 mk5f:{len:8.06,wid:3.2,hgt:2.64,arm:[14,12,8],v:2.05,vr:1.45,tr:3.3,turn:.20,hp:100,crew:8,wt:28,trk:1,w:[MG([0,1.75,2.6],0,.5),MG([1.5,1.3,1.2],.7,.8),MG([-1.5,1.3,1.2],-.7,.8),MG([1.5,1.3,-.5],1.7,.7),MG([-1.5,1.3,-.5],-1.7,.7)]},
 whi:{len:6.1,wid:2.62,hgt:2.75,arm:[14,12,8],v:3.6,vr:2.3,tr:2.2,turn:.34,hp:70,crew:3,wt:14,trk:1,w:[MG([0,2.0,-.6],0,.9),MG([.7,2.0,-1.4],1.4,.8),MG([-.7,2.0,-1.4],-1.4,.8)]},
 ft:{len:5.0,wid:1.74,hgt:2.14,arm:[16,16,16],v:2.15,vr:1.55,tr:1.9,turn:.55,hp:62,crew:2,wt:6.5,trk:1,w:[{k:'gun',cal:37,p:[0,1.75,.55],a:0,h:3.2,r:520,c:5,he:.08,tur:1}]},
 ftm:{len:5.0,wid:1.74,hgt:2.14,arm:[16,16,16],v:2.15,vr:1.55,tr:1.9,turn:.55,hp:62,crew:2,wt:6.5,trk:1,w:[MG([0,1.75,.55],0,3.2,{tur:1})]},
 sch:{len:6.32,wid:2.05,hgt:2.3,arm:[11.5,11.5,8],v:2.1,vr:1.1,tr:1.8,turn:.24,hp:76,crew:6,wt:13.6,trk:1,w:[{k:'gun',cal:75,p:[-.95,1.2,1.75],a:-.25,h:.45,r:480,c:6.5,he:.7},MG([1.0,1.45,-.3],1.5,.8),MG([-1.0,1.45,-.3],-1.5,.8)]},
 a7v:{len:7.34,wid:3.1,hgt:3.3,arm:[30,20,20],v:3.0,vr:1.2,tr:2.0,turn:.18,hp:118,crew:18,wt:33,trk:1,w:[{k:'gun',cal:57,p:[0,1.7,3.6],a:0,h:.78,r:620,c:4.2,he:.28},MG([1.55,1.75,1.3],1.5,.75),MG([1.55,1.75,-1.3],1.6,.75),MG([-1.55,1.75,1.3],-1.5,.75),MG([-1.55,1.75,-1.3],-1.6,.75),MG([0,1.75,-3.5],3.14,.7)]},
 lan:{len:5.4,wid:1.82,hgt:2.8,arm:[9,7,6],v:8.5,vr:2.1,tr:.5,turn:.42,hp:42,crew:6,wt:3.7,whl:1,w:[MG([.22,1.95,.4],0,3.2,{tur:1}),MG([-.22,1.95,.4],0,3.2,{tur:1})]},
 aus:{len:4.9,wid:1.95,hgt:2.4,arm:[7.5,7.5,6],v:8.5,vr:2.0,tr:.5,turn:.42,hp:42,crew:5,wt:5.2,whl:1,w:[MG([-.5,2.05,-.1],-.3,2.2,{tur:1}),MG([.5,2.05,-1.15],.3,2.2,{tur:2})]},
 jun:{len:5.6,wid:1.9,hgt:2.3,arm:[7,7,5],v:6.0,vr:1.6,tr:.5,turn:.36,hp:42,crew:5,wt:3,whl:1,w:[MG([0,1.5,1.0],0,.6),MG([.9,1.5,-.6],1.5,.9),MG([-.9,1.5,-.6],-1.5,.9)]}};
// 飞机。v 米/秒 · hp · gun 机枪几挺、子弹够打几秒 · bomb [公斤, 几枚] · turn 每秒弧度 · span 翼展
export const AIR={
 cam:{n:'索普威思“骆驼”',v:46,hp:22,gun:2,am:17,bomb:[11,4],turn:.42,span:8.5,len:5.7,seat:1},
 dh4:{n:'德·哈维兰 DH.4',v:46,hp:32,gun:1,am:10,bomb:[51,4],turn:.26,span:12.9,len:9.35,seat:2,bm:1},
 spa:{n:'斯帕德 S.XIII',v:52,hp:26,gun:2,am:15,bomb:[11,2],turn:.36,span:8.1,len:6.25,seat:1},
 bre:{n:'布雷盖 14 B2',v:46,hp:38,gun:1,am:10,bomb:[10,24],turn:.25,span:14.4,len:8.9,seat:2,bm:1},
 dva:{n:'福克 D.VII',v:48,hp:28,gun:2,am:18,bomb:0,turn:.40,span:8.9,len:7,seat:1},
 hal:{n:'哈尔伯施塔特 CL.II',v:42,hp:34,gun:2,am:20,bomb:[8,8],turn:.34,span:10.8,len:7.3,seat:2,bm:1,low:1},
 dhu:{n:'DH-4“自由”',v:48,hp:32,gun:2,am:12,bomb:[51,4],turn:.26,span:12.9,len:9.35,seat:2,bm:1},
 han:{n:'安里奥 HD.1',v:46,hp:22,gun:1,am:18,bomb:[10,2],turn:.42,span:8.7,len:5.9,seat:1},
 cap:{n:'卡普罗尼 Ca.3',v:36,hp:70,gun:1,am:10,bomb:[40,10],turn:.16,span:22.2,len:11,seat:4,bm:1,big:1},
 nie:{n:'纽波特 17',v:43,hp:20,gun:1,am:18,bomb:[10,2],turn:.42,span:8.2,len:5.8,seat:1},
 ily:{n:'伊利亚·穆罗梅茨',v:30,hp:90,gun:2,am:12,bomb:[40,10],turn:.13,span:30.9,len:17.5,seat:5,bm:1,big:1},
 alb:{n:'信天翁 D.III（奥地利造）',v:47,hp:26,gun:2,am:17,bomb:[10,2],turn:.38,span:9,len:7.35,seat:1},
 bra:{n:'汉莎-勃兰登堡 C.I',v:38,hp:34,gun:2,am:12,bomb:[20,5],turn:.27,span:12.25,len:8.45,seat:2,bm:1}};
for(const[a,b]of[[ARM,ARM2],[BURST,BURST2],[RG,RG2],[HG,HG2],[NW,NW2],[VEH,VEH2],[AIR,AIR2],[ARM,ARM3],[BURST,BURST3],[RG,RG3],[HG,HG3],[NW,NW3],[VEH,VEH3],[AIR,AIR3]])Object.assign(a,b);
for(const k in ARM)ARM[k].key=k;
export const armOf=(K,j)=>ARM[K.sq?.[j%K.sq.length]]||ARM[K.arm||'pst'];
// 车里坐的人用哪个兵种的模型：坦克兵；卡车、半履带车上是步兵或炮兵
export const AAV=new Set(['m16','sdk7','gaz','t94a','dov','laf','frd','rap','sp65']);
export const crewKd=(k,vk)=>{const p=k.slice(0,2);return vk==='car'?'xb_rif':vk==='s251'?'xd_rif':AAV.has(vk)||p==='wi'||p==='wa'?p+'_crw':p+'_tnk'};
