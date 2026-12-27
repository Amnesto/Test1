// 指挥反馈与新手引导：真实鼠标键盘
import {open} from './shot.mjs';const o=await open({w:1280,h:720});const p=o.p;await p.goto(`http://localhost:${o.port}/index.html?q=low`);await p.waitForFunction('window.G&&G.state==="menu"',null,{timeout:40000});
await p.evaluate(()=>{window.f1=G.frame.bind(G);G.loop=()=>{};window.fr=(n=1,d=.05)=>{const g=G.view.draw;for(let i=0;i<n;i++){G.view.draw=(dt)=>{G.view.camera(dt);window.dn_=G.view.dn;G.view.dn=0};f1(d,0)}G.view.draw=g}});
const ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x),E=f=>p.evaluate(f),T=s=>p.textContent(s),pt=i=>E(`(()=>{const u=G.sim.units[${i}],v=G.view;return v.proj(u.x,v.W.y(u.x,u.z)+.5,u.z)})()`);
await E(()=>{G.seed=1});await p.click('#ghist');await p.click('[data-go="0"]');await p.waitForFunction('G.state!=="menu"&&document.querySelector("#load").hidden',null,{timeout:40000});await E(()=>fr(60));ok('首次开局有引导',await p.isVisible('#coach')&&(await T('#con')).startsWith('1'));
let a=await pt(5);await p.mouse.click(a[0],a[1]);await E(()=>fr(6));ok('选中后进第 2 步',(await T('#con')).startsWith('2'),await T('#cot'));
await E(()=>fr(1));ok('选中有射程弧',await E(()=>dn_)>30,await E(()=>dn_));
await p.mouse.click(700,330,{button:'right'});await E(()=>fr(6));ok('下令后进第 3 步',(await T('#con')).startsWith('3'),await T('#cot'));
await p.keyboard.press('Space');await E(()=>fr(6));ok('开战后进第 4 步',(await T('#con')).startsWith('4'),await T('#cot'));await p.keyboard.press('1');await E(()=>fr(6));ok('变队后进第 5 步',(await T('#con')).startsWith('5'));
await E(()=>fr(330));ok('第 6 步',(await T('#con')).startsWith('6'),await T('#cot'));await E(()=>fr(330));ok('引导走完自动收起',!(await p.isVisible('#coach')));ok('记住已看过',await E(()=>JSON.parse(localStorage.getItem('qnzz')).tut===1));
await p.click('#bhelp');await p.click('#btut');await E(()=>fr(2));ok('可以重看引导',await p.isVisible('#coach'));await p.click('#cox');ok('可以跳过',!(await p.isVisible('#coach')));
// 悬停敌军
await E(()=>{G.setAuto(true);for(let i=0;i<4000&&!(G.sim.t>120&&G.sim.units.some(a=>a.side===0&&a.cls==='inf'&&a.canFire&&a.tgt.form!=='garrison'&&a.n>40));i++)G.step();const a=G.sim.units.find(a=>a.side===0&&a.cls==='inf'&&a.canFire&&a.tgt.form!=='garrison');window.a=a;G.setAuto(false);G.input.sel.clear();G.input.sel.add(a.id);const x=(a.x+a.tgt.x)/2,z=(a.z+a.tgt.z)/2;Object.assign(G.view.c,{x,z,d:120,yaw:a.dir+.4,pitch:.5,tx:x,tz:z,td:120,tyaw:a.dir+.4,tp:.5});G.ui.sync();fr(6)});
await p.keyboard.press('Space');await E(()=>fr(3));ok('战斗中暂停牌缩小',await E(()=>document.querySelector('#pau').getBoundingClientRect().height)<50);
const q=await pt(await E(()=>a.tgt.id));await p.mouse.move(q[0],q[1]);await E(()=>fr(3));const tip=await p.isVisible('#tip')?await p.innerText('#tip'):'';ok('暂停时悬停敌军有提示',/打得着/.test(tip),tip.replace(/\n+/g,' | '));
ok('提示与开火规则一致',await E(()=>{let bad=0,n=0;const s=G.sim;for(const u of s.units){if(!u.k.range||u.n<1||u.state!=='ok')continue;if(u.tgt&&u.canFire){n++;const r=s.reach(u,u.tgt);if(!(r.gap<=.5&&r.los&&r.arc&&!r.block))bad++}}return n>0&&bad===0}));
ok('信息栏写明射击状态',/正在射击|整队/.test(await T('#iw')),await T('#iw'));
const b=await E(()=>{const e=G.ui.bn[a.tgt.id].e.getBoundingClientRect();return[e.x+e.width/2,e.y+e.height/2]});await p.mouse.move(b[0],b[1]);await E(()=>fr(2));ok('悬停旗标也有提示',await p.isVisible('#tip'));await p.mouse.move(640,640);await E(()=>fr(2));
await p.keyboard.press('Space');const w=await E(()=>{let n=0;const c=G.ui.chip.bind(G.ui),S={};G.ui.chip=(u,k)=>{S[k]=(S[k]||0)+1;c(u,k)};G.setAuto(true);for(let i=0;i<6000&&!G.sim.over;i++)G.step();return S});ok('士气原因会冒出来',Object.keys(w).length>=3,JSON.stringify(w));
console.log([...new Set(o.log)].filter(l=>!/GPU stall|ERR_FAILED/.test(l)).join('\n').slice(0,2000));await o.done();
