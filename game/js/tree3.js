// 高精度树木：树干、大枝、小枝一级级长出来，叶子是一张张带折的小枝叶片；远处换成半球 N×N 个角度现烤的替身，俯看也不穿帮
// 三档：近处整棵、中距离减面、远处替身，交界处用抖动慢慢换，不跳
import * as T from 'three';
import {U,mat} from './gfx.js';import {twig,rng,seed,SAME} from './twig.js';
const {sin,cos,min,max,abs,hypot,PI,sqrt,floor,round,ceil,exp,atan2}=Math,TAU=PI*2,GA=2.39996,SUN=U.uSun.value;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},lrp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],UP=[0,1,0],side=d=>abs(d[1])>.98?nrm(crs(d,[1,0,0])):nrm(crs(d,UP)),clamp=(x,a,b)=>x<a?a:x>b?b:x;
// ---------- 树种 ----------
// h 高 R 冠幅半径 y0 冠底 tt 主干到几成高 tr 干粗 np 大枝数 e0,e1 下面、上面的大枝仰角 cs 叶片大小 nc 近处叶片数 tp 枝条往上弯 lp 冠形起伏 pf 冠的轮廓
const DOME=s=>s<.36?.62+.38*sin(s/.36*PI/2):sqrt(max(0,1-((s-.36)/.665)**2)),EGG=s=>s<.30?.52+.48*sin(s/.30*PI/2):max(0,1-((s-.30)/.72)**2)**.62,COL=s=>s<.16?.45+.55*s/.16:max(0,1-((s-.16)/.86)**2.6)**.7,FLAT=s=>s<.62?.50+.50*s/.62:sqrt(max(0,1-((s-.62)/.40)**2)),VASE=s=>s<.55?.50+.50*sin(s/.55*PI/2):sqrt(max(0,1-((s-.55)/.47)**2)),CONE=s=>max(0,1-s)**.86*(s<.06?.75+s*4.1:1),SPIRE=s=>max(0,1-s)**.72*(s<.10?.72+s*2.8:1);
const A={oak:{h:15,R:6.3,y0:.15,tt:.80,tr:.36,np:13,e0:12,e1:66,cs:1.04,nc:3500,tp:.35,wb:.16,lp:.12,pf:DOME},oak2:{h:19,R:9,y0:.13,tt:.74,tr:.50,np:15,e0:10,e1:64,cs:1.25,nc:4300,tp:.40,wb:.17,lp:.13,pf:DOME},ash:{h:17.3,R:6.5,y0:.17,tt:.86,tr:.34,np:15,e0:26,e1:74,cs:1.16,nc:3200,tp:.55,wb:.11,lp:.13,pf:EGG},aspen:{h:18,R:4.7,y0:.36,tt:.94,tr:.24,np:19,e0:14,e1:62,cs:.92,nc:3000,tp:.30,wb:.09,lp:.15,pf:EGG},poplar:{h:23.2,R:2.75,y0:.05,tt:.97,tr:.32,np:46,e0:60,e1:80,cs:.94,nc:3300,tp:.45,wb:.06,lp:.12,pf:COL,sk:.34},
 willow:{h:12.8,R:5.5,y0:.20,tt:.70,tr:.40,np:14,e0:28,e1:74,cs:1.15,nc:900,hg:360,tp:-.05,wb:.13,lp:.13,pf:DOME},pine:{h:19.3,R:5,y0:.46,tt:.95,tr:.27,np:15,e0:-2,e1:44,cs:1.35,nc:1500,tp:.45,wb:.17,lp:.30,pf:DOME,sq:1},bare:{h:13.2,R:5.6,y0:.30,tt:.78,tr:.30,np:13,e0:22,e1:72,cs:1.25,nc:950,tp:.40,wb:.17,lp:.20,pf:DOME,sd:2},olive:{h:6.2,R:3.5,y0:.27,tt:.55,tr:.27,np:9,e0:24,e1:70,cs:.78,nc:1800,tp:.20,wb:.30,lp:.24,pf:DOME},thorn:{h:6.7,R:4.4,y0:.50,tt:.62,tr:.19,np:9,e0:24,e1:52,cs:.84,nc:1450,tp:-.10,wb:.24,lp:.18,pf:FLAT},fruit:{h:5.6,R:3.1,y0:.28,tt:.62,tr:.16,np:9,e0:24,e1:70,cs:.76,nc:1600,tp:.25,wb:.18,lp:.18,pf:DOME},mulb:{h:7.7,R:4.3,y0:.26,tt:.60,tr:.22,np:10,e0:22,e1:68,cs:.96,nc:1800,tp:.25,wb:.20,lp:.18,pf:VASE},
 fir:{k:'con',h:22.1,R:4.9,y0:.03,tr:.33,wh:.66,nb:6,e0:-14,e1:42,cs:1.30,tp:.34,ds:.50,pf:SPIRE,dp:.16},larch:{k:'con',h:19.1,R:4,y0:.10,tr:.26,wh:.62,nb:5,e0:-6,e1:40,cs:1.12,tp:.42,ds:.48,pf:SPIRE,dp:.22},sugi:{k:'con',h:25.1,R:3.9,y0:.25,tr:.42,wh:.58,nb:6,e0:-8,e1:58,cs:1.36,tp:.75,ds:.52,pf:CONE,dp:-.04,rl:1},cypress:{k:'cyp',h:14.3,R:1.3,y0:0,tr:.15,cs:1.15,nc:1500,pf:COL},
 palm:{k:'palm',h:14.7,R:3.4,tr:.20},bamboo:{k:'bam',h:9.2,R:2.6,cs:.98},bush:{k:'bush',h:2.7,R:1.62,np:11,cs:.62,nc:520,tr:.034,pf:DOME,lp:.2},maq:{k:'bush',h:1.85,R:1.7,np:13,cs:.54,nc:460,tr:.028,pf:DOME,lp:.2},thornb:{k:'bush',h:1.42,R:1.6,np:15,cs:.52,nc:330,tr:.022,pf:DOME,lp:.3},sage:{k:'bush',h:.88,R:.82,np:13,cs:.36,nc:260,tr:.014,pf:DOME,lp:.2},dry:{k:'bush',h:1.75,R:1.4,np:11,cs:.66,nc:230,tr:.022,pf:DOME,lp:.3},hedge:{k:'hedge',h:2.3,R:1.85,cs:.58,nc:900,tr:.03},
 fern:{k:'fern',h:1,R:.86},ichu:{k:'grass',h:.74,R:.62,cs:.72},cact:{k:'cact',h:1.36,R:.9},agave:{k:'aga',h:1.3,R:1.28}};
