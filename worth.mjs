// 各兵种在电脑对打里的杀伤：node worth.mjs a,b 年代 起 止
import {world} from './tests_sim.mjs';import {Sim} from './game/js/sim.js';import {KIND} from './game/js/data.js';import {fill,build} from './game/js/skirm.js';import {commander} from './game/js/ai2.js';
const W=world(),[,,pr,era,a,b]=process.argv,nat=pr.split(','),q={};let w=[0,0];
for(let sd=+a;sd<+b;sd++){let z=sd*7919;const r=()=>(z=(z*16807)%2147483647)/2147483647,pre=['bal','rnd'][sd>>1&1],me=sd&1,c={era,field:['east','farm','south','west'][sd%4],rule:'open',me,att:'me',time:20,size:1,wx:'clear',nat,army:nat.map((k,i)=>fill(k,10000,pre,r,nat[1-i],era))},s=new Sim(W,build(W,c),sd),A=[0,1].map(i=>commander(s,i,'std',1));while(!s.over&&s.t<1300){s.step();for(const x of A)x.step();s.ev.length=0}
 const k0=s.units.find(u=>NATof(u));function NATof(u){return u.kind.startsWith(nat[0]+'_')}w[s.over&&s.over.win===k0.side?0:1]++;for(const u of s.units){const o=q[u.kind]??=[0,0,0];o[0]++;o[1]+=u.kills;o[2]+=u.n0-u.n}}
console.log(JSON.stringify([w,q]));
