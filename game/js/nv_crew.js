// 甲板上的人：炮手、水手、陆战队员、军官。站位按船型算一次，跟着船走
import * as T from 'three';
import {Loader,Troops,U} from './gfx.js';
const {sin,cos,min,max,abs,hypot,PI,atan2,sqrt}=Math,V3=T.Vector3,cl=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI};
const KS=['sm_tar','sm_jack','sm_mar','sm_fus','sm_sp','sm_off'],CAP={sm_tar:900,sm_jack:620,sm_mar:420,sm_fus:420,sm_sp:320,sm_off:80};
const FAR={low:260,mid:480,high:760,ultra:1000};
export async function loadCrew(v,cb){if(v.a.crew)return;const L=new Loader(cb),r={};try{await Promise.all(KS.map(async k=>{const u=await L.unit(k);r[k]={meta:u.m,buf:u.b,c:u.c,n:u.n,set:'inf',cav:false,big:false,gun:false}}));v.a.crew=r}catch(e){console.warn('船员没载入',e)}}
// 一种船型的站位：k 角色，(x,y,z) 船身坐标，a 朝向；炮手另记炮位，换舷时跟着走过去
function plan(G){const F=G.F,c=G.c,P=[];let sd=7;const R=()=>{sd=sd*16807%2147483647;return sd/2147483647};const dk=(x,s,q)=>{const w=F.at(s,q,1),hw=w[0]-.2;return w[1]+.10*(1-min(1,x*x/hw/hw))},put=(k,t,x,s,q,a,e={})=>{const w=F.at(s,q,1),X=cl(x,-w[0]+.55,w[0]-.55);P.push({k,t,x:X,y:dk(X,s,q),z:w[2],a,r:R(),lim:w[0],...e})};
 // 露天甲板上的炮：一组五人
 const D=c.d;for(const g of G.guns)if(g.row>=D&&g.side>0){const s=F.sAt(g.z,F.qQ),l=[[-.95,.80,PI*.0],[-.95,-.80,0],[-1.9,.62,0],[-1.75,-1.0,0],[-3.0,.12,0]];l.forEach(([u,v],j)=>{P.push({k:'gun',t:'sm_tar',j,g,u,v,r:R(),y:0,qp:F.qP,q:F.qQ,row:g.row,lim:g.x})});}
 const Q=F.qQ,sP=c.poop?F.sP:-.94;const whl=(F.sP*F.L2+1.7);{const s=F.sAt(whl,Q);put('helm','sm_jack',1.25,s,Q,0);put('helm','sm_jack',-1.25,s,Q,0);if(c.L>50)put('helm','sm_jack',1.35,s-.022,Q,0)}
 put('off','sm_off',1.6,sP*.72,Q,.3,{w:1});put('off','sm_off',-1.9,sP*.62,Q,-.5);if(c.d>1)put('off','sm_off',.8,.60,Q,.2);
 // 桅边和前甲板拉索的水手
 for(const[s,n]of[[-.44,5],[-.12,4],[.10,6],[.30,6],[.42,4],[.62,5],[.80,4]])for(let i=0;i<n;i++){const w=F.at(s,Q,1)[0],e=i&1?1:-1,open=s>F.sQ&&s<F.sF;const x=e*(open?w*(.72+.16*R()):w*(.25+.5*R()));put('hand','sm_jack',x,s+(R()-.5)*.05,Q,e*(R()*1.2+.3),{e})}
 // 陆战队员：沿舷墙一排，哪边有敌人站哪边
 const N=c.d>2?24:c.d>1?18:6;for(let i=0;i<N;i++){const t=i/N;if(c.poop&&t<.4)put('mar','mar',1,-.93+t/.4*.34,F.qP,PI/2,{rail:1,q_:F.qP});else{const s=c.poop?-.50+(t-.4)/.6*1.0:-.9+t*1.4;put('mar','mar',1,s,Q,PI/2,{rail:1,q_:Q})}}
 return P}
