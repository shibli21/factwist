"""Sound for "Why Japanese Train Drivers Point at Nothing" (007-pointing-drivers).
Run: python engine/tools/mix.py 007-pointing-drivers --wav-only   (from the workspace root)
Times follow the flights (CUT) and the word times (W) in timing.json; the few derived times are named after the
constants the place files use (places/line.js T_EB and the signal passes, places/lab.js T0 and STEP,
places/reveal.js T_EYE ...). Library sounds only; nothing generated."""

DIGI = LIB / "kenney-digital"
CAM = LIB / "owlish-home-202/Camera"
PEN = LIB / "owlish-home-202/Paper & Stationery"
ROLL = LIB / "yaroslav-car-pass/car1.wav"
LAUGH = LIB / "supergeek-laughter/ogalaughter_2.ogg"

# Music: the suspense bed under everything, rising through the dawn run to the red signal, low under the reveal,
# fading only in the last second
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s5"], -23), (W["brain"], -21), (W["green"], -19), (W["red"], -17),
     (CUT["s6"] + 0.4, -24), (CUT["s9"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# ---- beds ----
# the platform: open air and birds (flights 1, 3, 9)
for a, b in (("s1", "s2"), ("s3", "s4"), ("s9", "end")):
    m.place(OUTSIDE, CUT[a], -28, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="platform air")
    m.place(BIRDS, CUT[a], -30, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="birds")
# the line: the train rolling (flights 2, 4, 5), with rail-joint clicks in pairs (two bogies)
for a, b in (("s2", "s3"), ("s4", "s5"), ("s5", "s6")):
    m.place(ROLL, CUT[a], -23, fade_in=0.15, fade_out=0.25, length=CUT[b] - CUT[a], loop=True, note="train rolling")
    t = CUT[a] + 0.3
    while t < CUT[b] - 0.3:
        m.place(GEN / "sfx100v2_metal_02.ogg", t, -25, note="rail joint")
        m.place(GEN / "sfx100v2_metal_02.ogg", t + 0.17, -27, note="rail joint")
        t += 1.6
m.place(BIRDS, CUT["s5"], -31, fade_in=0.4, fade_out=0.3, length=CUT["s6"] - CUT["s5"], note="dawn birds")
# the reveal: a low machine hum under the models
m.place(GEN / "sfx100v2_loop_machine_01.ogg", CUT["s6"], -31, fade_in=0.3, fade_out=0.3, length=CUT["s7"] - CUT["s6"], loop=True, note="showroom hum")
# the 1990s test room: a quiet room tone
m.place(GEN / "sfx100v2_loop_ambient_01.ogg", CUT["s8"], -31, fade_in=0.2, fade_out=0.2, length=CUT["s9"] - CUT["s8"], loop=True, note="room tone")

# ---- the two whips (cab to platform at s3, the platform to the 1913 office at s7); the other joins are hard cuts and the
# one white flash into the dawn run stays silent ----
for i, cut in enumerate(("s3", "s7")):
    m.place(SWISH / f"swish-{(9, 7)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# ---- flight 1, the platform: a station melody, the clock on "all day" ----
m.place(LIB / "kenney-jingles/jingles_STEEL03.ogg", 0.15, -25, fade_out=0.4, note="station melody")
for i in range(3):
    m.place(UI / "tick_001.ogg", W["allDay"] + i * 0.5, -18, note="platform clock")
m.place(UI / "drop_001.ogg", W["allDay"], -16, note="ALL DAY label")

# ---- flight 2, the cab: the glove, signal A passing on "calls", the speedometer ----
m.place(LIB / "kenney-rpg/cloth1.ogg", W["raises"], -16, note="glove raised")
m.place(UI / "click_003.ogg", W["rightAt"], -14, note="point")
m.place(SWISH / "swish-5.wav", W["rightAt"] + 1.6, -19, note="signal A rushes past the camera (line.js SIG.A)")
m.place(UI / "confirmation_001.ogg", W["colour"], -15, note="SIGNAL: GREEN")
m.place(UI / "click_003.ogg", W["speedometer"], -15, note="point at the speedometer")
m.place(UI / "drop_002.ogg", W["speed"], -15, note="45 KM/H label")

# ---- flight 3, the platform: phones and a camera, laughter, the new driver ----
for i, dt in enumerate((0.0, 0.35, 0.8)):
    m.place(CAM / f"Camera_0{(1, 2, 1)[i]}.wav", W["film"] + dt, -12, note="visitors film")
m.place(UI / "drop_003.ogg", W["film"], -17, note="FILMED label")
m.place(LAUGH, W["laugh"] - 0.1, -17, fade_in=0.05, fade_out=0.4, length=1.5, note="visitors laugh")
m.place(UI / "question_001.ogg", W["ridiculous"], -16, note="SILLY? label")
for i in range(5):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", W["listening"] - 0.7 + i * 0.32, -21, note="visitors walk off")

# ---- flight 4, the cab: the crossing bell, the trainer, every signal ----
t = CUT["s4"] + 0.1
while t < CUT["s5"] - 0.2:
    m.place(IMPACT / "impactBell_heavy_001.ogg", t, -27, fade_out=0.1, length=0.35, note="level crossing bell")
    t += 0.42
m.place(UI / "click_003.ogg", W["trainer"], -15, note="the trainer points")
m.place(UI / "click_003.ogg", W["makes"] + 0.4, -15, note="the new driver points")
m.place(UI / "click_003.ogg", W["every1"] - 0.05, -15, note="and again")
m.place(UI / "confirmation_002.ogg", W["every1"] + 0.1, -16, note="EVERY SIGNAL")

# ---- flight 5, dawn: the skip, the brain on autopilot, green, red, the emergency brake (line.js T_EB) ----
T_EB = W["red"] - 0.3
m.place(UI / "error_004.ogg", W["skip"], -15, note="SKIPPED")
m.place(SWISH / "swish-6.wav", W["skip"] - 0.05, -20, note="signal S rushes past the camera, unpointed (line.js SIG.S)")
t = W["eyes"]
while t < W["green"] - 0.2:  # a slow heartbeat under the missed signal
    m.place(GEN / "sfx100v2_hit_01.ogg", t, -19, note="heartbeat")
    m.place(GEN / "sfx100v2_hit_01.ogg", t + 0.22, -23, note="heartbeat")
    t += 0.85
m.place(UI / "drop_004.ogg", W["thousand"], -16, note="1,000 TIMES label")
m.place(UI / "confirmation_003.ogg", W["green"], -14, note="GREEN, as the brain expects it")
m.place(DIGI / "lowThreeTone.ogg", W["but"] + 0.05, -9, note="the signal is really red")
m.place(UI / "error_006.ogg", W["red"] - 0.15, -12, note="RED")
m.place(GEN / "sfx100v2_metal_hit_01.ogg", T_EB + 0.05, -8, note="emergency brake slammed")
m.place(GEN / "sfx100v2_metal_01.ogg", T_EB + 0.12, -10, fade_out=0.2, note="wheels screech, sparks")
m.place(GEN / "sfx100v2_metal_05.ogg", T_EB + 0.35, -12, fade_out=0.2, note="wheels screech")

# ---- flight 6, the reveal (reveal.js): eye, autopilot, arm, mouth, ears, all four ----
m.place(DIGI / "phaserUp1.ogg", W["eyes2"] - 0.2, -17, note="the eye's beam reaches the lamp")
m.place(DIGI / "phaserDown2.ogg", W["autopilot"] - 0.4, -16, note="the lid droops, the beam wanders")
m.place(UI / "error_002.ogg", W["autopilot"] - 0.05, -17, note="AUTOPILOT")
m.place(LIB / "kenney-rpg/cloth2.ogg", W["arm"] - 0.3, -15, note="the arm swings up")
m.place(DIGI / "powerUp2.ogg", W["arm"] + 0.1, -16, note="the arm's beam")
for i in range(6):
    m.place(DIGI / "pepSound1.ogg", W["calling"] + 0.05 + i * 0.22, -22, note="rings of sound from the mouth")
m.place(DIGI / "powerUp5.ogg", W["mouth"] - 0.05, -17, note="the mouth's beam")
m.place(DIGI / "phaserUp3.ogg", W["ears"] - 0.15, -17, note="the ear lights")
m.place(DIGI / "threeTone1.ogg", W["four"] - 0.1, -11, note="all four agree")
m.place(UI / "confirmation_004.ogg", W["four"] + 0.1, -14, note="4 CHECKS AGREE")
for k, at in (("eyes", W["eyes2"]), ("arm", W["arm"]), ("mouth", W["mouth"]), ("ears", W["ears"])):
    m.place(UI / "drop_001.ogg", at, -18, note=f"{k.upper()} label")

# ---- flight 7, the 1913 office: the pen, a tap on the rule, the added line ----
m.place(PEN / "Stationery_05.wav", CUT["s7"], -16, fade_out=0.2, length=1.0, note="pen on paper")
m.place(LIB / "kenney-rpg/bookPlace1.ogg", W["rules"], -14, note="tap on the rule")
m.place(UI / "drop_002.ogg", W["y1913"], -14, note="1913 label")
m.place(PEN / "Stationery_06.wav", W["added"] - 0.1, -15, fade_out=0.2, length=1.2, note="he writes: AND POINT AT IT")

# ---- flight 8, the test room (lab.js: a lamp every STEP s from T0, the press at 0.6 of each step) ----
T0, STEP = CUT["s8"] - 1, 0.55
WRONG = {1, 4, 6, 9}
n = int((CUT["s8"] - 0.6 - T0) / STEP) + 1
while T0 + n * STEP < CUT["s9"] - 0.2:
    press = T0 + (n + 0.6) * STEP
    if press > CUT["s8"]:
        m.place(UI / "click_001.ogg", press, -20, note="buttons pressed")
        if (n % 10) in WRONG:
            m.place(UI / "error_004.ogg", press + 0.03, -19, note="look-only worker: wrong button")
    n += 1
m.place(UI / "drop_003.ogg", W["test"], -15, note="1990s TEST label")
m.place(UI / "maximize_003.ogg", W["almost"] - 0.1, -13, note="red bar rises")
m.place(UI / "maximize_005.ogg", W["almost"] + 0.25, -15, note="green bar rises, much shorter")
m.place(UI / "confirmation_002.ogg", W["eightyFive"], -13, note="ALMOST 85% FEWER")

# ---- flight 9, the platform: the whole point ----
m.place(LIB / "kenney-jingles/jingles_STEEL07.ogg", W["point2"] - 0.05, -18, fade_out=0.6, note="punchline sting")
