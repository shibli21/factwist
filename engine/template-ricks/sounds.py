"""Sound for this video: a cue sheet. Run: python engine/tools/mix.py <name>   (engine/tools/render.mjs runs it after the render)
m, LENGTH, W, CUT, LIB and the library short names (IMPACT, SWISH, UI, ...) are already in scope: see engine/tools/mix.py.
Edit the lines below to move, add or remove a sound, then run again; the picture is not re-rendered.
A complete worked example is videos/005-missing-bullet-holes/sounds.py."""

# Music (the Ricks Clips study, 2026-12-05): a plucked or mallet suspense bed about 17 dB under the voice from the
# first frame, about 4 dB up at the escalation or disaster, often dipping under the reveal, stopping at the end with no
# long fade. Put the rise and dip on W times, e.g. (W["disaster"] - 1, -17), (W["disaster"], -13). (seconds, dB)
# A looping video (timing.json "loop": true) keeps the bed at one level at both ends, so the replay joins: no fades.
START = [(0.0, -17), (CUT["b"], -15), (W["second"] + 0.4, -18)]
END = [(LENGTH, -17)] if LOOP else [(LENGTH - 0.3, -17), (LENGTH, -40)]
m.music(MUSIC, START + END, note="music bed, CC BY 4.0 Kevin MacLeod")

# A bed for the place
m.place(BIRDS, 0, -24, fade_in=0 if LOOP else 0.5, fade_out=0 if LOOP else 1.0, length=LENGTH, loop=True, note="outdoor birds")

# One-shots on their word or frame times. Generated sounds live in audio/sfx/ (m.sfx).
# m.place(m.sfx / "the-hit.mp3", 3.2, -3, align="onset", note="generated: the hit")
# m.place(IMPACT / "impactWood_heavy_000.ogg", 2.0, -8, note="hammer")

m.place(SWISH / "swish-9.wav", CUT["b"] - 0.09, -15, note="whip pan")

m.place(UI / "back_002.ogg", W["second"], -13, align="onset", note="surprise")
