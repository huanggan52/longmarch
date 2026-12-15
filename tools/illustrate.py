"""Original painted panorama and two companion scenes. Run from the project root."""
import sys
import paint as p
from paint import *

def plume(x,y,h,angle=.45):
 # burnt umber edges, turbulent column with fire at the base
 L=int(max(0,x-h*.75)); T=int(y-1.32*h); D=p.I[T:y+2,L:int(x+h*1.4)]
 a,b=D.shape[:2]
 v,u=np.mgrid[T:y+2,L:L+b].astype('f')
 v=(y-v)/h; u=(u-x)/h-angle*np.maximum(0,v)**1.5
 z=fb(b,a,h*.16,1,.67,7); z2=fb(b,a,h*.27,1,.66,6)
 blur=np.exp(-np.maximum(0,v)*14-(u*8)**2)
 size=.045+.32*v
 alpha=np.clip((size-np.abs(u+.045*z)+.04*z2)*18,0,1)*np.clip((1+.13*z-v)*6,0,1)
 smoke=np.clip(z*6+z2*4+v*12,0,65)[:,:,None]+np.array([23,22,24])
 fire=np.clip((.18-np.abs(u+.026*z)*1.7-v+.034*z2)*6,0,1)[:,:,None]
 D[:]=np.clip(D*(1-alpha[:,:,None])+alpha[:,:,None]*smoke+blur[:,:,None]*[193,65,0]+fire*[255,160,43],0,255)
 for j in range(int(h*.27)):
  X=x+U(-h*.09,h*.09);H=h*U(.007,.081)*(1-min(1,abs(X-x)/h*8))
  poly([(X-5,y),(X+5,y),(X+U(-.3,.5)*H,y-H)],mix('ff470e','ffef91',U(0,.87)))
 for j in range(int(h*.4)):
  d=U(0,h*.37);X=x+U(-h*.14,h*.12)+d*.32
  line([(X,y-d),(X+1.2,y-d-U(.5,4))],mix('ba3924','ffd078',U(0,.85)),1)

def wet(x,y,h):
 for i in range(140):
  a=U(-.65,.65);n=U(.26,1)*(1-abs(a));t=U(.17,1)
  col=mix('be9181','ffe4b0',U(.13,.99))
  X=x+a*h*t;Y=y-h*n*(t*1.5-.5*t*t)+U(-4,4)
  line([(X,Y),(X+a*h*.06,Y-h*.05*(1-t))],col,U(1,3.5))
 for j in range(12):oval(x+U(-h*.39,h*.39),y+U(-3,4),U(2,h*.19),U(.5,1.5),'f8d1a4')

