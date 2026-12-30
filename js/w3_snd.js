// 冷战多出来的声音：突击步枪、加特林、自动榴弹发射器、旋翼、喷气机、导弹。全部现算
import {HI,LO,bq,slp,nz,tone,add,wrapAdd,norm,sat,fade,rmsTo,mk,rr} from './synth.js';import {ARM,VEH} from './w1_arms.js';
const {sin,cos,exp,PI,min,max,hypot,sqrt,tanh,random:R}=Math,W2=2*PI,cl=(x,a,b)=>x<a?a:x>b?b:x,sw=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
// 加特林：一秒几十发，听起来是一声撕布
const gat=(hz,T,b,far)=>()=>{const sr=LO,d=mk(T+(far?.9:.5),sr),n=T*hz|0,V=Array.from({length:5},()=>{const k=nz(.09,sr,t=>exp(-t/.004)+.3*exp(-t/.02));slp(k,sr,t=>(far?700:1300)+(far?2200:5200)*exp(-t/.012));tone(k,sr,190/b,86/b,.006,.018,.8,0);return k});for(let i=0;i<n;i++)add(d,V[R()*5|0],(i/hz+rr(-.1,.1)/hz+.004)*sr,rr(.8,1.05));if(far)add(d,slp(nz(T+.7,sr,t=>.5*sw(t/.05)*(t<T?1:exp(-(t-T)/.2))),sr,()=>700),0,.6);return fade(norm(sat(norm(d),1.9)),sr,.001,.2)};
// 自动榴弹发射器：“嗵嗵嗵嗵”
function agsS(){const sr=LO,d=mk(1.2,sr);for(let i=0;i<4;i++){const k=nz(.2,sr,t=>exp(-t/.008)+.25*exp(-t/.04));slp(k,sr,t=>600+2600*exp(-t/.015));tone(k,sr,rr(205,225),rr(108,120),.02,.05,1.2,0,.001);add(d,k,(i*.16+rr(-.01,.01)+.01)*sr,rr(.85,1.05))}return fade(norm(sat(norm(d),1.6)),sr,.0006,.2)}
// 旋翼：bl 片桨叶每秒扫过 hz 次，“啪嗒啪嗒”；底下垫着涡轮的啸叫
const rotor=(hz,sl,wh,wf)=>()=>{const sr=LO,n=Math.round(hz*3),T=n/hz,d=mk(T,sr);for(let i=0;i<n;i++){const k=nz(.16,sr,t=>sw(t/.006)*exp(-t/.030));slp(k,sr,t=>240+1500*sl*exp(-t/.014));tone(k,sr,rr(84,92),rr(46,52),.016,.05,1.5*sl,0,.004);wrapAdd(d,k,i/n*T*sr,(i%2?.86:1)*rr(.94,1.05))}const w=slp(nz(T,sr,()=>1),sr,()=>900);for(let i=0;i<w.length;i++)w[i]*=.55+.45*cos(W2*i/w.length*n);add(d,w,0,.35);if(wh){const c=Math.round(wf*T);for(let i=0;i<d.length;i++){const u=i/d.length;d[i]+=wh*(.10*sin(W2*c*u)+.06*sin(W2*Math.round(c*1.503)*u))}}bq(d,sr,'hp',34);return rmsTo(d,.17)};
// 喷气机：低沉的轰鸣加一层撕裂声
function jetS(){const sr=LO,T=4,m=sr*.5|0,d=slp(nz(T+.5,sr,()=>1),sr,()=>620);bq(d,sr,'pk',140,.7,9);let g=1,gt=1;const h=bq(nz(T+.5,sr,()=>1),sr,'bp',1500,.5);for(let i=0;i<d.length;i++){if(!(i%340))gt=rr(.5,1.4);g+=(gt-g)*.01;d[i]=d[i]*g+h[i]*.22*g}const o=d.slice(0,d.length-m);for(let i=0;i<m;i++){const k=i/m;o[i]=o[i]*sqrt(k)+d[d.length-m+i]*sqrt(1-k)}return rmsTo(o,.18)}
// 导弹出筒：先一声闷响把它推出去，接着发动机点着
function mslS(){const sr=LO,T=2.6,d=mk(T,sr);add(d,slp(nz(.4,sr,t=>1.3*exp(-t/.007)+.4*exp(-t/.05)),sr,t=>600+3600*exp(-t/.03)),0,1.4);tone(d,sr,190,72,.03,.10,1.2,0,.001);const k=nz(T-.12,sr,t=>sw(t/.05)*(.35*exp(-t/.9)+.8*exp(-t/.22)));let m=1,mt=1;for(let i=0;i<k.length;i++){if(!(i%150))mt=rr(.6,1.35);m+=(mt-m)*.03;k[i]*=m}slp(k,sr,t=>900+3200*exp(-t/.6));bq(k,sr,'pk',520,.8,6);add(d,k,.12*sr,1.1);return fade(norm(sat(norm(d),1.8)),sr,.0008,.6)}
// 导弹飞着：嘶嘶地响
function hissS(){const sr=LO,T=1.6,m=sr*.2|0,d=bq(nz(T+.2,sr,()=>1),sr,'bp',1500,.55);const o=d.slice(0,d.length-m);for(let i=0;i<m;i++){const k=i/m;o[i]=o[i]*sqrt(k)+d[d.length-m+i]*sqrt(1-k)}return rmsTo(o,.13)}
const q=(k,sr,n,f)=>({k,sr,n,f});
export const W3L=(burst,B)=>[q('m16',HI,3,burst(3,B.m16[1],.80)),q('akm',HI,3,burst(3,B.akm[1],1.0)),q('ak7',HI,3,burst(3,B.ak7[1],.78)),q('arF',LO,3,burst(3,.09,.95,1)),q('m60',HI,3,burst(5,B.m60[1],1.0)),q('pkm',HI,3,burst(6,B.pkm[1],1.03)),q('saw',HI,3,burst(6,B.saw[1],.82)),q('m50',HI,3,burst(4,B.m50[1],1.26)),q('avc',HI,2,burst(9,.044,1.3)),q('c1',HI,3,burst(1,.1,1.42)),q('c1F',LO,3,burst(1,.1,1.5,1)),q('mini',LO,2,gat(62,.55,1)),q('gatF',LO,2,gat(62,.55,1,1)),q('gat2',LO,2,gat(50,.6,1.5)),q('agsS',LO,2,agsS),q('rot2',LO,1,rotor(10.8,1,.3,640)),q('rot4',LO,1,rotor(17.5,.55,.8,880)),q('rotB',LO,1,rotor(11.5,.8,.7,520)),q('jet',LO,1,jetS),q('mslS',LO,2,mslS),q('hiss',LO,1,hissS)];
// 哪种枪用哪套：[近, 远, 音量, 调门]
export const GN3={m16:['m16','arF',.72,1],akm:['akm','arF',.86,1],ak7:['ak7','arF',.74,1],sks:['garS','rifF',.6,1.05],m60:['m60','lewF',.95,1],pkm:['pkm','lewF',.95,1],saw:['saw','lewF',.78,1]};
// 机关炮：口径越大越沉。打得慢的（“布雷德利”“武士”“博福斯”）一发一发地响，跟曳光弹对上
const cr=c=>cl(1.24-.008*(c||25),.78,1.1),ac3=(WS,a,e,c)=>{const o={pri:1,var:.04,y:e.y,rate:cr(c)};if((e.iv||.16)<.2)WS.two(a,'ac','acF',e.x,e.z,1.1,o);else for(let j=0,n=min(e.n||3,6);j<n;j++)WS.two(a,'c1','c1F',e.x,e.z,1.0,{...o,t:j*e.iv});return 1};
const m50=(WS,a,e,g,r=1)=>{WS.two(a,'m50','hmgF',e.x,e.z,g,{pri:1,var:.04,y:e.y,rate:r,m:210});return 1};
// 机枪组、车上、机上的家伙。六管的样本叫 mini：gat 是老年代手摇加特林的名字，同名会混在一起
export const WM3=(WS,a,e,m)=>{const o={pri:1,var:.04,y:e.y},c=e.cn||0;if(m==='mgn'){WS.two(a,c>=23?'gat2':'mini','gatF',e.x,e.z,1.05,{...o,rate:c>=20?.8:1.08,m:260});return 1}if(m==='ags'){a.play('agsS',e.x,e.z,1.0,{...o,ref:34});return 1}if(m==='m60'||m==='pkm'){WS.two(a,m,'lewF',e.x,e.z,1.0,o);return 1}if(c>=20)return ac3(WS,a,e,c);if(m==='m50')return m50(WS,a,e,1.05,c?1.15:1);return 0};
// 朝天上打的是手里哪件家伙：车顶机枪、机枪组、班里的机枪
const AU=new Map,auto=K=>{let g=AU.get(K);if(!g){const V=VEH[K.vh],w=V?.w.find(w=>w.k==='mg'&&w.h>1&&(w.p[1]>V.hgt*.8||w.cn)),n=V?(w?.cn>=20?'ac':w?.sd):K.mg?K.snd:(K.sq||[]).map(q=>ARM[q]).reduce((b,a)=>!b||a?.t==='lmg'&&b.t!=='lmg'||!GN3[b.snd]&&GN3[a?.snd]?a:b,null)?.snd;AU.set(K,g=n==='ac'?['ac','acF']:GN3[n]||(K.sq?['garS','rifF']:['m50','hmgF']))}return g};
// 飞机上的炮：“火神”“复仇者”是撕布，转膛炮、双管炮是一串急促的闷响
const VUL={f4:1,f16:1,a10:2};
export const jgun=(WS,a,q,ac)=>{const v=VUL[ac],o={ref:40,y:q.y,var:.04,m:260};if(v)WS.two(a,v>1?'gat2':'mini','gatF',q.x,q.z,v>1?1.1:.9,{...o,rate:v>1?.95:.85});else WS.two(a,'avc','m42F',q.x,q.z,.9,{...o,rate:rr(.95,1.02)})};
export function ev3(WS,a,e){const k=e.k,t=a.c.currentTime,s=a.v.sim;
 if(k==='ws'){/* 单兵导弹的声音在 mfire 里；一次性火箭筒也是火箭，不是“铁拳”那种闷响 */if(e.a==='baz'&&s.ar[e.i]?.msl)return 1;if(e.a==='fst'){a.last=s.t;a.play('bazS',s.x[e.i],s.z[e.i],1.0,{ref:34,pri:1,wet:.45,rate:1.2});return 1}return 0}
 if(k==='aav'){const u=s.units[e.u],A=u.V?.aa||u.k.fa||{},K='v'+e.u;if(a.nx[K]>t)return 1;a.nx[K]=t+.3;a.last=s.t;if(e.n>=10)WS.two(a,A.ca>=23?'gat2':'mini','gatF',e.x,e.z,.9,{pri:1,var:.05,rate:A.ca>=23?.9:.85,m:260});else if(e.cn)WS.two(a,'ac','acF',e.x,e.z,1.1,{pri:1,var:.05,rate:cr(A.ca)});else m50(WS,a,e,1.05,1.15);return 1}
 if(k==='aa'){if(!(a.nx.aa>t)){a.nx.aa=t+.22;const g=auto(s.units[e.u].k);WS.two(a,g[0],g[1],e.x,e.z,.8,{var:.05})}return 1}
 if(k==='aboom'){a.play('heb',e.x,e.z,1.2,{ref:80,y:e.y,pri:1,wet:.6,rate:1.2});return 1}
 if(k==='mfire'){a.last=s.t;a.play('mslS',e.x,e.z,1.25,{ref:55,y:e.y,pri:1,wet:.45,rate:rr(.95,1.05)});return 1}
 if(k==='mpop')return 1;
 if(k==='flr'){a.play('tube',e.x,e.z,.35,{ref:40,y:e.y,rate:2});return 1}
 if(k==='hland'){a.play('dirt',e.x,e.z,.5,{ref:24,rate:.7});return 1}
 if(k==='hlift'||k==='board')return 1;
 if(k==='step'){if(!(a.nx.stp>t)&&a.at(e.x,e.z)[0]<70){a.nx.stp=t+.16;a.play('wood',e.x,e.z,.20,{ref:8,rate:rr(.6,.9),nd:1});a.play('steel',e.x,e.z,.06,{ref:6,rate:.8,nd:1})}return 1}
 return 0}
