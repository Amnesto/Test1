// 滑铁卢双方都由电脑打一场，只算不画：node wat_run.mjs <种子> [l 逐条打印]
import {run} from './tests_sim.mjs';const r=run('std','std',+process.argv[2]||1,process.argv[3]==='l'),s=r.s;const sum=d=>s.units.filter(u=>u.side===d);
console.log(`种子${process.argv[2]} 胜${r.win} ${r.why} ${s.sc.clock(r.t)} (${r.t}s) 死伤 法${r.k[1]} 盟${r.k[0]} 余力 ${r.str} 算${r.ms}ms 农庄${s.farm.owner} 近卫溃:${s.wf?.g} 溃 法${sum(0).filter(u=>!u.wait&&u.state!=='ok').length} 盟${sum(1).filter(u=>!u.wait&&u.state!=='ok').length}`);
