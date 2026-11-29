# 035 — loop rewrite (writing-shorts-scripts, write mode)

Draft for approval. Nothing else in this folder was changed; `voiceover.txt`, `script.md` and the build still hold the old version.

**Promise:** why people bought vacuum cleaners to fly to America, and why it backfired on Hoover.
**Payoff:** Hoover made the claim hard, betting most buyers would give up, but the flights were worth more than the vacuum, so buyers never gave up: the vacuum was the free gift.

## 1. Voiceover

People bought Hoover vacuum cleaners so they could fly to America. You see, in 1992, Hoover had too many unsold machines in Britain. So it made an offer. Spend a hundred pounds on Hoover products, and claim two free return flights. First to Europe. Then to America. Two seats to New York, for the price of a vacuum. A Hoover manager shrugged. Nobody finishes the paperwork. The forms had deadlines. Send your receipt within fourteen days. Return a form within fourteen more. Then pick three dates and airports within thirty days, and Hoover could still say no. But shoppers did the maths. They bought the cheapest Hoover in the shop, and filled in every form. Hoover's factory in Scotland had to run seven days a week. Brand-new Hoovers turned up in the classified ads, still sealed in their boxes. But the travel firms Hoover hired couldn't honour the deal. Complaints poured in about paperwork and dates. Hoover still owed the tickets. Here's the mistake. Hoover made the claim hard on purpose, betting most buyers would give up. A free gift is supposed to be worth less than what you buy. These flights were worth more than the vacuum, so the buyers never gave up. The vacuum was just the free gift.

**211 words. Estimated length 58.6 s:** 211 ÷ (222 ÷ 60) = 57.0 s of speech, plus 24 gaps × 0.06 s = 1.4 s, plus the 0.1 s tail.

## 2. Beat table

Times are estimates at 222 wpm with 0.06 s gaps.

| Time (s) | Line | On screen | Join | Open loop |
|---|---|---|---|---|
| 0.0–3.0 | People bought Hoover vacuum cleaners so they could fly to America. | Airport: extreme close on the hero's boxed vacuum on his trolley, pulling back to the queue, each with a box; he holds up two ticket wallets on "fly" | (hook) | Opens Q1: why would a vacuum get you to America? |
| 3.0–6.3 | You see, in 1992, Hoover had too many unsold machines in Britain. | Warehouse: crane down the towers of boxes to the manager; 1992, UNSOLD STOCK | because | Q1 open |
| 6.3–13.0 | So it made an offer. Spend a hundred pounds on Hoover products, and claim two free return flights. First to Europe. Then to America. | Shop: rep props two tickets on a boxed vacuum; till rings £100 OR MORE; poster flips EUROPE → AMERICA | therefore | Q1 starts to close; opens Q2: what's the catch? |
| 13.1–16.0 | Two seats to New York, for the price of a vacuum. | Poster: a jet over NEW YORK next to the vacuum's price tag | therefore | Q2 open |
| 16.1–18.3 | A Hoover manager shrugged. Nobody finishes the paperwork. | Hoover office: the manager tosses a thick claim pack on the desk, smug | but | Q2 sharpened: why so sure? |
| 18.4–26.9 | The forms had deadlines. Send your receipt within fourteen days. Return a form within fourteen more. Then pick three dates and airports within thirty days, and Hoover could still say no. | Three forms slide in one by one with 14 DAYS, 14 DAYS, 30 DAYS stamps; three choices, a red NO stamp | because | Opens Q3: will anyone get through? |
| 27.0–31.9 | But shoppers did the maths. They bought the cheapest Hoover in the shop, and filled in every form. | High street: the shopper reads the poster, points at the cheapest tag (£119.99), ticks every box at the pillar box | but (re-hook, 46–54%) | Q3 answered for now: yes; opens Q4: what does it cost Hoover? |
| 32.0–38.5 | Hoover's factory in Scotland had to run seven days a week. Brand-new Hoovers turned up in the classified ads, still sealed in their boxes. | Factory line, SAT and SUN light up (7 DAYS A WEEK); terrace walls of boxed vacuums FOR SALE, the classifieds | therefore | Q4 open |
| 38.6–44.7 | But the travel firms Hoover hired couldn't honour the deal. Complaints poured in about paperwork and dates. Hoover still owed the tickets. | Promotions office: letters pour through the flap; empty ticket rack; the Hoover rep gasps (HOOVER OWES THE TICKETS) | but / therefore | Q4 closes as disaster; Q2 (the catch) still unexplained |
| 44.7–56.5 | Here's the mistake. Hoover made the claim hard on purpose, betting most buyers would give up. A free gift is supposed to be worth less than what you buy. These flights were worth more than the vacuum, so the buyers never gave up. | Reveal: the brass balance; a pile of forms on the purchase pan; the gift pan should rise, but tickets and jet outweigh the vacuum and the beam tips; a claim form lands; the vacuum turns to a ghost (76%) | because / but / therefore | Closes Q2 |
| 56.6–58.5 | The vacuum was just the free gift. | Cut back to the airport (seam shot, below): extreme close on the boxed vacuum, pulling back to the opening pose | (seam) | Echo into the hook |

