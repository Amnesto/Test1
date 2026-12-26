// 看一场年代会战里每支部队的下场：node eradiag.mjs a,b seed field me
import {world} from './tests_sim.mjs';import {Sim} from './game/js/sim.js';import {NAT} from './game/js/data.js';import {fill,build} from './game/js/skirm.js';import {commander} from './game/js/ai2.js';
const [,,pr,sd='1',field='farm',me='0',step='90']=process.argv,nat=pr.split(','),W=world();const c={era:process.argv[7]||[].concat(NAT[nat[0]].era)[0],field,rule:'open',me:+me,att:'me',time:20,size:1,wx:'clear',nat,army:nat.map(k=>fill(k,10000,'bal',Math.random,nat[1-nat.indexOf(k)],process.argv[7]||[].concat(NAT[nat[0]].era)[0]))},s=new Sim(W,build(W,c),+sd),A=[0,1].map(k=>commander(s,k,'std',1));let nx=0;
const row=k=>s.units.filter(u=>u.side===k).map(u=>`${u.kind.slice(3)}${u.n}/${u.n0}m${u.morale|0}${u.state==='ok'?'':'!'}${u.eng>0||u.foe?'*':''}`).join(' ');
while(!s.over&&s.t<1300){s.step();A[0].step();A[1].step();s.ev.length=0;if(s.t>=nx){nx+=+step;console.log((s.t|0)+'s',(s.str||[]).map(x=>x.toFixed(2)).join('/'));console.log('  A',row(0));console.log('  B',row(1))}}
console.log(s.over,'\n',s.units.map(u=>`${u.kind} ${u.name} n${u.n}/${u.n0} 杀${u.kills} ${u.state}`).join('\n '));
