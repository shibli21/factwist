# The Bridge Too Flat to Stand

Factwist video 036. Format: the mocked maker (old engineering: an engineer whose design his bosses doubt). Hook formula: the baffling act ("Brunel lowered the scaffolding beneath a bridge his bosses thought it was holding up."), then "You see,". 210 words (`voiceover.txt`, locked, approved). Narration: the locked Fenrir style (preset `fenrir`), one request, **not made yet**. Title is 28 characters.

**All times in this file and in `timing.json` are estimates** (phase 1 of the builder brief): 210 words at 218 words a minute from 0.0 s (`words.estimated.json`), so 57.8 s of speech and `frames` = 1749 (58.3 s). Phase 2 puts the real word times from `sentence_times.json` into `W` and `CUT` (every key is named after its word), keeps the `frames` that `narrate.py` sets, and re-checks every beat. Time literals in the places: only `STRIKES` (0.2, 0.62, 1.04 s) and `DROP_T` (1.12 s) in `places/arch.js`, the hook's maul blows and the frame dropping, timed between "lowered" and "bridge"; everything else is `W.x`, `CUT.x` or an offset from one.

Status: phase 1 (picture built on estimated times, no sound yet, no thumbnail).

## Beats (estimated times)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.82 | Brunel lowered the scaffolding beneath a bridge his bosses thought it was holding up. | 1 arch: a navvy knocks out the wedges, Brunel points, the frame drops, a gap opens |
| Setup | 3.82 to 11.80 | You see, in the 1830s, a new railway had to cross the Thames at Maidenhead. Barges needed room underneath and trains needed a gentle slope up to the bridge. | 2 river, before the bridge: the embankments stop at the banks; a sailing barge; a level line from bank to bank |
| Setup (the design) | 11.80 to 21.71 | Isambard Kingdom Brunel gave them both by building two brick arches that were unusually wide and flat. Each arch rose just twenty-four feet. At the time, they were the flattest, widest brick arches in the world. | 3 river, the bridge built (flash: time jump): Brunel on the bank, low along the arch, 24 FT, wide |
| Mockery | 21.74 to 25.29 | The railway directors didn't trust the shape. Leave the timber in, they said. | 4 boardroom: head shaking at the model, the chairman points at its timber |
| False reassurance | 25.32 to 31.07 | And from the bank, it looked as if Brunel had done what they wanted. The wooden frame was still there underneath. | 5 river: the directors on the bank, one with a telescope; the timber under the arch |
| Escalation (the secret) | 31.10 to 40.70 | But Brunel had quietly lowered it. A thin gap ran between wood and brick. As far as the directors could tell, the arch still had its crutch. It had already been standing on its own. | 6 arch: Brunel pleased with himself, the camera along the gap, then the whole arch |
| Disaster | 40.73 to 47.86 | Eventually bad weather took the timber away. A bridge with one hundred and twenty-eight feet between the sides of each arch stayed exactly where it was. | 7 storm: the frame torn away into the flood; 128 FT; still standing |
| Mechanism reveal | 47.89 to 55.84 | Here is the trick. The bricks squeeze against each other. In a flat arch, that squeeze pushes out hard at the ends. The masonry at the ends pushes back. | 8 reveal: the cut-open toy arch, glowing joints and thrust line, red arrows out, cyan arrows back |
| Last line | 55.87 to 57.8 (video ends 58.3) | The bridge had already passed its test. | 9 river: a train crosses, Brunel smug at us |

## Rulebook check

