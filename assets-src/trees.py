import sys; sys.path.insert(0,'/home/user/total-war/assets-src')
import json,numpy as np,cv2,bpy,math; from view import *; from export import pack_lod,lin,OUT,SC
A='/tmp/src/ez/package/src/lib/assets/'
SPEC=dict(oak=('oak','oak',15,470,1.62),oak2=('oak','oak',19,580,1.75),ash=('willow','ash',17,500,1.7),aspen=('birch','aspen',18,470,1.45),bush=('oak','haw',2.6,190,1.75),hedge=('oak','haw',2.9,0,0))
LF=('oak','ash','aspen','haw'); CS=640
def cluster(lf,seed):
    """十几到几十根小枝叠成一张密枝丛；haw=山楂（小裂叶，用缩小的橡叶代替）"""
    src=cv2.imread(A+f"leaves/{'oak' if lf=='haw' else lf}_color.png",cv2.IMREAD_UNCHANGED).astype(np.float32); src=cv2.resize(src,(640,640),interpolation=cv2.INTER_AREA); al=src[...,3]/255; lum=src[...,:3]@np.float32([.2,.6,.2]); lum/=lum[al>.5].mean(); tone=dict(oak=(.46,.80,.68),ash=(.50,.80,.70),aspen=(.46,.80,.66),haw=(.44,.74,.66))[lf]
    rgb=np.stack([lum**1.25*q for q in tone],-1)*88; S=1280; r=np.random.default_rng(seed); C=np.zeros((S,S,3),np.float32); a=np.zeros((S,S),np.float32); base=np.float32([320,632]) ; tw=[]
    if lf=='haw':
        for k in range(44): q=r.uniform(0,2*np.pi); d=r.uniform(0,.30)**.8; tw.append((S*(.5+d*np.cos(q)*1.05),S*(.56+d*np.sin(q)*1.0),np.degrees(np.arctan2(np.cos(q),-np.sin(q)))*.7+r.normal(0,30),r.uniform(.20,.30)))
    else:
        for k in range(17): t=r.uniform(.0,.50); sg=r.choice([-1,1]); tw.append((S*(.5+sg*.02),S*(.97-t),sg*r.uniform(18,78),r.uniform(.36,.47)))
        tw+=[(S*.5,S*(.97-t),r.normal(0,14),.44) for t in(.2,.38,.5)]
    n=len(tw)
    for k,(x,y,ang,sc) in enumerate(tw):
        g=sc*S/640; c,q=np.cos(np.radians(ang))*g,np.sin(np.radians(ang))*g; M=np.float32([[c,-q,0],[q,c,0]]); M[:,2]=np.float32([x,y])-M[:,:2]@base; fl=(src.shape[1]-1) if r.random()<.5 else None
        i_,m_=(rgb,al) if fl is None else (rgb[:,::-1],al[:,::-1]); w=lambda im:cv2.warpAffine(im,M,(S,S),flags=cv2.INTER_AREA); m=w(m_); v=(.50+.62*k/n)*r.uniform(.88,1.12); tint=np.float32([1,1,r.uniform(.93,1.07)]); C=C*(1-m[...,None])+w(i_*m_[...,None])*v*tint; a=a+(1-a)*m
    e=np.minimum.reduce([np.arange(S),np.arange(S)[::-1]]); a*=np.clip(np.minimum(e[None],e[:,None]*1. if lf=='haw' else np.where(np.arange(S)[:,None]>S/2,99,e[:,None]))/14,0,1); C/=np.maximum(a,1e-3)[...,None]*1.; o=np.dstack([np.clip(C,0,255),a*255]); return cv2.resize(o,(CS,CS),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8)
