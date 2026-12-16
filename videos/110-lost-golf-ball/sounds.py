from foley import Foley
import numpy as np
from scipy.signal import butter,sosfilt
fx=Foley(m)
rng=np.random.default_rng(110)
fx.music(LIB/'music/bgm-sneaky-snitch.mp3',[(0,-16),(5,-16),(6.4,-20),(7.6,-16),(16,-15),(18,-19),(20,-23),(20.6,-17),(24,-16),(26,-19),(31.7,-15),(33,-27),(34.1,-36),(35.5,-20),(37,-16),(40.5,-21),(41.4,-16),(43.5,-18),(44.7,-24),(LENGTH,-48)],'Sneaky Snitch, Kevin MacLeod, CC BY 4.0')
def brush(at,d,g,f=4600,kind='leaf'):
 t=np.arange(round(d*m.sr))/m.sr
 y=sosfilt(butter(2,[f*.25,f],fs=m.sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
 fx.hit(y*np.sin(np.pi*t/d)**2*(1+.27*np.sin(191*t)),at,g,kind,align='start')
def tone(at,f,d,g,name):
 t=np.arange(round(d*m.sr))/m.sr
 y=sum(k*np.sin(2*np.pi*t*f*s)*np.exp(-6*t/d) for s,k in [(1,1),(1.81,.5),(3.22,.25)])
 fx.hit(y*np.minimum(1,1000*t),at,g,name,align='start')
for at in [.05,6.54,9.92,10.39,34.04]:
 for i in range(3):brush(at+.089*i,.21,-15+i,3200+i*700)
for at in (W['hook'],W['strike']):
 brush(at-.17,.23,-11,2100,'swing')
 tone(at,1620,.19,-10,'iron')
 fx.hit(IMPACT/'impactWood_light_000.ogg',at,-10,'ball strike',rate=1.35,align='peak')
 brush(at,.51,-19,1200,'flight')
for at in [7.72,8.02,8.26,8.5,8.76,9.06,9.41,11.8,12.12,12.38,12.62,12.88,13.2,13.54]:
 fx.hit(IMPACT/'footstep_grass_000.ogg',at,-14,'turf',rate=rng.uniform(.84,1.17))
for at in (W['sink'],W['four']):
 brush(at-.46,.45,-20,1500,'roll')
 for i,f in enumerate((805,517,677,383)):tone(at+[0,.054,.137,.19][i],f,.182,-9-i,'cup')
for i,at in enumerate([W['first'],W['penalty'],W['beauty'],W['three'],W['missed']]):
 fx.hit(IMPACT/'impactWood_light_000.ogg',at,-12,'score tile',rate=.94+i*.09)
 if i==3:tone(at,1318,.55,-11,'par')
for at in [2.17,14.46,29.46,38.9,43.89]:fx.hit(RPG/'cloth1.ogg',at,-15,'sleeve')
for at in [35.74,36.03]:brush(at,.34,-13,2600,'erase')

# Added beats of the course reconstruction
for t in (1.14,10.15,34.14,39.38):
 brush(t,.38,-16,3600,'leaves scattering')
brush(17.82,1.41,-17,1050,'tracking the ball in flight')
tone(19.26,352,.135,-12,'first bounce')
brush(19.23,.101,-14,3100,'turf contact')
for t in (25.69,44.93,45.44):
 fx.hit(IMPACT/'footstep_grass_000.ogg',t,-14,'landing',rate=.92)
for t in (41.38,42.65):
 brush(t,.29,-16,5400,'newspaper fold')
 brush(t+.12,.32,-18,2700,'fold release')
brush(39.29,.19,-12,1800,'club through leaves')
tone(39.43,1270,.14,-12,'wedge')
fx.hit(RPG/'cloth1.ogg',45.23,-15,'cap coming down')
