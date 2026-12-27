// 舰长与司令：没有命令时各舰自己判断；司令给出开战时的打法
import {grabOld} from './nv_anc.js';
import {brg} from './nv_data.js';
const {sin,cos,min,max,abs,hypot,PI,atan2,sign}=Math,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},cl=(x,a,b)=>x<a?a:x>b?b:x;
const CH=70*PI/180;
// 想去的方向顶风时，改走最近的抢风航向；已经选定的一舷不轻易换
export function course(S,s,h){const w=brg(S.wind.from),d=wrap(h-w);if(abs(d)>=CH){s.tk=0;return h}const cur=wrap(s.h-w);if(!s.tk)s.tk=sign(abs(cur)<2.2?cur:d)||1;if(s.tk*d<-.6)s.tk=-s.tk;return w+s.tk*CH}
// 转向时不能迎着风头转过去：绕下风转
export function turn(S,s,h){const w=brg(S.wind.from),a=wrap(s.h-w),b=wrap(h-w);if(a*b<0&&abs(a)+abs(b)<PI){/* 直接转会穿过风口 */s.want=wrap(s.h+sign(a)*1.2)}else s.want=h}
export const goto=(S,s,x,z)=>turn(S,s,course(S,s,atan2(x-s.x,z-s.z)));
// 前面有船：偏开或收速
export function avoid(S,s,skip){let k=0,b=0;for(const o of S.ships){if(o===s||o.gone||o.fled||o.id===skip)continue;const[lx,lz]=S.loc(s,o.x,o.z);if(lz<-10||lz>330||abs(lx)>130+lz*.2)continue;const rv=s.v-(sin(o.h-s.h+PI/2)*o.v);const t=lz/max(.25,rv);if(rv<.05&&lz>110)continue;const ex=lx+((o.vx||0)*cos(s.h)-(o.vz||0)*sin(s.h))*min(t,150),w=34+abs(sin(o.h-s.h))*26;if(abs(ex)<w){const q=cl(1.25-lz/300,0,1)*(1-abs(ex)/w*.5);k+=-(sign(ex)||1)*q;b=max(b,lz<120&&abs(lx)<34?1:0)}}if(s.lock.length)return;if(k){const h=wrap(s.want+cl(k,-1,1)*.75),w=brg(S.wind.from);s.want=abs(wrap(h-w))<CH?wrap(s.want-cl(k,-1,1)*.5):h}if(b)s.thr=min(s.thr,.35)}
export const foes=(S,s)=>s.near.filter(q=>S.ok(q.e));
// 靠上去并排打
function engage(S,s,T,o={}){const d=hypot(T.x-s.x,T.z-s.z),[lx,lz]=S.loc(T,s.x,s.z),sd=o.sd||sign(lx)||1,gap=o.gap||s.N.gap*(s.c.L<40?.8:1),dead=T.v<.25||T.lock.length;s.act_='engage';
 if(d>330){const lead=cl(d/max(.4,s.v),0,420)*.75,k=abs(lx)<60&&lz<0&&!o.sd?0:1;/* 从船艉方向来的，先擦着船艉过去扫一轮 */const px=T.x+(T.vx||0)*lead+cos(T.h)*sd*(gap+30)*k-sin(T.h)*20,pz=T.z+(T.vz||0)*lead-sin(T.h)*sd*(gap+30)*k-cos(T.h)*20;s.sail=d>900?'full':'battle';s.thr=1;goto(S,s,px,pz);return}
 // 近处：同向并排，横距收到 gap，前后对齐
 const same=cos(wrap(s.h-T.h))>=-.15,base=same?T.h:wrap(T.h+PI),toT=wrap(atan2(T.x-s.x,T.z-s.z)-base),err=cl((abs(lx)-gap)/110,-.45,1.0);let h=wrap(base+sign(sin(toT)||1)*err*(abs(lz)>90?.6:.75));if(abs(lx)<20&&abs(lz)>45)h=wrap(atan2(T.x-s.x,T.z-s.z)+(o.sd||1)*.25);turn(S,s,course(S,s,h));s.sail='battle';const ahead=same?lz:-lz;/* 我比它靠前多少 */if(same)s.thr=dead?(ahead>-12?0:cl(-ahead/90,.25,1)):cl(.75-ahead/110,.1,1);else s.thr=ahead>-10?0:cl(-ahead/90,.25,1);if(s.thr<=.02){s.sail='stop';s.thr=1}}
