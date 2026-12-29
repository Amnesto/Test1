// 冷战海战的规则：谁看得见谁、反舰导弹从发射到命中、舰空导弹、近防炮、箔条和干扰、反潜火箭和自导鱼雷、舰载直升机、导弹艇和导弹舰的打法。
// 导弹一枚枚单独飞：助推、巡航、弹上雷达开机、末段。被发现得多晚、来得及打几发、骗不骗得走，都按当时的位置和速度算。飞行和装填一样按两倍速走
import {SSM,SAM,CIW,ROC,RKT,HEL,samR} from './nv_arm7.js';
import {hole,vital,deckH} from './nv_dmg.js';
import {gird} from './nv_brk.js';
import * as DK from './nv_deck.js';
import {down,prey} from './nv_air.js';
const {sin,cos,min,max,abs,hypot,PI,atan2,sqrt,pow,log,exp}=Math,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},cl=(x,a,b)=>x<a?a:x>b?b:x,KN=.5144;
const live=s=>!s.gone&&!s.sink&&!s.struck&&!s.fled&&s.water<1;
const world=(s,lx,lz)=>{const c=cos(s.h),n=sin(s.h);return[s.x+lx*c+lz*n,s.z-lx*n+lz*c]};
const S3=t=>t*t*(3-2*t);const tri=S=>S.R()+S.R()-1;
// 同一类消息隔一阵才说一次
function tell(S,key,gap,o){const T=S.mtl_??={};if(S.t-(T[key]??-1e9)<gap)return;T[key]=S.t;S.say({k:'msg',...o})}
// ---------- 船上的发射架在哪儿 ----------
const PC=new Map,MLK={mk7:'tal',mk10:'ter sm1e sm2',mk11:'tar sm1',mk13:'tar sm1',mk26:'sm1 sm2',zif:'m1 osa',b187:'m11',n7:'ura',dart:'dart',hq61:'hq61'};
export function posts(c){let P=PC.get(c.key);if(P)return P;P={ssm:[],sam:[],aw:[],rk:[],ciw:[],tt:[],pad:null};const f=c.fb||4,D=PI/180,two=(A,z,x,y,yaw,o={})=>{A.push({z,x,y,yaw,...o});if(x&&!o.one)A.push({z,x:-x,y,yaw:-yaw,...o})};
 for(const l of c.lay||[])switch(l[0]){
 case'bx':{const[,k,z,x=0,yaw=0,b=0,o={}]=l,q={k,one:o?.one},y=f+(b||0)+1.9;two(/asroc/.test(k)?P.aw:/^met/.test(k)?P.aw:/ssp|wolf/.test(k)?P.sam:P.ssm,z,x,y,yaw*D,q);if(/^met/.test(k))two(P.ssm,z,x,y,yaw*D,q);break}
 case'ml':{const[,k,z,d=0,o={}]=l;two(P.sam,z,o.x||0,f+(o.b||0)+2.6,d*D,{k:MLK[k]||k,one:o.one});break}
 case'slug':P.sam.push({z:l[1],x:0,y:f+(l[3]?.b||0)+3,yaw:(l[2]??180)*D,k:'slug'});break;
 case'wolf':P.sam.push({z:l[1],x:0,y:f+(l[3]||0)+1.8,yaw:(l[2]||0)*D,k:'wolf'});break;
 case'cat4':two(P.sam,l[1],l[2],f+(l[4]||0)+1.6,(l[3]??90)*D,{k:'cat'});break;
 case'vl':two(P.sam,(l[1]+l[2])/2,l[8]?.x||0,f+(l[7]||0)+.3,0,{k:'vl s300 kin',v:1});break;
 case'rb':two(P.rk,l[2],l[3]||0,f+(l[4]||0)+1.6,(l[5]||0)*D,{k:l[1]});break;
 case't3':two(P.tt,l[1],l[2]||0,f+(l[4]||0)+1,(l[3]??30)*D);break;
 case'ci':for(const[z,x,b,o]of l[3])two(P.ciw,z,x,f+(b??l[2]??0)+1.8,x?PI/2*Math.sign(x):z>0?0:PI,{k:l[1],one:o?.one||l[4]?.one});break;
 case'hd':P.pad={z:(l[1]+l[2])/2,x:l[5]?.x||0,y:f+(l[4]||0)+.05,z1:l[2]};break;case'fd':if(l[1].P&&l[1].hp)P.pad={z:l[1].hp[0],x:l[1].hp[1],y:f+l[1].h+.05};break}
 /* 有机库的：直升机从头一扇门里推出来 */if(P.pad?.z1!=null)for(const l of c.lay)if(l[0]==='hg'&&abs(l[1]-P.pad.z1)<7){const n=l[6]?.n||1,ww=(l[3]*2-.8)/n;P.pad.hz=(l[1]+l[2])/2;P.pad.hx=(l[6]?.x||0)-l[3]+.4+ww*.5}
 if(c.tta&&!P.tt.length)two(P.tt,c.L*-.12,c.B*.42,2.2,PI/2);if(c.sub&&c.roc)P.aw.push({z:c.L*.36,x:0,y:.3,yaw:0});PC.set(c.key,P);return P}
const post=(A,i,c)=>A.length?A[i%A.length]:{z:c.L*.2*(i&1?1:-1),x:0,y:(c.fb||4)+3,yaw:0};
const samAt=(c,k,i)=>{const P=posts(c).sam,A=P.filter(p=>p.k.split(' ').includes(k)||k==='ssp'&&p.k==='ssp');return post(A.length?A:P,i,c)};
// ---------- 开场 ----------
export function init(S){S.msl=[];S.sam=[];S.bal=[];S.hls=[];S.chf=[];S.mn_=0;S.see2=[new Set,new Set];for(const s of S.ships){const c=s.c,g=(L,f)=>(L||[]).map(f);
  s.cw={ssm:g(c.ssm,([k,n,p])=>({k,K:SSM[k],n,n0:n,ps:p||2,t:S.t+(S.E.cw===8?46+36*S.R():76+60*S.R())/S.GN,i:0})),sam:g(c.sam,([k,l,n,ch])=>({k,K:SAM[k],l,l0:l,n,n0:n,ch:ch||l,t:0,i:0,up:0})),ciw:g(c.ciw,([k,n])=>({k,K:CIW[k],n,am:CIW[k].am*n,r:0})),roc:c.roc?{k:c.roc[0],K:ROC[c.roc[0]],n:c.roc[1],t:0}:null,rkt:g(c.rkt,([k,n])=>({k,K:RKT[k],n,rd:8,t:0})),tta:c.tta?{n:c.tta[1],t:0}:null,chf:(c.chf||0)*2,rdr:1,hel:c.hel?{k:c.hel[0],K:HEL[c.hel[0]],n:c.hel[1],n0:c.hel[1],t:S.t+(20+40*S.R())/S.GN,up:0}:null};
  if(c.cv&&s.cw.hel&&c.hel[1]>1){/* 航母开场就有一架在天上当救生机，跟着航母飞，也搜潜艇 */const h=heli(S,s,'pat');h.st='go';h.y=60;h.v=30;[h.x,h.z]=world(s,-420,-60);h.gd=0}}}
