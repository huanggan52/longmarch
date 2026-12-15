"""Paint panoramas for the exhibition and separate first-person observation points.
Run from the repository root. Names gN are guide scenes and tN are clue scenes.
"""
from pathlib import Path
import sys
import paint as p
from paint import *
from walk import start,light,haze,ridges,bare,reeds,bonfire,tent,flock
from illustrate import plume
from PIL import Image,ImageDraw,ImageFont
Path('work/illustrations').mkdir(parents=True,exist_ok=True)
W,H,C=4800,2400,2400
X=np.arange(W)
p.W=W;p.H=H;p.B=1310
ink='191b22'
def rect(x,y,u,v,col):poly([(x,y),(u,y),(u,v),(x,v)],col)
def beam(x,y,u,v,w,color='3c2a25'):
 line([(x,y),(u,v)],'20191b',w+4)
 line([(x,y),(u,v)],color,w)
 for i in range(int(w/3)):
  s,t=sorted([U(0,1),U(0,1)])
  d=U(-.4,.4)*w
  line([(x*(1-m)+u*m+(d if y!=v else 0),y*(1-m)+v*m+(d if y==v else 0)) for m in (s,t)],mix(color,'bc9261',U(.05,.36)),1)
def lantern(x,y,r):
 line([(x,y-4*r),(x,y+2*r)],'351f1e',4)
 for i in range(6):
  oval(x,y,r*(1-.15*i),r*1.32,mix('a32313','ffcd53',i*.2))
 for a in [-1,1]:
  oval(x,y+a*r*1.24,r*.66,r*.15,'371f1c')
 for a in range(-6,7):
  line([(x+a,y+1.36*r),(x+1.6*a,y+2.2*r)],'bb3822',2)
 light(x,y,r*2,[132,65,10])
def roof(x,y,w,col='242630'):
 # Rows of fired tiles and turned eaves
 h=w*.14
 poly([(x+w*u,y+h*v) for u,v in [(-.5,-.43),(-.43,-.34),(-.26,-1),(.26,-1),(.44,-.34),(.5,-.43),(.45,.10),(0,.23),(-.45,.1)]],col)
 for u in np.linspace(-.48,.48,max(13,int(w/6))):
  v=abs(u)*2
  line([(x+w*u*.55,y-h),(x+u*w,y+h*(.1-.28*v**4))],mix(col,'939496',U(.04,.36)),2)
 for i in [-1,1]:
  line([(x,y+h*.15),(x+i*w*.41,y+h*.045),(x+i*w*.48,y-h*.16),(x+i*w*.515,y-h*.48)],'352424',max(3,w*.014))
  line([(x,y+h*.20),(x+i*w*.42,y+h*.105),(x+i*w*.48,y-h*.10),(x+i*w*.52,y-h*.45)],'92674b',max(1,w*.004))
  line([(x,y-h),(x+i*w*.26,y-h),(x+i*w*.30,y-1.18*h)],'383236',max(3,w*.015))
def rain(n):
 for _ in range(n):
  x=R.randrange(W);y=R.randrange(620,1850);r=U(.3,1)
  line([(x,y),(x-9*r,y+38*r)],mix(p.I[y,x],'bad3d4',U(.08,.36)),1)
def window(x,y,w,h,lit):
 rect(x-6,y-6,x+w+6,y+h+6,'2b2120')
 for dy in range(int(h)):
  line([(x,y+dy),(x+w,y+dy)],mix('ffaf4d','ffdf90',sin(pi*dy/h)) if lit else mix('35414b','12191f',dy/h),2)
 for u in np.linspace(0,w,max(4,int(w/11))):line([(x+u,y),(x+u,y+h)],'442a22',3)
 for v in [0,.23,.32,.75,.82,1]:line([(x,y+v*h),(x+w,y+v*h)],'332522',4)
 if lit and 0<x<W:light(x+w/2,y+h/2,.7*w,[94,42,8])
def ground(y,col,rough=15,grass=False):
 a=y+fb(W,1,250)[0]*rough
 shore(a,col,grass)
 return a
def stone(y,col):
 # narrowing courses of stone and broken reflections
 rect(0,y,W,H,col)
 d=0
 while d<860:
  h=5+d*.14;w=39+d*.35
  for k in range(-1,int(W/w)+2):
   u=k*w+sin(d)*w*.33
   x1=u+U(2,7);x2=x1+w-5
   poly([(x1,y+d+2),(x2,y+d+1),(x2+8,y+d+h),(x1-5,y+d+h)],mix(col,'b5b0a1',U(.07,.25)))
  d+=h
 for _ in range(3000):
  x=R.randrange(W);v=R.randrange(int(y),int(y)+500)
  line([(x,v),(x+U(1,85),v+U(-2,2))],mix(col,'91908a',U(.03,.31)),U(1,4))
