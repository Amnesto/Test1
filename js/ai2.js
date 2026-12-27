// 遭遇战的电脑指挥官：不认地名，只认方向（f 朝敌）、据点和敌我兵力。
import {AI} from './ai.js';
const {hypot,PI,abs,atan2,cos,sin,max,min,sign}=Math,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},clamp=(x,a,b)=>x<a?a:x>b?b:x;
const D=(a,b)=>hypot(a.x-b.x,a.z-b.z),foot=u=>u.cls==='inf',ok=u=>u.state==='ok'&&u.n>0;
export const commander=(sim,side,style,skill)=>sim.sc.field?new General(sim,side,style,skill):new AI(sim,side,style,skill);
const shy=k=>k.skirm===1&&(k.range>150||k.proj),far=k=>k.range>150&&!k.proj; // 散开打的
const worth=u=>(u.k.cost||0)/(u.k.n||1)*u.n;
export class General{
 constructor(sim,side,style='std',skill=1){Object.assign(this,{s:sim,side,style,k:skill,t0:sim.t});const S=this.S=sim.sc.sides[side].home>0;this.f=S?-1:1;this.fd=S?PI:0;this.role=sim.sc.sides[side].role||'meet';this.pt=sim.sc.point;this.mode=this.role==='att'?'adv':'hold';
  const M=this.mine(1),L=M.filter(u=>foot(u)&&u.form!=='garrison'),fz=L.length?max(...L.map(u=>u.z*this.f)):0;this.cx=M.reduce((s,u)=>s+u.x,0)/max(1,M.length);
  for(const u of M){const a=u.ai={hx:u.x,hz:u.z,hd:u.dir,cd:0,job:null,lane:u.x};if(foot(u))a.job=u.form==='garrison'?'fort':shy(u.k)?'skirm':fz-u.z*this.f>38?'reserve':'line'}
  if(!M.some(u=>u.ai.job==='line'))for(const u of M)if(u.ai.job==='reserve')u.ai.job='line';
  // 农庄就在战场中间：派一个营去占
  if(this.role==='meet'&&sim.sc.near&&L.length>=3){const u=L.slice().sort((a,b)=>(b.k.skirm?1:0)-(a.k.skirm?1:0)||abs(a.x+22)-abs(b.x+22))[0];u.ai.job='farm'}
  // 祖鲁人的牛角阵：两翼的青年团远远绕过去
  if(sim.sc.sides[side].nat==='zu'){const Z=L.filter(u=>u.k.spd>1.1).sort((a,b)=>a.x-b.x);if(Z.length>3)for(let i=0;i<max(1,Z.length>>2);i++){Z[i].ai.horn=-1;Z[Z.length-1-i].ai.horn=1}}
  const A=M.filter(u=>u.cls==='art'),E=sim.units.filter(u=>u.side!==side),g=l=>l.filter(u=>u.cls==='art').reduce((s,u)=>s+worth(u),0);this.gun=g(M)-g(E);this.deep=L.some(u=>!u.k.range);this.wait=A.length&&this.gun>350?130:A.length&&this.gun>=0?55:18;
  if(!['bz','ia','gp','rr','re','em','hm','lm','bx'].includes(sim.sc.era))return;
  // 弓弩明显占优：站住等对方来，别自己往上凑
  const sh=l=>l.reduce((s,u)=>s+(foot(u)&&u.k.proj?worth(u)*(u.k.range/125)**2:0),0),q=sh(M),w=sh(E);if(q>1500&&q>w*1.5)this.wait=max(this.wait,150);
  // 对面只有刀矛、自己有枪炮：站稳了等他们冲过来
  const fp=l=>l.reduce((s,u)=>s+(u.k.range?worth(u):0),0);if(fp(M)>.35*M.reduce((s,u)=>s+worth(u),0)&&fp(E)<.08*E.reduce((s,u)=>s+worth(u),0))this.wait=max(this.wait,420);
  // 骑射手多：先放他们出去拉扯两三分钟，步兵和重骑压后
  const H=M.filter(u=>u.ha).reduce((s,u)=>s+worth(u),0);this.har=H>.22*M.reduce((s,u)=>s+worth(u),0);this.har=this.har&&w<H*.62;if(this.har)this.wait=max(this.wait,190)}
 mine(all){return this.s.units.filter(u=>u.side===this.side&&u.n>0&&(all||u.state==='ok'))}
 foes(){return this.s.units.filter(u=>u.side!==this.side&&u.n>0&&u.seen<8)}
 go(u,x,z,dir,run,files){const o=u.order;x=clamp(x,-585,585);z=clamp(z,-590,590);if(o.t==='move'&&hypot(o.x-x,o.z-z)<9&&!!u.run===!!run)return;if(o.t==='hold'&&hypot(u.x-x,u.z-z)<5&&abs(wrap(u.dir-dir))<.3)return;this.s.cmd(u,{t:'move',x,z,dir,run,files})}
 near(u,E,f){let b=null,bd=1e9;for(const e of E){if(f&&!f(e))continue;const d=D(e,u);if(d<bd){bd=d;b=e}}return b&&{e:b,d:bd}}
 hit(u,e,run=true){return this.s.cmd(u,{t:'attack',target:e.id,charge:true,run})}
 step(){const S=this.s;if(S.over||S.tick%10!==(this.side?3:7)||this.style==='passive')return;const T=this.T=S.t-this.t0,M=this.M=this.mine(),E=this.E=this.foes(),f=this.f;
  for(const u of M){u.ai??={hx:u.x,hz:u.z,hd:this.fd,cd:0,job:foot(u)?'line':null,lane:u.x};if(u.ai.cd>0)u.ai.cd--}
  const L=M.filter(u=>foot(u)&&u.form!=='garrison'),F=L.filter(u=>u.ai.job==='line'||u.ai.job==='skirm'),B=F.length?F:L.length?L:M;this.L=L;const zs=B.map(u=>u.z*f).sort((a,b)=>b-a);this.zf=zs.length?zs[zs.length>>1]:0;this.mx=B.reduce((s,u)=>s+u.x,0)/max(1,B.length);
  // 敌人大概在哪：看得见的步兵和炮兵，否则按据点或对面部署区
  const K=E.filter(e=>ok(e)&&e.cls!=='gen'&&e.form!=='garrison'),H=K.filter(e=>e.cls!=='cav'),Q=H.length?H:K;const zn=S.sc.zones[1-this.side];this.ec=Q.length?{x:Q.reduce((s,e)=>s+e.x,0)/Q.length,z:Q.reduce((s,e)=>s+e.z,0)/Q.length,w:max(...Q.map(e=>abs(e.x-Q.reduce((s,q)=>s+q.x,0)/Q.length)))}:{x:(zn.x0+zn.x1)/2,z:(zn.z0+zn.z1)/2,w:120};
  this.gap=K.length?min(...K.map(e=>(e.z-this.zf*f)*f)):9e9;this.close=K.length?min(...K.map(e=>{const n=this.near(e,M);return n?n.d:9e9})):9e9;
  // 姿态：炮多先轰一阵；兵少或被人逼近就站住打；拖太久必须动手
  if(this.role==='att')this.mode=T>12?'adv':'hold';
  else if(this.role==='meet'){const st=S.str||[1,1],lead=st[this.side]-st[1-this.side];if(this.mode==='hold'){if(T>this.wait&&(this.close>170||T>this.wait+70||lead<-.05))this.mode='adv'}else if(K.length&&lead>.12&&this.close<150&&K.some(e=>foot(e)&&e.order.t!=='hold')&&T<600){this.mode='hold';this.wait=T+60}}
  else{// 守方：站住等，敌人贴上来就反击一阵；据点丢了去夺回来
   if(this.close<118)this.cm=T+22;this.mode=T<(this.cm||0)?'adv':'hold'}
  this.lost=this.pt&&this.role==='def'&&S.pt&&(S.pt.owner!==this.side||S.pt.cap>4);
  if(this.style==='rush'){for(const u of M)if(u.form!=='garrison'&&u.cls!=='art'&&u.cls!=='gen'&&u.order.t==='hold'){const e=this.near(u,E,ok);if(e)this.hit(u,e.e);else this.go(u,u.x,this.ec.z,this.fd,true)}return}
  for(const u of M){if(foot(u))this.inf(u);else if(u.cls==='cav')this.cav(u);else if(u.cls==='art')this.art(u);else this.gen(u)}}
 threat(u){let b=null,bd=1e9;for(const e of this.E){if(e.cls!=='cav'||e.state!=='ok')continue;const d=D(e,u),tow=cos(wrap(atan2(u.x-e.x,u.z-e.z)-e.dir)),r=e.charge||e.order.target===u.id?165:e.speed>2&&tow>.6?125:62;if(d<r&&d<bd){b=e;bd=d}}return b&&{e:b,d:bd}}
 inf(u){const S=this.s,a=u.ai,E=this.E,f=this.f;if(u.form==='garrison')return;const pk=u.pk,mel=!u.k.range||u.spent;if(u.spent&&a.job==='skirm')a.job='line';
  // 防骑兵
  const c=this.threat(u);
  if(c&&S.staked(u)&&u.engaged<=0)return;// 站在木桩后面照样放箭
  if(c&&(pk||u.sp)&&u.form!=='square'&&u.engaged<=0){const q=this.near(u,E,e=>foot(e)&&ok(e));if(!(q&&q.d<45)&&c.d<135){const w=atan2(c.e.x-u.x,c.e.z-u.z);if(u.order.t!=='hold')S.cmd(u,{t:'halt'});if(!u.k.nosq&&E.some(e=>e!==c.e&&e.cls==='cav'&&ok(e)&&D(e,u)<130&&abs(wrap(atan2(e.x-u.x,e.z-u.z)-w))>1.3)&&S.r()<.6*this.k){S.cmd(u,{t:'form',form:'square'});a.sq=6}else u.want=w;return}}
  // 没有刺刀的躲到枪阵后面；身边没有枪阵的刀手就迎上去围着砍
  else if(c&&!c.e.big&&u.k.nosq&&u.engaged<=0){const P=this.near(u,this.L,m=>m.pk||m.sp);if(P&&P.d<150){if(!(a.hide>0)&&c.d>34){const w=atan2(P.e.x-c.e.x,P.e.z-c.e.z);a.hide=9;this.go(u,P.e.x+sin(w)*23,P.e.z+cos(w)*23,wrap(w+PI),true)}}else if(mel&&c.d<66&&a.cd<=0){this.hit(u,c.e);a.cd=26;return}if(a.hide>0){a.hide--;return}}
  else if(c&&!c.e.big&&u.form!=='square'&&u.engaged<=0){const q=this.near(u,E,e=>foot(e)&&ok(e));if(!(q&&q.d<70&&c.d>110)&&S.r()<.75*this.k){S.cmd(u,{t:'halt'});S.cmd(u,{t:'form',form:'square'});a.sq=6;return}}
  if(u.form==='square'){if(c)a.sq=7;else if(--a.sq<=0)S.cmd(u,{t:'form',form:a.job==='skirm'?'skirm':this.mode==='adv'&&!this.deep&&!this.near(u,E,e=>D(e,u)<130)?'column':'line'});return}
  // 象和战车冲过来：老兵站定，队伍自己会让出通道；等它们慢下来再围上去捅
  if(c&&c.e.big&&!pk&&u.engaged<=0&&a.job!=='skirm'&&u.form!=='skirm'){const e=c.e,slow=e.big==='ele'?c.d<16+e.hd:e.speed<2.6&&c.d<34;if(slow&&a.cd<=0&&u.morale>30){this.hit(u,e);a.cd=24;return}if(c.d<95){if(u.form==='column')S.cmd(u,{t:'form',form:'line'});if(u.order.t!=='hold'&&!(u.charge&&D(S.units[u.order.target]||u,u)<40))S.cmd(u,{t:'halt'});u.want=atan2(e.x-u.x,e.z-u.z);return}}
  if(u.engaged>0&&u.charge)return;
  const N=this.near(u,E,e=>ok(e)&&e.cls!=='gen'),V=S.near[u.id].filter(q=>q.l&&ok(q.e)&&q.e.cls!=='gen'),v=V.find(q=>q.e.form!=='garrison'),hard=u.k.nosq?-14:u.k.atk>1.3?14:0;
  // 白刃：对方动摇就上；高地兵、老近卫更敢上
  if(!mel&&N&&N.d<78&&foot(N.e)&&N.e.form!=='garrison'&&u.fat<.6&&a.cd<=0&&N.e.morale<44+hard&&u.morale>N.e.morale+12-hard*.7){this.hit(u,N.e);a.cd=25;return}
  if(N&&N.d<62&&N.e.cls==='art'&&a.cd<=0){this.hit(u,N.e);a.cd=20;return}
  if(u.charge&&a.cd<8)S.cmd(u,{t:'halt'});if(u.charge)return;
  if(a.job==='skirm'){this.skirm(u,N,v);return}
  // 火枪手让开扑上来的刀枪
  if(u.k.nosq&&!mel){if(a.back>0){a.back--;return}if(N&&foot(N.e)&&!N.e.k.range&&N.d<46&&a.cd<=0&&this.L.some(m=>!m.k.range&&D(m,u)<130)){this.go(u,u.x,u.z-f*48,this.fd,true);a.back=7;a.cd=20;return}}
  if(a.job==='farm'){this.farm(u);return}
  // 据点告急：最近的三个营加预备队去夺回来
  if(this.lost){const P=this.pt,R=this.L.slice().sort((p,q)=>D(p,P)-D(q,P)).slice(0,3);if(R.includes(u)||a.job==='reserve'){const e=this.near(P,E,e=>ok(e)&&e.cls!=='gen'&&e.cls!=='art');if(e&&e.d<P.r+40&&D(e.e,u)<95&&u.morale>42&&a.cd<=0&&e.e.form!=='garrison'){this.hit(u,e.e);a.cd=24;return}if(P.farm&&S.farm.unit&&S.farm.unit.side!==this.side){this.storm(u,S.farm.unit);return}if(!(v&&v.d<85)){this.go(u,P.x+(u.id%3-1)*34,P.z-f*14,this.fd,D(u,P)>40);return}}}
  if(this.deep&&u.k.nosq&&!mel&&this.slot(u,E))return;
  if(mel&&this.brawl(u,E))return;
  if(this.mode==='hold'){this.stand(u,N,mel?null:v);return}
  this.push(u,N,mel?null:v)}
 // 火枪手被自己人挡住枪口：就近找个空当站过去
 slot(u,E){const S=this.s,a=u.ai,R=u.k.range;if(a.fs>0){a.fs--;if(u.order.t==='move')return true;a.fs=0}if(u.tgt||u.engaged>0){a.blk=0;return false}let e=null,bd=R+55;for(const q of E){if(!ok(q)||q.cls==='gen'||q.form==='garrison')continue;const d=D(q,u);if(d<bd){bd=d;e=q}}if(!e){a.blk=0;return false}if(bd<R*.95&&!S.blocked(u,e,bd,false)){a.blk=0;return false}a.blk=(a.blk||0)+1;if(a.blk<4)return false;a.blk=0;
  let b=null,bs=70;for(let i=-8;i<=8;i++)for(let j=-1;j<=4;j++){const x=u.x+i*11,z=u.z+this.f*j*11,d=hypot(e.x-x,e.z-z);if(d>R*.9||d<48&&!e.k.range)continue;const s=hypot(x-u.x,z-u.z)+abs(d-72)*.25;if(s>=bs)continue;if(this.L.some(m=>m!==u&&abs(m.x-x)<(m.hw+u.hw)*.92&&abs(m.z-z)<(m.hd||4)+(u.hd||4)+3))continue;if(S.blocked({x,z,side:u.side},e,d,false,u))continue;bs=s;b=[x,z]}
  if(!b)return false;a.job='line';a.hx=b[0];a.hz=b[1];a.fs=12;this.go(u,b[0],b[1],atan2(e.x-b[0],e.z-b[1]),bs>30);return true}
 // 没有枪的步兵：长枪慢慢推过去，刀盾手跑着扑过去。返回 true 表示这一拍已经安排好了
 brawl(u,E){const S=this.s,a=u.ai,pk=u.pk||u.sp,n=(()=>{let b=null,bd=1e9;for(const e of E){if(!ok(e)||e.cls==='gen'||e.cls==='cav'||e.form==='garrison')continue;const d=D(e,u),q=d+this.L.filter(m=>m!==u&&m.order.target===e.id&&m.order.t==='attack').length*30;if(q<bd){bd=q;b={e,d}}}return b})();if(!n){a.hold=0;return false}const e=n.e,hot=u.recent>6,hold=this.mode==='hold',R=a.horn||!pk&&far(e.k)?max(112,(e.k.range||0)*.8):hold?(pk?50:78):(pk?92:112);if(hold&&u.sp&&S.swall(u)&&!e.k.range){a.hold=0;return false}if(n.d>R&&!(hot&&n.d<135)){a.hold=0;return false}a.hold=(a.hold||0)+1;
  const go=!pk||hold||n.d<58||hot||a.hold>14||e.morale<66||e.cls==='art'||!this.L.some(m=>m.k.range&&m.ai.job==='line');if(go&&a.cd<=0&&u.morale>26&&(!pk||e.pk||u.fat<.85)){if(u.form==='column')S.cmd(u,{t:'form',form:'line'});this.hit(u,e,!pk||n.d<42);a.cd=pk?46:40;a.hold=0;return true}
  if(!hold&&u.order.t==='move')S.cmd(u,{t:'halt'});return!hold}
 // 守：站在自己的位置上，敌人近了就打，前线有缺口预备队补上
 stand(u,N,v){const S=this.s,a=u.ai;if(a.job==='reserve'){const g=S.units.find(m=>m.side===this.side&&foot(m)&&m.ai?.job==='line'&&!ok(m)&&!m.ai.rel);if(g){g.ai.rel=1;a.job='line';a.hx=g.ai.hx;a.hz=g.ai.hz}}
  if(this.role==='meet'&&!a.set){a.set=1;a.hx=u.x;a.hz=u.z}if(v&&v.d<(far(u.k)?u.k.range*.92:max(92,u.k.proj?u.k.range*.85:0))){if(u.form!=='line')S.cmd(u,{t:'form',form:'line'});if(u.order.t==='move')S.cmd(u,{t:'halt'});
   // 守方对射占了上风，也敢反冲
   if(this.role==='def'&&v.d<80&&foot(v.e)&&v.e.form!=='garrison'&&a.cd<=0&&u.morale>58&&u.fat<.5){a.hold=(a.hold||0)+1;if(a.hold>30&&v.e.morale<58&&u.morale>v.e.morale+8){this.hit(u,v.e);a.cd=30;a.hold=0}}return}
  // 自己面前没人，友邻在挨打：靠过去打侧射
  if(this.role==='def'&&!(N&&N.d<165)&&u.morale>45){let b=null,bd=330;for(const e of this.E){if(!foot(e)||!ok(e)||e.form==='garrison')continue;const q=D(e,u);if(q<bd&&this.L.some(m=>m!==u&&D(m,e)<105)){bd=q;b=e}}if(b){const q=atan2(u.x-b.x,u.z-b.z);this.go(u,b.x+sin(q)*84,b.z+cos(q)*84,wrap(q+PI),bd>150);return}}
  const d=hypot(u.x-a.hx,u.z-a.hz);if(d>9&&u.order.t!=='attack')this.go(u,a.hx,a.hz,a.hd,d>90);else if(u.form==='column'&&u.order.t==='hold')S.cmd(u,{t:'form',form:'line'})}
 // 攻：纵队推进，进入射程展开成横队，对射一阵再冲
 push(u,N,v){const S=this.s,a=u.ai,f=this.f,T=this.T;a.set=0;
  if(a.job==='reserve'){const down=S.units.some(m=>m.side===this.side&&foot(m)&&m.ai?.job==='line'&&!ok(m)&&!m.ai.rel);if(down||this.close<110&&T>this.wait+(this.k>1?70:120)||!this.L.some(m=>m.ai.job==='line'))a.job='line';else{const z=this.zf-85;if(z-u.z*f>12)this.go(u,a.lane,z*f,this.fd,false);return}}
  const g=this.pt?.farm&&this.role==='att'?S.farm.unit:null;if(g&&g.side!==this.side){const R=this.L.filter(m=>m.ai.job==='line').sort((p,q)=>D(p,this.pt)-D(q,this.pt)).slice(0,3);if(R.includes(u)&&!(v&&v.d<80)){this.storm(u,g);return}}
  const fr=far(u.k)?u.k.range*.86:118;if(v&&v.d<fr){const e=v.e;if(u.form!=='line'&&v.d<fr-6){S.cmd(u,{t:'halt'});S.cmd(u,{t:'form',form:'line'});u.want=atan2(e.x-u.x,e.z-u.z);a.hold=0;return}
   if(u.form==='line'){a.hold=(a.hold||0)+1;if(u.order.t==='move')S.cmd(u,{t:'halt'});if(v.d>(far(u.k)?u.k.range*.64:90)&&a.hold>8&&u.order.t==='hold'&&u.dis<1.2)S.cmd(u,{t:'attack',target:e.id});const q=u.k.atk>1.3?26:75;if(!u.k.nosq&&foot(e)&&a.hold>q&&u.morale>50&&e.morale<(q<50?84:62)&&v.d<150&&a.cd<=0){this.hit(u,e);a.cd=30;a.hold=q>>1}}return}
  a.hold=0;if(u.order.t==='attack')return;if(u.form==='line'&&!this.deep&&!(N&&N.d<150))S.cmd(u,{t:'form',form:'column'});
  // 别一个营单独冲在前面
  if(u.z*f>this.zf+45&&this.gap>60&&u.order.t==='move'&&(!N||N.d>150)){S.cmd(u,{t:'halt'});return}
  if(a.horn&&this.E.some(ok)){const C=this.ec,X=C.x+a.horn*(C.w+95);if(abs(u.x-X)>40&&(C.z-u.z)*f>-20){this.go(u,X,C.z-f*20,atan2(X-u.x,C.z-u.z),(C.z-u.z)*f<330);return}}
  const C=this.ec,P=this.role==='att'?this.pt:null,lane=C.x+clamp(a.lane-this.cx,-C.w-50,C.w+50);let x=u.x+clamp(lane-u.x,-70,70),z=C.z;const n=this.near(u,this.E,e=>ok(e)&&e.cls!=='gen'&&e.cls!=='cav'&&e.form!=='garrison');if(n&&n.d<260){x=this.deep?u.x+clamp(n.e.x-u.x,-30,30):n.e.x;z=n.e.z}else if(P&&S.pt?.owner!==this.side&&(this.gap>120||!this.E.length)){x=P.x+clamp(a.lane-this.cx,-90,90);z=P.z}else if(!n&&!this.E.some(ok)){z=clamp(u.z+f*180,-560,560)}
  if(P&&S.pt?.owner===this.side&&!n){this.go(u,P.x+clamp(a.lane-this.cx,-80,80),P.z+f*22,this.fd,false);return}
  if(this.deep)x+=this.room(u);this.go(u,x,z,atan2(x-u.x,z-u.z),false)}
 // 纵深厚的部队各走各的道，别叠在一起
 room(u){let s=0;for(const m of this.L){if(m===u||abs(m.z-u.z)>26)continue;const d=u.x-m.x,w=(m.hw+u.hw)*.95+3;if(abs(d)<w)s+=(d>0||d===0&&u.id>m.id?1:-1)*(w-abs(d))*.8}return clamp(s,-45,45)}
 // 散兵：保持在射程边上，被逼近就退
 skirm(u,N,v){const S=this.s,a=u.ai,R=u.k.range,f=this.f;const B=this.near(u,this.E,e=>ok(e)&&e.big),e=B&&B.d<R*3.2?B:this.near(u,this.E,e=>ok(e)&&e.cls!=='gen'&&e.cls!=='cav'&&e.form!=='garrison');if(u.form!=='skirm'&&!(N&&N.d<70))S.cmd(u,{t:'form',form:'skirm'});if(a.back>0){a.back--;return}
  if(B&&B.d<24+B.e.hd&&a.cd<=0){const q=atan2(u.x-B.e.x,u.z-B.e.z);this.go(u,u.x+sin(q)*46,u.z+cos(q)*46,wrap(q+PI),true);a.back=6;a.cd=5;return}
  if(N&&N.d<R*(u.k.jn?.6:.36)&&foot(N.e)&&a.cd<=0){const q=atan2(u.x-N.e.x,u.z-N.e.z);const m=u.k.jn?36:62;this.go(u,u.x+sin(q)*m,u.z+cos(q)*m,wrap(q+PI),true);a.back=u.k.jn?5:9;a.cd=6;return}
  if(v&&v.d<R*.88){if(u.order.t==='move')S.cmd(u,{t:'halt'});u.want=atan2(v.e.x-u.x,v.e.z-u.z);return}
  if(this.mode==='hold'&&!(u.k.jn&&this.role==='meet'&&this.T>4)){if(e&&e.d<R*1.5&&e.d>R*.85){}else if(hypot(u.x-a.hx,u.z-a.hz)>14&&u.order.t==='hold'&&!(v&&v.d<R))this.go(u,a.hx,a.hz,this.fd,false);return}
  const ahead=u.z*f-this.zf;if(ahead>(u.k.jn?140:95)&&(!e||e.d>R*1.6)){if(u.order.t==='move')S.cmd(u,{t:'halt'});return}
  if(e)this.go(u,e.e.x+(u.x-e.e.x)*(R*.72/max(e.d,1)),e.e.z+(u.z-e.e.z)*(R*.72/max(e.d,1)),atan2(e.e.x-u.x,e.e.z-u.z),ahead<(u.k.jn?75:20));else this.go(u,a.lane,(this.zf+55)*f,this.fd,ahead<10)}
 storm(u,g){const S=this.s,a=u.ai,R=S.farmRect,d=max(max(R.x0-u.x,u.x-R.x1),max(R.z0-u.z,u.z-R.z1));if(u.order.t==='attack'&&u.charge)return;a.st=(a.st||0)+(d<70?1:0);if(d<75&&a.cd<=0&&(g.morale<54||g.n<g.n0*.65||a.st>70)){this.hit(u,g);a.cd=60;a.st=20;return}if(u.order.t!=='attack')S.cmd(u,{t:'attack',target:g.id});if(d<62&&u.form==='column')S.cmd(u,{t:'form',form:'line'})}
 farm(u){const S=this.s,F=S.farm,g=F.unit;if(g&&g!==u&&g.n>0){if(g.side===this.side||this.T>240||this.E.some(e=>ok(e)&&e.form!=='garrison'&&D(e,u)<110)){u.ai.job='line';return}this.storm(u,g);return}if(u.order.t!=='garrison')S.cmd(u,{t:'garrison',run:true})}
 // 骑射手：绕着步兵射，被追就拉开（规则里自己会退），对方散了才冲
 bow(u){const S=this.s,a=u.ai,E=this.E,f=this.f;if(u.charge){a.ct=(a.ct||0)+1;if(a.ct>24||u.engaged<=0&&a.ct>14){a.ct=0;const w=S.units[u.order.target]??u;const q=atan2(u.x-w.x,u.z-w.z);this.go(u,u.x+sin(q)*80,u.z+cos(q)*80,wrap(q+PI),true);a.back=9}return}
  if(a.back>0){a.back--;return}if(u.fat>.72&&!(this.near(u,E,ok)?.d<90)){if(u.order.t==='attack')S.cmd(u,{t:'halt'});return}
  let b=null,bs=-1e9;const cur=u.order.t==='attack'?u.order.target:-1;for(const e of E){if(e.cls==='gen'||e.form==='garrison'||!ok(e))continue;const d=D(e,u);if(this.mode==='hold'&&d>(this.har?520:230))continue;let s=-d*.5-(foot(e)&&e.k.range>u.k.range?13:0)+(foot(e)?24:e.cls==='art'?10:0)+(100-e.morale)*.35-this.M.filter(m=>m!==u&&m.order.target===e.id).length*17+(e.id===cur?18:0)-(S.swall(e)?14:0)+(d<48?60:0)+(e.k.parr??1)*16;if(s>bs){bs=s;b=e}}
  if(!b){if(this.mode==='adv')this.go(u,clamp(this.ec.x+sign(a.hx-this.cx||1)*110,-560,560),(this.ec.z*f-90)*f,this.fd,false);return}
  const d=D(b,u);if(d<95&&u.morale>55&&u.fat<.6&&b.morale<34&&!(b.pk&&b.dis<2)){a.ct=0;this.hit(u,b);return}if(cur!==b.id)S.cmd(u,{t:'attack',target:b.id})}
 cav(u){if(u.ha)return this.bow(u);if(u.big==='ele'||u.k.scy)return this.beast(u);const S=this.s,a=u.ai,E=this.E,f=this.f,T=this.T;if(u.order.t==='attack'){const e=S.units[u.order.target];a.ct=(a.ct||0)+1;const far=(e.z-this.zf*f)*f>190&&e.cls!=='art'&&foot(e);if(a.ct>38||u.fat>.8||far||e.state==='rout'&&a.ct>14){a.ct=0;a.back=26;const x=clamp(this.mx+sign(a.hx-this.cx||1)*90,-560,560);this.go(u,x,(this.zf-75)*f,this.fd,true)}return}
  if(a.back>0){a.back--;if(u.order.t==='hold')a.back-=2;const c=this.near(u,E,e=>e.cls==='cav'&&ok(e));if(!(c&&c.d<75))return}a.ct=0;if(u.fat>.55)return;
  const shyE=S.fearful(u);let best=null,bs=30;const hot=(this.har?T>250:this.close<150)||T>320,big=(u.k.spd||1)>1;for(const e of E){if(e.cls==='gen'||e.form==='garrison')continue;const d=D(e,u);if(d>(e.cls==='art'?340:265))continue;if(shyE&&E.some(q=>q.big==='ele'&&ok(q)&&D(q,e)<q.hw+34))continue;if(e.form==='square'&&e.dis<2)continue;const fl=abs(wrap(atan2(u.x-e.x,u.z-e.z)-e.dir));let s=(e.cls==='cav'?70:e.cls==='art'?86:30)+(100-e.morale)*.75+fl*(big?21:16)-d*.22+(e.form==='column'?14:0)+(e.form==='skirm'&&foot(e)?34:0)+(e.state==='rout'?(big?4:-14):0)+(e.engaged>0?18:0)+e.fat*20;
   if(foot(e)&&ok(e)&&(e.pk||e.sp&&e.morale>40||S.staked(e))&&e.dis<2){if(fl<1.1)continue;s-=14}if(foot(e)&&e.k.nosq&&!e.sp&&ok(e))s+=e.k.acav?6:22;if(foot(e)&&ok(e)&&far(e.k)&&fl<1.2&&e.morale>40&&e.form!=='skirm')s-=42;if(e.ha)s-=26;if(foot(e)&&ok(e)){if(!hot&&this.mode==='adv'&&e.form!=='skirm')continue;if(e.morale>62&&fl<1.2)s-=(big?40:26)}if(this.mode==='hold'&&(e.z-this.zf*f)*f>210&&e.cls!=='cav')continue;if(e.cls==='art'){const g=E.filter(q=>ok(q)&&q!==e&&q.cls!=='gen'&&q.cls!=='art'&&D(q,e)<75).length;s-=g*24;if(!hot&&T<60)s-=40}if(this.lost&&D(e,this.pt)<130)s+=40;
   if(e.cls==='cav'&&u.k.atk*u.k.def*u.n*(1-.4*u.fat)<e.k.atk*e.k.def*e.n*.62)s-=45;s-=this.M.filter(m=>m!==u&&m.cls==='cav'&&m.order.target===e.id).length*22;if(s>bs){bs=s;best=e}}
  if(best){this.hit(u,best);return}
  if(this.mode==='adv'){const s=sign(a.hx-this.cx||1),x=clamp(this.mx+s*(90+max(0,...this.L.map(m=>(m.x-this.mx)*s))),-560,560),z=(this.zf-58)*f;if(hypot(u.x-x,u.z-z)>28)this.go(u,x,z,this.fd,false)}
  else if(this.role==='def'&&hypot(u.x-a.hx,u.z-a.hz)>15&&u.order.t==='hold')this.go(u,a.hx,a.hz,a.hd,false)}
 // 战象走在步兵前头压过去，专找没有长枪的横队；刀轮战车趁早放出去，撞开一个口子就算本
 beast(u){const S=this.s,a=u.ai,E=this.E,f=this.f,ele=u.big==='ele',T=this.T;if(u.order.t==='attack'){const e=S.units[u.order.target];a.ct=(a.ct||0)+1;if(a.ct>(ele?55:48)||!ok(e)&&a.ct>4||u.fat>.9){a.ct=0;S.cmd(u,{t:'halt'})}return}a.ct=0;if(u.fat>.8)return;
  const go=this.mode==='adv'||this.close<(ele?125:210)||!ele&&T>25;let b=null,bs=ele?0:-15;if(go)for(const e of E){if(e.cls==='gen'||e.form==='garrison'||!ok(e))continue;const d=D(e,u);if(d>(ele?170:300))continue;const fl=abs(wrap(atan2(u.x-e.x,u.z-e.z)-e.dir));let s=60-d*(ele?.4:.16)+(100-e.morale)*.4+(e.engaged>0?16:0)+(e.form==='column'?18:0)-(e.form==='skirm'?(ele?26:55):0)-(e.pk&&fl<1.1?(ele?46:80):0)-(e.sp&&fl<1.1?8:0);if(e.big==='ele')s-=ele?(e.k.hp>u.k.hp?30:6):200;else if(e.hs)s+=ele?(S.fearful(e)?4:-20):-60;s-=this.M.filter(m=>m!==u&&m.big&&m.order.target===e.id).length*30;if(s>bs){bs=s;b=e}}
  if(b){this.hit(u,b);return}if(this.mode==='adv'){const n=this.near(u,E,e=>ok(e)&&foot(e)),x=n&&n.d<330?u.x+clamp(n.e.x-u.x,-30,30):u.x,z=(this.zf+(ele?34:46))*f;if((z-u.z)*f>10)this.go(u,x,z,this.fd,false)}else if(this.role==='def'&&hypot(u.x-a.hx,u.z-a.hz)>15&&u.order.t==='hold')this.go(u,a.hx,a.hz,a.hd,false)}
 // 火炮：没目标就往前推，打得着就别动
 art(u){const S=this.s,a=u.ai,f=this.f;if(this.role==='def'&&this.T<400)return;if(!u.tgt&&u.order.t==='hold'&&u.ammo>0){a.idle=(a.idle||0)+1;if(a.idle>(this.mode==='adv'?16:45)&&(this.zf-u.z*f>-30||this.T>200)){a.idle=0;const c=this.near(u,this.E,e=>ok(e)&&e.cls!=='gen');if(!c||c.d>230)this.go(u,clamp(u.x+(this.ec.x-u.x)*.15,-560,560),u.z+f*62,this.fd,false)}}else a.idle=0}
 gen(u){const L=this.L;if(!L.length)return;const f=this.f,c=this.near(u,this.E,e=>ok(e)&&e.cls!=='art');if(c&&c.d<72){this.go(u,u.x,u.z-f*72,this.fd,true);return}const w=L.slice().sort((p,q)=>p.morale-q.morale).slice(0,4),x=w.reduce((s,m)=>s+m.x,0)/w.length,z=w.reduce((s,m)=>s+m.z,0)/w.length-f*42;if(hypot(x-u.x,z-u.z)>30)this.go(u,x,z,this.fd,hypot(x-u.x,z-u.z)>90)}
}
