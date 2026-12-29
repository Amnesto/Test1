// 第一次世界大战的海战：炮弹要飞十几秒、驱逐舰幕和鱼雷攻击、躲鱼雷、烟幕、潜艇、鱼雷快艇
import {shell,hole} from './nv_dmg.js';import * as AIR from './nv_air.js';import * as WING from './nv_wing.js';
const {sin,cos,min,max,abs,hypot,PI,sqrt,atan2,sign}=Math,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},cl=(x,a,b)=>x<a?a:x>b?b:x;
const KN=.5144,small=c=>c.tb||c.sub,capital=c=>!small(c)&&(c.ar?.b||0)>=330,crip=e=>e.eng<.3||e.hp<e.hp0*.12;
// 各级炮战想站多远：主炮够得着、又打得穿的地方
export function gapOf(s){const c=s.c;return s.gap_??=c.dd?2400:c.sub?1200:c.mas?600:min(s.N.gap,max(2500,.60*max(0,...c.mg.map(g=>s.S.mt_(g).rg))))}
// ---------- 炮弹 ----------
// 飞行时间（按全场两倍速）：大口径一万米约十七秒
export const tof=(G,r)=>r/G.v*(1+.35*r/G.dg);
export function salvo(S,s,m,T,r,p){const G=m.G,t=tof(G,r)/S.GN;S.fly.push({t:S.t+t,s:s.id,m,T:T.id,n:m.up,p,r,h:T.h});S.ev.push({k:'mf',s:s.id,m:m.g.i,T:T.id,r,n:m.up,tof:t,cal:G.cal,w:G.w,qf:!!G.qf})}
function land(S,f){const T=S.ships[f.T],s=S.ships[f.s],G=f.m.G,out=[],to=atan2(T.x-s.x,T.z-s.z),tsd=sin(wrap(to+PI-T.h))>0?0:1,asp=abs(sin(wrap(T.h-to))),live=!T.gone&&!(T.sink>.6)&&!T.dive;/* 炮弹在路上的时候目标转了舵，就落在它本来要去的地方 */const p=live?f.p*(1-min(.75,abs(wrap(T.h-f.h))*1.2)):0;let k=0;for(let i=0;i<f.n;i++){const o={hit:0,z:(S.R()-.5)*.92,q:S.R()};if(S.R()<p){o.hit=1;k++;o.pn=shell(S,s,T,G,f.r,asp,tsd,false,o)}out.push(o)}
 /* 至近弹：水下震裂船壳，小船最怕 */if(live&&!k&&G.cal>=200&&T.c.L<110&&S.R()<.10)hole(S,T,(S.R()-.5)*.8,-.6,.05,tsd);S.ev.push({k:'ml',s:s.id,m:f.m.g.i,T:T.id,r:f.r,out,tsd,w:G.w,cal:G.cal,qf:!!G.qf,he:G.he})}
