"""Sound for "The Building That Turned Around" (002-building-turned).
Run: python engine/tools/mix.py 002-building-turned --wav-only     (the full render is queued centrally)
Times follow the places in timing.json (CUT) and the word times (W).
Edit the lines below to adjust timing or levels and rerun; the picture is not rendered again.
Generated sounds in audio/sfx/ were made for the first version of this video (ElevenLabs, 2026-11-23) and reused."""

# Music: a subtle suspense bed from the first second to the last, rising through the cup test to the week that
# changes nothing, low again under the reveal, a lift for the turn, fading only in the final second
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s5"] - 0.1, -23), (CUT["s6"] - 0.1, -21), (W["stillNothing"], -17), (CUT["s7"] - 0.2, -18), (CUT["s7"] + 0.7, -24), (W["turned"] - 0.3, -22), (W["phonesNever"], -21), (56.08, -24), (LENGTH - 0.7, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: street air on every street visit; the telephone exchange murmur in the office; the work site under the push
for a, b in ((CUT["s1"], CUT["s3"]), (CUT["s5"], CUT["s6"]), (CUT["s7"], CUT["s8"]), (CUT["s9"], CUT["end"])):
    m.place(OUTSIDE, a, -27, fade_in=0.2, fade_out=0.3, length=b - a, loop=True, note="street air")
for a, b in ((CUT["s4"], CUT["s5"]), (CUT["s6"], CUT["s7"])):
    m.place(m.sfx / "exchange.mp3", a, -28, fade_in=0.2, fade_out=0.3, length=b - a, loop=True, note="generated: switchboard bells, office bed")
m.place(GEN / "sfx100v2_loop_construction_site.ogg", CUT["s5"], -27, fade_in=0.2, fade_out=0.3, length=CUT["s6"] - CUT["s5"], loop=True, note="work site")

# Whip pans where the place changes (the one white flash, into the cutaway, is left silent; the rest are hard cuts)
for i, at in enumerate((CUT["s3"], CUT["s5"])):
    m.place(SWISH / f"swish-{(9, 4)[i]}.wav", at - 0.09, -15, note="whip pan")

# s1 (0.00-5.22): the building on its rollers, a jack being pumped, a phone answered inside
m.place(m.sfx / "roller-rumble.mp3", 0.00, -15, fade_out=0.5, length=5.2, note="generated: rollers under the building")
for at in (0.8, 2.4, 4.0):
    m.place(RPG / "metalClick.ogg", at, -16, note="jack lever stroke")
m.place(UI / "drop_002.ogg", W["n11000"], -15, note="11,000 TONS label")
m.place(UI / "drop_003.ogg", W["n600"], -15, note="600 INSIDE label")
m.place(m.sfx / "phone-ring.mp3", 3.55, -20, fade_out=0.3, length=0.9, note="generated: a phone rings inside, answered")

# s2 (5.22-13.74): 1930; the crane draws its ball back; the phones would go quiet
m.place(UI / "drop_001.ogg", W["y1930"], -14, note="1930 label")
m.place(RPG / "creak2.ogg", W["knock"] - 0.1, -14, note="crane cable creaks as the ball is drawn back")
m.place(SWISH / "swish-3.wav", W["knock"] + 0.45, -18, note="the wrecking ball swings")
m.place(m.sfx / "phone-ring.mp3", W["phones"] - 0.55, -14, fade_out=0.12, length=0.65, note="generated: a ring cut off")
m.place(UI / "error_004.ogg", W["phones"], -14, note="PHONES GO QUIET label")

# s3 (13.74-22.06): the boardroom. The model turned, the laugh, the plate spun
m.place(UI / "drop_003.ogg", W["kurt"], -16, note="KURT VONNEGUT SR. label")
m.place(RPG / "creak3.ogg", W["turn"] - 0.1, -15, note="model turned on the plan")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["laughed"] - 0.1, -11, fade_out=0.4, length=1.6, note="the managers laugh")
m.place(m.sfx / "plate-spin.mp3", W["spin"] - 0.05, -10, fade_out=0.3, length=2.0, note="generated: plate spinning and wobbling down")

# s4 (22.06-26.52): the cup set down
m.place(IMPACT / "impactPlate_light_000.ogg", W["desk"], -12, note="cup and saucer on the desk")
for i in range(9):
    m.place(UI / f"click_00{1 + i % 5}.ogg", 22.36 + i * 0.47, -24, note="typewriter")

