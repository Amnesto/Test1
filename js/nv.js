// 海战总管：把规则、画面、界面、声音接到一起
import * as T from 'three';
import {U} from './gfx.js';
import {NavalSim,NDT,wrap,cl} from './nv_sim.js';
import {NavalView} from './nv_view.js';
import {TRAF} from './nv_data.js';
import {NUI} from './nv_ui.js';
import {NLIST} from './nv_snd.js';
import {loadCrew} from './nv_crew.js';
const {sin,cos,min,max,abs,hypot,PI,random:R,atan2,sqrt,exp}=Math,V3=T.Vector3,$=s=>document.querySelector(s);
const VT={1:1,5:1.35,10:1.6,20:1.9};
export class Naval{
 constructor(g){this.g=g;this.v=g.view;this.on=false;this.sel=new Set;this.q=[];this.auto=false}
 async start(side,diff='std',sc=TRAF){const g=this.g,v=this.v;$('#lt').textContent='舰队正在就位';$('#lb').style.width='2%';$('#load').hidden=false;document.body.className='play';await new Promise(r=>setTimeout(r,30));if(this.on)this.stop();
  const A=g.audio;if(!A.B.sea&&!A.raw.some(r=>r.k==='sea')){const m=max(...NLIST.map(l=>l.n)),was=A.q.length;for(let i=m-1;i>=0;i--)for(const l of NLIST)if(i<l.n)A.q.unshift(l);if(!was)A.gen()}
  this.side=side;this.diff=diff;this.sc=sc;this.sim=new NavalSim(sc,g.seed||(Date.now()&0xffff)|1);if(diff!=='std')for(const s of this.sim.ships)if(s.side!==side){const k=diff==='hard'?1.12:.86;s.sk0*=k;s.sk*=k;s.thr0*=k}
  for(const s of this.sim.ships)s.pl=s.side===side;await loadCrew(v,p=>$('#lb').style.width=(2+p*28|0)+'%');const nv=this.nv=new NavalView(v);for(const p of nv.build(this.sim)){$('#lb').style.width=(30+p*62|0)+'%';await new Promise(r=>setTimeout(r))}
  nv.enter();this.on=true;this.speed=10;this.paused=true;this.acc=0;this.q.length=0;this.sel.clear();this.auto=false;this.over=null;this.vt=0;this.fol=null;this.led={};this.did={};this.shots=[0,0];this.hits=[0,0];this.trk=[];this.nx={};
  const f=this.sim.flagN[side],c=v.c,to=side?this.sim.flagN[0]:this.sim.flagN[1],y=atan2(to.x-f.x,to.z-f.z)+(side?.42:-.35);Object.assign(c,{x:f.x,z:f.z,d:420,yaw:y,pitch:.20,tx:f.x,tz:f.z,td:230,tyaw:y,tp:.13,sh:0});
  this.ui??=new NUI(this);this.ui.begin();for(let i=0;i<20;i++)nv.wv.step(.7);nv.balls=[];nv.draw(.016,1,.016);$('#lb').style.width='100%';await new Promise(r=>setTimeout(r,30));$('#load').hidden=true;this.sel.add(f.id);this.follow(f);this.ui.sync();this.ui.tick(1)}
 stop(){if(!this.on)return;this.on=false;this.nv.leave();this.ui.end();for(const q of[...this.g.audio.lo.values()])this.g.audio.stop(q)}
 // 换画质后显卡资源全没了：重新搭一遍
 async rebuild(){const o=this.nv;o.on=false;const nv=this.nv=new NavalView(this.v);for(const p of nv.build(this.sim));nv.enter();nv.wv.t=o.wv.t;nv.balls=[]}
 follow(s){this.fol=s;const c=this.v.c;if(s){c.tx=s.x;c.tz=s.z;this.fx=s.x;this.fz=s.z}}
 pause(p){if(this.over)return;this.paused=p??!this.paused;this.ui.speed()}
 setSpeed(k){this.speed=k;this.paused=false;this.ui.speed()}
 faster(d){const L=[1,5,10,20],i=L.indexOf(this.speed)+d;if(L[i])this.setSpeed(L[i])}
 // 谁在最前面：沿这几条船的平均航向排
 ahead(S){const a=S.reduce((q,s)=>q+sin(s.h),0),b=S.reduce((q,s)=>q+cos(s.h),0);return[...S].sort((p,q)=>q.x*a+q.z*b-p.x*a-p.z*b)}
 // 同一队里的船按队里的次序走
 rank(S){const o=this.ui.gr.order(S.map(s=>s.id));return o&&o.map(i=>this.sim.ships[i])}
 ships(){return[...this.sel].map(i=>this.sim.ships[i]).filter(s=>this.sim.ok(s))}
 // ---------- 命令 ----------
 move(p,h){const S=this.ships();if(!S.length)return;this.did.move=1;const sim=this.sim;if(S.length===1){sim.order(S[0],{t:'move',x:p.x,z:p.z,h},1)}else{/* 几条船一起走：最靠前的领头，其余依次跟上 */const cx=S.reduce((a,s)=>a+s.x,0)/S.length,cz=S.reduce((a,s)=>a+s.z,0)/S.length,l=hypot(p.x-cx,p.z-cz)||1,ux=(p.x-cx)/l,uz=(p.z-cz)/l,L=this.rank(S)||S.sort((a,b)=>(b.x*ux+b.z*uz)-(a.x*ux+a.z*uz));L.forEach((s,i)=>sim.order(s,i?{t:'follow',lead:L[i-1].id,gap:215}:{t:'move',x:p.x,z:p.z,h},1))}this.mk={x:p.x,z:p.z,t:performance.now(),a:0};this.g.audio.play('pipe',S[0].x,S[0].z,.22,{ref:60,nd:1,bus:'mus',var:.02});this.ui.sync()}
 attack(T,bd){const S=this.ships();if(!S.length)return;this.did.atk=1;const sim=this.sim;S.sort((a,b)=>hypot(a.x-T.x,a.z-T.z)-hypot(b.x-T.x,b.z-T.z));const near=sim.ships.filter(e=>e.side===T.side&&e!==T&&sim.ok(e)&&e.k!=='frig'&&hypot(e.x-T.x,e.z-T.z)<900).sort((a,b)=>hypot(a.x-T.x,a.z-T.z)-hypot(b.x-T.x,b.z-T.z));S.forEach((s,i)=>{const e=i<3?T:near[(i-3)/2|0]||T;sim.order(s,{t:bd&&i<2?'board':'engage',T:e.id},1)});this.mk={x:T.x,z:T.z,t:performance.now(),a:1};this.mode=null;this.ui.sync()}
 cmd(k){const S=this.ships(),sim=this.sim;if(!S.length)return;this.did[k]=1;const cyc=(p,L)=>{const i=L.indexOf(S[0][p])+1,v=L[i%L.length];for(const s of S)s[p]=v};
  if(k==='free')for(const s of S)sim.order(s,{t:'free'},1);else if(k==='stop')for(const s of S)sim.order(s,{t:'stop'},1);else if(k==='flee')for(const s of S)sim.order(s,{t:'flee',h:this.side?brg_(265):brg_(28)},1);
  else if(k==='line'){const L=this.rank(S)||this.ahead(S);L.forEach((s,i)=>i&&sim.order(s,{t:'follow',lead:L[i-1].id,gap:205},1));if(S.length<2)this.ui.msg('多选几条船，它们会跟着领头的排成一列','')}
  else if(k==='board'){this.mode=this.mode==='board'?null:'board';if(this.mode)this.ui.msg('点一条敌舰，靠上去夺船','')}
  else if(k==='sail')cyc('so',[undefined,'full','battle']);else if(k==='fire')cyc('fp',['free','close','hold']);else if(k==='shot')cyc('shot',['auto','round','dbl','chain','grape']);else if(k==='aim')cyc('aim',this.sim.ships[0]&&S[0].aim==='mix'?['mix','hull','rig']:['hull','rig','mix']);this.ui.sync()}
 setAuto(v){this.auto=v;if(v)for(const s of this.sim.ships)if(s.side===this.side&&this.sim.ok(s)&&s.ord.pl)s.ord={t:'free'};this.ui.sync()}
 // ---------- 事件 ----------
 event(e){const sim=this.sim,S=sim.ships,A=this.g.audio;if(e.k==='fire')this.broadside(e);
  else if(e.k==='mus'){const a=S[e.s],b=S[e.T],c=this.v.cam.position,o=this.nv.sh[e.s];o.mus=this.vt+9;o.mT=e.T;if(hypot(a.x-c.x,a.z-c.z)<420&&this.q.length<900)for(let i=0;i<4;i++)this.at_(R()*1.2,()=>this.musket(a,b))}
  else if(e.k==='msg')this.ui.event(e);
  else if(e.k==='mast'){const s=S[e.u];A.play('crack',s.x,s.z,1.1,{ref:70,pri:1,y:20});this.puff(s,e.i)}
  else if(e.k==='splash'){const s=S[e.u],o=this.nv.sh[e.u];for(let i=0;i<8;i++){const q=(i/8-.2)*s.c.H*.7,p=this.nv.at(o,-e.dir*(s.c.B*.5+3+q*.7),0,0);this.column(p.x+R()*4,p.z+R()*4,.7)}}
  else if(e.k==='crash'){const a=S[e.a],b=S[e.b];A.play('smash',(a.x+b.x)/2,(a.z+b.z)/2,.9,{ref:50,pri:1,rate:.6});A.play('creak',a.x,a.z,.8,{ref:40,pri:1,t:.2})}
  else if(e.k==='board'){const s=S[e.s];A.play(s.nat==='fr'?'vive':'hurrah',s.x,s.z,.8,{ref:50,pri:1,bus:'vox'})}
  else if(e.k==='strike'){const w=this.nv.sh[e.by];if(w)w.chr=this.vt+9;const b=S[e.by];if(b)for(const t of[.6,3.0])A.play(b.nat==='gb'?'hurrah':b.nat==='fr'?'vive':'roar',b.x,b.z,.8,{ref:60,pri:1,t,bus:'vox',var:.05})}
  else if(e.k==='boom')this.boom(S[e.u]);
  else if(e.k==='over'){this.over=sim.over;setTimeout(()=>{if(this.on&&this.over)this.ui.result()},2600)}}
 at_(d,f){this.q.push({t:this.vt+d,f})}
 // 舷侧齐射：从头到尾一门接一门
 broadside(e){const sim=this.sim,s=sim.ships[e.s],Tg=sim.ships[e.T],o=this.nv.sh[e.s];if(e.row>=s.c.d)(o.ft??={})[e.sd]=this.vt;const t=this.nv.sh[e.T],n=e.out.length;this.shots[s.side]+=n;const up=e.row>=s.c.d;const L=(o.G.gm??={})[e.sd+'|'+(up?'u':e.row)]??=o.G.guns.filter(g=>(g.side>0?0:1)===e.sd&&(up?g.row>=s.c.d:g.row===e.row));for(const q of e.out)if(q.hit)this.hits[s.side]++;if(!L.length)return;const cp=this.v.cam.position,dc=hypot(s.x-cp.x,s.z-cp.z,cp.y),far=dc>900,step=this.q.length>700?3:far&&this.v.qn==='low'?2:1,rip=1.1+R()*1.6;
  for(let i=0;i<n;i+=step){const g=L[i*L.length/n|0],d=(1-i/n)*rip+R()*.35;this.at_(d,()=>{if(s.gone||!o.m)return;const p=this.nv.gun(o,g,e.car?.9:1.5),q=e.out[i],w=e.w>30?1.2:e.w>15?1:.75;this.muzzle(p,atan2(t.x-p.x,t.z-p.z),o,g,w,dc);const fl=min(1.4,.06+e.r/430);let X,Y,Z;const cT=Tg.c;if(q.hit===1){const h=this.nv.at(t,(e.tsd?-1:1)*cT.B*.49,.6+q.q*(cT.d*2.1+1),q.z*cT.L);X=h.x;Y=h.y;Z=h.z}else if(q.hit===2){const h=this.nv.at(t,(R()-.5)*cT.B,cT.H*(.2+.55*q.q),q.z*cT.L);X=h.x;Y=h.y;Z=h.z}else{const a=(R()-.5)*cT.L*1.6,k=R()<.5?-.12:.10+R()*.5;X=t.x+(t.x-p.x)*k+cos(s.h)*0+sin(s.h)*a;Z=t.z+(t.z-p.z)*k+cos(s.h)*a;Y=0}
    if(dc<700&&this.trk.length<60&&this.speed<=10)this.trk.push({x0:p.x,y0:p.y,z0:p.z,x1:X,y1:Y,z1:Z,t:this.vt,T:fl,h:e.r*.004});this.at_(fl,()=>this.hit(q.hit,X,Y,Z,t,e))})}
  // 声音：近处听得出一门门，远处滚成一片
  const A=this.g.audio,near=cl((420-dc)/260,0,1),W=n/14;if(near>0){const m=min(5,2+n/5|0);for(let i=0;i<m;i++)A.play('can',s.x,s.z,1.0*sqrt(near)*sqrt(W),{ref:70,pri:i<2,t:i/m*rip+R()*.2,rate:e.w>30?.72:e.w>15?.85:1.05,y:4,wet:.6,var:.16})}if(near<1&&!(this.nx.br>A.c?.currentTime)){this.nx.br=(A.c?.currentTime||0)+.16;A.play('broad',s.x,s.z,1.05*sqrt(1-near)*min(1.4,sqrt(W)),{ref:260,pri:1,rate:e.w>30?.85:1.05,y:4,wet:.8})}if(dc<130)this.v.c.sh=min(.9,this.v.c.sh+.12*W)}
 muzzle(p,d,o,g,w,dc){const F=this.v.fx,t=U.uTime.value,s=sin(d),c=cos(d);F.flash(p.x+s*.8,p.y,p.z+c*.8,d,3.6*w,dc>800?30:24);const low=this.v.qn==='low',k=R();if(dc>650){/* 远处：几门炮合成一大团，省着用 */if(R()<(low?.22:.36))F.add(p.x+s*3,p.y+1,p.z+c*3,s*(9+k*15),.7+R()*1.2,c*(9+k*15),46+R()*40,3*w,(15+R()*8)*w,0,.50+.16*R(),t);return}if(!low||dc<400)F.add(p.x+s*1.5,p.y,p.z+c*1.5,s*(24+R()*10),.4+R()*1.2,c*(24+R()*10),3.5+R()*3,.5*w,3.4*w+R(),0,.80,t);F.add(p.x+s*1.2,p.y,p.z+c*1.2,s*(9+k*15),.5+R()*1.1,c*(9+k*15),38+R()*34,1.0*w,(8+R()*4.6)*w,0,.52+.18*R(),t);if(!low&&dc<900)F.add(p.x+s*2,p.y,p.z+c*2,s*(16+R()*10)+(R()-.5)*3,.8+R(),c*(16+R()*10)+(R()-.5)*3,22+R()*22,.8*w,(5.4+R()*2.6)*w,0,.46,t)}
 musket(a,b){const o=this.nv.sh[a.id],t=this.nv.sh[b.id];if(!o.m||a.gone)return;const top=o.cn||R()<.4,i=R()*3|0,m=a.mast[i];const p=top&&!m.gone?this.nv.at(o,(R()-.5)*3,o.G.M[i].cap*.92,o.G.M[i].z):this.nv.at(o,(R()-.5)*a.c.B*.8,o.G.F.qQ+2,(R()-.5)*a.c.L*.7);this.v.fx.musket(p.x,p.y,p.z,atan2(t.x-p.x,t.z-p.z),U.uTime.value,true);if(R()<.4)this.g.audio.play('mus',p.x,p.z,.5,{ref:22,y:p.y,var:.2})}
 column(x,z,k=1){const F=this.v.fx,t=U.uTime.value,y=this.nv.wv.y(x,z,5);for(let i=0;i<5;i++)F.add(x+(R()-.5)*.7*k,y,z+(R()-.5)*.7*k,(R()-.5)*1.6,(7+R()*8)*k,(R()-.5)*1.6,1.7+R()*1.5,.35*k,(1.1+R()*.9)*k,6,.62,t);F.add(x,y+.4,z,0,1.4,0,3.4,.8*k,3.2*k,2,.0,t)}
 hit(k,X,Y,Z,o,e){const F=this.v.fx,t=U.uTime.value,A=this.g.audio,cp=this.v.cam.position,d=hypot(X-cp.x,Z-cp.z);if(!k){if(d<2400)this.column(X,Z,e.w>30?1.15:.85);if(d<260&&R()<.5)A.play('splash',X,Z,.5,{ref:26,y:0});return}if(k===2){if(d<500&&R()<.35)A.play('smash',X,Z,.25,{ref:26,y:Y,rate:1.6});if(d<700)for(let i=0;i<3;i++)F.add(X,Y,Z,(R()-.5)*5,R()*3,(R()-.5)*5,1.3+R(),.06,.12,1,.9,t);return}
  if(d<1200){const a=atan2(X-o.x,Z-o.z);for(let i=0;i<(d<350?7:2);i++)F.add(X,Y,Z,sin(a)*(2+R()*6)+(R()-.5)*4,1+R()*5,cos(a)*(2+R()*6)+(R()-.5)*4,1.1+R()*.9,.05+R()*.10,.10+R()*.16,1,1,t);F.add(X,Y,Z,sin(a)*2,.5,cos(a)*2,2.4+R()*2,.4,2.0,4,.30,t)}if(d<420&&R()<.4)A.play('smash',X,Z,.6,{ref:30,y:Y,var:.25})}
 puff(s,i){const o=this.nv.sh[s.id];if(!o.m)return;const p=this.nv.at(o,0,o.G.M[i].stump+2,o.G.M[i].z),F=this.v.fx,t=U.uTime.value;for(let j=0;j<14;j++)F.add(p.x,p.y,p.z,(R()-.5)*9,2+R()*7,(R()-.5)*9,1.5+R(),.08,.22,1,1,t)}
 boom(s){const F=this.v.fx,t=U.uTime.value,A=this.g.audio,x=s.x,z=s.z;A.play('broad',x,z,2.2,{ref:900,pri:1,rate:.42,y:10,nd:0});A.play('shell',x,z,2.4,{ref:300,pri:1,rate:.45,y:10});for(let j=0;j<5;j++)this.at_(j*.07,()=>{for(let i=0;i<26;i++)F.flash(x+(R()-.5)*30,4+R()*30,z+(R()-.5)*30,R()*6.28,9+R()*14,40,R()*2)});for(let i=0;i<70;i++){const a=R()*6.28,v=R()*18;F.add(x+cos(a)*6,4+R()*14,z+sin(a)*6,cos(a)*v,10+R()*46,sin(a)*v,30+R()*36,5+R()*4,18+R()*16,i%3?4:0,.75,t)}for(let i=0;i<120;i++){const a=R()*6.28,v=6+R()*34;F.add(x,8,z,cos(a)*v,12+R()*34,sin(a)*v,4+R()*4,.2,.5+R()*.8,1,1,t)}for(let i=0;i<30;i++)this.at_(2+R()*5,()=>this.column(x+(R()-.5)*170,z+(R()-.5)*170,1.2));const d=hypot(x-this.v.cam.position.x,z-this.v.cam.position.z);this.v.c.sh=max(this.v.c.sh,min(3,700/max(120,d)))}
 // 着火的船
 burn(dt){const F=this.v.fx,t=U.uTime.value;for(const s of this.sim.ships){if(s.gone||s.fire<=0)continue;const o=this.nv.sh[s.id];if(!o.m)continue;const k=min(1,s.fire),n=(2+k*16)*dt;let m=n+R()|0;while(m-->0){const p=this.nv.at(o,(R()-.5)*s.c.B*.6,o.G.F.qQ+R()*2+k*R()*14,(R()-.5)*s.c.L*.5*(.3+k));F.flash(p.x,p.y,p.z,R()*6.28,2.5+k*5*R(),14,1.6);if(R()<.55)F.add(p.x,p.y+1,p.z,(R()-.5)*2,3+R()*4,(R()-.5)*2,16+R()*14,1.2,5+k*6,4,.40+.3*k,t)}if(R()<.2)this.g.audio.loop('fire'+s.id,'fire',s.x,s.z,1.1*k+.2,1,{ref:46})}}
 frame(dt,raw){const g=this.g,sim=this.sim,run=!this.paused&&!this.ui.block,sp=this.over?1:this.speed;this.ui.keys(dt);if(run){this.acc+=dt*sp;let n=0;while(this.acc>=NDT&&n<14){sim.step();this.acc-=NDT;n++;for(const e of sim.ev)this.event(e);sim.ev.length=0;for(const s of sim.ships)if(s.so&&s.pl&&sim.ok(s)&&!s.lock.length){if(s.so==='full'&&s.sail==='battle')s.sail='full';else if(s.so==='battle'&&(s.sail==='full'||s.sail==='stun'))s.sail='battle'}}if(n>=14)this.acc=0}
  const vt=run?dt*(VT[sp]||1.5):0;this.vt+=vt;if(vt&&this.q.length){const Q=this.q;let j=0;for(let i=0;i<Q.length;i++){const e=Q[i];if(e.t<=this.vt)e.f();else Q[j++]=e}/* 执行过程中新加进来的也要留下 */Q.length=j}
  if(vt)this.burn(vt);const al=min(1,this.acc/NDT),c=this.v.c;if(this.fol){const s=this.fol;if(s.gone||s.fled)this.fol=null;else{const x=s.px+(s.x-s.px)*al,z=s.pz+(s.z-s.pz)*al;c.tx+=x-this.fx;c.tz+=z-this.fz;c.x+=x-this.fx;c.z+=z-this.fz;this.fx=x;this.fz=z}}
  const B=this.nv.balls;B.length=0;this.trk=this.trk.filter(q=>{const u=(this.vt-q.t)/q.T;if(u>1)return false;const x=q.x0+(q.x1-q.x0)*u,y=q.y0+(q.y1-q.y0)*u+q.h*4*u*(1-u),z=q.z0+(q.z1-q.z0)*u;B.push({x,y,z,px:x,py:y,pz:z});return true});
  if(this.nv.cr)this.nv.cr.nav=this.vt;this.nv.draw(dt,al,vt);for(const o of this.nv.sh)if(o.shot){for(const m of o.shot){this.v.fx.musket(m.X+sin(m.dd)*.3,m.Y+1.42,m.Z+cos(m.dd)*.3,m.dd,U.uTime.value);if(R()<.5&&o.dist<260)this.g.audio.play('mus',m.X,m.Z,.5,{ref:22,y:m.Y,var:.2})}o.shot=null}this.ui.draw(dt);this.sound(dt,run);if(raw>0&&raw<400&&!document.hidden)g.pace(raw)}
 sound(dt,run){const A=this.g.audio,C=A.c;if(!C||!A.on)return;A.fr=(A.fr||0)+1;const p=this.v.cam.position,t=C.currentTime;if(A.wg)A.wg.gain.setTargetAtTime(.02+min(.06,p.y*.0003),t,.6);A.loop('sea','sea',p.x,p.z-1,.75/(1+p.y/160),1,{ref:300,bus:'amb'});if(run){const N=this.nr;if(!(this.nx.nr>t)){this.nx.nr=t+.4;this.nr=this.sim.ships.filter(s=>!s.gone&&!s.fled).map(s=>[hypot(s.x-p.x,s.z-p.z,p.y),s]).sort((a,b)=>a[0]-b[0]).slice(0,2).filter(a=>a[0]<170)}for(const[d,s]of this.nr||[]){A.loop('w'+s.id,'wash',s.x,s.z,.30+min(.6,s.v*.4),1,{ref:26});if(!(this.nx['c'+s.id]>t)){this.nx['c'+s.id]=t+1.8+R()*5;A.play('creak',s.x,s.z,.30,{ref:22,y:6,var:.4,nd:1})}}}
  for(const[k,q]of A.lo)if(q.on!==A.fr&&(A.fr-q.on)>(k.startsWith('fire')?30:3))A.stop(q)}
}
const brg_=b=>PI-b*PI/180;
