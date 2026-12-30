// 全局共享的光照、阴影、雾函数
export const LIT=/* glsl */`
precision highp float;precision highp int;precision highp sampler2DShadow;
uniform vec3 uSun,uSunC,uZen,uHor,uGnd,uCam,uFgC,uGlo,uDisc,uTwA,uTwB;uniform vec4 uTod;/* 时刻: 1 朝霞晚霞 2 夜, 天空照片转多少圈, 照片里太阳的高度, 现在的高度 */uniform int uLn;uniform vec4 uLp[8];uniform vec3 uLc[8];/* 夜里的光源 */uniform vec4 uUw;/* 镜头在水下：水色、浑浊度 */uniform vec4 uFg;/* 雾: 近距浓度倍数, 远距浓度倍数, 天幕遮蔽, 日晕与云影 */uniform float uTime,uClr;/* 晴天：去掉大团云 */uniform vec4 uBio,uBi2;/* 地貌: 草色与强度; 去庄稼, 道路保留, 草高 */
uniform sampler2DShadow uSh0,uSh1;uniform mat4 uSM0,uSM1,uSM2;uniform vec4 uShT;uniform vec3 uShB;uniform sampler2D uNoise,uSky;uniform float uShOn;vec3 bio(vec3 m,vec2 p){float l=dot(m,vec3(.33)),n=texture(uNoise,p/530.).r*.55+texture(uNoise,p/143.).g*.45;vec3 b=uBio.rgb*(.55+.42*clamp(l/.085,.3,2.)*.55+.62*n);b=mix(b,b*vec3(.80,.95,.72),smoothstep(.45,.75,texture(uNoise,p/310.+.37).b)*.7);return mix(m,b,uBio.w);}
float caus(vec2 p){float a=texture(uNoise,p/11.+vec2(uTime*.012,uTime*.007)).r,b=texture(uNoise,p/8.3-vec2(uTime*.009,uTime*.013)).g;return .55+2.1*smoothstep(.13,.0,abs(a-b));}
vec3 uwCol(vec3 v){/* 水里往哪边看是什么颜色：朝上亮，朝下黑，太阳那头有一道道光 */vec3 s=normalize(vec3(uSun.x*.75,max(uSun.y,.35)+.35,uSun.z*.75));vec2 a=v.xz/(abs(v.y)+.55)-s.xz/(s.y+.55);float r=texture(uNoise,vec2(atan(a.x,a.y)*.55,uTime*.006)).r*texture(uNoise,vec2(atan(a.x,a.y)*1.7,.3-uTime*.004)).g;return uUw.rgb*(.16+1.15*pow(clamp(v.y*.5+.5,0.,1.),1.7)+(.35+2.6*r)*pow(max(dot(v,s),0.),5.));}
float cloudSh(vec2 p){if(uUw.w>0.)return .9;float n=texture(uNoise,p/2600.+vec2(uTime*.0011,uTime*.0006)).r*.65+texture(uNoise,p/900.+vec2(uTime*.002,0.)).g*.35;return mix(mix(mix(.86,.38,uFg.w),1.,uClr*.93),1.,smoothstep(.62,.44,n));}
/* 影子边缘：九点帐篷滤波，低档五点 */float tapS(sampler2DShadow s,vec3 p,vec2 t){
 #if SHQ
 float a=texture(s,p)*4.;a+=(texture(s,p+vec3(t.x,0.,0.))+texture(s,p-vec3(t.x,0.,0.))+texture(s,p+vec3(0.,t.y,0.))+texture(s,p-vec3(0.,t.y,0.)))*2.;a+=texture(s,p+vec3(t.x,t.y,0.))+texture(s,p+vec3(-t.x,t.y,0.))+texture(s,p+vec3(t.x,-t.y,0.))+texture(s,p+vec3(-t.x,-t.y,0.));return a*.0625;
 #else
 float a=texture(s,p);a+=texture(s,p+vec3(-t.x*.7,-t.y*.4,0.));a+=texture(s,p+vec3(t.x*.4,-t.y*.8,0.));a+=texture(s,p+vec3(t.x*.8,t.y*.5,0.));a+=texture(s,p+vec3(-t.x*.5,t.y*.7,0.));return a*.2;
 #endif
}
/* 三级影子：近、中、远。中远两级拼在一张图上，左半中、右半远。uShB 是每级的防漏光偏移，按一格多大算 */float shadow(vec3 w,float nl){if(uShOn<.5)return 1.;vec3 q=w+uSun*.02;float b=1.+1.8*(1.-clamp(nl,0.,1.)),r=1.,k=0.;vec3 p=(uSM0*vec4(q,1.)).xyz*.5+.5;vec2 e=abs(p.xy-.5);float m=max(e.x,e.y);if(m<.49&&p.z<1.){r=tapS(uSh0,p-vec3(0.,0.,uShB.x*b),uShT.xy);k=1.-smoothstep(.42,.49,m);if(k>=1.)return r;}
 float r1=1.,k1=0.;p=(uSM1*vec4(q,1.)).xyz*.5+.5;e=abs(p.xy-.5);m=max(e.x,e.y);if(m<.49&&p.z<1.){r1=tapS(uSh1,vec3(p.x*.5,p.y,p.z-uShB.y*b),uShT.zw);k1=1.-smoothstep(.42,.49,m);}
 if(k1<1.){float r2=1.;p=(uSM2*vec4(q,1.)).xyz*.5+.5;e=abs(p.xy-.5);m=max(e.x,e.y);if(m<.49&&p.z<1.)r2=mix(tapS(uSh1,vec3(p.x*.5+.5,p.y,p.z-uShB.z*b),uShT.zw),1.,smoothstep(.38,.49,m));r1=mix(r2,r1,k1);}return mix(r1,r,k);}vec3 amb(vec3 n){float u=n.y;vec3 c=u>0.?mix(uHor,uZen,u*.62):mix(uHor,uGnd,-u);/* 朝天的面收的是整个天穹的光，不只头顶那块蓝 */return c+uHor*.10*max(dot(n,normalize(vec3(uSun.x,0.,uSun.z))),0.);}
float skK=0.;/* 刚取的那点天空有几成是云 */
/* 把白天的天空照片改成霞光或夜空：照片只用来分出哪里是云、哪里亮 */vec3 todC(vec3 c,vec3 d){float l=dot(c,vec3(.3,.5,.2)),k=skK=smoothstep(.58,.90,c.r/max(c.b,1e-3)),e=max(d.y,0.),s=max(dot(d,uSun),0.);if(uTod.x>1.5){vec3 sk=mix(vec3(.014,.020,.036),vec3(.0045,.0075,.018),smoothstep(0.,.7,e))+uDisc*pow(s,18.)*.10;vec3 cl=vec3(.026,.031,.043)*(.25+l)+uDisc*l*pow(s,10.)*.16;return mix(sk,cl,k*.92);}
 float a=dot(normalize(d.xz+1e-4),normalize(uSun.xz))*.5+.5;vec3 lo=mix(vec3(.25,.23,.30),uTwA,a*a*a),mi=mix(vec3(.24,.26,.36),uTwB,a*a),sk=mix(lo,mi,smoothstep(0.,.20,e));sk=mix(sk,vec3(.12,.17,.30),smoothstep(.10,.72,e));vec3 cc=mix(mix(vec3(.15,.145,.19),vec3(.36,.29,.33),smoothstep(.15,1.2,l)),mix(uTwB*.42,uTwA*1.25+.10,smoothstep(.12,1.1,l)),a*a*(1.-.45*smoothstep(.2,.9,e)));return mix(sk,cc,k*.95)+uGlo*pow(s,14.)*.22;}
vec3 skyDir(vec3 d,float lod){float el=degrees(asin(clamp(d.y,-1.,1.)));float az=atan(d.x,-d.z)/6.2831853+uTod.y;if(uTod.x>.5&&el>0.)el=el<uTod.w?el*uTod.z/uTod.w:mix(uTod.z,90.,(el-uTod.w)/(90.-uTod.w));vec3 c=textureLod(uSky,vec2(fract(az),clamp((90.-el)/94.,0.002,.998)),lod).rgb;vec3 q=c*c*1.8;if(uTod.x>.5)q=todC(q,d);return mix(q,uFgC*(1.12+.16*(c.b-.6)),smoothstep(.80,.93,uFg.z)*.93);}
vec3 fog(vec3 c,vec3 w){vec3 v=w-uCam;float d=length(v);v/=max(d,1e-3);if(uUw.w>0.){vec3 T=exp(-(d+max(-w.y,0.)*.8)*uUw.w*vec3(2.1,.95,.85));return c*T+uwCol(v)*(1.-exp(-d*uUw.w*vec3(1.5,1.,.95)));}float h=max(uCam.y+w.y,0.)*.5;float k=1.-exp(-d*.000145*uFg.x*exp(-max(h-20.,0.)*.004)-d*d*6.e-9*uFg.y);k=min(k,mix(.94,.995,uFg.z));float m=pow(max(dot(v,uSun),0.),6.);vec3 f=mix(uFgC,uGlo,m*.55*uFg.w);/* 空气先把蓝光散开：越远越蓝，红的留得最久 */vec3 k3=1.-pow(vec3(1.-k),mix(vec3(.74,.96,1.42),vec3(1.),uFg.z));return mix(c,f*mix(vec3(1.),vec3(.95,.99,1.05),k*(1.-uFg.z)),k3);}
/* 天边：远处（镜头低八千米起，高三万米起）化进那个方向的天色里，海天、陆天之间不留硬边（配色和天空那边一致） */vec3 hzn(vec3 o,vec3 w){vec3 v=w-uCam;float d=length(v),a=clamp(uCam.y*7.,8e3,3e4);if(d<a||uUw.w>0.)return o;vec3 h=normalize(vec3(v.x,0.,v.z)),c=skyDir(h,0.);c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,1.25)*1.32;float s=max(dot(h,uSun),0.);c+=uDisc*pow(s,40.)*.12*uFg.w;c=mix(c,mix(uFgC,uGlo,pow(s,6.)*.55*uFg.w),.977*mix(.72,1.,uFg.z));return mix(o,c,smoothstep(a,a*5.,d));}
/* 夜里的火光：近的亮，到照得着的边上归零 */vec3 lamp(vec3 w,vec3 N){vec3 s=vec3(0.);for(int i=0;i<uLn;i++){vec3 v=uLp[i].xyz-w;float r=uLp[i].w,d=dot(v,v)/(r*r);if(d>=1.)continue;float q=1.-d;s+=uLc[i]*(max(dot(N,v)/sqrt(dot(v,v)+.01),0.)*.75+.25)*q*q/(1.+d*22.);}return s;}
vec3 shade(vec3 alb,vec3 N,vec3 V,float ro,float me,float sh,float ao,vec3 w){if(uUw.w>0.){/* 水面把阳光聚成晃动的光网，越深越淡，立面上看不大出来 */sh*=mix(1.,caus(w.xz-uSun.xz/max(uSun.y,.35)*w.y),exp(min(w.y,0.)*.055)*(.22+.78*max(N.y,0.)));ro=max(ro,.6);}float nl=max(dot(N,uSun),0.);vec3 H=normalize(uSun+V);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),nv=max(dot(N,V),.02);vec3 F0=mix(vec3(.04),alb,me);float a=ro*ro,a2=a*a;float D=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.));float k=(ro+1.)*(ro+1.)/8.;float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k));vec3 F=F0+(1.-F0)*pow(1.-vh,5.);vec3 sp=min(D*G*.25,24.)*F;vec3 df=alb*(1.-me);
 vec3 c=(df/3.14159*2.9+sp)*uSunC*nl*sh;vec3 R=reflect(-V,N);vec3 Fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);float lo=2.+ro*7.;
 #ifdef MED
 lo=max(lo,5.7+ro*2.2);/* 手工打的铁皮没有镜子那么平，云影糊成一片亮暗，不会一朵朵映出来 */
 #endif
 vec3 env=mix(uGnd*1.2,skyDir(vec3(R.x,max(R.y,.02),R.z),lo),smoothstep(-.12,.20+ro*.3,R.y));if(uUw.w>0.)env=uwCol(R);
 #ifdef MED
 #if MED
 if(me>.5)env=mix(vec3(dot(env,vec3(.3,.55,.15))),env,.35)*vec3(1.22,1.18,1.12);/* 铁是灰的，不把蓝天原样映出来 */
 #else
 env=mix(vec3(dot(env,vec3(.3,.55,.15))),env,.38)*vec3(1.08,1.04,1.);/* 别的年代的铠甲、枪管、漆皮帽檐也一样，不然像刷了蓝漆 */
 #endif
 #endif
 c+=(df*amb(N)+env*Fr*(1.-ro*.55))*ao;if(uLn>0)c+=df*lamp(w,N);return c;}
#ifdef FRAG
vec3 bump(vec3 N,vec3 p,vec2 uv,vec2 nxy,float k){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(uv),d=dFdy(uv);vec3 b2=cross(b,N),a2=cross(N,a);vec3 T=b2*c.x+a2*d.x,B=b2*c.y+a2*d.y;float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec2 q=(nxy*2.-1.)*k;return normalize(T*m*q.x-B*m*q.y+N*sqrt(max(1.-dot(q,q),.05)));}
#endif
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
`;