- Hook: 14 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," opens the setup at about 3.9 s; the stakes (a railway that must cross a navigable river on a gentle slope) by 11.8 s.
- Mockery: the directors' documented distrust and their order to leave the timber in (21.7 to 25.3 s), then the false reassurance (25.3 to 31.1 s).
- Escalation: the secret lowering (31.1 to 40.7 s). Disaster: the weather takes the timber at about 41 s (target about 45 s); the payoff (it stays up) by 47.9 s.
- Mechanism reveal in the last quarter (from 47.9 s of 58.3): an in-world cut-open model with moving glowing parts and pills on their words.
- Last line: 7 words, about 0.5 s before the video ends. No outro, no call to action.
- 210 words (target 210 to 230); 58.3 s at the estimated pace (target 55 to 70). A real Fenrir take (often about 230 wpm) may land near 55 s.
- 9 place visits (target 6 to 10), 8 joins (target 8 to 12): cut (start), whip, flash, whip, whip, whip, flash, flash, whip. Flights 2 and 3 are the same place back to back: the time jumps from before the bridge to the bridge built, so the join is a flash.
- A new beat in view every 1.5 to 4 s: pills, the barge, the dashed level line, the dimension marks, the wedges, the falling frame, the reveal's glows and arrows.
- Title: "The Bridge Too Flat to Stand", 28 characters.

## Fact map

Checked 2026-11-27 (see `facts.md`: pages fetched and read).