const PL=new Map;
export class Crew{constructor(nv,v){this.nv=nv;this.v=v;this.tp=new Troops(v.a.crew,[[v.a.anim,v.a.animB]],v.S,CAP,v.tp);this.tp.group.traverse(o=>o.renderOrder=3);this.C=this.tp.clips.inf;this.t=0}
 fig(o){let P=PL.get(o.s.cls);if(!P)PL.set(o.s.cls,P=plan(o.G));const n=o.s.nat,m=n==='gb'?'sm_mar':n==='fr'?'sm_fus':'sm_sp',F=o.G.F;o.cg=1;return P.map((p,i)=>({p,t:p.t==='mar'?m:p.t,s:((o.s.id*.618+p.r*7.1+i*.137)%1+1)%1,c:'',t0:0,pr:0,pw:0,f:0,die:0,sx:1,wt:0}))}
 draw(vt,cp,fx,fz,r0,r1){const v=this.v,tp=this.tp,C=this.C,W=[];this.t+=vt;const now=this.t,sim=this.nv.sim,L=v.q.lod.map(a=>a*40/v.cam.fov*v.far*cl(v.h/1000,.75,1.7)),R0=FAR[v.qn]*max(.6,v.far);tp.begin();for(const o of this.nv.sh){o.cn=0;const s=o.s;if(!o.vis||s.gone||s.sink>.5||o.dist>R0){continue}W.push(o)}W.sort((a,b)=>a.dist-b.dist);const cnt={};
  const q=this.q??=new V3;for(const o of W){const s=o.s,K=o.cr??=this.fig(o),F=o.G.F,c=s.c,al=s.n/s.n0,h=o.h;o.cn=1;
   // 朝哪边打：最近开火或装弹的一舷
   if(abs(wrap(s.brace-(o.bp??s.brace)))>.02){o.bw=now+4;o.bp=s.brace}o.bp??=s.brace;const E=s.near?.[0],eh=E&&E.d<500?wrap(atan2(E.e.x-s.x,E.e.z-s.z)-h):null,es=eh==null?(o.es||1):sin(eh)>0?1:-1;if(eh!=null&&abs(sin(eh))>.3)o.es=es;const S=o.es||1;const sdI=S>0?0:1;const near=E&&E.d<240,mus=o.mus>this.nav,chr=o.chr>this.nav;
   for(const m of K){const p=m.p;if((cnt[m.t]||0)>=CAP[m.t]-2)continue;let n='idle',a=p.a,x=p.x,y=p.y,z=p.z,f=-1;const gone=m.s*.96+.02>al+.02;
    if(gone&&!s.struck){if(!m.die){m.die=now;m.dc=['dieB','dieF','dieS','dieT','dieK'][m.s*97%5|0]}if(now-m.die>45)continue}else if(gone&&(!m.die||now-m.die>45))continue;
    if(p.k==='gun'){// 炮手：按这门炮装到哪一步分工
     m.sx+=cl(S-m.sx,-vt*.45,vt*.45);const g=p.g,X=(g.x*m.sx),mv=abs(m.sx)<.995;const sg=m.sx>=0?1:-1;const b=o.ub??=s.bat.find(b=>b.row===p.row)||s.bat.find(b=>b.row>=c.d)||null,r=b?b.r[sdI]:0,k=b?1-cl(r/(s.N.re*1.15*(b.w>15?1:.8)),0,1):1;let u=p.u,w=p.v;const ft=this.nav-(o.ft?.[sdI]??-99)-m.s*.0-(g.z/F.L2*.5+.5)*1.2;
     if(s.struck)n='gidle';else if(mv){n='gwalk'}else if(ft<1.5){n='gcover';f=min(1,(1.2+ft)/2.6)}else if(k>=1){n=p.j===4?'gaim':p.j===0?'gstaff':'gidle'}else if(k<.12){n=p.j===1||p.j===3?'gheave':'gidle'}else if(k<.42){n=p.j===0?'gram':p.j===2?'gvent':'gidle'}else if(k<.6){n=p.j===1?'gload':p.j===0?'gstaff':'gidle'}else if(k<.78){n=p.j===0?'gram':p.j===2?'gvent':'gidle'}else n=p.j===4?'gaim':p.j===2?'gvent':'gheave';
     const ax=mv?0:g.nx*S,az=mv?0:g.nz;x=X+(mv?0:g.nx*S*u)-(mv?0:g.nz*w);z=g.z+(mv?w*1.2:g.nz*u+abs(g.nx)*w);if(mv)x-=sg*1.5*abs(m.sx);const dir=mv?(S>0?PI/2:-PI/2):atan2(ax,az);a=dir;if(p.j===2)a+=S>0?.9:-.9;const zz=z,ss=F.sAt(zz,F.qQ),wd=F.at(ss,F.qQ,1);x=cl(x,-wd[0]+.5,wd[0]-.5);y=wd[1]+.10*(1-min(1,x*x/wd[0]/wd[0]))}
    else if(p.k==='helm')n=abs(s.w||0)>.0025&&!s.struck?'gheave':'gidle';
    else if(p.k==='off'){if(p.w&&!s.struck){const T0=14,e=((now+m.s*20)%(T0*2))/T0,g=e<1?e:2-e;z=p.z+(g-.5)*7;a=e<1?0:PI;const k2=e%1;n=k2<.04||k2>.96?'gidle':'gwalk'}else n='gidle';if(eh!=null&&!p.w)a=eh}
    else if(p.k==='hand'){const work=o.bw>now||abs(s.v)>.3&&((now*.05+m.s)%1<.3);n=chr?'cheer':s.struck?'gidle':near&&m.s>.55?'gidle':work?'gheave':'gidle';if(near&&!work)a=eh}
    else{// 陆战队
     m.sx+=cl(S-m.sx,-vt*.3,vt*.3);const mv=abs(m.sx)<.99,wq=F.at(F.sAt(p.z,p.q_),p.q_,1);x=(wq[0]-.62)*m.sx;y=wq[1]+.05;a=S>0?PI/2:-PI/2;if(mv)n='jog';else if(chr)n='cheer';else if(s.struck)n='order';else if(mus){const cy=14.8,e=(now+m.s*cy)%cy;const T=e<1.1?['aim',e/1.1]:e<2.35?['fire',(e-1.1)/1.25]:['reload',(e-2.35)/12.4];n=T[0];f=min(1,T[1]);if(eh!=null)a=eh;if(n==='fire'&&m.c!=='fire')o.shot=[...(o.shot||[]),m]}else n=near?'ready':'order'}
    if(m.die){n=m.dc;f=min(1,(now-m.die)/C[n].T)}
    // 动作行号与过渡
    let k_=C[n];if(m.c!==n){if(m.c){m.pr=m.r;m.pt=now}m.c=n}let fr;if(k_.loop){fr=((now*(.92+.16*m.s)/k_.T+m.s*7.3)%1)*k_.n}else fr=(f<0?((now+m.s*9)%(k_.T+1.5))/k_.T:f)*(k_.n-1);fr=min(fr,k_.n-1e-3);const i0=fr|0,r_=k_.s+i0,r2=k_.s+(k_.loop?(i0+1)%k_.n:min(i0+1,k_.n-1)),mx=fr-i0,pw=m.pt!=null?max(0,1-(now-m.pt)/.28):0;m.r=r_;
    q.set(x,y,z).applyMatrix4(o.m);const X=q.x,Y=q.y,Z=q.z,dd=h+a,d=hypot(X-cp.x,Y+1-cp.y,Z-cp.z);m.X=X;m.Y=Y;m.Z=Z;m.dd=dd;const l=v.frustS(X,Y+1,Z,1.7)?d<L[0]?0:d<L[1]?1:d<L[2]?2:3:-1,fd=hypot(X-fx,Z-fz),s0=fd<r0&&d<140?d<26?1:2:-1,s1=fd<r1&&d<320?d<75?2:3:-1;if(l<0&&s0<0&&s1<0)continue;cnt[m.t]=(cnt[m.t]||0)+1;tp.put(m.t,l,X,Y,Z,dd,r_,r2,mx,m.s*.98,pw?m.pr:r_,pw,.955+.085*((m.s*13.7)%1),s0,s1,0)}}
  tp.end()}
}
