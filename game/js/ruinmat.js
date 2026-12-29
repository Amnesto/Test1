import {cored} from './core.js';
// 建筑材料表。a 强度（帕） b 随速度增大的系数（s²/m²） t 墙厚 米 bl 爆炸破坏半径系数（米/kg^⅓） sp 破口往外崩开多少 cr 震裂的倍数
// fi 着火的机会 bs 每秒烧掉几成 wd 木结构，烧完就塌 solid 厚重的实心墙体，只会啃掉一层
export const WMAT={
 brick:{k:'brick',a:3.1e7,b:1.5e-5,t:.36,bl:1.45,sp:.62,cr:1,fi:.07,bs:.006},
 stone:{k:'stone',a:4.4e7,b:1.5e-5,t:.55,bl:1.15,sp:.52,cr:.85,fi:.06,bs:.006},
 ashlar:{k:'stone',a:5.4e7,b:1.5e-5,t:.95,bl:.95,sp:.42,cr:.7,fi:.03,bs:.005},
 frame:{k:'frame',a:2.0e7,b:1.5e-5,t:.20,bl:1.75,sp:.95,cr:1.05,fi:.14,bs:.010,wd:1},
 clay:{k:'clay',a:1.05e7,b:3.5e-5,t:.42,bl:1.6,sp:.62,cr:1.05,fi:.08,bs:.007},
 wood:{k:'wood',a:1.15e7,b:2e-5,t:.06,bl:2.1,sp:3.6,cr:1.1,fi:.20,bs:.013,wd:1},
 log:{k:'wood',a:1.15e7,b:2e-5,t:.26,bl:1.6,sp:.85,cr:.8,fi:.16,bs:.009,wd:1},
 reed:{k:'wood',a:1e6,b:2e-5,t:.12,bl:2.4,sp:2.2,cr:1.2,fi:.34,bs:.020,wd:1},
 cloth:{k:'cloth',a:3e5,b:2e-5,t:.02,bl:3.2,sp:12,cr:1.6,fi:.22,bs:.030,wd:1},
 earth:{k:'earth',a:5e6,b:1e-4,t:1.2,bl:1.1,sp:.35,cr:.6,fi:0,bs:0,solid:1}};
export const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const M=(k,o)=>({...WMAT[k],...o});
// 屋顶的草容易着；这几样的抽签顺序和 house.js 里搭房子的一致，规则和画面认的是同一种墙
const LMM={church:['ashlar',{t:.85}],chapel:['stone',{t:.6}],windmill:['wood',{t:.12}],barn:['wood',{t:.10,fi:.26}],tower:['ashlar',{t:1.3,cr:.55}],castle:['ashlar',{t:1.8,cr:.4}],manor:['brick',{t:.45}],granary:['brick',{t:.5}],temple:['ashlar',{t:.9}],shrine:['frame'],cntemple:['brick',{t:.45,fi:.14}],pagoda:['frame',{t:.3}],gate:['frame',{t:.3,fi:.12}],station:['brick'],palace:['frame',{t:.35}],wagon:['wood',{t:.04,cr:2.2}],storehouse:['brick',{t:.4}],hall:['clay',{fi:.24,wd:1}],ship:['wood',{t:.05}],tentb:['cloth'],flat:['brick',{t:.5}],shell:['brick',{t:.5,fi:0}],plant:['brick',{t:.4}],frame:['brick',{t:.35,fi:0}],depot:['ashlar',{t:.45,cr:.5,fi:.02}],reich:['ashlar',{t:1.2,cr:.45,fi:0}],abbey:['ashlar',{t:1,cr:.6,fi:0}],silo:['ashlar',{t:.5,cr:.45,fi:0}],pile:['stone',{t:2,fi:0}],slab:['ashlar',{t:.22,cr:1.1,fi:.05}],chkp:['wood'],tower8:['ashlar',{t:.2,cr:.9,fi:0}],tower6:['wood',{t:.2}],hut6:['wood',{t:.3,fi:.12}],termite:['earth',{t:1.6,a:2.4e7,solid:1}],hog:['stone',{t:2,fi:0,solid:1}],h1:['brick',{t:.28,fi:.08}],h2:['brick',{t:.3,fi:.08}]};
export function wallOf(W,h){if(h.mt_)return h.mt_;const R=rnd((h.x*131+h.z*977|0)+W.sd),s=h.st;let m;
 if(h.k==='cwall'||h.k==='gate'&&cored(h)){const t=h.d||4,w=h.wk,solid=cored(h)?1:0;m=/^(rammed|earth|mud)$/.test(w)&&h.k==='cwall'?M('earth',{t,solid}):w==='wood'?M('log'):w==='brick'||h.k==='gate'&&w!=='stone'?M('brick',{t,solid,cr:.5,fi:0,bl:1.05}):M('ashlar',{t,solid,cr:.5,fi:0})}
 else if(h.k){const q=LMM[h.k]||['brick'];m=M(...q);if(h.k==='windmill'&&/med|gre|mx/.test(s))m=M('stone',{t:.7});if(h.k==='barn'&&(s==='ger'||s==='eur'))m=M('brick',{fi:.18});else if(h.k==='barn'&&!/usa|slav/.test(s))m=M('stone',{fi:.16});if(h.k==='storehouse'&&s==='inca')m=M('stone',{fi:.2})}
 else if(h.ru)m=M('stone',{fi:0,cr:1.2});
 else if(s==='eur'){const a=R()<.55?(R(),'brick'):R()<.5?'brick':(R(),'stone'),r=R()<.6?(R(),0):R()<.5?0:1;m=M(a,r?{fi:.22}:0)}
 else if(s==='eng'){const a=R()<.4?'frame':'stone';m=M(a,R()<.5?{fi:.24}:0)}
 else if(s==='ger')m=M('frame',{fi:.09});
 else if(s==='slav'){if(R()<.5){R();m=M('log',R()<.65?{fi:.28}:0)}else m=M('clay',{fi:.26,bs:.012,wd:1})}
 else if(s==='med')m=M('stone',{t:.5,fi:.05});else if(s==='gre')m=M('clay',{fi:.05});
 else if(s==='viet')m=M('reed',{fi:.38});else if(s==='falk')m=M('wood',{t:.08});else if(s==='usa'){m=R()<.68?M('wood'):M('brick')}
 else if(s==='jp'||s==='machi')m=M('wood',{t:.12,cr:.95,fi:s==='jp'?.28:.18});
 else if(s==='cn')m=M('brick',{fi:.06});else if(s==='cnt')m=M('clay',{fi:.2});
 else if(s==='mud'||s==='mx')m=M('clay',{t:.5,fi:.04});else if(s==='inca')m=M('stone',{t:.7,fi:.2});
 else if(s==='germ'||s==='celt')m=M('clay',{t:.25,fi:.3,bs:.016,wd:1});else if(s==='zulu')m=M('reed');else if(s==='yurt'||s==='tent')m=M('cloth');else m=M('brick');
 return h.mt_=m}
