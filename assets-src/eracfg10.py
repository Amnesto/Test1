"""第十批：古代与中世纪战船上的桨手 rw_*。没有制服，也不带兵器：短袍或半身布裙，多半赤脚。
rw_med 地中海（希腊、罗马、腓尼基、赫梯、亚述属邦）· rw_egy 埃及 · rw_nor 北欧与中世纪西欧 · rw_chn 中国 · rw_lev 阿拉伯、奥斯曼"""
from eracfg5 import C_
import eracfg5 as C5, eracfg6 as C6, eracfg2 as C2
C5.SETS['staff']=(None,None)
def west(C):
    W={}
    W['rw_med']=C5.f(C_(C5.gk,beard=0,barefoot=1),'#cfc09a','bareh','staff',trou='#8a6a44',skirt=(.68,0,0),arm5=.09,belt='#6b4a2c',dye=(['#cfc09a','#b8a27a','#d8ccb0','#a88a64','#8f7a5a','#a86a4a'],['#8a6a44']))
    W['rw_egy']=C5.f(C_(C6.eg,barefoot=1),'#ddd6c4','bareh','staff',body5='nude',arms5='bare',trou='#c9b088',skirt=(.66,.03,.06),hair='#120d0a',dye=(['#e6e0d0','#ddd6c4','#cfc2a4'],['#c9b088']))
    W['rw_chn']=C5.f(C_(C6.yi,legs5='trou',barefoot=1),'#8a7a5a','topk','staff',trou='#6b5a44',band='#5b4a3a',skirt=(.72,.03,.05),arm5=.14,belt='#5b4a34',dye=(['#8a7a5a','#7a6a50','#9a8a68','#6b6a5a','#a0906e','#5f6a70'],['#6b5a44','#7a6a50','#4f4a40']))
    W['rw_nor']=C2.m(C_(C2.vk,hair='#8a6a3e'),'#8a7a5a','#5b4a3a','bare','staff',skirt=(.70,0,0),trim='#5b4632',dye=(['#8a7a5a','#6b5a44','#7a6a50','#5b6670','#7a4a34','#9a8a68','#5f6a4a'],['#5b4a3a','#6b5a44','#4a4238']))
    W['rw_lev']=C2.m(C_(C2.um,boot=0,barefoot=1),'#cfc4a4','#a8997a','turban','staff',hatc='#d8cfb8',skirt=(.62,.06,.10),trim='#8a7a5a',dye=(['#cfc4a4','#b8a882','#a8906a','#8a7a5a','#d8cfb8','#7a6a7a'],['#a8997a','#8a7a5a']))
    for k in W: W[k]={a:v for a,v in W[k].items() if v is not None or a=='skirt'}
    C.update(W)
