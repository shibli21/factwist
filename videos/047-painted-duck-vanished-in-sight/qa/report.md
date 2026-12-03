# QA report: 047-painted-duck-vanished-in-sight

Reviewer: agy gemini-4-hydrogen-medium. 2 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong narration, audio mix, and clear reveal structure, but medium visual and staging issues—clipped faces, overlapping pills, motion-blur face smears, an off-desk flamingo slide without a bin, and an over-tight final duck crop—require a fix pass.

Audio: Lively, clear narration matching every word of the script; suspense music bed stays audible under the voice throughout and fades gently at the end; SFX (brush, chirps, thuds, swish, bin drop, reveal ping) are well balanced at -14.1 LUFS.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 3-6.2 s | s2 | picture | Thayer shows only the back of his head from 2.75 to 4.00 s and again at 6.00 s, and a fast head turn at 5.50 s causes a motion-blurred double-face smear. | Stage Thayer in three-quarter profile to the right of the easel from 2.75 to 6.50 s so his face stays visible instead of showing the back of his head, and slow his head turn between 5.0 and 6.0 s so it does not smear into a double-face at 5.50 s. |
| r1-2 | medium | 8.5-9.2 s | s3 | picture | As the camera pushes in toward the bird on the fence, it slices across Thayer on the left, clipping half his face off the left edge from 8.50 to 9.00 s. | Keep the camera push centered between Thayer and the bird or shift Thayer 0.25 m right from 8.00 to 9.50 s so his face is not clipped by the left frame edge before the camera pans back. |
| r1-3 | medium | 17.5-18.3 s | s4 | labels | The camera is too high at 17.50-18.00 s to clearly show the decoys' white bellies, and the two 'WHITE BELLY' pill labels stack and overlap at 17.50 s. | Drop the camera 0.25 m lower to duck-eye height from 16.80 to 18.40 s so the white undersides of the 2nd and 4th decoys are clearly visible, and stagger the two 'WHITE BELLY' pill anchors horizontally so they do not overlap at 17.50 s. |
| r1-4 | medium | 23-28 s | s5 | picture | Thayer's body is hidden behind the peacock canvas from 23.00 to 26.00 s so his head looks disembodied, and at 27.50 s his face is clipped on the right edge with a motion-blurred double-face smear. | Lower the peacock canvas 0.3 m or stand Thayer 0.35 m to its right from 22.79 to 26.50 s so his shoulders and arm are visible, and slow the pan/turn at 27.20-28.00 s so his face does not clip and smear on the right edge. |
| r1-5 | medium | 32.5-32.7 s | s6 | labels | The 'THEODORE ROOSEVELT' and 'FORMER PRESIDENT' pills overlap at the exact same top-center position at 32.50 s. | End the 'THEODORE ROOSEVELT' pill at 32.10 s before 'FORMER PRESIDENT' appears at 32.30 s so they do not overlap. |
| r1-6 | medium | 37.5-38.8 s | s6 | camera | As the camera slides down to the stack of 113 pages from 37.50 to 38.50 s, Roosevelt's face is clipped in half in the top-left corner. | Aim the camera push from 37.00 to 39.90 s squarely onto the stack of printed pages so Roosevelt's head clears the top-left corner by 37.40 s. |
| r1-7 | medium | 44.5-46 s | s7 | story | Cott never holds or throws the flamingo plate into a bin—it slides off behind the microscope while his hands jerk empty at 44.50 s—and the duck pops up from behind the desk edge at 45.50 s. | Place a visible wastebin beside the left edge of the desk, animate Cott grabbing the flamingo plate and tossing it into the bin at 44.00-44.80 s, and keep the wooden duck resting visibly on the desk from 40.00 s so he picks it up onto the book at 45.50 s instead of popping it from behind the desk. |
| r1-8 | medium | 61.5-62.78 s | s8 | camera | The final push zooms too close at 61.00-62.78 s, cropping off the duck's head and tail while leaving its dark cast shadow sharp on the mud ground. | Stop the final push 0.4 m further back so the duck's full silhouette (head to tail) stays in frame at 61.00-62.78 s, and fade the ground cast shadow out alongside the duck's shading from 59.80 to 62.00 s so the duck visibly disappears into the mud bank. |
| r1-9 | low | 0.5-2 s | s1 | picture | Thayer's head/hair is slightly clipped on the left frame edge in s1 (0.00-2.00 s) and back (62.78-65.00 s). | Shift the camera 0.15 m left in s1 (0.00-2.75 s) and back (62.78-65.00 s) so Thayer's head has clear margin from the left frame edge. |

