"""庄稼卡片二：上排是原来的四种（像素原样搬过来，不重新压缩），下排 玉米 | 芦苇 | 黍粟 | 高粱"""
import cv2,numpy as np,math
from scipy.ndimage import distance_transform_edt
A='/home/user/total-war/game/assets/';S=2;W=H=512*S;rng=np.random.default_rng(21);out=[]
def cv(px,py,s,wd,c0,c1,rgb,al):
    n=len(px)-1
    for j in range(n):
        t=j/n;w=max(1,int(round(wd(t))));c=(np.array(c0)*(1-t)+np.array(c1)*t).tolist();p=(int(px[j]),int(py[j])),(int(px[j+1]),int(py[j+1]));cv2.line(rgb,*p,c,w,cv2.LINE_8);cv2.line(al,*p,1.,w,cv2.LINE_8)
def leaf(rgb,al,x,y,sg,L,rise,droop,w,c,dk):
    t=np.linspace(0,1,14);px=x+sg*L*t;py=y-rise*np.sin(t*math.pi*.62)+droop*t**2.4;m=np.array(c)*dk
    cv(px,py,1,lambda q:w*(.55+1.1*q if q<.35 else (1-(q-.35)/.65)*.93+.05),m*.72,m*1.18,rgb,al)
    cv(px,py,1,lambda q:1.2,m*1.5,m*1.4,rgb,al)
