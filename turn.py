import json,sys,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
R=json.load(open(sys.argv[1])); S=260; rows=[]
import glob
import subprocess; F=ImageFont.truetype(subprocess.run(['fc-match','-f','%{file}','sans:lang=zh-cn'],capture_output=True,text=True).stdout,15)
for r in R:
    A=np.array([m[:2] for f in r['fr'] for m in f['m']]); c=(A.min(0)+A.max(0))/2; w=max((A.max(0)-A.min(0)).max()*1.08,40); row=[]
    for f in r['fr']:
        im=Image.new('RGB',(S,S),(236,232,220)); d=ImageDraw.Draw(im); P=lambda x,z:((x-c[0])/w*S+S/2,S/2-(z-c[1])/w*S)
        for g in f.get('g') or []:
            x,y=P(g[0],g[1]); e=P(g[0]+2.4*np.sin(g[2]),g[1]+2.4*np.cos(g[2])); d.line([x,y,*e],fill=(30,30,30),width=4)
        for x,z,a,m in f['m']:
            p=P(x,z); q=P(x+1.3*np.sin(a),z+1.3*np.cos(a)); col=(190,60,30) if m else (40,70,130); d.line([*p,*q],fill=col,width=1); d.ellipse([p[0]-1.6,p[1]-1.6,p[0]+1.6,p[1]+1.6],fill=col)
        d.text((5,3),(r['n']+' ' if f is r['fr'][0] else '')+f['t']+'秒',font=F,fill=(0,0,0)); row.append(np.array(im)); 
    rows.append(np.hstack(row[:8]))
W=max(r.shape[1] for r in rows); cv2.imwrite(sys.argv[2],np.vstack([np.pad(r,((0,3),(0,W-r.shape[1]),(0,0))) for r in rows])[...,::-1])
