// 生成地图的画面：在显卡上烘出整张地面，再画地形、水面、石头。树和房屋见 flora.js、house.js
import * as T from 'three';
import {U,mat,HGT} from './gfx.js';
import {G as GR,META} from './land.js';import {PAL,P0,CC} from './pal.js';export {PAL};
const {min,max,abs,hypot,sin,cos,PI}=Math,V3=T.Vector3,H=T.DataUtils.toHalfFloat;
const base=new URL('../assets/tex2/',import.meta.url).href;
const NOI=/* glsl */`uint uh(uint c,uint k){uint h=c*374761393u+k*668265263u;h=(h^(h>>13u))*1274126177u;return h^(h>>16u);}float uf(uint c,uint k){return float(uh(c,k)&0xffffu)/65536.;}
float hs(ivec2 p,int s){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u+uint(s)*144269u;h=(h^(h>>13u))*1274126177u;h=(h^(h>>16u))*2246822519u;return float((h^(h>>15u))&0xffffffu)/16777216.;}
float ns(vec2 p,int s){ivec2 i=ivec2(floor(p));vec2 f=p-vec2(i),u=f*f*(3.-2.*f);return mix(mix(hs(i,s),hs(i+ivec2(1,0),s),u.x),mix(hs(i+ivec2(0,1),s),hs(i+ivec2(1,1),s),u.x),u.y);}
float fb(vec2 p,int o,int s){float a=.5,t=0.,q=0.;for(int k=0;k<o;k++){t+=a*ns(p,s+k*17);q+=a;a*=.5;p=vec2(p.x*2.03+11.7,p.y*2.03+5.3);}return t/q;}
vec2 fuv(vec2 p){return vec2(p.x*.9928+p.y*.1197+9.*sin(p.y/210.),-p.x*.1197+p.y*.9928+10.*sin(p.x/260.+1.));}
// 田块切分，和 land.js 的 fcell 一致：x 到田边距离 y 选庄稼 z 随机 w 垄的方向
vec4 fcell(vec2 q,uint sd,float fs){vec2 a=vec2(-6800.),b=vec2(6800.);uint c=1u+sd;float d=1e9;for(int i=0;i<18;i++){vec2 w=b-a;float r=uf(c,1u),l=(r<.33?84.:r<.66?120.:170.)*fs;if(max(w.x,w.y)<l*1.5||w.x*w.y<l*l*.9)break;float f=.36+.28*uf(c,3u);if(w.x*(.75+.55*uf(c,2u))>w.y){float m=a.x+w.x*f;d=min(d,abs(q.x-m));if(q.x<m){b.x=m;c=c*2u;}else{a.x=m;c=c*2u+1u;}}else{float m=a.y+w.y*f;d=min(d,abs(q.y-m));if(q.y<m){b.y=m;c=c*2u;}else{a.y=m;c=c*2u+1u;}}}vec2 w=b-a;return vec4(d,uf(c,5u),uf(c,6u),w.x>w.y?1.:-1.);}
`;
const tri=(()=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));return g})(),CAM=new T.OrthographicCamera(-1,1,1,-1,-1,1),VS='out vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const raw=(o)=>new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,vertexShader:'precision highp float;in vec3 position;'+(o.v||VS),fragmentShader:'precision highp float;precision highp int;precision highp sampler2D;'+o.f,uniforms:o.u,defines:o.def||{}});
export const blit=(R,rt,m,layer)=>{const s=new T.Scene,q=new T.Mesh(tri,m);q.frustumCulled=false;s.add(q);const a=R.autoClear;R.autoClear=false;R.setRenderTarget(rt,layer);R.render(s,CAM);R.autoClear=a;R.setRenderTarget(null);m.dispose()};
// ---------- 贴图叠层：一次绑定，着色器里按编号取 ----------
let MEAN;export const means=async L=>MEAN??=await L.tick(fetch(base+'mean.json').then(r=>r.json()));
export async function stack(R,L,list,size,an=8){await means(L);const im=await Promise.all(list.map(e=>typeof e==='string'?Promise.all([L.tick(L.img(base+e+'_c.webp',{srgb:true,rep:true})),L.tick(L.img(base+e+'_n.webp',{rep:true}))]):[e.c,e.n]));const mk=s=>{const t=new T.WebGLArrayRenderTarget(size,size,list.length,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:an,colorSpace:s?T.SRGBColorSpace:T.NoColorSpace});return t},c=mk(1),n=mk(0);
 im.forEach(([a,b],i)=>{const own=typeof list[i]!=='string';blit(R,c,raw({u:{t:{value:a}},f:'in vec2 vU;out vec4 o;uniform sampler2D t;void main(){o=vec4(texture(t,vU).rgb,1.);}'}),i);blit(R,n,raw({u:{t:{value:b}},def:own?{OWN:1}:{},f:'in vec2 vU;out vec4 o;uniform sampler2D t;void main(){vec3 q=texture(t,vU).rgb;\n#ifndef OWN\nq.y=1.-q.y;\n#endif\no=vec4(q,1.);}'}),i);if(!own){a.dispose();b.dispose()}});
 return{c:c.texture,n:n.texture,m:list.map(e=>new V3(...(typeof e==='string'?MEAN[e]:e.m))),free(){c.dispose();n.dispose()}}}
