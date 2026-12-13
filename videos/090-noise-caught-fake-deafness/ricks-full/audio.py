import json,wave,subprocess,re,math
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
s=24000
lines=json.load(open('lines.json'))
el=Path('bright.mp3').exists()
words=[];times=[]
def save(name,a):
 with wave.open(name+'.wav','wb') as w:
  w.setparams((1,2,s,0,'NONE','NONE'))
  w.writeframes((np.clip(a,-1,1)*32500).astype('<i2').tobytes())
if el:
 a=json.load(open('alignment.json',encoding='utf-8-sig'))
 src=''.join(a['characters'])
 w=[(a['character_start_times_seconds'][m.start()],m.group()) for m in re.finditer(r'\S+',src)]
 k=0
 for line in lines:
  times.append(w[k][0]); k+=len(line.split())
 words=w
 v=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i','bright.mp3','-f','f32le','-ac','1','-ar',str(s),'-']),'<f4')
else:
 clips=np.load('scratch.npz')
 v=np.zeros(1200)
 for i,line in enumerate(lines):
  x=clips['arr_'+str(i)].astype(float)
  times.append(len(v)/s)
  x*=.112/x.std()
  x[:100]*=np.linspace(0,1,100);x[-140:]*=np.linspace(1,0,140)
  v=np.r_[v,x,np.zeros(3800 if i in (0,6,11,13,20,23,29) else 1700)]
frames=math.ceil(len(v)/800)+9
v=np.pad(v,(0,frames*800-len(v)))
v=sosfilt(butter(2,68,btype='highpass',fs=s,output='sos'),v)
v=v*.109/v.std()
save('voice',v)
keys=[0,3.276,8.015,10.177,11.275,12.963,16.739,18.332,20.665,22.533,23.727,26.322,27.381,28.64,30,31.6,33,35,36.6,38,39,40,41.3,42,43.6,44.6,48,51.4,54.9,56.4,59.1,62,64]
times.append(frames/30)
Path('timing.json').write_text(json.dumps(dict(frames=frames,fps=30,real=times,keys=keys)))
print(frames,frames/30,flush=True)
rng=np.random.default_rng(90)
def at(t):return np.interp(t,keys,times)
def tone(t,d,f,g,tail=None,noise=0,decay=4,attack=.008):
 i=int(t*s);u=np.arange(min(int(d*s),len(v)-i))/s
 p=f*u+((tail or f)-f)*u*u/(2*d)
 n=sosfilt(butter(2,2200,fs=s,output='sos'),rng.normal(size=len(u)))
 z=(np.sin(6.283*p)+.22*np.sin(12.566*p)+noise*n)*g
 v[i:i+len(u)]+=z*np.exp(-decay*u/d)*np.minimum(1,u/attack)*np.minimum(1,(d-u)*38)
for a,b in [(.68,3),(14.06,16.32),(18.8,20.86),(35.84,38.63),(63.18,63.98)]:
 t=at(a);d=at(b)-t
 tone(t,.1,840,.109,95,2);tone(t,d,83,.029,112,3,.18,.074);tone(t,d,192,.009,218,1,.18,.06);tone(t+d,.128,310,.079,73,2)
for i in [1,2,4,6,10,14,24,27,30]:
 tone(times[i]-.17,.285,285,.013,58,6,1.6,.085)
for t in [10.37,17.25,26.65,42.58,44.17,49.48,56.8,60.29]:
 tone(at(t),.46,950,.039,958);tone(at(t)+.088,.32,1425,.023)
for t in [30.1,30.8,31.1,39.96,42.3]:
 tone(at(t),.24,0,.026,noise=4,attack=.053)
for j in range(int(len(v)/s*4)):
 t=j*.25
 if t>len(v)/s-.65:break
 chord=[[147,220,294,349],[116.54,175,233,294],[130.81,196,262,330],[110,165,220,277]][j//8%4]
 if j%4==0:tone(t,.47,chord[0]*.5,.021,decay=3)
 if j%8 in (0,3,6) and t<times[30]:tone(t,.38,chord[[1,3,2][[0,3,6].index(j%8)]],.010,decay=4)
save('mix',np.tanh(v*1.25))
if not el:
 from faster_whisper import WhisperModel
 m=WhisperModel('tiny.en',device='cpu',compute_type='int8',local_files_only=True)
 rec=[w for seg in m.transcribe('voice.wav',word_timestamps=True,initial_prompt='Étienne Lombard. Robert Bárány.')[0] for w in seg.words]
 import difflib
 clean=lambda x:re.sub(r'\W','',x.lower())
 for i,line in enumerate(lines):
  tokens=line.split();ws=[w for w in rec if times[i]-.04<=w.start<times[i+1]-.04]
  marks={0:times[i],len(tokens):times[i+1]-.055}
  for l,r,n in difflib.SequenceMatcher(None,list(map(clean,tokens)),[clean(w.word) for w in ws]).get_matching_blocks():
   for j in range(n):
    if l+j: marks[l+j]=ws[r+j].start
  idx=sorted(marks)
  for j,token in enumerate(tokens):
   words.append((np.interp(j,idx,[marks[k] for k in idx]),token))
Path('words.json').write_text(json.dumps(words))