export function pickT(S,s){let b=null,bv=1e9;for(const q of foes(S,s)){const e=q.e;if(e.ord.t==='flee'&&q.d>700&&e.v>s.v*.8)continue;let on=0;for(const f of S.ships)if(f!==s&&f.side===s.side&&S.ok(f)&&f.ord.T===e.id&&hypot(f.x-e.x,f.z-e.z)<900)on++;let v=q.d+on*(e.c.d>2?190:300)*s.N.cr;if(e.k==='frig')v+=2600;if(s.ord.T===e.id)v-=260;if(e.stress>.7*e.thr0)v-=120;/* 顶风的不好追 */const a=abs(wrap(atan2(e.x-s.x,e.z-s.z)-brg(S.wind.from)));if(a<CH)v+=q.d*.8;if(v<bv){bv=v;b=e}}return b}
// 要不要靠上去夺船：看两边的人数、斗志和这家海军的习惯
export function grab(S,s,t){if(S.old)return grabOld(S,s,t);if(s.c.tb||t.c.L<14&&s.c.L>26)return false;const k=s.n*(1+s.N.bd)/max(1,t.n*(1+t.N.bd)*(.6+.4*min(1.4,t.thr0-t.stress)));let f=0;for(const o of S.ships)if(o!==s&&o.side===s.side&&S.ok(o)&&o.ord.T===t.id&&hypot(o.x-t.x,o.z-t.z)<260)f+=o.n/max(1,t.n);return (k+f*.7)*s.N.brd>.62||t.stress>.75*t.thr0&&k*s.N.brd>.2}
// 不肯让人靠帮（都铎英国）：人多的敌船快贴上来时满帆拉开，把船艉侧面留给它，炮照打
export function shun(S,s){let x=0,z=0,w=0;for(const q of s.near){if(q.d>s.N.shy*1.6)break;const e=q.e,r=e.n*(1+e.N.bd)/(s.n*(1+s.N.bd)+1),R=s.N.shy*(1+.6*cl(r-1.3,0,1));/* 人数差得越多躲得越远 */if(q.d>R||!S.ok(e)||e.c.L<18||r<1.15)continue;const k=1-q.d/R*.8;x+=(s.x-e.x)/q.d*k;z+=(s.z-e.z)/q.d*k;w+=k}if(!w)return false;const aw=atan2(x,z),wd=brg(S.wind.from);let b=s.h,bv=-1e9;for(let i=0;i<24;i++){const a=i*PI/12,o=abs(wrap(a-wd)),v=cos(a-aw)+(o<1.3?-3:o<1.55?-.25:0)+.35*cos(a-s.h);if(v>bv){bv=v;b=a}}turn(S,s,wrap(b));s.sail='full';s.thr=1;s.act_='engage';return true}
export function brain(S,s,dt){const o=s.ord;let T=o.T!=null?S.ships[o.T]:null;const near=s.near.find(q=>S.ok(q.e)),nd=near?near.d:1e9;s.thr=1;
 if(s.fire>.5){s.sail='none';return}
 // 失去战力又能走的，自己脱离；玩家点名的命令除外
 const mob=s.cap_>.45&&!s.lock.length;if(!o.pl&&!S.sk&&s.side===0&&mob&&o.t!=='flee'&&s.stress>s.thr0*.72&&s.will<1&&nd>90&&S.R()<.05*dt*.25){s.ord={t:'flee'};S.say({k:'msg',s:`${s.nh}${S.old?'掉了队':'脱离战列'}`,u:s.id,side:s.side,bad:1});return}
 if((o.t==='engage'||o.t==='board')&&(!T||!S.ok(T))){s.ord={t:'free',pl:o.pl};return}
 switch(o.t){
  case'lead':S.lead_(S,s,nd);{const f=s.N.shy&&shun(S,s);avoid(S,s,-1);if(f){s.thr=1;turn(S,s,course(S,s,s.want))}return}
  case'move':{const d=hypot(o.x-s.x,o.z-s.z);s.sail=o.sail||(d>500?'full':'battle');s.act_='move';if(d<55){if(o.h!=null&&abs(wrap(o.h-s.h))>.15){turn(S,s,course(S,s,o.h));s.sail='battle';s.thr=.6}else{s.sail='stop';if(!o.dn){o.dn=1}}}else goto(S,s,o.x,o.z);break}
  case'stop':s.sail='stop';s.want=s.h;s.act_='stop';break;
  case'head':s.sail=o.sail||'battle';turn(S,s,course(S,s,o.h));s.act_='move';break;
  case'flee':{const h=o.h??brg(28);s.sail='full';s.act_='flee';turn(S,s,course(S,s,h));break}
  case'engage':{engage(S,s,T,{sd:o.sd});if(!o.pl&&S.tick%5===0&&hypot(T.x-s.x,T.z-s.z)>600&&nd<260&&near.e!==T)s.ord={t:'engage',T:near.e.id};break}
  case'board':{engage(S,s,T,{gap:10});s.act_='board';break}
  case'break':{/* 从目标船艉后面穿过敌线 */if(!S.ok(T)){s.ord={t:'free'};break}const[lx,lz]=S.loc(T,s.x,s.z),up=sign(o.up||1),g=o.off??(T.c.L/2+66);s.act_='break';const d=hypot(T.x-s.x,T.z-s.z);if(lx*up<-34){s.ord={t:'engage',T:T.id,sd:-up};break}/* 按照敌舰的航速，提前瞄准船艉后面那个口子 */const lead=cl(d/max(.5,s.v),0,1500)*.9,bx=T.x+(T.vx||0)*lead-sin(T.h)*g,bz=T.z+(T.vz||0)*lead-cos(T.h)*g,far=d>420?0:1;const px=bx-cos(T.h)*up*(far?70:-20),pz=bz+sin(T.h)*up*(far?70:-20);const run=abs(wrap(atan2(px-s.x,pz-s.z)-brg(S.wind.from)))>1.85;s.sail=d>650?(run&&s.N.stun?'stun':'full'):'battle';goto(S,s,px,pz);if(s.lock.length&&nd<60)s.ord={t:'engage',T:near.e.id};avoid(S,s,T.id);return}
  case'col':{/* 跟着前舰走，保持间距 */const L=S.ships[o.lead];if(!L||!S.ok(L)||L.ord.t==='engage'||L.lock.length||nd<(o.brk||520)||L.ord.t==='free'){s.ord=o.T!=null&&S.ok(T)&&nd>260?{t:'break',T:o.T,up:1}:{t:'free'};break}const d=hypot(L.x-s.x,L.z-s.z);const w=o.gap||230,ax=L.x-sin(L.h)*w*.4,az=L.z-cos(L.h)*w*.4;s.act_='col';s.sail='stun';s.thr=cl(1+(d-w)/260,S.sk?.1:.35,1);goto(S,s,ax,az);break}
  case'follow':{/* 玩家排的纵队：跟紧前船，不自作主张 */const L=S.ships[o.lead];s.act_='follow';if(!L||!S.ok(L)){s.ord={t:'free',pl:1};break}const d=hypot(L.x-s.x,L.z-s.z),w=o.gap||215,ax=L.x-sin(L.h)*w*.45,az=L.z-cos(L.h)*w*.45;s.sail=d>w*1.25?'full':'battle';s.thr=cl(1+(d-w)/240,.05,1);if(L.sail==='stop'&&d<w*1.1){s.sail='stop';s.thr=1}else goto(S,s,ax,az);break}
  case'line':{s.act_='line';const L=o.lead!=null?S.ships[o.lead]:null;if(near&&nd<(s.div===0?190:150)){engage(S,s,near.e,{gap:max(40,min(90,nd))});break}
   // 有敌人在附近压着友舰，隔一阵才反应过来
   if(o.at&&S.t>o.at||s.hp<s.hp0*.8&&nd<350){s.ord={t:'free'};break}
   s.sail='battle';if(L&&S.ok(L)&&hypot(L.x-s.x,L.z-s.z)<1500){const d=hypot(L.x-s.x,L.z-s.z),gx=L.x-sin(o.h)*(o.gap||225),gz=L.z-cos(o.h)*(o.gap||225),[ax,az]=S.loc(s,gx+(s.lee||0)*.8,gz);s.thr=cl(.55+az/260,.06,1);turn(S,s,course(S,s,wrap(o.h+cl(ax/420,-.45,.45))));if(d<120)s.thr=.05}else{s.thr=.45;turn(S,s,course(S,s,o.h))}break}
  case'wear':{/* 前卫掉头回援 */s.act_='wear';const T2=o.x!=null;if(T2&&hypot(o.x-s.x,o.z-s.z)<500||nd<330){s.ord=o.go?{t:'flee',h:o.h}:{t:'free'};break}s.sail='full';goto(S,s,o.x,o.z);break}
  case'watch':{/* 巡防舰：在战列后面看信号、拖带、救人 */s.act_='watch';s.sail='battle';const f=S.flagN[s.side];const tx=f.x+(o.dx||0),tz=f.z+(o.dz||0),d=hypot(tx-s.x,tz-s.z);if(nd<900){goto(S,s,s.x*2-near.e.x,s.z*2-near.e.z);s.sail='full'}else if(d<220)s.sail='stop';else{s.thr=cl(d/700,.3,1);goto(S,s,tx,tz)}break}
  default:{/* 自主 */s.act_='free';const t=pickT(S,s);if(!t){if(s.lock.length)break;s.sail='easy';if(!S.sk&&s.side===0&&S.t>9000)s.ord={t:'flee'};else s.thr=.5;const f=S.flagN[s.side];if(f&&f!==s&&S.ok(f)&&hypot(f.x-s.x,f.z-s.z)>900)goto(S,s,f.x,f.z);break}s.ord={t:S.sk&&grab(S,s,t)?'board':'engage',T:t.id,pl:0};if(o.pl)s.ord.was=1;engage(S,s,t,s.ord.t==='board'?{gap:10}:{});break}}
 if(s.lock.length){const e=s.lock.map(i=>S.ships[i]);if(!e.some(q=>q.side!==s.side&&S.ok(q))){/* 缠着友舰或俘获舰：扯开 */if(S.R()<.004*dt)for(const q of e)S.free(s,q);s.sail='battle'}else s.sail='stop';return}
 if(s.N.shy&&!o.pl&&s.ord.t!=='board'&&o.t!=='flee'&&shun(S,s)){avoid(S,s,-1);s.thr=1;turn(S,s,course(S,s,s.want));return}
 if(s.ord.t!=='board')avoid(S,s,o.t==='engage'&&T&&hypot(T.x-s.x,T.z-s.z)<150?T.id:-1);else avoid(S,s,T?.id)}