def street(i,palette):
 start(i,palette,1840,881,43,i!=9)
 ridges(977,4,74,'566071','272431','e6af78',40)
 stone(1280,'282630')
 for x in range(0,4800,165):
  if abs(x-C)>570:house(x,1302,U(147,248),'947664','28242b',R.choice([1,2]))
def g2():
 # Night falls over a Dong village. Stilted houses and a drum tower.
 start(34,'0f1623 324554 b48867',2725,922,37,True)
 ridges(1032,4,58,'526275','15242e','af9681',44,65*np.cos(X/121))
 for j in range(58):
  x=R.randrange(W)
  house(x,1244,U(65,167),'694b3a','242126',R.choice([1,2]))
 for x,y,s in [(1150,1230,.69),(3130,1240,.9),(2497,1217,1)]:
  for j in range(5):
   u=y-(120+j*42)*s;w=(396-39*j)*s
   rect(x-w*.35,u,x+w*.35,u+(115 if j==0 else 44)*s,'302831')
   for t in np.arange(-.32,.34,.054):
    line([(x+w*t,u+5),(x+w*t,u+38*s)],R.choice(['77452a','e78f43','a66d49']),w*.022)
   roof(x,u,w)
  line([(x,u-15),(x,u-134*s)],'292229',7)
  for k in range(5):oval(x,u-(28+14*k)*s,14-k*2,6,'232027')
 for x in [460,1725,2040,2820,3810,4200]:
  for j in [-100,-55,12,107]:beam(x+j,1107,x+j,1291,11)
  house(x,1183,307,'89634a','20232b',2)
 river(1262,2380,'202d34')
 haze(1185,114,'8c9b9b',.27)
 a=ground(1480+164*np.cos(X/183),'1d2529',23,True)
 for x in range(130,4700,157):
  if abs(x-C)>420:pine(x,a[x],U(175,652),'131d25')
 for x,y in [(2102,1350),(2200,1364),(2340,1384)]:boat(x,y,155,'191d21')
 for x in [1610,1905,2015,2960,3220,3975]:bare(x,a[x],U(380,650),'121c22')
 for u in range(170):reeds(R.randrange(W),U(1630,1800),U(30,128),'101b20',9)
def g3():
 street(3,'111521 3e3747 ba6c4c')
 # Two-storey timber balcony under a deep hipped roof.
 x=C+69
 rect(x-382,904,x+382,1318,'afa08a')
 rect(x-357,930,x+357,1318,'554039')
 for r in range(2):
  for j in range(-4,5):
   window(x+74*j-24,950+r*200,49,98, r==0 and j in [-2,-1,0,1,2] or r==1 and j==4)
 for j in range(-4,5):
  beam(x+j*88,909,x+j*88,1312,13)
 rect(x-389,1093,x+389,1115,'34262a')
 for z in range(-372,381,13):line([(x+z,1044),(x+z,1094)],'352527',5)
 beam(x-384,1040,x+384,1040,10)
 roof(x,909,915)
 for y in [1320,1334,1348]:rect(x-400,y,x+400,y+10,'464044')
 for j in range(360):
  a=x+U(-180,180);b=U(1350,1700)
  line([(a,b),(a+U(2,46),b)],mix('393037','f29951',U(0,.42)),2)
 for a in [1914,2051,2951,3490,660]:bare(a,1356,U(575,790),'191923')
 for a in [x-313,x+314]:lantern(a,1159,22)
 walker(2268,1441,231,'141820',False,-1,.25)
 walker(2710,1480,255,'1c1a24',False,1,.21)
 for a in [450,864,1260,1750,3200,3420]:walker(a,1391,196)
def cliff(a,b,base,top,col):
 for u in range(a,b,26):
  y=top+U(-57,32)+57*sin(u/108)
  d=U(32,113)
  poly([(u-d,y+22),(u-6,y),(u+23,y+68),(u+d,base),(u-d,base)],mix(col,'da8652',U(0,.21)))
  for _ in range(7):
   x=u+U(-33,11)
   line([(x,y+U(10,105)),(x+U(-20,41),base)],mix(col,'e5b179',U(.12,.27)),U(1,4))
