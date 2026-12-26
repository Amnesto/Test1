import sys; sys.path.insert(0,'/home/user/total-war/assets-src'); sys.path.insert(0,'/tmp')
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from anim import *; from paint import build; from b3 import tex_add; from view import *
def skin(parts,M):
    out=[]
    S=np.zeros((NB,3,4)); S[:,:3,:3]=M[:,:3,:3]; S[:,:,3]=M[:,:3,3]-np.einsum('nij,nj->ni',M[:,:3,:3],RJ)
    for p in parts:
        A=np.einsum('vb,bij->vij',p.W,S); V=np.einsum('vij,vj->vi',A[:,:,:3],p.V)+A[:,:,3]; out.append(Part(p.name,V,p.F,p.UV,p.W,p.reg))
    return out
if __name__=='__main__':
    out,kind,yaw=sys.argv[1],sys.argv[2],float(sys.argv[3]); C=np.load('/home/user/total-war/assets-src/cache/clips.npy',allow_pickle=True).item(); PS=build(kind)[0]; clear(); it=[]
    for a in sys.argv[4:]: k,f=a.split(':'); it.append((k,int(f)))
    n=len(it); per=int(np.ceil(n/2)) if n>7 else n; rows=int(np.ceil(n/per))
    for i,(k,f) in enumerate(it): tex_add(skin(PS,C[k][0][f]),kind,((i%per-(per-1)/2)*1.25,-(i//per)*2.3,0),math.radians(yaw),0)
    shot(out,(0,1.1-(rows-1)*1.15,2.2*per+2),(0,1.02-(rows-1)*1.15,0),60,1800,560*rows,10,sun=(-.5,-.8,-.9))