## 3. Seam

- **Seam line:** "The vacuum was just the free gift." → "People bought Hoover vacuum cleaners so they could fly to America." Read across the join: "...The vacuum was just the free gift. People bought Hoover vacuum cleaners so they could fly to America."
- **Loop type:** echo. The last line names the hook's image (the vacuum as a tag-along to the flight), and on a rewatch the hook reads as the punchline restated.
- **Shot note (frame seam):** the final line cuts back to the opening place, the airport (flight 1). The opening move is a pull back from close on the hero's boxed vacuum to the queue; so the closing shot runs the same line from further in (an extreme close on the box's printed machine and red band), pulling back at the opening speed, and reaches the opening pose (position, target, fov) on the last frame, so frame 1's pull back continues it. The hero (green jumper) is in his frame-1 pose at the front of the queue, ticket wallets down at his side (he raises them on "fly"); the queue and the jet behind the window are in their frame-1 positions (the jet's taxi must be a pure function of time that is at its t=0 place on the last frame, or parked). No changed detail; the FREE GIFT idea lives in the words, not a new sticker. Pills off before the last 0.5 s.
- **Sound note:** first word at 0.0 s; last word ends 0.1 s before the cut. Music bed runs to the end with no fade, cut on a bar line whose next bar is the bed's opening bar, at the opening level (about -24 dB; the reveal's level is already back to -24). The airport hall tone at the end matches its level at 0.0 s. No swish on the cut back (it is a hard cut; a swish would be heard again at the loop point).
- **Clashes with channel rules (keep the rule until the user decides):**
  1. CLAUDE.md "video length = narration + 0.5 s" (set by `narrate.py`). Loop needs + 0.1 s. Smallest change: set `frames` by hand after narration, or a `--tail 0.1` option.
  2. CLAUDE.md music "fading only in the final second". Smallest change: no fade for looped videos; trim the bed so the end falls on a bar line.
  3. The old picture ends on the high street poster turning round (FREE GIFT: A VACUUM). The loop moves the last line to the airport; the poster gag can move into the reveal or be dropped.

## 4. Hook alternates (A/B, same body)

