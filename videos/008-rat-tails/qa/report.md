# QA report: 008-rat-tails

Reviewer: agy gemini-4-hydrogen-medium. 2 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Solid story, pacing, voiceover, and sound mix, with 5 medium visual/label issues: MORE RATS and CUT pills cover faces, PLAGUE pill blurs in a whip pan, hunter h1 blocks the official, and a passerby blocks the rat farm.

Audio: Clear, lively narration at ~218 wpm matching the script. Suspense music bed stays audible under the voice throughout and fades cleanly at 61-62 s. SFX (coin, flush, squeaks, nets, shears, brush, whip swishes) are well-timed and balanced (-14.3 LUFS).

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 3.5-3.9 s | s1 | labels | The X MORE RATS pill covers the official's face and eyes while he flinches at the rats on the counter. | Raise the MORE RATS pill anchor by 0.45 m from 3.3 to 3.9 s so it sits above the official's sun helmet instead of covering his eyes. |
| r1-2 | low | 1-1.6 s | s1 | picture | Hunter h0 on the right edge is half-clipped by the frame and the 1 CENT pill overlaps his collar and chin. | Shift hunter h0 0.35 m left into frame and raise the 1 CENT pill 0.2 m above his hand from 0.8 to 1.6 s. |
| r1-3 | medium | 16.9-17.3 s | q3 | sync | The X PLAGUE pill appears too late at 16.9 s, right as the whip pan begins, making it motion-blurred and unreadable. | Move the PLAGUE pill 0.6 s earlier to 16.3 s on the word 'plague' so it is sharp and readable before the 17.1 s whip pan starts. |
| r1-4 | medium | 33.5-36.5 s | s4 | picture | Hunter h1 stands directly in front of the official with the back of his conical hat to the camera, blocking the official and crowding the old rat catcher during his speaking line. | Stop hunter h1 at x = -1.65 in three-quarter profile facing the counter from 32.0 to 36.5 s, leaving a clear sightline to the official and separating him from the old rat catcher. |
| r1-5 | medium | 47-47.5 s | s6 | labels | The X CUT pill pops up directly over the kneeling hunter's mouth and chin. | Move the CUT pill anchor 0.35 m right and 0.25 m up so it sits above the shears instead of over the hunter's face from 46.8 to 47.5 s. |
| r1-6 | medium | 54.5-55.2 s | s7 | picture | A foreground passerby in a brown coat walks across the camera showing the back of his head and blocking the view of the rat farm during 'people were breeding rats'. | Remove the foreground passerby in the brown coat or reroute him off-screen before 53.5 s so the bamboo rat pens and the woman feeding the rats remain unobstructed. |

Flight scores: s1 3, s2 4, q2 4, q3 3, s3 4, s4 3, s5 5, s6 3, s7 3, s8 4

- **s1** (3): Vertical 9:16 glossy 3D toy-world office interior. Camera pushes straight in along x = -1.3 toward the walnut bounty counter from z = 8 to z = 5.5. Back wall: two tall shuttered windows onto a bright yard, RAT BOUNTY OFFICE board, 1902 calendar, framed portrait. Middle: panelled walnut counter with green cash box, brass balance, ledger, and wicker basket of rat tails at x = -2.2. Foreground: hunter h0 in conical hat stands cleanly inside the right frame (x = -0.3, three-quarter profile) receiving a 1 CENT coin on 'cent' (pill above his hand, not his chin). Official in white suit and sun helmet drops the tail into the basket on 'tail', then flinches with wide eyes as four rats scurry left-to-right across the counter on 'more rats', with the MORE RATS pill placed above his helmet. SFX: coin clink, rat squeaks and patter.
  - Raise MORE RATS pill above the official's helmet so his shocked reaction stays visible.
  - Shift hunter h0 0.35 m left into frame so he is not clipped at the right edge.
  - Add a subtle dust puff or counter rattle when the four rats scurry past the coin.
