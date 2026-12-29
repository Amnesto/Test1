"""1492–1763 各年代的头盔、甲胄、衣裙、盾牌与兵器。几何风格与 man.py 一致，由 paint.py 调用"""
from man import *
def sub_rect(reg,s):
    X,Y,w,h=REG[reg]; return (X+w*s[0],Y+h*s[1],w*s[2],h*s[3])
def guv(nu,nv,rect,p=.008):
    """grid() 的参数 UV：u 横 v 竖"""
    X,Y,w,h=rect; q=lambda i,j:(X+w*(p+(1-2*p)*i/nu),Y+h*(p+(1-2*p)*j/nv)); return [np.array([q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)]) for i in range(nu) for j in range(nv)]
def sheet(name,fn,nu,nv,reg,s,wt,flip=False,two=.004,T=None,back=None):
    """参数曲面做成有正反两面的薄片。wt(V)->权重；back 反面另起部件名"""
    V,F=grid(fn,nu,nv,flip); r=sub_rect(reg,s); U=guv(nu,nv,r); U=[u[::-1] for u in U] if flip else U
    if T is not None: V=T(V)
    N=normals(V,F); W=wt(V); P=Part(name,V,F,U,W,reg); P.rect=r; out=[P]
    if two:
        Q=Part(back or name,V-N*two,[f[::-1] for f in F],[u[::-1] for u in U],W,reg); Q.rect=r; out.append(Q)
    return out
def joinp(L,name=None):
    """同名部件合并成一个"""
    by={}; out=[]
    for p in L: by.setdefault(p.name,[]).append(p)
    for n,q in by.items():
        if len(q)==1: out.append(q[0]); continue
        o=0; V=[];F=[];U=[];W=[]
        for p in q: V.append(p.V); F+=[[i+o for i in f] for f in p.F]; U+=list(p.UV); W.append(p.W); o+=len(p.V)
        P=Part(n,np.concatenate(V),F,U,np.concatenate(W),q[0].reg); P.rect=getattr(q[0],'rect',None); out.append(P)
    return out
hd_=lambda V:one('head',len(V))
TILT=rodr((1,0,0),-.06); pl=lambda V:(np.asarray(V)@TILT.T)+HC
def dome(name,prof,n=22,sx=.90,sz=1.12,fl=0,k=0,v0=0):
    V,F=lathe(prof,n,sx,sz)
    if fl: a=np.arctan2(V[:,0],V[:,2]); V[:,[0,2]]*=(1+fl*np.cos(a*k))[:,None]
    return [Part(name,pl(V),F,cyl_uv(V,F,(0,.32,0),(0,-.05,0),'hat',(0,0,1),v0=v0,v1=.37),hd_(V),'hat')]
def plume(pts,rad,name='plume',s=(.35,.93,.15,.07),n=8):
    V,F=tubeg(pts,rad,n); return [Part(name,pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=s),hd_(V),'hat')]
