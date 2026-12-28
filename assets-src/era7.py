"""第七批部件：明朝嘉靖万历（长枪、狼筅、镋钯、三眼铳、包头巾、红笠盔）与印加（投石索、套石索、星锤、长柄铜斧、藤盔、挂布方盾）。上色在 eracfg11.py"""
from era2 import *
from era2 import shaft,leaf,plate_
from man import normals
import era5 as E5, era6 as E6
from era5 import tb,rodp,hair5
HAT11={'tou','lizi','cane','oref','llau','anti'}
# ---------- 明朝兵器 ----------
def tass(hi,r=.036,L=.13,nm='tassl'):
    V,F=lathe([(.015,hi+.01),(r*.75,hi-.02),(r,hi-L*.75),(r*.55,hi-L)],8); return Part(nm,V,F,uvw(V,F,.4,.70-hi*.4),wpn(V),'musket')
def qiang():
    """长枪：通长近一丈五，白蜡杆根粗梢细，小枪头带红缨"""
    P=[]; tb(P,'shaft',[(0,-1.06,0),(0,.4,0),(0,1.8,0),(0,3.18,0)],[.0205,.0185,.0150,.0105],7,.39,0); return joinp(P+[leaf(3.18,.15,.016),tass(3.17)])
def xian():
    """狼筅：连枝大毛竹，枝条往梢头斜伸，梢上安小枪头。近处看得见枝叶，远处只留主枝"""
    import random; R=random.Random(7); P=[]; tb(P,'bamb',[(0,-1.06,0),(0,.3,0),(0,1.6,0),(0,3.30,0)],[.0235,.0215,.0175,.0100],8,.39,0); P.append(leaf(3.30,.17,.015))
    for i in range(11):
        y=1.18+i*.185; n=4; L=(.60-.030*i)
        for j in range(n):
            a=j*2*math.pi/n+i*2.4+R.uniform(-.25,.25); d=np.array([math.sin(a),0,math.cos(a)]); up=.62+.10*R.random(); l=L*R.uniform(.82,1.1); q=lambda t,s=0.:tuple(np.array([0,y,0])+d*l*t*.86+np.array([0,1,0])*(l*up*t+.05*t*t)+np.cross(d,[0,1,0])*s)
            tb(P,'xbr'+('0' if j%2==0 else '1'),[q(0),q(.5,.012),q(1.,-.01)],[.0052,.0040,.0014],3,.5,-y+.55)
            for k,t in enumerate((.42,.62,.80)):
                b=np.array(q(t)); s=(1 if k%2 else -1); w=np.cross(d,[0,1,0])*s; e=b+(d*.55+w*.75+np.array([0,.62,0]))*l*.34; nm='xbr'+('2' if k!=1 else '1'); tb(P,nm,[tuple(b),tuple((b+e)/2+np.array([0,.01,0])),tuple(e)],[(.0024,.0024),(.0016,.0105),(.0005,.0012)],4,.62,-y+.75)
    for p in P: # 枝条全挤进兵器贴图边上的一条，不和竹竿、别的部件抢位置
        if p.name[:3]=='xbr': V=p.V; y0=V[:,1].min(); p.UV=planar_uv(np.c_[(V[:,1]-y0)*.8+(.30 if p.name!='xbr2' else -.20),(V[:,2]+.6)*.028+.050,V[:,0]],p.F,'musket',(0,1),box=((-.42,-.09),(1.55,.09)))
    return joinp(P)
def tang():
    """镋钯：中间一支正锋，两旁月牙横股朝上，可以架住倭刀，也能搁火箭"""
    hi=1.16; P=[shaft(-.78,hi,.0165)]; t=np.linspace(-1,1,13); out=[(.185*math.sin(a*1.28),hi+.06+.150*(1-math.cos(a*1.28))) for a in t]; inn=[(.158*math.sin(a*1.22),hi+.115+.118*(1-math.cos(a*1.22))) for a in t[::-1]]
    P.append(plate_(out+inn,.0065)); P.append(leaf(hi,.30,.017)); V,F=lathe([(.017,hi-.10),(.021,hi-.05),(.021,hi+.05),(.012,hi+.09)],8); P.append(Part('phead',V,F,uvw(V,F,1.,-hi+1.0),wpn(V),'musket')); return joinp(P)
