"""Offline production only. Route and character audio are packaged as MP3."""
import sys,re,json,time,subprocess,os
from pathlib import Path
import torch,numpy as np
from qwen_tts import Qwen3TTSModel
import soundfile as sf
def normal(s):
 for yr in ('1934','1935','1936'):s=s.replace(yr,yr.translate(str.maketrans('0123456789','零一二三四五六七八九')))
 def f(m):
  n=int(m.group());a='零一二三四五六七八九'
  return a[n] if n<10 else (a[n//10] if n>=20 else '')+'十'+(a[n%10] if n%10 else '')
 s=re.sub(r'\d+',f,s)
 for a,b in [('长征','常征'),('宁都','宁嘟'),('于都','于嘟'),('新圩','新须'),('声咽','声夜'),('长缨','常缨'),('胡长保','胡常保'),('懋功','茂功'),('长城','常城'),('锷未残','鄂未残'),('皎平渡','皎平渡'),('长空','常空'),('摄氏','摄氏')]:s=s.replace(a,b)
 return s
def texts():
 for i,s in enumerate(re.findall("'([^']+)'",Path('src/voices.js').read_text())):
  yield f'sound/{i}',('Ryan' if i<=17 or i==20 else 'Uncle_Fu'),normal(s)
 for i,row in enumerate(json.loads(Path('src/tour.json').read_text())):
  yield f'tour/story{i}','Uncle_Fu',normal(row[5])
 # Read the on-screen script so a new recording uses the same captions.
 plate_source=Path('src/folio.js').read_text().split('const folioScenes=')[0]
 script='const mainSource="",xiangSources=[];'+plate_source+';console.log(JSON.stringify(folios))'
 for name,plate in json.loads(subprocess.check_output(['node','-e',script])).items():
  for n,(label,_,copy,*rest) in enumerate(plate['stops']):
   prefix='二月'+label+'。' if name=='pass' else ''
   yield f'folio/{name}{n}','Uncle_Fu',normal(prefix+copy)
out=Path('work/audio/wav')
def mp3(k,a,s):
 target=Path('work/audio/edits')/(k+'.mp3')
 target.parent.mkdir(parents=True,exist_ok=True)
 subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(s),'-ac','1','-i','-','-af','highpass=f=62,loudnorm=I=-17:LRA=9:TP=-2,apad=pad_dur=0.24','-ar','24000','-b:a','80k',str(target)],input=np.array(a,'f').tobytes(),check=True)
if __name__=='__main__':
 torch.manual_seed(int(os.environ.get('SEED',1934)))
 m=Qwen3TTSModel.from_pretrained(os.environ.get('LM_MODEL','/tmp/lm-qwen/model'),device_map='cuda:0',dtype=torch.bfloat16,attn_implementation='sdpa')
 rows=sorted((row for row in texts() if not sys.argv[1:] or row[0] in sys.argv[1:]),key=lambda x:len(x[-1]))
 out.mkdir(exist_ok=True,parents=True)
 batch=int(os.environ.get('PACK',15))
 for i in range(0,len(rows),batch):
  start=time.time();g=rows[i:i+batch]
  print('batch',i,len(g),flush=True)
  a,s=m.generate_custom_voice(text=[u[2] for u in g],language='Chinese',speaker=[u[1] for u in g],max_new_tokens=int(len(g[-1][2])*5.6+85),temperature=.72,subtalker_temperature=.69,top_k=32,non_streaming_mode=True)
  for (k,_,text),x in zip(g,a):
   print(k,len(text),round(len(x)/s,2),round(len(text)*s/len(x),2),flush=True)
   sf.write(out/(k.replace('/','-')+'.wav'),x,s)
   mp3(k,x,s)
  print('seconds',time.time()-start,flush=True)
