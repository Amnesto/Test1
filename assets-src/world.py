import sys; sys.path.insert(0,'/home/user/total-war/art')
from dem import *; import json,time
from scipy.ndimage import gaussian_filter, map_coordinates, distance_transform_edt
OUT='/home/user/total-war/game/assets/'; SC='/home/user/total-war/assets-src/cache/'
def hx(c): return np.array([int(c[i:i+2],16)/255 for i in(1,3,5)])
from numba import njit,prange
@njit(parallel=True,fastmath=True)
def _fbm(X,Y,o,sd):
    n=len(X); R=np.empty(n)
    for i in prange(n):
        x=X[i]; y=Y[i]; a=.5; t=0.; q=0.
        for k in range(o):
            ix=math.floor(x); iy=math.floor(y); fx=x-ix; fy=y-iy; u=fx*fx*(3-2*fx); v=fy*fy*(3-2*fy)
            def g(p,r):
                h=(int(p)*374761393+int(r)*668265263+(sd+k*17)*144269)&0xffffffff; h=((h^(h>>13))*1274126177)&0xffffffff; h=((h^(h>>16))*2246822519)&0xffffffff; return ((h^(h>>15))&0xffffff)/16777216.
            t+=a*((g(ix,iy)*(1-u)+g(ix+1,iy)*u)*(1-v)+(g(ix,iy+1)*(1-u)+g(ix+1,iy+1)*u)*v); q+=a; a*=.5; x=x*2.03+11.7; y=y*2.03+5.3
        R[i]=t/q
    return R
def fbm(x,y,o=4,s=0): x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float)); return _fbm(x.ravel(),y.ravel(),o,s).reshape(x.shape)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
EX=1.45; BASE=118.
H8,g8=patch(14,1600,8); F60,gf=patch(12,12000,60)
# 1826 年的狮子丘还不存在: 用周边插值抹平
X,Z=np.meshgrid(g8,g8); m=np.hypot(X+500,Z+70)<190
from scipy.interpolate import griddata
ring=(np.hypot(X+500,Z+70)>190)&(np.hypot(X+500,Z+70)<330); st=ring&((np.indices(X.shape).sum(0)%3)==0); H8[m]=griddata((X[st],Z[st]),gaussian_filter(H8,2)[st],(X[m],Z[m]),'cubic')
H8=gaussian_filter(H8,2.2); F60=gaussian_filter(F60,1.2)
def h_far(x,z): return map_coordinates(F60,[(z+12000)/60,(x+12000)/60],order=1,mode='nearest')
def h_near(x,z): return map_coordinates(H8,[(z+1600)/8,(x+1600)/8],order=1,mode='nearest')
ROAD=np.array([(-60,-1500),(-8,-800),(12,-420),(17,-250),(24,-60),(28,40),(52,330),(95,680),(145,1063),(230,1600),(420,3200)],float)
crest=[(-1100,-150),(-700,-165),(-420,-190),(-180,-228),(17,-250),(180,-262),(360,-270),(560,-262),(800,-235),(1150,-190),(1700,-260)]; OH=np.array(crest,float)
@njit(parallel=True,fastmath=True)
def _dl(X,Z,L):
    n=len(X); D=np.empty(n); S=np.empty(n); G=np.empty(n)
    for i in prange(n):
        best=1e18; bs=0.; sg=0.; acc=0.; x=X[i]; z=Z[i]
        for k in range(len(L)-1):
            ax=L[k,0]; az=L[k,1]; vx=L[k+1,0]-ax; vz=L[k+1,1]-az; n2=vx*vx+vz*vz; l=math.sqrt(n2); t=min(1.,max(0.,((x-ax)*vx+(z-az)*vz)/n2)); dx=x-ax-t*vx; dz=z-az-t*vz; q=dx*dx+dz*dz
            if q<best: best=q; bs=acc+t*l; sg=1. if vx*(z-az)-vz*(x-ax)>0 else -1.
            acc+=l
        D[i]=math.sqrt(best); S[i]=bs; G[i]=sg*D[i]
    return D,S,G
def dline(x,z,L):
    x=np.asarray(x,float); z=np.asarray(z,float); d,s,g=_dl(x.ravel(),z.ravel(),np.asarray(L,float)); return d.reshape(x.shape),s.reshape(x.shape),g.reshape(x.shape)
def smoothline(L,n=12):
    from scipy.interpolate import PchipInterpolator as I
    k=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))]; t=np.linspace(0,k[-1],len(L)*n); return np.c_[I(k,L[:,0])(t),I(k,L[:,1])(t)]
