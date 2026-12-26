import json,numpy as np,cv2,sys
S='/tmp/r/'
def rd(n): return cv2.imread(S+n+'.png')
def wr(n,i,w,q=86): cv2.imwrite(n+'.jpg',cv2.resize(i,(w,round(w*i.shape[0]/i.shape[1])),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,q,cv2.IMWRITE_JPEG_PROGRESSIVE,1])
# 地图标注
J=json.load(open(S+'cmap.json')); R=np.array(J['R']); f=J['lens']/36*1600; HH=1600*J['h']/J['w']; g=[]
D={'秦':(-116,8),'楚':(-64,75),'罗马':(0,-104),'塞琉古':(56,34),'孔雀':(-30,40),'匈奴':(76,-40),'百越':(0,30),'羌':(0,0)}
for n,x,y,z in J['labels']:
    v=R.T@(np.array([x,y,z])-np.array(J['loc'])); X=800+v[0]/-v[2]*f; Y=HH/2-v[1]/-v[2]*f; dx,dy=D.get(n,(0,0)); X+=dx; Y+=dy
    if not(30<X<1560): continue
    s=max(17,min(34,34*23/-v[2]))*(1.25 if n in('秦','楚') else 1); g.append(f'<text x="{X:.0f}" y="{Y:.0f}" font-size="{s:.0f}">{n}</text>'); print(n,round(X),round(Y),round(s))
MAP=f'''<svg viewBox="0 0 1600 {HH:.0f}" role="img" aria-label="前 224 年战役地图，秦军南下攻楚"><image href="map.jpg" width="1600" height="{HH:.0f}"/><g font-family="'Noto Serif SC','Songti SC',serif" font-weight="900" fill="#fff" stroke="#1a130c" stroke-width="5" stroke-linejoin="round" paint-order="stroke" text-anchor="middle" letter-spacing="3">{''.join(g)}</g><g font-family="'Noto Sans SC',sans-serif" fill="#fff" font-size="19"><path d="M0 0H1600V52H0Z" fill="#16110d" opacity=".82"/><text x="28" y="34" font-weight="700" font-size="21">前 224 年</text><text x="170" y="34">第 37 回合</text><text x="330" y="34">金 12,400</text><text x="490" y="34">粮 38,900</text><text x="650" y="34">人口 412 万</text><text x="1572" y="34" text-anchor="end" font-weight="700">结束回合</text></g></svg>'''
open('index.html','w').write(open('index.src.html').read().replace('<!--MAP-->',MAP)); print('ok')
