import {gapW} from './core.js';
// 地形规则：走得多快、怎么绕路、掩护、埋伏、过桥、守院子。挂在 Sim 上，只在带地面代码（w.gc）的地图上起作用
const {abs,min,max,hypot:hyp,sin,cos,atan2,PI,floor,sqrt,round,sign}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
// 地面代码：0 空地 1 树林 2 灌木 3 浅水 4 深水 5 沼泽 6 道路 7 桥 8 房屋 9 矮墙 10 乱石坡 11 院落 12 冰面 13 水田 14 疏林 15 工事
export const GNAME=['空地','树林','灌木','浅水','深水','沼泽','道路','桥','房屋','矮墙','乱石坡','院落','冰面','水田','疏林','工事'];
// 行军快慢：步兵、散兵、骑兵、火炮、战象、战车；0 = 过不去
export const TV=[[1,1,1,1,1,1],[.74,.92,.5,.42,.72,.3],[.9,1,.84,.7,1,.6],[.5,.55,.55,.35,.75,.35],[0,0,0,0,0,0],[.5,.6,.34,.2,.4,.18],[1.06,1.06,1.05,1.3,1,1.15],[1,1,1,1,1,1],[0,0,0,0,0,0],[.5,.7,.45,.25,.85,.15],[.66,.85,.42,.25,.5,.2],[1,1,1,1,1,1],[.8,.85,.65,.6,.5,.5],[.68,.75,.5,.3,.7,.25],[.95,1,.8,.5,.95,.5],[.3,.4,.15,.12,.5,.1]];
// 挡枪弹箭矢：打中的机会乘这个数
export const COV=[1,.58,.86,1,1,1,1,1,1,.68,.72,.9,1,.95,.8,.5];
// 指着一块地：给选中的兵种说清楚能不能走、走多快、挡不挡枪弹。没什么可说的返回 null
const KN=['步兵','散兵','骑兵','火炮','战象','战车'],LT={1:'整队站进去、不开火，敌人走近了才看得见；炮要靠人推马拽，很慢',14:'树稀，藏不住人',3:'能蹚过去，队形会散',4:'过不去，走桥或渡口',5:'陷脚，炮和车尤其慢',7:'队伍自己收成窄纵队过桥，过去再展开',8:'要绕过去，挡视线和弹道',9:'翻得过去，蹲在后面挡枪弹',11:'步兵可以进去驻守',13:'泥水没过脚踝',15:'能翻，但很慢'};
export function spot(s,x,z,ks){const W=s.w,F=(s.forts||[]).find(F=>x>F.x0&&x<F.x1&&z>F.z0&&z<F.z1);if(F)return`<b>${F.name}</b><p>${LT[11]}${F.unit?.n>0?`；现在由${F.unit.name}守着`:''}</p>`;let g=W.at(x,z);const cr=W.cropAt(x,z);if(!g||g===6)for(const[a,b]of[[1.8,0],[-1.8,0],[0,1.8],[0,-1.8]]){const q=W.at(x+a,z+b);if(q===9||q===15){g=q;break}}/* 墙和工事很窄，指在旁边也算 */if(g===8)return`<b>房屋</b><p>${LT[8]}</p>`;if(!g||g===11){return cr>1.38?'<b>高庄稼</b><p>一人多高，整队步兵站进去、不开火，敌人走近了才看得见</p>':null}
 const no=ks.filter(k=>!TV[g][k]),go=ks.filter(k=>TV[g][k]),sp=go.map(k=>`${KN[k]}<b class="v">${round(TV[g][k]*100)}%</b>`).join('　'),c=round((1-COV[g])*100);return`<b>${GNAME[g]}</b>${go.length?`<p>行军快慢　${sp}</p>`:''}${no.length?`<p class="b">${no.map(k=>KN[k]).join('、')}过不去</p>`:''}${c>4?`<p class="g">挡住 ${c}% 的枪弹箭矢</p>`:''}${LT[g]?`<p>${LT[g]}</p>`:''}`}
