// 掩体点位：战壕踏台、弹坑边、沙袋墙、石墙、树篱、屋角、窗口、瓦砾、残骸、树干、石头、碉堡。
// 下令时在点击处附近按「挡不挡得住对面来的子弹」挑位子，一人一个；打仗时塌的房子、毁的车随时加进来。
import {World} from './sim.js';import {rooms,toW,nW} from './w1_rooms.js';
const {abs,min,max,hypot,sin,cos,atan2,PI,floor,round,sqrt}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x;
// kd: 种类。st 待着时的姿势(0 站 1 蹲 2 趴)  fs 开火时的姿势  q 开火时挡掉几成  qd 躲着时挡掉几成  arc 正面多宽(余弦)  w 挑选时的分量  f 能不能从这儿开火
export const KD={
 step:{n:'战壕',st:1,fs:0,q:.86,qd:.985,arc:-1,w:1.0,f:1},comm:{n:'交通壕',st:1,fs:0,q:.97,qd:.985,arc:-1,w:.42,f:0},
 hole:{n:'弹坑',st:2,fs:2,q:.60,qd:.93,arc:-.1,w:.66,f:1},bag:{n:'沙袋墙',st:1,fs:1,q:.66,qd:.95,arc:.25,w:.86,f:1},
 wall:{n:'石墙',st:1,fs:1,q:.62,qd:.95,arc:.3,w:.82,f:1},hedge:{n:'树篱',st:1,fs:1,q:.16,qd:.24,arc:.2,w:.36,f:1},hog:{n:'钢拒马',st:2,fs:2,q:.34,qd:.55,arc:.1,w:.52,f:1},bank:{n:'路堤',st:2,fs:2,q:.62,qd:.95,arc:.2,w:.74,f:1},
 corner:{n:'屋角',st:1,fs:0,q:.60,qd:.97,arc:.42,w:.72,f:1},back:{n:'屋后',st:1,fs:0,q:.97,qd:.97,arc:.5,w:.34,f:0},win:{n:'房子',st:1,fs:0,q:.74,qd:.97,arc:-1,w:.94,f:1},post:{n:'房子',st:1,fs:0,q:.9,qd:.97,arc:-1,w:.4,f:0},
 ruin:{n:'废墟',st:1,fs:1,q:.60,qd:.93,arc:-1,w:.84,f:1},rub:{n:'瓦砾',st:2,fs:2,q:.52,qd:.86,arc:-1,w:.68,f:1},wreck:{n:'残骸',st:1,fs:0,q:.60,qd:.96,arc:.3,w:.76,f:1},
 tree:{n:'树干',st:1,fs:0,q:.44,qd:.80,arc:.5,w:.46,f:1,om:1},rock:{n:'石头',st:1,fs:1,q:.58,qd:.92,arc:.4,w:.62,f:1,om:1},pill:{n:'碉堡',st:0,fs:0,q:.95,qd:.995,arc:-1,w:1.1,f:1}};
