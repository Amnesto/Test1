"""按三维位置给图集上色：每个像素知道自己在身上的位置"""
from man import *; import cv2
from scipy.ndimage import distance_transform_edt, gaussian_filter
def hx(c): return np.array([int(c[i:i+2],16)/255 for i in(1,3,5)])
from numba import njit
@njit(cache=True)
def _ras(V,N,F,U,K,S,P,NM,ID):
    for q in range(len(F)):
        ax,ay=U[q,0]; bx,by=U[q,1]; cx,cy=U[q,2]; x0=max(int(np.floor(min(ax,bx,cx)-1)),0); y0=max(int(np.floor(min(ay,by,cy)-1)),0); x1=min(int(np.ceil(max(ax,bx,cx)+1)),S-1); y1=min(int(np.ceil(max(ay,by,cy)+1)),S-1)
        if x1<=x0 or y1<=y0 or (x1-x0)*(y1-y0)>4e5: continue
        d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
        if abs(d)<1e-9: continue
        a,b,c=F[q]
        for y in range(y0,y1):
            for x in range(x0,x1):
                X=x+.5; Y=y+.5; l0=((by-cy)*(X-cx)+(cx-bx)*(Y-cy))/d; l1=((cy-ay)*(X-cx)+(ax-cx)*(Y-cy))/d; l2=1-l0-l1
                if l0>=-.02 and l1>=-.02 and l2>=-.02:
                    P[y,x]=l0*V[a]+l1*V[b]+l2*V[c]; NM[y,x]=l0*N[a]+l1*N[b]+l2*N[c]; ID[y,x]=K[q]
def raster(parts,S=2048):
    P=np.zeros((S,S,3)); NM=np.zeros((S,S,3)); ID=np.full((S,S),-1,np.int16); V=[];N=[];F=[];U=[];K=[];o=0
    for k,p in enumerate(parts):
        V.append(p.V); N.append(normals(p.V,p.F))
        for f,uv in zip(p.F,p.UV):
            for i in range(1,len(f)-1): F.append((f[0]+o,f[i]+o,f[i+1]+o)); U.append((uv[0],uv[i],uv[i+1])); K.append(k)
        o+=len(p.V)
    _ras(np.concatenate(V).astype(float),np.concatenate(N).astype(float),np.array(F,np.int64),np.array(U,float)*S,np.array(K,np.int64),S,P,NM,ID); return P,NM,ID
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def neckm(T,x,y,z):
    """衣身自带的那圈立领：前低后高。返回 蒙版, 离领根的高度"""
    f=np.clip(z/.075,0,1); f=f*f*(3-2*f); b=y-(1.389+.036*(1-f)); return T&(b>0)&(np.hypot(x,z-.018)<.092+.024*(1-f)),b
def seg(x,y,a,b):
    """点到线段距离"""
    a=np.array(a);b=np.array(b); d=b-a; t=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1])/(d@d),0,1); return np.hypot(x-a[0]-t*d[0],y-a[1]-t*d[1])
