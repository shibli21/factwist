"""Sound for "The Second-Hand Uniform That Captured a Town" (102-uniform-captured-a-town), script v2.
Run: python engine/tools/mix.py 102-uniform-captured-a-town --wav-only   (the full render runs it without --wav-only)
The mix follows the Ricks Clips study (research/RicksClips3000/top5.md, section 6): a pizzicato suspense bed about 17 dB
under the voice from the first frame to the last, up about 3 dB through the capture of the town hall (the escalation),
down under the reveal; 3 to 4 effects every 10 s on in-world events and key nouns; an ambience bed per place; dissolves
silent, a swish on the one whip. Event times come from W and CUT, or from the place files (named beside each line).
Library sounds first; four effects the library lacks were generated (audio/sfx/, listed in audio/CREDITS.md)."""

# Music: Sneaky Snitch (pizzicato and woodwinds), -17 dB; up to -14 for the capture; -20 under the reveal
m.music(
    LIB / "music/bgm-sneaky-snitch.mp3",
    [(0.0, -17), (CUT["sealed"] - 0.3, -17), (CUT["sealed"] + 0.3, -15), (W["warrant"], -14), (CUT["post"], -14),
     (CUT["treasury"], -15), (CUT["train"], -15), (CUT["reveal"] - 0.2, -16), (CUT["reveal"] + 0.6, -20),
     (W["badge2"], -20), (CUT["cell2"] + 0.4, -17), (LENGTH - 0.3, -17), (LENGTH, -40)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Ambience beds, one per place visit
def bed(path, a, b, gain, note):
    m.place(path, a - 0.15, gain, fade_in=0.15, fade_out=0.2, length=b - a + 0.3, loop=True, note=note)
room = GEN / "sfx100v2_loop_ambient_01.ogg"
bed(room, CUT["hook"] + 0.15, CUT["cell"], -30, "mayor's office room tone")
bed(room, CUT["phone"], CUT["police"], -30, "mayor's office room tone")
bed(room, CUT["police"], CUT["shop"], -30, "office room tone")
bed(room, CUT["mayor"], CUT["post"], -30, "mayor's office room tone")
for a, b in ((CUT["sealed"], CUT["mayor"]), (CUT["guard"], CUT["train"]), (CUT["final"], LENGTH - 0.15)):
    bed(OUTSIDE, a, b, -24, "town square air")
    bed(BIRDS, a, b, -30, "birds on the square")
bed(OUTSIDE, CUT["street"], CUT["cafe"], -23, "street air")
bed(OUTSIDE, CUT["cafe"], CUT["sealed"], -25, "station air")
bed(LIB / "starninjas-crowd/crowd_shouting_0.ogg", CUT["cafe"], CUT["sealed"], -34, "station crowd, far")
for i in range(int((CUT["shop"] - CUT["police"]) / 0.5)):  # the police clock ticks
    m.place(UI / "tick_002.ogg", CUT["police"] + 0.1 + i * 0.5, -24, note="wall clock")

# 1. The hook: the guards stamp to attention as he roars; the price tag swings (mayor.js: kicks at -0.5 and "but")
m.place(IMPACT / "footstep_concrete_002.ogg", 0.05, -12, note="the guards stamp to attention")
m.place(RPG / "cloth2.ogg", W["hookBut"] - 0.05, -14, note="the captain stiffens")
m.place(UI / "tick_004.ogg", W["isnt"], -14, note="the price tag swings")
m.place(SWISH / "swish-2.wav", W["captainNot"] - 0.5, -21, note="the crash in to the tag (inside the flight)")

# 2. The cell: the hammer taps a heel (cell.js: hammer at 2.4, 3 hits at 2.2 a second)
for k in range(3):
    m.place(IMPACT / f"impactWood_heavy_00{k}.ogg", 2.4 + 0.3 + k / 2.2, -14, note="cobbler's hammer")

# 3. The threat: the BERLIN telephone rings (mayor.js: it rattles from "phone" to "finished"); a gulp on "finished"
m.place(m.sfx / "phone-ring.mp3", W["phone"] - 0.06, -3, note="generated: old telephone bell")
m.place(m.sfx / "phone-ring.mp3", W["phone"] + 0.85, -4, note="generated: old telephone bell")
m.place(UI / "drop_002.ogg", W["finished"] - 0.05, -15, note="the sweat drop")

# 4. The police registry: EXPELLED on "out", then a stamp on each "no"; the cap pops off on "out"
for w, g in (("out", -3), ("address", -6), ("job1", -6), ("papers1", -6)):
    m.place(IMPACT / "impactWood_heavy_004.ogg", W[w], g, note="rubber stamp")
m.place(LIB / "aeva-boing/boing.flac", W["out"] + 0.02, -15, note="the cap pops off")

# 5. The shop: the door bell, the curtain swings open, a hanger rattles
m.place(m.sfx / "shop-bell.mp3", W["shopping"] - 0.12, -10, note="generated: shop door bell")
m.place(RPG / "cloth1.ogg", W["pieced"] - 0.2, -11, note="the curtain swings open")
m.place(GEN / "sfx100v2_metal_03.ogg", W["dealers"] - 0.1, -20, note="hangers on the rail")

# 6. The street: the patrol marches and halts; the salute on "top"; they march off after him
m.place(m.sfx / "march-halt.mp3", W["soldiers"] + 0.1 - 3.0, -12, fade_in=0.4, fade_out=0.3, note="generated: patrol marching, halt")
m.place(IMPACT / "footstep_concrete_002.ogg", W["top"] + 0.1, -9, note="heels clicked for the salute")
m.place(RPG / "clothBelt.ogg", W["top"] + 0.08, -15, note="the salute")
for k in range(3):
    m.place(IMPACT / f"footstep_concrete_00{k}.ogg", W["followed"] - 0.1 + k * 0.42, -14, note="they march after him")

# 7. The station cafe: four marks land (station.js: from W.paid + 0.1 to W.mark + 0.1), lunch
for k in range(4):
    m.place(IMPACT / f"impactMetal_light_00{k}.ogg", W["paid"] + 0.1 + k * (W["mark"] + 0.1 - W["paid"]) / 3, -14, note="a coin on the table")
m.place(RPG / "handleCoins.ogg", W["mark"] + 0.05, -14, note="coins")
m.place(IMPACT / "impactPlate_light_002.ogg", W["lunch"] - 0.05, -12, note="plates")

# 8. Sealed: the bayonets swing across the doors (townhall.js: main door on "sealed", side door on "town hall")
m.place(RPG / "drawKnife1.ogg", W["sealed"] - 0.2, -8, note="bayonets crossed, main door")
m.place(IMPACT / "impactMetal_light_003.ogg", W["sealed"], -10, note="the blades clack")
m.place(RPG / "drawKnife2.ogg", W["townhall"] - 0.2, -13, note="bayonets crossed, side door")

# 9. The mayor: his angry thump on "warrant"; the bayonets glint; he goes pale
m.place(IMPACT / "impactPunch_medium_001.ogg", W["warrant"] - 0.05, -14, note="the mayor's angry jolt")
m.place(UI / "glass_004.ogg", W["bayonets"] - 0.05, -14, note="bayonet tips glint")
m.place(UI / "drop_002.ogg", W["authority"] - 0.1, -16, note="the mayor goes pale")

# 10. The exchange: six plugs yanked (post.js: from W.blocked, 0.12 s apart), the card flips down
for k in range(6):
    m.place(UI / f"click_00{(k % 4) + 1}.ogg", W["blocked"] + 0.12 + k * 0.12, -9, note="a plug yanked")
m.place(RPG / "bookFlip2.ogg", W["hour"] - 0.25, -9, note="the 1 HOUR card flips down")
m.place(IMPACT / "impactPlank_medium_001.ogg", W["hour"] + 0.03, -12, note="the card lands")

# 11. The treasury: the cash box slides, the pad slaps down, two taps, the RECEIVED stamp
m.place(GEN / "sfx100v2_items_01.ogg", W["handed"], -14, note="the cash box slides over")
m.place(RPG / "handleCoins2.ogg", W["cash"] - 0.05, -13, note="coins in the box")
m.place(RPG / "bookPlace1.ogg", W["receipt"] - 0.05, -7, note="the receipt pad slapped down")
for d in (0.55, 0.85):
    m.place(IMPACT / "impactSoft_medium_001.ogg", W["receipt"] + d, -16, note="a finger taps the pad")
m.place(IMPACT / "impactWood_heavy_002.ogg", W["name"], -6, note="RECEIVED stamped")

# 12-13. Under guard to the TO BERLIN cab (its horse stamps off screen); a whip to the train, its whistle
m.place(m.sfx / "march-halt.mp3", CUT["guard"] - 0.6, -16, fade_in=0.4, fade_out=0.4, length=2.2, note="generated: the escort's boots")
m.place(LIB / "horse-trotting/Trot.ogg", CUT["guard"] + 0.3, -20, fade_in=0.3, fade_out=0.4, length=1.6, note="the cab horse stamps")
m.place(SWISH / "swish-7.wav", CUT["train"] - 0.09, -15, note="whip pan to the train")
m.place(m.sfx / "train-whistle.mp3", CUT["train"] + 0.05, -10, fade_out=0.3, length=CUT["reveal"] - CUT["train"] + 0.25, note="generated: steam whistle")

# 14. The reveal: heels clicked as the ring salutes on "officer"; the man slips out; a ting on the empty badge
for k in range(4):
    m.place(IMPACT / f"footstep_concrete_00{k}.ogg", W["officer"] - 0.12 + k * 0.05, -13, note="soldiers' heels")
m.place(RPG / "clothBelt2.ogg", W["officer"] + 0.15, -14, note="the mayor's and treasurer's salutes")
m.place(RPG / "cloth3.ogg", W["looked"] - 0.15, -11, note="he slips out of the uniform")
m.place(UI / "drop_001.ogg", W["man"] - 0.05, -17, note="the man's '!'")
m.place(UI / "glass_001.ogg", W["badge2"], -11, note="a ting on the empty badge circle")

# 15. The cell again: the hammer, then the barred door bangs shut on "in" (cell.js SHUT ends at W.in)
for t in (51.8, 52.3):
    m.place(IMPACT / "impactWood_heavy_001.ogg", t, -17, note="cobbler's hammer")
m.place(IMPACT / "impactMetal_heavy_001.ogg", W["in"], -3, note="the barred door bangs shut")
m.place(RPG / "metalLatch.ogg", W["in"] + 0.15, -10, note="the lock")

# 16. The end: a hard cut to the doorway; one bell stroke under "did"
m.place(IMPACT / "impactBell_heavy_004.ogg", W["did"], -14, note="a bell stroke on the punchline")
