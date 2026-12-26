"""Render original textile quality illustrations with Blender.
Run with Blender's Python interpreter in background mode.
"""
import bpy, math, os
from mathutils import Vector
from math import sin, cos, pi

OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../public/assets/images/quality-topics'))
os.makedirs(OUT, exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def material(name, color, rough=.5, metallic=0, textile=False):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    n=m.node_tree.nodes; l=m.node_tree.links; p=n.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metallic
    if textile:
        p.inputs['Sheen Weight'].default_value=.32
        tex=n.new('ShaderNodeTexCoord')
        waves=[]
        for axis in ('X','Y'):
            w=n.new('ShaderNodeTexWave'); w.wave_type='BANDS'; w.bands_direction=axis
            w.inputs['Scale'].default_value=18.0
            w.inputs['Distortion'].default_value=.65
            w.inputs['Detail Scale'].default_value=1.2
            l.new(tex.outputs['Object'],w.inputs['Vector']); waves.append(w)
        mix=n.new('ShaderNodeMath'); mix.operation='MULTIPLY'
        l.new(waves[0].outputs['Color'],mix.inputs[0]); l.new(waves[1].outputs['Color'],mix.inputs[1])
        ramp=n.new('ShaderNodeValToRGB')
        ramp.color_ramp.elements[0].position=.05
        ramp.color_ramp.elements[0].color=(*(c*.82 for c in color),1)
        ramp.color_ramp.elements[1].position=.8
        ramp.color_ramp.elements[1].color=(*(min(c*1.05,1) for c in color),1)
        l.new(mix.outputs[0],ramp.inputs[0]); l.new(ramp.outputs[0],p.inputs['Base Color'])
        bump=n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.5; bump.inputs['Distance'].default_value=.025
        l.new(mix.outputs[0],bump.inputs['Height']); l.new(bump.outputs[0],p.inputs['Normal'])
    return m

def assign(o,m): o.data.materials.append(m); return o
def box(loc,scale,mat,bev=.04,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object
    o.dimensions=scale; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler[2]=rot; assign(o,mat)
    if bev:
        mod=o.modifiers.new('Soft edges','BEVEL'); mod.width=bev; mod.segments=3
        o.modifiers.new('Corner normals','WEIGHTED_NORMAL')
    return o
def cyl(loc,r,depth,mat,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=depth,location=loc,rotation=rot)
    o=bpy.context.object; assign(o,mat)
    mod=o.modifiers.new('Machined edge','BEVEL'); mod.width=.025; mod.segments=3
    o.modifiers.new('Corner normals','WEIGHTED_NORMAL')
    for f in o.data.polygons: f.use_smooth=True
    return o
def cloth(x,y,z,w,h,mat,angle=0):
    base=box((x,y,z),(w,h,.10),mat,.045,angle)
    verts=[]; faces=[]; steps=32
    for j in range(steps+1):
        for i in range(steps+1):
            u=i/steps; v=j/steps
            fade=sin(pi*u)*sin(pi*v)
            height=.052+fade*(.018+.012*sin(u*12+v*4)+.009*cos(v*15-u*3))
            verts.append(((u-.5)*(w-.07),(v-.5)*(h-.07),height))
    for j in range(steps):
        for i in range(steps):
            k=j*(steps+1)+i
            faces.append((k,k+1,k+steps+2,k+steps+1))
    mesh=bpy.data.meshes.new('Soft woven surface'); mesh.from_pydata(verts,[],faces); mesh.update()
    surface=bpy.data.objects.new('Woven surface',mesh); bpy.context.collection.objects.link(surface)
    surface.location=(x,y,z); surface.rotation_euler[2]=angle; assign(surface,mat)
    for f in mesh.polygons: f.use_smooth=True
    return base
def text_obj(body,loc,size,mat,angle=0):
    bpy.ops.object.text_add(location=loc); o=bpy.context.object; o.data.body=body
    o.data.size=size; o.rotation_euler[2]=angle; o.data.extrude=.001
    assign(o,mat)
def line(x,y,z,dx,dy,mat):
    box((x,y,z),(dx,dy,.012),mat,.006)
def ruler(x,y,z,angle=0):
    box((x,y,z),(3.7,.34,.055),metal,.025,angle)
    for i in range(37):
        a=-1.76+i*.097
        xx=x+a*cos(angle); yy=y+a*sin(angle)
        length=.17 if i%5==0 else .085
        box((xx,yy,z+.035),(.012,length,.012),ink,.002,angle)
def tag(x,y,z,angle=0):
    box((x,y,z),(.7,1.03,.035),paper,.04,angle)
    cyl((x-.20*sin(angle),y+.20*cos(angle),z+.023),.055,.012,ink)
    for i in range(3):
        yy=-.12-i*.13
        box((x-yy*sin(angle),y+yy*cos(angle),z+.025),(.42-i*.05,.025,.01),ink,.003,angle)
def spool(x,y,z,thread):
    cyl((x,y,z+.08),.52,.14,paper)
    cyl((x,y,z+.64),.42,1.0,thread)
    for j in range(13): cyl((x,y,z+.20+j*.069),.425,.018,thread)
    cyl((x,y,z+1.18),.52,.12,paper)
    cyl((x,y,z+1.25),.14,.02,ink)
def seam(x,y,z,base):
    cloth(x,y,z,3.4,2.5,base)
    box((x,y,z+.065),(.11,2.38,.045),base,.02)
    for i in range(26):
        for off in (-.13,.13):
            box((x+off,y-1.1+i*.086,z+.09),(.025,.048,.018),thread,.008)
def fan(x,y,z,mats):
    for i,m in enumerate(mats):
        angle=(i-(len(mats)-1)/2)*.21
        cloth(x+sin(angle)*.8,y+cos(angle)*.1,z+i*.075,1.15,2.35,m,angle)
def boxpack():
    box((0,0,.43),(3.4,2.7,.82),card,.055)
    box((0,0,.87),(3.46,2.76,.10),card,.04)
    box((0,0,.934),(.42,2.72,.028),tape,.01)
    tag(.94,-.50,.95,.12)

# Restrained studio palette, shared across all illustrations.
ink=material('Graphite markings',(.025,.033,.039))
metal=material('Satin aluminium',(.56,.63,.66),.26,.72)
paper=material('Warm paper',(.83,.79,.68),.66)
card=material('Kraft board',(.43,.27,.13),.78)
tape=material('Paper tape',(.61,.43,.23),.72)
thread=material('Contrast thread',(.71,.60,.39),.65)
navy=material('Indigo knit',(.038,.078,.12),.8,textile=True)
teal=material('Petrol knit',(.06,.22,.22),.8,textile=True)
cream=material('Oat knit',(.64,.54,.39),.8,textile=True)
rust=material('Terracotta knit',(.36,.12,.065),.8,textile=True)
gray=material('Slate knit',(.19,.23,.24),.8,textile=True)
floor=material('Warm grey studio surface',(.12,.145,.15),.6)
glass=material('Frosted lab glass',(.36,.59,.60),.23,.15)

def camera_light():
    scene=bpy.context.scene
    bpy.ops.object.camera_add(location=(5.4,-7.4,9.5)); cam=bpy.context.object
    cam.rotation_euler=(Vector((0,0,.18))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO'; cam.data.ortho_scale=7.3; scene.camera=cam
    for loc,power,size,color in [
      ((-3,-3,7),1050,5,(1,.84,.68)), ((4,1,6),850,4,(.72,.85,1)),
      ((-1,4,5),900,3,(1,.94,.82))]:
        bpy.ops.object.light_add(type='AREA',location=loc); o=bpy.context.object
        o.data.energy=power; o.data.shape='DISK'; o.data.size=size; o.data.color=color
        o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()

def build(name):
    box((0,0,-.15),(200,200,.2),floor,0)
    if name=='measurement':
        cloth(0,0,.03,3.6,2.8,navy); ruler(0,-.45,.16,.07)
        cloth(-1.55,1.25,.13,.85,.75,cream,-.18)
    elif name=='seams':
        seam(-.25,0,.05,teal); spool(1.85,.75,.02,thread)
    elif name=='fabric':
        cloth(-.6,.25,.03,3.05,2.75,cream,-.16)
        cloth(.6,-.25,.15,2.55,2.45,navy,.14)
        cloth(1,-.48,.27,1.65,1.55,gray,.26)
    elif name=='shade':
        fan(-.1,0,.04,[navy,teal,gray,cream,rust])
    elif name=='finishing':
        cloth(-.25,0,.04,3.25,2.75,navy)
        cloth(-.25,0,.16,2.95,2.45,navy)
        box((-.25,.75,.23),(1.0,.32,.09),teal,.09)
        tag(1.0,-.5,.23,.23)
    elif name=='labels':
        cloth(-.35,0,.04,3.4,2.7,gray)
        tag(.65,-.35,.16,-.17)
        box((-.9,.45,.15),(.87,.4,.035),paper,.02,-.13)
        for i in range(5): box((-.9,.31+i*.055,.176),(.62,.012,.012),ink,.003,-.13)
    elif name=='packing':
        boxpack()
    elif name=='stability':
        cloth(-.7,0,.04,2.6,2.6,cream)
        cloth(1.12,.2,.16,1.55,1.55,teal)
        ruler(-.25,-1.15,.18,-.02)
        for i in range(5):
            line(1.12-.6+i*.3,.2,.225,.009,1.32,thread)
            line(1.12,.2-.6+i*.3,.225,1.32,.009,thread)
    elif name=='colourfastness':
        cloth(-.75,0,.04,2.3,2.6,rust,-.07)
        cloth(.85,0,.16,1.6,2.25,cream,.08)
        ruler(0,-1.25,.2,.03)
    elif name=='composition':
        spool(-1,.45,.02,cream); spool(.3,.65,.02,navy)
        cloth(.55,-.8,.04,2,1.2,teal,.12)
        cyl((-1.05,-.95,.03),.38,.05,metal)
    elif name=='abrasion':
        cloth(-.35,.15,.03,3.2,2.7,navy)
        cyl((-.3,.12,.2),.83,.23,metal)
        cyl((-.3,.12,.33),.65,.04,gray)
        cyl((1.45,-.72,.06),.46,.09,cream)
    elif name=='substances':
        cloth(-1,-.2,.04,2.1,2.3,teal,-.1)
        box((.7,.15,.10),(2.05,1.55,.18),metal,.08)
        for x,y in [(.2,.2),(.95,.2),(1.65,.2)]:
            cyl((x,y,.59),.23,.85,glass)
            cyl((x,y,1.04),.24,.15,paper)
        tag(.75,-1.0,.06)

scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.use_denoising=True
scene.render.resolution_x=1100; scene.render.resolution_y=660; scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
scene.world.color=(.24,.24,.24)
names=['measurement','seams','fabric','shade','finishing','labels','packing','stability','colourfastness','composition','abrasion','substances']
for name in names:
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
    build(name); camera_light()
    scene.render.filepath=os.path.join(OUT,name+'.png')
    bpy.ops.render.render(write_still=True)
    print('RENDERED',name,flush=True)
