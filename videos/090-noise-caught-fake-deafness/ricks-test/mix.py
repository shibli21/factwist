import numpy as np, json,wave
from pathlib import Path
s=24000
lines=json.load(open('lines.json'))
a=np.load('lines.npz')
v=np.zeros(s*32)
start=1440
times=[]
for i,k in enumerate(a):
 x=a[k]
 times.append(round(start/s,3))
 v[start:start+len(x)]=x*.105/np.std(x)
 start+=len(x)+(480 if i!=11 else 4900)
v=v[:30*s]; print(times,start/s,flush=True)
def write(name,x):
 with wave.open(name+'.wav','wb') as w:
  w.setparams((1,2,s,0,'NONE','NONE'))
  w.writeframes((np.tanh(x)*31000).astype('<i2').tobytes())
write('voice',v)
Path('times.json').write_text(json.dumps(times))
rng=np.random.default_rng(19)
from scipy.signal import butter,sosfilt
def fx(t,d,f,g,end=None,noise=0,decay=3):
 i=int(t*s);u=np.arange(int(d*s))/s
 p=f*u+((end or f)-f)*u*u/(2*d)
 n=sosfilt(butter(2,1800,fs=s,output='sos'),rng.normal(size=len(u)))
 z=(np.sin(6.283*p)+.28*np.sin(12.566*p)+noise*n)*g
 v[i:i+len(u)]+=z*np.exp(-decay*u/d)*np.minimum(1,u*150)*np.minimum(1,(d-u)*40)
for t,d in [(.88,2.15),(times[5]+1.15,2.22),(times[7]+.64,times[8]-times[7]-.13)]:
 fx(t,.1,920,.18,110,2)
 fx(t,d,92,.039,148,3,.2)
 fx(t,d,191,.018,210,1,.3)
 fx(t+d,.18,280,.13,70,2)
for i in (1,2,4,5,6,10,12):
 fx(times[i]-.15,.29,235,.022,64,5,1.6)
for i in (3,6,9,11):
 fx(times[i]+.18,.43,760,.054,785)
 fx(times[i]+.26,.35,1140,.03)
for j in range(60):
 f=[146.83,174.61,196,220,146.83,130.81,110,123.47][j%8]
 fx(j*.5,.32,f,.024,decay=5)
 fx(j*.5+.25,.12,f*[3,4,2,4][j%4],.013,decay=5)
write('mix',v)
from faster_whisper import WhisperModel
m=WhisperModel('base.en',device='cpu',compute_type='int8',local_files_only=True)
words=[(w.start,w.word.strip()) for seg in m.transcribe('voice.wav',word_timestamps=True,initial_prompt='Étienne Lombard. Robert Bárány.')[0] for w in seg.words]
print(words)
Path('words.json').write_text(json.dumps(words))


