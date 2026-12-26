"""兵器/盾预览: wv.py out.png S kind..."""
import sys; from pv import *; import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
row=[]
for k in sys.argv[3:]:
    A,c=build(k); t=paint(A,c,int(sys.argv[2])); w=[p for p in A if p.reg=='musket' and not p.name.startswith(('sh','boss','zt')) or p.name in('shaft',)]; L=RJ[BI['weapon']] if 'weapon' in BI else np.zeros(3)
    V=np.concatenate([p.V for p in w]); lo,hi=V.min(0),V.max(0); m=(lo+hi)/2; h=hi[1]-lo[1]
    row+=[view(w,t,math.pi/2,150,620,560/h,m[1],-m[2]),view(w,t,math.pi/2+.0,170,620,900,hi[1]-.33,-m[2])]
    s=[p for p in A if p.name.startswith(('shield','shback','boss','ztuft'))or p.name=='shaft' and 0]
    if s:
        V=np.concatenate([p.V for p in s]); q=[p for p in s if p.name=='shield'][0]; n=normals(q.V,q.F).mean(0); m=V.mean(0); yaw=math.atan2(n[0],n[2]); r=np.ptp(V,0).max(); row+=[view(s,t,yaw,330,620,300/r,m[1],m[0]*math.cos(yaw)-m[2]*math.sin(yaw))]
cv2.imwrite(sys.argv[1],(np.concatenate(row,1)[...,::-1]*255).astype(np.uint8))
