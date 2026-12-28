// 给无画面的对局工具挑一张那个年代的陆战地图：on(配置, 第几张) → 地形；配置里没写 map 就轮着来
import {FAME,NAT} from './game/js/data.js';import {Land} from './game/js/land.js';import {desc,lid} from './game/js/maps1.js';
const C={};
export const on=(c,i=0)=>{c.era??=[].concat(NAT[c.nat[0]].era)[0];const L=FAME[c.era],w=L.find(w=>w.n===c.map)||L[(i%L.length+L.length)%L.length],id=lid(w);c.map=w.n;return C[id]??=new Land(desc(id))};