// 部队卡片上的一句：脚下是什么地方
export const foot_=u=>u.hid?(u.gc===1?'藏在树林里，敌人走近了才看得见':'藏在高庄稼里，敌人走近了才看得见'):({1:'在树林里：走得慢，挡枪弹',2:'在灌木丛里',3:'正在蹚水：走得慢，队形会散',5:'陷在沼泽里：走得慢',9:'在矮墙边：挡枪弹',10:'在乱石坡上：走得慢，挡枪弹',13:'在水田里：走得慢',14:'在疏林里',15:'在工事上：走得慢，挡枪弹'})[u.gc]||'';
const NC=8,NW=176,NO=-704,G4=350,INF=1e9;
const slab=(q,x0,z0,x1,z1,e=0)=>{const a=x0-q.x,b=z0-q.z,ux=q.c*a-q.s*b,uz=q.s*a+q.c*b,p=x1-q.x,r=z1-q.z,vx=q.c*p-q.s*r-ux,vz=q.s*p+q.c*r-uz;let t0=0,t1=1;for(const[o,v,h]of[[ux,vx,q.w+e],[uz,vz,q.d+e]]){if(abs(v)<1e-9){if(abs(o)>h)return false}else{let m=(-h-o)/v,n=(h-o)/v;if(m>n)[m,n]=[n,m];t0=max(t0,m);t1=min(t1,n);if(t0>t1)return false}}return true};
// ---------- 寻路底图 ----------
export function prep(W){if(W.nv)return W.nv;const g=W.gc,N={c:[],hz:new Uint8Array(88*88),bar:new Uint8Array(G4*G4),flee:{}};W.nv=N;
 const hz=(x,z,r)=>{for(let b=max(0,floor((z-r+704)/16));b<=min(87,floor((z+r+704)/16));b++)for(let a=max(0,floor((x-r+704)/16));a<=min(87,floor((x+r+704)/16));a++)N.hz[b*88+a]=1};
 for(const q of W.bx){hz(q.x,q.z,q.r+20);if(!q.bar)continue;const r=q.r+3;for(let j=max(0,(q.z-r+700)>>2);j<=min(G4-1,(q.z+r+700)>>2);j++)for(let i=max(0,(q.x-r+700)>>2);i<=min(G4-1,(q.x+r+700)>>2);i++){const x=-698+4*i-q.x,z=-698+4*j-q.z;if(abs(q.c*x-q.s*z)<q.w+3&&abs(q.s*x+q.c*z)<q.d+3)N.bar[j*G4+i]=1}}
 for(let j=0;j<G4;j+=2)for(let i=0;i<G4;i+=2)if(g[j*G4+i]===4)hz(-698+4*i,-698+4*j,24);
 // 要收窄了才过得去的地方：桥、深河上的渡口、城门
 const P=N.pas=[];for(const b of W.bd)P.push({x:b.x,z:b.z,nx:b.nx,nz:b.nz,L:b.L+5,w:b.w,k:'桥'});for(const f of W.fd)if(f.r.deep)P.push({x:f.x,z:f.z,nx:f.nx,nz:f.nz,L:f.r.hw*1.2+7,w:f.w-6,k:'渡口'});
 const E=[];for(const l of W.wl)if(l.k==='c'||l.k==='p'){const a=l.pt(0),b=l.pt(l.len);E.push([a[0],a[1],l,-a[2],-a[3]],[b[0],b[1],l,b[2],b[3]])}
 for(let i=0;i<E.length;i++){let b=null,bd=70;for(let j=0;j<E.length;j++){if(E[j][2]===E[i][2]||E[j][2].k!==E[i][2].k)continue;const d=hyp(E[i][0]-E[j][0],E[i][1]-E[j][1]),f=((E[j][0]-E[i][0])*E[i][3]+(E[j][1]-E[i][1])*E[i][4])/d;if(d<bd&&d>5&&f>.6){bd=d;b=j}}if(b!==null&&b>i){const dx=(E[b][0]-E[i][0])/bd,dz=(E[b][1]-E[i][1])/bd;const x=(E[i][0]+E[b][0])/2,z=(E[i][1]+E[b][1])/2,G=W.hs.find(h=>h.k==='gate'&&hyp(h.x-x,h.z-z)<12);if(G&&!G.gone)P.push({x:G.x,z:G.z,nx:sin(G.a),nz:cos(G.a),L:G.d/2+6,w:gapW(G)-.7,k:'门',g:1});else P.push({x,z,nx:-dz,nz:dx,L:(E[i][2].w||3)/2+7,w:bd-(G?1:4),k:'门',g:G?1:0})}}
 breach(W,P);return N}
// 城墙轰开的缺口：相邻几段连着塌的并成一个
function breach(W,P){let B=[];for(const h of W.hs){if(h.k!=='cwall'||!h.gone&&!h.dm?.dn)continue;const c=cos(h.a),s=sin(h.a),w=h.w/2-.3;for(const[a,b]of h.gone?[[-w,w]]:h.dm.dn)B.push({a:[h.x+c*max(a,-w),h.z-s*max(a,-w)],b:[h.x+c*min(b,w),h.z-s*min(b,w)],d:h.d})}
 for(let m=1;m;){m=0;for(let i=0;i<B.length&&!m;i++)for(let j=0;j<B.length;j++)if(i!==j&&hyp(B[i].b[0]-B[j].a[0],B[i].b[1]-B[j].a[1])<1.4){B[i].b=B[j].b;B.splice(j,1);m=1;break}}
 for(const e of B){const dx=e.b[0]-e.a[0],dz=e.b[1]-e.a[1],l=hyp(dx,dz);if(l<3.6)continue;P.push({x:(e.a[0]+e.b[0])/2,z:(e.a[1]+e.b[1])/2,nx:-dz/l,nz:dx/l,L:e.d/2+6,w:l-1,k:'缺口',g:1})}}
// 墙塌了以后重排寻路。正在过门的部队手里还拿着旧的那一条，所以同一处沿用原来的对象
export function reprep(W){const o=W.nv?.pas||[];W.nv=null;const N=prep(W);N.pas=N.pas.map(p=>{const q=o.find(q=>q.k===p.k&&hyp(q.x-p.x,q.z-p.z)<1.5);return q?Object.assign(q,p):p});return N}
// 每个兵种一张过路费：1/速度，过不去是 INF
function costs(W,k){const N=prep(W);if(N.c[k])return N.c[k];const C=N.c[k]=new Float32Array(NW*NW).fill(INF),g=W.gc,Y=W.gy;for(let j=0;j<NW;j++)for(let i=0;i<NW;i++){const x=NO+8*i+4,z=NO+8*j+4;if(max(abs(x),abs(z))>646)continue;let s=0,n=0,bad=0,rd=0;for(const b of[2*j-1,2*j])for(const a of[2*i-1,2*i]){if(a<0||b<0||a>=G4||b>=G4)continue;const c=g[b*G4+a],v=TV[c][k];if(c===6||c===7&&!W.wet(-698+4*a,-698+4*b))rd=1;if(!v)bad++;else{s+=1/v;n++}}if(bad&&!rd)continue;if(!n)continue;const sl=hyp(W.h_(x+5,z)-W.h_(x-5,z),W.h_(x,z+5)-W.h_(x,z-5))/10;C[j*NW+i]=(rd&&bad?1.1:s/n)*(1+max(0,sl-.12)*3)}
 const C0=C.slice();
 for(const q of W.bx){const e=q.bar?3.2:k>2?3:1.5,r=q.r+e+6;for(let j=max(0,floor((q.z-r-NO)/8));j<=min(NW-1,floor((q.z+r-NO)/8));j++)for(let i=max(0,floor((q.x-r-NO)/8));i<=min(NW-1,floor((q.x+r-NO)/8));i++){const x=NO+8*i+4-q.x,z=NO+8*j+4-q.z,a=abs(q.c*x-q.s*z)-q.w,b=abs(q.s*x+q.c*z)-q.d;if(max(a,b)<e)C[j*NW+i]=q.bar||k>2?INF:C[j*NW+i]+2.5}}
 for(const f of W.fts)for(let j=0;j<NW;j++)for(let i=0;i<NW;i++){const d=max(abs(NO+8*i+4-f.x)-f.w/2,abs(NO+8*j+4-f.z)-f.d/2);if(d<3)C[j*NW+i]=INF}
 // 门洞、缺口比一格还窄：沿着中线把路打通
 for(const p of N.pas)if(p.g)for(let t=-p.L;t<=p.L;t+=2)for(let v=-min(p.w/2-1,30);v<=p.w/2-1&&v<=30;v+=2){const q=ci(p.x+p.nx*t+p.nz*v,p.z+p.nz*t-p.nx*v);if(C[q]>=INF&&C0[q]<INF)C[q]=C0[q]*(p.k==='缺口'?k>2?3.2:1.8:1.2)}
 // 贴着水边、墙根走贵一点
 const D=C.slice();for(let j=1;j<NW-1;j++)for(let i=1;i<NW-1;i++){const q=j*NW+i;if(D[q]>=INF)continue;let b=0;for(const o of[-1,1,-NW,NW])if(D[q+o]>=INF)b++;if(b&&b<3)C[q]*=1.35}
 return C}
