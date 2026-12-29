// 冷战航空母舰的飞行甲板：斜角甲板降落、弹射起飞，停机靠两舷斜着停、机头朝里；海鹞滑跑跃升，雅克-38 垂直起降，回来的悬停着落。
// 斜角甲板的好处是降落的飞机不朝着前面停着的飞机冲：前头两部弹射器放飞的时候，后头照样能收。
// 接口和 nv_deck.js 一样，由它按船转过来
import {AC} from './nv_air.js';
import {shape,obb,sat,mkE} from './nv_deck.js';
const {sin,cos,min,max,abs,hypot,PI,atan2,sqrt,floor}=Math,cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
export const WELL=5.8;const TK=.25,FR=.45;
const live=s=>!s.gone&&!s.sink&&!s.struck&&!s.fled&&s.water<1;
// ---------- 甲板尺寸 ----------
export function plan(c){const o=c.lay.find(l=>l[0]==='fd')[1],P=o.P,z0=P[0][0],z1=P.at(-1)[0],y=c.fb+o.h,ob=[],ed=(z,j)=>{if(z<=P[0][0])return P[0][j];for(let i=1;i<P.length;i++)if(z<=P[i][0])return mix(P[i-1][j],P[i][j],(z-P[i-1][0])/((P[i][0]-P[i-1][0])||1));return P.at(-1)[j]};
 for(const l of c.lay)if(l[0]==='blk'&&abs(l[4]?.x||0)>8){let h=l[2];for(const[w,bk,f,d]of l[3]){h+=d;if(h>o.h+.6)ob.push([l[4].x-w,l[4].x+w,l[1]-bk,l[1]+f])}}
 for(const q of o.ob||[])ob.push(q);
 const lf=(o.lf||[]).map(([z,hl,w,x=0],i)=>({z,hl,hw:w,x,i,off:abs(x)+w>ed(z,x<0?1:2)+1?1:0}));
 /* 两舷各到哪：舷侧升降机也算甲板 */const hs=(z,j)=>{let e=ed(z,j);for(const l of lf)if(l.off&&(l.x<0)===(j===1)&&abs(z-l.z)<l.hl)e=max(e,abs(l.x)+l.hw);return e};
 const A=o.an,aa=A?atan2(A.x1-A.x0,A.z1-A.z0):0,D={cw:1,o,y,z0,z1,L:z1-z0,w:max(...P.map(q=>max(q[1],q[2]))),ob,lf,ed,hs,hw:z=>min(ed(z,1),ed(z,2)),aa,sx:z=>A?A.x0+(z-A.z0)*Math.tan(aa):0,an:A,vl:!A||o.vl,vs:(o.vs||[]).map(([z,x])=>({z,x})),br:0,td:z0,zb:z1,zf:z0};
 if(A){D.td=A.z0+(A.z1-A.z0)*(A.td??.27);D.br=min(92,(A.z1-D.td)*.72)}else{D.td=z0+D.L*.4;D.br=40}
 D.ct=(o.ct||[]).map(([a,b,p,q],i)=>({i,z0:a,x0:b,z1:p,x1:q,a:atan2(q-b,p-a),L:hypot(q-b,p-a),k:o.sk?'ski':'cat'}));if(!D.ct.length)D.ct=D.vs.map((v,i)=>({i,z0:v.z,x0:v.x,z1:v.z,x1:v.x,a:0,L:0,k:'vt'}));
 /* 不许停的地方：[中心x,中心z,半宽,半长,sin,cos] */const Z=D.Z=[];if(A){const L=hypot(A.x1-A.x0,A.z1-A.z0);D.strip=[(A.x0+A.x1)/2,(A.z0+A.z1)/2,A.w+1.2,L/2,sin(aa),cos(aa)];if(!D.vl)Z.push(D.strip)}
 for(const c of D.ct){c.zn=c.k==='vt'?[c.x0,c.z0,6.5,8,0,1]:[(c.x0+c.x1)/2-sin(c.a)*7,(c.z0+c.z1)/2-cos(c.a)*7,c.k==='ski'?6:o.cw_||9.6,c.L/2+15,sin(c.a),cos(c.a)];c.wst=A&&!D.vl?sat(c.zn,D.strip,-1.5):false;Z.push(c.zn)}
 for(const v of D.vs)if(D.vl)Z.push([v.x,v.z,6,8,0,1]);
 /* 留着干活的升降机 */D.la=lf.filter(l=>(o.la||[0,1]).includes(l.i));return D}
