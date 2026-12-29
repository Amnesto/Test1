// 飞行甲板上的调度：每架飞机都有自己的位置和占地，停放、推动、上下升降机、滑出、钩住拦阻索之后往前走，都不许压着别的飞机、舰岛和炮位。
// 出动前在后半段排好，战斗机在最前（滑跑短），鱼雷机在最后；回收时后半段清空，降下来的越过拦阻网往前走，美国和后期英国的停在船头，日本和前期英国的坐升降机下机库。
import * as D2 from './nv_deck2.js';
const {sin,cos,min,max,abs,hypot,PI,atan2,sqrt,floor}=Math,cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
export const WELL=5.8;// 升降机往下走多深
// 甲板的尺寸：头尾、每一段多宽、右舷的舰岛和炮塔、升降机、拦阻网的位置、降落点
export const deckOf=c=>c.fd_??=(c.lay||[]).some(l=>l[0]==='fd'&&l[1].P)?D2.plan(c):(()=>{const q=(c.lay||[]).find(l=>l[0]==='fd'),o=q?q[1]:{h:8,z0:-c.L*.46,z1:c.L*.46,w:13},y=c.fb+o.h,W=typeof o.w==='number'?[[o.z0,o.w*.86],[o.z0+7,o.w],[o.z1-16,o.w],[o.z1,o.w*(o.nose??.62)]]:o.w,L=o.z1-o.z0,ob=[];
 for(const l of c.lay||[])if(l[0]==='blk'&&abs(l[4]?.x||0)>8){let h=l[2];for(const[w,bk,f,d]of l[3]){h+=d;if(h>o.h+.6)ob.push([l[4].x-w,l[4].x+w,l[1]-bk,l[1]+f])}}
 for(const g of c.mg||[])if(g.y!=null&&g.y>y-.6)for(const[z,x]of g.ps||[])if(abs(x)>6){const r=(g.r||1.7)+.4;ob.push([x-r,x+r,z-r,z+r])}
 const hw=z=>{if(z<=W[0][0])return W[0][1];for(let i=1;i<W.length;i++)if(z<=W[i][0])return mix(W[i-1][1],W[i][1],(z-W[i-1][0])/(W[i][0]-W[i-1][0]));return W.at(-1)[1]};
 return{y,z0:o.z0,z1:o.z1,L,w:max(...W.map(q=>q[1])),hw,ob,lf:(o.lf||[]).filter(l=>abs(l[3]||0)<8).map(([z,hl,w,x=0])=>({z,hl,hw:w,x})),zb:o.z0+L*.43,zf:o.z0+L*.55,td:o.z0+max(14,L*.09),br:min(34,L*.21)}})();
