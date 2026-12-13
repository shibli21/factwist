# QA report: 019-bank-came-in-the-mail

Reviewer: agy gemini-4-hydrogen-medium. 2 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong story, pacing, audio mix, and crash/map sequences; 6 medium visual/staging issues (cropped calendar header, premature coin cards, clipped 'PARCEL POST' card, carrier pop, early steam reset, caption overlap at 0.00 s) need fixing.

Audio: Narration matches exact script at brisk pace with clean diction. Suspense music bed stays audible under voice throughout and fades at end. SFX (chain snap, crash, fire, scale, glints) are well-timed and balanced (-14.3 LUFS).

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 0-1 s | hook | captions | At 0.00 s, the caption 'He had' overlaps '37' on the foreground '37 TONS BY PARCEL POST' board. | Raise the '37 TONS BY PARCEL POST' board and crate stack slightly so '37 TONS' sits above the 69% caption zone from 0.00 to 1.20 s. |
| r1-2 | medium | 3.06-3.6 s | office | picture | At the start of office (3.06-3.50 s), the calendar is framed so tightly that 'VERNAL MERCANTILE' is cropped at both edges ('ERNAL MERCANTIL'). | Pull the starting camera position back ~0.4 m at 3.06-3.60 s so the entire 'VERNAL MERCANTILE' header and calendar frame fit inside the screen. |
| r1-3 | medium | 4.2-5.4 s | office | story | The 'PARCEL POST' and 'FREIGHT' coin-pile comparison cards from office2 are already sitting on Coltharp's desk during office (4.20-5.40 s) before freight vs. mail is introduced. | Hide or remove the 'PARCEL POST' and 'FREIGHT' cards and coin stacks during office (3.06-7.47 s), and show them only in office2 (10.06-14.26 s). |
| r1-4 | medium | 10.8-12.2 s | office2 | labels | On the desk comparison in office2 (10.80-12.20 s), the left blue card reads 'ARC POS' with 'PARCEL POST' clipped at the edges and obscured by the coin stack. | Shrink the 'PARCEL POST' font size on the blue desk card by ~15% (or widen its margins) and shift the left coin stack slightly back so 'PARCEL POST' reads in full from 10.80 to 12.20 s. |
| r1-5 | medium | 22.5-23.2 s | piled | picture | The mail carrier placing a crate on the right at 22.50 s vanishes abruptly by 23.00 s without walking off-screen. | Keep the mail carrier walking off-frame to the right from 22.42 to 23.40 s using walkTo instead of despawning him mid-flight. |
| r1-6 | low | 40.3-40.8 s | crow | captions | At 40.50 s, the caption 'was priced' overlaps the bottom line 'AS THE CROW FLIES' on the standing Parcel Post board. | Tilt the camera slightly lower or raise the standing board 0.15 m at 39.78-40.80 s so 'AS THE CROW FLIES' sits above the 69% caption zone. |
| r1-7 | medium | 54.3-54.77 s | payoff | acting | The clerk's purple face tint and ear-steam reset abruptly to normal white skin at 54.50 s before the video ends at 54.77 s. | Extend the clerk's purple face tint, tremble, and ear-steam animation through 54.77 s so it holds to the final frame. |

Flight scores: hook 4, office 3, map 4, office2 4, counter 4, clerk 4, piled 4, road 5, crash 4, coming 5, crow 4, long 5, postage 5, payoff 3

