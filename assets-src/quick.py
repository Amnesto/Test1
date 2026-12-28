"""快速看样：不经 Blender，直接把部件摆成站姿并上色。用法 quick.py out.jpg [-n 每行] [-c 动作] [-z] k1 k2 ...（-z 放大上半身）"""
import sys,os; a=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,cv2,math,json; import eracfg as EC; from paint import paint; from man import normals,NB; import dress
out=a.pop(0); n=6; clip='idle'; zoom=0; FR=0.
while a[0][0]=='-':
    if a[0]=='-z': zoom=1; a=a[1:]; continue
    if a[0]=='-n': n=int(a[1])
    elif a[0]=='-f': FR=float(a[1])
    else: clip=a[1]
    a=a[2:]
C=[]; TS=int(os.environ.get('TS',640))
for k in a:
    k,_,s=k.partition(':'); A,c=__import__("paint").build(k); s=s or c.get('mset') or c.get('sset') or ('cav' if c.get('mount') else 'inf'); r=paint(A,c,TS); img=np.clip(r[0],0,1); V=np.concatenate([p.V for p in A]); W=np.concatenate([np.pad(p.W,((0,0),(0,NB+1-p.W.shape[1]))) for p in A]); F=[];U=[];o=0;N=[]
    for p in A:
        N.append(normals(p.V,p.F)); 
        for f,u in zip(p.F,p.UV):
            for i in range(1,len(f)-1): F.append((f[0]+o,f[i]+o,f[i+1]+o)); U.append((u[0],u[i],u[i+1]))
        o+=len(p.V)
    F=np.array(F,np.int64); U=np.array(U,float); N=np.concatenate(N); B=dress.anim(s,clip,FR)
    nb=len(B); man=NB if s not in('leg',) else NB+1
    if s=='bow': man=NB+1
    if s=='hbw': W2=np.zeros((len(W),nb)); W2[:,:NB]=W[:,:NB]; W2[:,nb-1]=W[:,NB]; W=W2; man=nb
    W=W[:,:man]; W=W/np.maximum(W.sum(1,keepdims=True),1e-6); M=np.einsum('nk,kij->nij',W,B[:man]); Vp=np.einsum('nij,nj->ni',M[...,:3],V)+M[...,3]; Np=np.einsum('nij,nj->ni',M[...,:3],N); q=[]
    cv=s in('cav','lan','hbw','hjv','hgn')
    for yaw in ((.45,math.pi-.45) if not zoom else (.5,1.57,math.pi)):
        WW,HH,sc,cy=(300,560,262,.98) if not zoom else (300,330,520,1.45)
        if cv: cy+=.75 if zoom else .62
        cc,sn=math.cos(yaw),math.sin(yaw); Rm=np.array([[cc,0,-sn],[0,1,0],[sn,0,cc]]); v=Vp@Rm.T; nr=Np@Rm.T; P=np.c_[WW/2+v[:,0]*sc,HH/2-(v[:,1]-cy)*sc,v[:,2]]; e1=P[F[:,1]]-P[F[:,0]]; e2=P[F[:,2]]-P[F[:,0]]; ok=(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0])<0; F_=F[ok]; U_=U[ok]; zb=np.full((HH,WW),-9.); ib=np.full((HH,WW),-1); lb=np.zeros((HH,WW,3)); dress.ras(P,F_,WW,HH,zb,ib,lb); g=np.maximum(ib,0); uv=(U_[g]*lb[...,None]).sum(2); nn=(nr[F_[g]]*lb[...,None]).sum(2); nn/=np.maximum(np.linalg.norm(nn,axis=-1,keepdims=True),1e-6); col=cv2.remap(img.astype(np.float32),(uv[...,0]*TS-.5).astype(np.float32),(uv[...,1]*TS-.5).astype(np.float32),cv2.INTER_LINEAR); L=np.array([-.35,.6,.72]); L/=np.linalg.norm(L); li=.50+.72*np.maximum(nn@L,0); o_=np.clip(col**2.2*li[...,None],0,1)**(1/2.2); o_[ib<0]=[.60,.62,.60]; q.append((o_[...,::-1]*255).astype(np.uint8).copy())
    q=np.concatenate(q,1); cv2.putText(q,k+(f' {clip} {FR:g}' if clip!='idle' else ''),(8,22),cv2.FONT_HERSHEY_SIMPLEX,.7,(20,20,20),2); C.append(q)
rows=[np.concatenate(C[i:i+n],1) for i in range(0,len(C),n)]; w=max(r.shape[1] for r in rows); cv2.imwrite(out,np.concatenate([np.pad(r,((0,0),(0,w-r.shape[1]),(0,0)),constant_values=150) for r in rows]),[1,88])
