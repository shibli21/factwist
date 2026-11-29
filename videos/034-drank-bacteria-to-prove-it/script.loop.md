# 034 — loop rewrite (writing-shorts-scripts, write mode)

Draft for approval. Nothing else in this folder was changed; `voiceover.txt`, `script.md` and the build still hold the old version.

**Promise:** why a doctor drank a brew of living stomach bacteria (and why ulcers kept coming back).
**Payoff:** the germ hides under the stomach's mucus, where acid can't reach it, so acid pills healed ulcers but left the germ, and the ulcers came back; today antibiotics cure most of them.

## 1. Voiceover

A doctor drank a brew of living stomach bacteria, on purpose. You see, in 1982, doctors knew what caused stomach ulcers. Stress, and too much acid. Pills could heal an ulcer, but it often came back. In Perth, pathologist Robin Warren kept finding tiny spiral bacteria in inflamed stomachs. A young doctor, Barry Marshall, thought the spirals were doing the damage. A senior doctor laughed. Nothing lives in stomach acid. Most of Marshall's papers were rejected. He tried to infect piglets. It didn't work. Then the critics doubled down. The germs just move in after the damage. So in 1984, Marshall made himself the test animal. First, a camera down his throat showed a healthy stomach. Now he drank the brew in one gulp. Days later, he woke up and ran to the bathroom to throw up. A second look found his stomach lining red and inflamed, and teeming with spirals. The germ had come first. Here's the trick. The stomach coats its wall in a layer of mucus. The spirals hide under it, where the acid can't reach them. So acid pills healed ulcers, but the germ stayed, and the ulcers came back. In 2005, Marshall and Warren won the Nobel Prize. Today, most ulcers are cured with a short course of antibiotics. All because

**216 words. Estimated length 60.0 s:** 216 ÷ (222 ÷ 60) = 58.4 s of speech, plus 25 gaps × 0.06 s = 1.5 s, plus the 0.1 s tail. The paragraph ends without a full stop on purpose (see Seam).

## 2. Beat table

Times are estimates at 222 wpm with 0.06 s gaps.

| Time (s) | Line | On screen | Join | Open loop |
|---|---|---|---|---|
| 0.0–3.0 | A doctor drank a brew of living stomach bacteria, on purpose. | Lab: Marshall lifts the beaker of brown broth and drinks it (opening pose: beaker just under his chin, camera pushing in across the bench) | (hook) | Opens Q1: why would he drink it? |
| 3.0–7.1 | You see, in 1982, doctors knew what caused stomach ulcers. Stress, and too much acid. | Perth, outside Royal Perth Hospital: the doctor points at the businessman's head (STRESS), holds out the antacid (ACID) | because | Q1 open |
| 7.2–9.9 | Pills could heal an ulcer, but it often came back. | The patient swallows a pill; a red ulcer spot on an x-ray stomach shrinks, then comes back | but | Opens Q2: why does it come back? |
| 10.0–16.8 | In Perth, pathologist Robin Warren kept finding tiny spiral bacteria in inflamed stomachs. A young doctor, Barry Marshall, thought the spirals were doing the damage. | Pathology lab: Warren at the microscope, spirals on the monitor; Marshall walks in, points | therefore | Opens Q3: are the spirals the cause? |
| 16.8–19.3 | A senior doctor laughed. Nothing lives in stomach acid. | Meeting room: the sceptic taps the glass stomach of acid and laughs | but | Q3 open, now contested |
| 19.4–23.3 | Most of Marshall's papers were rejected. He tried to infect piglets. It didn't work. | Papers stamped REJECTED; a pen of piglets, a clipboard with a cross | therefore / but | Q3 open; Marshall is losing |
| 23.4–26.9 | Then the critics doubled down. The germs just move in after the damage. | The sceptic at the flip chart taps DAMAGE, then BACTERIA (DAMAGE FIRST?) | but (re-hook, 39–45%) | Q3 sharpened: which came first? |
| 27.0–34.4 | So in 1984, Marshall made himself the test animal. First, a camera down his throat showed a healthy stomach. Now he drank the brew in one gulp. | Lab, 1984: Marshall taps his chest; colleague with NORMAL STOMACH report; the drink | therefore | Q1 starts to close (this is why he drank); Q3 open |
| 34.5–38.0 | Days later, he woke up and ran to the bathroom to throw up. | Flash, DAYS LATER: Marshall hunched, hands on stomach, running for the door | therefore | Opens Q4: is it the germ? |
| 38.0–43.2 | A second look found his stomach lining red and inflamed, and teeming with spirals. The germ had come first. | Endoscopy room: BEFORE (pink) and AFTER (red, spirals) monitors; INFECTION FIRST | therefore | Closes Q3 and Q4; Q2 still open |
| 43.3–49.9 | Here's the trick. The stomach coats its wall in a layer of mucus. The spirals hide under it, where the acid can't reach them. | Reveal: the cut-away stomach wall, blue mucus layer, acid drops splashing on it, spirals corkscrewing beneath (72%) | because | Closes "Nothing lives in acid" |
| 50.0–53.8 | So acid pills healed ulcers, but the germ stayed, and the ulcers came back. | Same block: acid layer thins (pills), lining heals, spirals still under the mucus, lining reddens again | therefore | Closes Q2 |
| 53.8–56.2 | In 2005, Marshall and Warren won the Nobel Prize. | Prize stage: the two hold up medals | therefore | — |
| 56.3–59.9 | Today, most ulcers are cured with a short course of antibiotics. All because | Cut back to the lab (seam shot, below): camera pushes in across the bench to the opening pose; pill TODAY: ANTIBIOTICS leaves before the last 0.5 s | therefore + seam | Bridge into the hook |