- **hook** (4): Vertical 9:16 glossy 3D toy world in bright daylight (sun azimuth 32, elevation 40) on an orange dirt street. Start at 0.00 s framed on William Coltharp (green suit, red tie, brown fedora, walrus moustache) standing left of a waist-high stack of 'PARCEL POST · BANK OF VERNAL' crates with a '37 TONS BY PARCEL POST' chalkboard propped high enough that all text sits above the 69% caption zone. On '37 tons of bricks' (0.50-1.30 s), Coltharp lifts a paper-wrapped brick with a paper-rustle and clink SFX. From 1.30 to 2.84 s, the camera cranes up and pushes toward the 40%-built red pressed-brick Bank of Vernal facade behind him, where two masons on wooden scaffolding both actively lay bricks and trowel mortar. Dissolve at 3.06 s into the office calendar.
  - Raise the '37 TONS BY PARCEL POST' board and crate stack slightly so '37 TONS' clears the 69% caption zone.
  - Have the right-hand mason on the scaffold actively trowel mortar or lay a brick instead of standing idle.
  - Add a subtle paper-rustle and brick-clink SFX when Coltharp lifts the wrapped brick at 0.50 s.
- **office** (3): Vertical 9:16 interior of Coltharp's 1916 office (teal striped wallpaper, red dado, warm banker's lamp). Start at 3.06 s pulled back ~0.4 m from the wall calendar so the full 'VERNAL MERCANTILE · 1916 MAY' header is uncropped inside the frame. On 'William Coltharp' (4.00 s), swoop down to Coltharp seated at his green-topped desk (with only the 'PRESSED BRICK' sample box, inkwell, telephone, and lamp—no coin comparison cards yet), admiring and tilting a glossy red pressed brick in the warm lamp light. On 'Bank of Vernal' (6.00-7.30 s), pan up-right to the framed 'BANK OF VERNAL · THE NEW FRONT · PRESSED BRICK' drawing on the wall, then dissolve at 7.47 s to the map.
  - Pull the 3.06-3.60 s opening framing back so 'VERNAL MERCANTILE' is uncropped on both edges.
  - Remove the 'PARCEL POST' and 'FREIGHT' coin-pile cards from the desk until office2.
  - Add a warm banker's-lamp glow reflection on the glossy red pressed brick as Coltharp tilts it.
- **map** (4): Vertical 9:16 glossy relief map on a brass-railed table in a red-walled map room. Start at 7.47 s over the 'VERNAL' sign with tiny brick cubes, then glide smoothly right along the orange dirt road past 'WATSON' to 'END OF TRACK' on 'any railroad' (9.00-9.80 s), with a tiny toy steam locomotive parked at the railhead and the 'COLORADO' sign visible in the upper-right background. Keep 'WATSON' and 'END OF TRACK' uncropped inside the frame, then dissolve at 10.06 s to office2.
  - Place a tiny toy steam locomotive on the track at 'END OF TRACK' so 'railroad' reads instantly at 9.00 s.
  - Add subtle drifting cloud shadows over the relief mountains.
- **office2** (4): Vertical 9:16 interior of Coltharp's office. At 10.06 s, start on a two-shot with the freight agent (purple waistcoat, bowler hat, handlebar moustache) on the right slapping a bill onto the desk with a thud SFX while Coltharp sits left. On 'over twice as much' (10.80-12.20 s), push in to the two coin stacks on the desk: 'PARCEL POST' (short stack, left) and 'FREIGHT' (tall stack, right), with both cards cleanly legible and uncropped above the 69% caption zone. On 'So he mailed the bricks' (12.80-13.92 s), pull/pan to Coltharp holding his rate card and nodding decisively to camera, ending in a fast blur-pan right at 14.00-14.26 s into the post office counter.
  - Widen card margins or shrink 'PARCEL POST' text 15% and shift the coin stack back so the label reads cleanly without clipping.
  - Add a coin-clink SFX as the freight agent slams his hand near the tall freight stack.
- **counter** (4): Vertical 9:16 post office interior (mustard paper, blue dado, warm pendant lights). Fly in at 14.26 s to Coltharp beside the wooden counter placing the 10th paper-wrapped brick into an open crate ('10 BRICKS · 50 LB') on a green platform scale. The dial needle sweeps to the red 50 LB band on 'Fifty pounds' (16.00 s) with a crisp mechanical clunk. As the camera cranes up to the hanging red 'PARCEL POST · LIMIT 50 LBS' sign on 'the most the mail allowed' (17.00-18.50 s), keep Coltharp's head clear of the bottom edge or cleanly exit frame below him, with a glint on the red sign.
  - Keep Coltharp's head uncropped at the bottom-left edge as the camera cranes up to the 'LIMIT 50 LBS' sign at 16.50-17.20 s.
  - Add a crisp scale-bell ding when the dial needle hits 50 LB.
