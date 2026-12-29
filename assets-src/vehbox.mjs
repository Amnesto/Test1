// 从坦克模型量出车身、履带、炮塔的外框，给命中计算用：node --import <three 的钩子> assets-src/vehbox.mjs > game/js/w1_box.js
import {VEH} from '../game/js/w1_arms.js';import '../game/js/w3_veh.js';import '../game/js/w3_vehs.js';
import * as VE from '../game/js/w1_veh.js';
const I=[1,0,0,0,0,1,0,0,0,0,1,0],r=v=>Math.round(v*100)/100;
const bb=(k,mats)=>{const g=VE.part(k),X=[],Y=[],Z=[];/* 面积加权 */const P=g.p,Ix=g.i;for(let t=0;t<Ix.length;t+=3){const a=Ix[t],b=Ix[t+1],c=Ix[t+2];if(mats&&!mats.includes(g.c[a*4+3]))continue;const v=[a,b,c].map(j=>[P[j*3],P[j*3+1],P[j*3+2]]),e=(p,q)=>[q[0]-p[0],q[1]-p[1],q[2]-p[2]],u=e(v[0],v[1]),w=e(v[0],v[2]),A=Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])/2;for(const q of v){X.push([Math.abs(q[0]),A]);Y.push([q[1],A]);Z.push([q[2],A])}}
 const Q=(L,f)=>{L.sort((a,b)=>a[0]-b[0]);const S=L.reduce((s,q)=>s+q[1],0);let c=0;for(const q of L){c+=q[1];if(c>=f*S)return q[0]}return L.at(-1)[0]};return[Q(X,.97),Q(Y,.02),Q(Y,.98),Q(Z,.015),Q(Z,.985)].map(r)};
let out='// 各车的外框，由 assets-src/vehbox.mjs 从模型量出来，别手改。h 车身 [半宽, y0, y1, z0, z1]；t 履带 [内侧 x, 外侧 x, 顶高, z0, z1]；u 炮塔 [座圈 x, y, z, 半宽, y0, y1, z0, z1]\nexport const BOX={\n';
const L=[];for(const k in VEH){const P=VE.pose(k,I,{}),tk=P.find(q=>/\/trk/.test(q[0])),T=P.filter(q=>/\/tur/.test(q[0])),o={h:bb(P[0][0],[0])};if(tk){const g=VE.part(tk[0]);let a=9;for(let i=0;i<g.p.length;i+=3)a=Math.min(a,Math.abs(g.p[i]));const b=bb(tk[0]);o.t=[r(a),b[0],b[2],b[3],b[4]]}/* 卡车的货台又薄又低，按面积量不出来：车身一直算到车尾 */if(VEH[k].aa&&VEH[k].whl){o.h[3]=r(-VEH[k].len/2);o.h[4]=Math.max(o.h[4],r(VEH[k].len/2-.05))}if(T.length)o.u=T.map(t=>[t[1][3],t[1][7],t[1][11],...bb(t[0],[0])].map(r));L.push(` ${k}:${JSON.stringify(o).replace(/"/g,'')}`)}
console.log(out+L.join(',\n')+'};');
