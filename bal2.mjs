// 平衡：node bal2.mjs hold|nat 起 止 [攻方资金倍数]
import {play,rng} from './skt.mjs';import {fill,FIELDS} from './game/js/skirm.js';
const [,,m,a,b,x=1]=process.argv,P=[['fr','gb'],['gb','pr'],['pr','fr']],SK=['std','std'];
for(let i=+a;i<+b;i++){const r=rng(i*104729+77),nat0=P[i%3],me=(i/3|0)%2,nat=(i/6|0)%2?[nat0[1],nat0[0]]:nat0,f=FIELDS[(i/3|0)%4].id,rule=m==='hold'?'hold':'open',att=(i/12|0)%2?'me':'foe';const bud=k=>Math.round(8000*(rule==='hold'&&(att==='me')===(k===0)?+x:1));
const c={field:f,rule,att,me,time:20,size:1,wx:'clear',nat,army:[0,1].map(k=>fill(nat[k],bud(k),i%2?'bal':'rnd',r))};try{const {S,sc,...o}=play(c,i,{});console.log(JSON.stringify({i,...o,c:{f,rule,att,me,nat,army:c.army,pre:['bal','bal'],funds:8000,wx:'clear',time:20}}))}catch(e){console.log(JSON.stringify({i,err:e.stack.slice(0,300),c}))}}
