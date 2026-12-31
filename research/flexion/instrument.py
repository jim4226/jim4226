"""Flexion / 01. Virtual encoder for the Biomech Teleop synthetic replay.
Blender 5.1. See README, OpenSim.txt and CommitMono-OFL.txt for credits.
"""
import bpy, json, math, sys, os
from math import cos,sin,radians,pi
from pathlib import Path
from mathutils import Vector
home=Path(__file__).resolve().parent
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
def env(k,d):return float(os.getenv("FLEX_"+k,d))
camangle=env('AZ',-31)
elev=env('EL',-8)
slope=env('SLOPE',21)
ortho=env('CAM',3.94)
w=int(env('WIDTH',1280))
h=int(w*0.7875)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=int(env('SAMPLES',20))
sc.cycles.use_adaptive_sampling=True
sc.cycles.adaptive_threshold=.033
sc.cycles.max_bounces=6
sc.cycles.use_denoising=True
sc.render.use_persistent_data=True
sc.cycles.seed=101
sc.render.resolution_percentage=100
sc.render.resolution_x=w
sc.render.resolution_y=h
sc.render.film_transparent=True
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - High Contrast'
sc.view_settings.exposure=env('EV',-.66)
try:
 p=bpy.context.preferences.addons['cycles'].preferences
 p.compute_device_type='OPTIX'
 p.refresh_devices()
 for d in p.devices:d.use=d.type=='OPTIX'
 if any(d.use for d in p.devices):sc.cycles.device='GPU'
except Exception:pass
world=sc.world=bpy.data.worlds.new('Studio')
world.use_nodes=True
bg=world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.33,.41,.56,1);bg.inputs[1].default_value=.27

def put(o,xyz=(0,0,0),collection=None):
 (collection or sc.collection).objects.link(o)
 o.location=xyz
 return o
def group(name):
 c=bpy.data.collections.new(name)
 sc.collection.children.link(c)
 return c
def point(o,at=(0,0,0)):
 o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
 return o
lights=group("01 • Studio")
def soft(name,xyz,x,y,energy,col,at=(0,0,0)):
 l=bpy.data.lights.new(name,'AREA')
 l.shape='RECTANGLE'
 l.size=x;l.size_y=y;l.energy=energy;l.color=col
 return point(put(bpy.data.objects.new(name,l),xyz,lights),at)
soft('Window',(-2.1,3,1.4),1,3.2,52,(.85,.92,1.0))
soft('Crown',(1.65,2.56,.56),.86,3.7,186,(1,.94,.84))
soft('Silk',(-2.35,-.22,-1.8),.47,3.7,123,(.66,.83,1.))
soft('Strip',(2.2,-.95,-1.24),.19,3.15,180,(.7,.85,1))
soft('Pearl',(.48,-2.32,2.56),1.9,.24,51,(1,.84,.73))
soft('Ink bounce',(-1.8,-2.15,.32),.47,1.7,14,(1.,.31,.1))
soft('Reflector',(-.35,.67,3.33),3.15,.65,7,(1.,.97,.92))
soft('Edge light',(2.23,1.1,-.67),.43,2.25,74,(.85,.91,1.))
soft('Rim',(0,1.85,-.8),1.3,.38,82,(.86,.93,1.))

def material(name,color,metal=.0,rough=.4,coat=0,light=0,grain=None):
 m=bpy.data.materials.new(name);m.use_nodes=True
 t=m.node_tree;s=t.nodes.get('Principled BSDF')
 s.inputs['Base Color'].default_value=(*color,1)
 s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=rough
 if coat:s.inputs['Coat Weight'].default_value=coat;s.inputs['Coat Roughness'].default_value=.21
 if light:s.inputs['Emission Color'].default_value=(*color,1);s.inputs['Emission Strength'].default_value=light
 if grain:
  scale,dist,strength=grain
  n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale
  n.inputs['Detail'].default_value=3
  coord=t.nodes.new('ShaderNodeTexCoord')
  t.links.new(coord.outputs['Object'],n.inputs['Vector'])
  b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=strength
  b.inputs['Distance'].default_value=dist
  t.links.new(n.outputs['Fac'],b.inputs['Height']);t.links.new(b.outputs['Normal'],s.inputs['Normal'])
 return m
