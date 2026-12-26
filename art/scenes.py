import sys
from lib import *; from units import *; from pal import PAL
RNG=np.random.default_rng(11)
def form(Ms,cx,cy,rows,cols,dx,dy,head=0,jit=.12,h=lambda x,y:0*x,jr=.07,s=1.,skip=.02):
    """方阵布兵：head=0 朝 +Y"""
    c,sn=math.cos(head),math.sin(head)
    for r in range(rows):
        for q in range(cols):
            if RNG.random()<skip: continue
            x=(q-(cols-1)/2)*dx+RNG.normal(0,jit); y=-r*dy+RNG.normal(0,jit); X=cx+x*c-y*sn; Y=cy+x*sn+y*c
            put(Ms[RNG.integers(len(Ms))],X,Y,float(h(A([X]),A([Y]))[0]),head+RNG.normal(0,jr),s*RNG.normal(1,.025))
def H(h,x,y): return float(h(A([float(x)]),A([float(y)]))[0])
def turf(cam,h,mat_,n=1400,r0=1.0,r1=45,ang=.75,yaw=0,dens=900,hgt=.35,size=1.5,w=.012,keep=None):
    Gs=[grass(f'g{mat_}{i}',mat_,dens,size,hgt,w,i) for i in range(4)]
    for i in range(n):
        r=r0*(r1/r0)**RNG.random()**.8; a=yaw+RNG.uniform(-ang,ang); x=cam[0]+math.sin(a)*r; y=cam[1]+math.cos(a)*r
        if keep is not None and not keep(x,y): continue
        put(Gs[i%4],x,y,H(h,x,y),RNG.random()*6.28,RNG.uniform(.7,1.25))
def tree(seed=0,kind='round'):
    r=np.random.default_rng(seed); P=[('bark',)+tube([(0,0,-.3),(.1,.05,1.6),(0,.1,3.2)],[.22,.16,.08],7)]
    if kind=='round':
        for i in range(7):
            c=V(*(r.normal(0,1.0,2)),3.2+r.random()*2.4); v,f=lathe([(math.sin(math.pi*k/9),-math.cos(math.pi*k/9)) for k in range(10)],14); q=v*(1.1+r.random()*.7); q=q*(1+.32*(fbm(q[:,0]*2.2+i*7+q[:,2],q[:,1]*2.2+q[:,2]*1.3,3)-.5)[:,None]*2); P.append(('tree',q+c,f))
    elif kind=='poplar':
        v,f=lathe([(.95*math.sin(math.pi*(k/14)**.8),k/14*9+.8) for k in range(15)],14); v=v*(1+.35*(fbm(v[:,0]*2+v[:,2]*1.7+seed*3,v[:,1]*2+v[:,2],3)-.5)[:,None]*[1,1,0]*2); P.append(('tree',v,f))
    elif kind=='pine':
        for k in range(6): z=1.2+k*1.15; R=2.1*(1-k/6.6); v,f=lathe([(R,z),(R*.55,z+.55),(.02,z+1.75)],11); v=v+np.c_[r.normal(0,.12,(len(v),2)),r.normal(0,.12,len(v))]; P.append(('tree',v,f))
    else:
        def br(a,d,L,rad,k):
            b=a+d*L; P.append(('bark',)+rod(a,b,rad,rad*.65,5))
            if k: 
                for _ in range(3): br(a+d*L*r.uniform(.6,1),nrm(d+r.normal(0,.55,3)+V(0,0,.1)),L*.68,rad*.55,k-1)
        br(V(0,0,2.4),V(.05,0,1),1.8,.12,4)
    return me(f'tree_{kind}{seed}',P)
