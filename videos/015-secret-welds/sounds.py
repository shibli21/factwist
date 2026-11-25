"""Sound for "Why Welders Fixed a Skyscraper at Night" (015-secret-welds).
Run: python videos/015-secret-welds/sounds.py
Library sounds only (no generated effects: the ElevenLabs account had no credits left)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, Mix  # noqa: E402

LENGTH = 1989 / 30
m = Mix(__file__, length=LENGTH)
UI = LIB / "kenney-interface"
RPG = LIB / "kenney-rpg"
GEN = LIB / "rubberduck-general-100-2"
SWISH = LIB / "artisticdude-swishes"
FIRE = LIB / "antum-fire/fire-1.wav"
TRAFFIC = GEN / "sfx100v2_loop_highway.ogg"
RAIN = LIB / "ylmir-rain/1.ogg"

# Music: always there; rises to the hurricane, low under the reveal, fades in the last second
m.music(LIB / "music/bgm-decisions.mp3",
        [(0.00, -40), (0.30, -24), (28.6, -23), (33.4, -21), (36.8, -18), (38.0, -17), (44.6, -17), (46.2, -21), (47.2, -24),
         (LENGTH - 1.0, -24), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Shot 1: the night office floor; two welders walk to the plywood box, the arc strikes
m.place(LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav", 0, -28, fade_in=0.3, fade_out=0.4, length=7.0,
        note="empty office hum")
for i, at in enumerate([0.45, 0.95, 1.45, 1.95, 2.45, 2.95, 3.45, 3.95, 4.45]):
    m.place(IMPACT / f"footstep_carpet_00{(0, 1, 3)[i % 3]}.ogg", at, -17, note="welders walk in")
m.place(GEN / "sfx100v2_switch_01.ogg", 3.20, -9, note="the arc strikes")
m.place(FIRE, 3.30, -13, fade_in=0.1, fade_out=0.3, length=3.7, loop=True, note="welding crackle behind the box")
# Cut 1 -> 2 (push)
m.place(GEN / "sfx100v2_air_03.ogg", 6.90, -11, note="push to the street")

# Shots 2-3: the street in 1978
m.place(TRAFFIC, 7.0, -27, fade_in=0.3, fade_out=0.5, length=11.0, note="city traffic")
m.place(RPG / "cloth1.ogg", 7.66, -10, note="banner NEW YORK 1978 unrolls")
m.place(IMPACT / "impactPlank_medium_002.ogg", 16.10, -11, note="sign ST PETER'S CHURCH")
m.place(IMPACT / "impactBell_heavy_001.ogg", 16.16, -17, length=1.4, fade_out=0.8, note="church bell, soft")
# Cut 3 -> 4 (whip)
m.place(SWISH / "swish-7.wav", 17.95, -10, note="whip to the office")

# Shot 4: the student asks; the engineer pats his model
m.place(LIB / "owlish-home-202/Phone/Phone2.wav", 18.70, -13, note="phone picked up")
m.place(IMPACT / "impactSoft_medium_000.ogg", 22.23, -12, note="pat on the model")
m.place(IMPACT / "impactSoft_medium_001.ogg", 22.75, -13, note="second pat")
# Shot 5: lamp on, pencil, the toy fan
m.place(GEN / "sfx100v2_switch_02.ogg", 23.30, -10, note="lamp on")
m.place(GEN / "sfx100v2_air_01.ogg", 23.95, -19, fade_in=0.3, fade_out=0.6, note="toy fan starts")
m.place(UI / "scratch_001.ogg", 24.20, -17, note="pencil")
m.place(UI / "scratch_003.ogg", 24.62, -17, note="pencil")
m.place(UI / "scratch_002.ogg", 25.04, -18, note="pencil")
# Shot 6: the two sheets
m.place(IMPACT / "impactPlank_medium_001.ogg", 26.54, -10, note="tag BOLTED")
m.place(IMPACT / "impactPlank_medium_003.ogg", 27.26, -10, note="tag WELDED")
# Shot 7: the fan blows harder; a bolt pops, the brace drops, the model tips
m.place(GEN / "sfx100v2_air_01.ogg", 29.90, -11, fade_in=0.2, fade_out=0.8, note="the fan gusts")
m.place(GEN / "sfx100v2_metal_hit_01.ogg", 30.74, -5, note="bolt pops")
m.place(UI / "tick_002.ogg", 30.76, -9, note="bolt pops, click")
m.place(IMPACT / "impactMetal_light_002.ogg", 31.66, -8, note="the brace lands on the desk")
m.place(RPG / "creak2.ogg", 31.78, -12, note="the model tips")
m.place(IMPACT / "impactWood_medium_001.ogg", 32.26, -7, note="the model falls against his hand")
# Cut 7 -> 8 (push)
m.place(GEN / "sfx100v2_air_03.ogg", 33.26, -11, note="push to the boardroom")

# Shot 8: he tells the bank
m.place(RPG / "bookPlace2.ogg", 35.48, -8, note="the pad lands on the table")
m.place(RPG / "creak1.ogg", 35.86, -16, note="bankers lean in")
# Cut 8 -> 9 (whip)
m.place(SWISH / "swish-9.wav", 36.64, -10, note="whip to the weather room")

# Shots 9-10: the weather room; Ella climbs the coast, the plan, the storm turns away
m.place(RAIN, 36.8, -25, fade_in=0.5, fade_out=1.2, length=9.4, note="rain on the windows")
m.place(IMPACT / "impactPlank_medium_000.ogg", 37.64, -10, note="tag HURRICANE ELLA")
m.place(GEN / "sfx100v2_thunder_01.ogg", 37.96, -9, fade_out=1.0, note="thunder")
m.place(UI / "drop_002.ogg", 41.20, -12, note="ring drawn round the tower")
m.place(IMPACT / "impactPlank_medium_004.ogg", 41.36, -11, note="tag EVACUATION PLAN")
for i, at in enumerate([41.94, 42.14, 42.34, 42.54, 42.74, 42.94, 43.12]):
    m.place(UI / f"tick_00{(1, 2, 4)[i % 3]}.ogg", at, -15, note="figures set out round the ring")
m.place(GEN / "sfx100v2_air_02.ogg", 44.74, -11, fade_out=0.5, note="the storm turns out to sea")
# Cut 10 -> 11 (push)
m.place(GEN / "sfx100v2_air_03.ogg", 46.13, -11, note="push to the cutaway")

# Shot 11: the cutaway; wind on a corner, +40%, +160%
m.place(UI / "maximize_003.ogg", 46.80, -14, note="two walls turn see-through")
m.place(GEN / "sfx100v2_air_01.ogg", 47.75, -8, fade_in=0.15, fade_out=0.8, note="wind arrows strike the corner")
m.place(SWISH / "swish-3.wav", 48.90, -11, note="wind splits onto one wall")
m.place(SWISH / "swish-5.wav", 48.98, -11, note="and the other")
m.place(RPG / "creak2.ogg", 51.20, -11, note="braces take the load")
m.place(IMPACT / "impactPlank_medium_002.ogg", 51.46, -8, note="tag +40%")
m.place(IMPACT / "impactPlank_medium_003.ogg", 53.94, -7, note="tag +160%")
m.place(GEN / "sfx100v2_metal_03.ogg", 54.30, -13, note="bolts strain")
m.place(GEN / "sfx100v2_metal_06.ogg", 54.95, -13, note="bolts strain")
m.place(GEN / "sfx100v2_metal_03.ogg", 55.55, -12, note="bolts strain")

# Shot 12a: the plate, the weld, every joint
m.place(RPG / "creak1.ogg", 56.30, -15, note="the cradle rises")
m.place(IMPACT / "impactPlank_medium_001.ogg", 56.84, -10, note="tag 2 INCH PLATE")
m.place(IMPACT / "impactMetal_heavy_001.ogg", 57.80, -4, note="the plate lands over the joint")
m.place(GEN / "sfx100v2_switch_01.ogg", 58.12, -10, note="the arc strikes")
m.place(FIRE, 58.16, -11, fade_in=0.05, fade_out=0.25, length=1.0, note="welding crackle")
m.place(UI / "glass_002.ogg", 58.86, -14, note="lights spread joint to joint")
m.place(IMPACT / "impactPlank_medium_000.ogg", 59.30, -8, note="tag 200+ JOINTS")
m.place(UI / "glass_004.ogg", 59.12, -15, note="lights spread")
# Cut 12a -> 12b (whip)
m.place(SWISH / "swish-7.wav", 60.23, -10, note="whip to the street at dawn")

# Shot 12b: the shut news-stand, office workers, 1995
m.place(TRAFFIC, 60.4, -28, fade_in=0.3, fade_out=1.0, length=LENGTH - 60.4, note="city traffic")
for i, at in enumerate([60.70, 61.10, 61.50, 61.90, 62.30, 62.70, 63.10, 63.50]):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", at, -18, note="office workers walk in")
m.place(RPG / "creak3.ogg", 61.72, -16, note="the ON STRIKE sign swings")
m.place(IMPACT / "impactPlank_medium_004.ogg", 64.22, -7, note="tag 1995")

m.finish()
