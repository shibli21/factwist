"""Sound for "The Doctor Who Blamed a Water Pump" (013-pump-handle).
Run: python videos/013-pump-handle/sounds.py
Library sounds only (no generated effects: the ElevenLabs account had no credits left)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, WATER, Mix  # noqa: E402

LENGTH = 2139 / 30
m = Mix(__file__, length=LENGTH)
UI = LIB / "kenney-interface"
RPG = LIB / "kenney-rpg"
GEN = LIB / "rubberduck-general-100-2"
LAUGH = LIB / "supergeek-laughter/ogalaughter_2.ogg"
STEP = [IMPACT / f"footstep_concrete_00{i}.ogg" for i in range(5)]

# Music: always there; rises to the handle coming off, low under the reveal, fades in the last second
m.music(LIB / "music/bgm-decisions.mp3",
        [(0.00, -40), (0.30, -24), (24.8, -24), (31.5, -20), (33.4, -17), (36.0, -18), (39.3, -24), (LENGTH - 1.0, -24), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Shot 1: the pump at work (the handle swings every 1.5 s), water into the bucket
m.place(WATER / "loop_water_01.ogg", 0.0, -25, fade_in=0.2, fade_out=0.6, length=5.2, loop=True, note="water from the spout")
for at in (0.37, 1.87, 3.37):
    m.place(RPG / "creak1.ogg", at, -17, note="pump handle stroke")
# Shot 2: the banner drops on "1854", then shutters close down the row ("around ... ten days")
m.place(RPG / "cloth1.ogg", 5.70, -12, note="SOHO, LONDON 1854 banner unrolls")
for i, at in enumerate((8.98, 9.50, 9.95, 10.44, 10.90, 11.38, 11.86, 12.20)):
    m.place(IMPACT / f"impactWood_light_00{i % 5}.ogg", at, -13 - (i % 3), note="a shutter closes")
# Shot 3: the placard on "bad"
m.place(IMPACT / "impactPlank_medium_001.ogg", 13.73, -11, note="BAD AIR placard")
# Shot 4: Snow knocks, walks to the next door, knocks, walks to the pump; the chalk lines run in
for at in (15.56, 15.78, 16.01):
    m.place(IMPACT / "impactWood_medium_000.ogg", at, -11, note="knock at the first door")
for i, at in enumerate((17.40, 17.75, 18.10, 18.45, 18.80)):
    m.place(STEP[i % 5], at, -17, note="Snow walks to the next door")
for at in (19.10, 19.32, 19.55):
    m.place(IMPACT / "impactWood_medium_002.ogg", at, -11, note="knock at the second door")
for i, at in enumerate((20.10, 20.45, 20.80, 21.15)):
    m.place(STEP[(i + 2) % 5], at, -17, note="Snow walks to the pump")
m.place(UI / "scratch_003.ogg", 20.30, -15, note="chalk lines run to the pump")
m.place(UI / "scratch_001.ogg", 20.90, -15, note="more chalk lines")
m.place(UI / "drop_002.ogg", 21.84, -11, note="the ring round the pump")
# Shot 5: the list goes down on the board's table
m.place(RPG / "bookPlace1.ogg", 24.14, -10, note="the list laid on the table")
# Shot 6: the board laughs; a glass of water held up on "The water?"
m.place(LAUGH, 25.15, -16, fade_in=0.15, fade_out=0.5, length=1.6, note="the board laughs")
m.place(IMPACT / "impactGlass_light_001.ogg", 26.85, -13, note="the glass of clear water")
m.place(LAUGH, 27.60, -17, fade_in=0.2, fade_out=0.8, length=2.6, note="the board laughs again")
# Shot 7: the handle comes off; the woman finds the pump dead; the cart leaves
m.place(IMPACT / "impactPlank_medium_002.ogg", 32.16, -12, note="8 SEPTEMBER tag")
m.place(RPG / "metalLatch.ogg", 32.70, -10, note="the bolt is worked loose")
m.place(IMPACT / "impactMetal_heavy_001.ogg", 33.46, -4, note="the handle comes off")
m.place(GEN / "sfx100v2_metal_hit_01.ogg", 33.50, -9, note="iron rings")
for i, at in enumerate((34.10, 34.45, 34.80, 35.15)):
    m.place(STEP[i % 5], at, -18, note="the woman walks up with her bucket")
m.place(RPG / "creak3.ogg", 35.50, -13, note="she finds no handle: the pump is dead")
m.place(RPG / "creak2.ogg", 36.60, -19, note="the loaded cart rolls away behind")
for i, at in enumerate((62.50, 62.85, 63.15)):
    m.place(STEP[i % 5], at, -18, note="a woman steps out of number 40 with a bucket")
# Shot 8: the map; a bar for each death, then the piles round the pump
m.place(RPG / "bookFlip1.ogg", 39.45, -12, note="the map sheet")
for i, at in enumerate((41.34, 41.48, 41.62, 41.78, 41.94, 42.10, 42.24)):
    m.place(UI / "tick_002.ogg", at, -13 - (i % 2) * 2, note="black bars appear")
for i, at in enumerate((43.25, 43.40, 43.55, 43.70, 43.85, 44.00)):
    m.place(UI / f"click_00{1 + i % 3}.ogg", at, -12, note="the bars pile up")
m.place(IMPACT / "impactPlank_medium_003.ogg", 44.11, -9, note="PUMP")
# Shot 9: the brewery
m.place(IMPACT / "impactPlank_medium_000.ogg", 47.30, -12, note="BREWERY")
m.place(IMPACT / "impactPlank_medium_001.ogg", 48.64, -11, note="70 MEN")
m.place(IMPACT / "impactGlass_medium_001.ogg", 50.08, -11, note="mugs raised")
m.place(IMPACT / "impactPlank_medium_003.ogg", 50.81, -9, note="0")
# Shot 10: the workhouse
m.place(IMPACT / "impactPlank_medium_002.ogg", 52.52, -12, note="WORKHOUSE")
m.place(WATER / "bubble_02.ogg", 53.22, -12, note="OWN WELL")
m.place(IMPACT / "impactPlank_medium_000.ogg", 54.34, -11, note="535")
m.place(IMPACT / "impactPlank_medium_003.ogg", 56.04, -9, note="5")
# Shot 11: under the street
m.place(IMPACT / "footstep_grass_000.ogg", 57.15, -12, note="spade into the earth")
m.place(IMPACT / "footstep_grass_002.ogg", 57.60, -12, note="spade again")
m.place(RPG / "dropLeather.ogg", 58.05, -9, note="the spade stops: they have found it")
m.place(WATER / "bubble_03.ogg", 58.40, -12, note="the seep reaches the well")
m.place(IMPACT / "impactPlank_medium_001.ogg", 59.28, -12, note="CESSPOOL")
m.place(WATER / "bubble_02.ogg", 59.80, -15, note="a drip into the well")
m.place(IMPACT / "impactPlank_medium_002.ogg", 60.24, -10, note="UNDER 3 FEET")
m.place(WATER / "bubble_02.ogg", 60.90, -15, note="a drip into the well")
m.place(IMPACT / "impactPlank_medium_000.ogg", 61.24, -12, note="WELL")
m.place(WATER / "splash_06.ogg", 63.62, -9, note="the bucket is tipped into the drain")
m.place(WATER / "bubble_01.ogg", 64.00, -13, note="down the drain")
# Shot 12: the report on the step
m.place(RPG / "bookPlace2.ogg", 64.95, -11, note="the Board of Health report")
m.place(IMPACT / "impactBell_heavy_001.ogg", 69.80, -19, fade_out=0.8, note="a far bell on the last word")

m.finish()
