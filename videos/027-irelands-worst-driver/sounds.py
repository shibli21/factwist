"""Sound for "The Name That Fooled Irish Police" (027-irelands-worst-driver).
Run: python engine/tools/mix.py 027-irelands-worst-driver --wav-only   (the full render is queued centrally)
Times follow the flights in timing.json (CUT) and the word times (W); the offsets beside them are the ones the place
files use (named beside each line). Library sounds only. Edit the lines below and rerun; the picture is not rendered again."""

PAPER = [RPG / f"bookFlip{i}.ogg" for i in (1, 2, 3)]
SCRATCH = [UI / f"scratch_00{i}.ogg" for i in (1, 2, 3, 4, 5)]
STAT = LIB / "owlish-home-202/Paper & Stationery"
KEYS = [UI / f"click_00{i}.ogg" for i in (1, 2, 3, 4, 5)]
STEPS = [RPG / f"footstep0{i}.ogg" for i in range(10)]

# Music: a subtle suspense bed under the whole video, rising through the turn to the payoff (Prawo Jazdy),
# low again under the reveal, fading only in the last second
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s6"], -23), (W["someone"], -21), (W["booking"], -18), (W["prawo"], -17),
     (W["licence"] + 0.3, -19), (CUT["s8"], -24), (CUT["s9"], -24), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: traffic in the street, a room hum in the station, the sea breeze over the map, a machine hum in the reveal
for a, b in (("s1", "s2"), ("s3", "s4")):
    m.place(GEN / "sfx100v2_loop_highway.ogg", CUT[a], -29, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="street: distant traffic")
for a, b in (("s2", "s3"), ("s5", "s6")):
    m.place(OUTSIDE, CUT[a], -29, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="map: open air")
