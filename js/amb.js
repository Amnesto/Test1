// 战场上的活气：炊烟、营火、风车、飞鸟、落雪、落叶。只管好看，不影响胜负
import * as T from 'three';
import {mat,U} from './gfx.js';
const {sin,cos,min,max,abs,PI,hypot,floor,random:R}=Math,V3=T.Vector3,clamp=(x,a,b)=>x<a?a:x>b?b:x;
// 各地有多干：决定脚下扬多少土
export const DRY={des:1,dry:1,med:.75,mes:.8,loe:.85,veld:.8,step:.6,mx:.7,and:.6,cri:.6,nch:.5,snow:.4,eu:.22,aut:.10,win:.12,eng:.10,hol:.08,sch:.12,jp:.12};
const S0=[.150,.108,.066],R0=[.275,.225,.155];
// 尘土、泥点的颜色跟着当地的土走。P 为空是滑铁卢
export function soil(P){const s=P?.s||S0,r=P?.r||R0,k=P?2.25:1;U.uDst.value.setRGB(...(P?r.map((v,i)=>min(.88,v*k)):[.62,.52,.40]),T.LinearSRGBColorSpace);U.uSoi.value.setRGB(...s.map(v=>v*1.5),T.LinearSRGBColorSpace)}
// ---------- 鸟 ----------
const KD={crow:{c:[.018,.018,.022],s:.74,f:4.2,v:9},gull:{c:[.62,.64,.66],s:.98,f:2.8,v:9},kite:{c:[.085,.055,.032],s:1.35,f:.35,v:7},dove:{c:[.30,.31,.35],s:.52,f:6.5,v:13},stork:{c:[.66,.64,.60],s:1.5,f:1.5,v:8}};
export class Birds{
 // F：[[种类, 只数, x, y, z, 半径]…]
 constructor(F){this.F=F;const P=[],W=[],I=[],q=(...v)=>{const o=P.length/3;for(const[x,y,z,w]of v){P.push(x,y,z);W.push(w)}for(let i=2;i<v.length;i++)I.push(o,o+i-1,o+i)};q([0,.01,.27,0],[-.045,0,.10,0],[-.05,0,-.10,0],[0,.02,-.12,0],[.05,0,-.10,0],[.045,0,.10,0]);q([0,.01,-.10,0],[-.085,0,-.33,0],[.085,0,-.33,0]);for(const s of[1,-1]){q([.035*s,0,.10,0],[.035*s,0,-.09,0],[.33*s,.0,-.07,.5],[.33*s,0,.12,.5]);q([.33*s,0,.12,.5],[.33*s,0,-.07,.5],[.68*s,0,-.10,1.1],[.60*s,0,.03,1])}
  const g=this.g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('aW',new T.BufferAttribute(new Float32Array(W),1));g.setIndex(I);const N=F.reduce((s,f)=>s+f[1],0),A=new Float32Array(N*4),C=new Float32Array(N*4);let i=0;F.forEach((f,k)=>{const K=KD[f[0]],sr=f[0]==='kite';for(let n=0;n<f[1];n++,i++){A.set([k,sr?R():n/f[1]*.16+R()*.13,R(),K.s*(.88+.24*R())],i*4);C.set([...K.c,K.f*(.9+.2*R())],i*4)}});g.setAttribute('iA',new T.InstancedBufferAttribute(A,4));g.setAttribute('iC',new T.InstancedBufferAttribute(C,4));g.instanceCount=N;g.boundingSphere=new T.Sphere(new V3,1e9);
  this.fl=F.map(f=>new T.Vector4(f[2],f[3],f[4],f[5]));this.sp=F.map(f=>KD[f[0]].v*(R()<.5?-1:1));
  const m=this.m=new T.Mesh(g,mat({def:{NF:F.length},side:T.DoubleSide,u:{uFl:{value:this.fl},uSp:{value:this.sp}},v:`in float aW;in vec4 iA;in vec4 iC;out vec3 vP;out vec3 vN;out vec3 vC;uniform vec4 uFl[NF];uniform float uSp[NF];
  void main(){int k=int(iA.x);vec4 f=uFl[k];float sp=uSp[k],h=iA.z,t=uTime,R=f.w*(.86+.30*h),a=t*sp/f.w+iA.y*6.2832,e=t*.11+float(k)*2.1;vec3 c=f.xyz+vec3(cos(a)*R,sin(t*.31+h*17.)*3.+h*9.+sin(a*2.+float(k))*f.w*.06,sin(a)*R*(.55+.35*sin(e)));
  vec3 d=normalize(vec3(-sin(a)*R,0.,cos(a)*R*(.55+.35*sin(e))))*sign(sp),s=normalize(cross(vec3(0.,1.,0.),d)),u=vec3(0.,1.,0.);float bk=-.35*sign(sp);vec3 S=normalize(s+u*bk),Up=normalize(cross(d,S));
  float gl=smoothstep(.15,.65,sin(t*.37+h*31.)),A=mix(.62,.05,iC.w<1.?.92:gl),w=sin(t*iC.w*6.2832+h*40.);vec3 p=position;p.y+=aW*aW*(w*A*.55+.07)+aW*w*A*.18;p.x*=1.-abs(w)*A*.22*aW;float D=length(c-uCam);p*=iA.w*(1.+D*.0011);
  vP=c+S*p.x+Up*p.y+d*p.z;vN=normalize(Up-S*sign(position.x)*aW*w*A*.8);vC=iC.rgb*(aW>1.05?.55:1.);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,f:`in vec3 vP;in vec3 vN;in vec3 vC;void main(){vec3 N=normalize(vN);vec3 V=normalize(uCam-vP);if(dot(N,V)<0.)N=-N;float l=dot(N,uSun);vec3 c=vC*(uSunC*(max(l,0.)+max(-l,0.)*.30)*.62+amb(N)*.9);oC=vec4(fog(c,vP),1.);}`}));m.frustumCulled=false;m.renderOrder=1}
 free(){this.g.dispose();this.m.material.dispose()}
}
// ---------- 落雪、落叶 ----------
function fall(k,N){const g=new T.InstancedBufferGeometry,pl=new T.PlaneGeometry(1,1);g.index=pl.index;g.setAttribute('position',pl.attributes.position);const A=new Float32Array(N*4);for(let i=0;i<N*4;i++)A[i]=R();g.setAttribute('iA',new T.InstancedBufferAttribute(A,4));g.instanceCount=N;g.boundingSphere=new T.Sphere(new V3,1e9);
 const m=new T.Mesh(g,mat({tr:true,dw:false,blend:'pre',side:T.DoubleSide,def:{SNOW:k==='snow'?1:0},u:{uAm:{value:1}},v:`in vec4 iA;out vec3 vP;out vec3 vN;out vec2 vU;out float vA;out float vH;uniform vec3 uWind;uniform float uAm;
 void main(){vU=position.xy*2.;vH=iA.w;
 #if SNOW
 vec3 B=vec3(46.,26.,46.),v=vec3(uWind.x*1.5+(iA.w-.5)*.8,-(1.0+iA.w*.7),uWind.z*1.5);vec3 q=iA.xyz*B+v*uTime+vec3(sin(uTime*.9+iA.w*40.),0.,cos(uTime*.8+iA.x*40.))*.35;vec3 c=uCam+mod(q-uCam,B)-B*.5;float s=mix(.010,.022,iA.w)*(1.+length(c-uCam)*.045);
 #else
 vec3 B=vec3(70.,18.,70.),v=vec3(uWind.x*1.1+(iA.w-.5),-(.55+iA.w*.5),uWind.z*1.1);vec3 q=iA.xyz*B+v*uTime+vec3(sin(uTime*1.3+iA.w*40.),0.,cos(uTime*1.1+iA.x*40.))*.8;vec3 c=uCam+mod(q-uCam,B)-B*.5;float s=mix(.030,.055,iA.w);
 #endif
 vec3 V=uCam-c;float D=length(V);V/=D;
 #if SNOW
 vec3 rt=normalize(cross(vec3(0.,1.,0.),V)),up=cross(V,rt);vN=vec3(0.,1.,0.);
 #else
 float a=uTime*(1.5+iA.w*2.)+iA.x*30.,b=uTime*(1.1+iA.z*2.)+iA.y*30.;vec3 rt=vec3(cos(a),sin(b)*.6,sin(a));rt=normalize(rt);vec3 up=normalize(cross(rt,vec3(sin(b),cos(b),.3)));vN=cross(rt,up);
 #endif
 vP=c+(rt*position.x+up*position.y*mix(1.35,1.,float(SNOW)))*s*2.;vA=smoothstep(.6,2.2,D)*(1.-smoothstep(B.x*.36,B.x*.5,D))*step(iA.y+iA.z*.37-floor(iA.y+iA.z*.37),uAm);gl_Position=vA<.01?vec4(2.,2.,2.,0.):projectionMatrix*viewMatrix*vec4(vP,1.);}`,f:`in vec3 vP;in vec3 vN;in vec2 vU;in float vA;in float vH;void main(){
 #if SNOW
 float a=smoothstep(1.,.2,length(vU))*vA*.9;vec3 c=vec3(.88,.90,.94)*(uSunC*.34+amb(vec3(0.,1.,0.))*.85);
 #else
 float r=abs(vU.x)/max(.02,(1.-vU.y*vU.y)*.78),a=(1.-smoothstep(.8,1.,r))*vA;vec3 k=mix(vec3(.30,.15,.035),vec3(.24,.075,.022),vH);k=mix(k,vec3(.36,.27,.06),step(.72,fract(vH*7.3)));vec3 N=normalize(vN);vec3 c=k*(uSunC*abs(dot(N,uSun))*.55+amb(vec3(0.,1.,0.))*.9);
 #endif
 if(a<.01)discard;c=fog(c,vP);oC=vec4(c*a,a);}`}));m.frustumCulled=false;m.renderOrder=22;return m}
// ---------- 风车的翼 ----------
function sails(L){const P=[],C=[],I=[],box=(a,b,w,h,c)=>{const d=[b[0]-a[0],b[1]-a[1]],l=hypot(...d),n=[-d[1]/l*w/2,d[0]/l*w/2];for(const z of[h/2,-h/2]){const o=P.length/3;for(const[p,s]of[[a,1],[a,-1],[b,-1],[b,1]]){P.push(p[0]+n[0]*s,p[1]+n[1]*s,(a[2]||0)+z);C.push(...c)}I.push(o,o+1,o+2,o,o+2,o+3)}},qd=(p,c)=>{const o=P.length/3;for(const v of p){P.push(...v);C.push(...c)}for(let i=2;i<p.length;i++)I.push(o,o+i-1,o+i)};const W=[.16,.125,.09],K=[.50,.46,.37];
 const mk=eu=>{P.length=C.length=I.length=0;const n=eu?8:4,L=eu?4.6:8.4;for(let i=0;i<n;i++){const a=i/n*2*PI,c=cos(a),s=sin(a),r=(x,y,z=0)=>[x*c-y*s,x*s+y*c,z];box(r(0,0),r(0,L),eu?.09:.22,eu?.09:.18,W);if(eu)qd([r(.05,.7,.05),r(.05,L*.96,.05),r(1.15,L*.62,.30),r(.95,1.1,.2)],K);else{for(let k=0;k<13;k++){const y=1.5+k*.55;box(r(-.35,y,.05),r(1.75,y,.05-.0),.05,.04,W)}for(const x of[.55,1.15,1.75])box(r(x,1.5,.05),r(x,8.1,.05),.05,.04,W);qd([r(.02,1.6,.10),r(1.70,1.6,.10),r(1.70,i%2?6.2:8.0,.10),r(.02,i%2?6.2:8.0,.10)],K)}}box([0,-.35,0],[0,.35,0],.7,.7,W);const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(C),3));g.setIndex([...I]);g.computeVertexNormals();return g};
 const G=new T.Group,M=mat({side:T.DoubleSide,v:`in vec3 color;out vec3 vP;out vec3 vN;out vec3 vC;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;vC=color;gl_Position=projectionMatrix*viewMatrix*w;}`,f:`in vec3 vP;in vec3 vN;in vec3 vC;void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);if(dot(N,V)<0.)N=-N;float n=texture(uNoise,vP.xy/3.1).g;vec3 a=vC*(.72+.5*n);float l=dot(N,uSun);vec3 c=shade(a,N,V,.85,0.,cloudSh(vP.xz),1.,vP)+a*uSunC*max(-l,0.)*.28*cloudSh(vP.xz);oC=vec4(fog(c,vP),1.);}`}),D=mat({side:T.DoubleSide,v:`void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,f:`void main(){oC=vec4(1.);}`}),gs={};G.userData={w:[],sh:[]};
 for(const e of L){const g=gs[e.eu?1:0]??=mk(e.eu),m=new T.Mesh(g,M),s=[new T.Mesh(g,D),new T.Mesh(g,D)];for(const o of[m,...s]){o.position.set(...e.p);o.rotation.order='YXZ';o.rotation.y=e.a;o.frustumCulled=false}G.add(m);G.userData.w.push({m:[m,...s],v:(e.eu?.95:.62)*(.85+.3*R()),t:R()*6});G.userData.sh.push(...s)}return G}
