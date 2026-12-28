// 遭遇战：战场、编成、自动布阵、生成战斗。纯逻辑，不碰画面。
import {KIND,NAT,ERA,nats,kinds} from './data.js';
const {PI,max,min,abs,round,ceil,floor,hypot}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x;
export const MAXU=16;
const FARM={x0:-51.6,x1:6.8,z0:-40,z1:28.8,name:'拉海圣农庄'};
// 每块战场：南北两个部署区（遭遇战），据点（攻防战）；全部落在滑铁卢那块真实地形上
export const FIELDS=[
 {id:'farm',name:'拉海圣农庄',tip:'白墙农庄卡在正中，谁先进去谁占便宜。北边山脊高出一截。',x:10,z:-6,w:620,zs:[[205,390],[-395,-215]],farm:1,pt:{x:-22,z:-6,r:82,name:'拉海圣农庄',farm:1},def:[[36,235],[-250,-48]],att:[[270,460],[-470,-290]]},
 {id:'east',name:'东侧浅谷',tip:'两道缓坡隔着一条谷地，视野开阔，炮兵有好阵地。',x:325,z:-40,w:490,zs:[[170,345],[-425,-255]],pt:{x:325,z:[215,-320],r:70,name:['南坡岗','北坡岗']},def:[[165,340],[-440,-250]],att:[[255,440],[-560,-385]]},
 {id:'west',name:'西山头',tip:'一座平顶山头，全场最高。两边都得往上爬，抢到顶就能往下打。',x:-385,z:-105,w:400,zs:[[140,320],[-510,-335]],pt:{x:-430,z:[-80,-130],r:75,name:['西山头','西山头']},def:[[-115,75],[-285,-95]],att:[[210,390],[-590,-415]]},
 {id:'south',name:'南坡',tip:'南高北低，一路缓缓往上。守南边省力，攻南边吃力。',x:110,z:330,w:540,zs:[[425,595],[25,195]],pt:{x:110,z:[470,170],r:75,name:['坡顶','坡脚']},def:[[405,595],[60,240]],att:[[395,580],[-60,120]]}];
