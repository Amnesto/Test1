"""类型 -> 图集 + LOD 网格。 用法: export.py <type> <atlas>"""
import sys,os,json,time; sys.path.insert(0,'/home/user/total-war/assets-src')
import bpy; from paint import *; import tack as TK, horse as HS
from mathutils import Vector; from mathutils.bvhtree import BVHTree
SC='/home/user/total-war/assets-src/cache/'; OUT=os.environ.get('OUT','/home/user/total-war/game-bin/')
def tack_():
    """马具与兵种无关，算一次就存下"""
    import pickle; f=SC+'tack.pkl'; t=max(os.path.getmtime(os.path.dirname(os.path.abspath(__file__))+'/'+q) for q in('tack.py','horse.py'))
    if not os.path.exists(f) or os.path.getmtime(f)<t:
        r=TK.tack('fr'); g=f+str(os.getpid()); pickle.dump(r,open(g,'wb')); os.replace(g,f)
    return pickle.load(open(f,'rb'))
def ao(parts,skip=('weapon',),n=40,dist=.45):
    V=[];F=[];o=0
    for p in parts:
        if p.reg in('musket',): continue
        V.append(p.V); F+=[[i+o for i in f] for f in p.F]; o+=len(p.V)
    T=BVHTree.FromPolygons(np.concatenate(V).tolist(),F); rng=np.random.default_rng(1); out=[]
    u=(np.arange(n)+.5)/n; ph=np.arange(n)*2.39996; r=np.sqrt(u); D=np.stack([r*np.cos(ph),r*np.sin(ph),np.sqrt(1-u)],1)
    for p in parts:
        if p.reg=='musket' or p.name.startswith('eye'): out.append(np.ones(len(p.V))); continue
        N=normals(p.V,p.F); A=np.zeros(len(p.V)); st=max(1,len(p.V)//1500); idx=np.arange(0,len(p.V),st)
        for i in idx:
            nn=N[i]; 
            if nn@nn<.5: A[i]=1; continue
            a0,a1,a2=nn; t=np.array([a1*.2-a2*.9,a2*.31-a0*.2,a0*.9-a1*.31]); t/=np.linalg.norm(t); b=np.array([a1*t[2]-a2*t[1],a2*t[0]-a0*t[2],a0*t[1]-a1*t[0]]); q=p.V[i]+nn*.006; h=0
            for d in D: 
                w=t*d[0]+b*d[1]+nn*d[2]; c=T.ray_cast(Vector(q),Vector(w),dist)
                if c[0] is not None: h+=1-c[3]/dist*.7
            A[i]=1-h/n
        if st>1:
            from scipy.spatial import cKDTree; k=cKDTree(p.V[idx]); d,j=k.query(p.V,k=min(4,len(idx))); w=1/(d+1e-3); A=(A[idx][j]*w).sum(1)/w.sum(1)
        out.append(np.clip(A,.12,1) if p.name!='tw' else .5+.5*np.clip(A,0,1)) # 缠头布一层压一层，全按遮挡算会发黑
    return out
def raster_scalar(parts,vals,S):
    img=np.ones((S,S),np.float32); T=[]
    for p,a in zip(parts,vals):
        for f,uv in zip(p.F,p.UV):
            c=np.round(np.array(uv)*S*16).astype(np.int32)
            for i in range(1,len(f)-1): T.append((float(np.mean(a[[f[0],f[i],f[i+1]]])),c[[0,i,i+1]]))
    T.sort(key=lambda t:t[0]) # 共用一块贴图的里外两层：露在外面的（亮的）后画，免得里层的暗影盖上去
    for v,c in T: cv2.fillConvexPoly(img,c,v,cv2.LINE_8,4)
    return cv2.GaussianBlur(img,(0,0),S/500)
def dec(p,tgt,ang=55):
    """减面 -> (V,N,UV,W,tri)"""
    F=[list(map(int,f)) for f in p.F]; nt=sum(len(f)-2 for f in F); m=bpy.data.meshes.new('d'); m.from_pydata(p.V.tolist(),[],F); m.update()
    l=m.uv_layers.new(name='u'); l.data.foreach_set('uv',np.concatenate(p.UV).astype(np.float32).ravel()) if len(m.loops)==sum(map(len,F)) else None
    o=bpy.data.objects.new('d',m); bpy.context.scene.collection.objects.link(o); nb=p.W.shape[1]
    for b in range(nb):
        ii=np.where(p.W[:,b]>1e-3)[0]
        if len(ii): 
            g=o.vertex_groups.new(name=str(b)); 
            for i in ii: g.add([int(i)],float(p.W[i,b]),'REPLACE')
    if nt>tgt*1.05:
        # 先并面再减, 控制到目标
        d=o.modifiers.new('x','DECIMATE'); d.ratio=max(.002,tgt/nt); d.use_collapse_triangulate=True
    else: d=o.modifiers.new('x','TRIANGULATE')
    s=None; dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); q=bpy.data.meshes.new_from_object(e); names=[int(g.name) for g in o.vertex_groups]
    q.set_sharp_from_angle(angle=math.radians(ang)); nl=len(q.loops); vi=np.zeros(nl,int); q.loops.foreach_get('vertex_index',vi); V=np.zeros(len(q.vertices)*3); q.vertices.foreach_get('co',V); V=V.reshape(-1,3); N=np.array([c.vector[:] for c in q.corner_normals]); uv=np.zeros(nl*2,np.float32); q.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); W=np.zeros((len(V),nb))
    for i,v in enumerate(q.vertices):
        for g in v.groups: W[i,names[g.group]]=g.weight
    bpy.data.objects.remove(o); return V[vi],N,uv,W[vi],len(q.polygons)
HEADN=('head','eyel','eyer'); _HZ=None
def headpart(L,n):
    """头和眼珠：用 headlod.py 减好的那份，别让通用减面把嘴撕开"""
    global _HZ; _HZ=_HZ if _HZ is not None else np.load(os.path.dirname(os.path.abspath(__file__))+'/head_lod.npz'); c=np.r_[0,np.cumsum(_HZ[f'n{L}'])]*3; i=HEADN.index(n); s=slice(c[i],c[i+1]); return tuple(_HZ[f'{q}{L}'][s].astype(float) for q in 'VNUW')+(int(_HZ[f'n{L}'][i]),)
