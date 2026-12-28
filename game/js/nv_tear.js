// 船壳整片垮掉：同一处接连挨打，断掉的板子和肋骨越攒越多，攒够了这一片就撑不住，连着栏板、炮位一起塌下来。
// 塌下来的就是船壳上真正的那一块（形状和留下的窟窿对得上），按重量掉进水里，木头漂着、铁板沉底。各年代的船都用这一套。
import * as T from 'three';
import {wall} from './nv_brk.js';
import {body} from './nv_phys.js';
const {min,max,abs,hypot,PI,sqrt,cos,sin,random:R}=Math,V3=T.Vector3,cl=(x,a,b)=>x<a?a:x>b?b:x,iron=c=>c.fam==='iron'&&!c.wd,fbOf=c=>c.fb??(1.9+2.1*(c.d||1)),raft=c=>c.fam==='raft'||c.fam==='fan'||c.fam==='reed';
const VA=new V3,Qt=new T.Quaternion,ZERO=new T.Vector4;
// 这个高度上船壳有多厚：靠近水线最厚，往上变薄，舷边的栏板只有一层
export const skin=(c,y)=>{const t=wall(c),fb=fbOf(c);return iron(c)?t:t*(y>fb-min(.8,.2*fb)?.35:y>fb*.6?.78:1)};
// 挨着炮门的地方：门框一断，口子就连成一片
const port=(o,p)=>{for(const r of o.G.F.rows||[]){if(!r.n||abs(p[1]-r.q)>1)continue;const u=(p[2]-r.z0)/r.p,i=Math.round(u);if(i>=0&&i<r.n&&abs(u-i)*r.p<.95)return[r.z0+i*r.p,r.q]}return null};
// 一发打在船壳上。D 弹道方向 rad 这一发自己钻的口子 id 打中的零件（0 是船壳）；out 这一面是炮弹穿出来的那一面
export function wear(hv,o,p,D,rad,q,id,near,out){const c=o.s.c,fe=iron(c),he=q.am==='shl'||q.am==='ap',t=skin(c,p[1]),L=o.wp??=[],arm=!!q.arm;
 if(raft(c)&&id&&R()<.5*min(1,rad*3)){/* 筏子：捆绳断了，这根木头散开 */hv.loose(o,id,p,D,1+2*R(),near);hv.sag(o,near)}
 if(id&&id<255&&!raft(c))return;
 /* 这一发切断了多宽一条：实心弹比洞宽，碎木会顺着纹理裂开；开花弹按炸开的口子算 */const f=fe?.6:cl(Math.pow(.12/wall(c),.45),.55,1.7);let e=arm?max(.18,rad*1.3):he?rad*2:fe?rad*2.2:rad/f*2;let thr=arm?1.35:fe?.62+.004*c.L:.28+.85*t;
 const pt=!fe&&!arm&&port(o,p),top=!fe&&!arm&&p[1]>fbOf(c)-min(.8,.2*fbOf(c));if(pt)e*=1.5;if(out)e*=1.35;
 /* 栏板：一发就掀掉一截 */if(top&&e>.12&&!he){tear(hv,o,p,D,cl(e*1.15,.22,.7),{near,k:.1,q});return}
 let b=null,bd=1;for(const w of L){if(w.arm!==arm||(w.p[0]>0)!==(p[0]>0))continue;const d=hypot((w.p[2]-p[2])/1.6,(w.p[1]-p[1])/1.1);if(d<bd){bd=d;b=w}}
 if(!b){if(L.length>150)L.shift();L.push(b={p:p.slice(),e:0,arm})}const k=e/(b.e+e);b.p[1]+=(p[1]-b.p[1])*k;b.p[2]+=(p[2]-b.p[2])*k;if(k>.4)b.p[0]=p[0];b.e+=e;
 if(b.e>thr){const s=cl(sqrt(c.B*fbOf(c))/7,.5,1.15);tear(hv,o,pt&&hypot(pt[0]-b.p[2],pt[1]-b.p[1])<1.2?[b.p[0],pt[1],pt[0]]:b.p.slice(),D,arm?.85+.35*R():fe?max(rad*1.25,.6+.3*R()):max(rad*1.2,(.62+.5*R())*s),{near,k:he?.8:.12,he,plate:arm,q});b.e=0}}