def sanyan():
    """三眼铳：三根短铁管品字形铸在一起，几道箍，后头插木柄；打空了抡起来当锤使"""
    P=[shaft(-.34,.40,.0165)]; 
    for i in range(3): a=i*2*math.pi/3; x,z=.0205*math.sin(a),.0205*math.cos(a); tb(P,'barrel',[(x,.36,z),(x,.42,z),(x,.80,z),(x,.815,z)],[.0195,.0200,.0185,.0205],8)
    for y in(.44,.60,.785): V,F=lathe([(.036,y-.012),(.0425,y-.010),(.0425,y+.010),(.036,y+.012)],12); P.append(Part('band',V,F,uvw(V,F),wpn(V),'musket'))
    V,F=lathe([(.018,.32),(.030,.35),(.036,.38)],10); P.append(Part('band',V,F,uvw(V,F),wpn(V),'musket')); return joinp(P)
# ---------- 印加兵器 ----------
def star(y,r=.050,t=.020,n=6,nm='starh',m=.52):
    """带孔星形锤头：套在木柄上，六个钝尖"""
    V=[];F=[]; K=2*n; P0=[(r*(1 if i%2==0 else m)) for i in range(K)]
    for yy,q in((y-t,.42),(y-t*.55,.86),(y,1.),(y+t*.55,.86),(y+t,.42)):
        for i in range(K): a=i*2*math.pi/K; V.append((P0[i]*q*math.sin(a),yy,P0[i]*q*math.cos(a)))
    for j in range(4):
        for i in range(K): F.append([j*K+i,j*K+(i+1)%K,(j+1)*K+(i+1)%K,(j+1)*K+i])
    F.append(list(range(K))[::-1]); F.append([4*K+i for i in range(K)]); V=np.array(V); return Part(nm,V,F,planar_uv(V,F,'musket',(0,2),sub_=(.80,0,.2,.33)),wpn(V),'musket')
def mace(): return joinp([shaft(-.13,.60,.0150),star(.555)])
def champi():
    """长柄战斧：铜斧刃，柄头再套一枚星锤，尖端露出"""
    hi=1.18; P=[shaft(-.62,hi,.0165)]; P.append(plate_([(-.016,hi-.115),(.022,hi-.118),(.070,hi-.140),(.128,hi-.185),(.150,hi-.095),(.128,hi-.005),(.070,hi-.050),(.022,hi-.072),(-.016,hi-.075)],.0085)); P.append(plate_([(-.012,hi-.110),(-.070,hi-.112),(-.074,hi-.080),(-.012,hi-.080)],.0085)); P.append(star(hi-.015,.044,.018)); P.append(leaf(hi-.03,.12,.013)); return joinp(P)
def tumi():
    """贵族短柄铜斧：丁字形斧头捆在木柄上，柄上缠羽"""
    hi=.54; P=[shaft(-.14,hi,.0145)]; P.append(plate_([(-.030,hi-.092),(.020,hi-.090),(.066,hi-.108),(.104,hi-.150),(.124,hi-.070),(.104,hi+.012),(.066,hi-.032),(.020,hi-.050),(-.030,hi-.048)],.0080)); tb(P,'fth',[(0,hi-.27,0),(0,hi-.24,0),(0,hi-.17,0),(0,hi-.155,0)],[.016,.026,.021,.016],8,.4,0); return joinp(P)
def ispear():
    """长矛：硬木杆，铜矛头，矛头下一圈羽毛"""
    P=[]; tb(P,'shaft',[(0,-1.06,0),(0,.5,0),(0,1.7,0),(0,2.55,0)],[.0165,.0165,.0150,.0125],7,.39,0); P.append(leaf(2.55,.20,.021)); tb(P,'fth',[(0,2.18,0),(0,2.24,0),(0,2.42,0),(0,2.46,0)],[.014,.040,.022,.013],8,.4,0); return joinp(P)
