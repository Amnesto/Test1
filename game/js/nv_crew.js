// 甲板上的人：炮手、水手、陆战队员、军官。站位按船型算一次，跟着船走
import * as T from 'three';
import {Loader,Troops,U} from './gfx.js';
import {KIND} from './data.js';
const {sin,cos,min,max,abs,hypot,PI,atan2,sqrt,sign}=Math,V3=T.Vector3,cl=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI};
const KS=['sm_tar','sm_jack','sm_mar','sm_fus','sm_sp','sm_off'],CAP={sm_tar:900,sm_jack:620,sm_mar:420,sm_fus:420,sm_sp:320,sm_off:80};
const FAR={low:420,mid:820,high:1500,ultra:2400};
// 遭遇战里各国船上的人：[水手兼炮手, [士兵…], 军官]。没有专门水兵的年代，用陆战里同一国的炮手和火枪手
const NK={eg:['rw_egy',['eg_arc','eg_spr','eg_shd']],ht:['rw_med',['ht_arc','ht_spr']],my:['rw_med',['my_war','my_swd']],nv:['rw_med',['nv_arc','nv_spr']],el:['rw_lev',['el_arc','el_spr']],cu:['rw_chn',['cu_arc','cu_gdn','cu_jit']],
 gk:['rw_med',['gk_hop','gk_arc']],mk:['rw_med',['mk_hyp','gk_arc','mk_agr']],pe:['rw_med',['pe_arc','pe_imm']],qn:['rw_chn',['qn_xb','qn_ji']],ro:['rw_med',['ro_has','ro_pri','ro_vel','gk_arc']],ca:['rw_med',['ca_lib','ca_jav']],se:['rw_med',['se_arg','se_tho','se_arc']],ri:['rw_med',['ri_leg','ri_arc','ri_aux']],ga:['rw_nor',['ga_sw','ga_sp','ga_jav']],de:['rw_nor',['de_fra','de_jav']],ha:['rw_chn',['ha_xb','ha_dao','ha_ji']],
 mf:['rw_nor',['mf_spear','mf_bow']],um:['rw_lev',['um_sword','um_bow']],vk:['rw_nor',['vk_shield','vk_axe','vk_bow']],ag:['rw_nor',['ag_fyrd','ag_husc','ag_bow']],nm:['rw_nor',['nm_spear','nm_bow','nm_xbow']],tg:['rw_chn',['tg_tiao','tg_bow','tg_spear']],cr:['rw_nor',['cr_xbow','cr_spear']],ay:['rw_lev',['ay_bow','ay_spear']],mo:['rw_chn',['mo_xb','mo_inf']],sg:['rw_chn',['sg_xbow','sg_dao','sg_spear']],en:['rw_nor',['en_long','en_bill']],fq:['rw_nor',['fq_xbow','fq_maa']],ot:['rw_lev',['ot_jan','ot_azb']],mg:['rw_chn',['mg_bow','mg_dao','mg_gun']],
 es:['es_art',['es_arq','es_sword']],fv:['fv_art',['fv_arq','fv_halb']],az:['az_war',['az_bow','az_eag','az_jag']],pt:['pt_art',['pt_esp','pt_rod']],te:['te_art',['te_shot','te_bow','te_bill']],jn:['jn_noda',['jn_tepp','jn_yumi','jn_sam']],
 mi:['mi_art',['mi_shot','mi_teng','mi_spear']],ic:['ic_axe',['ic_sling','ic_bow','ic_mace']],
 sw:['sw_art',['sw_musk']],hr:['hr_art',['hr_musk']],sp:['sp_art',['sp_musk','sp_arq']],fb:['fb_art',['fb_musk']],ec:['ec_art',['ec_musk']],nd:['nd_art',['nd_musk']],
 px:['sm_jack',['px_line'],'sm_off'],au:['sm_jack',['au_line'],'sm_off'],fk:['sm_jack',['fk_line'],'sm_off'],ge:['sm_jack',['ge_line'],'sm_off'],
 pr:['sm_jack',['pr_line'],'sm_off'],gb:['sm_jack',['sm_mar'],'sm_off'],fr:['sm_jack',['sm_fus'],'sm_off'],
 ep:['sm_jack',['sm_sp'],'sm_off'],ao:['sm_jack',['ao_line'],'sm_off'],ru:['sm_jack',['ru_line'],'sm_off'],am:['sm_jack',['am_mar'],'sm_off'],
 us:['sm_jack',['us_inf'],'sm_off'],cs:['sm_jack',['cs_inf'],'sm_off'],pk:['sm_jack',['pk_line'],'sm_off'],fi:['sm_jack',['fi_line'],'sm_off'],ah:['sm_jack',['ah_line'],'sm_off'],bc:['sm_jack',['bc_line'],'sm_off'],rs:['sm_jack',['rs_line'],'sm_off'],qb:['qb_art',['qb_niao','qb_teng']],bk:['bk_art',['bk_tepp','bk_sam']],
 bx:['sm_jack',['bx_nav'],'sm_off'],bw:['sm_jack',['bx_nav'],'sm_off'],qg:['qg_art',['qg_mao']],jp:['sm_jack',['jp_inf'],'sm_off'],fz:['sm_jack',['fz_mar'],'sm_off'],gz:['sm_jack',['gz_sea'],'sm_off'],uz:['sm_jack',['uz_inf'],'sm_off'],/* 一战：深蓝水兵服、无檐帽；德俄奥帽后有飘带，法国有红绒球，美国戴白帽 */...Object.fromEntries(Object.entries({wb:'wb',wi:'wb',wd:'wd',wr:'wd',wa:'wd',wf:'wf',wu:'wu',/* 二战 */xb:'wb',xi:'wb',xd:'wd',xr:'wd',xf:'wf',xu:'xu',xj:'xj',xc:'xj'}).map(([k,q])=>[k,[q+'_tar',[q+'_tar'],'ww_noff']]))};
