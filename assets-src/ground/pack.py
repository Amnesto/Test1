# 把 Poly Haven（CC0）的实拍材质打成游戏用的贴图：_c 颜色，_n = 法线 xy + 粗糙度。用法 python3 -I pack.py <下载目录> <输出目录>
import sys,json,cv2,numpy as np
src,out=sys.argv[1:3]
N=dict(leaf='forest_leaves_03',rock='rock_face_03',pebble='ganges_river_pebbles',sand='coast_sand_01',snow='snow_02',mud='brown_mud',crack='dry_ground_01',stony='rock_ground',
 rubble='old_stone_wall',pale='medieval_blocks_05',ashlar='large_sandstone_blocks_01',poly='japanese_stone_wall',brick='medieval_red_brick',plaster='white_plaster_rough_01',clay='clay_plaster',adobe='clay_block_wall',plank='old_planks_02',dark='weathered_planks',thatch='reed_roof_04',reed='thatch_roof_angled',barrel='clay_roof_tiles_02',tile='clay_roof_tiles_03',pan='roof_07',slate='roof_slates_03',shingle='roof_slates_02',marble='marble_01')
M={}
for k,n in N.items():
    c=cv2.imread(f'{src}/{n}_diff.jpg')
    if c is None:print('缺',n);continue
    nr=cv2.imread(f'{src}/{n}_nor_gl.jpg');r=cv2.imread(f'{src}/{n}_rough.jpg',0)
    if k in('leaf','sand','snow','mud','plaster','clay'):# 去掉大块明暗，免得平铺时看出重复
        f=c.astype(np.float32);b=np.stack([cv2.GaussianBlur(np.tile(f[...,i],(3,3)),(0,0),90)[1024:2048,1024:2048] for i in range(3)],-1);c=np.clip(f*(f.mean((0,1))/b)**.8,0,255).astype(np.uint8)
    cv2.imwrite(f'{out}/{k}_c.webp',c,[cv2.IMWRITE_WEBP_QUALITY,90])
    q=np.stack([r if r is not None else np.full(c.shape[:2],220,np.uint8),nr[...,1],nr[...,2]],-1);cv2.imwrite(f'{out}/{k}_n.webp',q,[cv2.IMWRITE_WEBP_QUALITY,88])
    M[k]=[round(float(v),4) for v in ((c[...,::-1]/255.)**2.2).reshape(-1,3).mean(0)]
json.dump(M,open(f'{out}/mean.json','w'));print(M)
