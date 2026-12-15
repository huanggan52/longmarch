"""Hand composed, equirectangular painted plates for the walking exhibition."""
import sys
from paint import *
import paint as p
from illustrate import plume
W,H,C=4800,2400,2400
x=np.arange(W)
p.W=W;p.H=H;p.B=1310
def start(k,palette,mx,my,r=43,moon=False):
 R.seed(k*222);np.random.seed(k*222)
 sky(*palette.split(),mx,my,r,moon)
def light(x,y,r,color):
 x=int(x);y=int(y);r=int(r)
 a,b=max(0,y-r*3),min(H,y+r*3);l,h=max(0,x-r*3),min(W,x+r*3)
 dst=p.I[a:b,l:h]
 u,v=np.mgrid[a:b,l:h]
 dist=np.exp(-np.hypot(u-y,v-x)/r)
 dst[:]=np.clip(dst+dist[:,:,None]*color,0,255)
def haze(y,stretch,col,alpha=.55):
 top=max(0,y-2*stretch);bot=min(H,y+stretch*2);a=p.I[top:bot]
 z=fb(W,bot-top,246,3,.54,7)
 m=np.clip(.71+z*.24,0,1)*alpha*np.exp(-(((np.arange(top,bot)[:,None]-y)/stretch)**2))
 a[:]=a*(1-m[:,:,None])+np.array(c(col))*m[:,:,None]
def ridges(y,count,gap,col1,col2,back,amp=46,profile=0,forest=12):
 for i in range(count):
  a=ridge(y+profile+gap*i,amp,mix(col1,col2,i/(count-1)),back,gap*2+13,forest,.65)
 return a
def save(name):
 a=p.I.astype('f');noise=fb(W,H,34,1.8,.67,6)
 a+=(noise[:,:,None]*2.44+np.random.randn(H,W,1).astype('f')*2.6)*np.minimum(.98,a*.019+.1)
 # Feather the longitude seam and suppress convergence artefacts at the poles.
 for i in range(100):
  t=.5+.5*i/99;u=a[:,i].copy();a[:,i]=t*u+(1-t)*a[:,-1-i];a[:,-1-i]=t*a[:,-1-i]+(1-t)*u
 for pole in (a[:170],a[:-171:-1]):
  t=np.linspace(0,1,170)[:,None,None];pole[:]=pole*t+(1-t)*pole.mean(axis=1,keepdims=True)
 im=cv.resize(np.clip(a,0,255).astype('uint8'),(4096,2048),interpolation=cv.INTER_AREA)
 cv.imwrite('art/tour/'+name+'.webp',im[:,:,::-1],[cv.IMWRITE_WEBP_QUALITY,86])
def reeds(X,Y,h,col,n=23):
 for i in range(n):
  a=U(-1,1);b=h*U(.49,1.25)
  k=X+U(-.2,.2)*h;pts=[(k+a*h*(t/8)**2,Y-b*t/8) for t in range(9)]
  line(pts,col,max(1,h*.013));poly([pts[-2],pts[-1],(pts[-1][0]+a*h*.19,pts[-1][1]-.17*h)],col)
  if i%6==0:oval(*pts[-1],h*.018,h*.079,mix(col,'ad977e',.32),a*60)
def flock(cx,cy,sz):
 for j in range(-6,7):
  X=cx+j*2.68*sz;Y=cy+abs(j)*sz*.72+U(-1,1)*sz
  v=U(-.78,.64)
  poly([(X+u*sz,Y+d*sz) for u,d in [(-1,v),(-.4,v*.36),(-.06,0),(.4,v*.32),(1,v),(.4,v*.32+.12),(0,.21),(-.38,v*.36+.13)]],'211f25')
def bare(X,Y,h,col):
 def limb(x,y,l,a,w,k):
  b=x+sin(a)*l;j=y-cos(a)*l
  line([(x,y),(b,j)],col,w)
  if k:
   limb(b,j,l*U(.51,.9),a+U(-.25,.33),w*.71,k-1)
   limb(b,j,l*U(.37,.78),a+R.choice([-1,1])*U(.35,1.3),w*.48,k-1)
 limb(X,Y,h*.27,U(-.33,.33),h*.042,7)
def tent(x,y,h):
 poly([(x-h*1.12,y),(x-h*.37,y-h),(x+h*.45,y-h),(x+h*1.25,y)],'4f4940')
 poly([(x-h*1.12,y),(x-h*.37,y-h),(x+h*.37,y)],'24252a')
 poly([(x-h*.93,y),(x-h*.37,y-h*.79),(x-h*.24,y)],'0e1116')
 line([(x-h*1.43,y),(x-h*.37,y-h),(x+h*.45,y-h),(x+h*1.56,y)],'ac9677',2)
 for a in range(14):
  t=a/15
  line([(x+(-.36+.78*t)*h,y-h),(x+h*(.31+.92*t),y)],mix('353531','796854',U(0,.72)),U(2,8))
