// 改染：兵种包里的贴图和顶点色是早先烘好的，和史料对不上的颜色在载入时按下面这张表换过来
// 每组 m 原色→新色（同一件衣服的几种颜色要写在一起，一次归类、一起换）；k 贴图上颜色相近、不能动的；
// b 越大越肯把脏渍也算作这件衣服；r 只管贴图上的这几块、x 不管这几块，写法 [左,上,宽,高]，占整张贴图的几分之几
const {min,max,abs,log,exp,hypot}=Math;
// 贴图分区：躯干、袖子、腿、靴和手、头脸、帽子
const TOR=[0,0,.495,.375],ARM=[.492,0,.508,.292],LEG=[0,.36,.495,.285],LEL=[0,.36,.495,.33],HND=[0,.69,.495,.31],GEA=[.6,.76,.4,.24],HLM=[.795,.3175,.205,.195],BOO=[0,.635,.495,.365],HEA=[.492,.283,.312,.322],HAT=[.795,.27,.205,.24],SKT=[.495,.6,.225,.145],UP=[TOR,ARM],SMK=[TOR,ARM,SKT];// 罩衫：连下摆
const SKN=['#c08a6c','#d8a888','#a87452','#5e3c22'];// 皮肤、头发
const og={m:{'#62663f':'#5e5d48'},k:['#6d6a48','#5a5a3c','#5d6044','#4d5236','#1c1a18'],x:[HEA,HAT]};// 橄榄绿 107：照陆军实验室量的数，没那么黄
const cov={m:{'#7f7350':'#80835a','#56613a':'#46552f','#5b4028':'#6a7340','#3a3a26':'#5b4028'},r:[HAT],k:[]};// 米切尔盔罩，叶子那一面
const wd={m:{'#8a7a56':'#6f684f','#4b5636':'#44503d','#1f2019':'#4a3e32','#4a3626':'#282525'},x:[HEA,BOO],k:[],cm:1};// 林地迷彩：棕多黑少
const sg='#5d6357',beret={m:{'#17171b':'#1d2335'},r:[HAT],k:['#c0c2c4']};
const nva={m:{'#6a7049':'#5f6446'},k:['#6c6b48','#4a2c18'],x:[HEA,HAT]},star={m:{'#b8281f':'#c9a23a'},r:[HAT],k:['#626a46','#c9a23a']};
const boards={m:{'#c2a23f':'#6b6e4e','#c8a030':'#6b6e4e'},r:UP,k:['#6f7050','#867d58','#5b3a22','#8a2a22']},band={m:{'#8a2a22':'#6b6e4e'},r:[HAT],k:['#6f7050','#867d58','#c2a23f','#9a2a22','#1c1a18']};
const suit=(a,b,...k)=>[{m:{[a]:b},k:[...k,'#1c1a18'],x:[HEA,HAT,HND,GEA],b:.16}],navy='#2b3347',blue='#3b4862';
export const DYE={
 va_rif:[og,cov],va_mar:[og,cov],va_crw:[{...og,x:[TOR,ARM,HEA,HAT]}],va_hq:[{...og,x:[HEA]}],
 va_tnk:suit('#646746','#5b5b46','#5a5c42'),va_plt:suit('#646746','#5b5b46','#55583c'),va_jet:suit('#6b6d4c',sg,'#4d5038'),
 vb_par:[{m:{'#4a4a35':'#7d7650','#7d7650':'#7d7650','#475634':'#475634','#5f412c':'#5f412c'},r:SMK,k:['#5a5d42'],cm:1}],vb_tnk:[beret],zb_tnk:[beret],
 vb_plt:[{m:{'#4d5038':'#c9ccc8'},r:[HLM],k:['#1c1a18']}],vb_jet:suit('#5d6a58','#66707a','#39423a'),
 vr_vdv:[{m:{'#55613a':'#6d7a4a','#a9a878':'#b0ab8c','#6d7a4a':'#6d7a4a'},cm:1,k:['#3d6aa0','#4a7ab8','#d8d8d0','#5b3a22'],x:[HEA,HAT,BOO]}],
 vr_hq:[band,boards],zr_hq:[band,boards],vr_plt:suit('#4a5668','#3e4a63','#5a5a44'),vr_jet:suit('#58616a',blue,'#4a4d42'),zr_jet:suit('#58616a',blue,'#4a4d42'),
 vc_plt:[{m:{'#5f6a42':navy},r:[LEL],k:['#4a3524','#1c1a18'],b:.14}],
 vn_reg:[nva,star],vn_crw:[nva,star],vn_hq:[{...nva,m:{'#6a7049':'#5f6446','#a8281f':'#5f6446'}},star],
 vn_sap:[{m:{'#4a4d35':'#5c4a38'},r:SMK,k:['#4a4030']}],
 za_rif:[wd],za_ran:[wd],za_crw:[wd],za_hq:[wd],
 za_tnk:suit('#6d7050','#5f604b','#4f533a'),za_plt:suit('#6d7050',sg,'#4c5038'),za_jet:suit('#6b6f50',sg,'#474c38'),
 zb_par:[{m:{'#7d7650':'#8c8058','#4a4a35':'#4d5b36','#475634':'#24241d','#5f412c':'#5d412b'},r:SMK,k:['#5a5d42'],cm:1}],
 zr_vdv:[{m:{'#7e7a4e':'#8a8458','#55633a':'#8a8458','#3a4128':'#55633a','#5e4a30':'#6a4a32'},cm:1,k:['#3d6aa0','#4a7ab8','#d8d8d0'],x:[HEA,HAT,BOO]}],
 zc_hq:[{m:{'#a8281f':'#5a6642'},r:[HAT],k:['#5a6642','#c9a23a']}],
 zc_plt:[{m:{'#5b5a44':'#5a6642'},k:['#1c1a18'],x:[LEL,BOO,HEA,HAT,GEA],b:.06},{m:{'#5b5a44':navy},r:[LEL],k:['#1c1a18'],b:.14}],zc_jet:[{m:{'#5b5a44':navy},r:[LEL],k:['#4a3a2c','#1c1a18'],b:.12}]};