// ---------- 占地 ----------
const box=(e,m=0)=>obb(e.x,e.z,e.h||0,shape(e.A,e.f)),LB=l=>[l.x,l.z,l.hw,l.hl,0,1];
const hitOb=(D,e,m=.35)=>box(e).some(p=>D.ob.some(o=>sat(p,[(o[0]+o[1])/2,(o[2]+o[3])/2,(o[1]-o[0])/2,(o[3]-o[2])/2,0,1],m)));
// 轮子在不在甲板上：前轮、两个主轮；尾巴和翼尖可以伸出去一点
const onDk=(D,e,m=.8)=>{const s=sin(e.h),k=cos(e.h),ln=e.A.dm[1];for(const[u,v]of[[0,ln*.30],[1.9,-ln*.12],[-1.9,-ln*.12]]){const x=e.x+u*k+v*s,z=e.z-u*s+v*k;if(z<D.z0+m||z>D.z1-m||(x<0?-x>D.hs(z,1)-m:x>D.hs(z,2)-m))return false}return true};
const tail=(D,e)=>{const s=sin(e.h),k=cos(e.h),ln=e.A.dm[1],x=e.x-s*ln*.56,z=e.z-k*ln*.56;return(x<0?-x-D.hs(z,1):x-D.hs(z,2))};
const over=(a,b,m=.3)=>{if(abs(a.z-b.z)>24||abs(a.x-b.x)>24)return false;const P=box(a),Q=box(b);for(const p of P)for(const q of Q)if(sat(p,q,m))return true;return false};
const inZ=(e,z,m=0)=>box(e).some(p=>sat(p,z,m));
// ---------- 停机位 ----------
// 每种飞机在这块甲板上能停的地方，从船尾到船头列一遍；tag b 船头弹射器那一片，只有光收不放的时候用
const CD=new Map;
function cands(D,A,key){let L=CD.get(key);if(L)return L;L=[];const ln=A.dm[1],put=(x,z,h,tag)=>{const e={A,f:A.dm[3]?1:0,x,z,h};if(!onDk(D,e)||hitOb(D,e,.6)||tail(D,e)>3.2)return false;for(const l of D.la)if(box(e).some(p=>sat(p,LB(l),.3)))return false;if(tag!=='b'){for(const q of D.Z)if(inZ(e,q,.2))return false}else if(D.an&&!D.vl&&inZ(e,D.strip,.2))return false;L.push({x,z,h,tag});return true};
 for(let z=D.z0+3;z<D.z1-3;z+=1){for(const[j,H]of[[1,[1.15,.95,.75,.5,.15]],[2,[-.75,-.45,-.15,0]]]){const e=D.hs(z,j),g=j===1?-1:1;let ok=0;for(const h of H){for(let d=1;d<ln&&!ok;d+=1)ok=put(g*(e-d),z,h,j===1?'s':'p');if(ok)break}}}
 for(let z=D.z1-ln*.55;z>D.z0+D.L*.62;z-=1)for(const x of[-13,-4.5,4.5,13])put(x,z,0,'b');CD.set(key,L);return L}
