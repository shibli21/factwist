"""Sound for 034: a cue sheet. Run: python engine/tools/mix.py 034-drank-bacteria-to-prove-it   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music holds one level at both ends and the lab's room tone runs under
the closing shot as under the opening. Library sounds only (all CC0 except the music; the free ElevenLabs account had
no credits left for generated effects)."""

OWL = LIB / "owlish-home-202"
PAPER = OWL / "Paper & Stationery"

# Music: under the voice from the first instant to the last, rising to the self-test and the second look, back under
# the reveal, the same level at both ends of the loop.
m.music(MUSIC, [(0.0, -24), (CUT["s7"], -23), (W["drank2"], -20), (W["ran"], -17), (W["germ"], -17), (CUT["s10"] + 0.6, -24),
                (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# Room tones: the lab's machine hum under every lab flight (the same bed at both ends of the loop); Perth outdoors
HUM = GEN / "sfx100v2_loop_machine_01.ogg"
for a, b in [(0.0, CUT["s2"]), (CUT["s7"], CUT["s9"]), (CUT["back"], LENGTH)]:
    m.place(HUM, a, -33, fade_in=0 if a in (0.0, CUT["back"]) else 0.06, fade_out=0 if b == LENGTH else 0.06, length=b - a, loop=True, note="lab room tone")
m.place(OUTSIDE, CUT["s2"], -25, fade_in=0.06, fade_out=0.08, length=CUT["s3"] - CUT["s2"], loop=True, note="outside Royal Perth Hospital")
m.place(BIRDS, CUT["s2"], -30, fade_in=0.06, fade_out=0.08, length=CUT["s3"] - CUT["s2"], loop=True, note="birds")
m.place(LIB / "yaroslav-car-pass/car1.wav", CUT["s2"] + 2.2, -22, note="a car passes on the road")

# Whips (the cuts and the one white flash are silent)
for k in ["s2", "s5", "s10"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# The hook: he drinks the brew; the pat on the stomach
m.place(OWL / "Drink/Drink_02.wav", W["drank"] + 0.25, -10, note="he drinks the brew")
m.place(IMPACT / "impactSoft_medium_001.ogg", W["purpose"] - 0.1, -18, note="pat on the stomach")

# Perth: the pill bottle changes hands, he swallows a pill; it hurts again
m.place(OWL / "Plastic/Plastic_03.wav", W["pills"] - 0.05, -14, note="pill bottle rattles")
m.place(OWL / "Drink/Drink_05.wav", W["pills"] + 0.35, -15, note="he swallows the pill")
m.place(UI / "confirmation_002.ogg", W["heal"], -17, note="ULCER HEALED")
m.place(UI / "error_004.ogg", W["came"], -16, note="CAME BACK")

# Pathology: the microscope, slide taps, Marshall's steps in
m.place(UI / "click_003.ogg", W["robin"], -18, note="microscope focus click")
for t in [W["bacteria2"], W["inflamed"]]:
    m.place(UI / "glass_002.ogg", t, -18, note="tap on the slides")
for i in range(5):
    m.place(IMPACT / f"footstep_concrete_00{i}.ogg", W["inflamed"] - 0.85 + i * 0.36, -23, note="Marshall walks in")

# Meeting room, visit 1: he laughs, taps the glass stomach; the acid bubbles
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["laughed"] - 0.1, -14, length=1.1, fade_out=0.25, note="the senior doctor laughs")
for t in [W["stomach2"], W["acid2"]]:
    m.place(UI / "glass_004.ogg", t, -13, note="tap on the glass stomach")
m.place(WATER / "loop_bubbles_02.ogg", CUT["s4"], -30, fade_in=0.06, fade_out=0.08, length=CUT["s5"] - CUT["s4"], loop=True, note="acid bubbling")

# Animal room: the letter, REJECTED, the piglets at the trough, it didn't work
m.place(PAPER / "Stationery_07.wav", CUT["s5"] + 0.15, -14, note="paper rustle")
m.place(IMPACT / "impactSoft_heavy_002.ogg", W["rejected"], -11, note="REJECTED (stamp thud)")
m.place(WATER / "slime_03.ogg", W["infect"], -20, note="piglet slurps at the brew")
m.place(WATER / "slime_05.ogg", W["piglets"] + 0.4, -22, note="slurp")
m.place(UI / "error_002.ogg", W["didnt"], -15, note="DIDN'T WORK")

# Meeting room, visit 2: marker taps on the flip chart
for t in [W["germs"] + 0.05, W["after"] + 0.1]:
    m.place(IMPACT / "impactSoft_medium_003.ogg", t, -16, note="tap on the flip chart")

# Lab, 1984: the colleague's steps and clipboard, the beaker lifted, the gulp
for i in range(5):
    m.place(IMPACT / f"footstep_concrete_00{i}.ogg", W["animal"] - 0.2 + i * 0.36, -24, note="colleague walks in")
m.place(PAPER / "Stationery_12.wav", W["camera"], -17, note="clipboard")
m.place(UI / "glass_005.ogg", W["now"] - 0.15, -15, note="beaker lifted off the bench")
m.place(OWL / "Drink/Drink_04.wav", W["drank2"] + 0.1, -8, note="one gulp")

# Days later (the flash is silent): he runs out; a door bangs off screen
for i in range(4):
    m.place(IMPACT / f"footstep_concrete_00{i}.ogg", W["ran"] - 0.1 + i * 0.2, -17, note="running steps")
m.place(GEN / "sfx100v2_door_02.ogg", W["bathroom"] + 0.15, -14, note="bathroom door off screen")

# Endoscopy: the AFTER monitor switches on, the spirals appear, the verdict
m.place(UI / "switch_003.ogg", W["look"], -15, note="monitor on")
m.place(UI / "bong_001.ogg", W["teeming"] - 0.05, -15, note="spirals on screen")
m.place(UI / "confirmation_004.ogg", W["germ"], -14, note="GERM CAME FIRST")

# Reveal: bubbling acid, drops landing on the mucus, heal and relapse
m.place(WATER / "loop_bubbles_1.ogg", CUT["s10"], -27, fade_in=0.06, fade_out=0.1, length=CUT["s11"] - CUT["s10"], loop=True, note="acid bubbling")
for i, t in enumerate([W["layer"], W["acid3"], W["reach"]]):
    m.place(WATER / f"bubble_0{i + 1}.ogg", t, -17, note="acid drop lands on the mucus")
m.place(UI / "confirmation_001.ogg", W["healed"], -15, note="ULCER HEALED")
m.place(UI / "bong_001.ogg", W["stayed"] - 0.05, -17, note="GERMS STAYED")
m.place(UI / "error_006.ogg", W["came2"], -13, note="CAME BACK")

# The prize: applause, gone before the cut back to the lab
m.place(LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav", CUT["s11"], -19, fade_in=0.1, fade_out=0.3,
        length=CUT["back"] - CUT["s11"], note="applause")
