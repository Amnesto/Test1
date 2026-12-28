// 炮车的马队：领头的马走路线，后头几对马、前车、炮依次踩着它的脚印跟过去。
// 开火时马队卸下来，在炮后头十来米、朝着前面待命；要走远路才赶过来把炮挂上。陆战（sim.js）和第一次世界大战（w1_sim.js）共用。
const PI=Math.PI,TAU=PI*2,{abs,min,max,sin,cos,hypot:hyp,atan2,ceil,sqrt}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=TAU;return a>PI?a-TAU:a<-PI?a+TAU:a},mod=a=>(a%TAU+TAU)%TAU;
/* h 匹数；f 并排几匹（1 是单列，早年多用车辕套单列）；v 慢步、r 快步（米每秒）；s 套具：n 军队的皮挽具、驭手骑左边的马，o 早年的车把式牵着走，m 骡子；
   seat 快步时炮手坐弹箱、骑右边的马。数字按各国各年代的常规编制，见 README */
const N=(h,v=2.4,r=3.6,o)=>({h,f:2,v,r,s:'n',seat:r>3.8,...o}),O=(h,v=1.8,r=2.4,o)=>({h,f:1,v,r,s:'o',...o});
export const TW={
 // 十五到十七世纪：雇来的车把式赶车，单列
 md_gun:O(4),rn_gun:O(4),ot_gun:O(4),hr_art:O(6,1.6,2.1,{f:2}),sw_art:O(1,2.1,3),mi_big:O(3,1.6,2.1,{s:'m'}),
 // 十八世纪：普奥已经是一对一对套、军队的驭手；法国（格里博瓦尔以前）和英国还是单列
 fk_art:O(4,2,2.8),ge_art:O(4,2,2.8),px_art:N(6),au_art:N(4),
 // 拿破仑战争
 fr_art:N(6),br_art:N(8,2.6,4.2),pr_art:N(8),fr_art6:N(6,3,5.4),br_art6:N(6,3,5.4),pr_art6:N(6,3,5.4),ep_art:N(6,2.2,3.2,{s:'m'}),ep_art4:N(4,3,5.2),ao_art:N(6),ao_art6:N(6,3,5.4),ru_art:N(6),ru_ein:N(4,2.7,4.4),am_art:N(6),am_art6:N(6,3,5.4),am_big:N(8,1.8,2.6),
 // 线膛枪时代
 bc_art:N(8,2.6,4.4),rs_art:N(6),us_art:N(6,2.7,4.6),cs_art:N(6,2.7,4.4),pk_art:N(6,2.7,4.6),fi_art:N(4,2.7,4.6),fi_mit:N(4,2.7,4.6),ah_art:N(4,2.7,4.6),qb_art:O(2,1.7,2.2),
 // 帝国黄昏
 bx_art:N(6,2.7,4.6),bx_gat:N(4,2.7,4.6),qg_art:N(6,2.6,4.2),qg_gat:N(2,2.4,3.6),jp_art:N(6,2.7,4.6),bw_art:N(6,2.8,4.8),bw_how:N(8,2.4,3.8),bw_mg:O(1,2.2,3,{s:'m'}),fz_art:N(6,2.8,4.8),fz_how:N(6,2.4,3.8),gz_art:N(6,2.8,4.8),gz_how:N(6,2.6,4.2),uz_art:N(6,2.7,4.6),uz_gat:N(2,2.5,3.8,{s:'m'})};