bone=material('Alumina ceramic',(.74,.71,.65),.09,.39,.12,grain=(104,.006,.31))
steel=material('Satin titanium',(.37,.40,.45),.93,.24,grain=(100,.001,.24))
black=material('Milled graphite',(.042,.046,.056),.85,.26,.10,grain=(97,.0015,.31))
chrome=material('Chamfer',(.7,.75,.79),.98,.16)
knurl=material('Knurled steel',(.15,.17,.2),.92,.21)
dial=material('Carbon',(.012,.014,.018),.48,.38,grain=(198,.0016,.22))
rubber=material('Gaskets',(.005,.005,.006),.08,.56)
inca=material('Vermilion enamel',(.91,.074,.009),.3,.31,.2,.22)
led=material('Amber trace',(1,.112,.011),.21,.26,.1,2.7)
white=material('Silkscreen',(.85,.85,.81),.08,.36,0,.1)
gray=material('Etching',(.35,.38,.4),.34,.4)
def mesh(name,vs,fs,mat,col,loc=(0,0,0),smooth=False,bevel=0):
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update()
 o=put(bpy.data.objects.new(name,me),loc,col)
 o.data.materials.append(mat)
 if smooth:
  for p in me.polygons:p.use_smooth=not (abs(p.normal[2])>.9999 and bevel)
 if bevel:
  b=o.modifiers.new("Machined edges","BEVEL");b.width=bevel;b.segments=3;b.limit_method='ANGLE';b.harden_normals=True
  n=o.modifiers.new('Polish','WEIGHTED_NORMAL');n.keep_sharp=True
 return o
def pol(r,d,z):
 a=radians(d)
 return (r*cos(a),r*sin(a),z)
def rim(name,r,R,z,h,mat,col,start=0,end=360,b=.004,n=None,loc=(0,0,0)):
 vs=[];fs=[]
 n=n or max(8,int((end-start)*.89))
 closed=end-start>=360
 for i in range(n if closed else n+1):
  d=start+(end-start)*i/n
  for dr,dz in [(r,z),(r,z-h),(R,z-h),(R,z)]:vs.append(pol(dr,d,dz))
 for i in range(n):
  a=i*4;c=((i+1)%n if closed else i+1)*4
  for k in range(4):
   q=(k+1)%4
   fs.append((a+k,a+q,c+q,c+k))
 if not closed:fs.extend([(3,2,1,0),tuple([n*4+i for i in range(4)])])
 return mesh(name,vs,fs,mat,col,loc,True,b)
def blocks(name,defs,mat,col,b=0):
 vs=[];fs=[]
 for d,r,R,z,h,width in defs:
  a=radians(d);x=cos(a);y=sin(a);iw=width*.5
  idx=len(vs)
  for z0 in (z-h,z):
   for rad,e in ((r,-iw),(R,-iw),(R,iw),(r,iw)):
    vs.append((rad*x-e*y,rad*y+e*x,z0))
  for f in ((3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)):
   fs.append(tuple(i+idx for i in f))
 return mesh(name,vs,fs,mat,col,bevel=b)
font=bpy.data.fonts.load(str(home/'CommitMono-500.otf'))
def etch(name,txt,r,d,z,size,col,mat=white,rot=None):
 m=bpy.data.curves.new(name,'FONT');m.body=txt;m.font=font
 m.align_x='CENTER';m.align_y='CENTER';m.size=size;m.extrude=.00045
 o=put(bpy.data.objects.new(name,m),pol(r,d,z),col)
 o.rotation_euler.z=radians(d+90 if rot is None else rot)
 o.data.materials.append(mat)
 return o
