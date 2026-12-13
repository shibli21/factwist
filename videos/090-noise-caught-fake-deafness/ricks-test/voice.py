import sys,os,re,json,wave
from pathlib import Path
p=Path('../../../.tmp').resolve()
sys.path.insert(0,str(p/'voice090'))
import numpy as np
from kokoro_onnx import Kokoro
k=Kokoro(str(p/'voice090.onnx'),str(p/'voices090.bin'))
lines=re.split(r'(?<=\.) ',Path('speech.txt').read_text(encoding='utf8').strip())
parts=[]
for i,line in enumerate(lines):
 a,s=k.create(line.replace('1909','nineteen oh nine').replace('Étienne','Etienne').replace('Bárány','Barahny'),voice='am_fenrir' if i<12 else 'am_puck',speed=1.15,lang='en-us')
 nz=np.flatnonzero(abs(a)>.008)
 a=a[max(0,nz[0]-550):nz[-1]+900]
 parts.append(np.r_[a,np.zeros(1800)])
 print(i,line,len(a)/s,flush=True)
np.savez('lines.npz',*parts)
print(sum(map(len,parts))/s)
Path('lines.json').write_text(json.dumps(lines))
