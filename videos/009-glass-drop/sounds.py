"""Sound for "The Glass a Hammer Can't Break" (009-glass-drop).
Run: python videos/009-glass-drop/sounds.py
Library sounds only (no generated effects: the ElevenLabs account had no credits left)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, WATER, Mix  # noqa: E402

LENGTH = 1958 / 30
m = Mix(__file__, length=LENGTH)
UI = LIB / "kenney-interface"
GEN = LIB / "rubberduck-general-100-2"
LAUGH = LIB / "supergeek-laughter/ogalaughter_2.ogg"

# Music: always there; rises to the explosion, low under the reveal, fades in the last second
m.music(LIB / "music/bgm-decisions.mp3",
        [(0.00, -40), (0.30, -24), (17.8, -23), (26.5, -20), (31.1, -17), (32.6, -19), (36.3, -24), (LENGTH - 1.0, -24), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Shot 1: the hammer bounces off the glass
m.place(IMPACT / "impactMetal_heavy_000.ogg", 1.58, -4, note="hammer on the drop")
m.place(IMPACT / "impactBell_heavy_000.ogg", 1.60, -12, length=0.9, fade_out=0.5, note="the glass rings, unbroken")
# Shots 2-4: the court
m.place(IMPACT / "impactGlass_light_001.ogg", 9.14, -14, note="drops glint on the tray")
m.place(IMPACT / "impactGlass_light_002.ogg", 12.90, -15, note="the thin tail")
m.place(LIB / "kenney-rpg/bookPlace1.ogg", 15.08, -13, note="tray handed over")
# Shot 5: two swings, then the court laughs
m.place(IMPACT / "impactMetal_heavy_001.ogg", 21.24, -4, note="first swing")
m.place(IMPACT / "impactBell_heavy_000.ogg", 21.26, -13, length=0.8, fade_out=0.4, note="ring")
m.place(IMPACT / "impactMetal_heavy_002.ogg", 23.66, -3, note="harder swing")
m.place(IMPACT / "impactBell_heavy_000.ogg", 23.68, -12, length=0.8, fade_out=0.4, note="ring")
m.place(LAUGH, 25.5, -17, fade_in=0.2, fade_out=0.5, length=2.2, note="the court laughs")
# Shot 6: the pinch, the snap, the explosion
m.place(UI / "tick_002.ogg", 29.36, -6, note="tail snaps")
m.place(IMPACT / "impactGlass_heavy_000.ogg", 31.10, -2, note="the drop explodes")
m.place(IMPACT / "impactGlass_heavy_001.ogg", 31.16, -5, note="shatter")
m.place(GEN / "sfx100v2_glass_02.ogg", 31.5, -10, note="powder settles")
# Shot 7
m.place(IMPACT / "impactPlank_medium_001.ogg", 34.4, -13, note="1660 flips to 2017")
# Shot 8: molten glass into cold water
m.place(LIB / "antum-fire/fire-1.wav", 36.3, -18, fade_in=0.3, fade_out=0.5, length=4.0, note="furnace")
m.place(WATER / "splash_06.ogg", 40.26, -8, note="drop hits the water")
m.place(WATER / "bubble_01.ogg", 40.5, -11, note="quench")
m.place(WATER / "bubble_03.ogg", 41.16, -13, note="the outside freezes")
# Shot 9: the squeeze
m.place(UI / "drop_002.ogg", 45.00, -13, note="core shrinks")
m.place(GEN / "sfx100v2_metal_hit_01.ogg", 48.14, -11, note="shell squeezed")
m.place(IMPACT / "impactPlank_medium_003.ogg", 50.18, -9, note="50 TONS PER SQ INCH")
# Shot 10: a crack pressed shut, then the tail breaks
m.place(IMPACT / "impactMetal_heavy_003.ogg", 52.82, -8, note="hammer on the model")
m.place(UI / "tick_002.ogg", 57.12, -6, note="tail breaks")
m.place(IMPACT / "impactGlass_heavy_002.ogg", 58.04, -4, note="cracks race to the head")
m.place(IMPACT / "impactPlank_medium_000.ogg", 59.90, -11, note="4,000 MPH")
# Shot 11
m.place(IMPACT / "impactGlass_light_000.ogg", 63.88, -11, note="a pinch")

m.finish()