const spot=e=>e.to?{A:e.A,f:e.A.dm[3]?1:0,x:e.to.x,z:e.to.z,h:e.to.h}:e.f<1&&e.A.dm[3]?{...e,f:1}:e;
function find(s,w,D,A,K,k,ord,tags){const L=cands(D,A,s.cls+k).filter(q=>tags.includes(q.tag)).sort(ord);for(const q of L){const e={A,f:A.dm[3]?1:0,x:q.x,z:q.z,h:q.h};if(!K.some(o=>over(e,o,.45)))return q}return null}
// ---------- 走的路 ----------
// 拿三次曲线把两个位置、两个朝向接起来；一路的朝向就是曲线的切线，转得太急的不要
function herm(x0,z0,h0,x1,z1,h1,R=8.5){const d=hypot(x1-x0,z1-z0),P=[];if(d<.3)return[[x0,z0,h0]];const k=d*(1+.35*min(1.5,abs(wrap(h1-h0)))),ax=sin(h0)*k,az=cos(h0)*k,bx=sin(h1)*k,bz=cos(h1)*k,n=max(6,Math.ceil(d/.8));let ph=h0,px=x0,pz=z0;for(let i=0;i<=n;i++){const t=i/n,t2=t*t,t3=t2*t,a=2*t3-3*t2+1,b=t3-2*t2+t,c=-2*t3+3*t2,e=t3-t2,x=a*x0+b*ax+c*x1+e*bx,z=a*z0+b*az+c*z1+e*bz,dx=(6*t2-6*t)*x0+(3*t2-4*t+1)*ax+(6*t-6*t2)*x1+(3*t2-2*t)*bx,dz=(6*t2-6*t)*z0+(3*t2-4*t+1)*az+(6*t-6*t2)*z1+(3*t2-2*t)*bz,h=atan2(dx,dz);if(i){const l=hypot(x-px,z-pz);if(abs(wrap(h-ph))>l/R+.02)return null}P.push([x,z,h]);ph=h;px=x;pz=z}return P}
// 几段接起来按速度走成每一步一个位置；每段末尾停一下（倒车前后要停）
function pace(G,u){const O=[];for(const g of G){let L=0;const S=[0];for(let i=1;i<g.length;i++)S.push(L+=hypot(g[i][0]-g[i-1][0],g[i][1]-g[i-1][1]));let d=0,v=0,j=1,n=0;while(d<L-.02&&n++<900){v=min(u,v+2.2*TK,sqrt(2*1.8*(L-d))+.25);d=min(L,d+v*TK);while(j<g.length-1&&S[j]<d)j++;const t=cl((d-S[j-1])/((S[j]-S[j-1])||1),0,1),a=g[j-1],b=g[j];O.push([mix(a[0],b[0],t),mix(a[1],b[1],t),a[2]+wrap(b[2]-a[2])*t])}const e=g.at(-1);O.push([...e]);O.push([...e])}return O}
const rev=g=>g&&g.slice().reverse();
// 从停机位开出来，朝着船头并到纵向那条道上
const lanes=D=>D.lane_??=(()=>{const L=[];for(let x=-4;x>-26;x-=3)L.push(x);for(let x=2;x<22;x+=4)L.push(x);return L})();
const out=(e,X)=>{for(const d of[13,17,22,28]){const g=herm(e.x,e.z,e.h,X,e.z+d,0);if(g)return g}return null};
// 到目标 [x,z,h]（朝向接近船头方向的：弹射器、升降机、起飞点）
function toFwd(D,e,T){const O=[],g=herm(e.x,e.z,e.h,T.x,T.z,T.h);if(g)O.push([g]);for(const X of lanes(D)){const a=out(e,X);if(!a)continue;const q=a.at(-1);for(const d of[18,24,32]){const zt=T.z-d*cos(T.h),b=herm(X,zt,0,T.x,T.z,T.h);if(!b)continue;if(zt>=q[1]-.5)O.push([a.concat([[X,(q[1]+zt)/2,0]],b)]);else O.push([a,[[X,q[1],0],[X,(q[1]+zt)/2,0],[X,zt,0]],b]);break}}return O}
// 到停机位：沿着道开过头一点，再倒进去
function toSlot(D,e,T){const O=[],ab=abs(wrap(T.h))<.35&&T.tag==='b';if(ab){const g=herm(e.x,e.z,e.h,T.x,T.z,T.h);if(g&&T.z>e.z+6)O.push([g])}for(const X of lanes(D)){const b=out(T,X);if(!b)continue;const q=b.at(-1),zt=q[1];const a=abs(e.x-X)<.4&&abs(wrap(e.h))<.05?[[e.x,e.z,0]]:null;for(const d of[14,20,28,40]){const g=a||herm(e.x,e.z,e.h,X,e.z+d,0,7);if(!g)continue;const z1=g.at(-1)[1],bk=rev(b);if(zt>=z1-.5)O.push([g.concat([[X,(z1+zt)/2,0],[X,zt,0]]),bk]);else O.push([g,[[X,z1,0],[X,(z1+zt)/2,0],[X,zt,0]].concat(bk)]);break}}return O}
const at=(q,k)=>{if(!q.tr)return q;const p=q.tr[min(q.tr.length-1,q.ti+k)];return{A:q.A,f:q.nf?0:min(1,q.f+(q.A.dm[3]?FR*TK*k:0)),x:p[0],z:p[1],h:p[2]}};
function free(S,w,D,e,P,l0,nf){let n=P.length;const E=w.dk;for(const q of E)if(q!==e&&q.tr)n=max(n,q.tr.length-q.ti);const c0=hitOb(D,e,0),R=w.mode==='R'&&D.an&&!D.vl;for(let k=0;k<n;k+=2){const p=P[min(k,P.length-1)],m={A:e.A,f:nf?e.f:min(1,e.f+(e.A.dm[3]?FR*TK*k:0)),x:p[0],z:p[1],h:p[2]};if(k<P.length){if(!(c0&&k<10)&&hitOb(D,m,.05)||!(k<10||onDk(D,m,.3)))return false;for(const l of w.lf)if(l!==l0&&l.m!==null&&box(m).some(p=>sat(p,LB(l),.1)))return false;if(R&&!e.nw&&inZ(m,D.strip,-1))return false}
  for(const q of E){if(q===e||q.y<-.3)continue;if(!q.tr&&k>=P.length&&k>0)continue;if(over(m,at(q,k),k<4?.02:.15))return false}}return true}
