# QA report: 046-street-safer-than-hospital

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong riddle structure and seamless loop, but needs fixes for a narration slip ('stopped' for 'scoffed'), a missing scalpel on Jakob's nick, the sink faucet blocking the surgeon's face, and several clipped faces and pill labels.

Audio: Narration is clear at -14.3 LUFS with a steady suspense bed, but the stand-in voice says 'stopped' instead of 'scoffed' at 39.6 s, and Jakob's scalpel nick at 26.5 s lacks a sharp metallic SFX.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | high | 39.6-40 s | s8 | narration | At 39.6 s the narrator says 'One professor stopped' instead of 'One professor scoffed', contradicting the on-screen caption 'scoffed.'. | Swap in the ElevenLabs Bright voiceover or re-record 39.26-40.0 s so the narrator clearly says 'One professor scoffed' to match the caption 'scoffed.'. |
| r1-2 | high | 13.5-16.8 s | s2 | labels | The `1 IN 10 DIED` pill is clipped in half at the top-right edge of the frame from 13.5 to 16.5 s. | Re-anchor the `1 IN 10 DIED` pill in screen-safe top-right space (or lower its 3D anchor by 0.4 m) from 11.8 to 16.8 s so the entire pill stays inside the frame as the camera pushes past Ward 1. |
| r1-3 | high | 26.5-27.5 s | s5 | story | No scalpel is visible in the student's hand or on the table when the narrator says 'nicked by a student's scalpel', making the injury beat unclear. | Place a gleaming silver scalpel in the student's right hand and animate it slipping onto Jakob's left hand at 26.2-26.6 s so the viewer sees the nick. |
| r1-4 | high | 56-59 s | s10 | picture | The stainless steel faucet spout cuts directly across the surgeon's nose and mouth for the entire shot, obstructing her face. | Raise the camera 0.25 m and lower the scrub sink faucet spout by 0.2 m in `s10` (55.56-59.15 s) so the tap sits below the surgeon's chin and never blocks her face. |
| r1-5 | medium | 0-6.46 s | s1 | picture | The older woman on the right edge has half her head and face clipped by the right border throughout the flight. | Move the older woman on the right 0.4 m left in `s1` (0.00-6.46 s) and `back` (59.15-61.43 s) so her full face stays inside the right edge. |
| r1-6 | medium | 14-17.1 s | s2 | picture | Foreground faces clip off the bottom edge at 14.0-14.5 s, and from 15.0 to 17.0 s the Ward 2 mother shows only the back of her head. | Step the brown-suit doctor and worried mother slightly aside at 12.5 s so their heads do not clip at the bottom edge, and turn the Ward 2 mother 3/4 toward the camera from 15.0 to 17.1 s instead of showing the back of her head. |
| r1-7 | medium | 26.5-30.28 s | s5 | picture | Pushing in on Jakob clips both Semmelweis's face (left) and the student's face (right) in half from 26.5 to 30.0 s, and the `SAME FEVER` pill clips off the top-left edge at 29.5 s. | Widen `s5` to FOV 48 and stop the push earlier at 26.5 s so Semmelweis and the student stay inside the frame, and move the `SAME FEVER` pill anchor 0.35 m right and 0.25 m down at 29.3 s. |
| r1-8 | medium | 26.5-27 s | s5 | sfx | Missing scalpel nick and gasp sound effect at 26.5 s when Jakob is cut. | Add a sharp metallic scalpel clink and quick gasp SFX at 26.5 s when Jakob is nicked. |
| r1-9 | medium | 33-38.2 s | s8 | picture | Semmelweis's face is clipped in half on the left edge at 33.0 s, and the `JULY: ABOUT 1` pill clips at the top edge at 37.5-38.0 s. | Shift Semmelweis 0.3 m right at 30.3-33.4 s so his face is unclipped, and lower the `JULY: ABOUT 1` pill anchor 12% below the top edge from 37.0 to 38.2 s. |
| r1-10 | medium | 34-38.2 s | s8 | camera | From 34.0 to 38.0 s the camera pushes down the aisle for 4 seconds with static background characters and nothing new in view besides two swapping pills. | Animate mothers sitting up with babies along the Ward 1 beds and speed up the aisle push between 33.5 and 38.0 s so the two professors grow into frame sooner. |
| r1-11 | medium | 48.5-51.5 s | s7 | picture | Both students show the backs of their heads for 1.5 s (48.5-50.0 s), no mothers are visible when they arrive to examine them, and `ON THEIR HANDS` clips at the top-left at 51.0 s. | Track the students at a 3/4 front-side angle from 48.0 to 50.0 s, frame a Ward 1 bed with a mother behind them at 50.3 s, and center `ON THEIR HANDS` inside the top margin. |
| r1-12 | medium | 51.8-53.8 s | s7b | picture | The midwife is clipped on the left edge facing away for the first 1.2 s, and `NEVER TOUCHED THE DEAD` clips at the top edge at 53.0-53.5 s. | Place the midwife 0.4 m further right facing 3/4 forward at 51.55 s, and lower the `NEVER TOUCHED THE DEAD` pill 10% below the top edge at 52.8-53.8 s. |
| r1-13 | medium | 54.5-55.56 s | s9 | picture | Both mocking professors on the left and right edges have their hats and faces clipped by the frame borders throughout `s9`. | Widen `s9` to FOV 48 or move both laughing professors 0.3 m inward toward Semmelweis so their hats and faces stay inside the frame. |
| r1-14 | medium | 58-59 s | s10 | labels | The `WASHING HANDS` pill is clipped off the top-right edge of the frame at 58.0-58.5 s. | Center the `WASHING HANDS` pill above the surgeon's head at 57.6-59.0 s so it does not clip off the top-right edge. |
| r1-15 | low | 22-23 s | s4 | acting | The mother on the street handcart turns the back of her head to the camera from 22.0 to 23.0 s. | Keep the street mother turned 3/4 toward Semmelweis and the camera from 21.8 to 23.2 s so she never shows the back of her head. |
| r1-16 | low | 17.5-18.3 s | s3 | acting | Semmelweis's head is bowed so low from 17.1 to 18.2 s that only the top of his head is visible behind the lectern. | Raise Semmelweis's initial head tilt by 15 degrees from 17.1 to 18.3 s so his eyes and brow are visible behind the lectern. |

