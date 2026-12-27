"""第八批：1805 年海上的人。sm_jack 戴圆帽穿短外衣的水手，sm_tar 包头巾穿衬衫、卷起袖子的炮手，
sm_mar 皇家海军陆战队（圆帽红衣蓝翻边），sm_fus 随船的法国战列步兵（双角帽、白翻领），sm_sp 随船的西班牙步兵（白衣红翻边），sm_off 军官。
水手那时没有制服，衣料由船上发卖：蓝短衣、格子衬衫、白或条纹宽裤、黑领巾。"""
import numpy as np,math
from man import *
from era import *
from eracfg5 import C_
from eracfg import skinhex
HAT9={'tarp','kerch'}
import eracfg5 as C5; C5.HATD5.update({'tarp':(.15,.15),'kerch':(.13,.12)})
def hat9(k,c):
    P=[]
    if k=='tarp': # 上了漆的圆帽：直筒高顶，窄檐两侧微卷
        P+=dome('hat',[(.096,-.036),(.101,-.036),(.103,-.010),(.101,.040),(.101,.090),(.100,.112),(.092,.119),(.05,.121),(0,.121)],26)
        def fn(u,v):
            a=u*2*math.pi-math.pi; s=abs(math.sin(a)); r=.100+.058*v*(1-.16*s); return (math.sin(a)*r*.94,-.030-.004*v+.026*v*v*s*s-.008*v*(1-s),math.cos(a)*r*1.10)
        P+=sheet('brim',fn,36,4,'hat',(.0,.90,.33,.10),hd_,T=pl)
    elif k=='kerch': # 头巾：裹住头顶，脑后打结
        P+=dome('hat',[(.094,-.020),(.100,-.021),(.1035,-.004),(.103,.030),(.094,.070),(.070,.098),(.036,.110),(0,.112)],26)
        P+=plume([(.012,-.010,-.112),(.030,-.045,-.126),(.040,-.105,-.128)],[(.012,.005),(.016,.004),(.010,.002)],'knot',(.35,.93,.15,.07),6)+plume([(-.006,-.010,-.112),(-.020,-.040,-.128),(-.030,-.085,-.134)],[(.012,.005),(.015,.004),(.008,.002)],'knot',(.55,.93,.15,.07),6)
    return P
def west(C,PC):
    import eracfg2 as E; u,U_=E.u,E.U_
    b=C_(U_,hair='#4a3220',mud=.25,neck='skin',pipe='#26344f',wbelt=None,skirt=None,queue=0,notail=1)
    BL='#26344f'; TR=['#ddd8c8','#d6cdb6','#cfc7b0','#8f97a2','#3a4a66']
    W={}
    W['sm_jack']=u(b,BL,'#ddd8c8','tarp','staff',hatc='#151416',ker7='#17171c',pipe='#c9c7bf',button='#c9c7bf',skirt=(.86,0,.04),dye=([BL,'#2b3a5a','#22304a','#7a2a24','#3a3f4c'],TR))
    W['sm_tar']=u(b,'#dcd8cc','#d6cdb6','kerch','staff',hatc='#7a2a22',ker7='#17171c',shirt9=1,pipe='#dcd8cc',button='#dcd8cc',dye=(['#e0dccf','#cdd3d8','#d8cfb6','#c9b9b2','#a9b6c6'],TR))
    for k in W: W[k]={a:v for a,v in W[k].items() if v is not None or a=='skirt'}
    C.update(W)
