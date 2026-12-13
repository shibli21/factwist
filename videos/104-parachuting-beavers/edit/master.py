"""Master a captioned picture from the project mixer. Keep AAC peaks below -1 dBTP."""
import subprocess,sys,re,json
from pathlib import Path
v=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(v.parent.parent/'engine/tools'))
import mix,mixlib
wav=mix.run(v,wav_only=True)
pic=Path(sys.argv[1]) if len(sys.argv)>1 else v/'out/final.mp4'
tmp=v/'out/.build/master.mp4'
for peak in [-3.2,-4.0,-4.8]:
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(pic),'-i',str(wav),'-map','0:v:0','-map','1:a:0','-c:v','copy','-af',mixlib.loudnorm_filter(wav,-14,peak),'-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',str(tmp)],check=True)
    r=subprocess.run(['ffmpeg','-nostats','-i',str(tmp),'-af','ebur128=peak=true','-f','null','-'],text=True,capture_output=True,check=True)
    tp=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',r.stderr)[-1])
    print('Peak',tp,'LUFS',mixlib._loudness(tmp))
    if tp<=-1: break
else: raise RuntimeError('Insufficient headroom')
frames=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',str(tmp)],text=True)
assert int(frames.strip().strip(','))==json.loads((v/'timing.json').read_text())['frames']
tmp.replace(v/'out/final.mp4')
