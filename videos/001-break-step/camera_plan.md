# Camera plan: "Why armies break step on bridges" (34.5 s, 720x1280, 30 fps, 1035 frames)

Cuts are the real sentence boundaries from `sentence_times.json`: 0, 5.4, 8.7, 11.8, 14.9, 19.3, 24.3, 27.9, 31.2, 34.5 s.
Everything happens around one bridge (river along z, bridge along x, deck x = -13..13 at y = 3, water y = 0). All cameras stay
on the +z side so the flat characters, who march toward +x, are never edge-on. Lens: 80 degree vertical field of view.
Six camera paths carry the nine shots; every path runs through `warpU` (zero speed at its first and last key). Dips to cream
(0.4 s) only at 19.3, 24.3 and 27.9 s; 8.7 and 11.8 are hard cuts inside the same place; 5.4, 14.9 and 31.2 have no cut at all.

| Path | Shots | Time (s) | Move | Beat keys (s) and what they hit | Foreground / mid / background | In-world labels |
|---|---|---|---|---|---|---|
| 1 | 1-2 | 0-8.7 | Signpost close -> crane up toward the bridge -> down beside the deck, sideways track with the column | 0 and 1.3 sign ("1831" at 0.3), 3.4 bridge revealed ("bridge" 3.28), 5.8 beside the ranks, 8.5 rest ("perfect step" 6.6) | Signpost, then chain hangers and rail / column of red coats in ranks of four / tower, river, far bank houses, hills | Signpost BROUGHTON BRIDGE, plank 1831 |
| 2 | 3 | 8.7-11.8 | Low track along the near bank, 3.4 m | 8.7, 10.2 ("bounce" 10.18), 11.6 | Bank grass and reeds / deck and chains flexing with the column on it / far bank, sky | none |
| 3 | 4-5 | 11.8-19.3 | Rides with the whistler, lets go, up to the bolt on the east tower, down to the falling deck end | 11.8, 14.9 (hero), 16.2 bolt (snaps 16.38 "snapped"), 16.95 hold, 18.1 deck end ("dropped" 17.92), 19.0 rest (splash 18.7 "river") | Rail / whistling soldier, neighbours; bolt and saddle; deck end and splash / tower, far bank | none |
| 4 | 6 | 19.3-24.3 | Slow push toward the swing, 1.5 m | 19.3, 21.7, 24.0 (pushes at 19.9, 21.15, 22.4, 23.65; "swing" 23.76) | Tree branch and canopy / child on the rope swing and the soldier pushing / the bridge swaying in the same rhythm | (signpost in the background) |
| 5 | 7 | 24.3-27.9 | Crane up and back over the broken end | 24.3, 26.3 ("Together" 26.28), 27.6 | Water / soldiers wading out, floating hats, beach / fallen deck, east tower, far bank | none |
| 6 | 8-9 | 27.9-34.5 | Slow push on the officer and board, pull out to show the road, push in and rest on the notice | 27.9, 30.5 ("new rule" 30.38), 32.2, 34.0 then held to 34.5 | Officer with hammer / notice board / tower, road with soldiers out of step | Notice BREAK STEP (in frame from 27.9 s) |

Events tied to words:
- Footfalls: left boots land on whole seconds, right boots on the half seconds (2 steps a second); dust puff under each boot.
- Deck bounce is in phase with the boots, amplitude grows from 5.4 s and strongly through shot 3; ripples under the deck each beat.
- Whistle: mouth goes to an "o" at 13.35 s ("whistled" 13.6), notes drift up.
- 16.38 s bolt shears (two halves, sparks, dust), chain whips off the tower and falls on the deck, deck sags; 17.85 s deck end starts to fall; 18.7 s it hits the river (plumes, drops, rings, planks), men tumble in, hats fly off and float.
- Shot 6 light is cooler and bluer; shots 8-9 warm gold.