def sling():
    """投石索（warak'a）：两股毛绳，中间编成兜，石头躺在兜里。原点在手里"""
    P=[]
    for sx in(1,-1): tb(P,'cord',[(0,-.02,0),(sx*.006,.14,.004),(sx*.018,.40,0),(sx*.024,.56,0)],[.0042,.0036,.0036,.0050],5,.5,0)
    tb(P,'cord',[(0,-.02,0),(.004,-.10,.010),(-.004,-.19,.004)],[.0042,.0030,.0045],4,.5,0)
    V,F=lathe([(.006,.54),(.030,.575),(.036,.605),(.026,.640),(0,.652)],9); P.append(Part('pouch11',V,F,uvw(V,F,.5,0),wpn(V),'musket')); V,F=lathe([(0,.558),(.022,.575),(.027,.600),(.020,.624),(0,.632)],9); V[:,2]+=.014; P.append(Part('stone11',V,F,uvw(V,F,.6,0),wpn(V),'musket')); return joinp(P)
def bola():
    """套石索（ayllu）：三根绳各拴一颗石球，一颗攥在手里，两颗甩起来"""
    P=[]
    for sx,L in((.030,.62),(-.030,.55)):
        tb(P,'cord',[(0,0,0),(sx*.5,L*.5,0),(sx,L-.03,0)],[.0042,.0036,.0040],5,.5,0); V,F=lathe([(0,L-.036),(.024,L-.024),(.034,L),(.024,L+.024),(0,L+.036)],10); V[:,0]+=sx; P.append(Part('stone11',V,F,uvw(V,F,.6,0),wpn(V),'musket'))
    V,F=lathe([(0,-.034),(.022,-.022),(.030,0),(.022,.022),(0,.034)],9); P.append(Part('stone11',V,F,uvw(V,F,.6,0),wpn(V),'musket')); return joinp(P)
# ---------- 盾 ----------
def _inq(sh,r,H,Q,s,c):
    q=(abs(s)**12+abs(c)**12)**(-1/12); X,Y=s*q*r,c*q*Q
    return (X*(1 if Y>-.20 else .93),Y)
E5.SH['inq']=(.235,.235,.52,.030,.045,'inq','cyl'); E5.EDGE['inq']=_inq   # 上半是蒙皮方盾，下半是垂下来的织锦挂布
# ---------- 帽、盔 ----------
def ring(rad,y,name,s,n=26,sx=.93,sz=1.13):
    V,F=lathe([(rad[0],y[0]),(rad[1],y[1]),(rad[2],y[2]),(rad[3],y[3])],n,sx,sz); return Part(name,pl(V),F,planar_uv(V,F,'hat',(0,1),sub_=s),hd_(V),'hat')
def disc_(x,r,nm='ear11'):
    """大耳环：竖着的圆盘塞在耳垂里"""
    V=[(x,0,0)]; n=10; V+=[(x+(.006 if x>0 else -.006),r*math.cos(i*2*math.pi/n),r*math.sin(i*2*math.pi/n)) for i in range(n)]+[(x-(.010 if x>0 else -.010),r*.9*math.cos(i*2*math.pi/n),r*.9*math.sin(i*2*math.pi/n)) for i in range(n)]; F=[[0,1+i,1+(i+1)%n] for i in range(n)]+[[1+i,1+n+i,1+n+(i+1)%n,1+(i+1)%n] for i in range(n)]; V=np.array(V)+[0,-.062,.004]
    if (normals(V,F)[0]*[x,0,0]).sum()<0: F=[f[::-1] for f in F]
    return Part(nm,pl(V),F,planar_uv(V,F,'hat',(2,1),sub_=SP_),hd_(V),'hat')
