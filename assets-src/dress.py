"""定妆照：直接读 game-bin 成品（模型+贴图+站姿），正背两面拼成一张。
用法: dress.py out.jpg [-n 每行几个] [-c 动作] 兵种[:动作集]...   动作集缺省时按 /tmp/r/sets.json"""
import sys,os,json,math,numpy as np,cv2; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; from numba import njit
@njit(cache=True)
def ras(V,F,W,H,zb,ib,lb):
    for q in range(len(F)):
        a,b,c=F[q]; x0,y0,z0=V[a]; x1,y1,z1=V[b]; x2,y2,z2=V[c]; D=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2)
        if abs(D)<1e-9: continue
        for y in range(max(0,int(min(y0,y1,y2))),min(H-1,int(max(y0,y1,y2))+1)+1):
            for x in range(max(0,int(min(x0,x1,x2))),min(W-1,int(max(x0,x1,x2))+1)+1):
                l0=((y1-y2)*(x-x2)+(x2-x1)*(y-y2))/D; l1=((y2-y0)*(x-x2)+(x0-x2)*(y-y2))/D; l2=1-l0-l1
                if l0<-1e-4 or l1<-1e-4 or l2<-1e-4: continue
                z=l0*z0+l1*z1+l2*z2
                if z>zb[y,x]: zb[y,x]=z; ib[y,x]=q; lb[y,x,0]=l0; lb[y,x,1]=l1; lb[y,x,2]=l2
A={}
def anim(s,clip,fr=0.):
    f='anim' if s in('inf','cav','gun') else f'anim-{s}'; m=A.setdefault(f,json.load(open(R+f'game/assets/{f}.json')))[s]; c=m['clips'].get(clip) or m['clips']['idle']; b=np.fromfile(R+f'game-bin/{f}.bin',np.float16,m['bones']*12,offset=m['off']+(c['s']+int(fr*(c['n']-1)))*m['bones']*24); return b.reshape(-1,3,4).astype(float)
def load(k,l=0):
    m=json.load(open(R+f'game-bin/{k}.json')); e=m['lods'][l]; b=open(R+f'game-bin/{k}.bin','rb').read(); g=lambda n,t:np.frombuffer(b,t,e[n][1],e[n][0]); nv=e['verts']
    return dict(V=g('V',np.float32).reshape(-1,3).astype(float),N=g('N',np.int8).reshape(nv,-1)[:,:3]/127.,U=g('U',np.uint16).reshape(-1,2)/65535.,J=g('J',np.uint8).reshape(nv,-1),W=g('W',np.uint8).reshape(nv,-1)/255.,I=g('I',np.uint32 if e['idx32'] else np.uint16).reshape(-1,3).astype(np.int64))
def shot(k,s,clip='idle',yaw=.5,W=300,H=560,sc=255,cy=.98,fr=0.,l=0,cx=0.):
    d=load(k,l); B=anim(s,clip,fr); w=d['W']/np.maximum(d['W'].sum(1,keepdims=True),1e-6); M=np.einsum('nk,nkij->nij',w,B[np.minimum(d['J'],len(B)-1)]); V=np.einsum('nij,nj->ni',M[...,:3],d['V'])+M[...,3]; N=np.einsum('nij,nj->ni',M[...,:3],d['N'])
    c,q=math.cos(yaw),math.sin(yaw); Rm=np.array([[c,0,-q],[0,1,0],[q,0,c]]); v=V@Rm.T; n=N@Rm.T; P=np.c_[W/2+(v[:,0]-cx)*sc,H/2-(v[:,1]-cy)*sc,v[:,2]]
    F=d['I']; e1=P[F[:,1]]-P[F[:,0]]; e2=P[F[:,2]]-P[F[:,0]]; F=F[(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0])<0]; zb=np.full((H,W),-9.); ib=np.full((H,W),-1); lb=np.zeros((H,W,3)); ras(P,F,W,H,zb,ib,lb); t=cv2.imread(R+f'game-bin/{k}_c.webp')
    t=np.full((8,8,3),110,np.uint8) if t is None else t; h,ww=t.shape[:2]; f=F[np.maximum(ib,0)]; uv=(d['U'][f]*lb[...,None]).sum(2); nn=(n[f]*lb[...,None]).sum(2); nn/=np.maximum(np.linalg.norm(nn,axis=-1,keepdims=True),1e-6); col=cv2.remap(t,(uv[...,0]*ww).astype(np.float32),(uv[...,1]*h).astype(np.float32),cv2.INTER_LINEAR).astype(float)/255
    L=np.array([-.35,.6,.72]); L/=np.linalg.norm(L); li=.50+.72*np.maximum(nn@L,0); o=np.clip(col**2.2*li[...,None],0,1)**(1/2.2); o[ib<0]=[.60,.62,.60]; return (o*255).astype(np.uint8)
if __name__=='__main__':
    a=sys.argv[1:]; out=a.pop(0); n=6; clip='idle'
    while a[0] in('-n','-c'): 
        if a[0]=='-n': n=int(a[1])
        else: clip=a[1]
        a=a[2:]
    S=json.load(open('/tmp/r/sets.json')); C=[]
    for k in a:
        k,_,s=k.partition(':'); s=s or S.get(k,'inf'); cv=s in('cav','lan','hbw','hjv','hgn')
        q=np.concatenate([shot(k,s,clip,y,*((430,560,175,1.42) if cv else (300,560,262,.98))) for y in((.75,math.pi-.6) if cv else (.45,math.pi-.45))],1); cv2.putText(q,k,(8,22),cv2.FONT_HERSHEY_SIMPLEX,.7,(20,20,20),2); C.append(q)
    rows=[];
    for i in range(0,len(C),n): r=C[i:i+n]; rows.append(np.concatenate(r,1))
    w=max(r.shape[1] for r in rows); cv2.imwrite(out,np.concatenate([np.pad(r,((0,0),(0,w-r.shape[1]),(0,0)),constant_values=150) for r in rows]),[1,88])
