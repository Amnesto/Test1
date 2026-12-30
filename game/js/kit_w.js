// 后台线程：算近景人马的精细网格，主线程只管收
import {run,load} from './kit_run.js';
const px=async(c,n)=>{const get=(b,s)=>{if(!b)return null;const v=new OffscreenCanvas(s,s),q=v.getContext('2d',{willReadFrequently:true});q.drawImage(b,0,0,s,s);return q.getImageData(0,0,s,s).data};if(!c)return null;const S=c.width,r={S,c:get(c,S),n:get(n,S),f:get(c,512)};c.close();n?.close();return r};
let Q=Promise.resolve();
onmessage=ev=>{const j=ev.data;Q=Q.then(async()=>{try{await load();j.px=await px(j.ic,j.in);const t=performance.now(),r=run(j),A=r.g.attributes,o={},tr=[];for(const k in A){o[k]=[A[k].array,A[k].itemSize,A[k].normalized];tr.push(A[k].array.buffer)}const ix=r.g.index.array;tr.push(ix.buffer);postMessage({id:j.id,at:o,ix,ud:r.g.userData,log:r.log,n1:r.n1,ms:performance.now()-t},[...new Set(tr)])}catch(e){postMessage({id:j.id,err:String(e.stack||e)})}})};
