"""Clockwork Chess. Relative hit levels use the loudest 80 ms against the approved voice."""
import numpy as np
from scipy.signal import butter, sosfilt, chirp
from foley import Foley

fx = Foley(m)
hit = fx.hit
sr = m.sr
rng = np.random.default_rng(106)
pi = np.pi
music = LIB / 'music/bgm-sneaky-snitch.mp3'
# Leave room for the shut door, the seat reveal and the fall of the white king.
fx.music(music, [
    (0,-17), (3,-15), (5.95,-16), (6.55,-21), (8.68,-18), (11,-16),
    (13.68,-18), (14.15,-25), (14.68,-22), (15.6,-16), (18.12,-19),
    (19.55,-14), (22.83,-17), (24.8,-15), (26.55,-19), (27.27,-27),
    (28.15,-22), (29.55,-15), (30.47,-24), (31.5,-17), (34.46,-15),
    (37,-15), (38.1,-21), (39.77,-16), (41.83,-19), (43.71,-18),
    (45.38,-15), (46.8,-16), (48.49,-13), (48.99,-22), (49.63,-31),
    (50.31,-26), (51.25,-16), (52.69,-14), (53.7,-21), (54.84,-18),
    (55.42,-16), (LENGTH,-49)
], 'Sneaky Snitch, Kevin MacLeod, CC BY 4.0')

def timebase(d):
    return np.arange(round(sr*d))/sr

def hiss(t, lo, hi):
    y = sosfilt(butter(3,[lo,hi],btype='bandpass',fs=sr,output='sos'),rng.normal(size=len(t)))
    return y / max(.001,np.std(y))

def note(f,d=.35,decay=17,ratio=2.67):
    t=timebase(d)
    return (np.sin(2*pi*f*t)+.35*np.sin(2*pi*f*ratio*t)*np.exp(-14*t)
            +.11*hiss(t,750,4700)*np.exp(-100*t))*np.exp(-decay*t)*(1-np.exp(-1300*t))*np.clip((d-t)*70,0,1)

def swell(t0,d,low,high,gain,label,up=False):
    t=timebase(d)
    u=t/d
    contour=(u**2.8*(1-u)) if up else (u*(1-u)**2)
    x=(hiss(t,low,high)+.48*chirp(t,low*1.32,d,high*.72))*contour
    hit(x,t0,gain,label,align='start')

def clockwork(a,b,count,pitch,level):
    # The pawl ticks faster as the arm lifts. A ratchet has one gesture and a short stop.
    t=timebase(b-a)
    x=.045*hiss(t,245,1650)*np.sin(pi*t/t[-1])
    for i,u in enumerate(np.linspace(0,.96,count)):
        start=round(len(t)*(1-(1-u)**1.23))
        z=timebase(.068)
        f=pitch*(1.17 if i%2 else 1)*rng.uniform(.95,1.04)
        part=(.42*note(f,.068,104,3.33)+.49*hiss(z,970,5770)*np.exp(-211*z)
              +.34*hiss(z,140,1275)*np.exp(-80*z)+.17*note(2.34*f,.068,63,2.28))
        part+=.48*np.roll(part,round(sr*rng.uniform(.012,.018)))
        part=part[:len(t)-start]
        x[start:start+len(part)]+=part*(.48+.52*np.sin(pi*u))
    hit(x,a,level,'ratchet turns',align='start')

def glide(a,b,gain,name):
    # Wheels accelerate on the rails, then brake. A short squeak cues the direction reversal.
    t=timebase(b-a)
    u=t/(b-a)
    speed=np.sin(pi*u)
    spokes=2*pi*13*(u*u*(3-2*u))
    whirr=hiss(t,95,535)*(.48+.21*np.cos(spokes))+.091*hiss(t,540,1950)
    rub=.35*np.sin(2*pi*(346*t+45*np.sin(4*t)+.8*np.sin(22*t)))
    hit((whirr+rub)*speed**.73,a,gain,name,align='start',span=.14)
    hit(RPG/'metalClick.ogg',a+.057,gain-3,'carriage catch',rate=.77)
    hit(IMPACT/'impactPlank_medium_001.ogg',b,gain+1,'bench bumps stop',rate=.89)
    hit(RPG/'metalLatch.ogg',b+.054,gain-6,'rail lock',rate=.9)

def wood(t,level,rate,label):
    hit(IMPACT/'impactWood_medium_002.ogg',t,level,label,rate=rate)
    hit(note(177*rate,.26,19),t+.004,level-4,'resonating case',align='start')

def door(t,stop,right=False,repeat=0):
    hit(RPG/('doorOpen_2.ogg' if right else 'doorOpen_1.ogg'),t,-5+repeat,
        'right panel' if right else 'left panel',rate=1.22 if right else 1.09)
    wood(stop,-10+repeat,1.31 if right else .96,'door hits stop')
    hit(note(1210 if right else 896,.31,13),stop+.024,-14+repeat,'loose brass ring')

