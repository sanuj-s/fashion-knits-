"""Render the original premium knitwear still life for the enquiry page.
No external photographs, textures or models are used.
"""
import bpy
from math import sin, cos, pi, exp
from mathutils import Vector

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def mat(name, color, roughness, metallic=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = roughness
    p.inputs['Metallic'].default_value = metallic
    return m

def knit(name, color):
    m = mat(name, color, .73)
    n, l = m.node_tree.nodes, m.node_tree.links
    p = n.get('Principled BSDF')
    p.inputs['Sheen Weight'].default_value = .25
    p.inputs['Sheen Roughness'].default_value = .65
    tex = n.new('ShaderNodeTexCoord')
    sep = n.new('ShaderNodeSeparateXYZ')
    l.new(tex.outputs['Object'], sep.inputs[0])
    def op(kind, a, b=None):
        v=n.new('ShaderNodeMath'); v.operation=kind
        if isinstance(a, (int,float)): v.inputs[0].default_value=a
        else: l.new(a, v.inputs[0])
        if b is not None:
            if isinstance(b,(int,float)): v.inputs[1].default_value=b
            else: l.new(b,v.inputs[1])
        return v.outputs[0]
    x=op('MULTIPLY',sep.outputs['X'],36)
    x=op('FRACT',x)
    x=op('ABSOLUTE',op('SUBTRACT',x,.5))
    y=op('MULTIPLY',sep.outputs['Y'],31)
    phase=op('ADD',y,op('MULTIPLY',x,1.55))
    loop=op('SINE',op('MULTIPLY',phase,2*pi))
    loop=op('ADD',op('MULTIPLY',loop,.5),.5)
    noise=n.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=220
    noise.inputs['Detail'].default_value=2
    l.new(tex.outputs['Object'],noise.inputs['Vector'])
    height=op('ADD',loop,op('MULTIPLY',noise.outputs['Fac'],.22))
    ramp=n.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color=(*(c*.72 for c in color),1)
    ramp.color_ramp.elements[1].color=(*(min(c*1.16,1) for c in color),1)
    l.new(height,ramp.inputs[0]); l.new(ramp.outputs[0],p.inputs['Base Color'])
    bump=n.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.36
    bump.inputs['Distance'].default_value=.012
    l.new(height,bump.inputs['Height']); l.new(bump.outputs['Normal'],p.inputs['Normal'])
    return m

def cube(name, loc, dims, material, bevel=.06, angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o=bpy.context.object; o.name=name; o.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler[2]=angle
    o.data.materials.append(material)
    b=o.modifiers.new('Soft tailored edges','BEVEL'); b.width=bevel; b.segments=6
    o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return o

def curve(name, pts, radius, material, cyclic=False):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'
    c.resolution_u=12; c.bevel_depth=radius; c.bevel_resolution=3
    s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for p,co in zip(s.points,pts): p.co=(*co,1)
    s.use_cyclic_u=cyclic
    o=bpy.data.objects.new(name,c); bpy.context.collection.objects.link(o)
    o.data.materials.append(material)
    return o

def transform(x,y,z,cx,cy,angle):
    return (cx+x*cos(angle)-y*sin(angle),cy+x*sin(angle)+y*cos(angle),z)

def garment(name,cx,cy,z,w,d,angle,material,ribmat,inner):
    # Soft folded layers establish the garment's volume.
    cube(name+' lower fold',(cx,cy,z+.08),(w-.04,d-.04,.16),material,.075,angle)
    cube(name+' folded body',(cx,cy,z+.24),(w,d,.23),material,.105,angle)
    top=z+.355
    # A gently undulating top surface sits over the rounded body.
    nx,ny=120,120; verts=[]; faces=[]
    for j in range(ny+1):
        v=j/ny
        for i in range(nx+1):
            u=i/nx
            x=(u-.5)*(w-.16); y=(v-.5)*(d-.16)
            envelope=sin(pi*u)*sin(pi*v)
            h=top+.006+envelope*(.025+.015*sin(5*x+2*y)+.01*cos(8*y-x))
            verts.append(transform(x,y,h,cx,cy,angle))
    for j in range(ny):
        for i in range(nx):
            k=j*(nx+1)+i; faces.append((k,k+1,k+nx+2,k+nx+1))
    me=bpy.data.meshes.new(name+' surface'); me.from_pydata(verts,[],faces); me.update()
    obj=bpy.data.objects.new(name+' surface',me); bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    for p in me.polygons: p.use_smooth=True
    # Ribbed hem, with raised yarn ribs.
    hem_y=-d/2+.18
    loc=transform(0,hem_y,top+.018,cx,cy,angle)
    cube(name+' ribbed hem',loc,(w-.20,.24,.045),ribmat,.022,angle)
    for i in range(int((w-.25)/.035)):
        x=-w/2+.14+i*.035
        pts=[transform(x,hem_y-.092,top+.045,cx,cy,angle),
             transform(x+.004,hem_y,top+.052,cx,cy,angle),
             transform(x,hem_y+.092,top+.045,cx,cy,angle)]
        curve(name+' hem rib',pts,.006,material)
    # The oval neck opening and raised ribbed collar identify the folded sweater.
    ny=d/2-.46
    center=transform(0,ny,top+.034,cx,cy,angle)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=16,location=center)
    o=bpy.context.object; o.name=name+' neck opening'; o.scale=(.39,.23,.018)
    o.rotation_euler[2]=angle; o.data.materials.append(inner)
    for f in o.data.polygons: f.use_smooth=True
    for radius_x,radius_y,r in [(.43,.27,.043),(.49,.32,.028)]:
        pts=[transform(radius_x*cos(t*2*pi/128),ny+radius_y*sin(t*2*pi/128),
                       top+.05,cx,cy,angle) for t in range(128)]
        curve(name+' collar roll',pts,r,ribmat,True)
    for i in range(110):
        t=2*pi*i/110
        pts=[transform((.42+q*.085)*cos(t),ny+(.26+q*.07)*sin(t),
                       top+.072+.015*sin(pi*q),cx,cy,angle) for q in (0,.5,1)]
        curve(name+' collar rib',pts,.0065,material)
    # Subtle stitched fold at the side.
    for side in (-1,1):
        x=side*(w/2-.09)
        pts=[transform(x,-d/2+.2+t*(d-.4),top+.008,cx,cy,angle) for t in [i/60 for i in range(61)]]
        curve(name+' edge seam',pts,.008,ribmat)

petrol=knit('Deep petrol merino knit',(.018,.072,.075))
petrol_rib=knit('Petrol rib',(.026,.086,.088))
oat=knit('Oatmeal cotton knit',(.53,.43,.29))
oat_rib=knit('Oatmeal rib',(.47,.36,.23))
dark=mat('Shadow in neckline',(.012,.022,.022),.95)
oat_dark=mat('Oatmeal neck shadow',(.19,.14,.09),.95)
stone=mat('Warm limestone studio surface',(.24,.21,.17),.8)
n,l=stone.node_tree.nodes,stone.node_tree.links
noise=n.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value=75
b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.13; b.inputs['Distance'].default_value=.008
l.new(noise.outputs['Fac'],b.inputs['Height']); l.new(b.outputs[0],n.get('Principled BSDF').inputs['Normal'])
cube('Limestone studio table',(0,0,-.14),(200,200,.25),stone,.02)
garment('Oatmeal sweater',-.42,-.18,.01,2.55,2.88,-.20,oat,oat_rib,oat_dark)
garment('Petrol sweater',.10,.18,.38,2.38,2.72,.12,petrol,petrol_rib,dark)

# Three small, overlapping material samples at the edge of the composition.
swatches=[knit('Slate swatch',(.085,.12,.13)),knit('Camel swatch',(.34,.20,.105)),oat]
for i,m in enumerate(swatches):
    a=-.40+i*.14
    cube('Material swatch', (1.52+i*.07,-1.18+i*.04,.025+i*.027),
         (.77,.90,.026),m,.012,a)

def area(loc,target,power,size,color,shape='DISK',size_y=1):
    bpy.ops.object.light_add(type='AREA',location=loc)
    o=bpy.context.object; o.data.energy=power; o.data.shape=shape; o.data.size=size
    if shape=='RECTANGLE': o.data.size_y=size_y
    o.data.color=color
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()

area((-3,-4,6),(0,0,.3),1050,4,(1,.82,.65),'RECTANGLE',2.2)
area((4,1,5),(0,0,.3),520,3,(.74,.85,1))
area((-1,4,4),(0,0,.4),700,3,(1,.91,.75),'RECTANGLE',1.6)
bpy.ops.object.camera_add(location=(4.1,-6.2,7.8))
cam=bpy.context.object
cam.rotation_euler=(Vector((.10,0,.3))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'; cam.data.ortho_scale=6.05
scene=bpy.context.scene; scene.camera=cam; scene.world.color=(.10,.10,.10)
scene.render.engine='CYCLES'; scene.cycles.samples=40; scene.cycles.use_denoising=True
scene.render.resolution_x=1440; scene.render.resolution_y=920; scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.render.image_settings.file_format='PNG'
scene.render.filepath='/tmp/fashion-knits-enquiry-premium.png'
bpy.ops.render.render(write_still=True)
