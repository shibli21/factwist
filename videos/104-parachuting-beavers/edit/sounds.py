import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt
C=CUT
m.music(MUSIC,[(0,-17),(12,-16),(19,-14),(24.7,-21),(27,-16),(39,-13),(41.8,-18),(50,-20),(52,-14),(58,-17),(60.4,-24),(62.3,-17),(LENGTH,-38)],note="Decisions by Kevin MacLeod, CC BY 4.0")
t=np.arange(48000*10)/48000
noise=np.random.default_rng(104).normal(size=t.shape)
wind=sosfilt(butter(3,[100,850],fs=48000,btype='bandpass',output='sos'),noise)*(.65+.22*np.sin(t*7)+.11*np.sin(t*14))
phase=2*np.pi*(41*t+.4*np.sin(t*5))
for name,x in [('wind',wind),('engine',wind+.13*np.sin(phase)+.11*np.sin(phase*2)+.046*np.sin(phase*4))]:
    sf.write(m.sfx/(name+'.wav'),x,48000)
for name,a,b in [('engine',0,6.5),('wind',5,8.88),('wind',39.9,41.95),('wind',45,50.4),('engine',52.6,56.4)]:
    m.place(m.sfx/(name+'.wav'),a,-23,fade_in=.12,fade_out=.31,length=b-a)
for a,b in [(8.8,26.5),(42,45),(50,62.93)]:
    m.place(BIRDS,a,-25,fade_in=.29,fade_out=.35,length=b-a,loop=True)
m.place(WATER/'loop_water_01.ogg',8.8,-21,length=4.7,fade_out=.3,loop=True)
m.place(WATER/'splash_04.ogg',12,-14)
for a in [3.48,5.32,6.53,13.31,16.62,19.25,23.56,26.45,34.74,39.8,41.8,44.91,46.12,50.1,52.46,56.23,60.65]:
    m.place(SWISH/'swish-9.wav',a,-16)
for a in [3.53,6.65,44.83,49.86,52.28,62.24]:
    m.place(IMPACT/'impactWood_heavy_000.ogg',a,-10,align='onset')
for i,a in enumerate([19.46+.315*i for i in range(22)]+[37.45,37.63,37.8,40.56,40.71,40.85,41.1,57.1,57.6,58.1,58.6]):
    m.place(STEPS_WOOD[i%4],a,-16)
for a in [3.92,29.1,47.25,50.45]:
    m.place(IMPACT/'impactMetal_light_000.ogg',a,-16)
for a in [18.38,22.89,24.07,32.93,39.23,52.02,57.33,61.98]:
    m.place(UI/'back_002.ogg',a,-13,align='onset')
