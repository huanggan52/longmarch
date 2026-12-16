"""Regenerate only guide, chronicle and diagram narration. Run from repo root."""
import ast, json, re, subprocess, sys
from pathlib import Path
import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

def scripts():
    brief=json.loads(Path('src/brief.json').read_text())
    for i,text in enumerate(brief):
        yield f'tour/story{i}',text
    for i,text in enumerate(ast.literal_eval(Path('src/voices.js').read_text().split('=',1)[1])):
        if i>=18:
            yield f'sound/{i}',text
    for name,body in re.findall(r' (\w+):\{[^{}]*?stops:\[(.*?)\],sources:',Path('src/folio.js').read_text(),re.S):
        for i,(_,_,text,*rest) in enumerate(ast.literal_eval('['+body+']')):
            yield f'folio/{name}{i}',text

if __name__=='__main__':
    out=Path(sys.argv[2])
    out.mkdir(exist_ok=True,parents=True)
    jobs=sorted(scripts(),key=lambda pair:len(pair[1]))
    assert len(jobs)==58
    torch.manual_seed(391)
    m=Qwen3TTSModel.from_pretrained(sys.argv[1],device_map='cuda:0',dtype=torch.bfloat16,attn_implementation='sdpa')
    for start in range(0,len(jobs),20):
        batch=jobs[start:start+20]
        limit=round(len(batch[-1][1])*4.7+36)
        audio,s=m.generate_custom_voice(text=[t for _,t in batch],language='Chinese',speaker='Uncle_Fu',
            temperature=.55,subtalker_temperature=.65,max_new_tokens=limit)
        for (name,text),x in zip(batch,audio):
            path=out/(name+'.wav')
            path.parent.mkdir(parents=True,exist_ok=True)
            idx=np.where(abs(x)>.009)[0]
            if not len(idx):continue
            print(name,len(text),round(len(x)/s,2),limit,flush=True)
            sf.write(path,x[max(0,idx[0]-2400):idx[-1]+4400],s)
