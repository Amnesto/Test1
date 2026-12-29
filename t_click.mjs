// 配兵页：用鼠标把每个年代点一遍（宽屏和窄屏都要点得到），每个年代里再把国家、编成、地图逐个点一遍。
// node t_click.mjs [宽] [高] [l|s]
import {open} from './shot.mjs';
const W=+process.argv[2]||1366,H=+process.argv[3]||650,Z=process.argv[4]||'l';
const o=await open({w:W,h:H}),p=o.p,err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto(`http://localhost:${o.port}/index.html?q=low`);
await p.waitForFunction('window.G&&G.state==="menu"',null,{timeout:50000});
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'PASS':'FAIL',n,c?'':x)},E=(f,a)=>p.evaluate(f,a);
// 只测界面：不画、不装地图
await E(()=>{G.loop=()=>{};G.view.draw=()=>{};document.querySelector('#gosk').click()});
await p.waitForFunction('G.state==="setup"',null,{timeout:30000});
if(Z==='s'){await E(()=>document.querySelector('#skz [data-z=s]').click());await p.waitForFunction('G.state==="nsetup"',null,{timeout:40000})}
else await E(()=>{for(const k of ['show','look','peek','maps'])if(G.setup[k])G.setup[k]=()=>{}});
const S=Z==='s'?'sea':'setup',ids=await E(()=>[...document.querySelectorAll('#ske button')].map(b=>b.dataset.e));
console.log(ids.length,'个年代');
// 年代条上那个按钮在哪儿，鼠标点不点得到
const where=k=>E(k=>{const S=document.querySelector('#ske'),b=S.querySelector(`[data-e=${k}]`),R=b.getBoundingClientRect(),T=S.getBoundingClientRect();
  const x=R.x+R.width/2,y=R.y+R.height/2,e=document.elementFromPoint(x,y);
  return{x,y,on:!!e&&b.contains(e)&&x>T.x+10&&x<T.right-10,d:x-(T.x+T.width/2),cx:T.x+T.width/2}},k);
const walk=([k,S])=>{const s=G[S],c=s.c,all=q=>[...document.querySelectorAll(q)],out=[];
  const chk=t=>{for(const i of[0,1]){const A=(c.army||c.fleet||[])[i];if(A&&!Object.keys(A).length)out.push(t+(i?' 敌':' 我')+'空')}
    const t0=document.querySelector('#sk').textContent,m=t0.match(/.{0,12}(NaN|undefined|\[object).{0,8}/);if(m)out.push(t+' 坏字 '+m[0])};
  if(c.era!==k||document.querySelector('#ske [aria-pressed=true]')?.dataset.e!==k)out.push('年代没换过来');
  chk('换年代');const M=all('#skw [data-w]').length,N=all('#nat0 button').length;
  for(let i=0;i<M;i++){all('#skw [data-w]')[i].click();chk('图'+i)}
  for(const j of[0,1])for(let i=0;i<N;i++){all(`#nat${j} button`)[i].click();chk('国'+j+i)}
  for(const j of[0,1]){const L=all(`#pre${j} button`).filter(b=>b.dataset.p!=='clr');for(const b of L){b.click();chk('编成 '+b.textContent)}L[0]?.click()}
  const h=document.querySelector('#skh2');if(h&&!h.hidden)h.click();chk('换成当年的双方');
  return{M,N,out:[...new Set(out)].slice(0,5)}};
for(const k of [...ids.slice(1),ids[0]]){
  // 像人一样：看不见就在年代条上滚滚轮，再点
  let r=await where(k);
  for(let q=0;q<40&&!r.on;q++){await p.mouse.move(r.cx,r.y);await p.mouse.wheel(0,Math.max(-300,Math.min(300,r.d)));await p.waitForTimeout(40);r=await where(k)}
  if(!r.on){ok('点得到 '+k,0);continue}
  await p.mouse.click(r.x,r.y);const v=await E(walk,[k,S]);
  ok(`${k} ${v.M} 张图 ${v.N} 国`,!v.out.length&&v.M>0&&v.N>1&&!err.length,JSON.stringify([v.out,err.slice(0,2)]));err.length=0}
console.log(bad?`有 ${bad} 处不对`:'全部通过');await o.b.close();process.exit(bad?1:0);
