// 后台线程：生成地形，画出俯视图
import {Land} from './land.js';import {desc} from './maps1.js';import {plan} from './plan.js';
self.onmessage=e=>{const{id,S}=e.data;let px=null;try{px=plan(new Land(desc(id)),S)}catch(x){console.error(x)}self.postMessage({id,S,px},px?[px.buffer]:[])};
