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
    [(0.00, -40), (0.30, -24), (17.4, -23), (26.8, -23), (39.3, -21), (40.6, -17), (44.5, -18), (45.0, -24), (56.3, -23), (59.8, -22), (61.6, -24), (62.13, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds, one per place visit
m.place(OUTSIDE, 0.00, -31, fade_in=0.3, fade_out=0.3, length=CUT["s2"], loop=True, note="street air through the office door")
m.place(BIRDS, CUT["s2"], -27, fade_in=0.2, fade_out=0.5, length=5.3, loop=True, note="French quarter birds")
m.place(WATER / "loop_water_01.ogg", 9.2, -26, fade_in=0.5, fade_out=0.5, length=5.2, loop=True, note="sewer water under the street")
m.place(BIRDS, 14.3, -31, fade_in=0.4, fade_out=0.3, length=CUT["s3"] - 14.3, loop=True, note="birds, heard from the bathroom")
m.place(WATER / "loop_water_02.ogg", CUT["s3"], -24, fade_in=0.3, fade_out=0.4, length=CUT["s4"] - CUT["s3"], loop=True, note="sewer channel")
m.place(OUTSIDE, CUT["s4"], -31, fade_in=0.3, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="street air through the office door")
m.place(OUTSIDE, CUT["s5"], -28, fade_in=0.2, fade_out=0.3, length=CUT["s6"] - CUT["s5"], loop=True, note="evening street")
m.place(LIB / "antum-fire/fire-1.wav", CUT["s5"], -31, fade_in=0.3, fade_out=0.3, length=CUT["s6"] - CUT["s5"], note="charcoal stove at the food stall")
m.place(OUTSIDE, CUT["s6"], -33, fade_in=0.3, fade_out=0.3, length=CUT["s7"] - CUT["s6"], loop=True, note="night yard")
m.place(NATURE / "AmbientNatureBirdsWater01.wav", CUT["s7"], -27, fade_in=0.2, fade_out=0.4, length=CUT["s8"] - CUT["s7"], loop=True, note="paddies: birds and water")
m.place(OUTSIDE, CUT["s8"], -29, fade_in=0.3, fade_out=0.8, length=CUT["end"] - CUT["s8"], loop=True, note="1903 street")

# Whip pans where the place changes (the white flashes are left silent)
for i, at in enumerate((CUT["s2"], CUT["s3"], CUT["s4"], CUT["s7"])):
    m.place(SWISH / f"swish-{(9, 7, 4, 3)[i]}.wav", at - 0.09, -15, note="whip pan")

# Flight 1 (0.00-4.00): a cent for a tail; then rats run along the counter
m.place(MONEY / "Money_03.wav", 0.72, -11, note="the cent laid on the counter")
m.place(RPG / "handleCoins.ogg", 1.37, -17, note="the hunter takes his cent")
m.place(WATER / "slime_02.ogg", 2.07, -19, note="the tail dropped in the basket")
scurry(2.5, 10, -17, seed=1)
squeak(2.95, -15, 0)
squeak(3.3, -14, 2)
m.place(UI / "drop_002.ogg", W["moreRats"], -14, note="MORE RATS")

# Flight 2 (4.00-17.38): the French quarter, the flush, the sewer, the rat out of the toilet
m.place(UI / "drop_001.ogg", W["y1902"], -15, note="HANOI 1902")
m.place(UI / "drop_003.ogg", W["france"] - 0.1, -17, note="RULED BY FRANCE")
m.place(RPG / "metalClick.ogg", 8.52, -14, note="the chain is pulled")
m.place(WATER / "loop_water_03.ogg", 8.6, -11, fade_in=0.05, fade_out=0.7, length=1.6, note="the flush")
m.place(WATER / "splash_03.ogg", 8.72, -15, note="the flush")
m.place(UI / "drop_002.ogg", W["toilets"], -16, note="FLUSH TOILETS")
m.place(UI / "drop_001.ogg", W["sewers"] - 0.1, -16, note="NEW SEWERS")
scurry(11.2, 8, -21, seed=2)
squeak(11.5, -20, 1)
squeak(13.0, -19, 3, note="the young in the nest")
squeak(13.25, -20, 1, note="the young in the nest")
m.place(WATER / "splash_05.ogg", 14.7, -14, note="a rat comes up through the water in the bowl")
squeak(14.9, -12, 2)
squeak(15.65, -14, 0)
m.place(IMPACT / "impactBell_heavy_000.ogg", W["plague"], -10, note="PLAGUE: a low bell")

# Flight 3 (17.38-26.83): the sewer crews, the cages, the flood, the strike
for k in range(6):
    m.place(IMPACT / f"impactMetal_light_00{k % 5}.ogg", 17.75 + k * 0.29, -21, note="hands and feet on the iron rungs")
for at in (20.18, 20.45, 20.75, 21.05, 21.35):
    m.place(GEN / f"sfx100v2_hit_0{1 + int(at * 10) % 3}.ogg", at, -14, note="a net slapped down on the walkway")
for at in (20.3, 21.0):
    m.place(WATER / "splash_02.ogg", at, -15, note="a net slapped into the channel")
scurry(19.3, 12, -20, step=0.2, seed=3)
m.place(IMPACT / "impactWood_light_001.ogg", 23.0, -12, note="a full cage set down on the stack")
m.place(UI / "drop_003.ogg", W["n20000"], -13, note="20,000+ IN ONE DAY")
scurry(22.6, 18, -15, step=0.09, seed=4, note="the flood of rats")
for k, at in enumerate((22.9, 23.2, 23.5, 23.75, 24.0)):
    squeak(at, -17 - (k % 2) * 2, k)
m.place(UI / "drop_004.ogg", W["enough"], -14, note="NOT ENOUGH")
for k in range(7):
    m.place(GEN / f"sfx100v2_footstep_wet_0{1 + k % 3}.ogg", 24.65 + k * 0.24, -16, note="wading through the channel")
for k, at in enumerate((26.2, 26.3, 26.38)):
    m.place(GEN / f"sfx100v2_wood_hit_0{1 + k % 2}.ogg", at, -11, note="nets thrown down")
m.place(IMPACT / "impactPunch_heavy_000.ogg", W["strike"], -9, note="ON STRIKE")

# Flight 4 (26.83-39.34): the clever idea, the queue, the old rat catcher, tails pour in
m.place(UI / "confirmation_001.ogg", 27.3, -16, note="the idea")
m.place(RPG / "doorOpen_1.ogg", 28.65, -20, note="the street door")
for k in range(10):
    m.place(IMPACT / f"footstep_concrete_00{k % 5}.ogg", 28.9 + k * 0.29, -22, note="the queue walks in on the tiles")
m.place(MONEY / "Money_07.wav", W["oneCent"], -11, note="1 CENT A RAT")
m.place(WATER / "slime_04.ogg", 32.35, -17, note="a tail laid on the counter")
m.place(UI / "drop_002.ogg", W["tail"], -15, note="JUST THE TAIL")
for k in range(9):
    m.place(WATER / f"slime_{(k % 6) + 5:02d}.ogg", 37.05 + k * 0.16, -18, note="tails pouring into the basket")
m.place(UI / "drop_003.ogg", W["thousand"], -14, note="THOUSANDS")
m.place(RPG / "handleCoins2.ogg", 38.7, -13, note="the official counts his tails")

# Flight 5 (39.34-44.68): one evening, the tailless rats past his shoes
m.place(RPG / "doorClose_2.ogg", 39.45, -19, note="the office door shut behind him")
for k in range(3):
    m.place(IMPACT / f"footstep_concrete_00{k}.ogg", 39.6 + k * 0.36, -19, note="his steps")
scurry(W["rat"] - 0.5, 8, -12, step=0.08, seed=0, note="claws on the flagstones")
squeak(W["alive"], -12, 1)
m.place(UI / "drop_001.ogg", W["noTail"], -12, note="NO TAIL")
scurry(W["another"] - 0.45, 6, -14, step=0.08, seed=2)
squeak(W["another"] + 0.1, -14, 3)
scurry(W["another2"] - 0.4, 5, -15, step=0.08, seed=4)
squeak(W["another2"] + 0.08, -15, 0)

# Flight 6 (44.68-50.68): the reveal in the yard
m.place(RPG / "knifeSlice.ogg", W["tail2"] - 0.04, -9, note="the shears snip the tail")
m.place(UI / "drop_002.ogg", W["tail2"] + 0.02, -15, note="CUT")
m.place(WATER / "slime_01.ogg", W["tail2"] + 0.44, -18, note="the tail lands in the basket")
squeak(W["letGo"] + 0.05, -13, 2)
scurry(W["letGo"] + 0.2, 10, -17, step=0.1, seed=1)
m.place(UI / "drop_003.ogg", W["letGo"] + 0.1, -16, note="LET GO")
m.place(UI / "drop_001.ogg", W["breed"], -15, note="BREEDS")
for k, at in enumerate((49.1, 49.45, 49.8)):
    squeak(at, -19, k + 1, note="the young leave the nest")
m.place(UI / "drop_004.ogg", W["moreTails"], -13, note="MORE TAILS")

# Flight 7 (50.68-56.35): smuggled in, the rat farm
m.place(RPG / "creak1.ogg", 51.0, -21, note="the hand cart's wheels")
m.place(RPG / "creak3.ogg", 52.2, -22, note="the hand cart's wheels")
squeak(51.5, -15, 0, note="the smuggled rat looks out")
m.place(UI / "drop_002.ogg", W["smuggled"] + 0.2, -15, note="SMUGGLED IN")
m.place(UI / "drop_001.ogg", W["breeding"], -14, note="RAT FARMS")
for at in (53.9, 54.9, 55.8):
    m.place(GEN / "sfx100v2_stones_01.ogg", at, -24, note="feed scattered into the pens")
scurry(53.5, 14, -22, step=0.18, seed=3, note="rats in the pens")
for k, at in enumerate((54.0, 54.6, 55.3)):
    squeak(at, -21, k)
m.place(UI / "drop_003.ogg", W["theirTails"], -15, note="JUST FOR TAILS")

# Flight 8 (56.35-62.13): 1903
m.place(RPG / "cloth2.ogg", W["cancelled"] - 0.1, -14, note="the CANCELLED strip brushed on")
m.place(UI / "drop_004.ogg", W["reward"], -14, note="REWARD CANCELLED")
m.place(UI / "drop_001.ogg", W["y1903"], -15, note="1903")
m.place(IMPACT / "impactBell_heavy_002.ogg", W["plague2"], -11, note="PLAGUE: the low bell again")
scurry(58.2, 20, -19, step=0.17, seed=2, note="tailless rats all over the street")
for k, at in enumerate((59.3, 60.2, 61.0)):
    squeak(at, -19, k)
