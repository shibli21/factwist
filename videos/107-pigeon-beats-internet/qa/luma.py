"""Check the exported sequence for repeated pictures and abrupt whole-frame brightness changes."""
import numpy as np
import subprocess
from pathlib import Path
folder=Path(__file__).resolve().parent
raw=subprocess.check_output(['ffmpeg','-v','error','-i',folder.parent/'out/final.mp4','-vf','scale=108:192,format=gray','-f','rawvideo','-'])
frames=np.frombuffer(raw,dtype='uint8').reshape((-1,192,108))
assert len(frames)==1620
mean=frames.mean(axis=(1,2))
step=np.abs(np.diff(mean))
jump=np.abs(np.diff(mean,2))
dup=np.where((frames[1:]==frames[:-1]).all(axis=(1,2)))[0]
print('Decoded frames',len(frames),'adjacent duplicates',len(dup))
print('Largest mean brightness step on 0-255 scale', round(step.max(),2), 'at', step.argmax()+1)
print('Peak second difference',round(jump.max(),2),'at',jump.argmax()+1)
print('Largest changes around frames',sorted((np.argsort(jump)[-8:]+1).tolist()))