def g5():
 start(84,'212036 8c5c5b f6c275',2482,922,56)
 ridges(1040,4,81,'b07158','362c34','ffbd77',56,-np.minimum(1,np.abs(X-C)/490)*409,0)
 cliff(80,2066,1308,790,'4c3537')
 cliff(2791,4736,1308,699,'332e37')
 haze(1240,192,'feae67',.54)
 river(1294,2482,'473542')
 for j in range(5600):
  u=U(0,W);v=U(1294,1743)
  line([(u,v),(u+U(3,90),v-2)],mix(p.I[int(v),int(u)],'faaf68',U(.06,.35)),2)
 for x,y,w,n in [(2560,1332,144,3),(2235,1456,454,7),(3110,1484,196,4)]:
  for j in range(n):walker(x+w*(-.16+.064*j),y-w*.06,w*U(.13,.19),ink,False,-1,.17)
  boat(x,y,w,ink)
  line([(x-w*.31,y-w*.17),(x+w*.49,y+w*.06)],'201a1e',w*.012)
  line([(x-w*.41,y-w*.015),(x+w*.34,y+w*.004)],'bc7541',w*.012)
 a=ground(1480+192*np.cos((X-C)/229),'2d2426',36)
 for u in np.arange(60,W-80,43):
  if abs(u-C)>396:reeds(u,a[u],U(42,211),'211e24',7)
 for u in [1210,1900,3060,3720]:bare(u,a[u],480,ink)
def g7():
 start(40,'233853 638bb2 f6ecd5',2889,679,58)
 for j in range(3):
  y=875+j*120-175*np.cos((X-2470)/138+j*.75)
  ridge(y,79,'415978','bcd1da',237,0,.64,True)
 haze(1119,217,'e3eef0',.82)
 a=ground(1330+45*np.cos(X/113),'b3cad7',13)
 for k in [-1,1]:
  for j in range(12 if k>0 else 19):
   x=C+k*(59+j*22)+U(-8,8)
   walker(x,1317+j*(3 if k>0 else 8)+U(-13,8),U(63,80)+j*(3 if k>0 else 6),'263038',j==(2 if k>0 else 8),-k,U(.2,.91))
 for u in [1810,2030,2850,3310,741,4231]:pine(u,1510,325,'233c4b')
 ground(1514+68*np.cos(X/250),'849fae',44)
def vertical(text,x,y,size,col):
 im=Image.fromarray(p.I)
 draw=ImageDraw.Draw(im)
 font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',size,index=2)
 for j,g in enumerate(text):draw.text((x,y+size*1.17*j),g,font=font,fill=c(col),anchor='mt')
 p.I=np.asarray(im).copy()
def g9():
 street(9,'27404a bf925a ffd797')
 for j in [-1,1]:
  for n in range(5):
   a=C+j*(111+n*78);w=86+n*58;y=1280+7*n*n
   rect(a-w*.48,y-w*1.19,a+w*.48,y,'886441')
   for k in [-.39,-.13,.13,.39]:beam(a+w*k,y-w*1.19,a+w*k,y,8+n*2)
   for k in [-.33,-.04,.23]:window(a+w*k,y-.93*w,w*.18,w*.57,False)
   roof(a,y-w*1.15,w*1.35,'433333')
   if n in ([2,4] if j<0 else [3]):
    u=a-j*w*.52
    beam(u,y-w*1.07,u-j*64,y-w*1.07,7)
    rect(u-j*58,y-w*1.07,u-j*7,y-w*.47,'903127' if j<0 else 'c39b60')
    vertical('布莊' if j>0 else '茶' if n==4 else '雜貨',u-j*32,y-w*1.07+6,39,'34211e' if j>0 else 'f3cd85')
 for u in [1220,1680,3138,3733,3960]:bare(u,1460,588,'322931')
 for j in range(17):
  a=C+U(-176,174);y=U(1300,1411)
  walker(a,y,70+(y-1300)*.65,ink,False,R.choice([-1,1]),U(.28,1))
 for a,b in [(2150,1496),(2730,1488),(3120,1540)]:
  beam(a-89,b-63,a+120,b-63,23)
  for t in [-62,88]:beam(a+t,b-62,a+t,b,11)
  for t in range(10):rect(a-50,b-78-t*5,a+43,b-76-t*5,mix('653524','f2d395',U(.3,1)))
  for i in range(5):oval(a+80,b-101+i*8,32,8,'ca7950')
 haze(1260,140,'dfa95c',.21)
def g10():
 start(76,'14252f 536068 abc0b8',1431,911,21)
 ridges(890,5,100,'61797e','273c3b','b2c3c0',41,-135*np.sin(X*.006))
 haze(996,254,'c1cece',.59)
 a=ground(1255+129*np.sin((X-C)*.0057),'293834',12,True)
 for i in range(60):
  x=R.randrange(W)
  if abs(x-C)>399:pine(x,a[x],U(68,374),'1a272a')
 for i in range(14):
  x=2068+i*38;walker(x,a[x]+28,63+i*6,'212931',False,1,U(.38,.85))
 for x in [2510,2556,2626]:walker(x,1445+U(-9,7),202,'172329',False,-1,.55)
 for x in [1051,1750,2844,3801]:bare(x,a[x]+21,594,'20272c')
 haze(1354,189,'91a4ad',.36)
 rain(12800)
