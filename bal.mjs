// 随机编成大战：node bal.mjs 起 止 → 每行 JSON
import {play,rng} from './skt.mjs';import {fill,FIELDS,PRE,count} from './game/js/skirm.js';import {NAT} from './game/js/data.js';
const [,,a,b,mode='rand']=process.argv,N=Object.keys(NAT),pr=Object.keys(PRE);
for(let i=+a;i<+b;i++){const r=rng(i*7919+13),pk=L=>L[r()*L.length|0],nat=[pk(N),pk(N)],rule=pk(['open','hold']),att=pk(['me','foe']),funds=pk([5000,8000,10000]),me=pk([0,1]),bud=k=>Math.round(funds*(rule==='hold'&&(att==='me')===(k===0)?1:1));
const pre=mode==='same'?['bal','bal']:[pk(pr),pk(pr)];const c={field:pk(FIELDS).id,rule,att,me,time:pk([12,20]),size:1,wx:pk(['clear','clear','dull','mist']),nat,army:[0,1].map(k=>fill(nat[k],bud(k),pre[k],r))};
try{const {S,sc,...o}=play(c,i,{});console.log(JSON.stringify({i,...o,c:{f:c.field,rule,att,me,nat,pre,funds,wx:c.wx,time:c.time}}))}catch(e){console.log(JSON.stringify({i,err:e.stack.slice(0,300),c}))}}
