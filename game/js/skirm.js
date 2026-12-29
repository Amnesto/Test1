// 遭遇战：战场、编成、自动布阵、生成战斗。纯逻辑，不碰画面。
import {nightSee} from './hours.js';
import {KIND,NAT,ERA,FAME,nats,kinds} from './data.js';import {desc,lid} from './maps1.js';import {reach,price,snap} from './tac.js';import {fillW,deployW} from './w1_sk.js';
const {PI,max,min,abs,round,ceil,floor,hypot}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x;
export const MAXU=16;
// ---------- 地图 ----------
// 一张地图就是一整块 1200 米见方的战场，南北各一大块部署区。攻防战里守方围着据点布阵，攻方退后一截
export const mapOf=c=>{const L=FAME[c.era]||[],w=L.find(w=>w.n===c.map)||L[0];return{w,id:lid(w),D:desc(lid(w))}};
// 要紧的院子排在头一个：据点所在的，否则离中线最近的
const forts=(D,P)=>(D.ft||[]).map(f=>({x0:f[0]-f[2]/2,x1:f[0]+f[2]/2,z0:f[1]-f[3]/2,z1:f[1]+f[3]/2,x:f[0],z:f[1],k:f[4],name:f[5]||'院子'})).sort((a,b)=>P?hypot(a.x-P[0],a.z-P[1])-hypot(b.x-P[0],b.z-P[1]):abs(a.z)+abs(a.x-(D.cx||0))*.2-abs(b.z)-abs(b.x-(D.cx||0))*.2);
export const point=(D,def)=>{const s=def===0?1:-1,P=def===0?D.ps:D.pn;if(P)return{x:P[0],z:P[1],r:P[2]||85,name:P[3],farm:(D.ft||[]).some(f=>hypot(f[0]-P[0],f[1]-P[1])<45&&!P[4])?1:0};const f=forts(D).filter(f=>f.z*s>-70)[0];if(f)return{x:f.x,z:f.z,r:82,name:f.name,farm:1};return{x:D.cx||0,z:s*215,r:85,name:def===0?'南边阵地':'北边阵地',farm:0}};
export const zone=(D,c,i)=>{const s=i?-1:1,w=D.zw||540,cx=D.cx||0,x0=max(-585,cx-w),x1=min(585,cx+w),B=(a,b)=>s>0?{x0,x1,z0:a,z1:b}:{x0,x1,z0:-b,z1:-a};const o=D.oz?.[i]||[200,565];if(c.rule!=='hold'||D.ww)return B(o[0],o[1]);const P=point(D,c.def),d=c.def?-1:1,a=clamp(P.z*d-165,-40,230);if(i===c.def)return B(a,min(565,a+355));const g=max(200,min(300,270-a));return B(D.hsz?min(g,D.hsz[1]<0?250:g):g,565)};
export const WX={sun:{name:'晴天'},clear:{name:'晴间多云'},dull:{name:'阴天'},mist:{name:'薄雾',sight:290}};
export const PRE={bal:{name:'均衡',w:[.62,.2,.18]},inf:{name:'步兵',w:[.86,.04,.10]},cav:{name:'骑兵',w:[.44,.46,.10]},gun:{name:'炮兵',w:[.55,.10,.35]},rnd:{name:'随机'}};
export const cost=a=>Object.entries(a).reduce((s,[k,n])=>s+KIND[k].cost*n,0),count=a=>Object.values(a).reduce((s,n)=>s+n,0);
export const men=(k,size)=>{const K=KIND[k];if(K.ww)return K.n;return K.cls==='art'?max(2,round(4*size))*6:max(K.big?3:20,round(K.n*size))};
export const total=(a,size)=>Object.entries(a).reduce((s,[k,n])=>s+men(k,size)*n,0);
// 按配方花光资金。步兵先保证主力，再掺精锐和散兵
export function fill(nat,funds,pre='bal',rnd=Math.random,foe,era,no=[],must){if(NAT[nat].ww)return fillW(nat,funds,pre,rnd,foe,era,no,must);const K=kinds(nat,foe,era).filter(k=>!no.includes(k)),by=c=>K.filter(k=>KIND[k].cls===c),A={},P=PRE[pre],W=((pre==='bal'&&(NAT[nat].mixE?.[era]||NAT[nat].mix))||P.w||[.4+rnd()*.45,rnd()*.42,rnd()*.3]).slice();for(const[j,q]of[[1,'cav'],[2,'art']])if(!by(q).length){W[0]+=W[j];W[j]=0}if(!by('inf').length){W[1]+=W[0];W[0]=0}const S=W.reduce((a,b)=>a+b,0);let left=funds;const add=k=>{if(KIND[k].cost>left||count(A)>=MAXU)return false;A[k]=(A[k]||0)+1;left-=KIND[k].cost;return true};for(const k in must||{})for(let q=0;q<must[k];q++)add(k);
 const wt={inf:k=>KIND[k].wv?.[foe]??KIND[k].w??(KIND[k].skirm?.42:KIND[k].cost>850?.38:KIND[k].cost<500?.35:1.25),cav:k=>KIND[k].big?KIND[k].w:1,art:()=>1},spent={};
 for(const[c,w]of[['inf',W[0]],['cav',W[1]],['art',W[2]]]){const B=funds*w/S,L=by(c),n={};let s=0;for(const k in must||{})if(L.includes(k)){n[k]=must[k];s+=KIND[k].cost*must[k]}for(let q=0;q<30;q++){const o=L.filter(k=>s+KIND[k].cost<=B*1.04).map(k=>[wt[c](k)*(P.w?1:.3+rnd()*1.4)/(1+(n[k]||0)),k]).sort((a,b)=>b[0]-a[0])[0];if(!o||!add(o[1]))break;n[o[1]]=(n[o[1]]||0)+1;s+=KIND[o[1]].cost}spent[c]=s}
 for(let q=0;q<9;q++){const o=by('inf').concat(P.w?[]:by('cav')).filter(k=>KIND[k].cost<=left).map(k=>[KIND[k].cost/funds*2+(1/(1+(A[k]||0)))*.5+rnd()*.2,k]).sort((a,b)=>b[0]-a[0])[0];if(!o||!add(o[1]))break}return A}