function send(S,w,D,e,O,u,st,to,l0,nf){let b=null;for(const g of O){const P=pace(g,u);if(b&&P.length>=b.length)continue;if(free(S,w,D,e,P,l0,nf))b=P}if(!b)return false;e.tr=b;e.ti=0;e.st=st;e.to=to;e.nf=nf;return true}
// ---------- 开场摆位 ----------
const ORD={t:0,d:1,f:2};
export function size(s,nt,k0){const w=s.wg,q=r=>{const k=w.k[r];return k&&!(nt&&!k.A.nt)?max(0,k.n-(r==='f'?k0||0:0)):0};return{t:min(8,q('t')),d:min(10,q('d')),f:min(6,q('f'))}}
export function init(S,s,_,nt){const w=s.wg,D=s.c.fd_;w.dk=[];w.lf=D.lf.map(l=>({...l,y:0,py:0,m:null,e:null}));w.la=w.lf.filter(l=>D.la.some(q=>q.i===l.i));w.ct=D.ct.map(()=>({e:null,t:0,jb:0}));w.up=[];w.go=0;w.ltt=0;w.gs=0;w.dp=1;w.mode='L';w.vq=D.vs.map(()=>null);for(const r in w.k)w.k[r].A=AC[w.k[r].k];
 /* 头一批摆在甲板上：战斗机、攻击机、重攻击机轮着来，摆满为止 */const n={};for(const r in w.k)n[r]=w.k[r].n;const K=[];for(let g=0;g<60;g++){let any=0;for(const r of['f','d','t','d'])if(n[r]>0){const k=w.k[r],q=find(s,w,D,k.A,w.dk,k.k,(a,b)=>a.z-b.z,['s','p']);if(q){n[r]--;any=1;w.dk.push(mkE(S,k.k,k.A,q.x,q.z,{h:q.h,ph:q.h}))}}if(!any)break}w.cap=w.dk.length}