const KN=Object.keys(KD),ID=Object.fromEntries(KN.map((k,i)=>[k,i])),GS=8,GN=152,GO=-608;
export class Cov{
 constructor(W){this.W=W;this.x=[];this.z=[];this.nx=[];this.nz=[];this.k=[];this.ow=[];this.rf=[];this.up=[];this.sd=[];this.rm=[];this.yy=[];this.dead=[];this.nxt=[];this.opd=W.opd;this.hd=new Int32Array(GN*GN).fill(-1);this.build();this.n0=this.x.length}
 add(k,x,z,nx,nz,rf=null,up=0){if(max(abs(x),abs(z))>596)return-1;const i=this.x.length;this.x.push(x);this.z.push(z);this.nx.push(nx);this.nz.push(nz);this.k.push(ID[k]);this.ow.push(-1);this.rf.push(rf);this.up.push(up);this.sd.push(-1);this.rm.push(-1);this.yy.push(0);this.dead.push(0);const c=floor((z-GO)/GS)*GN+floor((x-GO)/GS);this.nxt.push(this.hd[c]);this.hd[c]=i;return i}
 kd(i){return KD[KN[this.k[i]]]}
 name(i){return KN[this.k[i]]}
 // 新开一局：去掉上一局多出来的，位子清空
 reset(){const n=this.n0;for(let c=0;c<this.hd.length;c++){while(this.hd[c]>=n)this.hd[c]=this.nxt[this.hd[c]]}for(const a of[this.x,this.z,this.nx,this.nz,this.k,this.ow,this.rf,this.up,this.sd,this.rm,this.yy,this.dead,this.nxt])a.length=n;this.ow.fill(-1);this.dead.fill(0);for(const h of this.W.hs){h.own=-1;h.B=null;h.pn=h.pn0??null}}
 build(){const W=this.W,free=(x,z)=>{const c=W.at(x,z);return c!==4&&c!==3&&c!==7};
  // 战壕：踏台每 1.7 米一个位子，前后两面都能用；交通壕每 3.5 米一个
  for(const l of W.tr){if(l.dug<.5)continue;for(let n=1;n<l.L.length;n++){const a=l.L[n-1],b=l.L[n],L=hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,fa=l.k==='c'?0:nz*l.to>.45?1:nz*l.to<-.45?-1:0;
    if(fa){for(let s=.85;s<L-.4;s+=1.7)for(const q of[1,-1]){const o=(q>0?l.hw-.30:l.hw-.24)*fa*q,x=a[0]+ux*s+nx*o,z=a[1]+uz*s+nz*o;if(free(x,z)&&W.dt(x,z)<-.6)this.add('step',x,z,nx*fa*q,nz*fa*q,l)}}
    else if(l.k==='c')for(let s=1.5;s<L;s+=3.4){const x=a[0]+ux*s,z=a[1]+uz*s;if(free(x,z)&&W.dt(x,z)<-1)this.add('comm',x,z,0,l.to||0,l)}}}
  for(const c of W.cr)this.hole(c);
  for(const g of W.sg){const c=cos(g.a),s=sin(g.a),n=max(1,floor(g.l/1.5));for(let i=0;i<n;i++)for(const q of[1,-1]){const u=(i+.5)/n*g.l-g.l/2,o=.72*q;this.add(g.k==='rock'?'wall':g.k==='hog'?'hog':'bag',g.x+c*u+s*o,g.z-s*u+c*o,-s*q,-c*q,g)}}
  for(const l of W.wl){const k={w:'wall',h:'hedge',r:'bank',y:'bank',t:'bank'}[l.k];if(!k)continue;const o=k==='bank'?(l.w??(l.k==='y'?3.2:2.4))+.5:k==='hedge'?1.0:.75;for(let s=1;s<l.len;s+=2){const p=l.pt(s);for(const q of[1,-1]){const x=p[0]-p[3]*o*q,z=p[1]+p[2]*o*q;if(free(x,z))this.add(k,x,z,p[3]*q,-p[2]*q,l)}}}
  for(const h of W.hs){h.pn=undefined;h.B=null;h.pn0=rooms(h);this.house(h)}
  for(const p of W.pb){/* 射孔朝两边和正前 */const c=cos(p.a),s=sin(p.a),P=(X,Z)=>[p.x+c*X+s*Z,p.z-s*X+c*Z];for(const[X,Z,nx,nz]of[[-2.2,p.d/2-.7,0,1],[0,p.d/2-.7,0,1],[2.2,p.d/2-.7,0,1],[-2.2,-p.d/2+.7,0,-1],[0,-p.d/2+.7,0,-1],[2.2,-p.d/2+.7,0,-1],[p.w/2-.7,0,1,0],[-p.w/2+.7,0,-1,0]]){const e=P(X,Z);this.add('pill',e[0],e[1],c*nx+s*nz,-s*nx+c*nz,p)}}
  const t=W.tk;for(let i=0;i<t.length;i+=3)if(t[i+2]>=.2&&max(abs(t[i]),abs(t[i+1]))<560)this.add('tree',t[i],t[i+1],0,0,{r:t[i+2]});
  for(const k of W.K)if(k[3]>.72&&max(abs(k[1]),abs(k[2]))<560)this.add('rock',k[1],k[2],0,0,{r:k[3]*.85})}
 hole(c){if(c.r<1.25)return;const n=c.r>3?7:c.r>2?5:3,a0=(c.x*3.1+c.z*7.7)%6.28;for(let i=0;i<n;i++){const a=a0+i/n*2*PI,s=sin(a),q=cos(a),x=c.x+s*c.r*.66,z=c.z+q*c.r*.66;if(this.W.at(x,z)!==4)this.add('hole',x,z,s,q,c)}}
 // 房子：完好的从窗口打，屋角探头打；废墟趴在断墙后面
 house(h){const W=this.W,c=cos(h.a),s=sin(h.a),P=(X,Z)=>[h.x+c*X+s*Z,h.z-s*X+c*Z],N=(X,Z)=>[c*X+s*Z,-s*X+c*Z],hw=h.w/2,hd=h.d/2,out=(k,X,Z,nx,nz)=>{const e=P(X,Z),n=N(nx,nz);if(W.at(e[0],e[1])!==4)this.add(k,e[0],e[1],n[0],n[1],h)};if(h.k==='wreck'||h.k==='rock'||h.k==='cwall')return;if(h.k==='pile'){for(const q of[-1,1])for(let u=-hw+.8;u<hw-.4;u+=1.5)out('rub',u,q*(hd+.45),0,-q);return}
  if(!h.gone&&!h.ru){for(const a of[-1,1])for(const b of[-1,1]){out('corner',a*(hw+.5),b*(hd-.45),-.55*a,.835*b);out('corner',a*(hw-.45),b*(hd+.5),.835*a,-.55*b)}
   for(const q of[-1,1]){for(let u=-hw+2.2;u<hw-2;u+=2)out('back',u,q*(hd+.6),0,-q);for(let u=-hd+2.2;u<hd-2;u+=2)out('back',q*(hw+.6),u,-q,0)}
   /* 屋里：每个窗口一个位子，门后、楼梯口各有人看着，各间再留两个预备的（w1_rooms.js） */const Q=h.pn;h.c0=this.x.length;if(Q){const put=(k,o,sd,y)=>{const e=toW(h,o.x,o.z),n=nW(h,o.nx,o.nz),i=this.add(k,e[0],e[1],n[0],n[1],h,o.f);if(i>=0){this.sd[i]=sd;this.rm[i]=o.r;this.yy[i]=y}};for(const w of Q.win)put('win',w,w.s,w.up);for(const o of Q.post)put('post',o,o.e===-2?-2:-1,0)}h.c1=this.x.length}
  else{const k=h.gone?'rub':'ruin',o=h.gone?.2:.85,G=L=>{const n=max(2,Math.round((L-.6)/2));return Array.from({length:n},(_,i)=>((i+.5)/n-.5)*(L-.6))};/* 跟 house.js 的 gaps 一样：正对着断墙的豁口和窗洞 */for(const q of[-1,1]){for(const u of G(h.w))out(k,u,q*(hd-o),0,q);for(const u of G(h.d))if(abs(u)<hd-1.5)out(k,q*(hw-o),u,q,0)}}}
 // 房子塌了：原来的窗口、屋角作废，换成瓦砾堆
 raze(h){h.pn=null;for(let i=0;i<this.x.length;i++)if(this.rf[i]===h)this.dead[i]=1;this.house(h)}
 // 毁掉的车：四面都能躲
 wreck(e){const c=cos(e.a),s=sin(e.a),hw=e.w/2+.55,hd=e.l/2+.55,put=(X,Z,nx,nz)=>this.add('wreck',e.x+c*X+s*Z,e.z-s*X+c*Z,c*nx+s*nz,-s*nx+c*nz,e);for(const q of[-1,1]){for(let u=-hd+1;u<hd-.6;u+=1.5)put(q*hw,u,-q,0);for(let u=-hw+1.1;u<hw-.8;u+=1.3)put(u,q*hd,0,-q)}}
 gone(o){for(let i=0;i<this.x.length;i++)if(this.rf[i]===o)this.dead[i]=1}
 *near(x,z,R){const a0=max(0,floor((x-R-GO)/GS)),a1=min(GN-1,floor((x+R-GO)/GS)),b0=max(0,floor((z-R-GO)/GS)),b1=min(GN-1,floor((z+R-GO)/GS));for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++)for(let i=this.hd[b*GN+a];i>=0;i=this.nxt[i])if(!this.dead[i]&&hypot(this.x[i]-x,this.z[i]-z)<=R)yield i}
 // 位子的实际站位：树干、石头要站到背敌的一面
 pos(i,tx,tz){const k=this.kd(i);if(!k.om)return[this.x[i],this.z[i],this.nx[i],this.nz[i]];const r=(this.rf[i].r||.3)+.42;return[this.x[i]-tx*r,this.z[i]-tz*r,tx,tz]}
 // 在 (x,z) 附近给 n 个人找位子。(tx,tz) 朝敌方向；free(i) 这个位子能不能用
 pick(x,z,tx,tz,n,R,free,o={}){const C=[];for(const i of this.near(x,z,R)){if(!free(i))continue;const nm=KN[this.k[i]];if((nm==='win'||nm==='post')&&!o.win)continue;const k=this.kd(i),om=k.om||KN[this.k[i]]==='comm',dt=om?1:this.nx[i]*tx+this.nz[i]*tz;/* 背对着敌人的位子不要；战壕、屋里横着也行 */if(dt<(k.arc>-1?max(.1,k.arc):KN[this.k[i]]==='step'?.35:-.35))continue;
    const d=hypot(this.x[i]-x,this.z[i]-z);let s=k.w+.30*dt-.95*(d/R)**1.3-(this.up[i]?-.04:0);if(o.fire&&!k.f)s-=.5;if(o.only&&this.rf[i]!==o.only)continue;C.push([s,i])}
  C.sort((a,b)=>b[0]-a[0]);const O=[];for(const[s,i]of C){if(O.length>=n)break;if(s<(o.min??.12))break;const p=this.pos(i,tx,tz);let bad=0;for(const e of O){const dx=e.x-p[0],dz=e.z-p[1];if(dx*dx+dz*dz<1.1&&this.up[e.i]===this.up[i]){bad=1;break}}if(!bad)O.push({i,x:p[0],z:p[1],nx:p[2],nz:p[3],s})}return O}
}