# s5 (26.52-30.74): jacks lift, it settles on the rollers, the push jack starts it moving
for i in range(4):
    m.place(RPG / "metalClick.ogg", W["lifted"] - 0.15 + i * 0.42, -12, note="lift jack stroke")
m.place(m.sfx / "lift-groan.mp3", W["lifted"], -9, fade_out=0.5, length=1.8, note="generated: building groans as it lifts")
m.place(IMPACT / "impactPlate_heavy_002.ogg", W["onRollers"], -9, note="settles onto the rollers")
for i in range(3):
    m.place(RPG / "metalClick.ogg", W["began"] + i * 0.5, -13, note="push jack stroke")
m.place(m.sfx / "roller-rumble.mp3", W["began"] + 0.2, -12, fade_in=0.3, fade_out=0.3, length=CUT["s6"] - W["began"], note="generated: it starts to roll")

# s6 (30.74-39.45): the clock races all morning; not a ripple; the ledge; still nothing; a week of pages
for i in range(14):
    m.place(UI / "click_002.ogg", W["watched"] + i * 0.12, -24, note="the clock races")
m.place(UI / "confirmation_001.ogg", W["notRipple"], -15, note="NOT A RIPPLE label")
m.place(IMPACT / "impactPlate_light_001.ogg", 34.46, -15, note="cup lifted off the desk")
for i, at in enumerate((34.89, 35.29, 35.69, 36.09)):
    m.place(IMPACT / f"footstep_wood_00{i}.ogg", at, -21, note="footsteps to the window")
m.place(IMPACT / "impactPlate_light_002.ogg", 36.59, -12, note="cup on the window ledge")
m.place(UI / "confirmation_002.ogg", W["stillNothing"], -15, note="STILL NOTHING label")
for i in range(6):
    m.place(RPG / f"bookFlip{1 + i % 3}.ogg", 37.61 + i * 0.22, -17, note="calendar pages flip")
for i, at in enumerate((37.34, 37.77, 38.17, 38.56)):
    m.place(IMPACT / f"footstep_wood_00{(i + 2) % 5}.ogg", at, -22, note="footsteps back to the desk")

# s7 (39.45-44.08): the corner creeps; a snail overtakes it
m.place(m.sfx / "roller-rumble.mp3", CUT["s7"], -21, fade_in=0.2, fade_out=0.3, length=CUT["s8"] - CUT["s7"], note="generated: rollers, very low")
m.place(UI / "drop_002.ogg", W["n15"], -14, note="15 INCHES AN HOUR label")
m.place(LIB / "joedeshon-slide-whistle/79671__joedeshon__slide-whistle-down-01.wav", W["snail"] - 0.2, -18, fade_out=0.3, note="the snail goes past")

# s8 (44.08-47.90): the cutaway. The lines grow, flex and stretch
m.place(UI / "maximize_004.ogg", W["longer"] - 0.1, -14, note="lines grow longer")
m.place(UI / "drop_001.ogg", W["longer"], -15, note="MADE LONGER label")
m.place(UI / "drop_003.ogg", W["flexible"], -15, note="FLEXIBLE label")
m.place(RPG / "creak1.ogg", W["stretched"], -15, note="lines stretch as it turns")

# s9 (47.90-58.93): people come and go over the walkway; it turns 90 degrees; the phones never stop
for i, at in enumerate((48.48, 48.88, 49.27, 49.67, 50.07, 50.47, 50.87, 51.26)):
    m.place(STEPS_WOOD[i % 4], at, -20, note="footsteps on the walkway")
m.place(SWISH / "swish-6.wav", 52.03, -16, note="the camera rises")
m.place(m.sfx / "roller-rumble.mp3", 52.09, -9, fade_in=0.2, fade_out=0.6, length=2.6, note="generated: the turn, time-lapsed")
m.place(UI / "drop_004.ogg", W["n90"], -13, note="90 degrees label")
m.place(UI / "drop_002.ogg", W["about"], -15, note="ABOUT A MONTH label")
m.place(m.sfx / "phone-ring.mp3", W["phonesNever"] - 0.1, -11, fade_out=0.4, length=1.6, note="generated: a phone rings, the phones never stopped")
m.place(m.sfx / "exchange.mp3", W["phonesNever"], -25, fade_in=0.4, fade_out=0.6, length=CUT["end"] - W["phonesNever"], note="generated: switchboard bells under the end")
m.place(UI / "drop_003.ogg", W["n600b"], -14, note="600 PEOPLE label")
