// 树木、灌木：按地图上的点位种下去。老树种在 trees.bin，新树种分三组在 assets/tree2（见 assets-src/trees2.py）
import {trees} from './gfx.js';
const SET={a:['fir','pine','poplar','willow','sugi','larch','bamboo','bare'],b:['olive','cypress','palm','thorn','fruit','mulb','maq','thornb'],c:['sage','dry','fern','cact','ichu','agave']},OF={};for(const g in SET)for(const k of SET[g])OF[k]=g;
const OLD={oak:'oak',oak2:'oak2',ash:'ash',aspen:'aspen',haw:'bush',hedge:'hedge'};
// 常青树不跟着季节变黄
const EVER=/^(fir|pine|sugi|cypress|olive|palm|bamboo|cact|agave|ichu|dry|bare|sage)$/,BARK={bamboo:[.20,.27,.08,.9],palm:[.23,.19,.14,.55],aspen:[.42,.41,.37,.45]};
/* 一战里被炮打秃的树（sh）由 w1_field.js 画成断干 */const every=(W,f)=>{for(const L of[W.T,W.F,W.B])for(const e of L)if(!e.sh)f(e)};
export const flora={
 async load(L,W,C){const S=new Set;every(W,e=>{if(OF[e[0]])S.add(OF[e[0]])});if(S.has('c'))S.add('c');const R={};await Promise.all([...S].map(async g=>{R[g]=await(C['fl'+g]??=(async()=>{const p='tree2/t2_'+g;const[b,m,l,c,n]=await Promise.all([L.bin(p+'.bin'),L.json(p+'.json'),L.tex(p+'_leaf.webp',{srgb:true,an:4}),L.tex(p+'_ic.webp',{srgb:true}),L.tex(p+'_in.webp')]);return{b,m,l,c,n}})().catch(e=>{delete C['fl'+g];throw e}))}));return R},
 plant(W,P,F,V,q){const G={};every(W,e=>{let k=e[0];if(k==='cact'&&(e[4]*17)%1<.38)k='agave';const g=OF[k];if(!g&&!OLD[k])k='oak';const s=G[g||'o']??=[];s.push(g?SET[g].indexOf(k):KO.indexOf(OLD[k]),e[1],W.y(e[1],e[2]),e[2],e[3],e[4])});
  const KO_=Object.keys(V.a.tm);if(KO_.join()!==KO.join())throw new Error('树种次序变了');const t=k=>k==='dry'&&P.sn>.1?[.62,.64,.72]:EVER.test(k)?[1,1,1]:P.t||[1,1,1],n=W.T.length+W.B.length,rk=Math.min(1,Math.sqrt(2600/Math.max(1,n))*1.15);
  return Object.entries(G).map(([g,a])=>{const f=F[g];return trees(g==='o'?V.a.tb:f.b,g==='o'?V.a.tm:f.m,new Float32Array(a),g==='o'?V.tu:{...V.tu,uLeaf:{value:f.l},uImpC:{value:f.c},uImpN:{value:f.n}},V.S,q,{nl:g==='o'?4:SET[g].length,t,b:BARK,sn:P.sn>.9?.80:P.sn*.38,rk})})}};
const KO=['oak','oak2','ash','aspen','bush','hedge'];
