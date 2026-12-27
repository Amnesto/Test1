// 打开线上的 GitHub Pages 版，选一张地图实打一段：ERA=dis MAP=关原 node t_live.mjs [网址] [截图]
import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const [,,U='https://amnesto.github.io/Test1/',out='/tmp/r/live.png']=process.argv,px=process.env.HTTPS_PROXY;
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],...(px?{proxy:{server:px}}:{})}),p=await(await b.newContext({viewport:{width:1100,height:620}})).newPage(),log=[];
p.on('pageerror',e=>log.push('ERR '+e.message));p.on('requestfailed',r=>log.push('失败 '+r.url().slice(0,110)+' '+r.failure()?.errorText));p.on('response',r=>r.status()>=400&&log.push(r.status()+' '+r.url().slice(0,110)));
if(process.env.THREE)await p.route('https://cdn.jsdelivr.net/npm/three@0.182.0/build/*',r=>r.fulfill({path:process.env.THREE+'/'+r.request().url().split('/').pop(),contentType:'text/javascript'}));
const t0=Date.now(),T=()=>((Date.now()-t0)/1000).toFixed(0)+'s';await p.goto(U+'?q=low');await p.waitForFunction('window.G&&G.state==="menu"',null,{timeout:50000});console.log('进菜单',T());
await p.evaluate(()=>document.querySelector('#gosk').click());await p.waitForTimeout(200);await p.evaluate(e=>document.querySelector(`#ske [data-e=${e}]`).click(),process.env.ERA||'rr');await p.waitForTimeout(150);await p.evaluate(m=>[...document.querySelectorAll('#skw button')].find(b=>b.textContent.includes(m)).click(),process.env.MAP||'扎马');await p.waitForTimeout(150);await p.evaluate(()=>document.querySelector('#skgo').click());
await p.waitForFunction('G.state==="play"&&G.deploy',null,{timeout:45000});console.log('进部署',T());
console.log(await p.evaluate(async()=>{G.loop=()=>{};G.fight();const{commander}=await import(new URL('js/ai2.js',location.href).href);G.ai[G.side]=commander(G.sim,G.side,'std',1);const s=G.sim;let n=0;while(s.t<130&&!s.over&&n++<2000)G.step();return `打到 ${s.t|0} 秒，战果 ${s.kills}，战象 ${s.units.filter(u=>u.big==='ele').map(u=>u.n+'/'+u.n0)}`}));
console.log(log.length?log.slice(0,8).join('\n'):'没有报错');await b.close();process.exit()
