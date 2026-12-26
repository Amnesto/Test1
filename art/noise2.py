import numpy as np
# ---------- noise ----------
_r=np.random.default_rng(7); _P=_r.permutation(4096); _G=_r.random(4096)
from numba import njit
@njit(cache=True)
def _vn(x,y,s,P,G,o):
    for i in range(x.size):
        a=np.floor(x[i]); b=np.floor(y[i]); fx=x[i]-a; fy=y[i]-b; xi=int(a); yi=int(b); u=fx*fx*fx*(fx*(fx*6-15)+10); v=fy*fy*fy*(fy*(fy*6-15)+10)
        p=P[(xi+s*131)&4095]; q=P[(xi+1+s*131)&4095]
        o[i]=(G[P[(p+yi)&4095]]*(1-u)+G[P[(q+yi)&4095]]*u)*(1-v)+(G[P[(p+yi+1)&4095]]*(1-u)+G[P[(q+yi+1)&4095]]*u)*v
def vnoise(x,y,s=0):
    x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float)); o=np.empty(x.size); _vn(np.ascontiguousarray(x).ravel(),np.ascontiguousarray(y).ravel(),s,_P,_G,o); return o.reshape(x.shape)
def fbm(x,y,o=5,s=0,g=.5):
    x=np.asarray(x,float); y=np.asarray(y,float); t=0; a=1; n=0
    for i in range(o):
        t=t+a*vnoise(x,y,s+i); n+=a; a*=g; x,y=(x*1.6+y*1.2+11.3),(-x*1.2+y*1.6+4.7)
    return t/n
