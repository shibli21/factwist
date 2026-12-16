"""108. All source recordings by ElevenLabs. The same stop sounds three times."""
from foley import Foley
import numpy as np
fx=Foley(m)
fx.music(m.dir/'audio/score.mp3',[
 (0,-23),(.4,-16),(4.7,-17),(8,-16),(10,-19),(12.8,-18),(15.6,-16),
 (16.44,-29),(17.27,-24),(18.31,-21),(19,-31),(20,-24),(21,-16),
 (22.76,-20),(23.2,-24),(24.03,-17),(26.7,-16),(27.64,-25),(28.64,-20),
 (30.8,-16),(32.4,-20),(35,-17),(38.37,-15),(39.86,-19),(41.9,-18),
 (42.55,-19),(43.56,-51),(45.5,-46),(46.6,-17),(49,-15),(51.94,-18),
 (52.25,-45),(53.82,-64),(LENGTH,-90)],'Eleven Music • Newcastle caper')

def cue(name,t,g,rate=1,align='onset',start=0,dur=None):
    path=m.sfx/(name+'.mp3')
    if dur:
        x=m.load(path)[round(start*m.sr):round((start+dur)*m.sr)].copy()
        n=min(len(x)//2,round(.06*m.sr))
        x[:n]*=np.linspace(0,1,n)
        x[-n:]*=np.linspace(1,0,n)
        path=x
    fx.hit(path,t,g,name,rate=rate,align=align)
for t in [W['blue'],W['pass'],W['count']]:
    cue('brass',t,-3.8,align='peak')
for t,g,r in [(.32,-6,.93),(3.26,-14,1.12),(3.77,-13,1.02),(13.63,-13,1.04),(14.2,-14,.97),(14.78,-13,1.13),(15.74,-6,.93),(20.42,-13,1.08),(21,-15,1.16),(21.86,-14,.97),(22.47,-8,1.04),(24.32,-13,1.08),(24.8,-14,1.18),(25.23,-12,.99),(25.89,-7,.93),(29.3,-14,1.03)]:
    cue('boot',t,g,r,'peak')
cue('leather',.13,-13)
cue('paper',2.53,-14,1.13)
cue('paper',4.81,-8)
cue('stands',5.72,-20,align='start')
cue('hooves',7.98,-10,align='start',dur=4.04)
cue('leather',9.19,-12)
cue('paper',11.61,-13,.93)
cue('leather',14.56,-9)
cue('strain',18.29,-8,.92,'peak')
cue('paper',20.38,-14,1.32)
cue('leather',22.15,-15,1.13)
cue('pry',30.05,-7)
cue('wire',32.57,-7)
cue('boot',34.39,-17,.69)
cue('crumbs',36.91,-10)
cue('lead',39.31,-10,.93)
cue('boot',42.06,-10,.74,'peak')
cue('lead',42.63,-11,1.19)
cue('wire',43.89,-7,.83)
cue('hooves',46.59,-13,1.06,'start',dur=2.42)
for t,rate in zip([W['boy'],W['jockey'],W['owner'],W['jim']],[1.04,1.11,.98,.87]):
    cue('stamp',t,-2,rate,'peak')
cue('horse',52.59,-7,1.08,'start')
