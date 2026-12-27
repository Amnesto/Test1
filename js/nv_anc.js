// 没有火炮的年代：弓弩标枪、撞击、擦桨、乌鸦吊桥、长钩、火船、烧船和接舷。S.old 为真时用这里的规则
import {goto,course,turn} from './nv_ai.js';
import {brg} from './nv_data.js';
const {sin,cos,min,max,abs,hypot,PI,atan2,sign,exp,sqrt}=Math,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},cl=(x,a,b)=>x<a?a:x>b?b:x;
export const BOW=130,JAV=26;
// 开打前给每条船补上的东西：还能打的兵 mr、两舷桨剩几成 oar
export function prep(S,s){const c=s.c;s.mar0=s.mr=min(s.n0,c.mar||0);s.oar=[1,1];s.F0=fit(s)||1;s.arch=(c.mar||0)*(c.bq??.3)}
// 能拿家伙上的人：兵，加上打几折的桨手
export const fit=s=>s.mr+max(0,s.n-s.mr)*(s.c.rw??.4);
// 肉搏的分量：人数、士气、本事
export const mel=s=>fit(s)*(.55+.45*min(1.6,s.will))*(1+s.N.bd-min(.4,(s.stress||0)*.12));
const hbv=s=>s.c.hb??s.c.fb??1.5;
// 从高处往低处跳容易，往上爬难
export const high=(s,T)=>cl(1+.16*(hbv(s)-hbv(T)),.45,1.35);
// 死的是谁：m='bd' 肉搏先伤兵；'hull' 撞击先伤桨手；其余是箭石，舱里的桨手有遮挡
export function toll(T,k,m){if(T.mr==null||k<=0)return;const r=max(0,T.n-T.mr),a=m==='hull'?.3:1,b=m==='bd'?(T.c.rw??.4)*.8+.02:m==='hull'?1:(T.c.cov??1)*.5,w=T.mr*a+r*b;T.mr=max(0,T.mr-k*(w>0?T.mr*a/w:0))}
const edge=(s,T,d)=>{const to=atan2(T.x-s.x,T.z-s.z),e=(c,h)=>abs(cos(h-to))*c.L*.5+abs(sin(h-to))*c.B*.5;return max(2,d-e(s.c,s.h)-e(T.c,T.h))};
// 同时跟几条敌船纠缠，人手就分成几份
const split=(S,s)=>{let n=0;for(const i of s.lock){const o=S.ships[i];if(o.side!==s.side&&S.ok(o))n++}return max(1,n)};
// 弓箭够得着多远：绕船一圈，被自己的船挡住就到那条船为止（四十米以内从船头船尾绕着射，不算挡）
const bowR=s=>s.arch<1||s.fp==='hold'||s.lit||s.struck?0:s.fp==='close'?45:BOW;
export function bowFan(S,s,n=72){const m=bowR(s),R=new Array(n+1).fill(0);if(!m)return R;for(let i=0;i<=n;i++){const a=i/n*2*PI;R[i]=m+abs(cos(a))*s.c.L*.5+abs(sin(a))*s.c.B*.5}for(const o of S.ships){if(o===s||o.gone||o.fled||o.side!==s.side&&!o.struck)continue;const dx=o.x-s.x,dz=o.z-s.z;if(hypot(dx,dz)>m+s.c.L)continue;for(let i=0;i<=n;i++){const q=s.h+i/n*2*PI,a=sin(q),b=cos(q),t=dx*a+dz*b;if(t<15||t>R[i])continue;if(abs(dx*b-dz*a)<o.c.B*.5+abs(sin(wrap(o.h-q)))*o.c.L*.42)R[i]=max(40+abs(cos(i/n*2*PI))*s.c.L*.5,t)}}return R}
export const bowOn=(S,s,T)=>{const m=bowR(s);if(!m)return false;const g=edge(s,T,hypot(T.x-s.x,T.z-s.z));return g<=m&&(g<=40||S.clear(s,T))};
export const gapOf=(s,T)=>edge(s,T,hypot(T.x-s.x,T.z-s.z));
// 每 2 秒一次：放箭、投枪、接舷
export function closeOld(S,s,dt){if(S.tick%8!==s.id%8||!S.ok(s))return;const D=dt*8,al=s.mar0?s.mr/s.mar0:0;let k=0;if(s.fp!=='hold'&&!s.lit)for(const q of s.near){if(k>1||q.d>BOW+45)break;const T=q.e;if(!S.ok(T))continue;const g=edge(s,T,q.d),mx=s.fp==='close'?45:BOW;if(g>mx)continue;if(g>40&&!S.clear(s,T))continue;/* 射箭的人、投标枪的人 */const w=k?.3:.75,ex=cl((T.mr+(T.n-T.mr)*(T.c.cov??1)*.55)/T.n0,.08,1),up=cl(1+.10*(hbv(s)-hbv(T)),.7,1.4),K=s.arch*al*.0030*exp(-g/48)+(g<JAV?(s.mr-s.arch*al)*.0022*(1-g/JAV*.6):0),br=s.brdT>S.t-15?.4:1;const n=S.pois(K*s.N.ms*(.6+.5*s.sk)*ex*up*w*br*D);S.hurt(T,n,s,'ms');s.act=T.act=s.fireT=S.t;if(s.arch>1||g<JAV)S.ev.push({k:'mus',s:s.id,T:T.id,g});k++;
   /* 罗马人的长钩：靠近高大的帆船，割断帆索，桁和帆一起掉下来 */if(T.c.ho&&!T.nosail&&(s.nat==='ri'||s.nat==='ro')&&g<16&&S.R()<.030*D){T.nosail=1;T.set.fill(0);T.mast[1].sail=.04;T.shook=(T.shook||0)+.10;S.say({k:'mast',u:T.id,i:1,n:1});S.say({k:'msg',s:`${s.nh}用长钩割断了${T.nh}的帆索，帆和桁掉了下来，船动不了了`,u:T.id,side:T.side,bad:1,big:1})}}
 for(const id of s.lock){const T=S.ships[id];if(T.side===s.side||!S.ok(T)||!S.ok(s)||s.lit||T.lit)continue;const crv=s.crvT===id,A=mel(s)/split(S,s)*(crv?max(1.15,high(s,T)):high(s,T)),B=mel(T)/split(S,T),bo=s.ord.t==='board'&&s.ord.T===id,want=bo||crv||s.brd===1&&A>B*.7&&s.ord.t!=='move'||A>B*1.45;if(!want||T.c.L<12&&s.c.L>30)continue;s.bd??={};if(!s.bd[id]){s.bd[id]=1;S.say({k:'msg',s:crv?`${s.nh}的兵踩着吊桥冲上${T.nh}`:`${s.nh}的人跳上${T.nh}`,u:s.id,side:s.side,big:1});S.say({k:'board',s:s.id,T:id})}
  const x=A/B,ct=min(fit(s)/split(S,s),fit(T)/split(S,T),min(s.c.L,T.c.L)*1.6)*(crv?.8:1);S.hurt(T,S.pois(.0026*ct*D*min(2.2,x)),s,'bd');S.hurt(s,S.pois(.0026*ct*D*min(2.2,1/x)),T,'bd');T.brdT=s.brdT=s.act=T.act=S.t;const Fr=fit(T)/T.F0;if(x>1.2&&S.R()<(min(x,3.2)-1.05)*.0030*D*(1.6-Fr)*(T.c.L<18?1.6:1))S.strike(T,s,1)}}
