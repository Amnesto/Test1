// 近景人马网格的公用家什。不碰画面库，后台线程里也能用
const {abs,min,max,hypot,round,floor}=Math;
export const rng=s=>()=>{let t=s+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
// 跟画面库同名同样子的两个小壳：顶点属性、网格
export class Attr{constructor(array,itemSize,normalized=false){this.array=array;this.itemSize=itemSize;this.normalized=normalized}get count(){return this.array.length/this.itemSize}}
export class Geo{constructor(){this.attributes={};this.index=null;this.userData={}}setAttribute(k,a){this.attributes[k]=a;return this}setIndex(a){this.index=a;return this}}
// 从兵种包里拆出某一档（拷贝一份，随便改）
export function from(buf,e){const g=new Geo,at=(k,q,Ty,n,m)=>g.setAttribute(k,new Attr(new Ty(buf,q[0],q[1]).slice(),n,m));at('position',e.V,Float32Array,3);at('normal',e.N,Int8Array,4,true);at('uv',e.U,Uint16Array,2,true);const nb=e.J[1]/e.verts;at('aJ',e.J,Uint8Array,nb);at('aW',e.W,Uint8Array,nb,true);at('color',e.C,Uint8Array,4,true);g.setIndex(new Attr(new(e.idx32?Uint32Array:Uint16Array)(buf,e.I[0],e.I[1]).slice(),1));return g}
// 人身上的骨头。21 之前人人都有；22 是弹性杆（弓、标枪）；骑兵 23 往后是马
export const BN=['hips','spine','chest','neck','head','clavL','uarmL','farmL','handL','clavR','uarmR','farmR','handR','thighL','shinL','footL','thighR','shinR','footR','weapon','tailL','tailR','rod'];
export const BI=Object.fromEntries(BN.map((n,i)=>[n,i]));
// 贴图分区（左上角起，宽高）：每个零件贴在哪一块
export const REG={torso:[0,0,.5,.375],armL:[.5,0,.25,.3],armR:[.75,0,.25,.3],legL:[0,.375,.25,.35],legR:[.25,.375,.25,.35],head:[.5,.3,.3,.3],hat:[.8,.3,.2,.2],tail:[.5,.6,.2,.2],pack:[.7,.6,.3,.2],shoe:[0,.725,.2,.12],hand:[.2,.725,.12,.12],plate:[.32,.725,.18,.12],musket:[0,.86,.6,.14],misc:[.6,.8,.4,.2],collar:[.8,.5,.2,.1]};
export const region=(u,v)=>{let r='';for(const k in REG){const q=REG[k];if(u>=q[0]&&u<q[0]+q[2]&&v>=q[1]&&v<q[1]+q[3]){r=k;if(k!=='misc')break}}return r};
// 贴图取色：c 颜色（0..1，屏幕色），m 金属没有、粗糙度，nx ny 法线
export class Tex{constructor(c,n,S){this.c=c;this.n=n;this.S=S}
 o(u,v){const S=this.S;return(min(S-1,max(0,v*S|0))*S+min(S-1,max(0,u*S|0)))*4}
 col(u,v){const o=this.o(u,v),d=this.c;return[d[o]/255,d[o+1]/255,d[o+2]/255]}
 alpha(u,v){return this.c[this.o(u,v)+3]/255}
 met(u,v){return this.n?this.n[this.o(u,v)+2]/255>.51:false}
 rough(u,v){if(!this.n)return.8;const b=this.n[this.o(u,v)+2]/255;return b>.51?(b-.52)/.48:b/.48}
 nrm(u,v){if(!this.n)return[0,0];const o=this.o(u,v);return[this.n[o]/127.5-1,this.n[o+1]/127.5-1]}}
// 把网格拆成一个个零件（位置焊在一起、连着的算一件）。每件：点号 v、三角形号 t、包围盒 a b、中心 c、尺寸 d、主骨头 j、各骨头占比 js、贴图范围 uv、分区 reg
export function split(g,cav=false){/* 骑兵的贴图左半张是人、右半张是马 */const A=g.attributes,P=A.position.array,U=A.uv.array,J=A.aJ.array,W=A.aW.array,nb=A.aJ.itemSize,I=g.index.array,n=P.length/3,F=new Int32Array(n),f=i=>{while(F[i]!==i)i=F[i]=F[F[i]];return i},H=new Map;for(let i=0;i<n;i++)F[i]=i;
 for(let i=0;i<n;i++){const k=round(P[i*3]*5e3)+','+round(P[i*3+1]*5e3)+','+round(P[i*3+2]*5e3),h=H.get(k);if(h===undefined)H.set(k,i);else F[f(i)]=f(h)}for(let t=0;t<I.length;t+=3){F[f(I[t])]=f(I[t+1]);F[f(I[t+1])]=f(I[t+2])}
 const C=new Map,L=[],pid=new Uint16Array(n),us=U instanceof Uint16Array?65535:1;for(let i=0;i<n;i++){const r=f(i);let c=C.get(r);if(!c){C.set(r,c={id:L.length,v:[],t:[],a:[9,9,9],b:[-9,-9,-9],js:{},uv:[9,9,-9,-9],off:false});L.push(c)}pid[i]=c.id;c.v.push(i);for(let q=0;q<3;q++){const x=P[i*3+q];if(x<c.a[q])c.a[q]=x;if(x>c.b[q])c.b[q]=x}for(let q=0;q<nb;q++){const w=W[i*nb+q];if(w)c.js[J[i*nb+q]]=(c.js[J[i*nb+q]]||0)+w}const u=U[i*2]/us,v=U[i*2+1]/us;c.uv[0]=min(c.uv[0],u);c.uv[1]=min(c.uv[1],v);c.uv[2]=max(c.uv[2],u);c.uv[3]=max(c.uv[3],v)}
 for(let t=0;t<I.length;t+=3)C.get(f(I[t])).t.push(t/3);
 for(const c of L){let s=0,m=-1;for(const k in c.js){s+=c.js[k];if(m<0||c.js[k]>c.js[m])m=k}for(const k in c.js)c.js[k]/=s;c.j=+m;c.c=[0,1,2].map(q=>(c.a[q]+c.b[q])/2);c.d=[0,1,2].map(q=>c.b[q]-c.a[q]);const u=(c.uv[0]+c.uv[2])/2,v=(c.uv[1]+c.uv[3])/2;c.reg=cav?u<.5?region(u*2,v):'horse':region(u,v)}
 return{L,pid}}
// 往网格上添东西用的袋子
export class Bag{constructor(nb){this.nb=nb;this.P=[];this.N=[];this.U=[];this.C=[];this.J=[];this.W=[];this.M=[];this.I=[]}
 get n(){return this.P.length/3}
 // p 位置 n 法线 u 贴图坐标(0..1) c 颜色(0..255 四个) w [[骨头,权重],…] m [暗缝,金属,粗糙,种类] 都是 0..255
 v(p,n,u,c,w,m){this.P.push(p[0],p[1],p[2]);const l=hypot(n[0],n[1],n[2])||1;this.N.push(n[0]/l,n[1]/l,n[2]/l);this.U.push(u?u[0]:0,u?u[1]:0);this.C.push(c[0],c[1],c[2],c[3]??255);let s=0;for(const q of w)s+=q[1];for(let i=0;i<this.nb;i++){this.J.push(w[i]?w[i][0]:0);this.W.push(w[i]?round(w[i][1]/(s||1)*255):0)}this.M.push(m[0],m[1],m[2],m[3]);return this.n-1}
 tri(a,b,c){this.I.push(a,b,c)}}
// 把袋子缝到网格后面，顺手丢掉没人用的点
export function sew(g,b){const A=g.attributes,I0=g.index.array,n0=A.position.count,use=new Int32Array(n0).fill(-1);let n=0;for(const i of I0)if(use[i]<0)use[i]=n++;const nv=n+b.n,nb=A.aJ.itemSize,o=new Geo;o.userData=g.userData;
 const cp=(k,Ty,s,nm,X,f)=>{const Z=new Ty(nv*s),a=A[k]?.array;if(a)for(let i=0;i<n0;i++){const q=use[i];if(q>=0)for(let e=0;e<s;e++)Z[q*s+e]=a[i*s+e]}for(let i=0;i<b.n;i++)for(let e=0;e<s;e++)Z[(n+i)*s+e]=f(X,i,e);o.setAttribute(k,new Attr(Z,s,nm))};
 cp('position',Float32Array,3,false,b.P,(X,i,e)=>X[i*3+e]);const km=A.normal.array.BYTES_PER_ELEMENT===1?127:32767;cp('normal',A.normal.array.constructor,4,true,b.N,(X,i,e)=>e>2?0:X[i*3+e]*km);cp('uv',Uint16Array,2,true,b.U,(X,i,e)=>max(0,min(1,X[i*2+e]))*65535);cp('color',Uint8Array,4,true,b.C,(X,i,e)=>max(0,min(255,X[i*4+e])));cp('aJ',Uint8Array,nb,false,b.J,(X,i,e)=>X[i*nb+e]);cp('aW',Uint8Array,nb,true,b.W,(X,i,e)=>X[i*nb+e]);cp('aM',Uint8Array,4,true,b.M,(X,i,e)=>max(0,min(255,X[i*4+e])));
 const ix=new(nv>65535?Uint32Array:Uint16Array)(I0.length+b.I.length);for(let i=0;i<I0.length;i++)ix[i]=use[I0[i]];for(let i=0;i<b.I.length;i++)ix[I0.length+i]=b.I[i]+n;o.setIndex(new Attr(ix,1));return o}
