from pathlib import Path
Path('work/rooms').mkdir(parents=True,exist_ok=True)
import numpy as np, cv2, random, sys
from PIL import Image,ImageDraw,ImageFont
random.seed(4)
f='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
p=Image.new('RGB',(800,1120),'#cdb78c');d=ImageDraw.Draw(p)
d.rectangle((24,26,776,1088),outline='#403834',width=3)
d.text((595,43),'報\n紙',fill='#302826',font=ImageFont.truetype(f,72,index=2))
d.text((69,55),'行　軍　閱　報',fill='#43342a',font=ImageFont.truetype(f,54,index=2))
d.text((91,146),'教學示意　非原件',fill='#59352a',font=ImageFont.truetype(f,30,index=2))
for y,h in [(232,352),(600,475)]:
 d.line((26,y-5,775,y-5),fill='#4c3633',width=3)
 for x in range(40,754,24):
  if x<320 and y>500:continue
  for i in range(y,y+h,19):
   if random.random()<.07:continue
   for k in range(5):
    a,b=random.randrange(14),random.randrange(14)
    d.line((x+a,i+b,x+random.randrange(16),i+random.randrange(16)),fill='#493d36',width=2)
d.text((67,660),'陝\n北',fill='#3d3029',font=ImageFont.truetype(f,152,index=2))
p.save('work/rooms/news.png')
w=1080;h=800
img=np.zeros((h,w,3),np.uint8)+np.uint8([143,191,213])
a=np.zeros((h,w))
for k in [4,8,16,32,64]:
 a+=cv2.resize(np.random.default_rng(k).standard_normal((k,k)),(w,h),interpolation=cv2.INTER_CUBIC)/k**.92
for z in np.arange(-.5,.76,.023):
 shapes,_=cv2.findContours(np.uint8(a>z),cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE)
 cv2.drawContours(img,shapes,-1,(86,122,150),1)
for i in range(20):cv2.line(img,(0,48*i),(w,48*i),(111,156,184))
for i in range(24):cv2.line(img,(48*i,0),(48*i,h),(111,156,184))
for x,y,col in [(0,580,(141,99,57)),(200,170,(42,43,147))]:
 pts=[(x,y)]
 while x<=w:
  x+=random.randrange(12,55);y+=random.randrange(-45,45)
  pts.append((x,y))
  if random.random()<.3:cv2.circle(img,(x,y),9,col,3)
 cv2.polylines(img,[np.int32(pts)],False,col,4,cv2.LINE_AA)
cv2.imwrite('work/rooms/chart.png',np.uint8(img))
