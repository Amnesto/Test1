import sys,time
from lib import *; import scenes
n=sys.argv[1]; q=dict(w=int(sys.argv[2]),h=int(int(sys.argv[2])/(1.78 if n=='cmap' else 2.39))//2*2,spp=int(sys.argv[3])); t=time.time(); reset(); getattr(scenes,n)(q); print(n,'total',round(time.time()-t,1))