// ---------- 谁看得见谁 ----------
// 大舰的雷达能照到三十来公里，小艇贴着海面，要近得多才分得出来；天上的飞机、直升机看得更远，看见了就报给全队
const size=e=>e.c.sub?.32:e.c.L<30?.42:e.c.L<48?.52:e.c.L<75?.66:e.c.L<115?.86:1;
const rad=(S,s,e)=>S.E.see*size(e)*(s.c.sub?.55:s.c.L<48?.68:s.c.L<100?.85:1)*(S.t-(e.mfT??-99)<20?1.25:1)*(.55+.45*(s.cw?.rdr??1));
export function sight(S){const R=[new Set,new Set];for(const e of S.ships){if(e.gone||e.fled)continue;const k=1-e.side;if(e.dive){if(!e.hd_)R[k].add(e.id);continue}let ok=false;for(const s of S.ships){if(s.side!==k||!S.ok(s)||s.dive>1)continue;if(hypot(s.x-e.x,s.z-e.z)<rad(S,s,e)){ok=true;break}}if(!ok)for(const h of S.hls)if(h.side===k&&h.y>8&&hypot(h.x-e.x,h.z-e.z)<30000*sqrt(size(e))){ok=true;break}if(!ok)for(const F of S.air)if(F.side===k&&F.st!=='q'&&hypot(F.x-e.x,F.z-e.z)<32000*sqrt(size(e))&&F.pl.some(p=>p.y>60)){ok=true;break}if(ok)R[k].add(e.id)}return S.see2=R}
// ---------- 反舰导弹 ----------
const kill=w=>1500*pow(w/454,.6);
const onway=(S,T)=>{let n=0;for(const m of S.msl)if(m.T===T.id&&!m.lost)n++;return n};
export const reach=k=>k==='bul'?8200:min(SSM[k].rg*.9,27000);
function mk(S,s,k,T,o){const K=SSM[k];S.msl.push({id:++S.mn_,k,K,s:s.id,side:s.side,T:T.id,T0:T.id,x:s.x,y:0,z:s.z,px:s.x,py:0,pz:s.z,h:s.h,ph:s.h,p:0,pp:0,v:0,st:'q',t:0,rg:K.rg*1.12,sd:S.R(),bad:S.R()>min(.97,K.rl*(.8+.2*s.N.ms))?.1+.8*S.R():0,...o})}
// 机载的：从挂架上掉下来再点火
export function fromAir(S,s,p,T){const[k,n]=p.A.asm;for(let i=0;i<n;i++)mk(S,s,k,T,{t:-i*1.1/S.GN,air:p,fx:p.x,fy:p.y-2,fz:p.z,fh:p.h,fv:p.v,off:i&1?-2.4:2.4});p.ld=false;s.act=T.act=S.t;tell(S,'air'+s.side,20,{s:`${s.nh}的${p.A.s}向${T.nh}发射${SSM[k].s}导弹`,u:s.id,side:s.side})}
// 一条船朝 T 打一波
function salvo(S,s,q,T){const n=min(q.n,q.ps);q.n-=n;q.t=S.t+(q.K.gp*n+34+14*S.R())/S.GN;for(let i=0;i<n;i++)mk(S,s,q.k,T,{t:-(1+i*q.K.gp)/S.GN,i:q.i++});s.act=T.act=S.t;s.mfT=S.t;S.say({k:'msg',s:`${s.nh}向${T.nh}发射 ${n} 枚${q.K.s}`,u:s.id,side:s.side,big:n>2&&q.K.w>400?1:0})}
// 该打谁：点了名的优先；大舰值得多打几枚，已经有足够多导弹在路上的就不再浪费
function ssmThink(S,s){const L=s.cw.ssm;if(!L.length||s.fp==='hold'||s.mfp==='hold'||s.ord.t==='flee'&&s.ord.pl)return;for(const q of L){if(q.n<=0||q.t>S.t)continue;const K=q.K,hit=kill(K.w);if(s.c.sub&&(K.surf?s.dive:s.dive>1))continue;let b=null,bv=0;for(const u of s.near){const e=u.e;if(!S.ok(e)||e.dive||u.d>K.rg*.92||u.d<K.mn)continue;/* 导弹艇没有数据链，得自己的雷达照得见才能打 */if(s.c.L<48&&u.d>rad(S,s,e))continue;const my=s.ord.T===e.id&&(s.ord.t==='engage'||s.ord.t==='torp');if(s.mfp==='aim'&&!my)continue;const sm=e.c.L<75;if(sm&&!my&&(K.w>400&&K.yt>25||S.R()<.6))continue;const want=min(q.ps*3,Math.ceil(max(.4,e.hp/hit)*1.9)),on=onway(S,e);if(on>=want)continue;let v=e.cost*(sm?.35:1)*(1-.45*on/want)*(1-.25*u.d/K.rg)*(e.wg&&!e.wg.dead?1.6:1)*(my?6:1)*(.85+.3*S.R());if(v>bv){bv=v;b=e}}if(b){salvo(S,s,q,b);return}}}
// 弹上雷达开机：在正前方那一片里挑回波最大、最近的
function lock(S,m,x,z,h,R0,w,not){let b=null,bv=1e9;for(const e of S.ships){if(e.side===m.side||e.gone||e.sink>.4||e.dive||e.id===not)continue;const d=hypot(e.x-x,e.z-z),a=abs(wrap(atan2(e.x-x,e.z-z)-h));if(d>R0||a>w)continue;if(e.c.L<48&&S.R()>(m.K.yt>25?.35:.65))continue;const v=d*(1+2.2*a)/pow(e.c.L,.6)*(.8+.4*S.R());if(v<bv){bv=v;b=e}}return b}
function fly(S,m,dt){const K=m.K,V=K.v*S.GN,s=S.ships[m.s];m.t+=dt;if(m.t<0)return true;
 if(m.st==='q'){/* 出筒 */if(m.air){m.x=m.fx+cos(m.fh)*m.off;m.z=m.fz-sin(m.fh)*m.off;m.y=m.fy;m.h=m.fh;m.v=m.fv;m.p=-.05}else{if(!live(s)){return false}const P=posts(s.c),q=s.c.sub?{x:0,z:s.c.L*.15,y:.3,yaw:0,v:1}:post(P.ssm,m.i,s.c);[m.x,m.z]=world(s,q.x,q.z);m.y=q.y;m.h=wrap(s.h+q.yaw);m.v=max(20,s.v);m.p=q.v?1.1:.30;m.post=q}m.px=m.x;m.py=m.y;m.pz=m.z;m.ph=m.h;m.pp=m.p;m.st='bst';m.d0=0;const T=S.ships[m.T],d=hypot(T.x-m.x,T.z-m.z),t=d/V;m.ax=T.x+(T.vx||0)*t;m.az=T.z+(T.vz||0)*t;m.dd=d;S.ev.push({k:'mls',m});return true}
 m.px=m.x;m.py=m.y;m.pz=m.z;m.ph=m.h;m.pp=m.p;m.v+=(V-m.v)*min(1,dt*(m.air?1.1:.9)*S.GN*.5);const st=m.v*dt;m.d0+=st;
 if(m.st==='fall'){m.p=max(-1.2,m.p-dt*.8);m.y+=sin(m.p)*st*.6;m.x+=sin(m.h)*cos(m.p)*st*.6;m.z+=cos(m.h)*cos(m.p)*st*.6;if(m.y<=0){S.ev.push({k:'msp',x:m.x,z:m.z,q:.8});return false}return true}
 if(m.bad&&m.d0>m.bad*m.dd){m.bad=0;m.st='fall';return true}
 if(m.d0>m.rg||m.lost&&(m.ld_=(m.ld_||0)+st)>9000){m.st='fall';return true}
 let T=m.T!=null?S.ships[m.T]:null,ax=m.ax,az=m.az,d=hypot(ax-m.x,az-m.z);
 if(m.st==='bst'&&m.t>3/S.GN)m.st='crs';
 if(m.st==='crs'){if(K.vis){/* 人看着飞 */if(!T||T.gone){m.lost=1;m.st='trm';m.T=null}else{ax=T.x;az=T.z;d=hypot(ax-m.x,az-m.z);if(d<5200)m.st='trm'}}else if(d<10500){const e=lock(S,m,m.x,m.z,m.h,15000,.42);m.st='trm';if(e){m.T=e.id;T=e}else{m.T=null;T=null;m.lost=1}}}
 if(m.st==='trm'&&T&&!m.lost){if(T.gone){m.lost=1;m.T=null}else{const t=hypot(T.x-m.x,T.z-m.z)/V;ax=T.x+(T.vx||0)*t;az=T.z+(T.vz||0)*t;d=hypot(T.x-m.x,T.z-m.z);
   if(!m.rl&&d<6800&&!K.vis){m.rl=1;if(decoy(S,m,T,K)){m.lost=1;m.dk=1;m.T=null}}
   if(m.T!=null&&d<st*.6+T.c.L*.32){const pz=.94*(T.c.L<48?(K.yt>25?.42:.62):T.c.L<75?.82:1);if(K.vis?S.R()<pz*.62:S.R()<pz){impact(S,m,T);return false}m.lost=1;m.T=null}
   else if(m.T!=null&&d<4200&&guard(S,m,T,d,dt))return false}}
 if(m.dk&&!m.dk2&&m.cx!=null){ax=m.cx;az=m.cz;d=hypot(ax-m.x,az-m.z);if(d<st*1.2){m.dk2=1;/* 穿过箔条云：前头要是还有别的船，有可能又咬上 */if(S.R()<.30){const e=lock(S,m,m.x,m.z,m.h,7000,.35,m.T0);if(e&&S.R()<.8){m.T=e.id;m.lost=0;m.dk=0;m.rl=1;tell(S,'re'+m.side,30,{s:`被引开的导弹又转向了${e.nh}`,u:e.id,side:e.side,bad:1})}}}}
 /* 转弯、爬高、贴海 */const want=m.lost&&!(m.dk&&!m.dk2)?m.h:atan2(ax-m.x,az-m.z),W=(m.st==='bst'?.75:m.st==='trm'?.42:.30)*S.GN*dt,e=wrap(want-m.h);m.h=wrap(m.h+(m.t*S.GN<.7?0:cl(e,-W,W)));const yc=m.st==='trm'&&(d<5200||m.lost)?K.yt:m.st==='bst'&&!m.air?max(K.y,45):K.y,dy=cl((yc-m.y)*.55,-m.v*.22,m.v*(m.p>.9?.7:.30))*dt;let vy=dy;if(m.t*S.GN<1.1&&!m.air)vy=sin(m.p)*st;const ph=atan2(vy,max(1,sqrt(max(1,st*st-vy*vy))));m.p+=cl(ph-m.p,-1.6*dt*S.GN,1.6*dt*S.GN);m.y=max(2,m.y+vy);const g=sqrt(max(0,st*st-vy*vy));m.x+=sin(m.h)*g;m.z+=cos(m.h)*g;return true}
