// 冷战的操作和界面：直升机、运兵车上下人、导弹。w1_ui.js 在相应的地方来问这里
import {LAYA} from './w1_adm.js';import {MSL,FST} from './w3_arms.js';import {AIR,VEH,ARM,armOf} from './w1_arms.js';import {capOf,canRide} from './w3_car.js';import {HREA} from './w3_heli.js';
const {sin,cos,atan2,hypot,PI,max,min,abs,round,ceil}=Math,sec=v=>`${v/60|0}:${String(ceil(v%60)%60|0).padStart(2,'0')}`,clamp=(x,a,b)=>x<a?a:x>b?b:x;
export const fl_=u=>u.cls==='air',hel=u=>u.cls==='air'&&!!u.A?.hel,man=u=>u.cls!=='veh'&&u.cls!=='air',cap=capOf,rides=canRide;
export const armed=u=>hel(u)&&!!(u.A.atk||u.A.rk);
// ---------- 图标 ----------
export const IC3={
 w_hel:'<path d="M1 4h22v1.700H13v2.600h1.500c3 0 5 2.200 5 4.900 0 1.700-1.300 2.800-3 2.800H9.500c-1.700 0-2.900-1.200-3.200-2.800L6 11.500 2.500 10.800V7h1.600l.9 1.800 6 .200V5.700H1z"/><path d="M7 18.500h12v1.700H7zM9.500 16h1.500v3H9.500zM15 16h1.500v3H15z"/>',
 w_atk:'<path d="M1 4h22v1.700H13V8h2.500l5.500 3.200v2.300L16 15H9.500l-3-2.800L2.500 11V7.500h1.600L5 9.300l6 .200V5.700H1z"/><path d="M7 16.500h8.500V19H7zM17 14.500h5v1.400h-5z"/>',
 w_apc:'<path fill-rule="evenodd" d="M2 7.500 5 5h15l2.500 6L20 17.500H4.500L1.500 13zm3.500.6v3.200h3V8.100zm5 0v3.200h3V8.100zm5 0v3.200h3V8.100z"/><path d="M5 18.500h14v2H5zM11 2.500h7V4h-7z"/>',
 w_msl:'<path d="M2 15.500 14.500 6l5.500-1.500-2.800 5L4.500 19z"/><path d="m1 13 3.500-.5L2.500 15zM5.500 20l2.800-2 .5 3.500z"/><path d="M11 17.500h2l3 4.500h-2.200L12 19.400 10.300 22H8z"/>',
 w_sam:'<path d="M10.800 2 12 0l1.200 2v9h-2.400z"/><path d="m8.500 11.500 2.300-3V13zM15.500 11.500l-2.300-3V13zM4 15l14.500-4 .5 2-14.500 4z"/><path d="m8 17 3-1 2 6h-2.200z"/>',
 w_rl:'<path d="M1 9.500h22v3H1z"/><path d="M0 8.200h3v5.600H0zM9 12.500h2V15H9z"/><path d="m10 14 1.800 0L17 22h-2.300L11 16.500 7.500 22H5.200z"/>'};
