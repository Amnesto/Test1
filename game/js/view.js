import * as T from 'three';
import {U,Loader,Shadows,terrain,heightTex,HGT,crops,trees,buildings,volcano,hills,sky,Troops,mat} from './gfx.js';
import {FX,Flags,Post,Stakes} from './fx.js';
import {World,A,DT} from './sim.js';
import {KIND} from './data.js';import {GUNS} from './guns.js';
import {Act} from './act.js';
const {sin,cos,min,max,abs,hypot,PI,sqrt,exp}=Math,V3=T.Vector3;const clamp=(x,a,b)=>x<a?a:x>b?b:x;const wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
export const Q={
 low:{name:'流畅',px:.8,sh:1024,msaa:0,terr:2,grassN:0,cropN:150,treeR:80,smokeN:2200,lod:[7,30,130],sh0:42,sh1:230,corp:260},
 mid:{name:'均衡',px:1.25,sh:2048,msaa:4,terr:1,grassN:300,tuftN:200,cropN:260,treeR:200,smokeN:4000,lod:[18,85,300],sh0:55,sh1:330,corp:600},
 high:{name:'精细',px:1.75,sh:3072,msaa:4,terr:1,grassN:380,tuftN:280,cropN:380,treeR:300,smokeN:6500,lod:[34,150,520],sh0:65,sh1:400,corp:1e9},
 ultra:{name:'极致',px:2,sh:4096,msaa:4,terr:1,grassN:460,tuftN:360,cropN:480,treeR:420,smokeN:9000,lod:[60,260,900],sh0:80,sh1:460,corp:1e9}};
const TYPES={fr_line:'inf',br_line:'inf',br_rifle:'inf',fr_art:'inf',br_art:'inf',fr_cuir:'cav',br_grey:'cav',br_roy:'cav',fr_gen:'cav',br_gen:'cav',fr_gun:'gun',br_gun:'gun'};
const GUN=Object.fromEntries([...GUNS].map(k=>[k,1])),SETS=['pik','swd','bow','lan','spr','axe','hbw','rif','jav','leg','hjv','slg','hgn','elt','elj','chs','chq','chc','che','chm','chh','cht','chn'],BG={elt:2.2,elj:2.1,chs:1.75,chq:1.75,chc:1.7,che:1.7,chm:1.7,chh:1.72,cht:1.72,chn:1.8}/* 战象战车：细节按个头留得更远 */;
const CV=s=>s==='cav'||s==='lan'||s==='hbw'||s==='hjv'||s==='hgn',setOf=k=>TYPES[k]||(GUN[k]?'gun':0)||KIND[k].set||(KIND[k].cls==='cav'||KIND[k].cls==='gen'?'cav':'inf'),modelOf=k=>KIND[k]?.model||k;
// c 草色 w 强度 nc 不种庄稼 rd 道路留几成 g 草高 t 树留几成 l 晴天的日光、天顶、天边、雾色
export const BIO={mx:{c:[0,0,0],w:0,nc:0,rd:1,t:1,l:[[3.45,3.02,2.36],[.25,.40,.72],[.56,.56,.56],[.60,.62,.66]]},
 dry:{c:[.215,.160,.088],w:.93,nc:1,rd:.12,g:.05,d:.22,t:.05,l:[[3.55,3.02,2.28],[.30,.44,.70],[.66,.60,.50],[.68,.62,.53]]},
 steppe:{c:[.142,.128,.052],w:.90,nc:1,rd:.12,g:.13,d:.72,t:.02,l:[[3.25,2.92,2.40],[.22,.38,.74],[.52,.57,.64],[.55,.60,.67]]},
 veld:{c:[.170,.128,.046],w:.90,nc:1,rd:.15,g:.18,d:.8,t:.07,l:[[3.50,2.98,2.20],[.24,.40,.74],[.58,.58,.56],[.62,.61,.60]]},
 ea:{c:[.072,.090,.028],w:.62,nc:1,rd:.35,g:.14,d:.95,t:.8,l:[[3.0,2.75,2.30],[.33,.45,.66],[.56,.60,.62],[.58,.63,.66]]}};