// ---------- 烟幕 ----------
const life=210;
export function fogged(S,a,b){const L=S.scr;if(!L.length)return false;const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)||1;let n=0;for(const q of L){const t=((q.x-a.x)*dx+(q.z-a.z)*dz)/d;if(t<150||t>d+60)continue;if(abs((q.x-a.x)*dz-(q.z-a.z)*dx)/d<q.r&&++n>1)return true}return false}
// ---------- 每步 ----------
export function init(S){S.fly=[];S.scr=[];S.dcs=[];S.fogged=(a,b)=>fogged(S,a,b);for(const s of S.ships){if(s.c.sub){s.dive=1;s.spT=-1}s.dcn=dcMax(S.E,s);s.tor=s.c.tor?s.c.tor:0;if(!small(s.c))s.tor=min(S.E.w2?8:4,s.tor);else if(s.N.rlt&&s.c.dd)s.tor*=2/* 日本驱逐舰带着备用雷，二十分钟就能重装 */}S.wwP=[0,1].map(()=>({at:0,c0:0}));AIR.init(S)}
// 敌人看不见的潜艇
export const hid=(S,e)=>e.dive>0&&!(e.spT>S.t);
export function step(S,dt){AIR.step(S,dt);if(S.fly.length){let j=0;for(const f of S.fly)if(f.t<=S.t)land(S,f);else S.fly[j++]=f;S.fly.length=j}
 if(S.tick%16===0){const w=S.wind,a=(w.from+180)*PI/180,k=w.kn*KN*.8*S.MV*.25*16,x=sin(a)*k,z=-cos(a)*k;for(const q of S.scr){q.x+=x;q.z+=z;q.r=min(190,q.r+7)}if(S.scr.length&&S.scr[0].t<S.t-life)S.scr=S.scr.filter(q=>q.t>S.t-life);for(const s of S.ships)if(s.smo>S.t&&S.ok(s)&&s.eng>.15)S.scr.push({x:s.x-sin(s.h)*s.c.L*.5,z:s.z-cos(s.h)*s.c.L*.5,r:70,t:S.t,id:S.scn=(S.scn||0)+1})}
 for(const q of S.dcs)if(!q.dn&&q.t<=S.t){q.dn=1;S.ev.push({k:'dc',x:q.x,z:q.z});const T=S.ships[q.T],d=hypot(T.x-q.x,T.z-q.z,q.y||0);if(!T.gone&&T.dive&&d<42){/* 贴着炸能把耐压壳压裂，远一点就是震碎灯泡、渗水 */const k=d<12?.56:d<24?.19:.06;T.hp-=T.hp0*k*(.7+.6*S.R());if(S.R()<(d<12?.8:d<24?.28:.05))hole(S,T,(S.R()-.5)*.7,-1,d<12?.28:.05,S.R()<.5?0:1);S.hurt(T,S.pois(d<12?3:d<24?1:.2),S.ships[q.s]);T.act=S.t}}
 if(S.dcs.length>120)S.dcs=S.dcs.filter(q=>!q.dn)}
// ---------- 鱼雷 ----------
// 发射：驱逐舰横过来放扇面，潜艇对准了放两条，快艇贴上去放
export function torps(S,s,dt){const c=s.c;if(!s.tor||S.t<s.torT||s.dive>1)return;const o=s.ord,w2=S.E.w2,D=c.sub?w2?s.tc?2700:1900:1500:c.mas?850:c.dd?(s.tdist||5200):6500*(w2?s.N.td||1:1);let b=null;for(const q of s.near){if(q.d>D)break;const e=q.e;if(!S.ok(e)||small(e.c)&&!(c.dd&&q.d<900&&e.c.dd)||e.dive)continue;if(o.t==='torp'&&o.T!=null&&o.T!==e.id&&S.ships[o.T]&&S.ok(S.ships[o.T])&&q.d>1500)continue;if(q.d<(c.mas?120:320))continue;b=q;break}if(!b)return;
 const T=b.e,N=s.N,fast=b.d<1900,v=(w2?fast?s.N.tv1||22:s.N.tv||16.5:fast?19:14.5)*S.MV,run=fast?3600:(N.tr||6000);let t=b.d/v,X=T.x,Z=T.z;for(let i=0;i<3;i++){X=T.x+(T.vx||0)*t;Z=T.z+(T.vz||0)*t;t=hypot(X-s.x,Z-s.z)/v}const a=atan2(X-s.x,Z-s.z),d=hypot(X-s.x,Z-s.z),rel=abs(wrap(a-s.h));if(d>run*.86)return;if(c.sub&&w2?rel>.9:c.sub||c.mas?rel>.22:c.dd?rel<.75||rel>2.4:abs(rel-PI/2)>.5)return;
 for(const q of S.ships)if(q!==s&&q.side===s.side&&S.ok(q)&&!q.dive){const u=(q.x-s.x)*sin(a)+(q.z-s.z)*cos(a);if(u>0&&u<min(d,2600)&&abs((q.x-s.x)*cos(a)-(q.z-s.z)*sin(a))<q.c.L*.6+u*.05)return}
 const n=min(s.tor,c.sub?w2?4:2:c.mas?2:c.dd?max(2,Math.ceil(c.tor/2)):w2?4:1),sp=c.dd?.030:.014,e=(S.R()+S.R()-1)*(c.sub?.035:.055)*(1.6-s.sk);s.tor-=n;s.torT=S.t+(c.sub?260:c.mas?20:c.dd?40:150)/S.GN;for(let i=0;i<n;i++){const h=a+e+(i-(n-1)/2)*sp;S.tps.push({x:s.x+sin(s.h)*(c.sub?c.L*.5:0)+sin(h)*8,z:s.z+cos(s.h)*(c.sub?c.L*.5:0)+cos(h)*8,h,v,rg:run,t:-(i*1.2)/S.GN,side:s.side,by:s.id,id:++S.tpn,ww:1,d0:d,wh:N.wh,tq:N.tq,ox:N.rlt&&!c.sub?1:0})}
 s.act=S.t;s.trf=S.t;S.say({k:'torp',u:s.id,n});if(s.pl||!c.sub)if(S.t-(S.torM_?.[s.side]??-99)>12){(S.torM_??=[-99,-99])[s.side]=S.t;S.say({k:'msg',s:`${s.nh}放出${n>1?['','','两','三','四'][n]||n:'一'}条鱼雷`,u:s.id,side:s.side})}if(c.sub)s.evS=S.t+260/S.MV}
