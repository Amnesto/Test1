"""解包：pack.py 的反向。从 game/units/ 和 game/assets/*.b64.json 还原出 game-bin/（几个测试脚本和制作模型的脚本要读）。
game-bin/ 不进仓库，要用的时候跑一次：python3 unpack.py [输出目录]。已经一样的不重写"""
import base64,glob,json,os,sys
B=(sys.argv[1] if len(sys.argv)>1 else 'game-bin').rstrip('/')+'/';os.makedirs(B,exist_ok=True);n=0
def put(f,b):
    global n
    if not os.path.exists(B+f) or open(B+f,'rb').read()!=b: open(B+f,'wb').write(b)
    n+=1
for f in glob.glob('game/assets/*.b64.json'): put(os.path.basename(f)[:-9]+'.bin',base64.b64decode(json.load(open(f))[0]))
for f in glob.glob('game/units/*.json'):
    k=os.path.basename(f)[:-5];J=json.load(open(f));put(k+'.json',json.dumps(J[0],separators=(',',':'),ensure_ascii=False).encode())
    for s,v in zip(('.bin','_c.webp','_n.webp'),J[1:]): put(k+s,base64.b64decode(v))
print('还原',n,'个文件到',B)
