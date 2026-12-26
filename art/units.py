from lib import *
def feather(F,mat,base,top,r=.02): F.add(mat,cap(base,top,r,.006,(1,1.6,1)),.01)
def scutum(c,yaw=0,tilt=0,mat='shield_red',w=.36,h=.60):
    R=rot('z',yaw)@rot('x',tilt)
    def fn(u,v,off=0,k=1):
        a=u*2*np.pi; r=v; ex=2.6; cx=np.sign(np.cos(a))*abs(np.cos(a))**(2/ex)*w*r*k; cz=np.sign(np.sin(a))*abs(np.sin(a))**(2/ex)*h*r*k
        return R@V(cx,.16-1.15*cx*cx+off,cz)+A(c)
    P=[(mat,)+sheet(lambda u,v:fn(u,v),40,6),('wood',)+sheet(lambda u,v:fn(u,v,-.02),40,6)]
    P.append(('bronze',)+tube([fn(i/40,1) for i in range(41)],.013,6))
    P.append(('bronze',)+tube([R@V(0,.175,z)+A(c) for z in np.linspace(-.48,.48,9)],[.006,.018,.022,.03,.04,.03,.022,.018,.006],8))
    P.append(('bronze',)+lathe([(.115,0),(.11,.03),(.08,.075),(.03,.10),(0,.103)],18,R@V(0,.155,0)+A(c),R@rot('x',-90)))
    for s in(-1,1):  # 双翼闪电纹
        for q in(-1,1): P.append(('gold',)+tube([fn(0,0,.012)+R@V(s*x,-1.15*x*x,q*z) for x,z in((.05,.12),(.12,.24),(.11,.30),(.2,.42))],.009,5))
    return P
def spear(a,b,r=.013,head=.22,mat='wood',hm='steel',w=.03):
    a=A(a,float); b=A(b,float); d=nrm(b-a); u,_,_=basis(d); h=b-d*head
    return [(mat,)+rod(a,h,r,r*.8,7),(hm,h[None]*0+A([h-u*w*.35,h+d*head*.35-u*w,b,h+d*head*.35+u*w,h+u*w*.35]),[(0,1,2,3,4)]),(hm,)+rod(h-d*.09,h+d*.04,r*1.3,r*.8,7)]
def roman(p=0,officer=False,crest='crest_red',vox=.016,shield=True):
    K=[dict(fl=(-.16,.26),fr=(.15,-.22),pel=(0,0,.86),lean=(0,.12),hl=(-.20,.40,1.08),hr=(.34,.08,1.05)),
       dict(fl=(-.15,.30),fr=(.16,-.30),pel=(0,.02,.84),lean=(0,.16),hl=(-.18,.42,1.10),hr=(.38,-.12,1.62),er=(1,-.8,.2)),
       dict(fl=(-.13,.06),fr=(.14,-.06),pel=(0,0,.92),lean=(0,.04),hl=(-.22,.36,1.04),hr=(.34,.16,1.12)),
       dict(fl=(-.18,.34),fr=(.18,-.36),pel=(0,0,.80),lean=(0,.22),yaw=-.25,hl=(-.12,.46,1.12),hr=(.36,-.25,1.35),er=(1,-.9,.0))][p%4]
    j=joints(**K); F=Fig(); body(F,j,'tunic',fore='skin',leg='skin',boot='leather'); px,py,pz=j['pel']
    F.add('tunic',skirt(pz+.06,pz-.38,.16,.25,13,cx=px,cy=py),.03)
    F.add('mail',cap(j['pel']+V(0,0,-.13),j['wst'],.165,.15,(1,1.25,1)),.05).add('mail',cap(j['wst'],j['ch'],.15,.172,(1,1.25,1)),.06).add('mail',cap(j['sl'],j['sr'],.092),.05)
    for q in 'lr': F.add('mail',cap(j['s'+q],j['s'+q]*.55+j['e'+q]*.45,.082,.075),.04)
    F.add('leather',lambda P,c=j['wst']:np.maximum(cap(c-V(0,0,.05),c-V(0,0,.0),.168,.168,(1,1.25,1))(P),np.abs(P[:,2]-c[2]+.03)-.028),.0)
    h=j['hd']; F.add('bronze',above(h[2]+.015,ell(h+V(0,-.005,.02),(.105,.122,.125))),.0).add('bronze',lambda P,c=h:np.maximum(ell(c+V(0,-.03,.01),(.125,.165,.03))(P),P[:,1]-c[1]-.13),.01)
    for s in(-1,1): F.add('bronze',ell(h+V(s*.078,.045,-.045),(.016,.04,.065)),.01)
    F.add('bronze',cap(h+V(0,0,.14),h+V(0,0,.18),.018,.022),.01)
    if officer:
        F.add(crest,lambda P,c=h:np.maximum(np.abs(P[:,1]-c[1])-.028,np.abs(np.hypot(P[:,0]-c[0],(P[:,2]-c[2]-.02))-.20)-.055)*.8,.0); F.add('cloak',lambda P,c=j:np.maximum(np.maximum(np.abs(np.hypot(P[:,0]-c['ch'][0],(P[:,1]-c['ch'][1]+.02)/.8)-(.19+.22*np.clip(1.45-P[:,2],0,1)+.02*np.sin(np.arctan2(P[:,1],P[:,0])*14)*np.clip(1.4-P[:,2],0,1)))-.012,P[:,1]-c['ch'][1]+.04),np.maximum(P[:,2]-1.43,.42-P[:,2])),0)
    elif p%2==0:
        for s in(-.035,0,.035): feather(F,crest,h+V(s,0,.17),h+V(s*2.2,-.02,.50),.022)
    else: F.add(crest,cap(h+V(0,.02,.19),h+V(0,-.16,.17),.035,.03),.02).add(crest,cap(h+V(0,-.16,.17),h+V(0,-.24,-.05),.032,.012),.02)
    if shield:
        for m in scutum(j['hl']+V(.03,.05,-.10),yaw=[8,4,10,18][p%4],tilt=[-4,-8,0,-12][p%4]): F.m.append(m)
    a=j['hr']; d={0:V(.02,.35,1),1:V(-.06,1,.12),2:V(0,.05,1),3:V(-.1,1,.10)}[p%4]; d=nrm(d)
    if officer: F.mesh('steel',boxm(a+nrm(V(.1,.6,1))*.36,(.024,.005,.30),np.stack(basis(nrm(V(.1,.6,1))),1))); F.mesh('gold',rod(a-V(.01,.06,.1)*.7,a+V(.01,.06,.1)*.6,.02))
    else: F.mesh('wood',rod(a-d*.85,a+d*.55,.015)); F.mesh('wood',rod(a+d*.48,a+d*.62,.028,.028,6)); F.mesh('steel',rod(a+d*.6,a+d*1.25,.0065,.005,6)); F.mesh('steel',rod(a+d*1.22,a+d*1.34,.013,.001,6))
    return F.build(vox)
