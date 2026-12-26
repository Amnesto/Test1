import json,numpy as np,cv2,sys
S='/tmp/r/'
def rd(n): return cv2.imread(S+n+'.png')
def wr(n,i,w,q=86): cv2.imwrite(n+'.jpg',cv2.resize(i,(w,round(w*i.shape[0]/i.shape[1])),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,q,cv2.IMWRITE_JPEG_PROGRESSIVE,1])
for n in('zama','steppe','nagashino','waterloo','paris','cmap'): wr(n if n!='cmap' else 'map',rd(n),2000)
# 题图：五个时代斜切拼幅；cx=各图取景中心(相对宽度), z=放大
W,H=2400,1240; out=np.zeros((H,W,3),np.float32); P=[('zama',.505,1.5,.40),('steppe',.46,1.32,.42),('nagashino',.40,1.45,.60),('waterloo',.635,1.75,.62),('paris',.56,1.35,.55)]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); sl=150; e=[-400]+[W*k/5 for k in(1,2,3,4)]+[W+400]
for k,(n,cx,z,cy) in enumerate(P):
    i=rd(n); s=H/i.shape[0]*z; mid=W*(k+.5)/5; M=np.float32([[s,0,mid-cx*i.shape[1]*s],[0,s,min(0,max(H-i.shape[0]*s,H/2-cy*i.shape[0]*s))]]); j=cv2.warpAffine(i,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    off=(yy/H-.5)*-sl; a=np.clip(xx-(e[k]+off)-3,0,1)*np.clip((e[k+1]+off)-xx-3,0,1); out+=j*a[...,None]
wr('hero',out.clip(0,255).astype(np.uint8),2000)
# 地图标注
J=json.load(open(S+'cmap.json')); R=np.array(J['R']); f=J['lens']/36*1600; HH=1600*J['h']/J['w']; g=[]
D={'秦':(-116,8),'楚':(-64,75),'罗马':(0,-104),'塞琉古':(56,34),'孔雀':(-30,40),'匈奴':(76,-40),'百越':(0,30),'羌':(0,0)}
for n,x,y,z in J['labels']:
    v=R.T@(np.array([x,y,z])-np.array(J['loc'])); X=800+v[0]/-v[2]*f; Y=HH/2-v[1]/-v[2]*f; dx,dy=D.get(n,(0,0)); X+=dx; Y+=dy
    if not(30<X<1560): continue
    s=max(17,min(34,34*23/-v[2]))*(1.25 if n in('秦','楚') else 1); g.append(f'<text x="{X:.0f}" y="{Y:.0f}" font-size="{s:.0f}">{n}</text>'); print(n,round(X),round(Y),round(s))
MAP=f'''<svg viewBox="0 0 1600 {HH:.0f}" role="img" aria-label="前 224 年战役地图，秦军南下攻楚"><image href="map.jpg" width="1600" height="{HH:.0f}"/><g font-family="'Noto Serif SC','Songti SC',serif" font-weight="900" fill="#fff" stroke="#1a130c" stroke-width="5" stroke-linejoin="round" paint-order="stroke" text-anchor="middle" letter-spacing="3">{''.join(g)}</g><g font-family="'Noto Sans SC',sans-serif" fill="#fff" font-size="19"><path d="M0 0H1600V52H0Z" fill="#16110d" opacity=".82"/><text x="28" y="34" font-weight="700" font-size="21">前 224 年</text><text x="170" y="34">第 37 回合</text><text x="330" y="34">金 12,400</text><text x="490" y="34">粮 38,900</text><text x="650" y="34">人口 412 万</text><text x="1572" y="34" text-anchor="end" font-weight="700">结束回合</text></g></svg>'''
# 会战 HUD：坐标按 waterloo 1600 宽
U=json.load(open('hud.json')); HB=1600*1004/2400; h=[]
for x,y,rx,ry,sel in U['rings']: h.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="none" stroke="{"#ffd34d" if sel else "#ffffff"}" stroke-width="{4 if sel else 2}" opacity="{1 if sel else .75}"/>')
for x,y,n,m,c in U['tags']: h.append(f'<g transform="translate({x} {y})"><path d="M-62 -34H62V0H8L0 10L-8 0H-62Z" fill="{c}"/><text y="-11" text-anchor="middle" font-size="17" font-weight="700">{n}</text><rect x="-62" y="-40" width="124" height="6" fill="#111"/><rect x="-62" y="-40" width="{124*m:.0f}" height="6" fill="{"#7fd06b" if m>.5 else "#ffb03a"}"/></g>')
cards=[('近卫掷弹兵',100,.95),('近卫掷弹兵',96,.92),('线列步兵',88,.71),('线列步兵',74,.55),('线列步兵',61,.38),('散兵',45,.62),('胸甲骑兵',92,.86),('胸甲骑兵',90,.84),('12 磅炮',58,.90)]
B=HB-112; h.append(f'<rect y="{B-14:.0f}" width="1600" height="126" fill="#0f1216" opacity=".84"/>')
for i,(n,c,m) in enumerate(cards): x=28+i*140; s=i==2; h.append(f'<g transform="translate({x} {B:.0f})"><rect width="130" height="92" fill="{"#2f4a78" if i<6 else "#5a3a24" if i<8 else "#3c4248"}" stroke="{"#ffd34d" if s else "#59616b"}" stroke-width="{3 if s else 1}"/><text x="10" y="28" font-size="17" font-weight="700">{n}</text><text x="10" y="58" font-size="21">{c}<tspan font-size="15" fill="#c8ced6"> / 100</tspan></text><rect x="10" y="72" width="110" height="8" fill="#111"/><rect x="10" y="72" width="{110*m:.0f}" height="8" fill="{"#7fd06b" if m>.5 else "#ffb03a"}"/></g>')
for i,(a,b) in enumerate((('横队','火力'),('纵队','机动'),('方阵','抗骑'))): h.append(f'<g transform="translate({1300+i*94} {B:.0f})"><rect width="86" height="92" fill="{"#8a6a1c" if i==1 else "#23282f"}" stroke="#59616b"/><text x="43" y="42" text-anchor="middle" font-size="20" font-weight="700">{a}</text><text x="43" y="70" text-anchor="middle" font-size="15" fill="#e4e4e4">{b}</text></g>')
top=f'<rect x="560" y="0" width="480" height="50" fill="#0f1216" opacity=".84"/><text x="800" y="33" text-anchor="middle" font-size="19" font-weight="700">14:20　暂停中</text><rect x="580" y="21" width="130" height="10" fill="#3f6bb0"/><rect x="890" y="21" width="104" height="10" fill="#c23a2c"/>'
HUD=f'''<svg viewBox="0 0 1600 {HB:.0f}" role="img" aria-label="会战界面示意：选中线列步兵，向英军战线推进"><defs><marker id="ar" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#ff4b33"/></marker></defs><image href="waterloo.jpg" width="1600" height="{HB:.0f}"/><g font-family="'Noto Sans SC',sans-serif" fill="#fff"><path d="{U['path']}" fill="none" stroke="#ff4b33" stroke-width="6" stroke-dasharray="16 9" marker-end="url(#ar)"/>{''.join(h)}{top}</g></svg>'''
open('index.html','w').write(open('index.src.html').read().replace('<!--MAP-->',MAP).replace('<!--HUD-->',HUD)); print('ok',[ (n,__import__('os').path.getsize(n+'.jpg')//1024) for n in('hero','map','zama','steppe','nagashino','waterloo','paris')])
