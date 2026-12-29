// 舰载机编队听玩家指挥：打哪条船、去拦哪群飞机、到哪里巡逻、给谁护航、回来。天上的、甲板上排着队的都能下命令；机库里待命的点了命令就起飞
import {AC,form,choose,night} from './nv_air.js';
const {sin,cos,hypot,atan2,min}=Math;
// 点了巡逻、拦截的，油够飞四十分钟，到时候自己回来
export const FUEL=2400,fuel=(S,F)=>FUEL-(S.t-(F.rdy||F.t0));
const UP=p=>p.st==='fly'||p.st==='way'||p.st==='aim'||p.st==='home'||p.st==='hold',DK=p=>p.st==='q'||p.st==='run';
// 还能执行任务的：轰炸机要有弹，战斗机要有子弹、没受伤
const fit=(F,p)=>(UP(p)||DK(p))&&(F.r==='f'?p.am>1&&!p.dm:p.ld);
export const NOPE={empty:'弹已经投完了，先让它们回舰装弹',dry:'子弹打光了，先让它们回舰补充',land:'这一队正在降落',fuel:'油快用完了，得先回舰',sub:'潜艇潜在水下，飞机打不着',bomber:'轰炸机、鱼雷机打不了天上的飞机，派战斗机去',night:'夜里这种飞机起降不了',deck:'飞行甲板坏了，飞不起来',none:'机库里没有装好弹的'};
const quit=(S,p)=>{if(p.st==='hold'){const w=S.ships[p.hm]?.wg?.wt,i=w?w.indexOf(p):-1;if(i>=0)w.splice(i,1)}p.wt=null;p.gp=0;p.T0=null;p.e&&(p.e.on_=Math.max(0,(p.e.on_||1)-1),p.e=null)};
// 召回一队
export function back(S,F){const w=S.ships[F.s].wg;let n=0;if(F.st==='back')return 0;F.st='back';F.pt=null;F.hunt=null;F.esc=null;for(const p of F.pl){if(p.st==='q'){p.st='gone';w.k[F.r].n++}else if(p.st==='fly'||p.st==='way'||p.st==='aim'){p.st='home';n++}else if(p.st!=='gone')n++}w.q=w.q.filter(q=>q!==F);return n}
// o.t: hit 打船 T · air 拦飞机 G · pat 巡逻 x,z（或跟着船 T） · esc 护航 G · free 自己看着办 · back 回来。返回出动的架数，不行就返回原因
export function order(S,F,o){if(o.t==='back')return back(S,F);const L=F.pl.filter(p=>fit(F,p));if(!L.length)return F.pl.some(p=>UP(p)||DK(p))?F.r==='f'?'dry':'empty':'land';const f=F.r==='f',T=o.T!=null?S.ships[o.T]:null;
 if((o.t==='air'||o.t==='esc')&&!f)return'bomber';if(o.t==='hit'&&T&&(T.dive||T.c.sub&&T.hd_))return'sub';
 if(fuel(S,F)<90)return'fuel';const t0=F.T,wait=F.st==='q'||F.st==='up'&&!F.rdy;F.cap=0;F.pt=null;F.hunt=null;F.esc=null;F.fm='';F.od=1;let st;
 if(o.t==='hit'&&!f){F.T=T.id;st='out'}else if(o.t==='air'){F.hunt=o.G.id;F.T=null;st='hunt'}else if(o.t==='esc'){F.esc=o.G.id;F.T=null;st='esc'}
 else if(o.t==='free'){F.od=0;if(f){F.cap=1;F.T=null;st='cap';F.t0=S.t}else{F.T=choose(S,S.ships[F.s])?.id??null;st='out'}}
 else{/* 战斗机点敌舰：到它外围上空守着，打那里的敌机，不往高射炮上撞 */F.cap=1;F.T=null;F.pt=T?{T:T.id,x:T.x,z:T.z,r:T.side===F.side?1700:3600}:{x:o.x,z:o.z,r:1000};st='cap'}
 for(const p of F.pl)if(p.st==='dive')p.T0=t0;/* 已经扎下去的把这一趟投完 */
 if(!wait){let x=0,y=0,z=0,a=0,b=0,n=0;for(const p of L)if(UP(p)){x+=p.x;y+=p.y;z+=p.z;a+=sin(p.h);b+=cos(p.h);n++;quit(S,p);p.st='fly'}if(n){F.x=x/n;F.y=y/n;F.z=z/n;F.h=atan2(a,b)}F.st=st;for(const p of F.pl)if((p.st==='fly'||p.st==='way'||p.st==='aim')&&!L.includes(p)){quit(S,p);p.st='home'}}
 return L.length}
// 甲板上已经摆好、还没派出去的有几架；太少就不迁就它，从机库里补齐
const ready=(S,w,k)=>{const n=w.dk.filter(e=>e.k===k&&!e.p&&e.st!=='dn'&&e.rt<=S.t).length;return n>3?n:0};
// 机库里的：点了命令就排上甲板。轰炸机一次最多十二架，战斗机八架
export function launch(S,s,r,o){const w=s.wg,k=w?.k[r];if(!k)return'none';if(w.dead||w.shut>S.t||Math.abs(s.list)>=.12)return'deck';if(night(S)&&!AC[k.k].nt)return'night';if(k.n<1)return'none';if(r!=='f'&&(o.t==='air'||o.t==='esc'))return'bomber';const T=o.t==='hit'?S.ships[o.T]:null;if(T&&(T.dive||T.c.sub&&T.hd_))return'sub';const F=form(S,s,r,min(k.n,r==='f'?8:12,ready(S,w,k.k)||12),{});if(!F)return'none';order(S,F,o);s.act=S.t;return F}
// 巡逻点：跟着船的随船走，船没了就守在最后的地方
export const spot=(S,F)=>{const q=F.pt,T=q.T!=null?S.ships[q.T]:null;if(T&&!T.gone){q.x=T.x;q.z=T.z}return q};
