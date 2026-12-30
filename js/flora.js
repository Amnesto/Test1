// 树木、灌木：按地图上的点位种下去。树形和枝叶都是现长出来的，见 tree3.js twig.js
import {grove,prune,wipe,SPEC} from './tree3.js';
const OLD={haw:'bush'};
// 常青树不跟着季节变黄
const EVER=/^(fir|pine|sugi|cypress|olive|palm|bamboo|cact|agave|ichu|dry|bare|sage)$/;
/* 一战里被炮打秃的树（sh）由 w1_field.js 画成断干 */const every=(W,f)=>{for(const L of[W.T,W.F,W.B])for(const e of L)if(!e.sh)f(e)};
export const flora={wipe,
 async load(){return{}},
 plant(W,P,F,V,q){const G={};every(W,e=>{let k=OLD[e[0]]||e[0];if(k==='cact'&&(e[4]*17)%1<.38)k='agave';if(!SPEC[k])k='oak';(G[k]??=[]).push(e[1],W.y(e[1],e[2]),e[2],e[3],e[4])});prune(new Set([...Object.keys(G),...KO]))/* KO：滑铁卢那片林子一直留着 */;
  const t=k=>k==='dry'&&P.sn>.1?[.62,.64,.72]:EVER.test(k)?[1,1,1]:P.t||[1,1,1],n=W.T.length+W.B.length;return[grove(G,V.R,V.S,q,V.tu.uBark,{t,sn:P.sn>.9?.80:P.sn*.38,rk:Math.min(1,Math.sqrt(5200/Math.max(1,n))*1.15)})]},
 // 滑铁卢：点位在 props.bin 里，六个数一棵
 old(b,V,q){const P=new Float32Array(b),G={};for(let i=0;i<P.length;i+=6){const k=KO[P[i]|0];(G[k]??=[]).push(P[i+1],P[i+2],P[i+3],P[i+4],P[i+5])}return grove(G,V.R,V.S,q,V.tu.uBark)}};
const KO=['oak','oak2','ash','aspen','bush','hedge'];