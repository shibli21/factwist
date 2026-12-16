# Factwist writer

[Browse the 40 scripts and play the videos](library.html) · [File index](REFERENCES.md) · [Writing study](STUDY.md) · [First script](drafts/human-letters/script.md)

## Start a new story

In a new Codex chat opened at the Quipwick root, use the [project skill](../.agents/skills/factwist-writer/SKILL.md).

> $factwist-writer Find a fresh true story with a visible twist. Search the web and YouTube with Agent Reach, reject repeats, and write the strongest one as a Factwist Short.

In Claude Code, ask it to use the [factwist-writer agent](../.claude/agents/factwist-writer.md) with the same brief. Both use [the shared instructions](PLAYBOOK.md). The assistant handles research judgment and writing. The Python helper handles live searches, local matching and mechanical checks.

Each run makes a new folder under `writing/drafts`. Review the [selection notes](drafts/human-letters/research.md), [script and staging](drafts/human-letters/script.md), [spoken copy](drafts/human-letters/voiceover.txt) and [YouTube package](drafts/human-letters/youtube.md) before production. Nothing posts automatically.

## Local tools

Run these from the project root with Python 3.10 or later. Web and YouTube discovery use the installed Agent Reach command. The remaining commands work offline.

```powershell
python writing/storydesk.py web "newly released archive unusual engineering contest"
python writing/storydesk.py youtube "the proposed event and names" --limit 10
python writing/storydesk.py local "people object action outcome"
python writing/storydesk.py check writing/drafts/human-letters
python -m unittest discover -s writing -p "test_*.py"
python writing/library.py
```

Open `writing/library.html` directly in Chrome or Edge. Filter by channel, search a title or a phrase, and click any transcript line to seek. Each video has a plain transcript, SRT captions and word times in JSON. The HTML embeds text and points to the local MP4s. Keep the directory layout intact.

The local videos, transcripts, timings, subtitles and generated player stay outside Git. The index, study, agent, tools, catalog snapshot and sample draft can be versioned. The final command rebuilds the player, file index and subtitles from the existing timed transcripts. It does not download videos. The collection is for writing research only. Do not put competitor narration, scenes or audio into a new episode.
