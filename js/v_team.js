// 画炮车的马队：挽马、驭手、赶车的、前车、挂在后头的炮、坐车的炮手，还有套绳。规则在 limber.js，这里只读
import * as T from 'three';
import {mat,U} from './gfx.js';
import {towOf,HK} from './limber.js';
const {sin,cos,min,max,abs,hypot,PI,atan2}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},fr=x=>x-Math.floor(x),sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},h1=n=>fr(sin(n*127.1+3.7)*43758.5453);
// 每种马队用到的模型
export const limOf=(gun,sp)=>sp.lm||'lm_'+gun.replace(/_gun$/,'')+(sp.f===1?'1':'');
export const nagOf=(sp,i)=>sp.s==='m'?'dm_m':sp.s==='o'?(i%3===1?'dh_d':'dh_c'):sp.f===2&&i%2===0?'dh_n':(i>>1)%2?'dh_p':'dh_o';
const NAG={n:['dh_n','dh_o','dh_p'],o:['dh_c','dh_d'],m:['dm_m']};
export const teamKit=(id,k)=>{const sp=towOf(id,k);return sp?[...NAG[sp.s],limOf(k.gun,sp)]:[]};
export const nag=k=>/^d[hm]_/.test(k);
const DW=.56;// 辕杆两边的马离中线多远
// 套绳：两头的位置、垂多少，全场一次画完
class Ropes{constructor(S,cap=2600){this.cap=cap;const n=5,P=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<3;j++){const a=j/3*2*PI;P.push(cos(a),sin(a),i/n)}for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*3+j,b=i*3+(j+1)%3;I.push(a,b,a+3,b,b+3,a+3)}
  const g=this.g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setIndex(I);this.a=new Float32Array(cap*4);this.b=new Float32Array(cap*4);for(const k of['a','b'])g.setAttribute(k==='a'?'rA':'rB',new T.InstancedBufferAttribute(this[k],4).setUsage(T.DynamicDrawUsage));g.instanceCount=0;g.boundingSphere=new T.Sphere(new T.Vector3,1e9);
  const v=`in vec4 rA;in vec4 rB;out vec3 vP;out vec3 vN;flat out float vK;void main(){vec3 d=rB.xyz-rA.xyz;float t=position.z,L=max(length(d),.01);vec3 f=d/L,s=normalize(cross(f,vec3(0.,1.,.001))),u=cross(s,f);vec3 c=rA.xyz+d*t;c.y-=abs(rA.w)*4.*t*(1.-t);float w=max(rB.w,length(uCam-c)*.00055);vP=c+(s*position.x+u*position.y)*w;vN=s*position.x+u*position.y;vK=rA.w<0.?1.:0.;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
  this.m=new T.Mesh(g,mat({side:T.DoubleSide,v,f:`in vec3 vP;in vec3 vN;flat in float vK;void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 c=mix(vec3(.030,.022,.016),vec3(.17,.125,.072),vK);oC=vec4(fog(shade(c,N,normalize(uCam-vP),.7,0.,shadow(vP,.5)*cloudSh(vP.xz),1.,vP),vP),1.);}`}));this.m.frustumCulled=false;this.m.renderOrder=3;const q=new T.Mesh(g,mat({side:T.DoubleSide,v,f:`in vec3 vP;void main(){oC=vec4(1.);}`}));q.frustumCulled=false;S.scene[0].add(q);this.q=q;this.n=0}
 // 负的下垂量：草绳（浅色），正的是皮套
 put(a,b,sag,r=.011){if(this.n>=this.cap)return;const o=this.n++*4,A=this.a,B=this.b;A[o]=a[0];A[o+1]=a[1];A[o+2]=a[2];A[o+3]=sag;B[o]=b[0];B[o+1]=b[1];B[o+2]=b[2];B[o+3]=r}
 end(){const g=this.g;g.instanceCount=this.n;for(const k of['rA','rB']){const a=g.attributes[k];a.clearUpdateRanges();a.addUpdateRange(0,this.n*4);a.needsUpdate=true}this.n=0}
 free(){this.m.removeFromParent();this.q.removeFromParent();this.g.dispose();this.m.material.dispose();this.q.material.dispose()}}
export class TeamView{
 constructor(v){this.v=v;this.st=new WeakMap;this.dead=[];this.sat=new Map;this.ro=null}
 clear(){this.dead.length=0;this.sat.clear();this.st=new WeakMap}
 // 马的步子：和骑兵同一套换步快慢
 gait(o,v,dt,seed){const C=this.C.drv,c=o.n,n=v<.15?(o.i2?'idle2':'idle'):v>4.5+(c==='canter'?-.25:.2)?'canter':v>2.35+(c==='trot'||c==='canter'?-.2:.15)?'trot':'walk';return this.step(o,C,n,v,dt,seed)}
 step(o,C,n,v,dt,seed){const K=C[n];if(n!==o.n){if(o.n){const was=C[o.n];o.p=o.r;o.b=0;if(!(was?.v>0&&K.v>0))o.ph=K.v>0?h1(seed)*.25:h1(seed+9)}else{o.ph=h1(seed+5);o.b=1}o.n=n}o.b=min(1,(o.b??1)+max(0,dt)/.32);o.ph=fr(o.ph+max(0,dt)*(K.v>0?clamp(v/K.v,.45,1.6):.85+.3*h1(seed))/K.T);const f=o.ph*K.n;o.f=f|0;o.r=K.s+(f|0);o.r1=K.s+((f|0)+1)%K.n;o.m=f-(f|0);if(K.n&&n[0]==='i'&&K.v===0&&n!=='gidle'&&(o.tq=(o.tq??6+h1(seed)*20)-dt)<0){o.tq=9+h1(seed+o.ph)*22;o.i2=!o.i2}return o}
 // 走一步的取样写进 act，再由 emit 发出去
 use(o){const a=this.v.act;a.f0=o.r;a.f1=o.r1;a.mx=o.m;a.pr=o.p??o.r;a.pw=o.b<1?1-sm(o.b):0}
 hdie(e){const s=this.v.sim,u=s.units[e.u],T=u.guns?.[e.g]?.T;if(!T)return;const o=this.st.get(T)?.h[e.i];if(this.dead.length>=80)this.dead.shift();this.dead.push({k:nagOf(T.sp,e.i),x:e.x,z:e.z,d:e.d,t:s.t,sc:.97+.06*h1(e.u*7+e.g*31+e.i),lk:h1(e.i*3+e.u+e.g*5)*.98,drv:T.sp.s==='n'&&T.f===2&&e.i%2===0?(u.k.model||u.kind)+'@drv':0,p:o?.r})}
 seat(e){const s=this.v.sim,u=s.units[s.un[e.i]],g=u.guns[(e.i-u.o)/6|0],T=g?.T,q=this.sat.get(e.i);if(!T)return;const l=T.L,dx=s.x[e.i]-l.x,dz=s.z[e.i]-l.z,c=cos(l.d),n=sin(l.d);this.sat.set(e.i,{on:e.on,t:s.t,a:e.on?[c*dx-n*dz,n*dx+c*dz]:null,h:q?.h||0,kd:q?.kd})}
 begin(dt){this.C=this.v.tp.clips;this.ro??=(()=>{const r=new Ropes(this.v.S);this.v.sc.add(r.m);return r})();this.dt=dt}
 end(emit){this.ro.end();const s=this.v.sim,K=this.C.drv?.die;if(!K)return;const a=this.v.act,W=this.v.W;for(const h of this.dead){const t=max(0,s.t-h.t),f=min(1,t/K.T)*(K.n-1);a.f0=K.s+(f|0);a.f1=K.s+min(K.n-1,(f|0)+1);a.mx=f-(f|0);a.pr=h.p??a.f0;a.pw=t<.15&&h.p!==undefined?1-t/.15:0;if(!this.v.tp.types[h.k])continue;const y=W.y(h.x,h.z);emit(h.k,h.x,y,h.z,h.d,1.55,h.lk,h.sc,true,true,3);if(h.drv&&this.v.tp.types[h.drv])emit(h.drv,h.x,y,h.z,h.d,1.55,h.lk,h.sc,true,true,3)}}
 // 一个炮队里的一门炮
 draw(u,g,gi,al,emit,L,fx,fz,r0,r1){const T=g.T;if(!T||abs(T.x)>668||abs(T.z)>668)return;const v=this.v,W=v.W,cp=v.cam.position,dt=this.dt,sp=T.sp,s=v.sim,tp=v.tp;/* 换地图时旧场景还在画，马和前车的模型不一定下好了 */if(!tp.types[limOf(u.k.gun,sp)]||!T.al||T.R.some((r,i)=>!tp.types[nagOf(sp,i*T.f)]))return;let S=this.st.get(T);if(!S){S={h:T.al&&Array.from(T.al,()=>({})),c:[],w:0,s:u.id*13.7+gi*3.1};this.st.set(T,S)}
  const I=(o)=>[o.px+(o.x-o.px)*al,o.pz+(o.z-o.pz)*al,o.pd+wrap(o.d-o.pd)*al],l=I(T.L),far=hypot(l[0]-cp.x,W.y(l[0],l[1])-cp.y,l[1]-cp.z),near=far<150*(40/v.cam.fov),X=u.k.model||u.kind,D=X+'@drv',R=T.R.map(I),at=(q,x,y,z,yy,sl)=>[q[0]+cos(q[2])*x+sin(q[2])*z,yy+y+z*sl,q[1]-sin(q[2])*x+cos(q[2])*z],F=[],fwd=sp.s==='n'?3:2;
  // 地面坡度：和 emit 里的算法一致
  const sl2=(x,z,d,h)=>{const a=sin(d)*h,b=cos(d)*h,y0=W.y(x-a,z-b),y1=W.y(x+a,z+b);return[(y0+y1)*.5,(y1-y0)/(2*h)]};
  // 马和驭手
  for(let i=0;i<T.al.length;i++){const k=i/T.f|0,r=R[k],o=S.h[i];if(!T.al[i]){F.push(null);continue}const q=S.s+i*1.37,lx=T.f===2?(i%2?-DW:DW):0;this.gait(o,T.v,dt,q);const d=r[2]+(h1(q)-.5)*.05,ox=lx+(h1(q+2)-.5)*.05,oz=(h1(q+4)-.5)*.10,x=r[0]+cos(r[2])*ox+sin(r[2])*oz,z=r[1]-sin(r[2])*ox+cos(r[2])*oz,sc=.97+.06*h1(u.id*7+gi*31+i),lk=h1(i*3+u.id+gi*5)*.98;this.use(o);const K=nagOf(sp,i);emit(K,x,W.y(x,z),z,d,1.55,lk,sc,true,true,2.5);if(sp.s==='n'&&(T.f===1||i%2===0)&&tp.types[D]){this.use(o);emit(D,x,W.y(x,z),z,d,1.55,(u.k.look||0)+h1(q+8)*.98,sc,true,true,2.5)}
   if(near){const Y=sl2(x,z,d,1);o.X=[x,z,d];o.Y=Y[0];o.s=Y[1];o.sc=sc}F.push(o)}
  // 赶车的走在左边：单列两匹马一个人，双列一对一个人
  if(sp.s!=='n'){const st=T.f===1?2:1,C=this.C[v.act.sets[u.id]],n=T.v<.15?'gidle':'gwalk';for(let k=0,j=0;k<T.rn;k+=st,j++){const r=R[k];if(!T.al[k*T.f])continue;const o=S.c[j]??={},q=S.s+j*2.3+50;this.step(o,C,n,T.v,dt,q);const ox=(T.f===2?DW:0)+.80+.1*h1(q),oz=.55,x=r[0]+cos(r[2])*ox+sin(r[2])*oz,z=r[1]-sin(r[2])*ox+cos(r[2])*oz;this.use(o);emit(X,x,W.y(x,z),z,r[2]-(T.v<.15?.5*(h1(q+1)-.3):0),1,(u.k.look||0)+h1(q+8)*.98,.96+.08*h1(q+3),false,true,1.6)}}
  // 前车
  const lm=limOf(u.k.gun,sp),big=tp.types[lm]?.set==='gun',KL=this.C[big?'gun':'lim'],w=R[T.rn-1],yl=W.y(l[0],l[1]),yw=W.y(w[0],w[1]),sl=(yw-yl)/max(1,hypot(w[0]-l[0],w[1]-l[1]));S.w=fr(S.w+dt*T.v/(KL.roll.v*KL.roll.T));const f=S.w*KL.roll.n,vis=v.frustS(l[0],yl+1,l[1],3.5),lod=vis?(far<L[0]*2.2?0:far<L[1]*2?1:far<L[2]*2?2:3):-1,fd=hypot(l[0]-fx,l[1]-fz);tp.put(lm,lod,l[0],yl,l[1],l[2],KL.roll.s+(f|0),KL.roll.s+((f|0)+1)%KL.roll.n,f-(f|0),.5,0,0,1,fd<r0*1.1?1:-1,fd<r1?2:-1,sl);S.L=[l,yl,sl,big?1.42:0];S.G=null;
  // 尘土
  if(dt>0&&T.v>1.4&&far<300){for(let k=0;k<T.rn;k++)if(Math.random()<dt*T.v*.5*(.15+(v.dry||.15)))v.fx.dust(R[k][0],R[k][1],U.uTime.value,1.3);if(Math.random()<dt*T.v*.5*(.15+(v.dry||.15)))v.fx.dust(l[0]-sin(l[2])*1.6,l[1]-cos(l[2])*1.6,U.uTime.value,1.6)}
  if(!near)return;
  // 套绳
  const strw=sp.s==='n'?1:-1,P=(o,x,y,z)=>{const q=o.sc,a=o.X;return[a[0]+(cos(a[2])*x+sin(a[2])*z)*q,o.Y+(y+z*o.s)*q,a[1]+(-sin(a[2])*x+cos(a[2])*z)*q]},bar=(x,y,z)=>at(l,x,y,z,yl,sl),mv=T.v>.1?.03:.09,yb=(big?.74:.56);
  for(let k=0;k<T.rn;k++)for(let j=0;j<T.f;j++){const o=F[k*T.f+j];if(!o)continue;let q=null;for(let m=k+1;m<T.rn&&!q;m++)q=F[m*T.f+j]&&{o:F[m*T.f+j],m};const c=T.f===2?(j?-DW:DW):0;
   for(const e of[1,-1]){const a=P(o,e*.345,1.125,-.60);if(q){const n=q.m-k;this.ro.put(a,P(q.o,e*.375,1.16,.36),strw*mv*n,sp.s==='n'?.012:.016)}else if(T.f===2){const n=T.rn-1-k;this.ro.put(a,bar(c*.72+e*.27,yb+.10,1.20),strw*mv*(1+n),sp.s==='n'?.012:.016)}else if(k<T.rn-1)this.ro.put(a,bar(e*.35,1.12,2.62),strw*mv*(T.rn-1-k),.016)}
   // 驭手右手牵着外侧那匹的嚼子
   if(sp.s==='n'&&T.f===2&&j===0){const y=F[k*2+1],B=this.C_pt;if(y&&B){const p=B[o.n]?.[o.f],z=B[y.n]?.[y.f];if(p&&z)this.ro.put(P(o,p[3],p[4],p[5]),P(y,z[0]+.07,z[1],z[2]),.10,.007)}}
   // 领头那匹的缰绳：单列的由赶车人牵着
   }}
 // 挂在后头的炮：炮尾抬到挂钩上，轮子跟着转。返回真：已经画了
 gun(u,g,al,now,L,fx,fz,r0,r1){const T=g.T;if(!T)return false;const e=now-(g.hk??-9);if(!T.on&&!(e<.8))return false;const v=this.v,tp=v.tp,k=u.k.gun+'@tow',K=this.C.tow;if(!tp.types[k])return false;const X=g.px+(g.x-g.px)*al,Z=g.pz+(g.z-g.pz)*al,W=v.W,Y=W.y(X,Z),cp=v.cam.position,dist=hypot(X-cp.x,Y-cp.y,Z-cp.z),d=g.pdir+wrap(g.dir-g.pdir)*al;let r,r1_,m,sl=0;
  const q=T.on?e/.8:1-e/.8;if(q<1){const f=clamp(q,0,1)*(K.lift.n-1);r=K.lift.s+(f|0);r1_=K.lift.s+min(K.lift.n-1,(f|0)+1);m=f-(f|0)}else{g.ph=(g.ph||0)-this.dt*(g.rv||0)/(K.roll.v*K.roll.T);const f=fr(g.ph)*K.roll.n;r=K.roll.s+(f|0)%K.roll.n;r1_=K.roll.s+((f|0)+1)%K.roll.n;m=f-(f|0)}
  if(T.on){const l=T.L,x=l.px+(l.x-l.px)*al,z=l.pz+(l.z-l.pz)*al,S=this.st.get(T);const yh=W.y(x,z)-HK*(S?.L?.[2]||0);sl=-(yh-Y)/2.38*sm(q)}
  const vis=v.frustS(X,Y+1,Z,3),l=vis?(dist<L[0]*2.2?0:dist<L[1]*2?1:dist<L[2]*2?2:3):-1,fd=hypot(X-fx,Z-fz);tp.put(k,l,X,Y,Z,d,r,r1_,m,.5,r,0,1,fd<r0*1.1?1:-1,fd<r1?2:-1,sl);if(this.dt>0&&T.on&&g.rv>1.4&&dist<300*v.fd&&Math.random()<this.dt*g.rv*.5*(.15+(v.dry||.15)))v.fx.dust(X,Z,U.uTime.value,1.6);return true}
 // 坐车、骑外侧马的炮手，以及刚上刚下的。返回真：已经画了
 man(u,i,X0,Z0,dd,al,now,emit,look,rn){const s=this.v.sim,q=this.sat.get(i),k=s.sd[i];if(!k&&!(q&&!q.on&&now-q.t<.7))return false;const g=u.guns[(i-u.o)/6|0],T=g.T,c=(i-u.o)%6,D=(u.k.model||u.kind)+'@drv',C=this.C.drv,W=this.v.W,a=this.v.act;if(!this.v.tp.types[D])return false;const S=this.st.get(T),I=o=>[o.px+(o.x-o.px)*al,o.pz+(o.z-o.pz)*al,o.pd+wrap(o.d-o.pd)*al];
  const e=q?clamp((now-q.t)/.7,0,1):1,w=sm(q&&!q.on?1-e:e),sc=.965+.06*rn,kd=k||q?.kd||1;let X=X0,Z=Z0,d=dd,h,o=null,sl=0;const l=I(T.L);
  if(kd===2){const r=T.rn-1-(c-3),j=r*2+1;o=T.f===2&&T.al[j]?S?.h[j]:null}
  const big=this.v.tp.types[limOf(u.k.gun,T.sp)]?.set==='gun';
  if(kd===1){h=(big?1.27:.99);if(k){X=l[0]+cos(l[2])*(c-1)*.38+sin(l[2])*-.02;Z=l[1]-sin(l[2])*(c-1)*.38+cos(l[2])*-.02;d=l[2]}}
  else if(kd===3||!o){const f=I({...g,pd:g.pdir,d:g.dir}),b=-.55-.42*(c-3);h=.92;if(k){X=f[0]+sin(f[2])*b;Z=f[1]+cos(f[2])*b;d=wrap(f[2]+PI)}}
  else{h=0;if(k&&o.X){X=o.X[0];Z=o.X[1];d=o.X[2]}}
  if(q&&q.on&&q.a&&w<1){const x=l[0]+cos(l[2])*q.a[0]+sin(l[2])*q.a[1],z=l[1]-sin(l[2])*q.a[0]+cos(l[2])*q.a[1];X=x+(X-x)*w;Z=z+(Z-z)*w}
  if(q&&k)q.kd=k;const K=C.sit,t=C.stand.s;let R=null;if(o&&kd===2)R=o;else{const f=fr(now/K.T+rn*7)*K.n;R={r:K.s+(f|0),r1:K.s+((f|0)+1)%K.n,m:f-(f|0),b:1}}a.f0=R.r;a.f1=R.r1;a.mx=R.m;if(w<1){a.pr=t;a.pw=1-w}else{a.pr=R.p??R.r;a.pw=R.b<1?1-sm(R.b):0}
  emit(D,X,W.y(X,Z)+h*w,Z,d,1.1,look+rn*.98,kd===2&&o?o.sc||1:sc,kd===2&&!!o,kd===2&&!!o&&w>.99,1.6);return true}
}
