"""火炮网格（骨骼动画贴图改由 animbake.py 生成）"""
import sys; sys.path.insert(0,'/home/user/total-war/assets-src')
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import json; from anim import *; import horse as HS; from paint import hx
from export import dec,pack_lod,lin,OUT,SC
def lathez(prof,n,sx=1): 
    V,F=lathe(prof,n); return np.c_[V[:,0],-V[:,2],V[:,1]],F # y->z
def gunmesh(fr):
    P=[]; brz=lin(hx('#8a6a35')); wood=lin(hx('#59603a' if fr else '#7a7f84')); iron=lin(hx('#1c1c1e')); lt=lin(hx('#4d5433' if fr else '#6d7277')); U=lambda F:[np.zeros((len(f),2)) for f in F]
    def put(V,F,c,b=0,t=(9999,9999,60,12),nm='g'): W=np.zeros((len(V),2)); W[:,b]=1; p=Part(nm,V,F,U(F),W,'x'); p.col=c; p.t=t; P.append(p)
    L=2.0 if fr else 1.75; r=.125 if fr else .115; V,F=lathez([(0,-.62),(.025,-.61),(.045,-.57),(.030,-.53),(.055,-.50),(r+.03,-.47),(r+.03,-.43),(r+.012,-.42),(r+.005,-.05),(r+.018,-.04),(r+.018,0),(r-.008,.01),(r-.030,L-.72),(r-.015,L-.70),(r-.012,L-.66),(r-.030,L-.62),(r-.010,L-.585),(r-.012,L-.56),(.062,L-.555),(.058,L-.60),(.055,L-.95),(0,L-.96)],16); a=-.03; R=rodr((1,0,0),a); V=V@R.T+[0,.98,.10]; put(V,F,brz,0,(9999,170,56,16),'barrel')
    V,F=tubeg([(-.24,.97,.05),(.24,.97,.05)],.045,8); put(V,F,brz,0,(99,20,0,0))
    if fr:
        for s in(1,-1):
            pr=[(.62,.90),(.62,.62),(.10,.60),(-.60,.42),(-2.10,.05),(-2.35,.06),(-2.35,.20),(-.60,.72),(-.35,.94)]; V=np.array([[s*(x_+(.03 if z<-1 else 0)*0),y,z] for x_ in(.145,.215) for z,y in pr]); V[:,0]-=s*np.clip((-V[:,2]-.6)/1.75,0,1)*.03; n=len(pr); F=[list(range(n)),[n+i for i in range(n)][::-1]]+[[i,n+i,n+(i+1)%n,(i+1)%n] for i in range(n)]; F=F if s>0 else [f[::-1] for f in F]; put(V,F,wood,0,(99,40,24,8))
        for z,y in((-.75,.55),(-1.45,.34),(-2.15,.16)): put(*box((0,y,z),(.16,.05,.06)),wood,0,(12,12,0,0))
        put(*box((0,.66,-.95),(.13,.13,.22),rodr((1,0,0),-.3)),lt,0,(12,12,6,0))
    else:
        for s in(1,-1): put(*box((s*.17,.80,.10),(.035,.17,.42)),wood,0,(12,12,12,0))
        V,F=tubeg([(0,.76,.10),(0,.58,-.55),(0,.10,-2.15),(0,.07,-2.45)],[(.12,.12),(.12,.13),(.085,.09),(.06,.06)],4); put(V,F,wood,0,(99,40,16,8))
    V,F=tubeg([(-.80,.74,0),(.80,.74,0)],.055,6); put(V,F,iron,0,(99,16,6,0)); put(*box((0,.74,0),(.60,.085,.075)),wood,0,(12,12,12,0))
    V,F=tubeg([(0,.13 if fr else .09,-2.2),(0,.55,-2.75)],.028,6); put(V,F,lt,0,(99,12,6,0))
    for s in(1,-1):
        x=s*.76; ns=12
        def ring(R0,R1,w,k,t,c):
            V=[];F=[]
            for i in range(k):
                a=2*math.pi*i/k
                for (rr,ww) in((R0,-w),(R1,-w),(R1,w),(R0,w)): V.append((x+ww,.74+rr*math.sin(a),rr*math.cos(a)))
            for i in range(k):
                j=(i+1)%k
                for q in range(4): F.append([i*4+q,i*4+(q+1)%4,j*4+(q+1)%4,j*4+q])
            put(np.array(V),[f[::-1] for f in F],c,1,t)
        ring(.645,.725,.035,24,(9999,200,0,0),wood); ring(.722,.742,.038,24,(9999,120,0,0),iron)
        V,F=tubeg([(x-.15,.74,0),(x-.04,.74,0),(x+.04,.74,0),(x+.15,.74,0)],[.075,.105,.105,.07],9); put(V,F,wood,1,(99,40,10,0),'hub')
        for i in range(ns): a=2*math.pi*(i+.5)/ns; V,F=tubeg([(x,.74+.08*math.sin(a),.08*math.cos(a)),(x,.74+.66*math.sin(a),.66*math.cos(a))],[(.024,.032),(.019,.024)],5); put(V,F,wood,1,(16,8,3,0),'sp')
        # 远景轮: 平环
        for lv in(2,3):
            k=16 if lv==2 else 10; V=np.array([(x,.74+rr*math.sin(2*math.pi*i/k),rr*math.cos(2*math.pi*i/k)) for i in range(k) for rr in(.63,.742)]); F=[[2*i,2*i+1,2*((i+1)%k)+1,2*((i+1)%k)] for i in range(k)]; F=F+[f[::-1] for f in F]; put(V,F,wood*.8,1,tuple(9999 if q==lv else 0 for q in range(4)),'far')
    return P
for nm,fr in(('fr_gun',1),('br_gun',0)):
    P=gunmesh(fr); blob=b''; mt=dict(name=nm,bones=2,lods=[]); from export import ao
    for p in P: p.reg='x'
    AO=ao([p for p in P if p.name!='far'],n=24,dist=.5); it=iter(AO)
    for L in range(4):
        ch=[]; tn=0
        for p in P:
            if p.t[L]<=0: continue
            V,N,uv,W,k=dec(p,p.t[L],40); tn+=k; r=np.random.default_rng(1); a=1.
            if p.name!='far': 
                from scipy.spatial import cKDTree; A=AO[[q for q in P if q.name!='far'].index(p)]; a=A[cKDTree(p.V).query(V)[1]][:,None]
            ch.append((V,N,uv,W,np.clip(p.col*(.35+.65*a)*np.ones((len(V),3)),0,1)))
        g=pack_lod(ch,2,True); e=dict(tris=tn,verts=len(g['V']),idx32=False)
        for k in 'VNUJWCI': blob+=b'\0'*((-len(blob))%4); e[k]=[len(blob),int(g[k].size)]; blob+=g[k].tobytes()
        mt['lods'].append(e)
    open(OUT+nm+'.bin','wb').write(blob); json.dump(mt,open(OUT+nm+'.json','w'),separators=(',',':')); print(nm,[(e['tris'],e['verts']) for e in mt['lods']],len(blob))
