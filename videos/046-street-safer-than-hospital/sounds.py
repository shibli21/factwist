"""Sound for "Why the Street Was Safer Than the Hospital" (046-street-safer-than-hospital).
Run: python engine/tools/mix.py 046-street-safer-than-hospital
Times follow the flights (CUT) and the words (W) in timing.json; footstep times follow the walks in the place files.
Library sounds only (CC0, and the Kevin MacLeod music, CC BY 4.0)."""

WATERLIB = LIB / "rubberduck-water-40"

# Music: a subtle suspense bed under the whole video, rising to Jakob's death, low under the riddle and the answer,
# a little up as the doctors take offence, fading only in the last second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (CUT["s5"], -23), (W["autopsy"], -19), (W["died2"], -17), (W["fever2"] + 0.4, -18),
     (CUT["s6"] + 0.3, -24), (CUT["s8"], -23), (W["insulted"], -20), (CUT["s10"], -24), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: the street (flights 1, 4, 9), the running tap today (flight 10)
for a, b in (("s1", "s2"), ("s4", "s5"), ("s9", "s10")):
    m.place(OUTSIDE, CUT[a], -27, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="street ambience")
m.place(LIB / "horse-trotting/Trot.ogg", 0.2, -29, fade_in=0.6, fade_out=0.5, length=CUT["s2"] - 0.3, note="a horse trots past down the street (off screen)")
m.place(WATERLIB / "loop_water_02.ogg", CUT["s10"], -22, fade_in=0.15, fade_out=0.6, length=LENGTH - CUT["s10"], loop=True, note="the tap runs")

# Joins: a swish on the whip into the day street, and on the crash zoom into the riddle; the white flash is silent
m.place(SWISH / "swish-9.wav", CUT["s4"] - 0.09, -15, note="whip pan")
m.place(SWISH / "swish-4.wav", CUT["s6"] - 0.12, -16, note="push into the riddle")

# Pill labels pop
for at, f in ((W["vienna"], "drop_002"), (W["safer"], "confirmation_001"), (W["ten"], "error_004"), (W["twentyfive"], "confirmation_001"),
              (W["young"], "drop_002"), (W["never"], "confirmation_001"), (W["same2"] - 0.1, "error_004"), (W["firstward"], "drop_003"),
              (W["street3"], "drop_003"), (W["doctors"], "drop_002"), (W["smell"] + 0.2, "error_004"), (CUT["s7b"] + 0.25, "drop_002"),
              (W["never2"], "confirmation_001"), (W["chlorine"], "confirmation_001"), (W["april"], "error_004"), (W["july"], "confirmation_001"),
              (W["spring"] + 0.1, "confirmation_002"), (CUT["s9"] + 0.15, "drop_002"), (W["today"], "drop_002"), (W["washing"] - 0.1, "confirmation_001")):
    m.place(UI / f"{f}.ogg", at, -15, note="label pops")

# Flight 1: the porter points, the woman pleads (footfalls on the cobbles are off; nobody walks)
# Flight 2: the student and the mother walk down the corridor to WARD 1 (hospital.js, CUT.s2 - 0.5, about 0.5 s a step)
for i in range(10):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", CUT["s2"] + 0.1 + i * 0.52, -22, note="steps in the corridor")
# Flight 3: the pen on the register
m.place(RPG / "bookFlip1.ogg", CUT["s3"] + 0.2, -16, note="register page")
# Flight 4: Semmelweis walks up to the cart (street.js, CUT.s4 - 0.6)
for i in range(4):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", CUT["s4"] + 0.15 + i * 0.36, -20, note="his steps on the cobbles")
# Flight 5: the scalpel slips, Jakob flinches
m.place(IMPACT / "impactMetal_light_002.ogg", W["cut"] - 0.05, -10, note="scalpel on the slab")
m.place(IMPACT / "impactMetal_light_000.ogg", W["scalpel"], -14, note="scalpel again")
m.place(IMPACT / "impactPunch_medium_000.ogg", W["cut"] + 0.02, -13, note="Jakob jerks his hand back")
# Flight 6: the riddle
m.place(LIB / "kenney-jingles/jingles_PIZZI04.ogg", CUT["s6"] + 0.15, -11, note="the riddle sting")
# Flight 7: the students leave the table and walk straight over (hospital.js OUT = W.walked - 0.35, 1.8 m/s)
for i in range(7):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", W["walked"] - 0.2 + i * 0.4, -19, note="the students' steps")
m.place(WATERLIB / "slime_03.ogg", W["cutopen"], -17, note="the dead on their hands (the green glow)")
m.place(WATERLIB / "slime_07.ogg", W["smell"] + 0.7, -14, note="they show their hands")
# Flight 8: the scrub in the chlorine basin, the professors take offence
m.place(WATERLIB / "loop_water_01.ogg", CUT["s8"], -19, fade_in=0.1, fade_out=0.5, length=3.0, loop=True, note="scrubbing in the basin")
m.place(WATERLIB / "splash_04.ogg", W["scrub"], -15, note="hands in the water")
m.place(IMPACT / "impactWood_light_001.ogg", W["insulted"] - 0.1, -14, note="a professor's foot stamps")
# Flight 9: they laugh as he leaves
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["mocked"] - 0.15, -16, fade_out=0.5, length=1.8, note="the professors laugh")
for i in range(3):
    m.place(IMPACT / f"footstep_concrete_00{i}.ogg", CUT["s9"] + 0.15 + i * 0.45, -20, note="his steps out of the gate")
m.place(WATERLIB / "splash_02.ogg", W["washing"], -16, note="hands under the tap")
