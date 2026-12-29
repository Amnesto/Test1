// 一战的找路：4 米一格的 A*，人、履带车、轮式车、推炮各一张过路费；人还可以走战壕网
import {World} from './sim.js';import {TV} from './tac.js';
const {abs,min,max,hypot,floor,ceil,sqrt,sin,cos}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x;
const N=300,O=-600,INF=1e9;
// 类别：0 人 1 大坦克（越得过宽壕）2 小坦克 3 装甲车 4 推着的炮
const VT=[[1,0,0,0,0,.42],[.74,0,0,0,.4],[.9,.85,.8,.35,.7],[.5,.55,.5,.2,.35],[0,0,0,0,0],[.5,.38,.36,.12,.2],[1.06,1.05,1.05,1.9,1.3],[1,.8,1,1,1],[0,0,0,0,0],[.5,.8,.7,.15,.25],[.66,.62,.55,.15,.25],[1,1,1,1,1],[.8,.7,.8,.5,.6],[.68,.4,.4,.2,.3],[.95,.45,.4,.3,.6],[.3,.5,.4,.1,.12]];
VT[0]=[1,1,1,.55,1];
const k0=v=>.8;
export class Nav{
 constructor(W){this.W=W;this.c=[0,1,2,3,4].map(k=>{const C=new Float32Array(N*N);return C});for(let q=0;q<N*N;q++)this.cell(q%N,q/N|0);this.g=new Float32Array(N*N);this.fr=new Int32Array(N*N);this.sp=new Uint32Array(N*N);this.cl=new Uint32Array(N*N);this.st=0;this.HQ=new Int32Array(N*N*4);this.HF=new Float32Array(N*N*4);this.graph()}
 cell(i,j){const W=this.W,x=O+4*i+2,z=O+4*j+2,q=j*N+i,g=W.at(x,z),ch=W.sf.ch[((z+700)>>2)*350+((x+700)>>2)],P=World.prototype.y,sl=hypot(P.call(W,x+3,z)-P.call(W,x-3,z),P.call(W,x,z+3)-P.call(W,x,z-3))/6;let wr=0;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])if(W.wired(x+a,z+b))wr++;
  /* 壕沟：取这一格最深处 */let dp=0;if(W.dm[((z+700)>>2)*350+((x+700)>>2)]){for(const a of[-1.5,-.5,.5,1.5])for(const b of[-1.5,-.5,.5,1.5])dp=min(dp,W.dt(x+a,z+b))}const tr=dp<-1.3&&W.inTr(x,z,3.2),edge=max(abs(x),abs(z))>592;
  let box=0,ru=0;if(this.wk)for(const v of this.wk){const c=cos(v.a),s=sin(v.a),a=x-v.x,b=z-v.z,e=k0(v);if(abs(c*a-s*b)<v.w/2+e&&abs(s*a+c*b)<v.l/2+e)box=1}const L=W.boxes(x,z);if(L)for(const b of L){const e=.4;if(W.inb(b,x,z,2.6)){if(b.hs?.[0]?.ru)ru=1;else box=1}else if(W.inb(b,x,z,e+3.4))box=max(box,.4)}
  for(let k=0;k<5;k++){let v=VT[g]?.[k]??1;if(g===8)v=1;/* 房子按盒子算 */if(k&&g===1&&ch>.5)v=.45;if(!v||edge){this.c[k][q]=INF;continue}let c=1/v*(1+max(0,sl-.12)*(k?5:3)+(sl>.55&&k?8:0));if(k===3&&g!==6&&g!==7)c*=1+ch*2.4;else if(k)c*=1+ch*(k===4?1.2:.45);else c*=1+ch*.25;
   if(wr)c+=wr/4*(k===0?9:k===1?.4:k===2?1.2:k===3?40:30);if(tr)c+=k===0?.8:k===1?2.2:k===2?7:k===3?INF:14;else if(dp<-.7&&k)c+=k===1?.6:k===2?1:3;
   if(box===1)c=k===0?INF:INF;else if(box)c+=k?3:.6;if(ru)c=k===0?c+1.2:k===1?c+6:INF;if(c>1e8)c=INF;this.c[k][q]=c}}
 // 地上变了样：重算一圈
 touch(x,z,r){this.mk=null;for(let j=max(0,floor((z-r-O)/4)-1);j<=min(N-1,floor((z+r-O)/4)+1);j++)for(let i=max(0,floor((x-r-O)/4)-1);i<=min(N-1,floor((x+r-O)/4)+1);i++)this.cell(i,j)}
 idx(x,z){return clamp(floor((z-O)/4),0,N-1)*N+clamp(floor((x-O)/4),0,N-1)}
 // 整张图连成一片的那块地（最大的一片）：四面被楼围死的院子不在里头
 main(k){const M=this.mk??={};if(M[k])return M[k];const C=this.c[k],L=new Int32Array(N*N),Q=new Int32Array(N*N);let n=0,bn=0,bl=0;for(let s=0;s<N*N;s++){if(L[s]||C[s]>=INF)continue;let h=0,t=0;L[s]=++n;Q[t++]=s;while(h<t){const q=Q[h++],i=q%N,j=q/N|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b;if(I<0||J<0||I>=N||J>=N)continue;const e=J*N+I;if(!L[e]&&C[e]<INF){L[e]=n;Q[t++]=e}}}if(t>bn){bn=t;bl=n}}const R=new Uint8Array(N*N);for(let q=0;q<N*N;q++)R[q]=L[q]===bl?1:0;return M[k]=R}
 open(x,z,k){return this.main(k)[this.idx(x,z)]===1}
 cost(x,z,k){return this.c[k][this.idx(x,z)]}
 // 离得最近的站得住的地方
 snap(x,z,k){if(this.cost(x,z,k)<INF)return[x,z];let w=null;const i=floor((x-O)/4),j=floor((z-O)/4);for(let r=1;r<26;r++){let b=null,bd=1e9;for(let a=-r;a<=r;a++)for(const[p,q]of[[a,-r],[a,r],[-r,a],[r,a]]){const I=i+p,J=j+q;if(I<0||J<0||I>=N||J>=N||this.c[k][J*N+I]>=INF)continue;const X=O+4*I+2,Z=O+4*J+2,d=hypot(X-x,Z-z)+(this.wall(x,z,X,Z)?40:0);if(d<bd){bd=d;b=[X,Z]}}if(b&&(bd<40||r>3||w)){return w&&w[1]<bd?w[0]:b}if(b&&(!w||bd<w[1]))w=[b,bd]}return w?w[0]:[x,z]}
 // 两点中间隔着墙没有
 wall(x0,z0,x1,z1){const W=this.W,n=ceil(hypot(x1-x0,z1-z0)/.4);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n,L=W.boxes(x,z);if(L)for(const b of L)if(!b.thin&&!b.hs?.[0]?.ru&&W.inb(b,x,z,.02))return true}return false}
 seg(k,x0,z0,x1,z1){const C=this.c[k],d=hypot(x1-x0,z1-z0),n=max(1,ceil(d/2));let s=0;for(let i=0;i<=n;i++){const c=C[this.idx(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n)];if(c>=INF)return INF;s+=c}return s/(n+1)*d}
 // 绕开危险：dg(x,z) 额外的过路费
 path(x0,z0,x1,z1,k,dg){const C=this.c[k],a=this.snap(x0,z0,k),b=this.snap(x1,z1,k),S=this.idx(a[0],a[1]),E=this.idx(b[0],b[1]);if(S===E||!dg&&this.seg(k,a[0],a[1],b[0],b[1])<hypot(a[0]-b[0],a[1]-b[1])*1.25)return[[x1,z1]];const st=++this.st,{g,fr,sp,cl,HQ,HF}=this;let hn=0;const ex=E%N,ez=E/N|0,H=q=>{const u=abs(q%N-ex),v=abs((q/N|0)-ez);return(u>v?u+.4142*v:v+.4142*u)*4*.95},push=(q,f)=>{let i=hn++;while(i){const p=(i-1)>>1;if(HF[p]<=f)break;HF[i]=HF[p];HQ[i]=HQ[p];i=p}HF[i]=f;HQ[i]=q},pop=()=>{const r=HQ[0],f=HF[--hn],q=HQ[hn];let i=0;for(;;){let c=2*i+1;if(c>=hn)break;if(c+1<hn&&HF[c+1]<HF[c])c++;if(HF[c]>=f)break;HF[i]=HF[c];HQ[i]=HQ[c];i=c}HF[i]=f;HQ[i]=q;return r};
  g[S]=0;sp[S]=st;fr[S]=-1;push(S,H(S));let ok=0,bq=S,bh=H(S);while(hn){const q=pop();if(q===E){ok=1;break}if(cl[q]===st)continue;cl[q]=st;const qi=q%N,qj=q/N|0,cq=C[q],h=H(q);if(h<bh){bh=h;bq=q}for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(!u&&!v)continue;const i=qi+u,j=qj+v;if(i<0||j<0||i>=N||j>=N)continue;const n=j*N+i,c=C[n];if(c>=INF||cl[n]===st)continue;if(u&&v&&(C[q+u]>=INF||C[q+v*N]>=INF))continue;const w=(cq+c)*.5*(u&&v?5.657:4)*(dg?dg(O+4*i+2,O+4*j+2):1),t=g[q]+w;if(sp[n]===st&&g[n]<=t)continue;sp[n]=st;g[n]=t;fr[n]=q;push(n,t+H(n))}}
  let q=ok?E:bq;const P=[];while(q>=0){P.push([O+4*(q%N)+2,O+4*(q/N|0)+2]);q=fr[q]}P.reverse();if(ok)P[P.length-1]=[b[0],b[1]];P[0]=[x0,z0];/* 拉直 */const R=[];let i=0;while(i<P.length-1){let j=min(P.length-1,i+26);for(;j>i+1;j--){let s=0;for(let m=i;m<j;m++)s+=hypot(P[m+1][0]-P[m][0],P[m+1][1]-P[m][1])*(C[this.idx(P[m+1][0],P[m+1][1])]+C[this.idx(P[m][0],P[m][1])])*.5;if(!dg&&this.seg(k,P[i][0],P[i][1],P[j][0],P[j][1])<=s*1.02+.5)break;if(dg&&j<=i+4&&this.seg(k,P[i][0],P[i][1],P[j][0],P[j][1])<=s*1.05+.5)break}R.push(P[j]);i=j}
  if(ok&&hypot(x1-b[0],z1-b[1])>.5&&k===0)R.push([x1,z1]);return R}
 // ---------- 战壕网：接口之间沿着壕走 ----------
 graph(){const W=this.W,V=this.V=[],by=this.by=W.tr.map(()=>[]);for(const j of W.jn){const n=V.length;V.push({e:[]},{e:[]});const p=W.tr[j.a].pt(j.sa),q=W.tr[j.b].pt(j.sb);Object.assign(V[n],{l:j.a,s:j.sa,x:p[0],z:p[1]});Object.assign(V[n+1],{l:j.b,s:j.sb,x:q[0],z:q[1]});V[n].e.push([n+1,1]);V[n+1].e.push([n,1]);by[j.a].push(n);by[j.b].push(n+1)}for(const L of by){L.sort((a,b)=>V[a].s-V[b].s);for(let i=1;i<L.length;i++){const d=V[L[i]].s-V[L[i-1]].s;V[L[i]].e.push([L[i-1],d]);V[L[i-1]].e.push([L[i],d])}}}
 // 从一处壕到另一处壕：返回沿途拐点，走不通返回 null
 trench(x0,z0,x1,z1,rm=3){const W=this.W,a=W.inTr(x0,z0,rm),b=W.inTr(x1,z1,rm);if(!a||!b)return null;const walk=(l,s0,s1)=>{const O=[],S=l.s,L=l.L,f=s1>s0;if(f){for(let i=0;i<S.length;i++)if(S[i]>s0+.3&&S[i]<s1-.3)O.push(L[i])}else for(let i=S.length-1;i>=0;i--)if(S[i]<s0-.3&&S[i]>s1+.3)O.push(L[i]);return O};
  if(a[0]===b[0]){const P=walk(a[0],a[1],b[1]);return{p:[...P,[x1,z1]],len:abs(a[1]-b[1])}}
  const V=this.V,D=new Map,Q=[];for(const n of this.by[a[0].id]){D.set(n,[abs(V[n].s-a[1]),-1]);Q.push(n)}let best=null,bd=1e9;const done=new Set;while(Q.length){let m=0;for(let i=1;i<Q.length;i++)if(D.get(Q[i])[0]<D.get(Q[m])[0])m=i;const n=Q.splice(m,1)[0];if(done.has(n))continue;done.add(n);const d=D.get(n)[0];if(d>=bd)break;if(V[n].l===b[0].id){const t=d+abs(V[n].s-b[1]);if(t<bd){bd=t;best=n}}for(const[q,w]of V[n].e){const t=d+w,o=D.get(q);if(!o||o[0]>t){D.set(q,[t,n]);Q.push(q)}}}
  if(best===null)return null;const C=[];let n=best;while(n>=0){C.push(n);n=D.get(n)[1]}C.reverse();let P=walk(a[0],a[1],V[C[0]].s);for(let i=0;i<C.length;i++){P.push([V[C[i]].x,V[C[i]].z]);if(i+1<C.length&&V[C[i]].l===V[C[i+1]].l)P=P.concat(walk(W.tr[V[C[i]].l],V[C[i]].s,V[C[i+1]].s))}P=P.concat(walk(b[0],V[best].s,b[1]));P.push([x1,z1]);return{p:P,len:bd}}
}
