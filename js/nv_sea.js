// 海面：涌浪 + 细波，反射天空与船影
import * as T from 'three';
import {mat,U} from './gfx.js';
const {sin,cos,sqrt,PI,min,max}=Math,V3=T.Vector3;
export const NW=7;
export const WV={uWv:{value:[...Array(NW)].map(()=>new T.Vector4)},uWp:{value:new Float32Array(NW)},uMir:{value:1},uGr:{value:.045}};
export const WAVE=/* glsl */`
uniform vec4 uWv[${NW}];uniform float uWp[${NW}];uniform float uMir,uGr;
vec3 wave(vec2 p,float d){vec3 o=vec3(0.);for(int i=0;i<${NW};i++){vec4 w=uWv[i];float f=dot(w.xy,p)*w.z-uWp[i],a=w.w*smoothstep(2.4,1.0,d*uGr*w.z);/* 网格疏到画不出这道浪就收平，免得远处起假花纹 */o.y+=a*sin(f);o.xz+=w.xy*a*.75*cos(f);}return o;}`;
const WAVEG=`vec2 waveG(vec2 p,float d){vec2 g=vec2(0.);for(int i=0;i<${NW};i++){vec4 w=uWv[i];float f=dot(w.xy,p)*w.z-uWp[i],q=fwidth(f);g+=w.xy*w.w*w.z*cos(f)*exp(-q*q*.55);}return g;}`;
export class Waves{constructor(sw,wind){this.w=[];this.t=0;const add=(b,L,H)=>{const a=(b+180)*PI/180;this.w.push({x:sin(a),z:-cos(a),k:2*PI/L,a:H/2,o:sqrt(9.81*2*PI/L)})};
  add(sw.from,sw.L,sw.h);add(sw.from+16,sw.L*.66,sw.h*.48);add(sw.from-22,sw.L*.43,sw.h*.26);add(wind.from+8,34,.30);add(wind.from-24,21,.18);add(wind.from+31,12.5,.10);add(wind.from-9,7.8,.06);this.w.forEach((w,i)=>WV.uWv.value[i].set(w.x,w.z,w.k,w.a))}
 step(dt){this.t+=dt;this.w.forEach((w,i)=>WV.uWp.value[i]=(w.o*this.t)%(2*PI))}
 y(x,z,n=NW){let y=0;for(let i=0;i<n;i++){const w=this.w[i];y+=w.a*sin((w.x*x+w.z*z)*w.k-WV.uWp.value[i])}return y}
 // 船体感受到的水面：只取涌浪，长船把短波抹平
 lie(x,z,h,L,B,o){let y=0,p=0,r=0;const fx=sin(h),fz=cos(h);for(let i=0;i<4;i++){const w=this.w[i],kf=(w.x*fx+w.z*fz)*w.k,kr=(w.x*fz-w.z*fx)*w.k,f=(w.x*x+w.z*z)*w.k-WV.uWp.value[i],s=1/(1+Math.pow(kf*L*.30,2)),q=1/(1+Math.pow(kr*B*.35,2));y+=w.a*sin(f)*s*q;p+=w.a*kf*cos(f)*s;r+=w.a*kr*cos(f)*q}o.y=y;o.p=p;o.r=r}}
// 细波法线：若干整周期正弦叠成可平铺的贴图
function normTex(){const N=256,h=new Float32Array(N*N),W=[];let s=7;const R=()=>{s=(s*16807)%2147483647;return s/2147483647};for(let i=0;i<46;i++){const m=2+Math.pow(R(),1.6)*30,a=(R()-.5)*2.4+.4,kx=Math.round(cos(a)*m),ky=Math.round(sin(a)*m);if(!kx&&!ky)continue;const k=Math.hypot(kx,ky);W.push([kx,ky,R()*6.28,Math.pow(k,-1.15)])}
 const sx=W.map(w=>Float32Array.from({length:N},(_,i)=>2*PI*w[0]*i/N)),sy=W.map(w=>Float32Array.from({length:N},(_,i)=>2*PI*w[1]*i/N));const gx=new Float32Array(N*N),gy=new Float32Array(N*N);W.forEach((w,j)=>{for(let y=0;y<N;y++){const b=sy[j][y]+w[2];for(let x=0;x<N;x++){const f=sx[j][x]+b,c=cos(f)*w[3];gx[y*N+x]+=c*w[0];gy[y*N+x]+=c*w[1];h[y*N+x]+=sin(f)*w[3]}}});let q=0;for(let i=0;i<N*N;i++)q+=gx[i]*gx[i]+gy[i]*gy[i];q=sqrt(q/N/N)*2.6;const d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){d[i*4]=max(0,min(255,(gx[i]/q*.5+.5)*255));d[i*4+1]=max(0,min(255,(gy[i]/q*.5+.5)*255));d[i*4+2]=max(0,min(255,(h[i]*.35+.5)*255));d[i*4+3]=255}const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
