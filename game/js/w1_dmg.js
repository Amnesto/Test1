// 坦克、装甲车的真实损伤。没有血条：每发炮弹顺着弹道找到打在哪块钢板上，按厚度和角度算穿没穿；穿进去以后，弹体和崩落的碎片碰到谁、碰到什么，就伤谁、坏什么。
// 车里每个人各有各的位置和差事：驾驶员倒了车就停，装填手倒了装得慢，炮手倒了主炮就哑，直到别人换过来顶上。
import {VEH} from './w1_arms.js';import {CREW3,SPF3} from './w3_arms.js';import {BOX} from './w1_box.js';import {DT} from './sim.js';
const {PI,sin,cos,min,max,hypot:hyp,abs,exp,sqrt,floor,round,atan2}=Math;const clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
const NM={c:'车长',g:'炮手',l:'装填手',d:'驾驶员',r:'前机枪手',m:'机枪手',e:'机械师',f:'副驾驶',b:'后驾驶员',k:'无线电员',cg:'车长兼炮手',cl:'车长兼装填',cd:'车长兼驾驶',lk:'装填手'},RK={g:0,cg:0,d:1,cd:1,l:2,lk:2,cl:2,m:3,r:3,b:4,c:4,f:5,k:5,e:6};
// 每辆车坐着谁。写法：差事 + 左右(L R C) + 可选的 h 坐在车身里 / t 在炮塔里 + 可选 @前后位置。
// w 每件武器归第几个座位管；ld 哪个座位给第几件武器装弹；en 发动机在前 F、中 M、后 R；op 敞着顶的程度（1 是整车没顶）
const CREW={...CREW3,
 car:{s:'dRh@.28 cLh@.35 mLh@-.85 mRh@-1.1',w:[1,2],en:'M',op:.35},mat:{s:'cL gL lR dC',w:[1,1],ld:{0:2}},cro:{s:'cL gL lR dR rL',w:[1,1,4],ld:{0:2}},chu:{s:'cL gL lR dR rL',w:[1,1,4],ld:{0:2}},fir:{s:'cR gR lL dL',w:[1,1],ld:{0:2}},
 p178:{s:'cL gR dL bRh@-1.1',w:[1,1],ld:{0:0}},r35:{s:'cgC dC',w:[0,0]},s35:{s:'cgC dL lkR',w:[0,0],ld:{0:2}},b1:{s:'cgC dL lCh@-.2 kR',w:[0,1,0],ld:{1:2}},
 s251:{s:'dL cCh@-.25 mCh@-2.1 kR',w:[1,2],en:'F',op:.35},s222:{s:'dC cL gR',w:[2,2],op:.2},p3:{s:'cC gL lR dL rR',w:[1,1,4],ld:{0:2}},p4:{s:'cC gL lR dL rR',w:[1,1,4],ld:{0:2}},stg3:{s:'cLh@-.55 gLh@.25 lRh@-.2 dL',w:[1,2],ld:{0:2}},pan:{s:'cL gL lR dL rR',w:[1,1,4],ld:{0:2}},tig:{s:'cL gL lR dL rR',w:[1,1,4],ld:{0:2}},
 m8:{s:'clR gL dL fR',w:[1,1],ld:{0:0},op:.2},m5:{s:'clR gL dL rR',w:[1,1,3],ld:{0:0}},she:{s:'cR gR lL dL rR',w:[1,1,4],ld:{0:2}},m10:{s:'cR gL lR dL fR',w:[1,0],ld:{0:2},op:.35},
 ab41:{s:'cgC dL mRh@-1.4 bLh@-1.5',w:[0,0,2]},l6:{s:'cgC dR',w:[0,0]},m13:{s:'cgR lL dL rR',w:[0,0,3],ld:{0:1}},sem:{s:'cgLh@.35 lRh@-.2 dL',w:[0],ld:{0:1}},
 ba10:{s:'cR gL dL fR',w:[1,1],ld:{0:0},en:'F'},t26:{s:'clR gL dR',w:[1,1],ld:{0:0}},t34:{s:'cgL lR dL rR',w:[0,0,3],ld:{0:1}},t85:{s:'cL gL lR dL rR',w:[1,1,4],ld:{0:2}},kv1:{s:'cR gL lR dC rL',w:[1,1,4],ld:{0:2}},su76:{s:'cRh@-.9 gLh@-.5 lRh@-1.5 dC',w:[1],ld:{0:2},en:'S',op:.35},is2:{s:'cL gL lR dC',w:[1,1],ld:{0:2}},
 tk94:{s:'cgC dR',w:[0],en:'S'},ha95:{s:'cgC dR rL',w:[0,0,2]},chi:{s:'clR gL dR rL',w:[1,0,3],ld:{0:0}},shi:{s:'cR gL lR dR rL',w:[1,2,4],ld:{0:2}},vic:{s:'clL gR dR',w:[1,1],ld:{0:0}},m3a3:{s:'clR gL dL rR',w:[1,1,3],ld:{0:0}},
 // 防空车
 m16:{s:'dLh@.55 cRh@.55 gCh@-1.5 lLh@-1.9 lRh@-1.9',w:[2],ld:{0:3},en:'F',op:.7},cruaa:{s:'cL gR lL dR',w:[1],ld:{0:2},op:.25},sdk7:{s:'dLh@.9 cRh@.9 gCh@-1.4 lLh@-1.6 lRh@-1.6 kRh@-2.4',w:[2],ld:{0:3},en:'F',op:1},gaz:{s:'dLh@.8 cRh@.8 gCh@-1.7 lLh@-1.5',w:[2],ld:{0:3},en:'F',op:1},t94a:{s:'dRh@.8 cLh@.8 gRh@-1.5 lLh@-1.4 kLh@-2.2',w:[2],ld:{0:3},en:'F',op:1},dov:{s:'dRh@.7 cLh@.7 gLh@-1.6 lRh@-1.4 kLh@-2.4',w:[2],ld:{0:3},en:'F',op:1},laf:{s:'dLh@.5 cRh@.5 gCh@-1.6 lLh@-1.4',w:[2],ld:{0:3},en:'F',op:1},frd:{s:'dLh@.8 cRh@.8 gRh@-1.7 lLh@-1.5 kLh@-2.4',w:[2],ld:{0:3},en:'F',op:1},
 // 一战
 mk5:{s:'cL@2.2 dR@2.2 gL@.9 gR@.9 lL@.3 lR@.3 mL@-1.0 mR@-1.0',w:[2,3,0,6,7],ld:{0:4,1:5},en:'M'},mk5f:{s:'cL@2.2 dR@2.2 mL@1.2 mR@1.2 mL@-.5 mR@-.5 eC@-1.6 eC@-2.2',w:[0,2,3,4,5],en:'M'},whi:{s:'dR@-.5 cL@-.7 mC@-1.4',w:[1,2,2],en:'F'},
 ft:{s:'cgCt dC@1.2',w:[0]},ftm:{s:'cgCt dC@1.2',w:[0]},sch:{s:'cdL@1.7 gR@1.3 lR@.8 mL@-.3 mR@-.3 eC@-1.2',w:[1,3,4],ld:{0:2},en:'F'},
 a7v:{s:'cL@.2 dR@.2 gC@2.7 lL@2.5 lR@2.2 eC@-.4 eC@.6 mL@1.3 kL@1.0 mL@-1.3 kL@-1.6 mR@1.3 kR@1.0 mR@-1.3 kR@-1.6 mC@-2.9 kC@-2.6 kR@-.2',w:[2,7,9,11,13,15],ld:{0:3},en:'M'},
 lan:{s:'cR@.4 dL@.5 mCt mCt eC@-.8 kR@-1.2',w:[2,3],en:'F'},aus:{s:'cR@.4 dL@.5 mCt mCu bC@-1.5',w:[2,3],en:'F'},jun:{s:'cR@.4 dL@.5 mC@.6 mL@-.8 mR@-.8',w:[2,3,4],en:'F'}};
