"""把只改在成品上的形状（saddle.py 压鞍皮、drape.py 理衣摆）并回 raw/，以后重跑 skin.py 不会冲掉；旧头的底稿顺带换成新头。
在 skin → saddle → drape 之后跑：keep.py 兵种...　　keep.py -c 兵种... 只核对底稿重跑一遍和成品差多少"""
import sys,json,os,numpy as np,headswap as HW,facepaint as FP
R='/home/user/total-war/assets-src/raw/';G='/home/user/total-war/game-bin/'
def put(p,d): open(p+'.t','wb').write(d); os.replace(p+'.t',p)
def chain(raw,J,cav,k): return HW.fix(HW.neck(HW.hat(raw,J,cav,FP.CFG[k]['hat']),J,cav,k,FP.CFG[k]),J)
if __name__=='__main__':
    A=sys.argv[1:]; chk='-c' in A; A=[a for a in A if a!='-c']; bad=[]
    for k in A:
        J0=json.load(open(R+k+'.json')); raw=open(R+k+'.bin','rb').read(); J=json.load(open(G+k+'.json')); fin=open(G+k+'.bin','rb').read(); cav=J['bones']>30
        end=max(e['I'][0]+e['I'][1]*(4 if e.get('idx32') else 2) for e in J0['lods'])
        if end!=len(raw): bad.append((k,'底稿参数和模型对不上')); continue
        raw,J1=HW.swap(raw,J0,cav); raw=bytes(raw); base=chain(raw,J1,cav,k)
        if len(base)!=len(fin): bad.append((k,'顶点数不同')); continue
        out=bytearray(raw); n=0; mx=0.
        for e in J1['lods']:
            a,b,r=HW.get(base,e),HW.get(fin,e),HW.get(raw,e); mx=max(mx,float(np.abs(a['V']-b['V']).max()))
            for c in 'VNJW':
                m=(a[c]!=b[c]).any(1)
                if m.any(): q=r[c].copy(); q[m]=b[c][m]; o=e[c][0]; q=q.tobytes(); out[o:o+len(q)]=q; n+=int(m.sum())
        if chk:
            if mx>.004: bad.append((k,round(mx,3)))
            continue
        J1.pop('sk',0); put(R+k+'.bin',bytes(out)); put(R+k+'.json',json.dumps(J1,separators=(',',':')).encode()); print(k,n,round(mx,3))
    if bad or chk: print('要看的',len(bad),bad)
