// 船壳相碰：每条船按自己真实的平面外形（nv_hull.js）碰，碰上了就整个分开，不会互相插进去
import {HULL} from './nv_hull.js';
const {sin,cos,min,max,abs,hypot,PI,sqrt}=Math,cl=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
// ---------- 外形 ----------
// 凸包（逆时针），再去掉几乎在一条线上的点
function hull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const x=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=Q=>{const o=[];for(const p of Q){while(o.length>1&&x(o[o.length-2],o[o.length-1],p)<=.02)o.pop();o.push(p)}o.pop();return o};return[...h(P),...h(P.slice().reverse())]}
function mk(P){P=hull(P);const n=P.length,V=new Float64Array(n*2),N=new Float64Array(n*3);let r=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],x=b[1]-a[1],z=a[0]-b[0],l=hypot(x,z)||1;V[i*2]=a[0];V[i*2+1]=a[1];N[i*3]=x/l;N[i*3+1]=z/l;N[i*3+2]=(a[0]*x+a[1]*z)/l;r=max(r,hypot(a[0],a[1]))}return{n,V,N,r}}
const PL=new Map;
// k 0 船壳 1 连桨一起算（自己人之间要让开桨）
export function plan(c,k=0){const id=c.key+k;let p=PL.get(id);if(p)return p;const h=HULL[c.key]||[-c.L*.5,c.L*.5,c.L*.5,c.oa?c.B*.5+(c.ol||0)*.8:0,...[.5,.8,.95,1,1,1,1,1,1,.95,.8,.5,.1].map(v=>v*c.B*.5)],z0=h[0],z1=h[1],w=h.slice(4),n=w.length-1,P=[];
 w.forEach((x,i)=>{const z=z0+(z1-z0)*i/n;x=max(x,.15);P.push([x,z],[-x,z])});/* 船头斜桅只算靠根的一截：两条船贴在一起时，斜桅本来就会伸到对方甲板上空 */if(h[2]>z1+1)P.push([0,z1+(h[2]-z1)*.35]);
 if(k&&h[3]>0){const o=max(...w)+(h[3]-max(...w))*.8,a=z0*.70,b=z1*.62;P.push([o,a],[-o,a],[o,b],[-o,b])}
 PL.set(id,p=mk(P));return p}
export const beam=c=>{const p=plan(c);let m=0;for(let i=0;i<p.n;i++)m=max(m,p.V[i*2]);return m};
// ---------- 两条船隔多远 ----------
// 返回 {g 间隙（负数是插进去多少）, x,z 从 a 指向 b 的分开方向, px,pz 碰着的点}；远得不用算就返回 null
const R={g:0,x:0,z:0,px:0,pz:0};
export function sep(a,b,k=0,far=0){const A=plan(a.c,k),B=plan(b.c,k),dx=b.x-a.x,dz=b.z-a.z;if(dx*dx+dz*dz>(A.r+B.r+far)**2)return null;const ca=cos(a.h),sa=sin(a.h),cb=cos(b.h),sb=sin(b.h);
 /* b 的原点在 a 的坐标里，以及两船夹角 */const X=dx*ca-dz*sa,Z=dx*sa+dz*ca,c=cb*ca+sb*sa,s=sb*ca-cb*sa;let g=-1e9,nx=0,nz=0,px=0,pz=0;
 for(let i=0;i<A.n;i++){const x=A.N[i*3],z=A.N[i*3+1],nX=x*c-z*s,nZ=x*s+z*c;let m=1e9,q=0;for(let j=0;j<B.n;j++){const d=B.V[j*2]*nX+B.V[j*2+1]*nZ;if(d<m){m=d;q=j}}m+=X*x+Z*z-A.N[i*3+2];if(m>g){g=m;nx=x;nz=z;const u=B.V[q*2],v=B.V[q*2+1];px=X+u*c+v*s;pz=Z-u*s+v*c;if(g>far)return null}}
 for(let i=0;i<B.n;i++){const x=B.N[i*3],z=B.N[i*3+1],wx=x*c+z*s,wz=-x*s+z*c;let m=1e9,q=0;for(let j=0;j<A.n;j++){const d=A.V[j*2]*wx+A.V[j*2+1]*wz;if(d<m){m=d;q=j}}m-=X*wx+Z*wz+B.N[i*3+2];if(m>g){g=m;nx=-wx;nz=-wz;px=A.V[q*2];pz=A.V[q*2+1];if(g>far)return null}}
 R.g=g;R.x=nx*ca+nz*sa;R.z=-nx*sa+nz*ca;R.px=a.x+px*ca+pz*sa;R.pz=a.z-px*sa+pz*ca;return R}