const ci=(x,z)=>clamp(floor((z-NO)/8),0,NW-1)*NW+clamp(floor((x-NO)/8),0,NW-1),cx_=q=>NO+8*(q%NW)+4,cz_=q=>NO+8*(q/NW|0)+4;
const seg=(C,x0,z0,x1,z1)=>{const d=hyp(x1-x0,z1-z0),n=max(1,Math.ceil(d/4));let s=0;for(let i=0;i<=n;i++){const c=C[ci(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n)];if(c>=INF){if(i&&i<n)return INF;s+=3;continue}s+=c}return s/(n+1)*d};
const g_=new Float32Array(NW*NW),fr=new Int32Array(NW*NW),sp=new Uint32Array(NW*NW),cl=new Uint8Array(NW*NW);let st=0;
const HQ=new Int32Array(NW*NW*4),HF=new Float32Array(NW*NW*4);let hn=0;
const push=(q,f)=>{let i=hn++;while(i){const p=(i-1)>>1;if(HF[p]<=f)break;HF[i]=HF[p];HQ[i]=HQ[p];i=p}HF[i]=f;HQ[i]=q},pop=()=>{const r=HQ[0],f=HF[--hn],q=HQ[hn];let i=0;for(;;){let c=2*i+1;if(c>=hn)break;if(c+1<hn&&HF[c+1]<HF[c])c++;if(HF[c]>=f)break;HF[i]=HF[c];HQ[i]=HQ[c];i=c}HF[i]=f;HQ[i]=q;return r};
const NB=[[-1,8],[1,8],[-NW,8],[NW,8],[-NW-1,11.31],[-NW+1,11.31],[NW-1,11.31],[NW+1,11.31]];
// 离得最近的能站的地方
export function snap(W,x,z,k=0,R=26){const C=costs(W,k);if(C[ci(x,z)]<INF)return[x,z];let b=null,bd=1e9;const i0=floor((x-NO)/8),j0=floor((z-NO)/8);for(let r=1;r<=R;r++){for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){if(max(abs(i-i0),abs(j-j0))!==r||i<0||j<0||i>=NW||j>=NW)continue;if(C[j*NW+i]>=INF)continue;const X=clamp(x,NO+8*i+1,NO+8*i+7),Z=clamp(z,NO+8*j+1,NO+8*j+7),d=hyp(X-x,Z-z);if(d<bd){bd=d;b=[X,Z]}}if(b&&bd<=r*8)return b}return b||[x,z]}
// 从一处走到另一处：返回路点，过桥过门的路点带着宽度
export function route(W,x0,z0,x1,z1,k){const N=prep(W),C=costs(W,k),A=snap(W,x0,z0,k),B=snap(W,x1,z1,k);const D=hyp(B[0]-A[0],B[1]-A[1]),pre=hyp(A[0]-x0,A[1]-z0)>3?[A]:[];const dir=seg(C,A[0],A[1],B[0],B[1]);let L;
 if(D<10||dir<INF&&dir<D*1.12)L=[A,B];
 else{const s=ci(...A),t=ci(...B),tx=cx_(t),tz=cz_(t);st++;hn=0;g_[s]=0;sp[s]=st;cl[s]=0;fr[s]=-1;const h=q=>hyp(cx_(q)-tx,cz_(q)-tz)*.93;push(s,h(s));let best=s,bh=h(s),ok=false;while(hn){const q=pop();if(sp[q]===st&&cl[q])continue;cl[q]=1;if(q===t){ok=true;break}const hq=h(q);if(hq<bh){bh=hq;best=q}for(let e=0;e<8;e++){const o=q+NB[e][0];if(o<0||o>=NW*NW||C[o]>=INF)continue;if(e>3){const a=e===4||e===6?-1:1,b=e<6?-NW:NW;if(C[q+a]>=INF||C[q+b]>=INF)continue}const v=g_[q]+NB[e][1]*(C[q]+C[o])*.5;if(sp[o]===st&&g_[o]<=v)continue;if(sp[o]!==st)cl[o]=0;else if(cl[o])continue;sp[o]=st;g_[o]=v;fr[o]=q;push(o,v+h(o))}}
  const P=[];for(let q=ok?t:best;q>=0;q=fr[q])P.push([cx_(q),cz_(q),g_[q]]);P.reverse();if(ok)P[P.length-1]=[B[0],B[1],g_[t]];P[0]=[A[0],A[1],0];if(dir<INF&&ok&&dir<g_[t]*1.05)L=[A,B];
  else{// 拉直：直着走花的力气差不多就直着走
   L=[P[0]];let i=0;while(i<P.length-1){let b=i+1;for(let s=min(P.length-1,i+40);s>i+1;s--){const c=seg(C,P[i][0],P[i][1],P[s][0],P[s][1]);if(c<(P[s][2]-P[i][2])*1.05+1){b=s;break}}L.push(P[b]);i=b}}}
 // 经过桥、渡口、城门的那一段：对准中线
 let O=[L[0]];for(let i=1;i<L.length;i++){const a=O[O.length-1],b=L[i];let H=[];for(const p of N.pas){const ua=(a[0]-p.x)*p.nx+(a[1]-p.z)*p.nz,ub=(b[0]-p.x)*p.nx+(b[1]-p.z)*p.nz,va=(a[0]-p.x)*p.nz-(a[1]-p.z)*p.nx,vb=(b[0]-p.x)*p.nz-(b[1]-p.z)*p.nx;if(ua*ub>=0)continue;const v=va+(vb-va)*ua/(ua-ub);if(abs(v)>p.w/2+(p.k==='桥'?9:5))continue;H.push([abs(ua),p,ub>ua?1:-1,v])}H.sort((p,q)=>p[0]-q[0]);for(const[,p,s,v]of H){const o=p.k==='桥'?0:clamp(v,-max(0,p.w/2-14),max(0,p.w/2-14)),X=p.x+p.nz*o,Z=p.z-p.nx*o;const last=O[O.length-1];/* 已经站在桥头里面了就不往回走 */if(((last[0]-p.x)*p.nx+(last[1]-p.z)*p.nz)*s<-p.L)O.push([X-p.nx*s*p.L,Z-p.nz*s*p.L,p]);O.push([X+p.nx*s*p.L,Z+p.nz*s*p.L,0,p])}O.push(b)}
 O=O.filter((p,i)=>!i||i===O.length-1||p[2]?.w||p[3]||hyp(p[0]-O[i-1][0],p[1]-O[i-1][1])>4);
 return[...pre,...O.slice(1).map(p=>p[2]?.w||p[3]?p:[p[0],p[1]])]}
