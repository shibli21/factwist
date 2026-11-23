# Camera plan: Indiana Bell clip (15.0 s, 720x1280, 30 fps, 450 frames)

No voice-over exists yet. Sentence windows are estimates at about 3.35 words per second placed inside the given shot times
(`SENTENCES` in `src/camera.js`); cuts and beats must be re-timed once real audio exists. Shot 4 is tight: its two sentences
need about 3.0 s at 3.35 w/s and the shot is 2.8 s.

Lens: 80 degree vertical field of view (frame width = 0.93 x distance, height = 1.68 x distance). Every move runs through
`warpU` (monotone cubic, zero speed at the first and last key), so each shot ends at rest. 0.4 s dip to cream centred on
4.0, 7.3 and 12.2 s. Locations sit at x = 0 (street), 60 (office), 140 (lot); positions below are local to the location.

| Shot | Time (s) | Location | Move | Camera start -> end (look-at) | Beat keys (s) | Foreground / mid / background | In-world labels |
|---|---|---|---|---|---|---|---|
| 1 | 0.0-4.0 | Street | Push in, 6.9 m | (1.3, 2.3, 11.5) -> (0.5, 1.5, 4.7); look (0, 4.4, 0) -> (0.2, 2.35, 0) | 0, 2.0, 3.7 | Blurred lamp post near the lens / bowler-hat man on the plank sidewalk / brick building, neighbours, sky | Painted sign "INDIANA BELL", plaque "1930" |
| 2 | 4.0-7.3 | Office | Sideways track, 0.7 m | (-0.3, 1.44, 2.15) -> (0.4, 1.42, 2.15); look (0.13, 1.2, -0.1) | 4.0, 5.6, 7.1 | Blurred pendant lamp / operator, desk, switchboard / window with the street sliding sideways (0.42 m/s) | Desk nameplate "600 AT WORK", wall calendar "1930" |
| 3 | 7.3-12.2 | Lot | Crane up and back | (-1.6, 1.5, 11.6) -> (-0.4, 5.2, 14.6) -> (2.2, 10.5, 17.2); look (0, 1.25, 8.2) -> (0.2, 4.4, 1.5) | 7.3, 9.4, 11.9 | Blurred barrel / two workers cranking jackscrews / building on rollers and timber cribs, neighbours | Banner "15 INCHES AN HOUR", board "11,000 TONS", sign "INDIANA BELL" |
| 4 | 12.2-15.0 | Office, close | Push in, 1.1 m | (0.3, 1.42, 1.75) -> (-0.3, 1.3, 0.8); look (-0.15, 1.15, -0.4) -> (-0.3, 1.12, -0.42) | 12.2, 13.4, 14.6 | Candlestick phone on the desk / operator sipping / window, switchboard | none new |

Events tied to words:
- "turned" (about 9.5 s): the building rotates 90 degrees from 9.3 to 11.7 s.
- "Fifteen" (10.95 s): the banner drops from its cross pole, 10.95-11.45 s.
- Shot 4: cup rises 12.45-13.05 s, lowers 13.75-14.45 s; the phone jiggles in two rings (12.2-13.25 s, 13.6 s to the end).
