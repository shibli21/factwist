"""107. Physical cue times are in seconds. Levels are relative to the voice."""
import numpy as np
from scipy.signal import butter,sosfilt
from foley import Foley
fx=Foley(m)
hit=fx.hit
sr=m.sr
rng=np.random.default_rng(107)
pi=np.pi
fx.music(LIB/'music/bgm-getting-it-done.mp3',[
 (0,-22),(.44,-17),(2.6,-19),(4.68,-18),(6.1,-15),(8.7,-18),(12,-16),
 (14.53,-17),(15.61,-15),(17.38,-23),(18.67,-19),(21.45,-15),(22.6,-18),
 (24.16,-15),(26.49,-19),(27.18,-22),(30.49,-16),(32.86,-14),(33.52,-26),
 (34.79,-23),(35,-17),(37.81,-19),(39.87,-16),(41.22,-18),(43.28,-16),
 (45.62,-14),(46.78,-17),(46.93,-90),(54,-90)],'Getting it Done, Kevin MacLeod, CC BY 4.0')

def times(d):
    return np.arange(round(d*sr))/sr

def noise(t,a,b):
    y=sosfilt(butter(2,[a,b],btype='bandpass',fs=sr,output='sos'),rng.standard_normal(len(t)))
    return y/max(.0001,np.std(y))

def coo(a,level,f=498,rate=1):
    t=times(.733)
    env=np.interp(t,[0,.034,.1,.157,.193,.29,.58,.731],[0,.65,.82,.17,.52,.98,.63,0])
    freq=f*np.interp(t,[0,.106,.156,.207,.292,.544,.73],[.83,1,.82,.73,.76,.706,.66])
    phase=2*pi*np.cumsum(freq+7*np.sin(2*pi*17*t))/sr
    voice=np.sin(phase)+.17*np.sin(2*phase)+.062*np.sin(3*phase)+.048*noise(t,330,1060)
    hit(voice*env*(1+.091*np.sin(2*pi*24*t)),a,level,'Winston coos',rate=rate,align='start')

def wings(a,b,hz,gain):
    for at in np.arange(a,b,1/hz):
        t=times(.236)
        force=rng.uniform(.76,1.12)
        beat=noise(t,105,564)*np.exp(-((t-.068)/.047)**2)
        tips=noise(t,852,4241)*(.41*np.exp(-((t-.038)/.024)**2)+.19*np.exp(-((t-.157)/.037)**2))
        hit((beat+tips)*np.sin(pi*t/.236)**.51,at,gain+2*np.sin(7*at),'wing sweep',align='start',rate=force)

def fan(a,b):
    t=times(b-a)
    env=np.minimum(1,np.minimum(t*6,(b-a-t)*5))
    hit((noise(t,135,434)+.19*np.sin(2*pi*171*t)+.21*noise(t,900,3120))*env,a,-26,'PC fan',align='start')

def tick(a,b):
    for i,at in enumerate(np.arange(a,b,.5)):
        t=times(.077)
        x=(noise(t,1200,5460)+np.sin(2*pi*(1360+297*(i%2))*t))*np.exp(-91*t)
        hit(x+np.roll(x,430)*.36,at,-14-i%2,'clock escapement',align='start')

def snap(a):
    hit(RPG/'metalClick.ogg',a,-9,'card latch',rate=1.39)
    hit(UI/'click_004.ogg',a+.043,-11,'spring',rate=.85)

for at in [W['click'],W['start']]:
    hit(UI/'click_001.ogg',at,-3.8,'mouse down',rate=1.28)
    hit(UI/'click_003.ogg',at+.074,-11,'mouse up',rate=1.39)
coo(1.82,-12,518)
wings(2.38,5.96,2.94,-11)
snap(4.94)
fan(6.03,11.34)
tick(7.93,10.4)
hit(RPG/'cloth1.ogg',11.48,-13,'sleeve')
wings(13.51,14.56,2.94,-11)
hit(IMPACT/'impactWood_light_000.ogg',14.67,-10,'choice lands',rate=1.37)
coo(16.62,-10)
coo(17.99,-13,458,1.55)
snap(19.37)
wings(22.38,27.1,3.5,-11)
t=times(5.1)
hit((noise(t,85,380)+.27*noise(t,632,1051))*np.interp(t,[0,1.57,3.76,4.96,5.1],[0,.78,.51,1,0]),22.13,-16,'wind at the sill',align='start')
t=times(2.74)
rain=.72*noise(t,1200,8500)
for at in rng.uniform(0,2.67,240):
    k=round(sr*at)
    u=times(.042)
    rain[k:k+len(u)]+=np.sin(2*pi*rng.uniform(2050,6450)*(u+1*u**2))*np.exp(-160*u)*rng.uniform(.28,1.72)
hit(rain*np.interp(t,[0,1.46,2.52,2.74],[0,.55,1,0]),24.52,-15,'rain on feathers',align='start')
fan(27.14,30.57)
tick(27.41,30.46)
wings(30.52,32.81,2.94,-10)
for i,at in enumerate([32.49,32.568,32.71]):
    hit(IMPACT/f'impactWood_light_00{i}.ogg',at,-8-i,'claws on wood',rate=1.29+i*.19)
coo(32.96,-10,532,1.25)
snap(W['off'])
hit(RPG/'cloth1.ogg',37.39,-14,'sleeve',rate=1.41)
snap(38.115)
fan(38.14,41.33)
tick(38.35,41.14)
hit(UI/'confirmation_002.ogg',41.21,-11,'copy complete',rate=1.21)
for i,at in enumerate([43.35,43.76,44.17,44.57]):
    hit(STEPS_WOOD[i],at,-12,'steps to modem')
tick(45.09,46.92)
t=times(.215)
hit(np.sin(2*pi*916*t)*np.interp(t,[0,.009,.112,.121,.214],[0,1,.99,.19,0]),47.402,-8,'single status beep',align='start')
for at in [49.97,50.62,51.83,52.32]:
    hit(IMPACT/'impactWood_light_001.ogg',at,-10,'peck',rate=rng.uniform(1.61,2.02))
    for i in range(4):
        t=times(.046)
        x=(noise(t,860,5350)+.42*noise(t,162,740))*np.exp(-t*120)
        hit(x,at+.031+i*rng.uniform(.012,.037),-14-i*.8,'cracked seed',align='start')
coo(53.208,-7,482,1.023)

