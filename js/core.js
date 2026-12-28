// 厚实的城墙和城门台子：外头一层砖石，里头是夯土、碎石。规则（ruin.js）记每一段还剩多高，画面（wreck.js）照着往下塌，挡人挡炮的盒子（land.js）也从这儿来。
const {min,max,abs,round,floor,hypot,sin,cos}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x;
const jp=h=>/jp|machi/.test(h.st);
// 门洞多宽、洞顶多高
export const gapW=h=>jp(h)?9.8:6.4,gapH=h=>jp(h)?4.1:5.6;
// 哪些东西有墙芯：两米以上的城墙、砖石台子的城门
export const cored=h=>h.k==='cwall'?(h.d||4)>2:h.k==='gate'&&!jp(h);
// 沿墙切成两米来宽的一段段；sp 是门洞上头那几段
export function cols(h){if(h.co_)return h.co_;const L=[],cut=(a,b,sp)=>{const n=max(1,round((b-a)/2.2));for(let i=0;i<n;i++)L.push({a:a+(b-a)*i/n,b:a+(b-a)*(i+1)/n,sp})},w=h.w/2;if(h.k==='gate'){const g=gapW(h)/2;cut(-w,-g,0);cut(-g,g,1);cut(g,w,0)}else cut(-w,w,0);return h.co_=L}
export const colAt=(L,x)=>{for(let i=0;i<L.length;i++)if(x<L[i].b)return i;return L.length-1};
// 墙外凸出来的墩台：每隔几段一座
export const bast=h=>h.k==='cwall'&&h.i%4===2&&!/^(plaster|poly|inca)$/.test(h.wk)?{x0:-2.7,x1:2.7,z0:h.d/2-.3,z1:h.d/2+3.1,h:h.h+1.4}:null;
// 画面用的几块芯子（局部坐标，y 从地面起）。往里收六十厘米，留给外皮
export function blocks(h){const e=.62,w=h.w/2,d=h.d/2,B=[];if(h.k==='gate'){const g=gapW(h)/2;B.push({x0:-w+e,x1:-g-.3,z0:-d+e,z1:d-e,y0:0,y1:h.h-.3},{x0:g+.3,x1:w-e,z0:-d+e,z1:d-e,y0:0,y1:h.h-.3},{x0:-g-.3,x1:g+.3,z0:-d+e,z1:d-e,y0:gapH(h)+.5,y1:h.h-.3,sp:1})}else{B.push({x0:-w,x1:w,z0:-d+min(e,d*.45),z1:d-min(e,d*.45),y0:0,y1:h.h-.3});const b=bast(h);if(b)B.push({x0:b.x0+e,x1:b.x1-e,z0:d-e-.1,z1:b.z1-e,y0:0,y1:b.h-.3,fr:1})}return B}
// 挡人挡炮的盒子。K 每段前后两半各剩几成（没打过就不给）；塌到一米半以下的不再挡
export const LOW=1.5;
export function boxes(W,h,K){const q=W.box_([h]),c=q.c,s=q.s,mk=(x0,x1,z0,z1,hh,o)=>{const X=(x0+x1)/2,Z=(z0+z1)/2,w=(x1-x0)/2,d=(z1-z0)/2;return{...q,x:h.x+c*X+s*Z,z:h.z-s*X+c*Z,w,d,h:hh,r:hypot(w,d),bar:true,...o}},w=h.w/2,B=[];
 if(h.k==='gate'){const g=gapW(h)/2,d=jp(h)?h.d*.3:h.d/2,H=h.h;if(!K){B.push(mk(-w,-g,-d,d,H),mk(g,w,-d,d,H),mk(-g,g,-d,d,H+(jp(h)?2:3),{lo:gapH(h),bar:false}));return B}}else if(!K){B.push({...q,bar:true})}
 if(K){const L=cols(h),D=h.d/2;let a=-1,hh=0,sp=0;const end=i=>{if(a>=0)B.push(mk(L[a].a,L[i-1].b,-D,D,hh,sp?{lo:gapH(h),bar:false}:null));a=-1};L.forEach((e,i)=>{const t=max(K[i*2],K[i*2+1])*h.h,up=e.sp?t>gapH(h)+.4:t>LOW;if(!up||a>=0&&(abs(t-hh)>1.4||sp!==e.sp))end(i);if(!up)return;if(a<0){a=i;hh=t;sp=e.sp}else hh=max(hh,t)});end(L.length)}
 const b=bast(h);if(b){let t=1;if(K){const L=cols(h);t=0;for(let i=0;i<L.length;i++)if(L[i].b>b.x0&&L[i].a<b.x1)t=max(t,K[i*2])}if(t*b.h>LOW)B.push(mk(b.x0,b.x1,b.z0,b.z1,t*b.h))}
 return B}
// 这一点的墙芯还剩几成。两段之间过渡一米来宽，前后两半之间也是
export function left(L,K,x,z,d){const i=colAt(L,x),e=L[i],m=(e.a+e.b)/2,j=x<m?max(0,i-1):min(L.length-1,i+1),sp=L[j].sp!==e.sp,u=sp?0:clamp((abs(x-m)/(e.b-e.a)-.18)/.64,0,.5),t=clamp(z/d*1.1+.5,0,1),f=k=>K[k*2+1]+(K[k*2]-K[k*2+1])*t;return f(i)*(1-u)+f(j)*u}
