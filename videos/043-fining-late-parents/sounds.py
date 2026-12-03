"""Sound for 043: a cue sheet. Run: python engine/tools/mix.py 043-fining-late-parents   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music holds one level at both ends, and the playroom's bed and its
clock tick run under the closing shot as under the opening (the tick is timed in the place's own clock, which the loop
shot plays at t - LENGTH, so the ticks keep their spacing across the seam). Library sounds (CC0) plus one generated
bed: the day-care room (ElevenLabs, audio/sfx/daycare-room.mp3; its quiet first second cut and its level raised in
daycare-room-loop.wav)."""

OWL = LIB / "owlish-home-202"
PAPER = OWL / "Paper & Stationery"
ROOM_BED = m.sfx / "daycare-room-loop.wav"
HUM = GEN / "sfx100v2_loop_ambient_01.ogg"

# Music: under the voice from the first instant to the last; up through the manager's line to the door banging open,
# back under the board, up again to "They didn't", back under the reveal; the same level at both ends of the loop.
m.music(MUSIC, [(0.0, -24), (W["manager"], -23), (W["nobody"], -20), (W["but"], -18), (W["door"], -17), (CUT["s6"], -17),
                (CUT["s6"] + 0.8, -22), (CUT["s7"], -22), (W["now"], -19), (W["didnt"], -17), (CUT["s8"] + 0.3, -17),
                (CUT["s8"] + 1.2, -21), (CUT["s9"], -22), (CUT["s9"] + 0.8, -24), (LENGTH, -24)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# The playroom (flights 1, 3, 5, 7 and the loop): children playing far off, the schoolhouse clock
ROOM = [(0.0, CUT["s2"]), (CUT["s3"], CUT["s4"]), (CUT["s5"], CUT["s6"]), (CUT["s7"], CUT["s8"]), (CUT["back"], LENGTH)]
for a, b in ROOM:
    edge_in, edge_out = a in (0.0, CUT["back"]), b == LENGTH
    m.place(ROOM_BED, a, -21, fade_in=0 if edge_in else 0.06, fade_out=0 if edge_out else 0.06, length=b - a, loop=True,
            note="day-care room, children far off (generated)")


def ticks(a, b, offset=0.0, step=1 / 1.4, gain=-25):
    """The clock's pendulum: one tick each swing, on the place's own clock (place time = t - offset)."""
    k = int((a - offset) / step) - 1
    while True:
        t = k * step + offset
        k += 1
        if t >= b - 0.05:
            break
        if t >= a:
            m.place(UI / "tick_001.ogg", t, gain, note="the clock ticks")


for a, b in ROOM[:-1]:
    ticks(a, b)
ticks(CUT["back"], LENGTH, offset=LENGTH)

# The door bangs open (the same four moments as BANGS in places/room.js), then hurried steps on the tiles
for t, db in [(2.72, -5), (W["door"] - 0.04, -6), (W["open"] + 0.05, -6), (W["they"] - 0.06, -5)]:
    m.place(RPG / "doorOpen_2.ogg", t - 0.03, -10, note="the door flies open")
    m.place(IMPACT / "impactWood_heavy_000.ogg", t + 0.13, db, note="the door bangs against its stop")
    for i in range(4):
        m.place(STEPS_WOOD[i % 4], t + 0.3 + i * 0.19, -17, note="a late parent hurries in")

# The hook's pills
m.place(UI / "error_004.ogg", W["fining"] + 0.02, -19, note="FINE: 10 SHEKELS")
m.place(UI / "question_002.ogg", W["more"] + 0.05, -19, note="MORE LATE PICKUPS")

# Whips (hard cuts, the white flash and the loop cut are silent)
for k in ["s2", "s4"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# Street: Haifa, just before four
m.place(OUTSIDE, CUT["s2"], -27, fade_in=0.06, fade_out=0.06, length=CUT["s3"] - CUT["s2"], loop=True, note="street outdoors")
m.place(BIRDS, CUT["s2"], -30, fade_in=0.06, fade_out=0.06, length=CUT["s3"] - CUT["s2"], loop=True, note="birds")
m.place(UI / "select_002.ogg", W["y1998"], -20, note="1998")
m.place(UI / "select_002.ogg", W["haifa"], -21, note="HAIFA, ISRAEL")
m.place(UI / "confirmation_002.ogg", W["closed"], -19, note="CLOSES AT 4:00")

# Playroom, 4:12: the teacher waits
m.place(UI / "select_002.ogg", W["parent"], -21, note="A PARENT IS LATE")
m.place(UI / "confirmation_002.ogg", W["teacher"], -20, note="A TEACHER WAITS")

# Office: room tone; six flags go up; the bars climb, then stay; four more weeks
for k0, k1 in [("s4", "s5"), ("s6", "s7"), ("s8", "s9")]:
    m.place(HUM, CUT[k0], -31, fade_in=0.06, fade_out=0.06, length=CUT[k1] - CUT[k0], loop=True, note="office room tone")
m.place(UI / "select_002.ogg", W["uri"], -21, note="URI GNEEZY")
m.place(UI / "select_002.ogg", W["aldo"], -21, note="ALDO RUSTICHINI")
for i in range(6):
    m.place(UI / "pluck_001.ogg", W["six2"] + i * 0.16, -20, note="a FINE flag goes up")
for i in range(4):
    m.place(UI / "pluck_002.ogg", W["climbed"] + i * 0.33 + 0.1, -19 + i, note="a week's bar climbs higher")
m.place(UI / "confirmation_002.ogg", W["stayedUp"], -19, note="STAYED UP")
m.place(UI / "glass_002.ogg", W["nothing"], -19, note="NO SUCH RISE")
for i in range(4):
    m.place(UI / "pluck_002.ogg", W["counted"] + i * 0.3 + 0.15, -19, note="one more week's bar")
m.place(UI / "error_004.ogg", W["higher"], -17, note="STILL HIGHER")

# Playroom, the notice: its terms, her taps, the minutes running on past 4:10
m.place(UI / "select_002.ogg", W["tenPast"], -20, note="AFTER 4:10")
m.place(UI / "error_004.ogg", W["shekels"], -19, note="10 SHEKELS")
for t in [W["tapped"] + 0.1, W["notice2"] + 0.08]:
    m.place(IMPACT / "impactGeneric_light_001.ogg", t, -13, note="she taps the notice")
t = W["but"] + 0.1
while t < W["door"] - 0.15:
    m.place(UI / "tick_002.ogg", t, -21, note="the minutes run on")
    t += 0.11
m.place(UI / "error_004.ogg", W["tenPast2"] + 0.05, -18, note="PAST 4:10")
m.place(UI / "question_002.ogg", W["door"] + 0.2, -20, note="MORE LATE PICKUPS")

# Three months later: the notice comes off the board
m.place(UI / "select_002.ogg", CUT["s7"] + 0.35, -21, note="3 MONTHS LATER")
m.place(PAPER / "Stationery_07.wav", W["dropped"] - 0.2, -14, note="she takes the notice down")
m.place(UI / "confirmation_002.ogg", W["planned"] - 0.05, -20, note="FINE ENDS, AS PLANNED")
m.place(UI / "error_004.ogg", W["didnt"] + 0.05, -17, note="STILL LATE")

# Reveal: the studio hum; a favour, a price, then nothing
m.place(HUM, CUT["s9"], -30, fade_in=0.06, fade_out=0.06, length=CUT["back"] - CUT["s9"], loop=True, note="studio hum")
m.place(UI / "select_002.ogg", W["heres"] + 0.05, -20, note="ONE POSSIBLE REASON")
m.place(UI / "glass_004.ogg", W["favour"] + 0.03, -16, note="A FAVOUR")
m.place(UI / "minimize_003.ogg", W["turned"] - 0.05, -18, note="the heart is lifted away")
m.place(RPG / "creak1.ogg", W["favour2"] + 0.1, -18, note="the beam swings")
m.place(OWL / "Money" / "Money_03.wav", W["price"] - 0.15, -13, note="the price tag lands")
m.place(IMPACT / "impactMetal_light_002.ogg", W["price"] + 0.02, -15, note="the pan clinks")
m.place(UI / "confirmation_002.ogg", W["buy"] + 0.02, -19, note="PAYING FOR A SERVICE?")
m.place(UI / "minimize_003.ogg", W["went"] - 0.05, -18, note="the tag is lifted off")
m.place(RPG / "creak2.ogg", W["favour3"] + 0.05, -17, note="the late side drops all the way")
m.place(IMPACT / "impactMetal_medium_001.ogg", W["comeBack"] + 0.1, -15, note="the late pan settles")
m.place(UI / "question_002.ogg", W["became"] + 0.02, -17, note="A FREE SERVICE?")
