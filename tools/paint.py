import cv2 as cv,numpy as np,math,sys,random as R
from math import *
cv.setNumThreads(1)
U=R.uniform
def c(h):
 if isinstance(h,str):return tuple(bytes.fromhex(h))
 return tuple(map(int,np.clip(h,0,255)))
def mix(a,b,t):return tuple(int(x+(y-x)*t) for x,y in zip(c(a),c(b)))
def line(pts,col,w=1):cv.polylines(I,[np.int32(pts)],False,c(col),max(1,int(w)),cv.LINE_AA)
def poly(pts,col):cv.fillPoly(I,[np.int32(pts)],c(col),lineType=cv.LINE_AA)
def oval(x,y,a,b,col,angle=0):cv.ellipse(I,(int(x),int(y)),(max(1,int(a)),max(1,int(b))),angle,0,360,c(col),-1,cv.LINE_AA)
def noise(w,h,xx,yy):
 a=np.random.standard_normal((max(2,int(yy)),max(2,int(xx)))).astype('f')
 return cv.resize(a,(w,h),interpolation=cv.INTER_CUBIC)
def fb(w,h,s,sy=1,p=.56,levels=8):
 a=np.zeros((h,w),'f')
 for i in range(levels):
  a+=noise(w,h,w/s,h/s*sy)*p**i
  s/=2
 return a
def pine(x,y,h,col):
 a=U(-.12,.12)
 line([(x,y),(x+a*h,y-h)],col,h*.024)
 for j in range(int(12+h*.18)):
  t=U(.02,.86);cx=x+a*h*(1-t);cy=y-h*(1-t);w=h*(.02+t*.22)*U(.35,1.05)*R.choice([-1,1])
  poly([(cx,cy-h*.08),(cx+w*.52,cy),(cx+w,cy+h*U(.01,.12)),(cx,cy+h*.05)],col)
def flag(x,y,s,col='c02417',direction=1):
 # hoist, silk and folds
 line([(x-s*.09*direction,y+s*.79),(x+s*.015*direction,y-s*.045)],'352824',s*.016)
 oval(x+s*.015*direction,y-s*.046,s*.014,s*.014,'a26b40')
 def xy(t,v):
  f=.048*sin(7*t)+.021*sin(12*t+v*1.9)-.02*v*t-.025*t
  return (x+direction*(t*.74-v*.055)*s,y+(f+.436*v)*s)
 for j in range(161):
  t=j/161
  col2=mix(col,'5b0c0b',.30+.25*sin(t*10-2)+.13*cos(t*21))
  col2=mix(col2,'ff5025',max(0,cos(t*11-.5))*.66)
  poly([xy(t,0),xy(t+.012,0),xy(t+.012,1),xy(t,1)],col2)
 for k in range(28):
  u=U(0,1);v=U(.03,.97)
  line([xy(u,v),xy(min(u+U(.01,.15),1),v-.016)],mix(col,'7c100e',U(.1,.9)),s*.002)
 line([xy(t/150,0) for t in range(151)],'ff7740',s*.005)
 line([xy(.008,0),xy(.008,1)],'d29a66',s*.01)
