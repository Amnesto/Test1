"""鞍皮不顶穿鞍布：鞍布盖在鞍上面的骑兵，把露出来的鞍皮、鞍带角压回布下。只动顶点。用法: saddle.py [-n] [兵种...]；默认全部骑兵"""
import sys,os,json,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; import dress as DR; from mathutils.bvhtree import BVHTree; from mathutils import Vector
R=DR.R; RC=dict(shab=(0,.72,.30,.27),saddle=(.59,.72,.18,.17))
LIGHT=('chas','hus','lite','lanc','ula','ldr','lan')
def rect(U,r): u=(U[:,0]-.5)*2; x,y,w,h=r; return (U[:,0]>.5)&(u>=x-.002)&(u<=x+w+.002)&(U[:,1]>=y-.002)&(U[:,1]<=y+h+.002)
def run(k,write=True):
    f=R+f'game-bin/{k}.bin'; J=json.load(open(R+f'game-bin/{k}.json')); blob=bytearray(open(f,'rb').read()); out=[]
    for li in (0,1):
        if li>=len(J['lods']): continue
        d=DR.load(k,li); V=d['V'].copy(); I=d['I']; sb=rect(d['U'],RC['shab']); sd=rect(d['U'],RC['saddle']); Fb=I[sb[I].all(1)]; ix=np.where(sd)[0]
        if len(Fb)<4 or len(ix)<4: return None
        T=BVHTree.FromPolygons(V.tolist(),Fb.tolist()); ax=np.array([0,1.05]); n=0; hid=0; mv=[]
        for i in ix:
            p=V[i]; c=np.array([0,1.02,p[2]]); r=p-c; D=np.linalg.norm(r)
            if D<.05: continue
            h=T.ray_cast(Vector(c),Vector(r/D),D+.10)
            if h[0] is None: continue
            if h[3]>D: hid+=1
            mv.append((i,c,r/D,h[3],D))
        cov=hid/max(len(mv),1); m=0; LT=k.split('_')[1] in LIGHT
        for i,c,u,g,D in mv:
            p=V[i]
            if LT or p[1]<1.27 or p[2]<-.17 or p[2]>.13:
                if D>g-.010: V[i]=c+u*(g-.010); m+=1
        out.append((round(cov,2),m,len(ix)))
        if 1:
            if write:
                off=J['lods'][li]['V'][0]; blob[off:off+V.astype(np.float32).nbytes]=V.astype(np.float32).tobytes()
    if write: open(f,'wb').write(blob)
    return out
if __name__=='__main__':
    a=sys.argv[1:]; w='-n' not in a; a=[x for x in a if x!='-n']
    if not a: S=json.load(open('/tmp/r/sets.json')); a=[k for k in S if S[k] in('cav','lan','hbw','hjv')]
    for k in a:
        r=run(k,w); print(k,r) if r else 0