T0=dict(kilt=420,torso=760,cuirass=420,armL=360,armR=360,legL=460,legR=460,shoeL=120,shoeR=120,bootL=260,bootR=260,handL=190,handR=190,head=820,eyel=16,eyer=16,collar=70,tailL=60,tailR=60,hat=260,visor=44,front=70,pom=36,plume=36,crest=40,mane=44,pack=110,roll=90,cbox=12,scab=14,canteen=50,haver=12,stock=110,barrel=40,band=18,lock=12,cock=12,guard=24,rod=6,sock=12,bay=14,blade=30,grip=16,hilt=26,linst=16,sponge=40)
T1=dict(kilt=110,torso=190,cuirass=110,armL=92,armR=92,legL=120,legR=120,shoeL=26,shoeR=26,bootL=60,bootR=60,handL=28,handR=28,head=130,collar=24,tailL=12,tailR=12,hat=72,visor=12,front=20,pom=10,plume=14,crest=14,mane=14,pack=30,roll=26,cbox=12,canteen=14,haver=12,stock=28,barrel=14,bay=6,blade=12,hilt=8,linst=10,sponge=14)
T2=dict(kilt=36,torso=46,cuirass=30,armL=22,armR=22,legL=28,legR=28,shoeL=6,shoeR=6,bootL=14,bootR=14,handL=6,handR=6,head=26,tailL=4,tailR=4,hat=30,front=6,pom=4,plume=6,crest=6,mane=6,pack=14,roll=10,cbox=6,stock=10,barrel=6,bay=3,blade=4,linst=6,sponge=6)
import eracfg as EC, eracfg2 as E2C; from era import clipf,joinp; T0.update(EC.X0); T1.update(EC.X1); T2.update(EC.X2); T1['band2']=28; T2['band2']=14 # 头巾的下缘，远看也得留着
H0=dict(harn=220,caps=620,capt=760,bard=900,horse=3600,shab=160,saddle=110,valise=80,cloak=80,girth=60,strapb=60,br1=24,br2=24,br3=20,br4=20,rein=24,leather=12,iron=40,mane=420,tailh=110)
H1=dict(harn=70,caps=170,capt=240,bard=240,horse=1050,shab=54,saddle=36,valise=24,cloak=24,strapb=16,br1=10,br2=10,rein=8,mane=110,tailh=40)
H2=dict(harn=24,caps=52,capt=64,bard=60,horse=300,shab=18,saddle=12,valise=8,mane=30,tailh=14)
_sh=lambda a,b,t,r=.020:[('shaft',[(a,r),(b,r),(t,.004)],0)]
_sw=lambda l:[('blade',[(0,.024),(l,.006)],0)]
WP5=dict(dory=_sh(-1.12,1.24,1.50),framea=_sh(-.85,.95,1.20),lance0=_sh(-1.1,1.5,1.78),jav=_sh(-.58,.66,.89,.017),jis=_sh(-.80,1.04,1.33),pi=_sh(-.95,1.65,2.04),kontos=_sh(-1.35,2.0,2.32,.022),jih=_sh(-.95,1.5,1.80),ji=_sh(-.85,1.25,1.53),
 pila=[('shaft5',[(-.62,.018),(.42,.022),(.55,.010),(1.09,.004)],1)]+_sw(.56),soli=[('pil',[(-.62,.012),(0,.013),(1.01,.004)],1)]+_sw(.60),gaes=[('shaft5',[(-.62,.015),(.72,.015),(.91,.004)],1)]+_sw(.76),
 glad=_sw(.62),kopis=_sw(.60),kopisc=_sw(.64),celt=_sw(.76),celtc=_sw(.78),jian=_sw(.74),jianc=_sw(.82),hdao=_sw(.76),hdaoc=_sw(.80),club=[('shaft',[(-.14,.018),(.55,.034),(.70,.02)],0)],sag=[('shaft',[(-.14,.018),(.42,.018),(.47,.07),(.53,.02)],0)])
BOW_=('bow','xbow','rbow','lbow','pila','soli','gaes','yumi','abow','sbow','tpai') # 多一根“弦/重标枪”骨骼的兵器
WP5.update(niao=[('stock',[(-.20,.03),(.2,.026),(1.10,.012)],0)],kata=[('blade',[(-.26,.017),(.02,.017),(.06,.022),(.72,.005)],0)],naga=_sh(-1.06,3.3,3.60,.018),yari=_sh(-1.0,1.4,1.66),jumonji=_sh(-1.0,1.4,1.66),yaric=_sh(-1.0,1.6,1.86),nagi=[('shaft',[(-.72,.02),(.84,.02),(1.1,.035),(1.40,.006)],0)],nodachi=[('blade',[(-.30,.018),(.24,.018),(.30,.024),(1.15,.006)],0)],tachi=_sw(.78),tane=[('stock',[(-.20,.03),(.2,.026),(1.04,.012)],0)],
 spr6=_sh(-.92,1.05,1.29),spr6l=_sh(-.98,1.42,1.66),lspr=_sh(-1.0,1.5,1.76),ge1=[('shaft',[(-.30,.018),(.70,.018),(.76,.10),(.80,.02)],0)],ge2=[('shaft',[(-.95,.018),(1.34,.018),(1.40,.10),(1.45,.02)],0)],jit=[('shaft',[(-.95,.018),(1.38,.018),(1.44,.10),(1.68,.004)],0)],geh=[('shaft',[(-.95,.018),(1.62,.018),(1.69,.10),(1.76,.02)],0)],yue=[('ahead',[(-.42,.018),(.66,.018),(.80,.14),(.92,.02)],0)],khop=_sw(.56),egaxe=[('shaft',[(-.16,.016),(.38,.016),(.45,.06),(.50,.02)],0)],naue=_sw(.62),assw=_sw(.64))
WP5.update(qiang=_sh(-1.06,3.1,3.42,.018),xian=[('bamb',[(-1.06,.022),(1.15,.022),(1.50,.060),(2.6,.045),(3.45,.006)],0)],tang=[('shaft',[(-.78,.020),(1.14,.020),(1.27,.10),(1.44,.01)],0)],sanyan=[('barrel',[(-.34,.018),(.37,.018),(.43,.042),(.81,.040)],0)],tpai=[('shaft5',[(-.62,.015),(.72,.015),(.91,.004)],1)]+_sw(.66),
 mace11=[('shaft',[(-.13,.018),(.50,.018),(.555,.050),(.61,.020)],0)],tumi=[('shaft',[(-.14,.018),(.40,.018),(.47,.07),(.55,.02)],0)],champi=[('shaft',[(-.62,.020),(1.0,.020),(1.10,.09),(1.24,.01)],0)],ispear=_sh(-1.06,2.45,2.80,.018),sling=[('cord',[(-.10,.005),(.50,.007),(.60,.032),(.65,.010)],0)],bola=[('cord',[(-.02,.030),(.10,.006),(.52,.006),(.60,.040),(.66,.010)],0)])
