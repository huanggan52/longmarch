from pathlib import Path
import numpy as np, cv2 as cv
def save(name,a,q=86):
 cv.imwrite(str(Path('art/tour')/(name+'.webp')),a,[cv.IMWRITE_WEBP_QUALITY,q])
for room in ['home','meeting','post','cave','letter']:
 p=Path('work/rooms')/(room+'4096.png')
 if not p.exists():continue
 a=cv.imread(str(p)).astype('f')
 # ash in shadows, amber around the fire
 s=a[:,:,2]/255
 z=np.clip((a[:,:,2]-a[:,:,0])/100,0,1)
 a[:,:,0]+=np.maximum(0,1-s)*10
 a[:,:,1]+=np.maximum(0,1-s)*4
 a[:,:,2]*=.96
 a+=(np.random.default_rng(23).standard_normal(s.shape)*1.83)[:,:,None]
 save(room,np.clip(a,0,255).astype('uint8'),88)
for p in sorted(Path('art/tour').glob('*.webp')):
 if p.stem.startswith('pre-'):continue
 a=cv.imread(str(p));h,w=a.shape[:2]
 pitch={'home':-.19,'meeting':-.13,'post':-.37,'letter':-.24,'cave':-.22,'litter':-.17,'camp':-.14,'gorge':.013,'torches':.02}.get(p.stem,-.044)
 y,x=np.mgrid[0:432,:768].astype('f')
 x=(x-384)/445;y=(216-y)/445
 u=np.cos(pitch)-np.sin(pitch)*y;v=np.sin(pitch)+np.cos(pitch)*y
 mx=(.5+np.arctan2(x,u)/(np.pi*2))*w;my=(.5-np.arctan2(v,np.hypot(x,u))/np.pi)*h
 out=cv.remap(a,mx.astype('f'),my.astype('f'),cv.INTER_LINEAR)
 save('pre-'+p.stem,out,83)
