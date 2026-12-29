// 一战的陆战规则：没有队形。一个班散着走，点到哪里就在那附近各找各的掩体；蹲、趴、躲、压制、跃进、投弹、战壕、坦克。
// 接口跟原来的 Sim 一样（units、cmd、put、near、ev…），画面、界面、声音都照旧接；原来十四个年代走的还是 sim.js。
import {FLASH,LITR} from './hours.js';
import {Sim,A,DT} from './sim.js';import {World} from './sim.js';
import {ARM,HG,RG,NW,VEH,armOf} from './w1_arms.js';import {Cov,KD} from './w1_cov.js';import {Nav} from './w1_nav.js';import {AIRSIM} from './w1_air.js';import {VEHSIM} from './w1_vsim.js';import {PH} from './ruin.js';import {TOWW} from './w1_tow.js';import {HOUSE} from './w1_house.js';import {toL,toW} from './w1_rooms.js';import {KIND8} from './eras8.js';import {KIND10} from './eras10.js';
const {PI,sin,cos,min,max,hypot:hyp,abs,exp,sqrt,floor,ceil,round,atan2}=Math;const clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
for(const K of[KIND8,KIND10])for(const k in K)if(K[k].ph)PH[k]=K[k].ph;
export const SPD={walk:1.55,jog:2.7,rush:4.1,crouch:2.0,crawl:.62,climb:.9};
const TS=[1,.56,.30];/* 站、蹲、趴各露出多少 */
const PY=World.prototype.y;
export class WSim extends Sim{
 // ---------- 开场 ----------
 defFiles(){return 3}
 layout(u){const n=u.n0,L=[],c=u.cls;for(let i=0;i<n;i++){if(c==='art'){L.push([[.5,-1.0],[-.6,-1.1],[1.4,-2.2],[-1.5,-2.4],[.4,-3.4],[-.7,-3.9]][i]);continue}const f=5,r=i/f|0,m=min(f,n-r*f);L.push([((i%f)-(m-1)/2)*3.1+(r%2?1.2:0)+(this.r()-.5)*1.3,-r*3.4+(this.r()-.5)*1.4])}u.slots=L.map(p=>[p[0],p[1],0,0]);u.hw=c==='art'?3:c==='veh'?2:7;u.hd=c==='art'?3:c==='veh'?3.5:4}
 assign(u){for(let i=0;i<u.n0;i++)this.slot[u.o+i]=i}
 gunPos(u){return[u.x,u.z]}
 tidy(){}
 tacInit(){}
 mend(){super.mend();const W=this.w,N=this.N,F=()=>new Float32Array(N);if(W.det0){W.heal();if(W.cov&&W.cov.opd===W.opd)W.cov.reset();else W.cov=new Cov(W);if(!W.nav||W.nvd){W.nav=new Nav(W);W.nvd=0}}
  this.ww=1;this.cv=W.cov;this.nv=W.nav;Object.assign(this,{sta:new Uint8Array(N),stP:new Uint8Array(N),stT:F().fill(-9),gx:F(),gz:F(),fx:F(),fz:F(),lo:F(),wi:new Int16Array(N),cs:new Int32Array(N).fill(-1),on:new Uint8Array(N)/* 到位了 */,mag:new Int16Array(N),gr:new Int8Array(N)/* 身上还有几颗手榴弹 */,rgn:new Int8Array(N)/* 几发枪榴弹 */,dk:F(),up:new Uint8Array(N)/* 探身 */,tgm:new Int32Array(N).fill(-1),wT:new Float32Array(N).fill(-1)/* 端枪走 */,wa:F(),rgt:F(),stk:F(),wx:F(),wz:F(),mel:new Int32Array(N).fill(-1),trn:new Uint8Array(N),ab:F(),ins:Array(N).fill(null),ar:Array(N).fill(null),mp:Array(N).fill(null),mi:new Int16Array(N),
   /* 屋里：第几间、脚底离屋基多高、屋里的路线、走到第几个点、正在过门(1 进 2 出)、翻窗跳楼、眼前的敌人、清屋分在第几组 */rm:new Int16Array(N).fill(-1),fl:F(),rp:Array(N).fill(null),hi:new Int16Array(N),dw:new Uint8Array(N),hk:new Uint8Array(N),hf:new Int32Array(N).fill(-1),tk_:new Uint8Array(N),dh:Array(N).fill(null),dy:F()});this.ah=new Set;
  this.lob=[];this.fires_=[];this.wrk=[];
  for(const u of this.units){const K=u.k;u.sup=0;u.hs=0;u.low=false;u.cvr=0;u.dgr=false;u.mode='auto';u.bd={g:0,t:0};u.nat2=NW[u.kind.slice(0,2)];u.lt=new Float32Array(this.units.length).fill(-99);u.ammo=K.cls==='art'?(K.mg?160:K.mo?60:48):99;u.shT=-99;u.fst=K.fst||0;u.vt=HG[u.nat2]?.vt&&(K.cls==='inf')?K.sto||K.foeV?4:2:0;
   for(let i=u.o;i<u.o+u.n0;i++){const a=armOf(K,i-u.o);this.ar[i]=a;this.mag[i]=a.mag;this.gr[i]=/* 扛机枪、火箭筒的手里腾不开，少带 */min(K.gr||0,a.t==='lmg'||a.t==='atl'?1:99);this.rgn[i]=this.rgOf(i,u)?RG[u.nat2].m:0;this.tm[i]=this.r()*2;this.gx[i]=this.x[i];this.gz[i]=this.z[i];this.sta[i]=0;this.on[i]=1;this.fx[i]=sin(u.dir);this.fz[i]=cos(u.dir)}
   if(u.cls==='veh')this.vehInit(u);if(u.cls==='air')this.airInit(u);if(u.guns)for(const g of u.guns){g.y=null;g.set=1;g.nx=sin(u.dir);g.nz=cos(u.dir)}}
  this.hash();for(const u of this.units)this.put(u,u.x,u.z,u.dir)}
 alv(u){const L=[];for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i])L.push(i);return L}
 // ---------- 朝哪边防 ----------
 threat(u,x,z,dir){let sx=0,sz=0,w=0;for(const e of this.units){if(e.side===u.side||e.n<1||e.cls==='air'||e.state!=='ok'||e.seen>12)continue;const d=hyp(e.x-x,e.z-z);if(d>420||d<4)continue;const k=1/(d+25)*(e.cls==='gen'?.12:e.cls==='art'||e.cls==='veh'?1.5:1);sx+=(e.x-x)/d*k;sz+=(e.z-z)/d*k;w+=k}
  if(dir!==undefined&&dir!==null){sx+=sin(dir)*.02;sz+=cos(dir)*.02;w+=.02}else{const f=this.sc.sides[u.side].home>0?-1:1;sz+=f*.004}const l=hyp(sx,sz)||1;return[sx/l,sz/l]}
 // ---------- 各找各的掩体 ----------
 free(i){const c=this.cs[i];if(c>=0){if(this.cv.ow[c]===i)this.cv.ow[c]=-1;this.cs[i]=-1}}
 okSlot(u){const cv=this.cv,un=this.un,U=this.units,H=new Map;return i=>{const o=cv.ow[i];if(o>=0&&this.alive[o]&&un[o]!==u.id)return false;const h=cv.rf[i],k=cv.name(i);/* 碉堡里有敌人就先别往里挤 */if(k==='pill'){let v=H.get(h);if(v===undefined){v=1;for(const e of U)if(e.side!==u.side&&e.n>0&&e.cls!=='air')for(let j=e.o;j<e.o+e.n0;j++)if(this.alive[j]&&this.ins[j]===h){v=0;break}H.set(h,v)}if(!v)return false}return true}}
 // 看看这一片能藏几个人：给界面做预览，也给下令用
 plan(u,x,z,dir,n,o={}){const t=o.t||this.threat(u,x,z,dir),R=o.R??clamp(9+n*.95,10,19);const ok0=this.okSlot(u),ok=o.skip?i=>!o.skip.has(i)&&ok0(i):ok0;let P=this.cv.pick(x,z,t[0],t[1],n,R,ok,{fire:1,...o});
  if(!o.nohouse){/* 点在房子上：整班进屋。点在屋外、附近又没什么可躲的：就近的空房子也算掩体 */let h=this.houseAt(x,z);if(!h&&P.length<n*.6&&u.cls==='inf'&&!o.only){let bd=9;for(const q of this.cv.near(x,z,16)){const e=this.cv.rf[q];if(!e?.pn||e===h||e.B?.tot[1-u.side]>0||e.fire>.1||this.cv.name(q)!=='corner')continue;const[a,b]=toL(e,x,z),d=hyp(max(0,abs(a)-e.w/2),max(0,abs(b)-e.d/2));if(d<bd){bd=d;h=e}}}
   if(h&&!(h.fire>.2)){const B=h.B,I=this.berths(u,h,t,n,o.skip?i=>!o.skip.has(i)&&this.okIn(u)(i):this.okIn(u),{gun:u.guns?1:0,bad:B&&B.tot[1-u.side]>0?i=>B.n[1-u.side][this.cv.rm[i]]>0:0});if(I.length){I.t=t;I.h=h;return I}}
   const L=this.w.boxes(x,z);if(L)for(const q of L)if(q.pb&&this.w.inb(q,x,z,.6)){const I=this.cv.pick(q.pb.x,q.pb.z,t[0],t[1],n,26,i=>this.cv.rf[i]===q.pb&&ok(i),{min:-9});if(I.length){P=I;break}}}
  P.t=t;return P}
 // 给整个单位定位子。init：直接站过去（部署）
 post(u,x,z,dir,init,o={}){if(u.cls==='veh'||u.cls==='air')return;const ids=this.alv(u);for(const i of ids){this.free(i);this.mel[i]=-1}if(u.guns)return this.postGun(u,x,z,dir,init,ids,o.t);
  const P=this.plan(u,x,z,dir,ids.length,o),t=P.t,left=ids.slice();u.hin=P.h||null;u.en=null;const hf=i=>this.ins[i]?.pn?this.fl[i]:0;u.face=atan2(t[0],t[1]);
  /* 机枪手、狙击手先挑好位子 */const rk=i=>{const a=this.ar[i].t;return a==='lmg'?0:this.ar[i]===ARM.snp||this.ar[i].ap||a==='atl'?0:1};left.sort((a,b)=>rk(a)-rk(b));
  const Q=P.slice();for(let q=0;q<left.length&&Q.length;){const i=left[q];if(rk(i)===0){const e=Q.shift();this.take(i,e);left.splice(q,1)}else{let b=0,bd=1e9;for(let k=0;k<Q.length;k++){const d=hyp(Q[k].x-this.x[i],Q[k].z-this.z[i])+(P.h?abs(P.h.pn.fl[this.cv.up[Q[k].i]]-hf(i))*3:0);if(d<bd){bd=d;b=k}}const e=Q.splice(b,1)[0];this.take(i,e);left.splice(q,1)}}
  /* 没位子的：散在后面，彼此隔开 */const S=P.map(e=>[e.x,e.z]);left.forEach((i,k)=>{let b=null,bs=1e9;for(let q=0;q<26;q++){const a=(q*2.4+k)*1,r=1.2+q*.42+(P.length?1.5:0),X=x+cos(a)*r*1.35-t[0]*(P.length?1.5:0),Z=z+sin(a)*r*1.35-t[1]*(P.length?1.5:0);if(this.nv.cost(X,Z,0)>=20||this.solid(X,Z))continue;let s=r*.3;for(const e of S){const d=hyp(e[0]-X,e[1]-Z);if(d<2.4)s+=(2.4-d)*3}s+=max(0,(X-x)*t[0]+(Z-z)*t[1])*.1;const dp=this.w.deep(X,Z);if(dp>.25&&dp<1.4)s-=1.2;if(s<bs){bs=s;b=[X,Z]}}b??=[x,z];S.push(b);this.gx[i]=b[0];this.gz[i]=b[1];this.fx[i]=t[0];this.fz[i]=t[1];this.on[i]=0});
  if(init)for(const i of ids){this.x[i]=this.px[i]=this.gx[i];this.z[i]=this.pz[i]=this.gz[i];this.dir[i]=this.pdir[i]=atan2(this.fx[i],this.fz[i]);this.arrive1(i)}
  return P}
 take(i,e){if(!this.dw[i])this.rp[i]=null;this.cs[i]=e.i;this.cv.ow[e.i]=i;this.gx[i]=e.x;this.gz[i]=e.z;this.fx[i]=e.nx;this.fz[i]=e.nz;if(!e.nx&&!e.nz){this.fx[i]=0;this.fz[i]=1}this.on[i]=0}
 arrive1(i){this.on[i]=1;const c=this.cs[i];this.ins[i]=null;this.rm[i]=-1;this.fl[i]=0;this.rp[i]=null;this.dw[i]=0;if(c>=0){const k=this.cv.name(c),h=this.cv.rf[c];if(k==='pill')this.ins[i]=h;else if((k==='win'||k==='post')&&h.pn){this.B_(h);this.ins[i]=h;this.rm[i]=this.cv.rm[c];this.fl[i]=h.pn.fl[this.cv.up[c]]+this.cv.yy[c]}}this.up[i]=0;this.stk[i]=0}
 // 架枪架炮的位子
 postGun(u,x,z,dir,init,ids,ft){u.hin=null;u.en=null;const k=u.k,g=u.guns[0],t=ft||this.threat(u,x,z,dir),W=this.w;let gx=x,gz=z,P=null,up=null;u.face=atan2(t[0],t[1]);if(k.mg){P=this.cv.pick(x,z,t[0],t[1],ids.length,17,this.okSlot(u),{fire:1});const h=this.houseAt(x,z),I=h&&!(h.fire>.2)?this.berths(u,h,t,ids.length,this.okIn(u),{gun:1}):null;if(I?.length&&this.cv.name(I[0].i)==='win'){P=I;u.hin=h}else{const L=W.boxes(x,z);if(L)for(const q of L)if(q.pb&&W.inb(q,x,z,.6)){const I=this.cv.pick(q.pb.x,q.pb.z,t[0],t[1],ids.length,22,i=>this.cv.rf[i]===q.pb&&this.okSlot(u)(i),{min:-9});if(I.length)P=I}}
   if(P.length){const e=P[0],K=this.cv.kd(e.i),nm=this.cv.name(e.i);const o=nm==='win'?.2:.62;gx=e.x+e.nx*o;gz=e.z+e.nz*o;up=nm==='step'||nm==='win'||nm==='pill'?.52:nm==='bag'||nm==='wall'||nm==='ruin'?.18:null;g.nx=e.nx;g.nz=e.nz;g.cv=nm;g.sl=e.i;g.ins=nm==='win'||nm==='pill'?this.cv.rf[e.i]:null}else{g.nx=t[0];g.nz=t[1];g.cv=null;g.ins=null}}
  else{const b=k.mo?this.pit(u,x,z,t):this.nv.snap(x,z,4);gx=b[0];gz=b[1];g.nx=t[0];g.nz=t[1];g.cv=null;g.ins=null}
  g.gx=gx;g.gz=gz;g.up=up;g.set=0;g.y=null;const a=atan2(g.nx,g.nz),c=cos(a),s=sin(a);
  const POS=k.mg?[[.0,-.75],[-.72,-.35],[1.3,-1.6],[-1.6,-1.7],[.3,-3.2],[-1.2,-3.6]]:k.mo?[[-.75,-.25],[.78,-.1],[1.6,-1.4],[-1.7,-1.5],[.6,-2.8],[-1.1,-3.0]]:[[-.75,-1.05],[.85,-1.15],[1.1,-2.6],[-1.2,-2.9],[2.0,-3.9],[-.1,-4.4]];
  ids.forEach((i,q)=>{const r=i-u.o;let e=P&&P[q];if(e&&q===0||e&&k.mg){this.take(i,e);if(q===0){this.gx[i]=e.x;this.gz[i]=e.z}return}const p=POS[q]||POS[5];this.gx[i]=gx+c*p[0]+s*p[1];this.gz[i]=gz-s*p[0]+c*p[1];if(this.solid(this.gx[i],this.gz[i])){this.gx[i]=gx-s*.8;this.gz[i]=gz-c*.8}this.fx[i]=g.nx;this.fz[i]=g.nz;this.on[i]=0});
  if(init){g.x=g.px=gx;g.z=g.pz=gz;g.dir=g.pdir=a;g.set=1;this.seatGun(g);if(g.T)this.parkW(u);for(const i of ids){this.x[i]=this.px[i]=this.gx[i];this.z[i]=this.pz[i]=this.gz[i];this.dir[i]=this.pdir[i]=atan2(this.fx[i],this.fz[i]);this.arrive1(i)}}
  return P||[]}
 seatGun(g){if(g.up!=null){/* 搁在胸墙、窗台上 */const x=g.x-g.nx*.62,z=g.z-g.nz*.62,h=g.ins;if(h?.pn){g.y=this.base(h)+h.pn.fl[this.cv.up[g.sl]]+this.cv.yy[g.sl]+g.up;return}g.y=this.w.y(x,z)+g.up+(g.ins?.k!=='pill'&&g.ins?.w?.3:0)}else g.y=null}
 // 迫击炮：优先弹坑、交通壕旁边的凹处，没有就在原地
 pit(u,x,z,t){let b=null,bs=-1e9;for(const c of this.w.cr){if(c.r<1.9||c.wet)continue;const d=hyp(c.x-x,c.z-z);if(d>15)continue;let s=c.r*.4-d*.12;for(const e of this.units)if(e!==u&&e.guns&&e.n>0&&hyp(e.guns[0].x-c.x,e.guns[0].z-c.z)<3)s-=9;if(s>bs){bs=s;b=[c.x,c.z]}}if(b)return b;return this.nv.snap(x,z,4)}
 solid(x,z){const L=this.w.boxes(x,z);if(L)for(const q of L)if(!q.thin&&!(q.hs?.[0]?.ru)&&this.w.inb(q,x,z,.35))return q;for(const v of this.wrk)if(this.inV(v,x,z,.3))return v;return null}
 inV(v,x,z,e=0){const c=cos(v.a),s=sin(v.a),a=x-v.x,b=z-v.z;return abs(c*a-s*b)<v.w/2+e&&abs(s*a+c*b)<v.l/2+e}
 // ---------- 部署 ----------
 put(u,x,z,dir,o={}){if(typeof o!=='object')o={};u.x=x;u.z=z;u.dir=dir;if(u.cls==='air')return;if(u.cls==='veh'){const b=this.nv.snap(x,z,u.nk);u.x=b[0];u.z=b[1];const i=u.o;this.x[i]=this.px[i]=b[0];this.z[i]=this.pz[i]=b[1];this.dir[i]=this.pdir[i]=dir;this.gx[i]=b[0];this.gz[i]=b[1];u.order={t:'hold'};return}this.post(u,x,z,dir,true,o);u.order={t:'hold'};this.mid(u)}
 shape(){}lodge(){return false}reform(){}settle(){}face(){}closeUp(){}
 // ---------- 命令 ----------
 cmd(u,o){if(u.state!=='ok'||u.n<1||this.over)return false;if(o.t==='form')return false;if(u.cls==='air')return o.t==='halt'?this.airHome(u):o.t==='call'||o.t==='cap'||o.t==='move'||o.t==='attack'||o.t==='bomb'?this.airCall(u,o):false;if(o.t==='stance'){u.mode=u.mode===o.v?'auto':o.v;for(const i of this.alv(u))this.dk[i]=0;return true}if(u.cls==='veh')return this.vehCmd(u,o);
  if(o.t==='floor'){if(u.hm===o.v)return true;u.hm=o.v;if(u.as)return true;const h=u.hin||this.homeOf(u);if(h&&!h.gone&&(u.order.t!=='move'||this.houseAt(u.order.x,u.order.z)===h))if(u.path&&u.order.t==='move')this.go(u,h.x,h.z,u.order.dir,u.run);else this.post(u,h.x,h.z,u.face);return true}if(u.as&&o.t!=='stance')this.quit(u);if(o.t==='halt'){u.order={t:'hold'};u.charge=false;u.path=null;u.bomb=false;this.post(u,u.x,u.z,u.face,false,{R:9});return true}
  if(o.t==='bomb'){if(!u.guns)return false;const d=hyp(o.x-u.x,o.z-u.z);u.order={...o,t:'bomb'};u.charge=false;if(d>u.k.range*.97||u.k.mg&&d>u.k.range)this.go(u,...this.toward(u,o.x,o.z,u.k.range*.85),null,false);else if(u.path){u.path=null;this.post(u,u.x,u.z,atan2(o.x-u.x,o.z-u.z))}return true}
  if(o.t==='attack'){const e=this.units[o.target];if(!e||e.n<1||e.side===u.side)return false;u.order={...o,run:o.run||o.charge};u.charge=!!o.charge&&u.cls!=='art';u.atT=0;u.tgt=e;this.close(u,e,1);return true}
  if(o.t==='move'||o.t==='garrison'){let{x,z}=o;x=clamp(x,-588,588);z=clamp(z,-588,588);{/* 点的房子里有敌人：直接去夺 */const h=this.houseAt(x,z);if(h&&u.cls==='inf'&&!u.guns&&h.B?.tot[1-u.side]>0&&this.foeSeen(h,u.side)&&this.storm(u,h,null))return true}u.order={t:'move',x,z,dir:o.dir,run:!!o.run};u.charge=false;u.tgt=null;this.go(u,x,z,o.dir,!!o.run,0,o.face?[sin(o.dir),cos(o.dir)]:null);return true}return false}
 toward(u,x,z,r){const d=hyp(x-u.x,z-u.z),k=max(0,1-r/d);return[u.x+(x-u.x)*k,u.z+(z-u.z)*k]}
 // 攻击：靠近到打得准的地方，就近找掩体
 close(u,e,first){const d=hyp(e.x-u.x,e.z-u.z);if(u.charge){const h=this.homeOf(e);if(h&&this.storm(u,h,e))return;this.go(u,e.x,e.z,null,true,1);return}const R=u.cls==='art'?u.k.range*.8:u.k.snp?330:u.k.foeV?(this.ar[u.o]?.t==='atl'?this.ar[u.o].r*.72:u.k.w2?150:110):u.k.sto?55:u.k.sq?.includes('flm')?18:135;const l=this.near[u.id].find(q=>q.e===e)?.l;if(d<=R&&l||u.k.lob&&d<=u.k.range*.95){if(first&&!u.path){u.face=atan2(e.x-u.x,e.z-u.z);if(u.guns)return;this.post(u,u.x,u.z,u.face,false,{R:10})}return}const p=this.toward(u,e.x,e.z,l?R*.92:max(20,min(R,d-30)));this.go(u,p[0],p[1],atan2(e.x-p[0],e.z-p[1]),!!u.order.run)}
 // 出发：能走战壕就走战壕
 go(u,x,z,dir,run,chg,ft,po){const cls=u.guns&&!u.k.mg&&!u.k.mo?4:0,nv=this.nv,W=this.w;u.run=run;u.still=0;
  if(!chg&&cls===0&&!this.solid(x,z)){const b=nv.snap(x,z,0);x=b[0];z=b[1]}
  const P=chg?null:this.post(u,x,z,dir??undefined,false,{...po,...(ft?{t:ft}:0)});let path=null,tr=0;
  /* 进屋：路线直接通到选好的那扇门 */if(!chg&&u.hin){const h=u.hin;if(this.homeOf(u)===h){x=u.x;z=u.z;path=[[x,z]]}else{const g=this.gate(h,u.x,u.z,u.side,{t:u.dgr?this.threat(u,h.x,h.z,null):null});if(g){u.en={h,e:g.e,t:this.t+60};const w=toW(h,g.e.ox+g.e.nx*1.4,g.e.oz+g.e.nz*1.4);x=w[0];z=w[1]}}}
  if(!path&&cls===0&&!chg){const t=nv.trench(u.x,u.z,x,z,5),d=hyp(x-u.x,z-u.z);if(t&&t.len<d*2.4+12&&(this.near[u.id].length||t.len<d*1.35)){path=t.p;tr=1}}
  if(!path){const hot=cls===0&&!chg&&!run?this.hot(u):null;path=nv.path(u.x,u.z,x,z,cls,hot)}
  u.path=path;u.trp=tr;u.pi=0;const ids=this.alv(u),n=ids.length,nx=path.length?path[0][0]-u.x:0,nz=path.length?path[0][1]-u.z:1,l=hyp(nx,nz)||1;
  /* 每个人走自己的那一溜：按现在的左右顺序排开 */ids.map(i=>[((this.x[i]-u.x)*nz-(this.z[i]-u.z)*nx)/l,i]).sort((a,b)=>a[0]-b[0]).forEach(([,i],k)=>{this.lo[i]=tr?0:((k+.5)/n-.5)*min(16,n*1.75)+(this.r()-.5)*.8;this.wi[i]=0;this.on[i]=0;this.mp[i]=null;if(!this.dw[i])this.rp[i]=null;this.ab[i]=this.t+this.r()*(run?.35:.8);this.stk[i]=0;this.wx[i]=1e9;if(chg){this.free(i);this.gx[i]=x;this.gz[i]=z}});
  if(u.guns){u.guns[0].set=0;u.guns[0].y=null;if(u.sp_)this.hitch(u)}u.bd.t=this.t+2.5;return P}
 // 已知的敌机枪正对着的地方贵一些
 hot(u){const E=this.units.filter(e=>e.side!==u.side&&e.n>0&&e.seen<20&&(e.k.mg||e.cls==='veh'));if(!E.length)return null;const C=new Map,W=this.w;return(x,z)=>{const k=(x>>4)*4096+(z>>4);let v=C.get(k);if(v===undefined){v=1;const y=(x>>4)*16+8,q=(z>>4)*16+8;for(const e of E){const d=hyp(e.x-y,e.z-q);if(d<330&&W.los(e.x,e.z,1.2,y,q,.8))v+=.55}C.set(k,v)}return v}}
 mid(u){let sx=0,sz=0,n=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]){sx+=this.x[i];sz+=this.z[i];n++}if(!n)return;u.x=sx/n;u.z=sz/n;let w=0,h=0,c=cos(u.dir),s=sin(u.dir);for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]){const a=this.x[i]-u.x,b=this.z[i]-u.z;w=max(w,abs(c*a-s*b));h=max(h,abs(s*a+c*b))}u.hw=clamp(w,1.2,12);u.hd=clamp(h,1.2,9)}
 // ---------- 每一拍 ----------
 step(){this.t+=DT;this.tick++;const U=this.units;this.px.set(this.x);this.pz.set(this.z);this.pdir.set(this.dir);for(const u of U)if(u.guns)for(const g of u.guns){g.px=g.x;g.pz=g.z;g.pdir=g.dir}this.hash();if(this.tick%5===0)this.vis();for(const u of U){if(u.sp_&&!u.wait)this.teamW(u);if(u.n<1&&u.cls!=='air')continue;if(u.cls==='veh')this.vehStep(u);else if(u.cls==='air')this.airStep(u);else if(u.state==='rout')this.routStep(u);else if(u.state==='ok'){this.unitStep(u);if(u.guns)this.gunStep(u)}}
  this.menStep();this.flyStep();this.boStep();if(this.tick%5===0)this.houseStep();if(this.tick%10===0){this.wrkStep();this.burn();this.flames();if(!this.over)this.objectives()}}
 // 谁看得见谁。趴着、躲着、没开枪的人要近了才看得清
 eye(i){const h=this.ins[i];if(h&&h.pn)return max(.5,this.base(h)+this.fl[i]+(this.sta[i]===1?1.0:1.5)-this.w.y(this.x[i],this.z[i]));const c=this.cs[i],on=this.on[i];if(on&&c>=0){const k=this.cv.name(c);if(k==='step')return this.up[i]?.62:.45;if(k==='comm')return.2;if(k==='pill')return 1.2;if(k==='hole'||k==='rub'||k==='bank')return.62;if(k==='bag'||k==='wall'||k==='ruin')return 1.12;return 1.35}const d=this.w.deep(this.x[i],this.z[i]),s=this.sta[i];return max(.15,(s===2?.42:s===1?1.0:1.6)-d*.82)}
 con(u){/* 有多扎眼 */if(u.cls==='veh')return 1;if(this.t-u.shT<4)return u.k.at?u.k.ns*.9:u.guns&&u.k.ns>.8&&!u.k.mg?.8:.9;let s=0,n=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]){n++;const c=this.cs[i],on=this.on[i];s+=this.v[i]>.7&&this.sta[i]===0?(this.w.deep(this.x[i],this.z[i])>1.2?.3:1):on&&c>=0?.34:this.sta[i]===2?.3:this.sta[i]===1?.5:.8}return s/max(1,n)*(this.w.at(u.x,u.z)===1?.55:1)}
 // 照明弹：两边隔一阵就往对面可能有人的地方打一发，挂着小伞慢慢落，照着的人谁都看得见
 flares(){const t=this.t,F=this.flr=this.flr.filter(f=>t-f.t<f.T);for(const sd of[0,1]){if(t<this.flN[sd])continue;this.flN[sd]=t+19+this.r()*14;let b=null,bd=460;for(const u of this.units)if(u.side===sd&&u.n>0&&u.state==='ok'&&!u.k.mg&&(u.cls==='inf'||u.cls==='gen'))for(const e of this.units)if(e.side!==sd&&e.n>0&&e.cls!=='air'){const d=hyp(e.x-u.x,e.z-u.z);if(d<bd&&d>50&&(d<330||t-e.shT<8)){bd=d;b=[u,e]}}if(!b)continue;const[u,e]=b,q=()=>(this.r()+this.r()-1)*45;const f={x:e.x+q(),z:e.z+q(),y:95,t,T:27,side:sd,ux:u.x,uz:u.z};F.push(f);this.say({k:'flare',f,u:u.id,x:u.x,z:u.z})}}
 vis(){const U=this.units,W=this.w,t=this.t,S=this.sc.sight||900,nt=this.sc.nt;if(nt){this.flr??=[];this.flN??=[t+6+this.r()*10,t+6+this.r()*10];this.flares()}for(const u of U){this.near[u.id].length=0;u.seen+=.5;if(u.n>0&&u.cls!=='air')u.cn=this.con(u)}
  for(const u of U){if(u.n<1||u.cls==='air'||u.state==='gone')continue;for(const e of U){if(e.side===u.side||e.n<1||e.cls==='air')continue;const d=hyp(e.x-u.x,e.z-u.z),lit=nt&&(t-e.shT<3||this.flr.some(f=>hyp(e.x-f.x,e.z-f.z)<LITR))/* 夜里：开火的火光、照明弹 */;if(d>(lit?FLASH:S))continue;const see=max(55,(lit?FLASH*1.15:S<500?S:e.V?.w2||e.k.aa?960:700)*e.cn*(u.k.snp?1.4:1));let l=false;if(d<see||t-u.lt[e.id]<6)for(let q=0;q<3&&!l;q++){const i=this.anyO(u),j=this.anyO(e);if(i<0||j<0)break;l=this.look(i,j,u.cls==='veh'?2:max(.5,this.eye(i)),e.cls==='veh'?1.6:max(.3,this.eye(j)))}
    if(l)u.lt[e.id]=t;const k=t-u.lt[e.id];if(k<1.6||d<40&&k<8){this.near[u.id].push({e,d,l:k<1.6});e.seen=0}else if(d<70)this.near[u.id].push({e,d,l:false})}this.near[u.id].sort((a,b)=>a.d-b.d)}}
 any(u){for(let q=0;q<9;q++){const i=u.o+(this.r()*u.n0|0);if(this.alive[i])return i}for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i])return i;return-1}
 // ---------- 一个班 ----------
 danger(u){return u.sup>5||this.t-(u.hotT??-9)<3||this.t-u.lastHit<9||this.near[u.id].some(q=>q.l&&q.d<430&&(q.e.cls!=='gen'))}
 unitStep(u){const t=this.t,k=u.k;u.recent*=.985;this.mid(u);
  /* 压制慢慢消退；军官在旁边、有掩体时退得快 */if(this.tick%10===u.id%10){let hq=false;for(const g of this.units)if(g.cls==='gen'&&g.side===u.side&&g.state==='ok'&&hyp(g.x-u.x,g.z-u.z)<70)hq=true;u.gen=hq;let c=0,n=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]){n++;if(this.on[i]&&this.cs[i]>=0||this.w.deep(this.x[i],this.z[i])>.8)c++}u.cvr=n?c/n:0;u.dgr=this.danger(u);if(u.ml)for(const q in u.ml)u.ml[q]*=.93;u.mt=(u.mt||0)*.6+(u.morale-(u.mp??u.morale))*.4;u.mp=u.morale}
  {const f=DT*(3.6+(u.gen?2:0)+(u.cvr>.6?1.6:0));u.sup=max(0,u.sup-f);/* 被迫卧倒：炮弹、机枪对士气的打击一下下攒着（hs），攒过这个班扛得住的数才趴下；士气越低扛得越少，缓过来就起身。被步枪长时间压住（pnd）也一样 */u.hs=max(0,u.hs-f*.8);const th=34+.42*u.morale;u.low=u.low?u.hs>th*.3:u.hs>th;u.pt_=u.sup>74?(u.pt_||0)+DT:0;u.pnd=u.sup>74&&(u.low||u.pt_>4)}
  const quiet=t-u.lastHit>7,cap=k.mor*(1-.45*(1-u.n/u.n0));if(u.morale<cap)u.morale=min(cap,u.morale+DT*((quiet&&u.sup<30?.8:.08)+(u.gen?.6:0)));if(u.sup>72)this.dm(u,'sup',DT*(u.cvr>.6?.35:.95));
  if(u.morale<13&&!(u.cls==='gen')||u.n/u.n0<.25&&u.morale<30){this.breakUnit(u);return}
  if((u.fst>0||u.vt>0)&&this.tick%10===u.id%10&&u.sup<70&&u.will)this.closeAT(u);
  // 找目标
  if(this.tick%5===u.id%5)this.target(u);
  const o=u.order;let mv=0,all=1;if(u.path){for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]&&!this.on[i])mv++;if(u.guns&&!u.guns[0].set)mv++;if(!mv){u.path=null;u.still=0;if(o.t==='move')u.order={t:'hold'}}}else if(u.as)mv=1;u.mv=mv;if(!mv)u.still+=DT;
  u.speed=0;{let s=0,n=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]){s+=this.v[i];n++}u.speed=n?s/n:0}
  // 交替跃进：一半人冲，一半人趴下打
  if(mv&&u.low&&t>u.bd.t){u.bd.g^=1;u.bd.t=t+3.2+this.r()*1.7}
  const e=u.tgt;if(u.as)this.stormStep(u);else if(o.t==='attack'){const q=this.units[o.target];if(!q||q.n<1||q.state==='gone'||q.state==='rout'&&hyp(q.x-u.x,q.z-u.z)>70){u.order={t:'hold'};u.charge=false;u.path=null;this.post(u,u.x,u.z,u.face)}else if((u.atT=(u.atT||0)-DT)<=0){u.atT=u.charge?1.2:3;if(u.charge||!mv)this.close(u,q)}}
  else if(o.t==='hold'&&!mv&&u.dgr&&u.cvr<.45&&u.mode==='auto'&&!u.guns&&!(t<(u.fcT||0))&&u.cls!=='gen'){/* 挨打又没遮没挡：自己往近处找掩体 */u.fcT=t+7;const P=this.plan(u,u.x,u.z,u.face,u.n,{R:15,nohouse:1});if(P.length>u.n*u.cvr+1)this.go(u,u.x,u.z,atan2(P.t[0],P.t[1]),true)}
  else if(o.t==='hold'&&!mv&&u.dgr&&this.tick%10===u.id%10&&u.cls!=='gen'&&u.cls!=='veh'&&u.cls!=='air'&&!(u.guns&&!k.mg)&&!(t<(u.tnT||0))){/* 敌人绕到背后了：掉过头来，换到掩体的另一面 */const h=this.threat(u,u.x,u.z,null),a=atan2(h[0],h[1]);if(abs(wrap(a-(u.face??u.dir)))>1.75&&this.near[u.id].some(q=>q.l&&q.d<320)){u.tnT=t+12;this.go(u,u.x,u.z,a,true)}}
  if(!mv&&u.engaged<=0&&!u.charge&&u.meT>0&&(u.meT-=DT)<=0)this.post(u,u.x,u.z,u.face)}
 // 打谁：下令打的优先，其次近的、站着跑的、对自己威胁大的
 target(u){let b=null,bs=-1e9,bl=0;const T=u.order.t==='attack'?u.order.target:-1;for(const q of this.near[u.id]){const e=q.e;if(!q.l||e.n<1||e.cls==='veh'&&!u.k.foeV&&!u.guns&&!(q.d<34))continue;if(q.d>(u.k.range||380)*1.05)continue;let s=120-q.d*.45+e.cn*60-(e.state==='rout'?90:0)+(e.k.mg?26:0)+(e.cls==='veh'?(u.k.foeV?u.k.w2?40+230*max(.12,this.pierce(this.ar[u.o].heat?[this.ar[u.o].heat,1e9]:[this.ar[u.o].ap||20,900],e,u.x,u.z,q.d)):260:u.k.mg?-160:u.guns&&!u.k.mo?200:-20):0);if(u.k.snp)s+=(e.cls==='art'||e.cls==='gen'?90:0)+q.d*.25;if(e.id===T)s+=300;if(e===u.tgt)s+=22;if(s>bs){bs=s;b=e;bl=q.d}}u.tgt=b;u.tgtD=bl;u.canFire=!!b;u.engaged=max(0,u.engaged-DT*5)}
 // ---------- 单兵 ----------
 menStep(){const alive=this.alive,U=this.units;
  for(const u of U){if(u.n<1||u.cls==='veh'||u.cls==='air'||u.state!=='ok'&&u.state!=='rout')continue;for(let i=u.o;i<u.o+u.n0;i++)if(alive[i])this.man(i,u)}}
 turn(i,a,w=6){const d=wrap(a-this.dir[i]);this.dir[i]=wrap(this.dir[i]+clamp(d,-w*DT,w*DT));return abs(d)}
 stance(i,s){if(this.sta[i]!==s){this.stP[i]=this.sta[i];this.sta[i]=s;this.stT[i]=this.t}}
 /* 正在卧倒、爬起来：这一下走不了 */
 shift(i){const q=this.t-this.stT[i];return this.sta[i]===2?this.stP[i]!==2&&q<.7:this.stP[i]===2&&q<.6}
 man(i,u){const t=this.t,W=this.w,{x,z}=this,rout=u.state==='rout',S=this.st;if(u.sp_&&u.state==='ok'&&this.towMan(i,u))return;
  if(S[i]===A.thr){if(t-this.t0[i]>1.75)this.set(i,A.idle);else{this.v[i]=0;return}}
  // 白刃
  if(this.mel[i]>=0||(this.tick+i)%3===0&&!rout){const j=this.foeNear(i,u.charge||u.k.sto?2.6:1.9,u.side);const e=j>=0?U_(this,j):null;if(j>=0&&e.cls!=='veh'&&e.cls!=='air'&&(this.ins[i]||null)===(this.ins[j]||null)&&!u.guns&&(!this.ins[i]?.pn||this.rm[i]===this.rm[j]&&abs(this.fl[i]-this.fl[j])<1)){this.rp[i]=this.dw[i]?this.rp[i]:null;this.mel[i]=j;this.melee(i,j,u,e);return}if(this.mel[i]>=0){this.mel[i]=-1;u.meT=2.2;this.set(i,A.ready)}}
  {const h=this.ins[i];if(h&&h.pn){this.trn[i]=0;if(this.indoor(i,u,h))return}else if(u.as&&t>=this.ab[i]&&this.stackMan(i,u))return}
  const dp=W.deep(x[i],z[i]);this.trn[i]=dp>1.15?1:0;
  let go=!this.on[i]&&t>=this.ab[i];if(rout)go=true;
  if(go&&!rout){/* 要不要这会儿动 */const pin=u.pnd,hot=u.low&&!u.run&&!u.trp&&!u.charge&&!u.guns&&u.mode==='auto'&&u.path,ds=hyp(this.gx[i]-x[i],this.gz[i]-z[i]);if(pin&&!this.trn[i]&&!u.charge&&ds>3){go=u.mode==='auto'&&ds<9}else if(hot&&!this.trn[i]&&ds>6&&!W.wired(x[i],z[i])&&((i-u.o)&1)!==u.bd.g)go=false}
  if(go){if(this.move(i,u,rout,dp))return}
  this.v[i]=0;this.stay(i,u,dp)}
 // 走：先沿班的路线，再到自己的位子
 move(i,u,rout,dp){const{x,z}=this,W=this.w,t=this.t;let X=this.gx[i],Z=this.gz[i],last=true;const bd=!rout&&this.cs[i]>=0?this.bound(i,u):null;if(bd){X=bd.x;Z=bd.z}const mp=this.mp[i],P=mp||u.path;let w=mp?this.mi[i]:this.wi[i];const dg=hyp(X-x[i],Z-z[i]);
  if(P&&w<P.length-1+(u.trp?0:0)&&!(dg<7&&!u.trp&&!this.wall(x[i],z[i],X,Z))){let a=P[w];const b=P[w+1]||a,c=w?P[w-1]:[u.x,u.z];let ex=b[0]-c[0],ez=b[1]-c[1];const l=hyp(ex,ez)||1,lo=mp?0:this.lo[i];X=a[0]+ez/l*lo;Z=a[1]-ex/l*lo;if(lo&&(this.nv.cost(X,Z,0)>=1e8||this.solid(X,Z))){X=a[0];Z=a[1]}last=false;const d=hyp(X-x[i],Z-z[i]);/* 已经越过这个拐点就看下一个 */const f=(x[i]-a[0])*(b[0]-a[0])+(z[i]-a[1])*(b[1]-a[1]);if(d<(u.trp||mp?1.0:2.6)||f>0&&d<9){if(mp)this.mi[i]++;else this.wi[i]++;this.wx[i]=1e9}}
  let dx=X-x[i],dz=Z-z[i],d=hyp(dx,dz)||1e-6;if(last&&bd&&d<4.5){/* 到门口了：前头有人就等着，一个一个进 */if(d<.5)return this.doorStep(i,u,bd);let q=0;for(let j=u.o;j<u.o+u.n0;j++)if(j!==i&&this.alive[j]&&!this.ins[j]&&!this.on[j]){const e=hyp(this.x[j]-X,this.z[j]-Z);if(e<d-.01||e<d+.01&&j<i)q++}if(q&&d<.9+q*.75){this.v[i]=0;this.stance(i,u.dgr&&q>1?1:0);this.set(i,u.dgr?A.ready:A.idle);this.turn(i,atan2(dx,dz),4);return true}}if(last&&!bd&&d<.28&&!rout){x[i]=X;z[i]=Z;this.arrive1(i);return false}
  // 用什么姿势、多快
  const wired=W.wired(x[i],z[i]),danger=u.dgr,chg=u.charge,m=u.mode,inT=dp>1.2;let sp,s=0;if(rout)sp=SPD.rush*.95;else if(m==='pr'&&!inT){sp=SPD.crawl;s=2}else if(m==='cr'&&!inT){sp=SPD.crouch;s=1}else if(u.pnd&&!chg&&!inT){sp=SPD.crawl;s=2}else if(chg||u.run)sp=SPD.rush*(chg?1.02:.93);else if(danger)sp=inT?SPD.jog*.9:u.low?SPD.rush*.92:SPD.jog;else sp=SPD.walk;
  if(u.guns){sp=min(sp,u.k.mg?(u.run?2.3:1.5):u.k.mo?(u.run?2.4:1.6):u.k.lob?.85:1.05);if(s===2&&!u.k.mg)s=1}sp*=(u.k.run||1)*this.pc[i];
  const g=W.at(x[i],z[i]),tv=g===1?.82:g===2?.9:g===3?.5:g===5?.5:g===10?u.k.hill?.95:.72:g===13?.7:1;sp*=tv;if(wired){sp=min(sp,.42);s=max(s===2?2:0,0)}
  const sl=(PY.call(W,x[i]+dx/d*1.5,z[i]+dz/d*1.5)-PY.call(W,x[i],z[i]))/1.5;if(sl>.08)sp*=max(.45,1-(sl-.08)*(u.k.hill?.6:1.5));
  /* 爬出、跳进战壕 */const yh=W.dt(x[i]+dx/d*.6,z[i]+dz/d*.6)-W.dt(x[i],z[i]);if(yh>.45)sp=min(sp,SPD.climb);
  this.stance(i,s);if(this.shift(i)&&!rout){this.v[i]=0;this.set(i,A.idle);return true}
  // 绕开房子、别人
  let hx=dx/d,hz=dz/d;const T=this.cs[i]>=0&&last?this.cv.rf[this.cs[i]]:null;const n=this.steer(i,x[i],z[i],hx,hz,T,sp);hx=n[0];hz=n[1];const st=min(sp*DT,max(.02,last?d:sp*DT));const ox=x[i],oz=z[i];let nx=ox+hx*st,nz=oz+hz*st;const q=this.solid(nx,nz);if(q&&!this.enter(q,T,i)){const e=this.push(q,nx,nz);nx=e[0];nz=e[1]}if(W.at(nx,nz)===4&&W.wet(nx,nz)&&!W.wet(ox,oz)){nx=ox;nz=oz}
  x[i]=nx;z[i]=nz;const mvd=hyp(nx-ox,nz-oz);this.v[i]=mvd/DT;this.turn(i,atan2(nx-ox||hx,nz-oz||hz),s===2?2.2:7);
  /* 出了屋 */if(this.ins[i]&&!this.within(this.ins[i],nx,nz))this.ins[i]=null;
  if(mvd<sp*DT*.3){this.stk[i]+=DT;if(this.stk[i]>1.6){this.stk[i]=0;if(this.tries(i)){this.mp[i]=this.nv.path(nx,nz,this.gx[i],this.gz[i],0);this.mi[i]=0}}}else this.stk[i]=max(0,this.stk[i]-DT*.5);
  this.set(i,sp>2.2&&s===0?A.run:A.march);if(rout)return true;
  this.tm[i]-=DT;this.walkF(i,u,s,sp);
  if(this.gr[i]>0&&(u.charge||u.k.sto)&&u.will&&(this.tick+i*7)%20===0)this.bombs(i,u);
  if(!u.path&&!last)this.on[i]=0;return true}
 // 行进射击：不用拉栓、一个人端得动的家伙（冲锋枪、霰弹枪、手枪、卡宾枪、半自动步枪、勃朗宁、绍沙）。只打身前的人，准头打折；弹仓空了边走边换。wT 从什么时候起端着枪（-1 没端），wa 枪口朝哪
 walkF(i,u,s,sp){const a=this.ar[i],t=this.t,e=u.tgt;const no=()=>{this.wT[i]=-1};if(!a.mv||s||!e||e.n<1||!u.will||u.guns||u.tgtD>min(a.r*.9,250)||sp>3.2&&!u.charge&&(a.t==='rif'||a.t==='lmg'))return no();
  if(this.mag[i]<=0){no();if(this.mag[i]===0){this.mag[i]=-1;this.tm[i]=a.ml*(1.3+.3*this.r())}else if(this.tm[i]<=0)this.mag[i]=a.mag;return}
  let j=this.tgm[i];const ok=j=>{const q=wrap(atan2(this.x[j]-this.x[i],this.z[j]-this.z[i])-this.dir[i]);return q<1.3&&q>-1};if(j>=0&&(!this.alive[j]||!ok(j)||(this.tick+i)%19===0&&!this.sees(i,j)))j=-1;
  if(j<0){if(this.tm[i]>0&&this.wT[i]<0)return;j=this.pickMan(i,u,a);if(j<0||!ok(j)){this.tgm[i]=-1;this.tm[i]=max(this.tm[i],.4);return no()}this.tgm[i]=j}
  this.wa[i]=atan2(this.x[j]-this.x[i],this.z[j]-this.z[i]);if(this.wT[i]<0){this.wT[i]=t;this.tm[i]=max(this.tm[i],.35+.4*this.r())}
  if(this.tm[i]<=0)this.fire1(i,u,a,1)}
 tries(i){return(this.trc??=new Uint8Array(this.N))[i]++<6}
 wall(x0,z0,x1,z1){const n=ceil(hyp(x1-x0,z1-z0)/1.2);for(let k=1;k<n;k++){const q=this.solid(x0+(x1-x0)*k/n,z0+(z1-z0)*k/n);if(q)return q}return null}
 enter(q,T,i){/* 碉堡还是从后门钻进去；房子只能走门（w1_house.js） */return!!q.pb&&(q.pb===T||q.pb===this.ins[i])}
 within(h,x,z){const c=cos(h.a),s=sin(h.a),a=x-h.x,b=z-h.z;return abs(c*a-s*b)<h.w/2+.3&&abs(s*a+c*b)<h.d/2+.3}
 push(q,x,z){const c=q.c??cos(q.a),s=q.s??sin(q.a),w=(q.c!==undefined?q.w:q.w/2)+.4,l=(q.c!==undefined?q.d:q.l/2)+.4,a=x-q.x,b=z-q.z;let X=c*a-s*b,Z=s*a+c*b;if(w-abs(X)<l-abs(Z))X=w*(X<0?-1:1);else Z=l*(Z<0?-1:1);return[q.x+c*X+s*Z,q.z-s*X+c*Z]}
 // 让开别人、绕开盒子
 steer(i,x,z,hx,hz,T,sp){let ax=0,az=0;const G=this.GW,a0=(x+720)>>2,b0=(z+720)>>2;for(let b=max(0,b0-1);b<=min(G-1,b0+1);b++)for(let a=max(0,a0-1);a<=min(G-1,a0+1);a++)for(let j=this.head[b*G+a];j>=0;j=this.next[j]){if(j===i||!this.alive[j])continue;const dx=x-this.x[j],dz=z-this.z[j],d=hyp(dx,dz);if(d>1.25||d<1e-4)continue;const f=-(dx*hx+dz*hz)/d;if(f<-.2)continue;const k=(1.25-d)*.9;/* 往一侧让 */const sd=(dx*hz-dz*hx)>=0?1:-1;ax+=hz*sd*k+dx/d*k*.4;az+=-hx*sd*k+dz/d*k*.4}
  const q=this.solid(x+hx*1.6,z+hz*1.6)||this.solid(x+hx*.8,z+hz*.8);if(q&&!this.enter(q,T,i)){const cx=q.x-x,cz=q.z-z,sd=(cx*hz-cz*hx)>0?-1:1;ax+=hz*sd*1.6;az+=-hx*sd*1.6}
  hx+=ax;hz+=az;const l=hyp(hx,hz)||1;return[hx/l,hz/l]}
 // ---------- 待在位子上：探身、瞄、打、缩回去 ----------
 stay(i,u,dp){this.wT[i]=-1;const t=this.t,c=this.on[i]?this.cs[i]:-1,K=c>=0?this.cv.kd(c):null,a=this.ar[i],m=u.mode,inT=dp>1.15;const crew=u.guns&&this.crewJob(i,u);if(crew)return;
  this.tm[i]-=DT;this.dk[i]-=DT;const e=u.tgt,can=u.will&&e&&e.n>0&&u.tgtD<a.r&&(!K||K.f)&&!(u.guns)&&!(inT&&!K);
  const calm=!u.dgr&&!e,q=this.rnd[i]*13.7%1;
  // 该用什么姿势
  const lowS=K?(m==='pr'&&K.st<2&&!inT?2:K.st):m==='pr'?2:m==='cr'?1:m==='st'?(u.pnd?2:0):u.low?2:u.sup>5||q>.6?1:0,hiS=K?K.fs:m==='pr'?2:m==='cr'?1:m==='st'?(u.pnd?2:0):u.low?2:u.tgtD>70||q<.4?1:0;
  if(calm){/* 没有敌情：站着，弹坑土坎后面的蹲几个 */this.up[i]=0;this.stance(i,m==='pr'?2:m==='cr'?1:m==='st'||u.still<2?0:K?q<(K.st===2?.6:.3)?1:0:0);this.set(i,A.idle);this.turn(i,atan2(this.fx[i],this.fz[i])+(q-.5)*.5,2.5);this.reload1(i,u,a);return}
  if(this.mag[i]<=0||this.st[i]===A.reload){this.up[i]=0;this.stance(i,lowS);if(this.st[i]!==A.reload){this.set(i,A.reload);this.tm[i]=a.ml*(.9+.25*this.r())*(u.sup>50?1.25:1)}else if(this.tm[i]<=0){this.mag[i]=a.mag;this.set(i,A.ready);this.tm[i]=.3+this.r()*.5}return}
  // 挨压制：缩着
  if(u.sup>30&&this.dk[i]<=0&&!this.up[i]&&this.r()<clamp((u.sup-30)/70*(K?1:.8),0,.93))this.dk[i]=.7+this.r()*1.5;
  if(a.t==='kn'&&e&&u.will&&u.tgtD>a.r&&this.dk[i]<=0&&t>this.rgt[i]&&this.sta[i]===1&&this.rifg(i,u))return;
  const near=e&&u.tgtD<a.r;if(!can||this.dk[i]>0){if(a.t==='kn'&&e&&this.dk[i]<=0){this.stance(i,1);this.set(i,A.aim);this.turn(i,atan2(e.x-this.x[i],e.z-this.z[i]),4);return}this.up[i]=0;this.stance(i,lowS);this.set(i,A.ready);this.turn(i,near?atan2(e.x-this.x[i],e.z-this.z[i]):u.guns&&this.on[i]&&!u.guns[0].lost?u.guns[0].dir+(this.rnd[i]-.5)*.5:atan2(this.fx[i],this.fz[i]),4);if(this.gr[i]>0&&this.dk[i]<.4&&u.will&&(this.tick+i*7)%25===0)this.bombs(i,u);return}
  if(!this.up[i]){this.up[i]=1;this.stance(i,hiS);this.tm[i]=max(this.tm[i],.55+this.r()*.7);this.tgm[i]=-1}else if(!K)this.stance(i,hiS);
  let j=this.tgm[i];if(j<0||!this.alive[j]||(this.tick+i)%17===0){j=this.pickMan(i,u,a);this.tgm[i]=j}if(j<0){this.set(i,A.ready);this.turn(i,atan2(e.x-this.x[i],e.z-this.z[i]),4);this.tm[i]=max(this.tm[i],.5);return}
  const off=this.turn(i,atan2(this.x[j]-this.x[i],this.z[j]-this.z[i]),5);if(this.st[i]!==A.fire||t-this.t0[i]>.45)this.set(i,A.aim);
  if(this.gr[i]>0&&(this.tick+i*7)%25===0&&this.bombs(i,u))return;
  if(this.rgOf(i,u)&&t>this.rgt[i]&&this.rifg(i,u))return;
  if(this.tm[i]<=0&&off<.12&&t-this.stT[i]>(this.stP[i]===2||this.sta[i]===2?.8:.35))this.fire1(i,u,a,0)}
 reload1(i,u,a){if(this.mag[i]<a.mag&&this.tm[i]<-2){this.mag[i]=a.mag;this.tm[i]=0}}
 /* 班里还剩几颗：手榴弹、枪榴弹 */nades(u){let h=0,g=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]){h+=this.gr[i];g+=this.rgn[i]}return[h,g]}
 rgOf(i,u){return u.k.rg&&(i-u.o)>=u.n0-u.k.rg&&(this.ar[i].t==='rif'||this.ar[i].t==='kn')}
 // 挑一个打得着的人
 pickMan(i,u,a){let e=u.tgt;for(let q=0;q<7;q++){if(q===4){const L=this.near[u.id].filter(q=>q.l&&q.d<a.r&&q.e.cls!=='veh');if(!L.length)return-1;e=L[this.r()*min(3,L.length)|0].e}const j=e.cls==='veh'?e.o:this.any(e);if(j<0)continue;if(this.sees(i,j))return j}return-1}
 sees(i,j){if(this.ins[j]&&this.ins[j]===this.ins[i]&&!this.ins[j].pn)return true;return this.look(i,j,max(.55,this.eye(i)),max(.3,this.eye(j)))}
 // 打一枪（或一个短点射）
 fire1(i,u,a,mv){const t=this.t;const j=this.tgm[i];if(j<0){this.tm[i]=.5;return}const e=U_(this,j),d=hyp(this.x[j]-this.x[i],this.z[j]-this.z[i]);if(d>a.r*1.1){this.tm[i]=.8;return}
  if(a.t==='flm')return this.flame(i,u,a,j,e,d);if(a.t==='atl')return this.launch(i,u,a,j,e,d,mv);if(!this.sees(i,j)){this.tgm[i]=-1;this.tm[i]=.3;return}
  if(!mv)this.set(i,A.fire);this.t0[i]=t;this.tm[i]=a.c*(.82+.36*this.r())*(u.sup>40?1.3:1);this.mag[i]--;u.shT=t;if(a.jam&&this.r()<a.jam){this.tm[i]+=5;this.mag[i]=0}
  const dir=atan2(this.x[j]-this.x[i],this.z[j]-this.z[i]);this.say({k:'ws',i,u:u.id,d:dir,r:d,a:a.snd,n:a.nb,mv});
  if(e.cls==='veh'){if(a.ap)this.vehHit(e,this.x[i],this.z[i],a.ap*exp(-d/900),a.dm||9,u);else{e.lp=t;if(e.L.op&&this.r()<e.L.op*.05*(a.nb||1)*exp(-d/170))this.hitOpen(e,u);if(this.r()<.25)this.say({k:'ping',x:this.x[j],z:this.z[j],y:1.4})}return}
  const s=(1-min(.75,u.sup*.0075))*(mv?a.mv:1)*(u.k.acc||1)*(this.sta[i]===2?1.08:1)*(e.k.plate||1);for(let q=0;q<a.nb;q++){const v=q&&a.nb>1?this.by(j,e):j;if(v<0)continue;const p=this.odds(i,v,d,a)*s;if(this.r()<p)this.kill(v,i,u,'m');else if(this.r()<.35)this.say({k:'wd',x:this.x[v]+(this.r()-.5)*2.4,z:this.z[v]+(this.r()-.5)*2.4})}
  this.press1(e,a.sp*(mv?.7:1)*(d<60?1.25:1),u,a.t==='lmg');
  /* 打完缩一下 */if(!mv&&this.cs[i]>=0&&this.r()<.28+u.sup*.006)this.dk[i]=.6+this.r()*1.8}
 by(j,e){/* 目标身边的另一个 */for(let q=0;q<4;q++){const k=this.any(e);if(k>=0&&hyp(this.x[k]-this.x[j],this.z[k]-this.z[j])<7)return k}return j}
 // 命中的机会：距离、姿势、掩体、跑不跑
 odds(i,j,d,a){const p=(a.q+a.p*exp(-d/a.L))*(.045+.44*exp(-d/38));return p*this.expo(j,this.x[i],this.z[i],i)}
 expo(j,X,Z,i=-1){const c=this.on[j]?this.cs[j]:-1,dx=X-this.x[j],dz=Z-this.z[j],d=hyp(dx,dz)||1,dp=this.w.deep(this.x[j],this.z[j]);
  /* 同在一条壕里、同一间屋里：没得躲 */const same=i>=0&&(this.ins[j]&&this.ins[i]===this.ins[j]||dp>1&&this.trn[i]&&d<13);if(same)return 1.25;
  let e=TS[this.sta[j]];if(this.v[j]>2.2)e*=.62;else if(this.v[j]>.8)e*=.85;const g=this.w.at(this.x[j],this.z[j]);if(g===1)e*=.6;else if(g===2)e*=.85;else if(g===10)e*=.75;
  if(c>=0){const K=this.cv.kd(c),f=(dx*this.fx[j]+dz*this.fz[j])/d;if(K.arc<=-1||f>K.arc)return(1-(this.up[j]?K.q:K.qd))*(this.w.at(this.x[j],this.z[j])===1?.7:1);if(f>K.arc-.35)return e*(1-K.q*.5)}
  if(dp>1)return e*.10;if(dp>.45)return e*(this.sta[j]===2?.4:.75);/* 身边有坦克挡着 */return e}
 // 压制：按班算
 press1(e,v,u,h){if(e.cls==='veh'||e.cls==='air'||e.n<1)return;const k=(e.cvr>.6?e.trp||this.trn[this.any(e)]?.36:.5:e.mv&&(e.run||e.charge)?1.05:1.5)*(e.cls==='gen'?.4:1)*1.15*(e.k.mor>100?.72:e.k.mor<78?1.2:1)*(e.gen?.8:1);e.sup=min(100,e.sup+v*k);if(h){/* 重火力直接伤士气；一下最多算 34，再大的一发也不会单凭动静就把人按倒 */const q=min(34,v*k);e.hs=min(120,e.hs+q);this.dm(e,'gun',q*.007)}}
 // ---------- 手榴弹、枪榴弹 ----------
 bombs(i,u){if(this.t<(u.hgT||0))return false;const H=HG[u.nat2],R=H.r,sq=u.k.sto||u.charge;let b=-1,bd=R,be=null;for(const q of this.near[u.id]){if(q.d>R+14||q.e.cls==='air')continue;const j=q.e.cls==='veh'?q.e.o:this.any(q.e);if(j<0)continue;const hj=this.ins[j],hi=this.ins[i];if(hi?.pn&&(hj===hi||!this.apt(i,this.x[j],this.z[j])))continue;const d=hyp(this.x[j]-this.x[i],this.z[j]-this.z[i]);if(d<bd&&d>(q.e.cls==='veh'?3:hi?.pn?1.2:hj?.pn?4:7.5)){bd=d;b=j;be=q.e}}if(b<0||this.r()>(sq?.8:.42))return false;/* 就这么几颗：空地上的散兵交给枪，最后一颗留着防身 */if(bd>15&&(this.gr[i]<2||be.cls!=='veh'&&be.cvr<.3&&!be.guns&&this.r()>(sq?.4:.15)))return false;for(const q of this.lob)if(q.k==='hg'&&q.u.side===u.side&&hyp(q.x1-this.x[b],q.z1-this.z[b])<H.R)return false;
  const hw=this.ins[b]?.pn?this.lobWin(i,b):null;if(this.ins[b]?.pn&&(!hw||hw.d>R*.8))return false;/* 屋里有自己人就不往里扔 */if(hw&&this.ins[b].B?.n[u.side][max(0,this.rm[b])]>0)return false;
  /* 自己人在那儿就不扔 */if(!hw)for(const f of this.units)if(f.side===u.side&&f.n>0&&f.cls!=='air')for(let j=f.o;j<f.o+f.n0;j++)if(this.alive[j]&&hyp(this.x[j]-this.x[b],this.z[j]-this.z[b])<H.R*.72)return false;
  this.gr[i]--;u.hgT=this.t+(sq?.7+this.r()*.7:2.2+this.r()*2.2);this.set(i,A.thr);this.t0[i]=this.t;this.v[i]=0;const a=atan2(this.x[b]-this.x[i],this.z[b]-this.z[i]);this.dir[i]=a;u.shT=this.t;this.say({k:'thr',i,u:u.id});const s=.8+bd*.05,X=this.x[b]+(this.r()+this.r()-1)*s,Z=this.z[b]+(this.r()+this.r()-1)*s,y0=(this.hy(i)??this.w.y(this.x[i],this.z[i]))+1.6;if(hw){this.lob.push({k:'hg',s:H.s,t:-.62,T:clamp(bd/14.5,.6,2.4),fu:.6+this.r()*.8,x0:this.x[i],y0,z0:this.z[i],x1:hw.x,z1:hw.z,y1:hw.y,h:.9+bd*.10,R:H.R,kp:H.k,u,kg:.65,i,x:this.x[i],y:y0,z:this.z[i],px:this.x[i],py:y0,pz:this.z[i],hr:hw.hr});return true}this.lob.push({k:'hg',s:H.s,t:-.62,T:clamp(bd/14.5,.8,2.4),fu:.5+this.r()*.9,x0:this.x[i],y0,z0:this.z[i],x1:X,z1:Z,y1:this.w.y(X,Z)+.06,h:2.2+bd*.16,R:H.R,kp:H.k,u,kg:.65,i,x:this.x[i],y:y0,z:this.z[i],px:this.x[i],py:y0,pz:this.z[i]});return true}
 rifg(i,u){const G=RG[u.nat2],e=u.tgt;if(this.rgn[i]<=0||!e||u.tgtD<G.r[0]||u.tgtD>G.r[1]||e.cls==='veh')return false;const j=this.any(e);if(j<0)return false;/* 打躲着的、架着枪的、扎堆的 */if(e.cvr<.35&&!e.guns&&e.n<5&&this.r()<.8){this.rgt[i]=this.t+3;return false}this.rgn[i]--;this.rgt[i]=this.t+G.c*(.85+.4*this.r());const d=u.tgtD,s=2.2+d*(G.s||.028),X=this.x[j]+(this.r()+this.r()-1)*s,Z=this.z[j]+(this.r()+this.r()-1)*s,y0=(this.hy(i)??this.w.y(this.x[i],this.z[i]))+1.1;this.set(i,A.fire);this.tm[i]=1.5;u.shT=this.t;this.say({k:'ws',i,u:u.id,d:this.dir[i],r:0,a:'rg',n:0});this.lob.push({k:'rg',t:0,T:clamp(d/52,1.4,3.6),fu:0,x0:this.x[i],y0,z0:this.z[i],x1:X,z1:Z,y1:this.w.y(X,Z),h:d*.26,R:G.R,kp:G.k,u,kg:.5,i,x:this.x[i],y:y0,z:this.z[i],px:this.x[i],py:y0,pz:this.z[i]});return true}
 // 火箭筒、PIAT：一道火光冲着战车去；打人只在没有战车时，当小炮使
 launch(i,u,a,j,e,d,mv){if(e.cls!=='veh'&&!(this.ins[j]||e.cvr>.5&&this.r()<.4)){this.tm[i]=1.2;return}this.tubeAT(i,u,e,this.x[j],this.z[j],a);this.mag[i]--;this.tm[i]=a.c*(.85+.3*this.r());if(this.cs[i]>=0)this.dk[i]=1.2+this.r()*2}
 tubeAT(i,u,e,X,Z,a){const d=hyp(X-this.x[i],Z-this.z[i]),dir=atan2(X-this.x[i],Z-this.z[i]),tri=()=>this.r()+this.r()-1,sd=(a.sd||.017)*(e.speed>1?1.5:1)*(1+u.sup*.01)/(u.k.acc||1),D=d*(1+tri()*sd*1.3),A1=dir+tri()*sd,T=D/a.v,mx=this.x[i]+sin(dir)*.9,mz=this.z[i]+cos(dir)*.9,y=(this.hy(i)??this.w.y(this.x[i],this.z[i]))+(this.sta[i]===1?1.05:this.sta[i]===2?.5:1.5),tX=mx+sin(A1)*D,tZ=mz+cos(A1)*D,gy=this.w.y(tX,tZ)+(e.cls==='veh'?1.15:.9);this.set(i,A.fire);this.t0[i]=this.t;u.shT=this.t;this.dir[i]=dir;this.say({k:'ws',i,u:u.id,d:dir,r:d,a:a.fst?'fst':a.snd,n:0});this.say({k:'baz',i,x:mx,y,z:mz,d:dir,arc:a.arc,fst:a.fst});this.balls.push({x:mx,y,z:mz,px:mx,py:y,pz:mz,vx:(tX-mx)/T,vz:(tZ-mz)/T,vy:(gy-y)/T+4.9*T,e:9,u,b:0,t:0,sh:'he',ox:mx,oz:mz,R:a.R||3.2,kp:.5,kg:a.kg||1.5,ap:[a.heat,1e9],ca:a.fst?95:75,rkt:a.arc?0:a.fst?2:1})}
 // 步兵贴身打战车：铁拳、反坦克手雷、吸附雷、集束手榴弹
 closeAT(u){let q=null;for(const n of this.near[u.id])if(n.l&&n.e.cls==='veh'&&n.e.n>0&&n.d<80&&(!q||n.d<q.d))q=n;if(!q)return;const v=q.e,vt=HG[u.nat2].vt,L=this.alv(u);let b=-1,bd=1e9;for(const i of L){if(this.mel[i]>=0||this.st[i]===A.thr||this.ar[i].t==='atl'||this.ar[i].t==='lmg'||t_(this,i)<2.5)continue;const d=hyp(this.x[i]-v.x,this.z[i]-v.z)-v.V.wid*.4;if(d<bd){bd=d;b=i}}if(b<0)return;const X=this.x[b],Z=this.z[b];if(!this.w.los(X,Z,1.4,v.x,v.z,1.3))return;
  if(u.fst>0&&bd<58&&this.pierce([200,1e9],v,X,Z,bd)>.1&&this.r()<.34*(1-u.sup*.008)){u.fst--;this.tubeAT(b,u,v,v.x,v.z,{heat:200,v:52,kg:1.6,R:3.4,sd:.028,fst:1});return}
  if(!vt||u.vt<=0||bd>vt.r||this.r()>.4*(1-u.sup*.008))return;if(this.pierce([vt.pen,1e9],v,X,Z,0)<=0&&bd>7)return;u.vt--;if(vt.r>40){this.tubeAT(b,u,v,v.x,v.z,{heat:vt.pen,v:46,kg:.7,R:2.6,sd:.032,arc:1});return}
  this.set(b,A.thr);this.t0[b]=this.t;this.v[b]=0;const a=atan2(v.x-X,v.z-Z),s=.35+bd*.055,tx=v.x+(this.r()+this.r()-1)*s*1.6,tz=v.z+(this.r()+this.r()-1)*s*1.6,y0=this.w.y(X,Z)+1.6;this.dir[b]=a;u.shT=this.t;this.say({k:'thr',i:b,u:u.id});this.lob.push({k:'hg',s:vt.s,t:-.62,T:clamp(bd/12.5,.45,2),fu:bd<8?.9:.03,x0:X,y0,z0:Z,x1:tx,z1:tz,y1:this.w.y(tx,tz)+1.2,h:1.2+bd*.14,R:3.2,kp:.5,u,kg:1.1,i:b,x:X,y:y0,z:Z,px:X,py:y0,pz:Z,ap:[vt.pen,1e9],ca:80,ox:X,oz:Z,vat:v.id})}
 // 火焰喷射器：近，钻进壕里、窗里
 flame(i,u,a,j,e,d){if(d>a.r){this.tm[i]=.4;return}this.set(i,A.fire);this.t0[i]=this.t;this.tm[i]=a.c;this.mag[i]--;u.shT=this.t;const an=atan2(this.x[j]-this.x[i],this.z[j]-this.z[i]);this.say({k:'flame',i,d:an,r:d,x:this.x[j],z:this.z[j]});const by=u;for(const v of[...this.around2(this.x[j],this.z[j],4.2,u.side)])if(this.close1(j,v)&&this.r()<.36*(this.ins[v]?.7:1))this.kill(v,i,by,'f');if(e.cls==='veh')this.burnHit(e,u,.10);else this.press1(e,30,u,1);this.fires_.push({x:this.x[j],z:this.z[j],t:this.t+5,u})
  const h=this.ins[j];if(h&&h.st&&this.r()<.5)this.ignite(h)}
 flames(){this.fires_=this.fires_.filter(f=>f.t>this.t);for(const f of this.fires_)for(const v of[...this.around2(f.x,f.z,2.2,-1)])if(this.r()<.12)this.kill(v,-1,f.u,'f')}
 // ---------- 白刃 ----------
 melee(i,j,u,e){this.v[i]=0;this.stance(i,0);this.up[i]=1;u.engaged=e.engaged=3;this.turn(i,atan2(this.x[j]-this.x[i],this.z[j]-this.z[i]),9);if(this.st[i]!==A.melee){this.set(i,A.melee);this.sw[i]=.45+this.r()*.6}const d=hyp(this.x[j]-this.x[i],this.z[j]-this.z[i]);if(d>1.25&&(this.ins[i]?.pn||!this.solid(this.x[i],this.z[i]))){this.x[i]+=(this.x[j]-this.x[i])/d*DT*1.6;this.z[i]+=(this.z[j]-this.z[i])/d*DT*1.6;this.inRm(i);this.v[i]=1.2}
  if((this.sw[i]-=DT)>0)return;this.sw[i]=1.15+this.r()*.6;const p=clamp(.34*(u.k.atk||1)/(e.k.def||1)/sqrt(e.k.atk||1)*(u.charge?1.3:1)*(e.guns?1.4:1)*(this.sta[j]===2?1.4:1)*(e.state==='rout'?1.8:1),.08,.85);this.say({k:'mel',i,j});if(this.r()<p)this.kill(j,i,u,'x');else this.dm(e,'melee',1.2)}
 // ---------- 伤亡、士气 ----------
 kill(j,i,by,how){if(!this.alive[j])return;const u=U_(this,j);if(u.cls==='veh'||u.cls==='air')return;const own=by.side===u.side;this.dh[j]=this.ins[j]?.pn?this.ins[j]:null;this.dy[j]=this.hy(j)??0;this.alive[j]=0;this.free(j);u.n--;u.lastHit=this.t;if(u.sp_){this.sd[j]=0;if(u.tw)this.hurt(u,0)}const X=i>=0?this.x[i]:by.x??this.x[j],Z=i>=0?this.z[i]:by.z??this.z[j],a=atan2(X-this.x[j],Z-this.z[j]);this.st[j]=A.dead;this.t0[j]=this.t;this.fall[j]=abs(wrap(a-this.dir[j]))<1.6?(this.r()<.62?1:2):(this.r()<.7?0:2);if(!own){by.kills++;this.kills[by.side]++}
  /* 机枪手倒了，旁边的人捡起来接着打 */const ar=this.ar[j];if(ar.t==='lmg'||ar.t==='flm'||ar.ap||ar.t==='atl')for(const q of this.alv(u))if(this.ar[q].t==='rif'||this.ar[q].t==='pst'){this.ar[q]=ar;this.mag[q]=ar.mag;this.tm[q]=3.5;break}
  const rel=abs(wrap(a-(u.face??u.dir)));let s=54/u.n0*(how==='c'?1.25:how==='x'?1.2:how==='f'?1.8:1)*(1+u.recent*.008)*(rel>1.9&&how==='m'?1.35:1);if(u.gen)s*=.75;this.dm(u,how==='c'?'gun':how==='x'?'melee':how==='f'?'fire':rel>1.9?'rear':'cas',s);u.recent+=100/u.n0;this.say({k:'die',i:j,how:how==='f'?'c':how,d:a});
  if(u.cls==='gen'&&j===u.o){u.genDead=true;for(const f of this.units)if(f.side===u.side&&f.n>0&&f.cls!=='air')this.dm(f,'gen',9);this.say({k:'msg',side:u.side,s:`${u.name} 阵亡`,good:1-u.side,big:1})}
  if(u.n<1){u.state='gone';if(u.guns)u.guns[0].lost=1;this.say({k:'msg',side:u.side,s:`${u.name} 全员伤亡`,good:1-u.side,u:u.id})}}
 breakUnit(u){this.quit(u);u.state='rout';u.routT=0;u.order={t:'rout'};u.charge=false;u.run=true;for(const i of this.alv(u)){this.free(i);this.on[i]=0;this.mp[i]=null;if(!this.dw[i])this.rp[i]=null;this.mel[i]=-1;this.wi[i]=0;this.lo[i]=(this.r()-.5)*9;this.ab[i]=this.t+this.r()*.6;this.spd[i]=.85+.3*this.r()}const h=this.sc.sides[u.side].home>0?1:-1,z=clamp(u.z+h*170,-592,592);if(u.guns)u.guns[0].lost=1;u.path=this.nv.path(u.x,u.z,u.x+(this.r()-.5)*40,z,0);const e=u.path[u.path.length-1]||[u.x,z];for(const i of this.alv(u)){this.gx[i]=e[0]+(this.r()-.5)*12;this.gz[i]=e[1]+(this.r()-.5)*8}u.rz=z;
  for(const f of this.units)if(f.side===u.side&&f!==u&&f.state==='ok'&&f.n>0&&hyp(f.x-u.x,f.z-u.z)<60)this.dm(f,'rout',3.5);this.say({k:'msg',side:u.side,s:`${u.name} 退下去了`,good:1-u.side,u:u.id})}
 routStep(u){u.routT+=DT;u.sup=max(0,u.sup-DT*5);this.mid(u);u.speed=3.4;for(const i of this.alv(u))if(abs(this.z[i])>585||abs(this.x[i])>588){this.alive[i]=0;this.st[i]=99;u.n--;u.fled=(u.fled||0)+1}if(u.n<1){u.state='gone';return}const N=this.near[u.id],d=N.length?N[0].d:999;if(u.routT>9)u.morale=min(60,u.morale+DT*(d>120?1.9:.5));
  if(u.routT>16&&u.morale>30&&d>75&&u.n/u.n0>.28&&(u.rallied||0)<2){u.state='ok';u.rallied=(u.rallied||0)+1;u.order={t:'hold'};u.run=false;u.path=null;if(u.guns){u.guns[0].lost=0;u.guns[0].x=u.x;u.guns[0].z=u.z}this.post(u,u.x,u.z);u.path=[[u.x,u.z]];this.say({k:'msg',side:u.side,s:`${u.name} 重新集结`,good:u.side,u:u.id})}
  else if(abs(u.z-u.rz)<8&&(u.routT%6)<DT){const h=this.sc.sides[u.side].home>0?1:-1;u.rz=clamp(u.rz+h*120,-600,600);u.path=this.nv.path(u.x,u.z,u.x,u.rz,0);const e=u.path[u.path.length-1]||[u.x,u.rz];for(const i of this.alv(u)){this.wi[i]=0;this.on[i]=0;this.gx[i]=e[0]+(this.r()-.5)*10;this.gz[i]=u.rz}}}
 // ---------- 机枪、迫击炮、火炮 ----------
 // 炮手在干什么：0 号打，1 号供弹，其余递弹、警戒
 crewJob(i,u){const g=u.guns[0],r=this.alv(u).indexOf(i),k=u.k;if(!g.set||g.lost)return false;if(r>1&&k.mg)return false;const c=this.on[i]?this.cs[i]:-1,K=c>=0?this.cv.kd(c):null;this.turn(i,r===0?g.dir:r===1?g.dir-(k.mg?.5:.2):atan2(this.fx[i],this.fz[i]),5);const dn=u.sup>66&&(this.rnd[i]*7+this.t*.31)%1<(u.sup-50)/60;this.up[i]=dn?0:1;this.stance(i,dn?(K&&K.st<2?1:2):K&&K.fs===0?0:k.mg||k.mo?1:r<2?1:0);this.set(i,dn?A.ready:r===0?(this.t-g.t0<1.2?A.fire:A.aim):A.guard);return true}
 gunStep(u){const g=u.guns[0],k=u.k,t=this.t,W=this.w,L=this.alv(u);g.crew=L.length;if(g.lost||!L.length||u.tw)return;
  if(!g.set){/* 扛着、推着走 */const a=L[0],b=L[1]??a;const heavy=!k.mg&&!k.mo;if(g.gx!==undefined){const d=hyp(g.gx-g.x,g.gz-g.z);if(heavy){const mx=(this.x[a]+this.x[b])/2,mz=(this.z[a]+this.z[b])/2,near=hyp(mx-g.gx,mz-g.gz)<4;const tx=near?g.gx:mx+sin(u.dir)*.4,tz=near?g.gz:mz+cos(u.dir)*.4,D=hyp(tx-g.x,tz-g.z),s=min(D,1.35*DT);if(D>.02){g.x+=(tx-g.x)/D*s;g.z+=(tz-g.z)/D*s;const h=atan2(tx-g.x,tz-g.z)+PI;if(D>.4)g.dir=wrap(g.dir+clamp(wrap(h-g.dir),-1.2*DT,1.2*DT))}g.roll=D>.1}
    else{const on=L.every((i,q)=>q>1||this.on[i]);if(on){g.x=g.gx;g.z=g.gz}else{const mx=(this.x[a]+this.x[b])/2,mz=(this.z[a]+this.z[b])/2;g.x=mx;g.z=mz;g.dir=this.dir[a]}g.car=!on}
    if(d<.35&&L.every((i,q)=>q>1||this.on[i])){const h=atan2(g.nx,g.nz),e=wrap(h-g.dir);g.dir=wrap(g.dir+clamp(e,-1.5*DT,1.5*DT));if(abs(e)<.05){g.set=1;g.car=0;g.roll=0;g.tm=k.mg?2.2:k.mo?3:3.5;this.seatGun(g);u.still=0}}}return}
  g.roll=0;if(u.order.t==='bomb'&&u.order.h?.gone){this.say({k:'msg',side:u.side,s:`${u.name}：目标已经轰塌`,good:u.side,u:u.id});u.order={t:'hold'}}const B=u.order.t==='bomb'?u.order:null;let tx,tz,e=null;
  if(B&&!(u.tgt&&u.tgtD<70)){tx=B.x;tz=B.z;u.bomb=true;const d=hyp(tx-g.x,tz-g.z);B.no=d>k.range?'far':d<(k.near||0)?'near':0}else{u.bomb=false;e=this.gunTgt(u,g);if(!e){g.tm=max(g.tm-DT,.2);const h=u.face;if(h!==undefined)g.dir=wrap(g.dir+clamp(wrap(h-g.dir),-.3*DT,.3*DT));return}tx=e.x;tz=e.z}
  const a=atan2(tx-g.x,tz-g.z),da=wrap(a-g.dir),w=k.mg?1.1:k.mo?.5:.28;g.dir=wrap(g.dir+clamp(da,-w*DT,w*DT));
  /* 射界外要重新架 */if(abs(da)>(k.mg?.9:.6)&&k.mg&&g.up!=null&&abs(wrap(a-atan2(g.nx,g.nz)))>1.25&&u.still>6&&!B){u.still=0;this.go(u,u.x,u.z,a,false);return}
  const eff=min(1,.3+L.length*.18)*(1-min(.8,max(0,u.sup-35)/70));g.tm-=DT*eff;if(g.tm>0||abs(da)>(k.mg?.12:.04)||u.ammo<=0||!u.will&&!B)return;if(u.sup>80&&this.r()<.85){g.tm=.6;return}
  if(k.mg)this.rakeW(u,g,e,tx,tz);else this.shoot1(u,g,e,tx,tz)}
 gunTgt(u,g){const k=u.k;if(this.tick%5!==u.id%5&&u.gt&&u.gt.n>0&&u.gt.seen<3)return u.gt;let b=null,bs=-1e9;for(const e of this.units){if(e.side===u.side||e.n<1||e.state==='gone'||e.cls==='air')continue;const d=hyp(e.x-g.x,e.z-g.z);if(d>k.range||d<(k.near||0))continue;const q=this.near[u.id].find(q=>q.e===e),l=q?.l;if(!l&&!(k.lob&&e.seen<2.5))continue;if(!k.lob&&abs(d)<1)continue;let s=100-d*(k.mg?.28:.06)+(l?30:0)-(e.state==='rout'?70:0);if(e.cls==='veh')s+=k.mg?-(VEH[e.k.vh].arm[0]>8?400:60):k.lob?-60:k.pen?(k.at?70:20)+240*this.pierce(k.pen,e,g.x,g.z,d):230;else if(k.at)s-=60;else if(k.mg)s+=e.cn*70-(e.cvr>.6?35:0);else s+=(e.cvr>.6?k.lob?45:12:k.am?.shr?45:15)+(e.guns?28:0);if(!k.mg&&this.pals(u,e.x,e.z,k.R*(k.lob?1.7:1.25)))s-=500;if(u.order.target===e.id)s+=300;if(u.gt===e)s+=20;if(s>bs){bs=s;b=e}}return u.gt=bs>-200?b:null}
 pals(u,x,z,r){for(const f of this.units)if(f.side===u.side&&f.n>0&&f.cls!=='air'&&hyp(f.x-x,f.z-z)<r+f.hw*.6)return f;return null}
 // 重机枪：一梭子扫过一片
 rakeW(u,g,e,tx,tz){const k=u.k,t=this.t;g.t0=t;g.tm=k.reload*(.85+.3*this.r());u.ammo-=.5;u.shT=t;g.hot=(g.hot||0)+1;if(g.hot%18===0)g.tm+=5.5;/* 换弹带、加水 */const y=(g.y??this.w.y(g.x,g.z))+.62;this.say({k:'wm',x:g.x+sin(g.dir)*.7,y,z:g.z+cos(g.dir)*.7,d:g.dir,r:hyp(tx-g.x,tz-g.z),u:u.id,n:k.nb});this.beam(u,g.x,g.z,e,tx,tz,k.nb||5,.050*k.acc,250,k.su*2.9,u.sup)}
 // 一束子弹：目标和它旁边的人都可能挨上
 beam(u,X,Z,e,tx,tz,nb,p0,L,su,sup=0,ap=0){const by=u,hit=new Set;for(let q=0;q<nb;q++){let j=-1;if(e&&e.n>0){j=this.anyO(e)}else{const L=[...this.around2(tx,tz,9,u.side)];if(L.length)j=L[this.r()*L.length|0]}if(j<0){const x=tx+(this.r()-.5)*7,z=tz+(this.r()-.5)*7;this.say({k:'wd',x,z});continue}const f=U_(this,j);hit.add(f);const d=hyp(this.x[j]-X,this.z[j]-Z);if(f.cls==='veh'){if(ap){const A=f.V.arm[this.face_(f,X,Z)]*(.85+.4*this.r());if(this.r()<.5&&ap*exp(-d/900)>A*.8)this.hitAP(f,[f.x-X,0,f.z-Z],ap*exp(-d/900),ap>25?20:13,u,{bu:ap>25?1:0})}else if(f.V.arm[this.face_(f,X,Z)]<9&&this.r()<.05)this.hitAP(f,[f.x-X,0,f.z-Z],9.5,8,u);f.lp=this.t;if(f.L.op&&this.r()<f.L.op*.05*exp(-d/220))this.hitOpen(f,u);this.say({k:'ping',x:this.x[j]+(this.r()-.5)*2,z:this.z[j]+(this.r()-.5)*2,y:1.2+this.r()});continue}if(!this.apt(j,X,Z)||!this.w.los(X,Z,this.gunE(u,X,Z),this.x[j],this.z[j],max(.35,this.eye(j))))continue;const p=(.007+p0*exp(-d/L))*(1-min(.6,sup*.006))*this.expo(j,X,Z);if(this.r()<p)this.kill(j,-1,{side:u.side,x:X,z:Z,get kills(){return by.kills},set kills(v){by.kills=v}},'m');else if(this.r()<.5)this.say({k:'wd',x:this.x[j]+(this.r()-.5)*3.4,z:this.z[j]+(this.r()-.5)*3.4})}
  if(!e&&!hit.size)for(const j of this.around2(tx,tz,12,u.side))hit.add(U_(this,j));for(const f of hit)this.press1(f,su/max(1,hit.size**.6),u,1)}
 // 迫击炮、野炮、榴弹炮
 shoot1(u,g,e,tx,tz){const k=u.k,t=this.t;let sh='he';const veh=e?.cls==='veh',AP=veh&&k.pen;if(e&&!veh&&k.am.shr&&e.cvr<.5&&!this.ins[this.any(e)]&&this.r()<k.am.shr*1.5)sh='shr';if(e){const j=this.any(e);if(j<0)return;tx=this.x[j];tz=this.z[j]}else if(u.order.t==='bomb'){const B=u.order,q=this.r()*6.283,l=sqrt(this.r())*(B.r||6);if(!B.h){tx=B.x+sin(q)*l;tz=B.z+cos(q)*l}}
  const d=hyp(tx-g.x,tz-g.z);if(d>k.range*1.02||d<(k.near||0)*.9)return;const W=this.w,mx=g.x+sin(g.dir)*(k.mo?.2:1.7),mz=g.z+cos(g.dir)*(k.mo?.2:1.7),my=W.y(g.x,g.z)+(k.mo?1.1:k.lob?1.6:1.15);
  if(!k.lob&&!this.w.los(g.x,g.z,1.3,tx,tz,veh?1.5:1.0)&&!(u.order.t==='bomb'&&u.order.h)){g.tm=1;return}
  g.t0=t;g.tm=k.reload*(.88+.24*this.r());u.ammo--;u.shT=t;if(!k.mo)g.tm*=1.35;this.say({k:'cannon',x:mx,y:my,z:mz,d:g.dir,u:u.id,mo:k.mo?1:0});const tri=()=>this.r()+this.r()-1;/* 试射几发越打越准 */if(g.ax!==undefined&&hyp(g.ax-tx,g.az-tz)<16)g.adj=min(4,(g.adj||0)+1);else g.adj=0;g.ax=tx;g.az=tz;const s=(k.lob?.034:veh?(k.w2?.0058:.012)*(e.speed>.4?1.45:1):k.w2?.010:.013)*(1.5-.2*g.adj)*(1+u.sup*.008),D=d+tri()*d*s*(k.lob?1.25:k.mo?1:1.8),a=atan2(tx-mx,tz-mz)+tri()*s*(k.lob?.7:.6);
  const V=k.lob?0:k.w2?AP?500:400:320,T=k.lob?clamp(k.mo?3.4+d*.0062:2.6+d*.0042,2.4,8.4):d/V,X=mx+sin(a)*D,Z=mz+cos(a)*D,gy=W.y(X,Z);const ty=!k.lob&&u.order.h&&!e?PY.call(W,X,Z)+.6+this.r()*u.order.h.h*.8:sh==='shr'?PY.call(W,X,Z)+5:veh&&!k.lob?gy+1.3:gy;const b={x:mx,y:my,z:mz,px:mx,py:my,pz:mz,vx:(X-mx)/T,vz:(Z-mz)/T,vy:(ty-my)/T+4.9*T,e:9,u,b:0,t:0,sh,ox:mx,oz:mz,R:k.R,kp:k.kp,kg:k.kg,lob:k.lob?1:0,whi:k.lob&&T>3?1:0,...(AP?{ap:k.pen,ca:k.cal*1000,tr:1,R:1.4,kg:.4,kp:.3}:{})};if(sh==='shr')b.T=T*(1-9/max(30,d))+tri()*.02;this.balls.push(b)}
 // ---------- 炮弹、手榴弹飞行 ----------
 flyStep(){const W=this.w,B=this.balls;for(let q=B.length-1;q>=0;q--){const b=B[q];b.px=b.x;b.py=b.y;b.pz=b.z;b.t+=DT;const sp=hyp(b.vx,b.vz),n=max(2,ceil(sp*DT/1.5)),h=DT/n;let dead=false;for(let i=0;i<n&&!dead;i++){b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h;b.vy-=9.8*h;const g=W.y(b.x,b.z);
     if(b.T&&b.t-DT+h*(i+1)>=b.T){if(b.sh==='shr')this.shrap(b);else this.boom(b.x,b.y,b.z,b);dead=true;break}
     if(b.y<g+.05){this.boom(b.x,g+.1,b.z,b);dead=true;break}
     if(b.y<g+4)for(const v of this.units)if(v.cls==='veh'&&v.n>0&&this.inV({x:v.x,z:v.z,a:this.dir[v.o],w:v.V.wid,l:v.V.len},b.x,b.z,.1)&&b.y<W.y(v.x,v.z)+v.V.hgt&&hyp(b.x-b.ox,b.z-b.oz)>5){if(v.side!==b.u.side||b.lob){this.vehShell(v,b);dead=true}break}if(dead)break;
     if(b.y<PY.call(W,b.x,b.z)+24){const c=W.at(b.x,b.z);if(c===1&&b.y<g+10&&this.r()<.012*(b.lob?1.5:1)){this.boom(b.x,b.y,b.z,b);dead=true;break}const L=W.boxes(b.x,b.z),ins=q=>b.y<=q.y+q.h&&W.inb(q,b.x,b.z);if(b.bq&&!ins(b.bq)){if(this.smack(b,b.bq,h)){dead=true;break}b.bq=null}if(L)for(const q of L){if(q===b.bq||!ins(q)||hyp(b.x-b.ox,b.z-b.oz)<6)continue;if(q.pb){this.pillHit(q.pb,b);dead=true}else if(q.hs?.[0]?.ru){this.boom(b.x,b.y,b.z,b);dead=true}else if(this.smack(b,q,h))dead=true;break}}
     if(abs(b.x)>900||abs(b.z)>900)dead=true}if(dead||b.t>14)B.splice(q,1)}
  for(let q=this.lob.length-1;q>=0;q--){const b=this.lob[q];b.px=b.x;b.py=b.y;b.pz=b.z;b.t+=DT;if(b.t<0){if(!this.alive[b.i]&&b.k==='hg'){/* 刚拉了弦就倒下：掉在脚边 */b.x1=b.x0+.5;b.z1=b.z0+.5;b.h=.3}continue}const f=min(1,b.t/b.T);b.x=b.x0+(b.x1-b.x0)*f;b.z=b.z0+(b.z1-b.z0)*f;b.y=b.y0+(b.y1-b.y0)*f+b.h*4*f*(1-f);if(b.t>=b.T+b.fu){this.lob.splice(q,1);const v=b.vat!==undefined&&this.units[b.vat];if(v&&v.n>0&&hyp(v.x-b.x1,v.z-b.z1)<v.V.wid*.5+1.1)this.vehPen(v,b);else this.boom(b.x1,b.y1+.1,b.z1,b.vat!==undefined?{...b,ap:0}:b)}}}
 // 爆炸：谁在什么姿势、在不在壕里，差别很大
 boom(x,y,z,b,nb){const W=this.w,u=b.u,by=this.credit(u,x,z),R=b.R||4,kp=b.kp||.5,kg=b.kg||1,h=max(0,y-W.y(x,z)-1),T=W.inTr(x,z,1.7),tb=T&&W.deep(x,z)>1?T[0]:null;const hit=new Map,HB=this.hblast(x,y,z,b);this.say({k:'boom',x,y,z,kg,R,inh:HB?1:0,tb:tb?1:0,hg:b.k==='hg'||b.k==='rg'?1:0,air:h>2?1:0});
  for(const j of[...this.around3(x,z,R*1.9)]){const f=U_(this,j);if(f.cls==='veh'||f.cls==='air')continue;const d=HB&&HB.r===this.rm[j]&&this.ins[j]===HB.h?hyp(this.x[j]-x,this.z[j]-z):hyp(this.x[j]-x,this.z[j]-z,h);let q=hit.get(f);if(q===undefined||d<q)hit.set(f,d);if(d>R*1.25)continue;let p=kp*(kg>3?.36:.66)*(kg>60?min(2.6,sqrt(kg/60)):1)*max(0,1-(d/(R*1.25))**1.1);const dj=W.deep(this.x[j],this.z[j]),st=this.sta[j];if(tb){if(dj>1)p*=d<7?1.35:.5;else p*=.22}else if(dj>1)p*=d<1.6?.8:.10;else{p*=st===2?.42:st===1?.75:1;const c=this.on[j]?this.cs[j]:-1;if(c>=0){const K=this.cv.kd(c),dx=x-this.x[j],dz=z-this.z[j],l=hyp(dx,dz)||1;if(K===KD.hole)p*=d<1.5?1:.3;else if((dx*this.fx[j]+dz*this.fz[j])/l>.2&&d>1.2)p*=.35}}const ih=this.ins[j];if(ih&&!ih.pn){const inn=this.within(ih,x,z);p*=ih.pb!==undefined||ih.n&&!ih.st?(kg>20?.25:.04):inn?1.2:.18}else p*=this.hhit(j,HB,kg,x,z);if(f.side===u.side)p*=.85;if(this.r()<p)this.kill(j,-1,by,'c')}
  for(const[f,d]of hit)this.press1(f,clamp(kg**.42*7,6,46)*max(0,1-d/(R*1.9)),u,1);
  for(const v of this.units)if(v.cls==='veh'&&v.n>0){const d=max(0,hyp(v.x-x,v.z-z)-v.V.wid*.6);if(d<max(2.4,R*.35)&&v.side!==u.side)this.near_(v,x,z,b.k==='hg'?1.2:kg,R,d,u,h>1.5,b.k==='hg')}this.boBoom(x,z,R*1.1,kp,u);
  if(kg>1)this.horseHit(x,z,R,kp);
  if(kg>3&&y<W.y(x,z)+1.5){const r=.60*kg**.34*(b.mo?.75:1)*(b.whi&&u.k.mo?.72:1);const c=T?null:W.crater(x,z,r);if(c){this.cv.hole(c);this.nv.touch(x,z,r*1.6);W.nvd=1;this.say({k:'pit',x,z,r})}const O=W.cutw(x,z,r*1.15,kg>12?1:.5);if(O.length){this.nv.touch(x,z,r+8);W.nvd=1;this.say({k:'wcut',L:O})}if(T&&kg>10&&this.r()<.6){/* 炸塌一截壕：填浅 */this.cave(x,z,r*1.1)}
   for(let i=W.sg.length-1;i>=0;i--){const g=W.sg[i];if(!g.gone&&hyp(g.x-x,g.z-z)<r+g.l*.35&&this.r()<min(1,kg/14)){g.gone=1;this.cv.gone(g);this.say({k:'sgone',g})}}}
  if(!nb)this.blast(x,y,z,b,0)}
 cave(x,z,r){const W=this.w,X=W.det,D=2400,H=600;for(let j=max(0,floor((z-r*1.4+H)*2));j<=min(D-1,ceil((z+r*1.4+H)*2));j++)for(let i=max(0,floor((x-r*1.4+H)*2));i<=min(D-1,ceil((x+r*1.4+H)*2));i++){const d=hyp(i/2-H-x,j/2-H-z)/r;if(d>1.4)continue;const k=j*D+i,v=X[k],f=1-min(1,d/1.4)**2;X[k]=round(v<-40?v+(-70-v)*f*(v<-70?.75:0):v*(1-f*.8)-20*f)}this.say({k:'pit',x,z,r:r*1.4})}
 // 榴霰弹：往前下方洒一把
 shrap(b){const u=b.u,W=this.w,h=b.y-W.y(b.x,b.z),a=atan2(b.vx,b.vz),s=sin(a),c=cos(a),L=30,by=this.credit(u,b.x,b.z),hit=new Map;this.say({k:'burst',t:'shr',x:b.x,y:b.y,z:b.z,d:a,L,sl:.2,n:300});for(const j of[...this.around3(b.x+s*L/2,b.z+c*L/2,L/2+3)]){const f=U_(this,j);if(f.cls==='veh'||f.cls==='air')continue;const X=this.x[j]-b.x,Z=this.z[j]-b.z,q=X*s+Z*c,w=1.8+max(0,q)*.2,o=abs(X*c-Z*s)/w;if(q<0||q>L||o>1)continue;hit.set(f,1);const dj=W.deep(this.x[j],this.z[j]);let p=.10*(1-q/L*.7)*(1-.55*o*o)*clamp(1.35-abs(h-5)*.1,.2,1)*[1,.8,.7][this.sta[j]];if(dj>1)p*=.2;else if(this.ins[j])p*=.03;else if(W.at(this.x[j],this.z[j])===1)p*=.6;if(this.r()<p)this.kill(j,-1,by,'c')}for(const f of hit.keys())this.press1(f,17,u,1)}
 *around3(x,z,R){const G=this.GW,a0=max(0,(x-R+720)>>2),a1=min(G-1,(x+R+720)>>2),b0=max(0,(z-R+720)>>2),b1=min(G-1,(z+R+720)>>2);for(let q=b0;q<=b1;q++)for(let p=a0;p<=a1;p++)for(let j=this.head[q*G+p],n;j>=0;j=n){n=this.next[j];if(this.alive[j]&&hyp(this.x[j]-x,this.z[j]-z)<=R)yield j}}
 // 墙塌了一片：多出一个口子
 wear(h,D,p,k,q){const a=p.k;super.wear(h,D,p,k,q);if(a>0&&p.k<=0&&!D.K)this.wear_(h,p)}
 // 墙里炸开也走一战的爆炸
 burst(b,x,y,z){this.boom(x,y,z,b,1)}
 inside(b,q,h,D,t){const r=super.inside(b,q,h,D,t);this.boom(b.x,b.y,b.z,b,1);return r}
 thud(b){this.boom(b.x-b.vx*.006,b.y,b.z-b.vz*.006,b,1);return true}
 raze(o){super.raze(o);if(!o.thin&&o.st){this.ah.delete(o);this.cv.raze(o);this.w.nvd=1;this.nv.touch(o.x,o.z,o.r+3);/* 屋里的人 */for(const u of this.units)if(u.cls!=='veh'&&u.cls!=='air')for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]&&this.ins[i]===o){this.ins[i]=null;this.rm[i]=-1;this.fl[i]=0;this.rp[i]=null;this.dw[i]=0;this.free(i);if(this.r()<.55)this.kill(i,-1,{side:1-u.side,x:o.x,z:o.z,kills:0},'c');else{this.on[i]=0;u.path??=[[u.x,u.z]]}}}}
 // 碉堡：野炮只能啃，重榴弹炮能砸开，震得里头的人够呛
 pillHit(p,b){const kg=b.kg||6;p.hp=(p.hp??100)-(kg>30?46:kg>14?17:kg>8?8:5);this.say({k:'boom',x:b.x,y:b.y,z:b.z,kg,R:b.R,pb:1});for(const u of this.units)if(u.n>0&&u.cls!=='veh'&&u.cls!=='air'){let c=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]&&this.ins[i]===p){c=1;if(p.hp<=0&&this.r()<.7||this.r()<kg*.004)this.kill(i,-1,this.credit(b.u,b.x,b.z),'c')}if(c)this.press1(u,24,b.u,1)}if(p.hp<=0&&!p.gone){p.gone=1;this.cv.gone(p);for(const u of this.units)for(let i=u.o;i<u.o+u.n0;i++)if(this.ins[i]===p){this.ins[i]=null;this.on[i]=0;this.free(i);u.path??=[[u.x,u.z]]}this.say({k:'msg',side:-1,s:`${p.n}被砸开了`});this.say({k:'pgone',p})}}
 // ---------- 胜负 ----------
 field(){const sc=this.sc,P=sc.point,N=i=>sc.sides[i].name,K=this.pt??={owner:P?P.def:-1,cap:0};const pw=(x,z,r)=>{const c=[0,0];for(const u of this.units)if(u.n>0&&u.state==='ok'&&u.cls!=='air'&&!(u.guns&&!u.k.mg)&&hyp(u.x-x,u.z-z)<r)c[u.side]+=u.cls==='veh'?5:u.n;return c};
  if(P){const q=pw(P.x,P.z,P.r),s=q[0]>q[1]*1.6&&q[0]>5?0:q[1]>q[0]*1.6&&q[1]>5?1:-1;if(s>=0&&s!==K.owner){K.cap++;if(K.cap>=20){K.owner=s;K.cap=0;this.say({k:'msg',side:s,s:`${N(s)}控制${P.name}`,good:s,big:1})}}else K.cap=max(0,K.cap-1);const a=1-P.def;if(K.owner===a){const w=pw(P.x,P.z,P.r+20);this.contest=w[P.def]>w[a]*.5;if(!this.contest)this.hold_=(this.hold_||0)+1}else{this.hold_=0;this.contest=false}}
  const st=[0,1].map(s=>{let a=0,b=0;for(const u of this.units)if(u.side===s&&u.cls!=='gen'&&u.cls!=='air'){const c=u.k.cost||300;b+=c;if(u.state==='ok')a+=c*(u.cls==='veh'?(u.n>0?.4+.6*max(0,u.hp)/u.V.hp:0):u.n/u.n0)}return b?a/b:0});this.str=st;this.hold=this.hold_||0;let win=-1,why='';const L=.30;
  if(st[0]<L&&st[1]<L){win=abs(st[0]-st[1])<.02?2:st[0]>st[1]?0:1;why=win===2?'两边都打光了，谁也没能留在阵地上':`${N(win)}付出惨重代价，守住了阵地`}else if(st[0]<L||st[1]<L){win=st[0]<L?1:0;why=`${N(1-win)}撑不住了，全线后撤`}else if(P&&this.hold>=60){win=1-P.def;why=`${N(win)}夺下并守住了${P.name}`}
  else if(this.t>=sc.time){if(P){win=P.def;why=`时间到，${N(win)}守住了${P.name}`}else{win=abs(st[0]-st[1])<.04?2:st[0]>st[1]?0:1;why=win===2?'打到天黑，谁也没推动谁':`时间到，${N(win)}剩下的兵力更多`}}
  if(win>=0){this.over={win,why};this.say({k:'over',win,why})}}
 // ---------- 界面要的 ----------
 rays(u,x,z,dir,h,n,R){const O=[];for(let i=0;i<n;i++){const q=dir-h+(i+.5)*2*h/n;let k=2;const X=x+sin(q)*R,Z=z+cos(q)*R;k=this.w.los(x,z,1.4,X,Z,1.1)?0:2;O.push(k)}return O}
 // 一个单位现在大多躲在什么后面
 where(u){const q={};let b=null,bn=0,n=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]){n++;if(this.on[i]&&this.cs[i]>=0){const k=this.cv.kd(this.cs[i]).n;q[k]=(q[k]||0)+1;if(q[k]>bn){bn=q[k];b=k}}}return b&&bn>=n*.34?b:u.mv?null:'空地'}
}
const U_=(s,j)=>s.units[s.un[j]],t_=(s,i)=>s.t-s.t0[i];
Object.assign(WSim.prototype,VEHSIM,AIRSIM,TOWW,HOUSE);
