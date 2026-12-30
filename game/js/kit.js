// 近景人马精细网格的调度：派给后台线程算，算好之前照旧画原来的网格，走到跟前也不会卡一下
// 两档：1 近前（衣服细分两遍，零件最细） 0 稍远（细分一遍）。同一个兵种包只算一次，重建编成、换画质都接着用
import * as T from 'three';import {CFG} from './kit_cfg.js';
const J=new Map,H=new WeakMap;let W=null,id=0;const N=min_(4,max_(1,(globalThis.navigator?.hardwareConcurrency||4)>>2));function min_(a,b){return a<b?a:b}function max_(a,b){return a>b?a:b}
export const KS={ms:[],log:[],n:0,mods:null/* 调试：只跑哪几个模块 */};
const done=m=>{const q=J.get(m.id);if(!q)return;J.delete(m.id);KS.n=J.size;if(m.err){q.s.s=3;KS.log.push(q.k+': '+m.err);console.error('kit',q.k,m.err);return}for(const l of m.log)KS.log.push(q.k+' '+l),console.error('kit',q.k,l);const g=new T.BufferGeometry;for(const k in m.at){const[a,n,z]=m.at[k];g.setAttribute(k,new T.BufferAttribute(a,n,z))}g.setIndex(new T.BufferAttribute(m.ix,1));g.userData=m.ud||{};g.userData.n1=m.n1;q.s.g=g;q.s.s=2;KS.ms.push([q.k,q.t,Math.round(m.ms),m.ix.length/3|0])};
const work=()=>{if(W)return W;W=[];for(let i=0;i<N;i++){const w=new Worker(new URL('./kit_w.js',import.meta.url),{type:'module'});w.onmessage=e=>done(e.data);w.onerror=e=>{console.error('kit worker',e.message);for(const[k,q]of J)if(q.w===w){q.s.s=3;J.delete(k)}};W.push(w)}return W};
// 重新来过（调试用：改了零件模块之后）
export const reset=()=>{W?.forEach(w=>w.terminate());W=null;J.clear();KS.ms.length=KS.log.length=0;KS.n=0};
export const wipe=a=>H.delete(a.buf);
// 要某个兵种的第 t 档：好了就给网格，没好就先派活，返回 null
export function want(k,a,t){if(a.gun||!a.meta.lods)return null;let h=H.get(a.buf);if(!h)H.set(a.buf,h=[{s:0},{s:0}]);const s=h[t];if(s.s)return s.g||null;s.s=1;
 const e=a.meta.lods[0],end=e.I[0]+e.I[1]*(e.idx32?4:2),kk=k.split('@')[0],bm=i=>i?createImageBitmap(i,{premultiplyAlpha:'none',colorSpaceConversion:'none'}):null;
 Promise.all([bm(a.c?.image),bm(a.n?.image)]).then(([ic,n])=>{const w=work()[([...kk].reduce((s,c)=>s*31+c.charCodeAt(0)|0,7)>>>0)%N]/* 同一个兵种的两档归同一个线程，衣服只解一次 */,q={id:++id,k:kk,e,cav:!!a.cav,big:!!a.big,lv:t?2:1,seg:t?2.4:1.3,cfg:CFG[kk]||null,meta:{sk:a.meta.sk,dye:a.meta.dye,bones:a.meta.bones},buf:a.buf.slice(0,end),ic,in:n,mods:KS.mods};J.set(q.id,{s,k:kk,t,w});KS.n=J.size;w.postMessage(q,[q.buf,...[ic,n].filter(Boolean)])}).catch(e=>{s.s=3;console.error('kit',k,e)});return null}
