// 一战兵器的材质和批量绘制：铆钉、板缝、磨边、泥、木纹、蒙布、迷彩、机徽，全在着色器里算，不用贴图。
import * as T from 'three';import {U,mat,TWI} from './gfx.js';import {bevel} from './bevel.js';
const V3=T.Vector3;
const VS=/* glsl */`in vec4 aC;in vec4 aU;in vec4 aD;out vec3 vP,vN,vL,vM;out vec4 vC,vU,vD;flat out vec4 vS;`;
// 一个个摆的东西：三行四列矩阵。iS：随机数、烧毁程度、履带走过几块板、泥
const RIG=VS+`in vec4 i0,i1,i2,iS;void main(){vec3 p=position;if(aC.a>1.5&&aC.a<2.5&&aD.w>.5)p+=aD.xyz*fract(iS.z);vec4 q=vec4(p,1.);vP=vec3(dot(i0,q),dot(i1,q),dot(i2,q));vN=vec3(dot(i0.xyz,normal.xyz),dot(i1.xyz,normal.xyz),dot(i2.xyz,normal.xyz));vL=position;vM=normal.xyz;vC=aC;vU=aU;vD=aD;vS=iS;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
// 拿在手里的：跟着武器骨头走，跟士兵同一套参数
const ARMV=VS+TWI+`uniform highp sampler2D uBn;in vec4 iA,iB,iC;mat4x3 bone(int r){int j=BONE*3;vec4 a=texelFetch(uBn,ivec2(j,r),0),b=texelFetch(uBn,ivec2(j+1,r),0),c=texelFetch(uBn,ivec2(j+2,r),0);return mat4x3(a.x,b.x,c.x,a.y,b.y,c.y,a.z,b.z,c.z,a.w,b.w,c.w);}
 void main(){mat4x3 m=bone(int(iB.x));if(iB.z>.01)m=m*(1.-iB.z)+bone(int(iB.y))*iB.z;if(iC.y>.01)m=m*(1.-iC.y)+bone(int(iC.x))*iC.y;vec3 p=m*vec4(position,1.),n=mat3(m)*normal.xyz;twi(p,n,1.,fract(iB.x),fract(iC.x));float s=iC.z,cs=cos(iA.w),sn=sin(iA.w);mat3 R=mat3(cs,0.,-sn,0.,1.,0.,sn,0.,cs);tlt(p,n,iC.w,s);p=R*p;vP=p+iA.xyz;vN=R*n;/* 枪的坐标 y 朝枪口：换成 z 朝前，木纹才顺着枪身走 */vL=BONE==19?position.xzy:position;vM=BONE==19?normal.xzy:normal.xyz;vC=aC;vU=aU;vD=aD;vS=vec4(fract(iB.w),0.,0.,.25);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const FS=/* glsl */`in vec3 vP,vN,vL,vM;in vec4 vC,vU,vD;flat in vec4 vS;uniform vec3 uSoi,uDst,uCa,uCb,uCc;uniform vec4 uCm;
 float tri(vec3 q,vec3 n){n*=n;return texture(uNoise,q.zy).g*n.x+texture(uNoise,q.xz).g*n.y+texture(uNoise,q.xy).g*n.z;}
 vec3 grain(vec3 N,vec3 p,float h){vec3 a=dFdx(p),b=dFdy(p),r=cross(b,N),q=cross(N,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*q);return normalize(abs(d)*N-g);}
 float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 // 德国五色菱形蒙布
 vec3 loz(vec2 p){p*=vec2(5.2,3.3);p.x+=p.y*.32;vec2 r=vec2(1.,1.732),a=mod(p,r)-r*.5,b=mod(p-r*.5,r)-r*.5,g=dot(a,a)<dot(b,b)?a:b,id=p-g;int k=int(h2(floor(id*3.+.5))*4.999);return k==0?vec3(.052,.060,.105):k==1?vec3(.155,.115,.060):k==2?vec3(.050,.080,.055):k==3?vec3(.120,.075,.095):vec3(.062,.092,.115);}
 float star(vec2 p){float t=atan(p.x,p.y),m=6.28318/5.;t=abs(mod(t+m*.5,m)-m*.5);p=length(p)*vec2(sin(t),cos(t));return dot(p-vec2(0.,1.),vec2(.951,.309));}
 // 机徽。返回 颜色,覆盖
 vec4 badge(vec2 d,float R,int k){vec2 q=d/R;float r=length(q),w=fwidth(r)+.012;vec3 r_=vec3(.36,.018,.020),w_=vec3(.66,.64,.58),b_=vec3(.016,.040,.17),g_=vec3(.02,.12,.045),n_=vec3(.010);
  if(k<=6){float e=1.-smoothstep(1.-w,1.,r);vec3 A,B,C;float s1=.667,s2=.333;if(k==1){A=b_;B=w_;C=r_;}else if(k==2){A=r_;B=w_;C=b_;s1=.72;}else if(k==3){A=r_;B=b_;C=w_;}else if(k==4){A=r_;B=w_;C=g_;}else if(k==5){A=r_;B=b_;C=w_;s1=.80;s2=.60;}else{A=g_;B=w_;C=r_;}vec3 c=mix(C,B,smoothstep(s2-w*.5,s2+w*.5,r));c=mix(c,A,smoothstep(s1-w*.5,s1+w*.5,r));return vec4(c,e);}
  vec2 a=abs(q);float f=w;if(k==7){/* 1918 直十字 */float x=min(a.x,a.y),y=max(a.x,a.y),i=1.-smoothstep(.17-f,.17,x),o=1.-smoothstep(.27-f,.27,x),l=1.-smoothstep(1.-f,1.,y);return vec4(mix(w_,n_,i),o*l);}
  if(k==8){/* 铁十字：四臂往外张 */float x=min(a.x,a.y),y=max(a.x,a.y),t=.13+.30*y*y,i=1.-smoothstep(t-f,t,x),l=1.-smoothstep(1.-f,1.,y);float o=1.-smoothstep(t+.09-f,t+.09,x),lo=1.-smoothstep(1.09-f,1.09,y);return vec4(mix(w_,n_,i*l),o*lo);}
  if(k==9){/* 英国坦克识别：白红白竖条 */float x=a.x,l=step(a.y,1.)*step(x,.99);return vec4(x<.33?r_:w_,l);}
  if(k==10){/* 舵面三色竖条：前蓝 */vec3 c=q.x<-.33?b_:q.x<.33?w_:r_;return vec4(c,1.);}if(k==11){vec3 c=q.x<-.33?g_:q.x<.33?w_:r_;return vec4(c,1.);}if(k==12){vec3 c=q.x<-.33?r_:q.x<.33?w_:b_;return vec4(c,1.);}
  if(k==13){/* 俄国三角旗翼徽 */vec3 c=q.x<-.33?w_:q.x<.33?b_:r_;return vec4(c,step(a.y,1.)*step(a.x,1.));}
  if(k>=14){/* 二战的标志 */vec3 y_=vec3(.52,.30,.022),rb=vec3(.012,.032,.115),rr=vec3(.24,.020,.016);
   #define ST(P) (1.-smoothstep(-w*.6,w*.6,star(P)))
   if(k==14){float x=min(a.x,a.y),y=max(a.x,a.y),i=1.-smoothstep(.15-f,.15,x),o=1.-smoothstep(.29-f,.29,x),l=1.-smoothstep(1.-f,1.,y);return vec4(mix(w_,n_,i),o*l);}
   if(k==15)return vec4(w_,ST(q));if(k==17)return vec4(y_,ST(q));if(k==16){float s=star(q);return vec4(mix(vec3(.42,.012,.010),w_,smoothstep(-.10-w,-.10,s)),1.-smoothstep(-w*.6,w*.6,s));}
   if(k==25){float g=smoothstep(.86-w,.86,r)*(1.-smoothstep(1.-w,1.,r));return vec4(w_,max(ST(q/.80),g));}
   if(k==18){/* 青天白日 */float t=atan(q.x,q.y),m=6.28318/12.,z=abs(mod(t+m*.5,m)-m*.5),e=1.-smoothstep(1.-w,1.,r),y=r*cos(z),x=r*sin(z),ray=step(.46,r)*(1.-smoothstep(-w,w,x-(.86-y)*.33)),su=1.-smoothstep(.42-w,.42,r);return vec4(mix(vec3(.018,.050,.24),w_*1.15,max(su,ray)),e);}
   if(k==19){/* 连标：空心三角 */vec2 z=q+vec2(0.,.15);float t=max(abs(z.x)*.866+z.y*.5,-z.y);return vec4(y_,(1.-smoothstep(.55-w,.55,t))*smoothstep(.36-w,.36,t));}
   if(k==20){vec3 c=r<.36?rr:r<.45?w_:r<.88?rb:y_;return vec4(c,1.-smoothstep(1.-w,1.,r));}if(k==21){return vec4(r<.40?rr:rb,1.-smoothstep(1.-w,1.,r));}if(k==22){return vec4(r<.37?rr:r<.50?w_:rb,1.-smoothstep(1.-w,1.,r));}
   if(k==23||k==39){/* 美国：蓝圆白星，两边白条。39：1947 年起白条中间加一道红 */float d=length(q),ds=1.-smoothstep(.52-w,.52,d),bo=(1.-smoothstep(1.-f,1.,a.x))*(1.-smoothstep(.17-f,.17,a.y)),bi=step(a.x,.965)*step(a.y,.13);vec3 bl=vec3(.010,.022,.075),c=mix(bl,w_*1.1,bi);if(k==39)c=mix(c,vec3(.36,.030,.030),bi*step(a.y,.045));c=mix(c,bl,ds);c=mix(c,w_*1.1,ST(q/.47));return vec4(c,max(ds,bo));}
   if(k==24){return vec4(mix(vec3(.44,.012,.012),w_,smoothstep(.88-w,.88,r)),1.-smoothstep(1.-w,1.,r));}
   if(k==26){/* 意大利：白圆里三束法西斯 */float e=1.-smoothstep(1.-w,1.,r),x=abs(q.x),z=min(abs(x-.0),abs(x-.42)),b=(1.-smoothstep(.10-w,.10,z))*step(a.y,.62)*step(x,.60);b=max(b,step(.88,r));float hx=mod(q.x+.21,.42)-.21;b=max(b,step(.30,q.y)*step(q.y,.52)*step(0.,hx)*step(hx,.20)*step(x,.64));return vec4(mix(w_,n_,b),e);}
   if(k==29){/* 英国垂尾小色块：前红、白、后蓝 */vec3 c=q.x<-.33?rr:q.x<.33?w_:rb;return vec4(c,step(a.x,1.)*step(a.y,1.));}if(k==30){/* 法国方向舵：前蓝、白、后红，只到舵面前缘 */vec3 c=q.x<-.33?b_:q.x<.33?w_:r_;return vec4(c,step(a.x,1.));}
   if(k==27){float x=min(a.x,a.y);return vec4(w_*1.1,(1.-smoothstep(.22-f,.22,x))*step(max(a.x,a.y),1.));}
   if(k==29){vec3 c=q.x<-.2?rr:q.x<.2?w_:rb;return vec4(c,step(a.y,1.)*step(a.x,1.));}
   if(k==28){/* 英国太平洋舰队：蓝圆白心，两边加白条 */float bo=(1.-smoothstep(1.-f,1.,a.x))*(1.-smoothstep(.19-f,.19,a.y)),bi=step(a.x,.955)*step(a.y,.135),ds=1.-smoothstep(.52-w,.52,r);vec3 bl=vec3(.012,.030,.105),c=mix(bl,w_*1.1,bi);c=mix(c,bl,ds);c=mix(c,w_*1.1,1.-smoothstep(.22-w,.22,r));return vec4(c,max(ds,bo));}
   if(k==30){float t=fract((q.y+1.)*3.);return vec4(t<.5?vec3(.018,.050,.24):w_,step(a.y,1.));}
  }
  if(k>=31){/* 冷战的标志 */vec3 y_=vec3(.60,.36,.022),rr=vec3(.34,.014,.012);float s=star(q);
   if(k==32){/* 八一红五角星，黄边 */return vec4(mix(rr,y_,smoothstep(-.13-w,-.13,s)),1.-smoothstep(-w*.6,w*.6,s));}
   if(k==31){/* 中国机徽：红星加两道黄边红杠 */float bo=step(a.x,1.)*step(a.y,.20)*step(.40,a.x),yl=step(.155,a.y)+step(.955,a.x);vec2 z=q/.56;float t=star(z);vec3 c=mix(rr,y_,clamp(yl,0.,1.));float e=1.-smoothstep(-w,w,t);c=mix(c,mix(rr,y_,smoothstep(-.16-w,-.16,t)),e);return vec4(c,max(bo,e));}
   if(k==34){/* 越南：红圆里一颗黄星 */return vec4(mix(rr,y_*1.1,1.-smoothstep(-w,w,star(q/.80))),1.-smoothstep(1.-w,1.,r));}
   if(k==33){float bo=step(a.x,1.)*step(a.y,.20)*step(.40,a.x),yl=step(.15,a.y)+step(.95,a.x);vec3 c=mix(rr,y_,clamp(yl,0.,1.));float e=1.-smoothstep(.52-w,.52,r);c=mix(c,mix(mix(rr,y_*1.1,1.-smoothstep(-w,w,star(q/.42))),y_,smoothstep(.47-w,.47,r)),e);return vec4(c,max(bo,e));}
   if(k==35){/* 苏联机徽：红星、白边、细红边 */return vec4(s>-.045?rr:s>-.17?w_:rr,1.-smoothstep(-w*.6,w*.6,s));}
   if(k==36){/* 美军低可视度机徽：深灰线条 */float d=r,ds=1.-smoothstep(.52-w,.52,d),bo=(1.-smoothstep(1.-f,1.,a.x))*(1.-smoothstep(.17-f,.17,a.y)),bi=step(a.x,.955)*step(a.y,.125);float on=max(ds*(1.-ST(q/.47)),bo*(1.-bi)*(1.-ds));return vec4(vec3(.035,.038,.042),on);}
   if(k==37){/* 英国低可视度机徽：暗红暗蓝 */return vec4(r<.5?vec3(.20,.030,.026):vec3(.022,.040,.10),1.-smoothstep(1.-w,1.,r));}
   if(k==100){/* 英国低可视度垂尾色块：前暗红、后暗蓝 */return vec4(q.x<0.?vec3(.20,.030,.026):vec3(.022,.040,.10),step(a.x,1.)*step(a.y,1.));}
   if(k==38){/* 南北都用不上：白箭头 */float v=abs(q.y+.35-a.x*.9);return vec4(w_,(1.-smoothstep(.20-f,.20,v))*step(a.x,.85));}
   if(k>=40&&k<100){/* 号码：模板字。个位是数字，十位是颜色：4 白 5 红 6 黑 7 黄 8 蓝 9 红字白边 */int d=(k-40)%10,g=(k-40)/10;float e=9.,t=.12,X=.62;
   #define SG(C,o,z) if(C){vec2 u=abs(q-o)-z;e=min(e,max(u.x,u.y));}
    SG(d!=1&&d!=4,vec2(0.,1.-t),vec2(X,t))SG(d!=1&&d!=4&&d!=7,vec2(0.,t-1.),vec2(X,t))SG(d>1&&d!=7,vec2(0.),vec2(X,t))SG(d!=5&&d!=6,vec2(X-t,.5),vec2(t,.5))SG(d!=2,vec2(X-t,-.5),vec2(t,.5))SG(d!=1&&d!=2&&d!=3&&d!=7,vec2(t-X,.5),vec2(t,.5))SG(d==0||d==2||d==6||d==8,vec2(t-X,-.5),vec2(t,.5))
    vec3 c=g==1||g==5?vec3(.45,.016,.012):g==2?vec3(.026):g==3?vec3(.66,.42,.040):g==4?vec3(.014,.078,.33):w_*1.1;if(g==5){c=mix(c,w_*1.1,smoothstep(-w*.5,w*.5,e));e-=.10;}return vec4(c,1.-smoothstep(-w*.5,w*.5,e));}
  }
  return vec4(0.);}
 void main(){vec3 N=normalize(vN),G=N;if(!gl_FrontFacing)N=-N;int m=int(vC.a+.5);vec3 c=vC.rgb,ml=normalize(vM);float ro=.7,me=0.,D=length(uCam-vP),k1=1.-smoothstep(10.,55.,D),k2=1.-smoothstep(3.,16.,D),h=0.,mud=0.,ao=1.;float big=tri(vL*.17+vS.x,ml),mid=tri(vL*.9+vS.x*3.,ml),fin=tri(vL*6.1,ml);
  if(m==0||m==4||m==12){/* 涂装 */
   if(uCm.x>.5&&vU.z>-1.5){if(uCm.x<1.5){float n=tri(vL*uCm.y+7.3+uCm.w,ml)*.9+mid*.1,n1=tri(vL*uCm.y*1.13+vec3(3.1,9.7,5.)+uCm.w,ml)*.9+mid*.1;if(distance(c,uCa)<.012&&(m==0||ml.y>-.35)){vec3 a=mix(c,uCb,smoothstep(.47,.48,n));/* k 的小数管第三种颜色占多少：小于 1 只剩零星几条，大于 1 多一些 */float t3=.55-(uCm.x-1.)*.2;a=mix(a,uCc,smoothstep(t3,t3+.01,n1));float e=min(abs(n-.475),n<.47?abs(n1-t3-.005):9.);c=mix(a,vec3(.008),clamp(uCm.z,0.,1.)*(1.-smoothstep(.004,.009,e)));}}
    else if(m==4&&c.b>c.r*.7&&c.r<.4){vec3 z=loz(vU.xy);c=mix(z,vec3(.090,.090,.082),.30+.45*smoothstep(30.,160.,D))*.95;}}}
  if(m==0){ro=.58;me=0.;float e=9.,rv=0.;if(vU.z>0.){vec2 q=min(vU.xy,vU.zw-vU.xy);e=min(q.x,q.y);vec2 t=q.x<q.y?vec2(q.x-.032,vU.y):vec2(q.y-.032,vU.x);float s=.078;vec2 z=vec2(t.x,(fract(t.y/s)-.5)*s);rv=length(z);}
   else if(vU.z>-.5){vec2 q=abs(fract(vU.xy/vec2(1.04,1.6)+.5)-.5)*vec2(1.04,1.6);e=min(q.x,q.y);vec2 t=q.x<q.y?vec2(abs(q.x)-.034,vU.y):vec2(abs(q.y)-.034,vU.x);rv=length(vec2(t.x,(fract(t.y/.078)-.5)*.078));}else rv=9.;
   if(vU.z>-.5){float dome=1.-smoothstep(.006,.013,rv);h+=dome*.004;c*=1.+.22*dome*k1-.35*k1*(1.-smoothstep(.013,.022,rv))*(1.-dome);c*=1.-.45*(1.-smoothstep(.0,.006,e))*k1;}
   float wr=smoothstep(.56,.70,fin*.6+mid*.4+(1.-smoothstep(0.,.03,e))*.13);if(vU.w<-6.5){/* 倒角：棱上的漆先磨掉，露出底漆和铁 */float w=smoothstep(.40,.62,fin*.55+mid*.45);wr=max(wr,w*.95);c*=1.10;ro=.46;}c=mix(c,vec3(.10,.095,.088),wr*.6*k1);me=wr*.5*k1;c*=.80+.42*mid;/* 锈：飞机是铝皮（泥 = 0），不长锈 */c=mix(c,vec3(.13,.058,.026),smoothstep(.60,.76,big*.45+fin*.55)*.55*min(1.,vS.w*3.));/* 雨水淌痕 */c*=1.-mix(.08,.22,min(1.,vS.w*3.))*smoothstep(.55,.75,texture(uNoise,vec2(vL.x+vL.z,vL.y*.13)*1.7).g)*(1.-abs(ml.y));mud=1.;
    if(uCm.x>2.5&&max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b))<.05&&c.g>.14){/* 不刷漆的铝皮：一块块深浅不一，反光 */float pn=h2(floor(vU.xy/vec2(1.04,1.6)+.5)+3.);c*=.84+.30*pn;ro=.36+.16*fin+.10*pn;me=.55;}}
  else if(m==1){ro=.36+.25*fin;me=.85;c*=.75+.6*mid;}
  else if(m==2){float e=min(vU.y,1.)*0.;ro=.55;me=.45;c=mix(c,vec3(.30,.28,.26),smoothstep(.55,.72,fin)*.5);mud=1.6;vec2 q=abs(fract(vU.xy*vec2(1./max(.05,vU.z),1.))-.5);c*=1.-.4*smoothstep(.40,.49,q.x);}
  else if(m==3){float g=texture(uNoise,vec2(vL.x*9.+vL.y*7.,vL.z*.7+vL.y*.3)).g,f=texture(uNoise,vec2(vL.x*40.+vL.y*31.,vL.z*1.9)).g;c*=.62+.5*g+.35*f;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.72)*.74;ro=.50;h+=f*.0006;mud=.35;}
  else if(m==4){ro=.82;float s=max(.05,abs(vU.z));float x=(fract(vU.x/s+.5)-.5)*s,rb=exp(-x*x/.0011);h+=rb*.006;c*=.90+.18*mid+.05*fin;c*=1.+.10*rb*k1;c*=1.-.10*smoothstep(.45,.5,abs(fract(vU.x/s)-.5))*0.;mud=.12;}
  else if(m==5){ro=.92;c*=.8+.5*fin;mud=1.3;}else if(m==6){ro=.10;me=.0;}else if(m==7){ro=.38+.2*fin;me=.8;c*=.7+.6*mid;}
  else if(m==8){ro=.80;c*=.75+.5*fin;h+=fin*.0008;}
  else if(m==9){vec2 q=vL.xz*90.+vL.y*70.;c*=.72+.5*mid+.22*sin(q.x)*sin(q.y)*k2;ro=.95;h+=fin*.004;mud=.6;}
  else if(m==10){ro=1.;}else if(m==11){ro=.62;me=.6;c*=.7+.6*mid;c=mix(c,vec3(.15,.065,.03),smoothstep(.5,.7,fin)*.5);mud=1.;}
  else if(m==12){float g=texture(uNoise,vec2(vL.y*5.+vL.x*5.,vL.z*.5)).g;c*=.68+.62*g;ro=.36;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.85);}
  else if(m==13){c=uSoi*(.55+.8*mid);ro=.98;h+=fin*.01;}else if(m==14){ro=.6;}
  else if(m==18){c*=.62+.7*mid;c*=.85+.3*fin;ro=.9;h+=fin*.012;mud=.3;}
  else if(m==19){float y=fract(vP.y/.42+.1),g=smoothstep(0.,.05,y)*smoothstep(1.,.95,y);c*=(.62+.55*mid)*(.9+.2*fin)*mix(1.,.80+.2*g,k1);c*=1.-.45*smoothstep(.55,.85,texture(uNoise,vec2(vL.x+vL.z,vL.y*.14)*.37).g)*(1.-abs(ml.y));c=mix(c,vec3(.085,.105,.045),smoothstep(.56,.72,big*.5+fin*.5)*.5*max(ml.y,0.));ro=.93;h+=g*.004+fin*.006;mud=.7;float q=smoothstep(.70,.74,fin);c*=1.-.4*q*k1;}
  else if(m==20){vec2 rp=(texture(uNoise,vP.xz/2.3+uTime*vec2(.021,.013)).rg-.5)*.10;N=normalize(vec3(rp.x,1.,rp.y));c=mix(uSoi*.10,vec3(.020,.020,.014),.4);ro=.06;}
  if(vD.w>.5&&m!=2){vec4 b=badge(vD.xy,vD.z,int(vD.w+.5));if(vU.z<-8.){/* 单独贴上去的字和徽：底板那层灰不能露出来 */if(b.a<.5)discard;c=b.rgb*(.72+.5*mid);}else c=mix(c,b.rgb*(.72+.5*mid),b.a*(1.-.25*smoothstep(.55,.75,fin)));}
  /* 泥和土：越低越多 */if(m!=20){float lo=smoothstep(1.5,.1,vL.y)*.55+smoothstep(.55,.0,vL.y)*.5,z=clamp((lo+(big-.5)*1.2+(fin-.5)*.6)*mud*vS.w,0.,.93);c=mix(c,mix(uSoi*.42,uDst*.42,.35)*(.7+.6*fin),z);ro=mix(ro,.95,z);me*=1.-z;}
  if(vS.y>.0){float z=smoothstep(.75-vS.y,1.05-vS.y*.9,big*.4+mid*.6+.25);c=mix(c,mix(vec3(.012,.011,.010),vec3(.10,.045,.022),smoothstep(.5,.72,fin)),z*min(1.,vS.y*1.3));ro=mix(ro,.95,z);me*=1.-z;}
  if(k1>.01&&h>0.)N=normalize(mix(N,grain(N,vP,h),k1*.9));ro=max(ro,mix(.1,.45,smoothstep(8.,60.,D)));
  float sh=shadow(vP+G*sign(dot(G,N))*.06,max(dot(N,uSun),0.))*cloudSh(vP.xz);ao*=mix(1.,smoothstep(-.3,.6,vL.y),.0);vec3 V_=normalize(uCam-vP),o=shade(c,N,V_,ro,me,sh,ao,vP);if(m==4)o+=c*uSunC*sh*max(-dot(N,uSun),0.)*.30;/* 蒙布透光 */
  o=clamp(o,vec3(0.),vec3(mix(6.,.98,smoothstep(10.,60.,D))));oC=vec4(fog(o,vP),1.);}`;
export const geom=g=>{const q=new T.BufferGeometry;q.setAttribute('position',new T.BufferAttribute(g.p,3));q.setAttribute('normal',new T.BufferAttribute(g.n,4,true));q.setAttribute('aC',new T.BufferAttribute(g.c,4));q.setAttribute('aU',new T.BufferAttribute(g.u,4));q.setAttribute('aD',new T.BufferAttribute(g.d,4));q.setIndex(new T.BufferAttribute(g.i,1));return q};
const col=h=>new T.Color(h||'#000000');
// 涂装：k 1 迷彩色块 2 菱形蒙布 3 裸露的铝皮；s 色块大小；e 黑边
export const paint=(p={})=>({uCa:{value:col(p.a)},uCb:{value:col(p.b)},uCc:{value:col(p.c)},uCm:{value:new T.Vector4(p.k||0,p.s||.23,p.e||0,p.o||0)}});
// 能看穿的玻璃：单独挑出来，最后带着透明画一遍，映着天光
const GLASS=/* glsl */`in vec3 vP,vN,vL,vM;in vec4 vC,vU,vD;flat in vec4 vS;void main(){vec3 N=normalize(vN),V_=normalize(uCam-vP);if(dot(N,V_)<0.)N=-N;float f=pow(1.-max(dot(N,V_),0.),3.),n=texture(uNoise,vL.xy*.7+vL.zx*.5+vS.x).g,sh=shadow(vP+N*.06,max(dot(N,uSun),0.));vec3 o=shade(vec3(.022,.028,.028),N,V_,.07,0.,sh,1.,vP);float a=clamp(.17+.62*f+.10*smoothstep(.55,.75,n)+vS.y*.5,0.,.92);oC=vec4(fog(min(o,vec3(3.)),vP)*mix(.55,1.,f),a);}`;
const twin=g=>{const C=g.c,I=g.i,a=[],b=[];for(let i=0;i<I.length;i+=3)(C[I[i]*4+3]===21?b:a).push(I[i],I[i+1],I[i+2]);if(!b.length)return null;const mk=L=>({...g,i:g.nv>65535?new Uint32Array(L):new Uint16Array(L)});return[mk(a),mk(b)]};
const dyn=(n,k)=>new T.InstancedBufferAttribute(new Float32Array(n*k),k).setUsage(T.DynamicDrawUsage);
class Bat{// 一种网格的一批
 constructor(own,g,names,m,sm,cap){this.o=own;this.nm=names;this.m=m;this.sm=sm;this.src=g;this.n=0;this.grow(cap)}
 grow(c){const q=new T.InstancedBufferGeometry,o=this.g;for(const k in this.src.attributes)q.setAttribute(k,this.src.attributes[k]);q.setIndex(this.src.index);for(const k of this.nm){const a=dyn(c,4);if(o)a.array.set(o.attributes[k].array.subarray(0,this.n*4));q.setAttribute(k,a)}q.boundingSphere=new T.Sphere(new V3,1e6);q.instanceCount=0;this.g=q;this.cap=c;if(!this.me){this.me=new T.Mesh(q,this.m);this.me.frustumCulled=false;this.me.renderOrder=3;this.o.group.add(this.me);this.sh=this.sm?[0,1].map(i=>{const s=new T.Mesh(q,this.sm);s.frustumCulled=false;this.o.S.scene[i].add(s);return s}):[]}else{this.me.geometry=q;for(const s of this.sh)s.geometry=q;o.dispose()}this.A=this.nm.map(k=>q.attributes[k].array)}
 add(...v){this.tw?.add(...v);if(this.n>=this.cap)this.grow(this.cap*2);const o=this.n++*4;for(let k=0;k<v.length;k++){const a=this.A[k],q=v[k];a[o]=q[0];a[o+1]=q[1];a[o+2]=q[2];a[o+3]=q[3]}}
 flush(){this.g.instanceCount=this.n;this.me.visible=this.n>0;for(const s of this.sh)s.visible=this.n>0;if(this.n)for(const k of this.nm){const a=this.g.attributes[k];a.clearUpdateRanges();a.addUpdateRange(0,this.n*4);a.needsUpdate=true}}
 noSh(){for(const s of this.sh)s.removeFromParent();this.sh=[]}
 free(){this.me.removeFromParent();for(const s of this.sh)s.removeFromParent();this.g.dispose();this.m.dispose();this.sm?.dispose()}
}
const IR=['i0','i1','i2','iS'],IA=['iA','iB','iC'];
export class Rigs{
 constructor(S){this.S=S;this.group=new T.Group;this.b={}}
 has(k){return!!this.b[k]}
 // 摆放用的一批；p 涂装
 rig(k,g,p,cap=4){if(this.b[k])return this.b[k];const t=twin(g);if(t)g=t[0];const o=this.b[k]=new Bat(this,geom(bevel(g)),IR,mat({u:paint(p),side:T.DoubleSide,v:RIG,f:FS}),mat({side:T.DoubleSide,v:RIG,f:'void main(){oC=vec4(1.);}'}),cap);if(t){const w=this.b[k+'~']=new Bat(this,geom(t[1]),IR,mat({side:T.DoubleSide,tr:1,dw:false,blend:'over',v:RIG,f:GLASS}),null,cap);w.me.renderOrder=4;o.tw=w}return o}
 // 拿在手里的一批；tex 动作贴图；bone 跟哪根骨头
 arm(k,g,tex,bone=19,cap=16,bv=.0035){return this.b[k]??=new Bat(this,geom(bv?bevel(g,bv):g),IA,mat({def:{BONE:bone},u:{uBn:{value:tex},...paint()},side:T.DoubleSide,v:ARMV,f:FS}),mat({def:{BONE:bone},u:{uBn:{value:tex}},side:T.DoubleSide,v:ARMV,f:'void main(){oC=vec4(1.);}'}),cap)}
 begin(){for(const k in this.b)if(!this.b[k].st)this.b[k].n=0}
 end(){for(const k in this.b){const b=this.b[k];if(b.st){if(!b.dirty)continue;b.dirty=0}b.flush()}}
 free(){for(const k in this.b)this.b[k].free();this.b={};this.group.removeFromParent()}
}
// 3×4 矩阵的小工具（按行存 12 个数）
export const M4={id:()=>[1,0,0,0,0,1,0,0,0,0,1,0],
 // 位置 + 航向、俯仰（抬头为正）、侧倾（向右压为正）
 pose(x,y,z,h,p=0,r=0){const cy=Math.cos(h),sy=Math.sin(h),cx=Math.cos(-p),sx=Math.sin(-p),cz=Math.cos(r),sz=Math.sin(r);return[cy*cz+sy*sx*sz,-cy*sz+sy*sx*cz,sy*cx,x,cx*sz,cx*cz,-sx,y,-sy*cz+cy*sx*sz,sy*sz+cy*sx*cz,cy*cx,z]},
 // 按地面坡度贴着放：up 是法线
 lay(x,y,z,h,u){const f=[Math.sin(h),0,Math.cos(h)],d=f[0]*u[0]+f[2]*u[2];let a=[f[0]-u[0]*d,-u[1]*d,f[2]-u[2]*d];const l=Math.hypot(...a)||1;a=a.map(v=>v/l);const s=[u[1]*a[2]-u[2]*a[1],u[2]*a[0]-u[0]*a[2],u[0]*a[1]-u[1]*a[0]];return[s[0],u[0],a[0],x,s[1],u[1],a[1],y,s[2],u[2],a[2],z]},
 mul(a,b){const o=new Array(12);for(let i=0;i<3;i++)for(let j=0;j<4;j++)o[i*4+j]=a[i*4]*b[j]+a[i*4+1]*b[4+j]+a[i*4+2]*b[8+j]+(j===3?a[i*4+3]:0);return o},
 pt(a,p){return[a[0]*p[0]+a[1]*p[1]+a[2]*p[2]+a[3],a[4]*p[0]+a[5]*p[1]+a[6]*p[2]+a[7],a[8]*p[0]+a[9]*p[1]+a[10]*p[2]+a[11]]},
 // 坐在机器里的人：机身位姿 m、座位 (x,y,z)、朝向 h。返回 [X,Y,Z,航向,打包好的俯仰侧倾]；c 1 腰以下不画 2 站着的，腰以下不画
 seat(m,x,y,z,h=0,c=0){const q=h?M4.mul(m,M4.pose(0,0,0,h)):m,p=M4.pt(m,[x,y,z]),e=Math.asin(Math.max(-1,Math.min(1,q[6]))),r=Math.atan2(q[4],q[5]),E=Math.max(0,Math.min(1023,Math.round((e/Math.PI+.5)*1024))),R=((Math.round((r/6.2831853+.5)*2048)%2048)+2048)%2048;return[p[0],p[1],p[2],Math.atan2(q[2],q[10]),16+(E*2048+R)*4+c]},
 inv(m){const[a,b,c,x,d,e,f,y,g,h,i,z]=m;return[a,d,g,-(a*x+d*y+g*z),b,e,h,-(b*x+e*y+h*z),c,f,i,-(c*x+f*y+i*z)]},
 rows:a=>[[a[0],a[1],a[2],a[3]],[a[4],a[5],a[6],a[7]],[a[8],a[9],a[10],a[11]]]};