// ---------- 自动布阵 ----------
// 长枪与火枪间隔着排，枪阵在当中护住两边
const weave=r=>{const P=r.filter(e=>!e.c.range),S=r.filter(e=>e.c.range);if(!P.length||!S.length)return r;const n=r.length,o=[];let p=0,s=0;for(let i=0;i<n;i++)o.push(P[p]&&(!S[s]||(p+.5)/P.length<=(s+.5)/S.length+(P.length<S.length?-.01:.01))?P[p++]:S[s++]);return o};
// 火炮挑看得远的高处排在最前，步兵一到三线，骑兵分两翼，散兵在前，将军居中
export function deploy(W,list,z,home,F,o={}){const Z=z;z={...z,x0:max(z.x0,(o.cx||0)-(o.w||290)),x1:min(z.x1,(o.cx||0)+(o.w||290))};const S=home>0,f=S?-1:1,dir=S?PI:0,fr=S?z.z0:z.z1,cx=(z.x0+z.x1)/2,wid=z.x1-z.x0,U=[],D=abs(z.z1-z.z0),put=(e,x,d,form)=>U.push([e.k,e.name,e.n,clamp(x,z.x0+6,z.x1-6),clamp(fr-f*d,z.z0+5,z.z1-5),dir,form]);
 const L=list.map(e=>({...e,c:KIND[e.k]})),cls=q=>L.filter(e=>q(e.c)),art=cls(c=>c.cls==='art'),van=cls(c=>c.big==='ele'||c.scy),cav=cls(c=>c.cls==='cav'&&!(c.big==='ele'||c.scy)).sort((a,b)=>(a.c.spd||1)-(b.c.spd||1)),isSk=c=>c.skirm===1&&(c.range>150||c.proj),sk=cls(c=>c.cls==='inf'&&isSk(c)),foot=cls(c=>c.cls==='inf'&&!isSk(c)),deep=foot.some(e=>!e.c.range),gen=cls(c=>c.cls==='gen');
 const lw=e=>ceil(e.n/e.c.ranks)*.78,eq=(x,d)=>{let h=W.y(x,fr-f*d);let s=h*.8;for(const q of[-120,0,120])for(const r of[250,400])if(W.los(x,fr-f*d,1.6,clamp(x+q,-600,600),fr+f*r,1.6))s+=1.2;return s-abs(x-cx)*.006};
 // 守方可以整体后撤到更好的棱线
 let sh=0;if(o.role==='def'){let b=-1e9;for(let s=0;s<=max(0,D-135);s+=9){let v=0;for(let i=0;i<9;i++)v+=eq(z.x0+wid*(i+.5)/9,8+s);v-=s*.045;if(v>b){b=v;sh=s}}}
 const slots=[];art.sort((a,b)=>b.c.range-a.c.range);for(const e of art){const w=e.n/6*13;let b=-1e9,bx=cx;for(let x=z.x0+w/2;x<=z.x1-w/2+.1;x+=8){if(slots.some(q=>abs(q[0]-x)<(q[1]+w)/2+9))continue;let s=eq(x,8+sh);if(slots.length)s-=max(0,90-min(...slots.map(q=>abs(q[0]-x))))*.02;if(s>b){b=s;bx=x}}if(b>-1e8){slots.push([bx,w]);put(e,bx,8+sh,'battery')}else put(e,cx,30+sh,'battery')}
 const col=o.col,pit=e=>deep?max(lw(e),14)+8:max(lw(e),24)+13,cavN=cav.length,wing=cavN?min(wid*.2,70):0,W1=wid-(foot.length>5?wing*1.2:wing*2);
 // 步兵：老近卫和便宜的后备军放后面，其余一线
 const ord=foot.slice().sort((a,b)=>(a.c.cost>1100||a.c.mor<70?1:0)-(b.c.cost>1100||b.c.mor<70?1:0)),tot=ord.reduce((s,e)=>s+pit(e),0);if(deep)ord.splice(0,ord.length,...weave(ord));let rows=max(ord.length>=5?2:1,ceil(tot/W1));const cap=tot/rows*(rows>1?(deep?1.3:1.22):1.01),R=[[]];let a=0;for(const e of ord){if(a+pit(e)>max(cap,pit(e)*1.01)&&R[R.length-1].length&&R.length<4){R.push([]);a=0}R[R.length-1].push(e);a+=pit(e)}
 const vw=e=>e.n*(e.c.big==='ele'?7:5.4)+10,VW=van.reduce((s,e)=>s+vw(e),0),VB=[];{const k=min(1,(wid-10)/max(1,VW));let x=cx-VW*k/2;for(const e of van.sort((a,b)=>(a.c.scy||0)-(b.c.scy||0))){const w=vw(e)*k;put(e,x+w/2,6+sh,'line');VB.push([x+w/2,w/2]);x+=w}}
 const d0=(art.length?40:16)+(van.length?13:0)+sh,dr=min(62,(D-d0-24)/max(1,R.length+.6));R.forEach((r,j)=>{const t=r.reduce((s,e)=>s+pit(e),0);let x=cx-t/2;const L2=deep?weave(r):r.length>2?[...r.filter((_,i)=>i%2).reverse(),...r.filter((_,i)=>i%2===0)]:r;for(const e of L2){put(e,x+pit(e)/2,d0+j*dr+(deep&&!e.c.range?7:0),(col||j>1)&&!e.c.nosq?'column':'line');x+=pit(e)}});
 const busy=[slots.map(q=>[q[0],q[1]/2]).concat(VB),[]];sk.forEach((e,i)=>{const h=ceil(e.n/2)*1.3+3,X=cx+(i-(sk.length-1)/2)*min(150,wid*.8/max(1,sk.length));let b=null,bs=1e9;for(let r=0;r<2;r++)for(let x=z.x0+h;x<=z.x1-h+.1;x+=6){if(busy[r].some(q=>abs(q[0]-x)<q[1]+h))continue;const s=abs(x-X)+r*70;if(s<bs){bs=s;b=[r,x]}}if(b){busy[b[0]].push([b[1],h]);put(e,b[1],[4,24][b[0]]+sh,'skirm')}else put(e,X,d0+R.length*dr,'line')});
 cav.forEach((e,i)=>{const s=i%2?1:-1,k=i>>1,per=max(1,ceil(cavN/4)),c=k/2|0;put(e,cx+s*(wid/2-(cav.some(e=>e.c.big)?30:26)-(k%2)*0-c*(cav.some(e=>e.c.big)?60:52)),d0+22+(k%2)*42,'line')});
 gen.forEach(e=>put(e,cx+8,d0+min(34,dr*.55),'line'));return W.gc?seat(W,U,Z,o.ok):U}
