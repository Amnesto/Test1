// 二战海战里的舰载机：甲板起降、编队、俯冲投弹、放鱼雷、战斗机缠斗；各舰的高射炮；炸弹对船的伤害。
// 每架飞机都是单独飞的：有位置、航向、俯仰、坡度，按自己的转弯半径转。单位米、秒；速度比真实快 AV 倍，好跟上两倍速的船
import {hole,vital,deckH} from './nv_dmg.js';
import {gird} from './nv_brk.js';import * as DK from './nv_deck.js';import {deckOf} from './nv_deck.js';export {deckOf};
const {sin,cos,min,max,abs,hypot,PI,atan2,sqrt,exp,sign,pow}=Math,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},cl=(x,a,b)=>x<a?a:x>b?b:x;
export const AV=1.6;const KT=.5144*AV;
// dm 翼展、机长、折翼后多宽、折法；kt 巡航 mx 全速 tn 每秒最多转多少弧度 hp 挨得住多少 gun 火力；w 炸弹公斤 pen 穿甲（和 c.ar.d 同一把尺） bs 命中底数；tk 鱼雷航速（节）wh 装药系数 ds 投放距离 tq 好使的比例；bg 后座机枪
export const AC={
 swf:{dm:[13.9,10.9,5.3,1],n:'“剑鱼”鱼雷机',s:'剑鱼',r:'t',kt:88,mx:100,tn:.60,hp:.75,gun:0,bg:.35,tk:36,wh:.80,ds:850,tq:.86,nt:1},
 ful:{dm:[14.1,12.2,5.5,1],n:'“管鸥”战斗机',s:'管鸥',r:'f',kt:160,mx:222,tn:.42,hp:1.15,gun:.85},
 f4f:{dm:[11.6,8.8,4.4,1],n:'F4F“野猫”战斗机',s:'野猫',r:'f',kt:165,mx:268,tn:.46,hp:1.35,gun:1.1},
 f6f:{dm:[13.1,10.2,4.9,1],n:'F6F“地狱猫”战斗机',s:'地狱猫',r:'f',kt:175,mx:316,tn:.50,hp:1.75,gun:1.45},
 sbd:{dm:[12.7,10.1,12.7,0],n:'SBD“无畏”俯冲轰炸机',s:'无畏',r:'d',kt:148,mx:205,tn:.36,hp:1.15,gun:.3,bg:.7,w:454,pen:240,bs:.31},
 tbf:{dm:[16.5,12.2,5.8,1],n:'TBF“复仇者”鱼雷机',s:'复仇者',r:'t',kt:145,mx:215,tn:.32,hp:1.35,gun:.2,bg:.75,tk:33.5,wh:1.0,ds:900,tq:.82},
 cor:{dm:[12.1,10.2,5.4,2],n:'“海盗”II 战斗机',s:'海盗',r:'f',kt:182,mx:348,tn:.47,hp:1.6,gun:1.45},
 bar:{dm:[15,12.1,5.7,1],n:'“梭鱼”鱼雷轰炸机',s:'梭鱼',r:'t',kt:150,mx:198,tn:.34,hp:1.05,gun:0,bg:.3,tk:40,wh:.95,ds:880,tq:.86,nt:1},
 a6m:{dm:[12,9.1,11,2],n:'零式舰上战斗机',s:'零战',r:'f',kt:170,mx:280,tn:.58,hp:.70,gun:1.25},
 d3a:{dm:[14.4,10.2,10.9,2],n:'九九式舰上爆击机',s:'九九舰爆',r:'d',kt:150,mx:200,tn:.42,hp:.80,gun:.2,bg:.4,w:250,pen:125,bs:.29},
 b5n:{dm:[15.5,10.3,7.3,2],n:'九七式舰上攻击机',s:'九七舰攻',r:'t',kt:142,mx:194,tn:.34,hp:.80,gun:0,bg:.4,tk:42,wh:.95,ds:900,tq:.94}};
