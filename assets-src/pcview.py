"""部件包预览: pcview.py out.jpg 名[:级] ..."""
import sys; from dress import *
def view(z,l,yaw,pit,W,H,sc,c):
    V,N,U=[z[f'{k}{l}'].astype(float) for k in'VNU']; F=np.arange(len(V)).reshape(-1,3); a,b=math.cos(yaw),math.sin(yaw); R1=np.array([[a,0,-b],[0,1,0],[b,0,a]]); p,q=math.cos(pit),math.sin(pit); R2=np.array([[1,0,0],[0,p,-q],[0,q,p]]); M=R2@R1; v=(V-c)@M.T; n=N@M.T; P=np.c_[W/2+v[:,0]*sc,H/2-v[:,1]*sc,v[:,2]]; e1=P[F[:,1]]-P[F[:,0]]; e2=P[F[:,2]]-P[F[:,0]]; F=F[(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0])<0]
    zb=np.full((H,W),-99.); ib=np.full((H,W),-1); lb=np.zeros((H,W,3)); ras(P,F,W,H,zb,ib,lb); f=F[np.maximum(ib,0)]; uv=(U[f]*lb[...,None]).sum(2); nn=(n[f]*lb[...,None]).sum(2); nn/=np.maximum(np.linalg.norm(nn,axis=-1,keepdims=True),1e-6); t=z['tex']; h,w=t.shape[:2]
    m=((uv[...,0]*w).astype(np.float32),(uv[...,1]*h).astype(np.float32)); col=cv2.remap(t,*m,cv2.INTER_LINEAR)/255. if l<2 else np.clip((z[f'C{l}'].astype(float)[f]*lb[...,None]).sum(2),0,1)**(1/2.2)
    b=cv2.remap(z['nrm'],*m,cv2.INTER_LINEAR)/255.; k=(b[...,0]-.5)*1.3+(b[...,1]-.5)*1.3; L=np.array([-.35,.6,.72]); L/=np.linalg.norm(L); li=.45+.80*np.maximum(nn@L,0)*(1+k*(l<2)); o=np.clip(col**2.2*li[...,None]*1.25,0,1)**(1/2.2); o[ib<0]=[.60,.62,.60]; return (o[...,::-1]*255).astype(np.uint8)
C=[]
for k in sys.argv[2:]:
    k,_,l=k.partition(':'); l=int(l or 0); z=np.load(R+f'assets-src/cache/pc_{k}.npz'); big=k in('as','af'); W,H,sc,c=(760,640,130,np.array([0,1.95,.3])) if big else (620,520,150,np.array([0,.85,-.6])) if k[:2]!='h_' else (520,460,190,np.array([0,1.0,.2]))
    C.append(np.concatenate([view(z,l,y,.18 if big else .28,W,H,sc,c) for y in(.75,-2.35)]+([view(z,l,.05,.05,W*2//3,H,sc,c)] if big else []),1))
w=max(c.shape[1] for c in C); cv2.imwrite(sys.argv[1],np.concatenate([np.pad(c,((0,4),(0,w-c.shape[1]),(0,0)),constant_values=150) for c in C]),[1,90])
