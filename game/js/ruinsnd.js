// 建筑挨打的声音：弹丸砸进砖石、整面墙塌下来、大火。照旧由程序现算
import {LO,bq,slp,nz,tone,add,norm,sat,fade,mk,rr} from './synth.js';import {NLIST} from './nv_snd.js';
const {exp,min,max,random:R}=Math;
// 一块砖石落地：短促的闷响带一点脆
const clack=(sr,g)=>{const d=mk(.14,sr);tone(d,sr,rr(170,420),rr(90,200),.012,rr(.010,.026),.7*g,0,.001);add(d,slp(nz(.09,sr,t=>exp(-t/.012)),sr,()=>rr(900,2600)),0,1.1*g);return d};
function stone(){const sr=LO,d=mk(1.5,sr);tone(d,sr,rr(150,190),62,.03,.09,1,0,.001);add(d,slp(nz(.4,sr,t=>exp(-t/.022)+.2*exp(-t/.12)),sr,t=>900+4200*exp(-t/.018)),0,1.7);for(let i=0;i<26;i++){const u=R();add(d,clack(sr,1),sr*(.05+1.1*u*u),rr(.08,.5)*(1-u*.7),rr(.8,1.5))}return fade(norm(sat(d,1.7)),sr,.001,.3)}
function crash(){const sr=LO,T=4.4,d=mk(T,sr);const b=nz(T,sr,t=>min(1,t/.25)*(exp(-(((t-.75)/.6)**2))+.35*exp(-max(0,t-.8)/.8)));slp(b,sr,t=>170+720*exp(-(((t-.7)/.5)**2)));add(d,b,0,3.4);tone(d,sr,74,34,.3,.6,.9,.45,.05);for(let i=0;i<150;i++){const u=(R()+R()+R())/3;add(d,clack(sr,1),sr*(.08+3.1*u*(.4+.6*R())),rr(.12,.8),rr(.55,1.5))}for(let i=0;i<9;i++){const c=nz(.09,sr,q=>exp(-q/rr(.005,.018)));bq(c,sr,'bp',rr(420,1700),1.3);add(d,c,sr*rr(.02,.8),rr(.4,1.1))}return fade(norm(sat(d,1.6)),sr,.004,1.1)}
export const RLIST=[{k:'stone',sr:LO,n:3,f:stone},{k:'crash',sr:LO,n:2,f:crash},...NLIST.filter(q=>q.k==='smash'||q.k==='fire').map(q=>({...q,n:min(q.n,2)}))];