// 部件叫什么
export const PN={L:['左履带','左侧车轮'],R:['右履带','右侧车轮'],eng:['发动机'],trn:['传动装置'],fuel:['油箱'],amm:['弹药架'],ring:['炮塔座圈'],opt:['瞄准镜']};
// 一辆车的内部布置：座位、部件盒子、外壳盒子。第一次用到时算好
const MEMO={};
export function LAY(k){if(MEMO[k])return MEMO[k];const V=VEH[k],B=BOX[k],C=CREW[k],h=B.h,ti=B.t?B.t[0]:h[0]*.68,yt=B.t?min(B.t[2],h[2]-.35):.85,y0=h[1],y1=h[2],U=B.u||[],en=C.en||'R',S=[];
 for(const q of C.s.split(' ')){const m=/^([a-z]+?)([LRC])([htu])?(?:@(-?[\d.]+))?$/.exec(q),r=m[1],s=m[2]==='L'?1:m[2]==='R'?-1:0,tu=m[3]==='h'?-1:m[3]==='u'?1:m[3]==='t'||U.length&&!m[4]&&/^(c|g|l|cg|cl)$/.test(r)?0:-1;let x,y,z;
  if(tu>=0){const T=U[tu];x=s*T[3]*.42;z=r==='g'?T[7]*.28:r==='cg'?-.05:r[0]==='c'?T[6]*.36:-.10;y=max(y0+.12-T[1],T[5]-1.18)}else{x=s*ti*.55;z=m[4]!==undefined?+m[4]:en==='F'?h[4]-1.9:h[4]-.95;y=max(y0+.14,min(yt+.1,y1-1.12))}
  S.push({r,n:NM[r],k:RK[r],x,y,z,tu,s})}
 const L=h[4]-h[3],ez=en==='F'?[h[4]-1.35,h[4]-.35]:en==='M'?[-.9,.6]:en==='S'?[h[4]-2.0,h[4]-.8]:[h[3]+.2,h[3]+.2+L*.24],P={eng:[-ti*(en==='S'?.05:.5),en==='S'?ti*.9:ti*.5,y0+.1,min(y1-.15,y0+1.25),...ez]},cal=max(0,...V.w.filter(w=>w.k==='gun').map(w=>w.cal));
 const fz=en==='R'?[ez[1]-.1,ez[1]+.45]:en==='F'?[ez[0]-1.6,ez[0]-1.1]:[h[3]+.15,h[3]+.75];P.fuel=[-ti*.95,ti*.95,y0+.1,min(y1-.15,y0+.75),...fz];
 if(V.trk){const sp=k in SPF?SPF[k]:-1;P.trn=sp>0?[-ti*.75,ti*.75,y0+.05,y0+.5,h[4]-.75,h[4]-.15]:[-ti*.6,ti*.6,y0+.05,y0+.65,h[3]+.1,h[3]+.6]}
 if(cal>=37){const c=U[0]?U[0][2]:en==='F'?-.2:.3;P.amm=[-ti*.95,ti*.95,y0+.12,y0+.62,c-min(1.0,L*.17),c+min(.9,L*.15)]}
 if(U.length)P.ring=[U[0][0]-U[0][3]*.95,U[0][0]+U[0][3]*.95,U[0][1]-.10,U[0][1]+.10,U[0][2]-U[0][3]*.95,U[0][2]+U[0][3]*.95];
 // 炮塔尾舱里也放炮弹
 const bus=cal>=75&&U[0]&&U[0][6]<-1.3?[-U[0][3]*.6,U[0][3]*.6,.15,U[0][5]-.15,U[0][6]+.1,U[0][6]+.6]:null;
 return MEMO[k]={S,P,bus,C,cal,ti,yt,U,h,en,dr:S.findIndex(q=>q.r==='d'||q.r==='cd'),cm:S.findIndex(q=>q.r[0]==='c'),op:C.op||0,k}}
