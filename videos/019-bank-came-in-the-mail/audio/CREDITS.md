# Sound credits for 019-bank-came-in-the-mail ("The Bank That Came in the Mail", v2)

Paste the music line into the video description; the licence requires it.

## Music (credit required)

"Investigations" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

- Source: https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100646 (library copy `music/bgm-investigations.mp3`).
- Edits: the first 54.77 s are used as a continuous bed under the whole video, about 17 dB under the voice, raised about
  4 dB for the truck crash, lowered 1 dB under the map reveal, and stopped in the last 0.3 s.

## Narration

ElevenLabs, the designed voice "Factwist Storyteller Bright" (`Ex4Kn9ci7BFQoMq1Chgk`, model `eleven_v4`, preset
`el_bright_breath` in `engine/tools/voices.json`), on the paid account: one request on 2026-12-08
(`audio/voiceover.raw.wav`), 0.3 s breaths kept at sentence ends, sped to 205 wpm by `narrate.py`; 54.46 s from first
word to last.

## Generated sound effects (ElevenLabs, `eleven_text_to_sound_v3`, paid account, one request each on 2026-12-08)

Made under the script approval; no credit required. Each file's loudness shape was checked before it was placed.

| File (`audio/sfx/`) | Prompt (short) | Length | Used for |
|---|---|---|---|
| `brake-squeal.mp3` | old 1910s truck brakes squealing to a stop on a dirt street | 1.6 s | the U.S. MAIL truck stopping at the post office (35.8 s); the file is quiet (peak -18 dBFS), placed at +8 dB |
| `steam-ears.mp3` | cartoon steam out of an angry character's ears, rising kettle whistle and hiss | 1.5 s | the clerk's steam gag on "paid" (53.5 s) |
| `fire-whoosh.mp3` | a truck fire igniting: a whoosh of flame catching, then crackling | 2.0 s | the wreck catching fire (31.5 s) |
| `toy-train.mp3` | a small wind-up toy steam train chugging on a tabletop track | 2.5 s | the toy mail train on the map (44.4 to 46.6 s) |
| `train-whistle.mp3` | a small toy steam train whistle, two short high toots, light and distant (QA round 1) | 1.1 s of sound | a faint whistle as the toy train crosses into Colorado (45.2 s) |

## Library sounds (all CC0, no credit required)

- Street and canyon ambience: kresiek (`amb_outdoor1_loop.ogg`), opengameart.org.
- Room tone: The Shop Collection (`TheShopCollection_convenience_store_drinks_fridge_drone.wav`, `..._drone_2.wav`).
- Wood, metal, plank, plate, mining, soft impacts and footsteps: Kenney Impact Sounds (kenney.nl).
- Glints, clock ticks: Kenney Interface Sounds (`glass_002`, `glass_004`, `tick_002`).
- Bill slap, coins, brake latch, creaks, cloth (sleeve, pointing arm, the toy crow's wings): Kenney RPG Audio.
- Paper rustles: Owlish Media home sounds (`Paper & Stationery`).
- Truck engine and toy-truck loops, chain snap and clatter, gravel, scattering bricks, the rising front
  (`sfx100v2_loop_construction_site`): rubberduck General Sounds 100 v2 (`sfx100v2_*`), opengameart.org.
- Footsteps on floorboards: rubberduck (`sfx100v2_footstep_wood_*`). Sweat drop: rubberduck Water 40 (`bubble_02`).
- Scale-needle spring and board overshoots: ez-boings (`bung_01`, `bing_01_0`, `bing_02`), opengameart.org.
- Whip-pan swish and the truck rushing past the lens: artisticdude, Swishes Sound Pack (`swish-9`, `swish-11`).
- Fire crackle bed: antum (`fire-1.wav`), opengameart.org.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and
run `python engine/tools/mix.py 019-bank-came-in-the-mail` (check with `--wav-only`; the picture is not rendered again).