// ---------- 占地 ----------
// dm：翼展、机长、折翼后多宽、折法（0 不折 1 往后折到机身两边 2 往上折）。三块：机翼、机身、尾翼
const shape=(A,f)=>{const[sp,ln,fw,md]=A.dm;return[[mix(sp,fw,f)/2,md===1&&f>.05?-.60*ln:-1.75,1.85],[.9,-.64*ln,.43*ln],[sp*.19,-.64*ln,-.46*ln]]};
const obb=(x,z,h,R)=>{const s=sin(h),k=cos(h);return R.map(([w,a,b])=>{const c=(a+b)/2;return[x+s*c,z+k*c,w,(b-a)/2,s,k]})};
const sat=(p,q,m)=>{const dx=q[0]-p[0],dz=q[1]-p[1],c=abs(p[5]*q[5]+p[4]*q[4]),s=abs(p[4]*q[5]-p[5]*q[4]);return!(abs(dx*p[5]-dz*p[4])>p[2]+q[2]*c+q[3]*s+m||abs(dx*p[4]+dz*p[5])>p[3]+q[3]*c+q[2]*s+m||abs(dx*q[5]-dz*q[4])>q[2]+p[2]*c+p[3]*s+m||abs(dx*q[4]+dz*q[5])>q[3]+p[3]*c+p[2]*s+m)};
export const over=(a,b,m=.25)=>{if(abs(a.z-b.z)>14||abs(a.x-b.x)>19)return false;const P=obb(a.x,a.z,a.h||0,shape(a.A,a.f)),Q=obb(b.x,b.z,b.h||0,shape(b.A,b.f));for(const p of P)for(const q of Q)if(sat(p,q,m))return true;return false};
// 会不会碰到舰岛、炮塔，翼尖伸出舷外太多，或者轮子压到边上
export const clash=(D,e,m=.3)=>{const R=shape(e.A,e.f),h=e.h||0;for(const p of obb(e.x,e.z,h,R))for(const o of D.ob)if(sat(p,[(o[0]+o[1])/2,(o[2]+o[3])/2,(o[1]-o[0])/2,(o[3]-o[2])/2,0,1],m))return true;return abs(e.x)+2.3>D.hw(e.z)||abs(e.x)+R[0][0]>D.hw(e.z)+1.4||e.z+R[1][1]<D.z0-1.5||e.z+R[1][2]>D.z1+1};
const onLift=(l,e,m=.2)=>obb(e.x,e.z,e.h||0,shape(e.A,e.f)).some(p=>sat(p,[l.x,l.z,l.hw,l.hl,0,1],m));
// ---------- 排位 ----------
// 一架架往里摆：dir 1 从船尾往前排，-1 从船头往后排。K 是已经占着的
function lanes(D,A){const H=(A.dm[3]?A.dm[2]:A.dm[0])+.7,n=max(1,floor((2*D.w+1.6)/H)),O=[];for(const m of[n,n-1])if(m>0){const g=min(2.2,(2*D.w+1.2-m*H)/m);for(let i=0;i<m;i++)O.push((i-(m-1)/2)*(H+max(0,g)))}return O.sort((a,b)=>abs(b)-abs(a))}
function slot(D,A,K,a,b,dir,x0){const ln=A.dm[1],X=lanes(D,A);if(x0!=null)X.sort((a,b)=>abs(a-x0)-abs(b-x0));const e={A,f:A.dm[3]?1:0,h:0,x:0,z:0};a=max(a,D.z0+.64*ln+1);b=min(b,D.z1-.43*ln-1);for(let z=dir>0?a:b;dir>0?z<=b:z>=a;z+=dir*.5)for(const x of X){e.x=x;e.z=z;if(clash(D,e))continue;/* 舰岛旁边滑出去要转弯，得留出余地 */if(dir>0){let c=false;for(const d of[3.5,7,10,13,16,20]){e.z=z+d;e.x=x-Math.sign(x)*min(abs(x),max(0,d-7)*.42);if(clash(D,e,.1)){c=true;break}}e.z=z;e.x=x;if(c)continue}let ok=true;for(const k of K)if(over(e,k,.4)){ok=false;break}if(ok)return{x,z}}return null}
export {shape,obb,sat,mk as mkE};
const live=s=>!s.gone&&!s.sink&&!s.struck&&!s.fled&&s.water<1,ORD={t:0,d:1,f:2};
const mk=(S,k,A,x,z,o={})=>({id:++S.pn_,k,A,x,z,h:0,f:A.dm[3]?1:0,y:0,v:0,px:x,pz:z,ph:0,pf:A.dm[3]?1:0,py:0,p:null,rt:0,st:'pk',ld:A.r!=='f',sd:(S.pn_*.377)%1,bt:0,...o});
// 一批该摆哪几架：鱼雷机、俯冲轰炸机在后，战斗机在前
// 一次能摆下几架由甲板说了算：摆不下就各样都少带几架，剩下的留给下一波，免得有几架单独落在后面
const fitC=new Map;
export function size(s,nt,k0){const w=s.wg,D=deckOf(s.c);if(D.cw)return D2.size(s,nt,k0);const q=r=>{const k=w.k[r];return k&&!(nt&&!k.A.nt)?max(0,k.n-(r==='f'?k0||0:0)):0},n={t:min(12,q('t')),d:min(12,q('d')),f:min(8,q('f'))},key=s.cls+n.t+','+n.d+','+n.f;let o=fitC.get(key);if(o)return o;o={...n};
 const fit=()=>{const E=[];let z=D.z0;for(const r of['t','d','f']){const A=w.k[r]?.A;for(let i=0;i<o[r];i++){const p=slot(D,A,E,z-.5,D.zf,1);if(!p)return false;z=max(z,p.z);E.push({A,f:A.dm[3]?1:0,h:0,x:p.x,z:p.z})}}return true};
 for(let i=0;i<30&&!fit();i++){if(i%3===1&&o.f>4||o.t+o.d<9&&o.f)o.f--;else if(o.t>=o.d)o.t--;else o.d--}fitC.set(key,o);return o}
