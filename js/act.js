// 动作选择：把模拟状态翻译成“谁、此刻、演哪一段、演到第几帧”。只读模拟，不改规则
import {A,DT} from './sim.js';
const {sin,cos,min,max,abs,hypot,PI,exp,random:R}=Math;const clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},fr=x=>x-Math.floor(x),sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const HIT={thrust:.41,thrustH:.43,butt:.45,cutR:.42,cutL:.42,stab:.42};                       // 各招式命中的时刻，对准 sim.sw 归零
const FADE={aim:.14,aimK:.2,fire:.05,fireK:.05,thrust:.10,thrustH:.10,butt:.10,parry:.08,parryB:.08,cutR:.12,cutL:.12,stab:.12,flinch:.08,duck:.12,order:.7,order2:.7,hurt:.9,rear:.16,dieF:.10,dieB:.09,dieS:.10,dieK:.12,dieT:.08,dieX:.05,die:.10,dieR:.10,throw:.22,idle:.4,ready:.32,guard:.24,gidle:.3,gstaff:.3,graze:.8};
// 动作里会出声的时刻(秒)：扳机、通条、捣膛、倒地、马嘶。只对镜头近处的人触发
const CUE={aim:[[.24,'cock']],aimK:[[.4,'cock']],reload:[[1.5,'pouch'],[3.6,'pan'],[4.4,'butt'],[5.5,'rod'],[6.8,'rodin'],[8.4,'tamp'],[8.82,'tamp'],[9.24,'tamp'],[9.5,'rod'],[10.9,'rodin'],[12.1,'slap']],gram:[[.6,'sponge'],[1.25,'ram'],[1.75,'ram'],[2.35,'sponge']],gload:[[1.9,'load']],dieF:[[.95,'fall']],dieB:[[.8,'fall']],dieS:[[1.1,'fall']],dieK:[[.45,'knee'],[2.0,'fall']],dieT:[[.95,'fall']],dieX:[[.75,'fall']],die:[[.12,'neigh'],[.95,'horsefall']],dieR:[[.95,'fall']],rear:[[.12,'neigh']],cheer:[],duck:[[.25,'knee']],span:[[1.75,'crank'],[2.95,'pouch'],[3.65,'cock']]};
// 弓、枪、盾没有扳机和通条声
const CUE2={elt:{die:[[.1,'bara'],[1.7,'bigfall']],goreL:[[.35,'gruff']],goreR:[[.35,'gruff']],stomp:[[.8,'bigstep']],trumpet:[[.35,'bara']]},chs:{},chq:{},chc:{},che:{},chm:{},chh:{},cht:{},chn:{},jav:{},leg:{},hjv:{},slg:{},hgn:{},bow:{aim:[[.3,'draw']],aimK:[[.3,'draw']],reload:[[2.1,'pouch']]},pik:{},swd:{},spr:{},axe:{},hbw:{aim:[[.3,'draw']],reload:[[2.2,'pouch']]},rif:{aim:[[.24,'cock']],aimK:[[.4,'cock']],reload:[[.7,'bolt'],[2.0,'pouch'],[3.5,'bolt']]}},MUTE={shoot:1,aim:1,aimK:1,reload:1};
CUE2.elj=CUE2.elt;
// 上弩：俯身踩镫，来回绞几把，再搭箭
const span=x=>x<.10?x*7:x<.60?.7+.95*(.5-.5*cos((x-.10)/.50*2*PI*5)):x<.70?.7+1.7*sm((x-.60)/.10):x<.84?2.4+.6*(x-.70)/.14:3+1.2*(x-.84)/.16;
// 炮组站位：炮的局部坐标 (右 -x, 左 +x, 前 +z) 与朝向
const POST={back:[[1.75,-2.5,-.1],[1.45,-.75,-.25]],brk:[-.44,-.95,.75],feed:[.40,-1.45,-.12],rest:[[-1.2,1.3,0],[1.2,1.3,0],[-.72,-1.35,0],[.92,-1.55,-.2],[-1.25,-3.1,.1],[1.9,-3.5,-.1]],ram:[-.55,2.30,PI/2],stand:[-.95,2.15,PI/2.4],load:[.52,1.93,-PI/2],vent:[-.42,-.81,.9],touch:[.74,-1.25,-.75],aim:[.02,-3.25,0],heave:[[-.92,-1.2,0],[.92,-1.2,0]]};
const recoil=t=>t<0||t>1.95?0:t<.25?-.9*sm(t/.25):t<.95?-.9:-.9*(1-sm((t-.95)/1.0));
export class Act{
 constructor(clips,sim,W){this.C=clips;this.s=sim;this.W=W;const N=sim.N,F=()=>new Float32Array(N),I=()=>new Int16Array(N);this.nm={};for(const k in clips)if(k!=='gun')this.nm[k]=Object.keys(clips[k]);this.sets=sim.units.map(u=>u.k.set||(u.hs?'cav':'inf'));this.ix={};for(const k in this.nm)this.ix[k]=Object.fromEntries(this.nm[k].map((n,i)=>[n,i]));
  this.clip=I().fill(-1);this.pc=I().fill(-1);this.pf=F();this.cf=F();this.cT=F().fill(-9);this.cD=F().fill(.2);this.ph=F();this.hT=F().fill(-9);this.sw=F();this.cn=I();this.pend=new Uint8Array(N);this.pT=F().fill(-9);this.ov=I();this.oT=F().fill(-9);this.how=new Uint8Array(N);this.go=F();this.gb=new Uint8Array(N);this.dv=F();this.ox=F();this.oz=F();this.od=F();this.hx=F();this.hz=F();for(let i=0;i<N;i++)this.ph[i]=sim.rnd[i];
  this.cheer={};this.loose=[];this.f0=this.f1=this.pr=0;this.mx=this.pw=0;this.free=0;this.snd=[];this.cx=this.cz=1e9;this.cr=0;this.rest=new Uint8Array(N)}
 cue(k,i,a=0){if(this.snd.length<48){const s=this.s,dx=s.x[i]-this.cx,dz=s.z[i]-this.cz;if(dx*dx+dz*dz<this.cr*this.cr)this.snd.push([k,s.x[i],s.z[i],a])}}
 // ---------- 事件：旁人中弹、炮弹落近、敌军溃退、马匹拒进 ----------
 near(x,z,r,side,fn){const s=this.s,G=s.GW,a0=(x-r+720)>>2,a1=(x+r+720)>>2,b0=(z-r+720)>>2,b1=(z+r+720)>>2;for(let b=max(0,b0);b<=min(G-1,b1);b++)for(let a=max(0,a0);a<=min(G-1,a1);a++)for(let j=s.head[b*G+a],n=0;j>=0&&n<40;j=s.next[j],n++)if(s.alive[j]&&(side<0||s.units[s.un[j]].side===side)&&hypot(s.x[j]-x,s.z[j]-z)<r)fn(j)}
 dodge(j,o,t){const S=this.s.st[j];if(t-this.oT[j]>1.4&&(S===A.idle||S===A.ready||S===A.guard)){this.ov[j]=o;this.oT[j]=t+R()*.14}}
 event(e){const s=this.s,t=s.t;if(e.k==='die'){const i=e.i,u=s.units[s.un[i]];this.how[i]=e.how==='c'?2:e.how==='x'?1:0;this.dv[i]=s.v[i];if(u.big)this.how[i]|=4;else if(u.hs){if(this.riderShot(i)&&this.loose.length<this.free)this.loose.push({k:u.k.model||u.kind,set:this.sets[u.id],lk:(u.k.look||0)+s.rnd[i]*.98,sc:.97+.06*s.rnd[i],x:s.x[i],z:s.z[i],d:s.dir[i],v:max(1.5,s.v[i]),t:0,ph:this.ph[i],w:(s.rnd[i]-.5)*1.2,h:s.sc.sides[u.side].home>0?0:PI,c:-1});else this.how[i]|=4}
   if(e.how!=='x'){const c=e.how==='c';this.near(s.x[i],s.z[i],c?3.4:1.9,u.side,j=>{if(j!==i&&R()<(c?.55:.42))this.dodge(j,c&&R()<.5?2:1,t)})}}
  else if(e.k==='dirt'&&e.s>.9)this.near(e.x,e.z,6,-1,j=>{if(R()<.5)this.dodge(j,2,t)});
  else if(e.k==='msg'&&e.good!==undefined&&/溃退/.test(e.s)){for(const u of s.units)if(u.side===e.good&&u.cls==='inf'&&u.state==='ok'&&hypot(u.x-s.units[e.u].x,u.z-s.units[e.u].z)<150)this.cheer[u.id]=t}
  // 战象挨疼、发狂、起冲：扬鼻长鸣
  else if(e.k==='hurt'){const u=s.units[s.un[e.i]];if(u.big==='ele'){if(R()<.16&&t-this.oT[e.i]>5){this.ov[e.i]=4;this.oT[e.i]=t}if(R()<.3)this.cue('bara',e.i)}else if(R()<.3)this.cue('neigh',e.i)}
  else if(e.k==='mad'){this.ov[e.i]=4;this.oT[e.i]=t;this.cue('bara',e.i)}
  else if(e.k==='msg'&&/冲不动/.test(e.s)&&s.units[e.u].big);
  else if(e.k==='msg'&&/冲不动/.test(e.s)){const u=s.units[e.u];for(let i=u.o;i<u.o+u.n0;i++)if(s.alive[i]&&(u.slots[s.slot[i]]?.[1]??-9)>-1.6&&R()<.6){this.ov[i]=3;this.oT[i]=t+R()*.25;this.hx[i]=s.x[i];this.hz[i]=s.z[i];this.od[i]=s.dir[i]}}}
 row(i,u){return u.slots[this.s.slot[i]]?.[3]||0}
 riderShot(i){return this.s.rnd[i]*37%1<.5}
 // ---------- 步态：各档相位一致，按真实速度走，落脚不打滑 ----------
 gait(i,u,v,cur,ix,bear){const rout=u.state==='rout',S=this.s.st[i],g=(n,a)=>cur===ix[n]?a:0;
  if(u.cls==='art')return rout?'fleeN':u.guns&&S===A.push?'gpush':'gwalk';
  if(bear)return v>2.55+g('bmarch',.2)?'brun':'bmarch';
  if(rout&&v>1.6)return this.s.rnd[i]*17%1<.45?'fleeN':'flee';
  if((S===A.charge||u.charge&&u.run&&v>2.4)&&!(u.pk&&this.row(i,u)>3))return'charge';
  if(v>2.8+g('jog',.15)-g('run',.15))return'run';if(v>2.12+g('march',.12)-g('jog',.12))return'jog';return v>1.2+g('step',.1)-g('march',.1)?'march':'step'}
 hgait(v,charge,cur,ix){const g=(n,a)=>cur===ix[n]?a:0;if(v>7.4+g('canter',.3)-g('gallop',.3)-g('charge',.3))return charge?'charge':'gallop';if(v>4.7+g('trot',.25)-g('canter',.25))return charge?'charge':'canter';return v>2.3+g('walk',.2)-g('trot',.2)?'trot':'walk'}
 // 每个作战单位每帧一次：队列的公共步点
 unit(u,gdt){const C=this.C[this.sets[u.id]],v=u.speed;if(v>.1&&u.cls==='inf'){const K=v>1.25?C.march:C.step;u.vph=fr((u.vph??this.s.rnd[u.o])+gdt*clamp(v/K.v,.5,1.5)/K.T)}u._cheer=this.cheer[u.id]!==undefined&&this.s.t-this.cheer[u.id]<6||this.s.over?.win===u.side&&u.state==='ok'}
 // 返回动作名；this.t 为一次性动作的时间，this.f 为循环相位(<0 表示按时间走)
 man(i,u,now,gdt,al,bear){if(u.big)return this.big(i,u,now,gdt);const s=this.s,S=s.st[i],rn=s.rnd[i],age=max(0,now-s.t0[i]),isCav=u.hs,set=this.sets[u.id],C=this.K=this.C[set];this.t=age;this.f=-1;
  if(!s.alive[i]){const h=this.how[i],q=rn*23%1;if(isCav)return h&4?'die':'dieR';const f=s.fall[i];let n;if((h&3)===2&&f===1&&q<.8)n='dieX';else if(f===1)n=q<.62?'dieB':'dieT';else if(f===0)n=q<.55?'dieF':'dieK';else n=q<.6?'dieS':'dieK';if(n==='dieB'&&(rn*71%1)<.16&&age>1.3&&age<12+rn*30){this.f=fr((age-1.3)/C.hurt.T);return'hurt'}return n}
  let v=s.v[i];const ix=this.ix[set],cur=this.clip[i];
  if(S===A.thr){this.t=max(0,now-s.t0[i]);return now<s.t0[i]?'ready':'throw'}
  const mo=isCav||u.cls==='art'?0:s.mo[i],shuf=mo>1&&v>.12;
  if(S===A.melee){if(shuf&&!bear&&!this.pend[i]&&s.sw[i]>.5&&s.sw[i]<=this.sw[i]+.3){this.sw[i]=s.sw[i];return this.side(i,mo,v,gdt,'P')}return this.fight(i,u,now,al,isCav,gdt,v)}
  if(shuf)return this.side(i,mo,v,gdt,bear?'B':S===A.idle||S===A.march?'':'P');
  if(isCav&&this.ov[i]===3&&now-this.oT[i]<2&&now>=this.oT[i]){this.t=now-this.oT[i];return'rear'}
  // 骑射：飞驰中拉弓放箭，目标在身后就回身射。放箭的一刻对准模拟，马腿接着原来的步点
  if(u.ha&&v>3.6&&(S===A.aim||S===A.fire)){const K=C.gshoot,per=K.T/6,on=cur===ix.gshoot||cur===ix.gshootB;let c=S===A.aim?max(.95,2.3-max(0,s.tm[i]+DT-al*DT)):2.3+age;if(!on){let d=fr(this.ph[i]-c/per);if(d>.5)d-=1;this.go[i]=d*per;const e=u.tgt;this.gb[i]=e&&abs(wrap(Math.atan2(e.x-s.x[i],e.z-s.z[i])-s.dir[i]))>1.5?1:0}c=clamp(c+this.go[i],0,K.T-.02);this.ph[i]=fr(c/per);this.f=c/K.T;return this.gb[i]?'gshootB':'gshoot'}
  if(v>.25){const n=isCav?this.hgait(v+(this.lag||0),u.charge&&u.cls!=='gen',cur,ix):this.gait(i,u,v,cur,ix,bear),K=C[n];const rate=clamp((v+(this.lag||0))/K.v,.32,1.5)/K.T;let p=this.ph[i]+gdt*rate;if((n==='march'||n==='step'||n==='bmarch')&&u.vph!==undefined&&u.state==='ok'&&u.form!=='skirm'){const w=u.vph+(rn-.5)*(u.form==='line'?.26:.34);let d=fr(w-p);if(d>.5)d-=1;p+=d*min(1,gdt*1.1)}this.ph[i]=p;this.f=fr(p);return n}
  if(isCav){if(u.ha&&u.engaged<=0){if(S===A.aim)return'aim';if(S===A.fire)return'fire';if(S===A.reload){const q=s.tm[i]+al*DT,w=set==='hjv'||set==='hgn'?0:u.k.reload*.86-C.reload.T;if(q>w&&q-w<C.reload.T){this.t=q-w;return'reload'}return'idle'}}if(u.engaged>0&&u.cls==='cav')return'guard';return u.still<1.5||rn<.7?'idle':'idle2'}
  const od=now-this.oT[i];
  if(u.cls==='art')return'gidle';
  if(bear)return'bidle';
  if(this.ov[i]===1&&od>=0&&od<.85&&S!==A.kneel){this.t=od;return'flinch'}if(this.ov[i]===2&&od>=0&&od<1.35&&(S===A.idle||S===A.ready)){this.t=od;return'duck'}
  switch(S){
   case A.aim:return u.form==='skirm'&&rn<.6||u.k.fd>2&&!this.row(i,u)?'aimK':'aim';
   case A.fire:return u.form==='skirm'&&rn<.6||u.k.fd>2&&!this.row(i,u)?'fireK':'fire';
   case A.reload:{const need=u.k.reload*(.86+.28*rn)*(1+.35*u.fat);const q=min(.998,(s.tm[i]+(u.engaged<=0?al*DT:0))/need);if(u.k.bolt){this.t=span(q);return'span'}if(set==='rif'||set==='jav'||set==='slg'){const w=s.tm[i]+al*DT;if(w>=C.reload.T)return'ready';this.t=w;return'reload'}if(set==='bow'){if(q<.38)return'ready';this.t=(q-.38)/.62*C.reload.T;return'reload'}this.t=q*C.reload.T;return'reload'}
   case A.ready:return u._cheer&&rn<.75?'cheer':'ready';
   case A.guard:return u.pk&&u.form!=='square'&&this.row(i,u)>3?'ready':'guard';
   case A.kneel:return'kneel'}
  if(u._cheer&&rn<.85)return rn<.5?'cheer':'cheer2';
  const w=abs(wrap(s.dir[i]-s.pdir[i]))/DT;if((w>.35||v>.1)&&u.form!=='garrison')return'turn';
  return u.still>5+rn*2.5&&u.form!=='garrison'?(rn<.3?'order2':'order'):'idle'}
 // 战象与战车：象按快慢换步子，挑、踩、长鸣各有各的段落；车上放箭跟模拟里的出手时刻对齐
 big(i,u,now,gdt){const s=this.s,set=this.sets[u.id],C=this.K=this.C[set],ix=this.ix[set],cur=this.clip[i],age=max(0,now-s.t0[i]),E=u.big==='ele',g=(n,a)=>cur===ix[n]?a:0;this.t=age;this.f=-1;if(!s.alive[i])return'die';const mad=s.alive[i]===2,turn=now-s.tw[i]<.25,v=max(s.v[i],turn?E?.75:.6:0),run=n=>{const K=C[n];this.ph[i]=fr(this.ph[i]+gdt*clamp(v/K.v,.3,1.45)/K.T);this.f=this.ph[i];return n};
  const bs=s.bs[i],c=bs>0&&u.canFire?now-bs:-9,sh=c>-2.45,shot=n=>{this.f=fr(c/4.5+.4445);this.ph[i]=this.f;return n};
  if(E){if(s.st[i]===A.melee&&age<(s.bg[i]===2?1.95:1.65))return s.bg[i]===2?'stomp':s.bg[i]?'goreR':'goreL';if(v<1.3&&this.ov[i]===4&&now-this.oT[i]<2.55){this.t=max(0,now-this.oT[i]);return'trumpet'}
   if(v>.25){if(mad&&v>1.5)return run('mad');if(sh&&!turn&&v<2.1)return shot('wshoot');return run(v>3.7+g('trot',.3)-g('charge',.3)?'charge':v>1.95+g('walk',.2)-g('trot',.2)?'trot':'walk')}
   if(sh)return shot('shoot');return u.engaged>0?'guard':s.rnd[i]*7.7%1<.55?'idle':'idle2'}
  if(v>.25){if(sh&&!turn&&C.gshoot){if(v>4.3+g('wshoot',.4)-g('gshoot',.4))return shot('gshoot');if(v>1)return shot('wshoot')}const q=u.charge||!C.gallop;return run(v>7+g('canter',.4)-g('gallop',.4)-g('charge',.4)?q?'charge':'gallop':v>4.4+g('trot',.3)-g('canter',.3)?'canter':v>2.3+g('walk',.2)-g('trot',.2)?'trot':'walk')}
  if(sh&&C.shoot)return shot('shoot');return u.engaged>0?'guard':'idle'}
 // 不转身的挪步：k 为 '' 肩枪、'P' 端枪、'B' 旗手
 side(i,mo,v,gdt,k){const n=mo===2?(k==='B'?'bmarch':'step'):(mo===3?'sideL':mo===4?'sideR':'back')+k,K=this.K[n]||this.K.step;this.ph[i]+=gdt*clamp(v/K.v,.32,1.6)/K.T;this.f=fr(this.ph[i]);return this.K[n]?n:'step'}
 // 白刃：出招提前量对准命中时刻，对手同时招架
 fight(i,u,now,al,cav,gdt,v){const s=this.s,w=s.sw[i]-al*DT;if(s.sw[i]>this.sw[i]+.3){this.hT[i]=s.t-DT;this.pend[i]=1;this.cue('hit',i,cav?1:0)}this.sw[i]=s.sw[i];const a=now-this.hT[i];if(this.pend[i]&&a>.62){this.pend[i]=0;this.cn[i]++}
  const h=fr(s.rnd[i]*13.7+this.cn[i]*.618);
  const fo=s.foe[i],lf=cav&&fo>=0?wrap(Math.atan2(s.x[fo]-s.x[i],s.z[fo]-s.z[i])-s.dir[i])>0:h>.62;
  if(cav&&v>3.4){const n=lf?'gcutL':'gcutR',K=this.K[n];this.ph[i]+=gdt*clamp(v/K.v,.55,1.4)/K.T;this.f=fr(this.ph[i]);return n}
  const nb=u.k.nosq&&u.k.range&&this.sets[u.id]==='inf';const n=cav?(h>.8?'stab':lf?'cutL':'cutR'):nb?(h<.22?'thrust':'butt'):h<.52?'thrust':h<.82?'thrustH':'butt',H=HIT[n],f=s.foe[i];
  if(this.pend[i]){this.t=H+a;return n}
  if(f>=0&&w<H){this.t=max(0,H-w);if(w<.26&&s.alive[f]&&s.st[f]===A.melee&&s.sw[f]>.5&&now-this.pT[f]>.9){this.pT[f]=now;this.cue('clash',f,cav?1:0)}return n}
  const p=now-this.pT[i];if(!cav&&p<.7){this.t=p;return h<.5?'parry':'parryB'}return'guard'}
 // 炮组分工。写入 this.gx/gz/gd（目标站位），返回动作名
 gunner(i,u,now,al){const s=this.s,c=(i-u.o)%6,g=u.guns[(i-u.o)/6|0];this.t=0;this.f=-1;const t=now-g.t0,r=g.tm-al*DT,RS=u.k.reload,tg=u.tgt&&u.tgt.n>0,q=u.k.reload/17.5;let P=u.k.bl&&c<2?POST.back[c]:POST.rest[c],n=c===0?u.k.bl?'gidle':'gstaff':c===3?'ghold':'gidle',z=0;
  if(u.k.mg){// 机枪组：一人摇把，一人换弹，一人瞄准，其余递弹警戒
   if(c===2){P=[-.36,-.95,.35];n='gvent'}else if(c===1){P=[.56,-.35,-PI/2];if(g.bt>0||r>RS-.2||r<RS-3.1)n='gidle';else{n='gload';this.t=clamp(RS-.2-r,0,2.8)}}else if(c===4){P=[.04,-2.5,0];n=tg?'gaim':'gidle'}else if(c===3)P=[1.25,-1.9,-.25];else if(c===0)P=[-1.5,-.4,.1]}
  else if(t<.95){z=0;if(c===3){P=POST.touch;n='gtouch';this.t=.98+t}else{n='gcover';this.t=1.5+t}if(c===4)P=[-1.5,-3.3,0]}
  else if(t<2.3&&(c===2||c===3)){P=POST.heave[c-2];n='gheave';this.f=fr(now/1.15+i*.13);z=recoil(t)*(u.k.rc||1)}
  else if(u.k.bl&&r>5.2*q){/* 后装炮：一人开闩，一人从炮尾塞弹，不用炮刷 */if(c===2){P=POST.brk;n='gvent'}else if(c===1){P=POST.feed;if(r<11.6*q&&r>8.8*q){n='gload';this.t=clamp((11.6*q-r)/q,0,2.8)}}else if(c===4&&tg){P=POST.aim;n='gaim'}}
  else if(r>11.8*q){if(c===0){P=POST.ram;n='gram';this.t=clamp((RS*1.0-2.4*q-r)*.9,0,3.2);if(this.t<=0||this.t>=3.2)this.t=fr(now/3.4)*3.2}else if(c===2){P=POST.vent;n='gvent'}}
  else if(r>8.8*q){if(c===1){P=POST.load;n='gload';this.t=clamp((11.6*q-r)/q,0,2.8)}else if(c===0)P=POST.stand;else if(c===2){P=POST.vent;n='gvent'}}
  else if(r>5.2*q){if(c===0){P=POST.ram;n='gram';this.t=clamp((8.6*q-r)/q,0,3.2)}else if(c===2){P=POST.vent;n='gvent'}else if(c===4&&tg){P=POST.aim;n='gaim'}}
  else if(tg&&r<1.5&&r>-1.2){if(c===3){P=POST.touch;n=r<.98?'gtouch':'ghold';this.t=min(.86,.98-r)}else if(c!==4||r<1.1){n='gcover';this.t=min(1.42,1.5-max(0,r))}if(c===4)P=[-1.5,-3.3,0]}
  else if(tg&&r<4.4&&r>1.5){if(c===4){P=POST.aim;n='gaim'}else if(c===3)P=POST.touch}
  const d=g.pdir+wrap(g.dir-g.pdir)*al,cs=cos(d),sn=sin(d),lx=P[0],lz=P[1]+z,gx=g.px+(g.x-g.px)*al,gz=g.pz+(g.z-g.pz)*al;this.gx=gx+cs*lx+sn*lz;this.gz=gz-sn*lx+cs*lz;this.gd=d+P[2];return n}
 // 把动作名变成骨骼贴图的行号，并处理与上一段动作的过渡
 play(i,set,n,now,rn){const C=this.C[set];let ci=this.ix[set][n];if(ci===undefined){n='idle';ci=this.ix[set].idle}const K=C[n],same=this.clip[i]===ci;
  if(!same){const o=this.clip[i],D=FADE[n]??.24;if(o<0)this.cT[i]=-9;else{const e=now-this.cT[i];if(this.pc[i]===ci&&e<this.cD[i])this.cT[i]=now-D*(1-e/this.cD[i]);else this.cT[i]=now;this.pc[i]=o;this.pf[i]=this.cf[i];if(n==='reload'&&this.nm[set][o]==='fireK')this.cD[i]=.7;else this.cD[i]=D}this.clip[i]=ci}
  let f;if(K.loop){f=this.f>=0?this.f:fr(now*(.92+.16*rn)/K.T+rn*7.3);f*=K.n}else f=clamp(this.t/K.T,0,1)*(K.n-1);if(!K.loop){const c2=CUE2[set],q=c2?c2[n]||(MUTE[n]?0:CUE[n]):CUE[n];if(q&&same)for(const c of q){const w=c[0]/K.T*(K.n-1);if(w>this.cf[i]&&w<=f)this.cue(c[1],i,set==='cav'||set==='lan'||set==='hbw'||set==='hjv'||set==='hgn'?1:0)}}const a=f|0;this.f0=K.s+a;this.f1=K.s+(K.loop?(a+1)%K.n:min(a+1,K.n-1));this.mx=f-a;this.cf[i]=f;
  const x=(now-this.cT[i])/this.cD[i];if(x>=0&&x<1&&this.pc[i]>=0){const pn=this.nm[set][this.pc[i]],Q=C[pn],sq=pn[1]==='s'&&pn[2]==='h',sk=n[1]==='s'&&n[2]==='h';this.pw=1-sm(x);this.pr=Q.s+(sq?min(Q.n-1,this.pf[i]+(now-this.cT[i])/Q.T*Q.n|0):Q.loop&&Q.v>0&&this.f>=0&&K.v>0?(sk?fr(this.f*6):this.f)*Q.n|0:min(Q.n-1,this.pf[i]|0))}else{this.pw=0;this.pr=this.f0}return K}
 // 空马：先惊跑，再走，最后低头站着
 horses(gdt){const W=this.W,F=this.s.farmRect;for(const h of this.loose){h.t+=gdt;const go=h.t<11+h.w*4?7.2:h.t<24+h.w*6?1.35:0;h.v+=(go-h.v)*min(1,gdt*(go<h.v?.55:1.4));let a=h.h+h.w+sin(h.t*.35+h.w*9)*.5;if(h.x>F.x0-14&&h.x<F.x1+14&&h.z>F.z0-14&&h.z<F.z1+14)a=Math.atan2(h.x-(F.x0+F.x1)/2,h.z-(F.z0+F.z1)/2);const w=clamp(wrap(a-h.d),-1.5*gdt,1.5*gdt)*(h.v>.3?1:0);h.d=wrap(h.d+w);const nx=h.x+sin(h.d)*h.v*gdt,nz=h.z+cos(h.d)*h.v*gdt;if(abs(nx)<620&&abs(nz)<640){h.x=nx;h.z=nz}else h.v=0;const n=h.v>4?'lgallop':h.v>.35?'lwalk':'graze';if(n!==h.n){h.p=h.r;h.b=0;h.n=n}h.b=min(1,(h.b??1)+gdt/.5);const K=this.C[h.set][n];h.ph=fr(h.ph+gdt*(K.v>0?clamp(h.v/K.v,.5,1.4):1)/K.T);const f=h.ph*K.n;h.r=K.s+(f|0);h.r1=K.s+((f|0)+1)%K.n;h.m=f-(f|0)}}
}