export class View{
 BIO=BIO;
 constructor(cv,q){this.cv=cv;this.qn=q;this.q=Q[q];const R=this.R=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false});R.autoClear=true;R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;R.info.autoReset=false;this.cam=new T.PerspectiveCamera(40,1,.3,14000);this.sc=new T.Scene;this.sc.matrixWorldAutoUpdate=true;
  this.c={x:20,z:120,d:240,yaw:PI,pitch:.42,tx:20,tz:120,td:240,tyaw:PI,tp:.42,sh:0};this.fr=new T.Frustum;this.scale=1;this.far=1;this.ft=16;this.now=0}
 async load(cb){const L=new Loader(cb),q=this.q,S=s=>({srgb:true,...s}),rep={rep:true,an:q.msaa?8:2};
  const p={meta:L.json('world.json'),h:L.bin('height.bin'),crop:L.bin('crop.bin'),anim:L.json('anim.json'),animB:L.bin('anim.bin'),tb:L.bin('trees.bin'),tm:L.json('trees.json'),props:L.bin('props.bin'),bb:L.bin('build.bin'),bm:L.json('build.json'),
   gC:L.tex('ground_c.webp',S()),gM:L.tex('ground_m.webp'),gN:L.tex('ground_n.webp'),fC:L.tex('far_c.webp',S()),grC:L.tex('grass_c.webp',S(rep)),grN:L.tex('grass_n.webp',rep),diC:L.tex('dirt_c.webp',S(rep)),diN:L.tex('dirt_n.webp',rep),coC:L.tex('cobble_c.webp',S(rep)),coN:L.tex('cobble_n.webp',rep),noise:L.tex('noise.webp',{rep:true}),sky:L.tex('sky.webp',{wx:true}),
   crop_:L.tex('crops.webp',S()),leaf:L.tex('leaves.webp',S()),bark:L.tex('bark.webp',S(rep)),iC:L.tex('imp_c.webp',S()),iN:L.tex('imp_n.webp'),wallC:L.tex('wall_c.webp',S(rep)),wallN:L.tex('wall_n.webp',rep),roofC:L.tex('roof_c.webp',S(rep)),roofN:L.tex('roof_n.webp',rep),woodC:L.tex('wood_c.webp',S(rep)),woodN:L.tex('wood_n.webp',rep),sA:L.tex('smoke_a.webp'),sB:L.tex('smoke_b.webp'),sD:L.tex('smoke_d.webp')};
  this.has=new Set(Object.keys(TYPES));for(const k of this.has)this.model(L,p,k);
  const ks=Object.keys(p),vs=await Promise.all(ks.map(k=>p[k])),a=this.a=Object.fromEntries(ks.map((k,i)=>[k,vs[i]]));
  this.W=World.from(a.meta,a.h,new Uint8Array(a.crop));U.uNoise.value=a.noise;U.uSky.value=a.sky;this.build();return this.W}
 model(L,p,k){const u=L.unit(k);p['m_'+k]=u.then(u=>u.m);p['b_'+k]=u.then(u=>u.b);if(setOf(k)!=='gun'){p['c_'+k]=u.then(u=>u.c);p['n_'+k]=u.then(u=>u.n)}}
 // 遭遇战的新兵种用到才下载
 async need(kinds,cb){const L=[...new Set(kinds.flatMap(k=>KIND[k].gun?[modelOf(k),KIND[k].gun]:[modelOf(k)]))].filter(k=>!this.has.has(k));if(!L.length)return false;const Lo=new Loader(cb),p={};for(const k of L){this.model(Lo,p,k);const s=setOf(k);if(s!=='inf'&&s!=='cav'&&s!=='gun'&&!this.a['as_'+s]&&!p['as_'+s]){p['as_'+s]=Lo.json(`anim-${s}.json`);p['ab_'+s]=Lo.bin(`anim-${s}.bin`)}}const ks=Object.keys(p),vs=await Promise.all(ks.map(k=>p[k]));ks.forEach((k,i)=>this.a[k]=vs[i]);for(const k of L)this.has.add(k);this.muster();return true}
 // 按编成备足实例；不够才重建
 muster(sim){const C=this.caps??={fr_line:1300,br_line:930,br_rifle:200,fr_art:80,br_art:60,fr_cuir:200,br_grey:92,br_roy:144,fr_gen:10,br_gen:10,fr_gun:14,br_gun:10};let up=!this.tp;if(sim){const q={},add=(k,n)=>q[k]=(q[k]||0)+n;for(const u of sim.units){add(modelOf(u.kind),u.n0);if(u.guns)add(u.k.gun,u.guns.length)}for(const k in q){const n=q[k]+(CV(setOf(k))?40:4);if(!(C[k]>=n)){C[k]=n;up=true}}}for(const k of this.has){C[k]??=BG[setOf(k)]?24:CV(setOf(k))?100:setOf(k)==='gun'?10:260;if(this.tp&&!this.tp.types[k])up=true}if(!up)return;const a=this.a,as={};for(const k of this.has)as[k]={meta:a['m_'+k],buf:a['b_'+k],c:a['c_'+k],n:a['n_'+k],set:setOf(k),cav:CV(setOf(k)),big:!!BG[setOf(k)],gun:setOf(k)==='gun'};const old=this.tp;this.tp=new Troops(as,[[a.anim,a.animB],...SETS.filter(s=>a['as_'+s]).map(s=>[a['as_'+s],a['ab_'+s]])],this.S,C,old);this.sc.add(this.tp.group);this.tp.group.traverse(o=>o.renderOrder=3);old?.free(this.S)}
 build(){const a=this.a,q=this.q,R=this.R,W=this.W;this.S=new Shadows(R,q.sh);const u=v=>({value:v});
  U.uGC.value=a.gC;U.uGM.value=a.gM;U.uHT.value=heightTex(W);
  // 踩踏图
  const tr=this.trC=document.createElement('canvas');tr.width=tr.height=1024;this.trX=tr.getContext('2d');this.trX.fillStyle='#000';this.trX.fillRect(0,0,1024,1024);this.trT=new T.CanvasTexture(tr);this.trT.flipY=false;this.trT.generateMipmaps=false;this.trT.minFilter=T.LinearFilter;U.uTr.value=this.trT;
  const tu={uGN:u(a.gN),uFC:u(a.fC),uGrC:u(a.grC),uGrN:u(a.grN),uDiC:u(a.diC),uDiN:u(a.diN),uCoC:u(a.coC),uCoN:u(a.coN),uCrop:u(a.crop_),uLeaf:u(a.leaf),uBark:u(a.bark),uImpC:u(a.iC),uImpN:u(a.iN)};
  this.ter=terrain(W,tu,q);this.sc.add(this.ter);this.crop=crops(tu,q);this.sc.add(this.crop);this.tree=trees(a.tb,a.tm,a.props,tu,this.S,q);this.sc.add(this.tree);this.bld=buildings(a.bb,a.bm,a,this.S);this.sc.add(this.bld);this.sky=sky();this.sc.add(this.sky);
  this.tp=null;this.muster();
  this.fx=new FX(a,W,q);this.sc.add(this.fx.g);this.fl=new Flags(this.S);this.sc.add(this.fl.g);this.sk=new Stakes(this.S,W);this.sc.add(this.sk.m);this.decals();this.post=new Post(R,q);this.w=0}
 decals(){const pl=new T.PlaneGeometry(1,1),g=new T.InstancedBufferGeometry;g.index=pl.index;g.setAttribute('position',pl.attributes.position);const N=1600;this.dA=new Float32Array(N*4);this.dB=new Float32Array(N*4);this.dC=new Float32Array(N*4);for(const[k,a]of[['dA',this.dA],['dB',this.dB],['dC',this.dC]])g.setAttribute(k,new T.InstancedBufferAttribute(a,4).setUsage(T.DynamicDrawUsage));g.instanceCount=0;g.boundingSphere=new T.Sphere(new V3,1e9);this.dg=g;this.dn=0;this.dN=N;
  const m=new T.Mesh(g,mat({d:HGT,dw:false,dt:false,blend:'pre',side:T.DoubleSide,v:`in vec4 dA;in vec4 dB;in vec4 dC;out vec2 vU;out vec4 vC;flat out float vK;void main(){float c=cos(dA.w),s=sin(dA.w);vec2 q=position.xy*dB.xy;vec2 p=dA.xz+vec2(c*q.x+s*q.y,-s*q.x+c*q.y);vec3 w=vec3(p.x,hgt(p)+.12+dA.y,p.y);vU=position.xy*2.;vC=dC;vK=dB.z;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,f:`in vec2 vU;in vec4 vC;flat in float vK;void main(){float a=1.;if(vK>1.5){float x=abs(vU.x),y=vU.y;a=smoothstep(.06,.0,abs(y+x*.9-.45)-.30);a*=step(x,1.);}else if(vK>.5){float r=length(vU);a=smoothstep(1.,.85,r)*(.35+.65*smoothstep(.55,.75,r));}a*=vC.a;oC=vec4(vC.rgb*a,a);}`}));m.frustumCulled=false;m.renderOrder=2;this.sc.add(m)}
 dec(x,z,d,w,l,k,c,a,h=0){if(this.dn>=this.dN)return;const o=this.dn++*4;const{dA,dB,dC}=this;dA[o]=x;dA[o+1]=h;dA[o+2]=z;dA[o+3]=d;dB[o]=w;dB[o+1]=l;dB[o+2]=k;dC[o]=c[0];dC[o+1]=c[1];dC[o+2]=c[2];dC[o+3]=a}
 box(x,z,d,hw,hd,c,a,t){const cs=cos(d),s=sin(d),P=(px,pz)=>[x+cs*px+s*pz,z-s*px+cs*pz],n=max(1,Math.round(hw*2/4)),m=max(1,Math.round(hd*2/4));for(let i=0;i<n;i++){const u=-hw+(i+.5)*2*hw/n;for(const q of[hd,-hd]){const p=P(u,q);this.dec(p[0],p[1],d,2*hw/n*(q>0?1.02:.55),t*(q>0?1.5:1),0,c,a*(q>0?1:.6))}}for(let i=0;i<m;i++){const v=-hd+(i+.5)*2*hd/m;for(const q of[hw,-hw]){const p=P(q,v);this.dec(p[0],p[1],d,t,2*hd/m*.6,0,c,a*.6)}}}
 dispose(){this.R.dispose()}
 // ---------- 对局 ----------
 attach(sim,side){this.muster(sim);this.sim=sim;this.side=side;const N=sim.N;this.rouse();this.bear=sim.units.map(u=>-1);for(const u of sim.units)this.fl.need(this.flag(u));this.place(sim.sc.bio,sim.sc.open);this.trX.fillStyle='#000';this.trX.fillRect(0,0,1024,1024);this.fx.n=0;this.fx.head=0;this.sk.clear()}
 // 开战时重新计时：动作状态从头来，别带着部署时的时间戳
 rouse(){this.act=new Act(this.tp.clips,this.sim,this.W);this.act.free={low:12,mid:22,high:36,ultra:36}[this.qn]}
 flag(u){return u.kind==='nl_line'?'nl':this.sim?.sc.sides[u.side].flag||u.k.nat}
 // 地貌：换草色、收庄稼、疏树、加远山；bio 见 skirm.js 的 region()
 place(k,open){const B=BIO[k],h=!!(open||B);this.bld.visible=!h;for(const m of this.bld.userData.sh)m.visible=!h;U.uBio.value.set(...(B?.c||[0,0,0]),B?.w||0);U.uBi2.value.set(B?.nc?1:0,B?B.rd:1,B?.g||0,B?.d??1);this.tree.userData.thin(B?B.t:1);for(const m of Object.values(this.mt||{}))m.visible=false;if(B){const m=(this.mt??={})[k]??=k==='mx'?volcano():hills(k);if(!m.parent)this.sc.add(m);m.visible=true}if(k!==this.bio){this.bio=k;this.weather(this.wx||'clear')}}
 ground(x,z){return this.W.y(x,z)}
 weather(w){U.uClr.value=w==='sun'?1:0;const q={sun:[.45,.30,0,1,[3.75,3.36,2.76],[.25,.42,.80],[.50,.60,.74],[.52,.67,.86]],clear:[1,1,0,1,[3.05,2.78,2.35],[.34,.45,.68],[.52,.56,.62],[.545,.61,.69]],dull:[2.2,1.4,.82,.0,[1.02,1.02,1.0],[.56,.60,.66],[.56,.58,.60],[.54,.57,.60]],mist:[17,26,.93,.0,[1.10,1.04,.94],[.62,.65,.69],[.62,.635,.64],[.66,.675,.68]]}[w]||[];if(!q.length)return this.weather('clear');U.uFg.value.set(q[0],q[1],q[2],q[3]);U.uSunC.value.setRGB(...q[4],T.LinearSRGBColorSpace);U.uZen.value.setRGB(...q[5],T.LinearSRGBColorSpace);U.uHor.value.setRGB(...q[6],T.LinearSRGBColorSpace);U.uFgC.value.setRGB(...q[7],T.LinearSRGBColorSpace);const L=(w==='clear'||w==='sun')&&BIO[this.bio]?.l;if(L){U.uSunC.value.setRGB(...L[0],T.LinearSRGBColorSpace);U.uZen.value.setRGB(...L[1],T.LinearSRGBColorSpace);U.uHor.value.setRGB(...L[2],T.LinearSRGBColorSpace);U.uFgC.value.setRGB(...L[3],T.LinearSRGBColorSpace)}this.wx=w}
 ray(mx,my){const v=new V3(mx/this.cw*2-1,1-my/this.ch*2,.5).unproject(this.cam).sub(this.cam.position).normalize();return[this.cam.position,v]}
 pick(mx,my){const[o,d]=this.ray(mx,my);let t=1,p=0;for(let i=0;i<600&&t<3000;i++){const x=o.x+d.x*t,z=o.z+d.z*t,h=o.y+d.y*t-this.W.y(x,z);if(h<0){let a=p,b=t;for(let k=0;k<14;k++){const m=(a+b)/2;o.y+d.y*m-this.W.y(o.x+d.x*m,o.z+d.z*m)<0?b=m:a=m}return{x:o.x+d.x*b,z:o.z+d.z*b,t:b}}p=t;t+=max(.6,h*.45)}return null}
 proj(x,y,z){const v=this._v??=new V3;v.set(x,y,z).project(this.cam);return[(v.x*.5+.5)*this.cw,(.5-v.y*.5)*this.ch,v.z]}
 size(){const w=this.cv.clientWidth|0,h=this.cv.clientHeight|0,dpr=min(devicePixelRatio||1,this.q.px)*this.scale;const pw=max(2,w*dpr|0),ph=max(2,h*dpr|0);this.cw=w;this.ch=h;if(this.w!==pw||this.h!==ph){this.w=pw;this.h=ph;this.R.setPixelRatio(1);this.R.setSize(pw,ph,false);this.post.size(pw,ph);this.cam.aspect=w/max(1,h)}}
 camera(dt){const c=this.c,k=1-exp(-dt*9);c.tx=clamp(c.tx,-560,560);c.tz=clamp(c.tz,-560,600);c.td=clamp(c.td,5,620);c.tp=clamp(c.tp,.03,1.35);c.x+=(c.tx-c.x)*k;c.z+=(c.tz-c.z)*k;c.d+=(c.td-c.d)*k;c.yaw+=wrap(c.tyaw-c.yaw)*k;c.pitch+=(c.tp-c.pitch)*k;const y=this.W.y(c.x,c.z)+1.3+min(1.2,c.d*.02);const cp=cos(c.pitch),sp=sin(c.pitch);let X=c.x-sin(c.yaw)*cp*c.d,Z=c.z-cos(c.yaw)*cp*c.d,Y=y+sp*c.d;const g=this.W.y(X,Z)+1.25+(this.W.cropAt(X,Z)||0)*.6;if(Y<g)Y=g;c.sh*=exp(-dt*5);if(c.sh>.002){Y+=(Math.random()-.5)*c.sh;X+=(Math.random()-.5)*c.sh}this.cam.position.set(X,Y,Z);this.cam.lookAt(c.x,y+sp*0,c.z);this.cam.near=clamp(c.d*.02,.25,3);this.cam.fov=this.cw<this.ch?52:40;this.cam.updateProjectionMatrix();this.cam.updateMatrixWorld();U.uCam.value.copy(this.cam.position)}
 // 每帧: al 为两次模拟之间的插值
 draw(dt,al,gdt){this.size();this.camera(dt);const s=this.sim;this.now+=dt;U.uTime.value+=gdt>0?gdt:0;const cp=this.cam.position;this.sky.material.uniforms.uInv.value.multiplyMatrices(this.cam.matrixWorld,this.cam.projectionMatrixInverse);
  this.crop.userData.cen(...this.cen());this.tree.userData.update(cp.x,cp.y,cp.z);this.fr.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(this.cam.projectionMatrix,this.cam.matrixWorldInverse));
  if(s)this.troops(al,gdt);this.fx.update(gdt,cp,s?s.balls:[],al);
  this.dg.instanceCount=this.dn;for(const k of['dA','dB','dC']){const a=this.dg.attributes[k];a.clearUpdateRanges();a.addUpdateRange(0,this.dn*4);a.needsUpdate=true}this.dn=0;
  const c=this.c,far=min(c.d,220),fx=cp.x+(c.x-cp.x)*.75,fz=cp.z+(c.z-cp.z)*.75;const r0=clamp(c.d*.55,18,this.q.sh0*2.4),r1=max(this.q.sh1*(c.d>250?1.5:1),r0*2.2);this.R.info.reset();this.S.render(fx,this.W.y(fx,fz),fz,r0,r1);
  this.R.setRenderTarget(this.post.rt);this.R.clear();this.R.render(this.sc,this.cam);this.post.run(this.now)}
 cen(){const c=this.c,p=this.cam.position,h=max(2,p.y-this.W.y(p.x,p.z));const R=(this.q.cropN||150)*.5,dx=c.x-p.x,dz=c.z-p.z,l=hypot(dx,dz)||1;const k=clamp(R*.72,0,max(l,20))+min(h*.2,20);return[p.x+dx/l*k,p.z+dz/l*k]}
 frustS(x,y,z,r){const P=this.fr.planes;for(let i=0;i<5;i++){const n=P[i].normal;if(n.x*x+n.y*y+n.z*z+P[i].constant<-r)return false}return true}
 troops(al,gdt){const s=this.sim,tp=this.tp,W=this.W,q=this.q,ac=this.act,cp=this.cam.position,now=s.t-DT+al*DT,{x,z,px,pz,dir,pdir,v,alive,rnd}=s,G=gdt>0?gdt:0;tp.begin();this.fl.begin();const zoom=40/this.cam.fov*(this.ch*0+1),L=q.lod.map(a=>a*zoom*this.far*clamp(this.h/1000,.75,1.7))/* 屏幕越清晰、越有余力，细节留得越远 */,c=this.c,fx=cp.x+(c.x-cp.x)*.75,fz=cp.z+(c.z-cp.z)*.75,r0=clamp(c.d*.55,18,q.sh0*2.4)*1.35,r1=max(q.sh1*(c.d>250?1.5:1),r0)*1.25;let corp=0;const C=tp.clips;ac.cx=cp.x;ac.cz=cp.z;ac.cr=max(0,70-max(0,cp.y-W.y(cp.x,cp.z)-8)*1.6);if(ac.snd.length>40)ac.snd.length=0;
  // 选定细节档与两级阴影档，写入实例
  const emit=(k,X,Y,Z,dd,bl,ts,sc,cav,slope,big)=>{const dx=X-cp.x,dz=Z-cp.z,dy=Y+1-cp.y,dist=sqrt(dx*dx+dz*dz+dy*dy);let l=-1;if(this.frustS(X,Y+1,Z,big)){const e=dist/bl;l=e<L[0]?0:e<L[1]?1:e<L[2]?2:3}const fd=hypot(X-fx,Z-fz);let s0=-1,s1=-1;if(fd<r0)s0=dist<26*bl?1:2;if(fd<r1)s1=dist<75*bl?2:3;if(l<0&&s0<0&&s1<0)return-1;
   let sl=0;if(slope&&dist<Math.min(L[1],90)*bl*1.6){const h=cav===2?2:cav?1:.45,a=sin(dd)*h,b=cos(dd)*h,y0=W.y(X-a,Z-b),y1=W.y(X+a,Z+b);sl=(y1-y0)/(2*h);if(cav)Y=(y0+y1)*.5}tp.put(k,l,X,Y,Z,dd,ac.f0,ac.f1,ac.mx,ts,ac.pr,ac.pw,sc,s0,s1,sl);return l>=0?l:s0>=0?9:-1};
  for(const u of s.units){if(u.k.stake&&!this.hide(u)&&s.staked(u))this.sk.plant(u);const k=u.k.model||u.kind,big=u.big,isCav=u.hs&&!big,set=ac.sets[u.id],look=u.k.look||0,hid=this.hide(u),bl=big?BG[set]:isCav?1.55:1,jt=big?0:u.form==='garrison'||u.cls==='gen'?0:isCav?.42:u.form==='skirm'?0:.21;ac.unit(u,G);const crew=u.guns&&u.state==='ok'&&u.speed<.15&&!(u.engaged>0);
   // 旗手
   if(u.cls==='inf'&&!u.k.noflag&&u.n>0&&(this.bear[u.id]<0||!alive[this.bear[u.id]])){let b=-1,bd=1e9;for(let i=u.o;i<u.o+u.n0;i++)if(alive[i]){const p=u.slots[s.slot[i]];const d=p?abs(p[0])+abs(p[1]):99;if(d<bd){bd=d;b=i}}this.bear[u.id]=b}
   const be=this.bear[u.id];
   for(let i=u.o,e=u.o+u.n0;i<e;i++){if(s.st[i]===99)continue;const dead=!alive[i];if(hid&&!dead)continue;const j1=(rnd[i]*91.7)%1-.5,j2=(rnd[i]*53.1)%1-.5;let X=px[i]+(x[i]-px[i])*al,Z=pz[i]+(z[i]-pz[i])*al,dd=pdir[i]+wrap(dir[i]-pdir[i])*al;
    if(dead&&++corp>q.corp&&hypot(X-cp.x,Z-cp.z)>60)continue;
    let n,wx=0,wz=0,own=0;ac.lag=0;const ox=ac.ox[i],oz=ac.oz[i];
    if(crew&&!dead){n=ac.gunner(i,u,now,al);wx=ac.gx-X;wz=ac.gz-Z;own=1}
    else if(isCav&&!dead&&ac.ov[i]===3&&now-ac.oT[i]<2&&now>=ac.oT[i]){wx=ac.hx[i]-X;wz=ac.hz[i]-Z;own=2}
    // 画面位置相对模拟位置的偏移：炮手走位、惊马停步，都平滑追上
    if(own===2){ac.ox[i]=wx;ac.oz[i]=wz}
    else if(own||ox||oz){const ex=wx-ox,ez=wz-oz,d=hypot(ex,ez);if(d>.004){const st=min(d,G*(isCav?min(5,1+d*1.6):own?min(1.5,.35+d*2.2):2.4));ac.ox[i]=ox+ex/d*st;ac.oz[i]=oz+ez/d*st;if(isCav)ac.lag=G>0?st/G*.8:0;if(own===1&&d>.28){n=(i-u.o)%6===0&&!u.k.bl?'step':'gwalk';ac.f=-1;const K=C[set][n];ac.ph[i]+=st/max(.1,K.v*K.T);ac.f=ac.ph[i]%1;ac.gd=Math.atan2(ex,ez)}}else if(!own){ac.ox[i]=ac.oz[i]=0}}
    if(own===1){const q_=wrap(ac.gd-dd);ac.od[i]+=clamp(wrap(q_-ac.od[i]),-G*5,G*5)}else if(own===2)dd=ac.od[i];else if(!isCav&&ac.od[i]){ac.od[i]*=exp(-G*5);if(abs(ac.od[i])<.01)ac.od[i]=0}
    if(!isCav&&!dead)dd+=ac.od[i];if(!dead){X+=ac.ox[i];Z+=ac.oz[i]}
    if(!n)n=ac.man(i,u,now,G,al,i===be);
    if(u.spent&&set==='leg'&&C.leg[n+'S'])n+='S';
    if(own!==1){X+=j1*jt;Z+=j2*jt}
    const age=dead?max(0,now-s.t0[i]):0;if(dead){const v0=ac.dv[i];if(v0>.6){const m=v0*(big?.24:isCav?.42:.30)*(1-exp(-age*3.4));X+=sin(dir[i])*m;Z+=cos(dir[i])*m}dd+=j2*(big?.2:isCav?.5:1.5)*min(1,age*1.1)}else if(!big)dd+=j1*(own===1?0:isCav?.12:.17);
    ac.play(i,set,n,now,rnd[i]);const sc=big?.955+.09*rnd[i]:isCav?.97+.06*rnd[i]:.955+.085*rnd[i],l=emit(k,X,W.y(X,Z),Z,dd,bl,look+rnd[i]*.98,sc,big?2:isCav,u.form!=='garrison',big?5.2:1.6*bl+(dead?1:0));
    if(i===be&&!dead&&l>=0)this.fl.put(this.flag(u),X+sin(dd)*.21*sc,W.y(X,Z)+1.02*sc,Z+cos(dd)*.21*sc,dd,.1,rnd[i]);
    if(big&&!dead&&v[i]>2.4&&G>0&&Math.random()<G*v[i]*.55&&hypot(X-cp.x,Z-cp.z)<340)this.fx.dust(X-sin(dd)*1.6,Z-cos(dd)*1.6,U.uTime.value,big==='ele'?2.3:2);
    if(isCav&&!dead&&v[i]>5&&G>0&&Math.random()<G*1.1&&hypot(X-cp.x,Z-cp.z)<300)this.fx.dust(X,Z,U.uTime.value,1.4)}
   if(u.guns&&!hid)for(const g of u.guns){const X=g.px+(g.x-g.px)*al,Z=g.pz+(g.z-g.pz)*al,Y=W.y(X,Z),dist=hypot(X-cp.x,Y-cp.y,Z-cp.z);const K=C.gun,ag=u.k.mg?-1:now-g.t0;let r,r1_,m=0;if(ag>=0&&ag<K.fire.T){const f=ag/K.fire.T*(K.fire.n-1);r=K.fire.s+(f|0);r1_=min(r+1,K.fire.s+K.fire.n-1);m=f-(f|0)}else if(g.roll){g.ph=(g.ph||0)+gdt*1.2/K.roll.T;const f=(g.ph%1)*K.roll.n;r=K.roll.s+(f|0);r1_=K.roll.s+((f|0)+1)%K.roll.n;m=f-(f|0)}else r=r1_=K.idle.s;if(u.k.rc&&ag>=0&&ag<K.fire.T){r1_=K.idle.s;m=1-u.k.rc}const vis=this.frustS(X,Y+1,Z,3);const l=vis?(dist<L[0]*2.2?0:dist<L[1]*2?1:dist<L[2]*2?2:3):-1;const fd=hypot(X-fx,Z-fz);tp.put(u.k.gun,l,X,Y,Z,g.pdir+wrap(g.dir-g.pdir)*al,r,r1_,m,.5,r,0,1,fd<r0*1.1?1:-1,fd<r1?2:-1)}}
  ac.horses(G);for(const h of ac.loose){ac.f0=h.r;ac.f1=h.r1;ac.mx=h.m;ac.pr=h.p??h.r;ac.pw=h.p===undefined?0:1-h.b;emit(h.k,h.x,W.y(h.x,h.z),h.z,h.d,1.55,h.lk,h.sc,true,true,2.5)}
  tp.end();this.fl.end()}
 hide(u){return this.fog!==false&&this.sim.hidden(u,this.side)}
 // 战场事件 -> 特效
 event(e){this.act?.event(e);const s=this.sim,t=U.uTime.value,W=this.W;if(e.k==='shot'){const i=e.i;let X=s.x[i],Z=s.z[i];if(s.units[e.u].form==='garrison'){if(X>-39&&X<-5&&Z>17.5)Z=27.9;else if(X<-43&&Z>-24&&Z<12)X=-50.6;else if(X>-39&&X<-9&&Z<-30)Z=-39.2;else if(X>1&&(Z>-1&&Z<15||Z<-7.3&&Z>-12.7))X=Z>0?5.6:6.8}const gy=W.y(X,Z);if(e.p){const j=e.p==='jav'||e.p==='pil'||e.p==='stone'||e.p==='bola';this.fx.arrow(X+sin(e.d)*(j?.6:.3),gy+(s.units[e.u].big==='ele'?s.units[e.u].k.nsh?4.1:2.9:s.units[e.u].hs?2.3:j?1.75:1.5),Z+cos(e.d)*(j?.6:.3),e.d,e.r,e.p,s.t);return}this.fx.musket(X+sin(e.d)*.25,W.y(X,Z)+(s.units[e.u].form==='garrison'?1.75:1.42),Z+cos(e.d)*.25,e.d,t,hypot(X-this.cam.position.x,Z-this.cam.position.z)>220,s.units[e.u].k.ns)}
  else if(e.k==='cannon'){{const k=s.units[e.u].k;k.sm?this.fx.jing(e.x,e.y+.05,e.z,e.d,t):this.fx.cannon(e.x,e.y,e.z,e.d,t,e.can,k.ns,k.lob)}const d=hypot(e.x-this.cam.position.x,e.z-this.cam.position.z);this.c.sh=max(this.c.sh,.14*(s.units[e.u].k.sm?.3:1)*exp(-d/60))}
  else if(e.k==='mg')this.fx.mg(e.x,e.y,e.z,e.d,t,s.units[e.u].k.ns);
  else if(e.k==='burst'){const he=e.t==='he',d=hypot(e.x-this.cam.position.x,e.z-this.cam.position.z);if(he){this.fx.he(e.x,e.y,e.z,t);this.scar(e.x,e.z,7)}else if(e.t==='shr')this.fx.shrap(e.x,e.y,e.z,e.d,e.L,e.sl,e.n,t);else{this.fx.shell(e.x,e.y,e.z,t,e.s);this.scar(e.x,e.z,2.6*e.s)}this.c.sh=max(this.c.sh,he?.34*exp(-d/80):.10*exp(-d/40))}
  else if(e.k==='dirt')this.fx.dirt(e.x,e.z,e.s,t);
  else if(e.k==='die'){/* 倒地压出一片倒伏 */const x=this.trX,k=1024/1400,c=s.units[s.un[e.i]].cls,B=s.units[s.un[e.i]].big,f=s.fall[e.i],o=c==='cav'?0:f===0?.7:f===1?-.7:0,a=(s.x[e.i]+sin(s.dir[e.i])*o+700)*k,b=(s.z[e.i]+cos(s.dir[e.i])*o+700)*k,r=B?4.6:c==='cav'?2.6:1.9;x.globalCompositeOperation='lighten';x.fillStyle='rgba(235,50,0,.95)';x.beginPath();x.arc(a,b,r*.62,0,7);x.fill();x.globalCompositeOperation='source-over';this.trT.needsUpdate=true}}
 // 踩踏: 把庄稼踩倒
 // 弹坑：把庄稼压倒一圈
 scar(x,z,r){const c=this.trX,k=1024/1400,a=(x+700)*k,b=(z+700)*k;if(!c)return;c.globalCompositeOperation='lighten';const g=c.createRadialGradient(a,b,0,a,b,r*k);g.addColorStop(0,'rgba(255,255,0,1)');g.addColorStop(.55,'rgba(230,150,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(a-r*k,b-r*k,2*r*k,2*r*k);c.globalCompositeOperation='source-over';this.trT.needsUpdate=true}
 trample(){const s=this.sim,x=this.trX;if(!s)return;x.globalCompositeOperation='lighten';const k=1024/1400;let n=0;for(const u of s.units){if(u.n<1||u.form==='garrison')continue;const mv=u.speed>.2;if(!mv&&(s.tick>>3)%4)continue;const r=u.cls==='inf'?1.35:u.big?3.2:2.3;for(let i=u.o;i<u.o+u.n0;i++){if(!s.alive[i])continue;x.fillStyle=u.cls==='inf'?'rgba(190,60,0,.55)':'rgba(215,80,0,.6)';const a=(s.x[i]+700)*k,b=(s.z[i]+700)*k;x.fillRect(a-r/2,b-r/2,r,r);n++}}x.globalCompositeOperation='source-over';if(n)this.trT.needsUpdate=true}
}
