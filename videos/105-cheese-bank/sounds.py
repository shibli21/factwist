"""105 | The Cheese Bank. Rebuild with engine/tools/mix.py."""
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, chirp
sr=m.sr
rng=np.random.default_rng(105)
def wav(name,x):
    path=m.sfx/(name+'.wav')
    sf.write(path,.81*x/max(np.abs(x)),sr)
    return path
def times(d):
    return np.arange(round(sr*d))/sr
def noise(t,lo,hi):
    return sosfilt(butter(3,[lo,hi],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
def bed(path,a,b,level,fade=.25):
    m.place(path,a,level-20*np.log10(np.std(m.load(path))),fade_in=fade,fade_out=fade,length=b-a,loop=True)
def hit(path,at,peak,note):
    m.place(path,at,peak-20*np.log10(max(abs(m.load(path)))),align='onset',note=note)
def tone(name,f,d,decay,metal=2.03):
    t=times(d)
    x=sum(g*np.sin(2*np.pi*freq*t)*np.exp(-k*decay*t) for freq,g,k in [(f,1,1),(f*metal,.4,1.35),(f*3.8,.13,2)])
    return wav(name,(x+noise(t,480,4600)*1.3*np.exp(-115*t))*(1-np.exp(-700*t))*np.minimum(1,(d-t)*15))
def puff(name,lo,hi,d):
    t=times(d)
    return wav(name,noise(t,lo,hi)*np.sin(np.pi*t/d)**1.6)
def sparkle(at):
    for i,f in enumerate([659,988,1318]):
        hit(tone('bell-'+str(f),f,.94,5,2.7),at+.076*i,-23-i,'brass bell')
music=LIB/'music/bgm-investigations.mp3'
ref=20*np.log10(.084/np.std(m.load(music)[:int(m.sr*LENGTH)]))
levels=[(0,-16),(4.8,-15),(5.37,-20),(6.32,-15),(13.9,-17),(17.5,-14),(19.13,-20),(21,-17),(22.19,-14),(25.39,-18),(28.8,-14),(31.6,-19),(33.6,-14),(37.1,-16),(40.65,-21),(44.3,-20),(47.15,-15),(49.44,-14),(53.48,-13),(54.13,-20),(56.37,-16),(57.18,-15),(57.52,-50)]
m.music(music,[(t,l+ref) for t,l in levels],note='Investigations, Kevin MacLeod, CC BY 4.0')
# Marble, then counter.
t=times(2.85)
x=noise(t,68,340)*(.58+.3*np.cos(11*t)+.2*np.sin(29*t))+noise(t,500,1750)*.074
hit(wav('rolling-rind',x*np.sin(np.pi*t/2.85)**.6),.02,-20,'heavy wheel rolling on tile')
for i in range(6):
    hit(STEPS_WOOD[i%4],.18+.44*i,-30,'maker walks')
hit(IMPACT/'impactWood_light_000.ogg',2.83,-22,'wheel settles')
hit(SWISH/'swish-9.wav',3.64,-28,'rise to counter')
sparkle(5.43)
hit(RPG/'handleCoins.ogg',W['pay'],-22,'milk payment due')
page=puff('page',850,5800,.136)
for j in range(11):hit(page,9.55+.166*j,-30+1.2*(j%3),'calendar')
hit(UI/'click_001.ogg',11.43,-23,'12 months')
bed(BIRDS,14.01,17.56,-43)
t=times(1.41)
phase=2*np.pi*np.cumsum(112+33*np.sin(t*2.9)+2*np.sin(33*t))/sr
hit(wav('lowing',sum(g*np.sin(k*phase) for k,g in enumerate([0,.62,1,.7,.36,.13,.08,.17]))*np.sin(np.pi*t/1.41)**.71),15.14,-21,'cow')
hit(tone('cowbell',605,.57,8,1.62),16.71,-27,'milk churn')
hit(RPG/'cloth1.ogg',17.69,-24,'leather')
t=times(1.24)
phase=np.cumsum(251+27*np.cos(10*t)+10*np.sin(30*t))*2*np.pi/sr
hit(wav('housefly',sum(np.sin(k*phase)/k for k in range(2,9))*np.sin(np.pi*t/1.24)**.75),18.57,-26,'fly')
hit(SWISH/'swish-9.wav',19.8,-30,'up to the shelves')
hit(RPG/'cloth1.ogg',24.8,-22,'notes slide')
hit(RPG/'handleCoins.ogg',25.5,-18,'loan')
hit(puff('pull',120,1150,.68),27.89,-27,'back to cheese')
# The door swings, the air system continues into the warehouse.
for i in range(8):hit(RPG/'metalClick.ogg',30.72+i*.16,-27+(i%3),'handle')
hit(GEN/'sfx100v2_lock_open_01.ogg',31.87,-20,'lock')
t=times(1.57)
hit(wav('hinge',(noise(t,45,430)*2+.14*chirp(t,215,1.57,78))*np.sin(np.pi*t/1.57)),32,-18,'swing')
hit(IMPACT/'impactMetal_heavy_000.ogg',33.49,-20,'door stops')
t=times(9)
fan=wav('air',(noise(t,80,910)+.042*np.sin(2*np.pi*119*t))*(.75+.075*np.sin(22*t)))
for a,b in [(32.4,36.1),(37.81,49.33),(49.39,57.38)]:bed(fan,a,b,-45)
hit(IMPACT/'impactWood_light_000.ogg',37.08,-19,'paid stamp')
hit(RPG/'handleCoins.ogg',37.11,-25,'paid')
for i,at in enumerate([41.36,W['taps'],W['tap2'],W['hammer']]):
    hit(tone('tap-'+str(i),[318,335,310,284][i],.39,16,2.44),at,[-14,-10,-12,-11][i],'mallet on rind')
hit(tone('resonance',237,.96,5.2,2.51),44.6,-18,'listen')
hit(IMPACT/'impactWood_light_000.ogg',45.62,-22,'internal split')
hit(puff('press',120,1800,.56),47.77,-23,'iron approaches')
hit(IMPACT/'impactMetal_light_000.ogg',48.39,-18,'iron contacts')
t=times(.61)
hit(wav('sizzle',noise(t,2600,9900)*np.exp(-5*t)*(1-np.exp(-65*t))),48.4,-22,'brand')
hit(puff('crane',95,1210,2.63),50.26,-21,'pull back down aisle')
hit(tone('count',491,.63,6),52.85,-24,'inventory')
sparkle(54.34)
