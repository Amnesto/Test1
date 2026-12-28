// 一张地图 = 一份描述 → 高程、地物、河流、桥、树、房屋。纯逻辑，模拟和画面用同一份结果
import {World} from './sim.js';import {boxes as wbox} from './core.js';export {GNAME,TV,COV} from './tac.js';
const {abs,min,max,hypot,sqrt,sin,cos,atan2,PI,floor,round,exp}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const C={open:0,wood:1,bush:2,ford:3,deep:4,bog:5,road:6,bridge:7,house:8,wall:9,rock:10,yard:11,ice:12,paddy:13,grove:14,works:15};
export const G={n:350,half:700,st:4};
const NN=G.n;
// ---------- 噪声 ----------
const hs=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,144269)|0;h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>16,2246822519);return((h^h>>>15)&0xffffff)/16777216};
export const noise=(x,y,s=0)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(hs(i,j,s)*(1-u)+hs(i+1,j,s)*u)*(1-v)+(hs(i,j+1,s)*(1-u)+hs(i+1,j+1,s)*u)*v};
export const fbm=(x,y,o=4,s=0)=>{let a=.5,t=0,q=0;for(let k=0;k<o;k++){t+=a*noise(x,y,s+k*17);q+=a;a*=.5;x=x*2.03+11.7;y=y*2.03+5.3}return t/q};
export const rng=s=>()=>{let t=s+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const seedOf=n=>{let h=2166136261;for(const c of n)h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0};
// ---------- 折线：带分格，问最近距离 ----------
export class Line{
 constructor(P,R=90,wob=0,seed=1){const Q=[];for(let i=0;i<P.length;i+=2)Q.push([P[i],P[i+1]]);this.L=wob<0?Q:smooth(Q,wob,seed);const L=this.L;this.s=[0];for(let i=1;i<L.length;i++)this.s.push(this.s[i-1]+hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));this.len=this.s[L.length-1];this.R=R;this.b=new Map;const c=this.c=50;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],x0=floor((min(a[0],b[0])-R)/c),x1=floor((max(a[0],b[0])+R)/c),z0=floor((min(a[1],b[1])-R)/c),z1=floor((max(a[1],b[1])+R)/c);for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const k=x*4096+z;let q=this.b.get(k);if(!q)this.b.set(k,q=[]);q.push(i)}}this.o={d:1e9,s:0,sd:1}}
 at(x,z){const o=this.o,q=this.b.get(floor(x/this.c)*4096+floor(z/this.c));o.d=1e9;if(!q)return o;let bd=1e18;const L=this.L;for(const i of q){const a=L[i],b=L[i+1],vx=b[0]-a[0],vz=b[1]-a[1],n=vx*vx+vz*vz||1e-9,t=clamp(((x-a[0])*vx+(z-a[1])*vz)/n,0,1),dx=x-a[0]-t*vx,dz=z-a[1]-t*vz,d=dx*dx+dz*dz;if(d<bd){bd=d;o.s=this.s[i]+t*(this.s[i+1]-this.s[i]);o.sd=vx*dz-vz*dx>0?1:-1;o.i=i;o.t=t}}o.d=sqrt(bd);return o}
 pt(s){const S=this.s,L=this.L;let i=1;while(i<S.length-1&&S[i]<s)i++;const a=L[i-1],b=L[i],l=S[i]-S[i-1]||1,t=clamp((s-S[i-1])/l,0,1);return[mix(a[0],b[0],t),mix(a[1],b[1],t),(b[0]-a[0])/l,(b[1]-a[1])/l]}
}
function smooth(Q,wob,seed){if(Q.length<2)return Q;const O=[],n=Q.length,p=i=>Q[clamp(i,0,n-1)];for(let i=0;i<n-1;i++){const a=p(i-1),b=p(i),c=p(i+1),d=p(i+2),m=max(1,round(hypot(c[0]-b[0],c[1]-b[1])/13));for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3);O.push([f(0),f(1)])}}O.push(Q[n-1].slice());if(wob)for(const o of O){const a=noise(o[0]/70+3,o[1]/70,seed)-.5,b=noise(o[0]/70,o[1]/70+9,seed+5)-.5;o[0]+=a*wob*2;o[1]+=b*wob*2}return O}
// 椭圆带噪声的边界：<0 在里面，单位约等于米
const blob=(x,z,e,s)=>{const r=e[5]||0,X=x-e[0],Z=z-e[1],c=r?cos(r):1,q=r?sin(r):0,u=(X*c+Z*q)/e[2],v=(-X*q+Z*c)/e[3],m=min(e[2],e[3]),d=hypot(u,v);if(d>2.2)return(d-1)*m;return(d-1)*m+(fbm(x/46+s,z/46-s,3,s)-.5)*m*(e[2]>160?.7:.85)};
const seg=(a,b,c,d)=>{const r=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]);if(abs(r)<1e-9)return null;const t=((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))/r,u=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/r;return t>=0&&t<=1&&u>=0&&u<=1?[t,u]:null};
// ---------- 网格坐标（和滑铁卢那块地一样：中间 3 米一格，往外越来越疏）----------
const AXIS=(()=>{const xs=[600];for(let k=1;k<60;k++){const v=600+4*((1.105**k-1)/.105);if(v<11900)xs.push(v)}const L=xs.slice(1).reverse().map(v=>-v);for(let i=0;i<401;i++)L.push(-600+3*i);return{a:Float32Array.from(L.concat(xs.slice(1))),i0:xs.length-1}})();
export const META={n:AXIS.a.length,i0:AXIS.i0,inner:401,step:3,half:600,mapHalf:700,farHalf:6000,ohain:[[-1e4,1e5],[1e4,1e5]],road:[],farm:[0,0]};
// ---------- 房屋样式：长、宽、墙高、屋顶坡 ----------
export const HS={eur:{w:[9,15],d:[6.5,8],h:[3,5.4],pr:.9},eng:{w:[8,13],d:[5.4,6.6],h:[2.6,4.6],pr:1.1},ger:{w:[10,16],d:[7.5,9.5],h:[3.2,5.4],pr:1.15},slav:{w:[7,11],d:[5.6,6.8],h:[2.6,3],pr:.95},med:{w:[8,13],d:[6,8.5],h:[3,5.8],pr:.42},gre:{w:[9,14],d:[8,11],h:[3,4.4],pr:.36},mud:{w:[7,12],d:[6,9],h:[3,4.4],pr:0},cn:{w:[10,15],d:[5.6,7],h:[2.9,3.4],pr:.72},cnt:{w:[9,13],d:[5,6],h:[2.5,2.9],pr:.7},jp:{w:[9,14],d:[7,9],h:[2.6,2.9],pr:1.25},machi:{w:[6,9],d:[9,13],h:[3.6,4.8],pr:.55},mx:{w:[6,11],d:[5,7],h:[2.8,3.4],pr:0},inca:{w:[8,13],d:[5.6,6.8],h:[2.8,3.3],pr:1.3},usa:{w:[8,12],d:[6,7.5],h:[4.6,5.4],pr:.8},zulu:{w:[4.4,5.4],d:[4.4,5.4],h:[1,1],pr:0,rnd:1},celt:{w:[8,10],d:[8,10],h:[1.7,1.9],pr:0,rnd:1},germ:{w:[13,20],d:[5.6,6.6],h:[1.9,2.2],pr:1.35},yurt:{w:[5.6,6.4],d:[5.6,6.4],h:[1.7,1.9],pr:0,rnd:1},tent:{w:[4,5],d:[3.6,4.2],h:[.3,.4],pr:1.3}};
// ---------- 生成 ----------
export class Land extends World{
 constructor(D){super({...META},AXIS.a,null,null);this.D=D;const sd=this.sd=seedOf(D.n)%9973,R=rng(sd*7+1),n=NN*NN;this.R=R;
  this.gc=new Uint8Array(n);this.sf={road:new Float32Array(n).fill(40),water:new Float32Array(n).fill(40),wood:new Float32Array(n).fill(40),bush:new Float32Array(n),bog:new Float32Array(n).fill(40),yard:new Float32Array(n).fill(40),rock:new Float32Array(n),pad:new Float32Array(n).fill(40),ice:new Float32Array(n)};
  this.lines();this.heights();this.codes();this.village();this.plants();this.finish()}
 // 起伏：噪声 + 手写的山丘、山脊、坡、台地
 base(x,z){const D=this.D,s=this.sd,N=D.nz||[7,260];let h=(fbm(x/N[1]+s,z/N[1]-s,4,s)-.5)*2*N[0]+(fbm(x/38+s,z/38,3,s+3)-.5)*.9+(fbm(x/9,z/9+s,2,s+4)-.5)*.16;const r=max(abs(x),abs(z));if(r>640){const F=D.far??26,k=ss(640,2600,r);h=h*(1-k*.5)+(fbm(x/1500+s,z/1500-s,4,s+7)-.42)*2*F*k}
  for(const f of D.h||[]){const k=f[0];if(k==='h'){const[,X,Z,a,b,H,ro=0,fl=0]=f,dx=x-X,dz=z-Z;if(abs(dx)>max(a,b)*1.1||abs(dz)>max(a,b)*1.1)continue;const c=cos(ro),q=sin(ro),d=hypot((dx*c+dz*q)/a,(-dx*q+dz*c)/b)+(fbm(x/70+s,z/70,2,s+9)-.5)*.16;h+=H*(1-ss(fl,1,d))}
   else if(k==='s'){const[,x0,z0,x1,z1,H]=f,vx=x1-x0,vz=z1-z0,w=(fbm(x/120,z/120+s,2,s+12)-.5)*.35;h+=H*ss(0,1,((x-x0)*vx+(z-z0)*vz)/(vx*vx+vz*vz)+w)}
   else if(k==='t'){const[,x0,z0,x1,z1,H,m,a,b]=f,vx=x1-x0,vz=z1-z0,l=hypot(vx,vz),t=((x-x0)*vx+(z-z0)*vz)/(l*l),u=((x-x0)*vz-(z-z0)*vx)/l;if(t>0){const w=ss(a-95,a,u)*ss(b+95,b,u),q=min(m,t*m),i=floor(q),g=q-i;h+=H/m*(i+ss(.80,.995,g))*w}}}
  for(const r of this.rg){const o=r.at(x,z);if(o.d<r.w)h+=r.H*(1-ss(r.fl,1,o.d/r.w))}return h}
 lines(){const D=this.D,s=this.sd;this.rg=(D.h||[]).filter(f=>f[0]==='r').map(f=>{const l=new Line(f[1],f[2]+4,f[5]??14,s);l.w=f[2];l.H=f[3];l.fl=f[4]||0;return l});
  this.roads=(D.rd||[]).map((r,i)=>{const p=r.p||r,l=new Line(p,60,r.k==='rail'?0:r.wob??5,s+i);l.w=r.w||(r.k==='pave'?3.2:2.4);l.k=r.k||'dirt';l.t=r.t;return l});
  this.rv=(D.rv||[]).map((r,i)=>{const p=r.p.slice(),n=p.length,a=hypot(p[0]-p[2],p[1]-p[3])||1,b=hypot(p[n-2]-p[n-4],p[n-1]-p[n-3])||1;/* 两头接着往远处流 */if(abs(p[0])>600||abs(p[1])>600)p.unshift(p[0]+(p[0]-p[2])/a*1500,p[1]+(p[1]-p[3])/a*1500);if(abs(p[p.length-2])>600||abs(p[p.length-1])>600){const m=p.length;p.push(p[m-2]+(r.p[n-2]-r.p[n-4])/b*1500,p[m-1]+(r.p[n-1]-r.p[n-3])/b*1500)}const l=new Line(p,130,r.wob??16,s+40+i);l.hw=max(7,r.w)/2;l.deep=r.d;l.r=r;return l});
  this.wl=(D.wl||[]).map((w,i)=>{const l=new Line(w.p,40,w.k==='c'||w.k==='p'?0:w.wob??2,s+80+i);l.k=w.k;l.H=w.H;l.w=w.w;l.o_=w;return l});
  // 路和河相交的地方：桥或渡口
  this.bd=[];this.fd=[];for(const r of this.rv){r.x=[];const mk=(x,z,vx,vz,w,k)=>{const o=r.at(x,z);if(o.d>40)return;const l=hypot(vx,vz)||1,q=r.pt(o.s);/* 桥尽量垂直于河，不跟着路歪太多 */let nx=-q[3],nz=q[2];if(nx*vx+nz*vz<0)nx=-nx,nz=-nz;nx=nx*.6+vx/l*.4;nz=nz*.6+vz/l*.4;const m=hypot(nx,nz)||1;nx/=m;nz/=m;if(r.x.some(e=>abs(e.s-o.s)<e.w/2+w/2+6))return;const e={s:o.s,x:q[0],z:q[1],nx,nz,w,k,r};r.x.push(e);(k==='ford'?this.fd:this.bd).push(e)};
   for(const f of r.r.br||[])mk(f[0],f[1],...(()=>{const q=r.pt(r.at(f[0],f[1]).s);return[-q[3],q[2]]})(),f[2]||7,f[3]||'stone');for(const f of r.r.fd||[])mk(f[0],f[1],...(()=>{const q=r.pt(r.at(f[0],f[1]).s);return[-q[3],q[2]]})(),f[2]||40,'ford');
   if(r.deep||r.r.xb)for(const d of this.roads){const A=d.L,B=r.L;for(let i=1;i<A.length;i++)for(let j=1;j<B.length;j++){if(abs(A[i][0]-B[j][0])>40||abs(A[i][1]-B[j][1])>40)continue;const q=seg(A[i-1],A[i],B[j-1],B[j]);if(q)mk(mix(A[i-1][0],A[i][0],q[0]),mix(A[i-1][1],A[i][1],q[0]),A[i][0]-A[i-1][0],A[i][1]-A[i-1][1],r.r.bw||7,r.r.xb||(d.k==='pave'||d.k==='rail'?'stone':'wood'))}}}}
 heights(){const D=this.D,n=this.n,ax=this.axis,h=this.h=new Float32Array(n*n);
  // 水位：沿河取两岸低处，顺流只降不升
  for(const r of this.rv){const L=r.L,m=L.length,v=r.lv=new Float32Array(m);for(let i=0;i<m;i++){const q=r.pt(r.s[i]),w=r.hw+9;let y=1e9;for(const k of[-1,-.5,0,.5,1])y=min(y,this.base(L[i][0]-q[3]*w*k,L[i][1]+q[2]*w*k));v[i]=y-(r.r.bank??(r.deep?1.1:.55))}const f=v[0]<v[m-1]?-1:1;let y=1e9;for(let a=f>0?0:m-1;a>=0&&a<m;a+=f)v[a]=y=min(y,v[a]);for(let k=0;k<4;k++)for(let i=1;i<m-1;i++)v[i]=v[i]*.5+(v[i-1]+v[i+1])*.25}
  this.lk=(D.lk||[]).map((e,i)=>{let y=1e9;for(let a=0;a<14;a++)y=min(y,this.base(e[0]+cos(a*.449)*e[2]*1.05,e[1]+sin(a*.449)*e[3]*1.05));return{e,y:y-.35,ice:e[4]==='ice',dry:e[4]==='shallow',s:this.sd+60+i}});
  if(D.sea){let y=1e9;const[nx,nz,d]=D.sea;for(let a=-700;a<=700;a+=70)y=min(y,this.base(nx*(d-40)-nz*a,nz*(d-40)+nx*a));this.sea={nx,nz,d,y:min(y-1.2,D.sea[3]??1e9)}}
  this.fts=(D.ft||[]).map(f=>{const[x,z,w,d,k,name]=f;let y=0,c=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){y+=this.base(x+a*w*.4,z+b*d*.4);c++}return{x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,x,z,w,d,k,name,y:y/c+(k==='tell'||k==='castle'?1:0)}});
  // 桥面
  for(const b of this.bd){const o=b.r.at(b.x,b.z),lv=mix(b.r.lv[o.i],b.r.lv[o.i+1],o.t),L=b.r.hw*1.12+5.5;b.L=L;b.lv=lv;const y0=this.base(b.x-b.nx*(L+4),b.z-b.nz*(L+4)),y1=this.base(b.x+b.nx*(L+4),b.z+b.nz*(L+4)),t=lv+(b.k==='pont'?.75:b.k==='stone'?1.9:1.45);b.y0=max(t,min(y0,t+2.4));b.y1=max(t,min(y1,t+2.4));b.arch=b.k==='stone'?min(1.5,L*.06):b.k==='pont'?0:.25}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)h[j*n+i]=this.carve(ax[i],ax[j]);this.wh=null}
 // 河道、湖、海、堤、院基、桥头
 carve(x,z){let h=this.base(x,z);
  for(const f of this.fts){const d=max(abs(x-f.x)-f.w/2,abs(z-f.z)-f.d/2);if(d<46)h=mix(f.y,h,ss(1.5,46,d))}
  for(const l of this.wl){const k=l.k;if(k!=='t'&&k!=='y'&&k!=='r'&&k!=='d')continue;const o=l.at(x,z);if(o.d>40)continue;const H=l.H??(k==='r'?1.7:k==='d'?-1.1:k==='y'?1.4:2),w=l.w??(k==='r'?2.4:k==='d'?2.2:3.2);const e=ss(0,8,o.s)*ss(l.len,l.len-8,o.s);h+=H*(1-ss(w,w+max(3.2,abs(H)*1.7),o.d))*e;if(k==='r')h-=1.1*exp(-(((o.d*(l.o_.f??1)*(o.sd>0?1:-1)-w-5.2)/1.9)**2))*e}
  for(const r of this.rv){const o=r.at(x,z);if(o.d>125)continue;const lv=mix(r.lv[o.i],r.lv[o.i+1]??r.lv[o.i],o.t),w=r.hw*(1+.24*(noise(o.s/55,3,this.sd)-.5)*2),k=ss(w,w+30+max(0,h-lv)*2.6,o.d);let f=r.deep?0:1;for(const e of r.x)if(e.k==='ford')f=max(f,1-ss(e.w/2,e.w/2+9,abs(o.s-e.s)));
   if(o.d>w)h=mix(min(h,lv+.45+(o.d-w)*.10),h,k);else{const q=1-(o.d/w)**2;h=lv+.4*(1-min(1,q*3))-(f?mix(1.7,r.r.dep??.42,f):1.7)*min(1,q*1.6)}}
  for(const l of this.lk){const d=blob(x,z,l.e,l.s);if(d<45){const t=ss(0,45,d);h=d>0?mix(min(h,l.y+.35+d*.07),h,t):l.ice?l.y-.0:l.y-min(l.dry?.35:2,-d*.12)}}
  if(this.sea){const d=x*this.sea.nx+z*this.sea.nz-this.sea.d+(fbm(x/130+5,z/130,3,this.sd+2)-.5)*50;if(d>-90)h=d<0?mix(this.sea.y+.25-d*.045,h,ss(0,-90,d)):this.sea.y+.25-min(9,d*.055)}
  for(const b of this.bd){const X=x-b.x,Z=z-b.z,u=X*b.nx+Z*b.nz,v=abs(X*b.nz-Z*b.nx);if(abs(u)<b.L-1.6||abs(u)>b.L+26||v>b.w/2+13)continue;const y=u<0?b.y0:b.y1;h=mix(y,h,max(ss(2,26,abs(u)-b.L),ss(b.w/2+1.5,b.w/2+13,v)))}
  return h}
 // 桥面高度；不在桥上返回 null
 deck(x,z){for(const b of this.bd){const X=x-b.x,Z=z-b.z,u=X*b.nx+Z*b.nz;if(abs(u)>b.L+.6||abs(X*b.nz-Z*b.nx)>b.w/2+.25)continue;const t=clamp((u/b.L+1)/2,0,1);return mix(b.y0,b.y1,t)+b.arch*(1-(2*t-1)**2)}return null}
 h_(x,z){return super.y(x,z)}
 y(x,z){if(this.gc){const i=(x+700)>>2,j=(z+700)>>2;if(i>=0&&j>=0&&i<NN&&j<NN&&this.gc[j*NN+i]===7){const y=this.deck(x,z);if(y!==null)return y}else if(this.lw&&i>=0&&j>=0&&i<NN&&j<NN&&this.gc[j*NN+i]===9){/* 翻过矮墙、栅栏 */let m=9;for(const l of this.lw)m=min(m,l.at(x,z).d);if(m<.6)return super.y(x,z)+.95*(1-ss(.18,.6,m))}}return super.y(x,z)}
 at(x,z){const i=(x+700)>>2,j=(z+700)>>2;return i<0||j<0||i>=NN||j>=NN?0:this.gc[j*NN+i]}
 // 过不去的地方：深水（桥面以外）
 // 这一点的水面有多高（没有水返回 undefined）
 lvl(x,z){let y;for(const r of this.rv){const o=r.at(x,z);if(o.d<r.hw*1.4+3)y=max(y??-1e9,mix(r.lv[o.i],r.lv[o.i+1]??r.lv[o.i],o.t))}for(const l of this.lk){const e=l.e,c=cos(e[5]||0),s=sin(e[5]||0),a=x-e[0],b=z-e[1],u=(a*c+b*s)/e[2],w=(-a*s+b*c)/e[3];if(u*u+w*w<1.4)y=max(y??-1e9,l.y)}if(this.sea&&x*this.sea.nx+z*this.sea.nz>this.sea.d-20)y=max(y??-1e9,this.sea.y);return y}
 wet(x,z){const c=this.at(x,z);return c===4||c===7&&this.deck(x,z)===null&&this.sf.water[((z+700)>>2)*NN+((x+700)>>2)]<-.5}
 codes(){const D=this.D,g=this.gc,S=this.sf,s=this.sd,R=D.rock,ms=D.ms||[],wd=D.wd||[],sb=D.sb||[];
  for(let j=0;j<NN;j++)for(let i=0;i<NN;i++){const x=-698+4*i,z=-698+4*j,k=j*NN+i;let c=0,b=0;
   let w=40;for(const e of wd){if(e[4]==='grove'||e[4]==='olive'||e[4]==='orch'||e[4]==='palm')continue;w=min(w,blob(x,z,e,s+20))}let gr=40;for(const e of wd)if(e[4]==='grove'||e[4]==='olive'||e[4]==='orch'||e[4]==='palm')gr=min(gr,e[4]==='orch'||e[4]==='olive'?max(abs((x-e[0])*cos(e[5]||0)+(z-e[1])*sin(e[5]||0))-e[2],abs(-(x-e[0])*sin(e[5]||0)+(z-e[1])*cos(e[5]||0))-e[3]):blob(x,z,e,s+20));
   for(const e of sb)b=max(b,ss(12,-22,blob(x,z,e,s+30))*(.55+.8*noise(x/26,z/26,s+31)));if(w<9&&w>0)b=max(b,.55);const yy=World.prototype.y.call(this,x,z),sl=hypot(World.prototype.y.call(this,x+4,z)-yy,World.prototype.y.call(this,x,z+4)-yy)/4,rk=ss(R?.42:.55,R?.62:.8,sl+(noise(x/18,z/18,s+8)-.5)*.2);S.rock[k]=rk;
   if(b>.62)c=2;if(gr<0)c=14;if(w<0)c=1;if(rk>.55)c=10;let bg=40,pd=0;for(const e of ms){const d=e[4]==='paddy'?max(abs(x-e[0])-e[2],abs(z-e[1])-e[3])+(noise(x/60,z/60,s+33)-.5)*40:blob(x,z,e,s+32);if(e[4]==='paddy')S.pad[k]=min(S.pad[k],d);if(d<bg){bg=d;pd=e[4]==='paddy'?1:0}}if(bg<0&&(sl<.2)&&c!==1&&c!==10)c=pd?13:5;S.bog[k]=pd?40:bg;
   let rd=40;for(const l of this.roads){const o=l.at(x,z);rd=min(rd,o.d-l.w)}for(const l of this.wl)if(l.k==='t'&&l.o_.road!==0){rd=min(rd,l.at(x,z).d-2)}S.road[k]=min(40,rd);if(rd<1.6&&c!==10)c=6;if(rd<4)w=max(w,2.5);S.wood[k]=clamp(w,-40,40);S.bush[k]=min(1,rd<3?0:b);
   for(const l of this.wl){const o=l.at(x,z);if(l.k==='c'||l.k==='t'||l.k==='y'){if(l.k==='y'&&o.d<3&&c!==1)c=c===6?6:0;continue}if(o.d<2.9)c=l.k==='p'||l.k==='r'?15:9}
   let wt=40;for(const r of this.rv){const o=r.at(x,z);if(o.d>70)continue;const hw=r.hw*(1+.24*(noise(o.s/55,3,s)-.5)*2),d=o.d-hw;wt=min(wt,d);if(d<-.4){let f=!r.deep;for(const e of r.x)if(e.k==='ford'&&abs(o.s-e.s)<e.w/2+2)f=true;c=f?3:4}}
   for(const l of this.lk){const d=blob(x,z,l.e,l.s);if(!l.ice)wt=min(wt,d);if(l.ice)S.ice[k]=d<0?1:0;if(d<-1)c=l.ice?12:l.dry?3:d>-7?3:4}if(this.sea){const d=x*this.sea.nx+z*this.sea.nz-this.sea.d+(fbm(x/130+5,z/130,3,s+2)-.5)*50;wt=min(wt,d<0?-d*.4:-d);if(d>5)c=d<14?3:4}
   S.water[k]=clamp(wt,-40,40);
   for(const q of this.bd){const X=x-q.x,Z=z-q.z,u=abs(X*q.nx+Z*q.nz),v=abs(X*q.nz-Z*q.nx);if(u<q.L+3&&v<q.w/2+2.9)c=7}
   for(const f of this.fts){const d=max(abs(x-f.x)-f.w/2,abs(z-f.z)-f.d/2);S.yard[k]=min(S.yard[k],d);if(d<10&&c!==3&&c!==4&&c!==7)c=11}g[k]=c}}
 // ---------- 房屋 ----------
 village(){const D=this.D,R=this.R;this.hs=[];const ok=(x,z,r)=>{for(const h of this.hs)if(hypot(h.x-x,h.z-z)<h.r+r)return false;for(const f of this.fts)if(max(abs(x-f.x)-f.w/2,abs(z-f.z)-f.d/2)<r+3)return false;for(const b of this.bd)if(hypot(b.x-x,b.z-z)<b.L+r+6)return false;for(const q of[-1,0,1])for(const p of[-1,0,1]){const c=this.at(x+q*r*.8,z+p*r*.8);if(c===3||c===4||c===7||c===12||c===5&&!D.stilt)return false}for(const l of this.wl)if(l.at(x,z).d<r+2.5)return false;return max(abs(x),abs(z))<690};
  this.put=(st,x,z,a,o={})=>{const s=HS[st],w=o.w||mix(...s.w,R()),d=o.d||mix(...s.d,R()),h=o.h||mix(...s.h,R()),r=hypot(w,d)/2;const e={st,x,z,a,w,d,h,r,pr:s.pr,v:R(),k:o.k,rnd:s.rnd,sm:o.sm};this.hs.push(e);return e};
  for(const v of D.town?[]:D.vl||[]){const[x,z,r,n,st=D.hs||'eur',lm]=v;if(lm&&lm!=='ruin'){const a=v[6]??0;this.put(st,x,z,a,{k:lm,...LM[lm]})}let c=0;for(let q=0;q<n*40&&c<n;q++){const a=R()*2*PI,d=sqrt(R())*r;let X=x+cos(a)*d,Z=z+sin(a)*d,rd=null,b=1e9;for(const l of this.roads){const o=l.at(X,Z);if(o.d<b){b=o.d;rd=[l,o.s,o.sd,o.d]}}const s=HS[st],rr=hypot(s.w[1],s.d[1])/2;let A=R()*PI;/* 沿路两边排，正面朝路 */if(rd&&b<60&&!s.rnd){const p=rd[0].pt(rd[1]),row=st==='machi'?1:.8,off=rd[0].w+s.d[1]/2+(st==='machi'?1.2:2.5+R()*5);const t=R()<row?off:min(b+off,55);X=p[0]-p[3]*rd[2]*t;Z=p[1]+p[2]*rd[2]*t;A=atan2(-p[3]*-rd[2],p[2]*-rd[2])+(st==='machi'?0:(R()-.5)*.16)}
    if(hypot(X-x,Z-z)>r*1.15||!ok(X,Z,st==='machi'?s.w[1]*.56:rr*(st==='zulu'||st==='yurt'||st==='tent'?1.25:1.12)))continue;/* 压到路上的不要 */let bad=0;for(const l of this.roads)if(l.at(X,Z).d<l.w+s.d[1]*.5+.4)bad=1;if(bad)continue;const e=this.put(st,X,Z,A,{sm:lm==='ruin'});if(lm==='ruin')e.ru=1;c++}}
  // 城里的街：两边一户挨一户，隔几户留一条能过兵的巷子
  if(D.town)for(const l of this.roads){const T_=D.town,st='machi',s=HS[st];for(const q of[-1,1]){let u=2,k=0;while(u<l.len){if(k===4){k=0;u+=11;continue}const w=mix(...s.w,R()),d=mix(...s.d,R()),p=l.pt(u+w/2),o=(l.w+d/2+1.1)*q,X=p[0]-p[3]*o,Z=p[1]+p[2]*o,A=atan2(p[3]*q,-p[2]*q);u+=w+.25;if(!T_.some(e=>X>e[0]&&X<e[2]&&Z>e[1]&&Z<e[3])){k=0;continue}let bad=0;for(const m of this.roads)if(m!==l&&m.at(X,Z).d<m.w+hypot(w,d)*.36+1)bad=1;if(!bad)for(const h of this.hs){const c=abs(cos(h.a-A)),n=abs(sin(h.a-A)),dx=X-h.x,dz=Z-h.z,C=cos(A),S_=sin(A),e=abs(C*dx-S_*dz),f=abs(S_*dx+C*dz);if(e<(w+h.w*c+h.d*n)/2+.1&&f<(d+h.d*c+h.w*n)/2+.4){bad=1;break}}if(!bad)for(const b of this.fts)if(max(abs(X-b.x)-b.w/2,abs(Z-b.z)-b.d/2)<hypot(w,d)/2+3)bad=1;for(const b of this.wl)if(b.at(X,Z).d<hypot(w,d)/2+3)bad=1;if(bad||R()<.05){k=0;continue}const e=this.put(st,X,Z,A,{w,d});if(!k)this.rwn=(this.rwn||0)+1;e.rw=this.rwn;k++}}}
  for(const o of D.ob||[]){const[k,x,z,a=0,w]=o;const e=this.put(o[5]||D.hs||'eur',x,z,a,{k,...LM[k],...(w?{w}:{})});if(k==='gate'){const l=this.wl.find(l=>l.k==='c'&&[0,l.len].some(s=>{const p=l.pt(s);return hypot(p[0]-x,p[1]-z)<14}));if(l){e.wk=l.o_.s||'stone';if(!/jp|machi/.test(e.st)){e.h=(l.H??7)+(e.wk==='mud'?1.2:.9);e.d=max(10,(l.w??5)+5);e.r=hypot(e.w,e.d)/2}}}}
  // 城墙：一段一段的实心墙
  for(const l of this.wl)if(l.k==='c'){const n=max(1,round(l.len/14));for(let i=0;i<n;i++){const a=l.pt(l.len*i/n),b=l.pt(l.len*(i+1)/n),w=hypot(b[0]-a[0],b[1]-a[1]);this.hs.push({st:D.hs||'eur',k:'cwall',x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,a:atan2(-(b[1]-a[1]),b[0]-a[0]),w:w+.6,d:l.w??5,h:l.H??7,r:w/2+3,pr:0,v:R(),wk:l.o_.s||'stone',i,n})}}
  const g=this.gc,S=this.sf;for(const e of D.town||[])for(let j=0;j<NN;j++)for(let i=0;i<NN;i++){const x=-698+4*i,z=-698+4*j,d=max(e[0]-x,x-e[2],e[1]-z,z-e[3]);S.yard[j*NN+i]=min(S.yard[j*NN+i],d+1)}for(const h of this.hs){const r=h.r+7;for(let j=max(0,(h.z-r+700)>>2);j<=min(NN-1,(h.z+r+700)>>2);j++)for(let i=max(0,(h.x-r+700)>>2);i<=min(NN-1,(h.x+r+700)>>2);i++){const x=-698+4*i-h.x,z=-698+4*j-h.z,c=cos(h.a),s=sin(h.a),d=max(abs(c*x-s*z)-h.w/2,abs(s*x+c*z)-h.d/2),k=j*NN+i;S.yard[k]=min(S.yard[k],d+(h.k==='cwall'||h.k==='rock'?6:0));if(d<6&&(g[k]===1||g[k]===2||g[k]===14))g[k]=0,S.wood[k]=max(S.wood[k],3)}}}
 // ---------- 树、灌木、石头 ----------
 plants(){const D=this.D,R=this.R,g=this.gc,S=this.sf,T=[],B=[],K=[];const W=D.tr||['oak','oak2','ash'],far=D.ft_??1,kd=e=>e[4]&&!['grove','orch','palm','olive'].includes(e[4])?[e[4]]:e[4]==='olive'?['olive']:e[4]==='palm'?['palm']:e[4]==='orch'?[D.orch||'fruit']:W,SC={oak:15,oak2:19,ash:17,aspen:18,pine:20,fir:22,cypress:14,olive:6,poplar:22,willow:12,palm:15,bamboo:10,thorn:6,fruit:6,bare:14,larch:18,sugi:24,mulb:8};
  const free=(x,z,r=1.2)=>{const c=this.at(x,z);if(c===3||c===4||c===6||c===7||c===8||c===12||c===11)return false;for(const h of this.hs)if(hypot(h.x-x,h.z-z)<h.r+r)return false;return true};
  /* 垂柳是中国、日本的树；欧洲、西亚的河边是爆竹柳、桤木、杨树这一类 */const ea=/^(nch|sch|jp|loe)$/.test(D.gp),wl=/^(dry|mes|des|med|and)$/.test(D.gp)?['poplar','ash','ash','thorn']:['ash','aspen','ash','poplar'];
  const tree=(k,x,z,s=1)=>T.push([k==='willow'&&!ea?wl[R()*4|0]:k,x,z,s*(.78+.5*R()),R()*6.28]);
  (D.wd||[]).forEach((e,ei)=>{const L=kd(e),gv=e[4]==='grove'||e[4]==='palm',or=e[4]==='orch'||e[4]==='olive';if(or){const p=e[4]==='olive'?9:8,c=cos(e[5]||0),s=sin(e[5]||0);for(let u=-e[2]+3;u<e[2]-2;u+=p)for(let v=-e[3]+3;v<e[3]-2;v+=p){const a=u+(R()-.5)*1.4,b=v+(R()-.5)*1.4,x=e[0]+a*c-b*s,z=e[1]+a*s+b*c;if(R()<.93&&free(x,z,2.5))tree(L[0],x,z)}return}
   const p=gv?15:L[0]==='bamboo'?3.4:D.dens||6.6,rx=max(e[2],e[3])*1.35;for(let v=-rx;v<rx;v+=p)for(let u=-rx;u<rx;u+=p){const x=e[0]+u+(R()-.5)*p*.9,z=e[1]+v+(R()-.5)*p*.9,d=blob(x,z,e,this.sd+20);if(d>-1.5||max(abs(x),abs(z))>696)continue;if(!gv&&this.at(x,z)!==1)continue;if(!free(x,z,2))continue;if(R()<(d>-8?.72:.93))tree(L[R()*L.length|0],x,z,d>-9?.8:1);if(!gv&&L[0]!=='bamboo'&&R()<(D.und??.35)*(d>-14?1.6:.6))B.push([D.bs||'haw',x+(R()-.5)*4,z+(R()-.5)*4,.5+R()*.6,R()*6.28])}});
  // 灌木
  for(let j=0;j<NN;j++)for(let i=0;i<NN;i++){const b=S.bush[j*NN+i],c=g[j*NN+i];if(b<.25||c===1||c===3||c===4||c===6||c===7||c===8)continue;const x=-698+4*i,z=-698+4*j;if(R()<b*(D.bd??.42)*(c===2?1:.35)){const X=x+(R()-.5)*4,Z=z+(R()-.5)*4;if(free(X,Z))B.push([D.bs||'haw',X,Z,.42+R()*.75,R()*6.28])}}
  // 路边树、河边树、村里的树
  for(const l of this.roads)if(l.t){const st=l.t==='poplar'?11:14;for(let s=4;s<l.len;s+=st)for(const q of[-1,1]){const p=l.pt(s),x=p[0]-p[3]*q*(l.w+2.6),z=p[1]+p[2]*q*(l.w+2.6);if(max(abs(x),abs(z))<690&&R()<.86&&free(x,z,1.5))tree(l.t,x,z)}}
  for(const r of this.rv)if(r.r.t!==0){const k=r.r.t||D.rt||'willow';for(let s=0;s<r.len;s+=9)for(const q of[-1,1]){if(R()>(r.r.td??.34))continue;const p=r.pt(s),o=r.hw*1.25+2+R()*9,x=p[0]-p[3]*q*o,z=p[1]+p[2]*q*o;if(max(abs(x),abs(z))<690&&free(x,z,1.5))tree(k,x,z,.85);else continue;if(R()<.5)B.push([D.bs||'haw',x+(R()-.5)*7,z+(R()-.5)*7,.5+R()*.5,R()*6.28])}}
  for(const v of D.vl||[]){if(D.vt===0||v[4]==='yurt'||v[4]==='zulu'||v[4]==='tent')continue;for(let q=0;q<v[3]*1.6;q++){const a=R()*6.28,d=sqrt(R())*v[2]*1.15,x=v[0]+cos(a)*d,z=v[1]+sin(a)*d;if(free(x,z,2.6))tree((D.vtr||W)[R()*(D.vtr||W).length|0],x,z,.72)}}
  for(let q=0;q<(D.lone??26);q++){const x=(R()-.5)*1300,z=(R()-.5)*1300;if(this.at(x,z)<3&&free(x,z,3)&&S.road[((z+700)>>2)*NN+((x+700)>>2)]>5)tree(W[R()*W.length|0],x,z,.95)}
  // 树篱：一段一段接起来
  for(const l of this.wl)if(l.k==='h')for(let s=1.3;s<l.len;s+=2.35){const p=l.pt(s);if(free(p[0],p[1],-3))B.push(['hedge',p[0],p[1],.92+R()*.2,atan2(-p[3],p[2])+(R()<.5?PI:0)]);if(R()<.055)tree(W[R()*W.length|0],p[0]+R(),p[1]+R(),.7)}
  // 石头
  const nr=(D.stn??60);for(let q=0;q<nr*6&&K.length<nr;q++){const x=(R()-.5)*1350,z=(R()-.5)*1350,c=this.at(x,z),r=S.rock[((z+700)>>2)*NN+((x+700)>>2)];if(c===6||c===7||c===8||c===11||c===4||c===13)continue;if(R()<.10+r*1.4)K.push([R()*4|0,x,z,(.25+R()*R()*1.1)*(r>.3?1.7:1),R()*6.28])}
  for(const e of D.rk||[]){for(let q=0;q<e[3];q++){const a=R()*6.28,d=sqrt(R())*e[2];K.push([R()*4|0,e[0]+cos(a)*d,e[1]+sin(a)*d,(.5+R()*1.6)*(e[4]||1),R()*6.28])}}for(const f of this.fd)for(let q=0;q<f.w*.35;q++){const u=(R()-.5)*(f.r.hw*2+6),v=(R()-.5)*f.w;K.push([R()*4|0,f.x+f.nx*u+f.nz*v,f.z+f.nz*u-f.nx*v,.18+R()*.3,R()*6.28])}
  // 远处的树：只画，不管行军
  const F=[],dn=D.fw??.5;for(let q=0;q<5200*far;q++){const a=R()*6.28,d=720+R()*R()*3300,x=cos(a)*d*1.15,z=sin(a)*d*1.15;if(max(abs(x),abs(z))<704||this.sea&&x*this.sea.nx+z*this.sea.nz>this.sea.d-20)continue;let bad=0;for(const r of this.rv)if(r.at(x,z).d<r.hw+4)bad=1;if(!bad&&fbm(x/330+this.sd,z/330,3,this.sd+50)>1-dn*.86)F.push([W[R()*W.length|0],x,z,.8+.5*R(),R()*6.28])}
  Object.assign(this,{T,B,K,F,SC})}
 // ---------- 收尾：庄稼高度、碰撞格、寻路底图 ----------
 finish(){const D=this.D,n=NN*NN,g=this.gc,c=this.crop=new Uint8Array(n);for(let j=0;j<NN;j++)for(let i=0;i<NN;i++){const k=j*NN+i,q=g[k];if(q===0||q===2||q===14)c[k]=min(255,this.cropH(-698+4*i,-698+4*j)*100)}
  // 实心盒子
  // 连排的房子合成一整块来挡人：不然从这间推出来又掉进隔壁
  const HB=[],RW={};for(const h of this.hs){if(h.k==='wreck')continue;if(!h.rw){HB.push([h]);continue}(RW[h.rw]??=[]).push(h)}HB.push(...Object.values(RW));this.bx=HB.flatMap(g=>g.length===1&&/^(cwall|gate)$/.test(g[0].k)?wbox(this,g[0]):[this.box_(g)]);this.lw=this.wl.filter(l=>l.k==='w'||l.k==='f');if(!this.lw.length)this.lw=null;
  // 木栅：人和马都过不去，看得过去、打得过去
  for(const l of this.wl)if(l.k==='p'){const n=max(1,round(l.len/8));for(let i=0;i<n;i++){const a=l.pt(l.len*i/n),b=l.pt(l.len*(i+1)/n),w=hypot(b[0]-a[0],b[1]-a[1]),A=atan2(-(b[1]-a[1]),b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;this.bx.push({x,z,c:cos(A),s:sin(A),w:w/2+.1,d:.16,h:2.3,r:w/2+.2,y:super.y(x,z),bar:1,thin:1})}}this.bin(this.bx,'xb',(b,q)=>b.r+q);
  // 树干
  const t=this.T.filter(e=>max(abs(e[1]),abs(e[2]))<650&&e[0]!=='bamboo');this.tk=new Float32Array(t.length*3);this.th=new Int32Array(NN*NN).fill(-1);this.tn=new Int32Array(t.length);t.forEach((e,i)=>{const r=(this.SC[e[0]]||14)*e[3]*.019;this.tk[i*3]=e[1];this.tk[i*3+1]=e[2];this.tk[i*3+2]=clamp(r,.14,.42);const k=((e[2]+700)>>2)*NN+((e[1]+700)>>2);this.tn[i]=this.th[k];this.th[k]=i});
  let lo=1e9,hi=-1e9;for(const v of this.h){if(v<lo)lo=v;if(v>hi)hi=v}this.m.lo=lo;this.m.hi=hi;this.m.farm=[this.fts[0]?.x??0,this.fts[0]?.z??0]}
 // 一间或者连着的几间房子合成一个挡人挡炮的盒子
 box_(g){const a=g[0],c=cos(a.a),q=sin(a.a);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const h of g){const X=c*(h.x-a.x)-q*(h.z-a.z),Z=q*(h.x-a.x)+c*(h.z-a.z);x0=min(x0,X-h.w/2);x1=max(x1,X+h.w/2);z0=min(z0,Z-h.d/2);z1=max(z1,Z+h.d/2)}const X=(x0+x1)/2,Z=(z0+z1)/2,w=x1-x0,d=z1-z0,x=a.x+c*X+q*Z,z=a.z-q*X+c*Z,H=max(...g.map(h=>h.h));return{x,z,c,s:q,w:w/2,d:d/2,h:H+(a.pr?d*.25:0),r:hypot(w,d)/2,y:super.y(x,z),bar:a.k==='cwall',hs:g}}
 bin(L,nm,r){const m=this[nm]=new Map;L.forEach((b,i)=>{const q=r(b,2.5);for(let z=floor((b.z-q)/16);z<=floor((b.z+q)/16);z++)for(let x=floor((b.x-q)/16);x<=floor((b.x+q)/16);x++){const k=x*1024+z;let a=m.get(k);if(!a)m.set(k,a=[]);a.push(b)}})}
 boxes(x,z){return this.xb.get(floor(x/16)*1024+floor(z/16))}
 // 田块：和 terra.js 里着色器用的是同一套切分
 field(x,z){const u=x*.9928+z*.1197+9*sin(z/210),v=-x*.1197+z*.9928+10*sin(x/260+1);return fcell(u,v,this.sd,this.D.fs||1)}
 cropH(x,z){const D=this.D,k=((z+700)>>2)*NN+((x+700)>>2),S=this.sf;if(S.road[k]<2.4||S.yard[k]<11||S.water[k]<4||S.wood[k]<1)return 0;const f=this.field(x,z),den=D.fl??.5,A=D.cr||[];if(f.r>=den||!A.length||this.off(x,z))return(D.gh??.2)*(.6+.8*noise(x/33,z/33,this.sd));return f.d<1.6?.2:A[min(A.length-1,f.r/den*A.length|0)][1]}
 // 手写的空地：不种庄稼
 off(x,z){for(const e of this.D.nf||[])if(((x-e[0])/e[2])**2+((z-e[1])/e[3])**2<1)return true;return false}
 los(x0,z0,e0,x1,z1,e1){const d=hypot(x1-x0,z1-z0),n=max(2,min(60,d/8|0)),a=this.y(x0,z0)+e0,b=this.y(x1,z1)+e1,g=this.gc,st=d/n;let w=0,o=0,Q=null;const P=World.prototype.y;for(let i=1;i<n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,y=a+(b-a)*t,h=P.call(this,x,z);if(h>y)return false;const c=this.at(x,z);if(c===1&&y<h+10){if((w+=st)>44)return false}else if(c===14&&y<h+5){if((o+=st)>130)return false}const L=this.xb.get(floor(x/16)*1024+floor(z/16));if(L&&L!==Q){Q=L;for(const q of L)if(!q.thin&&y<q.y+q.h&&!(q.lo&&y<q.y+q.lo)&&slab(q,x0,z0,x1,z1)&&hypot(q.x-x0,q.z-z0)>q.r+1&&hypot(q.x-x1,q.z-z1)>q.r+1)return false}}return true}
}
// 线段穿不穿过一个斜放的盒子
export const slab=(q,x0,z0,x1,z1,e=0)=>{const a=x0-q.x,b=z0-q.z,ux=q.c*a-q.s*b,uz=q.s*a+q.c*b,p=x1-q.x,r=z1-q.z,vx=q.c*p-q.s*r-ux,vz=q.s*p+q.c*r-uz;let t0=0,t1=1;for(const[o,v,h]of[[ux,vx,q.w+e],[uz,vz,q.d+e]]){if(abs(v)<1e-9){if(abs(o)>h)return false}else{let m=(-h-o)/v,n=(h-o)/v;if(m>n)[m,n]=[n,m];t0=max(t0,m);t1=min(t1,n);if(t0>t1)return false}}return true};
// 田块切分：反复对半切，直到够小。整数散列，和着色器逐位一致
const uh=(c,k)=>{let h=Math.imul(c>>>0,374761393)+Math.imul(k,668265263)>>>0;h=Math.imul(h^h>>>13,1274126177)>>>0;h=(h^h>>>16)>>>0;return(h&0xffff)/65536};
export const fcell=(u,v,sd,fs=1)=>{let u0=-6800,u1=6800,v0=-6800,v1=6800,c=1+sd,d=1e9;for(let q=0;q<18;q++){const w=u1-u0,h=v1-v0,r=uh(c,1),l=(r<.33?84:r<.66?120:170)*fs;if(max(w,h)<l*1.5||w*h<l*l*.9)break;const f=.36+.28*uh(c,3);if(w*(.75+.55*uh(c,2))>h){const m=u0+w*f;d=min(d,abs(u-m));if(u<m){u1=m;c=Math.imul(c,2)>>>0}else{u0=m;c=(Math.imul(c,2)+1)>>>0}}else{const m=v0+h*f;d=min(d,abs(v-m));if(v<m){v1=m;c=Math.imul(c,2)>>>0}else{v0=m;c=(Math.imul(c,2)+1)>>>0}}}return{c,d,r:uh(c,5),q:uh(c,6)}};
// 地标的占地：宽、深、墙高
export const LM={church:{w:9,d:22,h:7},chapel:{w:7,d:12,h:5},windmill:{w:7,d:7,h:9},barn:{w:19,d:11,h:5.4},tower:{w:8,d:8,h:16},castle:{w:22,d:18,h:11},manor:{w:22,d:11,h:7.4},granary:{w:28,d:13,h:10},temple:{w:14,d:26,h:7},shrine:{w:8,d:9,h:3.4},cntemple:{w:18,d:12,h:5},pagoda:{w:8,d:8,h:20},gate:{w:18,d:12,h:8},teocalli:{w:22,d:22,h:8},ziggurat:{w:26,d:26,h:11},station:{w:26,d:9,h:4.6},palace:{w:30,d:16,h:8},wagon:{w:2.2,d:5,h:1.4},tomb:{w:9,d:9,h:3},rock:{w:14,d:9,h:8},storehouse:{w:24,d:9,h:4},hall:{w:30,d:9,h:3.2},ship:{w:4.6,d:20,h:3},tentb:{w:8,d:6,h:2.4}};
