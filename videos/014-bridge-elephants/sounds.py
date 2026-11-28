"""Sound for "Why 21 Elephants Crossed the Brooklyn Bridge" (014-bridge-elephants).
Run: python engine/tools/mix.py 014-bridge-elephants --wav-only
Times follow the flights in timing.json (CUT) and the word times (W); the few derived times repeat the constants the
place files compute from W (named beside each line). Library sounds only (all CC0 apart from the music, CC BY 4.0).
Edit the lines below and rerun; the picture is not rendered again."""

# Music: a subtle suspense bed under the whole video, rising through the crush on the stairs and the held breath,
# low again under the reveal, fading only in the last second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (CUT["s3"], -23), (W["screamed"], -20), (W["crush"], -17), (W["died"], -18),
     (W["itself"], -22), (CUT["s4"], -24), (CUT["s5"], -23), (W["held"], -18), (W["broke"], -20), (W["advertising"], -23),
     (CUT["s6"], -24), (CUT["s7"], -23), (CUT["s8"], -22), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

CROWD = LIB / "starninjas-crowd/crowd_shouting_0.ogg"
APPLAUSE = LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav"
OUT = LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg"

# ---- beds ----
# night on the promenade: the crowd murmuring (flights 1, 5, 8); held down while they hold their breath
m.place(CROWD, CUT["s1"], -27, fade_in=0.3, fade_out=0.3, length=CUT["s2"] - CUT["s1"], loop=True, note="crowd on the promenade")
m.place(CROWD, CUT["s5"], -27, fade_in=0.3, fade_out=0.3, length=W["held"] - CUT["s5"], loop=True, note="crowd on the promenade")
m.place(CROWD, W["broke"] + 0.1, -26, fade_in=0.2, fade_out=0.4, length=CUT["s6"] - W["broke"] - 0.1, loop=True, note="crowd again after nothing broke")
m.place(CROWD, CUT["s8"], -26, fade_in=0.3, fade_out=0.8, length=LENGTH - CUT["s8"], loop=True, note="crowd, last line")
# day by the river (flight 2): water and the outdoors
m.place(WATER / "loop_water_01.ogg", CUT["s2"], -27, fade_in=0.3, fade_out=0.3, length=CUT["s3"] - CUT["s2"], loop=True, note="river water")
m.place(OUT, CUT["s2"], -29, fade_in=0.3, fade_out=0.3, length=CUT["s3"] - CUT["s2"], loop=True, note="outdoor ambience")
# the stairs (flight 3): a holiday crowd, then a surge of shouting at the scream and the crush
m.place(CROWD, CUT["s3"], -24, fade_in=0.2, fade_out=0.2, length=W["screamed"] - CUT["s3"], loop=True, note="holiday crowd on the stairs")
m.place(CROWD, W["screamed"], -13, fade_in=0.1, fade_out=1.2, length=W["died"] - W["screamed"], loop=True, note="the crowd shouts: scream and crush")
m.place(CROWD, W["died"], -27, fade_in=0.4, fade_out=0.4, length=CUT["s4"] - W["died"], loop=True, note="the crowd afterwards")
# the office (flight 4): the wall clock
for i in range(int((CUT["s5"] - CUT["s4"]) / 1.0)):
    m.place(UI / "tick_001.ogg", CUT["s4"] + 0.4 + i, -27, note="wall clock")
# the reveal (flights 6, 7): a low machine hum
m.place(GEN / "sfx100v2_loop_machine_01.ogg", CUT["s6"], -29, fade_in=0.3, fade_out=0.3, length=CUT["s8"] - CUT["s6"], loop=True, note="showroom hum")

# ---- joins: hard cuts, except one whip (office to the parade, s5, a jump in space) and the one white flash (s6, into the
# reveal, silent) ----
m.place(SWISH / "swish-9.wav", CUT["s5"] - 0.09, -15, note="whip pan")

# ---- elephants: heavy soft footfalls under the parade; Jumbo's own, louder, in close-up ----
def thuds(t0, t1, every, gain, note, files=("impactSoft_heavy_000.ogg", "impactSoft_heavy_002.ogg", "impactPunch_medium_001.ogg")):
    t, i = t0, 0
    while t < t1:
        m.place(IMPACT / files[i % len(files)], t, gain, note=note)
        t += every
        i += 1
