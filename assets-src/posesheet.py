"""动作小样：posesheet.py out.png set kind yaw "clip:t,t clip:t"  (t 为 0..1)"""
import sys,os,pickle; from pv import *; import bpy
from animbake import bake
def load(kind,S=448):
    f=f'/tmp/r/ps_{kind}.pkl'
    if os.path.exists(f): return pickle.load(open(f,'rb'))
    bpy.ops.wm.read_factory_settings(use_empty=True); A,c=build(kind); t=paint(A,c,S); pickle.dump((A,t),open(f,'wb')); return A,t
if __name__=='__main__':
    out,st,kind,yaw=sys.argv[1:5]; A,t=load(kind); C=np.load(f'/tmp/r/{st}.npy',allow_pickle=True).item(); cells=[]
    for spec in " ".join(sys.argv[5:]).split():
        n,ts=spec.split(':')
        for x in ts.split(','):
            F=C[n]; M=F[min(len(F)-1,int(float(x)*(len(F)-1)+.5))]; rest=np.asarray(RJ); 
            if len(M)==NB+1: rest=np.concatenate([RJ,RJ[BI['weapon']][None]])
            if len(M)==46: M=np.concatenate([M[:22],M[45:]]); rest=np.concatenate([RJ,RJ[BI['weapon']][None]])
            if len(M)==45: M=M[:22]
            B=[]
            for p in A:
                W=p.W if p.W.shape[1]==len(M) else np.pad(p.W,((0,0),(0,len(M)-p.W.shape[1]))) if p.W.shape[1]<len(M) else p.W[:,:len(M)]
                X=np.einsum('nb,bij->nij',W,M[:,:3,:3]); o=np.einsum('nb,bi->ni',W,M[:,:3,3]-np.einsum('bij,bj->bi',M[:,:3,:3],rest[:len(M)])); V=np.einsum('nij,nj->ni',X,p.V)+o; B.append(Part(p.name,V,p.F,p.UV,p.W,p.reg))
            cy=1.0 if st not in('lan','hbw') else 1.8; im=view(B,t,math.radians(float(yaw)),330,330,130 if st in('pik','lan') else 150,cy); im=(im*255).astype(np.uint8).copy(); cv2.putText(im,f'{n} {x}',(6,16),cv2.FONT_HERSHEY_SIMPLEX,.45,(255,255,90),1); cells.append(im)
    w=6; cells+=[np.zeros_like(cells[0])]*((-len(cells))%w); g=np.concatenate([np.concatenate(cells[i:i+w],1) for i in range(0,len(cells),w)]); cv2.imwrite(out,g[...,::-1])
