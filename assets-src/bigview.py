"""组合兵种预览: bigview.py out.jpg [-l 级] [-s 每米像素] [-y 偏航度] [-p 俯角] [-e 眼位高偏移] 兵种:动作:帧,帧,.. ..."""
import sys,json; from dress import *; from bigsets import rest
a=sys.argv[1:]; out=a.pop(0); opt=dict(l=0,s=95,y=40,p=14,w=760,h=560,c=1.6)
while a[0][0]=='-': k=a.pop(0)[1:]; opt[k]=float(a.pop(0))
G=R+'game-bin/'; l=int(opt['l']); W,H,sc=int(opt['w']),int(opt['h']),opt['s']; SETS={k:v[0] for k,v in __import__('combine').UN.items()}
def draw(k,cl,f):
    J=json.load(open(G+k+'.json')); b=open(G+k+'.bin','rb').read(); e=J['lods'][l]; g=lambda n,t,w:np.frombuffer(b,t,e[n][1],e[n][0]).reshape(-1,w); V=g('V','<f4',3).astype(float); N=g('N','i1',4)[:,:3]/127.; U=g('U','<u2',2)/65535.; Jn=g('J','u1',4).astype(int); Wt=g('W','u1',4)/255.; C=g('C','u1',4)/255.; F=np.frombuffer(b,'<u4' if e['idx32'] else '<u2',e['I'][1],e['I'][0]).reshape(-1,3).astype(int)
    s=SETS[k]; M=json.load(open(R+f'game/assets/anim-{s}.json'))[s]; A=np.memmap(G+f'anim-{s}.bin','<f2','r').reshape(M['frames'],M['bones'],3,4); m=M['clips'][cl]; T=np.asarray(A[m['s']+min(f,m['n']-1)]).astype(float); S=(T[Jn]*Wt[...,None,None]).sum(1); V=np.einsum('vij,vj->vi',S[:,:,:3],V)+S[:,:,3]; N=np.einsum('vij,vj->vi',S[:,:,:3],N); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    ya,pi=math.radians(opt['y']),math.radians(opt['p']); c_,s_=math.cos(ya),math.sin(ya); R1=np.array([[c_,0,-s_],[0,1,0],[s_,0,c_]]); p,q=math.cos(pi),math.sin(pi); Q=np.array([[1,0,0],[0,p,-q],[0,q,p]])@R1; v=(V-[0,opt['c'],0])@Q.T; n=N@Q.T; P=np.c_[W/2+v[:,0]*sc,H/2-v[:,1]*sc,v[:,2]]; e1=P[F[:,1]]-P[F[:,0]]; e2=P[F[:,2]]-P[F[:,0]]; cr=e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]; F=F[cr<0] if l<2 else F
    zb=np.full((H,W),-99.); ib=np.full((H,W),-1); lb=np.zeros((H,W,3)); ras(P,F,W,H,zb,ib,lb); fz=F[np.maximum(ib,0)]; uv=(U[fz]*lb[...,None]).sum(2); nn=(n[fz]*lb[...,None]).sum(2); nn/=np.maximum(np.linalg.norm(nn,axis=-1,keepdims=True),1e-6); tx=cv2.imread(G+k+'_c.webp',-1); h,w=tx.shape[:2]; mp=((uv[...,0]*w).astype(np.float32),(uv[...,1]*h).astype(np.float32)); al=np.zeros((H,W))
    col=cv2.remap(tx,*mp,cv2.INTER_LINEAR); al=col[...,3] if col.shape[2]==4 else np.full((H,W),200); col=col[...,:3][...,::-1]/255. if l<2 else np.clip((C[fz]*lb[...,None]).sum(2),0,1)[...,:3]
    nm=cv2.remap(cv2.imread(G+k+'_n.webp'),*mp,cv2.INTER_LINEAR)/255.; k_=(nm[...,2]-.5)*1.3+(nm[...,1]-.5)*1.3; Lg=Q@np.array([.45,.75,.48]); Lg/=np.linalg.norm(Lg); li=.42+.85*np.maximum(nn@Lg,0)*(1+k_*(l<2)); o=np.clip(col**2.2*li[...,None]*1.25,0,1)**(1/2.2); bg=np.zeros((H,W,3)); bg[:]=(.60,.62,.60)
    # 地面格线，便于看脚有没有踩实
    gy=np.array([[x,0,z] for x in(-3,3) for z in np.arange(-5,6)]+[[x,0,z] for z in(-5,5) for x in np.arange(-3,4)],float); gg=((gy-[0,opt['c'],0])@Q.T); px=np.c_[W/2+gg[:,0]*sc,H/2-gg[:,1]*sc].astype(int); bg=bg.copy()
    for i in range(11): cv2.line(bg,tuple(map(int,px[i])),tuple(map(int,px[11+i])),(.5,.52,.48),1,cv2.LINE_AA)
    o[ib<0]=bg[ib<0]; o=(o[...,::-1]*255).astype(np.uint8); cv2.putText(o,f'{k} {cl} {f}',(8,20),0,.5,(20,20,20),1,cv2.LINE_AA); return o
rows=[]
for it in a: k,cl,fs=it.split(':'); rows.append(np.concatenate([draw(k,cl,int(f)) for f in fs.split(',')],1))
w=max(r.shape[1] for r in rows); cv2.imwrite(out,np.concatenate([np.pad(r,((0,0),(0,w-r.shape[1]),(0,0)),constant_values=150) for r in rows]),[1,88])
