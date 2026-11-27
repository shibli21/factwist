# The Hood That Went Into the Gas Tunnel

Factwist video 032. Format: the mocked maker (an inventor's odd-looking device doubted at the scene of a disaster). Hook formula: the baffling act ("He descended into a gas-filled tunnel in a hood with a tail."). 229 words (`voiceover.txt`, approved and locked; the fresh fact check in `facts.md` found no word to change). Narration: the locked Fenrir style (preset `fenrir`), one request, **not made yet**. Title is 37 characters (the slug says "poison gas"; the title says "gas tunnel", because the gas was methane from the lake bed and the facts check did not confirm a word like "poison").

**All times in this file and in `timing.json` are estimates** (phase 1 of the builder brief): 229 words at 218 words a minute from 0.0 s (`words.estimated.json`), so about 63.0 s of speech and `frames` = round((229 / 218 x 60 + 0.5) x 30) = 1906 (63.53 s). Phase 2 puts the real word times from `sentence_times.json` into `W` and `CUT` (the key names are tied to words), keeps the `frames` that `narrate.py` sets, adjusts the few time literals in the place files (the cage's ride in `places/deck.js` `cageY`, the tunnel cage in `places/tunnel.js` `cageY`) and re-checks every beat.

Status: phase 1 (picture built on estimated times, no sound, no thumbnail).

## Beats (estimated times)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.30 | He descended into a gas-filled tunnel in a hood with a tail. | 1 deck: Morgan in his hood, lantern in hand, rides the cage down; the camera rides with him |
| Setup | 3.30 to 7.16 | You see, in July 1916, Cleveland was digging a water tunnel under Lake Erie. | 2 lake: down from high over the lake to the crib; the tunnel glows under the water |
| Disaster | 7.16 to 8.53 | Gas caught fire and exploded. | 3 tunnel: two miners at the heading; fire rolls out of the face; the flash |
| Stakes | 8.53 to 14.31 | The men at the surface couldn't see what had happened below. Rescuers went down, and some of them were overcome too. | 3 tunnel (same flight): thrown back down the tunnel to the shaft, up the shaft to a square of sky; the cage brings two rescuers down; one kneels, one sits |
| The inventor | 14.31 to 19.27 | A police officer remembered a local inventor called Garrett Morgan. He'd seen Morgan demonstrate a hood for firefighters. | 4 demo: the officer's face, then Morgan at a smoking tent in his hood, firefighters watching |
| Arrival and mockery | 19.27 to 32.48 | So they sent for him. Morgan arrived with his brother Frank and several hoods. A man at the shaft stared. You want to go down wearing that? Earlier rescuers had already been brought up barely able to breathe. Now Morgan wanted volunteers to go back down with him. | 5 deck: the officer sends a runner; Morgan and Frank walk in carrying hoods; the man at the shaft stares and points; the men on blankets; two volunteers step up |
| Payoff | 32.48 to 36.33 | The brothers went in with two volunteers. They reached men who were still alive. | 6 tunnel: four in hoods walk in through the gas to a man sitting against the wall; he looks up and lifts a hand |
| Payoff seen from above | 36.33 to 41.56 | The watcher saw the lift come back up with a survivor. There had been someone left to bring out. | 7 deck: low at the shaft mouth, the cage rises with a hooded volunteer and a survivor |
| Mechanism reveal | 41.56 to 53.94 | Here is what the hood was designed to do. In a fire, hot smoke rises. Morgan wanted firefighters to be able to draw air from below that smoke. The long tail was its air tube. That was the point of making it hang so low. | 8 reveal: a cut-open room on fire on a plinth; the smoke layer comes down; motes of air drift into the tail's mouth; the tail turns x-ray and beads of air run up it |
| Last lines | 53.94 to 63.03 | The rescue crew had taken the hoods into real danger. A man who'd gone down to help was alive because somebody came back for him. The lift came back with one more man. | 9 deck: the crew with hoods in hand; the survivor in a blanket nods at Morgan; the cage rises with one more man |

## Rulebook check

- Hook: 12 words, a concrete baffling act (a hood with a tail, into a gas-filled tunnel), first word at 0.0 s, no intro. "You see," opens the setup at about 3.3 s; place, year and stakes by 14 s.
- Mockery: the dramatised doubter at the shaft ("You want to go down wearing that?") at about 24.8 s, set against the documented fact that earlier rescuers were brought up barely breathing.
- Disaster at 7 s (the explosion) and the payoff at 32 to 41 s (the men still alive, the cage coming up with a survivor). The usual order is changed by the story itself: the explosion comes first and the rescue is the payoff.
- Mechanism reveal in the last quarter (from 41.6 s of 63.5), inside the world: a built, lit cut-open room with a fire, a smoke layer, the firefighter in the hood, the tail in x-ray with air running up it, pills on their words.
- Last line: 8 words, ends about 0.5 s before the video does. No outro, no call to action.
- 229 words (target 210 to 230); about 63.5 s (target 55 to 70) at the estimated pace.
- 9 place visits (target 6 to 10), 8 joins (target 8 to 12): flash, cut, flash, whip, cut, whip, flash, whip.
- Title: "The Hood That Went Into the Gas Tunnel", 37 characters ("The [Old Object] That [...]" pattern).

## Fact map

Checked 2026-11-27 (`facts.md`; pages fetched and read, including both 1914 patents).

| Claim in the script | Status | Sources |
|---|---|---|
| He descended into a gas-filled tunnel in a hood with a tail | confirmed by most sources; one differs on the device (see Wording to watch) | [Case Western, Encyclopedia of Cleveland History, Waterworks Tunnel Disasters](https://case.edu/ech/articles/w/waterworks-tunnel-disasters); [Scientific American](https://www.scientificamerican.com/article/black-inventor-garrett-morgan-saved-countless-lives-with-gas-mask-and-improved-traffic-lights/) ("a long tube that hung near the ground like a tail"); [Lemelson-MIT](https://lemelson.mit.edu/resources/garrett-morgan); [Carnegie Hero Fund](https://www.carnegiehero.org/behind-the-scenes-shedding-light-on-the-complicated-case-of-black-inventor-garrett-morgan/) (describes an air bag instead) |
| July 1916, Cleveland was digging a water tunnel under Lake Erie | confirmed | Carnegie Hero Fund (24 July 1916, a fourth under-lake water tunnel); [Cleveland Historical, The 1916 Waterworks Tunnel Disaster](https://clevelandhistorical.org/items/show/736) (Crib No. 5); Encyclopedia of Cleveland History |
| Gas caught fire and exploded | confirmed | Carnegie (methane "ignited and exploded"); Cleveland Historical; ECH |
| The men at the surface couldn't see what had happened below | dramatised, fair | the crew was buried under mud and debris (Cleveland Historical) |
| Rescuers went down, and some of them were overcome too | confirmed (understated) | Carnegie; ECH ("10 would-be rescuers who were overcome by gas") |
| A police officer remembered Morgan; he had seen Morgan demonstrate a hood for firefighters | confirmed | Carnegie; ECH; [USPTO, Courage and Caution](https://www.uspto.gov/learning-and-resources/journeys-innovation/historical-stories/courage-and-caution); [US Patent 1,090,936](https://patents.google.com/patent/US1090936A/en) (a fireman's hood with a hanging air tube) |
| Morgan arrived with his brother Frank and several hoods | confirmed | Carnegie ("with his brother Frank Morgan and several smoke hoods"); Lemelson and Wikipedia say four |
| Earlier rescuers had already been brought up barely able to breathe | confirmed | Carnegie; Cleveland Historical |
| The brothers went in with two volunteers | confirmed | Carnegie (Frank Morgan, Thomas Clancy, Thomas Castleberry with Garrett); Lemelson |
| They reached men who were still alive | confirmed | Carnegie (Van Duzen "barely alive" and one more man alive); ECH |
| The lift came back up with a survivor | confirmed | Carnegie (Clancy took Van Duzen up in the elevator) |
| A man who'd gone down to help was alive because somebody came back for him | confirmed | Van Duzen had led the second rescue party and survived (Carnegie, Cleveland Historical) |
| In a fire, hot smoke rises; Morgan wanted firefighters to draw air from below it | confirmed | [US Patent 1,113,675](https://patents.google.com/patent/US1113675A/en) ("the lower portion of the room will be comparatively free from smoke for some time"); Patent 1,090,936 (inlet "from the lowest stratum of air") |
| The long tail was its air tube, made to hang low | confirmed | Patent 1,113,675 (the tubes "unite behind the body to form a single tube" that "depends behind the wearer", its mouth below the body) |

## Left out on purpose

- **The date of the night.** 24 or 25 July (the rescue ran past midnight). The script and the pill say July 1916.
- **The death toll** (20 or 21) and **how many Morgan saved** (two, eight or nine, by source). The script says only "men who were still alive" and "a survivor"; nothing on screen counts them.
- **What exactly was in the hoods that night.** Carnegie describes an air bag at the waist; the patents and most accounts describe the hanging tube. The picture draws the patented hood but never shows the tube drawing clean air in the tunnel; the air beads appear only in the fire reveal.
- **Who carried whom**, the pyjamas, the "Big Chief Mason" disguise, the Carnegie medal dispute, cancelled orders. Outside the story.
- **The order of the rescue parties.** The script says only "earlier rescuers".
- **Night.** The rescue ran through the night; the picture uses the house's golden light on the crib so faces read. Nothing on screen claims a time of day.

## Wording to watch

- "A man at the shaft stared. You want to go down wearing that?" and "the watcher" are dramatised; no named doubter is recorded (Lemelson records that police and firefighters refused to go in). On screen he is a generic worker in a cap.
- "hood with a tail": drawn as the patented canvas hood with a glazed window (enlarged so the face shows), side tubes joining into one long hanging tube. The tube is never shown drawing clean air in the tunnel; the reveal plays in a fire, as `facts.md` asks.
- "real danger": the picture does not suggest the hood made the gas safe (the gas hangs round the hooded men in the tunnel; no airflow is drawn there).
- "A police officer remembered": the officer is generic, no name or badge number; the demonstration yard has no place name or date on it.
- "The lift came back with one more man": no one is named or labelled. The survivor in flight 7 (Van Duzen in the sources) has no pill.
- Deaths are stated, not shown: the miners are last seen flinching as the fire fills the frame; the overcome rescuers kneel and sit; no bodies are shown.
- The pill "MORGAN'S PATENT, 1914" refers to the two patents granted in 1914 (filed 1912 and 1913); the drawing is a toy version, not the patent figure.

## Places (cards)

### Place: deck (flights 1, 5, 7, 9) — `places/deck.js`
- **Purpose:** the shaft head on the water-intake crib, where the surface story happens: the hook, the arrival, the doubt, the survivors coming up.
- **Hero prop:** the lift cage (`props.js` `makeCage`): red posts with rivets, wire mesh on three sides, a folding gate pushed up, a chequer-plate floor, a crosshead with a shackle and the hoist rope, brass guide shoes, a caged lamp, a load plate, a grab bar; under the headframe (`headframe`): lattice legs with braces, a plank platform with a rail, the red sheave wheel on bearings that turns with the cage.
- **People:** Morgan (suit, moustache), Frank (suit, cap), a police officer (navy uniform, peaked cap), a runner, the man at the shaft (overalls, cap, kerchief; he is also the watcher in flight 7), two men on blankets and a kneeling helper, two volunteers (one comes up hooded in flight 7, the other in flight 9), a survivor (grey suit) and one more man. Hooded actors wear no hat; the hood (`wearHood`) sits on the head and its tail on the body.
  - Flight 1: Morgan and Frank, hooded, in the cage; Morgan holds a lantern and looks at the camera, then down as the cage sinks (0.55 s on).
  - Flight 5: the officer points off on "sent" and the runner nods and runs; Morgan and Frank walk in toward the camera carrying four hoods ("arrived"; pill on "Frank"); the man at the shaft turns on "man", stares ("stared", face wide), points at the hoods and says his line ("You want to go down wearing that?"), shakes his head; the men on blankets gasp on "earlier", "barely", "breathe" and the helper reaches to one; Morgan turns on "now", speaks and points down the shaft on "volunteers"; two volunteers walk up and nod.
  - Flight 7: the watcher at the rail; the cage rises from "lift" and stops just after "come back up"; he gasps, then nods on "someone"; in the cage the hooded volunteer reaches to the seated survivor, who looks up on "someone".
  - Flight 9: Frank and a volunteer with hoods in hand ("taken the hoods into real danger"); Morgan's hand on the survivor's shoulder ("a man who'd gone down"); the survivor looks up and nods on "somebody came back"; the cage rises from "lift" with a hooded volunteer and one more man.
- **Flight:** 1 rides down with the cage (camera tied to `cageY`) from outside the cage to inside the shaft. 5 slides along the deck at eye level: officer, the walk-in, the doubter, left to the blankets, back right to Morgan and the volunteers. 7 is low at the shaft mouth from the front right. 9 slides from the crew left to the survivor, then down to the shaft as the cage rises.
- **Dressing:** foreground: buckets, blankets, a stretcher, deck grit; midground: the shaft rail, hazard stripe, drums, crates, rope coils, lanterns, picks and shovels, a telephone box, a stores shed; background: the winch house (CRIB No. 5 sign, drum and flywheel turning with the cage, a smoking stack), lamp poles, the stone parapet with lifebuoys, the lake and Cleveland low on the horizon.
- **Light:** GOLDEN, sun turned to 30 / 20 for every flight.
- **Labels:** GARRETT & FRANK MORGAN (on "Frank", follows them).

### Place: lake (flight 2) — `places/lake.js`
- **Purpose:** where and when: the crib out on Lake Erie, Cleveland on the shore, the tunnel under the water.
- **Hero prop:** the crib: a stone drum with a wet band, a plank deck, a two-storey house with lit windows and a CRIB No. 5 sign, the headframe, a lamp mast, the 48-star flag, a smoking stack, ladders, a landing stage, lifebuoys; a moored steam tug (hull, red band, cabin with portholes, wheelhouse, funnel, mast, fenders) bobbing.
- **Flight:** down from high over the lake toward the crib; the glowing tunnel line comes up under the see-through water on "water".
- **Dressing:** a second, smaller crib and a schooner in the distance; the city with smokestacks; a strip of shore.
- **Light:** GOLDEN 35 / 22, light haze.
- **Labels:** CLEVELAND, JULY 1916 (on "July"); TUNNEL UNDER LAKE ERIE (on "water").

### Place: tunnel (flights 3, 6) — `places/tunnel.js`
- **Purpose:** the disaster and the rescue below.
- **Hero prop:** the bore itself and the shaft bottom: brick lining, plank floor, rails and sleepers, the air pipe on brackets with flanges, crown lamps on a cable, timber sets at the heading, a rock face with rubble, muck cars, a cask, buckets, tools, a SHAFT / NO SMOKING sign; the shaft rises 24 m to a square of sky with three men leaning over; the cage runs in one half of the shaft so the sky shows past it.
- **People:** two miners in helmets (swing picks, flinch on "fire"); two rescuers with lanterns who ride the cage down, walk out, and are overcome (one gasps and kneels, one sits) on "overcome"; in flight 6 Morgan, Frank and two volunteers in hoods with lanterns walk toward the camera, and a man sitting against the wall looks up and lifts a hand on "alive" while Morgan kneels by him.
- **Flight:** 3 starts at the face looking back at the miners; the fire rolls out on "fire", the flash on "exploded"; thrown back down the tunnel to the shaft; looks up the shaft ("couldn't see what had happened below"); down to the cage arriving ("rescuers went down") and the two men walking out into the gas. 6 backs away down the tunnel ahead of the four in hoods to the man against the wall.
- **Light:** a warm hazy underground mood (ROOM with a lilac sky for the shaft top), sun turned 80 / 38 (flight 3) and -80 / 38 (flight 6); lamps near the heading go out in the blast; yellow-grey gas hangs after it.
- **Labels:** none (the words carry it).

### Place: demo (flight 4) — `places/demo.js`
- **Purpose:** the memory: the officer once saw Morgan demonstrate the hood to firefighters.
- **Hero prop:** the smoke tent (canvas walls, pitched roof, tied-back flap, pole, guy ropes and pegs, a dark doorway) pouring smoke, with a smudge pot burning beside it; Morgan in the hood with the tail hanging to the cobbles.
- **People:** the officer (front, "remembered", thinking face, nods on "Morgan"); Morgan waves on "Garrett" and points to the tail's mouth on "demonstrate"; two firefighters in old leather fire helmets (new kit hat `fireman`) nod and gasp; a woman and a boy watch.
- **Flight:** from the officer's face round to Morgan at the tent, then down toward the tail.
- **Dressing:** cobbles, a curb, brick walls with windows, a HARDWARE & SUPPLY sign and a striped awning, trees, lamp posts, a pennant line, a hose reel cart, a hydrant, a ladder, fire buckets, drums, crates, a rope coil, a bench.
- **Light:** GOLDEN 28 / 30.
- **Labels:** GARRETT MORGAN (on "Garrett"), SAFETY HOOD (on "hood").

### Place: reveal (flight 8) — `places/reveal.js`
- **Purpose:** the mechanism, shown in a fire as the patents describe it, not in the tunnel.
- **Hero prop:** a cut-open toy room on a navy plinth with a brass edge: floorboards, wallpaper with a skirting board, a half ceiling with a gold cut edge, a burning armchair, a bookcase, a table, a wall clock, a framed picture, a window glowing orange, a rug; the firefighter in the hood.
- **Acting and effects:** the plume rises from the chair; from "smoke" the grey layer comes down from the ceiling to about 1.05 m, over the firefighter's head; he looks up on "rises", points at the tail's mouth on "draw"; cyan motes of air drift along the floor into the mouth from "air"; on "tail" the tail turns x-ray and beads of air run up it to the hood.
- **Flight:** high and wide round the room, up toward the smoke, down to floor level at the tube's mouth, along the tube to the hood, down to the mouth again.
- **Light:** the dark showroom STAGE mood (as in 005's reveal).
- **Labels:** MORGAN'S PATENT, 1914 ("designed"), HOT SMOKE RISES ("rises"), AIR BELOW THE SMOKE ("below"), AIR TUBE ("air tube").