for k in range(4):
    rgb=np.zeros((H,W,3),np.float32);al=np.zeros((H,W),np.float32);N=[9,30,46,10][k]
    for i in range(N):
        t=i/N;x0=W*(.10+.80*(rng.random() if k in(1,2) else (rng.permutation(N)[0]+.5)/N));dk=.5+.5*t;lean=rng.normal(0,.035)*W
        if k in(0,3):
            h=H*(rng.uniform(.74,.86) if k==0 else rng.uniform(.80,.90));s=np.linspace(0,1,16);px=x0+lean*s**2;py=H-1-h*s;g=(.20,.29,.085) if k==0 else (.24,.27,.10);cv(px,py,s,lambda q:(11-5*q)*S*.8,np.array(g)*dk*.75,np.array(g)*dk*1.1,rgb,al)
            for j in range(3,14):
                sg=1 if (j+i)%2 else -1;a=s[j];leaf(rgb,al,px[j],py[j],sg*rng.uniform(.8,1.1),W*rng.uniform(.11,.17)*(1.1-abs(a-.5)),H*rng.uniform(.05,.11),H*rng.uniform(.05,.15),rng.uniform(8,11)*S,(.17,.285,.07) if rng.random()<.86 else (.36,.32,.13),dk*rng.uniform(.85,1.15))
            tx,ty=px[-1],py[-1]
            if k==0:
                for q in range(7):# 雄穗
                    an=rng.normal(0,.5);L=H*rng.uniform(.06,.10);e=(int(tx+L*math.sin(an)),int(ty-L*math.cos(an)));cv2.line(rgb,(int(tx),int(ty)),e,(np.array((.55,.47,.26))*dk).tolist(),3);cv2.line(al,(int(tx),int(ty)),e,1.,3)
                if rng.random()<.8:# 棒子
                    j=rng.integers(6,9);cx,cy=int(px[j]+rng.choice([-1,1])*9*S),int(py[j]-16*S);cv2.ellipse(rgb,(cx,cy),(7*S,21*S),rng.uniform(-14,14),0,360,(np.array((.27,.36,.12))*dk*1.15).tolist(),-1);cv2.ellipse(al,(cx,cy),(7*S,21*S),0,0,360,1.,-1);cv2.line(rgb,(cx,cy-20*S),(cx+4*S,cy-29*S),(.34*dk,.17*dk,.09*dk),5);cv2.line(al,(cx,cy-20*S),(cx+4*S,cy-29*S),1.,5)
            else:# 高粱穗，红褐色
                for q in range(70):
                    a=rng.random();r=(1-abs(a-.45)*1.5)*13*S;x,y=tx+rng.normal(0,.5)*r,ty+6*S-a*H*.105;cv2.circle(rgb,(int(x),int(y)),int(3.2*S),(np.array((.30,.125,.055))*dk*rng.uniform(.8,1.5)).tolist(),-1);cv2.circle(al,(int(x),int(y)),int(3.2*S),1.,-1)
        elif k==1:
            h=H*rng.uniform(.66,.90);s=np.linspace(0,1,14);lean=rng.normal(0,.06)*W;px=x0+lean*s**2;py=H-1-h*s;cv(px,py,s,lambda q:(4.2-2*q)*S,np.array((.30,.27,.12))*dk,np.array((.38,.36,.17))*dk,rgb,al)
            for j in range(3,11):
                if rng.random()<.75:leaf(rgb,al,px[j],py[j],rng.choice([-1,1]),W*rng.uniform(.07,.13),H*rng.uniform(.05,.12),H*rng.uniform(.0,.05),rng.uniform(4,6)*S,(.23,.29,.11),dk*rng.uniform(.8,1.2))
            if rng.random()<.72:# 芦花
                sg=np.sign(lean) or 1
                for q in range(46):
                    a=rng.random();x=px[-1]+sg*a*a*20*S+rng.normal(0,1)*7*S*(1-a*.5)*(a+.15);y=py[-1]-a*H*.10;e=(int(x+sg*rng.uniform(3,9)*S),int(y+rng.uniform(0,7)*S));cv2.line(rgb,(int(x),int(y)),e,(np.array((.46,.37,.27))*dk*rng.uniform(.8,1.3)).tolist(),3);cv2.line(al,(int(x),int(y)),e,1.,3)
        else:
            h=H*rng.uniform(.62,.80);s=np.linspace(0,1,14);sg=rng.choice([-1,1]);b=sg*W*rng.uniform(.03,.07);px=x0+b*s**2;py=H-1-h*s;cv(px,py,s,lambda q:(4-1.6*q)*S,np.array((.26,.30,.10))*dk*.8,np.array((.42,.40,.17))*dk,rgb,al)
            for j in range(3,10):
                if rng.random()<.62:leaf(rgb,al,px[j],py[j],rng.choice([-1,1]),W*rng.uniform(.07,.12),H*rng.uniform(.04,.09),H*rng.uniform(.03,.08),rng.uniform(4,6)*S,(.25,.32,.10),dk*rng.uniform(.8,1.2))
            L=H*rng.uniform(.13,.17);q=np.linspace(0,1,26);ex=px[-1]+sg*L*.75*np.sin(q*math.pi*.62);ey=py[-1]-L*.45*np.sin(q*math.pi)+L*.62*q**2# 沉甸甸垂下来的穗
            for a,x,y in zip(q,ex,ey):
                r=int((2.4+4.6*math.sin(math.pi*min(1,a*1.04+.05)))*S*.9)
                for z in range(3):cv2.circle(rgb,(int(x+rng.normal(0,1.6)*S),int(y+rng.normal(0,1.6)*S)),r,(np.array((.56,.43,.16))*dk*rng.uniform(.75,1.3)).tolist(),-1);cv2.circle(al,(int(x),int(y)),r,1.,-1)
    _,(iy,ix)=distance_transform_edt(al<.5,return_indices=True);rgb=rgb[iy,ix];rgb=cv2.resize(rgb,(512,512),interpolation=cv2.INTER_AREA);al=cv2.resize(al,(512,512),interpolation=cv2.INTER_AREA);m=al>.5;lin=np.clip(rgb,0,1)**2.2;print(k,(lin[m]).mean(0).round(4).tolist());out.append(np.dstack([rgb[...,::-1],al]))
b=(np.clip(np.hstack(out),0,1)*255).astype(np.uint8);a=cv2.imread(A+'crops.webp',cv2.IMREAD_UNCHANGED)
c=np.vstack([a,b]);cv2.imwrite(A+'tex2/crops2.webp',c,[cv2.IMWRITE_WEBP_QUALITY,101]);d=cv2.imread(A+'tex2/crops2.webp',cv2.IMREAD_UNCHANGED);print('上排与原图最大差',int(np.abs(d[:512].astype(int)-a.astype(int))[a[...,3]>0].max()))
w=b[...,3:]/255.;cv2.imwrite('/tmp/r/lm/crops2.png',(np.array([170,140,120])*(1-w)+b[...,:3]*w).astype(np.uint8))
