# The Bet Against a 90-Year-Old

Factwist video 017, made from the backlog on 2026-11-26 in the Glossy Toy look. Format: the hidden system (an odd French contract, the viager) told through a mocked maker in reverse (the clever buyer who loses). Hook formula: the baffling act ("A lawyer agreed to pay a ninety-year-old woman every month until she died, just to get her flat."), then "You see,". 227 words (`voiceover.txt`, locked). Narration: the locked Fenrir style (preset `fenrir`: Gemini Fenrir, raised one semitone, pauses cut to 0.06 s), one request (made by the orchestrator); 56.84 s from first word to last, 240 wpm. Video length: 57.67 s (1730 frames at 30 fps). Title is 28 characters.

Status: script, narration and timing locked. Built in two phases (`docs/builder-brief.md`): the picture first on estimated word times, then retimed to the real ones from `sentence_times.json` (`W` and `CUT` in `timing.json`). Four times inside spoken numbers are interpolated, because the transcriber gives one time to a whole number: "nine" (25.8 s, in "a hundred and nine"), "seventeen" (29.9), "twenty" (36.95) and "twenty-two" (52.1).

## Beats (real times from `sentence_times.json`)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 4.12 | A lawyer agreed to pay a ninety-year-old woman every month until she died, just to get her flat. | 1 street: the envelope at her door, up to her flat |
| Setup | 4.50 to 8.64 | You see, in 1965, in Arles, France, Jeanne Calment had no family left. | 2 flat, 1965 |
| The deal | 8.84 to 17.00 | So she sold her flat to a lawyer, André-François Raffray, the French way. He would pay her two thousand five hundred francs a month for as long as she lived. Then the flat was his. | 3 office, 1965 |
| The doubter's sum | 17.34 to 21.34 | She was ninety. He was forty-seven. He did the maths. A few years, at most. A bargain. | 3 office |
| It does not work | 21.76 to 24.52 | The envelopes went out. She turned a hundred, and was still riding her bicycle. | 4 street, 1975 |
| Escalation | 24.90 to 30.3 | She turned a hundred and nine, still living on her own. She smoked a cigarette after meals until she was a hundred and seventeen. | 5 flat, 1984 |
| Escalation | 30.52 to 31.80 | And the envelopes kept going out. | 6 office, about 1990 |
| Twist | 31.98 to 38.52 | Then, on Christmas Day, 1995, the lawyer died. He was seventy-seven. She was a hundred and twenty. And his widow had to keep paying. | 7 street, Christmas 1995 |
| Mechanism reveal | 38.84 to 50.74 | Here is the trick. A French life sale is a bet on one date: the day the seller dies. Every month she lives, the buyer pays again. The contract follows her life, not his. So the debt passed to his family. In the end, they paid her more than double what the flat was worth. | 8 reveal stage |
| Last line | 50.94 to 56.84 | She lived to a hundred and twenty-two, the oldest person ever recorded. Her verdict? In life, one sometimes makes bad deals. | 9 her 122nd birthday |

## Rulebook check

- Hook: 18 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," at 4.50 s.
- Stakes and the doubter's sum by 21.3 s ("A few years, at most. A bargain."): the buyer is the one who laughs, and it is his own bet.
- Escalation in three steps (100, 109, 117), the twist on Christmas Day 1995 at 32.0 s, the reveal from 38.8 s (the last third), the last line her own words, ending 0.8 s before the video does.
- 227 words (target 210 to 230); 57.67 s (target 55 to 70). The Fenrir take came back at 240 wpm, above the 215 to 220 house pace; kept, since the narration is locked.
- 9 place visits (target 6 to 10) and 8 joins (target 8 to 12). Two places are visited three and two times; never back to back.
- No death on screen: Raffray's death is told on a Christmas street; his widow, in black, posts the envelope.
- Title: "The Bet Against a 90-Year-Old", 28 characters.

## Fact map

Checked 2026-11-26 against `voiceover.txt` (copied from `facts.md`, which checked the earlier wording "a hundred and ten"; the script now says "a hundred and nine", as `facts.md` proposed). The main sources are the Associated Press report of 28 December 1995 (reprinted in the New York Times, 29 December 1995), Guinness World Records, Robine and Allard's age-validation study, and Zak (2019).

