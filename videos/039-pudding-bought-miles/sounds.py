"""Sound for 039: a cue sheet. Run: python engine/tools/mix.py 039-pudding-bought-miles   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music holds one level at both ends and the street bed under the
closing shot is the same as under the opening. Library sounds only (all CC0 except the music): the ElevenLabs account
had 2 credits left on 2026-12-02, so no generated effects."""

OWL = LIB / "owlish-home-202"
PAPER = OWL / "Paper & Stationery"
PLASTIC = OWL / "Plastic"
MONEY = OWL / "Money"
RPGS = LIB / "kenney-rpg"
JINGLE = LIB / "kenney-jingles"

# Music: under the voice from the first instant to the last; it climbs through the deadline to the miles, drops back
# under the reveal, the same level at both ends of the loop.
m.music(MUSIC, [(0.0, -24), (CUT["s5"], -22), (W["running"], -19), (CUT["s6"], -20), (W["million"], -17),
                (W["europe"], -18), (CUT["s9"] + 0.6, -24), (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# Beds: the street outside the house (the same at both ends of the loop), room tones indoors
for a, b in [(0.0, CUT["s2"]), (CUT["s8"], CUT["s9"]), (CUT["back"], LENGTH)]:
    edge_in, edge_out = a in (0.0, CUT["back"]), b == LENGTH
    m.place(OUTSIDE, a, -27, fade_in=0 if edge_in else 0.06, fade_out=0 if edge_out else 0.08, length=b - a, loop=True, note="street")
    m.place(BIRDS, a, -31, fade_in=0 if edge_in else 0.06, fade_out=0 if edge_out else 0.08, length=b - a, loop=True, note="birds")
m.place(OUTSIDE, CUT["s4"], -32, fade_in=0.06, fade_out=0.08, length=CUT["s5"] - CUT["s4"], loop=True, note="street through the garage door")
for a, b, f, lv in [(CUT["s2"], CUT["s3"], "sfx100v2_loop_ambient_01.ogg", -33), (CUT["s5"], CUT["s6"], "sfx100v2_loop_ambient_01.ogg", -33),
                    (CUT["s6"], CUT["s7"], "sfx100v2_loop_ambient_02.ogg", -32), (CUT["s7"], CUT["s8"], "sfx100v2_loop_ambient_03.ogg", -33)]:
    m.place(GEN / f, a, lv, fade_in=0.06, fade_out=0.08, length=b - a, loop=True, note="room tone")
m.place(LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav", CUT["s3"], -29, fade_in=0.06, fade_out=0.08,
        length=CUT["s4"] - CUT["s3"], loop=True, note="store fridges")

# Whips (the cuts and the one white flash are silent)
for k in ["s2", "s3", "s4", "s6", "s7", "s9"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# The hook: the cup comes up, the jet goes over (it is still off the top of frame in the loop's last second)
m.place(PLASTIC / "Plastic_03.wav", W["chocolate"] - 0.25, -18, note="cup lifted")
m.place(GEN / "sfx100v2_air_01.ogg", W["fly"] - 0.4, -17, fade_out=0.4, length=CUT["s2"] - W["fly"] + 0.35, note="the jet overhead (now crossing the sky in frame)")

# Kitchen, day: the flyer, taps on the carton's barcode, the calendar
m.place(PAPER / "Stationery_07.wav", W["spotted"] - 0.15, -15, note="flyer picked up")
for t in [W["every"], W["barcodes"], W["food"]]:
    m.place(UI / "click_002.ogg", t, -20, note="tap on the barcode")
m.place(UI / "confirmation_002.ogg", W["five"], -18, note="10 BARCODES = 500 MILES")
m.place(UI / "confirmation_004.ogg", W["doubled"], -16, note="x2 = 1,000 MILES")

# Store: a cup off the shelf, BARCODE ON EVERY CUP, into the cart
m.place(PLASTIC / "Plastic_05.wav", W["found"], -15, note="cup off the shelf")
m.place(UI / "confirmation_001.ogg", W["barcode"], -17, note="BARCODE ON EVERY CUP")
m.place(PLASTIC / "Plastic_08.wav", W["so"] + 0.7, -15, note="cup into the cart")

# Garage: the case thumps onto the stack; the wall of cases
m.place(IMPACT / "impactSoft_heavy_002.ogg", W["cases"] + 0.4, -11, note="case set down")
m.place(UI / "bong_001.ogg", W["twelve"], -16, note="ABOUT 12,000 CUPS")

# Kitchen, evening: the catch; every peel; the days crossed off
m.place(UI / "error_004.ogg", W["then2"] + 0.1, -15, note="THE CATCH")
PEELS = [CUT["s5"] + 0.25, CUT["s5"] + 1.0, W["double"], W["barcode2"], W["peeled"], W["mailed"] + 0.2, W["end"] + 0.3,
         W["david3"] + 0.3, W["hand"], W["may3"] + 0.1, W["david3"] + 0.1, W["peeled2"] + 0.45, W["hand"] + 0.1, W["may3"] + 0.3, W["out"] + 0.1]
for i, t in enumerate(sorted(PEELS)):
    m.place(PAPER / ["Stationery_03.wav", "Stationery_20.wav", "Stationery_30.wav"][i % 3], t, -22 + (i % 2) * 2, note="label peeled")
for t in [W["may3"] + 0.05, W["running"], W["out"], W["out"] + 0.25]:
    m.place(UI / "scratch_002.ogg", t, -19, note="a day crossed off")

# Hall: the case set down, the volunteers peel
m.place(IMPACT / "impactSoft_heavy_001.ogg", W["rest"] + 0.45, -12, note="case on the table")
m.place(UI / "confirmation_003.ogg", W["salvation"], -19, note="SALVATION ARMY")
for i, t in enumerate([W["salvation"] + 0.3, W["salvation"] + 0.6, W["volunteers"] + 0.1, W["peeled3"], W["peeled3"] + 0.2, W["peeled3"] + 0.4, W["barcodes3"], W["barcodes3"] + 0.35, W["him"]]):
    m.place(PAPER / ["Stationery_20.wav", "Stationery_03.wav", "Stationery_30.wav"][i % 3], t, -23, note="volunteer peels a label")

# Post office: the tub on the counter, two stamps
m.place(IMPACT / "impactGeneric_light_002.ogg", W["barcodes4"] + 0.4, -12, note="tub on the counter")
for t in [W["mail2"] - 0.1, W["mail2"] + 0.2]:
    m.place(IMPACT / "impactSoft_heavy_003.ogg", t, -12, note="rubber stamp")

# The miles arrive: mailbox door, the statement, Cindy runs out, the payoff sting
m.place(RPGS / "metalLatch.ogg", CUT["s8"] + 0.12, -15, note="mailbox door")
m.place(PAPER / "Stationery_12.wav", W["miles3"], -15, note="statement out")
for i in range(6):
    m.place(IMPACT / f"footstep_grass_00{i % 5}.ogg", CUT["s8"] + 0.35 + i * 0.28, -22, note="Cindy runs across the lawn")
m.place(JINGLE / "jingles_HIT00.ogg", W["million"], -15, note="1.25 MILLION MILES")

# Reveal: the barcodes light, the prices, the tokens rise to the same height, the label outweighs the cup
m.place(UI / "maximize_003.ogg", W["barcode5"], -16, note="every barcode lights")
m.place(MONEY / "Money_05.wav", W["twenty"], -14, note="ABOUT $20")
m.place(MONEY / "Money_12.wav", W["cents"], -15, note="25 cents")
m.place(MONEY / "Money_12.wav", W["twofifty"], -15, note="$2.50")
for t in [W["both"], W["both"] + 0.15]:
    m.place(UI / "maximize_006.ogg", t, -15, note="a miles token rises")
m.place(UI / "confirmation_004.ogg", W["same"], -15, note="SAME 1,000 MILES")
m.place(SWISH / "swish-3.wav", W["barcode6"], -19, note="the label flies to scale B")
m.place(IMPACT / "impactMetal_medium_002.ogg", W["worth"] + 0.25, -12, note="the label's pan drops")
m.place(UI / "confirmation_002.ogg", W["more"], -16, note="WORTH MORE")
m.place(RPGS / "creak2.ogg", CUT["s9"] + 0.25, -21, note="scale A settles (creak)")
for t in [W["both"] + 0.55, W["both"] + 0.7]:
    m.place(RPGS / "handleCoins.ogg", t, -18, note="coin chime as a token reaches the top")
