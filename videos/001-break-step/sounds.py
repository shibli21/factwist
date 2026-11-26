"""Sound for "Why Armies Break Step on Bridges" (001-break-step, the Glossy Toy remake).
Run: python engine/tools/mix.py 001-break-step --wav-only   (the full render is queued centrally)
Times follow the places in timing.json (CUT) and the word times (W).
Edit the lines below to adjust timing or levels and rerun; the picture is not rendered again."""

# The boots are locked to the picture: every soldier walks on one walkTo cue, so the footfalls follow one clock,
# worked out exactly as squad.js marchClock does (walk style of actions.js: half stride 0.4 leg, duty 0.56, ease 0.22 s).
def clock(t0, dist, speed, leg=0.6):
    half, duty, a = 0.4 * leg, 0.56, 0.22
    v = dist / (dist / speed + 0.12 - a)
    return t0 + a / 2 + (0.25 * 2 * half / duty) / v, (half / duty) / v

random.seed(1)
ROAD = [GEN / "sfx100v2_footstep_01.ogg", GEN / "sfx100v2_footstep_02.ogg", IMPACT / "footstep_concrete_001.ogg", IMPACT / "footstep_concrete_003.ogg"]
WOOD = [IMPACT / f"footstep_wood_00{i}.ogg" for i in range(5)] + STEPS_WOOD

