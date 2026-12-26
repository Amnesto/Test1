"""1879 近卫、1899 英军（卡其）、克里米亚战争的英军与俄军：配置与专用上色"""
import numpy as np
from man import *
KH='#a08a5c'; KD='#94804f'
def apply(C,G):
    import eracfg2 as E; u,uh,U_,C_=E.u,E.uh,E.U_,E.C_
    def L(k,**q):
        for a,v in q.items():
            if v is None: C[k].pop(a,None)
            else: C[k][a]=v
    for k in('bx_inf','bx_high'): L(k,arm='martini')                                                   # 马提尼-亨利是压杆起落式，没有枪栓
    bx=C_(U_,hair='#6b4a2a',pipe='#d8d4c8',button='#c2a23f')
    N={}
    # ---- 1879 近卫：全年在本土，按本土野战装：熊皮帽、红上衣蓝领蓝袖口、白牛皮 1871 式背负具 ----
    N['bx_gd']=u(bx,'#a8281f','#1f2438','bear','martini',sset='rif',foot='gun',kit=1,plume='#d8d4c8',cuff='#1f2a4a',collar='#1f2a4a',wbelt='#e4dfd2',pouches='#e4dfd2',gaits='#17130f',stripe='#a8281f',skirt=(.74,0,.05),p71=1,gcuff=1,belts=None)
    # ---- 1899 英军：卡其斜纹布、罩布的盔、绑腿、斯莱德-华莱士皮具、李-梅特福弹仓步枪 ----
    bw=C_(U_,hair='#6b4a2a',pipe=KH,button='#8a6a35',mud=.8); sw=dict(sset='rif',foot='gun',kit=1,kitc='#8a7450',hatc='#a8925f',nobadge=1,p71=1,brace='#8a6f4a',belts=None,wbelt='#8a6f4a',pouches='#7d6340',pock=1,putt='#8f7b50',skirt=(.78,0,.05))
    N['bw_inf']=u(bw,KH,KH,'pith','lee',roll19=1,rollc='#77715f',**sw)
    N['bw_gd']=u(bw,KH,KH,'pith','lee',flash=('#a8281f','#24407c'),**sw)
    N['bw_high']=u(bw,KH,KH,'pith','lee',kilt=1,apron='#a08a5c',flash=('#24407c','#2c5a3a'),roll19=1,rollc='#77715f',**{**sw,'putt':None,'skirt':None})
    N['bw_rif']=u(C_(bw,button='#17130f'),KH,KH,'pith','lee',flash=('#17130f','#2c4a34'),**{**sw,'brace':'#1c1815','wbelt':'#1c1815','pouches':'#1c1815'})
    cv=dict(hatc='#a8925f',nobadge=1,wbelt='#6b4a2c',pock=1,putt='#8f7b50',shab='#6b5a3c',lace='#6b5a3c',skirt=(.80,.10,.14),kitc='#8a7450')
    N['bw_lan']=uh(bw,KH,'#a08a62','pith','mlance',penn=('#a8281f','#e0dccf'),horse='#5b2f16',**cv)
    N['bw_drag']=uh(bw,KH,'#a08a62','pith','sword',horse='#4a2412',flash=('#c2a23f','#a8281f'),**cv)
    N['bw_art']=u(bw,KH,KH,'pith','staff',hatc='#a8925f',nobadge=1,pock=1,putt='#8f7b50',wbelt='#6b4a2c',skirt=(.78,0,.05),flash=('#1f2a4a','#a8281f'))
    N['bw_gen']=uh(bw,KH,'#a08a62','pith','sword',jack=1,horse='#c9c2ae',grey=1,**{**cv,'putt':None,'wbelt':'#5b3a20'},crossb='#5b3a20',tabs='#a8281f')
    # ---- 1854 英军：短燕尾红上衣、胸前白绦扣襻、直筒军帽；高地团羽毛高帽加格呢裙 ----
    bc=C_(U_,hair='#5b3f26',pipe='#d8d4c8',button='#b9b4a6',mud=.7,wbelt='#e4dfd2'); RED='#9a2a20'; TAIL=(.70,2.05,.10)
    N['bc_line']=u(bc,RED,'#3c404c','albert','rifle',cuff='#c2a23f',collar='#c2a23f',belts='#e4dfd2',nb=2,stripe='#a8281f',loops='#d8d4c8',epau='#d8d4c8',skirt=TAIL,kitc='#5b6a7a',roll19=1,rollc='#7c7a72')
    N['bc_gd']=u(bc,RED,'#3c404c','bear','rifle',plume='#d8d4c8',cuff='#1f2a4a',collar='#1f2a4a',belts='#e4dfd2',nb=2,stripe='#a8281f',loops='#d8d4c8',epau='#d8d4c8',skirt=TAIL,kitc='#5b6a7a')
    N['bc_high']=u(bc,RED,RED,'bear','rifle',dice=1,plume='#d8d4c8',cuff='#c2a23f',collar='#c2a23f',belts='#e4dfd2',nb=2,loops='#d8d4c8',epau='#d8d4c8',kilt=1,skirt=None,kitc='#5b6a7a',hair='#7a4a26')
    N['bc_rif']=u(C_(bc,button='#17130f',wbelt='#17130f',pipe='#0f1512'),'#1f2d26','#22282a','albert','rifle',pomc='#17130f',cuff='#1f2d26',collar='#1f2d26',belts='#17130f',nb=1,loops='#0c100e',skirt=TAIL,kitc='#17130f',badge='#8f8c84')
    N['bc_hvy']=uh(C_(bc,button='#c2a23f'),RED,'#2c3140','helm','sword',helmc='#b8923f',plume=None,nomane=1,cuff='#24407c',collar='#24407c',stripe='#c2a23f',glove='white',belts='#e4dfd2',nb=1,shab='#24407c',lace='#c2a23f',horse='#3a1f12',skirt=(.82,1.7,.10))
    N['bc_lan']=uh(bc,'#1f2a4a','#4a5060','czap','mlance',cover=1,plume=None,hatc='#121214',czc='#17171a',plast='#d8d4c8',cuff='#d8d4c8',collar='#d8d4c8',stripe='#d8d4c8',glove='white',shab='#1f2a4a',lace='#d8d4c8',horse='#5b2f16',penn=('#a8281f','#e0dccf'),skirt=(.84,.02,.10))
    N['bc_hus']=uh(C_(bc,button='#c2a23f'),'#1f2a4a','#7a1f2a','kolpak','sword',furc='#2a1a12',bagc='#8a1f2e',plume='#d8d4c8',hus=1,braid19='#c2a23f',cuff='#1f2a4a',collar='#1f2a44',stripe='#c2a23f',shab='#8a1f2e',lace='#c2a23f',horse='#5b2f16',skirt=(.90,.02,.10))
    N['bc_art']=u(C_(bc,button='#c2a23f'),'#1f2a4a','#3c404c','albert','staff',pomc='#d8d4c8',cuff='#a8281f',collar='#a8281f',stripe='#a8281f',loops='#c2a23f',belts='#e4dfd2',nb=1,skirt=TAIL)
    N['bc_gen']=uh(bc,'#1f2740','#1f2740','bicorne19','sword',plume='#d8d4c8',dbl=1,gild=1,cuff='#1f2740',collar='#a8281f',stripe='#a8281f',shab='#1f2740',lace='#c2a23f',horse='#5b2f16',skirt=(.60,.40,.26))
    # ---- 1854 俄军：灰褐色长大衣、无檐便帽；1844 式皮盔；顿河哥萨克 ----
    rs=C_(U_,hair='#7a5a34',pipe='#a8281f',button='#b08a3a',mud=.9,wbelt='#e4dfd2',boot=1,bootl=1); GC='#85786a'; LG=(.46,.10,.16)
    N['rs_line']=u(rs,GC,'#2c3a30','fcap','rifle',hatc='#24352c',hatb='#a8281f',patch='#a8281f',strap2='#a8281f',belts='#e4dfd2',nb=2,skirt=LG,pack='fr',pipe=None,kitc='#8a7a5a',stache=1)
    N['rs_jag']=u(rs,GC,'#2c3a30','fcap','rifle',hatc='#24352c',hatb='#2f4a7a',patch='#2f4a7a',strap2='#c2a23f',belts='#17130f',nb=2,wbelt='#17130f',skirt=LG,pipe=None,kitc='#8a7a5a',stache=1)
    N['rs_sht']=u(rs,'#22352b','#5b5e60','pickel','rifle',cuff='#22352b',collar='#22352b',strap2='#22352b',belts='#17130f',nb=1,wbelt='#17130f',skirt=(.68,1.9,.12),pipe='#a8281f',pack='fr',stache=1)
    N['rs_gd']=u(rs,'#22352b','#22352b','pickelp','rifle',plume='#17171a',cuff='#a8281f',collar='#a8281f',strap2='#a8281f',belts='#e4dfd2',nb=2,skirt=(.68,1.9,.12),pipe='#a8281f',plast='#a8281f',pack='fr',stache=1)
    N['rs_cos']=uh(rs,'#24304f','#24304f','furcap','mlance',furc='#17120f',hatc='#a8281f',penn=None,cuff='#24304f',collar='#24304f',stripe='#a8281f',shab='#24304f',lace='#a8281f',horse='#6b4a2a',wbelt='#17130f',skirt=(.56,.30,.26),beard=1,pipe='#a8281f')
    N['rs_hus']=uh(rs,'#22402f','#8e2420','shako66','sword',hatc='#17171a',hus=1,braid19='#c2a23f',cuff='#22402f',collar='#22402f',stripe='#c2a23f',shab='#22402f',lace='#c2a23f',horse='#4a2412',skirt=(.90,.02,.10),stache=1)
    N['rs_art']=u(rs,GC,'#2c3a30','fcap','staff',hatc='#24352c',hatb='#17171a',patch='#17171a',strap2='#a8281f',belts=None,skirt=LG,pipe=None)
    N['rs_gen']=uh(rs,'#22352b','#22352b','jcap','sword',hatc='#d8d4c8',hatb='#a8281f',dbl=1,gild=1,epau='#c2a23f',cuff='#22352b',collar='#a8281f',stripe='#a8281f',shab='#22352b',lace='#c2a23f',horse='#c9c2ae',grey=1,skirt=(.62,.34,.26),stache=1)
    for k,c in N.items():
        for a in('lapel','pipe'):
            if c.get(a,0) is None: c[a]=c['coat']
        for a in('penn','belts','putt','skirt'):
            if c.get(a,0) is None: c.pop(a,None)
        c['type']='c19'
    C.update(N); G['NEW4']=list(N)