const BARK={bamboo:[.20,.27,.08,.92,2.7,.5],palm:[.23,.19,.14,.60,7,.55],aspen:[.42,.41,.37,.62],pine:[.24,.125,.07,.42],sugi:[.19,.105,.065,.45],cypress:[.19,.155,.12,.4],olive:[.20,.185,.155,.5],larch:[.17,.13,.10,.3],thornb:[.20,.17,.13,.6],dry:[.19,.15,.105,.6]};
// ---------- 枝条 ----------
const grow=(R,p,d,L,r0,r1,n,tr,wb,q=1)=>{const P=[p],D=[d],r=[r0],st=L/n;let w=[0,0,0];for(let i=1;i<=n;i++){w=[w[0]*.6+(R()-.5)*wb,w[1]*.6+(R()-.5)*wb,w[2]*.6+(R()-.5)*wb];d=nrm([d[0]+w[0],d[1]+w[1]+tr/n,d[2]+w[2]]);p=add(p,d,st);P.push(p);D.push(d);r.push(r0+(r1-r0)*(i/n)**q)}return{P,D,r,L}};
const on=(b,t)=>{const u=clamp(t,0,.99999)*(b.P.length-1),i=floor(u),f=u-i;return{p:lrp(b.P[i],b.P[i+1],f),d:nrm(lrp(b.D[i],b.D[i+1],f)),r:b.r[i]+(b.r[i+1]-b.r[i])*f}};
const envOf=(o,R)=>{const a0=R()*7,a1=R()*7,a2=R()*7;return(y,a)=>{const s=clamp((y/o.h-(o.y0||0))/(1-(o.y0||0)),.015,1);return o.R*o.pf(s)*(1+(o.lp||0)*(sin(a*3+a0+s*6)*.45+sin(a*5-s*10+a1)*.35+sin(a*2+s*14+a2)*.45))}};
// 沿枝条往四周找第二、三级小枝
const fan=(o,R,B,seg,prim,env)=>{const sd=o.sd||1.95;for(const b of prim){const L=b.L,ns=max(3,round(L*sd));for(let i=0;i<ns;i++){const t=.20+.78*(i+R()*.7)/ns,q=on(b,t),s=side(q.d),u=crs(s,q.d),ph=(i%2?0:PI)+(R()-.5)*(o.sq?.7:1.9)+.25,be=(38+R()*30)/57.3,d=nrm(add(add([q.d[0]*cos(be),q.d[1]*cos(be),q.d[2]*cos(be)],s,cos(ph)*sin(be)),u,sin(ph)*sin(be)));let l=(o.sk||.50)*L*(1-.55*t)*(.65+.6*R())+.25;for(let k=0;k<6;k++){const e=add(q.p,d,l);if(hypot(e[0],e[2])>env(e[1],atan2(e[2],e[0]))*1.0||e[1]>o.h*.99||e[1]<o.h*(o.y0||0)*.7+.05)l*=.76;else break}if(l<.16)continue;const c=grow(R,q.p,d,l,min(q.r*.62,.012+l*.017),.006,max(3,round(l*1.7)),(o.tp||0)*.6,(o.wb||.1)*1.2);c.lv=2;B.push(c);seg.push([c,.30,1,1]);
   const nt=round(l*1.9);for(let j=0;j<nt;j++){const w=.22+.76*(j+R()*.6)/nt,z=on(c,w),m=side(z.d),n=crs(m,z.d),pp=(j%2?0:PI)+(R()-.5)*1.7,g=(36+R()*34)/57.3,e=nrm(add(add([z.d[0]*cos(g),z.d[1]*cos(g),z.d[2]*cos(g)],m,cos(pp)*sin(g)),n,sin(pp)*sin(g))),k=(.35+.65*R())*min(1,o.h*.09)*(1-.4*w),f=grow(R,z.p,e,k,.009,.003,3,.12,.18);f.lv=3;B.push(f);seg.push([f,.1,1,1.1])}}seg.push([b,.62,1,.9])}};