def loess(x,y,w,col):
 rect(x-w*.5,y-w*1.12,x+w*.5,y,col)
 oval(x,y-w*.99,w*.39,w*.43,'29232a')
 rect(x-w*.39,y-w,x+w*.39,y,'29232a')
 for j in range(-4,5):
  t=j*.077
  line([(x+t*w,y-w*(.98+sqrt(.12-t*t))),(x+t*w,y-w*.81)],'f5ad59',.055*w)
 for j in [-1,1]:window(x+j*.24*w-w*.086,y-w*.77,w*.17,w*.62,True)
 beam(x-.53*w,y-1.46*w,x+.53*w,y-1.46*w,w*.07,'715448')
def g11():
 start(39,'392338 a95c4c ffc26d',2630,985,79)
 for j in range(4):
  a=ridge(1070+j*75+74*np.cos(X/173+j),26,mix('ba6a44','613635',j*.21),'ffb658',117)
  if j>0:
   for x in range(65+j*243,W,400):
    for k in range(4):loess(x+k*43,a[x]+49,39,'8b5133')
 haze(1177,140,'ee9658',.4)
 ground(1298+46*np.sin(X/233),'86543d',18)
 for x in [174,455,1199,1915,2971,3281,4282]:
  for k in range(3):loess(x+k*111,1364,109,'ad7252')
 for x in [2312,2364,2410,2500,2554,2628,2679]:
  walker(x,1380+U(-15,20),160,ink,False,1 if x<2420 else -1,U(.1,.93))
 for x in [1822,2167,2849,3551,800]:
  bare(x,1480,U(445,710),'35222a')
 for x in [1520,2010,2772,3071,3799]:
  for k in range(25):reeds(x+U(-70,70),1489,U(63,126),'77412f',5)
 haze(1434,84,'f8aa5c',.25)
# Clue panoramas. The two details of each picture are positioned in src/story.js.
def bank(seed,colors,y=1207,sun=1920,col='152029',trees=13):
 start(seed,colors,sun,974,39,True)
 ridges(y-233,4,65,'5e5e68',col,'be9572',38,34*np.sin(X/198),trees)
 for x in np.arange(95,W,167):
  if abs(x-C)>335:house(x,y,U(121,188),'846651',col)
 river(y,sun,col)
def timber(x,y,r,w):
 for k in range(6):
  t=k/6
  beam(x-r*(1+t*.2),y+w*t,x+r*(1+t*.2),y+w*t,w*.16,mix('513626','b78250',U(.02,.9)))
def t0():
 # Planks on the near pontoon, door ring and a hand lantern.
 bank(100,'151325 513849 cb6544',1162,2591)
 for i in range(18):
  x=R.randrange(W);boat(x,U(1200,1430),U(120,270),'191821')
 for i in range(19):
  t=i/19;y=1164+882*t*t;r=42+1100*t*t
  beam(C-r,y,C+r,y,9+88*t,mix('332323','98664a',U(.06,.72)))
 for j in [-1,1]:
  beam(C+43*j,1166,C+1193*j,2040,14)
 for x,y in [(1840,1497),(2673,1323),(3104,1661),(250,1410),(750,1560),(3940,1749)]:
  beam(x,y+102,x,y-432,25)
  beam(x-116,y-391,x+111,y-391,13)
  lantern(x-80,y-265,47)
 for k in range(9):
  walker(C+U(-68,78),1172+k*14,63+k*12,'1e1a20',False,1,.57)
 timber(2374,1354,272,206)
 for x in [2180,2540]:beam(x,1346,x,1530,22)
 for r,col in [(55,'1f1916'),(48,'af7b4d'),(43,'513720')]:oval(2320,1413,r,r*.51,col)
 oval(2320,1413,16,13,'27221f')
 for r,col in [(51,'161618'),(46,'eeb662'),(43,'423028'),(35,'271d1b'),(32,'82563d')]:oval(2320,1447,r,r*.71,col)
 for x in [570,1270,3300,3615,4207]:walker(x,1663,388,ink)