## 3. Seam

- **Seam line:** "All because" → "A doctor drank a brew of living stomach bacteria, on purpose." Read across the join: "Today, most ulcers are cured with a short course of antibiotics. All because a doctor drank a brew of living stomach bacteria, on purpose."
- **Loop type:** sentence bridge. The payoff has fully landed in the sentence before; the tag is 2 words and carries no new information.
- **Shot note (frame seam):** the final line cuts back to the opening place, the lab (flight 1). The closing shot starts further back on the same line as the opening push (across the near bench toward Marshall) and pushes in at the opening speed, arriving at the opening pose (position, target, fov) on the last frame, so frame 1's push continues it. Marshall is in his frame-1 pose: standing behind the culture bench, beaker of brown broth raised just under his chin, broth level full. The world matches frame 1: beaker full, calendar JULY 1984, same light (`LAB`). No changed detail. Every pill is gone before the last 0.5 s; the caption on the last frame is "because", the next is "A doctor".
- **Sound note:** first word at 0.0 s; the last word ends 0.1 s before the cut (the loop decision). Music bed (`bgm-decisions.mp3`) runs to the end with no fade: cut its end on a bar line whose next bar is the bed's opening bar, at the same level as the start (about -24 dB). The lab room tone at the end matches its level at 0.0 s. No sting, no reverb tail; at most a 10 ms ramp at the last sample to avoid a click.
- **Clashes with channel rules (keep the rule until the user decides):**
  1. CLAUDE.md "video length = narration + 0.5 s", and `narrate.py` sets `frames` that way. The loop needs narration + 0.1 s. Smallest change: set `frames` in `timing.json` by hand after narration (last word end + 0.1 s), or add a `--tail 0.1` option to `narrate.py`.
  2. CLAUDE.md music "fading only in the final second". The loop needs no fade and an end on a bar line. Smallest change: drop the fade in `sounds.py` for looped videos and trim the bed's start offset so the video's end falls on a bar line.
  3. The bridge tag needs the voice still rising on "because". The Fenrir delivery is locked and may close the paragraph with a falling full stop. Smallest change: keep the text ending without a full stop (as written), check the take's last 0.5 s by ear and pitch track; if it falls, use echo alternate ending "Today, most ulcers are cured with a short course of antibiotics." with no tag (ending stands alone) and accept a softer seam.
  4. `narrate.py`'s word check may flag the unpunctuated end; it compares words, so it should pass.

## 4. Hook alternates (A/B, same body)

1. **Paradox:** "Pills could heal a stomach ulcer. Yet it kept coming back." (11 words; payoff: the germ stayed under the mucus.)
2. **If you, then this:** "If you had a stomach ulcer in 1982, doctors blamed your stress." (12 words; payoff: it was a germ.)

## 5. Audit

```
Script: 034 loop    Words: 216    Est. length: 60.0 s    Verdict: PASS
```