// 箔条、有源干扰：先得知道导弹来了
function decoy(S,m,T,K){const N=T.N,W=T.cw,el=N.el||0,big=T.c.L>=90,on=live(T);if(!on)return false;let pc=0;if(W.chf>0&&S.R()<.62+.33*el){W.chf--;pc=.52+.38*el;const w=(S.wind.from+180)*PI/180,a=wrap(m.h+(S.R()<.5?1:-1)*(.9+.7*S.R())),r=210+190*S.R();const q={x:T.x+sin(a)*r,z:T.z+cos(a)*r,y:14,t:S.t,s:T.id,id:++S.mn_,wx:sin(w)*S.wind.kn*KN,wz:-cos(w)*S.wind.kn*KN};S.chf.push(q);m.cx=q.x;m.cz=q.z;S.ev.push({k:'chf',q,s:T.id})}const pe=(T.c.ecm??(big?1:.2))*el*.50,p=min(.93,1-(1-K.dc*pc)*(1-K.dc*pe));if(S.R()>=p)return false;if(m.cx==null){const a=m.h+(S.R()<.5?1:-1)*.12;m.cx=m.x+sin(a)*9000;m.cz=m.z+cos(a)*9000}T.dcy=(T.dcy||0)+1;tell(S,'dc'+T.id,16,{s:`${pc?'箔条':'干扰'}把一枚${K.s}从${T.nh}旁边引开了`,u:T.id,side:T.side,lo:1});return true}
// 最后几公里：近防炮和高射炮
function guard(S,m,T,d,dt){if(!live(T))return false;const N=T.N,W=T.cw,K=m.K,V=K.v*S.GN,sp=pow(300/max(300,K.v),.75),up=(.45+.55*W.rdr)*(.35+.65*T.n/T.n0)*(1-.6*min(1,T.fire));let q=0;for(const w of W.ciw)if(w.n>0&&w.am>0&&d<w.K.r&&(!w.off||w.off<S.t)){const n=min(2,w.n),k=1-pow(1-min(.85,w.K.k*N.ms*up),n);q+=-log(1-k)/(w.K.r/V);w.r+=dt*V/w.K.r*n;while(w.r>=1){w.r--;w.am--;if(w.am<=0){w.off=S.t+240/S.GN;w.am=w.K.am*w.n}}T.cwT=S.t;if(S.tick%2===0)S.ev.push({k:'ciw',s:T.id,m,g:w.k})}
 const a=T.c.aaf;if(a&&d<3600&&T.fp!=='hold'){const x=(a[0]*.0045+a[1]*.0075+a[2]*.0022)*(N.fx||1)*(T.aaD??1)*up;q+=min(.7,x)/(3600/V);if(S.tick%2===0)S.ev.push({k:'ciw',s:T.id,m,g:'gun'})}
 if(q&&S.R()<1-exp(-q*sp/K.hp*dt)){shotdown(S,m,T,'炮');return true}return false}
function shotdown(S,m,by,how){S.ev.push({k:'mdn',x:m.x,y:m.y,z:m.z,h:m.h,v:m.v});by.msk=(by.msk||0)+1;tell(S,'sd'+by.id,9,{s:`${by.nh}${how==='炮'?'的炮打爆了一枚':'拦下一枚'}${m.K.s}`,u:by.id,side:by.side})}
// 命中：先是动能和战斗部，再是没烧完的燃料；亚音速的战斗部小，要命的往往是火
export function impact(S,m,T,W_){const K=m.K,c=T.c,s=S.ships[m.s],w=W_||K.w,k=pow(w/454,.6)*(K.v>500&&!W_?1.18:1),fb=deckH(c),z=cl(tri(S)*.44,-.46,.46),sd=sin(wrap(m.h+PI-T.h))>0?0:1,lx=(sd?-1:1)*c.B*.42,top=K.yt>25||W_,y=top?fb*(.55+.9*S.R()):1+S.R()*max(1.5,fb*.8),b=c.ar?.b||0;/* 反舰导弹是对付薄皮船的，打不穿战列舰的舷侧装甲 */const pn=!(b>=100&&S.R()<.72*(c.ar.c||.6)&&w*2.1<b*(.8+.5*S.R())*4.5),hp=kill(w)*(K.v>500&&!W_?1.18:1)*(pn?1:.28);
 T.hp-=hp;T.hitT=S.t;T.act=s.act=S.t;T.dmg[sd]=min(1,T.dmg[sd]+hp/(T.hp0*.6));T.shook=(T.shook||0)+.16*k;S.hurt(T,S.pois((pn?44:12)*k*cl(T.n0/320,.25,1.7)),s);T.aaD=(T.aaD??1)*(1-.22*k*(c.L<130?1.6:1));
 let sn=null;if(pn){sn=gird(S,T,z,2.9*sqrt(k),1);hole(S,T,z,y<fb?min(y,2.2):1.6,1.5*k,sd);if(S.R()<.45)hole(S,T,z,-.5,.55*k,sd);vital(S,T,w/100*.8,1.7,320,z,min(y,1.2),true,1);if(S.R()<.018*k)S.magazine(T)}
 S.ignite(T,(pn?.16:.06)*(.7+.9*S.R())*min(1.5,k+.45)*(T.N.rp||1));
 const L=T.mt.filter(q=>q.up>0&&!(q.tr&&(c.ar?.t||0)>200));if(L.length&&S.R()<.42*k){const q=L[S.R()*L.length|0];q.up=0}
 /* 天线、发射架、近防炮都在甲板上 */const W=T.cw;W.rdr=max(.15,W.rdr-(top?.30:.16)*S.R()*k*cl(140/c.L,.5,1.6));for(const q of W.sam)if(q.l>0&&S.R()<.24*k*cl(130/c.L,.5,1.5))q.l--;for(const q of W.ssm)if(q.n>0&&S.R()<.20*k)q.n=q.n*S.R()|0;for(const q of W.ciw)if(q.n>0&&S.R()<.16*k)q.n--;if(W.hel?.n&&S.R()<.25*k&&z<-.1)W.hel.n--;
 const g=T.wg;if(g){g.hits+=pn?.8*k:.2;g.shut=max(g.shut,S.t+(pn?200:50)*(T.N.rp||1));if(pn){for(const t in g.k){const v=g.k[t],n=min(v.n,S.pois(v.n*.08));v.n-=n;g.lost+=n}DK.smash(S,T,lx,z*c.L,8);if((g.q.length||g.re.length>3)&&S.R()<.6)T.cvx=(T.cvx||0)+1}if(g.hits>=5&&!g.dead){g.dead=1;S.say({k:'msg',s:`${T.nh}的飞行甲板再也没法起降了`,u:T.id,side:T.side,bad:1,big:1})}}
 s.mh_=(s.mh_||0)+1;const[x,Z]=world(T,lx,z*c.L);S.ev.push({k:'mht',u:T.id,z,y,sd,lx,w,hk:k,pn:pn?1:0,x,Z,sn,v:K.v});if(!W_||S.R()<.4)S.say({k:'msg',s:pn?`${K.s}击中${T.nh}！`:`${K.s}打在${T.nh}的装甲上，没有穿进去`,u:T.id,side:T.side,bad:1,big:W_?0:1})}
