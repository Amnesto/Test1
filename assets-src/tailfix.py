"""马尾巴：小跑、奔跑时该往后飘。早先的动作里转向写反了，尾巴甩进身子。直接在烘好的骨骼数据里转回来（只跑一次，重复跑没有影响）"""
import sys,json,glob; sys.path.insert(0,'/home/user/total-war/assets-src')
import numpy as np, horse as HS
from anim import NB
O='/home/user/total-war/'; T1,T2=HS.HI['tail1'],HS.HI['tail2']; h1,h2=HS.HR[T1],HS.HR[T2]
def rx(a): c,s=np.cos(a),np.sin(a); o,z=np.ones_like(a),np.zeros_like(a); return np.stack([np.stack([o,z,z],-1),np.stack([z,c,-s],-1),np.stack([z,s,c],-1)],-2)
def fix(A,b):
    S=A[:,[b,b+T1,b+T2]].astype(np.float64); R=S[...,:3]; k=np.linalg.norm(R[:,0,:,0],axis=-1); k=np.maximum(k,1e-6)[:,None,None]; Q=[R[:,i]/k for i in range(3)]; ang=lambda P,C:(lambda m:np.arctan2(m[:,2,1]-m[:,1,2],m[:,1,1]+m[:,2,2]))(np.einsum('nji,njk->nik',P,C))
    a,c=ang(Q[0],Q[1]),ang(Q[1],Q[2]); s=np.clip((-a-.04)/.12,0,1); n=(s>0).sum()
    if not n: return 0
    a1,c1=a*(1-2*s),c*(1-2*s); q=s>0; m=np.einsum; p=lambda M,h:m('nij,j->ni',M[...,:3],h)+M[...,3]
    J1=p(S[:,0],h1); R1=m('nij,njk->nik',Q[0],rx(a1))*k; N1=np.concatenate([R1,(J1-m('nij,j->ni',R1,h1))[...,None]],-1); J2=p(N1,h2); R2=m('nij,njk->nik',R1/k,rx(c1))*k; N2=np.concatenate([R2,(J2-m('nij,j->ni',R2,h2))[...,None]],-1)
    A[q,b+T1]=N1[q].astype(np.float16); A[q,b+T2]=N2[q].astype(np.float16); return int(n)
if __name__=='__main__':
    import bigsets as B
    for f in sorted(glob.glob(O+'game-bin/anim*.bin')):
        n=f.split('/')[-1][:-4]; M=json.load(open(O+f'game/assets/{n}.json')); raw=np.fromfile(f,np.float16); r=0
        for k,v in M.items():
            if k=='gun' or k[:2]=='el': continue
            A=raw[v['off']//2:v['off']//2+v['frames']*v['bones']*12].reshape(v['frames'],v['bones'],3,4); L=[]
            if k[:2]=='ch': L=[B.OFF[k][q] for q in B.OFF[k] if q[0]=='H' and q[1:].isdigit()]
            elif v['bones'] in(NB+HS.HN,NB+HS.HN+1): L=[NB]
            for b in L:
                e=np.abs(np.einsum('nij,j->ni',A[:,b,:,:3].astype(float),h1)+A[:,b,:,3]-np.einsum('nij,j->ni',A[:,b+T1,:,:3].astype(float),h1)-A[:,b+T1,:,3]).max(); q=fix(A,b); r+=q; print(n,k,b,'接头误差',round(e,4),'改',q)
        if r: raw.tofile(f)
