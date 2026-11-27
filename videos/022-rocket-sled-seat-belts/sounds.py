"""Sound for "The Rocket Sled That Changed Car Safety" (022-rocket-sled-seat-belts).
Run: python engine/tools/mix.py 022-rocket-sled-seat-belts --wav-only
Times follow the flights in timing.json (CUT) and the word times (W). The few derived times are the constants the place
files keep (named beside each line). Library sounds only: the library has no rocket, so the roar is thunder, fire and
rushing air layered. Edit the lines below and rerun; the picture is not rendered again."""

AIR = GEN / "sfx100v2_air_01.ogg"
THUNDER = GEN / "sfx100v2_thunder_01.ogg"
FIRE = LIB / "antum-fire/fire-1.wav"
CLICK = RPG / "metalLatch.ogg"

# derived times (the same expressions as in the place files)
B1_CLICK = W["strapped"] + 0.75                  # muroc.js B1[1]: the buckle shuts in the hook
WALK3 = W["doctor2"] - 0.15                      # muroc.js
B3_CLICK = WALK3 + 3.25                          # muroc.js B3[1]
FIRE_T = W["aboard"] + 2.5                       # muroc.js FIRE_T: the California sled fires
TAPS_DIAL = (W["hard"] - 0.12, W["hard"] + 0.22)  # lab.js
NEEDLE_T = W["stopped"] - 0.05                   # lab.js
B5_CLICK = W["buckle"] + 0.55                    # holloman.js B5[1]
FIRE5 = W["five"] - 0.12                         # holloman.js FIRE: nine rockets
TB = W["stopped2"] - 0.2                         # holloman.js TB: the scoop hits the water
STOP = TB + 1.4                                  # stopped dead
GO = W["keep"] - 0.25                            # reveal.js: the ghost slides forward
HELD = W["held"] - 0.1                           # reveal.js: the straps pull it back
CLICK_T = W["strapped2"]                         # drive.js CLICK_T: the car's lap belt shuts