def lod3(kind,mounted):
    """最远一级: 手工棱柱 -> parts(颜色按最近点取)"""
    P=[]; J=lambda n:RJ[BI[n]]; U=lambda F:[np.zeros((len(f),2)) for f in F]
    def t(n,pts,r,bones,k=4,cap=True):
        V,F=tubeg(pts,r,k,cap); W=np.zeros((len(V),NB)); 
        for i,b in enumerate(bones): W[i*k:(i+1)*k,BI[b]]=1
        P.append(Part(n,V,F,U(F),W,'x'))
    t('torso',[(0,.93,-.01),(0,1.20,-.01),(0,1.40,-.01)],[(.17,.13),(.205,.15),(.12,.09)],['hips','chest','chest'],6,False)
    for s,sx in(('L',1),('R',-1)): t('arm'+s,[J('uarm'+s)+[0,.04,0],J('farm'+s),J('hand'+s)+(J('hand'+s)-J('farm'+s))*.35],[.066,.052,.036],['uarm'+s,'farm'+s,'hand'+s],3,False); t('leg'+s,[J('thigh'+s)+[0,.10,0],J('shin'+s),(J('foot'+s)[0],.06,J('foot'+s)[2]),(J('foot'+s)[0]*1.02,.03,J('foot'+s)[2]+.17)],[.095,.072,.066,.03],['thigh'+s,'shin'+s,'foot'+s,'foot'+s],3,False)
    t('head',[(0,1.40,.02),(0,1.60,.045)],[.07,.085],['head','head'],4,False); h={'shako_fr':.20,'shako_br':.17,'bear':.25,'helm':.16,'cap':.09,'bicorne':.13,'tarp':.12,'kerch':.11,'kiv':.16,'aosh':.16,'cors':.10,'aogr':.24,'bearb':.24,'bico':.13,'fmitre':.20,'amcap':.17,'amfelt':.16,'amrnd':.12,'amdrag':.17,'amchap':.13}.get(CFG[kind]['hat'],0); r=.115 if CFG[kind]['hat'] not in('bicorne','bico','amchap') else .13; ec=EC.CFG2.get(kind)
    if ec: h,r=EC.dims(ec)
    t('hat',[(0,1.57,.045),(0,1.60+h,.04)],[r*.93,r*(1.05 if h>.15 else .6)],['head','head'],5)
    if CFG[kind].get('kilt'):
        V,F=tubeg([(0,.99,-.01),(0,.54,-.01)],[(.155,.135),(.225,.195)],6,False); W=np.zeros((len(V),NB)); W[:6,0]=1; W[6:,0]=.4; W[6:,BI['thighL']]=.6*(V[6:,0]>=-1e-6); W[6:,BI['thighR']]=.6*(V[6:,0]<-1e-6); P.append(Part('kilt',V,F,U(F),W/W.sum(1,keepdims=True),'x'))
    if ec and (ec.get('skirt') or ec.get('puff') or ec.get('tass')):
        k_=ec.get('skirt'); nm='kusa' if ec.get('kusa') else 'skirt' if k_ else 'tasset' if ec.get('tass') else 'legL'; lo=k_[0] if k_ else ec.get('tass') or ec['puff'][0]; q=(.225,.20) if k_ else (.215,.165)
        V,F=tubeg([(0,.99,-.01),(0,lo+(.10 if not k_ else 0),-.01),(0,lo,-.01)],[(.165,.135),q,(q[0]*(1 if k_ else .8),q[1]*(1 if k_ else .8))],6,False); W=np.zeros((len(V),NB)); W[:6,0]=1; W[6:,0]=.35; W[6:,BI['thighL']]=.65*(V[6:,0]>=-1e-6); W[6:,BI['thighR']]=.65*(V[6:,0]<-1e-6); P.append(Part(nm,V,F,U(F),W/W.sum(1,keepdims=True),'x'))
    if ec and ec.get('shield'):
        q=[p for p in EC.build2(kind)[0] if p.name=='shield'][0]; c_=q.V.mean(0); rm=np.linalg.norm(q.V-c_,axis=1); ids=[np.argmin(np.where(rm>rm.max()*.93,np.linalg.norm(q.V-c_-(math.cos(a)*e1+math.sin(a)*e2)*rm.max(),axis=1),9)) for e1,e2 in [np.linalg.svd(q.V-c_)[2][:2]] for a in np.arange(6)*math.pi/3]; V=q.V[ids]; F=[list(range(6)),list(range(6))[::-1]]; P.append(Part('shield',V,F,U(F),one('handL',6),'x'))
    if ec and ec.get('cape'):
        V=np.array([(-.17,1.43,-.13),(.17,1.43,-.13),(-.25,.95,-.21),(.25,.95,-.21),(-.29,.58,-.27),(.29,.58,-.27)]); F=[[0,2,3,1],[2,4,5,3],[0,1,3,2],[2,3,5,4]]; P.append(Part('cape',V,F,U(F),one('chest',6),'x'))
    if ec:
        a=ec['arm']; pr={'pike':('shaft',[(-1.06,.024),(1.2,.026),(3.55,.022),(3.75,.004)]),'lance':('shaft',[(-.72,.03),(-.1,.045),(2.4,.022),(2.55,.004)]),'lance0':('shaft',[(-1.0,.02),(1.6,.02),(1.75,.003)]),'macua':('stock',[(-.15,.02),(.15,.045),(.78,.05)]),'xbow':('stock',[(-.30,.035),(.55,.03)]),'bow':('bowst',[(-.70,.012),(0,.022),(.70,.012)]),**{k:v for k,v in E2C.WPR.items() if k not in('msw','scim')}}.get(a)
        if ec.get('sashi') or ec.get('horo'): # 背旗、母衣：远处一眼认得出
            q=np.concatenate([p.V for p in EC.build2(kind)[0] if p.name=='sashf']); x0,x1=q[:,0].min(),q[:,0].max(); y0,y1=q[:,1].min(),q[:,1].max(); z0=q[:,2].min() if ec.get('horo') else q[:,2].mean(); V=np.array([(x0,y1,z0),(x1,y1,z0),(x1,y0,z0),(x0,y0,z0)]); F=[[0,1,2,3],[3,2,1,0]]; P.append(Part('sashf',V,F,U(F),one('chest',4),'x'))
        if a in('yumi','abow','sbow'):
            up,lo,dz=dict(yumi=(1.38,-.72,-.17),abow=(.62,-.62,-.16),sbow=(.82,-.82,-.16))[a]; V,F=tubeg([(0,lo,dz),(0,0,.012),(0,up,dz)],[.010,.018,.010],3,False); P.append(Part('bowst',V,F,U(F),one('weapon',len(V)),'x')); return P
        if a in WP5: # 古典兵器：简模一根杆/一片刃；重标枪和短剑各在自己的骨骼上
            for n5,pp,ex in WP5[a]:
                V,F=tubeg([(0,y,0) for y,_ in pp],[(r_,r_) for _,r_ in pp],3,False); W=np.zeros((len(V),NB+1)); W[:,NB if ex else BI['weapon']]=1; P.append(Part(n5,V,F,U(F),W if ex else W[:,:NB],'x'))
            return P
        if pr:
            V,F=tubeg([(0,y,(-.13*(abs(y)/.7)**2 if a=='bow' else -.10*(y/.58)**2 if a=='rbow' else -.12*(y/.92)**2 if a=='lbow' else 0)) for y,_ in pr[1]],[(r_*(1 if a!='macua' else .35),r_) for _,r_ in pr[1]],3,False); P.append(Part(pr[0],V,F,U(F),one('weapon',len(V)),'x'))
            if a=='xbow': V,F=tubeg([(-.33,.42,.01),(0,.50,.01),(.33,.42,.01)],[.012,.02,.012],3,False); P.append(Part('prod',V,F,U(F),one('weapon',len(V)),'x'))
            return P
    if CFG[kind].get('pack'): V,F=box((0,1.22,-.19),(.165,.17,.06)); P.append(Part('pack',V,[f for i,f in enumerate(F) if i!=5],U(F[:5]),one('chest',len(V)),'x'))
    if ec and ec['arm']=='none': return P
    if not mounted:
        V,F=tubeg([(0,-.38,-.03),(0,.1,.01),(0,1.05,.02),(0,1.5,.0)],[(.02,.045),(.018,.02),(.012,.014),(.002,.002)],3,False); P.append(Part('stock',V,F,U(F),one('weapon',len(V)),'x'))
    else: V,F=tubeg([(0,.0,0),(0,.95,0)],[(.01,.022),(.002,.004)],3,False); P.append(Part('blade',V,F,U(F),one('weapon',len(V)),'x'))
    return P
