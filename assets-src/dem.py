import math,os,subprocess,numpy as np,cv2,sys
from concurrent.futures import ThreadPoolExecutor as T
D='/tmp/src/dem/'; os.makedirs(D,exist_ok=True); LAT,LON=50.67765,4.41215 # 拉海圣农庄
def xy(lat,lon,z): n=2**z; return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def tile(a):
    z,x,y=a; p=f'{D}{z}_{x}_{y}.png'
    if not os.path.exists(p): subprocess.run(['curl','-sf','-m','30','-o',p,f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],check=True)
    b=cv2.imread(p).astype(float); return b[...,2]*256+b[...,1]+b[...,0]/256-32768
def patch(z,half,step):
    """以农庄为中心, 采样 [-half,half] 米网格; 返回 H[iz][ix], z 向南为正"""
    mpp=156543.03392*math.cos(math.radians(LAT))/2**z; cx,cy=xy(LAT,LON,z); r=half/mpp/256; x0,x1=int(cx-r-.05),int(cx+r+.05); y0,y1=int(cy-r-.05),int(cy+r+.05); L=[(z,x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)]
    with T(12) as ex: I=list(ex.map(tile,L))
    w=x1-x0+1; img=np.vstack([np.hstack(I[i*w:(i+1)*w]) for i in range(y1-y0+1)]); g=np.arange(-half,half+step*.5,step); X,Y=np.meshgrid(g,g); mx=((cx-x0)*256+X/mpp-.5).astype(np.float32); my=((cy-y0)*256+Y/mpp-.5).astype(np.float32); return cv2.remap(img.astype(np.float32),mx,my,cv2.INTER_CUBIC),g
if __name__=='__main__':
    H,g=patch(14,1600,8); print(H.shape,H.min(),H.max()); np.save(D+'near.npy',H); F,gf=patch(12,12000,60); np.save(D+'far.npy',F); print(F.shape,F.min(),F.max())
    def view(H,n): h=cv2.GaussianBlur(H,(0,0),1.2); gy,gx=np.gradient(h); s=np.clip(.6+(-gx-gy)*n,0,1); c=cv2.applyColorMap(((h-h.min())/(h.max()-h.min())*255).astype(np.uint8),cv2.COLORMAP_VIRIDIS); return (c*s[...,None]).astype(np.uint8)
    a=cv2.resize(view(H,1.2),(900,900)); b=cv2.resize(view(F,.25),(900,900)); cv2.imwrite('/tmp/r/dem.png',np.hstack([a,b]))