// ---------- 舰空导弹 ----------
// 掠海来的导弹被地平线挡着，到十几公里才露头；高处的老远就照得见
const horizon=(S,s,y)=>4120*.55*(sqrt(cl(s.c.L*.17,5,26))+sqrt(max(1,y)))*(S.E.cw===8?1:.74)*(.45+.55*s.cw.rdr)*(.8+.05*min(4.5,s.N.fx||1));
const rx=(S,s)=>(S.E.cw===8?8:15)/s.N.ms/S.GN;
function threats(S,k){const L=[];for(const m of S.msl)if(m.side!==k&&m.st!=='q'&&m.st!=='fall'&&m.t>0)L.push({o:m,m:1,T:m.T,v:m.v,y:m.y});for(const F of S.air)if(F.side!==k)for(const p of F.pl)if(prey(p)&&p.y>3)L.push({o:p,m:0,T:F.T,v:p.v,y:p.y,ld:p.ld});for(const h of S.hls)if(h.side!==k&&h.y>6)L.push({o:h,m:0,he:1,v:h.v,y:h.y});return L}
function shootSam(S,s,q,o,kind,pk){const P=samAt(s.c,q.k,q.i++),[x,z]=world(s,P.x,P.z),a=atan2(o.x-x,o.z-z),d=hypot(o.x-x,o.z-z);q.n--;q.up++;S.sam.push({id:++S.mn_,k:q.k,K:q.K,s:s.id,side:s.side,q,o,kind,x,y:P.y,z,px:x,py:P.y,pz:z,h:P.v?a:wrap(a+cl(wrap(s.h+P.yaw-a),-.5,.5)),ph:a,p:P.v?1.35:max(.35,atan2((o.y||0)-P.y,d)),pp:.4,v:60,t:0,d0:0,pk});const m=S.sam.at(-1);m.ph=m.h;m.pp=m.p;S.ev.push({k:'mls',m,sam:1});s.fireT=s.act=S.t;s.cwT=S.t}
function airdef(S,s,L){const W=s.cw,me=s.dive||s.fp==='hold';if(!W.sam.length||me)return;const N=s.N,ew=1;let busy=false;for(const q of W.sam){if(q.l<=0||q.n<=0||q.t>S.t||q.up>=q.ch)continue;const K=q.K,area=K.rg>12000;let b=null,bv=1e9;for(const u of L){const o=u.o,d=hypot(o.x-s.x,o.z-s.z);if(d>K.rg*1.02||d>horizon(S,s,u.y))continue;const sn=o.dt_??=[1e9,1e9];if(sn[s.side]>S.t)sn[s.side]=S.t;busy=true;if(d<K.mn*(u.m?.8:.6))continue;if(S.t-sn[s.side]<rx(S,s))continue;if((o.on2||0)>=(u.m?area?1:2:1)+(u.ld&&d<14000?1:0))continue;const mine=u.T===s.id;if(u.m&&!mine){if(!area&&!(u.T!=null&&hypot(S.ships[u.T].x-s.x,S.ships[u.T].z-s.z)<2200))continue}if(u.m&&K.pm<=.005)continue;
   if(u.y<K.yl*.45&&!u.m&&K.yl>40)continue;let v=d/max(60,u.v)*(u.m?1:u.ld?1.6:u.he?4:2.6)*(mine?.6:1);if(v<bv){bv=v;b=u}}
  if(!b)continue;const o=b.o,low=b.y<K.yl?pow(max(.05,b.y/K.yl),.9):1;let pk;if(b.m){const M=o.K;pk=(M.yt>25?K.pm*.35+K.pk*.55:K.pm)/* 飞得又高又大的老导弹比掠海的好打得多 */*N.ms*low*pow(300/max(300,M.v),K.v>800?.35:.6)/pow(M.hp,K.w>=0?.7:.5)}else{const el=(b.he?S.ships[o.s]:S.ships[o.F.s]).N.el||0;pk=K.pk*N.ms*low*(1-.32*el)/pow(b.he?o.K.hp:o.A.hp,.35)}pk*=(.5+.5*W.rdr)*(.6+.4*s.sk);o.on2=(o.on2||0)+1;shootSam(S,s,q,o,b.m?'m':b.he?'h':'p',pk);q.t=S.t+K.rt/(max(1,q.l)*S.GN)*(.85+.3*S.R())}
 /* 天上没事：舰空导弹也能打看得见的水面目标 */if(!busy&&S.t>(s.sfT||0)&&!S.over){const T=s.ord.T!=null?S.ships[s.ord.T]:null;for(const q of W.sam){const K=q.K;if(!K.sf||q.l<=0||q.t>S.t||q.up||q.n<q.n0*.45)continue;let e=null,bd=min(K.rg*.8,18500);for(const u of s.near)if(S.ok(u.e)&&!u.e.dive&&u.d<bd&&u.d>K.mn&&(u.e.c.ar?.b||0)<150){const v=u.d*(u.e===T?.3:1);if(!e||v<e.v)e={o:u.e,v}}if(!e)continue;shootSam(S,s,q,e.o,'s',.70*N.ms*(e.o.c.L<48?.62:1));q.t=S.t+K.rt/S.GN*1.6;s.sfT=S.t+K.rt*1.4/S.GN;tell(S,'sf'+s.id,60,{s:`${s.nh}用${K.s}打${e.o.nh}`,u:s.id,side:s.side});break}}}
function samFly(S,m,dt){const K=m.K,o=m.o,V=K.v*S.GN;m.px=m.x;m.py=m.y;m.pz=m.z;m.ph=m.h;m.pp=m.p;m.t+=dt;m.v+=(V-m.v)*min(1,dt*1.4);const st=m.v*dt;m.d0+=st;const dead=m.kind==='s'?o.gone:m.kind==='m'?o.gone_||o.st==='fall':m.kind==='h'?o.st==='fall'||o.st==='gone':!prey(o);if(dead||m.d0>K.rg*1.35||m.t>70){off(m);if(!dead||S.R()<.5)S.ev.push({k:'mdt',x:m.x,y:m.y,z:m.z});return false}
 const oy=m.kind==='s'?5:o.y,ov=m.kind==='s'?o.v:o.v||0,d=hypot(o.x-m.x,oy-m.y,o.z-m.z),t=d/(m.v+1);const X=o.x+sin(o.h)*ov*t*.9,Z=o.z+cos(o.h)*ov*t*.9,dd=hypot(X-m.x,Z-m.z);/* 打远的先爬高再压下来 */const lift=m.kind==='s'?min(260,dd*.05):dd>9000?min(1600,dd*.10):0;
 if(d<st*1.15+12){off(m);if(S.R()<m.pk){if(m.kind==='s'){impact(S,m,o,K.sf);return false}m.x=o.x;m.y=o.y;m.z=o.z;S.ev.push({k:'mdt',x:m.x,y:m.y,z:m.z,hit:1});const s=S.ships[m.s];if(m.kind==='m'){o.gone_=1;shotdown(S,o,s,K.s)}else if(m.kind==='h')hdown(S,o,s);else{down(S,o,s);tell(S,'sp'+s.id,12,{s:`${s.nh}的${K.s}打下一架${o.A.s}`,u:s.id,side:s.side})}}else{S.ev.push({k:'mdt',x:m.x+tri(S)*40,y:max(3,m.y+tri(S)*30),z:m.z+tri(S)*40});if(m.kind==='p'&&S.R()<.12)o.dm=1}return false}
 const W=1.5*dt*S.GN,e=wrap(atan2(X-m.x,Z-m.z)-m.h);m.h=wrap(m.h+(m.t<.4?0:cl(e,-W,W)));const pw=atan2(oy+lift-m.y,max(20,dd));m.p+=cl(pw-m.p,-W,W);if(m.t<.5&&m.p>1)m.p=max(1.1,m.p);const g=cos(m.p)*st;m.x+=sin(m.h)*g;m.z+=cos(m.h)*g;m.y=max(2.5,m.y+sin(m.p)*st);return true}