def cfg(CFG):
    """滑铁卢那一套裁剪的改版：同样的上衣，换帽子和颜色"""
    CFG.update(
     sm_mar=dict(type='br',coat='#8a1f1a',lapel='#8a1f1a',pipe='#cfc9b8',cuff='#24366b',collar='#24366b',strap='#24366b',turn='#cfc9b8',trou='#d8d2c2',belts='#d8d2c2',nokit=1,hat='tarp',hatc='#131214',hatb='#d8d4c8',plume='#d8d4c8',hair='#5b3f26',mud=.2),
     sm_fus=dict(type='fr',coat='#1f2b49',lapel='#cfcabd',pipe='#8e2420',cuff='#8e2420',cpipe='#cfcabd',collar='#8e2420',strap='coat',turn='#cfcabd',trou='#cfc8b6',belts='#cfc8b6',nb=1,hat='bicorne',stache=1,mud=.2),
     sm_sp=dict(type='fr',coat='#d3cdbc',lapel='#9a2a26',pipe='#d3cdbc',cuff='#9a2a26',cpipe='#d3cdbc',collar='#9a2a26',strap='coat',turn='#9a2a26',trou='#d3cdbc',belts='#d8d2c2',nb=1,hat='bicorne',ckd='#a01e1e',hair='#241812',mud=.2),
     sm_off=dict(type='gen',coat='#1b2442',lapel='#1b2442',pipe='#b08a3a',cuff='#1b2442',cpipe='#b08a3a',collar='#1b2442',strap='#b08a3a',turn='#d8d2c2',trou='#d8d2c2',hat='bicorne',nogilt=1,epau='#c09a48',mud=.15))
def paint_(g,c):
    k=c['hat']
    if not(k in HAT9 or c.get('shirt9')): return
    mk,put,ed,cloth,hx,ss,fbm=[g[q] for q in('mk','put','ed','cloth','hx','ss','fbm')]; x,y,z,P,N_,H,ax,fr,mid,fine,big,xx,yy=[g[q] for q in('x','y','z','P','N','H','ax','fr','mid','fine','big','xx','yy')]; S1=lambda a:a[...,None]; hy=y-HC[1]; hz=z-HC[2]
    if k=='tarp':
        m=mk('hat','brim'); put(m,hx(c.get('hatc','#151416'))*S1(1+.35*mid+.2*fine),1.,rough=.42,metal=0); H+=mk('hat')*(mid*3); put(mk('hat'),hx(c.get('hatb','#0b0a0b')),ed(np.abs(hy+.012)-.013,.002),rough=.7,h=1.2)
        if c.get('hatb'): r=np.hypot(hz-.02,hy-.02); put(mk('hat')&(x>.05),hx('#0b0a0b'),ed(r-.020,.002),h=1.5); put(mk('hat')&(x>.05),hx('#c9c7bf'),ed(r-.006,.002),rough=.35,metal=1.)
    if k=='kerch':
        m=mk('hat','knot'); f=np.sin(np.arctan2(x,hz)*9+6*(fbm(x*8,y*8,3,s=71)-.5)*2+hy*60); put(m,cloth(c['hatc'])*S1(1+.14*f),1.,rough=.95,metal=0); H+=m*f*2.2; put(m,hx('#e0dccf'),ed(np.hypot(((xx/.02+.5*(np.floor(yy/.02)%2))%1-.5)*.02,((yy/.02)%1-.5)*.02)-.0024,.001)*.85,rough=.9)
    if c.get('shirt9'):
        A_=mk('torso','armL','armR','collar'); q=np.clip(ed(np.abs(((xx/.011)%1)-.5)*.011-.0014,.0010)+ed(np.abs(((yy/.011)%1)-.5)*.011-.0014,.0010),0,1); C=g['C']; sh=A_&(y>.93); C[:]=np.where(S1(sh),C*S1(1-.24*q),C)
        # 袖子卷到肘上
        for s,sx in(('L',1),('R',-1)):
            e=RJ[BI['farm'+s]]; w=RJ[BI['hand'+s]]; d=w-e; L=np.linalg.norm(d); t=((x-e[0])*d[0]+(y-e[1])*d[1]+(z-e[2])*d[2])/L/L; m=mk('arm'+s)&(t>-.02); put(m,hx(skinhex('#8a5a40'))*S1(1+.06*mid),1.,rough=.62,metal=0); H[:]=np.where(m,0,H); put(mk('arm'+s),hx('#c9c3b2'),ed(np.abs(t+.06)-.055,.012),rough=.95,h=3.)
