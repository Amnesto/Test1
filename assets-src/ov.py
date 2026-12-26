"""查图集重叠：不同部件抢同一块像素"""
import sys; from paint import *; import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
for k in sys.argv[1:]:
    A,c=build(k); S=384; M={}
    for p in A:
        m=np.zeros((S,S),np.uint8)
        for u in p.UV: cv2.fillPoly(m,[np.round(np.asarray(u)*S-.5).astype(np.int32)],1)
        M[p.name]=M.get(p.name,0)|cv2.erode(m,np.ones((3,3),np.uint8))
    n=list(M); print(k,[(a,b,int((M[a]&M[b]).sum())) for i,a in enumerate(n) for b in n[i+1:] if (M[a]&M[b]).sum()>30],flush=True)
