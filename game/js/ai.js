// 滑铁卢的电脑指挥官：按 wat.js 里每支部队的差事（w.job）行事。style: 'std' 照当年的打法；'rush' 一窝蜂冲；'passive' 原地挨打
const hyp=Math.hypot,PI=Math.PI,abs=Math.abs,min=Math.min,max=Math.max,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
export class AI{
 constructor(sim,side,style='std',skill=1){this.s=sim;this.side=side;this.style=style;this.k=skill;this.att=side===0;for(const u of sim.units)if(u.side===side)this.brief(u)}
 // 领差事：阵地、方向、进攻路线
 brief(u){const w=u.w||{},j=w.job||(u.cls==='inf'?this.att?'ridge':'line':'');u.ai={hx:u.x,hz:u.z,hd:u.dir,cd:0,job:j,lane:w.cx??u.x,dep:w.dep};const a=u.ai;
  if(j==='ney'){a.hx=u.x+20;a.hz=130}else if(j==='reserve'){a.hx=w.cx;a.hz=-302;a.hd=0}else if(j==='flank'){a.hx=u.kind==='br_lite'&&u.id%2?-560:-505;a.hz=-268;a.hd=0}
  // 半路接手的部队（副官代管）：守军就守现在站的地方
  if(this.s.t>30&&!u.wait&&!this.att&&j==='line'){a.hz=min(a.hz,this.s.w.ohainZ(a.hx)-10)}}
 mine(all){return this.s.units.filter(u=>u.side===this.side&&u.n>0&&(all||u.state==='ok'))}
 foes(){return this.s.units.filter(u=>u.side!==this.side&&u.n>0&&u.seen<8)}
 go(u,x,z,dir,run,files){const o=u.order;if(o.t==='move'&&hyp(o.x-x,o.z-z)<9&&!!u.run===!!run)return;if(o.t==='hold'&&hyp(u.x-x,u.z-z)<5&&abs(wrap(u.dir-dir))<.3)return;this.s.cmd(u,{t:'move',x,z,dir,run,files})}
 step(){if(this.s.over||this.s.tick%10!==(this.side?3:7))return;const S=this.s,T=S.t,M=this.mine(),E=this.foes();if(this.style==='passive')return;
  for(const u of M){if(!u.ai)this.brief(u);if(u.ai.cd>0)u.ai.cd--}
  if(this.style==='rush'){for(const u of M){if(u.form==='garrison'||u.cls==='art'||u.cls==='gen')continue;if(u.order.t==='hold'){const e=E.filter(e=>e.state==='ok').sort((a,b)=>hyp(a.x-u.x,a.z-u.z)-hyp(b.x-u.x,b.z-u.z))[0];if(e)S.cmd(u,{t:'attack',target:e.id,charge:true,run:true});else this.go(u,u.x*.7+20,this.att?-240:300,this.att?PI:0,true)}}return}
  this.plan(M,E,T);for(const u of M){if(u.cls==='inf')this.inf(u,E,M,T);else if(u.cls==='cav')this.cav(u,E,M,T);else if(u.cls==='art')this.art(u,E,M,T);else this.gen(u,E,M,T)}}
 // 全军的调度
 plan(M,E,T){const S=this.s;if(this.att){
   // 一个师叠成的纵列：还站着的最前面那个营带队
   const G={};for(const u of M)if(u.ai.job==='col')(G[u.w.g+u.w.cx]??=[]).push(u);for(const k in G){const L=G[k].sort((a,b)=>a.w.dep-b.w.dep);L.forEach((u,i)=>{u.ai.i=i;u.ai.lead=L[0]})}
   // 傍晚还没拿下拉海圣：把集结过来的营再派两个上去
   if(T>400&&S.farm.owner!==0){const n=M.filter(u=>u.ai.job==='farm').length;if(n<2){const q=M.filter(u=>u.cls==='inf'&&['col','ridge'].includes(u.ai.job)&&u.engaged<=0&&u.morale>40).sort((a,b)=>hyp(a.x+22,a.z-60)-hyp(b.x+22,b.z-60))[0];if(q&&hyp(q.x+22,q.z-60)<420)q.ai.job='farm'}}
  }else if(S.wf?.g&&!this.adv){this.adv=1;S.say({k:'msg',side:1,s:'威灵顿举帽向前一挥：全线反攻！',good:1,big:1})}}
 threat(u,E){let b=null,bd=1e9;for(const e of E){if(e.cls!=='cav'||e.state!=='ok')continue;const d=hyp(e.x-u.x,e.z-u.z);const tow=Math.cos(wrap(Math.atan2(u.x-e.x,u.z-e.z)-e.dir));const r=e.charge||e.order.target===u.id?165:e.speed>2&&tow>.6?125:62;if(d<r&&d<bd){b=e;bd=d}}return b&&{e:b,d:bd}}
 near(u,E,f){let b=null,bd=1e9;for(const e of E){if(f&&!f(e))continue;const d=hyp(e.x-u.x,e.z-u.z);if(d<bd){bd=d;b=e}}return b&&{e:b,d:bd}}
 inf(u,E,M,T){const S=this.s,a=u.ai,A=this.att;if(u.form==='garrison')return;
  // 防骑兵。叠成一大块的纵列腾不开，来不及结方阵
  const c=this.threat(u,E);if(c&&u.form!=='square'&&u.engaged<=0){const foot=this.near(u,E,e=>e.cls==='inf'&&e.state==='ok'),jam=a.job==='col'&&!u.rallied&&a.lead&&M.some(m=>m!==u&&m.ai.lead===a.lead&&hyp(m.x-u.x,m.z-u.z)<26);if(!(foot&&foot.d<70&&c.d>110)&&S.r()<(jam?.10:a.job==='col'&&!u.rallied?.35:.75)*this.k){S.cmd(u,{t:'halt'});S.cmd(u,{t:'form',form:'square'});a.sq=6;return}}
  if(u.form==='square'){if(c)a.sq=7;else if(--a.sq<=0)S.cmd(u,{t:'form',form:A&&!this.near(u,E,e=>hyp(e.x-u.x,e.z-u.z)<130)?'column':'line'});return}
  if(u.engaged>0&&u.charge)return;const N=this.near(u,E,e=>e.state==='ok'&&e.cls!=='gen'),vis=S.near[u.id].filter(q=>q.l&&q.e.state==='ok');
  if(N&&N.d<75&&N.e.cls==='inf'&&N.e.form!=='garrison'&&u.fat<.6&&a.cd<=0&&N.e.morale<44&&u.morale>N.e.morale+12){S.cmd(u,{t:'attack',target:N.e.id,charge:true,run:true});a.cd=25;return}
  if(N&&N.d<60&&N.e.cls==='art'){S.cmd(u,{t:'attack',target:N.e.id,charge:true,run:true});a.cd=20;return}
  if(u.charge&&a.cd<8)S.cmd(u,{t:'halt'});
  if(a.job==='pru')return this.push(u,E,vis,N,T,-PI/2);if(!A)return this.hold(u,E,M,T,N,vis);
  if(a.job==='farm')return this.farm(u,T);
  // 戴尔隆的纵列：后面的营跟着前面的走；前面站住对射了，后面的往两边拉开
  if(a.job==='col'){if(u.rallied){if(T<380){if(u.order.t!=='move'||abs(u.order.z-215)>9)this.go(u,a.lane+(a.dep-1)*52,215,PI,false);return}a.job='ridge';a.lane+=(a.dep-1)*52}
   else{const L=a.lead,st={'基奥师':6,'东泽洛师':10,'马科涅师':18,'迪吕特师':28}[u.w.g]??20;if(T<st)return;
    if(a.i>0){if(L.state==='ok'&&(L.ai.hold||0)<16){this.go(u,L.x,L.z+15*a.i,PI,false);return}a.job='ridge';a.lane=L.x+(a.i===1?46:-46);S.cmd(u,{t:'move',x:a.lane,z:L.z+8,dir:PI});a.cd=10;return}}}
  if(T<20)return;this.push(u,E,vis,N,T,PI)}
 // 往前压：看见敌人到了射程就站住放枪，对方软了就上刺刀
 push(u,E,vis,N,T,face){const S=this.s,a=u.ai,G=a.job==='guard',rg=G?82:118,line=u.form==='line',V=vis.find(q=>q.e.cls!=='gen'&&q.e.form!=='garrison'&&(q.e.cls!=='cav'||q.d<80))||(vis[0]?.e.form==='garrison'&&vis[0].d<90&&!G?vis[0]:null);
  if(V&&V.d<rg){const e=V.e;if(u.form==='column'){if(V.d<rg-6){S.cmd(u,{t:'halt'});S.cmd(u,{t:'form',form:'line'});u.want=Math.atan2(e.x-u.x,e.z-u.z);a.hold=0;return}}else{a.hold=(a.hold||0)+1;if(u.order.t==='move')S.cmd(u,{t:'halt'});if(V.d>rg*.78&&a.hold>8&&u.order.t==='hold'&&u.dis<1.2)S.cmd(u,{t:'attack',target:e.id});if(a.hold>(G?26:70)&&u.morale>50&&e.morale<(G?72:62)&&a.cd<=0&&e.cls!=='cav'){S.cmd(u,{t:'attack',target:e.id,charge:true,run:true});a.cd=30;a.hold=G?8:30}return}}
  if(!(V&&V.d<rg+30))a.hold=0;if(u.order.t==='attack')return;if(line&&a.job!=='col'&&!(N&&N.d<150))S.cmd(u,{t:'form',form:'column'});
  if(a.job==='pru'){const P=[[470,-190],[380,-70],[300,130],[220,300]];a.p??=0;const lz=u.kind==='pr_line'&&u.id%2?-46:30;if(hyp(u.x-P[a.p][0],u.z-P[a.p][1]-lz)<30&&a.p<3)a.p++;this.go(u,P[a.p][0],P[a.p][1]+lz,a.p<1?-PI/2:-PI/4,false);return}
  const cz=S.w.ohainZ(a.lane)+(S.cross.owner===0&&T>300?-16:12);let tx=a.lane,tz=cz;if(T>480&&abs(a.lane)<190&&!G){tx=17+(u.id%3-1)*34;tz=S.cross.owner===0?-265:-238}this.go(u,tx,tz,PI,G&&u.z>90)}
 farm(u,T){const S=this.s,a=u.ai,F=S.farm;if(F.owner===0&&F.unit&&F.unit.side===0||F.unit===u){if(F.unit!==u){a.job='ridge';a.lane=u.x<-20?-120:-40}return}if(T<10)return;const g=F.unit;
  if(g&&g.side!==0&&g.state==='ok'){const d=max(abs(u.x+22)-30,abs(u.z+6)-34);if(u.order.t==='attack'&&u.charge)return;if((g.spent||g.morale<34||g.n<g.n0*.42||T>450)&&a.cd<=0){S.cmd(u,{t:'attack',target:g.id,charge:true,run:true});a.cd=60;return}if(u.order.t!=='attack')S.cmd(u,{t:'attack',target:g.id});if(d<62&&u.form==='column')S.cmd(u,{t:'form',form:u.k.skirm?'skirm':'line'})}else if(!F.unit)S.cmd(u,{t:'garrison',run:true})}
 // 守山脊：平时躲在反斜面，敌人上来了才到棱线上打
 hold(u,E,M,T,N,vis){const S=this.s,a=u.ai,C=S.sc.cross;if(u.charge)return;const dh=hyp(u.x-a.hx,u.z-a.hz),crest=x=>S.w.ohainZ(x)-3;
  if(a.job==='skirm'){if(N&&N.d<62&&N.e.cls==='inf'){a.hz=-272;a.hx=92;this.go(u,92,-272,0,true);a.job='line2'}return}
  if(a.job==='thin'){a.job='line'}
  // 反攻
  if(this.adv&&u.morale>45&&['line','line2','flank','reserve'].includes(a.job)){if(vis.length&&vis[0].d<85&&vis[0].e.cls!=='gen'){if(u.form!=='line')S.cmd(u,{t:'form',form:'line'});if(u.order.t==='move')S.cmd(u,{t:'halt'});a.hold=(a.hold||0)+1;if(a.hold>14&&a.cd<=0&&vis[0].e.cls==='inf'){S.cmd(u,{t:'attack',target:vis[0].e.id,charge:true,run:true});a.cd=30}return}a.hold=0;if(u.order.t!=='attack')this.go(u,a.hx,min(u.z+70,190),0,false);return}
  // 亚当旅：等近卫军走近，转到它侧面平射
  if(a.job==='flank'){const g=this.near(u,E,e=>e.state==='ok'&&e.cls==='inf'&&e.z<-60&&e.z>-260);if(g&&g.d<230&&(u.k.skirm||1)){if(!a.sw){a.sw=1;S.say({k:'msg',side:1,s:`${u.name} 离开防线，转到敌军侧面`,good:1,u:u.id})}const sx=max(-588,g.e.x-78),sz=g.e.z+(u.id%2?6:-30);if(u.form==='column'&&hyp(u.x-sx,u.z-sz)<60)S.cmd(u,{t:'form',form:'line'});if(vis.length&&vis[0].d<92&&hyp(u.x-sx,u.z-sz)<46){a.hold=(a.hold||0)+1;if(u.order.t==='move')S.cmd(u,{t:'halt'});if(a.hold>22&&a.cd<=0&&g.e.morale<70){S.cmd(u,{t:'attack',target:g.e.id,charge:true,run:true});a.cd=30}}else if(u.order.t!=='attack')this.go(u,sx,sz,Math.atan2(g.e.x-sx,g.e.z-sz),true);return}}
  if(a.job==='reserve'){const lost=S.cross.owner===0||S.cross.cap>4,gap=S.units.filter(m=>m.side===1&&m.cls==='inf'&&m.ai?.job==='line'&&!m.ai.cov&&(m.state!=='ok'||m.n<1)&&abs(m.ai.hx-17)<330).sort((p,q)=>abs(p.ai.hx-17)-abs(q.ai.hx-17))[0];if(lost){const e=this.near({x:17,z:-250},E,e=>e.state==='ok'&&e.cls==='inf');if(e&&e.d<75&&hyp(e.e.x-u.x,e.e.z-u.z)<85&&u.morale>45&&a.cd<=0){S.cmd(u,{t:'attack',target:e.e.id,charge:true,run:true});a.cd=22}else if(!u.charge)this.go(u,17,-268,0,true);return}if(gap&&!a.g&&u.z>-420){a.g=gap;gap.ai.cov=1;a.hx=gap.ai.hx;a.hz=S.w.ohainZ(a.hx)-26}}
  // 十字路口告急：就近两个营回援；自己正面没有敌人时向邻近战区靠拢
  if(a.job==='line'||a.job==='line2'){const mid=abs(a.hx-C.x)<300,lost=mid&&(S.cross.owner===0||S.cross.cap>2||S.units.some(e=>e.side===0&&e.n>30&&e.state==='ok'&&e.cls!=='gen'&&hyp(e.x-C.x,e.z-C.z)<70)),q=this.near(u,E,e=>e.state==='ok'&&e.cls!=='gen'&&e.cls!=='art'),free=!q||q.d>170;
   if(mid&&S.cross.owner===0&&u.engaged<=0&&a.cd<=0&&u.morale>45){const e=this.near(C,E,e=>e.state==='ok'&&e.cls==='inf');if(e&&e.d<75&&hyp(e.e.x-u.x,e.e.z-u.z)<85){S.cmd(u,{t:'attack',target:e.e.id,charge:true,run:true});a.cd=22;return}}
   if(lost&&free){const c=M.filter(m=>m.cls==='inf'&&m.form!=='garrison'&&(m.ai.job==='line'||m.ai.job==='line2')).sort((p,r)=>hyp(p.x-C.x,p.z-C.z)-hyp(r.x-C.x,r.z-C.z)).slice(0,3);if(c.includes(u)){if(hyp(u.x-C.x,u.z-C.z)>55){a.help=20;const e=this.near(C,E,e=>e.state==='ok'&&e.cls==='inf');if(u.form==='line'&&hyp(u.x-C.x,u.z-C.z)>90)S.cmd(u,{t:'form',form:'column'});this.go(u,C.x+34,C.z-14,e?Math.atan2(e.e.x-u.x,e.e.z-u.z):0,true)}return}}
   if(a.help>0){a.help--;if(u.form!=='line'&&q&&q.d<120)S.cmd(u,{t:'form',form:'line'});if(a.help===0){a.hx=u.x;a.hz=u.z}return}
   if(free&&T>220&&this.k>=1&&u.id%2){const hot=E.filter(e=>e.cls==='inf'&&e.state==='ok'&&e.z<S.w.ohainZ(e.x)+90);if(hot.length>1&&!E.some(e=>e.cls!=='art'&&e.cls!=='gen'&&e.state==='ok'&&abs(e.x-a.hx)<150&&e.z<120)){const x=hot.reduce((s,e)=>s+e.x,0)/hot.length;if(abs(x-a.hx)>120&&abs(x-a.hx)<320){a.hx+=Math.sign(x-a.hx)*70;a.hz=S.w.ohainZ(a.hx)-34}}}}
  if(u.form!=='line'&&dh<30&&u.order.t==='hold')S.cmd(u,{t:'form',form:'line'});
  const near=N&&N.e.cls==='inf'&&abs(N.e.x-a.hx)<130&&N.e.z<S.w.ohainZ(N.e.x)+175,px=a.hx,pz=near&&a.job!=='line2'?crest(a.hx):a.hz;if(u.order.t!=='attack'&&(!vis.length||vis[0].d>88)&&hyp(u.x-px,u.z-pz)>6)this.go(u,px,pz,0,near||u.z<-420);
  if(vis.length&&vis[0].d<88&&u.order.t==='move'&&hyp(u.x-px,u.z-pz)<40)S.cmd(u,{t:'halt'})}
 cav(u,E,M,T){const S=this.s,a=u.ai,A=this.att,j=a.job;if(j==='pru'){a.hx=360;a.hz=-60}
  if(u.order.t==='attack'){const e=S.units[u.order.target];a.ct=(a.ct||0)+1;
   // 联合旅冲过了头：打散步兵以后，一半的团收不住缰，直奔大炮群
   if(j==='heavy'&&e.state!=='ok'&&!a.wild&&a.ct>6&&u.fat<.62&&a.hx>100){a.wild=S.r()<.6?1:2;if(a.wild===1){const g=this.near(u,E,q=>q.cls==='art'&&q.state==='ok');if(g&&g.d<430){S.cmd(u,{t:'attack',target:g.e.id,charge:true,run:true});a.ct=-18;S.say({k:'msg',side:1,s:`${u.name} 冲过了头，直奔法军大炮群`,good:0,u:u.id});return}}}
   if(a.ct>38||u.fat>.8||hyp(e.x-a.hx,e.z-a.hz)>(A?620:a.wild===1?640:330)||e.state==='rout'&&a.ct>14&&!A){a.ct=0;a.back=26;S.cmd(u,{t:'move',x:a.hx,z:a.hz,dir:a.hd,run:true})}return}
  if(a.back>0){a.back--;if(u.order.t==='hold')a.back-=2;const c=this.near(u,E,e=>e.cls==='cav'&&e.state==='ok');if(!(c&&c.d<70))return}a.ct=0;if(u.fat>.55)return;
  const far=j==='ney'?330:j==='lanc'?430:A?260:j==='pru'?300:270;if(j==='ney'&&u.z>a.hz+60){if(u.order.t==='hold')this.go(u,a.hx,a.hz,PI,true);return}
  let best=null,bs=30;for(const e of E){if(e.cls==='gen'||e.form==='garrison')continue;const d=hyp(e.x-u.x,e.z-u.z);if(d>far)continue;if(e.form==='square'&&e.dis<2)continue;if(j==='lanc'&&T<330&&!(e.cls==='cav'&&e.z>-150))continue;const fl=abs(wrap(Math.atan2(u.x-e.x,u.z-e.z)-e.dir));let s=(e.cls==='cav'?72:e.cls==='art'?80:30)+(100-e.morale)*.75+fl*16-d*.22+(e.form==='column'?14:0)+(e.form==='skirm'?26:0)+(e.state==='rout'?-12:0)+(e.engaged>0?16:0)+e.fat*20;
   if(j==='ney'){s+=e.cls==='inf'?10:14;if(e.cls==='inf'&&e.state==='rout')s-=20}
   if(j==='heavy'){const top=S.w.ohainZ(e.x);if(e.z>top+(e.cls==='cav'?230:95))continue;s+=18;if((S.cross.owner===0||S.cross.cap>3)&&hyp(e.x-17,e.z+250)<120)s+=48;if(e.cls==='inf'&&e.w?.job==='col'&&!e.rallied)s+=26}
   else if(A&&j!=='ney'){if(e.cls==='inf'&&e.morale>62&&e.state==='ok'&&fl<1.2)s-=T>330?12:34;if(e.z<-200&&T<240&&e.cls!=='cav')continue}
   s-=M.filter(m=>m!==u&&m.cls==='cav'&&m.order.target===e.id).length*22;if(s>bs){bs=s;best=e}}
  if(best){S.cmd(u,{t:'attack',target:best.id,charge:true,run:true});return}
  if(j==='cuir'){const F_=T<560?'farm':'guard',L=M.filter(m=>m.cls==='inf'&&m.ai.job===F_);if(L.length&&T>20){const z=max(L.reduce((s,m)=>s+m.z,0)/L.length+(T<560?20:80),-190),x=T<560?a.hx+40:L.reduce((s,m)=>s+m.x,0)/L.length+(u.id%2?90:-90);if(abs(u.z-z)>25)this.go(u,x,z,PI,false)}return}
  if(j==='pru'){const P=[[500,-200],[400,-90],[320,90],[240,280]];a.p??=0;const o=u.id%2?60:-70;if(hyp(u.x-P[a.p][0],u.z-P[a.p][1]-o)<30&&a.p<3)a.p++;if(u.order.t==='hold')this.go(u,P[a.p][0],P[a.p][1]+o,-PI/2,false);return}
  if(this.adv&&u.order.t==='hold'){a.hz=min(a.hz+60,120);a.wild=2}
  if(hyp(u.x-a.hx,u.z-a.hz)>15&&u.order.t==='hold')this.go(u,a.hx,a.hz,a.hd,j==='ney')}
 art(u,E,M,T){const S=this.s,a=u.ai,j=a.job;if(j==='pru'){if(!a.set&&hyp(u.x-486,u.z+196)>8)this.go(u,486,-196,-1.2,true);else a.set=1;return}
  if(!this.att)return;
  // 拉海圣一丢，法军就把炮推到农庄边上，三百米平射盟军中央
  if(S.farm.owner===0&&!this.up&&T>200&&u.x<110&&!E.some(e=>e.state==='ok'&&e.cls!=='art'&&hyp(e.x-72,e.z-46)<120)){this.up=u.id;this.go(u,74,44,PI,true);S.say({k:'msg',side:0,s:`${u.name} 推进到拉海圣旁边`,good:0,u:u.id})}
  if(T>90&&!u.tgt&&u.order.t==='hold'){a.idle=(a.idle||0)+1;if(a.idle>45&&u.z>150){a.idle=0;S.cmd(u,{t:'move',x:u.x,z:u.z-60,dir:PI})}}else a.idle=0}
 // 将军跟着自己那一翼最吃紧的营走
 gen(u,E,M,T){const west=u.ai.hx<40,I=M.filter(m=>m.cls==='inf'&&m.form!=='garrison'),L=I.filter(m=>m.x<40===west);if(!L.length&&!I.length)return;const Q=L.length?L:I,c=this.near(u,E,e=>e.state==='ok'&&e.cls!=='art');if(c&&c.d<70){this.go(u,u.x,u.z+(this.att?70:-60),this.att?PI:0,true);return}const w=Q.slice().sort((p,q)=>p.morale-q.morale).slice(0,4),x=w.reduce((s,m)=>s+m.x,0)/w.length,z=w.reduce((s,m)=>s+m.z,0)/w.length+(this.att?48:-34);if(hyp(x-u.x,z-u.z)>30)this.go(u,x,z,this.att?PI:0,hyp(x-u.x,z-u.z)>90)}
}
