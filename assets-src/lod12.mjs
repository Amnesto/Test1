// 中景、远景两级模型：从近景那一级直接减面（meshoptimizer，半边折叠，贴图坐标和骨骼权重都是原来顶点的，不会错位）。
// 由 lod12.py 调用：node lod12.mjs 输入目录 输出目录 兵种…    需要 npm 包 meshoptimizer（MO 环境变量指到 node_modules 的上一层）
import fs from 'fs';
const {MeshoptSimplifier:M}=await import((process.env.MO||'.')+'/node_modules/meshoptimizer/index.js');await M.ready;
const [,,ID,OD,...K]=process.argv,CFG=JSON.parse(process.env.LODCFG||'{}');
const get=(b,[o,n],T)=>new T(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+n*T.BYTES_PER_ELEMENT));
for(const k of K){const J=JSON.parse(fs.readFileSync(`${ID}/${k}.json`)),b=fs.readFileSync(`${ID}/${k}.bin`),e=J.lods[0],V=get(b,e.V,Float32Array),N=get(b,e.N,Int8Array),U=get(b,e.U,Uint16Array),Jb=get(b,e.J,Uint8Array),W=get(b,e.W,Uint8Array),I0=Uint32Array.from(get(b,e.I,e.idx32?Uint32Array:Uint16Array)),nv=V.length/3;
  const rec=J.bones>30,sc=rec&&J.bones<60?2:1,big=new Uint8Array(nv);for(let i=0;i<nv;i++){let m=0;for(let q=1;q<4;q++)if(W[i*4+q]>W[i*4+m])m=q;big[i]=Jb[i*4+m]}
  const wp=t=>big[I0[t]]===19&&big[I0[t+1]]===19&&big[I0[t+2]]===19;
  // 一片薄片做了正反两面（中间差几毫米）：现在两面都画，里面那层可以不要。贴图位置要相同，外面那层留下
  const nt=I0.length/3,C=new Float64Array(nt*3),F=new Float64Array(nt*3),uv=new Float64Array(nt*2),cell=new Map,key=(x,y,z)=>x*73856093^y*19349663^z*83492791,G=.012;
  for(let t=0;t<nt;t++){const a=I0[t*3]*3,c=I0[t*3+1]*3,d=I0[t*3+2]*3;for(let q=0;q<3;q++)C[t*3+q]=(V[a+q]+V[c+q]+V[d+q])/3;const ux=V[c]-V[a],uy=V[c+1]-V[a+1],uz=V[c+2]-V[a+2],vx=V[d]-V[a],vy=V[d+1]-V[a+1],vz=V[d+2]-V[a+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;F[t*3]=x/l;F[t*3+1]=y/l;F[t*3+2]=z/l;for(let q=0;q<2;q++)uv[t*2+q]=(U[I0[t*3]*2+q]+U[I0[t*3+1]*2+q]+U[I0[t*3+2]*2+q])/3/65535;const g=key(Math.floor(C[t*3]/G),Math.floor(C[t*3+1]/G),Math.floor(C[t*3+2]/G));(cell.get(g)||cell.set(g,[]).get(g)).push(t)}
  const drop=new Uint8Array(nt);if(!CFG.two)for(let t=0;t<nt;t++){if(wp(t*3))continue;const X=Math.floor(C[t*3]/G),Y=Math.floor(C[t*3+1]/G),Z=Math.floor(C[t*3+2]/G);let hit=0;for(let i=-1;i<2&&!hit;i++)for(let j=-1;j<2&&!hit;j++)for(let q=-1;q<2&&!hit;q++)for(const s of cell.get(key(X+i,Y+j,Z+q))||[]){if(s===t||F[t*3]*F[s*3]+F[t*3+1]*F[s*3+1]+F[t*3+2]*F[s*3+2]>-.9)continue;const dx=C[s*3]-C[t*3],dy=C[s*3+1]-C[t*3+1],dz=C[s*3+2]-C[t*3+2];if(Math.hypot(dx,dy,dz)>.011||Math.hypot(uv[t*2]-uv[s*2],uv[t*2+1]-uv[s*2+1])>.006)continue;
      // 谁朝外：法线背着身体中轴的那层留；分不清的（护盾之类）留朝前的
      const hy=C[t*3+1]>1.42,ox=C[t*3],oz=C[t*3+2]-(hy?.05:0),r=Math.hypot(ox,oz)||1,o=(F[t*3]*ox+F[t*3+2]*oz)/r+(hy?F[t*3+1]*.6:-F[t*3+1]*.1);if(o<-.02||Math.abs(o)<=.02&&s<t){hit=1;break}}
    drop[t]=hit}
  const [l0,l2]=fs.existsSync(`${OD}/${k}.lin`)?JSON.parse(fs.readFileSync(`${OD}/${k}.lin`)):[[],[]],lin=new Set(l0),cov=new Set(l2),hx=i=>{const u=U[i*2]/65535*sc,v=U[i*2+1]/65535;return u>.499&&u<.801&&v>.299&&v<.601&&(big[i]===4||big[i]===3)&&V[i*3+1]>1.36&&Math.abs(V[i*3])<.14};
  const keep=[],head=[],far=[];for(let t=0;t<nt;t++)if(!wp(t*3)&&!drop[t]&&!lin.has(t)){const q=[I0[t*3],I0[t*3+1],I0[t*3+2]],h=q.every(hx);(h?head:keep).push(...q);if(!h&&!cov.has(t))far.push(...q)}
  const at=new Float32Array(nv*5);for(let i=0;i<nv;i++){for(let q=0;q<3;q++)at[i*5+q]=N[i*4+q]/127;at[i*5+3]=U[i*2]/65535*sc;at[i*5+4]=U[i*2+1]/65535}
  const T=CFG.t||[[2000,.007],[520,.024]],TH=CFG.h||[[420,.004],[90,.014]],f=Math.max(1,nt/8200),out={drop:drop.reduce((a,c)=>a+c,0)+lin.size+'+'+cov.size,lod:[],er:[]},sim=(I,n,er)=>I.length?M.simplifyWithAttributes(I,V,3,at,5,[.25,.25,.25,1.2,1.2],null,Math.min(I.length,Math.round(n)*3),er,['ErrorAbsolute','Permissive']):[I,0];
  let I=Uint32Array.from(keep),H=Uint32Array.from(head);for(let l=0;l<2;l++){let x,y;[I,x]=sim(l?Uint32Array.from(far):I,T[l][0]*f,T[l][1]);[H,y]=sim(H,TH[l][0],TH[l][1]);out.lod.push([...I,...H]);out.er.push(+x.toFixed(4),+y.toFixed(4))}
  fs.writeFileSync(`${OD}/${k}.idx`,JSON.stringify(out));if(!CFG.q)console.log(k,'近',nt,'去掉里层',out.drop,'→',out.lod.map(l=>l.length/3).join(' '),out.er.join(' '))}
