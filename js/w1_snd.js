// 一战的声音：机枪点射、栓动步枪、迫击炮、榴弹、坦克、飞机、哨子、前线的炮声。全部现算；进了一战战场才开始做，别的年代不占时间
import {HI,LO,bq,slp,nz,tone,add,wrapAdd,norm,sat,fade,rmsTo,mk,rr} from './synth.js';import {BURST} from './w1_arms.js';import {VEH} from './w1_arms.js';
const {sin,cos,exp,PI,min,max,hypot,sqrt,tanh,random:R}=Math,W2=2*PI,cl=(x,a,b)=>x<a?a:x>b?b:x,sw=x=>{x=cl(x,0,1);return x*x*(3-2*x)},pick=a=>a[R()*a.length|0];
// ---------- 枪 ----------
// 一发无烟火药弹：先一下脆响，再是短促的膛口闷响。b 越大越重
const pop=(sr,b=1)=>{const d=mk(.30,sr),k=nz(.28,sr,t=>1.5*exp(-t/.0022)+.7*exp(-t/(.012*b))+.18*exp(-t/(.055*b))),f=rr(6800,9200)/b;slp(k,sr,t=>900+f*exp(-t/.016));bq(k,sr,'pk',rr(820,1080)/b,.9,6);for(let i=0,n=sr*.001|0;i<n;i++)k[i]+=(1-2*i/n)*1.5;add(d,k,0);tone(d,sr,rr(260,310)/b,rr(112,135)/b,.010,.026*b,.75,0);return d};
const popF=(sr,b=1)=>{const d=mk(.42,sr),k=nz(.4,sr,t=>min(1,t/.0015)*(exp(-t/.014)+.28*exp(-t/.07)+.10*exp(-t/.2)));slp(k,sr,t=>560+2300*exp(-t/.05));bq(k,sr,'pk',rr(520,680)/b,1,6);add(d,k,0,1.7);tone(d,sr,210/b,rr(100,118)/b,.016,.034,.7,0,.002);return d};
// 点射：n 发，间隔 g 秒；机件的咔哒跟在每发后头
const burst=(n,g,b,far)=>()=>{const sr=far?LO:HI,d=mk(n*g+(far?.9:.5),sr),f=far?popF:pop;for(let i=0;i<n;i++){const s=(i*g+rr(-.06,.06)*g*.5+.004)*sr;add(d,f(sr,b),max(0,s),rr(.82,1.05),rr(.96,1.05));if(!far){const m=nz(.016,sr,t=>exp(-t/.0028));bq(m,sr,'bp',rr(2900,3600),2);add(d,m,s+g*.5*sr,.28)}}if(far)for(let i=0;i<n;i++)add(d,popF(sr,b*1.25),(i*g+rr(.10,.16))*sr,.24);else add(d,slp(nz(.4,sr,t=>exp(-t/.10)),sr,()=>1400),n*g*sr,.10);bq(d,sr,'hp',80);return fade(norm(sat(norm(d),1.7)),sr,.0004,.12)};
function rifF(){const sr=LO,d=mk(1.5,sr);add(d,popF(sr,1),0,1);const e=[[.12,.34],[.27,.26],[.46,.18],[.72,.11]];for(const[t,g]of e)add(d,slp(nz(.5,sr,q=>min(1,q/.02)*exp(-q/.11)),sr,()=>rr(620,1100)),(t+R()*.04)*sr,g);bq(d,sr,'hp',90);return fade(norm(sat(d,1.4)),sr,.001,.3)}
// ---------- 炮、爆炸 ----------
function tube(){/* 迫击炮出膛：“咚”的一声空筒响 */const sr=LO,d=mk(.7,sr);tone(d,sr,rr(230,260),rr(128,146),.03,.10,1.1,0,.002);tone(d,sr,rr(420,470),rr(300,330),.02,.045,.4);add(d,slp(nz(.4,sr,t=>exp(-t/.012)+.25*exp(-t/.07)),sr,t=>700+2600*exp(-t/.02)),0,1.3);return fade(norm(sat(d,1.6)),sr,.0008,.2)}
function heb(){/* 重炮弹落地：一记重锤，然后闷雷似的翻滚，碎土噼噼啪啪掉下来 */const sr=LO,T=3.4,d=mk(T,sr);const k=nz(T,sr,t=>1.4*exp(-t/.010)+.9*exp(-t/.09)+.42*exp(-t/.42)+.12*exp(-t/1.1));slp(k,sr,t=>150+4200*exp(-t/.05)+500*exp(-t/.4));let m=1,mt=1;for(let i=0;i<k.length;i++){if(!(i%900))mt=rr(.5,1.5);m+=(mt-m)*.002;k[i]*=m}for(let i=0,n=sr*.003|0;i<n;i++)k[i]+=(1-2*i/n)*1.8;add(d,k,0,1.5);tone(d,sr,rr(92,110),rr(30,36),.06,rr(.28,.38),1.35,0,.002);for(let j=0;j<44;j++){const u=R(),p=nz(.05,sr,t=>exp(-t/.007));bq(p,sr,'bp',rr(700,3000),1.2);add(d,p,sr*(.35+2.2*u*u),rr(.03,.13)*(1-u*.6))}bq(d,sr,'hp',26);return fade(norm(sat(d,2.3)),sr,.0005,.7)}
function gren(){/* 手榴弹：干脆的一炸 */const sr=HI,d=mk(1.1,sr);const k=nz(1.05,sr,t=>1.5*exp(-t/.004)+.8*exp(-t/.03)+.2*exp(-t/.16));slp(k,sr,t=>420+6400*exp(-t/.028));for(let i=0,n=sr*.0016|0;i<n;i++)k[i]+=(1-2*i/n)*1.7;add(d,k,0,1.2);tone(d,sr,rr(170,200),rr(66,78),.02,.09,1,0,.001);for(let j=0;j<10;j++){const p=nz(.04,sr,t=>exp(-t/.006));bq(p,sr,'bp',rr(1400,4200),1.4);add(d,p,sr*rr(.08,.6),rr(.05,.14))}return fade(norm(sat(d,2.2)),sr,.0004,.25)}
// 炮弹、炸弹落下来的哨音：越近越低
const fall=(T,f0,f1,fl)=>()=>{const sr=LO,d=mk(T,sr);let p=0,q=0;const w=rr(5,8),n=bq(nz(T,sr,()=>1),sr,'bp',(f0+f1)/2,1.1);for(let i=0;i<d.length;i++){const t=i/sr,u=t/T,f=f0+(f1-f0)*sw(u)*(1+.012*sin(W2*w*t));p+=f/sr;q+=f*2.02/sr;d[i]=(.55*sin(W2*p)+.16*sin(W2*q)+n[i]*.9)*(.06+.94*u*u)*(fl?.6+.4*sin(W2*fl*t):1)*sw((1-u)/.02)}return norm(d,.8)};
// ---------- 金属 ----------
const ring=(sr,T,L,g,at=.0006)=>{const d=mk(T,sr);for(const[f,k,a]of L){let p=R();for(let i=0;i<d.length;i++){const t=i/sr;p+=f/sr;d[i]+=sin(W2*p)*exp(-t/k)*a*min(1,t/at)}}return norm(d,g)};
function ping(){/* 子弹打在钢板上，弹飞 */const sr=HI,f=rr(1700,2700),d=ring(sr,.5,[[f,.05,1],[f*1.47,.035,.7],[f*2.13,.02,.5],[f*.56,.03,.5]],.7);add(d,nz(.03,sr,t=>exp(-t/.0016)),0,1);if(R()<.7){let p=0;const s=rr(3600,2600),n=sr*.36|0;for(let i=0;i<n;i++){const u=i/n;p+=(s*(1-.62*u))/sr;d[(sr*.02|0)+i]+=sin(W2*p)*.18*sin(PI*min(1,u*3))*(1-u)*(1+.5*(R()-.5))}}return fade(norm(d),sr,.0003,.06)}
function clang(){const sr=LO,f=rr(240,330),d=ring(sr,1.6,[[f,.34,1],[f*1.58,.26,.8],[f*2.24,.17,.7],[f*2.92,.12,.55],[f*4.1,.07,.5],[f*.5,.12,.9]],.8);add(d,slp(nz(.5,sr,t=>exp(-t/.012)+.2*exp(-t/.08)),sr,t=>700+6000*exp(-t/.02)),0,1.4);return fade(norm(sat(norm(d),1.8)),sr,.0004,.3)}
// ---------- 机器：循环声 ----------
// 内燃机：每次点火一个闷脉冲，各缸轻重不一，再带点机械噪声
const engine=(T,hz,cyl,lo,no,ro)=>()=>{const sr=LO,d=mk(T,sr),n=Math.round(T*hz),a=Array.from({length:cyl},()=>rr(1-ro,1+ro)),v=Array.from({length:4},()=>{const k=nz(.07,sr,t=>min(1,t/.0012)*(exp(-t/.006)+.35*exp(-t/.02)));slp(k,sr,t=>lo+lo*7*exp(-t/.006));tone(k,sr,lo*1.1,lo*.55,.006,.014,.9);return k});for(let i=0;i<n;i++)wrapAdd(d,pick(v),((i+rr(-.05,.05)*ro*2+1)%n)/n*T*sr,a[i%cyl]*rr(.88,1.1),rr(.95,1.06));if(no){const w=slp(nz(T,sr,()=>1),sr,()=>2400);for(let i=0;i<w.length;i++)w[i]*=.6+.4*sin(W2*i/w.length*Math.round(T*hz/cyl));add(d,w,0,no)}bq(d,sr,'hp',38);const m=sr*.2|0,o=d.slice(0,d.length-m);for(let i=0;i<m;i++){const k=i/m;o[i]=o[i]*k+d[d.length-m+i]*(1-k)}return rmsTo(o,.17)};
function tracks(){/* 履带：一节一节铁板拍下去，夹着吱嘎 */const sr=LO,T=3.2,d=mk(T,sr),n=34,K=Array.from({length:6},()=>{const f=rr(380,760),r=ring(sr,.16,[[f,.022,1],[f*1.7,.016,.8],[f*2.9,.010,.7]],.7);add(r,slp(nz(.08,sr,t=>exp(-t/.012)),sr,()=>1600),0,.9);return r});for(let j=0;j<2;j++)for(let i=0;i<n;i++)wrapAdd(d,pick(K),((i+j*.43+rr(-.12,.12)+1)%n)/n*T*sr,rr(.4,1),rr(.8,1.25));for(let j=0;j<5;j++){const L=rr(.12,.3),q=mk(L,sr),f=rr(1100,1900);let p=0;for(let i=0;i<q.length;i++){const u=i/q.length;p+=f*(1+.10*sin(u*9)+.02*(R()-.5))/sr;q[i]=tanh(3*sin(W2*p))*sin(PI*u)}wrapAdd(d,q,R()*T*sr,.12)}return rmsTo(d,.15)}
function flameS(){/* 火焰喷射器：点着的油从管子里冲出去，呼噜噜地响 */const sr=LO,T=1.5,d=nz(T,sr,t=>sw(t/.05)*sw((T-t)/.35));let m=1,mt=1;for(let i=0;i<d.length;i++){if(!(i%260))mt=rr(.35,1.35);m+=(mt-m)*.012;d[i]*=m}slp(d,sr,t=>520+1700*exp(-t/.16)+260*sin(W2*7*t));bq(d,sr,'pk',170,.8,8);const h=bq(nz(T,sr,t=>sw(t/.02)*sw((T-t)/.25)),sr,'bp',3400,.7);add(d,h,0,.10);return fade(norm(sat(norm(d),1.8)),sr,.004,.1)}
function whistle(){/* 军官的哨子：豆子在里头打滚，一颤一颤 */const sr=HI,T=rr(1.0,1.35),d=mk(T,sr),f=rr(2350,2650),v=rr(26,32);let p=0,q=0;const n=bq(nz(T,sr,()=>1),sr,'bp',f,2.5);for(let i=0;i<d.length;i++){const t=i/sr,tr=.5+.5*sin(W2*v*t),e=sw(t/.05)*sw((T-t)/.07);p+=f*(1+.018*tr+.03*sw(t/.08)-.03)/sr;q+=f*1.063/sr;d[i]=(sin(W2*p)*(.55+.45*tr)+.35*sin(W2*q)*tr+n[i]*.22)*e}return fade(norm(d,.8),sr,.004,.03)}
function front(){/* 十几公里外的炮击：分不出个数，只是滚 */const sr=LO,T=11,d=mk(T,sr);for(let i=0;i<64;i++){const L=rr(.7,1.6),k=nz(L,sr,t=>sw(t/.05)*exp(-t/(L*.24)));slp(k,sr,()=>rr(62,130));wrapAdd(d,k,R()*T*sr,rr(.25,1)*9)}bq(d,sr,'hp',30);return rmsTo(d,.14)}
function debris(){/* 残骸着地、铁皮散架 */const sr=LO,d=mk(1.8,sr);for(let i=0;i<22;i++){const u=R(),f=rr(300,1300);add(d,ring(sr,.35,[[f,.05,1],[f*1.6,.035,.7],[f*2.7,.02,.5]],.8),sr*(.01+1.3*u*u),rr(.15,.8)*(1-u*.6))}add(d,slp(nz(.6,sr,t=>exp(-t/.06)),sr,()=>900),0,1.6);return fade(norm(sat(norm(d),1.5)),sr,.001,.3)}
const q=(k,sr,n,f)=>({k,sr,n,f}),B=BURST;
export const WLIST=[q('hmg',HI,3,burst(5,B.hmg[1],1.06)),q('hmgF',LO,3,burst(5,B.hmg[1],1.1,1)),q('lew',HI,3,burst(4,B.lew[1],1)),q('lewF',LO,2,burst(4,B.lew[1],1.04,1)),q('rifF',LO,4,rifF),q('gren',HI,3,gren),q('heb',LO,3,heb),q('tube',LO,2,tube),q('whis',LO,3,fall(1.5,1900,880)),q('flut',LO,2,fall(1.2,900,620,17)),q('cha',HI,2,burst(2,B.cha[1],1.05)),q('smg',HI,2,burst(4,B.mp[1],.82)),q('vil',HI,2,burst(8,B.vil[1],.78)),q('ping',HI,5,ping),q('clang',LO,3,clang),q('tank',LO,1,engine(3.2,46,6,150,.35,.34)),q('trk',LO,1,tracks),q('car',LO,1,engine(2.6,62,4,210,.45,.22)),q('aero',LO,1,engine(2.8,118,9,300,.55,.16)),q('flam',LO,2,flameS),q('whst',HI,2,whistle),q('front',LO,1,front),q('debr',LO,2,debris)];
const YELL={wb:'hurrah',wf:'vive',wd:'hurrah',wu:'yell',wi:'roar',wr:'hurrah',wa:'hurrah'},NEAR=new Set(['lew','m08','bar','cha','mp','vil']);
// 接管一战战场的事件；返回真就不再走老的那一套
export const WS={
 need(a){if(a.w1)return;a.w1=1;const Q=[],m=max(...WLIST.map(l=>l.n));for(let i=0;i<m;i++)for(const l of WLIST)if(i<l.n)Q.push(l);const go=()=>{const l=Q.shift();if(!l)return;try{a.put({k:l.k,sr:l.sr,d:l.f()})}catch(e){}setTimeout(go,8)};go()},
 // 近处用近的录法，远了换远的，中间掺着来
 two(a,k,kf,x,z,g,o={}){const d=a.at(x,z,o.y)[0],n=cl(((o.m||170)-d)/90,0,1);if(n>0)a.play(k,x,z,g*sqrt(n),{ref:24,...o});if(n<1)a.play(kf,x,z,g*1.15*sqrt(1-n),{ref:32,...o})},
 boom(a,x,y,z,kg,e={}){const d=a.at(x,z)[0],r=cl(1.32-.115*Math.log2(max(.5,kg)),.58,1.35),L=Math.cbrt(kg);if(kg<1.2){a.play('gren',x,z,.95,{ref:26,pri:1,wet:.55,rate:e.tb?.86:1});if(d<45)a.play('dirt',x,z,.4,{ref:14,t:.12})}
  else{a.play('heb',x,z,min(2.1,.62+.42*L),{ref:44+9*L,pri:1,wet:.55,rate:r});if(d>150)a.play('canF',x,z,min(1.4,.4+.28*L),{ref:60,pri:1,wet:.5,rate:r*1.1});if(d<120)a.play('dirt',x,z,min(1,.35+.2*L),{ref:26,t:.25,rate:.75})}},
 event(a,e){const s=a.v.sim,k=e.k,t=a.c.currentTime,D=(x,z)=>a.at(x,z)[0];
  if(k==='ws'){a.last=s.t;const x=s.x[e.i],z=s.z[e.i],A=e.a,d=D(x,z);if(A==='rg'){a.play('tube',x,z,.5,{ref:16,rate:1.35});return 1}
   if(NEAR.has(A)){const N=A==='cha'?'cha':A==='mp'?'smg':A==='vil'?'vil':'lew';WS.two(a,N,'lewF',x,z,A==='mp'||A==='vil'?.62:.85,{pri:d<60?1:0,rate:A==='m08'?.95:A==='bar'?1.05:1,var:.05});return 1}
   if(A==='sho'){a.play('mus',x,z,.8,{ref:20,rate:.82});a.play('steel',x,z,.14,{ref:7,rate:.8,t:.42});return 1}
   if(A==='pst'){a.play('rifle',x,z,.42,{ref:14,rate:1.35});return 1}
   const g=A==='atr'?1.15:.78,r=A==='atr'?.66:A==='snp'?.94:1;WS.two(a,'rifle','rifF',x,z,g,{rate:r,var:.12,m:150});if(d<32&&A!=='atr'){a.play('steel',x,z,.10,{ref:6,rate:1.25,t:.62+R()*.3});a.play('wood',x,z,.05,{ref:6,rate:1.6,t:.95+R()*.3})}return 1}
  if(k==='wm'){a.last=s.t;WS.two(a,'hmg','hmgF',e.x,e.z,1.0,{pri:1,rate:e.vh?.97:1,var:.04,y:e.y});return 1}
  if(k==='aa'){if(!(a.nx.aa>t)){a.nx.aa=t+.22;WS.two(a,e.mg?'hmg':'lew',e.mg?'hmgF':'lewF',e.x,e.z,.8,{var:.05})}return 1}
  if(k==='wd'){const d=D(e.x,e.z);if(d<42&&!(a.nx.z>t)){a.nx.z=t+.07;a.play('zip',e.x,e.z,.24,{ref:9,nd:1});if(R()<.35)a.play('dirt',e.x,e.z,.10,{ref:8,rate:2.1,nd:1})}return 1}
  if(k==='str'){const d=D(e.x,e.z);if(d<90&&!(a.nx.st>t)){a.nx.st=t+.09;a.play('dirt',e.x,e.z,.26,{ref:14,rate:1.9,nd:1});a.play('zip',e.x,e.z,.2,{ref:12,nd:1})}return 1}
  if(k==='ping'){const d=D(e.x,e.z);if(d<150&&!(a.nx.pi>t)){a.nx.pi=t+.06;a.play('ping',e.x,e.z,.34,{ref:12,var:.3})}return 1}
  if(k==='thr'){if(D(s.x[e.i],s.z[e.i])<40)a.play('grunt',s.x[e.i],s.z[e.i],.20,{ref:8,bus:'vox',var:.2,t:.25});return 1}
  if(k==='mel'){const x=s.x[e.i],z=s.z[e.i];if(D(x,z)<90){a.play(pick(['wood','steel','wood']),x,z,.3,{ref:10,nd:1});if(R()<.6)a.play(R()<.6?'grunt':'yell',x,z,.3,{ref:10,bus:'vox',var:.2});if(R()<.4)a.play('flesh',x,z,.26,{ref:9,t:.1})}return 1}
  if(k==='flame'){const x=s.x[e.i],z=s.z[e.i];a.play('flam',x,z,1.0,{ref:22,pri:1});return 1}
  if(k==='cannon'){a.last=s.t;const K=s.units[e.u]?.k||{};if(e.mo){a.play('tube',e.x,e.z,1.0,{ref:36,pri:1,rate:cl(1.15-(K.kg||5)*.02,.8,1.15)});return 1}const r=e.vh?cl(1.75-(e.cal||57)*.006,1.25,1.6):K.lob?.86:1.28,n=cl((240-D(e.x,e.z))/140,0,1);if(n>0)a.play('can',e.x,e.z,(e.vh?.95:1.4)*sqrt(n),{ref:46,pri:1,wet:.5,rate:r});if(n<1)a.play('canF',e.x,e.z,(e.vh?.6:.95)*sqrt(1-n),{ref:60,pri:1,wet:.4,rate:r});if(!e.vh&&D(e.x,e.z)<50)a.play('steel',e.x,e.z,.22,{ref:10,rate:.6,t:.9});return 1}
  if(k==='boom'){if(e.vx){a.play('heb',e.x,e.z,1.4,{ref:60,pri:1,wet:.6,rate:.95});a.play('clang',e.x,e.z,.9,{ref:34,rate:.7});a.play('debr',e.x,e.z,.8,{ref:28,t:.5})}else if(e.air){a.play('shell',e.x,e.z,.9,{ref:36,pri:1,wet:.5,rate:1.45,y:e.y})}else WS.boom(a,e.x,e.y,e.z,e.kg||.6,e);return 1}
  if(k==='vhit'){a.play('clang',e.x,e.z,e.pen?1.05:.75,{ref:30,pri:1,rate:e.pen?.82:1.15});if(e.pen)a.play('shell',e.x,e.z,.7,{ref:26,rate:1.2});return 1}
  if(k==='vdie'){a.play('debr',e.w.x,e.w.z,.7,{ref:26,t:.2});return 1}
  if(k==='pdown'){a.play('whis',e.x,e.z,.55,{ref:60,y:e.y,rate:.55,pri:1});return 1}
  if(k==='crash'){if(!e.out){a.play('debr',e.w.x,e.w.z,1.2,{ref:44,pri:1});a.play('crash',e.w.x,e.w.z,.5,{ref:34,rate:1.4})}return 1}
  if(k==='drop'||k==='air')return 1;
  if(k==='charge'){return 1}
  return 0},
 // 冲锋：哨子一响，全班喊起来
 call(a,u){a.play('whst',u.x,u.z,.42,{ref:38,pri:1,bus:'mus',var:.04});for(const t of[.7,2.2])a.play(YELL[u.k.nat]||'roar',u.x,u.z,.42,{ref:26,pri:1,t,bus:'vox',var:.09,rate:1.04})},
 tick(a,s,p,t){WS.need(a);const Dv=(x,z,y)=>hypot(x-p.x,z-p.z,p.y-(y??a.v.W.y(x,z)));
  // 前线的炮声一直在滚
  if(a.B.front)a.loop('front','front',p.x+60,p.z-60,.55,1,{ref:900,bus:'amb'});
  // 战车：发动机一直响着，走起来履带哗啦
  const V=[];for(const u of s.units)if(u.cls==='veh'&&u.n>0){const d=Dv(u.x,u.z);if(d<520&&!a.v.hide(u))V.push([d,u])}V.sort((x,y)=>x[0]-y[0]);for(const[,u]of V.slice(0,4)){const m=min(1,(u.speed||0)/1.2),w=VEH[u.k.vh]?.whl||u.V?.whl;a.loop('e'+u.id,w?'car':'tank',u.x,u.z,(w?.55:.75)*(.5+.5*m),(w?.62:.72)+.42*m,{ref:w?20:32});if(m>.1&&!w)a.loop('t'+u.id,'trk',u.x,u.z,.8*m,cl(.55+.5*(u.speed||0)/2,.6,1.5),{ref:24})}
  // 飞机：由远到近，擦头顶过去调门往下掉
  const L=[];for(const u of s.units)if(u.cls==='air'&&u.pl)for(const q of u.pl)if(q.on)L.push([Dv(q.x,q.z,q.y),q,u]);L.sort((x,y)=>x[0]-y[0]);for(const[d,q,u]of L.slice(0,4)){const A=u.A,c=cos(q.p||0),vr=((q.x-p.x)*sin(q.h)*c+(q.z-p.z)*cos(q.h)*c+(q.y-p.y)*sin(q.p||0))/(d+1)*q.v,dp=cl(1/(1+vr/320),.8,1.25);a.loop('p'+q.i,'aero',q.x,q.z,(A.big?1.15:.9)*(q.hp<=0?.7:1),(A.big?.62:A.bm?.80:1)*dp*(q.hp<=0?1.2:1-(q.p||0)*.25),{ref:52,y:q.y});if(q.fire&&!(a.nx['f'+q.i]>t)){a.nx['f'+q.i]=t+.5;WS.two(a,'hmg','hmgF',q.x,q.z,.7,{ref:36,y:q.y,var:.04,rate:1.08,m:240})}}
  // 往这边落的炮弹、炸弹
  for(const b of s.balls){if(b.hs2||!b.lob||b.k==='hg'||b.k==='rg')continue;const g=b.y-(b.e||0),T=(b.vy+sqrt(max(0,b.vy*b.vy+19.6*max(0,g))))/9.8;if(T>1.35||T<.25)continue;const X=b.x+b.vx*T,Z=b.z+b.vz*T;b.hs2=1;if(Dv(X,Z)>230)continue;const mo=b.u?.k?.mo;a.play(mo?'flut':'whis',X,Z,mo?.42:.55,{ref:40,nd:1,rate:(mo?1.15:1.45)/max(.7,T),var:.1,pri:1})}}};