Flight scores: s1 4, s2 3, s3 4, s4 4, s5 2, s8 3, s6 5, s7 3, s7b 3, s9 3, s10 2, back 4

- **s1** (4): Dusk cobblestone street outside Vienna General Hospital's iron gate, lit by a warm gas streetlamp. Camera starts on a medium shot of a mother in a dark cardigan and polka-dot dress holding a swaddled newborn on a wooden handcart in the foreground, with an older woman standing 0.4 m closer to center-right so her full face is inside the frame. Behind them in mid-ground, a worried pregnant woman begs a uniformed porter at the open gate. Slow push in (`pace: 'push'`) from 0.00 to 6.46 s, landing closer on the mother as she looks down with a relieved smile on 'the street was safer'. Pop `VIENNA, 1840s` top-center at 4.5 s and `SAFER` above her at 5.6 s. Gentle street ambience and soft baby cooing.
  - Slide the older woman 0.4 m left so her full face stays inside the right border.
  - Add a subtle warm breath-mist or lantern flicker and a gentle newborn cry SFX at 1.0 s.
- **s2** (3): Bright cream-and-sage hospital corridor with arched ribs and hanging brass lamps. Camera pushes smoothly down the center aisle from 6.46 to 17.11 s (`pace: 'push'`). In the foreground-mid, a doctor in a brown suit escorts a worried pregnant woman toward the right doorway labeled `WARD 1`, stepping slightly aside at 12.5 s so the camera glides past without clipping their faces. Pop `1 IN 10 DIED` safely inside the upper-right frame at 11.8 s. Ahead by the green filing cabinet (`WARD 2`), a midwife in blue polka dots and a mother stand turned 3/4 toward the camera so both faces are visible on 'Same hospital, same methods.' at 15.5-17.0 s, with `UNDER 1 IN 25` centered above them. Quiet corridor footsteps and distant ward murmur.
  - Anchor `1 IN 10 DIED` and `UNDER 1 IN 25` to camera-safe top-center positions so neither clips during the push.
  - Stage the Ward 2 midwife and mother facing 3/4 toward the camera on 'Same hospital, same methods.' instead of showing the back of a head.
- **s3** (4): Ward 1 interior, 1846: rows of neat iron hospital beds with folded white sheets, warm pendant lamps overhead. Camera pushes toward Semmelweis standing behind a dark wood lectern in the center aisle from 17.11 to 19.69 s (`pace: 'push'`). Pop `1846` pill top-right at 17.3 s. Semmelweis starts looking down at the open register with his face angled 15 degrees higher so his worried eyes show immediately, then snaps his head up with determined narrowed brows on 'couldn't let it go' at 18.5 s before whipping right into the street. Page-turn rustle and tense low strings.
  - Raise Semmelweis's head angle by 15 degrees at 17.2 s so his worried eyes and brow are visible from the start of the flight.