export function trap(S,s,p,rt){const w=s.wg,D=s.c.fd_,e=mkE(S,p.k,p.A,p.lx,p.lz,{h:p.la||0,ph:p.la||0,f:0,pf:0,rt,ld:p.ld,sd:p.sd,run:1,nw:1});if(p.vsi!=null)w.vq[p.vsi]=null;w.dk.push(e);park(S,s,w,D,e)}
// 给刚落下来的找地方停
function park(S,s,w,D,e){const K=w.dk.filter(q=>q!==e&&q.y>-.3&&q.st!=='dn').map(spot),z=e.z,ord=(a,b)=>(a.z>z-10?a.z-z:400-a.z+z)-(b.z>z-10?b.z-z:400-b.z+z);const bow=!w.q.length;for(const t of[['s'],...(bow?[['b']]:[]),['p']]){const L=cands(D,e.A,s.cls+e.k).filter(q=>t.includes(q.tag)).sort(ord);let n=0;for(const q of L){const m={A:e.A,f:e.A.dm[3]?1:0,x:q.x,z:q.z,h:q.h};if(K.some(o=>over(m,o,.45)))continue;if(send(S,w,D,e,toSlot(D,e,q),6.5,'mv',q)){e.bow=q.tag==='b';return true}if(++n>=5)break}}return down(S,s,w,D,e)}
const fits=(l,A)=>(A.dm[3]?A.dm[2]:A.dm[0])<=2*l.hw+1&&A.dm[1]<=2*l.hl+1.5;
const clear=(w,l,e)=>{for(const q of w.dk){if(q===e||q.y<-.3)continue;if(!q.tr){if(box(q).some(p=>sat(p,LB(l),.2)))return false}else for(let k=0;k<q.tr.length-q.ti;k+=3)if(box(at(q,k)).some(p=>sat(p,LB(l),.2)))return false}return true};
function down(S,s,w,D,e){for(const l of w.la.slice().sort((a,b)=>abs(a.z-e.z)-abs(b.z-e.z))){if(l.m!==null||l.rs||!fits(l,e.A)||!clear(w,l,e))continue;const T={x:l.x,z:l.z,h:0},O=toFwd(D,e,T);/* 前面的升降机开过头再倒回来 */for(const X of lanes(D)){const g=out(e,X),b=herm(l.x,l.z,0,X,l.z+24,0);if(!g||!b)continue;const z1=g.at(-1)[1],zt=l.z+24;O.push(zt>=z1?[g.concat([[X,zt,0]]),rev(b)]:[g,[[X,z1,0],[X,zt,0]].concat(rev(b))])}if(send(S,w,D,e,O,5.5,'dn',T,l)){l.rs=e;e.lf=l;return true}}return false}
// ---------- 每一步 ----------
export function step(S,s,dt,up,nt){const w=s.wg,D=s.c.fd_,E=w.dk,t=S.t;for(const e of E){e.px=e.x;e.pz=e.z;e.ph=e.h;e.pf=e.f;e.py=e.y}for(const l of w.lf)l.py=l.y;for(const c of w.ct)c.pj=c.jb;if(!live(s))return;
 for(const e of E)if(e.p&&e.p.st!=='q')e.p=null;
 const Q=[];for(const F of w.q)for(const p of F.pl)if(p.st==='q'){if(p.dk&&(p.dk.p!==p||!E.includes(p.dk)))p.dk=null;if(!p.dk){let b=null;for(const e of E)if(!e.p&&e.k===p.k&&e.rt<=t&&e.st==='pk'&&(!b||e.bow&&!b.bow))b=e;if(b){b.p=p;p.dk=b;b.ld=p.ld}}Q.push(p)}
 w.q=w.q.filter(F=>F.pl.some(p=>p.st==='q'));
 const waits=w.wt.length;let app=0;for(const F of S.air)for(const p of F.pl)if(p.hm===s.id&&(p.st==='gate'||p.st==='glide'||p.st==='roll'||p.st==='vl'))app++;const fresh=E.some(e=>e.nw);w.mode=waits||app||fresh&&D.an?'R':'L';const R=w.mode==='R',odd=S.tick%2===0;
 // 要飞的：挑一部空着的弹射器，让最顺路的那架滑过去
 if(up){w.ct.forEach((c,i)=>{const C=D.ct[i];if(c.e&&(!E.includes(c.e)||!c.e.p)){const e=c.e;c.e=null;if(E.includes(e)&&!e.tr)e.st='pk'}if(c.e||c.t>t||!odd||!Q.length)return;if(R&&(C.wst||D.vl&&C.k!=='ski'&&w.vq[i]))return;
   const T={x:C.x0,z:C.z0,h:C.a},L=E.filter(e=>e.p&&e.st==='pk'&&!e.tr&&!(e.no>t)).sort((a,b)=>(b.bow?1:0)-(a.bow?1:0)||hypot(a.x-T.x,a.z-T.z)+(a.z>T.z-12?90:0)-hypot(b.x-T.x,b.z-T.z)-(b.z>T.z-12?90:0));/* 弹射器上、滑跑道上不能有停着的 */let bl=E.some(e=>!e.tr&&e.st==='pk'&&!e.p&&inZ(e,C.zn,-.3));if(bl){if(odd)for(const e of E)if(!e.tr&&e.st==='pk'&&!e.p&&inZ(e,C.zn,-.3)){if(!park2(S,s,w,D,e))down(S,s,w,D,e);break}return}
   let n=0;for(const e of L){if(send(S,w,D,e,toFwd(D,e,T),6,'ct',T)){c.e=e;e.ci=i;e.bow=0;e.run=1;break}e.no=t+4+3*e.sd;if(++n>=2)break}});
  /* 从机库往上补：缺的机型一架架升上来 */if(odd&&E.length<w.cap+4){const need=Q.find(p=>!p.dk&&!w.up.includes(p));for(const l of w.la){if(l.m!==null||l.rs)continue;let u=null;if(need&&!E.some(e=>e.st==='li'&&!e.p&&e.k===need.k))u={k:need.k,A:need.A,p:need};else if(!Q.length&&!R&&S.tick%16===0&&E.length<w.cap){for(const r of['t','d','f']){const k=w.k[r];if(k&&k.n>E.filter(e=>e.k===k.k).length+S.air.reduce((a,F)=>a,0)&&E.filter(e=>e.k===k.k).length<w.cap/3){u={k:k.k,A:k.A,p:null};break}}}if(u&&fits(l,u.A)&&clear(w,l)){l.m='up';l.u=u;if(u.p)w.up.push(u.p);break}}}}
 else for(const e of E)if(e.st==='ct'&&!e.tr){e.st='pk'}
 w.up=w.up.filter(p=>p.st==='q'&&!p.dk);
 // 刚降下来没地方去的、升上来的，找位子
 if(odd)for(const e of E){if(e.tr||e.y<-.01)continue;if(e.st==='pk'&&(e.nw||e.sp)){if(!e.p||e.nw){if(park(S,s,w,D,e)){e.sp=0}}else e.sp=0}}
 // 各自走
 for(let i=0;i<E.length;i++){const e=E[i];if(e.A.dm[3]&&e.f<1&&!(e.st==='ct'&&!e.tr))e.f=min(1,e.f+dt*FR);
  if(e.tr){const p=e.tr[min(e.ti++,e.tr.length-1)];e.v=hypot(p[0]-e.x,p[1]-e.z)/dt;e.x=p[0];e.z=p[1];e.h=p[2];if(e.nw&&D.strip&&!inZ(e,D.strip,.1))e.nw=0;if(e.ti>=e.tr.length){e.tr=null;e.v=0;e.to=null;if(e.st==='mv'){e.st='pk';e.run=0}e.nw=0}}
  else if(e.st==='dn'){const l=e.lf;if(l&&l.m===null&&(e.f>=1||!e.A.dm[3])){l.m='dn';l.e=e;l.rs=null}}
  else if(e.st==='ct'){const c=w.ct[e.ci],C=D.ct[e.ci];if(!e.p){e.st='pk';c.e=null;continue}e.f=max(0,e.f-dt*.55);c.jb=min(1,c.jb+dt*.7);if(e.f<=0){e.tw=(e.tw||0)+dt;const p=e.p,wd=PI-S.wind.from*PI/180;if(e.tw>(C.k==='cat'?2.4:1.6)&&(abs(s.w||0)<.03||e.tw>9)&&!(C.k==='ski'&&w.ct.some((q,j)=>q!==c&&q.t>t))){const co=cos(s.h),q=sin(s.h);p.st='run';p.ct=C;p.lx=e.x;p.lz=e.z;p.la=e.h;p.lq=0;p.lv=0;p.lt=t;p.ly=0;p.dk=null;p.hs=1;p.px=s.x+e.x*co+e.z*q;p.pz=s.z-e.x*q+e.z*co;p.x=p.px;p.z=p.pz;p.y=p.py=D.y;p.h=p.ph=wrap(s.h+e.h);p.p=p.pp=p.r=p.pr=0;p.F.st=p.F.st==='q'?'up':p.F.st;p.sd=e.sd;E.splice(i--,1);c.e=null;c.t=t+(C.k==='cat'?7:C.k==='ski'?6:9);S.ev.push({k:'tko',s:s.id,p},{k:'cat',s:s.id,i:e.ci,ck:C.k})}}}}
 for(const c of w.ct)if(!c.e||c.e.tr)c.jb=max(0,c.jb-dt*.35);
 // 升降机
 for(const l of w.lf){if(l.rs&&!E.includes(l.rs))l.rs=null;if(l.m==='up'){if(l.e){l.y=min(0,l.y+dt*3.4);l.e.y=l.y;if(l.y>=0){const e=l.e;l.e=null;l.m=null;e.lf=null;e.st='pk';e.sp=1}}else{l.y=max(-WELL,l.y-dt*3.4);if(l.y<=-WELL){const u=l.u;if(u.p&&(u.p.st!=='q'||u.p.dk)){l.m='ret';continue}const e=mkE(S,u.k,u.A,l.x,l.z,{y:l.y,py:l.y,p:u.p||null,st:'li',lf:l});if(u.p){u.p.dk=e;e.ld=u.p.ld}E.push(e);l.e=e}}}
  else if(l.m==='dn'){l.y=max(-WELL,l.y-dt*3.4);l.e.y=l.y;if(l.y<=-WELL){const i=E.indexOf(l.e);if(i>=0)E.splice(i,1);if(l.e.p)l.e.p.dk=null;l.e=null;l.m='ret'}}
  else if(l.m==='ret'){l.y=min(0,l.y+dt*3.4);if(l.y>=0)l.m=null}}
 // 放等着的进场
 if(up&&waits&&t>=w.gs){if(D.vl){const v=w.vq.findIndex((q,i)=>!q&&!E.some(e=>e.y>-.3&&hypot((e.to?.x??e.x)-D.vs[i].x,(e.to?.z??e.z)-D.vs[i].z)<11||e.y>-.3&&hypot(e.x-D.vs[i].x,e.z-D.vs[i].z)<11)&&!(D.ct[i]?.k==='vt'&&w.ct[i].e)&&!w.ct.some(c=>c.e&&D.ct[0].k==='ski'));if(v>=0){let b=null,bd=1e9;for(const p of w.wt)if(p.st==='hold'){const d=hypot(p.x-s.x,p.z-s.z);if(d<bd){bd=d;b=p}}if(b){w.wt.splice(w.wt.indexOf(b),1);b.st='vl';b.vp_=0;b.vt0=t;b.vsi=v;w.vq[v]=b;w.gs=t+5}}}
  else{const foul=E.filter(e=>e.y>-.3&&inZ(e,D.strip,-1)&&!e.tr).length;if(app<6&&foul<2){let b=null,bv=9;for(const p of w.wt)if(p.st==='hold'){let a=PI/2-(atan2(p.x-s.x,p.z-s.z)-s.h);a=((a%(2*PI))+2*PI)%(2*PI);if(a<.15)a+=2*PI;if(a<bv){bv=a;b=p}}if(b){w.wt.splice(w.wt.indexOf(b),1);b.st='gate';b.gt=t;b.gp=0;w.gs=t+2.5}}}}
 for(let i=0;i<w.vq.length;i++){const p=w.vq[i];if(p&&(p.st!=='vl'||p.hm!==s.id))w.vq[i]=null}}
