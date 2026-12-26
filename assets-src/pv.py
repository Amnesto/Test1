"""快速预览：不减面、不烘焙，直接软光栅。用法: pv.py out.png S kind..."""
import sys; from paint import *; from numba import njit
@njit(cache=True)
def ras(V,F,U,NR,W,H,zb,ib,ub,nb):
    for q in range(len(F)):
        a,b,c=F[q]; x0,y0,z0=V[a]; x1,y1,z1=V[b]; x2,y2,z2=V[c]; D=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2)
        if abs(D)<1e-9: continue
        for y in range(max(0,int(min(y0,y1,y2))),min(H-1,int(max(y0,y1,y2))+1)+1):
            for x in range(max(0,int(min(x0,x1,x2))),min(W-1,int(max(x0,x1,x2))+1)+1):
                l0=((y1-y2)*(x-x2)+(x2-x1)*(y-y2))/D; l1=((y2-y0)*(x-x2)+(x0-x2)*(y-y2))/D; l2=1-l0-l1
                if l0<-1e-4 or l1<-1e-4 or l2<-1e-4: continue
                z=l0*z0+l1*z1+l2*z2
                if z>zb[y,x]: zb[y,x]=z; ib[y,x]=q; ub[y,x]=l0*U[q,0]+l1*U[q,1]+l2*U[q,2]; nb[y,x]=l0*NR[a]+l1*NR[b]+l2*NR[c]
def view(A,tex,yaw,W=420,H=680,sc=300,cy=.92,cx=0):
    V=[];F=[];U=[];N=[];o=0
    for p in A:
        n=normals(p.V,p.F); V.append(p.V); N.append(n)
        for f,u in zip(p.F,p.UV):
            for i in range(1,len(f)-1): F.append((f[0]+o,f[i]+o,f[i+1]+o)); U.append((u[0],u[i],u[i+1]))
        o+=len(p.V)
    V=np.concatenate(V);N=np.concatenate(N);F=np.array(F);U=np.array(U); c,s=math.cos(yaw),math.sin(yaw); R=np.array([[c,0,-s],[0,1,0],[s,0,c]]); v=V@R.T; nn=N@R.T
    P=np.c_[W/2+(v[:,0]-cx)*sc,H/2-(v[:,1]-cy)*sc,v[:,2]]
    # 背面剔除，查出绕序错误
    e1=P[F[:,1]]-P[F[:,0]]; e2=P[F[:,2]]-P[F[:,0]]; keep=(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0])<0; F=F[keep]; U=U[keep]
    zb=np.full((H,W),-9.); ib=np.full((H,W),-1); ub=np.zeros((H,W,2)); nb=np.zeros((H,W,3)); ras(P,F,U,nn,W,H,zb,ib,ub,nb); C,_,Rg,Mt=tex; S=C.shape[0]; iy=np.clip((ub[...,1]*S).astype(int),0,S-1); ix=np.clip((ub[...,0]*S).astype(int),0,S-1); col=C[iy,ix]**2.2; m=Mt[iy,ix][...,None]; n=nb/np.maximum(np.linalg.norm(nb,axis=-1,keepdims=True),1e-6); L=np.array([-.45,.65,.62]); L/=np.linalg.norm(L); d=np.clip(n@L,0,1)[...,None]; h=L+[0,0,1]; h/=np.linalg.norm(h); sp=np.clip(n@h,0,1)[...,None]**(24)*m*1.6; sky=(.35+.25*n[...,1:2]); o=col*(d*1.9*(1-.6*m)+sky*(1+.5*m))+col*sp*2+m*col*np.clip(n[...,1:2]*.5+.5,0,1)**2*.8; bg=np.array([.30,.33,.30]); o=np.where((ib<0)[...,None],bg,o*1.35); return np.clip(o/(1+.25*o),0,1)**(1/2.2)
def cell(k,S):
    A,c=build(k); t=paint(A,c,S); return np.concatenate([view(A,t,.45,300,560,270,.95),view(A,t,math.pi-.5,300,560,270,.95)],1)
if __name__=='__main__' and sys.argv[1]=='-h':
    import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); import export as EX; k=sys.argv[4]; B=EX.horse_parts(k); t=EX.paint_horse(B,k,int(sys.argv[3])); cv2.imwrite(sys.argv[2],(np.concatenate([view(B,t,a,560,480,190,1.05,0.) for a in(-1.2,.5,2.4)],1)[...,::-1]*255).astype(np.uint8))
elif __name__=='__main__' and sys.argv[1]=='-c':
    import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); g=[cell(k,int(sys.argv[3])) for k in sys.argv[4:]]; cv2.imwrite(sys.argv[2],(np.concatenate(g,1)[...,::-1]*255).astype(np.uint8)); print(sys.argv[4:])
elif __name__=='__main__':
    import bpy; out,S=sys.argv[1],int(sys.argv[2]); bpy.ops.wm.read_factory_settings(use_empty=True); rows=[]
    for k in sys.argv[3:]:
        A,c=build(k); t=paint(A,c,S); w=[p for p in A if p.reg!='musket']; a=[view(w,t,.45,360,620,320,.95),view(w,t,math.pi-.5,360,620,320,.95),view([p for p in w if p.name in('head','eyel','eyer','collar','fcol','torso','hat','brim','front','crest','plume','tail2','cheek','nasal','beak','feat','ear','fang','knot','band2','bag','pom','locks','queue','visor','mane')],t,.6,360,620,900,1.62,.03)]; wp=[p for p in A if p.reg=='musket']
        rows.append(np.concatenate(a,1)); print(k,flush=True)
    n=2 if len(rows)>1 else 1; g=[np.concatenate(rows[i:i+n]+[np.zeros_like(rows[0])]*(n-len(rows[i:i+n])),1) for i in range(0,len(rows),n)]; cv2.imwrite(out,(np.concatenate(g)[...,::-1]*255).astype(np.uint8))
