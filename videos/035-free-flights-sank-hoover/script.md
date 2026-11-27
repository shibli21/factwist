# The Free Flights That Swamped Hoover

Factwist video 035. Format: the hidden system (a sales promotion whose offer was worth more than the product). Hook formula: the baffling act ("People bought Hoover vacuum cleaners so they could fly to America."), then "You see,". 208 words (`voiceover.txt`, approved and locked). Narration: the locked Fenrir style (preset `fenrir`), **not made yet**. Title is 36 characters.

**All times in this file and in `timing.json` are estimates** (phase 1 of the builder brief): 208 words at 218 words a minute from 0.0 s (`words.estimated.json`), so about 57.25 s of speech and `frames` = 1732 (57.73 s). Phase 2 puts the real word times from `sentence_times.json` into `W` and `CUT` (the key names are tied to words), keeps the `frames` that `narrate.py` sets, re-checks hard-coded offsets (the letter stream in `places/office.js` starts 0.3 s before `CUT.s7`; the shopper's moves between flights use fixed times 12.2, 28, 29, 33.6 and 50 in `places/street.js`) and re-checks every beat.

Status: phase 1 (picture built on estimated times; no narration, no sound, no thumbnail).

## Beats (estimated times)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.03 | People bought Hoover vacuum cleaners so they could fly to America. | 1 airport: a queue, each with a boxed vacuum; the front man holds up his tickets on "fly" |
| Setup | 3.03 to 6.61 | You see, in 1992, Hoover had stock it wanted to shift in Britain. | 2 warehouse: crane down the towers of boxes to the manager; the union flag behind him |
| The deal | 6.61 to 15.41 | So it put plane tickets in the deal. Spend at least a hundred pounds on its products, and you could apply for two return flights. First it offered Europe. Then came America. | 3 shop: the rep props two tickets on a boxed vacuum; the till; the poster panel flips EUROPE to AMERICA |
| The doubter's thought | 15.41 to 26.42 | A shopper could look at that poster and come to an awkward conclusion. The flights cost more than the machine. What's to stop me buying the cheapest one and selling it? At Hoover, that was supposed to be a sale. | 4 high street: the shopper reads the pavement poster, points at the £119.99 tag, says his line; the rep cheers in the doorway |
| Escalation | 26.42 to 30.28 | Orders came in fast enough for a factory to work seven days a week. | 5 factory line: the belt runs flat out, order slips pile up, SAT and SUN light up |
| Escalation | 30.28 to 37.16 | Nearly new Hoovers turned up in the classified ads, still boxed, looking like they'd never been touched. The shoppers had worked out what they wanted. | 6 terrace: boxed vacuums FOR SALE on garden walls; a neighbour reads the classifieds; the shopper posts his claim |
| Disaster | 37.16 to 46.51 | Then they started asking where the flights were. There were complaints about paperwork and dates. The companies hired to handle the promotion couldn't fulfil what they'd agreed to do. Hoover still owed the tickets. | 7 promotions office: letters pour in; the clerk on the phone; dates crossed out; the empty ticket rack; the Hoover rep arrives |
| Mechanism reveal | 46.51 to 55.60 | Here is the mistake. Hoover had offered something worth more than the purchase. That gave people every reason to finish the claim, even if they had no use for the purchase at all. | 8 reveal: a brass balance, the vacuum against the tickets; the offer side drops; a claim form lands; the vacuum turns to a ghost |
| Last line | 55.60 to 57.25 | The vacuum was the free gift. | 9 high street: the poster turns round: GET 2 FLIGHTS, FREE GIFT: A VACUUM |

## Rulebook check

- Hook: 11 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," opens the setup at about 3.0 s; the stakes (stock to shift, the deal) by 15 s.
- Doubter: the shopper's dramatised thought ("What's to stop me...") at about 21 s; Hoover's side ("supposed to be a sale") at 24 s.
- Escalation: the factory on seven days (26 s), the boxed vacuums for sale (30 s).
- Disaster: the claims, the complaints and the promoters' failure (37 to 46 s), not physical, as the breakdown's own score noted.
- Mechanism reveal in the last quarter (from 46.5 s of 57.7): a built, lit balance in a dark showroom, with moving parts and pills on their words.
- Last line: 6 words, ends about 0.5 s before the video does. No outro, no call to action.
- 208 words (target 210 to 230; 2 short); about 57.7 s (target 55 to 70) at the estimated pace.
- 9 place visits (target 6 to 10), 8 joins (target 8 to 12): whip, whip, whip, whip, whip, whip, flash, flash.
- Title: "The Free Flights That Swamped Hoover", 36 characters ("The [Thing] That [Beat A Powerful Group]" pattern). No "sank" (see Wording to watch).

## Fact map

From `facts.md` (checked 2026-11-27; pages fetched and read; Hoover Limited's 1992 directors' report read page by page).

| Claim in the script | Status | Sources |
|---|---|---|
| People bought Hoover vacuum cleaners so they could fly to America | confirmed | [The Independent, 18 Dec 1992](https://www.independent.co.uk/news/uk/buyandfly-deals-take-off-in-face-of-recession-david-nicholsonlord-looks-at-the-free-flights-on-offer-to-shoppers-corrected-1564307.html) |
| 1992, Britain | confirmed | [Hoover Limited, directors' report 1991-92 (Companies House, 02521528)](https://find-and-update.company-information.service.gov.uk/company/02521528/filing-history/MTQxMzY1Mjk5YWRpcXprY3g/document): promotions "from August 1992 to January 1993" |
| Hoover had stock it wanted to shift; so it put plane tickets in the deal | confirmed in substance | Directors' report ("began the year with high stocks"); [Wikipedia, Hoover free flights promotion](https://en.wikipedia.org/wiki/Hoover_free_flights_promotion); Independent |
| Spend at least a hundred pounds, apply for two return flights | confirmed | Independent ("pounds 100 or more"); directors' report; [The Hustle](https://thehustle.co/the-worst-sales-promotion-in-history) |
| First Europe, then America | confirmed | Directors' report; Wikipedia (US added November 1992); The Hustle |
| The flights cost more than the machine | confirmed | Independent (a £120 vacuum, flights "worth at least pounds 400"); The Hustle (£119.99 vacuum, package "at least £600") |
| Buy the cheapest one and sell it | dramatised thought; the behaviour is documented | Independent (boxed Hoovers "for sale" in advertisement columns); Wikipedia |
| "At Hoover, that was supposed to be a sale" | dramatised | Directors' report: the late-1992 sales rise "was stimulated by marketing promotions" |
| A factory worked seven days a week | confirmed | Independent ("seven-day working at its factory in Cambuslang"); The Hustle |
| Nearly new Hoovers in the classified ads, still boxed | confirmed | Independent |
| Asking where the flights were; complaints about paperwork and dates | confirmed | Wikipedia; [Early Day Motion 1610, 15 Mar 1993](https://www.edms.org.uk/1992-93/1610.htm) |
| The companies hired couldn't fulfil what they'd agreed | confirmed | Directors' report ("three independent promotion companies ... did not have the financial or other resources to honour their obligations") |
| Hoover still owed the tickets | confirmed | Directors' report ("It was the Company's obligation to provide the tickets") |
| Mechanism: the offer was worth more than the purchase | confirmed (inference from the prices) | Independent; The Hustle |

## Left out on purpose

- How many flew and the total cost (sources differ: about 220,000 passengers; £48m or $72m; the accounts' £39.6m loss includes other costs). No figure in words, pills or signs.
- The application count (300,000 against 50,000 expected in one source, others differ).
- The promoters' names (JSI Travel, "Your Leisure", "three companies"): the office sign says only FLIGHT PROMOTIONS.
- Firings, the Maytag meeting, the pressure group, the 1995 sale of Hoover Europe, the Royal Warrant.
- The value of the flights: sources give £400 and £600, so the picture says only FLIGHTS COST MORE. The machine's pill says £120 and its window tag £119.99 (the Independent and The Hustle agree on about £120).

## Wording to watch

- The shopper and the Hoover line are invented speakers; the reselling is documented.
- "a factory": the line's sign reads HOOVER CAMBUSLANG (named by the Independent). The warehouse of unsold stock in flight 2 is the other end of the same toy works; where the stock was actually held is not recorded, and no sign there names a town.
- "Hoover vacuum cleaners": the offer covered other Hoover products (washing machines stand in the shop). The hook is still true.
- The slug says "sank"; Hoover was not sunk. "Sank" is kept out of the title, labels, description and thumbnail.
- "The vacuum was the free gift" is the punchline's framing; the turned poster (THE REAL DEAL / GET 2 FLIGHTS / FREE GIFT: A VACUUM) is our own joke sign, not a real advert.
- The airport queue with vacuum boxes is a visual joke for the hook, not a documented scene. The departures board names New York and Florida (the Independent's destinations).
- The calendar in the office reads 1993 (the claims and complaints ran into 1993; the EDM is March 1993); its dates and the whiteboard's crossed-out dates are invented dressing.
- No Hoover logo or advertising artwork is copied: the word HOOVER appears only as plain text in our own font on the warehouse sign, the line sign and the shop's poster; the boxes say UPRIGHT VACUUM CLEANER.

## Places (cards)

### Place: airport (flight 1) — `places/airport.js`
- **Purpose:** the hook: people with vacuums want to fly.
- **Hero prop:** the hero's luggage trolley with a boxed vacuum and a suitcase; the boxes in every arm (`props.js vacuumBox`: printed kraft carton, red band, drawn machine, tape).
- **People:** a queue of five faces the camera; the man at the front (green jumper) holds up two ticket wallets on "fly" and speaks; the others hold boxes and look about.
- **Flight:** from close on his boxed vacuum, back and up to the queue with the jet taxiing past the window.
- **Dressing:** brass queue posts with red belts, a check-in desk (FLIGHTS TO AMERICA), a departures board (NEW YORK, FLORIDA...), seats, plants, suitcases, bins, a clock, a gates sign, the window wall, apron, tug, hangars, a town.
- **Light:** `HALL`, a high sun from behind the camera.
- **Labels:** FREE FLIGHTS ("fly").

### Place: factory (flights 2, 5) — `places/factory.js`
- **Purpose:** the stock to shift (2); the factory working seven days (5).
- **Hero props:** towers of boxed vacuums on pallets and racking, a forklift (counterweight, mast, forks, guard, seat, wheel, beacon, hazard stripes) with a raised load; the belt line (frame, legs, rails, motor, strip curtains, moving belt, boxes riding it), the seven-day board (brass-rimmed lamps), the order board.
- **People:** flight 2: the manager (suit, glasses) looks up at the stock, points on "stock", shrugs at us on "shift". Flight 5: three workers tap tape onto passing boxes, look up at the board on "seven"; a foreman with a clipboard points at it.
- **Flight:** 2: a crane from high over the towers down the aisle to the manager, the union flag in the gap behind him. 5: along the belt past the workers and up to the board.
- **Dressing:** a HOOVER sign, the flag, a clock, a desk with lamp and phone, filing cabinet, drums, ladder, loose boxes; on the line a HOOVER CAMBUSLANG sign, a finished stack, machines, drums, a crate, a clock.
- **Light:** `SHED`, skylights behind the camera.
- **Labels:** 1992, UNSOLD STOCK, BRITAIN, ORDERS, 7 DAYS A WEEK.

### Place: shop (flight 3) — `places/shop.js`
- **Purpose:** the deal.
- **Hero prop:** the deal poster (`props.js posterStand`: brass-trimmed board on feet, a flip panel EUROPE/AMERICA on brass pivots); the counter with the till (keys, display, drawer).
- **People:** the Hoover rep (navy suit, red tie, glasses) props the two tickets against a boxed vacuum on "tickets", nods on "deal", points at the tickets on "two" and at the poster on "first"; the assistant rings the till on "hundred pounds", gasps on "America".
- **Flight:** counter, across to the till, back to the tickets, over to the poster as its panel flips.
- **Dressing:** shelves of boxes, washing machines, three upright machines on plinths with tags, bunting, a PARADE ELECTRICAL sign, ceiling tubes, a coat stand, a leaflet stand, a bin, a clock, checker lino.
- **Light:** `SHOPLIGHT`.
- **Labels:** £100 OR MORE, 2 RETURN FLIGHTS.

### Place: high street (flights 4, 6, 9) — `places/street.js`
- **Purpose:** the doubter's thought (4); the boxes for sale and the claim (6); the last line (9).
- **Hero props:** the pavement poster (it turns round in flight 9), the shop window with three machines and price tags, the red pillar box (cap, slot, plate, door, lock).
- **People:** 4: the shopper walks up, reads the poster, thinks on "awkward", points at the £119.99 tag on "machine", says his line to us, points at it again on "cheapest", shrugs; the rep walks out of the door and cheers on "sale". 6: a neighbour on her doorstep reads the classifieds; the shopper walks to the pillar box, posts his envelope on "worked", turns to us on "wanted". 9: the shopper holds up his tickets beside the turning poster and points at it on "free".
- **Flight:** 4: along the pavement, to the poster, to his face, across to the window tag, back to him, to the doorway. 6: along the garden walls, through a gate to the neighbour, along the boxes, to the pillar box. 9: in on the poster as it turns.
- **Dressing:** shopfront with fascia, awning, SALE sticker, open door; the newsagent with an A-board and papers; a red phone box; terraced brick houses with bays, sashes, doors, chimneys, slate roofs, hedges, lawns, paths, bins, garden walls with boxed vacuums FOR SALE; lamp posts, a bus stop, a bench, bins, parked cars, double yellow lines, a hedge and the town across the road.
- **Light:** `MOOD.GOLDEN`, sun turned to the camera side.
- **Labels:** FLIGHTS COST MORE, MACHINE £120, CHEAPEST ONE, A SALE, CLASSIFIED ADS, STILL BOXED, THE FLIGHTS.

### Place: promotions office (flight 7) — `places/office.js`
- **Purpose:** the disaster.
- **Hero props:** the brass letter flap and the stream of 420 letters building a heap (instanced, a pure function of t); the ticket rack of empty pigeon holes.
- **People:** a clerk (seated, handset at his ear) talks on "complaints", writes on "paperwork", shakes his head on "dates"; a second clerk holds a letter and points at the flap on "asking"; the manager points at the rack on "hired" and shrugs on "couldn't"; the Hoover rep walks in and gasps on "owed".
- **Flight:** from the flap and the heap, across the desks and the dates board, to the rack and the rep.
- **Dressing:** two desks with beige computers, phone, trays, paper, calculator; filing cabinets with paper; a FLIGHT DATES whiteboard; a 1993 calendar; clocks; mail sacks; a window; a plant; a water cooler; a coat stand; chairs; a bin; carpet and ceiling lights.
- **Light:** `OFFICELIGHT`.
- **Labels:** WHERE ARE THE FLIGHTS?, PAPERWORK, DATES, CAN'T FULFIL, HOOVER OWES THE TICKETS.

### Place: reveal (flight 8) — `places/reveal.js`
- **Purpose:** the mechanism: the offer outweighs the purchase.
- **Hero prop:** a brass balance (plinth with brass ring, column with steel bands, pivot housing, beam with steel end balls, a glowing pointer over a dial, two pans on chains); on one pan a boxed vacuum that turns to an x-ray ghost, on the other two big tickets and a model jet on stands, and a claim form that drops on.
- **Flight:** wide, in on the offer, out as the beam tips, in on the purchase, across, in on the form, out as the vacuum ghosts.
- **Dressing:** a glossy grid floor with a glowing ring, a curved wall, twelve light posts.
- **Light:** `STAGE`, a dark showroom with a cool key.
- **Labels:** THE OFFER, WORTH MORE, THE PURCHASE, FINISH THE CLAIM, NO USE.

## Checks (phase 1, 2026-11-27)

- Still frames at half size: one a second over the whole video, plus stills at and between the beats of every flight, re-rendered after each fix (shop box hiding the rep, walled-in shop window, the shopper's back to the camera, the poster missing in flight 3, the balance too wide for the frame, missing ground behind the garden walls).
- One 3 s motion test (frames 210 to 299, flight 3: the rep props the tickets on the box, the till), six frames looked at.
- Nobody has watched it in motion at full length; there is no narration or sound yet.
