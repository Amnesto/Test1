"""火炮快速预览（不进游戏）：python3 gunview.py 输出.jpg 炮1 炮2 …"""
import sys; A=sys.argv[1:]; sys.argv=['x','none']
from export2 import *; import cv2
def shot(P,yaw,pit,w=620,h=360,zoom=165,c=(0,.72,-.3)):
    im=np.full((h*2,w*2,3),(150,170,165),np.uint8); cy,sy,cp,sp=math.cos(yaw),math.sin(yaw),math.cos(pit),math.sin(pit); R=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]])@np.array([[cy,0,-sy],[0,1,0],[sy,0,cy]]); L=R@np.array([.4,.8,.45])/1.0; L/=np.linalg.norm(L); T=[]
    for p in P:
        if p.name=='far': continue
        V=(p.V-np.array(c))@R.T
        for f in p.F:
            q=V[f]; e=np.roll(q,-1,0); n=np.cross(q,e).sum(0); m=np.linalg.norm(n)
            if m<1e-12: continue
            n=n/m; 
            if n[2]<0: continue
            s=.35+.75*max(0,n@L); col=np.clip(np.asarray(p.col)*s,0,1)**(1/2.2)*255; T.append((q[:,2].mean(),q,col))
    T.sort(key=lambda t:t[0])
    for _,q,col in T: cv2.fillPoly(im,[np.int32(np.c_[w+q[:,0]*zoom*2,h-q[:,1]*zoom*2]*16)],tuple(float(x) for x in col[::-1]),cv2.LINE_AA,4)
    return cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
rows=[]
for k in A[1:]:
    P=gunmesh(1 if k=='fr_gun' else 0,k if k in COL or k in GN.G else None); r=np.hstack([shot(P,-2.2,.25),shot(P,.75,.22),shot(P,-math.pi/2,.02)]); cv2.putText(r,k,(8,26),0,.8,(20,20,200),2); rows.append(r)
cv2.imwrite(A[0],np.vstack(rows),[1,88])
