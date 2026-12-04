# Ricks Clips: the top 5 Shorts taken apart (rea-video, 2026-12-05)

The five most-viewed Ricks Clips Shorts were downloaded at 1080x1920 and taken apart shot by shot with `rea-video` (no VLM; Claude reviewed every shot by eye, one agent per video). One report per video is in `rea/<id>.md`; the full bundles (frames, stems, word times) are in `rea/<id>/` (not in git). Nobody listened to the audio: the voice, music and sound notes come from separated stems, pitch tracking, loudness measurements, spectrograms and the earlier Gemini notes in `agy/`.

| # | Short | Views | Length | Words | Hook type |
|---|---|---|---|---|---|
| 1 | VS1Z_Q-Klt8 The Ancient Jar That Warned an Empire | 35M | 64.8 s | 235 | baffling act |
| 2 | 7xS87iActkU Why Perfect Railroads Don't Work | 31M | 65.2 s | 218 | baffling act |
| 3 | 0m6G8pDtzNs The Job Nobody Wants in Japan | 19M | 60.1 s | 225 | paradox |
| 4 | Mz72MuPgnGY Why Sailors Carried Storm Oil | 16M | 64.4 s | 246 | baffling act |
| 5 | eQR3pgMiUF0 The Window That Breaks Japan's Gambling Law | 16M | 45.0 s | 161 | paradox |

## 1. How they are made

Four of five are **3D toon renders** (stable geometry through long moves, native 30 fps, crisp spelled text in the world; 85 to 90% confidence each). The jar video is most likely AI stills animated by an image-to-video model (about 70%): its props change design between shots. So the channel's look is a 3D toon render, and our engine (three.js, WebGPU) can match it.

## 2. The look (what "glossy 3D" means here)

| | What all or most share | Our engine today |
|---|---|---|
| Colour | **Saturated**: mean HSV saturation 0.45 to 0.65 per frame, up to 0.85 at night | target 0.31 to 0.36 (muted, matched to Segment Zero) |
| Colour per place | each place has its own colour world, and the story moves between them: warm amber interiors against cold violet or blue nights; sunny blue and orange days | one `GOLDEN` default |
| Light | soft key plus **coloured practicals** (lamps, window shafts, neon) with pools of light; god rays in storms | sun moods only |
| Gloss | **selective**: the hero prop and the characters' bodies are the shiniest things in frame (hot specular streaks, rim highlights); wood, walls and cloth are matte, often hand-painted with brush gradients | everything clear-coat |
| Post | **heavy bloom** on lamps, glints and white heads; **vignette** at night; **depth of field in close-ups only** (wide shots sharp); motion blur | bloom 0.5, vignette 0.08, depth of field everywhere |
| Ink | **thin dark outlines on the world** in 3 of the 4 3D videos (walls, hulls, cabinets, clouds; about 5 px at 1080 wide), thicker on characters (2 to 3% of head width); the railroad video keeps the world unlined. Character lines are near-black or a dark tint of the fill | ink on people only |
| Characters | big white round head, bean or pill body in costume colours (glossy in 2 videos), stick-line limbs, drawn faces with big brows and grit-teeth grins; **cartoon emotion gags**: purple face with steam, sweat drops, hats popping off | the same build; no gag effects |
| Words in the world | **no pill labels in any of the five.** Every fact sits on a prop: a labelled can ("STORM OIL"), a padlock reading LABOR LAW, breakers labelled HOPE / LUNCH / FRIENDS, a calendar, a thermometer, chalked "39 FT", a clipboard reading "GAMBLING: NONE ✓" | navy pill labels |
| Detail | 15 to 30 props per set, many of them jokes | 12+ dressing props |

## 3. The camera

