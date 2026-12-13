from pathlib import Path
p=Path(__file__).resolve().parents[1]
s=(p/'edit/liam/sounds.py').read_text()
s=s[:s.index('for a,b,l in')] + '''# Same event clock as the actors, canopy, release mechanism and camera.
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
''' + s[s.index('ref='):]
events={
 'beaver ducks':'c.shove','feet hit box':'c.landInBox','suitcase hinge':'c.attach-.55',
 'lid':'c.attach+.025','pack':'c.attach+.32','snap':'c.attach+.5','ramp':'c.throw+.06',
 'canopy takes load':'c.safe+.21','canvas opens':'c.safe','steam':'c.yard+.92',
 'yard flooding':'c.flood','brake':'c.problem+.57','road ends':'c.roads',
 'horse':'c.hate+.11','stars':'c.beavers+.22','surplus pack':'c.chutes+.70',
 'stamp':'c.stamp','thought bubble':'c.once+.91','locked':'c.once+1.35',
 'imagined escape':'bite+.26','hinge':'c.fall-1.12','lid closes':'c.fall-.15',
 'tension':'c.tension+.18','loaded wood':'c.tension+1.06','earth':'c.ground',
 'touchdown':'c.ground','silk settles':'c.loose','slack':'c.slack','release':'c.pop-.075',
 'lid hits grass':'c.pop+.34','hop':'c.jump','back in the box':'c.returnBox','blink':'c.blink'}
out=[]
for line in s.splitlines():
 if line.startswith('hit('):
  path,at,level,note=line.rsplit(',',3)
  cue=note.split("'")[1]
  line=','.join([path,events.pop(cue),level,note])
 if line.startswith('for a in [11.17'):line="for a in [c.dams+.07,c.crunch-.12,drop+.04]:hit(teeth,a,-15,'willow crunch')"
 out.append(line)
assert not events
(p/'sounds.py').write_text('\n'.join(out)+'\n',encoding='utf8')

