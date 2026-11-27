"""Sound for "Why Pilots Can't Trust Their Ears" (026-pilots-cant-trust-ears).
Run: python engine/tools/mix.py 026-pilots-cant-trust-ears --wav-only   (render.mjs runs it for the final file)
Times follow the flights in timing.json (CUT) and the word times (W); the offsets beside them are the ones the place
files use (named in each note). Library sounds only (CC0, plus the CC BY 4.0 music). Edit and rerun; the picture is
not rendered again."""

PUSH1, PUSH2 = W["spun"] - 0.1, W["spunAgain"] - 0.1          # exam.js: the surgeon's pushes
IN_T, EXIT_T, RECOV = W["pilot"] + 0.4, W["nearly"] + 0.05, W["ground"] - 0.55   # sky.js: into the cloud, out of its base, pulled out
LIT = W["light"] + 0.45                                         # field.js: the box lights up
XR0 = W["nothing"] - 0.2                                        # exam.js: the box turns see-through
HX0 = W["instruments"] - 0.45                                   # sky.js: the hood turns see-through
TS, TSL = W["starts"] - 0.3, W["slow"] - 0.05                   # reveal.js: the turntable starts and slows

# Music: a subtle suspense bed under the whole video, up to the near crash, a lift on the payoff, low under the
# reveal, fading only in the last second
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s3"], -23), (W["nearly"], -18), (W["ground"], -17), (CUT["s4"], -22),
     (CUT["s5"], -23), (W["called"], -20), (CUT["s7"], -21), (CUT["s8"], -24), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Whip pans where the place changes (the white flashes are left silent)
for i, cut in enumerate(("s3", "s4", "s5", "s7")):
    m.place(SWISH / f"swish-{(9, 4, 7, 3)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# ---- the exam room: a quiet room tone, and the chair's bearing whirring while it turns ----
FRIDGE = LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav"
WHIRR = GEN / "sfx100v2_loop_machine_03.ogg"
for a, b in (("s1", "s2"), ("s4", "s5"), ("s6", "s7"), ("s9", "end")):
    m.place(FRIDGE, CUT[a], -30, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="exam room tone")
m.place(WHIRR, CUT["s1"], -25, fade_in=0.1, fade_out=0.3, length=CUT["s2"] - CUT["s1"], loop=True, note="chair bearing whirr (flight 1, spinning)")
m.place(LIB / "kenney-rpg/creak3.ogg", 0.25, -17, note="the chair creaks round")
# flight 4: a hand on the leather grip, a creak, the spin builds
m.place(LIB / "kenney-rpg/beltHandle1.ogg", PUSH1 - 0.1, -14, note="hand on the push handle")
m.place(LIB / "kenney-rpg/creak1.ogg", PUSH1 + 0.1, -15, note="the chair starts to turn")
m.place(WHIRR, PUSH1 + 0.3, -26, fade_in=0.6, fade_out=0.3, length=CUT["s5"] - PUSH1 - 0.3, loop=True, note="chair bearing whirr (flight 4)")
m.place(UI / "drop_002.ogg", W["couldnt"], -15, note="CAN'T TELL label")
# flight 6: the push again, the box goes see-through, he calls the turn
m.place(LIB / "kenney-rpg/beltHandle1.ogg", PUSH2 - 0.1, -14, note="hand on the push handle")
m.place(LIB / "kenney-rpg/creak2.ogg", PUSH2 + 0.1, -15, note="the chair starts to turn")
m.place(WHIRR, PUSH2 + 0.3, -26, fade_in=0.6, fade_out=0.3, length=CUT["s7"] - PUSH2 - 0.3, loop=True, note="chair bearing whirr (flight 6)")
m.place(LIB / "fupi-erase/erase_0.wav", XR0, -17, note="the box turns see-through")
m.place(UI / "drop_001.ogg", W["needle3"] - 0.2, -16, note="TURNING LEFT label")
m.place(UI / "confirmation_001.ogg", W["direction"], -13, note="LEFT label with its tick")
# flight 9
m.place(WHIRR, CUT["s9"], -25, fade_in=0.1, fade_out=0.6, length=LENGTH - CUT["s9"], loop=True, note="chair bearing whirr (flight 9)")

# ---- Crissy Field ----
m.place(BIRDS, CUT["s2"], -27, fade_in=0.3, fade_out=0.3, length=CUT["s3"] - CUT["s2"], loop=True, note="airfield birds")
m.place(UI / "drop_003.ogg", W["y1926"], -15, note="SAN FRANCISCO, 1926 label")
for k in range(9):  # field.js: the two men walk in on the gravel from CUT.s2 - 1.2 until about 2.9 s before "testing"
    m.place(IMPACT / f"footstep_concrete_00{k % 5}.ogg", CUT["s2"] + 0.2 + k * 0.42, -24, note="footsteps on the path")
m.place(LIB / "owlish-home-202/Paper & Stationery/Stationery_01.wav", W["testing"] - 0.1, -16, note="pencil on the clipboard")
m.place(UI / "drop_004.ogg", W["ocker"], -16, note="WILLIAM OCKER label")
# the hangar: outdoor air, the laugh, the needle and the light going into the box, the click
m.place(OUTSIDE, CUT["s5"], -28, fade_in=0.3, fade_out=0.3, length=CUT["s6"] - CUT["s5"], loop=True, note="outdoor air at the hangar")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["pilots"] - 0.2, -15, fade_out=0.5, length=1.9, align="onset", note="the pilots laugh")
m.place(LIB / "owlish-home-202/Paper & Stationery/Stationery_01.wav", W["put"] - 0.1, -17, note="cardboard box on the bench")
m.place(IMPACT / "impactWood_light_001.ogg", W["turnNeedle"] + 0.55, -14, note="the dial set down in the box")
m.place(UI / "drop_001.ogg", W["turnNeedle"], -16, note="TURN NEEDLE label")
m.place(IMPACT / "impactWood_light_003.ogg", W["light"] + 0.4, -15, note="the penlight set down in the box")
m.place(GEN / "sfx100v2_switch_01.ogg", LIT, -9, note="the light clicks on")
m.place(UI / "drop_002.ogg", W["light"], -16, note="LIGHT label")