- **s2** (4): Vertical 9:16 glossy 3D toy-world French colonial boulevard in 1902. Camera starts high over the wide street facing a two-story yellow villa with an open ground-floor bathroom cutaway, then pushes smoothly forward and down into the bathroom. Foreground: cobblestone road; a rickshaw puller trots left-to-right carrying a French passenger on 'Hanoi was ruled by France'. Middle: villa facade with French tricolour flag on the right; pills HANOI 1902 and RULED BY FRANCE sit cleanly below the top margin. Far/inside bathroom: Frenchman in suit and moustache pulls the overhead toilet chain on 'flush toilets' (FLUSH TOILETS pill above the tub). SFX: rickshaw wheels, toilet chain pull and water flush.
  - Keep HANOI 1902 and RULED BY FRANCE pills slightly lower so they stay well clear of the top edge during the push.
  - Add gentle foliage sway or a passing pedestrian on the far sidewalk for extra life.
- **q2** (4): Vertical 9:16 glossy 3D toy-world cutaway of a red-brick sewer main under the street. Camera holds a steady slow push along the tunnel ledge from left to right. Foreground: soil cutaway with stones below the concrete channel. Middle: brick ledge with a straw-and-dirt rat nest mound and a dark circular house drain pipe on the right; NEW SEWERS pill at top center. Rats stream in from the left on 'loved those sewers', tiny rat pups emerge from the nest mound on 'bred in the pipes', and two rats climb up into the drain pipe on 'climbed up'. Warm tunnel lights; SFX: echoing rat squeaks and scurrying.
  - Add tiny rat pups emerging from the straw nest mound on 'bred in the pipes' to make the breeding beat unmistakable.
  - Add a slow water ripple and glint along the central sewer channel.
- **q3** (3): Vertical 9:16 glossy 3D toy-world open bathroom in the French villa. Camera pushes gently toward the toilet and Frenchman. Back: green patterned wallpaper, hanging mirror, brass overhead cistern. Middle: white clawfoot tub on the left, open toilet bowl in the center, potted plant on the right. Two rats climb up out of the toilet bowl on 'toilets in French homes'; the Frenchman jumps back in shock with wide eyes and raised hands. On 'carry plague' at 16.3 s, the X PLAGUE pill pops cleanly above his head before the camera whips right at 17.1 s into the sewer. SFX: wet scramble, gasp, whip swish.
  - Move the PLAGUE pill 0.6 s earlier onto the word 'plague' at 16.3 s so it is sharp before the whip pan starts.
  - Add a brief green-tinted stink/alarm glint or second rat splash in the bowl for stronger stakes.
- **s3** (4): Vertical 9:16 glossy 3D toy-world brick sewer tunnel lit by warm wall lanterns. Camera pushes straight down the central concrete channel. Left walkway: stacked wooden cages filling with rats and a ladder shaft where a Vietnamese worker in a conical hat climbs down on 'sent Vietnamese workers'. Middle channel: three workers swing nets into the water on 'kill them'; 20,000+ IN ONE DAY pill pops above the cages at 22.5 s. On 'It wasn't enough', a dense swarm of rats floods toward the camera (NOT ENOUGH pill). On 'Wading through filth, the workers went on strike', the three workers wade forward well-spaced across the channel with sweat drops, throw down their nets, and put hands on hips (ON STRIKE pill). SFX: splashes, net swishes, rat swarm, clatter.
  - Keep the three workers slightly more separated horizontally during the 25.0-26.0 s wade so they do not overlap.
  - Add small water splashes around the workers' ankles as they wade through the channel.
- **s4** (3): Vertical 9:16 glossy 3D toy-world rat bounty office. Camera pushes straight in along x = -1.3 from z = 8 to z = 5.5. Far: official behind the walnut counter raises a finger on 'clever idea', points at the door on 'hunt' (1 CENT A RAT pill), and shakes his head on 'bodies'. Foreground left (x = -2.6): hunter h2 holding a large brown sack. Foreground center-left (x = -1.65, three-quarter profile facing the counter, clear of the official): hunter h1 lays a tail on the counter (JUST THE TAIL pill). Foreground right (x = -0.3): old rat catcher with glasses and cane laughs and points at the tail on 'paying for tails, sir, not for rats', with queue behind him kept clear of his back. At 36.7 s, h2 pours tails into the overflowing basket (THOUSANDS pill) as the official cheers. SFX: murmur, chuckle, rustle of tails.
  - Stop hunter h1 at x = -1.65 in three-quarter profile so he never shows the back of his hat or blocks the official.
  - Give the old rat catcher a bit more breathing room on the right so h3 does not crowd his back.