- **s4** (4): Daylight cobblestone street outside the hospital wall. Whip pan lands at 19.69 s on Semmelweis walking up from the left to a smiling mother seated on a wooden handcart on the right, holding a healthy newborn. Keep the mother turned 3/4 toward Semmelweis and the camera the entire flight (no back-of-head turn at 22 s). Three gentlemen in top hats stand in the mid-background, turning their heads subtly to watch. Slow push in (`pace: 'push'`) until 24.77 s, popping `NO FEVER` above the mother at 23.4 s. Whip-pan swish at 19.69 s and daytime street chatter.
  - Keep the street mother turned 3/4 toward Semmelweis and the camera throughout so she never shows the back of her head.
  - Give the three background top-hat gentlemen subtle head turns and murmuring reactions.
- **s5** (2): Post-mortem room with a white-sheeted table across the foreground and a Ward 1 doorway in the background. Frame at FOV 48 so Semmelweis (left), Jakob in round glasses (center), and a medical student (right) all stay fully inside the frame from 24.77 to 30.28 s (`pace: 'push'`, stopping at medium close-up). At 26.2 s, the student's silver scalpel visibly slips and nicks Jakob's hand; Jakob jerks back, clutches his bleeding hand, and sweats profusely as he slumps on 'He died of the very same fever.' Pop `SAME FEVER` centered above Jakob at 29.3 s, well clear of the top-left border. Add a sharp metallic scalpel nick and quick intake of breath at 26.5 s.
  - Put a gleaming silver scalpel in the student's right hand that visibly nicks Jakob's left hand at 26.5 s with a crisp metallic/gasp SFX.
  - Widen FOV to 48 and stop the push earlier so Semmelweis and the student remain fully inside the left and right edges.
- **s8** (3): Ward 1, 1847: red carpet aisle lined with beds. From 30.28 to 33.4 s, frame Semmelweis (left, fully inside border) directing a doctor to scrub in a ceramic basin on a `WASH HANDS` table beside a green `CHLORINE` bottle (`CHLORINE` pill above basin). From 33.4 to 38.2 s, push briskly down the aisle as mothers sit up holding healthy babies and wave, while `APRIL: 18 IN 100 DIED` swaps to `JULY: ABOUT 1` (anchored 12% below the top edge). Land at 38.2 s on two stern grey-haired professors; at 39.5 s the left professor raises his clean hands and scoffs 'A doctor's hands can't kill.' (clean narration saying 'scoffed') before a crash-push between them at 41.5 s. Water splashing and murmured protests.
  - Re-record 'scoffed' cleanly at 39.6 s so narration matches the caption.
  - Add animated reactions from mothers and doctors along the beds during the 34-38 s aisle push, and frame `JULY: ABOUT 1` lower from the top edge.
- **s7** (3): Start at 45.15 s in the post-mortem room (`DOCTORS` pill above two students in brown and purple vests); bright green particles glow on their hands as they dissect over the white sheet. At 48.0 s, track alongside them at a 3/4 front-side angle rather than directly behind their heads as they walk through the `WARD 1` doorway into the bright maternity ward. By 50.0 s, frame them in the foreground beside a Ward 1 bed with a worried mother visible behind them as they raise their glowing green hands toward the camera, popping `ON THEIR HANDS` centered cleanly at 50.3 s. Sharp cut at 51.55 s.
  - Pull back and angle the final beat at 50-51.5 s inside Ward 1 so mothers in beds are visible behind the students as they examine them.
  - Anchor `ON THEIR HANDS` centered above the two students, clear of the top-left edge.
- **s7b** (3): Ward 2, bright and calm with red carpet and tidy beds. Cut in at 51.55 s on a smiling midwife in a blue polka-dot dress already inside the left-third of the frame, facing 3/4 toward the camera as she walks beside a mother's bed (`MIDWIVES` pill above her at 52.0 s). Keep a smooth push (`pace: 'push'`) until 54.05 s, popping `NEVER TOUCHED THE DEAD` 12% below the top edge at 52.8 s while she gestures toward the clean ward. Warm chime and soft footsteps.
  - Start the midwife inside the left margin facing 3/4 forward so her expression is visible from frame 1 of the flight.
  - Lower the `NEVER TOUCHED THE DEAD` pill 10% so it never touches the top edge.
- **s9** (3): Grey, overcast street outside the hospital gate, 1849. Cut in at 54.05 s with FOV 48: Semmelweis walks slowly out of the dark archway carrying a leather suitcase (`1849` pill above him), head bowed. Flanking him on left and right—positioned 0.3 m closer to center so their top hats and faces are completely unclipped—two professors point and laugh mockingly. White flash transition at 55.56 s. Cold wind and mocking laughter SFX.
  - Widen framing slightly so both laughing professors in top hats stay completely inside the left and right borders.
