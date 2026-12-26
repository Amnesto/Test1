import {world} from './tests_sim.mjs';
const W=world();const xs=[];for(let x=-580;x<=580;x+=80)xs.push(x);console.log('z\\x '+xs.map(x=>String(x).padStart(5)).join(''));
for(let z=-600;z<=600;z+=50)console.log(String(z).padStart(5)+xs.map(x=>W.y(x,z).toFixed(1).padStart(5)).join(''));