def t1():
 bank(74,'100e16 4c2e33 b44625',1226,1304,'30212a',0)
 for u in [450,1088,1501,1860,2170,2510,2610,2820,3080,3300,4070]:
  plume(u,1202,R.randint(170,544))
 for j in range(1050):
  x=R.randrange(W);y=R.randrange(1230,1510)
  line([(x,y),(x+U(5,146),y+3)],mix('701413','ce3622',U(.06,.69)),U(1,4))
 haze(1143,174,'7b4d45',.55)
 a=ground(1420,'2c2121',26,True)
 for x in [755,1547,1841,2825,3215,3905]:
  bare(x,a[x]+16,U(440,840),'18131a')
 for x in [100,514,970,1390,3285,3600,4176]:
  for j in range(5):walker(x+66*j,a[x]+15,U(148,220),ink)
 # Litter in transit
 for x in [2028,2538]:walker(x,1510,318,'211c24',False,1,.77)
 poly([(2092,1342),(2162,1284),(2289,1298),(2442,1327),(2482,1350),(2456,1430),(2320,1450),(2100,1408)],'72614d')
 for j in range(46):
  x=U(2165,2424);line([(x,1310),(x+U(-24,16),U(1370,1410))],mix('564139','a78762',U(.15,.76)),U(2,15))
 for y in [1332,1368]:beam(1988,y,2602,y-20,14,'8f5d43')
 walker(2793,1594,474,'19171a',False,-1,.9)
 haze(1430,127,'9b5132',.19)
def basket(x,y,r):
 for i in range(26):
  t=i/26
  oval(x,y-t*r*1.34,r*(.67+.33*t),r*.26,mix('67442e','ce9357',.2+.53*(i%2)))
 for j in range(-8,9):line([(x+r*j*.08,y),(x+r*j*.122,y-1.32*r)],'523325',3)
 oval(x,y-r*1.34,r,r*.32,'cb9052')
 oval(x,y-r*1.34,.93*r,r*.26,'3b2a20')
def t2():
 street(63,'13222c 364657 647c83')
 for x in range(240,4700,305):house(x,1278,264,'5c4941','1d212a',2)
 rain(9600)
 # Look out from under the eaves
 rect(0,0,W,883,'1a1719')
 for x in range(0,W,90):beam(x,692,x-34,945,54)
 beam(0,931,4799,931,101)
 for x in [259,879,1190,1770,2099,2730,3370,3830,4330]:
  beam(x,820,x,1658,72,'4b3129')
  beam(x,1080,x+139,976,23)
  beam(x,1080,x-139,976,23)
 for x in [2627,1134,3535]:lantern(x,1080,34)
 ground(1505,'241b1b',17)
 basket(2240,1421,141);basket(2040,1470,91)
 beam(1919,1554,2406,1101,12,'936038')
 for x in [914,3339,3461,4112]:basket(x,1502,125)
 for x in [2457,2513,3088]:walker(x,1351,152)
def t3():
 street(88,'111221 22283f 54464b')
 # Covered gallery seen from the street corner
 rect(2037,818,3141,1413,'3e3330')
 for x in range(2078,3110,116):
  window(x,909,84,157,x in (2310,2426,2542,2658))
  window(x,1214,84,116,False)
  beam(x-14,866,x-14,1413,16)
 roof(2592,851,1240)
 for x in range(2040,3141,22):beam(x,1059,x,1160,9)
 for y in [1051,1148,1171]:beam(2030,y,3140,y,17)
 for x in [1686,1960,3315,923]:bare(x,1460,762,'11151e')
 for i in range(4):walker(1730+i*60,1336,107)
 # Street-side writing practice, no document facsimile.
 beam(1891,921,1891,1583,31)
 rect(1829,1022,1954,1276,'946d47')
 vertical('遵義',1894,1047,94,'36231e')
 walker(2168,1532,348,'141723',False,-1,.16)
def t4():
 # Low on the boat: gunwales framing the river.
 start(104,'1f2331 845140 ce855c',1880,1012,35)
 ridges(1060,4,68,'934c3b','3c2c30','e4a06a',36,-185*np.abs(np.sin((X-C)*.0033)),26)
 river(1228,2551,'5e3930')
 for x in range(112,4600,401):
  if abs(x-C)>143:boat(x,1294,U(149,244),'21181a')
 haze(1246,96,'aa7546',.45)
 poly([(852,2400),(2010,1470),(2331,1294),(2471,1294),(2790,1470),(3980,2400)],'36201c')
 for i in range(19):
  t=i/18
  beam(2400-59-994*t,1308+690*t,2400+59+994*t,1308+690*t,21+18*t,mix('855035','2b1a1c',U(.22,.8)))
 for k in [-1,1]:
  for j in range(4):
   line([(2400+k*(75+1180*t),1260+90*j*t+715*t**1.4) for t in np.linspace(0,1,100)],mix('a7693c','331b1c',j*.29),23)
 beam(2320,1282,2481,1282,34)
 beam(2517,1174,2517,1411,13)
 for i in range(10):line([(2518,1290+i*7),(2518+U(29,52),1295+i*8)],'a97a40',4)
 beam(1887,1286,2753,1555,21,'9f6e49')
 for i in range(13):
  line([(2210+i*4,1551),(2140+i*4,1692)],'9b714b',4)