BR=(0,0,1,.52) # 帽檐占 hat 区上半
def ang(x): return (x+math.pi)%(2*math.pi)-math.pi
def hat2(k):
    P=[]
    if k=='tricorne':
        P+=dome('hat',[(.094,-.034),(.100,-.034),(.102,-.01),(.100,.035),(.088,.066),(.055,.080),(0,.083)])
        def fn(u,v):
            a=u*2*math.pi-math.pi; c=max(math.exp(-(ang(a-q)/w)**2) for q,w in((0,.40),(2.15,.46),(-2.15,.46))); r=.101+.024*v*(1-c)+.112*v*c; y=-.026+(1-c)*(.112*v)+c*(.045*v+.012*v*v); return (math.sin(a)*r*.92,y,math.cos(a)*r*1.12)
        P+=sheet('brim',fn,48,5,'hat',BR,hd_,T=pl)
    elif k in('morion','pot','cabas'):
        cb={'morion':.052,'pot':.020,'cabas':.0}[k]; hh={'morion':1.,'pot':.90,'cabas':1.16}[k]
        P+=dome('hat',[(.098,-.045),(.105,-.045),(.108,-.02),(.107,.03*hh),(.097,.075*hh),(.074,.112*hh),(.040,.135*hh),(0,.142*hh)],24,v0=-.10 if k=='cabas' else 0)
        if cb:
            pr=[(0,-.01,.121),(0,.05*hh,.117),(0,.095*hh,.092),(0,.125*hh,.055),(0,.141*hh,.0),(0,.125*hh,-.055),(0,.095*hh,-.092),(0,.05*hh,-.117),(0,-.01,-.121)]; pr=np.array(pr)
            def cf(u,v): t=u*8; i=min(int(t),7); f=t-i; q=pr[i]*(1-f)+pr[i+1]*f; d=np.array([0,q[1]+.03,q[2]*.55]); d/=np.linalg.norm(d); q=q-d*.006+d*(v*(cb*1.25*math.sin(math.pi*u)**.8+.006)); return (.0035*(1-v),q[1],q[2])
            P+=sheet('crest',cf,16,3,'hat',(.55,.90,.44,.10),hd_,T=pl,two=.007)
        elif 0: P+=plume([(0,.02,.128),(0,.085+cb*.4,.112),(0,.128+cb,.045),(0,.134+cb,-.02),(0,.105+cb*.5,-.09),(0,.03,-.127)],[(.006,.012),(.006,.022),(.006,.030),(.006,.030),(.006,.022),(.006,.012)],'crest',(.55,.93,.2,.07))
        else: P+=plume([(0,.158,0),(0,.175,-.006),(0,.186,-.02)],[.010,.007,.003],'crest',(.55,.93,.2,.07))
        def fn(u,v):
            a=u*2*math.pi-math.pi; q=abs(math.cos(a))**2.4
            if k=='morion': w=.038+.044*q; y=-.040+v*v*(.050*q-.026*(1-q))
            elif k=='pot': w=.058+.012*q; y=-.040-.020*v+.012*q*v
            else: w=.028+.012*q; y=-.040-.010*v
            r=.103+w*v; return (math.sin(a)*r*.92,y,math.cos(a)*r*1.12)
        P+=sheet('brim',fn,36,3,'hat',BR,hd_,T=pl)
    elif k=='lobster':
        P+=dome('hat',[(.099,-.045),(.106,-.045),(.108,-.01),(.105,.04),(.090,.085),(.060,.113),(.025,.125),(0,.128)],32,fl=.022,k=12)
        P+=plume([(0,.12,0),(0,.142,0),(0,.150,0)],[.012,.012,.004],'crest',(.55,.93,.2,.07))
        P+=sheet('brim',lambda u,v:(lambda a,r:(math.sin(a)*r*.92,-.026-.012*v,math.cos(a)*r*1.12))((u-.5)*2.5,.103+.060*v*math.cos((u-.5)*2.0)),12,3,'hat',(0,0,.5,.18),hd_,T=pl)
        P+=sheet('tail2',lambda u,v:(lambda a,r:(math.sin(a)*r*.96,-.040-.135*v,math.cos(a)*r*1.10-.030*v*v))(math.pi+(u-.5)*2.5,.106+.022*v**1.4+.0035*(math.floor(v*4.999)%2)),14,10,'hat',(.5,0,.5,.52),hd_,T=pl)
        for sx in(1,-1): P+=sheet('cheek',lambda u,v:(sx*(.094-.012*v-.004*math.sin(u*3)),-.040-.105*v,-.015+.075*u*(1-.35*v)+.02*v),4,5,'hat',(0 if sx>0 else .25,.2,.25,.3),hd_,flip=sx<0,T=pl)
        P+=plume([(0,-.02,.150),(0,-.028,.158),(0,-.10,.140)],[(.004,.004),(.008,.004),(.006,.003)],'nasal',(.78,.93,.2,.07),6)
    elif k=='close':
        P+=dome('hat',[(.090,-.225),(.098,-.215),(.080,-.185),(.084,-.160),(.099,-.115),(.106,-.05),(.110,.0),(.108,.045),(.094,.085),(.066,.114),(.030,.127),(0,.130)],26,.92,1.16)
        V=P[0].V; m=(V[:,2]>HC[2]+.02)&(np.abs(V[:,1]-1.555)<.09); V[m,2]+=.030*np.exp(-((V[m,1]-1.555)/.045)**2)*np.clip(1-np.abs(V[m,0])/.075,0,1); P[0].V=V
        P+=plume([(0,.03,.135),(0,.095,.115),(0,.138,.045),(0,.140,-.03),(0,.10,-.098),(0,.02,-.130)],[(.005,.010),(.005,.014),(.005,.018),(.005,.018),(.005,.014),(.005,.010)],'crest',(.55,.93,.2,.07))
        P[0].UV=cyl_uv(P[0].V-HC,P[0].F,(0,.32,0),(0,-.24,0),'hat',(0,0,1),v0=-.30,v1=.56)
    elif k in('wide','wide0'):
        P+=dome('hat',[(.096,-.034),(.102,-.034),(.104,-.01),(.100,.045),(.092,.085),(.075,.102),(.04,.108),(0,.106)])
        def fn(u,v):
            a=u*2*math.pi-math.pi; up=math.exp(-(ang(a-1.75)/.75)**2); r=.102+.118*v*(1-.62*up); y=-.028-.006*v+.016*v*math.sin(2*a+.6)+.092*up*v**.9-.016*v*v*(1-up); return (math.sin(a)*r*.94,y,math.cos(a)*r*1.10)
        P+=sheet('brim',fn,40,5,'hat',BR,hd_,T=pl)
        if k=='wide': P+=plume([(.085,.02,.085),(.118,.055,.03),(.125,.085,-.04),(.095,.080,-.115),(.030,.040,-.180),(-.03,-.03,-.215)],[(.008,.018),(.012,.034),(.014,.044),(.014,.046),(.012,.038),(.005,.010)])
    elif k in('beret','beret0'):
        T=rodr((0,0,1),-.20)@rodr((1,0,0),-.10); V,F=lathe([(.092,-.020),(.100,-.022),(.108,.0),(.150,.018),(.163,.034),(.150,.052),(.09,.066),(0,.068)],28,.95,1.05); V=V@T.T; P.append(Part('hat',pl(V),F,cyl_uv(V,F,(0,.32,0),(0,-.05,0),'hat',(0,0,1),v0=.10,v1=.37),hd_(V),'hat'))
        if k=='beret':
            for i,(x,z,d,l) in enumerate(((-.12,.02,-.5,.22),(-.10,-.05,-.2,.25),(-.08,-.10,.15,.20))): P+=plume([(x,.03,z),(x-.028,.03+l*.30,z-.012),(x-.046+d*.03,.03+l*.60,z-.045),(x-.052+d*.07,.03+l*.76,z-.100),(x-.050+d*.11,.03+l*.70,z-.158),(x-.046+d*.14,.03+l*.52,z-.195)],[(.005,.012),(.008,.027),(.009,.036),(.009,.038),(.008,.030),(.003,.010)],s=(.35+.05*i,.93,.05,.07))
    elif k=='mitre':
        def fn(u,v):
            s=max(1-v**2.1,0)**.62; a=(u-.5)*2.62; q=s*(1+.05*math.sin(v*3)); return (math.sin(a)*.108*.95*q,-.034+.292*v,math.cos(a*(.35+.65*s))*.108*(1.14-.02*v)*(.42+.58*(.25+.75*s))-.055*v*v+.004)
        P+=sheet('front',fn,18,10,'hat',(0,.0,.62,.80),hd_,T=pl)
        V,F=lathe([(.098,-.034),(.104,-.034),(.105,.03),(.094,.105),(.066,.180),(.032,.235),(.008,.252),(0,.252)],22,.92,1.10); V[:,2]-=np.clip(V[:,1],0,1)*.10+.004; P.append(Part('hat',pl(V),F,cyl_uv(V,F,(0,.32,0),(0,-.05,0),'hat',(0,0,-1),v0=0,v1=.37),hd_(V),'hat'))
        for a in P[-1].UV: a[:,0]=REG['hat'][0]+REG['hat'][2]*.62+(a[:,0]-REG['hat'][0])*.38
        V,F=lathe([(0,-.018),(.015,-.010),(.020,.005),(.015,.020),(0,.026)],9); P.append(Part('pom',pl(V+[0,.262,-.045]),F,planar_uv(V,F,'hat',(0,1),sub_=(.05,.88,.12,.10)),hd_(V),'hat'))
    elif k=='kolpak':
        V,F=lathe([(.098,-.038),(.113,-.035),(.116,.03),(.119,.10),(.121,.150),(.112,.162),(0,.158)],22,.93,1.10); P.append(Part('hat',pl(V),F,cyl_uv(V,F,(0,.32,0),(0,-.05,0),'hat',(0,0,1),v0=.09,v1=.37),hd_(V),'hat'))
        P+=plume([(-.02,.165,0),(-.09,.170,-.01),(-.128,.115,-.015),(-.134,.03,-.015),(-.128,-.01,-.015)],[(.05,.045),(.045,.040),(.012,.042),(.012,.026),(.008,.008)],'bag',(.55,.88,.25,.12))
        P+=plume([(.02,.14,.128),(.02,.215,.122),(.022,.285,.112),(.024,.315,.105)],[.008,.015,.016,.005])
    elif k=='shell':  # 近卫轻帽 / 边屯兵毡帽
        P+=dome('hat',[(.094,-.034),(.100,-.034),(.103,0),(.107,.09),(.110,.168),(.104,.176),(0,.172)])
        P+=plume([(-.104,.06,.02),(-.120,.10,.0),(-.118,.05,-.05)],[(.006,.020),(.008,.030),(.004,.012)],'bag',(.55,.88,.25,.12))
    elif k in('eagle','jaguar'):
        def fn(u,v): # 罩住头顶、两侧和脑后，正脸从兽口里露出来
            a=u*2*math.pi-math.pi; t=v; f=math.exp(-(a/.80)**4); th=1.62*(1-t)-1.05*t*(1-f)+.12*t*f; r=.128+.006*math.cos(3*a); return (math.sin(a)*math.cos(th)*r*.94,.015+math.sin(th)*r*1.02,math.cos(a)*math.cos(th)*r*1.08-.012)
        P+=sheet('hat',fn,32,12,'hat',(0,0,1,.60),hd_,flip=True,T=pl,two=.006)
        if k=='eagle':
            P+=plume([(0,.085,.075),(0,.088,.155),(0,.060,.215),(0,.015,.240),(0,-.012,.236)],[(.080,.045),(.056,.040),(.034,.030),(.014,.016),(.003,.004)],'beak',(0,.62,.35,.16),12)
            P+=plume([(0,-.158,.050),(0,-.172,.100),(0,-.170,.135),(0,-.164,.148)],[(.058,.009),(.038,.010),(.018,.008),(.004,.003)],'beak',(0,.80,.35,.12),10)
        else:
            P+=plume([(0,.075,.070),(0,.078,.150),(0,.066,.200),(0,.058,.212)],[(.082,.048),(.060,.040),(.044,.030),(.018,.014)],'beak',(0,.62,.35,.16),12)
            P+=plume([(0,-.150,.040),(0,-.170,.110),(0,-.166,.158)],[(.070,.012),(.050,.016),(.018,.008)],'beak',(0,.80,.35,.12),10)
            for sx in(1,-1):
                P+=plume([(sx*.080,.115,.0),(sx*.104,.155,-.006),(sx*.112,.176,-.008)],[(.030,.012),(.020,.010),(.004,.004)],'ear',(.36 if sx>0 else .46,.62,.10,.12))
                for z,l in((.185,.032),(.150,.020)): P+=plume([(sx*.030,.042,z),(sx*.029,.042-l,z+.002)],[.007,.001],'fang',(.58,.62,.08,.08),5)
        n=9 if k=='eagle' else 7
        for i in range(n):
            a=(i-(n-1)/2)*(.20 if k=='eagle' else .24); l=(.17 if k=='eagle' else .15)*(1-.10*abs(a)); P+=sheet('feat',lambda u,v:((lambda s:(math.sin(a)*(.06+l*v)+math.cos(a)*(u-.5)*s,.085+math.cos(a)*(.05+l*v)-math.sin(a)*(u-.5)*s,-.075-.10*v*v+.004*(i%2)))(.040*(.55+.8*v-1.0*v**6*.9))),2,5,'misc',(.60+.4*i/n,.36,.4/n,.62),hd_,T=pl)
    elif k in('azhair','penacho'):
        P+=dome('hat',[(.080,-.115),(.100,-.06),(.104,-.01),(.101,.04),(.084,.078),(.05,.098),(0,.102)],20); V=P[0].V; z=V[:,2]-HC[2]; y=V[:,1]-HC[1]; m=(z>.03)&(y<.032); V[m,2]-=.07; V[m,0]*=.55; V[m,1]=np.maximum(V[m,1],HC[1]+.0); P[0].V=V
        P+=plume([(0,.085,-.02),(0,.135,-.035),(0,.165,-.04),(0,.150,-.075)],[.020,.026,.020,.004],'knot',(.78,.93,.2,.07))
        V,F=lathe([(.101,.012),(.108,.014),(.108,.034),(.101,.036)],20,.90,1.12); P.append(Part('band2',pl(V),F,planar_uv(V,F,'collar',(0,1)),hd_(V),'hat'))
        n,sp,L=(3,.30,.20) if k=='azhair' else (21,.135,.40)
        for i in range(n):
            a=(i-(n-1)/2)*sp; l=L*(1-.16*abs(a)); P+=sheet('feat',lambda u,v:((lambda s:(math.sin(a)*(.05+l*v)+math.cos(a)*(u-.5)*s,.045+math.cos(a)*(.05+l*v)-math.sin(a)*(u-.5)*s,-.055-.10*v*v+.005*(i%2)))((.034 if n<9 else .050)*(.55+.8*v-1.0*v**6*.9))),2,5,'misc',(.60+.4*i/n,.36,.4/n,.62),hd_,T=pl)
    else: P+=hat(k)
    return joinp(P)
