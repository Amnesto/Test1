// 炮弹、鱼雷、深水炸弹激起的水柱：一整根竖着的水，底下一圈翻白的水花，顶上散成水雾，到顶以后一层层塌下来
import * as T from 'three';import {U,mat} from './gfx.js';
const {max,min,random:R}=Math,N=320;
export class Spouts{
 constructor(){const g=this.g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);this.A=new T.InstancedBufferAttribute(new Float32Array(N*4),4);this.B=new T.InstancedBufferAttribute(new Float32Array(N*4),4);for(const a of[this.A,this.B])a.setUsage(T.DynamicDrawUsage);this.A.array.fill(-1e6);g.setAttribute('iA',this.A);g.setAttribute('iB',this.B);g.instanceCount=0;this.h=0;
  this.m=new T.Mesh(g,mat({tr:true,dw:false,blend:'pre',side:T.DoubleSide,v:`in vec4 iA;in vec4 iB;out vec3 vP;out vec2 vQ;flat out vec4 vI;flat out vec2 vT;flat out vec3 vR;
void main(){float H=iB.x,W=iB.y,up=sqrt(2.*H/9.8)*.52/* 海战里船和炮都快一倍，水也得跟着快 */,t=(uTime-iA.w)/up,k=t/2.6;if(t<0.||k>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 d=uCam-iA.xyz;d.y=0.;d=normalize(d+vec3(1e-4,0.,0.));vec3 r=vec3(d.z,0.,-d.x);float X=position.x*W*3.2,Y=position.y*H*1.16-1.2;vP=iA.xyz+r*X+vec3(uWind.x,0.,uWind.z)*max(t-.7,0.)*max(Y,0.)*.03+vec3(0.,Y,0.);vQ=vec2(X,Y);vI=vec4(H,W,iB.z,iB.w);vT=vec2(t,k);vR=r;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,d:'uniform vec3 uWind;',
  f:`in vec3 vP;in vec2 vQ;flat in vec4 vI;flat in vec2 vT;flat in vec3 vR;
void main(){float H=vI.x,W=vI.y,s=vI.z,t=vT.x,y=vQ.y,u=y/H;/* 水柱尖：先快后慢冲上去，到顶后慢慢往下塌 */float tip=t<1.?1.-(1.-t)*(1.-t):1.-.42*(t-1.)*(t-1.);
 /* 跟着水走的坐标：上升时拉长，塌落时往下流 */float v=u/max(tip,.05),fl=t<1.?0.:(t-1.)*(t-1.)*.55;vec2 q=vec2(vQ.x/W*.115+s*3.7,v*.20+fl*.6+s);
 float n1=texture(uNoise,q).r,n2=texture(uNoise,q*vec2(2.7,2.1)+vec2(.3,-t*.04)).g,n3=texture(uNoise,vQ*vec2(.21,.07)/max(W*.25,.6)+vec2(s*5.,fl)).r,n=n1*.5+n2*.32+n3*.18;
 /* 底窄、中段收、顶上开花；越往后越散 */float w=W*(.30+.62*pow(clamp(v,0.,1.),1.6)+.30*exp(-max(y,0.)/(W*.9)))*(.62+.42*min(t,1.6))+(n1-.5)*W*.75*(.35+v);
 float a=smoothstep(1.,.25,abs(vQ.x)/max(w,.1))*smoothstep(tip+.02,tip-.20-.16*n2,u+(n2-.5)*.14);
 /* 脚下翻起来的一圈白沫 */float fw=W*(1.1+1.0*min(t,1.5)),f=smoothstep(1.,.2,abs(vQ.x)/fw+(n3-.5)*.5)*smoothstep(W*(.55+.25*t),0.,y+(n2-.5)*W*.5)*smoothstep(2.4,1.1,t);
 /* 到顶以后水柱断成缕、化成雾 */float er=.16+.52*smoothstep(.75,2.5,t);a=max(a,0.)*smoothstep(er,er+.30,n+.22*(1.-t*.35)*a);a=max(a*.97,f*.8*smoothstep(.25,.6,n+.12));a*=smoothstep(-1.2,.2,y)*smoothstep(2.6,1.7,t);if(a<.012)discard;
 vec3 V=normalize(uCam-vP);float bx=clamp(vQ.x/max(w,.1),-1.,1.);vec3 Nn=normalize(vR*bx+V*sqrt(max(1.-bx*bx,.05))+vec3(0.,.35,0.)+(n2-.5)*vR*1.2);float nl=dot(Nn,uSun),sh=cloudSh(vP.xz);vec3 c=mix(vec3(.62,.69,.73),vec3(.84,.87,.89),smoothstep(.35,.7,n+.25*v));c=mix(c,c*vec3(.40,.38,.35),vI.w*smoothstep(1.,.1,v)*smoothstep(.6,.3,n));
 vec3 o=c*(uSunC*sh*(max(nl,0.)*.55+.16+.25*pow(max(dot(-V,uSun),0.),5.))+amb(Nn)*.95+lamp(vP,Nn));oC=vec4(fog(o,vP)*a,a);}`}));this.m.frustumCulled=false;this.m.renderOrder=7}
 // 高 H 米、柱身半宽 W 米；dk：被炸药染黑几成
 add(x,y,z,H,W,dk=0){const i=this.h*4;this.h=(this.h+1)%N;this.g.instanceCount=min(N,max(this.g.instanceCount,this.h||N));this.A.array.set([x,y,z,U.uTime.value],i);this.B.array.set([H,W,R(),dk],i);this.A.needsUpdate=this.B.needsUpdate=true}
 free(){this.g.dispose();this.m.material.dispose()}}
