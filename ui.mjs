// 配兵界面截图：node ui.mjs 输出 宽 高 "年代|js;年代|js"
import {open} from './shot.mjs';const [,,out,w,h,L]=process.argv;const o=await open({w:+w,h:+h,touch:+w<700});await o.p.goto(`http://localhost:${o.port}/index.html?q=low`);await o.p.waitForFunction('window.G&&G.state==="menu"',null,{timeout:50000});await o.p.evaluate(()=>document.querySelector('#gosk').click());let i=0;
for(const s of L.split(';')){const[e,js='']=s.split('|');await o.p.evaluate(e=>document.querySelector(`#ske [data-e=${e}]`).click(),e);if(js)await o.p.evaluate(js);await o.p.waitForTimeout(+(process.env.MS||6000));await o.p.screenshot({path:`/tmp/r/${out}_${i++}.png`})}
console.log([...new Set(o.log)].filter(l=>!/GPU stall|ERR_FAILED/.test(l)).join('\n').slice(0,900));await o.done();process.exit()
