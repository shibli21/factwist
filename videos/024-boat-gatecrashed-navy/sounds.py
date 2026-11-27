"""Sound for "The Little Boat That Outran the Navy" (024-boat-gatecrashed-navy).
Run: python engine/tools/mix.py 024-boat-gatecrashed-navy   (add --wav-only to check without touching the picture)
Times follow the flights in timing.json (CUT) and the word times (W). The few literal times are the place files'
own retimed constants (rt() in retime.js), written out beside each line. Library sounds only (all CC0, the music
CC BY 4.0). Edit the lines below and rerun; the picture is not rendered again."""

SEA = WATER / "loop_water_02.ogg"
CHURN = WATER / "loop_water_03.ogg"
BUBBLES = WATER / "loop_bubbles_02.ogg"
WHIR = GEN / "sfx100v2_loop_machine_02.ogg"     # a turbine's steady whir
THUMP = GEN / "sfx100v2_loop_machine_01.ogg"    # a piston engine's beat
SHOP = GEN / "sfx100v2_loop_construction_site.ogg"
GULLS = BIRDS
HISS = GEN / "sfx100v2_air_01.ogg"
LAUGH = m.sfx / "officer-laugh.wav"  # 2.45 to 4.1 s of Supergeek's ogalaughter_2.ogg (CC0), cut so the laugh starts at once
CROWD = LIB / "starninjas-crowd/crowd_shouting_0.ogg"

