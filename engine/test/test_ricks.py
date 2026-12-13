import json
import shutil
import subprocess
from unittest.mock import patch
import sys
import tempfile
import unittest
from pathlib import Path

engine = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(engine / 'tools'))
import captions
import narrate


class RicksDefaults(unittest.TestCase):
    def test_project_voice_and_override(self):
        d = engine / 'template-ricks'
        name, preset = narrate.project_preset(d)
        self.assertEqual(name, 'alex_story')
        self.assertEqual(narrate.load_preset()[0], name)
        self.assertEqual(preset['voice'], 'yl2ZDV1MzN4HbQJbMihG')
        self.assertEqual((preset['speed'], preset['stability']), (1.12, 0.32))
        self.assertEqual((preset['rate_multiplier'], preset['tempo']), (1.1, 0.845))
        self.assertEqual(preset['provider'], 'elevenlabs')
        self.assertEqual(narrate.project_preset(d, 'fenrir')[0], 'fenrir')
        with tempfile.TemporaryDirectory() as folder:
            self.assertEqual(narrate.project_preset(Path(folder)), narrate.load_preset())

    def test_caption_ink(self):
        self.assertEqual(captions.cap_style('ricks', 1080, 1920)['outline'], 8)
        self.assertEqual(captions.cap_style('toy', 1080, 1920)['outline'], 6)

    def test_timed_lines(self):
        words = [('The', 0, .17), ('box', .19, .39), ('opened.', .43, .9)]
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / 'caption-lines.txt'
            path.write_text('The | box\nopened.')
            groups, srt = captions.timed_lines(path, words, 30, 30)
            self.assertEqual([g[0][1] for g in groups], [0, .19, .43])
            self.assertIn('00:00:00,000 --> 00:00:00,430\nThe box', srt)
            self.assertIn('00:00:00,430 --> 00:00:01,000\nopened.', srt)
            for invalid in ('The | box', 'The | door\nopened.'):
                path.write_text(invalid)
                with self.assertRaises(ValueError):
                    captions.timed_lines(path, words, 30, 30)

    def test_new_and_legacy(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            tools = root / 'engine' / 'tools'
            tools.mkdir(parents=True)
            for name in ('new-video.mjs', 'common.mjs'):
                shutil.copyfile(engine / 'tools' / name, tools / name)
            for name in ('template', 'template-ricks'):
                shutil.copytree(engine / name, tools.parent / name)
            for name, flags in [('501-check', []), ('502-old', ['--legacy'])]:
                subprocess.run(['node', tools / 'new-video.mjs', name, *flags], check=True)
                d = root / 'videos' / name
                self.assertEqual((d / 'style.json').exists(), not flags)
                self.assertEqual("camera: 'travel'" in (d / 'video.js').read_text(), not flags)
                self.assertTrue((d / 'audio' / 'sfx').is_dir())
                self.assertTrue((d / 'scene.js').exists())
                if not flags:
                    self.assertEqual(narrate.project_preset(d)[0], 'alex_story')
                    self.assertIn('makeRicksActor', (d / 'places/main.js').read_text(encoding='utf8'))

    @patch('narrate.subprocess.run')
    def test_default_account(self, run):
        preset = narrate.project_preset(engine / 'template-ricks')[1]
        def reply(**data):
            return subprocess.CompletedProcess([], 0, json.dumps(data))
        run.side_effect = [reply(character_limit=100, character_count=98, tier='free')]
        with self.assertRaisesRegex(SystemExit, '2 credits'):
            narrate.check_elevenlabs(preset, 'hello')
        run.side_effect = [reply(character_limit=100, character_count=0),
                           reply(voices=[{'voice_id': preset['voice']}])]
        narrate.check_elevenlabs(preset, 'hello')