# Scale: one Blender unit per 100 mm. The divider is behind the joint.
encoder=group("02 • Readout")
detail=group("03 • Divisions")
z=env('Z',-.39)
rim('Shell',.827,1.283,z-.012,.23,black,encoder,b=.029)
rim('Reverse plate',.82,1.26,z-.227,.067,steel,encoder,b=.017)
rim('Layer',.825,1.266,z-.286,.048,dial,encoder,b=.009)
rim('Outer lip',1.17,1.28,z+.014,.038,steel,encoder,b=.008)
rim('Bead',1.246,1.264,z+.024,.015,chrome,encoder,b=.002)
rim('Elastomer',1.202,1.238,z+.018,.034,rubber,encoder,b=.005)
rim('Lip',1.182,1.201,z+.023,.033,chrome,encoder,b=.005)
rim('Sleeve',1.266,1.289,z-.09,.079,black,encoder,b=.006)
blocks('Radial knurl',[(i*.75,1.281,1.303,z-.087,.092,.008) for i in range(480)],knurl,encoder,.0021)
rim('Edge cut',1.272,1.291,z-.19,.026,chrome,encoder,b=.004)
rim('Register',.855,1.18,z+.004,.024,dial,encoder,b=.01)
rim('Inner flange',.804,.861,z+.016,.038,black,encoder,b=.009)
rim('Crown edge',.811,.82,z+.024,.021,chrome,encoder,b=.002)
rim('Light guide',.799,.812,z-.039,.044,led,encoder,b=.003)
rim('Throat',.795,.821,z-.085,.14,steel,encoder,b=.005)
rim('Rail',.874,.918,z+.011,.016,rubber,encoder,b=.002)
rim('Rail inner bevel',.876,.881,z+.015,.006,knurl,encoder,b=.001)
rim('Rail outer bevel',.912,.917,z+.015,.006,knurl,encoder,b=.001)
rim('Annular channel',1.137,1.15,z+.005,.021,knurl,encoder,b=.002)
az=222
gear=1.42
sweep=lambda i:az-gear*i
blocks('Minor ticks',[(sweep(i),.94,1.004 if i%5==0 else .976,z+.008,.005,.0065) for i in range(71) if i%10],white,detail)
blocks('Major ticks',[(sweep(i),.937,1.024,z+.009,.006,.013) for i in range(0,71,10)],white,detail)
# Numeric labels upright on the left, viewed laterally
for i in range(0,71,10):etch("Graticule",str(i),1.085,sweep(i),z+.008,.084,detail,white,0)
blocks('Reference ticks',[(i,.937,.997 if i%15==0 else .964,z+.008,.005,.010 if i%15==0 else .005) for i in range(-130,118,2)],gray,detail)
blocks('Zero',[(az,.921,1.034,z+.011,.005,.019)],inca,detail)
def arc(text,ang,r,step,size,mat=white):
 for i,c in enumerate(text):
  if c==' ':continue
  a=ang+((len(text)-1)*.5-i)*step
  etch("Engraving",c,r,a,z+.008,size,detail,mat,a-90)
arc("B I O M E C H   /   0 1",54,1.069,1.74,.067,white)
arc("S I M   /   2 0 0   H Z",101,1.07,1.56,.053,gray)
arc("J M",5,1.07,1.7,.089,white)
rim('Witness',1.14,1.15,z+.009,.005,inca,encoder,120,224,b=.001)
rim('Slot',.877,.913,z+.013,.003,black,encoder,120,224,b=.001)
rim('Inlay',.879,.911,z+.016,.008,inca,encoder,226,377,b=.001)
for i in (2,62,122,182,242,302):
 loc=pol(1.22,i,0)
 rim('Black seat',.001,.036,z+.023,.018,rubber,encoder,b=.003,n=44,loc=loc)
 rim('Bolt',.001,.029,z+.029,.013,steel,encoder,b=.004,n=56,loc=loc)
 rim('Hex socket',.001,.017,z+.032,.005,black,encoder,b=.001,n=6,loc=loc)
for i in (22,86,144,260,327):
 loc=pol(.84,i,0)
 rim('Seat',.001,.018,z+.021,.011,rubber,encoder,b=.002,n=36,loc=loc)
 rim('Cap',.001,.012,z+.026,.009,steel,encoder,b=.002,n=28,loc=loc)