def signifer(vox=.016,eagle=False):
    j=joints(fl=(-.15,.22),fr=(.15,-.2),pel=(0,0,.88),lean=(0,.08),hl=(-.16,.34,1.18),hr=(.14,.36,1.42)); F=Fig(); body(F,j,'tunic'); F.add('tunic',skirt(.94,.5,.16,.25,13),.03)
    F.add('mail',cap(j['pel']+V(0,0,-.1),j['ch'],.165,.17,(1,1.25,1)),.05).add('mail',cap(j['sl'],j['sr'],.09),.05); h=j['hd']
    F.add('pelt',ell(h+V(0,-.0,.05),(.125,.16,.13)),.03).add('pelt',cap(h+V(0,.1,.09),h+V(0,.23,.05),.07,.045),.04).add('pelt',cap(h+V(0,-.1,0),j['pel']+V(0,-.2,-.1),.14,.17,(.6,1.6,1)),.06)
    for s in(-1,1): F.add('pelt',cap(h+V(s*.08,-.0,.15),h+V(s*.1,-.02,.21),.03,.012),.02).add('pelt',cap(j['s'+('l' if s<0 else 'r')],j['ch']+V(s*.08,.17,-.1),.07,.04),.04)
    x,y=.0,.36; F.mesh('wood',rod((x,y,.25),(x,y,3.0),.019)); G='gold'
    if eagle:
        z=3.12; F.mesh(G,boxm((x,y,3.0),(.10,.05,.035))); F.m+=Fig().add(G,cap((x,y,z),(x,y,z+.16),.045,.05),.03).add(G,ell((x,y+.05,z+.25),(.03,.045,.032)),.03).add(G,cap((x-.05,y,z+.12),(x-.24,y,z+.30),.055,.05,(1,2,1)),.03).add(G,cap((x+.05,y,z+.12),(x+.24,y,z+.30),.055,.05,(1,2,1)),.03).add(G,cap((x-.25,y,z+.32),(x-.22,y,z+.02),.055,.02,(1,2,1)),.03).add(G,cap((x+.25,y,z+.32),(x+.22,y,z+.02),.055,.02,(1,2,1)),.03).build(.010,(-.4,0,2.9),(.4,.8,3.7))
    else:
        for i,z in enumerate((2.75,2.5,2.25,2.0)): F.mesh(G,lathe([(0,.03),(.09,.02),(.105,0),(.09,-.02),(0,-.03)],18,(x,y+.03,z),rot('x',90)))
        F.mesh(G,spear((0,0,0),(0,0,.3))[1][1:]) if False else None; F.mesh(G,rod((x-.24,y,2.92),(x+.24,y,2.92),.014)); F.mesh('tunic',flagm((x-.2,y,2.9),.40,.34,1,wave=.05,drop=0)) if False else None
    return F.build(vox,hi=(1,1.1,2.2))
def punic(p=0,vox=.02):
    K=[dict(fl=(-.16,.26),fr=(.15,-.22),pel=(0,0,.86),lean=(0,.12),hl=(-.22,.36,1.12),hr=(.34,.02,1.22)),dict(fl=(-.15,.05),fr=(.15,-.05),hl=(-.24,.34,1.10),hr=(.34,.12,1.15))][p%2]
    j=joints(**K); F=Fig(); body(F,j,'linen_d'); F.add('linen_d',skirt(j['pel'][2]+.05,.5,.16,.24),.03).add('linen',cap(j['pel'],j['ch'],.165,.172,(1,1.25,1)),.05); h=j['hd']
    F.add('bronze',above(h[2]+.0,ell(h+V(0,-.005,.02),(.105,.122,.135))),0).add('bronze',cap(h+V(0,-.02,.13),h+V(0,.05,.21),.05,.02),.03)
    c=j['hl']+V(0,.08,-.05); F.mesh('shield_w',lathe([(0,.10),(.2,.085),(.36,.04),(.42,.0)],26,c,rot('x',-90))); F.mesh('bronze',lathe([(.40,.012),(.44,.0),(.40,-.02)],26,c,rot('x',-90)))
    a=j['hr']; d=nrm(V(0,.55 if p%2==0 else .04,1)); F.m+=spear(a-d*1.0,a+d*1.9); return F.build(vox)