def walker(x,y,h,col='161d20',banner=False,flip=1,step=1):
 # Local pose randomness must not disturb the seeded scenery around the column.
 rng=R.Random(int(x*337+y*11+h*101))
 recede=rng.choice([-1,1])
 lean=rng.uniform(.3,4.7)
 spread=max(.12,min(step,1.2))
 tone=mix(col,'727986',rng.uniform(.19,.41))
 shadow=mix(col,'080a10',.46)
 brown=mix(col,'985732',.40)
 face=mix(col,'cf8257',.54)
 cloth=mix(tone,'aaa292',.21)
 lit=mix(tone,'cda576',.47)
 rim=mix(tone,'ffd28a',.86)
 def point(a,b):return x+(a-lean*max(0,b-47)/53)*flip*h*.01,y-b*h*.01
 def poly2(shade,*pts):poly([point(*t) for t in pts],shade)
 def stroke(shade,w,*pts):line([point(*t) for t in pts],shade,h*w*.01)
 def dot(shade,a,b,r,q):oval(*point(a,b),r*h*.01,q*h*.01,shade)
 # Staggered gait, puttees and straw soles.
 for sign in [-recede,recede]:
  hip=sign*4.8
  knee=hip+sign*spread*2.2
  raised=spread*rng.uniform(2,7) if sign==recede else 0
  ankle=hip+sign*(1+spread*rng.uniform(1.2,4.7))
  hem=26+raised*.72
  shoe=raised+4
  tone2=mix(tone,shadow,.26 if raised else .12)
  poly2(shadow,(ankle-3,shoe+1),(ankle+2.7,shoe+1),(ankle+3.6,raised+.9),(ankle+1,raised),(ankle-7,raised),(ankle-7,raised+2))
  stroke(lit,.62,(ankle-6,raised+.45),(ankle-.7,raised+.4),(ankle+2,raised+1))
  poly2(tone2,(knee-4,hem+4),(knee+4,hem+4),(knee+4,hem-4),(ankle+2.5,shoe),(ankle-2,shoe-1),(ankle-3.6,shoe),(knee-4,hem-5))
  for i in range(5):
   t=(i+.8)*.18;a=ankle+(knee-ankle)*t;b=shoe+(hem-shoe)*t
   stroke(mix(cloth,shadow,.29),.55,(a-2.8,b+.6),(a,b-1),(a+2.2,b-.4))
  stroke(lit,.6,(knee-3.5,hem-1),(knee-3.5,hem-6),(ankle-2.5,shoe))
  poly2(tone2,(hip-5.5,49),(hip+6,48),(hip+6,43),(knee+6,hem+10),(knee+5,hem+8),(knee+6.6,hem+5),(knee+5,hem+1),(knee+2,hem-1),(knee-4,hem),(knee-6,hem+2),(knee-5,hem+6),(knee-6,hem+12))
  poly2(shadow,(knee+4,hem+2),(knee-2,hem+1),(knee+2,hem+5),(knee-4,hem+7),(knee+3,hem+7),(hip+2,45),(hip+6,47))
  stroke(cloth,.75,(knee-5,hem+4),(knee-2,hem+3),(knee+1,hem+4))
  stroke(lit,.53,(hip-5,44),(knee-5,hem+11),(knee-4,hem+8),(knee-5,hem+4))
 # Head and an octagonal cap, seen in three-quarter rear view.
 dot(shadow,0,88.6,6.5,8.3)
 poly2(face,(-6,92),(-6.1,89),(-7.7,86),(-6.4,85),(-5.8,82),(-4,81),(-3,78),(4,80),(3,86),(-2,88),(-3,92))
 dot(brown,-1.5,87,1.6,2.2)
 stroke(lit,.65,(-6,89),(-7.3,86),(-6,86))
 poly2(tone,(-11,91.2),(-7,94),(-6,97),(-.7,100),(5.3,99),(7.6,96),(6.2,91.8),(3,90),(-3.5,92))
 poly2(cloth,(-6,96),(-1,99.5),(3.6,98.8),(.5,97),(-.6,94.4),(-7,94))
 stroke(shadow,.7,(-10,91),(-6,93),(-2,93),(5.8,92))
 stroke(rim,.68,(-10.6,91.4),(-7,94.2),(-6,97),(-.6,100),(4,99))
 # Tunic, cuffs and rolled sleeves.
 poly2(shadow,(-8,81),(5,81),(13,77),(16,69),(10,54),(12,45),(5,42),(-13,45),(-11,57),(-15,73))
 poly2(tone,(-9,78),(-3,82),(6,81),(11,78),(8,55),(11,46),(-2,45),(-12,46),(-9,57))
 poly2('762d22',(-6,82),(5,82),(5,79),(-6,78))
 stroke(lit,.7,(-11,47),(-5,46),(1,46.5))
 for s in [-1,1]:
  elbow=s*rng.uniform(14,18)
  hand=elbow+(rng.uniform(-6,-1) if s>0 else rng.uniform(-2,3))
  z=46+(5 if s==recede else 0)+rng.uniform(-2,4)
  if banner and s==1:hand,z=20,70
  poly2(tone,(s*10,78),(s*13.5,76),(elbow+s*3,65),(elbow+s*3.3,61),(elbow+s*1.6,59),(elbow-s*3,60),(elbow-s*4,66),(s*8,70))
  stroke(cloth,4,(elbow,63),(hand,z+3))
  stroke(tone,4.4,(elbow,62),(hand,z+4))
  stroke(shadow,.8,(s*13.5,70),(elbow-s*2.5,63),(elbow+s*1.3,64))
  stroke(lit,1,(elbow-s*3,61),(elbow+s*2,61.7))
  dot(face,hand,z,2.45,3.28)
  if s==-1:stroke(rim,.69,(-8,79),(-13,76),(elbow-3,65),(elbow-2,61),(hand-2,z+3))
 if banner:
  flag(x+22*h*flip/100,y-138*h/100,h*1.28,direction=flip)
  stroke('432920',1.6,(13,32),(23,141));stroke(rim,.45,(12,32),(22.1,141))
 elif h>53 and rng.random()<.69:
  stroke(shadow,2.1,(4,49),(16,94))
  stroke(brown,3.8,(2,42),(6,54),(10,72))
  stroke(lit,.56,(9.5,72),(16,96))
  stroke(shadow,1.3,(15,91),(18,91))
 # Waist belt, satchel, canteen and two straps around the bedroll.
 stroke(shadow,3.5,(-10,55),(1,54),(10,55))
 stroke(brown,1.5,(-10,55.5),(1,54.5),(10,55.5))
 poly2(brown,(3,56),(12,57),(13,49),(11,47),(4,47))
 stroke(lit,.65,(4,52),(8,51),(12,52))
 dot(shadow,-10,51,4.1,6.2);dot(brown,-10,51,3.7,5)
 stroke(lit,.75,(-12.9,50),(-13,54),(-10,56))
 poly2(shadow,(-9,76),(10,76),(9,57),(4,55),(-8,56))
 poly2(mix(tone,brown,.32),(-8,75),(8.5,75),(8,58),(0,56.5),(-7,58))
 poly2(cloth,(-8,74),(9,74),(8,68),(2,66),(-7,67))
 stroke(shadow,1,(-8,67),(0,66),(8,68))
 stroke(lit,.56,(-8,68),(-1,67),(8,69))
 stroke(shadow,10,(-9,76),(9,76.9))
 stroke(brown,8,(-9,76),(9,76.9))
 stroke(lit,2.3,(-10,78.2),(1,79),(9,78.4))
 dot(shadow,9,77,4.5,4.7);dot(cloth,9.1,77,3.6,3.5);dot(brown,9.4,77,2.6,2.3)
 for i in (-5.3,5):
  stroke(shadow,1.8,(i,81),(i-.5,77),(i,73),(i+.9,56))
  stroke(cloth,.45,(i-.9,80),(i-1.4,77),(i-.9,73),(i,57))
 stroke(rim,.53,(-13,76),(-12,79),(-8,80.7),(-4,80.8),(4,81))