def dots(x,y,pts,r): return np.min([np.hypot(x-a,y-b) for a,b in pts],axis=0)/r
def paint(parts,cfg,S=2048):
    P,N,ID=raster(parts,S); C=np.zeros((S,S,3)); H=np.zeros((S,S)); Rg=np.full((S,S),.85); Mt=np.zeros((S,S)); names=[p.name for p in parts]
    x,y,z=P[...,0],P[...,1],P[...,2]; yy,xx=np.mgrid[0:S,0:S]/S; fine=fbm(xx*420,yy*420,2,s=3)-.5; mid=fbm(xx*60,yy*60,4,s=4)-.5; big=fbm(xx*14,yy*14,4,s=6)-.5
    class A: pass
    def put(m,col,a=1.,rough=None,metal=None,h=None):
        a=np.clip(a*m.astype(float) if m.dtype==bool else m*a,0,1); C[:]=C*(1-a[...,None])+(np.asarray(col) if np.ndim(col)<2 else col)*a[...,None]
        if rough is not None: Rg[:]=Rg*(1-a)+rough*a
        if metal is not None: Mt[:]=Mt*(1-a)+metal*a
        if h is not None: H[:]=H+h*a
    mk=lambda *n:np.isin(ID,[i for i,q in enumerate(names) if q in n])
    ed=lambda d,w=.0012:np.clip(.5-d/w,0,1) # 软边 d<0 在内
    cloth=lambda c:hx(c)*(1+.07*mid+.14*fine+.05*big)[...,None]
    # ---- 上衣 ----
    T=mk('torso'); Ar=mk('armL','armR'); coatc=cloth(cfg['coat']); put(T|Ar|mk('tailL','tailR'),coatc,rough=.92); fr=z>-.005; ax=np.abs(x)
    fold=(fbm(x*10+y*4,y*24+z*8,4,s=12)-.5); H+=(T|Ar)*fold*.9
    # 腰与袖褶明暗
    C*=(1+(T|Ar)[...,None]*np.clip(fold*.55,-.22,.18)[...,None])
    brass=hx(cfg.get('button','#a8823c'))
    if cfg['type'] in('fr','frart'):
        w=.058+.030*ss(1.0,1.30,y)-.012*ss(1.30,1.36,y); inn=T&fr&(y>.99)&(y<1.372)
        put(inn,cloth(cfg['lapel']),ed(ax-w,.002),h=1.0); put(inn,hx(cfg['pipe']),ed(np.abs(ax-w)-.0028,.0015)); put(inn,hx('#1a1a1a'),ed(ax-.0012,.001)*.55,h=-.8)
        bt=[(s*(.050+.030*ss(1.0,1.30,b)-.012*ss(1.30,1.36,b)),b) for b in np.linspace(1.02,1.345,7) for s in(-1,1)]; d=dots(x,y,bt,.0085); put(inn,brass*.9,ed(d-1,.15),rough=.35,metal=1,h=2.2)
    if cfg['type']=='br':
        inn=T&fr&(y<1.375); pitch=.036; k=(y-1.0)/pitch; dy=(k-np.round(k))*pitch; W=.052+.026*ss(1.0,1.3,y); lace=ed(np.maximum(np.abs(dy)-.0055,ax-W+np.abs(dy)*.8),.0015)*(0 if cfg.get('nolace') else 1); put(inn,cloth(cfg.get('lacec','#cfc9b8')),lace,h=.7); put(inn,hx('#30100c'),ed(ax-.0012,.001)*.6,h=-.8)
        bt=[(0,1.0+i*pitch) for i in range(11)]; d=dots(x,y,bt,.0085); put(inn,hx('#b9b7ae'),ed(d-1,.15),rough=.35,metal=1,h=2.2)
    if cfg['type'] in('gen',):
        inn=T&fr&(y>.99)&(y<1.372); put(inn,hx('#b08a3a')*(1+.5*fine)[...,None],ed(np.abs(ax-.026)-.012,.002)*(.55+.45*(np.sin(y*260+x*160)>-.2)),rough=.45,metal=.8,h=1.2)
        d=dots(x,y,[(s*.058,b) for b in np.linspace(1.02,1.33,9) for s in(-1,1)],.0085); put(inn,brass,ed(d-1,.15),rough=.35,metal=1,h=2.2)
    if cfg['type']=='cuir':
        sc=(1+.05*fine+.10*big+.06*mid)[...,None]; put(mk('cuirass'),np.array([.62,.63,.65])*sc,rough=.30,metal=1.); cu=mk('cuirass'); e=ed(np.abs(y-1.005)-.008,.002)+ed(np.abs(np.hypot(x,(y-1.40))-.105)-.006,.002)*fr; put(cu,hx('#a4262a'),np.clip(e,0,1),rough=.9,metal=0,h=-.8); d=dots(x,y,[(s*(.135-.02*abs(b-1.2)),b) for b in np.linspace(1.03,1.33,9) for s in(-1,1)],.006); put(cu,brass,ed(d-1,.2),rough=.35,h=1.5)
        st=ed(np.abs(ax-.092-.02*(1.36-y))-.017,.002)*(y>1.22); put(cu,brass*(1+.25*(np.sin(y*420)>0))[...,None],st,rough=.4,metal=1,h=1.2); put(cu,hx('#3b2415'),ed(np.abs(y-1.055)-.013,.002),rough=.6,metal=0,h=.8)
    era=cfg.get('era')
    if era: EC.cloth_({**globals(),**locals()},cfg,1)
    if cfg.get('belts'):
        bc=hx(cfg['belts'])*(1+.10*mid+.05*fine)[...,None]; mt=mk('torso','cuirass') if cfg['type']!='cuir' else mk('nil')
        for (a,b) in (((.105,1.39),(-.165,.95)),((-.105,1.39),(.165,.95)))[:cfg.get('nb',2)]:
            d=np.where(fr,seg(x,y,a,b),seg(x,y,(a[0]*.75,a[1]+.01),(b[0],b[1]-.0))); put(mt,bc,ed(d-.027,.0015),rough=.75,h=2.6); put(mt,bc*.55,ed(np.abs(d-.0245)-.0009,.001)*.6)
        put(mt&fr,brass if cfg['type']!='br' else hx('#a98a45'),ed(np.maximum(ax-.021,np.abs(y-1.222)-.027),.0015)*(1 if cfg['type']=='br' and not cfg.get('nobp') else 0),rough=.35,metal=1,h=2)
        if cfg.get('pack'): put(mt&fr,bc*.97,ed(np.abs(ax-.118+.02*(1.36-y))-.016,.0015)*(y>1.17),rough=.75,h=1.8)
    put(mk('torso'),hx('#0a0a0c'),ss(1.0,.975,y)*.35)
    # 袖口与肩章
    for s in ('' if era else 'LR'):
        a=mk('arm'+s); wr=RJ[BI['hand'+s]]; el=RJ[BI['farm'+s]]; d=(P-el)@((wr-el)/np.linalg.norm(wr-el)); L=np.linalg.norm(wr-el); cu=ed(-(d-(L-.082)),.0015); put(a,cloth(cfg['cuff']),cu,h=1.2); put(a,hx(cfg.get('cpipe',cfg['pipe'])),ed(np.abs(d-(L-.082))-.0022,.0012))
        if cfg['type']=='br' and not cfg.get('nolace'): put(a,cloth('#cfc9b8'),ed(np.abs(d-(L-.05))-.004,.0015)*(N[...,2]>.0),h=.6)
        q=RJ[BI['uarm'+s]]; top=(N[...,1]>.35); dd=np.hypot(z-q[2]-.0,0); sm=(mk('torso','arm'+s)&top&(ax>.075)&(ax<.215)); put(sm,cloth(cfg['strap']) if cfg['strap'][0]=='#' else coatc,ed(dd-.021,.0015),h=1.6); put(sm,hx(cfg['pipe']),ed(np.abs(dd-.020)-.002,.001),h=.4)
        if cfg.get('epau'):
            e=hx(cfg['epau']); r=np.hypot(P[...,0]-q[0]*1.02,P[...,2]-q[2]); put(mk('torso','arm'+s)&(y>q[1]-.03),e*(1+.35*np.sin(np.arctan2(z-q[2],x-q[0])*60))[...,None],ed(r-.066,.003)*(ax>.15),rough=.7 if cfg['type']!='gen' else .4,metal=0 if cfg['type']!='gen' else .9,h=2)
    c=mk('collar'); top_=y[c].max() if c.any() else 0
    if c.any() and cfg['type'] in('fr','br','frart','brart','gen','c19','cuir') and not cfg.get('fcol'): # 衣身自带一圈立领，正好罩在领子外面：同样上领色，不然团色永远看不见
        n_,nb_=neckm(mk('torso'),x,y,z); put(n_,cloth(cfg['collar']),rough=.9); put(n_,hx(cfg['pipe']),ed(np.abs(nb_-.004)-.0018,.0014)*(1 if cfg['coat']!=cfg['collar'] and cfg['pipe']!=cfg['collar'] else 0),h=.6); (put(n_,hx(cfg['litz']),ed(np.minimum(np.maximum(np.abs(np.abs(nb_-.024)-.006)-.0032,np.abs(ax-.034)-.022),np.maximum(np.abs(nb_-.024)-.009,np.abs(ax-.056)-.003)),.0014),rough=.7,h=1.) if cfg.get('litz') and cfg['type']=='c19' else 0); put(n_&(z>.03),hx('#0d0d0f'),ed(ax-.0020,.0012),rough=.8)
    put(c,cloth(cfg['collar']),rough=.9); put(c,hx(cfg['pipe']),ed(np.abs(y-top_+.012)-.002,.0015)); put(c&(z>.03),hx('#0d0d0f'),ed(ax-.016-.25*np.clip(y-1.42,0,1),.002),rough=.8)
    t=mk('tailL','tailR'); put(t,cloth(cfg['turn']),ed(-(ax-.055-.10*ss(.98,.70,y)),.003)*0+ed(ax-.030+.02*ss(.98,.70,y)*0,.002)*ss(.95,.93,y),h=.6); put(t,cloth(cfg['turn']),ed(y-.712,.002),h=.5)
    # ---- 裤 ----
    lg=mk('legL','legR'); tr=cloth(cfg['trou']); put(lg,tr,rough=.93); fd=(fbm(x*16+z*10,y*20,4,s=15)-.5); H+=lg*fd*1.1; C*=(1+lg[...,None]*np.clip(fd*.5,-.2,.16)[...,None]); 
    if cfg.get('stripe'): put(lg,hx(cfg['stripe']),ed(np.abs(z-.012)-.009,.002)*(np.abs(N[...,0])>.6))
    if cfg['type'] in('fr','frart','br'): put(lg,hx('#2c2a28')if cfg['trou']!='#2c2a28' else tr*.6,ed(np.abs(z-.012)-.0012,.001)*(np.abs(N[...,0])>.6)*.35)
    if cfg.get('kilt'):
        put(lg,hx('#e0ad8c')*(1+.05*fine+.08*mid)[...,None],rough=.6); al=np.arctan2(x-np.sign(x)*.09,z); ck=((np.floor((y+al*.045)*34)+np.floor((y-al*.045)*34))%2)[...,None]; put(lg,hx('#8e2420')*ck+hx('#cfc9b8')*(1-ck),ed(y-.405,.004),rough=.9,h=.8); put(lg,hx('#77756f')*(1+.1*fine)[...,None],ed(y-.17,.004),rough=.9,h=.8)
        k=mk('kilt'); an=np.arctan2(x,z)/(2*np.pi)*40; ln=lambda q,w:np.clip(1-np.abs((q-np.round(q)))/w,0,1); tv=y*14; tt=hx('#16261f')*(1+.12*fine)[...,None]; tt=tt*(1-(.75*(np.abs(an/2-np.round(an/2))<.2)[...,None]))+hx('#18213c')*(.75*(np.abs(an/2-np.round(an/2))<.2)[...,None]); tt=tt*(1-.6*(np.abs(tv/2-np.round(tv/2))<.2)[...,None])+hx('#18213c')*.6*(np.abs(tv/2-np.round(tv/2))<.2)[...,None]; yl=np.clip(ln(an/2+.5,.035)+ln(tv/2+.5,.04),0,1)[...,None]; tt=tt*(1-.55*yl)+hx('#b8963a')*.55*yl; put(k,tt,rough=.95); H+=k*np.abs(np.sin(an*np.pi))*2.2*(z<.06); C*=(1-k*.35*(np.abs(np.sin(an*np.pi))<.3)*(z<.06))[...,None]
        sp=np.hypot(x/.055,(y-.735)/.085); put(k&(z>0),hx('#cfc9bb')*(1+.5*fine)[...,None],ed(sp-1,.06),rough=.95,h=3); put(k&(z>0),hx('#15110f'),ed(np.minimum(np.hypot((ax-.022)/.010,(y-.70)/.035)-1,9),.1),rough=.95)
    sh=mk('shoeL','shoeR','bootL','bootR'); put(sh,hx('#16120f')*(1+.5*mid)[...,None],rough=.55); put(sh,hx('#0a0807'),ed(y-.012,.002),h=1)
    if era: EC.cloth_({**globals(),**locals()},cfg,2)
    mud=hx('#5b4a34'); mm=ss(.42,.05,y+.12*(fbm(xx*70,yy*70,4,s=22)-.5)*2)*cfg.get('mud',.75); put(lg|sh,mud*(1+.3*mid)[...,None],mm*(.55+.9*(fbm(xx*110,yy*110,3,s=23))),rough=.95)
    # ---- 头 ----
    hd=mk('head'); sk=hx('#b98668'); put(hd,sk*(1+.05*fine+.05*mid)[...,None],rough=.58)
    red=np.exp(-((ax-.036)**2/.018**2+(y-1.553)**2/.018**2))*(z>.07)+np.exp(-(ax**2/.012**2+(y-1.553)**2/.014**2))*(z>.12); put(hd,hx('#b05a44'),np.clip(red*.42,0,1)); ear=(ax>.066)&(y>1.53)&(y<1.60); put(hd,hx('#b0664f'),ear*.3)
    put(hd,hx('#9a5147'),np.exp(-(ax**2/.022**2+(y-1.519)**2/.0062**2))*(z>.10)*.8)
    ey=np.exp(-((ax-.031)**2/.019**2+(y-1.592)**2/.009**2))*(z>.08); put(hd,hx('#6b4636'),ey*.45); hair=hx(cfg.get('hair','#3a2a1c'))*(1+.5*fine+.4*mid)[...,None]
    br=ed(np.abs(y-1.6085+.10*(ax-.03)**1*.4)-.0036,.003)*(ax>.012)*(ax<.052)*(z>.08); put(hd,hair,np.clip(br,0,1)*.85,h=.6)
    hl=1.575+.045*ss(.02,.07,z); back=ed(-(y-1.500-.05*ss(-.03,.03,z)),.006)*ed(z-.038+.25*(1.62-y)*0,.012); side=ed(np.maximum(np.maximum(np.abs(z-.045)-.013,1.535-y),y-1.63),.006)*(ax>.055); put(hd,hair,np.clip(np.maximum(back,side)+ed(-(y-1.645),.01),0,1)*.95,rough=.8,h=.8)
    stub=ed(y-1.535,.02)*(z>.02)*(y>1.45); put(hd,hx('#6f5344'),stub*.35)
    if cfg.get('stache'): put(hd,hair,ed(np.hypot((ax-.012)/.022,(y-1.5315+ax*.22)/.0058)-1,.35)*(z>.10),h=1.2)
    put(hd&(y<1.462),hx('#111114'),0. if cfg.get('neck') else 1.,rough=.85)
    for e_ in('eyel','eyer'):
        q=mk(e_); 
        if q.any(): c0=P[q].mean(0); r=np.hypot(x-c0[0],y-c0[1]); put(q,hx('#cfc4ba'),1,rough=.25); put(q,hx('#3d4a4f'),ed(r-.0062,.001)); put(q,hx('#050505'),ed(r-.0028,.001))
    hh=mk('handL','handR'); put(hh,sk*.92*(1+.06*fine+.10*mid)[...,None],rough=.62)
    if cfg.get('glove'): put(hh,cloth('#d3cbb6'))
    # ---- 帽 ----
    ht=mk('hat','visor','front'); felt=hx('#131215')*(1+.6*fine+.4*mid)[...,None]; put(ht,felt,rough=.88); hy=(y-HC[1]); fz=z>HC[2]
    k=cfg['hat']
    if k=='shako_fr':
        h_=mk('hat'); put(h_,hx('#0c0b0c'),ed(-(hy-.158),.002)+ed(hy+.006,.002),rough=.42,h=1.2); 
        dl=np.maximum(np.abs(x)/.036+np.abs(hy-.062)/.052-1,-1); put(h_&fz,brass*(1+.2*mid)[...,None],ed(dl,.06),rough=.38,metal=1,h=2.5); put(h_&fz,brass*.5,ed(np.hypot(x,hy-.062)/.014-1,.2)*.8,h=-.8); r=np.hypot(x,hy-.140); put(h_&fz,hx('#a01e1e'),ed(r-.017,.002),rough=.8,h=1); put(h_&fz,hx('#d8d4c8'),ed(r-.0115,.002)); put(h_&fz,hx('#1c2f63'),ed(r-.006,.002))
        ch=ed(np.abs(hy+.022-.02*np.abs(z-HC[2])/.1)-.007,.002)*(np.abs(x)>.055); put(h_,brass*.8*(1+.3*np.sin(z*600))[...,None],ch,rough=.4,metal=1,h=1.4)
        if cfg.get('cover'): put(ht,hx('#121214')*(1+.35*mid+.3*fine)[...,None],rough=.46,metal=0); put(h_&fz,hx('#d8d4c8'),ed(np.hypot(x,hy-.135)-.014,.002)*.85); put(h_&fz,hx('#101012'),ed(np.hypot(x,hy-.135)-.009,.002)); H+=mk('hat')*(mid*4)
    if k=='cap':
        h_=mk('hat'); put(h_,cloth(cfg['coat']),rough=.92,metal=0); put(h_,hx('#8e2420'),ed(hy-.022,.002)*ed(-(hy+.012),.002),rough=.9); cr=np.minimum(np.maximum(np.abs(x)-.0055,np.abs(hy-.050)-.020),np.maximum(np.abs(x)-.020,np.abs(hy-.050)-.0055)); put(h_&fz,hx('#d8d4c8'),ed(cr,.002),rough=.6,h=1.5)
    if k=='shako_br':
        f=mk('front'); put(f,hx('#0a0a0b'),ed(-(hy-.176*np.sqrt(np.clip(np.cos(np.clip(x/.1,-1.3,1.3)),0,1))+.0),.003)*0,rough=.4); d=np.hypot(x/.030,(hy-.085)/.042); put(f,brass*(1+.2*mid)[...,None],ed(d-1,.06),rough=.36,metal=1,h=2.5); put(f,brass*.5,ed(np.abs(d-.72)-.05,.05)*.7)
        cd=ed(np.abs(hy-.030-.030*np.cos(x*26)-.0)-.0045,.002)*(z>HC[2]-.01); put(f|mk('hat'),hx('#c9c2ae')*(1+.4*np.sin(x*900))[...,None],cd*(hy>-.01),h=2)
    if k=='helm':
        h_=mk('hat'); put(h_,(hx(cfg['helmc']) if cfg.get('helmc') else np.array([.60,.61,.63]))*(1+.08*mid)[...,None],rough=.3,metal=1.); put(h_,hx('#17110d')*(1+.8*fine)[...,None],ed(hy-.022,.004),rough=.9,metal=0,h=1); put(mk('crest'),brass*(1+.25*np.sin(z*500))[...,None],rough=.34,metal=1); put(mk('mane'),hx('#0e0b0a')*(1+.9*fine)[...,None],rough=.7)
    if k=='bear': put(mk('hat'),hx('#120e0b')*(1+1.6*fine+.8*mid)[...,None],rough=.95); H+=mk('hat')*(fbm(xx*300,yy*60,3,s=8)-.5)*6
    if cfg.get('dice'): a_=np.arctan2(x,z-HC[2])*7; dk=((np.floor(a_)+np.floor((hy+.02)/.0135))%2)[...,None]; put(mk('hat'),hx('#8e2420')*dk+hx('#cfc9b8')*(1-dk),ed(hy-.008,.002),rough=.9,h=1)
    if k=='bicorne': put(ht,hx('#b08a3a') if cfg['type']=='gen' and not cfg.get('nogilt') else hx('#1d1b1c') if not cfg.get('nogilt') else hx('#17151a'),ed(-(hy-.112*np.clip(np.cos(x*6.4),0,1)**.55+.012),.003),rough=.45,metal=.8 if cfg['type']=='gen' and not cfg.get('nogilt') else 0,h=1); r=np.hypot(x-.05,hy-.03); cq=cfg.get('ckd') or ('#0b0a0b' if cfg.get('nogilt') else None); put(ht&fz,hx(cq or '#a01e1e'),ed(r-.024,.002)); (0 if cq else (put(ht&fz,hx('#d8d4c8'),ed(r-.016,.002)),put(ht&fz,hx('#1c2f63'),ed(r-.008,.002))))
    put(mk('visor'),hx('#0b0a0b'),rough=.32); put(mk('pom'),cloth(cfg.get('pom','#8e1f1c')),rough=.95)
    pm=mk('plume'); put(pm,cloth(cfg.get('plume','#d8d4c8')),rough=.95); put(pm,cloth(cfg.get('plume2',cfg.get('plume','#d8d4c8'))),ed(hy-.15,.01))
    # ---- 装具 ----
    pk=mk('pack'); px,py=x,y-1.185
    if cfg.get('pack')=='fr':
        pa=ss(.46,.56,fbm(x*9+3,y*9+z*9,4,s=31)); fur=(fbm(xx*70,yy*420,3,s=33)-.5); put(pk,(hx('#4a3122')*(1-pa[...,None])+hx('#86735b')*pa[...,None])*(1+.5*fur)[...,None],rough=.95); H+=pk*fur*3
    elif cfg.get('pack')=='br': put(pk,hx('#121113')*(1+.3*mid)[...,None],rough=.45); r=np.hypot(x,py); put(pk&(z<-.2),hx(cfg['cuff']),ed(np.abs(r-.058)-.006,.002)); put(pk&(z<-.2),hx('#c9c2ae'),ed(np.abs(x)+np.abs(py*2.2)-.03,.003)*.8)
    if cfg.get('pack'): stp=np.min([np.abs(px-a) for a in(-.085,0,.085)],axis=0); put(pk,hx('#b8ae96'),ed(stp-.009,.0015)*((z<-.2)|(np.abs(N[...,1])>.5)),rough=.75,h=2.2); put(pk&(z<-.2),hx('#8d8a80'),ed(np.maximum(stp-.012,np.abs(py+.06)-.010),.0015),rough=.4,metal=1,h=1.5)
    rl=mk('roll'); rc=hx('#8b8375' if cfg.get('pack')=='fr' else '#6d6a66'); put(rl,rc*(1+.16*mid+.16*fine)[...,None],rough=.95); H+=rl*(fbm(x*50,z*8+y*9,3,s=41)-.5)*3; put(rl,hx('#b8ae96'),ed(np.min([np.abs(x-a) for a in(-.085,0,.085)],axis=0)-.009,.0015),h=2)
    put(mk('cbox'),hx('#0f0d0d')*(1+.3*mid)[...,None],rough=.35); put(mk('cbox'),brass,ed(np.hypot(z+.085,y-.86)-.017,.002)*(1 if cfg['type']!='br' else 0),rough=.35,metal=1); put(mk('scab'),hx('#0f0c0a'),rough=.45); put(mk('canteen'),hx('#38546b')*(1+.2*mid)[...,None],rough=.6); put(mk('haver'),hx('#b4aa91')*(1+.15*mid)[...,None],rough=.95)
    # ---- 武器 ----
    wood=hx('#4b2a17')*(1+.35*(fbm(xx*30,yy*700,3,s=51)-.5)*2+.1*fine)[...,None]; put(mk('stock'),wood,rough=.42); st=np.array([.56,.57,.58]) if cfg['type']!='br' else np.array([.40,.40,.41]); put(mk('barrel','rod','bay','sock','cock','lock','guard'),st*(1+.10*mid+.06*fine)[...,None],rough=.34,metal=1.); put(mk('band'),(st if cfg['type']!='br' else brass),rough=.36,metal=1)
    if cfg['type']=='br': put(mk('guard'),brass,rough=.36,metal=1)
    put(mk('blade'),np.array([.62,.63,.65])*(1+.08*mid)[...,None],rough=.25,metal=1); put(mk('hilt'),brass,rough=.35,metal=1); put(mk('grip'),hx('#1a1210'),rough=.6)
    put(mk('linst'),wood,rough=.6); put(mk('sponge'),hx('#8f877a')*(1+.3*fine)[...,None],rough=1)
    if era: EC.gear_({**globals(),**locals()},cfg)
    elif k in('stove','fmitre') or cfg.get('bplate'): EC.eracfg3.gear3_({**globals(),**locals()},{'arm':'flint',**cfg})
    if cfg['hat']=='tarp' and not era: EC.eracfg8.paint_({**globals(),**locals()},cfg)
    if not era: EC.eracfg12.paint_({**globals(),**locals()},cfg); EC.eracfg14.paint_({**globals(),**locals()},cfg)
    if cfg.get('nolz'): h_=mk('hat'); put(h_&fz,felt,ed(np.hypot(x,hy-.062)-.056,.002),rough=.88,metal=0); put(h_&fz,hx('#b9b7ae')*(1+.2*mid)[...,None],ed(np.minimum(np.hypot(x,hy-.066)-.017,np.maximum(np.abs(np.abs(x)-.0)-.004,np.abs(hy-.066)-.026)),.002),rough=.36,metal=1,h=2.); put(h_,hx('#d8d4c8'),ed(np.abs(hy-.150)-.006,.002),rough=.8,h=1)
    # 尘土与边缘膨胀
    dust=np.clip(.10+.30*big,0,1)*.35*((ID>=0)&~mk('eyel','eyer')); put(dust,hx('#7d6d55'))
    miss=ID<0; _,(iy,ix)=distance_transform_edt(miss,return_indices=True); C=C[iy,ix]; H=H[iy,ix]; Rg=Rg[iy,ix]; Mt=Mt[iy,ix]
    H=gaussian_filter(H+fine*.35*(Mt<.5),.8); gy,gx=np.gradient(H); k=.55; n=np.stack([-gx*k,gy*k,np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    return np.clip(C,0,1),n,np.clip(Rg,.05,1),np.clip(Mt,0,1)
def save(name,C,n,R,M,out,size=1024,q=88):
    d=lambda a:cv2.resize(a.astype(np.float32),(size,size),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{out}/{name}_c.webp',(d(C)[...,::-1]*255+.5).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]); nn=d(n); nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
    # 法线xy + 粗糙 + 金属 打包一张: R=nx G=ny B=rough, 金属写进 rough 的高低半区(>=.5 金属)
    r,m=d(R),d(M); b=np.where(m>.5,.5+.5*r,.5*r*.98); cv2.imwrite(f'{out}/{name}_n.webp',(np.stack([b,nn[...,1]*.5+.5,nn[...,0]*.5+.5],-1)*255+.5).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
CFG=dict(
 fr_line=dict(type='fr',coat='#1f2b49',lapel='#cfcabd',pipe='#8e2420',cuff='#8e2420',cpipe='#cfcabd',collar='#8e2420',strap='coat',turn='#cfcabd',trou='#b9b2a2',belts='#cfc8b6',pack='fr',hat='shako_fr',stache=1),
 br_line=dict(type='br',coat='#861f1a',lapel='#861f1a',pipe='#cfc9b8',cuff='#c2a23f',collar='#c2a23f',strap='#c2a23f',turn='#cfc9b8',trou='#74747a',belts='#d3cdbd',pack='br',hat='shako_br',plume='#d8d4c8',plume2='#9a2320',hair='#5b3f26'),
 fr_cuir=dict(type='cuir',coat='#1f2b49',lapel='#1f2b49',pipe='#8e2420',cuff='#8e2420',collar='#8e2420',strap='coat',turn='#cfcabd',trou='#c2bcab',hat='helm',plume='#9a2320',epau='#8e2420',stache=1,glove=1,mud=.35),
 br_grey=dict(type='br',coat='#861f1a',lapel='#861f1a',pipe='#c2a23f',cuff='#24366b',collar='#24366b',strap='#24366b',turn='#24366b',trou='#6d6e76',stripe='#24366b',belts='#d3cdbd',nb=1,hat='bear',plume='#d8d4c8',hair='#6a3f22',glove=1,mud=.4),
 br_roy=dict(type='br',coat='#861f1a',lapel='#861f1a',pipe='#c2a23f',cuff='#24366b',collar='#24366b',strap='#24366b',turn='#24366b',trou='#6d6e76',stripe='#24366b',belts='#d3cdbd',nb=1,hat='helm',plume='#d8d4c8',hair='#6a3f22',glove=1,mud=.4),
 fr_art=dict(type='frart',coat='#1b2540',lapel='#1b2540',pipe='#8e2420',cuff='#8e2420',collar='#1b2540',strap='coat',turn='#8e2420',trou='#1f2947',belts='#cfc8b6',nb=1,hat='shako_fr',epau='#8e2420',stache=1),
 br_art=dict(type='br',coat='#1f2a48',lapel='#1f2a48',pipe='#c2a23f',cuff='#8e2420',collar='#8e2420',strap='#8e2420',turn='#cfc9b8',trou='#74747a',belts='#d3cdbd',nb=1,hat='shako_br',plume='#d8d4c8',hair='#5b3f26'),
 fr_gen=dict(type='gen',coat='#1b2442',lapel='#1b2442',pipe='#b08a3a',cuff='#1b2442',cpipe='#b08a3a',collar='#1b2442',strap='#b08a3a',turn='#1b2442',trou='#cfc9b8',hat='bicorne',epau='#c09a48',glove=1,mud=.3),
 br_gen=dict(type='gen',coat='#7d1c18',lapel='#7d1c18',pipe='#b08a3a',cuff='#24366b',cpipe='#b08a3a',collar='#24366b',strap='#b08a3a',turn='#24366b',trou='#77777c',hat='bicorne',epau='#c09a48',glove=1,mud=.3))
CFG.update(
 fr_guard=dict(type='fr',coat='#1c2743',lapel='#cfcabd',pipe='#8e2420',cuff='#8e2420',cpipe='#cfcabd',collar='#1c2743',strap='coat',turn='#8e2420',trou='#1f2947',belts='#cfc8b6',pack='fr',hat='bear',plume='#9a2320',epau='#8e2420',stache=1),
 fr_light=dict(type='fr',coat='#1b2540',lapel='#1b2540',pipe='#cfcabd',cuff='#1b2540',cpipe='#cfcabd',collar='#8e2420',strap='coat',turn='#1b2540',trou='#1f2947',belts='#cfc8b6',pack='fr',hat='shako_fr',pom='#3f6b34',epau='#33532c',stache=1),
 fr_drag=dict(type='fr',coat='#22402c',lapel='#8a2a35',pipe='#cfcabd',cuff='#8a2a35',collar='#8a2a35',strap='coat',turn='#8a2a35',trou='#c2bcab',belts='#cfc8b6',nb=1,hat='helm',helmc='#a8823c',plume='#22402c',stache=1,glove=1,mud=.35,shab='#22402c',horse='#3a1f12'),
 fr_chas=dict(type='fr',coat='#263f29',lapel='#263f29',pipe='#b5642a',cuff='#b5642a',collar='#b5642a',strap='coat',turn='#b5642a',trou='#263f29',stripe='#b5642a',belts='#cfc8b6',nb=1,hat='shako_fr',pom='#b5642a',epau='#cfcabd',stache=1,glove=1,mud=.4,shab='#263f29',sheep='#1d1a19',horse='#5b2f16'),
 br_guard=dict(type='br',coat='#8a1f1a',lapel='#8a1f1a',pipe='#c2a23f',cuff='#24366b',collar='#24366b',strap='#24366b',turn='#cfc9b8',trou='#77777c',belts='#d8d2c2',pack='br',hat='shako_br',plume='#d8d4c8',plume2='#d8d4c8',hair='#5b3f26',epau='#d3cdbd'),
 br_high=dict(type='br',coat='#861f1a',lapel='#861f1a',pipe='#cfc9b8',cuff='#c2a23f',collar='#c2a23f',strap='#c2a23f',turn='#cfc9b8',trou='#74747a',belts='#d3cdbd',pack='br',hat='bear',dice=1,plume='#d8d4c8',hair='#7a4a26',kilt=1,mud=.3),
 br_ldr=dict(type='fr',coat='#1f2d52',lapel='#b8963a',pipe='#c9c2ae',cuff='#b8963a',collar='#b8963a',strap='coat',turn='#b8963a',trou='#6d6e76',stripe='#b8963a',belts='#d3cdbd',nb=1,hat='shako_fr',pom='#d8d4c8',epau='#c9c2ae',hair='#5b3f26',glove=1,mud=.4,shab='#1f2d52',horse='#4a2412'),
 pr_line=dict(type='fr',coat='#20283f',lapel='#20283f',pipe='#8e2420',cuff='#8e2420',collar='#8e2420',strap='#cfc9b8',turn='#8e2420',trou='#77777c',belts='#d3cdbd',pack='fr',hat='shako_fr',cover=1,stache=1,hair='#7a5a34'),
 pr_land=dict(type='fr',coat='#2c3c56',lapel='#2c3c56',pipe='#8e2420',cuff='#2c3c56',cpipe='#8e2420',collar='#8e2420',strap='#8e2420',turn='#2c3c56',trou='#aaa391',belts='#cfc8b6',nb=1,pack='fr',hat='cap',hair='#7a5a34'),
 pr_jag=dict(type='fr',coat='#21362a',lapel='#21362a',pipe='#8e2420',cuff='#8e2420',collar='#8e2420',strap='coat',turn='#8e2420',trou='#77777c',belts='#1b1613',nb=1,pack='fr',hat='shako_fr',cover=1,hair='#7a5a34'),
 pr_drag=dict(type='fr',coat='#5b7a99',lapel='#5b7a99',pipe='#8e2420',cuff='#8e2420',collar='#8e2420',strap='#8e2420',turn='#8e2420',trou='#77777c',stripe='#8e2420',belts='#d3cdbd',nb=1,hat='shako_fr',cover=1,stache=1,hair='#7a5a34',glove=1,mud=.4,shab='#5b7a99',lace='#8e2420',sheep='#1d1a19',horse='#5b2f16'),
 pr_hus=dict(type='br',coat='#22315c',lapel='#22315c',pipe='#cfc9b8',cuff='#8e2420',collar='#8e2420',strap='coat',turn='#22315c',trou='#6d6e76',stripe='#8e2420',belts='#d3cdbd',nb=1,hat='shako_fr',cover=1,stache=1,hair='#7a5a34',glove=1,mud=.4,shab='#22315c',lace='#cfc9b8',horse='#4a2412'),
 pr_art=dict(type='frart',coat='#20283f',lapel='#20283f',pipe='#8e2420',cuff='#121214',collar='#121214',strap='#8e2420',turn='#8e2420',trou='#77777c',belts='#cfc8b6',nb=1,hat='shako_fr',cover=1,stache=1,hair='#7a5a34'),
 pr_gen=dict(type='gen',coat='#20283f',lapel='#20283f',pipe='#b08a3a',cuff='#8e2420',cpipe='#b08a3a',collar='#8e2420',strap='#b08a3a',turn='#8e2420',trou='#77777c',hat='bicorne',epau='#c09a48',glove=1,mud=.3,hair='#b9b2a2',stache=1,shab='#20283f',horse='#3a1f12'))
CFG.update(
 fr_yg=dict(type='fr',coat='#1f2b49',lapel='#1f2b49',pipe='#cfcabd',cuff='#9a2420',cpipe='#cfcabd',collar='#9a2420',strap='#9a2420',turn='#9a2420',trou='#c2bcab',belts='#cfc8b6',pack='fr',hat='shako_fr',pom='#a8281f',epau='#9a2420',stache=1),
 br_rifle=dict(type='br',coat='#1f3326',lapel='#1f3326',pipe='#cfc9b8',cuff='#141414',collar='#141414',strap='#141414',turn='#1f3326',trou='#1f3326',belts='#1b1613',pack='br',hat='stove',plume='#3f6b34',silver=1,hair='#5b3f26',lacec='#121212'),
 br_lite=dict(type='br',coat='#861f1a',lapel='#861f1a',pipe='#cfc9b8',cuff='#c2ad7c',collar='#c2ad7c',strap='#c2ad7c',turn='#cfc9b8',trou='#74747a',belts='#d3cdbd',pack='br',hat='stove',plume='#3f6b34',hair='#5b3f26'),
 pr_fus=dict(type='fr',coat='#20283f',lapel='#20283f',pipe='#8e2420',cuff='#8e2420',collar='#8e2420',strap='#cfc9b8',turn='#8e2420',trou='#77777c',belts='#1b1613',pack='fr',hat='shako_fr',cover=1,stache=1,hair='#7a5a34'))
# 考据：线列与轻步兵的燧发枪兵没有短刀，只背一条弹药盒带
CFG['fr_line']['nb']=1; CFG['fr_light']['nb']=1; CFG['fr_guard']['bplate']='#b08a3a'; CFG['br_ldr'].update(hat='shako_fr',nolz=1)
import eracfg as EC
CFG.update(EC.CFG2); EC.eracfg8.cfg(CFG); EC.eracfg12.cfg(CFG); EC.eracfg14.cfg(CFG)
MOUNTED={k for k,c in EC.CFG2.items() if c.get('mount')}|{'fr_cuir','br_grey','br_roy','fr_gen','br_gen','fr_drag','fr_chas','br_ldr','pr_drag','pr_hus','pr_gen'}; FOOT={'fr_line','br_line','fr_guard','fr_light','br_guard','br_high','pr_line','pr_land','pr_jag','fr_yg','br_rifle','br_lite','pr_fus','sm_mar','sm_fus','sm_sp'}
MOUNTED|={k for k,c in CFG.items() if c.get('mount')}; FOOT|={k for k,c in CFG.items() if c.get('footg')}
def build(kind):
    if kind in EC.CFG2: return EC.build2(kind)
    c=CFG[kind]; t=c['type']; mounted=kind in MOUNTED
    A=coat()+trousers(loose=0 if kind in('fr_cuir','fr_gen','fr_drag','sm_off') or c.get('kilt') or c.get('tight') or c.get('boot12') else 1)+hands()+head()+collar()+(EC.eracfg14.hat14(c['hat'],c) if c['hat'] in EC.eracfg14.HAT14 else EC.eracfg12.hat12(c['hat'],c) if c['hat'] in EC.eracfg12.HAT12 else EC.eracfg3.hat4(c['hat'],c) if c['hat'] in EC.eracfg3.HAT4 else EC.joinp(EC.eracfg8.hat9(c['hat'],c)) if c['hat'] in EC.eracfg8.HAT9 else hat(c['hat']))
    if c.get('kilt'): A+=kilt()
    elif t!='cuir' and not c.get('notail'): A+=tails()
    if kind in('fr_cuir','fr_gen','fr_drag','sm_off') or c.get('boot12'): 
        for p in shoes(True): p.UV=planar_uv(p.V,p.F,'shoe',(2,1),sub_=(0 if p.name[-1]=='L' else .5,0,.5,1)); A.append(p)
    else: A+=shoes()
    if t=='cuir': A=EC.cuirass(A)
    if c.get('pack'): A+=[p for p in pack(c['pack']) if not(c.get('croll12') and p.name=='roll')]
    A+=EC.eracfg12.extra(c)
    if kind in FOOT: A+=[p for p in acc(c.get('kitt') or ('br' if t=='br' else 'fr')) if not(c.get('nokit') and p.name in('canteen','haver'))]
    if kind in FOOT: A+=musket()
    elif mounted: A+=sabre()
    elif t in('frart',) or kind.endswith('_art'): A+=staff()
    return A,c
if __name__=='__main__':
    import bpy,time
    k=sys.argv[1]; S=int(sys.argv[2]); bpy.ops.wm.read_factory_settings(use_empty=True); t=time.time(); A,c=build(k); r=paint(A,c,S); os_='/tmp/r/tex'; import os; os.makedirs(os_,exist_ok=True); save(k,*r,os_,1024); print(k,round(time.time()-t,1))
