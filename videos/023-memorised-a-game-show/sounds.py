"""Sound for "The Man Who Memorised a Game Show" (023-memorised-a-game-show).
Run: python engine/tools/mix.py 023-memorised-a-game-show --wav-only   (render.mjs runs the full mix after the render)
Times follow the flights in timing.json (CUT) and the word times (W). The presses, stops and thief times repeat the
formulas the place files use (named beside each line). Library sounds only; every one is CC0 except the music."""

APPLAUSE = LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav"
CROWD = LIB / "starninjas-crowd/crowd_shouting_0.ogg"
BOING = LIB / "aeva-boing/boing.flac"
ROOM = LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav"
JINGLE = LIB / "kenney-jingles"
DIGI = LIB / "kenney-digital"
MONEY = LIB / "owlish-home-202/Money"
PLASTIC = LIB / "owlish-home-202/Plastic"
PAPER = LIB / "owlish-home-202/Paper & Stationery"
SNOW_STEPS = [IMPACT / f"footstep_snow_00{i}.ogg" for i in range(5)]
WOOD_STEPS = [IMPACT / f"footstep_wood_00{i}.ogg" for i in range(5)]

# ---- event times, as in the place files ----
A_PRESS = [W["pressed"] - 0.12 + i * (W["every"] + 0.15 - W["pressed"] + 0.12) / 7 for i in range(8)]  # studio.js A_PRESS
A_STOPS = [p + 0.06 for p in A_PRESS]
B_PRESS = [W["button"] - 0.05, W["cartoon"] - 0.32]                                                       # studio.js B_PRESS
B_WIN = W["stops"] - 0.08
THIEF_B, THIEF_C = W["whammy"] - 0.06, W["hitWhammy"] - 0.04                                             # studio.js THIEF_B/C
C_PRESS = [W["firstSpin"] + 0.1, W["square4"] - 0.12, W["square8"] - 0.12] + [W["twentyNine2"] + i * 0.47 for i in range(7)]
C_STOPS = [p + 0.08 for p in C_PRESS[1:]]
JAB = [W["pause1"] - 0.04, W["play"] - 0.04, W["pause2"] - 0.04]                                           # den.js JAB
OFF = W["doneIt"] - 0.25                                                                                   # control.js OFF
PATH_T = [W["fiveFixed"] - 0.1 + p * 0.22 for p in range(5)]                                              # reveal.js PATH_T
PRESS2 = W["press2"] - 0.05                                                                                # reveal.js PRESS
FLIP = [W["hunted"], W["hunted"] + 0.55, W["rule"] - 0.1]                                                 # office.js FLIP
studio = [(CUT["s1"], CUT["s2"]), (CUT["s2"], CUT["s3"]), (CUT["s6"], CUT["s7"]), (CUT["s10"], LENGTH)]