const NMR={f:'战斗机',d:'俯冲轰炸机',t:'鱼雷机'};
const live=s=>!s.gone&&!s.sink&&!s.struck&&!s.fled&&s.water<1;
const bb=c=>(c.ar?.b||0)>=480&&!c.cv,mini=c=>c.mas||c.L<60;
export const night=S=>{const h=S.sc.map?.T;return h!=null&&(h<4.5||h>20)};
export function init(S){S.air=[];S.bmb=[];S.pn_=0;S.fn_=0;for(const s of S.ships)if(s.c.cv){const w=s.wg={k:{},q:[],wt:[],re:[],mode:'L',bz:0,shut:0,hits:0,dead:0,auto:true,n0:0,lost:0,t0:S.t+8+30*S.R(),cp:0,side:s.id&1?1:-1};for(const r of['f','d','t']){const v=s.c.cv[r];if(v){w.k[r]={k:v[0],n:v[1],n0:v[1]};w.n0+=v[1]}}DK.init(S,s,AC,night(S))}S.hasAir=S.ships.some(s=>s.wg)}
const FLY=p=>p.st!=='q'&&p.st!=='run'&&p.st!=='gone';
// 这一边还剩多少飞机：机库里的加天上的
export const left=(S,k)=>{let n=0;for(const s of S.ships)if(s.side===k&&s.wg&&live(s))n+=aboard(s);for(const F of S.air)if(F.side===k)n+=F.pl.length;return n};
export const aboard=s=>{let n=0;for(const r in s.wg.k)n+=s.wg.k[r].n;for(const q of s.wg.re)n+=q.n;return n};
const world=(s,lx,lz)=>{const c=cos(s.h),n=sin(s.h);return[s.x+lx*c+lz*n,s.z-lx*n+lz*c]};
// ---------- 编队里的位置 ----------
const SEC=[[0,0],[-62,-48],[62,-48],[0,-96],[-124,-96],[124,-96]];
function slot(F,i){if(F.fm==='trail')return[(i%2?1:-1)*9,-i*92,i*4];if(F.r==='f'){const q=i>>1,m=i&1,e=q%2?1:-1,k=(q+1)>>1;return[e*k*58+m*e*22,-k*34-m*26,k*8+m*6]}const s=SEC[(i/3|0)%6],k=i%3;return[s[0]+(k===1?-19:k===2?19:0),s[1]-(k?16:0),(i/3|0)*7+(k?2:0)]}
// ---------- 出动 ----------
function form(S,s,r,n,o){const w=s.wg,q=w.k[r];n=min(n,q?.n||0);if(n<=0)return null;q.n-=n;const A=AC[q.k],F={id:++S.fn_,s:s.id,side:s.side,r,k:q.k,A,st:'q',pl:[],T:null,fm:'',x:s.x,z:s.z,y:0,h:s.h,v:A.kt*KT,t0:S.t,sg:S.R()<.5?1:-1,...o};for(let i=0;i<n;i++)F.pl.push({id:++S.pn_,i,k:q.k,A,F,st:'q',x:s.x,y:0,z:s.z,h:s.h,p:0,r:0,v:0,px:s.x,py:0,pz:s.z,ph:s.h,pp:0,pr:0,hp:A.hp,am:12,ld:r!=='f',sd:S.R(),dm:0});S.air.push(F);w.q.push(F);return F}
// 挑谁：航母优先，其次大舰；已经挨打的更想补刀，已经有人去打的分散一点
export function choose(S,s){let b=null,bv=0;const nt=night(S);for(const e of S.ships){if(e.side===s.side||!S.ok(e)||e.c.sub||mini(e.c)||e.dive)continue;const d=hypot(e.x-s.x,e.z-s.z);let v=e.wg?(e.wg.dead?1.0:3.2):bb(e.c)?1.7:e.c.L>150?.95:.30;v*=(e.hp<e.hp0*.4?1.25:1)/(1+d/26000)*(.8+.4*S.R());let on=0;for(const F of S.air)if(F.T===e.id&&F.side===s.side&&F.r!=='f'&&F.s!==s.id)on++;v/=1+.30*on;if(v>bv){bv=v;b=e}}return b}
export function strike(S,s,T,all){const w=s.wg,o={T:T.id};let n=0;const nt=night(S),ok=r=>w.k[r]&&(!nt||AC[w.k[r].k].nt);const k0=left(S,1-s.side)>6?4:0,z=DK.size(s,nt,k0),d=ok('d')?form(S,s,'d',z.d,o):null,t=ok('t')?form(S,s,'t',z.t,o):null;const m=t||d;if(!m)return 0;n=(d?.pl.length||0)+(t?.pl.length||0);if(ok('f')&&z.f>1){const F=form(S,s,'f',z.f,{esc:m.id});if(F){w.q.pop();w.q.splice(w.q.indexOf(m),0,F)}}w.st=S.t;S.say({k:'msg',s:`${s.nh}放飞${[d&&`${d.pl.length} 架${d.A.s}`,t&&`${t.pl.length} 架${t.A.s}`].filter(Boolean).join('、')}，去打${T.nh}`,u:s.id,side:s.side});s.act=S.t;return n}
// 召回：还没动手的掉头回来，甲板上排着队的退回机库
export function recall(S,s){let n=0;const w=s.wg;for(const F of S.air)if(F.s===s.id&&!F.cap&&F.st!=='back'){F.st='back';for(const p of F.pl){if(p.st==='q'){p.st='gone';w.k[F.r].n++}else if(p.st==='fly'||p.st==='way'||p.st==='aim'){p.st='home';n++}else if(p.st!=='gone')n++}}w.q=w.q.filter(F=>F.cap);return n}
// 点名去打谁：已经在路上的机群改道，还没回来的装好弹再去
export function aimAt(S,s,T){const w=s.wg;let n=0;for(const F of S.air)if(F.s===s.id&&!F.cap&&!F.esc&&F.T!=null&&(F.st==='q'||F.st==='up'||F.st==='out')&&F.fm!=='trail'){F.T=T.id;n++}w.tg=n&&!w.auto?null:T.id;return n}
function plan(S,s){const w=s.wg;if(!live(s)||w.dead||w.shut>S.t||S.t<w.t0||abs(s.list)>=.12)return;const foe=left(S,1-s.side),nt=night(S);
 /* 舰队上空一直留几架战斗机 */if(foe>0&&w.k.f&&!nt&&w.wt.length<4){let up=0;for(const F of S.air)if(F.s===s.id&&F.cap)up+=F.pl.length;const want=min(8,Math.round(w.k.f.n0*.34));if(up<want*.5&&w.k.f.n>=2&&!w.q.some(F=>F.cap))form(S,s,'f',want-up,{cap:1})}
 if(!w.auto&&w.tg==null)return;const rd=(w.k.d?.n||0)+(w.k.t?.n||0),re=w.re.reduce((a,q)=>a+(q.r!=='f'?q.n:0),0);if(!rd||w.q.some(F=>!F.cap))return;{/* 头一波刚走，机库里还有整队的：接着放第二波 */const O=S.air.filter(F=>F.s===s.id&&!F.cap&&F.st!=='back'&&F.r!=='f');if(O.length&&!(rd>=8&&S.t-(w.st||0)<200&&(w.wv||0)<1&&O.every(F=>F.st!=='q')&&w.tg==null))return;w.wv=O.length?(w.wv||0)+1:0}if(w.tg==null&&rd<min(12,.55*(rd+re)))return;/* 先收后放：天上还有自己人等着降落，就不把甲板占住 */if(w.wt.length||S.air.some(F=>F.s===s.id&&F.st==='back'&&F.pl.some(p=>p.st==='gate'||p.st==='glide'||p.st==='roll'||p.st==='home'&&hypot(p.x-s.x,p.z-s.z)<9000)))return;
 let T=w.tg!=null?S.ships[w.tg]:null;if(T&&!S.ok(T)){w.tg=null;T=null;if(!w.auto)return}T??=choose(S,s);if(!T)return;strike(S,s,T);if(!w.auto)w.tg=null}
// ---------- 甲板 ----------
function deck(S,s,dt){const w=s.wg,D=deckOf(s.c),up=live(s)&&!w.dead&&w.shut<=S.t&&abs(s.list)<.12;/* 加油装弹 */for(let i=w.re.length-1;i>=0;i--){const q=w.re[i];if(q.t<=S.t){w.k[q.r].n+=q.n;w.re.splice(i,1)}}
 if(!live(s)||w.dead||abs(s.list)>=.12){/* 起不来了：排着队的退回机库 */for(const F of w.q){for(const p of F.pl)if(p.st==='q'){p.st='gone';if(live(s))w.k[F.r].n++}}w.q.length=0;if(!live(s)){for(const p of w.wt)if(p.st!=='gone')p.hm=null;w.wt.length=0}}
 DK.step(S,s,dt,up,night(S))}
