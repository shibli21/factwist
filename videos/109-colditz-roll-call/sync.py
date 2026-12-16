from pathlib import Path
import json,sys
v=Path(__file__).parent
sys.path.insert(0,str(v.parents[1]/'engine/tools'))
from captions import align
p=v/'timing.json'
d=json.loads(p.read_text())
script=(v/'voiceover.txt').read_text(encoding='utf8').split()
data=json.loads((v/'sentence_times.json').read_text())
a=[(s,e) for w,s,e in align(script,data['words'])]
W={w:round(a[i][0],3) for w,i in zip("vanish ball middle max stays year castle kick poles men time strain lid loose ten down one two wait dark guard count yard ask zero remember cap good head plaster only who coat moritz also found pair swiss spain england".split(),[2,5,12,14,16,22,27,29,36,38,47,52,56,65,68,74,76,78,82,85,89,91,97,98,103,104,108,112,117,126,129,136,141,146,147,152,156,162,164,169])}
C={'open':0,**{k:round((a[i][0]+a[i-1][1])/2,3) for k,i in zip('portrait field match hurry iron clock pit parade judge trick double catch route'.split(),[7,18,29,37,48,66,74,86,98,104,127,149,156])},'end':d['frames']/30}
C['night']=22.89
d.update(W=W,CUT=C)
p.write_text(json.dumps(d,indent=2))
print(W,C)