# ---------- 身上 ----------
def legw(V,y0=.93,k=.80,span=.30):
    s=np.clip(V[:,0]/.16*.5+.5,0,1); s=s*s*(3-2*s); v=np.clip((y0-V[:,1])/span,0,1)*k; return one('hips',len(V))*(1-v)[:,None]+one('thighL',len(V))*(v*s)[:,None]+one('thighR',len(V))*(v*(1-s))[:,None]
def skirt(lo=.56,gap=.42,gap1=.30,fl=.085,top=.985,r0=.128,pleat=.007,n=44,two=True):
    """长衣下摆：前面敞开，越往下敞得越大。gap 腰处半角，gap1 下摆多出的半角"""
    def fn(u,v):
        g=gap+gap1*v**.8; a=g+u*(2*math.pi-2*g); y=top-(top-lo)*v+.006*math.sin(a*5)*v; pk=pleat*math.sin(a*17)*v*(math.cos(a)<.35); r=r0+fl*v**.85+.026*math.sin(min(v*2.2,1)*math.pi*.5)+pk; return (math.sin(a)*r*1.17,y,-.006+math.cos(a)*r)
    P=sheet('skirt',fn,n,8,'tail',(0,0,1,.70),lambda V:legw(V),flip=True,back='lining' if two else None)
    if two: r=sub_rect('tail',(0,.72,1,.27)); U=guv(n,8,r); P[1].UV=[u for u in U]; P[1].rect=r
    return P
