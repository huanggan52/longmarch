"""Render five historically inspired, non-replica panoramas from within original sets."""
import os,sys,random,math
from math import sin,cos,pi
import bpy
from mathutils import Vector
from pathlib import Path
root=Path.cwd()
index=sys.argv.index('--')
room=sys.argv[index+1];res=int(sys.argv[index+2])
random.seed(1934);rand=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=10 if res>=3000 else 4;s.cycles.use_denoising=True;s.cycles.max_bounces=4
s.render.resolution_x=res;s.render.resolution_y=res//2;s.render.resolution_percentage=100
s.render.threads_mode='FIXED';s.render.threads=14
s.render.image_settings.file_format='PNG';s.render.filepath=str(root/'work/rooms'/f'{room}{res}.png')
s.world=bpy.data.worlds.new('night');s.world.color=(.04,.065,.10)
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
def mat(name,c,n=0,glow=0,metal=0):
 m=bpy.data.materials.new(name);m.use_nodes=True
 t=m.node_tree.nodes;link=m.node_tree.links.new;bs=t.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=(*c,1);bs.inputs['Roughness'].default_value=.58;bs.inputs['Metallic'].default_value=metal
 if glow:
  bs.inputs['Emission Color'].default_value=(*c,1);bs.inputs['Emission Strength'].default_value=glow
 if n:
  co=t.new('ShaderNodeTexCoord');noi=t.new('ShaderNodeTexNoise');noi.inputs['Scale'].default_value=n;noi.inputs['Detail'].default_value=6;noi.inputs['Roughness'].default_value=.7
  link(co.outputs['Generated' if n==6 else 'Object'],noi.inputs[0])
  ramp=t.new('ShaderNodeValToRGB')
  for j,e in enumerate(ramp.color_ramp.elements):
   e.position=.26+j*.45;e.color=(*(q*(.24+j*1.2) for q in c),1)
  link(noi.outputs['Fac'],ramp.inputs[0]);link(ramp.outputs[0],bs.inputs['Base Color'])
  bump=t.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.46;bump.inputs['Distance'].default_value=.043
  link(noi.outputs['Fac'],bump.inputs['Height']);link(bump.outputs[0],bs.inputs['Normal'])
 return m
wood=mat('red cedar',(.22,.095,.042),6)
grain=mat('plank',(.30,.158,.073),6)
dark=mat('rosewood',(.075,.037,.023),6)
wall=mat('lime',(.42,.38,.31),2.25)
loess=mat('dust',(.26,.18,.11),3.35)
black=mat('iron',(.028,.033,.041),0,0,.77)
tin=mat('tin',(.32,.27,.17),0,0,.78)
pot=mat('earthenware',(.19,.065,.025),4)
paper=mat('paper',(.67,.54,.34),17)
china=mat('china',(.64,.61,.52))
ink=mat('ink',(.017,.012,.009))
red=mat('seal',(.36,.026,.012))
blanket=mat('felt',(.12,.16,.17),27)
rock=mat('rock',(.15,.13,.115),3.1)
gold=mat('wick',(1,.35,.041),0,9)
fire=mat('flame',(1,.57,.15),0,21)
lightwindow=mat('sky',(.215,.38,.59),3,.86 if room!='post' else 1.8)
def obj(o,m):
 o.data.materials.append(m);return o
def cube(x,y,z,w,d,h,m,bevel=0,rot=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
 o=obj(bpy.context.object,m)
 for v in o.data.vertices:v.co.x*=w;v.co.y*=d;v.co.z*=h
 o.rotation_euler.z=rot
 if bevel:
  b=o.modifiers.new('edge','BEVEL');b.width=bevel;b.segments=2
 return o
def cyl(x,y,z,r,h,m,r2=None):
 bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(x,y,z))
 return obj(bpy.context.object,m)
def rod(a,b,r,m):
 a,b=Vector(a),Vector(b);c=cyl(*((a+b)/2),r,(b-a).length,m)
 c.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return c
def hoop(x,y,z,r,t,m,tilt=False):
 bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,location=(x,y,z),rotation=(pi/2 if tilt else 0,0,0));return obj(bpy.context.object,m)
def ball(x,y,z,w,d,h,m,rough=False):
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2 if rough else 3,radius=1,location=(x,y,z))
 o=obj(bpy.context.object,m);o.scale=(w,d,h)
 if rough:
  for v in o.data.vertices:v.co*=rand(.86,1.13)
 else:
  for f in o.data.polygons:f.use_smooth=True
 return o
