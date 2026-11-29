"""Sound for 041: a cue sheet. Run: python engine/tools/mix.py 041-stole-a-warship   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the sound at the end matches the start (the music bed at one level, the
night harbour bed under the closing shot as under the opening, no paddle churn: she is still moored at frame 0)."""

# Music: under the voice from the first instant to the last, rising to the Union guns, back down under the reveal.
m.music(MUSIC, [(0.0, -24), (CUT["s6"], -22), (W["ran"], -17), (W["held"], -17), (CUT["s7"], -24), (LENGTH, -24)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Night at the wharf: under the hook, the officers, the families, and the closing shot (the same bed both ends)
NIGHT = m.sfx / "harbour-night.mp3"
for a, b in [(0.0, CUT["s2"]), (CUT["s2b"], CUT["s3"]), (CUT["s4"], CUT["s5"]), (CUT["s9"], LENGTH)]:
    m.place(NIGHT, a, -16, fade_in=0 if a in (0.0, CUT["s9"]) else 0.08, fade_out=0 if b == LENGTH else 0.08,
            length=b - a, loop=True, note="generated: harbour at night")
CHURN = m.sfx / "paddle-churn.mp3"
m.place(CHURN, 2.14, -26, fade_in=0.6, fade_out=0.08, length=CUT["s2"] - 2.14, loop=True, note="generated: she moves off")
m.place(CHURN, CUT["s5"], -21, fade_in=0.05, fade_out=0.08, length=CUT["s6"] - CUT["s5"], loop=True, note="generated: underway past the forts")
m.place(CHURN, CUT["s6"], -31, fade_in=0.05, fade_out=0.5, length=W["planter2"] - CUT["s6"], loop=True, note="generated: the Planter, far then near")
m.place(OUTSIDE, CUT["s2"], -27, fade_in=0.05, fade_out=0.08, length=CUT["s2b"] - CUT["s2"], loop=True, note="day at the wharf")

# Whip pans (the flash into the reveal and the loop cut are silent)
for k in ["s2", "s2b", "s3", "s4", "s5", "s6", "s8"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# The hook: the hat lifted from the ledge and put on
m.place(LIB / "kenney-rpg/cloth2.ogg", 1.42, -14, note="the hat goes on")
# The officers' boots on the gangway and the wharf
for i, t in enumerate([8.32, 8.81, 9.39, 9.92, 10.37]):
    m.place(STEPS_WOOD[i % 4], t, -20, note="officers' steps")
# The cabin: the ship creaks; the crewman grabs his arm
m.place(LIB / "kenney-rpg/creak2.ogg", CUT["s3"] + 0.2, -22, note="cabin creak")
m.place(LIB / "kenney-rpg/cloth3.ogg", W["grabbed"], -12, note="he grabs his arm")
# The families cross the planks
for i, t in enumerate([18.07, 18.38, 18.64, 18.94, 19.27, 19.59]):
    m.place(STEPS_WOOD[(i + 1) % 4], t, -22, note="families' steps")
# The forts: the hat brim, the whistle, the sentry
m.place(LIB / "kenney-rpg/cloth1.ogg", W["strawHat"] - 0.2, -15, note="brim pulled low")
m.place(m.sfx / "steam-whistle.mp3", W["blew"], -6, align="onset", note="generated: the steam whistle")
# The Onward: the gun runs out; the guns hold; sixteen people free
m.place(m.sfx / "gun-run-out.mp3", W["ran"] + 0.55, -6, align="loudest", note="generated: the gun runs out")
m.place(IMPACT / "impactMetal_light_002.ogg", W["held"] + 0.05, -12, note="the guns hold")
m.place(m.sfx / "cheer.mp3", W["sixteen2"], -8, align="onset", note="generated: the families cheer")
# The reveal: a pill pops on each sign; the whistle again, smaller
for k, f in [("strawHat2", "click_002.ogg"), ("folded2", "click_003.ogg"), ("captain3", "confirmation_001.ogg"), ("waved2", "confirmation_003.ogg")]:
    m.place(UI / f, W[k], -13, note=f"pill: {k}")
m.place(m.sfx / "steam-whistle.mp3", W["whistle2"] - 0.05, -15, align="onset", length=1.4, fade_out=0.3, note="generated: the model's whistle")
# Congress, 1875: a murmur of applause, gone before the loop cut
m.place(LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav", CUT["s8"], -24, fade_in=0.2, fade_out=0.3,
        length=CUT["s9"] - CUT["s8"] - 0.05, note="the House")

# QA round 1 additions: the planks creak under the families, the gun tackle creaks, the line of sight locks on
m.place(LIB / "kenney-rpg/creak1.ogg", 18.02, -18, note="planks creak as the families step on")
m.place(LIB / "kenney-rpg/creak3.ogg", W["ran"] - 0.1, -14, note="gun tackle creaks")
m.place(UI / "glass_002.ogg", W["saw"] + 0.2, -15, note="the line of sight locks on")
