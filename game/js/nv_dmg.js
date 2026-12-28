// 海战损坏（有火药的年代）：炮弹打在船身哪儿、破口多大、水从哪个舱进来、船往哪边歪、机器和舵还灵不灵。
// 船身分成几个舱：木船的底舱前后相通，进来的水很快漫开；铁船有水密隔壁，一个舱灌满了还能浮着，坏在隔壁漏、门关不严、一侧灌水太多。
// 单位：水用吨，破口用平方米，高度从水线算起（往上为正）。水流和开炮同一个倍速（GN）。
import {AMMO} from './nv_guns.js';
import {tall} from './nv_hit.js';
import {bite,gird} from './nv_brk.js';
const {sin,cos,min,max,abs,hypot,PI,sqrt,exp,pow,sign}=Math,cl=(x,a,b)=>x<a?a:x>b?b:x;
const iron=c=>c.fam==='iron'&&!c.wd;
// ---------- 船身 ----------
export const deckH=c=>c.fb??(1.9+2.1*(c.d||1));
export function hullOf(S,s){const c=s.c,fe=iron(c),bx=S.sc.era==='bx'||S.sc.era==='ww',fb=deckH(c);let q=9;for(const g of c.mg||[])if(g.t==='row'&&g.q)q=min(q,g.q);if(!c.fam||c.bat?.length)q=min(q,(c.d||1)>1?1.95:2.3);/* 下层炮门离水多高：船沉到这里，水就从炮门灌进来 */const hf=max(.3,fe?fb:min(fb,q-.35)),As=c.L*c.B*.72*1.025,n=fe?cl(Math.round(c.L/(bx?(c.old?17:12):18)),2,12):3,D=c.L*c.B*(c.dr||c.B*.3)*.58;
 return{As,D,n,fe,hf,RB:As*hf*(fe?.62:.80),cap:D*.62/n,C:Array.from({length:n},(_,i)=>({w:0,z:((i+.5)/n-.5)*c.L})),H:[],W:0,sk:0,tr:0,x:0,as:fe?.125:.055,
  /* 水泵：帆船靠人，汽船靠机器 */P:.012+s.n0*.00007+(c.prop==='steam'?c.L*c.B*(bx?.00013:.00006):0),dr:.00035}}
// 开一个口子。z 从船艉 -.5 到船头 .5，y 离水线的高度，a 面积，sd 哪一舷
// 船壳上看得见的弹孔：左右两舷，小孔和大豁口分开数
const mark=(s,sd,r,o)=>{const k=sd+(r>.21?2:0);s.hol_[k]++;if(o)o.mk=k};
export function hole(S,s,z,y,a,sd,o={}){const F=s.fl;if(!F||a<.0005||y>F.hf+.4)return;const i=cl(((z+.5)*F.n)|0,0,F.n-1),k=a>.12?1:0;for(const h of F.H)if(h.i===i&&h.sd===sd&&h.k===k&&abs(h.y-y)<.35&&(F.H.length>16||k)){h.a+=a;h.c++;return}F.H.push({i,z:z*s.c.L,y,a,sd,k,c:1,...o})}
// ---------- 每秒：进水、堵漏、抽水、倾斜 ----------
export function flood(S,s,dt0){const F=s.fl;if(!F||s.gone||s.sink||s.water>=1)return;const c=s.c,dt=dt0*S.GN,C=F.C,hands=s.n/s.n0;if(s.hp<0)wreck(S,s,F);if(!F.H.length&&F.W<.05){s.water=0;s.list*=exp(-dt*.01);F.sk=F.tr=0;return}
 const near=sin(abs(s.list))*c.B*.45,ls=s.list>0?0:1;let small=0;
 for(const h of F.H){const q=C[h.i],d=F.sk+F.tr*h.z+(h.sd===ls?near:-near)-h.y;if(h.a<=.12)small+=h.c;if(d<-.35)continue;const full=q.w/(F.cap*(1+max(0,F.sk+F.tr*q.z)/(c.dr||4)));if(F.fe&&full>=1)continue;const Q=2.66*h.a*sqrt(max(.12,d+.25))*(d<0?.4:1)*(F.fe?1-full*full:1)*dt;q.w+=Q;F.x+=(h.sd?-1:1)*Q}
 /* 甲板边或炮门沉到水下：海水直接往里灌 */const low=F.sk+max(F.tr*c.L*.42,-F.tr*c.L*.42)+near*.8-F.hf;if(low>0){const Q=min(F.RB*.012,low*c.L*.05)*dt,i=F.tr>=0?F.n-1:0;C[i].w+=Q*.6;C[F.n>>1].w+=Q*.4;F.x+=sign(s.list||1)*Q*(F.fe?.4:.15)}
 /* 相邻的舱互相渗 */const g=F.fe?F.dr:.02;for(let i=0;i<F.n-1;i++){const a=C[i],b=C[i+1],m=(a.w-b.w)*min(.45,g*dt);a.w-=m;b.w+=m}
 let W=0,M=0;for(const q of C)W+=q.w;/* 抽水 */if(W>0){const p=min(W,F.P*(.25+.75*hands)*(c.prop==='steam'?.35+.65*min(1,s.eng*2):1)*dt);for(const q of C)q.w-=p*q.w/W;F.x*=1-p/W;W-=p}
 for(const q of C)M+=q.w*q.z;F.W=W;F.sk=W/F.As;F.tr=cl(M/(F.As*c.L*c.L*.065),-.22,.22);F.x*=exp(-dt/(F.fe?900:300));
 /* 堵漏：小洞用木塞和帆布，大口子只能拿帆布垫挡掉一点 */const j=S.R()*F.H.length|0,h=F.H[j];if(h){const r=S.R();if(h.k||h.hull){if(!h.hull&&h.a<1.6&&r<.0035*dt*hands)h.a*=.72}else if(r<.016*dt*hands*cl(small/6,.4,2.5)){if(h.c>1){h.a*=1-1/h.c;h.c--}else F.H.splice(j,1)}}
 const lt=cl(F.x/F.D*F.as*(1+1.3*min(1,W/F.RB))*5.5,-.75,.75);s.list+=(lt-s.list)*(1-exp(-dt*.035));s.water=min(.995,W/F.RB);
 /* 沉不沉：浮力用完；歪过了头翻过去；一头扎下去 */const cap=max(.17,min(.52,(F.fe?1.15:1.35)*Math.atan(2*deckH(c)/c.B))),end=abs(F.tr)*c.L*.46+F.sk,A=abs(s.list);
 if(W>=F.RB||A>cap||end>deckH(c)*1.25+.5&&W>F.RB*.4){s.water=1;s.how_=A>cap*.92?'cap':F.tr*c.L>.9?'bow':F.tr*c.L<-.9?'stern':'even'}
 /* 播报 */if(s.water>.4&&!s.wsay&&c.L>24){s.wsay=1;S.say({k:'msg',s:`${s.nh}进水很快，水泵抽不及`,u:s.id,side:s.side,bad:1})}if(A>.16&&!s.lsay&&c.L>24){s.lsay=1;S.say({k:'msg',s:`${s.nh}向${s.list>0?'左':'右'}倾斜了 ${Math.round(A*57)} 度`,u:s.id,side:s.side,bad:1})}}