// ---------- 飞行 ----------
// 朝一个点飞：航向、俯仰各按自己的速率变，转弯时压坡度
function fly(p,X,Y,Z,V,dt,o={}){const A=p.A,dx=X-p.x,dz=Z-p.z,d=hypot(dx,dz)||1;let e=wrap((o.h??atan2(dx,dz))-p.h);/* 目标正在身后时认准一边转 */if(abs(e)>2.6)e=(p.ts??=e<0?-1:1)*abs(e);else if(abs(e)<1.2)p.ts=null;const W=A.tn*(o.g||1)*(p.dm?.8:1),w=cl(e*1.5,-W,W);p.w=(p.w||0)+(w-(p.w||0))*min(1,dt*2.2);p.h=wrap(p.h+p.w*dt);const lim=o.cl||.34,ph=cl(o.p??atan2(Y-p.y,max(60,d)),-(o.dv||.5),lim);p.p+=cl(ph-p.p,-(o.pr||.45)*dt,(o.pr||.45)*dt);p.v+=cl(V-p.v,-26*dt,22*dt);const c=cos(p.p)*p.v*dt;p.x+=sin(p.h)*c;p.z+=cos(p.h)*c;p.y+=sin(p.p)*p.v*dt;if(p.y<9&&!o.lo){p.y=9;p.p=max(p.p,.02)}p.r+=(cl(-p.w*2.3,-1.25,1.25)-p.r)*min(1,dt*2.6);return d}
function flight(S,F,dt){const A=F.A,s=S.ships[F.s],R=S.t,C=A.kt*KT;let T=F.T!=null?S.ships[F.T]:null;const air=F.pl.filter(p=>p.st==='fly'||p.st==='form');
 if(F.st==='up'){/* 在母舰上空盘旋等齐 */F.oa=(F.oa??s.h)+F.sg*dt*C/900;const r=900,cx=s.x,cz=s.z;F.x=cx+sin(F.oa)*r;F.z=cz+cos(F.oa)*r;F.h=wrap(F.oa+F.sg*PI/2);F.y=F.y||(F.cap?620:F.r==='t'?300:F.r==='d'?520:620);F.v=C;const q=F.pl.some(p=>p.st==='q'||p.st==='run');if(!q){F.rdy??=S.t+(F.pl.length>3?9:4);if(S.t>=F.rdy)F.st=F.cap?'cap':F.esc?'esc':'out'}}
 else if(F.st==='out'){if(!T||!S.ok(T)&&!(T.struck&&!T.sink&&!T.gone)){T=null;let bd=9000;for(const e of S.ships)if(e.side!==F.side&&S.ok(e)&&!e.c.sub&&!mini(e.c)){const d=hypot(e.x-F.x,e.z-F.z)/(bb(e.c)||e.wg?1.8:1);if(d<bd){bd=d;T=e}}if(T)F.T=T.id;else{F.st='back';for(const p of F.pl)if(p.st==='fly')p.st='home';return}}
  const dx=T.x-F.x,dz=T.z-F.z,d=hypot(dx,dz),t=d/C,X=T.x+(T.vx||0)*t,Z=T.z+(T.vz||0)*t;let tx=X,tz=Z;const alt=F.r==='d'?900:d>7500?300:120;if(F.r==='t'&&d<6200){/* 分成两拨，从船头两侧夹过来 */F.st='run';for(const p of F.pl){p.g=F.pl.length>3?(p.i%6<3?1:-1):F.sg;if(p.st==='fly'){p.st='way'}}F.att=S.t}if(F.r==='d'&&d<4600&&F.fm!=='trail'){F.fm='trail';F.att=S.t}
  const e=wrap(atan2(tx-F.x,tz-F.z)-F.h),W=A.tn*.45;F.h=wrap(F.h+cl(e*.8,-W,W)*dt);F.v=C;F.x+=sin(F.h)*C*dt;F.z+=cos(F.h)*C*dt;F.y+=cl(alt-F.y,-14*dt,9*dt)}
 else if(F.st==='run'){if(!F.pl.some(p=>p.st==='way'||p.st==='aim'))F.st='back'}
 else if(F.st==='esc'){const E=S.air.find(q=>q.id===F.esc);if(!E||E.st==='back'||!E.pl.length){F.st='back';for(const p of F.pl)if(p.st==='fly')p.st='home'}else{const e=E.pl.find(p=>p.st==='fly'||p.st==='way'||p.st==='aim')||E,X=e.x+sin(R*.10+F.id)*260,Z=e.z+cos(R*.13+F.id)*260,a=atan2(X-F.x,Z-F.z),d=hypot(X-F.x,Z-F.z),W=A.tn*.6;F.h=wrap(F.h+cl(wrap(a-F.h)*.9,-W,W)*dt);F.v=min(A.mx*KT*.9,E.v+d*.05);F.x+=sin(F.h)*F.v*dt;F.z+=cos(F.h)*F.v*dt;F.y+=cl(max(160,e.y+150)-F.y,-14*dt,10*dt)}}
 else if(F.st==='cap'){/* 巡逻：绕着母舰转大圈 */const c=live(s)?s:S.ships.find(q=>q.side===F.side&&q.wg&&live(q));if(!c||S.t-F.t0>420+F.id%5*22||S.over){F.st='back';for(const p of F.pl)if(p.st==='fly')p.st='home'}else{F.oa=(F.oa??0)+F.sg*dt*C/1900;F.x=c.x+sin(F.oa)*1900;F.z=c.z+cos(F.oa)*1900;F.h=wrap(F.oa+F.sg*PI/2);F.v=C;F.y+=cl(820-F.y,-10*dt,8*dt)}}
 for(const p of F.pl)plane(S,F,p,dt,T,s)}