// 把叶片按长度匀到各段枝上
const put=(o,R,seg,n,env,C)=>{const W=seg.map(([b,a,c,w])=>b.L*(c-a)*w),S=W.reduce((a,b)=>a+b,0);let i=0,ac=W[0];for(let k=0;k<n;k++){const u=(k+R())/n*S;while(u>ac&&i<W.length-1)ac+=W[++i];const[b,a,c]=seg[i],q=on(b,a+(c-a)*(1-(ac-u)/W[i])),out=nrm([q.p[0],(q.p[1]-o.h*((o.y0||0)*.5+.42))*.9,q.p[2]]);let d=nrm([q.d[0]*.62+out[0]*.42+(R()-.5)*1.05,q.d[1]*.62+out[1]*.30+.22+(R()-.5)*.85,q.d[2]*.62+out[2]*.42+(R()-.5)*1.05]),h=o.cs*(.72+.50*R());for(let t=0;t<4;t++){const e=add(q.p,d,h*.9),l=hypot(e[0],e[2]);if(l>env(e[1],atan2(e[2],e[0]))*1.07+.12||e[1]>o.h*1.01){h*=.86;d=nrm([d[0]*.8-out[0]*.12,d[1]*.8+(e[1]>o.h?-.25:.12),d[2]*.8-out[2]*.12])}}C.push({b:q.p,d,h,w:h,rl:(R()-.5)*2.2,dr:.10+.14*R(),v:R()})}};
// 叶片的横轴：绕着枝转一个角
const axis=c=>{if(c.s)return c.s;const s=side(c.d),u=crs(s,c.d);return nrm(add([s[0]*cos(c.rl),s[1]*cos(c.rl),s[2]*cos(c.rl)],u,sin(c.rl)))};
// ---------- 各类树形 -> 枝条 B、叶片 C、带状叶 F、实心体 E ----------
const FORM={
 broad(o,R){const B=[],C=[],seg=[],env=envOf(o,R),tk=grow(R,[0,-.5,0],nrm([(R()-.5)*.10,1,(R()-.5)*.10]),o.h*o.tt+.5,o.tr,o.tr*.10,24,.30,(o.wb||.1)*.45,.9);tk.lv=0;B.push(tk);const pr=[];for(let i=0;i<o.np;i++){const u=(i+.5)/o.np,y=o.h*(max(.10,o.y0*.86)+(o.tt*.97-max(.10,o.y0*.86))*u**.85),q=on(tk,(y+.5)/(o.h*o.tt+.5)),a=i*GA+(R()-.5)*.9,el=(o.e0+(o.e1-o.e0)*u+(R()-.5)*14)/57.3,d=[cos(a)*cos(el),sin(el),sin(a)*cos(el)];let L=.5;while(L<o.h){const e=add(add(q.p,d,L),UP,(o.tp||0)*L*L*.06);if(hypot(e[0],e[2])>env(e[1],atan2(e[2],e[0]))||e[1]>o.h*.97)break;L+=.2}L*=.84+.12*R();const b=grow(R,q.p,d,L,min(q.r*.72,.02+L*.024),.012,max(5,round(L*1.4)),o.tp||0,o.wb||.1);b.lv=1;B.push(b);pr.push(b)}
  const top=grow(R,on(tk,.999).p,on(tk,.999).d,max(.4,o.h*(1-o.tt)*.9),o.tr*.12,.008,6,.2,.14);top.lv=1;B.push(top);pr.push(top);fan(o,R,B,seg,pr,env);put(o,R,seg,o.nc,env,C);
  if(o.hg){/* 垂柳：从枝梢往下挂一串串长条 */const S=seg.filter(s=>s[0].lv>1&&s[0].P[0][1]>o.h*.45);for(let i=0;i<o.hg;i++){const b=S[(R()*S.length)|0][0],q=on(b,.4+.6*R());let p=q.p,l=min(p[1]-.7-R()*1.6,2+R()*4.2);const ou=nrm([p[0],0,p[2]]),ro=R()*PI;let k=0;while(l>.3){const h=min(1.35,l+.2),d=nrm([ou[0]*.16*(k?.35:1)+(R()-.5)*.06,-1,ou[2]*.16*(k?.35:1)+(R()-.5)*.06]);C.push({b:p,d,h,w:.95,s:[cos(ro+k*.2),0,sin(ro+k*.2)],dr:0,v:R(),hg:1});p=add(p,d,h*.86);l-=h*.86;k++}}}return{B,C}},
 // 针叶树：一轮轮侧枝，枝上铺平的针叶片
 con(o,R){const B=[],C=[],tk=grow(R,[0,-.5,0],[0,1,0],o.h*.985+.5,o.tr,.012,30,.4,.012,.92);tk.lv=0;B.push(tk);let y=max(.35,o.h*o.y0),j=0;while(y<o.h*.972){const s=(y/o.h-o.y0)/(1-o.y0),n=round(o.nb*(s>.8?.75:1)),q=on(tk,(y+.5)/(o.h*.985+.5));for(let i=0;i<n;i++){const a=j*GA*.77+i*TAU/n+(R()-.5)*.55,el=(o.e0+(o.e1-o.e0)*s+(R()-.5)*13)/57.3,L=max(.28,o.R*o.pf(s)*(.74+.38*R())),d=[cos(a)*cos(el),sin(el),sin(a)*cos(el)],b=grow(R,add(q.p,UP,(R()-.5)*o.wh*.7),d,L,min(q.r*.5,.012+L*.013),.005,max(4,round(L*2)),o.tp,.05);b.lv=1;B.push(b);const m=max(1,round(L/o.ds));for(let k=0;k<m;k++){const t=.10+.80*(k+R()*.5)/m,z=on(b,t),sd=side(z.d),h=o.cs*(.60+.45*R())*(1-.30*t)*min(1,.45+L*.3),w=o.rl?1:0;for(const v of m>2||k%2?[-1,1]:[k%2?1:-1]){const dd=nrm(add(add([z.d[0]*.72,z.d[1]*.72-.04,z.d[2]*.72],sd,v*(.62+.2*R())),UP,w*.30)),s0=side(dd),u=crs(s0,dd),r=(R()-.5)*(w?2.4:.75);C.push({b:z.p,d:dd,h,w:h,s:nrm(add([s0[0]*cos(r),s0[1]*cos(r),s0[2]*cos(r)],u,sin(r))),dr:o.dp+.08*R(),v:R()})}}
    {const z=on(b,.86),s0=side(z.d),u=crs(s0,z.d),r=(R()-.5)*.8,h=o.cs*.85*min(1,.45+L*.3);C.push({b:z.p,d:z.d,h,w:h,s:nrm(add([s0[0]*cos(r),s0[1]*cos(r),s0[2]*cos(r)],u,sin(r))),dr:o.dp*.6,v:R()})}}y+=o.wh*(1-.42*s)*(.85+.3*R());j++}
  for(let i=0;i<9;i++){const a=i*GA,z=on(tk,.93+.065*i/9);C.push({b:z.p,d:nrm([cos(a)*.5,1,sin(a)*.5]),h:o.cs*.62,w:o.cs*.5,rl:a,dr:0,v:R()})}return{B,C}},
 // 柏：一根直柱，枝叶都贴着往上长
 cyp(o,R){const B=[],C=[],tk=grow(R,[0,-.4,0],[0,1,0],o.h*.96,o.tr,.02,18,.4,.02);tk.lv=0;B.push(tk);const env=envOf({...o,lp:.10},R);for(let i=0;i<o.nc;i++){const y=o.h*(.015+.92*((i+R())/o.nc)**1.08),a=i*GA+R(),e=env(y+.3,a),r=e*(.25+.62*sqrt(R())),ou=[cos(a),0,sin(a)],h=o.cs*(.62+.5*R())*min(1,.35+e*.8);C.push({b:[ou[0]*r,y,ou[2]*r],d:nrm([ou[0]*(.10+.24*R())+(R()-.5)*.22,1,ou[2]*(.10+.24*R())+(R()-.5)*.22]),h,w:h*.9,rl:R()*PI,dr:0,v:R()})}return{B,C}},
 palm(o,R){const B=[],F=[],H=11.3,tk=grow(R,[0,-.5,0],nrm([.16,1,.05]),H+.5,o.tr,.125,22,.24,.03,.5);tk.lv=0;B.push(tk);const q=on(tk,.9999).p,n=34;for(let i=0;i<n;i++){const u=i/(n-1),a=i*GA+(R()-.5)*.3,el=(82-122*u**1.15)/57.3,L=(3.1+.55*R())*(u<.12?.75:1);F.push({b:grow(R,add(q,[cos(a)*.10,(1-u)*.35-.05,sin(a)*.10]),[cos(a)*cos(el),sin(el),sin(a)*cos(el)],L,1,1,10,-1.05-.35*u,.05),w:L*.56,fo:.22,br:u>.93?1:0})}return{B,F}},
 bam(o,R){const B=[],C=[];for(let i=0;i<11;i++){const a=i*GA,r=.18+.95*sqrt(i/11),L=o.h*(.78+.24*R()),b=grow(R,[cos(a)*r,-.3,sin(a)*r],nrm([cos(a)*.10,1,sin(a)*.10]),L,.043+.012*R(),.010,18,-.34,.03,1.3);for(let k=0;k<b.D.length;k++){const t=k/18;b.P[k]=add(b.P[k],[cos(a),0,sin(a)],t*t*t*.9)}b.lv=0;B.push(b);const n=74;for(let k=0;k<n;k++){const t=.30+.70*(k+R())/n,q=on(b,t),z=R()*TAU,d=nrm([cos(z),.55-.5*t+(R()-.5)*.5,sin(z)]),l=(.35+.8*R())*(1.15-.6*t),c=grow(R,q.p,d,l,.007,.003,3,-.5,.1);if(k%2){c.lv=2;B.push(c)}const e=on(c,.55+.4*R());C.push({b:e.p,d:nrm([e.d[0],e.d[1]-.30,e.d[2]]),h:o.cs*(.7+.5*R()),w:o.cs*(.7+.5*R()),rl:(R()-.5)*1.6,dr:.34,v:R()})}}return{B,C}},
 // 灌木：从根上分出十来根
 bush(o,R){const B=[],C=[],seg=[],env=envOf(o,R),pr=[];for(let i=0;i<o.np;i++){const a=i*GA+R()*.6,el=(24+58*((i+.5)/o.np)+(R()-.5)*12)/57.3,d=[cos(a)*cos(el),sin(el),sin(a)*cos(el)];let L=.15;while(L<o.h*1.6){const e=add([0,0,0],d,L);if(hypot(e[0],e[2])>env(e[1],a)||e[1]>o.h*.95)break;L+=.06}const b=grow(R,[cos(a)*o.R*.07,-.06,sin(a)*o.R*.07],d,L*.9,o.tr*(.7+.6*R()),o.tr*.2,6,.16,.18);b.lv=1;B.push(b);pr.push(b)}fan({...o,sd:3.2/max(.7,o.h*.6),sk:.42,y0:0,wb:.2},R,B,seg,pr,env);for(const b of pr)seg.push([b,.25,.65,.7]);put(o,R,seg,o.nc,env,C);return{B,C}},
 hedge(o,R){const B=[],C=[];for(let i=0;i<13;i++){const x=-1.7+3.4*(i+.5)/13,b=grow(R,[x,-.15,(R()-.5)*.35],nrm([(R()-.5)*.6,1,(R()-.5)*.7]),1.5+R()*.35,o.tr*(.7+.6*R()),.008,6,.1,.25);b.lv=1;B.push(b);for(let k=0;k<5;k++){const q=on(b,.25+.7*k/5),a=R()*TAU,c=grow(R,q.p,nrm([cos(a),.35,sin(a)]),.4+.3*R(),.011,.004,3,.1,.2);c.lv=2;B.push(c)}}for(let i=0;i<o.nc;i++){const u=R()*2-1,y=.10+1.85*R(),f=R()<.72?1:R(),zw=.92*(1-.22*(y/2)**3)*(1+.12*sin(u*7+y*3)),v=(R()<.5?-1:1)*f*zw*.80,x=u*1.66,d=nrm([(R()-.5)*1.1+u*.25,.55+(R()-.4)*.7+(y>1.5?.4:0),v*.85+(R()-.5)*.7]);C.push({b:[x,y-.15,v*.72],d,h:o.cs*(.7+.55*R()),w:o.cs*(.7+.55*R()),rl:(R()-.5)*2,dr:.12,v:R()})}return{B,C}},
 fern(o,R){const F=[];for(let i=0;i<19;i++){const u=i/18,a=i*GA,el=(76-44*u+(R()-.5)*8)/57.3,L=.86*(.8+.35*R());F.push({b:grow(R,[cos(a)*.04,-.02,sin(a)*.04],[cos(a)*cos(el),sin(el),sin(a)*cos(el)],L,1,1,8,-1.35,.06),w:L*.60,fo:.10})}return{F}},
 grass(o,R){const C=[];for(let i=0;i<30;i++){const a=i*GA,r=.13*sqrt(i/30),k=.55*sqrt(i/30);C.push({b:[cos(a)*r,-.02,sin(a)*r],d:nrm([cos(a)*k,1,sin(a)*k]),h:o.cs*(.75+.4*R()),w:o.cs*(.62+.3*R()),rl:R()*PI,dr:.12,v:R()})}return{C}},
 cact(o,R){const E=[],go=(p,d,n,s,k)=>{const h=(.40+.14*R())*k,c=add(p,d,h*.5);E.push({c,d,n,h:h*.54,w:h*.40,t:.055*k+.012});if(s<=0)return;const m=2+(R()<.6?1:0);for(let i=0;i<m;i++){const a=(i-(m-1)/2)*.75+(R()-.5)*.35,sd=crs(n,d),e=nrm(add([d[0]*cos(a),d[1]*cos(a)+.12,d[2]*cos(a)],sd,sin(a))),tw=(R()-.5)*1.7,nn=nrm(add([n[0]*cos(tw),n[1]*cos(tw),n[2]*cos(tw)],crs(e,n),sin(tw))),n2=nrm(add(nn,e,-dot(nn,e)));go(add(add(c,d,h*.42*cos(a)),sd,h*.34*sin(a)),e,n2,s-1,k*.86)}};for(let i=0;i<4;i++){const a=i*GA,d=nrm([cos(a)*.55,1,sin(a)*.55]),n=nrm(crs(d,[-sin(a+.6),0,cos(a+.6)]));go([cos(a)*.13,-.06,sin(a)*.13],d,n,2,1)}return{E}},
 aga(o,R){const F=[];for(let i=0;i<36;i++){const u=i/35,a=i*GA,el=(82-70*u**.8)/57.3,L=(.95+.35*sin(PI*min(1,u+.25)))*(.92+.16*R());F.push({b:grow(R,[cos(a)*.05,.02+.06*(1-u),sin(a)*.05],[cos(a)*cos(el),sin(el),sin(a)*cos(el)],L,1,1,8,.18-.3*u,.02),w:.185,fo:.30,ag:1})}return{F}}};