const park2=(S,s,w,D,e)=>{const K=w.dk.filter(q=>q!==e&&q.y>-.3).map(spot);const q=find(s,w,D,e.A,K,e.k,(a,b)=>abs(b.z-e.z)-abs(a.z-e.z),['s','p']);return q&&send(S,w,D,e,toSlot(D,e,q),5.5,'mv',q)&&(e.bow=0,true)};
export const fouled=(S,s,t)=>{const w=s.wg,D=s.c.fd_,k=floor(t/TK);if(w.shut>S.t||w.dead)return true;for(const e of w.dk)if(e.y>-.3&&inZ(at(e,k),D.strip,-1.2))return true;w.ct.forEach((c,i)=>{if(D.ct[i].wst&&c.t-4>S.t)k});for(const F of S.air)for(const p of F.pl)if(p.hm===s.id&&p.st==='roll'&&p.lv>0&&t<1.5)return true;return false};
// ---------- 离舰、落舰 ----------
const JV=74;// 离舰的空速
// 弹射：九十来米加到离舰速度；滑跃：滑跑到头被坡面抬起来；垂直：先升起来再往前加速。返回 true 表示已经飞走了
export function launch(S,s,p,dt,W){const D=s.c.fd_,C=p.ct,sv=max(0,s.v);p.gd=1;p.p=0;p.r=0;
 if(C.k==='vt'){p.lv+=dt;const T=p.lv,h=T<1?0:T<7?14*((T-1)/6)**2*(3-2*(T-1)/6)*1.6:22+(T-7)*3;if(T<7){p.ly=h;const[x,z]=W(s,p.lx,p.lz);p.x=x;p.z=z;p.y=D.y+(s.y_||0)+p.ly;p.h=wrap(s.h+p.la);p.v=sv;return false}/* 喷口慢慢往后转，边飞边加速 */const u=T-7;p.fv=(p.fv??0)+min(9,2+u*1.6)*dt;p.lx+=(C.x0>0?1:-1)*min(1,u)*2.0*dt;p.lz+=p.fv*dt;p.ly+=(2.2+u*.4)*dt;const[x,z]=W(s,p.lx,p.lz);p.x=x;p.z=z;p.y=D.y+(s.y_||0)+p.ly;p.h=wrap(s.h+p.la);p.p=min(.10,u*.02);p.v=sv+p.fv;p.gd=max(0,1-u*.2);if(p.v>58)return true;return false}
 const V=max(24,(C.k==='ski'?56:JV)-sv),a=V*V/(2*C.L);p.lv+=a*dt;p.lq=min(C.L+.2,p.lq+p.lv*dt);const t=p.lq/C.L;p.lx=C.x0+(C.x1-C.x0)*t;p.lz=C.z0+(C.z1-C.z0)*t;p.la=C.a;let y=0,pt=0;const K=D.o.sk;if(C.k==='ski'&&p.lz>K.z0){const u=min(1,(p.lz-K.z0)/(K.z1-K.z0));y=K.h*u*u;pt=atan2(2*K.h*u,K.z1-K.z0)}const[x,z]=W(s,p.lx,p.lz);p.x=x;p.z=z;p.y=D.y+(s.y_||0)+y;p.p=pt;p.h=wrap(s.h+C.a);p.v=p.lv+sv;if(p.lq>=C.L){p.p=max(pt,.07);p.v=max(p.v,C.k==='ski'?58:JV);return true}return false}
