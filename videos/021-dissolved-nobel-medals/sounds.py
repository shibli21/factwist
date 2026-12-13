"""Sound for "The Nobel Medals the Nazis Couldn't Find" (021-dissolved-nobel-medals), the Ricks Clips rebuild (script v2).
Run: python engine/tools/mix.py 021-dissolved-nobel-medals --wav-only   (the full render runs it without --wav-only)
The mix follows the Ricks Clips study (research/RicksClips3000/top5.md, section 6): a plucked suspense bed about 17 dB
under the voice from the first frame to the last, up about 4 dB for the 1943 search (the climax), down under the reveal,
stopping at the end without a long fade; 3 to 4 effects every 10 s on in-world events and key nouns; an ambience bed per
place; dissolves, cuts and the flash silent; a soft whoosh on the push join into the jar. Event times come from W and CUT,
or from the constants in the place files (named beside each line). Library sounds only (CC0, the music CC BY 4.0)."""

# Music: Investigations (pizzicato mystery), -17 dB; -14 through 1943; -20 under the reveal; back to -17; a hard stop
m.music(
    LIB / "music/bgm-investigations.mp3",
    [(0.0, -17), (CUT["y1943"] - 0.2, -17), (CUT["y1943"] + 0.15, -14), (W["nothing"], -13), (CUT["reveal"] + 0.3, -20),
     (W["see"], -20), (CUT["back"] + 0.4, -17), (W["sameGold"], -16), (LENGTH - 0.12, -16), (LENGTH, -40)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Ambience beds, one per place visit
def bed(path, a, b, gain, note):
    m.place(path, a - 0.15, gain, fade_in=0.15, fade_out=0.2, length=b - a + 0.3, loop=True, note=note)
room = GEN / "sfx100v2_loop_ambient_01.ogg"
for a, b in ((CUT["hook"] + 0.15, CUT["office"]), (CUT["acid"], CUT["y1943"]), (CUT["search"], CUT["reveal"]), (CUT["back"], CUT["press"])):
    bed(room, a, b, -30, "lab room tone")
bed(room, CUT["office"], CUT["garden"], -31, "office room tone")
bed(OUTSIDE, CUT["hook"] + 0.15, CUT["office"], -30, "the street through the lab window")
bed(OUTSIDE, CUT["garden"], CUT["acid"], -27, "garden air")
bed(BIRDS, CUT["garden"], CUT["acid"], -28, "birds in the garden")
bed(OUTSIDE, CUT["y1943"], CUT["search"], -24, "winter street air")
bed(GEN / "sfx100v2_loop_machine_02.ogg", CUT["reveal"], CUT["back"], -32, "the glowing jar's hum")
bed(GEN / "sfx100v2_loop_ambient_03.ogg", CUT["press"], CUT["y1952"], -30, "workshop and furnace")
m.place(LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav", W["franck2"] - 0.3, -25, fade_in=0.4, fade_out=0.25, length=LENGTH - W["franck2"] + 0.3, note="applause in the hall")

# Marching boots: two files a little out of step, far off and muffled through glass
def march(t0, t1, gain, note, kind="concrete", step=0.36):
    t, i = t0, 0
    while t < t1:
        for k, off in enumerate((0.0, 0.05)):
            m.place(IMPACT / f"footstep_{kind}_00{(i + k) % 5}.ogg", t + off, gain - 2 * k, note=note)
        t += step
        i += 1
march(W["outside"], CUT["office"] - 0.1, -24, "boots in the street, through the lab window")
march(W["they"] + 1.3, W["serious"], -27, "boots in the street, through Bohr's window")
march(CUT["y1943"] + 0.05, CUT["search"] - 0.05, -14, "boots in the snow", kind="snow")

# 1. The hook (lab.js: REL = 0.32 and 1.5, FALL 0.21, SINK 0.35): two splashes, two clinks on the glass bottom
for t0 in (0.32, 1.5):
    m.place(LIB / "rubberduck-water-40/splash_02.ogg", t0 + 0.21, -9, align="onset", note="a medal enters the acid")
    m.place(IMPACT / "impactGlass_light_001.ogg", t0 + 0.21 + 0.35, -16, note="the medal settles on the glass")
m.place(LIB / "rubberduck-water-40/loop_bubbles_1.ogg", 0.55, -27, fade_in=0.3, fade_out=0.3, length=CUT["office"] - 0.55, loop=True, note="the acid fizzing")
m.place(RPG / "cloth2.ogg", W["purpose"] + 0.05, -16, note="hands on hips")

# 2. The office: the calendar, then a glint on each name
m.place(RPG / "bookPlace1.ogg", W["y1940"] - 0.05, -17, note="the desk calendar")
m.place(UI / "glass_005.ogg", W["laue"], -17, note="glint on LAUE")
m.place(UI / "glass_006.ogg", W["franck"], -17, note="glint on FRANCK")

# 3. Bohr (office.js: LIFT = W.bohr + 0.1; TURN = W.laues - 0.15 to W.name + 0.05): lifted, the shock, laid back, the glint
m.place(RPG / "handleCoins.ogg", W["bohr"] + 0.1, -15, note="Bohr lifts the medal out of its box")
m.place(UI / "drop_002.ogg", W["serious"] + 0.05, -15, note="the sweat drop")
m.place(RPG / "handleCoins2.ogg", W["name"] + 0.03, -16, note="the medal laid back in its box, name up")
m.place(UI / "glass_004.ogg", W["engraved"], -16, note="glint on the engraved name")

# 4. The garden (garden.js: DIG = W.bury - 0.45, W.bury, W.bury + 0.38): three trowel strokes; the head shake
for k, t0 in enumerate((W["bury"] - 0.45, W["bury"], W["bury"] + 0.38)):
    m.place(IMPACT / f"impactSoft_medium_00{k}.ogg", t0, -12, note="trowel into the soil")
m.place(UI / "error_004.ogg", W["no"] - 0.05, -18, note="Bohr: no")
m.place(UI / "drop_003.ogg", W["dug"] + 0.05, -16, note="Hevesy's sweat drop")

# 5. The acid (lab.js: pickUp at W.reached - 0.15, grabbed 0.36 s later): the bottle lifted; the colleague laughs
m.place(IMPACT / "impactGlass_medium_002.ogg", W["reached"] + 0.21, -15, note="the acid bottle lifted")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["laughed"], -19, fade_out=0.3, length=0.75, note="the colleague's laugh (short, under the narration)")

# 6. Aqua regia (lab.js: putDown at W.but - 0.2, lands 0.36 s later; FADE 31.62-33.33; the jar: PICK in lab.js)
m.place(IMPACT / "impactGlass_heavy_001.ogg", W["but"] + 0.16, -12, note="the bottle set down, label first")
m.place(UI / "error_002.ogg", W["eats"] - 0.02, -13, note="the colleague's '!'")
m.place(LIB / "rubberduck-water-40/loop_bubbles_02.ogg", CUT["regia"], -21, fade_in=0.3, fade_out=0.6, length=W["away"] + 0.4 - CUT["regia"], loop=True, note="the medals fizzing away")
m.place(UI / "maximize_004.ogg", W["faded"], -18, note="the medals fade")
m.place(UI / "confirmation_002.ogg", W["orange"], -16, note="the orange glow")
m.place(IMPACT / "impactGlass_light_003.ogg", W["hevesy3"] - 0.21, -16, note="the jar lifted")
m.place(IMPACT / "impactGlass_medium_004.ogg", 36.30, -11, note="the jar set on the shelf")
for i in range(3):
    m.place(IMPACT / f"footstep_wood_00{i}.ogg", W["hevesy3"] - 0.1 + i * 0.3, -21, note="Hevesy's steps")

# 7. 1943: a heavy hit on the cut into the cold (the climax starts), the door's lanterns, boots (above)
m.place(IMPACT / "impactPunch_heavy_000.ogg", CUT["y1943"], -9, align="onset", note="the climax: the cut into 1943")
m.place(UI / "drop_004.ogg", W["y1943"], -16, note="the notice: DEC 1943")

# 8. The search (lab.js '43': A pulls the cabinet drawer CUT.search - 0.45 to - 0.05 and rummages at W.searched + 0.2,
# + 0.6, W.carefully + 0.15, + 0.55; B taps the bench at W.searched, + 0.4, W.carefully + 0.1, + 0.5; papers fly from B
# from W.searched every 0.3 s, from A 0.15 s later; on "nothing" A strokes his chin, puzzled, and B shrugs)
m.place(IMPACT / "impactPunch_medium_001.ogg", CUT["search"], -12, align="onset", note="the cut to the search")
m.place(RPG / "doorOpen_1.ogg", CUT["search"] - 0.05, -15, note="the cabinet drawer yanked open (the cut lands on it)")
for t0 in (W["searched"], W["searched"] + 0.4, W["carefully"] + 0.1, W["carefully"] + 0.5):
    m.place(RPG / "bookPlace2.ogg", t0, -17, note="B: the bench searched")
for t0 in (W["searched"] + 0.2, W["searched"] + 0.6, W["carefully"] + 0.15, W["carefully"] + 0.55):
    m.place(RPG / "cloth3.ogg", t0, -19, note="A: rummaging in the drawer")
for i in range(5):
    m.place(RPG / f"bookFlip{1 + i % 3}.ogg", W["searched"] + i * 0.3, -18, note="papers thrown (B)")
for i in range(4):
    m.place(RPG / f"bookFlip{1 + (i + 1) % 3}.ogg", W["searched"] + 0.15 + i * 0.3, -21, note="papers thrown (A)")
m.place(UI / "question_001.ogg", W["nothing"] + 0.05, -16, note="A, puzzled; the jar in plain sight behind him")

# 9. The reveal: a soft whoosh on the push into the jar; the atoms gather, burst, shrink
m.place(SWISH / "swish-4.wav", CUT["reveal"] - 0.12, -22, note="the push into the jar (soft)")
m.place(UI / "confirmation_003.ogg", W["gold3"] + 0.1, -15, note="the atoms light up and gather")
m.place(UI / "glass_006.ogg", W["left3"], -16, note="the second medal forms")
m.place(UI / "glass_002.ogg", W["broken"], -14, note="the medals burst into atoms")
for i in range(6):
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_004.ogg"), W["small"] + i * 0.08, -24, note="sparks too small to see")

# 10. After the war (the flash is silent): his steps through the door; a chime as he sees the jar
for i in range(5):
    m.place(IMPACT / f"footstep_wood_00{i % 5}.ogg", CUT["back"] + 0.2 + i * 0.42, -18, note="Hevesy walks in")
m.place(UI / "glass_005.ogg", W["still"], -15, note="the jar, still on the shelf")

# 11. The gold (lab.js: pickUp of the dish at W.pulled - 0.4)
m.place(IMPACT / "impactPlate_light_002.ogg", W["pulled"] - 0.04, -15, note="the dish lifted")
m.place(UI / "confirmation_001.ogg", W["gold4"], -14, note="glint on the gold")

# 12. The workshop (mint.js: the lever reaches the bottom on "struck")
m.place(RPG / "creak2.ogg", W["struck"] - 0.45, -17, note="the press lever hauled")
m.place(IMPACT / "impactMetal_heavy_002.ogg", W["struck"], -5, align="onset", note="the press strikes the medal")
m.place(UI / "glass_006.ogg", W["medals4"], -15, note="glints on both new medals")

# 13. The ceremony (ceremony.js: GIVE = W.franck2 - 0.5 to + 0.25)
m.place(RPG / "handleSmallLeather2.ogg", W["franck2"] - 0.2, -17, note="the box handed over")
m.place(UI / "glass_004.ogg", W["medal5"], -16, note="glint as he lifts it")
m.place(UI / "confirmation_003.ogg", W["sameGold"], -12, note="the flash on the medal: same gold")
