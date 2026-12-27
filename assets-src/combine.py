"""把乘员（install.sh 出的成品，存 crew/）与象、马、车的部件包拼成一个兵种：game-bin/<k>.bin/.json/_c.webp/_n.webp"""
import sys,os,json; sys.path.insert(0,'/home/user/total-war/assets-src')
import numpy as np,cv2; from bigsets import LAY,OFF,SC,CART; from man import BN,BI,NB; import horse as HS
from export import pack_lod; from tack import tack
R='/home/user/total-war/';CR=R+'assets-src/crew/';CA=R+'assets-src/cache/';O=R+'game-bin/'
q_=lambda x,y,w=1024,h=1024:(x,y,w,h)
A2=dict(E=q_(0,0,2048,2048),A=q_(2048,0)); L6=dict(A=q_(0,0),B1=q_(0,1024),C1=q_(1024,1024),h1=q_(1024,0),h2=q_(2048,0),V=q_(2048,1024))
UN={'ca_ele':('elj',(3072,2048),{**A2,'B1':q_(2048,1024)},dict(A='ca_el1',B1='ca_el2',E='af')),
 'se_ele':('elt',(3072,2048),{**A2,'B1':q_(2048,1024,512),'B2':q_(2048,1024,512),'C1':q_(2560,1024,512),'C2':q_(2560,1024,512)},dict(A='se_el1',B1='se_el2',B2='se_el2',C1='se_el3',C2='se_el3',E='as')),
 'qn_ch':('chq',(3072,2048),L6,dict(A='qn_chd',B1='qn_cha',C1='qn_chj',V='qn')),'zo_ch':('chq',(3072,2048),L6,dict(A='zo_chd',B1='zo_cha',C1='zo_chj',V='zo')),
 'pe_ch':('chs',(2048,2048),dict(A=q_(0,0),h1=q_(1024,0),h2=q_(1024,1024),V=q_(0,1024)),dict(A='pe_chd',V='pe')),'se_ch':('chs',(2048,2048),dict(A=q_(0,0),h1=q_(1024,0),h2=q_(1024,1024),V=q_(0,1024)),dict(A='se_chd',V='se')),
 'ga_ch':('chc',(2560,2048),dict(A=q_(0,0),B1=q_(0,1024),h1=q_(1024,0),h2=q_(1024,1024),V=q_(2048,0,512,2048)),dict(A='ga_chd',B1='ga_chw',V='ga'))}
L5=dict(A=q_(0,0),B1=q_(0,1024),h1=q_(1024,0),h2=q_(1024,1024),V=q_(2048,0,1024,1024))
UN.update({'eg_ch':('che',(3072,2048),L5,dict(A='eg_chd',B1='eg_cha',V='eg')),'el_ch':('che',(3072,2048),L5,dict(A='el_chd',B1='el_arc',V='el')),'my_ch':('chm',(3072,2048),L5,dict(A='my_chd',B1='my_chs',V='my')),
 'ht_ch':('chh',(3072,2048),L6,dict(A='ht_chd',B1='ht_chs',C1='ht_chb',V='ht')),'yi_ch':('cht',(3072,2048),L6,dict(A='yi_chd',B1='yi_cha',C1='yi_chg',V='yi')),'nv_ch':('chn',(3072,2048),L6,dict(A='nv_chd',B1='nv_cha',C1='nv_chs',V='nv')),
 **{k+'_ch':('chq',(3072,2048),L6,dict(A=k+'_chd',B1=k+'_cha',C1=k+'_chg',V=k)) for k in('zw','ji','cu')}})
PLM=dict(eg=((178,58,40),(236,230,214),(52,92,120),(236,230,214),(178,58,40)),nv=((168,48,38),(206,160,70),(40,72,110),(206,160,70),(168,48,38)),el=((168,48,38),(206,160,70),(168,48,38)),ht=((150,44,34),(150,44,34),(150,44,34)))  # 马头顶的羽饰
lin=lambda c:np.clip(c,0,1)**2.2; LEG={BI[n] for n in('thighL','shinL','footL','thighR','shinR','footR')}
def crew(k):
    J=json.load(open(CR+k+'.json')); b=open(CR+k+'.bin','rb').read(); L=[]
    for e in J['lods']:
        g=lambda n,t,w:np.frombuffer(b,t,e[n][1],e[n][0]).reshape(-1,w); I=np.frombuffer(b,'<u4' if e.get('idx32') else '<u2',e['I'][1],e['I'][0]); C=g('C','u1',4)/255.
        L.append(dict(V=g('V','<f4',3)[I].astype(float),N=g('N','i1',4)[I][:,:3]/127.,U=(g('U','<u2',2)/65535.)[I],J=g('J','u1',4)[I].astype(int),W=(g('W','u1',4)/255.)[I],C=np.c_[lin(C[:,:3]),C[:,3]*255][I]))
    im=cv2.imread(CR+k+'_c.webp',-1); im=im if im.shape[2]==4 else np.dstack([im,np.full(im.shape[:2],200,np.uint8)]); return J,L,im,cv2.imread(CR+k+'_n.webp')