// 有鱼雷冲过来：瞭望哨看见气泡，顺着雷迹转舵
export function evade(S,s){if(!dodge(S,s)&&s.evB>S.t)AIR.jink(S,s)}
function dodge(S,s){if(s.evT>S.t){s.want=s.evA;s.sail='full';s.thr=1;return true}if(!S.tps.length||s.c.sub&&s.dive||s.eng<.15||s.rudT>S.t)return false;const T0=(s.c.dr||5)<4.2&&!s.c.dd;if(T0)return false;for(const p of S.tps){if(p.side===s.side||p.t<0)continue;const dx=p.x-s.x,dz=p.z-s.z,d=hypot(dx,dz);if(d>1700)continue;const rx=sin(p.h)*p.v-(s.vx||0),rz=cos(p.h)*p.v-(s.vz||0),vv=rx*rx+rz*rz,tc=-(dx*rx+dz*rz)/vv;if(tc<=0||tc>75)continue;const ms=hypot(dx+rx*tc,dz+rz*tc);if(ms>s.c.L*.55+70)continue;const K=p.seen??={};if(K[s.id]===undefined)K[s.id]=S.R()<(p.d0<1000&&!p.ac?.40:s.c.dd?.9:.78)*(.6+.4*s.sk)*(p.ox?.5:1)/* 氧气鱼雷几乎没有气泡 */?1:0;if(!K[s.id])continue;const a=abs(wrap(p.h-s.h)),h=a<PI/2?p.h:wrap(p.h+PI);s.evA=h;s.evT=S.t+min(26,tc+3);s.want=h;s.sail='full';s.thr=1;s.act=S.t;if(s.c.L>120&&S.t-(s.evM||-99)>90){s.evM=S.t;S.say({k:'msg',s:`${s.nh}看见雷迹，转舵躲避`,u:s.id,side:s.side,lo:1})}return true}return false}
// ---------- 舰长 ----------
const at=(s,x,z)=>atan2(x-s.x,z-s.z);
// 去某个跟着船队走的位置
function station(S,s,L,ahead,side,h){const X=L.x+sin(h)*ahead+cos(h)*side,Z=L.z+cos(h)*ahead-sin(h)*side,d=hypot(X-s.x,Z-s.z),own=(s.dive?s.c.vs:s.c.vk)*KN*S.MV,a=(X-s.x)*sin(h)+(Z-s.z)*cos(h);if(d>900){s.want=at(s,X+(L.vx||0)*30,Z+(L.vz||0)*30);s.sail='full';s.thr=1}else{const b=(X-s.x)*cos(h)-(Z-s.z)*sin(h);s.want=wrap(h+cl(b/420,-.9,.9));s.sail='full';s.thr=cl((abs(L.v)+a*.03)/own,.12,1)}s.act_='watch'}
const chief=(S,k,cv=1)=>{let b=null;for(const s of S.ships)if(s.side===k&&S.ok(s)&&!small(s.c)&&!s.c.cv&&s.ord.t!=='flee'&&(!b||(s.ord.t==='lead'?1e4:0)+s.wt*100>(b.ord.t==='lead'?1e4:0)+b.wt*100))b=s;if(!b&&cv)b=S.ships.find(s=>s.side===k&&S.ok(s)&&s.c.cv&&s.ord.t!=='flee')||null;return b};
function smoke(S,s,t){if(s.c.dd&&!(s.smo>S.t)&&S.t>(s.smC||0)){s.smo=S.t+t;s.smC=S.t+t+160}}
// 猎潜：听到了就冲过去，减速压到它头顶，成片撒深水炸弹；丢了接触先奔最后看见的地方，再绕着圈子往外搜。弹架上的深弹打完就没了
const DC={w2:[8,30,24,6500],ww:[4,34,24,5200]},gau=S=>(S.R()+S.R()+S.R()+S.R()-2)*1.73;
export const dcMax=(E,s)=>s.c.dd?E.w2?Math.round(36+44*(s.N.as??.6)):24:0;
// 知道附近有潜艇，就留三分之一的驱逐舰看家，不跟着去放鱼雷
function guard(S,s){if(!(s.dcn>0)||!S.ships.some(e=>e.side!==s.side&&e.c.sub&&S.ok(e)&&e.lk&&S.t-e.lk.t<500))return false;const L=S.ships.filter(q=>q.side===s.side&&q.c.dd&&q.dcn>0&&S.ok(q)&&q.ord.t!=='flee'&&!q.ord.pl);return L.indexOf(s)<Math.ceil(L.length/3)}
function hunt(S,s,tp){if(!s.c.dd||!(s.dcn>0)){s.hu=null;return false}const K=S.E.w2?DC.w2:DC.ww;let b=null,bd=tp?2200:K[3];for(const e of S.ships)if(e.side!==s.side&&e.c.sub&&S.ok(e)&&e.dive&&e.lk&&(e.spT>S.t||!tp&&S.t-e.lk.t<230)){const q=e.spT>S.t?e:e.lk,my=s.ord.T===e.id&&s.ord.t==='engage',d=hypot(q.x-s.x,q.z-s.z)*(my?.01:1);if(d<bd){let n=0;for(const f of S.ships)if(f!==s&&f.hu===e.id&&S.ok(f))n++;if(n<(e.spT>S.t&&!tp?3:2)||s.hu===e.id||my){bd=d;b=e}}}
 s.hu=b?b.id:null;if(!b)return false;{const q=b.spT>S.t?b:b.lk;bd=hypot(q.x-s.x,q.z-s.z)}s.sail='full';s.act_='hunt';const on=b.spT>S.t;s.thr=bd<650?(on?.62:.5):1;
 if(!on){const a=S.t-b.lk.t,r=bd<700?90+a*4.2:0,w=s.id*2.1+S.t*.055;s.want=at(s,b.lk.x+sin(w)*r,b.lk.z+cos(w)*r);return true}
 const L=min(9,bd/max(4,hypot(s.vx||0,s.vz||0)));s.want=at(s,b.x+(b.vx||0)*L,b.z+(b.vz||0)*L);
 if(bd<115&&S.t>(s.dcT||0)){const n=min(s.dcn,s.N.as>=.95?K[0]+2:K[0]),sg=K[1]*(b.dive>1?1.2:1),T=3.5,X=b.x+(b.vx||0)*T+gau(S)*sg,Z=b.z+(b.vz||0)*T+gau(S)*sg,h=s.h;s.dcT=S.t+K[2];s.dcn-=n;/* 艉架一颗颗往下滚，两舷的投掷器往外抛 */for(let i=0;i<n;i++){const w=S.E.w2?[0,1,-1][i%3]*38:[0,1,-1][i%3]*20,l=((i/(max(1,n-1)))-.5)*(S.E.w2?96:70);S.dcs.push({x:X+sin(h)*l+cos(h)*w+(S.R()-.5)*14,z:Z+cos(h)*l-sin(h)*w+(S.R()-.5)*14,y:gau(S)*(S.E.w2?9:12),t:S.t+T+i*.42,T:b.id,s:s.id})}/* 深弹一炸，水搅浑了，声呐要聋上十几秒，潜艇趁这工夫急转 */b.spT=S.t+T+n*.42;b.dqT=b.spT+16+8*S.R();b.jkT=b.spT;s.act=S.t}return true}