- **clerk** (4): Vertical 9:16 post office counter. At 18.75 s, pan left from the 'LIMIT 50 LBS' sign down to the postal clerk (blue waistcoat, peaked cap, round glasses, red bow tie) behind the brass-grilled counter in front of pigeonholes under 'U.S. POST OFFICE · VERNAL, UTAH'. Pull slightly right at 20.00 s to frame both the clerk and Coltharp (right, facing in). The clerk eyes the crate, frowns, and points toward the door on 'Where's the rest of the bank?' (21.52-22.22 s) while Coltharp gives a calm shrug. Dissolve at 22.42 s to the street.
  - Have Coltharp react with a subtle shrug or raised eyebrow as the clerk questions him at 21.50-22.22 s.
  - Add a quiet stamp-thud or paper-rustle in the background before the clerk speaks.
- **piled** (4): Vertical 9:16 daytime exterior outside the blue 'U.S. POST OFFICE'. At 22.42 s, frame a growing wall of 'PARCEL POST' crates on the boardwalk while the mail carrier sets down a crate on the right and walks steadily off-frame right via walkTo through 23.40 s. Behind the crates, the clerk shakes his head in disbelief, then the camera pans up-right to the 'U.S. POST OFFICE' sign at 24.00-24.90 s before dissolving to the canyon road at 25.14 s.
  - Keep the mail carrier walking off-frame right on walkTo from 22.42 to 23.40 s instead of vanishing between 22.50 and 23.00 s.
  - Add a wooden crate-thud SFX as the carrier sets the crate onto the stack.
- **road** (5): 
  - Add a subtle dust plume behind the rear tires as the truck climbs the dirt canyon road.
- **crash** (4): Vertical 9:16 orange sandstone canyon road. At 28.45 s, frame the driver (red overalls, goggled cap) beside the cab yanking the outside hand-brake lever on 'The brakes failed' (28.62-29.24 s), then backing away with wide eyes and an O-mouth as the truck rolls backwards down the slope, flips over onto its side, scatters crates/bricks, and bursts into flames (29.24-32.00 s) with crash and fire SFX. On 'The driver was fine' (32.40 s), the driver tumbles flat on his back in the foreground with spinning stars and a dazed grin, then pan back to the burning wreck on 'Most of the bricks were lost' (33.50-34.48 s). Dissolve at 34.69 s to the street.
  - Have the driver visibly grab/pull the outside hand-brake lever at 28.50-28.90 s before backing away in shock on 'The brakes failed.'
  - Add loose bricks bouncing down the dirt slope as the truck overturns.
- **coming** (5): 
  - Add subtle hammer-tap SFX in the distance as the masons finish the upper brick courses.
- **crow** (4): Vertical 9:16 glossy relief map. At 39.78 s (after the white flash), land on the 'PARCEL POST · PRICED BY DISTANCE · AS THE CROW FLIES' standing board positioned high enough that all text sits above the 69% caption zone. At 40.80 s, swoop up and follow the glowing cyan arc over the mountains with the toy crow flying along it, landing on the green '125 MILES' sign with a glint at 42.00-43.32 s, then blur-pan right at 43.57 s.
  - Adjust the initial camera tilt slightly so 'AS THE CROW FLIES' sits above the 69% caption zone at 40.30-40.80 s.
  - Add a gentle wing-flap/whoosh as the toy crow flies along the cyan arc.
- **long** (5): 
  - Add a faint train whistle as the path passes the toy train at 'END OF TRACK'.