const off=m=>{if(m.q)m.q.up=max(0,m.q.up-1);if(m.o.on2)m.o.on2--};
// ---------- 空空导弹 ----------
export function aam(S,F,p,e,d3,ang){const A=p.A,L=A.aam;p.mi??=L.map(a=>a[2]);if(p.mt>S.t||p.e_m>0&&p.e_o===e)return;for(let i=0;i<L.length;i++){const[R,k,,tl]=L[i];if(!p.mi[i]||d3>R*1.6||d3<520||ang>.42)continue;/* 老式红外弹只认尾喷口 */const as=abs(wrap(atan2(e.x-p.x,e.z-p.z)-e.h));if(tl&&as>.85)continue;if((e.on2||0)>=2)continue;p.mi[i]--;p.mt=S.t+(3+2*p.sd);const N=S.ships[F.s].N,M=S.ships[e.F.s].N,pk=k*sqrt(N.pi||1)/(M.pi||1)*(e.A.r==='f'?1:1.12)*(e.y<60?.7:1);e.on2=(e.on2||0)+1;S.sam.push({id:++S.mn_,k:R>3000&&!(A===undefined)&&L.length>1&&i<L.length-1?'aim7':'aim9',K:{v:R>3000?620:560,rg:R*1.7,s:'空空导弹'},s:F.s,side:F.side,q:null,o:e,kind:'p',x:p.x,y:p.y-1,z:p.z,px:p.x,py:p.y-1,pz:p.z,h:p.h,ph:p.h,p:p.p,pp:p.p,v:p.v,t:0,d0:0,pk,aa:1});S.ev.push({k:'mls',m:S.sam.at(-1),aa:1});p.am=max(p.am,2);return}}
// ---------- 潜艇和反潜 ----------
const son=c=>c.son??(c.dd?1:c.sub?1:c.L>90&&!c.cv?.45:0);
const noise=s=>(s.N.qt||1)*(s.c.qt||1)*(s.c.nuc?1:s.c.sub&&s.dive?.55:1)*(.55+.9*min(1.1,abs(s.v)/((s.c.vs||s.c.vk)*KN*2)));
export function spot(S,s){const q=noise(s),f=S.t-(s.trf??-999)<30||S.t-(s.mfT??-999)<30,deep=s.dive>1;let c=0;for(const e of S.ships){if(e.side===s.side||!S.ok(e)||e.c.mas)continue;const d=hypot(e.x-s.x,e.z-s.z),k=son(e.c),own=1-.5*min(1,abs(e.v)/(e.c.vk*KN*2));let r=k*(e.N.so||.5)*(e.c.sub?6800*pow(q,.5):5200*pow(q,.42))*own*(deep?.82:1)*(s.dqT>S.t?.25:1);if(f)r=max(r,3200*(e.N.so||.5)+1200);if(!deep&&d<700)r=max(r,700);if(d<r&&S.R()<.17*(1.25-d/r)){c=1;if(!(s.spT>S.t)&&S.t-(s.spM||-999)>60){s.spM=S.t;S.say({k:'msg',s:`${e.nh}的声呐抓到了潜艇`,u:e.id,side:e.side,lo:1})}}}
 if(c)s.spT=max(s.spT??-1,S.t+(deep?22:34));if(s.spT>S.t)s.lk={x:s.x,z:s.z,t:S.t};else if(f&&!(s.lk&&s.lk.t>=(s.trf??-999)))s.lk={x:s.x,z:s.z,t:S.t}}
// 自导鱼雷入水：ok 抓住了就一直跟着
function lwt(S,by,x,z,T,ok,dly,o={}){const a=atan2(T.x-x,T.z-z);S.tps.push({x,z,h:a+(ok?0:tri(S)*.5),v:(by.N.tv1||22)*S.MV*(T.dive?1:.95),rg:5200,t:-dly,side:by.side,by:by.id,id:++S.tpn,ww:1,lw:1,hg:ok?T.id:null,d0:hypot(T.x-x,T.z-z),wh:.34,tq:.95,...o})}
const pT=(S,s,T,k)=>cl(k*(s.N.hm||0)/.34*(T.dive>1?.85:1)*(1-.4*(T.N.el||0)*(T.c.nuc?1:.5)),0,.92);
function aswThink(S,s){const W=s.cw;if(!(W.roc||W.rkt.length||W.tta)||s.dive&&!(W.roc?.k==='subroc'))return;let b=null,bd=1e9;for(const e of S.ships)if(e.side!==s.side&&e.c.sub&&S.ok(e)&&e.dive&&e.spT>S.t){const d=hypot(e.x-s.x,e.z-s.z);if(d<bd){bd=d;b=e}}if(!b)return;const r=W.roc;if(s.dive)return;
 if(r&&r.K.k&&r.n>0&&r.t<=S.t&&bd<r.K.rg&&bd>r.K.mn&&!(b.on3>1)){r.n--;r.t=S.t+r.K.t/S.GN;const t=bd/(300*S.GN)+1,X=b.x+(b.vx||0)*t+tri(S)*140,Z=b.z+(b.vz||0)*t+tri(S)*140,P=post(posts(s.c).aw,r.n,s.c),[x,z]=world(s,P.x,P.z);b.on3=(b.on3||0)+1;S.bal.push({id:++S.mn_,k:'asr',m:r.K.m,x0:x,y0:P.y,z0:z,x1:X,z1:Z,t0:S.t,T:t,H:min(420,bd*.12),s:s.id,o:b.id,ok:S.R()<pT(S,s,b,r.K.k*1.7)});S.ev.push({k:'mls',m:{x,y:P.y,z,h:atan2(X-x,Z-z),p:.6,K:{w:100}},asr:1});s.act=S.t;tell(S,'as'+s.id,40,{s:`${s.nh}向潜艇发射${r.K.n.replace(/[「」]/g,'')}`,u:s.id,side:s.side});return}
 for(const q of W.rkt){const K=q.K;if(q.t>S.t||q.rd<=0||bd>K.rg||bd<(K.mn||60))continue;q.t=S.t+K.t/S.GN;q.rd--;const n=min(24,K.n0*min(2,q.n)),t=1.2+bd/(230*S.GN),eg=(1.55-.6*s.N.so)*(22+bd*.020),X=b.x+(b.vx||0)*t+tri(S)*eg,Z=b.z+(b.vz||0)*t+tri(S)*eg,sp=K.n0>12?46:34+bd*.008;const L=[];for(let i=0;i<n;i++){const a=i/n*6.283,r=sp*sqrt(((i*7)%n+.5)/n),x=X+sin(a)*r,z=Z+cos(a)*r,tt=t+i*.10;L.push([x,z,tt]);S.dcs.push({x,z,y:tri(S)*16,t:S.t+tt+2.2,T:b.id,s:s.id,rk:1})}const P=post(posts(s.c).rk,0,s.c),[x,z]=world(s,P.x,P.z);S.ev.push({k:'rbu',s:s.id,x,y:P.y,z,L,q:q.k});b.dqT=S.t+t+8;s.act=S.t;return}
 const a=W.tta;if(a&&a.n>0&&a.t<=S.t&&bd<4600&&bd>350){a.n--;a.t=S.t+40/S.GN;const P=post(posts(s.c).tt,a.n,s.c),[x,z]=world(s,P.x*1.5,P.z);lwt(S,s,x,z,b,S.R()<pT(S,s,b,.40*(1.15-bd/5200)),1.2);S.ev.push({k:'msp',x,z,q:.3})}}
