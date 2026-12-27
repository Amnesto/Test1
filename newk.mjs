// 新兵种性价比：同一国家内战，一边必带新兵种（占步/骑/炮预算的一半左右），一边不带；看战后剩余实力差。node newk.mjs 局数 [兵种…]
import {play,rng} from './skt.mjs';import {FIELDS} from './game/js/skirm.js';import {KIND,NAT} from './game/js/data.js';import {MORE} from './game/js/eras3.js';
const K=+process.argv[2],L=process.argv.length>3?process.argv.slice(3):Object.keys(MORE),F=8000;
for(const k of L){const n=KIND[k].nat,pool=NAT[n].kinds.filter(q=>!MORE[q]&&!KIND[q].eras&&!KIND[q].big),by=c=>pool.filter(q=>KIND[q].cls===c),c0=KIND[k].cls;let w=0,d=0,T=0,m=0;
 for(let s=1;s<=K;s++){const r=rng(s*7919+13);for(let q=0;q<4;q++)r();const pk=X=>X[r()*X.length|0],base={},cost=A=>Object.entries(A).reduce((t,[q,v])=>t+KIND[q].cost*v,0);
  while(cost(base)<F*.55){const c=r()<.72||!by('cav').length?'inf':'cav',q=pk(by(c));base[q]=(base[q]||0)+1}const A={...base},B={...base},R=F-cost(base);const nn=Math.max(1,Math.round(R/KIND[k].cost));A[k]=nn;const V=nn*KIND[k].cost;let t=0;const same=by(c0).length?by(c0):by('inf');while(t<V-250){const o=same.filter(q=>KIND[q].cost<=V-t+180);if(!o.length)break;const q=pk(o);B[q]=(B[q]||0)+1;t+=KIND[q].cost}
  const sw=s%2,o=play({field:FIELDS[s%4].id,rule:'open',me:0,att:'me',time:20,size:1,wx:'clear',era:[].concat(NAT[n].era)[0],nat:[n,n],army:sw?[B,A]:[A,B]},s,{}),S=sw?[o.str[1],o.str[0]]:o.str;if((o.win===0)!==!!sw)w++;d+=S[0]-S[1];T+=o.t;m+=t-V}
 console.log(k.padEnd(8),'胜',w+'/'+K,'实力差',(d/K).toFixed(2),'均时',T/K|0,'对方多花',m/K|0)}