# Wind-up, a hollow knock and an early clue to the sliding mechanism.
hit(RPG/'metalLatch.ogg',.072,-6,'winding key')
clockwork(.12,1.37,9,670,-7)
hit(IMPACT/'impactMetal_light_002.ogg',1.39,-9,'arm locks',rate=.73)
wood(2.67,-6,1.09,'wooden wrist returns')
hit(SWISH/'swish-9.wav',4.21,-12,'reveal the case',align='peak',rate=.76)
swell(5.03,.57,104,665,-15,'muffled movement behind door')
door(6.69,7.23)
door(7.94,8.48,True)
swell(8.79,.83,242,2190,-8,'flame sweeps in',True)
clockwork(9.74,11.83,15,717,-7)
hit(RPG/'doorClose_2.ogg',12.03,-6,'cabinet shuts',rate=1.08)
hit(RPG/'cloth1.ogg',W['sit'],-11,'challenger settles',rate=.88)

# A pawn clicks, then the machine answers in a lower register.
def move(a,b,pitch,level):
    hit(IMPACT/'impactWood_light_001.ogg',a,-12,'piece lifted',rate=pitch*1.11)
    wood(b,level,pitch,'piece lands')
    z=timebase(.135)
    edge=(.63*hiss(z,735,4240)*np.exp(-133*z)+.41*note(908*pitch,.135,54,1.83))
    hit(edge,b+.003,level-3,'ivory edge on board',align='start')

move(13.32,13.98,1.43,-4)
hit(RPG/'metalClick.ogg',15.46,-6,'shoulder unlocks',rate=.85)
clockwork(15.52,16.81,10,578,-7)
hit(RPG/'metalLatch.ogg',16.9,-9,'wooden fingers close',rate=1.34)
swell(17.2,1.12,120,670,-13,'arm swings',True)
move(16.97,18.33,1.04,-4)

# A comic pressure whistle, then listen to the side the showman leaves shut.
t=timebase(.76)
hit((.93*hiss(t,1330,6640)+.7*chirp(t,572,.43,1350))*np.sin(pi*t/.76)**1.3,
    20.035,-9,'steam whistle',align='start')
hit(SWISH/'swish-4.wav',22.19,-12,'follow accusation',align='peak')
door(23.07,23.68,repeat=-4)
hit(RPG/'cloth3.ogg',24.41,-11,'showman shrugs')
wood(25.12,-10,.91,'panel shuts')
door(25.51,26.17,repeat=-2)
glide(26.63,27.63,-13,'muffled wheels behind shut door')
wood(28.45,-7,1.15,'panel shuts')
door(28.54,29.11,True,-3)
swell(29.76,.77,104,1683,-7,'pass through the wood',True)
hit(note(126,.65,7),30.54,-7,'inside the cabinet')

# Now hear the same carriage from inside. Keep the wheel speed tied to the two slides.
glide(32.03,33.63,-7,'bench rolls left')
glide(34.99,36.56,-6,'bench rolls right')
hit(SWISH/'swish-9.wav',37.51,-12,'board cutaway',align='peak',rate=1.23)
swell(39.11,1.08,328,1316,-11,'lift the base',True)
hit(note(823,.63,8),40.15,-8,'magnet exposed')
hit(note(1234,.58,9),40.205,-11,'magnet overtone')
hit(RPG/'metalLatch.ogg',41.61,-7,'base reattaches',rate=1.28)
move(41.97,42.87,1.38,-7)
for at,f in [(42.32,461),(42.88,922)]:
    hit(IMPACT/'impactMetal_light_002.ogg',at,-6,'indicator changes',rate=f/786)
    hit(note(f,.56,9),at+.01,-9,'metal tail')
swell(43.05,.71,169,1010,-13,'look underneath')

# The same ratchet returns. The last knock is heavier, with a small ivory bounce.
hit(RPG/'metalClick.ogg',46.04,-8,'lever grip',rate=.86)
clockwork(46.08,46.57,5,533,-9)
hit(RPG/'metalLatch.ogg',46.59,-4,'lever catches',rate=.81)
clockwork(47.09,47.66,6,578,-10)
swell(47.69,1.36,126,853,-11,'queen crosses',True)
move(47.64,49.04,.83,-3)
for i,f in enumerate([392,494,587,784]):
    hit(note(f,.18,21),49.11+i*.134,-14+i,'attack line')
wood(50.055,-4,.84,'king falls')
hit(RPG/'bookPlace2.ogg',50.073,-8,'flat side hits board',rate=1.34)
hit(IMPACT/'impactWood_light_001.ogg',50.155,-9,'king bounces',rate=1.27)
hit(IMPACT/'impactWood_light_001.ogg',50.226,-13,'king settles',rate=1.52)
hit(RPG/'cloth1.ogg',53.74,-12,'operator waves',rate=1.16)
hit(RPG/'metalLatch.ogg',55.33,-12,'last click of winding key',rate=1.16)
