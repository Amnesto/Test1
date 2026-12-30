import * as T from 'three';
import {LIT} from './glsl.js';import {heroOf,tidy} from './hires.js';import {hair} from './mane.js';import {want} from './kit.js';import {redye} from './dye.js';
const V3=T.Vector3,{sin,cos,min,max,abs,hypot}=Math;
export const U={};const u=(k,v)=>U[k]={value:v};
const SUN=new V3(-.55,.60,.50).normalize();
u('uFg',new T.Vector4(1,1,0,1));u('uUw',new T.Vector4(0,0,0,0));u('uClr',0);u('uTod',new T.Vector4(0,0,0,0));u('uGlo',new T.Color().setRGB(1.05,.96,.80,T.LinearSRGBColorSpace));u('uDisc',new T.Color().setRGB(1,.9,.72,T.LinearSRGBColorSpace));u('uTwA',new T.Color(0,0,0));u('uTwB',new T.Color(0,0,0));u('uLn',0);u('uLp',Array.from({length:8},()=>new T.Vector4));u('uLc',Array.from({length:8},()=>new T.Vector3));u('uFgC',new T.Color().setRGB(.545,.61,.69,T.LinearSRGBColorSpace));u('uSun',SUN);u('uSunC',new T.Color(3.05,2.78,2.35));u('uZen',new T.Color(.34,.45,.68));u('uHor',new T.Color(.52,.56,.62));u('uGnd',new T.Color(.17,.155,.115));u('uCam',new V3);u('uWind',new V3(1.15,.10,-.42));u('uSoft',0);u('uTime',0);u('uDst',new T.Color().setRGB(.62,.52,.40,T.LinearSRGBColorSpace));u('uWorn',0);u('uSoi',new T.Color().setRGB(.225,.162,.099,T.LinearSRGBColorSpace));u('uBio',new T.Vector4(0,0,0,0));u('uBi2',new T.Vector4(0,1,0,0));u('uSh0',null);u('uSh1',null);u('uSM0',new T.Matrix4);u('uSM1',new T.Matrix4);u('uSM2',new T.Matrix4);u('uShT',new T.Vector4(1/2048,1/2048,1/4096,1/2048));u('uShB',new V3(1e-4,1e-3,1e-3));u('uNoise',null);u('uSky',null);u('uShOn',1);u('uGT',null);u('uTr',null);u('uHT',null);u('uGM',null);u('uGC',null);
export const GQ={shq:1}; // 着色器用哪一档写法，换画质时改
export const mat=(o)=>{const m=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...U,...(o.u||{})},vertexShader:LIT+(o.d||'')+o.v,fragmentShader:'#define FRAG\n'+LIT+(o.d||'')+'layout(location=0) out vec4 oC;\n'+o.f,side:o.side??T.FrontSide,transparent:!!o.tr,depthWrite:o.dw??true,depthTest:o.dt??true,defines:{SHQ:GQ.shq,...(o.def||{})}});if(o.blend){m.blending=T.CustomBlending;m.blendSrc=T.OneFactor;m.blendDst=o.blend==='add'?T.OneFactor:T.OneMinusSrcAlphaFactor;m.blendEquation=T.AddEquation;/* 透明度通道记下“后面的东西还露出几成”，环境遮蔽只压露出来的部分，不压烟和水 */m.blendSrcAlpha=T.ZeroFactor;m.blendDstAlpha=o.blend==='add'?T.OneFactor:T.OneMinusSrcAlphaFactor}if(o.a2c)m.alphaToCoverage=true;return m};
// ---------- 载入 ----------
const base=new URL('../assets/',import.meta.url).href,FRESH={cache:'no-cache'}; // 先问服务器变没变：没变就用本地存的，变了才重下，免得新旧文件混着用
const bytes=t=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(t).buffer;const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer};
export class Loader{constructor(cb){this.cb=cb;this.n=0;this.d=0}
 tick(p){this.n++;return p.then(r=>{this.d++;this.cb?.(this.d/this.n,this.d,this.n);return r})}
 json(f){return this.tick(fetch(base+f,FRESH).then(r=>r.json()))}
 bin(f){return this.tick(fetch(base+f.replace('.bin','.b64.json'),FRESH).then(r=>{if(!r.ok)throw new Error(f);return r.json()}).then(([t])=>bytes(t)))}
 // 兵种包：一个文件里装着 [参数, 模型, 颜色贴图, 法线贴图]，见 pack.py
 unit(k){return this.tick(fetch(new URL(`../units/${k}.json`,import.meta.url),FRESH).then(r=>{if(!r.ok)throw new Error(k);return r.json()}).then(async([m,b,c,n])=>{const w=s=>'data:image/webp;base64,'+s,[tc,tn]=await Promise.all([c&&this.img(w(c),{srgb:true,an:4}),n&&this.img(w(n),{an:4})]);return redye(k,{m,b:bytes(b),c:tc,n:tn})}))}
 tex(f,o){return this.tick(this.img(base+f,o))}
 img(f,o={}){return new Promise((ok,no)=>new T.TextureLoader().load(f,t=>{t.flipY=false;if(o.srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=o.rep?T.RepeatWrapping:T.ClampToEdgeWrapping;if(o.wx)t.wrapS=T.RepeatWrapping;t.anisotropy=o.an||4;t.generateMipmaps=o.mip!==false;t.minFilter=o.mip===false?T.LinearFilter:T.LinearMipmapLinearFilter;ok(t)},undefined,()=>no(new Error(f.slice(0,80)))))}}
const attr=(buf,e,Ty,n,norm)=>new T.BufferAttribute(new Ty(buf,e[0],e[1]),n,norm);
export function geo(buf,e,skin){const g=new T.BufferGeometry;g.setAttribute('position',attr(buf,e.V,Float32Array,3));g.setAttribute('normal',attr(buf,e.N,Int8Array,4,true));g.setAttribute('uv',attr(buf,e.U,Uint16Array,2,true));if(skin){const nb=e.J[1]/e.verts;/* 每顶点骨骼数：人马 4，火炮 2 */g.setAttribute('aJ',attr(buf,e.J,Uint8Array,nb));g.setAttribute('aW',attr(buf,e.W,Uint8Array,nb,true))}g.setAttribute('color',attr(buf,e.C,Uint8Array,4,true));g.setIndex(new T.BufferAttribute(e.idx32?new Uint32Array(buf,e.I[0],e.I[1]):new Uint16Array(buf,e.I[0],e.I[1]),1));return g}
const inst=(g,n)=>{const q=new T.InstancedBufferGeometry;for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);q.instanceCount=n;q.boundingSphere=new T.Sphere(new V3,1e6);return q};
// ---------- 阴影 ----------
// 三级：0 近、1 中（和 0 一样每帧画，什么都投影）；2 远，只有树、房子这些不动的，走开一段才重画。1、2 拼在一张双倍宽的图上，省一个贴图位
export class Shadows{constructor(R,size,far=1500){this.R=R;this.s=size;this.far_=far;this.rt=[0,1].map(i=>{const w=size*(1+i),d=new T.DepthTexture(w,size,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;return new T.WebGLRenderTarget(w,size,{depthTexture:d,format:T.RedFormat,type:T.UnsignedByteType})});this.cam=[0,1,2].map(()=>new T.OrthographicCamera);this.scene=[new T.Scene,new T.Scene];this.far=new T.Scene;this.fk='';this.fd=0;U.uSh0.value=this.rt[0].depthTexture;U.uSh1.value=this.rt[1].depthTexture;U.uShT.value.set(1.25/size,1.25/size,.625/size,1.25/size)}
 // 远处那一级要重画（树倒了、房子塌了）
 stale(){this.fk=''}
 one(i,fx,fy,fz,r){const c=this.cam[i],t=2*r/this.s,K=i===2?r*1.3+300:420;c.left=-r;c.right=r;c.top=r;c.bottom=-r;c.near=1;c.far=i===2?K*2:900;c.updateProjectionMatrix();c.position.set(0,0,0);c.up.set(0,1,0);c.lookAt(-SUN.x,-SUN.y,-SUN.z);c.updateMatrixWorld();const p=new V3(fx,fy,fz).applyMatrix4(c.matrixWorldInverse.copy(c.matrixWorld).invert());p.x=Math.round(p.x/t)*t;p.y=Math.round(p.y/t)*t;p.applyMatrix4(c.matrixWorld);c.position.copy(p).addScaledVector(SUN,K);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();U['uSM'+i].value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);/* 偏移：一格半左右，至少几厘米 */U.uShB.value.setComponent(i,max([.07,.16,.8][i],t*[1.3,1.5,1.6][i])/(c.far-c.near));
  const rt=this.rt[i?1:0],x=i===2?this.s:0;rt.viewport.set(x,0,this.s,this.s);rt.scissor.set(x,0,this.s,this.s);rt.scissorTest=true;U.uShOn.value=0;this.R.setRenderTarget(rt);this.R.clear();this.R.render(i===2?this.far:this.scene[i],c);U.uShOn.value=1}
 render(fx,fy,fz,r0,r1){this.one(0,fx,fy,fz,r0);this.one(1,fx,fy,fz,r1);/* 远级：镜头挪了一截、太阳动了、有东西塌了才重画 */const r=max(this.far_,r1*2.2),g=r*.12,k=[Math.round(fx/g),Math.round(fz/g),r|0,SUN.x.toFixed(3),SUN.y.toFixed(3),this.far.children.length].join();if(k!==this.fk||++this.fd>240){this.fk=k;this.fd=0;this.one(2,Math.round(fx/g)*g,fy,Math.round(fz/g)*g,r)}this.R.setRenderTarget(null)}}// ---------- 地形 ----------