// 各人用自己兵器的那套动作；桨手和炮手用操炮那一套
const MAR=n=>n==='gb'||n==='ge'?'sm_mar':n==='fr'?'sm_fus':n==='ru'||n==='ao'?n+'_line':'sm_sp';// 老船型上的陆战队
const CRW=new Set(Object.values(NK).map(q=>q[0])),setOf=k=>CRW.has(k)?'inf':KIND[k]?.set||'inf';
// 手里打什么：gun 枪 arrow 弓 bolt 弩 jav 标枪，空的只会肉搏
export const pjOf=k=>{const q=KIND[k];return q?q.proj||(q.range&&!q.gun?'gun':null):'gun'};
export const shotsOf=n=>[...new Set((NK[n]?.[1]||[]).map(pjOf).filter(Boolean))];
// 没有炮手动作的兵种，用站姿代替
const FB={gidle:'idle',gwalk:'march',gaim:'ready'};
export const crewOf=sim=>{const o=new Set;for(const s of sim.ships){if(s.c.fam){const q=NK[s.nat];if(!q)continue;o.add(q[0]);for(const k of q[1])o.add(k);if(q[2])o.add(q[2])}else for(const k of['sm_tar','sm_jack','sm_off',MAR(s.nat)])o.add(k)}return[...o]};
export async function loadCrew(v,cb,sim){const all=v.a.crewAll??={},want=sim?crewOf(sim):KS,was=v.a.crew||{};v.a.crew=null;const L=new Loader(cb),r={};try{const ex=[...new Set(want.map(setOf))].filter(s=>s!=='inf'&&!v.a['as_'+s]).map(async s=>{const[a,b]=await Promise.all([L.json(`anim-${s}.json`),L.bin(`anim-${s}.bin`)]);v.a['as_'+s]=a;v.a['ab_'+s]=b});await Promise.all(want.map(async k=>{if(all[k]){r[k]=all[k];return}const u=await L.unit(KIND[k]?.model||k);/* 有的兵种借用别人的模型 */r[k]={meta:u.m,buf:u.b,c:u.c,n:u.n,set:setOf(k),cav:false,big:false,gun:false};all[k]=r[k]}));await Promise.all(ex);v.a.crew=r;/* 以前几仗的船员放掉：这回要的排到最后，上一批可能还画着也留下，其余从最久没用的删起，最多留二十四种 */for(const k of want)if(all[k]){const u=all[k];delete all[k];all[k]=u}const F=Object.keys(all).filter(k=>!r[k]&&!was[k]);for(let i=0,n=Object.keys(all).length-24;i<n&&i<F.length;i++){const u=all[F[i]];u.c?.dispose?.();u.n?.dispose?.();delete all[F[i]]}}catch(e){console.warn('船员没载入',e)}}
// 一种船型的站位：k 角色，(x,y,z) 船身坐标，a 朝向；炮手另记炮位，换舷时跟着走过去
function plan(G){const F=G.F,c=G.c,P=[];let sd=7;const R=()=>{sd=sd*16807%2147483647;return sd/2147483647};const dk=(x,s,q)=>{const w=F.at(s,q,1),hw=w[0]-.2;return w[1]+.10*(1-min(1,x*x/hw/hw))},put=(k,t,x,s,q,a,e={})=>{const w=F.at(s,q,1),X=cl(x,-w[0]+.55,w[0]-.55);P.push({k,t,x:X,y:dk(X,s,q),z:w[2],a,r:R(),lim:w[0],...e})};
 // 露天甲板上的炮：一组五人
 const D=c.d;for(const g of G.guns)if(g.row>=D&&g.side>0){const s=F.sAt(g.z,F.qQ),l=[[-.95,.80,PI*.0],[-.95,-.80,0],[-1.9,.62,0],[-1.75,-1.0,0],[-3.0,.12,0]];l.forEach(([u,v],j)=>{P.push({k:'gun',t:'sm_tar',j,g,u,v,r:R(),y:0,qp:F.qP,q:F.qQ,row:g.row,lim:g.x})});}
 const Q=F.qQ,sP=c.poop?F.sP:-.94;const whl=(F.sP*F.L2+1.7);{const s=F.sAt(whl,Q);put('helm','sm_jack',1.25,s,Q,0);put('helm','sm_jack',-1.25,s,Q,0);if(c.L>50)put('helm','sm_jack',1.35,s-.022,Q,0)}
 put('off','sm_off',1.6,sP*.72,Q,.3,{w:1});put('off','sm_off',-1.9,sP*.62,Q,-.5);if(c.d>1)put('off','sm_off',.8,.60,Q,.2);
 // 桅边和前甲板拉索的水手
 for(const[s,n]of[[-.44,5],[-.12,4],[.10,6],[.30,6],[.42,4],[.62,5],[.80,4]])for(let i=0;i<n;i++){const w=F.at(s,Q,1)[0],e=i&1?1:-1,open=s>F.sQ&&s<F.sF;const x=e*(open?w*(.72+.16*R()):w*(.25+.5*R()));put('hand','sm_jack',x,s+(R()-.5)*.05,Q,e*(R()*1.2+.3),{e})}
 // 陆战队员：沿舷墙一排，哪边有敌人站哪边
 const N=c.d>2?24:c.d>1?18:6;for(let i=0;i<N;i++){const t=i/N;if(c.poop&&t<.4)put('mar','mar',1,-.93+t/.4*.34,F.qP,PI/2,{rail:1,q_:F.qP});else{const s=c.poop?-.50+(t-.4)/.6*1.0:-.9+t*1.4;put('mar','mar',1,s,Q,PI/2,{rail:1,q_:Q})}}
 return P}
