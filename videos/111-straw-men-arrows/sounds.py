"""Two nights at Yongqiu. Keep the same dry impacts out of the second descent."""
from foley import Foley
import numpy as np
from scipy.signal import butter,sosfilt
fx=Foley(m)
rng=np.random.default_rng(756)
fx.music(LIB/'music/bgm-sneaky-snitch.mp3',[(0,-17),(6,-15),(10,-17),(12.8,-22),(16,-22),(17,-17),(21,-16),(22,-23),(23,-16),(30,-17),(34,-24),(35,-16),(42,-17),(44,-14),(46,-19),(48,-22),(49.8,-33),(51,-34),(52.4,-13),(56.5,-14),(57,-20),(61,-21),(LENGTH,-49)],'Sneaky Snitch, Kevin MacLeod, CC BY 4.0')
def air(at,d,g,f,n):
 t=np.arange(round(d*m.sr))/m.sr
 y=sosfilt(butter(2,[f*.22,f],fs=m.sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
 fx.hit(y*np.sin(np.pi*t/d)**2*(1+.31*np.sin(139*t)),at,g,n,align='start')
def knock(at,f,d,g,n):
 t=np.arange(round(d*m.sr))/m.sr
 y=sum(k*np.sin(2*np.pi*(f*s*t+2*(1-np.exp(-42*t)))) for s,k in [(1,1),(1.63,.35),(2.45,.22)])
 fx.hit(y*np.exp(-7*t/d)*np.minimum(1,1300*t),at,g,n,align='start')
def wood(at,g,n,i=0,sz='light',rate=1.):
 fx.hit(IMPACT/f'impactWood_{sz}_00{i%5}.ogg',at,g,n,rate=rate,align='peak')
for start in [.5,25.77,34.64,43.88]:
 air(start,1.46,-17,1650,'hemp sliding')
 for j in range(6):wood(start+.19*j,-16,'windlass',j,rate=1.4-.054*j)
for start in [2.12,4.55,6.5,10.51,14.39,16.25,19.26,24.46,27.48,35.76,46.48,47.43,51.66]:
 air(start,.56,-16,2600,'silk in wind')
for i in range(5):fx.hit(IMPACT/f'footstep_grass_00{i}.ogg',8.6+i*.419,-13,'commander')
for t in (18.95,19.12,19.38,22.78,23.01,23.26,23.61,24.03):air(t,.24,-14,6100,'brush and straw')
wood(21.82,-8,'hollow barrel',2,'medium',.87)
knock(21.82,147,.42,-12,'empty resonance')
wood(23.51,-12,'knot',3)
for i in range(14):
 at=30.38+i*.193
 air(at-.31,.26,-14,3800,'passing volley')
 wood(at,-10-i*.39,'straw thup',i,'medium',1.3+rng.random()*.4)
 knock(at,106+i*4,.148,-14,'straw body')
air(33.76,.46,-11,5400,'straw shaken loose')
for i in range(12):
 wood(37.85+.119*i,-16,'count',i,rate=1.57)
for i in range(11):
 wood(39.93+.067*i,-14,'full rattle',i,rate=.9+.5*rng.random())
wood(41.12,-8,'last shaft',1,'medium')
wood(42.22,-12,'empty quiver',2)
for t in (46.64,46.86,47.08,47.98):
 knock(t,294,.18,-16,'comic bounce')
for i in range(4):
 at=50.84+i*.119
 wood(at,-6-i*2,'boots',i,'heavy',.83+i*.067)
 knock(at,81,.355,-10-i*2,'ground')
for i in range(47):
 fx.hit(IMPACT/f'footstep_grass_00{i%5}.ogg',52.19+i*.101+rng.random()*.046,-10-i%6,'stampede',rate=.8+rng.random()*.47)
air(54.04,.66,-12,1420,'rush')
air(57.75,.95,-19,2650,'straw memory')
for i in range(6):fx.hit(IMPACT/f'footstep_grass_00{i%5}.ogg',59.91+.236*i,-12,'passing the quiver',rate=.9+.04*i)

