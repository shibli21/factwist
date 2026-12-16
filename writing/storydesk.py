"""Factwist writer tools. Python 3.10+. Search is the only online command."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CHANNELS = ("SegmentZero", "RicksClips3000")
STOP = set("the that this when which why how from with your into they their them and are for was you his her our had who but than out one two she were have what".split())


def read(path):
    return path.read_text(encoding="utf-8-sig").strip()


def words(text):
    return re.findall(r"[a-z0-9]+(?:'[a-z0-9]+)*", text.lower().replace("’", "'"))


def discover(channel, query, limit):
    result = subprocess.run(["agent-reach", channel, "search", query, "--limit", str(limit)],
                            capture_output=True, encoding="utf-8", errors="replace", timeout=150)
    if not result.stdout.strip():
        raise ValueError("No Agent Reach response. Check agent-reach doctor --text")
    data = json.loads(result.stdout.strip().splitlines()[-1])
    if not data.get("ok"):
        err = data.get("error") or {}
        raise ValueError(f"{err.get('code')} {err.get('message')} {err.get('hint')}")
    seen = set()
    for row in data["items"]:
        url = row.get("url")
        if not url or url in seen or urlsplit(url).scheme not in ("https", "http"):
            continue
        seen.add(url)
        print(json.dumps(dict(title=row.get("title"), url=url, date=row.get("published_at"),
                              preview=" ".join((row.get("text") or "").split())[:320]), ensure_ascii=False))
    if not seen:
        print("No usable results. Try a broader query. This does not prove novelty.", file=sys.stderr)


def libraries():
    catalog = json.loads(read(HERE / "catalog.json"))
    for name in CHANNELS:
        directory = ROOT / "research" / name
        for video in catalog[name]["videos"] + json.loads(read(directory / "shorts.json"))["videos"]:
            yield name + "/" + video["id"], video["title"]
    for path in [ROOT / "ideas.md", ROOT / "videos/ideas.md",
                 *ROOT.glob("research_notes/**/*.md"), *ROOT.glob("backlog/*"),
                 *ROOT.glob("videos/*/voiceover.txt"), *HERE.glob("drafts/*/voiceover.txt")]:
        if path.is_dir():
            yield str(path.relative_to(ROOT)), path.name.replace("-", " ")
        elif path.is_file():
            for line in read(path).splitlines():
                if line.strip():
                    yield str(path.relative_to(ROOT)), line


def shortlist(query):
    keys = {w for w in words(query) if len(w) >= 3} - STOP
    if not keys:
        raise ValueError("Give a name, object and action")
    best = {}
    for label, line in libraries():
        hits = keys.intersection(words(line))
        if hits and len(hits) > best.get(label, (0,))[0]:
            best[label] = len(hits), sorted(hits), line[:130]
    for label, (count, hits, line) in sorted(best.items(), key=lambda pair: -pair[1][0])[:12]:
        print(f"{count}/{len(keys)}  {label}  {', '.join(hits)}  |  {line}")
    if not best:
        print("No local keyword hits. Review synonyms, the actual mechanism and live results.")


def windows(text, size=8):
    tokens = words(text)
    return set(zip(*(tokens[i:] for i in range(size))))


def check(draft, wpm):
    voice = draft / "voiceover.txt"
    text = read(voice)
    n = len(text.split())
    duration = n * 60 / wpm
    print(f"{n} words, estimated {duration:.1f}s at {wpm} wpm")
    issues = []
    if not (160 <= n <= 240 and 45 <= duration <= 65):
        issues.append("Outside the house duration or word range")
    if "\n" in text or not text.rstrip('”"’').endswith((".", "!", "?")):
        issues.append("Use one paragraph ending on a full sentence")
    if not (draft / "script.md").is_file() or not (draft / "youtube.md").is_file():
        issues.append("Missing script.md or youtube.md")
    else:
        script = read(draft / "script.md")
        if text not in script:
            issues.append("Narration in script.md differs from voiceover.txt")
        urls = re.findall(r"https?://[^)\s]+", script)
        if len({urlsplit(u).hostname for u in urls}) < 2:
            issues.append("Check the fact map and include at least two source domains")
        title = read(draft / "youtube.md").split("\n")[0].lstrip("# ").strip()
        if not title or len(title) >= 50:
            issues.append("Use a YouTube title under 50 characters")
    refs = []
    catalog = json.loads(read(HERE / "catalog.json"))
    for name in CHANNELS:
        folder = ROOT / "research" / name / "scripts"
        files = [folder / f"{key}.txt" for key in catalog[name]["sample"]]
        available = [f for f in files if f.is_file() and len(read(f).split()) > 50]
        if len(set(available)) != 20:
            issues.append(f"Incomplete {name} transcript library ({len(set(available))}/20)")
        refs.extend(available)
    refs += list(ROOT.glob("videos/*/voiceover.txt")) + list(HERE.glob("drafts/*/voiceover.txt"))
    candidate = windows(text)
    checked = Counter()
    for ref in refs:
        if ref.resolve() == voice.resolve():
            continue
        checked[ref.relative_to(ROOT).parts[0]] += 1
        if candidate & windows(read(ref)):
            issues.append(f"Shared sequence of 8+ words with {ref.relative_to(ROOT)}. Review and rewrite.")
    print("Compared against", dict(checked))
    if issues:
        raise ValueError("\n".join(issues))
    print("Mechanical checks passed. Review facts, novelty, pacing and payoff by ear.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    actions = parser.add_subparsers(dest="action", required=True)
    for name in ("web", "youtube", "local"):
        cmd = actions.add_parser(name)
        cmd.add_argument("query")
        if name != "local":
            cmd.add_argument("--limit", type=int, default=8, choices=range(1, 21))
    audit = actions.add_parser("check")
    audit.add_argument("directory", type=Path)
    audit.add_argument("--wpm", type=int, default=215)
    args = parser.parse_args()
    if args.action == "check":
        if args.wpm <= 0:
            parser.error("WPM must be positive")
        check(args.directory, args.wpm)
    elif args.action == "local":
        shortlist(args.query)
    else:
        discover(args.action, args.query, args.limit)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    try:
        main()
    except (OSError, ValueError, subprocess.TimeoutExpired) as exc:
        sys.exit(str(exc))