const bearT=(p,T,v)=>{let t=hypot(T.x-p.x,T.z-p.z)/v,X=T.x,Z=T.z;for(let i=0;i<3;i++){X=T.x+(T.vx||0)*t;Z=T.z+(T.vz||0)*t;t=hypot(X-p.x,Z-p.z)/v}return[X,Z,t]};
function plane(S,F,p,dt,T,s){p.px=p.x;p.py=p.y;p.pz=p.z;p.ph=p.h;p.pp=p.p;p.pr=p.r;const A=p.A,C=A.kt*KT,R=S.t;
 switch(p.st){
 case'q':case'gone':return;
 case'run':{/* 在甲板上滑跑：位置跟着船走。甲板风大，相对甲板不用跑多快就够离地了 */const D=deckOf(s.c),V=max(20,54-max(0,s.v)),a=min(15,V*V/(2*max(30,D.z1-4-(p.lz0??p.lz))));p.lv+=a*dt;p.lz+=p.lv*dt;p.lx*=exp(-dt*.8);const[x,z]=world(s,p.lx,p.lz);p.x=x;p.z=z;p.y=D.y+(s.y_||0);p.h=s.h;p.p=0;p.r=0;p.v=p.lv+max(0,s.v);p.gd=1;if(!live(s)){p.st='gone';return}if(p.lz>D.z1-2){p.st='fly';p.p=-.015;p.off=R;p.tn_=p.i&1?-.10:.10;p.v=max(p.v,46)}return}
 case'fly':{if(p.gd>0)p.gd=max(0,p.gd-dt*.22);if(p.off>R-5){/* 离舰先往前爬一段，稍微偏开，把螺旋桨的气流让给后面的 */const h=p.h+(R-p.off>1?p.tn_||0:0);fly(p,p.x+sin(h)*600,p.y+(R-p.off<.8?0:60),p.z+cos(h)*600,C,dt,{cl:.16});return}if(F.st==='back'){p.st='home';return}
  if(F.r==='f'&&(F.st==='cap'||F.st==='esc'||F.st==='up')&&fight(S,F,p,dt))return;
  const[a,b,c]=slot(F,p.i),ch=cos(F.h),sh=sin(F.h),w=p.sd*9,X=F.x+a*ch+b*sh+sin(R*.31+w)*5,Z=F.z-a*sh+b*ch+cos(R*.27+w)*5,Y=F.y+c+sin(R*.23+w)*4,ex=X-p.x,ez=Z-p.z,al=ex*sh+ez*ch,lt=ex*ch-ez*sh,d=hypot(ex,ez);
  if(F.fm==='trail'&&T&&F.r==='d'){const q=hypot(T.x+(T.vx||0)*4-p.x,T.z+(T.vz||0)*4-p.z);if(q<max(330,p.y*.50)&&p.y>420){p.st='dive';p.dt=R;T.evB=R+9;T.act=R;s.act=R;return}}
  if(d>520)fly(p,X+sh*F.v*3,Y,Z+ch*F.v*3,min(A.mx*KT*.92,C+cl(d*.06,0,60)),dt);else fly(p,X,Y,Z,cl(F.v+al*.30,C*.72,A.mx*KT*.95),dt,{h:wrap(F.h+cl(lt/170,-.7,.7)),p:cl((Y-p.y)/130,-.25,.22)});return}
 case'dive':{if(!T||T.gone){p.st='pull';p.pt=R;return}const t=max(.4,(p.y-20)/(p.v*.93)),X=T.x+(T.vx||0)*t,Z=T.z+(T.vz||0)*t,d=hypot(X-p.x,Z-p.z);T.evB=R+7;fly(p,X,8,Z,A.r==='d'?C*1.22:C,dt,{p:-max(.35,atan2(p.y-8,max(20,d))),dv:1.25,pr:1.25,g:1.8,lo:1});if(p.y<235){if(p.ld)release(S,F,p,T,s);p.st='pull';p.pt=R}return}
 case'pull':{/* 改出，贴着海面往外跑，左右扭着躲高射炮 */p.oa??=wrap(p.h+(p.sd-.5)*1.2);const tt=R-p.pt;fly(p,p.x+sin(p.oa+.5*sin(R*.8+p.sd*9))*500,0,p.z+cos(p.oa+.5*sin(R*.8+p.sd*9))*500,A.mx*KT*.95,dt,{p:p.y>75?-.12:p.y<45?.12:0,pr:1.1,cl:.3});if(tt>16){p.st='home';if(!F.pl.some(q=>q.ld&&q!==p&&(q.st==='fly'||q.st==='dive'||q.st==='way'||q.st==='aim')))F.st='back'}return}
 case'way':{/* 绕到船头侧前方，降到贴着浪尖 */if(!T||T.gone||T.sink){p.st='home';return}const h=T.v>2?T.h:atan2(F.x-T.x,F.z-T.z),k=F.pl.indexOf(p),X=T.x+(T.vx||0)*14+sin(h+p.g*1.05)*2700+sin(h)*((p.i>>1)*75-200),Z=T.z+(T.vz||0)*14+cos(h+p.g*1.05)*2700+cos(h)*((p.i>>1)*75-200),d=hypot(X-p.x,Z-p.z),dT=hypot(T.x-p.x,T.z-p.z);fly(p,X,dT<5200?34+p.sd*10:110,Z,C*1.08,dt,{cl:.12,dv:.16,g:1.1});if(d<420||dT<2300||R-F.att>75){p.st='aim'}return}
 case'aim':{if(!T||T.gone||T.sink){p.st='home';return}const v=A.tk*.5144*S.MV,d=hypot(T.x-p.x,T.z-p.z),[X,Z]=bearT(p,T,v),a=atan2(X-p.x,Z-p.z);T.act=s.act=R;/* 先飞向提前点；近了把机头压稳 */fly(p,X,24+p.sd*8,Z,C,dt,{p:cl((24+p.sd*8-p.y)/160,-.14,.1),g:1.25});if(d<A.ds*(1+.5*p.sd)&&abs(wrap(a-p.h))<.09){if(p.ld)drop(S,F,p,T,s,d);p.st='pull';p.pt=R;p.oa=wrap(p.h+(p.sd<.5?-1:1)*(1.1+.5*p.sd))}else if(d<380){p.st='pull';p.pt=R;p.oa=wrap(p.h+.2)}return}
 case'home':{p.gd=max(0,(p.gd||0)-dt*.25);/* 找一块能降的甲板 */let c=p.hm!=null?S.ships[p.hm]:null;if(!c||!pad(S,c)){c=pad(S,s)?s:null;if(!c){let bd=1e9;for(const q of S.ships)if(q.side===F.side&&q.wg&&pad(S,q)){const d=hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;c=q}}}p.hm=c?c.id:null}
  if(!c){const m=S.ships.find(q=>q.side===F.side&&live(q));if(!m||S.t-(p.wt||(p.wt=S.t))>90){p.st='ditch';return}fly(p,m.x+sin(R*.12+p.sd*6)*700,120,m.z+cos(R*.12+p.sd*6)*700,C,dt);return}
  if(F.r==='f'&&p.am>2&&!p.dm&&fight(S,F,p,dt,1200))return;
  const d=hypot(c.x-p.x,c.z-p.z);if(d>1500)fly(p,c.x,140+p.sd*60,c.z,C*1.05,dt);else{p.st='hold';p.wt=S.t;p.oa=atan2(p.x-c.x,p.z-c.z);c.wg.wt.push(p)}return}
 case'hold':{const c=S.ships[p.hm];if(!c||!pad(S,c)){if(c?.wg){const i=c.wg.wt.indexOf(p);if(i>=0)c.wg.wt.splice(i,1)}p.st='home';p.hm=null;return}if(p.wo>R-6){/* 复飞：从左舷边上爬出去再排队 */const h=c.h+.14;fly(p,p.x+sin(h)*600,120,p.z+cos(h)*600,C*.9,dt,{cl:.2});return}const a=atan2(p.x-c.x,p.z-c.z)+.42;fly(p,c.x+sin(a)*1050,130+p.sd*70,c.z+cos(a)*1050,C*.92,dt);return}
 case'gate':{/* 五边航线：左舷正横放起落架和尾钩，顺风飞过船艉，左转弯对准中线。前面还有飞机就把顺风边拉长 */const c=S.ships[p.hm];if(!c||!pad(S,c)){p.st='home';p.hm=null;return}const D=deckOf(c.c),v=max(60,min(C*.85,72)),r=v/(A.tn*1.2),X0=max(330,2.15*r),[lx,lz]=S.loc(c,p.x,p.z),vr=cl(66-max(0,c.v),27,41);p.gd=min(1,(p.gd||0)+dt*.25);
  if(R-p.gt>150){wave(c,p,R);return}
  /* 转弯要多久、转完船又往前走了多远，全算进去 */const u=max(0,c.v),Tu=PI*X0/2/v,eta=z=>Tu+max(0,D.td-z+u*Tu)/vr,/* 转完弯要在舰艉后面留出一段直的，船慢就多往后飞一会儿 */zt=min(D.z0+30,D.td-360+u*Tu);
  if(p.gp===0){/* 顺着等待的圈子往里收，转到左舷就切进顺风边 */const f=atan2(lx,lz),a=c.h+f+.62,q=X0*1.2;fly(p,c.x+sin(a)*q+(c.vx||0)*3,120,c.z+cos(a)*q+(c.vz||0)*3,v*1.12,dt,{g:1.35});if(f>.55&&f<1.75&&abs(wrap(p.h-c.h-PI))<1.15&&lx<X0*2){p.gp=1;p.tt=max(c.wg.ltt+(c.wg.lg||8.25),R+max(0,lz-zt)/(v+u)+eta(min(lz,zt)));c.wg.ltt=p.tt}return}
  if(p.gp===1){const h=wrap(c.h+PI-cl((lx-X0)/300,-.6,.6));fly(p,0,92,0,v,dt,{h,p:cl((92-p.y)/200,-.16,.12),g:1.3});if(lz<zt&&R+eta(lz)>=p.tt)p.gp=2;return}
  /* 转进来：拿舰艉中线当目标，坡度慢慢收 */const h=wrap(c.h-atan2(lx,max(110,abs(lx)*.55)));fly(p,0,0,0,v,dt,{h,p:cl((52-p.y)/170,-.14,.10),g:1.35});if(abs(lx)<38&&abs(wrap(p.h-c.h))<.2&&lz<D.td-120){p.st='glide';p.lx=lx;p.lz=lz;p.lv=max(24,p.v-max(0,c.v))}else if(lz>D.td-120&&abs(lx)<90)wave(c,p,R);return}
 case'glide':{const c=S.ships[p.hm];if(!c||!pad(S,c)){p.st='home';p.hm=null;p.p=.1;return}const D=deckOf(c.c),td=D.td,g=max(0,td-p.lz);/* 着舰指挥官看甲板没让开，摆手叫它复飞 */if(g<80&&g>40&&DK.fouled(S,c,g/max(20,p.lv))||g>=80&&S.air.some(G=>G.pl.some(q=>q!==p&&q.st==='glide'&&q.hm===p.hm&&q.lz>p.lz&&q.lz-p.lz<70))){wave(c,p,R);return}
  const V=cl(64-max(0,c.v),26,40);p.lv+=(V-p.lv)*min(1,dt*.5);p.lz+=p.lv*dt;p.lx*=exp(-dt*.42);const g1=max(0,td-p.lz),[x,z]=world(c,p.lx,p.lz),y=D.y+(c.y_||0)+g1*.085,k=min(1,dt*1.6);p.y+=(y-p.y)*(g1<60?1:k);p.x=x;p.z=z;const w=wrap(c.h-p.h);p.h=wrap(p.h+w*k);p.r+=(cl(p.lx*.006,-.2,.2)-p.r)*k;p.p+=((g1<25?.10:.03)-p.p)*k;p.v=p.lv+max(0,c.v);p.gd=1;if(p.lz>=td){p.st='roll';p.y=D.y;p.lt=R;p.lv0=p.lv;p.sp_=0;S.ev.push({k:'lnd',s:c.id,p})}return}
 case'roll':{const c=S.ships[p.hm],D=c&&deckOf(c.c);if(!c||!live(c)){p.st='gone';return}/* 尾钩挂住拦阻索，几十米停下；摘了钩交给甲板上的人往前推 */p.lv=max(0,p.lv-p.lv0*p.lv0/(2*D.br)*dt);p.lz+=p.lv*dt;const[x,z]=world(c,p.lx,p.lz);p.x=x;p.z=z;p.y=D.y+(c.y_||0);p.h=c.h;p.r=0;p.p=0;p.gd=1;if(p.lv<=.01&&(p.sp_+=dt)>.3){p.st='gone';const t=R+(F.r==='f'?90:F.r==='d'?140:165)*(c.N.rl||1)*(p.dm?2.2:1);if(c.wg.k[F.r])c.wg.re.push({r:F.r,n:1,t});DK.trap(S,c,p,t);c.wg.lg=max(8.25,(c.wg.lg||8.25)-.35)}return}
 case'ditch':fly(p,p.x+sin(p.h)*400,0,p.z+cos(p.h)*400,46,dt,{p:-.07,lo:1});if(p.y<1.5){p.st='gone';p.los=1;lose(S,s);S.ev.push({k:'spl',x:p.x,z:p.z,q:.6});if(!(S.dcM?.[F.side]>R)){(S.dcM??=[0,0])[F.side]=R+60;S.say({k:'msg',s:'没有甲板可降，飞机一架架迫降在海上',u:s.id,side:F.side,bad:1})}}return;
 case'fall':{/* 打着旋往下掉 */p.p+=(-1.05-p.p)*min(1,dt*.7);p.w=(p.w||0)+((p.sd<.5?-1:1)*.9-(p.w||0))*min(1,dt);p.h=wrap(p.h+p.w*dt);p.r+=(p.sd<.5?1:-1)*(1.4+p.sd*1.6)*dt;p.v=min(150,p.v+9*dt);const c=cos(p.p)*p.v*dt;p.x+=sin(p.h)*c;p.z+=cos(p.h)*c;p.y+=sin(p.p)*p.v*dt;if(p.y<0){p.st='gone';p.y=0;S.ev.push({k:'spl',x:p.x,z:p.z,q:1.4})}return}}}