function dd(S,s,nd,T){const c=s.c,o=s.ord,P=S.wwP[s.side];/* 伤重的驱逐舰放烟幕退下去，不硬顶 */if(S.E.w2&&!o.pl&&o.t!=='flee'&&!S.adm[s.side].hold&&s.eng>.2&&(s.hp<s.hp0*.5||s.water>.24||s.eng<.45||s.n<s.n0*.6)){smoke(S,s,80);s.ord={t:'flee',h:s.fh};if(c.dd)S.say({k:'msg',s:`${s.nh}受伤，放着烟幕退出战斗`,u:s.id,side:s.side,bad:1,lo:1});return true}if((o.t!=='torp'||!o.pl&&(!T||hypot(T.x-s.x,T.z-s.z)>2600))&&hunt(S,s,o.t==='torp'))return true;
 if(o.t==='torp'){if(!s.tor){s.ord={t:'home'};return true}if(!T||!S.ok(T)){s.ord={t:'free'};return true}
  const d=hypot(T.x-s.x,T.z-s.z),v=c.vk*KN*S.MV*.95,D=o.D??(crip(T)?1400:c.mas?650:(s.tdist=min(S.E.w2?7000*(s.N.td||1):5200,(s.N.tr||6000)*.62)));if(o.D==null){o.D=D;s.tdist=D*1.12}s.act_='torp';s.sail='full';s.thr=1;const t=d/(v+8),X=T.x+(T.vx||0)*t*.75,Z=T.z+(T.vz||0)*t*.75,a=at(s,X,Z);
  if(c.mas)s.want=d<420?wrap(a+1.4*(s.id&1?1:-1)):a;else if(d>D*1.06)s.want=a+.22*sin(S.t*.11+s.id*2.1);else{/* 到了：横过来放雷 */const g=s.tsg??=wrap(s.h-a)>0?1:-1;s.want=wrap(a+g*1.5);if(d<D*.72)s.want=wrap(a+g*2.2)}
  if(S.t-(s.trf||-999)<6&&!(s.trf===o.f0)){o.f0=s.trf;s.tsg=null;if(c.mas&&s.tor)return true;s.reT=S.t+(260+160*S.R())/S.MV;s.ord={t:'home'};if(!o.pl||1)smoke(S,s,50);S.say({k:'wd',u:s.id})}return true}
 if(o.t==='engage'&&T){if(T.c.sub&&T.dive){/* 搜了一圈没找到，回舰幕去 */s.ord={t:'free'};return true}if(capital(T.c)&&s.tor){s.ord={t:'torp',T:T.id,pl:o.pl};return true}S.duel_(S,s,T,{gap:capital(T.c)?5200:2000});return true}
 if(o.t!=='free'&&o.t!=='home')return false;
 if(c.mas){/* 快艇：放完就跑 */if(!s.tor){s.ord={t:'flee',h:s.fh};return true}let b=null,bv=1e9;for(const q of s.near){const e=q.e;if(!S.ok(e)||small(e.c))continue;const w=q.d/(.4+e.wt);if(w<bv){bv=w;b=e}}if(b&&S.t>(s.tbT??=(620+S.R()*500)/S.MV)){s.ord={t:'torp',T:b.id};return true}}
 /* 拦截冲过来的驱逐舰 */const f=chief(S,s.side);let e=null,ed=5600;for(const q of s.near){if(q.d>5600)break;if(!q.e.c.tb||!S.ok(q.e))continue;const near=f?hypot(q.e.x-f.x,q.e.z-f.z):0;if(q.e.ord.t==='torp'||near<6500||q.d<2600){e=q.e;ed=q.d;break}}
 if(e&&s.reT<S.t|0||e&&!(s.reT>S.t)){S.duel_(S,s,e,{gap:1900});return true}
 if(!f){/* 只剩小船了 */let b=null;for(const q of s.near)if(S.ok(q.e)&&!q.e.dive){b=q.e;break}if(!b){const x=S.ships.find(q=>q.side!==s.side&&S.ok(q)&&!hid(S,q));if(x){s.want=at(s,x.x,x.z);s.sail='battle'}else s.sail='easy';return true}if(!small(b.c)&&s.tor&&!(s.reT>S.t)&&!guard(S,s))s.ord={t:'torp',T:b.id};else if(!small(b.c)&&!s.tor)s.ord={t:'flee',h:s.fh};else S.duel_(S,s,b,{gap:1900});return true}
 /* 舰幕：排在领头大舰的前方，偏敌人那一侧 */const L=S.ships.filter(q=>q.side===s.side&&S.ok(q)&&q.c.tb&&(q.ord.t==='free'||q.ord.t==='home')),i=L.indexOf(s),B=S.pl[s.side].eb,h=f.h;/* 分几条护着航母 */if(S.hasAir&&!f.c.cv){const C=S.ships.filter(q=>q.side===s.side&&q.c.cv&&S.ok(q)),n=min(C.length*3,Math.ceil(L.length/3)),j=i-(L.length-n);if(C.length&&j>=0){const c=C[j%C.length],k=j/C.length|0;station(S,s,c,[820,-150,-150][k%3],[0,680,-680][k%3],c.h);return true}}let sg=1;if(B){const l=wrap(at(f,B.x,B.z)-h);sg=l>0?1:-1}const r=i%6,k=i/6|0;station(S,s,f,1500-r*330-(k?500:0),sg*(620+k*420+r*60),h);return true}