components=group('04 • OpenSim · gait2392')
shapes=json.loads((home/'models.json').read_text())
rig=json.loads((home/'rig.json').read_text())
parts=[]
for name,(pts,faces) in shapes.items():
 o=mesh(name,[tuple(x*10 for x in p) for p in pts],faces,bone,components,smooth=True)
 o.modifiers.new('Polish','SUBSURF').render_levels=2;parts.append(o)
if env('CAPS',1):
 # Clip the anatomical mesh at the fixture. Booleans only cut the model,
 # leaving its landmarks and the joint code untouched.
 for i,(pc,y,flip) in enumerate([(parts[0],-2.93,False),(parts[1],-1.16,True)]):
  import bmesh
  me=pc.data
  bm=bmesh.new()
  bm.from_mesh(me)
  res=bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),
    dist=.0001,plane_co=(0,y,0),plane_no=(0,1,0),clear_inner=flip,clear_outer=not flip)
  bmesh.ops.holes_fill(bm,edges=[e for e in res['geom_cut'] if isinstance(e,bmesh.types.BMEdge)])
  bm.to_mesh(me);bm.free()
# Removable indexing collars. These register the two rigid bodies in the render only.
def collar(id,part,x,y,z,ir,outer):
 c=group('05 • Mount '+id)
 wrap=put(bpy.data.objects.new('Mount '+id,None),(x,y,z),c)
 wrap.parent=part
 axis=put(bpy.data.objects.new('Clamp axis',None),(0,0,0),c)
 axis.parent=wrap;axis.rotation_euler.x=-pi/2
 def band(name,d,w,t,mat,b=.002):
  q=rim(name,ir,d,w,t,mat,c,b=b,n=116);q.parent=axis
 band('Liner',outer-.024,.083,.166,rubber,.006)
 band('Bezel',outer,.076,.152,steel,.008)
 band('Finish',outer+.006,.068,.136,black,.007)
 band('Index band',outer+.008,-.043,.009,led,.002)
 band('Trim',outer+.008,.058,.003,steel,.001)
 band('Stop',outer+.009,-.062,.008,dial,.002)
 if env('CAPS',1):
  s=1 if id.startswith('F') else -1
  def cap(name,r,R,a,t,m):
   q=rim(name,r,R,a if s>0 else -a+t,t,m,c,b=.003,n=96);q.parent=axis
  cap('Foam',.001,outer-.036,.094,.043,rubber)
  cap('Cover',.001,outer-.04,.104,.034,dial)
  cap('Trim',outer-.061,outer-.052,.109,.023,steel)
  cap('Pilot',.002,.051,.116,.012,chrome)
  cap('Black',.001,.037,.12,.022,rubber)
 face=put(bpy.data.objects.new('Serial',None),(0,0,0),c)
 face.parent=wrap;face.rotation_euler.y=radians(-22)
 fw=outer+.031
 def plate(name,w,h,depth,front,mat,b,x=0,y=0):
  q=blocks(name,[(0,-w*.5,w*.5,front,depth,h)],mat,c,b)
  q.parent=face;q.location.x=x;q.location.y=y
 plate('Bracket',.338,.152,.128,fw-.009,black,.026)
 plate('Milled rim',.308,.132,.02,fw,steel,.009)
 plate('Ceramic',.298,.124,.011,fw+.003,dial,.006)
 plate('Index light',.032,.060,.003,fw+.005,led,.001,-.098)
 txt=etch('Serial',id,0,0,fw+.005,.071,c,white,0)
 txt.parent=face;txt.location.x=.028
 for xx in (-.124,.124):
  for yy in (-.04,.04):
   q=rim('Screw',.001,.008,fw+.006,.002,knurl,c,b=.0004,n=22,loc=(xx,yy,0));q.parent=face
if env('COLLARS',1):
 collar('F 01',parts[0],.225,-2.962,.165,.093,.205)
 collar('T 02',parts[1],.113,-1.131,.131,.191,.339)