const wave=(c,p,R)=>{p.st='hold';p.wo=R;p.wt=min(p.wt||R,R);c.wg.wt.unshift(p);c.wg.wv=(c.wg.wv||0)+1;/* 甲板清得慢就把后面的飞机拉开些 */c.wg.lg=min(18,(c.wg.lg||8.25)+3)};
const pad=(S,s)=>live(s)&&s.wg&&!s.wg.dead&&s.wg.shut<S.t+100&&abs(s.list)<.12;
const lose=(S,s,n=1)=>{if(s.wg)s.wg.lost+=n;s.kia+=0};
// ---------- 空战 ----------
const prey=p=>p.st!=='q'&&p.st!=='run'&&p.st!=='gone'&&p.st!=='fall'&&p.st!=='roll'&&p.st!=='glide';
function down(S,p,by){if(p.st==='fall'||p.st==='gone')return;const w=S.ships[p.F.s];if(p.hm!=null){const L=S.ships[p.hm]?.wg?.wt,i=L?L.indexOf(p):-1;if(i>=0)L.splice(i,1)}p.st='fall';p.los=1;lose(S,w);S.ev.push({k:'pdn',p});if(by)by.kl=(by.kl||0)+1}
// 找目标：巡逻的先打轰炸机、鱼雷机；护航的先打冲过来的战斗机
function seek(S,F,p,rg){let b=null,bv=1e9;const c=F.cap?S.ships[F.s]:null,E=F.esc?S.air.find(q=>q.id===F.esc):null,e0=E?.pl.find(prey),R0=F.cap?(S.ships[F.s].N.rf<.8?11500:8000)/* 有雷达的早早就引导过去 */:2600;for(const G of S.air){if(G.side===F.side)continue;for(const e of G.pl){if(!prey(e))continue;const d=hypot(e.x-p.x,e.z-p.z);if(rg&&d>rg)continue;if(c&&hypot(e.x-c.x,e.z-c.z)>R0)continue;if(e0&&hypot(e.x-e0.x,e.z-e0.z)>R0&&d>900)continue;let v=d*(1+.5*(e.on_||0));if(F.cap&&G.r==='f')v=v*1.5+900;if(F.esc&&G.r!=='f')v+=2500;if(!e.ld&&G.r!=='f')v+=1800;if(v<bv){bv=v;b=e}}}return b}
function fight(S,F,p,dt,rg){if(S.over||p.am<=0||p.dm){if(p.am<=0&&p.st==='fly'){p.st='home'}p.e=null;return false}if(p.e&&(!prey(p.e)||hypot(p.e.x-p.x,p.e.z-p.z)>12000))p.e=null;if(!p.e||(S.tick+p.id*3)%28===0){if((S.tick+p.id)%4)if(!p.e)return false;const o=p.e;p.e=seek(S,F,p,rg)||null;if(o!==p.e){if(o)o.on_=max(0,(o.on_||1)-1);if(p.e)p.e.on_=(p.e.on_||0)+1}}const e=p.e;if(!e)return false;
 const A=p.A,d3=hypot(e.x-p.x,e.y-p.y,e.z-p.z),t=min(3,d3/max(60,p.v)),X=e.x+sin(e.h)*e.v*t*.55,Z=e.z+cos(e.h)*e.v*t*.55,Y=e.y+(d3>900?90:d3>300?12:0),mx=A.mx*KT;const ang=abs(wrap(atan2(X-p.x,Z-p.z)-p.h));
 /* 刚打完一轮、贴得太近：拉开再来 */if(p.bk>S.t){fly(p,p.x+sin(p.h+p.bs)*400,p.y+70,p.z+cos(p.h+p.bs)*400,mx,dt,{cl:.4,g:1.2});return true}
 fly(p,X,max(18,Y),Z,d3<260?min(mx,e.v*1.06+6):mx,dt,{g:1.35,cl:.45,dv:.75,pr:.8});if(d3<95||ang>2.2&&d3<420){p.bk=S.t+3+2*p.sd;p.bs=(p.sd<.5?-1:1)*(.5+p.sd)}
 if(d3<430&&ang<.15&&abs(atan2(e.y-p.y,hypot(e.x-p.x,e.z-p.z))-p.p)<.30){p.am-=dt;const N=S.ships[F.s].N,M=S.ships[e.F.s].N;if((S.tick+p.id)%2===0)S.ev.push({k:'gun',p,e});const q=.155*A.gun*(N.pi||1)/(e.A.hp*(M.pi||1))*(1.15-d3/480)*(e.A.r==='f'?.72*(p.A.tn/e.A.tn)**.8*(p.A.mx/e.A.mx)**.8:1);if(S.R()<q*dt){if(S.R()<.42||e.dm)down(S,e,S.ships[F.s]);else e.dm=1}
  /* 后座机枪手还击 */if(e.A.bg&&S.R()<.030*e.A.bg*(M.pi||1)/A.hp*dt)S.R()<.5||p.dm?down(S,p,null):p.dm=1}
 return true}
