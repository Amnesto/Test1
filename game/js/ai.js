// 电脑指挥官。style: 'std' 诸兵种配合；'rush' 一窝蜂冲；'passive' 原地挨打
const hyp=Math.hypot,PI=Math.PI,abs=Math.abs,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
export class AI{
 constructor(sim,side,style='std',skill=1){this.s=sim;this.side=side;this.style=style;this.k=skill;this.t0=sim.t;this.n=0;this.att=side===0;
  for(const u of this.mine(1)){u.ai={hx:u.x,hz:u.z,hd:u.dir,job:null,cd:0}}
  const inf=this.mine().filter(u=>u.cls==='inf'&&u.form!=='garrison').sort((a,b)=>a.x-b.x);
  if(this.att){const front=inf.filter(u=>u.z<390),back=inf.filter(u=>u.z>=390);front.forEach((u,i)=>{u.ai.job=i<2?'farm':'ridge';u.ai.lane=i<2?u.x:u.x+8});back.forEach(u=>{u.ai.job='reserve';u.ai.lane=u.x})}
  else inf.forEach(u=>u.ai.job=u.kind==='br_rifle'?'skirm':u.x<0?'reserve':'line')}
 mine(all){return this.s.units.filter(u=>u.side===this.side&&u.n>0&&(all||u.state==='ok'))}
 foes(){return this.s.units.filter(u=>u.side!==this.side&&u.n>0&&u.seen<8)}
 go(u,x,z,dir,run,files){const o=u.order;if(o.t==='move'&&hyp(o.x-x,o.z-z)<9&&!!u.run===!!run)return;if(o.t==='hold'&&hyp(u.x-x,u.z-z)<5&&abs(wrap(u.dir-dir))<.3)return;this.s.cmd(u,{t:'move',x,z,dir,run,files})}
 step(){if(this.s.over||this.s.tick%10!==(this.side?3:7))return;const S=this.s,T=S.t-this.t0,M=this.mine(),E=this.foes();if(this.style==='passive')return;this.nr=S.near;
  for(const u of M){if(!u.ai)u.ai={hx:u.x,hz:u.z,hd:u.dir,cd:0};if(u.ai.cd>0)u.ai.cd--}
  if(this.style==='rush'){for(const u of M){if(u.form==='garrison'||u.cls==='art'||u.cls==='gen')continue;if(u.order.t==='hold'){const e=E.filter(e=>e.state==='ok').sort((a,b)=>hyp(a.x-u.x,a.z-u.z)-hyp(b.x-u.x,b.z-u.z))[0];if(e)S.cmd(u,{t:'attack',target:e.id,charge:true,run:true});else this.go(u,u.x*.7+20,this.att?-240:300,this.att?PI:0,true)}}return}
  for(const u of M){if(u.cls==='inf')this.inf(u,E,M,T);else if(u.cls==='cav')this.cav(u,E,M,T);else if(u.cls==='art')this.art(u,E,M,T);else this.gen(u,E,M,T)}}
 threat(u,E){let b=null,bd=1e9;for(const e of E){if(e.cls!=='cav'||e.state!=='ok')continue;const d=hyp(e.x-u.x,e.z-u.z);const tow=Math.cos(wrap(Math.atan2(u.x-e.x,u.z-e.z)-e.dir));const r=e.charge||e.order.target===u.id?165:e.speed>2&&tow>.6?125:62;if(d<r&&d<bd){b=e;bd=d}}return b&&{e:b,d:bd}}
 near(u,E,f){let b=null,bd=1e9;for(const e of E){if(f&&!f(e))continue;const d=hyp(e.x-u.x,e.z-u.z);if(d<bd){bd=d;b=e}}return b&&{e:b,d:bd}}
 inf(u,E,M,T){const S=this.s,a=u.ai,A=this.att;if(u.form==='garrison')return;const face=A?PI:0;
  // 防骑兵
  const c=this.threat(u,E);if(c&&u.form!=='square'&&u.engaged<=0){const foot=this.near(u,E,e=>e.cls==='inf'&&e.state==='ok');if(!(foot&&foot.d<70&&c.d>110)&&S.r()<.75*this.k){S.cmd(u,{t:'halt'});S.cmd(u,{t:'form',form:'square'});a.sq=6;return}}
  if(u.form==='square'){if(c)a.sq=7;else if(--a.sq<=0)S.cmd(u,{t:'form',form:A&&!this.near(u,E,e=>hyp(e.x-u.x,e.z-u.z)<130)?'column':'line'});return}
  if(u.engaged>0&&u.charge)return;const N=this.near(u,E,e=>e.state==='ok'&&e.cls!=='gen'),vis=S.near[u.id].filter(q=>q.l&&q.e.state==='ok');
  // 白刃冲锋: 对方动摇
  if(N&&N.d<75&&N.e.cls==='inf'&&N.e.form!=='garrison'&&u.fat<.6&&a.cd<=0&&(N.e.morale<44&&u.morale>N.e.morale+12)){S.cmd(u,{t:'attack',target:N.e.id,charge:true,run:true});a.cd=25;return}
  if(N&&N.d<60&&N.e.cls==='art'){S.cmd(u,{t:'attack',target:N.e.id,charge:true,run:true});a.cd=20;return}
  if(u.charge&&a.cd<8){S.cmd(u,{t:'halt'})}
  if(!A){// 防御
   if(u.charge)return;const dh=hyp(u.x-a.hx,u.z-a.hz);
   if(a.job==='skirm'){if(N&&N.d<62&&N.e.cls==='inf'){a.hz=-262;a.hx=88;this.go(u,88,-262,0,true);a.job='line2'}return}
   if(a.job==='reserve'){const lost=S.cross.owner===0||S.cross.cap>4,sect=M.filter(m=>m.cls==='inf'&&m.ai?.job==='line'),gap=S.units.filter(m=>m.side===this.side&&m.cls==='inf'&&m.ai?.job==='line'&&(m.state!=='ok'||m.n<1)).sort((p,q)=>q.z-p.z)[0];if(lost){const e=this.near({x:17,z:-250},E,e=>e.state==='ok'&&e.cls==='inf');if(e&&e.d<75&&hyp(e.e.x-u.x,e.e.z-u.z)<85&&u.morale>45&&a.cd<=0){S.cmd(u,{t:'attack',target:e.e.id,charge:true,run:true});a.cd=22}else if(!u.charge)this.go(u,17,-268,0,true);return}if(gap&&!a.g){a.g=gap;a.hx=gap.ai.hx;a.hz=gap.ai.hz+10;S.say({k:'ai',s:'reserve'})}}
   // 十字路口告急: 就近两个营回援；自己正面没有敌人时向邻近战区靠拢
   if(a.job==='line'||a.job==='line2'){const C=S.sc.cross,lost=S.cross.owner===0||S.cross.cap>2||S.units.some(e=>e.side!==this.side&&e.n>30&&e.state==='ok'&&e.cls!=='gen'&&hyp(e.x-C.x,e.z-C.z)<70);const q=this.near(u,E,e=>e.state==='ok'&&e.cls!=='gen'&&e.cls!=='art');const free=!q||q.d>170;
    if(S.cross.owner===0&&u.engaged<=0&&a.cd<=0&&u.morale>45&&u.form!=='square'){const e=this.near({x:C.x,z:C.z},E,e=>e.state==='ok'&&e.cls==='inf');if(e&&e.d<75&&hyp(e.e.x-u.x,e.e.z-u.z)<85){S.cmd(u,{t:'attack',target:e.e.id,charge:true,run:true});a.cd=22;return}}
    if(lost&&free){const c=M.filter(m=>m.cls==='inf'&&m.form!=='garrison'&&(m.ai?.job==='line'||m.ai?.job==='line2')).sort((p,r)=>hyp(p.x-C.x,p.z-C.z)-hyp(r.x-C.x,r.z-C.z)).slice(0,3);if(c.includes(u)){if(hyp(u.x-C.x,u.z-C.z)>55){a.help=20;const e=this.near({x:C.x,z:C.z},E,e=>e.state==='ok'&&e.cls==='inf');if(u.form==='line'&&hyp(u.x-C.x,u.z-C.z)>90)S.cmd(u,{t:'form',form:'column'});this.go(u,C.x+34,C.z-14,e?Math.atan2(e.e.x-u.x,e.e.z-u.z):0,true)}return}}
    if(a.help>0){a.help--;if(u.form!=='line'&&q&&q.d<120)S.cmd(u,{t:'form',form:'line'});if(a.help===0){a.hx=u.x;a.hz=u.z}return}
    if(free&&T>200&&this.k>=1){const hot=E.filter(e=>e.cls==='inf'&&e.state==='ok'&&e.z<-150);if(hot.length>1&&!E.some(e=>e.cls!=='art'&&e.cls!=='gen'&&e.state==='ok'&&abs(e.x-a.hx)<150&&e.z<120)){const x=hot.reduce((s,e)=>s+e.x,0)/hot.length;if(abs(x-a.hx)>120){a.hx+=Math.sign(x-a.hx)*70;a.hz=S.w.ohainZ(a.hx)-34}}}}
   if(u.form!=='line'&&dh<30&&u.order.t==='hold')S.cmd(u,{t:'form',form:'line'});
   // 敌人逼近: 推进到山脊棱线射击
   const near=N&&N.e.z<-60&&abs(N.e.x-a.hx)<130;const px=a.hx,pz=near&&a.job!=='line2'?S.w.ohainZ(a.hx)-3+(a.job==='line2'?10:0):a.hz;if(u.order.t!=='attack'&&(!vis.length||vis[0].d>88)&&hyp(u.x-px,u.z-pz)>6)this.go(u,px,pz,0,near);
   if(vis.length&&vis[0].d<88&&u.order.t==='move'&&hyp(u.x-px,u.z-pz)<40)S.cmd(u,{t:'halt'});return}
  // 进攻
  if(a.job==='farm'){const F=S.farm;if(F.owner===0&&F.unit&&F.unit.side===0||F.unit===u){if(F.unit!==u){a.job='ridge';a.lane=a.lane<-100?-90:-40}return}if(T<15)return;const g=F.unit;if(g&&g.side!==0&&g.state==='ok'){const d=Math.max(abs(u.x+22)-30,abs(u.z+6)-34);if(u.order.t==='attack'&&u.charge)return;if(g.morale<52||g.n<g.n0*.62||T>300){S.cmd(u,{t:'attack',target:g.id,charge:true,run:true});a.cd=60;return}if(u.order.t!=='attack')S.cmd(u,{t:'attack',target:g.id});if(d<62&&u.form==='column')S.cmd(u,{t:'form',form:'line'})}else if(!F.unit)S.cmd(u,{t:'garrison',run:true});return}
  const start=a.job==='reserve'?95:28;if(T<start)return;
  if(a.job==='reserve'){const L=M.filter(m=>m.cls==='inf'&&m.ai?.job==='ridge');const down=S.units.filter(m=>m.side===0&&m.ai?.job==='ridge'&&m.state!=='ok').length;if(L.length&&down<1&&T<400){const z=L.reduce((s,m)=>s+m.z,0)/L.length+95;if(u.z-z>12)this.go(u,a.lane,z,PI,false);return}a.job='ridge'}
  if(vis.length&&vis[0].d<118&&vis[0].e.cls!=='gen'){const e=vis[0].e;if(u.form==='column'&&vis[0].d<112){S.cmd(u,{t:'halt'});S.cmd(u,{t:'form',form:'line'});u.want=Math.atan2(e.x-u.x,e.z-u.z);a.hold=0;return}if(u.form==='line'){a.hold=(a.hold||0)+1;if(u.order.t==='move')S.cmd(u,{t:'halt'});if(vis[0].d>92&&a.hold>8&&u.order.t==='hold'&&u.dis<1.2)S.cmd(u,{t:'attack',target:e.id});if(a.hold>75&&u.morale>50&&e.morale<62&&a.cd<=0){S.cmd(u,{t:'attack',target:e.id,charge:true,run:true});a.cd=30;a.hold=30}}return}
  a.hold=0;if(u.order.t==='attack')return;if(u.form==='line'&&!(N&&N.d<150))S.cmd(u,{t:'form',form:'column'});const cz=S.cross.owner===0?-265:-238;const tx=T>260&&a.lane<170?17+(u.id%3-1)*30:a.lane;this.go(u,tx,cz,PI,false)}
 cav(u,E,M,T){const S=this.s,a=u.ai,A=this.att;if(u.order.t==='attack'){const e=S.units[u.order.target];a.ct=(a.ct||0)+1;if(a.ct>38||u.fat>.8||hyp(e.x-a.hx,e.z-a.hz)>(A?620:330)||e.state==='rout'&&a.ct>14&&!A){a.ct=0;a.back=26;S.cmd(u,{t:'move',x:a.hx,z:a.hz,dir:a.hd,run:true})}return}
  if(a.back>0){a.back--;if(u.order.t==='hold')u.ai.back-=2;const c=this.near(u,E,e=>e.cls==='cav'&&e.state==='ok');if(!(c&&c.d<70))return}a.ct=0;if(u.fat>.55)return;
  let best=null,bs=30;for(const e of E){if(e.cls==='gen'||e.form==='garrison')continue;const d=hyp(e.x-u.x,e.z-u.z);if(d>(A?260:270))continue;if(e.form==='square'&&e.dis<2)continue;const fl=abs(wrap(Math.atan2(u.x-e.x,u.z-e.z)-e.dir));let s=(e.cls==='cav'?72:e.cls==='art'?80:30)+(100-e.morale)*.75+fl*16-d*.22+(e.form==='column'?14:0)+(e.form==='skirm'?26:0)+(e.state==='rout'?-12:0)+(e.engaged>0?16:0)+(e.fat*20);if(!A){if(e.z>-70&&e.cls!=='cav')continue;s+=18;if((S.cross.owner===0||S.cross.cap>3)&&hyp(e.x-17,e.z+250)<120)s+=48}else{if(e.cls==='inf'&&e.morale>62&&e.state==='ok'&&fl<1.2)s-=T>330?12:34;if(e.z<-200&&T<240&&e.cls!=='cav')continue}const pal=M.filter(m=>m!==u&&m.cls==='cav'&&m.order.target===e.id).length;s-=pal*22;if(s>bs){bs=s;best=e}}
  if(best){S.cmd(u,{t:'attack',target:best.id,charge:true,run:true});return}
  if(A){const L=M.filter(m=>m.cls==='inf'&&(a.hx<0&&T<300?m.ai?.job==='farm':m.ai?.job==='ridge'&&m.form!=='garrison'));if(L.length&&T>45){const z=Math.max(L.reduce((s,m)=>s+m.z,0)/L.length+62,-190);const x=a.hx<0?(T>300?-70+(u.id%2)*70:a.hx+50):Math.min(a.hx,330);if(abs(u.z-z)>25)this.go(u,x,z,PI,false)}}
  else if(hyp(u.x-a.hx,u.z-a.hz)>15&&u.order.t==='hold')this.go(u,a.hx,a.hz,a.hd,false)}
 art(u,E,M,T){const S=this.s,a=u.ai;const c=this.near(u,E,e=>e.state==='ok'&&e.cls!=='art');if(!this.att){if(c&&c.d<34&&u.engaged<=0&&a.cd<=0){}return}
  if(T>150&&!u.tgt&&u.order.t==='hold'){a.idle=(a.idle||0)+1;if(a.idle>45&&u.z>150){a.idle=0;S.cmd(u,{t:'move',x:u.x,z:u.z-60,dir:PI})}}else a.idle=0}
 gen(u,E,M,T){const L=M.filter(m=>m.cls==='inf'&&m.form!=='garrison');if(!L.length)return;const c=this.near(u,E,e=>e.state==='ok'&&e.cls!=='art');if(c&&c.d<70){this.go(u,u.x,u.z+(this.att?70:-60),this.att?PI:0,true);return}const w=L.slice().sort((p,q)=>p.morale-q.morale).slice(0,4);const x=w.reduce((s,m)=>s+m.x,0)/w.length,z=w.reduce((s,m)=>s+m.z,0)/w.length+(this.att?48:-34);if(hyp(x-u.x,z-u.z)>30)this.go(u,x,z,this.att?PI:0,hyp(x-u.x,z-u.z)>90)}
}