// ---------- 烘地面 ----------
const half=(W,ks)=>{const n=GR.n,d=new Uint16Array(n*n*4);ks.forEach((k,j)=>{const a=typeof k==='string'?W.sf[k]:k;if(a)for(let i=0;i<n*n;i++)d[i*4+j]=H(a[i])});const t=new T.DataTexture(d,n,n,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t};
// 路、墙、沟：直接画成带子，边缘才干净
function lines(R,W,size){const P=[],A=[],K=[],I=[];const add=(L,w,paved,kind,R_)=>{const n=L.length,o=P.length/3;for(let i=0;i<n;i++){const a=L[max(0,i-1)],b=L[min(n-1,i+1)],vx=b[0]-a[0],vz=b[1]-a[1],l=hypot(vx,vz)||1;for(const s of[-1,1]){P.push((L[i][0]-vz/l*s*R_)/700,(L[i][1]+vx/l*s*R_)/700,0);A.push(s*R_,w);K.push(paved,kind)}if(i<n-1){const k=o+i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}};
 for(const l of W.roads)add(l.L,l.w,l.k==='pave'?1:0,0,l.w+8);for(const l of W.wl)add(l.L,l.w??2,0,l.k==='h'?.35:l.k==='c'?.6:l.k==='y'?.8:1,9);
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('aA',new T.BufferAttribute(new Float32Array(A),2));g.setAttribute('aK',new T.BufferAttribute(new Float32Array(K),2));g.setIndex(I);
 const m=raw({u:{},v:'in vec2 aA,aK;out vec2 vA,vK;void main(){vA=aA;vK=aK;gl_Position=vec4(position.xy,0.,1.);}',f:'in vec2 vA,vK;out vec4 o;void main(){float d=abs(vA.x);bool k=vK.y>0.;o=vec4(k?0.:clamp(1.-(d-vA.y)/8.,0.,1.),k?0.:clamp(1.-d/4.,0.,1.),k?clamp(1.-d/8.,0.,1.)*vK.y:0.,!k&&vK.x>.5?clamp(1.-(d-vA.y)/3.,0.,1.):0.);}'});m.side=T.DoubleSide;m.blending=T.CustomBlending;m.blendEquation=T.MaxEquation;m.blendSrc=m.blendDst=T.OneFactor;m.transparent=true;
 const rt=new T.WebGLRenderTarget(size,size,{depthBuffer:false}),s=new T.Scene,q=new T.Mesh(g,m);q.frustumCulled=false;s.add(q);R.setRenderTarget(rt);const cc=R.getClearColor(new T.Color),ca=R.getClearAlpha();R.setClearColor(0,0);R.clear();const a=R.autoClear;R.autoClear=false;R.render(s,CAM);R.autoClear=a;R.setClearColor(cc,ca);R.setRenderTarget(null);g.dispose();m.dispose();return rt}
export function bake(R,W,size,hT){const D=W.D,P=PAL[D.gp]||P0,v=c=>new V3(...c),s1=half(W,['water','wood','yard','bush']),s2=half(W,['bog','rock',W.sf.ice,W.sf.pad]),s3=W.sf.ch?half(W,['ch']):null,ln=lines(R,W,size),A=D.cr||[],cm=P.cm;
 const u={uCw:{value:D.wetc?.95:P.cw??.35},uC:{value:s3},uSo:{value:v(D.so||P.so||P.s)},uA:{value:s1},uB:{value:s2},uL:{value:ln.texture},uHT:{value:hT},uSd:{value:W.sd},uFs:{value:D.fs||1},uDen:{value:A.length?D.fl??.5:0},uGh:{value:D.gh??.2},uNc:{value:max(1,A.length)},uCr:{value:[...Array(8)].map((_,i)=>{const e=A[i]||A[0]||[3,.2],c=CC[e[0]];return new T.Vector4(c[0]*cm[0],c[1]*cm[1],c[2]*cm[2],e[1])})},uCk:{value:[...Array(8)].map((_,i)=>CC[(A[i]||[3])[0]][3])},uNf:{value:[0,1].map(i=>new T.Vector4(...(D.nf?.[i]||[1e5,1e5,1,1])))},
  g1:{value:v(P.g[0])},g2:{value:v(P.g[1])},cd:{value:v(P.d)},cs:{value:v(P.s)},cr:{value:v(P.r)},ck:{value:v(P.k)},cl:{value:v(P.lf)},cb:{value:v(P.b)},uDn:{value:P.dn},uSn:{value:P.sn},uSea:{value:new V3(...(W.sea?[W.sea.nx,W.sea.nz,W.sea.d]:[0,0,1e6]))},uFw:{value:D.fw??.5},uWt:{value:v(P.wt)},uPd:{value:D.bogk==='ice'?1:D.bogk==='mud'?2:0}};
 const F=NOI+HGT+/* glsl */`in vec2 vU;uniform sampler2D uA,uB,uL,uC;uniform vec3 uSo;uniform float uCw;uniform int uSd,uNc;uniform float uFs,uDen,uGh,uDn,uSn,uFw,uPd;uniform vec4 uCr[8],uNf[2];uniform float uCk[8];uniform vec3 g1,g2,cd,cs,cr,ck,cl,cb,uSea,uWt;
 layout(location=0) out vec4 oC;
 #ifndef FAR
 layout(location=1) out vec4 oM;layout(location=2) out vec4 oN;layout(location=3) out vec4 oL;
 #endif
 void main(){
 #ifdef FAR
 vec2 p=vU*12000.-6000.;float wa=40.,wd=(fb(p/330.+vec2(float(uSd),0.),3,uSd+50)-(1.-uFw*.86))*-90.,yd=40.,bu=0.,bg=40.,rk=0.;vec4 L=vec4(0.);
 #else
 vec2 p=vU*1400.-700.;vec4 a=texture(uA,vU),b=texture(uB,vU);vec4 L=texture(uL,vU);float wa=a.x,wd=a.y,yd=a.z,bu=a.w,bg=b.x,rk=b.y;
 #endif
 int S=uSd;float n1=fb(p/61.,4,S+3),n2=fb(p/9.,3,S+5),n3=ns(p/2.3,S+9),nb=fb(p/240.,3,S+7);wd+=(n2-.5)*7.;wa+=(n2-.5)*2.2;
 vec3 gr=mix(g1,g2,smoothstep(.30,.70,nb*.55+n1*.45));gr=mix(gr,cd,smoothstep(1.-uDn*.9,1.25-uDn*.5,n1*.5+n2*.5+(nb-.5)*.4)*.75);gr=mix(gr,mix(g1,g2,.2)*vec3(.78,1.02,.72),smoothstep(16.,2.,wa)*.6*(1.-uSn));
 vec3 c=gr;float h=uGh*(.6+.8*ns(p/33.,S)),dt=0.,row=0.,lf=0.,ro=0.,sh=0.,sp=0.,wet=0.,cob=0.;
 // 庄稼
 vec2 q=fuv(p);vec4 f=fcell(q,uint(S),uFs);bool off=false;for(int i=0;i<2;i++){vec2 e=(p-uNf[i].xy)/uNf[i].zw;if(dot(e,e)<1.)off=true;}
 float rd=(1.-L.r)*8.;bool fl=f.y<uDen&&!off;vec4 cp=uCr[0];float ck_=0.;if(fl){int i=min(uNc-1,int(f.y/uDen*float(uNc)));cp=uCr[i];ck_=uCk[i];}
 float mg=smoothstep(1.2,2.2,f.x+(n3-.5)*.9);if(fl){vec3 cc=cp.rgb*(.84+.32*f.z)*(.86+.28*n1);cc=mix(cc,mix(cc,gr,.55),smoothstep(.62,.80,n2)*.5);c=mix(gr*vec3(.88,.98,.8),cc,mg);h=mix(uGh*1.3,cp.w,mg);row=ck_*mg*f.w;dt=ck_>.9?.95*mg:cp.w<.05?.9*mg:ck_>.3?.38*mg:0.;}
 #ifdef FAR
 else if(f.x<2.6)c*=.72;if(f.x<3.5&&!off&&uDen>.3)c*=.74;
 #endif
 // 灌木、树林
 float bk=smoothstep(.25,.8,bu+(n2-.5)*.35);c=mix(c,mix(gr,cl,.45)*.82,bk*.75*(1.-uSn*.7));h=mix(h,uGh*1.25,bk);row*=1.-bk;dt*=1.-bk;
 float wo=smoothstep(2.5,-2.5,wd);c=mix(c,mix(cl,gr*.5,smoothstep(.62,.80,n2)*.55),wo);lf=wo*(1.-.5*smoothstep(.62,.80,n2));h=mix(h,.05,wo);row*=1.-wo;dt*=1.-wo;c*=1.-.28*smoothstep(7.,0.,wd)*(1.-wo)*(1.-uSn);
 #ifdef FAR
 c=mix(c,cl*.5+g1*.16,wo*.75);
 #endif
 // 石坡
 ro=smoothstep(.30,.85,rk+(n2-.5)*.5);c=mix(c,ck*(.75+.5*n1),ro);h*=1.-ro;row*=1.-ro;dt*=1.-ro;lf*=1.-ro;sp=smoothstep(.12,.40,rk)*(1.-ro)*.7;
 // 沼泽、水田
 #ifndef FAR
 float pq=b.w+(n3-.5)*1.4;if(pq<0.){vec2 k=q/vec2(31.,19.);float od=mod(floor(k.y),2.)*.37;k.x+=od;vec2 e=(.5-abs(fract(k)-.5))*vec2(31.,19.);float bd=min(e.x,e.y)+(n3-.5)*.3,w=smoothstep(.55,1.1,min(bd,-pq*.5));float id=hs(ivec2(floor(k)),S+40);vec3 rc=uPd>.5&&uPd<1.5?vec3(.42,.42,.43):mix(uWt*.8,vec3(.10,.165,.036),step(.32,id)*.85);c=mix(gr*.95,rc,w);wet=w*(uPd>.5&&uPd<1.5?.55:mix(1.,.62,step(.32,id)));h=mix(uGh*1.2,step(.32,id)*(uPd>.5?0.:.42),w);dt=w*.4;row=w*.6*step(.32,id);sh=0.;}
 else{float m=smoothstep(4.,-5.,bg+(n2-.5)*9.);if(uPd>1.5){c=mix(c,cs*.62*(.8+.4*n2),m);dt=mix(dt,1.,m);row*=1.-m*.4;wet=m*(.45+.55*smoothstep(.52,.66,n2));h*=1.-m;}
  else{float pl=smoothstep(.50,.60,n2*.6+n1*.4);c=mix(c,mix(gr*vec3(.72,.86,.55),uWt*.62,pl),m);wet=m*mix(.5,1.,pl);h=mix(h,mix(step(.46,n1)*1.68,0.,pl),m);dt=mix(dt,.45*pl,m);row*=1.-m;}}
 // 院子、村里踩实的土
 float yw=smoothstep(6.5,1.,yd+(n2-.5)*7.);c=mix(c,mix(cr,cs,.45)*(.82+.36*n2),yw*.92);dt=mix(dt,1.,yw);h*=1.-yw;row*=1.-yw;lf*=1.-yw;
 // 墙、沟、工事旁的翻土
 float wk=smoothstep(.45,.95,L.b+(n2-.5)*.35);c=mix(c,cs*(.8+.4*n2),wk*.8);dt=max(dt,wk*.9);h*=1.-wk;row*=1.-wk;
 // 路：两道车辙，当中留点草
 float ce=(1.-L.g)*4.,r_=smoothstep(1.1,-.5,rd+(n3-.5)*1.1+(n2-.5)*1.3);float ru=exp(-pow((ce-.82)/.34,2.))*(1.-L.a),md=smoothstep(.45,.0,ce)*(1.-L.a)*smoothstep(.40,.62,n2);
 vec3 rc=cr*(.84+.32*n2)*(1.-.26*ru);rc=mix(rc,gr*.9,md*.6);if(L.a>.01){rc=mix(rc,ck*.92,smoothstep(.4,.8,L.a));}c=mix(c,rc,r_);dt=mix(dt,1.-md*.6,r_);h=mix(h,md*.10,r_);row*=1.-r_;lf*=1.-r_;ro*=1.-r_;sp*=1.-r_;cob=r_*smoothstep(.35,.75,L.a);wet*=1.-r_;wet=max(wet,r_*ru*.25*(1.-uDn));
 h=mix(h,uGh*.9,smoothstep(4.,1.,rd)*(1.-r_)*step(.4,h));
 #ifdef CHN
 float cu=smoothstep(.10,.75,texture(uC,vU).r*1.12+(n2-.5)*.55+(n3-.5)*.25);c=mix(c,mix(uSo*(.62+.6*n2),gr*.7,smoothstep(.55,.78,n1)*.35),cu*.94);dt=mix(dt,1.,cu);h*=1.-smoothstep(.12,.5,cu);row*=1.-cu;lf*=1.-cu*.8;ro*=1.-cu*.5;cob*=1.-cu*.6;wet=max(wet,cu*smoothstep(.60,.80,n2*.6+n1*.4)*uCw);
 #endif
 // 岸
 float bw=smoothstep(1.9,.1,wa+(n3-.5)*1.2)*step(uSn,.9);c=mix(c,cb*(.8+.4*n2),bw);sh=bw;h=mix(h,0.,bw);h=mix(h,1.68*step(.55,n1),smoothstep(5.5,3.,wa)*smoothstep(1.2,2.4,wa)*(1.-uSn)*step(uDn,.55)*(1.-r_)*(1.-yw));dt*=1.-bw;row*=1.-bw;lf*=1.-bw;wet=mix(wet,.6,smoothstep(.9,-.2,wa));
 // 冰面
 float ic=texture(uB,vU).z;if(ic>.5){c=mix(vec3(.46,.52,.60),vec3(.70,.74,.80),smoothstep(.35,.60,n1*.6+n2*.4));wet=.62*smoothstep(.62,.40,n1*.6+n2*.4);h=0.;sh=0.;dt=0.;row=0.;}
 #endif
 // 雪
 float sn=0.;if(uSn>.01){float k=uSn>.9?1.:smoothstep(1.02-uSn,1.16-uSn,nb*.5+n1*.5+(n2-.5)*.25);k*=1.-.75*max(dt*step(.5,1.-uSn),0.);k*=1.-.62*wo;sn=k;vec3 sc=vec3(.66,.69,.75)*(.9+.2*n1);float bare=smoothstep(.56,.70,n2*.45+n3*.25+nb*.3)*(uSn>.9?.55:.6);if(uSn>.9)bare=max(bare,max(smoothstep(2.6,.8,f.x+(n3-.5)*1.6)*.5,bk*.55));c=mix(c,sc,k*(1.-bare)*.92);}
 #ifndef FAR
 if(uSn>.9){c=mix(c,vec3(.36,.33,.31)*(.8+.4*n2),max(r_*.62,yw*.45)*smoothstep(.25,.6,n2+.12));}sp=max(sp,sn);
 float e=1.5;vec3 N=normalize(vec3(hgt(p-vec2(e,0.))-hgt(p+vec2(e,0.)),2.*e,hgt(p-vec2(0.,e))-hgt(p+vec2(0.,e))));
 if(max(abs(p.x),abs(p.y))>597.)N=vec3(0.,1.,0.);
 oM=vec4(clamp(h/1.8,0.,1.),clamp(dt,0.,1.),cob,.5+.5*clamp(row,-1.,1.));oN=vec4(N.xz*.5+.5,clamp(wet,0.,1.),1.);oL=vec4(clamp(lf,0.,1.),clamp(ro,0.,1.),clamp(sh,0.,1.),clamp(sp,0.,1.));
 #else
 float sea=dot(p,uSea.xy)-uSea.z;if(sea>0.)c=vec3(.10,.16,.20);c*=.92+.16*n2;
 #endif
 oC=vec4(c,1.);}`;
 const FF=F.replace('float r_()','').replace('','');
 const rt=new T.WebGLRenderTarget(size,size,{count:4,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:8});rt.textures[0].colorSpace=T.SRGBColorSpace;blit(R,rt,raw({u,f:F,def:s3?{CHN:1}:{}}));
 const fs=min(2048,size),fr=new T.WebGLRenderTarget(fs,fs,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:8,colorSpace:T.SRGBColorSpace});blit(R,fr,raw({u,f:F,def:{FAR:1}}));farWater(R,fr,W,P);
 s1.dispose();s2.dispose();s3?.dispose();ln.dispose();return{gC:rt.textures[0],gM:rt.textures[1],gN:rt.textures[2],gL:rt.textures[3],fC:fr.texture,P,so:D.so||P.so||P.s,free(){rt.dispose();fr.dispose()}}}
// 远景图上补画河
function farWater(R,rt,W,P){const V=[],I=[];for(const r of W.rv){const L=r.L,n=L.length,o=V.length/3,w=max(r.hw*1.25,3.4);for(let i=0;i<n;i++){const a=L[max(0,i-1)],b=L[min(n-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;for(const s of[-1,1])V.push((L[i][0]-(b[1]-a[1])/l*s*w)/6000,(L[i][1]+(b[0]-a[0])/l*s*w)/6000,0);if(i<n-1){const k=o+i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}}if(!I.length)return;const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(V),3));g.setIndex(I);const m=raw({u:{c:{value:new V3(P.wt[0]*.5+.10,P.wt[1]*.5+.14,P.wt[2]*.5+.17)}},f:'out vec4 o;uniform vec3 c;void main(){o=vec4(c,1.);}'});m.side=T.DoubleSide;const s=new T.Scene,q=new T.Mesh(g,m);q.frustumCulled=false;s.add(q);const a=R.autoClear;R.autoClear=false;R.setRenderTarget(rt);R.render(s,CAM);R.autoClear=a;R.setRenderTarget(null);g.dispose();m.dispose()}
// ---------- 地形着色 ----------
export function groundMat(B,LY,fine){return mat({def:fine?{FINE:1}:{},d:'#define GAL .84\n',u:{uSo:{value:new V3(...B.so)},uGN:{value:B.gN},uFC:{value:B.fC},uGL:{value:B.gL},uLC:{value:LY.c},uLN:{value:LY.n},uMn:{value:LY.m},uSnw:{value:B.P.sn}},v:`out vec3 vP;out vec3 vN;
#ifdef FINE
in vec4 aT;out vec4 vT;
#endif
void main(){vP=position;vN=normal;
#ifdef FINE
vT=aT;
#endif
gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,f:/* glsl */`precision highp sampler2DArray;in vec3 vP;in vec3 vN;uniform vec3 uSo;
#ifdef FINE
in vec4 vT;/* 采光、翻土、积水、细起伏 */
#endif
uniform sampler2D uGC,uGM,uTr,uGN,uFC,uGL;uniform sampler2DArray uLC,uLN;uniform vec3 uMn[7];uniform float uSnw;
 vec2 PX,PY;float FD,FN,CH;/* CH：底色越灰（火山灰、雪、碎石），细节里的杂色越要压住，不然草叶间的泥点会泛紫 */vec3 det(int l,vec2 p,float s,vec2 w,float sat){vec3 a=textureGrad(uLC,vec3(p/s+w,l),PX/s,PY/s).rgb/uMn[l];float s2=s*3.7;vec2 q=vec2(p.y,-p.x);vec3 b=textureGrad(uLC,vec3(q/s2+w*.6+.37,l),vec2(PX.y,-PX.x)/s2,vec2(PY.y,-PY.x)/s2).rgb/uMn[l];vec3 d=mix(b,a*.62+b*.38,FD);/* 凑近了再叠一层更细的，免得糊 */if(FN>.01){vec3 e=textureGrad(uLC,vec3(q*4.3/s+.19,l),vec2(PX.y,-PX.x)*4.3/s,vec2(PY.y,-PY.x)*4.3/s).rgb/uMn[l];d*=mix(vec3(1.),.45+.55*clamp(e,.2,2.2),FN);}return mix(vec3(dot(d,vec3(.333))),d,sat*CH);}
 vec2 nrm(int l,vec2 p,float s,vec2 w){vec2 n=textureGrad(uLN,vec3(p/s+w,l),PX/s,PY/s).xy*2.-1.;if(FN>.01){vec2 e=textureGrad(uLN,vec3(vec2(p.y,-p.x)*4.3/s+.19,l),vec2(PX.y,-PX.x)*4.3/s,vec2(PY.y,-PY.x)*4.3/s).xy*2.-1.;n+=vec2(-e.y,e.x)*.7*FN;}return n;}
 float lum(vec3 c){return dot(c,vec3(.333));}
 void main(){vec2 p=vP.xz;vec2 gu=(p+700.)/1400.;
#ifdef FINE
/* 陡壁上纹理别拉长：按高低顺着坡挪 */{float q=length(vN.xz);p+=vN.xz/max(q,.01)*vP.y*step(.62,q);}
#endif
PX=dFdx(p);PY=dFdy(p);
#ifdef FINE
{float m=max(dot(PX,PX),dot(PY,PY));if(m>4.){PX=dFdx(vP.xz);PY=dFdy(vP.xz);}}
#endif
float dist=length(vP-uCam);float inn=smoothstep(698.,672.,max(abs(p.x),abs(p.y)));vec3 mac=mix(texture(uFC,(p+6000.)/12000.).rgb,texture(uGC,gu).rgb,inn);vec4 gm=texture(uGM,gu);gm=mix(vec4(0.,0.,0.,.5),gm,inn);vec4 gn=texture(uGN,gu),L=texture(uGL,gu)*inn;vec4 trp=texture(uTr,gu)*inn;
 vec3 N=normalize(vN);if(inn>0.){vec2 q=gn.xy*2.-1.;N=normalize(mix(N,vec3(q.x,sqrt(max(.05,1.-dot(q,q))),q.y),inn*.85));}

#ifdef FINE
N=normalize(mix(N,normalize(vN),vT.w));gn.z=max(gn.z*(1.-vT.y*.6),vT.z);gm.x*=1.-smoothstep(.1,.5,vT.y);gm.y=max(gm.y,vT.y);gm.z*=1.-vT.y;gm.a=mix(gm.a,.5,vT.y);L.rb*=1.-vT.y;L.a*=1.-vT.y;mac=mix(mac,uSo*(.78+.5*texture(uNoise,p/9.7).g),vT.y*.9);
#endif
 float wet=gn.z*inn,dirt=clamp(gm.y+trp.r*.72*(1.-uSnw*.4),0.,1.),cob=smoothstep(.35,.65,gm.z),crop=gm.x*(1.-trp.r);
 FD=1.-smoothstep(200.,900.,dist);FN=1.-smoothstep(9.,34.,dist);float fn=1.-smoothstep(60.,320.,dist);
 vec2 w=(texture(uNoise,p/60.).rg-.5)*.45;float big=texture(uNoise,p/210.).g*.5+texture(uNoise,p/37.).b*.5;mac=mix(vec3(lum(mac)),mac,1.10)*GAL*(.80+.40*big);{float hi=max(mac.r,max(mac.g,mac.b)),lo=min(mac.r,min(mac.g,mac.b));CH=smoothstep(.12,.42,(hi-lo)/max(hi,.001));}
 vec3 dg=det(0,p,3.1,w,.5);dg=pow(max(dg,0.),vec3(1.55));vec3 a=mac*mix(vec3(1.),clamp(dg,.2,2.6),.85*FD+.15);vec2 nb=nrm(0,p,3.1,w)*.9;float ro=.93;float hg=lum(dg);
 // 翻土、踩踏
 float dk=smoothstep(.25,.75,dirt+(hg-1.)*-.25+(big-.5)*.5);if(dk>.004){vec3 dd=det(1,p,2.7,w*.5,.6);vec3 tr_=mix(mac,vec3(.130,.094,.060)*(.7+.6*lum(mac)/.13*.5),clamp(trp.r*1.1-gm.y,0.,1.)*.8*(1.-uSnw*.55));vec3 straw=vec3(.235,.185,.092)*(.55+.55*hg)*(.8+.4*big);vec3 mud=mix(tr_*dd,straw,.55*trp.r*smoothstep(.1,.4,gm.x)*(1.-gm.y)*smoothstep(.25,.62,texture(uNoise,p/5.3).g+.12));a=mix(a,mud,dk*.94);nb=mix(nb,nrm(1,p,2.7,w*.5)*1.1,dk);ro=mix(ro,.86,dk);}
 // 垄沟
 float rs=gm.a*2.-1.,ra=abs(rs);if(ra>.04){vec2 q=vec2(p.x*.9928+p.y*.1197+9.*sin(p.y/210.),-p.x*.1197+p.y*.9928+10.*sin(p.x/260.+1.));float k=(rs>0.?q.y:q.x)*4.6+texture(uNoise,p/14.).r*1.6,fw=fwidth(k),fa=(1.-smoothstep(.7,2.6,fw))*ra*(1.-trp.r*.7);float s=sin(k);a*=1.-fa*(.20-.24*s);vec2 dir=rs>0.?vec2(.1197,.9928):vec2(.9928,-.1197);nb-=dir*cos(k)*fa*.42;}
 if(L.r>.01){float k=smoothstep(.2,.7,L.r+(lum(dg)-1.)*.2);a=mix(a,mac*det(3,p,2.4,w,.75),k);nb=mix(nb,nrm(3,p,2.4,w),k);}
 if(L.a>.01){float k=smoothstep(.15,.75,L.a+(big-.5)*.6);vec3 ds=det(6,p,uSnw>.01?4.2:3.0,w,.5);a=mix(a,mac*mix(ds,vec3(1.),uSnw*.55),k);nb=mix(nb,nrm(6,p,uSnw>.01?4.2:3.0,w)*mix(1.1,.55,uSnw),k);ro=mix(ro,mix(.9,.62,uSnw),k);}
 if(L.g>.01){vec3 dr=det(4,p,5.2,w*.4,.55);float k=smoothstep(.25,.62,L.g+(lum(dr)-1.)*.35);a=mix(a,mac*dr,k);nb=mix(nb,nrm(4,p,5.2,w*.4)*1.5,k);ro=mix(ro,.82,k);dk*=1.-k;}
 if(L.b>.01){vec3 dp=det(5,p,2.2,w*.5,.7);float k=smoothstep(.2,.6,L.b+(lum(dp)-1.)*.3);a=mix(a,mac*dp,k);nb=mix(nb,nrm(5,p,2.2,w*.5)*1.2,k);ro=mix(ro,.7,k);dk*=1.-k;}
 if(cob>.01){vec3 dc=det(2,p,2.6,vec2(0.),.7);a=mix(a,mac*dc*mix(.85,1.1,big),cob);nb=mix(nb,nrm(2,p,2.6,vec2(0.))*1.1,cob);ro=mix(ro,.66,cob);}
 float cg=smoothstep(.12,.5,crop);a*=mix(1.,.76,cg*fn);N=normalize(N+vec3(nb.x,0.,nb.y)*.78*FD);
 // 积水：洼地、车辙、水田
 float pud=smoothstep(.60,.74,texture(uNoise,p/23.).r*.6+texture(uNoise,p/7.).g*.4+wet*.18)*dk*(1.-cob)*FD*step(.02,wet+trp.r*.3);pud=max(pud,smoothstep(.70,.86,wet+(texture(uNoise,p/11.).g-.5)*.16-hg*.03))
#ifdef FINE
;pud*=smoothstep(.93,.985,normalize(vN).y)
#endif
;float ice=uSnw>.01?1.:0.;ro=mix(ro,mix(.07,.24,ice),pud);a=mix(a,a*mix(.55,.92,ice),pud);vec2 rp=(texture(uNoise,p/3.1+uTime*vec2(.031,.017)).rg+texture(uNoise,p/1.7-uTime*vec2(.022,.029)).gb-1.)*.07*(1.-ice);N=normalize(mix(N,vec3(rp.x,1.,rp.y),pud*.97));a*=1.-.28*min(wet,.8)*(1.-ice)-.12*dk*(1.-uSnw);
 float sh=min(shadow(vP,max(dot(N,uSun),0.)),1.)*cloudSh(p);float ao=1.-.35*cg*fn-.25*trp.g-.18*L.r*FD;
#ifdef FINE
ao*=vT.x;
#endif
vec3 c=shade(a,N,normalize(uCam-vP),ro,0.,sh,ao,vP);oC=vec4(fog(c,vP),1.);}`})}
export const GL_=(P,a)=>[{c:a.grC,n:a.grN,m:[.351,.327,.12]},{c:a.diC,n:a.diN,m:[.073,.044,.031]},{c:a.coC,n:a.coN,m:[.13,.12,.11]},'leaf','rock',P.sh,P.sp];
// ---------- 水面 ----------
export function water(W,P,q){const G=new T.Group,X=[],A=[],B=[],I=[];
 const strip=r=>{const L=r.L,n=L.length,o=X.length/3,C=6;let c=0;for(let i=0;i<n;i++){const p=L[i];if(max(abs(p[0]),abs(p[1]))>900){continue}const a=L[max(0,i-1)],b=L[min(n-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,fx=(b[0]-a[0])/l,fz=(b[1]-a[1])/l,f=r.lv[0]<r.lv[n-1]?-1:1,w=r.hw*1.3+3.5,cut=i>0&&max(abs(L[i-1][0]),abs(L[i-1][1]))<=900&&c>0;for(let k=0;k<=C;k++){const s=k/C*2-1;X.push(p[0]-fz*s*w,r.lv[i],p[1]+fx*s*w);A.push(fx*f,fz*f,r.deep?1:0,abs(s)*w-r.hw);B.push(0)}if(cut){const e=o+c*(C+1);for(let k=0;k<C;k++){const u=e-(C+1)+k;I.push(u,u+1,e+k,u+1,e+k+1,e+k)}}c++}};
 for(const r of W.rv)strip(r);
 for(const l of W.lk)if(!l.ice){const e=l.e,o=X.length/3,N=48,RR=5;X.push(e[0],l.y,e[1]);A.push(0,0,1,-20);B.push(1);for(let j=1;j<=RR;j++)for(let i=0;i<N;i++){const a=i/N*2*PI,k=j/RR*1.55,c=cos(e[5]||0),s=sin(e[5]||0),u=cos(a)*e[2]*k,v=sin(a)*e[3]*k;X.push(e[0]+u*c-v*s,l.y,e[1]+u*s+v*c);A.push(0,0,1,-20+j*4);B.push(1)}for(let i=0;i<N;i++){const n=(i+1)%N;I.push(o,o+1+n,o+1+i);for(let j=0;j<RR-1;j++){const a=o+1+j*N+i,b=o+1+j*N+n;I.push(a,b,a+N,b,b+N,a+N)}}}
 if(W.sea){const s=W.sea,o=X.length/3,D=[-46,-20,0,20,45,90,200,500,1500,6000,11000],M=60;for(let j=0;j<D.length;j++)for(let i=0;i<=M;i++){const t=(i/M*2-1),a=Math.sign(t)*abs(t)**2*9000,d=s.d+D[j];X.push(s.nx*d-s.nz*a,s.y,s.nz*d+s.nx*a);A.push(-s.nx,-s.nz,1,-D[j]);B.push(2)}for(let j=0;j<D.length-1;j++)for(let i=0;i<M;i++){const k=o+j*(M+1)+i;I.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1)}}
 if(!I.length)return null;const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(X),3));g.setAttribute('aA',new T.BufferAttribute(new Float32Array(A),4));g.setAttribute('aB',new T.BufferAttribute(new Float32Array(B),1));g.setIndex(I);
 const m=new T.Mesh(g,mat({d:HGT,dw:false,blend:'pre',tr:true,side:T.DoubleSide,u:{uWd:{value:new V3(...P.w)},uWt:{value:new V3(...P.wt)},uQ:{value:P.q},uIce:{value:0}},v:`in vec4 aA;in float aB;out vec3 vP;out vec4 vA;out float vB;void main(){vP=position;vA=aA;vB=aB;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,f:/* glsl */`in vec3 vP;in vec4 vA;in float vB;uniform vec3 uWd,uWt;uniform float uQ;
 vec2 rip(vec2 p,float s,vec2 o){vec2 q=p/s+o;float e=.012;float a=texture(uNoise,q).g,b=texture(uNoise,q+vec2(e,0.)).g,c=texture(uNoise,q+vec2(0.,e)).g;return vec2(a-b,a-c)/e*.06;}
 void main(){vec2 p=vP.xz;float in_=step(max(abs(p.x),abs(p.y)),597.);float dep=mix(max(0.,-vA.w*.10),vP.y-hgt(p),in_);if(dep<-.02)discard;float D=length(uCam-vP);vec3 V=(uCam-vP)/D;vec2 fl=vA.xy;float t=uTime,near=1.-smoothstep(60.,420.,D);vec2 n;float sp=vB<.5?mix(1.15,.65,vA.z):0.;
 if(vB<.5){float f0=fract(t*.16),f1=fract(t*.16+.5),k=abs(f0*2.-1.);vec2 a=rip(p-fl*sp*f0*6.2,5.2,vec2(0.))+rip(p-fl*sp*f0*6.2,1.9,vec2(.3))*.55,b=rip(p-fl*sp*f1*6.2,5.2,vec2(.41,.17))+rip(p-fl*sp*f1*6.2,1.9,vec2(.7))*.55;n=mix(a,b,k)*mix(.62,.40,vA.z);}
 else if(vB<1.5)n=(rip(p,6.,t*vec2(.020,.011))+rip(p,2.3,-t*vec2(.031,.022))*.6)*.30;
 else{n=rip(p,24.,t*vec2(.020,.014)-fl*t*.02)*1.4+rip(p,8.,-t*vec2(.026,.019))*.9+rip(p,2.6,t*vec2(.05,.04))*.5;}
 n*=mix(.16,1.,near)*(1.-.75*smoothstep(300.,1600.,D));vec3 N=normalize(vec3(n.x,1.,n.y));float nv=max(dot(N,V),.03);float F=.02+.98*pow(1.-nv,5.);F=min(F,.86);
 vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sk=skyDir(normalize(R+vec3(0.,.02,0.)),2.2);float lo=smoothstep(.22,.02,R.y)*(vB>1.5?0.:.72);sk=mix(sk,uGnd*.55+vec3(.012,.018,.008),lo);
 float sh=shadow(vP,.8)*cloudSh(p);vec3 li=uSunC*max(uSun.y,0.)*sh*.42+amb(vec3(0,1,0))*.9;float al=1.-exp(-dep*uQ*1.9);vec3 body=mix(uWt,uWd,smoothstep(.15,2.2,dep)*(1.-min(uQ*.34,.7)));
 vec3 hv=normalize(uSun+V);float gl=pow(max(dot(N,hv),0.),420.)*7.+pow(max(dot(N,hv),0.),60.)*.18;
 // 白沫：贴岸、浅滩急流、海浪
 float fn=texture(uNoise,p/2.4-fl*t*.10*sp).g*.6+texture(uNoise,p/.9+fl*t*.05).r*.4;float fo=smoothstep(.10,.0,dep)*.42*smoothstep(.40,.62,fn);if(vB<.5)fo+=smoothstep(.62,.80,fn)*smoothstep(.62,.18,dep)*(1.-vA.z*.6)*.55;
 if(vB>1.5){float w=sin(dep*3.4+t*.75+texture(uNoise,p/43.).r*5.);fo+=smoothstep(.55,.98,w)*smoothstep(1.5,.05,dep)*smoothstep(.34,.60,fn)*.95;fo+=smoothstep(.72,.86,texture(uNoise,p/31.+t*.008).g*.6+fn*.4)*.22*near;}
 fo=clamp(fo,0.,.92);float a=al*(1.-F)+F;vec3 c=body*li*al*(1.-F)+sk*F+uSunC*gl*sh*F*2.2;vec3 fc=vec3(.78,.80,.80)*li;c=mix(c,fc,fo);a=mix(a,1.,fo);
 float ed=vB<.5?1.-smoothstep(720.,860.,max(abs(p.x),abs(p.y))):1.;ed*=smoothstep(-.02,.05,dep);a*=ed;c*=ed;vec3 fg=fog(c/max(a,.02),vP);oC=vec4(fg*a,a);}`}));m.frustumCulled=false;m.renderOrder=4;G.add(m);return G}
// ---------- 石头 ----------
export function rocks(W,P,LY,S){const V=4,geos=[];const h=(x,y,z)=>{const s=sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return s-Math.floor(s)},vn=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=x-i,g=y-j,e=z-k,u=f*f*(3-2*f),v=g*g*(3-2*g),w=e*e*(3-2*e),L=(a,b,t)=>a+(b-a)*t;return L(L(L(h(i,j,k),h(i+1,j,k),u),L(h(i,j+1,k),h(i+1,j+1,k),u),v),L(L(h(i,j,k+1),h(i+1,j,k+1),u),L(h(i,j+1,k+1),h(i+1,j+1,k+1),u),v),w)};
 for(let q=0;q<V;q++){const g=new T.IcosahedronGeometry(1,7),p=g.attributes.position;/* 几刀切面 + 噪声 */const C=[...Array(7)].map((_,i)=>{const a=h(q,i,1)*6.283,b=h(q,i,2)*1.7-.35;return[cos(a)*cos(b),sin(b),sin(a)*cos(b),.52+.34*h(q,i,3)]});for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=1;for(const c of C){const d=x*c[0]+y*c[1]+z*c[2];if(d>c[3])l=min(l,c[3]/d)}l*=1+.20*(vn(x*2.1+q*7,y*2.1,z*2.1)-.5)+.10*(vn(x*5+q,y*5,z*5)-.5);p.setXYZ(i,x*l,y*l*(.62+.2*h(q,9,1)),z*l*(.72+.4*h(q,8,1)))}const m=mergeV(g);m.computeVertexNormals();geos.push(m)}
 const Gp=new T.Group;Gp.userData.sh=[];const M=mat({u:{uLC:{value:LY.c},uLN:{value:LY.n},uK:{value:new V3(...P.k)},uMk:{value:LY.m[4]},uSnw:{value:P.sn}},v:`in vec4 iA;in vec4 iB;out vec3 vP;out vec3 vN;out vec3 vL;out float vR;void main(){float c=cos(iB.x),s=sin(iB.x);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vL=position*iA.w;vP=R*vL+iA.xyz;vN=R*normal;vR=iB.y;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,f:`precision highp sampler2DArray;in vec3 vP;in vec3 vN;in vec3 vL;in float vR;uniform sampler2DArray uLC,uLN;uniform vec3 uK,uMk;uniform float uSnw;void main(){vec3 N=normalize(vN),b=pow(abs(N),vec3(4.));b/=b.x+b.y+b.z;vec3 p=vL/2.1+vR;vec3 a=texture(uLC,vec3(p.zy,4)).rgb*b.x+texture(uLC,vec3(p.xz,4)).rgb*b.y+texture(uLC,vec3(p.xy,4)).rgb*b.z;a/=uMk;a=mix(vec3(dot(a,vec3(.333))),a,.5);vec3 n=(texture(uLN,vec3(p.zy,4)).rgb*b.x+texture(uLN,vec3(p.xz,4)).rgb*b.y+texture(uLN,vec3(p.xy,4)).rgb*b.z)*2.-1.;N=normalize(N+vec3(n.x,0.,n.y)*.9);a*=uK*(.72+.4*vR);float ms=smoothstep(.55,.85,N.y+(texture(uNoise,vP.xz/3.).g-.5)*.8);a=mix(a,vec3(.085,.095,.035),ms*.32*(1.-uSnw));a=mix(a,vec3(.68,.71,.77),smoothstep(.45,.75,N.y)*uSnw);float ao=clamp(.45+.6*(vL.y+.3),.4,1.);oC=vec4(fog(shade(a,N,normalize(uCam-vP),.85,0.,shadow(vP,.6)*cloudSh(vP.xz),ao,vP),vP),1.);}`}),D=mat({side:T.DoubleSide,v:`in vec4 iA;in vec4 iB;void main(){float c=cos(iB.x),s=sin(iB.x);vec3 l=position*iA.w;gl_Position=projectionMatrix*viewMatrix*vec4(vec3(c*l.x+s*l.z,l.y,-s*l.x+c*l.z)+iA.xyz,1.);}`,f:`void main(){oC=vec4(1.);}`});
 for(let q=0;q<V;q++){const L=W.K.filter(e=>e[0]===q);if(!L.length)continue;const g=new T.InstancedBufferGeometry;for(const k in geos[q].attributes)g.setAttribute(k,geos[q].attributes[k]);g.setIndex(geos[q].index);const A=new Float32Array(L.length*4),B=new Float32Array(L.length*4);L.forEach((e,i)=>{A.set([e[1],W.y(e[1],e[2])+e[3]*.10,e[2],e[3]],i*4);B.set([e[4],(e[4]*7.13)%1,0,0],i*4)});g.setAttribute('iA',new T.InstancedBufferAttribute(A,4));g.setAttribute('iB',new T.InstancedBufferAttribute(B,4));g.instanceCount=L.length;g.boundingSphere=new T.Sphere(new V3,1e6);const m=new T.Mesh(g,M);m.frustumCulled=false;Gp.add(m);for(const s of S.scene){const d=new T.Mesh(g,D);d.frustumCulled=false;s.add(d);Gp.userData.sh.push(d)}}return Gp}
const mergeV=g=>{const p=g.attributes.position,m=new Map,P=[],I=[];for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();let j=m.get(k);if(j===undefined){j=P.length/3;m.set(k,j);P.push(p.getX(i),p.getY(i),p.getZ(i))}I.push(j)}const o=new T.BufferGeometry;o.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));o.setIndex(I);return o};
