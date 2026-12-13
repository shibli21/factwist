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
