// 飞机、直升机的真实损伤。没有血条：每颗子弹顺着弹道穿过机身，碰到谁伤谁——飞行员、枪手、发动机、油箱、操纵线、机翼、机尾、旋翼各算各的。
// 怎么掉下来看哪儿坏了：断翼的打着滚栽，断尾的翻跟头，飞行员没了的慢慢低头，发动机停了的滑下来迫降，油箱着火的烧到炸。
import {AB} from './air_box.js';import {DT,World} from './sim.js';
const {PI,sin,cos,min,max,hypot:hyp,abs,exp,sqrt,atan2,round}=Math;const clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},PY=World.prototype.y;
// 机身位姿，和画面用的同一套
export const mat=(x,y,z,h,p=0,r=0)=>{const cy=cos(h),sy=sin(h),cx=cos(-p),sx=sin(-p),cz=cos(r),sz=sin(r);return[cy*cz+sy*sx*sz,-cy*sz+sy*sx*cz,sy*cx,x,cx*sz,cx*cz,-sx,y,-sy*cz+cy*sx*sz,sy*sz+cy*sx*cz,cy*cx,z]};
export const pmat=p=>mat(p.x,p.y,p.z,p.h,p.p,-p.b),mpt=(m,q)=>[m[0]*q[0]+m[1]*q[1]+m[2]*q[2]+m[3],m[4]*q[0]+m[5]*q[1]+m[6]*q[2]+m[7],m[8]*q[0]+m[9]*q[1]+m[10]*q[2]+m[11]],mdir=(m,d)=>[m[0]*d[0]+m[4]*d[1]+m[8]*d[2],m[1]*d[0]+m[5]*d[1]+m[9]*d[2],m[2]*d[0]+m[6]*d[1]+m[10]*d[2]];
// 坐在飞机里的人用哪个兵种的模型
export const pltKd=(k,D={})=>{const p=k.slice(0,2);return p[0]==='w'||p==='xf'||p==='xi'?'ww_plt':p==='xc'?'xu_plt':p[0]==='x'?p+'_plt':D.jet&&p!=='vc'&&p!=='vn'?p+'_jet':p+'_plt'};
// 一种飞机里谁坐哪儿、要害在哪。r: P 主驾 C 能接手的 G 枪手 O 别的；v 画面上看得见的第几个座位；g 往后打的枪手
const memo={};
export const LAYA=(k,D)=>{if(memo[k])return memo[k];const q=AB[k],H=!!D.hel,S=[],h=q.h,L=q.z[1]-q.z[0];
 q.s.forEach((s,i)=>H?S.push({r:s[4],x:s[0],y:s[1]+(s[5]==='gsit'?.98:1.25),z:s[2],v:i}):S.push({r:cos(s[3])>.5&&!(s[4]&&q.s.length>1)?'F':'G',x:s[0],y:s[1]-.38,z:s[2],v:i,g:cos(s[3])<.5?1:0}));
 if(!H){const F=S.filter(s=>s.r==='F');if(F.length){F[0].r='P';for(const s of F.slice(1))s.r='O'}else S.push({r:'P',x:.38,y:h[2]-.45,z:q.z[1]-L*.20,v:-1});const co=(D.big||D.hv)&&S.length<D.seat;if(co)S.push({r:'C',x:-.38,y:h[2]-.45,z:S.find(s=>s.r==='P').z,v:-1});for(let n=S.length,i=0;n<(D.seat||1);n++,i++)S.push({r:'G',x:0,y:(h[1]+h[2])/2,z:q.z[1]-L*(.10+.62*((i*.618+.35)%1)),v:-1,g:1})}
 const e=q.e.length?q.e:[[0,0,(q.z[0]+q.z[1])/2]],P=S.find(s=>s.r==='P'),wz=q.w?(q.w[1]+q.w[2])/2:-.6;
 // 油箱：单发机在座舱前后，大飞机在翼根，直升机在后舱底下
 const T=H?[[0,h[1]+.25,-1.0,.62]]:D.bm&&!D.dive&&q.w?[[q.c[0]*.55,(q.w[3]+q.w[4])/2,wz,.75],[-q.c[0]*.55,(q.w[3]+q.w[4])/2,wz,.75]]:[[0,(h[1]+h[2])/2-.1,P.z-1.15,.52]];
 return memo[k]={S,e,T,q,H,er:D.jet?.62:D.big||D.hv?.72:.55,cp:S.findIndex(s=>s.r==='P'),co:S.findIndex(s=>s.r==='C')}};