export const icon3=K=>K.hel?AIR[K.ac].atk?'w_atk':'w_hel':K.cls==='veh'&&VEH[K.vh].cap?'w_apc':K.msl?'w_msl':K.aam?'w_sam':K.rl?'w_rl':null;
export const OI3={ride:'<path d="M3 17h18v2.500H3zM5 9h14l2 7H3z"/><path d="M11 0h2v4h2.800L12 8 8.200 4H11z"/>',out:'<path d="M3 3h18l-2 7H5zM3 0h18v2H3z"/><path d="M11 11h2v7h3l-4 5-4-5h3z"/>',lift:'<path d="M1 3h22v1.800h-9.900V7H16c3 0 5 2 5 4.600 0 1.500-1.200 2.400-2.700 2.400H9.800c-1.800 0-2.900-1-3.100-2.500L2.500 10V6.500H4L5 8l6-.200V4.800H1z"/><path d="m8 15.500 0 3H5.800L9 23l3.200-4.500H10v-3zM14.200 22.500v-3H12l3.200-4.500 3.200 4.500h-2.200v3z"/>',home:'<path d="M12 2.500 22 11h-3v10h-5v-6h-4v6H5V11H2z"/>'};
export const ORD3=[['ride','上车登机','Z'],['out','下车','U'],['lift','起飞降落','L'],['home','返航补弹','J']];
export const KO=new Set(ORD3.map(q=>q[0]));
export const KEY3={KeyZ:'ride',KeyU:'out',KeyL:'lift',KeyJ:'home'};
// ---------- 载员 ----------
// 名牌、卡片上的数字后头：坐着几个人
export const load=(s,v)=>{if(!cap(v)||!v.car)return 0;let n=0;for(const u of v.car)for(let i=u.o;i<u.o+u.n0;i++)if(s.alive[i]&&s.vin[i])n++;return n};
const crg=(s,v)=>{const c=cap(v);if(!c)return'';const L=(v.car||[]).filter(u=>u.n>0),n=load(s,v),b=s.units.filter(u=>u.brd===v&&u.n>0&&!L.includes(u));return`<span>载员 <b>${n}</b>/${c}</span>${L.map(u=>`<span style="color:#9fc46a">${u.name} <b>${u.n}</b></span>`).join('')}${b.map(u=>`<span style="color:#d8a93f">${u.name} 正赶过来</span>`).join('')}`};
export {crg as cargo};
export const fstN=u=>FST[u.nat2]?.n;
const vn=v=>v.cls==='air'?'机':'车';
// ---------- 飞机、直升机的部件和机组 ----------
const PT=[['fir','起火',.5,.5],['wl','左翼',.3,.7],['wr','右翼',.3,.7],['tl','机尾',.3,.7],['rt','旋翼',.25,.6],['tr','尾桨',.25,.6],['fu','机身',.35,.75],['fl','油箱',.3,.7]],CL=['#d8a93f','var(--bad,#d9634c)'];
export function hurt(u,p){const M=p.dm,O=[];if(!M)return O;for(const[k,n,a,b]of PT)if(M[k]>=a)O.push([k==='fir'?n:k==='fl'?'油箱漏油':n+(M[k]>=b?'快断了':'破损').replace(/^快断了$/,k==='fu'||k==='rt'?'打烂了':'快断了'),M[k]>=b?1:0]);const n=M.en.length;M.en.forEach((e,i)=>{if(e>.3)O.push([(n>1?`${i+1} 号`:'')+'发动机'+(e>=1?'停车':'受损'),e>=1?1:0])});return O}
const CR=(D,r)=>D.hel?r==='P'?'驾驶员':r==='C'?D.atk&&D.seat<3?'射手':'副驾驶':r==='G'?'舱门机枪手':'机械师':r==='P'?'飞行员':r==='C'?'副驾驶':r==='G'?'机枪手':'后座';
const crewA=(u,p)=>{const S=LAYA(u.k.ac,u.A).S,C=p.dm?.cr;const G={};S.forEach((s,i)=>{const n=CR(u.A,s.r),c=C?C[i]:1;(G[n]??=[]).push(c)});return Object.entries(G).map(([n,L])=>L.length>2?`<span>${n} <b>${L.filter(c=>c>0).length}/${L.length}</b></span>`:L.map(c=>`<span style="color:${c<=0?'#8b8577;text-decoration:line-through':c<1?'#d8a93f':'#9fc46a'}">${n}${c>0&&c<1?'<small>伤</small>':''}</span>`).join('')).join('')};
// 天上那几架各自伤成什么样
export const airParts=u=>{const L=u.pl.filter(p=>p.on&&p.hp>0);if(!L.length)return'';const one=u.pl.length===1;return L.slice(0,3).map((p,i)=>{const h=hurt(u,p);return`<i></i>${one?'':`<span>${u.pl.indexOf(p)+1} 号机</span>`}${crewA(u,p)}${h.map(([t,l])=>`<span style="color:${CL[l]}">${t}</span>`).join('')||'<span style="color:var(--dim)">机体完好</span>'}`}).join('')};
// ---------- 直升机在干什么 ----------
export function stat(g,u){const s=g.sim,J=u.hj||{};if(u.as==='rearm')return[`补弹 ${sec(max(0,u.rt-s.t))}`,'z'];if(u.as==='gone'||u.n<1)return['损失殆尽','x'];const L=u.pl.filter(p=>p.on&&p.hp>0);if(!L.length)return['坠落','x'];if(u.unl?.length)return['下机','w'];if(L.some(p=>p.gnd)&&s.units.some(e=>e.brd===u&&e.n>0))return['登机',''];if(L.every(p=>p.ret))return['返航','z'];if(L.some(p=>p.bad))return['重伤','x'];if(J.t==='land')return[J.un&&u.car?'去机降':'去降落','w'];if(L.every(p=>p.gnd))return J.t==='gnd'?['停在地上','']:['起飞',''];if(J.t==='atk')return['攻击','w'];if(J.t==='orb')return['绕着打','w'];return u.speed>5?['飞行','']:['悬停','']}
export function fire(g,u){const s=g.sim,J=u.hj||{},A=u.A,nm=e=>g.ui.sh(e.name);if(u.as==='rearm')return`在后方补弹、修理，${sec(max(0,u.rt-s.t))} 后飞回来`;const st=stat(g,u)[0];if(st==='登机')return'旋翼转着，等人上齐';if(st==='下机')return'步兵正在往下跳';if(st==='重伤')return u.car?'伤得厉害，就近找空地迫降放人':'伤得厉害，正往后方撤';if(st==='返航')return'飞回后方补弹';if(J.t==='atk'){const e=s.units[J.e];return J.sp?'正在打那片地方':e?`正在打 ${nm(e)}`:''}if(J.t==='orb')return'绕着目标转，让舱门机枪对着它';if(J.t==='land')return u.car&&J.un?'飞过去落地，放步兵下来':'飞过去降落';if(cap(u)&&!A.atk)return u.car?'右键点地面：飞过去落地放人。L 起飞或降落':'右键点一个班：飞过去接他们';return A.atk?'右键点敌人就去打；停在远处自己找战车、机枪打':'右键点地面飞过去降落'}
const MN=m=>MSL[m]?.n||'导弹';
export function info(g,u){const s=g.sim,A=u.A,L=u.pl.filter(p=>p.on&&p.hp>0),S=f=>L.reduce((a,p)=>a+f(p),0),w=[];if(A.msl)w.push([MN(A.msl[0]),S(p=>p.ms)]);if(A.rk)w.push(['火箭弹',S(p=>p.rk)]);if(u.hwg)w.push([u.hwg.cn?'机炮':'机枪',S(p=>max(0,p.am))]);return`<span>架数 <b>${u.pl.filter(p=>p.hp>0).length}</b>/${u.n0}</span>${w.map(([n,v])=>`<span>${n} <b${v?'':' style="color:#d98a5f"'}>${v?v+(/机炮|机枪/.test(n)?' 轮':''):'打光'}</b></span>`).join('')}<span>战果 <b>${u.kills}</b></span>${cap(u)?crg(s,u):''}${airParts(u)}`}
// 坐在车里、正往车上走的班
export const rideStat=u=>u.inV?[u.inV.unl?.some(e=>e.u===u.id)?'正要下来':u.inV.cls==='air'?'在机舱里':'在车里','']:u.brd?['登'+vn(u.brd),'w']:null;
export const rideFire=(g,u)=>u.inV?`坐在 ${u.inV.name} 里。右键点地面：${u.inV.cls==='air'?'飞过去落地，下来以后走到那儿':'停车下来，走到那儿'}；U 就地下来`:u.brd?u.brd.cls==='air'&&!u.brd.pl[0].gnd?`等 ${u.brd.name} 飞过来降落`:`正往 ${u.brd.name} 上走`:'';
// 班里还剩几发火箭弹、导弹
export const tubes=(s,u)=>{if(u.guns||!u.k.sq)return'';let r=0,m=0,a=0,any=0;for(let i=u.o;i<u.o+u.n0;i++){const w=s.ar[i];if(w?.t!=='atl')continue;any|=w.aam?4:w.msl?2:1;if(!s.alive[i])continue;const n=max(0,s.mag[i]);if(w.aam)a+=n;else if(w.msl)m+=n;else r+=n}const N=(n,v)=>`<span>${n} <b${v?'':' style="color:#d98a5f"'}>${v||'用完'}</b></span>`;return(any&4?N('防空导弹',a):'')+(any&2?N('反坦克导弹',m):'')+(any&1?N('火箭弹',r):'')};
// ---------- 右键：上车、去接 ----------
// 点的是自己的车、直升机：选中的班上去，坐满了换旁边的。点的是自己的步兵：选中的车、直升机去接
export function ride(I,U,v){const g=I.g,s=g.sim;if(!v||v.side!==g.side||v.n<1)return false;const F=U.filter(u=>u!==v&&canRide(u)&&u.inV!==v),C=U.filter(u=>u!==v&&cap(u));
 if(cap(v)&&F.length){const put=u=>{const L=[v,...s.units.filter(q=>q!==v&&q.side===v.side&&q.cls===v.cls&&cap(q)&&q.n>0&&hypot(q.x-v.x,q.z-v.z)<110).sort((a,b)=>hypot(a.x-v.x,a.z-v.z)-hypot(b.x-v.x,b.z-v.z))].filter(q=>s.fits(u,q));return L.length?go(g,u,L[0]):0};let n=0;for(const u of F)if(put(u))n++;if(n<F.length)g.ui.msg(n?`坐满了，还有 ${F.length-n} 个班上不去`:`${v.name} 坐不下了`,'');else g.did.ride=1;g.mark(v.x,v.z,0);g.ui.sync();return true}
 if(canRide(v)&&C.length){const L=C.filter(c=>s.fits(v,c)).sort((a,b)=>hypot(a.x-v.x,a.z-v.z)-hypot(b.x-v.x,b.z-v.z))[0];if(!L){g.ui.msg(`选中的都坐不下 ${v.name}`,'');return true}go(g,v,L,1);g.did.ride=1;g.mark(v.x,v.z,0);g.ui.sync();return true}return false}
