"""量手腕：每个动作里手相对前臂弯了多少（屈/伸、尺/桡偏）、扭了多少。
用法: python wrist.py [集合...]   屈=掌心侧 伸=手背侧 尺=小指侧 桡=拇指侧；人体极限约 屈80 伸70 尺35 桡20 扭90"""
import sys,json,os; sys.path.insert(0,'/home/user/total-war/assets-src'); from anim import *
G='/home/user/total-war/game-bin/'; A='/home/user/total-war/game/assets/'
def wr(R,s,sk=True):
    """R: (n,bones,3,3)，相对静止姿态的旋转 -> 屈伸角、尺桡角、扭转角（度）"""
    H=HAND[s]; F=R[:,BI['farm'+s]]; Q=np.einsum('nji,njk->nik',F,R[:,BI['hand'+s]]); u=rd('farm'+s); k=nz(H['kn']-u*(H['kn']@u)); p=nz(np.cross(k,u)); p=p if p@H['pn']>0 else -p
    d=Q@u; fl=np.degrees(np.arctan2(d@p,d@u)); dv=np.degrees(np.arcsin(np.clip(d@k,-1,1)))
    T=[]
    for q in Q: S=align(u,q@u); w=rot_log(S.T@q); T.append(math.degrees(w@u))
    return fl,dv,np.array(T)
def bad(fl,dv,tw): return np.maximum.reduce([fl/80,-fl/70,dv/25,-dv/40,np.abs(tw)/95])
def sets():
    m=json.load(open(A+'anim.json')); b=open(G+'anim.bin','rb').read()
    for k in('inf','cav'): yield k,m[k],b
    for n in('pik','swd','bow','lan','spr','axe','hbw','rif','jav','leg','hjv'):
        m=json.load(open(A+f'anim-{n}.json')); b=open(G+f'anim-{n}.bin','rb').read()
        for k in m: yield k,m[k],b
if __name__=='__main__':
    want=sys.argv[1:]; tot={}
    for k,m,b in sets():
        if want and k not in want: continue
        S=np.frombuffer(b,np.float16,m['frames']*m['bones']*12,m['off']).reshape(m['frames'],m['bones'],3,4)[...,:3].astype(float)
        for n,c in m['clips'].items():
            R=S[c['s']:c['s']+c['n']]; o=[]
            for s in 'LR':
                fl,dv,tw=wr(R,s); q=bad(fl,dv,tw); i=int(q.argmax()); o.append((q[i],f"{s}:{'!' if q[i]>1 else ' '}屈{fl.min():4.0f}~{fl.max():3.0f} 偏{dv.min():4.0f}~{dv.max():3.0f} 扭{tw.min():4.0f}~{tw.max():3.0f} 超{(q>1).mean()*100:3.0f}%"))
            tot.setdefault(k,[]).append((max(o[0][0],o[1][0]),n,o))
    for k,L in tot.items():
        L.sort(key=lambda a:-a[0]); print(f"== {k} {len(L)} 个动作，超限 {sum(a[0]>1 for a in L)}")
        for q,n,o in L[:int(os.environ.get('N',8))]: print(f'  {q:4.1f} {n:9}',o[0][1],'|',o[1][1])