def bonfire(X,Y,h):
 for j in range(14):
  oval(X+U(-.8,.8)*h,Y+U(-.07,.09)*h,h*.48,h*.084,'211e1a',U(-18,18))
 for j in range(64):
  X1=X+h*U(-.54,.54);u=U(.21,1.1)*h
  poly([(X1-.11*h,Y),(X1+.11*h,Y),(X1+u*.28,Y-u*.57),(X1+u*.11,Y-u),(X1+.02*h,Y-u*.4)],mix('c62a12','ffdd63',U(0,.97)))
 light(X,Y-h*.36,h*.85,[220,98,14])
 for j in range(54):
  t=U(0,2);oval(X+U(-.34,.34)*h+t*h*.35,Y-h*t,1,1,'ffb452')
def boatNight():
 start(1,'0a101e 273141 825950',2155,957,48,True)
 ridges(1070,4,64,'50444a','141d26','a37860',31)
 for j in range(32):
  X=R.randrange(0,W);house(X,U(1210,1240),U(80,174),'64554d','171a20')
 river(1244,2155,'182632')
 for X in [320,1060,1722,2410,2785,3810,4279]:
  Y=R.randint(1295,1452);w=U(204,340) if X!=2410 else 520
  boat(X,Y,w,'171c23')
  for k in range(6):walker(X+w*(k*.07-.09),Y-w*.082,w*U(.138,.205),'17191d',step=.52)
  light(X+.19*w,Y-.15*w,40,[232,106,21])
  for n in range(36):
   t=U(0,1);u=X+.19*w+U(-1,1)*(t*41+3)
   line([(u-6,Y+1+t*74),(u+12,Y+t*74)],mix('ef823d','422b2d',t),U(1,3))
 haze(1197,173,'7d838e',.34)
 a=1550+fb(W,1,321)[0]*38
 shore(a,'161b22')
 for i in range(70):
  X=R.randrange(W)
  if abs(X-2400)>450:reeds(X,a[X]+14,U(38,165),'14171d',17)
 save('boats')
def east():
 start(2,'1c1c23 60423e c3603b',2570,1028,74)
 ridges(987,4,87,'6a4947','332a2a','bd7050',48)
 for u,v in [(220,488),(1100,624),(1711,353),(2216,456),(2460,240),(2860,544),(3901,410)]:plume(u,1240,v)
 a=1330+fb(W,1,286)[0]*37+np.sin(x*.005)*91
 shore(a,'312c29')
 for i in range(110):
  u=R.randrange(W)
  if abs(u-2400)>362:bare(u,a[u],U(182,413),'241f20')
 for i in range(24):
  X=1880+i*38+U(-7,9);walker(X,a[int(X)],U(54,94),'191c1c',i==16,1,U(.49,1.22))
 haze(1212,195,'9d6950',.43)
 a=1512+np.sin(x*.004)*126+fb(W,1,337)[0]*32
 shore(a,'191b1a')
 for X in [628,1510,1920,2052,2800,2853,3132,3940,4347]:bare(X,a[X],U(520,871),'141719')
 for k in range(680):
  u=U(0,W);y=U(944,1610)
  line([(u,y),(u+U(1,5),y-U(1,4))],R.choice(['d86429','431815','fba04e']),1)
 save('east')
