// 每国船员表里的模型文件都在不在（只查文件，几秒钟）：node t_crew.mjs
import fs from 'fs';const G=new URL('./game/',import.meta.url).pathname,s=fs.readFileSync(G+'js/nv_crew.js','utf8');const a=s.indexOf('NK={');let i=a+3,d=0;for(;;i++){if(s[i]==='{')d++;if(s[i]==='}'&&--d===0)break}const NK=eval('('+s.slice(a+3,i+1)+')');const {KIND}=await import(G+'js/data.js');const N=new Set(['sm_tar','sm_jack','sm_off','sm_mar','sm_fus','sm_sp']);for(const k in NK){const q=NK[k];N.add(q[0]);q[1].forEach(x=>N.add(x));if(q[2])N.add(q[2])}
const miss=[...N].filter(k=>!fs.existsSync(G+'units/'+(KIND[k]?.model||k)+'.json'));console.log(miss.length?'缺文件':'全过'),console.log('国家',Object.keys(NK).length,'船员模型',N.size,'缺',miss)
process.exit(miss.length?1:0)
