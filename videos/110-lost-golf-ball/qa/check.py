from pathlib import Path
import cv2, numpy as np,json,re
root=Path(__file__).resolve().parents[1]
out=root/'out'
qa=root/'qa'
c=json.loads((out/'.build/captions.json').read_text())['caps']
text=(root/'voiceover.txt').read_text(encoding='utf8').split()
assert ' '.join(x['text'] for x in c).split()==text
srt=(out/'captions.en.srt').read_text(encoding='utf-8-sig').strip().split('\n\n')
assert ' '.join(' '.join(x.splitlines()[2:]) for x in srt).split()==text
assert all(l['e']<=r['s']+.00001 for l,r in zip(c,c[1:]))
print(len(text),'words',len(c),'groups',len(srt),'cues')
v=cv2.VideoCapture(str(out/'final.mp4'))
N=int(v.get(cv2.CAP_PROP_FRAME_COUNT))
assert N==1394
samples=[0,39,83,102,138,167,193,229,255,309,338,384,426,441,495,522,550,578,589,611,655,708,740,774,820,853,887,903,963,1012,1048,1064,1108,1164,1187,1203,1229,1255,1283,1310,1340,1393]
starts=json.loads((qa/'continuity.json').read_text())['firstClearFrames']
wanted=set(samples+starts)
frames={}
prev=None
diff=[]
lum=[]
for i in range(N):
 ok,a=v.read()
 assert ok,i
 if i in wanted:frames[i]=cv2.resize(a,(180,320),interpolation=cv2.INTER_AREA)
 gray=cv2.cvtColor(cv2.resize(a,(144,256)),cv2.COLOR_BGR2GRAY)
 lum.append(gray.mean())
 if prev is not None:diff.append(cv2.absdiff(gray,prev).mean())
 prev=gray
print('dimmest',min(lum),'largest brightness shift',abs(np.diff(lum)).max(),'longest still in frames',max(map(len,''.join('1' if x<.3 else '0' for x in diff).split('0'))))
for name,ids,n in [('review',samples,7),('joins',starts+[1393],6)]:
 cv2.imwrite(str(qa/(name+'.jpg')),np.vstack([np.hstack([frames[k] for k in ids[j:j+n]]) for j in range(0,len(ids),n)]))