def lod3h(capar=0):
    P=[]; g=lambda n:HS.HR[HI_[n]]; HI_=HS.HI; U=lambda F:[np.zeros((len(f),2)) for f in F]
    def t(n,pts,r,bones,k=4,cap=False):
        V,F=tubeg(pts,r,k,cap); W=np.zeros((len(V),HS.HN)); 
        for i,b in enumerate(bones): W[i*k:(i+1)*k,HI_[b]]=1
        P.append(Part(n,V,F,U(F),W,'x'))
    t('horse',[(0,1.26,-.82),(0,1.27,-.52),(0,1.18,0),(0,1.20,.50),(0,1.26,.80)],[(.12,.14),(.29,.30),(.31,.35),(.27,.36),(.14,.18)],['body','body','body','fore','fore'],6); t('horse',[(0,1.40,.55),(0,1.72,.88),(0,1.92,1.10)],[(.14,.24),(.09,.16),(.07,.12)],['neck1','neck2','head'],4); t('horse',[(0,1.98,1.08),(0,1.76,1.25),(0,1.46,1.50)],[(.07,.08),(.10,.14),(.055,.07)],['head']*3,4); t('tailh',[(0,1.42,-.80),(0,1.1,-.98),(0,.65,-.95)],[.05,.075,.02],['tail1','tail2','tail2'],3)
    for s in 'LR': t('horse',[g('fu'+s)+[0,-.1,0],g('ff'+s),g('fc'+s),g('fh'+s),(g('fh'+s)[0],.0,.52)],[.11,.075,.045,.035,.05],['fu'+s,'ff'+s,'fc'+s,'fh'+s,'fh'+s],3); t('horse',[g('ht'+s)+[0,-.1,-.05],g('hg'+s)+[0,0,-.06],g('hc'+s),g('hh'+s),(g('hh'+s)[0],.0,-.60)],[.17,.12,.052,.036,.05],['ht'+s,'hg'+s,'hc'+s,'hh'+s,'hh'+s],3)
    V,F=grid(lambda u,v:(math.sin((v-.5)*3.0)*.335,1.17+.40*math.cos((v-.5)*3.0),-.60+.88*u),1,6); W=np.zeros((len(V),HS.HN)); W[:,0]=1; P.append(Part('shab',V,F,U(F),W,'x'))
    if capar: # 马罩衣的下摆
        L=[(.0,1.02),(.27,.86),(.35,.30),(.35,-.40),(.30,-.86),(0,-1.0),(-.30,-.86),(-.35,-.40),(-.35,.30),(-.27,.86)]; V=np.array([(a*s,y,b*s) for y,s in((1.25,.96),(.56,1.06)) for a,b in L]); n=len(L); F=[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)]; W=np.zeros((2*n,HS.HN)); W[:n,0]=1
        for i,(a,b) in enumerate(L): s='L' if a>=0 else 'R'; W[n+i,0]=.6; W[n+i,HI_[('fu' if b>0 else 'ht')+s]]=.4
        P=[p for p in P if p.name!='shab']; P.append(Part('caps',V,F,U(F),W,'x'))
    return P