def clipf(V,F,UV,W,g,keep=-1):
    """沿 g=0 把面切开，保留 g*keep>0 的一侧；切口是光滑曲线，不是锯齿"""
    V=list(V); W=list(W); g=list(np.asarray(g,float)*(-keep)); new={}; oF=[]; oU=[]
    def cut(a,b,ua,ub):
        t=g[a]/(g[a]-g[b]); k=(min(a,b),max(a,b))
        if k not in new: new[k]=len(V); V.append(V[a]+(V[b]-V[a])*t); W.append(W[a]+(W[b]-W[a])*t); g.append(0.)
        return new[k],ua+(ub-ua)*t
    for f,u in zip(F,UV):
        q=[];r=[]
        for i in range(len(f)):
            a,b=f[i-1],f[i]; ua,ub=u[i-1],u[i]
            if (g[a]<0)!=(g[b]<0) and g[a]!=0 and g[b]!=0: c,uc=cut(a,b,ua,ub); q.append(c); r.append(uc)
            if g[b]<=0: q.append(b); r.append(ub)
        if len(q)>2 and len(set(q))==len(q): oF.append(q); oU.append(np.array(r))
    use=sorted({i for f in oF for i in f}); m={i:k for k,i in enumerate(use)}; return np.array([V[i] for i in use]),[[m[i] for i in f] for f in oF],oU,np.array([W[i] for i in use])
def shell(parts,src,sel,off,name,reg,s,ax=(0,1),hemw=.012,sm=0):
    """从已有部件上剥一层外壳：护肩、腿甲、裙甲都用它，权重天然吻合。sel(V,N) 返回有符号距离，<0 在内"""
    p=[q for q in parts if q.name==src][0]; N=normals(p.V,p.F); V=p.V+N*(off(p.V)[:,None] if callable(off) else off); G=sel(p.V,N)
    v,g,_,w=clipf(V,p.F,[np.zeros((len(f),2)) for f in p.F],p.W,G)
    if sm: e,bv=bound(g); v=smooth(v,g,sm,.5,bv)
    v,g,w=hem(v,g,w,hemw); P=Part(name,v,g,planar_uv(v,g,reg,ax,sub_=s),w,reg); P.rect=sub_rect(reg,s); return [P]
def cuirass(A,arm=.155,lo=None,sm=8,front=0):
    """胸背甲：袖窿与领口都是切出来的弧线"""
    q=[p for p in A if p.name=='torso'][0]; V=smooth(q.V,q.F,sm,.5,(),None); N=normals(V,q.F); V=V+N*.017; V[:,2]+=np.exp(-((V[:,1]-1.14)/.11)**2)*np.clip(V[:,2]*8,0,1)*.024
    ax_=np.abs(q.V[:,0]); y=q.V[:,1]; w=arm+.012-.050*np.exp(-((y-1.335)/.060)**2)-.030*np.clip((y-1.34)/.05,0,1); nk=np.where(q.V[:,2]>0,1.352+.55*np.clip(ax_-.035,0,.07),1.385+.10*np.clip(ax_-.03,0,.07)); G=np.maximum(ax_-w,(y-nk)*.9)
    if front: G=np.maximum(G,-(q.V[:,2]+.012)*.9) # 只有前片：普鲁士、奥地利胸甲骑兵
    v,g,u,wt=clipf(V,q.F,q.UV,q.W,G); v2,g2,u2,w2=clipf(q.V,q.F,q.UV,q.W,G+.016,1); e,bv=bound(g); v=smooth(v,g,3,.3,bv)
    m=len(v); h,gh,wh=hem(v,g,wt,.016); gh=gh[len(g):]; c=Part('cuirass',h,g+gh,u+[np.repeat(u[0][:1],len(f),0) for f in gh],wh,'torso'); return [p for p in A if p.name!='torso']+[Part('torso',v2,g2,u2,w2,'torso'),c]
