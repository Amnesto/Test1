// 反推兵种真实价值：随机编成互打，记录编成差与结果。node fit.mjs 起 止 [资金]
import {play,rng} from './skt.mjs';import {FIELDS} from './game/js/skirm.js';import {KIND,NAT} from './game/js/data.js';
const [,,a,b,F=7000]=process.argv,N=Object.keys(NAT);
const mk=(n,r)=>{const K=NAT[n].kinds,I=K.filter(k=>KIND[k].cls==='inf'),O=K.filter(k=>KIND[k].cls!=='inf'),pk=L=>L[r()*L.length|0],P=[pk(I),pk(I),pk(I),pk(O),pk(O)],A={};let c=0,m=0;for(let t=0;t<60&&m<16;t++){const k=P[r()*P.length|0];if(c+KIND[k].cost>+F)continue;if(KIND[k].cls==='art'&&(A[k]||0)>=2)continue;A[k]=(A[k]||0)+1;c+=KIND[k].cost;m++}return A};
for(let i=+a;i<+b;i++){const r=rng(i*48611+7);for(let q=0;q<5;q++)r();const nat=[N[r()*3|0],N[r()*3|0]],army=[mk(nat[0],r),mk(nat[1],r)],c={field:FIELDS[r()*4|0].id,rule:'open',att:'me',me:r()<.5?1:0,time:20,size:1,wx:'clear',nat,army};const {S,sc,...o}=play(c,i,{});console.log(JSON.stringify({i,me:c.me,f:c.field,nat,army,str:c.me?[o.str[1],o.str[0]]:o.str,win:o.win===c.me?0:1,t:o.t}))}