thuds(0.15, CUT["s2"] - 0.2, 0.43, -18, "elephant footfalls")
thuds(CUT["s5"] + 0.4, W["jumbo"] - 0.2, 0.43, -20, "elephant and camel footfalls")
thuds(W["jumbo"] - 0.1, W["advertising"] + 0.6, 0.57, -12, "Jumbo's footfalls", files=("impactPunch_heavy_000.ogg", "impactPunch_heavy_002.ogg"))
thuds(CUT["s8"] + 0.2, LENGTH - 0.6, 0.45, -22, "elephant footfalls, far")

# ---- flight 1: the hook ----
m.place(RPG / "cloth2.ogg", 0.1, -16, note="Barnum waves")
m.place(UI / "drop_001.ogg", W["elephants"], -14, note="21 ELEPHANTS label")
m.place(APPLAUSE, 0.3, -24, fade_in=0.4, fade_out=0.8, length=CUT["s2"] - 0.3, note="the crowd cheers the elephants")

# ---- flight 2: May 1883 ----
m.place(UI / "drop_002.ogg", W["may1883"], -14, note="MAY 1883 label")
m.place(UI / "drop_003.ogg", W["longest"], -14, note="LONGEST IN THE WORLD label")
m.place(RPG / "creak2.ogg", W["many"] + 0.3, -18, note="the ferry creaks as they look up")

# ---- flight 3: the stairs ----
m.place(UI / "drop_001.ogg", W["sixDays"], -14, note="MAY 30, 1883 label")
for i, at in enumerate((CUT["s3"] + 0.3, CUT["s3"] + 0.9, CUT["s3"] + 1.4, CUT["s3"] + 2.1)):
    m.place(STEPS_WOOD[i % 4], at, -20, note="feet on the wooden stairs")
m.place(RPG / "cloth3.ogg", W["woman"] - 0.1, -14, note="the woman trips")
m.place(IMPACT / "impactWood_medium_001.ogg", W["fell"], -7, note="she falls on the steps")
m.place(IMPACT / "impactSoft_heavy_001.ogg", W["fell"] + 0.02, -8, note="the soft thud of the body")
m.place(UI / "error_004.ogg", W["screamed"] + 0.25, -15, note="IT'S FALLING! label")
for i in range(10):
    m.place(STEPS_WOOD[i % 4], W["crush"] - 0.3 + i * 0.13, -14, note="the crush: feet on the stairs")
for i, at in enumerate((W["crush"] + 0.25, W["crush"] + 0.5, W["crush"] + 0.75, W["crush"] + 1.05)):
    m.place(IMPACT / f"impactWood_light_00{i}.ogg", at, -15, note="a hat tumbles down the steps")
m.place(IMPACT / "impactBell_heavy_001.ogg", W["twelve"], -14, fade_out=1.0, note="12 DIED: a low bell")
m.place(UI / "confirmation_001.ogg", W["itself"] + 0.1, -14, note="THE BRIDGE: FINE label")

# ---- flight 4: the office ----
m.place(RPG / "cloth1.ogg", W["showman"], -14, note="Barnum sweeps his hat")
m.place(UI / "drop_002.ogg", W["barnum"], -15, note="P. T. BARNUM label")
m.place(RPG / "bookPlace1.ogg", W["offered"] + 0.05, -13, note="he slaps the poster")
m.place(RPG / "cloth4.ogg", W["turned"] - 0.3, -15, note="the official lifts the card")
m.place(UI / "error_002.ogg", W["turned"] + 0.1, -11, note="NO")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["circus"] - 0.15, -12, fade_out=0.4, length=1.4, note="the official laughs: a circus stunt?")
m.place(RPG / "bookFlip1.ogg", W["yearLater"] + 0.05, -10, note="the calendar page flips to 1884")
m.place(RPG / "bookFlip3.ogg", W["yes"] - 0.5, -14, note="the card turns over")
m.place(UI / "confirmation_002.ogg", W["yes"] - 0.15, -10, note="YES")
m.place(APPLAUSE, W["yes"] - 0.1, -26, fade_in=0.05, fade_out=0.4, length=CUT["s5"] - W["yes"] + 0.2, note="Barnum cheers (a few claps)")