def pc(k):
    z=np.load(CA+f'pc_{k}.npz'); L=[]
    for l in range(4): W=z[f'W{l}']; W=np.pad(W,((0,0),(0,max(0,4-W.shape[1])))); o=np.argsort(-W,1)[:,:4]; L.append(dict(V=z[f'V{l}'].astype(float),N=z[f'N{l}'],U=z[f'U{l}'].astype(float),J=o,W=np.take_along_axis(W,o,1),C=np.c_[z[f'C{l}'],np.full(len(W),200.)]))
    t=z['tex'][...,::-1]; return None,L,np.dstack([t,np.full(t.shape[:2],200,np.uint8)]),z['nrm'][...,::-1]
def strap(a,ja,b,jb,r,nj,uv,col):
    """两头各绑一根骨头的直带：三棱柱"""
    V=[];J=[];N=[];F=[]
    for p,j in((a,ja),(b,jb)):
        for t in range(3): w=2.1*t; V.append(np.array(p,float)+[r*np.cos(w),r*np.sin(w),0]); N.append([np.cos(w),np.sin(w),0]); J.append([j,0,0,0])
    for i in range(3): F+=[i,(i+1)%3,3+(i+1)%3,i,3+(i+1)%3,3+i]
    F=np.array(F); n=len(F); return dict(V=np.array(V)[F],N=np.array(N)[F],U=np.tile(uv,(n,1)),J=np.array(J)[F],W=np.tile([1.,0,0,0],(n,1)),C=np.tile([*col,200.],(n,1)))