def panorama():
 R.seed(573);np.random.seed(573)
 p.W=4800;p.H=2400;p.B=1280;p.idx='xiang';p.cover=False
 sky('18171e','584140','f18045',2600,1000,57)
 x=np.arange(p.W)
 for k in range(4):
  ridge(1074+48*k-np.minimum(1,np.abs(x-2360)/700)*120,40,mix('644440','231f22',.22*k),mix('e98953','513c37',.22*k),146,9+5*k,.61)
 for i in range(36):
  X=R.randrange(20,4780);house(X,U(1228,1264),U(46,130),'8a5844','292222')
 for X,H in [(330,380),(920,556),(1450,240),(1780,540),(1988,232),(2202,469),(2346,221),(2518,338),(2795,616),(3020,358),(3520,415),(3980,234),(4310,336)]:
  plume(X,1251,H)
 for i in range(270):walker(U(0,4800),U(1250,1268),U(13,35),'262124',False,-1,U(.32,1.2))
 river(1260,2600,'401d1d')
 h=435;z=fb(4800,h,138,9,.57,6)
 v,u=np.mgrid[0:h,:4800].astype('f')
 mixin=np.clip(.65+.17*z+np.sin(u/76+v/46)*.145,.12,.93)*np.clip(v/76,.25,1)
 w=p.I[1260:1260+h]
 for j,q in enumerate([128,12,16]):
  w[:,:,j]=np.clip(w[:,:,j]*(1-mixin)+mixin*(q+z*(14 if j==0 else 4)),0,255)
 for i in range(6000):
  X=U(0,4800); Y=U(1260,1610)
  line([(X,Y),(X+U(4,47),Y+U(-2,2))],R.choice(['59171a','ff9571','ba3226','3c2326','b64a37']),U(1,2))
 # narrow pontoon behind figures
 for base in (330,1760,2570,3880):
  for j in range(70):
   d=j/70; X=base-d*394;Y=1263+114*d
   line([(X-8-27*d,Y+3),(X+11+42*d,Y+3)],'211b1c',6)
   line([(X-8-27*d,Y),(X+11+42*d,Y)],mix('5a3430','fbba76',U(0,.6)),2)
  for j in range(23):
   d=j/23; walker(base-397*d+U(-16,16),1264+114*d,19+d*61,'271e20',False,-1,U(.33,1.3))
 for X,Y,D in [(2238,1340,220),(2666,1369,160),(600,1385,245),(1520,1421,196),(4180,1366,206)]:
  boat(X,Y,D,'2b1f1d')
  for n in range(3):walker(X+D*(n-1)*.116+14,Y-D*.079,D*U(.185,.265),'231e1f',False,1,U(.32,1))
 for X,Y,H in [(2400,1316,52),(2105,1385,108),(2621,1420,144),(2860,1320,80),(1280,1430,80),(420,1330,77),(3690,1390,119)]:wet(X,Y,H)
 a=1492+fb(4800,1,235,1,.51,6)[0]*26+np.maximum(0,1-np.abs(x-2400)/384)*105
 shore(a,'271f1f')
 for i in range(60):
  X=R.randrange(4800)
  if abs(X-2400)<470:continue
  walker(X,a[X]+U(-7,44),U(130,235),'231e1e',i%14==0,-1,U(.35,1.18))
 # A stretcher in the near foreground
 def carry(X,Y,h):
  for d in [-1,1]:walker(X+d*.68*h,Y,h*(1+d*.045),'17191c',False,1,.89)
  line([(X-h*.85,Y-.466*h),(X+h*.84,Y-.49*h)],'38211c',.037*h)
  line([(X-h*.85,Y-.48*h),(X+h*.84,Y-.504*h)],'d68551',.008*h)
  oval(X-h*.42,Y-h*.558,h*.077,h*.063,'1d1919')
  poly([(X+u*h,Y-v*h) for u,v in [(-.57,.48),(-.34,.62),(-.13,.64),(.2,.58),(.45,.556),(.56,.5),(.42,.43),(-.36,.4)]],'302524')
  line([(X+u*h,Y-v*h) for u,v in [(-.54,.53),(-.34,.62),(-.13,.64),(.2,.58),(.45,.556)]],'bc6d46',2)
  for u in [-.23,-.12,.31]:line([(X+u*h,Y-h*.59),(X+(u+.07)*h,Y-h*.44)],'674233',3)
 carry(2104,1497,207);carry(3230,1525,233)
 walker(2625,1512,322,'181b1e',True,1,1.08)
 walker(2772,1535,266,'261f20',False,1,.97)
 for j in range(70):
  X=R.randrange(4800)
  if abs(X-2400)>700:pine(X,a[X]+72,U(116,321),'211d1e')
 shore(1760+fb(4800,1,240,1,.6,8)[0]*54,'191b1c')
 grade()
 cv.imwrite('art/viewXiang.webp',p.I[844:1654,1680:3120,::-1],[cv.IMWRITE_WEBP_QUALITY,91])
def summit(name,night):
 R.seed(828);np.random.seed(828)
 p.W=1600;p.H=1000;p.B=665;p.cover=False;p.idx=name
 sky(*('112337 455a71 d4b391' if night else '382737 b54b3e ffad53').split(),998,300,66,night)
 x=np.arange(1600)
 for i in range(6):
  a=ridge(390+i*83-np.minimum(1,np.abs(x-924)/620)*120,55,mix('786976' if night else 'ae5845','151b24',i*.17),mix('9baac4' if night else 'ffc17c','423640',i*.149),170,i*5,.61)
 a=774-.17*x+fb(1600,1,244,1,.6,6)[0]*13
 shore(a,'161b23')
 for X in range(135,1490,48):
  walker(X,a[X]+2,U(60,113),'14181f',X==1095,-1,U(.44,1.23))
 for X in [42,102,1466,1563,1385]:pine(X,a[X]+32,U(140,266),'13181c')
 grade()
if __name__=="__main__":
 panorama()
 summit('dawn',True);summit('pass',False)
