"""前车：两轮的小车，马套在前头，炮尾挂在后头。由 team.py 调用。
a 早年的光架子（一根轴、一根立销，单列用车辕，双列用辕杆）；b 十八世纪到拿破仑战争：矮轮、弯架、上头搁小弹箱；
c 1800 年起的英式、美式：轮子和炮一样大，横着一只长弹箱，炮手坐箱盖；d 钢铁时代：铁毂、钢架、箱门朝后、靠背铁栏"""
import math,json,os,numpy as np,bpy
from anim import rodr
from man import box,tubeg
from paint import hx
from export import dec,pack_lod,lin,ao,Part
import guns as GN
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; GB=ROOT+'game-bin/'
W0=dict(fr=('#59603a','#1c1c1e'),br=('#7a7f84','#1c1c1e'),np=('#565636','#1f2020'),kr=('#4c5964','#2c3438'),gat=('#5a5c44','#2a2c26'),mx=('#6b6440','#3a3426'),
 # 第一次世界大战：各国炮兵的涂装
 wwb=('#5c5f3c','#33352a'),wwf=('#667880','#3a4448'),wwd=('#5b6256','#33393a'),wwu=('#5a5f42','#33362a'),wwi=('#5f6b5c','#343a34'),wwr=('#55603c','#31361f'),wwa=('#6a7072','#3a3e40'))
