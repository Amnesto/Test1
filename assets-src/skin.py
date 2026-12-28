"""把成品贴图里的皮肤提亮到正常肤色；读 raw/ 原件，可反复运行"""
import json,numpy as np,cv2,sys
R='/home/user/total-war/assets-src/raw/';O='/home/user/total-war/game-bin/';B='/home/user/total-war/game-bin/'
lin=lambda c:(c/255.)**2.2; srgb=lambda c:np.clip(c,0,1)**(1/2.2)*255
def fix(c,m,g=2.9): # c: sRGB 0..255; m 权重
    l=lin(c); r,gg,b=l[...,0],l[...,1],l[...,2]; hue=np.clip((r/np.maximum(gg,1e-4)-1.12)/.2,0,1)*np.clip((3.2-r/np.maximum(gg,1e-4))/.5,0,1)*np.clip((gg/np.maximum(b,1e-4)-1.02)/.15,0,1); w=(m*hue)[...,None]; n=l**.93*g*np.array([.93,1.,1.06]); n=n/(1+n*.35); return srgb(l*(1-w)+n*w)
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); edg=lambda d,q:np.clip(.5-d/q,0,1)
def hairm(p):
    """头发范围，与 paint.py 画头发的公式一致：浅色头发的色相和皮肤差不多，不能一起提亮"""
    ax,y,z=np.abs(p[...,0]),p[...,1],p[...,2]; back=edg(-(y-1.500-.05*sst(-.03,.03,z)),.006)*edg(z-.038,.012); side=edg(np.maximum(np.maximum(np.abs(z-.045)-.013,1.535-y),y-1.63),.006)*(ax>.055); return np.clip(np.maximum(back,side)+edg(-(y-1.645),.01),0,1)*(y<2)
def isle(V,U,cav):
    """只认脸和颈的贴图岛：茶色头盔的色相跟皮肤一样，别一起提亮"""
    q=U[(np.abs(V[:,0])<.06)&(V[:,1]>1.50)&(V[:,1]<1.555)&(V[:,2]>.06)&((U[:,0]<.5)|(not cav))]
    if not len(q): return np.ones(len(V),bool)
    c=np.median(q,axis=0); return (np.abs(U[:,0]-c[0])<(.0775 if cav else .155))&(np.abs(U[:,1]-c[1])<.135)
C5=json.load(open('/home/user/total-war/assets-src/cl.json')) # 古典兵种：露臂露腿的名单由 eracfg5 写出
NEWC=('bx_','bw_','bc_','rs_','gk_','mk_','pe_','qn_','zo_','ro_','ca_','se_','ga_','ri_','pa_','de_','ha_','xn_','jn_','eg_','ht_','my_','yi_','zw_','nv_','el_','ji_','cu_','bk_','rw_','mi_','ic_','ep_','ao_','ru_')
def hisle(V,U,cav):
    """只认手的贴图岛：卡其袖口的色相也像皮肤"""
    u=U[:,0]*(2 if cav else 1); return (u>.196)&(u<.324)&(U[:,1]>.722)&(U[:,1]<.848)