let NT=null;
export class Sea{constructor(q,land){NT??=normTex();const nr=q==='low'?110:q==='mid'?170:230,na=q==='low'?96:q==='mid'?144:200,P=new Float32Array((nr+1)*(na+1)*3),I=[];let k=0;for(let j=0;j<=nr;j++){const r=j?1.2*Math.pow(26000/1.2,(j-1)/(nr-1)):0;for(let i=0;i<=na;i++){const a=i/na*2*PI;P[k++]=cos(a)*r;P[k++]=0;P[k++]=sin(a)*r}}for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i;I.push(a,a+1,a+na+1,a+1,a+na+2,a+na+1)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(I);g.boundingSphere=new T.Sphere(new V3,1e9);
  WV.uGr.value=Math.log(26000/1.2)/(nr-1);this.u={...WV,uWN:{value:NT},uRef:{value:null},uRO:{value:0},uRes:{value:new T.Vector2(1,1)},uWT:{value:0},uWd:{value:new T.Vector2(.92,.38)},uDp:{value:new T.Vector3(.0075,.030,.043)},uSh:{value:new T.Vector3(.05,.10,.09)},uLW:{value:new T.Vector4(1,1,0,5)},uLd:{value:NT},...(land?.sea||{})};
  const M=mat({u:this.u,d:WAVE,v:`out vec3 vP;out vec2 vQ;void main(){vec2 q=position.xz+uCam.xz;float d=length(position.xz);vQ=q;vec3 w=wave(q,d);vP=vec3(q.x+w.x,w.y,q.y+w.z);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
  f:WAVEG+`in vec3 vP;in vec2 vQ;uniform sampler2D uWN,uRef;uniform float uRO,uWT;uniform vec2 uRes,uWd;uniform vec3 uDp,uSh;uniform vec4 uLW;uniform sampler2D uLd;
  void main(){vec3 V=uCam-vP;float d=length(V);V/=d;vec2 g=waveG(vQ,d);vec2 c=vec2(uWd.y,-uWd.x);float gu=.45+1.1*smoothstep(.25,.75,texture(uNoise,vQ/1700.+uWd*uWT*.0009).r*.6+texture(uNoise,vQ/540.-uWd*uWT*.002).g*.4);
   vec2 a=texture(uWN,vec2(dot(vQ,uWd),dot(vQ,c))/6.1-vec2(uWT*.17,0.)).xy*2.-1.,b=texture(uWN,vec2(dot(vQ,uWd),dot(vQ,c)).yx/17.3+vec2(.03,-uWT*.085)).yx*2.-1.,e=texture(uWN,vec2(dot(vQ,uWd),dot(vQ,c))/53.+vec2(-uWT*.040,.2)).xy*2.-1.;
   vec2 s=(a*.17+b*.15+e*.12)*gu;g+=uWd*s.x+c*s.y;vec3 N=normalize(vec3(-g.x,1.,-g.y));float far=smoothstep(60.,2600.,d);
   float nv=max(dot(N,V),0.);float sg=mix(.05,.17,far);float F=.02+.98*pow(1.-clamp(nv+sg*(1.-nv),0.,1.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y)+.015+.10*far;R=normalize(R);vec3 sky=skyDir(R,2.+3.*far);sky=mix(vec3(dot(sky,vec3(.3,.5,.2))),sky,1.1)*1.05;
   float cs=cloudSh(vP.xz),sh=d<1600.?shadow(vP,1.):1.;
   if(uRO>.5){vec2 uv=gl_FragCoord.xy/uRes+vec2(N.x*V.z-N.z*V.x,-abs(N.z)*.35-abs(N.x)*.35)*.16*vec2(1.,1.)*min(1.,28./sqrt(d*4.));vec2 st=vec2(0.,.010+.02*far);vec4 q=texture(uRef,uv)*.4+texture(uRef,uv+st)*.2+texture(uRef,uv-st)*.2+texture(uRef,uv-st*2.2)*.2;sky=mix(sky,q.rgb/max(q.a,.001),clamp(q.a,0.,1.)*.80);}
   vec3 li=uSunC*max(uSun.y,0.)*.30*cs+uZen*.8;float cr=smoothstep(-.6,1.5,vP.y);float dp=99.;if(uLW.z>.5){vec2 lu=vQ/uLW.x*.5+.5;if(max(abs(lu.x-.5),abs(lu.y-.5))<.5)dp=-texture(uLd,(lu*(uLW.y-1.)+.5)/uLW.y).r+vP.y*.5;}float sq=exp(-max(dp,0.)/uLW.w);vec3 w=mix(uDp,uSh,sq*.85)*li;F*=mix(1.,.72,sq);w+=vec3(.006,.050,.050)*li*cr*(.35+pow(max(dot(-V.xz,normalize(uSun.xz)),0.),2.)*.9)*mix(.45,1.,sh);
   vec3 o=mix(w,sky,F);vec3 H=normalize(uSun+V);float nh=max(dot(N,H),0.),ro=mix(.12,.30,far),a2=ro*ro;a2*=a2;float D=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.));o+=uSunC*min(D*.06*(F+.04)/max(.08,nv*.8+.1),9.)*sh*cs*uFg.w;
   float fm=texture(uNoise,vQ/23.+uWd*uWT*.01).r*texture(uNoise,vQ/7.1-uWd*uWT*.02).g;fm=smoothstep(.36,.52,fm+cr*.07+gu*.03-.04)*smoothstep(1.05,1.5,gu)*(1.-smoothstep(200.,1500.,d));o=mix(o,vec3(.62,.68,.72)*(li*1.3),fm*.30);
   if(dp<2.6){/* 岸边的浪花 */float bn=texture(uNoise,vQ/19.+uWd*uWT*.012).r*.6+texture(uNoise,vQ/6.-uWT*.01).g*.5,ln=fract(dp*.55+uWT*.06+bn*.35);float sf=smoothstep(2.6,.3,dp)*smoothstep(.45,.75,bn+.22*smoothstep(.55,.95,ln)+.25*smoothstep(1.1,.0,dp));o=mix(o,vec3(.70,.74,.76)*(li*1.35),sf*.8);}
   oC=vec4(fog(o,vP),1.);}`});this.m=new T.Mesh(g,M);this.m.frustumCulled=false;this.m.renderOrder=4}
 step(dt){this.u.uWT.value+=dt}}