# Music: the suspense bed from the first second to the last, up to -17 at the snap and the drop, -24 under the reveal
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (27.6, -23), (32.1, -19), (34.0, -17), (36.8, -17), (37.3, -24), (49.3, -24), (54.9, -24), (55.53, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: birds by the river and the barracks; water in the shallows
m.place(BIRDS, 0.00, -28, fade_in=0.3, fade_out=0.3, length=4.22, loop=True, note="barracks birds")
m.place(BIRDS, 4.22, -28, fade_in=0.2, fade_out=0.4, length=32.9, loop=True, note="riverside birds")
m.place(WATER / "loop_water_02.ogg", 11.6, -27, fade_in=0.6, fade_out=0.5, length=4.0, loop=True, note="river under the bridge")
m.place(WATER / "loop_water_01.ogg", 49.31, -24, fade_in=0.2, fade_out=0.3, length=2.52, loop=True, note="men standing in the shallows")
m.place(BIRDS, 51.83, -28, fade_in=0.2, fade_out=0.6, length=3.7, loop=True, note="barracks birds")

# Joins: a swish on each whip pan (4.22 and 49.31); the flashes (37.12, 51.83) and the cut (15.44) are silent
for at, k in ((4.22, 9), (49.31, 7)):
    m.place(SWISH / f"swish-{k}.wav", at - 0.09, -15, note="whip pan")

# Shot 1 (0-4.22): the squad marches up in step, then each man falls into his own pace on the bridge
t0, P = clock(-1.0, 30, 0.88)
t = t0
while t < 3.35:
    if t >= 0:
        m.place(random.choice(ROAD), t, -15, note="boots in step (hook)")
    t += P
for i in range(14):
    m.place(random.choice(WOOD), 3.4 + random.random() * 0.8, -21, note="boots out of step on the planks")
m.place(UI / "drop_002.ogg", 1.96, -14, note="BREAK STEP label")
m.place(UI / "drop_001.ogg", W["only"], -14, note="ONLY ON BRIDGES label")

# Shots 2-3 (4.22-34.0): one cadence. Road until the front row reaches the planks (13.9), then wood, louder as it bounces
t0, P = clock(3.0, 29.3, 0.857)
t = t0
while t < 34.05:
    if t >= 4.22:
        on_deck = t > 13.9
        gain = -14 if not on_deck else (-13 if t < 27.6 else -10)
        m.place(random.choice(WOOD if on_deck else ROAD), t, gain, note="boots in step")
        if on_deck:
            m.place(random.choice(WOOD), t + 0.012, gain - 4, note="boots in step (second rank)")
    t += P
m.place(UI / "drop_003.ogg", W["y1831"], -15, note="1831 label")
m.place(UI / "drop_001.ogg", W["seventy"], -15, note="ABOUT 70 SOLDIERS label")
m.place(UI / "drop_002.ogg", W["irwell"], -16, note="RIVER IRWELL label")
m.place(UI / "drop_004.ogg", W["inStep"] - 0.1, -14, note="IN STEP label")

# The deck groans with the bounce, more as it grows
m.place(m.sfx / "bridge-groan.mp3", 16.6, -2, fade_in=0.4, fade_out=0.8, length=3.4, note="reused (old version): bridge groan, quiet source")
m.place(UI / "drop_003.ogg", W["bounce"], -15, note="BOUNCE label")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", 21.95, -14, fade_out=0.3, length=1.3, note="the others laugh")
m.place(m.sfx / "whistle.mp3", 25.75, -12, fade_in=0.1, fade_out=0.4, length=1.9, note="reused (old version): whistling")
m.place(m.sfx / "bridge-groan.mp3", 27.7, 4, fade_in=0.3, fade_out=0.6, length=4.2, note="reused: the groan grows")
m.place(UI / "drop_004.ogg", W["higher"], -14, note="HIGHER label")
m.place(GEN / "sfx100v2_metal_02.ogg", W["grabbed"] + 0.15, -14, note="hand on the hanger rod")

# The crack, the snap, the fall
m.place(GEN / "sfx100v2_metal_hit_01.ogg", W["crack"], -6, note="the bolt cracks")
m.place(m.sfx / "bolt-snap.mp3", W["snapped"], -3, align="onset", note="reused (old version): bolt snaps")
m.place(UI / "drop_002.ogg", W["snapped"] + 0.05, -14, note="SNAP label")
m.place(IMPACT / "impactMetal_heavy_002.ogg", 34.3, -9, note="the loose back stay hits the ground")
m.place(GEN / "sfx100v2_wood_hit_02.ogg", 34.9, -10, note="deck lets go")
m.place(m.sfx / "deck-splash.mp3", 35.5, -3, fade_out=0.6, note="reused (old version): deck and men into the river")
for i, at in enumerate((35.56, 35.68, 35.8)):
    m.place(WATER / f"splash_0{i + 2}.ogg", at, -9, note="splashes")
m.place(IMPACT / "impactPunch_heavy_000.ogg", 35.4, -8, note="the column comes down")

# Shot 4 (37.12-49.31): the reveal. The metronome ticks the model's beat (0.62 s a sway, a tick each way)
t = 37.0 + 0.155
while t < 43.4:
    if t > 37.2:
        m.place(UI / "tick_002.ogg", t, -19 if t < 41 else -17, note="metronome")
    t += 0.31
m.place(UI / "drop_001.ogg", W["beat"], -15, note="ITS BEAT label")
for k in range(9):  # boot prints land on each down-swing from "steps" (reveal.js LANDS)
    at = 37.0 + 0.62 * (k + 0.75)
    if W["steps"] - 0.05 <= at <= 43.6:
        m.place(random.choice(WOOD), at, -13, note="boot print lands on the beat")
m.place(UI / "drop_003.ogg", W["landed"], -15, note="STEPS ON THE BEAT label")
for i, at in enumerate((43.9, 45.5, 47.1, 48.7)):  # reveal.js PUSH
    m.place(RPG / "bookPlace1.ogg", at, -14, note="a small push")
    m.place(m.sfx / "swing-creak.mp3", at + 0.1, 2 + i, fade_in=0.05, fade_out=0.4, length=1.4, note="reused (old version): swing creak")
m.place(UI / "drop_002.ogg", W["tiny"] - 0.1, -15, note="TINY PUSH label")
m.place(UI / "drop_004.ogg", W["exactly"], -15, note="RIGHT MOMENT label")
m.place(UI / "confirmation_001.ogg", W["added"], -13, note="ALL ADDED UP label")

# Shot 5 (49.31-51.83): in the shallows
m.place(GEN / "sfx100v2_footstep_wet_01.ogg", 49.6, -16, note="wading")
m.place(GEN / "sfx100v2_footstep_wet_02.ogg", 50.3, -17, note="wading")
m.place(UI / "confirmation_002.ogg", W["nobody"], -14, note="NOBODY DIED label")
m.place(RPG / "bookFlip2.ogg", W["army"], -16, note="the lieutenant writes the rule")

# Shot 6 (51.83-end): across out of step, any old how
for i in range(30):
    m.place(random.choice(WOOD), 51.83 + random.random() * 3.6, -19, note="boots out of step")
m.place(UI / "drop_002.ogg", W["never"], -14, note="NEVER IN STEP label")
m.place(UI / "confirmation_001.ogg", W["stays"], -13, note="STAYS UP label")