KIND={}
for g,t in dict(md='a1',rn='a1',ot='a1',sw='a1',qo='a1',dj='a1',fk='a1',gb='a1',mx='a1').items(): KIND[f'lm_{g}1']=(g,t)
KIND['lm_rn']=('rn','a2')
for g,t in dict(pr='b',au='b',gb='b',ep='b',ru='b',re='b',fr='b',br='c',np='c',lh='c',mi='c',ah='c',kr='d',r9='d',gat='d',jp='d',p15='d',h5='d',c75='d',c120='d',k77='d',f105='d',m32='d',wwb='d',wwf='d',wwd='d',wwu='d',wwi='d',wwr='d',wwa='d').items(): KIND[f'lm_{g}']=(g,t)
def build(g,t):
    c=W0.get(g) or (GN.G[g+'_gun']['w'],GN.G[g+'_gun']['i']); W,I=[lin(hx(q)) for q in c]; ST=lin(hx('#3a3c40')); WD=lin(hx('#6a4f30')) if t!='d' else W; P=[]; X=(1,0,0)
    def put(V,F,c,b=0,t_=(9999,9999,60,12),nm='g'):
        w=np.zeros((len(V),2)); w[:,b]=1; p=Part(nm,V,F,[np.zeros((len(f),2)) for f in F],w,'x'); p.col=c; p.t=t_; p.reg='x'; P.append(p)
    def bx(c,h,col=W,a=0.,t_=(12,12,12,0),ax=X): put(*box(c,h,rodr(ax,a)),col,0,t_)
    def tub(p,r,col=I,n=6,t_=(99,40,16,0)): put(*tubeg(p,r,n),col,0,t_)
    big=t in'cd'; y=.74 if big else .56; R=y; f=1 if t=='a1' else 2; hy=.62
    # 车轮
    ns=12
    for s in(1,-1):
        x=s*.76
        def ring(R0,R1,w,k,t_,c):
            V=[];F=[]
            for i in range(k):
                a=2*math.pi*i/k
                for(rr,ww)in((R0,-w),(R1,-w),(R1,w),(R0,w)): V.append((x+ww,y+rr*math.sin(a),rr*math.cos(a)))
            for i in range(k):
                j=(i+1)%k
                for q in range(4): F.append([i*4+q,i*4+(q+1)%4,j*4+(q+1)%4,j*4+q])
            put(np.array(V),[q[::-1] for q in F],c,1,t_)
        fat=.036 if t[0]=='a' else .032; ring(R-.095,R-.015,fat,22,(9999,180,0,0),W); ring(R-.018,R,fat+.003,22,(9999,110,0,0),I)
        if t=='d': put(*tubeg([(x-.13,y,0),(x-.05,y,0),(x-.045,y,0),(x+.045,y,0),(x+.05,y,0),(x+.13,y,0),(x+.15,y,0)],[.055,.060,.120,.120,.060,.055,.040],12),I,1,(99,40,10,0),'hub')
        else: put(*tubeg([(x-.15,y,0),(x-.04,y,0),(x+.04,y,0),(x+.15,y,0)],[.070,.098,.098,.065],10),W,1,(99,40,10,0),'hub')
        for i in range(ns): a=2*math.pi*(i+.5)/ns; put(*tubeg([(x,y+.07*math.sin(a),.07*math.cos(a)),(x,y+(R-.08)*math.sin(a),(R-.08)*math.cos(a))],[(.022,.030),(.018,.023)],5),W,1,(16,8,3,0),'sp')
        for lv in(2,3): k=16 if lv==2 else 10; V=np.array([(x,y+rr*math.sin(2*math.pi*i/k),rr*math.cos(2*math.pi*i/k)) for i in range(k) for rr in(R-.11,R)]); F=[[2*i,2*i+1,2*((i+1)%k)+1,2*((i+1)%k)] for i in range(k)]; put(V,F+[q[::-1] for q in F],W*.8,1,tuple(9999 if q==lv else 0 for q in range(4)),'far')
    tub([(-.80,y,0),(.80,y,0)],.048,I,6,(99,16,6,0)); bx((0,y+.02,0),(.60,.070,.065),W)
    # 辕：双列一根中辕杆加横木，单列两根车辕
    if f==2:
        zb=1.12; put(*tubeg([(0,y+.02,-.05),(0,y+.06,zb),(0,.98,2.2),(0,1.02,3.05)],[(.055,.060),(.052,.055),(.042,.045),(.032,.034)],6),WD if t!='d' else W,0,(99,40,16,8)); bx((0,y+.075,zb),(.62,.030,.036),W,0.,(12,12,12,4))
        for s in(1,-1): tub([(s*.56,y+.06,zb),(s*.42,y+.03,.0)],.022,W,5,(60,20,6,0)); tub([(s*.30,y+.10,zb+.03),(s*.30,y+.10,zb+.09)],.016,I,5,(30,10,0,0)); tub([(s*.10,1.05,3.02),(s*.44,1.13,2.98)],.012,I,4,(30,10,0,0))
        tub([(-.46,1.13,2.98),(.46,1.13,2.98)],.020,WD,5,(60,20,8,0))
    else:
        for s in(1,-1): put(*tubeg([(s*.20,y+.03,-.12),(s*.36,y+.10,.55),(s*.42,.98,1.35),(s*.41,1.10,2.05),(s*.35,1.12,2.62)],[(.036,.045),(.038,.045),(.034,.040),(.030,.034),(.024,.026)],6),W,0,(99,40,16,8)); tub([(s*.40,1.10,1.95),(s*.32,1.42,1.93),(0,1.60,1.92)],.013,lin(hx('#4a3018')),4,(30,12,0,0))
        bx((0,y+.09,.62),(.40,.030,.035),W)
    # 车架、挂钩
    if t[0]=='a':
        bx((0,y+.105,.0),(.34,.040,.085),W); tub([(0,y+.10,-.0),(0,y+.34,-.02)],[.030,.022],I,7); tub([(0,y+.10,0),(0,hy-.02,-.20),(0,hy,-.28)],.028,I,5,(30,12,0,0)) # 立销
        bx((0,hy-.02,-.16),(.10,.030,.17),W,-.05)
    else:
        for s in(1,-1): bx((s*.20,y+.075,.18),(.035,.040,.52),W,0.,(12,12,12,0))
        bx((0,y+.075,-.32),(.24,.036,.034),W); tub([(0,y+.03,-.05),(0,hy+.05,-.22),(0,hy,-.29),(0,hy+.09,-.33)],.024,I if t!='d' else ST,6,(60,24,8,0))
        yb=y+.115
        if t=='b': # 小弹箱：斜顶
            V,F=box((0,yb+.15,.02),(.44,.15,.22)); put(V,F,W,0,(12,12,12,12)); bx((0,yb+.315,.02),(.47,.020,.25),I*1.4,0.,(12,12,12,0)); 
            for s in(1,-1): bx((s*.26,yb+.15,.245),(.018,.14,.006),I); bx((s*.26,yb+.15,-.205),(.018,.14,.006),I); tub([(s*.445,yb+.10,-.10),(s*.50,yb+.14,-.08),(s*.50,yb+.14,.10),(s*.445,yb+.10,.12)],.011,I,4,(30,12,0,0))
        elif t=='c':
            bx((0,yb+.17,.0),(.56,.17,.235),W,0.,(12,12,12,12)); bx((0,yb+.355,.0),(.585,.018,.26),lin(hx('#5a5a44')) if g=='np' else W*.75,0.,(12,12,12,0))
            for s in(1,-1):
                for q in(.20,.45): bx((s*q,yb+.17,.238),(.016,.165,.005),I); bx((s*q,yb+.17,-.238),(.016,.165,.005),I)
                tub([(s*.565,yb+.12,-.12),(s*.61,yb+.18,-.10),(s*.61,yb+.18,.10),(s*.565,yb+.12,.12)],.012,I,4,(30,12,0,0))
            bx((0,yb+.20,-.245),(.05,.05,.008),I)
        else:
            bx((0,yb+.19,-.02),(.60,.19,.26),W,0.,(12,12,12,12)); bx((0,yb+.392,-.02),(.62,.014,.28),I*1.3,0.,(12,12,12,0)); bx((0,yb+.19,-.284),(.56,.165,.006),W*.86); bx((0,yb+.19,-.293),(.007,.16,.004),I)
            for s in(1,-1): tub([(s*.60,yb+.39,.10),(s*.62,yb+.60,.0),(s*.62,yb+.60,-.24),(s*.60,yb+.39,-.27)],.012,I,5,(60,24,0,0)); bx((s*.28,yb+.25,-.296),(.07,.014,.006),I); tub([(s*.40,y+.06,.55),(s*.40,y-.12,.62)],.014,I,4,(30,10,0,0))
            tub([(-.62,yb+.60,-.24),(.62,yb+.60,-.24)],.012,I,5,(60,24,0,0))
        bx((0,y+.03,.70),(.52,.016,.15),W if t!='b' else W,.18,(12,12,12,0)) # 踏脚板
    return P
