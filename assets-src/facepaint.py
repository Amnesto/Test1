"""按实测的五官位置重画脸（线性色）。所有兵种的头是同一个，贴图窗口也一样，窗口内每个像素的人体坐标、遮挡、到眼缘的距离都在 head_lod.npz 里（headlod.py 生成）
实测：眼 y1.551 x±.030 · 眉脊 1.568–1.574 · 鼻尖 1.515 · 鼻孔 1.508 · 唇缝 1.482 · 耳 1.505–1.557 · 下巴 1.455 · 发际约 1.63"""
import os,numpy as np,cv2
import paint as PT
from era import HC
Z=np.load(os.path.dirname(os.path.abspath(__file__))+'/head_lod.npz'); RX,RY,RS=505,300,322; PM,NM,AO,EU,EL=(Z[k].astype(float) for k in('PM','NM','AO','EU','EL')); CFG=PT.CFG
X,Y,Zz=np.abs(PM[...,0]),PM[...,1],PM[...,2]; SX=PM[...,0]; ON=Y<5
lin=lambda c:(np.asarray(c,float)/255.)**2.2; hx=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)],float)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); G=lambda x,y,sx,sy:np.exp(-((X-x)/sx)**2-((Y-y)/sy)**2); ed=lambda d,q:np.clip(.5-d/q,0,1)
def nz(sx,sy,seed):
    """人体坐标里的平滑噪声：sx、sy 是横竖方向的颗粒大小（米）"""
    r=np.random.default_rng(seed).random((256,256)).astype(np.float32); a=np.arctan2(SX,Zz-.045)*.09; u=(a/sx*1.%256).astype(np.float32); v=((Y if True else 0)/sy%256).astype(np.float32); return cv2.remap(np.pad(r,((0,2),(0,2)),mode='wrap'),u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP).astype(float)-.5
fine=nz(.0022,.0022,1); mid=nz(.012,.012,2); big=nz(.035,.035,3); strand=nz(.0011,.010,4)+.5*nz(.0022,.02,5)
# ---- 头发的范围 ----
yk=[1.40,1.468,1.480,1.500,1.527,1.545,1.558,1.572,1.588,1.600,1.609,1.616,1.622,1.632,1.70]
zf=[-.20,-.200,-.020,-.009,.000,.005,.046,.060,.071,.083,.098,.118,.150,.25,.30] # 发际：这个高度上，z 小于它的都是头发
_h=np.interp(Y,yk,zf)-Zz+.0035*strand+.004*mid; HAIR=ss(-.0034,.0034,_h)
_s=np.maximum(np.maximum(np.abs(Zz-(.0585+.12*(Y-1.545)))-(.0022+.16*np.clip(Y-1.526,0,.05)),1.528-Y),Y-1.585); SIDE=ed(_s-.0014*strand,.0036)*(X>.050)*.90 # 鬓角：上宽下窄
EAR=ed(np.maximum(np.maximum(.0735-X,1.5035-Y),np.maximum(Y-1.5585,np.maximum(Zz-.0560,-.0060-Zz))),.002)
HAIR=np.clip(np.maximum(HAIR,SIDE),0,1)*(1-EAR)
# ---- 眉：内端高、外端细 ----
_bx=np.array([.0100,.018,.030,.040,.0500]); _by=np.array([1.5668,1.5706,1.5742,1.5742,1.5690]); _bw=np.array([.0030,.0036,.0033,.0026,.0010])
BROW=ed(np.abs(Y-np.interp(X,_bx,_by)-.0010*strand)-np.interp(X,_bx,_bw),.0030)*ss(.0085,.0125,X+.0016*strand)*ss(.0535,.0470,X)*(Zz>.07)*np.clip(.86+.55*strand,.35,1)
# ---- 画在脸侧的帽带、耳机、发冠系带：条件与 eracfg5/13/15/16 里的一致 ----
CHIN=np.where(Y>1.470,np.where(X>.030,PT.seg(Zz,Y,(.049,1.61),(.0925,1.470)),9.),np.abs(Zz-.0925-.10*(1.470-Y))); HEAD=np.where(X>.030,PT.seg(Zz,Y,(.044,1.61),(.090,1.460)),9.); RIB=np.abs(X-.066)+9*((Zz<.005)|(Zz>.058)|(Y>1.60))
def straps(c):
    """-> [(距离场, 颜色, 半宽)]"""
    h=c.get('hat'); L=[]
    if h in('m1c','pasgt','mk6','gk80','ssh60','mk4t'): L.append((CHIN,'#4a3a26' if h in('gk80','ssh60') else '#4a4a34',.0055))
    elif h in('cvc','sph','hgu','zsh'): L.append((HEAD,'#2a2a24',.007))
    elif h in('m42','m1h','m33','m33b','ssh','t90','para15','adr26','brdn'): L.append((CHIN,'#5a4a30' if c.get('web13') else '#33241a',.0052))
    elif h in('tkus','tkru','tkit','tkfr','tkjp','tkde','lcap'): L.append((CHIN,'#33241a',.0060))
    elif h in('brod','adri','stah','bern','bers'): L.append((CHIN,'#3a2718',.0052))
    elif h in('zeh','wubian','heguan'): L.append((RIB,'#17120f',.0045))
    elif h=='pibian': L.append((RIB,'#5b3a2a',.0055))
    if c.get('phn16'): L.append((np.hypot(Zz-.027,Y-1.533)+9*(X<.05),'#1a1a18',.0345))
    return L