def light(x,y,z,color,power,size):
 l=bpy.data.lights.new('light','POINT');l.color=color;l.energy=power;l.shadow_soft_size=size;o=bpy.data.objects.new('light',l);s.collection.objects.link(o);o.location=(x,y,z)
def sheet(name,x,y,z,w,h,r=0,vertical=False):
 m=mat('printed',(.64,.48,.21));t=m.node_tree.nodes;im=t.new('ShaderNodeTexImage');im.image=bpy.data.images.load(str(root/'work/rooms'/f'{name}.png'))
 m.node_tree.links.new(im.outputs[0],t.get('Principled BSDF').inputs['Base Color'])
 bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z));o=obj(bpy.context.object,m);o.scale=(w,h,1);o.rotation_euler=(pi/2 if vertical else 0,0,r)
def lamp(x,y,z,size=1):
 def c(k,r,h,m,b=None):cyl(x,y,z+k*size,r*size,h*size,m,(b or r)*size)
 c(.022,.10,.04,black,.083);c(.064,.061,.047,tin,.069);c(.103,.078,.045,black,.052);c(.147,.049,.046,tin,.021)
 ball(x,y,z+.206*size,.023*size,.023*size,.057*size,fire)
 for j in [-1,1]:rod((x+j*.082*size,y,z+.06*size),(x+j*.082*size,y,z+.343*size),.007,black)
 for a in [.16,.33]:hoop(x,y,z+a*size,.084*size,.006*size,tin)
 c(.35,.084,.045,black,.046);c(.386,.044,.028,black);c(.401,.067,.019,black,.023)
 hoop(x,y,z+.414*size,.082*size,.005,black,True)
 light(x,y-.036,z+.224*size,(1,.54,.18),48*size,.09)
def cup(x,y,z):
 cyl(x,y,z+.056,.047,.112,china,.053);cyl(x,y,z+.113,.052,.004,ink);hoop(x,y,z+.115,.052,.003,black)
 hoop(x+.055,y,z+.06,.033,.006,china,True)
def jar(x,y,z,k):
 ball(x,y,z+.24*k,.17*k,.17*k,.235*k,pot);cyl(x,y,z+.444*k,.091*k,.059*k,dark)
 hoop(x,y,z+.471*k,.1*k,.012*k,pot);cyl(x,y,z+.473*k,.089*k,.002,ink)
def table(x,y,w,d,h=.8):
 for j in range(5):cube(x,y+(j-2)*d/5,h-.028,w,d/5-.004,.056,grain,.007)
 for i in [-1,1]:
  for j in [-1,1]:cube(x+i*(w/2-.09),y+j*(d/2-.08),h/2,.085,.085,h-.07,dark,.006)
  cube(x,y+i*(d/2-.08),h-.12,w-.08,.064,.14,wood,.009)
  cube(x+i*(w/2-.09),y,.24,.065,d-.1,.05,dark)
def chair(x,y,d):
 cube(x,y,.47,.452,.44,.058,wood,.012)
 for i in [-1,1]:
  for j in [-1,1]:
   h=.46 if j<0 else .98
   cube(x+i*.175,y+d*j*.18,h/2,.041,.041,h,dark,.004)
  cube(x+i*.18,y,.17,.034,.40,.04,wood)
 cube(x,y+d*.18,.942,.47,.054,.091,wood,.012)
 for xx in [-.09,0,.09]:cube(x+xx,y+d*.18,.712,.047,.035,.425,wood,.004)
def shelf(x,y,w,h,books):
 for z in [.14,h*.34,h*.65,h]:cube(x,y,z,w,.44,.045,wood,.005)
 for i in [-1,1]:cube(x+i*(w-.05)/2,y,h/2,.055,.44,h,dark)
 for z in [.164,h*.34+.023,h*.65+.023]:
  if books:
   for i in range(int(w/.36)):
    for j in range(random.randint(2,8)):
     cube(x-w/2+.226+i*.35,y,z+.024+j*.048,.27,.342,.044,random.choice([grain,paper,paper,blanket,dark]),.003,rand(-.05,.05))
  else:
   for i in range(3):jar(x-w*.3+i*w*.3,y,z,.7+rand(0,.24))
def pen(x,y):
 cyl(x,y,.86,.046,.12,dark)
 for k in range(6):rod((x,y,.862),(x+rand(-.11,.11),y+rand(-.06,.06),rand(1.02,1.22)),.007,random.choice([ink,grain]))