// 旋翼、发动机一直响着
const RT={uh1:'rot2',uh1c:'rot2',ah1:'rot2',ch47:'rotB',ch47b:'rotB',ch47d:'rotB',mi8m:'rotB',mi4:'rotB',mi4v:'rotB',z5:'rotB',mi8:'rotB',mi24:'rotB'};
export function loops(a,s,Dv,p){const L=[];for(const u of s.units)if(u.A?.hel&&u.pl)for(const q of u.pl)if(q.on&&(q.rpm??1)>.2&&!(q.gnd&&a.v.hide(u)))L.push([Dv(q.x,q.z,q.y),q,u]);L.sort((x,y)=>x[0]-y[0]);for(const[,q,u]of L.slice(0,4)){const k=RT[u.k.ac]||'rot4',r=q.rpm??1,vr=((q.x-p.x)*(q.vx||0)+(q.z-p.z)*(q.vz||0))/(hypot(q.x-p.x,q.z-p.z)+1),dp=cl(1/(1+vr/330),.88,1.14);a.loop('p'+q.i,k,q.x,q.z,(q.gnd?.75:1.05)*(.35+.65*r)*(u.A.big?1.25:1),(.55+.45*r)*dp*(q.hp<=0?.85:1),{ref:54,y:q.y})}
 let n=0;for(const m of s.msl||[]){if(m.on===0||n>=2)continue;m.hs??=a.msN=(a.msN||0)+1;const d=Dv(m.x,m.z,m.y);if(d>220)continue;n++;a.loop('ms'+m.hs,'hiss',m.x,m.z,.6,1,{ref:22,y:m.y})}}