# ---- music: always there; up for the streak and the control room, down under the reveal, out in the last second ----
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s6"], -23), (W["twentyNine2"], -19), (W["onAndOn"], -17), (W["won"], -17),
     (CUT["s8"], -24), (CUT["s10"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# ---- beds ----
for a, b in studio:  # the studio audience murmur under every studio visit
    m.place(APPLAUSE, a, -30, fade_in=0.2, fade_out=0.3, length=b - a, loop=True, note="studio audience bed")
m.place(OUTSIDE, CUT["s4"], -24, fade_in=0.2, fade_out=0.3, length=CUT["s5"] - CUT["s4"], note="winter street outside")
m.place(ROOM, CUT["s5"], -30, fade_in=0.2, fade_out=0.2, length=CUT["s6"] - CUT["s5"], note="den room tone (TV hum)")
m.place(ROOM, CUT["s7"], -29, fade_in=0.2, fade_out=0.3, length=CUT["s8"] - CUT["s7"], note="control room equipment hum")
m.place(ROOM, CUT["s3"], -32, fade_in=0.2, fade_out=0.3, length=CUT["s4"] - CUT["s3"], note="office room tone")

# ---- joins: a swish on every whip (flashes and cuts silent) ----
for i, cut in enumerate(("s3", "s4", "s7", "s9", "s10")):
    m.place(SWISH / f"swish-{(9, 4, 6, 9, 4)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# ---- 1. the hook: eight presses, the light stops on 4 and 8, his score climbs ----
for p in A_PRESS:
    m.place(UI / "click_003.ogg", p, -10, note="podium button")
for i, s in enumerate(A_STOPS):
    m.place(UI / ("confirmation_001.ogg" if i % 2 else "confirmation_002.ogg"), s, -13, note="light stops on a money square")
m.place(APPLAUSE, W["twentyNine"] + 0.1, -16, fade_in=0.3, fade_out=0.8, length=2.6, note="audience applause")
m.place(UI / "drop_002.ogg", W["twentyNine"], -14, note="29 IN A ROW label")

# ---- 2. 1983: the light jumps; a win; the thief ----
for i in range(int((W["button"] - W["lights"]) / 0.16)):
    m.place(UI / "tick_001.ogg", W["lights"] + i * 0.16, -21, note="the light hopping round the board")
m.place(UI / "click_003.ogg", B_PRESS[0], -10, note="podium button")
m.place(JINGLE / "jingles_NES03.ogg", B_WIN, -14, note="win ding")
m.place(APPLAUSE, W["win"], -18, fade_in=0.2, fade_out=0.6, length=1.4, note="applause for the win")
m.place(UI / "click_003.ogg", B_PRESS[1], -10, note="podium button")
m.place(BOING, THIEF_B, -9, align="onset", fade_out=0.3, length=1.2, note="thief springs out of the tile")
m.place(UI / "error_004.ogg", W["steals"], -13, note="score drops to $0")
m.place(CROWD, W["whammy"] + 0.15, -24, fade_in=0.05, fade_out=0.4, length=0.9, note="audience groans")

# ---- 3. office, 1983 ----
m.place(RPG / "bookFlip3.ogg", CUT["s3"] + 0.4, -18, note="chart paper")
for i in range(5):
    m.place(UI / "tick_002.ogg", W["five"] - 0.15 + i * 0.07, -15, note="five lamps light")
m.place(UI / "drop_003.ogg", W["five"], -14, note="ONLY 5 PATTERNS label")
m.place(GEN / "sfx100v2_wood_hit_01.ogg", W["five"] - 0.15, -16, note="tap on the pattern box")

# ---- 4. Ohio: snow steps, a pat on the truck ----
for i in range(6):
    m.place(SNOW_STEPS[i % 5], CUT["s4"] + 0.05 + i * 0.36, -17, note="footsteps in snow")
for at in (W["truck"] + 0.05, W["truck"] + 0.3):
    m.place(IMPACT / "impactMetal_light_002.ogg", at, -15, note="pats the truck")
m.place(UI / "error_002.ogg", W["outOfWork"], -16, note="OUT OF WORK label")

# ---- 5. den: the VCR, record, play, pause play pause, pencil ----
m.place(UI / "drop_001.ogg", W["vcr"], -15, note="VCR label")
m.place(PLASTIC / "Plastic_04.wav", W["taped"] - 0.05, -13, note="VCR record button")
m.place(PLASTIC / "Plastic_07.wav", W["played"] - 0.05, -13, note="VCR play button")
for j in JAB:
    m.place(UI / "switch_002.ogg", j, -9, note="remote: pause / play")
m.place(PAPER / "Stationery_12.wav", JAB[0] + 0.12, -16, length=0.4, fade_out=0.1, note="pencil on the notebook")
m.place(PAPER / "Stationery_12.wav", JAB[2] + 0.1, -16, length=0.5, fade_out=0.1, note="pencil on the notebook")

# ---- 6. May 1984: walk on, a thief, then 4, 8, and the streak ----
m.place(APPLAUSE, CUT["s6"], -17, fade_in=0.1, fade_out=0.6, length=1.6, note="applause as he walks on")
for i in range(4):
    m.place(WOOD_STEPS[i % 5], CUT["s6"] + 0.15 + i * 0.4, -19, note="footsteps on the riser")
for p in C_PRESS:
    m.place(UI / "click_003.ogg", p, -10, note="podium button")
m.place(BOING, THIEF_C, -9, align="onset", fade_out=0.3, length=1.2, note="thief springs out on his first spin")
m.place(CROWD, W["hitWhammy"] + 0.15, -24, fade_in=0.05, fade_out=0.4, length=0.9, note="audience groans")
for i, s in enumerate(C_STOPS):
    m.place(UI / ("confirmation_001.ogg" if i % 2 else "confirmation_002.ogg"), s, -13, note="light stops on 4 or 8")
m.place(UI / "drop_002.ogg", W["four"], -15, note="SQUARE 4 label")
m.place(UI / "drop_003.ogg", W["eight"], -15, note="SQUARE 8 label")
m.place(APPLAUSE, W["row2"] - 0.2, -14, fade_in=0.3, fade_out=1.0, length=2.6, note="applause swells: 29 in a row")

# ---- 7. control room ----
m.place(PLASTIC / "Plastic_12.wav", OFF, -14, note="headset pulled off")
m.place(DIGI / "twoTone1.ogg", W["won"], -17, note="monitor shows the total")
m.place(MONEY / "Money_05.wav", W["hundred"], -11, note="cash: $110,237")
m.place(UI / "drop_004.ogg", W["hundred"] + 0.05, -15, note="$110,237 label")

# ---- 8. reveal ----
m.place(DIGI / "lowDown.ogg", W["never"], -17, note="NOT RANDOM label")
for i, at in enumerate(PATH_T):
    m.place(DIGI / f"phaseJump{i + 1}.ogg", at, -19, note="a light path draws in")
for i in range(2):
    m.place(DIGI / "powerUp2.ogg", W["twoSquares"] + i * 0.2, -16, note="square 4 / 8 pushes out")
m.place(RPG / "handleCoins.ogg", W["cash2"], -12, note="coins: cash plus a spin")
m.place(UI / "click_003.ogg", PRESS2, -9, note="he presses")
m.place(JINGLE / "jingles_NES03.ogg", PRESS2 + 0.04, -14, note="square 4 lights")

# ---- 9. the lawyers ----
for at in FLIP:
    m.place(RPG / ("bookFlip1.ogg" if at != FLIP[1] else "bookFlip2.ogg"), at, -11, note="rulebook page")
m.place(UI / "drop_001.ogg", W["wasnt"], -15, note="NO RULE BROKEN label")

# ---- 10. the last line ----
m.place(APPLAUSE, CUT["s10"] - 0.05, -15, fade_in=0.2, fade_out=0.8, length=LENGTH - CUT["s10"] + 0.05, note="applause and confetti")