Flight scores: s1 4, s2 3, s3 3, s4 3, s5 3, s6 4, s7 3, s8 4, back 4

- **s1** (4): Vertical 9:16 push in the rainy-spring overcast mud yard outside the brick museum. Camera starts at duck height, framed 0.15 m further left than current so Thayer sitting on his wooden crate on the left has full head clearance, and pushes slowly toward the brown wooden duck decoy on its wire stake in the center-right. Foreground: two open paint pots and a spare brush in damp mud. Middle: Thayer leaning in, stroking the duck's flank with a red-tipped brush; on 'vanished' (1.5 s) his last stroke lands, the duck snaps to flat mud tone matching a low mud mound directly behind it, and he looks up smugly. Back: brick museum wall with windows. Soft brush-stroke SFX on 0.5 s and whip-pan swish at 2.6 s.
  - Shift camera 0.15 m left so Thayer's head has clear margin from the left edge
  - Add a small flat mud mound behind the decoy matching its vanished colour so the camouflage snap reads harder
  - Add subtle wet-paint glistening highlights on the brush tip and paint pot rim
- **s2** (3): Vertical 9:16 push inside Thayer's warm north-lit painting studio. Camera starts medium-wide and pushes smoothly toward the tall easel holding the angel painting. Foreground: stool with palette and brush jar on the right. Middle: Thayer stands to the right of the easel in three-quarter profile facing left-center toward the canvas, keeping his face visible throughout; he dabs the angel's wing (3.0-4.0 s), glances toward camera with a proud smirk on 'Abbott Thayer' (4.3-5.2 s), then turns smoothly back at half speed (5.2-6.2 s) without snapping. Back: framed animal studies and tall studio window. Pills: '1890s' (3.0 s) and 'ABBOTT THAYER' (4.3 s) top-right. Soft brush-dab and studio room tone.
  - Keep Thayer in three-quarter profile so his face never turns completely away from the camera
  - Add gentle dust motes in the north window light beam and extra leaning animal canvases in the background
- **s3** (3): Vertical 9:16 push in golden-afternoon woods. Camera starts behind Thayer's left shoulder-side, framed wide enough that Thayer stays fully inside the lower-left third while pushing toward the small brown songbird perched on the wooden rail fence at upper-right. Foreground: grass blades and ferns. Middle: Thayer holding his open sketchbook ('DARK / PALE') looking up at the bird; on 'pale underneath' (9.0 s) the bird flutters up and rolls to show its white belly; on 'hid them' (10.5 s) Thayer taps his sketchbook. Back: birch trunks and dry stone wall. Pills: 'DARK ON TOP' above bird (8.3 s), 'PALE BELOW' below bird (9.3 s), 'PALE BELLY HIDES?' above Thayer (10.8 s). Subtle wing-flutter and chirp SFX at 9.0 s.
  - Keep Thayer's face unclipped in the lower-left throughout the push toward the bird
  - Add subtle swaying fern fronds in the foreground for depth and soft woodland birdsong