def house(x,y,w,wall,roof,levels=1):
 h=w*.36
 for j in range(levels):
  a=y-j*h
  poly([(x-w*.44,a),(x+w*.44,a),(x+w*.44,a-h),(x-w*.44,a-h)],wall)
  for b in range(-3,4):
   xx=x+w*b*.115
   poly([(xx-w*.04,a-h*.16),(xx+w*.04,a-h*.16),(xx+w*.04,a-h*.78),(xx-w*.04,a-h*.78)],roof)
   if U(0,1)<.58:
    for k in [-1,1]:line([(xx+w*.018*k,a-h*.3),(xx+w*.018*k,a-h*.68)],R.choice(['ffb459','f8c67c','eb8543']),w*.021)
  poly([(x+i*w,a+v*h) for i,v in [(-.56,-1.2),(-.39,-1.24),(-.28,-1.63),(.29,-1.63),(.41,-1.24),(.56,-1.2),(.62,-1.31),(.56,-.96),(.35,-.88),(-.4,-.88),(-.55,-.96),(-.62,-1.31)]],roof)
  line([(x-.34*w,a-h*1.69),(x-.22*w,a-h*1.58),(x+.26*w,a-h*1.58),(x+.34*w,a-h*1.69)],roof,.025*w)
  for b in [-.42,-.22,0,.22,.42]:line([(x+b*w,a),(x+b*w,a-h)],roof,w*.024)
def boat(x,y,w,col):
 poly([(x+u*w,y+v*w) for u,v in [(-.55,-.14),(-.4,0),(.35,0),(.55,-.16),(.3,-.11),(-.36,-.1)]],col)
 walker(x-.21*w,y-.06*w,.28*w,col)
 line([(x-w*.34,y-w*.35),(x-w*.04,y+w*.045)],col,w*.014)
 oval(x+.19*w,y-.15*w,w*.024,w*.034,'ffac3b')