// ---------- 网格 ----------
class Mesh{constructor(){this.P=[];this.N=[];this.U=[];this.C=[];this.I=[]}
 v(p,n,u,v,c){this.P.push(p[0],p[1],p[2]);this.N.push(n[0]*32767,n[1]*32767,n[2]*32767,0);this.U.push(u,v);this.C.push(c[0]*255,c[1]*255,c[2]*255,c[3]*255);return this.P.length/3-1}
 geo(){if(!this.I.length)return null;const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.P),3));g.setAttribute('normal',new T.BufferAttribute(new Int16Array(this.N),4,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(this.U),2));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(this.C),4,true));const n=this.P.length/3;g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(this.I):new Uint16Array(this.I),1));return g}
 // 一根枝：顺着走的圆管；主干脚下外撇、带棱
 tube(b,n,ao,fl){const P=b.P,m=P.length,rep=max(1,round(TAU*b.r[0]/.7));let s=side(b.D[0]),len=0;const o=this.P.length/3;for(let i=0;i<m;i++){const d=b.D[i];s=nrm(add(s,d,-dot(s,d)));const u=crs(d,s);if(i)len+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]);const c=ao(P[i]);for(let j=0;j<=n;j++){const a=j/n*TAU,k=nrm(add([s[0]*cos(a),s[1]*cos(a),s[2]*cos(a)],u,sin(a)));let r=b.r[i];if(fl){const e=exp(-max(0,P[i][1])*1.9);r*=1+.62*e+(.05+.16*e)*sin(a*5+1.3)+.05*sin(a*3+P[i][1]*1.7)}this.v(add(P[i],k,r),k,j/n*rep,len/1.4,[c,.5,.5,0])}if(i)for(let j=0;j<n;j++){const a=o+(i-1)*(n+1)+j,c_=a+n+1;this.I.push(a,a+1,c_,c_,a+1,c_+1)}}}
 // 一张叶片：3×3 个点，中间起一道折，梢头垂下去
 card(c,f,ctr,rad,ao,k=1){const s=axis(c),n=crs(s,c.d),hh=c.h*k,w=c.w*k,b=c.b,R_=f?2:1,W=f?2:1,o=this.P.length/3,mid=add(b,c.d,hh*.5),ou=nrm([(mid[0]-ctr[0])/rad[0],(mid[1]-ctr[1])/rad[1],(mid[2]-ctr[2])/rad[0]]),sg=dot(n,ou)<0?-1:1,a0=ao(b),a1=ao(add(b,c.d,hh));for(let i=0;i<=R_;i++){const t=i/R_,q=add(add(b,c.d,hh*t),UP,-c.dr*hh*t*t);for(let j=0;j<=W;j++){const x=j/W-.5,p=add(add(q,s,x*w),n,f?-abs(x)*2*w*.10*sg:0),fn=nrm(add([n[0]*sg,n[1]*sg,n[2]*sg],s,x*.9)),po=nrm([(p[0]-ctr[0])/rad[0],(p[1]-ctr[1])/rad[1]+.12,(p[2]-ctr[2])/rad[0]]);this.v(p,nrm(add([fn[0]*.62,fn[1]*.62,fn[2]*.62],po,.66)),j/W,1-t,[a0+(a1-a0)*t,c.v,t,1])}}for(let i=0;i<R_;i++)for(let j=0;j<W;j++){const a=o+i*(W+1)+j,e=a+W+1;this.I.push(a,a+1,e,e,a+1,e+1)}}
 // 带状的大叶：棕榈、蕨、龙舌兰
 strip(f,st,ao){const b=f.b,m=b.P.length,o=this.P.length/3;let k=0;const ix=[];for(let i=0;i<m;i+=st)ix.push(i);if(ix[ix.length-1]!==m-1)ix.push(m-1);let len=0;for(const i of ix){const t=i/(m-1),d=b.D[i],s=side(d),n=crs(s,d),up=n[1]<0?[-n[0],-n[1],-n[2]]:n,wd=f.ag?f.w*(t<.35?.72+.8*t:1-((t-.35)/.65)**1.7)+.004:f.w,c=ao(b.P[i]);for(let j=0;j<3;j++){const x=j/2-.5,p=add(add(b.P[i],s,x*wd),up,abs(x)*2*wd*.5*f.fo),nn=nrm(add(up,s,-x*(f.ag?1.5:.8)));this.v(p,nn,j/2,1-t,[c,f.br?.05:.5,t,f.br?0:1])}if(k)for(let j=0;j<2;j++){const a=o+(k-1)*3+j,e=a+3;this.I.push(a,a+1,e,e,a+1,e+1)}k++}}
 // 仙人掌的一片掌：扁椭球
 pad(e,nu,nv,ao){const s=crs(e.d,e.n),o=this.P.length/3;for(let i=0;i<=nv;i++){const a=i/nv*PI,y=-cos(a),r=sin(a);for(let j=0;j<=nu;j++){const q=j/nu*TAU,x=cos(q)*r,z=sin(q)*r,wd=e.w*(1+.18*y),p=add(add(add(e.c,e.d,y*e.h),s,x*wd),e.n,z*e.t),n=nrm(add(add([e.d[0]*y/e.h,e.d[1]*y/e.h,e.d[2]*y/e.h],s,x/wd),e.n,z/e.t));this.v(p,n,.5+x*.45,.5-y*.48,[ao(p),.5,0,1])}}for(let i=0;i<nv;i++)for(let j=0;j<nu;j++){const a=o+i*(nu+1)+j,c=a+nu+1;this.I.push(a,c,a+1,a+1,c,c+1)}}}
