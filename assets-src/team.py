"""炮车马队：挽马（两种挽具、骡子）、前车、驭手和坐车炮手的动作。
用法: team.py anim            → game-bin/anim-tow.bin + game/assets/anim-tow.json（三套：drv 驭手和挽马、lim 小轮前车、tow 挂上后翘起来的炮）
      team.py dh_n dh_o ...    → 挽马（骨骼与骑兵相同：人 22 + 马 23，只有马那一半有面）
      team.py lm_np lm_rn1 ... → 前车。原点在车轴正下方，+z 朝马；挂钩在 (0,.62,-.28)"""
import sys,os,json,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; GB=ROOT+'game-bin/'
# ---------- 动作 ----------
def anims():
    import horse as hs; from animbake import bake,wrists; from anim import NB,BI,RJ,rodr; from ride import seat_,SEAT,gone,noise; from moves import P,pose,smooth,lerpP
    ST0=hs.ST0; hp=hs.hpose; H=hs.clipsH(); C={}; cat=lambda r,M:np.concatenate([np.asarray(r),np.asarray(M)],1)
    R1=('a',(.07,1.80,.30),(-.5,.8,.3),(-1,0,.4),(1,-.6,-.6)); R2=('a',(-.15,1.72,.22),(.3,.8,.4),(.6,-.5,.6),(-1,-.5,-.5)) # 左手两根缰绳，右手牵着外侧那匹、捏着短鞭
    D=P(SEAT,hL=R1,hR=R2,wf='abs',wp=(-.2,1.6,.2),wd=(0,1,0),wu=(0,0,1),spR=(0,3,0),head=(0,3,0))
    def put(n,r,M,loop,v,T,sig=.6): A=smooth(cat(r,M),sig,loop); A[:,BI['weapon'],:3,:3]=0; C[n]=(A,int(loop),v,T)
    def rest(n,T,ph,leg,down=0.):
        """歇着：头放低，一条后腿松着，偶尔甩头、换蹄、摆尾"""
        o=[]; g=lambda t,c,s:math.exp(-((t-c)/s)**2)
        for k in range(n):
            t=k/n; w=2*math.pi*t; L=dict(ST0); j=.7*(g(t,.55,.03)-.8*g(t,.60,.025)+.5*g(t,.65,.025)); s='H'+leg; L[s]=((hs.H0+.07,.055),.55,.10); f=max(0,math.sin((t-.12)*math.pi/.14)) if .12<t<.26 else 0; L['F'+leg]=((hs.F0+.06*f,.13*f),.9*f,.2*f)
            o.append(hp(.004*math.sin(w)-.012,.012,.020*(1 if leg=='L' else -1)+.006*math.sin(w),0,(.30+.05*math.sin(w+ph)+down-.35*j,.16+down*.4,-.12-.04*math.sin(w*2)-down*.4+.3*j),(-.02,.10*math.sin(w*3)+.14*math.sin(w*5)*g(t,.35,.15)),L,lat=.14*math.sin(w+ph)+.08*math.sin(w*2)))
        return np.array(o)
    M=rest(56,8,0,'L'); put('idle',[seat_(m,P(D,head=(noise(k,56,12),4,0),spR=(noise(k,56,4),5,noise(k,56,1,1)))) for k,m in enumerate(M)],M,1,0,8)
    M=rest(56,8,1.7,'R',.35); put('idle2',[seat_(m,P(D,head=(noise(k,56,-16,.8),6,0),spR=(noise(k,56,-6,.8),6,0))) for k,m in enumerate(M)],M,1,0,8)
    # 拉车：身子略沉、头颈往前探
    W=hs.gait(20,1.15,1.5,dict(HL=0,FL=.25,HR=.5,FR=.75),.62,.12,.10,.48,.48,(.010,0),(.012,0,2),(.24,.06,-.08,.045),(-.05,0),-.012); T=hs.gait(16,.72,3.6,dict(HL=0,FR=.0,HR=.5,FL=.5),.42,.22,.17,.50,.48,(.028,.8),(.012,0,2),(.12,.0,.02,.025),(.30,-.12),-.01)
    M=W[0]; n=len(M); put('walk',[seat_(m,P(D,spR=(noise(k,n,2),5+1.2*math.sin(4*math.pi*k/n),0)),.62,-.4*((m[0]@np.array([0,0,0,1]))[1]-1.38)) for k,m in enumerate(M)],M,1,W[2],W[1],.35)
    M=T[0]; n=len(M); yb=np.array([m[0][1,3] for m in M]); yb=yb-yb.mean(); put('trot',[seat_(m,P(D,hipR=(0,6,0),spR=(0,6,0)),.62,.045*.5*(1-math.cos(2*math.pi*k/n))-.45*yb[k]) for k,m in enumerate(M)],M,1,T[2],T[1],.35)
    M=H['canter'][0]; n=len(M); yb=np.array([m[0][1,3] for m in M]); yb=yb-yb.mean(); r=[]
    for k,m in enumerate(M): w=2*math.pi*k/n; r.append(seat_(m,P(D,hipR=(0,9,0),spR=(0,8+2*math.sin(w+.8),0)),.62,-.45*yb[k]+.02*math.sin(w+.5)))
    put('canter',r,M,1,H['canter'][2],H['canter'][1],.35)
    # 站着：上下车、上下马时由它过渡
    from moves import ST,ZW
    I=np.repeat(np.eye(4)[None],hs.HN,0)[None].repeat(2,0); put('stand',[pose(P(ST,wf='abs',wp=(-.2,1.6,.2),wd=(0,1,0),wu=(0,0,1),hL=('a',(.24,.80,.06),(0,.2,1),(0,-1,.2),(1,-.3,-.8)),hR=('a',(-.24,.80,.06),(0,.2,1),(0,-1,.2),(-1,-.3,-.8))))]*2,I,1,0,1.,0)
    # 坐弹箱：手扶膝盖、扶边框，随车颠
    # 原点在座面上：y=0 是箱盖
    SIT=P(D,hip=(0,.10,-.02),hipR=(0,-4,0),spR=(0,8,0),head=(0,2,0),fL=(.12,-.42,.42,10,0),fR=(-.12,-.42,.42,-10,0),hL=('a',(.20,.24,.34),(-.2,-.2,1),(0,-1,.1),(1,-.5,-.5)),hR=('a',(-.20,.24,.34),(.2,-.2,1),(0,-1,.1),(-1,-.5,-.5)))
    r=[]; n=24; I=np.repeat(np.eye(4)[None],hs.HN,0)[None].repeat(n,0)
    for k in range(n): b=.012*math.sin(4*math.pi*k/n)+.007*math.sin(6*math.pi*k/n+1); r.append(pose(P(SIT,hip=(noise(k,n,.008),.10+b,-.02),spR=(noise(k,n,3,.5),8+2.5*math.sin(4*math.pi*k/n+.6),noise(k,n,2)),head=(noise(k,n,8,1.1),2-1.5*math.sin(4*math.pi*k/n),0))))
    put('sit',r,I,1,0,1.6,.4)
    # 马倒毙（驭手摔下来的那半沿用骑兵的）
    K=np.load(ROOT+'assets-src/raw/cav.npy',allow_pickle=True).item()['die']; A=np.array(K[0]); A[:,BI['weapon'],:3,:3]=0; C['die']=(A,0,0,K[3])
    # 逐帧的嚼子和驭手右手的位置：牵外侧马的那根绳两头要对得上
    BP={}
    def pts(C):
        for n,(A,*_) in C.items():
            if n in('sit','stand'): continue
            h=NB+hs.HI['head']; q=np.array([.0,1.50,1.40])-hs.HR[hs.HI['head']]; w=BI['handR']; BP[n]=[[round(float(x),3) for x in [*(f[h][:3,:3]@q+f[h][:3,3]),*(f[w][:3,:3]@np.array([0,-.07,.02])+f[w][:3,3])]] for f in np.asarray(A)]
    C=wrists(C); pts(C); out={}; blob=b''; meta={}
    # 小轮前车：轮心高 .56；挂上的炮：架尾抬到挂钩高度，绕炮轴转 14 度
    def two(y): return np.array([[0,0,0],[0,y,0.]])
    def gm(y,a,p=0.):
        M=np.repeat(np.eye(4)[None],2,0); Q=rodr((1,0,0),p); c=np.array([0,y,0.]); M[0,:3,:3]=Q; M[0,:3,3]=c-Q@c; M[1,:3,:3]=rodr((1,0,0),a); M[1,:3,3]=c; return M
    st=math.radians(30); L={'idle':(np.array([gm(.56,0)]*2),1,0,1),'roll':(np.array([gm(.56,st*k/8) for k in range(8)]),1,.56*st/.4,.4)}
    PT=math.radians(13.8); e=lambda q:q*q*(3-2*q); G={'idle':(np.array([gm(.74,0,PT)]*2),1,0,1),'roll':(np.array([gm(.74,st*k/8,PT) for k in range(8)]),1,.74*st/.4,.4),'lift':(np.array([gm(.74,0,PT*e(k/11)) for k in range(12)]),0,0,.9)}
    for n,cl,r in(('drv',C,np.concatenate([RJ,hs.HR])),('lim',L,two(.56)),('tow',G,two(.74))): A,m=bake(cl,r); meta[n]=dict(off=len(blob),frames=A.shape[0],bones=A.shape[1],clips=m); blob+=A.tobytes(); blob+=b'\0'*((-len(blob))%8)
    meta['drv']['pt']=BP; open(GB+'anim-tow.bin','wb').write(blob); json.dump(meta,open(ROOT+'game/assets/anim-tow.json','w'),separators=(',',':')); print('动作',len(blob),{k:(v['frames'],v['bones']) for k,v in meta.items()})
