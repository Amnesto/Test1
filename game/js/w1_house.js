// 房屋驻守和争夺：兵从门、窗、炮轰开的洞进出，分到各层各窗口，另有人看着门和楼梯口；
// 进攻的先贴着墙排到门边，砸门、往里扔手榴弹，再一个个冲进去，一间一间、一层一层清；两边都有人时谁也不算占住。
// 房间怎么分见 w1_rooms.js，画面见 w1_hview.js。这里是混进 WSim 的一组方法。
import {A,DT,World} from './sim.js';import {HG} from './w1_arms.js';
import {door,toW,toL,nW,way} from './w1_rooms.js';
const {PI,sin,cos,min,max,hypot:hyp,abs,floor,round,atan2}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},PY=World.prototype.y;
const V={walk:1.25,go:2.3,stair:1.5,climb:.75};
export const HOUSE={
 // ---------- 一栋房子这一仗的情形 ----------
 B_(h){if(h.B)return h.B;const P=h.pn,n=P.rm.length,B=h.B={h,P,ext:P.ext.map(e=>({...e,open:0,bar:0,q:0})),own:new Int8Array(n).fill(-1),n:[new Uint8Array(n),new Uint8Array(n)],cl:[new Float32Array(n).fill(-1e9),new Float32Array(n).fill(-1e9)],tot:[0,0],side:-1,since:0,wo:new Set,us:[],hot:-99,ev:0};this.ah.add(B);this.usable(B);return B},
 // 门外被别的房子、水、陡坎堵死的门不能用；一个都不剩就翻窗
 usable(B){const h=B.h,ok=e=>{const[x,z]=toW(h,e.ox,e.oz),[a,b]=toW(h,e.ox+e.nx*2.2,e.oz+e.nz*2.2);const q=this.w.boxes(x,z)?.find(q=>!q.thin&&!q.hs?.includes(h)&&this.w.inb(q,x,z,.3));return!q&&!this.solid(a,b)&&this.w.at(a,b)!==4};for(const e of B.ext)e.no=ok(e)?0:1;if(B.ext.every(e=>e.no))for(const w of B.P.win)if(w.f===0){const e=door(B.P,{s:w.s,u:w.u,w:.9,h:1.2,k:'w',y:w.y,open:1,q:0,bar:0});if(ok(e)){e.no=0;B.ext.push(e);if(B.ext.filter(e=>!e.no).length>2)break}}},
 base(h){return h.by??=PY.call(this.w,h.x,h.z)+.05},
 // 脚底的绝对高度；不在屋里返回 null
 hy(i){const h=this.ins[i];return h&&h.pn?this.base(h)+this.fl[i]:null},
 houseAt(x,z,m=.6){const L=this.w.boxes(x,z);if(L)for(const q of L)if(q.hs&&this.w.inb(q,x,z,m))for(const h of q.hs){if(!h.pn||h.gone)continue;const[a,b]=toL(h,x,z);if(abs(a)<h.w/2+m&&abs(b)<h.d/2+m)return h}return null},
 // 一个班大半人待在哪栋房子里
 homeOf(u){const C=new Map;let b=null,n=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]&&this.ins[i]?.pn){const h=this.ins[i],c=(C.get(h)||0)+1;C.set(h,c);if(c>n){n=c;b=h}}return b&&n>=u.n*.4?b:null},
 // 谁占着：每半秒数一遍
 houseStep(){const t=this.t;for(const B of this.ah){const{h,P}=B;if(h.gone){this.ah.delete(B);continue}B.n[0].fill(0);B.n[1].fill(0);B.tot[0]=B.tot[1]=0;B.us.length=0}
  for(const u of this.units){if(u.n<1||u.cls==='veh'||u.cls==='air')continue;for(let i=u.o;i<u.o+u.n0;i++){if(!this.alive[i])continue;const h=this.ins[i];if(!h||!h.pn||!h.B)continue;const B=h.B;B.tot[u.side]++;if(this.rm[i]>=0)B.n[u.side][this.rm[i]]++;if(B.us[B.us.length-1]!==u&&!B.us.includes(u))B.us.push(u)}}
  for(const B of this.ah){const{h,P,own,n}=B,[a,b]=B.tot;for(let r=0;r<own.length;r++){const p=n[0][r],q=n[1][r];if(p&&!q)own[r]=0;else if(q&&!p)own[r]=1}
   const both=a>0&&b>0;if(both){B.hot=t;for(const u of B.us){u.seen=0;u.hotT=t}}
   /* 屋里只剩一方的人，才算真的拿下 */const s=both?B.side:a?0:b?1:-1;if(!both&&s>=0){for(let r=0;r<own.length;r++)if(own[r]!==s&&B.fought)own[r]=s;if(s!==B.side){const was=B.side;B.side=s;B.since=t;h.own=s;if(B.fought){const u=B.us.find(u=>u.side===s);if(u)this.say({k:'msg',side:s,s:`${u.name} 夺下了${this.hname(h)}`,good:s,u:u.id});B.fought=0;B.loss=was}}else if(B.fought&&t-B.hot>1.5){B.fought=0;const u=B.us.find(u=>u.side===s);if(u&&t>12)this.say({k:'msg',side:s,s:`${u.name} 守住了${this.hname(h)}`,good:s,u:u.id})}}
   if(both&&!B.fought){B.fought=1;if(t-(B.mt||-99)>12){B.mt=t;const u=B.us.find(u=>u.side!==B.side)||B.us[0];this.say({k:'msg',side:u.side,s:`${u.name} 打进了${this.hname(h)}，正在逐屋争夺`,good:u.side,u:u.id})}}
   /* 进屋站稳了就把门顶上 */if(!both&&s>=0&&t-B.since>14&&t>14)for(const e of B.ext)if(e.k==='d'&&!e.bar&&!e.no){e.bar=1;e.open=0}
   if(!a&&!b&&B.side>=0&&t-B.since>3){B.side=-1;h.own=-1;for(const e of B.ext)e.bar=0}else if(a||b)B.since=both?t:B.since;
   for(const u of B.us){if(u.state!=='ok')continue;
    /* 着火了，待不住 */if(h.fire>.26&&!h.gone&&!(t<(u.evT||0))){u.evT=t+14;u.as=null;this.say({k:'msg',side:u.side,s:`${this.hname(h)}烧起来了，${u.name} 往外撤`,good:1-u.side,u:u.id});this.leave(u,h);continue}
    /* 敌人进了屋，屋里人手够就反过来清 */if(both&&!u.as&&u.cls==='inf'&&!u.guns&&u.mode==='auto'&&u.order.t!=='move'&&u.morale>38&&t>(u.csT||0)){u.csT=t+3;const me=B.us.filter(v=>v.side===u.side&&!v.guns).reduce((c,v)=>c+this.cntIn(v,h),0),he=B.tot[1-u.side];if(this.cntIn(u,h)>=2&&me>=he*1.25)this.storm(u,h,null,1)}}
   if(h.fire>.55)for(const u of B.us)for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]&&this.ins[i]===h&&this.r()<.014)this.kill(i,-1,{side:1-u.side,x:h.x,z:h.z,kills:0},'f')}},
 cntIn(u,h){let n=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]&&this.ins[i]===h)n++;return n},
 hname(h){const N={slab:'板楼',hut6:'营房',h1:'瓦房',h2:'小洋楼',tower8:'岗楼',tower6:'瞭望塔',chkp:'岗亭',flat:'公寓楼',shell:'烧空的公寓',plant:'厂房',frame:'厂房废墟',depot:'仓库大楼',reich:'国会大厦',abbey:'修道院',silo:'谷仓塔',church:'教堂',chapel:'小教堂',manor:'庄园',barn:'谷仓',hall:'长屋',station:'车站',castle:'城堡',windmill:'风车',granary:'粮仓',cntemple:'庙'};return N[h.k]||'那栋房子'},
 leave(u,h){const t=this.threat(u,u.x,u.z,null);let b=null,bs=-1e9;for(let q=0;q<16;q++){const a=q/16*2*PI,r=h.r+9,x=h.x+sin(a)*r,z=h.z+cos(a)*r;if(this.nv.cost(x,z,0)>9||this.solid(x,z))continue;const s=-(sin(a)*t[0]+cos(a)*t[1])*6-hyp(x-u.x,z-u.z)*.15-(this.houseAt(x,z,2)?9:0);if(s>bs){bs=s;b=[x,z]}}if(b){u.order={t:'move',x:b[0],z:b[1],run:true};this.go(u,b[0],b[1],null,true,0,null,{nohouse:1})}},
 // ---------- 进驻：谁站哪个窗口 ----------
 // 迎敌的那几面多站人，别的面也留人看着；人多了再派人守门、守楼梯。机枪手、狙击手先挑，所以好位子排前头
 berths(u,h,t,n,ok,o={}){const cv=this.cv,L=[],O=[],C=new Map,F=[0,0,0,0,0],md=u.hm||0,nf=h.pn.nf,want=o.gun?0:n>=9?2:n>=5?1:0;for(let i=h.c0;i<h.c1;i++)if(!cv.dead[i]&&ok(i))L.push(i);let posts=0;const sz=L.filter(i=>cv.sd[i]>=0).length;
  const sc=(i,kd)=>{const f=cv.up[i],s=cv.sd[i];if((s>=0?0:s===-1?1:2)!==kd)return-1e9;let v;if(o.gun&&O.length)v=-hyp(cv.x[i]-cv.x[O[0]],cv.z[i]-cv.z[O[0]])*.3-abs(f-cv.up[O[0]])*9;else if(s>=0){const d=max(0,cv.nx[i]*t[0]+cv.nz[i]*t[1]);v=o.gun?d*4+(f===1?.6:f*.2):(1+2.2*d)/(1+(C.get(s)||0))+(f===1?.35:f===0?.2:.1-.12*f)-F[f]*.05}else if(s===-1)v=(f===0?1:.4)-F[f]*.1;else v=(f===0?.3:.2)-F[f]*.05;
   if(md===1&&nf>1&&f===0)v-=5;else if(md===2&&f>0)v-=5;if(o.bad&&o.bad(i))v-=20;for(const q of O)if(cv.up[q]===f){const dx=cv.x[q]-cv.x[i],dz=cv.z[q]-cv.z[i],e=dx*dx+dz*dz;if(e<1.2)v-=3;else if(!o.gun&&e<4)v-=1.6;else if(!o.gun&&e<10)v-=.25}return v};
  for(let k=0;k<n;k++){const K=o.gun&&k?[2,1,0]:posts<want&&(k===4||k===8)?[1,0,2]:[0,1,2];let b=-1;for(const kd of K){let bs=-1e8;for(let q=0;q<L.length;q++)if(L[q]>=0){const v=sc(L[q],kd);if(v>bs){bs=v;b=q}}if(b>=0&&bs>-4)break}if(b<0)break;const i=L[b];L[b]=-1;O.push(i);F[cv.up[i]]++;if(cv.sd[i]===-1)posts++;else if(cv.sd[i]>=0)C.set(cv.sd[i],(C.get(cv.sd[i])||0)+1)}
  return O.map(i=>({i,x:cv.x[i],z:cv.z[i],nx:cv.nx[i],nz:cv.nz[i],s:1}))},
 // 这个位子有没有别的班的人占着
 okIn(u){const cv=this.cv;return i=>{const o=cv.ow[i];return!(o>=0&&this.alive[o]&&this.un[o]!==u.id)}},
 // ---------- 从哪个口子进出 ----------
 gate(h,x,z,side,o={}){const B=this.B_(h),[X,Z]=toL(h,x,z),t=o.t;let b=null,bs=1e9;for(const e of B.ext){if(e.no||o.not===e)continue;const n=o.out?1:1,dx=X-e.ox,dz=Z-e.oz,d=hyp(dx,dz);/* 在房子另一头：得绕过去 */const back=(dx*e.nx+dz*e.nz)<-1?h.r*.9:0;let s=d*n+back+(e.k==='w'?7:0)+(o.storm?(e.k==='h'?-6:0)+(e.bar?4:0):0);if(t){const w=nW(h,e.nx,e.nz);s+=max(0,w[0]*t[0]+w[1]*t[1])*(o.storm?6:9)}if(o.out&&B.n[1-side][e.r]>0)s+=60;if(s<bs){bs=s;b=e}}return b&&{e:b,s:bs}},
 // 还没进屋的人要去屋里的位子：先到门口。返回门外的站点
 bound(i,u){const c=this.cs[i];if(c<0)return null;const h=this.cv.rf[c];if(!h||!h.pn||h.gone||this.ins[i]===h)return null;const k=this.cv.name(c);if(k!=='win'&&k!=='post')return null;let e=u.en;if(!e||e.h!==h||e.e.no||this.t-e.t>25){const g=this.gate(h,u.x,u.z,u.side,{t:u.dgr?this.threat(u,h.x,h.z,null):null});if(!g)return null;e=u.en={h,e:g.e,t:this.t}}const w=toW(h,e.e.ox,e.e.oz);return{x:w[0],z:w[1],h,e:e.e}},
 // 到了门口：一个一个进
 doorStep(i,u,b){const{h,e}=b,B=h.B,t=this.t;this.v[i]=0;if(B.tot[1-u.side]>0&&!u.guns&&u.cls==='inf'){/* 屋里有敌人：不能再当没事往里走 */this.storm(u,h,null);return true}if(B.tot[1-u.side]>0){u.order={t:'hold'};this.post(u,u.x,u.z,u.face,false,{nohouse:1});return true}
  this.set(i,A.ready);if(!e.open){if(!e.kt)e.kt=t+(e.bar&&B.side!==u.side?1.6:.5);if(t<e.kt)return true;e.open=1;e.kt=0;this.say({k:'door',...this.at_(h,e)})}if(t<e.q)return true;e.q=t+(e.w>1.8?.28:.5);this.pass_(i,h,e,1);return true},
 at_(h,e,y=1){const w=toW(h,e.mx,e.mz);return{x:w[0],z:w[1],y:this.base(h)+y,o:h}},
 // 过门槛（inn=1 进，0 出）。翻窗的先踩上窗台
 pass_(i,h,e,inn){const P=h.pn,b=this.base(h),g=PY.call(this.w,...toW(h,e.ox,e.oz))-b,y=P.fl[e.f||0],m=e.k==='w'?e.y-.12:max(y,g*.4),L=[[e.ox,e.oz,g,0],[e.mx,e.mz,m,1],[e.ix,e.iz,y,0]].map(p=>[...toW(h,p[0],p[1]),p[2],-1,p[3]]);if(inn){this.B_(h);this.ins[i]=h;this.rm[i]=e.r;this.fl[i]=PY.call(this.w,this.x[i],this.z[i])-b;this.rp[i]=L.slice(1);this.hi[i]=0;this.dw[i]=1;this.hk[i]=e.k==='w'?1:0;this.mp[i]=null}else return L.reverse().slice(1)},
 // 屋里从现在站的地方到 (r,X,Z,y)：X Z 是世界坐标
 routeIn(i,h,r,X,Z,y,bad){const P=h.pn,a=this.rm[i];if(a<0)return null;const N=[],R=P.rm[a];if(abs(this.fl[i]-R.y)>.9){/* 正在楼梯上：先下（上）到这一层 */const s=P.st.find(s=>{const q=P.rm[s.r];return q.i===R.i&&q.j===R.j})||P.st[0];if(s){const up=this.fl[i]>R.y;N.push([...toW(h,s.x,up?s.z0:s.z1),R.y,a,0])}}
  if(a!==r){const W=way(P,a,r,bad);if(!W)return null;for(const e of W)e.p.forEach((p,k)=>N.push([...toW(h,p[0],p[1]),p[2]??P.rm[e.r].y,k===e.p.length-1?e.r:-1,0]))}
  N.push([X,Z,y,r,0]);return N},
 // 出去：挑个门；门那边有敌人就走窗户，二楼也跳。都不行返回 null（困在里头）
 wayOut(i,u,h){const B=this.B_(h),P=h.pn,s=u.side,a=this.rm[i],foe=r=>B.n[1-s][r]>0?1e9:0;let b=null,bs=1e9;const tx=u.path?.length?u.path[min(u.path.length-1,1)]:[this.gx[i],this.gz[i]],[X,Z]=toL(h,tx[0],tx[1]),lead=r=>{if(a===r)return 0;const w=way(P,a,r,foe);return w?w.len:1e9};if(foe(a)&&u.state!=='rout')return null;
  for(const e of B.ext){if(e.no||foe(e.r))continue;const d=lead(e.r);if(d>1e8)continue;const c=d+hyp(X-e.ox,Z-e.oz)*.7+((X-e.ox)*e.nx+(Z-e.oz)*e.nz<0?h.r*.6:0)+(e.k==='w'?6:0);if(c<bs){bs=c;b=e}}
  if(!b||u.state==='rout'||bs>45&&B.tot[1-s]>0)for(const w of P.win){if(w.f>1||w.w<.6&&!w.cut||foe(w.r))continue;const d=lead(w.r);if(d>1e8)continue;const c=d+(w.f?14:5)+hyp(w.x-0,w.z-0)*.02;if(c<bs){const e=door(P,{s:w.s,u:w.u,k:'w',y:w.y,w:.9,h:1.2,f:w.f});const[x,z]=toW(h,e.ox,e.oz);if(this.solid(x,z))continue;bs=c;b=e;b.jump=w.f}}
  return b},
 // ---------- 屋里的一个人 ----------
 // 返回 false：他已经在外头了
 indoor(i,u,h){const t=this.t,S=this.st,B=h.B||this.B_(h),as=u.as&&u.as.h===h?u.as:null,foes=B.tot[1-u.side]>0;this.wT[i]=-1;this.tm[i]-=DT;
  if(this.dw[i]&&this.rp[i]){/* 正在过门、翻窗 */this.along(i,u,h,this.hk[i]?V.climb:as||u.run||u.dgr?V.go:V.walk);if(!this.rp[i]){if(this.dw[i]===2){this.out(i,u,h);return false}this.dw[i]=0;this.hk[i]=0}return true}
  /* 眼前有敌人 */let j=-1;if(foes){j=this.hf[i];if(j<0||!this.alive[j]||(this.tick+i)%4===0)j=this.foeIn(i,u,h,B);if(this.hf[i]<0&&j>=0){/* 猛一照面：守着门口的反应快 */this.tm[i]=max(this.tm[i],.22+.35*this.r()+(this.on[i]?0:.2)+u.sup*.004)}this.hf[i]=j}else this.hf[i]=-1;
  if(j>=0&&(u.state!=='rout'||t<this.ab[i])&&this.fightIn(i,u,h,j,as))return true;
  if(as)return this.clearMan(i,u,h,as);
  const c=this.cs[i],mine=c>=0&&this.cv.rf[c]===h&&this.cv.rm[c]>=0&&u.state!=='rout';
  if(mine){if(this.on[i]){if(foes&&this.watch(i,u,h,B))return true;this.tm[i]+=DT;this.stay(i,u,0);return true}
   if(!this.rp[i]){const y=this.cv.yy[c]+h.pn.fl[this.cv.up[c]];this.rp[i]=this.routeIn(i,h,this.cv.rm[c],this.gx[i],this.gz[i],y);this.hi[i]=0;if(!this.rp[i]){this.free(i);return true}}
   if(t<this.ab[i]){this.idle_(i,u);return true}this.along(i,u,h,u.run||u.dgr?V.go:V.walk);if(!this.rp[i])this.arrive1(i);return true}
  /* 没分到位子、也没让出去：在屋里待着 */if(u.state!=='rout'&&!as&&u.order.t==='hold'&&!u.path){if(foes&&this.watch(i,u,h,B))return true;this.idle_(i,u);return true}
  /* 要出去 */if(!this.rp[i]){if(t<(this.ab[i]||0)){this.idle_(i,u);return true}const e=this.wayOut(i,u,h);if(!e){/* 困住了：就地死拼 */this.ab[i]=t+1.2;this.corner(i,u);return true}const P=h.pn;let L=this.routeIn(i,h,e.r,...toW(h,e.ix,e.iz),P.fl[e.f||0]);if(!L){this.ab[i]=t+1;return true}L=[...L,...this.pass_(i,h,e,0).map((p,k)=>[p[0],p[1],p[2],-1,1])];this.rp[i]=L;this.hi[i]=0;this.hk[i]=e.jump?2:0;if(e.k==='d')e.open=1}
  if(this.rp[i][this.hi[i]]?.[4])this.dw[i]=2;this.along(i,u,h,u.state==='rout'||u.run||u.dgr?V.go*1.15:V.walk);if(this.rp[i]&&this.rp[i][this.hi[i]]?.[4])this.dw[i]=2;if(!this.rp[i]){this.out(i,u,h);return false}return true},
 idle_(i,u){this.v[i]=0;this.stance(i,u.dgr?1:0);this.set(i,u.dgr?A.ready:A.idle)},
 corner(i,u){this.v[i]=0;this.stance(i,1);this.set(i,A.ready)},
 out(i,u,h){const jump=this.hk[i]===2;this.ins[i]=null;this.rm[i]=-1;this.fl[i]=0;this.rp[i]=null;this.dw[i]=0;this.hk[i]=0;this.hf[i]=-1;this.mp[i]=null;/* 从最近的路点接着走 */const P=u.path;if(P){let b=0,bd=1e9;for(let k=0;k<P.length;k++){const d=hyp(P[k][0]-this.x[i],P[k][1]-this.z[i]);if(d<bd){bd=d;b=k}}this.wi[i]=b}this.lo[i]*=.5;if(jump&&this.r()<.13)this.kill(i,-1,{side:1-u.side,x:h.x,z:h.z,kills:0},'x')},
 // 沿着 hp 走一步
 along(i,u,h,sp){const L=this.rp[i];let k=this.hi[i];const n=L[k];if(!n){this.rp[i]=null;return}const x=this.x[i],z=this.z[i],dx=n[0]-x,dz=n[1]-z,d=hyp(dx,dz),dy=n[2]-this.fl[i];const st=abs(dy)>.5&&d>.1;if(st)sp=min(sp,V.stair*(dy>0?1:1.15));sp*=this.pc[i]*(u.guns?.75:1);const s=sp*DT;
  if(d<=s+.03){this.x[i]=n[0];this.z[i]=n[1];this.fl[i]=n[2];if(n[3]>=0)this.rm[i]=n[3];if(++this.hi[i]>=L.length){this.rp[i]=null;this.v[i]=0}return}
  /* 前头有自己人堵着就等一下 */let q=1;const a0=this.around3(x+dx/d*.7,z+dz/d*.7,.42);for(const j of a0)if(j!==i&&abs(this.fl[j]-this.fl[i])<1.2&&this.ins[j]===h&&(this.v[j]>.1?j<i:this.stk[i]<.8)){q=0;break}if(!q){this.stk[i]+=DT;if(this.stk[i]<1.1){this.v[i]=0;this.stance(i,0);this.set(i,A.ready);return}}else this.stk[i]=0;
  this.x[i]=x+dx/d*s;this.z[i]=z+dz/d*s;this.fl[i]+=dy*min(1,s/d);if(!this.dw[i]&&this.rm[i]>=0){const R=h.pn.rm[this.rm[i]];if(abs(this.fl[i]-R.y)<.25&&abs(n[2]-R.y)<.25){const[a,b]=toL(h,this.x[i],this.z[i]);this.rm[i]=h.pn.at(R.f,a,b)}}this.v[i]=sp;this.stance(i,0);this.turn(i,atan2(dx,dz),9);this.set(i,sp>2.05?A.run:A.march)},
 // ---------- 屋里谁看得见谁 ----------
 seeIn(i,j){const h=this.ins[i],a=this.rm[i],b=this.rm[j],P=h?.pn;if(!P||a<0||b<0)return!P;if(a===b)return abs(this.fl[i]-this.fl[j])<2.2;const A_=P.rm[a],B_=P.rm[b];if(this.dw[i]&&this.dw[j])return true;
  if(A_.f!==B_.f){/* 隔着楼梯：一头在楼梯口附近，一头在楼梯上 */if(abs(A_.f-B_.f)>1||A_.i!==B_.i||A_.j!==B_.j)return false;const s=P.st.find(s=>{const q=P.rm[s.r];return q.i===A_.i&&q.j===A_.j});if(!s)return false;const lo=A_.f<B_.f?i:j,hi=lo===i?j:i,[X,Z]=toL(h,this.x[hi],this.z[hi]);return this.fl[lo]-min(A_.y,B_.y)>.9&&hyp(X-s.x,Z-s.z1)<3.6}
  if(P.hall||P.hull){return hyp(this.x[i]-this.x[j],this.z[i]-this.z[j])<30}
  const D=P.dr.find(d=>d.a===a&&d.b===b||d.a===b&&d.b===a);if(!D)return false;const p=toL(h,this.x[i],this.z[i]),q=toL(h,this.x[j],this.z[j]),k=D.ax,o=D.ax?D.z:D.x,s=p[k],e=q[k];if((s-o)*(e-o)>0)return true;const f=(o-s)/((e-s)||1e-6),c=p[1-k]+(q[1-k]-p[1-k])*f;return abs(c-(k?D.x:D.z))<.44},
 // 屋里的人只能从自己那扇窗（或门洞）往外看、往外打，外头的也只能从那儿看见他
 apt(i,X,Z){const h=this.ins[i];if(!h||!h.pn)return true;if(this.dw[i])return true;const c=this.on[i]?this.cs[i]:-1;if(c<0||this.cv.rf[c]!==h||this.cv.name(c)!=='win')return false;const dx=X-this.x[i],dz=Z-this.z[i];return(dx*this.cv.nx[c]+dz*this.cv.nz[c])>.19*hyp(dx,dz)},
 look(i,j,a,b){const p=this.ins[i],q=this.ins[j];if(p&&p.pn&&p===q)return this.seeIn(i,j);return this.apt(i,this.x[j],this.z[j])&&this.apt(j,this.x[i],this.z[i])&&this.w.los(this.x[i],this.z[i],a,this.x[j],this.z[j],b)},
 // 挑一个「看得到外面」的人；一班人都在里屋就随便一个
 anyO(u){const i=this.any(u);if(i<0||!this.ins[i]?.pn||this.on[i]&&this.cv.name(this.cs[i]??-1)==='win')return i;for(let q=0;q<5;q++){const j=u.o+(this.r()*u.n0|0);if(this.alive[j]&&(!this.ins[j]||this.dw[j]||this.on[j]&&this.cs[j]>=0&&this.cv.name(this.cs[j])==='win'))return j}return i},
 foeIn(i,u,h,B){let b=-1,bd=1e9;for(const e of B.us)if(e.side!==u.side)for(let j=e.o;j<e.o+e.n0;j++)if(this.alive[j]&&this.ins[j]===h){const d=hyp(this.x[j]-this.x[i],this.z[j]-this.z[i])+(this.rm[j]===this.rm[i]?0:3)+(e.state==='rout'?4:0);if(d<bd&&this.seeIn(i,j)){bd=d;b=j}}return b},
 // 面对面开火：冲锋枪端着边走边扫，步枪打一枪就挺着刺刀扑上去
 fightIn(i,u,h,j,as){const a=this.ar[i],t=this.t,dx=this.x[j]-this.x[i],dz=this.z[j]-this.z[i],d=hyp(dx,dz),same=this.rm[j]===this.rm[i],off=this.turn(i,atan2(dx,dz),9);u.tgt??=this.units[this.un[j]];u.shI=t;const gun=a.t!=='kn'&&a.t!=='atl';this.up[i]=1;
  const press=same&&d>1.5&&(as||!gun||this.mag[i]<=0&&d<4)&&(!gun||a.c>1.1&&this.tm[i]>.35||this.mag[i]<=0);
  if(press&&off<1){/* 扑上去拼刺刀 */const s=min(d-1.1,V.go*1.1*DT);this.x[i]+=dx/d*s;this.z[i]+=dz/d*s;this.inRm(i);this.v[i]=V.go;this.stance(i,0);this.set(i,A.run);this.rp[i]=null;return true}
  this.v[i]=0;if(gun&&this.mag[i]<=0){this.stance(i,1);if(this.st[i]!==A.reload){this.set(i,A.reload);this.tm[i]=a.ml*(.9+.25*this.r())}else if(this.tm[i]<=0){this.mag[i]=a.mag;this.set(i,A.ready);this.tm[i]=.2}return true}
  this.stance(i,!as&&(i%3)&&!(this.on[i]&&this.cv.name(this.cs[i])==='win')?1:0);if(this.st[i]!==A.fire||t-this.t0[i]>.4)this.set(i,A.aim);if(gun&&this.tm[i]<=0&&off<.25){this.tgm[i]=j;this.fire1(i,u,a,0)}else if(!gun&&!same)return false;if(this.rp[i]&&!as)this.rp[i]=null;return true},
 // 屋里挪步别穿墙
 inRm(i){const h=this.ins[i],R=h?.pn?.rm[this.rm[i]];if(!R||this.dw[i])return;const[a,b]=toL(h,this.x[i],this.z[i]),X=clamp(a,R.x0+.3,R.x1-.3),Z=clamp(b,R.z0+.3,R.z1-.3);if(X!==a||Z!==b){const w=toW(h,X,Z);this.x[i]=w[0];this.z[i]=w[1]}},
 // 敌人在屋里但还没照面：离得近的盯着门、往隔壁扔手榴弹
 watch(i,u,h,B){const P=h.pn,r=this.rm[i];if(r<0)return false;let e=null;for(const n of P.rm[r].nb)if(B.n[1-u.side][n.r]>0){e=n;break}if(!e){/* 隔两间：守门口的转过去听着，窗口的照样朝外打 */if(this.cv.name(this.cs[i])!=='post')return false;for(const n of P.rm[r].nb)for(const m of P.rm[n.r].nb)if(B.n[1-u.side][m.r]>0)e=n;if(!e)return false}
  const p=e.p[0],w=toW(h,p[0],p[1]);this.v[i]=0;this.up[i]=1;this.stance(i,1);this.set(i,A.aim);this.turn(i,atan2(w[0]-this.x[i],w[1]-this.z[i]),7);if(this.gr[i]>0&&B.n[1-u.side][e.r]>0&&this.tick%10===i%10&&this.r()<.05)this.tossIn(i,u,h,e.r);return true},
 // 往一间屋里扔手榴弹：只炸这一间
 tossIn(i,u,h,r){if(this.t<(u.hgI||0)||B_n(h,u.side,r))return false;const H=HG[u.nat2],P=h.pn,R=P.rm[r],B=h.B;let X=(R.x0+R.x1)/2,Z=(R.z0+R.z1)/2;/* 朝着人扔 */for(const e of B.us)if(e.side!==u.side)for(let j=e.o;j<e.o+e.n0;j++)if(this.alive[j]&&this.ins[j]===h&&this.rm[j]===r&&this.r()<.5){[X,Z]=toL(h,this.x[j],this.z[j])}X=clamp(X+(this.r()-.5)*2.2,R.x0+.4,R.x1-.4);Z=clamp(Z+(this.r()-.5)*2.2,R.z0+.4,R.z1-.4);const w=toW(h,X,Z),b=this.base(h),out=!this.ins[i],y0=(out?PY.call(this.w,this.x[i],this.z[i]):b+this.fl[i])+1.5,d=hyp(w[0]-this.x[i],w[1]-this.z[i]);
  this.gr[i]--;u.hgI=this.t+1.6+this.r();this.set(i,A.thr);this.t0[i]=this.t;this.v[i]=0;this.dir[i]=atan2(w[0]-this.x[i],w[1]-this.z[i]);this.stance(i,0);this.say({k:'thr',i,u:u.id});this.lob.push({k:'hg',s:H.s,t:-.62,T:clamp(d/10,.45,1.3),fu:.55+this.r()*.5,x0:this.x[i],y0,z0:this.z[i],x1:w[0],z1:w[1],y1:b+R.y+.08,h:.35,R:H.R,kp:H.k,u,kg:.65,i,x:this.x[i],y:y0,z:this.z[i],px:this.x[i],py:y0,pz:this.z[i],hr:[h,r]});return true},
 // ---------- 强攻一栋房子 ----------
 storm(u,h,tg,ins){if(u.guns||u.cls!=='inf'||!h.pn||h.gone)return false;const B=this.B_(h),L=this.alv(u),S=u.side,t=this.t;if(!L.length)return false;for(const i of L){this.free(i);this.on[i]=0;this.mel[i]=-1;this.rp[i]=this.dw[i]?this.rp[i]:null;this.mp[i]=null;this.wi[i]=0;this.ab[i]=t+this.r()*.4;this.stk[i]=0;this.wx[i]=1e9}
  const th=this.threat(u,h.x,h.z,null),g1=this.gate(h,u.x,u.z,S,{storm:1,t:th});if(!g1&&!ins)return false;const nt=L.length>=8?3:L.length>=4?2:1,g2=nt>1&&g1&&this.gate(h,u.x,u.z,S,{storm:1,t:th,not:g1.e}),two=g2&&g2.s<g1.s+26;
  /* 分组：左右顺序相近的一组 */const T=Array.from({length:nt},(_,k)=>({k,e:g1?(two&&k===nt-1?g2.e:g1.e):null,ph:0,t,m:[],go:null,gt:0}));L.forEach((i,q)=>{const k=min(nt-1,floor(q*nt/L.length));this.tk_[i]=k;T[k].m.push(i)});for(const q of T)if(q.m.filter(i=>this.ins[i]===h).length>=q.m.length/2)q.ph=3;
  u.as={h,B,T,t0:t,tg:tg?.id??null};u.order={t:'attack',target:tg?.id??-1,charge:true,h};u.charge=true;u.run=true;u.tgt=tg||u.tgt;u.en=null;u.trp=0;if(!T.every(q=>q.ph===3)){const e=g1.e,w=toW(h,e.ox+e.nx*2.6,e.oz+e.nz*2.6);u.path=this.nv.path(u.x,u.z,w[0],w[1],0);u.pi=0;const n=L.length,nx=u.path.length?u.path[0][0]-u.x:0,nz=u.path.length?u.path[0][1]-u.z:1,l=hyp(nx,nz)||1;L.map(i=>[((this.x[i]-u.x)*nz-(this.z[i]-u.z)*nx)/l,i]).sort((a,b)=>a[0]-b[0]).forEach(([,i],k)=>{this.lo[i]=((k+.5)/n-.5)*min(9,n*1.2)});if(two)for(const q of T)if(q.e===g2.e){const v=toW(h,q.e.ox+q.e.nx*2.6,q.e.oz+q.e.nz*2.6),p=this.nv.path(u.x,u.z,v[0],v[1],0);for(const i of q.m){this.mp[i]=p;this.mi[i]=0}}}
  if(!ins)this.say({k:'msg',side:S,own:1,s:`${u.name} 冲过去夺${this.hname(h)}`,good:S,u:u.id});return true},
 quit(u){if(!u.as)return;u.as=null;u.charge=false;for(const i of this.alv(u))if(!this.dw[i])this.rp[i]=null},
 // 贴墙排队的位置：门的两边轮着站
 stack(h,e,k){const s=k%2?1:-1,o=e.w/2+.6+.78*floor(k/2),p=h.pn.E(e.s,e.u+s*o,-.56);return toW(h,p[0],p[1])},
 // 还在外头的人：跑到门边贴墙蹲下，轮到了再进
 stackMan(i,u){const as=u.as,{h}=as,T=as.T[this.tk_[i]]||as.T[0],e=T.e;if(!e)return false;if(T.ph>=2){const w=toW(h,e.ox,e.oz);this.gx[i]=w[0];this.gz[i]=w[1];if(hyp(w[0]-this.x[i],w[1]-this.z[i])<.55){this.v[i]=0;this.set(i,A.ready);if(this.t>=e.q){e.q=this.t+(e.w>1.8?.26:.46);this.pass_(i,h,e,1)}return true}if(this.t<e.q-.2&&this.on[i]){this.v[i]=0;return true}this.on[i]=0;return false}
  const k=T.m.indexOf(i),w=this.stack(h,e,max(0,k));this.gx[i]=w[0];this.gz[i]=w[1];if(this.on[i]){this.v[i]=0;this.stance(i,1);if(T.bi===i&&this.t<T.bt){this.stance(i,0);this.set(i,A.melee)}else this.set(i,A.ready);this.turn(i,atan2(-e.nx,-e.nz)+h.a,5);return true}return false},
 // 班的进度
 stormStep(u){const as=u.as,{h,B}=as,t=this.t,S=u.side;if(h.gone||u.n<1){this.quit(u);if(u.n>0){u.order={t:'hold'};u.path=null;this.post(u,u.x,u.z,u.face)}return}if(this.tick%5!==u.id%5)return;
  const L=this.alv(u);let inn=0;for(const i of L)if(this.ins[i]===h)inn++;
  /* 外头顶不住：退回去找掩体 */if(!inn&&(u.pnd&&u.morale<40||u.morale<28)){this.quit(u);u.order={t:'hold'};u.path=null;this.post(u,u.x,u.z,u.face,false,{nohouse:1});return}
  if(inn&&B.tot[1-S]===0&&t-B.hot>1.1&&(inn>=L.length*.5||t-as.t0>25)){/* 拿下了：上窗口 */this.quit(u);u.order={t:'hold'};u.run=false;u.path=[[u.x,u.z]];const f=this.threat(u,h.x,h.z,null);this.post(u,h.x,h.z,atan2(f[0],f[1]));for(const i of L)this.ab[i]=t+.6+this.r()*1.6;return}
  if(!inn&&B.tot[1-S]===0&&t-as.t0>1){/* 敌人自己跑了：照常进驻 */this.quit(u);u.order={t:'move',x:h.x,z:h.z,run:true};this.go(u,h.x,h.z,null,true);return}
  for(const T of as.T){T.m=T.m.filter(i=>this.alive[i]);if(!T.m.length)continue;const e=T.e;
   if(T.ph===0){const n=T.m.filter(i=>this.on[i]).length;if(n&&!T.f)T.f=t;if(n>=max(1,T.m.length*.6)||T.f&&t-T.f>4.5){T.ph=1;T.st=0}else if(t-as.t0>70){this.quit(u);u.order={t:'hold'};this.post(u,u.x,u.z,u.face);return}}
   else if(T.ph===1){const q=T.m.filter(i=>this.on[i]&&!this.ins[i]&&this.st[i]!==A.thr);if(!q.length){if(T.m.every(i=>this.ins[i]))T.ph=3;continue}
    if(T.st===0){if(e.open){T.st=1;continue}T.bi=q[0];T.bt=t+(e.bar?2.3:.8)*(1+.4*this.r());T.st=.5;this.say({k:'kick',...this.at_(h,e)})}
    else if(T.st===.5){if(t<T.bt){if(this.r()<.35)this.say({k:'kick',...this.at_(h,e)});continue}e.open=1;e.bar=0;T.bi=-1;this.say({k:'door',brk:1,...this.at_(h,e)});T.st=1}
    else if(T.st===1){const g=q.find(i=>this.gr[i]>0);if(g!==undefined&&B.tot[1-S]>0&&!B.n[S][e.r]&&t>(e.gt||0)){e.gt=t+3;/* 站到门口再扔 */if(this.tossIn(g,u,h,e.r)){T.t=t+2.2;T.st=2;continue}}T.t=t;T.st=2}
    else if(t>=T.t){T.ph=2;T.t=t}}
   else if(T.ph===2){if(T.m.every(i=>this.ins[i]===h)||T.m.some(i=>this.ins[i]===h)&&t-T.t>4){T.ph=3;T.go=null}}
   if(T.ph===3||T.ph===2&&T.m.some(i=>this.ins[i]===h&&!this.dw[i]))this.team(u,as,T)}},
 // 一组人清哪一间：先近后远，先把这一层清完再上楼
 team(u,as,T){const{h,B}=as,P=h.pn,S=u.side,t=this.t,M=T.m.filter(i=>this.ins[i]===h&&!this.dw[i]&&this.rm[i]>=0);if(!M.length)return;const g=T.go;
  if(g){const r=g.r,foe=B.n[1-S][r],here=M.some(i=>this.rm[i]===r);if(here&&!foe){g.ct??=t;if(t-g.ct>.7){B.cl[S][r]=t;if(P.hall||P.hull)for(const q of P.rm)if(q.f===P.rm[r].f&&!B.n[1-S][q.id])B.cl[S][q.id]=t;T.go=null}}else{g.ct=undefined;if(g.st===0&&foe){/* 隔着门先扔一颗 */const near=M.filter(i=>P.rm[this.rm[i]].nb.some(n=>n.r===r));if(near.length&&!here){const q=near.find(i=>this.gr[i]>0&&this.st[i]!==A.thr);if(q!==undefined&&this.tossIn(q,u,h,r)){g.st=1;g.t=t+2.1}else{g.st=2}}}else if(g.st===1&&t>=g.t)g.st=2;else if(g.st===0&&!foe&&t-g.b>.3)g.st=2;if(g.st===2&&t-g.b>14){T.go=null}}if(T.go)return}
  let a=this.rm[M[0]];const c=new Map;for(const i of M)c.set(this.rm[i],(c.get(this.rm[i])||0)+1);for(const[k,v]of c)if(v>(c.get(a)||0))a=k;const F0=P.rm[a].f;let b=-1,bs=1e9;for(const r of P.rm){if(B.cl[S][r.id]>=as.t0&&!B.n[1-S][r.id])continue;const w=r.id===a?[]:way(P,a,r.id);if(!w)continue;let s=(w.len||0)+(r.f!==F0?14:0)-(B.n[1-S][r.id]?6:0);for(const q of as.T)if(q!==T&&q.go?.r===r.id)s+=B.n[1-S][r.id]>1?4:22;if(s<bs){bs=s;b=r.id}}
  if(b<0){/* 自己这份清完了，去帮别的组；再没有就把整栋重新过一遍 */const o=as.T.find(q=>q!==T&&q.go);if(o)T.go={r:o.go.r,st:2,b:t};else if(B.tot[1-S]>0)B.cl[S].fill(-1e9);return}T.go={r:b,st:B.n[1-S][b]?0:2,b:t};for(const i of M)this.rp[i]=null},
 // 清屋的一个人
 clearMan(i,u,h,as){const T=as.T[this.tk_[i]]||as.T[0],P=h.pn,g=T.go,t=this.t;if(!g){this.idle_(i,u);this.stance(i,0);this.set(i,A.ready);return true}
  const r=g.r,me=this.rm[i];if(me===r&&!this.rp[i]&&g.at?.[i]){this.v[i]=0;this.stance(i,(i%3)?0:1);this.set(i,A.aim);/* 各盯一个方向 */this.turn(i,this.rnd[i]*6.28,3);return true}
  if(!this.rp[i]){const R=P.rm[r];if(g.st<2){/* 门边等着 */const w=me===r?null:way(P,me,r);if(!w||!w.length){this.idle_(i,u);return true}const last=w[w.length-1],p=last.p[0],pr=w.length>1?w[w.length-2].r:me,Q=P.rm[pr],k=T.m.indexOf(i),x=clamp(p[0]+(k%2?.8:-.8)*(1+(k>>1)*.5)*(abs(last.p[1][0]-p[0])>.2?0:1),Q.x0+.4,Q.x1-.4),z=clamp(p[1]+(k%2?.8:-.8)*(1+(k>>1)*.5)*(abs(last.p[1][0]-p[0])>.2?1:0),Q.z0+.4,Q.z1-.4),W=toW(h,x,z);if(me===pr&&hyp(W[0]-this.x[i],W[1]-this.z[i])<.7||last.s&&me===pr){this.v[i]=0;this.stance(i,1);this.set(i,A.ready);const d=toW(h,p[0],p[1]);this.turn(i,atan2(d[0]-this.x[i],d[1]-this.z[i]),6);return true}this.rp[i]=this.routeIn(i,h,pr,W[0],W[1],Q.y)}
   else{const k=max(0,T.m.indexOf(i)),sp=this.spot(P,R,k),W=toW(h,sp[0],sp[1]);if(me!==r&&t<(T.sq||0)){this.idle_(i,u);return true}T.sq=t+.3;this.rp[i]=this.routeIn(i,h,r,W[0],W[1],R.y);(g.at??={})[i]=1}this.hi[i]=0;if(!this.rp[i]){this.idle_(i,u);return true}}
  this.along(i,u,h,V.go);return true},
 // 进屋散开：别扎在门口
 spot(P,R,k){const m=.65,a=(R.x1-R.x0)/2-m,b=(R.z1-R.z0)/2-m,cx=(R.x0+R.x1)/2,cz=(R.z0+R.z1)/2,Q=[[.8,-.8],[-.8,.8],[.8,.8],[-.8,-.8],[0,.7],[.7,0]][k%6];let x=cx+Q[0]*max(0,a),z=cz+Q[1]*max(0,b);for(const s of P.st){const q=P.rm[s.r];if(q.i===R.i&&q.j===R.j&&abs(x-s.x)<.9)x=clamp(s.x-s.sd*1.4,R.x0+.4,R.x1-.4)}return[x,z]},
 // ---------- 炮轰开的洞、塌掉的墙 ----------
 wear_(h,p){if(!h.pn||h.gone)return;const B=this.B_(h),P=h.pn,s=p.s,L=s%2?h.d:h.w,u=clamp(p.u,-L/2+.9,L/2-.9);if(!B.ext.some(e=>e.s===s&&abs(e.u-u)<1.3&&e.k==='h')&&B.ext.length<14){const e=door(P,{s,u,w:max(1.2,p.w*.8),h:2.2,k:'h',open:1,q:0,bar:0});B.ext.push(e);const n=B.ext.slice();this.usable({h,P,ext:[e]});if(n.length>B.ext.length)B.ext=n}
  /* 那扇窗连墙一起没了：人往里挪 */for(let c=h.c0;c<h.c1;c++)if(!this.cv.dead[c]&&this.cv.sd[c]===s&&this.cv.up[c]===0&&this.cv.name(c)==='win'){const[X,Z]=toL(h,this.cv.x[c],this.cv.z[c]);if(abs((s%2?Z:X)-p.u)<p.w*.55){this.cv.dead[c]=1;const i=this.cv.ow[c];if(i>=0&&this.alive[i]&&this.cs[i]===c){const w=this.units[this.un[i]];this.free(i);this.on[i]=0;const t=this.threat(w,h.x,h.z,null),q=this.berths(w,h,t,1,this.okIn(w))[0];if(q){this.take(i,q);this.rp[i]=null}}}}},
 // 爆炸：屋里炸的只伤这一间（隔壁门开着的受一点），大炮弹连楼上楼下一起震
 hblast(x,y,z,b){const g=b.hr;if(g)return{h:g[0],r:g[1]};const h=this.houseAt(x,z,-.05);if(!h)return null;const P=h.pn,Y=y-this.base(h);let f=0;while(f<P.nf-1&&Y>P.fl[f+1]-.15)f++;const[X,Z]=toL(h,x,z);return{h,r:P.at(f,X,Z)}},
 hhit(j,H,kg,x,z){const h=this.ins[j];if(!h||!h.pn)return H?.12:1;if(!H||H.h!==h)return this.dw[j]?1:.10;const P=h.pn,a=P.rm[H.r],b=P.rm[max(0,this.rm[j])];if(a===b)return 1.7;if(a.f===b.f){if(P.hall||P.hull)return.9;const n=a.nb.some(n=>n.r===b.id);return kg>3?(n?.8:.35):n?.28:.03}return abs(a.f-b.f)===1&&a.i===b.i&&a.j===b.j?kg>3?.5:.10:kg>10?.2:0},
 // 从外头往窗里扔：近、低的窗才扔得准；没扔进去就在墙根炸
 lobWin(i,j){const h=this.ins[j],P=h.pn,x=this.x[i],z=this.z[i],r=max(0,this.rm[j]),f=P.rm[r].f;const[X,Z]=toL(h,x,z);let b=null,bd=1e9;for(const w of P.win){if(w.r!==r)continue;const o=P.E(w.s,w.u,-.3);if((X-o[0])*w.nx+(Z-o[1])*w.nz<.4)continue;const d=hyp(X-o[0],Z-o[1]);if(d<bd){bd=d;b=w}}if(f===0)for(const e of h.B?.ext||[])if(e.open&&e.r===r){const d=hyp(X-e.ox,Z-e.oz);if((X-e.ox)*e.nx+(Z-e.oz)*e.nz>.2&&d<bd){bd=d;b=e}}if(!b)return null;const p=clamp(.95-.048*bd-.2*f,.06,.92),B=this.base(h);if(this.r()<p){const n=P.E(b.s,b.u,P.t+1+this.r()*1.6),w=toW(h,n[0],n[1]);return{x:w[0],z:w[1],y:B+P.fl[f]+.08,d:bd,hr:[h,r]}}const n=P.E(b.s,b.u+(this.r()-.5)*1.6,-(.5+this.r()*1.6)),w=toW(h,n[0],n[1]);return{x:w[0],z:w[1],y:this.w.y(w[0],w[1])+.06,d:bd}},
 // 火焰、贴身的东西够不够得着：隔着楼板、墙就不算
 close1(a,b){const p=this.ins[a],q=this.ins[b];if(!p?.pn&&!q?.pn)return true;return p===q&&this.seeIn(a,b)&&abs(this.fl[a]-this.fl[b])<1.8},
 // 架在楼上窗口的机枪从多高打出去
 gunE(u,X,Z){if(u.cls==='air')return u.gy_||20;const g=u.guns?.[0];return g&&g.y!=null&&g.x===X&&g.z===Z?max(1,g.y+.62-this.w.y(X,Z)):1.3},
 // 屋里的敌人被发现过没有
 foeSeen(h,side){for(const e of h.B?.us||[])if(e.side!==side&&e.n>0&&e.seen<20)return true;return false},
 // ---------- 界面要的 ----------
 // 一栋房子现在什么情形：每层两边各几个人
 hstat(h){const B=h.B,P=h.pn;if(!P)return null;const F=P.fl.map((_,f)=>({f,n:[0,0],own:[]}));if(B)for(const r of P.rm){F[r.f].n[0]+=B.n[0][r.id];F[r.f].n[1]+=B.n[1][r.id];F[r.f].own.push(B.n[0][r.id]&&B.n[1][r.id]?2:B.own[r.id])}return{h,B,P,F,side:B?.side??-1,both:B?B.tot[0]>0&&B.tot[1]>0:false}}
};
const B_n=(h,s,r)=>h.B?.n[s][r]>0;
