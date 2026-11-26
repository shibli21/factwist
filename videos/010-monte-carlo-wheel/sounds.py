"""Sound for "The Wheel That Broke Monte Carlo" (010-monte-carlo-wheel).
Run: python engine/tools/mix.py 010-monte-carlo-wheel --wav-only
Times follow the flights in timing.json (CUT) and the word times (W); the literal times are the ones the place files
keep (the ball landings are the `land` times of the spins in places/casino.js; named beside each line).
Library sounds only (all CC0, the music CC BY 4.0). Edit the lines below and rerun; the picture is not rendered again."""

OWL = LIB / "owlish-home-202"
MONEY = OWL / "Money"
SPIN = OWL / "Misc/Fidget_Spinner2.wav"        # a steady whirr: the ball running round the track
PAPER = OWL / "Paper & Stationery"
CROWD = LIB / "starninjas-crowd/crowd_shouting_0.ogg"
HUM = GEN / "sfx100v2_loop_ambient_01.ogg"      # a soft room tone
MILL = GEN / "sfx100v2_loop_machine_02.ogg"      # machinery loop for the mill


def ball(land, run=2.4, gain=-17, clack=-10):
    """The ball whirring round, then rattling over the frets and dropping into its pocket on `land`."""
    m.place(SPIN, land - run, gain, fade_in=0.25, fade_out=0.3, length=run + 0.1, note="ball runs round the track")
    for i, dt in enumerate((-0.42, -0.3, -0.2, -0.12, -0.05)):
        m.place(IMPACT / f"impactGlass_light_00{i % 5}.ogg", land + dt, clack - 6 + i, note="ball skips over the frets")
    m.place(IMPACT / "impactPlate_light_002.ogg", land, clack, align="onset", note="ball drops into its pocket")


def chips(at, gain=-9, n=3, gap=0.07):
    """Chips sliding and stacking."""
    for i in range(n):
        m.place(MONEY / f"Money_{(i * 7 + int(at * 10)) % 38 + 1:02d}.wav", at + i * gap, gain - 2 * (i % 2), note="chips")


