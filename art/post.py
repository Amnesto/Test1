"""后期：程序化天空 + 空气透视 + 光束/辉光 + 油画滤镜 + 调色"""
import numpy as np, OpenEXR, json, cv2, sys
from noise2 import fbm
def load(p):
    f=OpenEXR.File(p+'.exr',separate_channels=True).parts; ch={}
    for q in f: ch.update({k:v.pixels for k,v in q.channels.items()})
    pre=[k for k in ch if 'Combined' in k]; c=lambda x:next(ch[k] for k in pre if k.endswith('.'+x))
    a=np.stack([c('R'),c('G'),c('B'),c('A')],-1).astype(np.float32); m=next(ch[k] for k in ch if 'Mist' in k).astype(np.float32); return a,m
def hx(c): return np.array([((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5)],np.float32)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def kuwa(img,r=5,q=6):
    k=2*r+1; y,x=np.mgrid[-r:r+1,-r:r+1].astype(np.float32); an=np.arctan2(y,x); rr=np.hypot(x,y); g=np.exp(-rr**2/(2*(r*.45)**2))*(rr<=r+.3)
    num=0;den=0
    for i in range(8):
        d=np.abs((an-i*np.pi/4+np.pi)%(2*np.pi)-np.pi); w=g*np.clip(1-d/(np.pi/4),0,1); w[r,r]=g[r,r]/8; w=(w/w.sum()).astype(np.float32)
        m=cv2.filter2D(img,-1,w); v=np.maximum(cv2.filter2D(img*img,-1,w)-m*m,0).sum(2); a=1/(1+(v*900)**(q/2)); num=num+m*a[...,None]; den=den+a[...,None]
    return num/den
def puffs(im,J,dep,al,R,f,cam,sun,F,fcf,gl,sc=1.):
    H,W=dep.shape; D=np.where(al>.5,dep,1e6); L=[]; rn=np.random.default_rng(5); sv=R.T@sun; sl=np.array([sv[0],-sv[1]]); sl=sl/(np.linalg.norm(sl)+1e-6)
    for q in J['puffs']:
        v=R.T@(np.array(q[1:4])-cam); 
        if v[2]>-.6: continue
        L.append((-v[2],v,q,rn.random()*400))
    for z,v,q,sd in sorted(L,key=lambda t:-t[0]):
        S=J['smk'][q[0]]; cx=W/2+v[0]/z*f; cy=H/2-v[1]/z*f; rx=q[4]/z*f*1.25; ry=q[5]/z*f*1.25
        x0,x1=int(max(cx-rx,0)),int(min(cx+rx,W)); y0,y1=int(max(cy-ry,0)),int(min(cy+ry,H))
        if x1-x0<2 or y1-y0<2: continue
        n=(x1-x0)*(y1-y0); st=max(1,int((n/90000)**.5)); xs=np.arange(x0,x1+st,st); ys=np.arange(y0,y1+st,st); U,Vv=np.meshgrid((xs-cx)/rx,(ys-cy)/ry); asp=ry/rx; k=S['k']
        def dn(u,w):
            uu=u*k+sd; ww=w*k*asp+sd*.7
            if S['fire']: ww=ww*.55+2; 
            a=fbm(uu,ww,3,s=60); b=fbm(uu+5,ww+8,3,s=70); nz=fbm(uu+a*1.3,ww+b*1.3,6,s=80,g=.55); r=np.hypot(u,w)
            if S['fire']: r=np.hypot(u*(1.15+.9*np.clip(-w,-.6,1)),w); 
            return nz+(1-r)*.75-.62-.8*np.clip(r-.8,0,1)
        g=dn(U,Vv); g2=dn(U+sl[0]*.16,Vv+sl[1]*.16); A=ss(0,S['soft'],g)*S['a']*q[6]; lt=np.clip(.5+(g-g2)*2.6-ss(.2,.75,g)*.18,0,1.1)
        up=lambda t:cv2.resize(t.astype(np.float32),((len(xs))*st,(len(ys))*st),interpolation=cv2.INTER_CUBIC if st>1 else 0)[:y1-y0,:x1-x0]
        A=np.clip(up(A),0,1); lt=up(lt); G=up(g); m=(slice(y0,y1),slice(x0,x1)); rr=max(q[4],q[5])*.8; A=A*np.clip((D[m]-(z-rr*.55))/rr,0,1)
        ff=1-np.exp(-(z/F['L'])**F.get('p',1)); fc=fcf[m]
        if S['fire']:
            h=np.clip(G*2.2,0,1)[...,None]; c=(np.array([1.,.10,.01])*(1-h)+np.array([1.,.62,.16])*h)*S['e']*(0.35+1.6*h); im[m]=im[m]*(1-A[...,None]*.7)+c*A[...,None]*(1-ff*.5); continue
        c=np.array(S['sh'])*(1-lt[...,None])+np.array(S['col'])*lt[...,None]; dd=v/np.linalg.norm(v); ca=max(dd@sv,0); c=c+gl*(ca**6*S['rim']*(1-A*.7)[...,None])
        c=c*(1-ff)+fc*ff; im[m]=im[m]*(1-A[...,None])+c*A[...,None]
    return im
def finish(name,o,out,src='/tmp/r'):
    a,mist=load(f'{src}/{name}'); J=json.load(open(f'{src}/{name}.json')); H,W=mist.shape; R=np.array(J['R']); f=J['lens']/36*W
    X,Y=np.meshgrid(np.arange(W)+.5-W/2,H/2-np.arange(H)-.5); d=np.stack([X,Y,-f*np.ones_like(X)],-1)@R.T; d/=np.linalg.norm(d,axis=-1,keepdims=True); d=d.astype(np.float32)
    sun=np.array(o['sun'],float); sun/=np.linalg.norm(sun); cs=np.clip(d@sun,0,1); el=np.clip(d[...,2],0,1)
    S=o['sky']; t=el**S.get('p',.55); sky=hx(S['hor'])*(1-t[...,None])+hx(S['zen'])*t[...,None]; sky=sky*S.get('k',1)
    gl=hx(S['glow'])*S.get('gk',1); sky=sky+gl*(cs**S.get('g1',12))[...,None]*.6+gl*(cs**S.get('g2',90))[...,None]*1.2
    if S.get('disc'): sky=sky+hx('#fff2d8')*(ss(S.get('dr',.99965),1,cs)*S['disc'])[...,None]
    for L in S.get('clouds',[]):
        h=np.maximum(d[...,2],.0)+L.get('hb',.05); px=d[...,0]/h*L['s']+L.get('ox',0); py=d[...,1]/h*L['s']*L.get('st',1)+L.get('oy',0)
        w1=fbm(px*.7,py*.7,3,s=L.get('seed',0)+40); w2=fbm(px*.7+9,py*.7+3,3,s=L.get('seed',0)+50); px=px+w1*L.get('w',1.1); py=py+w2*L.get('w',1.1)
        c=fbm(px,py,7,s=L.get('seed',0),g=.52); e=L.get('de',.16); c2=fbm(px+sun[0]*e,py+sun[1]*e,5,s=L.get('seed',0),g=.52)
        D=ss(L['t'],L['t']+L.get('soft',.2),c)*L.get('a',1); lt=np.clip((c-c2)*5+.42-ss(L['t']+.1,L['t']+.42,c)*.35,0,1.2)
        col=hx(L['sh'])*(1-lt[...,None])+hx(L['li'])*lt[...,None]*L.get('lk',1.3); col=col+gl*((cs**7)*(1-D)*L.get('rim',1.6)+(cs**14)*.35)[...,None]
        fade=ss(.0,L.get('hz',.12),d[...,2]); D=D*(fade*.75+.25); sky=sky*(1-D[...,None])+col*D[...,None]
    F=o['fog']; z0=J['mist'][0]; dep=z0+mist*J['mist'][1]; 
    def fogk(D):
        dz=np.where(np.abs(d[...,2]*D)<1e-3,1e-3,d[...,2]*D)/F.get('H',60); return (1-np.exp(-(D/F['L'])**F.get('p',1)*np.clip((1-np.exp(-np.clip(dz,-20,20)))/dz,0,F.get('mx',2.2))))*F.get('a',1)
    K3=np.ones((3,3),np.uint8); lo=cv2.erode(mist,K3); hi_=cv2.dilate(mist,K3); w_=np.clip((mist-lo)/np.maximum(hi_-lo,1e-5),0,1); fa=fogk(z0+lo*J['mist'][1])*(1-w_)+fogk(z0+hi_*J['mist'][1])*w_
    fc=hx(F['c'])+hx(F['s'])*(cs**F.get('n',5))[...,None]*F.get('sk',1)
    al=np.clip(a[...,3:],0,1); rgb=a[...,:3]*o.get('exp',1); fa=np.clip(fa,0,1)[...,None]
    im=rgb*(1-fa)+fc*fa*al; base=sky
    hf=np.exp(-np.maximum(d[...,2],0)/F.get('sh',.05))[...,None]*F.get('sa',.85); base=base*(1-hf)+fc*hf; im=im+base*(1-al)
    if J.get('puffs'): im=puffs(im.astype(np.float32),J,dep,al[...,0],R,f,np.array(J['loc']),sun,F,fc,gl)
    # 光束
    v=R.T@sun; 
    if v[2]<0:
        sx=W/2+v[0]/-v[2]*f; sy=H/2-v[1]/-v[2]*f; K=o.get('rays',.35); 
        if K:
            q=cv2.resize(np.minimum(im,3)*(cs**6)[...,None]*(1-al*.85),(W//2,H//2)).astype(np.float32); acc=q.copy()
            for i in range(6):
                s=1+.5*2**-(i+0)*.9; M=np.float32([[s,0,(1-s)*sx/2],[0,s,(1-s)*sy/2]]); acc=(acc+cv2.warpAffine(acc,M,(W//2,H//2),borderMode=cv2.BORDER_REPLICATE))/2
            im=im+cv2.resize(acc,(W,H))*K
    hi=np.minimum(np.maximum(im-o.get('bt',.9),0),6).astype(np.float32); 
    for s,k in((W/300,.35),(W/90,.25),(W/28,.18)): im=im+cv2.GaussianBlur(hi,(0,0),s)*k*o.get('bloom',1)
    im=im*o.get('ev',1); im=np.clip((im*(2.51*im+.03))/(im*(2.43*im+.59)+.14),0,1)**(1/2.2)
    g=o.get('grade',{}); lum=(im@np.array([.3,.59,.11]))[...,None]; im=lum+(im-lum)*g.get('sat',.9); sh=np.array(g.get('sh',(0,0,0))); li=np.array(g.get('li',(0,0,0))); im=im+sh*(1-lum)**2+li*lum**2
    c=g.get('con',.25); im=np.clip(im,0,1); im=im*(1-c)+ss(0,1,im)*c; im=im.astype(np.float32)
    r=max(2,round(W*o.get('brush',.0019))); pk=kuwa(im,r); im=im*(1-o.get('paint',.75))+pk*o.get('paint',.75)
    bl=cv2.GaussianBlur(im,(0,0),W/900); im=im+(im-bl)*o.get('sharp',.55)
    xx,yy=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H)); vg=1-o.get('vig',.38)*ss(.55,1.5,np.hypot(xx,yy*.85)); im=im*vg[...,None]
    rn=np.random.default_rng(1); gn=cv2.GaussianBlur(rn.normal(0,1,(H,W)).astype(np.float32),(0,0),.8)*.016; cv=(fbm(X*.35*1600/W,Y*.05*1600/W,2,s=9)+fbm(X*.05*1600/W,Y*.35*1600/W,2,s=5)-1)*.016
    im=np.clip(im+(gn+cv)[...,None],0,1); cv2.imwrite(out,(im[...,::-1]*255+.5).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88] if out.endswith('jpg') else []); print('post',out,im.shape)
