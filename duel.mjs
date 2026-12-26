// 对照小战斗：同样的命令，新旧走法各打几局，比较伤亡节奏。node duel.mjs <js目录> <局数>
import fs from 'fs';const J=process.argv[2],K=+(process.argv[3]||6);const {Sim,World,DT}=await import(J+'/sim.js'),{SCEN}=await import(J+'/data.js');
const R='/home/user/total-war/',meta=JSON.parse(fs.readFileSync(R+'game/assets/world.json')),b=fs.readFileSync(R+'game-bin/height.bin'),crop=new Uint8Array(fs.readFileSync(R+'game-bin/crop.bin'));const W=World.from(meta,b.buffer.slice(b.byteOffset,b.byteOffset+b.length),crop);
const P=Math.PI,duel=(name,A,B,ca,cb,T)=>{let ka=0,kb=0,tt=0,wa=0,wb=0,e=0,en=0;for(let s=1;s<=K;s++){const S=new Sim(W,{...SCEN,time:9e9,sides:[{...SCEN.sides[0],units:[A]},{...SCEN.sides[1],units:[B]}]},s*7+1);S.objectives=()=>{};const [a,d]=S.units;ca&&S.cmd(a,ca);cb&&S.cmd(d,cb);while(S.t<T&&a.state==='ok'&&d.state==='ok'){S.step();S.ev.length=0;if(a.engaged||d.engaged){en++;for(let i=0;i<S.N;i++)if(S.st[i]===8)e++}}tt+=S.t;ka+=d.n0-d.n;kb+=a.n0-a.n;if(d.state!=='ok')wa++;if(a.state!=='ok')wb++}
 console.log(name.padEnd(12),'均时',(tt/K).toFixed(0).padStart(4),'甲损',(kb/K).toFixed(0).padStart(4),'乙损',(ka/K).toFixed(0).padStart(4),'乙垮',wa,'甲垮',wb,'交手时平均接敌人数',(e/Math.max(1,en)).toFixed(0))};
const y=-300;duel('排枪对射','fr_line,法,160,-300,290,3.1416,line'.split(',').map(x=>isNaN(x)?x:+x),['br_line','英',138,-300,225,0,'line'],0,0,240);
duel('刺刀冲锋',['fr_line','法',160,-300,290,P,'column'],['br_line','英',138,-300,225,0,'line'],{t:'attack',target:1,charge:true,run:true},0,240);
duel('强攻农庄',['fr_line','法',160,-22,90,P,'column'],['br_rifle','英',120,-22,-6,0,'garrison',1],{t:'attack',target:1,charge:true,run:true},0,300);
duel('骑兵冲线列',['fr_cuir','法',60,-300,320,P,'line'],['br_line','英',138,-300,200,0,'line'],{t:'attack',target:1,charge:true,run:true},0,240);
duel('骑兵冲方阵',['fr_cuir','法',60,-300,320,P,'line'],['br_line','英',138,-300,200,0,'square'],{t:'attack',target:1,charge:true,run:true},0,120);
duel('骑兵对冲',['fr_cuir','法',60,-300,320,P,'line'],['br_grey','英',52,-300,200,0,'line'],{t:'attack',target:1,charge:true,run:true},{t:'attack',target:0,charge:true,run:true},240);
duel('散兵对线列',['fr_line','法',160,-300,280,P,'line'],['br_rifle','英',90,-300,190,0,'skirm'],{t:'attack',target:1},0,240);
