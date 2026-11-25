"""Sound for "Why Rome's Lumpy Concrete Heals Itself" (012-roman-concrete).
Run: python videos/012-roman-concrete/sounds.py   (engine/tools/render.mjs runs it after the render)
Library sounds only (no generated effects: the ElevenLabs account had no credits left).
Times are the word times in camera.js (W) and the event times in scene.js."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, WATER, Mix  # noqa: E402

LENGTH = 2063 / 30
m = Mix(__file__, length=LENGTH)
UI = LIB / "kenney-interface"
GEN = LIB / "rubberduck-general-100-2"
RPG = LIB / "kenney-rpg"
LAUGH = LIB / "supergeek-laughter/ogalaughter_2.ogg"
OUTSIDE = LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg"
ROOM = LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav"

# Music: always there; rises through the test to the sealed crack, low again under the reveal, fades in the last second
m.music(LIB / "music/bgm-decisions.mp3",
        [(0.00, -40), (0.30, -24), (40.5, -24), (49.2, -21), (53.1, -18), (54.3, -17), (56.2, -17), (57.9, -20), (58.6, -24),
         (LENGTH - 1.0, -24), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Beds for the places
m.place(OUTSIDE, 0.0, -28, fade_in=0.3, fade_out=0.4, length=12.4, note="open air: the Roman wall and the Pantheon square")
m.place(GEN / "sfx100v2_loop_highway.ogg", 15.07, -27, fade_in=0.2, fade_out=0.4, length=3.5, loop=True, note="road by the ramp")
m.place(OUTSIDE, 18.63, -28, fade_in=0.3, fade_out=0.4, length=15.6, note="open air: the building site and the ruin field")
m.place(ROOM, 34.29, -29, fade_in=0.3, fade_out=0.3, length=23.6, loop=True, note="lab room tone")

# Shot 1: the white lumps catch the light; the scholar hangs SLOPPY
m.place(UI / "glass_004.ogg", 1.24, -14, note="glints on the lumps")
m.place(IMPACT / "impactWood_light_000.ogg", 3.70, -9, note="the SLOPPY tag is hung")
# Shot 3: the stone year counter rolls up and lands on 1,900 YEARS
for i, t in enumerate((12.62, 12.80, 12.98, 13.16, 13.34, 13.52, 13.68)):
    m.place(UI / "tick_002.ogg", t, -11, note="counter rolls" if i == 0 else "")
m.place(IMPACT / "impactPlank_medium_000.ogg", 13.82, -8, note="1,900 YEARS lands")
# Shot 4: the ramp cracks, a chunk drops and lands
m.place(GEN / "sfx100v2_stones_01.ogg", 15.50, -11, note="crack runs down the pier")
m.place(GEN / "sfx100v2_stones_03.ogg", 16.25, -11, note="cracks along the deck")
m.place(GEN / "sfx100v2_stones_02.ogg", 17.04, -8, note="the chunk breaks off")
m.place(IMPACT / "impactPlate_heavy_000.ogg", 17.83, -4, note="the chunk lands")
m.place(IMPACT / "impactMining_000.ogg", 17.85, -8, note="rubble")
# Shot 5: quicklime into the mix; it hisses and steams
m.place(IMPACT / "impactSoft_medium_000.ogg", 21.80, -11, note="first shovel of lime lands")
m.place(IMPACT / "impactSoft_medium_002.ogg", 22.87, -11, note="second shovel")
m.place(GEN / "sfx100v2_air_01.ogg", 23.60, -7, fade_out=0.6, note="the mix hisses")
m.place(WATER / "loop_bubbles_1.ogg", 23.75, -15, fade_in=0.15, fade_out=0.8, length=3.0, note="it steams and bubbles")
# Shot 6: the foreman scoffs; SOAK FIRST; the lumps show in the fresh wall
m.place(LAUGH, 25.25, -17, fade_in=0.15, fade_out=0.5, length=1.4, note="the doubter laughs")
m.place(IMPACT / "impactWood_medium_000.ogg", 26.60, -11, note="SOAK FIRST sign")
for i, t in enumerate((28.94, 29.08, 29.22)):
    m.place(UI / f"pluck_00{1 + i % 2}.ogg", t, -11, note="lumps show in the fresh wall" if i == 0 else "")
# Shot 7: POOR MIXING stamped on each wall
m.place(IMPACT / "impactPunch_medium_000.ogg", 33.00, -6, note="stamp: POOR MIXING")
m.place(IMPACT / "impactPunch_medium_001.ogg", 33.30, -6, note="stamp")
m.place(IMPACT / "impactPunch_medium_002.ogg", 33.54, -5, note="stamp")
# Shot 8: the lab
m.place(IMPACT / "impactPlate_light_000.ogg", 36.92, -13, note="MIT door plate")
for i, t in enumerate((40.25, 40.55, 40.85, 41.15)):
    m.place(IMPACT / f"footstep_concrete_00{i}.ogg", t, -18, note="the researcher walks to the scanner" if i == 0 else "")
# Shot 9: the scanner, the glowing lump, the QUICKLIME card
m.place(IMPACT / "impactGeneric_light_000.ogg", 41.27, -12, note="the sample goes on the tray")
m.place(GEN / "sfx100v2_loop_machine_01.ogg", 41.50, -23, fade_in=0.3, fade_out=0.5, length=6.0, note="scanner hum")
m.place(LIB / "antum-fire/fire-1.wav", 45.95, -17, fade_in=0.2, fade_out=0.5, length=1.4, note="the lump glows hot on the screen")
m.place(RPG / "bookFlip2.ogg", 47.90, -9, note="the card flips to QUICKLIME")
# Shot 10: two cracked cylinders; one seals, one keeps leaking
for i, t in enumerate((48.70, 49.00, 49.30, 49.60)):
    m.place(IMPACT / f"footstep_concrete_00{i}.ogg", t, -19, note="over to the bench" if i == 0 else "")
m.place(GEN / "sfx100v2_stones_02.ogg", 50.88, -7, note="the samples crack")
m.place(WATER / "loop_water_02.ogg", 51.70, -15, fade_in=0.3, fade_out=1.3, length=3.75, note="water through the lumpy sample, thinning to nothing on 'stopped'")
m.place(WATER / "loop_water_01.ogg", 51.70, -19, fade_in=0.3, fade_out=0.3, length=6.2, loop=True, note="water through the sample with no lumps, which never stops")
for i, t in enumerate((53.08, 53.38, 53.68, 53.98)):
    m.place(RPG / "bookFlip3.ogg", t, -13, note="calendar pages flip" if i == 0 else "")
m.place(UI / "drop_002.ogg", 54.95, -11, note="last drips")
m.place(UI / "drop_002.ogg", 55.22, -13, note="")
m.place(WATER / "splash_03.ogg", 57.10, -9, note="the other beaker overflows")
# Shot 11: inside the wall
m.place(GEN / "sfx100v2_stones_03.ogg", 59.40, -8, note="the crack runs down")
m.place(IMPACT / "impactMining_001.ogg", 60.38, -8, note="it splits the lump")
m.place(WATER / "loop_water_03.ogg", 61.14, -14, fade_in=0.15, fade_out=0.5, length=1.5, note="water gets in")
m.place(WATER / "bubble_01.ogg", 62.00, -11, note="the lime dissolves")
m.place(WATER / "bubble_03.ogg", 62.45, -13, note="")
for i, t in enumerate((63.40, 63.75, 64.05, 64.35)):
    m.place(UI / f"glass_00{2 + i % 2}.ogg", t, -11, note="crystal grows along the crack" if i == 0 else "")
m.place(IMPACT / "impactPlank_medium_001.ogg", 64.68, -8, note="the gap is plugged")
m.place(UI / "glass_004.ogg", 64.78, -13, note="glints on the healed crack")
# Shot 12: the SLOPPY tag falls off
m.place(RPG / "cloth1.ogg", 65.84, -13, note="the tag comes loose")
m.place(RPG / "dropLeather.ogg", 66.36, -9, note="it lands in the dust")
m.place(UI / "glass_004.ogg", 66.60, -14, note="glints on the lumps")

m.finish()
