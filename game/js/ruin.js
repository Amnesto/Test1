// 炮弹打在建筑上会怎样：侵彻、破口、爆炸、起火、垮塌。纯规则，没有画面（画面在 wreck.js）。
// 侵彻用庞赛莱公式：阻力 = 截面 × α(1+βv²)，α 是材料的强度（帕），于是 深度 = m/(2Aαβ)·ln(1+βv²)。
// 弹丸飞行中按阻力掉速：v = v0·e^(-距离/Λ)。爆炸破坏的半径跟装药量的立方根走。
import {WMAT,wallOf} from './ruinmat.js';import {reprep} from './tac.js';import {cored,cols,colAt,boxes as cbox,gapH,LOW} from './core.js';
const {abs,min,max,hypot:hyp,sin,cos,atan2,PI,floor,sqrt,round,exp,log,cbrt,ceil}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x;
// 每种炮的弹丸：[弹重 kg, 口径 m, 初速 m/s, 装药 kg（折算成高爆药）, 1=长形弹]。没列的按 6 磅炮算
const S12=[6.0,.118,430,.10],S9=[4.1,.103,425,.07],S8=[4.0,.102,425,.07],S6=[2.75,.090,430,.05],S4=[1.95,.081,430,.04];
export const PH={fr_art:S12,pr_art:S12,px_art:S12,au_art:S12,fk_art:S12,ge_art:S12,ao_art:S12,ru_art:S12,us_art:S12,cs_art:S12,rs_art:S12,br_art:S9,bc_art:S9,ep_art:S8,ep_art4:S4,am_art:S12,am_art6:S6,am_big:[10.9,.142,450,0],
 fr_art6:S6,br_art6:S6,pr_art6:S6,ao_art6:S6,sw_art:[1.5,.075,380,0],hr_art:[10.9,.145,390,0],es_art:[3.8,.105,360,0],fv_art:[4.0,.105,380,0],sp_art:[4.6,.110,390,0],fb_art:[4.2,.105,400,0],
 mg_art:[2.6,.100,200,0],pt_art:[3.8,.105,360,0],te_art:[4.0,.105,370,0],ec_art:[4.0,.105,380,0],nd_art:[4.4,.108,390,0],fq_art:[3.8,.105,370,0],ot_art:[5.0,.115,360,0],
 mi_art:[.6,.048,300,0],mi_big:[4.1,.090,320,0],qb_art:[3.4,.098,320,0],qb_tq:[.055,.022,400,0],bk_art:[2.9,.090,370,0],ru_ein:[7.2,.120,340,.20],
 pk_art:[4.3,.0785,340,.10,1],fi_art:[4.0,.0865,325,.10,1],ah_art:[3.6,.081,335,.09,1],bx_art:[4.1,.076,425,.11,1],qg_art:[4.3,.075,430,.10,1],jp_art:[3.5,.075,385,.09,1],uz_art:[6.0,.081,510,.10,1],
 bw_art:[6.4,.076,480,0,1],bw_how:[22.7,.127,240,4.5,1],fz_art:[5.4,.075,550,.80,1],fz_how:[18.3,.120,285,4.2,1],gz_art:[6.8,.077,465,.45,1],gz_how:[15.7,.105,300,2.0,1]};