def horse_parts(kind):
    z=np.load(SC+'horse.npz'); side=lambda V,F:[np.c_[(V[f][:,2]+1.05)/2.72,.70*(1-V[f][:,1]/2.18)] for f in F]; F=[f[::-1] for f in z['F'].tolist()]; FH=F; P=[Part('horse',z['V'],F,side(z['V'],F),z['W'],'h')]; R=dict(shab=(0,.72,.30,.27),mane=(.31,.72,.18,.27),tailh=(.50,.72,.08,.27),saddle=(.59,.72,.18,.17),valise=(.78,.72,.10,.13),cloak=(.89,.72,.10,.13)); 
    Zh=z['V']; Nh=normals(Zh,FH); lowy=1.04-.16*np.clip(.5-(Zh[:,2]+.62)/.92,0,1)-.05*np.clip((Zh[:,2]+.62)/.92-.8,0,1); drp={}
    for nm,g,o_ in(('shab',np.max([-.62-Zh[:,2],Zh[:,2]-.30,lowy-Zh[:,1]],axis=0),.022),('saddle',np.max([-.30-Zh[:,2]+.04*np.sin(Zh[:,1]*30),Zh[:,2]-.24-.03*np.sin(Zh[:,1]*30),1.15-Zh[:,1]],axis=0),.042)): # 鞍毯与鞍皮：直接从马身剥一层
        v,f,_,w=clipf(Zh+Nh*o_,FH,[np.zeros((len(a),2)) for a in FH],z['W'],g); drp[nm]=hem(v,f,w,.02)
    old=kind[:2] in('gk','mk','pe','qn','zo','ro','ca','se','ga','ri','pa','de','ha','xn') # 古典时代没有马镫
    for n,V,F,W in tack_():
        if old and n in('leather','iron'): continue
        if kind=='ca_num' and n in('shab','saddle','girth','strapb','br1','br2','br3','br4','rein','valise','cloak'): continue # 努米底亚人骑光背马，不用鞍具笼头
        if n in drp: V,F,W=drp[n]
        x,y,w,h=R.get(n,(.59,.90,.18,.09) if n!='iron' else (.78,.90,.10,.09)); 
        if n in('mane',): q=np.c_[np.clip((V[:,2]-.40)/.95,0,1),np.clip((2.08-V[:,1])/.75,0,1)]
        else: A=V[:,[2,1]]; lo,hi=A.min(0),A.max(0); q=(A-lo)/np.maximum(hi-lo,1e-5); q[:,1]=1-q[:,1]
        if n in('valise','cloak'): A=V[:,[0,1]]; lo,hi=A.min(0),A.max(0); q=(A-lo)/np.maximum(hi-lo,1e-5)
        uv=np.c_[x+w*(.03+.94*q[:,0]),y+h*(.03+.94*q[:,1])]; P.append(Part(n,V,F,[uv[f] for f in F],W,'h'))
    if CFG[kind].get('draft'): # 挽马：只留笼头，加胸带和肚带
        P=[p for p in P if p.name in('horse','mane','tailh','br1','br2','br3','br4')]; X,Y,Z=np.abs(Zh[:,0]),Zh[:,1],Zh[:,2]
        for g in(np.max([np.abs(Y-1.13-.05*np.clip(Z,0,1))-.030,-.10-Z,Z-1.0],axis=0),np.max([np.abs(Z+.06)-.026,.70-Y],axis=0),np.max([np.abs(Z-.42+.55*(Y-1.35))-.022,1.10-Y,Z-.95],axis=0)): v,f,_,w=clipf(Zh+Nh*.013,FH,[np.zeros((len(a),2)) for a in FH],z['W'],g); P.append(Part('harn',v,f,side(v,f),w,'h'))
    if CFG[kind].get('noroll'): P=[p for p in P if p.name not in('valise','cloak')]
    if CFG[kind].get('capar'): P=caparison(P,z,FH,side)
    if CFG[kind].get('bard'):
        V,F0_,W=z['V'],FH,z['W']; X,Y,Z=np.abs(V[:,0]),V[:,1],V[:,2]; n=normals(V,F0_); box_=lambda *a:np.max(a,axis=0); k=CFG[kind]
        G=dict(cr=box_(Z+.42+.10*np.sin(Y*14),1.02+.10*np.sin(Z*16)-Y,-.86-Z+.30*np.clip(1.4-Y,0,1)),pe=box_(.40+.35*np.clip(Y-1.25,0,1)-Z,.98+.06*np.cos(X*22)-Y,Y-1.46-.0*Z,Z-.95),ne=box_(1.40-Y+.30*(Z-.6),.50-Z,Z-1.09,(1.60+.95*(Z-.72))-Y+0*X),fa=box_(1.17-Z,1.48-Y,X-.075-.05*np.clip(Y-1.7,0,1),-n[:,2]-.10-0*Y))
        if k['bard']=='cf': G={q:G[q] for q in('pe','fa')}
        for g in G.values():
            v,f,_,w=clipf(V+n*.030,F0_,[np.zeros((len(a),2)) for a in F0_],W,g)
            if len(f)>3: v,f,w=hem(v,f,w,.03); P.append(Part('bard',v,f,side(v,f),w,'h'))
        B=joinp([p for p in P if p.name=='bard']); P=[p for p in P if p.name!='bard']+B
    return P
def caparison(P,z,FH,side):
    """马罩衣：上半贴着马身剥一层，下摆按马身的俯视轮廓垂到膝下"""
    P=[p for p in P if p.name not in('shab','mane','valise','cloak')]; V,W=z['V'],z['W']; X,Y,Z=np.abs(V[:,0]),V[:,1],V[:,2]; n=normals(V,FH)
    g=np.max([1.10-Y+.0*Z,.50-Z-9*(Y<9)*(Z<.5)*0-9.],axis=0); g=np.maximum(1.205-Y,np.maximum(Z-1.36,-1.2-Z)); # 上截齐腰裁断，压在下摆外面，接缝不毛 eye=.045-np.hypot(Z-1.235,Y-1.862); ear=Y-(1.985+.0*Z); g=np.max([g,eye,ear,(1.60-Y)-(1.36-Z)*4.],axis=0); v,f,_,w=clipf(V+n*.026,FH,[np.zeros((len(a),2)) for a in FH],W,g); v,f,w=hem(v,f,w,.02); P.append(Part('capt',v,f,side(v,f),w,'h'))
    from scipy.spatial import ConvexHull; bd=(Z<.98-.55*np.clip(Y-1.16,0,.4))&(Y<1.62)&(Y>.98); ns,nl=30,12; lv=np.linspace(1.235,.47,nl); rows=[]
    for y in lv:
        q=V[bd&(Y>=(max(y,1.0) if y>1.2 else 1.0))][:,[0,2]]; h=q[ConvexHull(q).vertices]; h=h[h[:,0]>=-1e-6]; h=h[np.argsort(-h[:,1])]; h=np.vstack([[0,h[0,1]],h,[0,h[-1,1]]]); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(h,axis=0),axis=1))]; t=np.linspace(0,d[-1],ns); c=np.c_[np.interp(t,d,h[:,0]),np.interp(t,d,h[:,1])]; k=np.clip((1.05-y)/.58,0,1); c0=c.mean(0)*[0,1]; dr=c-c0; dr/=np.linalg.norm(dr,axis=1,keepdims=True)+1e-9; leg=np.exp(-((c[:,1]-.12)/.26)**2); s=np.linspace(0,1,ns)
        o=(.010 if y>1.2 else .034)+k*(.075*(1-.85*leg)+.030*np.sin(s*46+y)*(1-.6*leg))*np.sin(np.pi*np.clip(s*8,0,.5))*np.sin(np.pi*np.clip((1-s)*8,0,.5)); c=c+dr*o[:,None]; c[0,0]=c[-1,0]=0; c[0,1]+=.03+.05*k; c[-1,1]-=.03+.05*k; rows.append(np.c_[c[:,0],np.full(ns,y),c[:,1]])
    G=np.array(rows); nb=W.shape[1]
    for s in(1,-1):
        V_=(G*[s,1,1]).reshape(-1,3); F=[[i*ns+j,(i+1)*ns+j,(i+1)*ns+j+1,i*ns+j+1] for i in range(nl-1) for j in range(ns-1)]; F=F if s>0 else [f[::-1] for f in F]; uv=np.c_[np.tile(np.linspace(.004,.486,ns),nl),.724+.262*np.repeat((lv[0]-lv)/(lv[0]-lv[-1]),ns)]; W_=np.zeros((len(V_),nb)); k=np.clip((1.05-V_[:,1])/.58,0,1)*.42*np.clip(np.abs(V_[:,2])/.45,0,1); W_[:,0]=1-k; sd='L' if s>0 else 'R'
        for i,(a,zz) in enumerate(zip(k,V_[:,2])): W_[i,HS.HI[('fu' if zz>0 else 'ht')+sd]]+=a
        m=len(V_); inn=V_-np.c_[normals(V_,F)[:,0],np.zeros(m),normals(V_,F)[:,2]]*.006
        P.append(Part('caps',np.r_[V_,inn],F+[[i+m for i in f[::-1]] for f in F],[uv[f] for f in F]+[uv[f[::-1]] for f in F],np.r_[W_,W_],'h'))
    return P[:-2]+joinp(P[-2:])
