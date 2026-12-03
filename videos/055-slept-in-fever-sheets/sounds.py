"""Sound for 055: a cue sheet. Run: python engine/tools/mix.py 055-slept-in-fever-sheets   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music bed holds one level at both ends, and the hut's night bed (crickets,
the stove) plays at one level under the opening and the closing flight, so the replay joins. No mosquito whine in the
first or last second, no whoosh at the loop point. Library sounds first; two generated: the night crickets and the
mosquito whine (the library has neither)."""

# Music: low and sober from the first instant to the last; up a little for the test and the bite, back down for the reveal
m.music(MUSIC, [(0.0, -24), (CUT["s4"], -24), (W["stink"], -21), (CUT["s5"] + 0.5, -23), (CUT["s7"], -23),
                (W["bit"], -19), (W["fever3"], -18), (W["recovered"], -21), (CUT["s8"], -24), (LENGTH, -24)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Hut one at night: crickets outside, the stove ticking (the same bed under the hook, the test and the loop back)
NIGHT = m.sfx / "night-crickets.mp3"
FIRE = LIB / "antum-fire/fire-1.wav"
for a, b in [(0.0, CUT["s2"]), (CUT["s4"], CUT["s5"]), (CUT["back"], LENGTH)]:
    ends = dict(fade_in=0 if a in (0.0, CUT["back"]) else 0.08, fade_out=0 if b == LENGTH else 0.1, length=b - a, loop=True)
    m.place(NIGHT, a, -25, note="night crickets outside the hut (generated)", **ends)
    m.place(FIRE, a, -31, note="the stove's fire", **ends)

# The hook: the blanket drawn up
m.place(RPG / "cloth2.ogg", 0.35, -24, note="blanket pulled up")
m.place(RPG / "cloth3.ogg", CUT["back"] + 0.6, -24, note="blanket pulled up (the loop back)")

# Havana, the old belief: a street, the fire basket crackling
m.place(OUTSIDE, CUT["s2"], -26, fade_in=0.05, fade_out=0.08, length=CUT["s2b"] - CUT["s2"], loop=True, note="Havana street")
m.place(FIRE, CUT["s2"], -20, fade_in=0.05, fade_out=0.08, length=CUT["s2b"] - CUT["s2"], loop=True, note="the fire basket")
for k in ["s2", "s5", "s6", "s9", "back"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# The hall, 1881: a murmur of the room, then they laugh him down
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["laughed"] - 0.1, -13, fade_in=0.05, fade_out=0.25, length=CUT["s3"] - W["laughed"] + 0.1, note="the delegates laugh")
m.place(UI / "click_002.ogg", W["blamed"], -20, note="jar held up")

# Camp Lazear: afternoon outdoors, Reed's steps; his hand on the chair
m.place(OUTSIDE, CUT["s3"], -25, fade_in=0.05, fade_out=0.08, length=CUT["s4"] - CUT["s3"], loop=True, note="camp ambience")
m.place(BIRDS, CUT["s3"], -30, fade_in=0.05, fade_out=0.08, length=CUT["s4"] - CUT["s3"], loop=True, note="birds")
for i in range(7):
    m.place(IMPACT / f"footstep_grass_00{i % 5}.ogg", CUT["s3"] + 0.2 + i * 0.5, -22, note="Reed's steps")
m.place(RPG / "creak2.ogg", W["jesse"] + 0.3, -22, note="the camp chair creaks under his hand")

# Hut one, the test: the sheet shaken out, the bedding, the run out of the door
for t in [W["first"], W["stuffed"] + 0.4, W["towels"], W["three"] + 0.4]:
    m.place(RPG / "cloth1.ogg", t, -18, note="a sheet shaken out")
m.place(RPG / "cloth4.ogg", W["sheets2"], -20, note="bedding")
for i in range(5):
    m.place(IMPACT / f"footstep_wood_00{i % 5}.ogg", W["run"] + i * 0.28, -17, note="running out over the boards")
m.place(RPG / "doorOpen_1.ogg", W["outside"] + 0.2, -19, note="the door bangs")

# Havana café: street, the paper, the laugh
m.place(OUTSIDE, CUT["s5"], -25, fade_in=0.05, fade_out=0.08, length=CUT["s6"] - CUT["s5"], loop=True, note="Havana street")
m.place(LIB / "owlish-home-202/Paper & Stationery/Stationery_02.wav", CUT["s5"] + 0.2, -16, note="the newspaper")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["nonsensical"], -15, fade_in=0.05, fade_out=0.2, length=CUT["s6"] - W["nonsensical"] + 0.05, note="the table laughs")

# Camp, morning: birds, the three stretch
m.place(BIRDS, CUT["s6"], -24, fade_in=0.05, fade_out=0.08, length=CUT["s7"] - CUT["s6"], loop=True, note="morning birds")
m.place(UI / "confirmation_001.ogg", W["all"], -15, note="pill: all healthy")

# Hut two: a quiet clean room; the jar opened; the mosquitoes' whine; the bite
m.place(GEN / "sfx100v2_loop_ambient_01.ogg", CUT["s7"], -32, fade_in=0.05, fade_out=0.08, length=CUT["s8"] - CUT["s7"], loop=True, note="room tone")
m.place(UI / "click_003.ogg", W["mosq3"] - 0.05, -17, note="the gauze comes off the jar")
WHINE = m.sfx / "mosquito-whine.mp3"
m.place(WHINE, W["mosq3"] + 0.1, -18, fade_in=0.4, fade_out=0.3, length=CUT["s7b"] - W["mosq3"] - 0.1, loop=True, note="mosquitoes whining (generated)")
m.place(IMPACT / "impactSoft_medium_000.ogg", W["bit"], -18, note="the bite")
m.place(UI / "error_004.ogg", W["christmas"] + 0.1, -18, note="pill: fever")
m.place(UI / "confirmation_002.ogg", W["recovered"], -15, note="pill: recovered")
m.place(UI / "confirmation_003.ogg", W["same"] - 0.3, -16, note="pill: stayed well")

# The reveal: the whine, the specks, the dial, the second bite
m.place(WHINE, CUT["s8"] + 0.3, -24, fade_in=0.4, fade_out=0.3, length=CUT["s9"] - CUT["s8"] - 0.3, loop=True, note="the giant mosquito (generated)")
m.place(UI / "error_002.ogg", W["doesnt"], -16, note="pill: nothing here")
m.place(LIB / "kenney-digital/phaserUp2.ogg", W["rides"], -22, note="the body turns see-through")
m.place(UI / "click_002.ogg", W["picks"], -15, note="pill: picks it up")
for k in range(6):
    m.place(UI / "tick_001.ogg", W["about"] + 0.1 + k * 0.18, -18, note="the dial turns")
m.place(UI / "click_003.ogg", W["passes"], -15, note="pill: passes it on")

# Havana, 1901: the barrel tipped out, the lid on, a calmer street
m.place(OUTSIDE, CUT["s9"], -24, fade_in=0.05, fade_out=0.1, length=CUT["back"] - CUT["s9"], loop=True, note="Havana street")
m.place(BIRDS, CUT["s9"], -28, fade_in=0.05, fade_out=0.1, length=CUT["back"] - CUT["s9"], loop=True, note="birds")
m.place(WATER / "loop_water_02.ogg", W["havana2"] + 0.4, -16, fade_in=0.15, fade_out=0.4, length=W["vanished"] - W["havana2"], loop=True, note="water pouring out of the barrel")
m.place(WATER / "splash_04.ogg", W["havana2"] + 0.5, -12, note="the first gush")
m.place(IMPACT / "impactWood_medium_001.ogg", W["went2"] + 1.05, -12, note="the lid goes on")
m.place(UI / "confirmation_001.ogg", W["fever4"], -15, note="pill: fever almost gone")
