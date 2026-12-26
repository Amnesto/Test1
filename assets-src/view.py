import bpy,numpy as np,math
from mathutils import Vector
def clear(): bpy.ops.wm.read_factory_settings(use_empty=True)
def add(V,F,col=(.6,.6,.6),name='m',rough=.7,smooth=True,vc=None,loc=(0,0,0),metal=0):
    m=bpy.data.meshes.new(name); P=np.c_[V[:,0],-V[:,2],V[:,1]]; m.from_pydata(P.tolist(),[],[list(map(int,f)) for f in F]); m.update()
    if smooth: m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    M=bpy.data.materials.new(name); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if vc is not None:
        a=m.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[vc[:,:3],np.ones(len(V))].astype(np.float32).ravel()); n=M.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name='Col'; M.node_tree.links.new(n.outputs[0],b.inputs['Base Color'])
    m.materials.append(M); o=bpy.data.objects.new(name,m); o.location=(loc[0],-loc[2],loc[1]); bpy.context.scene.collection.objects.link(o); return o
def shot(path,cam=(0,1.2,5),look=(0,.9,0),lens=50,w=900,h=700,spp=16,sun=(-.5,-1,-.7)):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); f=lambda p:Vector((p[0],-p[2],p[1])); o.location=f(cam); o.rotation_euler=(f(look)-f(cam)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o); s.camera=o
    if 'l' not in bpy.data.lights:
        l=bpy.data.lights.new('l','SUN'); l.energy=3.2; l.angle=.1; q=bpy.data.objects.new('l',l); q.rotation_euler=f(sun).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(q)
        w_=bpy.data.worlds.new('w'); s.world=w_; w_.use_nodes=True; w_.node_tree.nodes['Background'].inputs[0].default_value=(.55,.62,.72,1); w_.node_tree.nodes['Background'].inputs[1].default_value=.8
    s.render.engine='CYCLES'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.view_settings.view_transform='AgX'; s.render.resolution_x=w; s.render.resolution_y=h; s.render.filepath=path; bpy.ops.render.render(write_still=True)
