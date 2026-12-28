// 第一次世界大战：野炮、榴弹炮的马队。架好了炮，马退到后头隐蔽处；要挪远了才过来挂炮。混进 WSim
import {Team,towOf,curve,line,into,RIDE,HK} from './limber.js';
const {PI,sin,cos,min,max,abs,hypot:hyp,atan2}=Math,DT=.1,clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
const INF=1e8,HAND=[[-1.15,-1.1],[1.15,-1.1],[-1.15,-2.3],[1.15,-2.3],[-1.7,.2],[1.7,.2]];// 转炮口、抬炮尾的时候六个人站哪（以炮轴为原点）
// 折线削掉尖角，再每半米一个点
const smooth=(x,z,P)=>{let L=[[x,z],...P].filter((p,i,A)=>!i||hyp(p[0]-A[i-1][0],p[1]-A[i-1][1])>.3);for(let k=0;k<3;k++){const M=[L[0]];for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],d=hyp(b[0]-a[0],b[1]-a[1]),q=min(.25,7/d);if(i)M.push([a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]);if(i<L.length-2)M.push([b[0]-(b[0]-a[0])*q,b[1]-(b[1]-a[1])*q])}M.push(L[L.length-1]);L=M}const O=[];for(let i=1;i<L.length;i++)O.push(...line(L[i-1][0],L[i-1][1],L[i][0],L[i][1]));return O};
export const TOWW={
 teams0(u){const sp=towOf(u.kind,u.k);u.tw=0;if(!sp||!u.guns)return;u.sp_=sp;for(const g of u.guns)g.T=new Team(sp)},
 park0(u){if(this.nv)this.parkW(u)},
 bar_(x,z){return this.nv?this.nv.cost(x,z,4)>=INF:false},
 clear_(Q){if(Q.length>260)return false;for(let i=0;i<Q.length;i+=3)if(this.bar_(Q[i][0],Q[i][1]))return false;return true},
 // 马队藏哪：炮后头二三十米，能挡住对面视线的地方最好
 pkW(u,x,z,D){let b=null,bs=-1e9;const s=sin(D),c=cos(D),W=this.w,ex=x+s*170,ez=z+c*170;for(const d of[26,34,20,44])for(const o of[0,9,-9,18,-18]){const X=x-s*d+c*o,Z=z-c*d-s*o;if(abs(X)>585||abs(Z)>585||this.bar_(X,Z)||this.bar_(X-s*8,Z-c*8)||this.bar_(X-s*14,Z-c*14))continue;let q=-abs(d-28)*.12-abs(o)*.06;if(!W.los(X,Z,1.6,ex,ez,1.4))q+=5;for(const e of this.units)if(e!==u&&e.guns&&e.guns[0].T){const T=e.guns[0].T;if(hyp((T.PK?.[0]??T.x)-X,(T.PK?.[1]??T.z)-Z)<9)q-=6}if(q>bs){bs=q;b=[X,Z,D]}}return b||[x-s*24,z-c*24,D]},
 parkW(u){const g=u.guns?.[0],T=g?.T;if(!T)return;T.on=false;T.md='park';T.F=T.Q=null;u.tw=0;const p=T.PK=this.pkW(u,g.x,g.z,u.dir);T.set(p[0],p[1],p[2])},
 // 从马队现在的位置走到 (x,z)；给了 D 就要朝着 D 停下，走过头 l 米才停
 road(T,x,z,D,l=0){const P=this.nv.path(T.x,T.z,x,z,4);if(!P)return null;const L=smooth(T.x,T.z,P),n=L.length,pose=i=>{const a=L[max(0,i-1)],b=L[min(n-1,i+1)];return[L[i][0],L[i][1],atan2(b[0]-a[0],b[1]-a[1])]};
  const head=i=>{/* 先拐上路 */for(const k of[16,28,44,10]){if(k>=i-2)continue;const p=pose(k),c=curve(T.x,T.z,T.d,p[0],p[1],p[2]);if(this.clear_(c))return[...c,...L.slice(k+1,i)]}return null};
  if(D===undefined){return head(n)||L}
  const s=sin(D),c=cos(D);for(const q of[36,60,24,90,0]){const i=n-q;if(i<12&&q){if(q!==24)continue;const Q=[...curve(T.x,T.z,T.d,x,z,D),...line(x,z,x+s*l,z+c*l)];if(this.clear_(Q))return Q;continue}if(!q)break;const p=pose(i),H=head(i);if(!H)continue;const Q=[...curve(p[0],p[1],p[2],x,z,D),...line(x,z,x+s*l,z+c*l)];if(this.clear_(Q))return[...H,...Q]}
  /* 掉不了头：炮拖到跟前，剩下的人来推 */const Q=head(n)||L,e=pose(n-1);return[...Q,...line(e[0],e[1],e[0]+sin(e[2])*min(l,9),e[1]+cos(e[2])*min(l,9)).filter(p=>!this.bar_(p[0],p[1]))]},
 // 接到出发的命令：远就套马，近就推
 hitch(u){const g=u.guns[0],T=g.T;if(!T||g.lost)return;if(T.on){u.tw=2;T.Q=null;T.F=null;return}const a=u.k.lob?.85:1.05,far=clamp(34/(1/a-1/(u.run?u.sp_.r:u.sp_.v)),48,95);let l=0,x=g.x,z=g.z;for(const p of[...(u.path||[]),[g.gx,g.gz]]){l+=hyp(p[0]-x,p[1]-z);x=p[0];z=p[1]}
  if(u.tw===1&&l>far*.6)return;if(!T.ok||l<far||u.sup>60||this.near[u.id].some(q=>q.d<75&&q.e.state==='ok'&&q.e.cls!=='air')){if(u.tw)this.unhitch(u);return}
  u.tw=1;u.twT=this.t;T.md='come';T.F=T.Q=null;const q=u.path?.find(p=>hyp(p[0]-g.x,p[1]-g.z)>14)||[g.gx,g.gz];T.HD=atan2(q[0]-g.x,q[1]-g.z)},
 unhitch(u){const g=u.guns[0],T=g.T;if(T.on)this.unhk_(g);T.md='park';T.Q=T.F=T.PK=null;u.tw=0;if(!g.lost&&u.n>0&&u.state==='ok'){u.path=[[g.gx??g.x,g.gz??g.z]];for(const i of this.alv(u)){this.wi[i]=0;this.on[i]=0;this.mp[i]=null}}},
 teamW(u){const g=u.guns[0],T=g.T,sp=u.sp_,dt=DT;T.snap();if(T.on){let a=0,b=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]){a++;if(this.sd[i])b++}T.sit=a?b/a:1}
  const gd=this.w.at(T.x,T.z),mud=gd===3||gd===5?.62:gd===1?.7:gd===13?.8:1,vm=(u.run?sp.r:sp.v)*mud;
  if(u.n<1||u.state!=='ok'||g.lost){/* 人没了、退了：马队往自己后方跑 */if(T.on)this.unhk_(g);u.tw=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.sd[i]){this.sd[i]=0;this.say({k:'seat',i,on:0})}if(T.md!=='flee'){T.md='flee';T.Q=this.road(T,clamp(T.x,-560,560),this.sc.sides[u.side].home>0?586:-586)}if(abs(T.z)>583)T.speed(0,dt);else T.follow(sp.r*mud,dt);T.rows();return}
  if(T.md==='flee'){T.md='park';T.PK=null;T.Q=null}
  if(u.tw===1){if(!u.path||!T.ok||T.md==='no'||this.t-u.twT>55||this.near[u.id].some(q=>q.d<38&&q.l&&q.e.state==='ok'&&q.e.cls!=='air'))this.unhitch(u);else if(!T.on)this.come_(g,T,T.HD,sp.v*mud,dt);else if(T.sit>=.99||this.t-g.hk>16){u.tw=2;T.Q=null;T.F=null}else T.speed(0,dt);
   /* 等马的工夫把炮口转过来，架尾对着马 */if(u.tw===1&&!T.on){const h=this.hand(g);if(h){const d=hyp(h[0]-g.x,h[1]-g.z),k=min(d,.9*dt);if(d>.01){g.x+=(h[0]-g.x)/d*k;g.z+=(h[1]-g.z)/d*k}const r=clamp(wrap(h[2]-g.dir),-.55*dt,.55*dt);g.dir=wrap(g.dir+r);g.roll=abs(r)>.01||d>.05}}}
  else if(u.tw===2){if(!T.ok||!u.path){/* 马倒得差不多了，或者命令停下 */if(T.v>.1){T.speed(0,dt);const s=T.v*dt;T.go(T.x+sin(T.d)*s,T.z+cos(T.d)*s,T.d)}else this.unhitch(u)}
   else{if(!T.F||hyp(T.F[0]-g.gx,T.F[1]-g.gz)>.5){const D=atan2(g.nx,g.nz)+PI;T.F=[g.gx,g.gz];T.Q=this.road(T,g.gx,g.gz,D,T.len)}if(T.follow(vm,dt)&&T.v<.1)this.unhitch(u)}}
  else{/* 待命：去藏身的地方 */if(!T.PK||hyp(T.PK[0]-g.x,T.PK[1]-g.z)>75){T.PK=this.pkW(u,g.gx??g.x,g.gz??g.z,atan2(g.nx,g.nz));T.Q=hyp(T.PK[0]-T.x,T.PK[1]-T.z)>3?this.road(T,...T.PK,0):null}if(T.Q)T.follow(sp.v*mud,dt);else if(T.v>0){T.speed(0,dt);const s=T.v*dt;T.go(T.x+sin(T.d)*s,T.z+cos(T.d)*s,T.d)}}
  T.rows();if(T.on)T.drag(g,dt)},
 // 炮手：帮着挂炮，然后上车上马。返回真：这一拍归这里管
 towMan(i,u){if(!u.tw&&!this.sd[i])return false;const g=u.guns[0],T=g.T,c=(i-u.o)%6,{x,z}=this;this.on[i]=0;this.mp[i]=null;this.stance(i,0);if(this.seat(u,i))return true;if(!u.tw)return false;let p,X,Z,D;if(T.on){const l=T.L;p=RIDE(T,c);X=l.x+cos(l.d)*p[0]+sin(l.d)*p[1];Z=l.z-sin(l.d)*p[0]+cos(l.d)*p[1];D=l.d}else{p=HAND[c];X=g.x+cos(g.dir)*p[0]+sin(g.dir)*p[1];Z=g.z-sin(g.dir)*p[0]+cos(g.dir)*p[1];D=g.dir+(c<4?0:PI)}
  const dx=X-x[i],dz=Z-z[i],d=hyp(dx,dz);if(this.shift(i)||d<.12){this.v[i]=0;this.set(i,1);this.turn(i,D,5);return true}
  const sp=min(d>6||T.on&&T.v>1.6?3.6:d>1.5?2:1.2,d/DT);let hx=dx/d,hz=dz/d;if(d>2){const n=this.steer(i,x[i],z[i],hx,hz,null,sp);hx=n[0];hz=n[1]}const nx=x[i]+hx*sp*DT,nz=z[i]+hz*sp*DT;if(!this.solid(nx,nz)){x[i]=nx;z[i]=nz}this.v[i]=sp;this.turn(i,d<.8?D:atan2(hx,hz),7);this.set(i,1);return true},
 // 炮弹落在马队边上
 horseHit(x,z,R,kp){for(const u of this.units){const T=u.sp_&&u.guns[0].T;if(!T||!T.n)continue;T.R.forEach((r,k)=>{const d=hyp(r.x-x,r.z-z);if(d<R*1.1&&this.r()<min(.85,kp*1.1)*(1-d/(R*1.15))){const e=T.lose(()=>this.r(),k);if(e)this.say({k:'hdie',u:u.id,g:0,...e})}})}}
};