// 每步：乌鸦吊桥落下、收起；火船；桨慢慢补回来
export function tickOld(S,s,dt){const c=s.c;if(c.crv){const m=s.mast[2],T=s.crvT!=null?S.ships[s.crvT]:null;if(T&&(!s.lock.includes(s.crvT)||T.gone)){s.crvT=null}const to=s.crvT!=null?(s.crvS||1)*1.42:0;m.a0+=cl(to-m.a0,-dt*(to?1.6:.10),dt*(to?1.6:.10))}
 if(S.tick%16===s.id%16){const k=dt*16*.00055*s.n/s.n0;for(const i of[0,1])if(s.oar[i]<.82)s.oar[i]=min(.82,s.oar[i]+k)}
 if(c.fsh&&!s.lit&&s.fire>.12)light(S,s);if(s.lit&&!s.sink){s.fire=max(s.fire,.55);s.litL-=dt;if(s.litL<=0){s.water=1}else for(const o of S.ships){if(o===s||o.gone||o.sink)continue;if(S.tick%4===0&&hypot(o.x-s.x,o.z-s.z)<(o.c.L+c.L)*.55&&S.R()<(o.side===s.side?.02:.10)*dt*4)S.ignite(o,.22)}}}
// 点火、弃船：人划小艇走
export function light(S,s){if(s.lit||!s.c.fsh)return;s.lit=1;s.litL=150;s.fire=.6;s.fb=1;s.kia+=0;s.away=max(0,s.n-1);s.n=1;s.mr=0;S.say({k:'lit',s:s.id});S.say({k:'msg',s:`${s.nh}点着了火，朝敌船撞过去`,u:s.id,side:s.side,big:1})}
// 敌船离吊桥脚最近的一段在哪一边（正为左舷）
const nearX=(S,s,T)=>{let b=1e9,x=0;for(let i=-5;i<=5;i++){const q=i/11*T.c.L,[lx,lz]=S.loc(s,T.x+sin(T.h)*q,T.z+cos(T.h)*q),d=hypot(lx,lz-s.c.crv);if(d<b){b=d;x=lx}}return x};
// 两船相碰：吊桥、火船、擦桨。返回真表示这次碰撞已经处理完
export function touch(S,a,b){for(const[s,T]of[[a,b],[b,a]]){if(!S.ok(s)&&!s.lit||T.gone||T.sink)continue;
  if(s.c.fsh&&!T.lit){if(!s.lit)light(S,s);if(!s.hitF){s.hitF=1;if(S.R()<.8){S.ignite(T,.45);T.leak+=.0002;S.say({k:'msg',s:`火船撞上了${T.nh}，火烧过去了！`,u:T.id,side:T.side,bad:1,big:1})}if(!s.lock.includes(T.id)&&S.R()<.7){s.lock.push(T.id);T.lock.push(s.id)}}return true}
  if(s.c.crv&&S.ok(T)&&S.ok(s)&&!s.lock.length&&s.fp!=='hold'&&S.t-(s.crvL??-999)>40){const[lx,lz]=S.loc(s,T.x,T.z);if(lz>-s.c.L*.3){s.crvL=S.t;s.crvT=T.id;s.crvS=nearX(S,s,T)>0?-1:1;if(!s.lock.includes(T.id)){s.lock.push(T.id);T.lock.push(s.id)}S.say({k:'crv',s:s.id,T:T.id});S.say({k:'msg',s:`${s.nh}放下乌鸦吊桥，铁喙钉进了${T.nh}的甲板`,u:s.id,side:s.side,big:1});return true}}}
 return shear(S,a,b)||shear(S,b,a)}