def make(names):
    from scipy.spatial import cKDTree
    for k in names:
        bpy.ops.wm.read_factory_settings(use_empty=True); g,t=KIND[k]; P=build(g,t); blob=b''; mt=dict(name=k,bones=2,lods=[]); S=[p for p in P if p.name!='far']; A=ao(S,n=20,dist=.5); it=iter(A)
        for p in P: p.ao=next(it) if p.name!='far' else None
        for L in range(4):
            ch=[]; tn=0
            for p in P:
                if p.t[L]<=0: continue
                V,N,uv,W,q=dec(p,p.t[L],40); tn+=q; a=1. if p.ao is None else p.ao[cKDTree(p.V).query(V)[1]][:,None]; ch.append((V,N,uv,W,np.clip(p.col*(.35+.65*a)*np.ones((len(V),3)),0,1)))
            G=pack_lod(ch,2,True); e=dict(tris=tn,verts=len(G['V']),idx32=False)
            for q in 'VNUJWCI': blob+=b'\0'*((-len(blob))%4); e[q]=[len(blob),int(G[q].size)]; blob+=G[q].tobytes()
            mt['lods'].append(e)
        open(GB+k+'.bin','wb').write(blob); json.dump(mt,open(GB+k+'.json','w'),separators=(',',':')); print(k,t,[(e['tris'],e['verts']) for e in mt['lods']],len(blob),flush=True)
