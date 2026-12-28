// 炮击模式下鼠标旁边的提示：指着什么、什么墙、打坏了几成、哪些炮够得着
import {wallOf} from './ruinmat.js';import {FT,HARD} from './ruin.js';
const {hypot,round,max,min}=Math;
const NM={brick:'砖墙',stone:'石墙',frame:'木骨架房',clay:'土坯墙',wood:'木板房',cloth:'帐篷',earth:'夯土墙'},KN={church:'教堂',chapel:'小教堂',windmill:'风车',barn:'谷仓',tower:'塔楼',castle:'城堡',cwall:'城墙',gate:'城门',temple:'神庙',cntemple:'庙宇',pagoda:'塔',palace:'宫殿',hall:'大厅',station:'车站',storehouse:'仓库',granary:'粮仓',manor:'庄园',shrine:'神社',wagon:'大车',tentb:'帐篷',ship:'船',yurt:'毡帐',flat:'公寓楼',shell:'烧空的楼',plant:'厂房',frame:'炸烂的厂房',depot:'仓库大楼',reich:'国会大厦',abbey:'修道院废墟',silo:'大谷仓',pile:'瓦砾堆'};
const lost=h=>{if(h.gone)return 1;const D=h.dm;if(!D)return 0;if(D.K)return 1-D.K.reduce((s,v)=>s+v,0)/D.K.length;const n=D.P.length;return min(1,D.P.reduce((s,p)=>s+1-max(0,p.k),0)/n*.8+(1-max(0,D.roof))*.2)};
export const aim={name:(W,h)=>KN[h.k]||(h.ru?'残墙':'那座房子'),hurt:h=>{const l=lost(h);return l>.02?`，已打坏 ${round(l*100)}%`:''},
 tip(g){const I=g.input,s=g.sim,W=s.w,U=I.guns();if(!U.length)return null;const q=I.bz?.r?null:I.bh,p=I.bz||g.view.pick(I.mx,I.my);if(!q&&!p)return null;let h='',x,z,ay=1.6;
  if(q?.h){const o=q.h,M=wallOf(W,o),hard=HARD[o.k];x=o.x;z=o.z;ay=3;h=`<b>${KN[o.k]||(o.ru?'残墙':'房子')}</b><small>${hard?'又厚又实，炮弹只能啃掉表面':(NM[M.k]||'')+(M.t>=.1?`，厚 ${M.t<1?round(M.t*100)+' 厘米':M.t.toFixed(1)+' 米'}`:'')+(M.solid?'。得盯着一处轰很久才打得开缺口':'')}${aim.hurt(o)}${o.fire?' · 着火':''}</small>`}
  else if(q?.F){const F=q.F,[k]=FT[F.k]||['brick'];x=(F.x0+F.x1)/2;z=(F.z0+F.z1)/2;ay=3;h=`<b>${F.name}</b><small>${k==='earth'?'土垒':k==='cloth'?'帷幕':k==='wood'?'木栅':NM[k]}${F.ruin>.02?`，已打坏 ${round(F.ruin*100)}%`:''}</small>${F.unit?.n>0&&!g.view.hide(F.unit)?`<p class="n">里面有 ${F.unit.n} 人据守，墙打烂了就挡不住枪弹</p>`:''}`}
  else{x=p.x;z=p.z;h=`<b>炮击这一片</b><small>半径 ${round(I.bz?.r||9)} 米${I.bz?'':' · 按住拖动改大小'}</small>`}
  let far=0,near=0,hill=0,ok=0,d0=1e9;for(const u of U){const d=hypot(x-u.x,z-u.z);d0=min(d0,d);if(d>u.k.range*.96+15)far++;else if(d<(u.k.near||0))near++;else if(!u.k.lob&&!W.los(u.x,u.z,1.7,x,z,ay))hill++;else ok++}
  const L=(t,k)=>h+=`<p class="${k}">${t}</p>`,n=U.length;L(`距离 ${round(d0)} 米`+(ok===n?'，打得着':n>1&&ok?`，${n} 支炮队里 ${ok} 支打得着`:''),ok?'g':'n');if(far)L(far===n?'超出射程，下令后会往前拉炮':'远的那支会往前拉','n');if(near)L('太近，曲射炮打不了','b');if(hill)L('中间有山坡或房子挡着，平射炮多半打不到','b');return h}};
