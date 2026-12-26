// 「细节距离」设置：每档真的让贴图细节留得更远、换画质不丢、刷新后还在。node t_far.mjs
import {open} from './shot.mjs';const o=await open({w:640,h:400}),p=o.p,E=(f,a)=>p.evaluate(f,a);let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log((v?'PASS ':'FAIL ')+n,v?'':x)};
p.on('response',r=>{if(r.status()===404)console.log('404',r.url().replace(/.*:\d+/,''))});
const go=async q=>{await p.goto(`http://localhost:${o.port}/index.html${q}`);await p.waitForFunction('window.G&&G.state==="menu"',null,{timeout:50000});await E(()=>{G.loop=()=>{}})};await go('?q=low');
const near=()=>E(()=>{const v=G.view,c=v.c,u=G.sim.units.find(u=>u.cls==='inf'&&u.n>0);Object.assign(c,{x:u.x,z:u.z,tx:u.x,tz:u.z,d:90,td:90,pitch:.35,tp:.35});v.draw(.05,1,.05);v.draw(.05,1,.05);const n=[0,0,0,0];for(const k in v.tp.types)v.tp.types[k].L.forEach((l,j)=>{n[j]+=l.g.instanceCount});return n});
const pick=v=>E(v=>{const s=document.querySelector('#far');s.value=v;s.dispatchEvent(new Event('change'));return[G.view.far,s.value]},v);const opts=await E(()=>[...document.querySelectorAll('#far option')].map(o=>o.value));ok('五档 '+opts,opts.length===5);
let last=-1;for(const v of opts.slice(1)){const r=await pick(v),n=await near(),a=n[0]+n[1]+n[2];ok(`档 ${v}：画面里 ${n}`,r[0]===+v&&r[1]===v&&a>=last,JSON.stringify([r,a,last]));last=a}
await pick('1.6');await E(()=>G.quality('mid'));ok('换画质后还是 1.6',await E(()=>G.view.far===1.6));await go('');ok('刷新后还在',await E(()=>G.view.far===1.6&&document.querySelector('#far').value==='1.6'),await E(()=>[G.view.far,document.querySelector('#far').value,JSON.stringify(G.cfg)].join()));
await pick('.6');await go('');ok('「近」也记得住',await E(()=>G.view.far===.6&&document.querySelector('#far').value==='.6'));await pick('0');await go('');ok('回到自动',await E(()=>!G.farM&&document.querySelector('#far').value==='0'));
const L=[...new Set(o.log)].filter(l=>!/GPU stall|ERR_FAILED/.test(l));ok('没有报错',!L.length,L.join('\n').slice(0,600));console.log(bad?`有 ${bad} 项失败`:'全部通过');await o.done();process.exit()
