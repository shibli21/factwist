"""Check delivery timing, captions, frame brightness and possible full-frame jumps."""
from pathlib import Path
import json,cv2,numpy as np,subprocess,re
root=Path(__file__).resolve().parents[1]
mp4=root/'out/final.mp4'
streams=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(mp4)]))['streams']
v,a=streams
assert (v['width'],v['height'],v['r_frame_rate'])==(1080,1920,'30/1')
assert abs(float(v['duration'])-float(a['duration']))<.034
print(v['codec_name'],v['width'],v['height'],v['nb_frames'],v['duration'],a['codec_name'],a['sample_rate'],a['duration'])
srt=(root/'out/captions.en.srt').read_text(encoding='utf8').strip().split('\n\n')
times=[s.splitlines()[1].split(' --> ') for s in srt]
assert all(x<y for x,y in times)
assert all(x[1]<=y[0] for x,y in zip(times,times[1:]))
text=(root/'voiceover.txt').read_text(encoding='utf8').strip()
assert ' '.join(s.splitlines()[2] for s in srt)==text
caps=root/'out/.build/captions.json'
if caps.exists():
 c=json.loads(caps.read_text(encoding='utf8'))['caps']
 assert ' '.join(i['text'] for i in c)==text
 print(len(c),'burned groups, shortest',round(min(i['e']-i['s'] for i in c),3))
print(len(times),'nonoverlapping SRT cues, exact text')
f=cv2.VideoCapture(str(mp4))
means=[]
cv2.setNumThreads(1)
while True:
 ok,frame=f.read()
 if not ok:break
 y=cv2.cvtColor(cv2.resize(frame,(135,240),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)
 means.append(y.mean())
assert len(means)==int(v['nb_frames'])
d=np.diff(means)
peak=np.minimum(abs(d[:-1]),abs(d[1:]))*(d[:-1]*d[1:]<0)
print('largest opposite consecutive changes in frame mean',round(peak.max(),2),'of 255 at frame',peak.argmax()+1)
print('full-frame brightness reversals above 10%',np.nonzero(peak>25.5)[0]+1)
print('frame mean range',round(min(means),2),round(max(means),2))