function sub(S,s,nd,T){const c=s.c,o=s.ord;let hu=null,hd=1e9;for(const q of s.near)if(q.e.c.dd&&S.ok(q.e)&&q.d<hd){hd=q.d;hu=q.e}
 if(o.t==='move'||o.t==='stop'||o.t==='flee'&&(o.pl||!(s.dive&&s.spT>S.t&&hd<1500))||o.t==='head'||o.t==='follow'){auto(S,s);return false}
 if(s.evS>S.t||s.spT>S.t&&hd<1500){/* 躲：潜深，往旁边溜 */s.dive=2;if(s.jkT&&S.t>s.jkT){s.jkT=0;s.evH=null}if(s.evH==null){const a=hu?at(hu,s.x,s.z):s.h+PI;s.evH=wrap(a+(S.R()-.5)*1.2)}s.want=s.evH;s.sail='full';s.thr=hd<700?.45:1;s.act_='flee';return true}s.evH=null;
 if(!s.tor){s.ord={t:'flee',h:s.fh};return true}
 if(!T||!S.ok(T)){let b=null,bv=1e9;for(const q of s.near){const e=q.e;if(!S.ok(e)||small(e.c))continue;const v=q.d/(.35+e.wt)*(crip(e)?.5:1);if(v<bv){bv=v;b=e}}T=b;if(b)s.ord={t:'free',T:b.id,pl:0}}
 auto(S,s);if(!T){const e=S.flagN[1-s.side];s.act_='watch';s.sail='battle';if(e&&S.ok(e))s.want=at(s,e.x,e.z);return true}
 const d=hypot(T.x-s.x,T.z-s.z),v=max(2,(s.dive?c.vs:c.vk)*KN*S.MV);let t=d/(v+hypot(T.vx||0,T.vz||0)*.6);const X=T.x+(T.vx||0)*t,Z=T.z+(T.vz||0)*t;s.act_='torp';s.sail='full';s.thr=1;/* 目标越走越远：再不放就没机会了 */s.tc=s.td_!=null&&s.tdT===T.id&&d>s.td_+2;s.td_=d;s.tdT=T.id;if(d>1500)s.want=at(s,X,Z);else{const tv=19*S.MV,q=d/tv;s.want=at(s,T.x+(T.vx||0)*q,T.z+(T.vz||0)*q);s.thr=.5}return true}