COAT=dict(br_line=.55,fr_line=.22,fr_guard=.22,fr_light=.22,br_guard=.55,br_high=.55,pr_line=.35,pr_land=.25,pr_jag=.1,px_line=.32,px_gren=.32,ge_line=.5,ge_gren=.5,au_line=.12,au_gren=.12,fk_line=.12,fk_guard=.25,fk_gren=.12,fr_yg=.22,br_lite=.55,br_rifle=.1,pr_fus=.1,px_fus=.32,px_jag=.2,au_hun=.12,fk_sui=.4,ge_high=.5,ep_line=.12,ep_gren=.12,ep_light=.22,ep_guard=.22,ep_guer=.1,ao_line=.12,ao_hun=.12,ao_gren=.12,ao_grz=.1,ao_jag=.1,ao_land=.1,ru_line=.2,ru_gd=.2,ru_pav=.2,ru_jag=.2); REF={}
C5['bare']=[*C5['bare'],*[k for k in('rw_med','rw_egy','rw_chn','ic_sling','ic_bola','ic_bow','ic_mace','ic_axe','ic_spear','ic_ore','ic_gen') if k not in C5['bare']]]; BARE=('az_war','az_bow','zu_ud','zu_vet','zu_gen','vk_bers','es_tlax','zu_gun','sm_tar')+tuple(C5['bare']); E_=[.94,.875,.78]; TONE={'az_':[.68,.545,.46],'zu_':[.30,.215,.17],'um_':[.80,.69,.60],'ay_':[.84,.74,.65],'ot_':[.88,.79,.71],'mo_':[.88,.79,.68],'tg_':E_,'sg_':E_,'mg_':E_,'qg_':E_,'jp_':E_,'es_tlax':[.68,.545,.46],'fi_afr':[.92,.84,.77],**{q:[.93,.86,.78] for q in('gk_','mk_','se_','ro_','ri_')},**{q:[.84,.74,.65] for q in('pe_','pa_','ca_')},'ca_num':[.54,.43,.36],'ca_jav':[.54,.43,.36],'ca_el1':[.54,.43,.36],'ca_el2':[.54,.43,.36],'se_el1':[.46,.35,.28],**{q:E_ for q in('qn_','zo_','ha_','xn_','jn_','yi_','zw_','ji_','cu_','qb_','bk_')},'cu_man':[.80,.70,.60],'eg_':[.66,.52,.42],'uz_buf':[.40,.29,.23],'eg_nub':[.36,.27,.22],'eg_shd':[.86,.76,.67],'ht_':[.86,.76,.67],'my_':[.88,.79,.70],'nv_':[.82,.72,.63],'el_':[.72,.60,.51],'rw_med':[.84,.73,.63],'rw_egy':[.66,.52,.42],'rw_chn':[.86,.78,.68],'rw_lev':[.76,.64,.54],'mi_':E_,'ic_':[.70,.56,.46]} # 各地肤色
PAINT=dict(az_war=('#8e2420','#14100e'),az_bow=('#24407c','#14100e'),es_tlax=('#a8281f','#14100e'),az_cua=('#24407c','#14100e')) # 战士脸上的彩条
for k in(sys.argv[1:] or ('fr_line','br_line','fr_art','br_art','fr_cuir','br_grey','br_roy','fr_gen','br_gen')):
    J=json.load(open(O+k+'.json')); b=bytearray(open(R+k+'.bin','rb').read()); im=cv2.imread(R+k+'_c.webp')[...,::-1].astype(float); h,w=im.shape[:2]; cav=w>h; M=np.zeros((h,w),np.float32); P=np.full((h,w,3),9.,np.float32)
    for li,e in enumerate(J['lods']):
        V=np.frombuffer(bytes(b),'<f4',e['V'][1],e['V'][0]).reshape(-1,3); U=np.frombuffer(bytes(b),'<u2',e['U'][1],e['U'][0]).reshape(-1,2)/65535; I=np.frombuffer(bytes(b),'<u4' if e.get('idx32') else '<u2',e['I'][1],e['I'][0]).reshape(-1,3)
        rid=(U[:,0]<.5) if cav else np.ones(len(V),bool); head=(V[:,1]>1.40)&(V[:,1]<1.74)&(np.abs(V[:,0])<.13)&(V[:,2]>-.07); head&=isle(V,U,cav) if k[:3] in NEWC else True; hand=(np.abs(V[:,0])>.455)&(V[:,1]>.4); hand&=hisle(V,U,cav) if li<2 or k[:3] in NEWC else True; s=rid&(head|hand)
        if li==0:
            P=np.full((h,w,3),9.,np.float32); hd=rid&(V[:,1]>1.40)&(V[:,1]<1.70)&(np.abs(V[:,0])<.14)
            for t in I[hd[I].all(1)]:
                q=U[t]*[w-1,h-1]; x0,y0=np.floor(q.min(0)).astype(int)-1; x1,y1=np.ceil(q.max(0)).astype(int)+2; x0,y0=max(x0,0),max(y0,0)
                gx,gy=np.meshgrid(np.arange(x0,min(x1,w)),np.arange(y0,min(y1,h))); D=(q[1,1]-q[2,1])*(q[0,0]-q[2,0])+(q[2,0]-q[1,0])*(q[0,1]-q[2,1])
                if abs(D)<1e-6: continue
                l0=((q[1,1]-q[2,1])*(gx-q[2,0])+(q[2,0]-q[1,0])*(gy-q[2,1]))/D; l1=((q[2,1]-q[0,1])*(gx-q[2,0])+(q[0,0]-q[2,0])*(gy-q[2,1]))/D; l2=1-l0-l1; ok=(l0>-.12)&(l1>-.12)&(l2>-.12)
                P[gy[ok],gx[ok]]=(l0[...,None]*V[t[0]]+l1[...,None]*V[t[1]]+l2[...,None]*V[t[2]])[ok]
            for t in I[s[I].all(1)]: cv2.fillPoly(M,[np.round(U[t]*[w-1,h-1]).astype(np.int32)],1.)
        C=np.frombuffer(bytes(b),'u1',e['C'][1],e['C'][0]).reshape(-1,4).copy(); C[:,:3]=np.round(fix(C[:,:3].astype(float),s*(1-hairm(V)*head)))
        if li>1 and k in COAT:
            # 远景低模：交叉带会和军服混成粉白，拉回军服本色；各档平均亮度与贴图档对齐
            t_=(V[:,1]>.93)&(V[:,1]<1.44)&(np.abs(V[:,0])<.24); arm=(np.abs(V[:,0])>.24)&(np.abs(V[:,0])<.40)&(V[:,1]>.9); c=lin(C[:,:3].astype(float)); coat=np.median(c[arm],axis=0); c[t_]=c[t_]*(1-COAT[k])+coat*COAT[k]
            av=lambda q:q[t_].mean(0).mean(); REF.setdefault(k,av(c)); c[t_]*=min(1.,REF[k]/av(c)); C[:,:3]=np.round(srgb(c))
        b[e['C'][0]:e['C'][0]+e['C'][1]]=C.tobytes()
    M=cv2.GaussianBlur(cv2.dilate(M,np.ones((5,5))),(0,0),1.5); o=fix(im,M*(1-hairm(P)))
    # 按人体坐标重画脸：干净肤色 + 眼窝、眉、唇线、鼻翼；胡子由着色器按人画
    X,Y,Zz=np.abs(P[...,0]),P[...,1],P[...,2]; reg=Y<5; L=lin(o); lu=L.mean(2); G_=lambda d,s_:np.exp(-(d/s_)**2)
    if reg.any():
        # 只处理脸和颈所在的贴图岛；眼珠是另一块，不碰
        e0=J['lods'][0]; V0=np.frombuffer(bytes(b),'<f4',e0['V'][1],e0['V'][0]).reshape(-1,3); U0=np.frombuffer(bytes(b),'<u2',e0['U'][1],e0['U'][0]).reshape(-1,2)/65535; q=U0[(np.abs(V0[:,0])<.06)&(V0[:,1]>1.50)&(V0[:,1]<1.555)&(V0[:,2]>.06)&((U0[:,0]<.5)|(not cav))]*[w,h]; c0=np.median(q,axis=0); gx,gy=np.meshgrid(np.arange(w),np.arange(h)); isl=(np.abs(gx-c0[0])<.155*(w/2 if cav else w))&(np.abs(gy-c0[1])<.135*h); reg=reg&isl
        r,gg,b_=L[...,0],L[...,1],L[...,2]; sk=reg&(hairm(P)<.4)&(lu>.075)&(r>gg*1.15)&(gg>b_*1.02); ref=np.median(L[sk&(lu>np.percentile(lu[sk],50))],axis=0)
        up=.44/ref[0] # 罩着锁甲头巾的脸，烘焙的遮挡把它压得发黑：至少提到阴影里的正常肤色
        if up>1:
            ref=ref*up
            for li,e in enumerate(J['lods']):
                V=np.frombuffer(bytes(b),'<f4',e['V'][1],e['V'][0]).reshape(-1,3); C=np.frombuffer(bytes(b),'u1',e['C'][1],e['C'][0]).reshape(-1,4).copy(); l=lin(C[:,:3].astype(float)); q=(V[:,1]>1.45)&(V[:,1]<1.61)&(np.abs(V[:,0])<.07)&(V[:,2]>.045)&(l[:,0]>l[:,1]*1.25)&(l[:,1]>l[:,2]*1.05); l[q]*=min(up,2.6); C[:,:3]=np.round(srgb(np.minimum(l,ref))*q[:,None]+C[:,:3]*(~q)[:,None]); b[e['C'][0]:e['C'][0]+e['C'][1]]=C.tobytes()
        face=reg&(Zz>.035)&(X<.060)&(Y<1.560)&(Y>1.450); K=(sk|face)&reg; kf=K.astype(np.float32); sg=3.*w/1024; bl=cv2.GaussianBlur(L*kf[...,None],(0,0),sg)/np.maximum(cv2.GaussianBlur(kf,(0,0),sg),.05)[...,None]; n=ref*np.clip(L/np.maximum(bl,1e-3),.88,1.10)
        E=lambda x,y,sx,sy:np.exp(-((X-x)/sx)**2-((Y-y)/sy)**2)
        n=n*(1-.30*E(.031,1.580,.017,.011)-.16*np.clip((Y-1.600)/.03,0,1)-.10*np.clip((1.505-Y)/.03,0,1)*(X<.09)-.12*np.clip((X-.055)/.03,0,1))[...,None]
        n=n*(1+E(.040,1.530,.020,.018)[...,None]*np.array([.10,-.10,-.10])); lip=(E(0,1.4925,.020,.0050)+E(0,1.4790,.017,.0055)).clip(0,1)*(Zz>.09); n=n*(1-lip[...,None]*np.array([.06,.34,.30])); n=n*(1-.62*E(0,1.4855,.024,.0016)*(Zz>.09)-.45*E(.0085,1.5290,.0040,.0028)*(Zz>.09))[...,None]
        br=(np.clip((X-.012)/.004,0,1)*np.clip((.050-X)/.008,0,1)*G_(Y-(1.5985+.004*np.sin((X-.012)*70)),.0040)*(Zz>.05)*.85)[...,None]; n=n*(1-br)+np.array([.060,.036,.022])*br
        f=np.clip(cv2.GaussianBlur(kf,(0,0),1.)*1.6-.3,0,1)[...,None]*K[...,None]; o=srgb(L*(1-f)+n*f)
        if k in PAINT:
            hx=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)],float); ed=lambda d,s_:np.clip(.5-d/s_,0,1)
            for c_,y0,hh,a_ in((PAINT[k][0],1.555,.010,.85),(PAINT[k][1],1.535,.005,.8)): w_=(ed(np.abs(Y-y0)-hh,.002)*(Zz>.03)*reg*a_)[...,None]; o=o*(1-w_)+hx(c_)*w_
    if k in BARE:
        # 赤膊的兵：躯干四肢的肤色对齐到脸
        cl5=k in C5['bare']; B0=np.array([.847,.552,.376] if cl5 else [.511,.276,.154]); gain=ref*(max(1,.62/ref[0]) if cl5 else 1)*1.04/B0; s1,s2=(.11,.15) if cl5 else (.16,.20)
        cw=lambda l:np.exp(-(np.log(np.maximum(l[...,0],1e-4)/np.maximum(l[...,1],1e-4)*B0[1]/B0[0])/s1)**2-(np.log(np.maximum(l[...,1],1e-4)/np.maximum(l[...,2],1e-4)*B0[2]/B0[1])/s2)**2)*np.clip(l.mean(-1)/B0.mean()/.35-.3,0,1)
        l=lin(o); w_=(cw(lin(im))*(1-np.clip(M*1.0,0,1)))[...,None]; o=srgb(l*(1+(gain-1)*w_)); print('  肤色',np.round(B0,3),np.round(ref,3))
        for li,e in enumerate(J['lods']):
            V=np.frombuffer(bytes(b),'<f4',e['V'][1],e['V'][0]).reshape(-1,3); C=np.frombuffer(bytes(b),'u1',e['C'][1],e['C'][0]).reshape(-1,4).copy(); l=lin(C[:,:3].astype(float)); hd=((V[:,1]>1.40)&(np.abs(V[:,0])<.13))|((np.abs(V[:,0])>.455)&(V[:,1]>.4)); w_=(cw(l)*(~hd))[:,None]; C[:,:3]=np.round(srgb(l*(1+(gain-1)*w_))); b[e['C'][0]:e['C'][0]+e['C'][1]]=C.tobytes()
    if k in TONE or k[:3] in TONE:
        # 古铜肤色
        T=np.array(TONE.get(k) or TONE[k[:3]]); sh=lambda l:np.clip((l[...,0]/np.maximum(l[...,1],1e-4)-1.18)/.2,0,1)*np.clip((3.4-l[...,0]/np.maximum(l[...,1],1e-4))/.6,0,1)*np.clip((l[...,1]/np.maximum(l[...,2],1e-4)-1.05)/.2,0,1); bare=k in BARE
        l=lin(o); q=np.clip(M,0,1)*sh(l); q=np.maximum(q,cw(lin(im))) if bare else q; o=srgb(l*(1+(T-1)*q[...,None]))
        for li,e in enumerate(J['lods']):
            V=np.frombuffer(bytes(b),'<f4',e['V'][1],e['V'][0]).reshape(-1,3); C=np.frombuffer(bytes(b),'u1',e['C'][1],e['C'][0]).reshape(-1,4).copy(); l=lin(C[:,:3].astype(float)); hd=((V[:,1]>1.40)&(V[:,1]<1.74)&(np.abs(V[:,0])<.13)&(V[:,2]>-.07))|((np.abs(V[:,0])>.455)&(V[:,1]>.4)); q=hd*sh(l); q=np.maximum(q,sh(l)*(np.abs(l.mean(1)/B0.mean()-1)<.75)) if bare else q; C[:,:3]=np.round(srgb(l*(1+(T-1)*q[:,None]))); b[e['C'][0]:e['C'][0]+e['C'][1]]=C.tobytes()
    if k in C5.get('keepf',()): # 面颊、胡子、裹布是画在脸上的：恢复原色
        r0=im.max(2); w_=(reg&(Zz>.0)&(Y<1.560)&(Y>1.40)&(((r0<92)|(im[...,0]<im[...,2]*1.28)))).astype(np.float32); w_=cv2.GaussianBlur(w_,(0,0),.8)[...,None]; o=o*(1-w_)+im*w_
    if cav:
        # 鞍褥：烘焙的坐垫阴影压得太黑，提亮
        y0,y1,x0,x1=[int(v*h/1024) for v in(724,1016,1030,1312)]; q=o[y0:y1,x0:x1]; V_=q.max(2); r_=np.percentile(V_[V_<np.percentile(V_,88)],70); t=np.clip(V_/r_,.05,1); g_=np.where(t<1,(.66+.34*t)/t,1.); m=np.zeros(V_.shape,np.float32); m[8:-8,8:-8]=1; m=cv2.GaussianBlur(m,(0,0),4); o[y0:y1,x0:x1]=q*(1+(g_-1)*m)[...,None]
    o8=o[...,::-1].clip(0,255).astype(np.uint8); o8=np.dstack([o8,cv2.imread(R+k+'_d.png',0)]) if J.get('dye') else o8 # 染色蒙版进透明通道
    cv2.imwrite(O+k+'_c.webp',o8,[cv2.IMWRITE_WEBP_QUALITY,88]); open(B+k+'.bin','wb').write(b); print(k,round(float((M>.5).mean()),3))
