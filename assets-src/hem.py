"""近现代军装的下摆：导出时统一放得太撇，像小裙子。把下摆连同挂在外面的装具一起往里收（改 raw/，只跑一次；之后要重跑 skin → drape → keep）
hem.py 兵种…   raw/hem.txt 记着收过的，重复跑会跳过；重新导出过的兵种用 -f 强制再收"""
import sys,json,os,numpy as np,headswap as HW
from anim import BI
from scipy.ndimage import map_coordinates,gaussian_filter
D=os.path.dirname(os.path.abspath(__file__))+'/'; R=D+'raw/'; LOG=R+'hem.txt'; NA,Y0,DY,NY=24,.40,.03,22; ZC=-.005; F=.55
def tab(a,y,r):
    T=np.full((NA,NY),np.nan); i=np.floor((a+np.pi)/(2*np.pi)*NA).astype(int)%NA; j=np.round((y-Y0)/DY).astype(int)
    for q in range(NA):
        for w in range(NY):
            m=((np.abs((i-q+NA//2)%NA-NA//2)<=1))&(np.abs(j-w)<=1)
            if m.any(): T[q,w]=r[m].max()
    return T
def look(T,a,y): return map_coordinates(T,[(a+np.pi)/(2*np.pi)*NA-.5,np.clip((y-Y0)/DY,0,NY-1)],order=1,mode='grid-wrap')
def hem(k):
    J=json.load(open(R+k+'.json')); b=bytearray(open(R+k+'.bin','rb').read()); arm=[i for n,i in BI.items() if any(q in n for q in('arm','hand','clav','gun','prop','weap'))]; S=None; out=[]
    for e in J['lods']:
        g=HW.get(bytes(b),e); V=g['V'].astype(float).copy(); u=g['U']/65535.; X,Y,Z=V.T; a=np.arctan2(X,Z-ZC); r=np.hypot(X,Z-ZC); leg=(u[:,0]<.499)&(u[:,1]>.374)&(u[:,1]<.85); sk=(u[:,0]>.499)&(u[:,0]<.72)&(u[:,1]>.60)&(u[:,1]<.83)&(Y<1.02); am=np.isin(np.take_along_axis(g['J'],g['W'].argmax(1)[:,None],1)[:,0],arm)
        if S is None:
            if sk.sum()<60: return None
            L=tab(a[leg],Y[leg],r[leg]); K=tab(a[sk],Y[sk],r[sk]); yh=Y[sk].min(); L=np.where(np.isfinite(L),L,np.nan)
            for T in(L,K):
                for q in range(NA):
                    o=np.where(np.isfinite(T[q]))[0]; T[q]=np.interp(np.arange(NY),o,T[q][o]) if len(o) else np.nan
                c=np.isfinite(T).all(1); idx=np.where(c)[0]; T[:]=T[idx[np.argmin(np.abs((np.arange(NA)[:,None]-idx+NA//2)%NA-NA//2),1)]]
            G=np.maximum(K-L-.016,0)*F; ys=Y0+DY*np.arange(NY); j8=int(round((.80-Y0)/DY)); jh=int(np.ceil((yh-Y0)/DY)); cap=G[:,j8:j8+1]; G=np.minimum(G,np.where(ys<.80,cap,9)); G[:,:max(jh,0)]=G[:,max(jh,0):max(jh,0)+1]; G*=np.clip((1.02-ys)/.06,0,1); G=gaussian_filter(G,(1.,.8),mode=('wrap','nearest')); S=(G,L,K)
        G,L,K=S; s=look(G,a,Y); l=look(L,a,Y); kk=look(K,a,Y); t=np.where(r>=kk,1,np.clip((r-l)/np.maximum(kk-l,1e-3),0,1)); m=(~leg)&(~am)&(Y>.50)&(Y<1.02)&(r<.42); q=np.where(m,r-s*t,r)/np.maximum(r,1e-6); V[:,0]*=q; V[:,2]=ZC+(Z-ZC)*q; o,n=e['V']; b[o:o+n*4]=V.astype('<f4').tobytes(); out.append(round(float((r-r*q).max()),3))
    open(R+k+'.bin.tmp','wb').write(b); os.replace(R+k+'.bin.tmp',R+k+'.bin'); return out
if __name__=='__main__':
    A=sys.argv[1:]; f='-f' in A; A=[a for a in A if a!='-f']; done=set(open(LOG).read().split()) if os.path.exists(LOG) else set()
    for k in A:
        if k in done and not f: print(k,'收过了'); continue
        r=hem(k); print(k,r)
        if r: done.add(k); open(LOG,'w').write('\n'.join(sorted(done)))