- **postage** (5): 
  - Add a subtle stamp-thud SFX when the '54¢' crate appears at 48.00 s.
- **payoff** (3): Vertical 9:16 daytime street in front of the completed 'BANK OF VERNAL · 1916' brick facade decked in red-white-and-blue bunting. Start at 52.30 s on a close-up of the clerk sweating and gritting his teeth on 'The Post Office had paid', then pull back smoothly from 53.20 to 54.77 s to frame the full bank facade with the clerk on the left turning purple, trembling, and shooting steam from both ears continuously through the final frame (54.77 s), while Coltharp stands on the right with hands on hips nodding smugly.
  - Hold the clerk's purple face tint, tremble, and ear-steam jets all the way through 54.77 s instead of resetting at 54.50 s.
  - Add a subtle kettle-whistle hiss SFX for the ear-steam at 53.50-54.77 s.

### Fixes after round 1

# QA round 1 fixes (019 v2, 2026-12-08)

## Issues

- **r1-1** (hook, caption over "37"): the 37 TONS slate now hangs flat on the front of the middle crate of Coltharp's stack (centre 0.6 m up instead of leaning on the ground at 0.25 m; `floats` marked, on a nail). Measured with the camera: at 0.0 s its words sit 57 to 62% down (were 66 to 71%), and by 0.6 s it is at x 61 to 89%, to the right of the centred caption.
- **r1-2** (office, "ERNAL MERCANTIL"): the cause was the calendar's own canvas: the header was wider than the 384 px texture and was cut off on both edges. The header is now smaller (h × 0.062) with a max width of 90% of the sheet, and the take's first point is pulled back 0.35 m along its aim ([-1.5, 1.79, 0.75]).
- **r1-3** (office, cards and coins too early): the PARCEL POST and FREIGHT cards and all coins are hidden until halfway through the map take (8.77 s), while the office is off screen, so they are already there when office2 dissolves in at 10.06. Nothing appears inside a take.
- **r1-4** (office2, "ARC POS"): this was also the texture: "PARCEL POST" at 38 px overran the 256 px card. Now 32 px (40 px for FREIGHT) with a max width of 84%, set lower on the card (76% down). Both coin piles moved 4.5 cm toward the back of their cards, so the stacks stand behind the words, not on them.
- **r1-5** (piled, carrier vanishes): after he sets the crate down and glances at us he walks off to the right (`walkTo([PO_X + 5.2, 0, 6.2])` at W.piled + 0.45, 1.8 m/s). Probe: x 69% at 23.6 s, out past the right edge by 23.8 s, walking.
- **r1-6** (crow, caption over "AS THE CROW FLIES"): the take's first two aims are 0.08 m lower on the PARCEL POST board (look y H + 0.22 and + 0.18). The board moves up about 7%: the bottom line was at 60 to 67%, now about 53 to 60%.
- **r1-7** (payoff, the rage resets at 54.5 s): purple, steam and tremble now last CUT.end − W.paid + 0.5 s, so no fade-out begins before the last frame (54.77).

## Enhancements (flights scoring 4 or less)

