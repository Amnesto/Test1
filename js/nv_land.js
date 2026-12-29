// 海域：海岸、岛和浅滩。高度场，水面以下是负数；规则那边拿它当水深，画面那边拿它铺地
const {sin,cos,min,max,abs,hypot,PI,sqrt,floor,exp,atan2}=Math,D=PI/180,ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const h2=(x,y,s)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177)|0;n=Math.imul(n^n>>>13,1103515245);return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y,s)=>{const a=floor(x),b=floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);return(h2(a,b,s)*(1-p)+h2(a+1,b,s)*p)*(1-q)+(h2(a,b+1,s)*(1-p)+h2(a+1,b+1,s)*p)*q};
const fb=(x,y,s,o=4)=>{let a=0,k=.5,t=0;for(let i=0;i<o;i++){a+=k*vn(x,y,s+i*17);t+=k;k*=.5;x*=2.03;y*=2.03}return a/t};
const rd=(x,y,s,o=4)=>{let a=0,k=.5,t=0;for(let i=0;i<o;i++){a+=k*(1-abs(vn(x,y,s+i*17)*2-1));t+=k;k*=.5;x*=2.07;y*=2.07}return a/t};
// 每层转个角度，山脊就不会顺着格子排成方块
const rr=(x,y,s,o=4)=>{let a=0,k=.5,t=0;for(let i=0;i<o;i++){a+=k*(1-abs(vn(x,y,s+i*17)*2-1));t+=k;k*=.5;const u=(x*.80-y*.60)*2.07;y=(x*.60+y*.80)*2.07;x=u}return a/t};
// 每块地：L A 大尺度的海湾和岬角（尺度、幅度）；b 朝着陆地的方位、d 岸线离战场中心；或 x z r 岛心与半径（q 长宽比 a 长轴方位）。h 高 w 从岸边升到最高要多远 n 岸线曲折 l 曲折的尺度 s 水下坡度 cl 岸边直接是崖（米） top 水下浅滩的顶
function sd(P,x,z,i){let v;let n=(fb(x/(P.l||900)+7,z/(P.l||900)-3,i*31+5,4)-.5)*2*(P.n??260);if(P.L)n+=(fb((x*.8-z*.6)/P.L+11,(x*.6+z*.8)/P.L+4,i*13+41,2)-.5)*2.6*P.A;if(P.r){const a=(P.a||0)*D,dx=x-P.x,dz=z-P.z,u=dx*sin(a)-dz*cos(a),w=dx*cos(a)+dz*sin(a);v=P.r-hypot(u,w*(P.q||1))}else{const a=P.b*D;v=(x*sin(a)-z*cos(a))-P.d;if(P.g){/* 岸线拐弯的地方 */const t=x*cos(a)+z*sin(a);for(const[p,w,k]of P.g)v+=k*exp(-(((t-p)/w)**2))}}return v+n}
export function field(parts,base,seed=1){return(x,z)=>{let H=-base-6*fb(x/1400,z/1400,seed+90,2);parts.forEach((P,i)=>{const s=sd(P,x,z,i+seed);let h;if(P.top!=null)h=P.top-max(0,-s)/(P.s||26);else if(s>0){const t=ss(0,P.w||900,s),r=(P.L?rr:rd)(x/(P.rl||1500),z/(P.rl||1500),seed+i*7+3,5);h=1.2+min(P.cl||0,s*.9)+(P.h||30)*t*(.35+.9*r*r)+s*.002+2.5*fb(x/160,z/160,seed+i,3)*min(1,s/80)}else h=s/(P.s||26);if(h>H)H=h});return H}}
// 按网格算好，取用时插值
export class Land{constructor(o,R){this.o=o;const W=this.W=R*1.75+2200,N=this.N=o.N||300,f=field(o.p,o.base||34,o.seed||1),G=this.G=new Float32Array((N+1)*(N+1));this.st=2*W/N;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)G[j*(N+1)+i]=f(-W+i*this.st,-W+j*this.st);this.any=G.some(h=>h>0)}
 h(x,z){const{W,N,G,st}=this,a=min(N-1e-3,max(0,(x+W)/st)),b=min(N-1e-3,max(0,(z+W)/st)),i=a|0,j=b|0,u=a-i,v=b-j,k=j*(N+1)+i;return(G[k]*(1-u)+G[k+1]*u)*(1-v)+(G[k+N+1]*(1-u)+G[k+N+2]*u)*v}
 dep(x,z){return-this.h(x,z)}}
