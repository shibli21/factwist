"""Sound for "The Bullet Holes That Weren't There", Glossy Toy version (005-missing-bullet-holes-v2).
Run: python videos/005-missing-bullet-holes-v2/sounds.py
Same narration, music and sound effects as 005; times follow the v2 shots (timing.js CUT) where the staging moved.
Edit the lines below to adjust timing or levels and rerun; the picture is not rendered again."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, STEPS_WOOD, Mix  # noqa: E402

LENGTH = 66.5  # 1995 frames / 30 fps
m = Mix(__file__, length=LENGTH)
GEN = LIB / "rubberduck-general-100-2"
RPG = LIB / "kenney-rpg"
UI = LIB / "kenney-interface"
SWISH = LIB / "artisticdude-swishes"
BIRDS = LIB / "isaiah-birds/birds-isaiah658_0.ogg"

# Music: a subtle suspense bed under the whole video, rising to the planes that never came back,
# low again under the reveal, fading only in the last second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (17.0, -23), (35.9, -21), (41.5, -17), (43.9, -18), (45.2, -24), (61.6, -23), (65.5, -24), (66.5, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: airfield birds (shots 1-2, 4-7, 18); bomber drone in the two sky passages
m.place(BIRDS, 0.00, -27, fade_in=0.3, fade_out=0.3, length=4.68, loop=True, note="airfield birds")
m.place(BIRDS, 9.02, -27, fade_in=0.3, fade_out=0.4, length=10.99, loop=True, note="airfield birds")
m.place(BIRDS, 61.62, -28, fade_in=0.3, fade_out=0.6, length=4.88, loop=True, note="airfield birds")
m.place(m.sfx / "bomber-drone.mp3", 4.68, -17, fade_in=0.25, fade_out=0.35, length=4.34, note="generated: bomber formation drone, sky A")
m.place(m.sfx / "bomber-drone.mp3", 35.91, -19, fade_in=0.25, fade_out=0.4, length=8.0, note="generated: bomber formation drone, sky B")

# Whip pans where the place changes (the white flashes are left silent)
for i, at in enumerate((9.02, 32.02, 35.91)):
    m.place(SWISH / f"swish-{(9, 7, 4)[i]}.wav", at - 0.09, -15, note="whip pan")

# Shot 1 (0.00-2.45): pencil ticks as Wald counts holes
m.place(UI / "tick_002.ogg", 0.45, -13, note="pencil tick")
m.place(UI / "tick_002.ogg", 0.95, -13, note="pencil tick")
m.place(UI / "tick_004.ogg", 1.45, -13, note="pencil tick")

# Shot 3 (4.68-9.02): flak. The generated clip is ONE burst (measured), so it is placed once per puff on screen
for at, gain in ((5.35, -9), (5.95, -11), (6.50, -11), (6.96, -6), (7.75, -12), (8.30, -12)):
    m.place(m.sfx / "flak-bursts.mp3", at, gain, length=1.2, fade_out=0.4, align="onset", note="generated: flak burst")
m.place(m.sfx / "plane-going-down.mp3", 7.10, 2, fade_out=0.5, length=1.9, note="generated: hit plane dives away (quiet source, peak 0.35)")

# Shot 4 (9.02-11.97): steel plates hammered on, the needle swings, the tail drops
for i, at in enumerate((9.38, 9.63, 9.88, 10.13, 10.28, 10.43, 10.53)):
    m.place(IMPACT / f"impactMetal_heavy_00{i % 5}.ogg", at, -11, note="armour plate hammered on")
m.place(GEN / "sfx100v2_metal_hit_01.ogg", 10.40, -8, note="scale groans: too heavy")
m.place(UI / "drop_002.ogg", 10.48, -13, note="TOO HEAVY label")
m.place(IMPACT / "impactPunch_heavy_000.ogg", 10.78, -8, note="tail sags onto the weighbridge")

# Shots 5-6 (11.97-17.00): holes counted onto the chart
for i in range(12):
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_002.ogg"), 12.66 + i * 0.31, -16, note="dot marked on the chart")

# Shot 7 (17.00-20.01): steel cut-outs slapped over the clusters
for at in (18.41, 18.68, 19.36):
    m.place(IMPACT / "impactMetal_heavy_001.ogg", at, -8, note="steel slapped on the chart")
m.place(UI / "drop_003.ogg", 19.52, -13, note="ARMOUR HERE label")

# Shots 8-11 (20.01-35.91): the office
m.place(RPG / "bookFlip3.ogg", 20.6, -17, note="paper on the desk")
m.place(IMPACT / "impactPunch_heavy_001.ogg", 27.26, -5, note="RESTRICTED stamp slams down")
m.place(RPG / "bookPlace2.ogg", 27.28, -10, note="stamp on paper")
m.place(RPG / "bookFlip2.ogg", 29.82, -10, note="page snatched")
m.place(RPG / "bookFlip1.ogg", 30.84, -9, note="page snatched on 'snatched'")
m.place(GEN / "sfx100v2_wood_hit_01.ogg", 32.96, -12, note="tap on the clean engines")
m.place(GEN / "sfx100v2_wood_hit_02.ogg", 33.32, -13, note="tap on the clean engines")

# Shots 12-13 (35.91-43.91): bullets land evenly; two planes burn and fall
m.place(m.sfx / "bullet-hits.mp3", 36.16, -10, fade_out=0.2, length=2.2, note="generated: bullets striking metal")
m.place(m.sfx / "bullet-hits.mp3", 37.55, -11, fade_in=0.1, fade_out=0.3, length=1.3, note="generated: bullets striking metal (tail)")
m.place(LIB / "antum-fire/fire-1.wav", 41.85, -12, fade_in=0.15, fade_out=0.5, length=2.0, note="engines burning")
m.place(m.sfx / "plane-going-down.mp3", 42.05, 3, fade_out=0.4, length=1.8, note="generated: first engine-hit plane falls")
m.place(m.sfx / "plane-going-down.mp3", 42.35, 1, fade_out=0.3, length=1.5, note="generated: second engine-hit plane falls")

# Shots 14-16 (43.91-57.46): the reveal
m.place(UI / "drop_001.ogg", 44.64, -15, note="WALD'S EXAMPLE label")
m.place(IMPACT / "impactPlank_medium_000.ogg", 46.32, -9, note="78 HITS lands")
m.place(IMPACT / "impactPlank_medium_003.ogg", 48.42, -9, note="39 HITS lands")
m.place(GEN / "sfx100v2_hit_03.ogg", 53.04, -9, note="one toy plane in twenty goes down")
m.place(UI / "drop_002.ogg", 53.54, -13, note="1 IN 20")
for i in range(4):
    m.place(GEN / "sfx100v2_hit_03.ogg", 56.38 + i * 0.1, -9, note="four toy planes in ten go down")
m.place(UI / "drop_004.ogg", 56.76, -13, note="NEARLY 4 IN 10")

# Shots 17-18 (57.46-66.50): the memo, then the bomber lands (touchdown is about 0.9 s into the generated clip)
m.place(RPG / "bookPlace1.ogg", 57.75, -14, note="memo on the desk")
m.place(UI / "drop_003.ogg", 60.86, -14, note="rings on the model's engines")
m.place(m.sfx / "bomber-landing.mp3", 62.40, -9, fade_in=0.3, fade_out=0.9, length=4.1, note="generated: bomber lands, engines wind down")

m.finish()
