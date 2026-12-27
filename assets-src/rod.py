"""给步枪加一根可抽出的通条 (骨骼 22)。改 raw/ 原始模型与 json，只做一次；之后重跑 skin.py、pack.py"""
import json,os,sys,numpy as np,math
R='/home/user/total-war/assets-src/raw/'; A='/home/user/total-war/game-bin/'; BONE=22
ID=dict(V=('<f4',3),N=('i1',4),U=('<u2',2),J=('u1',4),W=('u1',4),C=('u1',4))
for k in(sys.argv[1:] or ('br_line','fr_line')):
    J=json.load(open(A+k+'.json'))
    if J.get('rod'): print(k,'已有'); continue
    if not os.path.exists(R+k+'_norod.bin'): open(R+k+'_norod.bin','wb').write(open(R+k+'.bin','rb').read()); json.dump(J,open(R+k+'_norod.json','w'))
    b=open(R+k+'.bin','rb').read(); out=b''
    for li,e in enumerate(J['lods']):
        D={q:np.frombuffer(b,t,e[q][1],e[q][0]).reshape(-1,n).copy() for q,(t,n) in ID.items()}; I=np.frombuffer(b,'<u4' if e['idx32'] else '<u2',e['I'][1],e['I'][0]).copy()
        if li<2:
            w=(D['J'][:,0]==19)&(np.abs(D['V'][:,1]-1.0)<.10)&(D['V'][:,2]<.012)&(np.abs(D['V'][:,0])<.012); w=w if w.any() else (D['J'][:,0]==19)&(D['V'][:,1]>1.1); w=w if w.any() else (D['J'][:,0]==19)&(D['V'][:,1]>.6); q=np.flatnonzero(w)[0]; ns=6 if li==0 else 3; pr=[(.075,.0075),(.10,.0075),(.105,.0048),(1.12,.0048)] if li==0 else [(.075,.0062),(1.12,.0062)]; V=[];N=[];F=[]
            for y,r in pr:
                for i in range(ns): a=2*math.pi*i/ns; V.append((r*math.sin(a),y,-.004+r*math.cos(a))); N.append((math.sin(a)*127,0,math.cos(a)*127,0))
            for j in range(len(pr)-1):
                for i in range(ns): a,b_,c,d=j*ns+i,j*ns+(i+1)%ns,(j+1)*ns+(i+1)%ns,(j+1)*ns+i; F+=[(a,b_,c),(a,c,d)]
            n0=len(D['V']); m=len(V); D['V']=np.concatenate([D['V'],np.array(V,'<f4')]); D['N']=np.concatenate([D['N'],np.round(np.array(N)).astype('i1')])
            for t in('U','C'): D[t]=np.concatenate([D[t],np.repeat(D[t][q][None],m,0)])
            jj=np.zeros((m,4),'u1'); jj[:,0]=BONE; ww=np.zeros((m,4),'u1'); ww[:,0]=255; D['J']=np.concatenate([D['J'],jj]); D['W']=np.concatenate([D['W'],ww]); I=np.concatenate([I,(np.array(F).ravel()+n0).astype(I.dtype)]); e['tris']+=len(F); e['verts']+=m
        D['I']=I
        for t in 'VNUJWCI': out+=b'\0'*((-len(out))%4); a=D[t]; e[t]=[len(out),int(a.size)]; out+=a.tobytes()
    open(R+k+'.bin','wb').write(out); J['rod']=1; J['bones']=23; json.dump(J,open(A+k+'.json','w'),separators=(',',':')); print(k,[(e['tris'],e['verts']) for e in J['lods']],len(out))
