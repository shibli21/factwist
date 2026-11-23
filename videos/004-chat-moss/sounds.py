"""Sound for "The Railway That Floats on a Swamp" (004-chat-moss).
Run: python videos/004-chat-moss/sounds.py
Edit the lines below to adjust timing or levels and rerun without re-rendering video."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, STEPS_WOOD, WATER, Mix  # noqa: E402

LENGTH = 63.90  # 1917 frames / 30 fps
m = Mix(__file__, length=LENGTH)
GEN = LIB / "rubberduck-general-100-2"
RPG = LIB / "kenney-rpg"

# Music: suspense bed rising through the bog crisis to Rocket's crossing, low under cutaway reveal, gone before last line
m.music(
    LIB / "music/bgm-decisions.mp3",
    [
        (0.0, -60),
        (0.4, -23),
        (15.4, -22),
        (27.2, -19),
        (37.8, -16),
        (43.8, -17),
        (45.2, -24),
        (58.2, -24),
        (59.6, -60),
        (LENGTH, -60),
    ],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Outdoor bog beds: shots 1-3 (0..15.44), shots 5b-8 (25.43..44.60), shot 12 (59.40..63.90)
m.place(LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg", 0.0, -28, fade_in=0.4, fade_out=0.4, length=15.4, loop=True, note="bog wind bed 1")
m.place(LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg", 25.43, -28, fade_in=0.4, fade_out=0.4, length=19.2, loop=True, note="bog wind bed 2")
m.place(LIB / "isaiah-birds/birds-isaiah658_0.ogg", 38.01, -27, fade_in=0.5, fade_out=0.5, length=6.6, loop=True, note="Jan 1830 morning birds")
m.place(LIB / "isaiah-birds/birds-isaiah658_0.ogg", 59.40, -27, fade_in=0.4, fade_out=0.6, length=4.5, loop=True, note="modern countryside birds")

# Shot 1 (0.00-3.31): boot squelching into soft bog on "too soft" (1.52 s)
m.place(WATER / "slime_01.ogg", 1.55, -10, note="boot squelches into bog")
m.place(WATER / "splash_02.ogg", 2.05, -13, note="wet peat splash")

# Shot 2 (3.31-9.24): surveyor map unfurl / ruler slide (6.18-8.52 s)
m.place(RPG / "bookFlip1.ogg", 4.10, -14, note="route map rustle")
m.place(IMPACT / "impactWood_light_000.ogg" if (IMPACT / "impactWood_light_000.ogg").exists() else IMPACT / "impactPlank_medium_000.ogg", 8.52, -13, note="straightedge tap on Chat Moss")

# Shot 3 (9.24-15.44): plank steps, surveyor slips off plank into deep peat (13.72 s)
m.place(STEPS_WOOD[0], 11.4, -18, note="step on narrow plank")
m.place(STEPS_WOOD[1], 12.1, -18, note="step on narrow plank")
m.place(RPG / "creak1.ogg", 13.55, -11, note="plank creaks")
m.place(WATER / "splash_04.ogg", 13.80, -7, note="surveyor splashes into bog")
m.place(WATER / "slime_03.ogg", 14.35, -9, note="deep mud squelch")

# Shots 4-5a (15.44-25.43): Parliament room — scroll wave & chalkboard tap
m.place(RPG / "bookFlip2.ogg", 17.42, -13, note="Giles waves rolled chart")
m.place(IMPACT / "impactPlank_medium_001.ogg", 23.50, -10, note="tap on £270,000 chalkboard")

# Shot 5b (25.43-27.26): wooden patten steps on planks
m.place(STEPS_WOOD[2], 26.15, -14, note="Stephenson steps forward")
m.place(STEPS_WOOD[3], 26.65, -15, note="patten board step")

# Shot 6 (27.26-32.95): tipper wagons dumping earth mounds that sink into wet bog
m.place(RPG / "creak2.ogg", 28.25, -11, note="wagon 1 tilts")
m.place(WATER / "splash_01.ogg", 28.65, -8, note="earth heap splashes into bog")
m.place(WATER / "slime_02.ogg", 29.10, -10, note="earth sinks out of sight")
m.place(RPG / "creak3.ogg", 30.25, -11, note="wagon 2 tilts")
m.place(WATER / "splash_03.ogg", 30.65, -8, note="second earth heap splashes")
m.place(WATER / "slime_04.ogg", 31.15, -10, note="bog swallows earth")

# Shot 7 (32.95-38.01): board meeting footsteps on bog planks
m.place(STEPS_WOOD[0], 33.8, -16, note="directors on planks")
m.place(STEPS_WOOD[1], 36.2, -14, note="Stephenson steps forward")

# Shot 8 (38.01-44.60): Jan 1830 — Rocket steam locomotive rolls smoothly across + cheering onlookers
m.place(m.sfx / "rocket-steam.mp3", 37.9, -11, fade_in=0.3, fade_out=0.6, length=6.4, note="generated: 1830 Rocket steam chugging & whistle")
m.place(LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav", 41.2, -19, fade_in=0.4, fade_out=0.7, length=3.2, note="onlookers cheering")

# Shot 9 (44.60-49.95): Reveal 1 — tar barrels drop into side drainage ditches + water drains
for i, at in enumerate((48.10, 48.45, 48.80, 49.10)):
    m.place(IMPACT / f"impactWood_heavy_00{i % 4}.ogg", at, -10, note="tar barrel drops into ditch")
m.place(WATER / "loop_water_02.ogg", 49.0, -20, fade_in=0.25, fade_out=0.3, length=1.1, loop=True, note="water draining through tar barrels")

# Shot 10 (49.95-54.80): Reveal 2 — layered floating raft builds on each material word
m.place(IMPACT / "impactSoft_heavy_000.ogg", 51.04, -10, note="heather mat lands")
m.place(IMPACT / "impactPlank_medium_002.ogg", 51.45, -10, note="branches bundle lands")
m.place(IMPACT / "impactWood_heavy_001.ogg", 52.00, -8, note="woven wooden hurdles lock in")
m.place(GEN / "sfx100v2_stones_01.ogg", 53.04, -10, note="gravel ballast pours")
m.place(IMPACT / "impactWood_heavy_002.ogg", 53.58, -9, note="wooden sleepers drop")
m.place(IMPACT / "impactMetal_heavy_000.ogg", 54.14, -9, note="iron rails bolt down")

# Shot 11 (54.80-59.40): Reveal 3 — snowshoe narrow weight plunges vs wide raft settles gently
m.place(WATER / "splash_02.ogg", 55.55, -9, note="narrow weight plunges into peat")
m.place(WATER / "slime_01.ogg", 55.90, -11, note="narrow weight sinks deep")
m.place(IMPACT / "impactSoft_heavy_001.ogg", 56.25, -10, note="wide raft settles buoyantly")

# Shot 12 (59.40-63.90): Modern train glides smoothly across Chat Moss (+2 dB compensates for quiet source peak 0.06)
m.place(m.sfx / "modern-train.mp3", 59.5, 2.0, fade_in=0.4, fade_out=0.8, length=4.3, note="generated: modern electric passenger train glide")

m.finish()