const load=(s,nt)=>{const n=size(s,nt);return['t','d','f'].flatMap(r=>n[r]?Array(n[r]).fill(s.wg.k[r]):[])};
export function init(S,s,AC,nt){const w=s.wg,D=deckOf(s.c);if(D.cw)return D2.init(S,s,AC,nt);w.dk=[];w.lf=D.lf.map(l=>({...l,y:0,py:0,m:null,e:null}));w.up=[];w.go=0;w.ltt=0;w.gs=0;/* 甲板停机：美国一直这样；英国 1943 年以后才学 */w.dp=s.nat==='xu'||!!s.c.cv.dp;for(const r in w.k)w.k[r].A=AC[w.k[r].k];let z=D.z0;for(const q of load(s,nt)){const p=slot(D,q.A,w.dk,z-.5,D.zf,1);if(!p)break;z=max(z,p.z);w.dk.push(mk(S,q.k,q.A,p.x,p.z))}}
// ---------- 路线 ----------
// 动之前先把整条路连时间一起排好（每 0.25 秒一个位置），跟所有正在走的、停着的飞机逐刻对过，不碰才出发；对不上就在原地等
const TK=.25,FR=.42;
const S3=t=>t*t*(3-2*t);
const leg=(P,x0,z0,x1,z1,u,a,b,xm)=>{const L=abs(z1-z0),sg=z1>z0?1:-1,ac=u>9?6.5:4.5;let d=0,v=0,n=0;while(d<L-.01&&n++<400){v=min(u,v+ac*TK,sqrt(2*3.4*(L-d))+.35);d=min(L,d+v*TK);const X=d=>xm==null?x0+(x1-x0)*S3(cl((d/L-a)/(b-a),0,1)):d<L*.5?x0+(xm-x0)*S3(cl(d/a,0,1)):xm+(x1-xm)*S3(cl((d-L+b)/b,0,1)),x=X(d),dx=(X(min(L,d+.1))-X(max(0,d-.1)))/.2;P.push([x,z0+sg*d,cl(Math.atan(dx*sg),-.95,.95)])}P.push([x1,z1,0])};
function routes(e,tx,tz,u,D){const O=[],dx=abs(tx-e.x),L=abs(tz-e.z),sg=tz>e.z?1:-1;if(dx<.3||L>1.7*dx)for(const[a,b]of dx<.3?[[0,1]]:[[0,1],[0,.55],[.45,1],[.25,.8]])if(dx<.3||L*(b-a)>1.6*dx){const P=[];leg(P,e.x,e.z,tx,tz,u,a,b);O.push(P)}/* 绕开舰岛：先并到空的一列，直着过去，快到了再并进自己那一列 */if(L>50)for(const xm of[0,4,-4,7,-7]){const a=max(10,2*abs(xm-e.x)),b=max(10,2*abs(tx-xm));if(a+b<L&&(abs(xm-e.x)>1||abs(xm-tx)>1)){const P=[];leg(P,e.x,e.z,tx,tz,u,a,b,xm);O.push(P)}}/* 太近转不过来：先反方向倒一段对准那一列，再直着过去 */if(dx>=.3&&(!O.length||L<40))for(const m of[1.8,2.6]){const zm=e.z-sg*max(9,m*dx);if(zm>D.z0+8&&zm<D.z1-8){const P=[];leg(P,e.x,e.z,tx,zm,u,0,1);leg(P,tx,zm,tx,tz,u,0,1);O.push(P)}}return O}
const at=(q,k)=>{if(!q.tr)return q;const p=q.tr[min(q.tr.length-1,q.ti+k)];return{A:q.A,f:q.nf?q.f:min(1,q.f+(q.A.dm[3]?FR*TK*k:0)),x:p[0],z:p[1],h:p[2]}};
function free(w,D,e,P,l0){const E=w.dk;let n=P.length;for(const q of E)if(q!==e&&q.tr)n=max(n,q.tr.length-q.ti);const c0=clash(D,e,0);for(let k=0;k<n;k++){const p=P[min(k,P.length-1)],m={A:e.A,f:min(1,e.f+(e.A.dm[3]?FR*TK*k:0)),x:p[0],z:p[1],h:p[2]};if(k<P.length){if(!(c0&&k<8)&&clash(D,m,0))return false;for(const l of w.lf)if(l!==l0&&(l.m!==null||l.rs&&l.rs!==e)&&onLift(l,m,.15))return false}for(const q of E){if(q===e||q.y<-.3)continue;if(!q.tr&&k>=P.length&&k>0)continue;if(over(m,at(q,k),k<3?.05:.18))return false}}return true}
function send(w,D,e,tx,tz,st,u,l){for(const P of routes(e,tx,tz,u,D))if(free(w,D,e,P,l)){e.tr=P;e.ti=0;e.tx=tx;e.tz=tz;e.st=st;return true}return false}
const fits=(l,A)=>(A.dm[3]?A.dm[2]:A.dm[0])<=2*l.hw+.3&&A.dm[1]<=2*l.hl+.6;
// 升降机上头有没有东西，待会儿有没有谁要路过
const clear=(w,l,e)=>{for(const q of w.dk){if(q===e||q.y<-.3)continue;if(!q.tr){if(onLift(l,q,.2))return false}else for(let k=0;k<q.tr.length-q.ti;k+=2)if(onLift(l,at(q,k),.2))return false}return true};
// 找一台空着的升降机下机库
function down(w,D,e,ok,u=6.5){const L=w.lf.filter(l=>l.m===null&&!l.rs&&ok(l)).sort((a,b)=>abs(a.z-e.z)+(fits(a,e.A)?0:300)-abs(b.z-e.z)-(fits(b,e.A)?0:300));for(const l of L){if(!clear(w,l,e))continue;if(send(w,D,e,l.x,l.z,'dn',u,l)){l.rs=e;e.lf=l;e.bow=0;return true}}return false}
const spot=(e)=>e.tr?{A:e.A,f:e.A.dm[3]?1:0,x:e.tx,z:e.tz,h:0}:e.f<1&&e.A.dm[3]?{...e,f:1}:e;
// 刚钩住拦阻索停下的：变成甲板上的一架，往前走
export function trap(S,s,p,rt){const w=s.wg,D=deckOf(s.c);if(D.cw)return D2.trap(S,s,p,rt);const e=mk(S,p.k,p.A,p.lx,p.lz,{f:0,pf:0,rt,ld:p.ld,sd:p.sd,run:1,nw:1});w.dk.push(e);ahead(w,D,e)}
function ahead(w,D,e){const F=w.lf.filter(l=>l.z-l.hl>D.zb),u=e.z<D.zb+4?12:7,K=w.dk.filter(q=>q!==e&&q.st!=='dn'&&q.y>-.3).map(spot),lo=F.length?max(...F.map(l=>l.z+l.hl))+1:D.zb+4;
 /* 船头停机：美国一直这样，英国 1943 年以后才学 */if(w.dp&&!e.wl){const q=slot(D,e.A,K,lo+.64*e.A.dm[1],1e9,-1,e.x);if(q){if(send(w,D,e,q.x,q.z,'mv',u)){e.bow=1;return true}}else e.wl=1}
 if(down(w,D,e,l=>l.z-l.hl>D.zb,u)){e.wl=1;return true}
 /* 升降机正忙：先在拦阻网前面排着 */if(e.z<D.zb+4){const hi=F.length?min(...F.map(l=>l.z-l.hl))-1-.43*e.A.dm[1]:1e9,q=slot(D,e.A,K,D.zb+3+.64*e.A.dm[1],hi,-1,e.x);if(q&&send(w,D,e,q.x,q.z,'mv',u)){e.wl=1;return true}const q2=slot(D,e.A,K,lo+.64*e.A.dm[1],1e9,-1,e.x);if(q2&&send(w,D,e,q2.x,q2.z,'mv',u)){e.bow=1;return true}}return false}