const hx=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
// 一组规则做成一张查找表：每边 64 格，存三个通道各乘多少。深浅照旧，只换颜色
const LUT=new WeakMap;
const lut=g=>{let f=LUT.get(g);if(f)return f;const A=[...Object.entries(g.m).map(([a,b])=>[hx(a),hx(b)]),...[...(g.k||[]),...SKN].map(a=>[hx(a),null])],T=new Float32Array(64*64*64*3),W=new Float64Array(A.length),S=new Float64Array(A.length);
 f=i=>{const o=i*3;if(T[o])return o;const p=[(i>>12)*4+2,(i>>6&63)*4+2,(i&63)*4+2],l=hypot(...p);let m=1e9;A.forEach(([b],j)=>{const s=(p[0]*b[0]+p[1]*b[1]+p[2]*b[2])/(b[0]*b[0]+b[1]*b[1]+b[2]*b[2]),d=hypot(p[0]-s*b[0],p[1]-s*b[1],p[2]-s*b[2])/(l+14),q=log(max(s,.02));S[j]=s;W[j]=d+(q>0?q*.34:-q*.045)-(A[j][1]&&g.b||0);if(W[j]<m)m=W[j]});
  let w=0,R=[0,0,0];A.forEach(([b,t],j)=>{const e=exp(-(W[j]-m)/.016);w+=e;for(let c=0;c<3;c++)R[c]+=e*(t?S[j]*t[c]+(p[c]-S[j]*b[c])*min(1.4,max(.6,t[c]/b[c])):p[c])});for(let c=0;c<3;c++)T[o+c]=max(.02,R[c]/w/p[c]);return o};
 // 迷彩用：这个颜色最像第几种、深浅是它的几倍
 const L=new Uint8Array(64*64*64),D=new Float32Array(64*64*64);f.lab=i=>{if(L[i])return L[i];const p=[(i>>12)*4+2,(i>>6&63)*4+2,(i&63)*4+2],l=hypot(...p);let m=1e9,k=0,z=1;A.forEach(([b],j)=>{const s=(p[0]*b[0]+p[1]*b[1]+p[2]*b[2])/(b[0]*b[0]+b[1]*b[1]+b[2]*b[2]),d=hypot(p[0]-s*b[0],p[1]-s*b[1],p[2]-s*b[2])/(l+14),q=log(max(s,.02)),w=d+(q>0?q*.34:-q*.045);if(w<m){m=w;k=j;z=s}});D[i]=z;return L[i]=k+1};f.D=D;f.A=A;
 f.T=T;LUT.set(g,f);return f};