// a 贴着 b 的船舷冲过去，把那一舷的桨折断；练得差的一方自己也赔进去
function shear(S,a,b){if(a.c.prop!=='oar'||!b.c.oa||b.c.prop==='sail'||!S.ok(a)||a.lock.length||S.t-(a.shT??-99)<18)return false;const dh=wrap(b.h-a.h),par=abs(cos(dh));if(par<.80)return false;const v=(a.v-b.v*cos(dh))/S.MV;if(v<2.2||a.v<1.8*S.MV)return false;const sg=S.loc(b,a.x,a.z)[0]>0?0:1;a.shT=S.t;const q=(a.N.rs??.3)*a.sk*(a.c.ram?1:.5),r=(b.N.rs??.3)*b.sk,p=cl(.22+.55*(q-r*.6),.05,.75);if(S.R()>p)return false;const k=.30+.35*S.R();b.oar[sg]=max(.08,b.oar[sg]-k);S.hurt(b,S.pois(b.n0*.035*k),a,'hull');b.shook=(b.shook||0)+.08;const sa=S.loc(a,b.x,b.z)[0]>0?0:1;if(S.R()>.35+q*.6)a.oar[sa]=max(.2,a.oar[sa]-.22);a.act=b.act=S.t;S.say({k:'shear',a:a.id,b:b.id});S.say({k:'msg',s:`${a.nh}擦着${b.nh}冲过去，折断了它${sg?'右':'左'}舷一片桨`,u:b.id,side:b.side,bad:1});return true}
// 火顺着风和缆绳烧到旁边的船
export function spread(S,s,dt){if(S.tick%8!==s.id%8||s.fire<.3)return;const to=brg(S.wind.from)+PI;for(const o of S.ships){if(o===s||o.gone||o.sink||o.fire>.3)continue;const dx=o.x-s.x,dz=o.z-s.z,d=hypot(dx,dz),g=edge(s,o,d);if(g>45)continue;const dn=cos(wrap(atan2(dx,dz)-to)),p=.0016*s.fire*(s.lock.includes(o.id)?4:1)*exp(-g/14)*(1+1.2*max(0,dn))*(o.c.fam==='reed'?2:1)*(.6+.05*S.wind.kn);if(S.R()<p*dt*8)S.ignite(o,.06)}}
// ---------- 舰长 ----------
const ramv=(s,T)=>s.c.ram?s.c.ram*(.45+.55*(s.N.rs??.3))*cl(sqrt(s.c.L*s.c.B/(T.c.L*T.c.B)),.4,2)*560/max(120,T.hp0)*(T.c.L<13?.3:1):0;
const kts=s=>s.c.kt||4;
// 对这条敌船该怎么打：ram 撞、board 靠帮、shoot 隔着水放箭、fire 火船
export function mode(S,s,T){if(s.c.fsh)return'fire';const adv=mel(s)*high(s,T)/max(1,mel(T)),r=ramv(s,T)*(.55+.6*s.N.rm)*(s.oar[0]+s.oar[1]>1.3?1:.3)*(T.nosail||T.lock.length?1.25:1),b=adv*(.45+.55*s.N.brd)*(T.brdT>S.t-20&&T.lock.length?1.5:1);if(s.c.crv)return b>.35?'board':'ram';const bow=s.arch*s.N.ms*(s.mr/(s.mar0||1)),bt=T.arch*T.N.ms*(T.mr/(T.mar0||1)),m=s.c.prop!=='sail'&&bow>5&&kts(s)>=kts(T)*.9?bow/(bt+4):0;if(r>.38&&r>b*.75)return'ram';if(b>.85)return'board';if(m>1.25&&(s.c.bq??.3)>=.5)return'shoot';if(b>.55)return'board';if(r>.2)return'ram';return m>.6?'shoot':'board'}
// 撞击：先绕到对方船腰或船艉外侧，再满桨冲过去；撞完倒桨退开
export function ramRun(S,s,T,o){const d=hypot(T.x-s.x,T.z-s.z),[lx,lz]=S.loc(T,s.x,s.z),al=atan2(abs(lx),lz),slow=T.v<.9*S.MV||T.lock.length||T.nosail,ok=al>.85&&al<2.75||slow&&al>.6;s.act_='ram';s.thr=1;
 if(s.backT>S.t){s.want=s.h;s.sail='full';return'back'}
 if(o.go||ok&&d<(T.c.L+s.c.L)*1.2+170){o.go=1;const t=min(60/S.MV,d/max(1.6*S.MV,s.v)),aim=lz>0?.10:-.06,X=T.x+(T.vx||0)*t*.95+sin(T.h)*T.c.L*aim,Z=T.z+(T.vz||0)*t*.95+cos(T.h)*T.c.L*aim;s.want=atan2(X-s.x,Z-s.z);s.sail='full';const f=S.loc(s,T.x,T.z);if(f[1]<-s.c.L*.25&&d>s.c.L*.8||S.t>(o.t0??=S.t)+110/S.MV)return'miss';return'go'}
 /* 兜到侧后方；另一条同伴从另一边来 */const sd=o.sd??=abs(lx)<T.c.L*.4?(s.id&1?1:-1):sign(lx),q=(T.c.L+s.c.L)*.55+55,back=al<.85?-.15*T.c.L:-.55*T.c.L,t=min(40,d/max(1,s.v))*.7,X=T.x+(T.vx||0)*t+cos(T.h)*sd*q+sin(T.h)*back,Z=T.z+(T.vz||0)*t-sin(T.h)*sd*q+cos(T.h)*back;s.want=atan2(X-s.x,Z-s.z);s.sail=d<420?'full':'battle';return'round'}
