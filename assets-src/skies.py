"""实拍天空：Poly Haven（CC0）的全景图 → game/assets/sky2/*.webp
用法: python3 -I skies.py <放 HDR 的目录> <输出目录>。目录里要有 sunny.hdr（kloofendal_48d_partly_cloudy_puresky）、broken.hdr（farm_field_puresky）、over.hdr（overcast_soil_puresky），都是 4k。
存法与原来的 sky.webp 一样：u=方位（正北起顺时针），v=仰角 90°..-4°，值 = sqrt(亮度/1.8)。太阳转到游戏里的位置（方位 u=.6325，高 38.9°）。"""
import cv2,numpy as np,sys,os
U0,E0=.6325,38.9;W,H=4096,1024
def load(p):
    h=cv2.imread(p,cv2.IMREAD_ANYDEPTH|cv2.IMREAD_COLOR)[...,::-1];h=h[:h.shape[0]//2+8];return h
def sun(h):
    L=cv2.GaussianBlur(np.minimum(h.mean(2),60),(0,0),6);i=np.unravel_index(L.argmax(),L.shape);HH=h.shape[1]//2;return (i[1]+.5)/h.shape[1],90-(i[0]+.5)/HH*180
def warp(h,su,se):
    HH=h.shape[1]//2;v=(np.arange(H)+.5)/H;el=np.clip(90-v*94,.35,90);d=se-E0
    s=np.where(el<E0,np.sin(np.pi/2*el/E0),np.cos(np.pi/2*(el-E0)/(90-E0)));e2=el+d*s
    y=(90-e2)/180*HH-.5;x=(((np.arange(W)+.5)/W-U0+su)%1)*h.shape[1]-.5
    hz=HH//2;low=np.array([cv2.GaussianBlur(np.tile(h[hz-3:hz,:].mean(0)[None],(1,3,1)).astype(np.float32),(0,0),h.shape[1]*.02)[0][h.shape[1]:2*h.shape[1]]]);k=np.clip((np.arange(h.shape[0])[:,None,None]-(hz-14))/12,0,1);h=h*(1-k)+low*k# 天边以下抹匀，不留竖条
    pad=8;q=np.concatenate([h[:,-pad:],h,h[:,:pad]],1)
    return cv2.remap(q.astype(np.float32),np.repeat((x+pad)[None].astype(np.float32),H,0),np.repeat(y[:,None].astype(np.float32),W,1),cv2.INTER_AREA if h.shape[1]>W else cv2.INTER_CUBIC)
def tone(c,med,sat,knee,hi):
    """整体亮度按中位数对齐，亮云收进 1.8 以内，留住层次"""
    c=np.maximum(c,0);L=c@np.array([.3,.5,.2],np.float32);c=c*(med/np.median(L[:int(H*.93)]));L=(c@np.array([.3,.5,.2],np.float32))[...,None]
    c=c+(L-c)*np.clip((L-1.2)/2.5,0,1)# 太阳边上过亮的地方归白
    n=np.where(L>knee,knee+(hi-knee)*(1-np.exp(-(L-knee)/(hi-knee)*.8)),L);c=c*(n/np.maximum(L,1e-5));return n+(c-n)*sat
if __name__=='__main__':
    src,out=sys.argv[1:3];os.makedirs(out,exist_ok=True)
    for n,(med,sat,knee,hi)in{'sunny':(.40,1.0,.7,1.55),'broken':(.52,.95,.75,1.5),'over':(.62,.8,.8,1.35)}.items():
        h=load(f'{src}/{n}.hdr');su,se=sun(h);c=tone(warp(h,su,se if n!='over' else E0),med,sat,knee,hi)
        g=np.sqrt(np.clip(c/1.8,0,1));g=np.clip(g*255+(np.random.default_rng(1).random(g.shape[:2])[...,None]-.5),0,255).astype(np.uint8)
        cv2.imwrite(f'{out}/{n}.webp',g[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,92]);print(n,'太阳',round(su,3),round(se,1),'大小',os.path.getsize(f'{out}/{n}.webp')//1024,'KB 中位',np.median(c.reshape(-1,3),0).round(3))