- **s10** (2): Bright modern hospital scrub room. White flash lands at 55.56 s on a surgeon in teal scrubs with a high bun washing her hands at a stainless steel sink (`TODAY` pill top-left). Position the camera slightly higher and angle the faucet spout lower so the tap and water stream stay below her chin, keeping her focused eyes and relieved smile completely unobstructed from 55.6 to 59.15 s. Push gently in (`pace: 'push'`) and pop `WASHING HANDS` centered above her head at 57.6 s, well clear of the top-right border. Crisp running water and soap-lather SFX.
  - Lower or angle the scrub sink faucet so it sits below the surgeon's chin, leaving her face completely unobstructed.
  - Anchor `WASHING HANDS` centered above her head, clear of the top-right edge.
- **back** (4): Match `s1`'s dusk cobblestone street outside the hospital gate, with the older woman shifted 0.4 m left so her full face is inside the right border. Cut in at 59.15 s from slightly wider than frame 0 and glide smoothly (`loopBack`) into the exact pose of frame 0 by 61.43 s as the mother cradles her newborn on the handcart. Seamlessly continue street ambience and music bed into frame 0.
  - Shift the older woman 0.4 m left to match `s1` so her face is not clipped on the right border.

### Fixes after round 1

# 046 QA round 1 fixes

- r1-1: skipped for now: the narration is a Fenrir stand-in; the user chose the ElevenLabs Bright voice, which replaces the whole take (ElevenLabs had no valid login during this round). No Fenrir retake spent.
- r1-2: `1 IN 10 DIED` anchor 0.45 m in from the right wall and 0.45 m lower; `UNDER 1 IN 25` likewise.
- r1-3: the scalpel at toy scale (x2.4, brighter steel); a glint on the blade as it rises and as it slips (W.cut); a `SCALPEL` pill from "student's" to "autopsy"; the s5 camera raised 0.45 m to look over the covered body.
- r1-4: the today camera raised (2.5 / 2.3 / 1.92 m) and looking down to her face; the tap now sits at her chin, below her mouth.
- r1-5: the neighbour moved 0.35 m left and 0.25 m back (s1 and the loop shot share her).
- r1-6: the corridor push stops 1.8 m earlier, short of the pair at WARD 1; the mother walks to the right side of the door; the student walks round the cabinet; ward 2's midwife and mother side by side, both looking 3/4 toward the camera.
- r1-7: s5 FOV 48 to 46 (was 44 to 36) and the push stops about 0.8 m earlier; `SAME FEVER` 0.35 m right and 0.2 m lower.
- r1-8: a knife-slice sound (library, kenney-rpg knifeSlice) on "nicked" at -8 dB with the existing scalpel clinks; no gasp: the library has none and ElevenLabs was logged out.
- r1-9: Semmelweis 0.28 m right at the basin and the opening look points 0.2 m left; `APRIL` and `JULY` pills 0.3 to 0.4 m lower.
- r1-10: the mothers along the aisle look up from their babies and nod as the push reaches each bed (W.april + 0.5 + 0.32 s a metre).
- r1-11: the students glance back over their shoulders as they walk (OUT + 0.7); a worried mother waits in WARD 1's doorway between them; `ON THEIR HANDS` 0.4 m lower.
- r1-12: the midwife 0.4 m right, turned 3/4 forward, looking toward the mother and the camera; both ward-2 pills lower.
- r1-13: the two professors 0.3 m inward; s9 FOV 40 to 45.
- r1-14: `WASHING HANDS` re-anchored over her head, left of centre.
- r1-15: the clue mother looks 3/4 toward Semmelweis and the camera instead of turning to him.
- r1-16: Semmelweis writes with his gaze raised (look point 1.38 m, 0.4 m forward), so his eyes show over the lectern.
- Flights scored 4 or less (all but s6): rebuilt within their issues above; the scene-prompt extras not built: a newborn cry in s1 and a gasp in s5 (no library sound, ElevenLabs logged out), the top-hat gentlemen's murmurs in s4.

## Round 2: fix

Round 1 visual and sfx fixes all landed cleanly, leaving only two unfixed items: the narration at 39.6 s still says 'stopped' instead of 'scoffed', and Semmelweis's head is still bowed behind the lectern at 17.5-18.0 s.

Audio: Suspense music bed sits cleanly under the voice throughout. Scalpel nick sfx now lands at 26 s, and mix loudness is balanced (-14.3 LUFS), but the stand-in narrator still misreads 'scoffed' as 'stopped' at 39.6 s.

