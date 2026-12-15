from PIL import Image
for i in (0,4,6,8):
 im=Image.open(f'art/{i}.webp').crop((1680,808,3120,1618)).resize((1152,648))
 im.save(f'art/view{i}.webp',quality=87)