// ---------- 投弹、放雷 ----------
function release(S,F,p,T,s){const A=p.A,c=T.c,N=s.N;p.ld=false;const sz=c.L>=190?1:c.L>=150?.80:c.L>=90?.44:.2,ev=1-.32*cl((abs(T.w||0))/.02,0,1),p0=A.bs*(N.pi||1)*sz*ev*(T.v<2*S.MV?1.45:1)*(p.dm?.7:1),hit=S.R()<p0,t=max(.7,(p.y-6)/(p.v*max(.5,-sin(p.p)))),lz=hit?(S.R()+S.R()-1)*.42:(S.R()-.5)*1.1,sd=S.R()<.5?-1:1,lx=hit?(S.R()-.5)*.6*c.B:sd*(c.B*.5+6+pow(S.R(),1.5)*95);s.act=T.act=S.t;S.bmb.push({t:S.t+t,t0:S.t,T:T.id,s:s.id,hit,lx,lz:lz*c.L,w:A.w,pen:A.pen,x:p.x,y:p.y,z:p.z,id:++S.pn_,ang:p.h});s.bo_=(s.bo_||0)+1;if(hit)s.bh_=(s.bh_||0)+1}
function drop(S,F,p,T,s,d){const A=p.A,v=A.tk*.5144*S.MV,e=1.7-(s.N.pi||1)*.7,g=1+(S.R()+S.R()-1)*.75*e,/* 估错对方的航速和航向，是投偏的主要原因 */a0=atan2(T.x-p.x,T.z-p.z),[X,Z]=bearT(p,T,v),a=a0+wrap(atan2(X-p.x,Z-p.z)-a0)*g+(S.R()+S.R()-1)*.10*e;p.ld=false;s.act=T.act=S.t;const x=p.x+sin(p.h)*60,z=p.z+cos(p.h)*60;S.ev.push({k:'tdr',p,x,z});s.to_=(s.to_||0)+1;S.tps.push({x,z,h:a,v,rg:3200,t:-1.6,side:F.side,by:s.id,id:++S.tpn,ww:1,d0:d,wh:A.wh,tq:A.tq,ac:1})}
// 炸弹到了
function land(S,b){const T=S.ships[b.T],s=S.ships[b.s];if(T.gone){return}const[x,z]=world(T,b.lx,b.lz);if(!b.hit){S.ev.push({k:'bms',x,z,w:b.w});if(T.sink)return;const g=abs(b.lx)-T.c.B*.5;/* 近失弹：水里炸开，薄皮小船最怕 */if(g<16&&!T.sink){const k=(1-g/16)*(T.c.L<130?1:.45)*(b.w/454)**.6,sd=b.lx>0?0:1;T.hp-=190*k;if(S.R()<.5*k)hole(S,T,cl(b.lz/T.c.L,-.45,.45),-1.2,.10+.35*k,sd);S.hurt(T,S.pois(5*k),s)}return}
 bomb(S,T,b.w,b.pen,b.lz/T.c.L,b.lx,s,x,z)}