def grade():
 global I
 # pigment granulation
 a=I.astype('f')
 n=fb(W,H,32,1.55,.8,6)
 a+=(n[:,:,None]*2.65+np.random.randn(H,W,1).astype('f')*3.4)*np.minimum(.98,a*.016+.1)
 if not cover:
  for j in range(48):
   t=.5+.5*j/48
   b=a[:,j].copy();a[:,j]=b*t+a[:,-1-j]*(1-t);a[:,-1-j]=b*(1-t)+a[:,-1-j]*t
 I=np.clip(a,0,255).astype('uint8')
 cv.imwrite('art/'+('cover' if cover else str(idx))+'.webp',I[:,:,::-1],[cv.IMWRITE_WEBP_QUALITY,92 if cover else 85])
def sky(top,mid,low,sx,sy,r,moon=False):
 global I
 xx=np.arange(W,dtype='f')[None,:]; yy=np.arange(H,dtype='f')[:,None]
 Y=yy/B
 t=np.clip(Y*1.45-.28,0,1)
 cloud=fb(W,H,390,2.9,.62,9)
 t=np.clip(t+.10*cloud,0,1)
 d=np.hypot(xx-sx,yy-sy)
 light=np.exp(-(d/(r*5))**1.6)
 gl=np.exp(-(d/(r*1.55))**2)
 a=np.empty((H,W,3),'f')
 for z in range(3):
  a[:,:,z]=np.interp(t,[0,.63,1],[c(top)[z],c(mid)[z],c(low)[z]])+np.clip(cloud,-1.8,2)*9
  a[:,:,z]+=light*([50,35,14] if not moon else [22,26,31])[z]+gl*[28,28,30][z]
  a[:,:,z]+=np.where((d<r)&(cloud> -1.65),1,.0)*(c('fff4bd' if not moon else 'fff5d6')[z]-a[:,:,z])*.97
 I=np.clip(a,0,255).astype('uint8')
 if moon:
  for i in range(800):oval(U(0,W),U(0,B*.71),.5,.5,mix(top,'fff1c7',U(.2,.8)))
 for j in range(11):
  x=sx+U(-310,-105);y=sy+U(-84,55);s=U(3,12)
  line([(x-s,y-s*.48),(x-s*.6,y-s*.5),(x,y),(x+s*.4,y-s*.54),(x+s,y-s*.76)],mix(top,'171b20',.3),s*.18)
def ridge(base,amp,col,fog,depth,trees=0,rough=.64,snow=False):
 global I
 f=fb(W,1,480,1,rough,10)[0]*amp
 a=np.clip(base+f,0,H-1).astype(int)
 for j in range(W):I[a[j]:,j]=c(col)
 if trees:
  for j in range(int(W*2.5/trees)):
   x=R.randrange(W);pine(x,a[x]+3,U(.22,1.3)*trees,col)
 lo,hi=max(0,min(a)-int(2*trees)-5),min(H,int(max(a)+depth*1.45));h=hi-lo
 t=np.arange(lo,hi,dtype='f')[:,None]-a[None,:]
 fogmap=fb(W,h,196,3.75,.55,6)
 grad=np.clip((t/depth+fogmap*.14)*.79,0,.94).astype('f')
 field=fb(W,h,60,.52,.64,7)
 slope=cv.GaussianBlur(a.astype('f')[None,:],(19,1),5)[0]
 shade=np.clip(np.gradient(slope)*.34+field*.29,0,1)*np.exp(-np.maximum(0,t)/(.7*depth))
 area=I[lo:hi]
 for k in range(3):
  b=area[:,:,k]
  g=b+(c(fog)[k]-b.astype('f'))*grad
  g+=(c('fffbe9' if snow else fog)[k]-g)*shade*(1.4 if snow else .34)
  if snow:g+=np.clip(1.1+field*.29-t/(depth*.39),0,1)*.8*(c('fffdf8')[k]-g)
  b[:]=np.where(t>=0,np.clip(g,0,255),b)
 return a
def shore(a,col,grass=True):
 for j in range(W):I[int(a[j]):,j]=c(col)
 if grass:
  for _ in range(W*2):
   x=R.randrange(W);y=a[x]+U(0,24);s=U(2,36)
   line([(x,y),(x-s*U(-.2,.67),y-s)],mix(col,'b38453',U(0,.25)),U(1,3))
 for i in range(int(W/2)):
  x=R.randrange(W);y=a[x]+U(2,165);s=U(3,32)
  poly([(x-s,y),(x+s*U(-.57,.2),y-s*.25),(x+s*.6,y-s*.23),(x+s,y+1)],mix(col,'dc9051',U(.02,.24)))