- **hook**: the right mason (mason2) now taps his course down with his trowel during the hook (6 strikes, 0.6 to 2.9 s), with soft taps in the mix. Paper rustle was already placed; added a brick clink as the brick comes out (1.03 s).
- **office**: the three glints on the pressed brick are now warm lamp gold, and one more glint was added as he tilts it (W.pressed + 0.6).
- **map**: a toy train (loco and mail car) stands on the track near the END OF TRACK buffer stop for the "railroad" take. It is shown only before the reveal (switched while the map is off screen); the running train takes over from the crow take.
- **office2**: the label fix (r1-4). The coin clink was already placed (the cascade from 11.05).
- **counter**: the dial-landing aim moved 0.2 m left ([1.05, 1.5, -0.6]), so Coltharp's head is fully inside the left edge from 16.3 to 17.0 s (head centre at x 21 to 24%, was 13 to 15%, cut by the edge). He then leaves cleanly through the bottom as the camera cranes up to the sign. Added a soft scale bell when the needle reaches 50 (16.84 s).
- **clerk**: Coltharp raises one eyebrow with round eyes and a sideways mouth on "the rest of the bank" (21.81 s), then hands on hips as before. A shrug was tried first, but it lifts the hips 1.8 cm and spatialcheck flagged his feet 3 cm off the floor, so the eyebrow was used. The clerk's steps and the cloth on his point were already there; no extra stamp sound added (the scene is busy with his lines).
- **piled**: the walk-off (r1-5). The crate thud was already placed at W.piled.
- **crash**: the driver now grabs the brake lever at 28.47 s, as the take opens (PULL_T = W.brakes − 0.25, was − 0.1). The lever swings 0.62 rad (was 0.5) from 28.77 to 29.12, on "brakes", and he holds it 0.85 s. The latch sound moved with it. The loose bricks from the burst crates now land and bounce once (pure time: a second small arc 0.35 m on in the same direction, no new random draws), with a gravel clatter at LAND_T + 0.55.
- **crow**: the caption fix (r1-6). The wing flaps were already placed (six cloth flaps).
- **long** (score 5): one faint toy train whistle generated with ElevenLabs (`audio/sfx/train-whistle.mp3`, one request, noted in CREDITS.md), placed as the train crosses into Colorado (45.24 s).
- **postage** (score 5): stamp thud on the 54-cent crate (48.28 s).
- **payoff**: the rage hold (r1-7). The steam hiss (`steam-ears.mp3`, 1.48 s from 53.46) already runs past the last frame, so no change.

Skipped: dust behind the truck on the road (score 5; it already kicks dust as it climbs), distant hammer taps in "coming" (already placed), cloud shadows on the map, and the reviewer's ideas (UTAH label: already on the map; bystander tipping his hat).

## Checks

- `bun tools/preflight.mjs 019-bank-came-in-the-mail`: clean after the final edit (flightcheck no shot flagged, spatialcheck no findings).
- `python engine/tools/mix.py 019-bank-came-in-the-mail --wav-only`: 113 sounds, pre-limit peak 0.98.
- Stills at half scale: see the report.

## Round 2: pass

All seven round-one issues are fixed. Every flight lands on the beat, labels and captions stay clear and legible, acting is expressive, and the story builds cleanly to a punchy, well-paced payoff.

Audio: Lively, clear narration matches the script word for word. Suspense music sits cleanly under the voice, swells at the truck crash, and fades at the end. Well-timed SFX sell every beat without crowding the mix.

Last round's issues: r1-1 fixed (The 37 TONS board now sits higher on the middle crate, clear of the 'He had' caption at 0.00 s.); r1-2 fixed (VERNAL MERCANTILE on the 1916 calendar is fully framed and unclipped at 3.00-3.50 s.); r1-3 fixed (The PARCEL POST and FREIGHT comparison cards and coin piles no longer appear during the first office flight.); r1-4 fixed (PARCEL POST on the left desk card is unclipped and legible in front of its coin stack in office2.); r1-5 fixed (The mail carrier now walks off-screen to the right after setting down the crate in piled.); r1-6 fixed (AS THE CROW FLIES sits cleanly above the 'was priced' caption at 40.50 s.); r1-7 fixed (The clerk's purple rage tint and ear steam hold continuously through the final frame at 54.77 s.)

Flight scores: hook 5, office 5, map 5, office2 5, counter 5, clerk 5, piled 5, road 5, crash 5, coming 5, crow 5, long 5, postage 5, payoff 5


## Still open after the last review

Nothing.

## Ideas (not built)

- map: Add a small 'UTAH' label on the western half of the map to balance 'COLORADO' in the east.
- coming: Have a background bystander briefly tip their hat as the mail truck rumbles past the general store.