// 潜艇打潜艇：听得见对方就放自导鱼雷
function subThink(S,s){if(!s.tor||S.t<s.torT||!(s.N.hm>0)||s.fp==='hold')return;for(const q of s.near){if(q.d>(S.E.cw===8?7200:3800))break;const e=q.e;if(!e.c.sub||!e.dive||!S.ok(e)||e.hd_||q.d<500)continue;s.tor--;s.torT=S.t+80/S.GN;s.trf=S.t;s.act=S.t;lwt(S,s,s.x+sin(s.h)*s.c.L*.5,s.z+cos(s.h)*s.c.L*.5,e,S.R()<pT(S,s,e,.34*(1.1-q.d/12000)),0,{lw:2,wh:.8,rg:9000,v:(s.N.tv1||22)*S.MV});tell(S,'ss'+s.id,30,{s:`${s.nh}向敌方潜艇放出鱼雷`,u:s.id,side:s.side});return}}
// 自导、线导：每一步拐一点弯
export function steer(S,p,dt){if(p.t<0)return;let o=p.hg!=null?S.ships[p.hg]:null;if(o&&(o.gone||o.sink>.3)){p.hg=null;o=null}
 if(!o&&p.hk&&!p.lost){/* 重型鱼雷：线导着开到跟前，声自导头再接手 */const T=p.wT!=null?S.ships[p.wT]:null;if(T&&!T.gone){const d=hypot(T.x-p.x,T.z-p.z);if(d<1300){if(S.R()<(T.N.el||0)*.30*(S.E.cw===8?1:.5)){p.lost=1;return}p.hg=T.id;o=T}else if(p.wg)o=T}else for(const e of S.ships)if(e.side!==p.side&&!e.gone&&!e.dive&&(e.c.dr||9)>2.5&&hypot(e.x-p.x,e.z-p.z)<900){p.hg=e.id;o=e;break}}
 if(!o)return;const d=hypot(o.x-p.x,o.z-p.z),t=d/p.v,X=o.x+(o.vx||0)*t,Z=o.z+(o.vz||0)*t,e=wrap(atan2(X-p.x,Z-p.z)-p.h),W=.34*dt;if(p.hg!=null&&d<260&&abs(e)>1.6){p.hg=null;p.lost=1;return}p.h=wrap(p.h+cl(e,-W,W))}
// ---------- 直升机 ----------
function heli(S,s,tk){const H=s.cw.hel,K=H.K,P=posts(s.c).pad||{x:0,z:-s.c.L*.4,y:s.c.fb||4};H.n--;H.up++;const[x,z]=world(s,P.x,P.z),h={id:++S.mn_,k:H.k,K,s:s.id,side:s.side,st:'spin',tk,x,y:P.y,z,px:x,py:P.y,pz:z,h:s.h,ph:s.h,p:0,pp:0,r:0,pr:0,v:0,vx:s.vx||0,vz:s.vz||0,t:0,tp:K.tp,ms:K.ms?K.ms[1]:0,fu:S.t+1500,hp:K.hp,rt:0,rs:0,gd:1,sd:S.R(),P,T:null};S.hls.push(h);return h}
export const hok=h=>h.st!=='gone'&&h.st!=='fall';
function hdown(S,h,by){if(!hok(h))return;h.st='fall';h.ft=0;S.ev.push({k:'hdn',h});S.say({k:'msg',s:`${by?by.nh+'打下一架':''}${h.K.s}${by?'':'坠海'}`,u:h.s,side:h.side,bad:1});const s=S.ships[h.s];s.cw.hel.up--}
const contact=(S,k,s,R)=>{let b=null,bd=R;for(const e of S.ships)if(e.side!==k&&e.c.sub&&S.ok(e)&&e.dive&&e.lk&&S.t-e.lk.t<260){const d=hypot(e.lk.x-s.x,e.lk.z-s.z);if(d<bd){bd=d;b=e}}return b};
function heloThink(S,s){const H=s.cw.hel;if(!H||H.n<=0||H.t>S.t||!live(s)||s.dive||S.over||s.fire>.4||abs(s.list)>.1)return;const subs=S.ships.some(e=>e.side!==s.side&&e.c.sub&&S.ok(e)),mx=H.n0>8?3:H.n0>3?2:1;if(H.up>=mx)return;let tk=null,T=null;if(H.K.ms){for(const q of s.near)if(S.ok(q.e)&&!q.e.dive&&q.e.c.L<100&&q.d<42000){tk='str';T=q.e.id;break}}if(!tk&&subs)tk='pat';if(!tk){/* 没有潜艇可找，就往前飞当眼睛 */if(H.up||S.E.cw!==8)return;tk='pat'}H.t=S.t+60/S.GN;const h=heli(S,s,tk);h.T=T}
function hfly(h,X,Y,Z,V,dt,o={}){const dx=X-h.x,dz=Z-h.z,d=hypot(dx,dz)||1,ac=6.5,u=min(V,sqrt(2*ac*.6*d)),bx=o.vx||0,bz=o.vz||0,ax=dx/d*u+bx-h.vx,az=dz/d*u+bz-h.vz,l=hypot(ax,az)||1,k=min(1,ac*dt/l);const gx=ax*k/dt,gz=az*k/dt;h.vx+=ax*k;h.vz+=az*k;h.x+=h.vx*dt;h.z+=h.vz*dt;h.y+=cl((Y-h.y)*.5,-7,8)*dt;h.v=hypot(h.vx,h.vz);const hd=o.h??(h.v>9?atan2(h.vx,h.vz):h.h),e=wrap(hd-h.h);h.h=wrap(h.h+cl(e,-.8*dt,.8*dt));const c=cos(h.h),n=sin(h.h),f=gx*n+gz*c,sd=gx*c-gz*n;h.p+=(cl(-f*.035-h.v*.0012,-.32,.28)-h.p)*min(1,dt*2);h.r+=(cl(-sd*.05,-.4,.4)-h.r)*min(1,dt*2);return d}
function hstep(S,h,dt){h.px=h.x;h.py=h.y;h.pz=h.z;h.ph=h.h;h.pp=h.p;h.pr=h.r;const K=h.K,s=S.ships[h.s],V=K.kt*KN*1.7,P=h.P;h.t+=dt;if(!h.fd)h.rs=min(1,h.rs+dt*.22);
 const stay=(u=0)=>{const lx=P.x+((P.hx??P.x)-P.x)*u,lz=P.z+((P.hz??P.z)-P.z)*u,[x,z]=world(s,lx,lz);h.lx=lx;h.lz=lz;h.x=x;h.z=z;h.y=P.y+(s.y_||0);h.h=s.h;h.vx=s.vx||0;h.vz=s.vz||0;h.p=h.r=0};
 switch(h.st){
 case'spin':if(!live(s)){h.st='gone';return}{/* 推出机库、展开旋翼、开车 */const a=P.hz!=null?6:0;stay(1-S3(min(1,h.t/(a||1))));h.fd=h.t<a+1.5?1:0;h.gd=1;if(h.t>a+7)h.st='lift',h.t=0;return}
 case'lift':{const k=min(1,h.t/7),[x,z]=world(s,P.x+(h.sd<.5?1:-1)*k*k*(s.c.B*.5+26),P.z-k*k*18);hfly(h,x,P.y+3+k*16,z,18,dt,{vx:s.vx,vz:s.vz,h:s.h});if(h.t>8){h.st='go';h.t=0;h.gd=0}return}
 case'go':{const b=S.over||!live(s)&&!s.cw.hel?null:goal(S,h,s);if(!b){h.st='home';return}const d=hfly(h,b.x,b.y,b.z,V,dt);
   if(h.tk==='str'){const T=S.ships[h.T];if(!T||!S.ok(T)||!h.ms){h.st='home';return}const q=hypot(T.x-h.x,T.z-h.z);if(q<K_r(K)&&h.t>4&&abs(wrap(atan2(T.x-h.x,T.z-h.z)-h.h))<.4){h.t=0;h.ms--;mk(S,s,K.ms[0],T,{t:0,air:h,fx:h.x,fy:h.y-1.4,fz:h.z,fh:h.h,fv:h.v,off:h.ms&1?1.6:-1.6});tell(S,'hs'+h.id,40,{s:`${K.s}直升机向${T.nh}发射${SSM[K.ms[0]].s}`,u:s.id,side:s.side})}return}
   if(d<70&&b.dip){h.st='dip';h.t=0;h.dx=b.x;h.dz=b.z}else if(b.c)listen(S,h,s,dt,2300);return}
 case'dip':{/* 悬停，把声呐放进水里听 */hfly(h,h.dx,15,h.dz,6,dt,{h:h.h});h.cab=min(1,(h.cab||0)+dt*.3);if(h.t>5)listen(S,h,s,dt,4300);if(h.t>17&&!(h.hot>S.t)||h.t>60){h.cab=0;h.st='go';h.t=0;h.nd=(h.nd||0)+1;h.wp=null}return}
 case'home':{let c=live(s)?s:null;if(c&&(abs(c.list)>.12||c.fire>.6))c=null;if(!c){c=S.ships.find(q=>q.side===h.side&&live(q)&&q.cw.hel&&posts(q.c).pad);if(c){h.s=c.id;h.P=posts(c.c).pad;c.cw.hel.up++}else{h.st='fall';h.ft=0;S.ev.push({k:'hdn',h});return}}const[x,z]=world(c,h.P.x,h.P.z-c.c.L*.5-55),d=hfly(h,x+(c.vx||0)*4,h.P.y+22,z+(c.vz||0)*4,V,dt,{vx:c.vx,vz:c.vz});h.gd=min(1,h.gd+(d<900?dt*.3:0));if(d<45){h.st='land';h.t=0}return}
 case'land':{const c=s;if(!live(c)){h.st='home';return}const[x,z]=world(c,h.P.x,h.P.z),d=hypot(x-h.x,z-h.z),Y=h.P.y+(c.y_||0);h.gd=1;if(d>2.2&&!h.set){hfly(h,x,Y+7+d*.10,z,9,dt,{vx:c.vx,vz:c.vz,h:c.h})}else{h.set=1;const[a,b]=world(c,h.P.x,h.P.z);h.x+=(a-h.x)*min(1,dt*3)+(c.vx||0)*dt;h.z+=(b-h.z)*min(1,dt*3)+(c.vz||0)*dt;h.h=wrap(h.h+cl(wrap(c.h-h.h),-.5*dt,.5*dt));h.p*=.7;h.r*=.7;h.y=max(Y,h.y-1.7*dt);if(h.y<=Y+.02){h.st='down';h.t=0}}return}
 case'down':if(!live(s)){h.st='gone';return}stay(P.hz!=null?S3(cl((h.t-11)/6,0,1)):0);h.rs=max(0,1-h.t/9);h.fd=h.t>9.5?1:0;if(h.t>(P.hz!=null?17:11)){h.st='gone';const H=s.cw.hel;H.n++;H.up--;H.t=S.t+150/S.GN}return;
 case'fall':{h.ft+=dt;h.h=wrap(h.h+2.6*dt);h.p+=(-.35-h.p)*dt;h.r+=(.4-h.r)*dt;h.vy=(h.vy||0)-7*dt;h.x+=h.vx*dt;h.z+=h.vz*dt;h.vx*=.98;h.vz*=.98;h.y+=h.vy*dt;if(h.y<=0){h.st='gone';S.ev.push({k:'spl',x:h.x,z:h.z,q:1.2})}return}}}
