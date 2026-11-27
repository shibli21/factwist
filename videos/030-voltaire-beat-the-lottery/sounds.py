"""Sound for "The Writer Who Beat the King's Lottery" (030-voltaire-beat-the-lottery).
Run: python engine/tools/mix.py 030-voltaire-beat-the-lottery   (check with --wav-only)
Times follow the flights in timing.json (CUT) and the word times (W); the few derived times are the ones the place
files compute from them (named beside each line). Library sounds only (all CC0 except the music, CC BY 4.0)."""

OWL = LIB / "owlish-home-202"
MONEY = [OWL / "Money" / f"Money_{i:02d}.wav" for i in range(1, 39)]
PAPER = [OWL / "Paper & Stationery" / f"Stationery_{i:02d}.wav" for i in range(1, 15)]
CROWD = LIB / "starninjas-crowd/crowd_shouting_0.ogg"
APPLAUSE = LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav"
FIRE = LIB / "antum-fire/fire-1.wav"
WOOD_STEP = [IMPACT / f"footstep_wood_00{i}.ogg" for i in range(5)]
STREET_STEP = [IMPACT / f"footstep_concrete_00{i}.ogg" for i in range(5)]

# derived times, as in the place files
STOP6 = CUT["s6"] + 0.45                      # hall.js: the drum stops for the draw
PICK1, PICK6 = 2.05, STOP6 + 0.05             # hall.js: the slip leaves the hatch
OPEN = [W["names"] - 0.15, W["again"] - 0.1, W["again2"] - 0.1]   # hall.js: the board's shutters
POUR0, POUR1 = W["state"] + 0.05, W["pot"] + 0.2                  # office.js: the sack is tipped
FILL0, FILL1 = POUR0 + 0.45, POUR1 - 0.3
FLY0, FLY1 = W["either"] + 0.1, W["one"] - 0.1                    # reveal.js: both tickets fly into the drum
FLOOD0, FLOOD1 = W["cheap3"] + 0.05, W["chances"] + 0.3           # reveal.js: the flood of cheap slips
TOP0, TOP1 = W["pot2"] - 0.2, CUT["s8"] - 0.1                    # reveal.js: the state's coins into the pot
STAMP_T = W["noRules"] - 0.02                                     # council.js

