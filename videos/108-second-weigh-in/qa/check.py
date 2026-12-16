import json,subprocess,re
from pathlib import Path
d=Path(__file__).resolve().parents[1]
video=d/'out/final.mp4'
data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,duration,nb_frames,width,height,r_frame_rate,sample_rate,channels,start_time','-of','json',video]))
data['bytes']=video.stat().st_size
words=(d/'voiceover.txt').read_text(encoding='utf8').split()
burn=json.loads((d/'out/.build/captions.json').read_text(encoding='utf8'))['caps']
srt=(d/'out/captions.en.srt').read_text(encoding='utf8').strip().split('\n\n')
assert words==' '.join(b['text'] for b in burn).split()==' '.join(b.splitlines()[-1] for b in srt).split()
def stamp(s):
    h,m,t=s.replace(',','.').split(':')
    return int(h)*3600+int(m)*60+float(t)
for name,intervals in [('burn',[(b['s'],b['e']) for b in burn]),('srt',[[stamp(x) for x in b.splitlines()[1].split(' --> ')] for b in srt])]:
    assert all(0<=a<b<=54.1 and (i==0 or intervals[i-1][1]<=a) for i,(a,b) in enumerate(intervals))
    data[name]=[len(intervals),round(min(b-a for a,b in intervals)*30)]
print(json.dumps(data,indent=2))
(d/'qa/export.json').write_text(json.dumps(data,indent=2))

