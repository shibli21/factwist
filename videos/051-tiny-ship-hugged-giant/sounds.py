"""Sound for "The Tiny Ship That Hugged a Giant" (051-tiny-ship-hugged-giant), the Ricks rebuild of 2026-12-05.
Run: python engine/tools/mix.py 051-tiny-ship-hugged-giant --wav-only   (the full render runs it without --wav-only)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
The mix follows the Ricks Clips study (research/RicksClips3000/top5.md, section 6): a pizzicato caper bed about 17 dB
under the voice from the first frame to the last, up about 3 dB from the slam through the broadside (the escalation),
down under the reveal; 3 to 4 effects every 10 s on in-world events and key nouns; the sea against the hull under every
shot at sea; dissolves and cuts silent, a swish on the one whip. Event times come from W and CUT, or from the place
files (named beside each line). Library first; the five generated effects in audio/sfx/ are reused from the first
version of this video (2026-12-03, listed in audio/CREDITS.md). No new requests were made."""

SEA = m.sfx / "sea-hull.mp3"          # 10 s loop: water lapping a wooden hull, creaking timbers (about -46 dBFS)
CROWD = LIB / "starninjas-crowd/crowd_shouting_0.ogg"
WOOD = [IMPACT / f"impactWood_light_00{i}.ogg" for i in range(5)]