| Claim in the script | Status | Sources |
|---|---|---|
| A lawyer agreed to pay a 90-year-old woman monthly until she died, then take her flat | Confirmed. Raffray was a notaire (civil-law notary); Guinness calls him "a lawyer" | [AP via NYT, 29 Dec 1995](https://www.bauer.uh.edu/nlangberg/teaching_files/Summer_2008/a%20120-year%20lease%20on%20life.pdf); [Guinness, oldest person](https://www.guinnessworldrecords.com/world-records/oldest-person) |
| 1965, Arles, France | Confirmed by most sources (AP: "30 years ago"; Guinness: "in 1965"; Robine & Allard: at age 90). Zak notes that one account has Raffray acquiring the contract in 1967 to 1969 | AP 1995; [Guinness 2024 profile](https://www.guinnessworldrecords.com/news/2024/2/oldest-person-ever-122-year-old-jeanne-calments-extraordinary-life-765016); [Robine & Allard, Validation of Exceptional Longevity](https://www.demogr.mpg.de/books/odense/6/09.htm); [Zak 2019, via Europe PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6424156/) |
| She had no family left | Confirmed. Her daughter died in 1934, her husband in 1942, and her grandson Frédéric Billot on 13 August 1963. AP: "has no direct descendants" | AP 1995; Robine & Allard; [Wikipedia](https://en.wikipedia.org/wiki/Jeanne_Calment); Guinness ("without heirs") |
| André-François Raffray | Confirmed | AP 1995; Guinness; Robine & Allard ("Maître André-François Raffray") |
| "The French way": a sale en viager | Confirmed | AP 1995 ("Buying apartments 'en viager' or 'for life' is common in France") |
| 2,500 francs a month for as long as she lived | Confirmed | AP 1995; Guinness 2024; Zak |
| She was 90 and he was 47 | Confirmed: "Raffray – then aged 47" | Guinness 2024; AP 1995 (90-year-old) |
| "A few years, at most" | Supported: an annuity was priced on a life expectancy of about 3 years for a 90-year-old Frenchwoman in 1965 | Zak 2019 |
| At 100 she was still riding her bicycle | Confirmed: "rode a bicycle until she was 100" | AP 1995; Guinness 2024 |
| At 109 she was still living on her own | Confirmed: she moved to the nursing home on 10 January 1985, six weeks before her 110th birthday | Robine & Allard; Wikipedia ("lived on her own from age 88 until shortly before her 110th birthday") |
| She smoked a cigarette after meals until 117 | Confirmed: "after her meals she would ... smoke a cigarette"; "she began aged 21 and stopped when she was 117" | Guinness 2024; Guinness oldest-person page; Wikipedia |
| Raffray died on Christmas Day 1995, aged 77, when she was 120 | Confirmed | AP 1995 ("this Christmas, Mr. Raffray died at age 77"); Guinness 2024; Wikipedia (25 December 1995) |
| His widow had to keep paying | Confirmed: "his widow is obligated to keep sending the monthly check" | AP 1995; Guinness 2024 ("his family were required to continue paying"); Zak (widow Huguette Raffray) |
| A viager is a bet on the seller's death date, and the buyer pays every month she lives | Confirmed as a description of the contract | AP 1995 ("the buyer ... gambles on getting a real estate bargain – provided the owner dies in due time") |
| They paid more than double what the flat was worth | Confirmed: by his death Raffray had paid "more than twice the apartment's current market value" (about $184,000) | AP 1995; Guinness 2024; Wikipedia |
| She lived to 122, the oldest person ever recorded | Confirmed: 122 years and 164 days, the oldest fully authenticated age | Guinness; Robine & Allard |
| "In life, one sometimes makes bad deals" | Confirmed, AP's English rendering, said on her birthday on 21 February 1995 | AP 1995; Guinness 2025 article |

## Left out on purpose

- **The exact contract year.** Zak (2019) notes one account in which Raffray acquired the annuity between 1967 and 1969. AP, Guinness and Robine & Allard give 1965 and age 90; the script keeps 1965.
- **The identity-swap theory** (Zak 2019). Guinness keeps the record and the revalidation answers it; "oldest person ever recorded" stays true either way.
- **Totals in money.** AP gives about $184,000 by his death; later totals vary, so the script says "more than double". The reveal's balance shows "more than 2x", not a sum.
- **Why she moved into the home** (a small fire, or frozen pipes): accounts differ.
- **The flat's address** and the shop below it: not shown. The house number 12, the street plate `ARLES` and the shops on screen are set dressing.

## Wording to watch

- **The take, by transcript only.** The transcriber wrote "Aral" (Arles), "Jean-Paul Montt" (Jeanne Calment), "André-François-Rafre" (Raffray), "He did the mass" (maths) and "what the flower was worth" (flat). The French names are a usual transcriber miss; "flower" for "flat" is worth a listen before upload. Nobody has listened to the take.
- **"A lawyer"**: Raffray was a French notaire. Guinness says lawyer, AP says notary public. His desk plate on screen says `NOTAIRE`.
- **"He did the maths. A few years, at most. A bargain."**: his thoughts are dramatised; the pricing logic (about 3 years) is real. The sum on his pad ("2 500 F x 12 mois x 3 ans ? = 90 000 F") is our illustration of that logic, not a document.
- **"The envelopes went out"**: AP says "the monthly check". The postman, the letterbox and the envelopes are a picture of that.
- **The scenes of 1975 and 1984** (the postman, the bicycle in front of her building, the cake with 109 and the cigarette at her table) are pictures of the facts, not records of those days. At 117 she lived in the home; the cigarette is shown at 109, in her flat, which is also true.
- **Christmas Day 1995**: the widow posting the envelope that evening is a picture of "had to keep paying"; payments were monthly.
- **"Her verdict? In life, one sometimes makes bad deals."**: said on 21 February 1995, ten months before Raffray died. On screen she says it at her 122nd birthday party (1997), as a verdict on the whole deal.
- **"So the debt passed to his family"**: the obligation passed to his widow (AP), with the family behind her; the reveal shows "his family" as three teal pawns.
- **The reveal** is a model, not data: the balance tips when the envelopes pass the flat's value and then twice it; the timeline is to scale (1965 to 1997).

## Shot list (nine flights, one per place visit)

| # | Place | From to (s) | Join in | What happens |
|---|---|---|---|---|
| 1 | Street, her building | 0.00 to 4.33 | (start) | At her green door, Raffray (47) holds out an envelope on "pay"; she (90) takes it on "every month" (pill `EVERY MONTH`); smug nod on "died"; he looks and points up at her balcony as the camera cranes up to it (pill `HER FLAT`). |
| 2 | Flat, 1965 | 4.33 to 8.74 | whip | The 1965 calendar (pill `1965`), Arles through the balcony doors (pill `ARLES, FRANCE`), left to her in the armchair (pill `JEANNE CALMENT`); she picks up a family photograph and looks at it, sad, on "no family left". |
| 3 | Office, 1965 | 8.74 to 21.56 | flash | She signs the contract `VENTE EN VIAGER`; across to him and his plate `Me A.-F. RAFFRAY NOTAIRE` (pill `A.-F. RAFFRAY`), he points at the contract (pill `EN VIAGER`); he puts the envelope at her end of the desk (pill `2,500 F A MONTH`), she takes it, smiling (pill `FOR LIFE`); he lifts the key of her flat on "flat", glint; pills `90` and `47`; he writes his sums on the pad as the blank sheet slides off it (pill `A FEW YEARS`); both smug, pill `A BARGAIN`. |
| 4 | Street, 1975 | 21.56 to 24.71 | whip | The postman walks up and posts the envelope into her letterbox on "envelopes"; she rides past on her bicycle, aged 100 (pill `100` riding with her), the postman waves. |
| 5 | Flat, 1984 | 24.71 to 30.42 | whip | Her cake with `109` (pill `109`); she blows out the nine candles on "nine", wisps; back to show the table laid for one (pill `ON HER OWN`); after the meal she takes a cigarette from the ashtray, one small puff, and puts it back (pill `UNTIL 117`). |
| 6 | Office, about 1990 | 30.42 to 31.89 | whip | Raffray, grey now, adds one more envelope to the towers of them; the calendar says 1990. |
| 7 | Street, Christmas 1995 | 31.89 to 38.68 | flash | Christmas lights across the street, a wreath on her door (pill `25 DEC 1995`); his widow in black walks down (pill `HE WAS 77`), looks up at her balcony (pill `SHE WAS 120`), and posts the envelope on "keep paying". |
| 8 | Reveal | 38.68 to 50.84 | flash | A brass balance: her building on one pan (pill `LIFE SALE`, `THE FLAT`); the tear-off calendar with a glowing `?` (pill `ONE DATE`); envelopes land on the other pan (pill `EVERY MONTH`); along the timeline her gold thread carries the contract (pill `HER LIFE`), his blue thread stops at 1995 (pill `NOT HIS`), his family's teal thread takes over (pill `HIS FAMILY`); back to the balance as the envelopes flood past the flat's value (pill `FLAT'S VALUE`) and twice it (pill `MORE THAN 2×`) and it tips. |
| 9 | Her 122nd birthday | 50.84 to 57.67 | whip | In the bright lounge of the home, her cake with `122` (pill `122`), a nurse claps, pill `OLDEST PERSON EVER RECORDED`; in on her face, smug, for her verdict, with a little shrug on "bad deals". |

## Place cards

### Street (`places/street.js`), flights 1, 4 and 7

- **Purpose:** the hook, the years passing in public (postman, bicycle), and the told death (Christmas, the widow).
- **Hero prop:** her Arles townhouse (`props.js` `townhouse`): ochre lime plaster, stone quoins and string courses, louvred blue shutters on pins with catches, a wrought-iron balcony with curls and geraniums on stone corbels, a green double door with a fanlight, keystone, knocker and brass knobs, the brass letterbox with `CALMENT`, the house number, a wall lantern, a genoise eave of tile ends, a canal-tiled roof with a chimney, a zinc gutter and downpipe.
- **People:** 1: Calment (90) and Raffray (47), three-quarters to the street; envelope from his hand to hers on "every month"; he points up on "flat". 4: the postman (uniform, cap, moustache) walks in, posts, turns and waves; Calment (100) rides her step-through bicycle (the new `ride` action: feet on the cranks, hands on the bars). 7: the widow (black dress, grey bun) walks to the post box, looks up at the balcony, posts the envelope.
- **Flights:** 1: close on the two at the door, then a crane up to the balcony. 4: from the letterbox side, round with the bicycle as it passes. 7: high on the lights and wreath, across the facade to the balcony, down and in on the widow at the post box.
- **Dressing:** foreground bollards, planters, the yellow post box, café tables and chairs; midground plane trees with iron grates, a lamp post, the café with its striped awning and `TABAC` sign, the `BOULANGERIE`, the `ARLES` street plate; background the next houses, a row opposite, the town and a bell tower beyond. Cobbles with pebbles, limestone pavement with fallen plane leaves, tufts at the wall foot. Christmas (7): lights across the street, the wreath, a dressed tree, lit windows.
- **Light:** golden afternoon (1), bright day (4), a softened dusk (7).
- **Labels:** `EVERY MONTH`, `HER FLAT`, `100`, `25 DEC 1995`, `HE WAS 77`, `SHE WAS 120`.

### Flat (`places/flat.js`), flights 2 and 5

- **Purpose:** who she is (alone in 1965), then the years that do not stop (109, the cigarette).
- **Hero props:** the table laid for one under a Provençal print cloth with her birthday cake (two tiers, piping, berries, nine candles with flames, `109` on top), the brass ashtray and the cigarette; the armchair with the side table of photographs.
- **People:** 2: Calment (90) in the armchair; picks up a photograph on "no family left", sad. 5: Calment (109) at the table; blows out the candles on "nine", takes the cigarette after the meal, one puff, puts it down.
- **Flights:** 2: from the calendar to the balcony doors (Arles beyond) and left to her. 5: on the cake, back to the table for one, in to her with the cigarette.
- **Dressing:** tomette floor, a beamed ceiling, an ochre dado with a red line; balcony doors with lace curtains, the balcony rail and pots outside, the roofs and bell tower of Arles; sideboard with radio and lavender, wall clock, framed pictures, a mirror, rug, a dresser of coloured plates, pendant lamp, rush chairs, bread, a jug, a planter; the calendar (1965 / 1984).
- **Light:** sun through the balcony doors, warm fill lamps.
- **Labels:** `1965`, `ARLES, FRANCE`, `JEANNE CALMENT`, `109`, `ON HER OWN`, `UNTIL 117`.

### Office (`places/office.js`), flights 3 and 6

- **Purpose:** the deal and the doubter's sum; then the years of paying.
- **Hero prop:** the notary's desk: the contract `VENTE EN VIAGER` with a wax seal and ribbon, the desk plate `Me A.-F. RAFFRAY NOTAIRE`, the brass key of her flat with its `ARLES` tag, the monthly envelope, his pad of sums, fountain pens, inkwell, banker's lamp, telephone, adding machine, rubber stamp, in-tray.
- **People:** 3: Calment (90) signs, takes the envelope, smiles; Raffray (47) nods, points at the contract, puts the envelope down, lifts the key, does his sums, nods "a bargain". 6: Raffray (72, grey) puts one more envelope on the tower.
- **Flights:** 3: one long flight between the two of them, close on each prop on its word. 6: a short push in.
- **Dressing:** green damask paper over walnut panelling, a parquet floor, a bookcase of law books, a green-and-gold safe, filing cabinet, coat stand, globe, a framed map of Arles and two diplomas, wall clock, calendar (1965 / 1990), rug, waste basket, a palm, pendants, the window with Arles beyond; envelope towers in 6.
- **Light:** afternoon sun through the window, warm pendants.
- **Labels:** `A.-F. RAFFRAY`, `EN VIAGER`, `2,500 F A MONTH`, `FOR LIFE`, `90`, `47`, `A FEW YEARS`, `A BARGAIN`.

### Reveal (`places/reveal.js`), flight 8

- **Purpose:** the mechanism: a bet on one date, paid every month she lives, the contract tied to her life.
- **Hero props:** a brass balance on a plinth (beam, pointer, chains, pans) with her building as a model on one pan and the envelopes stacking on the other, with glowing rings at the flat's value and twice it; the tear-off calendar with a glowing `?`; the timeline rail with year posts, her gold thread and the contract scroll, his blue thread ending at 1995, his family's teal thread and pawns.
- **People:** none (pawns).
- **Flight:** wide on the balance, the calendar, the envelopes landing, along the timeline with the threads, back to the balance as it tips.
- **Light:** a dark violet showroom, a cool key, bloom on the glowing parts.
- **Labels:** `LIFE SALE`, `THE FLAT`, `ONE DATE`, `EVERY MONTH`, `HER LIFE`, `NOT HIS`, `HIS FAMILY`, `FLAT'S VALUE`, `MORE THAN 2×`.

### Party (`places/party.js`), flight 9

- **Purpose:** the last fact and her verdict.
- **Hero prop:** the 122 cake with twelve candles on a doily on the side table.
- **People:** Calment (122) in her armchair, says the verdict, smug, shrugs on "bad deals"; a nurse cheers on "122".
- **Flight:** on her and the cake, up a little for "oldest", in on her face.
- **Dressing:** balloons, presents, a `JOYEUX ANNIVERSAIRE` banner, bunting, flowers and cards on a sideboard, a photograph, pictures, wall clock, calendar (February 1997), a standard lamp, rug, radiator, planter, side chair; the window with Arles beyond.
- **Light:** bright day.
- **Labels:** `122`, `OLDEST PERSON EVER RECORDED`.

## Contact fixes (2026-11-29)

The user saw limbs passing through the set (her legs through the side chair, her hand in the desk drawer). The engine's new contact solver (`@kit/actor/contact.js`) fixed the seated legs and arms everywhere; `spatialcheck.mjs` then reported props out of reach, which were re-staged: the contract, pad, key, envelope and the 1990 pile moved within reach (the desk is 1 m deep and a seated stickman's arm 0.6 m); she signs with her left hand (the desk is on her left); he sets the envelope down within his reach and slides it across to her end; the calculator moved clear; the flat's side table moved to her right hand and raised to the armrest's height, and she picks the nearest photograph with her right hand; the postman and the widow stand closer to the slots. Five ElevenLabs voice samples were made of this script (presets `el_*` in `engine/tools/voices.json`); the user kept the Fenrir take, and the samples were deleted.