// 第一次世界大战：六马牵引的野炮和轻榴弹炮，155 毫米八匹。lg 是炮轴到架尾环，lm 是前车的涂装
const W=(h,v,r,lg,lm)=>({h,f:2,v,r,s:'n',seat:true,all:true,lg,lm:'lm_ww'+lm});
export const TWW={wb_18:W(6,2.9,4.8,2.55,'b'),wb_45:W(6,2.8,4.6,2.42,'b'),wf_75:W(6,3,5,2.32,'f'),wf_155:W(8,2.2,3.4,2.85,'f'),wd_77:W(6,2.9,4.8,2.55,'d'),wd_105:W(6,2.7,4.4,2.65,'d'),wu_75:W(6,3,5,2.32,'u'),wu_155:W(8,2.2,3.4,2.85,'u'),wi_75:W(6,2.8,4.6,2.45,'i'),wi_100:W(6,2.6,4.2,2.55,'i'),wr_76:W(6,2.8,4.6,2.45,'r'),wr_122:W(6,2.5,4,2.45,'r'),wa_8:W(6,2.8,4.6,2.45,'a'),wa_100:W(6,2.6,4.2,2.55,'a'),
 // 第二次世界大战还靠马拉的：德军、苏军步兵师的榴弹炮和野炮，法国、意大利、日本、中国的大半火炮。英美的炮和 88、Pak 40 用汽车拖，不在这里
 xf_75:W(6,3,5,2.32,'f'),xf_155:W(8,2.2,3.4,2.85,'f'),xd_105:W(6,2.6,4.2,3.05,'d'),xi_75:W(6,2.8,4.6,2.45,'i'),xi_100:W(6,2.6,4.2,2.55,'a'),xr_122:W(6,2.4,3.9,3.25,'r'),xr_zis:W(6,2.8,4.6,2.8,'r'),xr_45:W(4,3,5,2.3,'r'),xj_75:W(6,2.8,4.6,2.95,'r'),xj_105:W(6,2.7,4.4,2.95,'r'),xc_75:W(4,2.7,4.4,2.25,'d')};
const NOT=new Set(['mg_art','mi_art','qb_tq','bk_art']);// 人抬人推的：碗口铳、佛郎机、抬枪、幕末各藩自铸的炮
export const towOf=(id,k)=>{if(!k||k.cls!=='art'||!k.gun||NOT.has(id))return null;if(k.ww)return TWW[id]||null;return TW[id]||TW[k.gun]||null};
export const PITCH=2.75,LG=2.40,HK=.28,R0=4.2;// 前后两对马隔多远；炮轴到架尾环；前车轴到挂钩；转弯半径
// 杜宾斯曲线：从一个位置、朝向走到另一个位置、朝向，拐弯不小于半径 R 的最短路
export function curve(x0,z0,d0,x1,z1,d1,R=R0,pf='R'){const dx=(z1-z0)/R,dy=(x1-x0)/R,D=hyp(dx,dy),th=D>1e-6?atan2(dy,dx):0,a=mod(d0-th),b=mod(d1-th),sa=sin(a),sb=sin(b),ca=cos(a),cb=cos(b),cab=cos(a-b);let best=1e9,W=null;
 const put=(t,p,q,w)=>{/* 差不多长就都往同一边拐，免得相邻两队撞到一处 */const l=t+p+q+(w[2]!==pf&&p>.2?1.3:0);if(l<best){best=l;W=[t,p,q,w]}};let p2,u,v;
 p2=2+D*D-2*cab+2*D*(sa-sb);if(p2>=0){u=atan2(cb-ca,D+sa-sb);put(mod(-a+u),sqrt(p2),mod(b-u),'LSL')}
 p2=2+D*D-2*cab+2*D*(sb-sa);if(p2>=0){u=atan2(ca-cb,D-sa+sb);put(mod(a-u),sqrt(p2),mod(-b+u),'RSR')}
 p2=-2+D*D+2*cab+2*D*(sa+sb);if(p2>=0){v=sqrt(p2);u=atan2(-ca-cb,D+sa+sb)-atan2(-2,v);put(mod(-a+u),v,mod(-mod(b)+u),'LSR')}
 p2=D*D-2+2*cab-2*D*(sa+sb);if(p2>=0){v=sqrt(p2);u=atan2(ca+cb,D-sa-sb)-atan2(2,v);put(mod(a-u),v,mod(b-u),'RSL')}
 u=(6-D*D+2*cab+2*D*(sa-sb))/8;if(abs(u)<=1){v=mod(TAU-Math.acos(u));const t=mod(a-atan2(ca-cb,D-sa+sb)+v/2);put(t,v,mod(a-b-t+v),'RLR')}
 u=(6-D*D+2*cab+2*D*(-sa+sb))/8;if(abs(u)<=1){v=mod(TAU-Math.acos(u));const t=mod(-a-atan2(ca-cb,D+sa-sb)+v/2);put(t,v,mod(mod(b)-a-t+v),'LRL')}
 const P=[];let x=x0,z=z0,d=d0;for(let i=0;i<3;i++){let l=W[i]*R;const c=W[3][i],k=c==='L'?1/R:c==='R'?-1/R:0;while(l>1e-4){const s=min(l,.5),m=d+k*s/2;x+=sin(m)*s;z+=cos(m)*s;d+=k*s;l-=s;P.push([x,z])}}
 return P}