// 天光能照进来几成：把叶片撒进体素，往天上放几条线数叶子
const shade_=(o,C)=>{if(!C?.length)return()=>1;const s=max(.10,min(o.R,o.h)/9),M=new Map,K=(x,y,z)=>(floor(x/s)+512)*1048576+(floor(y/s)+512)*1024+floor(z/s)+512;for(const c of C){const m=add(c.b,c.d,c.h*.55),k=K(...m);M.set(k,(M.get(k)||0)+c.h*c.w*.5/(s*s))}const D=[[0,1,0],...Array.from({length:7},(_,i)=>{const a=i/7*TAU,e=i%2?.95:.42;return[cos(a)*cos(e),sin(e),sin(a)*cos(e)]})];return p=>{let v=0;for(const d of D){let t=0;for(let i=1;i<11;i++)t+=M.get(K(p[0]+d[0]*s*i,p[1]+d[1]*s*i,p[2]+d[2]*s*i))||0;v+=exp(-t*.42)}return clamp(.10+.90*v/D.length*1.12,0,1)}};
const cache=new Map;
export function build(k){const hit=cache.get(k);if(hit)return hit;const o=A[k],R=rng(seed(k)+11),S=FORM[o.k||'broad'](o,R),{B=[],C=[],F=[],E=[]}=S,ao=shade_(o,C),y0=(o.y0||0)*o.h,ctr=[0,y0+(o.h-y0)*.42,0],rad=[o.R,(o.h-y0)*.58],L=[0,1].map(l=>{const w=new Mesh,f=new Mesh;for(const b of B){const r=b.r[0],n=l?(b.lv===0?(r>.1?8:4):r>.045?4:r>.02?3:0):b.lv===0?(r>.1?18:8):clamp(round(4+r*70),3,10);if(!n)continue;let q=b;if(l&&b.P.length>6){const st=b.lv===0?3:2,ix=[];for(let i=0;i<b.P.length;i+=st)ix.push(i);if(ix[ix.length-1]!==b.P.length-1)ix.push(b.P.length-1);q={P:ix.map(i=>b.P[i]),D:ix.map(i=>b.D[i]),r:ix.map(i=>b.r[i])}}w.tube(q,n,p=>.25+.75*ao(p),b.lv===0&&r>.1&&o.k!=='palm')}
  // 减面档：留三分之一的叶片，每片放大，盖住的面积差不多
  const st=C.length<60?2:C.length>2900?4:3;C.forEach((c,i)=>{if(!l)f.card(c,1,ctr,rad,ao);else if(i%st===0)f.card(c,0,ctr,rad,ao,c.hg?1.25:st===4?1.72:st===3?1.55:1.3)});for(const c of F)f.strip(c,l?3:1,p=>.55+.45*min(1,hypot(p[0],p[2])/(o.R*.6)));for(const e of E)f.pad(e,l?8:20,l?5:12,p=>.45+.55*min(1,max(0,p[1])/.5));return[w.geo(),f.geo()]});
  // 投影子用的两档：叶子一片不少；枝条藏在叶子里看不见，近处用减面的枝条，远处只留树干和粗枝。没几片叶子的树照旧
  {const[a,b]=L;if(C.length<600)L.push(a,b);else{const w=new Mesh;for(const q of B){if(q.r[0]<.06)continue;const n=q.P.length,ix=[];for(let i=0;i<n;i+=n>6?3:1)ix.push(i);if(ix[ix.length-1]!==n-1)ix.push(n-1);w.tube({P:ix.map(i=>q.P[i]),D:ix.map(i=>q.D[i]),r:ix.map(i=>q.r[i])},q.lv===0?6:3,()=>1,0)}L.push([b[0],a[1]],[w.geo(),b[1]])}}
 let lo=0,hi=0,rw=0;for(const g of L[0]){if(!g)continue;const p=g.attributes.position.array;for(let i=0;i<p.length;i+=3){if(p[i+1]<-.06)continue;hi=max(hi,p[i+1]);rw=max(rw,hypot(p[i],p[i+2]))}}const cy=(lo+hi)/2,rh=(hi-lo)/2;rw*=1.03;const sy=hypot(rh,rw*.55)*1.02,r={k,o,L,cy,sx:rw,sy:max(sy,rw),h:hi};cache.set(k,r);return r}
