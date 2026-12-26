"""动作 -> 骨骼贴图 game-bin/anim.bin + game/assets/anim.json。参数 inf / cav 只重算一部分，其余用缓存"""
import sys,os,json; sys.path.insert(0,'/home/user/total-war/assets-src')
import numpy as np; from anim import *
SC='/home/user/total-war/assets-src/raw/'; O='/home/user/total-war/'
def bake(cl,rest):
    rows=[]; meta={}; o=0
    for n,v in cl.items():
        M=np.asarray(v[0]); 
        if len(rest)==NB+1 and M.shape[1]==NB: M=np.concatenate([M,M[:,BI['weapon']][:,None]],1) # 通条默认随枪
        S=np.zeros((len(M),M.shape[1],3,4)); S[...,:3]=M[:,:,:3,:3]; S[...,3]=M[:,:,:3,3]-np.einsum('fnij,nj->fni',M[:,:,:3,:3],rest); rows.append(S); meta[n]=dict(s=o,n=len(M),loop=int(v[1]),v=round(float(v[2]),3),T=round(float(v[3]),3)); o+=len(M)
    return np.concatenate(rows).astype(np.float16),meta
def clean(C): return {n:(tame(v[0],v[1]),)+tuple(v[1:]) for n,v in C.items()}
def wrists(C,shield=None):
    from wristfix import fixclip
    return {n:(fixclip(v[0],v[1],shield,n[:3]=='die' or n[:4]=='hurt')[0],)+tuple(v[1:]) for n,v in C.items()}
if __name__=='__main__':
    w=sys.argv[1:] or['inf','cav']; import horse as HS
    if 'inf' in w: from moves import menclips; np.save(SC+'men.npy',clean(menclips()),allow_pickle=True)
    if 'cav' in w: from ride import cavclips; np.save(SC+'cav.npy',clean(cavclips()),allow_pickle=True)
    C=np.load(SC+'men.npy',allow_pickle=True).item(); K=np.load(SC+'cav.npy',allow_pickle=True).item()
    C=wrists(C); K=wrists(K); Rw=np.array([[0,0,0],[0,.74,0.]]); g={}
    def gm(z,a): M=np.repeat(np.eye(4)[None],2,0); M[0,:3,3]=[0,0,z]; M[1,:3,:3]=rodr((1,0,0),a); M[1,:3,3]=Rw[1]+[0,0,z]; return M
    rec=[0,-.35,-.62,-.80,-.88,-.90]+[-.90]*14+[-.90*(1-(lambda q:q*q*(3-2*q))(k/20)) for k in range(1,21)]
    g['idle']=(np.array([gm(0,0)]*2),1,0,1); g['roll']=(np.array([gm(0,-math.radians(30)*-k/8) for k in range(8)]),1,.74*math.radians(30)/.4,.4); g['fire']=(np.array([gm(z,z/.74) for z in rec]),0,0,(len(rec)-1)/20)
    blob=b''; meta={}
    for n,(cl,r) in dict(inf=(C,np.concatenate([RJ,RJ[BI['weapon']][None]])),cav=(K,np.concatenate([RJ,HS.HR])),gun=(g,Rw)).items(): A,m=bake(cl,r); assert A.shape[0]<=2048,A.shape; meta[n]=dict(off=len(blob),frames=A.shape[0],bones=A.shape[1],clips=m); blob+=A.tobytes()
    open(O+'game-bin/anim.bin','wb').write(blob); json.dump(meta,open(O+'game/assets/anim.json','w'),separators=(',',':')); print(len(blob),{k:v['frames'] for k,v in meta.items()})