| Check | Result | Line | Fix |
|---|---|---|---|
| H1 | pass | First word "A" at 0.0 s, no intro | |
| H2 | pass | "A doctor" | |
| H3 | pass | drinking living bacteria, on purpose: filmable and wrong | |
| H4 | pass | Q: why drink it? Answered: to prove the germ comes first, which explains why ulcers came back | |
| H5 | pass | 11 words; word captions burned in | |
| C1 | pass | every join is because / but / therefore (table column); the old "Here is the trick" signpost kept as the channel's reveal cue | |
| C2 | pass | longest sentence 3.8 s; new image at each row | |
| C3 | pass | Q1 to Q4 stacked; Q2 stays open until 53.8 s | |
| C4 | pass | "Then the critics doubled down" at 39–45% | |
| C5 | pass | goal: Marshall; against him: the senior doctor ("Nothing lives in stomach acid.") and the critics ("The germs just move in after the damage."), both spoken in scene | |
| L1 | pass | every sentence has a person, object or act; "doctors knew what caused stomach ulcers" is shown as the doctor pointing at STRESS and ACID | |
| L2 | pass | all ≤14 words, most ≤12 | |
| L3 | pass | no repeats; "Here's the trick" is the only signpost (channel habit, opens the reveal) | |
| L4 | pass | 1982, Perth, Robin Warren, Barry Marshall, 1984, piglets, 2005, Nobel | |
| P1 | pass | reveal starts at 43.3 s of 60.0 (72%) | |
| P2 | pass | "The spirals hide under it, where the acid can't reach them. So acid pills healed ulcers, but the germ stayed, and the ulcers came back." | |
| P3 | pass | answers why he drank and why ulcers returned | |
| P4 | pass | ends on the seam tag; no outro | |
| P5 | pass | bridge reads as one sentence; ending complete without it | |
| P6 | pass | shot note, sound note and four clashes above | |
| N1 | pass | 60.0 s (55–70) | |
| N2 | pass | 216 words (210–230) | |

Biggest single fix (from the old script): the doubter is now committed and in scene, and the reveal states the cause plainly (mucus shield, so the germ survived acid pills).

## New facts and sources

All checked 2026-11-29; the rest of the facts are as in `script.md` / `facts.md`.

| New claim | Source |
|---|---|
| In 1982 the cause of ulcers was "already known": excess acid from stress, personality, smoking (wording "doctors knew") | [Marshall, Nobel lecture (PDF)](https://www.nobelprize.org/uploads/2018/06/marshall-lecture.pdf), already in `facts.md` |
| Acid-blocking pills could heal ulcers but they frequently relapsed, because the bacteria and inflammation remained | [Nobel press release, 3 Oct 2005](https://www.nobelprize.org/prizes/medicine/2005/press-release/) |
| Most of Marshall's work was rejected for publication (1984) | [Marshall, Nobel biography](https://www.nobelprize.org/prizes/medicine/2005/marshall/biographical/): "most of my work was rejected for publication" |
| He tried to infect piglets and it failed | [Wikipedia, Barry Marshall](https://en.wikipedia.org/wiki/Barry_Marshall); [Penn State profile](https://www.psu.edu/news/research/story/gut-instincts-profile-nobel-laureate-barry-marshall) ("it had gotten nowhere"); Nobel biography ("unsuccessfully attempting to infect an animal model") |
| He drank it "in one gulp"; about day 5 to 8 he woke nauseated and ran to the bathroom to vomit | Nobel lecture (quoted in `facts.md`) |
| Today ulcers are cured by a short course of antibiotics (with acid inhibitors); H. pylori causes over 90% of duodenal and up to 80% of gastric ulcers ("most ulcers") | Nobel press release |

Left out: the year of the piglet work (1984 in most accounts, 1994 in one transcript), the ethics committee and his wife not being told, the bottom-10% abstract ranking (not re-checked).

## Wording to watch

- "doctors knew" is ironic (Marshall's own scare quotes). If the take reads it flat, it still works because the next lines overturn it.
- "A senior doctor laughed. Nothing lives in stomach acid." and "The germs just move in after the damage." are dramatised lines for documented objections; the sceptic is a composite (pill: A SCEPTIC).
- "Pills could heal an ulcer" means acid-blocking pills; show an antacid / acid-blocker bottle, not antibiotics.
- "The germ had come first" holds for gastritis in one person. The AFTER screen shows inflammation, never an ulcer crater.
- "most ulcers are cured with a short course of antibiotics": the treatment also includes acid inhibitors; "most" follows the press release figures.
- "a camera down his throat" is the endoscope; show the scope, not a swallowed camera pill.
- The final "All because" must not end with a full stop in `voiceover.txt`.