def tassets(A,lo=.62,off=.030):
    out=[]
    for s,sx in(('L',1),('R',-1)): out+=shell(A,'leg'+s,lambda V,N,sx=sx:np.max([lo+.10*np.clip(np.abs(V[:,0]*sx-.10)-.05,0,1)-V[:,1],V[:,1]-.99,(-.25-N[:,2])*.05,.012-V[:,0]*sx+.10*np.clip(.80-V[:,1],0,1)],axis=0),lambda V:off+.012*np.clip((.95-V[:,1])/.3,0,1),'tasset','pack',(0 if sx>0 else .25,0,.25,.55),(0,1),.014,3)
    for p in out: v=np.clip((.99-p.V[:,1])/.12,0,1)[:,None]; p.W=p.W*v+one('hips',len(p.V))*(1-v)
    return joinp(out)
def pauldrons(A,r=.135,off=.020):
    out=[]
    for s,sx in(('L',1),('R',-1)):
        c0=RJ[BI['uarm'+s]]+np.array([sx*.03,-.03,0]); out+=shell(A,'arm'+s,lambda V,N,c0=c0:np.linalg.norm(V-c0,axis=1)-r,off,'paul','pack',(0 if sx>0 else .25,.56,.25,.42),(0,1),.016,4)
    return joinp(out)
def puff(A,lo=.52,amt=.050,top=.94):
    """灯笼裤：膝上鼓起，在 lo 处收紧"""
    for s,sx in(('L',1),('R',-1)):
        p=[q for q in A if q.name=='leg'+s][0]; V=p.V.copy(); a=RJ[BI['thigh'+s]]; b=RJ[BI['shin'+s]]; t=np.clip((top-V[:,1])/(top-lo),0,1); k=np.where((V[:,1]<top)&(V[:,1]>lo),np.sin(math.pi*np.clip(t,0,1)**1.25)**.7,0); ax=a+(b-a)*np.clip((a[1]-V[:,1])/(a[1]-b[1]),0,1.2)[:,None]; d=V-ax; d[:,1]=0; l=np.maximum(np.linalg.norm(d,axis=1),1e-4); inn=np.clip(-d[:,0]*sx/l,0,1); m=amt*(1-.55*inn)*(1+.22*(fbm(V[:,0]*22+V[:,2]*20,V[:,1]*16,3,s=77)-.5)*2); V+=d/l[:,None]*(k*m)[:,None]; V[:,0]=np.where(V[:,0]*sx<.004,V[:,0]*.5+sx*.002,V[:,0]); p.V=V
    return A
def locks(lo=-.19,top=-.030):
    """披肩长发"""
    from era2 import headr,ZC # 从帽沿底下贴着头皮出来，越往下越蓬，一绺一绺的，下缘参差
    def fn(u,v):
        a=math.pi+(u-.5)*3.7; e=abs(u-.5)*2; w=math.sin(a*8+1.3*math.sin(v*5)+v*2.2); t=v*v*(3-2*v); b=lo+.030*e**3+.012*math.sin(a*8+2.)+.008*math.sin(a*13); y=HC[1]+top+(b-top)*v
        h=float(headr(a,max(y,1.44)))+.006; r=h*(1-t)+(.112+.012*math.cos(a+math.pi))*t+.006*w*min(1,v*2.2)*(1-.25*v)+.012*math.sin(v*math.pi)-.006*max(0,v-.8)*5
        return (math.sin(a)*r,y,ZC+math.cos(a)*r-.010*t)
    return sheet('locks',fn,34,10,'misc',(.0,.36,.26,.30),lambda V:(lambda t:one('head',len(V))*(1-t)+one('chest',len(V))*t)(np.clip((1.52-V[:,1])/.10,0,.55)[:,None]),flip=False,two=.006)
def queue():
    V,F=tubeg([(0,1.565,-.075),(0,1.50,-.098),(0,1.42,-.118),(0,1.30,-.140),(0,1.20,-.146)],[.020,.017,.013,.012,.006],7); W=one('head',len(V))*.35+one('chest',len(V))*.65; return [Part('queue',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.0,.36,.08,.30)),W,'misc')]
def fcollar(r=.165):
    """平铺在肩上的白麻布大翻领"""
    def fn(u,v): a=.10+u*(2*math.pi-.20); q=.073+(r-.073)*v; return (math.sin(a)*q*(1.12-.05*v),1.452-.060*v**1.5-.014*max(0,math.cos(a))-.022*v*max(0,math.cos(a)),.018+math.cos(a)*q*.86)
    return sheet('fcol',fn,30,5,'misc',(.55,.36,.44,.62),lambda V:one('chest',len(V))*.75+one('neck',len(V))*.25,flip=True)
def ruff():
    V,F=grid(lambda u,v:(lambda a,q:(math.sin(a)*q,1.462-.012*math.cos(a)+.013*math.sin(a*22)*v,.020+math.cos(a)*q))(u*2*math.pi,.068+.045*v),66,2,True); W=one('neck',len(V))*.6+one('chest',len(V))*.4; return [Part('fcol',V,F,guv(66,2,sub_rect('misc',(.55,.36,.44,.62))),W,'collar'),Part('fcol',V-[0,.012,0],[f[::-1] for f in F],[u[::-1] for u in guv(66,2,sub_rect('misc',(.55,.36,.44,.62)))],W,'collar')]