# Music: Marty Gots a Plan (pizzicato caper), -17 dB; up to -14 from the slam through the broadside; -20 under the
# reveal; back to -17 for the boarding; it stops with the picture (no long fade)
m.music(
    LIB / "music/bgm-marty-gots-a-plan.mp3",
    [(0.0, -17), (W["slammed"] - 0.3, -17), (W["slammed"] + 0.1, -14), (CUT["reveal"] - 0.3, -14), (CUT["reveal"] + 0.6, -20),
     (W["side3"], -20), (CUT["massed"] + 0.3, -16), (CUT["final"], -16), (LENGTH - 0.25, -16), (LENGTH, -40)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# The sea against the hulls under every shot at sea; quieter under the cutaway. Wind and gulls on the open shots.
for a, b, lvl in [(0.0, CUT["reveal"], -3), (CUT["reveal"], CUT["massed"], -10), (CUT["massed"], LENGTH, -3)]:
    m.place(SEA, a, lvl, fade_in=0 if a == 0.0 else 0.1, fade_out=0.05 if b == LENGTH else 0.1, length=b - a, loop=True, note="sea against the hull")
for a, b in [(CUT["morning"], CUT["odds"]), (CUT["odds"], CUT["flag"]), (CUT["flag"], CUT["approach"]), (CUT["final"], LENGTH - 0.05)]:
    m.place(OUTSIDE, a, -27, fade_in=0.1, fade_out=0.1, length=b - a, loop=True, note="sea wind")
m.place(BIRDS, CUT["morning"], -29, fade_in=0.15, fade_out=0.2, length=CUT["odds"] - CUT["morning"], loop=True, note="gulls, morning")
m.place(BIRDS, 0.0, -32, fade_out=0.2, length=CUT["froze"], loop=True, note="gulls")

# 1. The hook: the wheel heaved round on "steered" (along.js: it spins from W.steered + 0.05, slowing over 2.5 s)
m.place(RPG / "creak2.ogg", W["steered"] - 0.05, -13, note="the wheel heaved over")
for i in range(7):
    m.place(WOOD[i % 5], W["steered"] + 0.05 + 0.11 * i + 0.012 * i * i, -18 - i, note="the wheel's spokes clatter round")
m.place(RPG / "creak3.ogg", W["steered"] + 0.6, -18, note="the hull heels over")

# 2. The boatswain freezes and shouts: his hat pops, a sweat drop, the "!"
m.place(LIB / "aeva-boing/boing.flac", W["froze"] - 0.04, -13, note="his hat pops off")
m.place(UI / "drop_002.ogg", W["froze"] + 0.12, -16, note="the sweat drop")
m.place(UI / "pluck_002.ogg", W["froze"] + 0.02, -15, note="the '!'")

# 3. The golden morning: the log's page; two pats on the coat, in go the hands, out come seven balls (deck.js)
m.place(RPG / "bookFlip1.ogg", W["may"] - 0.1, -18, note="the log's page stirs")
for t in (W["small"] - 0.25, W["small"] + 0.2):
    m.place(RPG / "cloth2.ogg", t, -15, note="pats his coat pockets")
m.place(RPG / "cloth3.ogg", W["carried"] - 0.05, -16, note="hands into the pockets")
for i, d in enumerate((0.0, 0.07, 0.15)):
    m.place(IMPACT / f"impactMetal_light_00{i + 1}.ogg", W["broadside1"] - 0.05 + d, -15, note="the balls clack in his palms")
m.place(UI / "glass_002.ogg", W["pockets"], -18, note="a ting: the whole broadside")

# 4. The odds: the Gamo's crowd, far off; a pop for each count
m.place(CROWD, CUT["odds"], -30, fade_in=0.3, fade_out=0.2, length=CUT["flag"] - CUT["odds"], note="300 men, far off")
m.place(UI / "click_003.ogg", W["men300"], -15, note="300+ MEN")
m.place(UI / "click_002.ogg", W["his54"] - 0.05, -15, note="54 MEN")

# 5. The American flag goes up: the halyard runs through its block; the flag flutters out at the top
for i in range(5):
    m.place(RPG / "creak1.ogg", W["cochrane2"] - 0.2 + i * 0.26, -21, note="halyard block")
m.place(RPG / "cloth4.ogg", W["flag1"] + 0.05, -14, note="the flag flutters out at the truck")

# 6. The approach: the officer's "hold!"; the giant closes; the slam (along.js SLAM = W.slammed + 0.1); his hat pops
m.place(CROWD, CUT["approach"], -31, fade_in=0.2, fade_out=0.2, length=W["slammed"] - CUT["approach"], note="the Gamo's crew")
m.place(IMPACT / "impactPunch_medium_002.ogg", W["held"] + 0.1, -18, note="the officer's hand up: hold fire")
m.place(m.sfx / "hull-slam.mp3", W["slammed"] + 0.1, -4, align="onset", note="generated: the hulls slam together")
m.place(LIB / "aeva-boing/boing.flac", W["slammed"] + 0.14, -17, note="the officer's hat pops off")
m.place(RPG / "creak3.ogg", W["gamoSide"], -15, note="rigging tangled, timbers groan")

# 7. The broadside (gamodeck.js: gun k fires at W.fired1 + 0.05 + 0.1 k)
m.place(m.sfx / "broadside.mp3", W["fired1"] + 0.05, -2, align="onset", note="generated: the Gamo's broadside")
m.place(IMPACT / "impactPunch_heavy_001.ogg", W["blank"] - 0.05, -10, note="the last guns, point blank")

# 8. Over their heads: the shot tears through the sails (along.js HIT0 = W.balls + 0.02); they duck, look up, grin
m.place(m.sfx / "sail-rip.mp3", W["balls"] + 0.02, -5, align="loudest", note="generated: shot through the sails")
m.place(SWISH / "swish-3.wav", W["balls"] - 0.15, -16, note="the balls whistle over")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["heads"] + 0.05, -20, fade_out=0.3, length=CUT["reveal"] - W["heads"] + 0.1, note="the crew laugh")

# 9. The reveal (reveal.js): the gun tilts to its stop, the far hit; Speedy slides in; the Gamo's shot goes over;
# Speedy's propped gun fires up through her side
m.place(IMPACT / "impactWood_medium_000.ogg", W["far"] - 0.12, -12, note="the gun hits its stop")
m.place(IMPACT / "impactWood_heavy_001.ogg", W["far"], -9, note="far: the shot hits her side")
m.place(SWISH / "swish-5.wav", W["up"] - 0.05, -17, note="Speedy slides in close")
m.place(m.sfx / "small-guns.mp3", W["fired2"] + 0.02, -9, align="onset", length=1.2, fade_out=0.3, note="generated: the Gamo's gun")
m.place(SWISH / "swish-2.wav", W["over2"] - 0.25, -16, note="the ball goes over the deck")
m.place(m.sfx / "small-guns.mp3", W["fired3"] + 0.02, -6, align="onset", length=1.4, fade_out=0.3, note="generated: Speedy's propped gun")
m.place(IMPACT / "impactWood_heavy_003.ogg", W["through"] + 0.02, -8, note="up through the Gamo's side")

# 10. The Spanish mass to board: shouts, running feet; the leader's steam
m.place(CROWD, CUT["massed"] - 0.1, -18, fade_in=0.15, fade_out=0.25, length=CUT["crazier"] - CUT["massed"] + 0.3, note="the Spanish shout")
for i in range(6):
    m.place(STEPS_WOOD[i % 4], CUT["massed"] + 0.05 + i * 0.16, -17, note="running feet")
m.place(GEN / "sfx100v2_air_02.ogg", W["massed"] + 0.05, -16, note="the leader's steam")

# 11. Every man across: running feet to the plank (along.js: boarder i from W.sent - 0.35 + 0.12 i), then up it, off screen
for i in range(8):
    m.place(WOOD[i % 5], W["sent"] + 0.3 + i * 0.22, -16 - (i % 3), note="feet on deck and plank")

# 12. The pirates: a whip across; they come over the rail laughing; the Spanish gasp
m.place(SWISH / "swish-9.wav", CUT["pirates"] - 0.09, -15, note="whip pan to the Gamo's deck")
m.place(LIB / "venn-evil-laugh/eviljest.flac", W["pirates"] - 0.15, -14, fade_out=0.3, length=CUT["doctor"] - W["pirates"] + 0.25, note="a pirate's laugh")
m.place(UI / "drop_003.ogg", W["pirates"] + 0.02, -17, note="the Spanish go pale")

# 13. The doctor alone: a gulp, the wheel creaks under his hand
m.place(UI / "drop_002.ogg", W["behind"] + 0.05, -16, note="the sweat drop")
m.place(RPG / "creak1.ogg", W["wheel"] - 0.05, -14, note="the wheel creaks")

# 14. The flag comes down, hand over hand (gamodeck.js DOWN = W.tore - 0.05 .. W.flag2 + 0.3); the Spanish give up
for i in range(5):
    m.place(RPG / "creak1.ogg", W["tore"] + i * 0.22, -20, note="halyard running")
m.place(RPG / "cloth4.ogg", W["flag2"] + 0.1, -13, note="the flag drops")
m.place(RPG / "dropLeather.ogg", W["stopped"] + 0.05, -15, note="arms lowered")

# 15. The end: the winners cheer; the doctor's salute and the wheel spun on "steered"; a ship's bell on the last word
m.place(CROWD, W["captured"] - 0.2, -20, fade_in=0.2, fade_out=0.15, length=LENGTH - W["captured"] + 0.1, note="the winners cheer")
m.place(RPG / "clothBelt.ogg", W["doctor2"] - 0.1, -16, note="the salute")
for i in range(6):
    m.place(WOOD[(i + 2) % 5], W["steered2"] + 0.03 + 0.1 * i + 0.01 * i * i, -17 - i, note="the wheel spins")
m.place(IMPACT / "impactBell_heavy_002.ogg", W["steered2"] + 0.05, -13, note="the ship's bell on the punchline")
