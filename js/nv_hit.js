// 命中率：一门炮瞄着一条船打，落点在高低和左右两个方向上散开，散开多少由炮、炮手、距离、海况定，
// 目标露出来的那块有多高多宽，就中多少。各年代的炮共用这一套，差别全在炮表的 v（初速）和 e（散布）里。
import {GUN} from './nv_guns.js';
const {sin,cos,min,max,abs,hypot,PI,sqrt,atan2}=Math,cl=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
// 正态分布落在 ±x 里的概率（x 以标准差计）
export const within=x=>{const t=1/(1+.3275911*x*Math.SQRT1_2);return 1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x/2)};
// 目标有多高：干舷加上炮房、炮塔、上层建筑露出来的一部分
export const tall=c=>c.th_??=(()=>{let h=c.fb??(1.9+2.1*(c.d||1));for(const q of c.lay||[])if(q[0]==='k')h+=(q[5]||2)*.95;for(const g of c.mg||[])if((g.t==='mon'||g.t==='cyl')&&c.fb<2){h+=.8;break}if(c.fam==='iron'&&c.L>70)h+=.6;return h})();
// r 米外，散布 e 毫弧度、初速 v 的炮打中 T 的机会。asp 船身横过来的程度 0–1，rg 测距误差占距离的几成
export function chance(e,v,sb,T,r,asp,rg,spd=0,H=0,dg=0){const c=T.c||T,fall=9.8*r/(2*v*v)*(1+r/(dg||(sb?1100:2800))),sy=hypot(r*e*1e-3,rg*r*fall)+.25,h=(H||tall(c))+(sb?1.6:1.1)+c.B*(dg?min(.8,fall):.35*min(1,fall*1.5)),w=c.L*.88*asp+c.B*(1-.5*asp),sx=hypot(r*e*.8e-3,.25*spd*r/v)+.2;return within(h/2/sy)*within(w/2/sx)}
// 炮位制的船一发的命中率：炮手、硝烟、自己船身的倾斜和晃动、是不是刚开始找距离
export function phit(S,s,G,T,r,to){const E=S.E,N=s.N,a=wrap(T.h-to),asp=abs(sin(a)),sk=s.sk,zero=s.rng_===T.id?cl((S.t-s.rngT)*S.GN/150,0,1):0;const e=G.e*(E.ek||1)*(1.42-.5*sk)*(1+.05*max(0,S.wind.kn-8))*(1+.6*cl(22/s.c.L-.4,0,.8))*(1+1.6*abs(s.list||0)),rg=(E.rg||.12)*(N.rf||1)*(1.55-.55*zero);return chance(e,G.v,G.sb,T,r,asp,rg,hypot(T.vx||0,T.vz||0)/S.MV*asp,0,G.dg)*(.70+.30*sk)*(1-.22*cl(s.smk||0,0,1))*(1-.5*cl((abs(s.list||0)-.12)*4,0,1))}
// 舷炮齐射用的是按特拉法加校准的距离表，那张表以两三层甲板的大船为靶；打矮小的船按露出来的高宽折算；十六、十七世纪的准头是按当时三十来米的船定的（old）
export function small(T,r,old){const c=T.c;if(c.L>=46&&(c.d||0)>1)return 1;const f=(h,w)=>within(h/2/(r*.038+.6))*within(w/2/(r*.032+.8));return min(1,f(tall(c)+1.4,c.L*.8)/(old?f(6.8,32):f(9,44)))}