# Sliding mounting bars hold the two specimen segments in front of the gauge.
# Links are a visualization jig. Anchor locations follow the OpenSim translations.
mounts=group("06 • Backplate")
def hanger():
 for j in [0,1]:
  m=parts[j]
  if not j:
   frameCenter=(.225,-2.962,.165); xr=.17
   localPivot=(-.045,-3.9582,0)
  else:
   frameCenter=(.113,-1.131,.131); xr=.30
   localPivot=(0,0,0)
  v=Vector(frameCenter)
  def stud(label,at,rs,re,beg,end,mat,bevel=.004):
   o=rim(label,rs,re,end,end-beg,mat,mounts,b=bevel,n=64,loc=(at[0],at[1],0));o.parent=m
  stud('Armature',v,.001,.071,-.32,frameCenter[2]-xr*.75,black)
  stud('Foot',v,.001,.090,-.323,-.262,steel)
  stud('Collar',v,.001,.080,-.25,-.229,chrome)
  if not j:
   stud('Base',v,.001,.128,-.405,-.314,black)
   stud('Seat',v,.001,.14,-.407,-.38,steel)
  # Two straight links behind the joint. The lower one follows the tibial pose.
  def rail(name,off,front,height,width,mat):
   a=Vector(localPivot);delta=v-a;deg=math.degrees(math.atan2(delta.y,delta.x))
   size=math.hypot(delta.y,delta.x)
   o=blocks(name,[(deg,.025,size+off,front,height,width)],mat,mounts,min(height*.25,.021))
   o.parent=m;o.location=a
  rail('Support',.036,-.285-j*.054,.058,.147,black)
  rail('Machined bevel',-.026,-.276-j*.054,.012,.081,knurl)
  rail('Slot',-.10,-.27-j*.054,.011,.033,rubber)
 xy=(.0,0.,.0)
 for radius,top,height,mat in ((.20,-.27,.11,black),(.187,-.245,.02,chrome),(.181,-.238,.016,dial),(.147,-.23,.012,black),(.135,-.224,.009,steel),(.083,-.22,.005,dial)):
  rim('Guide',.0001,radius,top,height,mat,mounts,b=.003,n=72,loc=xy)
if env('SUPPORT',1):hanger()
cam=bpy.data.cameras.new('Optical bench')
eye=Vector((sin(radians(camangle))*cos(radians(elev)),sin(radians(elev)),cos(radians(camangle))*cos(radians(elev))))
right=Vector((cos(radians(camangle)),0,-sin(radians(camangle))))
up=eye.cross(right)
aim=right*env('DX',.23)+up*env('DY',-.063)
sc.camera=point(put(bpy.data.objects.new('Macro',cam),aim+eye*12,lights),aim)
from mathutils import Matrix
sc.camera.rotation_euler=Matrix((right,up,eye)).transposed().to_euler()
cam.type='ORTHO';cam.ortho_scale=ortho;cam.clip_start=.1;cam.clip_end=30
a=radians(slope)
def pos(x,y):
 return (10*(x*cos(a)-y*sin(a)),10*(x*sin(a)+y*cos(a)),0)
parts[0].rotation_euler.z=a;parts[0].location=pos(.0045,.39582)
def animate(d):
 parts[1].rotation_euler.z=a-radians(d)
 parts[1].location=pos(rig['kneeTx'][d]+.0045,rig['kneeTy'][d]+.39582)
print('View:',tuple(eye),tuple(up),tuple(right),tuple(aim),flush=True)
if 'export' in args:
 for d in range(71):
  animate(d)
  for k in ('rotation_euler','location'):parts[1].keyframe_insert(data_path=k,frame=d+1)
 sc.frame_start=1;sc.frame_end=71;sc.frame_set(42)
 bpy.ops.file.pack_all()
 bpy.ops.wm.save_as_mainfile(filepath=str(home/'Flexion.blend'))
else:
 folder=home/args[0] if args else home/'test'
 folder.mkdir(exist_ok=True,parents=True)
 for d in (list(range(71)) if 'all' in args else list(map(int,args[1:])) or [41]):
  animate(d)
  sc.render.filepath=str(folder/('%03d.png'%d))
  bpy.ops.render.render(write_still=True)