// 往家跑的方向：从自家那条边往回铺开
function flee(W,hz){const N=prep(W),K=hz>0?1:0;if(N.flee[K])return N.flee[K];const C=costs(W,0),F=new Int32Array(NW*NW).fill(-1);st++;hn=0;for(let j=0;j<NW;j++)for(let i=0;i<NW;i++){const q=j*NW+i;if(C[q]>=INF)continue;const x=cx_(q),z=cz_(q),s=hz>0?z:-z;let v=-1;if(s>636)v=0;else if(abs(x)>636)v=260+max(0,300-s);if(v<0)continue;sp[q]=st;cl[q]=0;g_[q]=v;push(q,v)}
 while(hn){const q=pop();if(cl[q])continue;cl[q]=1;for(let e=0;e<8;e++){const o=q+NB[e][0];if(o<0||o>=NW*NW||C[o]>=INF)continue;if(e>3){const a=e===4||e===6?-1:1,b=e<6?-NW:NW;if(C[q+a]>=INF||C[q+b]>=INF)continue}const v=g_[q]+NB[e][1]*(C[q]+C[o])*.5;if(sp[o]===st&&g_[o]<=v)continue;sp[o]=st;cl[o]=0;g_[o]=v;F[o]=q;push(o,v)}}return N.flee[K]=F}