def paint_horse(parts,kind,S):
    P,N,ID=raster(parts,S); names=[p.name for p in parts]; yy,xx=np.mgrid[0:S,0:S]/S; x,y,z=P[...,0],P[...,1],P[...,2]; f1=fbm(xx*400,yy*160,2,s=3)-.5; f2=fbm(xx*40,yy*40,4,s=4)-.5; f3=fbm(xx*9,yy*9,4,s=6)-.5; C=np.zeros((S,S,3)); Rg=np.full((S,S),.55); Mt=np.zeros((S,S)); H=np.zeros((S,S)); mk=lambda *n:np.isin(ID,[i for i,q in enumerate(names) if q in n]); C[:]=hx('#20150e')
    h=mk('horse'); grey=kind in('br_grey','fr_gen') or CFG[kind].get('grey')
    if grey:
        dap=fbm(xx*62,yy*62,2,s=9); base=np.array([.50,.50,.49])*(1+.10*f2+.10*f1)[...,None]; base=base*(1-.30*ss(.46,.60,dap)*ss(.8,1.1,y)*ss(1.7,1.4,y))[...,None]; low=ss(.85,.45,y); base=base*(1-.62*low)[...,None]; muz=ss(1.36,1.52,z)*ss(1.75,1.55,y); base=base*(1-.65*muz)[...,None]
    else:
        base=hx(CFG[kind].get('horse','#4a2412' if kind!='br_gen' else '#5b2f16'))*(1+.18*f1+.20*f2+.25*f3)[...,None]; base=base*(.72+.34*ss(.85,1.15,y)-.10*ss(1.42,1.60,y))[...,None]; low=ss(.72,.46,y); base=base*(1-low[...,None])+hx('#0d0907')*low[...,None]; muz=ss(1.38,1.52,z)*ss(1.75,1.55,y); base=base*(1-.7*muz)[...,None]; so=(ss(.215,.20,y+.02*f2)*((x<0)*(z<0))); base=base*(1-so[...,None])+hx('#a79c8a')*so[...,None]
    base=base*(1-.55*np.exp(-((z-1.232)**2+(y-1.856)**2)/.020**2))[...,None]; hf=ss(.075,.060,y); base=base*(1-hf[...,None])+hx('#2a2320')*(1+.3*f2)[...,None]*hf[...,None]; mud=ss(.62,.06,y+.2*f2)*.55*(.5+f3+.3); base=base*(1-np.clip(mud,0,1))[...,None]+hx('#5b4a34')*np.clip(mud,0,1)[...,None]
    C=np.where(h[...,None],base,C); H+=h*(f1*1.0+f2*1.2); eye=np.exp(-((z-1.235)**2+(y-1.862)**2)/.013**2)*h; C=C*(1-eye[...,None])+.01*eye[...,None]; Rg=Rg*(1-eye)+.1*eye
    hair=mk('mane','tailh'); hc=hx('#0e0a08') if not grey else np.array([.42,.41,.39]); st=(fbm(xx*900,yy*40,2,s=11)-.5); C=np.where(hair[...,None],hc*(1+1.5*st+.5*f2)[...,None],C); Rg=np.where(hair,.6,Rg); H+=hair*st*6
    fr=kind.startswith('fr') or bool(CFG[kind].get('sheep')); sh=mk('shab'); sc=hx(CFG[kind].get('shab','#1c2745' if fr else '#1f2c56'))*(1+.10*f1+.12*f2)[...,None]; C=np.where(sh[...,None],sc,C); 
    d=np.minimum(np.minimum(np.abs(z+.62),np.abs(z-.30)),np.where(np.abs(x)>.2,y-(1.02-.0),9)); low=y; 
    X0,Y0,W0_,H0_=0,.72,.30,.27; ux=(xx-X0)/W0_; uy=(yy-Y0)/H0_; e=np.minimum(np.minimum(ux-.03,.97-ux)*.92,(.97-uy)*.6); lace=((e>.012)&(e<.045))&sh; C=np.where(lace[...,None],hx(CFG[kind].get('lace','#cfcabd' if kind in('fr_cuir','fr_drag') else '#b08a3a'))*(1+.2*f1)[...,None],C)
    sd=mk('saddle'); C=np.where(sd[...,None],(hx(CFG[kind].get('sheep','#c9c1ae')) if fr else hx('#1c1a1a'))*(1+.35*f2+.3*f1)[...,None],C); Rg=np.where(sd|sh,.95,Rg); H+=sd*f2*4
    if kind=='fr_cuir': X1=(xx-.59)/.18; Y1=(yy-.72)/.17; e=np.minimum(np.minimum(X1-.03,.97-X1),(.97-Y1)); C=np.where((sd&(e<.05))[...,None],hx('#8e2420'),C)
    va=mk('valise'); C=np.where(va[...,None],(hx(CFG[kind].get('shab','#1c2745' if fr else '#1f2c56')))*(1+.15*f2)[...,None],C); cl=mk('cloak'); C=np.where(cl[...,None],(hx(CFG[kind]['shab'])*.8 if CFG[kind].get('era') else hx('#cdc6b4') if fr else hx('#6a6a6c'))*(1+.2*f2)[...,None],C); Rg=np.where(va|cl,.95,Rg); H+=(va|cl)*f2*4
    lt=mk('girth','harn','strapb','br1','br2','br3','br4','rein','leather'); C=np.where(lt[...,None],hx('#15100c')*(1+.4*f2)[...,None],C); Rg=np.where(lt,.45,Rg); ir=mk('iron'); C=np.where(ir[...,None],np.array([.5,.5,.5]),C); Mt=np.where(ir,1.,Mt); Rg=np.where(ir,.35,Rg)
    cp=mk('caps','capt')
    if cp.any():
        k=CFG[kind]; fine=f1; C=np.where(cp[...,None],hx(k['capar'])*(1+.10*f1+.10*f2+.08*f3)[...,None],C); Rg=np.where(cp,.93,Rg); Mt=np.where(cp,0,Mt); sk=mk('caps'); X=np.where(sk,(xx-.0)/.49*2.2,z); Y=np.where(sk,(yy-.724)/.262*.77,1.24-y)
        def put(m,col,a=1.,**q): nonlocal C; w=(np.asarray(a,float)*m)[...,None]; C=C*(1-w)+np.asarray(col)*w
        g=dict(put=put,ed=lambda d,s:np.clip(.5-d/s,0,1),hx=hx,cloth=lambda c:hx(c)*(1+.10*f1+.10*f2)[...,None]); 
        if k.get('caparh'): qx=(X%.62)-.31; qy=((Y+.31)%.62)-.31; E2C.heraldry(g,cp,qx if k['caparh']=='quart' else X-1.,qy if k['caparh']=='quart' else Y,k,k['caparh'],1.35)
        if k.get('caparx'): qx=np.where(sk,np.minimum(np.abs(X-.62),np.abs(X-1.75)),np.abs(z-.62)); qy=np.where(sk,np.abs(Y-.30),np.abs(y-1.42)); m_=np.minimum(np.maximum(qx-.035,qy-.17),np.maximum(qx-.15,np.abs(np.where(sk,Y-.25,1.47-y))-.035)); put(cp,hx(k['caparx']),g['ed'](m_,.004))
        put(sk,hx(k.get('caparx') or '#b08a3a'),g['ed'](.735-Y,.006)); H+=sk*(np.sin(X*46*.45+Y*2)*1.6+f2*2.)
    bd=mk('bard')
    if bd.any() and CFG[kind].get('bardk')=='lam':
        lc=hx(CFG[kind]['lamc']); r_=y/.055; f=1-r_%1; w=(z/.030+.5*(np.floor(r_)%2)); q=np.abs(w%1-.5); C=np.where(bd[...,None],lc*(.62+.55*f+.06*f1)[...,None],C); C=np.where((bd&((q>.44)|(f<.10)))[...,None],lc*.2,C); C=np.where((bd&(np.abs(q)<.10)&(np.abs(f-.45)<.14))[...,None],hx('#8a2a20'),C); Mt=np.where(bd,1.,Mt); Rg=np.where(bd,.42,Rg); H+=bd*f*2.
    elif bd.any():
        st=np.array([.58,.59,.61])*(1+.06*f1+.12*f3+.10*f2)[...,None]; C=np.where(bd[...,None],st,C); Mt=np.where(bd,1.,Mt); Rg=np.where(bd,.32,Rg); ln=np.abs((np.hypot(z-.55,y-1.2)*9)%1-.5)<.035; C=np.where((bd&ln&(z<1.0))[...,None],st*.35,C); H+=bd*ln*-2.; gd=hx(CFG[kind].get('lace','#b08a3a')); di=distance_transform_edt(bd)*(2048/S); e=bd&(di>5)&(di<13)&(np.abs(x)>np.where((z>.45)&(y<1.5),.13,np.where(z<-.2,.10,.020))); C=np.where(e[...,None],gd*(1+.2*f1)[...,None],C); Rg=np.where(e,.38,Rg)
    miss=ID<0; _,(iy,ix)=distance_transform_edt(miss,return_indices=True); C,H,Rg,Mt=C[iy,ix],H[iy,ix],Rg[iy,ix],Mt[iy,ix]; H=gaussian_filter(H,.8); gy,gx=np.gradient(H); n=np.stack([-gx*.5,gy*.5,np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); return np.clip(C,0,1),n,np.clip(Rg,.05,1),Mt
def lin(c): return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def pack_lod(chunks,nb,col=None):
    """chunks: (V,N,uv,W) 三角顶点流 -> 去重索引"""
    V=np.concatenate([c[0] for c in chunks]);N=np.concatenate([c[1] for c in chunks]);U=np.concatenate([c[2] for c in chunks]);W=np.concatenate([c[3] for c in chunks]); C=np.concatenate([c[4] for c in chunks]) if col else np.ones((len(V),3)); al=np.full(len(V),255) if C.shape[1]<5 else np.where(C[:,4]>np.maximum(C[:,3],.22),255,np.where(C[:,3]>.22,145,200)); C=C[:,:3]
    key=np.round(np.c_[V*4000,N*60,U*4096,C*200,al]).astype(np.int64); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); V,N,U,W,C,al=V[ix],N[ix],U[ix],W[ix],C[ix],al[ix]; o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=np.maximum(w.sum(1,keepdims=True),1e-9); w8=np.floor(w*255+.5).astype(int); w8[:,0]+=255-w8.sum(1); return dict(V=V.astype('<f4'),N=np.c_[np.round(N*127),np.zeros(len(N))].astype('i1'),U=np.round(np.clip(U,0,1)*65535).astype('<u2'),J=o.astype('u1'),W=w8.astype('u1'),C=np.c_[np.round(np.clip(C,0,1)**(1/2.2)*255),al].astype('u1'),I=inv.astype('<u2' if len(V)<65536 else '<u4'))