# Music: a subtle suspense bed under the whole video, rising through the run up the lines, low under the reveal,
# fading only in the last second
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s3"], -24), (CUT["s4"], -23), (W["tore"], -19), (W["stopped"], -17), (W["destroyers"], -18),
     (CUT["s6"], -24), (CUT["s7"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Whip pans where the place changes (the white flashes are left silent)
for i, cut in enumerate(("s2", "s3", "s5")):
    m.place(SWISH / f"swish-{(9, 4, 7)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Pills pop on their words
for at, k in ((W["june"], 1), (W["jubilee"], 2), (W["parsons"], 3), (W["pistons"], 1), (W["blades"], 2), (W["firstTried"], 3),
              (W["engines"], 1), (W["turbinia"], 2), (W["faster"], 3), (W["vapour"], 1), (W["lost"], 4),
              (W["spread"], 2), (W["nine"], 3), (W["order"], 1), (W["hisEngine"] - 0.25, 2)):
    m.place(UI / f"drop_00{k}.ogg", at, -16, note="pill label")

# ---- Flights 1 and 5: Spithead ----
for a, b in ((CUT["s1"], CUT["s2"]), (CUT["s5"], CUT["s6"])):
    m.place(SEA, a, -25, fade_in=0.3, fade_out=0.4, length=b - a, loop=True, note="open water at Spithead")
    m.place(GULLS, a, -31, fade_in=0.4, fade_out=0.4, length=b - a, loop=True, note="birds over the anchorage")
# Turbinia's turbines whir and her wake hisses past (flight 1 runs from the first frame; flight 5 from "tore")
m.place(WHIR, CUT["s1"], -20, fade_in=0.05, fade_out=0.6, length=4.6, loop=True, note="Turbinia at full speed (hook)")
m.place(CHURN, CUT["s1"], -21, fade_in=0.05, fade_out=0.6, length=4.4, loop=True, note="her wake")
m.place(WATER / "splash_05.ogg", W["shot"], -12, note="bow wave as she shoots past")
m.place(WATER / "splash_07.ogg", W["catch"] - 0.2, -15, note="she passes the pinnace")
m.place(WHIR, 31.95, -24, fade_in=1.4, fade_out=0.5, length=CUT["s6"] - 31.95, loop=True, note="she sets off (spithead.js REV.t0 = rt(32.6))")
m.place(CHURN, W["tore"] - 0.4, -19, fade_in=0.4, fade_out=0.5, length=CUT["s6"] - W["tore"] + 0.4, loop=True, note="her wake up the lines")
m.place(WATER / "splash_01.ogg", W["tore"], -10, note="she tears off")
m.place(WATER / "splash_11.ogg", W["hull"], -11, note="bow wave past the camera")
m.place(WATER / "splash_04.ogg", W["wake"] - 0.1, -13, note="bright wake")
m.place(LAUGH, W["officer2"] - 0.9, -15, fade_out=0.3, length=1.0, note="the officer laughing ... stops")
m.place(CROWD, W["faster"] - 0.1, -24, fade_in=0.2, fade_out=0.6, length=1.8, note="sailors cheer her past the destroyer")
m.place(SWISH / "swish-9.wav", 38.9, -16, note="she flashes past the destroyer (overtake at about rt(40.6))")

# ---- Flight 2: the works ----
m.place(SHOP, CUT["s2"], -29, fade_in=0.2, fade_out=0.4, length=CUT["s3"] - CUT["s2"], loop=True, note="workshop room tone")
m.place(THUMP, CUT["s2"], -24, fade_in=0.2, length=W["pistons"] - CUT["s2"], loop=True, note="piston engine, far")
m.place(THUMP, W["pistons"], -16, fade_out=0.4, length=W["steam"] - W["pistons"] + 0.2, loop=True, note="pistons back and forth")
m.place(HISS, W["steam"], -11, note="steam valve opens")
m.place(WHIR, W["steam"] + 0.1, -17, fade_in=0.9, fade_out=0.3, length=CUT["s3"] - W["steam"], loop=True, note="the rotor spins up")

# ---- Flight 3: the Tyne, the first trials ----
m.place(SEA, CUT["s3"], -24, fade_in=0.3, fade_out=0.4, length=CUT["s4"] - CUT["s3"], loop=True, note="the sea off the pier")
m.place(GULLS, CUT["s3"], -28, fade_in=0.3, fade_out=0.4, length=CUT["s4"] - CUT["s3"], loop=True, note="gulls at the pier")
m.place(WHIR, CUT["s3"], -17, fade_in=0.2, fade_out=0.8, length=W["naval"] - CUT["s3"], loop=True, note="the engine spinning furiously")
m.place(CHURN, CUT["s3"], -15, fade_in=0.2, fade_out=0.8, length=W["naval"] - CUT["s3"], loop=True, note="all froth at the stern")
m.place(WATER / "splash_05.ogg", W["spun"], -12, note="screw thrashing")
m.place(UI / "error_004.ogg", W["short"] + 0.05, -17, note="TOO SLOW")
m.place(LAUGH, W["laughed"] - 0.15, -10, fade_out=0.35, length=1.25, note="the officer laughs")

# ---- Flight 4: the works, re-engined ----
m.place(SHOP, CUT["s4"], -27, fade_in=0.1, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="workshop room tone")
m.place(GEN / "sfx100v2_metal_01.ogg", 26.85, -16, note="crane chain starts paying out (workshop.js DROP[0])")
for at in (27.21, 27.58, 27.94, 28.27):  # workshop.js sparks, rt(27.0 .. 28.2)
    m.place(IMPACT / "impactMetal_light_002.ogg", at, -14, note="hammer on the staging")
m.place(IMPACT / "impactMetal_heavy_002.ogg", 28.86, -13, note="turbine sets down in her hull (DROP[1])")

# ---- Flight 6: the reveal under the water ----
m.place(BUBBLES, CUT["s6"], -22, fade_in=0.15, fade_out=0.4, length=CUT["s7"] - CUT["s6"], loop=True, note="under water")
m.place(WHIR, CUT["s6"], -21, fade_in=0.3, fade_out=0.3, length=W["spread"] - CUT["s6"], loop=True, note="the single screw spinning")
for i, at in enumerate((W["pockets"], W["pockets"] + 0.3, W["vapour"], W["vapour"] + 0.25, W["blades2"])):
    m.place(WATER / f"bubble_0{1 + i % 3}.ogg", at, -12, note="vapour pockets form")
m.place(IMPACT / "impactPunch_heavy_000.ogg", W["lost"], -12, note="it lost thrust")
m.place(SWISH / "swish-7.wav", W["spread"] - 0.1, -17, note="across to the nine screws")
m.place(WHIR, W["gripped"] - 0.3, -19, fade_in=0.3, fade_out=0.3, length=CUT["s7"] - W["gripped"] + 0.3, loop=True, note="nine screws gripping")
m.place(WATER / "splash_01.ogg", W["tookOff"], -11, note="she takes off")

# ---- Flight 7: the destroyer at the pier ----
m.place(SEA, CUT["s7"], -25, fade_in=0.3, fade_out=0.8, length=LENGTH - CUT["s7"], loop=True, note="water along the pier")
m.place(GULLS, CUT["s7"], -29, fade_in=0.3, fade_out=0.8, length=LENGTH - CUT["s7"], loop=True, note="gulls")
m.place(IMPACT / "impactBell_heavy_002.ogg", W["bought"], -14, note="x-ray: the turbines inside")