export const HARD={rock:1,tomb:1,ziggurat:1,teocalli:1,wreck:1,pile:1};const NOB=HARD;
export const pen=(m,D,v,M)=>m/(2*(PI*D*D/4)*M.a*M.b)*log(1+M.b*v*v);
// 打到这一刻的真实速度：b.vf 是穿墙后剩下的几成
const speed=(b)=>{const P=PH[b.u.kind]||S6,A=PI*P[1]*P[1]/4,L=2*P[0]/(1.225*A*(P[4]?.38:.8));return P[2]*exp(-hyp(b.x-b.ox,b.z-b.oz)/L)*(b.vf??1)};
// 一栋房子的结构：墙沿四周分成两米来宽的一片片，每片记还剩几成；屋顶单算
const PW=2.2;
function frame_(W,h){if(h.dm)return h.dm;const M=wallOf(W,h),n0=max(1,round(h.w/PW)),n1=max(1,round(h.d/PW)),P=[];for(let s=0;s<4;s++){const n=s%2?n1:n0,L=s%2?h.d:h.w;for(let i=0;i<n;i++)P.push({s,u:((i+.5)/n-.5)*L,w:L/n,k:1})}
 (W.hurt??=new Set).add(h);return h.dm={M,P,H:[],roof:1,down:0,c:cos(h.a),s:sin(h.a),hits:0,...(cored(h)?{K:new Float32Array(cols(h).length*2).fill(1),sg:'',sa:0}:0)}}
const loc=(h,x,z)=>{const c=cos(h.a),s=sin(h.a),a=x-h.x,e=z-h.z;return[c*a-s*e,s*a+c*e]};
const pos=(h,p)=>p.s===0?[p.u,h.d/2]:p.s===1?[h.w/2,p.u]:p.s===2?[p.u,-h.d/2]:[-h.w/2,p.u];
const near=(h,D,X,Z)=>{const e=[h.d/2-Z,h.w/2-X,h.d/2+Z,h.w/2+X],s=e.indexOf(min(...e)),u=s%2?Z:X;let b=null,bd=1e9;for(const p of D.P)if(p.s===s&&abs(p.u-u)<bd){bd=abs(p.u-u);b=p}return b};
export const FT={// 院子和工事的围墙厚度、材料
 farm:['brick',.42],usfarm:['stone',.7],manor:['stone',.45],villa:['stone',.45],church:['stone',.45],churchyard:['stone',.45],cemetery:['stone',.45],granary:['brick',.42],castle:['stone',.8],tell:['stone',.8],temple:['stone',.6],temenos:['stone',.55],station:['brick',.4],cntemple:['brick',.45],shrinefort:['wood',.12],honjin:['cloth',.02],camp:['earth',1.3],rammed:['earth',1.1],mudfort:['earth',.8],wagons:['wood',.1],pali:['wood',.24],redoubt:['earth',2.6],sandbag:['earth',.6],teofort:['stone',.8],incafort:['stone',1.2]};