// 没人看着就在水面上走，敌人近了下潜；重伤只能浮上来
function auto(S,s){if(s.dvo!=null&&s.hp>s.hp0*.35){s.dive=s.dvo;return}let nd=1e9;for(const q of s.near)if(S.ok(q.e)&&!q.e.dive){nd=q.d;break}if(s.hp<s.hp0*.35||s.water>.4){if(s.dive){s.dive=0;S.say({k:'msg',s:`${s.nh}伤重，被迫浮出水面`,u:s.id,side:s.side,bad:1})}return}if(s.dive){if(nd>(S.E.w2?13000:11500))s.dive=0;else s.dive=1}else if(nd<(S.E.w2?11000:9500)){s.dive=1;/* 下潜的地方被望见了 */s.lk={x:s.x,z:s.z,t:S.t}}}
export function brain(S,s,dt,T,nd){const c=s.c,o=s.ord;if(c.cv)return AIR.carrier(S,s,chief(S,s.side,0));if(c.sub)return sub(S,s,nd,T);if(c.tb)return dd(S,s,nd,T);
 /* 轻的巡洋舰：侦察，不跟主力舰对轰 */if(!capital(c)&&!o.pl&&(o.t==='free'||o.t==='engage')){let b=null;for(const q of s.near){if(q.d>10500)break;if(capital(q.e.c)&&S.ok(q.e)&&!crip(q.e)&&q.e.wt>s.wt*2){b=q;break}}if(b){const l=at(s,b.e.x,b.e.z),g=wrap(s.h-l)>0?1:-1;s.want=wrap(l+g*(b.d<8000?2.5:1.75));s.sail='full';s.thr=1;s.act_='flee';return true}
  if(o.t==='free'||S.tick%64===s.id%64){const f=chief(S,s.side);let e=null,v=1e9;for(const q of s.near)if(S.ok(q.e)&&!q.e.dive&&(!capital(q.e.c)||crip(q.e))&&q.d<v){v=q.d;e=q.e;break}if(!e&&f&&f!==s){station(S,s,f,2600,(s.li%2?1:-1)*900,f.h);return true}if(e&&o.T!==e.id){s.ord={t:'engage',T:e.id};return true}}}
 return false}
