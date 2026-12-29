// 冷战的电脑指挥官多会的几样：步兵坐着装甲车上去、到地方才下车；运输直升机把后队送到侧翼；武装直升机找坦克和炮打；防空组、导弹组待在该待的地方。
// 混进 w1_ai.js 的 WGen。
import {capOf,canRide} from './w3_car.js';
const {PI,sin,cos,min,max,hypot,abs,atan2}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,D=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const wt=u=>u.n*(u.k.atk||1)*(u.k.mg?1.6:1);
export const WGEN3={
 // 哪些班坐车：离车最近、装得下的步兵班。飞机上优先坐后队和伞兵、陆战队
 cwInit(){const S=this.s;this.cw=1;const V=S.units.filter(u=>u.side===this.side&&u.n>0&&capOf(u)>0&&u.state==='ok'&&!u.car),now=S.t<.5;const I=S.units.filter(u=>u.side===this.side&&u.cls==='inf'&&u.state==='ok'&&!u.k.snp&&!u.k.foeV&&!u.k.aam&&!u.inV&&!u.brd);
  for(const v of V.sort((a,b)=>(b.cls==='air'?1:0)-(a.cls==='air'?1:0))){const h=v.cls==='air';if(h&&(v.A.atk||this.role==='def'&&this.r()<.6))continue;const L=I.filter(u=>!u.inV&&!u.brd&&S.fits(u,v)&&(now||D(u,v)<90)).sort((a,b)=>D(a,v)-(h&&(a.ai?.w===1||a.k.sto)?160:0)-D(b,v)+(h&&(b.ai?.w===1||b.k.sto)?160:0));/* 守的一方只让后队坐车，前头的人守着阵地 */const u=L.find(u=>this.role!=='def'||u.ai?.w===1);if(!u||!now&&S.near[u.id].some(q=>q.l&&q.d<300))continue;if(now)S.embark(u,v);else S.cmd(u,{t:'load',v:v.id});u.ai&&(u.ai.rd=1);if(capOf(v)>=22)for(const w of L)if(w!==u&&!w.inV&&!w.brd&&S.fits(w,v)&&(this.role!=='def'||w.ai?.w===1)){if(now)S.embark(w,v);else S.cmd(w,{t:'load',v:v.id});break}}},
 // 一个地方有多烫：看得见、最近见过的敌人离它多近，防空家伙另算
 hot(x,z,air){let s=0;for(const e of this.E){if(e.state!=='ok')continue;const d=hypot(e.x-x,e.z-z);if(air&&(e.k.aam||e.k.aag||e.V?.aa)){if(d<750)s+=(1-d/750)*(e.V?.aa||e.k.aag?5:3);continue}const R=e.k.mg||e.cls==='veh'?380:260;if(d<R)s+=(1-d/R)*(e.k.mg?2.2:e.cls==='veh'?2:1.2)}return s},
 // ---------- 装甲运兵车 ----------
 // 车里有人：跟着前沿往前开，看见敌人、挨了打、到了出击线就停车放人。返回 true 表示这辆车这会儿归这里管
 apc(u,m){const S=this.s,a=u.ai,f=this.f;if(u.unl){return true}if(S.units.some(e=>e.brd===u))return true;
  if(!u.car){/* 空车：自己班走远了、附近又没有敌人，就开过去再拉一程 */if((m==='adv'||m==='back')&&a.cd<=0&&!u.imm&&!S.near[u.id].some(q=>q.d<420)){const P=m==='back'?this.pt:this.goal,e=this.I.find(e=>!e.brd&&!e.as&&!e.hin&&D(e,u)<70&&hypot(P.x-e.x,P.z-e.z)>330&&!S.near[e.id].some(q=>q.d<430)&&!e.k.snp&&!e.k.foeV&&!e.k.aam&&S.fits(e,u));if(e){S.cmd(e,{t:'load',v:u.id});a.cd=8;return true}}return false}
  const N=S.near[u.id],q=N.find(q=>q.l&&q.e.state==='ok'&&(q.d<(q.e.cls==='veh'||q.e.guns&&!q.e.k.mg?420:250))),hit=u.hp<u.V.hp*.92||u.imm;const go=o=>{S.cmd(u,{t:'unload'});a.cd=10};
  if(q||hit){if(u.mv){S.cmd(u,{t:'halt'});a.cd=0}go();return true}
  /* 进攻路上堵死了、走不通：别闷在车里，下来走 */if(!a.sk||hypot(a.sk[0]-u.x,a.sk[1]-u.z)>6||m==='prep'||m==='hold'||m==='keep')a.sk=[u.x,u.z,S.t];else if(S.t-a.sk[2]>45&&!(this.I.length>1&&u.z*f>this.zm+130)){a.sk=null;go();return true}
  if(m==='prep')return true;if(m==='hold'||m==='keep'){/* 守：开到吃紧的那一段后头放人 */const h=this.E.filter(e=>e.state==='ok'&&this.I.some(v=>D(v,e)<140)).sort((p,q)=>D(p,u)-D(q,u))[0];if(!h){if(S.t-this.t0>90)go();return true}const v=this.I.slice().sort((p,q)=>D(p,h)-D(q,h))[0];if(!v||D(v,u)<70){go();return true}if(!u.mv&&a.cd<=0){S.cmd(u,{t:'move',x:v.x,z:v.z-f*45,run:true});a.cd=6}return true}
  /* 进攻：离前沿不超过一百米，离目标二百来米下车 */const P=m==='back'?this.pt:this.goal,gx=P.x+clamp(a.lane-this.hx,-210,210)*(this.pt?.5:.85),d=hypot(gx-u.x,P.z-u.z);if(d<(this.pt?210:130)){go();return true}if(this.I.length>1&&u.z*f>this.zm+130){if(u.mv)S.cmd(u,{t:'halt'});return true}if(u.mv&&S.tick%50>9||a.cd>0)return true;const l=min(d,110);S.cmd(u,{t:'move',x:u.x+(gx-u.x)/d*l,z:u.z+(P.z-u.z)/d*l});a.cd=5;return true},
 // ---------- 坦克、步兵战车 ----------
 // 冷战的步兵人人可能背着火箭筒：车停在火箭筒够不着的地方用炮、机关炮和导弹打，步兵在前头搜；被人摸近了就倒车
 at3(e){return e._at??=e.k.msl||e.guns&&!e.k.mg&&!e.k.ags&&!e.k.aag&&!e.k.lob?2:e.cls==='inf'&&this.s.ar.slice(e.o,e.o+e.n0).some(a=>a&&a.t==='atl'&&!a.aam)?1:0},
 veh3(u,m){const S=this.s,a=u.ai,f=this.f,V=u.V;if(u.imm||m==='prep')return;const tk=V.arm[0]>=180,K=tk?210:320,N=S.near[u.id];let t=null,td=1e9;for(const e of this.E){if(e.state!=='ok'||e.sup>75||this.at3(e)!==1)continue;const d=D(e,u);if(d<td){td=d;t=e}}
  const pal=this.I.filter(v=>D(v,u)<90).length;
  /* 太近了：倒车拉开 */if(t&&td<K*(pal>1?.55:.8)&&a.cd<=0&&N.some(q=>q.e===t&&q.l)){const l=min(90,K-td+25),d=td||1,x=clamp(u.x+(u.x-t.x)/d*l,-570,570),z=clamp(u.z+(u.z-t.z)/d*l,-575,575);if(S.nv.cost(x,z,u.nk||0)<14){S.cmd(u,{t:'move',x,z,rv:1});a.cd=5;return}}
  const see=N.find(q=>q.l&&q.e.state==='ok'&&q.d<(q.e.cls==='veh'?900:tk?420:480));if(m==='hold'||m==='keep'){if(!see&&a.cd<=0){const h=this.E.filter(e=>e.state==='ok'&&this.I.some(v=>D(v,e)<170)).sort((p,q)=>D(p,u)-D(q,u))[0];if(h&&D(h,u)>K){S.cmd(u,{t:'attack',target:h.id});a.cd=12}}return}
  /* 看得见要紧的目标就停下来打，打一阵再跟上步兵 */if(see&&see.d<(see.e.cls==='veh'?900:K+60)){if(u.mv&&!(u.order.rv)){S.cmd(u,{t:'halt'})}a.sit=(a.sit||0)+1;if(a.sit<40)return}else if(a.cd<=0)a.sit=0;
  if(u.mv&&u.order.t==='move'&&S.tick%30>9||a.cd>0)return;const P=m==='back'?this.pt:this.goal,lim=this.I.length>1?this.zm-(tk?5:35):1e9;let gx=P.x+clamp(a.lane-this.hx,-260,260)*.5,gz=P.z,d=hypot(gx-u.x,gz-u.z);if(d<30)return;const l=min(d,75);let x=u.x+(gx-u.x)/d*l,z=u.z+(gz-u.z)/d*l;if(z*f>lim){if(u.z*f>lim-14)return;z=lim*f}/* 别一头开进火箭筒跟前，除非自己的步兵已经在那儿了 */if(t&&hypot(t.x-x,t.z-z)<K*.8&&!this.I.some(v=>D(v,t)<90))return;S.cmd(u,{t:'move',x,z});a.cd=6;a.sit=0},
 // ---------- 直升机 ----------
 hel(m){const S=this.s,f=this.f;for(const u of S.units){if(u.side!==this.side||u.cls!=='air'||!u.A?.hel||u.n<1||u.as!=='in')continue;const a=u.ai??={cd:3+this.r()*5,lane:u.x};if(a.cd>0){a.cd--;continue}if(u.A.atk||u.A.rk&&!u.A.cap)this.gunship(u,m,a);else if(u.A.cap)this.lift(u,m,a)}},
 // 武装直升机：带导弹的先打坦克，别的打炮和机枪；防空太密就不进去
 gunship(u,m,a){const S=this.s;a.cd=5;if(this.T<18)return;const J=u.hj;if(J.t==='atk'&&(a.till||0)>this.T)return;let b=null,bs=16;const M=u.A.msl&&u.pl.some(p=>p.on&&p.ms>0);for(const e of this.E){if(e.state!=='ok'||e.cls==='gen'||S.pals(u,e.x,e.z,30))continue;const hv=e.cls==='veh'&&e.V.arm[1]>=30;let s=hv?(M?85:0):e.cls==='veh'?70:e.guns?62:e.k.aam?50:26+e.n;if(e.hin)s-=18;s-=this.hot(e.x,e.z,1)*9;s-=D(e,u)*.02;s+=this.r()*14;if(S.units.some(v=>v!==u&&v.side===this.side&&v.cls==='air'&&v.hj?.e===e.id))s-=22;if(s>bs){bs=s;b=e}}
  if(b){S.cmd(u,{t:'attack',target:b.id});a.till=this.T+35;return}if(J.t==='atk')return;/* 没目标：跟在前沿后头悬着看 */const x=clamp(a.lane*.7,-420,420),z=(this.zm-90)*this.f;if(hypot(x-u.x,z-u.z)>150&&(m==='adv'||m==='back')){S.cmd(u,{t:'move',x,z,dir:this.fd});a.cd=8}},
 // 运输直升机：带着人就找一块不烫的空地放下去；空着就回去接后头够不着前沿的班
 lift(u,m,a){const S=this.s,f=this.f;a.cd=6;if(u.unl||u.hj.t==='land'||u.hj.t==='hov'&&u.hj.x!==undefined&&u.speed>6)return;if(S.units.some(e=>e.brd===u))return;
  if(u.car){if(this.T<(a.go??=(this.role==='att'?this.prep:this.prep+4)+this.r()*20+4))return;const hold=m==='hold'||m==='keep'||m==='prep';let b=null,bs=-1e9;const P=this.pt&&m!=='keep'?this.pt:this.goal,h=hold?this.E.filter(e=>e.state==='ok'&&this.I.some(v=>D(v,e)<150)).sort((p,q)=>D(p,u)-D(q,u))[0]:null;if(hold&&!h&&this.T<(a.go+150))return;
   for(let k=0;k<26;k++){let x,z;if(hold){const c=h||P;x=c.x+(this.r()-.5)*220;z=(this.zm-40-this.r()*70)*f}else{const s=this.r()<.5?-1:1;x=clamp(P.x+s*(90+this.r()*230),-520,520);z=P.z-f*(170-this.r()*190)}const t=this.hot(x,z,1),near=this.I.some(v=>hypot(v.x-x,v.z-z)<260)?.5:0;const s=-t*1.5+near-hypot(x-P.x,z-P.z)*.0022+this.r()*.3;if(s>bs){bs=s;b=[x,z,t]}}
   if(!b)return;if(b[2]>3.4&&!hold){/* 哪儿都太烫：放到自己人后头 */b=[clamp(this.goal.x*.4+a.lane*.4,-500,500),(this.zm-55)*f]}if(S.cmd(u,{t:'land',x:b[0],z:b[1],un:1})){a.cd=20}else a.cd=8;return}
  if(m==='prep'||u.pl.every(p=>p.hp<u.A.hp*.45))return;/* 后队里离前沿最远的 */const e=this.I.filter(e=>!e.brd&&!e.hin&&!e.k.snp&&!e.k.aam&&!e.k.foeV&&this.zm-e.z*f>140&&!S.near[e.id].some(q=>q.d<450)&&S.fits(e,u)).sort((p,q)=>p.z*f-q.z*f)[0];if(e&&S.cmd(u,{t:'pick',target:e.id})){a.cd=20;a.go=0}},
 // ---------- 防空组、导弹组 ----------
 // 肩扛防空导弹：跟在前沿后面七八十米的掩体里
 sam(u){const S=this.s,a=u.ai;if(u.mv||a.cd>0||u.sup>45)return;const gap=this.zm-70-u.z*this.f;if(abs(gap)<50){a.cd=6;return}if(gap<0){a.cd=8;return}const b=this.next(u,clamp(a.lane*.8,-520,520),u.z+this.f*min(80,gap),min(80,gap+10));if(b)this.mv(u,b,false);a.cd=8},
 // 反坦克导弹、无后坐力炮、自动榴弹：看得见目标就待着打，太久没目标才往前挪
 // 附近哪儿看得见敌人的车（或敌人会来的那一带）
 over(u,R){const S=this.s,W=S.w,f=this.f,k=u.k,T=[];for(const e of this.E)if(e.state==='ok'&&(k.msl?e.cls==='veh':1)&&D(e,u)<(k.range||700)*1.1)T.push([e.x,e.z,3]);T.length=min(T.length,5);const P=this.pt||this.goal;for(const h of[-190,-60,60,190])for(const r of[200,340,480])T.push([clamp(u.x+h*(r/300),-585,585),clamp(u.z+f*r,-585,585),.45]);if(this.pt)T.push([P.x,P.z,1]);const v=(x,z)=>{let s=0;for(const t of T)if(W.los(x,z,1.2,t[0],t[1],1.7))s+=t[2];return s};const s0=v(u.x,u.z);let b=null,bs=s0+1.3;for(let q=0;q<46;q++){const A=q*2.4,r=R*Math.sqrt((q+1)/46),x=u.x+cos(A)*r,z=u.z+sin(A)*r;if(max(abs(x),abs(z))>570||z*f>this.zm+15||S.nv.cost(x,z,0)>5||this.M.some(o=>o!==u&&hypot(o.x-x,o.z-z)<16)||this.hot(x,z)>1.6)continue;const s=v(x,z)-r/R*.9;if(s>bs){bs=s;b=[x,z]}}return b},
 atm(u,m){const S=this.s,a=u.ai;if(u.mv||a.cd>0||u.sup>45)return;const R=(u.k.range||700)*.9;if(S.near[u.id].some(q=>q.l&&q.d<R&&(!u.k.msl||q.e.cls==='veh'))){a.idle=0;return}a.idle=(a.idle||0)+1;/* 看不见就换个能俯瞰的地方 */if(!u.k.ags&&a.idle%14===6&&this.T>5){const b=this.over(u,m==='adv'||m==='back'?130:90);if(b){this.mv(u,b,false);a.cd=10;return}}if(m!=='adv'&&m!=='back')return;const gap=this.zm-30-u.z*this.f;if(a.idle>10&&gap>70||gap>220){const b=this.next(u,clamp(a.lane*.75,-540,540),u.z+this.f*min(120,gap),min(110,gap));if(b&&S.nv.cost(b[0],b[1],0)<8){this.mv(u,b,false);a.cd=14;a.idle=0}}}
};
