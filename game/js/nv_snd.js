// 海上的声音：水声、木头吱嘎、水柱、断桅、中弹、水手哨、火。和别的声音一样由程序现算
import {LO,bq,slp,nz,tone,add,wrapAdd,norm,sat,fade,rmsTo,mk,rr} from './synth.js';
const {sin,cos,exp,PI,min,max,random:R}=Math,N=()=>R()*2-1;
// 循环用：首尾叠化
const lp=(d,sr,f=.6)=>{const n=f*sr|0,o=d.slice(0,d.length-n);for(let i=0;i<n;i++){const t=i/n;o[i]=o[i]*Math.sqrt(t)+d[d.length-n+i]*Math.sqrt(1-t)}return o};
function sea(){const sr=LO,T=9.6,d=nz(T,sr,()=>1);let lo=0;slp(d,sr,t=>420+260*sin(2*PI*t/4.5));const h=nz(T,sr,t=>.16*(.5+.5*sin(2*PI*t/3+1))**2);bq(h,sr,'bp',2100,.5);for(let i=0;i<d.length;i++){const t=i/sr;d[i]=d[i]*(.55+.45*sin(2*PI*t/4.5+.6))+h[i]}bq(d,sr,'hp',60);return rmsTo(lp(d,sr),.16)}
// 船身破水与舷侧拍浪
function wash(){const sr=LO,T=6.6,d=mk(T,sr);for(let i=0;i<26;i++){const n=nz(rr(.5,1.1),sr,t=>min(1,t/.09)*exp(-t/rr(.12,.32)));slp(n,sr,()=>rr(700,1900));bq(n,sr,'hp',160);wrapAdd(d,n,R()*T*sr,rr(.3,1))}return rmsTo(lp(d,sr,.5),.15)}
function creak(){const sr=LO,T=rr(.7,1.5),d=mk(T,sr);let p=0;const f=rr(26,52),b=rr(1.1,1.9);const k=nz(.03,sr,t=>exp(-t/.004));bq(k,sr,'bp',rr(480,900),2.2);for(let t=.02;t<T-.05;){add(d,k,t*sr,sin(PI*t/T)*rr(.5,1),rr(.9,1.1));t+=1/(f*(1+(b-1)*sin(PI*t/T)))}bq(d,sr,'pk',rr(300,520),3,9);return fade(norm(d,.8),sr,.02,.1)}
function splash(){const sr=LO,T=2.2,d=nz(T,sr,t=>min(1,t/.02)*(exp(-t/.10)+.55*exp(-((t-.55)**2)/.05)+.35*exp(-t/.7)));slp(d,sr,t=>900+3600*exp(-t/.12)+1500*exp(-((t-.6)**2)/.08));bq(d,sr,'hp',140);tone(d,sr,150,48,.05,.14,.5);return fade(norm(sat(d,1.3)),sr,.002,.4)}
// 实心弹打进橡木：闷响加木片崩裂
function smash(){const sr=LO,T=.95,d=mk(T,sr);tone(d,sr,190,70,.03,.09,1);add(d,slp(nz(.3,sr,t=>exp(-t/.03)),sr,t=>700+2600*exp(-t/.02)),0,1.1);for(let i=0;i<11;i++){const c=nz(.05,sr,t=>exp(-t/.006));bq(c,sr,'bp',rr(900,3200),1.6);add(d,c,sr*(.01+.3*R()*R()),rr(.3,.9))}return fade(norm(sat(d,1.8)),sr,.001,.2)}
// 断桅：先是一串撕裂声，再整根砸下来
function crack(){const sr=LO,T=4.2,d=mk(T,sr);let t=0;for(let i=0;i<34;i++){const c=nz(.09,sr,q=>exp(-q/rr(.005,.016)));bq(c,sr,'bp',rr(420,2300),1.2);add(d,c,t*sr,rr(.35,1));t+=rr(.012,.13)*(1-i/60)}const e=t+.5;add(d,slp(nz(1.4,sr,q=>min(1,q/.02)*exp(-q/.35)),sr,()=>620),e*sr,1.3);tone(d,sr,96,40,.1,.3,1,e);add(d,splash(),(e+.25)*sr,.8);return fade(norm(sat(d,1.5)),sr,.002,.5)}
// 水手长的哨子：平、挑高、颤、收
function pipe(){const sr=LO,T=2.7,d=mk(T,sr);let p=0;const F=t=>t<.55?2050:t<.75?2050+1150*(t-.55)/.2:t<2.0?3200+70*sin(2*PI*17*t)*(t>1.2?1:.2):3200-1100*min(1,(t-2)/.35);for(let i=0;i<d.length;i++){const t=i/sr;p+=F(t)/sr;const e=min(1,t/.04)*min(1,max(0,T-.1-t)/.15);d[i]=(sin(2*PI*p)*.8+sin(4*PI*p)*.12+N()*.05)*e}return fade(norm(d,.6),sr,.01,.1)}
function fire(){const sr=LO,T=5,d=nz(T,sr,t=>.35*(.7+.3*sin(2*PI*t*.8)));slp(d,sr,()=>520);for(let i=0;i<90;i++){const c=nz(.03,sr,t=>exp(-t/.003));bq(c,sr,'bp',rr(1200,5000),1.5);wrapAdd(d,c,R()*T*sr,rr(.2,1.1))}return rmsTo(lp(d,sr,.4),.16)}
// 一侧炮位连着放：远听滚成一片
function broad(){const sr=LO,T=3.6,d=mk(T,sr);for(let i=0;i<13;i++){const o=mk(1.6,sr);const k=nz(1.5,sr,t=>min(1,t/.006)*(exp(-t/.05)+.4*exp(-t/.3)));slp(k,sr,t=>240+1300*exp(-t/.06));add(o,k,0,1.2);tone(o,sr,95,42,.06,.28,1);add(d,o,sr*(i*.105+R()*.09),rr(.55,1),rr(.88,1.15))}return fade(norm(sat(d,1.7)),sr,.002,.7)}
// 一排桨同时入水：桨柄磕在桨架上一声闷响，跟着哗的一下
function row(){const sr=LO,T=1.25,d=nz(T,sr,t=>min(1,max(0,t-.05)/.10)*(exp(-max(0,t-.15)/.16)+.35*exp(-(((t-.75)/.16)**2))));slp(d,sr,t=>500+1500*exp(-max(0,t-.1)/.2));bq(d,sr,'hp',180);for(let i=0;i<9;i++){const k=nz(.05,sr,t=>exp(-t/.007));bq(k,sr,'bp',rr(260,620),2.4);add(d,k,sr*(.02+R()*.07),rr(.25,.6))}return fade(norm(d,.7),sr,.004,.25)}
// 领桨的大鼓
function beat(){const sr=LO,T=.9,d=nz(T,sr,t=>.25*exp(-t/.012));slp(d,sr,()=>900);tone(d,sr,118,66,.05,.20,1);return fade(norm(sat(d,1.3),.8),sr,.001,.3)}
// 双管笛：希腊罗马桨船上吹拍子的
function aulos(){const sr=LO,T=.55,d=mk(T,sr),f=[294,392,440][R()*3|0]*rr(.99,1.01);let p=0;for(let i=0;i<d.length;i++){const t=i/sr;p+=f*(1+.004*sin(2*PI*5.5*t))/sr;let v=0;for(let h=1;h<9;h++)v+=sin(2*PI*p*h)*[1,.75,.9,.5,.45,.25,.2,.12][h-1];for(let h=1;h<6;h++)v+=.5*sin(2*PI*p*1.4983*h)*[1,.7,.8,.4,.3][h-1];d[i]=(v+N()*.12)*min(1,t/.03)*min(1,max(0,T-.02-t)/.14)}bq(d,sr,'pk',1100,1.2,5);slp(d,sr,()=>3200);return fade(norm(d,.5),sr,.006,.06)}
const q=(k,n,f)=>({k,sr:LO,n,f});
export const NLIST=[q('sea',1,sea),q('wash',1,wash),q('creak',5,creak),q('splash',3,splash),q('smash',4,smash),q('crack',2,crack),q('pipe',1,pipe),q('fire',1,fire),q('broad',3,broad),q('row',4,row),q('beat',2,beat),q('aulos',3,aulos)];