Last round's issues: r1-1 still (Stand-in Fenrir take was kept, so at 39.6 s the narrator still says 'stopped' while the caption reads 'scoffed.'.); r1-2 fixed (`1 IN 10 DIED` and `UNDER 1 IN 25` now sit inside the frame without clipping.); r1-3 fixed (Scaled scalpel, blade glint at 26.0 s, and `SCALPEL` pill at 26.5-27.5 s make the cut beat clear.); r1-4 fixed (Higher camera angle puts the faucet spout below her mouth by 57.5-58.5 s, though it still grazes her lower lip at 56.0 s.); r1-5 fixed (Older woman on the right is now completely inside the frame throughout s1.); r1-6 fixed (Earlier push stop keeps foreground faces unclipped, and the Ward 2 mother and midwife face 3/4 forward.); r1-7 fixed (Wider FOV keeps Semmelweis and the student unclipped on both sides, and `SAME FEVER` sits cleanly centered.); r1-8 fixed (Metallic scalpel slice sfx is now audible on 'nicked' at 26 s.); r1-9 fixed (Semmelweis's face is unclipped at 30.5-33.0 s and `JULY: ABOUT 1` sits cleanly inside the frame.); r1-10 fixed (Mothers along the aisle look up and nod as the camera pushes past toward the two professors.); r1-11 fixed (Students glance back, a worried mother waits in the WARD 1 doorway, and `ON THEIR HANDS` is unclipped.); r1-12 fixed (Midwife stands 3/4 forward inside the frame and `NEVER TOUCHED THE DEAD` is unclipped.); r1-13 fixed (Both mocking professors and their hats fit cleanly inside the frame.); r1-14 fixed (`WASHING HANDS` is centered above her head and unclipped.); r1-15 fixed (Street handcart mother stays 3/4 toward the camera and Semmelweis without turning away.); r1-16 still (At 17.5-18.0 s Semmelweis's head is still bowed behind the lectern so only the top of his head is visible.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | high | 39.6-40.1 s | s8 | narration | At 39.6 s the narrator says 'One professor stopped' instead of 'One professor scoffed', contradicting the on-screen caption 'scoffed.'. | Re-record the narration with the ElevenLabs Bright preset (or punch in 'One professor scoffed' at 39.26-40.10 s) so the spoken word matches 'scoffed' in context.md and the caption. |
| r2-2 | low | 17.5-18.2 s | s3 | acting | Semmelweis's head is bowed so low from 17.1 to 18.2 s that only the top of his head is visible behind the lectern. | Lower the lectern top by 0.12 m or raise Semmelweis's head pitch by 15 degrees from 17.11 to 18.20 s so his eyes and brow stay visible above the lectern rim. |
| r2-3 | low | 56-56.6 s | s10 | picture | At 56.0-56.5 s the stainless faucet spout still grazes the surgeon's lower lip before dropping below her chin at 57.5 s. | Lower the scrub sink faucet spout height by 0.08 m (or raise the s10 opening camera Y by 0.12 m at 55.56-56.80 s) so the spout sits cleanly below her chin for the entire shot. |

Flight scores: s1 5, s2 4, s3 3, s4 5, s5 5, s8 3, s6 5, s7 5, s7b 5, s9 5, s10 4, back 5

- **s1** (5): 
  - Add a subtle newborn cry at 0.3 s to reinforce the street birth immediately.
- **s2** (4): Continuous forward push down a warm cream-and-sage 1840s Vienna hospital corridor with arched ribs and hanging brass pendant lamps. Start wide at 6.46 s showing a pregnant woman, a frock-coated doctor, and a midwife walking toward the camera in the midground; keep 0.45 m lateral spacing between the woman and doctor so they never overlap at 11.5 s as she steps right into the WARD 1 doorway and he stops beside the sign. On 'one mother in ten died of fever' (10.42-13.08 s), pop the red-rimmed `1 IN 10 DIED` pill cleanly inside the top-right margin. Continue pushing past them toward the WARD 2 doorway where a smiling mother and midwife stand side by side facing 3/4 toward the camera; on 'fewer than one in twenty-five' (13.34-14.94 s), pop `UNDER 1 IN 25` to the left of `1 IN 10 DIED` with 0.25 m clearance between pills. Soft indoor footsteps and distant ward murmur under the voice.
  - Keep 0.45 m lateral separation between the pregnant woman and doctor as they pass the filing cabinet at 11.5 s.
  - Add a soft door creak when the Ward 1 mother touches the doorframe at 12.5 s.
- **s3** (3): Continuous push-in inside Ward 1 (1846), warm tungsten pendant light over rows of empty hospital beds with folded white sheets on left and right. Start at 17.11 s in a medium shot behind a wooden lectern with an open ledger; Semmelweis stands writing with his head angled only slightly down and the lectern top 0.12 m lower so his eyes and furrowed brow stay clearly visible above the wood from frame one. Pop the `1846` pill top-right. On 'couldn't let it go' (18.4-19.6 s), he slaps his pen down and glares straight into the lens as the camera lands in a tight head-and-shoulders close-up, then whip-pans right at 19.69 s. Crisp quill-scratch and ledger thump sfx.
  - Lower the lectern top by 0.12 m so Semmelweis's eyes remain visible while writing at 17.1-18.2 s.
  - Add an inkwell and stacked casebooks on the lectern corner.
- **s4** (5): 
  - Add a soft murmur from the background top-hat gentlemen when Semmelweis turns to look at the mother at 21.5 s.
- **s5** (5): 
  - Add a sharp breath intake / gasp sfx on 'nicked' at 26.2 s alongside the metallic slice.
- **s8** (3): Continuous push in Ward 1 (1847), starting at 30.28 s on Semmelweis scowling beside a tin washbasin labeled `WASH HANDS` and a `CHLORINE` bottle as a doctor scrubs his hands (`CHLORINE` pill at 33.0 s). At 33.4 s push smoothly down the red-runner aisle between rows of beds where mothers sit cradling babies and nod as the camera passes each bed; swap `APRIL: 18 IN 100 DIED` (33.6 s) to `JULY: ABOUT 1` (36.8 s) cleanly inside the upper-center frame. Land at 38.1 s on a medium two-shot of two offended senior professors in black tailcoats; on 'One professor scoffed, a doctor's hands can't kill' (39.26-41.64 s), the left professor raises his bare hands indignantly, then crash-push between them at 41.6 s into the riddle stage. Re-record with ElevenLabs Bright so 'scoffed' is spoken clearly at 39.6 s. Water splash and indignant scoff sfx.
  - Swap in the ElevenLabs Bright narration take to fix 'stopped' -> 'scoffed' at 39.6 s.
  - Add subtle soap-and-water splashing sfx during the 30.5-33.2 s chlorine scrub.
- **s6** (5): 
  - Add a subtle brass chime shimmer as the `WARD 1` and `STREET` pills pop at 43.0 and 44.5 s.
- **s7** (5): 
  - Add faint ghostly green dust motes rising off the students' hands as they hold them up at 50.5-51.3 s.
- **s7b** (5): 
  - Have a second midwife in the background gently check a crib sheet to show the ward in action.
- **s9** (5): 
  - Add a brief dismissive chuckle from the professors at 54.3 s before the white flash.
- **s10** (4): After a single 0.3 s white flash at 55.56 s, push in on a modern stainless-steel hospital scrub sink with cool teal tile walls and bright overhead LEDs. A surgeon in teal scrubs and a hair bun stands centered, scrubbing her hands under running water; set the faucet spout 0.08 m lower and start the camera 0.12 m higher looking gently down so the spout stays cleanly below her chin from 55.56 s onward. Pop `TODAY` top-left at 55.8 s, then `WASHING HANDS` centered above her head at 57.8 s as she looks up smiling. Running water and soap lather sfx.
  - Lower the faucet spout by 0.08 m so it never touches her lower lip at 56.0-56.5 s.
  - Add fine soap bubbles and water droplets around her hands.
- **back** (5): 
  - Keep the gas-lamp warm flicker continuous across the seam.

### Fixes after round 2

# 046 QA round 2 fixes

- r2-1: skipped: the Fenrir stand-in's "stopped"; the ElevenLabs Bright take (the user's choice) replaces the whole narration once ElevenLabs is logged in. No Fenrir retake spent.
- r2-2: looked at stills 516 and 530: the cause was his glance down the ward at W.young + 0.2, which turned the back of his head to the lens, and the lectern top hiding his mouth. The glance now goes to the beds beside him on the camera side ([0.9, 1.45, 3.4]); the lectern is 10% lower and he writes lower. Stills 516, 530, 545 show his face throughout.
- r2-3: the today camera's opening points raised another 0.15 and 0.12 m; the spout now ends at her chin.

