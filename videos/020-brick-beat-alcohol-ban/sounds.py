"""Sound for "The Brick That Tested America's Wine Ban" (020-brick-beat-alcohol-ban).
Run: python engine/tools/mix.py 020-brick-beat-alcohol-ban --wav-only   (render.mjs runs the full mix after the render)
Times follow the flights in timing.json (CUT) and the word times (W). Offsets written as W[...] + x are the same
offsets the place files use (named beside each line). Library sounds only (all CC0) and the CC BY music bed."""

# ---- the telegraph key's dots and dashes, worked out exactly as places/california.js does (mulberry32, seed 31) ----
def rng(seed):
    s = seed & 0xFFFFFFFF
    def f():
        nonlocal s
        s = (s + 0x6D2B79F5) & 0xFFFFFFFF
        t = ((s ^ (s >> 15)) * (1 | s)) & 0xFFFFFFFF
        t = ((t + ((t ^ (t >> 7)) * (61 | t))) & 0xFFFFFFFF) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return f

KEYS = []
r = rng(31)
t = W["telegram"] - 0.2
while t < W["indictments"] + 0.3:
    long = r() < 0.4
    KEYS.append(t)
    t += (0.22 if long else 0.08) + 0.08 + r() * 0.06

# ---- music: a subtle suspense bed from the first second to the last, up for the raid, down under the reveal ----
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s5"], -23), (W["arrested"], -18), (W["seized"], -17), (CUT["s7"], -19),
     (CUT["s8"], -21), (CUT["s9"], -24), (CUT["s10"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# ---- joins: a swish on every whip pan (s2, s3, s4, s6, s7, s8); the flashes (s5, s9, s10) are silent ----
for i, cut in enumerate(("s2", "s3", "s4", "s6", "s7", "s8")):
    m.place(SWISH / f"swish-{(9, 4, 7, 2, 11, 5)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# ---- beds ----
m.place(OUTSIDE, CUT["s2"], -27, fade_in=0.3, fade_out=0.3, length=CUT["s3"] - CUT["s2"], loop=True, note="street air, 1931")
m.place(BIRDS, CUT["s3"], -27, fade_in=0.3, fade_out=0.3, length=CUT["s4"] - CUT["s3"], loop=True, note="California birds")
m.place(OUTSIDE, CUT["s5"], -26, fade_in=0.3, fade_out=0.3, length=CUT["s6"] - CUT["s5"], loop=True, note="Fifth Avenue air")
m.place(OUTSIDE, CUT["s7"], -26, fade_in=0.3, fade_out=0.3, length=CUT["s8"] - CUT["s7"], loop=True, note="Fifth Avenue air")

# ---- s1, the hook (office.js SLIDE, T_LAY, T_CUST) ----
m.place(RPG / "bookPlace1.ogg", W["brick"] - 0.33, -10, note="brick slid across the counter")
m.place(RPG / "bookPlace2.ogg", W["warning"] + 0.02, -11, note="warning sheet slapped on the brick")
m.place(UI / "drop_002.ogg", W["warning"], -14, note="WARNING label")
m.place(RPG / "bookFlip1.ogg", W["warning"] + 0.6, -12, note="customer picks the sheet up")
m.place(UI / "question_001.ogg", W["recipe"], -15, note="A RECIPE? label")

# ---- s2, the street in 1931 (street.js LOCK_T = W["banned"]) ----
m.place(UI / "drop_001.ogg", W["y1931"], -14, note="1931 label")
m.place(UI / "drop_003.ogg", W["prohibition"], -14, note="PROHIBITION label")
m.place(RPG / "metalLatch.ogg", W["banned"] - 0.02, -6, note="padlock snaps shut on the barrels")
m.place(IMPACT / "impactMetal_light_002.ogg", W["banned"] + 0.03, -12, note="chain rattles")

# ---- s3, the packing shed (california.js PRESS_T = solid - 0.5, PRESS_UP = block + 0.05, T_W1, T_W2) ----
m.place(UI / "drop_001.ogg", W["california"], -15, note="CALIFORNIA label")
m.place(UI / "drop_002.ogg", W["vinoSano"], -14, note="VINO SANO label")
m.place(RPG / "creak1.ogg", W["solid"] - 0.5, -9, note="the press screw turns down")
m.place(GEN / "sfx100v2_wood_hit_01.ogg", W["block"] + 0.05, -9, note="the solid block comes out of the mould")
m.place(UI / "drop_003.ogg", W["block"], -15, note="SOLID GRAPE CONCENTRATE label")
m.place(UI / "drop_004.ogg", W["size"], -15, note="ABOUT 1 LB OF BUTTER label")
m.place(RPG / "bookPlace3.ogg", W["sherry"] - 0.55 + 0.65, -11, note="sherry brick into its bin")
m.place(RPG / "bookPlace1.ogg", W["claret"] - 0.45 + 0.45, -11, note="claret brick into its bin")

# ---- s4, the campaigner (league.js U, T_PICK = reads - 0.35, taps, T_STAMP = complained) ----
for at in (W["exactly"] - 0.15, W["mistakes"] - 0.35, W["avoid"] - 0.05):
    m.place(UI / "scratch_002.ogg", at, -13, note="red pencil underlines a 'do not'")
m.place(UI / "drop_002.ogg", W["warnings"], -14, note="WARNINGS label")
m.place(RPG / "bookFlip2.ogg", W["reads"] - 0.35, -11, note="she takes up the sheet")
for at in (W["specific"], W["accident"]):
    m.place(GEN / "sfx100v2_wood_hit_02.ogg", at, -14, note="finger taps the sheet")
m.place(IMPACT / "impactPunch_heavy_000.ogg", W["complained"], -5, note="COMPLAINT stamp slams down")
m.place(RPG / "bookPlace2.ogg", W["complained"] + 0.02, -10, note="stamp on paper")

# ---- s5, the agents arrive (street.js CAR_STOP = arrived + 0.3) ----
m.place(LIB / "yaroslav-car-pass/car1.wav", W["arrived"] + 0.3 - 2.6, -15, fade_in=0.4, fade_out=0.6, length=3.0, note="the agents' car pulls in")
m.place(RPG / "doorClose_2.ogg", W["arrived"] + 0.6, -16, note="car door")
for k in range(10):
    m.place(IMPACT / f"footstep_concrete_00{k % 5}.ogg", CUT["s5"] + 0.15 + k * 0.33, -19, note="agents' footsteps")
m.place(UI / "drop_001.ogg", W["august"], -15, note="AUGUST 1931 label")
m.place(UI / "drop_002.ogg", W["agents"] + 0.1, -15, note="FEDERAL AGENTS label")
m.place(UI / "drop_003.ogg", W["fifth"], -14, note="FIFTH AVENUE label")

# ---- s6, the raid (office.js T_LIFT = thousands + 0.15) ----
m.place(GEN / "sfx100v2_door_02.ogg", CUT["s6"] + 0.05, -12, note="the agents burst in")
m.place(UI / "error_004.ogg", W["arrested"], -13, note="3 ARRESTED label")
m.place(IMPACT / "impactPlank_medium_001.ogg", W["thousands"] + 0.15, -9, note="a crate lifted off the stack")
m.place(UI / "error_002.ogg", W["thousands"], -13, note="THOUSANDS SEIZED label")
for k in range(4):
    m.place(STEPS_WOOD[k % 4], W["thousands"] + 0.5 + k * 0.42, -17, note="agent's steps to the door")

# ---- s7, the crates go out; the manager is led out ----
for k in range(8):
    m.place(IMPACT / f"footstep_concrete_00{(k + 2) % 5}.ogg", CUT["s7"] + 0.25 + k * 0.45, -20, note="footsteps on the sidewalk")
m.place(IMPACT / "impactPlank_medium_003.ogg", CUT["s7"] + 2.95, -10, note="a crate set down on the pile")
m.place(UI / "drop_004.ogg", W["manager2"], -15, note="N.Y. MANAGER label")
m.place(UI / "error_005.ogg", W["notMan"], -13, note="NOT THE BOSS label")

# ---- s8, the telegraph office ----
for at in KEYS:
    m.place(UI / "click_002.ogg", at, -15, note="telegraph key")
for at in KEYS[::3]:
    m.place(UI / "tick_002.ogg", at + 0.02, -20, note="the sounder answers")
m.place(UI / "drop_001.ogg", W["telegram"], -15, note="TELEGRAM label")
m.place(UI / "drop_002.ogg", W["karl"], -15, note="KARL OFFER label")
m.place(GEN / "sfx100v2_wood_hit_02.ogg", W["included"], -13, note="Offer taps the telegram")
m.place(GEN / "sfx100v2_wood_hit_02.ogg", W["included"] + 0.35, -14, note="Offer taps the telegram")
m.place(UI / "error_001.ogg", W["included"], -14, note="INCLUDE ME label")

# ---- s9, the reveal (reveal.js T_X = noAlcohol - 0.3, F0 = wine2 - 0.1, F1, A1 = intent - 0.25, A2 = warnedOff - 0.2) ----
m.place(RPG / "bookOpen.ogg", W["law"] - 0.05, -13, note="the law book")
m.place(UI / "confirmation_001.ogg", W["homemade"], -14, note="FRUIT JUICE MADE AT HOME label")
m.place(UI / "maximize_004.ogg", W["noAlcohol"] - 0.3, -13, note="the wrapper turns see-through")
m.place(UI / "confirmation_002.ogg", W["noAlcohol"], -14, note="NO ALCOHOL label")
m.place(GEN / "sfx100v2_loop_water_02.ogg", W["wine2"] - 0.1, -22, fade_in=0.3, fade_out=0.6, length=W["warning3"] - W["wine2"] + 0.1, note="the jug bubbles")
m.place(UI / "scroll_003.ogg", W["wine2"] - 0.05, -14, note="calendar pages flip")
m.place(UI / "drop_003.ogg", W["later"], -15, note="LATER: FERMENTATION label")
m.place(GEN / "sfx100v2_metal_01.ogg", W["intent"] - 0.25, -10, note="the balance tips to INTENT")
m.place(UI / "error_003.ogg", W["intent"], -14, note="INTENT? label")
m.place(GEN / "sfx100v2_metal_02.ogg", W["warnedOff"] - 0.2, -10, note="the balance tips to WARNED OFF")
m.place(UI / "confirmation_003.ogg", W["warnedOff"], -14, note="WARNED OFF? label")

# ---- s10, the last line (office.js T_TAP = warning4 + 0.05) ----
for at in (W["warning4"] + 0.05, W["warning4"] + 0.37):
    m.place(GEN / "sfx100v2_wood_hit_01.ogg", at, -13, note="the clerk taps the warning")
m.place(UI / "confirmation_004.ogg", W["sales"], -13, note="THE SALES PITCH label")
