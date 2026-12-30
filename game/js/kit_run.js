// 近景人马的精细网格：拿到兵种包里最细的那一档，换掉粗糙的零件（枪、刀、帽、鞋、挂具），加细，再给衣服压出褶皱、给皮带纽扣做出厚度
// 每一类零件一个模块，默认导出 {plan(x), post(x)}：plan 在加细之前（丢掉旧零件、添新零件），post 在加细之后（推顶点）。哪个模块出错就跳过哪个，不连累别的
import {Geo,Attr,from,split,Bag,Tex,sew,BI} from './kit_geo.js';import {hires,tidy} from './hires.js';import {hair,fur} from './mane.js';import {BQ,bevel} from './bevel.js';
const {min,max,round,hypot}=Math;
export const MODS=['horse','gun','blade','shd','gear','mod','hat','body','cloth'];
const ML={};export const load=(only)=>Promise.all((only||MODS).filter(m=>!ML[m]).map(m=>import(`./kit_${m}.js`).then(q=>{ML[m]=q.default},e=>{ML[m]={};console.error('kit_'+m,e)})));
// 零件库的材料 → [金属, 粗糙, 种类]。种类：0 漆面金属 1 木 2 皮 3 布 4 皮肤 5 绳 6 骨角 7 毛羽 8 玻璃
const MT={0:[0,.55,0],1:[1,.40,0],2:[1,.6,0],3:[0,.52,1],4:[0,.92,3],5:[0,.8,2],6:[0,.12,8],7:[1,.30,0],8:[0,.55,2],9:[0,.95,3],10:[0,1,0],11:[1,.55,0],12:[0,.6,1],14:[0,.55,4],15:[0,.9,5],16:[0,.5,6],17:[0,.85,7]};
export const KM={rope:15,horn:16,hair:17};
const s8=v=>255*(max(0,min(1,v))**(1/2.2));
export function run(job){const{k,e,px,lv=1,seg=2}=job;BQ.seg=seg;BQ.bev=1;let g=from(job.buf,e);const nb=g.attributes.aJ.itemSize,bag=new Bag(nb);if(!job.big)tidy(g);/* 拆零件、取色、打射线都在没加细的网格上 */
 const{L,pid}=split(g,job.cav);g.setAttribute('pid',new Attr(pid,1));const tex=px?.c?new Tex(px.c,px.n,px.S):null;
 const g0=g,x={k,nat:k.slice(0,k.indexOf('_')),cav:job.cav,big:job.big,meta:job.meta||{},cfg:job.cfg||{},g,nb,bag,parts:L,tex,lv,seg,BI,log:[],
  // 丢掉一个旧零件
  drop(p){p.off=true;return p},
  // 这一片要平整：褶皱绕开它（腰带、挂具贴着的地方）。p 点，r 半径（米）
  flats:[],flat(p,r=.02){x.flats.push([p[0],p[1],p[2],r])},
  // 旧零件在贴图上的平均颜色 '#rrggbb'；金属占几成。新零件照着这个颜色做，远近切换才不会变色
  col(p){if(!tex)return'#808080';const U=g0.attributes.uv.array,s=[0,0,0];for(const i of p.v){const c=tex.col(U[i*2]/65535,U[i*2+1]/65535);for(let q=0;q<3;q++)s[q]+=c[q]}return'#'+s.map(v=>round(v/p.v.length*255).toString(16).padStart(2,'0')).join('')},
  met(p){if(!tex)return 0;const U=g0.attributes.uv.array;let n=0;for(const i of p.v)if(tex.met(U[i*2]/65535,U[i*2+1]/65535))n++;return n/p.v.length},
  // 射线打在这几个零件上：o 起点 d 方向；far=true 取最远那层（从身体中轴往外打，就是衣服外表面）。返回 {t,p,n,uv,w}，w 是那儿的骨头权重
  cast(o,d,ps,far=false){const A=g0.attributes,P=A.position.array,U=A.uv.array,J=A.aJ.array,W=A.aW.array,I=g0.index.array;let best=null;for(const pt of[].concat(ps))for(const t of pt.t){const a=I[t*3]*3,b=I[t*3+1]*3,c=I[t*3+2]*3,e1x=P[b]-P[a],e1y=P[b+1]-P[a+1],e1z=P[b+2]-P[a+2],e2x=P[c]-P[a],e2y=P[c+1]-P[a+1],e2z=P[c+2]-P[a+2],px_=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,D=e1x*px_+e1y*py+e1z*pz;if(D<1e-12&&D>-1e-12)continue;const tx=o[0]-P[a],ty=o[1]-P[a+1],tz=o[2]-P[a+2],u=(tx*px_+ty*py+tz*pz)/D;if(u<-1e-4||u>1.0001)continue;const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)/D;if(v<-1e-4||u+v>1.0001)continue;const h=(e2x*qx+e2y*qy+e2z*qz)/D;if(h<=0||best&&(far?h<=best.t:h>=best.t))continue;best={t:h,u,v,tr:t,n:[e1y*e2z-e1z*e2y,e1z*e2x-e1x*e2z,e1x*e2y-e1y*e2x],pt}}
   if(!best)return null;const{t,u,v,tr}=best,i=[I[tr*3],I[tr*3+1],I[tr*3+2]],k=[1-u-v,u,v],l=hypot(...best.n)||1;let n=best.n.map(q=>q/l);if(n[0]*d[0]+n[1]*d[1]+n[2]*d[2]<0===far)n=n.map(q=>-q);const S={};for(let q=0;q<3;q++)for(let e=0;e<nb;e++){const w=W[i[q]*nb+e]*k[q];if(w>0)S[J[i[q]*nb+e]]=(S[J[i[q]*nb+e]]||0)+w}return{t,p:[0,1,2].map(q=>o[q]+d[q]*t),n,uv:[0,1].map(e=>(U[i[0]*2+e]*k[0]+U[i[1]*2+e]*k[1]+U[i[2]*2+e]*k[2])/65535),w:Object.entries(S).map(([j,w])=>[+j,w]).sort((a,b)=>b[1]-a[1]).slice(0,nb),pt:best.pt}},
  // 离 p 最近的那个点的骨头权重：给贴身的东西跟着衣服动
  wear(p,ps){const A=g0.attributes,P=A.position.array,J=A.aJ.array,W=A.aW.array;let b=-1,bd=1e9;for(const q of[].concat(ps))for(const i of q.v){const d=(P[i*3]-p[0])**2+(P[i*3+1]-p[1])**2+(P[i*3+2]-p[2])**2;if(d<bd){bd=d;b=i}}const o=[];for(let e=0;e<nb;e++)if(W[b*nb+e])o.push([J[b*nb+e],W[b*nb+e]]);return o},
  // 挑零件：传条件
  find:f=>L.filter(p=>!p.off&&f(p)),
  // 装上零件库做的东西。o.j 绑哪根骨头（或 o.w=(点)=>[[骨头,权重]…]）；o.m=(点)=>点 摆到绑定姿势里的位置；o.bev 倒角（米），0 不倒；o.mud 0 不沾泥
  add(b,o={}){let q=b.out();if(!q.i.length)return x;if(o.bev!==0)q=bevel(q,o.bev||.0014);const m=o.m||(p=>p),n0=bag.n,mu=o.mud===0?32:0,h=1e-4;for(let i=0;i<q.nv;i++){const p=[q.p[i*3],q.p[i*3+1],q.p[i*3+2]],n=[q.n[i*4]/127,q.n[i*4+1]/127,q.n[i*4+2]/127],a=m(p),c=m([p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h]),t=MT[round(q.c[i*4+3])]||MT[0];bag.v(a,[c[0]-a[0],c[1]-a[1],c[2]-a[2]],null,[s8(q.c[i*4]),s8(q.c[i*4+1]),s8(q.c[i*4+2]),255],o.w?o.w(a,p):[[o.j,1]],[0,t[0]*255,(o.ro??t[1])*255,t[2]+mu])}
   /* 摆放时要是翻了面，三角形也反过来 */const A=m([0,0,0]),X=m([h,0,0]),Y=m([0,h,0]),Z=m([0,0,h]),a=[0,1,2].map(i=>X[i]-A[i]),b2=[0,1,2].map(i=>Y[i]-A[i]),c=[0,1,2].map(i=>Z[i]-A[i]),D=a[0]*(b2[1]*c[2]-b2[2]*c[1])-a[1]*(b2[0]*c[2]-b2[2]*c[0])+a[2]*(b2[0]*c[1]-b2[1]*c[0]),fl=D<0;for(let i=0;i<q.i.length;i+=3)fl?bag.tri(n0+q.i[i],n0+q.i[i+2],n0+q.i[i+1]):bag.tri(n0+q.i[i],n0+q.i[i+1],n0+q.i[i+2]);return x},
  // 枪的坐标（+z 枪口、+y 上、+x 左手边）→ 手里的坐标（+y 枪口、+z 上）
  gun(b,o={}){const s=o.s||1,d=o.d||[0,0,0];return x.add(b,{j:BI.weapon,mud:0,...o,m:p=>[-p[0]*s+d[0],p[2]*s+d[1],p[1]*s+d[2]]})}};
 const go=w=>{if(job.big)return;/* 战象、战车上坐着好几个人，不走这一套 */for(const m of job.mods||MODS){const f=ML[m]?.[w];if(f)try{f(x)}catch(e){x.log.push(m+'.'+w+': '+(e.stack||e))}}};
 go('plan');
 {const I=g.index.array,Z=[];for(let t=0;t<I.length;t+=3)if(!L[pid[I[t]]].off)Z.push(I[t],I[t+1],I[t+2]);g.setIndex(new Attr(new Uint32Array(Z),1))}
 {const ud=g.userData;g=hires(g,lv);g.userData=ud}
 const M=new Uint8Array(g.attributes.position.count*4);for(let i=0;i<M.length;i+=4)M[i+3]=255;g.setAttribute('aM',new Attr(M,4,true));x.g=g;go('post');
 delete x.g.attributes.pid;const n1=bag.I.length/3;let o=sew(x.g,bag);
 if(job.cav)o=hair(o,0);o=fur(o,px?.f?{d512:px.f}:null);return{g:o,log:x.log,n1}}