# ---- the sky: an engine drone (a machine loop), and wind in the cloud ----
ENGINE = GEN / "sfx100v2_loop_machine_02.ogg"
AIR = GEN / "sfx100v2_air_01.ogg"
m.place(ENGINE, CUT["s3"], -19, fade_in=0.15, fade_out=0.3, length=CUT["s4"] - CUT["s3"], loop=True, note="biplane engine drone (flight 3)")
m.place(AIR, IN_T - 0.2, -14, fade_in=0.3, fade_out=0.6, note="into the cloud: the air goes grey and loud")
m.place(UI / "drop_001.ogg", W["showed"], -16, note="TURNING label")
m.place(UI / "confirmation_002.ogg", W["level"] - 0.15, -16, note="FEELS LEVEL label")
m.place(AIR, W["nearly"] - 0.3, -9, fade_in=0.4, fade_out=0.4, note="the spiral: wind screams in the wires")
m.place(IMPACT / "impactPunch_heavy_001.ogg", RECOV + 0.15, -12, note="pulled out, just in time")
m.place(ENGINE, CUT["s7"], -20, fade_in=0.15, fade_out=0.3, length=CUT["s8"] - CUT["s7"], loop=True, note="biplane engine drone (flight 7)")
m.place(AIR, CUT["s7"], -20, fade_in=0.3, fade_out=0.5, note="air over the plains")
m.place(UI / "drop_003.ogg", W["years"], -16, note="1930 label")
m.place(UI / "drop_004.ogg", W["covered"], -16, note="COVERED COCKPIT label")
m.place(LIB / "fupi-erase/erase_0.wav", HX0, -17, note="the hood turns see-through")

# ---- the reveal: a low hum, the turntable, the fluid ----
m.place(GEN / "sfx100v2_loop_ambient_01.ogg", CUT["s8"], -28, fade_in=0.3, fade_out=0.4, length=CUT["s9"] - CUT["s8"], loop=True, note="showroom hum")
m.place(WHIRR, TS, -23, fade_in=0.5, fade_out=1.0, length=TSL + 1.1 - TS, loop=True, note="the turntable turns")
m.place(WATER / "loop_bubbles_02.ogg", W["fluid"] - 0.2, -27, fade_in=0.5, fade_out=0.6, length=CUT["s9"] - W["fluid"] + 0.2, loop=True, note="fluid in the loops")
for key, f in (("ear", "drop_001"), ("fluid", "drop_002"), ("lags", "drop_003"), ("feel", "confirmation_003"),
               ("steady", "drop_004"), ("up", "drop_001"), ("slow", "drop_002"), ("suddenly", "error_004")):
    m.place(UI / f"{f}.ogg", W[key] - (0.1 if key == "up" else 0.0), -16, note=f"label on '{key}'")