def zama(q):
    mats(PAL); cam=(0.2,-1.6,2.35); sun=(-.30,1,.17)
    h=lambda x,y:(fbm(x*.12,y*.12,4)-.5)*.35+np.where(y>500,1,0)*np.clip((y-500)/1500,0,1)*(fbm(x*.0016+3,y*.0016,5,s=3)-.32)*620
    R0=[me(f'r{i}',roman(i,crest=['crest_red','crest_blk'][i//4%2],vox=.013)) for i in range(5)]; Cn=me('cn',roman(3,True,vox=.011)); Sg=me('sg',signifer(.011)); Aq=me('aq',signifer(.011,True)); Pn=[me(f'p{i}',punic(i)) for i in range(2)]; E=[me(f'e{i}',elephant(.045,i)) for i in range(2)]
    put(Cn,1.75,4.6,H(h,1.75,4.6),.35); put(Aq,-2.55,4.6,H(h,-2.55,4.6),.1); put(Sg,4.6,5.2,H(h,4.6,5.2),.05)
    for x,y,s in((-1.45,5.3,0),(-3.75,4.6,1),(3.1,5.4,2),(4.3,4.7,3),(-5.1,5.4,0),(-2.2,6.9,3),(2.6,7.2,4),(5.4,6.4,1)): put(R0[s],x,y,H(h,x,y),RNG.normal(0,.12))
    for cx in(-29,-17.8,-6.2,7.4,19,30.5): form(R0,cx,12.8,6,9,1.02,1.25,0,.13,h)
    for x,y,p in((.55,24,0),(-9.5,29,1),(11.5,30,0),(-21,34,0),(24,37,1),(-33,42,1),(37,45,0),(3,52,1),(-14,56,0),(16,58,1)): put(E[p],x,y,H(h,x,y),math.pi+RNG.normal(0,.12)+(x*.006))
    for cx in range(-90,91,15): form(Pn,cx,76+abs(cx)*.12,7,12,1.05,1.3,math.pi,.2,h)
    for cx in range(-105,106,21): form(Pn,cx,110,5,14,1.2,1.5,math.pi,.2,h)
    ground(h,cam,'earth',nr=560,r1=5000); turf(cam,h,'grass_dry',1500,1.2,34,dens=520,hgt=.24)
    smokem('dust',(1.0,.66,.36),.62,(.42,.27,.16),soft=.6,rim=.55); 
    for x,y,s in((.5,28,4.),(-9,33,5),(12,34,5),(-22,38,6),(25,41,6),(-34,47,7),(38,50,8),(0,60,9),(-18,64,10),(20,66,10)): puff('dust',x,y,s*.35,s*1.25,s*1.1,s*.7)
    smokem('dust2',(.95,.68,.42),.5,(.50,.34,.22),k=1.6,soft=.7,rim=.5)
    for x in range(-120,121,40): puff('dust2',x,92,6,34,16,11)
    for x in range(-150,151,50): puff('dust2',x+13,135,10,44,16,17)
    light('SUN',dir_=-A(sun),e=6.2,col=(1,.72,.42),size=.02); world((.95,.66,.40),(.30,.40,.55),(.20,.14,.09),sun,(3.2,1.7,.7),5,.75)
    camera(cam,(0.2,20,2.45),30,dof=13,fstop=5.6); render('zama',mist=(1,3000),meta={},**q)
def castle():
    P=[]; S='stone'
    def cren(x0,y0,x1,y1,z,t=.9):
        d=nrm(V(x1-x0,y1-y0,0)); L=math.hypot(x1-x0,y1-y0); n=int(L/1.9); a=math.degrees(math.atan2(d[1],d[0]))
        for i in range(n): c=V(x0,y0,z+.55)+d*(i+.5)*L/n; P.append((S,)+boxm(c,(.58,t/2,.6),rot('z',a)))
    def wall(x0,y0,x1,y1,hh,t=2.2):
        a=math.degrees(math.atan2(y1-y0,x1-x0)); L=math.hypot(x1-x0,y1-y0); P.append((S,)+boxm(((x0+x1)/2,(y0+y1)/2,hh/2-4),(L/2,t/2,hh/2+4),rot('z',a))); n=nrm(V(y1-y0,x0-x1,0)); cren(x0+n[0]*.8,y0+n[1]*.8,x1+n[0]*.8,y1+n[1]*.8,hh)
    def tower(x,y,r,hh,roof=0,win=1):
        P.append((S,)+lathe([(r*1.14,-8),(r*1.08,1),(r,3.5),(r,hh-1.2),(r*1.14,hh),(r*1.14,hh+.9),(0,hh+.9)],26,(x,y,0)))
        for i in range(12): a=i/12*6.283; P.append((S,)+boxm((x+math.cos(a)*r*1.07,y+math.sin(a)*r*1.07,hh+1.45),(.42,.42,.6),rot('z',math.degrees(a))))
        if roof: P.append(('roof',)+lathe([(r*1.22,hh+1.6),(r*.62,hh+1.6+roof*.5),(.02,hh+1.6+roof)],24,(x,y,0)))
        for i in range(win): a=-1.57+RNG.uniform(-.9,.9); P.append(('window',)+boxm((x+math.cos(a)*r*1.0,y+math.sin(a)*r*1.0,hh*RNG.uniform(.45,.85)),(.24,.16,.55),rot('z',math.degrees(a)+90)))
    pts=[(-34,-20),(-12,-27),(14,-26),(36,-14),(38,14),(8,26),(-26,20)]
    for i in range(7): wall(*pts[i],*pts[(i+1)%7],[11,12,12,11,11,12,11][i])
    for i,(x,y) in enumerate(pts): tower(x,y,4.1,[17,15,16,18,15,17,16][i],[8,0,0,9,0,8,0][i],2)
    tower(-2,-27.4,3.4,17,0,1); tower(5,-27.4,3.4,17,0,1); P.append((S,)+boxm((1.5,-27,7),(3,2.5,8))); P.append(('dark',)+boxm((1.5,-29.55,2.4),(1.7,.1,2.6)))
    P.append((S,)+boxm((6,4,11),(8.5,7.5,18))); 
    for x0,y0,x1,y1 in((-2.5,-3.5,14.5,-3.5),(14.5,-3.5,14.5,11.5),(-2.5,11.5,-2.5,-3.5)): cren(x0,y0,x1,y1,29)
    for x,y in((-2.5,-3.5),(14.5,-3.5),(14.5,11.5),(-2.5,11.5)): tower(x,y,2.2,32,6,0)
    for x in(0,4,8,12): 
        for z in(13,19,24): 
            if RNG.random()<.75: P.append(('window',)+boxm((x,-3.56,z),(.35,.08,.9)))
    P.append(('roof',)+(lambda v,f:(v,f))(*boxm((-18,6,8),(8,5,4)))); P.append(('roof',A([(-27,0,12),(-27,12,12),(-9,12,12),(-9,0,12),(-27,6,18),(-9,6,18)],float),[(0,3,5,4),(2,1,4,5),(0,4,1),(3,2,5)]))
    return P
def trebuchet(up=.0):
    P=[]; W='wood'
    for s in(-1,1):
        for y0 in(-3.2,3.2): P.append((W,)+rod((s*1.7,y0,0),(s*.8,0,6.2),.20,.15,6))
        P.append((W,)+rod((s*1.7,-4.4,.25),(s*1.7,4.4,.25),.24,n=6)); P.append((W,)+rod((s*1.32,-1.45,3.2),(s*1.32,1.45,3.2),.12,n=6)); P.append((W,)+rod((s*1.7,-3,0.3),(s*.8,0,5.8),.11,n=6))
    for y in(-4,-1.5,1.5,4): P.append((W,)+rod((-1.9,y,.25),(1.9,y,.25),.18,n=6))
    P.append(('steel_d',)+rod((-1.05,0,6.2),(1.05,0,6.2),.14)); d=nrm(V(0,math.cos(up),math.sin(up))); a=V(0,0,6.2); P.append((W,)+rod(a-d*2.6,a+d*9.2,.30,.12,8)); b=a-d*2.6
    P.append((W,)+boxm(b-V(0,0,1.9),(1.0,1.1,1.2))); P.append((W,)+rod(b,b-V(0,0,1),.12)); t=a+d*9.2; P.append(('linen',)+rod(t,t+V(0,2.6,-2.8)if up<.9 else t+V(0,3.,1.6),.03,n=5)); return P
def steppe(q):
    mats(PAL); cam=(0,0,2.75); sun=(.75,1,.05); cx,cy=16,205
    def h(x,y):
        b=(fbm(x*.03,y*.03,4)-.5)*3.0*np.clip(y/40,.1,1); hill=30*np.exp(-(((x-cx)/62)**2+((y-cy)/58)**2)**1.6); val=-7*np.clip((y-14)/35,0,1); mt=np.clip((y-600)/2500,0,1)*(fbm(x*.0011+7.7,y*.0011,6,s=5)-.28)*1500; return b*(1-np.exp(-(((x-cx)/62)**2+((y-cy)/58)**2)**3*-0)*0)*np.where(hill>20,.25,1)+hill*(1+.22*(fbm(x*.035+3,y*.035,5,s=2)-.5)*np.clip(1.1-hill/30,0,1)*2)+val+mt+(fbm(x*.9,y*.9,3)-.5)*.12
    M_=[me(f'm{i}',mongol(i,.0155)) for i in range(4)]; far=[me(f'mf{i}',mongol(i,.035)) for i in range(3)]
    for x,y,a,i in((-3.6,6.4,.10,0),(-1.05,8.6,-.05,1),(4.9,7.6,.28,2),(-6.7,8.8,-.1,2),(7.8,10.4,.2,0),(2.7,12.6,.1,1),(-9.6,12,0,0),(-4.4,13.5,.1,2),(11,14.5,.1,1),(-12.8,15,0,1)): put(M_[i],x,y,H(h,x,y),a)
    for cxx,cyy,r,c in((-32,46,5,14),(-6,52,5,14),(22,50,5,14),(-58,66,5,16),(48,62,5,14),(-20,76,5,16),(8,82,4,14),(66,84,5,14),(-84,92,5,16)): form(far,cxx,cyy,r,c,1.7,3.4,RNG.normal(0,.08),.35,h,.12)
    Cs=me('castle',castle(),smooth=True); put(Cs,cx,cy,H(h,cx,cy)-1.2,.18)
    T=[me('tb0',trebuchet(1.05)),me('tb1',trebuchet(.35)),me('tb2',trebuchet(1.25))]
    for i,(x,y) in enumerate(((-25,78),(-9,88),(33,84),(50,90))): put(T[i%3],x,y,H(h,x,y),-.15+i*.05)
    ground(h,cam,'snow',nr=620,r1=7000)
    Pn=[tree(i,'pine') for i in range(3)]; Br=[tree(i,'bare') for i in range(2)]
    for i in range(420):
        x=RNG.uniform(-420,420); y=RNG.uniform(150,560)
        if ((x-cx)/85)**2+((y-cy)/80)**2<1: continue
        put(Pn[i%3],x,y,H(h,x,y)-.2,RNG.random()*6,RNG.uniform(.9,1.9))
    for x,y in((-15,24),(17.5,22),(-24,34)): put(Br[int(x)%2],x,y,H(h,x,y),x,1.35)
    turf(cam,h,'grass_dry',160,2,22,dens=140,hgt=.42)
    smokem('smk',(.17,.14,.16),.72,(.035,.035,.05),soft=.5,rim=.25); smokem('fire_v',fire=1,a=.95,k=1.8,soft=.3,e=3.2); smokem('fsmall',fire=1,a=.95,k=1.3,soft=.3,e=4.)
    zc=H(h,cx,cy)
    for x0,y0,n in((-14,122,16),(12,118,18),(36,126,15)): form(far,x0,y0+16,n//2,5,1.9,3.2,.06*(cx-x0)/20,.5,h,.12)
    rk=[]
    for i in range(3): v,f=lathe([(math.sin(math.pi*k/7),-math.cos(math.pi*k/7)) for k in range(8)],10); rk.append(me(f'rk{i}',[('stone',v*(1+.5*(fbm(v[:,0]*1.5+i*9+v[:,2],v[:,1]*1.5+v[:,2],3)-.5)[:,None]*2)*A([1,1,.7]),f)]))
    for i in range(150):
        a=RNG.uniform(-3.3,.1); r=RNG.uniform(46,92); x=cx+math.cos(a)*r; y=cy+math.sin(a)*r; put(rk[i%3],x,y,H(h,x,y)-.2,RNG.random()*6,RNG.uniform(.5,2.2)); 
        if i%2: put(Pn[i%3],x+RNG.normal(0,5),y+RNG.normal(0,4),H(h,x,y)-.4,x,RNG.uniform(.5,1.05))
    for x,y,z,s in((-6,-14,15,6),(20,-16,13,5),(-24,2,16,6),(7,2,33,4)):
        X,Y=cx+x,cy+y; puff('fire_v',X,Y,zc+z,s*.8,s*.8,s*1.35); light('POINT',(X,Y-7,zc+z+3),None,(1,.42,.12),26000*s/5,2)
        for k in range(5): puff('smk',X-4-k*8.5,Y+k*3,zc+z+9+k*10,s*1.2+k*4.0,s*1.2+k*3.4,s*1.1+k*2.8)
    for x,y in((-29,74),(-12,83),(29,80),(-40,52),(5,60),(37,58),(-16,60),(54,84),(17,68)):
        z=H(h,x,y); puff('fsmall',x,y,z+.9,.8,.8,1.3); light('POINT',(x,y-.5,z+2),None,(1,.45,.14),1100,.4)
    sm=mat('comet','#ff9a3a',emit=45); smokem('trail',(.30,.20,.16),.5,(.10,.08,.09),soft=.5)
    for (x0,y0,z0),(x1,y1,z1),t1 in(((-25,80,4),(cx-6,cy-12,zc+15),.36),((-9,90,4),(cx+18,cy-10,zc+14),.80),((33,86,4),(cx+4,cy-4,zc+28),.50)):
        for k in range(20):
            t=t1-k*.018; p=V(x0,y0,z0)*(1-t)+V(x1,y1,z1)*t+V(0,0,4*62*t*(1-t)*.26); 
            if k==0: M=me('ball',[('comet',)+lathe([(math.sin(math.pi*i/8),-math.cos(math.pi*i/8)) for i in range(9)],12)]); put(M,*p,0,1.0); light('POINT',tuple(p),None,(1,.5,.2),9000,.8); puff('fsmall',*p,2.6)
            else: puff('trail' if k>4 else 'fsmall',*p,2.0+k*.16,None,None,1-k*.05)
    light('SUN',dir_=(-.55,-.7,-.62),e=.55,col=(.62,.76,1),size=.2); light('SUN',dir_=-A((.75,1,.10)),e=1.1,col=(1,.55,.38),size=.05); world((.42,.40,.50),(.10,.16,.30),(.10,.12,.17),sun,(1.1,.5,.32),4,.8)
    camera(cam,(3.0,40,5.6),30,dof=16,fstop=5.6); render('steppe',mist=(1,4000),vb_=0,**q) if False else render('steppe',mist=(1,4000),**q)
def nagashino(q):
    mats(PAL); cam=(-7.6,-5.4,2.95); sun=(.55,1,.30)
    h=lambda x,y:(fbm(x*.1,y*.1,4)-.5)*.5+np.clip((np.abs(x-20)*.35+y-130)/420,0,1)**1.4*(fbm(x*.0034+1.7,y*.0034,6,s=8)-.22)*330
    G=[me(f'a{i}{f}',ashigaru(i,.0145,f)) for i in range(3) for f in('flag_oda',)]; Gf=[me(f'af{i}',ashigaru(i,.03,'flag_oda')) for i in range(3)]; Sp=[me(f'sp{i}',ashigaru(2,.03,f,False)) for i,f in enumerate(('flag_red','flag_wh','flag_oda'))]; Sm=me('sm',samurai(.012)); Mt=me('mt',samurai(.02,True))
    # 队列沿 x 轴展开，朝 +Y；机位在队尾侧后方
    for i in range(70):
        x=-3.4+i*1.02+RNG.normal(0,.06); 
        put(G[1] if i<26 else Gf[1],x,2.5+RNG.normal(0,.08),H(h,x,2.5),RNG.normal(0,.05)); put(G[0] if i<26 else Gf[0],x+.45,1.15+RNG.normal(0,.08),H(h,x,1.2),RNG.normal(0,.05))
        if i%2==0 and i>5: put(G[2] if i<26 else Gf[2],x+.2,-.9+RNG.normal(0,.12),H(h,x,-.9),RNG.normal(0,.2))
    for i in range(110):
        if i>9: x=-1+i*.95; put(Sp[i//10%3],x,-4.6-(i%4)*1.1,H(h,x,-5),RNG.normal(0,.1))
    put(Sm,-4.35,.55,H(h,-4.35,.55),-.45)
    fence=[]
    for i in range(170):
        x=-9+i*.62; z=H(h,x,4.3); t=V(RNG.normal(0,.03),RNG.normal(0,.05),1); fence.append(('wood',)+rod(V(x,4.3,z-.3),V(x,4.3,z)+t*RNG.uniform(1.65,2.0),.052,.04,6))
        if i%6==0: 
            for zz in(.55,1.05,1.5): fence.append(('wood',)+rod(V(x-.2,4.24+RNG.normal(0,.02),H(h,x,4.3)+zz),V(x+3.95,4.24,H(h,x+3.7,4.3)+zz+RNG.normal(0,.03)),.042,.036,6))
    put(me('fence',fence),0,0,0)
    Rd=[me(f'rd{i}',horse(['horse_bay','horse_black'][i],'hair_dark','gallop',cloth='do_red').build(.035,(-1,-1.9,-.02),(1,2.1,2.4))+samurai_r(i)) for i in range(2)]
    for i in range(120):
        x=RNG.uniform(-22,95); y=RNG.uniform(19,70)+x*.10; put(Rd[i%2],x,y,H(h,x,y)+.1,math.pi+RNG.normal(0,.15)); 
    for i in range(420): x=RNG.uniform(-60,170); y=RNG.uniform(92,125); put(Sp[RNG.choice([0,0,0,1])],x,y,H(h,x,y),math.pi)
    ground(h,cam,'earth_w',nr=560,r1=4000,yaw=.35); turf(cam,h,'grass_g',1700,1,40,yaw=.35,dens=620,hgt=.22)
    T=[tree(i,'pine') for i in range(3)]+[tree(i,'round') for i in range(3)]
    for i in range(1500):
        x=RNG.uniform(-300,700); y=RNG.uniform(135,560); put(T[i%6],x,y,H(h,x,y)-.3,RNG.random()*6,RNG.uniform(.9,1.7))
    smokem('gs',(.95,.92,.84),.88,(.48,.50,.52),soft=.45,rim=.25); smokem('gs2',(.90,.88,.80),.6,(.50,.53,.53),soft=.7,k=1.7,rim=.25); fl=mat('flash','#ffb050',emit=40)
    FM=me('flash',[('flash',)+lathe([(0,0),(.05,.05),(.09,.2),(.03,.42),(0,.6)],8,(0,0,0),rot('x',-90))])
    for i in range(70):
        x=-3.4+i*1.02
        if (i*7)%5<3 : 
            r=RNG.uniform(.4,.75); puff('gs',x+.12,4.6+r*1.1,1.15+H(h,x,4),r*.8,r*1.6,r*.75); 
            if i%3==0: put(FM,x+.16,3.85,1.12+H(h,x,3.8),0,1.0)
        if (i*5)%7<3: r=RNG.uniform(.5,.9); puff('gs',x+.6,3.6+r*1.2,1.6+H(h,x,4),r*.8,r*1.6,r*.8)
    for i in range(9): puff('gs2',10+i*11,10+RNG.uniform(-1,3),1.7,7,4.5,2.0,.8)
    light('SUN',dir_=-A(sun),e=3.6,col=(1,.88,.70),size=.06); world((.80,.84,.82),(.45,.55,.62),(.16,.17,.12),sun,(1.4,1.1,.7),5,.8)
    camera(cam,(3.0,7.2,2.15),30,dof=9,fstop=8); render('nagashino',mist=(1,2500),**q)
def samurai_r(i):
    j=ride(lean=(0,.30),hl=(-.12,.55,1.75),hr=(.36,.35,1.85)); F=Fig(); body(F,j,'kimono_d',fore='gauntlet',leg='kimono_d',boot='leather'); F.add('do_red',cap(j['pel'],j['ch'],.18,.2,(1,1.2,1)),.04); h=j['hd']; F.add('do_red',above(h[2]+.02,ell(h,(.12,.14,.14))),0).add('do_red',lambda P,c=h:np.maximum(np.abs(np.hypot(P[:,0]-c[0],P[:,1]-c[1])-.17)-.015,np.maximum(np.abs(P[:,2]-c[2]+.05)-.08,P[:,1]-c[1]-.04)),0); F.m+=spear((.36,-.8,1.75),(.30,2.2,1.95),.017,.4); b=j['ch']+V(0,-.2,0); F.mesh('wood_d',rod(b,b+V(0,-.5,1.7),.012,n=5)); F.mesh('flag_red',flagm(b+V(0,-.5,1.68),.42,1.0,i,wave=.12,drop=0)); return F.build(.035,(-1,-1.9,-.02),(1,2.1,2.6))

def matfield(name='fields'):
    m=mat(name,'#6b7a3a',rough=.95,scale=.05); nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']; g=N.new('ShaderNodeNewGeometry'); 
    w=N.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=.008; ad=N.new('ShaderNodeVectorMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=(60,60,0); L.new(w.outputs[1],ad.inputs[0]); L.new(g.outputs['Position'],w.inputs['Vector']); L.new(g.outputs['Position'],ad.inputs[2])
    v=N.new('ShaderNodeTexVoronoi'); v.distance='CHEBYCHEV'; v.inputs['Scale'].default_value=.0125; L.new(ad.outputs[0],v.inputs['Vector']); sp=N.new('ShaderNodeSeparateColor'); L.new(v.outputs['Color'],sp.inputs[0]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='CONSTANT'; L.new(sp.outputs[0],r.inputs[0])
    C=['#5f7034','#8f8a43','#6f7d3b','#a8914b','#54652f','#7c6a44','#66783a']; e=r.color_ramp.elements
    lin=lambda c:tuple(((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5))+(1,)
    e[0].color=lin(C[0]); e[1].position=1/7; e[1].color=lin(C[1])
    for i in range(2,7): q=e.new(i/7); q.color=lin(C[i])
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.35; n.inputs['Detail'].default_value=8; L.new(g.outputs['Position'],n.inputs['Vector']); mr=N.new('ShaderNodeMapRange'); mr.inputs[3].default_value=.45; mr.inputs[4].default_value=1.5; L.new(n.outputs[0],mr.inputs[0]); mu=N.new('ShaderNodeVectorMath'); mu.operation='SCALE'; L.new(r.outputs[0],mu.inputs[0]); L.new(mr.outputs[0],mu.inputs['Scale']); L.new(mu.outputs[0],b.inputs['Base Color'])
def house(w,l,hh,rh,wall='plaster',roof='thatch',seed=0):
    P=[(wall,)+boxm((0,0,hh/2-1),(w/2,l/2,hh/2+1))]; o=.35; P.append((roof,A([(-w/2-o,-l/2-o,hh-.2),(-w/2-o,l/2+o,hh-.2),(w/2+o,l/2+o,hh-.2),(w/2+o,-l/2-o,hh-.2),(0,-l/2-o,hh+rh),(0,l/2+o,hh+rh)],float),[(0,4,5,1),(3,2,5,4)])); P.append((wall,A([(-w/2,-l/2,hh),(w/2,-l/2,hh),(0,-l/2,hh+rh*.95),(-w/2,l/2,hh),(w/2,l/2,hh),(0,l/2,hh+rh*.95)],float),[(0,1,2),(3,5,4)]))
    r=np.random.default_rng(seed)
    for s in(-1,1):
        for y in np.arange(-l/2+1.2,l/2-.6,2.1): P.append(('dark',)+boxm((s*w/2,y,hh*.5),(.05,.4,.55)))
    for x in(-w*.22,w*.22): P.append(('dark',)+boxm((x,-l/2,hh*.5),(.4,.05,.55)))
    P.append(('brick',)+boxm((w*.18,l*.3,hh+rh*.8),(.35,.35,1.0))); return P
def church():
    P=house(8,17,7,5,'stone','roof'); P.append(('stone',)+boxm((0,-10.5,7),(2.4,2.4,9))); P.append(('roof',A([(-2.8,-13.3,15.6),(2.8,-13.3,15.6),(2.8,-7.7,15.6),(-2.8,-7.7,15.6),(0,-10.5,29)],float),[(0,1,4),(1,2,4),(2,3,4),(3,0,4)])); return P
def waterloo(q):
    mats(PAL); matfield(); cam=(0,0,17.2); sun=(-1,.50,.24)
    def h(x,y):
        kn=14.4*np.exp(-((x/36)**2+((y-3)/30)**2)); rd=9*np.exp(-((y-215-.10*x)/62)**2); far=np.clip((y-420)/900,0,1)*(fbm(x*.0021+2,y*.0021,5,s=4)-.25)*110
        return (fbm(x*.012,y*.012,4,s=6)-.5)*7+kn+rd+far+(fbm(x*.25,y*.25,3)-.5)*.25
    Fr=[me(f'fr{i}',linei([0,1][i],.034,pack=False)) for i in range(2)]; Fg=[me(f'fg{i}',linei([0,1][i],.034,hat='bear',pack=False)) for i in range(2)]; Fs=[me(f'fs{i}',linei([2,3][i],.036,pack=False)) for i in range(2)]; Br=[me(f'br{i}',linei([2,3,2][i],.04,'coat_red','facing_y','trouser_g',pack=False)) for i in range(3)]
    Of=me('of',officer_horse(.014,coat='coat_dark')); O2=me('o2',officer_horse(.016,pose='',hc='horse_bay',face='facing_y')); Fl=me('fl',bearer(vox=.015)); Ff=me('ff',bearer(vox=.03)); Sn=[me(f'sn{i}',linei(4,.015,hat='bear')) for i in range(1)]; Cv=[me(f'cv{i}',officer_horse(.045,pose=['point',''][i],hc=['horse_bay','horse_black'][i],hat='x',gait='gallop')) for i in range(2)]
    put(Of,2.7,15.6,H(h,2.7,15.6),-.30); put(O2,6.3,16.8,H(h,6.3,16.8),.25); put(O2,8.7,19.2,H(h,8.7,19.2),.5); put(Fl,-.6,15.2,H(h,-.6,15.2),-.1); 
    for x,y in((-3.2,14.8),(-4.6,15.8),(-6.0,16.2),(11.3,16.4)): put(Sn[0],x,y,H(h,x,y),RNG.normal(0,.1))
    B=lambda M,x,y,r,c,hd,dx=.78,dy=1.15,f=Ff:(form(M,x,y,r,c,dx,dy,hd,.05,h,.03),put(f,x+math.sin(-hd)*1.6,y+math.cos(hd)*1.6,H(h,x,y+1.6),hd))
    for x,y,hd in((-52,66,-.10),(-26,72,-.05),(27,68,.06),(55,64,.10)): B(Fg if abs(x)<30 else Fr,x,y,9,22,hd)
    for x,y,hd in((-78,102,-.1),(-46,112,-.05),(-13,108,0),(20,112,.03),(53,108,.08),(88,100,.1)): B(Fr,x,y,6,28,hd)
    for x in(-104,-66,-28,12,50,92): form(Fs,x,152+abs(x)*.04,3,36,.85,1.0,0,.05,h)
    for x in range(-150,151,33): form(Br,x,205+.10*x,3,34,.85,1.0,math.pi,.05,h)
    for x in(-130,-60,10,80,140): form(Br,x,232+.1*x,6,18,.9,1.2,math.pi,.05,h)
    for i in range(150): x=RNG.uniform(-56,-20); y=RNG.uniform(84,101); put(Cv[i%2],x,y,H(h,x,y),-.12+RNG.normal(0,.08))
    K=me('kr',krupp()); 
    for i in range(9): x=-34+i*8.5; x+= 0; put(K,x+72,128+i*.6,H(h,x+72,128+i*.6),RNG.normal(0,.04)); 
    ground(h,cam,'fields',nr=620,r1=6000,ang=(-1,1)); turf(cam,h,'grass_g',1500,9,44,ang=.8,dens=640,hgt=.15,size=1.7,w=.010)
    Hs=[me(f'h{i}',house(7,14+i*3,4.5,4.2,['plaster','brick'][i%2],['roof','thatch'][i%2],i)) for i in range(3)]; Ch=me('ch',church())
    for x,y,a,i in((44,176,.2,0),(57,182,1.6,1),(50,193,.3,2)): put(Hs[i],x,y,H(h,x,y),a,1.15)
    put(Ch,-62,420,H(h,-62,420),.6,1.5)
    for i in range(26): x=-62+RNG.normal(0,42); y=425+RNG.normal(0,20); put(Hs[i%3],x,y,H(h,x,y),RNG.random()*3,1.2)
    T=[tree(i,'round') for i in range(4)]; Pp=[tree(i,'poplar') for i in range(3)]
    for i in range(46): y=95+i*8.5; x=118-.10*y+6*math.sin(y*.012); put(Pp[i%3],x+(4 if i%2 else -4),y,H(h,x,y),RNG.random()*6,RNG.uniform(.9,1.25))
    for i in range(900):
        x=RNG.uniform(-900,900); y=RNG.uniform(270,1500)
        if fbm(x*.006,y*.006,3,s=12)<.52: continue
        put(T[i%4],x,y,H(h,x,y)-.3,RNG.random()*6,RNG.uniform(1.0,1.9))
    for x,y in((66,170),(38,186),(64,196),(-128,180),(-120,186),(-135,176)): put(T[int(abs(x))%4],x,y,H(h,x,y),x,1.35)
    smokem('gs',(1.0,.93,.80),.86,(.44,.47,.54),soft=.45,rim=.3); smokem('gs2',(.98,.92,.82),.55,(.50,.54,.60),soft=.7,k=1.7,rim=.3); smokem('bk',(.24,.22,.22),.8,(.07,.07,.09),soft=.5); smokem('fv',fire=1,a=.9,k=1.6,soft=.35,e=2.6)
    for x in(-104,-66,-28,12,50,92):
        for k in range(9): puff('gs',x-14+k*3.6+RNG.normal(0,.6),155+abs(x)*.04+RNG.uniform(0,2.5),H(h,x,155)+1.6+RNG.uniform(0,1),2.6,1.6,1.5)
    for x in range(-150,151,33):
        for k in range(8): puff('gs',x-13+k*3.8+RNG.normal(0,.8),200+.1*x-RNG.uniform(0,3),H(h,x,200)+1.8+RNG.uniform(0,1.5),3.2,2,1.9)
    for i in range(16): puff('gs2',-160+i*21,178+RNG.uniform(-10,18),H(h,-160+i*21,178)+5,17,8,5.5)
    for i in range(9): X=38+i*8.5; puff('gs',X+.5,132+i*.6+2.5,H(h,X,132)+1.6,2.8,3,2.0); puff('gs2',X-2,136+i,H(h,X,135)+4,6,5,3.4)
    z=H(h,50,184); puff('fv',46,176,z+8.5,3.6,3,5); puff('fv',57,181,z+8,2.6,3,3.8)
    for k in range(7): puff('bk',49-k*7,180+k*2,z+13+k*8,5+k*3.0,5,4.6+k*2.3)
    light('SUN',dir_=-A(sun),e=7.0,col=(1,.80,.55),size=.02); world((.82,.80,.74),(.34,.48,.66),(.16,.18,.10),sun,(1.6,1.0,.5),5,.72)
    camera(cam,(3,100,4.0),35,dof=45,fstop=8); render('waterloo',mist=(1,5000),**q)
def paris(q):
    mats(PAL); cam=(-.6,-5.2,2.55); sun=(.42,1,.075); rl=52
    def h(x,y):
        edge=np.clip((y-22)/38,0,1); return -11*edge*edge*(3-2*edge)+(fbm(x*.05,y*.05,4,s=2)-.5)*(1.0+2.2*np.clip((y-30)/60,0,1))+(fbm(x*.5,y*.5,4)-.5)*.28+np.clip((y-1100)/2600,0,1)*(fbm(x*.0012,y*.0012,5,s=9)-.2)*230
    K=me('k',krupp()); G=[me(f'g{i}',gunner(i,.0135)) for i in range(4)]; L=[me(f'l{i}',linei([2,3,4][i],.02,'coat_dark','facing_red','trouser_d','pick')) for i in range(3)]; Of=me('of',officer_horse(.015,coat='coat_dark',hat='pick',pose='',hc='horse_black'))
    for i,(x,y) in enumerate(((1.9,3.0),(7.7,5.2),(14.6,7.4),(22.6,9.6),(-7.8,6.6))): 
        z=H(h,x,y); a=-.10+RNG.normal(0,.03); put(K,x,y,z,a)
        for dx,dy,p,r in((-1.25,-1.0,0,-.7),(1.35,-1.5,2,.6),(1.75,.1,1,.25),(-1.7,-2.4,1,-.1))[:4 if i else 3]: put(G[p],x+dx,y+dy,H(h,x+dx,y+dy),r+a)
        P=[('steel_d',)+boxm((0,0,.3),(.5,.35,.3)),('wood',)+boxm((0,0,.62),(.52,.37,.03))]; put(me('box',P),x-2.0,y-3.2,H(h,x-2,y-3.2),.3)
    put(G[3],-2.75,1.7,H(h,-2.75,1.7),-.25); put(Of,-4.9,3.9,H(h,-4.9,3.9),-.35)
    # 沙袋/堑壕
    sb=[]
    for i in range(130):
        for l_ in range(3-(i%7==0)): x=-22+i*.46+(l_%2)*.22; y=10.6+.12*x+RNG.normal(0,.05); z=H(h,x,y)+.10+l_*.2; v,f=lathe([(math.sin(math.pi*k/7),-math.cos(math.pi*k/7)) for k in range(8)],10); sb.append(('thatch',(v*A([.27,.17,.12]))@rot('z',RNG.normal(8,8)).T+A([x,y,z]),f))
    put(me('sb',sb),0,0,0)
    for i in range(34): x=-21+i*1.5+RNG.normal(0,.2); y=9.8+.12*x; put(L[i%3],x,y,H(h,x,y)-.45,-.1+RNG.normal(0,.1)) if not any(abs(x-gx)<2.2 for gx in(7.7,14.6)) else None
    # 铁路
    zr=-4.7; R_=[('earth_d',A([(-400,rl-9,zr-8),(400,rl-9+40,zr-8),(400,rl-1.8+40,zr),(-400,rl-1.8,zr),(400,rl+1.8+40,zr),(-400,rl+1.8,zr),(400,rl+9+40,zr-8),(-400,rl+9,zr-8)],float),[(0,1,2,3),(3,2,4,5),(5,4,6,7)])]
    yr=lambda x:rl+20+.05*x
    for s in(-.72,.72): R_.append(('steel',)+rod((-400,yr(-400)+s,zr+.12),(400,yr(400)+s,zr+.12),.06,n=4))
    put(me('rail',R_),0,0,0); a=-math.pi/2+math.atan(.05); Lo=me('lo',loco()); W=[me(f'w{i}',wagon(i)) for i in range(2)]; x0=11.5; S=1.5
    ang=-math.pi/2+.05
    put(Lo,x0,yr(x0),zr+.15,ang,S)
    for i in range(13): x=x0-15.5-i*11.4; put(W[1 if i in(1,2,5,6,9) else 0],x,yr(x),zr+.15,ang,S)
    Tp=[]; 
    for i in range(26): 
        x=-190+i*17; y=yr(x)-9; Tp.append(('wood_d',)+rod((x,y,zr-4),(x,y,zr+8.5),.16,.11,6)); 
        for zz in(7.9,7.1): Tp.append(('wood_d',)+boxm((x,y,zr+zz),(1.1,.07,.07)))
        for o in(-.95,.95): Tp.append(('dark',)+tube([(x+u*17,y+u*.85+o*.0,zr+8.0-1.3*4*u*(1-u)+(o>0)*-.8) for u in np.linspace(0,1,9)],.028,4))
    put(me('tele',Tp),0,0,0)
    ground(h,cam,'earth_d',nr=600,r1=7000); turf(cam,h,'grass_dry',420,1.3,26,dens=260,hgt=.20)
    # 城市
    Hs=[me(f'h{i}',house(9,14+i*4,[9,12,15][i],3.5,['plaster','brick','plaster'][i],'roof',i)) for i in range(3)]; Cp=me('chim',[('brick',)+lathe([(2.0,-4),(1.25,34),(1.5,35),(1.5,36.5),(1.1,36.5)],16)]); Do=me('dome',[('stone',)+boxm((0,0,10),(14,14,12)),('stone',)+lathe([(10,20),(10,34),(11,35),(10,36)],28),('roof',)+lathe([(10,36),(9.4,42),(7,48),(3,52),(2,53),(2,57),(0,62)],28)]); Ar=me('fact',[('brick',)+boxm((0,0,6),(24,9,9))]+[('roof',A([(-24+i*8,-9,15),(-24+i*8,9,15),(-16+i*8,9,15),(-16+i*8,-9,15),(-24+i*8,-9,20),(-24+i*8,9,20)],float),[(0,1,5,4),(4,5,2,3),(0,4,3),(1,2,5)]) for i in range(6)])
    for i in range(950):
        x=RNG.uniform(-650,750); y=RNG.uniform(330,900); 
        if fbm(x*.008,y*.008,3,s=22)<.42: continue
        put(Hs[RNG.integers(3)],x,y,-13,RNG.choice([0,.3,1.57,1.9])+RNG.normal(0,.06),RNG.uniform(.85,1.25))
    put(Do,-95,620,-12,.3,1.5); put(me('ch2',church()),175,560,-12,.5,2.0)
    st=[(-215,470),(-190,480),(-60,430),(82,440),(98,452),(232,470),(255,480),(330,520),(-330,530)]
    for x,y in st: put(Cp,x,y,-12,0,RNG.uniform(.95,1.3))
    for x,y in((-200,455),(90,432),(245,458)): put(Ar,x,y,-12,.15,1.1)
    # 气球
    Bl=[('balloon',)+lathe([(.02,-8.6),(1.0,-8),(3.4,-5.2),(5.6,-1.6),(6.2,1.2),(5.4,4.2),(3.2,6.4),(0,7.2)],30)]
    for i in range(12): a=i/12*6.283; Bl.append(('dark',)+tube([(r*1.006*math.cos(a),r*1.006*math.sin(a),z) for r,z in((0.5,7.1),(3.2,6.4),(5.4,4.2),(6.2,1.2),(5.6,-1.6),(3.4,-5.2),(1.0,-8),(.8,-11.4))],.035,4))
    Bl.append(('wood',)+boxm((0,0,-12),(1.0,1.0,.65))); put(me('bal',Bl),-52,235,48,0,1.5); put(me('cable',[('dark',)+tube([(-52,235,29),(-49,228,5),(-47,224,-11)],.05,4)]),0,0,0)
    smokem('gs',(1.05,.80,.60),.9,(.30,.25,.27),soft=.42,rim=.5); smokem('gs2',(.80,.58,.46),.55,(.27,.23,.26),soft=.7,k=1.7,rim=.4); smokem('coal',(.36,.24,.21),.85,(.055,.045,.06),soft=.5,rim=.25); smokem('steam',(1.1,.86,.68),.9,(.42,.34,.36),soft=.45,rim=.5); smokem('fv',fire=1,a=.95,k=1.5,soft=.3,e=5); smokem('dirt',(.32,.22,.17),.95,(.07,.05,.05),soft=.3,k=2.6)
    for (gx,gy),sc in(((14.6,7.4),1.),((22.6,9.6),1.1)):
        z=H(h,gx,gy)+1.25; puff('fv',gx+.12,gy+2.0,z+.05,.75*sc,.8,.5*sc); light('POINT',(gx+.2,gy+2.3,z+.2),None,(1,.55,.22),900,.3)
        for k in range(8): puff('gs',gx+.3+RNG.normal(0,.35)+k*.28,gy+2.6+k*.75,z+.1+k*.16,.7+k*.17,1,.5+k*.12,.95-k*.05)
    for k in range(5): puff('gs2',2.5+k*1.7,7+k*1.4,H(h,1.9,3)+1.7+k*.35,1.6+k*.4,1,1.0+k*.2,.75)
    for k in range(17): x=x0+6-k*6.6; puff('steam',x-1,yr(x),zr+8.4+k*1.05+RNG.normal(0,.5),2.1+k*.62,2,1.7+k*.48,1-k*.035)
    for x,y in st:
        for k in range(8): puff('coal',x-10*k-3,y+k*6,-12+42+k*9.5,7+k*5.5,5,6+k*3.8,.9-k*.06)
    for x,y,s in((-17,118,1.3),(52,150,1.5),(-75,180,1.7),(40,120,1.2),(120,330,3),(-150,350,3.2),(10,380,3)):
        z=H(h,x,y) if y<300 else -10; puff('dirt',x,y,z+3.2*s,2.3*s,2,3.6*s); puff('dirt',x+.8*s,y,z+6*s,2.8*s,2,2.8*s,.8); puff('fv',x,y-.5,z+1.2*s,1.7*s,1.5,1.4*s); light('POINT',(x,y-2,z+3*s),None,(1,.5,.2),4000*s,1)
    for x in range(-260,301,70): puff('gs2',x,300,-6,46,20,8,.7)
    light('SUN',dir_=-A(sun),e=4.6,col=(1,.56,.30),size=.03); light('SUN',dir_=(.2,.8,-.75),e=.55,col=(.65,.75,1),size=.6); world((.72,.46,.34),(.22,.24,.32),(.10,.08,.07),sun,(2.2,.95,.40),4,.85)
    camera(cam,(3.4,22,3.35),28,dof=9,fstop=8); render('paris',mist=(1,5000),**q)

def cmap(q):
    E=np.load('/tmp/elev.npy'); CS=.82; lo0=104.; mats(PAL)
    def samp(x,y):
        lon=np.asarray(x)/CS+lo0; lat=np.clip(np.asarray(y),-1.5,65); px=(lon+180)/360*8192-14*256; py=(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)/2*8192-8*256; px=np.clip(px,0,E.shape[1]-2); py=np.clip(py,0,E.shape[0]-2); i=px.astype(int); j=py.astype(int); u=px-i; v=py-j
        return (E[j,i]*(1-u)+E[j,i+1]*u)*(1-v)+(E[j+1,i]*(1-u)+E[j+1,i+1]*u)*v
    cam=(17.5,8.5,15.0); drop=lambda x,y:((x-cam[0])**2+(y-cam[1])**2)/1500.
    def land(x,y): e=samp(x,y); return np.where(e>0,(e/1000)**.82*.215+.02,np.maximum(e/1000*.12,-.4)-.01)
    h=lambda x,y:land(x,y)-drop(x,y)
    F=dict(秦='#2b2b33',楚='#9c2f22',齐='#7a4b8c',燕='#3b6ea5',匈奴='#b8862f',东胡='#6b7f4f',月氏='#b06a4a',百越='#3f8f7c',朝鲜='#8aa3b8',西域='#c9a86a',丁零='#7d8894',孔雀='#d08a2e',大夏='#7a6fae',帕提亚='#a35d7a',塞琉古='#3f78a8',托勒密='#d8c24a',马其顿='#5a9a5a',罗马='#b3261c',迦太基='#e4ddcf',高卢='#4f8a4f',日耳曼='#6f6a5a',斯基泰='#a88a5a',康居='#9a8a6a',倭='#8f9a7a',羌='#8d7f9a',诸部='#8b8f6a')
    C=[('羌',98.5,33),('羌',91,31),('羌',84.5,32),('诸部',101.5,24.5),('诸部',101,17),('诸部',105.5,12.5),('诸部',96,20.5),('诸部',103,19.5),('诸部',121,23.7),('秦',108.7,34.3),('秦',107,32.6),('秦',104,30.6),('秦',107.2,29.4),('秦',112.5,37.9),('秦',114.5,36.6),('秦',114.3,34.9),('秦',111.6,33.2),('秦',112.2,30.4),('秦',104.4,35.2),('秦',116.4,39.8),('秦',109.6,37.4),('楚',116.6,32.4),('楚',117.6,34.2),('楚',120.4,31.2),('楚',113,27.8),('楚',116,29),('齐',118.3,36.8),('齐',120.8,36.9),('燕',123.2,41.4),('百越',113.3,23.4),('百越',118.9,26),('百越',109.5,24.4),('百越',105.8,21.2),('匈奴',103,47.3),('匈奴',108.5,42),('匈奴',112.5,45),('匈奴',96,46.5),('东胡',119.5,45),('东胡',125,46.5),('月氏',100.4,38.8),('月氏',95,40.2),('朝鲜',126.4,39.4),('朝鲜',128,36),('西域',88.5,41),('西域',81.5,41.6),('西域',79.9,37.1),('丁零',92,53),('丁零',106,53),('丁零',120,53),
     ('孔雀',85.1,25.6),('孔雀',73,33),('孔雀',75.8,23.2),('孔雀',85,20.3),('孔雀',77,16),('孔雀',77.5,28.5),('孔雀',69,26),('大夏',67,36.6),('大夏',70,39.8),('帕提亚',57,38),('塞琉古',44.5,33.1),('塞琉古',48.5,34.8),('塞琉古',37,36.5),('塞琉古',53,30),('塞琉古',30,38.5),('塞琉古',60,31),('托勒密',30,30.5),('托勒密',32.6,25),('托勒密',35,31.5),('马其顿',22.5,40.8),('罗马',12.5,42),('罗马',15,38),('罗马',10,44.8),('迦太基',9.5,35),('迦太基',0,34),('迦太基',-3,38),('高卢',3,46.5),('日耳曼',12,51),('斯基泰',34,47),('斯基泰',48,49),('康居',66,46),('康居',76,48),('倭',133,34.5),('倭',138,36),('倭',131,32.5)]
    lin=lambda c:A([((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5)]); names=list(F); cols=A([lin(F[n]) for n in names]); sx=A([(a[1]-lo0)*CS for a in C]); sy=A([a[2] for a in C]); own=A([names.index(a[0]) for a in C])
    na,nr=1100,900; aa=np.linspace(-1.15,.75,na)-.62; rr=5*(140/5)**np.linspace(0,1,nr); Rr,Aa=np.meshgrid(rr,aa,indexing='ij'); X=cam[0]+np.sin(Aa)*Rr; Y=cam[1]+np.cos(Aa)*Rr; e=samp(X,Y); Z=h(X,Y)
    wx=X+(fbm(X*.5,Y*.5,4,s=2)-.5)*3.0+(fbm(X*2.2,Y*2.2,3,s=5)-.5)*.6; wy=Y+(fbm(X*.5+9,Y*.5,4,s=3)-.5)*3.0+(fbm(X*2.2+5,Y*2.2,3,s=6)-.5)*.6
    d1=np.full(X.shape,1e9); o1=np.zeros(X.shape,int); s1=np.zeros(X.shape,int)
    for k in range(len(C)): d=np.hypot(wx-sx[k],wy-sy[k]); m=d<d1; d1=np.where(m,d,d1); s1=np.where(m,k,s1)
    o1=own[s1]; df=np.full(X.shape,1e9); dp=np.full(X.shape,1e9)
    for k in range(len(C)): d=np.hypot(wx-sx[k],wy-sy[k])-d1; dp=np.where(s1!=k,np.minimum(dp,d),dp); df=np.where(own[k]!=o1,np.minimum(df,d),df)
    lon=X/CS+lo0; n1=fbm(X*.6,Y*.6,5,s=8); n2=fbm(X*4,Y*4,4,s=9); G=lambda a,b,sa,sb:np.exp(-(((lon-a)/sa)**2+((Y-b)/sb)**2))
    dry=np.clip(G(84,39.5,9,3.2)*1.3+G(104,42.5,11,3.4)*1.1+G(10,24,34,8.5)*1.5+G(46,24,12,8)*1.4+G(58,33,10,5)*.9+G(62,42,10,5)*.8+G(72,27,4,3)*.8+G(90,37,9,3)*.45+(n1-.5)*.7,0,1)
    cold=np.clip((Y-50)/9+(n1-.5)*1.5,0,1); step=np.clip((Y-39)/6+(n1-.5)*1.6,0,1)
    mx=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
    base=mx(np.broadcast_to(lin('#5e7a37'),X.shape+(3,)),lin('#8f9150'),step*.8); base=mx(base,lin('#4c6430'),np.clip((n1-.42)*4,0,1)*(1-dry)*.8); base=mx(base,lin('#cfa869'),dry); base=mx(base,lin('#5d6b4a'),cold*.7); base=mx(base,lin('#8d7a5e'),np.clip((e-1300)/2200,0,1)*.85); base=mx(base,lin('#eef0f2'),np.clip((e+(n2-.5)*1600-(5000-55*np.clip(Y-32,0,40)))/900,0,1)); base=base*(.72+.56*n2)[...,None]
    fc=cols[o1]; edge=np.exp(-df/.55); base=mx(base,fc,np.clip(.26+.62*edge,0,.86)); line=np.clip(1-dp/.075,0,1)*.55; base=mx(base,lin('#1c140c'),line); fl=np.clip(1-df/(.10+.0009*Rr),0,1); base=mx(base,np.clip(fc*2.0+.10,0,1),fl*.95)
    sd=np.clip(-e/3500,0,1)**.45; sea=mx(np.broadcast_to(lin('#3b7c84'),X.shape+(3,)),lin('#0d2c40'),sd)*(.85+.3*n1)[...,None]
    i=np.arange(nr-1)[:,None]*na+np.arange(na-1); i=i.ravel(); f=np.stack([i,i+1,i+na+1,i+na],1)[:,::-1]
    for nm,z,col,ro in(('land',Z,base,.9),('sea',-drop(X,Y),sea,.6)):
        m=bpy.data.materials.new(nm); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; at=nt.nodes.new('ShaderNodeVertexColor'); at.layer_name='Col'; nt.links.new(at.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=ro
        nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=9 if nm=='sea' else 14; nz.inputs['Detail'].default_value=6; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.25 if nm=='sea' else .35; bp.inputs['Distance'].default_value=.05; g=nt.nodes.new('ShaderNodeNewGeometry'); nt.links.new(g.outputs['Position'],nz.inputs['Vector']); nt.links.new(nz.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal']); from lib import _M; _M[nm]=m
        M=me(nm,[(nm,np.stack([X,Y,z],-1).reshape(-1,3),f)]); ca=M.color_attributes.new('Col','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',np.c_[np.clip(col.reshape(-1,3),0,1),np.ones(X.size)].astype(np.float32).ravel()); put(M,0,0,0)
    P=lambda lon,lat:((lon-lo0)*CS,lat)
    def city(big): 
        Q=[]; w=1 if big else .7
        for s in(-1,1): Q.append(('plaster',)+boxm((s*w,0,.16),(.09,w,.30))); Q.append(('plaster',)+boxm((0,s*w,.16),(w,.09,.30)))
        for a in(-1,1):
            for b in(-1,1): Q.append(('plaster',)+boxm((a*w,b*w,.25),(.17,.17,.42))); Q.append(('roof',)+lathe([(.34,.66),(.12,.84),(0,.98)],4,(a*w,b*w,0),rot('z',45)))
        Q.append(('wood_red',)+boxm((0,.1,.35),(.42,.30,.38))); Q.append(('roof',)+lathe([(.80,.70),(.34,.95),(0,1.18)],4,(0,.1,0),rot('z',45)))
        if big: Q.append(('wood_red',)+boxm((0,.1,1.2),(.24,.18,.2))); Q.append(('roof',)+lathe([(.52,1.36),(.2,1.55),(0,1.75)],4,(0,.1,0),rot('z',45)))
        r=np.random.default_rng(3)
        for k in range(16 if big else 8): x,y=r.uniform(-w*.75,w*.75,2); Q.append(('brick',)+boxm((x,y,.08),(.12,.10,.12))); Q.append(('roof',)+lathe([(.20,.19),(0,.34)],4,(x,y,0),rot('z',45)))
        return Q
    c1=me('c1',city(True)); c0=me('c0',city(False)); big={(108.7,34.3),(116.6,32.4),(118.3,36.8),(85.1,25.6),(44.5,33.1),(12.5,42),(9.5,35),(30,30.5)}
    for o,a,b in C:
        x,y=P(a,b); 
        if o in('羌','诸部','匈奴','东胡','丁零','康居','斯基泰'): continue
        put(c1 if (a,b) in big else c0,x,y,H(h,x,y)-.02,.5,.55 if (a,b) in big else .42)
    B=lambda col:[('gold',)+lathe([(0,-.10),(.86,-.10),(.90,-.06),(.90,-.02),(.84,0),(0,0)],36),(col,)+lathe([(.905,-.075),(.915,-.05),(.905,-.03)],36)]
    for n in F: mat('fac_'+n,F[n],rough=.7,var=.06)
    def piece(parts,col,base=1.,fh=2.6,scale=1,bs=1.): 
        fl=[('wood_d',)+rod((-.62,-.25,0),(-.62,-.25,fh),.022),('fac_'+col,)+flagm((-.62,-.25,fh-.03),.85,.55,2,(.9,-.35,0),wave=.10,drop=.05),('gold',)+rod((-.62,-.25,fh),(-.62,-.25,fh+.16),.04,.004)]
        return move(B('fac_'+col),None,(0,0,0),bs)+parts+fl
    q0=qin(0,.013); q1=qin(1,.016); trio=lambda a,b:move(a,None,(.12,.22,0))+move(b,None,(-.36,-.30,0),.96)+move(b,None,(.46,-.34,0),.96)
    Pc=[('秦',me('p_q',piece(trio(q0,q1),'秦')),112.2,33.7,-1.75,1.02),('楚',me('p_c',piece(trio(q0,q0),'楚')),117.9,30.9,1.35,1.0),('匈奴',me('p_x',piece(move(mongol(0,.022),None,(0,0,0),.92),'匈奴',fh=3.0,bs=1.25)),107.5,41.6,-2.6,.95),('孔雀',me('p_m',piece(move(elephant(.05,0),None,(0,-.2,0),.62),'孔雀',fh=3.4,bs=1.6)),83,27,-1.0,1.1),('塞琉古',me('p_s',piece(trio(punic(0),punic(1)),'塞琉古')),47,34,-.8,2.1),('罗马',me('p_r',piece(trio(roman(0),roman(2)),'罗马')),12.5,43.5,-.8,3.3),('迦太基',me('p_k',piece(move(elephant(.05,1),None,(0,-.2,0),.62),'迦太基',fh=3.4,bs=1.6)),8,34.5,-.6,2.6)]
    lab=[]
    for n,M,a,b,rz,s in Pc: x,y=P(a,b); z=H(h,x,y)+.10*s; put(M,x,y,z,rz,s)
    for n,a,b in(('秦',109.3,36.0),('楚',115.2,30.3),('齐',120.6,37.9),('燕',123.6,42.6),('匈奴',101.5,44.8),('东胡',120.5,47),('月氏',98,38.6),('百越',112,24.2),('朝鲜',127.5,40.5),('西域',85,39.4),('孔雀',79,22.5),('羌',92,32.5),('帕提亚',58,38.5),('塞琉古',52,32),('罗马',13,46),('迦太基',5,33),('大夏',68,38)): x,y=P(a,b); lab.append([n,x,y,H(h,x,y)+.12])
    # 行军路线
    rt=[(112.2,33.7),(114.2,33.0),(116.0,32.3)]; pts=[]
    for i in range(len(rt)-1):
        for t in np.linspace(0,1,12,endpoint=False): a=rt[i][0]*(1-t)+rt[i+1][0]*t; b=rt[i][1]*(1-t)+rt[i+1][1]*t; x,y=P(a,b); pts.append((x,y,H(h,x,y)+.07))
    mat('route','#ffd27a',emit=2.2); 
    for i in range(6,len(pts)-1,2): put(me('seg',[('route',)+rod(pts[i],pts[i+1],.045,n=6)]),0,0,0)
    smokem('cl',(1.05,.93,.80),.85,(.52,.52,.60),soft=.6,k=1.7,rim=.3)
    for i in range(26): x=-70+i*4.2+RNG.normal(0,1); y=60+RNG.normal(0,2.5)-max(0,x)*.05; puff('cl',x,y,1.2-float(drop(x,y)),6,4,1.7,.9)
    for x,y,s in((27,20,2.0),(30,30,2.4),(5,9.5,1.3),(-6,14,1.7),(-2,34.6,1.6),(-30,50,3.0),(24,49,2.4),(-19,33.5,2.2),(9,40.6,1.1)): 
        for k in range(3): puff('cl',x+RNG.normal(0,s*.6),y+RNG.normal(0,s*.4),1.9-float(drop(x,y))+RNG.normal(0,.1),s,s,s*.32,.8)
    sun=(-1,-.45,.62); light('SUN',dir_=-A(sun),e=5.6,col=(1,.82,.60),size=.02); world((.85,.74,.62),(.36,.48,.66),(.2,.2,.2),sun,(1.2,.8,.4),5,.62)
    camera(cam,(-3.6,34.5,-1.0),27,dof=24,fstop=.09); render('cmap',mist=(1,300),meta=dict(labels=lab),**q)