- **s6** (3): Vertical 9:16 glossy 3D toy-world moonlit backyard at night. Camera pushes slowly toward a kneeling hunter in blue clothes and conical hat. Foreground: tufts of grass and a wicker basket of cut tails on the left. Middle: the hunter snips a rat's tail with shears on 'cut off the tail' (X CUT pill placed above the shears, clear of his face), drops the tail in the basket, and releases the tailless rat on 'let the rat go' (LET GO pill). A glowing golden loop draws itself around the yard as the rat runs into a glowing cyan x-ray breeding pen behind him (BREEDS pill), and small rats scurry out on 'more tails' (MORE TAILS pill) while the hunter grins slyly. SFX: metallic snip, rat scurry, soft chime.
  - Move the CUT pill 0.35 m right and 0.25 m up so it sits above the shears instead of over the hunter's face.
  - Give the hunter a sly grin rather than a shocked frown at 50.0 s as the scheme works.
- **s7** (3): Vertical 9:16 glossy 3D toy-world countryside road and bamboo rat farm in bright daylight. Camera pushes steadily toward the farm behind the road. Foreground: dirt road where a wooden hand-cart piled with straw-covered baskets rolls left-to-right on 'smuggled rats' with a rat peeking out of a top basket (SMUGGLED IN pill). Middle: wooden TAILS sign and bamboo pens teeming with rats under a thatched shelter; a woman in a conical hat scatters feed into the pens on 'people were breeding rats, just for their tails' (RAT FARMS and JUST FOR TAILS pills) with no foreground pedestrian blocking the view. Back: green rice fields and stylized trees. SFX: cart creak, rat squeaks.
  - Remove or reroute the foreground passerby so he does not walk across and block the rat farm from 53.8 to 55.2 s.
  - Add a couple more rats visible inside the bamboo pens as the woman scatters feed.
- **s8** (4): Vertical 9:16 glossy 3D toy-world street outside the bounty office in 1903. Camera pushes in toward the official standing center-street. Back wall: REWARD 1 CENT PER TAIL poster on the right, PLAGUE KEEP OUT 1903 notice on the left, yellow quarantine flag. A clerk in a dark suit brushes a red CANCELLED band across the poster on 'cancelled the reward' (REWARD CANCELLED pill). On '1903, plague broke out anyway', 1903 and X PLAGUE pills appear above the notice while a worried villager sweats on the left. On 'Pay for tails, and you get tails', camera pushes onto the official in the center surrounded by scurrying tailless rats; he squeezes his eyes shut and facepalms his sun helmet brim. SFX: brush swipe, rat scurries, comedic sigh.
  - Keep the worried passerby and clerk slightly further inward at 60.5 s so they do not clip at the frame edges.
  - Add a faint yellow quarantine haze or extra rat scurrying across the official's shoe at 61.0 s.

### Fixes after round 1

r1-1: MORE RATS pill moved above the official's helmet (-1.5, 2.3, -1.1).
r1-2: hunter h0 moved left (x -1.0) so the frame no longer clips him; 1 CENT pill raised 0.25 m.
r1-3: PLAGUE pill now starts 0.55 s earlier (16.35 s, on "carried plague"), sharp before the cut.
r1-4: office flight 4: camera line moved to x -1.55; h1 stops at x -0.9 (profile to the counter), the old rat catcher at x -0.4 with room on both sides; h1 no longer stands in front of the official.
r1-5: CUT pill anchor 0.35 m right and 0.25 m up of the old spot.
r1-6: the smuggler (the brown-coat passer-by) walks at 2.6 m/s from x 2.0 so he and the cart cross the picture and are gone before the pens matter; the peeking rat and the SMUGGLED IN pill end with "countryside".
Flights scoring 4 or less (all ten): kept their one-push staging; added: HANOI 1902 pill lower, strike line spread wider so the crews do not overlap, three more rats in each rat-farm pen. Not built: dust puffs on the counter, pup/ripple extras, a second splash in the bowl.

