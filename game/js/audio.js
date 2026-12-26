// 声音播放与混音：三维衰减、声速延迟、远近两版音色；脚步与军鼓踩队列步点，刀枪声对准动作命中时刻
import {LIST,FAR,LO,impulse} from './synth.js';
import {NAT} from './data.js';
const {random:R,sin,cos,min,max,hypot,PI,sqrt,exp}=Math;const cl=(x,a,b)=>x<a?a:x>b?b:x,pick=a=>a[R()*a.length|0];
// 八拍一组的鼓点：[拍内位置, 重音 1/轻 0, 音量]；'b' 为大鼓
const DR={fr:[[[0,1,1],[0,'b',1]],[[0,0,.7]],[[0,1,.9]],[[0,0,.6],[.5,0,.55]],[[0,1,1],[0,'b',.9]],[[0,0,.6],[.33,0,.5],[.66,0,.55]],[[0,1,.95],[.5,0,.6]],[[0,1,.9],[0,'b',.7]]],
 br:[[[0,1,1],[0,'b',1]],[[0,0,.6],[.5,0,.6]],[[0,1,.9]],[[0,0,.5],[.25,0,.45],[.5,0,.5],[.75,0,.55]],[[0,1,1],[0,'b',.9]],[[.5,0,.6]],[[0,1,.9],[.5,1,.8]],[[0,0,.7],[0,'b',.7]]],
 ch:[[[0,1,1],[.5,0,.6],[.75,0,.6]],[[0,1,1],[0,'b',.9]],[[0,1,.95],[.5,0,.6],[.75,0,.6]],[[0,1,1],[0,'b',.9]],[[0,1,.9],[.5,1,.8]],[[0,1,.9],[.5,0,.6],[.75,0,.6]],[[0,1,.95],[.5,1,.85]],[[0,1,1],[0,'b',1]]],
 // 十六七世纪的慢步鼓：三长两短；阿兹特克：立鼓垫底，双音木鼓敲花点
 old:[[[0,'b',1],[0,1,.7]],[[0,'b',.8]],[[0,'b',1],[.5,0,.6],[.75,0,.6]],[[0,1,.9],[.5,1,.8]],[[0,'b',1]],[[0,'b',.8],[.66,0,.5]],[[0,'b',1],[0,1,.8]],[[.5,0,.5],[.75,0,.5]]],
 az:[[[0,'h',1],[.5,'t',.5]],[[0,'t',.7],[.25,'t',.4]],[[0,'h',.8]],[[0,'t',.7],[.5,'t',.6],[.75,'t',.5]],[[0,'h',1]],[[0,'t',.7],[.5,'h',.6]],[[0,'h',.9],[.5,'t',.5]],[[0,'t',.7],[.25,'t',.5],[.5,'t',.6]]]};
