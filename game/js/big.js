// 战象与战车的规则：一头、一辆都有自己的耐力，撞人、踩人、受惊、冲穿敌阵。挂在 Sim 上，由 sim.js 调用
// KIND 字段：big:'ele'|'ch' · hp 能挨几下 · scy 刀轮 · crew 车/塔上能打的人 · nsh 一轮放几支 · rel 抬手到出手的秒数 · chis 驭手带凿子
import {A,DT} from './sim.js';import {V_} from './tac.js';
const PI=Math.PI,TAU=PI*2,{abs,min,max,sin,cos,atan2,hypot:hyp}=Math,wrap=a=>{a%=TAU;return a>PI?a-TAU:a<-PI?a+TAU:a},clamp=(x,a,b)=>x<a?a:x>b?b:x;
export const BR={ele:1.7,ch:1.6};// 从中心到身侧的距离
export const BIG={
 // 踩踏、刀轮打在什么队形上：散开的躲得掉，站稳的老兵会让开通道，挤成一团的最惨
 lanes(e){if(e.state!=='ok')return 1.25;const f=e.form;if(f==='skirm')return .22;if(f==='column')return 1.25;if(f==='square')return 1.3;if(e.big||e.hs)return .8;return f==='line'&&e.still>2.5&&!(e.engaged>1.5)&&e.k.mor>=90&&e.morale>52&&e.dis<1.6?.45:1},
 // 马怕象：自家没养过象的骑兵和战车，靠近了就慌，更不肯往象身上冲
 fearful(e){return e.hs&&e.big!=='ele'&&!(this.eles??=[0,1].map(s=>this.units.some(u=>u.side===s&&u.big==='ele')))[e.side]},
 fear(u){for(const q of this.near[u.id]){const e=q.e;if(!this.fearful(e)||e.state!=='ok')continue;const g=q.d-min(u.hw,20)-min(e.hw,14)*.6;if(g>26)continue;this.dm(e,'ele',g<8?2.4:1.2);if(e.charge&&U_(this,e)===u&&g<14){this.dm(e,'ele',5);const a=atan2(e.x-u.x,e.z-u.z)+(this.r()-.5)*.8;e.charge=false;e.shocked=null;e.order={t:'move',x:clamp(e.x+sin(a)*110,-590,590),z:clamp(e.z+cos(a)*110,-600,600),dir:wrap(a+PI)};e.run=true;this.tac?this.path(e):e.path=[[e.order.x,e.order.z]];this.say({k:'msg',side:e.side,s:`${e.name} 的马闻见象味，死活不肯上前，冲不动`,good:u.side,u:e.id})}}},
 // 挨一下。返回 true 才算倒下
 wound(j,i,by,how,u){const K=u.k,a=i>=0?this.units[this.un[i]]:null;let d=how==='c'?99:how==='m'?1.5:how==='k'?99:1;
  if(a?.big==='ele'&&how!=='a')d=3.4;else if(how==='a'&&(by?.k?.jn||by?.k?.pil||a?.k.jn))d=1.6;else if(how==='x'&&a?.pk)d=1.3;
  this.hp[j]-=d;const f=1-this.hp[j]/K.hp;if(this.hp[j]<=0)return true;u.recent+=.4;if(this.alive[j]===1){this.dm(u,how==='a'?'cas':'melee',d*36/(u.n0*K.hp));this.say({k:'hurt',i:j,how});
   // 伤重的象会发狂，不分敌我乱踩；中投枪最容易受惊
   if(u.big==='ele'&&f>.38&&this.r()<d*(how==='a'?.085:.05)*f*(1.35-u.morale/130))this.amok(j,u,i)}return false},
 amok(j,u,i=-1){if(this.alive[j]!==1)return;this.alive[j]=2;u.n--;u.needForm=true;this.mt[j]=this.t;const x=this.x[j],z=this.z[j];
  // 从疼的方向转身跑开：多半正好冲着自己人
  let a=i>=0?atan2(x-this.x[i],z-this.z[i]):this.dir[j]+PI;const h=this.sc.sides[u.side].home>0?0:PI;a+=wrap(h-a)*(.25+.5*this.r());this.mh[j]=wrap(a+(this.r()-.5)*1.1);this.dm(u,'mad',22/u.n0*2.2);this.say({k:'mad',i:j});if(!(this.t-u.mdT<6)){u.mdT=this.t;this.say({k:'msg',side:u.side,s:`${u.name} 有战象受惊发狂，不分敌我乱冲`,good:1-u.side,u:u.id,big:1})}
  if(u.n<1&&u.state!=='gone'){u.state='gone';this.say({k:'msg',side:u.side,s:`${u.name} 全部失控`,good:1-u.side,u:u.id})}},
 // 发狂的象倒下：早就不算在队里，只清掉它自己
 fell(j,by){const u=this.units[this.un[j]];this.alive[j]=0;this.st[j]=A.dead;this.t0[j]=this.t;this.fall[j]=0;if(by&&by.side!==u.side){by.kills++;this.kills[by.side]++}},
 // 驭手、弓手在上面放箭：抬手到出手有固定的节拍，动作那边照着 bs 对
 bigShots(u){const K=u.k,t=this.t,E=u.big==='ele',can=!!u.tgt&&u.tgt.n>0&&u.state==='ok'&&!u.spent&&(E?u.speed<2.3&&u.engaged<=0&&!(u.charge&&u.speed>1.8):!u.charge&&u.engaged<=0);u.canFire=can;
  for(let i=u.o;i<u.o+u.n0;i++){if(this.alive[i]!==1||!can){this.bs[i]=0;continue}if(!this.bs[i]){this.bs[i]=t+K.rel+this.rnd[i]*K.reload*.8;continue}if(t>=this.bs[i]){this.bs[i]+=K.reload;for(let q=0;q<(K.nsh||1)&&!u.spent;q++)this.shoot(u,i)}}},
 // 骑手与车组不用转身就能打的范围
 // ---------- 走位 ----------
 moveBig(u,us,close){const{x,z,dir,v,alive,rnd,bt,bh,bg,mo}=this,U=this.units,t=this.t,E=u.big==='ele',K=u.k,rout=u.state==='rout',scy=!!K.scy,hz=this.sc.sides[u.side].home>0?0:PI,S=u.slots,c=cos(u.dir),s=sin(u.dir),ord=u.order.t==='attack'?U[u.order.target]:null,chg=u.charge&&!!ord&&!rout,G=this.GW;let eng=0,dis=0,m=0;
  const W=E?1.3:scy?2.35:1.25,F=E?3.0:3.3,vm=(E?(rout?4.3:chg?5.1:u.run?3.1:1.7):(rout?7.4:chg?9.4:u.run?6.6:2.4))*(K.spd||1)*(1-.3*u.fat);
  for(let i=u.o;i<u.o+u.n0;i++){const al=alive[i];if(!al)continue;const mad=al===2,rn=rnd[i],any=mad||rout,X=x[i],Z=z[i];let hd=dir[i],q=0,td=u.dir,V=v[i],f=-1,nr=0,dS=9;
   if(!mad)m++;
   if(any&&(abs(Z)>640||abs(X)>640)){alive[i]=0;this.st[i]=99;if(!mad){u.n--;u.fled=(u.fled||0)+1}continue}
   if(close||any){if((this.tick+i)%2===0||this.foe[i]>=0&&!alive[this.foe[i]])this.foe[i]=this.foeNear(i,E?(chg||mad?11.5:7):chg?7:4.4,u.side);f=this.foe[i]}else this.foe[i]=-1;
   // ---- 往哪走 ----
   if(mad){const a=t-this.mt[i];this.mh[i]=wrap(this.mh[i]+sin(t*.8+rn*60)*.055);if(a>34){const e=abs(X)>abs(Z)?(X>0?PI/2:-PI/2):(Z>0?0:PI);this.mh[i]=wrap(this.mh[i]+clamp(wrap(e-this.mh[i]),-.04,.04))}hd=this.mh[i];q=a>34?3:4.6;
    // 哈斯德鲁巴的办法：驭手随身带着木槌和凿子，象一发狂踩向自己人就从颈后钉下去
    if(K.chis&&a>5&&this.r()<.012&&this.friend(i,16,u.side)){this.say({k:'msg',side:u.side,s:`${u.name} 的驭手钉死了发狂的战象`,good:u.side,u:u.id});this.kill(i,-1,{side:1-u.side,x:X,z:Z,kills:0},'k');continue}}
   else if(rout){hd=(this.tac?this.home(X,Z,this.sc.sides[u.side].home):hz)+(rn-.5)*.9+sin(t*.4+rn*50)*.28;q=vm*(this.spd[i]||1)}
   else{const p=S[this.slot[i]]||S[0],a=p[0]+this.jx[i]*(E?1.3:.8),b=p[1]+this.jz[i]*(E?1.8:1.4),dx=u.x+c*a+s*b-X,dz=u.z-s*a+c*b-Z,d=hyp(dx,dz),ef=dx*sin(dir[i])+dz*cos(dir[i]);dis+=min(9,d);nr=!chg&&d<15;dS=d;
    let fd=99,fa=0;if(f>=0){const ex=x[f]-X,ez=z[f]-Z,e=U[this.un[f]];fa=wrap(atan2(ex,ez)-dir[i]);fd=hyp(ex,ez)-(e.big?BR[e.big]*.6:0)}
    if(E&&f>=0&&(chg||u.engaged>0||fd<5)&&fd<11.5&&abs(fa)<(chg?1.5:1.15)&&(chg||fd<6)){hd=dir[i]+fa;q=fd>4?(chg?vm:min(vm,1.6)):chg?.7:0;if(fd<5.2)eng++}
    else if(chg){// 冲锋：盯着自己的那条线一直往前，落后就加鞭
     const L=E?6:16,tx=dx+s*L,tz=dz+c*L;hd=atan2(tx,tz);q=clamp(us+(dx*s+dz*c)*.4,0,vm);if(d>14)hd=atan2(dx+s*4,dz+c*4)}
    else if(us>.25){const g=.35,ux=u.wx+dx*g,uz=u.wz+dz*g,k=(ux*u.wx+uz*u.wz)/us;if(k<us*.25&&d<9){hd=atan2(u.wx,u.wz);q=max(0,k)}else{hd=atan2(ux,uz);q=min(max(vm,us*1.2),hyp(ux,uz))}}
    else if(d>(mo[i]?1.1:E?2.6:3.2)&&!(d<(E?8:5)&&ef<.5&&abs(wrap(td-dir[i]))<.7&&!mo[i]&&u.still>1)){hd=atan2(dx,dz);q=min(max(vm,E?1.7:2.4),max(.9,d*.45))}
    if(this.tac&&d>3.2&&eng===0&&this.via(u,i,X,Z,X+dx,Z+dz)){const w=V_();hd=atan2(w[0]-X,w[1]-Z);q=min(vm,max(q,E?1.7:3))}
    if(this.dl[i]>t&&V<.3)q=0}
   // ---- 身前身后有谁：该躲的躲，该撞的撞 ----
   let crowd=0,sx=0,sz=0;const cs=cos(dir[i]),sn=sin(dir[i]),mv=V>.7,fx=X+sn*1.4,fz=Z+cs*1.4,RR=mv?5.6:3.4,a0=(fx-RR+720)>>2,a1=(fx+RR+720)>>2,b0=(fz-RR+720)>>2,b1=(fz+RR+720)>>2,kr=(E?.62:scy?.78:.62)*V*DT/(F+1.2)*(E?1:clamp((V-1.5)/4,0,1.15));let hitN=0;
   if(mv||close||any)for(let bb=max(0,b0);bb<=min(G-1,b1);bb++)for(let aa=max(0,a0);aa<=min(G-1,a1);aa++)for(let j=this.head[bb*G+aa];j>=0;j=this.next[j]){if(j===i||!alive[j])continue;const ex=x[j]-X,ez=z[j]-Z,fw=ex*sn+ez*cs,la=ex*cs-ez*sn,e=U[this.un[j]],foe=e.side!==u.side||mad;
     if(e.big){const r=hyp(ex,ez)||.1,R=(BR[u.big]+BR[e.big])*1.12;if(r<R){const k=(R-r)/r*.22;sx-=ex*k;sz-=ez*k;if(foe&&fw>0)crowd+=5;if(!foe&&fw>1&&V>1)q=min(q,max(.6,v[j]*.95))}else if(foe&&e.side!==u.side&&fw>0&&fw<5.2&&abs(la)<2.4)crowd+=4;continue}
     if(e.form==='garrison')continue;
     if(fw>-1.4&&fw<F&&abs(la)<W&&mv){if(foe||any){if(this.r()<kr*this.lanes(e)*(foe?1:.55)*(e.hs?.6:1)*(e.pk&&foe&&e.state==='ok'&&e.dis<1.6&&abs(wrap(dir[i]+PI-e.dir))<1?.35:1)&&(foe&&e.side!==u.side||mad||this.r()<.75)){const own=e.side===u.side;this.kill(j,i,own?{side:1-u.side,x:X,z:Z,kills:0}:u,'t');V=max(.5,V-(E?.10:scy?.22:.30));hitN++;continue}}}
     if(foe&&e.side!==u.side&&fw>F-1.2&&fw<F+2.6&&abs(la)<W+.3)crowd+=e.hs?2:1;
     // 让路：离得近的往两边闪开
     if(mv&&fw>-1.6&&fw<F+1.2+V*.42&&abs(la)<(E?1.9:1.8)+.5&&!(e.pk&&foe&&e.engaged>0)){if(this.dg[j]<t||V>3){const w=la===0?(rnd[j]<.5?1:-1):la>0?1:-1;this.dh[j]=wrap(dir[i]+w*(1.05+.35*rnd[j]));this.dg[j]=t+.35+.3*rnd[j]}e.nmv=t+1.5}}
   if(!mad&&hitN)eng=max(eng,1);
   // 刀轮只有头一冲厉害：每割倒一个，马和车轴也跟着遭殃
   if(scy&&hitN&&(this.hp[i]-=.34*hitN)<=0){this.kill(i,-1,{side:1-u.side,x:X+sn*2,z:Z+cs*2,kills:0},'k');continue}
   // 枪阵正面：象和马都不肯往枪尖上撞，只能在前面打转
   if(crowd&&!E){q*=1/(1+crowd*(scy?.10:.16));if(!rout&&crowd>1)eng++}else if(crowd)q*=1/(1+crowd*.13);
   if(E&&!any&&f>=0){const e=U[this.un[f]];if(e.pk&&e.state==='ok'&&e.dis<1.8&&e.morale>34&&abs(wrap(dir[i]+PI-e.dir))<1.05&&hyp(x[f]-X,z[f]-Z)<5.6)q=min(q,.25)}
   // ---- 象牙、鼻子、前脚；车上的长戟与投枪 ----
   if(E){if(bh[i]>0&&t>=bh[i]){bh[i]=0;const st=bg[i]===2,hx=X+sn*(st?2.1:3.1),hz_=Z+cs*(st?2.1:3.1);let n=0;for(let k=0;k<(st?2:3);k++){const j=this.at(hx,hz_,st?1.7:2.1,mad?-1:u.side,i);if(j<0)break;const e=U[this.un[j]];if(this.r()<(e.big?.85:.80)*max(.35,e.form==='skirm'?.4:1)*(e.pk&&!any?.45:1)/(.6+.4*e.k.def)){this.kill(j,i,e.side===u.side?{side:1-u.side,x:X,z:Z,kills:0}:u,'x');n++}else if(e.big)break;if(e.big)break}if(n)this.say({k:'gore',i})}
     if(t>=bt[i]&&!(V>2.6)){let j=f;if(mad&&(this.tick+i)%5===0)j=this.at(X+sn*2.8,Z+cs*2.8,2.3,-1,i);if(j>=0&&alive[j]){const ex=x[j]-X,ez=z[j]-Z,a=wrap(atan2(ex,ez)-dir[i]),r=hyp(ex,ez);if(r<(U[this.un[j]].big?6:4.7)&&abs(a)<1){bg[i]=r<3.1&&rn*7.7%1+this.r()>1?2:a>0?0:1;this.t0[i]=t;bh[i]=t+(bg[i]===2?.8:.55);bt[i]=t+(bg[i]===2?2.1:1.75)+this.r()*.9;this.set(i,A.melee);this.t0[i]=t}}}}
   // 背塔、车厢里的人居高临下，够得着就捅
   if(K.crew&&!any&&(close)&&(this.sw[i]-=DT)<=0){this.sw[i]=1.1+this.r()*.8;const j=this.at(X,Z,E?4.6:3.4,u.side);if(j>=0){eng++;if(this.r()<K.crew/U[this.un[j]].k.def)this.kill(j,i,u,'x')}}
   // ---- 转向、加减速：象慢吞吞原地拧，马车得兜圈子。快挨上旁边的就偏开一点、收一收步子，不横着滑 ----
   const pl=sx*cs-sz*sn,pf=clamp(sx*sn+sz*cs,-.08,.08),pa=clamp(pl,-.025,.025);if(q>.3&&pl)hd=wrap(hd+clamp(pl*2.6,-.6,.6));
   if(q<.05&&!any){const da=wrap(td-dir[i]);if(V<.35&&abs(da)>(mo[i]?.05:.22)){dir[i]=wrap(dir[i]+clamp(da*.5,-(E?.55:.42)*DT,(E?.55:.42)*DT));this.tw[i]=t}else if(V>=.35)dir[i]=wrap(dir[i]+clamp(da*.2,-.3*DT,.3*DT))}
   else{const da=wrap(hd-dir[i]),om=(E?(V<.6?.75:V<3?.85:.55):.38+min(.62,V*.13))*DT;dir[i]=wrap(dir[i]+clamp(da*.5,-om,om));const ad=abs(da);if(E){if(ad>.9)q=min(q,ad>1.8?.35:1.1)}else if(ad>.6)q=min(max(q,1.1),ad>1.5?nr?1.2:2.2:nr?2.4:4.5);if(!E&&nr&&ad>.3&&!any){/* 位置落在回转圈里面：收住马小步拐，不然会绕着它打转 */const r=min(6,dS/(2*(ad>1.57?1:sin(ad))));q=min(q,max(.32,r*.38/(1-.13*r)*.85))}}
   const up=(E?1.2:1.9)*DT,dn=(E?2.4:crowd?3.4:2.8)*DT;V+=clamp(q-V,-dn,up);if(q===0&&V<.15)V=0;
   let nx=X+sin(dir[i])*(V*DT+pf)+cs*pa,nz=Z+cos(dir[i])*(V*DT+pf)-sn*pa;if(this.tac){const h=this.keep(X,Z,nx,nz,E?1.7:1.9);this.fence(X,Z,this.KX,this.KZ,2.5);nx=this.KX;nz=this.KZ;if(h===1)V*=.6;if(h&&mad)this.mh[i]=wrap(this.mh[i]+.14)}const R=this.tac?{x0:9e3,x1:9e3,z0:0,z1:0}:this.farmRect;if(nx>R.x0-2.5&&nx<R.x1+2.5&&nz>R.z0-2.5&&nz<R.z1+2.5){const w=[nx-R.x0+2.5,R.x1+2.5-nx,nz-R.z0+2.5,R.z1+2.5-nz],k=w.indexOf(min(...w));if(k===0)nx=R.x0-2.5;else if(k===1)nx=R.x1+2.5;else if(k===2)nz=R.z0-2.5;else nz=R.z1+2.5;if(mad)this.mh[i]=wrap(this.mh[i]+.12)}
   x[i]=nx;z[i]=nz;v[i]=V;mo[i]=V>.25?1:0;
   if(!(this.st[i]===A.melee&&t<this.t0[i]+(bg[i]===2?1.9:1.65)))this.set(i,V>.25?A.march:u.engaged>0?A.guard:A.idle)}
  if(u.n<1){if(u.state==='ok'||u.state==='rout')u.state='gone';return}
  u.mov=1;u.dis=m?dis/m*.5:0;u.engaged=eng>0?max(1,min(3,(u.engaged||1)+DT*.5)):max(0,u.engaged-DT*.7)},
 friend(i,R,side){const x=this.x[i],z=this.z[i];for(const u of this.units)if(u.side===side&&u.n>0&&!u.big&&hyp(u.x-x,u.z-z)<R+max(u.hw,u.hd))for(let j=u.o;j<u.o+u.n0;j++)if(this.alive[j]&&hyp(this.x[j]-x,this.z[j]-z)<R)return true;return false},
 // 战车冲锋不停：从这头进去，那头出来，兜一圈再回来
 through(u,e,d,gap){if(u.thru){const T=u.thru;T[2]-=DT;if(hyp(T[0]-u.x,T[1]-u.z)<7||T[2]<0){u.thru=null;u.shocked=null;return null}return T}if(gap<2||d<e.hd+7){const a=u.dir,L=e.hd+(u.k.scy?52:66);u.thru=[clamp(e.x+sin(a)*L,-585,585),clamp(e.z+cos(a)*L,-595,595),11]}return u.thru}
};
const U_=(s,e)=>e.order.t==='attack'?s.units[e.order.target]:null;