# Music: a subtle suspense bed under the whole video, rising to Desforts's objection, low again under the reveal,
# fading only in the last second
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s6"], -22), (W["desforts2"], -18), (W["object"], -17), (W["said"], -18),
     (CUT["s7"], -24), (CUT["s8"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: a murmuring crowd in the draw hall, the street outside, the fire in the office
m.place(CROWD, CUT["s1"], -31, fade_in=0.2, fade_out=0.3, length=CUT["s2"] - CUT["s1"], loop=True, note="hall crowd murmur")
m.place(CROWD, CUT["s6"], -30, fade_in=0.3, fade_out=0.4, length=CUT["s7"] - CUT["s6"], loop=True, note="hall crowd murmur")
m.place(OUTSIDE, CUT["s2"], -27, fade_in=0.3, fade_out=0.4, length=CUT["s3"] - CUT["s2"], loop=True, note="street ambience")
m.place(OUTSIDE, CUT["s5"], -27, fade_in=0.3, fade_out=0.4, length=CUT["s6"] - CUT["s5"], loop=True, note="street ambience")
m.place(LIB / "horse-trotting/Trot.ogg", CUT["s2"] + 0.2, -31, fade_in=0.5, fade_out=0.8, length=3.0, note="a horse passes off screen")
m.place(FIRE, CUT["s3"], -29, fade_in=0.4, fade_out=0.4, length=CUT["s4"] - CUT["s3"], loop=True, note="office fireplace")

# Whip pans where the place changes (the white flashes are left silent)
for i, cut in enumerate(("s2", "s3", "s5", "s6", "s9")):
    m.place(SWISH / f"swish-{(9, 4, 6, 9, 4)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1: the hall. The drum slows, a bundle lands on the pile, a slip is drawn, the crowd claps
m.place(RPG / "creak1.ogg", 0.15, -17, note="the drum turns")
m.place(RPG / "bookPlace2.ogg", W["stacks"] + 0.2, -10, note="bundle of bonds onto the pile")
m.place(PAPER[1], PICK1, -12, note="slip drawn from the hatch")
m.place(APPLAUSE, W["winning"] + 0.25, -21, fade_in=0.1, fade_out=0.5, length=1.3, note="the hall claps")
m.place(UI / "drop_002.ogg", W["kings"], -13, note="KING'S LOTTERY")

# Flight 2: the street. PARIS, 1729; the arrow swings down; a bond up close; footsteps of the passer-by
m.place(UI / "drop_001.ogg", W["y1729"], -14, note="PARIS, 1729")
m.place(RPG / "creak2.ogg", W["lost"], -12, note="the price arrow swings down")
m.place(UI / "drop_003.ogg", W["lost"] + 0.2, -13, note="LOST VALUE")
m.place(PAPER[4], W["promises"] - 0.1, -12, note="the bond held out")
m.place(UI / "drop_001.ogg", W["promises"], -15, note="A PROMISE TO PAY")
for i in range(5):
    m.place(STREET_STEP[i % 5], W["people"] - 1.5 + i * 0.34, -22, note="passer-by footsteps")
m.place(RPG / "cloth2.ogg", W["faith"], -16, note="she waves it away")

# Flight 3: the office. The plan, the sack of the state's money poured into the pot, taps on the plan
m.place(UI / "drop_002.ogg", W["desforts"], -14, note="DESFORTS")
m.place(PAPER[7], W["setUp"], -15, note="hand on the plan")
for i in range(4):
    m.place(WOOD_STEP[i], W["lottery2"] + 0.4 + i * 0.4, -22, note="the clerk walks in")
m.place(RPG / "handleCoins.ogg", POUR0 + 0.2, -11, note="sack tipped")
for i, k in enumerate(range(6)):
    m.place(MONEY[(k * 5) % 38], FILL0 + i * (FILL1 - FILL0) / 6, -10, note="coins pour into the pot")
m.place(UI / "drop_004.ogg", W["extra"], -13, note="+ STATE MONEY")
m.place(PAPER[2], W["looked"], -16, note="he leans over the plan")
for at in (W["reason"], W["ticket"]):
    m.place(GEN / "sfx100v2_wood_hit_01.ogg", at, -14, note="tap on the plan")

# Flight 4: the study. Quill scratching, the labels, footsteps in, a cheer
m.place(PAPER[8], CUT["s4"] + 0.1, -16, note="quill on paper")
m.place(UI / "drop_001.ogg", W["laCondamine"], -14, note="LA CONDAMINE")
m.place(UI / "drop_002.ogg", W["voltaire"], -14, note="VOLTAIRE")
for i in range(4):
    m.place(WOOD_STEP[(i + 2) % 5], W["friend"] - 1.5 + i * 0.4, -22, note="Voltaire walks in")
m.place(APPLAUSE, W["together"], -24, fade_out=0.3, length=0.5, note="a friend claps")

# Flight 5: the street again. A bundle onto the cart, coins change hands, Voltaire's ticket books
m.place(RPG / "bookPlace3.ogg", CUT["s5"] + 1.4, -10, note="bundle onto the handcart")
m.place(RPG / "handleCoins2.ogg", W["cheap"] - 0.1, -12, note="paying for cheap bonds")
m.place(UI / "drop_003.ogg", W["cheap"], -14, note="CHEAP BONDS")
m.place(RPG / "bookFlip2.ogg", W["books"] - 0.2, -14, note="ticket books")
m.place(UI / "drop_001.ogg", W["books"], -14, note="BOOKS OF TICKETS")

# Flight 6: the hall again. The drum stops, a slip is drawn, the shutters open, 13 wins, Desforts storms in
m.place(RPG / "creak3.ogg", CUT["s6"] + 0.05, -16, note="the drum slows")
m.place(PAPER[1], PICK6, -12, note="slip drawn")
for at in OPEN:
    m.place(RPG / "metalLatch.ogg", at, -12, note="shutter opens on the winners board")
m.place(UI / "drop_002.ogg", W["same"], -14, note="SAME NAME")
m.place(MONEY[20], W["thirteen"] - 0.05, -11, note="thirteen wins")
m.place(UI / "drop_004.ogg", W["thirteen"], -12, note="13 WINS")
for i in range(6):
    m.place(WOOD_STEP[i % 5], W["object"] - 2.3 + i * 0.37, -18, note="Desforts strides in")
m.place(IMPACT / "impactPunch_heavy_000.ogg", W["object"] - 0.1, -8, note="he points: object")
m.place(UI / "drop_003.ogg", W["object"], -14, note="DESFORTS")

# Flight 7: the reveal
m.place(UI / "drop_001.ogg", W["small"], -14, note="SMALL BOND")
m.place(MONEY[3], W["cheap2"] - 0.1, -12, note="one coin: a cheap ticket")
m.place(UI / "drop_002.ogg", W["cheap2"], -14, note="CHEAP TICKET")
m.place(UI / "drop_001.ogg", W["big"], -14, note="BIG BOND")
m.place(MONEY[11], W["dear"] - 0.1, -10, note="a column of coins: a dear ticket")
m.place(UI / "drop_004.ogg", W["dear"], -14, note="DEAR TICKET")
m.place(SWISH / "swish-2.wav", FLY0, -18, note="both tickets fly into the drum")
m.place(UI / "glass_002.ogg", FLY1, -13, note="they land as one slip each")
m.place(UI / "drop_002.ogg", W["one"], -13, note="ONE SLIP EACH")
for i in range(14):
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_002.ogg"), FLOOD0 + 0.6 + i * (FLOOD1 - FLOOD0) / 14, -20, note="cheap slips pour in")
m.place(UI / "confirmation_002.ogg", W["more"], -14, note="MORE CHANCES")
for i in range(5):
    m.place(MONEY[(i * 7 + 2) % 38], TOP0 + 0.25 + i * (TOP1 - TOP0 - 0.4) / 5, -11, note="state coins into the pot")
m.place(UI / "drop_004.ogg", W["state2"], -14, note="+ STATE MONEY")

# Flight 8: the council stamps the ruling
m.place(IMPACT / "impactPunch_heavy_001.ogg", STAMP_T, -6, note="the seal slams down")
m.place(RPG / "bookPlace1.ogg", STAMP_T + 0.02, -11, note="seal on paper")
m.place(UI / "confirmation_001.ogg", STAMP_T + 0.08, -14, note="NO RULES BROKEN")

# Flight 9: the small print
m.place(PAPER[5], CUT["s9"] + 0.2, -16, note="the ticket held up")
m.place(UI / "glass_001.ogg", W["small2"] - 0.05, -15, note="SMALL PRINT")