// 地貌和国家各选各的。没选过时，按年代和当年的双方给一个合适的
export const LANDS={eu:'欧洲田野',dry:'干旱地',steppe:'草原',ea:'东亚平野',veld:'南非草坡',mx:'墨西哥高原'};
export const landOf=c=>LANDS[c.land]?c.land:region(c.era||'nap',c.nat)||'eu';
export const region=(e,n)=>{const h=(...k)=>k.some(x=>n?.includes(x)),self=n?.[0]===n?.[1];if(e==='bz'||e==='ia')return h('yi','zw','ji','cu')?'ea':'dry';if(e==='gp'||e==='rr'||e==='re')return h('xn')||h('ha')&&self?'steppe':h('qn','zo','ha')?'ea':h('de')||h('ri')&&(h('ga')||self)||h('ga')?'':'dry';if(h('az','ic'))return'mx';if(h('zu'))return'veld';if(h('qg','jp','qb','bk','jn','mi'))return'ea';if(h('bw'))return'veld';if(h('rs'))return'steppe';if(e==='bx')return self?'veld':'';if(e==='em')return h('tg')?self?'ea':'steppe':h('um')&&!h('mf')?'dry':'';if(e==='hm')return h('sg')?'ea':self&&h('mo')?'steppe':self&&h('cr')?'':'dry';if(e==='lm')return h('mo')?'steppe':h('mg')?h('ot')?'steppe':'ea':self&&h('ot')?'dry':'';return''};
const LN={mx:['高原谷地','高原上的开阔谷地'],dry:['干谷','晒得发白的旱地'],steppe:['草原洼地','一望无边的草原'],veld:['山前草坡','金黄的荒草坡，北边立着平顶山'],ea:['山前平野','群山围着的平野'],'':['林边空地','林子边上的开阔谷地']};
export const land=(F,c)=>{const e=c.era||'nap';const b=landOf(c)==='eu'?'':landOf(c);if(e==='nap'&&!b)return F;const open=!!b||/^(bz|ia|gp|rr|re|em)$/.test(e);if(open){const L=LN[b];return{...F,name:{farm:L[0],east:'东侧浅谷',west:'西山头',south:'南坡'}[F.id],tip:F.id==='farm'?`${L[1]}，北边山脊高出一截，没有房子可躲。`:/^(bz|ia|gp|rr|re|em)$/.test(e)?F.tip.replace('，炮兵有好阵地','，弓弩有好阵地'):F.tip,farm:0,open:1,bio:b,pt:F.pt.farm?{...F.pt,name:'谷口',farm:0}:F.pt}}const n=e==='hm'||e==='lm'?'石墙庄园':'白墙农庄';return F.farm?{...F,name:n,pt:{...F.pt,name:n}}:F};
export const WX={sun:{name:'晴天'},clear:{name:'晴间多云'},dull:{name:'阴天'},mist:{name:'薄雾',sight:290}};
export const PRE={bal:{name:'均衡',w:[.62,.2,.18]},inf:{name:'步兵',w:[.86,.04,.10]},cav:{name:'骑兵',w:[.44,.46,.10]},gun:{name:'炮兵',w:[.55,.10,.35]},rnd:{name:'随机'}};
export const cost=a=>Object.entries(a).reduce((s,[k,n])=>s+KIND[k].cost*n,0),count=a=>Object.values(a).reduce((s,n)=>s+n,0);
export const men=(k,size)=>{const K=KIND[k];return K.cls==='art'?max(2,round(4*size))*6:max(K.big?3:20,round(K.n*size))};
export const total=(a,size)=>Object.entries(a).reduce((s,[k,n])=>s+men(k,size)*n,0);
// 按配方花光资金。步兵先保证主力，再掺精锐和散兵
export function fill(nat,funds,pre='bal',rnd=Math.random,foe,era,no=[],must){const K=kinds(nat,foe,era).filter(k=>!no.includes(k)),by=c=>K.filter(k=>KIND[k].cls===c),A={},P=PRE[pre],W=((pre==='bal'&&(NAT[nat].mixE?.[era]||NAT[nat].mix))||P.w||[.4+rnd()*.45,rnd()*.42,rnd()*.3]).slice();for(const[j,q]of[[1,'cav'],[2,'art']])if(!by(q).length){W[0]+=W[j];W[j]=0}if(!by('inf').length){W[1]+=W[0];W[0]=0}const S=W.reduce((a,b)=>a+b,0);let left=funds;const add=k=>{if(KIND[k].cost>left||count(A)>=MAXU)return false;A[k]=(A[k]||0)+1;left-=KIND[k].cost;return true};for(const k in must||{})for(let q=0;q<must[k];q++)add(k);
 const wt={inf:k=>KIND[k].wv?.[foe]??KIND[k].w??(KIND[k].skirm?.42:KIND[k].cost>850?.38:KIND[k].cost<500?.35:1.25),cav:k=>KIND[k].big?KIND[k].w:1,art:()=>1},spent={};
 for(const[c,w]of[['inf',W[0]],['cav',W[1]],['art',W[2]]]){const B=funds*w/S,L=by(c),n={};let s=0;for(const k in must||{})if(L.includes(k)){n[k]=must[k];s+=KIND[k].cost*must[k]}for(let q=0;q<30;q++){const o=L.filter(k=>s+KIND[k].cost<=B*1.04).map(k=>[wt[c](k)*(P.w?1:.3+rnd()*1.4)/(1+(n[k]||0)),k]).sort((a,b)=>b[0]-a[0])[0];if(!o||!add(o[1]))break;n[o[1]]=(n[o[1]]||0)+1;s+=KIND[o[1]].cost}spent[c]=s}
 for(let q=0;q<9;q++){const o=by('inf').concat(P.w?[]:by('cav')).filter(k=>KIND[k].cost<=left).map(k=>[KIND[k].cost/funds*2+(1/(1+(A[k]||0)))*.5+rnd()*.2,k]).sort((a,b)=>b[0]-a[0])[0];if(!o||!add(o[1]))break}return A}
// ---------- 自动布阵 ----------
// 长枪与火枪间隔着排，枪阵在当中护住两边
const weave=r=>{const P=r.filter(e=>!e.c.range),S=r.filter(e=>e.c.range);if(!P.length||!S.length)return r;const n=r.length,o=[];let p=0,s=0;for(let i=0;i<n;i++)o.push(P[p]&&(!S[s]||(p+.5)/P.length<=(s+.5)/S.length+(P.length<S.length?-.01:.01))?P[p++]:S[s++]);return o};
// 火炮挑看得远的高处排在最前，步兵一到三线，骑兵分两翼，散兵在前，将军居中
export function deploy(W,list,z,home,F,o={}){const S=home>0,f=S?-1:1,dir=S?PI:0,fr=S?z.z0:z.z1,cx=(z.x0+z.x1)/2,wid=z.x1-z.x0,U=[],D=abs(z.z1-z.z0),put=(e,x,d,form)=>U.push([e.k,e.name,e.n,clamp(x,z.x0+6,z.x1-6),clamp(fr-f*d,z.z0+5,z.z1-5),dir,form]);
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
 gen.forEach(e=>put(e,cx+8,d0+min(34,dr*.55),'line'));return U}