LUM=np.array([.3,.55,.15]); hxa=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
def dyed(kind,c,fn,S):
    """把外衣色的红、裤色的蓝换掉再画一遍，差值就是每个像素里这块布占多少 -> (外衣系数, 裤子系数)"""
    her=c.get('herald') in('chev','bend'); base=c['coat']; b2=c['chg'] if her else c['trou']; m1=lambda h:'#%02x'%(0 if int(h[1:3],16)>127 else 255)+h[3:]; m2=lambda h:h[:5]+'%02x'%(0 if int(h[5:7],16)>127 else 255); old=dict(CFG[kind]); d=dict(old)
    for k in('coat','skc','cuff','collar','turn','armc','capar','lapel','cloth_sk'):
        if d.get(k)==base: d[k]=m1(base)
    if her: d['chg']=m2(b2)
    else: d['trou']=m2(b2)
    s=S//2; col=fn(c,s); CFG[kind].clear(); CFG[kind].update(d)
    try: C2=fn(d,s) # 蒙版只要半分辨率
    finally: CFG[kind].clear(); CFG[kind].update(old)
    f=lambda i,h,m:np.abs(C2[...,i]-col[...,i])/abs(hxa(m(h))[i]-hxa(h)[i]); return cv2.resize(np.stack([f(0,base,m1),f(2,b2,m2)],-1).clip(0,1).astype(np.float32),(S,S))
