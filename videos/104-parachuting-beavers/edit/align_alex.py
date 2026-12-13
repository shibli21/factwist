"""Map the synthesized speech boundaries through Alex B's pitch and tempo processing."""
import json,re,math
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly,correlate
base=Path(__file__).resolve().parents[1]
def read(name): return json.loads((base/name).read_text(encoding='utf8'))
def save(path,obj): (base/path).write_text(json.dumps(obj,indent=1)+'\n',encoding='utf8')
a=read('edit/alex-take.json')['alignment']
script=(base/'voiceover.txt').read_text(encoding='utf8')
assert ''.join(a['characters']).split()==script.split()
raw,r=sf.read(base/'audio/voiceover.raw.wav')
x,sr=sf.read(base/'audio/voiceover.wav')
assert r==sr==48000
# Search for the actual position of short stretches of speech in the processed signal.
f=12000
y=resample_poly(x,1,4)
src=resample_poly(raw,5,22)
pairs=[]
for j in range(0,len(src)-300,540):
    p=src[j:j+300]
    if p.std()<.03:continue
    k=round(j/.845)
    start=max(0,k-680)
    out=y[start:k+980]
    if len(out)<300:continue
    e=np.cumsum(np.r_[0.,out**2])
    similarity=correlate(out,p,mode='valid')/np.sqrt((e[300:]-e[:-300])*(p@p)+1e-12)
    win=similarity.argmax()
    if similarity[win]>.88:pairs.append(((j+150)/f/.845,(start+win+150)/f))
u,v=np.array(pairs).T
offset=v-u
print('Matches',len(u),'local offsets (ms)',np.percentile(offset,[5,50,95])*1000)
def adjusted(t):
    at=t/.9295
    close=offset[np.abs(u-at)<.24]
    return round(max(0,at+(float(np.median(close)) if len(close) else 0)),3)
words=[]
for m in re.finditer(r'\S+',''.join(a['characters'])):
    words.append(dict(w=m.group(),s=adjusted(a['character_start_times_seconds'][m.start()]),e=adjusted(a['character_end_times_seconds'][m.end()-1])))
words[0]['s']=0.
for p,q in zip(words,words[1:]):p['e']=min(p['e'],q['s'])
words[-1]['e']=round(np.flatnonzero(np.abs(x)>.014)[-1]/sr+.025,3)
assert len(words)==221 and all(w['s']<w['e'] for w in words)
sentences=[];i=0
for line in script.splitlines():
    if not line.strip():continue
    j=i+len(line.split())
    sentences.append(dict(text=line,start=words[i]['s'],end=words[j-1]['e']))
    i=j
save('sentence_times.json',dict(words=words,sentences=sentences))
names='attach throw safe yard dams move problem roads horse hate beavers loss elmo chutes once idea chew until instead fall tension touch ground loose pop count test used climb shove landInBox flood stamp crunch slack jump returnBox blink'.split()
indices=[11,17,23,29,39,45,56,62,66,76,80,84,91,97,107,119,130,138,149,161,165,174,180,182,188,190,198,204,213,4,6,42,104,134,184,215,219,220]
C={key:round(words[idx]['s']*30)/30 for key,idx in zip(names,indices,strict=True)}
frames=math.ceil((words[-1]['e']+.32)*30)
C['end']=frames/30
save('timing.json',dict(fps=30,frames=frames,W={w['w'].strip('.,?').lower():w['s'] for w in words},CUT=C,tail=.32))
print(frames, {k:round(t,3) for k,t in C.items()})

