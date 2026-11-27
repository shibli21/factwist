"""Sound for "The Bird That Quieted Japan's Bullet Train" (029-bird-silenced-bullet-train).
Run: python engine/tools/mix.py 029-bird-silenced-bullet-train   (render.mjs runs it after the render)
Times come from timing.json (W, CUT). The event times below repeat, in Python, the constants the place files export
(the name and the file are given beside each), so a retime of W moves picture and sound together.
Library sounds only (CC0), plus the music bed (CC BY 4.0, Kevin MacLeod)."""

CAR = m.sfx / "train-pass.wav"   # 4 s cut from the library's "Car 1" (yaroslav-car-pass/car1.wav, CC0) round its loudest moment
PEAK = 1.6                        # seconds into train-pass.wav where the pass is loudest (measured)
THUNDER = GEN / "sfx100v2_thunder_01.ogg"            # a deep rumble: the low half of the tunnel boom
AIR = [GEN / f"sfx100v2_air_0{i}.ogg" for i in (1, 2, 3)]

# exported event times (see the place files)
ENTRY = [W["saw"] + 0.05, W["water"], W["beak3"] - 0.05]       # places/pond.js ENTRY: the beak goes into the water
PASS = W["nineties"] - 0.15                                     # places/mountains.js PASS: the test train passes the camera
IN3 = W["into"] + 0.15                                          # places/portal.js IN3: the test train enters the tunnel
BANG = [W["bang"], W["bigger"]]                                 # places/portal.js BANG: the two tunnel booms
OUT3 = BANG[0] + 0.55                                           # places/portal.js OUT3: the test train bursts out
FIRE = [W["fired"] + 0.4, W["shape"] + 0.15]                    # places/lab.js FIRE: the models leave the launcher
RUN = 1.0                                                       # places/lab.js RUN: seconds down the pipe
OUT6 = W["y1997"] + 0.15                                        # places/portal.js OUT6: the long nose comes out quietly
STARE = W["stared"]                                             # places/portal.js STARE: the nose passes the colleague
EA = W["shoves"]                                                # places/reveal.js EA: the blunt model reaches the mouth
BURST = W["pressureWave"] - 0.1                                 # places/reveal.js BURST: the wall bursts out of tunnel A
EB = W["tapered"] + 0.2                                         # places/reveal.js EB: the long nose reaches tunnel B
PUFF = W["wave2"] + 0.45                                        # places/reveal.js PUFF: the gentle wave comes out of B

# Music: the suspense bed from the first second to the last, about -24, up to -17 at the booms, back under the reveal
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (CUT["s3"], -23), (BANG[0] - 0.4, -20), (BANG[0] + 0.3, -17), (BANG[1] + 0.6, -17),
     (CUT["s4"], -23), (CUT["s6"], -22), (CUT["s7"], -24), (BURST, -21), (CUT["s8"], -24), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: pond birds (flights 1, 4, 8); outdoors at the line and the village (2, 3, 6); a machine hum in the test hall (5)
m.place(BIRDS, CUT["s1"], -26, fade_in=0.3, fade_out=0.3, length=CUT["s2"] - CUT["s1"], loop=True, note="pond birds")
m.place(BIRDS, CUT["s4"], -26, fade_in=0.3, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="pond birds")
m.place(BIRDS, CUT["s8"], -27, fade_in=0.2, fade_out=0.6, length=LENGTH - CUT["s8"], loop=True, note="pond birds")
m.place(OUTSIDE, CUT["s2"], -28, fade_in=0.3, fade_out=0.3, length=CUT["s4"] - CUT["s2"], loop=True, note="outdoors: valley and village")
m.place(OUTSIDE, CUT["s6"], -28, fade_in=0.3, fade_out=0.3, length=CUT["s7"] - CUT["s6"], loop=True, note="outdoors: village and lookout")
m.place(GEN / "sfx100v2_loop_machine_01.ogg", CUT["s5"], -29, fade_in=0.3, fade_out=0.3, length=CUT["s6"] - CUT["s5"], loop=True, note="test hall hum")