def elephant(vox=.05,phase=0,crew=True):
    F=Fig(); m='elephant'; ln=lambda *a:F.add(m,*a)
    ln(ell((0,-.4,2.05),(.82,1.35,.86)),.3); ln(ell((0,.7,2.1),(.72,.85,.82)),.3); ln(ell((0,1.65,2.45),(.44,.52,.56)),.25); ln(ell((0,1.72,2.85),(.36,.36,.26)),.2)
    S=[(-.45,1.15 if phase==0 else .55,.0),(.45,.55 if phase==0 else 1.25,.25 if phase==0 else 0),(-.48,-1.45,.15 if phase==0 else 0),(.48,-.95 if phase==0 else -1.55,0)]
    for x,y,z in S:
        fr=y>0; hip=V(x,.75 if fr else -1.05,1.7); k=V(x,(hip[1]+y)/2+(.14 if fr else .05),.92+z*.6); ln(cap(hip,k,.38,.25),.2); ln(cap(k,(x,y,.2+z),.245,.235),.08); ln(cap((x,y,.22+z),(x,y+.04,.1+z),.25,.27),.05)
    tk=[V(0,2.02,2.4),V(0,2.35,2.0),V(0,2.5,1.45),V(0,2.72,1.05),V(0,3.05,1.1),V(.0,3.2,1.42)] if phase==0 else [V(0,2.02,2.4),V(0,2.45,2.35),V(0,2.85,2.62),V(0,3.0,3.1),V(0,2.85,3.5),V(0,2.95,3.75)]
    rr=[.25,.2,.16,.13,.10,.07]
    for i in range(5): ln(cap(tk[i],tk[i+1],rr[i],rr[i+1]),.08)
    for s in(-1,1):
        ln(lambda P,s=s:np.maximum(ell((s*.72,1.42,2.42),(.46,.10,.62),rot('z',s*-28))(P),-9),.05)
        T=[V(s*.24,1.95,2.12),V(s*.32,2.35,1.82),V(s*.36,2.78,1.78),V(s*.30,3.1,1.98)]
        for i in range(3): F.add('ivory',cap(T[i],T[i+1],[.075,.065,.05][i],[.065,.05,.012][i]),.02)
        F.add('dark',ell((s*.36,1.95,2.62),(.04,.04,.03)),.0)
    ln(cap((0,-1.7,2.4),(0,-1.85,1.4),.06,.03),.05)
    F.add('cloth_e',below(2.96,above(1.75,ell((0,-.25,2.08),(.92,1.05,.92)))),.0)
    F.add('bronze',above(2.72,ell((0,1.74,2.72),(.30,.40,.38))),0)
    P=F.build(vox,(-1.4,-2.2,-.05),(1.4,3.6,4.1))
    if crew:
        z=2.95
        for x,y,hx,hy in((0,.62,.72,.05),(0,-1.12,.72,.05),(-.70,-.25,.05,.88),(.70,-.25,.05,.88)): P.append(('wood_red',)+boxm((x,y,z+.42),(hx,hy,.42))); P.append(('gold',)+boxm((x,y,z+.86),(hx+.03,hy+.03,.03)))
        for x in(-.72,.72):
            for y in(.62,-.25,-1.12): P.append(('wood',)+rod((x,y,z-.1),(x,y,z+.95),.05))
            for y in(.2,-.7): P.append(('shield_w',)+lathe([(0,.08),(.2,.06),(.30,0)],18,(x*1.08,y,z+.45),rot('y',90 if x>0 else -90)))
        P+=move(punic(1,.03),rot('z',-15),(-.3,.15,z)); P+=move(punic(0,.03),rot('z',25),(.3,-.55,z))
        P+=move(rider_bare(.03),None,(0,1.15,1.33))
    return P
def rider_bare(vox=.03):
    j=ride(h=1.5,hr=(.35,.4,1.9),hl=(-.25,.3,1.7)); F=Fig(); body(F,j,'linen',leg='skin'); F.add('cloth_e',ell(j['hd']+V(0,0,.05),(.11,.12,.09)),.02); F.m+=spear((.35,.2,1.3),(.35,.75,2.6)); return F.build(vox,hi=(1,1.1,2.8))