// meet：车开过去接
function go(g,u,v,meet){const s=g.sim;if(g.deploy){s.embark(u,v);s.vis();return true}if(meet&&v.cls==='veh')return s.cmd(v,{t:'pick',target:u.id});if(meet&&v.cls==='air')return s.cmd(v,{t:'pick',target:u.id});return s.cmd(u,{t:'load',v:v.id})}
// ---------- 按钮 ----------
export function order(g,o,G){const s=g.sim,I=g.input;
 if(o==='ride'){const F=G.filter(u=>canRide(u)&&!u.inV&&!u.brd),C=s.units.filter(v=>v.side===g.side&&cap(v)&&v.n>0&&v.state==='ok');if(F.length){let n=0;const T=new Map;for(const u of F){const L=C.filter(v=>s.fits(u,v)&&(T.get(v)||0)+s.riders(v)+u.n<=cap(v)+3&&!(T.get(v)&&T.get(v)+s.riders(v)+u.n>cap(v))).sort((a,b)=>hypot(a.x-u.x,a.z-u.z)-hypot(b.x-u.x,b.z-u.z))[0];if(L&&go(g,u,L)){n++}}if(n){g.did.ride=1;if(n<F.length)g.ui.msg(`位子不够，${F.length-n} 个班留下走路`,'')}else g.ui.msg(C.length?'没有空位了':'这一仗没有带运兵车或运输直升机','')}
  else{/* 选的是车、直升机：接最近的班 */let n=0;for(const v of G.filter(cap)){const u=s.units.filter(u=>u.side===g.side&&canRide(u)&&!u.inV&&!u.brd&&s.fits(u,v)&&(u.cls==='inf'||u.cls==='art')).sort((a,b)=>hypot(a.x-v.x,a.z-v.z)-hypot(b.x-v.x,b.z-v.z))[0];if(u&&go(g,u,v,1))n++}g.ui.msg(n?'过去接人了':'附近没有坐得下的班','')}return true}
 if(o==='out'){let n=0;for(const u of G){if(u.inV){if(g.deploy)s.disembark(u);else s.cmd(u,{t:'unload'});n++}else if(u.brd){s.cmd(u,{t:'halt'});n++}else if(cap(u)&&u.car){if(g.deploy)for(const e of[...u.car])s.disembark(e);else s.cmd(u,{t:'unload'});n++}}if(g.deploy)s.vis();if(!n)g.ui.msg('选中的没有人坐在车上、机上','');return true}
 if(o==='lift'){const H=G.filter(hel);if(!H.length)return true;if(g.deploy){g.ui.msg('开战后才能起飞','');return true}const up=H.every(u=>s.helUp(u));for(const u of H)if(up)s.cmd(u,{t:'land'});else if(!s.helUp(u))s.cmd(u,{t:'lift'});return true}
 if(o==='home'){const H=G.filter(hel);if(g.deploy){g.ui.msg('开战后才用得着','');return true}let n=0;for(const u of H){if(u.car){g.ui.msg(`${u.name} 里还坐着人，先放下来`,'');continue}if(u.as==='in'&&s.helUp(u)||u.as==='in'){s.cmd(u,{t:'home'});n++}}return true}return false}