// 半径 Rd 的一片垮掉。plate 只掉外面那层装甲板；k 烟熏；he 炸开的；n 掉几块
export function tear(hv,o,p,D,Rd,a={}){const c=o.s.c,fb=fbOf(c),dr=c.dr||c.B*.3;Rd=min(Rd,max(.3,.46*(fb+dr)));const near=a.near&&(o.dist??0)<1400;
 if(near)cut(hv,o,p,D,Rd,a);if(a.plate){clear(o,p,Rd*.95,1);hv.put(o,p,Rd,3)}else{clear(o,p,Rd*.8,0);hv.hole(o,p,Rd,a.k??0,0)}
 under(hv,o,p,Rd,a.he?5+R()*4:1.2+R()*1.6,near);if(near){hv.spray(o,p,D,min(1.1,Rd*(a.plate?.5:.85)),a.he?1:0);const w=VA.set(p[0],p[1],p[2]).applyMatrix4(o.m);hv.puff?.(w.x,w.y,w.z,Rd,iron(c))}}
// 小洞并进大口子里，名额让出来
function clear(o,p,r,pl){const n=o.u.uNh,H=o.u.uHl.value,K=o.u.uHk.value;for(let i=n.value-1;i>=0;i--){const h=H[i];if(pl&&K[i]<1.5||K[i]>2.5||h.w>r||hypot(h.x-p[0],h.y-p[1],h.z-p[2])>r+h.w*.3)continue;const j=--n.value;if(i!==j){h.copy(H[j]);K[i]=K[j];o.hm[i]=o.hm[j]}o.hm[j]=null}}
// 垮掉的这一片撑着的东西：小件、挨着的炮跟着掉
export function under(hv,o,p,r,v,near){const st=o.G.st,L=[];for(let i=1;i<st.pt.length;i++){const q=st.pt[i];if(q.tur||q.fix||hv.off(o,i)||q.d>r*(q.gun?6:3.6))continue;const d=hypot(max(0,abs(p[0]-q.c[0])-q.h[0]),max(0,abs(p[1]-q.c[1])-q.h[1]),max(0,abs(p[2]-q.c[2])-q.h[2]));if(d<r*(q.gun?.85:.6)&&hypot(p[1]-q.c[1],p[2]-q.c[2])<r+q.d*.3)L.push(i)}for(const i of L)hv.loose(o,i,p,null,v*(.5+R()*.6),near);if(L.length)hv.sag(o,near)}
// 把那一片从船壳上切下来，断成两三块，各自掉
export function cut(hv,o,p,D,Rd,a={}){const c=o.s.c,st=o.G.st,fe=iron(c),g0=o.G.lod[0].hull;if(!st.span||Rd<.2||!hv.room(Rd*2.2))return;const P=g0.attributes.position.array,M=g0.attributes.aM.array,I=g0.index.array,X=[],lim=Rd*2.1+.12;let ny=0,A=0;
 const chk=t=>{const a=I[t*3],b=I[t*3+1],e=I[t*3+2],id=M[a*4+3];if(id&&id<255)return;for(let j=0;j<3;j++){const u=P[a*3+j],v=P[b*3+j],w=P[e*3+j],m=j===2?lim:Rd*1.35;if(min(u,v,w)>p[j]+m||max(u,v,w)<p[j]-m)return}X.push(a,b,e);if(!id){const ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[e*3]-P[a*3],vy=P[e*3+1]-P[a*3+1],vz=P[e*3+2]-P[a*3+2],y=abs(uz*vx-ux*vz),s=hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);ny+=y;A+=s}};
 st.span(p[2]-lim,p[2]+lim,chk);if(!X.length||A&&ny/A>.75)return;/* 甲板塌进船里，外面看不见掉什么 */for(let t=st.nT;t<I.length/3&&!a.plate;t++)chk(t);
 const ns=fe?Rd>.9?2:1:Rd>.75?3:Rd>.4?2:1,j=()=>(R()-.5)*.3*Rd,S=(ns===1?[[0,0]]:ns===2?[[j(),-.45*Rd],[j(),.45*Rd]]:[[.38*Rd,-.42*Rd+j()],[.30*Rd,.46*Rd+j()],[-.45*Rd,j()]]).map(q=>[p[0],p[1]+q[0],p[2]+q[1]]),sg=p[0]>0?1:-1,t=skin(c,p[1]),ar=PI*Rd*Rd*1.25/ns,ex=D&&D[0]*sg>0,e=o.m.elements;Qt.setFromRotationMatrix(o.m);
 const ix=new T.BufferAttribute(new Uint32Array(X),1),sd=Array.from({length:8},(_,i)=>S[i]?new T.Vector4(S[i][0],S[i][1],S[i][2],1):ZERO),hl=Array.from({length:o.u.uHl.value.length},(_,i)=>i?ZERO:new T.Vector4(p[0],p[1],p[2],Rd)),hk=new Float32Array(hl.length);hk[0]=a.plate?3:min(1,a.k??0);
 for(let i=0;i<ns;i++){if(hv.dead(o,0,...S[i])||!hv.room(Rd*2.2))continue;const th=a.plate?(c.ar?.b||100)*.001:t,V=ar*max(th,.03),m=max(6,ar*(a.plate||fe?th*7800:th*680)),w=VA.set(S[i][0]+sg*(.1+th*.5),S[i][1],S[i][2]).applyMatrix4(o.m),vo=a.he?3+R()*6:ex?2.5+R()*3.5:.7+R()*1.3,vu=a.he?1+R()*4:(R()-.3)*1.2,vz=(S[i][2]-p[2])/Rd*(a.he?3:.8)+(R()-.5);
  const b=body({h:[.1+th*.5,Rd*(ns>2?.42:.7),Rd*(ns>1?.55:.9)],n:[1,2,2],m,V,fl:fe||a.plate?.1:1.5,leak:fe||a.plate?.6:.1,mix:1.2,p:[w.x,w.y,w.z],q:[Qt.x,Qt.y,Qt.z,Qt.w],v:[e[0]*sg*vo+e[4]*vu+e[8]*vz+(o.s.vx||0),e[1]*sg*vo+e[5]*vu+e[9]*vz,e[2]*sg*vo+e[6]*vu+e[10]*vz+(o.s.vz||0)],w:[(R()-.5)*1.5,(R()-.5)*1.2,-sg*(.4+R()*2)*(a.he?2:1)]});
  const g=new T.BufferGeometry;for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);g.setIndex(ix);g.boundingSphere=g0.boundingSphere;const mt=o.mk('H',i);Object.assign(mt.uniforms,{uSd:{value:sd},uNs:{value:ns},uJg:{value:min(.5,Rd*.5)},uHl:{value:hl},uHk:{value:hk},uNh:{value:1},uCk:{value:1}});
  const me=new T.Mesh(g,mt);me.matrixAutoUpdate=false;me.frustumCulled=false;me.renderOrder=2;hv.g.add(me);hv.B.push({b,q:{c:S[i],h:b.h,d:Rd*2},o,L:[me],g,sh:[],ix:1,nd:1})}}
