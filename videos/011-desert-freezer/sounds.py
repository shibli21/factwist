"""Sound for "The Freezer Built in a Desert" (011-desert-freezer).
Run: python videos/011-desert-freezer/sounds.py
Library sounds only (no generated effects: the ElevenLabs account had no credits left)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, WATER, Mix  # noqa: E402

LENGTH = 2063 / 30
m = Mix(__file__, length=LENGTH)
UI = LIB / "kenney-interface"
RPG = LIB / "kenney-rpg"
GEN = LIB / "rubberduck-general-100-2"
LAUGH = LIB / "supergeek-laughter/ogalaughter_2.ogg"
FRIDGE = LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav"

# Music: always there; rises to the ice at dawn and the open door, low under the reveal, fades in the last second
m.music(LIB / "music/bgm-decisions.mp3",
        [(0.00, -40), (0.30, -24), (26.0, -23), (32.0, -21), (36.9, -18), (42.7, -17), (45.4, -19), (46.4, -24),
         (LENGTH - 1.0, -24), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Shot 1: the builder digs, the ICE flag goes up
m.place(GEN / "sfx100v2_stones_01.ogg", 0.30, -11, note="shovel in the sand, on 'dug'")
m.place(GEN / "sfx100v2_stones_02.ogg", 1.14, -14, note="another shovelful")
m.place(IMPACT / "impactPlank_medium_000.ogg", 2.60, -9, note="ICE flag")
# Shot 2: the thermometer climbs past 100 F
m.place(UI / "scroll_001.ogg", 5.58, -15, note="mercury rising")
m.place(IMPACT / "impactPlank_medium_001.ogg", 7.20, -8, note="100 F")
# Shot 3: Chardin sketches; his tag; the 1600s banner
m.place(RPG / "bookFlip1.ogg", 9.30, -14, note="notebook")
m.place(UI / "scratch_001.ogg", 10.96, -17, note="pencil")
m.place(RPG / "bookPlace1.ogg", 11.98, -11, note="J. CHARDIN tag")
m.place(RPG / "cloth1.ogg", 14.02, -10, note="1600s banner unrolls")
# Shot 4: the merchant laughs, sand runs through his hand
m.place(LAUGH, 16.90, -15, fade_in=0.1, fade_out=0.4, length=1.6, note="the merchant laughs")
m.place(GEN / "sfx100v2_stones_03.ogg", 19.98, -15, note="sand runs out of his hand")
# Shot 5: the wall rises; E, W; 30 FT
m.place(IMPACT / "impactSoft_heavy_000.ogg", 21.86, -9, note="mud brick laid, on 'raises'")
m.place(IMPACT / "impactSoft_heavy_001.ogg", 22.20, -10, note="mud brick")
m.place(IMPACT / "impactSoft_heavy_002.ogg", 22.54, -9, note="mud brick, on 'wall'")
m.place(UI / "tick_002.ogg", 23.30, -10, note="E arrow")
m.place(UI / "tick_002.ogg", 23.72, -10, note="W arrow")
m.place(IMPACT / "impactSoft_heavy_003.ogg", 24.30, -11, note="the wall climbs")
m.place(IMPACT / "impactPlank_medium_002.ogg", 24.96, -8, note="30 FT")
# Shot 6: N marker; the ponds are dug; the merchant laughs louder
m.place(IMPACT / "impactPlank_medium_003.ogg", 27.38, -10, note="N marker")
m.place(GEN / "sfx100v2_stones_01.ogg", 28.28, -11, note="digging the ponds, on 'digs'")
m.place(GEN / "sfx100v2_stones_02.ogg", 28.88, -12, note="digging")
m.place(LAUGH, 30.50, -12, fade_in=0.1, fade_out=0.4, length=1.2, note="he laughs louder")
# Shot 7: winter night, the sluice lifts, the ponds flood
m.place(RPG / "creak1.ogg", 34.26, -8, note="sluice hauled up, on 'floods'")
m.place(WATER / "splash_06.ogg", 34.50, -9, note="water bursts out of the channel")
m.place(WATER / "loop_water_01.ogg", 34.60, -15, fade_in=0.2, fade_out=0.5, length=1.9, note="water spreads over the ponds")
# Shot 8: dawn, the ice is cracked and carried to the pit
m.place(IMPACT / "impactGlass_light_000.ogg", 37.02, -13, note="frost glints at dawn")
m.place(IMPACT / "impactGlass_medium_000.ogg", 38.42, -6, note="poles crack the ice, on 'ice'")
m.place(IMPACT / "impactGlass_light_001.ogg", 38.70, -11, note="slab levered up")
m.place(RPG / "footstep04.ogg", 39.54, -15, note="the carrier")
m.place(RPG / "footstep06.ogg", 39.94, -15, note="the carrier")
m.place(IMPACT / "impactGlass_medium_001.ogg", 40.48, -9, note="slab stacked in the pit")
# Shot 9: midsummer, the door opens on ice; the merchant pays
m.place(RPG / "doorOpen_1.ogg", 42.70, -5, note="the south door opens")
m.place(GEN / "sfx100v2_air_01.ogg", 43.05, -12, fade_out=0.4, length=1.4, note="cold mist rolls out")
m.place(RPG / "handleCoins.ogg", 44.70, -9, note="the merchant holds out a coin")
# Shot 10: the heat leaves the water for the cold sky
m.place(UI / "drop_002.ogg", 46.98, -14, note="the diagram")
m.place(GEN / "sfx100v2_air_02.ogg", 50.96, -12, fade_out=0.4, length=1.3, note="heat arrows rise")
m.place(IMPACT / "impactPlank_medium_000.ogg", 51.50, -10, note="HEAT OUT")
m.place(IMPACT / "impactGlass_light_002.ogg", 52.20, -11, note="the water turns to ice")
m.place(IMPACT / "impactPlank_medium_001.ogg", 52.92, -10, note="COLD SKY")
# Shot 11: the sun stops on the wall; the dome; 6 FT
m.place(UI / "maximize_001.ogg", 53.90, -13, note="the sun comes up")
m.place(IMPACT / "impactSoft_medium_000.ogg", 54.90, -11, note="sunbeams stop on the wall")
m.place(IMPACT / "impactPlank_medium_002.ogg", 60.52, -9, note="6 FT")
# Shot 12: YAKHCHAL over the door, then on a fridge
m.place(IMPACT / "impactPlank_medium_003.ogg", 63.26, -8, note="YAKHCHAL sign")
m.place(FRIDGE, 65.40, -24, fade_in=0.3, fade_out=0.8, length=LENGTH - 65.40, note="fridge hum")
m.place(GEN / "sfx100v2_door_01.ogg", 66.93, -8, note="the fridge door opens")
m.place(IMPACT / "impactGlass_light_003.ogg", 67.62, -11, note="ice in the tray, on 'fridge'")

m.finish()