export const on=(g,G)=>({ride:G.some(u=>u.brd),out:G.some(u=>u.unl?.length),lift:G.some(u=>hel(u)&&u.as==='in'&&g.sim.helUp(u)),home:G.some(u=>hel(u)&&(u.as==='rearm'||u.pl.some(p=>p.on&&p.ret)))});
// 用不上的按钮收起来：没带运兵车就没有上车，没选直升机就没有起降
export function hide(g,A){const s=g.sim,G=A.filter(u=>!(fl_(u)&&!hel(u))),M=s.units.filter(u=>u.side===g.side),c=M.some(cap),h=G.some(hel),oh=G.length&&G.every(hel),ov=G.length&&G.every(u=>u.cls==='veh'||hel(u)),j=M.some(u=>fl_(u)&&!hel(u));return o=>o==='ride'||o==='out'?!c||oh&&!G.some(cap):o==='lift'||o==='home'?!h:o==='call'||o==='cap'?!j:oh&&['run','sauto','scr','spr','sst','floor','peel'].includes(o)||ov&&['sauto','scr','spr','sst','floor','peel'].includes(o)||oh&&!G.some(u=>u.A.atk||u.A.rk)&&(o==='bomb'||o==='charge')}
export const off=(g,G,o)=>o==='ride'?!G.some(u=>canRide(u)&&!u.inV&&!u.brd||cap(u)):o==='out'?!G.some(u=>u.inV||u.brd||cap(u)&&u.car):o==='lift'||o==='home'?g.deploy||!G.some(u=>hel(u)&&u.as==='in'):false;
// ---------- 地上的标记 ----------
const Y=[.93,.90,.80],GR=[.55,.92,.48];
export function mark(I,u,c,sel,t,rr){const g=I.g,v=g.view,s=g.sim,k=min(1,g.acc/.1),lx=(a,b)=>a+(b-a)*k;
 if(hel(u)){if(u.as!=='in')return;for(const p of u.pl)if(p.on&&p.hp>0){const x=lx(p.px,p.x),z=lx(p.pz,p.z);I.ring(v,x,z,u.A.rr*(p.gnd?1:.55),c,sel?.75:.5,t*1.1);v.dec(x+sin(p.h)*u.A.rr*(p.gnd?1.15:.7),z+cos(p.h)*u.A.rr*(p.gnd?1.15:.7),p.h,2.5+t*2,2+t*2,2,c,.6)}
  if(!sel)return;const J=u.hj||{};if(J.t==='land')for(const q of J.lz){I.dash(v,u.x,u.z,q[0],q[1],GR,.42,t);pad(I,v,q[0],q[1],u.A.rr,GR,.8,t)}else if(J.t==='hov'&&J.x!==undefined&&hypot(J.x-u.x,J.z-u.z)>14){I.dash(v,u.x,u.z,J.x,J.z,Y,.36,t);I.ring(v,J.x,J.z,6,Y,.5,t)}return}
 if(u.brd){const d=s.carAt(u.brd);I.dash(v,u.x,u.z,d[0],d[1],GR,.5,t)}}
