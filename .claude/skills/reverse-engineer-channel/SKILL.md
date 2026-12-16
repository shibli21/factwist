---
name: reverse-engineer-channel
description: Use when the user wants to reverse engineer a YouTube channel into what works for it, from formats, title and thumbnail formulas, hook formulas and script structure to how it earns, plus what does not work. Runs on Claude Code's own tools and free public YouTube reads; no TubeLab or other paid service.
license: MIT
metadata:
  author: tubelab
  version: "6.4-local.1"
  based_on: TubeLabHQ/youtube-research-skills reverse-engineer-channel 6.4, rewritten 2026-11-23 to run without the TubeLab MCP
---

# Reverse Engineer Channel

## Saved Rick’s stickman camera study

When updating Quipwick’s Rick’s style, use the [saved top 20](../../../research/RicksClips3000/top20.txt) only. Verify rank 20 is the panel comic and exclude it. Keep the 19 stickman IDs in rank order. Run [rhythm.py](../../../research/RicksClips3000/rhythm.py) on their local videos. Check the underlying shots around long quiet runs, brisk crossings and edits. Report the tracker coverage and distinguish tracked picture movement from authored camera coordinates. Use hand-timed take counts only for the films actually annotated. Keep the comparison, original staging decisions and per-film CSV together in the [study](../../../research/RicksClips3000/style-study.md). Use these findings to guide an original story. Never copy a clip, character or soundtrack.

## Overview

One channel taken apart into formulas the user can reuse. A formula is a pattern, not a quote: a title with its slots, a thumbnail as its parts. Everything is read from public YouTube pages with Claude Code's own tools, so a run costs nothing and needs no account.

**What this version cannot know:** audience age, gender, income and region, AdSense status and RPM are not public, so never estimate them. There is no index of similar channels either; "wins elsewhere" is checked with a few title searches, which is a spot check, not a census. Say so in the report.

## Tools

Run the helper with `python` from this skill's folder. It wraps `yt-dlp` and prints JSON.