// 按地形落位：不站在水里、屋里、院墙上；炮和车不进林子，大队步兵尽量不进；互不重叠
const box=(k,n,form)=>{const K=KIND[k];if(K.cls==='art')return[n/6*6.5,5,3];if(K.big)return[n*(K.big==='ele'?3.5:2.7),5,K.big==='ele'?4:5];if(K.cls==='gen')return[4.5,3,K.walk?0:2];if(K.cls==='cav')return[ceil(n/2)*.78,4,2];if(form==='skirm')return[ceil(n/2)*1.3,6,1];if(form==='column')return[7,ceil(n/16)*.6+2,0];return[ceil(n/K.ranks)*.39,K.ranks*.55+1,0]};
export function seat(W,U,z,ok){const D=[],out=U.map(()=>null),ord=U.map((_,i)=>i).sort((a,b)=>(KIND[U[b][0]].cls==='art')-(KIND[U[a][0]].cls==='art'));for(const i of ord){const u=U[i];if(u[6]==='garrison'){out[i]=u;continue}const[w,d,k]=box(u[0],u[2],u[6]),K=KIND[u[0]];let b=null,bs=1e9;for(let r=0;r<=190&&(!b||r*.05<bs);r+=10){const m=max(1,round(r*6.28/20));for(let q=0;q<m;q++){const a=q/m*6.283+.3,x=u[3]+Math.sin(a)*r,Z=u[4]+Math.cos(a)*r;if(x-min(w,60)*.7<z.x0||x+min(w,60)*.7>z.x1||Z<z.z0+4||Z>z.z1-4||!ok(x,Z))continue;let s=r*.05,bad=0;for(const e of[-1,-.6,-.2,.2,.6,1])for(const g of[-1,1]){const X=x+e*w,Y=Z+g*d,p=price(W,X,Y,k),c=W.at(X,Y);if(p>1e8)bad+=k===3||K.big?1:.7;else if(c===1&&k!==1)bad+=.22;else if(c===3||c===5)bad+=.5;else if(c===10||c===15||c===9)bad+=.18}s+=bad*2.2;for(const o of D)if(abs(o[0]-x)<o[2]+w+2&&abs(o[1]-Z)<o[3]+d+2)s+=9;if(s<bs){bs=s;b=[x,Z]}}}if(!b){const p=snap(W,u[3],u[4],k);b=p}D.push([b[0],b[1],w,d]);const v=u.slice();v[3]=b[0];v[4]=b[1];out[i]=v}return out}
// 名仗里两边各是哪几家：番号换成当天到场的
const ALT={jn:'jn_tk',ec:'ec_r',bk:'bk_ch',ic:'ic_hu'};// 同国内战，对面换一面旗
const OWN=['ec_whit','ec_drag','jn_noda','jn_sohe'];
function house(H,k,j){if(!H)return;const K=KIND[k],h=H[k]||(OWN.includes(k)?null:H[K.cls]||(K.cls==='inf'?null:H.inf));if(!h)return;const a=NAT[K.nat].names[k][0].split(' ').slice(1).join(' '),b=h[j%h.length],n=floor(j/h.length)+1,m=a.match(/^(第?)(.*?)(\d+)(.*)$/);return m?`${b} ${m[1]?(K.cls==='cav'?'骑兵':K.label)+'第':m[2]}${n}${m[4]}`:b+' '+a+(n>1?' '+n:'')}
// ---------- 生成战斗 ----------
/* c: {map,rule:'open'|'hold',me:0南|1北,att:'me'|'foe',time,size,wx,nat:[我,敌],army:[我,敌]}；W 是那张地图的地形 */
export function build(W,c){const{w,D}=mapOf(c),me=c.me,own=i=>i===me?0:1,def=c.rule==='hold'?(c.att==='me'?1-me:me):-1,cc={...c,def},P=def>=0?point(D,def):null,F=forts(D,P&&[P.x,P.z]),sc={field:lid(w),map:lid(w),id:'skirm',title:w.n,rule:c.rule,time:(c.time||20)*60,era:c.era||'nap',farm:F[0]||{x0:9e3,x1:9001,z0:9e3,z1:9001,name:''},forts:F.length?F:null,open:!F.length,near:F.length>0&&def<0&&abs(F[0].z)<=150,wx:c.wx,tod:c.tod||'noon',nt:c.tod==='night',sight:c.tod==='night'?nightSee(c.wx):WX[c.wx]?.sight,sides:[],zones:[0,1].map(i=>zone(D,cc,i)),c:[D.cx||0,0]};
 if(P)sc.point={...P,def};const Z=sc.zones,ok=[0,1].map(i=>{const o=Z[1-i];return reach(W,D.cx||0,(o.z0+o.z1)/2).has});
 const same=c.nat[0]===c.nat[1];
 for(let i=0;i<2;i++){const q=own(i),nat=c.nat[q],N=NAT[nat],home=i?-680:680,L=[];for(const k of N.kinds)for(let j=0;j<(c.army[q][k]||0);j++){const X=house(c.hs?.[q],k,j);if(X){L.push({k,n:men(k,c.size||1),name:X});continue}const P=N.names[k],off=same&&q?ceil(P.length/2):0,b=P[(j+off)%P.length],r=floor(j/P.length);L.push({k,n:men(k,c.size||1),name:(r?b.replace(/ ?(\d)(营|连队)$/,'')+(' '+(r+1)+(KIND[k].cls==='art'?'排':KIND[k].cls==='cav'?'中队':'营')):b)})}
  L.push({k:N.gen[0],n:N.ww?6:9,name:c.g?.[q]||N.vs?.[c.nat[1-q]]||N.gen[same&&q?2:1]});const role=def<0?'meet':i===def?'def':'att',U=(N.ww?deployW:deploy)(W,L,sc.zones[i],home,D,{role,cx:def===i?clamp(P.x*.6+(D.cx||0)*.4,-260,260):D.cx||0,col:role!=='def'&&!!N.col,ok:ok[i]});
  // 守农庄：先派一个营进去
  if(sc.point?.farm&&i===def){const g=U.filter(u=>KIND[u[0]].cls==='inf').sort((a,b)=>(KIND[b[0]].skirm?1:0)-(KIND[a[0]].skirm?1:0)||KIND[b[0]].mor-KIND[a[0]].mor)[0];if(g){g[6]='garrison';g[7]=1}}
  sc.sides.push({name:c.sn?.[q]||(same?(q?'敌方':'我方')+N.name:N.name),nat,home,role,flag:c.fg?.[q]||(same&&q?ALT[nat]:null),css:same&&q?'#8a6420':N.css,rgb:same&&q?[1,.78,.38]:N.rgb,units:U})}
 return sc}