def wrapleg(A):
    """打绑腿的小腿收紧成腿形，上口留一圈裤腿堆出来的鼓包"""
    for p in A:
        if p.name not in('legL','legR'): continue
        s=p.name[-1]; k=RJ[BI['shin'+s]]; a=RJ[BI['foot'+s]]; d=(a-k)/np.linalg.norm(a-k); V=p.V.copy(); y=V[:,1]; t=(V-k)@d; ax=k+t[:,None]*d; ax[:,2]-=.012*np.exp(-((y-.30)/.09)**2); r=V-ax; r-=(r@d)[:,None]*d; rl=np.linalg.norm(r,axis=1)
        tg=.044+.019*np.exp(-((y-.315)/.085)**2)+.006*np.clip((.14-y)/.06,0,1); w=np.clip((.440-y)/.045,0,1); w=w*w*(3-2*w); f=np.minimum(1,tg/np.maximum(rl,1e-4)); V-=r*((1-f)*w)[:,None]; p.V=V
def gear4_(g,c):
    mk,put,ed,cloth,hx,ss,dots,seg,fbm=[g[k] for k in('mk','put','ed','cloth','hx','ss','dots','seg','fbm')]; x,y,z,P,N,H,ax,fr,mid,fine,xx,yy=[g[k] for k in('x','y','z','P','N','H','ax','fr','mid','fine','xx','yy')]; S1=lambda a:a[...,None]; k=c['hat']
    hy=y-HC[1]; hz=z-HC[2]; fz=hz>0; ht=mk('hat'); ah=np.arctan2(x,hz); gold=hx('#b08a3a'); T=mk('torso'); bt=hx(c.get('button','#b08a3a')); felt=lambda col:hx(col)*S1(1+.30*fine+.25*mid)
    if k=='albert':
        put(ht,felt('#131214'),1.,rough=.84,metal=0); put(ht,hx('#0b0a0b'),ed(np.abs(hy+.026)-.008,.002)+ed(-(hy-.118),.002),rough=.38,metal=0,h=1.); put(mk('visor','tail2'),hx('#0b0a0b'),1.,rough=.28,metal=0)
        r=np.hypot(x,hy-.052); a_=np.arctan2(x,hy-.052); st=r-.030*(1-.24*np.abs(np.sin(a_*4))); bg=hx(c.get('badge','#b8923f')); put(ht&fz,bg,ed(st,.002),rough=.33,metal=1.,h=2.6); put(ht&fz,bg*.45,ed(np.abs(r-.013)-.0016,.001),h=-1.)
        pm=mk('pom'); pc=c.get('pomc'); q=fbm(xx*600,yy*600,3,s=93)-.5; put(pm,hx(pc or '#d8d4c8')*S1(1+.5*q),1.,rough=.97,metal=0); H[:]=H+pm*q*7
        if not pc: put(pm,hx('#a8281f')*S1(1+.5*q),ed(hy-.134,.004),rough=.97)          # 线列营：上白下红
    if k=='fcap':
        put(ht,cloth(c['hatc']),1.,rough=.93,metal=0); put(ht,cloth(c['hatb']),ed(np.abs(hy+.013)-.016,.0015),rough=.92,h=.8); put(ht,hx('#a8281f'),ed(np.abs(hy-.040)-.0016,.001),h=.5); put(ht,hx('#c9b88a'),ed(np.maximum(np.abs(np.abs(x)-.010)-.0022,np.abs(hy+.013)-.009),.0012)*fz,rough=.7)
    if k=='pith' and c.get('flash'):
        a,b=[cloth(q) for q in c['flash']]; q=np.maximum(np.abs(hz+.004)-.020,np.abs(hy-.046)-.020); s_=ht&(x>0); put(s_,a,ed(q,.0015),rough=.9,metal=0,h=1.); put(s_,b,ed(np.maximum(q,-(hz+.004)),.0015),rough=.9,metal=0)
    if k=='czap' and c.get('cover'): m=ht|mk('front'); put(m,hx('#121214')*S1(1+.35*mid+.25*fine),1.,rough=.36,metal=0); H[:]=H+m*(mid*5)                # 油布罩
    if c.get('loops'): # 胸前成对的绦带扣襻
        lp=hx(c['loops']); yy_=np.linspace(1.045,1.355,8); d=np.min([np.abs(np.maximum(np.abs(y-b)-.0052,ax-(.046+.026*float(ss(1.0,1.34,b)))))-.0021 for b in yy_],0); inn=T&fr&(y<1.385); put(inn,lp,ed(d,.0012),rough=.8,h=1.2); put(inn,bt,ed(dots(x,y,[(0,b) for b in yy_],.0085)-1,.15),rough=.35,metal=1.,h=2.2)
        if c.get('belts') and c.get('nb'): # 交叉带盖在扣襻上
            be=hx(c['belts'])*S1(1+.10*mid+.06*fine); nk,_=g['neckm'](T,x,y,z); B_=T&fr&~nk; e=seg(x,y,(-.105,1.41),(.150,1.0)); 
            if c['nb']>1: e=np.minimum(e,seg(x,y,(.105,1.41),(-.150,1.0)))
            put(B_,be*.55,ed(e-.0215,.0012)*(y>1.025)); put(B_,be,ed(e-.0195,.0012)*(y>1.025),rough=.7,h=2.6); put(B_,gold,ed(np.maximum(np.abs(x+.002)-.015,np.abs(y-1.222)-.019),.0015)*(c['nb']>1),rough=.35,metal=1.,h=3.)
    lg=mk('legL','legR')
    if c.get('kilt') and not c.get('skirt'): put(lg&(y>.90),cloth(c['coat']),1.,rough=.93,metal=0)
    if c.get('skirt') and c['skirt'][1]>1.2 and not c.get('kilt'): an=np.abs(np.arctan2(x,z+.006)); put((lg|T)&(y<.988)&(an<c['skirt'][1]+.05),cloth(c['trou']),1.,rough=.93,metal=0)          # 燕尾服前襟齐腰，底下是裤子
    if c.get('gcuff'): # 近卫袖口：白镶边与直排扣
        for s in 'LR': a=mk('arm'+s); el,wr=g['RJ'][g['BI']['farm'+s]],g['RJ'][g['BI']['hand'+s]]; Ln=np.linalg.norm(wr-el); u_=(wr-el)/Ln; lo=(P-el)@u_; put(a,hx('#d8d4c8'),ed(np.abs(lo-(Ln-.078))-.0024,.0012),h=1.); put(a,hx('#a8281f'),ed(np.maximum(np.abs(lo-(Ln-.045))-.030,np.abs(P[...,2]-wr[2]-.012)-.012),.0015),h=.8)
    if c.get('pock'): # 胸前两个贴袋
        nk,_=g['neckm'](T,x,y,z); F_=T&fr&~nk; qx=ax-.074; qy=y-1.205; b=np.maximum(np.abs(qx)-.034,np.abs(qy)-.044); dk=cloth(c['coat'])*.62; put(F_,cloth(c['coat'])*1.05,ed(b,.001)*.8,h=1.4); put(F_,dk,ed(np.abs(b)-.0011,.0009)); fl=.022-.012*np.clip(1-np.abs(qx)/.034,0,1); put(F_,dk,ed(np.maximum(np.abs(qy-fl)-.0012,np.abs(qx)-.034),.0009),h=-.6); put(F_,bt,ed(np.hypot(qx,qy-.018)-.0058,.0012),rough=.45,metal=.8,h=1.6)
    if c.get('putt'): # 绑腿：自踝至膝下一圈圈斜缠
        lg=mk('legL','legR','bootL','bootR'); a_=np.arctan2(x-np.sign(x)*.10,z)/(2*np.pi); w=(y*17.5+a_*np.sign(x))%1; m=lg&(y<.415)&(y>.088); put(m,cloth(c['putt'])*S1(.92+.16*w),1.,rough=.96,metal=0); put(m,hx(c['putt'])*.45,ed(np.minimum(w,1-w)-.055,.05),h=-2.); H[:]=H+m*w*2.2; put(lg,hx(c['putt'])*.6,ed(np.abs(y-.405)-.008,.002)); put(mk('shoeL','shoeR')|(mk('bootL','bootR')&(y<=.088)),hx('#4a3220')*S1(1+.4*mid),1.,rough=.62,metal=0)
    if c.get('apron'): # 裙前的卡其围罩
        kt=mk('kilt'); an=np.arctan2(ax,z); a_=cloth(c['apron']); put(kt,a_*S1(1+.10*mid),ed(an-1.45,.02),rough=.95,h=1.); put(kt,a_*.6,ed(np.abs(an-1.43)-.012,.008)); put(kt,a_*.72,ed(np.abs(np.maximum(np.abs(x)-.040,np.abs(y-.79)-.045))-.0014,.001)*(z>0))
    if c.get('patch') and not c.get('p71'): C_=mk('collar')|g['neckm'](T,x,y,z)[0]; put(C_&(z>.02),cloth(c['patch']),ed(ax-.050,.002),rough=.9,h=.6)
    if c.get('tabs'): C_=mk('collar')|g['neckm'](T,x,y,z)[0]; put(C_&(z>.02),cloth(c['tabs']),ed(np.abs(ax-.026)-.012,.002),rough=.9,h=.6)
    if c.get('crossb'): put(T,hx(c['crossb'])*S1(1+.2*mid),ed(np.where(fr,seg(x,y,(-.095,1.41),(.15,1.0)),seg(x,y,(-.085,1.42),(.15,1.0)))-.011,.0015)*(y>1.03),rough=.45,h=2.2)