# Music: the suspense bed from the first second to the last; up at the swap and the losses, low under the reveal
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (CUT["s5"], -23), (CUT["s6"], -19), (W["lost"], -17), (W["scratch"], -18),
     (CUT["s8"], -24), (CUT["s9"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: the casino murmur (quiet, under every casino visit by day), the mill's machines, the room's fire
for a, b in (("s1", "s2"), ("s3", "s4"), ("s5", "s6"), ("s7", "s8")):
    m.place(CROWD, CUT[a], -32, fade_in=0.25, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="casino murmur")
m.place(CROWD, CUT["s9"], -33, fade_in=0.3, fade_out=0.8, length=LENGTH - CUT["s9"], note="casino murmur")
m.place(HUM, CUT["s6"], -27, fade_in=0.2, fade_out=0.2, length=CUT["s7"] - CUT["s6"], note="empty hall at night")
m.place(MILL, CUT["s2"], -22, fade_in=0.2, fade_out=0.3, length=CUT["s3"] - CUT["s2"], loop=True, note="mill machinery")
m.place(LIB / "antum-fire/fire-1.wav", CUT["s4"], -26, fade_in=0.3, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="hotel fire")
m.place(HUM, CUT["s8"], -28, fade_in=0.3, fade_out=0.3, length=CUT["s9"] - CUT["s8"], loop=True, note="reveal room tone")

# Whip pans where the place or the time changes (the white flashes are left silent)
for i, cut in enumerate(("s3", "s6", "s9")):
    m.place(SWISH / f"swish-{(9, 4, 6)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1: the hook (casino.js spins: wheel 6 lands at W["number"] - 0.06, wheel 5 at 2.65); the clerk's pencil
ball(W["number"] - 0.06, run=1.8)
m.place(IMPACT / "impactPlate_light_004.ogg", 2.65, -18, note="wheel 5 ball drops, off to the side")
for at in (0.7, 0.87, 1.05, 2.25, 2.45):
    m.place(PAPER / f"Stationery_0{int(at * 10) % 9 + 1}.wav", at, -20, length=0.25, fade_out=0.08, note="pencil on notebook")

# Flight 2: the mill: the flywheel's knock as it wobbles, the pointing on "perfect"
for i in range(4):
    m.place(GEN / "sfx100v2_metal_01.ogg", W["knew"] + i * 0.65, -21, note="flywheel knocks as it wobbles")
m.place(UI / "drop_002.ogg", W["perfect"] - 0.1, -13, note="NEVER PERFECT label")

# Flight 3: the six tables: balls dropping along the row, pencils, the manager's laugh
m.place(UI / "drop_001.ogg", W["sixTables"], -14, note="6 TABLES label")
for land in (14.15, 14.85, 15.65, 15.95, 16.65, 17.85):
    m.place(IMPACT / "impactPlate_light_001.ogg", land, -17, align="onset", note="a ball drops at another table")
for at in (13.55, 13.85, 14.45, 15.15, 15.75, 16.25):
    m.place(PAPER / f"Stationery_1{int(at * 10) % 8 + 1}.wav", at, -21, length=0.3, fade_out=0.1, note="clerks writing")

# Flight 4: the hotel room: pages, five taps, the sixth list
m.place(RPG / "bookFlip1.ogg", CUT["s4"] + 0.25, -14, note="lists turned")
m.place(RPG / "bookFlip3.ogg", W["read"], -15, note="lists turned")
for i in range(5):
    m.place(UI / "tick_002.ogg", W["five"] - 0.15 + i * 0.16, -14, note="tap on a fair list")
m.place(UI / "confirmation_001.ogg", W["five"] + 0.05, -16, note="5 FAIR label")
m.place(UI / "error_004.ogg", W["often"] - 0.25, -15, note="TOO OFTEN label")

# Flight 5: bets, the win (wheel 6 lands at W["won"] - 0.02), the payouts, the pile growing, the manager's face
for at in (W["bet"] - 0.3, W["bet"] - 0.05, W["bet"] + 0.22):
    chips(at, -11, n=2, gap=0.05)
ball(W["won"] - 0.02, run=2.6)
m.place(UI / "confirmation_002.ogg", W["won"] + 0.02, -13, note="WON label")
chips(W["won"] + 0.25, -7, n=4)
chips(W["again"] + 0.1, -7, n=4)
for i in range(6):
    chips(W["day"] + i * 0.32, -10, n=2, gap=0.05)
m.place(RPG / "handleCoins2.ogg", W["fortune"] - 0.1, -8, note="A FORTUNE")
m.place(IMPACT / "impactSoft_heavy_001.ogg", W["stopped"], -12, note="the manager's smile drops")

# Flight 6: the swap at night: porters' steps and the wheels set down
for i in range(6):
    m.place(IMPACT / f"footstep_wood_00{i % 5}.ogg", CUT["s6"] + 0.15 + i * 0.29, -19, note="porter's footsteps")
m.place(UI / "drop_004.ogg", W["swapped"], -13, note="SWAPPED label")
m.place(IMPACT / "impactWood_medium_002.ogg", CUT["s7"] - 0.15, -12, note="a wheel set down")

# Flight 7: next morning: two losses raked away, no scratch, the walk, the scratch found, the win
ball(W["lost"] - 0.02, run=2.2)
m.place(UI / "error_002.ogg", W["lost"] + 0.02, -15, note="LOST label")
chips(W["lost"] + 0.15, -10, n=3)
chips(W["lost2"] + 0.1, -10, n=3)
m.place(UI / "error_006.ogg", W["scratch"], -14, note="NO SCRATCH label")
for i in range(4):
    m.place(IMPACT / f"footstep_carpet_00{(0, 1, 3)[i % 3]}.ogg", W["walked"] - 0.3 + i * 0.32, -17, note="Jagger's footsteps")
m.place(UI / "scratch_002.ogg", W["scratch2"] - 0.05, -12, note="the scratch")
m.place(UI / "confirmation_003.ogg", W["scratch2"] + 0.05, -14, note="HIS WHEEL label")
ball(W["winning"] - 0.02, run=2.4)
chips(W["winning"] + 0.35, -7, n=5)

# Flight 8: the reveal: the rotor turning, the tilt, the worn pocket, the ghost balls, one bar, then all of them
m.place(SPIN, CUT["s8"], -24, fade_in=0.4, fade_out=0.4, length=CUT["s9"] - CUT["s8"], note="the big rotor turning")
m.place(GEN / "sfx100v2_metal_02.ogg", W["tilted"] - 0.05, -12, note="spindle leans")
m.place(UI / "pluck_001.ogg", W["pocket"], -13, note="WORN POCKET")
for i in range(12):
    m.place(IMPACT / f"impactPlate_light_00{i % 5}.ogg", W["nudges"] + 0.2 + i * 0.17, -16 - (i % 3), note="ghost ball drops in the same place")
ball(W["nothing"] - 0.05, run=1.2, gain=-19, clack=-11)
m.place(UI / "select_002.ogg", W["oneSpin"] + 0.6, -14, note="one bar rises")
for i in range(8):
    m.place(UI / "click_003.ogg", W["thousands"] + i * 0.06, -17, note="bars rise")
m.place(UI / "maximize_004.ogg", W["everything"], -12, note="the tall bars")

# Flight 9: the rotor lifted and turned; Jagger walks off
m.place(GEN / "sfx100v2_metal_03.ogg", W["rebuilt"] - 0.05, -14, note="rotor lifted off the spindle")
m.place(GEN / "sfx100v2_switch_01.ogg", W["rearranged"] - 0.1, -13, note="rotor turned to a new place")
m.place(UI / "drop_003.ogg", W["rearranged"], -15, note="REARRANGED NIGHTLY label")
for i in range(4):
    m.place(IMPACT / f"footstep_carpet_00{(0, 1, 3)[i % 3]}.ogg", W["never"] - 1.4 + i * 0.36, -19, note="Jagger's footsteps")
m.place(IMPACT / "impactBell_heavy_002.ogg", W["machine2"], -18, fade_out=0.6, note="last note on 'machine'")