const DK={b:'bass',h:'hue',t:'tepo'},OLD={dis:1,tyw:1},era=u=>NAT[u.k.nat]?.era;
// 动作提示点 → [音色, 音量, 速率, 参考距离]
const CUE={cock:[['steel',.10,1.7,6]],pan:[['steel',.05,2.1,6]],butt:[['wood',.12,.7,6]],rod:[['rodU',.10,1,6]],rodin:[['rodD',.09,1,6]],tamp:[['rodD',.07,1.5,6],['wood',.10,1.5,6]],slap:[['wood',.13,.9,6]],sponge:[['rodD',.08,.5,8]],ram:[['wood',.30,.5,9]],load:[['wood',.16,.8,8]],fall:[['body',.42,1,9]],knee:[['body',.14,1.5,7]],neigh:[['neigh',.34,1,16]],horsefall:[['horseF',.6,1,12]],crank:[['wood',.07,1.9,6],['steel',.03,.8,6]],draw:[['wood',.05,.45,6]]};
export class Audio{
 constructor(view){this.v=view;this.on=true;this.vol=.8;this.c=null;this.live=0;this.B={};this.raw=[];this.sh=new Map;this.sa=new Map;this.lo=new Map;this.nx={};this.dead=[];this.bt=new Map;this.last=-99;this.q=[];const m=max(...LIST.map(l=>l.n));for(let i=0;i<m;i++)for(const l of LIST)if(i<l.n)this.q.push(l);this.gen()}
 // 空闲时逐个合成，每次只占几十毫秒；点开始时没做完的边打边补
 gen(){const l=this.q.shift();if(!l){const f=this.raw.filter(r=>r.k==='musF').map(r=>r.d);if(f.length)for(let i=0;i<3;i++)this.put({k:'rattle',sr:LO,d:FAR.rattle(f)});return}try{this.put({k:l.k,sr:l.sr,d:l.f()})}catch(e){}setTimeout(()=>this.gen(),12)}
 put(r){this.raw.push(r);if(this.c)this.up(r)}
 up(r){const b=this.c.createBuffer(1,r.d.length,r.sr);b.copyToChannel(r.d,0);(this.B[r.k]??=[]).push(b)}
 start(ctx){if(this.c){this.c.resume?.();return}try{const C=this.c=ctx||new(window.AudioContext||window.webkitAudioContext)();const G=(v,to)=>{const g=C.createGain();g.gain.value=v;g.connect(to);return g},K=(th,ra,at,re,kn)=>{const k=C.createDynamicsCompressor();k.threshold.value=th;k.ratio.value=ra;k.attack.value=at;k.release.value=re;k.knee.value=kn;return k};
   const lim=K(-4,20,.001,.09,2),glue=K(-20,2.6,.008,.20,14);glue.connect(lim).connect(C.destination);this.m=G(this.on?this.vol:0,glue);
   this.bus={sfx:G(1,this.m),vox:G(.85,this.m),mus:G(.8,this.m),amb:G(1,this.m)};
   const rv=C.createConvolver();rv.normalize=false;const ib=C.createBuffer(2,2.6*C.sampleRate|0,C.sampleRate);for(let c=0;c<2;c++)ib.copyToChannel(impulse(C.sampleRate,c).subarray(0,ib.length),c);rv.buffer=ib;this.rv=G(.5,rv);rv.connect(this.m);for(const r of this.raw)this.up(r)}catch(e){this.c=null}}
 vol_(v){this.vol=v;this.on=v>0;if(this.m)this.m.gain.value=v}
 // 声源相对镜头：距离、衰减、左右
 at(x,z,y){const p=this.v.cam.position,dx=x-p.x,dz=z-p.z,d=hypot(dx,dz,p.y-(y??this.v.W.y(x,z)+1)),w=this.v.c.yaw;return[d,cl((dx*-cos(w)+dz*sin(w))/(d+5),-.88,.88)]}
 chain(G,pan,wet,bus){const C=this.c,P=C.createStereoPanner?C.createStereoPanner():null;if(P){P.pan.value=pan;G.connect(P).connect(this.bus[bus])}else G.connect(this.bus[bus]);const w=C.createGain();w.gain.value=wet;G.connect(w).connect(this.rv);return[P,w]}
 play(k,x,z,g,o={}){const L=this.B[k];if(!this.c||!this.on||!L||this.live>(o.pri?84:60))return;const[d,pan]=this.at(x,z,o.y),ref=o.ref||18,a=g*ref/(ref+d*(o.ro||1));if(a<.0032)return;const C=this.c,s=C.createBufferSource();s.buffer=pick(L);s.playbackRate.value=(o.rate||1)*(1+(R()-.5)*(o.var??.14));const f=C.createBiquadFilter();f.type='lowpass';f.Q.value=.3;f.frequency.value=max(320,(o.f||16000)/(1+d/85));const G=C.createGain();G.gain.value=a;s.connect(f).connect(G);const[P,w]=this.chain(G,pan,min(1.1,.10+d/330)*(o.wet??1),o.bus||'sfx');this.live++;s.onended=()=>{this.live--;G.disconnect();w.disconnect();P?.disconnect()};s.start(C.currentTime+(o.nd?0:min(1.8,d/340))+(o.t||0));return s}
 // 持续声：按键值认领，换音色时交叉淡化
 loop(key,k,x,z,g,rate,o={}){const L=this.B[k];if(!L)return;const C=this.c,t=C.currentTime,[d,pan]=this.at(x,z),ref=o.ref||16,a=g*ref/(ref+d*(o.ro||1.15));let q=this.lo.get(key);if(a<.003)return;if(q&&q.k!==k){this.stop(q,.35);q=null}
  if(!q){const s=C.createBufferSource();s.buffer=L[0];s.loop=true;const f=C.createBiquadFilter();f.type='lowpass';f.Q.value=.3;const G=C.createGain();G.gain.value=0;s.connect(f).connect(G);const[P,w]=this.chain(G,pan,.2,o.bus||'sfx');s.start(t,R()*L[0].duration);q={k,s,f,G,P,w};this.lo.set(key,q)}
  q.on=this.fr;q.G.gain.setTargetAtTime(a,t,.12);q.f.frequency.setTargetAtTime(max(300,13000/(1+d/80)),t,.15);q.P?.pan.setTargetAtTime(pan,t,.15);q.w.gain.setTargetAtTime(min(.9,.10+d/330),t,.2);q.s.playbackRate.setTargetAtTime(rate,t,.2)}
 stop(q,d=.3){const t=this.c.currentTime;q.G.gain.cancelScheduledValues(t);q.G.gain.setTargetAtTime(0,t,d/3);q.s.stop(t+d*1.6);q.s.onended=()=>{q.G.disconnect();q.w.disconnect();q.P?.disconnect()};for(const[k,v]of this.lo)if(v===q)this.lo.delete(k)}
 event(e){if(!this.c||!this.on)return;const s=this.v.sim,D=(x,z)=>this.at(x,z)[0];
  if(e.k==='shot'){const u=s.un[e.i];if(e.p){(this.sa.get(u)||this.sa.set(u,[]).get(u)).push(e.i);return}(this.sh.get(u)||this.sh.set(u,[]).get(u)).push(e.i);this.last=s.t}
  else if(e.k==='cannon'){this.last=s.t;const d=D(e.x,e.z),n=cl((230-d)/130,0,1);if(n>0)this.play('can',e.x,e.z,1.35*sqrt(n),{ref:48,pri:1,wet:.55});if(n<1)this.play('canF',e.x,e.z,.95*sqrt(1-n),{ref:62,pri:1,wet:.4})}
  else if(e.k==='charge'){const u=s.units[e.u];this.play(u.k.nat==='az'?'whoop':'roar',u.x,u.z,.5,{ref:28,pri:1,bus:'vox',var:.1});if(u.cls==='cav')for(const t of[0,.12,.3])this.play(t?'sabre':'horseF',u.x+(R()-.5)*14,u.z,.4,{ref:18,t})}
  else if(e.k==='aim'){const u=s.units[e.u];if(D(u.x,u.z)<150)this.play('roll',u.x,u.z,.16,{ref:26,bus:'mus',var:.02,rate:1.35})}
  else if(e.k==='dirt'){const d=D(e.x,e.z);if(e.s>.9){this.play('dirt',e.x,e.z,.75,{ref:20,rate:e.w?1.3:1});if(e.w)this.play('wood',e.x,e.z,.5,{ref:20,rate:.55})}else if(d<38&&!(this.nx.z>this.c.currentTime)){this.nx.z=this.c.currentTime+.06;this.play('zip',e.x,e.z,.22,{ref:9,nd:1});if(R()<.4)this.play('flesh',e.x,e.z,.12,{ref:8,rate:1.5,nd:1})}}
  else if(e.k==='die'){const i=e.i,x=s.x[i],z=s.z[i],d=D(x,z);if(d<75){if(e.how!=='m')this.play('flesh',x,z,e.how==='c'?.6:.26,{ref:9});if(R()<(d<30?.55:.3)&&!(this.nx.c>this.c.currentTime)){this.nx.c=this.c.currentTime+.12;this.play('cry',x,z,.30,{ref:11,bus:'vox',t:.05+R()*.12,var:.16})}this.dead.push([x,z,s.t]);if(this.dead.length>40)this.dead.shift()}}
  else if(e.k==='msg'&&e.good!==undefined&&/溃退/.test(e.s)){const A=this.v.act;if(A)s.units.filter(u=>s.t-(A.cheer[u.id]??-99)<.3).map(u=>[D(u.x,u.z),u]).sort((a,b)=>a[0]-b[0]).slice(0,3).forEach(([,u],j)=>{for(const t of[.3,2.2])this.play(this.yell(u.k.nat),u.x,u.z,.5,{ref:28,t:t+j*.35,bus:'vox',var:.06})})}
  else if(e.k==='over'){const p=this.v.cam.position;for(let j=0;j<3;j++)e.win<2&&this.play(this.yell(s.sc.sides[e.win].nat||(e.win?'gb':'fr')),p.x+(R()-.5)*160,p.z+(R()-.5)*160,.6,{ref:40,pri:1,t:.6+j*2,bus:'vox',var:.05})}}
 yell(n){return n==='fr'?'vive':n==='az'?'whoop':'hurrah'}
 // 起冲：骑兵吹号，步兵呐喊；阿兹特克吹海螺
 call(u){if(u.k.nat==='az'){if(!(this.nx.co>this.c.currentTime)){this.nx.co=this.c.currentTime+7;this.play('conch',u.x,u.z,.4,{ref:46,pri:1,bus:'mus',var:.05})}for(const t of[.3,2.4])this.play('whoop',u.x,u.z,.6,{ref:30,pri:1,t,bus:'vox',var:.1})}else if(u.cls==='cav'){this.play('trump',u.x,u.z,.42,{ref:46,pri:1,bus:'mus',var:.01});this.play('roar',u.x,u.z,.38,{ref:28,pri:1,t:2.6,bus:'vox',var:.1})}else if(u.k.nat==='fr'){for(const[t,g]of[[0,.62],[2.7,.5]])this.play('vive',u.x,u.z,g,{ref:30,pri:1,t,bus:'vox',var:.06})}else{if(u.form==='skirm')this.play('bugle',u.x,u.z,.3,{ref:40,bus:'mus',var:.01});for(const t of[0,1.75])this.play('hurrah',u.x,u.z,.6,{ref:30,pri:1,t,bus:'vox',var:.06})}}
 // 一次齐射：近处逐枪，远处合成一片
 volley(){const s=this.v.sim;for(const[u,l]of this.sh){const n=l.length,U=s.units[u],d=this.at(U.x,U.z)[0],near=cl((130-d)/80,0,1),m=min(n,near>0?7:4),g=sqrt(n/m);for(let q=0;q<m;q++){const i=l[q*n/m|0],t=R()*.09,x=s.x[i],z=s.z[i];if(near>0)this.play('mus',x,z,.80*sqrt(near)*g,{ref:20,t,var:.18});if(near<1)this.play('musF',x,z,.95*sqrt(1-near)*g,{ref:26,t,var:.2})}const c=this.bt.get('v'+u)||0;this.bt.set('v'+u,c*.6+n);if(c*.6+n>9&&!(this.nx['v'+u]>s.t)){this.nx['v'+u]=s.t+1.3;this.play('rattle',U.x,U.z,.7*min(1.6,sqrt((c*.6+n)/14)),{ref:26,t:.04,var:.12})}}this.sh.clear();
  for(const[u,l]of this.sa){const n=l.length,U=s.units[u],m=min(n,4);for(let q=0;q<m;q++){const i=l[q*n/m|0];this.play('twang',s.x[i],s.z[i],.30*sqrt(n/m),{ref:10,t:R()*.12,var:.2})}const T=U.tgt,k='w'+u;if(!(this.nx[k]>s.t)){this.nx[k]=s.t+.7;this.play('whoosh',U.x,U.z,.26*min(2,sqrt(n)),{ref:18,t:.05,var:.25});if(T&&T.n>0){const d=hypot(T.x-U.x,T.z-U.z)/46;this.play('whoosh',T.x,T.z,.20*min(2,sqrt(n)),{ref:14,t:d*.7,var:.25});for(let q=0;q<min(4,n);q++)this.play('thud',T.x+(R()-.5)*14,T.z+(R()-.5)*8,.22,{ref:9,t:d+R()*.3,var:.3})}}}this.sa.clear()}
 tick(dt,speed){const C=this.c;if(!C)return;const s=this.v.sim,t=C.currentTime;this.fr=(this.fr||0)+1;if(!this.on)return;const p=this.v.cam.position;
  if(this.B.wind){const h=max(0,p.y-this.v.W.y(p.x,p.z)),g=.045+min(.10,h*.0007);if(!this.w){const w=this.w=C.createBufferSource(),G=this.wg=C.createGain();w.buffer=this.B.wind[0];w.loop=true;G.gain.value=0;w.connect(G).connect(this.bus.amb);w.start()}this.wg.gain.setTargetAtTime(g,t,.6)}
  if(s&&!(this.nx.f>t)){if(this.nx.f)this.play('canF',p.x+(R()<.5?-1:1)*(1100+R()*900),p.z+(R()-.5)*900,1.1,{ref:62,nd:1,f:6000,bus:'amb',y:p.y,wet:.4});this.nx.f=t+3+R()*8}
  if(s&&!(this.nx.l>t)){if(this.nx.l&&s.t-this.last>9)this.play('lark',p.x+(R()-.5)*90,p.z+(R()-.5)*90,.05,{ref:30,nd:1,bus:'amb',y:p.y+20,var:.1});this.nx.l=t+5+R()*9}
  if(!s||!speed){for(const q of[...this.lo.values()])this.stop(q);this.sh.clear();this.sa.clear();if(this.v.act)this.v.act.snd.length=0;return}
  this.volley();this.cues();this.balls();
  for(const u of s.units)if(u.charge&&u.n>3&&u.state==='ok'&&u.speed>(u.cls==='cav'?3:2.2)){const k='c'+u.id,l=this.bt.get(k)??-99;if(s.t-l>14)this.call(u);this.bt.set(k,s.t)}
  if(!(this.nx.u>t)){this.nx.u=t+.4;const D=u=>hypot(u.x-p.x,u.z-p.z,p.y-this.v.W.y(u.x,u.z)),near=(r,k,f)=>s.units.filter(u=>u.n>2&&!this.v.hide(u)&&f(u)).map(u=>[D(u),u]).filter(a=>a[0]<r).sort((a,b)=>a[0]-b[0]).slice(0,k).map(a=>a[1]);
   this.F=near(150,3,u=>u.cls==='inf'&&u.speed>.4);this.Dr=[0,1].flatMap(w=>near(420,1,u=>u.side===w&&u.cls==='inf'&&!u.k.noflag&&u.speed>.5&&u.state==='ok'&&(u.form==='line'||u.form==='column')));this.H=near(330,3,u=>(u.cls==='cav')&&u.speed>.6);this.G=near(100,2,u=>u.cls==='art'&&u.guns&&u.speed>.3);
   this.M=near(240,3,u=>u.engaged>0).map(u=>{let n=0,x=0,z=0;for(let i=u.o;i<u.o+u.n0;i++)if(s.alive[i]&&s.st[i]===8){n++;x+=s.x[i];z+=s.z[i]}return n>1?[u,n,x/n,z/n]:null}).filter(Boolean);
   this.I=near(60,2,u=>u.cls==='cav'&&u.speed<1)}
  // 脚步：队列踩点，散兵与奔跑用连续碎步
  for(const u of this.F){const n=sqrt(min(u.n,120)/60);if(u.speed>2.35||u.form==='skirm')this.loop('r'+u.id,'runL',u.x,u.z,(u.form==='skirm'?.45:.95)*n,cl(u.speed/3.45,.62,1.2),{ref:9});else{const k=(u.vph??0)*2|0,b=this.bt.get('s'+u.id);if(b!==k){this.bt.set('s'+u.id,k);if(b!==undefined)this.play('tramp',u.x,u.z,.62*n,{ref:9,nd:1,rate:k?1:.93,var:.06})}}}
  this.drums(speed);
  for(const u of this.H){const v=u.speed,k=v>4.7?'gallop':v>2.2?'trot':'walk',r=k==='gallop'?cl(.72+v*.03,.84,1.1):k==='trot'?cl(v/3.6,.8,1.2):cl(v/1.5,.7,1.25);this.loop('h'+u.id,k,u.x,u.z,(k==='gallop'?1.7:k==='trot'?1.05:.5)*sqrt(min(u.n,110)/50),r,{ref:20})}
  for(const u of this.G)this.loop('g'+u.id,'wheels',u.x,u.z,.5,cl(u.speed/1.25,.6,1.4),{ref:10});
  for(const[u,n,x,z]of this.M)this.loop('m'+u.id,'brawl',x,z,.95*sqrt(min(n,60)/22),1,{ref:13,bus:'vox'});
  for(const q of[...this.lo.values()])if(q.on!==this.fr)this.stop(q,.5);
  if(this.I.length&&!(this.nx.n>t)){const u=pick(this.I);if(this.nx.n)this.play(R()<.8?'snort':'neigh',u.x+(R()-.5)*20,u.z+(R()-.5)*8,.16,{ref:9});this.nx.n=t+2.5+R()*6}
  if(this.dead.length&&!(this.nx.g>t)){const c=this.dead.filter(d=>s.t-d[2]>2&&s.t-d[2]<45&&hypot(d[0]-p.x,d[1]-p.z)<32);if(c.length&&this.nx.g){const d=pick(c);this.play('groan',d[0],d[1],.13,{ref:8,bus:'vox',var:.2})}this.nx.g=t+2+R()*4.5}}
 drums(speed){for(const u of this.Dr){const ch=u.charge||u.run,t=this.c.currentTime,key='d'+u.id;let k,b;if(ch){b=.36;const n=this.bt.get(key+'t')??t;if(n>t+.05)continue;k=((this.bt.get(key)??-1)+1)%8;this.bt.set(key,k);this.bt.set(key+'t',max(t,n)+b)}else{const h=(u.vph??0)*2|0;if(this.bt.get(key+'h')===h)continue;this.bt.set(key+'h',h);k=((this.bt.get(key)??-1)+1)%8;this.bt.set(key,k);b=.46/cl(u.speed/1.75,.5,1.5)/max(1,speed||1)}const g=.34*(ch?1.15:1);for(const[f,a,v]of DR[u.k.nat==='az'?'az':OLD[era(u)]?'old':u.k.nat==='fr'||u.k.nat==='fk'?(ch?'ch':'fr'):'br'][k])this.play(DK[a]||(a?'drA':'drT'),u.x,u.z,g*v*(DK[a]?1.3:1),{ref:30,nd:1,t:f*b,bus:'mus',var:.03})}}
 cues(){const A=this.v.act;if(!A)return;const l=A.snd;let n=0;while(l.length&&n<9){const[k,x,z,a]=l.splice(R()*l.length|0,1)[0];n++;if(k==='hit'){this.play(a?'sabre':R()<.6?'wood':'steel',x,z,.26,{ref:9,nd:1});if(R()<.5)this.play('flesh',x,z,.24,{ref:8,nd:1,t:.02});if(R()<.4)this.play(R()<.8?'grunt':'yell',x,z,.24,{ref:9,nd:1,bus:'vox',var:.2})}else if(k==='clash'){this.play(a?'sabre':'steel',x,z,.30,{ref:10,nd:1});this.play('wood',x,z,.24,{ref:9,nd:1})}else if(k==='neigh'&&this.nx.y>this.c.currentTime)continue;else{if(k==='neigh')this.nx.y=this.c.currentTime+.22+R()*.4;for(const[b,g,r,ref]of CUE[k]||[])this.play(b,x,z,g,{ref,rate:r,nd:1,t:R()*.03,wet:.6})}}l.length=0}
 // 实心弹掠过镜头
 balls(){const p=this.v.cam.position;for(const b of this.v.sim.balls){if(b.hs)continue;const v=hypot(b.vx,b.vz)||1,f=((p.x-b.x)*b.vx+(p.z-b.z)*b.vz)/v,t=f/v;if(t<0||t>.7)continue;const d=hypot(b.x+b.vx*t-p.x,b.z+b.vz*t-p.z,b.y-p.y);if(d>46)continue;b.hs=1;this.play('ball',b.x+b.vx*t,b.z+b.vz*t,.55,{ref:13,nd:1,t:max(0,t-.55),y:b.y,var:.2})}}
}
