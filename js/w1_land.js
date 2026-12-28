// 一战的地形：在大地形上再叠一层半米一格的细高程，挖出战壕、交通壕、弹坑；外加铁丝网、沙袋墙、碉堡。
// 模拟和画面用同一份数据。炮弹炸开会改这层高程（crater），铁丝网会被炸断、碾平。
import {World} from './sim.js';import {Land,Line,fbm,noise,rng,C,slab} from './land.js';
const {abs,min,max,hypot,sqrt,sin,cos,atan2,PI,floor,round,ceil,exp}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const DN=2400,DH=600,NN=350,WN=600;/* 细高程 2400²（0.5 米），铁丝网格 600²（2 米） */
export const TD=1.95,STEP=1.02,FW=1.05,CW=.72;// 壕深、射击踏台深、射击壕半宽、交通壕半宽
export class WLand extends Land{
 lines(){super.lines();this.det=new Int16Array(DN*DN);this.dm=new Uint8Array(NN*NN);this.tr=[];this.cr=[];this.wg=new Uint8Array(WN*WN);this.wsg=[];this.sg=[];this.pb=[];this.tg=new Int32Array(DN/8*DN/8).fill(-1);this.dig()}
 // ---------- 战壕走向 ----------
 dig(){const D=this.D,R=rng(this.sd*13+5);for(const t of D.tn||[]){const b=new Line(t.p,60,t.wob??7,this.sd+this.tr.length*3+1),P=[],to=t.to||0;
   if(t.k==='c'){/* 交通壕：之字形 */let s=0,q=1;while(s<b.len){const e=b.pt(s),o=(s<2||s>b.len-3)?0:q*1.7;P.push(e[0]-e[3]*o,e[1]+e[2]*o);q=-q;s+=5.5+R()*3}const e=b.pt(b.len);P.push(e[0],e[1])}
   else{/* 射击壕：一段射击位，一段拐弯 */let s=0;while(s<b.len){const bay=8+R()*3.4,tv=3.4+R()*1,e0=b.pt(s),sg=(-e0[3]*0+e0[2]*to)>0?-1:1,push=(s,o)=>{const e=b.pt(min(s,b.len));P.push(e[0]-e[3]*o*sg,e[1]+e[2]*o*sg)};push(s,0);push(s+bay,0);if(s+bay+tv<b.len-3){push(s+bay,3.3);push(s+bay+tv,3.3)}s+=bay+tv}}
   const l=new Line(P,8,-1);l.k=t.k||'f';l.to=to;l.hw=l.k==='c'?CW:FW;l.base=b;l.dug=t.d??1;l.name=t.n;l.id=this.tr.length;this.tr.push(l);
   if(t.wr){const W=[];for(let s=0;s<=b.len+.1;s+=min(12,b.len)){const e=b.pt(min(s,b.len)),sg=(e[2]*to)>0?1:-1,o=t.wr[0];W.push(e[0]-e[3]*o*sg,e[1]+e[2]*o*sg)}this.wire(W,t.wr[1]||5,t.wr[2]??1,R)}}
  // 交通壕的两头接到最近的壕上
  this.jn=[];for(const a of this.tr)if(a.k==='c')for(const e of[0,1]){const p=a.L[e?a.L.length-1:0];let b=null,bd=9;for(const o of this.tr){if(o===a)continue;let q=1e9,qs=0;for(let s=0;s<=o.len;s+=1){const u=o.pt(s),d=hypot(u[0]-p[0],u[1]-p[1]);if(d<q){q=d;qs=s}}if(q<bd){bd=q;b=[o,qs]}}if(b){const u=b[0].pt(b[1]);p[0]=u[0];p[1]=u[1];this.jn.push({a:a.id,sa:e?1e9:0,b:b[0].id,sb:b[1]})}}
  this.tr=this.tr.map(l=>{if(l.k!=='c')return l;const n=new Line(l.L.flat(),8,-1);return Object.assign(n,{k:l.k,to:l.to,hw:l.hw,base:l.base,dug:l.dug,name:l.name,id:l.id})});for(const j of this.jn)if(j.sa>1e8)j.sa=this.tr[j.a].len;
  // 射击壕互相交叉也算接上
  for(const a of this.tr)for(const b of this.tr)if(b.id>a.id&&a.k!=='c'&&b.k!=='c')for(const e of[0,a.len]){const p=a.pt(e),o=b.at(p[0],p[1]);if(o.d<3)this.jn.push({a:a.id,sa:e,b:b.id,sb:o.s})}
  for(const w of D.wr||[])this.wire(w.p,w.w||5,w.g??1,R);
  for(const g of D.sg||[])this.sg.push({x:g[0],z:g[1],a:g[2]||0,l:g[3]||6,k:g[4]||'bag'});
  for(const p of D.pb||[])this.pb.push({x:p[0],z:p[1],a:p[2]||0,w:p[4]||7.4,d:p[5]||5.4,h:2.3,n:p[3]||'碉堡'})}
 // 铁丝网：一条带子，留几个口子
 wire(p,w,gaps,R){const l=new Line(p,20,3,this.sd+91);let s=3,G=[];if(gaps)for(let q=22+R()*30;q<l.len;q+=48+R()*46)G.push(q);const step=4;for(;s<l.len-step;s+=step){if(G.some(g=>abs(g-s)<3.6))continue;const a=l.pt(s),b=l.pt(s+step);const e={x0:a[0],z0:a[1],x1:b[0],z1:b[1],w,cut:0,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2};this.wsg.push(e)}}
 // ---------- 房屋、树别压在壕沟上 ----------
 near(x,z,r){for(const l of this.tr)if(l.base.at(x,z).d<r+4)return true;return false}
 village(){super.village();const Q=this.hs;this.hs=Q.filter(h=>!this.near(h.x,h.z,h.r*.8)&&!this.pb.some(p=>hypot(p.x-h.x,p.z-h.z)<h.r+6));this.churn()}
 // 炮火翻过的地：哪里弹坑密，那里就没有草和庄稼
 churn(){const n=NN*NN,ch=this.sf.ch=new Float32Array(n),D=this.D,s=this.sd;for(let j=0;j<NN;j++)for(let i=0;i<NN;i++){const x=-698+4*i,z=-698+4*j,k=j*NN+i;let v=0;for(const e of D.cz||[]){const d=hypot((x-e[0])/e[2],(z-e[1])/e[3])+(fbm(x/42+s,z/42,3,s+61)-.5)*.7;v=max(v,e[4]*(1-ss(.62,1.08,d)))}for(const l of this.tr){const d=l.base.at(x,z).d;if(d<16)v=max(v,(l.k==='c'?.5:.8)*(1-ss(3,14,d+(noise(x/7,z/7,s)-.5)*6)))}ch[k]=v}
  const g=this.gc,S=this.sf;for(let k=0;k<n;k++){if(ch[k]>.4&&(g[k]===2))g[k]=0;if(ch[k]>.35)S.bush[k]*=max(0,1-ch[k]*1.4);if(ch[k]>.55&&g[k]===6&&!D.keep)g[k]=0}}
 plants(){super.plants();const S=this.sf.ch,at=(x,z)=>S[((clamp(z,-698,698)+700)>>2)*NN+((clamp(x,-698,698)+700)>>2)],R=rng(this.sd+77),nr=(x,z,r)=>{for(const l of this.tr)if(l.base.at(x,z).d<r)return true;return this.pb.some(p=>hypot(p.x-x,p.z-z)<7)};
  /* 炮打过的林子：剩半截树干 */this.T=this.T.filter(t=>{if(nr(t[1],t[2],5.4))return false;const c=at(t[1],t[2]);if(c<.25||this.D.ws_!==undefined&&R()>this.D.ws_)return true;if(R()<c*(this.D.wd_??.55))return false;t[0]='bare';t[3]*=.5+.4*R();t.sh=1;return true});/* 整片打烂的林子：近处的都是断干 */{const r=rng(this.sd+177);for(const t of this.T)if(t[0]==='bare'&&!t.sh&&max(abs(t[1]),abs(t[2]))<520){t.sh=1;t[3]*=.6+.4*r()}}
  this.B=this.B.filter(b=>!nr(b[1],b[2],5)&&R()>at(b[1],b[2])*1.1);this.K=this.K.filter(b=>!nr(b[1],b[2],4.5))}
 finish(){super.finish();this.holes();this.trench();this.mask();this.fences();for(const p of this.pb){const b={x:p.x,z:p.z,c:cos(p.a),s:sin(p.a),w:p.w/2,d:p.d/2,h:p.h,r:hypot(p.w,p.d)/2,y:World.prototype.y.call(this,p.x,p.z)-.25,bar:0,pb:p};p.y=b.y;this.bx.push(b)}
  for(const g of this.sg)g.y=World.prototype.y.call(this,g.x,g.z);this.bin(this.bx,'xb',(b,q)=>b.r+q);
  for(let k=0;k<NN*NN;k++)if(this.dm[k]||this.sf.ch[k]>.45)this.crop[k]=0}
 // ---------- 弹坑 ----------
 holes(){const D=this.D,R=rng(this.sd*3+9),S=this.sf.ch;const put=(x,z,r)=>{const c=this.at(x,z);if(c===7||c===8||c===4||c===11&&R()<.6)return;for(const l of this.tr)if(l.base.at(x,z).d<r+3.6)return;for(const p of this.pb)if(hypot(p.x-x,p.z-z)<r+5)return;this.stamp(x,z,r,c===5||c===3)};
  for(const e of D.cz||[]){const n=e[5]??round(e[2]*e[3]*e[4]*.02);for(let q=0;q<n;q++){const a=R()*6.283,d=sqrt(R());put(e[0]+cos(a)*d*e[2],e[1]+sin(a)*d*e[3],.8+R()**2.6*(e[6]??4.2))}}
  for(const l of this.tr)if(l.k!=='c')for(let s=0;s<l.base.len;s+=7){if(R()<.55){const p=l.base.pt(s),o=(5.4+R()*18)*(R()<.7?1:-1);put(p[0]-p[3]*o,p[1]+p[2]*o,.8+R()**2.4*2.6)}}}
 // 在细高程上炸一个坑。wet：积水
 stamp(x,z,r,wet){const dep=.36*r+.12,Rm=r*1.75,X=this.det,i0=max(0,floor((x-Rm+DH)*2)),i1=min(DN-1,ceil((x+Rm+DH)*2)),j0=max(0,floor((z-Rm+DH)*2)),j1=min(DN-1,ceil((z+Rm+DH)*2)),sd=(x*31+z*17)|0;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=i/2-DH-x,dz=j/2-DH-z,d=hypot(dx,dz)/r*(1+.22*(noise(dx*1.1+sd,dz*1.1,7)-.5));if(d>1.75)continue;const k=j*DN+i,o=X[k];const v=d<1?-dep*(1-d*d)*(1-.25*d)+dep*.26*d**6:dep*.26*exp(-(((d-1)/.32)**2));let n=v<0?min(o,o*.45+v*100):o<-60?o:max(o,o*.6+v*100);X[k]=clamp(n,-230,90)}
  const c={x,z,r,d:dep,wet:wet&&r>1.3?1:0};this.cr.push(c);return c}
 // 打仗时新炸的坑：别把壕沟填平，返回动了哪一块
 crater(x,z,r){if(abs(x)>590||abs(z)>590)return null;const c=this.at(x,z);if(c===4||c===7||c===3)return null;const o=this.stamp(x,z,r,c===5||(this.D.wetc&&r>2)?1:0),e=r*1.8;for(let j=max(0,(z-e+700)>>2);j<=min(NN-1,(z+e+700)>>2);j++)for(let i=max(0,(x-e+700)>>2);i<=min(NN-1,(x+e+700)>>2);i++){this.dm[j*NN+i]=1;this.crop[j*NN+i]=0}return o}
 // ---------- 把壕沟刻进细高程 ----------
 trench(){const X=this.det,dep=new Float32Array(1),M=new Map;/* 先算每个格子离哪条壕多近 */for(const l of this.tr){const L=l.L,q=5;for(let n=1;n<L.length;n++){const a=L[n-1],b=L[n],vx=b[0]-a[0],vz=b[1]-a[1],vv=vx*vx+vz*vz||1e-6,ln=sqrt(vv),nx=-vz/ln,nz=vx/ln,fa=l.k==='c'?0:nz*l.to>.45?1:nz*l.to<-.45?-1:0;
    for(let j=max(0,floor((min(a[1],b[1])-q+DH)*2));j<=min(DN-1,ceil((max(a[1],b[1])+q+DH)*2));j++)for(let i=max(0,floor((min(a[0],b[0])-q+DH)*2));i<=min(DN-1,ceil((max(a[0],b[0])+q+DH)*2));i++){const x=i/2-DH-a[0],z=j/2-DH-a[1],t=clamp((x*vx+z*vz)/vv,0,1),ex=x-vx*t,ez=z-vz*t,d=hypot(ex,ez);if(d>q)continue;const k=j*DN+i,sd=(ex*nx+ez*nz)*(fa||1);
      // 截面：踏台在迎敌的一侧
      let h;const w=l.hw;if(d<w){h=fa&&sd>w-.66?-STEP:fa&&sd<-w+.5?-STEP-.1:-TD+(l.k==='c'?.15:0)}else if(d<w+.42)h=mix(fa?-STEP:-TD,.0,(d-w)/.42);else{const p=fa?(sd>0?.32:.24):.2,c=w+(fa&&sd>0?1.4:1.25);h=p*exp(-(((d-c)/.85)**2))+(d<c?p*.5*(1-(d-w-.42)/(c-w-.42)):0);h=min(h,p*1.02)}
      h*=l.dug;const o=M.get(k);if(o===undefined||(h<-.02||o<-.02?h<o:h>o))M.set(k,h)}}}
  /* 大路过壕的地方留一道土坝，车炮从这儿过 */const cz=this.caus=[];for(const l of this.tr)for(const r of this.roads)for(let q=1;q<r.L.length;q++)for(let n=1;n<l.base.L.length;n++){const a=r.L[q-1],b=r.L[q],c=l.base.L[n-1],e=l.base.L[n],f=(b[0]-a[0])*(e[1]-c[1])-(b[1]-a[1])*(e[0]-c[0]);if(abs(f)<1e-6)continue;const t=((c[0]-a[0])*(e[1]-c[1])-(c[1]-a[1])*(e[0]-c[0]))/f,u=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/f;if(t<0||t>1||u<0||u>1)continue;const L=hypot(b[0]-a[0],b[1]-a[1]);cz.push({x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,dx:(b[0]-a[0])/L,dz:(b[1]-a[1])/L,l:l.id})}
  for(const[k,h]of M){const x=(k%DN)/2-DH,z=(k/DN|0)/2-DH;let f=1;for(const c of cz){const a=x-c.x,b=z-c.z;if(abs(a*c.dx+b*c.dz)<9){const o=abs(a*c.dz-b*c.dx);if(o<3.4)f=min(f,ss(2.3,3.2,o))}}M.set(k,h*f)}
  for(const[k,h]of M)X[k]=h<-.02?round(h*100+min(0,X[k])*.06):round(max(h*100,h*100+X[k]*.25));
  /* 哪条壕：给人找路用，4 米一格 */const g=this.tg;for(const l of this.tr)for(let s=0;s<l.len;s+=1){const p=l.pt(s),i=floor((p[0]+DH)/4),j=floor((p[1]+DH)/4);if(i>=0&&j>=0&&i<300&&j<300&&(g[j*300+i]<0||l.k!=='c'))g[j*300+i]=l.id}}
 mask(){const X=this.det,m=this.dm;for(let j=0;j<DN;j++)for(let i=0;i<DN;i++)if(X[j*DN+i]){const a=(i/2+100)>>2,b=(j/2+100)>>2;m[b*NN+a]=1;if(!(i&7)&&i)m[b*NN+a-1]=1;if(!(j&7)&&j)m[(b-1)*NN+a]=1}this.det0=X.slice();this.dm0=m.slice();this.nc0=this.cr.length;this.crop0=null}
 fences(){const g=this.wg;this.wsg=this.wsg.filter(e=>{const c=this.at(e.x,e.z);if(c===4||c===7||c===8)return false;for(const r of this.roads)if(r.at(e.x,e.z).d<4.4)return false;return true});this.wsg.forEach((e,n)=>this.wmark(e,3))}
 wmark(e,v){const L=hypot(e.x1-e.x0,e.z1-e.z0),nx=-(e.z1-e.z0)/L,nz=(e.x1-e.x0)/L;for(let a=0;a<=L;a+=1)for(let b=-e.w/2;b<=e.w/2;b+=1){const i=floor((e.x0+(e.x1-e.x0)*a/L+nx*b+DH)/2),j=floor((e.z0+(e.z1-e.z0)*a/L+nz*b+DH)/2);if(i>=0&&j>=0&&i<WN&&j<WN)this.wg[j*WN+i]=v}}
 // 这一点有没有铁丝网
 wired(x,z){const i=floor((x+DH)/2),j=floor((z+DH)/2);return i<0||j<0||i>=WN||j>=WN?0:this.wg[j*WN+i]}
 // 炸断、碾平一截
 cutw(x,z,r,k=1){const O=[];for(const e of this.wsg){if(e.cut>=1||hypot(e.x-x,e.z-z)>r+3)continue;const d=hypot(e.x-x,e.z-z);if(d>r+1.6)continue;e.cut=min(1,e.cut+k);if(e.cut>=1){this.wmark(e,0);O.push(e)}}if(O.length)for(const e of this.wsg)if(e.cut<1&&hypot(e.x-x,e.z-z)<r+12)this.wmark(e,3);return O}
 // 开新的一局：恢复原样
 heal(){for(const p of this.pb){p.gone=0;p.hp=100}this.det.set(this.det0);this.dm.set(this.dm0);this.cr.length=this.nc0;for(const e of this.wsg)e.cut=0;this.wg.fill(0);for(const e of this.wsg)this.wmark(e,3);this.ver=(this.ver||0)+1}
 // ---------- 高度 ----------
 dt(x,z){const a=(x+700)>>2,b=(z+700)>>2;if(a<0||b<0||a>=NN||b>=NN||!this.dm||!this.dm[b*NN+a])return 0;const u=(x+DH)*2,v=(z+DH)*2,i=u|0,j=v|0;if(i<0||j<0||i>=DN-1||j>=DN-1)return 0;const f=u-i,g=v-j,k=j*DN+i,X=this.det;return((X[k]*(1-f)+X[k+1]*f)*(1-g)+(X[k+DN]*(1-f)+X[k+DN+1]*f)*g)/100}
 y(x,z){return super.y(x,z)+this.dt(x,z)}
 // 壕沟里离地面多深（正数）
 deep(x,z){return max(0,-this.dt(x,z))}
 // 在哪条壕里：返回 [壕, 沿壕的位置, 离中线多远]
 inTr(x,z,r=1.9){const i=floor((x+DH)/4),j=floor((z+DH)/4);if(i<0||j<0||i>=300||j>=300)return null;let b=null,bd=r,bs=0;for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){const k=(j+q)*300+i+p;if(j+q<0||j+q>=300||i+p<0||i+p>=300)continue;const id=this.tg[k];if(id<0)continue;const o=this.tr[id].at(x,z);if(o.d<bd){bd=o.d;b=this.tr[id];bs=o.s}}return b?[b,bs,bd]:null}
 // 直射弹道通不通：大地形加眼睛高度；树林、房子照旧挡
 los(x0,z0,e0,x1,z1,e1){const P=World.prototype.y,d=hypot(x1-x0,z1-z0),n=max(2,min(60,d/8|0)),a=P.call(this,x0,z0)+e0,b=P.call(this,x1,z1)+e1,st=d/n;let w=0,o=0,Q=null;for(let i=1;i<n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,y=a+(b-a)*t,h=P.call(this,x,z);if(h>y)return false;const c=this.at(x,z);if(c===1&&y<h+9){const k=this.sf.ch[((z+700)>>2)*NN+((x+700)>>2)];if((w+=st*(1-k*.9))>38)return false}else if(c===14&&y<h+5){if((o+=st)>130)return false}const L=this.xb.get(floor(x/16)*1024+floor(z/16));if(L&&L!==Q){Q=L;for(const q of L)if(!q.thin&&y<q.y+q.h&&slab(q,x0,z0,x1,z1)&&!this.inb(q,x0,z0,.9)&&!this.inb(q,x1,z1,.9))return false}}return true}
 box_(g){const b=super.box_(g);if(g[0].ru)b.h=1.5;return b}
 // 点在不在盒子里
 inb(q,x,z,e=0){const a=x-q.x,b=z-q.z;return abs(q.c*a-q.s*b)<q.w+e&&abs(q.s*a+q.c*b)<q.d+e}
}