def silence():
 start(3,'0f1420 394553 974039',2594,1072,52)
 ridges(1060,3,72,'51424a','24212a','a66a56',41)
 river(1224,2594,'2d2229')
 haze(1201,152,'b2958c')
 for k in range(710):
  u=U(0,W);y=U(1243,1630)
  line([(u,y),(u+U(8,84),y-1)],mix('6a2427','281920',U(.12,.86)),U(1,4))
 a=1384+fb(W,1,320)[0]*34
 shore(a,'292527')
 for i in range(75):
  X=R.randrange(W)
  if abs(X-C)>370:reeds(X,a[X]+9,U(45,176),'1c191f')
 for i in range(1200):
  X=R.randrange(W);Y=a[X]+U(1,500)
  oval(X,Y,U(5,54),U(3,14),mix('211b20','53423b',U(.1,.7)),U(-14,14))
 # An empty litter and a creased red cloth on the shingle, no invented names.
 poly([(2180,1454),(2672,1369),(2752,1423),(2241,1522)],'52433a')
 for i in range(48):
  t=i/48
  line([(2180+t*495,1454-85*t),(2241+511*t,1522-99*t)],mix('423734','79624a',U(.15,.74)),U(2,12))
 for x0,y0,x1,y1 in [(2088,1472,2750,1357),(2166,1539,2845,1406)]:
  line([(x0,y0),(x1,y1)],'271d1a',21);line([(x0,y0-6),(x1,y1-6)],'95705a',6)
 poly([(2284,1437),(2448,1413),(2536,1452),(2480,1471),(2431,1512),(2265,1503),(2336,1475)],'922a25')
 for i in range(14):
  t=U(-66,64);line([(2365+t,1428),(2412+t,1462),(2365+t,1500)],mix('bc4433','50191a',U(.08,.9)),U(2,8))
 for u in [1120,1894,2828,3227,3940]:bare(u,a[u],U(322,578),'15171a')
 save('litter')
def lanterns():
 start(4,'090d19 1a293c 475971',2212,806,49,True)
 ridges(926,4,89,'354253','111d27','556377',75)
 a=1225+np.sin((x-2325)*.004)*244+fb(W,1,281)[0]*21
 shore(a,'11171f')
 for i in range(235):
  X=R.randrange(W);pine(X,a[X]+45,U(30,132),'11171f')
 for i in range(172):
  X=i*27+80;Y=a[X]+22;h=U(43,68)
  walker(X,Y,h,'14161c',False,1,U(.58,1.3))
  if i%2:
   line([(X-5,Y-.55*h),(X-19,Y-1.33*h)],'6d3c2b',3)
   oval(X-19,Y-1.34*h,3,7,'fff9bd');light(X-19,Y-1.34*h,14,[253,85,11])
 haze(1510,202,'52586b',.48)
 b=1620+np.sin(x*.0038)*144+fb(W,1,240)[0]*27
 shore(b,'0e141f')
 for j in range(29):
  X=R.randrange(W)
  if abs(X-C)>320:pine(X,b[X],U(200,635),'0d131b')
 for X in [1785,1950,2692,3100,3340]:
  h=203;walker(X,b[X],h,'161519')
  light(X-41,b[X]-235,48,[196,71,15]);oval(X-41,b[X]-235,6,12,'ffef8d')
 save('torches')
def mountain():
 start(5,'1e1b2a 6b4447 f86d45',2248,987,70)
 ridges(1073,6,66,'8c4842','202332','d47756',51,np.minimum(1,np.abs(x-2285)/620)*-267)
 haze(1268,145,'b06a5e',.54)
 a=1345-(x-C)*.2+fb(W,1,318)[0]*15
 a=np.clip(a,1030,1700);shore(a,'1b1c24')
 for k in range(63):
  X=k*70+195
  if abs(X-C)>516:pine(X,a[X],U(138,449),'191b20')
  else:walker(X,a[X]+3,U(95,136),'181822',k==36,-1,U(.43,1.09))
 for u in [2010,2777]:bare(u,a[u],282,'181822')
 flock(2440,904,11)
 save('passage')
def bridge():
 start(6,'101924 465562 a88879',2666,954,40)
 ridges(1046,5,84,'626570','202530','a89784',69,-np.clip(abs(x-C)/642,0,1)*458)
 river(1280,C,'22333d')
 for i in range(1950):
  X=U(0,W);Y=U(1290,1690);m=U(13,160)
  line([(X,Y),(X+m*.48,Y+U(-6,6)),(X+m,Y+U(0,7))],mix('40505a','ccc6b6',U(.03,.84)),U(1,3))
 for X,Y in [(1740,1021),(2987,1013),(320,1110),(4410,1180)]:
  poly([(X-159,Y),(X+161,Y),(X+202,1329),(X-201,1395)],'363130')
  for i in range(80):
   u=U(-153,158);line([(X+u,Y),(X+u*1.18,1331)],mix('241e1d','75624c',U(.05,.77)),U(1,9))
 for j in [0,1]:
  for d in [0,29]:
   l=[(i,1085+d-j*97-((i-2358)/627)**2*106) for i in range(1737,2988,3)]
   line(l,'19191e',6)
 for i in range(1737,2987,43):
  y=1085-((i-2358)/627)**2*106;line([(i,y-85),(i,y+27)],'1e1d21',3)
 for i in range(25):
  X=1866+i*40;Y=1085-((X-2358)/627)**2*106
  walker(X,Y,U(57,67),'1c1b1f',i==16,-1,U(.25,.87))
 haze(1285,137,'d6cfc3',.4)
 b=1580+fb(W,1,340)[0]*31;shore(b,'23232a')
 for i in range(190):
  X=R.randrange(W);v=U(13,113)
  oval(X,b[X]+U(-3,152),v,v*.46,'22242b',U(-27,27))
 for X in [846,1670,3080,3800]:pine(X,b[X],U(450,742),'171e25')
 save('gorge')