SAL=[None] # 最近一张脸上胡子、帽带的范围
def face(ref,c,k,hair=None,bands=(),strp=(),old=False):
    """ref：这个兵种的皮肤本色（线性）。返回 窗口颜色, 权重"""
    warm=np.array([1.,1.,1.])
    s=ref*(1+.030*fine+.055*mid+.045*big)[...,None]
    s=s*np.where(AO[...,None]<1,np.clip(AO,.2,1)[...,None]**np.array([.80,1.15,1.25]),1) # 褶皱里偏红
    red=.9*G(.043,1.524,.022,.016)*(Zz>.05)+.75*G(0,1.516,.011,.012)*(Zz>.12)+.55*EAR+.25*G(0,1.458,.022,.010); s=s*(1+red[...,None]*np.array([.06,-.13,-.14]))
    s=s*(1-.10*ss(1.60,1.64,Y)-.05*ss(.055,.085,X)*(1-EAR))[...,None]
    s=s*(1-np.clip(.30*G(.030,1.561,.017,.0065)+.20*G(.0135,1.555,.006,.010)+.17*G(.029,1.5385,.015,.0045),0,1)[...,None]*np.array([.75,1.,.95])*(Zz>.07)[...,None]) # 上眼窝、内眦、眼袋
    nl=np.abs(X-np.interp(Y,[1.478,1.490,1.503,1.512],[.0335,.0300,.0225,.0185])); s=s*(1-.13*np.exp(-(nl/.0028)**2)*ss(1.474,1.484,Y)*ss(1.514,1.506,Y)*(Zz>.08))[...,None] # 法令纹
    st=ss(1.503,1.492,Y-.30*np.clip(X-.030,0,.05))*ss(1.425,1.452,Y)*(Zz>.035)*(1-.55*G(0,1.482,.024,.0075)); s=s*(1-(st*(.15+.20*np.clip(fine+.25,0,1)))[...,None]*np.array([1.,.92,.80])) # 胡茬
    lx=X/.0255; top=1.4823+.0063*np.sqrt(np.clip(1-lx**2,0,1))*(1-.16*np.exp(-(X/.0035)**2)); bot=1.4818-.0082*np.sqrt(np.clip(1-(X/.0215)**2,0,1)); lip=ed(np.maximum(Y-top,bot-Y),.0022)*(X<.0262)*(Zz>.09); s=s*(1-lip[...,None]*np.array([.10,.36,.31]))
    s=s*(1-(.80*ed(np.abs(Y-(1.4823-.0012*(X/.026)**2))-.0007,.0017)*(X<.0262)*(Zz>.09))[...,None]*np.array([.86,1.,1.])); s=s*(1-.70*np.exp(-((X-.0098)/.0036)**2-((Y-1.5075)/.0024)**2)*(Zz>.10))[...,None] # 唇缝、鼻孔
    s=s*(1-np.clip(.78*np.exp(-(EU/.0014)**2)+.34*np.exp(-(EL/.0014)**2),0,.85))[...,None] # 睫毛
    hc=lin(hx(hair or c.get('hair','#3a2a1c'))); hb=np.minimum(hc,ref*.34); b=BROW[...,None]*.80; s=s*(1-b)+hb*.75*(1+.6*strand)[...,None]*b
    h=HAIR[...,None]*.96; s=s*(1-h)+hc*np.clip(1+1.1*strand+.35*mid,.25,2)[...,None]*h
    SA=np.zeros((RS,RS))
    if c.get('beard') or c.get('bigb6') or c.get('brd12'): # 真胡子：两鬓连到下巴，唇上一撇，嘴唇露着；边上是参差的毛
        ln=np.interp(Zz,[.034,.050,.062,.080,.100,.118,.132,.145,.160],[1.500,1.545,1.549,1.523,1.504,1.4945,1.4915,1.4915,1.4915]); d=np.maximum(Y-ln,np.maximum(.040-Zz,1.4315-Y)); mu=np.maximum(np.abs(Y-(1.4970-.10*X-3.4*X**2))-np.interp(X,[.0,.004,.018,.032],[.0024,.0042,.0040,.0032]),X-.036); lp=np.maximum(np.abs(Y-1.4808)-.0072,X-.0262+3.*np.clip(np.abs(Y-1.4815)-.002,0,1)); d=np.minimum(np.maximum(d,-lp),np.maximum(mu,9*(Zz<.09)))
        B=ed(d-.0026*strand-.0014*fine,.0052)*np.where(Zz>.03,1,0)*(1-EAR); B=B*np.clip(.90+.35*strand,.45,.97); BB=B[...,None]; s=s*(1-BB)+hc*np.clip(1.08+1.0*strand+.35*mid,.3,2.1)[...,None]*BB; SA=np.maximum(SA,B*(Y>1.428))
    for q,col,w in strp: a=(ed(q-w,.0014)*ON)[...,None]; SA=np.maximum(SA,a[...,0]*(Y>1.425)); sh=np.exp(-(np.maximum(q-w,0)/.0022)**2)[...,None]*.28; s=s*(1-sh); s=s*(1-a)+lin(hx(col))*(1+.12*mid)[...,None]*a
    for col,y0,hh,al in bands: a=(ed(np.abs(Y-y0)-hh-.0008*strand,.002)*(Zz>.03)*al)[...,None]; s=s*(1-a)+lin(hx(col))*a*(1+.10*mid)[...,None]
    SAL[0]=SA; return s,np.maximum(ON*ss(1.462,1.470,Y),SA)

