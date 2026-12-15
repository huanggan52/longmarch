# Natural Earth shaded relief and river centerlines, public domain
import shapefile,cv2,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
bounds=[98,23,118,39]
img=Image.open('work/maps/SR_HR.tif')
s=np.array(img.crop(((180+98)*60,51*60,298*60,67*60)).convert('L'),dtype='float32')
print(img.size,np.percentile(s,[0,25,50,75,100]))
s=cv2.resize(s,(1920,1800),interpolation=cv2.INTER_CUBIC)
m=cv2.GaussianBlur(s,(0,0),12)
a=np.random.default_rng(26)
noise=cv2.resize(a.standard_normal((45,52)),(1920,1800),interpolation=cv2.INTER_CUBIC)
v=1.12*(s-m)+.66*(m-195)+noise*3+a.standard_normal(s.shape)*3
img=np.clip(np.array([238,219,177])+v[...,None]*[.87,.94,.76],0,255).astype('uint8')
r=shapefile.Reader('work/maps/rivers/ne_10m_rivers_lake_centerlines')
for x in r.iterShapeRecords(bbox=bounds):
 p=np.array(x.shape.points)
 xy=np.int32((p-[98,39])*[96,-112.5])
 for start,end in zip(x.shape.parts,list(x.shape.parts[1:])+[len(xy)]):
  cv2.polylines(img,[xy[start:end]],False,(117,148,147) if x.record.scalerank<6 else (159,173,158),4 if x.record.scalerank<6 else 2,cv2.LINE_AA)
cv2.imwrite('art/terrain.webp',img[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,87])
