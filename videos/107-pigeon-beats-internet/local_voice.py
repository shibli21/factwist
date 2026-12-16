"""Build the 107 take with the existing offline Kokoro installation."""
from pathlib import Path
import sys, re, subprocess, json
p=Path(__file__).resolve().parent
lib=p.parents[1]/'.tmp'
sys.path.insert(0,str(lib/'voice090'))
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
tts=Kokoro(str(lib/'voice090.onnx'),str(lib/'voices090.bin'))
style=.73*tts.get_voice_style('am_puck')+.27*tts.get_voice_style('am_michael')
clips=[]
for i,line in enumerate(re.findall('[^.]+[.]',(p/'voiceover.txt').read_text())):
    x,sr=tts.create(line.strip(),voice=style,speed={5:.94,11:1,15:.84,17:.98}.get(i,1.055),lang='en-us')
    voiced=np.where(abs(x)>.008)[0]
    x=x[max(0,voiced[0]-600):voiced[-1]+1350]
    x=x*.105/max(.001,x.std())
    clips.append(x)
    print(i,round(len(x)/sr,2),line,flush=True)
gaps=[.125,.12,.22,.23,.28,.24,.14,.18,.17,.18,.28,.22,.14,.16,.61,.4,.18,.01]
factor=sum(map(len,clips))/sr/(53.7-sum(gaps))
y=np.concatenate([np.r_[x,np.zeros(round(sr*d*factor))] for x,d in zip(clips,gaps)])
out=p/'audio'
out.mkdir(exist_ok=True)
sf.write(out/'local.wav',np.tanh(y),sr)
print('Tempo',factor)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',out/'local.wav','-af',f'asetrate={round(sr*1.055)},aresample=48000,atempo={factor/1.055}',out/'voiceover.raw.wav'],check=True)
(out/'voiceover.preset.json').write_text(json.dumps(dict(name='kokoro_local',preset=dict(provider='as-recorded',voice='73% am_puck + 27% am_michael'))))