// ---------- 总装 ----------
// B：house.js 搭房子时顺手记下的烟囱、营火、风车
export class Amb{
 constructor(v,W,D,P,B){const g=this.g=new T.Group,low=v.qn==='low',c=[],gp=D.gp||'eu';this.v=v;this.W=W;this.sh=[];g.userData.sh=this.sh;this.E=[...(B.ch||[]).map(p=>({p,k:'ch',on:R()<.62})),...(B.fi||[]).map(p=>({p,k:'fi',on:1}))].filter(e=>e.on).map(e=>({...e,t:R()*2,d:0,q:.7+R()*.6}));this.nE=low?8:v.qn==='mid'?16:v.qn==='high'?26:36;this.st=0;this.near=[];
  // 鸟：树林上空的乌鸦，海边、河口的鸥，旱地上打转的鸢
  const wd=(W.D?.wd||[]).filter(w=>typeof w[1]==='number'),at=(k,n,r,h)=>{const w=wd.length&&R()<.7?wd[R()*wd.length|0]:null,x=w?w[1]:R()*700-350,z=w?w[2]:R()*700-350,X=clamp(isFinite(x)?x:0,-420,420),Z=clamp(isFinite(z)?z:0,-420,420);c.push([k,low?n>>1:n,X,W.y(X,Z)+h,Z,r])};
  if(W.sea||/hol/.test(gp)){at('gull',16,70,30);at('gull',10,45,22)}
  if(/des|dry|mes|step|veld|mx|and|med|cri/.test(gp)){at('kite',5,75,85);at('kite',3,60,70)}
  if(!/des/.test(gp))at(/med|mes|mx|sch|jp/.test(gp)?'dove':'crow',/snow|win/.test(gp)?34:22,58,34);if(/eu|aut|win|snow|eng|hol|nch|loe|cri/.test(gp))at('crow',18,80,48);if(/sch|jp|hol/.test(gp))at('stork',7,95,40);
  this.b=new Birds(c);g.add(this.b.m);
  if(B.wm?.length){const s=this.w=sails(B.wm);g.add(s);this.sh.push(...s.userData.sh);for(const o of s.userData.sh)o.visible=true;v.S.scene.forEach((sc,i)=>s.userData.w.forEach(e=>sc.add(e.m[1+i])))}
  this.sn=P.sn>=.9;if(this.sn)this.f=fall('snow',low?1300:v.qn==='mid'?3000:5000);else if(/aut|win/.test(gp)||P.t?.[0]>1.25)this.f=fall('leaf',low?50:110);if(this.f){g.add(this.f);this.wx('clear')}
 }
 wx(w){if(!this.f)return;const a=this.sn?{sun:0,clear:.10,dull:.75,mist:1}[w]??.1:w==='mist'?.4:1;this.f.material.uniforms.uAm.value=a;this.f.visible=a>0}
 step(dt,cp,fx){if(this.w)for(const e of this.w.userData.w){e.t+=dt*e.v;for(const m of e.m)m.rotation.z=e.t}if(!(dt>0))return;
  // 只给近处的烟囱和营火出烟，每秒重排一次远近
  this.st-=dt;if(this.st<0){this.st=1;for(const e of this.E)e.d=hypot(e.p[0]-cp.x,e.p[2]-cp.z);this.near=this.E.filter(e=>e.d<950*this.v.fd&&!e.no).sort((a,b)=>a.d-b.d).slice(0,this.nE)}
  const t=U.uTime.value;for(const e of this.near){e.t-=dt;if(e.t>0)continue;const[x,y,z]=e.p,r=()=>R()-.5;if(e.k==='fi'){e.t=.13+R()*.10;if(e.d<260*this.v.fd)fx.add(x+r()*.35,y+.12,z+r()*.35,r()*.15,.9+R()*.6,r()*.15,.55+R()*.35,.16,.34,7,.85,t);if(R()<.28)fx.add(x+r()*.2,y+.7,z+r()*.2,r()*.2,1.0+R()*.5,r()*.2,8+R()*5,.22,1.5+R()*.8,4,.17,t)}
   else{e.t=(.42+R()*.35)/e.q*(e.d>400?1.7:1);fx.add(x+r()*.15,y,z+r()*.15,r()*.15,1.25+R()*.7,r()*.15,9+R()*6,.20,1.7+R()*.9,R()<.75?0:4,.15*e.q*(e.d>400?1.5:1),t)}}}
 // 房子烧了、塌了：烟囱不再冒炊烟，风车的翼跟着没了
 stop(x,z,r,w){for(const e of this.E)if(e.k==='ch'&&hypot(e.p[0]-x,e.p[2]-z)<r)e.no=1;this.st=0;if(w&&this.w)for(const e of this.w.userData.w){const p=e.m[0].position;if(hypot(p.x-x,p.z-z)<r)for(const m of e.m)m.visible=false}}
 mend(){for(const e of this.E)e.no=0;if(this.w)for(const e of this.w.userData.w)for(const m of e.m)m.visible=true}
 free(){this.b.free();if(this.f){this.f.geometry.dispose();this.f.material.dispose()}for(const o of this.sh)o.removeFromParent()}
}