const inR=(R,u,v)=>R.some(r=>u>=r[0]&&v>=r[1]&&u<r[0]+r[2]&&v<r[1]+r[3]);
// 迷彩：先给每个像素归类，把两块颜色交界处的过渡色并回两边（不然换色后每块都镶一圈杂边），再按原来的深浅涂上新色
const camo=(P,w,h,g)=>{const f=lut(g),A=f.A,n=w*h,L=new Uint8Array(n),S=new Float32Array(n),E=new Uint8Array(n),M=new Uint8Array(n),C=new Uint8Array(32);
 for(let y=0;y<h;y++)for(let a=0;a<w;a+=4){const u=(a+2)/w,v=(y+.5)/h;if(g.r&&!inR(g.r,u,v)||g.x&&inR(g.x,u,v))continue;for(let i=y*w+a,e=i+4;i<e;i++){const q=i*4,k=P[q]>>2<<12|P[q+1]>>2<<6|P[q+2]>>2;L[i]=f.lab(k);S[i]=f.D[k]}}
 M.set(L);const R=3;for(let y=R;y<h-R;y++)for(let x=R;x<w-R;x++){const i=y*w+x,l=L[i];if(!l||L[i-R]===l&&L[i+R]===l&&L[i-R*w]===l&&L[i+R*w]===l&&L[i-1]===l&&L[i+1]===l&&L[i-w]===l&&L[i+w]===l)continue;E[i]=1;C.fill(0);let b=l,m=0;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const k=L[i+dy*w+dx];if(k&&++C[k]>m){m=C[k];b=k}}M[i]=b}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,l=M[i];if(!l)continue;const[b,t]=A[l-1],q=i*4;if(!t)continue;if(!E[i]){const s=S[i];for(let c=0;c<3;c++)P[q+c]=min(255,max(0,s*t[c]+(P[q+c]-s*b[c])*min(1.4,max(.6,t[c]/b[c]))+.5));continue}
  /* 交界：深浅取附近同色的，颜色在一两个像素里过渡 */let s=0,k=0;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const j=i+dy*w+dx;if(L[j]===M[j]&&L[j]){s+=min(1.25,S[j]);k++}}s=k?s/k:S[i];let r=0,o=0,e=0,z=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const j=M[i+dy*w+dx],a=j&&A[j-1][1];if(a){r+=a[0];o+=a[1];e+=a[2];z++}}P[q]=min(255,r/z*s+.5);P[q+1]=min(255,o/z*s+.5);P[q+2]=min(255,e/z*s+.5)}};
// 贴图：只处理用得着的格子（每格 1/64 张），逐像素乘
const map=(t,G)=>{const im=t.image,w=im.width,h=im.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const D=x.getImageData(0,0,w,h),P=D.data;
 for(const g of G){if(g.cm){camo(P,w,h,g);continue}const f=lut(g),T=f.T;for(let y=0;y<h;y++){const v=(y+.5)/h;for(let a=0;a<w;a++){const u=(a+.5)/w;if(!(a&3)){/* 四个像素判一次在不在这一块里 */if(g.r&&!inR(g.r,u,v)||g.x&&inR(g.x,u,v)){a+=3;continue}}const q=(y*w+a)*4,o=f(P[q]>>2<<12|P[q+1]>>2<<6|P[q+2]>>2);P[q]=P[q]*T[o]+.5;P[q+1]=P[q+1]*T[o+1]+.5;P[q+2]=P[q+2]*T[o+2]+.5}}}
 x.putImageData(D,0,0);t.image=c;t.needsUpdate=true};
// 顶点色：远处的人只看它
const vtx=(buf,meta,G)=>{for(const e of meta.lods||[]){const U=new Uint16Array(buf,e.U[0],e.U[1]),C=new Uint8Array(buf,e.C[0],e.C[1]);for(const g of G){const f=lut(g),T=f.T;for(let i=0,n=C.length/4;i<n;i++){const u=U[i*2]/65535,v=U[i*2+1]/65535;if(g.r&&!inR(g.r,u,v)||g.x&&inR(g.x,u,v))continue;const q=i*4,o=f(C[q]>>2<<12|C[q+1]>>2<<6|C[q+2]>>2);for(let c=0;c<3;c++)C[q+c]=min(255,C[q+c]*T[o+c]+.5)}}}};
export const redye=(k,p)=>{const G=DYE[k];if(!G)return p;try{if(p.c?.image)map(p.c,G);vtx(p.b,p.m,G)}catch(e){console.warn('改染没成',k,e)}return p};
