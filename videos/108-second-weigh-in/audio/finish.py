"""Rebuild Alex Story with the stressed vowel of the first 'lead' on the repeat."""
import soundfile as sf
import numpy as np
from pathlib import Path
import subprocess

folder=Path(__file__).parent
wav=folder/'voiceover.wav'
subprocess.run(['ffmpeg','-v','error','-y','-i',folder/'voiceover.raw.wav','-af','asetrate=52800,aresample=48000,atempo=0.845','-ac','1',wav],check=True)
x,r=sf.read(wav)
x*=min(.084/x.std(),.95/abs(x).max())
a,b=round(43.237*r),round(43.47*r)
take=x[round(40.083*r):round(40.313*r)]
import scipy.signal as sig
y=sig.resample(take,b-a)
y*=x[a:b].std()/y.std()
w=np.minimum(1,np.hanning(2*len(y))[::2]*10)
x[a:b]+=w*(y-x[a:b])
sf.write(wav,x,r,subtype='PCM_16')

