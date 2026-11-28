"""Sound for "The Forger Whose Banknotes Were Real" (018-forger-banknotes-were-real).
Run: python engine/tools/mix.py 018-forger-banknotes-were-real --wav-only   (the full mix runs centrally after render)
Times follow the flights in timing.json (CUT) and the word times (W); the few literal offsets are the ones the place
files keep as constants (named beside each line). Library sounds only (all CC0 except the music, CC BY 4.0)."""

# Music: a subtle suspense bed under the whole video, rising to the night the pairs turn up in Porto,
# low again under the reveal, fading only in the last second
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s7"], -23), (CUT["s8"], -21), (W["found"], -18), (W["another2"], -17),
     (CUT["s9"], -24), (CUT["s10"], -22), (CUT["s11"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

PRESS_LOOP = GEN / "sfx100v2_loop_machine_02.ogg"
STREET = OUTSIDE
# Beds: the press runs in every press-hall flight; the street outside in the Lisbon flights; birds by the palace
for a, b, gain in ((CUT["s1"], CUT["s2"], -19), (CUT["s3"], CUT["s4"], -20), (CUT["s11"], LENGTH, -19)):
    m.place(PRESS_LOOP, a, gain, fade_in=0.15, fade_out=0.3, length=b - a, loop=True, note="printing press running")
for a, b in ((CUT["s2"], CUT["s3"]), (CUT["s5"], CUT["s6"]), (CUT["s7"], CUT["s8"]), (CUT["s10"], CUT["s11"])):
    m.place(STREET, a, -27, fade_in=0.2, fade_out=0.3, length=b - a, loop=True, note="street ambience")
m.place(BIRDS, CUT["s7"], -29, fade_in=0.3, fade_out=0.4, length=W["whispered"] - CUT["s7"], loop=True, note="birds by the palace")

# Whip pans only where the picture jumps to a new city (s2 London to Lisbon, s6 Lisbon to the Ritz); the other joins are
# hard cuts, and the one white flash (into the reveal, s9) is left silent
for i, cut in enumerate(("s2", "s6")):
    m.place(SWISH / f"swish-{(9, 7)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1: the press thumps out a sheet every 1.3 s (props.js PERIOD), the contract rustles up
for k in range(3):
    m.place(IMPACT / f"impactPlate_light_00{k}.ogg", 1.3 * k + 0.62, -16, note="sheet through the press")
m.place(RPG / "bookFlip1.ogg", W["contract"] - 0.05, -14, note="contract held up")
m.place(UI / "drop_002.ogg", W["contract"] + 0.1, -15, note="FORGED label")
m.place(RPG / "handleCoins.ogg", W["real0"] - 0.1, -11, note="real money")
m.place(UI / "drop_003.ogg", W["real0"], -15, note="REAL MONEY label")

# Flight 2: footsteps out of the jail gate (Reis walks from CUT s2 at 1.5 m/s for about 2.6 m)
for k in range(6):
    m.place(IMPACT / f"footstep_concrete_00{k % 5}.ogg", CUT["s2"] + 0.25 + k * 0.42, -16, note="Reis's footsteps on the calcada")
m.place(RPG / "metalLatch.ogg", CUT["s2"] + 0.05, -13, note="jail gate")
m.place(UI / "drop_001.ogg", W["y1924"], -15, note="1924 label")
m.place(UI / "drop_002.ogg", W["artur"], -16, note="name label")

# Flight 3: the press, the foreman's sheet
m.place(RPG / "bookFlip2.ogg", CUT["s3"] + 0.3, -15, note="printed sheet")
m.place(UI / "drop_003.ogg", W["five"], -15, note="500 ESCUDOS label")
m.place(IMPACT / "impactBell_heavy_001.ogg", W["waterlow"], -24, note="soft ring on the sign")

# Flight 4: the study. Pen scratching, the seal pressed on, papers piling up, the map
m.place(RPG / "bookFlip3.ogg", CUT["s4"] + 0.15, -16, note="paper")
for k in range(4):
    m.place(UI / "tick_001.ogg", CUT["s4"] + 0.35 + k * 0.28, -22, note="pen scratch")
m.place(IMPACT / "impactPunch_heavy_000.ogg", W["bank"], -9, note="seal pressed on (study.js SEAL_T)")
m.place(UI / "drop_001.ogg", W["bank"] + 0.05, -16, note="BANCO DE PORTUGAL label")
for k in range(5):
    m.place(RPG / "bookPlace1.ogg", W["ordering"] + k * 0.22, -18, note="forged order onto the pile")
m.place(UI / "drop_002.ogg", W["secret"], -15, note="SECRET NEW BATCH label")
m.place(UI / "drop_004.ogg", W["angola"], -14, note="FOR ANGOLA label")

# Flight 5: Romer posts letter after letter (lisbon.js POST_T), "This is illegal", ignored
m.place(UI / "drop_001.ogg", W["ownMan"], -16, note="WATERLOW'S MAN label")
for at in (W["wrote"] + 0.2, W["again"] + 0.18, W["again2"] + 0.06):
    m.place(GEN / "sfx100v2_metal_01.ogg", at, -12, note="letter through the post box slot")
m.place(IMPACT / "impactWood_light_002.ogg", W["illegal"], -12, note="angry point")
m.place(UI / "drop_004.ogg", W["ignored"], -13, note="IGNORED label")

# Flight 6: the Ritz. Porters' steps, cases set down, the case opens, three ticks
for k in range(6):
    m.place(IMPACT / f"footstep_carpet_00{(0, 1, 3)[k % 3]}.ogg", CUT["s6"] + 0.1 + k * 0.4, -17, note="porters' footsteps")
m.place(UI / "drop_001.ogg", W["february"], -15, note="FEB 1925 label")
m.place(IMPACT / "impactWood_heavy_001.ogg", W["handed"] + 0.1, -9, note="suitcase set down")
m.place(IMPACT / "impactWood_heavy_002.ogg", W["handed"] + 0.3, -10, note="second suitcase set down")
m.place(RPG / "metalLatch.ogg", W["ritz"] + 0.1, -10, note="case latches open (ritz.js OPEN_T)")
m.place(RPG / "creak2.ogg", W["ritz"] + 0.2, -16, note="lid swings up")
for key, f in (("paper", "drop_002.ogg"), ("plates", "drop_003.ogg"), ("ink", "drop_004.ogg")):
    m.place(UI / f, W[key], -14, note=f"REAL {key.upper()} label")

# Flight 7: the palace, the shares slapped down (lisbon.js SHARE_T), whispers, the check, GENUINE
for k in range(6):
    m.place(RPG / "bookPlace2.ogg", W["buying"] - 0.1 + k * 0.2, -16, note="share certificates slapped down")
m.place(UI / "drop_003.ogg", W["bank2"], -15, note="BANK SHARES label")
m.place(UI / "drop_001.ogg", W["fake"], -16, note="FAKE? label")
m.place(RPG / "bookFlip1.ogg", W["checked"], -15, note="note held up to the glass")
m.place(UI / "confirmation_002.ogg", W["nothingWrong"], -13, note="GENUINE label")

# Flight 8: Porto at night. Notes slid out (porto.js PAIRS), each pair lights up with a hit
for at in (W["found"] - 0.05, W["two"] + 0.12, W["another"] - 0.08, W["pair"] + 0.02, W["another2"] - 0.1, W["another2"] + 0.05):
    m.place(RPG / "bookFlip2.ogg", at - 0.15, -17, note="note slid onto the table")
m.place(IMPACT / "impactBell_heavy_000.ogg", W["same"], -8, note="first pair lights up: same number")
m.place(IMPACT / "impactBell_heavy_002.ogg", W["pair"] + 0.08, -10, note="second pair")
m.place(IMPACT / "impactBell_heavy_003.ogg", W["another2"] + 0.1, -9, note="third pair")
m.place(UI / "drop_002.ogg", W["december"], -15, note="DEC 1925 label")

# Flight 9: the reveal
m.place(UI / "drop_001.ogg", W["never"], -15, note="REAL MONEY label")
m.place(IMPACT / "impactPunch_heavy_001.ogg", W["faked"], -7, note="FAKE ORDER burns red")
m.place(IMPACT / "impactBell_heavy_004.ogg", W["realPlates"], -12, note="plate cylinder turns gold")
m.place(UI / "drop_003.ogg", W["perfect"], -15, note="PERFECT label, notes fan out")
for k in range(7):
    m.place(UI / "tick_002.ogg", W["serial"] - 0.05 + k * 0.09, -17, note="serial characters light up")
m.place(IMPACT / "impactBell_heavy_001.ogg", W["numbers"] + 0.55, -10, note="gold bridge joins the twin numbers")
m.place(UI / "drop_004.ogg", W["already"], -15, note="IN A POCKET label")

# Flight 10: every note called in
m.place(UI / "drop_002.ogg", W["called"] - 0.1, -14, note="CALLED IN label")
for k, at in enumerate((W["called"] - 0.2, W["called"] + 0.45, W["over"] + 0.1, W["thousand"] + 0.05, W["back"] - 0.1)):
    m.place(RPG / f"bookPlace{1 + k % 3}.ogg", at, -14, note="notes dropped into the crate")
m.place(RPG / "handleCoins2.ogg", W["thousand"], -12, note="200,000+")

# Flight 11: the last line
m.place(UI / "confirmation_001.ogg", W["real3"] - 0.1, -14, note="REAL label")
m.place(IMPACT / "impactPunch_heavy_000.ogg", W["paperwork"] - 0.05, -9, note="FAKE label")
