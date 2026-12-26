"""比对线上文件清单与本地 game/：pubdiff.py 清单.json → 列出要传的文件，按每批 ≤250 个、≤60 MB 分组写到 /tmp/r/pub_N.json"""
import json,sys,os,hashlib
s=open(sys.argv[1]).read(); J=json.loads(s[s.index('{'):]) ; L={f['path']:f.get('sha256') for f in J['files']}
R='/home/user/total-war/game'; loc={}
for d,_,fs in os.walk(R):
    for f in fs:
        p=os.path.join(d,f); r=os.path.relpath(p,R)
        if r=='dev.html' or r.startswith('.') or r.endswith(('.map','.bin')): continue
        loc[r]=(p,os.path.getsize(p))
new=[(r,p,s) for r,(p,s) in sorted(loc.items()) if hashlib.sha256(open(p,'rb').read()).hexdigest()!=L.get(r)]
gone=[r for r in L if r not in loc]
G=[[]];n=0
units=[x for x in new if x[0].startswith('units/')]; rest=[x for x in new if not x[0].startswith('units/')]
# 线上还没换成兵种包时：先传旧年代的包，再换代码、撤散件，最后补新年代
old=[x for x in units if 'assets/'+x[0][6:-5]+'.json' in L]; late=[x for x in units if x not in old]
def cut(l,n,mb):
    o=[];s=0
    while l and len(o)<n and s+l[0][2]<=mb*1e6: s+=l[0][2]; o.append(l.pop(0))
    return o
steps=[]; room=512-len(L); steps.append(cut(old,min(room,250),60)); a=old[:]+rest; old=[]; s=sum(x[2] for x in a)/1e6; steps.append(a+cut(late,250-len(a),60-s))
while late: steps.append(cut(late,250,60))
for k,g in enumerate(steps): json.dump([{'as':r,'path':p} for r,p,_ in g],open(f'/tmp/r/pub_{k}.json','w')); print(k,len(g),round(sum(x[2] for x in g)/1e6,1),'MB',' '.join(x[0] for x in g))
json.dump(gone,open('/tmp/r/pub_gone.json','w')); print('线上',len(L),'本地',len(loc),'总',round(sum(s for _,s in loc.values())/1e6,1),'MB；要撤',len(gone))