def apost(A,n=11,a=(.112,1.375),b=(-.165,1.00)):
    """火枪手的十二使徒：斜背带上挂的定装木药筒"""
    T=[p for p in A if p.name=='torso'][0]; out=[]
    for i in range(n):
        t=i/(n-1); x=a[0]+(b[0]-a[0])*t; y=a[1]+(b[1]-a[1])*t; d=np.hypot(T.V[:,0]-x,T.V[:,1]-y); m=(d<.03)&(T.V[:,2]>0); z=T.V[m,2].max() if m.any() else .12; j=np.argmin(np.where(T.V[:,2]>0,d,9)); V,F=lathe([(0,-.034),(.0100,-.033),(.0112,-.004),(.0118,.010),(.0100,.020),(0,.022)],6); V=V+[x+.004*math.sin(i*2.1),y-.045,z+.012]; out.append(Part('apost',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.05*i%.5,0,.05,.12)),np.repeat(T.W[j][None],len(V),0),'misc'))
    V,F=lathe([(0,-.05),(.032,-.05),(.026,-.02),(.012,.03),(0,.034)],8,1,.6); V=V@rodr((0,0,1),.4).T+[-.185,.93,.055]; out.append(Part('apost',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.4,.14,.1,.15)),one('hips',len(V)),'misc')); return joinp(out)
def side_sword():
    P=[]; V,F=tubeg([(.170,.95,-.02),(.200,.76,-.16),(.225,.55,-.32),(.232,.49,-.365)],[(.013,.008),(.012,.007),(.010,.006),(.004,.003)],6); P.append(Part('scab',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.72,0,.1,.3)),one('hips',len(V)),'misc'))
    for q in([(.170,.95,-.02),(.160,1.045,.05)],[(.150,.93,.035),(.190,.985,-.045)]): V,F=tubeg(q,.009,6); P.append(Part('hilt2',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.84,.0,.1,.12)),one('hips',len(V)),'misc'))
    return joinp(P)
def cartbox():
    R=rodr((0,0,1),.10); V,F=box((-.172,.850,-.085),(.036,.072,.115),R); P=[Part('cbox',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.5,0,.2,.3)),one('hips',len(V)),'misc')]; V,F=tubeg([(.165,.93,-.06),(.195,.72,-.14),(.21,.50,-.21)],[(.017,.009),(.015,.008),(.008,.005)],6); return P+[Part('scab',V,F,planar_uv(V,F,'misc',(2,1),sub_=(.72,0,.1,.3)),one('hips',len(V)),'misc')]
def flap():
    """缠腰布垂下的前后两片"""
    out=[]
    for sg,nm in((1,'flapF'),(-1,'flapB')):
        out+=sheet('flap',lambda u,v:((u-.5)*(.13-.02*v),.97-.40*v,sg*(.135+.030*math.sin(v*2)+.004*math.sin(u*12))),4,6,'tail',(0 if sg>0 else .5,0,.5,1),lambda V:one('hips',len(V)),flip=sg<0)
    return joinp(out)
def banner(h=.95):
    """背旗：阿兹特克队长背上的羽毛军标"""
    w=lambda V:one('chest',len(V)); P=[]
    for x in(-.05,.05): V,F=tubeg([(x*.6,1.05,-.150),(x,1.55,-.200),(x*1.2,1.55+h*.45,-.235)],.008,5); P.append(Part('bpole',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.5,.30,.08,.05)),w(V),'misc'))
    P+=sheet('bcloth',lambda u,v:((u-.5)*.46*(1-.10*v),1.62+h*(1-v),-.235-.05*(1-v)+.015*math.sin(u*7)),8,8,'pack',(0,0,.5,1),w); return joinp(P)
def ortho3(a,b): a=np.asarray(a,float)/np.linalg.norm(a); b=np.asarray(b,float); b=b-a*(a@b); b/=np.linalg.norm(b); return a,b,np.cross(a,b)
def lhand():
    """左手静止姿态的 (握点, 拇指方向, 指根方向, 手背朝外法线)"""
    w=RJ[BI['handL']]; kn=b0('finger2-1.L')-b0('finger5-1.L'); kn/=np.linalg.norm(kn); fd=(b0('finger3-1.L')+b0('finger4-1.L'))/2-w; fd=fd-kn*(fd@kn); fd/=np.linalg.norm(fd); kb=(b0('finger3-1.L')+b0('finger4-1.L'))/2; return kb,kn,fd,np.cross(kn,fd)
# 阿达加皮盾的轮廓，照大都会博物馆 27.183.10 一类约 1500 年的实物量：一整面上宽下窄的卵形，正中一道竖棱，上下各一个小缺口。(横, 竖)，以全高为 1
ADG=np.array([(0,.440),(.030,.466),(.059,.480),(.100,.494),(.140,.498),(.238,.461),(.324,.380),(.377,.270),(.390,.147),(.3725,0),(.336,-.135),(.275,-.27),(.189,-.404),(.127,-.478),(.083,-.500),(.042,-.4975),(0,-.480)])*.76
def adarga_rim(a):
    """从盾心沿 a（自正上方量起，左右对称）到盾边的距离"""
    return np.interp(np.abs((np.asarray(a)+np.pi)%(2*np.pi)-np.pi),np.arctan2(ADG[:,0],ADG[:,1]),np.hypot(ADG[:,0],ADG[:,1]))