def mongol(p=0,vox=.018,armored=False,lance=True):
    F=horse(['horse_bay','horse_dun','horse_grey','horse_black'][p%4],'hair_dark',['walk','stand','walk','gallop'][p%4],cloth='saddle_'+'rb'[p%2])
    K=[dict(hl=(-.12,.45,1.72),hr=(.32,.28,1.82)),dict(hl=(-.14,.42,1.70),hr=(.34,.20,1.72),yaw=.15,head=(1.5,0)),dict(hl=(-.12,.45,1.72),hr=(.34,.25,1.75),head=(-1.5,0)),dict(hl=(-.42,.55,2.05),hr=(.18,.12,2.05),lean=(0,.2),er=(1,-.7,.3))][p%4]
    j=ride(**K); body(F,j,'deel_'+'abc'[p%3],fore='deel_'+'abc'[p%3],leg='trouser',boot='leather',bulk=1.14); d='deel_'+'abc'[p%3]
    F.add(d,skirt(1.62,1.12,.19,.44,9,.03,flat=.95,cy=0),.04); h=j['hd']
    F.add('leather',lambda P,c=j['wst']:np.maximum(cap(c-V(0,0,.05),c,.185,.185,(1,1.25,1))(P),np.abs(P[:,2]-c[2]+.02)-.03),0)
    if armored or p%2==0:
        F.add('lamellar',cap(j['pel']+V(0,0,-.05),j['ch'],.178,.19,(1,1.25,1)),.05).add('lamellar',cap(j['sl'],j['sr'],.10),.05)
        for q in 'lr': F.add('lamellar',cap(j['s'+q],j['s'+q]*.4+j['e'+q]*.6,.10,.085),.04)
        F.add('steel',above(h[2]+.03,ell(h+V(0,0,.02),(.108,.125,.135))),0).add('steel',cap(h+V(0,0,.14),h+V(0,0,.24),.028,.008),.03).add('crest_red',cap(h+V(0,0,.24),h+V(0,-.07,.17),.03,.012),.02).add('fur',lambda P,c=h:np.abs(np.hypot(P[:,0]-c[0],(P[:,1]-c[1])*.88)-.108)*.5+np.maximum(np.abs(P[:,2]-c[2]-.045)-.02,0)-.022,.01).add('lamellar',lambda P,c=h:np.maximum(np.maximum(np.abs(np.hypot(P[:,0]-c[0],P[:,1]-c[1])-.125)-.012,P[:,1]-c[1]-.03),np.abs(P[:,2]-c[2]+.06)-.10),.0)
    else: F.add('fur',lambda P,c=h:np.abs(np.hypot(P[:,0]-c[0],(P[:,1]-c[1])*.88)-.11)*.6+np.maximum(np.abs(P[:,2]-c[2]-.05)-.03,0)-.03,.02).add(d,cap(h+V(0,0,.07),h+V(0,-.01,.20),.10,.02),.03)
    if p%4==3 or not lance: # 弓
        c=j['hl']; B=[c+V(0,.05,z)+V(0,-.42*(z/.62)**2+ (.10 if abs(z)>.55 else 0),0) for z in np.linspace(-.62,.62,13)]; F.mesh('wood',tube(B,[.008]+[.016]*11+[.008],6)); F.mesh('linen',rod(B[0],B[-1],.003,n=4))
    else:
        a=j['hr']; dd=nrm(V(.03,.12,1)); F.m+=spear(a-dd*.9,a+dd*2.0,.015,.26); F.add('crest_blk',cap(a+dd*1.68,a+dd*1.36+V(0,-.05,0),.028,.05),.02)
    F.add('leather',cap((.30,-.22,1.18),(.34,-.05,1.62),.06,.07),.02)
    for i in range(6): F.mesh('wood',rod((.33+.015*(i%3-1),-.07+.02*(i//3),1.6),(.35+.02*(i%3-1),-.02+.02*(i//3),1.80),.005,n=4))
    return F.build(vox,(-1,-1.9,-.02),(1,2.1,2.5))
def ashigaru(p=0,vox=.016,flag='flag_oda',gun=True):
    K=[dict(pel=(0,-.05,.86),fl=(-.16,.24),fr=(.18,-.26),yaw=.45,lean=(0,.05),hl=(-.02,.50,1.42),hr=(.12,.22,1.36),head=(.6,.2),er=(1,-.3,.1)),
       dict(pel=(0,-.1,.50),fl=(-.14,.28),fr=(.16,-.35),frz=.08,lean=(0,.10),yaw=.35,hl=(-.02,.48,1.02),hr=(.12,.20,.97),head=(.5,.2),er=(1,-.3,.1)),
       dict(pel=(0,0,.92),hl=(-.10,.28,1.05),hr=(.12,.30,1.35))][p%3]
    j=joints(**K); F=Fig(); body(F,j,'kimono',fore='gauntlet',leg='kimono_d',boot='straw'); px,py,pz=j['pel']
    F.add('do_black',cap(j['pel']+V(0,0,.03),j['ch'],.165,.178,(1,1.2,1)),.04)
    for i in range(7):
        a=i/7*6.283+.2; c=V(px+.185*np.cos(a),py+.15*np.sin(a),pz-.10); F.add('do_red' if i%2 else 'do_black',bx(c,(.085,.014,.13),rot('z',math.degrees(a)-90)@rot('x',-12),.01),0)
    h=j['hd']; F.mesh('jingasa',lathe([(.265,-.015),(.27,-.005),(.20,.05),(.10,.115),(.02,.15),(0,.152)],28,h+V(0,0,.06))); F.mesh('gold',lathe([(0,.003),(.035,0)],16,h+V(0,.165,.135),rot('x',-52)))
    b=j['ch']+V(0,-.20,0); F.mesh('wood_d',rod(b-V(0,0,.3),b+V(0,-.12,2.0),.012)); F.mesh('wood_d',rod(b+V(0,-.12,2.0),b+V(.40,-.12,2.0),.009))
    F.mesh(flag,flagm(b+V(.0,-.12,1.99),.40,1.25,p*2.,wave=.10,drop=0)); 
    if flag=='flag_oda':
        for zc in(.24,.62,1.0):
            for s_ in(-1,1):
                def q(u,v,s_=s_,zc=zc):
                    a=v*6.2832; r=.125-.045*u; X=.2+r*math.cos(a); Z=zc+r*math.sin(a); uu=X/(.40*(1-.06*Z/1.25)); return b+V(0,-.12,1.99)+V(X,(.0),-Z)+V(0,-1,0)*.10*.40*np.sin(uu*7+p*2.+Z/1.25*1.5)*uu**.6+V(0,s_*.011,0)
                F.mesh('mon',sheet(q,2,28))
    if gun:
        if p%3==2: m0,m1=V(.12,.30,.12),V(.12,.32,1.5)
        else: d=nrm(j['hl']-j['hr']+V(0,.0,.0)); d=nrm(V(0,1,.02)); m0,m1=j['hr']+V(-.0,-.22,.05),j['hr']+d*1.05+V(0,0,.06)
        u=nrm(m1-m0); F.mesh('wood_red',tube([m0-V(0,0,.05),m0+u*.25-V(0,0,.02),m0+u*.9],[.035,.026,.018],7)); F.mesh('steel_d',rod(m0+u*.25+V(0,0,.018),m1,.014,.013,8)); F.mesh('gold',rod(m0+u*.42+V(.02,0,.03),m0+u*.36+V(.03,0,.085),.007,n=5))
    else: F.m+=spear((j['hr'][0],j['hr'][1],.02),(j['hr'][0]+.05,j['hr'][1]+.1,5.2),.017,.28,'wood_red')
    return F.build(vox)
def samurai(vox=.016,mounted=False,flag=None):
    F=horse('horse_black','hair_dark','stand',cloth='do_red') if mounted else Fig()
    if mounted: j=ride(hl=(-.14,.42,1.72),hr=(.36,.42,2.0),head=(-.5,0))
    else: j=joints(fl=(-.18,.1),fr=(.2,-.05),hl=(-.26,.2,.98),hr=(.36,.45,1.42),yaw=.0)
    body(F,j,'kimono_d',fore='gauntlet',leg='kimono_d',boot='leather'); px,py,pz=j['pel']; h=j['hd']
    F.add('do_red',cap(j['pel']+V(0,0,.02),j['ch'],.175,.19,(1,1.15,1)),.04)
    for q,s in(('l',-1),('r',1)): F.add('do_red',bx(j['s'+q]+V(s*.09,0,-.10),(.022,.11,.16),rot('y',s*-14),.01),0)
    for i in range(7):
        a=i/7*6.283; F.add('do_black',bx(V(px+.20*np.cos(a),py+.17*np.sin(a),pz-.12),(.09,.016,.16),rot('z',math.degrees(a)-90)@rot('x',-14),.01),0)
    F.add('do_black',above(h[2]+.02,ell(h+V(0,-.005,.02),(.115,.135,.13))),0)
    for i in range(3): F.add('do_red',lambda P,c=h,i=i:np.maximum(np.maximum(np.abs(np.hypot(P[:,0]-c[0],P[:,1]-c[1]+.01)-(.14+.025*i-.35*(P[:,2]-c[2]+.02+.045*i)))-.01,P[:,1]-c[1]-.05),np.abs(P[:,2]-c[2]+.02+.05*i)-.028),0)
    F.add('do_black',lambda P,c=h:np.maximum(ell(c+V(0,.05,-.06),(.08,.07,.07))(P),c[1]+.04-P[:,1]),0)
    for s in(-1,1): F.mesh('gold',tube([h+V(s*.02,.13,.10),h+V(s*.12,.15,.19),h+V(s*.17,.13,.34),h+V(s*.15,.11,.46)],[.022,.024,.018,.003],6))
    F.add('haori',lambda P,c=j['ch']:np.maximum(np.maximum(np.abs(np.hypot(P[:,0]-c[0],(P[:,1]-c[1]+.02)/.8)-(.215+.20*np.clip(c[2]+.1-P[:,2],0,1)+.015*np.sin(np.arctan2(P[:,1]-c[1],P[:,0])*12)))-.012,P[:,1]-c[1]+.03),np.maximum(P[:,2]-c[2]-.13,c[2]-.85-P[:,2])),0)
    a=j['hr']; F.mesh('wood_d',rod(a,a+V(.02,.16,.05),.014)); F.mesh('gold',lathe([(0,.008),(.13,.006),(.16,0),(.13,-.006),(0,-.008)],20,a+V(.03,.30,.10),rot('x',75)))
    w=j['pel']; F.mesh('do_black',tube([w+V(-.18,.25,.08),w+V(-.22,-.1,.0),w+V(-.24,-.55,-.02)],.018,7)); 
    return F.build(vox,(-1,-1.9,-.02),(1,2.1,2.6))
def linei(p=0,vox=.016,coat='coat_blue',face='facing_red',tr='trouser_w',hat='shako',plume='crest_red',pack=True):
    K=[dict(fl=(-.10,.16),fr=(.10,-.20),pel=(0,0,.90),lean=(0,.05),hl=(-.16,.24,1.02),hr=(.26,.02,.95)),dict(fl=(-.10,-.18),fr=(.10,.20),pel=(0,0,.90),lean=(0,.05),hl=(-.16,.24,1.02),hr=(.26,-.06,.95)),
       dict(fl=(-.12,.20),fr=(.16,-.16),yaw=.6,lean=(0,.03),pel=(0,0,.90),hl=(-.04,.52,1.45),hr=(.10,.22,1.38),head=(.7,.2),er=(1,-.3,.2)),dict(fl=(-.12,.26),fr=(.14,-.30),frz=.06,pel=(0,-.06,.50),yaw=.4,lean=(0,.05),hl=(-.04,.50,1.03),hr=(.10,.22,.96),head=(.6,.2),er=(1,-.3,.1)),
       dict(fl=(-.09,.0),fr=(.09,.0),pel=(0,0,.92),lean=(0,.0),hl=(-.16,.22,1.00),hr=(.24,.02,.92))][p%5]
    j=joints(**K); F=Fig(); body(F,j,coat,fore=coat,leg=tr,boot='boot'); w=j['wst']; c=j['ch']
    for s in(-1,1): F.add(coat,cap(j['pel']+V(s*.07,-.11,.0),j['pel']+V(s*.07,-.17,-.36),.06,.05,(1,2,1)),.03).add(face,ell(j['s'+('l' if s<0 else 'r')]+V(s*.02,0,.05),(.075,.06,.028)),.01)
    for q in 'lr': F.add(face,cap(j['e'+q]*.18+j['h'+q]*.82,j['e'+q]*.06+j['h'+q]*.94,.050),.0)
    F.add(face,cap(j['nk']-V(0,0,.045),j['nk'],.068),.01)
    R=np.stack([j['rt'],j['fwd'],V(0,0,1)],1)
    for s in(-1,1):
        F.add('belt',lambda P,s=s,c=c,R=R,j=j:np.maximum(np.abs(cap(j['pel'],j['ch'],.150,.170,(1,1.25,1))(P)-.004)-.008,np.abs(((P-c)@R)[:,0]*.75*s+((P-c)[:,2])*.66)-.028),0)
    h=j['hd']
    if hat=='shako': F.mesh('felt',lathe([(.103,.045),(.106,.12),(.122,.27),(.0,.275)],24,h)); F.mesh('gold',lathe([(.105,.05),(.109,.05),(.109,.07),(.105,.07)],24,h)); F.mesh('gold',lathe([(0,.012),(.035,.006),(.04,0)],12,h+V(0,.112,.15),rot('x',-84))); F.add('felt',lambda P,c=h:np.maximum(ell(c+V(0,.10,.045),(.10,.09,.014))(P),c[1]+.04-P[:,1]),0); F.add(plume,cap(h+V(0,.10,.27),h+V(0,.09,.42),.026,.018),.0)
    elif hat=='bear': F.add('bear',cap(h+V(0,.0,.06),h+V(0,.01,.27),.128,.112),.0).add('bear',lambda P,c=h:fbmish(P)*0+cap(c+V(0,.02,.05),c+V(0,.03,.2),.13,.12)(P),.02); F.add(plume,cap(h+V(-.13,0,.12),h+V(-.12,0,.32),.024,.02),0)
    elif hat=='pick':
        F.add('felt',above(h[2]+.03,ell(h+V(0,-.005,.03),(.108,.128,.125))),0).add('felt',ell(h+V(0,.13,.04),(.07,.05,.01)),.01).add('felt',ell(h+V(0,-.13,.02),(.07,.05,.014)),.01); F.mesh('gold',rod(h+V(0,-.0,.14),h+V(0,-.0,.25),.014,.004)); F.mesh('gold',lathe([(0,.01),(.038,.004)],10,h+V(0,.125,.095),rot('x',-70)))
    elif hat=='kepi': F.mesh(tr,lathe([(.104,.05),(.103,.10),(.088,.17),(0,.172)],20,h+V(0,.01,0),rot('x',-4))); F.add('felt',lambda P,c=h:np.maximum(ell(c+V(0,.10,.045),(.09,.085,.012))(P),c[1]+.04-P[:,1]),0)
    if pack: F.add('pelt',bx(c-j['fwd']*.255+V(0,0,-.02),(.165,.075,.15),R,.03),0).add('greatcoat',cap(c-j['fwd']*.25-j['rt']*.17+V(0,0,.185),c-j['fwd']*.25+j['rt']*.17+V(0,0,.185),.06),0)
    F.add('felt',bx(j['pel']-j['fwd']*.12+j['rt']*.16+V(0,0,-.06),(.09,.045,.07),R,.015),0)
    if p%5 in(0,1,4): m0=V(-.17,.14,.98); u=nrm(V(-.02,-.10,1)); 
    else: m0=j['hr']-j['fwd']*0+V(0,-.24,.03); u=nrm(V(0,1,.0))
    m0=A(m0); F.mesh('wood_red',tube([m0,m0+u*.18+V(0,0,.0),m0+u*.38,m0+u*1.05],[.034,.032,.02,.017],7)); F.mesh('steel',rod(m0+u*.38,m0+u*1.12,.0145,.012,8)); n=basis(u)[0]*.012; F.mesh('steel',rod(m0+u*1.1+n,m0+u*1.52+n,.010,.002,5))
    return F.build(vox)
def fbmish(P): return np.zeros(len(P))
def officer_horse(vox=.02,coat='coat_blue',hat='bicorne',face='facing_red',pose='point',hc='horse_grey',gait='stand'):
    F=horse(hc,'hair_dark' if hc!='horse_grey' else 'hair_grey',gait,cloth=face); j=ride(hl=(-.12,.42,1.72),hr=(.42,.62,2.10) if pose=='point' else (.34,.2,1.7),lean=(0,.02)); body(F,j,coat,fore=coat,leg='trouser_w',boot='boot'); h=j['hd']
    F.add(coat,skirt(1.62,1.22,.17,.36,7,.02,flat=.9,cy=-.05),.04)
    for s in(-1,1): F.add('gold',ell(j['s'+('l' if s<0 else 'r')]+V(s*.03,0,.055),(.085,.07,.03)),0)
    if hat=='bicorne': F.add('felt',above(h[2]+.04,ell(h+V(0,-.01,.06),(.24,.10,.13))),.02).add('felt',ell(h+V(0,0,.05),(.12,.13,.06)),.03)
    else: F.add('felt',above(h[2]+.03,ell(h+V(0,-.005,.03),(.108,.128,.125))),0); F.mesh('gold',rod(h+V(0,0,.14),h+V(0,0,.26),.014,.004))
    if pose=='point': a=j['hr']; d=nrm(V(.1,.8,.55)); F.mesh('steel',boxm(a+d*.45,(.014,.004,.42),np.stack(basis(d),1))); F.mesh('gold',rod(a-d*.08,a+d*.05,.022))
    return F.build(vox,(-1,-1.9,-.02),(1,2.1,2.7))
def bearer(flag='flag_fr',vox=.018,**k):
    P=[q for q in linei(4,vox,**k)]; 
    P=[q for q in P if q[0] not in('steel',)]; P.append(('wood_d',)+rod((-.17,.2,.3),(-.12,.30,3.3),.018)); P.append(('gold',)+rod((-.12,.30,3.3),(-.118,.305,3.5),.03,.002))
    p0=V(-.12,.30,3.26); d=nrm(V(-1,.12,0)); n=np.cross(d,V(0,0,1))
    for k,m in enumerate(('flag_b','flag_wh','flag_red')):
        def fn(a,v,k=k): uu=(k+a)/3; return p0+d*1.15*uu*(1-.05*v)+V(0,0,-.92*v-.14*uu*uu)+n*.13*np.sin(uu*7.5+.6+v*1.6)*uu**.6
        P.append((m,)+sheet(fn,8,10))
    return P
def krupp(vox=0):
    P=[]; W=.70
    for s in(-1,1):
        c=V(s*W,0,W); 
        for r0,r1,h in((.70,.63,.045),): 
            v,f=lathe([(r0,-h),(r0,h),(r1,h),(r1,-h),(r0,-h)],40,c,rot('y',90)); P.append(('wood_d',v,f)); P.append(('steel_d',)+lathe([(r0+.012,-h),(r0+.012,h),(r0,h),(r0,-h)],40,c,rot('y',90)))
        for i in range(12): a=i/12*6.283; P.append(('wood_d',)+rod(c,c+V(0,np.cos(a),np.sin(a))*.64,.030,.022,6))
        P.append(('steel_d',)+rod(c-V(.13,0,0),c+V(.13,0,0),.10,.10,14))
    P.append(('steel_d',)+rod((-W,0,W),(W,0,W),.05,n=10))
    b0=V(0,-.55,.96); d=nrm(V(0,1,.13)); P.append(('gun',)+tube([b0-d*.10,b0,b0+d*.02,b0+d*.62,b0+d*.64,b0+d*1.7,b0+d*1.72,b0+d*1.80],[.10,.125,.13,.13,.10,.072,.085,.085],18)); P.append(('gun',)+boxm(b0+d*.12,(.17,.07,.10))); P.append(('dark',)+lathe([(0,.0),(.045,0)],14,b0+d*1.803,np.stack(basis(d),1)))
    for s in(-1,1): P.append(('steel_d',)+boxm((s*.17,-.05,.86),(.025,.32,.14),rot('x',-6))); P.append(('wood_d',)+tube([(s*.17,.05,.82),(s*.14,-1.1,.42),(s*.07,-2.1,.08)],[.075,.07,.06],6))
    P.append(('steel_d',)+boxm((0,-2.12,.07),(.13,.10,.05))); return P

def gunner(p=0,vox=.016,coat='coat_dark',tr='trouser_d',hat='pick',face='facing_red'):
    P=linei(0,vox*1.0,coat,face,tr,hat,pack=False); K=[dict(fl=(-.14,.22),fr=(.16,-.18),pel=(0,0,.88),lean=(0,.18),hl=(-.10,.52,1.12),hr=(.16,.50,1.08)),dict(fl=(-.16,.02),fr=(.16,-.04),lean=(0,-.04),hl=(-.24,.10,1.02),hr=(.40,.10,1.95),er=(1,.2,.2)),dict(fl=(-.12,.24),fr=(.16,-.28),frz=.06,pel=(0,-.05,.52),lean=(0,.12),hl=(-.12,.44,.95),hr=(.16,.42,.92)),dict(fl=(-.13,.02),fr=(.13,-.02),lean=(0,.0),hl=(.06,.24,1.42),hr=(.20,.20,1.45),el=(-1,-.1,.0),er=(1,-.1,.0))][p%4]
    j=joints(**K); F=Fig(); body(F,j,coat,fore=coat,leg=tr,boot='boot'); F.add(coat,skirt(j['pel'][2]+.06,j['pel'][2]-.26,.155,.21,9,.01,cx=j['pel'][0],cy=j['pel'][1]),.03); h=j['hd']
    for q in 'lr': F.add(tr,cap(j['k'+q]*.7+j['f'+q]*.3,j['f'+q]+V(0,0,.05),.066,.058),.02); F.add('boot',cap(j['k'+q]*.6+j['f'+q]*.4,j['f'+q]+V(0,0,.05),.068,.056),.02)
    F.add(face,cap(j['nk']-V(0,0,.045),j['nk'],.068),.01); F.add('leather',lambda P,c=j['wst']:np.maximum(cap(c-V(0,0,.05),c,.150,.150,(1,1.3,1))(P),np.abs(P[:,2]-c[2]+.03)-.022),0)
    F.add('felt',above(h[2]+.03,ell(h+V(0,-.005,.03),(.108,.128,.125))),0).add('felt',ell(h+V(0,.13,.04),(.07,.05,.01)),.01).add('felt',ell(h+V(0,-.13,.02),(.07,.05,.014)),.01); F.mesh('gold',rod(h+V(0,0,.14),h+V(0,0,.25),.014,.004)); F.mesh('gold',lathe([(0,.01),(.038,.004)],10,h+V(0,.125,.095),rot('x',-70)))
    if p%4==1: F.mesh('steel',boxm(j['hr']+V(.05,.0,.40),(.014,.004,.42),rot('y',6)))
    if p%4==3: F.mesh('gold',rod(h+V(.03,.10,.0),h+V(.03,.30,.0),.026,.034)); F.mesh('dark',rod(h+V(-.03,.10,.0),h+V(-.03,.30,.0),.026,.034))
    if p%4==0: F.mesh('gun',tube([(.0,.42,1.10),(.0,.62,1.10),(.0,.74,1.10)],[.045,.045,.006],10))
    return F.build(vox)
def loco():
    """蒸汽机车，朝 +Y"""
    P=[]; Rx=rot('x',-90); K='steel_d'
    P.append(('gun',)+lathe([(0,0),(.78,0),(.82,.06),(.82,1.0),(.72,1.02),(.72,5.4),(0,5.4)][::-1],28,(0,4.6,2.0),rot('x',90))); 
    for y in(1.0,2.2,3.4): P.append(('gold',)+lathe([(.73,-.03),(.745,0),(.73,.03)],28,(0,y,2.0),Rx))
    P.append(('gun',)+lathe([(.22,0),(.18,.9),(.26,1.15),(.34,1.25),(.34,1.32),(.24,1.32)],18,(0,4.0,2.65))); P.append(('gold',)+lathe([(.32,0),(.32,.35),(.22,.52),(0,.6)],18,(0,1.6,2.62))); P.append(('gun',)+lathe([(.26,0),(.26,.3),(.16,.44),(0,.48)],18,(0,2.9,2.64)))
    P.append(('wood_red',)+boxm((0,-1.7,2.1),(1.15,.85,.9))); P.append((K,)+boxm((0,-1.75,3.25),(1.3,1.1,.06))); 
    for x in(-1.1,1.1):
        for y in(-2.5,-.9): P.append((K,)+rod((x,y,2.9),(x,y,3.25),.05))
    P.append((K,)+boxm((0,1.2,1.05),(.95,3.8,.14))); P.append(('wood_red',)+boxm((0,5.0,1.0),(1.2,.08,.2)))
    for s in(-1,1):
        for y,r in((3.9,.45),(2.0,.82),(.0,.82),(-2.0,.5)):
            c=V(s*.78,y,r+.05); P.append(('do_red',)+lathe([(r,-.06),(r,.06),(r*.86,.06),(r*.86,-.06),(r,-.06)],26,c,rot('y',90)))
            for i in range(10): a=i*.628; P.append(('do_red',)+rod(c,c+V(0,math.cos(a),math.sin(a))*r*.9,.025,n=4))
        P.append(('steel',)+boxm((s*.92,1.0,.75),(.03,1.15,.05))); P.append((K,)+rod((s*.92,3.2,.85),(s*.92,4.3,.85),.2,n=12)); P.append(('window',)+lathe([(0,.02),(.12,0)],12,(s*.7,5.12,1.45),Rx))
    P.append(('dark',)+boxm((0,-4.4,1.7),(1.05,1.6,.75))); 
    for y in(-5.4,-3.5):
        for s in(-1,1): P.append((K,)+lathe([(.45,-.06),(.45,.06),(0,.06)],20,(s*.78,y,.5),rot('y',90)))
    return P
def wagon(kind=0):
    P=[('wood_d',)+boxm((0,0,1.0),(1.2,3.4,.12))]
    if kind==0: P.append(('wood_red',)+boxm((0,0,2.05),(1.2,3.3,.95))); P.append(('steel_d',)+lathe([(1.32,-3.45),(1.32,3.45)],24,(0,0,2.1),rot('x',90)@np.diag([1,1,1]))) if False else P.append(('steel_d',)+boxm((0,0,3.06),(1.3,3.4,.07)))
    else:
        for s in(-1,1): P.append(('wood',)+boxm((s*1.15,0,1.45),(.05,3.3,.35)))
        P+=move(krupp(),rot('z',90),(0,.4,1.1),.85)
    for y in(-2.3,2.3):
        for s in(-1,1): P.append(('steel_d',)+lathe([(.45,-.06),(.45,.06),(0,.06)],18,(s*.78,y,.5),rot('y',90)))
    return P
def qin(p=0,vox=.016):
    j=joints(**[dict(fl=(-.15,.2),fr=(.15,-.16),pel=(0,0,.89),lean=(0,.05),hl=(-.18,.34,1.12),hr=(.32,.20,1.16)),dict(hl=(-.12,.40,1.18),hr=(.12,.28,1.12))][p%2]); F=Fig(); d='qin_cloth'; body(F,j,d,fore=d,leg='trouser',boot='boot',bulk=1.05); F.add(d,skirt(.97,.44,.16,.27,11),.03)
    F.add('qin_lam',cap(j['pel']+V(0,0,-.1),j['ch'],.172,.18,(1,1.22,1)),.05).add('qin_lam',cap(j['sl'],j['sr'],.092),.05)
    for q in 'lr': F.add('qin_lam',cap(j['s'+q],j['s'+q]*.35+j['e'+q]*.65,.095,.09),.03)
    F.add('crest_red',cap(j['nk']-V(0,0,.05),j['nk'],.075),.02); h=j['hd']; F.add('hair_dark',above(h[2]+.03,ell(h+V(0,-.02,.02),(.088,.105,.112))),.02).add('hair_dark',ell(h+V(.03,-.05,.15),(.042,.042,.05)),.02).add('crest_red',ell(h+V(.03,-.05,.115),(.035,.035,.014)),.01)
    if p%2==0: # 戈戟
        a=j['hr']; F.mesh('wood_red',rod((a[0],a[1],.02),(a[0],a[1],2.75),.016)); F.m+=spear((a[0],a[1],2.6),(a[0],a[1],3.05),.014,.30,'wood_red','bronze'); F.mesh('bronze',(V(a[0],a[1],2.62)+A([[0,-.12,.02],[0,.34,.05],[0,.02,-.03],[0,-.02,-.22],[0,-.05,-.04]]),[(0,1,2,3,4)]))
    else:
        c=V(0,.62,1.17); F.mesh('wood_d',boxm((0,.36,1.16),(.025,.34,.022))); F.mesh('wood_red',tube([c+V(x,-.10*(abs(x)/.5)**1.6-0*x,0) for x in np.linspace(-.5,.5,11)],.015,6)); F.mesh('linen',rod(c+V(-.5,-.1,0),c+V(0,-.42,.02),.004,n=4)); F.mesh('linen',rod(c+V(.5,-.1,0),c+V(0,-.42,.02),.004,n=4))
    return F.build(vox)