const K_r=K=>SSM[K.ms[0]].rg*.85;
// 去哪儿：有接触就奔接触点，绕着往外搜；没有就在船队前头来回听
function goal(S,h,s){if(S.t>h.fu&&!s.c.cv||h.tk==='str'&&!h.ms||!h.tp&&!h.ms)return null;if(h.tk==='str'){const T=S.ships[h.T];if(!T||!S.ok(T)){return null}const a=atan2(h.x-T.x,h.z-T.z),r=K_r(h.K)*.8;return{x:T.x+sin(a)*r,z:T.z+cos(a)*r,y:45}}
 const e=contact(S,h.side,h,h.K.kt>110?16000:9000);if(e){const on=e.spT>S.t,q=on?e:e.lk,a=h.id*2.4+(h.nd||0)*2.1,r=on?h.K.dip?650:180:h.K.dip?900+(h.nd||0)*260:400+90*((S.t-e.lk.t)|0)**.5;return{x:q.x+(on?(e.vx||0)*6:0)+sin(a)*r,z:q.z+(on?(e.vz||0)*6:0)+cos(a)*r,y:h.K.dip?34:55,dip:h.K.dip,c:1}}
 if(!h.wp||hypot(h.wp[0]-h.x,h.wp[1]-h.z)<60&&!h.K.dip){const B=S.pl?.[h.side]?.eb,a0=B?atan2(B.x-s.x,B.z-s.z):s.h,a=a0+((h.nd||0)%4-1.5)*.55+tri(S)*.2,r=2600+((h.nd||0)*7%5)*700;h.wp=[s.x+sin(a)*r+(s.vx||0)*20,s.z+cos(a)*r+(s.vz||0)*20];h.nd=(h.nd||0)+(h.K.dip?0:1)}return{x:h.wp[0],z:h.wp[1],y:h.K.dip?40:70,dip:h.K.dip,c:1}}
function listen(S,h,s,dt,R0){if(S.tick%8!==h.id%8)return;for(const e of S.ships){if(e.side===h.side||!e.c.sub||!S.ok(e)||!e.dive)continue;const d=hypot(e.x-h.x,e.z-h.z),r=R0*h.K.as*pow(noise(e),.4)*(e.dive>1?.85:1);if(d>r&&!(e.spT>S.t&&d<2600))continue;if(d<r&&S.R()<.30){e.spT=max(e.spT??-1,S.t+26);e.lk={x:e.x,z:e.z,t:S.t};h.hot=S.t+10;if(S.t-(e.spM||-999)>60){e.spM=S.t;S.say({k:'msg',s:`${s.nh}的${h.K.s}直升机听到了潜艇`,u:s.id,side:s.side,lo:1})}}
  if(e.spT>S.t&&h.tp>0&&d<2400&&S.t>(h.dt_2||0)){h.tp--;h.dt_2=S.t+45/S.GN;const a=atan2(e.x-h.x,e.z-h.z),x=h.x+sin(a)*12,z=h.z+cos(a)*12;lwt(S,s,x,z,e,S.R()<pT(S,s,e,.44*(1.15-d/4200)),2.4);S.ev.push({k:'htp',h,x,z});tell(S,'ht'+h.id,20,{s:`${s.nh}的${h.K.s}投下反潜鱼雷`,u:s.id,side:s.side});if(h.st==='dip')h.t=0;return}}}