## Round 3: fix

Strong visual storytelling and seamless loop, but fails pass due to the unresolved 'stopped' vs 'scoffed' narration error at 39.6 s, the faucet spout overlapping the surgeon's mouth/chin in s10, and overlapping characters/clipped sign in s2.

Audio: Fenrir stand-in voice is crisp at -14.1 LUFS with well-timed whip swish, scalpel nick, chlorine scrub, flash chime, and faucet SFX under a steady suspense bed, but still says 'stopped' instead of 'scoffed' at 39.6 s.

Last round's issues: r2-1 still (Still says 'One professor stopped' at 39.6 s while caption reads 'scoffed.'.); r2-2 fixed (Semmelweis's face is now clearly visible above the lectern throughout s3.); r2-3 still (In s10 (now 57.42-61.28 s), the stainless faucet spout still overlaps/grazes the surgeon's mouth and chin at 57.5-59.0 s.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | high | 39.6-40.5 s | s8 | narration | At 39.6 s the narrator says 'One professor stopped' instead of 'One professor scoffed', contradicting the on-screen caption 'scoffed.'. | Replace the Fenrir stand-in narration with the ElevenLabs Bright take (or re-record 39.4-40.6 s) so the narrator clearly says 'One professor scoffed.' to match the caption. |
| r3-2 | medium | 57.5-59 s | s10 | picture | At 56.0-56.5 s the stainless faucet spout still grazes the surgeon's lower lip before dropping below her chin at 57.5 s. | Lower the stainless faucet spout by 12 cm (or raise the s10 camera opening points by 0.12 m) so the spout stays completely below the surgeon's chin from 57.42 to 61.28 s. |
| r3-3 | medium | 11-16 s | s2 | picture | In s2, the walking characters overlap each other's faces from 9.0 to 11.5 s, the 'WARD 1' door sign is clipped on the right edge from 13.0 to 16.0 s, and the '1 IN 10 DIED' and 'UNDER 1 IN 25' pills touch at 14.0-16.0 s. | Stagger the three walking characters laterally in s2 from 8.5 to 11.5 s so no head occludes another, shift the WARD 1 door sign left so it is not clipped at the right edge at 13.0-16.0 s, and separate 'X 1 IN 10 DIED' and '✓ UNDER 1 IN 25' so their borders do not touch at 14.0-16.0 s. |

Flight scores: s1 5, s2 3, s3 5, s4 4, s5 5, s8 3, s6 5, s7 4, s7b 4, s9 5, s10 3, back 5

- **s1** (5): 
  - Add a faint mist of breath in the cool dusk air near the gas lamp.
  - Have the guard at the gate shift his weight and shake his head on 'rather than enter'.
- **s2** (3): Continuous push down the arched hospital corridor from 6.01 to 16.42 s. Foreground right: a worried pregnant woman walks toward camera on 'In the first', stopping clear of the right frame edge. Middle left: a doctor in a brown suit and a second mother walk in staggered depth lanes with at least 0.6 m lateral separation so no head ever occludes another. Background left: sunlit arched window. Keep the 'WARD 1' sign centered over the right doorway fully inside the frame. Pop 'X 1 IN 10 DIED' over the right doorway at 10.8 s and '✓ UNDER 1 IN 25' higher and further left over the second ward doorway at 13.5 s with clear gap between pills. Add subtle footsteps and distant ward ambience under the narration.
  - Separate the three walking figures laterally so no head blocks another's face.
  - Nudge the WARD 1 door sign left or widen the camera slightly so 'WARD 1' is never clipped at the right edge.
  - Space the '1 IN 10 DIED' and 'UNDER 1 IN 25' pills vertically or horizontally so their borders never touch.
- **s3** (5): 
  - Add a subtle ink-pen scratch sound as Semmelweis writes in the register before looking up.
- **s4** (4): Continuous gentle push on the daytime cobblestone street from 19.14 to 24.13 s. Foreground right: the mother sits on the wooden handcart holding her healthy baby, smiling as Semmelweis approaches from the left on 'strangest clue'. Middle depth: position the three top-hatted doctors in a staggered arc clear of Semmelweis's silhouette so none overlap his head. Background: warm ochre hospital facade and iron gate. Pop '✓ NO FEVER' above the mother at 22.8 s. Keep the soft street ambience and warm daylight.
  - Offset the middle top-hatted doctor 0.5 m left so his head never sits directly behind Semmelweis's neck at 21.5 s.
  - Add subtle cobblestone wheel creak as the mother shifts on the handcart.
- **s5** (5): 
  - Add a faint metallic glinting highlight on the scalpel blade just before the nick at 25.5 s.
- **s8** (3): Continuous push from 29.60 to 42.20 s in Ward 1. Start tight on the wooden wash stand ('WASH HANDS' sign) as stern Semmelweis points to a doctor scrubbing in the chlorine basin (splash SFX, '✓ CHLORINE' pill at 32.3 s). On 'In April 1847', push smoothly down the red-carpeted center aisle past mothers holding babies in beds on both sides ('X APRIL: 18 IN 100 DIED' at 33.4 s, '✓ JULY: ABOUT 1' at 36.8 s), landing in a clean two-shot of the two insulted professors at 38.0 s. Narration must clearly say 'One professor scoffed.' at 39.6 s as the left professor gestures dismissively and the right professor sneers. End with a push-zoom into the riddle stage at 42.0 s.
  - Re-record narration (or swap in ElevenLabs Bright) so 39.6 s clearly says 'One professor scoffed.' to match the caption.
  - Add a faint murmur of offended doctors in the background at 38.0 s.
- **s6** (5): 
  - Add a subtle metallic shimmer sound as the giant gold question mark rotates.
- **s7** (4): Continuous tracking push from the post-mortem table into Ward 1 from 45.50 to 52.74 s. Start on the two medical students cutting at the draped table ('DOCTORS' pill at 45.5 s) as bright green glowing particles bloom on their hands on 'cut open the dead'. Follow them straight through the 'WARD 1' doorway on 'walked straight over', keeping a slight lateral gap between them so the worried mother in the ward bed remains visible between their shoulders as they raise their green-glowing hands ('🔴 ON THEIR HANDS' pill at 51.5 s).
  - Keep the mother in Ward 1 visible between or beside the two students at 51.5-52.5 s so her worried reaction stays in frame.
  - Add faint eerie hum as the green particles appear on the students' hands.
- **s7b** (4): Continuous push down Ward 2 from 52.74 to 55.68 s. Foreground center-left: a smiling midwife in a blue polka-dot apron stands in the red-carpeted aisle, raising her clean hands on 'never touched the dead' ('MIDWIVES' pill at 52.9 s, '✓ NEVER TOUCHED THE DEAD' at 54.4 s). Background: add a second midwife checking on a mother and newborn in a sunlit bed on the right for depth and warmth.
  - Add a second midwife tending a mother in a background bed so Ward 2 feels active rather than empty.
- **s9** (5): 
  - Add a faint suitcase latch clink or heavy footsteps as Semmelweis walks out the gate.
- **s10** (3): Continuous push in the modern scrub room from 57.42 to 61.28 s after the white flash. A surgeon in teal scrubs washes her hands at a stainless steel sink ('TODAY' pill at 57.5 s, '✓ WASHING HANDS' at 60.4 s) and looks up with a warm smile on 'the thing they laughed at'. Position the camera 12 cm higher or shorten the faucet spout by 12 cm so the spout stays completely below her chin for the entire flight. Add crisp running-water SFX.
  - Raise the camera or lower the stainless faucet spout by 10-15 cm so the spout stays clearly below the surgeon's chin throughout s10.
  - Add subtle water-running and soap-lather SFX as she scrubs.
- **back** (5): 
  - Keep the dusk lamp glow steady into the frame-0 seam.

### Fixes after round 3

# 046 QA round 3 (the last review): not fixed, reported

- r3-1: not a fault in this render. The narration is now the ElevenLabs "Factwist Storyteller Bright 2" take (preset `el_bright2`), not Fenrir; a medium.en transcription of 39.3 to 42.3 s gives "One professor scoffed. A doctor's hands can't kill!" (scoffed at 40.00 s). The reviewer's note repeats the earlier rounds, whose fixes files described the Fenrir stand-in.
- r3-2: open. The tap still grazes the surgeon's lower lip at 56.0 to 56.5 s (now about 57.5 to 58 s on the new timing); fix: raise the today camera's opening points another 0.12 m or lower the spout.
- r3-3: open. In the corridor the walking pair overlap heads at 9 to 11.5 s, the WARD 1 sign is clipped at the right edge at 13 to 16 s, and the two pills touch at 14 to 16 s.

## Still open after the last review

- r3-1 (high) 39.6 s s8 narration: At 39.6 s the narrator says 'One professor stopped' instead of 'One professor scoffed', contradicting the on-screen caption 'scoffed.'.
- r3-2 (medium) 57.5 s s10 picture: At 56.0-56.5 s the stainless faucet spout still grazes the surgeon's lower lip before dropping below her chin at 57.5 s.
- r3-3 (medium) 11 s s2 picture: In s2, the walking characters overlap each other's faces from 9.0 to 11.5 s, the 'WARD 1' door sign is clipped on the right edge from 13.0 to 16.0 s, and the '1 IN 10 DIED' and 'UNDER 1 IN 25' pills touch at 14.0-16.0 s.

## Ideas (not built)

- s6: Add a faint pulsing spotlight rim on each diorama pedestal as its label (`WARD 1`, `STREET`) pops in.
- s1: Add faint warm breath puffs in the cool dusk air from the mother and guard to heighten the outdoor street setting.
- s6: Tilt the gold question mark slightly toward each diorama as `WARD 1` and `STREET` are named.
- s1: Add faint warm breath puffs from the mother and guard in the cool 1840s dusk air.
- s7b: Place a second midwife tending a mother in a background bed in Ward 2 to echo life and contrast with Ward 1.