// ---------- 司令：什么时候放驱逐舰上去 ----------
export function cmd(S){for(const k of[0,1]){const P=S.wwP[k],f=chief(S,k);if(!f)continue;let b=null,bd=1e9;for(const q of f.near)if(S.ok(q.e)&&capital(q.e.c)&&q.d<bd){bd=q.d;b=q.e}if(!b||bd>12500)continue;if(!P.c0){P.c0=S.t;P.at=S.t+(300+300*S.R())/S.MV}
  let A=0,B=0;for(const s of S.ships)if(S.ok(s)&&!small(s.c)){const w=s.wt*(.3+.7*max(0,s.hp)/s.hp0);s.side===k?A+=w:B+=w}const hard=A<B*.75;if(hard&&P.at>S.t+60)P.at=S.t+30*S.R();
  /* 大舰打不过了：放烟幕掩护 */if(hard)for(const s of S.ships)if(s.side===k&&s.c.dd&&S.ok(s)&&!s.ord.pl&&hypot(s.x-f.x,s.z-f.z)<2600)smoke(S,s,80);
  if(S.t<P.at)continue;const L=S.ships.filter(s=>s.side===k&&S.ok(s)&&s.c.dd&&s.tor>=2&&!s.ord.pl&&(s.ord.t==='free'||s.ord.t==='home')&&!(s.reT>S.t)&&s.hu==null&&!guard(S,s));if(!L.length)continue;P.at=S.t+(380+260*S.R())/S.MV;const n=L.length<4?L.length:Math.ceil(L.length*(hard?1:.6)),C=S.ships.filter(e=>e.side!==k&&S.ok(e)&&capital(e.c));L.sort((p,q)=>hypot(p.x-b.x,p.z-b.z)-hypot(q.x-b.x,q.z-b.z));for(let i=0;i<n;i++){const s=L[i];let T=b,v=1e9;for(const e of C){const d=hypot(e.x-s.x,e.z-s.z)*(crip(e)?.55:1);if(d<v){v=d;T=e}}s.ord={t:'torp',T:T.id}}S.say({k:'msg',s:`${S.sc.sides[k].short}${n>1?'驱逐舰群':'一艘驱逐舰'}冲上去放鱼雷`,u:L[0].id,side:k,big:n>2?1:0})}}
export const fly=AIR.step,airSync=AIR.sync,wing=WING.order,launch=WING.launch,recall=AIR.recall,aimAt=AIR.aimAt;