def shield(r=.29,kind='steel',fr=0,oval=1.,cur=.055,lobe=0):
    c0,up,fd,n=lhand(); x=np.cross(up,n); C=c0+n*.055-fd*.10
    if lobe: n,up=np.array([.517,.769,-.375]),np.array([-.71,.63,.313]); x=np.cross(up,n); C=c0+np.array([-.020,.160,-.112]) # 按骑马端坐时量好：长轴竖直，盾面朝左前方，让开手臂和马脖子
    def at(a,q,z):
        if lobe: e=float(adarga_rim(a))*q/r; return C+x*(math.sin(a)*e)+up*(math.cos(a)*e)+n*(z-.045*min(1,abs(math.sin(a)*e)/.20)) # 沿正中的竖棱微微折起
        return C+x*(math.sin(a)*q)+up*(math.cos(a)*q*oval)+n*z
    w=lambda V:one('handL',len(V)); fn=lambda u,v:at(u*2*math.pi,r*v,cur*(1-v*v)+(.018*math.exp(-(v/.16)**2))); P=sheet('shield',fn,44 if lobe else 28,6,'pack',(.5,0,.5,1),w,flip=False,back='shback',two=.010)
    rc=sub_rect('pack',(.5,0,.5,.72))
    for p in P: # 盾面用平面投影，花纹才画得正
        q=np.c_[(p.V-C)@x,(p.V-C)@up]/r/2.04+.5; q[:,1]=1-(q[:,1]-.5)/oval-.5; p.UV=[np.c_[rc[0]+rc[2]*q[f][:,0],rc[1]+rc[3]*q[f][:,1]] for f in p.F]; p.rect=rc
        if (normals(p.V,p.F)@n).mean()*(1 if p.name=='shield' else -1)<0: p.F=[f[::-1] for f in p.F]; p.UV=[u[::-1] for u in p.UV]
    r2=sub_rect('misc',(0,.70,.28,.28)); P[1].UV=[(np.asarray(u)-[rc[0],rc[1]])/[rc[2],rc[3]]*[r2[2],r2[3]]+[r2[0],r2[1]] for u in P[1].UV]; P[1].rect=r2
    if fr:
        for i in range(9): a0=math.pi+(i-4)*.17; P+=sheet('fringe',lambda u,v:at(a0+(u-.5)*.15*(1-.15*v),r*(.97+fr*v*(1-.05*abs(i-4))),-.004-.03*v),2,3,'pack',(.5+.055*i,.75,.05,.24),w)
    return joinp(P)
# ---------- 兵器：原点仍在右手握点，+y 指向前端 ----------
uvw=lambda V,F,a=1.,b=0.:planar_uv(np.c_[V[:,1]*a+b,V[:,2],V[:,0]],F,'musket',(0,1),box=((-.42,-.09),(1.55,.09)))
wpn=lambda V:one('weapon',len(V))
def pike(lo=-1.06,hi=3.72,r=.0165):
    P=[]; V,F=tubeg([(0,lo,0),(0,lo+.3,0),(0,.5,0),(0,2.4,0),(0,hi,0)],[r*.95,r,r*1.04,r*.92,r*.72],7); P.append(Part('shaft',V,F,uvw(V,F,.39,.0),wpn(V),'musket')); V,F=tubeg([(0,hi-.28,0),(0,hi-.02,0),(0,hi+.04,0),(0,hi+.13,0),(0,hi+.27,0)],[(r*.95,r*.80),(r*.85,r*.75),(.024,.007),(.017,.006),(.001,.001)],6); P.append(Part('phead',V,F,uvw(V,F,1.,-hi+1.0),wpn(V),'musket')); return P
def lance(lo=-.72,hi=2.55,vam=1):
    P=[]; V,F=tubeg([(0,lo,0),(0,-.12,0),(0,-.06,0),(0,.07,0),(0,.16,0),(0,1.2,0),(0,hi,0)],[.019,.030,.017,.017,.034,.026,.015] if vam else [.013,.015,.015,.015,.015,.014,.011],8); P.append(Part('shaft',V,F,uvw(V,F,.55,-.02),wpn(V),'musket')); V,F=tubeg([(0,hi-.10,0),(0,hi+.02,0),(0,hi+.07,0),(0,hi+.20,0)],[(.017,.017),(.013,.013),(.022,.008),(.001,.001)],6); P.append(Part('phead',V,F,uvw(V,F,1.,-hi+1.0),wpn(V),'musket'))
    if vam: V,F=lathe([(.020,.085),(.075,.110),(.078,.116),(.030,.15)],14); P.append(Part('vamp',V,F,uvw(V,F,1.,1.2),wpn(V),'musket'))
    return P
def sword(L=.86,w=.021,taper=.75,basket=0):
    P=[]; V,F=tubeg([(0,.06,0),(0,.06+L*.5,0),(0,.06+L*.86,0),(0,.06+L,0)],[(.0045,w),(.004,w*(1+taper)/2),(.003,w*taper*.8),(.001,.002)],6); P.append(Part('blade',V,F,uvw(V,F,.9,.55),wpn(V),'musket')); V,F=tubeg([(0,-.060,0),(0,.050,0)],.0135,7); P.append(Part('grip',V,F,uvw(V,F,1,-.3),wpn(V),'musket')); V,F=lathe([(0,-.022),(.018,-.014),(.021,0),(.015,.014),(0,.018)],8); V=V+[0,-.075,0]; P.append(Part('hilt',V,F,uvw(V,F,1,-.25),wpn(V),'musket')); V,F=tubeg([(0,.055,-.095),(0,.060,0),(0,.055,.095)],[.006,.008,.006],6); P.append(Part('hilt',V,F,uvw(V,F,1,-.4),wpn(V),'musket'))
    for sg in((1,-1) if basket else (1,)): V,F=tubeg([(0,.055,.07*sg),(sg*.03,.02,.062*sg),(sg*.03,-.03,.045*sg),(0,-.066,.012)],.0045,5); P.append(Part('hilt',V,F,uvw(V,F,1,-.4),wpn(V),'musket'))
    return joinp(P)
