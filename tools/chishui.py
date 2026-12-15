"""Local relief for the historical schematic. Use the same Natural Earth raster as terrain.py."""
from PIL import Image,ImageFilter,ImageOps
import numpy as np
Image.MAX_IMAGE_PIXELS=None
im=Image.open('work/maps/SR_HR.tif')
rect=tuple(round(x*60) for x in (284.6,61.25,287.6,62.8))
a=im.crop(rect).convert('L').resize((1360,860),Image.Resampling.BICUBIC)
d=np.asarray(a,dtype=float)-np.asarray(a.filter(ImageFilter.GaussianBlur(18)))
v=np.random.default_rng(1935).normal(0,4,d.shape)+d*1.35+190
ImageOps.colorize(Image.fromarray(np.clip(v,0,255).astype('uint8')),'#96704a','#fff0ca').save('art/chishui.webp',quality=82)
