// 全局共享的光照、阴影、雾函数
export const LIT=/* glsl */`
precision highp float;precision highp int;precision highp sampler2DShadow;
uniform vec3 uSun,uSunC,uZen,uHor,uGnd,uCam,uFgC;uniform vec4 uFg;/* 雾: 近距浓度倍数, 远距浓度倍数, 天幕遮蔽, 日晕与云影 */uniform float uTime,uClr;/* 晴天：去掉大团云 */uniform vec4 uBio,uBi2;/* 地貌: 草色与强度; 去庄稼, 道路保留, 草高 */
uniform sampler2DShadow uSh0,uSh1;uniform mat4 uSM0,uSM1;uniform vec2 uShT;uniform sampler2D uNoise,uSky;uniform float uShOn;vec3 bio(vec3 m,vec2 p){float l=dot(m,vec3(.33)),n=texture(uNoise,p/530.).r*.55+texture(uNoise,p/143.).g*.45;vec3 b=uBio.rgb*(.55+.42*clamp(l/.085,.3,2.)*.55+.62*n);b=mix(b,b*vec3(.80,.95,.72),smoothstep(.45,.75,texture(uNoise,p/310.+.37).b)*.7);return mix(m,b,uBio.w);}
float cloudSh(vec2 p){float n=texture(uNoise,p/2600.+vec2(uTime*.0011,uTime*.0006)).r*.65+texture(uNoise,p/900.+vec2(uTime*.002,0.)).g*.35;return mix(mix(mix(.86,.38,uFg.w),1.,uClr*.93),1.,smoothstep(.62,.44,n));}
float tapS(sampler2DShadow s,vec3 p,float t){float a=0.;a+=texture(s,p+vec3(-t*.7,-t*.4,0));a+=texture(s,p+vec3(t*.4,-t*.8,0));a+=texture(s,p+vec3(t*.8,t*.5,0));a+=texture(s,p+vec3(-t*.5,t*.7,0));a+=texture(s,p);return a*.2;}
float shadow(vec3 w,float nl){if(uShOn<.5)return 1.;vec3 q=w+uSun*.03;vec4 a=uSM0*vec4(q,1.);vec3 p=a.xyz*.5+.5;float r=1.;vec2 e=abs(p.xy-.5);if(max(e.x,e.y)<.49&&p.z<1.){r=tapS(uSh0,p-vec3(0,0,.0006+.0008*(1.-nl)),uShT.x);float f=smoothstep(.42,.49,max(e.x,e.y));if(f<=0.)return r;a=uSM1*vec4(q,1.);vec3 p1=a.xyz*.5+.5;return mix(r,tapS(uSh1,p1-vec3(0,0,.0014),uShT.y),f);}
 a=uSM1*vec4(q,1.);p=a.xyz*.5+.5;e=abs(p.xy-.5);if(max(e.x,e.y)<.49&&p.z<1.)return mix(tapS(uSh1,p-vec3(0,0,.0012+.002*(1.-nl)),uShT.y),1.,smoothstep(.40,.49,max(e.x,e.y)));return 1.;}
vec3 amb(vec3 n){float u=n.y;vec3 c=u>0.?mix(uHor,uZen,u):mix(uHor,uGnd,-u);return c+uHor*.10*max(dot(n,normalize(vec3(uSun.x,0.,uSun.z))),0.);}
vec3 clearSky(vec3 d){float u=max(d.y,0.),s=max(dot(d,uSun),0.);vec3 c=mix(vec3(.46,.66,.90),vec3(.105,.27,.62),1.-exp(-u*4.2));c=mix(c,vec3(.065,.17,.47),smoothstep(.35,1.,u)*.75);c+=vec3(1.,.90,.72)*(pow(s,6.)*.10+pow(s,48.)*.22+pow(s,900.)*3.);c=mix(c,vec3(.70,.82,.94),exp(-u*20.)*.5);return c;}
vec3 skyDir(vec3 d,float lod){float el=degrees(asin(clamp(d.y,-1.,1.)));float az=atan(d.x,-d.z)/6.2831853;vec3 c=textureLod(uSky,vec2(fract(az),clamp((90.-el)/94.,0.002,.998)),lod).rgb;if(uClr>0.){vec3 s=clearSky(d);float w=smoothstep(.34,.10,(c.b-c.r)/max(c.b,.05))*smoothstep(26.,7.,el+6.*c.g)*.62;/* 天边留几朵小云 */vec3 q=mix(s,max(c*c*2.1,s*.9),w);return mix(c*c*1.8,q,uClr);}return mix(c*c*1.8,uFgC*(1.12+.16*(c.b-.6)),uFg.z);}
vec3 fog(vec3 c,vec3 w){vec3 v=w-uCam;float d=length(v);v/=max(d,1e-3);float h=max(uCam.y+w.y,0.)*.5;float k=1.-exp(-d*.000145*uFg.x*exp(-max(h-20.,0.)*.004)-d*d*6.e-9*uFg.y);k=min(k,mix(.94,.995,uFg.z));float m=pow(max(dot(v,uSun),0.),6.);vec3 f=mix(uFgC,vec3(1.05,.96,.80),m*.55*uFg.w);return mix(c,f,k);}
vec3 shade(vec3 alb,vec3 N,vec3 V,float ro,float me,float sh,float ao,vec3 w){float nl=max(dot(N,uSun),0.);vec3 H=normalize(uSun+V);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),nv=max(dot(N,V),.02);vec3 F0=mix(vec3(.04),alb,me);float a=ro*ro,a2=a*a;float D=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.));float k=(ro+1.)*(ro+1.)/8.;float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k));vec3 F=F0+(1.-F0)*pow(1.-vh,5.);vec3 sp=min(D*G*.25,24.)*F;vec3 df=alb*(1.-me);
 vec3 c=(df/3.14159*2.9+sp)*uSunC*nl*sh;vec3 R=reflect(-V,N);vec3 Fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);vec3 env=mix(uGnd*1.2,skyDir(vec3(R.x,max(R.y,.02),R.z),2.+ro*7.),smoothstep(-.12,.20+ro*.3,R.y));
 #ifdef MED
 #if MED
 if(me>.5)env=mix(vec3(dot(env,vec3(.3,.55,.15))),env,.35)*vec3(1.22,1.18,1.12);/* 铁是灰的，不把蓝天原样映出来 */
 #endif
 #endif
 c+=(df*amb(N)+env*Fr*(1.-ro*.55))*ao;return c;}
#ifdef FRAG
vec3 bump(vec3 N,vec3 p,vec2 uv,vec2 nxy,float k){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(uv),d=dFdy(uv);vec3 b2=cross(b,N),a2=cross(N,a);vec3 T=b2*c.x+a2*d.x,B=b2*c.y+a2*d.y;float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec2 q=(nxy*2.-1.)*k;return normalize(T*m*q.x-B*m*q.y+N*sqrt(max(1.-dot(q,q),.05)));}
#endif
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
`;
