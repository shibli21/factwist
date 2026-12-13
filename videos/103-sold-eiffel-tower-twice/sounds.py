"""Sound for "The Man Who Sold the Eiffel Tower Twice" (103-sold-eiffel-tower-twice).
Run: python engine/tools/mix.py 103-sold-eiffel-tower-twice   (engine/tools/render.mjs runs it after the render)
Times follow the flights in timing.json (CUT) and the word times (W); the few derived times are the ones the place files
compute from W (named beside each line). Library sounds (CC0) plus five generated files reused from earlier videos
(audio/CREDITS.md); no new ElevenLabs requests: the workspace .env key was refused as invalid on 2026-12-12.
Joins: cuts and the dissolve into Vienna are silent; one swish on the whip into the Paris platform."""

# Music: Investigations (pizzicato and mallets over low pulses), -17 dB from the first frame, up to -13 for the night
# chase at the tower, down to -20 under the reveal, cut at the end with no long fade
m.music(
    LIB / "music/bgm-investigations.mp3",
    [(0.0, -17), (CUT["weeks"], -17), (CUT["night"] - 0.3, -16), (CUT["night"] + 0.5, -14), (W["police"], -13),
     (CUT["reveal"] - 0.2, -13), (CUT["reveal"] + 0.8, -20), (W["only"], -20), (W["made"], -19), (W["call"], -19),
     (LENGTH - 0.25, -18), (LENGTH, -40)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# ---- Ambience beds, one per place (dissolve and cuts are silent: beds cross over in 0.15 to 0.4 s) ----
m.place(OUTSIDE, 0.0, -26, fade_out=0.15, length=CUT["cafe"] + 0.1, note="tower by day: outdoor air")
m.place(BIRDS, 0.0, -28, fade_out=0.15, length=CUT["cafe"] + 0.1, note="tower by day: birds")
m.place(m.sfx / "cafe-amb.mp3", CUT["cafe"] - 0.1, -25, fade_in=0.1, fade_out=0.15, length=CUT["arrive"] - CUT["cafe"] + 0.2, loop=True, note="generated (reused from 101): cafe murmur and cups")
m.place(OUTSIDE, CUT["arrive"] - 0.1, -25, fade_in=0.1, fade_out=0.15, length=CUT["suite"] - CUT["arrive"] + 0.2, note="hotel front: street air")
m.place(LIB / "horse-trotting/Trot.ogg", CUT["arrive"] - 0.1, -29, fade_in=0.3, fade_out=0.15, length=CUT["suite"] - CUT["arrive"] + 0.2, note="hotel front: a cab horse passing off screen")
m.place(m.sfx / "clock-room-amb.mp3", CUT["suite"] - 0.1, -29, fade_in=0.1, fade_out=0.15, length=CUT["doubt"] - CUT["suite"] + 0.2, loop=True, note="generated (reused from 101): quiet room, ticking clock (the suite's mantel clock)")
m.place(m.sfx / "clock-room-amb.mp3", CUT["pay"] - 0.1, -28, fade_in=0.1, fade_out=0.1, length=CUT["station"] - CUT["pay"] + 0.15, loop=True, note="generated (reused from 101): Poisson's office by day")
m.place(OUTSIDE, CUT["station"], -27, fade_out=0.4, length=CUT["weeks"] - CUT["station"] + 0.4, note="Paris platform: station air")
m.place(GEN / "sfx100v2_air_01.ogg", CUT["station"] + 0.05, -24, fade_in=0.2, note="the sleeping car's steam")
m.place(OUTSIDE, CUT["weeks"] - 0.4, -26, fade_in=0.4, fade_out=0.15, length=CUT["night"] - CUT["weeks"] + 0.55, note="Vienna platform by day (in under the dissolve)")
m.place(BIRDS, CUT["weeks"] - 0.4, -29, fade_in=0.4, fade_out=0.15, length=CUT["night"] - CUT["weeks"] + 0.55, note="Vienna morning birds")
m.place(m.sfx / "night-amb.mp3", CUT["night"] - 0.1, -25, fade_in=0.1, fade_out=0.15, length=CUT["reveal"] - CUT["night"] + 0.2, loop=True, note="generated (reused from 101): night, crickets, lamp hum")
m.place(m.sfx / "clock-room-amb.mp3", CUT["reveal"] - 0.1, -28, fade_in=0.1, fade_out=0.25, length=LENGTH - CUT["reveal"] + 0.1, loop=True, note="generated (reused from 101): the office at night, its clock")

# ---- 1. The tower by day: the two SOLD boards slapped on the pier (tower.js slap1, slap2) ----
m.place(IMPACT / "impactPlank_medium_000.ogg", 0.18, -9, align="onset", note="SOLD board slapped on the pier")
m.place(IMPACT / "impactPlank_medium_002.ogg", W["back"] + 0.02, -8, align="onset", note="second SOLD board slapped on")

# ---- 2. The cafe: the broadsheet, the waiter's cups, the forged stamp (cafe.js DOWN0, HIT1, HIT2) ----
m.place(LIB / "owlish-home-202/Paper & Stationery/Stationery_13.wav", CUT["cafe"] + 0.25, -16, note="the broadsheet rustles in his hands")
m.place(LIB / "owlish-home-202/Paper & Stationery/Stationery_06.wav", W["conman"] - 0.3, -11, note="the paper comes down, folded")
m.place(GEN / "sfx100v2_glass_02.ogg", W["lustig"] + 0.1, -19, note="cups on the waiter's tray")
m.place(IMPACT / "impactPunch_heavy_000.ogg", W["print"], -9, align="onset", note="stamp thumps the letterhead")
m.place(RPG / "bookPlace2.ogg", W["print"] + 0.02, -12, note="stamp on paper")
m.place(IMPACT / "impactPunch_heavy_001.ogg", W["letterhead"] - 0.06, -8, align="onset", note="second stamp")
m.place(RPG / "bookPlace1.ogg", W["letterhead"] - 0.04, -12, note="stamp on paper")

# ---- 3. The hotel front: the dealers walk up; the first goes in at the door ----
for i, at in enumerate((CUT["arrive"] + 0.15, CUT["arrive"] + 0.55, CUT["arrive"] + 0.95, CUT["arrive"] + 1.35, CUT["arrive"] + 1.75)):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", at, -20, note="dealers' footsteps on the pavement")
m.place(RPG / "doorOpen_1.ogg", CUT["suite"] - 0.7, -18, note="the hotel door")

# ---- 4. The suite: the letter tapped, the model tower toppled (suite.js TIP0, TIP1), the nods ----
m.place(GEN / "sfx100v2_wood_hit_01.ogg", W["posing"] - 0.05, -15, note="finger taps the MINISTERE letter")
m.place(RPG / "creak3.ogg", W["tear"] + 0.3, -20, note="the model tower tips")
m.place(IMPACT / "impactMetal_light_001.ogg", W["down"] + 0.03, -8, align="onset", note="model tower clatters onto the tray")
m.place(GEN / "sfx100v2_metal_03.ogg", W["down"] + 0.14, -13, note="the tray rattles")
m.place(IMPACT / "impactMetal_heavy_003.ogg", W["iron"], -15, align="onset", note="'7,000 tons of iron': a low iron clang")
m.place(RPG / "creak1.ogg", W["nodded"] - 0.05, -21, note="chairs creak as the dealers nod")

# ---- 5. The corridor: the doubt, the sweat drop, the confession ----
m.place(LIB / "owlish-home-202/Paper & Stationery/Stationery_02.wav", CUT["doubt"] + 0.3, -15, note="Poisson's 7,000 TONS sheet")
m.place(WATER / "bubble_01.ogg", W["who"] + 0.1, -20, note="the sweat drop")
for i, at in enumerate((W["leaned"] - 0.25, W["leaned"] + 0.2, W["leaned"] + 0.65)):
    m.place(IMPACT / f"footstep_carpet_00{(0, 1, 3)[i]}.ogg", at, -17, note="Lustig steps in on the runner")
m.place(LIB / "owlish-home-202/Paper & Stationery/Stationery_03.wav", W["pay"] - 0.3, -13, note="the PAY packet comes out")
m.place(RPG / "cloth1.ogg", W["tiny"] - 0.35, -19, note="the shrug")
m.place(RPG / "cloth2.ogg", W["needed"] + 0.1, -20, note="his palm held out")

# ---- 6. Poisson's office by day: the FRANCS and BRIBE envelopes slide over (office.js S0-S1, R0-R1) ----
m.place(LIB / "owlish-home-202/Paper & Stationery/Stationery_06.wav", W["paid"] - 0.15, -9, note="FRANCS envelope slides across the desk")
m.place(LIB / "owlish-home-202/Paper & Stationery/Stationery_13.wav", W["bribe"] - 0.4, -11, note="BRIBE envelope slides on top")
m.place(LIB / "owlish-home-202/Money/Money_01.wav", W["top"] - 0.15, -15, note="the notes inside")
m.place(RPG / "handleSmallLeather.ogg", W["top"] + 0.1, -10, note="Lustig takes it")

# ---- 7. The whip to the Paris platform; the train; the suitcase ----
m.place(SWISH / "swish-9.wav", CUT["station"] - 0.09, -15, note="whip pan")
for i, at in enumerate((CUT["station"] + 0.1, CUT["station"] + 0.45, CUT["station"] + 0.8, CUT["station"] + 1.15)):
    m.place(IMPACT / f"footstep_concrete_00{(i + 2) % 5}.ogg", at, -19, note="Lustig strides along the platform")
m.place(m.sfx / "train-whistle.mp3", W["train"], -17, align="onset", fade_out=0.5, length=1.7, note="generated (reused from 102): steam whistle, then hiss")
m.place(RPG / "handleSmallLeather2.ogg", W["suitcase"], -12, note="the suitcase swings")
m.place(LIB / "owlish-home-202/Money/Money_03.wav", W["cash"] - 0.05, -13, note="'cash': a pat on the case")

# ---- 8. Vienna, weeks later: page after page, no story (station.js READ0, STEP; the toss at LOW0-LOW1) ----
READ0 = W["weeks"] - 0.1
STEP = (W["not"] - 0.15 - READ0) / 5
for i in range(1, 6):
    m.place(RPG / f"bookFlip{(i % 3) + 1}.ogg", READ0 + i * STEP, -14, note="next paper, next page")
m.place(LIB / "owlish-home-202/Paper & Stationery/Stationery_03.wav", W["not"] - 0.05, -13, note="the paper tossed")
m.place(RPG / "bookPlace3.ogg", W["word"] + 0.1, -14, note="it lands on the pile")

# ---- 9. The tower at night: the handshake, the police, Lustig runs (tower.js) ----
m.place(RPG / "cloth3.ogg", W["found"] - 0.1, -15, note="the handshake")
for i in range(9):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", W["police"] - 0.9 + i * 0.2, -20 + (2 if i > 5 else 0), note="police boots running in")
m.place(m.sfx / "police-whistle.mp3", W["police"], -14, align="onset", fade_out=0.3, length=0.9, note="generated (reused from 048): police whistle")
m.place(m.sfx / "police-whistle.mp3", W["told2"] + 0.5, -19, align="onset", fade_out=0.2, length=0.6, note="generated (reused from 048): second whistle")
m.place(GEN / "sfx100v2_metal_02.ogg", W["police"] - 0.6, -20, note="a lantern swings")
for i in range(8):
    m.place(IMPACT / f"footstep_concrete_00{(i + 1) % 5}.ogg", W["fled"] - 0.45 + i * 0.17, -18 - i, note="Lustig runs off")

# ---- 10. The reveal: the x-ray, the two pulses, the hand on the telephone (office.js X0-X3, pulse, PH) ----
m.place(SWISH / "swish-1.wav", W["fake"] - 0.4, -23, note="the x-ray rises")
m.place(UI / "glass_004.ogg", W["fake"] - 0.3, -16, note="the envelope turns to x-ray")
m.place(UI / "drop_002.ogg", W["real"] + 0.05, -15, note="OFFICIAL card pulses on 'real'")
m.place(UI / "drop_003.ogg", W["crooked"] + 0.05, -15, note="and on 'crooked'")
m.place(UI / "glass_002.ogg", W["real2"] + 0.2, -20, note="the x-ray fades")
m.place(RPG / "metalClick.ogg", W["call"] - 0.02, -12, note="his hand on the candlestick telephone")
m.place(RPG / "cloth4.ogg", W["bribe4"] + 0.12, -20, note="the hand comes away")