def t5():
 start(91,'342842 a95b46 f7cc81',2425,1008,48)
 ridges(1040,4,64,'b16659','462933','f4bb8e',41,-np.minimum(1,abs(X-C)/475)*357,0)
 river(1240,2460,'392731')
 for i in range(3):boat(2253+156*i,1294+57*i,186,'201923')
 poly([(1890,1180),(2151,1190),(2226,1220),(2490,1241),(2680,1255),(1870,1264)],'574138')
 for i in range(18):walker(2130+i*21,1247,U(37,61),'30232a')
 # The irregular mouth of the shelter
 delta=np.abs(X-C)
 r=904+np.maximum(0,delta-106)*.54+fb(W,1,85)[0]*17
 s=1480+fb(W,1,83)[0]*24
 for x in range(W):
  p.I[:int(r[x]),x]=[37,31,38];p.I[int(s[x]):,x]=[33,29,34]
  if delta[x]>413:p.I[:,x]=[29,25,31]
 for j in range(1700):
  x=R.randrange(W);y=R.randint(180,2150)
  if delta[x]<490 and r[x]-102<y<s[x]+101:continue
  d=U(24,125)
  poly([(x-d,y),(x-d*.73,y-d*.71),(x+d*.53,y-d*.83),(x+d,y),(x+d*.34,y+d*.22)],mix('1d1a1d','836150',U(0,.29)))
 for i in range(6):beam(2879+i*42,976,2800+i*42,1556,41,mix('402a20','825635',i*.13))
 beam(2882,1065,3070,1100,27);beam(2836,1430,3010,1459,27)
 bonfire(1832,1470,77)
 light(1887,1458,154,[177,57,2])

def t6():
 # Below the head of the bridge, sheets drying along the stone wall
 start(86,'153040 536b72 d2c4a5',2860,789,41)
 ridges(989,4,100,'535d60','232d34','cfd3c7',45,-np.minimum(1,abs(X-C)/453)*313)
 river(1266,2476,'4b737b')
 for j in range(1700):
  u=U(1663,3240);v=U(1274,1544)
  line([(u,v),(u+U(17,63),v+U(-5,11))],mix('91acab','f2eee0',U(.15,.8)),U(1,3))
 poly([(900,1211),(1792,1245),(2048,1383),(2180,1582),(1870,1794),(900,1590)],'403f38')
 for x in [420,1150,1566,1863,3277,3619,4128]:house(x,1415,381,'a68462','27262c',2)
 ground(1537-130*np.sin(X*.009),'33302c',21)
 # The bridge comes in from the right and rises towards the far bank.
 def xy(t,side,h=0):
  return (2220+t*618+side*(43+234*t),1200+t*440+sin(pi*t)*62-h*(53+232*t))
 for j in range(36):
  t=j/36
  poly([xy(t,-1),xy(t,1),xy(t+.026,1),xy(t+.026,-1)],mix('3f2c23','a2825b',U(.28,.95)))
 for k in [-1,1]:
  for m in [0,.56,.96]:line([xy(t,k,m) for t in np.linspace(0,1,81)],'272329',7)
  for t in np.linspace(0,1,22):line([xy(t,k),xy(t,k,1)],'292428',5)
 for j in range(6):walker(*xy(.04+j*.06,-.22),64+18*j,ink)
 for x in [1637,2120,3420,3720]:beam(x,1034,x,1598,17)
 line([(1637,1080),(2120,1129)],'261d1a',5)
 for j,col in enumerate(['bcab8e','7f7267','d6c7ab']):
  x=1680+148*j;y=1087+15*j
  for k in range(118):
   l=sin(k*.23)+cos(k*.058)
   line([(x+k,y+k*.1),(x+k-20,y+184+l*6)],mix(col,'514740',.25+l*.1),2)
 haze(1227,96,'d0d6c9',.23)