for a, b in (("s4", "s5"), ("s6", "s7"), ("s7", "s8")):
    m.place(LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav", CUT[a], -31, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="station: room hum")
m.place(GEN / "sfx100v2_loop_machine_02.ogg", CUT["s8"], -30, fade_in=0.3, fade_out=0.3, length=CUT["s9"] - CUT["s8"], loop=True, note="reveal: low hum")

# Whip pans where the place changes (the hard cuts and the one white flash are left silent)
for i, cut in enumerate(("s3", "s5")):
    m.place(SWISH / f"swish-{(9, 4)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")
# The crash push into the card on the June desk that lands on the giant card (the only other sounded join)
m.place(SWISH / "swish-6.wav", CUT["s8"] - 0.14, -16, note="crash push into the card")

# Flight 1 (re-staged 2026-11-28): three officers down a row of cars slap a ticket on each windscreen in turn (street.js ROW:
# slaps at 0.32, W.tickets + 0.06, W.driver + 0.02; tears at 0.62 and 1.55), nearer ones louder as the camera arrives
SLAPS = [(0.32, -16), (W["tickets"] + 0.06, -13), (W["driver"] + 0.02, -9)]
for t, db in SLAPS:
    m.place(IMPACT / "impactGlass_light_001.ogg", t, db, note="slip slapped on a windscreen")
for t, db in [(0.62, -17), (1.55, -13)]:
    m.place(STAT / "Stationery_12.wav", t, db, note="slip torn off the book")
for k in range(3):
    m.place(SCRATCH[k], 0.05 + k * 0.45, -19 + k * 2, note="pens on tickets down the row")
m.place(UI / "drop_002.ogg", W["fifty"], -14, note="50+ IDENTITIES")

# Flight 2: the pill, the question mark rising (map.js Q_T = W.records + 0.1)
m.place(UI / "drop_001.ogg", W["y2007"], -15, note="IRELAND, 2007")
m.place(UI / "question_002.ogg", W["records"] + 0.15, -13, note="question mark rises")

# Flight 3: the officer writes the driver up, the car speeds past and the camera flashes (street.js FLASH = W.speeding)
for k in range(3):
    m.place(SCRATCH[k + 1], W["written"] - 0.3 + k * 0.4, -21, note="pen on the ticket, far down the street")
m.place(LIB / "yaroslav-car-pass/car1.wav", W["speeding"] - 1.2, -11, fade_in=0.2, fade_out=0.5, length=2.4, note="car speeds past")
m.place(LIB / "owlish-home-202/Camera/Camera_02.wav", W["speeding"], -9, note="speed camera flash")
m.place(UI / "error_004.ogg", W["speeding"] + 0.05, -15, note="SPEEDING")
m.place(UI / "error_002.ogg", W["parking"] - 0.1, -15, note="BAD PARKING")

# Flight 4: typing (station.js TYPE_T every 0.21 s from CUT.s4 - 0.3), the printer (FEED = W.same .. W.computer - 0.2)
k = 0
t = CUT["s4"] - 0.3 + 0.21
while t < CUT["s5"] - 0.1:
    if t > CUT["s4"]:
        m.place(KEYS[k % 5], t, -17 - (k % 3), note="key")
    k += 1
    t += 0.21
m.place(GEN / "sfx100v2_loop_machine_01.ogg", W["same"], -24, fade_in=0.1, fade_out=0.2, length=W["computer"] - 0.2 - W["same"], loop=True, note="printer feeding")
m.place(UI / "drop_003.ogg", W["name"], -15, note="SAME NAME")
m.place(UI / "error_004.ogg", W["computer"] - 0.35, -17, note="the row lights yellow")

# Flight 5: a pin pops at each town (map.js PIN_T), the car hops between them
PIN_T = [W["every"] - 0.15 + i * ((W["moved"] + 0.2 - W["every"]) / 8) for i in range(9)]
for i, at in enumerate(PIN_T):
    m.place(UI / f"pluck_00{1 + i % 2}.ogg", at, -14 - (i % 2), note="pin pops")
for i, at in enumerate(PIN_T[1:]):
    m.place(UI / "tick_002.ogg", at - 0.3, -19, note="car hops")
m.place(UI / "drop_001.ogg", W["address"], -16, note="NEW ADDRESS")
m.place(UI / "error_002.ogg", W["moved"] - 0.1, -15, note="MOVED AGAIN?")

# Flight 6: pages flip (station.js FLIP_T), the door, her steps (T_IN = W.someone - 0.9), the slip up, the pile
for i in range(6):
    m.place(PAPER[i % 3], W["flicked"] - 0.15 + i * 0.16, -13, note="record turned over")
m.place(STAT / "Stationery_05.wav", W["here1"] - 0.2, -14, note="tap on the record")
m.place(STAT / "Stationery_07.wav", W["here2"] - 0.25, -14, note="tap on the record")
m.place(RPG / "creak1.ogg", W["someone"] - 1.0, -20, note="the door")
for i in range(6):
    m.place(STEPS[i % 10], W["someone"] - 0.75 + i * 0.36, -21, note="her steps on the lino")
m.place(STAT / "Stationery_20.wav", W["noticed"] - 0.1, -13, note="she lifts the slip")
m.place(RPG / "cloth2.ogg", W["who"] - 0.15, -17, note="his shrug")

# Flight 7: the note tapped (traffic taps at W.fifty2 and + 0.35), the pills, the slip laid by the card (putDown W.put - 0.15, 0.4 s)
m.place(STAT / "Stationery_03.wav", CUT["s7"] + 0.15, -16, note="June: paper settles")
for at in (W["fifty2"], W["fifty2"] + 0.35):
    m.place(STAT / "Stationery_09.wav", at, -14, note="tap on the note")
m.place(UI / "drop_002.ogg", W["fifty2"] + 0.05, -15, note="50+ IDENTITIES")
m.place(UI / "confirmation_001.ogg", W["prawo"], -13, note="PRAWO JAZDY")
m.place(UI / "confirmation_003.ogg", W["driving"], -12, note="= DRIVING LICENCE")
m.place(STAT / "Stationery_15.wav", W["put"] + 0.25, -11, note="slip laid beside the card")
m.place(UI / "glass_002.ogg", W["card"] - 0.05, -17, note="the two words match")

# Flight 8: the reveal (reveal.js: frames light on W.words and W.ownName, the copy flies W.copy .. W.nameBox - 0.05,
# six copies from SIX_T, each 0.45 s, SAME DRIVER on W.sameDriver)
m.place(LIB / "kenney-digital/lowRandom.ogg", W["words"], -16, note="heading frame lights")
m.place(UI / "drop_001.ogg", W["title"], -14, note="TITLE")
m.place(LIB / "kenney-digital/twoTone1.ogg", W["ownName"] - 0.25, -17, note="name frame lights")
m.place(UI / "drop_003.ogg", W["ownName"], -14, note="NAME")
m.place(GEN / "sfx100v2_air_01.ogg", W["copy"], -12, note="heading lifts off and flies")
m.place(UI / "confirmation_002.ogg", W["nameBox"] - 0.05, -12, note="lands in the NAME box")
SIX_T = [W["people"] - 0.1 + i * ((W["sameDriver"] - 0.25 - W["people"]) / 5) for i in range(6)]
for i, at in enumerate(SIX_T):
    m.place(LIB / f"kenney-digital/phaserUp{1 + i % 3}.ogg", at, -20, note="a heading lifts off")
    m.place(UI / "select_002.ogg", at + 0.45, -15, note="it lands in the same box")
m.place(UI / "error_006.ogg", W["sameDriver"] - 0.05, -12, note="SAME DRIVER")

# Flight 9: the prize (award.js: laugh on W.mistake, cheer on W.ig)
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["mistake"] - 0.1, -17, fade_out=0.6, note="the audience laughs")
m.place(LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav", W["ig"] - 0.1, -21, fade_in=0.3, fade_out=1.0, length=LENGTH - W["ig"] + 0.1, note="applause")
m.place(UI / "glass_003.ogg", W["won"] + 0.1, -15, note="glint on the trophy")
m.place(UI / "confirmation_004.ogg", W["ig"], -13, note="IG NOBEL PRIZE, 2009")
m.place(UI / "glass_001.ogg", W["heading"] - 0.3, -17, note="glint on the card")
