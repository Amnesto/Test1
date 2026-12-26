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
# 先传线上没有的兵种包（旧代码用不到，不碍事），再传改过的包，代码、动作和页面放最后一批一起换
units=sorted([x for x in new if x[0].startswith('units/')],key=lambda x:(x[0] in L,x[0])); rest=[x for x in new if not x[0].startswith('units/')]
def cut(l,n,mb):
    o=[];s=0
    while l and len(o)<n and s+l[0][2]<=mb*1e6: s+=l[0][2]; o.append(l.pop(0))
    return o
steps=[]; rs=sum(x[2] for x in rest)/1e6
while units:
    if len(units)+len(rest)<=250 and sum(x[2] for x in units)/1e6+rs<=60: break
    steps.append(cut(units,250,60))
steps.append(units+rest)
for k,g in enumerate(steps): json.dump([{'as':r,'path':p} for r,p,_ in g],open(f'/tmp/r/pub_{k}.json','w')); print(k,len(g),round(sum(x[2] for x in g)/1e6,1),'MB',' '.join(x[0] for x in g))
json.dump(gone,open('/tmp/r/pub_gone.json','w')); print('线上',len(L),'本地',len(loc),'总',round(sum(s for _,s in loc.values())/1e6,1),'MB；要撤',len(gone))