// 新船型：站位来自造船时留下的点，再加上露天炮位旁边的炮手
function plan2(G){const F=G.F,c=G.c,P=[];let sd=11;const R=()=>{sd=sd*16807%2147483647;return sd/2147483647};
 for(const o of G.spots||[]){if(o.ab){P.push({k:o.k,x:o.ab[0],y:o.ab[1],z:o.ab[2],a:o.a||0,r:R(),sg:o.sg,rw:o.rw,ab:1});continue}const q=o.q??c.fb,w=F.at(o.s,q,1);if(o.rail)P.push({k:'mar',rail:1,x:w[0]-.6,y:w[1],z:w[2],a:PI/2,q_:q,r:R()});else{const x=(o.x||0)*w[0];P.push({k:o.k,x:cl(x,-w[0]+.5,w[0]-.5),y:w[1]+.02,z:w[2],a:(x<0?-1:1)*(R()*1.2+.3),r:R()})}}
 for(const g of c.mg||[])if((g.t==='piv'||g.t==='shl')&&g.mu)g.mu.forEach(m=>{const cal=g.cal_||0,h=g.t==='piv'?1.15*max(.75,(G.cal?.[g.g]||170)/230):1.1;for(const[u,v]of g.t==='piv'?[[-.95,-.7],[.95,-.7],[-1.0,.9],[1.0,.9],[0,-2.4]]:[[-1.0,-.6],[1.0,-.9],[0,-2.1]])P.push({k:'mt',i:g.i,mx:m.x,mz:m.z,y:m.y-h,u,v,r:R()})});
 if(!P.some(p=>p.k==='off')&&c.L>24)P.push({k:'off',x:.8,y:F.at(-.5,c.fb,1)[1]+.02,z:F.at(-.5,c.fb,1)[2],a:0,r:R()});return P}