// ---------- 着色 ----------
const IGN=/* glsl */`float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
// 叶子受光：正面漫射、背面透光、天光按冠里冠外分明暗
const LEAF=/* glsl */`uniform vec3 uTt;uniform float uTs;
 vec3 snow(vec3 al,vec3 w,float up,float v){if(uTs<=0.)return al;float q=texture(uNoise,w.xz*.21+w.y*.33).r*.6+texture(uNoise,w.zx*.71+w.y*.9).g*.4;return mix(al,vec3(.70,.74,.80)*(.62+.38*v),min(1.,uTs*1.15)*smoothstep(.40,.62,q+up*.24+(v-.5)*.10));}
 vec3 leafLit(vec3 al,vec3 N,vec3 N0,vec3 V,float sh,float ao,float th,vec3 w){float nl=dot(N,uSun),b=max(dot(-V,uSun),0.);vec3 T_=al*vec3(1.42,1.50,.46);vec3 c=al*uSunC*sh*max(nl*.74+.26,0.)*.98;c+=T_*uSunC*sh*th*(max(-nl*.6+.30,0.)*.42+b*b*b*.62);c+=al*(amb(N)*.55+amb(N0)*.45)*(.30+1.02*ao);c+=al*lamp(w,N0)*(.4+.6*ao);return c;}`;
const VS=/* glsl */`in vec4 iA;in vec4 iB;in vec4 color;out vec2 vU;out vec3 vP;out vec3 vN;centroid out vec4 vC;flat out vec2 vF;uniform float uH;uniform vec4 uLr;
 void main(){float c=cos(iB.x),s=sin(iB.x);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vec3 q=position;float hy=max(q.y,0.)/uH;float w=texture(uNoise,iA.xz/90.+uTime*.03).r-.5,g=sin(uTime*1.4+iB.y*40.+q.y*.35);vec3 p=R*(q*iA.w);float bd=hy*sqrt(hy)*min(uH,12.)*.022;p.xz+=vec2(.92,.40)*(w*2.2+g*.35)*bd;
 #if LEAF_
 {float f=color.b*(.012+.030*(w+.5));p+=vec3(sin(uTime*3.1+color.g*31.+iB.y*9.),sin(uTime*2.7+color.g*57.)*.7,sin(uTime*3.7+color.g*17.))*f*min(uH*.25,1.);}
 #endif
 vP=p+iA.xyz;vN=R*normal.xyz;vU=uv;vC=color;float dd=length(iA.xyz+vec3(0.,uH*.5*iA.w,0.)-uCam);
 #if LOD==0
 vF=vec2(1.,smoothstep(uLr.x*.96,uLr.x,dd));
 #else
 vF=vec2(smoothstep(uLr.x*.96,uLr.x,dd),smoothstep(uLr.y*.96,uLr.y,dd));
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,DIS=`if(vF.x<1.||vF.y>0.){float g=ign(gl_FragCoord.xy);if(g>=vF.x||g<vF.y)discard;}`;
const FSL=IGN+LEAF+/* glsl */`in vec2 vU;in vec3 vP;in vec3 vN;centroid in vec4 vC;flat in vec2 vF;uniform sampler2D uLeaf,uLnm;
 void main(){${DIS}vec4 t=texture(uLeaf,vU);float a=(t.a-.46)/max(fwidth(t.a),.02)+.5;
 #if AA
 if(a<.04)discard;
 #else
 if(a<.5)discard;
 #endif
 float dist=length(uCam-vP),k=1.-smoothstep(60.,220.,dist);vec3 V=(uCam-vP)/dist,N0=normalize(vN),N=N0;vec4 nm=texture(uLnm,vU);if(k>0.)N=normalize(mix(N0,bump(N0,vP,vU,nm.xy,1.25),k*.90));
 vec3 al=t.rgb*uTt*(.80+.40*vC.g);if(vC.a<.5)al=mix(al,dot(al,vec3(.33))*vec3(2.1,1.45,.80),.85);al=snow(al,vP,N0.y,vC.r);float sh=min(shadow(vP+N0*.12,.55),1.)*cloudSh(vP.xz);vec3 c=leafLit(al,N,N0,V,sh,vC.r,nm.z,vP);
 if(k>0.){float nh=max(dot(N,normalize(uSun+V)),0.);c+=uSunC*sh*k*nm.z*(pow(nh,20.)*.022+pow(nh,80.)*.030);c+=amb(reflect(-V,N))*.045*k*nm.z*vC.r*pow(1.-max(dot(N,V),0.),2.);}
 oC=vec4(fog(c,vP),clamp(a,0.,1.));}`;
const FSW=IGN+/* glsl */`in vec2 vU;in vec3 vP;in vec3 vN;centroid in vec4 vC;flat in vec2 vF;uniform sampler2D uBark;uniform vec4 uTb;uniform vec2 uRg;uniform float uTs;
 void main(){${DIS}vec3 b=texture(uBark,vU).rgb,b2=texture(uBark,vU*vec2(2.,.37)+.31).rgb;float l=dot(b,vec3(.3,.55,.15)),l2=dot(b2,vec3(.3,.55,.15));vec3 al=b*.55*(.6+3.2*l2);al=mix(al,uTb.rgb*(.42+4.*l),uTb.a);if(uRg.x>0.){float q=fract(vU.y*uRg.x);al*=1.-uRg.y*(smoothstep(.12,.0,q)+.5*smoothstep(.9,1.,q));}
 vec3 N=normalize(vN);float dist=length(uCam-vP),k=1.-smoothstep(12.,45.,dist);if(k>0.){vec3 A_=dFdx(vP),B_=dFdy(vP),r=cross(B_,N),q=cross(N,A_);float d=dot(A_,r),h=l*.030*k;vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*q);N=normalize(mix(N,normalize(abs(d)*N-g),.85));}
 if(uTs>0.)al=mix(al,vec3(.70,.74,.80),uTs*smoothstep(.35,.75,N.y+l*2.));
 oC=vec4(fog(shade(al,N,(uCam-vP)/dist,.92,0.,min(shadow(vP+N*.05,max(dot(N,uSun),0.)),1.)*cloudSh(vP.xz),vC.r,vP),vP),1.);}`;
const FSS=`in vec2 vU;uniform sampler2D uLeaf;flat in vec2 vF;void main(){if(texture(uLeaf,vU).a<.46)discard;oC=vec4(1.);}`,FSO=`void main(){oC=vec4(1.);}`;
// 半球八面体：一个方向 <-> 格子坐标
const OCT=/* glsl */`uniform vec4 uBd;/* 中心高, 半宽, 半高, 一边几格 */vec3 octD(vec2 e){vec2 f=e*2.-1.,t=vec2(f.x+f.y,f.x-f.y)*.5;return normalize(vec3(t.x,1.-abs(t.x)-abs(t.y),t.y));}vec2 octE(vec3 d){vec2 t=d.xz/(abs(d.x)+abs(d.y)+abs(d.z));return vec2(t.x+t.y,t.x-t.y)*.5+.5;}void ax(vec3 d,out vec3 r,out vec3 u){r=d.y>.9995?vec3(1.,0.,0.):normalize(vec3(d.z,0.,-d.x));u=cross(d,r);}`;
const VSI=OCT+/* glsl */`in vec4 iA;in vec4 iB;uniform vec4 uLr;uniform float uH,uKp;out vec2 vA,vB,vD;flat out vec2 f0,f1,f2;flat out vec3 vW;out vec3 vP;flat out vec4 vI;/* 旋转 cos sin, 明暗, 抖动 */
 vec2 pj(vec3 q,vec2 f){vec3 r,u;ax(octD(f/(uBd.w-1.)),r,u);return vec2(dot(q,r)/uBd.y,dot(q,u)/uBd.z)*.5+.5;}
 void main(){float S=iA.w;vec3 C=iA.xyz+vec3(0.,uBd.x*S,0.);
 #if SHD
 vec3 v=normalize(vec3(uSun.x,max(uSun.y,.03),uSun.z));
 #else
 vec3 v=normalize(uCam-C);v.y=max(v.y,.012);v=normalize(v);
 #endif
 float dd=length(iA.xyz+vec3(0.,uH*.5*S,0.)-uCam),fi=smoothstep(uLr.y*.96,uLr.y,dd);
 #if ALL
 fi=1.;
 #endif
 if(fi<=0.||iB.y>uKp){gl_Position=vec4(2.,2.,2.,0.);return;}
 float c=cos(iB.x),s=sin(iB.x);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vec3 l=v*R,r,u;ax(l,r,u);vec3 q=r*position.x*uBd.y*2.+u*(position.y*2.-1.)*uBd.z;vP=C+R*(q*S);
 vec2 e=clamp(octE(l),0.,.99999)*(uBd.w-1.),f=min(floor(e),uBd.w-2.),w=e-f;f0=f;f2=f+1.;if(w.x>w.y){f1=f+vec2(1.,0.);vW=vec3(1.-w.x,w.x-w.y,w.y);}else{f1=f+vec2(0.,1.);vW=vec3(1.-w.y,w.y-w.x,w.x);}
 vA=pj(q,f0);vB=pj(q,f1);vD=pj(q,f2);vI=vec4(c,s,fract(iB.y*7.13),fi);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const FSI=IGN+LEAF+/* glsl */`uniform vec4 uBd;in vec2 vA,vB,vD;flat in vec2 f0,f1,f2;flat in vec3 vW;in vec3 vP;flat in vec4 vI;uniform sampler2D uImC,uImN;
 vec4 im(sampler2D t,vec2 u,vec2 f,vec2 dx,vec2 dy){vec2 q=clamp(u,.004,.996);return textureGrad(t,(f+q)/uBd.w,dx,dy);}
 void main(){vec2 dx=dFdx(vA)/uBd.w,dy=dFdy(vA)/uBd.w;vec4 c=im(uImC,vA,f0,dx,dy)*vW.x+im(uImC,vB,f1,dx,dy)*vW.y+im(uImC,vD,f2,dx,dy)*vW.z;float a=c.a;
 #if SHD
 if(a<.38)discard;oC=vec4(1.);
 #else
 float lod=.5*log2(max(dot(dx,dx),dot(dy,dy))*pow(float(textureSize(uImC,0).x),2.)+1e-9);a*=1.+max(lod,0.)*.16;
 if(vI.w<1.&&ign(gl_FragCoord.xy)>=vI.w)discard;float A=(a-.40)/max(fwidth(a),.03)+.5;
 #if AA
 if(A<.04)discard;
 #else
 if(A<.5)discard;
 #endif
 vec4 n4=im(uImN,vA,f0,dx,dy)*vW.x+im(uImN,vB,f1,dx,dy)*vW.y+im(uImN,vD,f2,dx,dy)*vW.z;c.rgb/=max(c.a,.02);n4/=max(n4.a,.02);vec3 al=c.rgb*c.rgb;vec3 n=n4.xyz*2.-1.;mat3 R=mat3(vI.x,0.,-vI.y,0.,1.,0.,vI.y,0.,vI.x);vec3 N=normalize(R*n+1e-4);vec3 V=normalize(uCam-vP);
 float ao=clamp(length(n)*1.0,0.,1.);al*=uTt*(.84+.32*vI.z);al=snow(al,vP,N.y,.6);float sh=min(shadow(vP+uSun*uBd.y*.55,.8),1.)*cloudSh(vP.xz);oC=vec4(fog(leafLit(al,N,N,V,sh,ao*.92,.75,vP),vP),clamp(A,0.,1.));
 #endif
 }`;
// 烤替身：所有角度一次画完，一格一个实例；法线的长短记下明暗
const bakeM=(leaf,u)=>mat({side:T.DoubleSide,a2c:true,u,def:{LEAF_:leaf},v:OCT+`in vec4 color;out vec2 vU;out vec3 vN;out vec4 vC;out float vY;void main(){float n=uBd.w,i=float(gl_InstanceID);vec2 f=vec2(mod(i,n),floor(i/n));vec3 d=octD(f/(n-1.)),r,u;ax(d,r,u);vec3 q=position-vec3(0.,uBd.x,0.);vec2 p=vec2(dot(q,r)/uBd.y,dot(q,u)/uBd.z)*.5+.5;vU=uv;vN=normal.xyz;vC=color;vY=position.y;gl_Position=vec4((f+clamp(p,0.,1.))/n*2.-1.,-dot(q,d)/(uBd.y+uBd.z)*.9,1.);}`,
 f:`layout(location=1) out vec4 oN;in vec2 vU;in vec3 vN;in vec4 vC;in float vY;uniform sampler2D uLeaf,uBark;uniform vec4 uTb;void main(){if(vY<-.05)discard;vec3 al;float a=1.;
 #if LEAF_
 vec4 t=texture(uLeaf,vU,-.6);a=clamp((t.a-.46)/max(fwidth(t.a),.02)+.5,0.,1.);if(a<.1)discard;al=t.rgb*(.80+.40*vC.g);if(vC.a<.5)al=mix(al,dot(al,vec3(.33))*vec3(2.1,1.45,.80),.85);
 #else
 vec3 b=texture(uBark,vU).rgb;float l=dot(b,vec3(.3,.55,.15));al=mix(b*.8,uTb.rgb*(.42+4.*l),uTb.a);
 #endif
 oC=vec4(sqrt(al)*a,a);oN=vec4((normalize(vN)*(.12+.88*vC.r)*.5+.5)*a,a);}`});
const imp=new Map;
function impost(R,s,tx,N,F,bark){const id=s.k+N+'_'+F;if(imp.has(id))return imp.get(id);/* 先画在带抗锯齿的临时画布上，再抄进成品：抗锯齿和深度的缓冲占八成显存，用完就扔 */const op={count:2,type:T.UnsignedByteType,format:T.RGBAFormat},rt=new T.WebGLRenderTarget(N*F,N*F,{...op,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}),tp=new T.WebGLRenderTarget(N*F,N*F,{...op,samples:4,depthBuffer:true,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),sc=new T.Scene,cam=new T.Camera,u={uBd:{value:new T.Vector4(s.cy,s.sx,s.sy,N)},uLeaf:{value:tx.c},uBark:{value:bark},uTb:{value:tb(s.k)}},ms=[];s.L[0].forEach((g,i)=>{if(!g)return;const q=new T.InstancedBufferGeometry;for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);q.instanceCount=N*N;const m=new T.Mesh(q,bakeM(i,u));m.frustumCulled=false;sc.add(m);ms.push(m)});const o=R.getRenderTarget(),cc=R.getClearColor(new T.Color),ca=R.getClearAlpha();for(const t of rt.textures)t.anisotropy=2;R.setClearColor(0,0);R.setRenderTarget(tp);R.clear();R.render(sc,cam);const cp=new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,blending:T.NoBlending,uniforms:{a:{value:tp.textures[0]},b:{value:tp.textures[1]}},vertexShader:'in vec3 position;void main(){gl_Position=vec4(position.xy*2.,0.,1.);}',fragmentShader:'precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oN;uniform sampler2D a,b;void main(){ivec2 p=ivec2(gl_FragCoord.xy);oC=texelFetch(a,p,0);oN=texelFetch(b,p,0);}'}),cq=new T.Mesh(new T.PlaneGeometry(1,1),cp),cs=new T.Scene;cq.frustumCulled=false;cs.add(cq);R.setRenderTarget(rt);R.render(cs,cam);cp.dispose();cq.geometry.dispose();tp.dispose();R.setRenderTarget(o);R.setClearColor(cc,ca);for(const m of ms){m.material.dispose();m.geometry.dispose()}rt.sp=s.k;imp.set(id,rt);return rt}
// 换画质：远处的替身贴图全部重画
export const wipe=()=>{for(const r of imp.values())r.dispose();imp.clear()};
const tb=k=>new T.Vector4(...(BARK[k]||[1,1,1,0]).slice(0,4)),tws=new Map,tw=(k,S)=>{const n=SAME[k]||k,id=n+S;let t=tws.get(id);if(!t){t=twig(n,S);tws.set(id,t)}t.at=performance.now();return t};
// ---------- 一片林子：L 树种 -> [x,y,z,大小,朝向]* ----------
export function grove(L,R,S,q,bark,O={}){const G=new T.Group,SH=[],aa=q.msaa?1:0,sets=[],ks=Object.keys(L).filter(k=>L[k].length&&A[k]);const LS=q.leafT||1024,N=q.impN||10,F=q.impF||128;
 for(const k of ks){const s=build(k),P=new Float32Array(L[k]),n=P.length/5,tx=tw(k,s.o.R<1?min(LS,512):LS),rt=impost(R,s,tx,N,F,bark.value),kh=clamp(sqrt(s.h/13),.26,1.12),r0=(q.tree0||40)*kh,r1=q.treeR*(s.h<4?clamp(s.h/4,.35,.8):1)*(O.rk||1),br=BARK[k]||[];
  const u={uH:{value:s.h},uLr:{value:new T.Vector4(r0,r1,0,0)},uLeaf:{value:tx.c},uLnm:{value:tx.n},uTt:{value:new T.Vector3(...(O.t?.(k)||[1,1,1]))},uTs:{value:k==='bare'?0:O.sn||0},uBark:bark,uTb:{value:tb(k)},uRg:{value:new T.Vector2(br[4]||0,br[5]||0)},uBd:{value:new T.Vector4(s.cy,s.sx,s.sy,N)},uImC:{value:rt.textures[0]},uImN:{value:rt.textures[1]},uKp:{value:2}};
  const cap=min(n,2600),list=()=>{const a=new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage),b=new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage);return{a,b,n:0,g:[]}},hang=(l,lod,sc,m)=>{s.L[lod].forEach((g,i)=>{if(!g)return;const v=new T.InstancedBufferGeometry;for(const c in g.attributes)v.setAttribute(c,g.attributes[c]);v.setIndex(g.index);v.setAttribute('iA',l.a);v.setAttribute('iB',l.b);v.instanceCount=0;v.boundingSphere=new T.Sphere(new T.Vector3,1e6);const me=new T.Mesh(v,m(i));me.frustumCulled=false;sc.add(me);if(sc!==G)SH.push(me);l.g.push(v)});return l};
  const nearM=l=>i=>i?mat({def:{LEAF_:1,LOD:l,AA:aa},side:T.DoubleSide,a2c:!!aa,u,v:VS,f:FSL}):mat({def:{LEAF_:0,LOD:l},u,v:VS,f:FSW}),shM=i=>mat({def:{LEAF_:i,LOD:0},side:T.DoubleSide,u:{...u,uLr:{value:new T.Vector4(1e9,1e9,0,0)}},v:VS,f:i?FSS:FSO});
  const l0=hang(list(),0,G,nearM(0)),l1=hang(list(),1,G,nearM(1)),s0=hang(list(),2,S.scene[0],shM),s0b=hang(list(),1,S.scene[0],shM),s1=hang(list(),3,S.scene[1],shM);
  // 替身：全体常驻，近处的由顶点着色器自己收起来
  const pl=new T.PlaneGeometry(1,1);pl.translate(0,.5,0);const IA=new Float32Array(n*4),IB=new Float32Array(n*4);for(let i=0;i<n;i++){IA.set([P[i*5],P[i*5+1]-.05,P[i*5+2],P[i*5+3]],i*4);IB.set([P[i*5+4],((P[i*5+4]*7.13+P[i*5]*.137)%1+1)%1,0,0],i*4)}const ig=new T.InstancedBufferGeometry;ig.setAttribute('position',pl.attributes.position);ig.setIndex(pl.index);ig.setAttribute('iA',new T.InstancedBufferAttribute(IA,4));ig.setAttribute('iB',new T.InstancedBufferAttribute(IB,4));ig.instanceCount=n;ig.boundingSphere=new T.Sphere(new T.Vector3,1e6);const im=(sc,d)=>{const m=new T.Mesh(ig,mat({def:{SHD:0,ALL:0,AA:aa,...d},side:T.DoubleSide,a2c:!!aa&&!d?.SHD,u,v:VSI,f:FSI}));m.frustumCulled=false;sc.add(m);if(sc!==G)SH.push(m)};im(G);if(s.h>2.2){im(S.scene[1],{SHD:1});if(S.far)im(S.far,{SHD:1,ALL:1})}
  sets.push({P,IA,IB,n,s,r0,r1,cap,l0,l1,s0,s0b,s1,u})}
 let keep=1,key='';const D=G.userData;D.thin=k=>{if(k===keep)return;keep=k;for(const s of sets)s.u.uKp.value=k>=1?2:k;key=''};D.sh=SH;
 const push=(l,s,i)=>{if(l.n>=s.cap)return;const o=l.n++*4,j=i*4,A_=l.a.array,B_=l.b.array;A_[o]=s.IA[j];A_[o+1]=s.IA[j+1];A_[o+2]=s.IA[j+2];A_[o+3]=s.IA[j+3];B_[o]=s.IB[j];B_[o+1]=s.IB[j+1]};
 // cp 镜头位置，fr 视锥，f 阴影：中心和两级半径
 D.update=(cp,fr,f)=>{const pl=fr.planes,kk=[cp.x,cp.y,cp.z,pl[0].normal.x,pl[0].normal.z,pl[2].normal.y,f.x,f.z,f.r0,f.r1,SUN.x*50,SUN.y*50,SUN.z*50,D.all?1:0].map(v=>v.toFixed(2)).join();if(kk===key)return;key=kk;for(const s of sets){const L_=[s.l0,s.l1,s.s0,s.s0b,s.s1];for(const l of L_)l.n=0;const{IA:X,IB:Y,n,r0,r1}=s,h=s.s.h,rr=max(s.s.sy,s.s.sx),sm=h*1.6;for(let i=0,j=0;i<n;i++,j+=4){const x=X[j],z=X[j+2],dx=x-cp.x,dz=z-cp.z;if(abs(dx)>r1+sm&&abs(dx)>f.r1+sm||abs(dz)>r1+sm&&abs(dz)>f.r1+sm)continue;if(keep<1&&Y[j+1]>keep)continue;const w=X[j+3],y=X[j+1]+h*.5*w,dy=y-cp.y,d=sqrt(dx*dx+dy*dy+dz*dz);if(d<r1){let v=1;const R_=rr*w;for(let k=0;k<5;k++){const p=pl[k],m=p.normal;if(m.x*x+m.y*y+m.z*z+p.constant<-R_){v=0;break}}if(v){if(d<r0)push(s.l0,s,i);if(d>r0*.95)push(s.l1,s,i)}}
   const fd=hypot(x-f.x,z-f.z),in0=fd<f.r0*1.42+sm*w,in1=d<r1*.98&&fd<f.r1*1.42+sm*w;if(!in0&&!in1)continue;
   /* 影子顺着阳光拖到地上，整条都落在画面外的不画 */if(!D.all){const R_=rr*w*1.1+1,t=(h*w+45)/max(SUN.y,.06),bx=SUN.x*t,by=SUN.y*t,bz=SUN.z*t;let o=0;for(let k=0;k<4;k++){const p=pl[k],m=p.normal,e=m.x*x+m.y*y+m.z*z+p.constant;if(e<-R_&&e-(m.x*bx+m.y*by+m.z*bz)<-R_){o=1;break}}if(o)continue}
   if(in0)push(d<r0*1.1?s.s0:s.s0b,s,i);if(in1)push(s.s1,s,i)}
  for(const l of L_){for(const g of l.g)g.instanceCount=l.n;if(l.n)for(const a of[l.a,l.b]){a.clearUpdateRanges();a.addUpdateRange(0,l.n*4);a.needsUpdate=true}}}};return G}
// 换过好几张地图以后，把好久没用的枝叶贴图放掉
export const prune=K=>{/* K 是眼下用得着的树种，别的替身贴图放掉 */for(const[id,r]of imp)if(!K.has(r.sp)){r.dispose();imp.delete(id)}if(tws.size<16)return;const o=[...tws].sort((a,b)=>a[1].at-b[1].at);for(const[k,t]of o.slice(0,o.length-12)){t.c.dispose();t.n.dispose();tws.delete(k)}};
export const SPEC=A;
