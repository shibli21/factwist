"""Sound for "The Man Who Cut His Own Elevator Rope" (003-elevator-rope).
Run: python videos/003-elevator-rope/sounds.py
Edit the lines below to move, add or remove a sound, then run again; the picture is not re-rendered."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, STEPS_WOOD, Mix  # noqa: E402

LENGTH = 64.73  # 1942 frames / 30 fps
m = Mix(__file__, length=LENGTH)

GEN = LIB / "rubberduck-general-100-2"

# Music: suspense bed rising to the rope cut at 39.46 s, sitting low under the cutaway reveal,
# and gone cleanly before the closing 1857 line (59.48 s).
m.music(
    LIB / "music/bgm-decisions.mp3",
    [
        (0.0, -60),
        (0.5, -23),
        (10.8, -21),
        (16.7, -23),
        (27.9, -21),
        (33.0, -18),
        (39.4, -15),
        (42.3, -15),
        (44.2, -24),
        (56.6, -21),
        (59.3, -24),
        (61.8, -60),
        (LENGTH, -60),
    ],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# ---- Ambient beds per location (-27 to -29 dB) ----
# Crystal Palace hall: low indoor crowd murmur + subtle steam engine rhythm (Shots 1, 6, 7, 8)
m.place(LIB / "starninjas-crowd/crowd_shouting_0.ogg", 0.0, -28, fade_in=0.4, fade_out=0.4, length=4.29, loop=True, note="fair crowd bed (hook)")
m.place(GEN / "sfx100v2_loop_machine_01.ogg", 0.0, -29, fade_in=0.4, fade_out=0.4, length=4.29, loop=True, note="steam hall hum (hook)")

# 1854 New York street + Warehouse (Shots 2 & 3: 4.29 - 16.68)
m.place(LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg", 4.29, -27, fade_in=0.4, fade_out=0.4, length=12.39, loop=True, note="1854 outdoor street bed")

# Yonkers workshop room tone (Shots 4 & 5: 16.68 - 27.93)
m.place(GEN / "sfx100v2_loop_ambient_02.ogg", 16.68, -29, fade_in=0.4, fade_out=0.4, length=11.25, loop=True, note="Yonkers workshop room tone")

# Crystal Palace fair & climax (Shots 6, 7, 8: 27.93 - 44.25)
m.place(LIB / "starninjas-crowd/crowd_shouting_0.ogg", 27.93, -28, fade_in=0.4, fade_out=0.5, length=16.32, loop=True, note="fair crowd murmur")
m.place(GEN / "sfx100v2_loop_machine_01.ogg", 33.01, -24, fade_in=0.5, fade_out=0.6, length=6.45, loop=True, note="steam engine hauling hoist")

# Cutaway room tone (Shots 9, 10, 11: 44.25 - 59.48)
m.place(GEN / "sfx100v2_loop_ambient_02.ogg", 44.25, -29, fade_in=0.4, fade_out=0.4, length=15.23, loop=True, note="cutaway workshop tone")

# 1857 Golden New York street (Shot 12: 59.48 - 64.73)
m.place(LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg", 59.48, -27, fade_in=0.5, fade_out=0.8, length=5.25, loop=True, note="1857 New York outdoor bed")

# ---- Shot 1 (Hook): subtle rope tension twang on "cut" (3.64 s) ----
m.place(m.sfx / "rope-cut.mp3", 3.64, -9, align="onset", note="generated: hook rope glint")

# ---- Shot 2 (1854 Street): slow footsteps climbing exterior stairs ----
for i, at in enumerate((5.0, 5.75, 6.5, 7.25, 8.0)):
    m.place(STEPS_WOOD[i % 4], at, -19, note="tired stair footsteps")

# ---- Shot 3 (Warehouse failure): frayed rope snaps (11.28 s), smashes 2 floors + ground ----
m.place(m.sfx / "rope-cut.mp3", 11.28, -4, align="onset", note="generated: warehouse rope snap")
m.place(IMPACT / "impactWood_heavy_000.ogg", 12.28, -4, align="onset", note="platform smashes 2nd floor")
m.place(IMPACT / "impactWood_heavy_002.ogg", 12.88, -3, align="onset", note="platform smashes 1st floor")
m.place(IMPACT / "impactWood_heavy_003.ogg", 13.32, -2, align="onset", note="platform hits ground floor")
m.place(IMPACT / "impactWood_medium_000.ogg", 13.55, -10, align="onset", note="settling wooden debris")

# ---- Shot 5 (Mockery): factory owner laughs (24.48 s), snaps rod (26.12 s), drops halves (27.22 s) ----
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", 24.48, -14, length=1.3, fade_out=0.25, note="factory owner laugh")
m.place(IMPACT / "impactWood_medium_000.ogg", 26.12, -7, align="onset", note="wooden rod snapped in half")
m.place(IMPACT / "impactWood_light_001.ogg", 27.45, -14, align="onset", note="broken rod lands on floor")

# ---- Shot 6 (Crystal Palace fair): Otis steps onto platform (30.2 - 31.8 s) ----
for i, at in enumerate((30.1, 30.6, 31.1, 31.55)):
    m.place(STEPS_WOOD[i % 4], at, -16, note="Otis stepping onto hoist platform")

# ---- Shot 7 (Going up): subtle mechanical ratchet clicks as hoist climbs ----
for i, at in enumerate((33.9, 34.8, 35.7, 36.6)):
    m.place(GEN / f"sfx100v2_metal_0{(i % 2) + 1}.ogg", at, -22, note="hoist pulley/rail click")

# ---- Shot 8 (Climax / Twist): rope cut (39.46 s), crowd gasps (40.52 s), drop & dead stop (41.98 s) ----
m.place(m.sfx / "rope-cut.mp3", 39.46, -2, align="onset", note="generated: Crystal Palace rope cut")
m.place(m.sfx / "crowd-gasp.mp3", 40.42, -5, align="onset", note="generated: crowd gasps")
m.place(m.sfx / "spring-lock.mp3", 41.98, -2, align="onset", note="generated: wagon spring snaps and locks")
m.place(IMPACT / "impactMetal_heavy_001.ogg", 42.02, -5, align="onset", note="iron catches bite into rack rails")

# ---- Shots 9-11 (Mechanism Cutaway): gentle rail glide, then crisp spring snap & lock ----
for i, at in enumerate((50.8, 52.0, 53.2)):
    m.place(GEN / f"sfx100v2_metal_0{(i % 2) + 1}.ogg", at, -21, note="cutaway carriage gliding past teeth")
m.place(m.sfx / "rope-cut.mp3", 55.70, -8, align="onset", note="generated: cutaway rope goes slack")
m.place(m.sfx / "spring-lock.mp3", 56.68, -3, align="onset", note="generated: cutaway spring snaps flat")
m.place(IMPACT / "impactMetal_heavy_000.ogg", 57.42, -3, align="onset", note="cutaway iron catches jam into teeth")
m.place(GEN / "sfx100v2_metal_hit_01.ogg", 57.46, -6, align="onset", note="cutaway metallic lock ring")

# ---- Shot 12 (1857 NY): subtle strolling footsteps on sidewalk ----
for i, at in enumerate((60.2, 60.9, 61.6, 62.3)):
    m.place(STEPS_WOOD[i % 4], at, -20, note="1857 Broadway footsteps")

m.finish()