def river(y,sx,col):
 global I
 h=H-y;yy=np.arange(h,dtype='f')[:,None];xx=np.arange(W,dtype='f')[None,:]
 z=fb(W,h,60,10,.60,5)
 u=np.maximum(0,y-1-yy*.84+z*(3+yy*.087)).astype('f')
 water=cv.remap(I,(xx+z*4).astype('f'),u,cv.INTER_LINEAR,borderMode=cv.BORDER_REFLECT)
 t=np.minimum(.8,.18+yy/565)
 glow=np.clip(z*.64+.14,0,.8)*np.exp(-((xx-sx)/(36+yy*.4))**2)
 for j in range(3):
  b=water[:,:,j]*(1-t)+c(col)[j]*t+z*5
  I[y:,:,j]=np.clip(b+(c('ffdd8e')[j]-b)*glow,0,255)
def poster():
 global B,W,H,I,cover
 cover=True;W=2400;H=1350;B=848
 R.seed(24);np.random.seed(24)
 sky('293038','c05d40','ffc178',1520,518,96)
 X=np.arange(W);left=np.maximum(0,(1350-X)/1350)
 for i,(b,col,fog,d) in enumerate([(620,'a05442','ffb665',206),(691,'814039','ffc87e',187),(760,'523437','ffa255',169),(835,'343038','f39855',180),(916,'1b242b','ed9354',200)]):
  a=ridge(b-left*U(300,580)-np.maximum(0,X-1750)*U(.22,.58),41+i*3,col,fog,d,i*5)
 river(959,1520,'3b3032')
 for i in range(3):
  a=ridge(1100-left*390-np.maximum(0,X-1900)*.5+i*77,32,'1b2023','694339',120,27+i*12) if i==0 else a
  if i:break
 b=np.interp(X,[0,580,855,1110,1290,1580,1710,1880,2040,2200,2400],[780,926,1030,1085,1070,948,910,917,966,1010,1090])+fb(W,1,90,1,.57,7)[0]*9
 shore(b,'12191c')
 for x in [89,205,278,313,351,451,484,580,640,715,2290,2315,2380]:
  pine(x,b[x]+10,U(125,460) if x<500 else U(76,225),'161b1e')
 for j,x in enumerate([1080,1111,1143,1183,1220,1265,1320,1380,1442,1510,1595,1770,1965,2080,2210]):
  h=[52,54,63,65,70,87,100,123,141,170,211,366,260,230,176][j]
  walker(x,b[x]+6,h,'17191a',j in [5,11],step=U(.38,1.22))
 for i in range(42):
  x=R.randrange(700,2400);y=U(980,1150)
  for j in range(18):
   s=U(6,69);dx=U(-43,17)
   line([(x,y),(x+dx,y-s)],'111719',U(1,4))
   if j%4==0:line([(x+dx,y-s),(x+dx*1.24,y-s*1.25)],'171919',2)
 grade()
if __name__=='__main__' and len(sys.argv)==1:poster()
def bridge(x,y,susp=False):
 far=68 if susp else 88
 for k in [-1,1]:
  if susp:house(x+k*1,y+3,150,'84745e','342821',1)
 def a(t):return y+t*490+(32*sin(pi*t) if susp else 0)
 def b(t):return far+490*t
 for i in range(47):
  t=(1.083**i-1)/39;u=(1.083**(i+1)-1)/39
  col=mix('483123','c69864',U(.1,.5))
  poly([(x-b(t),a(t)),(x+b(t),a(t)),(x+b(u),a(u)),(x-b(u),a(u))],col)
  line([(x-b(t),a(t)),(x+b(t),a(t))],'211d1a',1+t*5)
  for j in range(4):
   p=U(-.78,.78);d=U(.1,.21)
   line([(x+b(t)*p,a(t*.7+u*.3)),(x+b(t)*(p+d),a(t*.7+u*.3))],'453023',1+t*3)
 for k in [-1,1]:
  for j in range(2 if susp else 1):
   for i in range(140):
    t=i/140;u=(i+1)/140
    def pt(t):return (x+k*b(t),a(t)-(.5+.4*j)*b(t)-(25 if susp else 0))
    line([pt(t),pt(u)],'241f1c',4+t*16)
    if susp:
     line([pt(t),pt(u)],'896956',1+t*6)
     if i%2==0:oval(*pt(t),2+t*9,2+t*7,'231f1b')
    if not susp and i%10==0:line([(x+k*b(t),a(t)+7),(pt(t)[0],pt(t)[1]-6)],'261d19',5+t*15)
 for t in [.01,.05,.09,.155,.24,.34]:
  walker(x+R.choice([-1,1])*b(t)*.32,a(t),b(t)*.99,'212020',t==.155,step=U(.4,1.1))