| Need | Command |
|---|---|
| A channel's latest long videos, with views, average, ratio, outlier flag and neighbour blocks | `python scripts/yt.py list @handle --out WORK/long.json` |
| The same for its Shorts | `python scripts/yt.py list @handle --shorts --out WORK/shorts.json` |
| Exact date, description, tags, likes, comment count, chapters | `python scripts/yt.py video ID [ID ...]` |
| An opening, or a full transcript, with times | `python scripts/yt.py transcript ID --seconds 30` (drop `--seconds` for all of it) |
| Numbered thumbnail contact sheets | `python scripts/yt.py sheet WORK/long.json --out WORK/sheets`, then view each sheet with Read |
| Videos on other channels that use a title pattern | `python scripts/yt.py search "pattern words" --limit 20` (add `--shorts` to keep videos of 3 minutes or less; search does not mark Shorts, so confirm on the channel's Shorts list) |

- `WORK` is a folder in the user's project, such as `research/<handle>/`. Keep the JSON and sheets there; never inside the skill.
- The list holds the latest 120 by default. Its dates are approximate and missing for Shorts; read a video for its exact date.
- Use WebSearch for what a description does not show, such as a sponsor's or product's page. Use the browser tools only if a page must be seen.
- If `yt-dlp` fails on every call, update it (`yt-dlp -U`) before concluding the channel is unreadable. If a video has no captions, say so and pick another; do not invent an opening.

## Workflow

1. If the user names their own channel or market, aim learnings at it.
2. Read the channel's long-form list and its Shorts. Whichever tab carries most of the channel's views is the main sample; on a Shorts-first channel, run every step below on the Shorts and report the long videos in one line.
3. Find the outliers: videos the list flags `outlier` (at least twice the list's average views), or the three highest. Compare the `blocks` medians. A turning point is a lasting jump or fall in the median after something changed.
4. View every thumbnail, on numbered contact sheets.
5. Group the videos into formats: ideas that can be remade with a twist, even if used once. Count how many of its videos have `beats_neighbours` true, as older videos had longer to gain views. Rank videos the same way.
6. Check whether each format travels. Search its title formula with the slots filled two different ways. For each hit on another channel, list that channel and count the hit only if it has at least twice that channel's average views and runs the format, not recaps it. Two or more such channels means it travels. Check at most six other channels in a run.
7. Find what does not work: the formats, topics and habits of the weakest videos. Skip last month's uploads and channel updates.
8. Read the first 30 seconds of the five best videos and two weak ones; for Shorts, the first 5 seconds. Name each opening's beats in general words, such as setup, stakes or twist. A hook formula is a beat order two strong openings share.
9. Read full transcripts of three best videos, one per format. Mark each beat and its time, and keep the layout they share.
10. Find how it earns, from its channel description, the descriptions of its ten best and five newest videos, pinned links and sponsor reads in the transcripts.
11. Write five learnings, best first. Each ends with a prompt to paste, and names a skill only if that skill is installed in this workspace. Tag every format, hook, script and learning "anyone can copy" or "needs their asset" (job, life, credentials, fame, budget, access or hard skill).

## Output Format

```markdown
# 🔬 Reverse Engineering: [{channel}]({url})

- **Why it works:** {one sentence, with numbers}
- **Sample:** the latest {n} long videos, from {month year} to {month year} · {n} thumbnails viewed · {n} openings and {n} full scripts read
- **Shorts:** {how they do next to the long videos, or "none posted"}
- **Start with:** {the one learning to act on this week}

## 📈 Outliers

{n} of {n} videos have at least twice the channel's average views.

[![]({thumbnail})]({video url}) [![]({thumbnail})]({video url}) [![]({thumbnail})]({video url})

1. [{title}]({video url}) · {views, ratio} · {its format}

- **Turning point, {month year} · {what changed}:** median views went from {views} to {views} · [{title}]({video url})

## 🧩 Formats That Work

A video beats its neighbours when it has more views than the median of the videos published around it.

### 1. {Format name} · {n} of {n} beat their neighbours

[![]({thumbnail})]({video url}) [![]({thumbnail})]({video url}) [![]({thumbnail})]({video url})

- **Topics:** {the topics it covers, best first}
- **Title formula:** "{the pattern with every slot in square brackets, such as "[Number] Days In [Place]"}" · [{title}]({video url}) · {views, ratio}
- **Thumbnail formula:** {the parts a viewer can point at, each a few words in square brackets, such as "[face, shocked, centre] + [object, oversized, left] + [price in white, top right]"}
- **Length:** {usual length}
- **Wins elsewhere:** {n} of {n} channels checked · [{title}]({video url}) · [{channel}]({url}) · {ratio}, or "not found in {n} searches"
- **Who can copy it:** {"anyone can copy" or "needs their [asset]"} · {why, in a few words}

## 🚫 What Doesn't Work

### 1. {Format, topic or habit} · {n} of {n} beat their neighbours

[![]({thumbnail})]({video url})

- **What it is:** "{title pattern, slots in square brackets}" · {thumbnail in a few words}
- **Proof:** [{title}]({video url}) · {views, ratio, date}
- **How it differs:** {what the formats that work have and this lacks}

## 🎣 Hook Formulas

### 1. {Formula name} · {n} of {n} strong openings

- **Structure:** {beat} → {beat} → {beat}
- **Runs:** the first {n} seconds
- **Weak videos:** {whether the weak openings read use it too}
- **Who can copy it:** {"anyone can copy" or "needs their [asset]"} · {why, in a few words}

<details>
<summary>Example: {title}</summary>

[{title}]({video url}) · {views, ratio}

- **{Beat}:** "{its words}"

</details>

## 🎬 Script Structure

- **Layout:** Hook 0:00 → {beat} {when} → ... → {ending} {when}
- **What repeats:** {the device every script reuses, and how often}
- **How it ends:** {one sentence}
- **Who can copy it:** {"anyone can copy" or "needs their [asset]"} · {why, in a few words}

<details>
<summary>Example: {title}</summary>

[{title}]({video url}) · {views, ratio, length}

| Time | Beat | What happens |
|---|---|---|
| [{m:ss}]({link to that moment}) | {type} | {a few words} |

</details>

## 💰 How It Earns

| Method | Offer | Where it shows |
|---|---|---|
| {product, merch, newsletter, course, membership, community, app, sponsor or affiliate: check each} | [{offer or brand}]({url}) | [{title}]({video or moment url}) · {in the description, or said in the video} |

- **Not public:** audience age, gender, income and region, AdSense status and RPM. This report does not estimate them.
- **Not found:** {the methods looked for and not seen}

## 🧠 Learnings

1. **{What to copy}**
   - **Proof:** [{title}]({video url}) · {views, ratio, date}
   - **Who can copy it:** {"anyone can copy" or "needs their [asset]"} · {why, in a few words}
   - **Run next:** {`skill`, if one is installed for it} · "{a prompt the user can paste, with [square brackets] for what they fill in}"

- ❌ **Needs their asset: {move}** · {the asset it needs and why it will not carry over, with proof}
```

- Length: about 1,700 words. Up to six outliers, three turning points, four good formats, three bad ones, three hook formulas, one script example and ten ways it earns.
- Language: plain words and short, complete sentences. Nothing compressed.
- Bullets: one fact each, under 25 words, except quotes, verbatim titles, formulas and prompts. No extra sections or bullets.
- If it runs long, cut whole items, never proof.
- Links: link every video, channel, moment, brand and offer you cite, built from IDs, handles and links in the data. Never guess one.
- Thumbnails: the 320px `mqdefault.jpg` image, linked to its video, on its own line.
- Quotes: only in the examples, word for word, with misspelt names fixed. Never paste a full transcript.

## Common Pitfalls

- One hit can be a format, but not a turning point.
- Do not study only the hits. A trait the worst videos share is not why the best ones won.
- Do not state a cause as fact. The data shows what changed, not why viewers came.
- Do not call a search hit an outlier from its view count alone. Read that channel's list first.
- Do not fill a gap with a guess. Write "not found" or "not public".
