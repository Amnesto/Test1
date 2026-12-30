// 草和庄稼。草是一根一根的叶片，按远近铺三圈：越往外叶片越少、越宽、段数越少；麦子也是一根根带穗的。
// 只有一人多高的玉米、高粱用贴图
import * as T from 'three';
import {mat,HGT,U} from './gfx.js';import {World} from './sim.js';
const V3=T.Vector3,{sin,cos,min,max,abs,hypot,floor}=Math;
// 每圈切成 16×16 格一块，每帧只把镜头里看得见的块送进显卡，由近到远排好
const TL=16,QV=new Float64Array(4096),WY=World.prototype.y;
// 几圈共用的开头：这一格在哪、地面长什么、多高
const HEAD=`uniform vec2 uCen,uCo;uniform float uIR;uniform sampler2D uGC,uGM,uTr;
 vec3 tint(vec2 p,vec2 gu){vec3 mc=bio(textureLod(uGC,gu,3.).rgb,p);if(uBio.z>.5){/* 白垩土边上的草别跟着泛白 */float lu=dot(mc,vec3(.3,.6,.1));mc=mix(mc,lu*vec3(.84,1.06,.44),.62)*mix(1.,.72,smoothstep(.10,.30,lu));}return mc;}
 #define KILL {gl_Position=vec4(2.,2.,2.,0.);return;}
`;
// 哪里长着玉米、高粱、芦苇这些一人多高的东西：地面贴图铺好以后读一遍，整张地图分成 88×88 块，每块记下最高的有多高。每张地图只读一次
const HN=88,HI=new WeakMap;let HP=null;
function high(R,gm){let H=HI.get(gm);if(H)return H;H=new Uint8Array(HN*HN*4);
 if(!HP){const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;uniform sampler2D a;out vec4 oC;void main(){ivec2 s=textureSize(a,0),c=ivec2(gl_FragCoord.xy),l=max(c*s/${HN}-1,ivec2(0)),h=min((c+1)*s/${HN}+1,s-1);float m=0.;for(int y=l.y;y<=h.y;y++)for(int x=l.x;x<=h.x;x++)m=max(m,texelFetch(a,ivec2(x,y),0).r);oC=vec4(m,0.,0.,1.);}`,uniforms:{a:{value:null}},depthTest:false,depthWrite:false}),e=new T.Mesh(g,m),sc=new T.Scene;e.frustumCulled=false;sc.add(e);HP={sc,m,cam:new T.Camera}}
 const rt=new T.WebGLRenderTarget(HN,HN,{depthBuffer:false,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),was=R.getRenderTarget();HP.m.uniforms.a.value=gm;R.setRenderTarget(rt);R.render(HP.sc,HP.cam);R.readRenderTargetPixels(rt,0,0,HN,HN,H);R.setRenderTarget(was);HP.m.uniforms.a.value=null;rt.dispose();HI.set(gm,H);return H}
const tall=(H,x,z,r)=>{const k=HN/1400,i0=max(0,floor((x-r+700)*k)),i1=min(HN-1,floor((x+r+700)*k)),j0=max(0,floor((z-r+700)*k)),j1=min(HN-1,floor((z+r+700)*k));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(H[(j*HN+i)*4]>=204)return true;return false};
// B 根叶片，每根 S 段：x 左右，y 从根到尖，z 第几根
function clump(B,S){const P=[],I=[];for(let b=0;b<B;b++){const o=P.length/3;for(let s=0;s<S;s++)P.push(-1,s/S,b,1,s/S,b);P.push(0,1,b);for(let s=0;s<S-1;s++){const a=o+s*2;I.push(a,a+1,a+3,a,a+3,a+2)}I.push(o+S*2-2,o+S*2-1,o+S*2)}return[P,I]}
const inst=(P,I,n,uv)=>{const g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));if(uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setIndex(I);const m=2*Math.ceil(n/2/TL),a=new T.InstancedBufferAttribute(new Float32Array(m*m*2),2,false,TL*TL);a.setUsage(T.DynamicDrawUsage);g.setAttribute('iT',a);g.instanceCount=0;g.boundingSphere=new T.Sphere(new V3,1e6);return g};
const IJ='in vec2 iT;vec2 gij(){int i=gl_InstanceID&255;return iT+vec2(float(i&15),float(i>>4));}';
const BV=IJ+/* glsl */`out vec3 vP,vN;centroid out vec3 vC;out vec2 vU;flat out float vT;
 void main(){vP=vN=vC=vec3(0.);vU=vec2(0.);vT=1.;vec2 ij=gij(),cell=floor(uCen/CC)+ij,r=h22(cell+31.7),r2=h22(cell*1.7+5.3),p=(cell+.5+(r-.5)*1.1)*CC;
  float R=NN*.5*CC,fo=1.-smoothstep(R*.70,R*.98,length(p-uCen)),fi=uIR>0.?smoothstep(uIR*.70,uIR*.98,length(p-uCo)):1.;if(fo<=0.||fi<=0.||max(abs(p.x),abs(p.y))>598.)KILL
  float gy=hgt(p);{vec4 q=projectionMatrix*viewMatrix*vec4(p.x,gy+.3,p.y,1.);if(q.w<-1.5||abs(q.x)>q.w*1.06+2.5||q.y>q.w*1.06+3.||q.y<-q.w*1.06-3.)KILL}/* 画面外的趁早扔掉 */
  vec2 gu=(p+700.)/1400.;vec4 m=textureLod(uGM,gu,0.);m.x=mix(m.x,uBi2.z*(.35+.9*textureLod(uNoise,p/41.,0.).g),uBi2.x);m.yz*=uBi2.y;vec2 t2=textureLod(uTr,gu,0.).rg;float tr=t2.x,h=m.x*1.8*step(t2.y,.82)/* 弹坑、壕沟里一根不剩 */;
  if(h<.03||m.y>.6||m.z>.3)KILL
  float b=position.z,t=position.y;vec2 hb=h22(cell*3.1+b*17.3),hc=h22(cell*5.7+b*9.1+2.);float ud=fract(hb.x*7.13+hc.y*3.71);if(ud>fo||ud>fi)KILL
  float n1=textureLod(uNoise,p/27.,0.).g,n2=textureLod(uNoise,p/6.7+.3,0.).r,d=length(vec3(p.x,gy,p.y)-uCam),wi=(textureLod(uNoise,p/70.+uTime*vec2(.035,.018),0.).r-.5)*.55+.12*sin(uTime*2.1+p.x*.7+r.y*6.+b);vec2 dr=vec2(cos(hc.y*6.2832),sin(hc.y*6.2832)),sd=vec2(-dr.y,dr.x),rt=p+(hb-.5)*CC*1.7;
  float L,le,w_,lay=smoothstep(.12,.75,tr);bool wh=h>.36;/* 草最高三十来厘米，再高就是庄稼 */float drp=0.;
  if(wh){
   /* 一人多高的留给贴图 */if(uBi2.x>.5||uBio.x>.5&&h>1.45||hc.x*.9<m.y*.8)KILL
   /* 麦子：细秆，顶上一截穗；谷子的穗沉甸甸往下弯 */
  #if RG==0
   t=t<.1?0.:t<.3?.45:t<.5?.80:t<.7?.835:t<.9?.95:1.;w_=(t<.81?.0021:t<.97?.0050+.0016*hb.x:.0007)*(1.+d*.055);
  #elif RG==1
   t=t<.1?0.:t<.6?.82:1.;w_=(t<.1?.0032:t<.9?.0072:.001)*(1.+d*.07)*WD;
  #else
   w_=min(.006*(1.+d*.085)*WD,.10)*(1.-t*t*.85);
  #endif
   L=h*(.76+.40*r2.x)*(.84+.28*hc.x)*mix(.93,1.07,n2);le=.05+.16*hb.x;vT=0.;wi*=.55;if(uBio.x>.5&&h>1.&&h<1.22)drp=.30*smoothstep(.78,1.,t);
  }else{if(r2.y>.82+h*1.2||r.y>mix(1.,uBi2.w*1.6*smoothstep(.30,.62,textureLod(uNoise,p/19.,0.).g)+uBi2.w*uBi2.w,uBi2.x)||hc.x*.9<m.y*.8||uBio.y>.9&&r.x>.10/* 雪地里只零星戳出几丛枯草 */)KILL
   float H=h>.36?h*(.74+.46*r2.x):(.13+h*.75)*(.55+.9*r2.x)*(uBio.x>.5?mix(1.65,1.05,smoothstep(.03,.34,h)):mix(1.75,1.,smoothstep(.05,.30,h)));
   H*=mix(.55,1.45,smoothstep(.2,.8,n2))*mix(.8,1.2,n1);L=H*(.45+.85*hc.x);le=.18+.75*hb.x*hb.x;w_=min((.0032+.0034*hb.y)*(1.+.8*smoothstep(.35,.9,h))*(1.+d*.085)*WD,.10)*(1.-t*t*.92);}
  float fl=1.-.88*lay;vec3 q=vec3(0.);q.xz=dr*L*(le+lay*.8)*mix(t,t*t,1.-lay)+vec2(.8,.45)*wi*t*t*L*.9*fl+sd*position.x*w_;q.y=L*(t*(1.-.38*le*t)-drp)*fl;q.xz+=dr*L*drp*.6;
  #if RG
  vec3 w=vec3(rt.x,gy+(hgt(rt)-gy)-.02,rt.y)+q;
  #else
  vec3 w=vec3(rt.x,hgt(rt)-.012,rt.y)+q;
  #endif
  vP=w;vU=vec2(position.x,t);vN=normalize(cross(vec3(sd.x,0.,sd.y),vec3(dr.x*L*le*2.*t+.001,L*(1.-.76*le*t),dr.y*L*le*2.*t)));
  vec3 mc=tint(p,gu);if(wh)mc*=mix(.86,1.12,n1)*(.66+.56*hb.y)*(t>.81?vec3(1.20,1.09,.90):vec3(.98,.95,.80))*(uBio.x>.5?vec3(1.,.95,.74):vec3(.92,.93,1.05));else{if(uBio.y>.9)mc=mix(mc,vec3(.23,.18,.10),.75);mc=mix(mc,dot(mc,vec3(.3,.6,.1))*vec3(1.55,1.18,.52),step(.86,hc.y)*.75);mc*=mix(.74,1.18,n1)*mix(.84,1.14,n2)*vec3(.95,.98,.88);mc=mix(mc,dot(mc,vec3(.3,.6,.1))*vec3(1.45,1.14,.50),smoothstep(.52,.78,n1)*.26);mc*=.70+.62*hb.y;}
  vC=mc;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const BF=/* glsl */`in vec3 vP,vN;centroid in vec3 vC;in vec2 vU;flat in float vT;void main(){vec3 V=uCam-vP;float d=length(V);V/=d;vec3 F=normalize(vN);if(dot(F,V)<0.)F=-F;float fr=smoothstep(30.,170.,d);vec3 N=normalize(mix(F,vec3(0.,1.,0.),mix(.62,.90,fr))+normalize(cross(F,vec3(0.,1.,.01)))*vU.x*.25);
 float sh=shadow(vP,.7)*cloudSh(vP.xz),rt=smoothstep(0.,vT<.5?.95:.62,vU.y),mid=1.-.22*(1.-smoothstep(0.,.35,abs(vU.x)))*(1.-fr);vec3 al=mix(vec3(dot(vC,vec3(.3,.55,.15))),vC,.86)*mix(mix(.34,1.30,rt),.98,fr*.7)*mid*.92*GAL;
 if(vT<.5&&vU.y>.81)al*=.78+.40*abs(sin(vU.y*150.+vU.x*1.6))*(1.-fr);/* 麦粒一排排 */
 float tl=pow(max(dot(-V,uSun),0.),3.);vec3 c=al*(uSunC*sh*(max(dot(N,uSun),0.)*.62+.22+(.30+.75*tl)*rt*max(0.,.35-dot(F,uSun)*.5))+amb(N)*mix(mix(.45,1.,rt),.95,fr)+lamp(vP,N));c+=uSunC*sh*pow(max(dot(N,normalize(V+uSun)),0.),34.)*.045*rt*(1.-fr);oC=vec4(fog(c,vP),1.);}`;
// 高庄稼：两片贴图交叉
const CV_=IJ+/* glsl */`out vec2 vU;out vec3 vP;centroid out vec3 vC;out float vY;flat out float vT;
  void main(){vec2 ij=gij();vec2 cell=floor(uCen/CC)+ij;vec2 r=h22(cell+31.7),r2=h22(cell*1.7+5.3);vec2 p=(cell+.5+(r-.5)*1.1)*CC;vec2 gu=(p+700.)/1400.;vec4 m=textureLod(uGM,gu,0.);m.x=mix(m.x,uBi2.z*(.35+.9*textureLod(uNoise,p/41.,0.).g),uBi2.x);m.yz*=uBi2.y;vec2 t2=textureLod(uTr,gu,0.).rg;float tr=t2.x;float h=m.x*1.8*step(t2.y,.82);float R=NN*.5*CC;float fade=1.-smoothstep(R*.62,R*.97,length(p-uCen));
  float on=step(BL,h)*(1.-uBi2.x);float H=h*(.74+.46*r2.x)*(1.-.88*tr);float ty=h>1.02?0.:1.;float wd=1.34;if(uBio.x>.5){ty=h>1.71?7.:h>1.62?5.:h>1.45?4.:h>1.22?0.:h>1.?6.:1.;if(ty>3.5&&ty<4.5||ty>6.5)wd=1.75;}
  /* 麦子、谷子都是一根根的，这里只剩玉米、高粱 */if(BL>1.&&uBio.x<.5)on=0.;
  if(on*fade<.02||max(abs(p.x),abs(p.y))>598.||m.y>.6||m.z>.3)KILL
  H*=mix(.35,1.,fade);float a=r.x*6.283;mat2 ro=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 q=position;
  q.y*=1.+(q.x*2.)*(r2.y-.5)*.55;q.xz*=1.+q.y*.22;q.xz=ro*q.xz*wd;q.xz+=(r2-.5)*.34*position.y;float wi=(texture(uNoise,p/70.+uTime*vec2(.035,.018)).r-.5)*.55+.12*sin(uTime*2.1+p.x*.7+r.y*6.);q.xz+=vec2(.8,.45)*wi*q.y*q.y*(H*.8);
  float lay=smoothstep(.12,.75,tr);{float qa=.4+float(gl_VertexID/4)*1.5708+(r2.y-.5)*.9;vec2 nn=ro*vec2(-sin(qa),cos(qa))*(fract(r.y*7.7+float(gl_VertexID/4)*.5)<.5?-1.:1.);float hh=h*(.74+.46*r2.x);q.xz+=nn*hh*lay*.92*position.y;q.xz=mix(q.xz,q.xz+vec2(.25,.12)*hh*position.y,lay);}
  q.y*=H;vec3 w=vec3(p.x,hgt(p),p.y)+q;w.y-=.03;vP=w;vU=vec2((uv.x+mod(ty,4.))/4.,(clamp(uv.y,.006,.994)+floor(ty*.25+.01))*.5);vec3 mc=tint(p,gu);
  vC=mc*(.82+.36*r2.y);vY=position.y;vT=ty;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const CF=/* glsl */`in vec2 vU;in vec3 vP;centroid in vec3 vC;in float vY;flat in float vT;uniform sampler2D uCrop;void main(){vec4 t=texture(uCrop,vU);float a=t.a;float lod=length(fwidth(vU*vec2(2048.,1024.)));a*=1.+lod*.10;if(a<.38)discard;vec3 V=normalize(uCam-vP);vec3 N=normalize(vec3(.0,1.,.0)+uSun*.35);float sh=shadow(vP,.7)*cloudSh(vP.xz);vec3 mean=vT<.5?vec3(.124,.104,.033):vT<1.5?vec3(.081,.090,.0215):vT<4.5?vec3(.0244,.0385,.0068):vT<5.5?vec3(.0480,.0451,.0124):vT<6.5?vec3(.0806,.0634,.0119):vec3(.0234,.0315,.0055);vec3 dt=t.rgb/mean;dt=mix(vec3(dot(dt,vec3(.33))),dt,vT>3.5?.85:.5);float far_=smoothstep(50.,260.,length(uCam-vP))*.85;vec3 vc=mix(vec3(dot(vC,vec3(.33))),vC,.86)*.90;vec3 al=vc*clamp(mix(vec3(1.),dt,mix(vT>3.5?.86:.55,.12,far_)),.2,2.4)*mix(mix(.60,1.14,smoothstep(0.,.85,vY)),1.,far_*.75)*GAL;if(uBio.x>.5){/* 熟麦子是金的，不是白的；根部挤在一起发暗 */if(vT<1.5||vT>5.5&&vT<6.5)al*=mix(vec3(.98,.86,.62),vec3(1.),far_);al*=mix(mix(.62,1.05,smoothstep(0.,.6,vY)),1.,far_);}vec3 c=al*(uSunC*sh*(.62+.55*pow(max(dot(-V,uSun),0.),3.))+amb(N)*.95+lamp(vP,N));oC=vec4(fog(c,vP),clamp((a-.38)/max(fwidth(a),.001)+.5,0.,1.));}`;
export function crops(tx,q){const G=new T.Group,M=[],R=[],bl=q.blades||0;
 const add=(k,n,c,g,o)=>{const m=mat({u:tx,side:T.DoubleSide,...o,d:HGT+(o.d||''),def:{NN:n+'.',CC:c.toFixed(3),...o.def}});m.uniforms.uCen={value:new T.Vector2};m.uniforms.uCo={value:new T.Vector2};m.uniforms.uIR={value:0};const e=new T.Mesh(g,m);e.frustumCulled=false;e.userData={k,R:n*.5*c,c,n2:Math.ceil(n/2/TL)};G.add(e);return e};
 /* 三圈草：[每边多少格, 格子多大, 每格几根, 每根几段, 加宽] */
 if(bl)[[q.bladeN,.25,bl,5,1],[q.grassN,.5,max(5,bl*.62|0),2,1.5],[q.tuftN,1.1,max(6,bl*.66|0),1,1.5]].forEach(([n,c,B,S,w],i)=>{const[P,I]=clump(B,S);R.push(add('g'+i,n,c,inst(P,I,n),{d:HEAD,v:BV,f:BF,def:{RG:i,WD:w.toFixed(2)}}))});
 let C=null;if(q.cropN){const P=[],Uv=[],I=[];for(let i=0;i<2;i++){const a=i/2*Math.PI+.4,c=cos(a)*.5,s=sin(a)*.5,o=P.length/3;P.push(-c,0,-s,c,0,s,c,1,s,-c,1,-s);Uv.push(0,1,1,1,1,0,0,0);I.push(o,o+1,o+2,o,o+2,o+3)}C=add('c',q.cropN,.74,inst(P,I,q.cropN,Uv),{a2c:true,d:HEAD,v:CV_,f:CF,def:{BL:bl?'1.451':'.34'}})}
 /* 每一圈按自己的半径往镜头前面推；外圈给内圈让位，要知道内圈的圆心和半径。镜头升高了内圈就不画，外圈补进来 */
 const cut=(m,px,pz,fr,W,H)=>{const{k,R,c,n2}=m.userData,u=m.material.uniforms,a=m.geometry.attributes.iT,A=a.array,cx=u.uCen.value.x,cz=u.uCen.value.y,ox=floor(cx/c),oz=floor(cz/c),hd=TL*c*.7072+c*2,ir=u.uIR.value*.7,ex=u.uCo.value.x,ez=u.uCo.value.y,r=hd*1.25+(k==='c'?4.6:3.2),w=n2*2;let N=0;
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){const x=(ox+(i-n2+.5)*TL)*c,z=(oz+(j-n2+.5)*TL)*c;if(hypot(x-cx,z-cz)-hd>R||abs(x)-hd>598||abs(z)-hd>598||ir>0&&hypot(x-ex,z-ez)+hd<ir)continue;
   if(H&&!tall(H,x,z,hd))continue;
   if(fr){const y=WY.call(W,x,z)+.6,P=fr.planes;let o=0;for(let q=0;q<4;q++){const e=P[q].normal;if(e.x*x+e.y*y+e.z*z+P[q].constant<-r){o=1;break}}if(o)continue}
   QV[N++]=floor(((x-px)*(x-px)+(z-pz)*(z-pz))*4)*4096+j*w+i}
  QV.subarray(0,N).sort();for(let q=0;q<N;q++){const t=QV[q]%4096;A[q*2]=(t%w-n2)*TL;A[q*2+1]=(floor(t/w)-n2)*TL}
  a.clearUpdateRanges();if(N){a.addUpdateRange(0,N*2);a.needsUpdate=true}m.geometry.instanceCount=N*TL*TL};
 G.userData.cen=(px,pz,ux,uz,l,h,fr,W,R_)=>{let pv=null;for(const m of[...R,...C?[C]:[]]){const r=m.userData.R,near=m.userData.k==='g0',k=min(r*.72,max(l,near?r*.72:20))+min(h*.2,20);m.material.uniforms.uCen.value.set(px+ux*k,pz+uz*k)}
  R.forEach((m,i)=>{const r=m.userData.R,on=m.visible=i===2||h<r*1.35,u=m.material.uniforms;u.uIR.value=pv?pv.userData.R:0;if(pv)u.uCo.value.copy(pv.material.uniforms.uCen.value);pv=on?m:null});
  /* 只有玉米、高粱用贴图，别的地方整层不画 */if(C)C.visible=!bl||U.uBio.value.x>.5&&U.uBi2.value.x<.99;for(const m of G.children)if(m.visible)cut(m,px,pz,fr,W,bl&&m===C&&fr?high(R_,U.uGM.value):null)}
 return G}
