# 把 .bin 打成 JSON 里的 base64：公开链接下 .bin 会被当下载拦掉，.json 不会
import base64,glob,json,os
for f in glob.glob('game/assets/*.bin'): os.replace(f,'game-bin/'+os.path.basename(f))
t=0
for f in sorted(glob.glob('game-bin/*.bin')):
    o='game/assets/'+os.path.basename(f)[:-4]+'.b64.json'; s=json.dumps([base64.b64encode(open(f,'rb').read()).decode()]); open(o,'w').write(s); t+=len(s)
print(t/1e6)
