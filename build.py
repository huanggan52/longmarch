from pathlib import Path
import argparse,base64,hashlib,json
root=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument('--web',action='store_true',help='Build a static site with separately cached media')
web=parser.parse_args().web
out=root/('site' if web else 'release')
out.mkdir(exist_ok=True)
def data(name):
 raw=(root/'art'/name).read_bytes()
 if not raw:
  raise ValueError(f'Empty asset: {name}')
 if web:
  target=out/'art'/name
  target.parent.mkdir(parents=True,exist_ok=True)
  target.write_bytes(raw)
  return f'art/{name}?v={hashlib.sha256(raw).hexdigest()[:12]}'
 return 'data:'+('audio/mpeg' if name.endswith('mp3') else 'font/woff2' if name.endswith('woff2') else 'image/jpeg' if name.endswith('.jpg') else 'image/webp')+';base64,'+base64.b64encode(raw).decode()
def read(name):return (root/'src'/name).read_text()
css=read('atlas.css').replace('__terrain__',data('terrain.webp'))+'\n'+read('style.css').replace('__brush__',data('brush.woff2')).replace('__button__',data('button.webp')).replace('__cover__',data('cover.webp'))
assets={str(i):data('xiang.webp' if i==1 else f'{i}.webp') for i in range(12)}
assets['trace']=[data(f'trace/{i}.webp') for i in range(12)]
assets['prologue']=data('prologue.webp')
assets['preview']=[data('viewXiang.webp' if i==1 else f'view{i}.webp') for i in range(12)]
css+='\n'+read('field.css')
assets['audio']=[data(f'sound/{i}.mp3') for i in range(35)]
assets['folio']={p.stem:data('folio/'+p.name) for p in sorted((root/'art/folio').glob('*.mp3'))}
assets['score']={p.stem:data('score/'+p.name) for p in sorted((root/'art/score').glob('*.mp3'))}
assets['now']=[data(f'now{i}.webp') for i in [10,11,14,13]]
assets['terrain']=data('terrain.webp')
assets['bank']={p.stem:data('bank/'+p.name) for p in sorted((root/'art/bank').glob('*')) if p.suffix in {'.jpg','.webp'}}
assets['threelicense']=(root/'art/THREE-LICENSE.txt').read_text()
css+='\n'+read('living.css')
css+='\n'+read('chronicle.css')
assets.update({name:data(name+'.webp') for name in ('dawn','pass')})
assets['dialogue']=json.loads(read('dialogue.json'))
for i,lines in assets['dialogue'].items():
 for j,line in enumerate(lines):line.append(data(f'dialogue/{i}-{j}.mp3'))
css+='\n'+read('encounter.css')+'\n'+read('landscape.css')
assets['tour']=json.loads(read('tour.json'))
assets['brief']=json.loads(read('brief.json'))
assert len(assets['brief'])==len(assets['tour'])
assets['viewTalk']=json.loads(read('viewTalk.json'))
for i,lines in assets['viewTalk'].items():
 for j,line in enumerate(lines):line.append(data(f'dialogue/t{i}-{j}.mp3'))
assets['thumbs']={}
for row in assets['tour']:
 name=row[1]
 if isinstance(name,str):
  assets[name]=data(f'tour/{name}.webp')
  assets['thumbs'][name]=data(f'tour/pre-{name}.webp')
assets['guide']=[data(f'tour/story{i}.mp3') for i in range(len(assets['tour']))]
css+='\n'+read('tour.css')+'\n'+read('chishui.css').replace('__chishui__',data('chishui.webp'))
css+='\n'+read('feedback.css')+'\n'+read('screen.css').replace('__gateCover__',data('cover.webp'))+'\n'+read('progress.css')+'\n'+read('folio.css')
css+='\n'+read('journey.css')
assets['thread']={int(n):[t,data('thread/'+n+'.mp3')] for n,t in json.loads(read('thread.json')).items()}
assets['title']=data('title.webp')
assets['license']=(root/'art/OFL.txt').read_text()
code='\n'.join(read(f+'.js') for f in ['three.min','depth','voices','encounter','landscape','living','story','panorama','videos','atlas','field','trials','bank','crossing','chronicle','folio','tour','learning','screen','feedback','progress','demo','score','chishui','journey','app'])
code=code.replace("'__CROSSING_HTML__'",json.dumps(read('crossing.html')))
html=read('base.html').replace('/*CSS*/',css).replace('/*CODE*/',code).replace('/*ASSETS*/',json.dumps(assets))
if web:
 # Keep the same HTML payload for desktop and mobile without a second network request.
 (out/'app.webmanifest').write_text(read('app.webmanifest'))
 for size in (192,512):data(f'icon-{size}.png')
 html=html.replace('<!--MOBILE-->','<link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="'+data('icon-180.png')+'">')
 (out/"version.txt").write_text((root/"VERSION").read_text())
 (out/"game.html").write_text(html.replace("__VERSION__",(root/"VERSION").read_text().strip()))
 # Only phones defer the game. Use a template so dialogs and scripts cannot start before entry.
 html=html.replace('<body>',"""<body>
<script>
if(navigator.maxTouchPoints && (matchMedia('(pointer:coarse)').matches || /iPhone|Android|Mobile/i.test(navigator.userAgent)) && Math.min(screen.width,screen.height,innerWidth,innerHeight)<768){
 document.write('<template id="phoneGame">')
}
</script>""",1)
 html=html.rsplit('</body>',1)[0]
 html+='</template><script>'+read('phone.js').replace('__title__',assets['title'])+'\n</script></body></html>'
(out/'index.html').write_text(html.replace('__VERSION__',(root/'VERSION').read_text().strip()))
if web:
 feedback=read('feedback.js')
 styles=read('feedback.css')
 (out/'feedback.html').write_text(('''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>长征行记 · 反馈</title>
<style>body{background:#241510;color:#ffe9c2;text-align:center}dialog{background:#f8ebd1;border:0}.cta{background:#972718;color:white;border:0}'''+styles+'''</style><body>长征行记 · 反馈已结束，可关闭此页。<script>const gameWindow=window;'''+feedback+'''
askExit(()=>window.close())</script></body></html>''').replace('__VERSION__',(root/'VERSION').read_text().strip()))
