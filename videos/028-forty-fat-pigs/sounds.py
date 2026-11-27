"""Sound for "The Forty Pigs That Broke a Castle" (028-forty-fat-pigs).
Run: python engine/tools/mix.py 028-forty-fat-pigs   (--wav-only for a check without a picture)
Times follow the flights (CUT) and the word times (W) in timing.json. The few derived times repeat the constants the
place files use, named beside each line (camp.js FIRE1, ROAD; castle.js COLLAPSE, IMPACT (STRIKES here); hall.js SHUT, BAR;
reveal.js FALL, CAVE; round.js HITS). Library sounds only; audio/sfx/collapse-rumble.wav is built from CC0 library
impacts (see audio/CREDITS.md)."""

FIRE1 = W["hurled"] - 0.2               # camp.js: the engine in flight 3 lets go
ROAD = W["eat"] - 1.6                   # camp.js: the pigs set off up the road
COLLAPSE = W["corner"] + 0.45           # castle.js: the south-east corner starts to go
STRIKES = [W["defenders"] + 0.05, W["tower"] + 0.05, W["strong"] + 0.25]  # castle.js: stones strike the keep
SHUT = W["heldOn"] - 0.65               # hall.js: the door closes (SHUT[1])
BAR = W["heldOn"] - 0.2                 # hall.js: the bar lands (BAR[1])
CAVE = W["caved"]                       # reveal.js: the burnt props give way
FALL = W["hang"] - 0.5                  # reveal.js: the corner lets go
HITS = [CUT["s10"] + d for d in (0.33, 0.73, 1.13, 1.53)]  # round.js: the mason's mallet
RUMBLE = m.sfx / "collapse-rumble.wav"