def eyes(im,k,c,cav,tone):
    """虹膜：深发、深肤色的兵是褐眼，其余灰蓝"""
    h=hx(c.get('hair','#3a2a1c')).mean(); dark=tone or h<48; r=np.array([.42,.30,.20])*255 if not tone else np.array([.24,.15,.10])*255
    if not dark: return
    x0,x1=[int(1024*(.32+.18*v)) for v in(.74,.96)]; y0,y1=[int(1024*(.725+.12*v)) for v in(.04,.36)]; q=im[y0:y1,x0:x1]; bl=np.clip((q[...,2]-q[...,0]-4)/14,0,1)[...,None]; l=q.mean(2,keepdims=True)/74.; q[:]=q*(1-bl)+r*np.clip(l,.2,1.5)*bl

def post(o,k,c):
    """最后盖上去的东西（sRGB，窗口内就地改）：武士的面甲、剃光头顶的彩绘"""
    def put(col,a,m=1.):
        w=(np.clip(a,0,1)*ON)[...,None]; o[:]=o*(1-w)+np.clip(hx(col)*(np.asarray(m)[...,None] if np.ndim(m) else m),0,255)*w
    if c.get('mask6'): # 面颊：眼睛以下、鼻梁到下巴；半开的嘴、鼻下须、颊上的皱褶
        col=c['mask6']; top=1.5400+.10*np.clip(X-.034,0,.05)+.0085*np.exp(-(X/.012)**2); a=ed(Y-top,.0018)*(Zz>.012)*(Y>1.425); sh=(1+.10*mid)*np.clip(AO,.35,1)**1.2*(1-.45*np.exp(-((top-Y-.0022)/.0016)**2)*(X>.013)); w1=np.abs(np.hypot((X-.012)*.75,Y-1.500)-.0265); w2=np.abs(np.hypot((X-.012)*.75,Y-1.497)-.0345); sh=sh*(1-.40*np.exp(-(w1/.0014)**2)*(X>.022)*(Y>1.478)-.32*np.exp(-(w2/.0014)**2)*(X>.030)*(Y>1.474)); put(col,a,sh)
        put('#d8b060' if hx(col).sum()<140 else '#e8b48a',a*np.exp(-((top-Y-.0045)/.0010)**2)*(X>.013)*.35); put('#5a1512',ed(np.maximum(X-.0262,np.abs(Y-1.4822)-.0068),.0015)*a); put('#0c0908',ed(np.maximum(X-.0235,np.abs(Y-1.4822)-.0026),.0012)*a)
        ms=ed(np.abs(Y-(1.4968-.10*X-3.2*X**2))-np.interp(X,[.002,.008,.020,.031],[.0010,.0030,.0022,.0004])-.0009*strand,.0018)*(X>.0025)*(X<.032); put(c.get('mstc','#8f8778'),ms*a*np.clip(.62+.5*strand,0,1),1+.35*strand); q=np.exp(-((X-.0098)/.0034)**2-((Y-1.5075)/.0022)**2)*(Zz>.10); put('#0c0908',q*a)
    if k=='az_cua': # 剃光的头顶，一半蓝一半黄
        t=ed(1.584+.0012*strand-Y,.002)*(1-ss(.10,.16,Zz)*0); put('#24508a',t*(SX>=0)*.9,1+.14*mid); put('#c2952a',t*(SX<0)*.9,1+.14*mid)