// 主动轮在前头的（变速箱也就在前头）
const SPF=Object.fromEntries('fir she m10 m5 m3a3 p3 p4 stg3 pan tig r35 l6 m13 sem t26 vic tk94 ha95 chi shi s251 su76 m16 cruaa sdk7 '.concat(SPF3).split(' ').map(k=>[k,1]));SPF.cruaa=-1;
for(const k in VEH)if(CREW[k])VEH[k].crew=CREW[k].s.split(' ').length;
// 射线和盒子：返回 [进入的 t, 哪根轴, 正负]，没碰到返回 null
const slab=(o,d,b)=>{let t0=-1e9,t1=1e9,ax=0,sg=1;for(let i=0;i<3;i++){const lo=b[i*2],hi=b[i*2+1];if(abs(d[i])<1e-6){if(o[i]<lo||o[i]>hi)return null;continue}let a=(lo-o[i])/d[i],c=(hi-o[i])/d[i],s=-1;if(a>c){const q=a;a=c;c=q;s=1}if(a>t0){t0=a;ax=i;sg=s}if(c<t1)t1=c}return t0<=t1&&t1>0?[t0,ax,sg,t1]:null};
const YH=.98,rot=(p,a)=>{const c=cos(a),s=sin(a);return[c*p[0]-s*p[2],p[1],s*p[0]+c*p[2]]};// 世界转进车身（或车身转进炮塔）
export const DMGSIM={
 // ---------- 车组 ----------
 crewInit(u){const Y=u.L=LAY(u.vk),n=Y.S.length;u.cr=Y.S.map((q,i)=>({i,s:1,n:q.n,r:q.r,at:i}));u.hd=Y.S.map((q,i)=>i);u.rd=new Float64Array(n);u.pt={L:0,R:0,eng:0,trn:0,fuel:0,amm:0,ring:0,opt:0};u.pen=0;u.brn=0;u.fir=0;u.rep=0;u.soot=0;u.hol=[];u.crew=n;this.cond(u)},
 alv_(u){let n=0;for(const c of u.cr)if(c.s>0)n++;return n},
 // 第 k 个座位上现在有没有能干活的人：返回他的本事（1 本行，.75 顶替的，再乘伤势）；0 是没人
 man_(u,k){if(k===undefined||k<0)return 0;const c=u.cr[u.hd[k]];if(!c||c.s<=0||u.rd[k]>this.t)return 0;return(c.i===k?1:.72)*(c.s<1?.75:1)},
 // 有人倒下：要紧的位子先找人顶。从最不要紧的位子上抽人，挪过去要花时间
 fill(u){const S=u.L.S,O=S.map((q,i)=>i).sort((a,b)=>S[a].k-S[b].k||a-b);for(const k of O){const h=u.cr[u.hd[k]];if(h&&h.s>0)continue;u.hd[k]=-1;if(u.L.C.w.length&&S[k].r!=='d'&&S[k].r!=='cd'&&!u.L.C.w.includes(k)&&!Object.values(u.L.C.ld||{}).includes(k)&&S[k].r[0]!=='c')continue;/* 武器已经毁了就不用管 */if(u.L.C.w.includes(k)&&u.wp.every((p,i)=>u.L.C.w[i]!==k||p.ko))continue;
   let b=null;for(const c of u.cr){if(c.s<=0)continue;const m=min(...S.map((q,i)=>u.hd[i]===c.i?q.k:99));if(m>S[k].k&&(!b||m>b[1]||m===b[1]&&(S[c.at].tu===S[k].tu)))b=[c,m]}if(!b)continue;const c=b[0],far=S[c.at].tu!==S[k].tu;for(let i=0;i<S.length;i++)if(u.hd[i]===c.i)u.hd[i]=-1;u.hd[k]=c.i;u.rd[k]=this.t+(far?9:5)+this.r()*5;c.at=k}},
 // 一个人中了：s 0 死，.5 伤
 hitCrew(v,c,dead,by){if(c.s<=0)return 0;if(dead||c.s<1&&this.r()<.4){c.s=0;c.t=this.t;this.lostCrew=(this.lostCrew||0)+1;if(by&&by.side!==v.side){by.kills++;this.kills[1-v.side]++}return 2}c.s=.5;return 1},
 // 位子上那个人在车身坐标里的脚下位置
 seatP(v,c){const q=v.L.S[c.at];if(q.tu<0)return[q.x,q.y,q.z];const T=v.L.U[q.tu],a=this.tang(v,q.tu),p=rot([q.x,q.y,q.z],-a);return[p[0]+T[0],p[1]+T[1],p[2]+T[2]]},
 // 第 i 座炮塔现在朝哪
 tang(v,i=0){const L=v.V.w,Q=[];for(let j=0;j<L.length;j++)if(L[j].tur)Q.push(j);if(!Q.length)return 0;const j=v.L.U.length>1?Q[i]??Q[0]:Q[0];return v.wp[j]?.ang||0},
 // 车况折成 0..1：给胜负、界面、电脑用，不参与挨打的计算
 cond(u){const m=u.mob=this.mobi(u),n=this.alv_(u)/u.cr.length,g=u.L.cal?u.wp.filter(p=>p.w.k==='gun'&&!p.ko).length/u.V.w.filter(w=>w.k==='gun').length:u.wp.filter(p=>!p.ko).length/max(1,u.wp.length);u.hp=u.V.hp*clamp(.10+.42*n+.22*(u.imm?0:m)+.26*g,.05,1)},
 // 还能跑多快
 mobi(u){const P=u.pt;return(P.eng?.5:1)*(P.trn?.6:1)*(P.L===1||P.R===1?.6:1)},
 // ---------- 挨打 ----------
 // 炮弹打在车上的哪儿。d 世界里的飞行方向；top 从头顶掉下来的落点。返回 {E 进入点, D 方向, f 0正1侧2背3顶, z 'h'车身 't'炮塔 'k'履带, cs 入射角余弦}
 trace(v,d,top){const Y=v.L,h=Y.h,a=v.dir,l=hyp(...d)||1,D=rot(d.map(q=>q/l),a),H=v.V.hgt,tx=Y.ti,out=h[0];const go=(x,y,z)=>{const O=[x-D[0]*14,y-D[1]*14,z-D[2]*14];let b=null;const T=(q,zn,s,X=0)=>{if(q&&q[0]<(b?.t??1e9))b={t:q[0],ax:q[1],sg:q[2],z:zn,s,X}};T(slab(O,D,[-out,out,Y.yt,h[2],h[3],h[4]]),'h');T(slab(O,D,[-tx,tx,h[1],Y.yt,h[3],h[4]]),'h');for(const s of[1,-1]){const B=BOX[Y.k].t,x0=s>0?tx:-out,x1=s>0?out:-tx;T(B?slab(O,D,[s>0?B[0]:-B[1],s>0?B[1]:-B[0],.03,B[2],B[3],B[4]]):slab(O,D,[x0,x1,.03,.9,h[3]+.2,h[4]-.2]),'k',s)}
   Y.U.forEach((U,i)=>{const g=this.tang(v,i),o=rot([O[0]-U[0],O[1]-U[1],O[2]-U[2]],g),e=rot(D,g);T(slab(o,e,[-U[3],U[3],U[4],U[5],U[6],U[7]]),'t',i,g)});if(!b)return null;const E=[O[0]+D[0]*b.t,O[1]+D[1]*b.t,O[2]+D[2]*b.t],dd=b.z==='t'?rot(D,b.X):D;return{E,D,z:b.z,s:b.s,f:b.ax===1?3:b.ax===2?(b.sg>0?0:2):1,cs:abs(dd[b.ax])}};
  if(top){const c=cos(a),s=sin(a),dx=top[0]-v.x,dz=top[1]-v.z;return go(clamp(c*dx-s*dz,-out*.9,out*.9),h[2],clamp(s*dx+c*dz,h[3]*.95,h[4]*.95))}
  /* 弹着点上下左右散开：多半落在车身中上部 */const w=abs(D[2])*out+abs(D[0])*(h[4]-h[3])/2,nx=D[2],nz=-D[0];for(let i=0;i<4;i++){const o=(this.r()+this.r()-1)*w*(i<3?.95:.2),y=H*(.10+.86*(this.r()+this.r()+this.r())/3+(i>2?.1:0)),R=go(nx*o,y,nz*o);if(R&&R.f!==3)return R}return go(0,H*.45,0)},
 // 这一面有多厚：斜着打更厚，跳弹。V.arm 是正对着时的等效厚度
 thick(v,R,ht){const A=ht&&v.V.ah||v.V.arm,b=R.f===3?A[2]*.45:R.z==='k'?A[1]*1.05:A[R.f];return b*(.90+.24*this.r())/max(.28,R.cs)**.85},
 // 打进去以后：主弹体顺着弹道走，碎片散成一把。en 剩余的劲（0..1），ca 毫米，bu 里头炸开的射线数
 punch(v,R,en,ca,by,o={}){const Y=v.L,E=R.E,D=R.D,big=ca>=37,out=[],J=[];const jit=(s)=>{const q=[D[0]+(this.r()-.5)*s,D[1]+(this.r()-.5)*s*.7,D[2]+(this.r()-.5)*s],l=hyp(...q)||1;return q.map(x=>x/l)};J.push([E,jit(.22),o.heat?.8+en*2.6:.5+en*4.6,1]);/* 冷战的车烧柴油，细射流穿过油箱、发动机舱不一定点得着 */const sm=v.V.cw&&o.heat&&ca<100?1:0,sf=sm?.38:1;const ns=round(clamp(ca/12*(.6+en)*(o.heat?v.V.cw&&ca<100?.42:.7:1),ca>=12?2:1,12)+(o.ov||0)*5);for(let i=0;i<ns;i++)J.push([E,jit(1.15),2.3,0]);
  if(o.bu){const C=[0,1,2].map(i=>E[i]+D[i]*(.5+this.r()*.6));for(let i=0;i<o.bu;i++){const a=this.r()*6.283,y=this.r()*1.6-.9,q=sqrt(max(0,1-min(1,y*y)));J.push([C,[sin(a)*q,clamp(y,-1,1),cos(a)*q],2.0,0])}}
  const M=v.cr.filter(c=>c.s>0).map(c=>[c,this.seatP(v,c)]),H={c:[],p:new Set,fire:0,amm:0},P=Y.P,ga=this.tang(v);
  for(const[o0,d,Lm,main]of J){let left=Lm;const Q=[];for(const[c,s]of M){if(c.s<=0)continue;const k=d[0]*d[0]+d[2]*d[2],t=k<.02?0:((s[0]-o0[0])*d[0]+(s[2]-o0[2])*d[2])/k;if(t<0||t>Lm)continue;const x=o0[0]+d[0]*t-s[0],z=o0[2]+d[2]*t-s[2],y=o0[1]+d[1]*t-s[1];if(hyp(x,z)<(main?.24+ca*.0008:.22)&&y>-.05&&y<YH)Q.push([t,'c',c])}
   for(const k in P){if(k==='ring')continue;const b=slab(o0,d,P[k]);if(b&&b[0]<Lm){/* 油箱、弹药架贴着两壁 */if(k==='fuel'||k==='amm'){const t=max(0,b[0]),x=abs(o0[0]+d[0]*(t+.15));if(x<Y.ti*.42)continue}Q.push([max(0,b[0]),'p',k])}}if(Y.bus){const U=Y.U[0],b=slab(rot([o0[0]-U[0],o0[1]-U[1],o0[2]-U[2]],ga),rot(d,ga),Y.bus);if(b&&b[0]<Lm)Q.push([max(0,b[0]),'p','amm'])}
   Q.sort((a,b)=>a[0]-b[0]);for(const[t,y,q]of Q){if(t>left)break;if(y==='c'){/* 小碎片有时只是划破衣服 */if(!main&&this.r()<.45){left-=9;break}const r=this.hitCrew(v,q,this.r()<(main?(big?.80:.55):.26),by);if(r&&(r===2||!H.c.some(z=>z[0]===q)))H.c.push([q,r]);left-=main?.3:9;if(!main)break}else{const p=main?1:.0;if(q==='amm'){v.pt.amm=max(v.pt.amm,1);if(this.r()<(main?(big?sm?.48:.66:.12):.12))H.amm=1}else if(q==='fuel'){v.pt.fuel=max(v.pt.fuel,1);if(this.r()<(main?(big?.62*sf:.14):.09))H.fire=H.fire||'fuel'}else if(q==='eng'){const n=main?(big?(this.r()<(sm?.38:.62)?2:1):(this.r()<.28?2:1)):(this.r()<.10?1:0);if(n>v.pt.eng){v.pt.eng=n;H.p.add('eng')}if(p&&this.r()<(big?.45*sf:.07))H.fire=H.fire||'eng'}else if(q==='trn'){const n=main?(big?(this.r()<(sm?.35:.55)?2:1):(this.r()<.15?2:0)):0;if(n>v.pt.trn){v.pt.trn=n;H.p.add('trn')}}left-=main?1.1:9;if(!main)break}}}
  /* 炮塔中弹：座圈、炮闩 */if(R.z==='t'&&big){if(Y.P.ring&&!v.pt.ring&&this.r()<.20){v.pt.ring=2;H.p.add('ring')}if(this.r()<.13)this.gunOut(v,H)}else if(!Y.U.length&&big&&R.f===0&&this.r()<.14)this.gunOut(v,H);return H},
 gunOut(v,H){const p=v.wp.find(p=>!p.ko&&p.w.k==='gun')||v.wp.find(p=>!p.ko);if(!p)return;p.ko=1;H?.p.add('gun')},
 // 记一个弹孔，给画面用
 hole(v,R,ca,k){v.hol.push({E:R.E,D:R.D,z:R.z,s:R.s,c:ca,k,g:R.z==='t'?this.tang(v,R.s):0});if(v.hol.length>14)v.hol.shift();v.hn=(v.hn||0)+1},
 // 履带、轮子
 trkHit(v,s,n){const k=s>0?'L':'R';if(v.pt[k]>=n)return 0;v.pt[k]=n;if(n>1)this.stop_(v);return k},
 stop_(v){v.imm=1;v.path=null;v.fdir=null;v.rep=0},
 // 穿甲弹、破甲弹、反坦克枪、机关炮
 hitAP(v,d,pen,ca,by,o={}){if(v.n<1)return false;const R=this.trace(v,d,o.top);if(!R)return false;v.lastHit=this.t;v.hitN=(v.hitN||0)+1;const H={c:[],p:new Set,fire:0,amm:0};let A=this.thick(v,R,o.heat),big=ca>=37;
  /* 先碰上履带、轮子：打断，剩下的劲再碰车身 */if(R.z==='k'){const w=v.V.whl||v.V.ht&&R.E[2]>0;if(this.r()<(big?.30+ca*.004:ca>=20?.10:.02)){const k=this.trkHit(v,R.s,big&&this.r()<.8||w&&this.r()<.35?2:1);if(k)H.p.add(k)}A+=big?6:4}
  const ok=pen>A;this.hole(v,R,ca,ok?o.heat?2:1:0);if(big)v.stun=min(3,(v.stun||0)+ca*.012);else v.stun=min(1.2,(v.stun||0)+.15);
  if(ok){v.pen+=big?1:ca>=12?.2:.1;if(big)v.soot=min(.5,v.soot+.10);/* 重型破甲弹打薄皮车：不光一道射流，车壳整块被掀开，超压灌进去 */const ov=o.heat&&ca>=100?clamp(1.15-A/80,0,1):0;const G=this.punch(v,R,clamp((pen-A)/pen,.03,1),ca,by,ov?{...o,ov}:o);H.c=G.c;H.fire=G.fire;H.amm=G.amm;for(const k of G.p)H.p.add(k);if(v.car)this.cargoPen(v,ca,by,o.heat);/* 红热的碎片点着了油污、发射药 */if(big&&!H.fire&&this.r()<(v.V.cw&&o.heat&&ca<100?.07:.15)+ov*.22)H.fire='fuel'}
  else{if(big&&R.z==='t'&&v.L.P.ring&&!v.pt.ring&&this.r()<.03+ca*.0005){v.pt.ring=2;H.p.add('ring')}if(big&&R.f===0&&this.r()<.035)this.gunOut(v,H);if(big&&!v.pt.opt&&R.f<2&&this.r()<.06){v.pt.opt=1;H.p.add('opt')}}
  this.after(v,H,by,ok,big,ca,o);return ok},
 // 高爆弹直接砸在车上
 hitHE(v,d,kg,pen,by,o={}){if(v.n<1)return;const R=this.trace(v,d,o.top);if(!R)return;v.lastHit=this.t;const H={c:[],p:new Set,fire:0,amm:0},A=this.thick(v,R)*(R.z==='k'?1.2:1),ok=pen>A,Y=v.L;v.stun=min(5,(v.stun||0)+.4+kg*.10);this.hole(v,R,30+kg*4,ok?3:4);v.soot=min(.6,v.soot+.06+kg*.006);
  if(ok){v.pen++;const G=this.punch(v,R,.5,40+kg*2,by,{bu:round(clamp(7+kg*1.1,8,34))});H.c=G.c;H.fire=G.fire;H.amm=G.amm;for(const k of G.p)H.p.add(k);if(v.car)this.cargoPen(v,40+kg*3,by,0)}
  else if(kg>12)for(const c of v.cr)if(c.s>0&&this.r()<(kg-8)*.0045){const r=this.hitCrew(v,c,this.r()<.25,by);H.c.push([c,r])}
  /* 外头的零碎：履带、瞄准镜、炮管、座圈 */const low=R.z==='k'||R.E[1]<Y.yt+.2;for(const s of[1,-1]){const near=R.z==='k'?R.s===s:R.f===1?(R.E[0]>0)===(s>0):true,p=(near?(low?.16+kg*.030:.03+kg*.010):.02+kg*.006)*(v.V.whl?1.2:1);if(this.r()<p){const k=this.trkHit(v,s,kg>5||this.r()<.5?2:1);if(k)H.p.add(k)}}
  if(!v.pt.opt&&this.r()<.05+kg*.012){v.pt.opt=1;H.p.add('opt')}if(R.z==='t'&&Y.P.ring&&!v.pt.ring&&this.r()<kg*.011){v.pt.ring=2;H.p.add('ring')}if(R.f===0&&this.r()<kg*.009)this.gunOut(v,H);if(Y.en!=='M'&&R.f===(Y.en==='R'?2:0)&&!v.pt.eng&&this.r()<kg*.02){v.pt.eng=1;H.p.add('eng');if(this.r()<.2)H.fire='eng'}
  this.after(v,H,by,ok,1,40+kg*3)},
 // 炸在旁边：弹片、冲击波。d 离车身多远
 near_(v,x,z,kg,R,d,by,air,hg){if(v.n<1)return;const V=v.V,Y=v.L,H={c:[],p:new Set,fire:0,amm:0},k=max(0,1-d/max(2.6,R*.45)),q=kg*k;if(q<=0)return;const a=wrap(atan2(x-v.x,z-v.z)-v.dir),s=sin(a)>0?1:-1;v.stun=min(4,(v.stun||0)+q*.05);
  if(this.r()<min(.75,q*.013*(V.whl?1.5:1))){const e=this.trkHit(v,s,q>4&&this.r()<.7?2:1);if(e)H.p.add(e)}
  /* 薄钢板挡不住近处的大弹片 */const ap=(5+kg**.55*2.1)*k,A=V.arm[Y.op>=1?2:1]*.85;let bad=0;if(ap>A){const n=round(clamp((ap/A-1)*3+kg*.05,1,9));const L=hyp(v.x-x,v.z-z)||1;for(let i=0;i<n;i++){const R=this.trace(v,[(v.x-x)/L,.0,(v.z-z)/L]);if(R&&R.z!=='t'){const G=this.punch(v,R,.35,12,by);H.c.push(...G.c);H.fire=H.fire||G.fire;for(const e of G.p)H.p.add(e);bad=1}}}
  /* 敞顶的：弹片从上头进来 */if(Y.op){const p=Y.op*(air?.8:.45)*k*min(1,(hg?.35:.25)+kg*.05);for(const c of v.cr)if(c.s>0&&(Y.op>=1||v.L.S[c.at].r!=='d')&&this.r()<p)H.c.push([c,this.hitCrew(v,c,this.r()<.5,by)])}
  /* 几百公斤的航弹落在跟前：连车带人掀翻 */if(kg>90&&d<1.2+kg**.4*.42&&this.r()<.85*k){for(const c of v.cr)if(c.s>0&&this.r()<.7)H.c.push([c,this.hitCrew(v,c,this.r()<.75,by)]);v.pt.L=v.pt.R=2;this.stop_(v);this.gunOut(v,H);H.big=1}
  if(H.c.length||H.p.size||H.fire||bad||H.big)this.after(v,H,by,bad||H.big,q>6,30+kg);else this.cond(v)},
 // 汽油、火焰喷射器
 burnHit(v,by,p=.10){if(v.n<1)return;const H={c:[],p:new Set,fire:0,amm:0};v.lastHit=this.t;v.soot=min(.6,v.soot+.03);const o=v.L.op;for(const c of v.cr)if(c.s>0&&this.r()<.05*o+.012)H.c.push([c,this.hitCrew(v,c,this.r()<.5,by)]);if(this.r()<p*(1+o))H.fire='eng';this.after(v,H,by,0,0,10)},
 // 露在外头的人挨枪子
 hitOpen(v,by){const o=v.L.op,C=v.cr.filter(c=>c.s>0&&(o>=1||v.L.S[c.at].r!=='d'));if(!C.length)return;const c=C[this.r()*C.length|0],H={c:[[c,this.hitCrew(v,c,this.r()<.55,by)]],p:new Set,fire:0,amm:0};v.lastHit=this.t;this.after(v,H,by,0,0,8)},
 // 收拾后果：报信、顶班、起火、殉爆、弃车
 after(v,H,by,ok,big,ca,o){if(v.n<1)return;const t=this.t,n=this.alv_(v),N=v.cr.length,dead=H.c.filter(q=>q[1]===2).map(q=>q[0]);if(H.p.has('eng')&&v.pt.eng>1||H.p.has('trn')&&v.pt.trn>1)this.stop_(v);this.say({k:'vhit',u:v.id,x:v.x,z:v.z,d:ok?ca*.5:ca*.12,pen:ok&&big?1:0});
  if(H.amm&&v.V.blow){/* 弹药舱和车组隔开，顶上有泄爆板：炮弹烧光了，人没事 */H.amm=0;const g=v.wp.find(p=>p.w.k==='gun');if(g&&!g.ko){g.ko=1;this.say({k:'boom',x:v.x,y:this.w.y(v.x,v.z)+2.6,z:v.z,kg:5,R:3,vx:1});this.say({k:'msg',side:v.side,s:`${v.name} 弹药舱中弹，泄爆板喷了出去，车组没事`,u:v.id,good:1-v.side})}}if(H.amm&&this.r()<.26){for(const c of v.cr)if(c.s>0&&this.r()<.93)this.hitCrew(v,c,1,by);this.vehDie(v,by,0,'amm');return}
  if(H.amm)H.fire='amm';if(H.fire&&!v.fir){v.fir=t;v.fs=H.fire;v.fby=by?.side!==undefined&&by.kills!==undefined?by:null;v.out=t+(H.fire==='amm'?.8:1.6)+this.r()*2.2}
  if(dead.length)this.fill(v);this.cond(v);
  const S=[];for(const k of H.p){if(k==='gun')S.push(v.L.cal?'主炮打坏':'武器打坏');else if(k==='opt')S.push('瞄准镜碎了');else{const x=PN[k][(k==='L'||k==='R')&&v.V.whl?1:0],b=v.pt[k];S.push(k==='ring'?'炮塔卡死':k==='L'||k==='R'?x+(v.V.whl?(b>1?'被打掉':'漏气'):b>1?'被打断':'受损'):x+(b>1?'打坏':'受损'))}}if(dead.length)S.push(dead.length>2?`${dead.length} 名乘员阵亡`:dead.map(c=>c.n).join('、')+'阵亡');if(H.fire)S.push('起火');
  if(n>0&&S.length&&(big||dead.length||H.fire)&&!(S.length===1&&S[0]==='瞄准镜碎了'))this.say({k:'msg',side:v.side,s:`${v.name}：${S.join('，')}`,good:1-v.side,u:v.id});
  if(n<1){this.vehDie(v,by,0,H.fire?'fire':'crew');return}
  /* 要不要弃车 */const lost=1-n/N,gun=v.L.cal?v.wp.every(p=>p.w.k!=='gun'||p.ko):v.wp.every(p=>p.ko);/* 冷战的车挨一发火箭筒多半还能接着打：射流细，只伤着正对的那一处 */const sm=v.V.cw&&o?.heat&&ca<100;let p=ok&&big?(sm?.06:.24)+(sm?.12:.20)*max(0,v.pen-1)+.55*lost+(v.imm?.14:0)+(gun?.22:0):(dead.length?.55*lost**1.4+(v.imm?.12:0):0)+(ok?.05*v.pen:0);if(n===1&&N>2)p=max(p,.9);if(H.big)p=.95;if(!v.out&&p>0&&this.r()<p){v.out=t+1.2+this.r()*2.5;v.outw=1}},
 // 每步：着火、弃车、修履带
 crewStep(u){const t=this.t,P=u.pt;if(u.fir){u.soot=min(1,u.soot+DT*.05);/* 发动机的小火有时压得住 */if(u.fs==='eng'&&!u.fq){u.fq=1;if(this.r()<.22){u.fir=0;u.out=0;P.eng=2;this.stop_(u);this.cond(u);this.say({k:'msg',side:u.side,s:`${u.name} 的火扑灭了，发动机报废`,u:u.id});return}}}
  if(u.out&&t>u.out){const by=null,f=u.fir;/* 从火里爬出来：有人出不来 */if(f)for(const c of u.cr)if(c.s>0&&this.r()<(u.fs==='amm'?.20:.09)*(c.s<1?1.8:1))this.hitCrew(u,c,1,u.fby);this.vehDie(u,by,f?0:1,f?'fire':'out');return}
  if((this.tick+u.id)%15)return;
  /* 没有能打的武器又动不了，或人手太少：撑一会儿就走 */const n=this.alv_(u),no=u.wp.every(p=>p.ko||p.w.tur&&0),hard=u.imm&&(P.eng>1||P.trn>1);if(!u.out&&(no&&(u.imm||n<2)||n===1&&u.cr.length>2||hard&&this.near[u.id].some(q=>q.l&&q.d<70)&&u.pen>=1)){u.abn=(u.abn||0)+.5;if(u.abn>(no?6:14))u.out=t+.5}else u.abn=0;
  /* 履带断了：没人盯着打就下去接 */if(u.imm&&!hard&&(P.L>1||P.R>1)){const safe=t-(u.lastHit??-99)>12&&!this.near[u.id].some(q=>q.l&&q.d<140)&&n>=2;u.fix=safe&&u.rep>4?1:0;if(safe){u.rep+=.5*(n>3?1.25:1);if(u.rep>(u.V.whl?60:85)*(P.L>1&&P.R>1?1.8:1)){P.L=P.L>1?0:P.L;P.R=P.R>1?0:P.R;u.imm=0;u.rep=0;u.fix=0;this.cond(u);this.say({k:'msg',side:u.side,s:`${u.name} ${u.V.whl?'换好了轮子':'接好了履带'}，又能动了`,good:u.side,u:u.id})}}}else u.fix=0;
  /* 车长探不探头：附近有敌人或刚挨过枪子就缩回去 */u.but=this.near[u.id].some(q=>q.l&&q.d<150&&q.e.cls!=='veh')||t-(u.lastHit??-99)<14||t-(u.lp??-99)<10?1:0},
 // ---------- 弃车的人 ----------
 bail(v){const c=cos(v.dir),s=sin(v.dir),f=v.side===0?this.back0():-this.back0();let n=0;this.bo??=[];const V=v.V,L=v.cr.filter(c=>c.s>0);const k=v.k.tnk||null;for(const m of L){const sd=n%2?1:-1,q=n%3===2?-1:0,lx=q?(this.r()-.5):sd*(V.wid/2+.55),lz=q?-V.len/2-.6:(this.r()-.6)*V.len*.45,x=v.x+c*lx+s*lz,z=v.z-s*lx+c*lz,tx=clamp(x+(this.r()-.5)*70,-560,560),tz=clamp(z+f*(70+this.r()*70),-575,575);let P=null;try{P=this.nv.path(x,z,tx,tz,0)}catch{}this.bo.push({x,z,px:x,pz:z,a:atan2(lx*c+lz*s,-lx*s+lz*c),pa:0,v:0,s:-1,t:this.t+.4+n*(.55+this.r()*.5),y:q?.2:.6,h:V.hgt*.62,P:P||[[tx,tz]],pi:0,side:v.side,kd:v.kind,w:m.s<1,rn:this.r(),un:v.id,b:0});n++}},
 back0(){/* 第 0 方的后方是 +z 还是 -z */if(this.bk0===undefined){let a=0,b=0,n=0,m=0;for(const u of this.units)if(u.side===0){a+=u.z;n++}else{b+=u.z;m++}this.bk0=a/max(1,n)>b/max(1,m)?1:-1}return this.bk0},
 boStep(){this.parStep?.();const B=this.bo;if(!B?.length)return;const t=this.t;for(let q=B.length-1;q>=0;q--){const o=B[q];o.px=o.x;o.pz=o.z;o.pa=o.a;if(o.s<0){if(t>=o.t){o.s=0;o.t=t}continue}if(o.s>1)continue;
   if(o.s===0){const p=o.P[o.pi];if(!p||t-o.t>45){o.s=1;o.t=t;o.v=0;continue}const dx=p[0]-o.x,dz=p[1]-o.z,d=hyp(dx,dz);if(d<1.6){o.pi++;continue}const h=atan2(dx,dz);o.a=wrap(o.a+clamp(wrap(h-o.a),-5*DT,5*DT));o.v+=clamp((o.w?2.1:3.5+.5*o.rn)-o.v,-4*DT,3*DT);const nx=o.x+sin(o.a)*o.v*DT,nz=o.z+cos(o.a)*o.v*DT;if(this.solid(nx,nz)){o.a=wrap(o.a+.9*DT*(o.rn<.5?-6:6));o.b+=DT;if(o.b>6){o.s=1;o.t=t}if(o.b>.6){o.x=nx;o.z=nz}}else{o.x=nx;o.z=nz}}
   if((this.tick+q)%10)continue;/* 跑在空地上，照样会被打倒 */for(const e of this.units){if(e.side===o.side||e.n<1||e.state!=='ok'||e.cls==='air'||e.cls==='gen'||e.guns&&!e.k.mg||e.sup>70||!e.will)continue;const d=hyp(e.x-o.x,e.z-o.z);if(d>200)continue;if(this.r()<.022*exp(-d/75)*(e.k.mg?2.2:1)*(o.s?.35:1)*(e.cvr>.3||d<120?1:.7)&&this.w.los(e.x,e.z,1.4,o.x,o.z,1.0)){this.boKill(o,e);break}}}},
 boKill(o,e){if(o.s>1)return;o.s=2+(this.r()<.5?1:0);o.t=this.t;o.v=0;this.lostCrew=(this.lostCrew||0)+1;if(e&&e.side!==o.side){e.kills++;this.kills[e.side]++}},
 boBoom(x,z,R,kp,by){if(this.bo)for(const o of this.bo)if(o.s>=0&&o.s<2){const d=hyp(o.x-x,o.z-z);if(d<R&&this.r()<kp*(1-d/R))this.boKill(o,by)}}
};