- **s4** (3): Vertical 9:16 continuous flight in the mud yard by the brick museum. Starts medium on Thayer bending to stake the nearest of four decoys on 'he set' (13.3 s), then glides low down to duck-eye height along the row of four decoys (14.5-18.4 s) so the pure white undersides of the 2nd and 4th decoys are clearly visible; place the two 'WHITE BELLY' pills staggered left and right above each countershaded decoy with zero overlap. At 18.4 s, camera rises and pulls back smoothly as Thayer brings the bowler-hatted bird expert directly into frame on 'bird expert' (19.3 s). On 'Two' (20.8 s), 'SEES 2' pops above the expert; on 'all four' (22.0 s), the expert steps up, raises hands in shock, and 'ALL 4!' pops cleanly above the caption zone. Soft mud footsteps and surprise chime at 22.0 s.
  - Drop camera to duck-eye level during 16.8-18.4 s so the white bellies are unmistakable
  - Offset the two 'WHITE BELLY' pills so they never stack or overlap
  - Keep the expert's entrance moving smoothly into frame without a 1.5 s empty-mud lull
- **s5** (3): Vertical 9:16 studio flight. Stage the peacock canvas 0.3 m lower on a low crate in the foreground-left and stand Thayer 0.35 m to its right so his shoulders, jacket, and brush hand remain visible above and beside the frame (22.8-26.5 s). Camera pushes past the peacock canvas toward the larger flamingo easel in the middle-right; slow the lateral turn from 27.0 to 28.2 s so Thayer clears the right edge cleanly without smearing. From 28.5 to 31.0 s, frame the flamingo canvas with Thayer's brush tip entering from the right as the sky fades smoothly into a glowing red sunset and the pink flamingos melt into it. Pills: 'EVERY ANIMAL HIDES' (24.5 s), 'EVEN PEACOCKS' (26.3 s), 'EVEN FLAMINGOS' (27.5 s), 'RED SUNSET' (29.8 s), all in the upper third.
  - Lower or offset the peacock canvas so Thayer's torso and painting arm stay visible instead of a disembodied head
  - Smooth the pan past Thayer at 27.2-28.0 s to eliminate the motion-blurred double-face smear
- **s6** (4): Vertical 9:16 flight in Roosevelt's green-walled 1911 study. Camera pushes gently toward Roosevelt behind his mahogany desk reading the open flamingo plate; show 'THEODORE ROOSEVELT' (31.3-32.1 s), fade it out before showing 'FORMER PRESIDENT' (32.3-33.5 s). Roosevelt looks up, scoffs, slaps the flamingo plate twice on 'Flamingos?' (33.7 s), and laughs heartily on 'wildest' (34.6 s). On 'In 1911' (36.6 s), camera slides smoothly down and forward onto the right side of the desk so Roosevelt clears the top frame cleanly by 37.4 s while his hand plants the growing stack of printed sheets ('1911' at 36.7 s, '113 PAGES' at 38.3 s). Paper-slap and heavy stack-thud SFX.
  - Clear the 'THEODORE ROOSEVELT' pill before 'FORMER PRESIDENT' appears so they never overlap at 32.5 s
  - Aim the 37.0-39.9 s push squarely onto the 113-page stack so Roosevelt's head clears the top edge cleanly
- **s7** (3): Vertical 9:16 flight in Hugh Cott's 1940 sunlit study. Cott sits behind his desk with the thick green book in front, a microscope on the left, a visible brass/wire wastebin just left of the desk edge, the framed flamingo plate held in his right hand, and the countershaded wooden duck resting visibly on the desk to his left from 40.0 s. Camera pushes smoothly toward the desk; Cott studies the book (40.0-43.8 s). On 'threw out the flamingos' (44.0-45.0 s), Cott physically tosses the flamingo plate left into the visible wastebin with a clear clatter SFX. On 'kept the duck' (45.3-46.3 s), he lifts the duck from the desk and sets it onto the green book with a solid wood-thud SFX. Pills: '1940' (40.0 s), 'HUGH COTT' (41.8 s), 'THE BOOK ON CAMOUFLAGE' (43.0 s), 'FLAMINGOS: OUT' (44.6 s), 'DUCK: KEPT' (46.0 s), 'THAYER'S LAW' (47.3 s).
  - Add a visible wastebin beside the desk and animate Cott's hand grabbing and dropping the flamingo plate into it at 44.0-44.8 s
  - Place the wooden duck visibly on the desk from 40.0 s so Cott picks it up naturally instead of popping it from behind the desk
