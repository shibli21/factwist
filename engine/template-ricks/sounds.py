"""Ten-second walk and reaction example. Replace with this episode's script.md sound notes.
Check with python engine/tools/soundcheck.py NNN-slug --preview before the final mix.
See .claude/skills/ricks-sound/SKILL.md and videos/106-clockwork-chess/sounds.py.
"""
from foley import Foley

fx = Foley(m)
reaction = W["second"]
# Credit the selected music and any edits in audio/CREDITS.md and youtube.md.
fx.music(MUSIC, [(0, -17), (reaction-.6, -14), (reaction, -22),
                 (reaction+.65, -17), (LENGTH-.25, -17), (LENGTH, -17 if LOOP else -45)],
         note="Decisions, Kevin MacLeod, CC BY 4.0")

# Starter paving and clothes. Use the actual cast.events() and materials for a new place.
step = .4 / (.56 * 1.75)
for i, level in enumerate([-16, -14, -12, -11]):
    fx.hit(IMPACT / f"footstep_concrete_{i%3:03d}.ogg", W["first"] + (i+1)*step,
           level, "paving on approach", rate=[1.04,.96,1.01,.93][i])
fx.hit(RPG/"cloth1.ogg", W["first"]+2.1, -13, "hands on hips")
# A close-up cue for the sweat/alert gag. The camera's fly continuation earns no extra hit.
fx.hit(IMPACT/"impactMetal_light_002.ogg", reaction, -7, "alert above head", rate=1.29)
fx.hit(RPG/"cloth3.ogg", reaction+1.85, -11, "doubter shrugs", rate=.88)
fx.hit(RPG/"cloth1.ogg", reaction+3.25, -13, "doubter copies hero", rate=1.08)