ROAD_=smoothline(ROAD); OH_=smoothline(OH)
FARM=(-22,-6)
def height(x,z,fine=True):
    x=np.asarray(x,float); z=np.asarray(z,float); r=np.maximum(np.abs(x),np.abs(z)); w=ss(1250,1550,r); h=np.where(r<1590,h_near(np.clip(x,-1590,1590),np.clip(z,-1590,1590))*(1-w),0)+h_far(x,z)*np.where(r<1590,w,1); h=(h-BASE)*np.where(r<4000,EX,EX)
    # 农庄台地
    fh=(float(h_near(np.array([FARM[0]]),np.array([FARM[1]]))[0])-BASE)*EX; q=np.maximum(np.abs(x-FARM[0])-34,np.abs(z-FARM[1])-38); k=1-ss(0,26,q); h=h*(1-k)+(fh+.0)*k
    d,s,sd=dline(x,z,ROAD_); h=h+.30*np.exp(-(d/4.5)**4)-.35*np.exp(-((d-6.2)/1.3)**2)*(q>0)
    d,s,sd=dline(x,z,OH_); dep=1.7*ss(26,60,x)*ss(470,380,x)+1.0*ss(0,-40,x)*ss(-420,-300,x)+.25; h=h-dep*np.exp(-(d/3.6)**4)+.30*dep*np.exp(-((np.abs(d)-5.6)/1.6)**2)
    # 沙坑(路东)
    q=np.hypot((x-62)/17,(z+66)/13); h=h-3.6*(1-ss(.55,1.05,q))
    if fine: h=h+(fbm(x/9+70,z/9+70,3,s=5)-.5)*.22+(fbm(x/45+7,z/45+7,3,s=6)-.5)*.7
    return h
# ---------- 田块 ----------
TY=['rye','wheat','clover','pasture','plough','potato','barley']
@njit(inline='always')
def _h(c,k):
    a=(c*374761393+k*668265263+1274126177)&0xffffffffffff; a=((a^(a>>13))*1274126177)&0xffffffffffff; a=((a^(a>>16))*2246822519)&0xffffffffffff; return ((a^(a>>15))&0xffffff)/16777216.
@njit(parallel=True,fastmath=True)
def _fields(U,V):
    n=len(U); I=np.empty(n,np.int64); D=np.empty(n)
    for i in prange(n):
        u=U[i]; v=V[i]; u0=-6800.;u1=6800.;v0=-6800.;v1=6800.; c=1; d=1e9
        for dep in range(24):
            w=u1-u0; h=v1-v0; r=_h(c,1); lim=110. if r<.33 else (150. if r<.66 else 210.)
            if max(w,h)<lim*1.5 or w*h<lim*lim*.9: break
            f=.36+.28*_h(c,3)
            if w*(.75+.55*_h(c,2))>h:
                m=u0+w*f; d=min(d,abs(u-m))
                if u<m: u1=m; c=c*2
                else: u0=m; c=c*2+1
            else:
                m=v0+h*f; d=min(d,abs(v-m))
                if v<m: v1=m; c=c*2
                else: v0=m; c=c*2+1
        I[i]=c; D[i]=d
    return I,D
def fields(x,z):
    a=.12; u=x*math.cos(a)+z*math.sin(a); v=-x*math.sin(a)+z*math.cos(a); u=u+9*np.sin(v/210.)+5*np.sin(v/83.); v=v+10*np.sin(u/260.+1)+4*np.sin(u/71.); I,D=_fields(u.ravel(),v.ravel()); return I.reshape(x.shape),D.reshape(x.shape),u,v