# Music: a suspense bed under the whole video, up to the fall of the corner, low again under the reveal,
# a little up for the fall in the cutaway, fading only in the last second
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s7"], -23), (W["supper"], -21), (W["crashing"], -17), (CUT["s8"] + 0.6, -19),
     (CUT["s9"], -24), (W["caved"], -22), (W["hang"], -19), (CUT["s10"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

def mining(i):
    return IMPACT / f"impactMining_00{i % 5}.ogg"

# ---- beds ----
for a, b in (("s1", "s2"), ("s3", "s4"), ("s6", "s7")):
    m.place(OUTSIDE, CUT[a], -27, fade_in=0.25, fade_out=0.3, length=CUT[b] - CUT[a], note="camp: open air")
    m.place(LIB / "starninjas-crowd/crowd_shouting_0.ogg", CUT[a], -33, fade_in=0.3, fade_out=0.3, length=CUT[b] - CUT[a], note="camp: soldiers far off")
for a, b in (("s2", "s3"), ("s4", "s5"), ("s7", "s8")):
    m.place(BIRDS, CUT[a], -29, fade_in=0.25, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="castle: birds")
for a, b in (("s5", "s6"), ("s8", "s9")):
    m.place(LIB / "antum-fire/fire-1.wav", CUT[a], -27, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="hall: torches and brazier")
m.place(OUTSIDE, CUT["s8"], -28, fade_in=0.3, fade_out=0.3, length=CUT["s9"] - CUT["s8"], note="hall: wind through the breach")
m.place(BIRDS, CUT["s10"], -27, fade_in=0.2, fade_out=0.6, length=LENGTH - CUT["s10"], loop=True, note="the round tower: birds")

# ---- joins: a swish on each whip pan (the flashes and cuts are silent) ----
for i, s in enumerate(("s2", "s3", "s4", "s5")):
    m.place(SWISH / f"swish-{(9, 4, 7, 3)[i]}.wav", CUT[s] - 0.09, -15, note="whip pan")

# ---- flight 1: the hook ----
m.place(UI / "drop_002.ogg", W["forty"], -14, note="40 FAT PIGS label")
m.place(RPG / "creak2.ogg", 1.2, -22, note="far engine swings (camp.js, fire at 1.2)")

# ---- flight 2: the castle from the river ----
m.place(UI / "drop_001.ogg", W["y1215"], -15, note="ROCHESTER, 1215 label")
m.place(UI / "drop_003.ogg", W["rebels"], -16, note="REBELS label")
m.place(RPG / "creak1.ogg", W["takeBack"] - 0.6, -21, note="an engine in the camp swings (castle.js)")

# ---- flight 3: the engine throws ----
m.place(RPG / "metalLatch.ogg", FIRE1 - 0.15, -11, note="trigger pulled")
m.place(RPG / "creak2.ogg", FIRE1, -9, note="the arm swings over")
m.place(SWISH / "swish-9.wav", FIRE1 + 0.5, -9, note="the sling whips the stone away")
m.place(IMPACT / "impactWood_heavy_002.ogg", FIRE1 + 0.82, -7, note="the arm knocks against its stop")

# ---- flight 4: stones bounce off the keep; the knight slaps the merlon ----
for i, at in enumerate(STRIKES):
    m.place(mining(i), at, -6, align="onset", note="stone strikes the keep")
    m.place(GEN / f"sfx100v2_stones_0{i % 3 + 1}.ogg", at + 0.05, -13, note="chips fall")
    m.place(IMPACT / "impactPunch_medium_001.ogg", at + 1.0, -16, note="the stone thuds down at the foot of the wall")
m.place(UI / "drop_002.ogg", W["tower"], -15, note="GREAT TOWER label")
for at in (W["thisTower"] + 0.05, W["thisTower"] + 0.42):
    m.place(IMPACT / "impactSoft_medium_001.ogg", at, -15, note="hand slaps the merlon")

# ---- flight 5: inside, the door is shut and barred ----
for k in range(7):
    m.place(STEPS_WOOD[k % 4], CUT["s5"] + 0.05 + k * 0.17, -19, note="running on the boards")
m.place(RPG / "doorClose_4.ogg", SHUT, -8, align="loudest", note="the door slams")
m.place(IMPACT / "impactWood_heavy_000.ogg", BAR, -5, note="the bar drops into its brackets")
m.place(RPG / "metalLatch.ogg", BAR + 0.08, -14, note="iron bracket")

# ---- flight 6: the order, and the pigs on the road ----
m.place(RPG / "bookFlip3.ogg", CUT["s6"] + 0.3, -17, note="parchment")
m.place(UI / "drop_001.ogg", W["november"], -15, note="25 NOVEMBER 1215 label")
m.place(IMPACT / "impactSoft_heavy_000.ogg", W["order"] + 0.05, -10, note="the seal pressed into the wax")
m.place(UI / "drop_002.ogg", W["fattest"], -15, note="THE FATTEST PIGS label")
m.place(UI / "drop_003.ogg", W["least"], -15, note="LEAST FIT TO EAT label")
m.place(LIB / "horse-trotting/Trot.ogg", CUT["s7"] - 1.6, -24, fade_in=0.4, fade_out=0.3, length=1.6, note="trotters on the road (a horse's trot, quiet)")

# ---- flight 7: the joke, then the corner comes down ----
m.place(mining(3), COLLAPSE, -7, align="onset", note="crack as the corner lets go")
m.place(RUMBLE, COLLAPSE + 0.1, -9, fade_out=0.6, note="built from CC0 impacts: the corner comes down")
for i, d in enumerate((0.45, 0.7, 0.95, 1.2)):
    m.place(IMPACT / f"impactPunch_heavy_00{i}.ogg", COLLAPSE + d, -10 - i, note="masonry hits the ground")
m.place(GEN / "sfx100v2_stones_02.ogg", COLLAPSE + 1.3, -10, note="rubble settles")

# ---- flight 8: dust settles behind the inner wall ----
for i, d in enumerate((0.3, 1.2, 2.3)):
    m.place(GEN / f"sfx100v2_stones_0{i + 1}.ogg", CUT["s8"] + d, -16, note="grit trickles down")
m.place(UI / "drop_001.ogg", W["inner"], -15, note="INNER WALL label")

# ---- flight 9: the cutaway ----
m.place(IMPACT / "impactWood_medium_001.ogg", W["fatPigs"], -11, note="the tub set down")
m.place(UI / "drop_002.ogg", W["fatPigs"], -15, note="PIG FAT label")
m.place(SWISH / "swish-7.wav", W["fire"] - 0.05, -12, note="the fat catches")
m.place(LIB / "antum-fire/fire-1.wav", W["fire"], -14, fade_in=0.3, fade_out=0.6, length=CAVE + 1.0 - W["fire"], loop=True, note="the props burn")
m.place(UI / "drop_003.ogg", W["fire"] + 0.1, -16, note="TIMBER PROPS label")
m.place(UI / "drop_001.ogg", W["tunnel"], -15, note="TUNNEL label")
m.place(IMPACT / "impactWood_heavy_003.ogg", CAVE, -5, note="the burnt props give")
m.place(RUMBLE, CAVE + 0.05, -13, length=1.4, fade_out=0.5, note="the earth drops into the tunnel")
m.place(mining(1), W["blows"], -6, align="onset", note="a stone bounces off the turret")
m.place(UI / "drop_002.ogg", W["blows"] + 0.1, -15, note="STONE: FINE label")
m.place(UI / "drop_003.ogg", W["hang"], -14, note="NO SUPPORT label")
m.place(mining(4), FALL + 0.05, -6, align="onset", note="crack: the corner lets go")
m.place(RUMBLE, FALL + 0.2, -10, fade_out=0.4, length=CUT["s10"] - FALL - 0.1, note="the corner falls")

# ---- flights 10 and 11: the round tower ----
for i, at in enumerate(HITS):
    m.place(mining(i + 2), at, -15, align="onset", note="mallet and chisel on the new stone")
m.place(RPG / "creak3.ogg", CUT["s10"] + 0.4, -20, note="the hoist rope")
m.place(UI / "drop_001.ogg", W["thatCorner"], -15, note="REBUILT ROUND label")
m.place(UI / "click_002.ogg", W["still"], -17, note="the selfie")
m.place(UI / "drop_002.ogg", W["oneCorner"] + 0.1, -14, note="THE ROUND CORNER label")