const PL=new Map;
// 瞄、放、装，一轮一轮来；弓六七秒一箭，弩和火枪照装填动作的长短，标枪投完要歇一歇
const shoot=(m,C,now)=>{const a=C.aim.T,b=C.fire.T,c=C.reload.T,cy=a+b+c+(m.pj==='jav'||m.pj==='stone'?m.pj==='jav'?3.6:1.4:m.pj==='arrow'?.9:.05);let e=(now+m.s*cy)%cy;if(e<a)return['aim',e/a];e-=a;if(e<b)return['fire',e/b];e-=b;return e<c?['reload',e/c]:['ready',-1]};
// 接舷：护着身子，隔一会儿刺一下、砍一下
const melee=(m,C,now)=>{const T=C.thrust.T,cy=T+1.1+m.s*1.9,e=(now+m.s*31)%cy;return e<T?[(m.s*53|0)%3===0&&C.thrustH?'thrustH':'thrust',e/T]:['guard',-1]};
export class Crew{constructor(nv,v){this.nv=nv;this.v=v;const cp={};for(const k in v.a.crew)cp[k]=CAP[k]||420;this.cap=cp;this.tp=new Troops(v.a.crew,[[v.a.anim,v.a.animB],...[...new Set(Object.values(v.a.crew).map(a=>a.set))].filter(s=>s!=='inf'&&v.a['as_'+s]).map(s=>[v.a['as_'+s],v.a['ab_'+s]])],v.S,cp,v.tp);this.tp.group.traverse(o=>o.renderOrder=3);this.t=0}
 fig(o){let P=PL.get(o.s.cls);if(!P)PL.set(o.s.cls,P=(o.s.c.fam?plan2:plan)(o.G));if(o.s.c.fam){const q=NK[o.s.nat]||NK.gb,J=q[1],bq=o.s.c.bq,Js=J.filter(pjOf),Jm=J.filter(k=>!pjOf(k));let j=0,ja=0,jb=0;/* 弓弩手占几成照船表来 */const old=bq!=null&&Js.length&&Jm.length;return P.map((p,i)=>{const t=p.k==='mar'&&!o.s.c.ww/* 一战军舰上没有列队放枪的陆战队，甲板上都是水兵 */?old?(ja+jb+.5)*bq>ja?Js[ja++%Js.length]:Jm[jb++%Jm.length]:J[(p.r*97|0)%5<3?0:j++%J.length]:p.k==='off'?q[2]||J[J.length-1]:q[0];return{p,t,s:((o.s.id*.618+p.r*7.1+i*.137)%1+1)%1,c:'',t0:0,pr:0,pw:0,f:0,die:0,wt:0,pj:pjOf(t),ns:!pjOf(t)}})}const n=o.s.nat,m=MAR(n),F=o.G.F;o.cg=1;return P.map((p,i)=>({p,pj:'gun',t:p.t==='mar'?m:p.t,s:((o.s.id*.618+p.r*7.1+i*.137)%1+1)%1,c:'',t0:0,pr:0,pw:0,f:0,die:0,wt:0}))}
 draw(vt,cp,fx,fz,r0,r1){const v=this.v,tp=this.tp,W=[];this.t+=vt;const now=this.t,sim=this.nv.sim,L=v.q.lod.map(a=>a*40/v.cam.fov*v.far*cl(v.h/1000,.75,1.7)),R0=FAR[v.qn]*max(.6,v.far);tp.hd=(v.q.hero||0)*min(1.4,v.far);tp.begin();for(const o of this.nv.sh){o.cn=0;const s=o.s;if(!o.vis||s.gone||o.br||s.sink>.5||o.dist>R0||s.dive||o.dv_>.3){continue}W.push(o)}W.sort((a,b)=>a.dist-b.dist);const cnt={};
  const q=this.q??=new V3;for(const o of W){const s=o.s,K=o.cr??=this.fig(o),F=o.G.F,c=s.c,al=s.n/s.n0,h=o.h;o.cn=1;
   // 朝哪边打：最近开火或装弹的一舷
   if(abs(wrap(s.brace-(o.bp??s.brace)))>.02){o.bw=now+4;o.bp=s.brace}o.bp??=s.brace;const E=s.near?.[0],eh=E&&E.d<500?wrap(atan2(E.e.x-s.x,E.e.z-s.z)-h):null,es=eh==null?(o.es||1):sin(eh)>0?1:-1;if(eh!=null&&abs(sin(eh))>.3&&es!==o.es){o.ew=o.es==null?9:(o.ew||0)+vt;if(o.ew>5){o.es=es;o.ew=0}}else o.ew=0;const S=o.es||1;const sdI=S>0?0:1;const near=E&&E.d<240,mus=o.mus>this.nav,chr=o.chr>this.nav,fgt=s.lock.length>0&&s.brdT>sim.t-6&&!s.struck;
   for(const m of K){const p=m.p;if((cnt[m.t]||0)>=(this.cap[m.t]||0)-2)continue;let C=tp.types[m.t].clips,n='idle',a=p.a,x=p.x,y=p.y,z=p.z,f=-1,wk=0;const gone=m.s*.96+.02>al+.02;if(m.fal&&now-m.fal>2.5)continue;
    if(gone&&!s.struck){if(!m.die){m.die=now;m.dc=['dieB','dieF','dieS','dieT','dieK'][m.s*97%5|0]}if(now-m.die>45)continue}else if(gone&&(!m.die||now-m.die>45))continue;
    if(p.k==='gun'){// 炮手：按这门炮装到哪一步分工
     const g=p.g,X=g.x*S;const b=o.ub??=s.bat.find(b=>b.row===p.row)||s.bat.find(b=>b.row>=c.d)||null,r=b?b.r[sdI]:0,k=b?1-cl(r/(s.N.re*1.15*(b.w>15?1:.8)),0,1):1;let u=p.u,w=p.v;const ft=this.nav-(o.ft?.[sdI]??-99)-m.s*.0-(g.z/F.L2*.5+.5)*1.2;
     if(s.struck)n='gidle';else if(ft<1.5){n='gcover';f=min(1,(1.2+ft)/2.6)}else if(k>=1){n=p.j===4?'gaim':p.j===0?'gstaff':'gidle'}else if(k<.12){n=p.j===1||p.j===3?'ghaul':'gidle'}else if(k<.42){n=p.j===0?'gram':p.j===2?'gvent':'gidle'}else if(k<.6){n=p.j===1?'gload':p.j===0?'gstaff':'gidle'}else if(k<.78){n=p.j===0?'gram':p.j===2?'gvent':'gidle'}else n=p.j===4?'gaim':p.j===2?'gvent':'ghaul';
     x=X+g.nx*S*u-g.nz*w;z=g.z+g.nz*u+abs(g.nx)*w;a=atan2(g.nx*S,g.nz);if(p.j===2)a+=S>0?.9:-.9;const zz=z,ss=F.sAt(zz,F.qQ),wd=F.at(ss,F.qQ,1);x=cl(x,-wd[0]+.5,wd[0]-.5);y=wd[1]+.10*(1-min(1,x*x/wd[0]/wd[0]))}
    else if(p.k==='row'){/* 桨手跟着桨走 */const go=s.sail!=='stop'&&!s.struck&&!s.lock.length;n=p.rw==='s'?'grow':p.rw==='l'?'gpadL':p.rw==='r'?'gpadR':go?'ghaul':'gidle';/* 坐着跪着的停桨时也不站起来 */if(go||p.rw&&p.rw!=='p')f=go?(((s.oph||0)/(2*PI)+m.s*.05+(p.rw==='p'?.5:0))%1+1)%1:.02+m.s*.06}
    else if(p.k==='mt'){const q=s.tu?.[p.i],b=q?q.a:0,c0=cos(b),s0=sin(b);x=p.mx+c0*p.u+s0*p.v;z=p.mz+c0*p.v-s0*p.u;a=b+(p.v>0?PI+(p.u>0?-1.2:1.2)*0:0);const k=q&&q.r>0?1-cl(q.r/(q.G.re||60),0,1):1;n=s.struck?'gidle':q&&q.k>.3?'gcover':k<.3?'ghaul':k<.7?(p.v>0?'gram':'gload'):p.u?'gidle':'gaim';if(p.v>0)a=b+PI;/* 船窄就往里站，别站到舷外 */const W=F.at(F.sAt(z,c.fb),c.fb,1)[0]-.45;x=cl(x,-max(.3,W),max(.3,W))}
    else if(p.k==='helm')n=abs(s.w||0)>.0025&&!s.struck?'ghaul':'gidle';
    else if(p.k==='off'){/* 踱几步，站一阵；敌人近了就不走了 */if(p.w&&!s.struck&&(eh==null||m.og)){const T0=26,Tw=6.4,e=(now+m.s*52)%(T0*2),d=e%T0,b=e>=T0?1:0,g=cl(d/Tw,0,1),h_=g+sin(2*PI*g)*-.05;z=p.z+((b?1-h_:h_)-.5)*7;a=b?PI:0;m.og=d<Tw;if(m.og){n='gwalk';wk=1}else{n='gidle';a+=(b?-1:1)*1.3}}else{n='gidle';if(p.w){z=m.oz??z}}if(eh!=null&&!p.w)a=eh}
    else if(p.k==='hand'){const work=m.s<.8&&(o.bw>now||abs(s.v)>.3&&((now*.05+m.s*3)%1<.2));n=chr?'cheer':s.struck?'gidle':near&&m.s>.55?'gidle':work?'ghaul':'gidle';if(near&&!work)a=eh}
    else if(p.k==='aa'){/* 高炮手：有飞机来就忙起来，平时守着炮 */const on=o.aaT!=null&&this.nav-o.aaT<4&&!s.struck;n=on?p.sg?'gaim':(now*.45+m.s*3)%1<.6?'gload':'ghaul':'gidle'}
    else if(p.ab||!p.rail){/* 站在战斗平台上的兵 */const w=p.sg&&eh!=null&&sin(eh)*p.sg<-.2;if(eh!=null&&!w)a=eh;if(chr)n='cheer';else if(s.struck)n='order';else if(fgt){n=melee(m,C,now);if(n[1]>=0)f=n[1];n=n[0]}else if(mus&&!m.ns&&!w&&(m.pj!=='jav'&&m.pj!=='bola'||o.mg<34)){const T=shoot(m,C,now);n=T[0];f=T[1];if(n==='fire'&&m.c!=='fire')o.shot=[...(o.shot||[]),m]}else n=near?(m.ns&&m.s>.6?'cheer':'ready'):m.s>.4?'order':'idle'}
    else{// 陆战队
     const wq=F.at(F.sAt(p.z,p.q_),p.q_,1);x=(wq[0]-.62)*S;y=wq[1]+.05;a=S>0?PI/2:-PI/2;if(chr)n='cheer';else if(s.struck)n='order';else if(fgt){n=melee(m,C,now);if(n[1]>=0)f=n[1];n=n[0];if(eh!=null)a=eh}else if(mus&&!m.ns&&(m.pj!=='jav'&&m.pj!=='bola'||o.mg<34)){const T=shoot(m,C,now);n=T[0];f=T[1];if(eh!=null)a=eh;if(n==='fire'&&m.c!=='fire')o.shot=[...(o.shot||[]),m]}else n=near?'ready':'order'}
    /* 站在舰桥、平台、船楼上的：脚下那一层被掀掉，人跟着掉下去 */if((p.ab||p.k==='off'||p.k==='helm')&&!m.fal&&!p.rw){const hv=this.nv.hv,st=o.G.st;if(p.pid==null&&st){p.pid=0;if(p.y>(c.fb||0)+.6){let b=1e9;for(let i=1;i<st.pt.length;i++){const q=st.pt[i],e=abs(q.b[1]-p.y)+q.d*.02;if(e<b&&!q.tur&&abs(q.c[0]-p.x)<q.h[0]+.25&&abs(q.c[2]-p.z)<q.h[2]+.25&&p.y-.1>q.a[1]-.4&&p.y-.1<q.b[1]+1.4){b=e;p.pid=i}}}}if(p.pid&&hv?.off(o,p.pid)){m.fal=now;m.die??=now;m.dc??=['dieB','dieF','dieS','dieT','dieK'][m.s*97%5|0]}}
    /* 脚下的甲板、舷侧没了：人跟着掉下去 */if(o.hn&&m.hn!==o.hn){m.hn=o.hn;if(!m.fal&&this.nv.hv?.dead(o,0,x,y+.12,z)){m.fal=now;m.die??=now;m.dc??=['dieB','dieF','dieS','dieT','dieK'][m.s*97%5|0]}}if(m.fal){const d=now-m.fal;x+=sign(x||1)*1.1*d;y-=4.9*d*d;if(y<-1.6)continue}
    if(!C[n]){n=FB[n]||'idle';if(!wk)f=-1}if(m.die){n=m.dc;f=min(1,(now-m.die)/C[n].T)}
    // 换舷、跟着炮转：站位挪远了才走过去，转身也有个过程
    if((p.k==='gun'||p.k==='mt'||p.rail)&&!m.die){if(m.wx==null||now-m.wt>1){m.wx=x;m.wz=z;m.wa=a;m.wl=0}const dx=x-m.wx,dz=z-m.wz,L=hypot(dx,dz);if(L>(m.wl?.04:.4)){m.wl=1;const st=min(L,vt*(p.rail?2.2:1.35));m.wx+=dx/L*st;m.wz+=dz/L*st;n=p.rail?'jog':C.gwalk?'gwalk':'march';a=atan2(dx,dz);wk=1}else m.wl=0;x=m.wx;z=m.wz;m.wt=now;m.wa+=cl(wrap(a-m.wa),-vt*5,vt*5);a=m.wa}
    // 脚步按真走过的距离迈，不走就不迈
    if(wk){const Q=C[n];m.gp=((m.gp??m.s)+min(.4,hypot(x-(m.ox??x),z-(m.oz??z))/(Q.v*Q.T)))%1;f=m.gp}m.ox=x;m.oz=z;
    // 动作行号与过渡
    let k_=C[n];if(m.c!==n){if(m.c){m.pr=m.r;m.pt=now}m.c=n}let fr;if(k_.loop&&f>=0)fr=f*k_.n;else if(k_.loop){fr=((now*(.92+.16*m.s)/k_.T+m.s*7.3)%1)*k_.n}else fr=(f<0?((now+m.s*9)%(k_.T+1.5))/k_.T:f)*(k_.n-1);fr=min(fr,k_.n-1e-3);const i0=fr|0,r_=k_.s+i0,r2=k_.s+(k_.loop?(i0+1)%k_.n:min(i0+1,k_.n-1)),mx=fr-i0,pw=m.pt!=null?max(0,1-(now-m.pt)/.28):0;m.r=r_;
    q.set(x,y,z).applyMatrix4(o.m);const X=q.x,Y=q.y,Z=q.z,dd=h+a,d=hypot(X-cp.x,Y+1-cp.y,Z-cp.z);m.X=X;m.Y=Y;m.Z=Z;m.dd=dd;const l=v.frustS(X,Y+1,Z,1.7)?d<L[0]?0:d<L[1]?1:d<L[2]?2:3:-1,fd=hypot(X-fx,Z-fz),s0=fd<r0&&d<200?d<26?1:2:-1,s1=fd<r1&&d<520?d<75?2:3:-1;if(l<0&&s0<0&&s1<0)continue;cnt[m.t]=(cnt[m.t]||0)+1;tp.put(m.t,l,X,Y,Z,dd,r_,r2,mx,m.s*.98,pw?m.pr:r_,pw,.955+.085*((m.s*13.7)%1),s0,s1,0)}}
  tp.end()}
}