// 船壳打散了架：处处漏水，越挨打漏得越快
function wreck(S,s,F){const c=s.c,late=S.sc.era==='in'||S.sc.era==='bx'||S.sc.era==='ww',T=(late?cl(c.L*c.B*.40,40,480):cl(s.hp0*3,60,5200))/(1+3.5*min(1,-s.hp/s.hp0)),a=F.RB/T/1.5/F.n;if(!F.wr){F.wr=1;for(let i=0;i<F.n;i++)F.H.push({i,z:F.C[i].z,y:-.8,a,sd:s.dmg[0]>s.dmg[1]?0:1,k:1,c:1,hull:1})}for(const h of F.H)if(h.hull)h.a=max(h.a,a)}
// ---------- 一发炮弹打中 ----------
// 炮位制的炮。G 炮种，o 是这一发（z 前后位置）；返回打没打穿装甲
export function shell(S,s,T,G,r,asp,tsd,grape,o){const c=T.c,w=G.w/100,ar=c.ar,A=AMMO[G.am]||AMMO.ball,fe=iron(c),hard=ar&&((ar.b||0)>=60||ar.c>.4);
 /* 选弹：打有甲的用穿甲弹；口径太小、反正打不穿的，改用爆炸弹扫没甲的地方 */let am=grape?'grape':hard?(A.ap&&G.pen>(ar.b||0)*.62?'ap':A.shl&&G.pen<(ar.b||0)*.62?'shl':A.sol?'sol':'shl'):A.shl?'shl':'sol';o.am=am;/* 一战：弹头里装的是苦味酸、TNT，钻进去再炸，周围一圈的甲板室、小艇、通风筒都掀掉 */if(S.E?.ww&&am!=='sol'&&am!=='grape')o.bl=.5*Math.cbrt(G.w*(am==='ap'?.035:.09));const he=G.he*(s.N.hx||1)*(am==='shl'?1:am==='ap'?.55:am==='sol'?.5:.3);
 const h=tall(c),fb=deckH(c),dn=G.sb?.5:1.3,y=-dn+S.R()*(h+dn);o.q=cl((y-.3)/(fb*1.1),0,1);const pw=G.pen*(am==='shl'?.45:s.N.ap||1)*(1-.55*min(1,r/G.rg))*(.85+.3*S.R())*(.72+.28*asp),rake=asp<.6;let k=1,pn=false,shut=false;
 if(ar&&ar.b){/* 水线甲带只护中间一段，两头没有 */const wl=y<min(1.2,fb*.6),cov=wl?abs(o.z)<.5*cl(ar.c*1.15+.08,.4,1):S.R()<ar.c*(.75+.25*asp);if(cov){const th=ar.b*(.72+.5*S.R());if(pw>th){k=1.25;pn=true}else{/* 没打穿：重炮弹还是能把背木和铆钉震得满舱乱飞 */shut=true;k=max(.05,min(.3,G.sb?(w-1.2)*.08:(pw/th-.6)*.3))}}}
 o.y=y;const R=o.r=bite(c,G.w,he,am,G.cal/1000);T.hitT=S.t;/* 对船壳的破坏：重爆炸弹打小木船是一炸一大片 */const thin=fe?(c.L<70&&!ar?1+cl(w*he,.4,6)*cl(38/c.L,.5,1)*1.1:1):1+cl(w*he,0,6)*cl(55/c.L,.5,3.2)*.8,d=(S.E.ww?10.4*pow(w,.78):16*pow(w,.6))*he*k*thin*S.E.dk;T.hp-=d;T.dmg[tsd]=min(1,T.dmg[tsd]+d/(T.hp0*.55));if(rake&&k>.5)T.dmg[1-tsd]=min(1,T.dmg[1-tsd]+d/(T.hp0*1.6));o.arm=shut;
 const cd=T.n0/(c.L*c.B)/.35;let cas=.42*pow(w,.5)*sqrt(G.he)*cd*(shut?min(.5,k*1.5):1)*(rake?2.1:1)*(grape?4:1)*(.15+.85*T.n/T.n0);if(!G.sb&&G.w>250)cas*=1.6;if(S.E.ww)cas*=T.c.L<100?1.6:3.2;S.hurt(T,S.pois(cas),s);
 if(shut){if(w>2.4&&y<.6&&S.R()<.12)hole(S,T,o.z,y,.004*w,tsd);}
 else{/* 破口 */const D=G.cal/1000;if(!grape&&y>.2&&y<fb)mark(T,tsd,R,o);if(!grape&&y<fb){const ti=cl(pow(34/c.L,2.2),.3,4);hole(S,T,o.z,y,am==='shl'?.785*pow(D*(2.15+1.2*(he-1)),2)*(G.cal>250&&he>1.2?1.5:1)*(fe?(c.L>60?.38:.8)/* 舷侧煤舱和隔舱里塞的纤维挡掉一半 */:cl(36/c.L,.34,1.8)):.785*D*D*(am==='ap'?1.3:fe?1.1:ti),tsd)}
  const f=(am!=='shl'?.002:.017)*he*pow(w,.35)*(c.wdk?3:c.wd||!fe?1.6:1)*(T.N.fs??1);if(S.R()<f)S.ignite(T,.05+.05*S.R());vital(S,T,w,he,pw,o.z,y,pn,asp);if(!grape){const b=gird(S,T,o.z,R,am==='shl'?1:2);if(b)o.sn=b}if(pn&&S.R()<.012*w**.5*(S.E.ww?(c.mag??.22)*(T.N.mg||1)*cl(w/2,.1,1):1))S.magazine(T)}
 /* 打坏炮位 */if(S.R()<(grape?.02:.12)){const L=T.mt.filter(m=>m.up>0);if(L.length){const m=L[S.R()*L.length|0],th=m.tr?(ar?.t||0):m.g.t==='shl'||m.g.t==='piv'||m.g.t==='bow'?0:(ar?ar.t||ar.b||0:0);if(pw>th*(.75+.5*S.R())){m.up=m.tr&&S.R()<.6?0:m.up-1;if(m.tr&&G.cal>90&&!m.up&&c.L>45)S.say({k:'msg',s:`${T.nh}一座${m.G.n}炮位被打哑`,u:T.id,side:T.side,bad:1,lo:1})}else if(m.tr)m.r+=20}}
 return pn}
