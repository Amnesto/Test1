// 把模型加细：三角形一分为四，新点按法线和轮廓线鼓成曲面（PN 三角形的边中点），人马的轮廓、帽檐、炮轮就不再是折线
// 接缝两边的点按位置焊在一起算，位移取同一个值，不会裂缝；折角（枪托、炮架、甲片的棱）保持原样
import {Geo,Attr} from './kit_geo.js';
const {sqrt,abs,min,max,hypot,round}=Math;
// g：网格 at{名:{a 数组,n 每点几个,s 归一化分母}}；返回一样的东西，三角形多四倍
export function refine(g){const P=g.P,N=g.N,nv=P.length/3,I=g.I,nt=I.length/3,nx=N.length/nv|0;
 // 焊接：同一位置的点算一个
 const W=new Int32Array(nv),H=new Map;let nw=0;const wp=[];for(let i=0;i<nv;i++){const k=round(P[i*3]*2e4)+','+round(P[i*3+1]*2e4)+','+round(P[i*3+2]*2e4);let w=H.get(k);if(w===undefined){w=nw++;H.set(k,w);wp.push(P[i*3],P[i*3+1],P[i*3+2])}W[i]=w}
 const n3=(i)=>{const x=N[i*nx],y=N[i*nx+1],z=N[i*nx+2],l=hypot(x,y,z)||1;return[x/l,y/l,z/l]};
 // 焊接后的边：两边（或多边）各自给出中点该往哪鼓
 const E=new Map,ek=(a,b)=>a<b?a*nw+b:b*nw+a,FN=new Float32Array(nt*3);
 for(let t=0;t<nt;t++){const a=W[I[t*3]]*3,b=W[I[t*3+1]]*3,c=W[I[t*3+2]]*3,ux=wp[b]-wp[a],uy=wp[b+1]-wp[a+1],uz=wp[b+2]-wp[a+2],vx=wp[c]-wp[a],vy=wp[c+1]-wp[a+1],vz=wp[c+2]-wp[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=hypot(x,y,z)||1;FN[t*3]=x/l;FN[t*3+1]=y/l;FN[t*3+2]=z/l}
 for(let t=0;t<nt;t++)for(let e=0;e<3;e++){const i=I[t*3+e],j=I[t*3+(e+1)%3],a=W[i],b=W[j];if(a===b)continue;const k=ek(a,b);let r=E.get(k);if(!r)E.set(k,r={a:min(a,b),b:max(a,b),n:0,d:[0,0,0],na:null,nb:null,t0:t,cr:0,t1:-1});const ni=n3(i),nj=n3(j),dx=P[j*3]-P[i*3],dy=P[j*3+1]-P[i*3+1],dz=P[j*3+2]-P[i*3+2],wi=dx*ni[0]+dy*ni[1]+dz*ni[2],wj=-(dx*nj[0]+dy*nj[1]+dz*nj[2]);for(let q=0;q<3;q++)r.d[q]-=(wi*ni[q]+wj*nj[q])/8;r.n++;const A=a<b?ni:nj,B=a<b?nj:ni;if(r.na){if(A[0]*r.na[0]+A[1]*r.na[1]+A[2]*r.na[2]<.82||B[0]*r.nb[0]+B[1]*r.nb[1]+B[2]*r.nb[2]<.82)r.cr=1;if(r.t1<0)r.t1=t}else{r.na=A;r.nb=B}}
 // 棱和边沿：顺着棱线本身的走向弯（圆帽檐、轮圈、衣摆）
 const V=new Map;for(const r of E.values()){if(r.n===1)r.cr=2;else if(!r.cr&&r.t1>=0){const a=r.t0*3,b=r.t1*3;if(FN[a]*FN[b]+FN[a+1]*FN[b+1]+FN[a+2]*FN[b+2]<.22)r.cr=3}if(r.cr)for(const v of[r.a,r.b]){let q=V.get(v);if(!q)V.set(v,q=[]);q.push(r)}}
 const tan=(r,v)=>{const q=V.get(v);if(!q||q.length!==2)return null;const o=q[0]===r?q[1]:q[0],x=(o.a===v?o.b:o.a)*3,y=(r.a===v?r.b:r.a)*3,c=v*3;let ax=wp[c]-wp[x],ay=wp[c+1]-wp[x+1],az=wp[c+2]-wp[x+2],bx=wp[y]-wp[c],by=wp[y+1]-wp[c+1],bz=wp[y+2]-wp[c+2];const la=hypot(ax,ay,az)||1,lb=hypot(bx,by,bz)||1;ax/=la;ay/=la;az/=la;bx/=lb;by/=lb;bz/=lb;if(ax*bx+ay*by+az*bz<.42||la>lb*4||lb>la*4)return null;let x_=ax+bx,y_=ay+by,z_=az+bz;const l=hypot(x_,y_,z_)||1;return[x_/l,y_/l,z_/l]};
 for(const r of E.values()){const a=r.a*3,b=r.b*3,dx=wp[b]-wp[a],dy=wp[b+1]-wp[a+1],dz=wp[b+2]-wp[a+2],L=hypot(dx,dy,dz)||1e-9;let d;if(r.cr){const u=[dx/L,dy/L,dz/L],ta=tan(r,r.a)||u,tb=(t=>t&&[-t[0],-t[1],-t[2]])(tan(r,r.b))||u;d=[0,1,2].map(q=>L/8*(ta[q]-tb[q]))}else d=r.d.map(v=>v/r.n);const l=hypot(d[0],d[1],d[2]),m=L*.11;if(l>m)d=d.map(v=>v*m/l);r.m=[(wp[a]+wp[b])/2+d[0],(wp[a+1]+wp[b+1])/2+d[1],(wp[a+2]+wp[b+2])/2+d[2]]}
 // 缰绳、弓弦这类两头各绑一根骨头的细绳不能加细：中间的点会跟着两根骨头各走一半，绷直的绳子鼓成一片。整根原样留着
 const JJ=g.x.aJ,WW=g.x.aW,ST=new Uint8Array(nw);if(JJ){const q=JJ.length/nv,U=new Int32Array(nw),f=i=>{while(U[i]!==i)i=U[i]=U[U[i]];return i},Z=new Int32Array(nw),bad=new Set;for(let i=0;i<nw;i++)U[i]=i;for(let t=0;t<nt*3;t+=3){U[f(W[I[t]])]=f(W[I[t+1]]);U[f(W[I[t+1]])]=f(W[I[t+2]])}for(let i=0;i<nw;i++)Z[f(i)]++;const own=(i,j)=>{for(let u=0;u<q;u++)if(WW[i*q+u]>12)for(let v=0;v<q;v++)if(WW[j*q+v]>12&&JJ[i*q+u]===JJ[j*q+v])return true;return false};
  for(let t=0;t<nt;t++)for(let e=0;e<3;e++){const i=I[t*3+e],j=I[t*3+(e+1)%3],r=f(W[i]);if(Z[r]<=80&&!bad.has(r)&&hypot(P[j*3]-P[i*3],P[j*3+1]-P[i*3+1],P[j*3+2]-P[i*3+2])>.2&&!own(i,j))bad.add(r)}for(let i=0;i<nw;i++)if(bad.has(f(i)))ST[i]=1}
 // 新点：位置取边上的，别的属性取两头平均
 let J=new Uint32Array(nt*12);const M=new Map,O=[],mk=(i,j)=>{const k=i<j?i*nv+j:j*nv+i;let v=M.get(k);if(v===undefined){v=nv+O.length/2;O.push(i,j);M.set(k,v)}return v};let o=0;for(let t=0;t<nt;t++){const a=I[t*3],b=I[t*3+1],c=I[t*3+2];if(ST[W[a]]){J.set([a,b,c],o);o+=3;continue}const x=mk(a,b),y=mk(b,c),z=mk(c,a);J.set([a,x,z,x,b,y,z,y,c,x,y,z],o);o+=12}J=J.slice(0,o);
 const n2=nv+O.length/2,Q=new Float32Array(n2*3);Q.set(P);const R=new Int16Array(n2*4);for(let i=0;i<nv;i++){const v=n3(i);R[i*4]=v[0]*32767;R[i*4+1]=v[1]*32767;R[i*4+2]=v[2]*32767}
 const out={P:Q,N:R,I:J,x:{}},X=Object.entries(g.x);for(const[k,a]of X){const c=a.constructor,q=a.length/nv,b=new c(n2*q);b.set(a);out.x[k]=b}
 const J0=g.x.aJ,W0=g.x.aW,nb=J0?J0.length/nv:0;for(let e=0;e<O.length/2;e++){const i=O[e*2],j=O[e*2+1],v=nv+e,r=E.get(ek(W[i],W[j])),p=r?r.m:[P[i*3],P[i*3+1],P[i*3+2]];Q.set(p,v*3);const a=n3(i),b=n3(j);let x=a[0]+b[0],y=a[1]+b[1],z=a[2]+b[2],l=hypot(x,y,z);if(l<.05){x=a[0];y=a[1];z=a[2];l=1}R[v*4]=x/l*32767;R[v*4+1]=y/l*32767;R[v*4+2]=z/l*32767;
  for(const[k,s]of X){if(k==='aJ'||k==='aW')continue;const q=s.length/nv,d=out.x[k];for(let u=0;u<q;u++)d[v*q+u]=(s[i*q+u]+s[j*q+u]+(s.BYTES_PER_ELEMENT<4?1:0))/2}
  if(nb){/* 骨骼权重：两头的骨头并起来，取最重的几根 */const S=new Map;for(const q of[i,j]){let sm=0;for(let u=0;u<nb;u++)sm+=W0[q*nb+u];for(let u=0;u<nb;u++){const w=W0[q*nb+u]/(sm||1);if(w)S.set(J0[q*nb+u],(S.get(J0[q*nb+u])||0)+w)}}const L=[...S].sort((a,b)=>b[1]-a[1]).slice(0,nb);for(let u=0;u<nb;u++){out.x.aJ[v*nb+u]=L[u]?L[u][0]:0;out.x.aW[v*nb+u]=L[u]?round(L[u][1]*127):0}}}
 return out}
// BufferGeometry 进、出；lv 细分几遍
export function hires(g,lv=1){const A=g.attributes,f=(a)=>a.array instanceof Float32Array?a.array:null;let q={P:Float32Array.from(A.position.array),N:f(A.normal)||A.normal.array,I:Uint32Array.from(g.index.array),x:{}};for(const k in A)if(k!=='position'&&k!=='normal')q.x[k]=A[k].array;for(let i=0;i<lv;i++)q=refine(q);const o=new Geo,nv=q.P.length/3;o.setAttribute('position',new Attr(q.P,3));o.setAttribute('normal',new Attr(q.N,4,true));for(const k in q.x)o.setAttribute(k,new Attr(q.x[k],A[k].itemSize,A[k].normalized));o.setIndex(new Attr(nv>65535?q.I:new Uint16Array(q.I),1));return o}
const HC=new WeakMap;
// 兵种包里的某一档加细，结果留着，重建编成时不用再算
export function heroOf(buf,e,mk,lv,post){let m=HC.get(buf);if(!m)HC.set(buf,m={});return m[e.I[0]+'_'+lv]??=(g=>post?post(g):g)(hires(mk(),lv))}
// 小毛病先收拾好再用：领巾压低一指，让下颌和一截脖子露出来（原来黑领巾顶着下巴，远看像下巴是黑的）；帽顶绒球改成圆的，不再是多面体
export function tidy(g){const P=g.attributes.position.array,N=g.attributes.normal,I=g.index.array,n=P.length/3,F=new Int32Array(n),f=i=>{while(F[i]!==i)i=F[i]=F[F[i]];return i},H=new Map;for(let i=0;i<n;i++)F[i]=i;for(let i=0;i<n;i++){const k=round(P[i*3]*5e3)+','+round(P[i*3+1]*5e3)+','+round(P[i*3+2]*5e3),q=H.get(k);if(q===undefined)H.set(k,i);else F[f(i)]=f(q)}for(let t=0;t<I.length;t+=3){F[f(I[t])]=f(I[t+1]);F[f(I[t+1])]=f(I[t+2])}
 const C=new Map;for(let i=0;i<n;i++){const r=f(i);let c=C.get(r);if(!c)C.set(r,c=[]);c.push(i)}
 for(const c of C.values()){if(c.length<8||c.length>260)continue;let a=[9,9,9],b=[-9,-9,-9];for(const i of c)for(let q=0;q<3;q++){a[q]=min(a[q],P[i*3+q]);b[q]=max(b[q],P[i*3+q])}
  if(abs(a[1]-1.378)<.008&&(abs(b[1]-1.450)<.010||abs(b[1]-1.424)<.004)&&b[0]<.085&&a[0]>-.085&&b[2]<.115&&a[2]<-.03){if(b[1]>1.436)for(const i of c){const t=(P[i*3+1]-a[1])/(b[1]-a[1]);P[i*3+1]-=t*.026;if(P[i*3+2]>.03)P[i*3+2]-=t*.004}g.userData.stk=1;continue}
  const m=[0,1,2].map(q=>(a[q]+b[q])/2),e=[0,1,2].map(q=>(b[q]-a[q])/2);if(min(...e)<.008||max(...e)>.06||min(...e)/max(...e)<.72)continue;let lo=9,hi=0;for(const i of c){const l=hypot((P[i*3]-m[0])/e[0],(P[i*3+1]-m[1])/e[1],(P[i*3+2]-m[2])/e[2]);lo=min(lo,l);hi=max(hi,l)}if(lo<.5||hi>1.4)continue;
  const s=N.array.BYTES_PER_ELEMENT===1?127:N.array.BYTES_PER_ELEMENT===2?32767:1,z=N.itemSize;for(const i of c){const v=[0,1,2].map(q=>(P[i*3+q]-m[q])/(e[q]*e[q])),l=hypot(...v)||1;for(let q=0;q<3;q++)N.array[i*z+q]=v[q]/l*s;}}
 /* 头这一块做个记号（顶点色的透明度），着色器只在这上头补下巴 */if(g.userData.stk){const K=g.attributes.color;for(const c of C.values()){let y0=9,y1=-9,x1=0;for(const i of c){y0=min(y0,P[i*3+1]);y1=max(y1,P[i*3+1]);x1=max(x1,abs(P[i*3]))}if(y0>1.37&&y0<1.405&&y1>1.62&&y1<1.69&&x1<.1&&K)for(const i of c)K.array[i*4+3]=205}}return g}