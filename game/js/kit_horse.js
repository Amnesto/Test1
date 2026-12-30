// 骑士的马衣：旧模型是绕着马的一圈直筒，像个纸箱。换成一整块布——从马背顺着肋骨贴身披下来，过了肚子散开成竖褶；领口沿着颈根斜下到胸前，马尾处留口。
// 花纹照用旧零件那块贴图：横向从胸口到臀部、左右对称，纵向从上到下；贴身那一截把花纹往上翻过去接着画
const {min,max,abs,sin,cos,PI,hypot,atan2,floor,round}=Math,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
/* 马的四条腿：28–31 与 32–35、36–39 与 40–43 左右对称 */const mir=j=>j<28||j>43?j:j<32||j>35&&j<40?j+4:j-4;
/* 布往上包到多高（弧度）。a 从正前方量起的角度：胸前只到颈根，两侧包过马背，马尾处留口 */const top=a=>(a<90?mix(14,90,ss(4,82,a)):mix(24,90,ss(178,128,a)))/180*PI;
const capar=x=>{const R=x.find(p=>p.reg==='horse'&&p.t.length===310&&p.b[1]<1.3&&p.a[1]>.4)[0],H=x.find(p=>p.reg==='horse'&&p.t.length===3600)[0];if(!R||!H||!x.tex)return;
 const hi=x.lv>1,b=x.bag,at=(f,y)=>{for(let k=0;k<6;k++){const h=x.cast([0,y+k*.04,0],[sin(f),0,cos(f)],R,true);if(h)return h}return null};
 // 沿旧筒子的外沿按弧长匀着分列
 const F=[],S=[0],Q=[];for(let i=0;i<=120;i++){const f=cl(i/120*PI,.004,PI-.004),h=at(f,.9);if(!h)return;F.push(f);Q.push(h.p);if(i)S.push(S[i-1]+hypot(h.p[0]-Q[i-1][0],h.p[2]-Q[i-1][2]))}const len=S[120],M=48,HF=M/2,fAt=s=>{let i=0;while(i<119&&S[i+1]<s)i++;return mix(F[i],F[i+1],cl((s-S[i])/(S[i+1]-S[i]||1)))};
 // 粗网格：每列 11 行，从领口、马背到下沿。wt 那一点跟着哪些骨头
 const YS=[1.22,1.03,.84,.66,.48],UP=6,NR=UP+5,G=[];for(let i=0;i<=HF;i++){const f=fAt(len*i/HF),col=new Array(NR);let u=0;for(let r=0;r<5;r++){const h=at(f,YS[r]);if(!h)return;col[UP+r]={p:[h.p[0],YS[r],h.p[2]],w:h.w};if(r===2)u=h.uv[0]}
  const B=col[UP].p,bz=B[2],az=bz>.42?.42:bz<-.5?-.5+(bz+.5)*.7:bz,l=hypot(B[0],bz-az)||1,fA=atan2(abs(B[0]),bz-az)/PI*180,pm=top(fA),h0=x.cast([0,1.2,az],[B[0]/l,0,(bz-az)/l],H),o0=h0?cl(l-h0.t,.012,.10):.03;
  for(let k=1;k<=UP;k++){const a=pm*k/UP,h=x.cast([0,1.2,az],[cos(a)*B[0]/l,sin(a),cos(a)*(bz-az)/l],H),t=min(h?h.t:.3,.50)+mix(o0,.013,ss(0,.4,k/UP));col[UP-k]={p:[cos(a)*B[0]/l*t,1.2+sin(a)*t,az+cos(a)*(bz-az)/l*t],w:h?h.w:col[UP].w}}
  col.u=u;G.push(col)}
 const C=[];for(let i=0;i<M;i++){if(i<=HF)C.push(G[i]);else{const s=G[M-i],q=s.map(c=>({p:[-c.p[0],c.p[1],c.p[2]],w:c.w.map(([j,w])=>[mir(j),w])}));q.u=s.u;C.push(q)}}
 // 前后正中那两列挪回中线，左右才接得上
 for(const i of[0,HF])for(const c of C[i])c.p[0]=0;
 for(let q=0;q<3;q++){const O=C.map(c=>c.map(e=>e.p.slice()));for(let i=0;i<M;i++)for(let r=1;r<UP+1;r++)for(let e=0;e<3;e++)C[i][r].p[e]=(O[i][r][e]*4+O[(i+1)%M][r][e]+O[(i+M-1)%M][r][e]+O[i][r-1][e]+O[i][r+1][e])/8}
 const up=C.map(c=>{const s=new Array(NR).fill(0);for(let r=UP-1;r>=0;r--)s[r]=s[r+1]+hypot(...[0,1,2].map(e=>c[r].p[e]-c[r+1].p[e]));return s});
 const NC=hi?192:88,RN=hi?34:16,P=[],inf=[];for(let i=0;i<NC;i++){const ci=i/NC*M,a=floor(ci),t=ci-a,A=[a-1,a,a+1,a+2].map(k=>C[(k+M)%M]),row=[],ri=[];for(let j=0;j<=RN;j++){const cj=j/RN*(NR-1),c=min(NR-2,floor(cj)),s=cj-c,rr=[max(0,c-1),c,c+1,min(NR-1,c+2)],p=[0,1,2].map(e=>cr(...rr.map(r=>cr(...A.map(q=>q[r].p[e]),t)),s));row.push(p);
   const w={};for(const[q,k]of[[A[1],1-t],[A[2],t]])for(const[r,m]of[[c,1-s],[c+1,s]])for(const[jn,v]of q[r].w)w[jn]=(w[jn]||0)+v*k*m*(jn>27?1+2.2*ss(1.15,.70,p[1]):1);/* 跑起来腿往前顶，布跟着走 */const ub=mix(mix(up[(a+M)%M][c],up[(a+M)%M][c+1],s),mix(up[(a+1)%M][c],up[(a+1)%M][c+1],s),t);
   ri.push({w:Object.entries(w).map(([k,v])=>[+k,v]).sort((m,n)=>n[1]-m[1]).slice(0,x.nb),uv:[mix(A[1].u,A[2].u,t),p[1]>1.21||cj<UP?.729+ub*.342:.729+(1.22-p[1])*.336]})}P.push(row);inf.push(ri)}
 const nrm=()=>P.map((c,i)=>c.map((_,j)=>{const a=P[(i+1)%NC][j],q=P[(i+NC-1)%NC][j],u=c[max(0,j-1)],d=c[min(RN,j+1)],X=[a[0]-q[0],a[1]-q[1],a[2]-q[2]],Y=[d[0]-u[0],d[1]-u[1],d[2]-u[2]],n=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]],l=hypot(...n)||1,s=n[0]*c[j][0]+n[2]*c[j][2]+n[1]*.4*(c[j][1]>1.25?1:0)<0?-1:1;return n.map(v=>v/l*s)}));
 // 竖褶：越往下越开，镫子和骑手的腿压着的地方平一些
 let N=nrm();const dk=P.map(c=>c.map(()=>0)),sd=[...x.k].reduce((s,c)=>(s*31+c.charCodeAt(0))%997,7);for(let i=0;i<NC;i++){const q=i/NC*2*len,am=.55+.45*sin(q*1.9+sd)*sin(q*.83+sd*.3);for(let j=0;j<=RN;j++){const p=P[i][j],t=cl((1.24-p[1])/.76);if(t<=0)continue;const ph=q*2*PI/(2*len/round(2*len/.185))+1.5*sin(q*2*PI/len+sd)+t*.5*sin(q*2*PI/(len/2)+sd*.7),f=1-2*abs(sin(ph*.5))**1.35+.28*sin(ph*2.0+1.1),leg=1-.8*Math.exp(-(((p[2]-.13)/.17)**2))*ss(.62,.80,p[1]),h=t**.8*.036*am*leg;for(let e=0;e<3;e++)p[e]+=N[i][j][e]*(h*f+t*.018*leg);if(j===RN)p[1]+=.008*sin(q*4.1+sd);dk[i][j]=cl(.5-.5*f)*t*am*leg}}
 N=nrm();const id=[],put=(p,n,g,d)=>{const c=x.tex.col(g.uv[0],g.uv[1]);return b.v(p,n,g.uv,[...c.map(v=>v*255),255],g.w,[cl(d)*255,0,0,255])},off=(p,n,h,dy=0)=>[p[0]+n[0]*h,p[1]+n[1]*h+dy,p[2]+n[2]*h];
 for(let i=0;i<NC;i++){const c=P[i],n=N[i],g=inf[i],o=[];/* 领口：往里折一道，贴住马皮 */o.push(put(off(c[0],n[0],-.016),n[0],g[0],.7));for(let j=0;j<=RN;j++)o.push(put(c[j],n[j],g[j],dk[i][j]*.62));/* 下沿：折边，有厚度 */const e=n[RN],m=e.map(v=>-v);o.push(put(off(c[RN],e,-.003,-.003),[0,-1,0],g[RN],.2));o.push(put(off(c[RN],e,-.007),m,g[RN],.4));o.push(put(off(c[RN-1],n[RN-1],-.007),m,g[RN-1],.7));id.push(o)}
 const a=P[0][RN>>1],q=P[1][RN>>1],c=P[0][(RN>>1)+1],X=[0,1,2].map(e=>q[e]-a[e]),Y=[0,1,2].map(e=>c[e]-a[e]),n=N[0][RN>>1],fl=(X[1]*Y[2]-X[2]*Y[1])*n[0]+(X[2]*Y[0]-X[0]*Y[2])*n[1]+(X[0]*Y[1]-X[1]*Y[0])*n[2]<0,T=(u,v,w)=>fl?b.tri(u,w,v):b.tri(u,v,w);
 for(let i=0;i<NC;i++){const A=id[i],B=id[(i+1)%NC];for(let j=0;j<A.length-1;j++){T(A[j],B[j],A[j+1]);T(B[j],B[j+1],A[j+1])}}
 /* 布底下的马身收进去一点，肩胛和臀尖才不会顶破布 */{const A=x.g.attributes,V=A.position.array,Nn=A.normal.array,ns=A.normal.itemSize,km=Nn.BYTES_PER_ELEMENT===1?127:32767;for(const i of H.v){const X=V[i*3],Y=V[i*3+1],Z=V[i*3+2];if(Y<.72||Y>1.75||Z>.98)continue;const az=cl(Z,-.62,.42),fA=atan2(abs(X),Z-az)/PI*180,a=atan2(Y-1.2,hypot(X,Z-az)),k=.030*ss(.72,.9,Y)*(Y<1.2?1:ss(-.02,-.22,a-top(fA)));if(k>0)for(let e=0;e<3;e++)V[i*3+e]-=Nn[i*ns+e]/km*k}}
 for(const p of x.find(p=>p===R||p.reg==='horse'&&(p.t.length===155&&p.b[1]<1.3&&p.a[1]>.4/* 里子 */||p.t.length===60&&p.b[2]>.8&&p.b[1]<1.4/* 攀胸：压在马衣底下 */||(p.t.length===65||p.t.length===76)&&p.b[1]<1.52&&p.a[1]>1.1&&abs(p.c[0])>.2/* 鞍翼的碎片 */)))x.drop(p)};
export default{plan(x){if(x.cav)capar(x)}};