const TER=/* glsl */`
#define GAL .84
uniform sampler2D uGN,uFC,uGrC,uGrN,uDiC,uDiN,uCoC,uCoN;`;
export function terrain(W,tx,q,M0,cut=0){/* cut：中间这么大一块不画，留给细地形 */const n=W.n,ax=W.axis,st=q.terr||1,ids=[];for(let i=0;i<n;i+=st)ids.push(i);if(ids[ids.length-1]!==n-1)ids.push(n-1);const m=ids.length,P=new Float32Array(m*m*3),N=new Int8Array(m*m*4),h=W.h;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const a=ids[i],b=ids[j],k=j*m+i;P[k*3]=ax[a];P[k*3+1]=h[b*n+a];P[k*3+2]=ax[b];const a0=max(0,a-1),a1=min(n-1,a+1),b0=max(0,b-1),b1=min(n-1,b+1);const v=new V3(-(h[b*n+a1]-h[b*n+a0])/(ax[a1]-ax[a0]),1,-(h[b1*n+a]-h[b0*n+a])/(ax[b1]-ax[b0])).normalize();N[k*4]=v.x*127;N[k*4+1]=v.y*127;N[k*4+2]=v.z*127}
 const pa=new T.BufferAttribute(P,3),na=new T.BufferAttribute(N,4,true),G=new T.Group,C=8,cs=Math.ceil((m-1)/C);
 const M=M0||mat({d:TER,u:tx,v:`out vec3 vP;out vec3 vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,f:`in vec3 vP;in vec3 vN;
 uniform sampler2D uGC,uGM,uTr;
 void main(){vec2 p=vP.xz;float dist=length(vP-uCam);vec2 gu=(p+700.)/1400.;float inn=smoothstep(698.,660.,max(abs(p.x),abs(p.y)));vec3 mac=mix(texture(uFC,(p+6000.)/12000.).rgb,texture(uGC,gu).rgb,inn);mac=bio(mac,p);vec4 gm=texture(uGM,gu)*inn;gm.x*=1.-uBi2.x;gm.yz*=vec2(mix(1.,uBi2.y,.6),uBi2.y);vec4 gn=texture(uGN,gu);vec4 trp=texture(uTr,gu)*inn;
 vec3 N=normalize(vN);if(inn>0.){vec2 q=gn.xy*2.-1.;N=normalize(mix(N,vec3(q.x,sqrt(max(.05,1.-dot(q,q))),q.y),inn*.85));}
 float wet=gn.z*inn;float dirt=clamp(gm.y+trp.r*.72,0.,1.);float cob=smoothstep(.35,.65,gm.z);float crop=gm.x*(1.-trp.r);
 float fd=1.-smoothstep(220.,1100.,dist);float fn=1.-smoothstep(60.,320.,dist);
 vec2 w=(texture(uNoise,p/60.).rg-.5)*1.2;vec3 g1=texture(uGrC,p/3.1+w*.3).rgb,g2=texture(uGrC,p.yx/11.7+w).rgb;vec3 gr=g1/vec3(.351,.327,.12),gr2=g2/vec3(.351,.327,.12);vec3 det=mix(gr2,gr*.6+gr2*.4,fd);det=mix(vec3(dot(det,vec3(.333))),det,.5);det=pow(max(det,0.),vec3(1.7));
 vec3 d1=texture(uDiC,p/2.7).rgb,d2=texture(uDiC,p.yx/9.3).rgb;vec3 dd=(d1*.6+d2*.4);dd/=vec3(.066,.046,.036);dd=mix(vec3(dot(dd,vec3(.333))),dd,.6);
 float big=texture(uNoise,p/210.).g*.5+texture(uNoise,p/37.).b*.5;mac=mix(vec3(dot(mac,vec3(.33))),mac,1.12)*GAL;mac*=.80+.40*big;
 vec3 mud=vec3(.118,.082,.052)*dd*(.75+.5*big);vec3 a=mac*mix(vec3(1.),clamp(det,.2,2.6),.85*fd+.15);
 float dk=smoothstep(.25,.75,dirt+(dot(det,vec3(.33))-1.)*-.25+ (big-.5)*.5);vec3 straw=vec3(.235,.185,.092)*(.55+.55*dot(det,vec3(.33)))*(.8+.4*big);mud=mix(mud,straw,.55*trp.r*smoothstep(.1,.4,gm.x)*(1.-gm.y)*smoothstep(.25,.62,texture(uNoise,p/5.3).g+.12));a=mix(a,mix(mac*1.05,mud,.62),dk*.92);
 float bare=uBi2.x*(1.-uBi2.w)*smoothstep(.62,.30,texture(uNoise,p/19.).g);a=mix(a,uBio.rgb*1.22*vec3(dot(dd,vec3(.36)))*(.62+.62*big),bare*.88*fd);dk*=1.-uBi2.x*.7;
 vec3 cb=texture(uCoC,p/2.6).rgb;a=mix(a,cb*1.05*mix(.75,1.1,big),cob);
 float cg=smoothstep(.12,.5,crop);a*=mix(1.,.80,cg*fn);
 vec4 n1=texture(uGrN,p/3.1+w*.3),n2=texture(uDiN,p/2.7),n3=texture(uCoN,p/2.6);vec2 nb=mix((n1.xy*2.-1.)*.9,(n2.xy*2.-1.)*1.1,dk);nb=mix(nb,(n3.xy*2.-1.)*1.1,cob);nb*=fd;N=normalize(N+vec3(nb.x,0.,nb.y)*.75);
 float pud=smoothstep(.60,.74,texture(uNoise,p/23.).r*.6+texture(uNoise,p/7.).g*.4+wet*.18)*dk*(1.-cob)*fd;float ro=mix(.92,.55,dk*.8);ro=mix(ro,.62,cob);ro=mix(ro,.10,pud);a=mix(a,a*.42,pud);N=normalize(mix(N,vec3(0,1,0),pud*.95));a*=1.-.25*wet-.16*dk;
 float sh=min(shadow(vP,max(dot(N,uSun),0.)),1.)*cloudSh(p);float ao=1.-.35*cg*fn-.25*trp.g;vec3 c=shade(a,N,normalize(uCam-vP),ro,0.,sh,ao,vP);oC=vec4(fog(c,vP),1.);}`});
 for(let b=0;b<C;b++)for(let a=0;a<C;a++){const I=[],x0=a*cs,x1=min(m-1,x0+cs),z0=b*cs,z1=min(m-1,z0+cs);for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){const k=j*m+i;if(cut&&P[k*3]>-cut-.1&&P[k*3+3]<cut+.1&&P[k*3+2]>-cut-.1&&P[(k+m)*3+2]<cut+.1)continue;I.push(k,k+m,k+1,k+1,k+m,k+m+1)}if(!I.length)continue;const g=new T.BufferGeometry;g.setAttribute('position',pa);g.setAttribute('normal',na);g.setIndex(new T.BufferAttribute(new Uint32Array(I),1));const X0=P[(z0*m+x0)*3],X1=P[(z0*m+x1)*3],Z0=P[(z0*m+x0)*3+2],Z1=P[(z1*m+x0)*3+2];let lo=1e9,hi=-1e9;for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const y=P[(j*m+i)*3+1];lo=min(lo,y);hi=max(hi,y)}g.boundingSphere=new T.Sphere(new V3((X0+X1)/2,(lo+hi)/2,(Z0+Z1)/2),hypot(X1-X0,Z1-Z0,hi-lo)/2+2);const me=new T.Mesh(g,M);me.matrixAutoUpdate=false;G.add(me)}return G}
export function heightTex(W){const n=401,i0=W.i0,d=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)d[j*n+i]=W.h[(j+i0)*W.n+i+i0];const t=new T.DataTexture(d,n,n,T.RedFormat,T.FloatType);t.needsUpdate=true;return t}
export const HGT=/* glsl */`
#define GAL .84
uniform sampler2D uHT;float hgt(vec2 p){vec2 q=clamp((p+600.)/3.,0.,399.999);ivec2 i=ivec2(q);vec2 f=q-vec2(i);float a=texelFetch(uHT,i,0).r,b=texelFetch(uHT,i+ivec2(1,0),0).r,c=texelFetch(uHT,i+ivec2(0,1),0).r,d=texelFetch(uHT,i+ivec2(1,1),0).r;return f.x+f.y<1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}`;
// ---------- 庄稼与草 ----------
// ---------- 房屋 ----------
export function buildings(buf,meta,tx,S){const G=new T.Group;for(const k in meta){const e=meta[k],g=new T.BufferGeometry;g.setAttribute('position',attr(buf,e.V,Float32Array,3));g.setAttribute('normal',attr(buf,e.N,Int8Array,4,true));g.setAttribute('uv',attr(buf,e.U,Float32Array,2));g.setAttribute('color',attr(buf,e.C,Uint8Array,4,true));g.computeBoundingSphere();const M=mat({u:{uA:{value:tx[k+'C']},uB:{value:tx[k+'N']}},side:T.FrontSide,v:`in vec4 color;out vec2 vU;out vec3 vP;out vec3 vN;centroid out vec3 vC;void main(){vP=position;vN=normal.xyz;vU=uv;vC=color.rgb;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,f:`in vec2 vU;in vec3 vP;in vec3 vN;centroid in vec3 vC;uniform sampler2D uA,uB;void main(){vec3 a=texture(uA,vU).rgb;vec4 b=texture(uB,vU);float n=texture(uNoise,vP.xz/17.+vP.y*.05).g;a*=.8+.4*n;vec3 N=normalize(vN);N=bump(N,vP,vU,b.xy,1.);oC=vec4(fog(shade(a*vC,N,normalize(uCam-vP),b.z,0.,shadow(vP,.5)*cloudSh(vP.xz),dot(vC,vec3(.33)),vP),vP),1.);}`});const m=new T.Mesh(g,M);G.add(m);const D=mat({side:T.DoubleSide,v:`void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,f:`void main(){oC=vec4(1.);}`});for(const s of[...S.scene,S.far]){const q=new T.Mesh(g,D);s.add(q);(G.userData.sh??=[]).push(q)}}return G}
// 远景雪顶火山（墨西哥战场）：两座锥体，按高度和坡向着色
export function volcano(){const P=[],N=[],I=[],hs=(n)=>{const x=sin(n*127.1)*43758.5453;return x-Math.floor(x)};for(const[cx,cz,R,H,sk]of[[-3600,-8600,3300,1750,0],[-900,-9300,3900,1420,1]]){const o=P.length/3,A=72,B=26;for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const t=j/B,a=i/A*2*Math.PI,rg=sin(a*7+cx)*.5+sin(a*13+t*4)*.3+sin(a*23+t*9+cz)*.2,r=R*(t*(1+.10*rg*t)+(j?0.03:0)),y=H*Math.pow(1-t,1.75)*(1+.05*rg*(t<.1?0:1))+(sk?H*.16*Math.exp(-Math.pow((r*cos(a)/R-.28)*6,2))*(1-t):0)-60;P.push(cx+cos(a)*r,y,cz+sin(a)*r)}for(let j=0;j<B;j++)for(let i=0;i<A;i++){const k=o+j*(A+1)+i;I.push(k,k+1,k+A+1,k+1,k+A+2,k+A+1)}}const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,mat({side:T.DoubleSide,v:`out vec3 vP;out vec3 vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,f:`in vec3 vP;in vec3 vN;void main(){vec3 N=normalize(vN);if(N.y<0.)N=-N;float n=texture(uNoise,vP.xz/900.).g*.6+texture(uNoise,vP.xz/310.+vP.y/800.).r*.4;float s=smoothstep(820.,1010.,vP.y+(n-.5)*620.);vec3 c=mix(mix(vec3(.055,.075,.045),vec3(.13,.105,.085),smoothstep(250.,700.,vP.y+(n-.5)*300.)),vec3(.82,.86,.92),s);vec3 o=c*(uSunC*max(dot(N,uSun),0.)*.8+amb(N));oC=vec4(mix(o,uFgC,.50+.40*smoothstep(700.,-60.,vP.y)+.3*uFg.z),1.);}`}));m.frustumCulled=false;return m}
// 远山：一圈随机山脊，veld 平顶山（北面那座像卧狮的是伊散德尔瓦纳），dry/steppe 光秃土山，ea 青山
export function hills(kind){const Q={veld:[260,[.135,.105,.055],[.085,.075,.042],.42],dry:[330,[.24,.185,.115],[.16,.12,.075],.5],steppe:[520,[.15,.135,.075],[.10,.105,.085],.5],ea:[620,[.045,.070,.035],[.075,.085,.070],.52],med:[430,[.115,.115,.060],[.235,.215,.170],.5],low:[110,[.070,.088,.034],[.10,.105,.055],.62],alp:[1500,[.115,.100,.060],[.20,.18,.155],.45]}[kind],A=360,B=22,P=[],I=[],h1=n=>{const x=sin(n*91.7+kind.length*7.3)*43758.5;return x-Math.floor(x)},ns=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f),m=q=>h1(((q%s)+s)%s+s*3.1);return m(i)*(1-u)+m(i+1)*u};
 for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=i/A,t=j/B,an=a*2*Math.PI;let y=0;for(const[s,g,o]of[[7,.55,0],[19,.28,.21],[53,.12,.43],[131,.05,.6]])y+=ns(a*s+o*9+t*s*.12,s)*g;y=max(0,(y-.30)/.7);y*=kind==='veld'?1:.55+.45*ns(a*3,3);if(kind==='veld'){y=min(y*2.3,.62+.06*ns(a*90,90))}const r=5200+t*5200,e=Math.exp(-Math.pow((t-.5-.22*(ns(a*11+4,11)-.5))*(kind==='veld'?4.4:3.4),2));P.push(sin(an)*r,Q[0]*2.6*y*(kind==='veld'?min(1,e*1.7):e)-50,-cos(an)*r)}
 for(let j=0;j<B;j++)for(let i=0;i<A;i++){const k=j*(A+1)+i;I.push(k,k+1,k+A+1,k+1,k+A+2,k+A+1)}
 if(kind==='veld'){const o=P.length/3,nx=60,nz=16;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/nz*2-1,pr=u<.05?u/.05*.35:u<.16?.35+(u-.05)/.11*.62:u<.40?.97-.05*sin(u*40):u<.50?.92-(u-.40)/.10*.38:u<.80?.54-.06*sin(u*23):.48*(1-(u-.80)/.20),w=1-Math.pow(abs(v),2.6);P.push(-1500+u*1500,-40+330*max(0,pr)*(w<.25?w*1.2:.3+.7*min(1,(w-.25)*3)),-3300+v*330+u*160)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=o+j*(nx+1)+i;I.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setIndex(I);g.computeVertexNormals();const f3=v=>'vec3('+v.map(x=>x.toFixed(4)).join(',')+')';const m=new T.Mesh(g,mat({side:T.DoubleSide,v:`out vec3 vP;out vec3 vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,f:`in vec3 vP;in vec3 vN;void main(){vec3 N=normalize(vN);if(N.y<0.)N=-N;float n=texture(uNoise,vP.xz/900.).g*.6+texture(uNoise,vP.xz/310.+vP.y/500.).r*.4;vec3 c=mix(${f3(Q[1])},${f3(Q[2])},smoothstep(.9,.55,N.y+(n-.5)*.4))*(.75+.5*n);vec3 o=c*(uSunC*max(dot(N,uSun),0.)*.85+amb(N));float D=length(vP.xz-uCam.xz);oC=vec4(mix(o,uFgC,clamp(${Q[3].toFixed(2)}*smoothstep(1500.,6500.,D)+.34*smoothstep(260.,-50.,vP.y)*smoothstep(1800.,5000.,D)+.5*uFg.z,0.,1.)),1.);}`}));m.frustumCulled=false;return m}
// ---------- 天空 ----------
// 天空照片：晴天碎积云、多云、阴天各一张（Poly Haven 实拍），用到才下载
const SKF={sun:'sunny',clear:'broken',dull:'over',mist:'over'},SKT={};let skw='';
export function skyFor(w,t){const f=SKF[w]||'broken';if(t){SKT[f]=t;U.uSky.value=t;return}skw=f;if(SKT[f]?.isTexture)U.uSky.value=SKT[f];else if(!SKT[f])SKT[f]=new Loader().tex(`sky2/${f}.webp`,{wx:true}).then(t=>{SKT[f]=t;if(skw===f)U.uSky.value=t},()=>{SKT[f]=null})}
export function sky(){const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,1,3,-1,1,-1,3,1]),3));g.boundingSphere=new T.Sphere(new V3,1e9);const m=new T.Mesh(g,mat({dw:false,v:`out vec3 vD;uniform mat4 uInv;void main(){vec4 p=uInv*vec4(position.xy,1.,1.);vD=p.xyz/p.w-uCam;gl_Position=vec4(position.xy,.99999,1.);}`,f:`in vec3 vD;void main(){vec3 d=normalize(vD);if(uUw.w>0.){oC=vec4(uwCol(d),1.);return;}vec3 c=skyDir(d,0.);c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,1.25)*1.32;float s=dot(d,uSun);if(uTod.x>1.5){/* 星星：只在没有云的地方，越靠天边越暗 */vec3 p=d*210.,i=floor(p),f=fract(p)-.5;float r=h11(dot(i,vec3(1.,57.,113.))),b=h11(dot(i,vec3(27.1,3.7,61.3)));vec2 o=(h22(i.xy+i.z*7.)-.5)*.6;float g=length(f-vec3(o,0.));c+=vec3(.75,.86,1.)*step(.986,r)*smoothstep(.20,.04,g)*(.06+.5*b*b*b*b)*(1.-skK)*smoothstep(.02,.30,d.y)*(1.-smoothstep(.80,.93,uFg.z));}
c+=uDisc*(smoothstep(.99985,.99996,s)*9.+pow(max(s,0.),900.)*1.6+pow(max(s,0.),40.)*.12)*uFg.w;float h=smoothstep(.10,-.01,d.y);c=mix(c,mix(uFgC,uGlo,pow(max(s,0.),6.)*.55*uFg.w),h*mix(.72,1.,uFg.z));oC=vec4(c,1.);}`,u:{uInv:{value:new T.Matrix4}}}));m.frustumCulled=false;m.renderOrder=5;return m}
// ---------- 士兵 ----------
// 行进射击：f0 的小数是上半身朝左右转多少（0 不转），pr 的小数是后坐。腿不动，脚不打滑
export const TWI=/* glsl */`void twi(inout vec3 p,inout vec3 n,float w,float t,float k){if(w<.01)return;k*=w;p.y+=k*.055*max(p.z-.05,0.);p.z-=k*.034;if(t<=0.)return;t=(t-.5)*3.4*w;float c=cos(t),s=sin(t);p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x);n.xz=vec2(c*n.x+s*n.z,c*n.z-s*n.x);}
 /* 坐在飞机里的人跟着机身一起俯仰、侧倾：w>8 时装的是两个角度，末两位说从哪儿截断（腿藏在机身里，免得从肚皮底下伸出来） */
 void tlt(inout vec3 p,inout vec3 n,float w,float s){if(w<8.){p.y+=p.z*w;p*=s;return;}float q=w-16.,c=mod(q,4.);q=floor(q/4.);float r=(mod(q,2048.)/2048.-.5)*6.2831853,e=(floor(q/2048.)/1024.-.5)*3.1415927;if(c>.5){float h=c<1.5?.47:.94;if(c<1.5&&p.y<1.05){p.x=clamp(p.x,-.225,.225);p.z=min(p.z,.34);}if(p.y<h){p.y=h;p.xz=clamp(p.xz,vec2(-.17,-.16),vec2(.17,.14));}}p*=s;float cz=cos(r),sz=sin(r),cx=cos(e),sx=-sin(e);p.xy=vec2(cz*p.x-sz*p.y,sz*p.x+cz*p.y);n.xy=vec2(cz*n.x-sz*n.y,sz*n.x+cz*n.y);p.yz=vec2(cx*p.y-sx*p.z,sx*p.y+cx*p.z);n.yz=vec2(cx*n.y-sx*n.z,sx*n.y+cx*n.z);}`;
const SK=/* glsl */`uniform highp sampler2D uBn;mat4x3 bone(int r,int j){j*=3;vec4 a=texelFetch(uBn,ivec2(j,r),0),b=texelFetch(uBn,ivec2(j+1,r),0),c=texelFetch(uBn,ivec2(j+2,r),0);return mat4x3(a.x,b.x,c.x,a.y,b.y,c.y,a.z,b.z,c.z,a.w,b.w,c.w);}`;
// 某个兵种某一档的网格（马加上鬃毛尾巴），算过就留着
const ungun=(a,l)=>{const g=geo(a.buf,a.meta.lods[l],true);return a.gun||a.big?g:tidy(g)},GEO=new WeakMap,unitGeo=(a,l)=>{let m=GEO.get(a.buf);if(!m)GEO.set(a.buf,m={});return m[l]??=(()=>{const g=ungun(a,l);if(g.userData.stk)m.stk=1;return a.cav&&l<2?t3(hair(g,l)):g})()};
// 后台算好的网格、加了鬃毛的网格 → 画面库的网格
const t3=g=>{if(g.isBufferGeometry)return g;const o=new T.BufferGeometry;for(const k in g.attributes){const a=g.attributes[k];o.setAttribute(k,a.isBufferAttribute?a:new T.BufferAttribute(a.array,a.itemSize,a.normalized))}const i=g.index;o.setIndex(i.isBufferAttribute?i:new T.BufferAttribute(i.array,1));o.userData=g.userData;return o};
export class Troops{
 constructor(assets,anims,S,cap,old){this.clips={};this.bn={};this.S=S;this.types={};this.shm=[];this.group=new T.Group;
  for(const[anim,animBuf]of anims)for(const k in anim){const a=anim[k],w=a.bones*3,h=a.frames;if(old?.bn[k]){this.bn[k]=old.bn[k];this.clips[k]=old.clips[k];continue}const t=new T.DataTexture(new Uint16Array(animBuf,a.off,w*h*4),w,h,T.RGBAFormat,T.HalfFloatType);t.needsUpdate=true;this.bn[k]=t;this.clips[k]=a.clips}
  for(const k in assets){const a=assets[k],sk=new V3(...(!a.cav&&!a.gun&&!a.big&&a.meta.sk||[0,0,0]));/* 这个兵种的脸色，着色器拿它认出手、胳膊、胸口的皮肤 */const L=a.meta.lods.map((e,l)=>{const bg=unitGeo(a,l),g=inst(bg,0);const c=cap[k];for(const n of['iA','iB','iC'])g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(c*4),4).setUsage(T.DynamicDrawUsage));
    const NB=a.gun?[2,2,2,1][l]:[4,3,2,1][l],d={NB,LOD:l,HI:l<3&&!a.gun?1:0,CAV:a.cav?1:0,INF:!a.cav&&!a.gun&&!a.big?1:0,FR:/^fr_/.test(k)?1:0,BARE:/^(rw|eg|ht|my|el|az|zu|gk|mk|pe|ro|ca|se|ga|ri|de)_|_(maa|tlax|nnc)$/.test(k)?1:0,MED:/^(rw|eg|ht|my|yi|zw|nv|el|ji|cu|jn|bk_kab|gk|mk|pe|qn|zo|ro|ca|se|ga|ri|pa|de|ha|xn|mf|um|vk|ag|nm|tg|cr|ay|mo|sg|en|fq|ot|mg)_/.test(k)?1:0};const V=(sh)=>SK+TWI+`in vec4 aJ;in vec4 aW;in vec4 color;in vec4 iA;in vec4 iB;in vec4 iC;out vec3 vP;out vec3 vN;out vec2 vU;centroid out vec4 vC;out vec3 vB;flat out vec2 vI;
    #if LOD==0
    in vec4 aM;centroid out vec4 vM;
    #endif
    mat4x3 sk(int r){ivec4 j=ivec4(aJ);mat4x3 m=bone(r,j.x)*aW.x;float s=aW.x;
    #if NB>1
    m+=bone(r,j.y)*aW.y;s+=aW.y;
    #endif
    #if NB>2
    m+=bone(r,j.z)*aW.z;s+=aW.z;
    #endif
    #if NB>3
    m+=bone(r,j.w)*aW.w;s+=aW.w;
    #endif
    return m*(1./s);}
    #if INF
    float tj(float j){return j==1.?.42:(j>1.5&&j<12.5)||(j>18.5&&j<19.5)?1.:0.;}
    float tw(){float w=tj(aJ.x)*aW.x,s=aW.x;
    #if NB>1
    w+=tj(aJ.y)*aW.y;s+=aW.y;
    #endif
    #if NB>2
    w+=tj(aJ.z)*aW.z;s+=aW.z;
    #endif
    #if NB>3
    w+=tj(aJ.w)*aW.w;s+=aW.w;
    #endif
    return w/s;}
    #endif
    void main(){mat4x3 m=sk(int(iB.x));
    #if LOD<3
    if(iB.z>.01)m=m*(1.-iB.z)+sk(int(iB.y))*iB.z;
    #endif
    #if LOD<3
    if(iC.y>.01)m=m*(1.-iC.y)+sk(int(iC.x))*iC.y;
    #endif
    vec3 p=m*vec4(position,1.);vec3 n=mat3(m)*normal.xyz;
    #if INF
    float ft=fract(iB.x),fk=fract(iC.x);if(ft+fk>0.)twi(p,n,tw(),ft,fk);
    #endif
    float s=iC.z;float cs=cos(iA.w),sn=sin(iA.w);mat3 R=mat3(cs,0.,-sn,0.,1.,0.,sn,0.,cs);tlt(p,n,iC.w,s);p=R*p;vP=p+iA.xyz;vN=R*n;vU=uv;vC=color;vB=position;
    #if LOD==0
    vM=aM;
    #endif
    vI=vec2(floor(iB.w),fract(iB.w));gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
    const TINT=`vec3 tint(vec3 c,vec2 I){float r=smoothstep(.035,.16,c.r-max(c.g,c.b)*1.75);float l=c.r*1.0;if(I.x==1.)c=mix(c,vec3(.13,.21,.10)*l*1.25,r);else if(I.x==2.)c=mix(c,vec3(.12,.16,.33)*l*1.05,r);float h=fract(I.y*7.31);c*=.84+.30*fract(I.y*13.7);return c;}`;
    const dy=a.meta.dye,hx=q=>q.map(h=>{const c=new T.Color(h);return new V3(c.r,c.g,c.b)}),n7=q=>Array.from({length:7},(_,i)=>q[i%q.length]);d.MUS={xb:'.10',xf:'.22',xd:'.05',xu:'.03',xi:'.16',xr:'.14',xj:'.20',xc:'.05',va:'.04',vb:'.09',vr:'.05',vc:'.02',vn:'.02',za:'.05',zb:'.07',zr:'.08',zc:'.02'}[String(k).slice(0,2)]||'.46';if(dy)d.DYE=1;
    // 没有统一军服的年代：贴图透明通道标出外衣与裤子（骑士是底色与纹章），按人换颜色
    const DY=dy?`uniform vec3 uDc[7],uDt[7];uniform vec4 uDb;vec3 dye(vec4 q,vec2 I){float a=(q.a-.7843)/.2157,wt=clamp(a,0.,1.),wc=clamp(-a,0.,1.),l=dot(q.rgb,vec3(.3,.55,.15)),r=fract(I.y*29.7);int i=int(r*uDb.z),j=uDb.w>0.?int(fract(I.y*53.3)*uDb.w):i;vec3 c=mix(q.rgb,uDc[i]*min(l/uDb.x,1.9),wc*.94);return mix(c,uDt[j]*min(l/uDb.y,1.9),wt*.94);}`:`vec3 dye(vec4 q,vec2 I){return q.rgb;}`;
    d.SOFF=!a.cav&&!a.gun?'.07':'.05';if(GEO.get(a.buf)?.stk)d.STK=1;/* 系着黑领巾 */d.INK=a.gun?'1.':'.86';const M=mat({def:d,u:{uBn:{value:this.bn[a.set]},uSk:{value:sk},uPl:{value:new T.Vector4(0,0,0,0)},uA:{value:a.c||null},uB:{value:a.n||null},...(dy?{uDc:{value:n7(hx(dy.c))},uDt:{value:n7(hx(dy.t))},uDb:{value:new T.Vector4(dy.cb,dy.tb,dy.c.length,dy.pair?0:dy.t.length)}}:{})},side:T.DoubleSide,v:V(),f:`in vec3 vP;in vec3 vN;in vec2 vU;centroid in vec4 vC;in vec3 vB;flat in vec2 vI;
    #if LOD==0
    centroid in vec4 vM;/* 精细零件：x 缝里的暗处 · y 金属 · z 粗糙 · w 种类（旧零件是 1，照贴图画） */
    #endif
    uniform sampler2D uA,uB;uniform vec3 uSoi,uDst,uSk;uniform vec4 uPl;uniform float uWorn;
    // 高度场法线：只在凑近时加的细纹
    vec3 grain(vec3 N,vec3 p,float h){vec3 a=dFdx(p),b=dFdy(p),r=cross(b,N),q=cross(N,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*q);return normalize(abs(d)*N-g);}
    float tri(vec3 q,vec3 n){n*=n;return texture(uNoise,q.zy).g*n.x+texture(uNoise,q.xz).g*n.y+texture(uNoise,q.xy).g*n.z;}${TINT}${DY}
    void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 N0=N;float od=1.,mk=1.,hr=0.,ro=.8,me=0.,ao=gl_FrontFacing||LOD>1?1.:INK;/* 领口、袖口的里面也画，不然看得穿 */vec3 c;
    #if HI
    c=dye(texture(uA,vU),vI);vec4 b=texture(uB,vU);
    #if CAV
    /* 灰马：贴图上的斑是硬边的大块，像迷彩。先抹匀，再画成菊花青——深色的网里一个个浅色小圆斑，肩、肚子、臀上多，头和腿上没有 */
    if(vU.x>.5&&vU.y<.62){vec3 t0=texture(uA,vU).rgb;float mx=max(t0.r,max(t0.g,t0.b)),gy=smoothstep(.20,.08,(mx-min(t0.r,min(t0.g,t0.b)))/max(mx,.001))*smoothstep(.02,.05,mx);if(gy>.01){vec2 o=vec2(18./2048.,18./1024.);float L5=dot(textureLod(uA,vU+o,5.).rgb+textureLod(uA,vU-o,5.).rgb+textureLod(uA,vU+vec2(o.x,-o.y),5.).rgb+textureLod(uA,vU+vec2(-o.x,o.y),5.).rgb,vec3(.0833));c*=mix(1.,clamp(L5*1.08/max(dot(t0,vec3(.3333)),.01),.6,2.),gy);
     #if LOD<2
     float am=gy*(.35+.65*fract(vI.y*7.77))*smoothstep(.85,1.05,vB.y)*(1.-smoothstep(1.45,1.75,vB.y))*(1.-smoothstep(12.,45.,length(uCam-vP)));if(am>.01){vec3 p=vB*17.+(texture(uNoise,vB.zy*1.7).rgb-.5)*1.2,ip=floor(p-.5);float f1=9.;for(int e=0;e<8;e++){vec3 g=ip+vec3(e&1,(e>>1)&1,e>>2),h=fract(sin(vec3(dot(g,vec3(127.1,311.7,74.7)),dot(g,vec3(269.5,183.3,246.1)),dot(g,vec3(113.5,271.9,124.6))))*43758.5453);f1=min(f1,length(g+.5+(h-.5)*.7-p));}c*=mix(1.,.74+.42*smoothstep(.62,.22,f1),am);}
     #endif
    }}
    #endif
    me=smoothstep(.49,.53,b.z);ro=me>.5?(b.z-.52)/.48:b.z/.48;ro=clamp(ro,.12,1.);ro=max(ro,mix(.12,.5,smoothstep(8.,40.,length(uCam-vP))));
    #if MED
    if(me>.5){ro=clamp(ro+.17,.40,.8);c*=.86;}/* 锻铁：擦得亮，但不是镜子 */
    #endif
    #if LOD<2
    vec3 sk0=uSk.r>0.?uSk:vec3(.599,.354,.239);float L0=max(dot(c,vec3(.3,.55,.15)),.001),Lk=dot(sk0,vec3(.3,.55,.15)),sn=smoothstep(.36,.18,length(c/L0-sk0/Lk))*smoothstep(min(.05,Lk*.25),min(.12,Lk*.6),L0)*(1.-me);/* 是不是皮肤。肤色深的人按他自己的深浅来认 */
    N=bump(N,vP,vU,b.xy,1.);
    #endif
    #if LOD==2
    {vec2 px=vec2(textureSize(uA,0));vec2 a1=dFdx(vU)*px,a2=dFdy(vU)*px;float mp=.5*log2(max(max(dot(a1,a1),dot(a2,a2)),1.));c=mix(c,dye(vec4(pow(clamp(vC.rgb,0.,1.),vec3(2.2)),vC.a),vI),smoothstep(4.4,6.2,mp));}/* 贴图缩到糊成一团时才换成顶点色，中间渐变 */
    #endif
    #if LOD<2
    {float D=length(uCam-vP),k1=1.-smoothstep(9.,24.,D),k2=1.-smoothstep(2.5,7.,D);if(k1>.01){vec3 q=vB,n=normalize(vN);float w=tri(q*vec3(1.7,1.15,1.7)+vI.y,n),f=tri(q*vec3(7.3,5.1,7.3),n);/* 衣料的褶皱和粗细，铁器的磕碰 */float cl=1.-me,co=1.;hr=1.-smoothstep(.3,.7,vC.a);co=1.-.8*sn;/* 皮肤上没有布纹 */
    #if CAV
    if(vU.x>.5)co=.16;/* 马毛短而贴身，不能像粗布 */if(vU.x>.5&&hr<.5){/* 顺着身子走的短毛，底下筋肉起伏 */float fu=tri(q*vec3(46.,40.,7.)+vI.y*3.,n),mu=tri(q*vec3(3.1,2.6,2.3)+vI.y*5.,n);c*=1.+((fu-.5)*.26*k1+(mu-.5)*.16)*cl;N=normalize(mix(N,grain(N,vP,(mu*.0022+fu*.00035*k1)*cl),.8*k1));ro=mix(ro,.56+.20*fu,cl*.6);}
    #endif
    c*=1.+(f-.5)*mix(.20,.18,me)*co*k1;ro=clamp(ro+(f-.5)*.30*me*k1,.1,1.);N=normalize(mix(N,grain(N,vP,w*.008*cl+f*.0014*cl+f*.0006*me),k1*.8*mix(co,1.,me)));/* co 一格一格地跳，不能乘进高度里，否则噪点会变成一身疤 */if(k2>.01){float t=tri(q*31.,n);c*=1.+(t-.5)*.22*cl*co*k2;/* 布纹：经纬交织，近看才有 */vec2 wv=vec2(vB.x+vB.z,vB.y)*1450.;float px=length(fwidth(wv)),th=sin(wv.x)*sin(wv.y),kw=k2*cl*step(.5,co)*(1.-smoothstep(1.2,3.,px))*(1.-hr);c*=1.+th*.10*kw;ro=mix(ro,max(ro,.86),kw);}ro=mix(ro,.50+.12*f,sn*k1);}if(hr>.5){c*=.34+.95*vC.r;ro=.68;me=0.;}}
    #endif
    #if CAV
    if(vU.x>.5){float w=1.-smoothstep(.0,.02,vU.y-.71);c*=mix(vec3(1.),mix(vec3(.72,.70,.70),vec3(1.35,1.22,1.05),fract(vI.y*5.17)),w);if(me<.5)ro=max(ro,.62);float h1=fract(vI.y*17.31),lg=smoothstep(.62+.3*h1,.05,vB.y)*max(0.,.30+.45*h1+.3*uWorn);c=mix(c,mix(uSoi*.36,uDst*.42,.35)*(.8+.4*h1),min(lg*.8,.85)*(1.-me));}
    #endif
    #else
    c=dye(vec4(pow(clamp(vC.rgb,0.,1.),vec3(2.2)),vC.a),vI);/* 抗锯齿边缘会把插值外推出 0..1，不钳住远处就闪白点 */
    #endif
    #if LOD==0
    if(vM.w<.5){/* 零件库现做的零件：颜色在顶点上，木纹、皮面、布纹、铁锈现算 */float kd=floor(vM.w*255.+.5);if(kd>31.5){kd-=32.;mk=0.;}od=0.;hr=0.;N=N0;c=pow(clamp(vC.rgb,0.,1.),vec3(2.2));me=vM.y;ro=vM.z;float D=length(uCam-vP),k1=1.-smoothstep(5.,18.,D),k2=1.-smoothstep(1.5,6.,D);vec3 q=vB,n=abs(N0);
    if(kd<.5){float a=tri(q*9.+vI.y,n),b=tri(q*vec3(70.,11.,70.),n);c*=1.+(a-.5)*.28*k1+(b-.5)*.16*k2;ro=clamp(ro+(a-.5)*.22*k1+(b-.5)*.16*k2,.14,1.);}
    else if(kd<1.5){float a=texture(uNoise,vec2(q.x*31.+q.z*47.,q.y*1.9)+vI.y).g,b=texture(uNoise,vec2(q.x*83.+q.z*71.,q.y*5.3)).g;c*=1.+(a-.5)*.75*k1+(b-.5)*.40*k2;ro+=(a-.5)*.18;N=normalize(mix(N,grain(N,vP,(b-.5)*.0005),k2*.7));}
    else if(kd<2.5){float a=tri(q*7.+vI.y,n),b=tri(q*53.,n);c*=1.+(a-.5)*.42*k1+(b-.5)*.26*k2;ro=clamp(ro+(a-.5)*.25,.2,1.);N=normalize(mix(N,grain(N,vP,b*.0005),k2*.6));}
    else if(kd<3.5){float a=tri(q*6.+vI.y,n),b=tri(q*37.,n);c*=1.+(a-.5)*.24*k1+(b-.5)*.24*k2;vec2 wv=vec2(q.x+q.z,q.y)*1450.;float px=length(fwidth(wv));c*=1.+sin(wv.x)*sin(wv.y)*.10*k2*(1.-smoothstep(1.2,3.,px));}
    else if(kd<4.5){float b=tri(q*61.,n);c*=1.+(b-.5)*.10*k2;}
    else if(kd<5.5){float w=sin((q.y*2.2+q.x+q.z)*900.);c*=1.+w*.18*k2;}
    else if(kd<7.5){float b=tri(q*vec3(90.,14.,90.),n);c*=1.+(b-.5)*.45*k1;}}
    ao*=1.-.80*vM.x;c*=1.-.45*vM.x;
    #endif
    c=tint(c,vI);if(!gl_FrontFacing){ro=max(ro,.72);/* 帽檐、衣摆这类薄片的背面：不反天光；衣摆里子压暗 */
    #if INF||CAV
    float sx=CAV>0?vU.x*2.:vU.x;if(sx>.5&&sx<.7&&vU.y>.6&&vU.y<.8){c*=.55;ao=min(ao,.7);}
    #endif
    }
    #if INF
    if(uPl.z>0.&&od>.5&&vC.a>.95&&vB.z>.02&&vB.y>uPl.y-uPl.w*1.25&&vB.y<uPl.y+uPl.w*1.25&&abs(vB.x-uPl.x)<uPl.z*1.2&&c.r>c.b*6.&&c.g>c.r*.28&&c.r>.05){/* 熊皮帽正面的铜牌：冲压出来的鹰，四周一道凸边 */vec2 p=(vB.xy-uPl.xy)/uPl.zw;float ax=abs(p.x);vec2 q=vec2(ax,p.y);float w=max(max(dot(q-vec2(.10,-.10),vec2(-.417,-.909)),dot(q-vec2(.58,-.32),vec2(.995,-.10))),max(dot(q-vec2(.64,.28),vec2(.49,.872)),max(dot(q-vec2(.32,.46),vec2(-.763,.646)),-q.x+.08)));float f=.5+.5*sin((q.x*.95-q.y*.35)*46.);float b=length((p-vec2(0.,-.04))/vec2(.17,.36))*.2-.2,hd=length((p-vec2(.05,.44))*vec2(1.,.9))-.105,bk=max(abs(p.y-.44)-.045+.35*(p.x-.13),max(.10-p.x,p.x-.25)),tl=max(max(ax-.05-(-.30-p.y)*.45,p.y+.25),-.72-p.y),cr=max(abs(p.y-.74)-.09,ax-.15-.25*(p.y-.74));float e=min(min(min(b,hd),min(bk,tl)),min(w,cr)),em=smoothstep(.035,-.05,e),rm=smoothstep(.80,.88,length(p*vec2(1.,.94)))*smoothstep(1.02,.95,length(p*vec2(1.,.94)));float hh=em*.0028+rm*.0022+(w<0.&&b>0.?f*.0009:0.);N=normalize(mix(N,grain(normalize(gl_FrontFacing?vN:-vN),vP,hh),1.-smoothstep(6.,22.,length(uCam-vP))));c=mix(vec3(.62,.36,.10),vec3(.86,.58,.22),em*.8+rm*.6)*(.86+.28*texture(uNoise,vB.xy*9.).g);me=.92;ro=mix(.34,.24,em);}
    #endif
    #ifdef STK
    /* 系黑领巾的兵：原来的贴图把黑色一直刷到了下巴上。下颌线以上的黑色换回肤色，领巾只留在脖子上 *//* 205/255 才是头上的记号；可换色的兵全身都是 200/255，别认错 */if(vC.a>.795&&vC.a<.815&&vB.y>1.40&&vB.y<1.475){vec3 s0=uSk.r>0.?uSk:vec3(.599,.354,.239);float l=dot(c,vec3(.3,.55,.15)),jw=smoothstep(-.003,.003,vB.y-1.465+.33*max(vB.z,0.)),lw=smoothstep(1.474,1.468,vB.y);c=mix(c,s0*mix(.80,.96,smoothstep(1.43,1.465,vB.y)),max(smoothstep(.15,.06,l),lw)*jw);/* 旧分界线刻在法线图里，也抹平 */N=normalize(mix(N,normalize(gl_FrontFacing?vN:-vN),lw*jw));me*=1.-lw*jw;ro=mix(ro,.55,lw*jw);}
    #endif
    float sk=0.;
    #if INF
    if(uSk.r>0.){float L=max(dot(c,vec3(.3,.55,.15)),.001),Ls=dot(uSk,vec3(.3,.55,.15)),q=L/Ls;sk=smoothstep(.34,.16,length(c/L-uSk/Ls))*smoothstep(.40,.60,q)*smoothstep(2.1,1.7,q)*(1.-me);float nf=sk*(1.-smoothstep(1.41,1.44,vB.y)*smoothstep(.0,.03,vB.z));c=mix(c,uSk*q,.45*nf)*mix(1.,pow(max(q,1.),-.75),nf);/* 手和胳膊的底色往脸色靠 */}
    {float h1=fract(vI.y*17.31),h2=fract(vI.y*41.7),h3=fract(vI.y*71.9);float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float wh=(1.-smoothstep(.22,.42,(mx-mn)/max(mx,.001)))*smoothstep(.05,.12,mx)*smoothstep(.02,.10,vB.y)*smoothstep(1.02,.92,vB.y)*od;
    vec3 tr=h1<.46?vec3(1.,.97,.90):h1<.70?vec3(.66,.61,.52):h1<.86?vec3(.46,.38,.29):vec3(.52,.56,.64);
    #if FR==0
    tr=mix(vec3(1.),tr,.45);
    #endif
    c=mix(c,c*tr,wh);float lu=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(lu)*vec3(1.05,1.,.95),.05+.16*h2);
    float md=smoothstep(.34+.36*h3+.25*max(uWorn,0.),.03,vB.y)*max(0.,.35+.6*h2+.25*uWorn)*mk;c=mix(c,mix(uSoi*.36,uDst*.42,.35)*(.8+.5*h1),min(md*.8,.9));/* 走久了一身土 */c=mix(c,uDst*.40,max(uWorn,0.)*(.06+.16*h1)*smoothstep(1.35,.3,vB.y));
    float fc=smoothstep(1.40,1.43,vB.y)*smoothstep(.10,.08,abs(vB.x))*smoothstep(.02,.05,vB.z);
    #if BARE==0
    if(h2<MUS){float ax=abs(vB.x),t=ax/mix(.026,.033,h3),yc=1.4967-.08*ax-(h1<.35?-2.2:3.4)*ax*ax,hw=mix(.0042,.0008,t*t)*(.72+.28*smoothstep(.0,.004,ax))*mix(.8,1.2,h1),mo=smoothstep(hw+.0011,hw-.0011,abs(vB.y-yc))*smoothstep(1.03,.90,t)*step(.09,vB.z)*(.86+.14*sin(vB.x*5200.+vB.y*1900.));c=mix(c,mix(vec3(.030,.018,.011),vec3(.13,.075,.035),h3*h3),mo*.86);}/* 上唇的胡子：中间厚、两头细，有的往下垂有的往上翘 */
    #endif
    c*=mix(vec3(1.),mix(vec3(.80,.74,.69),vec3(1.14,1.10,1.07),h3),max(fc*smoothstep(1.60,1.58,vB.y),sk));}
    #endif
    c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.88)*mix(.70,1.,me);float sh=shadow(vP+normalize(vN)*SOFF,max(dot(N,uSun),0.))*cloudSh(vP.xz);vec3 V_=normalize(uCam-vP),o=shade(c,N,V_,ro,me,sh,ao,vP);{float nv=max(dot(N,V_),0.),rm=pow(1.-nv,3.5)*(1.-me);/* 毛呢和皮毛边缘的一圈柔光 */o+=c*(uSunC*sh*max(dot(N,uSun)*.5+.5,0.)*.30+amb(N)*.55)*rm;}
    #if INF
    {float fs=smoothstep(1.40,1.43,vB.y)*smoothstep(1.64,1.60,vB.y)*smoothstep(.10,.08,abs(vB.x))*smoothstep(.0,.04,vB.z)*(1.-me);fs=max(fs,sk*.8);float wr=clamp((dot(N,uSun)+.35)/1.35,0.,1.)-max(dot(N,uSun),0.);o+=c*vec3(1.,.42,.26)*uSunC*sh*wr*.55*fs;}/* 皮肤透光：明暗交界处发红 */
    #endif
    o=clamp(o,vec3(0.),vec3(mix(8.,.98,smoothstep(8.,40.,length(uCam-vP))))/* 远处不越过泛光门槛 1.05 */);oC=vec4(fog(o,vP),1.);}`});
    const me=g.me=new T.Mesh(g,M);me.frustumCulled=false;const mi=this.group.children.length;this.group.add(me);let sg=null;if(l>0){const D=mat({def:d,u:{uBn:{value:this.bn[a.set]}},side:T.DoubleSide,v:V(),f:`void main(){oC=vec4(1.);}`});S.scene.forEach((s,i)=>{if(i===0&&l===3&&!a.gun)return;const q=inst(bg,0);for(const n of['iA','iB','iC'])q.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(c*4),4).setUsage(T.DynamicDrawUsage));const x=q.me=new T.Mesh(q,D);x.frustumCulled=false;s.add(x);this.shm.push(x);(sg??=[])[i]=q})}
    return{g,sg,mi,n:0,sn:[0,0]}});this.types[k]={L,set:a.set,clips:this.clips[a.set],a,H:null,K:[null,null],q:[0,0],cap:min(cap[k],420)}}this.hd=0;this.nr=.18/* 近前那一档的半径是 hd 的四成多 */}
 // 凑到跟前的换成精细网格。人马有两档（近前、稍远），后台线程算好了才换上去；炮当场细分两遍，一帧只算一种
 hero(k,t=this.types[k]){const a=t.a;if(a.gun){t.H=this.near(t,t3(heroOf(a.buf,a.meta.lods[0],()=>ungun(a,0),2)),t.cap);return true}
  for(const q of[0,1]){if(!t.q[q]||t.K[q])continue;const g=want(k,a,q);if(!g)continue;t.K[q]=this.near(t,g,q?min(t.cap,160):t.cap);const pl=g.userData.pl,u=this.group.children[t.L[0].mi].material.uniforms.uPl;if(pl&&u)u.value.set(...pl);return true}return false}
 near(t,g0,c){const g=inst(g0,0);for(const n of['iA','iB','iC'])g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(c*4),4).setUsage(T.DynamicDrawUsage));const me=g.me=new T.Mesh(g,this.group.children[t.L[0].mi].material);me.frustumCulled=false;me.renderOrder=3;this.group.add(me);return{g,n:0,c}}
 // 换编成：旧网格下场，骨骼贴图留给新的接着用
 free(S){this.group.removeFromParent();const kill=m=>{m.geometry.dispose();m.material.dispose()};this.group.traverse(o=>o.isMesh&&kill(o));for(const m of this.shm){m.removeFromParent();kill(m)}}
 begin(){for(const k in this.types){const t=this.types[k];if(t.H)t.H.n=0;if(t.K[0])t.K[0].n=0;if(t.K[1])t.K[1].n=0;t.q[0]=t.q[1]=0;for(const l of t.L){l.n=0;l.sn[0]=l.sn[1]=0}}}
 // f0,f1 行号; mix; tint+seed; pr 上一动作行; pw 权重; sc 尺寸
 put(k,l,x,y,z,d,f0,f1,mx,ts,pr,pw,sc,s0,s1,sl=0){const L=this.types[k].L,q=L[l],w=(g,j)=>{const a=g.attributes,A=a.iA.array,B=a.iB.array,C=a.iC.array,o=j*4;A[o]=x;A[o+1]=y;A[o+2]=z;A[o+3]=d;B[o]=f0;B[o+1]=f1;B[o+2]=mx;B[o+3]=ts;C[o]=pr;C[o+1]=pw;C[o+2]=sc;C[o+3]=sl};if(l===0&&this.hd){const t=this.types[k],c=U.uCam.value,r=this.hd*(t.a.big?2.4:t.a.cav||t.a.gun?1.5:1),a=x-c.x,b=y+1-c.y,e=z-c.z;const d2=a*a+b*b+e*e,r2=r*r,N=this.nr;if(t.a.gun){if(d2<r2){t.q[0]=1;if(t.H&&t.H.n<t.cap){w(t.H.g,t.H.n++);l=-1}}}else if(d2<r2*9){/* 还没走到就先派活 */t.q[0]=1;if(d2<r2*N*4)t.q[1]=1;const K=t.K,h=d2<r2*N&&K[1]&&K[1].n<K[1].c?K[1]:d2<r2&&K[0]&&K[0].n<K[0].c?K[0]:null;if(h){w(h.g,h.n++);l=-1}}}if(l>=0)w(q.g,q.n++);if(s0>0){const e=L[s0];if(e.sg&&e.sg[0])w(e.sg[0],e.sn[0]++)}if(s1>0){const e=L[s1];if(e.sg&&e.sg[1])w(e.sg[1],e.sn[1]++)}}
 end(){/* 没人上场的兵种整个藏掉，免得换过很多张图以后越积越慢；头几十帧照旧画，让着色器先编译好 */const up=(g,n)=>{g.instanceCount=n;if(g.me)g.me.visible=n>0||(g.fr=(g.fr||0)+1)<40;if(!n)return;for(const k of['iA','iB','iC']){const a=g.attributes[k];a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true}};for(const k in this.types){const t=this.types[k];if(t.a.gun?t.q[0]&&!t.H:t.q[0]&&!t.K[0]||t.q[1]&&!t.K[1])if(this.hero(k,t))break}for(const k in this.types){const t=this.types[k];if(t.H)up(t.H.g,t.H.n);for(const h of t.K)if(h)up(h.g,h.n)}for(const k in this.types)for(const l of this.types[k].L){up(l.g,l.n);if(l.sg)l.sg.forEach((g,i)=>g&&up(g,l.sn[i]))}}
}
