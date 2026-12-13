from pathlib import Path
import json,sys,re
p=Path('../../../.tmp').resolve()
sys.path.insert(0,str(p/'voice090'))
from kokoro_onnx import Kokoro
import numpy as np
k=Kokoro(str(p/'voice090.onnx'),str(p/'voices090.bin'))
lines=re.split(r'(?<=[.]) |(?<=[.]" )|(?="I heard)|(?<=nothing,") ',Path('story.txt').read_text(encoding='utf8').strip())
lines=[l.strip() for l in lines if l.strip()]
Path('lines.json').write_text(json.dumps(lines))
parts=[]
for i,l in enumerate(lines):
 v='am_michael' if i in [12,13] or 'I heard' in l else 'bm_george' if 'Read it' in l else 'am_eric'
 a,s=k.create(l.replace('1909','nineteen oh nine').replace('Étienne','Etienne').replace('Bárány','Barahny'),voice=v,speed=1.04 if v!='am_eric' else 1.105,lang='en-us')
 ix=np.flatnonzero(abs(a)>.006)
 a=a[max(ix[0]-800,0):ix[-1]+1100]
 parts.append(a)
 print(i,l,round(len(a)/s,2),flush=True)
np.savez('scratch.npz',*parts)