// 降落点：一个圈里一个 H
export function pad(I,v,x,z,r,c,a,t){I.ring(v,x,z,r,c,a,t*1.2);for(const q of[-1,1])v.dec(x+q*r*.24,z,0,t*2.2,r*.8,0,c,a);v.dec(x,z,PI/2,t*2.2,r*.48,0,c,a)}
// 鼠标停着时先看好落在哪
export function preview(I,P,t){const g=I.g,s=g.sim,v=g.view;for(const q of P){const u=q.u;if(!hel(u))continue;const key=`${q.x|0},${q.z|0}`;if(cap(u)&&!u.A.atk){const o=u._lz;if(!o||o.k!==key||s.t-o.t>1)u._lz={k:key,t:s.t,p:s.helZone(u,q.x,q.z)};const p=u._lz.p;if(p)pad(I,v,p[0],p[1],u.A.rr,GR,.9,t);else I.ring(v,q.x,q.z,u.A.rr,[.95,.3,.2],.8,t)}else I.ring(v,q.x,q.z,7,Y,.75,t)}}
// ---------- 说明文字 ----------
const PG=(a,b)=>a.concat(b).filter(Boolean).join('、');
const GD={mclos:'射手拿着小摇杆一路推着飞，难打，被压住就丢',saclos:'射手把十字线压在目标上直到命中',las:'激光照着飞',fnf:'打出去自己找',ir:'追着发动机的热',cmd:'地面指令引导'};
export function desc(K){
 if(K.hel){const A=AIR[K.ac],w=[];for(const h of A.hw||[])if(h.a!==undefined)w.push(h.n);if((A.hw||[]).some(h=>h.door!==undefined))w.push('舱门机枪');if(A.rk)w.push(`火箭弹 ${A.rk[1]} 枚`);if(A.msl)w.push(`${MN(A.msl[0])}导弹 ${A.msl[1]} 枚`);return`${K.n} 架${K.an||A.n}，${A.seat} 名机组${A.cap?`，能载 ${A.cap} 人`:''}。${w.length?`带${w.join('、')}。`:''}一直留在战场上，跟地面部队一样下令。${A.atk?`弹药打光飞回后方补，约 ${round(HREA)} 秒。`:'找空地落下，人一个一个跳下来。'}${A.plt?'座舱有装甲。':''}${A.tail===0||/支奴干/.test(A.n)?'前后旋翼、发动机、驾驶员都会被打中；断一副旋翼就翻下来':'旋翼、尾桨、发动机、驾驶员都会被打中；没了尾桨会打转掉下来'}，发动机停了还能自旋迫降`}
 if(K.cls==='air'){const A=AIR[K.ac],q=[];if(A.aam)q.push(`空空导弹 ${A.aam[1]} 枚`);if(A.agm)q.push(`${MN(A.agm[0])} ${A.agm[1]} 枚`);if(A.nap)q.push('凝固汽油弹');return q.length?`。另带${q.join('、')}`:''}
 if(K.cls==='veh'){const V=VEH[K.vh],q=[];if(V.ah&&V.ah[0]>V.arm[0]*1.15)q.push(`对破甲弹折合 ${V.ah[0]} 毫米`);if(V.aa?.msl&&V.aa.d)q.push(`带${MN(V.aa.msl)}`);if(V.cap)q.push(`后舱坐得下 ${V.cap} 个步兵：右键点它上车，U 下车`);if((V.nv||0)>1)q.push(V.nv>2?'有热像仪，夜里看得远':'有微光夜视仪');return q.length?`${V.aa?'':'。'}${q.join('；')}`:''}
 if(K.msl){const M=MSL[K.msl];return`${K.n} 人，${M.n}反坦克导弹 ${K.mn} 枚，${M.r[0]} 到 ${M.r[1]} 米，破甲 ${M.pen} 毫米。${GD[M.g]||''}。扛得动，能坐车、坐直升机`}
 if(K.aam){const w=K.sq.map(a=>ARM[a]).find(a=>a?.aam),M=MSL[w?.aam]||w;return`${K.n} 人，肩扛防空导弹（${w?.n||M?.n}），${GD[M?.g]||''}。只打天上的，直升机最怕它；喷气机放热焰弹、急转能甩掉`}
 return''}
