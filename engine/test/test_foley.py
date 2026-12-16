"""Synthetic audio tests for voice-relative effects and the Rick's starter."""
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import numpy as np

engine = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(engine/'tools'))
from foley import Foley, loud_part
from mixlib import Timeline
from soundcheck import inspect


class FoleyTests(unittest.TestCase):
    def setUp(self):
        self.m = Timeline(1, lambda path: np.full(500,.1,dtype=float), sr=1000)
        self.m.dir = Path('.')
        self.fx = Foley(self.m)

    def test_hit_uses_rms_and_actual_onset(self):
        source = np.r_[np.zeros(100), np.full(80,.019)]
        self.fx.hit(source, .31, -6, 'quiet source')
        self.assertEqual(int(np.argmax(self.m.buf)), 310)
        self.assertAlmostEqual(loud_part(self.m.buf,80), .1*10**(-6/20), places=6)
        self.assertAlmostEqual(source[-1],.019)

    def test_rate_peak_and_short_clip_limit(self):
        self.fx.hit(np.r_[np.zeros(40),1], .65, 0, 'click', rate=2, align='peak')
        self.assertEqual(int(np.argmax(self.m.buf)),650)
        self.assertAlmostEqual(float(self.m.buf.max()),.48,places=6)
        with self.assertRaises(ValueError):
            self.fx.hit(np.zeros(40),.5,-6,'empty')

    def test_template_and_isolated_buses(self):
        with tempfile.TemporaryDirectory() as folder:
            p = Path(folder)
            for file in ['timing.json','sounds.py']:
                src = engine / ('template' if file=='timing.json' else 'template-ricks') / file
                (p/file).write_bytes(src.read_bytes())
            def fake(path):
                return np.full(480000 if Path(path).name=='voiceover.wav' else 4800,.1,dtype=np.float32)
            with patch('mixlib.decode', side_effect=fake):
                result = inspect(p, preview=True)
            self.assertAlmostEqual(result['voice_dbfs'],-20)
            self.assertTrue(-19 < result['music_vs_voice'] < -15)
            self.assertLess(result['events']['first']['effects'],-80)
            self.assertGreater(result['events']['second']['effects'],-12)
            self.assertEqual(len(list((p/'out/.build').glob('*.wav'))),3)
            self.assertFalse((p/'out/final.mp4').exists())


if __name__ == '__main__':
    unittest.main()
