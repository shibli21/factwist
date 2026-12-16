import io
import json
import unittest
from contextlib import redirect_stdout
from types import SimpleNamespace
from unittest.mock import patch

import library
import storydesk as desk


class TestWriter(unittest.TestCase):
    def test_overlap_is_case_and_punctuation_insensitive(self):
        a = desk.windows("You can’t leave the tiny boat here today!")
        b = desk.windows("Wait. You can't leave the tiny boat here today, sir.")
        self.assertTrue(a & b)
        self.assertFalse(a & desk.windows("you can't leave the tiny boat here"))

    def test_search_failure_is_not_novelty(self):
        result = SimpleNamespace(stdout=json.dumps({"ok": False, "error": {"code": "RATE_LIMITED"}}))
        with patch.object(desk.subprocess, "run", return_value=result):
            with self.assertRaisesRegex(ValueError, "RATE_LIMITED"):
                desk.discover("youtube", "example", 3)

    def test_search_suppresses_duplicate_urls(self):
        item = {"title": "example", "url": "https://example.org/story"}
        result = SimpleNamespace(stdout=json.dumps({"ok": True, "items": [item, item]}))
        with patch.object(desk.subprocess, "run", return_value=result), redirect_stdout(io.StringIO()) as output:
            desk.discover("web", "test", 3)
        self.assertEqual(json.loads(output.getvalue())["title"], "example")

    def test_catalog(self):
        catalog = json.loads(desk.read(desk.HERE / "catalog.json"))
        for channel in desk.CHANNELS:
            ids = catalog[channel]["sample"]
            self.assertEqual(len(set(ids)), 20)
            self.assertTrue(set(ids) <= {r["id"] for r in catalog[channel]["videos"]})
        self.assertNotIn("_pmioleoeAE", catalog["RicksClips3000"]["sample"])
        rows = catalog["SegmentZero"]["videos"]
        self.assertEqual(catalog["SegmentZero"]["sample"], [r["id"] for r in rows[:20]])
        counts = [r.get("views", r.get("views_approx")) for r in rows]
        self.assertEqual(counts, sorted(counts, reverse=True))

    def test_subtitle_end_and_pause(self):
        cues = list(library.captions([dict(start=0, end=.3, word="Here"),
                                      dict(start=1, end=1.5, word=" again")]))
        self.assertEqual(cues, [[0, .3, "Here"], [1, 1.5, "again"]])
        self.assertEqual(library.stamp(60.032), "00:01:00,032")


if __name__ == "__main__":
    unittest.main()
