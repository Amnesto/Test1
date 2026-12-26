// 会战模拟：纯逻辑，无画面依赖。10 次/秒。
import {KIND} from './data.js';
export const DT=.1;
export const A={idle:0,march:1,run:2,ready:3,aim:4,fire:5,reload:6,guard:7,melee:8,kneel:9,charge:10,dead:11,cheer:12,push:13,ram:14};
const PI=Math.PI,TAU=PI*2,abs=Math.abs,min=Math.min,max=Math.max,sin=Math.sin,cos=Math.cos,hyp=Math.hypot;
const V0=v=>v>.4,wrap=a=>{a%=TAU;return a>PI?a-TAU:a<-PI?a+TAU:a},clamp=(x,a,b)=>x<a?a:x>b?b:x;
export class World{ // 高程与地物
 constructor(meta,axis,h,crop){this.m=meta;this.axis=axis;this.h=h;this.n=meta.n;this.i0=meta.i0;this.crop=crop;}
 static from(meta,buf,crop){const n=meta.n,ax=new Float32Array(buf,0,n),q=new Uint16Array(buf,n*4,n*n),h=new Float32Array(n*n),k=(meta.hi-meta.lo)/65535;for(let i=0;i<n*n;i++)h[i]=meta.lo+q[i]*k;return new World(meta,ax,h,crop)}
 idx(v){const m=this.m;if(v>=-m.half&&v<m.half)return m.i0+(v+m.half)/m.step;const a=this.axis,n=this.n;if(v<=a[0])return 0;if(v>=a[n-1])return n-1.001;let l=0,r=n-1;while(r-l>1){const c=(l+r)>>1;a[c]<=v?l=c:r=c}return l+(v-a[l])/(a[r]-a[l])}
 y(x,z){const u=this.idx(x),v=this.idx(z),i=u|0,j=v|0,f=u-i,g=v-j,n=this.n,h=this.h,k=j*n+i;const a=h[k],b=h[k+1],c=h[k+n],d=h[k+n+1];return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)}
 cropAt(x,z){const i=((x+700)/4)|0,j=((z+700)/4)|0;return i<0||j<0||i>=350||j>=350?0:this.crop[j*350+i]/100}
 ohainZ(x){const L=this.m.ohain;let i=1;while(i<L.length-1&&L[i][0]<x)i++;const a=L[i-1],b=L[i];return a[1]+(b[1]-a[1])*clamp((x-a[0])/(b[0]-a[0]),0,1)}
 los(x0,z0,e0,x1,z1,e1){const d=hyp(x1-x0,z1-z0),n=max(2,min(40,d/9|0)),a=this.y(x0,z0)+e0,b=this.y(x1,z1)+e1;for(let i=1;i<n;i++){const t=i/n;if(this.y(x0+(x1-x0)*t,z0+(z1-z0)*t)>a+(b-a)*t)return false}return true}
}
export class Sim{
 constructor(world,scen,seed=1){
  this.w=world;this.sc=scen;this.t=0;this.tick=0;this.s=seed>>>0||1;this.ev=[];this.units=[];this.over=null;this.balls=[];this.arr=[];this.farmRect=scen.farm;this.farm={owner:-1,cap:0,unit:null};this.cross={owner:-1,cap:0};this.kills=[0,0];this.hold=0;
  let N=0;for(const s of scen.sides)for(const u of s.units)N+=u[2];this.N=N;
  const F=()=>new Float32Array(N),I=()=>new Int32Array(N);
  Object.assign(this,{x:F(),z:F(),px:F(),pz:F(),dir:F(),pdir:F(),v:F(),alive:new Uint8Array(N),un:new Int16Array(N),slot:I(),st:new Uint8Array(N),t0:F(),tm:F(),load:new Uint8Array(N),sw:F(),foe:I(),rnd:F(),fall:new Uint8Array(N),spd:F(),mo:new Uint8Array(N),wt:F(),tw:F(),ng:F(),jx:F(),jz:F(),pc:F(),dl:F()/*听到口令、起步的时刻*/});this.foe.fill(-1);
  let o=0;scen.sides.forEach((s,si)=>s.units.forEach(d=>{const k=KIND[d[0]],n=d[2];const u={id:this.units.length,side:si,kind:d[0],k,cls:k.cls,hs:k.cls==='cav'||k.cls==='gen'&&!k.walk/*骑马*/,pk:!!k.pike/*长枪*/,sp:!!k.spear/*矛阵*/,ha:k.cls==='cav'&&!!k.range/*骑射*/,name:d[1],o,n0:n,n,x:d[3],z:d[4],dir:d[5],form:d[6],files:0,ranks:0,order:{t:'hold'},gait:0,run:false,will:true,volley:false,charge:false,morale:k.mor,state:'ok',fat:0,ammo:k.cls==='art'?48:60,loss:0,recent:0,fire:0,still:9,dis:0,engaged:0,tgt:null,tgtT:0,seen:9,slots:[],lastHit:-99,routT:0,kills:0,speed:0,chargeT:0,vT:0,guns:null,path:null,faceT:null,shock:0,cd:0};
   if(d[7]==1&&d[6]==='garrison'){this.farm.owner=si;this.farm.unit=u}
   this.units.push(u);u.files=this.defFiles(u,u.form);
   if(u.cls==='art'){const g=n/6;u.guns=[];for(let i=0;i<g;i++)u.guns.push({x:0,z:0,px:0,pz:0,dir:u.dir,pdir:u.dir,tm:4+this.r()*8,t0:-99,st:0,crew:6,ang:0})}
   for(let i=0;i<n;i++){const q=o+i;this.un[q]=u.id;this.alive[q]=1;{const w=this.rnd[q]=this.r();this.jx[q]=w*97.31%1-.5;this.jz[q]=w*41.93%1-.5;this.pc[q]=.93+.15*(w*17.77%1)}this.load[q]=1;this.tm[q]=0}
   this.layout(u);this.assign(u,true);for(let i=0;i<n;i++){const q=o+i,p=u.slots[this.slot[q]];const w=this.sw_(u,p);this.x[q]=this.px[q]=w[0];this.z[q]=this.pz[q]=w[1];this.dir[q]=this.pdir[q]=w[2]}
   if(u.guns)u.guns.forEach((g,i)=>{const w=this.gunPos(u,i);g.x=g.px=w[0];g.z=g.pz=w[1]});
   o+=n}));
  this.G=4;this.GW=360;this.head=new Int32Array(this.GW*this.GW);this.next=new Int32Array(N);this.near=this.units.map(()=>[]);this.vis();
 }
 r(){let t=this.s+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
 say(e){this.ev.push(e)}
 // ---------- 队形 ----------
 defFiles(u,f){const n=u.n;if(u.cls==='cav')return f==='column'?max(4,Math.ceil(n/6)):Math.ceil(n/2);if(u.cls==='gen')return 5;if(u.cls==='art')return 4;if(f==='line')return Math.ceil(n/u.k.ranks);if(f==='column')return clamp(Math.round(Math.sqrt(n*2.4)),6,24);if(f==='skirm')return Math.ceil(n/2);return 0}
 layout(u){const n=u.n,L=[],f=u.form;let sx=.78,sz=1.05;
  if(u.hs){sx=1.55;sz=3.1}else if(u.cls==='gen'){sx=1.5;sz=1.9}
  if(f==='skirm'){sx=2.6;sz=5}
  if(u.cls==='art'){const g=u.guns?u.guns.length:4,C=[[-.95,.9],[.95,.9],[-1.15,-1.1],[1.15,-1.1],[-1.6,-3],[1.6,-3.2]];for(let i=0;i<g;i++)for(let c=0;c<6;c++){L.push([(i-(g-1)/2)*13+C[c][0],C[c][1],0,c])}u.hw=g*6.5;u.hd=4;u.slots=L;return}
  if(f==='square'){const per=n;const rk=u.pk&&n>=60?4:n>=90?3:2,side=max(3,Math.ceil(n/(4*rk)+rk-1));const h=(side-1)*.72/2+rk*.45;let c=0;for(let r=0;r<rk&&c<n;r++){const m=side-2*r*0,hh=h-r*.95;const e=max(2,Math.round(hh*2/.72));for(let s=0;s<4&&c<n;s++)for(let i=0;i<e&&c<n;i++){const a=-hh+(i+.5)*(2*hh/e);const p=s===0?[a,hh]:s===1?[hh,-a]:s===2?[-a,-hh]:[-hh,a];L.push([p[0],p[1],s===0?0:s===1?PI/2:s===2?PI:-PI/2,r]);c++}}while(c<n){L.push([(this.r()-.5)*h,(this.r()-.5)*h,0,9]);c++}u.hw=u.hd=h+.5;u.slots=L;u.files=side;return}
  if(f==='garrison'){const R=this.farmRect,cx=(R.x0+R.x1)/2,cz=(R.z0+R.z1)/2,w=(R.x1-R.x0)/2-1.2,d=(R.z1-R.z0)/2-1.2,P=4*(w+d);for(let i=0;i<n;i++){let s=(i+.5)/n*P,p;if(s<2*w)p=[-w+s,d,0];else if((s-=2*w)<2*d)p=[w,d-s,PI/2];else if((s-=2*d)<2*w)p=[w-s,-d,PI];else p=[-w,-d+(s-2*w),-PI/2];{let X=cx+p[0],Z=cz+p[1],a=p[2];if(a===0){if(X<-39)Z=22.9,X=max(X,-45.6);else if(X>-5)Z=17.9,X=min(X,4.6)}else if(a===PI/2){if(Z<-13)X=4.9,Z=max(Z,-29.6);else if(Z>15)X=4.9,Z=min(Z,18);else if(Z>-7&&Z<-1)X=4.6}else if(a===PI){if(X<-39)Z=-30.9,X=max(X,-45.6);else if(X>-9)Z=-29.9,X=min(X,4.6)}else if(Z<-24)X=-45.9,Z=max(Z,-30.6);else if(Z>12)X=-45.9,Z=min(Z,22.6);p=[X-cx,Z-cz,a]}L.push([p[0],p[1],p[2]===undefined?0:p[2],0])}u.hw=w;u.hd=d;u.slots=L;u.x=cx;u.z=cz;u.dir=0;return}
  const F=clamp(u.files|0,u.cls==='inf'?4:3,n),R=Math.ceil(n/F);u.ranks=R;const gap=f==='column'?.55:0;for(let i=0;i<n;i++){const r=i/F|0,c=i%F,m=r===R-1?n-F*(R-1):F;let x=((m<F?Math.floor((c+.5)*F/m):c)-(F-1)/2)*sx,z=((R-1)/2-r)*sz-gap*((r/3|0)-((R-1)/3|0)/2)*2;if(f==='skirm'){x+=(i*.618034%1-.5)*1.5;z+=(i*.754878%1-.5)*2.6}L.push([x,z,0,r])}u.hw=F*sx/2;u.hd=R*sz/2+gap*(R/3);u.slots=L}
 // 槽位->世界
 sw_(u,p){const c=cos(u.dir),s=sin(u.dir);return[u.x+c*p[0]+s*p[1],u.z-s*p[0]+c*p[1],u.dir+p[2]]}
 gunPos(u,i){const g=u.guns.length,c=cos(u.dir),s=sin(u.dir),a=(i-(g-1)/2)*13;return[u.x+c*a,u.z-s*a]}
 assign(u,init){const n=u.n,ids=[];for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i])ids.push(i);if(init){ids.forEach((q,i)=>this.slot[q]=i);return}
  const c=cos(u.dir),s=sin(u.dir),X=this.x,Z=this.z,lx=q=>c*(X[q]-u.x)-s*(Z[q]-u.z),lz=q=>s*(X[q]-u.x)+c*(Z[q]-u.z);const S=u.slots;
  if(u.form==='square'||u.form==='garrison'){const A_=ids.map(q=>[Math.atan2(lx(q),lz(q)),q]).sort((a,b)=>a[0]-b[0]);const B=S.map((p,i)=>[Math.atan2(p[0],p[1]),i]).sort((a,b)=>a[0]-b[0]);A_.forEach((a,i)=>this.slot[a[1]]=B[i][1]);this.tidy(ids,ids.map(lx),ids.map(lz),S);return}
  if(u.cls==='art'){ids.forEach((q,i)=>this.slot[q]=q-u.o);return}
  ids.sort((a,b)=>lz(b)-lz(a));const by={};S.forEach((p,i)=>(by[p[3]]??=[]).push(i));let k=0;for(const r of Object.keys(by).map(Number).sort((a,b)=>a-b)){const sl=by[r].sort((a,b)=>S[a][0]-S[b][0]);const g=ids.slice(k,k+sl.length).sort((a,b)=>lx(a)-lx(b));g.forEach((q,i)=>this.slot[q]=sl[i]);k+=sl.length}this.tidy(ids,ids.map(lx),ids.map(lz),S)}
 // 两两比较：换个位置两人都少走路就换。代价取开方，宁可一个人多走几步，也不要整排人一起挪
 tidy(ids,X,Z,S){const n=ids.length,T=this.slot,D=this.flow?(a,t)=>hyp(S[t][0]-X[a],S[t][1]-Z[a]):(a,t)=>Math.sqrt(hyp(S[t][0]-X[a],S[t][1]-Z[a]));if(n>260)return;const c=ids.map((q,a)=>D(a,T[q]));for(let k=0,w=1;k<4&&w;k++){w=0;for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const o=c[a]+c[b];if(o<.9)continue;const x=D(a,T[ids[b]]);if(x>=o)continue;const y=D(b,T[ids[a]]);if(x+y<o-.02){const t=T[ids[a]];T[ids[a]]=T[ids[b]];T[ids[b]]=t;c[a]=x;c[b]=y;w=1}}}}
 // 换正面：新阵位直接落在地上，方框从不自己转。口令从军官身边一伙一伙传开，每个人转身走向自己的新位置，远的小跑
 face(u,d){u.dir=u.ld=wrap(d);this.flow=1;this.assign(u);this.flow=0;this.call(u);u.tc=3;u.still=min(u.still,.2);u.dis=max(u.dis,1)}
 call(u){const t=this.t,F=max(1,u.files||8),c=u.tn=(u.tn||0)+1,hs=u.hs?4:7;for(let i=u.o;i<u.o+u.n0;i++){if(!this.alive[i])continue;const q=this.slot[i],g=u.guns?(q/6|0):(q%F/hs|0)*3+(u.ranks>4?(q/F/4|0):0),h=sin((u.id+1)*12.9898+g*78.233+c*37.7)*43758.5453,p=u.slots[q];this.dl[i]=t+.12+.75*(h-Math.floor(h))+.5*this.rnd[i]+(p?min(1.2,abs(p[0])*.018):0)}}
 // 有人倒下：身后最近的人上前补，空位一路让到最后一排，其余人不动。前排实在补不上了，两翼的人才往里靠
 closeUp(u){if(u.form==='garrison'){if(u.slots.length-u.n>=2){this.layout(u);this.assign(u)}return}const S=u.slots,n=S.length,O=new Int32Array(n).fill(-1);for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]&&this.slot[i]<n)O[this.slot[i]]=i;const R=(u.cls==='cav'?5:u.form==='skirm'?4.2:2.3)**2,H=[];let gone=0,front=0;for(let q=0;q<n;q++){if(S[q][3]===0)front++;if(O[q]<0)H.push(q)}H.sort((a,b)=>S[a][3]-S[b][3]);
  for(let k=0;k<H.length&&k<400;k++){const h=H[k],p=S[h];let b=-1,bd=R;for(let q=0;q<n;q++){const o=S[q];if(O[q]<0||o[3]<=p[3]||o[2]!==p[2])continue;const x=(o[0]-p[0])*1.5,z=o[1]-p[1],d=x*x+z*z+(o[3]-p[3]-1)*.8;if(d<bd){bd=d;b=q}}if(b<0){if(p[3]===0)gone++;continue}const i=O[b];this.slot[i]=h;O[h]=i;O[b]=-1;H.push(b)}
  const f=u.form;if(f==='line'||f==='skirm'){if(gone>=max(2,front*.07)){u.files=max(3,u.files-(gone>>1)*2);this.layout(u);this.assign(u)}}else if(f==='column'){if(u.speed>.3&&n-u.n>u.files*2){this.layout(u);this.assign(u)}}else if(f==='square'&&u.n<n*.7){this.layout(u);this.assign(u)}}

 reform(u,f,files){if(u.cls==='art')return;if(f&&u.cls!=='inf'&&(f==='square'||f==='skirm'))return;if(f==='skirm'&&!u.k.skirm||f==='square'&&u.k.nosq)return;const ch=f&&f!==u.form;if(f==='square'&&ch)u.sqT=this.t;if(ch){if(u.form==='garrison'){this.leaveFarm(u)}u.form=f;u.files=files||this.defFiles(u,f);u.still=0}else if(files)u.files=files;this.layout(u);this.assign(u);this.call(u);u.dis=max(u.dis,1.5)}
 leaveFarm(u){if(this.farm.unit===u)this.farm.unit=null;const R=this.farmRect;const S=this.south(u);u.z=S?R.z1+26:R.z0-26;u.dir=S?PI:0}
 south(u){return this.sc.sides[u.side].home>0}
 // ---------- 部署 ----------
 settle(u){this.layout(u);this.assign(u,true);for(let i=u.o;i<u.o+u.n0;i++){if(!this.alive[i])continue;const w=this.sw_(u,u.slots[this.slot[i]]);this.x[i]=this.px[i]=w[0];this.z[i]=this.pz[i]=w[1];this.dir[i]=this.pdir[i]=wrap(w[2]);this.v[i]=0;this.mo[i]=0;this.wt[i]=this.tw[i]=this.ng[i]=0}u.lx=undefined;u.wx=u.wz=0;if(u.guns)u.guns.forEach((g,i)=>{const w=this.gunPos(u,i);g.x=g.px=w[0];g.z=g.pz=w[1];g.dir=g.pdir=u.dir});u.order={t:'hold'};u.path=null;u.want=u.dir;u.still=9;u.dis=0;u.speed=0}
 put(u,x,z,dir,files){if(u.form==='garrison'){this.farm.unit=null;this.farm.owner=-1;u.form='line';u.files=this.defFiles(u,'line')}if(files&&u.cls!=='art'&&u.cls!=='gen')u.files=clamp(files,u.cls==='inf'?6:4,Math.ceil(u.n/(u.form==='column'?3:1)));u.x=x;u.z=z;u.dir=wrap(dir??u.dir);this.settle(u);const R=this.farmRect;if(x+u.hd>R.x0-2&&x-u.hd<R.x1+2&&z+u.hd>R.z0-2&&z-u.hd<R.z1+2){u.z=z>(R.z0+R.z1)/2?R.z1+u.hd+6:R.z0-u.hd-6;this.settle(u)}}
 shape(u,f){if(u.cls==='art'||u.cls==='gen'||f==='square'&&u.cls!=='inf'||f==='skirm'&&!u.k.skirm||f==='square'&&u.k.nosq)return;if(u.form==='garrison')return;u.form=f;u.files=this.defFiles(u,f);this.settle(u)}
 lodge(u){if(u.cls!=='inf'||this.farm.unit&&this.farm.unit!==u)return false;this.farm.unit=u;this.farm.owner=u.side;u.form='garrison';this.settle(u);u.order={t:'hold'};return true}
 // ---------- 命令 ----------
 cmd(u,o){if(u.state!=='ok'||u.n<1||this.over)return false;if(o.t==='move'){if(u.form==='garrison'){u.form='column';this.leaveFarm(u);u.files=this.defFiles(u,'column');this.layout(u);this.assign(u)}u.order={t:'move',x:clamp(o.x,-590,590),z:clamp(o.z,-600,600),dir:o.dir??Math.atan2(o.x-u.x,o.z-u.z)};u.run=!!o.run;u.charge=false;u.tgt=null;if(o.files&&u.cls!=='art'&&(u.form==='line'||u.form==='skirm'||u.form==='column')){const R=u.form==='column'?3:u.cls==='cav'?1:1;this.reform(u,null,clamp(o.files,u.cls==='inf'?6:4,Math.ceil(u.n/R)))}if(u.form==='square')this.reform(u,'column');this.path(u);u.order.id=o.id;return true}
  if(o.t==='attack'){const e=this.units[o.target];if(!e||e.n<1)return false;if(u.form==='garrison'){u.tgt=e;return true}u.order={t:'attack',target:e.id};u.charge=!!o.charge||u.cls==='cav'&&!u.ha||u.cls==='gen'||!u.k.range&&u.cls==='inf';u.kite=0;u.run=!!o.run||u.charge&&u.cls!=='inf';u.path=null;if(u.form==='square')this.reform(u,'column');return true}
  if(o.t==='halt'){u.order={t:'hold'};u.charge=false;u.run=false;u.path=null;return true}
  if(o.t==='form'){this.reform(u,o.form);return true}
  if(o.t==='garrison'){if(u.cls!=='inf')return false;if(u.form==='garrison')return true;const R=this.farmRect,near=[[(R.x0+R.x1)/2,R.z1+9],[(R.x0+R.x1)/2,R.z0-9],[R.x1+9,-5],[R.x0-9,-5]].sort((a,b)=>hyp(a[0]-u.x,a[1]-u.z)-hyp(b[0]-u.x,b[1]-u.z))[0];u.order={t:'garrison',x:near[0],z:near[1],dir:Math.atan2(-22-near[0],-6-near[1])};u.run=!!o.run;u.charge=false;if(u.form==='square'||u.form==='line')this.reform(u,'column');this.path(u);return true}
  return false}
 path(u){const o=u.order,R=this.farmRect,m=min(u.hw,16)+7,B=[R.x0-m,R.x1+m,R.z0-m,R.z1+m];const P=[u.x,u.z],Q=[o.x,o.z];const ins=p=>p[0]>B[0]&&p[0]<B[1]&&p[1]>B[2]&&p[1]<B[3];
  const hit=(a,b)=>{const E=[B[0]+.5,B[1]-.5,B[2]+.5,B[3]-.5];let t0=0,t1=1;for(const[p,d,l,h]of[[a[0],b[0]-a[0],E[0],E[1]],[a[1],b[1]-a[1],E[2],E[3]]]){if(abs(d)<1e-6){if(p<l||p>h)return false}else{let q=(l-p)/d,r=(h-p)/d;if(q>r)[q,r]=[r,q];t0=max(t0,q);t1=min(t1,r);if(t0>t1)return false}}return true};
  const pre=[];if(ins(P)){const a=[P[0]-B[0],B[1]-P[0],P[1]-B[2],B[3]-P[1]],b=a.indexOf(min(...a));if(b===0)P[0]=B[0]-1;else if(b===1)P[0]=B[1]+1;else if(b===2)P[1]=B[2]-1;else P[1]=B[3]+1;if(hit([u.x,u.z],Q))pre.push([P[0],P[1]])}
  if(ins(Q)||!hit(P,Q)){u.path=[...pre,Q];return}
  const C=[[B[0],B[2]],[B[1],B[2]],[B[1],B[3]],[B[0],B[3]]],D=(a,b)=>hyp(a[0]-b[0],a[1]-b[1]);let best=1e9,bp=[Q];for(let i=0;i<4;i++){if(hit(P,C[i]))continue;if(!hit(C[i],Q)){const l=D(P,C[i])+D(C[i],Q);if(l<best){best=l;bp=[C[i],Q]}}for(const s of[1,3]){const j=(i+s)%4;if(!hit(C[j],Q)){const l=D(P,C[i])+D(C[i],C[j])+D(C[j],Q);if(l<best){best=l;bp=[C[i],C[j],Q]}}}}u.path=[...pre,...bp]}
 // ---------- 主循环 ----------
 step(){if(this.over){this.t+=DT;this.tick++;this.moveMen();return}
  this.t+=DT;this.tick++;const T=this.tick;
  this.hash();if(T%5===0)this.vis();
  for(const u of this.units)if(u.n>0)this.unitStep(u);
  this.moveMen();this.shots();this.fly();
  if(T%10===0)this.objectives();
 }
 hash(){const H=this.head,N=this.next,G=this.GW;H.fill(-1);for(let i=0;i<this.N;i++){if(!this.alive[i])continue;const a=(this.x[i]+720)>>2,b=(this.z[i]+720)>>2;if(a<0||b<0||a>=G||b>=G)continue;const k=b*G+a;N[i]=H[k];H[k]=i}}
 vis(){const U=this.units;for(const u of U){this.near[u.id].length=0}for(const u of U){if(u.n<1)continue;u.seen+=.5;const eu=u.cls==='inf'?1.7:u.cls==='art'?1.6:2.7;for(const e of U){if(e.side===u.side||e.n<1||e.id<u.id&&false)continue;const d=hyp(e.x-u.x,e.z-u.z);if(d>(this.sc.sight||900))continue;let l=d<45||this.w.los(u.x,u.z,eu,e.x,e.z,e.cls==='inf'?1.2:2.0);
   if(!l&&d<420){const c=cos(e.dir)*e.hw*.8,s=-sin(e.dir)*e.hw*.8;l=this.w.los(u.x,u.z,eu,e.x+c,e.z+s,1.4)||this.w.los(u.x,u.z,eu,e.x-c,e.z-s,1.4)}
   if(l){this.near[u.id].push({e,d,l});e.seen=0}else if(d<120)this.near[u.id].push({e,d,l})}this.near[u.id].sort((a,b)=>a.d-b.d)}}
 hidden(u,side){return u.side!==side&&u.seen>4}
 maxV(u){const c=u.cls,f=u.form;let v;if(c==='inf'||!u.hs&&c==='gen')v=(u.k.spd||1)*(u.charge&&u.run?3.9:u.run?3.4:f==='column'?2.0:f==='skirm'?2.2:1.75);else if(c==='art')v=1.25*(u.k.spd||1);else v=(u.k.spd||1)*((u.charge||u.kite>0)&&u.run?8.6:u.run?5.6:2.6);if(f==='square')v=.5;v*=1-.35*u.fat;const w=this.w,x=u.x+sin(u.dir)*4,z=u.z+cos(u.dir)*4,sl=(w.y(x,z)-w.y(u.x,u.z))/4;v*=clamp(1-1.6*sl,.55,1.12);v*=1-.12*min(1,(this.sc.bio&&this.sc.bio!=='mx'?0:w.cropAt(u.x,u.z)));if(u.x>30&&u.x<460&&abs(u.z-w.ohainZ(u.x))<7)v*=c==='inf'?.62:.5;return v}
 unitStep(u){const w=this.w,k=u.k;u.recent*=.985;u.shock*=.97;u.fire=max(0,u.fire-DT);u.cd=max(0,u.cd-DT);if(u.chargeT>0)u.chargeT-=DT;
  // 重整编制
  if(u.needForm&&this.tick%8===u.id%8){u.needForm=false;if(u.cls!=='art')this.closeUp(u)}
  if(u.state==='rout'){this.routStep(u);this.moraleStep(u);return}
  const N=this.near[u.id];let foe=N.length?N[0]:null;
  // 骑射手站着也不会傻等：被人扑上来就自己拉开
  if(u.ha&&u.order.t==='hold'&&u.will&&foe&&foe.l&&foe.e.cls!=='art'&&foe.e.state==='ok'&&u.engaged<=0&&foe.d<(foe.e.hs&&foe.e.speed>3?110:38)){u.order={t:'attack',target:foe.e.id};u.charge=false;u.kite=0}
  const o=u.order;let gx=null,gz=null,gd=null,stop=0;
  if(o.t==='attack'){const e=this.units[o.target];if(e.n<1||e.state==='gone'||(e.state==='rout'&&u.cls==='inf'&&(!u.charge||!k.range&&u.engaged<=0))){u.order={t:'hold'};u.charge=false;u.run=false}
   else{const d=hyp(e.x-u.x,e.z-u.z),L=N.find(q=>q.e===e);gd=Math.atan2(e.x-u.x,e.z-u.z);
    if(e.form==='garrison'){const R=this.farmRect,cx=clamp(u.x,R.x0,R.x1),cz=clamp(u.z,R.z0,R.z1),dd=hyp(u.x-cx,u.z-cz);const inR=abs(u.x-cx)+abs(u.z-cz)<.01;const s=u.charge?u.hd*.6+1.2:46;if(dd>s&&!inR){gx=cx;gz=cz;stop=0}gd=inR?gd:Math.atan2(cx-u.x,cz-u.z)}
    else if(u.charge){gx=e.x;gz=e.z;stop=0;const gap=d-u.hd-min(e.hw,e.hd+3);
     if(u.cls==='cav'&&this.wall(u,e)){if(gap<9){this.bounce(u,e)}}
     else if(gap<30&&u.shocked==null){u.shocked=e.id;this.shockTest(u,e)}
     if(gap<14)u.chargeT=5;if(u.shocked!==e.id&&gap>60)u.shocked=null}
    else if(u.ha){// 骑射：贴到射程里绕着射，对方扑上来就拉开，边跑边回身射
     const near=e.cls!=='art'&&e.state==='ok'?(e.speed>3?62:44):0;if(u.kite>0)u.kite-=DT;else if(d<(e.hs&&e.speed>3?115:near)+e.hd&&(e.hs&&e.speed>3||this.t>(u.kT||0))){u.kite=5.5;u.kT=this.t+9;u.kd=Math.atan2(u.x-e.x,u.z-e.z)+(this.r()-.5)*.7}
     if(u.kite>0){gx=clamp(u.x+sin(u.kd)*40,-585,585);gz=clamp(u.z+cos(u.kd)*40,-590,590);gd=u.kd;u.run=true}else if(!L||!L.l||d>k.range*.72+(u.still>1?16:0)){gx=e.x;gz=e.z;u.run=true}else u.run=false}
    else{const rg=u.cls==='art'?k.range*(k.mg?.8:.95):k.range>150&&!k.proj?k.range*.62:min(k.range*.66,80);if(!L||!L.l||d>rg+(u.still>1?14:0)){gx=e.x;gz=e.z}}}}
  else if((o.t==='move'||o.t==='garrison')&&u.path){const p=u.path[0];gx=p[0];gz=p[1];const last=u.path.length===1;if(hyp(gx-u.x,gz-u.z)<(last?.6:9)){if(last){u.x=gx;u.z=gz;u.path=null;const g=o.t==='garrison';u.order={t:'hold'};u.want=o.dir;u.run=false;gx=null;if(g)this.enterFarm(u)}else{u.path.shift();const q=u.path[0];gx=q[0];gz=q[1]}}if(gx!==null&&last&&(u.form==='column'?hyp(gx-u.x,gz-u.z)<2:hyp(gx-u.x,gz-u.z)<max(18,u.hw*1.5)))gd=o.dir}
  if(u.form==='garrison'){u.speed=0;u.still+=DT;this.fight(u,foe);this.moraleStep(u);return}
  // 自动迎面: 静止步兵转向威胁
  if(gx===null&&gd===null){gd=u.want??u.dir;if(u.will&&u.cls!=='art'&&u.form!=='square'&&foe&&foe.l&&foe.d<(u.cls==='inf'?95:30)&&!u.engaged){const a=Math.atan2(foe.e.x-u.x,foe.e.z-u.z);if(abs(wrap(a-gd))>.6)gd=a}}
  let vt=0;if(gx!==null){const d=hyp(gx-u.x,gz-u.z)-stop;vt=min(this.maxV(u),max(0,d)/DT*.5+.15);const dis=u.dis;if(!(u.charge||u.kite>0)||u.cls==='inf')vt*=clamp(1.45-dis*.32,.12,1);else vt*=clamp(1.5-dis*.10,.4,1);if(gd===null)gd=Math.atan2(gx-u.x,gz-u.z)}
  if(u.engaged>0&&u.cls==='inf')vt*=.35;if(u.engaged>0&&u.cls!=='inf')vt*=u.charge?.75:1;
  const da=wrap(gd-u.dir),ad=abs(da),mv=gx!==null&&vt>.3,col=u.form==='column'&&u.cls!=='art'&&u.cls!=='gen';if(u.tc>0)u.tc-=DT;
  if(u.form==='square'){}// 方阵四面都是正面，不转
  else if(u.engaged>0||u.cls==='gen'){const om=clamp(1.5*max(vt,1.2)/max(u.hw,4),.10,.9);u.dir=wrap(u.dir+clamp(da,-om*DT,om*DT))}
  else if(mv&&col&&ad<1.9){u.dir=wrap(u.dir+clamp(da,-.22,.22))}// 纵队：排头先拐，后面的人踩着前面的脚印跟上
  else if(ad>(mv?.35:u.tgt&&u.cls!=='cav'?.45:.14)){if(!(u.tc>0)||ad>1&&u.tc<1.8)this.face(u,gd)}
  else if(mv){const om=.8*vt/max(u.hw,4);u.dir=wrap(u.dir+clamp(da,-om*DT,om*DT))}// 横队走着微调：里侧的翼放慢，外侧的翼加快
  if(vt>0&&gx!==null){const d=hyp(gx-u.x,gz-u.z)||1;const q=1;u.x+=(gx-u.x)/d*min(d,vt*q*DT);u.z+=(gz-u.z)/d*min(d,vt*q*DT);u.still=0}else u.still+=DT;
  u.snake=mv&&col;u.gx=gx;u.gz=gz;u.speed+=(vt-u.speed)*.25;const work=u.cls==='inf'?(u.run?.0088:vt>.2?.0006:0):(u.run?(u.charge?.010:.0035):0);u.fat=clamp(u.fat+(work+(u.engaged>0?.007:0)-(vt<.2&&!u.engaged?.0045:0))*DT,0,1);
  this.fight(u,foe);this.moraleStep(u);if(u.guns)this.guns(u)}
 enterFarm(u){if(this.farm.unit&&this.farm.unit.n>0&&this.farm.unit!==u){return}for(const e of this.units)if(e.side!==u.side&&e.n>0&&e.state==='ok'&&e.form==='garrison')return;this.farm.unit=u;u.form='garrison';this.layout(u);this.assign(u);u.order={t:'hold'};this.say({k:'msg',side:u.side,s:`${u.name} 进驻${this.farmRect.name}`,good:u.side})}
 // 士气账：只记原因，不改数值。界面用它回答“为什么掉士气”
 dm(u,k,v){u.morale-=v;const m=u.ml??={};m[k]=(m[k]||0)+v;if(v>=4)this.say({k:'mor',u:u.id,w:k})}
 why(u){return Object.entries(u.ml||{}).filter(e=>e[1]>1.6).sort((a,b)=>b[1]-a[1]).map(e=>e[0])}
 // u 能不能打到 e：与 fight()/guns() 的条件一致
 reach(u,e){const d=hyp(e.x-u.x,e.z-u.z),art=u.cls==='art',q=this.near[u.id].find(q=>q.e===e),R=(u.k.range||0)+(art?0:e.hd)+(u.form==='garrison'?40:0),off=abs(wrap(Math.atan2(e.x-u.x,e.z-u.z)-u.dir)),all=u.form==='square'||u.form==='garrison',a=abs(wrap(Math.atan2(u.x-e.x,u.z-e.z)-e.dir));
  return{d,gap:d-R,los:q?q.l:this.tick<6&&this.w.los(u.x,u.z,1.7,e.x,e.z,1.6),arc:all||off<=(art?.62:.75),block:d>1&&this.blocked(u,e,d,art),face:e.form==='square'||e.form==='garrison'?0:a>1.9?2:a>1.1?1:0}}
 loaded(u){let l=0,m=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]&&this.elig(u,i)){m++;if(this.load[i])l++}return m?l/m:0}
 bounce(u,e){this.dm(u,'sq',9);u.shocked=null;const a=Math.atan2(u.x-e.x,u.z-e.z)+(this.r()-.5)*.9;u.charge=false;u.order={t:'move',x:clamp(u.x+sin(a)*130,-590,590),z:clamp(u.z+cos(a)*130,-600,600),dir:wrap(a+PI)};u.run=true;u.path=[[u.order.x,u.order.z]];this.say({k:'msg',side:u.side,s:`${u.name} 冲不动${e.form==='square'?'方阵':e.pk?'枪阵':e.sp?'盾墙':'木桩'}，被迫折返`,good:e.side,u:u.id})}
 // 骑兵冲不动的正面：站稳的方阵，或者枪尖朝着来路的长枪阵
 wall(u,e){if(e.dis>=1.4||e.morale<=32||e.state!=='ok')return false;if(e.form==='square')return this.t-(e.sqT||-99)>5;const f=abs(wrap(Math.atan2(u.x-e.x,u.z-e.z)-e.dir));return e.form!=='skirm'&&(e.pk&&f<1.05||e.sp&&e.still>2.5&&e.morale>(u.k.atk>2.3?52:42)&&f<.95||this.staked(e)&&f<.95)}
 // 盾墙：站定的横队，正面箭射不进、更难砍动。木桩：长弓手站够了时间就插好
 swall(u){return!!u.k.wall&&u.form==='line'&&u.still>2.5&&u.state==='ok'}
 staked(u){return!!u.k.stake&&u.form==='line'&&u.still>16&&u.state==='ok'}
 shockTest(u,e){// 冲锋的气势: 接触前就可能打垮对方
  if(e.state!=='ok')return;const cav=u.hs;let p=(cav?17:12)*clamp(u.n/max(20,e.n)*(cav?2.4:1),.5,1.6)*(u.morale/85)*(1-.7*u.fat);const fl=abs(wrap(Math.atan2(u.x-e.x,u.z-e.z)-e.dir));if(e.form!=='square'&&e.form!=='garrison'){if(fl>1.9)p*=1.9;else if(fl>1)p*=1.5}else p*=cav?.15:.7;if(cav&&e.cls==='inf'&&e.form==='skirm')p*=1.6;if(u.k.lance)p*=1.3;if(u.pk)p*=1.15;if(e.pk&&fl<1.05)p*=cav?.3:.75;else if(this.swall(e)&&fl<1.05)p*=cav?.4:.7;if(cav&&e.k.acav&&fl<1.05)p*=.6;if(cav&&e.k.nosq&&!e.sp)p*=1.15;if(u.k.spd>1.1&&!cav)p*=1.25;if(e.kite>0)p*=.2;if(e.dis>1.6&&!(e.kite>0))p*=1.35;if(this.w.y(u.x,u.z)>this.w.y(e.x,e.z)+1.5)p*=1.2;this.dm(e,'charge',p);e.shock+=p;if(cav)e.scare=3;this.say({k:'charge',u:u.id})}
 fight(u,foe){const k=u.k;u.volT=max(0,(u.volT||0)-DT);if(u.cls==='art'||u.cls==='gen'||!k.range)return;const ha=u.ha&&u.speed>.9;
  if(this.tick%4===u.id%4){let best=null,bs=-1;const N=this.near[u.id];if(u.engaged<=0&&(u.will||u.order.t==='attack'))for(const q of N){const e=q.e;if(!q.l||q.d>k.range+e.hd+(u.form==='garrison'?40:0))continue;const a=abs(wrap(Math.atan2(e.x-u.x,e.z-u.z)-u.dir));if(u.form!=='square'&&u.form!=='garrison'&&a>.75&&!(u.ha&&(u.still<1||a<1.3)))continue;let s=200-q.d+(e.cls==='cav'?25:0)-(e.state==='rout'?70:0)-(e.form==='garrison'?35:0);if(u.order.target===e.id)s+=90;if(this.blocked(u,e,q.d,false))continue;if(s>bs){bs=s;best=e}}u.tgt=best}
  const can=u.tgt&&u.tgt.n>0&&(u.still>.9||ha&&!u.charge||u.form==='garrison')&&u.dis<(u.ha?9:2.2)&&u.engaged<=0;u.canFire=can;if(!can){u.vol=0;return}
  if(u.volley){if(!u.vol&&this.tick%5===0){let l=0,m=0;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]&&this.elig(u,i)){m++;if(this.load[i])l++}if(m&&l/m>.86&&u.volT<=0){u.vol=1;u.volT=2;this.say({k:'aim',u:u.id})}}else if(u.vol&&u.volT<=0)u.vol=0}}
 elig(u,i){const p=u.slots[this.slot[i]];if(!p)return false;if(u.form==='garrison')return this.rnd[i]<.8;if(u.form==='skirm')return true;return p[3]<(u.k.fd||(u.ha?4:2))}
 blocked(u,e,d,art,me=u){const dx=(e.x-u.x)/d,dz=(e.z-u.z)/d;for(const f of this.units){if(f===me||f.side!==u.side||f.n<1||f.form==='garrison')continue;const rx=f.x-u.x,rz=f.z-u.z,t=rx*dx+rz*dz;if(t<6||t>d-4)continue;const p=abs(rx*dz-rz*dx);if(p>f.hw*.75+(art?2:0))continue;if(art){const y0=this.w.y(u.x,u.z)+1.2,y1=this.w.y(e.x,e.z)+1,h=y0+(y1-y0)*t/d-this.w.y(f.x,f.z);if(h>3.4||t<1)continue}return true}return false}
 shots(){const U=this.units;for(const u of U){if(u.cls==='art'||u.cls==='gen'||u.n<1||!u.k.range)continue;const can=u.canFire&&u.state==='ok',k=u.k,ha=u.ha;for(let i=u.o;i<u.o+u.n0;i++){if(!this.alive[i])continue;const st=this.st[i];
   if(st===A.aim){this.tm[i]-=DT;if(this.tm[i]<=0){if(u.tgt&&u.tgt.n>0&&can)this.shoot(u,i);else this.set(i,A.ready)}continue}
   if(st===A.fire){this.tm[i]-=DT;if(this.tm[i]<=0){this.set(i,A.reload);this.tm[i]=0}continue}
   if(!this.load[i]){if(u.engaged<=0&&u.state==='ok'){const mv=u.speed>.3;this.tm[i]+=DT*(mv?ha?.75:.25:1);if(this.tm[i]>=k.reload*(.86+.28*this.rnd[i])*(1+.35*u.fat)){this.load[i]=1;if(st===A.reload)this.set(i,A.ready)}}continue}
   if(can&&(ha?st!==A.melee&&st!==A.dead:(st===A.ready||st===A.idle||st===A.kneel)&&this.v[i]<.3&&!this.mo[i])&&this.elig(u,i)){if(u.volley?u.vol&&this.r()<.6:this.r()<.055){if(u.form==='square'||u.form==='garrison'){const p=u.slots[this.slot[i]],a=Math.atan2(u.tgt.x-this.x[i],u.tgt.z-this.z[i]);if(abs(wrap(a-u.dir-p[2]))>(u.form==='garrison'?1.2:.85))continue}this.set(i,A.aim);this.tm[i]=(u.volley?1.0:.75)+this.r()*.45}}}}}
 shoot(u,i){const e=u.tgt,k=u.k;this.set(i,A.fire);this.tm[i]=.6;this.load[i]=0;let b=-1,bd=1e9;for(let q=0;q<4;q++){const j=this.pick(e);if(j<0)break;const d=hyp(this.x[j]-this.x[i],this.z[j]-this.z[i])*(1+.4*this.r());if(d<bd){bd=d;b=j}}if(b<0)return;const dx=this.x[b]-this.x[i],dz=this.z[b]-this.z[i],d=hyp(dx,dz);const da=Math.atan2(dx,dz);if(!u.ha)this.dir[i]=wrap(this.dir[i]+clamp(wrap(da-this.dir[i]),-.09,.09));this.say({k:'shot',i,d:da,u:u.id,p:k.proj,r:d});if(d>k.range+25)return;
  let p=.36*Math.exp(-d/38)+.012;if(k.proj){p=(.30*Math.exp(-d/52)+.012)*(e.k.parr??1)**(k.pen??1);if(this.swall(e)&&abs(wrap(da+PI-e.dir))<1.1)p*=.42;if(u.ha&&u.speed>1)p*=.72}else if(k.range>150)p=.17*Math.exp(-d/95)+.02;if(!k.proj&&e.k.pbul)p*=e.k.pbul;p*=k.acc*(1-.35*u.fat)*(u.morale<40?.72:1)*(u.volley?1.06:1);const f=e.form;p*=f==='column'||f==='line'&&e.k.ranks>4?1.22:f==='square'?1.35:f==='skirm'?.42:f==='garrison'?.20:1;if(e.cls==='cav')p*=1.12;if(e.cls==='art')p*=.55;if(e.cls==='gen')p*=.35;const zz=this.w.ohainZ(this.x[b]);if(f!=='garrison'&&this.x[b]>36&&this.x[b]<455&&abs(this.z[b]-zz)<8)p*=.70;if(u.smoke>1)p*=.85;if(this.r()<p){if(k.proj)this.arr.push([this.t+d/(k.proj==='bolt'?62:46),b,i,u]);else this.kill(b,i,u,'m')}}
 pick(e){for(let q=0;q<14;q++){const j=e.o+(this.r()*e.n0|0);if(this.alive[j])return j}for(let j=e.o;j<e.o+e.n0;j++)if(this.alive[j])return j;return-1}
 kill(j,i,by,how){if(!this.alive[j])return;const u=this.units[this.un[j]];this.alive[j]=0;u.n--;u.lastHit=this.t;const hx_=i>=0?this.x[i]:by.x,hz=i>=0?this.z[i]:by.z,a=Math.atan2(hx_-this.x[j],hz-this.z[j]);const rel=abs(wrap(a-u.dir));this.st[j]=A.dead;this.t0[j]=this.t;this.fall[j]=u.hs?0:abs(wrap(a-this.dir[j]))<1.6?(this.r()<.62?1:2):(this.r()<.7?0:2);u.needForm=true;by.kills++;this.kills[by.side]++;
  let s=100/u.n0*(how==='c'?1.55:how==='x'?1.25:1.25)*(1+u.recent*.012);if(u.form!=='square'&&u.form!=='garrison'&&rel>1.15)s*=rel>2?1.75:1.45;if(u.gen)s*=.72;this.dm(u,u.form!=='square'&&u.form!=='garrison'&&rel>1.15?rel>2?'rear':'flank':how==='c'?'gun':how==='x'?'melee':'cas',s);u.recent+=100/u.n0;this.say({k:'die',i:j,how,d:a});
  if(u.cls==='gen'&&j===u.o){u.genDead=true;for(const f of this.units)if(f.side===u.side)this.dm(f,'gen',14);this.say({k:'msg',side:u.side,s:`${u.name} 阵亡`,good:1-u.side,big:1})}
  if(u.n<1){u.state='gone';if(this.farm.unit===u)this.farm.unit=null;this.say({k:'msg',side:u.side,s:`${u.name} 全军覆没`,good:1-u.side,u:u.id})}}
 moraleStep(u){if(u.state==='gone')return;u.gen=false;if(this.tick%10===u.id%10){u.mt=(u.mt||0)*.6+(u.morale-(u.mp??u.morale))*.4;u.mp=u.morale;if(u.ml){const f=(u.ml.flank||0)+(u.ml.rear||0);if(f>7&&!(this.t-u.mfT<25)){u.mfT=this.t;this.say({k:'mor',u:u.id,w:u.ml.rear>u.ml.flank?'rear':'flank'})}for(const k in u.ml)u.ml[k]*=.93}for(const g of this.units)if(g.cls==='gen'&&g.side===u.side&&g.state==='ok'&&!g.genDead&&hyp(g.x-u.x,g.z-u.z)<115)u.gen=true;u.genN=u.gen}u.gen=u.genN;const quiet=this.t-u.lastHit>7;const cap=u.k.mor*(1-.55*(1-u.n/u.n0));if(u.morale<cap)u.morale=min(cap,u.morale+DT*((quiet?.55:.05)+(u.gen?.45:0)+(u.kills>u.n0*.3?.05:0)));if(u.scare>0){u.scare-=DT;if(u.cls==='inf'&&!u.pk&&u.form!=='square'&&u.form!=='garrison')this.dm(u,'cav',2.2*DT)}
  if(u.engaged>0&&u.state==='ok'){let f=0,g=0;for(const q of this.near[u.id])if(q.d<60&&q.e.engaged>0)f+=q.e.n*(q.e.cls==='inf'?1:2.6);g=u.n*(u.cls==='inf'?1:2.6);if(f>g*1.4)this.dm(u,'out',DT*1.3*min(2.5,f/g-1))}
  if(u.state==='ok'&&u.morale<(u.form==='garrison'?5:14)){this.breakUnit(u)}}
 breakUnit(u){if(this.farm.unit===u){this.farm.unit=null;u.x=(this.farmRect.x0+this.farmRect.x1)/2;u.z=this.south(u)?this.farmRect.z1+4:this.farmRect.z0-4}u.state='rout';u.routT=0;u.form=u.cls==='art'?'battery':u.cls==='inf'?'skirm':u.form;if(u.form==='garrison')u.form='skirm';u.order={t:'rout'};u.charge=false;u.run=true;u.path=null;u.morale=max(0,u.morale);for(const f of this.units)if(f.side===u.side&&f!==u&&f.state==='ok'&&hyp(f.x-u.x,f.z-u.z)<100)this.dm(f,'rout',5.5);else if(f.side!==u.side&&f.n>0&&hyp(f.x-u.x,f.z-u.z)<130)f.morale=min(f.k.mor,f.morale+4);this.say({k:'msg',side:u.side,s:`${u.name} 溃退`,good:1-u.side,u:u.id});for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i])this.spd[i]=.82+.36*this.r()}
 routStep(u){u.routT+=DT;let sx=0,sz=0,n=0,out=0;const hz=this.sc.sides[u.side].home;for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i]){sx+=this.x[i];sz+=this.z[i];n++;if(abs(this.z[i])>640||abs(this.x[i])>640){this.alive[i]=0;this.st[i]=99;u.n--;u.fled=(u.fled||0)+1}}if(u.n<1){u.state='gone';return}u.x=sx/n;u.z=sz/n;u.dir=hz>0?0:PI;u.speed=3.4;u.fat=min(1,u.fat+.001*DT);
  const N=this.near[u.id],d=N.length?N[0].d:999;const frac=u.n/u.n0;if(u.routT>14&&d>150&&frac>.34&&u.morale>30&&(u.rallied||0)<2){u.state='ok';u.rallied=(u.rallied||0)+1;u.form=u.cls==='inf'?'column':u.cls==='art'?'battery':'line';u.files=this.defFiles(u,u.form);u.order={t:'hold'};u.run=false;u.dir=hz>0?PI:0;u.want=u.dir;this.layout(u);this.assign(u);this.say({k:'msg',side:u.side,s:`${u.name} 重新集结`,good:u.side,u:u.id})}else if(d>140)u.morale=min(60,u.morale+DT*.9)}
 // ---------- 单兵 ----------
 set(i,s){if(this.st[i]!==s){this.st[i]=s;this.t0[i]=this.t}}
 foeNear(i,R,side){const a=(this.x[i]+720)>>2,b=(this.z[i]+720)>>2,G=this.GW,r=R>4?(R>8?3:2):1;let bd=R*R,bj=-1;for(let q=max(0,b-r);q<=min(G-1,b+r);q++)for(let p=max(0,a-r);p<=min(G-1,a+r);p++){for(let j=this.head[q*G+p];j>=0;j=this.next[j]){if(!this.alive[j]||this.units[this.un[j]].side===side)continue;const dx=this.x[j]-this.x[i],dz=this.z[j]-this.z[i],d=dx*dx+dz*dz;if(d<bd){bd=d;bj=j}}}return bj}
 // 每一排的坐标系。平时全队一个；纵队行军时每排各在自己走到的那一点上，队伍沿路线弯过去；炮手跟着自己的炮
 rows(u,wx,wz){const F=u.fr??=[];if(u.guns&&u.state!=='rout'){u.guns.forEach((g,i)=>{const f=F[i]??={};const k=f.i===undefined;f.i=1;f.wx=k?0:(g.x-f.x)/DT;f.wz=k?0:(g.z-f.z)/DT;f.x=g.x;f.z=g.z;f.d=g.dir;f.c=cos(g.dir);f.s=sin(g.dir);f.ox=(i-(u.guns.length-1)/2)*13;f.oz=0;f.om=0});return F}
  if(u.form!=='column'){u.tr=null;return null}
  const T=u.tr??=[];const L=T[T.length-1];if(!L){for(let q=30;q>=0;q--)T.push([u.x-sin(u.dir)*q,u.z-cos(u.dir)*q])}else if(hyp(u.x-L[0],u.z-L[1])>.8){T.push([u.x,u.z]);if(T.length>90)T.splice(0,30)}
  if(!u.snake)return null;
  const S=u.slots,fw=[[u.x,u.z]],bk=[[u.x,u.z]];if(u.path)for(const p of u.path)fw.push(p);else if(u.gx!=null)fw.push([u.gx,u.gz]);for(let i=T.length-1;i>=0;i--)bk.push(T[i]);
  const at=(P,s)=>{let i=1;for(;i<P.length;i++){const a=P[i-1],b=P[i],l=hyp(b[0]-a[0],b[1]-a[1]);if(l<1e-4)continue;if(s<=l)return[a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l];s-=l}const b=P[P.length-1];let a=null;for(i=P.length-2;i>=0;i--)if(hyp(b[0]-P[i][0],b[1]-P[i][1])>.3){a=P[i];break}if(!a)return[b[0]+(P===fw?1:-1)*sin(u.dir)*s,b[1]+(P===fw?1:-1)*cos(u.dir)*s];const l=hyp(b[0]-a[0],b[1]-a[1]);return[b[0]+(b[0]-a[0])/l*s,b[1]+(b[1]-a[1])/l*s]},on=s=>s>=0?at(fw,s):at(bk,-s);
  const w=min(3.2,u.hw*.6);for(let r=0,q=0;q<S.length;r++,q+=u.files){const oz=S[q][1],p=on(oz),a=on(oz+w),b=on(oz-w),f=F[r]??={};let d=hyp(a[0]-b[0],a[1]-b[1])>.4?Math.atan2(a[0]-b[0],a[1]-b[1]):u.dir;f.om=f.t===this.tick-1?clamp(wrap(d-f.d)/DT,-.5,.5):0;const X=(p[0]+(a[0]+b[0])/2)/2,Z=(p[1]+(a[1]+b[1])/2)/2,sp=hyp(wx,wz);f.t=this.tick;f.x=X;f.z=Z;f.d=d;f.c=cos(d);f.s=sin(d);f.wx=sin(d)*sp;f.wz=cos(d)*sp;f.ox=0;f.oz=oz}
  return F}
 // 每个人自己走路：身体朝哪就往哪走，从不横着滑。
 // mo：0 站定，1 迈步走(先转身)，2 小步向前，3 向左侧步，4 向右侧步，5 后退。远了转身走，只差一步半步就挪，差得不多就懒得动
 moveMen(){const{x,z,px,pz,dir,pdir,v,alive,mo,wt,tw,ng,jx,jz,pc,rnd}=this,U=this.units;px.set(x);pz.set(z);pdir.set(dir);const R=this.farmRect,t=this.t;
  for(const u of U){if(u.guns)for(const g of u.guns){g.px=g.x;g.pz=g.z;g.pdir=g.dir}
   let wx=(u.x-(u.lx??u.x))/DT,wz=(u.z-(u.lz??u.z))/DT,om=wrap(u.dir-(u.ld??u.dir))/DT;u.lx=u.x;u.lz=u.z;u.ld=u.dir;if(wx*wx+wz*wz>200||abs(om)>1.3||u.state==='rout')wx=wz=om=0;wx=u.wx=(u.wx||0)+(wx-(u.wx||0))*.5;wz=u.wz=(u.wz||0)+(wz-(u.wz||0))*.5;const us=hyp(wx,wz);if(us>.3){if(!u.going){u.going=1;u.goT=t}}else if(us<.12)u.going=0;
   if(u.n<1)continue;const rout=u.state==='rout',cav=u.hs,pk=u.pk&&!rout,art=u.cls==='art',N=this.near[u.id];let close=false;for(const q of N)if(q.d<u.hw+q.e.hw+16){close=true;break}
   const seek=u.charge||u.engaged>0,vm=(rout?(cav?7.5:3.5):cav?((u.charge||u.kite>0)&&u.run?9.6:u.run?6.6:3.4):u.run?4.5:2.7)*(1-.3*u.fat);let eng=0,dis=0,m=0,mov=0;const RF=this.rows(u,wx,wz),RN=u.guns?6:max(1,u.files|0);let c=cos(u.dir),s=sin(u.dir),bx=u.x,bz=u.z,bd=u.dir,vx=wx,vz=wz,vo=om,ox=0,oz=0;const S=u.slots,hz=this.sc.sides[u.side].home,gar=u.form==='garrison',sq=u.form==='square',sk=u.form==='skirm';
   let fa=0;if(u.tgt&&u.tgt.n>0&&!sq&&!gar&&!cav&&us<.2&&!u.engaged){const a=clamp(wrap(Math.atan2(u.tgt.x-u.x,u.tgt.z-u.z)-u.dir),-.6,.6);if(abs(a-(u.fa||0))>.1)u.fa=a;fa=u.fa}else u.fa=0;const farmN=abs(u.x+22)<130&&abs(u.z+6)<130;const calm=!close&&u.still>4&&!rout&&!u.needForm&&!u.mov;if(calm&&(this.tick+u.id)%3){u.dis*=.98;continue}
   u.stm=u.charge&&u.order.t==='attack'&&U[u.order.target]?.form==='garrison';const JX=cav?.5:sk?.7:gar?.2:sq?.12:.2,JZ=cav?.9:sk?.9:gar?0:sq?.12:.3,T0=cav?.6:art?.45:sk?.8:sq?.2:.26,T1=cav?.5:sk?.9:sq?.14:.24,W0=(sq||gar?.3:1)*(u.run||u.charge||close?.45:1)*(cav?.6:1);
   for(let i=u.o;i<u.o+u.n0;i++){if(!alive[i])continue;m++;const rn=rnd[i],cs=this.st[i];let f=-1,M=mo[i],hd=0,q=0,td=u.dir,d=0,dx=0,dz=0,hit=0;
    if(close&&(this.tick+i)%(this.foe[i]>=0?2:3)===0)this.foe[i]=this.foeNear(i,seek&&!sq&&!gar?(cav||u.stm?11:7):(cav?2.9:gar?4.4:pk?3.7:2.2),u.side);if(!close)this.foe[i]=-1;f=this.foe[i];if(f>=0&&!alive[f])f=this.foe[i]=-1;
    if(rout){const a=(hz>0?0:PI)+(rn-.5)*.9+sin(t*.45+rn*50)*.22;let ax=sin(a),az=cos(a);if(x[i]>R.x0-6&&x[i]<R.x1+6&&z[i]>R.z0-6&&z[i]<R.z1+6||(abs(x[i]+22)<38&&(hz>0?z[i]<R.z1&&z[i]>R.z0-30:z[i]>R.z0&&z[i]<R.z1+30))){ax=x[i]<-22?-1:1;az*=.35}hd=Math.atan2(ax,az);if(f>=0&&this.sw[i]>0)this.sw[i]-=DT;q=vm*(this.spd[i]||1);M=1}
    else{const p=S[this.slot[i]]||S[0];if(RF){const f=RF[min(RF.length-1,this.slot[i]/RN|0)];c=f.c;s=f.s;bx=f.x;bz=f.z;bd=f.d;vx=f.wx;vz=f.wz;vo=f.om;ox=f.ox;oz=f.oz}const a=p[0]-ox+jx[i]*JX;let b=p[1]-oz+jz[i]*JZ;if(us>.5&&!sq&&!art)b+=(sin(t*.33+p[0]*(cav?.16:.24)+u.id*2.1)*.5+sin(t*.55+rn*40)*.24)*(cav?1.7:sk?1.6:1);dx=bx+c*a+s*b-x[i];dz=bz-s*a+c*b-z[i];d=hyp(dx,dz);td=bd+p[2]+fa;let own=0;const hold=t<this.dl[i];if(hold)td=dir[i];
     if(f>=0){const ex=x[f]-x[i],ez=z[f]-z[i],e=hyp(ex,ez);const ef=U[this.un[f]],reach=cav?(u.k.lance&&u.chargeT>0?3.3:2.5):gar||ef.form==='garrison'?4.4:pk?3.5:u.sp?2.1:1.75;
      if(e<reach){eng++;hit=own=1;td=Math.atan2(ex,ez);if(cav&&u.charge&&u.speed>4){M=1;hd=u.dir;q=vm}else{if(M===1)M=0;tw[i]=1;if(!cav&&!gar&&ng[i]<=0&&this.sw[i]>.75){if(e<(pk?1.6:.8)&&rn*31%1<.7){M=5;ng[i]=.35}else if(e>(pk?3.1:1.45)&&ef.form!=='garrison'){M=2;ng[i]=.3}}}
       this.sw[i]-=DT;if(this.sw[i]<=0){this.sw[i]=(cav&&u.speed>4?.55:1.35)+this.r()*.7;let at=u.k.atk*(1-.5*u.fat),df=ef.k.def*(1-.25*ef.fat);if(u.chargeT>0)at*=cav?(u.k.lance?2.1:1.5):1.35;if(pk)at*=ef.hs?1:e>2.1?1.3:.5;else if(ef.pk&&!ef.hs&&(u.k.shd||u.k.steel))at*=u.k.steel?1.3:.8;if(cav&&ef.cls==='inf'){if(ef.form==='square'&&ef.dis<2)at*=.13;else if(ef.form==='garrison')at*=.05;else if(ef.pk&&ef.dis<2&&ef.state==='ok'&&abs(wrap(td+PI-ef.dir))<1.05)at*=.3;else if((ef.sp||this.staked(ef))&&ef.dis<2&&ef.state==='ok'&&ef.still>2&&abs(wrap(td+PI-ef.dir))<1)at*=.5;else if(!ef.k.acav)at*=1.35}if(!cav&&ef.hs){if(sq)at*=1.7;else if(pk&&abs(wrap(td-u.dir))<1.05)at*=1.9;else at*=u.k.acav?1.55:u.sp?1.1:.62}if(this.swall(ef)&&abs(wrap(td+PI-ef.dir))<1.1)df*=1.22;if(ef.form==='garrison')df*=2.3;if(ef.state==='rout')at*=1.6;if(this.w.y(x[i],z[i])>this.w.y(x[f],z[f])+.35)at*=1.12;if(this.r()<.15*at/df)this.kill(f,i,u,'x')}
       this.set(i,A.melee)}
      else if(seek&&!sq&&!gar){own=1;eng+=e<4?.5:0;M=1;hd=Math.atan2(ex,ez);q=min(vm,e*1.6+u.speed*.55);if(ef.form==='garrison'){const X=x[f],Z=z[f],w=[X-R.x0,R.x1-X,Z-R.z0,R.z1-Z],k=w.indexOf(min(...w)),ax=(k===0?R.x0-.7:k===1?R.x1+.7:X)-x[i],az=(k===2?R.z0-.7:k===3?R.z1+.7:Z)-z[i],l=hyp(ax,az);if(l<.5){M=0;q=0;td=hd}else{hd=Math.atan2(ax,az);q=min(vm,l*1.6+.5)}}}}
     if(!hit)dis+=min(8,own?1:d);
     if(!own){const w=farmN&&!gar&&d>4?this.around(x[i],z[i],x[i]+dx,z[i]+dz):null,sx=vx+vo*(c*b-s*a),sz=vz-vo*(c*a+s*b),sv=hyp(sx,sz),busy=!u.ha&&(cs===A.fire||cs===A.aim&&us<.3);
      if(w){M=1;hd=Math.atan2(w[0]-x[i],w[1]-z[i]);q=vm}
      else if(busy)M=0;
      else if(hold){if(M===1&&V0(v[i])){hd=dir[i];q=v[i]*.94}else if(M===1)M=0}// 口令还没传到：站着的接着站，走着的再走两步
      else if(!sq&&sv>.3&&(M===1||(us>.3?t-u.goT>rn*.6||d>.9:d>.55))){// 跟着队伍走：盯着自己前面的位置，走偏了就斜过去一点，走快了就慢下来等
       M=1;const g=cav?.55:.8,ux=sx+dx*g,uz=sz+dz*g,al=(ux*sx+uz*sz)/sv;if(al<sv*.35&&d<4){hd=Math.atan2(sx,sz);q=max(0,al)}else{hd=Math.atan2(ux,uz);q=min(max(vm,sv*1.15),hyp(ux,uz))*(cav?1:.97+.06*rn)}}
      else if(M===1){const h=Math.atan2(dx,dz);if(d<(cav?.5:art?.3:.17)||d<(cav?1.4:.45)&&abs(wrap(h-dir[i]))>1.1)M=0;else{hd=h;const e=u.run||sq&&d>2?vm:d>11&&!cav?max(vm,3.25):d>9?max(vm,cav?4.6:0):d>4||gar?min(vm,cav?3:2.3):cav?2.2:1.45;q=min(sq&&d>2?max(vm,4):e,max(cav?1.1:.7,d*(cav?.9:1.25)))*pc[i]}}
      else if(ng[i]<=0){const sn=sin(dir[i]),cn=cos(dir[i]),ef=dx*sn+dz*cn,el=dx*cn-dz*sn;
       if(M>=2){const e=M===2?ef:M===3?el:M===4?-el:-ef;if(d>1.7)M=1;else if(e<.05){M=0;wt[i]=-.12-.4*(rn*7.7%1)}}
       else if(d>T0+T1*(rn*5.3%1)){wt[i]+=DT;if(wt[i]>(.08+1.25*(rn*11.9%1))*W0){wt[i]=0;M=cav||art||d>1.25?1:abs(el)>abs(ef)*1.1?(el>0?3:4):ef>0?2:5}}else wt[i]=0}}}
    // 迈步
    if(ng[i]>0){ng[i]-=DT;if(ng[i]<=0&&M>=2)M=0}
    let V=v[i],nx=x[i],nz=z[i];const a=(nx+720)>>2,b=(nz+720)>>2,G=this.GW,rr=cav?1.3:.56;let ax=0,az=0,am=0;
    if(M||hit||(this.tick+i)%5===0){if(a>=0&&b>=0&&a<G&&b<G)for(let j=this.head[b*G+a],n=0;j>=0&&n<16;j=this.next[j],n++){if(j===i||!alive[j])continue;const ex=nx-x[j],ez=nz-z[j],e2=ex*ex+ez*ez;if(e2<rr*rr&&e2>1e-5){const e=Math.sqrt(e2),k=(rr-e)/e;ax+=ex*k;az+=ez*k;if(k*e>am&&(i>j||M===1))am=k*e}}}
    if(M===1){if(am){const k=cav?1.6:2.6;const ux=sin(hd)*q+ax*k,uz=cos(hd)*q+az*k;if(ux*sin(hd)+uz*cos(hd)>q*.3)hd=Math.atan2(ux,uz)}
     let da=wrap(hd-dir[i]);const tr=cav?(V>5?.17:V>2?.22:.26):V>2.6?.30:.36;dir[i]=wrap(dir[i]+clamp(da*.65,-tr,tr));da=abs(wrap(hd-dir[i]));let k=da<.4?1:da>1.25?0:(1.25-da)/.85;if(cav&&V>3)k=max(k,.45);V+=(q*k-V)*(cav?.2:q*k<V?.45:.32);if(q===0&&V<.12)V=0;nx+=sin(dir[i])*V*DT;nz+=cos(dir[i])*V*DT}
    else{if(am>(cav?.35:.2)&&!M&&!cav&&!art&&ng[i]<=0&&cs!==A.aim&&cs!==A.fire){const sn=sin(dir[i]),cn=cos(dir[i]),ef=ax*sn+az*cn,el=ax*cn-az*sn;M=abs(el)>abs(ef)*.8?(el>0?3:4):ef>0?2:5;ng[i]=.3+.4*(rn*3.3%1)}
     const da=wrap(td-dir[i]);if(M){dir[i]=wrap(dir[i]+clamp(da*.5,-.13,.13));const sp=(M===2?.85:M===5?.66:.55)*pc[i]*(sq&&us>.2?1.35:1);if(mo[i]===1)V=min(V,.3);V+=(sp-V)*.4;const h=dir[i]+(M===2?0:M===3?PI/2:M===4?-PI/2:PI);nx+=sin(h)*V*DT;nz+=cos(h)*V*DT}
     else{if(abs(da)>(tw[i]>0?.03:.13)){tw[i]+=DT;if(hit||tw[i]>.5*(rn*23.1%1))dir[i]=wrap(dir[i]+clamp(da*.6,-(cav?.2:.27),cav?.2:.27));mov++}else tw[i]=0;if(V>0){V*=cav?(V<3.6?.6:.78):.5;if(V<.1)V=0;const h=dir[i]+(mo[i]===3?PI/2:mo[i]===4?-PI/2:mo[i]===5?PI:0);if(mo[i]<2){nx+=sin(h)*V*DT;nz+=cos(h)*V*DT}else V=0}}
     if(cav&&hit&&am){const k=min(.045,am*.12)/hyp(ax,az);nx+=ax*k;nz+=az*k}}
    if(M||V)mov++;mo[i]=M;v[i]=V;
    if(!gar&&nx>R.x0-.6&&nx<R.x1+.6&&nz>R.z0-.6&&nz<R.z1+.6){const a=[nx-R.x0+.6,R.x1+.6-nx,nz-R.z0+.6,R.z1+.6-nz],b=a.indexOf(min(...a));if(b===0)nx=R.x0-.6;else if(b===1)nx=R.x1+.6;else if(b===2)nz=R.z0-.6;else nz=R.z1+.6}
    x[i]=nx;z[i]=nz;
    const go=M===1&&V>.3;
    if(cs===A.aim||cs===A.fire){if(go&&!u.ha)this.set(i,A.march);continue}if(this.st[i]===A.melee&&f>=0&&V<1.2)continue;
    let ns;if(go)ns=art&&u.guns&&!rout?A.push:V>2.9&&!cav?(u.charge&&!rout?A.charge:A.run):cav?(V>7?(u.charge?A.charge:A.run+100):V>3.6?A.run:A.march):A.march;else if(cs===A.reload&&!this.load[i])ns=A.reload;else if(cav)ns=A.idle;else if(art)ns=cs===A.ram&&t-this.t0[i]<rn*4+6?A.ram:A.idle;else if((sq||pk&&u.speed<.3&&N.length&&N[0].e.hs&&N[0].d<95)&&S[this.slot[i]]&&S[this.slot[i]][3]===0&&!M)ns=A.kneel;else if(!this.load[i]&&u.state==='ok'&&u.speed<.3)ns=A.reload;else if(u.charge||u.engaged>0||pk&&N.length&&N[0].d<60||u.k.wall&&N.length&&N[0].d<150&&this.swall(u))ns=A.guard;else if(u.tgt||N.length&&N[0].d<190&&N[0].l)ns=A.ready;else ns=A.idle;if(ns===102)ns=20;this.set(i,ns)}
   u.mov=mov;u.dis=m?dis/m:0;u.engaged=eng>max(2,m*.03)?1:max(0,u.engaged-DT*.7);if(u.engaged>0&&!rout&&u.cls==='inf'&&!u.charge&&u.order.t==='hold')u.fire=1}}
 around(x,z,tx,tz){const R=this.farmRect,e=1.2,L=R.x0-e,Q=R.x1+e,T=R.z0-e,B=R.z1+e;let t0=0,t1=1;for(const[p,d,l,h]of[[x,tx-x,L+.4,Q-.4],[z,tz-z,T+.4,B-.4]]){if(abs(d)<1e-6){if(p<l||p>h)return null}else{let a=(l-p)/d,b=(h-p)/d;if(a>b)[a,b]=[b,a];t0=max(t0,a);t1=min(t1,b);if(t0>=t1)return null}}let bd=1e9,bp=null;for(const c of[[L-1,T-1],[Q+1,T-1],[Q+1,B+1],[L-1,B+1]]){const a=hyp(c[0]-x,c[1]-z);if(a<2.2)continue;const mx=(c[0]+x)/2,mz=(c[1]+z)/2;const cr=mx>L+.5&&mx<Q-.5&&mz>T+.5&&mz<B-.5;const l=a+hyp(tx-c[0],tz-c[1])+(cr?300:0);if(l<bd){bd=l;bp=c}}return bp}
 // ---------- 火炮 ----------
 guns(u){const k=u.k;const crew=new Array(u.guns.length).fill(0);for(let i=u.o;i<u.o+u.n0;i++)if(this.alive[i])crew[(i-u.o)/6|0]++;const mv=u.speed>.15;
  if(this.tick%5===u.id%5){let best=null,bs=-1e9,bd=0;if(u.will||u.order.t==='attack')for(const q of this.near[u.id]){const e=q.e;if(!q.l||q.d>k.range||e.state==='gone')continue;const a=abs(wrap(Math.atan2(e.x-u.x,e.z-u.z)-u.dir));if(a>.62)continue;if(this.blocked(u,e,q.d,true))continue;let s=(e.form==='column'?160:e.form==='square'?190:e.form==='garrison'?-150:80)-q.d*.35+(q.d<190?160:0)-(e.state==='rout'?150:0)-(e.cls==='art'?15:0)-(e.cls==='gen'?130:0);if(u.order.target===e.id)s+=400;if(u.tgt===e)s+=25;if(s>bs){bs=s;best=e;bd=q.d}}u.tgt=best;u.tgtD=bd}
  u.guns.forEach((g,i)=>{g.crew=crew[i];const w=this.gunPos(u,i),X=w[0]-g.x,Z=w[1]-g.z,d=hyp(X,Z);let a=u.dir,go=0;if(d>(g.roll?.06:.4)){const h=Math.atan2(X,Z),f=wrap(h-g.dir),bk=abs(f)>PI/2&&d<17,r=bk?wrap(f+PI):f;a=d>.9?g.dir+r:g.dir;go=max(0,cos(r));if(d>.9)go=go>.8?go:0;const s=min(1,1.75*max(1,k.spd||1)*DT*go/d);g.x+=X*s;g.z+=Z*s}g.roll=d>(g.roll?.06:.4)&&go>0;const e=u.tgt;if(e&&!mv)a=Math.atan2(e.x-g.x,e.z-g.z);const da=wrap(a-g.dir);g.dir=wrap(g.dir+clamp(da,-.045,.045));if(crew[i]<1)return;
   if(mv||u.engaged>0)return;if(g.bt>0){g.bt-=DT;if(e&&e.n>0&&g.crew>1)this.rake(u,g,e);else g.bt=0;return}g.tm-=DT*(.35+.65*min(1,crew[i]/5))*(1-.25*u.fat);
   if(g.tm>2&&g.tm<k.reload*.72){const q=u.o+i*6;if(this.alive[q]&&this.st[q]===A.idle)this.set(q,A.ram)}
   if(g.tm<=0&&e&&e.n>0&&u.ammo>0&&abs(da)<.06&&u.still>2.5){g.tm=k.reload*(.85+.3*this.r());g.t0=this.t;u.ammo-=(k.mg?.5:1)/u.guns.length;if(k.mg)g.bt=1.5+this.r()*.7;else this.cannon(u,g,e)}})}
 // 机枪：一梭子一秒半，枪口左右摆，越密的队伍挨得越多
 rake(u,g,e){const n=3;this.say({k:'mg',x:g.x+sin(g.dir)*1.5,y:this.w.y(g.x,g.z)+1.05,z:g.z+cos(g.dir)*1.5,d:g.dir,u:u.id});const by={side:u.side,x:g.x,z:g.z,get kills(){return u.kills},set kills(v){u.kills=v}};for(let q=0;q<n;q++){const j=this.pick(e);if(j<0)return;const d=hyp(this.x[j]-g.x,this.z[j]-g.z),f=e.form;let p=(.17*Math.exp(-d/120)+.018)*u.k.acc*(f==='column'?1.5:f==='square'?1.6:f==='skirm'?.4:f==='garrison'?.15:e.k.ranks>3?1.3:1);if(e.cls==='cav')p*=1.15;if(e.cls==='art')p*=.5;if(e.cls==='gen')p*=.3;if(this.r()<p)this.kill(j,-1,by,'m');else if(this.r()<.12)this.say({k:'dirt',x:this.x[j]+(this.r()-.5)*5,z:this.z[j]+(this.r()-.5)*5,s:.45})}}
 // 炮弹落地开花
 burst(b,x,y,z){const R=4.6,u=b.u,by={side:u.side,x,z,get kills(){return u.kills},set kills(v){u.kills=v}},a0=(x-R+720)>>2,a1=(x+R+720)>>2,b0=(z-R+720)>>2,b1=(z+R+720)>>2,G=this.GW;this.say({k:'burst',x,y,z});for(let q=max(0,b0);q<=min(G-1,b1);q++)for(let p=max(0,a0);p<=min(G-1,a1);p++)for(let j=this.head[q*G+p];j>=0;j=this.next[j]){if(!this.alive[j]||this.units[this.un[j]].side===u.side)continue;const d=hyp(this.x[j]-x,this.z[j]-z);if(d<R&&this.r()<.36*(1-d/R)+.03)this.kill(j,-1,by,'c')}}
 cannon(u,g,e){const j=this.pick(e);if(j<0)return;const mx=g.x+sin(g.dir)*1.9,mz=g.z+cos(g.dir)*1.9,my=this.w.y(g.x,g.z)+1.05;let tx=this.x[j],tz=this.z[j];if(e.speed>.5){const t=hyp(tx-mx,tz-mz)/240;tx+=sin(e.dir)*e.speed*t;tz+=cos(e.dir)*e.speed*t}const d=hyp(tx-mx,tz-mz);const can=d<175&&e.form!=='garrison';this.say({k:'cannon',x:mx,y:my,z:mz,d:g.dir,can,u:u.id});
  if(can){const P=40,sp=.085;for(let q=0;q<P;q++){const a=Math.atan2(tx-mx,tz-mz)+(this.r()+this.r()-1)*sp,L=d*(.7+.9*this.r());const px=mx+sin(a)*L,pz=mz+cos(a)*L;const h=this.at(px,pz,1.15,u.side);if(h>=0&&this.r()<.42*Math.exp(-d/200))this.kill(h,-1,{side:u.side,x:mx,z:mz,get kills(){return u.kills},set kills(v){u.kills=v}},'c');else if(q%6===0)this.say({k:'dirt',x:px,z:pz,s:.5})}return}
  const V=240,a=Math.atan2(tx-mx,tz-mz)+(this.r()+this.r()-1)*.0095/u.k.acc,ty=this.w.y(tx,tz)+.9,t=d/V,vy=(ty-my)/t+.5*9.8*t+(this.r()+this.r()-1)*2.4;this.balls.push({x:mx,y:my,z:mz,px:mx,py:my,pz:mz,vx:sin(a)*V,vz:cos(a)*V,vy,e:7,u,b:0,t:0})}
 at(x,z,R,side){const a=(x+720)>>2,b=(z+720)>>2,G=this.GW;let bd=R*R,bj=-1;for(let q=max(0,b-1);q<=min(G-1,b+1);q++)for(let p=max(0,a-1);p<=min(G-1,a+1);p++)for(let j=this.head[q*G+p];j>=0;j=this.next[j]){if(!this.alive[j]||this.units[this.un[j]].side===side)continue;const d=(this.x[j]-x)**2+(this.z[j]-z)**2;if(d<bd){bd=d;bj=j}}return bj}
 fly(){const B=this.balls;if(this.arr.length)this.arr=this.arr.filter(a=>{if(a[0]>this.t)return true;this.kill(a[1],a[2],a[3],'a');return false});for(let q=B.length-1;q>=0;q--){const b=B[q];b.px=b.x;b.py=b.y;b.pz=b.z;b.t+=DT;const sp=hyp(b.vx,b.vz),n=max(2,Math.ceil(sp*DT/1.6)),h=DT/n;let dead=false;const R=this.farmRect;for(let i=0;i<n&&!dead;i++){b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h;b.vy-=9.8*h;const g=this.w.y(b.x,b.z);if(b.y<g+.08&&b.u.k.shell){this.burst(b,b.x,g+.2,b.z);dead=true;break}if(b.y<g+.08){b.y=g+.08;const s=hyp(b.vx,b.vz);this.say({k:'dirt',x:b.x,z:b.z,s:1.2*(b.b?.6:1)});b.b++;b.vy=abs(b.vy)*.32+s*.022;b.vx*=.62;b.vz*=.62;b.e-=2;if(b.b>4||s<45||b.e<=0){dead=true;break}}
    if(b.x>R.x0&&b.x<R.x1&&b.z>R.z0&&b.z<R.z1&&b.y<g+5){this.say({k:'dirt',x:b.x,z:b.z,s:1,w:1});if(this.farm.unit&&this.farm.unit.side!==b.u.side&&this.r()<.55){const j=this.at(b.x,b.z,7,b.u.side);if(j>=0)this.kill(j,-1,b.u,'c')}dead=true;break}
    if(b.y<g+2.3){const cavh=b.y>g+1.75;const j=this.at(b.x,b.z,.5,b.u.side);if(j>=0&&b.u.k.shell){this.burst(b,b.x,b.y,b.z);dead=true;break}if(j>=0&&(!cavh||this.units[this.un[j]].cls!=='inf')){this.kill(j,-1,{side:b.u.side,x:b.x-b.vx,z:b.z-b.vz,get kills(){return b.u.kills},set kills(v){b.u.kills=v}},'c');this.next2=0;b.e-=1.5;b.vx*=.965;b.vz*=.965;if(b.e<=0)dead=true}}
    if(abs(b.x)>1200||abs(b.z)>1200)dead=true}if(dead||b.t>7)B.splice(q,1)}}
 // ---------- 目标与胜负 ----------
 objectives(){if(this.sc.field)return this.field();const F=this.farm,R=this.farmRect;const pw=(x,z,r)=>{const c=[0,0];for(const u of this.units)if(u.n>0&&u.state==='ok'&&u.cls!=='art'&&hyp(u.x-x,u.z-z)<r)c[u.side]+=u.n*(u.cls==='inf'?1:.8);return c};
  if(F.unit&&F.unit.n>0&&F.unit.state==='ok'){if(F.owner!==F.unit.side){F.owner=F.unit.side;this.say({k:'msg',side:F.owner,s:`${this.sc.sides[F.owner].name}占领${this.farmRect.name}`,good:F.owner,big:1})}F.cap=0}
  else{const c=pw(-22,-6,82);const s=c[0]>c[1]*1.6&&c[0]>20?0:c[1]>c[0]*1.6&&c[1]>20?1:-1;if(s>=0&&s!==F.owner){F.cap+=s===0?1:-1;if(abs(F.cap)>=18){F.owner=s;F.cap=0;this.say({k:'msg',side:s,s:`${this.sc.sides[s].name}占领${this.farmRect.name}`,good:s,big:1})}}else F.cap*=.9}
  const C=this.sc.cross,q=pw(C.x,C.z,C.r),K=this.cross;const s=q[0]>q[1]*1.7&&q[0]>30?0:q[1]>q[0]*1.7&&q[1]>30?1:-1;if(K.owner<0)K.owner=1;if(s>=0&&s!==K.owner){K.cap+=1;if(K.cap>=20){K.owner=s;K.cap=0;this.say({k:'msg',side:s,s:`${this.sc.sides[s].name}控制十字路口`,good:s,big:1})}}else K.cap=max(0,K.cap-1);
  if(F.owner===0&&K.owner===0){const w=pw(C.x,C.z,100);this.contest=w[1]>w[0]*.4;if(!this.contest)this.hold++}else{this.hold=0;this.contest=false}
  const st=[0,1].map(s=>{let a=0,b=0;for(const u of this.units)if(u.side===s&&u.cls!=='gen'){const w=u.cls==='inf'?1:u.cls==='cav'?2.2:2.5;b+=u.n0*w;if(u.state==='ok')a+=u.n*w}return a/b});this.str=st;let win=-1,why='';if(st[0]<.34){win=1;why='法军士气崩溃，全线后撤'}else if(st[1]<.34){win=0;why='联军防线瓦解'}else if(this.hold>=80){win=0;why='法军同时控制拉海圣与十字路口，联军中央被切断'}else if(this.t>=this.sc.time){win=1;why='联军撑到普鲁士军抵达'}
  if(win>=0){this.over={win,why};this.say({k:'over',win,why})}}
 // 遭遇战的胜负：打垮对方；攻防战还看据点；到时间比剩余战力
 field(){const F=this.farm,sc=this.sc,P=sc.point,N=i=>sc.sides[i].name,K=this.pt??={owner:P?P.def:-1,cap:0};
  const pw=(x,z,r)=>{const c=[0,0];for(const u of this.units)if(u.n>0&&u.state==='ok'&&u.cls!=='art'&&hyp(u.x-x,u.z-z)<r)c[u.side]+=u.n*(u.cls==='inf'?1:.8);return c};
  if(F.unit&&(F.unit.n<1||F.unit.state!=='ok'))F.unit=null;if(F.unit&&F.owner!==F.unit.side){F.owner=F.unit.side;if(this.t>1)this.say({k:'msg',side:F.owner,s:`${N(F.owner)}占领${this.farmRect.name}`,good:F.owner,big:1})}
  if(P){const q=pw(P.x,P.z,P.r),g=P.farm?F.unit:null;const s=g?g.side:q[0]>q[1]*1.7&&q[0]>30?0:q[1]>q[0]*1.7&&q[1]>30?1:-1;if(s>=0&&s!==K.owner){K.cap++;if(K.cap>=20||g){K.owner=s;K.cap=0;this.say({k:'msg',side:s,s:`${N(s)}控制${P.name}`,good:s,big:1})}}else K.cap=max(0,K.cap-1);
   const a=1-P.def;if(K.owner===a){const w=pw(P.x,P.z,P.r+30);this.contest=w[P.def]>w[a]*.4;if(!this.contest)this.hold++}else{this.hold=0;this.contest=false}}
  const st=[0,1].map(s=>{let a=0,b=0;for(const u of this.units)if(u.side===s&&u.cls!=='gen'){const w=(u.k.cost||100)/(u.k.n||100);b+=u.n0*w;if(u.state==='ok')a+=u.n*w}return b?a/b:0});this.str=st;let win=-1,why='';const L=.34;
  if(st[0]<L&&st[1]<L){win=abs(st[0]-st[1])<.02?2:st[0]>st[1]?0:1;why=win===2?'两军都打光了，谁也没能留在战场上':`${N(win)}付出惨重代价，守住了战场`}
  else if(st[0]<L||st[1]<L){win=st[0]<L?1:0;why=`${N(1-win)}士气崩溃，全线后撤`}
  else if(P&&this.hold>=60){win=1-P.def;why=`${N(win)}夺下并守住了${P.name}`}
  else if(this.t>=sc.time){if(P){win=P.def;why=`${N(win)}守住了${P.name}`}else{const d=st[0]-st[1];win=abs(d)<.05?2:d>0?0:1;why=win===2?'天色将晚，两军各自收兵':`时限已到，${N(win)}剩下的兵力更多`}}
  if(win>=0){this.over={win,why};this.say({k:'over',win,why})}}
}
