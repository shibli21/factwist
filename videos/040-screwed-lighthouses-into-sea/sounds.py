"""Sound for 040: a cue sheet. Run: python engine/tools/mix.py 040-screwed-lighthouses-into-sea   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music holds one level at both ends, and the site's sea and capstan run
under the closing shot as under the opening (the capstan's creaks are timed in the place's own clock, so they line up
across the seam). Library sounds only (CC0) plus two of our own earlier effects: 041's generated harbour bed and 028's
collapse rumble (built from CC0 Kenney hits). The ElevenLabs account had no credits left for new effects."""

OWL = LIB / "owlish-home-202"
PAPER = OWL / "Paper & Stationery"
SEA = GEN / "sfx100v2_loop_water_02.ogg"
SURF = GEN / "sfx100v2_loop_water_03.ogg"
LAP = WATER / "loop_water_01.ogg"
HARBOUR = m.sfx / "harbour-night.mp3"

# Music: under the voice from the first instant to the last, rising through the sailor's mockery to the light coming on
# and his second jibe, back under the reveal, the same level at both ends of the loop.
m.music(MUSIC, [(0.0, -24), (CUT["capstan"], -23), (W["laughed"], -20), (W["y1840"], -17), (W["up"], -17),
                (CUT["reveal"] + 0.6, -24), (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# The site at low tide (hook, capstan, the loop): the sea all round the bank, a few birds, at one level at both ends
SITE = [(0.0, CUT["quay"]), (CUT["capstan"], CUT["lit"]), (CUT["back"], LENGTH)]
for a, b in SITE:
    edge_in, edge_out = a in (0.0, CUT["back"]), b == LENGTH
    m.place(SEA, a, -27, fade_in=0 if edge_in else 0.06, fade_out=0 if edge_out else 0.06, length=b - a, loop=True, note="sea round the bank")
    m.place(BIRDS, a, -32, fade_in=0 if edge_in else 0.06, fade_out=0 if edge_out else 0.06, length=b - a, loop=True, note="birds")

# The capstan: a wooden creak every 1.4 s of the place's own clock (the loop shot plays it at t - LENGTH)
def creaks(a, b, offset):
    k = 0
    while True:
        pt = -3 + 0.3 + 1.4 * k
        t = pt + offset
        k += 1
        if t >= b:
            break
        if t >= a - 0.05:
            m.place(RPG / f"creak{1 + k % 2}.ogg", max(a, t), -21, note="capstan creaks round")
creaks(0.0, CUT["quay"], 0.0)
creaks(CUT["capstan"], W["sailor"], 0.0)
creaks(CUT["back"], LENGTH - 0.3, LENGTH)

# Whips (the two white flashes and the loop cut are silent)
for k in ["quay", "bank", "quay2", "capstan"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# Quay: out over the harbour to the wreck
m.place(OUTSIDE, CUT["quay"], -28, fade_in=0.06, fade_out=0.06, length=CUT["bank"] - CUT["quay"], loop=True, note="harbour outdoors")
m.place(LAP, CUT["quay"], -26, fade_in=0.06, fade_out=0.06, length=CUT["bank"] - CUT["quay"], loop=True, note="water against the quay")
m.place(RPG / "creak2.ogg", W["wrecking"] - 0.1, -19, note="the wreck's timbers groan")
m.place(UI / "error_004.ogg", W["wrecking"] + 0.05, -17, note="SHIPWRECKS")

# Bank: surf, the probe slides in, NO ROCK, the tower sinks
m.place(SURF, CUT["bank"], -25, fade_in=0.06, fade_out=0.06, length=CUT["quay2"] - CUT["bank"], loop=True, note="surf on the bank")
m.place(GEN / "sfx100v2_air_01.ogg", CUT["bank"], -24, note="wind over the bank")
m.place(GEN / "sfx100v2_stones_02.ogg", W["rock"] - 0.22, -17, note="the probe slides into the sand")
m.place(UI / "error_002.ogg", W["rock"] + 0.02, -17, note="NO ROCK")
m.place(m.sfx / "collapse-rumble.wav", W["sinks"] - 0.5, -7, note="the stone tower sinks")
m.place(IMPACT / "impactSoft_heavy_000.ogg", W["sinks"] + 0.25, -10, note="thud as it settles")
m.place(WATER / "splash_08.ogg", W["sinks"] + 0.3, -15, note="wet sand splashes up")
m.place(UI / "error_004.ogg", W["sinks"] + 0.02, -18, note="SINKS")

# Quay, at the table: the model, the screw pile, the patent, the mooring chain, the drawing tool
m.place(OUTSIDE, CUT["quay2"], -29, fade_in=0.06, fade_out=0.06, length=CUT["capstan"] - CUT["quay2"], loop=True, note="harbour outdoors")
m.place(BIRDS, CUT["quay2"], -33, fade_in=0.06, fade_out=0.06, length=CUT["capstan"] - CUT["quay2"], loop=True, note="birds")
m.place(UI / "confirmation_002.ogg", W["iron"], -19, note="IRON LEGS")
for i in range(3):
    m.place(GEN / "sfx100v2_metal_02.ogg", W["screw"] + i * 0.3, -21, note="the hand-sized screw turns into the sand")
m.place(PAPER / "Stationery_07.wav", W["patented"] - 0.35, -15, note="the patent is held up")
m.place(GEN / "sfx100v2_metal_05.ogg", W["anchoring"] - 0.05, -16, note="the mooring chain clinks")
m.place(PAPER / "Stationery_12.wav", W["drew"] - 0.05, -18, note="the tool on the paper")
m.place(PAPER / "Stationery_14.wav", W["modified"] - 0.1, -19, note="the tool rolls along the line")
m.place(UI / "select_002.ogg", W["modified"] + 0.05, -20, note="MODIFIED TOOLS")
t = W["drew"] + 0.1
while t < CUT["capstan"] - 0.2:
    m.place(UI / "tick_001.ogg", t, -25, note="the toothed wheel clicks along the line")
    t += 0.28

# Capstan flight: the sailor in the channel laughs
m.place(LAP, W["sailor"] - 0.4, -27, fade_in=0.3, fade_out=0.06, length=CUT["lit"] - W["sailor"] + 0.4, loop=True, note="water round his boat")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["laughed"] - 0.1, -14, length=1.3, fade_out=0.25, note="the sailor laughs")

# 1840, dusk: the harbour bed, the lamp catches, waves roll between the legs
m.place(HARBOUR, CUT["lit"], -24, fade_in=0.06, fade_out=0.06, length=CUT["reveal"] - CUT["lit"], loop=True, note="harbour at dusk (generated, 041)")
m.place(SURF, CUT["lit"], -27, fade_in=0.06, fade_out=0.06, length=CUT["reveal"] - CUT["lit"], loop=True, note="swell round the legs")
m.place(LIB / "antum-fire/fire-1.wav", W["cameOn"] - 0.05, -15, length=1.6, fade_out=0.6, note="the lamp catches")
m.place(UI / "maximize_004.ogg", W["cameOn"] + 0.1, -20, note="the light swells")
for t, db in [(W["waves"], -14), (W["between"] + 0.1, -17)]:
    m.place(WATER / "splash_04.ogg", t, db, note="a wave rolls between the legs")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["allThats"] - 0.4, -19, length=0.8, fade_out=0.25, note="the sailor chuckles")

# Reveal: the studio hum, the pull strains, the cones light, THE ANCHOR, the fade
m.place(GEN / "sfx100v2_loop_ambient_01.ogg", CUT["reveal"], -31, fade_in=0.06, fade_out=0.06, length=CUT["back"] - CUT["reveal"], loop=True, note="studio hum")
m.place(UI / "glass_002.ogg", W["broad"], -18, note="SCREW BLADE")
m.place(UI / "glass_004.ogg", W["threeFeet"], -19, note="3 FEET WIDE")
m.place(RPG / "creak1.ogg", W["pull"] - 0.05, -13, note="the pull strains on the leg")
m.place(UI / "maximize_002.ogg", W["lift"], -17, note="the cone of sand lights")
m.place(UI / "maximize_006.ogg", W["became"], -16, note="every cone lights")
m.place(UI / "confirmation_002.ogg", W["anchor"] - 0.05, -15, note="THE ANCHOR")
m.place(UI / "minimize_003.ogg", W["never"], -20, note="the light fades")