# ---------- 挽马 ----------
HORSE=dict(dh_n=dict(horse='#3b2012',st='n',saddle=1),dh_o=dict(horse='#4a2814',st='n'),dh_p=dict(horse='#241610',st='n'),dh_c=dict(horse='#5e3418',st='o'),dh_d=dict(horse='#43301f',st='o'),dm_m=dict(horse='#4b3a2a',st='o',mule=1))
def horses(names):
    from export import dec,pack_lod,lin,Part,raster_scalar,lod3h,horse_parts,paint_horse,ao,SC,H0,H1,H2,NB,normals,tubeg,clipf; import export as E,horse as hs,bpy,cv2,paint
    from scipy.spatial import cKDTree; CFG=E.CFG
    for k in names:
        bpy.ops.wm.read_factory_settings(use_empty=True); c=HORSE[k]; CFG[k]=dict(horse=c['horse'],draft=1,shab='#2a221c',sheep='#2a1c12'); S=1024
        CFG[k]['draft']=0; full=horse_parts(k); CFG[k]['draft']=1; P=horse_parts(k); P=[p for p in P if p.name!='harn']; HS_=[p for p in full if p.name=='horse'][0]; V=HS_.V; F=HS_.F; N=normals(V,F); W=HS_.W; X,Y,Z=np.abs(V[:,0]),V[:,1],V[:,2]; side=lambda v,f:[np.c_[(v[q][:,2]+1.05)/2.72,.70*(1-v[q][:,1]/2.18)] for q in f]; mx=lambda *a:np.max(a,axis=0)
        def peel(nm,g,off):
            v,f,_,w=clipf(V+N*off,F,[np.zeros((len(a),2)) for a in F],W,g); P.append(Part(nm,v,f,side(v,f),w,'h'))
        n=c['st']=='n'
        for w in(.028,): # 体侧挽索皮带、肚带、背带
            peel('harn',mx(np.abs(Y-1.15-.04*np.clip(Z,0,1))-w,-.62-Z,Z-(1.0 if n else .42)),.014); peel('harn',mx(np.abs(Z+.02)-.030,.70-Y),.016)
            if n: peel('harn',mx(np.abs(Y-1.10)-.030,Z+.30),.014); peel('harn',mx(np.abs(Z+.50)-.022,1.09-Y),.014); peel('harn',mx(X-.022,Z-.30,-.70-Z,1.35-Y),.018); peel('harn',mx(np.abs(Z-.40+.50*(Y-1.35))-.020,1.12-Y,Z-.95),.016)
        if c.get('saddle'): P+=[p for p in full if p.name in('saddle','girth','leather','iron','rein')]
        # 颈圈：贴着颈根一圈皮垫，外头夹两根包铁的木夹板；老式的填草、更粗
        fld=hs.field; cen=np.array([0,1.375,.545]); u=np.array([0,.80,-.60]); ring=[]; m=28
        for i in range(m):
            a=2*math.pi*i/m; p=cen+np.array([1,0,0])*.20*math.sin(a)+u*.32*math.cos(a); p=p[None]
            for _ in range(14): d=fld(p)[0]; g=np.array([(fld(p+np.eye(3)[q]*.004)[0]-fld(p-np.eye(3)[q]*.004)[0])[0] for q in range(3)])/.008; nn=np.cross(np.array([1,0,0]),u); g=g-nn*(g@nn); p=p-(g/max(np.linalg.norm(g),.3)*np.clip(d-(.030 if n else .036),-.05,.05))[None]
            ring.append(p[0])
        ring=np.array(ring); T=cKDTree(V); wt=lambda v:W[T.query(v,k=6)[1]].mean(1)
        def tube(nm,pts,r,kk,cl=True):
            v,f=tubeg(list(pts)+([pts[0],] if cl else []),r,kk,cap=not cl); P.append(Part(nm,v,f,side(v,f),wt(v),'h'))
        rad=(.038,.050) if n else (.052,.062); tube('collar',ring,[rad]*(m+1),8); out_=lambda q,e:cen+(q-cen)*(1+e/np.linalg.norm(q-cen)); fwd=np.array([0,-.60,-.80])*-.0
        for s in(1,-1): arc=[out_(q,.034 if n else .048)+[0,.0,-.012] for i,q in enumerate(ring) if s*math.sin(2*math.pi*i/m)>.12]; tube('hame',arc if s>0 else arc[::-1],[(.012,.016)]*len(arc),5,False)
        if c.get('mule'): # 骡子：耳朵长、鬃毛短、尾巴细
            for p in P:
                v=p.V
                if p.name=='horse': e=np.clip((v[:,1]-2.02)/.05,0,1)*(np.abs(v[:,0])>.03); v[:,1]+=e*(v[:,1]-2.0)*1.15; v[:,0]*=1+e*.25
                if p.name=='mane': pass
                if p.name=='tailh': v[:,0]*=.55; 
            P=[p for p in P if p.name!='mane']
        TB=[dict(H0,horse=3000,collar=360,hame=120,harn=150,saddle=100,mane=320),dict(H1,horse=900,collar=110,hame=40,harn=44),dict(H2,horse=260,collar=44,harn=16)]
        nm=[p.name for p in P]; import copy; old=paint_horse(P,k,S); C,nr,Rg,Mt=old; ID=E.raster(P,S)[2]; from noise2 import fbm; yy,xx=np.mgrid[0:S,0:S]/S; f2=fbm(xx*60,yy*60,3,s=4)-.5; hx=E.hx; mk=lambda q:np.isin(ID,[i for i,a in enumerate(nm) if a==q])
        # 颈圈和挽具自己的贴图格子：和马身叠在一处会串色，所以另外排到下边
        a=ao(P,n=24,dist=.6); reg=dict(harn=(.0,.72,.30,.27),collar=(.02,.72,.12,.12),hame=(.16,.72,.06,.12))
        E_=[]
        for p in P:
            if p.name in('harn','collar','hame'): x,y={'harn':(.10,.80),'collar':(.10,.90),'hame':(.20,.90)}[p.name]; p.UV=[np.tile([x,y],(len(f),1))+np.c_[(p.V[f][:,2]-p.V[f][:,2].min())*.0+.012*np.sin(p.V[f][:,1]*9),.012*np.cos(p.V[f][:,2]*9)] for f in p.F]
        base=[p for p in P if p.name not in('harn','collar','hame')]; C,nr,Rg,Mt=paint_horse(base,k,S); ab=[q for p,q in zip(P,a) if p.name not in('harn','collar','hame')]; C=C*(.30+.70*raster_scalar(base,ab,S)**1.1)[...,None]
        lea=hx('#241812') if n else hx('#4a3018'); yy_,xx_=yy,xx
        for (x,y),cc,r in(((.10,.80),lea,.42),((.10,.90),lea*1.25 if n else hx('#6b5230'),.55),((.20,.90),hx('#2b2a2a') if n else hx('#5a4026'),.5)): q=(np.abs(xx-x)<.045)&(np.abs(yy-y)<.045); C=np.where(q[...,None],cc*(1+.5*f2)[...,None],C); Rg=np.where(q,r,Rg); Mt=np.where(q,0,Mt); nr=np.where(q[...,None],np.array([0,0,1.]),nr)
        im=np.zeros((S,S*2,3)); im[:,:S]=C.reshape(-1,3).mean(0); im[:,S:]=C; nn=np.zeros((S,S*2,3)); nn[...,2]=1; nn[:,S:]=nr; b=np.where(Mt>.5,.52+.48*Rg,.48*Rg); bb=np.full((S,S*2),.4); bb[:,S:]=b
        cv2.imwrite(GB+k+'_c.webp',(im[...,::-1]*255+.5).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite(GB+k+'_n.webp',(np.stack([bb,nn[...,1]*.5+.5,nn[...,0]*.5+.5],-1)*255+.5).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
        bl=cv2.GaussianBlur(lin(C).astype(np.float32),(0,0),6); refs=[]
        for p,q in zip(P,a): uv=np.zeros((len(p.V),2)); uv[np.concatenate(p.F)]=np.concatenate(p.UV); refs.append((p.name,p.V,bl[np.clip((uv[:,1]*S).astype(int),0,S-1),np.clip((uv[:,0]*S).astype(int),0,S-1)]))
        blob=b''; mt=dict(name=k,bones=NB+hs.HN,lods=[])
        for L in range(4):
            ch=[]; tn=0
            for p,tg in([(p,TB[L][p.name]) for p in P if p.name in TB[L]] if L<3 else [(p,9999) for p in lod3h() if p.name!='shab']):
                v,no,uv,w,t=dec(p,tg); tn+=t; g=[r for r in refs if r[0]==p.name] or refs; pv=np.concatenate([r[1] for r in g]); gv=np.concatenate([r[2] for r in g]); dd,ii=cKDTree(pv).query(v,k=min(8,len(pv))); wq=1/(dd+.01); col=(gv[ii]*wq[...,None]).sum(1)/wq.sum(1)[:,None]; W_=np.zeros((len(v),NB+hs.HN)); W_[:,NB:]=w; uv=np.c_[.5+.5*np.clip(uv[:,0],.001,.999),uv[:,1]]; ch.append((v,no,uv,W_,np.clip(col,0,1)))
            g=pack_lod(ch,NB+hs.HN,True); e=dict(tris=tn,verts=len(g['V']),idx32=g['I'].dtype.itemsize==4)
            for q in 'VNUJWCI': blob+=b'\0'*((-len(blob))%4); e[q]=[len(blob),int(g[q].size)]; blob+=g[q].tobytes()
            mt['lods'].append(e)
        open(GB+k+'.bin','wb').write(blob); json.dump(mt,open(GB+k+'.json','w'),separators=(',',':')); print(k,[(e['tris'],e['verts']) for e in mt['lods']],len(blob),flush=True)
if __name__=='__main__':
    a=sys.argv[1:]
    if 'anim' in a: anims()
    h=[x for x in a if x in HORSE]
    if h: horses(h)
    l=[x for x in a if x.startswith('lm_')]
    if l: import limb; limb.make(l)
