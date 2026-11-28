"""Sound for "The Licence Plate That Said NO PLATE" (016-license-plate-null).
Run: python engine/tools/mix.py 016-license-plate-null --wav-only   (the full render is queued centrally)
Times follow the flights in timing.json (CUT) and the word times (W); the offsets beside them are the ones the place
files use (named beside each line). Library sounds only. Edit the lines below and rerun; the picture is not rendered again."""

PAPER = [RPG / f"bookFlip{i}.ogg" for i in (1, 2, 3)]
SCRATCH = [UI / f"scratch_00{i}.ogg" for i in (1, 2, 3, 4, 5)]

# Music: a subtle suspense bed under the whole video, rising to the mountain of notices,
# low again under the reveal, fading only in the last second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (CUT["s5"], -23), (CUT["s6"], -21), (W["twoThousand"], -17), (W["seen"], -18),
     (CUT["s7"], -23), (CUT["s8"], -24), (CUT["s9"], -24), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: birds at the house, a room hum in the DMV, traffic in the street, machines in the reveal, the city at the court
for a, b in (("s1", "s2"), ("s3", "s4"), ("s6", "s7")):
    m.place(BIRDS, CUT[a], -28, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="house: birds")
m.place(BIRDS, CUT["s10"], -28, fade_in=0.2, fade_out=0.8, length=LENGTH - CUT["s10"], loop=True, note="house: birds")
for a, b in (("s2", "s3"), ("s4", "s5")):
    m.place(LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav", CUT[a], -30, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="DMV: room hum")
for a, b in (("s5", "s6"), ("s7", "s8")):
    m.place(GEN / "sfx100v2_loop_highway.ogg", CUT[a], -29, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="street: traffic")
m.place(GEN / "sfx100v2_loop_machine_02.ogg", W["computer"], -22, fade_in=0.15, fade_out=0.3, length=CUT["s9"] - W["computer"], loop=True, note="reveal: the computer runs")
m.place(OUTSIDE, CUT["s9"], -30, fade_in=0.2, fade_out=0.3, length=CUT["s10"] - CUT["s9"], loop=True, note="court: the city outside")

# Whip pans where the place changes (the white flashes are left silent)
for i, cut in enumerate(("s3", "s5", "s10")):
    m.place(SWISH / f"swish-{(9, 6, 11)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1: three turns of the screwdriver (house.js b1 taps), the glint on the plate
for at in (0.35, 0.75, 1.15):
    m.place(UI / "click_002.ogg", at, -14, note="screwdriver on the plate bolt")
m.place(UI / "glass_002.ogg", 0.4, -18, note="glint on the plate")

# Flight 2: the doors, the pills, three lines written (dmv.js LINES), the plate handed over (HAND_T)
m.place(RPG / "doorOpen_1.ogg", CUT["s2"] + 0.1, -17, note="DMV doors")
m.place(UI / "drop_001.ogg", W["spring"], -15, note="SPRING 1979")
m.place(UI / "drop_003.ogg", W["robert"], -16, note="ROBERT BARBOUR")
for i, at in enumerate((W["sailing"] - 0.12, W["boating"] - 0.05, W["wrote1"] - 0.1)):
    m.place(SCRATCH[i], at, -11, note="pen on the form")
    m.place(SCRATCH[i + 2], at + 0.25, -13, note="pen on the form")
m.place(UI / "error_004.ogg", W["third"], -15, note="NO 3RD CHOICE")
m.place(IMPACT / "impactPlate_light_001.ogg", W["exactly"] - 0.55, -12, note="clerk lifts the plate")
m.place(IMPACT / "impactPlate_light_003.ogg", W["exactly"] + 0.35, -13, note="he takes the plate")
m.place(UI / "glass_001.ogg", W["plates1"] - 0.3, -16, note="new plate shines")

# Flight 3: the mailbox (house.js T_DOOR3 = CUT.s3 + 0.25), the notice, the pours (POUR1, POUR2)
m.place(RPG / "metalLatch.ogg", CUT["s3"] + 0.25, -12, note="mailbox door")
m.place(PAPER[0], CUT["s3"] + 0.8, -12, note="he takes the notice")
m.place(UI / "drop_001.ogg", W["sanFrancisco"] - 0.1, -15, note="SAN FRANCISCO COURT")
m.place(UI / "drop_002.ogg", W["unpaid"] - 0.05, -14, note="UNPAID TICKET")
for k in range(6):
    m.place(PAPER[k % 3], W["dozens"] - 0.05 + k * 0.14, -15, note="dozens of notices tumble")
for k in range(10):
    m.place(PAPER[(k + 1) % 3], W["hundreds"] + 0.2 + k * 0.12, -12 - (k % 3), note="hundreds of notices pour out")
m.place(RPG / "cloth2.ogg", W["hundreds"] - 0.05, -14, note="sack tipped")
m.place(UI / "drop_003.ogg", W["dozens"], -15, note="DOZENS")
m.place(UI / "drop_004.ogg", W["hundreds"], -13, note="HUNDREDS")

# Flight 4: the letter, the shrug
m.place(PAPER[1], CUT["s4"] + 0.25, -13, note="his letter on the counter")
m.place(RPG / "cloth1.ogg", W["change"] - 0.3, -17, note="clerk shrugs")

# Flight 5: the car rolls up and stops (street.js T_STOP = W.liked), two blows on the bonnet (POUND)
m.place(LIB / "yaroslav-car-pass/car1.wav", CUT["s5"] - 0.2, -16, fade_in=0.2, fade_out=0.6, length=W["liked"] - CUT["s5"] + 0.6, note="the Datsun rolls up to the crosswalk")
m.place(UI / "error_002.ogg", W["stranger"] + 0.3, -15, note="NO PLATE?!")
for i, at in enumerate((W["pounded"], W["pounded"] + 0.36)):
    m.place(IMPACT / f"impactPunch_heavy_00{i}.ogg", at, -7, note="fist on the bonnet")
    m.place(IMPACT / f"impactMetal_light_00{i}.ogg", at + 0.01, -11, note="the bonnet rings")

# Flight 6: a rain of paper, the pills, the typewriter (house.js TYPE6 = W.answered - 0.58 + i * 0.17)
for k in range(int((W["seen"] - CUT["s6"]) / 0.22)):
    m.place(PAPER[k % 3], CUT["s6"] + 0.1 + k * 0.22, -19 + (3 if W["twoThousand"] < CUT["s6"] + k * 0.22 < W["mailbox"] else 0), note="notices raining onto the heap")
m.place(UI / "drop_001.ogg", W["six"], -15, note="6 OR 7 MONTHS")
m.place(UI / "confirmation_001.ogg", W["twoThousand"] - 0.1, -11, note="2,500 NOTICES")
m.place(UI / "error_004.ogg", W["cars"], -15, note="CARS HE NEVER SAW")
for i in range(10):
    m.place(UI / f"click_00{1 + i % 5}.ogg", W["answered"] - 0.58 + i * 0.17, -12, note="typewriter key")
m.place(IMPACT / "impactBell_heavy_000.ogg", W["answered"] - 0.58 + 10 * 0.17, -18, note="typewriter bell")

# Flight 7: the officer points, writes (street.js TK.write), lays the ticket on the glass (TK.place)
m.place(UI / "error_002.ogg", W["noPlate2"] - 0.2, -15, note="NO PLATE ON CAR")
for k in range(4):
    m.place(SCRATCH[k], W["wrote2"] - 0.1 + k * 0.42, -12, note="pen on the ticket")
m.place(UI / "drop_002.ogg", W["noPlate3"] - 0.1, -14, note="PLATE BOX")
m.place(IMPACT / "impactGlass_light_001.ogg", W["plateBox"] + 0.45, -11, note="ticket on the windscreen")

# Flight 8: the reveal (reveal.js STAMP_T = W.unpaid2, FEED from W.computer - 0.35, SCAN from W.searched, FOUND = W.found)
m.place(IMPACT / "impactPunch_heavy_002.ogg", W["unpaid2"], -6, note="UNPAID stamped")
m.place(GEN / "sfx100v2_air_01.ogg", W["computer"] - 0.35, -12, note="ticket slides into the computer")
m.place(LIB / "kenney-digital/lowRandom.ogg", W["computer"], -14, note="computer lamps")
m.place(LIB / "kenney-digital/phaserUp1.ogg", W["searched"], -13, note="scan beam sweeps")
m.place(UI / "drop_001.ogg", W["searched"] + 0.1, -16, note="SEARCH: NO PLATE")
m.place(LIB / "kenney-digital/powerUp3.ogg", W["found"], -9, note="one car lights up")
m.place(UI / "confirmation_002.ogg", W["oneCar"] - 0.1, -11, note="1 MATCH")
m.place(UI / "bong_001.ogg", W["his"], -12, note="HIS")

# Flight 9: the bulletin lands (court.js LAY = W.dmv2 + 0.1), the pills, the sigh
m.place(UI / "drop_003.ogg", W["years"] - 0.1, -15, note="2 YEARS IN")
m.place(RPG / "bookPlace1.ogg", W["dmv2"] + 0.1, -10, note="bulletin on the desk")
m.place(UI / "confirmation_003.ogg", W["none1"], -12, note='WRITE "NONE"')
m.place(RPG / "cloth3.ogg", W["sighed"] - 0.1, -16, note="official sighs (shoulders)")

# Flight 10: the polish and the shine
m.place(RPG / "cloth1.ogg", CUT["s10"] + 0.15, -15, note="rag on the plate")
m.place(RPG / "cloth4.ogg", CUT["s10"] + 0.6, -16, note="rag on the plate")
m.place(UI / "glass_003.ogg", CUT["s10"] + 0.9, -14, note="the plate shines")
