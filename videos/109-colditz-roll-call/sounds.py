"""Colditz. Mix levels relative to Fenrir. All synthesis uses a deterministic seed."""
from foley import Foley
import numpy as np
from scipy.signal import butter, sosfilt, chirp
fx=Foley(m)
hit=fx.hit
sr=m.sr
random=np.random.default_rng(109)
fx.music(LIB/'music/bgm-sneaky-snitch.mp3',[
(0,-16),(2,-16),(3.56,-20),(5,-16),(10.4,-16),(13.8,-14),(16.8,-17),
(18.14,-23),(18.76,-16),(21.5,-17),(22.9,-22),(24.8,-15),(27.4,-16),
(27.86,-34),(28.32,-22),(29.4,-17),(30.78,-15),(31.31,-32),(31.91,-24),
(33,-19),(36,-15),(38.85,-18),(39.4,-27),(40.2,-17),(42.6,-14),(45.94,-16),(LENGTH,-46)],
'Sneaky Snitch, Kevin MacLeod, CC BY 4.0')
def time(d):return np.arange(round(sr*d))/sr
def wind(at,d,hz,level,tag):
 t=time(d)
 sig=sosfilt(butter(2,[hz*.3,hz],fs=sr,btype='bandpass',output='sos'),random.normal(size=len(t)))
 hit(sig*np.sin(np.pi*t/d)**2,at,level,tag,align='start')
def ding(at,f,g,tag,d=.32,fall=14):
 t=time(d)
 y=sum(k*np.sin(2*np.pi*f*r*t)*np.exp(-fall*t*r**.38) for r,k in [(1,1),(1.57,.37),(3.14,.29)])
 hit(y*np.minimum(1,t*660)*np.minimum(1,(d-t)*150),at,g,tag,align='start')
def knock(t,k=1):
 ding(t,431*k,-9,'plaster shell',.21,32)
 ding(t+.007,752*k,-13,'second resonance',.13,39)
 wind(t-.053,.125,3700,-13,'plaster chips')
def impact(t,name,g,r=1):
 hit(IMPACT/(name+'_000.ogg'),t,g,name,rate=r,align='peak')
def ping(t):
 ding(t,959,-14,'pointer');ding(t+.061,1318,-12,'pointer')
for start in (0,20.39):
 for i in range(2):
  wind(start+.12+.38*i,.61,1400,-11,'drop')
  impact(start+.85+.38*i,'impactSoft_heavy',-8,1.05-.25*i)
 impact(start+1.445,'impactMetal_medium',-10,.77)
for t in [1.8,2.15,9.3,10.22,22.18]:
 impact(t,'impactPunch_medium',-10 if t!=22.18 else -18,1.08)
 ding(t,134,-13,'leather',.23,27)
for a,b in [(1.3,2.71),(6.95,10.75),(21.14,22.89)]:
 wind(a,b-a,1420,-24,'far field')
 for j,t in enumerate(np.arange(a+.14,b,.206)):
  impact(t,'footstep_grass',-18 if a<20 else -23,1.2+.12*(j%3))
for t in [3.59,28.57,38.58]:ping(t)
t=time(.46)
hit(np.sin(2*np.pi*2430*t+4*np.sin(115*t))*np.sin(np.pi*t/.46)**1.5,8.58,-19,'whistle')
hit(RPG/'cloth1.ogg',11.6,-11,'glance')
for a in [14.76,15.73,16.7,17.77]:
 wind(a-.25,.41,930,-13,'iron dragging')
 impact(a,'impactMetal_light',-13,.67)
impact(18.19,'impactMetal_heavy',-7,.89)
wind(18.19,.51,2370,-14,'dust')
for i in range(7):ding(18.67+i*.19,1442-432*(i%2),-14,'clock',.092,61)
for i in range(14):impact(23.73+i*.194,'footstep_concrete',-14,.95+.16*(i%2))
for i in range(4):wind(24.78+i*.47,.128,3940,-15,'pencil')
ding(27.92,805,-11,'check');ding(28.04,1207,-12,'check')
hit(RPG/'cloth3.ogg',29.43,-8,'cap')
wind(29.4,.31,1600,-11,'cap lifts')
for t,k in [(31.43,1),(39.46,.81)]:
 knock(t,k);wind(t,.29,1700,-12,'lift')
 ding(t+.29,1294*k,-13,'glint')
wind(32.11,.95,854,-16,'turn')
hit(RPG/'cloth1.ogg',34.57,-12,'gesture')
wind(36.35,.41,927,-14,'to Moritz')
hit(RPG/'cloth3.ogg',40.98,-9,'startle')
for i,t in enumerate([42.56,43.65,44.58,45.82]):
 impact(t,'impactWood_light',-13,1+.14*i)
 ding(t,[523,659,784,1047][i],-12,'map pin')
 if i:wind(t-.59,.59,2911,-17,'ink line')