- **s8** (4): Vertical 9:16 diorama reveal under overhead noon sun. Starts high on the glowing sun with yellow light arrows dropping onto the brown duck decoy on a mud slab in front of a flat-coloured mud bank, with the brass-mounted eye in the lower-left (48.7-50.5 s). Pushes down to frame the full duck showing bright top and shadowed underside ('BRIGHT TOP', 'SHADOW BELOW', 51.5-53.5 s), pulls slightly back so the brass eye shoots blue sight-lines to the duck's top and belly ('= SOLID SHAPE', 54.5-56.2 s). Dark brush sweeps the back ('DARK PAINT', 57.8 s), white brush sweeps the belly ('WHITE PAINT', 58.8 s); stop the final push 0.4 m further back so the entire duck (head to tail) remains inside the frame while its shading and ground cast shadow fade out together (59.8-62.3 s), making the duck truly vanish into the mud bank ('SHADOW CANCELLED', 'FLAT = NO DUCK').
  - Stop the final push 0.4 m further back so the whole duck silhouette stays in frame at 61-62.78 s
  - Fade out the duck's ground cast shadow as the countershading cancels its form so the vanishing payoff reads completely
- **back** (4): Vertical 9:16 loop-back in the mud yard matching s1's exact framing shifted 0.15 m left so Thayer's head has full left-edge clearance while he strokes the half-painted wooden duck decoy ('No shadow, no shape, no duck.' 62.78-65.00 s), matching frame 0.00 s seamlessly.
  - Shift camera 0.15 m left to match s1 so Thayer's head is not clipped on the left edge

### Fixes after round 1

# Fixes after review round 1 (047)

- r1-1: Thayer turned to face more toward the camera (yaw -0.95 to -0.62); while he paints he looks at the canvas's front edge, not into it, so his face stays three-quarter; the look-to-camera turns last 1.6 s and 1.4 s (slower, no smear).
- r1-2: Thayer moved 0.1 m right (x -0.55 to -0.45) and the push's aim moved 0.07 m left, so his face clears the left edge during the push to the bird.
- r1-3: a new camera point at "bellies" (+0.4 s) at 0.38 m height, duck-eye level along the row; the two WHITE BELLY pills now sit apart (one 0.45 m left of the 2nd decoy at 0.5 m, one 0.5 m right of the 4th at 0.78 m).
- r1-4: the peacock canvas now leans on a low 0.18 m crate, moved 0.35 m left of Thayer, so his body shows beside it; from "pink" he turns to us (not into the canvas) and keeps glancing at us while he paints the red sky; the flamingo part is framed wider (fov 42 to 44) with him whole at the right of the canvas, no edge clipping.
- r1-5: THEODORE ROOSEVELT now ends at 32.10 s, FORMER PRESIDENT starts at 32.32 s.
- r1-6: the 1911 part is now a wider two-shot (fov 42 to 44) aimed between his head and the page stack: Roosevelt's whole head stays in frame above the growing stack instead of being cut in the corner.
- r1-7: Cott restaged: the bin stands in view beside the desk's left end; he holds the flamingo plate chest-high in his right hand from the start and drops it into the bin on "threw out"; the wooden duck rests on the desk at his left from 39.9 s, he picks it up and sets it on the book on "kept the duck". The microscope moved to the desk's right so nothing hides the plate.
- r1-8: the final push stops 0.6 m further back with a wider lens (fov 40 to 43): the whole duck, head to tail, stays in frame as it goes flat; the reveal duck no longer casts a shadow on the slab (its own top-and-belly shading comes from the light, not a shadow map), so nothing of it is left when it melts.
- r1-9: the hook (and so the loop shot, which copies it) pulled back and widened (fov 33 to 40): Thayer's head and the whole duck both have margin.
- Rebuilt to the scene prompts (round 1, all flights scored 3 or 4): s1 a low mud mound behind the duck in its vanished colour; s4 the expert and Thayer start walking in 0.3 to 0.4 s earlier (no empty-mud lull); s6 and s7 aimed lower so the faces sit above the caption zone. Skipped: dust motes, swaying ferns, paint glints (small, no kit support; noted as ideas).

