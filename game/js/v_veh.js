// 坦克装甲车上的人和伤：敞顶车里坐着的车组、探出舱口的车长、下车接履带的、弃车逃命的；钢板上的弹孔、掀飞的炮塔、真从坏掉的地方冒出来的火和烟。
import {U} from './gfx.js';import {World} from './sim.js';import {M4} from './w1_mat.js';import {B,M,cache} from './w1_geo.js';import * as VE from './w1_veh.js';import {armKey} from './w1_gun.js';import {LAY} from './w1_dmg.js';import {BOX} from './w1_box.js';import {crewKd} from './w1_arms.js';
const {sin,cos,min,max,abs,hypot,PI,sqrt,exp,floor,random:R}=Math,PY=World.prototype.y,clamp=(x,a,b)=>x<a?a:x>b?b:x,fr=x=>x-floor(x),sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
// 看得见的座位：[动作, x, 脚底 y, z, 朝向, 在炮塔里?]；'mg' 跟着第几挺机枪转；0 看不见。次序同 w1_dmg.js 里的座位
export const SV={car:[['gsit',-.42,.30,.26,0],['gsit',.45,.30,.30,0],['mg',1],['gsit',-.62,.32,-1.1,-.5]],s251:[0,['mg',0],['mg',1],['gsit',-.60,.72,-1.25,1.45]],m8:[['mgS',-.34,-.80,-.18,-.1,1],['gsit',.32,-.42,-.12,.1,1],0,0],m10:[['mgS',-.42,-.46,-.55,-.1,1],['gsit',.44,-.10,-.05,.1,1],['ld',-.42,-.44,.12,.5,1],0,0],s222:[0,['mgS',.22,-.93,-.16,0,1],['gsit',-.24,-.58,-.10,0,1]],su76:[['bino',-.72,.42,-.95,0],['gsit',.55,.80,-.52,-.15],['ld',.60,.40,-1.45,-.3],0],
 m16:[['gsit',.50,.72,.49,0],['gsit',-.50,.72,.49,0],['gsit',0,-.03,-.12,0,1],['ld',.64,0,-.80,.25,1],['ld',-.64,0,-.80,-.25,1]],cruaa:[['mgS',.02,-.50,-.60,0,1],['gsit',-.36,-.20,-.14,0,1],['gsit',.36,-.24,-.18,.05,1],0],
 sdk7:[['gsit',.62,.88,.80,0],['gsit',-.62,.88,.80,0],['gsit',0,-.06,-.70,0,1],['ld',.94,.125,-.36,-.9,1],['ld',-.94,.125,-.36,.9,1],['gsit',0,.88,.80,0]],gaz:[0,0,['mgS',0,0,-.98,0,1],['ld',.80,0,-.34,-1.2,1]],
 t94a:[['gsit',-.42,.76,.71,0],['gsit',.42,.76,.71,0],['gsit',0,-.04,-.74,0,1],['ld',.58,0,-.40,-.9,1],['bino',-.74,0,-.62,0,1]],dov:[['gsit',-.44,.82,.57,0],['gsit',.44,.82,.57,0],['gsit',0,-.04,-.74,0,1],['ld',-.60,0,-.40,.9,1],['bino',.74,0,-.62,0,1]],
 laf:[['gsit',.46,.68,.52,0],['gsit',-.46,.68,.52,0],['gsit',0,-.01,-.70,0,1],['ld',.52,0,-.36,-1,1]],frd:[0,0,['gsit',0,-.04,-.74,0,1],['ld',.58,0,-.40,-.9,1],['bino',-.74,0,-.62,0,1]]};