export function bomb(S,T,w,pen,z,lx,s,x,Z){const c=T.c,dk=c.ar?.d||0,q=pen*(.75+.5*S.R()),pn=q>dk,k=(w/454)**.75,sd=lx>0?0:1,D=deckH(c);let hp=1080*k*(pn?1:.34);T.hp-=hp;T.hitT=S.t;T.dmg[sd]=min(1,T.dmg[sd]+hp/(T.hp0*.6));T.shook=(T.shook||0)+.10*k;S.hurt(T,S.pois((pn?46:17)*k*cl(T.n0/900,.25,1.8)),s);T.aaD=(T.aaD??1)*(1-.16*k*(c.L<130?2.2:1));
 let sn=null;if(pn){sn=gird(S,T,z,2.6*k,1);if(S.R()<.30)hole(S,T,z,-.4,.35*k,sd);vital(S,T,w/100*.55,1.5,pen*1.3,z,.4,true,1);if(c.L<140&&S.R()<.06)S.magazine(T);else if(!c.cv&&S.R()<(pen>200?.010:.005))S.magazine(T)}
 const L=T.mt.filter(m=>m.up>0&&!(m.tr&&(c.ar?.t||0)>pen*1.3));if(L.length&&S.R()<.55){const m=L[S.R()*L.length|0];m.up=max(0,m.up-(m.tr?m.up:1));if(m.tr&&m.G.cal>90)S.say({k:'msg',s:`${T.nh}一座${m.G.n}炮位被炸毁`,u:T.id,side:T.side,bad:1,lo:1})}
 const g=T.wg;let mg=`炸弹命中${T.nh}`,big=1;if(g){/* 航母：甲板上、机库里全是加了油挂了弹的飞机 */const hot=g.q.length>0||g.re.length>3;g.hits+=pn?1:.25;const r=T.N.rp||1;g.shut=max(g.shut,S.t+(pn?250:70)*r);if(pn){for(const t in g.k){const v=g.k[t],n=min(v.n,S.pois(v.n*.13));v.n-=n;g.lost+=n}for(const v of g.re){if(S.R()<.25){v.n--;g.lost++}}g.re=g.re.filter(v=>v.n>0);S.ignite(T,(hot?.30:.10)+.08*S.R());DK.smash(S,T,lx,z*c.L,9);if(hot){T.cvx=(T.cvx||0)+1;mg=`${T.nh}机库里正在加油挂弹的飞机被炸着了！`}else mg=`炸弹炸穿了${T.nh}的飞行甲板`}else{mg=`炸弹砸在${T.nh}的装甲甲板上，没有炸穿`;if(S.R()<.25)S.ignite(T,.05)}if(g.hits>=3&&!g.dead){g.dead=1;S.say({k:'msg',s:`${T.nh}的飞行甲板被炸烂，再也没法起降了`,u:T.id,side:T.side,bad:1,big:1})}}
 else if(S.R()<(pn?.42:.12))S.ignite(T,.06+.10*S.R()*k);
 S.ev.push({k:'bht',u:T.id,z,lx,pn:pn?1:0,w,x,Z,sn});if(!(S.t-(T.bmM??-99)<14)||g&&pn&&T.cvx===1){T.bmM=S.t;S.say({k:'msg',s:mg,u:T.id,side:T.side,bad:1,big})}}