// 名仗里两边各是哪几家：番号换成当天到场的
const ALT={jn:'jn_tk',ec:'ec_r',bk:'bk_ch',ic:'ic_hu'};// 同国内战，对面换一面旗
const OWN=['ec_whit','ec_drag','jn_noda','jn_sohe'];
function house(H,k,j){if(!H)return;const K=KIND[k],h=H[k]||(OWN.includes(k)?null:H[K.cls]||(K.cls==='inf'?null:H.inf));if(!h)return;const a=NAT[K.nat].names[k][0].split(' ').slice(1).join(' '),b=h[j%h.length],n=floor(j/h.length)+1,m=a.match(/^(第?)(.*?)(\d+)(.*)$/);return m?`${b} ${m[1]?(K.cls==='cav'?'骑兵':K.label)+'第':m[2]}${n}${m[4]}`:b+' '+a+(n>1?' '+n:'')}
// ---------- 生成战斗 ----------
export const zone=(F,c,i)=>{const z=c.rule==='hold'?(i===c.def?F.def:F.att)[i]:F.zs[i];return{x0:F.x-F.w/2,x1:F.x+F.w/2,z0:z[0],z1:z[1]}};
/* c: {field,rule:'open'|'hold',me:0南|1北,att:'me'|'foe',time,size,wx,nat:[我,敌],army:[我,敌]} */
export function build(W,c){const F=land(FIELDS.find(f=>f.id===c.field)||FIELDS[0],c),me=c.me,own=i=>i===me?0:1,def=c.rule==='hold'?(c.att==='me'?1-me:me):-1,cc={...c,def},P=F.pt,sc={field:F.id,id:'skirm',title:F.name,rule:c.rule,time:(c.time||20)*60,era:c.era||'nap',bio:F.bio,open:F.open,farm:F.open?{x0:9e3,x1:9001,z0:9e3,z1:9001,name:''}:(c.era||'nap')==='nap'&&F.farm!==0?FARM:{...FARM,name:c.era==='hm'||c.era==='lm'?'石墙庄园':'白墙农庄'},near:!!F.farm,wx:c.wx,sight:WX[c.wx]?.sight,sides:[],zones:[0,1].map(i=>zone(F,cc,i)),c:[F.x,F.z]};
 if(def>=0)sc.point={x:P.x,z:Array.isArray(P.z)?P.z[def]:P.z,r:P.r,name:Array.isArray(P.name)?P.name[def]:P.name,def,farm:P.farm};
 const same=c.nat[0]===c.nat[1];
 for(let i=0;i<2;i++){const q=own(i),nat=c.nat[q],N=NAT[nat],home=i?-680:680,L=[];for(const k of N.kinds)for(let j=0;j<(c.army[q][k]||0);j++){const X=house(c.hs?.[q],k,j);if(X){L.push({k,n:men(k,c.size||1),name:X});continue}const P=N.names[k],off=same&&q?ceil(P.length/2):0,b=P[(j+off)%P.length],r=floor(j/P.length);L.push({k,n:men(k,c.size||1),name:(r?b.replace(/ ?(\d)(营|连队)$/,'')+(' '+(r+1)+(KIND[k].cls==='art'?'排':KIND[k].cls==='cav'?'中队':'营')):b)})}
  L.push({k:N.gen[0],n:9,name:c.g?.[q]||N.vs?.[c.nat[1-q]]||N.gen[same&&q?2:1]});const role=def<0?'meet':i===def?'def':'att',U=deploy(W,L,sc.zones[i],home,F,{role,col:role!=='def'&&!!N.col});
  // 守农庄：先派一个营进去
  if(sc.point?.farm&&i===def){const g=U.filter(u=>KIND[u[0]].cls==='inf').sort((a,b)=>(KIND[b[0]].skirm?1:0)-(KIND[a[0]].skirm?1:0)||KIND[b[0]].mor-KIND[a[0]].mor)[0];if(g){g[6]='garrison';g[7]=1}}
  sc.sides.push({name:c.sn?.[q]||(same?(q?'敌方':'我方')+N.name:N.name),nat,home,role,flag:c.fg?.[q]||(same&&q?ALT[nat]:null),css:same&&q?'#8a6420':N.css,rgb:same&&q?[1,.78,.38]:N.rgb,units:U})}
 return sc}