def roll(x,y,z):
 rod((x-.55,y,z),(x+.55,y,z),.15,blanket)
 for j in [-.32,.32]:
  cyl(x+j,y,z,.165,.052,dark).rotation_euler.y=pi/2
def panes(x,y,w):
 cube(x,y-(.08 if y>0 else .164),1.84,w,.025,1.85,lightwindow)
 for j in range(15):
  cube(x+(j/14-.5)*w,y-.118,1.84,.045 if j%7==0 else .021,.05,1.93,wood)
 for j in range(9):
  cube(x,y-.127,.905+j*.233,w+.12,.05,.056 if j%4==0 else .02,dark)
 for side in [-1,1]:
  for j in [-1,1]:
   cube(x+j*w*.25,y-.132,1.84+side*.47,.23,.025,.23,wood).rotation_euler.y=.785
def hall():
 for j in range(29):cube(0,-3.5+j*.25,-.025,8,.245,.05,random.choice([grain,wood,dark]))
 for d in [-1,1]:
  cube(d*4,0,1.8,.09,7.3,3.6,wall);cube(0,d*3.58,1.8,8,.09,3.6,wall)
  for y in [-3.48,-1.72,0,1.72,3.48]:cube(d*3.86,y,1.8,.16,.16,3.6,dark)
  for x in [-3.87,-1.71,0,1.71,3.87]:cube(x,d*3.48,1.8,.16,.16,3.6,dark)
  for z in [.15,.72,2.95,3.34]:
   cube(0,3.462*d,z,8,.11,.115,dark);cube(3.905*d,0,z,.11,7,.115,dark)
  for j in range(32):cube(-3.875+j*.25,d*3.475,.415,.242,.038,.60,wood)
 for j in range(29):cube(0,-3.5+j*.25,3.61,8,.245,.055,dark)
 for x in range(-3,4):cube(x,0,3.38,.115,7,.245,wood)
 for x in [-2.81,2.81]:panes(x,3.50,1.82)
 for x in [-2.2,2.2]:panes(x,-3.245,1.9)
 for x in [-2.44,2.44]:
  light(x,2.94,1.87,(.34,.61,1),110 if room!='post' else 230,.82)
 light(0,-2.34,2.27,(.46,.55,.72),88,1.32)
 light(0,.16,2.95,(.73,.68,.54),58,1.2)
def door(x,y,rot=0):
 for j in range(6):cube(x-.625+j*.25,y,1.24,.244,.074,2.48,grain,.006)
 for j in [.25,1.55,2.26]:cube(x,y-.064,j,1.47,.065,.11,dark,.005)
 for j in [-1,1]:
  cyl(x+j*.143,y-.073,1.14,.085,.025,black).rotation_euler.x=pi/2
  hoop(x+j*.143,y-.108,1.073,.084,.012,tin,True)
def desk(x,y):
 table(x,y,1.88,.96)
 sheet('chart',x-.13,y-.056,.806,1.09,.72,-.12)
 lamp(x+.588,y+.08,.801,1.25);cup(x-.756,y-.076,.805);pen(x-.665,y+.286)
 for i in range(4):cube(x+.605,y-.24,.816+i*.021,.235,.195,.019,paper,.003,rand(-.09,.1))
def natural(cave):
 cube(0,0,-.10,12,12,.2,loess)
 for i in range(32):
  a=i*pi/16
  if i<=3 or i>=29:continue
  for j in range(4):
   r=4.3 if j<3 else 3.98
   ball(sin(a)*r,cos(a)*r,j*1.05,.96,.93,.92,rock if cave else loess,True)
 for j in range(25):
  ball(rand(-3.7,3.7),rand(-3.6,3.6),4.53,2.2,2.2,1.2,rock if cave else loess,True)
 cube(0,6.5,3.5,16,.04,7,lightwindow)
 for i in range(18):
  ball(rand(-6,6),5.6,rand(-.4,1.1),1.65,.92,1.42,blanket,True)
 light(0,2.72,2.54,(.31,.51,.82),235,1.3);light(0,-1.74,1.85,(.4,.48,.69),57,1)
