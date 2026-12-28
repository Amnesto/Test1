// 从真模型量每条船的平面外形，写成 game/js/nv_hull.js（碰撞、贴靠都用它）。改了船型之后重跑：
//   THREE=/路径/three.module.js node hulls.mjs
import {registerHooks} from 'module';import {writeFileSync} from 'fs';
const TH='file://'+(process.env.THREE||'/tmp/src/three/build/three.module.js');registerHooks({resolve:(s,c,n)=>s==='three'?{url:TH,shortCircuit:true}:n(s,c)});
const {geoFor}=await import('./game/js/nv_geo.js'),{ALL}=await import('./game/js/nv_fleet.js');
const N=12,out=[],r1=v=>Math.round(v*10)/10;
for(const k in ALL){const c=ALL[k],g=geoFor(c,k),a=(g.lod?.[0]?.hull||g.hull).attributes,p=a.position.array,m=a.aM.array,n=a.position.count,V=[],top=(c.fb||6)+Math.max(5,c.B*.55),H=c.L/2;let oar=0,sp=0;
 for(let j=0;j<n;j++){const x=Math.abs(p[j*3]),y=p[j*3+1],z=p[j*3+2],t=m[j*4];if(t>3&&t<8)oar=Math.max(oar,x);if(t!==3||y<-.6||y>top)continue;/* 船头斜桅和它上面的横桁不算船壳 */if(z>H*1.04&&(x<.75||y>(c.fb||6)*.9+z-H||z>H+c.L*.13)){sp=Math.max(sp,z);continue}V.push([x,z])}
 let z0=1e9,z1=-1e9;for(const[,z]of V){z0=Math.min(z0,z);z1=Math.max(z1,z)}const w=new Array(N+1).fill(0);for(const[x,z]of V){const i=Math.round((z-z0)/(z1-z0)*N);w[i]=Math.max(w[i],x)}
 /* 两头只收不放 */const q=N/2;for(let i=q+3;i<=N;i++)w[i]=Math.min(w[i],w[i-1]);for(let i=q-3;i>=0;i--)w[i]=Math.min(w[i],w[i+1]*1.02);
 out.push(`${/^\w+$/.test(k)?k:`'${k}'`}:[${[z0,z1,Math.max(sp,z1),oar,...w].map(r1).join()}]`)}
writeFileSync(new URL('./game/js/nv_hull.js',import.meta.url),`// 每条船的平面外形，由 hulls.mjs 从模型量出来：[船尾, 船头, 斜桅尖, 桨尖离中线, 从尾到头 ${N+1} 站的半宽…]，单位米\nexport const HULL={${out.join(',\n')}};\n`);console.log(out.length,'条船');
