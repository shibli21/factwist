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
# Same event clock as the actors, canopy, release mechanism and camera.
class Events:
    def __getattr__(self,key):return CUT[key]
c=Events()
drop=c.until+.31*(c.instead-c.until)
bite=drop+.48*(c.instead-drop)
for a,b,l in [(0,c.safe,-39),(c.move,c.problem+.91,-41),(c.count,c.test-.1,-47)]:bed(motor,a,b,l)
for a,b,l in [(c.throw-.04,c.yard+.13,-39),(drop-.08,c.instead,-39),(c.fall,c.loose-.19,-39)]:bed(breeze,a,b,l)
for a,b in [(c.yard,c.move-.12),(c.move+.3,c.horse-.1),(c.instead,c.fall-.1),(c.ground,c.count),(c.test,LENGTH-.16)]:bed(BIRDS,a,b,-49)
bed(WATER/'loop_water_01.ogg',c.yard,c.move+.07,-42)
bed(LIB/'horse-trotting/Trot.ogg',c.horse,c.elmo-.12,-30)
music=LIB/'music/bgm-investigations.mp3'
levels=[(0,-16),(c.throw+.36,-14),(c.yard-.4,-17),(c.move,-16),(c.horse-.25,-14),(c.hate-.1,-19),(c.loss,-21),(c.elmo+.36,-16),(c.once+.6,-17),(drop,-12),(c.instead-.1,-17),(c.tension,-17),(c.ground,-20),(c.pop-.23,-23),(c.pop+.34,-13),(c.test-.08,-18),(c.used,-16),(c.climb,-21),(c.returnBox,-16),(LENGTH-.10,-16),(LENGTH,-44)]
ref=20*np.log10(.084/np.std(m.load(music)[:int(sr*LENGTH)]))
m.music(music,[(t,l+ref) for t,l in levels],note="Investigations, Kevin MacLeod, CC BY 4.0")
r=lambda s:RPG/(s+'.ogg')
wood=lambda s:IMPACT/('impactWood_'+s+'.ogg')
hit(r('cloth2'),c.shove,-19,'beaver ducks')
hit(wood('light_002'),c.landInBox,-15,'feet hit box')
hit(r('creak1'),c.attach-.55,-21,'suitcase hinge')
hit(wood('medium_000'),c.attach+.025,-15,'lid')
hit(r('clothBelt'),c.attach+.32,-16,'pack')
hit(r('metalLatch'),c.attach+.5,-15,'snap')
hit(puff('slipstream',280,1800,.77),c.throw+.06,-16,'ramp')
hit(boom,c.safe+.21,-13,'canopy takes load')
hit(r('cloth4'),c.safe,-16,'canvas opens')
hit(puff('steam',1600,5200,.36),c.yard+.92,-21,'steam')
hit(WATER/'splash_04.ogg',c.flood,-13,'yard flooding')
hit(slide('brake',1180,390,.27),c.problem+.57,-23,'brake')
hit(wood('light_003'),c.roads,-17,'road ends')
hit(puff('snort',260,1800,.41),c.hate+.11,-13,'horse')
hit(slide('dizzy',560,1750,.22),c.beavers+.22,-21,'stars')
hit(r('dropLeather'),c.chutes+.70,-13,'surplus pack')
hit(wood('medium_002'),c.stamp,-13,'stamp')
hit(slide('bubble',300,1100,.095),c.once+.91,-17,'thought bubble')
hit(r('metalClick'),c.once+1.35,-16,'locked')
def gnaw():
    x=np.zeros(sr)
    for i,a in enumerate([.01,.16,.28,.44,.59,.7]):
        t=np.arange(4800)/sr
        x[int(a*sr):int(a*sr)+len(t)]+=np.exp(-48*t)*(noise(t,680,4700)+.34*np.sin(t*(5800+i*340)))
    return wav('gnaw',x)
teeth=gnaw()
for a in [c.dams+.07,c.crunch-.12,drop+.04]:hit(teeth,a,-15,'willow crunch')
hit(slide('oops',1280,215,.45),bite+.26,-19,'imagined escape')
hit(r('creak2'),c.fall-1.12,-21,'hinge')
hit(wood('medium_003'),c.fall-.15,-14,'lid closes')
hit(r('clothBelt2'),c.tension+.18,-16,'tension')
hit(r('creak3'),c.tension+1.06,-18,'loaded wood')
hit(boom,c.ground,-13,'earth')
hit(wood('heavy_002'),c.ground,-14,'touchdown')
hit(r('cloth3'),c.loose,-16,'silk settles')
hit(r('beltHandle1'),c.slack,-16,'slack')
hit(r('metalClick'),c.pop-.075,-14,'release')
hit(wood('light_001'),c.pop+.34,-12,'lid hits grass')
hit(r('cloth1'),c.jump,-18,'hop')
hit(wood('light_004'),c.returnBox,-13,'back in the box')
hit(slide('blink',610,1210,.098),c.blink,-22,'blink')
