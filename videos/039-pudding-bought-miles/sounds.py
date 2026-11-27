"""Sound for this video: a cue sheet. Run: python engine/tools/mix.py <name>   (engine/tools/render.mjs runs it after the render)
m, LENGTH, W, CUT, LIB and the library short names (IMPACT, SWISH, UI, ...) are already in scope: see engine/tools/mix.py.
Edit the lines below to move, add or remove a sound, then run again; the picture is not re-rendered.
A complete worked example is videos/005-missing-bullet-holes/sounds.py."""

# Music: low under the voice, rising to the disaster, gone before the last line. (seconds, dB)
m.music(MUSIC, [(0.0, -60), (0.4, -23), (LENGTH - 1.5, -23), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# A bed for the place
m.place(BIRDS, 0, -27, fade_in=0.5, fade_out=1.0, length=LENGTH, loop=True, note="outdoor birds")

# One-shots on their word or frame times. Generated sounds live in audio/sfx/ (m.sfx).
# m.place(m.sfx / "the-hit.mp3", 3.2, -3, align="onset", note="generated: the hit")
# m.place(IMPACT / "impactWood_heavy_000.ogg", 2.0, -8, note="hammer")

# m.place(SWISH / "swish-9.wav", CUT["b"] - 0.09, -15, note="whip pan")