# Whip pans where the place changes (the white flashes are left silent)
for i, cut in enumerate(("s2", "s3", "s5")):
    m.place(SWISH / f"swish-{(9, 4, 6)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1 and 8: the kingfisher dives (a small plop, "hardly a splash"); the long nose hisses past on the viaduct
for i, at in enumerate(ENTRY):
    m.place(WATER / f"splash_0{(5, 3, 5)[i]}.ogg", at, -14 if i != 1 else -12, align="onset", note="kingfisher enters the water: a small plop")
m.place(CAR, W["noseOf"] + 0.4 - PEAK, -26, fade_in=0.4, fade_out=0.5, note="long nose passes on the viaduct (soft)")
m.place(CAR, W["beak3"] - PEAK, -27, fade_in=0.4, fade_out=0.6, note="long nose passes on the viaduct (soft)")

# Flight 2: the blunt test train rushes past the camera
m.place(CAR, PASS + 0.1 - PEAK, -10, fade_in=0.3, fade_out=0.8, note="test train rushes past")
m.place(UI / "drop_001.ogg", W["nineties"], -15, note="1990s label")
m.place(UI / "drop_002.ogg", W["jrWest"], -15, note="JR WEST label")

# Flight 3: in, then the BOOM (a deep thud and a rumble), windows rattle, the train bursts out; a bigger second boom
m.place(CAR, IN3 - 0.2 - PEAK, -11, fade_in=0.3, fade_out=0.3, length=PEAK + 0.5, note="test train rushes into the tunnel")
for i, at in enumerate(BANG):
    k = 0 if i == 0 else 2  # the second is bigger
    m.place(IMPACT / "impactPunch_heavy_002.ogg", at, -8 + k, align="onset", note="tunnel boom: the thump")
    m.place(THUNDER, at - 0.05, -13 + k, fade_out=1.2, length=2.4, align="onset", note="tunnel boom: the low rumble")
    for j, dt in enumerate((0.08, 0.16, 0.27, 0.4)):
        m.place(GEN / f"sfx100v2_glass_0{1 + (j + i) % 5}.ogg", at + dt, -20 + k, note="window panes rattle")
m.place(CAR, OUT3 + 0.2 - PEAK, -15, fade_in=0.1, fade_out=0.9, note="test train bursts out of the tunnel")
m.place(UI / "drop_003.ogg", BANG[0] + 0.05, -14, note="TUNNEL BOOM label")
m.place(UI / "drop_004.ogg", W["higher"], -15, note="FASTER = LOUDER label")

# Flight 4: footsteps of the colleague are off screen; the test train passes on the viaduct behind them
m.place(UI / "drop_001.ogg", W["eiji"], -15, note="EIJI NAKATSU label")
m.place(UI / "drop_002.ogg", W["hardly"], -15, note="HARDLY A SPLASH label")
m.place(CAR, W["building"] + 0.5 - PEAK, -24, fade_in=0.4, fade_out=0.6, note="test train on the viaduct (distant)")

# Flight 5: the launcher fires twice (a lever clunk and a burst of air), the model thumps into the catcher
for i, at in enumerate(FIRE):
    m.place(GEN / "sfx100v2_switch_01.ogg", at - 0.05, -12, note="firing lever")
    m.place(AIR[1], at, -8 if i == 0 else -11, align="onset", note="air launcher fires a model")
    m.place(IMPACT / ("impactSoft_heavy_000.ogg" if i == 0 else "impactSoft_medium_001.ogg"), at + RUN, -10 if i == 0 else -15, align="onset", note="model lands in the padded catcher")
m.place(UI / "drop_003.ogg", W["pressure"], -14, note="PRESSURE WAVE label")
m.place(UI / "confirmation_002.ogg", W["top"], -14, note="BEST label")

# Flight 6: 1997, the long nose slides out with only a soft rush; it passes the lookout
m.place(AIR[0], OUT6 - 0.1, -18, fade_out=0.5, length=1.4, note="soft puff out of the portal")
m.place(CAR, OUT6 + 0.8 - PEAK, -14, fade_in=0.4, fade_out=0.8, note="long nose glides past (quieter than the test train)")
m.place(CAR, STARE - PEAK, -13, fade_in=0.5, fade_out=0.9, note="long nose passes the lookout")
m.place(UI / "drop_001.ogg", W["y1997"], -15, note="1997 label")
m.place(UI / "drop_002.ogg", W["three"], -15, note="300 KM/H label")
m.place(UI / "confirmation_001.ogg", W["standard"], -14, note="NOISE STANDARD label")

# Flight 7: the reveal. A whoosh as the wall of air forms, the hard burst out of tunnel A, a soft breath out of B
m.place(AIR[1], W["allAtOnce"] - 0.3, -13, align="onset", note="the blunt nose shoves the air")
m.place(IMPACT / "impactPunch_heavy_000.ogg", BURST, -5, align="onset", note="the wall bursts out of tunnel A")
m.place(THUNDER, BURST - 0.05, -10, fade_out=0.8, length=1.4, align="onset", note="burst rumble")
m.place(AIR[0], PUFF - 0.3, -19, fade_out=0.4, length=1.2, note="the gentle wave comes out of tunnel B")
m.place(UI / "drop_001.ogg", W["blunt"], -15, note="BLUNT NOSE label")
m.place(UI / "drop_003.ogg", W["pressureWave"], -14, note="PRESSURE WAVE label")
m.place(UI / "drop_002.ogg", W["tapered"], -15, note="TAPERED NOSE label")
m.place(UI / "confirmation_001.ogg", W["wave2"], -14, note="GENTLER label")