def t7():
 # A snow cornice, footprints and a figure waiting at the saddle
 start(78,'101e32 265174 b0d3d6',1293,660,48)
 for j in range(3):ridge(931+j*132-187*np.cos(X/157+j*.35),97,'1f3753','a8c7de',246,0,.67,True)
 haze(1200,182,'e4e3df',.6)
 a=ground(1240+94*np.sin((X-C)/183),'a4baca',22)
 for j in range(2900):
  x=R.randrange(W);y=a[x]+U(3,643)
  line([(x,y),(x+U(12,86),y-13)],mix('9db5c4','ecf2ec',U(.24,.65)),U(1,4))
 for t in np.arange(.02,1,.049):
  x=2190+410*t*t+61*sin(7*t);y=1188+560*t
  for k in [1,-1]:
   u=x+k*44*t;v=y+k*11*t
   oval(u,v,6+29*t,4+16*t,'d7e7ef',-13)
   oval(u,v-5,5+28*t,3+11*t,'425865',-13)
 walker(2185,1171,148,'28323b',False,-1,.25)
 for j in range(2):walker(2232+46*j,1206,97,'213339')
 for j in [1012,1740,2829,3603]:
  for n in range(30):
   u=j+U(-85,83);v=a[int(u)]+U(28,312);s=U(47,122)
   poly([(u-s,v),(u,v-s*.7),(u+s*.45,v-s*.55),(u+s,v+2)],'28384b')
   poly([(u-s,v),(u,v-s*.7),(u+s*.45,v-s*.55),(u+s*.32,v-s*.48),(u+3,v-s*.41)],'e3ebed')
 haze(1091,171,'b3cacf',.35)
def cup(x,y,w):
 oval(x,y+25,w*1.18,w*.29,'141419')
 for c0,r in [('426074',.59),('e7e0c1',.53),('29212a',.4)]:
  oval(x+w*.91,y-w*.65,w*r,w*r,c0)
 for j in range(120):
  t=j/120
  oval(x,y-w*t*1.25,w*(.93+.07*t),w*.32,mix('6f6b5c','d6c6a7',t))
 for n in range(-96,96):
  d=n/100;h=sqrt(1-d*d)
  line([(x+w*d,y-w*1.12+h*w*.33),(x+w*d*.92,y+h*w*.32)],mix('65564a','ffedc1',.05+h*.65-.2*d),w*.013)
 oval(x,y-w*1.24,w*1.05,w*.36,'1e4251')
 oval(x,y-w*1.24,w*.98,w*.29,'584737')
 oval(x,y-w*1.14,w*.76,w*.15,'ac824f')
 for j in range(55):oval(x+U(-w*.52,w*.52),y-w*U(1.09,1.24),1,1,'dbbf88')
def t8():
 start(57,'191725 412c35 a65440',1944,1064,59)
 ridges(1122,3,47,'6c5556','302433','d8926c',14,0,0)
 river(1235,1944,'201e23')
 for i in range(73):
  x=R.randrange(W);y=U(1237,1527)
  oval(x,y,137,14,'232323')
  reeds(x,y,67,'282024',12)
 a=ground(1473+70*np.sin(X/188),'201d1d',21,True)
 for i in range(18):
  x=2510+i*19
  walker(x,1257+i*5,U(46,84),'1a1e23',False,-1,.42)
 for x in [121,1065,1637,3055,3484,4000]:
  tent(x,a[x],196)
  bonfire(x+158,a[x]+71,85)
 for x in [1828,2073,2813,4111]:reeds(x,1517,155,'222028')
 poly([(2050,1400),(2327,1353),(2680,1429),(2480,1602),(1970,1590)],'584b3d')
 for i in range(9):line([(2098+i*36,1393),(2023+i*41,1587)],'6b5945',3)
 cup(2333,1467,126)
 light(2213,1380,109,[114,52,10])
def t9():
 street(94,'35373e 70443a e5a556')
 # A stall seen at arm's length, reading sheets hung from a cord.
 rect(0,40,W,764,'301d17')
 for j in range(68):
  x=j*72
  rect(x,756,x+73,946+sin(x*.004)*14,'925135' if j%2 else '783925')
  line([(x,871),(x,937)],'c47a51',2)
 for x in [177,911,1530,2065,2662,3215,3911,4377]:beam(x,736,x,1736,43)
 for x in [1611,1900,2716,2800,3546]:walker(x,1403,170,ink,False,-1,.4)
 # Stylised print blocks rather than an invented historic front page.
 beam(1910,985,2831,985,6)
 for j in range(4):
  x=2097+j*136;y=987+R.randint(5,34)
  rect(x,y,x+126,y+281,'473126')
  rect(x,y,x+120,y+280,mix('ad8d65','f7e7c7',U(.3,.78)))
  beam(x+42,969,x+42,1017,10)
  if j==2:
   vertical('陝北',x+64,y+31,49,'372522')
   rect(x+11,y+145,x+108,y+148,'573930')
  for n in range(11):
   for k in range(9):
    a=x+12+n*9;b=y+11+k*28
    if j!=2 or k>=5:line([(a,b),(a,b+U(15,29))],'574337',R.choice([1,2,3]))
 timber(C,1362,608,287)
 for k in range(3):
  x=2065+k*215;y=1455+R.randrange(43)
  for j in range(R.randrange(5,31)):
   rect(x,y-j*4,x+161,y+5-j*4,mix('7d5234','d5c195',U(.31,1)))
 basket(3072,1467,141)
