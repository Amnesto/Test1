"""青铜时代与亚述、春秋的战车车身。骨骼 0 车体 1 左轮 2 右轮。尺寸与 bigsets.CART 对应。
埃及：六辐轻车，轴在车斗最后，D 形车斗，侧挂弓囊；赫梯：六辐，三人，轴前移，方车斗蒙皮；迈锡尼：四辐，两翼车斗，辕上另有一根撑杆；
商：十八辐大轮双马，矮栏漆舆，铜軎；周、晋、楚：四马单辕；亚述：八辐钉齿厚轮，四马，高厢；埃兰：十二辐，平板车台。"""
import numpy as np,math
def mk(wheel):
    def ribbon(K,pl,lo,hi,t,key,mat):
        """沿平面折线立起来的一圈车帮：pl=[(x,z)..]，lo/hi 是每点的下沿、上沿高"""
        pl=np.array(pl,float)
        for i in range(len(pl)-1):
            a,b=pl[i],pl[i+1]; d=b-a; l=np.linalg.norm(d); d/=l; n=np.array([d[1],-d[0]]); K.plate('panel',[(0,lo[i]),(l,lo[i+1]),(l,hi[i+1]),(0,hi[i])],t,f'{key}{i}',mat,0,lambda p,a=a,d=d,n=n:(a[0]+d[0]*p[0]+n[0]*p[2],p[1],a[1]+d[1]*p[0]+n[1]*p[2]))
    def rail(K,L,pts,r,key,mat): K.tube('rail',pts,r,key,mat,0,[6,4,3,3][L])
    def yoke(K,L,hs,hx,mat,z=1.04,fin='bronze',w=None,pads=()):
        s=hs/.9; y=1.38*s; w=w or hx+.26; K.tube('yoke',[(-w,y-.03,z),(-hx*.8,y+.01,z),(0,y,z),(hx*.8,y+.01,z),(w,y-.03,z)],[.016,.022,.026,.022,.016],'heng',mat,0,[7,5,4,3][L])
        if L<3:
            for sx in(1,-1):
                for q in(1,-1): K.tube('fork',[(sx*hx,y+.06,z),(sx*hx+q*.05,y,z-.01),(sx*hx+q*.12,y-.17*s,z-.04),(sx*hx+q*.155,y-.33*s,z-.06),(sx*hx+q*.18,y-.37*s,z-.05)],[.020,.020,.017,.014,.011],'fork',mat,0,[6,4,3][L])
                K.tube('cap',[(sx*hx,y+.05,z),(sx*hx,y+.12,z)],[.022,.016],'fcap',fin,0,[8,5,3][L])
        if L<2:
            for sx in(1,-1): K.tube('cap',[(sx*w,y-.03,z),(sx*(w+.07),y-.02,z)],[.022,.030],'hend',fin,0,[8,5][L])
        return y
    def pole(K,L,fl,z0,y,mat,z=1.10,r=.036): K.tube('pole',[(0,fl-.07,z0),(0,fl-.07,-.62),(0,fl+.03,-.12),(0,(fl+y)/2+.02,.38),(0,y-.09,.82),(0,y+.01,z)],[r,r*1.05,r,r*.92,r*.85,r*.6],'pole',mat,0,[8,6,4,3][L])
    def dplan(hx,z0,z1,c=.24): return [(hx,z0),(hx,z1-c),(hx*.80,z1-c*.30),(hx*.42,z1),(-hx*.42,z1),(-hx*.80,z1-c*.30),(-hx,z1-c),(-hx,z0)]
    def eg(L,K,hx_=.46):
        r,x,zc=.48,.82,-1.34; fl=.56; z0,z1=-1.40,-.80
        for b,sx in((1,1),(2,-1)): wheel(K,b,sx,x,r,zc,r,6,L,.045,.17,'leather','w','wood',0,.016)
        K.tube('axle',[(-x-.18,r,zc),(x+.18,r,zc)],.032,'axle','wood',0,[8,6,4,3][L]); y=yoke(K,L,.82,.34,'wood',fin='ivory'); pole(K,L,fl,-1.38,y,'wood')
        K.box('floor',(0,fl,(z0+z1)/2-.02),(hx_-.03,.012,(z1-z0)/2-.05),'floor','weave',0); pl=dplan(hx_,z0,z1); T=[(p[0],fl,p[1]) for p in pl]; K.tube('sill',T,.026,'sill','wood',0,[7,5,4,3][L]); K.tube('sill',[(-hx_,fl,z0),(hx_,fl,z0)],.026,'sill2','wood',0,[7,5,4,3][L])
        h=.74; ribbon(K,pl,[fl]*8,[fl+.16,fl+.40,fl+.62,fl+h,fl+h,fl+.62,fl+.40,fl+.16],.012,'body','wal') # 车帮蒙皮革，后低前高
        rail(K,L,[(hx_,fl,z0),(hx_+.01,fl+.40,z0+.05),(hx_+.01,fl+h-.06,z0+.20),(hx_,fl+h,z1-.24),(hx_*.80,fl+h+.01,z1-.07),(hx_*.42,fl+h+.02,z1+.005),(-hx_*.42,fl+h+.02,z1+.005),(-hx_*.80,fl+h+.01,z1-.07),(-hx_,fl+h,z1-.24),(-hx_-.01,fl+h-.06,z0+.20),(-hx_-.01,fl+.40,z0+.05),(-hx_,fl,z0)],.018,'rail','wood')
        if L<2: # 右侧斜挂弓囊、箭囊
            for q,(a,w,c) in enumerate(((.62,.10,'hide'),(-.55,.06,'hide'))): d=np.array([math.sin(a),math.cos(a)]); n=np.array([d[1],-d[0]]); K.plate('case',[(-w*.45,-.42),(w*.45,-.42),(w,.05),(w*.95,.42),(-w*.95,.42),(-w,.05)],.05,f'case{q}',c,0,lambda p,d=d,n=n,q=q:(-hx_-.045-.05*q+0*p[2]+p[2],fl+.42+d[1]*p[1]+n[1]*p[0],z0+.30+d[0]*p[1]+n[0]*p[0]))
    def ht(L,K):
        r,x,zc=.50,.90,-1.24; fl=.60; hx_,z0,z1=.60,-1.72,-.64
        for b,sx in((1,1),(2,-1)): wheel(K,b,sx,x,r,zc,r,6,L,.060,.16,'leather','w','wood',0,.021)
        K.tube('axle',[(-x-.20,r,zc),(x+.20,r,zc)],.040,'axle','wood',0,[8,6,4,3][L]); y=yoke(K,L,.84,.35,'wood'); pole(K,L,fl,-1.66,y,'wood',r=.040); K.box('floor',(0,fl-.01,(z0+z1)/2),(hx_,.018,(z1-z0)/2),'floor','plank',0); h=.62; pl=[(hx_,z0+.10),(hx_,z1-.12),(hx_-.12,z1),(-hx_+.12,z1),(-hx_,z1-.12),(-hx_,z0+.10)]
        ribbon(K,pl,[fl]*6,[fl+.42,fl+h-.04,fl+h,fl+h,fl+h-.04,fl+.42],.022,'body','hide')
        rail(K,L,[(hx_,fl,z0+.08),(hx_,fl+.42,z0+.10),(hx_,fl+h-.04,z1-.12),(hx_-.12,fl+h,z1),(-hx_+.12,fl+h,z1),(-hx_,fl+h-.04,z1-.12),(-hx_,fl+.42,z0+.10),(-hx_,fl,z0+.08)],.024,'rail','wood')
        for s in(1,-1): K.box('sill',(s*hx_,fl,(z0+z1)/2),(.026,.034,(z1-z0)/2),'sill','wood',0)
        if L<2:
            for s in(1,-1): K.tube('spare',[(s*(hx_+.05),fl+.02,z1-.30),(s*(hx_+.05),fl+.72,z1-.62)],[.05,.065],'quiv','hide2',0,[8,5][L])
    def my(L,K):
        r,x,zc=.47,.80,-1.14; fl=.56; hx_,z0,z1=.50,-1.40,-.72
        for b,sx in((1,1),(2,-1)): wheel(K,b,sx,x,r,zc,r,4,L,.055,.15,'bronze','w','wood',0,.024)
        K.tube('axle',[(-x-.17,r,zc),(x+.17,r,zc)],.036,'axle','wood',0,[8,6,4,3][L]); y=yoke(K,L,.82,.34,'wood'); pole(K,L,fl,-1.38,y,'wood'); K.tube('stay',[(0,fl+.66,z1),(0,fl+.72,-.30),(0,y+.04,.92)],[.018,.018,.014],'stay','wood',0,[5,4,3,3][L])
        if L<2:
            for q in(-.35,.0,.35,.65): K.tube('stay',[(0,fl+.72+(y-fl-.66)*(q+.3)/1.22,q),(0,fl+.06+(y-fl)*max(0,(q+.12))/1.0*.92,q-.02)],.008,'thong','leather',0,4)
        K.box('floor',(0,fl,(z0+z1)/2-.02),(hx_-.03,.012,(z1-z0)/2-.05),'floor','weave',0); pl=dplan(hx_,z0+.10,z1,.20); K.tube('sill',[(p[0],fl,p[1]) for p in pl],.026,'sill','wood',0,[7,5,4,3][L]); h=.66; ribbon(K,pl,[fl]*8,[fl+h-.10]+[fl+h]*6+[fl+h-.10],.014,'body','hide')
        rail(K,L,[(p[0],fl+h+.01,p[1]) for p in pl],.018,'rail','wood')
        for s in(1,-1): # 车帮后面圆弧形的两翼
            K.plate('wick',[(0,0)]+[(.36*math.sin(a),.30+.30*math.cos(a)) for a in np.linspace(math.pi,0,[11,8,6,4][L])]+[(0,.60)],.014,'wing','hide',0,lambda p,s=s:(s*hx_+p[2],fl+.03+p[1],z0+.10-p[0]))
            if L<2: K.tube('hoop',[(s*hx_,fl+.03+.30+.30*math.cos(a),z0+.10-.36*math.sin(a)) for a in np.linspace(math.pi,0,[11,8][L])],.015,'hoop','wood',0,[5,4][L])
    def yi(L,K):
        r,x,zc=.70,1.04,-1.36; fl=.80; hx_,z0,z1=.70,-1.90,-.78
        for b,sx in((1,1),(2,-1)): wheel(K,b,sx,x,r,zc,r,18,L,.075,.17,'lacq','w','lacq',0,.0155)
        K.tube('axle',[(-x-.16,r,zc),(x+.16,r,zc)],.048,'axle','lacq',0,[8,6,4,3][L]); y=yoke(K,L,.90,.37,'lacq',z=1.08,w=.56); K.tube('pole',[(0,.72,-2.0),(0,.72,-1.4),(0,.72,-.78),(0,.80,-.30),(0,1.00,.22),(0,1.24,.74),(0,y,1.10)],[.045,.048,.046,.042,.038,.034,.024],'pole','lacq',0,[8,6,4,3][L]); K.box('floor',(0,fl-.02,(z0+z1)/2),(hx_,.022,(z1-z0)/2),'floor','plank',0)
        for s in(1,-1):
            K.box('sill',(s*hx_,fl,(z0+z1)/2),(.032,.042,(z1-z0)/2+.03),'sill','lacq',0)
            if L<2: K.tube('cap',[(s*(x+.14),r,zc),(s*(x+.34),r,zc)],[.056,.040],'wei','bronze',0,[10,6][L]) # 铜軎
        for q in(z0,z1): K.box('sill',(0,fl,q),(hx_+.03,.040,.030),'sill3','lacq',0)
        ribbon(K,[(hx_,z0+.02),(hx_,z1),(-hx_,z1),(-hx_,z0+.02)],[fl+.03]*4,[fl+.20]*4,.018,'body','pnl')
        for h,k_ in((.34,'r1'),(.45,'r2')):
            if L<3 or h>.4: rail(K,L,[(.24,fl+h,z0),(hx_,fl+h,z0),(hx_,fl+h,z1),(-hx_,fl+h,z1),(-hx_,fl+h,z0),(-.24,fl+h,z0)],.018,k_,'lacq')
        if L<2: # 棂格立柱
            for q in np.linspace(z0,z1,6):
                for s in(1,-1): K.tube('post',[(s*hx_,fl+.02,q),(s*hx_,fl+.46,q)],.014,'post','lacq',0,[5,4][L],False)
            for q in np.linspace(-hx_,hx_,8)[1:-1]: K.tube('post',[(q,fl+.02,z1),(q,fl+.46,z1)],.014,'post','lacq',0,[5,4][L],False)
            for s in(1,-1):
                for q in np.linspace(z0+.2,z1-.2,4): K.box('stud',(s*(hx_+.036),fl,q),(.006,.026,.026),'bstud','bronze',0)
    def nv(L,K):
        r,x,zc=.72,.98,-1.46; fl=.82; hx_,z0,z1=.60,-1.98,-.74
        for b,sx in((1,1),(2,-1)): wheel(K,b,sx,x,r,zc,r,8,L,.120,.17,'iron','w','wood',28,.030)
        K.tube('axle',[(-x-.20,r,zc),(x+.20,r,zc)],.055,'axle','wood',0,[8,6,4,3][L]); K.tube('pole',[(0,.74,-1.95),(0,.74,-.75),(0,.84,-.30),(0,1.05,.25),(0,1.28,.78),(0,1.36,1.14)],[.048,.05,.046,.042,.038,.028],'pole','wood',0,[8,6,4,3][L])
        K.box('floor',(0,fl-.03,(z0+z1)/2),(hx_,.034,(z1-z0)/2),'floor','plank',0); h=.82
        for s in(1,-1):
            K.plate('wall',[(z0,fl),(z1,fl),(z1,fl+h),(z0+.40,fl+h),(z0+.14,fl+h-.05),(z0,fl+h-.20)],.040,'wallS','wal',0,lambda p,s=s:(s*(hx_-.02)+p[2],p[1],p[0]))
            if L<3: rail(K,L,[(s*(hx_-.02),fl+.02,z0),(s*(hx_-.02),fl+h-.20,z0),(s*(hx_-.02),fl+h-.05,z0+.14),(s*(hx_-.02),fl+h+.01,z0+.40),(s*(hx_-.02),fl+h+.01,z1)],.026,'edge','bronze')
        K.box('wall',(0,fl+h/2,z1-.02),(hx_-.04,h/2,.022),'wallF','wal',0)
        if L<3: rail(K,L,[(-hx_+.02,fl+h+.01,z1-.02),(hx_-.02,fl+h+.01,z1-.02)],.026,'edge2','bronze')
        if L<2:
            for s in(1,-1): # 前角竖插的箭囊，内有斧
                K.box('case',(s*(hx_-.13),fl+h*.62,z1+.055),(.075,.34,.045),'case0','hide',0); K.tube('spare',[(s*(hx_-.13),fl+h,z1+.055),(s*(hx_-.13)+.03,fl+h+.30,z1+.055)],.010,'arw','wood',0,4)
            K.tube('spare',[(hx_-.10,fl+.10,z0-.02),(hx_-.02,fl+1.72,z0-.26)],.014,'spare','wood',0,5); K.plate('sblade',[(-.03,0),(.03,0),(.022,.10),(0,.26),(-.022,.10)],.012,'sbl','steel',0,lambda p:(hx_-.02+p[0],fl+1.70+p[1],z0-.26+p[2]))
        K.tube('yoke',[(-1.42,1.24,1.12),(-.62,1.32,1.12),(0,1.34,1.12),(.62,1.32,1.12),(1.42,1.24,1.12)],[.022,.028,.032,.028,.022],'heng','wood',0,[7,5,4,3][L])
        if L<2:
            for s in(-1.10,-.37,.37,1.10): K.tube('pad',[(s-.13,1.14,1.08),(s-.09,1.28,1.10),(s,1.35,1.11),(s+.09,1.28,1.10),(s+.13,1.14,1.08)],[.022,.030,.034,.030,.022],'pad','leather',0,6)
    def el(L,K):
        r,x,zc=.48,.82,-1.34; fl=.58; hx_,z0,z1=.60,-1.76,-.70
        for b,sx in((1,1),(2,-1)): wheel(K,b,sx,x,r,zc,r,12,L,.060,.15,'iron','w','wood',18,.016)
        K.tube('axle',[(-x-.17,r,zc),(x+.17,r,zc)],.038,'axle','wood',0,[8,6,4,3][L]); y=yoke(K,L,.82,.34,'wood'); pole(K,L,fl,-1.72,y,'wood',r=.040); K.box('floor',(0,fl,(z0+z1)/2),(hx_,.030,(z1-z0)/2),'floor','plank',0)
        pl=[(hx_,z0),(hx_,z1),(-hx_,z1),(-hx_,z0)]; ribbon(K,pl,[fl-.16]*4,[fl+.12]*4,.016,'body','wal'); ribbon(K,[(-hx_,z0),(hx_,z0)],[fl-.16]*2,[fl+.03]*2,.016,'bodyb','wal') # 平板车台，四周垂毯
        rail(K,L,[(hx_,fl+.03,z0+.02),(hx_,fl+.26,z0+.10),(hx_,fl+.30,z1-.10),(hx_-.10,fl+.32,z1),(-hx_+.10,fl+.32,z1),(-hx_,fl+.30,z1-.10),(-hx_,fl+.26,z0+.10),(-hx_,fl+.03,z0+.02)],.020,'rail','wood')
        if L<2:
            for s in(1,-1):
                for q in np.linspace(z0+.3,z1-.1,3): K.tube('post',[(s*hx_,fl+.02,q),(s*hx_,fl+.29,q)],.013,'post','wood',0,[5,4][L],False)
            for s in(1,-1): K.tube('spare',[(s*(hx_+.05),fl+.02,z1-.28),(s*(hx_+.05),fl+.66,z1-.46)],[.045,.06],'quiv','hide',0,[8,5][L])
    return dict(eg=eg,ht=ht,my=my,yi=yi,nv=nv,el=el)
STY6=dict(eg=dict(wood='#a87c48',wal='#c9a44a',pat='#8a2f22',pat2='#2f5f6e',hide='#8a3a26'),ht=dict(wood='#6e4c2e',hide='#7a3424',wal='#7a3424',pat='#d8c28a',pat2='#d8c9a4'),my=dict(wood='#8a6238',hide='#a89072',wal='#8a3426',pat='#8a3426',pat2='#5a2c1c'),
 yi=dict(lacq='#241512',pat='#a83226',pat2='#a83226',pn='#1c100e'),zw=dict(lacq='#4a2018',pat='#1c1412',pat2='#d8c28a',pn='#5b231a'),ji=dict(lacq='#1f1614',pat='#a83226',pat2='#d8c9a4',pn='#241613'),cu=dict(lacq='#7a1f18',pat='#1c1412',pat2='#e0c878',pn='#8a241b'),
 nv=dict(wood='#7a5632',wal='#8a5a30',pat='#d8b45a',pat2='#2f5a7a',hide='#7a2f26'),el=dict(wood='#80603a',wal='#8a3a2a',pat='#e0d0a0',pat2='#2f5a6a',hide='#5b3a26'))