export const RUIN={
 // 上一局打坏的，这一局先修好
 mend(){const W=this.w;for(const h of W.hurt||[]){h.dm=null;h.gone=h.fire=0}W.hurt=null;if(W.sv){W.bx=W.sv.bx;W.gc.set(W.sv.gc);W.bin(W.bx,'xb',(b,q)=>b.r+q);for(const q of W.bx)q.br=q.gone=0;W.nv=null;W.sv=null}this.fires=[];for(const F of this.forts)F.dm=null},
 // ---- 炮弹撞上一座房子的外墙（out：从里往外撞）。返回 true 表示这一发到此为止
 smack(b,q,g){const W=this.w,k=b.u.k;if(q.thin)return this.stake(b,q);let h=q.hs?.[0];if(q.hs?.length>1){let bd=1e9;for(const o of q.hs){const[X,Z]=loc(o,b.x,b.z),d=max(abs(X)-o.w/2,abs(Z)-o.d/2);if(d<bd){bd=d;h=o}}}
  if(!h||NOB[h.k])return this.thud(b);const D=frame_(W,h),[X,Z]=loc(h,b.x,b.z),y=b.y-q.y,out=b.bq===q,P=PH[b.u.kind]||S6;
  if(b.bq!==q){/* 从屋顶落进来的：瓦和椽子挡不住炮弹 */const[X0,Z0]=loc(h,b.x-b.vx*g,b.z-b.vz*g);if(!D.K&&abs(X0)<h.w/2&&abs(Z0)<h.d/2&&y>h.h*.7){b.bq=q;D.roof=max(0,D.roof-.03);this.say({k:'hit',x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,vz:b.vz,rk:.35,rb:0,rf:1,o:h,J:P[0]*speed(b)*.4});if(b.sh==='ball')return false;return this.inside(b,q,h,D,.35)}}
  const p=near(h,D,X,Z),cl=y>h.h?1:0;/* 打在屋面、山尖上 */
  // 这儿的墙已经没了，或者正好从前一发的洞里钻过去
  if(!D.K&&p.k<=0&&!cl){b.bq=out?null:q;return false}if(!D.K)for(const o of D.H)if(hyp(o[0]-X,o[1]-y,o[2]-Z)<o[3]*.6){b.bq=out?null:q;return false}
  const v=speed(b),M=D.M,t=cl?.12:D.K?M.t:M.t*(.3+.7*p.k)/* 啃薄了的墙下一发就容易穿 */,d=pen(P[0],P[1],v,cl?WMAT.wood:M),thru=d>t,rk=P[1]*.5+(thru?M.sp*min(t,1):min(d,1)*M.sp*.8),E=.5*P[0]*v*v;
  D.hits++;D.H.push([X,y,Z,thru?rk:rk*.5]);if(D.H.length>60)D.H.shift();
  /* 掉的面积占这片墙的几成，加上震裂的；没打穿只啃掉一层 */const loss=min(.9,PI*rk*rk/(PW*2.6)*3.8*M.cr*(thru?1:.55+.45*d/t));if(cl){D.roof=max(0,D.roof-.05);this.lid(h,D)}else this.wear(h,D,p,loss);if(D.K&&!cl)this.erode(h,D,X,Z,y,PI*rk*rk*min(d,t)*.9);
  this.say({k:'hit',x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,vz:b.vz,rk:rk*(1+.25*this.r()),rb:0,th:thru?1:0,o:h,J:P[0]*v*(thru?1-sqrt(max(.02,1-t/d)):.6)});
  const he=b.sh==='he'||b.sh==='shell';if(he){if(!thru||out){this.blast(b.x-b.vx*.004,b.y,b.z-b.vz*.004,b,0);this.burst(b,b.x-b.vx*.004,b.y,b.z-b.vz*.004,1);return true}b.bq=q;return this.inside(b,q,h,D,t)}
  if(!thru)return true;const f=sqrt(max(.02,1-t/d));b.vf=(b.vf??1)*f;b.vx*=.35+.65*f;b.vz*=.35+.65*f;b.vy*=f;b.e-=2;if(b.vf<.18||b.e<=0)return true;b.bq=out?null:q;return false},
 // 引信在墙上碰响，钻进去一两米才炸
 inside(b,q,h,D,t){const s=hyp(b.vx,b.vz)||1,r=1.2+1.6*this.r();let x=b.x+b.vx/s*r,z=b.z+b.vz/s*r;const[X,Z]=loc(h,x,z);if(abs(X)>h.w/2-.5||abs(Z)>h.d/2-.5){x=b.x;z=b.z}this.blast(x,min(b.y,q.y+h.h*.8),z,b,1);this.say({k:'burst',t:b.sh,s:(b.u.k.R||5)/7,x,y:b.y,z,in:1});return true},
 thud(b){this.say({k:'dirt',x:b.x,z:b.z,s:1.2,w:1});if(b.sh==='he'||b.sh==='shell')this.burst(b,b.x-b.vx*.006,b.y,b.z-b.vz*.006);return true},
 // 木栅：一根根原木，实心弹打断一两根接着飞；断得多了这一段就倒
 stake(b,q){const W=this.w,P=PH[b.u.kind]||S6,he=b.sh==='he'||b.sh==='shell';q.br=(q.br||0)+(he?.5+P[3]:.16+P[1]);(W.hurt??=new Set).add(q);this.say({k:'hit',x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,vz:b.vz,rk:.25,rb:0,th:1,o:q,J:P[0]*speed(b)*.15});if(q.br>=1)this.raze(q);if(he){this.burst(b,b.x,b.y,b.z);return true}b.vf=(b.vf??1)*.9;b.vx*=.94;b.vz*=.94;b.e-=.7;b.lq=q;return false},
 // 在 x,y,z 炸开：半径按装药立方根，屋里炸更狠（气浪出不去，四面墙一起往外推）
 blast(x,y,z,b,inn){const P=PH[b.u.kind]||S6,W0=P[3];if(!(W0>0)||!this.tac&&!this.forts.length)return;const c=cbrt(W0),L=this.w.boxes?.(x,z),boom=(o,R)=>this.say({k:'hit',x,y,z,vx:b.vx,vy:b.vy,vz:b.vz,rk:0,rb:R,in:inn,o});const S=new Set;if(L)for(const q of L){if(q.thin){if(hyp(q.x-x,q.z-z)<q.r+c){const a=x-q.x,e=z-q.z,o=max(0,abs(q.c*a-q.s*e)-q.w),i=abs(q.s*a+q.c*e);if(hyp(o,i)<1.5*c){q.br=(q.br||0)+W0*.6+.25;(this.w.hurt??=new Set).add(q);boom(q,1.5*c);if(q.br>=1)S.add(q)}}continue}
   for(const h of q.hs||[]){if(NOB[h.k])continue;const[X,Z]=loc(h,x,z),M=wallOf(this.w,h),R=M.bl*c*(inn?1.35:1);const o=hyp(max(0,abs(X)-h.w/2),max(0,abs(Z)-h.d/2),max(0,y-q.y-h.h-2));if(o>R*1.15)continue;const D=frame_(this.w,h);boom(h,R);
    for(const p of D.P){if(p.k<=0)continue;const e=pos(h,p),d=max(.6,hyp(e[0]-X,e[1]-Z,max(0,y-q.y-h.h)));this.wear(h,D,p,min(1,(R/d)**2*.62),1)}D.roof=max(0,D.roof-min(.6,(R/max(1.2,D.K?abs(h.h+1.5-(y-q.y)):h.h-(y-q.y)))**2*.5*20/(20+h.w*h.d*.4)));this.lid(h,D);if(D.K&&!D.er){D.er=1;this.erode(h,D,X,Z,y-q.y,2.1*R*R*R*max(0,1-o/R)*(.5+.5*min(1,(abs(X)<h.w/2&&abs(Z)<h.d/2)?1:.4)));D.er=0}
    /* 起火：爆炸弹里的火药、碎木和干草 */if(!h.fire&&this.r()<M.fi*(b.sh==='he'?.7:1)*(inn?1.5:.7)*(this.sc.mud?.3:1))this.ignite(h)}}
  for(const q of S)this.raze(q);this.fortBlast(x,y,z,c,b)},
 // 一片墙挨了多少；塌了的话旁边的跟着受力
 wear(h,D,p,k,q){if(p.k<=0||h.gone)return;p.k-=k;if(p.k>.34)return;p.k=0;const e=pos(h,p),x=h.x+D.c*e[0]+D.s*e[1],z=h.z-D.s*e[0]+D.c*e[1];this.say({k:'fall',x,z,w:p.w/2+.25,a:h.a+(p.s*PI/2),o:h});
  const n=D.P.length,i=D.P.indexOf(p);for(const j of[i-1,i+1]){const o=D.P[(j+n)%n];if(o.k>0)o.k-=.10*D.M.cr}D.roof=max(0,D.roof-.7/n);this.lid(h,D);
  let f=0;const S=[0,0,0,0],N=[0,0,0,0];for(const o of D.P){N[o.s]++;if(o.k<=0){f++;S[o.s]++}}const sd=S.filter((v,i)=>v===N[i]&&N[i]>1).length;if(!D.K&&(f/n>(D.roof>0?.45:.36)||sd>=2))this.raze(h)},
 // 厚墙的芯子：炸掉、啃掉多少方土石，就按底下掏空、上头垮下来算，记到最近的几段上。两边高差太大也跟着塌
 erode(h,D,X,Z,y,V){if(h.gone||!(V>0))return;const L=cols(h),K=D.K,n=L.length,f=Z>=0?0:1,i0=colAt(L,X);V*=2.4-1.4*clamp(y/h.h,0,1);for(const[o,w]of[[0,.5],[-1,.25],[1,.25]]){const i=clamp(i0+o,0,n-1),e=L[i],cv=(e.b-e.a)*h.d/2*h.h*(e.sp?.35:1);let v=V*w;for(const q of[f,1-f]){const k=i*2+q,a=min(K[k],v/cv);K[k]-=a;v-=a*cv;if(v<=0)break}}
  for(let i=0;i<n;i++)for(const q of[0,1]){const k=i*2+q;K[k]=min(K[k],K[i*2+1-q]+.6);for(const j of[i-1,i+1])if(L[j]&&L[j].sp===L[i].sp)K[k]=min(K[k],K[j*2+q]+.75)}
  if(h.k==='gate'){/* 门洞两边的墩子垮了，拱顶就没了着落 */const S=L.map((e,i)=>e.sp?i:-1).filter(i=>i>=0),a=S[0]-1,b=S[S.length-1]+1,T=i=>max(K[i*2],K[i*2+1]);if(T(a)<.6||T(b)<.6||S.some(i=>T(i)*h.h<gapH(h)+1))for(const i of S)K[i*2]=K[i*2+1]=0}
  let s=0,m=0,sg='',dn=[],a=null;for(let i=0;i<n;i++){const t=max(K[i*2],K[i*2+1])*h.h,u=t>LOW,w=L[i].sp?.35:1;s+=(K[i*2]+K[i*2+1])/2*w;m+=w;sg+=u?Math.ceil(t/1.4):'.';if(!u&&!L[i].sp){a??=L[i].a}if((u||L[i].sp||i===n-1)&&a!==null){dn.push([a,u||L[i].sp?L[i].a:L[i].b]);a=null}}
  if(s/m<(h.k==='gate'?.45:.3)){for(let i=0;i<n*2;i++)K[i]=min(K[i],(.6+.7*this.r())/h.h);D.dn=null;this.say({k:'core',o:h,K:K.slice()});return this.raze(h)}
  if(abs(s/m-D.sa)>.006||sg!==D.sg){D.sa=s/m;this.say({k:'core',o:h,K:K.slice()})}
  if(sg!==D.sg){const W=this.w,o=D.sg,up=t=>t.replace(/[^.]/g,'#');D.sg=sg;D.dn=dn.length?dn:null;this.keepw();W.bx=W.bx.filter(q=>q.hs?.[0]!==h);W.bx.push(...cbox(W,h,K));W.bin(W.bx,'xb',(b,q)=>b.r+q);for(const b of this.balls)if(b.bq?.hs?.[0]===h)b.bq=null;if(up(sg)!==up(o)&&W.nv)reprep(W)}},
 keepw(){const W=this.w;if(!W.sv)W.sv={bx:W.bx,gc:W.gc.slice()}},
 // 屋顶没了支撑，整个掉进屋里
 lid(h,D){if(D.roof>0||D.rf||h.gone||D.K&&h.k==='cwall')return;D.rf=1;this.say({k:'roof',x:h.x,z:h.z,o:h})},
 // 整栋垮掉：不再挡人挡炮，地上留一堆瓦砾
 raze(o){const W=this.w;if(o.gone)return;o.gone=1;this.keepw();let G=null;if(o.thin)W.bx=W.bx.filter(q=>q!==o);else{const q=W.bx.find(q=>q.hs?.includes(o));if(q){W.bx=W.bx.filter(e=>e!==q&&!(e.hs?.length===1&&e.hs[0]===o));/* 连排的只塌这一间，两头的还挡着 */const L=q.hs.filter(h=>!h.gone);if(q.hs.length>1){let g=[];for(const h of q.hs){if(h.gone){if(g.length)W.bx.push(W.box_(g));g=[]}else g.push(h)}if(g.length)W.bx.push(W.box_(g))}}
   const c=cos(o.a),s=sin(o.a);for(let j=max(0,(o.z-o.r+700)>>2);j<=min(349,(o.z+o.r+700)>>2);j++)for(let i=max(0,(o.x-o.r+700)>>2);i<=min(349,(o.x+o.r+700)>>2);i++){const k=j*350+i;if(W.gc[k]!==8)continue;const x=-698+4*i-o.x,z=-698+4*j-o.z;if(abs(c*x-s*z)<o.w/2+3&&abs(s*x+c*z)<o.d/2+3)W.gc[k]=10}}
  W.bin(W.bx,'xb',(b,q)=>b.r+q);if(W.nv)reprep(W);this.say({k:'raze',x:o.x,z:o.z,w:o.w*(o.thin?1:.5),d:o.d*(o.thin?1:.5),a:o.thin?atan2(o.s,o.c):o.a,o});for(const b of this.balls)if(b.bq)b.bq=null},
 // ---- 火 ----
 ignite(h){if(h.fire||h.gone||!this.fires)return;const M=wallOf(this.w,h);if(!(M.fi>0))return;h.fire=.02;(this.w.hurt??=new Set).add(h);this.fires.push(h);this.say({k:'fire',x:h.x,z:h.z,o:h})},
 // 每秒一次：火势往上长，草顶一分多钟烧穿，木屋烧塌，砖石屋只剩墙；挨得近的会引着
 burn(){for(let i=this.fires.length-1;i>=0;i--){const h=this.fires[i];if(h.fort){this.fortBurn(h);continue}const M=wallOf(this.w,h);h.fire+=M.bs*(this.sc.mud?.5:1)*(.8+.4*this.r());this.say({k:'heat',x:h.x,z:h.z,f:h.fire,o:h});
   if(h.fire>.55&&h.fire<1.1&&this.r()<.012*M.fi*4){const hs=this.w.hs,q=hs[this.r()*hs.length|0];let b=null,bd=5;for(const o of hs)if(o!==h&&!o.gone&&!o.fire){const[X,Z]=loc(h,o.x,o.z),d=hyp(max(0,abs(X)-h.w/2),max(0,abs(Z)-h.d/2))-min(o.w,o.d)/2;if(d<bd){bd=d;b=o}}if(b&&wallOf(this.w,b).fi>.1)this.ignite(b)}
   if(h.fire>1&&!h.gone){if(M.wd)this.raze(h);else{const D=frame_(this.w,h);D.roof=0;this.lid(h,D);for(const p of D.P)if(p.k>0&&this.r()<.03)this.wear(h,D,p,.4)}}if(h.fire>1.9)this.fires.splice(i,1)}},
 // ---- 能驻守的院子：围墙一圈，里头的房子算一个整体 ----
 fdm(F){if(F.dm)return F.dm;const[m,t]=FT[F.k]||['brick',.42],w=F.x1-F.x0,d=F.z1-F.z0,P=[];for(let s=0;s<4;s++){const L=s%2?d:w,n=max(2,round(L/3));for(let i=0;i<n;i++)P.push({s,u:((i+.5)/n-.5)*L,w:L/n,k:1})}const M=WMAT[m];return F.dm={M,t,P,core:1,big:max(.6,w*d/1600),fail:0}},
 // 院墙和房子还能挡多少：0 完好，1 全打烂了
 ru(F){return F?.dm?F.ruin||0:0},
 fortWear(F,x,z,k,R=0){const D=this.fdm(F),X=x-(F.x0+F.x1)/2,Z=z-(F.z0+F.z1)/2,w=(F.x1-F.x0)/2,d=(F.z1-F.z0)/2;let e=0;for(const p of D.P){if(p.k<=0)continue;const a=p.s===0?[p.u,d]:p.s===1?[w,p.u]:p.s===2?[p.u,-d]:[-w,p.u],r=hyp(a[0]-X,a[1]-Z);if(r>p.w*.5+max(.8,R))continue;p.k-=R?min(1,(R/max(.7,r-p.w*.3))**2*.6):k;e=1;if(p.k<=.3){p.k=0;D.fail++;this.say({k:'fall',x:(F.x0+F.x1)/2+a[0],z:(F.z0+F.z1)/2+a[1],w:p.w/2+.15,a:p.s*PI/2,o:F})}}
  if(!e)D.core=max(0,D.core-(R?R*R*.016:k*.13)/D.big);const o=F.ruin||0;F.ruin=clamp(.55*D.fail/D.P.length*1.25+.6*(1-D.core),0,1);if(o<.35&&F.ruin>=.35)this.say({k:'msg',side:F.unit?.n>0?F.unit.side:-1,s:`${F.name}的墙被打开了几个大口子`,bad:1,good:F.unit?.n>0?1-F.unit.side:undefined});if(o<.75&&F.ruin>=.75)this.say({k:'msg',side:F.unit?.n>0?F.unit.side:-1,s:`${F.name}快被轰平了`,good:F.unit?.n>0?1-F.unit.side:undefined})},
 fortBlast(x,y,z,c,b){for(const F of this.forts){if(x<F.x0-3||x>F.x1+3||z<F.z0-3||z>F.z1+3)continue;const D=this.fdm(F),R=D.M.bl*c;this.say({k:'hit',x,y,z,vx:b.vx,vy:b.vy,vz:b.vz,rk:0,rb:R*1.15,o:F});this.fortWear(F,x,z,0,R);if(!F.fire&&D.M.k!=='earth'&&this.r()<.05*(b.sh==='he'?.7:1)*(1+c)&&this.fires){F.fire=.02;F.fort=1;this.fires.push(F);this.say({k:'fire',x:(F.x0+F.x1)/2,z:(F.z0+F.z1)/2,o:F});this.say({k:'msg',side:F.unit?.n>0?F.unit.side:-1,s:`${F.name}起火了`,good:F.unit?.n>0?1-F.unit.side:undefined})}}},
 // 院子着火：烧屋顶，烟熏火燎，守军挨着难受
 fortBurn(F){F.fire+=.009*(this.sc.mud?.5:1);this.say({k:'heat',x:(F.x0+F.x1)/2,z:(F.z0+F.z1)/2,f:F.fire,o:F});if(F.dm){F.dm.core=max(0,F.dm.core-.0035);this.fortWear(F,1e5,1e5,0)}const u=F.unit;if(u?.n>0&&F.fire>.25&&F.fire<1.1){this.dm(u,'fire',.10);if(this.r()<.05){const j=this.pick(u);if(j>=0)this.kill(j,-1,{side:1-u.side,x:u.x,z:u.z,get kills(){return 0},set kills(v){}},'c')}}if(F.fire>1.6){F.fire=0;F.fort=0;const i=this.fires.indexOf(F);if(i>=0)this.fires.splice(i,1)}},
 // 炮弹落进院子范围：先过围墙，再撞上里头的房子
 fortShell(b,F){const P=PH[b.u.kind]||S6,D=this.fdm(F),v=speed(b),d=pen(P[0],P[1],v,D.M),thru=d>D.t,rk=P[1]*.5+(thru?D.M.sp*min(D.t,1):min(d,1)*D.M.sp*.8);this.say({k:'hit',x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,vz:b.vz,rk:rk*1.15,rb:0,th:thru?1:0,o:F,J:P[0]*v*(thru?1-sqrt(max(.02,1-D.t/d)):.6)});this.fortWear(F,b.x,b.z,min(.8,PI*rk*rk/(3*1.5)*3*D.M.cr*(thru?1:.5)));if(b.sh==='he'||b.sh==='shell')this.blast(b.x,b.y,b.z,b,1)}
};