# ---- flight 5: the parade ----
m.place(UI / "drop_001.ogg", W["may17"] - 0.1, -14, note="MAY 17, 1884 label")
m.place(UI / "drop_003.ogg", W["twentyOne"], -14, note="21 ELEPHANTS label")
m.place(UI / "drop_004.ogg", W["seventeen"], -14, note="17 CAMELS label")
m.place(UI / "drop_002.ogg", W["manhattan"] - 0.2, -16, note="FROM MANHATTAN label")
m.place(APPLAUSE, W["thousands"] - 0.2, -15, fade_in=0.2, fade_out=0.9, length=2.4, note="thousands watched: the crowd cheers")
m.place(UI / "drop_001.ogg", W["jumbo"], -13, note="JUMBO label")
m.place(RPG / "creak1.ogg", W["held"] + 0.25, -14, note="the deck creaks under Jumbo")
m.place(RPG / "creak3.ogg", W["breath"] + 0.1, -16, note="the deck creaks again")
m.place(UI / "confirmation_003.ogg", W["broke"] - 0.05, -12, note="NOTHING BROKE label")
m.place(APPLAUSE, W["broke"] + 0.1, -13, fade_in=0.1, fade_out=1.4, length=3.4, note="the crowd cheers: nothing broke")
m.place(RPG / "cloth1.ogg", W["advertising"], -17, note="the circus banner flaps")
m.place(UI / "pluck_001.ogg", W["strong"] - 0.1, -13, note="the main cable, plucked")

# ---- flight 6: the reveal ----
for i in range(4):
    m.place(UI / f"maximize_00{i + 1}.ogg", W["four"] - 0.1 + i * 0.16, -14, note="a main cable lights up")
m.place(UI / "drop_002.ogg", W["four"], -15, note="4 MAIN CABLES label")
m.place(UI / "glass_002.ogg", W["fiveThousand"], -13, note="5,000+ STEEL WIRES: the cut end shines")
m.place(UI / "drop_003.ogg", W["designer"], -15, note="JOHN ROEBLING label")
m.place(IMPACT / "impactPlate_light_000.ogg", W["designer"] + 0.25, -11, note="the NEEDED block (reveal.js T_BLOCK1)")
for i in range(5):
    m.place(IMPACT / f"impactPlate_light_00{(i + 1) % 5}.ogg", W["six"] - 0.05 + i * 0.12, -12 + i, note="five more blocks stack up (reveal.js T_SIX)")
m.place(UI / "confirmation_004.ogg", W["six"] + 0.5, -12, note="ABOUT 6x label")

# ---- flight 7: 1878 ----
m.place(UI / "drop_004.ogg", CUT["s7"] + 0.1, -15, note="1878 label")
for i in range(4):
    m.place(STEPS_WOOD[i % 4], CUT["s7"] + 0.05 + i * 0.4, -18, note="the supplier pushes the reel")
m.place(IMPACT / "impactWood_heavy_002.ogg", CUT["s7"] + 1.0, -16, note="the reel stops")
m.place(UI / "error_006.ogg", W["caught"], -10, note="caught")
m.place(UI / "glitch_002.ogg", W["bad"] - 0.05, -13, note="bad wires turn red")
m.place(UI / "error_001.ogg", W["bad"] + 0.1, -16, note="BAD WIRE label")
ring0, ring1 = W["added"] - 0.05, W["every"] + 0.1  # reveal.js T_RING
for i in range(24):
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_002.ogg"), ring0 + (ring1 - ring0) * i / 23, -17, note="new wires click in round the cable")
m.place(UI / "confirmation_001.ogg", W["hundredFifty"], -11, note="+150 WIRES label")

# ---- flight 8: the last line ----
m.place(APPLAUSE, CUT["s8"] + 0.1, -21, fade_in=0.3, fade_out=1.0, length=LENGTH - CUT["s8"] - 0.2, note="the crowd on the bridge, far")
