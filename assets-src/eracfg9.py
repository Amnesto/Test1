"""第九批：都铎英格兰 te（1492–1600）。
依据：George Gush《Renaissance Armies: The English》（myarmoury）整理的各郡号衣记录。
白衣红十字（1540 伦敦民团）、蓝罩衣双道白边配红帽（1560 年代兰开夏弓手）、淡蓝衣双道黄边白袜（1577 兰开夏）、
红衣（1585 伦敦）、红罩衣双道白边（1550 年代萨里半甲枪骑）、王室卫队红衣黑边、胸前金冠玫瑰、黑帽白羽。"""
import numpy as np
from man import *
from eracfg5 import C_
def west(G,C):
    B16=G['B16']; te=C_(B16,button='#8a7a5a',hair='#6b4a2c')
    C.update(
     te_bill=C_(te,coat='#d6d0be',trou='#7a2a22',cuff='#d6d0be',pipe='#a8281f',collar='#d6d0be',hat='sallet',arm='bill',puff=(.70,.030),hose='#7a2a22',foot='pike',sset='axe',sword=1,jskirt=1,skc='#d6d0be',cross='#a8281f'),
     te_bow=C_(te,coat='#2f4a78',trou='#8a7a5a',cuff='#2f4a78',pipe='#ddd6c4',collar='#2f4a78',hat='beret0',hatc='#9a2a22',arm='lbow',puff=(.70,.032),hose='#c9c0a8',foot='bow',sset='bow',sword=1,jskirt=1,skc='#2f4a78',quiver=2,guard=('#ddd6c4',2),hair='#7a5630'),
     te_pike=C_(te,coat='#96281f',trou='#96281f',cuff='#96281f',pipe='#ddd6c4',collar='#96281f',hat='morion',arm='pike',slash='#ddd6c4',puff=(.66,.050),hose='#d0c8b2',foot='pike',sset='pik',sword=1,cuir=1,tass=.70,paul=1),
     te_shot=C_(te,coat='#6b8aa6',trou='#6b8aa6',cuff='#6b8aa6',pipe='#c2a23f',collar='#6b8aa6',hat='morion',arm='match',puff=(.66,.034),hose='#d6d0be',foot='gun',flask=1,sword=1,jskirt=1,skc='#6b8aa6',guard=('#c2a23f',2),beard=1),
     te_yeo=C_(te,coat='#a8221c',trou='#c2a878',cuff='#a8221c',pipe='#c2a23f',collar='#a8221c',hat='beret',hatc='#17130f',plume='#ddd8cc',arm='halb',puff=(.66,.008),hose='#c9bfa6',foot='pike',sset='axe',sword=1,ruff=1,skirt=(.70,0,0),skc='#a8221c',guard=('#17130f',2,.066),rose=1,beard=1,hair='#5b3f26'),
     te_demi=C_(te,coat='#96281f',trou='#5b4a3a',cuff='#96281f',pipe='#ddd6c4',collar='#96281f',hat='pot',arm='lance',mount=1,mset='lan',cuir=1,tass=.60,paul=1,skirt=(.66,.40,.30),skc='#96281f',guard=('#ddd6c4',2),shab='#96281f',lace='#ddd6c4',horse='#4a2412',boot=1,glove='steel',plume='#a8281f'),
     te_bord=C_(te,coat='#cfc7b0',trou='#6b4a30',cuff='#8a7a5a',pipe='#5b4a30',collar='#8a7a5a',hat='sallet',arm='lance0',mount=1,mset='lan',jack=1,boot=1,skirt=(.72,.40,.30),skc='#cfc7b0',shab='#5b4a34',lace='#8a7a5a',horse='#6b3a1e',beard=1,hair='#7a5030'),
     te_art=C_(te,coat='#2f4a78',trou='#6b5a44',cuff='#2f4a78',pipe='#a8281f',collar='#2f4a78',hat='beret0',hatc='#241f1c',arm='staff',puff=(.66,.038),hose='#c9c0a8',jskirt=1,skc='#2f4a78',guard=('#a8281f',2)),
     te_gen=C_(te,coat='#1f1b1a',trou='#7a1f1c',cuff='#c2a23f',pipe='#c2a23f',collar='#1f1b1a',hat='beret',hatc='#17130f',plume='#ddd8cc',arm='sword',mount=1,cuir=1,gild=1,tass=.62,paul=1,ruff=1,skirt=(.64,.40,.32),skc='#7a1f1c',slash='#c2a23f',shab='#7a1f1c',lace='#c2a23f',horse='#d0ccc2',grey=1,boot=1,beard=1,hair='#8a4a2a',sash='#a8281f'))
def paint_(g,c):
    if not(c.get('guard') or c.get('rose')): return
    mk,put,ed,cloth,hx,dots=[g[q] for q in('mk','put','ed','cloth','hx','dots')]; x,y,z,P,N,H,ax,fr=[g[q] for q in('x','y','z','P','N','H','ax','fr')]
    T=mk('torso'); arm=bool(c.get('cuir'))
    if c.get('guard'):
        col,n=c['guard'][:2]; x0=c['guard'][2] if len(c['guard'])>2 else .016; w=.0085 if n==2 else .012; K=lambda d,s=1.:put(s_,cloth(col),ed(d,.0014),h=.9,rough=.9)
        s_=mk('skirt'); lo=(c.get('skirt') or (.80,))[0]
        for i in range(n): K(np.abs(y-lo-.016-i*.026)-w)
        if not arm: # 对襟两侧各一道，下摆上缘不画
            s_=T&fr&(y>.985)&(y<1.40)
            for i in range(1,n+1): K(np.abs(ax-x0-(i-1)*.024)-w*.85)
        for s in 'LR':
            e=RJ[BI['farm'+s]]; h=RJ[BI['hand'+s]]; d=h-e; L=np.linalg.norm(d); t=(P-e)@(d/L); s_=mk('arm'+s)
            for i in range(n): K(np.abs(t-(L-.036)+i*.024)-w*.85)
    if c.get('rose'): # 胸前背后：金冠下一朵红白玫瑰
        s_=T&(np.abs(N[...,2])>.35); Y=1.205; k_=1.28; r=np.hypot(x,y-Y)/k_; a=np.arctan2(x,y-Y); pt=np.abs(np.cos(a*2.5)); gold=hx('#c9a23c')
        put(s_,gold,ed(r-(.052+.010*pt),.0015),rough=.45,metal=.6,h=1.2); put(s_,hx('#b02a22'),ed(r-(.044+.010*pt),.0015),rough=.9,metal=0); put(s_,hx('#3f6b34'),ed(np.abs(np.cos(a*2.5+np.pi/2))*-.06+r*0+.052,.004)*ed(np.abs(r-.047)-.008,.002),rough=.9,metal=0)
        put(s_,hx('#e0dac8'),ed(r-(.024+.007*pt),.0015),rough=.9,metal=0); put(s_,gold,ed(r-.010,.0015),rough=.45,metal=.6)
        q=y-(Y+.086); put(s_,gold,ed(np.maximum(np.abs(q-.004)-.007,ax-.036),.0012),rough=.4,metal=.7,h=1.2); u=ax; put(s_,gold,ed(np.maximum(np.maximum(-q,q-.030-.012*np.cos(u*170)),ax-.034-.10*np.clip(q,0,1)),.0014)*(np.abs(np.cos(u*170))>.30),rough=.4,metal=.7,h=1.2)
