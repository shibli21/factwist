"""Diegetic Foley, the plucked score and room tone. Levels calibrated to the voice track."""
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, chirp
sr=m.sr
rng=np.random.default_rng(104)
def wav(name,x):
    path=m.sfx/(name+'.wav')
    sf.write(path,.81*x/max(np.abs(x)),sr)
    return path

def noise(t,lo,hi):
    return sosfilt(butter(3,[lo,hi],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
def bed(path,a,b,level,fade=.25):
    x=m.load(path)
    m.place(path,a,level-20*np.log10(np.std(x)),fade_in=fade,fade_out=fade,length=b-a,loop=True)

def hit(path,at,peak,note):
    m.place(path,at,peak+(0 if at<9 or note in ['blink','stars','imagined escape','brake','thought bubble'] else 4.2)-20*np.log10(max(abs(m.load(path)))),align='onset',note=note)

# Short, low mechanical thump plus the crack of old timber.
def whump():
    t=np.arange(int(.48*sr))/sr
    return wav('air-brake',(noise(t,85,680)*2+np.sin(2*np.pi*(105*t-72*t*t)))*np.exp(-12*t)*(1-np.exp(-280*t)))
def puff(name,lo,hi,d):
    t=np.arange(int(d*sr))/sr
    return wav(name,noise(t,lo,hi)*np.sin(np.pi*t/d)**1.5)
def slide(name,a,b,d):
    t=np.arange(int(d*sr))/sr
    return wav(name,chirp(t,a,d,b,method='logarithmic')*np.sin(np.pi*t/d)**1.55)
t=np.arange(sr*10)/sr
wind=noise(t,130,950)*(.72+.17*np.sin(t*7)+.09*np.sin(t*14))
phase=2*np.pi*(41*t+.4*np.sin(t*5))
motor=wav('engine',wind+.16*np.sin(phase)+.14*np.sin(phase*2)+.095*np.sin(phase*4))
breeze=wav('wind',wind)
boom=whump()
for a,b,l in [(0,6.45,-39),(13.53,17.64,-41),(52.61,56.26,-47)]:bed(motor,a,b,l)
for a,b,l in [(5.11,8.99,-39),(39.84,41.92,-39),(45,50.27,-39)]:bed(breeze,a,b,l)
for a,b in [(8.86,13.36),(14,19.27),(42,44.9),(50,52.6),(56.5,62.8)]:bed(BIRDS,a,b,-49)
bed(WATER/'loop_water_01.ogg',8.85,13.55,-42)
bed(LIB/'horse-trotting/Trot.ogg',19.4,26.42,-30)
music=LIB/'music/bgm-investigations.mp3'
levels=[(0,-16),(5.5,-14),(8.4,-17),(14,-16),(19,-14),(22.5,-19),(24.7,-21),(27,-16),(34,-17),(40,-12),(41.8,-17),(46,-17),(49.8,-20),(51.75,-23),(52.27,-13),(56.3,-18),(59,-16),(60.4,-21),(62.2,-16),(62.87,-16),(LENGTH,-44)]
ref=20*np.log10(.084/np.std(m.load(music)[:int(sr*LENGTH)]))
m.music(music,[(t,l+ref) for t,l in levels],note="Investigations, Kevin MacLeod, CC BY 4.0")
r=lambda s:RPG/(s+'.ogg')
wood=lambda s:IMPACT/('impactWood_'+s+'.ogg')
hit(r('cloth2'),1.33,-19,'beaver ducks')
hit(wood('light_002'),1.76,-15,'feet hit box')
hit(r('creak1'),2.92,-21,'suitcase hinge')
hit(wood('medium_000'),3.46,-15,'lid')
hit(r('clothBelt'),3.81,-16,'pack')
hit(r('metalLatch'),4.12,-15,'snap')
hit(puff('slipstream',280,1800,.77),5.19,-16,'ramp')
hit(boom,6.63,-13,'canopy takes load')
hit(r('cloth4'),6.61,-16,'canvas opens')
hit(puff('steam',1600,5200,.36),9.82,-21,'steam')
hit(WATER/'splash_04.ogg',11.56,-13,'yard flooding')
hit(slide('brake',1180,390,.27),17.27,-23,'brake')
hit(wood('light_003'),18.24,-17,'road ends')
hit(puff('snort',260,1800,.41),22.74,-13,'horse')
hit(slide('dizzy',560,1750,.22),23.86,-21,'stars')
hit(r('dropLeather'),29,-13,'surplus pack')
hit(wood('medium_002'),29.8,-13,'stamp')
hit(slide('bubble',300,1100,.095),32.49,-17,'thought bubble')
hit(r('metalClick'),32.95,-16,'locked')
def gnaw():
    x=np.zeros(sr)
    for i,a in enumerate([.01,.16,.28,.44,.59,.7]):
        t=np.arange(4800)/sr
        x[int(a*sr):int(a*sr)+len(t)]+=np.exp(-48*t)*(noise(t,680,4700)+.34*np.sin(t*(5800+i*340)))
    return wav('gnaw',x)
teeth=gnaw()
for a in [11.17,37.52,40.25]:hit(teeth,a,-15,'willow crunch')
hit(slide('oops',1280,215,.45),41.25,-19,'imagined escape')
hit(r('creak2'),43.88,-21,'hinge')
hit(wood('medium_003'),44.84,-14,'lid closes')
hit(r('clothBelt2'),46.37,-16,'tension')
hit(r('creak3'),47.26,-18,'loaded wood')
hit(boom,49.86,-13,'earth')
hit(wood('heavy_002'),49.86,-14,'touchdown')
hit(r('cloth3'),50.5,-16,'silk settles')
hit(r('beltHandle1'),50.96,-16,'slack')
hit(r('metalClick'),51.81,-14,'release')
hit(wood('light_001'),52.2,-12,'lid hits grass')
hit(r('cloth1'),60.9,-18,'hop')
hit(wood('light_004'),62.15,-13,'back in the box')
hit(slide('blink',610,1210,.098),62.47,-22,'blink')