// ---------- 高射炮 ----------
// 一艘船的炮火是有数的：来的飞机多，分到每架头上的就少
const AA=[[7000,1.75e-4],[3000,5.2e-4],[1250,1.7e-3]];
function flak(S){const P=[[],[]];for(const F of S.air)for(const p of F.pl)if(p.st!=='q'&&p.st!=='run'&&p.st!=='gone'&&p.st!=='fall'&&p.st!=='roll'){P[F.side].push(p);p.fk=0}const nt=night(S);for(const s of S.ships){const a=s.c.aaf;if(!a||!live(s)||s.dive||s.fp==='hold')continue;const L=P[1-s.side];if(!L.length){continue}const N=s.N.fx||1,dm=(s.aaD??1)*(.4+.6*s.n/s.n0)*(1-.6*min(1,s.fire))*(nt?.45:1);let near=null,nd=7000;const Q=[];for(const p of L){const d=hypot(p.x-s.x,p.y,p.z-s.z);if(d<7000){Q.push([d,p]);if(d<nd){nd=d;near=p}}}if(!near)continue;for(let b=0;b<3;b++){const[R,k]=AA[b];if(!a[b]||nd>R)continue;const H=Q.filter(q=>q[0]<R),n=max(3,H.length),w=a[b]*N*dm*k/n;for(const[d,p]of H){const e=(p.st==='dive'?1.25:1)*(p.A.kt<100?1.25:1)*(1.35-.7*d/R)/p.A.hp,pr=w*e;p.fk+=a[b]*N*dm/n;if(S.R()<pr){if(S.R()<.62||p.dm)down(S,p,s);else p.dm=1}}}s.aaT=S.t;S.ev.push({k:'aa',s:s.id,p:near,d:nd,n:Q.length})}}
// ---------- 每步 ----------
export function step(S,dt){if(!S.hasAir)return;if(S.over&&!S.airQ){S.airQ=1;/* 打完了：都回去降落 */for(const F of S.air){F.st='back';for(const p of F.pl)if(p.st==='fly'||p.st==='way'||p.st==='aim'||p.st==='dive')p.st='home'}}if(S.over)for(const s of S.ships)if(s.wg){s.wg.q.length=0;s.wg.mode='R';deck(S,s,dt)}const L=S.air;if(!S.over){for(const s of S.ships)if(s.wg){deck(S,s,dt);if((S.tick+s.id*5)%20===0)plan(S,s);/* 机库连环爆炸 */if(s.cvx&&!s.gone&&!s.sink&&S.tick%4===0){if(s.fire<.18||S.t-(s.cvT??=S.t)>520)s.cvx=0;else if(S.R()<.11){s.hp-=s.hp0*.020*min(2,s.cvx);S.hurt(s,S.pois(9),null);s.fire=min(.95,s.fire+.03);if(S.R()<.10)s.eng=max(0,s.eng-.2);S.ev.push({k:'sec',u:s.id,z:(S.R()-.5)*.7})}}}if(S.tick%4===1&&L.length)flak(S)}else if(!L.length)return;
 if(S.bmb.length){let j=0;for(const b of S.bmb)if(b.t<=S.t){if(!S.over)land(S,b)}else S.bmb[j++]=b;S.bmb.length=j}
 for(const F of L)flight(S,F,dt);let k=0;for(const F of L){for(const p of F.pl)if(p.st==='gone'&&p.e)p.e.on_=max(0,(p.e.on_||1)-1);F.pl=F.pl.filter(p=>p.st!=='gone');if(F.pl.length)L[k++]=F}L.length=k}
// ---------- 航母自己怎么走 ----------
// 跟在主力后面，离敌舰一万来米；水面敌舰靠近了就跑。放飞机的时候顶风
export function carrier(S,s,L,sail){const o=s.ord;if(o.t!=='free'&&o.t!=='home')return false;let e=null;for(const q of s.near)if(S.ok(q.e)&&!q.e.dive&&!q.e.wg){e=q;break}s.sail='full';s.thr=1;s.act_='watch';if(e&&e.d<10500){const a=atan2(s.x-e.e.x,s.z-e.e.z);s.want=wrap(a+(e.d>7500?(wrap(s.h-a)>0?.6:-.6):0));s.act_='flee';return true}
 const B=S.pl?.[s.side]?.eb,f=L;if(!f){if(B){const a=atan2(s.x-B.x,s.z-B.z),d=hypot(s.x-B.x,s.z-B.z);s.want=d<13000?a:wrap(a+PI/2*(s.wg.side));}else s.want=s.h;return true}
 const a=B?atan2(f.x-B.x,f.z-B.z):(s.fh??s.h),k=s.li??0,X=f.x+sin(a)*(5200+(k>>1)*900)+cos(a)*((k&1?1:-1)*850),Z=f.z+cos(a)*(5200+(k>>1)*900)-sin(a)*((k&1?1:-1)*850),d=hypot(X-s.x,Z-s.z),busy=s.wg.q.length||s.wg.wt.length,wd=PI-S.wind.from*PI/180;
 if(busy&&d<3800&&!(e&&e.d<14000&&cos(wd-atan2(e.e.x-s.x,e.e.z-s.z))>.3)){s.want=wd;return true}if(d>700){s.want=atan2(X-s.x,Z-s.z);s.thr=d>1800?1:.75}else{s.want=f.h;s.thr=.6}return true}
// 高速、急转躲炸弹：打满舵兜圈子
export function jink(S,s){if(!(s.evB>S.t)||s.eng<.15||s.rudT>S.t||s.c.sub)return false;s.evG??=S.R()<.5?1:-1;if(S.t-(s.evGt??-99)>45){s.evGt=S.t;s.evG=-s.evG}s.want=wrap(s.h+s.evG*1.3);s.sail='full';s.thr=1;return true}
export {NMR};
