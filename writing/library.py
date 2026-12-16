"""Rebuild the local study index and subtitle files from the 40 word timing files."""
import json
import re
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent


def stamp(seconds):
    ms = round(seconds * 1000)
    return f"00:{ms // 60000:02}:{ms // 1000 % 60:02},{ms % 1000:03}"


def captions(words):
    group = []
    for i, word in enumerate(words):
        group.append(word)
        last = i == len(words) - 1
        if last or len(group) >= 10 or word["word"].endswith((".", "?", "!")) or (
            words[i + 1]["start"] - word["end"] > .34
        ):
            start = group[0]["start"]
            end = max(start + .05, word["end"])
            yield [start, end, "".join(x["word"] for x in group).strip()]
            group = []


def build():
    catalog = json.loads((HERE / "catalog.json").read_text(encoding="utf8"))
    rows = []
    lines = ["# Factwist reference library", "",
             "[Open the searchable player](library.html) · [Writing study](STUDY.md)", "",
             "Snapshot from 14 December 2026. Local automatic transcripts for analysis. "
             "Numbers and proper names can be wrong. Select a title for the original Short.", ""]
    for name, data in catalog.items():
        label = "Segment Zero" if name == "SegmentZero" else "Rick’s Clips"
        lines += [f"## {label}", "", "Segment Zero is ordered by view counts collected at download."
                  if name == "SegmentZero" else "The project’s first 19 stickman picks plus the next eligible story. No panel comic.",
                  "", "| # | Short | Views¹ | Seconds | Words | WPM | Local files |",
                  "|---:|---|---:|---:|---:|---:|---|"]
        titles = {v["id"]: v for v in data["videos"]}
        sample = []
        for rank, key in enumerate(data["sample"], 1):
            assert re.fullmatch(r"[\w-]{11}", key)
            video = titles[key]
            prefix = f"../research/{name}"
            base = f"{prefix}/scripts/{key}"
            mp4 = f"{prefix}/videos/{key}.mp4"
            assert (HERE / mp4).is_file()
            raw = json.loads((HERE / (base + ".json")).read_text(encoding="utf8"))
            text = (HERE / (base + ".txt")).read_text(encoding="utf8").strip()
            assert text == "".join(x["word"] for x in raw["words"]).strip()
            cues = list(captions(raw["words"]))
            assert all(0 <= a < b <= raw["seconds"] + .5 for a, b, _ in cues)
            assert all(x[1] <= y[0] + .05 for x, y in zip(cues, cues[1:]))
            srt = "\n\n".join(f"{i}\n{stamp(a)} --> {stamp(b)}\n{s}" for i, (a,b,s) in enumerate(cues,1))
            (HERE / (base + ".srt")).write_text(srt + "\n", encoding="utf8")
            n, seconds = len(text.split()), raw["seconds"]
            rate = 60 * n / seconds
            sample.append([n, seconds, rate, sum(x["start"] < 5 for x in raw["words"]),
                           sum(y["start"] - x["end"] >= .3 for x,y in zip(raw["words"], raw["words"][1:]))])
            url = "https://www.youtube.com/shorts/" + key
            title = video["title"]
            views = f"{video['views']:,}" if "views" in video else "—"
            lines.append(f"| {rank} | [{title}]({url}) | {views} | {seconds:.1f} | {n} | {rate:.0f} | "
                         f"[Video]({mp4}) · [Text]({base}.txt) · [SRT]({base}.srt) · [Timing]({base}.json) |")
            rows.append(dict(rank=rank, name=label, title=title, views=views, duration=round(seconds,1),
                             wpm=round(rate), count=n, cues=cues, src=mp4, base=base, url=url))
        print(label, "medians", [round(median(c), 1) for c in zip(*sample)], "words", sum(x[0] for x in sample))
        lines.append("")
    lines.append("¹ View counts are a snapshot. Rick’s selection follows the saved study, so live rankings are omitted.")
    (HERE / "REFERENCES.md").write_text("\n".join(lines) + "\n", encoding="utf8")
    template = (HERE / "player.template.html").read_text(encoding="utf8")
    payload = json.dumps(rows, ensure_ascii=False).replace("<", "\\u003c")
    (HERE / "library.html").write_text(template.replace("/*DATA*/[]", payload), encoding="utf8")


if __name__ == "__main__":
    build()