// 垂直着舰：先飞到左舷外面跟船并排，减到跟船一样快，再横着移到起降点上空，慢慢落
export function vland(S,c,p,dt,loc){const D=c.c.fd_,v=D.vs[p.vsi],yd=D.y+(c.y_||0),sv=max(0,c.v);if(p.lx0==null||p.vp_===0){const[lx,lz]=loc(c,p.x,p.z);p.lx=lx;p.lz=lz;p.vx_=sin(p.h-c.h)*p.v;p.vz_=cos(p.h-c.h)*p.v-sv;p.ly=p.y-yd;p.lx0=1;p.vp_=1}
 const X=D.hs(v.z,2)+24,go=(tx,tz,vm,ac)=>{const dx=tx-p.lx,dz=tz-p.lz,d=hypot(dx,dz)||1,u=min(vm,sqrt(2*ac*.75*d)),ax=dx/d*u-p.vx_,az=dz/d*u-p.vz_,l=hypot(ax,az)||1,k=min(1,ac*dt/l);p.vx_+=ax*k;p.vz_+=az*k;p.lx+=p.vx_*dt;p.lz+=p.vz_*dt;return d};
 if(p.vp_===1){/* 从后面追上来 */const d=go(X,v.z,95,7);p.ly+=cl(max(26,min(110,d*.16))-p.ly,-9*dt,6*dt);if(d<5&&hypot(p.vx_,p.vz_)<4)p.vp_=2}
 else if(p.vp_===2){const d=go(v.x,v.z,6.5,2.2);p.ly+=cl(13-p.ly,-3*dt,2*dt);if(d<.7&&hypot(p.vx_,p.vz_)<1)p.vp_=3}
 else{go(v.x,v.z,1.2,1.5);p.ly=max(0,p.ly-dt*(p.ly>3?2.6:1.5));if(p.ly<=0){p.lx=v.x;p.lz=v.z;p.la=0;return true}}
 p.gd=min(1,(p.gd||0)+dt*.3);const sp=hypot(p.vx_,p.vz_+sv);p.v=sp;const hh=sp>28?atan2(p.vx_,p.vz_+sv):0;p.la=(p.la??wrap(p.h-c.h));p.la=wrap(p.la+cl(wrap(hh-p.la),-.6*dt,.6*dt));p.h=wrap(c.h+p.la);p.p+=((p.vp_===1&&sp<60?.10:.05)-p.p)*min(1,dt);p.r+=(cl(-p.vx_*.012,-.12,.12)*(p.vp_>1?1:0)-p.r)*min(1,dt*1.5);p.y=yd+p.ly;return false}