def make(k):
    st,(AW,AH),RC,PC=UN[k]; o=OFF[st]; nb=sum(n for _,n in LAY[st]); atC=np.zeros((AH,AW,4),np.uint8); atC[...,3]=200; atN=np.zeros((AH,AW,3),np.uint8); atN[:]=(110,128,128); done={}; ch=[[] for _ in range(4)]; dye=None; c5=k[:2]
    for name,n in LAY[st]:
        src=PC.get(name); cell=name
        if name[0]=='H': cell='h1' if name in('H1','H4') else 'h2'; src='h_'+c5+'_'+cell
        elif name in('E','V'): pass
        man=name not in('E','V') and name[0]!='H'; J,L,im,nm=crew(src) if man else pc(src); x,y,w,h=RC[cell]
        g=(1.,1.)
        if man and J.get('dye'):
            if dye is None: dye=J['dye']
            g=(dye['cb']/J['dye']['cb'],dye['tb']/J['dye']['tb'])
        rel=lambda a:np.where(a<172,g[0],np.where(a>227,g[1],1.))
        if cell not in done:
            q=cv2.resize(im[...,:3],(w,h),interpolation=cv2.INTER_AREA).astype(float)/255; a=cv2.resize(im[...,3],(w,h),interpolation=cv2.INTER_AREA); q=np.clip(lin(q)*rel(a)[...,None],0,1)**(1/2.2)
            atC[y:y+h,x:x+w,:3]=(q*255+.5).astype(np.uint8); atC[y:y+h,x:x+w,3]=a; atN[y:y+h,x:x+w]=cv2.resize(nm,(w,h),interpolation=cv2.INTER_AREA); done[cell]=1
            if name=='V': atC[y+h-20:y+h,x+w-20:x+w]=(26,34,48,200); atN[y+h-20:y+h,x+w-20:x+w]=(70,128,128)
            for i,q in enumerate(PLM.get(c5,()) if name=='V' else ()): atC[y+h-20:y+h,x+w-20*(i+2):x+w-20*(i+1)]=(*q[::-1],200); atN[y+h-20:y+h,x+w-20*(i+2):x+w-20*(i+1)]=(50,128,128)
        s=SC[st] if name=='E' else 1.; tower=st=='elt' and name in('B1','B2','C1','C2')
        for l in range(4):
            G=L[l]; V=G['V']*s; keep=np.ones(len(V),bool)
            if tower and l>0: dj=G['J'][np.arange(len(V)),G['W'].argmax(1)].reshape(-1,3); keep=np.repeat(~np.isin(dj,list(LEG)).all(1),3)
            C=G['C'].copy(); C[:,:3]*=rel(C[:,3])[:,None]; m=1/1024.; U=G['U']; ch[l].append(dict(V=V[keep],N=G['N'][keep],U=np.c_[(x+np.clip(U[:,0],m,1-m)*w)/AW,(y+np.clip(U[:,1],m,1-m)*h)/AH][keep],J=(G['J']+o[name])[keep],W=G['W'][keep],C=C[keep]))
    if 'V' in o: # 缰绳与靷绳
        rv=[v for n_,v,*_ in tack() if n_=='rein'][0]; b0=rv[np.argmax(rv[:,2])]; bx=max(.05,abs(b0[0])); c=CART[st]; x,y,w,h=RC['V']; uv=((x+w-10)/AW,(y+h-10)/AH); col=lin(np.array([48,34,26])/255.); hd=HS.HI['head']; HL,HR=BI['handL'],BI['handR']; from man import RJ; gh=RJ[HL]+[.07,-.01,.01]; nh=len(c['hx']); fl=c['fl']; zf=dict(chq=-.76,chs=-.90,chc=-.50,che=-.80 if c5!='el' else -.70,chm=-.72,chh=-.64,cht=-.78,chn=-.74)[st]
        for i in range(nh):
            ho=o[f'H{i+1}']
            for j,q in enumerate(PLM.get(c5,())): # 羽饰：一把扇形立在两耳之间
                u=(j-(len(PLM[c5])-1)/2); a=u*.26; d=np.array([np.sin(a),np.cos(a),-.10]); p0=np.array([u*.012,2.10,1.10]); H_=.30-.02*abs(u)
                for l in(0,1,2): uq=((x+w-20*(j+1)-10)/AW,(y+h-10)/AH); cq=lin(np.array(q)/255.); m=p0+d*H_*.55; ch[l].append(strap(p0,ho+hd,m,ho+hd,.014 if l<2 else .02,nb,uq,cq)); ch[l].append(strap(m,ho+hd,p0+d*H_+[0,-.01,-.03],ho+hd,.026 if l<2 else .03,nb,uq,cq))
            for l in(0,1):
                for sx in(1,-1): ch[l].append(strap((sx*bx,b0[1],b0[2]),ho+hd,gh+[0,.012*(i-1.5),.004*sx],o['A']+HL,.0085 if l==0 else .011,nb,uv,col))
                X=c['hx'][i]; inner=abs(X)<.6
                for sx in(1,-1): ch[l].append(strap((sx*.27,1.12,-.04),ho+0,(X*.75+sx*.10,fl-.02,zf) if inner else (X*.86+sx*.05,c['r']+.02,c['z']+.06),o['V'],.012 if l==0 else .015,nb,uv,col))
    blob=b''; meta=dict(name=k,bones=nb,lods=[]); 
    if dye: meta['dye']=dye
    for l in range(4):
        G={q:np.concatenate([c[q] for c in ch[l]]) for q in'VNUJWC'}; Wt=G['W']; 
        # 逐顶点去重
        al=np.round(G['C'][:,3]).astype(int); al=al if dye else np.full(len(al),255); key=np.round(np.c_[G['V']*4000,G['N']*60,G['U']*8192,np.clip(G['C'][:,:3],0,1)*200,al,G['J'][:,0]]).astype(np.int64); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); w=Wt[ix]/np.maximum(Wt[ix].sum(1,keepdims=True),1e-9); w8=np.floor(w*255+.5).astype(int); w8[:,0]+=255-w8.sum(1); J=np.where(w8>0,G['J'][ix],0)
        g=dict(V=G['V'][ix].astype('<f4'),N=np.c_[np.round(np.clip(G['N'][ix],-1,1)*127),np.zeros(len(ix))].astype('i1'),U=np.round(np.clip(G['U'][ix],0,1)*65535).astype('<u2'),J=J.astype('u1'),W=w8.clip(0,255).astype('u1'),C=np.c_[np.round(np.clip(G['C'][ix,:3],0,1)**(1/2.2)*255),al[ix]].astype('u1'),I=inv.astype('<u2' if len(ix)<65536 else '<u4'))
        e=dict(tris=len(inv)//3,verts=len(ix),idx32=g['I'].dtype.itemsize==4)
        for q in 'VNUJWCI': blob+=b'\0'*((-len(blob))%4); e[q]=[len(blob),int(g[q].size)]; blob+=g[q].tobytes()
        meta['lods'].append(e)
    open(O+k+'.bin','wb').write(blob); json.dump(meta,open(O+k+'.json','w'),separators=(',',':')); Q=[cv2.IMWRITE_WEBP_QUALITY,86]; cv2.imwrite(O+k+'_c.webp',atC if dye else atC[...,:3],Q); cv2.imwrite(O+k+'_n.webp',atN,Q); print(k,nb,'骨',[(e['tris'],e['verts']) for e in meta['lods']],round(len(blob)/1e6,2),'MB',[round(os.path.getsize(O+k+s)/1e6,2) for s in('_c.webp','_n.webp')],flush=True)
if __name__=='__main__':
    for k in(sys.argv[1:] or UN): make(k)