export const gap=(a,b)=>{const q=sep(a,b,0,1e6);return q?q.g:1e9};
// ---------- 每一步：碰了就分开 ----------
const loc=(s,x,z)=>{const dx=x-s.x,dz=z-s.z,c=cos(s.h),n=sin(s.h);return[dx*c-dz*n,dx*n+dz*c]};
const out=s=>s.gone||s.away||s.sink>.4||s.dive>0;/* 潜在水下的潜艇不碍事 *//* 甲板没到水下的沉船不再挡路 */
const wtq=(S,s)=>s.c.L*s.c.B*(s.agT>S.t?50:1);
// 只管位置：把叠在一起的推开。自己人之间多留一点，别让桁和桨搅在一起
function part(S,a,b,q,pad){const g=-q.g;if(g<=-pad)return;const A=wtq(S,a),B=wtq(S,b),e=g>0?min(g,4)+min(.12,pad):min(.12,(pad+g)*.25),u=e*B/(A+B),v=e*A/(A+B);a.x-=q.x*u;a.z-=q.z*u;b.x+=q.x*v;b.z+=q.z*v}
const padOf=(a,b)=>a.side===b.side&&!a.struck&&!b.struck&&!a.lock.includes(b.id)?min(4,.14*(a.c.B+b.c.B)):0;
const oarK=(a,b)=>a.side===b.side&&!a.struck&&!b.struck&&(a.c.oa||b.c.oa)&&!a.lock.length&&!b.lock.length?1:0;
// 开战前把摆得太挤的船先挪开
export function settle(S,n=80){const A=S.ships;for(let t=0;t<n;t++){let any=0;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],p=padOf(a,b),q=sep(a,b,oarK(a,b),p);if(q&&q.g<p){part(S,a,b,q,p);if(q.g<0)any=1}}if(!any)break}for(const s of A){s.px=s.x;s.pz=s.z}}
export function bump(S,H){const A=S.ships,n=A.length,MV=S.MV,near=[];
 for(let i=0;i<n;i++){const a=A[i];if(out(a))continue;for(let j=i+1;j<n;j++){const b=A[j];if(out(b))continue;const dx=b.x-a.x,dz=b.z-a.z;if(dx*dx+dz*dz>(a.c.ww?6e4:22500))continue;const lk=a.lock.includes(b.id),pad=padOf(a,b),q=sep(a,b,oarK(a,b),lk?60:pad);
   if(!q){if(lk)S.free(a,b);continue}
   if(q.g>0){if(q.g<pad){near.push(a,b);part(S,a,b,q,pad)}if(lk){/* 缠着的：互相拽过来 */const w=a.ord.t==='board'&&a.ord.T===b.id||b.ord.t==='board'&&b.ord.T===a.id,p=min(q.g,(w?.12:.05)),k=wtq(S,b)/(wtq(S,a)+wtq(S,b));a.x+=q.x*p*k;a.z+=q.z*p*k;b.x-=q.x*p*(1-k);b.z-=q.z*p*(1-k);if(q.g>14||!w&&S.R()<((a.struck||b.struck||a.side===b.side)?.0012:.00025))S.free(a,b)}continue}
   near.push(a,b);const nx=q.x,nz=q.z,la=loc(a,q.px,q.pz),lb=loc(b,q.px,q.pz),ma=wtq(S,a),mb=wtq(S,b),fa=sin(a.h)*nx+cos(a.h)*nz,fb=-(sin(b.h)*nx+cos(b.h)*nz),vr=((a.vx||0)-(b.vx||0))*nx+((a.vz||0)-(b.vz||0))*nz,rv=hypot((a.vx||0)-(b.vx||0),(a.vz||0)-(b.vz||0)),g=-q.g;part(S,a,b,q,pad);
   const foe=a.side!==b.side&&!a.fled&&!b.fled,rm=foe&&S.sk&&(S.old&&H.touch(S,a,b)||S.swamp(a,b,la[1]/a.c.L)||S.swamp(b,a,lb[1]/b.c.L)||H.ram(S,a,b)||H.ram(S,b,a));if(lk)continue;
   if(rv>.5*MV&&!rm&&S.t-(a.bt||-99)>40){a.bt=b.bt=S.t;S.say({k:'crash',a:a.id,b:b.id})}
   if(!rm){/* 顶住的那点速度没了，船头从碰着的地方被别开，然后擦着船壳滑过去 */const J=max(0,vr),da=J*mb/(ma+mb),db=J*ma/(ma+mb);if(fa>0)a.v-=da*fa;if(fb>0)b.v-=db*fb;/* 力矩：接触点相对船中 × 推力方向 */const ra=[q.px-a.x,q.pz-a.z],rb=[q.px-b.x,q.pz-b.z],K=(J*.5+g*.4)*3.2;a.w-=cl((ra[1]*nx-ra[0]*nz)*K*mb/(ma+mb)/(a.c.L*a.c.L),-.02*MV,.02*MV);b.w+=cl((rb[1]*nx-rb[0]*nz)*K*ma/(ma+mb)/(b.c.L*b.c.L),-.02*MV,.02*MV);a.v*=.995;b.v*=.995}
   const bo=foe&&(a.ord.t==='board'&&a.ord.T===b.id||b.ord.t==='board'&&b.ord.T===a.id);/* 没打算接舷的，一次擦碰只掷一回：多半蹭着船壳滑过去 */const rub=S.sk&&foe&&!bo&&!a.struck&&!b.struck,ky=a.id*99+b.id;if(rub){const L=S.rub_??=new Map,t0=L.get(ky)??-99;L.set(ky,S.t);if(S.t-t0<8)continue}
   if(S.E.nb||a.fled||b.fled)continue;if((foe||a.struck||b.struck||S.R()<.02)&&S.R()<(foe&&!a.struck&&!b.struck?(bo&&S.sk?.4:S.E.lk)*(S.sk&&min(a.c.L,b.c.L)<18&&max(abs(a.v),abs(b.v))>1.3*MV?.12:1):.002)){a.lock.push(b.id);b.lock.push(a.id);const id=a.id*99+b.id;if(foe&&!a.struck&&!b.struck&&S.t-((S.lkT??={})[id]??-9e3)>1800){S.lkT[id]=S.t;S.say({k:'msg',s:`${a.nh}与${b.nh}缠在了一起`,u:a.id,side:-1})}}}}
 // 推开一条可能又挤到另一条：再理两遍
 if(near.length>2)for(let t=0;t<3;t++){let any=0;for(let i=0;i<near.length;i+=2)for(const a of[near[i],near[i+1]])for(const b of A){if(a===b||out(b)||out(a))continue;const dx=b.x-a.x,dz=b.z-a.z;if(dx*dx+dz*dz>22500)continue;const q=sep(a,b,0,0);if(q&&q.g<-.02){part(S,a,b,q,0);any=1}}if(!any)break}}
