"""Sound for "Why the Street Was Safer Than the Hospital" (046-street-safer-than-hospital), the looping version.
Run: python engine/tools/mix.py 046-street-safer-than-hospital
Times follow the flights (CUT) and the words (W) in timing.json; footstep times follow the walks in the place files.
The video loops (timing.json "loop": true): the music holds one level at both ends and the street ambience runs into
the last frame and out of the first, so the replay joins. Library sounds only (CC0, and the Kevin MacLeod music, CC BY 4.0)."""

WATERLIB = LIB / "rubberduck-water-40"
HANDS = W["still"] + 0.2  # the students show their hands (hospital.js HANDS = W.still - 0.55 + 0.75)

# Music: one level at both ends (the loop); up to Jakob's death, down under the scrub, a little up as the doctors take
# offence, low under the riddle and the answer, up a touch as they mock him, back to the seam level for today
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -24), (CUT["s5"], -23), (W["autopsy"], -19), (W["died2"], -17), (W["fever2"] + 0.4, -18),
     (CUT["s8"] + 0.3, -24), (W["insulted"], -21), (W["kill"], -21), (CUT["s6"] + 0.3, -24), (CUT["s7"], -23),
     (W["mocked"], -21), (CUT["s10"] + 0.3, -24), (LENGTH, -24)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: the street (flights 1, 4, 9 and the closing loop shot), the running tap today (flight 10)
m.place(OUTSIDE, 0.0, -27, fade_in=0, fade_out=0.3, length=CUT["s2"], loop=True, note="street ambience (from frame 0)")
for a, b in (("s4", "s5"), ("s9", "s10")):
    m.place(OUTSIDE, CUT[a], -27, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="street ambience")
m.place(OUTSIDE, CUT["back"], -27, fade_in=0.2, fade_out=0, length=LENGTH - CUT["back"], loop=True, note="street ambience (into the seam)")
m.place(WATERLIB / "loop_water_02.ogg", CUT["s10"], -22, fade_in=0.15, fade_out=0.3, length=CUT["back"] - CUT["s10"], loop=True, note="the tap runs")

# Joins: a swish on the whip into the day street, and on the push into the riddle; the white flash is silent
m.place(SWISH / "swish-9.wav", CUT["s4"] - 0.09, -15, note="whip pan")
m.place(SWISH / "swish-4.wav", CUT["s6"] - 0.12, -16, note="push into the riddle")

# Pill labels pop
for at, f in ((W["vienna"] - 0.1, "drop_002"), (W["safer"], "confirmation_001"), (W["ten"], "error_004"), (W["twentyfive"], "confirmation_001"),
              (W["young"], "drop_002"), (W["never"], "confirmation_001"), (W["same2"] - 0.1, "error_004"),
              (W["chlorine"], "confirmation_001"), (W["april"], "error_004"), (W["july"], "confirmation_001"),
              (W["firstward"], "drop_003"), (W["street3"], "drop_003"), (W["doctors"], "drop_002"), (HANDS - 0.1, "error_004"),
              (CUT["s7b"] + 0.25, "drop_002"), (W["never2"], "confirmation_001"), (CUT["s9"] + 0.15, "drop_002"),
              (W["today"] + 0.05, "drop_002"), (W["washing"] - 0.1, "confirmation_001")):
    m.place(UI / f"{f}.ogg", at, -15, note="label pops")

# Flight 2: the student and the mother walk down the corridor to WARD 1 (hospital.js, CUT.s2 - 0.5, about 0.5 s a step)
for i in range(10):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", CUT["s2"] + 0.1 + i * 0.52, -22, note="steps in the corridor")
# Flight 3: the pen on the register
m.place(RPG / "bookFlip1.ogg", CUT["s3"] + 0.2, -16, note="register page")
# Flight 4: Semmelweis walks up to the cart (street.js, CUT.s4 - 0.6)
for i in range(4):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", CUT["s4"] + 0.15 + i * 0.36, -20, note="his steps on the cobbles")
# Flight 5: the scalpel slips ("nicked"), Jakob flinches
m.place(IMPACT / "impactMetal_light_002.ogg", W["cut"] - 0.05, -10, note="scalpel on the slab")
m.place(IMPACT / "impactMetal_light_000.ogg", W["scalpel"], -14, note="scalpel again")
m.place(IMPACT / "impactPunch_medium_000.ogg", W["cut"] + 0.02, -13, note="Jakob jerks his hand back")
m.place(RPG / "knifeSlice.ogg", W["cut"] - 0.02, -8, note="the scalpel nicks his hand (QA r1-8)")
# Flight 8 (now before the riddle): the scrub in the chlorine basin, the professors take offence, one scoffs
m.place(WATERLIB / "loop_water_01.ogg", CUT["s8"], -19, fade_in=0.1, fade_out=0.5, length=3.0, loop=True, note="scrubbing in the basin")
m.place(WATERLIB / "splash_04.ogg", W["scrub"], -15, note="hands in the water")
m.place(IMPACT / "impactWood_light_001.ogg", W["insulted"] - 0.1, -14, note="a professor's foot stamps")
# Flight 6: the riddle
m.place(LIB / "kenney-jingles/jingles_PIZZI04.ogg", CUT["s6"] + 0.15, -11, note="the riddle sting")
# Flight 7: the students leave the table and walk straight over (hospital.js OUT = W.walked - 0.5, 2.0 m/s)
for i in range(7):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", W["walked"] - 0.35 + i * 0.36, -19, note="the students' steps")
m.place(WATERLIB / "slime_03.ogg", W["cutopen"], -17, note="the dead on their hands (the green glow)")
m.place(WATERLIB / "slime_07.ogg", HANDS, -14, note="they show their hands")
# Flight 9: they laugh as he leaves
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["mocked"] - 0.15, -16, fade_out=0.4, length=1.5, note="the professors laugh")
for i in range(3):
    m.place(IMPACT / f"footstep_concrete_00{i}.ogg", CUT["s9"] + 0.1 + i * 0.42, -20, note="his steps out of the gate")
# Flight 10: today
m.place(WATERLIB / "splash_02.ogg", W["washing"], -16, note="hands under the tap")
