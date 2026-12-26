import numpy as np
# ---------- noise ----------
_r=np.random.default_rng(7); _P=_r.permutation(4096); _G=_r.random(4096)
def vnoise(x,y,s=0):
    xi=np.floor(x).astype(np.int64); yi=np.floor(y).astype(np.int64); fx=x-xi; fy=y-yi
    u=fx*fx*fx*(fx*(fx*6-15)+10); v=fy*fy*fy*(fy*(fy*6-15)+10)
    h=lambda a,b:_G[_P[(_P[(a+s*131)&4095]+b)&4095]]
    return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v
def fbm(x,y,o=5,s=0,g=.5):
    x=np.asarray(x,float); y=np.asarray(y,float); t=0; a=1; n=0
    for i in range(o):
        t=t+a*vnoise(x,y,s+i); n+=a; a*=g; x,y=(x*1.6+y*1.2+11.3),(-x*1.2+y*1.6+4.7)
    return t/n