- **Every shot pushes and lands on its noun.** One eased push, crane or dolly per shot, coming to rest exactly as the narrator says the thing ("mouth", "army", "toy", "rubble", "storm oil"). 31 of 42 shots in the storm video push in.
- **Flights are 2 to 12 s, about 12 to 16 per minute** (not 6 to 10). A new subject lands every 1.5 to 2.6 s.
- **The reveal is one long flight**, the longest in the video: 6.7 to 12 s.
- **Joins:** in 4 of 5, mostly **short cross-dissolves of 0.1 to 0.5 s** on a moving camera, laid in the breath gap at a sentence start; hard cuts are rare and saved for the climax (the railroad's last 7 s). The storm video is the exception, with about 34 hard cuts. Whips: 0 to 2 per video. A white flash: once, into the railroad's fireball. Never a fade to black.
- **Ground-level wide lens** with props huge in the foreground; telephoto feel in close-ups; crash-ins on key words.
- **Things in the world change on the word**: the neon turns on at "gambling", each prize lifts on its noun, a man turns to the lens on "tokens".

## 4. The storytelling

Not one formula. What the five share:

1. **First word at 0.0 s, a concrete odd act or a paradox, with the subject already in frame.** Three baffling acts, two paradoxes. Act and threat often share the first sentence ("poured cooking oil into the sea, with pirates close enough to hear him laugh").
2. **"You see" is a tool, not a slot.** It opens the setup in two (3.4 s, 7.3 s) and opens the reveal in three (30 s, 43 s, 49 s).
3. **Opposition takes many forms.** Two committed doubters who mock harder each time (jar: the emperor, then a guard; storm: his own captain, then the pirate); a boss plus a rival who wins first (railroad); no person at all, where isolation or a false alarm does the job (job, gambling).
4. **The viewer is put inside the story** in 2 of 5 ("Imagine your boss...", "So, you win a bucket yourself... you follow him"), and the job video ends showing "you" in the victim's pose.
5. **A planted detail** early that only the reveal explains ("on the side the wind is coming from"; the exchange window already behind the gamblers in frame 1).
6. **A false alarm or proof shot**: a ball falls and the wine stays still; the rival finishes first.
7. **The reveal is shown in the world, never lectured**, in 9 to 13 s: an x-ray inside the hero object, a household analogy (blowing on soup, then dissolve back to the ship), labelled joke props, in-world instruments (calendar, thermometer, calipers, a coin). The railroad never says "thermal expansion".
8. **The reveal may come before the disaster** (railroad: the audience knows, so the crash plays as irony) or after it (jar, storm).
9. **The ending is a complete punchline or the last fact, 0.1 to 0.4 s before the file ends.** No outro, no call to action, **never a question or a broken sentence.** Only one of five is a designed loop (gambling: "nobody gambled" leads back to "Gambling is illegal in Japan", same alley in the first and last frame), and it ends on a full sentence.
10. **Payoff as revenge**: the same wave lifts the hero and crushes the doubter in one frame.

## 5. The voice

- **One young American male narrator**, bright and fairly high (median pitch 183 to 208 Hz, a wide 125 to 290 Hz range), urgent and amused, a smirk on the mocking lines.
- **Pace: 201 to 229 words a minute overall, about 237 to 265 between pauses.** He keeps **short breaths of 0.2 to 0.5 s at sentence ends** (19% of the run time in the gambling video). Our pipeline cuts every pause to 0.06 s, which is a different rhythm.
- **He acts the quoted lines in tone** (a shouted "run!", a smug "See?", a nasal taunt), with no cartoon voices.
- Close, dry, heavily compressed (loudness range 2.4 to 3.2 LU); the mix sits at -14 LUFS.
- A description for ElevenLabs Voice Design, merged from the five: *"Energetic young-adult American male storyteller, bright slightly high register, fast confident delivery with wide expressive pitch, playful smirk on punchlines, short breaths only at sentence ends, acts quoted lines with comic anger or smugness, close dry studio mic, no reverb."*

## 6. Music and sound

- **Music:** a light, whimsical-suspense bed of **plucked or mallet arpeggios** (pizzicato-like, 1 to 5 kHz) over low pulses, some pads; tempo unclear (103 to 140 BPM where measurable). It runs the whole video at **about 17 dB under the voice**, rises about 4 dB at the escalation or disaster, often drops under the reveal, and stops at the end without a long fade.
- **Sound effects:** about 3 to 4 a 10 s (14 to 25 a video), on in-world events and key nouns (clinks, the hook clang, neon switch, calendar flip, groaning metal, the crash). Joins are mostly silent; a continuous ambience bed (sea, storm) where the place has one.
- **Captions:** 1 to 2 words, a heavy rounded sans (Poppins ExtraBold-like), white with a black outline and a drop shadow, centred about 70% down, hard-in, no highlight. Ours already match.

## 7. What we change (applied to `CLAUDE.md`, `docs/house-style.md` and the skills on 2026-12-05)

1. The story is chosen per video from a toolkit (section 4), not a fixed beat table with fixed phrases.
2. Every video ends on a complete punchline or fact; a loop is optional and only as an echo or cycle in a full sentence.
3. Facts go on props in the world; pill labels only where no prop can carry the number.
4. 12 to 16 flights a minute's video, each landing on its noun; the reveal is the longest flight; joins are mostly short cross-dissolves (a new `dissolve` join in the engine).
5. The look moves to the Ricks Clips render: saturated colour worlds per place, coloured practical light, selective gloss, stronger bloom and vignette, depth of field in close-ups, an optional thin ink line on the world, emotion gags.
6. The voice keeps 0.2 to 0.4 s breaths at sentence ends instead of 0.06 s.
7. The music bed is a plucked or mallet suspense bed about 17 dB under the voice.

## Limits

- Five videos from one channel; what made them popular cannot be separated from their stories.
- Nobody listened to the audio; genre, effect types and the voice's sex and accent rest on measurements and Gemini's earlier notes.
- rea-video ran out of memory on two videos (stem separation, frame reading); those parts were re-run or measured by hand. Its own verdicts were wrong in places (code render, live action) and were corrected by eye.