## Round 2: pass

All nine round-1 issues are fixed. Framing, labels, Cott's desk action, and the final duck melt now read cleanly across all nine flights, leaving only minor right-edge clipping on Thayer in s5.

Audio: Crisp, lively narration matches the script word-for-word with zero clipping. Suspense music bed stays audible under the voice throughout and fades cleanly at the end. Whip swishes, brush strokes, book slap, and prop sounds land on beat.

Last round's issues: r1-1 fixed (Thayer faces three-quarter toward the camera from 2.75 to 6.00 s with smooth turns and no double-face smear.); r1-2 fixed (Thayer's whole head and face clear the left frame edge throughout the push in s3 (8.00-9.50 s).); r1-3 fixed (Camera drops to duck-eye level at 17.50-18.00 s so the white bellies read clearly, and both WHITE BELLY pills sit well apart.); r1-4 fixed (Thayer's torso is visible beside the lowered peacock canvas (23.00-26.00 s), and at 27.50 s his face is unclipped with no smear.); r1-5 fixed (THEODORE ROOSEVELT ends before FORMER PRESIDENT appears at 32.32 s, with no overlap.); r1-6 fixed (Wider framing keeps Roosevelt's entire head in frame above the growing 113-page stack from 37.50 to 39.50 s.); r1-7 fixed (Cott holds the flamingo plate from the start, drops it into the visible green bin at 44.50 s, and places the waiting duck onto the book at 45.50-46.00 s.); r1-8 fixed (The final push stops with the entire duck in frame as it flattens into the mud bank, with no stray cast shadow left behind.); r1-9 fixed (Thayer's head and hair have clean left-edge margin in both s1 (0.00-2.00 s) and back (62.78-65.00 s).)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | low | 24-26.5 s | s5 | picture | The right edge of Thayer's head, beard, and palette arm clips slightly against the right frame border while the camera holds on the peacock canvas. | Shift the s5 camera aim 0.08 m to the right (or widen fov by 2 degrees from 23.00 to 27.00 s) so Thayer's entire head and palette clear the right edge. |

Flight scores: s1 5, s2 5, s3 5, s4 5, s5 4, s6 5, s7 5, s8 5, back 5

- **s5** (4): North-lit 3D toy studio: foreground left holds the peacock canvas leaning on a low 0.18 m wooden crate; middle right stands Abbott Thayer beside a tall easel holding the flamingo canvas in the back-left. From 22.79 to 27.00 s, aim the push slightly further right (or widen fov by 2 degrees) so Thayer's entire head, beard, and palette clear the right frame edge while 'EVERY ANIMAL HIDES' and 'EVEN PEACOCKS' appear. On 'Even pink flamingos' at 27.00 s, push past the peacock canvas toward the flamingo easel and Thayer as he turns to smile at us, then smoothly paint-wash the grey flamingo sky into deep red sunset on 'melting into a red sunset' with soft brush-stroke SFX and 'EVEN FLAMINGOS' / 'RED SUNSET' pills.
  - Add a faint warm sunset rim light on the easel edge as the flamingo sky turns red at 29.0-30.5 s.

## Still open after the last review

- r2-1 (low) 24 s s5 picture: The right edge of Thayer's head, beard, and palette arm clips slightly against the right frame border while the camera holds on the peacock canvas.

## Ideas (not built)

- s7: Add a stamped gold title ('CAMOUFLAGE' or 'ADAPTIVE COLORATION') to the cover of Cott's thick green book so 'the big book on camouflage' reads visually on the prop itself.
- s4: Add a subtle dashed chalk/string distance line on the mud beside the '20 FT' pill to make the viewing distance between the expert and the decoys read instantly.
- s2: Add floating dust motes in the north-lit studio window shaft for extra depth.
- s3: Add a subtle breeze sway to the foreground ferns in the woods.
- s7: Add a subtle paper-rustle sound effect when the flamingo plate lands in the bin at 44.5 s.
