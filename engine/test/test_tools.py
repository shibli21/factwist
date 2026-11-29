"""Tests for the Python tools: the mix timeline, captions, narration pacing and the cue-sheet runner.
Run from engine/:  python -m unittest discover -s test -p "test_*.py"
They use synthetic clips and words, so they need no ffmpeg, no audio files and no network."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import captions  # noqa: E402
import mix  # noqa: E402
import narrate  # noqa: E402
from mixlib import Timeline  # noqa: E402

SR = 1000  # a small sample rate keeps the arrays short


def clips(**named):
    return lambda path: named[str(path)]


class TimelineTest(unittest.TestCase):
    def test_place_puts_a_sound_at_its_time_and_level(self):
        tl = Timeline(1.0, clips(click=np.ones(10, np.float32)), sr=SR)
        tl.place("click", at=0.5, gain_db=-6.0206, fade_out=0)
        self.assertAlmostEqual(float(tl.buf[500]), 0.5, places=4)
        self.assertEqual(float(tl.buf[499]), 0.0)
        self.assertEqual(float(tl.buf[510]), 0.0)

    def test_onset_alignment_lands_the_hit_on_the_time(self):
        hit = np.zeros(100, np.float32); hit[40] = 1.0  # the loud moment is 40 ms into the file
        tl = Timeline(1.0, clips(hit=hit), sr=SR)
        tl.place("hit", at=0.3, gain_db=0, fade_out=0, align="onset")
        self.assertEqual(int(np.argmax(tl.buf)), 300)

    def test_a_sound_starting_before_zero_is_cut_not_delayed(self):
        hit = np.zeros(100, np.float32); hit[40] = 1.0
        tl = Timeline(1.0, clips(hit=hit), sr=SR)
        tl.place("hit", at=0.02, gain_db=0, fade_out=0, align="onset")  # file would start at -20 ms
        self.assertEqual(int(np.argmax(tl.buf)), 20)

    def test_loop_fills_the_length_and_sound_past_the_end_is_dropped(self):
        tl = Timeline(1.0, clips(bed=np.ones(300, np.float32)), sr=SR)
        tl.place("bed", at=0.5, gain_db=0, fade_out=0, loop=True, length=1.0)
        self.assertEqual(float(tl.buf[:500].sum()), 0.0)
        self.assertTrue(np.all(tl.buf[500:] == 1.0))

    def test_music_follows_its_level_points(self):
        tl = Timeline(1.0, clips(m=np.ones(200, np.float32)), sr=SR)  # short track: looped under the whole video
        tl.music("m", [(0, 0), (1, -20)])
        self.assertAlmostEqual(float(tl.buf[0]), 1.0, places=4)
        self.assertAlmostEqual(float(tl.buf[999]), 0.1, places=2)

    def test_mixdown_adds_the_voice_and_limits_the_peak(self):
        tl = Timeline(0.1, clips(s=np.full(100, 0.9, np.float32)), sr=SR)
        tl.place("s", at=0, gain_db=0, fade_out=0)
        out, peak = tl.mixdown(np.full(100, 0.9, np.float32))
        self.assertAlmostEqual(peak, 1.8, places=4)
        self.assertAlmostEqual(float(np.abs(out).max()), 0.98, places=4)
        self.assertAlmostEqual(float(tl.buf[0]), 0.9, places=4)  # the timeline itself is untouched

    def test_log_is_sorted_by_time(self):
        tl = Timeline(1.0, clips(a=np.ones(5, np.float32)), sr=SR)
        tl.place("a", 0.8, -3, note="late")
        tl.place("a", 0.1, -3, note="early")
        self.assertLess(tl.log_text().index("early"), tl.log_text().index("late"))


class CaptionsTest(unittest.TestCase):
    HEARD = [{"w": "He", "s": 0.0, "e": 0.2}, {"w": "sawed", "s": 0.2, "e": 0.5}, {"w": "270,000", "s": 0.6, "e": 1.4},
             {"w": "gaps.", "s": 1.5, "e": 1.9}]

    def test_align_gives_rewritten_words_the_gap_by_length(self):
        words = captions.align("He sawed two hundred gaps.".split(), self.HEARD)
        self.assertEqual([w for w, _, _ in words], ["He", "sawed", "two", "hundred", "gaps."])
        self.assertEqual(words[0][1:], (0.0, 0.2))
        two, hundred = words[2], words[3]
        self.assertAlmostEqual(two[1], 0.5)          # starts where "sawed" ended
        self.assertAlmostEqual(hundred[2], 1.5)      # ends where "gaps." starts
        self.assertLess(two[2] - two[1], hundred[2] - hundred[1])

    def test_groups_break_at_punctuation_and_size(self):
        words = [("One", 0, 0.3), ("two", 0.3, 0.6), ("three.", 0.6, 0.9), ("Four", 1.0, 1.3), ("five", 1.3, 1.6)]
        gs = captions.groups(words, max_words=2, max_chars=13)
        self.assertEqual([[w for w, _, _ in g] for g in gs], [["One", "two"], ["three."], ["Four", "five"]])

    def test_caption_style_follows_the_look(self):
        gs = [[("Hello,", 0.0, 0.4)], [("world.", 0.5, 0.9)]]
        toy = captions.cap_json(gs, "toy", 1080, 1920, 30)
        self.assertIn("Poppins", toy["style"]["font"])
        self.assertEqual(toy["caps"][0]["text"], "Hello,")  # toy keeps punctuation
        self.assertEqual((toy["caps"][0]["s"], toy["caps"][0]["e"]), (0.0, 0.5))  # until the next group starts
        self.assertAlmostEqual(toy["style"]["baseline"], 1334, delta=1)  # where the old libass burn put the baseline
        self.assertEqual(captions.look_of(1080), "toy")
        with self.assertRaises(ValueError):
            captions.cap_json(gs, "painted", 720, 1280, 30)  # the Painted Cel look is gone

    def test_srt_has_one_cue_per_sentence(self):
        words = [("One.", 0.0, 0.5), ("Two", 1.0, 1.2), ("three!", 1.2, 1.6)]
        srt = captions.srt_text(words)
        self.assertIn("1\n00:00:00,000 --> 00:00:00,750\nOne.\n", srt)
        self.assertIn("2\n00:00:01,000 --> 00:00:01,850\nTwo three!\n", srt)


class NarrateTest(unittest.TestCase):
    def test_a_take_at_pace_is_kept(self):
        self.assertEqual(narrate.pace_factor(185, 60), 1.0)
        self.assertEqual(narrate.pace_factor(178, 60), 1.0)  # inside the 5% band

    def test_a_slow_take_is_sped_up_to_the_pace_at_most_1_3(self):
        self.assertAlmostEqual(narrate.pace_factor(160, 60), 185 / 160)
        self.assertEqual(narrate.pace_factor(100, 60), 1.3)
        self.assertEqual(narrate.pace_factor(100, 60, wpm=0), 1.0)
        # a take faster than max_wpm is slowed to it, never below x0.8; max_wpm 0 leaves it
        self.assertAlmostEqual(narrate.pace_factor(237, 60, max_wpm=222), 222 / 237)
        self.assertEqual(narrate.pace_factor(400, 60, max_wpm=222), 0.8)
        self.assertEqual(narrate.pace_factor(237, 60), 1.0)
        self.assertEqual(narrate.pace_factor(215, 60, max_wpm=222), 1.0)

    def test_story_start_skips_the_spoken_direction(self):
        heard = "read this aloud as a fast storyteller say only the story the city paid a cent for".split()
        words = [{"w": w, "s": i * 0.5, "e": i * 0.5 + 0.4} for i, w in enumerate(heard)]
        t = narrate.story_start(words, "The city paid a cent for every rat tail.", "Read this aloud as a fast storyteller. Say only the story:")
        self.assertAlmostEqual(t, heard.index("city") * 0.5 - 0.5 - 0.05)

    def test_story_start_is_zero_when_the_direction_was_not_spoken(self):
        words = [{"w": w, "s": 0.2 + i * 0.3, "e": 0.4 + i * 0.3} for i, w in enumerate("He counted the bullet holes on planes".split())]
        self.assertAlmostEqual(narrate.story_start(words, "He counted the bullet holes on warplanes.", "Read this aloud as a fast storyteller. Say only the story:"), 0.15)

    def test_story_start_takes_the_full_read_after_a_false_start(self):
        heard = ("he put a building on rollers use a gruff voice say only the story "
                 "he put a building on rollers with people inside").split()
        words = [{"w": w, "s": i * 0.2, "e": i * 0.2 + 0.15} for i, w in enumerate(heard)]
        t = narrate.story_start(words, "He put a building on rollers, with people inside.")
        self.assertAlmostEqual(t, heard.index("story") * 0.2 + 0.2 - 0.05)

    def test_story_start_skips_a_spoken_tail_of_the_direction(self):
        heard = "only the story he put an eleven thousand ton building on rollers".split()
        words = [{"w": w, "s": i * 0.2, "e": i * 0.2 + 0.15} for i, w in enumerate(heard)]
        t = narrate.story_start(words, "He put an eleven-thousand-ton building on rollers.", "Read this aloud as a fast storyteller, with big pitch swings and no pauses between sentences. Say only the story:")
        self.assertAlmostEqual(t, 3 * 0.2 - 0.05)

    def test_speech_onset_moves_a_late_word_time_back_to_where_sound_starts(self):
        import numpy as np, soundfile as sf
        sr = 16000
        x = np.concatenate([np.zeros(sr), 0.5 * np.sin(np.arange(sr) * 2 * np.pi * 220 / sr)])  # 1 s silence, then sound
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "take.wav"
            sf.write(f, x, sr)
            self.assertAlmostEqual(narrate.speech_onset(f, 1.6), 1.0 - 0.03, delta=0.03)  # transcriber said 1.6 s
            self.assertEqual(narrate.speech_onset(f, 0.5), 0.5)  # inside the silence: nothing to snap to

    def test_story_start_fails_loudly_when_the_script_is_missing(self):
        words = [{"w": w, "s": i, "e": i + 0.5} for i, w in enumerate("nothing like it here at all".split())]
        with self.assertRaises(ValueError):
            narrate.story_start(words, "The city paid a cent for every rat tail.")

    def test_frames_and_timing_json(self):
        self.assertEqual(narrate.frames_for(65.99), 1995)
        with tempfile.TemporaryDirectory() as d:
            vdir = Path(d)
            (vdir / "timing.json").write_text(json.dumps({"fps": 30, "frames": 300, "W": {"a": 1}, "CUT": {"a": 0}}))
            self.assertEqual(narrate.set_length(vdir, 9.5), 300)
            t = json.loads((vdir / "timing.json").read_text())
            self.assertEqual(t, {"fps": 30, "frames": 300, "W": {"a": 1}, "CUT": {"a": 0}})

    def test_a_looping_video_ends_just_after_the_last_word(self):
        with tempfile.TemporaryDirectory() as d:
            vdir = Path(d)
            (vdir / "timing.json").write_text(json.dumps({"fps": 30, "frames": 300, "W": {}, "CUT": {}, "loop": True}))
            self.assertEqual(narrate.set_length(vdir, 9.5), 288)
            self.assertTrue(json.loads((vdir / "timing.json").read_text())["loop"])


class TightenTest(unittest.TestCase):
    def test_long_pauses_shrink_to_keep_and_edges_go(self):
        import tighten
        sr = 1000
        tone = lambda s: 0.5 * np.sin(np.arange(int(s * sr)) * 0.3)
        quiet = lambda s: np.zeros(int(s * sr))
        x = np.concatenate([quiet(0.5), tone(1), quiet(0.8), tone(1), quiet(0.04), tone(1), quiet(0.5)])
        y, before, after = tighten.tighten(x, sr, keep=0.06, edge=0.02)
        self.assertAlmostEqual(len(y) / sr, 3 + 0.06 + 0.04 + 0.04, delta=0.03)  # 2 edges kept at the ends
        self.assertLessEqual(max(after), 0.06 + 1e-9)


class CueSheetTest(unittest.TestCase):
    def test_scope_comes_from_timing_json(self):
        with tempfile.TemporaryDirectory() as d:
            vdir = Path(d)
            (vdir / "timing.json").write_text(json.dumps({"fps": 30, "frames": 90, "W": {"hit": 1.2}, "CUT": [0, 1.5]}))
            s = mix.cue_scope(vdir)
            self.assertEqual(s["LENGTH"], 3.0)
            self.assertEqual(s["W"]["hit"], 1.2)
            self.assertEqual(s["CUT"][1], 1.5)
            self.assertEqual(len(s["m"].buf), 3 * 48000)
            for name in ("LIB", "IMPACT", "SWISH", "UI", "BIRDS", "STEPS_WOOD", "random"):
                self.assertIn(name, s)


if __name__ == "__main__":
    unittest.main()


class LoopSeamTest(unittest.TestCase):
    def test_the_ends_fade_to_silence_and_the_middle_is_untouched(self):
        from mixlib import loop_seam
        x = np.ones(48000, dtype=np.float32)
        y = loop_seam(x, 48000)
        self.assertEqual(y[0], 0.0)
        self.assertEqual(y[-1], 0.0)
        self.assertTrue(np.all(y[1000:-1000] == 1.0))
        self.assertTrue(np.all(x == 1.0))


class SpeechEdgesTest(unittest.TestCase):
    def test_finds_where_the_sound_starts_and_stops(self):
        from speechedges import speech_edges
        sr = 1000
        x = np.concatenate([np.zeros(200), 0.5 * np.sin(np.arange(1000) * 0.3), np.zeros(300)])
        a, b = speech_edges(x, sr)
        self.assertAlmostEqual(a, 0.2, delta=0.011)
        self.assertAlmostEqual(b, 1.2, delta=0.011)