// 比较条
export const bars=K=>{if(!K.hel)return null;const A=AIR[K.ac],M=A.msl&&MSL[A.msl[0]],h=(A.hw||[]).find(w=>w.a!==undefined);return[['载人',(A.cap||0)/33],['机枪',h?min(1,(h.cn?1.5:.8)*h.nb/10):(A.hw?.length||0)*.16],['火箭弹',(A.rk?.[1]||0)/76],['导弹',M?A.msl[1]*M.pen/8000:0],['速度',(A.v-20)/32],['结实',A.hp/85]]};
// 敌人的直升机、坐着人的车
export const judge=(g,e,L)=>{const U=g.input.units();if(hel(e)){const p=e.pl.find(p=>p.on&&p.hp>0);if(p?.gnd)L('落在地上，正好打：机枪、火箭筒、炮都够得着','g');else L(U.some(u=>u.k?.aam||u.k?.aag||u.V?.aa)?'防空武器会自己盯着它打':'机枪、步枪会自己朝它打；最管用的是防空导弹和高射炮','n');if(p){const h=hurt(e,p);if(h.length)L(h.map(q=>q[0]).join('、'),'g')}if(e.A.atk)L(`${e.A.msl?'能从远处打战车，':''}别把部队晾在开阔地上`,'b')}else if(e.V?.cap)L('运兵车：里头可能坐着一个班，趁没下车打掉它','n')};
// 鼠标指着地面：直升机去了会怎样
export function land(g,U){const H=U.filter(hel),I=g.input;if(!H.length||H.length<U.length)return null;const u=H.find(u=>cap(u)&&!u.A.atk);if(!u)return`<b>${H[0].k.label}</b><p>飞过去悬停，看见敌人自己打</p><p class="n">右键点敌人专打它；B 打那片地方</p>`;const p=u._lz?.p;return`<b>${p?'降落点':'这一带落不下'}</b><p class="${p?'g':'b'}">${p?u.car?`飞过去落地，放下 ${load(g.sim,u)} 人`:'飞过去落地等着':'旋翼要一片没有树和房子的平地'}</p>${p&&!u.car?'<p class="n">右键点一个班：去接他们</p>':''}`}
// 新手引导里加的几句
export const tut=T=>[T('右键点自己的运兵车或直升机，选中的班就坐进去；选着车或直升机右键点一个班，它去接。Z 就近上车，U 下车',(g,s)=>g.did.ride||s>22||!g.sim.units.some(u=>u.side===g.side&&cap(u))),T('运输直升机右键点哪儿就落在哪儿放人；武装直升机右键点敌人就去打。L 起飞或降落，J 飞回去补弹',(g,s)=>s>18||!g.sim.units.some(u=>u.side===g.side&&hel(u)))];