// ---------- 司令 ----------
const W={'Victory':[11,null],'Temeraire':[14,'Victory'],'Neptune':[11,'Temeraire'],'Leviathan':[10,'Neptune'],'Conqueror':[11,'Leviathan'],'Britannia':[10,'Conqueror'],'Agamemnon':[10,'Britannia'],'Ajax':[9,'Agamemnon'],'Orion':[2,'Ajax'],'Minotaur':[8,'Orion'],'Spartiate':[8,'Minotaur'],'Royal Sovereign':[17,null],'Belleisle':[18,null],'Mars':[19,null],'Tonnant':[20,null],'Bellerophon':[21,null],'Colossus':[23,null],'Achille':[25,null],'Dreadnought':[29,null],'Polyphemus':[28,null],'Revenge':[30,null],'Swiftsure':[27,null],'Defiance':[29,null],'Thunderer':[31,null],'Defence':[30,null],'Prince':[31,null]};
export function admiral(S,init){const A=S.ships;if(init){const cf=A.filter(s=>s.side===0&&s.k==='line'),by=n=>A.find(s=>s.side===1&&s.en===n);S.cf=cf;cf.forEach((s,i)=>{s.ord={t:'line',lead:i?cf[i-1].id:null,h:brg(s.b*.3+3),gap:222};s.sail='battle';s.react=s.div===0?0:240+420*S.R()*(1.6-s.will)});for(const s of A){if(s.k==='frig'){s.ord={t:'watch',dx:s.x-S.flagN[s.side].x,dz:s.z-S.flagN[s.side].z};continue}if(s.side!==1)continue;if(s.en==='Africa'){s.ord={t:'break',T:cf[10].id,up:1,off:-160};continue}const w=W[s.en];if(!w)continue;s.ord=w[1]?{t:'col',lead:by(w[1]).id,T:cf[w[0]].id,gap:220}:{t:'break',T:cf[w[0]].id,up:1};s.sail='stun'}S.ph=0;return}
 if(S.tick%40)return;const F=S.cf;
 // 联合舰队：战线被冲破后，中军后卫各舰陆续自行接战；前卫到两点左右才掉头
 let joined=S.joined;if(!joined){for(const s of A)if(s.side===1&&s.near[0]&&s.near[0].d<220&&S.ok(s.near[0].e)){S.joined=joined=S.t;break}}if(joined){for(const s of F)if(s.ord.t==='line'&&s.react&&!s.ord.at)s.ord.at=S.t+s.react}
 if(!S.van&&(S.clock>13.55*3600)&&S.adm[0].auto!==false){S.van=1;S.say({k:'msg',s:'联合舰队前卫开始掉头',u:F[3].id,side:0,big:1});F.filter(s=>s.div===0||s.en==='San Agustín'||s.en==='Héros').forEach((s,i)=>{if(!S.ok(s)||s.ord.pl||s.ord.t!=='line')return;const go=['Formidable','Scipion','Duguay-Trouin','Mont-Blanc'].includes(s.en)&&S.R()<.85,T=F[11];s.ord=go?{t:'wear',x:T.x-900-i*60,z:T.z-900,go:1,h:brg(205)}:{t:'wear',x:T.x+(i-4)*60,z:T.z-450}})}
 if(!S.run&&S.adm[0].auto!==false){const c=S.count(0);if(c.lost>=13||S.clock>16.1*3600&&c.lost>5){S.run=1;const g=F.find(s=>s.en==='Príncipe de Asturias');S.say({k:'msg',s:S.ok(g)?'格拉维纳升起信号：能动的船跟他撤往加的斯':'联合舰队余下的船各自撤往加的斯',u:g.id,side:0,big:1});for(const s of F)if(S.ok(s)&&!s.ord.pl&&s.cap_>.35)s.ord={t:'flee'};for(const s of A)if(s.side===0&&s.k==='frig'&&S.ok(s))s.ord={t:'flee'}}}}
