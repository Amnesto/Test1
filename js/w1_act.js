// 一战的动作选择：没有队形，每个人按自己的姿势（站、蹲、趴）、手里的家伙和这一刻在干什么来挑动作。只读模拟，不改规则
import {A,DT} from './sim.js';import {Act} from './act.js';import {BURST} from './w1_arms.js';
const {sin,cos,min,max,abs,hypot,PI,exp,floor,random:R}=Math;const clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},fr=x=>x-floor(x);
// 双手都占着、枪不在手里的动作：不画枪
export const BARE=new Set(['mgG','mgF','mgL','mgS','mgSF','mgT','carry','moL','moI','gidle','gwalk','gpush','gheave','gcover','gsit','gbr','gsh','bino','cbino']);
// 端着枪走的那几段：上半身可以单独转向目标
export const WF=new Set(['waim','whip','jhip','rhip','swaim','sraim','aim','saim','haim']);const HIPW=new Set(['whip','jhip','rhip','haim']);
const HIT={thrust:.41,butt:.45};
export class WAct extends Act{
 constructor(clips,sim,W){super(clips,sim,W);const N=sim.N,F=v=>new Float32Array(N).fill(v);this.fT=F(-99);this.fK=new Uint8Array(N);this.ps=new Uint8Array(N);this.sT=F(-99);this.ls=new Uint8Array(N);this.yv=F(NaN);this.ds=new Uint8Array(N);this.wt=F(-99);this.pth=[];this.tws=F(0);this.tf=this.kf=0}
 event(e){const s=this.s;if(e.k==='ws'){this.fT[e.i]=s.t;this.fK[e.i]=e.a==='rg'?1:0}
  else if(e.k==='flame'){this.fT[e.i]=s.t;this.fK[e.i]=0}
  else if(e.k==='die'){this.ds[e.i]=s.sta[e.i];this.how[e.i]=e.how==='c'?2:e.how==='x'?1:0;this.dv[e.i]=s.v[e.i];if(e.how==='m')this.near(s.x[e.i],s.z[e.i],2.2,s.units[s.un[e.i]].side,j=>{if(j!==e.i&&R()<.3)this.dodge(j,1,s.t)})}
  else if(e.k==='over')this.end=e.win}
 unit(u){/* 下令后班长挥一下手 */if(u.path&&u.path!==this.pth[u.id]&&u.cls==='inf'){for(let i=u.o;i<u.o+u.n0;i++)if(this.s.alive[i]){if(!this.s.sta[i]&&this.s.v[i]<.3)this.wt[i]=this.s.t;break}}this.pth[u.id]=u.path;u._cheer=this.end===u.side&&u.state==='ok'&&u.cls!=='veh'&&u.cls!=='air'}
 /* 行进射击时上半身转多少、后坐多大，塞进骨骼行号的小数里（gfx.js 的 twi） */
 twist(i,n,dd,now,G){const s=this.s,on=WF.has(n)&&s.wT[i]>=0,w=on?clamp(wrap(s.wa[i]-dd),-1.1,1.4):0;let q=this.tws[i];q+=clamp((w-q)*min(1,G*9),-G*4.5,G*4.5);if(!on&&abs(q)<.02)q=0;this.tws[i]=q;this.tf=abs(q)>.012?clamp(q/3.4+.5,.02,.98):0;
  let k=0;const t=now-this.fT[i];if(on&&t>=0&&t<1.2){const a=s.ar[i],B=BURST[a.snd]||[1,1],j=min(B[0]-1,floor(t/B[1])),r=t-j*B[1];k=(a.t==='smg'?.5:a.t==='lmg'?.75:1)*(r<.03?r/.03:exp(-(r-.03)*(B[0]>1?16:9)))}this.kf=k>.02?min(k,.98):0}
 fam(i){const a=this.s.ar[i];return a.t==='pst'?'p':a.t==='flm'||a.snd==='vil'?'h':'r'}
 man(i,u,now,G,al){const s=this.s,C=this.K=this.C.wwi,ix=this.ix.wwi,S=s.st[i],rn=s.rnd[i],cur=this.clip[i],age=max(0,now-s.t0[i]);this.t=age;this.f=-1;
  if(!s.alive[i]){const h=this.how[i],q=rn*23%1,d=this.ds[i],f=s.fall[i];if(d===2)return'pdie';if(d===1)return f===1?'cdieB':'cdieF';let n;if(h===2&&f===1&&q<.8)n='dieX';else n=f===1?q<.62?'dieB':'dieT':f===0?q<.55?'dieF':'dieK':q<.6?'dieS':'dieK';if(n==='dieB'&&(rn*71%1)<.16&&age>1.3&&age<12+rn*30){this.f=fr((age-1.3)/C.hurt.T);return'hurt'}return n}
  const sta=s.sta[i],fm=this.fam(i),v=s.v[i],p=fm==='p',P=(a,b,c)=>sta===2?c:sta===1?b:a;
  if(sta!==this.ls[i]){this.ps[i]=this.ls[i];this.ls[i]=sta;this.sT[i]=now}
  if(S===A.thr){this.t=.48+age;return sta?'cthrow':'throw'}
  if(S===A.melee)return this.clash(i,u,now,al,fm);
  // 卧倒、爬起
  const st=now-this.sT[i];if(st<.86&&sta===2&&this.ps[i]!==2&&!u.guns){this.t=st+.09;return'down'}
  if(st<.74&&sta!==2&&this.ps[i]===2&&!u.guns){this.t=st*(sta?1:1.35);return'up'}
  const wf=s.wT[i]>=0&&sta===0&&(S===A.run||S===A.march)&&u.state==='ok';if(wf&&v<=.22)return fm==='p'?'saim':fm==='h'?'haim':'aim';
  if(v>.22){let n,m=1;if(u.guns&&u.state==='ok'&&!u.guns[0].set){const k=u.k;n=k.mg||k.mo?'carry':v>.3&&(i-u.o)<4?'gpush':'gwalk'}
   else if(sta===2)n='crawl';else if(sta===1)n=p?'scrun':v>1.75+(cur===ix.cwalk?.15:-.15)?'crun':'cwalk';
   else if(u.state==='rout')n=v>2?'flee':'walk';
   else if(wf){/* 端着枪边走边打：短的抵肩，长的夹在腋下 */const g=(q,a)=>cur===ix[q]?a:0,a=s.ar[i];n=p?v>2.3+g('swaim',.15)-g('sraim',.15)?'sraim':'swaim':v>3.15+g('jhip',.15)-g('rhip',.15)?'rhip':v>1.95+g('waim',.15)+g('whip',.15)-g('jhip',.15)?'jhip':fm==='h'||a.t==='lmg'||a.t==='rif'&&s.rnd[i]*37%1<.7&&a.r>300?'whip':'waim'}
   else if(u.charge&&v>2.7&&!p&&fm!=='h')n='charge';else{const g=(q,a)=>cur===ix[q]?a:0;n=v>3.05+g('jog',.15)-g('run',.15)?'run':v>1.95+g('walk',.15)-g('jog',.15)?'jog':'walk';if(p)n=n==='walk'?'swalk':'srun'}
   const K=C[n];this.ph[i]=fr(this.ph[i]+G*clamp(v/K.v,.4,1.55)/K.T);this.f=this.ph[i];return n}
  // 开火：枪栓拉完才换别的动作
  const ft=now-this.fT[i],a=s.ar[i];if(ft>=0&&S!==A.reload){if(this.fK[i]){if(ft<.86){this.t=1.38+ft;return'rgren'}}
   else if(fm==='h'){if(ft<(a.t==='flm'?1.15:.5))return sta?'hkauto':'hauto'}else if(p){if(ft<.8){this.t=ft;return sta?'kfire':'sfire'}}
   else if(a.t==='lmg'||a.t==='smg'){if(ft<.42)return P('auto','cauto','pauto')}else if(ft<(a.snd==='gar'||a.t==='atl'?.5:1.35)){this.t=ft;return P('fire','cfire','pfire')}}
  if(u._cheer&&rn<.8)return p?'sidle':'cheer';
  const wv=now-this.wt[i];if(wv>=0&&wv<1.8&&sta===0){this.t=wv;return'wave'}
  if(u.cls==='gen'&&i<u.o+2&&!u.dgr){/* 军官：举望远镜看，朝人挥手 */const q=(now+rn*60)/8,z=floor(q),h=fr(z*.618+rn*7);if(h<.42)return sta?'cbino':'bino';if(h<.55&&sta===0&&(q-z)*8<1.8){this.t=(q-z)*8;return'wave'}}
  switch(S){
   case A.aim:case A.fire:if(a.t==='kn'&&(u.tgtD||99)>45){this.t=1.36;return'rgren'}return p?sta?'kaim':'saim':fm==='h'?sta?'hkaim':'haim':P('aim','caim','paim');
   case A.reload:{if(p)return sta===2?'pidle':sta?'kidle':'sidle';if(fm==='h')return sta?'hkaim':'haim';const T=age+max(0,s.tm[i]),n=max(1,Math.round(T/3.3)),per=T/n;this.t=(age%per)/per*3.2;return P('reload','creload','preload')}}
  if((s.dk[i]>0||u.sup>34)&&!s.up[i]&&sta)return sta===2?'pduck':'cduck';
  const od=now-this.oT[i];if(this.ov[i]===1&&od>=0&&od<.85&&sta===0&&!p){this.t=od;return'flinch'}
  if(sta===2)return'pidle';if(sta===1)return p?'kidle':'cidle';
  if(abs(wrap(s.dir[i]-s.pdir[i]))/DT>.6)return p?'swalk':'turn';
  return p?'sidle':u.dgr?'idle':rn<.34?'idle2':'idle'}
 hip(i){return HIPW.has(this.nm.wwi[this.clip[i]])}
 // 白刃：刺刀捅、枪托砸；拿手枪的顶着打
 clash(i,u,now,al,fm){const s=this.s,w=s.sw[i]-al*DT;if(s.sw[i]>this.sw[i]+.3){this.hT[i]=s.t-DT;this.pend[i]=1;this.cue('hit',i,0)}this.sw[i]=s.sw[i];const a=now-this.hT[i];if(this.pend[i]&&a>.62){this.pend[i]=0;this.cn[i]++}
  if(s.ar[i].key==='dao'){/* 大刀：抡过头顶往下劈 */if(this.pend[i]||a>=0&&a<.62){this.t=1.08+a*1.25;return'throw'}if(w<.62){this.t=max(.46,1.08-w);return'throw'}return'sidle'}if(fm==='p'){if(a>=0&&a<.7){this.t=a;return'sfire'}return'saim'}
  const h=fr(s.rnd[i]*13.7+this.cn[i]*.618),n=fm==='h'||s.ar[i].t!=='rif'||h>.55?'butt':'thrust',H=HIT[n];if(this.pend[i]){this.t=H+a;return n}if(w<H){this.t=max(0,H-w);return n}const f=s.mel[i];if(f>=0&&s.sw[f]<.26&&now-this.pT[i]>.9)this.pT[i]=now;const p=now-this.pT[i];if(p<.7){this.t=p;return h<.5?'parry':'parryB'}return'guard'}
 // 机枪、迫击炮、火炮的分工。写入 gx/gz/gd，返回动作名；不归它管就返回空
 crew(i,u,now,al,gy){const s=this.s,g=u.guns[0],k=u.k;if(!g.set||g.lost||u.state!=='ok')return null;const r=u._cr.indexOf(i);if(r<0)return null;const t=now-g.t0,rem=g.tm-al*DT,d=g.pdir+wrap(g.dir-g.pdir)*al,c=cos(d),q=sin(d);this.t=0;this.f=-1;let P=null,n;const low=u.sup>66&&!s.up[i];
  if(k.mg){if(r>1)return null;const on=t<max(.45,min(1.0,k.reload*.6)),up=g.up!=null;if(low)return null;if(up){P=r?[-.78,-.42,.72]:[0,-.62,0];n=r?'mgT':on?'mgSF':'mgS'}else{P=r?[-.64,-.30,.95]:[0,0,0];n=r?'mgL':on?'mgF':'mgG'}}
  else if(k.mo){if(low||r>1)return null;const mz=u._mz||[0,1.15,.5];if(r===0){P=[-.50,mz[2]-.03,PI/2];if(t<1.5&&t>=0){n='moL';this.t=.80+t}else if(rem<.8&&g.act){n='moL';this.t=.8-max(0,rem)}else{n='moL';this.t=0}}else{P=[.72,-.18,-1.0];n='moI'}}
  else{if(r>3)return null;const nt=u.n0;if(low)return null;if(r===0){P=[.45,-.78,0];n='gsit'}else if(r===1){P=[-.52,-.98,PI/2];n='gbr';this.t=clamp(t-.55,0,2.2)}else if(r===2){P=[.10,-1.72,0];n='gsh';this.t=clamp(t-1.5,0,2)}else{P=[.95,-2.5,-.6];n='moI'}if(t<.5&&r===2){n='gidle'}}
  this.gx=(g.px+(g.x-g.px)*al)+c*P[0]+q*P[1];this.gz=(g.pz+(g.z-g.pz)*al)-q*P[0]+c*P[1];this.gd=d+P[2];return n}
}