def t10():
 # At eye level in rain with two companions turned back.
 start(99,'111c24 42515a 909697',1392,983,19)
 ridges(1024,4,94,'384554','1c2a32','a1a5aa',49,91*np.sin(X*.006),23)
 ground(1411+64*np.sin(X*.006),'353739',27,True)
 for x in range(45,W,105):
  if abs(x-C)>475:pine(x,1440,U(216,590),'1a2730')
 haze(1222,250,'a4b5b7',.88)
 for x in [1418,1905,2024,2906,3611]:bare(x,1456,658,'1a272f')
 for x in [1723,2110,2180,2203,2247,2735]:
  walker(x,1409,U(132,252),'232b30',False,-1,.49)
 walker(2537,1484,486,'1c2632',False,-1,.28)
 walker(2371,1470,376,'1b2531',False,1,.47)
 for x in range(320,4600,138):
  if abs(x-C)>335:reeds(x,1551,204,'222726')
 haze(1434,181,'8999af',.27)
 rain(20830)
def t11():
 # From inside a loess dwelling, back towards the plateau.
 start(82,'613446 be5340 f9c275',2290,1114,39)
 for i in range(4):ridge(1142+i*61+64*np.sin(X/102+i),19,'814128','ffc172',141)
 for x in range(2126,2786,133):loess(x,1347,115,'a25e39')
 ground(1402,'573125')
 walker(2474,1392,182,'37252a',False,-1,.4)
 walker(2384,1390,204,'30232b',False,1,.28)
 outside=p.I.copy()
 p.I[:]=c('412823')
 for j in range(5300):
  x=R.randrange(W);y=R.randrange(410,1801);r=U(15,101)
  oval(x,y,r,r*.61,mix('341f1a','725042',U(0,.54)))
 for r in range(444,339,-14):
  col=mix('69422d','221b19',U(.3,.84))
  oval(C,1234,r,r,col)
  rect(C-r,1233,C+r,H,col)
 for u in range(-333,334):
  y=int(1234-sqrt(334**2-u*u))
  p.I[y:1588,C+u]=outside[y:1588,C+u]
 for k in [-1,1]:
  x=C+k*336
  beam(x,1068,x,1620,36)
  for j in range(16):
   beam(x+k*j*13,1088,x+k*j*13,1593,11)
  for v in [1122,1327,1543]:beam(x,v,x+188*k,v,18)
 for z in range(0,W,388):
  if abs(z-C)>577:window(z,1005,182,292,True)
 beam(1944,1030,2860,1030,53)
 lantern(2782,1219,52)
 timber(1757,1501,278,284)
 cup(1888,1472,70)
 for x in [689,1460,3160,3490]:basket(x,1475,155)
 light(2833,1281,220,[139,62,9])

def save(code):
 guide=code[0]=='g';i=int(code[1:])
 a=p.I.astype('f')
 n=fb(W,H,30,1.9,.69,6)
 a+=(n[:,:,None]*3.4+np.random.randn(H,W,1).astype('f')*2.2)*np.minimum(.98,a*.018+.1)
 for j in range(98):
  t=.5+.5*j/97
  u=a[:,j].copy();a[:,j]=u*t+a[:,-1-j]*(1-t);a[:,-1-j]=u*(1-t)+a[:,-1-j]*t
 for pole in (a[:160],a[:-161:-1]):
  t=np.linspace(0,1,160)[:,None,None];pole[:]=pole*t+(1-t)*pole.mean(axis=1,keepdims=True)
 im=cv.resize(np.clip(a,0,255).astype('uint8'),(4096,2048),interpolation=cv.INTER_AREA)[:,:,::-1]
 target=Path('art') if guide else Path('art/trace')
 target.mkdir(exist_ok=True)
 cv.imwrite(str(target/f'{i}.webp'),im,[cv.IMWRITE_WEBP_QUALITY,86 if guide else 81])
 pitch=-.044 if guide else -.12
 y,x=np.mgrid[0:576,:1024].astype('f')
 x=(x-512)/586;y=(288-y)/586
 u=cos(pitch)-sin(pitch)*y;v=sin(pitch)+cos(pitch)*y
 mx=(.5+np.arctan2(x,u)/(np.pi*2))*4096;my=(.5-np.arctan2(v,np.hypot(x,u))/np.pi)*2048
 front=cv.remap(im,mx.astype('f'),my.astype('f'),cv.INTER_LINEAR)
 if guide:cv.imwrite('art/view%d.webp'%i,front,[cv.IMWRITE_WEBP_QUALITY,86])
 cv.imwrite('work/illustrations/'+code+'.jpg',front)
if __name__=='__main__':
 for code in sys.argv[1:]:
  globals()[code]()
  save(code)
  print(code,flush=True)
