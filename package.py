from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256
root=Path(__file__).resolve().parent
game=root/'release/index.html'
archive=root/'重走长征路-离线体验包.zip'
with ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=6) as z:
    z.write(game,'重走长征路.html')
    z.write(root/'作品说明.txt','作品说明.txt')
with ZipFile(archive) as z:
    assert z.testzip() is None and z.read('重走长征路.html')==game.read_bytes()
    print(z.namelist(),archive.stat().st_size,sha256(game.read_bytes()).hexdigest())