// 靠帮：桨船直接贴上去，帆船照风向走
export function boardRun(S,s,T,bd){const d=hypot(T.x-s.x,T.z-s.z),t=min(40,d/max(1,s.v)),off=((s.id*7%5)-2)/2*T.c.L*.26,X=T.x+(T.vx||0)*t*.8+sin(T.h)*off,Z=T.z+(T.vz||0)*t*.8+cos(T.h)*off;s.act_=bd?'board':'engage';s.thr=1;if(s.c.prop==='sail'){goto(S,s,X,Z);s.sail=d>s.c.L*2.2?'full':'battle';if(d<(s.c.L+T.c.L)*.62)s.thr=.7;return}s.want=atan2(X-s.x,Z-s.z);s.sail=d<420?'full':'battle';if(d<(s.c.L+T.c.L)*.55)s.thr=.6;if(s.c.crv)s.want=atan2(T.x+(T.vx||0)*t*.8-s.x,T.z+(T.vz||0)*t*.8-s.z)}
// 隔着四五十米横过来放箭，对方逼上来就拉开
export function shootRun(S,s,T){const d=hypot(T.x-s.x,T.z-s.z),g=edge(s,T,d),los=atan2(T.x-s.x,T.z-s.z),dd=46;s.act_='engage';s.thr=1;const k=cl((g-dd)/dd,-1,1.2),fi=k>0?PI/2*(1-min(1,k))+.1:PI/2+(-k)*1.1;if(!s.sg||S.t>(s.sgT||0)){const p=abs(wrap(los+fi-s.h)),q=abs(wrap(los-fi-s.h)),sg=p<q?1:-1;if(sg!==s.sg){s.sg=sg;s.sgT=S.t+45}}const h=wrap(los+s.sg*fi);if(s.c.prop==='sail')turn(S,s,course(S,s,h));else s.want=h;s.sail=g>130||g<26?'full':'battle';if(g>=26&&g<70)s.thr=.55}
// 火船：瞄着最大、挤得最密、最好在下风的敌船去
export function fireRun(S,s,T,o){if(!o.pl||!T||!S.ok(T)){let b=null,bv=1e9;for(const q of s.near){const e=q.e;if(!S.ok(e)||e.c.L<14)continue;let cr=0;for(const f of S.ships)if(f!==e&&f.side===e.side&&S.ok(f)&&hypot(f.x-e.x,f.z-e.z)<90)cr++;const v=q.d*(e.v>2.2*S.MV?1.4:1)-e.c.L*6-cr*45+(e.fire>.2?300:0);if(v<bv){bv=v;b=e}}T=b}if(!T){s.sail='easy';return null}const d=hypot(T.x-s.x,T.z-s.z),t=min(50,d/max(1,s.v));s.want=atan2(T.x+(T.vx||0)*t*.9-s.x,T.z+(T.vz||0)*t*.9-s.z);s.sail='full';s.thr=1;s.act_='ram';if(d<110&&!s.lit&&s.fp!=='hold')light(S,s);return T}
// 弃了人的火船：照原来的方向漂过去
export function adrift(S,s){let b=null,bv=200;for(const o of S.ships)if(o.side!==s.side&&S.ok(o)){const d=hypot(o.x-s.x,o.z-s.z);if(d<bv&&abs(wrap(atan2(o.x-s.x,o.z-s.z)-s.h))<.8){bv=d;b=o}}if(b&&!s.hitF){s.want=atan2(b.x-s.x,b.z-s.z)}s.sail=s.hitF?'none':'full';s.thr=1}
// 该不该抢上去：两边能打的人一比
export const grabOld=(S,s,t)=>{if(s.c.fsh||t.c.L<14&&s.c.L>26||t.lit)return false;const k=mel(s)*(s.c.crv?1.2:high(s,t))/max(1,mel(t));let f=0;for(const o of S.ships)if(o!==s&&o.side===s.side&&S.ok(o)&&o.ord.T===t.id&&hypot(o.x-t.x,o.z-t.z)<160)f+=fit(o)/max(1,fit(t));return(k+f*.6)*s.N.brd>.60||t.stress>.75*t.thr0&&k*s.N.brd>.2}