# Music: a subtle suspense bed under the whole video, up for the 1954 run and the stop, a short dip after the stop,
# low again under the reveal, fading only in the last second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (CUT["s3"], -24), (FIRE_T, -21), (CUT["s4"], -23), (CUT["s5"], -22),
     (FIRE5, -20), (TB, -17), (STOP + 0.2, -17), (STOP + 0.9, -24), (CUT["s6"], -24), (CUT["s7"], -23),
     (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: desert air at both tracks, a quiet hum in the lab, birds on the street
m.place(OUTSIDE, CUT["s1"], -28, fade_in=0.3, fade_out=0.3, length=CUT["s2"] - CUT["s1"], loop=True, note="desert air, Muroc")
m.place(OUTSIDE, CUT["s3"], -28, fade_in=0.3, fade_out=0.3, length=CUT["s4"] - CUT["s3"], loop=True, note="desert air, Muroc")
m.place(GEN / "sfx100v2_loop_ambient_01.ogg", CUT["s2"], -29, fade_in=0.3, fade_out=0.3, length=CUT["s3"] - CUT["s2"], loop=True, note="workshop room tone")
m.place(GEN / "sfx100v2_loop_ambient_01.ogg", CUT["s4"], -29, fade_in=0.3, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="workshop room tone")
m.place(OUTSIDE, CUT["s5"], -27, fade_in=0.3, fade_out=0.3, length=CUT["s6"] - CUT["s5"], loop=True, note="desert air, Holloman")
m.place(BIRDS, CUT["s7"], -28, fade_in=0.3, fade_out=0.8, length=LENGTH - CUT["s7"], loop=True, note="street birds")

# Whip pans where the place changes (the white flashes are left silent)
for i, cut in enumerate(("s2", "s3", "s5")):
    m.place(SWISH / f"swish-{(9, 4, 6)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1: the straps come down and the buckle clicks; the mechanic arms the rockets (a hiss of vapour)
m.place(RPG / "clothBelt.ogg", B1_CLICK - 0.6, -18, note="webbing pulled down")
m.place(CLICK, B1_CLICK, -7, align="onset", note="harness buckle clicks shut")
m.place(GEN / "sfx100v2_air_02.ogg", W["rocket"] - 0.2, -22, note="vapour off the nozzles")

# Flight 2: the lab; he taps the cockpit frame, then the snapped strap
for at in (W["force"], W["force"] + 0.32):
    m.place(IMPACT / "impactMetal_light_001.ogg", at, -14, note="tap on the cockpit frame")
m.place(UI / "drop_001.ogg", W["sudden"], -15, note="SUDDEN STOP label")
m.place(GEN / "sfx100v2_hit_02.ogg", W["gave"], -12, note="SEAT GAVE WAY label")

# Flight 3: the officer's point, the climb in, the buckle, the rockets fire and the sled tears off
m.place(UI / "drop_002.ogg", W["california"], -15, note="CALIFORNIA label")
m.place(IMPACT / "impactMetal_light_003.ogg", W["climbed"] + 0.4, -16, note="boot on the sled deck")
m.place(CLICK, B3_CLICK, -9, align="onset", note="harness buckle, California")
m.place(THUNDER, FIRE_T - 0.05, -3, fade_out=0.3, length=CUT["s4"] - FIRE_T + 0.05, note="rocket roar (thunder layer)")
m.place(FIRE, FIRE_T, -9, fade_in=0.05, fade_out=0.2, length=CUT["s4"] - FIRE_T, loop=True, note="rocket roar (flame layer)")
m.place(AIR, FIRE_T + 0.1, -10, fade_out=0.3, length=CUT["s4"] - FIRE_T - 0.1, note="the sled rushes off")

# Flight 4: the medic's tape, the dial taps, the needle, his own chest
for i in range(4):
    m.place(RPG / ("cloth1.ogg" if i % 2 else "cloth2.ogg"), CUT["s4"] + 0.25 + i * 0.35, -18, note="cast being wrapped")
m.place(UI / "drop_003.ogg", W["wrist"], -15, note="BROKEN WRIST label")
for at in TAPS_DIAL:
    m.place(UI / "tick_002.ogg", at, -12, note="tap on the dummy's dial")
m.place(UI / "switch_004.ogg", NEEDLE_T, -12, note="needle swings into the red")
for at in (W["couldnt"] + 0.62, W["couldnt"] + 0.95):
    m.place(IMPACT / "impactSoft_medium_001.ogg", at, -15, note="tap on his own chest")

# Flight 5: 1954. The buckle; nine rockets; the run; the water brake; the stop; a quiet beat
m.place(UI / "drop_004.ogg", W["december"], -15, note="DECEMBER 1954 label")
m.place(RPG / "clothBelt2.ogg", B5_CLICK - 0.55, -18, note="webbing pulled down")
m.place(CLICK, B5_CLICK, -7, align="onset", note="harness buckle, Holloman")
m.place(IMPACT / "impactPunch_heavy_002.ogg", FIRE5, -6, note="rockets ignite")
m.place(THUNDER, FIRE5 - 0.05, -1, fade_out=0.4, length=TB - FIRE5 + 0.1, note="rocket roar (thunder layer)")
m.place(FIRE, FIRE5, -5, fade_in=0.05, fade_out=0.15, length=TB - FIRE5, loop=True, note="rocket roar (flame layer)")
m.place(AIR, FIRE5 + 0.6, -7, fade_in=0.3, fade_out=0.3, length=TB - FIRE5 - 0.5, loop=True, note="air rushing past")
m.place(UI / "confirmation_002.ogg", W["thirtyTwo"], -15, note="632 MPH label")
m.place(IMPACT / "impactPunch_heavy_004.ogg", TB, -3, note="the scoop hits the water")
m.place(WATER / "splash_01.ogg", TB, -5, note="water brake: spray")
m.place(WATER / "splash_05.ogg", TB + 0.35, -7, note="water brake: spray")
m.place(WATER / "splash_03.ogg", TB + 0.75, -9, note="water brake: spray")
m.place(WATER / "loop_water_01.ogg", TB + 0.2, -14, fade_out=0.8, length=2.0, note="spray falling")
m.place(GEN / "sfx100v2_metal_hit_01.ogg", STOP, -10, note="stopped dead")
m.place(UI / "error_004.ogg", W["under"], -17, note="UNDER 1.5 SECONDS label")

# Flight 6: the reveal
m.place(IMPACT / "impactPlate_heavy_001.ogg", W["stopped3"], -9, note="the model stops dead")
m.place(GEN / "sfx100v2_air_02.ogg", GO, -14, note="the ghost body slides forward")
m.place(UI / "error_002.ogg", W["keep"], -16, note="KEEPS GOING label")
m.place(IMPACT / "impactSoft_heavy_002.ogg", HELD + 0.1, -9, note="the straps take the load")
for at in (W["several"], W["strong"], W["parts"]):
    m.place(UI / "drop_002.ogg", at, -14, note="SHOULDERS / LAP / THIGHS")
m.place(UI / "confirmation_001.ogg", W["stayed"], -14, note="SEAT HELD")

# Flight 7: the street; he lifts the belt, it clicks shut on "strapped"
m.place(RPG / "beltHandle1.ogg", W["seatBelts"] - 0.2, -17, note="belt lifted")
m.place(UI / "drop_001.ogg", W["seatBelts"], -16, note="SEAT BELTS label")
m.place(CLICK, CLICK_T, -5, align="onset", note="lap belt clicks shut")