// ---------- 几样小零件 ----------
const mk=f=>{const b=new B;f(b);return b.out()},DK='#050505';
const jag=(n,s)=>Array.from({length:n},(_,i)=>1+s*(fr(sin(i*127.1+3)*43758.5)-.5));
const PRT={
 hol:b=>{const n=14,J=jag(n,.34),ring=(r,z,k)=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI,q=r*(1+(J[i]-1)*k);return[cos(a)*q,sin(a)*q,z]});b.loft([ring(1.75,.0,1),ring(1.32,.26,.9),ring(1.0,.16,.5)],M.gun,'#8f8a80',{cr:1.2,open:0});b.poly(ring(1.03,.14,.5),M.dark,DK,[-1,-1])},
 gou:b=>{const n=12,J=jag(n,.5),ring=(r,z,k)=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI,q=r*(1+(J[i]-1)*k);return[cos(a)*q*.8,sin(a)*q*1.25,z]});b.loft([ring(1.3,.0,1),ring(1.0,.16,.8),ring(.45,.07,.4)],M.gun,'#a8a399',{cr:1.2});b.poly(ring(.46,.07,.4),M.gun,'#5a5650',[-1,-1])},
 sot:b=>{/* 一片麻点：破片、熔渣崩出来的小坑，越往外越稀 */for(let i=0;i<46;i++){const f=k=>fr(sin(i*k+1.7)*4375.8),a=f(91.7)*2*PI,d=.12+f(33.1)**1.7*.95,r=(.030+.055*f(57.3))*(1.15-d*.6),x=cos(a)*d,y=sin(a)*d*.86;b.poly([0,1,2,3,4,5].map(q=>{const t=q/6*2*PI,k=r*(.75+.5*f(7.7*q+3));return[x+cos(t)*k,y+sin(t)*k,.012]}),i%3?M.gun:M.dark,i%3?'#6a655c':'#1a1714',[-1,-1])}},
 hch:b=>{/* 开着的圆舱口：黑洞、门圈、竖着的盖子 */b.lathe([0,0,0],[0,1,0],[[.004,0],[.004,1]],20,M.dark,DK);b.in([0,.02,-1.02],[0,-1.75,0],b=>{b.lathe([0,0,-1.0],[0,1,0],[[0,0],[0,.98],[.07,.95],[.10,0]],18,M.paint,'#777',{})})},
 hcq:b=>{b.poly([[-1,.004,-1],[-1,.004,1],[1,.004,1],[1,.004,-1]],M.dark,DK,[-1,-1]);for(const s of[-1,1])b.in([s*1.02,.02,0],[0,0,-s*1.25],b=>b.box([s*.48,.03,0],[.94,.05,1.9],M.paint,'#777',{riv:0}))},
 rng:b=>{b.lathe([0,0,0],[0,1,0],[[.012,0],[.012,1]],26,M.dark,DK);b.lathe([0,0,0],[0,1,0],[[0,1.10],[.035,1.08],[.035,1.0],[0,.98]],26,M.iron,'#4a3a2c')}};
