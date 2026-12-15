from PIL import Image,ImageDraw,ImageFont
import numpy as np,cv2
np.random.seed(5)
im=Image.new('L',(2550,730))
for i,(s,deg,x,y) in enumerate([(475,-6,5,114),(500,2,413,113),(624,5,832,30),(521,3,1390,113),(496,8,1857,125)]):
 glyph=Image.new('L',(800,800));d=ImageDraw.Draw(glyph)
 d.text((400,400),'重走长征路'[i],255,anchor='mm',font=ImageFont.truetype('tools/brush.ttf',s),stroke_width=2)
 glyph=glyph.rotate(deg,resample=Image.Resampling.BICUBIC)
 glyph=glyph.crop(glyph.getbbox())
 im.paste(255,(x,y,x+glyph.width,y+glyph.height),glyph)
im=im.crop(im.getbbox())
a=np.array(im);h,w=a.shape
def noise(i,j):return cv2.resize(np.random.randn(h//j,w//i),(w,h),interpolation=cv2.INTER_CUBIC)
yy,xx=np.mgrid[0:h,0:w]
a=cv2.remap(a,(xx+noise(14,14)*2+noise(2,2)*1.5).astype('f'),(yy+noise(11,11)*2+noise(4,4)*1.3).astype('f'),cv2.INTER_LINEAR)
mask=np.clip(a.astype(float)-np.maximum(0,noise(14,2)*.8+noise(3,3)*.7+noise(2,1)*.43-1.5)*148,0,255)
out=Image.new('RGBA',im.size,'#fff3d8');out.putalpha(Image.fromarray(mask.astype('uint8')));out.save('art/title.webp',lossless=True)
im=Image.new('L',(840,210));d=ImageDraw.Draw(im)
for i in range(160):
 y=np.random.randint(9,194)
 d.line([(np.random.randint(9,80),y),(np.random.randint(761,836),y+np.random.randint(-14,3))],255,np.random.randint(2,8))
d.polygon([(40,16),(821,7),(793,183),(35,194)],255)
w,h=im.size
im=Image.fromarray(np.clip(np.array(im)-np.maximum(0,noise(6,1)+noise(3,3)-2)*71,0,255).astype('uint8'))
out=Image.new('RGBA',im.size,'white');out.putalpha(im);out.save('art/button.webp',lossless=True)