def hedge(r):
    """一段 2.7 米长的山楂篱：单片枝丛，壳层密、里面疏，顶部起伏"""
    Q=[];Nn=[];AO=[];uv=np.array([[0,1],[0,0],[1,0],[1,1]],float)
    for k in range(190):
        x=r.uniform(-1.35,1.35); top=1.55+.22*np.sin(x*2.1+1)+.12*np.sin(x*5.3); th=r.uniform(-.25,np.pi+.25); rr=r.uniform(.45,1.)**.5; z=.62*rr*np.cos(th)*(1.12-.25*max(np.sin(th),0)); y=.52*top+.50*top*rr*np.sin(th)
        o=np.array([r.normal(0,.35),np.sin(th)*1.0+.25,np.cos(th)*1.1]); o/=np.linalg.norm(o); up=o+r.normal(0,.45,3)+[0,.35,0]; up/=np.linalg.norm(up); f=np.cross(up,r.normal(0,1,3)); f=f*.55+o*np.sign(f@o or 1)*.6; sd=np.cross(up,f); sd/=np.linalg.norm(sd); w=r.uniform(.62,.92); c=np.array([x,max(y,.22),z]); b=c-up*w*.5; Q.append([b-sd*w/2+up*w,b-sd*w/2,b+sd*w/2,b+sd*w/2+up*w]); Nn.append(np.tile(o*.8+[0,.30,0],(4,1))); AO.append(np.full(4,np.clip(.30+.30*rr**2+.42*(y/top),.22,1.))*np.array([1.08,.86,.86,1.08]))
    ix=np.concatenate([np.array([[0,1,2],[0,2,3]])+4*i for i in range(len(Q))]).ravel(); N=np.array(Nn).reshape(-1,3); N/=np.linalg.norm(N,axis=1,keepdims=True); ao=np.array(AO).ravel(); return np.array(Q).reshape(-1,3)[ix],N[ix],np.tile(uv,(len(Q),1))[ix],np.repeat(ao[:,None],3,1)[ix]*(.9+.2*np.repeat(r.random(len(Q)),6)[:,None])