// 一条命（D.hp）摊到各处：折掉一只翅膀、一个尾巴、一台发动机各要多少
const SH={w:1.45,t:1.45,f:2.4,e:.17,u:.24,rt:.42,tr:.26};
const KK=D=>D.hel?.62:D.hv?.23:D.hp>60?.38:D.w2?(D.bm?.93:1)*1.8:D.cw?(D.bm?.38:.46):2.6;
const WHY={wing:'机翼被打断',tail:'机尾被打掉',fuse:'机身解体',pilot:'飞行员中弹身亡',fire:'起火坠落',boom:'凌空爆炸',glide:'发动机停车，往下滑降',rot:'旋翼被打坏',trot:'尾桨被打掉，打着转往下掉',auto:'发动机停车，自旋迫降'};
export const AIRDM={
 dmInit(p,u){const Y=LAYA(u.k.ac,u.A);p.dm={wl:0,wr:0,tl:0,fu:0,en:Y.e.map(()=>0),fl:0,rt:0,tr:0,cr:Y.S.map(()=>1),fly:Y.cp,rdy:0,hol:p.dm?.hol&&p.hp>0?p.dm.hol:[],mk:0,fir:0,die:0};p.kt=1;p.kv=1;p.smk=0},
 // 回去修一趟：窟窿补上一多半，伤员换下来
 dmFix(p,u){const M=p.dm;if(!M)return;for(const k of['wl','wr','tl','fu','rt','tr','fl'])M[k]*=.35;M.en=M.en.map(e=>e*.3);M.cr=M.cr.map(()=>1);M.fly=LAYA(u.k.ac,u.A).cp;M.fir=0;M.hol=M.hol.slice(-4);this.dmSum(u,p)},
 // 折成一个数：给界面、返航判断用
 dmSum(u,p){const M=p.dm,Y=LAYA(u.k.ac,u.A),n=M.en.length,ea=M.en.reduce((a,e)=>a+min(1,e),0)/n,c=1-M.cr.filter(s=>s>0).length/M.cr.length,D=u.A;p.hp=D.hp*clamp(1-(.62*max(M.wl,M.wr)+.40*M.tl+.42*M.fu+.55*ea+.30*min(1,M.fl)+.62*M.rt+.55*M.tr+.35*c),.06,1);const pw=M.cr[M.fly]===.5;p.kt=clamp(1-.35*max(M.wl,M.wr)-.45*M.tl-(pw?.25:0),.35,1);p.kv=clamp(1-(n>1?.55:.4)*ea,.45,1);p.smk=M.en.some(e=>e>.45)||M.fir?1:0;p.bad=max(M.wl,M.wr)>.6||M.tl>.6||M.fu>.7||M.en.some(e=>e>=1)||M.fl>.6||pw||M.fir||M.rt>.55||M.tr>.6||p.hp<D.hp*.38?1:0;return p.hp},
 // 挨了一下。d 这一下有多重；by 谁打的；o.from 从哪儿打来 o.ca 口径(毫米) o.n 几块破片 o.fl 高射炮弹在身边炸
 airHurt(i,d,by,o={}){const u=this.units[this.un[i]],p=u.pl.find(q=>q.i===i);if(!p||p.hp<=0||!p.on)return;const D=u.A;if(!p.dm)this.dmInit(p,u);const m=pmat(p),F=o.from||(by&&by.x!==undefined?[by.x,PY.call(this.w,by.x,by.z)+1.6,by.z]:[p.x,p.y-50,p.z]),n=o.n||(d<9?3+(this.r()*3|0):3),ca=o.ca||(d<9?8:20);p.dm.by=by&&by.kills!==undefined?by:p.dm.by;p.lh=this.t;
  for(let j=0;j<n&&p.hp>0;j++){let v;if(o.fl){const a=this.r()*2*PI,y=this.r()*2-1,q=sqrt(1-y*y);v=[cos(a)*q,y,sin(a)*q]}else{v=[p.x-F[0]+(this.r()-.5)*2,p.y-F[1]+(this.r()-.5)*2,p.z-F[2]+(this.r()-.5)*2];const l=hyp(...v)||1;v=v.map(x=>x/l)}this.airShot(u,p,D,mdir(m,v),d/n,ca,by)}
  if(p.hp>0)this.dmSum(u,p)},
 // 一发子弹、一块破片
 airShot(u,p,D,v,d,ca,by){const Y=LAYA(u.k.ac,D),q=Y.q,M=p.dm,h=q.h,H=Y.H,[ax,ay,az]=v.map(abs),r=()=>this.r(),z1=q.z[1],zc=max(q.c[1],q.z[0]),lf=z1-zc,hy=h[2]-h[1],lt=zc-q.z[0],W=q.w,sp=W?W[0]-h[0]:0,cw=W?W[2]-W[1]:0,big=ca>=18;
  const A=[1.15*(ax*lf*hy+ay*lf*2*h[0]+az*2*h[0]*hy),W?ay*sp*cw*.8+ax*cw*.25+az*sp*.22:0,W?ay*sp*cw*.8+ax*cw*.25+az*sp*.22:0,H?ax*lt*.55+ay*lt*.5+az*.7:ax*lt*1.3+ay*lt*(W[0]*.42)+az*1.0,H?.55+ay*D.rr*D.rr*.05:0];let s=r()*A.reduce((a,b)=>a+b),k=0;while(k<4&&(s-=A[k])>0)k++;
  const U=(a,b)=>a+(b-a)*r(),P=k===0?[U(-h[0],h[0]),U(h[1],h[2]),U(zc,z1)]:k===1||k===2?[(k===1?1:-1)*(h[0]+sp*(1-sqrt(r()))),(W[3]+W[4])/2,U(W[1],W[2])]:k===3?[H?0:U(-1,1)*W[0]*.2*ay,U(h[1]*.3+h[2]*.7,h[2]+(H?.4:.7)),U(q.z[0],zc)]:[0,h[2]+.6,0];
  /* 弹孔给画面用 */M.hol.push({E:P,D:v,c:ca});if(M.hol.length>18)M.hol.shift();M.hn=(M.hn||0)+1;const hp=D.hp*KK(D),arm=big?1:1-(D.plt||0),st=big?1:.62,wk=D.cw||H||D.hv||D.hp>60?1:2.6,/* 破片小，点着火的机会也小；大飞机油箱多、有灭火瓶 */sz=min(1.4,.6+d/7)*(D.big||D.hv?.7:1)*(D.cw?1:D.w2?.6:.36);
  // 弹道离这一点有多近
  const nr=(x,y,z,ys=1)=>{const a=[P[0]-x,(P[1]-y)*ys,P[2]-z],V=[v[0],v[1]*ys,v[2]],l=hyp(...V)||1,t=(a[0]*V[0]+a[1]*V[1]+a[2]*V[2])/(l*l);return hyp(a[0]-V[0]*t,a[1]-V[1]*t,a[2]-V[2]*t)};
  if(k===1||k===2){const g=k===1?'wl':'wr',rt=1.25-.6*(abs(P[0])/W[0]);M[g]+=d/(hp*SH.w)*rt*st*wk;/* 翼里的油箱、挂着的发动机 */}else if(k===3){if(H){M.tr+=d/(hp*SH.tr)*(P[2]<q.z[0]+1.6?1:.35)*st}else M.tl+=d/(hp*SH.t)*st*wk}else if(k===4){M.rt+=d/(hp*SH.rt)*st}else M.fu+=d/(hp*SH.f)*st;
  let e=1;if(k!==3&&k!==4){Y.S.forEach((c,j)=>{if(M.cr[j]<=0||e<=0)return;if(nr(c.x,c.y,c.z,.62)<(D.w2?.22:D.cw?.34:.17)&&r()<(big?.88:.66)*arm*e){const dead=r()<(big?.72:.42)||M.cr[j]<1&&r()<.6;this.airMan(u,p,j,dead?0:.5,by);e-=big?.35:.8}});if(p.hp<=0)return;
   Y.e.forEach((c,j)=>{if(e<=0||M.en[j]>=1)return;if(nr(...c)<Y.er&&r()<.85){M.en[j]+=d/(hp*SH.e*(2/(1+Y.e.length)))*arm*(D.jet?1.1:1);if(M.en[j]>=1)M.en[j]=1;if(r()<(big?.17:.10)*(D.jet?1.2:1)*sz)this.airFire(u,p,'eng',j);e-=.7}});
   Y.T.forEach((c,j)=>{if(e<=0||nr(c[0],c[1],c[2])>c[3])return;M.fl=min(1.3,M.fl+d/(hp*SH.u)*(D.w2?.7:1)*arm);if(r()<(big?.36:.17)*(D.w2?.85:1.15)*(D.hel?.6:1)*arm*sz)this.airFire(u,p,'fuel',j)});
   if(k===0&&u.car&&r()<.5)this.cargoHit?.(u,P,v,ca,by)}
  if(p.hp<=0)return;
  // 哪儿先撑不住
  if(M.wl>=1||M.wr>=1){M.mk|=M.wl>=1?1:2;return this.airKill(u,p,'wing',by)}if(M.tl>=1){M.mk|=4;return this.airKill(u,p,'tail',by)}if(M.fu>=1){M.mk|=H?4:[1,2,4][r()*3|0];return this.airKill(u,p,H?'trot':'fuse',by)}if(M.tr>=1){if(r()<.35)M.mk|=4;else M.mk|=16;return this.airKill(u,p,'trot',by)}if(M.rt>=1){M.mk|=8;return this.airKill(u,p,'rot',by)}
  if(M.en.every(x=>x>=1))return this.airKill(u,p,M.fir?'fire':H?'auto':'glide',by)},
 // 机上有人中弹
 airMan(u,p,j,s,by){const M=p.dm,Y=LAYA(u.k.ac,u.A);if(M.cr[j]<=0)return;M.cr[j]=s;(M.ct??=[])[j]=this.t;if(s<=0)this.lostCrew=(this.lostCrew||0)+1;if(j!==M.fly||s>0)return;/* 驾驶员没了：副驾驶、别的会开的人接过去 */const co=Y.S.findIndex((c,q)=>M.cr[q]>0&&c.r==='C');if(co>=0){M.fly=co;M.rdy=this.t+2.2+this.r()*1.5;this.say({k:'msg',side:u.side,s:`${u.name} 一架的机长阵亡，副驾驶接过了操纵杆`,u:u.id,good:1-u.side})}else this.airKill(u,p,'pilot',by)},
 airFire(u,p,w,j){const M=p.dm;if(M.fir)return;M.fir=this.t;M.fw=w;M.fj=j;M.fx=this.t+4+this.r()*8;/* 发动机的火，关油门、拉灭火瓶、俯冲，有时能扑灭 */M.fq=this.r()<(w==='eng'?(u.A.w2?.42:.18):.10)?this.t+2.5+this.r()*2.5:0},
 // 每步：火势、漏油、换人
 dmStep(u,p,D){const M=p.dm;if(!M)return;if(M.fir){if(M.fq&&this.t>M.fq){M.fir=0;M.fq=0;if(M.fw==='eng')M.en[M.fj]=1;this.dmSum(u,p);if(M.en.every(x=>x>=1))this.airKill(u,p,D.hel?'auto':'glide',M.by)}else if(this.t>M.fx){const b=this.r();if(b<.30)this.airKill(u,p,'boom',M.by);else if(b<.5&&!D.hel){M.mk|=this.r()<.5?1:2;this.airKill(u,p,'wing',M.by)}else this.airKill(u,p,'fire',M.by)}}
  if(M.fl>.5&&(this.tick+p.i)%50===0){M.fl+=.012;if(M.fl>1.25&&M.en.some(e=>e<1)&&this.r()<.05){M.en=M.en.map(()=>1);this.airKill(u,p,D.hel?'auto':'glide',M.by)}}},
 airKill(u,p,why,by){if(p.hp<=0)return;const M=p.dm,D=u.A,K=by&&by.kills!==undefined?by:M.by;p.hp=0;M.die=why;M.t=this.t;M.y0=p.y;p.fall=0;p.smk=2;p.fire=0;p.siren=0;p.burn=!!M.fir||why==='fire'||why==='boom'||(why==='wing'||why==='fuse')&&this.r()<.45;u.n--;this.alive[p.i]=0;if(K){K.kills++;this.kills[1-u.side]++}const c=cos(p.p),R=()=>this.r(),sg=R()<.5?-1:1;p.V=[sin(p.h)*c*p.v,sin(p.p)*p.v,cos(p.h)*c*p.v];if(p.vx!==undefined&&D.hel)p.V=[p.vx,p.vy||0,p.vz];
  /* 角速度 [偏航, 俯仰, 滚转] */p.W=why==='wing'?[0,-.25-.3*R(),(M.mk&1?1:-1)*(2.6+2.2*R())]:why==='tail'?[sg*.3,-1.5-1.4*R(),sg*.6*R()]:why==='fuse'||why==='boom'?[sg*(.6+R()),-1-1.5*R(),sg*(1+2*R())]:why==='rot'?[sg*.5,-.3-.5*R(),sg*(.5+.6*R())]:why==='trot'?[-(3.2+2*R()),0,0]:[0,0,0];p.dr_=sg;p.spin=sg*(.5+R()*.6);
  if(why==='boom')for(const b of D.hel?[4]:[1,2,4])if(!(M.mk&b)&&R()<.75)M.mk|=b;
  this.say({k:'pdown',u:u.id,p:p.i,x:p.x,y:p.y,z:p.z,why,mk:M.mk});if(M.mk)this.say({k:'pcs',u:u.id,ac:u.k.ac,mk:M.mk,x:p.x,y:p.y,z:p.z,h:p.h,p:p.p,b:p.b,V:p.V.slice(),W:p.W.slice(),bn:p.burn?1:0,i:p.i});this.say({k:'msg',side:u.side,s:`一架${D.n}被击落：${WHY[why]}`,good:1-u.side,big:0,u:u.id});
  /* 跳伞、弹射：什么时候出来各人不同 */const Y=LAYA(u.k.ac,D),pc=D.pc??(D.jet?2:D.hel?0:D.w2?1:0),al=p.y-PY.call(this.w,p.x,p.z);M.bl=[];if(pc&&why!=='glide')Y.S.forEach((s,j)=>{if(M.cr[j]<=0)return;const ok=pc>1?(al>25?.82:.2)*(why==='boom'?.35:1):al<55?0:min(.72,.30+al/900)*(why==='wing'||why==='fuse'?.6:why==='boom'?.2:1);if(R()<ok)M.bl.push([this.t+(pc>1?.35+R()*.7+(s.r==='P'?.4:0):.7+R()*2.2+j*.35),j])})
 },
 // 往下掉。返回后由画面照姿态画
 airFall(u,p,D){const M=p.dm,w=M.die,W=this.w,g=PY.call(W,p.x,p.z),H=D.hel;p.fall+=DT;const f=p.fall;
  if(M.bl?.length)for(let q=M.bl.length-1;q>=0;q--)if(this.t>=M.bl[q][0]){const j=M.bl[q][1];M.bl.splice(q,1);if(p.y-g>(D.jet?14:40))this.jump(u,p,j)}
  if(M.fir&&this.t>M.fx&&w!=='boom'&&!M.bm&&p.y>g+12){M.bm=1;if(this.r()<.4){const b=[1,2,4].filter(b=>!(M.mk&b)&&!(H&&b<4));const x=b[this.r()*b.length|0];if(x){M.mk|=x;this.say({k:'pcs',u:u.id,ac:u.k.ac,mk:x,x:p.x,y:p.y,z:p.z,h:p.h,p:p.p,b:p.b,V:p.V.slice(),W:p.W.slice(),bn:1,i:p.i})}this.say({k:'aboom',x:p.x,y:p.y,z:p.z,r:1})}}
  if(w==='glide'){/* 没了动力：稳住机头，滑到哪儿算哪儿 */const v=D.v*(D.jet?.66:.62),fl=p.y-g<14;if(!p.sl){p.p+=clamp((fl?.03:-.17)-p.p,-.35*DT,.35*DT);p.b+=clamp(clamp(sin(this.t*.4+p.i)*.12,-.2,.2)-p.b,-.8*DT,.8*DT);p.v+=clamp(v-p.v,-5*DT,4*DT);const sk=fl?-2.6:-v*.12-1.5;p.x+=sin(p.h)*p.v*DT;p.z+=cos(p.h)*p.v*DT;p.y+=sk*DT;p.h=wrap(p.h+p.b*.10*DT);if(p.y<=g+.75){p.y=g+.75;p.sl=.01;this.say({k:'belly',x:p.x,y:g,z:p.z,h:p.h})}}
   else{/* 肚皮贴地滑 */p.v-=(9+3*(1-min(1,p.v/30)))*DT;p.sl+=DT;p.p+=clamp(-.02-p.p,-.6*DT,.6*DT);p.b*=1-3*DT;p.h=wrap(p.h+p.spin*.12*DT);const nx=p.x+sin(p.h)*p.v*DT,nz=p.z+cos(p.h)*p.v*DT;if(this.solid(nx,nz)||W.at(nx,nz)===1&&p.v>9){M.die='crash';this.airHit(u,p,D,g);return}p.x=nx;p.z=nz;p.y=PY.call(W,nx,nz)+.72;if(this.tick%3===0)this.say({k:'belly',x:p.x,y:p.y-.7,z:p.z,h:p.h,v:p.v});if(p.v<=.6){p.v=0;this.airHit(u,p,D,g,1);return}}this.x[p.i]=p.x;this.z[p.i]=p.z;return}
  if(w==='auto'){/* 自旋下降：旋翼靠气流转着，接地前一拉 */const fl=p.y-g<9,vy=fl?-3.2:-8.5;p.V[1]+=clamp(vy-p.V[1],-7*DT,12*DT);const k=exp(-DT*(fl?.9:.22));p.V[0]*=k;p.V[2]*=k;p.p+=clamp((fl?.16:-.05)-p.p,-.5*DT,.5*DT);p.b*=1-1.5*DT}
  else if(w==='trot'){/* 没了尾桨：机身反着旋翼打转，越转越快 */p.W[0]=clamp(p.W[0]*(1+DT*.35),-7,7);p.h=wrap(p.h+p.W[0]*min(1,f*1.2)*DT);p.V[1]+=clamp(-9.5-p.V[1],-4.2*DT,4*DT);const k=exp(-DT*.5);p.V[0]*=k;p.V[2]*=k;p.p+=clamp(-.18+.14*sin(f*5)-p.p,-.6*DT,.6*DT);p.b+=clamp(.22*sin(f*3.7+1)-p.b,-.6*DT,.6*DT)}
  else if(w==='pilot'||w==='fire'){if(H){p.V[1]-=5.5*DT;p.p+=clamp(-.75-p.p,-.45*DT,.45*DT);p.b+=clamp(p.dr_*.8-p.b,-.5*DT,.5*DT);p.h=wrap(p.h+p.b*.8*DT);const s=hyp(p.V[0],p.V[2])+6*DT;p.V[0]=sin(p.h)*s;p.V[2]=cos(p.h)*s}else{p.p+=clamp((w==='fire'?-1.0:-.80)-p.p,-(.10+.10*f)*DT,.2*DT);p.b+=clamp(p.dr_*1.25-p.b,-(.12+.07*f)*DT,(.12+.07*f)*DT);p.h=wrap(p.h+clamp(p.b,-1,1)*D.turn*.8*DT);p.v=min(D.v*1.35,p.v+(5-9*sin(p.p))*.6*DT);const c=cos(p.p);p.V=[sin(p.h)*c*p.v,sin(p.p)*p.v,cos(p.h)*c*p.v]}}
  else{/* 断翼、断尾、解体、没了旋翼：重力、空气阻力，翻着往下砸 */const vt=H?48:D.big||D.hv?95:80,s=hyp(...p.V),k=9.8/(vt*vt)*s;for(let i=0;i<3;i++)p.V[i]-=p.V[i]*k*DT;p.V[1]-=9.8*DT;const q=min(1,f*1.6),lim=D.hv?.35:D.big?.5:1;p.h=wrap(p.h+p.W[0]*q*lim*DT);p.b+=p.W[2]*q*lim*DT;p.p+=p.W[1]*q*lim*DT*(w==='wing'?p.p>-1.25?1:0:1);p.p=wrap(p.p)}
  p.x+=p.V[0]*DT;p.y+=p.V[1]*DT;p.z+=p.V[2]*DT;this.x[p.i]=p.x;this.z[p.i]=p.z;const G=PY.call(W,p.x,p.z);if(p.y<=G+(H?.05:.6)||this.solid(p.x,p.z)&&p.y<G+5){p.y=G+(H?.05:.6);this.airHit(u,p,D,G,w==='auto'&&!this.solid(p.x,p.z)&&W.at(p.x,p.z)!==1)}},
 // 砸到地上；ok：迫降成功，机身还是整的
 airHit(u,p,D,g,ok){const M=p.dm,Y=LAYA(u.k.ac,D),out=max(abs(p.x),abs(p.z))>590,L=Y.q.z[1]-Y.q.z[0],H=D.hel;p.on=0;p.px=p.x;p.py=p.y;p.pz=p.z;const wt=this.w.at(p.x,p.z)===4;
  if(!ok){/* 砸烂：没掉的翅膀、尾巴也摔断 */const v=hyp(...(p.V||[0,20,0]));for(const b of H?[4]:[1,2,4])if(!(M.mk&b)&&this.r()<(H?.45:.6))M.mk|=b;const kg=D.bm&&p.bm>0?22:v>30?6:3;this.boom(p.x,g+.3,p.z,{R:kg>9?9:5,kp:.4,kg,u:{side:1-u.side,kills:0,kind:u.kind,x:p.x,z:p.z,k:{}},sh:'he',vx:0,vz:0,vy:-1},1)}
  const w={x:p.x,z:p.z,a:p.h,w:H?2.4:2.6,l:min(16,L*.72),h:H?2.4:1.5,vk:u.k.ac,kind:u.kind,air:1,hel:H?1:0,ok:ok?1:0,mk:M.mk,hol:M.hol,fire:ok?M.fir?this.t+60:0:p.burn||this.r()<.4?this.t+50+this.r()*60:0,rl:ok?(this.r()-.5)*.08:(this.r()-.5)*.7,id:u.id,t:this.t,i:p.i,cr:M.cr.slice()};
  if(!out&&!this.solid(p.x,p.z)&&!wt){this.wrk.push(w);this.nv.wk=this.wrk;this.nv.touch(w.x,w.z,min(16,D.len));this.w.nvd=1;this.cv.wreck(w)}
  /* 还活着的爬出来 */if(!out&&!wt){const sv=ok?.93:H?.28:.04;let n=0;Y.S.forEach((s,j)=>{if(M.cr[j]>0&&!M.gone?.[j]&&this.r()<sv){w.cr[j]=0;this.climb(u,p,n++,M.cr[j]<1||!ok)}})}
  this.cargoCrash?.(u,p,ok);if(u.car)u.car=null;this.say({k:'crash',w,u:u.id,out,ok:ok?1:0})},
 climb(u,p,n,hurt){this.bo??=[];const s=n%2?1:-1,c=cos(p.h),S=sin(p.h),x=p.x+c*s*1.6+S*(1.5-n*.8),z=p.z-S*s*1.6+c*(1.5-n*.8);this.runBack(u,x,z,1.2+n*.9+this.r(),hurt,1.0)},
 // 落了地的人往自己后方跑
 runBack(u,x,z,dl,hurt,h){const f=u.side===0?this.back0():-this.back0(),tx=clamp(x+(this.r()-.5)*70,-560,560),tz=clamp(z+f*(90+this.r()*90),-575,575);let P=null;try{P=this.nv.path(x,z,tx,tz,0)}catch{}(this.bo??=[]).push({x,z,px:x,pz:z,a:f>0?0:PI,pa:f>0?0:PI,v:0,s:-1,t:this.t+dl,y:.3,h,P:P||[[tx,tz]],pi:0,side:u.side,kd:u.kind,kp:pltKd(u.kind,u.A),w:hurt?1:0,rn:this.r(),un:u.id,b:0})},
 // ---------- 降落伞 ----------
 jump(u,p,j){const M=p.dm,Y=LAYA(u.k.ac,u.A),s=Y.S[j],m=pmat(p),q=mpt(m,[s.x,s.y,s.z]),ej=u.A.jet?1:0;(M.gone??=[])[j]=1;const v=p.V||[0,0,0],up=mpt(m,[s.x,s.y+1,s.z]).map((a,i)=>a-q[i]);if(ej&&up[1]<-.3)up[1]*=.2;const o={x:q[0],y:q[1],z:q[2],vx:v[0]*.8+(ej?up[0]*17:(this.r()-.5)*5),vy:v[1]*.8+(ej?up[1]*17+3:1.5),vz:v[2]*.8+(ej?up[2]*17:(this.r()-.5)*5),t:this.t,op:0,ot:this.t+(ej?1.1:1.2+this.r()*1.1),side:u.side,kd:pltKd(u.kind,u.A),rn:this.r(),h:p.h,un:u.id,ej,hurt:M.cr[j]<1};o.px=o.x;o.py=o.y;o.pz=o.z;(this.par??=[]).push(o);this.say({k:'eject',x:o.x,y:o.y,z:o.z,ej,ac:u.k.ac,p:p.i,j})},
 parStep(){const P=this.par;if(!P?.length)return;for(let i=P.length-1;i>=0;i--){const o=P[i];o.px=o.x;o.py=o.y;o.pz=o.z;if(!o.op&&this.t>o.ot)o.op=this.t;const f=o.op?min(1,(this.t-o.op)/1.1):0,vt=o.op?52-46.4*f:52,s=hyp(o.vx,o.vy,o.vz)||1,k=9.8/(vt*vt)*s;o.vx-=o.vx*k*DT;o.vy-=(o.vy*k+9.8)*DT;o.vz-=o.vz*k*DT;if(f>=1){o.vy=max(o.vy,-6.5);o.vx+=(1.4-o.vx)*.4*DT;o.vz+=(.6-o.vz)*.4*DT}o.x+=o.vx*DT;o.y+=o.vy*DT;o.z+=o.vz*DT;const g=PY.call(this.w,o.x,o.z);if(o.y<=g){P.splice(i,1);const u=this.units[o.un],in_=max(abs(o.x),abs(o.z))<575;this.say({k:'pland',x:o.x,y:g,z:o.z,op:o.op?1:0});if(in_&&o.op&&this.w.at(o.x,o.z)!==4&&!this.solid(o.x,o.z))this.runBack(u,o.x,o.z,1.6,o.hurt,.2)}}}
};
