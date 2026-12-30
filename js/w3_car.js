// 上下车：步兵班坐进装甲运兵车、直升机。人一个一个从尾门、舱门进去，坐到自己的位子上；到地方再一个一个跳下来找掩体。
// 车、机被打穿，里头的人跟着遭殃；被击毁、坠毁时，活着的人爬出来接着打。
import {DT,A} from './sim.js';
const {PI,sin,cos,min,max,hypot:hyp,abs,atan2}=Math;const clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
// 直升机从哪儿上下：[x,z]，机身坐标
export const EXIT={uh1:[[1.6,.3],[-1.6,.3]],ch47:[[0,-7.0]],ch47b:[[0,-7.0]],uh60:[[1.6,.1],[-1.6,.1]],wes:[[-1.6,.7]],sco:[[1.3,-.1],[-1.3,-.1]],lyn:[[1.5,.2],[-1.5,.2]],mi4:[[0,-4.4],[1.6,1.1]],mi4v:[[0,-4.4],[1.6,1.1]],z5:[[0,-4.4],[1.6,1.1]],mi8:[[0,-4.9],[1.7,2.9]],mi24:[[1.4,1.0],[-1.4,1.0]],z9:[[1.5,.1],[-1.5,.1]],gz:[[1.4,-.1],[-1.4,-.1]]};
EXIT.s70=EXIT.uh60;EXIT.ch47d=EXIT.ch47;EXIT.mi8m=EXIT.mi8;
// 舱门机枪架在哪儿：[x,y,z,朝向,枪]
export const DG={uh1:[[1.18,1.42,-.42,PI/2,'m60'],[-1.18,1.42,-.42,-PI/2,'m60']],uh1c:[[1.18,1.42,.10,PI/2,'m60'],[-1.18,1.42,.10,-PI/2,'m60']],ch47:[[-1.24,1.72,3.85,-PI/2,'m60']],ch47b:[[-1.24,1.72,3.85,-PI/2,'gpm']],uh60:[[1.18,1.42,1.45,PI/2,'m60'],[-1.18,1.42,1.45,-PI/2,'m60']],wes:[[-1.02,1.62,1.02,-PI/2,'gpm']],lyn:[],mi8:[[1.24,1.55,2.9,PI/2,'pkm']],mi4:[],mi4v:[],z5:[],mi24:[]};
DG.s70=[];DG.ch47d=DG.ch47;DG.mi8m=DG.mi8;
// 有尾门的：开门放人之前要等门放下来
export const RAMP={ch47:1,ch47b:1,ch47d:1,mi8m:1,mi4:1,mi4v:1,z5:1,mi8:1};
export const capOf=u=>(u?.cls==='veh'?u.V?.cap:u?.cls==='air'?u.A?.cap:0)||0;
// 能坐车的：步兵班、连部，还有扛得动的机枪、迫击炮、导弹组
export const canRide=u=>(u.cls==='inf'||u.cls==='gen'||u.cls==='art'&&!u.sp_&&!u.k.aag&&(u.k.mg||u.k.mo||u.k.msl||u.k.ags))&&u.state==='ok'&&u.n>0;
export const CAR={
 // 车里坐着的、正往车上走的，一共多少人
 riders(v){let n=0;for(const e of this.units)if(e.n>0&&(e.inV===v||e.brd===v))n+=e.n;return n},
 // 坐得下吗。比座位多两三个人也挤得进去，但一趟只能这一个班
 fits(u,v){if(!v||v===u||v.side!==u.side||v.n<1||v.state!=='ok'||!canRide(u)||v.cls==='air'&&v.as!=='in')return false;const c=capOf(v);if(!c)return false;const s=this.riders(v)-(u.inV===v||u.brd===v?u.n:0);return s+u.n<=c||s===0&&u.n<=c+3},
 carAt(v){if(v.cls==='air'){const p=v.pl.find(p=>p.on&&p.hp>0)||v.pl[0];return[p.x,p.z,p.h]}return[v.x,v.z,v.dir]},
 // 各个门口：[x,z,朝外的方向]
 doors(v){const[x,z,a]=this.carAt(v),c=cos(a),s=sin(a),L=v.cls==='air'?EXIT[v.k.ac]||[[1.5,0]]:v.V.whl?[[v.V.wid/2+.65,.1],[-v.V.wid/2-.65,.1]]:[[0,-v.V.len/2-.75]];return L.map(([X,Z])=>[x+c*X+s*Z,z-s*X+c*Z,atan2(c*X+s*Z,-s*X+c*Z)])},
 carReady(v){return v.cls==='air'?!!v.pl.find(p=>p.on&&p.hp>0&&p.gnd):abs(v.sp||0)<.25},
 // ---------- 上车 ----------
 boardCmd(u,v,o={}){if(!this.fits(u,v)){this.say({k:'msg',side:u.side,s:`${v?.name||'这辆车'} 坐不下 ${u.name}`,u:u.id,good:1-u.side,own:1});return false}if(u.inV===v)return true;if(u.inV)return false;if(u.as)this.quit(u);u.brd=v;u.nxt=null;u.charge=false;u.tgt=null;u.order={t:'load',v:v.id};u.bdT=-9;
  /* 车停下来等人，直升机过来接 */if(v.cls==='veh'){if(!o.meet){v.path=null;v.order={t:'hold'};v.charge=false}}else if(!v.pl[0].gnd)this.helPick(v,u);if(o.meet&&v.cls==='veh'&&hyp(u.x-v.x,u.z-v.z)>24){u.path=null;u.bdM=1;return true}u.bdM=0;if(u.guns){u.guns[0].set=0;u.guns[0].y=null}this.brdGo(u);return true},
 brdGo(u){const v=u.brd,d=this.doors(v).sort((a,b)=>hyp(a[0]-u.x,a[1]-u.z)-hyp(b[0]-u.x,b[1]-u.z))[0];/* 直升机还没落地：先跑到落点边上趴着等 */const wait=v.cls==='air'&&!v.pl[0].gnd;let X=d[0],Z=d[1];if(wait&&v.hj?.lz){const l=v.hj.lz[0],a=atan2(u.x-l[0],u.z-l[1]);X=l[0]+sin(a)*17;Z=l[1]+cos(a)*17}u.bdX=d[0];u.bdZ=d[1];u.bdW=wait;u.bdT=this.t;if(wait&&hyp(X-u.x,Z-u.z)<14)return;this.go(u,X,Z,null,true,wait?0:1);u.order={t:'load',v:v.id}},
 // 每一拍：车还在不在、挪没挪地方、人齐了没有
 brdStep(u){const v=u.brd;if(!v)return;if(v.n<1||v.state!=='ok'||v.cls==='air'&&v.as!=='in'){this.brdStop(u);return}/* 等车开过来：到跟前、或者开不动了，人再过去；车被派去干别的就不等了 */if(u.bdM){if(v.order.t!=='pick'){u.bdM=0;if(v.path){this.brdStop(u);return}}else if(v.path&&hyp(u.x-v.x,u.z-v.z)>17)return;else{v.path=null;v.order={t:'hold'};u.bdM=0}this.brdGo(u);return}const d=this.doors(v),near=min(...d.map(q=>hyp(q[0]-u.bdX,q[1]-u.bdZ))),wait=v.cls==='air'&&!v.pl[0].gnd;if(this.t-u.bdT>1.5&&(near>4||u.bdW!==wait||!u.path&&!wait&&this.t-u.bdT>6))this.brdGo(u);
  let a=0,b=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]){a++;if(this.vin[i])b++}if(a&&a===b){u.brd=null;u.inV=v;u.path=null;u.charge=false;u.order={t:'in'};u.tgt=null;this.say({k:'msg',side:u.side,s:`${u.name} 坐进了 ${v.name}`,u:u.id,good:u.side,own:1});this.say({k:'board',v:v.id,u:u.id})}},
 // 不上了：已经进去的下来
 brdStop(u){const v=u.brd;u.brd=null;let q=[];for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]&&this.vin[i])q.push(i);if(q.length&&v&&v.n>0){(v.unl??=[]).push({u:u.id,q,on:1})}else if(v?.car)v.car=v.car.filter(e=>e!==u);if(u.order.t==='load'||u.order.t==='in')u.order={t:'hold'};if(u.n>0&&u.state==='ok')this.post(u,u.x,u.z,u.face)},
 // 一个人走到门口、排队、钻进去。返回 true 表示这一拍已经管了
 brdMan(i,u){const v=u.brd,x=this.x[i],z=this.z[i],D=this.doors(v);let di=0,bd=1e9;D.forEach((q,k)=>{const d=hyp(q[0]-x,q[1]-z)+(D.length>1&&(i-u.o)%D.length!==k?3:0);if(d<bd){bd=d;di=k}});const e=D[di],d=hyp(e[0]-x,e[1]-z);if(!this.carReady(v)){if(d<20&&v.cls==='air'){/* 旋翼底下的风大，蹲着等 */this.v[i]=0;this.stance(i,1);this.set(i,A.ready);this.turn(i,atan2(e[0]-x,e[1]-z),4);return true}return false}
  if(d>(v.cls==='veh'?26:15)/* 最后二十来米：趴着的也爬起来冲过去，车身就是掩护 */||this.wall(x,z,e[0],e[1]))return false;let r=0;for(let j=u.o;j<u.o+u.n0;j++)if(j!==i&&this.alive[j]&&!this.vin[j]){const q=hyp(this.x[j]-e[0],this.z[j]-e[1]);if(q<d-.01||q<d+.01&&j<i)r++}v.dT??=[];
  if(d<.75){if(r<1&&this.t>=(v.dT[di]||0)&&(v.cls!=='air'||!v.pl[0].rmN||v.pl[0].rm>.8)){v.dT[di]=this.t+(v.A?.big?.24:.42)*(.8+.4*this.r());this.getIn(i,u,v)}else{this.v[i]=0;this.stance(i,0);this.set(i,A.ready);this.turn(i,atan2(-sin(e[2]),-cos(e[2])),5)}return true}
  if(r&&d<.8+r*.72){this.v[i]=0;this.stance(i,this.rnd[i]>.5?1:0);this.set(i,A.ready);this.turn(i,atan2(e[0]-x,e[1]-z),4);return true}
  this.stance(i,0);if(this.shift(i)){this.v[i]=0;return true}const sp=2.9,h=this.steer(i,x,z,(e[0]-x)/d,(e[1]-z)/d,null,sp),st=min(sp*DT,d);let nx=x+h[0]*st,nz=z+h[1]*st;const q=this.solid(nx,nz);if(q){const w=this.push(q,nx,nz);nx=w[0];nz=w[1]}this.x[i]=nx;this.z[i]=nz;this.v[i]=hyp(nx-x,nz-z)/DT;this.turn(i,atan2(nx-x||h[0],nz-z||h[1]),8);this.set(i,A.run);return true},
 getIn(i,u,v){this.free(i);this.vin[i]=1;this.ins[i]=null;this.rm[i]=-1;this.rp[i]=null;this.dw[i]=0;this.mel[i]=-1;this.st[i]=99;this.v[i]=0;this.wT[i]=-1;v.car??=[];if(!v.car.includes(u))v.car.push(u);this.say({k:'step',v:v.id,x:this.x[i],z:this.z[i]})},
 // 直接坐好（部署阶段）
 embark(u,v){if(!this.fits(u,v))return false;if(u.inV)this.disembark(u);for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i])this.getIn(i,u,v);u.brd=null;u.inV=v;u.path=null;u.order={t:'in'};u.tgt=null;if(u.guns)u.guns[0].set=0;this.rideAt(v);return true},
 // 部署阶段下来，站到车旁边
 disembark(u,x,z){const v=u.inV;if(!v)return;v.car=v.car.filter(e=>e!==u);u.inV=null;for(let i=u.o;i<u.o+u.n0;i++)if(this.vin[i]){this.vin[i]=0;this.st[i]=A.idle}const p=this.carAt(v);this.put(u,x??p[0]-sin(p[2])*12,z??p[1]-cos(p[2])*12,p[2])},
 // 车里的人跟着车走
 rideAt(v){if(!v.car)return;const[x,z,a]=this.carAt(v);for(const u of v.car){for(let i=u.o;i<u.o+u.n0;i++)if(this.vin[i]){this.x[i]=this.px[i]=x;this.z[i]=this.pz[i]=z;this.dir[i]=this.pdir[i]=a}if(u.inV){u.x=x;u.z=z;u.dir=a;if(u.guns){const g=u.guns[0];g.x=g.px=x;g.z=g.pz=z}}}},
 inStep(u){/* 坐在车里：喘口气，士气慢慢回来 */u.sup=max(0,u.sup-DT*5);u.hs=max(0,u.hs-DT*5);u.low=false;u.pnd=false;u.mv=0;u.still=0;u.speed=u.inV.speed||0;u.tgt=null;u.canFire=false;u.engaged=0;u.recent*=.985;const cap=u.k.mor*(1-.45*(1-u.n/u.n0));u.morale=min(max(cap,u.morale),u.morale+DT*.6);if(this.tick%10===u.id%10){u.mt=(u.mt||0)*.6+(u.morale-(u.mp??u.morale))*.4;u.mp=u.morale}},
 // 坐在车里、正在上车的班接到命令：先下来，再去办。直升机在天上就先飞过去落地
 rideCmd(u,o){const v=u.inV||u.brd;if(o.t==='load')return this.boardCmd(u,this.units[o.v]);if(!u.inV){this.brdStop(u);return this.cmd(u,o)}if(o.t==='stance'||o.t==='floor'||o.t==='form')return false;const nx=o.t==='halt'||o.t==='unload'?null:o;if(v.cls!=='air'){v.path=null;v.order={t:'hold'};return this.unload(v,u,nx)}
  const p=v.pl[0],e=nx?.t==='attack'?this.units[nx.target]:null,X=e?e.x:nx?.x??v.x,Z=e?e.z:nx?.z??v.z,d=hyp(X-v.x,Z-v.z);if(p.gnd&&d<150)return this.unload(v,u,nx);const k=e?max(0,1-150/max(1,d)):1;this.helLand(v,v.x+(X-v.x)*k,v.z+(Z-v.z)*k,{un:u,nxt:nx});return true},
 // ---------- 下车 ----------
 // only：只下这一个班；nxt：下来以后去哪
 unload(v,only,nxt){const L=(v.car||[]).filter(u=>(!only||u===only)&&u.n>0&&!(v.unl||[]).some(e=>e.u===u.id));if(!L.length)return false;v.unl??=[];for(const u of L){if(u.brd)u.brd=null;u.nxt=nxt||null;const q=[];for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]&&this.vin[i])q.push(i);v.unl.push({u:u.id,q,on:0})}return true},
 // 每一拍：车停稳了，一个一个往下跳
 carStep(v){const t=this.t;if(v.car&&(this.tick%5===v.id%5))this.rideAt(v);if(v.car)v.car=v.car.filter(u=>u.n>0);const L=v.unl;if(!L?.length)return;if(!this.carReady(v))return;if(v.cls==='air'&&v.pl[0].rmN&&v.pl[0].rm<.8)return;
  const e=L[0],u=this.units[e.u],D=this.doors(v);v.dT??=[];if(!e.on){e.on=1;const o=u.nxt,d=D[0];u.nxt=null;u.inV=null;u.brd=null;for(const i of e.q){this.x[i]=this.px[i]=d[0];this.z[i]=this.pz[i]=d[1]}u.x=d[0];u.z=d[1];if(u.n<1||u.state!=='ok')e.q.length=0;else if(!(o&&this.cmd(u,o))){/* 没说去哪：就近散开找掩体，离旋翼、车尾远一点 */const h=this.threat(u,u.x,u.z,null),a=atan2(h[0],h[1]),b=d[2],R=v.cls==='air'?21:12;let X=u.x+sin(b)*R*.7+sin(a)*R*.45,Z=u.z+cos(b)*R*.7+cos(a)*R*.45;u.order={t:'move',x:X,z:Z,run:true};this.go(u,X,Z,a,true)}}
  D.forEach((d,k)=>{if(t<(v.dT[k]||0))return;let i;while((i=e.q.shift())!==undefined&&!this.alive[i]);if(i===undefined)return;v.dT[k]=t+(v.A?.big?.24:.42)*(.8+.4*this.r());this.getOut(i,u,d);this.say({k:'step',v:v.id,x:d[0],z:d[1]})});
  if(!e.q.length){L.shift();v.car=(v.car||[]).filter(q=>q!==u);if(!v.car.length)v.car=null;this.say({k:'msg',side:u.side,s:`${u.name} 全部下来了`,u:u.id,good:u.side,own:1});if(!L.length){v.unl=null;v.hj&&(v.hj.dn=t)}}},
 getOut(i,u,d){this.vin[i]=0;const j=(this.r()-.5)*.5,x=d[0]+cos(d[2])*j,z=d[1]-sin(d[2])*j;this.x[i]=this.px[i]=x;this.z[i]=this.pz[i]=z;this.dir[i]=this.pdir[i]=d[2];this.st[i]=A.run;this.t0[i]=this.t;this.sta[i]=0;this.stP[i]=0;this.on[i]=0;this.ab[i]=this.t;this.wi[i]=0;this.mp[i]=null;this.stk[i]=0},
 // ---------- 出事 ----------
 riders_(v){const L=[];for(const u of v.car||[])for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]&&this.vin[i])L.push(i);return L},
 // 子弹、破片打进机舱
 cargoHit(v,P,d,ca,by){const L=this.riders_(v);if(!L.length)return;const j=L[this.r()*L.length|0],u=this.units[this.un[j]];if(this.r()<(ca>=18?.8:.6))this.kill(j,-1,by&&by.kills!==undefined?by:{side:1-u.side,x:v.x,z:v.z,kills:0},'m')},
 // 炮弹打穿车厢：破甲弹打穿一次平均伤一两个人（M113 在越南的统计是每次不到一人）
 cargoPen(v,ca,by,heat){let L=this.riders_(v);if(!L.length||this.r()<.22)return;let m=heat?1.0*ca/85:ca>=37?1.9:ca>=20?.9:.45;while(m>0&&L.length){if(this.r()<m){const k=this.r()*L.length|0,j=L.splice(k,1)[0];this.kill(j,-1,by&&by.kills!==undefined?by:{side:1-v.side,x:v.x,z:v.z,kills:0},'c')}m-=1}},
 // 车毁了、摔了：pd 是死在里头的比例，活着的爬出来
 spill(v,pd,x,z,a){if(!v.car){v.unl=null;return}const out=max(abs(x),abs(z))>590,by={side:1-v.side,x,z,kills:0};for(const u of v.car){let k=0;for(let i=u.o;i<u.o+u.n0;i++){if(!this.alive[i]||!this.vin[i])continue;this.x[i]=this.px[i]=x;this.z[i]=this.pz[i]=z;if(out||this.r()<pd){this.kill(i,-1,by,'c');continue}const s=k%2?1:-1,q=1.9+.5*(k%3),f=-1.6+k*.55,c=cos(a),S=sin(a);k++;this.getOut(i,u,[x+c*s*q+S*f,z-S*s*q+c*f,a+s*PI/2]);this.ab[i]=this.t+.5+k*.35}u.brd=null;u.nxt=null;u.inV=null;if(u.n>0&&u.state==='ok'){u.x=x;u.z=z;u.sup=min(100,u.sup+34);this.dm(u,'cas',9);const h=this.threat(u,x,z,null);u.order={t:'move',x:x-h[0]*9,z:z-h[1]*9,run:true};this.go(u,x-h[0]*9,z-h[1]*9,atan2(h[0],h[1]),true);this.say({k:'msg',side:u.side,s:`${u.name} 从残骸里爬了出来，还剩 ${u.n} 人`,u:u.id,good:1-u.side})}}v.car=null;v.unl=null},
 cargoCrash(u,p,ok){if(u.car&&(u.n<1||u.pl.length===1))this.spill(u,ok?.08:.72,p.x,p.z,p.h)}
};