def macua():
    """黑曜石刃木剑"""
    P=[]; V,F=tubeg([(0,-.13,0),(0,.09,0),(0,.15,0),(0,.30,0),(0,.66,0),(0,.70,0)],[(.014,.014),(.014,.015),(.013,.030),(.012,.040),(.012,.044),(.008,.030)],8); P.append(Part('stock',V,F,uvw(V,F,1.2,.2),wpn(V),'musket'))
    for sg in(1,-1):
        for i in range(7): y=.20+i*.066; V,F=box((0,y,sg*(.044+.010*min(1,(y-.12)/.2))),(.0045,.030,.020)); V[:,2]+=sg*.006*np.sin(V[:,1]*90+i); P.append(Part('obs',V,F,uvw(V,F,.2,1.0+.03*i),wpn(V),'musket'))
    return joinp(P)
def xbow():
    """钢臂弩"""
    P=[]; V,F=tubeg([(0,-.40,-.040),(0,-.30,-.034),(0,-.12,-.010),(0,0,.002),(0,.25,.010),(0,.44,.012)],[(.017,.034),(.018,.036),(.020,.026),(.019,.022),(.020,.024),(.017,.020)],8); P.append(Part('stock',V,F,uvw(V,F),wpn(V),'musket')); X=np.linspace(-.36,.36,13); V,F=tubeg([(x,.43-.17*(abs(x)/.36)**1.7,.022) for x in X],[(.004+.006*(1-abs(x)/.36),.010+.010*(1-abs(x)/.36)) for x in X],6); P.append(Part('prod',V,F,planar_uv(V,F,'musket',(0,1),sub_=(.78,0,.2,.5)),wpn(V),'musket'))
    for sg in(1,-1): V,F=tubeg([(sg*.355,.265,.022),(0,.115,.032)],.0028,4); P.append(Part('strg',V,F,planar_uv(V,F,'musket',(0,1),sub_=(.70,.5,.05,.4)),wpn(V),'musket'))
    V,F=tubeg([(0,.115,.036),(0,.48,.036),(0,.52,.036)],[.0055,.0055,.001],5); P.append(Part('bolt',V,F,uvw(V,F,1,0),wpn(V),'musket')); V,F=tubeg([(0,.05,-.022),(0,-.06,-.050),(0,-.17,-.066)],.0055,5); P.append(Part('guard',V,F,uvw(V,F),wpn(V),'musket')); V,F=tubeg([(-.035,.46,.012),(-.030,.54,.012),(.030,.54,.012),(.035,.46,.012)],.006,5); P.append(Part('guard',V,F,uvw(V,F),wpn(V),'musket')); return joinp(P)
ROD=NB
def rodw(n,m): W=np.zeros((n,NB+1)); W[:,BI['weapon']]=1-np.asarray(m); W[:,ROD]=np.asarray(m); return W
def bow(L=.70):
    """单体弓：握点在原点，箭指 +z，弦中点随通条骨骼后拉"""
    P=[]; Y=np.linspace(-1,1,17); V,F=tubeg([(0,y*L,-.17*abs(y)**2.0+.012) for y in Y],[(.007+.005*(1-abs(y)),.006+.010*(1-abs(y))) for y in Y],7); P.append(Part('bowst',V,F,uvw(V,F,.9,.5),wpn(V),'musket'))
    for sg in(1,-1): V,F=tubeg([(0,sg*L*.985,-.157),(0,0,-.157)],.0024,4); P.append(Part('strg',V,F,planar_uv(V,F,'musket',(2,1),sub_=(.70,.5,.05,.4)),rodw(len(V),(np.abs(V[:,1])<.01).astype(float)),'musket'))
    V,F=tubeg([(.010,0,-.157),(.010,.0,.50),(.010,0,.60)],[.0042,.0042,.001],5); P.append(Part('bolt',V,F,planar_uv(V,F,'musket',(2,1),sub_=(.0,.6,.4,.3)),rodw(len(V),np.ones(len(V))),'musket')); V,F=box((.010,.0,-.10),(.001,.014,.05)); P.append(Part('fletch',V,F,planar_uv(V,F,'musket',(2,1),sub_=(.42,.6,.1,.3)),rodw(len(V),np.ones(len(V))),'musket')); return joinp(P)
def quiver():
    V,F=tubeg([(-.02,1.02,-.150),(-.075,1.44,-.165)],[(.036,.030),(.044,.036)],8); P=[Part('quiv',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.28,.36,.14,.30)),one('chest',len(V)),'misc')]
    for i in range(7): x,z=.022*math.cos(i*2.4),.020*math.sin(i*2.4); V,F=tubeg([(-.075+x,1.42,-.165+z),(-.088+x*1.4,1.555,-.168+z*1.4)],[.004,.013],4); P.append(Part('fletch2',V,F,planar_uv(V,F,'misc',(0,1),sub_=(.44,.36,.1,.2)),one('chest',len(V)),'misc'))
    return joinp(P)
def matchlock():
    P=[p for p in musket(False) if p.name not in('cock',)]; V,F=tubeg([(.024,.020,.030),(.026,.060,.062),(.024,.095,.060),(.020,.105,.046)],[.004,.004,.004,.006],5); P.append(Part('cock',V,F,uvw(V,F),wpn(V),'musket')); V,F=tubeg([(.026,.095,.060),(.040,.02,.050),(.036,-.10,.0),(.030,-.16,-.06),(.030,-.05,-.10),(.030,.08,-.07)],.0042,5); P.append(Part('match',V,F,uvw(V,F),wpn(V),'musket')); return joinp(P)