// 近处的高射炮打直升机
function hflak(S,s){const a=s.c.aaf;if(!a||!live(s)||s.dive||s.fp==='hold')return;for(const h of S.hls)if(h.side!==s.side&&hok(h)&&h.y>7){const d=hypot(h.x-s.x,h.z-s.z);if(d<4200&&S.R()<(a[0]*.0011+(d<2600?a[1]*.0024+a[2]*.0009:0))*(s.N.fx||1)*(1.2-d/4200)*8/h.hp){hdown(S,h,s);return}if(d<4200)S.ev.push({k:'ciw',s:s.id,m:h,g:'gun'})}}
// ---------- 舰长 ----------
const arms=s=>{let n=0,r=0;if(s.cw)for(const q of s.cw.ssm)if(q.n>0){n+=q.n;r=max(r,q.K.rg)}return[n,r]};
// 还没看见人：朝敌人大致的方向压过去
const press=(S,s,k)=>{const B=S.pl?.[s.side]?.eb;if(!B)return false;s.want=atan2(B.x-s.x,B.z-s.z)+((s.li??0)%5-2)*.05;s.sail='full';s.thr=k;s.act_='watch';return true};
// 返回 true 已经安排好，false/undefined 交给原来的打法
export function captain(S,s,T,nd,X){const c=s.c,o=s.ord;if(c.cv)return;if(o.t==='move'||o.t==='stop'||o.t==='flee'||o.t==='head'||o.t==='follow'||o.t==='abr'||o.t==='col'||o.t==='lead')return;
 if(c.dd&&!o.pl&&escort(S,s,X))return true;
 const[n,r]=arms(s);
 if(c.sub){if(!n)return;/* 带导弹的潜艇：远远地打，打光了再摸上去放鱼雷 */const K=s.cw.ssm.find(q=>q.n>0).K;let b=T&&S.ok(T)&&!T.dive?T:null,bd=b?hypot(b.x-s.x,b.z-s.z):1e9;if(!b)for(const q of s.near)if(S.ok(q.e)&&!q.e.dive&&q.e.c.L>75){b=q.e;bd=q.d;break}if(!b)return;if(s.spT>S.t&&s.near.some(q=>q.d<4000&&(q.e.c.dd||q.e.c.sub)))return;
  if(bd>K.rg*.8){s.want=atan2(b.x-s.x,b.z-s.z);s.sail='full';s.thr=.7;s.act_='mslr';s.dive=1;return true}if(K.surf){/* 得浮上来，竖起天线 */const near=s.near.some(q=>q.d<9000&&S.ok(q.e));if(near)return;s.dive=0}else s.dive=1;s.want=wrap(atan2(b.x-s.x,b.z-s.z)+(bd<K.rg*.5?2.2:1.3)*(s.id&1?1:-1));s.sail='full';s.thr=.5;s.act_='mslr';return true}
 if(c.mas){/* 大导弹打不着小艇，碰上小艇就用炮 */const T0=T&&S.ok(T)&&!T.dive?T:s.near.find(q=>S.ok(q.e)&&!q.e.dive)?.e,gn=T0&&T0.c.L<75&&s.cw.ssm.every(q=>!q.n||q.K.w>400)&&!s.near.some(q=>q.e.c.L>=75&&S.ok(q.e)&&q.d<24000);if(!n||gn){if(!gn&&s.cw.ssm.length&&!s.tor&&!o.pl){/* 导弹打完，掉头就跑 */s.ord={t:'flee',h:s.fh};return true}if(s.tor)return;/* 鱼雷艇走原来的路子 */
   let b=T&&S.ok(T)?T:null;if(!b)for(const q of s.near)if(S.ok(q.e)&&!q.e.dive){b=q.e;break}if(!b)return press(S,s,.75)||undefined;X.duel(S,s,b,{gap:b.c.L<75?900:1500});return true}
  let b=T&&S.ok(T)&&!T.dive?T:null;if(!b){let v0=1e9;for(const q of s.near){const e=q.e;if(!S.ok(e)||e.dive)continue;const v=q.d*(e.c.L<75?3:1);if(v<v0){v0=v;b=e}}}if(!b)return press(S,s,.8)||undefined;const d=hypot(b.x-s.x,b.z-s.z),a=atan2(b.x-s.x,b.z-s.z);s.sail='full';s.thr=1;s.act_='mslr';s.want=d>r*.72?a+.12*sin(S.t*.09+s.id):d<r*.42?wrap(a+2.6*(s.id&1?1:-1)):wrap(a+1.2*(s.id&1?1:-1));return true}
 if(asw(S,s))return true;
 if((o.t==='engage'||o.t==='torp')&&T&&S.ok(T)&&!T.dive){/* 还有导弹就别凑到炮战距离上去；对方也没有导弹、炮又不如自己，就靠上去用炮省弹 */const E=arms(T)[0],g=X.gap(s);let gap=n?cl(r*.55,g,17000):g;if(T.c.L<75)gap=n||E?9000:min(g,7000);else if(!n&&E)gap=min(g,8000);X.duel(S,s,T,{gap});return true}}
// 贴身护航母：防空打得最远的几条（每条航母两条，最多占护航舰的三分之一），守在航母前方两侧，不跑出去追船
function escort(S,s,X){if(!S.hasAir)return false;const G=S.gd_??=[{t:-99,m:new Map},{t:-99,m:new Map}],g=G[s.side];if(S.t-g.t>6){g.t=S.t;g.m.clear();const C=S.ships.filter(q=>q.side===s.side&&q.c.cv&&S.ok(q)&&q.ord.t!=='flee');if(C.length){const L=S.ships.filter(q=>q.side===s.side&&q.c.dd&&S.ok(q)&&!q.ord.pl&&q.ord.t!=='flee').sort((a,b)=>samR(b.c)-samR(a.c)||a.id-b.id);L.slice(0,min(C.length*2,Math.ceil(L.length/3))).forEach((q,i)=>g.m.set(q.id,[C[i%C.length].id,i<C.length?1:-1]))}}
 const q=g.m.get(s.id);if(!q)return false;const L=S.ships[q[0]];if(!S.ok(L))return false;X.station(S,s,L,700,q[1]*750,L.h);return true}
// 听到潜艇：带反潜武器的船围上去，站在自己武器够得着的地方，不从潜艇头顶上过
function asw(S,s){const W=s.cw,c=s.c;if(!(W.roc?.k!=='subroc'&&W.roc?.n||W.rkt.some(q=>q.rd>0)||W.tta?.n)||!son(c))return false;const my=s.ord.pl&&s.ord.t!=='free'&&!(s.ord.T!=null&&S.ships[s.ord.T].c.sub);if(my)return false;let b=null,bd=c.dd?11000:5000;for(const e of S.ships)if(e.side!==s.side&&e.c.sub&&S.ok(e)&&e.dive&&e.lk&&(e.spT>S.t||S.t-e.lk.t<200)){const q=e.spT>S.t?e:e.lk,d=hypot(q.x-s.x,q.z-s.z);let n=0;for(const f of S.ships)if(f!==s&&f.hu===e.id&&S.ok(f))n++;if(d<bd&&(n<2||s.hu===e.id)){bd=d;b=e}}s.hu=b?b.id:null;if(!b)return false;const on=b.spT>S.t,q=on?b:b.lk,rk=W.rkt.reduce((m,q)=>q.rd>0?max(m,q.K.rg):m,0),R=W.roc?.n&&W.roc.k!=='subroc'?4200:W.tta?.n?2600:max(200,rk*.7),a=atan2(q.x-s.x,q.z-s.z),d=hypot(q.x-s.x,q.z-s.z);s.act_='hunt';s.sail='full';s.thr=d<R*1.8?.6:1;s.want=d>R*1.1?a:wrap(a+(d<R*.6?2.0:1.35)*(s.id&1?1:-1));return true}
// ---------- 每步 ----------
export function step(S,dt){if(!S.msl)return;const q4=S.tick%4;if(!S.over){if(q4===0){const L=[threats(S,0),threats(S,1)];for(const s of S.ships){if(!live(s))continue;if(L[s.side].length||(S.tick/4|0)%4===s.id%4)airdef(S,s,L[s.side])}}
  for(const s of S.ships){if(!live(s)||(S.tick+s.id)%8)continue;ssmThink(S,s);aswThink(S,s);if(s.c.sub&&s.dive)subThink(S,s);if((S.tick+s.id)%16===0){heloThink(S,s);if(S.hls.length)hflak(S,s)}}}
 let j=0;for(const m of S.msl)if(!m.gone_&&fly(S,m,dt))S.msl[j++]=m;else m.gone_=1;S.msl.length=j;j=0;for(const m of S.sam)if(samFly(S,m,dt))S.sam[j++]=m;S.sam.length=j;
 if(S.hls.length){j=0;for(const h of S.hls){hstep(S,h,dt);if(h.st!=='gone')S.hls[j++]=h}S.hls.length=j}
 if(S.bal.length){j=0;for(const b of S.bal){if(S.t-b.t0<b.T){S.bal[j++]=b;continue}const T=S.ships[b.o],s=S.ships[b.s];T.on3=max(0,(T.on3||1)-1);S.ev.push({k:'msp',x:b.x1,z:b.z1,q:.4});if(!T.gone&&!T.sink)lwt(S,s,b.x1,b.z1,T,b.ok&&hypot(T.x-b.x1,T.z-b.z1)<1900,1.5)}S.bal.length=j}
 if(S.chf.length){for(const q of S.chf){q.x+=q.wx*dt*S.MV*.5;q.z+=q.wz*dt*S.MV*.5}if(S.chf[0].t<S.t-70)S.chf=S.chf.filter(q=>q.t>S.t-70)}}
// 直升机停在甲板上时跟着船走
export function sync(S){for(const h of S.hls||[])if(h.st==='spin'||h.st==='down'){const s=S.ships[h.s];[h.x,h.z]=world(s,h.lx??h.P.x,h.lz??h.P.z);h.h=s.h}}
// 船卡上写的：还剩多少枚
export const left=s=>{const W=s.cw;if(!W)return[];const L=[];for(const q of W.ssm)L.push([q.K.s,q.n,q.n0]);for(const q of W.sam)L.push([q.K.s,q.n,q.n0]);if(W.roc)L.push([W.roc.K.n.replace(/[「」]/g,''),W.roc.n,s.c.roc[1]]);if(W.hel)L.push([W.hel.K.s,W.hel.n+W.hel.up,W.hel.n0]);return L};