export const line=(x0,z0,x1,z1)=>{const l=hyp(x1-x0,z1-z0),n=max(1,ceil(l/.5)),P=[];for(let i=1;i<=n;i++)P.push([x0+(x1-x0)*i/n,z0+(z1-z0)*i/n]);return P};
// 先拐到位，再沿 d 方向走一段直的，好让后头的车跟成一条线
export const into=(T,x,z,d,l,R)=>[...curve(T.x,T.z,T.d,x,z,d,R),...line(x,z,x+sin(d)*l,z+cos(d)*l)];
export class Team{
 constructor(sp){this.sp=sp;const h=sp.h,f=this.f=min(sp.f,h);this.rn=ceil(h/f);this.al=new Uint8Array(h).fill(1);this.n=h;this.sL=(this.rn-1)*PITCH+(f===2?2.42:2.02);this.lg=sp.lg||LG;this.len=this.sL+HK+this.lg;this.v=0;this.on=false;this.md='park';this.Q=null;this.R=Array.from({length:this.rn},()=>({x:0,z:0,d:0,px:0,pz:0,pd:0}));this.L={x:0,z:0,d:0,px:0,pz:0,pd:0};this.trot=sp.r>3}
 get ok(){return this.n>=max(1,ceil(this.sp.h*.34))}
 get pace(){return clamp(.3+.85*this.n/this.sp.h,.4,1)}
 // 直接摆在那儿（部署、援军到场）
 set(x,z,d){this.x=x;this.z=z;this.d=d;this.P=[];for(let q=this.len+8;q>0;q-=.5)this.P.push([x-sin(d)*q,z-cos(d)*q]);this.Q=null;this.v=0;this.rows();this.snap()}
 snap(){for(const r of this.R){r.px=r.x;r.pz=r.z;r.pd=r.d}const l=this.L;l.px=l.x;l.pz=l.z;l.pd=l.d}
 at(s){const P=this.P;let x=this.x,z=this.z;for(let i=P.length-1;i>=0;i--){const p=P[i],l=hyp(p[0]-x,p[1]-z);if(l>1e-6&&s<=l)return[x+(p[0]-x)*s/l,z+(p[1]-z)*s/l];s-=l;x=p[0];z=p[1]}return[x-sin(this.d)*s,z-cos(this.d)*s]}
 rows(){this.R.forEach((r,k)=>{const s=k*PITCH,p=this.at(s);r.x=p[0];r.z=p[1];if(!k){const b=this.at(1.1);r.d=hyp(p[0]-b[0],p[1]-b[1])>.05?wrap(this.d+wrap(atan2(p[0]-b[0],p[1]-b[1])-this.d)*.5):this.d}else{const a=this.at(s-.8),b=this.at(s+.8);r.d=atan2(a[0]-b[0],a[1]-b[1])}});const w=this.R[this.rn-1],p=this.at(this.sL),l=this.L;l.x=p[0];l.z=p[1];l.d=atan2(w.x-p[0],w.z-p[1])}
 hook(){const l=this.L;return[l.x-sin(l.d)*HK,l.z-cos(l.d)*HK]}
 go(nx,nz,nd){const P=this.P,q=P[P.length-1];if(hyp(q[0]-this.x,q[1]-this.z)>.3)P.push([this.x,this.z]);this.x=nx;this.z=nz;this.d=wrap(nd);if(P.length>150)P.splice(0,70)}
 speed(w,dt){const a=w>this.v?1.1:2;this.v+=clamp(w-this.v,-a*dt,a*dt);if(w===0&&this.v<.06)this.v=0}
 // 沿画好的曲线走；走完返回 true
 follow(vm,dt){const Q=this.Q;if(!Q||!Q.length){this.speed(0,dt);this.Q=null;return true}let rem=0,x=this.x,z=this.z;for(const q of Q){rem+=hyp(q[0]-x,q[1]-z);x=q[0];z=q[1];if(rem>8)break}this.speed(min(vm*this.pace,sqrt(2.4*rem)+.12),dt);let s=this.v*dt;x=this.x;z=this.z;let d=this.d;while(s>0&&Q.length){const q=Q[0],l=hyp(q[0]-x,q[1]-z);if(l>1e-5)d=atan2(q[0]-x,q[1]-z);if(l<=s){x=q[0];z=q[1];s-=l;Q.shift()}else{x+=(q[0]-x)/l*s;z+=(q[1]-z)/l*s;s=0}}this.go(x,z,wrap(this.d+clamp(wrap(d-this.d),-.3,.3)));if(!Q.length){this.Q=null;return true}return false}
 // 赶路：朝着一个点打方向，拐弯不小于转弯半径。us 是大队的速度
 steer(tx,tz,us,vm,dt,fix){const dx=tx-this.x,dz=tz-this.z,l=hyp(dx,dz),a=wrap(atan2(dx,dz)-this.d);let w=l<1.2&&us<.2?0:clamp(us+(l-3)*.4,0,vm*1.35);if(l>1.5&&abs(a)>1)w=clamp(w,1.2,2.2);if(abs(a)>1.9&&l<7&&us>.3)w=us*.35;/* 走过头了：慢下来等大队 */w*=this.pace;this.speed(w,dt);if(this.v<=0)return;const k=1/R0,s=this.v*dt,t=l<1.6?0:clamp(a*.9/max(.6,this.v),-k,k)*s;const d=wrap(this.d+t);let x=this.x+sin(d)*s,z=this.z+cos(d)*s;if(fix){const p=fix(this.x,this.z,x,z);x=p[0];z=p[1]}this.go(x,z,d)}
 // 炮挂在后头
 drag(g,dt){const h=this.hook();let dx=h[0]-g.x,dz=h[1]-g.z;const l=hyp(dx,dz)||1,ox=g.x,oz=g.z;dx/=l;dz/=l;g.x=h[0]-dx*this.lg;g.z=h[1]-dz*this.lg;g.dir=wrap(atan2(dx,dz)+PI);g.rv=hyp(g.x-ox,g.z-oz)/dt}
 // 哪匹马中弹：活着的里头随便挑
 lose(r,k=-1){const L=[];this.al.forEach((a,i)=>a&&(k<0||(i/this.f|0)===k)&&L.push(i));if(!L.length)return null;const i=L[r()*L.length|0];this.al[i]=0;this.n--;const w=this.R[i/this.f|0],o=this.f===2?(i%2?-.56:.56):0;return{i,x:w.x+cos(w.d)*o,z:w.z-sin(w.d)*o,d:w.d}}
}
// 会战里的马队：混进 Sim
const BACK=11;// 待命时领头的马离炮多远
export const LIM={
 teams0(u){const sp=towOf(u.kind,u.k);u.tw=0;if(!u.guns||!sp)return;u.sp_=sp;for(const g of u.guns)g.T=new Team(sp)},
 park0(u){u.tw=0;if(u.guns)u.guns.forEach((g,i)=>{const T=g.T;if(!T)return;T.on=false;T.md='park';const p=this.pk_(u,i);T.set(p[0],p[1],u.dir)})},
 pk_(u,i){const w=this.gunPos(u,i),s=sin(u.dir),c=cos(u.dir);for(const[b,o]of[[BACK,0],[BACK,3],[BACK,-3],[BACK+7,0],[7,0]]){const x=w[0]-s*b+c*o,z=w[1]-c*b-s*o;if(!this.bar_(x,z)&&!this.bar_(x-s*8,z-c*8))return[x,z]}return[w[0]-s*BACK,w[1]-c*BACK]},
 bar_(x,z){return this.tac?this.nogo(x,z):x>this.farmRect.x0-1&&x<this.farmRect.x1+1&&z>this.farmRect.z0-1&&z<this.farmRect.z1+1},
 clear_(Q){if(Q.length>220)return false;for(let i=0;i<Q.length;i+=3)if(this.bar_(Q[i][0],Q[i][1]))return false;return true},
 // 炮按左右次序对号入座：全队掉头的时候各炮原地转，不用横穿整个阵地换位置
 regun(u){const G=u.guns,c=cos(u.dir),s=sin(u.dir),L=G.map((g,i)=>[c*g.x-s*g.z,i]).sort((a,b)=>a[0]-b[0]),gs=[];L.forEach((e,j)=>gs[e[1]]=j);if(u.gs&&gs.every((v,i)=>v===u.gs[i]))return;u.gs=gs;this.layout(u)},
 // 还要走多远才值得套马：套上、卸下一共三十来秒，比推着走省时间才干
 far_(u,run){const a=1.25*(u.k.spd||1),b=run?u.sp_.r:u.sp_.v;return b<=a*1.05?1e9:clamp(30/(1/a-1/b),50,170)},
 // 每一拍问一次：rem 还要走多远（0 是到了）。返回这一拍能不能走
 tow(u,rem){if(!u.sp_)return 1;const any=u.guns.some(g=>g.T.ok);let m=u.tw;
  if(u.engaged>0||!any){if(m){for(const g of u.guns){if(g.T.on)this.unhk_(g);if(g.T.md!=='park')g.T.md='flee'}u.tw=0}return 1}
  const want=m===2?rem>0:rem>this.far_(u,u.run);
  if(m===0){if(!want)return 1;let h=null;for(const q of this.near[u.id])if(q.d<70&&q.e.state==='ok'&&q.e.cls!=='gen'){h=q;break}if(h)return 1;/* 敌人都到跟前了：来不及套 */u.tw=m=1;u.twT=this.t;for(const g of u.guns){g.T.md='come';g.T.Q=null;g.T.F=null}this.call(u)}
  if(m===1){if(!want&&rem<=0){this.setdown(u);return 0}const W=u.guns.filter(g=>g.T.ok&&!g.T.on);if(!W.length||this.t-u.twT>40&&W.length<u.guns.length){for(const g of W)g.T.md='tag';u.tw=2;u.still=0;this.regun(u);return 1}return 0}
  if(m===2){if(want)return 1;this.setdown(u);return 0}
  if(want){if(u.guns.every(g=>g.T.on||!g.T.ok)){u.tw=2;for(const g of u.guns)g.T.Q=g.T.F=null;return 1}u.tw=1;u.twT=this.t;for(const g of u.guns)if(!g.T.on){g.T.md='come';g.T.Q=g.T.F=null}return 0}
  if(u.guns.every(g=>!g.T.on))u.tw=0;return rem>0?0:1},
 // 马队过来挂炮：H 是接着要走的方向。挂好了 T.on 为真，过不来 T.md 是 no
 come_(g,T,H,vm,dt){if(!T.F){const s=sin(H),c=cos(H);T.H=H;let Q=null,ql=1e9;const near=Q=>Q.some(q=>{const a=q[0]-g.x,b=q[1]-g.z,o=g.dir,f=a*sin(o)+b*cos(o),l=a*cos(o)-b*sin(o);return abs(l)<2.4&&f<2.4&&f>-4}),put=(q,e)=>{const l=q.length*.5+e*2;if(l<ql&&this.clear_(q)){ql=l;Q=q}};
     /* 直接在架尾那头掉头 */for(const e of[3.2,6,9]){const c1=curve(T.x,T.z,T.d,g.x+s*e,g.z+c*e,H);if(!near(c1.slice(0,-4)))put([...c1,...line(g.x+s*e,g.z+c*e,g.x+s*(e+T.len-3),g.z+c*(e+T.len-3))],e-3)}
     /* 从炮旁边绕到前面去 */for(const o of[3.7,-3.7]){const X=g.x+c*o,Z=g.z-s*o,c1=curve(T.x,T.z,T.d,X,Z,H);if(near(c1))continue;put([...c1,...curve(X,Z,H,g.x+s*8.2,g.z+c*8.2,H),...line(g.x+s*8.2,g.z+c*8.2,g.x+s*(T.len+6.5),g.z+c*(T.len+6.5))],6.5+(o<0?2.5:0))}
     T.F=1;T.Q=Q;if(!Q)T.md='no'}
    if(T.md==='come'&&T.Q)T.follow(vm*1.15,dt);else if(T.md==='come'){T.speed(0,dt);const h=T.hook();if(hyp(h[0]-g.x+sin(T.L.d)*0,h[1]-g.z)<T.lg+.09&&abs(wrap(g.dir-T.L.d-PI))<.12){T.on=true;g.hk=this.t;T.md='on';g.rv=0;g.roll=false}}},
 setdown(u){u.tw=3;u.twT=this.t;for(const g of u.guns){g.T.Q=g.T.F=null;if(!g.T.on)g.T.md='park'}},
 unhk_(g){g.T.on=false;g.hk=this.t;g.rv=0},
 // 队里别的马队挡在前头就等一等（只让编号靠前的）
 jam(u,i,T){const s=sin(T.d),c=cos(T.d);for(let j=0;j<i;j++){const o=u.guns[j],K=o.T;if(!K.on)continue;for(const p of[...K.R,K.L,o]){const a=p.x-T.x,b=p.z-T.z,f=a*s+b*c;if(f>.5&&f<5.5&&abs(a*c-b*s)<2)return true}}return false},
 teams(u){const G=u.guns,sp=u.sp_,dt=.1,rout=u.state!=='ok',hm=this.sc.sides[u.side].home;
  G.forEach((g,i)=>{const T=g.T;T.snap();if(T.ride){let a=0,b=0;for(let q=u.o+i*6;q<u.o+i*6+6;q++)if(this.alive[q]){a++;if(this.sd[q])b++}T.sit=a?b/a:1}const w=this.gunPos(u,i),vm=sp.s==='n'?2.6:1.7;
   if(rout){if(T.on)this.unhk_(g);T.md='flee'}
   if(T.md==='flee'){/* 炮丢了，马队往自己后方跑；队伍重整了再回来 */
    if(!rout&&u.engaged<=0&&!(this.near[u.id][0]?.d<60)){T.md='park';T.Q=null;T.F=null}
    else{const far=hyp(T.x-g.x,T.z-g.z);if(!rout&&far>75){T.speed(0,dt);T.rows();return}let a=hm>0?0:PI;if(this.tac)a=this.home(T.x,T.z,hm);if(abs(T.x)<680&&abs(T.z)<680)T.steer(T.x+sin(a)*20,T.z+cos(a)*20,sp.r,sp.r,dt);T.rows();return}}
   if(u.tw===2&&T.on){/* 赶路 */
    const ld=T.len+1.5;let tx=w[0]+sin(u.dir)*ld,tz=w[1]+cos(u.dir)*ld;const fl=T.fl=this.tac&&(this.nogo(w[0],w[1])||this.nogo(tx,tz)||!!u.nw_);
    if(fl){/* 过桥过门、挤不下四门炮并排：排成一路，踩着前面的脚印 */const p=this.back_(u,i*(T.len+3.5)-ld);tx=p[0];tz=p[1]}
    let us=u.speed;if(this.jam(u,i,T))us=0;if(this.tac&&hyp(tx-T.x,tz-T.z)>5&&this.via(u,-1,T.x,T.z,tx,tz,T)){const v=[T.vx,T.vz];tx=v[0];tz=v[1]}
    const q=us===0&&u.speed>.3&&i>0;if(q)T.speed(0,dt);T.steer(tx,tz,us,q?0:max(u.run&&(!sp.seat||T.sit>=.99||this.t-u.twT>30)?sp.r:sp.v,1.5),dt,this.tac?(a,b,x,z)=>{this.keep(a,b,x,z,1.2,0);return[this.KX,this.KZ]}:null)}
   else if(u.tw===3&&T.on){/* 进阵地：绕到炮位后头，炮口正好朝前，再摘钩 */const D=u.dir,F=T.F;if(!F||hyp(F[0]-w[0],F[1]-w[1])>1||abs(wrap(F[2]-D))>.2){T.F=[w[0],w[1],D];T.Q=null;for(const a of[2.5,-2,-6]){const Q=into(T,w[0]+sin(D)*a,w[1]+cos(D)*a,D+PI,T.len+a);if(this.clear_(Q)){T.Q=Q;break}}T.Q??=[]}
    if(T.follow(vm*(u.run?1.25:1),dt)){if(T.v<.1){this.unhk_(g);T.md='park';T.F=null}}}
   else if(u.tw===1&&T.ok&&!T.on&&T.md==='come'){const q=u.path?.[0],p=q&&hyp(q[0]-u.x,q[1]-u.z)>12?q:u.path?.[1]||[u.gx??u.x,u.gz??u.z];this.come_(g,T,atan2(p[0]-u.x,p[1]-u.z),vm,dt)}
   else if(!T.on&&T.md==='park'){const D=u.dir;if(!T.Q){const p=this.pk_(u,i),l=hyp(p[0]-T.x,p[1]-T.z);if(u.tw!==1&&(l>(T.v?.6:4.5)||abs(wrap(T.d-D))>.9)&&(u.speed<.1&&u.still>1||l>16)&&!(T.wt>this.t)){if(l>60){T.steer(p[0],p[1],1.5,vm,dt)}else{const Q=curve(T.x,T.z,T.d,p[0],p[1],D);T.Q=this.clear_(Q)?Q:null;if(!T.Q)T.wt=this.t+12}}else T.speed(0,dt)}
    if(T.Q)T.follow(vm,dt);else if(T.v>0&&!T.Q){/* 收住脚 */const s=T.v*dt;T.go(T.x+sin(T.d)*s,T.z+cos(T.d)*s,T.d)}}
   else if(T.md==='tag'||T.md==='no'){/* 没赶上的、过不来的：空车跟在后头 */const p=this.back_(u,24+i*16);if(hyp(p[0]-T.x,p[1]-T.z)>8)T.steer(p[0],p[1],u.speed,vm,dt);else T.speed(0,dt);if(!u.tw)T.md='park'}
   else T.speed(0,dt);
   T.rows();if(T.on)T.drag(g,dt)})},
 // 沿着部队走过的脚印往回数 s 米（负数是往前）
 back_(u,s){if(s<0||!u.bc)return[u.x-sin(u.dir)*s,u.z-cos(u.dir)*s];let x=u.x,z=u.z;const B=u.bc;for(let i=B.length-1;i>=0;i--){const l=hyp(B[i][0]-x,B[i][1]-z);if(l>1e-6&&s<=l)return[x+(B[i][0]-x)*s/l,z+(B[i][1]-z)*s/l];s-=l;x=B[i][0];z=B[i][1]}return[x-sin(u.dir)*s,z-cos(u.dir)*s]},
 // 挂炮、摘炮的时候炮手把炮推到哪儿、朝哪
 hand(g){const T=g.T;if(!T||T.md!=='come'||!T.F)return null;const a=(T.Q?T.H:T.L.d);if(T.Q)return[g.x,g.z,a+PI,1];const h=T.hook();return[h[0]-sin(T.L.d)*T.lg,h[1]-cos(T.L.d)*T.lg,a+PI,1]},
 // 快步赶路：炮手三个坐弹箱，三个骑右边的马。坐稳了位置就跟着车走。返回真：这个人不用自己走
 seat(u,i){const g=u.guns[(i-u.o)/6|0],T=g?.T,c=(i-u.o)%6;if(!T?.on||!T.sp.seat||!(T.ride=(u.tw===2||u.tw===1)&&(u.run||!!T.sp.all))&&!(this.sd[i]&&T.v>1.2)){if(this.sd[i]){this.sd[i]=0;this.say({k:'seat',i,on:0})}return false}
  const p=this.spot(T,g,c),d=hyp(p[0]-this.x[i],p[1]-this.z[i]);if(!this.sd[i]){if(d>2.3||this.t<this.dl[i])return false;this.sd[i]=p[3];this.say({k:'seat',i,on:1})}
  this.sd[i]=p[3];this.x[i]=p[0];this.z[i]=p[1];this.dir[i]=p[2];this.v[i]=T.v;this.mo[i]=0;if(this.st[i]!==1)this.set(i,1);return true},
 // 座位：1 弹箱，2 骑马，3 炮架尾上
 spot(T,g,c){const l=T.L;if(c<3){const o=(c-1)*.40,s=sin(l.d),q=cos(l.d);return[l.x+q*o-s*.02,l.z-s*o-q*.02,l.d,1]}const r=T.rn-1-(c-3),i=r*2+1;if(T.f===2&&r>=0&&T.al[i]){const p=T.R[r];return[p.x-cos(p.d)*.56,p.z+sin(p.d)*.56,p.d,2,r]}const s=sin(g.dir),q=cos(g.dir),b=-.55-.45*(c-3);return[g.x+s*b,g.z+q*b,wrap(g.dir+PI),3]},
 // 炮队挨了打：马是最大的靶子
 hurt(u,gi){const g=u.guns?.[gi],T=g?.T;if(!T||!T.n||this.r()>(T.on?.55:.07))return;const d=T.lose(()=>this.r());if(d)this.say({k:'hdie',u:u.id,g:gi,...d})}
};
// 炮手跟着炮车走时站的位置（以前车轴为原点）；坐车时坐哪（见 view）
export const RIDE=(T,c)=>c<3?SIDE[c]:T.f===2&&T.rn>c-3?[-1.35,2.42+(c-3)*PITCH]:[c&1?-1.2:1.2,-1.9+(c-3)*.4];
export const SIDE=[[-1.75,1.0],[1.75,.8],[-1.8,-1.2],[1.8,-1.4],[-1.75,-3.3],[1.75,-3.5]];
