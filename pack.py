"""打包（反向是 unpack.py）：game-bin/ 里的中间文件 → 网页能读的 JSON（公开链接下 .bin 会被当下载拦掉，.json 不会）
兵种/火炮：<k>.bin + <k>.json + <k>_c.webp + <k>_n.webp 合成一个 game/units/<k>.json = [参数, 模型, 颜色贴图, 法线贴图]，后三项是 base64。
线上一个版本最多 512 个文件，所以一个兵种只占一个。地形、动作等仍是 game/assets/<名>.b64.json。没变的不重写"""
import base64,glob,json,os
B='game-bin/';WORLD={'anim','build','trees','height','crop','props'};b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
def put(o,v):
    s=json.dumps(v,separators=(',',':'),ensure_ascii=False)
    if not os.path.exists(o) or open(o).read()!=s: open(o+'.tmp','w').write(s); os.replace(o+'.tmp',o)
    return len(s)
os.makedirs('game/units',exist_ok=True);t=n=0
for f in sorted(glob.glob(B+'*.bin')):
    k=os.path.basename(f)[:-4]
    if k in WORLD or k.startswith('anim-'): t+=put('game/assets/'+k+'.b64.json',[b64(f)]); continue
    if not os.path.exists(B+k+'.json'): print('缺参数',k); continue
    t+=put('game/units/'+k+'.json',[json.load(open(B+k+'.json')),b64(f)]+[b64(B+k+s) for s in('_c.webp','_n.webp') if os.path.exists(B+k+s)]); n+=1
print('兵种包',n,'共',round(t/1e6,1),'MB')