// 炸弹砸在停机的地方
export function smash(S,s,x,z,r){const w=s.wg;let n=0;w.dk=w.dk.filter(e=>{if(e.y<-1||hypot(e.x-x,e.z-z)>r)return true;n++;if(e.p){e.p.dk=null;e.p.st='gone';e.p.los=1;w.lost++}if(e.lf&&e.lf.e===e){e.lf.e=null;e.lf.m='ret'}return false});return n}
// ---------- 每一步 ----------
export function step(S,s,dt,up,nt){const w=s.wg,D=deckOf(s.c);if(D.cw)return D2.step(S,s,dt,up,nt);const E=w.dk,t=S.t;for(const e of E){e.px=e.x;e.pz=e.z;e.ph=e.h;e.pf=e.f;e.py=e.y}for(const l of w.lf)l.py=l.y;if(!live(s))return;
 for(const e of E)if(e.p&&e.p.st!=='q')e.p=null;
 // 排着队的先认领甲板上现成的，从最前面挑
 const Q=[];for(const F of w.q)for(const p of F.pl)if(p.st==='q'){if(p.dk&&(p.dk.p!==p||!E.includes(p.dk)))p.dk=null;if(!p.dk){let b=null;for(const e of E)if(!e.p&&e.k===p.k&&e.rt<=t&&e.st!=='dn'&&e.st!=='li'&&(!b||e.z>b.z))b=e;if(b){b.p=p;p.dk=b;b.ld=p.ld}}Q.push(p)}
 w.q=w.q.filter(F=>F.pl.some(p=>p.st==='q'));
 const waits=w.wt.length,due=waits>5||w.wt.some(p=>t-p.wt>70),lk=E.filter(e=>e.p),inAir=S.air.some(F=>F.pl.some(p=>(p.st==='gate'||p.st==='glide'||p.st==='roll')&&p.hm===s.id)),runs=S.air.some(F=>F.s===s.id&&F.pl.some(p=>p.st==='run')),mov=E.some(e=>e.tr);
 if(w.mode==='L'){if(waits&&!lk.length&&!runs&&(!Q.length||due)){w.mode='R';w.up.length=0}}else if(!waits&&!inAir)w.mode='L';
 const R=w.mode==='R',shut=w.lf.every(l=>l.m===null&&!l.rs),odd=S.tick%2===0;
 if(up&&!R&&!w.go&&!runs){/* 出动：先把要飞的摆好 */const inR=e=>!e.bow&&!e.wl&&e.st!=='dn'&&e.st!=='li'&&!e.sp,rng=E.filter(inR).map(spot),oth=E.filter(e=>!inR(e)&&e.y>-.3),KK=e=>rng.concat(oth.filter(q=>q!==e&&!inR(q)).map(q=>q.sp&&!q.tr?q:spot(q)));
  if(Q.length){if(!due)for(const p of Q)if(!p.dk&&!w.up.some(u=>u.p===p))w.up.push({k:p.k,A:p.A,p});w.up=w.up.filter(u=>u.p&&u.p.st==='q'&&!u.p.dk).sort((a,b)=>ORD[a.A.r]-ORD[b.A.r]);if(due)w.up.length=0;
   /* 船头停着的：要飞的往后推，不飞的下机库 */if(odd)for(const e of E.filter(e=>(e.bow||e.wl)&&!e.tr&&e.st==='pk').sort((a,b)=>a.z-b.z))if(e.p){e.bow=0;e.wl=0;e.sp=1}else down(w,D,e,l=>true)}
  else{/* 闲着：把下一批先摆到后甲板 */const fly=S.air.some(F=>F.s===s.id&&!F.cap&&F.pl.length);w.up=w.up.filter(u=>!u.p);if(fly||waits||E.some(e=>e.bow))w.up.length=0;else if(S.tick%8===0){const H={};for(const e of E)H[e.k]=(H[e.k]||0)+1;w.up.length=0;for(const q of load(s,nt)){if(H[q.k]>0)H[q.k]--;else w.up.push({k:q.k,A:q.A,p:null})}}if(odd)for(const e of E)if(e.wl&&!e.bow&&!e.tr&&e.st==='pk')down(w,D,e,l=>true)}
  /* 上了甲板的挨个去自己的位子：从船尾往前排 */let z=rng.reduce((a,e)=>max(a,e.z),-1e9);const M=E.filter(e=>e.sp&&!e.tr&&e.st==='pk').sort((a,b)=>a.z-b.z);if(odd)for(const e of M){const q=slot(D,e.A,KK(e),z-.5,D.zf,1,e.x);if(!q){/* 摆不下：下一批再说 */if(e.p){e.p.dk=null;e.p=null}w.full=1;e.sp=0;e.wl=1;continue}let g=q;if(!send(w,D,e,q.x,q.z,'mv',6.5)){g=slot(D,e.A,KK(e),z-.5,D.zf,1,-e.x);if(!g||!send(w,D,e,g.x,g.z,'mv',6.5))continue}e.sp=0;rng.push(spot(e));z=max(z,g.z)}
  /* 下一架从哪台升降机上来 */if(w.up.length&&!w.full&&!E.some(e=>e.st==='dn'||e.wl&&e.p==null&&e.st==='pk'&&Q.length>0)){const u=w.up[0],n=E.filter(e=>e.sp||e.st==='li').length,q=slot(D,u.A,KK(),z-.5,D.zf,1);if(!q&&!n)w.full=1;else if(q){let b=null,bv=1e9;for(const l of w.lf){if(l.m!==null||l.rs||!clear(w,l)||E.some(e=>e.sp&&e.z>l.z-4))continue;const v=(l.z>q.z+12?l.z-q.z:400+abs(l.z-q.z))+(fits(l,u.A)?0:900);if(v<bv){bv=v;b=l}}if(b&&(bv<900||w.lf.every(l=>!fits(l,u.A)))){b.m='up';b.u=u;w.up.shift()}}}
  /* 排好了，顶风，前面没有挡着的：开始放 */const L=E.filter(e=>e.p);if(L.length&&(!w.up.length||w.full)&&shut&&!mov&&!E.some(e=>e.st!=='pk'||e.sp)){const zm=min(...L.map(e=>e.z)),X=E.filter(e=>!e.p&&e.z>zm+1).sort((a,b)=>b.z-a.z);if(X.length){/* 前面有不出动的挡着：一架架送下机库。升降机也让飞机占住了，就先放最前面没人挡的，腾出地方再说 */if(odd&&!X.some(e=>down(w,D,e,l=>true))&&L.some(e=>e.z>=X[0].z-1))w.go=1}else{w.rdy??=t;const wd=PI-S.wind.from*PI/180;if(abs(wrap(s.h-wd))<.35||t-w.rdy>12||due||s.ord.t!=='free'&&s.ord.t!=='home'){w.go=1;w.rdy=null}}}else if(!L.length){w.rdy=null;/* 一架都摆不下：先腾地方，过会儿再试 */if(w.full&&!M.length&&!mov){w.full=0;if(odd)for(const e of E.slice().sort((a,b)=>a.z-b.z))if(!e.tr&&e.st==='pk'&&!e.p&&down(w,D,e,l=>true))break}}}
 else if(up&&!R&&w.go){const o=E.filter(e=>e.st==='out'),L=E.filter(e=>e.p&&e.st==='pk'&&!E.some(q=>!q.p&&q.st==='pk'&&q.y>-.3&&q.z>e.z+1)).sort((a,b)=>b.z-a.z||abs(a.x)-abs(b.x)),c=o.reduce((a,e)=>!a||e.z<a.z?e:a,null);if(L.length&&(!c||c.z-L[0].z>20&&c.st1)){const e=L[0];e.st='out';e.z0=e.z;e.run=1;e.v=0;e.st1=0}if(!L.length&&!o.length&&!runs){w.go=0;w.full=0}}
 if(R){w.go=0;w.full=0;/* 回收：降落区里停着的先下去；降下来的往前走 */if(odd)for(const e of E.slice().sort((a,b)=>b.z-a.z)){if(e.tr||e.st!=='pk'||e.bow)continue;if(e.nw||e.wl)ahead(w,D,e);else if(e.z<D.zb+6)down(w,D,e,l=>!inAir||l.z-l.hl>D.zb);e.sp=0}}
 if(!up){w.go=0;for(const e of E)if(e.st==='out')e.st='pk'}
 // 各自走
 for(let i=0;i<E.length;i++){const e=E[i];if(e.A.dm[3]&&e.st!=='out'&&e.f<1)e.f=min(1,e.f+dt*FR);
  if(e.tr){const p=e.tr[min(e.ti++,e.tr.length-1)];e.v=hypot(p[0]-e.x,p[1]-e.z)/dt;e.x=p[0];e.z=p[1];e.h=p[2];if(e.ti>=e.tr.length){e.tr=null;e.v=0;e.run=0;if(e.st==='mv')e.st='pk';if(e.z>D.zb)e.nw=0}}
  else if(e.st==='dn'){const l=e.lf;if(l.m===null&&(e.f>=1||!e.A.dm[3])){l.m='dn';l.e=e;l.rs=null}}
  else if(e.st==='out'){/* 先直着往前出来，再转上中线，边走边展翼 */const a=e.z-e.z0;let hd=0;if(a>6.5)hd=cl(-e.x/13,-.5,.5);const n={A:e.A,f:0,x:e.x,z:e.z,h:e.h};if(e.f>0&&a>5&&!clash(D,n,.2)&&!E.some(q=>q!==e&&over(n,q,.2)))e.f=max(0,e.f-dt*.55);e.h+=cl(hd-e.h,-dt*1.1,dt*1.1);const run=S.air.reduce((a,F)=>F.s===s.id?F.pl.reduce((a,p)=>p.st==='run'?min(a,p.lz):a,a):a,1e9),hz=min(...E.map(q=>q!==e&&q.st==='out'&&q.z>e.z?q.z:1e9)),m=!(a>6.5&&e.f>0&&e.z>D.zf+14)&&min(run,hz)-e.z>17,v=m?min(7.5,e.v+dt*4.5):max(0,e.v-6*dt);e.v=v;e.x+=sin(e.h)*v*dt;e.z+=cos(e.h)*v*dt;e.st1=a>8;
   if(abs(e.x)<.9&&abs(e.h)<.12&&e.f<=0&&e.p&&run-e.z>34&&hz>1e8){const p=e.p,c=cos(s.h),q=sin(s.h);p.st='run';p.lx=e.x;p.lz=e.z;p.lz0=e.z;p.lv=e.v;p.lt=t;p.dk=null;/* 这一步已经走过了，从甲板上的位置接着画；等船走完再由 sync 落到新位置 */p.hs=1;p.px=s.x+e.px*c+e.pz*q;p.pz=s.z-e.px*q+e.pz*c;p.x=p.px;p.z=p.pz;p.y=D.y;p.h=s.h;p.py=p.y;p.ph=wrap(s.h+e.ph);p.p=p.pp=p.r=p.pr=0;p.F.st='up';p.sd=e.sd;E.splice(i--,1);S.ev.push({k:'tko',s:s.id,p})}}}
 // 升降机
 for(const l of w.lf){if(l.rs&&!E.includes(l.rs))l.rs=null;if(l.m==='up'){if(l.e){l.y=min(0,l.y+dt*4);l.e.y=l.y;if(l.y>=0){const e=l.e;l.e=null;l.m=null;e.lf=null;e.st='pk';e.sp=1}}else{l.y=max(-WELL,l.y-dt*4);if(l.y<=-WELL){const u=l.u;if(R||u.p&&(u.p.st!=='q'||u.p.dk)){l.m='ret';continue}const e=mk(S,u.k,u.A,l.x,l.z,{y:l.y,py:l.y,p:u.p||null,st:'li',lf:l});if(u.p){u.p.dk=e;e.ld=u.p.ld}E.push(e);l.e=e}}}
  else if(l.m==='dn'){l.y=max(-WELL,l.y-dt*4);l.e.y=l.y;if(l.y<=-WELL){const i=E.indexOf(l.e);if(i>=0)E.splice(i,1);if(l.e.p)l.e.p.dk=null;l.e=null;l.m='ret'}}
  else if(l.m==='ret'){l.y=min(0,l.y+dt*4);if(l.y>=0)l.m=null}}
 // 放等着的进场：航线上同时最多七架，挑快转到左舷正横的那架
 if(up&&R&&waits&&t>=w.gs){let n=0;for(const F of S.air)for(const p of F.pl)if((p.st==='gate'||p.st==='glide')&&p.hm===s.id)n++;const foul=E.filter(e=>!e.nw&&!e.bow&&!e.wl&&e.z<D.zb).length+w.lf.filter(l=>l.m!==null&&l.z-l.hl<D.zb).length;if(n<7&&foul<3){let b=null,bv=9;for(const p of w.wt)if(p.st==='hold'){let a=PI/2-(atan2(p.x-s.x,p.z-s.z)-s.h);a=((a%(2*PI))+2*PI)%(2*PI);if(a<.15)a+=2*PI;if(a<bv){bv=a;b=p}}if(b){w.wt.splice(w.wt.indexOf(b),1);b.st='gate';b.gt=t;b.gp=0;w.gs=t+2.5}}}}
// t 秒以后飞机降到甲板上的时候，降落区里会不会还有东西挡着
export const fouled=(S,s,t)=>{const w=s.wg,D=deckOf(s.c);if(D.cw)return D2.fouled(S,s,t);const k=floor(t/TK);if(w.shut>S.t||w.dead||w.mode!=='R')return true;for(const e of w.dk)if(e.y>-.3&&!e.bow&&at(e,k).z<D.zb-1)return true;for(const l of w.lf)if(l.y<-.05&&l.z-l.hl<D.zb)return true;for(const F of S.air)for(const p of F.pl)if(p.st==='roll'&&p.hm===s.id&&p.lz<D.zb-8*max(0,t-1.2))return true;return false};