export const memo=cache(),part=k=>memo()[k]??=mk(PRT[k]);
export const scl=(m,s)=>{const o=m.slice();for(const j of[0,1,2,4,5,6,8,9,10])o[j]*=s;return o};
// 射线打在网格的哪个三角上：[距离, 法线]
export const cast=(g,o,d,far=5)=>{const P=g.p,I=g.i;let bt=far,bn=null;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,e1=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],e2=[P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]],h=[d[1]*e2[2]-d[2]*e2[1],d[2]*e2[0]-d[0]*e2[2],d[0]*e2[1]-d[1]*e2[0]],q=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2];if(abs(q)<1e-9)continue;const f=1/q,s=[o[0]-P[a],o[1]-P[a+1],o[2]-P[a+2]],u=f*(s[0]*h[0]+s[1]*h[1]+s[2]*h[2]);if(u<0||u>1)continue;const k=[s[1]*e1[2]-s[2]*e1[1],s[2]*e1[0]-s[0]*e1[2],s[0]*e1[1]-s[1]*e1[0]],v=f*(d[0]*k[0]+d[1]*k[1]+d[2]*k[2]);if(v<0||u+v>1)continue;const x=f*(e2[0]*k[0]+e2[1]*k[1]+e2[2]*k[2]);if(x>.01&&x<bt){bt=x;bn=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]]}}if(!bn)return null;const l=hypot(...bn)||1;let n=bn.map(x=>x/l);if(n[0]*d[0]+n[1]*d[1]+n[2]*d[2]>0)n=n.map(x=>-x);return[bt,n]};
const rot=(p,a)=>{const c=cos(a),s=sin(a);return[c*p[0]-s*p[2],p[1],s*p[0]+c*p[2]]};
export class VehLife{
 constructor(w){this.w=w}
 get V(){return this.w.V}
 // 取一段动作的某一刻
 clip(n,t,ph=0){const ac=this.V.act,C=this.V.tp.clips.wwi?.[n];if(!C)return false;let f;if(C.loop){f=fr(t/C.T+ph)*C.n;ac.f0=C.s+(f|0);ac.f1=C.s+((f|0)+1)%C.n}else{f=clamp(t/C.T,0,1)*(C.n-1);ac.f0=C.s+(f|0);ac.f1=C.s+min(C.n-1,(f|0)+1)}ac.mx=f-(f|0);ac.pr=ac.f0;ac.pw=0;return true}
 man(kd,X,Y,Z,h,rn,look=0,gun){const w=this.w,V=this.V,ac=V.act;if(!V.tp.types[kd])return;const sc=.955+.085*rn,ts=look+rn*.98,l=this.emit(kd,X,Y,Z,h,1.15,ts,sc,false,false,1.9);if(gun&&l>=0&&l<3)w.arm(gun,V).add([X,Y,Z,h],[ac.f0,ac.f1,ac.mx,ts],[ac.pr,ac.pw,sc,0])}
 // ---------- 车里的人 ----------
 crew(u,m,O,ang,now,G,emit,dist){this.emit=emit;if(dist>420*this.V.fd||!u.cr)return;const L=u.L,k=u.vk,S=SV[k],kd=crewKd(u.kind,k),a=u._v.a,nat=u.nat2,T=O.t,look=u.k.look||0,on=c=>c.s>0||c.t!==undefined&&now-c.t<.8,hid=u.fix?2:0;let fixn=0;
  for(const c of u.cr){if(!on(c))continue;const rn=fr(u.id*.377+c.i*.619),q=S?.[c.at],mv=u.rd[c.at]>u_t(this)&&u.hd[c.at]===c.i;/* 正在换位子：看不见 */if(mv&&!S)continue;
   if(hid&&fixn<hid&&c.s>0&&c.at!==L.C.w[0]&&(c.at!==L.cm||u.cr.filter(q=>q.s>0).length<4)){this.fixer(u,c,fixn++,m,a,now,rn,kd,look);continue}
   const dy=c.s>0?0:-sm((now-c.t)/.7)*.75;
   if(q){let x=q[1],y=q[2],z=q[3],h=q[4],mt=q[5]?T:m,ba=q[5]?a+(ang[L.C.w[c.at]]??ang[0]??0):a,n=q[0];if(n==='mg'){const g=VE.gunAt(k,q[1]),A=ang[q[1]]||0,o=u.wp[q[1]];x=g[0]-sin(A)*.66;y=g[1]-1.12;z=g[2]-cos(A)*.66;h=A;mt=m;ba=a;n=o&&now-(o.fm??-9)<.45?'mgSF':'mgS'}
    if(q[5])ba=a+(ang[0]||0);if(n==='ld'){/* 装填手：炮在装就递弹，没事就站着 */const p=u.wp[0],e=p?now-max(p.fl??-99,p.ml??-99):99;n=e<3.6?'gsh':'mgT';if(e<3.6){this.clip('gsh',e%2);const P=M4.pt(mt,[x,y+dy,z]);this.man(kd,P[0],P[1],P[2],ba+h,rn,look);continue}}
    if(!this.clip(n,now,rn*7))continue;const P=M4.pt(mt,[x,y+dy,z]);this.man(kd,P[0],P[1],P[2],ba+h,rn,look);continue}
   if(c.at===L.cm&&(L.S[c.at].tu===0||!L.U.length)){const TT=T||m,H=this.hatch(u,L);if(!H)continue;const want=u.but||c.s<=0?0:1;u._hc=(u._hc??want)+clamp(want-(u._hc??want),-G*1.6,G*.9);if(u._hc<=.02)continue;this.lid(TT,H,u,k,nat);if(!this.clip('mgS',now,rn*5))continue;const P=M4.pt(TT,[H[0],H[1]+.28-1.45-(1-sm(u._hc))*.62,H[2]-.02]);/* 车长左右张望 */const e=u.tgt,g=a+(T?ang[0]||0:0),w=e?.n>0?clamp(wrap(Math.atan2(e.x-P[0],e.z-P[2])-g),-1,1):.7*sin(now*.23+u.id)*sin(now*.11+rn*9);u._lk=(u._lk||0)+(w-(u._lk||0))*min(1,G*1.4);this.man(kd,P[0],P[1],P[2],g+u._lk,rn,look)}}}
 // 炮塔上哪个是车长的舱口：先找指挥塔，再找同一侧的圆盖、方盖
 hatch(u,L){const Q=VE.HT[u.vk+(L.U.length?'/tur':'/hull')]?.filter(h=>L.U.length||h[4]===2);if(!Q)return null;return L.H??=Q.length?Q.slice().sort((a,b)=>(b[4]===2)-(a[4]===2)||abs(a[0]-L.S[L.cm].s*.35)-abs(b[0]-L.S[L.cm].s*.35))[0]:null}
 lid(T,H,u,k,nat){const s=H[3]*(H[4]===2?.86:H[4]?.92:.9),m=M4.mul(T,M4.pose(H[0],H[1]+.002,H[2],0));this.w.put('dm_'+(H[4]?'hch':'hcq')+(this.nt(nat)),()=>this.tint(H[4]?'hch':'hcq',nat),this.cam(k,nat),scl(m,s),.3,0,0,0,8)}
 nt(n){return'/'+(n||'')}
 // 零件借车身的漆色
 tint(k,nat){const c=VE.COL2?.[nat]||'#5a5338';const f=PRT[k],b=new B,bx=b.box.bind(b),lt=b.lathe.bind(b);b.box=(p,s,m,col,o)=>bx(p,s,m,col==='#777'?c:col,o);b.lathe=(p,d,P,n,m,col,o)=>lt(p,d,P,n,m,col==='#777'?c:col,o);f(b);return b.out()}
 cam(k,nat){return{}}
 // 下车接履带的两个人
 fixer(u,c,n,m,a,now,rn,kd,look){const s=u.pt.L>1?1:-1,W=u.V.wid/2+.62,z=n?-.9:.75,P=M4.pt(m,[s*W,0,z]);P[1]=this.w.fd.y(P[0],P[2]);if(!this.clip(n?'gbr':'mgL',now,rn*3))return;this.man(kd,P[0],P[1],P[2],a-s*PI/2+(n?.35:-.25),rn,look)}
 // ---------- 弃车的人 ----------
 bail(now,al,emit){const s=this.w.s,V=this.V,B=s.bo;if(!B?.length)return;this.emit=emit;for(const o of B){const X=o.px+(o.x-o.px)*al,Z=o.pz+(o.z-o.pz)*al,h=o.pa+wrap(o.a-o.pa)*al,g=this.w.fd.y(X,Z),u=s.units[o.un],kd=o.kp||crewKd(o.kd,u?.vk),look=u?.k.look||0,gun=armKey('pst',u?.nat2);let Y=g;if(V.hide(u||{side:o.side})&&o.s<2&&hypot(X-V.c.x,Z-V.c.z)>260)continue;
   if(o.s<0){const e=o.t-now;if(e>.55)continue;/* 从车上跳下来 */const f=1-e/.55;Y=g+o.h*(1-f*f);if(!this.clip('up',.35+f*.6))continue}
   else if(o.s===0){o.ph=fr((o.ph??o.rn)+max(0,now-(o.pn??now))*clamp(o.v/3.7,.45,1.4)/.66);o.pn=now;if(!this.clip(o.w?'scrun':'srun',o.ph*(this.V.tp.clips.wwi[o.w?'scrun':'srun']?.T||1)))continue}
   else if(o.s===1){if(!this.clip('kidle',now,o.rn*4))continue}
   else{const n=o.s===2?'dieF':'dieB';if(!this.clip(n,now-o.t))continue}
   this.man(kd,X,Y,Z,h,o.rn,look,o.s===0||o.s===1?gun:null)}}
 // ---------- 弹孔 ----------
 // 第一次画的时候算一次：顺着弹道打到模型的哪块板上，贴在那儿
 marks(L,k,m,T,PO,sd){for(const h of L){if(h.q===undefined){h.q=null;if(h.z==='k')continue;const tu=h.z==='t',kk=PO.find(p=>tu?/\/tur/.test(p[0]):/\/hull/.test(p[0]))?.[0];if(!kk)continue;let o=h.E,d=h.D;if(tu){const U_=LAY(k).U[h.s||0];if(h.s)continue;o=rot([o[0]-U_[0],o[1]-U_[1],o[2]-U_[2]],h.g);d=rot(d,h.g)}const g=VE.part(kk),r=cast(g,[o[0]-d[0]*1.6,o[1]-d[1]*1.6,o[2]-d[2]*1.6],d,4.5);if(!r)continue;const n=r[1],p=[0,1,2].map(i=>o[i]+d[i]*(r[0]-1.6)+n[i]*.003);let u=abs(n[1])>.9?[1,0,0]:[n[2],0,-n[0]];const l=hypot(...u);u=u.map(x=>x/l);const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],M_=[u[0],v[0],n[0],p[0],u[1],v[1],n[1],p[1],u[2],v[2],n[2],p[2]];const c=h.c/1000,Q=[];if(h.k===1)Q.push(['hol',max(.022,c*.66)]);else if(h.k===2)Q.push(['sot',.16+c*1.2],['hol',max(.018,c*.34)]);else if(h.k===3)Q.push(['sot',.35+c*2.2],['hol',.05+c*.9]);else if(h.k===4)Q.push(['sot',.22+c*2.4]);else Q.push(['gou',max(.018,c*.62)]);h.q={tu,Q:Q.map(([t,s],i)=>{const e=M_.slice();for(let j=0;j<3;j++)e[j*4+3]+=n[j]*.003*i;return[t,scl(e,s)]})}}
   if(h.q){const b=h.q.tu?T:m;if(b)for(const[t,e]of h.q.Q)this.w.put('dm_'+t,()=>part(t),{},M4.mul(b,e),sd,0,0,0,24)}}}
 // ---------- 火和烟 ----------
 smoke(u,m,G,t,now){if(!(G>0))return;const fx=this.V.fx,L=u.L,h=L.h,P=L.P;if(u.fir){const e=now-u.fir,k=min(1,e/2.2),q=u.fs==='eng'?[(P.eng[0]+P.eng[1])/2,h[2],(P.eng[4]+P.eng[5])/2]:L.U[0]?[L.U[0][0],L.U[0][1]+L.U[0][5],L.U[0][2]-.1]:[0,h[2],-.2];for(let i=0;i<2;i++)if(R()<G*26*k){const p=M4.pt(m,[q[0]+(R()-.5)*.7,q[1]+.05,q[2]+(R()-.5)*.7]);fx.add(...p,(R()-.5)*.4,1.4+R()*1.6,(R()-.5)*.4,.4+R()*.4,.24,.7+R()*.45,7,.9,t)}if(R()<G*12*k){const p=M4.pt(m,[q[0],q[1]+.4,q[2]]);fx.add(...p,(R()-.5)*.7,2.6+R()*1.6,(R()-.5)*.7,5+R()*4,.4,2.2+R(),4,.5,t)}}
  else if(u.pt.eng&&R()<G*(u.pt.eng>1?3.2:4.5)){const p=M4.pt(m,[(P.eng[0]+P.eng[1])/2+(R()-.5)*.5,h[2]+.05,(P.eng[4]+P.eng[5])/2]);fx.add(...p,(R()-.5)*.3,1.0+R()*.7,(R()-.5)*.3,3+R()*2,.18,1.2+R()*.6,u.pt.eng>1?4:3,.26,t)}}
 // ---------- 残骸：飞走的炮塔 ----------
 // 返回炮塔现在的位姿；没飞就是 null
 toss(w,m,now){if(!w.tb||w.tbt===undefined)return null;const Y=LAY(w.vk),U0=Y.U[0];if(!U0)return null;const e=now-w.tbt,rn=fr(w.id*.731+.13),r2=fr(w.id*.417+.6);if(!w._e){const b=M4.mul(m,M4.pose(U0[0],U0[1],U0[2],w.wp[0]||0)),o=(r2<.5?1:-1)*(1.1+rn*1.6),q=w.a+o,B=BOX[w.vk].h,tr=max(U0[3],-U0[6],U0[7])*.95,d=min((B[0]+tr)/max(.01,abs(sin(o))),(max(-B[3],B[4])+tr)/max(.01,abs(cos(o))))+.15+rn*1.6,x=w.x+sin(q)*d,z=w.z+cos(q)*d,up=r2>.35,gy=PY.call(this.w.s.w,x,z);w._e={x0:b[3],y0:b[7],z0:b[11],h0:w.a+(w.wp[0]||0),x,z,y:gy+(up?U0[5]*.96:.12),h:q+(fr(rn*7.3+.2)-.5)*2.6,p:up?.10*(rn-.5):.16,r:up?PI*(.97+.05*rn):.22*(rn<.5?1:-1),H:3.2+rn*4.2,T:1.5+rn*.6}}const q=w._e,f=clamp(e/q.T,0,1);if(f>=1&&!w._ld){w._ld=1;if(e<q.T+.5)for(let i=0;i<8;i++)this.V.fx.add(q.x+(R()-.5)*1.6,q.y-.2,q.z+(R()-.5)*1.6,(R()-.5)*2,.8+R(),(R()-.5)*2,1.6+R(),.3,1.2,3,.35,U.uTime.value)}
  return M4.pose(q.x0+(q.x-q.x0)*f,q.y0+(q.y-q.y0)*f+q.H*4*f*(1-f),q.z0+(q.z-q.z0)*f,q.h0+(q.h-q.h0)*f,q.p*f+sin(f*PI)*.7,q.r*f)}
 ring(w,m){const Y=LAY(w.vk),U0=Y.U[0],q=U0?M4.pose(U0[0],U0[1]+.01,U0[2],0):M4.pose(0,Y.h[2]+.012,-.15,0);this.w.put('dm_rng',()=>part('rng'),{},scl(M4.mul(m,q),U0?U0[3]*.80:.42),.2,.7,0,0,8)}
}
const u_t=q=>q.w.s.t;