def ground(n,half,near):
    g=(np.arange(n)+.5)/n*2*half-half; x,z=np.meshgrid(g,g); px=2*half/n; idm,D,u,v=fields(x,z); ids,inv=np.unique(idm,return_inverse=True); inv=inv.reshape(idm.shape)
    pr=dict(rye=.27,wheat=.22,clover=.14,pasture=.13,plough=.08,potato=.07,barley=.09); ty=[]; 
    for i in ids: r=np.random.default_rng(int(i)*31+5); ty.append((r.choice(len(TY),p=[pr[t] for t in TY]),r.random(),r.random()))
    T=np.array([t[0] for t in ty])[inv]; r1=np.array([t[1] for t in ty])[inv]; r2=np.array([t[2] for t in ty])[inv]
    cols=dict(rye=('#8f8148','#a3935a'),wheat=('#6f7538','#8a8546'),clover=('#4a5f2a','#5a6b31'),pasture=('#55662f','#677239'),plough=('#5e4a34','#6d573d'),potato=('#4d5a30','#5f5c38'),barley=('#98905a','#a89c66')); hh=dict(rye=1.35,wheat=.85,clover=.16,pasture=.20,plough=0,potato=.25,barley=.75)
    C=np.zeros((n,n,3)); Hc=np.zeros((n,n)); 
    for i,t in enumerate(TY):
        k=T==i; a,b=hx(cols[t][0]),hx(cols[t][1]); C[k]=a*(1-r1[k][:,None])+b*r1[k][:,None]; Hc[k]=hh[t]*(.85+.3*r2[k])
    n1=fbm(x/55+500,z/55+500,5,s=2)-.5; n2=fbm(x/9+500,z/9+500,4,s=3)-.5; n3=fbm(x/200+90,z/200+90,3,s=4)-.5; row=np.where(r2>.5,u,v)
    C=C*(1+.55*n1+.40*n2*(1 if near else .5)+.30*n3)[...,None]
    if near: # 垄/播种条带与倒伏
        st=np.sin(row*2*math.pi/7.5+3*n1); C=C*(1+.035*st*(Hc>0)+.10*np.sin(row*2*math.pi/2.6)*np.isin(T,(4,5)))[...,None]; lod=ss(.60,.72,fbm(x/30+20,z/14+20,4,s=8))*np.isin(T,(0,1,6)); C=C*(1-lod[...,None])+hx('#a5975f')*(1+.4*n2)[...,None]*lod[...,None]; Hc=Hc*(1-.75*lod)
    hdl=ss(2.6 if near else 6,1.0 if near else 1,D); C=C*(1-hdl[...,None]*.8)+hx('#5c6632')*(1+.6*n2)[...,None]*hdl[...,None]*.8; Hc=Hc*(1-hdl)+.22*hdl
    dirt=np.isin(T,(4,))*1.; mud=hx('#54412d')*(1+.7*n2+.5*n1)[...,None]
    def lay(k,c,h=None):
        k=np.clip(k,0,1); C[:]=C*(1-k[...,None])+c*k[...,None]
        if h is not None: Hc[:]=Hc*(1-k)+h*k
    # 洼地偏绿偏湿
    # 战斗开始前两军已踩踏的地带
    if near:
        zz=z-np.interp(x,OH_[:,0],OH_[:,1]); tr=ss(-120,-60,zz)*ss(70,10,zz)*.75+ss(210,300,z)*ss(480,380,z)*.75; k=np.clip(tr*ss(.38,.60,fbm(x/26+40,z/26+40,4,s=9)),0,1); lay(k*.85,hx('#7a6a45')*(1+.8*n2+.4*n1)[...,None],.08); dirt=np.maximum(dirt,k*ss(.5,.75,fbm(x/12+4,z/12+4,3,s=12)))
        for (cx,cz,R) in ((62,-66,26),): q=np.hypot((x-cx)/1.3,z-cz); lay(ss(R*.75,R*.45,q+6*n2),hx('#a98f62')*(1+.6*n2)[...,None],0); dirt=np.maximum(dirt,ss(R*.75,R*.45,q))
        q=np.maximum(np.abs(x-FARM[0])-34,np.abs(z-FARM[1])-36); lay(ss(6,-2,q),hx('#6b5a42')*(1+.8*n2)[...,None],0); dirt=np.maximum(dirt,ss(5,-2,q))
        # 果园(南) 菜园(北)
        o=np.maximum(np.abs(x+22)-34,np.abs(z-74)-40); lay(ss(1.5,-1.5,o),hx('#56692d')*(1+.7*n2+.4*n1)[...,None],.24); gd=np.maximum(np.abs(x+22)-26,np.abs(z+62)-18); lay(ss(1,-1,gd),hx('#4f5f2e')*(1+.6*n2+.35*np.sin(z*2*math.pi/1.8))[...,None],.22)
    dR,sR,sdR=dline(x,z,ROAD_); dO,sO,sdO=dline(x,z,OH_); w=1 if near else 1.6
    lay(ss(8.5*w,6*w,dR+3*n2),hx('#5d5f34')*(1+.8*n2)[...,None],.20); lay(ss(5.6*w,4.4*w,dR+1.2*n2),mud*1.25,0); cob=ss(3.35*w,3.0*w,dR); lay(cob,hx('#77736b')*(1+.35*n2)[...,None],0); dirt=np.maximum(dirt*(1-cob),ss(5.6,4.4,dR)*(1-cob))
    lay(ss(6.8*w,4.6*w,dO+2*n2),hx('#5f6233')*(1+.7*n2)[...,None],.24); k=ss(3.2*w,2.2*w,dO+.9*n2); lay(k,mud*1.15,0); dirt=np.maximum(dirt,k)
    # 田间小路
    for L in (np.array([(-600,250),(-300,190),(40,150),(330,215),(640,170)],float),np.array([(260,-262),(235,-60),(270,160),(220,420),(300,640)],float),np.array([(-260,-215),(-300,40),(-240,300),(-330,620)],float)):
        d,_,sd=dline(x,z,smoothline(L)); k=ss(2.6*w,1.5*w,d+1.2*n2); lay(k*.9,hx('#7d6747')*(1+.7*n2)[...,None],0); dirt=np.maximum(dirt,k*.9)
        if near: rut=np.exp(-((np.abs(d)-.8)/.25)**2); lay(rut*.6*k,mud*.8)
    # 树林
    woods=[(-1050,520,260,190),(1500,420,300,260),(-300,-1750,500,200),(1150,-1500,420,240),(-1900,-700,300,420),(2300,1200,420,500),(-2300,1500,500,360),(300,2500,600,260),(-900,2700,400,300)]; wd=np.zeros((n,n))
    for cx,cz,a,b in woods: q=np.hypot((x-cx)/a,(z-cz)/b)+(fbm(x/160+30,z/160+30,3,s=14)-.5)*.9; wd=np.maximum(wd,ss(1.0,.94,q))
    q=z+3300+500*np.sin(x/900.)+700*(fbm(x/500+30,z/500+30,3,s=15)-.5); wd=np.maximum(wd,ss(40,-40,q)); lay(wd,hx('#27331a')*(1+.9*(fbm(x/14+9,z/14+9,3,s=16)-.5)+.5*n1)[...,None],0)
    return np.clip(C,0,1),np.clip(Hc,0,1.8),np.clip(dirt,0,1),cob,T,wd,x,z