def main(kind,S):
    bpy.ops.wm.read_factory_settings(use_empty=True); t=time.time(); A,c=build(kind); mounted=kind in MOUNTED; a=ao(A); C,n,R,M=paint(A,c,S); AOi=raster_scalar(A,a,S); dy=c.get('dye'); D_=[dyed(kind,c,lambda d,s:paint(A,d,s)[0],S)] if dy else []; C=C*(.30+.70*AOi**1.1)[...,None]; sets=[(A,(T0,T1,T2),0,C,n,R,M)]
    if mounted:
        B=horse_parts(kind); a=ao(B,n=24,dist=.6); Hc=paint_horse(B,kind,S); D_+=[dyed(kind,c,lambda d,s:paint_horse(B,kind,s)[0],S) if c.get('capar') else np.zeros((S,S,2))] if dy else []; Hc=(Hc[0]*(.30+.70*raster_scalar(B,a,S)**1.1)[...,None],)+Hc[1:]; sets.append((B,(H0,H1,H2),NB)+Hc)
    os.makedirs(OUT,exist_ok=True); cat=lambda i:np.concatenate([s[3+i] for s in sets],1) if mounted else sets[0][3+i]
    d=lambda q:cv2.resize(q.astype(np.float32),(2048 if mounted else 1024,1024),interpolation=cv2.INTER_AREA); c_=cat(0); cv2.imwrite(OUT+f'{kind}_c.webp',(d(c_)[...,::-1]*255+.5).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88]); nn=d(cat(1)); nn/=np.linalg.norm(nn,axis=-1,keepdims=True); r,m=d(cat(2)),d(cat(3)); b=np.where(m>.5,.52+.48*r,.48*r); cv2.imwrite(OUT+f'{kind}_n.webp',(np.stack([b,nn[...,1]*.5+.5,nn[...,0]*.5+.5],-1)*255+.5).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
    lvl=lambda q:np.where(q[...,1]>np.maximum(q[...,0],.22),255,np.where(q[...,0]>.22,145,200)).astype(np.uint8) # 外衣 145 · 不染 200 · 裤子 255：两头带符号，缩小混色时不会串
    if dy: cv2.imwrite(OUT+f'{kind}_d.png',cv2.resize(lvl(np.concatenate(D_,1) if mounted else D_[0]),(2048 if mounted else 1024,1024),interpolation=cv2.INTER_AREA)) # 染色蒙版，skin.py 并进颜色贴图的透明通道
    print(kind,'atlas',round(time.time()-t,1)); lods=[]; nbt=NB+(HS.HN+(1 if c.get('arm') in BOW_ else 0) if mounted else 1 if c.get('arm') in BOW_ else 0); full=lambda W,o:np.pad(W,((0,0),(o,nbt-o-W.shape[1]))) if not(mounted and o==0 and W.shape[1]>NB) else np.concatenate([W[:,:NB],np.zeros((len(W),HS.HN)),W[:,NB:NB+1]],1) # 骑射手的弦/箭骨放在最后
    from scipy.spatial import cKDTree
    refs=[]
    for si_,(P_,TT,o,C_,*_) in enumerate(sets):
        bl=cv2.GaussianBlur((np.concatenate([lin(C_),D_[si_]],-1) if dy else lin(C_)).astype(np.float32),(0,0),S/170); refs.append({}); 
        for p in P_: uv=np.zeros((len(p.V),2)); 
        for p in P_:
            uv=np.zeros((len(p.V),2)); uv[np.concatenate(p.F)]=np.concatenate(p.UV); g=bl[np.clip((uv[:,1]*S).astype(int),0,S-1),np.clip((uv[:,0]*S).astype(int),0,S-1)]; refs[-1].setdefault(p.name,[]).append((p.V,g))
    for L in range(4):
        ch=[]; tn=0
        for si,(P_,TT,o,C_,*_) in enumerate(sets):
            if L<3: src=[(p,TT[L].get(p.name,0)) for p in P_ if p.name in TT[L] or(si==0 and L<2 and p.name in HEADN)]
            else: src=[(p,9999) for p in (lod3(kind,mounted) if si==0 else [q for q in lod3h(CFG[kind].get('capar')) if kind!='ca_num' or q.name!='shab'])]
            for p,tg in src:
                hl=si==0 and L<2 and p.name in HEADN; V,N,uv,W,k=headpart(L,p.name) if hl else dec(p,tg,55 if L<2 else 75); tn+=k
                if L>=2:
                    q=refs[si].get(p.name) or refs[si].get(dict(shab='shab').get(p.name,'torso')); pv=np.concatenate([a for a,_ in q]); gv=np.concatenate([b for _,b in q]); dd,ii=cKDTree(pv).query(V,k=min(12,len(pv))); w=1/(dd+.01); col=(gv[ii]*w[...,None]).sum(1)/w.sum(1)[:,None]
                    if p.name=='hat' and L==3: pass
                else: col=np.ones((len(V),5 if dy else 3)); col[:,3:]=0
                ch.append((V,N,np.c_[(uv[:,0]+si)/(2 if mounted else 1),uv[:,1]],full(W,o),col))
        lods.append((pack_lod(ch,nbt,True),tn))
    blob=b''; meta=dict(name=kind,bones=nbt,lods=[])
    if dy: q=c['chg'] if c.get('herald') in('chev','bend') else c['trou']; meta['dye']=dict(c=dy[0],t=dy[1],cb=round(float(lin(hxa(c['coat']))@LUM),4),tb=round(float(lin(hxa(q))@LUM),4),**(dict(pair=1) if c.get('herald') in('chev','bend') else {}))
    for L,(g,tn) in enumerate(lods):
        e=dict(tris=tn,verts=len(g['V']),idx32=g['I'].dtype.itemsize==4)
        for k in 'VNUJWCI': blob+=b'\0'*((-len(blob))%4); e[k]=[len(blob),int(g[k].size)]; blob+=g[k].tobytes()
        meta['lods'].append(e)
    open(OUT+kind+'.bin','wb').write(blob); json.dump(meta,open(OUT+kind+'.json','w'),separators=(',',':')); print(kind,[(e['tris'],e['verts']) for e in meta['lods']],len(blob),round(time.time()-t,1))
if __name__=='__main__': main(sys.argv[1],int(sys.argv[2]))