def feat(n,a0,a1,h,w,nm='feat11',y=.060,z=.02,lean=0.,s=SC_):
    """一排立着的羽毛，扇形散开"""
    P=[]
    for i in range(n):
        a=a0+(a1-a0)*(i/(n-1) if n>1 else .5); k=1-.22*abs(i/(n-1)*2-1) if n>1 else 1; sx,cy=math.sin(a),math.cos(a); L=h*k; b=np.array([sx*.085,y+.030*cy,z]); P+=plume([tuple(b),tuple(b+np.array([sx*L*.45,cy*L*.5,-lean*L*.3])),tuple(b+np.array([sx*L*.85,cy*L*.88,-lean*L*.8])),tuple(b+np.array([sx*L*.92,cy*L,-lean*L]))],[(.005,.003),(w,.0035),(w*.9,.003),(w*.15,.002)],nm+('a' if i%2 else ''),s,6)
    return P
def hat11(k,c):
    P=[]
    if k=='tou': # 包头巾：白布裹顶，额前压一道，脑后打结垂两条短尾
        P+=dome('hat',[(.094,-.040),(.101,-.038),(.105,-.008),(.103,.032),(.090,.068),(.060,.092),(.026,.100),(0,.101)],22,.92,1.12); P.append(ring((.101,.110,.110,.102),(-.030,-.026,.006,.012),'band2',(0,.21,1,.10)))
        P+=plume([(.020,-.012,-.112),(.030,-.004,-.130),(-.016,-.004,-.134),(-.026,-.014,-.114)],[.010,.017,.017,.010],'knot',SP_,6)
        for sx in(1,-1): P+=plume([(sx*.010,-.010,-.126),(sx*.026,-.060,-.140),(sx*.032,-.130,-.142)],[(.006,.006),(.018,.004),(.022,.003)],'knot',SP_,5)
    elif k=='lizi': # 笠形盔：铁胎髹朱，檐往下斜，顶上一撮红缨
        P+=dome('hat',[(.097,-.030),(.103,-.030),(.104,.004),(.098,.042),(.080,.078),(.048,.102),(.018,.114),(.009,.128),(0,.130)],24,.93,1.12)+brimr(.050,.026,y=-.026); P+=plume([(0,.124,0),(0,.150,0),(0,.166,-.010),(0,.140,-.050),(0,.090,-.080)],[.005,.016,.020,.018,.005],'plume',SC_,7)
    elif k in('cane','oref'): # 藤条编盔：圆顶，额上一道彩带；大耳贵族再插一排羽毛
        P+=hair5()+dome('hat',[(.099,-.020),(.107,-.020),(.110,.004),(.108,.040),(.096,.078),(.066,.110),(.030,.126),(0,.130)],24,.93,1.12); P.append(ring((.105,.1135,.1135,.108),(-.018,-.014,.012,.016),'band2',(0,.21,1,.10)))
        if k=='cane': P+=plume([(0,.120,.0),(0,.150,.0),(0,.176,-.004)],[(.010,.010),(.020,.018),(.014,.012)],'feat11',SC_,7)
        else: P+=feat(9,-1.15,1.15,.15,.017,y=.070,z=.0)
    elif k=='llau': # 印加王的 llautu：几圈细绳，额前一排红流苏，两根黑白羽
        P+=hair5(); P.append(ring((.103,.114,.114,.104),(.014,.018,.050,.054),'band2',(0,.21,1,.10))); P+=sheet('fring',lambda u,v:((u-.5)*.105,.026-.058*v,.127+.004*v),8,2,'hat',(0,.32,.4,.10),hd_,T=pl); P+=plume([(0,.036,.120),(0,.075,.126),(0,.094,.126)],[(.012,.006),(.020,.010),(.013,.007)],'crest',SP_,7)
        for sx in(1,-1): P+=plume([(sx*.006,.080,.124),(sx*.014,.15,.118),(sx*.024,.225,.104),(sx*.028,.25,.098)],[(.003,.003),(.012,.003),(.014,.003),(.003,.002)],'feat11'+('a' if sx>0 else ''),SC_,6)
    elif k=='anti': # 东部雨林弓手：散发，竹圈上插满鹦鹉羽
        P+=hair5(1.); P.append(ring((.102,.110,.110,.103),(.020,.022,.044,.046),'band2',(0,.21,1,.10))); P+=feat(11,-1.35,1.35,.115,.014,y=.026,z=.055,lean=.25)
    if c.get('ear11') : P+=[disc_(.100,.031),disc_(-.100,.031)]
    return joinp(P)
