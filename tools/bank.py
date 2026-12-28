# Run from art/bank to regenerate the terrain, wood, sky, smoke and water maps.
import cv2 as cv,numpy as np
cv.setNumThreads(2)
rng=np.random.default_rng(5009)
def coords(w,h):
 global u,v
 u,v=np.meshgrid(np.arange(w,dtype='f')/w,np.arange(h,dtype='f')/h)
def N(w,h=None):
 h=h or w
 a=rng.standard_normal((h,w),dtype='f')
 return cv.remap(a,u*w,v*h,cv.INTER_CUBIC,borderMode=cv.BORDER_WRAP)
def fractal(w,h,a=.54,n=7):
 return sum(a**k*N(w*2**k,h*2**k) for k in range(n))
def ramp(a,b,t):return np.array(a,'f')+np.clip(t[...,None],0,1)*(np.array(b,'f')-a)
def write(name,rgb,q=90):
 cv.imwrite(name+'.jpg',np.uint8(np.clip(rgb[:,:,::-1],0,255)),[1,q])
def normal(name,z,k):
 dy=(np.roll(z,-1,0)-np.roll(z,1,0))*k
 dx=(np.roll(z,1,1)-np.roll(z,-1,1))*k
 norm=np.dstack((dx,dy,np.ones_like(dx)));norm/=np.linalg.norm(norm,axis=-1)[...,None]
 write(name,127.5+127.5*norm,84)
coords(1536,1536)
r=fractal(10,11,.7,8)
d=fractal(33,72,.74,5)
a=N(370,360)
l=N(1536)
z=.47*r+d*.19+.06*l
s=np.maximum(0,fractal(65,75,.57,5)-1.55)
z+=s*.48
grit=fractal(41,130,.78,4)+.8*a
track=np.exp(-(np.sin(np.pi*6*u+.31*fractal(8,4))**2)*36)*np.maximum(0,.8-.26*r)
z-=track*.16
color=ramp([55,47,39],[149,115,87],.48+r*.144+.068*grit+.076*l-track*.13)
color+=np.clip(s[...,None],0,1)*np.array([53,55,50])
color+=np.clip(d[...,None],-2,2)*11
write('mud',color,88)
normal('earth',z,1.36)
coords(1024,1024)
warp=fractal(3,13,.53,6)*.009+N(16,27)*.0022
grain=fractal(4,153,.73,5)
chips=(np.sin((v+warp)*2*np.pi*42)*.5+.5)**7
pits=np.maximum(0,N(35,162)-1.45)
dust=fractal(9,28,.59,6)
tex=.53+grain*.092+N(90,1024)*.058+dust*.115+N(1024)*.072-pits*.32-chips*.125
write('wood',ramp([40,30,27],[181,145,107],tex))
normal('fiber',grain*.3-chips*.6-pits+dust*.45+N(1024)*.1,.96)
coords(2048,768)
cloud=fractal(5,7,.64,8)
f=np.clip(1-abs(v-.94)*1.35,0,1)
s=np.exp(-np.square((u-.58)/.16)-np.square((v-.865)/.24))
base=ramp([35,39,51],[225,172,128],f**2)
n=fractal(8,6,.6,7)
cloud=np.clip(.67+np.tanh(cloud*.81)*.37-.19*fractal(3,3,.5,6)-np.clip((v-.83)*7,0,1),0,1)
sky=base+(s[...,None]*[58,37,20])
sky=sky*(1-.77*cloud[...,None])+ramp([17,21,27],[104,92,92],.4+n*.16)*.73*cloud[...,None]
sky+=s[...,None]*[70,44,9]
sky+=np.exp(-((u-.582)**2+((v-.862)*.47)**2)/.00034)[...,None]*[64,94,92]
sky+=N(2048,768)[...,None]*2.4
write('sky',sky,92)
coords(256,256)
for i in range(4):
 n=fractal(4+i,4,.53,6)
 m=np.clip(1-np.sqrt((u-.5)**2+(v-.5)**2)*2.22,0,1)
 alpha=np.clip(m**1.1*(.91+n*.49),0,1)
 pix=ramp([124,109,98],[232,224,218],.34+n*.27+(1-v)*.42)
 cv.imwrite(f'vapor{i}.webp',np.uint8(np.dstack([pix[:,:,::-1],alpha*255])),[cv.IMWRITE_WEBP_QUALITY,91])
coords(512,512)
normal('ripples',fractal(10,28,.65,5),2.6)