// 要害：锅炉和轮机在中段水线附近，舵在船艉。防护巡洋舰靠水线下的拱形甲板挡
export function vital(S,T,w,he,pw,z,y,pn,asp){const c=T.c,ar=c.ar;if(c.prop==='steam'&&abs(z-(c.ez||0))<.21&&y<(c.L<50?2.2:1.5)&&T.eng>0){const dk=ar&&ar.d&&!pn?pw>ar.d*(1.1+.8*S.R()):true;if(dk&&S.R()<.42*pow(w,.2)*cl(60/c.L,.6,1.5)){T.eng-=(.07+.24*S.R()*pow(w*max(.6,he),.45))*cl(62/c.L,.6,2);S.hurt(T,S.pois(1.4*pow(w,.4)),null);if(T.eng<.12){T.eng=0;if(!T.engD){T.engD=1;S.say({k:'steam',u:T.id});S.say({k:'msg',s:`${T.nh}${c.pw?'明轮被打烂':'锅炉被打穿'}，停在了水上`,u:T.id,side:T.side,bad:1,big:c.L>45?1:0})}}else if(T.eng<.5&&!T.engS){T.engS=1;S.say({k:'msg',s:`${T.nh}轮机受损，慢了下来`,u:T.id,side:T.side,bad:1})}}}
 if(z<-.40&&y<3&&!(T.rudT>S.t)&&S.R()<.16*pow(w,.35)*(pn||!ar||!ar.b?1:.4)){T.rudT=S.t+(70+240*S.R())/S.GN*(.6+.4*T.n0/max(20,T.n));if(c.L>24)S.say({k:'msg',s:`${T.nh}的舵被打坏，暂时不听使唤`,u:T.id,side:T.side,bad:1,lo:1})}}