if room in ['home','meeting','post']:hall()
else:natural(room=='cave')
if room=='meeting':
 table(0,.68,3.64,1.4)
 for x in [-1.44,-.72,0,.72,1.44]:
  for j in [-1,1]:
   chair(x,.68+j*1.07,j);cup(x+.235,.68+j*.51,.802)
   cube(x,.68+j*.45,.804,.282,.197,.006,paper,.002,rand(-.19,.19))
   rod((x-.09,.68+j*.49,.815),(x+.11,.68+j*.435,.815),.006,ink)
 sheet('chart',0,3.24,1.84,2.73,1.775,vertical=True)
 for j in [-1,1]:
  lamp(j*1.07,.67,.80,1.12);cube(0,3.235,1.84+j*.89,2.83,.04,.052,wood)
  cube(3.25*j,0,.45,.56,4.85,.065,wood)
  for y in [-2,0,2]:cube(3.25*j,y,.225,.32,.12,.45,dark)
 door(0,-3.27);shelf(-2.65,-3,2,1.65,True)
 cam=(.12,-1.88,1.51)
elif room=='post':
 table(0,.66,3.36,1.17)
 for k in range(3):
  x=(k-1)*1.118;shelf(x,3.06,1.11,2.67,True)
  for j in range(2):
   for i in range(random.randint(3,9)):cube(x+(j-.5)*.46,.82,.824+.052*i,.39,.571,.05,random.choice([paper,grain,paper,blanket]),.004,rand(-.08,.08))
 for k in range(7):sheet('news',rand(-.46,.53),.25,.81+k*.004,.45,.637,rand(-.54,.52))
 sheet('news',.05,.22,.854,.557,.779,-.1);pen(1.43,.27);lamp(-.755,.284,.801);cup(.75,.21,.802)
 table(0,-2.45,2.5,.9);chair(.6,-2.94,-1);lamp(.28,-2.47,.803)
 for i in [-1,1]:
  for j in range(4):cube(3.38*i,j*.88-1.4,.62,.86,.81,1.24,wood,.015)
 cam=(.045,-.95,1.59)
elif room=='home':
 door(.52,3.19);shelf(-2.86,2.73,1.85,1.45,False);shelf(2.81,-2.84,1.63,1.53,False)
 table(-.15,.66,1.96,.95)
 lamp(-.56,.62,.801,1.38);cup(-.28,.5,.801)
 for k in range(3):
  x=-.13+k*.25;cyl(x,.81,.845,.059,.082,china,.11);cyl(x,.81,.89,.101,.01,loess)
 for i in range(7):cube(1.42+i*.14,2.27,.94,.145,.084,2.11,grain,.009).rotation_euler.x=-.4
 for x in [-1.7,1.44]:chair(x,.68,-1)
 table(0,-2.67,2.41,1.04,.44);roll(-.26,-2.57,.60)
 for x in [2.33,2.81,3.28]:jar(x,.95,0,1.3)
 cam=(-.21,-.93,1.44)
elif room=='cave':
 desk(0,.67)
 roll(-1.45,1.25,.18)
 chair(-.14,-.04,-1)
 for j in range(3):cube(1.94,1.06,.18+.33*j,.66,.78,.317,wood,.012,rand(-.15,.15))
 table(0,-2.38,1.68,.86,.42);roll(.07,-2.37,.58)
 jar(-1.8,-.67,0,1.7)
 for k in range(65):
  a=rand(0,2*pi);r=rand(2,3.9)
  ball(sin(a)*r,cos(a)*r,.04,.175,.19,.112,rock,True)
 cam=(.04,-.78,1.42)
else:
 cube(0,2.71,1.7,6,.14,3.47,loess);panes(.45,2.69,2.7);door(-1.69,2.58)
 light(.61,2.11,1.84,(.42,.65,1),92,.83)
 table(.27,.81,1.84,.89,.67)
 lamp(.74,.77,.672,1.14);cup(-.18,.62,.675)
 for j in range(4):cube(.23,.75,.678+j*.006,.33,.43,.005,paper,.001,rand(-.24,.24))
 rod((.19,.65,.71),(.43,.77,.71),.009,dark)
 table(-2.04,.05,1.42,2.91,.42)
 for k in range(2):roll(-2.09,.76+k*.38,.58)
 shelf(1.6,-2.16,1.61,1.98,False)
 for k in [0,1,2]:jar(2.34,k*.7,0,1)
 cam=(.12,-.82,1.38)
bpy.ops.object.camera_add(location=cam,rotation=(pi/2,0,0));s.camera=bpy.context.object
camera=s.camera.data;camera.type='PANO';camera.panorama_type='EQUIRECTANGULAR'
bpy.ops.render.render(write_still=True)