if __name__=='__main__':
    t0=time.time(); n=2048; HALF=700.; C,Hc,di,cob,T,wd,x,z=ground(n,HALF,True)
    h=height(x,z); px=2*HALF/n; gz,gx=np.gradient(h,px); 
    # 湿度: 凹地 + 朝向
    cv=gaussian_filter(h,14)-gaussian_filter(h,2.5); wet=np.clip(cv*1.6,0,1); C=C*(1-.35*wet)[...,None]
    nrm=np.stack([-gx,np.ones_like(gx),-gz],-1); nrm/=np.linalg.norm(nrm,axis=-1,keepdims=True)
    w=lambda f,a,q:cv2.imwrite(OUT+f,(np.clip(a,0,1)[...,::-1]*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
    w('ground_c.webp',C,86); w('ground_m.webp',np.stack([Hc/1.8,di,cob],-1),86); w('ground_n.webp',np.stack([nrm[...,0]*.5+.5,nrm[...,2]*.5+.5,wet],-1),90)
    print('near',time.time()-t0)
    Cf,Hf,df,cf,Tf,wf,xf,zf=ground(2048,6000.,False); hf=height(xf,zf,False); gz_,gx_=np.gradient(hf,12000/2048); w('far_c.webp',Cf,84)
    ax=np.arange(-600,601,3.); X,Z=np.meshgrid(ax,ax); hn=height(X,Z); xs=np.concatenate([[600.]]+[[600.+4*((1.105**k-1)/.105)] for k in range(1,60)]); xs=xs[xs<11900]; axis=np.r_[-xs[1:][::-1],ax,xs[1:]]; XA,ZA=np.meshgrid(axis,axis); HA=height(XA,ZA); print('axis',len(axis),HA.min(),HA.max(),hn.min(),hn.max())
    e=np.maximum(np.maximum(np.abs(XA),np.abs(ZA))-9000,0); lo,hi=HA.min(),HA.max(); q=np.round((HA-lo)/(hi-lo)*65535).astype('<u2'); open(OUT+'height.bin','wb').write(axis.astype('<f4').tobytes()+q.tobytes()); json.dump(dict(n=len(axis),lo=float(lo),hi=float(hi),i0=int(len(xs)-1),inner=401,step=3,half=600,mapHalf=HALF,farHalf=6000.,road=np.round(ROAD_,1).tolist(),ohain=np.round(OH_,1).tolist(),farm=FARM),open(OUT+'world.json','w'),separators=(',',':'))
    cz=cv2.resize(Hc.astype(np.float32),(350,350),interpolation=cv2.INTER_AREA); open(OUT+'crop.bin','wb').write(np.clip(cz*100,0,255).astype(np.uint8).tobytes())
    np.savez(SC+'world.npz',C=C,Hc=Hc,di=di,wd=wf,hn=hn)
    L=np.array([-.55,.60,.50]); L/=np.linalg.norm(L); sh=np.clip(nrm@L,0,1)/L[1]; a=cv2.resize((np.clip(C*sh[...,None],0,1)[...,::-1]*255).astype(np.uint8),(950,950),interpolation=cv2.INTER_AREA); b=cv2.resize((Cf[...,::-1]*255).astype(np.uint8),(950,950),interpolation=cv2.INTER_AREA); cv2.imwrite('/tmp/r/world.png',np.hstack([a,b]))
