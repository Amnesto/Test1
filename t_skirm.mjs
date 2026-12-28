// 遭遇战：配兵、部署、开战、结束。node t_skirm.mjs [desk|phone|mid]
import {open} from './shot.mjs';const mode=process.argv[2]||'desk',SZ={desk:[1280,720],phone:[400,800],mid:[700,820]}[mode],touch=mode==='phone';const o=await open({w:SZ[0],h:SZ[1],touch});const p=o.p;await p.goto(`http://localhost:${o.port}/index.html?q=low`);await p.waitForFunction('window.G&&G.state==="menu"',null,{timeout:40000});
await p.evaluate(()=>{window.f1=G.frame.bind(G);G.loop=()=>{};window.fr=(n=1,d=.05)=>{const g=G.view.draw;for(let i=0;i<n;i++){G.view.draw=(dt)=>{G.view.camera(dt);G.view.dn=0};f1(d,0)}G.view.draw=g};window.$q=s=>document.querySelector(s);window.vis=s=>{const e=$q(s);return!!e&&e.getClientRects().length>0};window.wait=t=>new Promise(r=>setTimeout(r,t))});
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'PASS':'FAIL',n,c?'':x)};const E=(f,a)=>p.evaluate(f,a),tap=s=>touch?p.tap(s):p.click(s);
const noX=async n=>ok('不横向溢出 '+n,await E(()=>document.documentElement.scrollWidth<=innerWidth),await E(()=>document.documentElement.scrollWidth));
await noX('菜单');await tap('#gosk');ok('进入配兵',await E(()=>G.state==='setup'&&vis('#sk')&&!vis('#menu')));await noX('配兵');
const C=()=>E(()=>JSON.parse(JSON.stringify(G.setup.c)));let c=await C();ok('默认两边都有兵',Object.keys(c.army[0]).length>2&&Object.keys(c.army[1]).length>2);
const ready=()=>p.waitForFunction('G.sim.sc.field&&!G.setup.ld&&G.setup.fo!=null',null,{timeout:20000});await ready();
// 点得到：44px
ok('加减键够大',await E(()=>[...document.querySelectorAll('#sk0 .st button')].every(b=>b.offsetHeight>=44&&b.offsetWidth>=36)));
const n0=c.army[0].fr_line;await tap('#u0-fr_line [data-d="-"]');c=await C();ok('减一营',c.army[0].fr_line===n0-1);await tap('#u0-fr_line [data-d="+"]');c=await C();ok('加一营',c.army[0].fr_line===n0);
for(let i=0;i<3;i++)await tap('#u0-fr_guard [data-d="+"]');c=await C();const over=await E(()=>$q('#skm').textContent);ok('钱不够加不上',/资金不够/.test(over),over);
await tap('#sk0 [data-p=clr]');ok('清空后不能开战',await E(()=>$q('#skgo').disabled&&/没有部队/.test($q('#skm').textContent)));
for(const k of['inf','cav','gun','rnd','bal']){await tap(`#sk0 [data-p=${k}]`);ok('预设 '+k,await E(()=>{const A=G.setup.c.army[0],L=G.setup;return Object.values(A).reduce((a,b)=>a+b,0)>=8&&!L.why()}))}
await tap('#nat0 [data-v=pr]');ok('换成普军',await E(()=>G.setup.c.nat[0]==='pr'&&Object.keys(G.setup.c.army[0]).every(k=>k[0]==='p')&&vis('#u0-pr_line')));await tap('#u0-pr_line [data-d=i]');ok('展开数值',await E(()=>vis('#u0-pr_line .ba')));
await tap('#nat0 [data-v=fr]');if(mode!=='desk')await tap('#skh [data-t="1"]');ok('敌军栏可见',await E(()=>vis('#nat1')));await noX('敌军');await tap('#nat1 [data-v=pr]');if(mode!=='desk')await tap('#skh [data-t=f]');ok('战场栏可见',await E(()=>vis('#rul')));await noX('战场');
await tap('#skw [data-w="3"]');const mapN=await E(()=>G.setup.c.map);ok('每张地图一张卡片',await E(()=>document.querySelectorAll('#skw canvas').length>=5&&!document.querySelector('#sko [data-f]')));await tap('#rul [data-v=me]');ok('攻守双方资金相同',await E(()=>G.setup.budget(0)===G.setup.budget(1)));await tap('#pos [data-v="1"]');await p.selectOption('#sk-wx','mist');await p.selectOption('#sk-funds','8000');
ok('降资金后提示超支',await E(()=>$q('#skgo').disabled&&/超支/.test($q('#skm').textContent)));if(mode!=='desk')await tap('#skh [data-t="0"]');await tap('#sk0 [data-p=bal]');if(mode!=='desk')await tap('#skh [data-t="1"]');await tap('#sk1 [data-p=bal]');
ok('存下了设置',await E(()=>{const s=JSON.parse(localStorage.getItem('qnzz')).sk;return s.map===G.setup.c.map&&!s.field&&s.me===1&&s.wx==='mist'&&s.nat[1]==='pr'}));
await E(()=>wait(400));await ready();await tap('#skgo');await p.waitForFunction('G.state==="play"',null,{timeout:30000});await E(()=>fr(90));
ok('进入部署',await E(()=>G.deploy&&G.paused&&G.side===1&&$q('#clk').textContent==='部署'&&vis('#bdep')&&!vis('#bauto')));await noX('部署');
ok('薄雾',await E(()=>G.view.wx==='mist'&&G.sim.sc.sight===290));
const zone=()=>E(()=>{const z=G.sim.sc.zones[1];return G.sim.units.filter(u=>u.side===1&&!(u.x>=z.x0-3&&u.x<=z.x1+3&&u.z>=z.z0-3&&u.z<=z.z1+3)).map(u=>u.name)});ok('我军都在框里',!(await zone()).length,(await zone()).join());
ok('看不见远处的敌军',await E(()=>G.sim.units.filter(u=>u.side===0&&u.seen<8).length<4));
ok('侧别与名字',await E(()=>$q('#nf').textContent==='普军'&&$q('#nb').textContent==='法军'&&/夺下/.test($q('#goal').textContent)),await E(()=>$q('#nf').textContent+$q('#nb').textContent+$q('#goal').textContent));
// 选一个营，放到框里
const id=await E(()=>G.sim.units.find(u=>u.side===1&&u.cls==='inf').id);await E(i=>{G.input.sel=new Set([i]);G.ui.sync()},id);
const to=async btn=>{const s=await E(()=>{const z=G.sim.sc.zones[1],v=G.view;let b=null,bs=-1;for(let i=1;i<14;i++)for(let k=1;k<6;k++){const x=z.x0+(z.x1-z.x0)*i/14,y=z.z0+(z.z1-z.z0)*k/6,q=v.proj(x,v.W.y(x,y),y);if(!q||q[0]<30||q[0]>innerWidth-30||document.elementFromPoint(q[0],q[1])?.id!=='cv')continue;const d=Math.min(...G.sim.units.map(u=>{const w=v.proj(u.x,v.W.y(u.x,u.z)+8,u.z);return Math.min(Math.hypot(u.x-x,u.z-y),w?Math.hypot(w[0]-q[0],w[1]-q[1]):99)}),x-z.x0,z.x1-x,(y-z.z0)*2,(z.z1-y)*2);if(d>bs){bs=d;b=[q[0],q[1],x,y]}}return b});if(btn)await p.mouse.click(s[0],s[1],{button:'right'});else await p.touchscreen.tap(s[0],s[1]);return s};
if(mode!=='mid'){const s=await to(!touch);const u=await E(i=>{const u=G.sim.units[i];return[u.x,u.z,u.order.t,G.deploy]},id);ok('点哪放哪',Math.hypot(u[0]-s[2],u[1]-s[3])<14&&u[2]==='hold'&&u[3],JSON.stringify([u,s]))}
await E(i=>{const u=G.sim.units[i];G.input.lay([{u,x:9999,z:9999,dir:0}])},id);ok('出框贴边',!(await zone()).length,(await zone()).join());ok('兵也跟着到位',await E(i=>{const u=G.sim.units[i],s=G.sim;for(let k=u.o;k<u.o+u.n0;k++)if(Math.hypot(s.x[k]-u.x,s.z[k]-u.z)>70)return false;return true},id));
for(const[b,f]of[['line','line'],['square','square'],['column','column']]){await E(o=>G.order(o),b);ok('部署时变 '+f,await E(([i,f])=>G.sim.units[i].form===f&&G.sim.units[i].order.t==='hold',[id,f]))}
ok('敌人不能提前打',await E(()=>{const e=G.sim.units.find(u=>u.side===0);G.input.attack(e.id);return[...G.input.sel].every(i=>G.sim.units[i].order.t==='hold')}));
await tap('#bdep');ok('恢复布阵',await E(i=>{const u=G.sim.units[i],h=G.home0[i];return Math.hypot(u.x-h[0],u.z-h[1])<8&&u.form===h[3]},id));
const t0=await E(()=>G.sim.t);if(mode==='desk')await p.keyboard.press('Space');else await tap('#pau');ok('开战',await E(()=>!G.deploy&&!G.paused&&!!G.ai[0]&&!G.ai[1]));await E(()=>fr(260,.1));const st=await E(()=>[G.sim.t,$q('#clk').textContent,$q('#tms').textContent]);ok('时间在走',st[0]>8&&/^19:|^20:/.test(st[1]),JSON.stringify(st));await noX('战斗');
ok('下行军令正常',await E(i=>{G.input.sel=new Set([i]);const u=G.sim.units[i];G.input.place([{u,x:u.x+20,z:u.z+40,dir:u.dir}]);return u.order.t==='move'},id));
ok('电脑在动',await E(()=>G.sim.units.some(u=>u.side===0)));
await E(()=>{G.sim.over={win:2,why:'测试平局'};G.sim.ev.push({k:'over',win:2,why:'测试平局'});fr(80,.1)});await p.waitForFunction('vis("#res")',null,{timeout:15000}).catch(()=>{});ok('平局画面',await E(()=>vis('#res')&&$q('#rt').textContent==='平局'&&/损失价值/.test($q('#res').textContent)&&/普军/.test($q('#res').textContent)),await E(()=>$q('#res').textContent.slice(0,200)));await noX('战报');
await tap('#again');ok('再战一次回到部署',await E(()=>G.state==='play'&&G.deploy&&!G.sim.over));
await E(()=>{G.pause();fr(3,.1);G.sim.over={win:1,why:'x'};G.sim.ev.push({k:'over',win:1,why:'x'});fr(80,.1)});await p.waitForFunction('vis("#res")',null,{timeout:15000}).catch(()=>{});await tap('#swap');ok('调整两军回到配兵',await E(()=>G.state==='setup'&&vis('#sk')&&G.sim.sc.map!=null));
await tap('#skx');ok('返回菜单',await E(()=>G.state==='menu'&&vis('#menu')&&!vis('#sk')));await tap('#ghist');await tap('[data-go="1"]');await o.p.waitForFunction('G.state==="play"&&document.querySelector("#load").hidden',null,{timeout:40000});await E(()=>fr(20));ok('滑铁卢照常',await E(()=>G.state==='play'&&!G.deploy&&!G.sim.sc.field&&G.view.wx==='clear'&&$q('#nf').textContent==='法军'&&!$q('#hud').style.getPropertyValue('--fr')&&vis('#pfarm')&&vis('#pcross')&&$q('#clk').textContent!=='部署'));
const L=[...new Set(o.log)].filter(l=>!/GPU stall|ERR_FAILED/.test(l));ok('控制台无错',!L.length,L.join('\n').slice(0,800));console.log(bad?'有 '+bad+' 项失败':'全部通过');await o.done();process.exit(bad?1:0);
