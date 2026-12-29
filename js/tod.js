// 一天里的时刻：清晨、中午、黄昏、夜晚。中午就是原来的天光，其余三个在各种天气的底子上换太阳方向、亮度和天色；夜里另有月光、星星，枪炮火光、火焰和照明弹会照亮周围
import * as T from 'three';
import {U} from './gfx.js';
const {min,max,hypot,random:R}=Math,L=T.LinearSRGBColorSpace,NL=8;
// d 太阳（月亮）方向 · c 直射光 z 天顶 h 地平 f 远处的雾 g 地面反光，都是乘在当天天气上的倍数 · gl 朝着太阳看的那团光 · di 日轮月轮 · A B 晚霞的两层颜色 · fg 雾的浓淡
const P={
 dawn:{k:1,d:[1,.165,.30],c:[1.00,.74,.55],z:[.70,.74,.86],h:[.98,.88,.88],f:[1.02,.90,.84],g:[.66,.66,.72],gl:[1.16,.86,.64],di:[1,.70,.46],A:[.88,.57,.42],B:[.50,.45,.56],fg:2.1},
 dusk:{k:1,d:[-1,.145,.26],c:[1.14,.54,.23],z:[.58,.56,.65],h:[1.06,.66,.50],f:[1.04,.66,.48],g:[.60,.52,.50],gl:[1.28,.58,.22],di:[1,.40,.12],A:[1.0,.40,.11],B:[.68,.33,.27],fg:1.15},
 night:{k:2,c:[.118,.150,.245],z:[.135,.150,.165],h:[.098,.120,.155],f:[.060,.075,.104],g:[.11,.12,.14],gl:[.064,.078,.108],di:[.135,.140,.145],A:[0,0,0],B:[0,0,0],fg:1}};
const D0=[-.55,.60,.50],set=(u,v)=>u.value.setRGB(...v,L),mul=(u,v)=>{const c=u.value;c.r*=v[0];c.g*=v[1];c.b*=v[2]};
export function reset(){U.uSun.value.set(...D0).normalize();U.uTod.value.set(0,0,0,0);set(U.uGlo,[1.05,.96,.80]);set(U.uDisc,[1,.9,.72]);U.uGnd.value.setRGB(.17,.155,.115);U.uLn.value=0;Lamp.on=0;Lamp.L.length=0}
// 在 weather() / light() 把当天天气的颜色放好之后调用
export function apply(k,wx){reset();const p=P[k];if(!p)return;const S=U.uSun.value,ov=wx==='dull'||wx==='mist';if(p.d)S.set(...p.d).normalize();const el=v=>Math.asin(v)*180/Math.PI,a0=Math.atan2(D0[0],-D0[2]),a1=Math.atan2(S.x,-S.z);
 // 天空照片里太阳画在离地 39 度的地方：把照片转到新的方位，再把那一段压到新的高度
 U.uTod.value.set(p.k,(a0-a1)/(2*Math.PI),39,el(S.y));mul(U.uSunC,ov?p.c.map(v=>v*(k==='night'?.55:.75)):p.c);mul(U.uZen,p.z);mul(U.uHor,p.h);mul(U.uFgC,p.f);set(U.uGnd,[.17*p.g[0],.155*p.g[1],.115*p.g[2]]);set(U.uGlo,p.gl);set(U.uDisc,p.di);set(U.uTwA,p.A);set(U.uTwB,p.B);const f=U.uFg.value;f.x*=p.fg;f.y*=p.fg;
 if(k==='night'){Lamp.on=1;const c=U.uSunC.value,b=c.b;/* 月光偏冷，各种天气底子不一样，统一成一个色 */c.r=b*.72;c.g=b*.84}}
// ---------- 夜里的光源 ----------
// 着色器一次最多照八盏：挑镜头附近最亮的。火焰一簇簇地并成一盏，枪口焰一闪就灭
export const Lamp={on:0,L:[],
 own(f,fl){const q={x:0,y:0,z:0,I:0,r:1,T:.3,t:0,c:[1,1,1],fl};this.L.push(q);return q},
 keep(q){if(!this.L.includes(q))this.L.push(q)},
 add(x,y,z,I,r,T,c,fl){const M=this.L;if(M.length>160)return;M.push({x,y,z,I,r,T,t:0,c,fl})},
 flash(x,y,z,s,I){if(!this.on)return;const r=min(900,9+s*20),i=min(9,1.1+I*.11);for(const q of this.L)if(!q.fl&&q.t<.03&&hypot(q.x-x,q.z-z)<r*.35){q.I=min(14,q.I+i*.35);return}this.add(x,y+.4,z,i,r,s>2?.16:.09,[1,.66,.34])},
 flame(x,y,z,s){if(!this.on)return;const r=10+s*11;for(const q of this.L)if(q.fl===1&&hypot(q.x-x,q.y-y,q.z-z)<q.r*.4){q.t=0;q.r=max(q.r,min(420,r));q.I=min(5.5,q.I+s*.10);return}this.add(x,y+s*.6,z,1.2,r,.7,[1,.48,.16],1)},
 step(dt,cx,cz,d){const n=U.uLn;if(!this.on){n.value=0;return}const M=this.L=this.L.filter(q=>(q.t+=dt)<q.T);for(const q of M){const k=1-q.t/q.T;if(q.fl===1)q.I=max(.7,q.I-dt*2.2);q.v=q.I*(q.fl===2?1:q.fl?min(1,k*2)*(.80+.28*R()):k)*1;q.w=q.v*q.r/(1+hypot(q.x-cx,q.z-cz)/(d+q.r*2))}M.sort((a,b)=>b.w-a.w);const m=n.value=min(NL,M.length);for(let i=0;i<m;i++){const q=M[i];U.uLp.value[i].set(q.x,q.y,q.z,q.r);U.uLc.value[i].set(q.c[0]*q.v,q.c[1]*q.v,q.c[2]*q.v)}}};