// 舷炮齐射里的一发：实心弹钻个洞，厚船板会自己合拢一大半；双弹两个洞；爆炸弹炸开一片
export function shot(S,T,lb,sh,she,tsd,z,ak,o){const c=T.c,fb=deckH(c),y=-.5+S.R()*(min(fb,9)+.9),D=.0513*Math.cbrt(lb);o.y=max(y,.2);o.r=sh==='grape'?.03:D*.5;if(ak<.5||sh==='chain'||sh==='grape')return;o.y=y;const R=o.r=bite(c,lb,1.2,she?'shl':'sol',D);if(she)o.am='shl';const hv=iron(c)?1.1:!S.sk||/syw|nap|in/.test(S.sc.era)?((c.d||1)>=2&&c.L>40?.05:c.L>36?.2:cl(pow(34/c.L,2.2),.28,4)):cl(pow(34/c.L,2.2),.28,4)/* 战列舰舷侧六七十厘米厚的橡木，洞口合拢得只剩一条缝，木匠再从舷侧走道塞住 */;if(y>.2&&y<fb)mark(T,tsd,R,o);{const b=gird(S,T,z,R,she?1:2);if(b)o.sn=b}if(y<fb)hole(S,T,z,y,.785*D*D*(she?6.5*cl(36/c.L,.34,1.8):hv)*(sh==='dbl'?1.8:1),tsd);if(she||c.prop==='steam')vital(S,T,lb/100,she?1.6:.5,60,z,y,!(c.ar&&c.ar.b),1);else if(z<-.41&&S.R()<.05&&!(T.rudT>S.t))T.rudT=S.t+(60+200*S.R())/S.GN}
// 鱼雷：水线下撕开十来平方米，邻舱的隔壁也震裂
export function torpedo(S,T,z,sd){const F=T.fl,z1=cl(z,-.47,.47),ww=S.E.ww;gird(S,T,z1,4.2,ww&&T.c.L>140?.9:1.7);hole(S,T,z1,-2.2,F.fe?8.5:12,sd,{hull:1});if(ww&&S.R()<.035*(T.N.mg||1)*(T.c.mag??.5)*(T.c.L>140?1:2))S.magazine(T);for(const e of[-1,1])if(S.R()<.55)hole(S,T,cl(z1+e/F.n,-.49,.49),-1.8,.5+1.2*S.R(),sd,{hull:1});F.dr*=2.2;F.x+=(sd?-1:1)*F.RB*.05;if(abs(z1)<.24)T.eng=T.eng<.45?0:max(0,T.eng-.25-.4*S.R());if(T.eng<.12)T.eng=0;if(z1<-.36){T.rudT=1e9;T.eng=min(T.eng,.5)}}
// 撞击：k 是撞得多狠，船头顶进去的口子一直开到水线下
export function gore(S,T,z,sd,k){gird(S,T,cl(z,-.48,.48),1.4*sqrt(cl(k,.05,3)),1,1);hole(S,T,cl(z,-.48,.48),-1.6,cl(5.5*k,.15,16),sd,{hull:k>.4?1:0});if(T.fl)T.fl.dr*=1+.6*min(1.5,k);if(abs(z)<.2&&T.c.prop==='steam'&&k>.5)T.eng=max(0,T.eng-.3*k)}
// ---------- 还打不打得下去 ----------
// 一条船到什么地步才会降旗：炮哑了、动不了、水进来了、火控制不住、人打光了，各算一条
export function lost(S,s){let h=0;if(S.gf(s)<.3)h++;if(s.c.prop==='steam'?s.eng<.12:s.mast.filter(m=>m.gone>1&&!m.no).length>=2)h++;if(s.water>.45||abs(s.list)>.2)h++;if(s.fire>.5)h++;if(s.n<s.n0*.6)h++;if(s.hp<0)h++;return h}