| Claim in the script | Status | Sources |
|---|---|---|
| Brunel lowered the timber frame under a bridge his bosses thought it was holding up | reported widely; not seen in a primary record (earliest: MacDermot, *History of the GWR*, 1927) | [Network Rail](https://www.networkrail.co.uk/who-we-are/our-history/iconic-infrastructure/the-history-of-the-maidenhead-bridge/) ("Secretly, Brunel arranged for the timber frame to be slightly lowered"); [Grace's Guide](https://www.gracesguide.co.uk/Maidenhead_Railway_Bridge); [Wikipedia](https://en.wikipedia.org/wiki/Maidenhead_Railway_Bridge) |
| 1830s: a new railway had to cross the Thames at Maidenhead | confirmed | Wikipedia (GWR Act 1835; bridge completed 1838, opened 1 July 1839); Network Rail |
| Barges needed room underneath | confirmed | Network Rail (the Thames Navigation Commissioners: channel and towpath not to be obstructed, one river pier only) |
| Trains needed a gentle slope up to the bridge | confirmed | Network Rail (approaches 1 in 1,320); Grace's Guide (flat arches avoided a hump) |
| Two brick arches, unusually wide and flat | confirmed | Grace's Guide; [Brunel Museum](https://thebrunelmuseum.com/?p=16282) |
| Each arch rose just 24 feet | confirmed | Grace's Guide and the 1870 *Life of Brunel* (24 ft 3 in); Wikipedia |
| At the time, the flattest, widest brick arches in the world | confirmed | Grace's Guide ("at the time of building"); Brunel Museum |
| The railway directors didn't trust the shape; "Leave the timber in" | confirmed as reported; the words are dramatised | Network Rail; Wikipedia (citing MacDermot); [Victorian Web](https://www.victorianweb.org/victorian/technology/bridges/50.html) |
| From the bank it looked as if Brunel had obeyed; the frame was still there | confirmed | Grace's Guide (the formwork "appeared to be in place") |
| Brunel had quietly lowered it; a thin gap between wood and brick | confirmed as reported | Network Rail; Victorian Web ("a small gap"); [Mike Higginbottom](https://mikehigginbottominterestingtimes.co.uk/2025/02/06/the-sounding-arch) |
| It had already been standing on its own | confirmed as reported | Grace's Guide, Wikipedia ("no structural effect"); Higginbottom ("self-supporting") |
| Eventually bad weather took the timber away | confirmed; storm or flood is disputed | Wikipedia (storm, and flood); Grace's Guide (floods); Higginbottom (autumn storm); [thames.me.uk](https://thames.me.uk/s00710.htm); Network Rail gives both |
| 128 feet between the sides of each arch; it stayed where it was | confirmed | Grace's Guide, Wikipedia, Network Rail (128 ft span); Wikipedia ("no ill effects") |
| Mechanism: the bricks squeeze; a flat arch pushes out hard at the ends; the masonry at the ends pushes back | confirmed (standard arch statics) | Grace's Guide and the 1870 *Life of Brunel* (horizontal thrust about 10 tons per square foot); a flatter arch of the same span has a larger horizontal thrust, carried by the pier and abutments |

## Left out on purpose

- **The two removed lines** in the old plan (`breakdown.md`: the gap "hidden by the arch", "touch it from a boat"): no source gives either; the picture makes no claim about how visible the gap was.
- **The first easing went wrong** (1838, before the mortar had set; the eastern arch's lower rings separated and were repaired). The script never says the arches did not move during building; the picture shows nothing about it.
- **When the order was given, and when the storm came.** No date on screen for either; the only date is "1830s".
- **Storm or flood.** The picture shows both rain and a high brown river, matching "bad weather".
- **The size of the gap.** No number anywhere; the pill says only THIN GAP. The toy gap is 0.3 m so it reads on screen.
- **The 1890s widening, the Sounding Arch, Turner's *Rain, Steam and Speed*.** Outside the story.

## Wording to watch

- The whole lowered-frame story is reported by many sources but traced only to a 1927 company history (Grace's Guide calls it "claimed"). No added precise details: no gap size, no date for the lowering or the storm, no named director. The boardroom pill says only DIRECTORS.
- "Leave the timber in, they said" is dramatised; the chairman points at the model's timber while saying it. The order is reported, not quoted.
- "scaffolding" and "crutch" are lay words for the timber centring. The picture shows centring (curved ribs, lagging, posts, folding wedges).
- The hook shows Brunel directing a navvy who knocks out the wedges: the sources say Brunel arranged for the frame to be lowered; who did the work is not recorded.
- "stayed exactly where it was" is true of the storm, but the arches did settle slowly over decades: the storm's pill says STILL STANDING, never "no movement".
- "one hundred and twenty-eight feet between the sides of each arch" is the clear span: the 128 FT mark runs from the abutment face to the river pier face. The 24 FT mark runs from the springing to the crown of the underside.
- The dashed glowing line in flight 2 stands for where the level track must cross (the gentle slope), not a measured gradient. The embankments' fall away from the bridge is exaggerated for the toy world.
- The train in the last flight stands for the bridge in use (it opened in 1839, the timber went in 1839); the engine is our own design with a plain G W R plate, not a named locomotive. The barge's mast is drawn low (spritsail barges lowered theirs for bridges).
- The reveal is a model many times simplified: 25 bricks in one ring, arrows for the thrust, the glowing line for the line of thrust.

## Places (cards)

### Place: under the first arch (flights 1 and 6) — `places/arch.js`
- **Purpose:** the hook (the frame lowered) and the secret (the gap; the arch on its own).
- **Hero prop:** the bridge (`bridge.js`) close up: three rings of glossy voussoirs on the downstream face, the brick spandrel, string course, parapet and coping above; under it the timber centring: curved ribs in sections, plank lagging, posts on piles, X braces, walings, cross ties, cap plates, folding wedges; a working stage on the face with boards, bearers, end rails, a ladder down to a moored rowing boat.
- **People:** flight 1: a navvy (overalls, cap, red kerchief) strikes the folding wedges with a maul at 0.2, 0.62 and 1.04 s; Brunel (frock suit, pale cravat, tall topper) points at them from the start; the wedges fly out and the whole frame drops at 1.12 s (dust off the lagging, splashes below); the navvy flinches, looks round happy on "bosses"; Brunel looks up at the gap on "bridge", then a smug look at us. Flight 6: Brunel alone, hands on hips, smug at us; nods on "quietly"; points up at the gap on "lowered"; looks back at us on "wood".
- **Flight:** 1: on the two of them across the stage, then sideways and up to the gap at eye level (light shows through it). 6: on Brunel, up to the gap and along it toward the crown, then back and out over the water to the whole arch on its frame.
- **Dressing:** on the stage: a bucket, a coil of rope, a pile of spare wedges, a tool box, a lantern, a red drum, a stack of timbers; below: the rowing boat, the ladder; behind: the river, the banks with willows and reeds, the town, wooded hills.
- **Light:** `MOOD.GOLDEN` with the sun from the camera side (`sunAt(GOLDEN, -12, 28)`).
- **Labels:** THIN GAP ("gap", following the camera along the gap), STANDING ON ITS OWN with a tick ("standing").

### Place: the Thames at Maidenhead (flights 2, 3, 5, 9) — `places/river.js` (shared world in `set.js`)
- **Purpose:** where and when, the needs, the design, the directors' view, the ending.
- **Hero prop:** the whole bridge: two flat elliptical arches (39 m span, 7.4 m rise), the river pier with cutwaters and stone caps, three round flood arches each side, pilasters, string course, parapets, the broad-gauge baulk road (rails on long timbers, transoms) on ballast, embankments; the centring under both arches in flights 3 and 5; in flight 2 only the embankments are there.
- **People:** flight 2: a surveyor with a theodolite and a navvy on the embankment end; a bargeman at the tiller. Flight 3: Brunel on the right bank with a drawing roll, smug at us on "Isambard Kingdom Brunel", turns and points at the arches on "both". Flight 5: three directors (frock suits, top hats, older faces) on the left bank; the chairman looks through a telescope on "bank", turns to us smug and nods on "wanted"; one nods happily, one with hands on hips nods smugly. Flight 9: Brunel on the bank, hands on hips, smug at us, nods on "passed".
- **Flight:** 2: from above the end of the embankment, looking along the railway at the river; down to the barge sailing past; up and back to see the dashed level line from bank to bank. 3: on Brunel; low along the face of the second arch; in to the 24 FT mark; out to a wide view of both arches. 5: on the directors, then swinging past them to the timber under the first arch. 9: low on the bank with Brunel, the arch above and the train crossing.
- **Dressing:** foreground: the towpath, reeds, mooring posts, rowing boats, a contractor's hut, timber stacks, brick pallets, wheelbarrows, lime casks, a derrick crane, the MAIDENHEAD sign; midground: willows, the bridge; background: the town (23 houses), a church with a spire, wooded hills on every side.
- **Light:** `MOOD.GOLDEN` turned per flight (`sunAt(GOLDEN, 28, 24)`, `(80, 26)` for the directors, `(345, 15)` low for the ending).
- **Labels:** 1830s ("1830s", over the barge), BARGES NEED ROOM ("room"), GENTLE SLOPE with a tick ("slope"), 24 FT ("twenty-four", with a glowing dimension mark), WORLD'S FLATTEST ("flattest"), WORLD'S WIDEST ("widest"), TIMBER STILL IN with a tick ("still").

### Place: the boardroom (flight 4) — `places/boardroom.js`
- **Purpose:** the mockery: the directors' distrust and their order.
- **Hero prop:** the presentation model of the flat arch on its baseboard (brick, painted river, the timber frame under it), on a walnut table with a green leather top.
- **People:** three directors (hatless indoors) behind the table: the chairman (grey hair, moustache) looks at the model, then up at us; one (glasses) shakes his head on "trust"; the third points at the model on "shape"; the chairman points at the model's timber and speaks "Leave the timber in" (23.6 to 25.0 s); the other two nod on "said".
- **Flight:** a slow push in across the table to the three faces.
- **Dressing:** the GREAT WESTERN RAILWAY name board, a gilt-framed line map (LONDON, MAIDENHEAD, BRISTOL), two sash windows with curtains and blinds, green wallpaper, dado panelling, cornice, a sideboard with a decanter, glasses and a clock, a fireplace with a fire, candlesticks and a painting of an engine, a bookcase, a wall clock, an engineering drawing, a coat stand with top hats, a rug, a globe, a waste basket, papers, an inkwell and pen, candlesticks on the table, side chairs.
- **Light:** `ROOM`, warm, the key from the camera side.
- **Labels:** DIRECTORS ("directors").

### Place: the storm (flight 7) — `places/storm.js`
- **Purpose:** the disaster that proves him right.
- **Hero prop:** the same bridge in a downpour, the river up and brown; the lowered centring under the first arch is torn away: the lagging sections drop into the flood one after another and drift off, the five rib frames topple downstream and float away (all pure functions of t), splashes where they land.
- **People:** none (the weather is the actor).
- **Flight:** low by the first arch as the frame goes, then back and up to the whole arch standing over the floating wreckage.
- **Dressing:** rain streaks, the flooded river, the banks, the town and the hills in grey haze, floating timber.
- **Light:** a dark overcast storm mood (`STORM`).
- **Labels:** 128 FT ("twenty-eight", with a glowing mark across the clear span), STILL STANDING with a tick ("stayed").

### Place: the reveal (flight 8) — `places/reveal.js`
- **Purpose:** the mechanism.
- **Hero prop:** a glossy toy model of one flat arch: 25 separate terracotta bricks in a ring between two brick end blocks with stone caps, on a navy plinth with a brass edge and a strip of blue water; a see-through glowing spandrel and deck above. On "squeeze" a glow runs through every joint from the crown outward, the bricks warm and press in, the line of thrust lights up inside the ring; on "pushes" big red arrows grow outward at both ends and throb on "hard", the end blocks shudder; on "masonry" the end blocks light up cyan; on "pushes back" cyan arrows push in.
- **Flight:** an orbit: wide, round to the crown, down to the left end for the push out, back out to the whole model.
- **Dressing:** a glossy grid floor, a gradient back wall.
- **Light:** `STAGE`, a dark showroom with a warm key.
- **Labels:** SQUEEZE ("squeeze"), PUSHES OUT ("out"), PUSHES BACK with a tick ("pushes back").

## Kit additions

None. Everything new is in this folder: `bridge.js` (the bridge and its centring), `props.js` (barge, rowing boat, engine and coaches, maul, telescope, drawing roll, houses, church, hut, timber and brick stacks, derrick, sign, mooring post, reeds, the arch model, a dimension mark, rain), `people.js`, `set.js` (the shared riverside world).

## Checks (phase 1, 2026-11-27)

- Still frames at half size: one a second over the whole video (seconds 1 to 58), plus stills at and between the beats of every flight, re-rendered after each round of fixes (framing of the hook and the boardroom, the directors cut by the frame edge, faces hidden by the model, the voussoirs too big, the black strap plates, pills off the frame edge, the camera passing empty grass between the directors and the bridge, the gentle-slope view).
- One 3 s motion test (frames 0 to 89, flight 1: the maul blows, the wedges flying out, the frame dropping, the gap opening), six frames looked at.
- Mean luma of the checked stills: 0.41 to 0.51 outdoors (a little bright), 0.43 in the boardroom, 0.31 in the storm, 0.30 in the reveal.
- Nobody has watched it in motion at full length; there is no sound yet.
- Weak spots: in the hook the maul is hard to see during the first blows (the post is in front of it) and Brunel's pointing arm does not read at half size; the gentle-slope idea is carried by a pill and a far-off dashed line, not by anything that looks like a slope; the river surface has a busy dappled pattern; the 24 FT and WORLD'S pills shrink as the camera pulls away; in flight 6 the bricks fill the frame while the camera runs along the gap; the storm frames are grey and low in saturation (by design) and the floating lagging reads as brown triangles; the reveal is dark and the model fills only the middle band of the frame; PUSHES BACK is on screen for only about half a second; the last flight is short (2.5 s) and the engine is mostly hidden behind the parapet.