// 撞击：船头从水线一路劈上去。hi 劈到多高 r 口子半宽
export function gash(hv,o,p,D,r,hi,near){const st=o.G.st,c=o.s.c,x0=-D[0]*(c.B+8),n=max(1,Math.round((hi-p[1])/(r*1.1)));tear(hv,o,p,D,r,{near,k:0});for(let i=1;i<=n;i++){const y=p[1]+(hi-p[1])*i/n,q=st.ray(x0,y,p[2],D[0],0,0,(id,X,Y,Z)=>hv.dead(o,id,X,Y,Z));if(q&&!(q[4]&&q[4]<255))tear(hv,o,[q[1],q[2],q[3]],D,r*(1+.25*i/n),{near,k:0})}}
// 烧着的木船：火从甲板往下吃，烧穿的口子越来越大，边上焦黑，撑不住的东西塌下去
export function scorch(hv,o,dt){const s=o.s,c=s.c;if(!(s.fire>.16)||iron(c)||o.br||!o.G.st||s.gone||!dt)return;const F=o.fh??=[],st=o.G.st,mx=c.L>40?8:c.L>20?6:3,near=(o.dist??0)<1400;o.fk=(o.fk??2)-dt*s.fire;
 if(o.fk<0&&F.length<mx){o.fk=4+R()*5;const a=F.length?F[R()*F.length|0]:null,z=cl(a?a.p[2]+(R()<.5?-1:1)*(1.5+R()*c.L*.16):(R()-.5)*c.L*.6,-c.L*.44,c.L*.44),sk=(id,x,y,q)=>id>0||hv.dead(o,id,x,y,q),r=R()<.65?st.ray((R()-.5)*c.B*.6,40,z,0,-1,0,sk):(e=>st.ray(e*(c.B+9),fbOf(c)*(.45+.5*R()),z,-e,0,0,sk))(R()<.5?-1:1);if(r&&r[2]>.2)F.push({p:[r[1],r[2],r[3]],w:.12,m:min((.55+.6*R())*cl(c.B/9,.5,1.2),max(.35,.42*fbOf(c)+.2)),s:0})}
 const H=o.u.uHl.value,K=o.u.uHk.value;for(const f of F){if(f.w>=f.m)continue;f.w+=dt*.022*(.3+s.fire);if(f.w<f.s+.12)continue;f.s=f.w;let i=0;const n=o.u.uNh.value;for(;i<n;i++)if(H[i].x===f.p[0]&&H[i].z===f.p[2]&&K[i]<1.5)break;if(i<n)H[i].w=max(H[i].w,f.w);else hv.put(o,f.p,f.w,1);under(hv,o,f.p,f.w,.6,near);if(near&&R()<.6)hv.spray(o,f.p,[0,-1,0],.12,0)}}
