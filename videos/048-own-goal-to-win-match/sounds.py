"""Sound for "The Team That Scored Against Itself to Win" (048-own-goal-to-win-match).
Run: python engine/tools/mix.py 048-own-goal-to-win-match   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music holds one level at both ends, and the crowd bed under the closing
shot matches the one under the opening, so the replay joins. The kick times are the place file's constants (K* in
places/stadium.js), written here from the same word times. Generated sounds are in audio/sfx/ (audio/CREDITS.md)."""

KH = 0.42                      # the hook kick
K2A = 5.5                      # 1-0
K2 = 9.0                       # 2-0
K3 = W["scored"] + 0.02        # Grenada's goal, 83'
K4 = W["smashed"] + 0.06       # the own goal, 87'
K7 = W["nobody"] + 0.1         # the Grenada shot at their own net...
HT7 = K7 + 0.3                 # ...blocked
K8 = W["scored3"] + 0.04       # the golden goal
THROW = W["furious"] + 0.06    # the clipboard

# Music: under the voice from the first instant to the last; up for the own goal and the golden goal, down for the reveal
m.music(MUSIC, [(0.0, -24), (CUT["s4"], -23), (K4 - 0.3, -19), (K4 + 0.4, -17), (CUT["s6"], -20), (CUT["s7"], -21),
                (K8, -18), (CUT["s9"], -22), (CUT["s10"], -24), (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# The crowd round the ground: one bed under every stadium flight (the same level at both ends of the loop), quieter on
# the bench and from high above, low at dusk; the empty stadium at night has only the outdoor air
CROWD = m.sfx / "crowd-bed.mp3"
for a, b, db in [(0.0, CUT["s5"], -23), (CUT["s5"], CUT["s6"], -26), (CUT["s6"], CUT["s7"], -27), (CUT["s7"], CUT["s9"], -23),
                 (CUT["s9"], CUT["s10"], -29), (CUT["back"], LENGTH, -23)]:
    m.place(CROWD, a, db, fade_in=0 if a in (0.0, CUT["back"]) else 0.08, fade_out=0 if b == LENGTH else 0.08,
            length=b - a, loop=True, note="generated: stadium crowd bed")
m.place(OUTSIDE, CUT["s10"], -30, fade_in=0.1, fade_out=0.1, length=CUT["back"] - CUT["s10"], loop=True, note="night air, empty stadium")

# Joins: a swish on each whip (the cuts and the flash are silent)
for k in ["s3", "s5", "s9"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# Kicks, and the net taking the ball
KICK, NET = m.sfx / "kick.mp3", m.sfx / "net-swish.mp3"
for t, db, net in [(KH, -5, 0.36), (K2A, -8, 0.48), (K2, -8, 0.48), (K3, -7, 0.42), (K4, -4, 0.38), (K7, -8, None), (HT7, -9, None), (K8, -6, 0.45)]:
    m.place(KICK, t, db, align="onset", note="generated: the kick")
    if net:
        m.place(NET, t + net, db - 3, align="onset", note="generated: into the net")
m.place(IMPACT / "impactSoft_medium_001.ogg", HT7 + 0.02, -12, note="the block")

# The crowd: a roar for Barbados' goals, a groan for Grenada's and for the own goal, the bench laughing
m.place(m.sfx / "crowd-roar.mp3", K2A + 0.5, -13, note="generated: 1-0")
m.place(m.sfx / "crowd-roar.mp3", K2 + 0.5, -12, note="generated: 2-0")
m.place(m.sfx / "crowd-groan.mp3", K3 + 0.45, -13, note="generated: Grenada score")
m.place(m.sfx / "crowd-groan.mp3", K4 + 0.45, -12, note="generated: the own goal")
m.place(m.sfx / "crowd-laugh.mp3", CUT["s5"] + 0.05, -11, note="generated: the bench laughs")
m.place(m.sfx / "crowd-roar.mp3", K8 + 0.5, -10, note="generated: the golden goal")
m.place(m.sfx / "whistle-ft.mp3", W["twotwo2"] - 0.15, -11, align="onset", note="generated: full-time whistle")

# The keeper rolls the ball out; footsteps of the forward's run in extra time
m.place(GEN / "sfx100v2_wood_01.ogg", 15.4, -26, note="the ball rolling out over the grass")
for i in range(5):
    m.place(IMPACT / f"footstep_grass_00{i}.ogg", CUT["s8"] + 0.05 + i * 0.27, -21, note="the forward's run")

# The scoreboard cards flip
for t in [K2A + 0.55, W["two0"] - 0.1, W["twoone"] - 0.1, W["twotwo"], W["four"] - 0.1]:
    m.place(RPG / "metalClick.ogg", t, -16, note="a scoreboard card flips")

# The touchline: the clipboard slapped down, the reporter flinches
m.place(RPG / "bookPlace2.ogg", THROW + 0.3, -6, note="the clipboard hits the grass")
m.place(IMPACT / "impactGeneric_light_002.ogg", THROW + 0.33, -9, note="the clipboard clatters")

# The reveal: the ring and slash on NO DRAWS, the balls rolling down the run, the gate doubling, the latch, the bins
m.place(UI / "switch_003.ogg", W["banned"] - 0.1, -12, note="NO DRAWS lights")
ROLL = m.sfx / "marble-roll.mp3"
for a, b in [(W["tie"], W["first"]), (W["so"], W["short"]), (W["plus"], W["four2"]), (W["grenada3"] - 0.15, W["still"])]:
    m.place(ROLL, a, -15, fade_in=0.05, fade_out=0.15, length=b - a, loop=True, note="generated: balls on the run")
m.place(GEN / "sfx100v2_loop_machine_01.ogg", W["first"], -20, fade_in=0.1, fade_out=0.2, length=W["counted"] - W["first"] + 0.2, loop=True,
        note="the gate whirs")
m.place(UI / "pluck_001.ogg", W["counted"] + 0.02, -12, note="one ball in, two out")
m.place(RPG / "metalClick.ogg", W["plus"] - 0.1, -13, note="the latch drops")
for t in [W["so"] - 0.28, W["grenada3"] - 0.5]:
    m.place(UI / "toggle_002.ogg", t, -15, note="the flap tips")
m.place(UI / "error_004.ogg", W["short"] - 0.05, -13, note="OUT")
m.place(UI / "confirmation_002.ogg", W["four2"] - 0.05, -11, note="THROUGH")
m.place(UI / "error_004.ogg", W["still"] - 0.05, -13, note="OUT again")