def ice():
 start(7,'101c2a 465668 b6c2ca',2700,811,35)
 ridges(991,4,104,'7c8a94','394857','d6d3cb',106,-np.clip(abs(x-C)/752,0,1)*295)
 a=1194-178*np.sin((x-C)*.0039)+fb(W,1,433)[0]*23
 shore(a,'9aabb6',False)
 for i in range(40):
  X=1592+38*i;Y=a[X]+12
  walker(X,Y,U(61,113),'232738',False,-1,U(.44,1.23))
 haze(1062,290,'c2cddb',.65)
 for t in np.arange(.01,1,.026):
  X=C+sin(t*5)*130;Y=1224+610*t
  for j in [-1,1]:
   oval(X+j*63*t,Y+j*18*t,5+14*t,3+19*t,'5e7187',-26)
 b=1684+fb(W,1,396)[0]*52
 shore(b,'708195',False)
 for i in range(14600):
  X=U(0,W);Y=U(656,1896);d=U(1,19)
  line([(X,Y),(X+d,Y-d*.49)],mix('788595','fbfcfe',U(.2,.94)),1)
 save('blizzard')
def camp():
 start(8,'0f1422 252d40 67434a',2178,952,41,True)
 ridges(1139,3,36,'403541','20232f','775852',18)
 river(1240,2178,'1a2631')
 for i in range(395):
  X=U(0,W);Y=U(1240,1632);w=U(29,204)
  oval(X,Y,w,w*.11,'282831')
  reeds(X,Y+6,U(14,60),'1d2029',4)
 a=1362+fb(W,1,293)[0]*29;shore(a,'29272a')
 for X in [227,614,1582,2112,2688,3152,3851,4248]:
  tent(X,a[X],U(144,236))
  bonfire(X+145,a[X]+13,32)
 for X in [2332,2546]:walker(X,1450,218,'151823',False,(1 if X>2400 else -1),.26)
 bonfire(2430,1458,82)
 for X in [111,1344,1677,2187,2734,3097,3570]:reeds(X,a[X]+149,101,'161921')
 for k in range(3000):
  X=U(0,W);Y=U(881,1710)
  line([(X,Y),(X+3,Y-13)],'4f5056',1)
 save('camp')
def geese():
 start(9,'142134 3f5367 ca8970',1836,1094,61)
 ridges(1050,6,61,'74595f','253340','c09380',43,-np.sin(x*.0052)*87)
 a=1444+fb(W,1,360)[0]*33;shore(a,'272729')
 for i in range(148):
  X=R.randrange(W);reeds(X,a[X]+20,U(30,122),'3b3030',14)
 flock(2348,942,21);flock(1310,842,13)
 flag(2637,992,416,'a32521',-1);line([(2643,985),(2696,1489)],'281e1c',8)
 for i in range(14):
  X=1550+i*46;walker(X,a[X],U(99,158),'222329',False,-1,U(.26,.87))
 save('geese')
def plateau():
 start(10,'1d2031 574349 c76f50',2674,940,58)
 ridges(1028,5,75,'945b47','3e3130','d58458',47,np.sin(x*.008)*67)
 a=1362+fb(W,1,388)[0]*39;shore(a,'674438')
 for k in range(97):
  X=R.randrange(W);y=a[X];w=U(58,154)
  line([(X,y),(X+w*.1,y+w*1.85)],mix('402f2e','a6714e',U(.1,.5)),w*.48)
 for j in range(5,53):
  X=j*89;Y=a[X]+20;w=64
  oval(X,Y-77,35,38,'2d2220');poly([(X-35,Y-77),(X+35,Y-77),(X+35,Y),(X-35,Y)],'2d2220')
  for u in range(-19,28,9):line([(X+u,Y-81),(X+u,Y-43)],R.choice(['d78940','624539']),4)
  if j%5==1:light(X,Y-66,32,[194,78,15])
 b=1510+np.sin(x*.006)*74+fb(W,1,210)[0]*12;shore(b,'332528')
 for X in [878,1600,2055,2817,3500,4058]:bare(X,b[X],U(344,490),'201b1b')
 save('loess')
if __name__=='__main__':
 for a in sys.argv[1:]:globals()[a]()
