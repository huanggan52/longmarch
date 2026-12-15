import sherpa_onnx as sh,numpy as np,subprocess,glob,sys
from pathlib import Path
r=sh.OfflineRecognizer.from_sense_voice(model='/tmp/lm-qwen/model.onnx',tokens='/tmp/lm-qwen/tokens.txt',num_threads=4,language='zh',use_itn=False)
for f in sorted(sys.argv[1:] or glob.glob('work/audio/edits/*/*.mp3')):
 a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-']),np.float32)
 s=r.create_stream();s.accept_waveform(16000,a);r.decode_stream(s)
 print('/'.join(f.split('/')[-2:]),round(len(a)/16000,2),s.result.text,flush=True)
