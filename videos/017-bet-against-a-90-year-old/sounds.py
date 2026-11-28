"""Sound for "The Bet Against a 90-Year-Old" (017-bet-against-a-90-year-old).
Run: python engine/tools/mix.py 017-bet-against-a-90-year-old --wav-only   (the full mix runs after the central render)
Times follow the flights in timing.json (CUT) and the word times (W); the few offsets match the place files (named
beside each line). Library sounds only (all CC0, plus the CC BY music). Edit the lines below and rerun."""

OWL = LIB / "owlish-home-202"
PAPER = OWL / "Paper & Stationery"
KEYS = OWL / "Keys, Locks, Door"
STEPS = [RPG / f"footstep0{i}.ogg" for i in range(10)]

# Music: a subtle suspense bed under the whole video, rising as she outlives him to the Christmas twist,
# low again under the reveal, fading only in the last second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (CUT["s4"], -23), (CUT["s5"], -22), (CUT["s7"], -20), (W["lawyerDied"], -17),
     (W["paying"], -18), (CUT["s8"], -24), (CUT["s9"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: the street (birds by day, a quiet town at dusk), the town through the flat's open balcony doors
m.place(BIRDS, CUT["s1"], -27, fade_in=0.3, fade_out=0.3, length=CUT["s2"] - CUT["s1"], loop=True, note="street birds")
m.place(BIRDS, CUT["s4"], -27, fade_in=0.2, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="street birds, 1975")
m.place(OUTSIDE, CUT["s7"], -28, fade_in=0.3, fade_out=0.4, length=CUT["s8"] - CUT["s7"], loop=True, note="town at dusk, Christmas")
for a, b in (("s2", "s3"), ("s5", "s6")):
    m.place(OUTSIDE, CUT[a], -31, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="the town through the balcony doors")

# Whip pans (the two real jumps in space; the other joins are hard cuts, and the one white flash, into 1995, is silent)
for i, cut in enumerate(("s2", "s9")):
    m.place(SWISH / f"swish-{(9, 2)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1 (street.js): the envelope changes hands on "every month"; he points up at her flat
m.place(PAPER / "Stationery_04.wav", W["pay"] - 0.05, -14, note="envelope held out")
m.place(PAPER / "Stationery_07.wav", W["everyMonth"] + 0.42, -12, note="she takes the envelope")
m.place(UI / "drop_002.ogg", W["everyMonth"], -15, note="EVERY MONTH label")
m.place(UI / "drop_003.ogg", W["getFlat"] + 0.05, -14, note="HER FLAT label")

# Flight 2 (flat.js): the 1965 calendar, she picks up a photograph
m.place(UI / "drop_001.ogg", W["y1965"], -15, note="1965 label")
m.place(RPG / "bookPlace1.ogg", W["noFamily"] - 0.15, -16, note="photograph lifted")

# Flight 3 (office.js): she signs; the envelope, the key, his sums, "a bargain"
m.place(PAPER / "Stationery_12.wav", CUT["s3"] + 0.1, -15, length=1.4, fade_out=0.3, note="pen on the contract")
m.place(RPG / "bookPlace2.ogg", W["francs"], -12, note="envelope put down at her end of the desk")
m.place(UI / "drop_002.ogg", W["francs"], -15, note="2,500 F A MONTH label")
m.place(PAPER / "Stationery_07.wav", W["long"] + 0.08, -13, note="she takes it")
m.place(KEYS / "Key_Lock_Door_03.wav", W["flatHis"] - 0.1, -11, length=0.8, fade_out=0.2, note="the key lifted")
m.place(UI / "tick_002.ogg", W["ninety2"], -15, note="90 label")
m.place(UI / "tick_001.ogg", W["fortySeven"], -15, note="47 label")
m.place(PAPER / "Stationery_15.wav", W["maths"] - 0.1, -14, length=1.6, fade_out=0.3, note="his sums on the pad")
m.place(UI / "confirmation_001.ogg", W["bargain"], -13, note="A BARGAIN label")

# Flight 4 (street.js): the postman's steps and the letterbox; her bicycle
for k in range(2):
    m.place(STEPS[k], CUT["s4"] + 0.0 + k * 0.33, -20, note="postman's steps")
m.place(RPG / "metalLatch.ogg", W["wentOut"] + 0.05, -11, note="envelope through the letterbox")
m.place(LIB / "antum-bicycle-horn/bicycle-horn-1.wav", W["hundred"] + 0.3, -16, note="her bicycle horn")
m.place(UI / "drop_004.ogg", W["hundred"], -15, note="100 label")

# Flight 5 (flat.js): the candles blown out on "nine"; the cigarette after the meal
m.place(GEN / "sfx100v2_air_01.ogg", W["nine"] + 0.05, -12, note="she blows out the candles")
m.place(UI / "drop_001.ogg", W["hundred109"], -15, note="109 label")
m.place(RPG / "metalClick.ogg", W["smoked"] - 0.05, -16, note="cigarette lifted from the ashtray")
m.place(GEN / "sfx100v2_air_02.ogg", W["cigarette"] + 0.6, -20, note="one small puff")
m.place(UI / "drop_003.ogg", W["h117"], -15, note="UNTIL 117 label")

# Flight 6 (office.js): one more envelope on the tower
m.place(RPG / "bookPlace3.ogg", W["envelopes2"] + 0.05, -12, note="envelope on the tower")

# Flight 7 (street.js): the widow's steps, the post box on "keep paying"
for k in range(5):
    m.place(STEPS[(k + 4) % 10], CUT["s7"] + 1.0 + k * 0.6, -22, note="the widow's steps")
m.place(UI / "drop_002.ogg", W["christmas"], -16, note="25 DEC 1995 label")
m.place(RPG / "metalLatch.ogg", W["keepPaying"] + 0.1, -12, note="envelope into the post box")

# Flight 8 (reveal.js): envelopes land month by month; the flood; the balance tips
T_E0, T_E1 = W["everyMonth2"] + 0.1, W["again"] + 0.3
m.place(UI / "drop_001.ogg", W["lifeSale"], -15, note="LIFE SALE label")
m.place(UI / "drop_004.ogg", W["oneDate"], -14, note="ONE DATE label")
for i in range(10):
    m.place(PAPER / ("Stationery_02.wav" if i % 2 else "Stationery_03.wav"), T_E0 + i * (T_E1 - T_E0) / 9 + 0.2, -17, length=0.25, fade_out=0.08, note="an envelope lands")
m.place(UI / "drop_002.ogg", W["herLife"], -15, note="HER LIFE label")
m.place(UI / "error_004.ogg", W["notHis"] + 0.25, -15, note="NOT HIS label")
m.place(UI / "drop_003.ogg", W["passed"] + 0.2, -15, note="HIS FAMILY label")
m.place(PAPER / "Stationery_20.wav", W["inTheEnd"] + 0.3, -12, length=2.6, fade_out=0.5, note="the flood of envelopes")
m.place(GEN / "sfx100v2_metal_hit_01.ogg", W["paid"], -9, note="the balance swings level")
m.place(IMPACT / "impactMetal_heavy_002.ogg", W["double"], -7, note="the balance tips")
m.place(UI / "drop_004.ogg", W["double"] + 0.05, -14, note="MORE THAN 2x label")

# Flight 9 (party.js): applause for 122; the verdict
m.place(LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav", W["h122"], -20, fade_in=0.2, fade_out=0.8, length=2.6, note="a little applause")
m.place(UI / "confirmation_002.ogg", W["oldest"], -15, note="OLDEST PERSON EVER RECORDED label")
