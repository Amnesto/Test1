"""硝烟团: 三维密度 -> 六向光照图集 (4x4 变体)"""
from world import *
from sky import mk
import time
def main():
    r=np.random.default_rng(4); gr=lambda c:r.random((c,c,c)); wr=lambda c:r.random((c,c,c,3)); T=mk(80,wr(4),4,wr(8),8,wr(16),16,gr(3),3 and gr(7),gr(15),3,7,15)
    for c in range(2): a=T[...,c]; T[...,c]=(a-a.min())/(a.max()-a.min())
    n=128; g=(np.arange(n)+.5)/n*2-1; X,Y,Z=np.meshgrid(g,g,g,indexing='ij'); A=np.zeros((1024,1024,4),np.float32); B=np.zeros((1024,1024,3),np.float32); from scipy.ndimage import map_coordinates as mc
    for k in range(16):
        o=r.random(3)*80; S=lambda f,c:mc(T[...,c],[(X*f*40+o[0])%80,(Y*f*40+o[1])%80,(Z*f*40+o[2])%80],order=1,mode='grid-wrap'); w=S(.55,1); w2=S(1.15,1); nz=S(.45,0); w3=mc(T[...,1],[(X*92+o[1])%80,(Y*92+o[2])%80,(Z*92+o[0])%80],order=1,mode='grid-wrap')
        L=[(0,0,0,.62)]+[tuple(r.normal(0,.26,3))+(r.uniform(.24,.42),) for _ in range(6)]; d=np.full(X.shape,-9.)
        for (a,b,c,q) in L: d=np.maximum(d,1-np.sqrt((X-a)**2+((Y-b)*1.1)**2+(Z-c)**2)/q)
        rr=np.sqrt(X*X+Y*Y+Z*Z); e=ss(.98,.72,rr); D=np.clip(d*1.6+(w-.5)*1.7+(w2-.5)*.75+(w3-.5)*.35+(nz-.5)*.8-.12,0,1)*e; D=D**1.2*5.2; h=2/n
        def tr(ax,rev): q=np.flip(D,ax) if rev else D; c=np.cumsum(q,ax)-q*.5; c=np.flip(c,ax) if rev else c; return np.exp(-c*h*1.15)*.55+np.exp(-c*h*.35)*.45
        Tz=np.exp(-(np.cumsum(D[:,:,::-1],2)[:,:,::-1]-D)*h); al=1-np.exp(-D*h); W=Tz*al; a=W.sum(2); R=[(W*tr(ax,rv)).sum(2)/np.maximum(a,1e-4) for ax,rv in((0,1),(1,1),(2,1),(0,0),(1,0),(2,0))] # +x +y +z(相机) -x -y -z
        im=lambda m:cv2.resize(m.T[::-1].astype(np.float32),(256,256),interpolation=cv2.INTER_CUBIC); y0,x0=(k//4)*256,(k%4)*256; A[y0:y0+256,x0:x0+256]=np.dstack([im(R[0]),im(R[1]),im(R[2]),im(a)]); B[y0:y0+256,x0:x0+256]=np.dstack([im(R[3]),im(R[4]),im(R[5])])
    print(A[...,3].max(),A[...,:3].min(),A[...,:3].max()); A=np.clip(A,0,1);B=np.clip(B,0,1)
    cv2.imwrite(OUT+'smoke_a.webp',(np.dstack([A[...,2],A[...,1],A[...,0]])*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite(OUT+'smoke_b.webp',(np.dstack([B[...,2],B[...,1],B[...,0]])*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite(OUT+'smoke_d.webp',(A[...,3]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
    l=.25+A[...,0]*.35+A[...,1]*.45; w=A[...,3]; cv2.imwrite('/tmp/r/smoke.png',(np.clip(.35*(1-w)+l*w,0,1)[:512]*255).astype(np.uint8))
def sky_():
    I=np.load(SC+'sky.npy')[...,:3]; e=np.sqrt(np.clip(I/1.8,0,1)); e=np.clip(e+(np.random.default_rng(1).random(e.shape)-.5)/255,0,1); cv2.imwrite(OUT+'sky.webp',(e[...,::-1]*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]); print('sky',I.shape,'zen',I[:200].mean((0,1)),'hor',I[820:960].mean((0,1)),I[-20:].mean((0,1)))
    # 云影/通用噪声
    n=256; y,x=np.mgrid[0:n,0:n]/n; f=lambda F,o,s:(lambda a,wx,wy:(a(x,y)*(1-wx)+a(x-1,y)*wx)*(1-wy)+(a(x,y-1)*(1-wx)+a(x-1,y-1)*wx)*wy)(lambda u,v:fbm(u*F+50,v*F+50,o,s),ss(0,1,x),ss(0,1,y)); N=np.dstack([f(4,5,1),f(16,4,2),f(48,3,3)]); N=np.dstack([(N[...,i]-N[...,i].min())/(N[...,i].max()-N[...,i].min()) for i in range(3)]); cv2.imwrite(OUT+'noise.webp',(N[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,95])
if __name__=='__main__':
    import sys
    if len(sys.argv)>1: sky_()
    else: main()
