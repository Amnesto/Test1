"""锁甲护颈：烘焙的遮蔽阴影太重，看着像一头黑发。把这块贴图和远景顶点色提亮到该有的灰度。读写 raw/，可反复运行（按目标亮度拉平）"""
import json,numpy as np,cv2,sys
R='/home/user/total-war/assets-src/raw/';O='/home/user/total-war/game-bin/'
lin=lambda c:(c/255.)**2.2; srgb=lambda c:np.clip(c,0,1)**(1/2.2)*255
def run(k,go=1,T=.105):
    J=json.load(open(O+k+'.json')); b=bytearray(open(R+k+'.bin','rb').read()); im=cv2.imread(R+k+'_c.webp'); h,w=im.shape[:2]; cav=w>h; sx=.5 if cav else 1; r=(.8214*sx,.9026,.9946*sx,.9958); f=None
    for l,e in enumerate(J['lods']):
        V=np.frombuffer(bytes(b),'<f4',e['V'][1],e['V'][0]).reshape(-1,3); U=np.frombuffer(bytes(b),'<u2',e['U'][1],e['U'][0]).reshape(-1,2)/65535; y0=V[U[:,0]<.5,1].max()-1.80 if cav else 0
        m=(U[:,0]>r[0]-.002)&(U[:,0]<r[2]+.002)&(U[:,1]>r[1]-.002)&(U[:,1]<r[3]+.002)
        if l==0:
            if m.sum()<20: return None
            a,c,d,g=[int(round(q)) for q in(r[0]*w+3,r[1]*h+3,r[2]*w-3,r[3]*h-10)]; p=lin(im[c:g,a:d].astype(float)); cur=p.mean(); sat=(p.max(2)-p.min(2)).mean()/max(cur,1e-4); f=float(np.clip(T/cur,.5,9)); 
            nb=cv2.imread(O+k+'_n.webp')[c+4:g-4,a+4:d-4,0].mean()/255; T=.045 if sat>.5 else .24 if nb>.51 else .105; f=float(np.clip(T/cur,.5,30))
            if not go: return cur,sat,int(m.sum()),V[m].min(0).round(2),V[m].max(0).round(2)
            if abs(f-1)<.06: return cur,f
            q=lin(im.astype(float)); q[c-3:g+10,a-3:d+3]*=f; im=srgb(q).round().astype(np.uint8)
        if l>1 and m.any():
            C=np.frombuffer(bytes(b),'u1',e['C'][1],e['C'][0]).reshape(-1,4).copy(); c_=lin(C[m,:3].astype(float)); C[m,:3]=srgb(c_*min(f,T/max(c_.mean(),1e-4))).round(); b[e['C'][0]:e['C'][0]+C.nbytes]=C.tobytes()
    cv2.imwrite(R+k+'_c.webp',im,[cv2.IMWRITE_WEBP_QUALITY,92]); open(R+k+'.bin','wb').write(b); return cur,f
if __name__=='__main__':
    for k in sys.argv[1:]:
        if not k.startswith(('mf_','um_','vk_','ag_','nm_','tg_','cr_','ay_','mo_','sg_','en_','fq_','ot_','mg_')): continue
        x=run(k.strip('?'),not k.endswith('?')); print(k,x) if x else None