1. **Paradox:** "Shops sold out of Hoover vacuums. Yet the deal was a disaster for Hoover." (13 words)
2. **If you, then this:** "If you bought a Hoover in 1992, Hoover owed you two flights." (12 words; strictly, a hundred pounds' worth of Hoover products, which the cheapest qualifying vacuum was)

## 5. Audit

```
Script: 035 loop    Words: 211    Est. length: 58.6 s    Verdict: PASS
```

| Check | Result | Line | Fix |
|---|---|---|---|
| H1 | pass | First word at 0.0 s | |
| H2 | pass | "People bought Hoover vacuum cleaners" | |
| H3 | pass | a vacuum bought to fly: filmable (queue at check-in holding vacuum boxes) and odd | |
| H4 | pass | Q: why buy a vacuum to fly? Answered: the flights were worth more; the vacuum was the gift | |
| H5 | pass | 11 words; captions burned in | |
| C1 | pass | joins: because, therefore, therefore, but, because, but, therefore, but, therefore, because/but/therefore, seam. "First to Europe. Then to America." is one beat (the offer growing), not an and-then join | |
| C2 | pass | longest sentence 4.0 s ("Then pick three dates..."), carried by three on-screen choices and a stamp | |
| C3 | pass | Q2 (the catch) open from 6.3 s to the reveal; Q3/Q4 stacked over it | |
| C4 | pass | "But shoppers did the maths" at 46% | |
| C5 | pass | the Hoover manager's committed line "Nobody finishes the paperwork."; shoppers with a goal against Hoover's forms | |
| L1 | pass | every sentence filmable; the rule "A free gift is supposed to be worth less than what you buy" is shown on the balance | |
| L2 | pass | longest 15 words, most ≤12 | |
| L3 | pass | "worth more than the vacuum" appears once, in the payoff (the setup now says "Two seats to New York, for the price of a vacuum") | |
| L4 | pass | 1992, a hundred pounds, Europe, America, New York, 14/14/30 days, Scotland, seven days a week | |
| P1 | pass | reveal starts at 44.7 s of 58.6 (76%) | |
| P2 | pass | "Hoover made the claim hard on purpose, betting most buyers would give up... These flights were worth more than the vacuum, so the buyers never gave up." | |
| P3 | pass | answers the hook exactly | |
| P4 | pass | ends on the seam line | |
| P5 | pass | echo reads naturally; the last line is a complete punchline on its own | |
| P6 | pass | shot note, sound note, three clashes | |
| N1 | pass | 58.6 s | |
| N2 | pass | 211 words | |

Biggest single fix (from the old script): the reveal now names the real mechanism, Hoover's bet that the paperwork would stop most claims, which the offer's value broke; the doubter is a committed Hoover line, not a shopper's "could come to an awkward conclusion".

## New facts and sources

Checked 2026-11-29; the rest as in `script.md` / `facts.md`.

| New claim | Source |
|---|---|
| Hoover made the application process as hard as possible, hoping only a small percentage would qualify ("betting most buyers would give up") | [Wikipedia, Hoover free flights promotion](https://en.wikipedia.org/wiki/Hoover_free_flights_promotion): "made the application process as arduous as possible in the hope that only a small percentage..."; [The Hustle](https://thehustle.co/the-worst-sales-promotion-in-history): "only a small fraction of purchasers would actually jump through the hoops" |
| Receipt and application within 14 days; registration form back within 14 days; travel voucher used within 30 days to choose three airport/date/destination combinations; Hoover could refuse them | Wikipedia (same page); The Hustle (steps 1 to 5) |
| Buyers bought the cheapest products that met the £100 minimum | Wikipedia: "purchasing the cheapest products available to satisfy the £100 requirement" |
| New York as a destination | [The Independent, 18 Dec 1992](https://www.independent.co.uk/news/uk/buyandfly-deals-take-off-in-face-of-recession-david-nicholsonlord-looks-at-the-free-flights-on-offer-to-shoppers-corrected-1564307.html) ("New York or Florida"), already in `facts.md` |
| The factory was in Scotland (Cambuslang) | The Independent, already in `facts.md` |
| Complaints about paperwork and dates | [EDM 1610, 1993](https://www.edms.org.uk/1992-93/1610.htm), already in `facts.md` |

Left out (sources differ or not needed): the application counts (50,000 expected, about 300,000 received, in Wikipedia; others differ), the flights' value (£400 or £600), the total cost, the executives fired.

## Wording to watch

- "A Hoover manager shrugged. Nobody finishes the paperwork." is a dramatised line for Hoover's documented hope; no named person.
- "filled in every form" describes the typical claimant, not every buyer.
- "Hoover could still say no": Hoover reserved the right to refuse the chosen routes and dates and offer its own.
- "A free gift is supposed to be worth less than what you buy" is the narrator's plain rule of thumb, not a quoted fact.
- "The forms had deadlines": three steps (application with receipt, registration form, travel voucher); on screen call them FORM 1/2/3 or show the deadlines, not invented form titles.
- Keep "sank" out of title, labels and thumbnail (as in `script.md`).
