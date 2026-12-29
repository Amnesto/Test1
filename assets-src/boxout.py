"""十九世纪军装：弹药盒原先埋在外衣下摆里、只露一个尖角；挪到右后侧、挂在衣摆外面。改 raw/ 的 bin，可反复运行"""
import json,numpy as np,sys
R='/home/user/total-war/assets-src/raw/';O='/home/user/total-war/game-bin/'
C0=np.array([-.165,.865,-.075]); D=np.array([-.66,0,-.75]); D/=np.linalg.norm(D); a=np.arctan2(-D[2],-D[0]); # 盒子外法线 (-1,0,0) 转到 D
M=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]); M=M if (M@[-1,0,0])@D>.99 else M.T
def rad(V,y=.865):
    q=V[(abs(V[:,1]-y)<.04)]; n=np.linalg.norm(q[:,[0,2]],axis=1); d=(q[:,[0,2]]@D[[0,2]])/n; return np.percentile(n[d>.93],90) if (d>.93).sum()>3 else None
if __name__=='__main__':
    for k in sys.argv[1:]:
        J=json.load(open(R+k+'.json')); b=bytearray(open(R+k+'.bin','rb').read()); r=None; o=[]
        for e in J['lods']:
            V=np.frombuffer(bytes(b),'<f4',e['V'][1],e['V'][0]).reshape(-1,3).copy(); N=np.frombuffer(bytes(b),'i1',e['N'][1],e['N'][0]).reshape(-1,4).copy(); U=np.frombuffer(bytes(b),'<u2',e['U'][1],e['U'][0]).reshape(-1,2)/65535
            m=(U[:,0]>.795)&(U[:,0]<.885)&(U[:,1]>.79)&(U[:,1]<.87)&(np.linalg.norm(V-C0,axis=1)<.13)
            if r is None: r=rad(V[~m]); c=D*(r+.012)+[0,C0[1]+.015,0]
            if m.any(): V[m]=(V[m]-C0)*[1,.92,.80]@M.T+c; N[m,:3]=np.clip(np.round(N[m,:3]@M.T),-127,127)
            b[e['V'][0]:e['V'][0]+V.nbytes]=V.tobytes(); b[e['N'][0]:e['N'][0]+N.nbytes]=N.tobytes(); o.append(int(m.sum()))
        open(R+k+'.bin','wb').write(b); print(k,o,round(r,3))
