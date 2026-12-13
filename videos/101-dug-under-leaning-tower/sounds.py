"""Sound for "The Man Who Dug Under the Leaning Tower" (101-dug-under-leaning-tower).
Run: python engine/tools/mix.py 101-dug-under-leaning-tower
The mix follows the Ricks Clips study (research/RicksClips3000/top5.md, section 6): a plucked suspense bed about 17 dB
under the voice from the first frame to the last, up about 4 dB through the night of Black September, down under the
reveal; 3 to 4 effects every 10 s on in-world events and key nouns; an ambience bed per place; dissolves silent.
v2 (2026-12-06): retimed to the v2 narration and the travelling camera; every time is a word (W), a take start (CUT) or
derived from one, as the place files derive their events. A soft whoosh rides each fly-through between takes."""

# Music: Sneaky Adventure (pizzicato and mallets), -17 dB, up to -13 for the night, -20 under the reveal
m.music(
    LIB / "music/bgm-sneaky-adventure.mp3",
    [(0.0, -17), (CUT["night"] - 0.5, -17), (CUT["night"], -14), (W["lean"], -13), (CUT["office"], -15),
     (CUT["worker"], -16), (CUT["drills"], -17), (CUT["cafe"], -19), (CUT["section"], -20), (CUT["reopen"], -17),
     (LENGTH - 0.3, -17), (LENGTH, -40)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Ambience beds, one per place and time
m.place(m.sfx / "piazza-amb.mp3", 0.0, -25, fade_out=0.3, length=CUT["frost"] + 0.2, loop=True, note="generated: piazza by day")
m.place(m.sfx / "night-amb.mp3", CUT["night"], -24, fade_out=0.3, length=CUT["office"] - CUT["night"] + 0.2, loop=True, note="generated: night, crickets, floodlight hum")
m.place(m.sfx / "office-amb.mp3", CUT["office"] - 0.15, -26, fade_in=0.15, fade_out=0.2, length=CUT["drills"] - CUT["office"] + 0.3, loop=True, note="generated: office, ticking clock")
m.place(m.sfx / "piazza-amb.mp3", CUT["drills"] - 0.15, -25, fade_in=0.15, fade_out=0.2, length=CUT["cafe"] - CUT["drills"] + 0.3, loop=True, note="generated: piazza by day")
m.place(m.sfx / "cafe-amb.mp3", CUT["cafe"] - 0.15, -24, fade_in=0.15, fade_out=0.2, length=CUT["section"] - CUT["cafe"] + 0.3, loop=True, note="generated: cafe")
m.place(m.sfx / "piazza-amb.mp3", CUT["reopen"] - 0.15, -25, fade_in=0.15, fade_out=0.3, length=LENGTH - CUT["reopen"] + 0.15, loop=True, note="generated: piazza by day")

# 1. Hook: the drill grinds; the core comes out on "under it"
m.place(m.sfx / "drill-in.mp3", W["under"] - 0.9, -13, fade_in=0.2, fade_out=0.3, length=1.4, note="generated: drill rig")
m.place(m.sfx / "soil-bucket.mp3", W["under"] - 0.05, -9, align="onset", note="generated: soil core out")

# 2. The gate swings shut on "shut"; the tourists groan
m.place(RPG / "creak2.ogg", W["shut"] - 0.4, -15, note="gate swings")
m.place(IMPACT / "impactMetal_heavy_002.ogg", W["shut"] + 0.3, -6, note="gate clangs shut")
m.place(m.sfx / "crowd-groan.mp3", W["shut"] + 0.15, -13, align="onset", note="generated: tourists 'awww'")

# 3. The crane lowers the lead; each pallet lands (piazza.js PALLET_T); "it barely moved"
m.place(m.sfx / "crane-winch.mp3", CUT["lead"] + 0.1, -16, fade_out=0.4, length=2.0, note="generated: crane winch")
for i, at in enumerate((W["stacked"], W["stacked"] + 0.55, W["stacked"] + 1.1, W["lead"] - 0.2, W["lead"] + 0.35, W["high"] + 0.25)):
    m.place(IMPACT / f"impactMetal_medium_00{i % 5}.ogg", at, -10 if i < 5 else -7, note="pallet of lead lands")
m.place(UI / "tick_002.ogg", W["barely"] + 0.05, -13, note="the needle barely twitches")

# 4. Liquid nitrogen hisses into the pipes
m.place(m.sfx / "nitrogen-hiss.mp3", W["froze"] - 0.2, -8, fade_out=0.6, length=3.0, note="generated: nitrogen hiss")

# 5. Black September night: the tower groans; the cup rattles; the needle swings into the red
m.place(m.sfx / "tower-groan.mp3", W["night"] + 0.8, -4, fade_out=0.5, length=2.6, note="generated: the tower groans")
m.place(GEN / "sfx100v2_metal_03.ogg", W["lean"] - 0.1, -16, note="cup rattles on the table")
m.place(UI / "drop_002.ogg", W["further"] + 0.05, -12, note="needle hits the red")

# 6. The board; more lead, thrown on in a hurry (piazza.js MORE_T)
m.place(RPG / "bookPlace2.ogg", W["black"] - 0.05, -10, note="BLACK SEPTEMBER board")

# 7-8. The office: the drawing slides across the desk; the worker's shock is the voice
m.place(LIB / "owlish-home-202/Paper & Stationery/Stationery_03.wav", W["pushed"] - 0.15, -10, note="drawing slides across the desk")
m.place(GEN / "sfx100v2_wood_hit_01.ogg", W["take"] + 0.05, -13, note="finger taps the drawing")
m.place(SWISH / "swish-3.wav", CUT["worker"] - 0.06, -19, note="quick cut to the worker")

# 9. The drills: the tube slides in, the core into the bucket, the tower creaks as it stands up
m.place(m.sfx / "drill-in.mp3", W["slid"] - 0.1, -9, fade_out=0.4, length=2.6, note="generated: drill slides in")
m.place(m.sfx / "soil-bucket.mp3", W["bucket"] - 0.05, -6, align="onset", note="generated: soil into the bucket")
m.place(m.sfx / "tower-groan.mp3", W["slowly"], -11, fade_in=0.3, fade_out=0.6, length=2.2, note="generated: the tower eases back")

# 10. The gate opens; the tourists cheer
m.place(RPG / "creak1.ogg", W["opened"] - 0.45, -14, note="gate swings open")
m.place(m.sfx / "crowd-cheer.mp3", W["opened"] + 0.1, -11, align="onset", note="generated: tourists cheer")

# 11. The cafe: the saw on the long leg, the table sits level
m.place(m.sfx / "saw-strokes.mp3", W["trim"] - 0.25, -3, note="generated: saw strokes")
m.place(GEN / "sfx100v2_wood_hit_02.ogg", W["long"] + 0.2, -11, note="table settles level")

# 12. The cut-away: the soft clay glows; the tubes draw soil; the tower settles back
m.place(UI / "drop_003.ogg", W["soft"], -14, note="SOFT CLAY glows")
m.place(m.sfx / "drill-in.mp3", W["lowered"] - 0.6, -13, fade_out=0.3, length=1.2, note="generated: tubes go in")
m.place(m.sfx / "tower-groan.mp3", W["north"] + 0.2, -12, fade_in=0.2, fade_out=0.4, length=1.6, note="generated: the model settles")

# 14. The punchline: the clerk snores; a tumbleweed rolls past
m.place(m.sfx / "snore.mp3", CUT["straight"] + 0.05, -11, fade_out=0.3, length=LENGTH - CUT["straight"] - 0.1, loop=True, note="generated: sleeping clerk")
m.place(SWISH / "swish-6.wav", CUT["straight"] + 1.6, -22, note="tumbleweed rolls past")
m.place(SWISH / "swish-1.wav", CUT["still"] + 0.05, -20, note="the camera flies across the square to the posing tourists")
m.place(SWISH / "swish-1.wav", CUT["straight"] + 0.05, -20, note="the camera flies on to the ticket booth")
