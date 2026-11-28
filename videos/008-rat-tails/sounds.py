"""Sound for "The City That Paid for Dead Rats" (008-rat-tails), the Glossy Toy remake.
Check: python engine/tools/mix.py 008-rat-tails --wav-only   (the full mix runs after the central render)
Times follow the places in timing.json (CUT) and the word times (W). Library sounds only (no generated effects).
Edit the lines below to adjust timing or levels and rerun; the picture is not rendered again."""

SQUEAK = [LIB / f"bart-squeak-toys/squeak toy/squeak toy - squeak{i}.wav" for i in (1, 2, 3, 5)]
SCRATCH = [UI / f"scratch_00{i}.ogg" for i in (1, 2, 3, 4, 5)]
MONEY = LIB / "owlish-home-202/Money"
NATURE = LIB / "antoine-nature/Nature Sounds Pack/Ambient"


def squeak(at, gain, i=0, note="rat squeak"):
    m.place(SQUEAK[i % 4], at, gain, note=note)


def scurry(t0, n, gain, step=0.11, seed=0, note="tiny claws"):
    for k in range(n):
        m.place(SCRATCH[(k + seed) % 5], t0 + k * step, gain - (k % 3), note=note)


# Music: the suspense bed under the whole video, rising to the tailless rats, low again under the reveal
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (CUT["s3"], -23), (CUT["s4"], -23), (CUT["s5"], -21), (W["rat"] - 0.2, -17), (CUT["s6"] - 0.06, -18), (CUT["s6"] + 0.4, -24), (CUT["s8"], -23), (W["pay"], -22), (CUT["end"] - 0.5, -24), (CUT["end"], -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds, one per place visit
m.place(OUTSIDE, 0.00, -31, fade_in=0.3, fade_out=0.3, length=CUT["s2"], loop=True, note="street air through the office door")
m.place(BIRDS, CUT["s2"], -27, fade_in=0.2, fade_out=0.3, length=CUT["q2"] - CUT["s2"], loop=True, note="French quarter birds")
m.place(WATER / "loop_water_01.ogg", CUT["q2"], -26, fade_in=0.2, fade_out=0.3, length=CUT["q3"] - CUT["q2"], loop=True, note="sewer water under the street")
m.place(BIRDS, CUT["q3"], -31, fade_in=0.2, fade_out=0.3, length=CUT["s3"] - CUT["q3"], loop=True, note="birds, heard from the bathroom")
m.place(WATER / "loop_water_02.ogg", CUT["s3"], -24, fade_in=0.3, fade_out=0.4, length=CUT["s4"] - CUT["s3"], loop=True, note="sewer channel")
m.place(OUTSIDE, CUT["s4"], -31, fade_in=0.3, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="street air through the office door")
m.place(OUTSIDE, CUT["s5"], -28, fade_in=0.2, fade_out=0.3, length=CUT["s6"] - CUT["s5"], loop=True, note="evening street")
m.place(LIB / "antum-fire/fire-1.wav", CUT["s5"], -31, fade_in=0.3, fade_out=0.3, length=CUT["s6"] - CUT["s5"], note="charcoal stove at the food stall")
m.place(OUTSIDE, CUT["s6"], -33, fade_in=0.3, fade_out=0.3, length=CUT["s7"] - CUT["s6"], loop=True, note="night yard")
m.place(NATURE / "AmbientNatureBirdsWater01.wav", CUT["s7"], -27, fade_in=0.2, fade_out=0.4, length=CUT["s8"] - CUT["s7"], loop=True, note="paddies: birds and water")
m.place(OUTSIDE, CUT["s8"], -29, fade_in=0.3, fade_out=0.8, length=CUT["end"] - CUT["s8"], loop=True, note="1903 street")

# Whip pans (the joins into the sewer crews and into the country); every other join is a hard cut and the one white flash
# (into the evening street) is left silent
for i, at in enumerate((CUT["s3"], CUT["s7"])):
    m.place(SWISH / f"swish-{(7, 3)[i]}.wav", at - 0.09, -15, note="whip pan")

# Flight 1 (CUT s1-s2): a cent for a tail; then rats run along the counter
m.place(MONEY / "Money_03.wav", 0.72, -11, note="the cent laid on the counter")
m.place(RPG / "handleCoins.ogg", W["cent"] + 0.65, -17, note="the hunter takes his cent")
m.place(WATER / "slime_02.ogg", W["tail0"], -19, note="the tail dropped in the basket")
scurry(W["moreRats"] - 1.1, 10, -17, seed=1)
squeak(W["moreRats"] - 0.35, -15, 0)
squeak(W["moreRats"] - 0.02, -14, 2)
m.place(UI / "drop_002.ogg", W["moreRats"], -14, note="MORE RATS")

# Flights 2 and 5 (CUT s2-q2, q3-s3) and the sewer main (q2-q3): the French quarter, the flush, the sewer, the rat out of the toilet
m.place(UI / "drop_001.ogg", W["y1902"], -15, note="HANOI 1902")
m.place(UI / "drop_003.ogg", W["france"] - 0.1, -17, note="RULED BY FRANCE")
m.place(RPG / "metalClick.ogg", W["flush"] - 0.18, -14, note="the chain is pulled")
m.place(WATER / "loop_water_03.ogg", W["flush"] - 0.1, -11, fade_in=0.05, fade_out=0.7, length=1.6, note="the flush")
m.place(WATER / "splash_03.ogg", W["flush"], -15, note="the flush")
m.place(UI / "drop_002.ogg", W["toilets"], -16, note="FLUSH TOILETS")
m.place(UI / "drop_001.ogg", W["sewers"] - 0.1, -16, note="NEW SEWERS")
scurry(W["loved"] - 0.15, 16, -21, step=0.12, seed=2)
squeak(W["loved"] + 0.2, -20, 1)
squeak(W["bred"] + 0.1, -19, 3, note="the young in the nest")
squeak(W["bred"] + 0.35, -20, 1, note="the young in the nest")
m.place(WATER / "splash_05.ogg", W["toilets2"] - 0.15, -14, note="a rat comes up through the water in the bowl")
squeak(W["toilets2"] + 0.05, -12, 2)
squeak(W["homes"] + 0.15, -14, 0)
m.place(IMPACT / "impactBell_heavy_000.ogg", W["plague"], -10, note="PLAGUE: a low bell")

# Flight 3 (CUT s3-s4): the sewer crews, the cages, the flood, the strike
for k in range(6):
    m.place(IMPACT / f"impactMetal_light_00{k % 5}.ogg", CUT["s3"] + 0.4 + k * 0.29, -21, note="hands and feet on the iron rungs")
for at in [W["kill"] + d for d in (0, 0.27, 0.57, 0.87, 1.17)]:
    m.place(GEN / f"sfx100v2_hit_0{1 + int(at * 10) % 3}.ogg", at, -14, note="a net slapped down on the walkway")
for at in (W["kill"] + 0.12, W["kill"] + 0.82):
    m.place(WATER / "splash_02.ogg", at, -15, note="a net slapped into the channel")
scurry(W["kill"] - 0.85, 12, -20, step=0.2, seed=3)
m.place(IMPACT / "impactWood_light_001.ogg", W["n20000"] + 0.66, -12, note="a full cage set down on the stack")
m.place(UI / "drop_003.ogg", W["n20000"], -13, note="20,000+ IN ONE DAY")
scurry(W["n20000"] + 0.26, 18, -15, step=0.09, seed=4, note="the flood of rats")
for k, at in enumerate([W["n20000"] + d for d in (0.56, 0.86, 1.16, 1.41, 1.66)]):
    squeak(at, -17 - (k % 2) * 2, k)
m.place(UI / "drop_004.ogg", W["enough"], -14, note="NOT ENOUGH")
for k in range(7):
    m.place(GEN / f"sfx100v2_footstep_wet_0{1 + k % 3}.ogg", W["wading"] - 0.07 + k * 0.24, -16, note="wading through the channel")
for k, at in enumerate((W["strike"] - 0.13, W["strike"] - 0.03, W["strike"] + 0.05)):
    m.place(GEN / f"sfx100v2_wood_hit_0{1 + k % 2}.ogg", at, -11, note="nets thrown down")
m.place(IMPACT / "impactPunch_heavy_000.ogg", W["strike"], -9, note="ON STRIKE")

# Flight 4 (CUT s4-s5): the clever idea, the queue, the old rat catcher, tails pour in
m.place(UI / "confirmation_001.ogg", W["official"] + 0.1, -16, note="the idea")
m.place(RPG / "doorOpen_1.ogg", W["hunt"] - 0.4, -20, note="the street door")
for k in range(10):
    m.place(IMPACT / f"footstep_concrete_00{k % 5}.ogg", W["hunt"] - 0.15 + k * 0.29, -22, note="the queue walks in on the tiles")
m.place(MONEY / "Money_07.wav", W["oneCent"], -11, note="1 CENT A RAT")
m.place(WATER / "slime_04.ogg", W["tail"], -17, note="a tail laid on the counter")
m.place(UI / "drop_002.ogg", W["tail"], -15, note="JUST THE TAIL")
for k in range(9):
    m.place(WATER / f"slime_{(k % 6) + 5:02d}.ogg", W["poured"] + 0.15 + k * 0.16, -18, note="tails pouring into the basket")
m.place(UI / "drop_003.ogg", W["thousand"], -14, note="THOUSANDS")
m.place(RPG / "handleCoins2.ogg", W["delighted"] - 0.2, -13, note="the official counts his tails")

# Flight 5 (CUT s5-s6): one evening, the tailless rats past his shoes
m.place(RPG / "doorClose_2.ogg", CUT["s5"] + 0.2, -19, note="the office door shut behind him")
for k in range(3):
    m.place(IMPACT / f"footstep_concrete_00{k}.ogg", CUT["s5"] + 0.4 + k * 0.36, -19, note="his steps")
scurry(W["rat"] - 0.5, 8, -12, step=0.08, seed=0, note="claws on the flagstones")
squeak(W["alive"], -12, 1)
m.place(UI / "drop_001.ogg", W["noTail"], -12, note="NO TAIL")
scurry(W["another"] - 0.45, 6, -14, step=0.08, seed=2)
squeak(W["another"] + 0.1, -14, 3)
scurry(W["another2"] - 0.4, 5, -15, step=0.08, seed=4)
squeak(W["another2"] + 0.08, -15, 0)

# Flight 6 (CUT s6-s7): the reveal in the yard
m.place(RPG / "knifeSlice.ogg", W["tail2"] - 0.04, -9, note="the shears snip the tail")
m.place(UI / "drop_002.ogg", W["tail2"] + 0.02, -15, note="CUT")
m.place(WATER / "slime_01.ogg", W["tail2"] + 0.44, -18, note="the tail lands in the basket")
squeak(W["letGo"] + 0.05, -13, 2)
scurry(W["letGo"] + 0.2, 10, -17, step=0.1, seed=1)
m.place(UI / "drop_003.ogg", W["letGo"] + 0.1, -16, note="LET GO")
m.place(UI / "drop_001.ogg", W["breed"], -15, note="BREEDS")
for k, at in enumerate((W["moreTails"] - 0.8, W["moreTails"] - 0.45, W["moreTails"] - 0.1)):
    squeak(at, -19, k + 1, note="the young leave the nest")
m.place(UI / "drop_004.ogg", W["moreTails"], -13, note="MORE TAILS")

# Flight 7 (CUT s7-s8): smuggled in, the rat farm
m.place(RPG / "creak1.ogg", CUT["s7"] + 0.4, -21, note="the hand cart's wheels")
m.place(RPG / "creak3.ogg", W["countryside"], -22, note="the hand cart's wheels")
squeak(W["smuggled"] + 0.5, -15, 0, note="the smuggled rat looks out")
m.place(UI / "drop_002.ogg", W["smuggled"] + 0.2, -15, note="SMUGGLED IN")
m.place(UI / "drop_001.ogg", W["breeding"], -14, note="RAT FARMS")
for at in (W["outside"] + 0.9, W["breeding"] + 0.6, W["theirTails"] + 0.1):
    m.place(GEN / "sfx100v2_stones_01.ogg", at, -24, note="feed scattered into the pens")
scurry(W["outside"] + 0.5, 14, -22, step=0.18, seed=3, note="rats in the pens")
for k, at in enumerate((W["outside"] + 1.0, W["outside"] + 1.6, W["breeding"] + 1.0)):
    squeak(at, -21, k)
m.place(UI / "drop_003.ogg", W["theirTails"], -15, note="JUST FOR TAILS")

# Flight 8 (CUT s8-end): 1903
m.place(RPG / "cloth2.ogg", W["cancelled"] - 0.1, -14, note="the CANCELLED strip brushed on")
m.place(UI / "drop_004.ogg", W["reward"], -14, note="REWARD CANCELLED")
m.place(UI / "drop_001.ogg", W["y1903"], -15, note="1903")
m.place(IMPACT / "impactBell_heavy_002.ogg", W["plague2"], -11, note="PLAGUE: the low bell again")
scurry(W["plague2"] - 0.6, 20, -19, step=0.17, seed=2, note="tailless rats all over the street")
for k, at in enumerate((W["plague2"] + 0.5, W["pay"] + 0.3, W["getTails"] - 0.1)):
    squeak(at, -19, k)
