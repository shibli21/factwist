import sys,subprocess
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root.parent.parent/'engine/tools'))
import mix,mixlib
m=mix.cue_scope(root)
exec((root/'sounds.py').read_text(),m)
x=m['m']
p=root/'edit/options'
for name,src,filt in [('A-Liam',root/'edit/liam/voiceover.wav','anull'),('B-Alex',p/'C-Alex-raw.mp3','asetrate=48510,aresample=48000,atempo=0.845'),('C-Valf',p/'B-Valf-raw.mp3','atempo=1.125')]:
    y=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(src),'-af',filt,'-ac','1','-ar','48000','-f','f32le','-']),dtype=np.float32)[:420480].copy()
    y*=.084/np.std(y)
    a=x.buf[:420480].copy()
    a[:len(y)]+=y
    a[-1920:]*=np.linspace(1,0,1920)
    f=p/'temp.wav'
    mixlib.write_wav(f,a)
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(f),'-af',mixlib.loudnorm_filter(f),'-b:a','192k',str(p/(name+'.mp3'))],check=True)
    f.unlink()
x.finish(wav_only=True)
