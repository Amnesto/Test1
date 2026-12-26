"""查同一张贴图上不同部件有没有占到同一块地方：uvcheck.py k1 k2 ...（不给就查古典时代全部）"""
import sys; a=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'.')
import numpy as np,cv2,eracfg as E,eracfg5
S=512; W={'shaft','phead','grip','hilt','blade','pil','shaft5','bowst','strg','stock','prod','bolt','barrel','ahead'}
from multiprocessing import Pool
def one(k):
    A,c=E.build2(k); M={}
    for p in A:
        m=M.setdefault(p.name,np.zeros((S,S),np.uint8))
        for u in p.UV: cv2.fillPoly(m,[np.round(np.asarray(u)*S-.5).astype(np.int32)],1)
    n=list(M); r=[]
    for m in M: M[m]=cv2.erode(M[m],np.ones((2,2),np.uint8))
    for i in range(len(n)):
        for j in range(i):
            if n[i] in W and n[j] in W: continue
            o=int((M[n[i]]&M[n[j]]).sum()); q=min(M[n[i]].sum(),M[n[j]].sum())
            if o>max(12,.06*q): r.append(f'{n[j]}x{n[i]}:{o}/{q}')
    return k,r
if __name__=='__main__':
    with Pool(4) as p:
        for k,r in p.imap(one,a or list(eracfg5.N)): print(k,' '.join(r)) if r else None