## Round 2: pass

All six round-1 issues are fixed. The narration, music, SFX, camera flights, acting, and reveals are tight and readable, with only one minor top-edge label clip in s2.

Audio: Narration is crisp, lively, and accurate throughout with a gruff character voice for the old rat catcher. Suspense music stays under the voice, rises for the reveal and plague aftermath, and fades cleanly. SFX are well-timed and balanced.

Last round's issues: r1-1 fixed (MORE RATS pill now sits cleanly above the official's sun helmet.); r1-2 fixed (Hunter h0 is shifted left into frame and the 1 CENT pill sits high on his hat brim, clear of his face and collar.); r1-3 fixed (PLAGUE pill now appears at 16.35 s, sharp and readable before the whip pan.); r1-4 fixed (Official and old rat catcher are both unobstructed during the speaking line.); r1-5 fixed (CUT pill now sits cleanly above the kneeling hunter's conical hat.); r1-6 fixed (Smuggler cart exits by 52.5 s, leaving the rat farm pens unobstructed during 'people were breeding rats'.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | low | 7-7.2 s | s2 | labels | The RULED BY FRANCE pill is clipped at the top edge of the frame around 7.0 s as the camera pushes down toward the bathroom. | End the RULED BY FRANCE pill at 6.7 s (0.3 s earlier) or lower its y-anchor by 0.25 m in s2 so it clears the top frame edge before the camera dives toward the bathroom. |

Flight scores: s2 4, q2 4, s1 5, q3 5, s3 5, s4 5, s5 5, s6 5, s7 5, s8 5

- **s2** (4): Start high on the sunny French-quarter boulevard facing the yellow two-storey colonial villa with the open ground-floor bathroom centred in depth, tricolour flag on the right, and a rickshaw rolling left-to-right across the cobbles on "In 1902, Hanoi was ruled by France." Pop HANOI 1902 above the roof at 4.5 s and RULED BY FRANCE at 6.0 s, clearing both before 6.8 s. Push steadily forward and down along the centre axis into the open bathroom on "modern quarter, with flush toilets," landing close on the Frenchman pulling the overhead cistern chain with a water-rush SFX and ✓ FLUSH TOILETS pill above the tub at 9.0 s.
  - End the RULED BY FRANCE pill 0.3 s earlier or lower its anchor so it never touches the top edge during the push.
  - Add a subtle puddle reflection or passing pedestrian on the far pavement to enrich the colonial boulevard before the bathroom dive.
- **q2** (4): Cut to the cross-section brick sewer tunnel under the street with the NEW SEWERS pill centred cleanly below the top margin. Stage in depth: cobble-and-earth cut edge in the foreground, grey water channel below, raised brick ledge in the middle with the straw-and-earth nest mound, and the dark circular house drain pipe on the right. Push gently inward as brown rats scurry left-to-right along the ledge on "Rats loved those sewers," duck into the nest on "bred in the pipes," tiny pups crawl out at 13.5 s, and two rats climb into the drain pipe on "climbed up out," accompanied by skittering and squeak SFX.
  - Add subtle water drips from the brick arch and faint sewer steam/mist catching the warm tunnel light.
  - Add a tiny ripple along the central grey water channel as the rats scurry past.

## Still open after the last review

- r2-1 (low) 7 s s2 labels: The RULED BY FRANCE pill is clipped at the top edge of the frame around 7.0 s as the camera pushes down toward the bathroom.

## Ideas (not built)

- s2: Add a tiny splash of water droplets in the toilet bowl when the Frenchman pulls the flush chain.
- s5: Have the third tailless rat briefly pause and twitch its nose right beside the official's shoe before scurrying off.
- s1: Add a tiny puff of dust on the walnut counter as each rat lands and scurries across.
- s7: Lower the JUST FOR TAILS pill slightly onto the bamboo pen rail so it sits completely below the woman's chin.