def stems(r):
    P=[]
    for k in range(9):
        x=r.uniform(-1.25,1.25); a=np.array([x,-.15,r.normal(0,.12)]); b=a+[r.normal(0,.35),1.25,r.normal(0,.25)]; w=.022
        for q in range(3): d=lambda t:np.array([np.cos(t),0,np.sin(t)])*w; t0,t1=q*2.094,(q+1)*2.094; P+=[a+d(t0),b+d(t0)*.5,a+d(t1),a+d(t1),b+d(t0)*.5,b+d(t1)*.5]
    P=np.array(P); N=P*[0,0,0]+[0,.3,.9]; return P,N,np.tile([[0,0],[0,1],[.3,0],[.3,0],[0,1],[.3,1]],(len(P)//6,1)).astype(float)
def load(n):
    o=json.load(open(SC+f'trees/{n}.json')); g=lambda m,k,d:np.array(o[m][k],float).reshape(-1,d); return {k:(g(k,'p',3),g(k,'n',3),g(k,'u',2),np.array(o[k]['i']).reshape(-1,3)) for k in 'bl'}
def decim(V,F,UV,t):
    m=bpy.data.meshes.new('x'); m.from_pydata(V.tolist(),[],F.tolist()); l=m.uv_layers.new(); l.data.foreach_set('uv',UV[F.ravel()].astype(np.float32).ravel()); o=bpy.data.objects.new('x',m); bpy.context.scene.collection.objects.link(o); d=o.modifiers.new('d','DECIMATE'); d.ratio=min(1,t/len(F)); e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); q=bpy.data.meshes.new_from_object(e); vi=np.array([l.vertex_index for l in q.loops]); P=np.array([v.co[:] for v in q.vertices]); N=np.array([v.normal[:] for v in q.vertices]); uv=np.zeros(len(vi)*2,np.float32); q.uv_layers[0].data.foreach_get('uv',uv); t=np.array([list(p.vertices) for p in q.polygons]); bpy.data.objects.remove(o); return P[vi],N[vi],uv.reshape(-1,2)
if __name__=='__main__':
    import os; os.makedirs('/tmp/r/lv/leaves',exist_ok=True)
    for i,lf in enumerate(LF): cv2.imwrite(f'/tmp/r/lv/leaves/{lf}_color.png',cluster(lf,20+i))
    if 'tex' in sys.argv: sys.exit()
    clear(); blob=b''; meta={}; rend=[]
    for n,(bk,lf,H,nl,sc) in SPEC.items():
        if n=='hedge': r=np.random.default_rng(5); LV,LN,LU,LC=hedge(r); P,Nb,Ub=stems(r)
        else:
          T=load(n); V,N,U,F=T['l']; s=H/V[:,1].max(); V=V*s; Vb=T['b'][0]*s; r=np.random.default_rng(3); q=V.reshape(-1,8,3); uq=U.reshape(-1,8,2); c=q.mean(1); k=np.sort(r.choice(len(q),min(nl,len(q)),replace=False)); q=q[k]; c=c[k]; uq=uq[k]; f=sc*(len(V)/8/len(k))**.12*(.85+.35*r.random(len(k))); base=q[:,:1]*0+c[:,None]; q=base+(q-base)*f[:,None,None]
          cc=np.array([c[:,0].mean(),np.percentile(c[:,1],45),c[:,2].mean()]); rad=np.percentile(np.linalg.norm(c-cc,axis=1),92); o=(q-cc)/rad; on=o/np.maximum(np.linalg.norm(o,axis=2,keepdims=True),1e-6); dep=np.clip(np.linalg.norm(o,axis=2),0,1.1); ao=np.clip(.32+.62*dep**1.6+.16*o[...,1],.22,1.); nn=on*.75+np.array([0,.35,0]); nn/=np.linalg.norm(nn,axis=2,keepdims=True); 
          idx=T['l'][3][:4]; ix=np.concatenate([idx+8*i for i in range(len(k))]); LV=q.reshape(-1,3)[ix.ravel()]; LN=nn.reshape(-1,3)[ix.ravel()]; LU=uq.reshape(-1,2)[ix.ravel()]; LC=np.repeat(ao.reshape(-1,1),3,1)[ix.ravel()]*(.9+.2*np.repeat(r.random(len(k)),12)[:,None])
          P,Nb,Ub=decim(Vb,T['b'][3],T['b'][2],1100 if H>5 else 260); Ub=Ub-np.floor(Ub.min(0)); 
        e={}
        for nm,(a,b,c_,d) in dict(wood=(P,Nb,Ub/8,np.clip(.45+.5*(P[:,1:2]/H),0,1)*np.ones((1,3))),leaf=(LV,LN,np.c_[LU[:,0],1-LU[:,1]],LC)).items():
            g=pack_lod([(a,b,c_,np.c_[np.ones(len(a)),np.zeros((len(a),3))],d)],4,True); e[nm]=dict(tris=len(a)//3,verts=len(g['V']))
            for kk in 'VNUCI': blob+=b'\0'*((-len(blob))%4); e[nm][kk]=[len(blob),int(g[kk].size)]; blob+=g[kk].tobytes()
        e.update(h=H,leaf_tex=lf); meta[n]=e; rend.append((n,lf,bk,P,Ub,LV,LU,LC,LN,H)); print(n,e['wood']['tris'],e['leaf']['tris'])
    open(OUT+'trees.bin','wb').write(blob); json.dump(meta,open(OUT+'trees.json','w'),separators=(',',':'))
    from scipy.ndimage import distance_transform_edt; L=[]
    for lf in LF:
        im=cv2.imread(f'/tmp/r/lv/leaves/{lf}_color.png',cv2.IMREAD_UNCHANGED); _,(iy,ix)=distance_transform_edt(im[...,3]<128,return_indices=True); L.append(np.dstack([im[...,:3][iy,ix],im[...,3]]))
    cv2.imwrite(OUT+'leaves.webp',np.hstack(L),[cv2.IMWRITE_WEBP_QUALITY,88]); bk=cv2.resize(cv2.imread(A+'bark/oak_color_1k.jpg'),(256,512),interpolation=cv2.INTER_AREA); cv2.imwrite(OUT+'bark.webp',bk,[cv2.IMWRITE_WEBP_QUALITY,85])
    # 远景替身图: 颜色+透明, 法线
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=24; s.cycles.use_denoising=False; s.render.film_transparent=True; s.view_settings.view_transform='Raw'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.resolution_x=s.render.resolution_y=512; s.cycles.transparent_max_bounces=32; s.cycles.max_bounces=0
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; co=bpy.data.objects.new('c',cam); s.collection.objects.link(co); s.camera=co
    def mesh(V,uv,cols,img,alpha,emit):
        m=bpy.data.meshes.new('m'); m.from_pydata(np.c_[V[:,0],-V[:,2],V[:,1]].tolist(),[],np.arange(len(V)).reshape(-1,3).tolist()); l=m.uv_layers.new(); l.data.foreach_set('uv',uv.astype(np.float32).ravel()); a=m.color_attributes.new('C','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[cols,np.ones(len(V))].astype(np.float32).ravel()); M=bpy.data.materials.new('m'); M.use_nodes=True; nt=M.node_tree; nt.nodes.clear(); out=nt.nodes.new('ShaderNodeOutputMaterial'); E=nt.nodes.new('ShaderNodeEmission'); vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='C'; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img,check_existing=True); t.image.colorspace_settings.name='Non-Color'
        if emit=='c': mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; nt.links.new(t.outputs[0],mx.inputs[6]); nt.links.new(vc.outputs[0],mx.inputs[7]); nt.links.new(mx.outputs[2],E.inputs[0])
        else: nt.links.new(vc.outputs[0],E.inputs[0])
        if alpha: tr=nt.nodes.new('ShaderNodeBsdfTransparent'); ms=nt.nodes.new('ShaderNodeMixShader'); g=nt.nodes.new('ShaderNodeMath'); g.operation='GREATER_THAN'; g.inputs[1].default_value=.45; nt.links.new(t.outputs[1],g.inputs[0]); nt.links.new(g.outputs[0],ms.inputs[0]); nt.links.new(tr.outputs[0],ms.inputs[1]); nt.links.new(E.outputs[0],ms.inputs[2]); nt.links.new(ms.outputs[0],out.inputs[0])
        else: nt.links.new(E.outputs[0],out.inputs[0])
        m.materials.append(M); o=bpy.data.objects.new('m',m); s.collection.objects.link(o); return o
    CI=[];NI=[]
    for (n,lf,bkn,P,Ub,LV,LU,LC,LN,H) in rend:
        cam.ortho_scale=H*1.10; co.location=(0,-60,H*.5); co.rotation_euler=(math.pi/2,0,0); r2=[]
        for md in 'cn':
            a=mesh(P,Ub,(np.ones_like(P)*.55) if md=='c' else np.tile([.5,.6,.9],(len(P),1)),A+'bark/oak_color_1k.jpg',False,md); b=mesh(LV,LU,LC if md=='c' else LN*.5+.5,'/tmp/r/lv/'+f'leaves/{lf}_color.png',True,md); s.render.filepath='/tmp/r/imp.png'; bpy.ops.render.render(write_still=True); r2.append(cv2.imread('/tmp/r/imp.png',cv2.IMREAD_UNCHANGED)); bpy.data.objects.remove(a); bpy.data.objects.remove(b)
        c,nr=r2; al=c[...,3]; _,(iy,ix)=distance_transform_edt(al<200,return_indices=True); CI.append(np.dstack([c[...,:3][iy,ix],al])); NI.append(nr[...,:3][iy,ix])
    cv2.imwrite(OUT+'imp_c.webp',np.hstack(CI),[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite(OUT+'imp_n.webp',np.hstack(NI),[cv2.IMWRITE_WEBP_QUALITY,88]); a=np.hstack(CI); bg=np.full(a[...,:3].shape,170.); w=a[...,3:]/255.; cv2.imwrite('/tmp/r/imp_v.png',np.vstack([bg*(1-w)+a[...,:3]*w,np.hstack(NI)]).astype(np.uint8))
