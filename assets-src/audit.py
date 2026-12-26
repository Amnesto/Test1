"""动作体检：循环接缝、单帧突跳、着地脚打滑。python3 audit.py"""
import numpy as np,os
R=os.path.dirname(os.path.abspath(__file__))+'/raw/'
def ang(a,b):
    r=np.einsum('...ji,...jk->...ik',a[...,:3,:3],b[...,:3,:3]);return np.degrees(np.arccos(np.clip((np.trace(r,axis1=-2,axis2=-1)-1)/2,-1,1)))
for f,feet in(('men.npy',(15,18)),('cav.npy',None)):
    D=np.load(R+f,allow_pickle=True).item();bad=[]
    for n,(M,loop,v,T) in D.items():
        M=np.array(M);N=len(M);dt=T/(N if loop else N-1);A=np.concatenate([M,M[:1]]) if loop else M
        ok=(np.abs(np.linalg.det(A[...,:3,:3]))>.1).all(0);d=ang(A[:-1],A[1:])[:,ok];p=np.linalg.norm(A[1:,:,:3,3]-A[:-1,:,:3,3],axis=-1)[:,ok]
        body=d[:,:19] if feet else d;msg=''
        if loop:
            s=body[-1].max();m=np.percentile(body[:-1].max(1),90);msg+=f' 接缝{s:.1f}/{m:.1f}°'
            if s>max(4,m*1.8):bad.append((n,'接缝',round(float(s),1)))
        if body.max()>70:bad.append((n,'突跳',round(float(body.max())),int(np.argwhere(body==body.max())[0][0])))
        if feet and loop and v>0:
            sl=[]
            for b in feet:
                y=A[:,b,1,3];z=A[:,b,2,3];vz=np.diff(z)/dt;g=(y[:-1]<y.min()+.02)&(y[1:]<y.min()+.02)
                if g.sum()>1:sl.append(np.abs(vz[g]+v).mean())
            msg+=f' 着地滑移 {np.mean(sl):.2f} m/s (速度{v:.2f})' if sl else ' 无着地帧'
            if sl and np.mean(sl)>.25*v+.12:bad.append((n,'滑移',round(float(np.mean(sl)),2)))
        if feet:
            y=min(A[:,b,1,3].min() for b in feet);msg+=f' 脚踝最低{y:.2f}'
        if v>0 or 'ang' in msg or not loop and 0:print(f'{f[:3]} {n:8s}',msg)
    print(f,'异常:',bad)
