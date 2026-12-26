"""马具、鬃、尾 + 马的贴图"""
from horse import *
from man import tubeg,grid,box,smooth,normals
def tack(kind='fr'):
    """[(name,V,F,W)]"""
    out=[]; oneh=lambda b,n:(lambda w:(w.__setitem__((slice(None),HI[b]),1),w)[1])(np.zeros((n,HN)))
    mix=lambda V:(lambda t:np.stack([1-t,t]+[t*0]*(HN-2),1))(np.clip((V[:,2]+.15)/.35,0,1))
    def drape(z0,z1,y0,off,nu=12,nv=8,dz=None):
        def surf(u,v):
            z=z0+(z1-z0)*u; a=(v-.5)*2; low=y0+(dz(u) if dz else 0); return z,a,low
        V=[];
        for i in range(nu+1):
            for j in range(nv+1):
                z,a,low=surf(i/nu,j/nv); sg=1 if a>=0 else -1; s=abs(a); top=1.60; 
                # 沿截面走
                y=top-(top-low)*s**1.35; x=.0; V.append([sg*(.02+.30*min(1,s*2.2)**.6),y,z])
        V=np.array(V,float); F=[[i*(nv+1)+j,i*(nv+1)+j+1,(i+1)*(nv+1)+j+1,(i+1)*(nv+1)+j] for i in range(nu) for j in range(nv)]
        P=V.copy()
        for _ in range(14):
            d=parts_body(P); g=np.stack([parts_body(P+np.eye(3)[i]*.004)-parts_body(P-np.eye(3)[i]*.004) for i in range(3)],-1)/.008; g[:,2]*=.2; g/=np.maximum(np.linalg.norm(g,axis=1,keepdims=True),.3); P=P-g*(np.clip(d-off,-.06,.06))[:,None]
            P[:,1]=np.where(np.abs(V[:,0])>.1,V[:,1]*.5+P[:,1]*.5,P[:,1])
        return P,F
    V,F=drape(-.62,.30,1.02,.020,14,12,lambda u:.02-.16*max(0,(.5-u))); out.append(('shab',V,F,mix(V)))
    V,F=drape(-.30,.26,1.14,.040,8,10); out.append(('saddle',V,F,mix(V)))
    V,F=tubeg([(x,1.585+.035*math.cos(x*6),-.36) for x in np.linspace(-.27,.27,9)],[.045]+[.075]*7+[.045],10); out.append(('valise',V,F,mix(V)))
    if kind!='x':
        V,F=tubeg([(x,1.585+.02*math.cos(x*6),.27) for x in np.linspace(-.24,.24,9)],[.04]+[.062]*7+[.04],10); out.append(('cloak',V,F,mix(V)))
    ring=[]; 
    for a in np.linspace(0,2*math.pi,25):
        p=np.array([[.29*math.sin(a),1.18+.36*math.cos(a),.10]]); 
        for _ in range(10): d=parts_body(p); g=np.array([(parts_body(p+np.eye(3)[i]*.004)-parts_body(p-np.eye(3)[i]*.004))[0] for i in range(3)])/.008; g[2]=0; p=p-g*np.clip(d-.012,-.05,.05)
        ring.append(p[0])
    V,F=tubeg(ring,[(.022,.006)],6,cap=False); out.append(('girth',V,F,mix(V)))
    # 胸带与笼头缰绳
    for sx in(1,-1):
        pts=[(sx*(.30-.30*max(0,(u-.45)/.55)**2),1.36-.17*u,.22+.70*u) for u in np.linspace(0,1,12)]; q=[]
        for p in pts:
            p=np.array([p],float)
            for _ in range(10): d=field(p)[0]; g=np.array([(field(p+np.eye(3)[i]*.004)[0]-field(p-np.eye(3)[i]*.004)[0])[0] for i in range(3)])/.008; p=p-g*np.clip(d-.012,-.05,.05)
            q.append(p[0])
        V,F=tubeg(q,[(.006,.020)],6); out.append(('strapb',V,F,mix(V)))
        a=np.array([0,1.965,1.13]); b=np.array([0,1.44,1.53]); d_=(b-a)/np.linalg.norm(b-a); up=np.array([0,-d_[2],d_[1]])*-1.
        pt=lambda t,u,x:a+d_*t+up*u+np.array([sx*x,0,0])
        def onto(p):
            p=np.array([p],float)
            for _ in range(10): d=field(p)[0]; g=np.array([(field(p+np.eye(3)[i]*.004)[0]-field(p-np.eye(3)[i]*.004)[0])[0] for i in range(3)])/.008; p=p-g*np.clip(d-.008,-.04,.04)
            return p[0]
        for nm,L in(('br1',[pt(.03,.07,.02),pt(.08,.0,.09),pt(.30,-.06,.09),pt(.50,-.06,.07)]),('br2',[pt(.34,.07,.0),pt(.35,.02,.08),pt(.37,-.05,.08),pt(.38,-.13,.02)]),('br3',[pt(.13,.09,.0),pt(.12,.05,.09),pt(.06,.0,.09)]),('br4',[pt(.07,.0,.09),pt(.12,-.10,.09),pt(.13,-.19,.02)])): V,F=tubeg([onto(p) for p in L],[(.004,.013)],6); out.append((nm,V,F,oneh('head',len(V))))
        bit=pt(.52,-.07,.085); r=[bit,(sx*.13,1.50,1.10),(sx*.10,1.68,.62),(0.05,1.80,.30)]; V,F=tubeg(r,[(.004,.011)],5); W=np.zeros((len(V),HN)); n=5
        for i,w in enumerate((('head',),('head','neck2'),('neck1','fore'),('fore','body'))):
            for k in w: W[i*n:(i+1)*n,HI[k]]=1/len(w)
        out.append(('rein',V,F,W))
        st=np.array([[sx*.30,1.36,.10],[sx*.36,1.12,.13],[sx*.37,.93,.15]]); V,F=tubeg(st,[(.005,.016)],5); out.append(('leather',V,F,mix(V))); V,F=tubeg([(sx*.37,.93,.15),(sx*.31,.86,.15),(sx*.31,.835,.15),(sx*.43,.835,.15),(sx*.43,.86,.15),(sx*.37,.93,.15)],.010,5); out.append(('iron',V,F,mix(V)))
    # 鬃: 右侧垂挂的片
    crest=[np.array(p) for p in((0,1.66,.44),(0,1.80,.66),(0,1.92,.86),(0,2.015,1.03),(0,2.05,1.13))]; from scipy.interpolate import PchipInterpolator as I; C=I(np.linspace(0,1,5),np.array(crest))
    rng=np.random.default_rng(3); Vs=[];Fs=[];Ws=[]; o=0; nu,nv=34,6
    for lay in range(2):
        V=[]
        for i in range(nu+1):
            u=i/nu; c=C(u); L=(.24+.05*math.sin(u*23+lay)+.05*rng.random())*(1-.35*u)
            for j in range(nv+1):
                v=j/nv; V.append([-(.012+.105*min(1,v*2.4)**.7+.012*lay+.010*math.sin(u*60+lay*2)*v),c[1]+.018*(1-v)-L*v,c[2]+.02*math.sin(u*40)*v-.05*v])
        V=np.array(V); F=[[i*(nv+1)+j,(i+1)*(nv+1)+j,(i+1)*(nv+1)+j+1,i*(nv+1)+j+1] for i in range(nu) for j in range(nv)]; Vs.append(V); Fs+=[[k+o for k in f] for f in F]+[[k+o for k in f][::-1] for f in F]; o+=len(V)
    V,F=tubeg([C(u)+[0,.0,0] for u in np.linspace(0,1,12)],[(.018,.030)],6); Vs.append(V); Fs+=[[k+o for k in f] for f in F]; o+=len(V); V,F=tubeg([(0,2.06,1.13),(.01,2.04,1.21),(.015,1.94,1.275),(.01,1.86,1.32)],[(.028,.02),(.032,.016),(.024,.012),(.006,.004)],6); fl=(o,o+len(V)); Vs.append(V); Fs+=[[k+o for k in f] for f in F]
    V=np.concatenate(Vs); W=np.zeros((len(V),HN)); t=np.clip((V[:,2]-.44)/.69,0,1); W[:,HI['neck1']]=np.clip(1-t*1.9,0,1); W[:,HI['neck2']]=np.clip(1-np.abs(t-.55)*2.4,0,1); W[:,HI['head']]=np.clip((t-.72)*4,0,1); W[fl[0]:]=0; W[fl[0]:,HI['head']]=1; W/=W.sum(1,keepdims=True); out.append(('mane',V,Fs,W))
    # 尾
    V,F=tubeg([(0,1.44,-.74),(0,1.43,-.86),(0,1.28,-.965),(0,1.02,-1.00),(0,.78,-.98),(0,.62,-.95)],[(.035,.035),(.045,.045),(.060,.055),(.072,.062),(.052,.046),(.014,.012)],10); a=np.arctan2(V[:,0],V[:,2]+.95); V[:,0]*=1+.18*np.sin(a*5); t=np.clip((1.40-V[:,1])/.45,0,1); W=np.zeros((len(V),HN)); W[:,HI['tail1']]=1-t; W[:,HI['tail2']]=t; out.append(('tailh',V,F,W)); return out
def parts_body(P): return parts(P)['body'] if P.ndim>1 else parts(P[None])['body'][0]
if __name__=='__main__':
    from view import *; clear(); H=np.load('/home/user/total-war/assets-src/cache/horse.npz'); T=tack(); col=dict(shab=(.05,.07,.16),saddle=(.55,.5,.42),valise=(.05,.07,.16),cloak=(.5,.5,.47),mane=(.02,.015,.01),tailh=(.02,.015,.01),iron=(.5,.5,.5))
    for i,ry in enumerate((90,35,215)): 
        R=Ry(math.radians(ry)); add(H['V']@R.T,H['F'],(.12,.055,.028),loc=((i-1)*2.6,0,0),rough=.45)
        for n,V,F,W in T: add(V@R.T,F,col.get(n,(.03,.02,.015)),loc=((i-1)*2.6,0,0),name=n)
    shot('/tmp/r/h2.png',(0,1.5,10.5),(0,1.05,0),50,1800,640,16)