def arch(x,y,w):
 for i in range(4):
  a=x+w*(i-1.5)*.26
  poly([(a-w*.14,y),(a-w*.12,y-w*.34),(a+w*.13,y-w*.36),(a+w*.14,y)],'bc8961')
  oval(a,y-.17*w,.085*w,.12*w,'392f27')
  poly([(a-.085*w,y-.17*w),(a+.085*w,y-.17*w),(a+.085*w,y),(a-.085*w,y)],'392f27')
  for j in range(5):line([(a+(j-2)*w*.029,y-w*.194),(a+(j-2)*w*.029,y-w*.128)],'feb456',w*.018)
def scene(n):
 if n not in (0,4,6,8): raise SystemExit("Use illustrate.py for 1 or scenes.py for other stations")
 global I,W,H,B,cover,idx
 idx=n;cover=False;W=4800;H=2400;B=1340;C=W//2
 R.seed(82+n);np.random.seed(82+n)
 themes=['1b242e 694043 f68955','242834 846354 f6b374','162735 48616c a1a693','1c1c31 5c5572 e69b77','283e4c 9ca690 fcd594','353144 ae6453 ffc781','27343d 9a7762 eaba8a','183448 7ba4be f2ecda','223344 667f8b e8bd83','353f4b c08758 ffe199','1f2e38 667779 c9c5af','432c39 d57144 ffc471']
 top,mid,low=themes[n].split()
 dusk=n in [0,2,3];snow=n==7;town=n in [2,3,9,11];flat=n==8
 terra='1b2122' if dusk else ('625242' if n in [9,11] else ('33434f' if snow else '222f30'))
 sun=C+[160,220,-210,-210,-165,90,-168,260,290,180,-210,140][n]
 sky(top,mid,low,sun,[976,998,944,912,972,977,967,826,1120,942,977,1002][n],40 if dusk else 67,dusk)
 x=np.arange(W)
 for i in range(4):
  cliff= n in [4,5,6,7,10]
  base=(1104+54*i)-(85 if cliff else 0)-(70 if snow else 0)
  if flat:base=1185+24*i
  canyon=np.minimum(1,np.abs(x-C)/535)*([260,310,385,189][i] if cliff else 108)
  a=ridge(base-canyon,(68 if cliff or snow else (15 if flat else 38)),mix(mid,terra,.25+.24*i),mix(low,top,i*.14),263 if cliff else 176,0 if snow or flat or n==11 else 6+i*5,.61,snow)
 if not snow and not flat and n!=10:
  for j in range(65):
   X=R.randrange(W)
   if n in (5,6,10) and abs(X-C)<400:continue
   if n==11:arch(X,1250,U(72,120))
   else:house(X,U(1220,1260),U(55,152),mix(terra,low,.44),terra)
 if n in [0,1,4,5,6] or flat:
  y=1260
  river(y,sun,terra)
  for i in range(32 if not flat else 210):
   X=R.randrange(W);Y=U(1260,1590)
   if abs(X-C)<364 and not flat:continue
   w=U(12,94) if flat else U(14,215)
   oval(X,Y,w,w*.109,terra if not flat else mix(terra,'b48b50',U(.25,.77)))
   for j in range(int(w)):
    b=U(-.9,.9)
    line([(X+b*w,Y),(X+b*w+6,Y-w*U(.06,.23))],terra)
  if not flat:
   for i in range(17):
    X=R.randrange(W);Y=U(1270,1440)
    if abs(X-C)>390:boat(X,Y,U(98,230),terra)
   if n in [1,4,5]:
    boat(C-135,1390,332,'211e1b');boat(C+87,1310,177,'352e28')
   elif n==0:boat(C+305,1363,195,'211c1d')
  a=1470+fb(W,1,300,1,.54,6)[0]*31+np.maximum(0,1-np.abs(x-C)/390)*170
  shore(a,mix(terra,'171817',.5))
  if n in [0,6]:bridge(C,1258,n==6)
  if flat:
   for j in range(14):
    xx=C+int(j*27-160+sin(j*.44)*80);yy=1280+j*11
    oval(xx,yy,87,11,'635536');walker(xx,yy,53+j*3,terra,j==6,step=U(.4,1.05))
 else:
  a=1280+fb(W,1,360,1,.5,7)[0]*19
  if not town:a-=np.sin((x-C)*2*pi/1450)*77+np.minimum(1,np.abs(x-C)/1050)*24
  shore(a,'dbe0da' if snow else mix(terra,low,.2),not town and not snow)
  if town:
   for X in range(0,W,235):
    if abs(X-C)<400:continue
    house(X,a[X]+5,219,mix(terra,low,.66),terra,R.choice([1,2]))
   if n==11:arch(C,1300,520)
   else:
    for X in [C-257,C+257]:house(X,1297,203,mix(terra,low,.6),terra)
    house(C,1309,355 if n==3 else 276,mix(terra,'ffe6bb',.73),terra,1+(n==3))
   if n==9:
    line([(C-73,1115),(C-73,1206)],'b43421',27)
    for yy in range(1131,1207,24):oval(C-73,yy,8,8,'ffbc59')
  a=a+248
  if snow:
   for _ in range(920):
    xx=R.randrange(W);yy=U(0,H)
    oval(xx,yy,U(1,4),U(1,4),'f9ffff')
  if n==10:
   for i in range(3700):
    xx=R.randrange(W);yy=R.randrange(H)
    line([(xx,yy),(xx-7,yy+23)],mix(I[yy,xx],'ffffff',U(.15,.5)))
  for j in range(13):
   X=C+int(j*35-187);Y=(1332+j*7 if town else a[X]-206)
   walker(X,Y,U(85,115) if town else U(95,137),mix(terra,'101a1b',.6),j==8,step=U(.3,1.08))
 # silhouettes on the banks
 for X in range(73,W-20,121):
  if abs(C-X)<345:continue
  if abs(X-C)<570 and (flat or snow or n in [6,10]):continue
  if abs(X-C)>610:
   if R.random()<.43 and not snow and n not in (8,10,11):
    pine(X,a[X]+24,U(132,526),terra)
   elif R.random()<.5:
    continue
   elif not (snow or n in (8,10)) and R.random()<.54:
    house(X,a[X]+7,U(132,271),mix(terra,low,.36),mix(terra,'111417',.48))
   else:
    walker(X,a[X]+3,U(142,242),mix(terra,'111416',.69),R.random()<.06,flip=R.choice([-1,1]),step=U(.25,1.11))
   continue
  if R.random()<.33 and not snow and not flat:pine(X,a[X]+23,U(174,478),terra)
  else:walker(X,a[X]+5,U(171,303),mix(terra,'111416',.69),R.random()<.07,step=U(.42,1.04))
 if n not in (0,6,8):walker(C+313,a[C+313]-6,302,'1a2022',True)
 if n==0:
  oval(C-127,1326,11,5,'291e19')
  oval(C-127,1326,8,3,'966844')
  oval(C-127,1326,5,2,'261e19')
  for X in [C-366,C+396,C-807,C+966,724,3971]:
   y=int(a[X]-173)
   line([(X,y+154),(X,y)],'221919',8)
   oval(X,y,21,26,'da4521');oval(X,y,16,22,'ffbf55')
   for k in (-1,1):line([(X-16,y+k*24),(X+16,y+k*24)],'57271e',7)
   sl=I[y-106:y+106,X-106:X+106]
   sl[:]=np.clip(sl+np.exp(-np.hypot(*np.mgrid[-106:106,-106:106])/38)[:,:,None]*[142,72,9],0,255)
 if n==6:
  # side chains
  for k in [-1,1]:
   for j in range(16):
    t=j/16;w=68+490*t
    y=1258+t*490+32*sin(pi*t)
    line([(C+k*w,y-.9*w-26),(C+k*w,y)],'241f1c',2+t*5)
 if snow or not town:
  # foreground ledge
  b=1810+fb(W,1,240,1,.6,8)[0]*54
  shore(b,'c1cfd4' if snow else '181e1e',not snow)
 grade()
if __name__=='__main__' and len(sys.argv)>1:scene(int(sys.argv[1]))