// 两点之间有没有深水、城墙、栅栏隔着（房子另算）
export const clear=(W,x0,z0,x1,z1)=>{const d=hyp(x1-x0,z1-z0),n=max(1,Math.ceil(d/2.6)),B=W.nv.bar;let last=null;for(let i=1;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,a=(x+700)>>2,b=(z+700)>>2;if(a<0||b<0||a>=G4||b>=G4)continue;const c=W.gc[b*G4+a];if(c===4||c===7&&W.wet(x,z))return false;if(B[b*G4+a]){const L=W.boxes(x,z);if(L&&L!==last){last=L;for(const q of L)if(q.bar&&!q.lo&&slab(q,x0,z0,x1,z1,.2))return false}}}return true};
const bad=(W,x,z)=>{const c=W.at(x,z);return c===4||c===7&&W.wet(x,z)};
export const cls=u=>u.big==='ele'?4:u.big==='ch'?5:u.cls==='art'?3:u.hs?2:u.form==='skirm'?1:0;
const inR=(F,x,z,e)=>x>F.x0-e&&x<F.x1+e&&z>F.z0-e&&z<F.z1+e;
let VX=0,VZ=0;export const V_=()=>[VX,VZ];
export const TAC={
 tacInit(){const n=this.N;this.bk=new Float32Array(n);this.bx_=new Float32Array(n);this.bz_=new Float32Array(n);this.vt=new Int32Array(n);this.vk=new Uint8Array(n);this.vx=new Float32Array(n);this.vz=new Float32Array(n);this.own=0;this.KX=this.KZ=0;prep(this.w);for(const u of this.units)u.bc=[[u.x,u.z]]},
 nogo(x,z){const W=this.w;if(bad(W,x,z))return true;if(!this.hzd(x,z))return false;const L=W.boxes(x,z);if(L)for(const q of L){if(q.lo||!q.bar)continue;const a=x-q.x,b=z-q.z;if(abs(q.c*a-q.s*b)<q.w+.6&&abs(q.s*a+q.c*b)<q.d+.6)return true}return false},
 hzd(x,z){return this.w.nv.hz[clamp((z+704)>>4,0,87)*88+clamp((x+704)>>4,0,87)]},
 // 一支部队脚下是什么：正面五处取样
 ground(u){const W=this.w,k=cls(u),c=cos(u.dir),s=sin(u.dir),n=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];let a=0;const h=u.form==='column'||u.cls==='gen'?min(u.hw,5):u.hw;const m0=W.at(u.x,u.z);for(const q of[-.85,-.42,0,.42,.85]){let g=W.at(u.x+c*h*q,u.z-s*h*q);if(g===4||g===8)g=m0;/* 两翼悬在河面上：人其实都在桥上走 */n[g]++;a+=1/max(.1,TV[g][k])}u.gv=5/a;let b=0;for(let i=1;i<16;i++)if(n[i]>n[b])b=i;u.gc=n[1]>=3?1:b;u.gw=n[1]/5;const g0=W.at(u.x,u.z);u.g0=g0;
  // 藏在林子里、一人多高的庄稼里，又没开火：走近了才看得见
  let q=0;if(!u.hs||u.gc===1){if(n[1]>=4)q=1;else if(u.cls!=='art'&&!u.hs&&(n[1]||W.cropAt(u.x,u.z)>1.38)){let m=0;for(const e of[-.8,0,.8])if(W.cropAt(u.x+c*h*e,u.z-s*h*e)>1.38||W.at(u.x+c*h*e,u.z-s*h*e)===1)m++;if(m===3)q=2}}u.hid=q&&u.state==='ok'&&u.engaged<=0&&this.t-(u.shT??-99)>7&&!u.charge?(q===1?70:85)*(u.speed>.4?1.7:1):0},
 // ---------- 路 ----------
 way(u,gx,gz){const p=u.ap,d=hyp(gx-u.x,gz-u.z);if(!p||hyp(p.x-gx,p.z-gz)>max(10,d*.18)||this.t-p.t>7||!p.P.length)u.ap={x:gx,z:gz,t:this.t+this.r(),P:route(this.w,u.x,u.z,gx,gz,cls(u))};const P=u.ap.P;while(P.length>1&&hyp(P[0][0]-u.x,P[0][1]-u.z)<(P[0][2]?.w||P[0][3]?2.5:8)){const q=P.shift();if(q[3])u.pox=[u.x,u.z]}this.narrow(u,P);return P.length>1?[P[0][0],P[0][1],0]:[gx,gz,1]},
 // 前头是桥、门、渡口：先收成窄纵队，过完了再展开
 narrow(u,P){const n=P?.[0]?.[2]?.w?P[0]:P?.[0]?.[3]?P[0]:P?.[1]?.[2]?.w&&hyp(P[0][0]-u.x,P[0][1]-u.z)<25?P[1]:null,p=n&&(n[2]?.w?n[2]:n[3]);if(p&&!u.sqz&&hyp(p.x-u.x,p.z-u.z)<p.L+34+u.hd){const sx=u.big==='ele'?7:u.big?5.4:u.hs?1.55:.78,F=max(u.big?1:3,floor((p.w-.5)/sx));if(u.cls!=='art'&&u.cls!=='gen'&&u.hw*2>p.w-.5&&u.form!=='garrison'&&u.engaged<=0){const f=u.form,q=u.files;u.sqz={f,q,p};u.form='column';u.files=u.cls==='inf'?min(F,this.defFiles(u,'column')):min(F,max(3,q));u.still=0;this.layout(u);this.assign(u);this.call(u)}}
  if(u.sqz&&(!p||p!==u.sqz.p)){const z=u.sqz.p,s=abs((u.x-z.x)*z.nx+(u.z-z.z)*z.nz);if(!p&&(s>z.L+u.hd+3||!P&&(u.still>3||u.engaged>0)&&s>z.L-3)){const{f,q}=u.sqz;u.sqz=null;u.form=f==='square'||f==='garrison'?'line':f;u.files=min(q,max(3,u.n));this.layout(u);this.assign(u);this.call(u);u.dis=max(u.dis,1)}}},
 // 电脑把两支部队派到同一块地上：后来的让到旁边或后面的空地。返回 null 不用让，1 已经让好了站着，[x,z] 让到这儿
 room(u,o){if(u.big||u.cls==='gen')return null;const L=u.form==='column'&&u.cls!=='art'?u.n*(u.hs?1.55:.78)/(u.hs?4:6):u.hw,dir=o.dir??atan2(o.x-u.x,o.z-u.z),c=cos(dir),s=sin(dir),E=[];for(const e of this.units){if(e===u||e.side!==u.side||e.n<1||e.state!=='ok'||e.wait||e.form==='garrison'||e.cls==='gen'||e.order.t==='attack')continue;const m=e.order.t==='move',X=m?e.order.px??e.order.x:e.x,Z=m?e.order.pz??e.order.z:e.z,d=hyp(X-o.x,Z-o.z);if(d<140)E.push([X,Z,abs(cos(wrap(e.dir-dir)))>.7?[e.hw,e.hd]:[e.hd,e.hw]])}
  const free=(x,z)=>{for(const[X,Z,[w,h]]of E){const a=abs(c*(X-x)-s*(Z-z)),b=abs(s*(X-x)+c*(Z-z)),l=min(w,L);if(b<h+u.hd+.5&&a<w+L-l*.45)return false}return true};
  if(free(o.x,o.z)){u.yl=null;return null}const y=u.yl;if(y&&u.order.t==='hold'&&hyp(y[0]-o.x,y[1]-o.z)<9&&hyp(u.x-y[2],u.z-y[3])<5){u.want=dir;return 1}
  if(y&&hyp(y[0]-o.x,y[1]-o.z)<9&&free(y[2],y[3]))return[y[2],y[3]];
  for(let r=1;r<9;r++)for(const[a,b]of[[0,-1],[-1,0],[1,0],[-1,-1],[1,-1]]){const x=clamp(o.x+c*a*r*(L*.7+4)+s*b*r*(u.hd*2+7),-585,585),z=clamp(o.z-s*a*r*(L*.7+4)+c*b*r*(u.hd*2+7),-590,590);if(!free(x,z))continue;const p=snap(this.w,x,z,cls(u));if(hyp(p[0]-x,p[1]-z)>5||!clear(this.w,o.x,o.z,p[0],p[1]))continue;if(this.forts.some(F=>inR(F,p[0],p[1],min(L,12))))continue;u.yl=[o.x,o.z,p[0],p[1]];return p}return null},
 crumb(u){const B=u.bc??=[[u.x,u.z]],l=B[B.length-1];if(hyp(l[0]-u.x,l[1]-u.z)>5){B.push([u.x,u.z]);if(B.length>90)B.splice(0,20)}},
 // 一个人（一门炮、一头象）怎么走到自己的位置：直走 false；要绕 true，下一步在 VX VZ
 via(u,i,x,z,tx,tz,o){const t=this.tick,g=i<0;if(!g){if(this.vt[i]>t){if(!this.vk[i])return false;VX=this.vx[i];VZ=this.vz[i];return hyp(VX-x,VZ-z)>1.1||(this.vt[i]=0,true)}}else if(o.vt>t){if(!o.vk)return false;VX=o.vx;VZ=o.vz;return true}
  const save=(k,X,Z,w)=>{VX=X;VZ=Z;if(g){o.vt=t+w;o.vk=k;o.vx=X;o.vz=Z}else{this.vt[i]=t+w;this.vk[i]=k;this.vx[i]=X;this.vz[i]=Z}return!!k};
  const d=hyp(tx-x,tz-z);if(d<20&&!this.hzd(x,z))return save(0,tx,tz,5);const W=this.w,m=g||u.big?2:u.hs?.9:.55;
  const s=min(1,16/d),bx=x+(tx-x)*s,bz=z+(tz-z)*s;const far=!clear(W,x,z,tx,tz);
  if(!far){const c=this.skirt(x,z,bx,bz,tx,tz,m);return c?save(1,c[0],c[1],4):save(0,tx,tz,3+(i&3))}
  // 顺着队伍走过的路追上去：找最新的、看得见的脚印
  const B=u.bc;let r=null;if(B)for(let q=B.length-1,n=0;q>=0&&n<46;q-=q>B.length-12?1:2,n++){const b=B[q];if(hyp(b[0]-x,b[1]-z)<1.6&&q<B.length-1)continue;if(clear(W,x,z,b[0],b[1])){r=b;break}}
  if(r){const a=atan2(r[0]-x,r[1]-z),e=g?0:clamp((this.rnd[i]-.5)*5,-2.2,2.2);let X=r[0]+cos(a)*e,Z=r[1]-sin(a)*e;if(bad(W,X,Z)){X=r[0];Z=r[1]}const k=min(1,16/hyp(X-x,Z-z)),c=this.skirt(x,z,x+(X-x)*k,z+(Z-z)*k,X,Z,m);return c?save(1,c[0],c[1],4):save(1,X,Z,6)}
  if(this.own<4){this.own++;const P=route(W,x,z,tx,tz,g?3:cls(u)),p=P[0]||[tx,tz];return save(1,p[0],p[1],hyp(p[0]-x,p[1]-z)>14?22:8)}
  return save(0,tx,tz,2)},
 // 被房子挡着：先走到能看见目的地的墙角
 skirt(x,z,bx,bz,tx,tz,m){const W=this.w;let H=null;for(const f of[0,.5,1]){const L=W.boxes(x+(bx-x)*f,z+(bz-z)*f);if(L)for(const q of L)if(!q.lo&&slab(q,x,z,bx,bz,m*.7)){const a=x-q.x,b=z-q.z;/* 已经贴在墙上：允许沿着墙走 */if(!H||hyp(a,b)<hyp(x-H.x,z-H.z))H=q}if(H)break}if(!H)return null;const q=H,a=x-q.x,b=z-q.z,ux=q.c*a-q.s*b,uz=q.s*a+q.c*b,p=tx-q.x,r=tz-q.z,vx=q.c*p-q.s*r,vz=q.s*p+q.c*r,w=q.w+m+.5,d=q.d+m+.5;let bd=1e9,B=null;for(const s of[1,-1])for(const e of[1,-1]){const X=s*w,Z=e*d,l=hyp(X-ux,Z-uz);if(l<.9)continue;const mx=(X+ux)/2,mz=(Z+uz)/2,cr=abs(mx)<q.w+m*.6&&abs(mz)<q.d+m*.6?200:0,c2=abs((X+vx)/2)<q.w&&abs((Z+vz)/2)<q.d?12:0,D=l+hyp(X-vx,Z-vz)+cr+c2;if(D<bd){bd=D;B=[X,Z]}}return B&&[q.x+q.c*B[0]+q.s*B[1],q.z-q.s*B[0]+q.c*B[1]]},
 // 走了一步：不许进深水、不许穿墙、不许踩进树干。结果在 KX KZ，返回有没有被挡
 keep(ox,oz,nx,nz,r,tr=1){const W=this.w;let h=0;const c=W.at(nx,nz);if((c===4||c===7)&&bad(W,nx,nz)&&!bad(W,ox,oz)){h=1;if(!bad(W,nx,oz))nz=oz;else if(!bad(W,ox,nz))nx=ox;else{nx=ox;nz=oz}}else if((c===4||c===7)&&bad(W,ox,oz)){/* 已经掉在深水里：往最近的岸边爬 */h=1;let b=null,bd=1e9;for(let r=4;r<=44&&!b;r+=4)for(let q=0;q<16;q++){const X=ox+cos(q*.3927)*r,Z=oz+sin(q*.3927)*r;if(!bad(W,X,Z)){b=[X,Z];break}}if(b){const l=hyp(b[0]-ox,b[1]-oz)||1;nx=ox+(b[0]-ox)/l*.13;nz=oz+(b[1]-oz)/l*.13}}
  if(this.hzd(nx,nz)){const L=W.boxes(nx,nz);if(L)for(const q of L){if(q.lo)continue;const a=nx-q.x,b=nz-q.z,ux=q.c*a-q.s*b,uz=q.s*a+q.c*b,ex=q.w+r-abs(ux),ez=q.d+r-abs(uz);if(ex<=0||ez<=0)continue;h=2;let X=ux,Z=uz;if(ex<ez)X=(ux<0?-1:1)*(q.w+r);else Z=(uz<0?-1:1)*(q.d+r);nx=q.x+q.c*X+q.s*Z;nz=q.z-q.s*X+q.c*Z}}
  if(tr&&(c===1||c===14||c===0||c===2)){const k=W.th,R=r*.75;const a0=(nx-.8+700)>>2,a1=(nx+.8+700)>>2,b0=(nz-.8+700)>>2,b1=(nz+.8+700)>>2;for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){if(a<0||b<0||a>=G4||b>=G4)continue;for(let j=k[b*G4+a];j>=0;j=W.tn[j]){const x=nx-W.tk[j*3],z=nz-W.tk[j*3+1],e=W.tk[j*3+2]+R,d=x*x+z*z;if(d<e*e){const l=sqrt(d)||.01;nx+=x/l*(e-l);nz+=z/l*(e-l)}}}}
  this.KX=nx;this.KZ=nz;return h},
 // 站定以后：落在水里、墙里、树干上的位置挪到后排空地上
 fit(u){const W=this.w,k=u.x.toFixed(1)+u.z.toFixed(1)+u.dir.toFixed(2)+u.form+u.slots.length+u.files;if(u.fk===k)return;u.fk=k;if(u.form==='garrison'||u.guns||u.form==='square')return;const S=u.slots,r=u.big?1.9:u.hs?.8:.42,B=[];const c=cos(u.dir),s=sin(u.dir),ok=(a,b)=>{const x=u.x+c*a+s*b,z=u.z-s*a+c*b;if(bad(W,x,z)||max(abs(x),abs(z))>655)return false;const h=this.keep(x,z,x,z,r,0);if(h)return false;for(const F of this.forts)if(inR(F,x,z,r))return false;return clear(W,u.x,u.z,x,z)};
  let any=this.hzd(u.x,u.z)||u.hw>14;if(!any)for(const F of this.forts)if(inR(F,u.x,u.z,40))any=1;if(any){S.forEach((p,i)=>{if(!ok(p[0],p[1]))B.push(i)});
   if(B.length&&B.length<S.length*.97){const T=S.map(p=>p.slice()),big=u.big,sx=u.big==='ele'?7:big?5.4:u.hs?1.55:u.form==='skirm'?2.6:.78,sz=u.big==='ele'?9:big?8.5:u.hs?3.1:u.form==='skirm'?4:1.05,occ=new Set,key=(a,b)=>round(a/sx)+','+round(b/sz);S.forEach((p,i)=>{if(!B.includes(i))occ.add(key(p[0],p[1]))});let zb=0;for(const p of S)zb=min(zb,p[1]);const R=[];for(let e=0;e<16&&R.length<B.length*1.2;e++)for(let q=-Math.ceil(u.hw/sx);q<=Math.ceil(u.hw/sx)&&R.length<B.length*1.4;q++){const a=q*sx,b=zb-(e+1)*sz;if(ok(a,b))R.push([a,b])}
    B.sort((a,b)=>S[a][3]-S[b][3]);const lim=S.reduce((m,p)=>max(m,p[3]),0);for(const i of B){let b=-1,bd=1e9;for(let q=0;q<R.length;q++){if(!R[q])continue;const d=hyp(R[q][0]-S[i][0],(R[q][1]-S[i][1])*.8);if(d<bd){bd=d;b=q}}if(b<0){T[i]=[T[i][0]*.2,T[i][1]*.2-2,T[i][2],lim+1];continue}T[i]=[R[b][0],R[b][1],T[i][2],lim+1];R[b]=null}u.slots=T}}
  // 树干
  if(!u.big&&(u.gc===1||u.gc===14||u.gw>0)){const T=u.slots.map(p=>p.slice());let n=0;for(const p of T){const x=u.x+c*p[0]+s*p[1],z=u.z-s*p[0]+c*p[1];this.keep(x,z,x,z,u.hs?1:.75);const dx=this.KX-x,dz=this.KZ-z;if(abs(dx)+abs(dz)>.02){p[0]+=c*dx-s*dz;p[1]+=s*dx+c*dz;n++}}if(n)u.slots=T}},
 // 逃兵往哪跑：顺着能走的路回家
 home(x,z,hz){const F=flee(this.w,hz);let q=ci(x,z);for(let i=0;i<3&&F[q]>=0;i++)q=F[q];if(F[q]<0&&q===ci(x,z))return hz>0?0:PI;return atan2(cx_(q)-x,cz_(q)-z)},
 // ---------- 院子的门 ----------
 // 南北两边当中各有一个门。人在外、位置在里：走门；在里头就贴着墙走一圈
 yard(F,x,z,tx,tz,want){const cx=(F.x0+F.x1)/2,e=1.9,x0=F.x0+e,x1=F.x1-e,z0=F.z0+e,z1=F.z1-e,ins=inR(F,x,z,-.5),near=!ins&&abs(x-cx)<2.2&&(abs(z-F.z0)<2.6||abs(z-F.z1)<2.6);const go=(a,b)=>{VX=a;VZ=b;return true};
  if(want){if(!ins){const dn=hyp(x-cx,z-F.z0)+(z>F.z0+2?60:0),ds=hyp(x-cx,z-F.z1)+(z<F.z1-2?60:0),s=ds<dn?1:-1,g=s>0?F.z1:F.z0;if(abs(x-cx)<1.6&&(z-g)*s<3.4)return go(cx+clamp(x-cx,-1.1,1.1),g-s*2.2);const w=this.round(F,x,z,cx,g+s*2.4);return w?go(w[0],w[1]):go(cx+clamp(x-cx,-1.1,1.1),g+s*2)}
   return this.ringTo(x,z,x0,x1,z0,z1,tx,tz)?true:false}
  if(ins||near){const s=(tz-(F.z0+F.z1)/2)>=0?1:-1,g=s>0?F.z1:F.z0;if(abs(x-cx)<1.7)return go(cx+clamp(x-cx,-1.2,1.2),g+s*3);return this.ringTo(x,z,x0,x1,z0,z1,cx,g-s*1.9)?true:go(cx,g-s*1.9)}return false},
 ringTo(x,z,x0,x1,z0,z1,tx,tz){const w=x1-x0,d=z1-z0,P=2*(w+d),par=(X,Z)=>{const a=[Z-z0,x1-X,z1-Z,X-x0],b=a.indexOf(min(...a));return b===0?clamp(X-x0,0,w):b===1?w+clamp(Z-z0,0,d):b===2?w+d+clamp(x1-X,0,w):2*w+d+clamp(z1-Z,0,d)},a=par(x,z),b=par(tx,tz);let f=((b-a)%P+P)%P;const s=f<P/2?1:-1;if(s<0)f=P-f;if(f<3)return false;const C=[0,w,w+d,2*w+d,P];let n=null;for(let k=0;k<5;k++){const q=((C[k]-a)*s%P+P)%P;if(q>.6&&q<f&&(n===null||q<n[0]))n=[q,k%4]}if(!n){VX=tx;VZ=tz;return false}VX=[x0,x1,x1,x0][n[1]];VZ=[z0,z0,z1,z1][n[1]];return true},
 round(F,x,z,tx,tz){const e=1.4,L=F.x0-e,Q=F.x1+e,T=F.z0-e,B=F.z1+e;let t0=0,t1=1;for(const[p,d,l,h]of[[x,tx-x,L+.5,Q-.5],[z,tz-z,T+.5,B-.5]]){if(abs(d)<1e-6){if(p<l||p>h)return null}else{let a=(l-p)/d,b=(h-p)/d;if(a>b)[a,b]=[b,a];t0=max(t0,a);t1=min(t1,b);if(t0>=t1)return null}}let bd=1e9,bp=null;for(const c of[[L-1,T-1],[Q+1,T-1],[Q+1,B+1],[L-1,B+1]]){const a=hyp(c[0]-x,c[1]-z);if(a<1.8)continue;const mx=(c[0]+x)/2,mz=(c[1]+z)/2,cr=mx>L+.4&&mx<Q-.4&&mz>T+.4&&mz<B-.4,l=a+hyp(tx-c[0],tz-c[1])+(cr?300:0);if(l<bd){bd=l;bp=c}}return bp},
 // 院墙：外头的人进不来，里头的人只能走门出去
 fence(ox,oz,nx,nz,r=.6){for(const F of this.forts){if(!inR(F,nx,nz,r)&&!inR(F,ox,oz,-.3))continue;const cx=(F.x0+F.x1)/2;if(abs(nx-cx)<1.9&&(abs(nz-F.z0)<3||abs(nz-F.z1)<3))continue;if(inR(F,ox,oz,-.3)){nx=clamp(nx,F.x0+.55,F.x1-.55);nz=clamp(nz,F.z0+.55,F.z1-.55)}else if(inR(F,nx,nz,r)){const a=[nx-F.x0+r,F.x1+r-nx,nz-F.z0+r,F.z1+r-nz],b=a.indexOf(min(...a));if(b===0)nx=F.x0-r;else if(b===1)nx=F.x1+r;else if(b===2)nz=F.z0-r;else nz=F.z1+r}}this.KX=nx;this.KZ=nz},
 // ---------- 打 ----------
 cov(j){return COV[this.w.at(this.x[j],this.z[j])]},
 // 地形对白刃的影响：攻的一方脚下、守的一方身前
 mel(u,i,e,f){const a=this.w.at(this.x[i],this.z[i]),b=this.w.at(this.x[f],this.z[f]);let k=1;if(a===3||a===5||a===13)k*=b===a?.9:.72;if(a===1){if(u.hs)k*=.6;else if(u.pk)k*=.6;else if(u.sp)k*=.85}if(u.big==='ch'&&a!==0&&a!==6)k*=.7;if(b===9&&a!==9)k*=.82;else if(b===15&&a!==15)k*=.72;if(a===12)k*=.9;return k},
 // 冲锋的气势过林子、趟水、撞上工事就散了
 dash(u,e){const a=u.g0??0,b=this.w.at(e.x,e.z),cav=u.hs||u.big==='ch';let k=1;if(b===1||a===1)k*=cav?.42:.8;else if(b===14||b===2)k*=cav?.8:.95;if(a===3||a===5||a===13)k*=.5;const c=this.w.at(e.x+sin(e.dir)*(e.hd+2),e.z+cos(e.dir)*(e.hd+2)),w=b===15||c===15?15:b===9||c===9?9:0;if(w)k*=w===15?(cav?.28:.62):(cav?.5:.8);return k}
};
// 从一点出发走得到的格子
export function reach(W,x,z,k=0){const C=costs(W,k),M=new Uint8Array(NW*NW),[a,b]=snap(W,x,z,k),Q=[ci(a,b)];M[Q[0]]=1;while(Q.length){const q=Q.pop();for(const d of[-1,1,-NW,NW]){const o=q+d;if(o<0||o>=NW*NW||M[o]||C[o]>=INF)continue;M[o]=1;Q.push(o)}}return{has:(x,z)=>M[ci(x,z)]===1,M}}
export const price=(W,x,z,k=0)=>costs(W,k)[ci(x,z)];
