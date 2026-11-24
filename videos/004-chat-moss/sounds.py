"""Sound for "The Railway That Floats on a Swamp" (004-chat-moss).
Run: python videos/004-chat-moss/sounds.py
Edit the lines below to adjust timing or levels and rerun without re-rendering video."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, STEPS_WOOD, WATER, Mix  # noqa: E402

LENGTH = 73.22  # 2197 frames / 30 fps
m = Mix(__file__, length=LENGTH)
GEN = LIB / "rubberduck-general-100-2"
RPG = LIB / "kenney-rpg"

# Music: subtle suspense bed under the WHOLE video (never silent), rising to Rocket's crossing, low under the reveal, fading only in the last second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [
        (0.00, -40),
        (0.31, -24),
        (17.23, -23),
        (30.76, -20),
        (42.80, -17),
        (49.81, -18),
        (51.18, -24),
        (68.34, -24),
        (72.14, -25),
        (73.22, -60),
    ],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Outdoor bog beds: shots 1-3 (0..15.44), shots 5b-8 (25.43..44.60), shot 12 (59.40..63.90)
m.place(LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg", 0.00, -28, fade_in=0.4, fade_out=0.4, length=17.23, loop=True, note="bog wind bed 1")
m.place(LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg", 28.73, -28, fade_in=0.4, fade_out=0.4, length=21.95, loop=True, note="bog wind bed 2")
m.place(LIB / "isaiah-birds/birds-isaiah658_0.ogg", 42.91, -27, fade_in=0.5, fade_out=0.5, length=7.75, loop=True, note="Jan 1830 morning birds")
m.place(LIB / "isaiah-birds/birds-isaiah658_0.ogg", 68.54, -27, fade_in=0.4, fade_out=0.6, length=4.68, loop=True, note="modern countryside birds")

# Shot 1 (0.00-3.31): boot squelching into soft bog on "too soft" (1.52 s)
m.place(WATER / "slime_01.ogg", 1.76, -10, note="boot squelches into bog")
m.place(WATER / "splash_02.ogg", 2.44, -13, note="wet peat splash")

# Shot 2 (3.31-9.24): surveyor map unfurl / ruler slide (6.18-8.52 s)
m.place(RPG / "bookFlip1.ogg", 4.41, -14, note="route map rustle")
m.place(IMPACT / "impactWood_light_000.ogg" if (IMPACT / "impactWood_light_000.ogg").exists() else IMPACT / "impactPlank_medium_000.ogg", 9.74, -13, note="straightedge tap on Chat Moss")

# Shot 3 (9.24-15.44): plank steps, surveyor slips off plank into deep peat (13.72 s)
m.place(STEPS_WOOD[0], 12.95, -18, note="step on narrow plank")
m.place(STEPS_WOOD[1], 13.64, -18, note="step on narrow plank")
m.place(RPG / "creak1.ogg", 15.04, -11, note="plank creaks")
m.place(WATER / "splash_04.ogg", 15.33, -7, note="surveyor splashes into bog")
m.place(WATER / "slime_03.ogg", 16.09, -9, note="deep mud squelch")

# Shots 4-5a (15.44-25.43): Parliament room — scroll wave & chalkboard tap
m.place(RPG / "bookFlip2.ogg", 19.66, -13, note="Giles waves rolled chart")
m.place(IMPACT / "impactPlank_medium_001.ogg", 26.68, -10, note="tap on £270,000 chalkboard")

# Shot 5b (25.43-27.26): wooden patten steps on planks
m.place(STEPS_WOOD[2], 29.67, -14, note="Stephenson steps forward")
m.place(STEPS_WOOD[3], 30.15, -15, note="patten board step")

# Shot 6 (27.26-32.95): tipper wagons dumping earth mounds that sink into wet bog
m.place(RPG / "creak2.ogg", 31.66, -11, note="wagon 1 tilts")
m.place(WATER / "splash_01.ogg", 32.27, -8, note="earth heap splashes into bog")
m.place(WATER / "slime_02.ogg", 32.76, -10, note="earth sinks out of sight")
m.place(RPG / "creak3.ogg", 33.91, -11, note="wagon 2 tilts")
m.place(WATER / "splash_03.ogg", 34.38, -8, note="second earth heap splashes")
m.place(WATER / "slime_04.ogg", 35.10, -10, note="bog swallows earth")

# Shot 7 (32.95-38.01): board meeting footsteps on bog planks
m.place(STEPS_WOOD[0], 37.64, -16, note="directors on planks")
m.place(STEPS_WOOD[1], 40.78, -14, note="Stephenson steps forward")

# Shot 8 (38.01-44.60): Jan 1830 — Rocket steam locomotive rolls smoothly across + cheering onlookers
m.place(m.sfx / "rocket-steam.mp3", 42.86, -11, fade_in=0.3, fade_out=0.6, length=7.57, note="generated: 1830 Rocket steam chugging & whistle")
m.place(LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav", 46.72, -19, fade_in=0.4, fade_out=0.7, length=3.78, note="onlookers cheering")

# Shot 9 (44.60-49.95): Reveal 1 — tar barrels drop into side drainage ditches + water drains
for i, at in enumerate((54.22, 54.73, 55.16, 55.61)):
    m.place(IMPACT / f"impactWood_heavy_00{i % 4}.ogg", at, -10, note="tar barrel drops into ditch")
m.place(WATER / "loop_water_02.ogg", 55.47, -20, fade_in=0.25, fade_out=0.3, length=1.05, loop=True, note="water draining through tar barrels")

# Shot 10 (49.95-54.80): Reveal 2 — layered floating raft builds on each material word
m.place(IMPACT / "impactSoft_heavy_000.ogg", 58.02, -10, note="heather mat lands")
m.place(IMPACT / "impactPlank_medium_002.ogg", 58.70, -10, note="branches bundle lands")
m.place(IMPACT / "impactWood_heavy_001.ogg", 59.48, -8, note="woven wooden hurdles lock in")
m.place(GEN / "sfx100v2_stones_01.ogg", 60.86, -10, note="gravel ballast pours")
m.place(IMPACT / "impactWood_heavy_002.ogg", 61.67, -9, note="wooden sleepers drop")
m.place(IMPACT / "impactMetal_heavy_000.ogg", 62.44, -9, note="iron rails bolt down")

# Shot 11 (54.80-59.40): Reveal 3 — snowshoe narrow weight plunges vs wide raft settles gently
m.place(WATER / "splash_02.ogg", 63.89, -9, note="narrow weight plunges into peat")
m.place(WATER / "slime_01.ogg", 64.24, -11, note="narrow weight sinks deep")
m.place(IMPACT / "impactSoft_heavy_001.ogg", 64.58, -10, note="wide raft settles buoyantly")

# Shot 12 (59.40-63.90): Modern train glides smoothly across Chat Moss (+2 dB compensates for quiet source peak 0.06)
m.place(m.sfx / "modern-train.mp3", 68.63, 2.0, fade_in=0.4, fade_out=0.8, length=4.54, note="generated: modern electric passenger train glide")

m.finish()
