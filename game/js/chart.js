// 每张陆战地图的俯视图：后台线程画好存着，选图卡片和小地图都用
import {plan} from './plan.js';
const S=496,C=new Map,Q=[],W=new Set;let wk=null,cur=null;
const put=(id,px)=>{const c=document.createElement('canvas');c.width=c.height=S;c.getContext('2d').putImageData(new ImageData(px,S,S),0,0);C.set(id,c);return c};
const next=()=>{if(cur||!Q.length)return;cur=Q.shift();if(C.has(cur)){cur=null;return next()}if(!wk){try{wk=new Worker(new URL('./mapw.js',import.meta.url),{type:'module'})}catch(e){Q.length=0;cur=null;return}wk.onmessage=e=>{const{id,px}=e.data;if(px&&!C.has(id))put(id,px);cur=null;for(const f of W)f(id);next()};wk.onerror=()=>{cur=null;Q.length=0;wk=0}}if(wk)wk.postMessage({id:cur,S});else cur=null};
export const chart=id=>C.get(id)||null;
export const listen=f=>W.add(f);
// 先画排在前面的；换年代时没轮到的就不画了
export const want=L=>{Q.length=0;for(const id of L)if(id&&!C.has(id)&&id!==cur)Q.push(id);next()};
// 已经有地形在手上：当场画
export const chartNow=(id,land)=>C.get(id)||put(id,plan(land,S));
