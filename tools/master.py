from pathlib import Path
import sys,wave,subprocess,numpy as np
def finish(p):
 k=p.stem.replace('-','/');f=Path('work/audio/master')/(k+'.mp3');f.parent.mkdir(parents=True,exist_ok=True)
 with wave.open(str(p)) as w:s=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype('f')/32768
 d=s//100
 rms=np.sqrt(np.mean(a[:len(a)//d*d].reshape(-1,d)**2,axis=1))
 v=np.flatnonzero(rms>max(.0015,np.quantile(rms,.91)*.032));parts=[]
 poem=k.startswith('sound/') and int(k[6:]) in (22,23,25,26,27,28,29,30,31)
 hold=k=='sound/20'
 pos=max(0,(v[0]-9)*d)
 for l,r in zip(v[:-1],v[1:]):
  gap=(r-l)/100
  limit=(.95 if hold else .64 if poem else .46) if gap>.62 else (.39 if poem else .32)
  if gap<limit+.06:continue
  left=int(l*d+s*limit*.51);right=int(r*d-s*limit*.49)
  fade=int(s*.017)
  a[left-fade:left]*=np.linspace(1,0,fade);a[right:right+fade]*=np.linspace(0,1,fade)
  parts.append(a[pos:left]);pos=right
 parts.append(a[pos:(v[-1]+18)*d]);b=np.concatenate(parts)
 filt='highpass=f=65,atempo=1.025,loudnorm=I=-17:LRA=9:TP=-2,apad=pad_dur=0.21'
 print(k,len(a)/s,round(len(b)/s,2),flush=True)
 subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(s),'-ac','1','-i','-','-af',filt,'-ar','24000','-b:a','80k',str(f)],input=b.tobytes(),check=True)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(max_workers=5) as ex:list(ex.map(finish,[Path(p) for p in sys.argv[1:]] or list(Path('work/audio/wav').glob('*.wav'))))
