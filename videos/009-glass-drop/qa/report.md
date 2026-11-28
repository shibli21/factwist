# QA report: 009-glass-drop

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Lively narration, strong sound design, and clear physics reveal, but broken by a black-mesh face glitch on the strong man (23.5-25 s), a cropped glass drop during its anatomy intro (10-11.9 s), and pill/caption collisions.

Audio: Crisp, energetic narration matches the script cleanly. Suspenseful marimba/percussive bed stays well-balanced under the voice without dropouts. Hammer clangs, tail snap, shatter bursts, and water sizzle land on beat.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 0-0.5 s | s1 | picture | The strong man's head and face are clipped off the top edge of the frame at the start of the hook. | Start the s1 camera 0.4 m further back or tilt its initial look-at target slightly up from 0.00 to 0.50 s so the strong man's full face is visible behind the drop from frame 1. |
| r1-2 | high | 10-11.94 s | s2 | picture | While describing the fat round head and long thin tail, the glass drop's round head is cropped off the left edge of the frame and the HEAD and TAIL pills stack on top of each other at the left border. | Rotate the king's held drop inward toward his chest (or shift the s2 camera end target 0.25 m left) from 7.50 to 11.94 s so the whole drop is inside the frame, and anchor HEAD on the round head (10.0 s) and TAIL on the tail tip (11.3 s). |
| r1-3 | medium | 12-13.2 s | s3 | picture | At 12.00-12.50 s the fellow's wig is clipped at the top edge, and at 13.00 s a foreground fellow's grey wig swings across the left side of the frame during the pull-back. | Start the s3 camera 0.3 m higher/further back and move the left-side fellow 0.4 m further behind the casket from 11.94 to 13.20 s so he never crosses the lens. |
| r1-4 | low | 14-15.5 s | s3 | labels | The ROYAL SOCIETY pill appears directly underneath the large ROYAL SOCIETY wall sign, duplicating the same text. | Remove the ROYAL SOCIETY pill at 14.00 s or replace it with a '1661' date pill above the casket. |
| r1-5 | high | 23.5-25 s | s4 | picture | When the strong man turns his head toward the laughing court, a large black half-circle mesh (his back-of-head hair/cap) covers two-thirds of his face with one eye poking out. | Clamp the strong man's head turn angle between 23.20 and 25.20 s to at most 45 degrees (using eye-glance instead of a full head turn) so his back-of-head cap never rotates across his face. |
| r1-6 | medium | 33-34 s | s4 | picture | During the powder burst reaction, Rupert's curly brown wig blocks the strong man's shocked face in the background. | Shift Rupert's step-in position 0.35 m to the right and slightly lower from 29.50 to 34.96 s so both his face and the strong man's shocked face remain side-by-side and clear. |
| r1-7 | medium | 38-39.2 s | s5 | labels | The COLD WATER pill sits at the very bottom-left edge at 38.00-38.50 s and shrinks to an unreadable speck at 39.00 s as the camera pushes past its anchor. | Move the COLD WATER pill anchor up to mid-jar height on the right side from 37.80 to 39.20 s so it stays inside the frame and readable. |
| r1-8 | medium | 41.5-50.5 s | s6 | picture | The scholar on the right is half-clipped by the right edge of the frame, leaving only a sliver of his glasses and arm visible. | Move the scholar 0.6 m further back and inward so he is framed cleanly beside the giant drop from 41.00 to 50.50 s, or keep him out of frame until the 51.00 s pull-back. |
| r1-9 | medium | 43.5-48.5 s | s6 | captions | The HOT CORE, HARD SHELL, and 50 TONS / SQ INCH pills sit in the 69% caption zone and overlap the word captions. | Raise the HOT CORE pill anchor to ~48% frame height, HARD SHELL to ~56% on the right rim, and 50 TONS / SQ INCH to ~42% frame height from 41.50 to 48.50 s so all pills clear the 69% caption band. |
| r1-10 | low | 56.3-56.8 s | s7 | picture | Rupert's head is briefly clipped at the top right during the initial pull-back, and the defeated strong man at the bottom-left only shows the back edge of his helmet. | Speed up the initial pull-back slightly between 56.28 and 56.80 s and shift the defeated strong man 0.25 m right, turned slightly toward the camera so his slumped expression reads at 57.00-58.90 s. |

Flight scores: s1 4, s2 3, s3 3, s4 2, s5 4, s6 3, s7 4

- **s1** (4): Vertical 9:16 glossy 3D toy world with flat two-tone stickmen outlined in near-black ink. Continuous pull-back flight in the royal court from 0.00 to 2.52 s. Start framed on the clear glass drop resting on a brushed steel anvil in the lower-foreground, with the burly red-uniformed strong man's full face and peaked helmet already visible in the upper half of the frame (not clipped). As the camera pulls smoothly back along the lens axis, the strong man hefts a heavy sledgehammer overhead and brings it down onto the drop at 1.54 s with bright golden sparks and a loud metallic clang. The hammer bounces off; by 2.00 s the strong man is wide-eyed, shaking his stung hand while the unharmed drop gleams on the anvil and courtiers watch in the warm candlelit hall behind. End on a single white flash at 2.52 s.
  - Subtle dust motes and anvil vibration ring on the 1.54 s hammer impact
  - Tiny sweat drop or recoil wobble on the strong man's helmet when the hammer bounces off
- **s2** (3): Vertical 9:16 glossy 3D toy world. Continuous push-in flight from 2.52 to 11.94 s down the red-carpeted royal court toward King Charles II on his gold-trimmed throne. Camera follows behind Prince Rupert in a blue coat carrying a velvet cushion with two clear glass drops; '1660' navy pill pops up at 3.0 s. Rupert stops in profile at the dais steps at 6.0 s so the lens line to the king stays clear. The king takes one drop at 7.3 s and holds it up clearly in front of his right shoulder—well inside the left margin—so the entire tadpole shape is unobstructed. At 10.0 s ('fat round head'), a 'HEAD' pill points to the bulbous head; at 11.3 s ('long thin tail'), a 'TAIL' pill points cleanly to the slender tail tip while the king studies it with intrigued brows.
  - Subtle specular glint traveling along the clear glass drop as the king tilts it
  - Softly flickering wall-sconce candles and courtiers whispering in the deep background
- **s3** (3): Vertical 9:16 glossy 3D toy world. Whip-pan arrival with swish SFX at 11.94 s into the wood-paneled Royal Society room, followed by a continuous pull-back flight along the lens axis until 15.58 s. Start close on the ornate wooden casket with a red wax seal on a green baize table, framed high enough that the fellow behind it is not clipped at the top. Keep side fellows far enough back from the table so no wig crosses the lens during the pull-back. At 13.0 s the casket lid creaks open to reveal two glass drops on blue velvet; two wigged fellows lean in with a magnifying glass and sweat drops, scratching their heads under the 'ROYAL SOCIETY' wall sign (with a '1661' pill above the casket instead of a duplicate sign pill).
  - Faint dust puff and brass-latch glint when the casket lid opens at 13.0 s
  - Quill-and-inkpot wobble or parchment rustle as the fellows lean over the table
- **s4** (2): Vertical 9:16 glossy 3D toy world. Continuous push-and-pull flight on the court anvil line from 15.58 to 34.96 s. Strong man laughs holding the drop (16.0 s), lays it on the anvil (18.6 s), and swings (20.12 s, sparks + clang). Push in close on the unmarked head ('NOT A CHIP' pill at 21.5 s); second harder swing (22.59 s, sparks). Pull back as the court laughs (23.5-25.0 s): clamp the strong man's head turn to <=45 degrees with sideways eye-glances so his back-of-head hair never clips over his face. His face flushes bright red (25.5 s), he swings with all his might (27.22 s, huge spark burst), still nothing. At 29.5 s Rupert steps in from the right—positioned 0.35 m further right and lower so he never blocks the strong man—pinches the tail between two fingers (30.15 s), and snaps it (32.54 s) with a crisp crack and glittering white powder burst while both faces are clearly visible reacting.
  - Tiny glass-dust shimmer settling onto the anvil after the 32.54 s burst
  - Courtiers leaning forward in unison, gasping with open mouths at 33.5 s
- **s5** (4): Vertical 9:16 glossy 3D toy world. Whip-pan with swish SFX at 34.96 s into a warm brick glasshouse, pushing continuously toward a clear glass jar of water on a wooden stool until 40.63 s. In the middle ground, the glassmaker holds a glowing orange molten blob on a blowpipe in front of the bright furnace mouth. At 36.94 s the molten tadpole detaches and plunges into the water at 37.17 s with a splash and rising steam puff. As the camera pushes close onto the submerged drop, anchor 'COLD WATER' at mid-jar height on the right (37.8-39.2 s) so it never clips or shrinks at the bottom edge, then pop 'SKIN SETS' at 39.5 s as the outer shell turns translucent icy blue around the glowing orange core.
  - Rising micro-bubbles inside the water jar as the hot glass quenches at 37.2-39.5 s
  - Warm orange furnace rim-light pulsing softly on the glassmaker's apron
- **s6** (3): Vertical 9:16 glossy 3D toy world. Hard cut at 40.63 s to a deep-blue studio reveal space with a giant cutaway glass drop standing head-down on a brass-rimmed pedestal, running to 56.28 s. Keep the scholar positioned cleanly out of the right edge until the pull-back at 51.0 s (or framed 0.6 m further back beside the drop). Start close on the glowing 'HOT CORE' (pill at 48% height); as the core cools and shrinks at 43.0 s, cyan compression arrows press inward from both sides and 'HARD SHELL' appears at 56% height on the right rim, well above the 69% captions. At 46.0 s rainbow stress bands light up the shell with '50 TONS / SQ INCH' at 42% height. Push to the lower rim at 49.5 s where a crack tries to open and is squeezed shut ('CAN'T OPEN'). Pull far back and rise to the tail tip at 51.5 s ('WEAK POINT'), snap the tip at 53.3 s, and race a blazing white crack front down to the head at 54.85 s, exploding the entire drop into glittering shards and smoke ('4,000 MPH').
  - Subtle pulsing inward vibration on the cyan compression arrows at 45-48 s
  - Brighter crack-line flash on the rim at 49.5 s so the blocked crack reads instantly
- **s7** (4): Vertical 9:16 glossy 3D toy world. Hard cut at 56.28 s back to the royal court anvil covered in glittering white glass powder with the heavy hammer resting beside it, pulling back rapidly along the lens axis until 58.90 s. Clear the pull-back by 56.80 s so Rupert's head is never clipped, revealing him standing behind the anvil holding up a fresh intact glass drop while the smiling court cheers behind him and the defeated strong man sits slumped at the bottom-left, angled slightly inward so his glum face is visible on 'dies to a pinch.'
  - A faint lingering sparkle in the powder heap on the anvil as the camera pulls back
  - A tiny deflated sigh puff or drooping mustache on the defeated strong man

### Fixes after round 1

r1-1: hook camera starts 0.45 m further back and aims higher (strong man's face in frame from frame 1)
r1-2: king's-drop flight aimed 0.18 m left (look x -0.4, camera x -0.7) from the tadpole line on
r1-3: society start higher and further back (pos 1.55, 1.05), the page moved out of the lens (x -2.0)
r1-4: removed the ROYAL SOCIETY pill (the wall sign says it) and its sound cue
r1-5: the strong man no longer turns his head back toward the court behind him (23.26 s): he glances toward the camera side
r1-6: Rupert's step-in spot moved 0.27 m right and 0.4 m toward the camera so he reaches in beside, not in front of, the strong man's face
r1-7: COLD WATER pill anchor raised to mid-jar
r1-8: scholar moved to x 1.4, z -0.3: out of frame in the close shots, in frame only in the wide at the weak point
r1-9: HOT CORE, HARD SHELL, 50 TONS, CAN'T OPEN anchors raised above the caption band
r1-10: last shot's pull-back is two quick legs with higher look point so Rupert's head is whole; the strong man turned toward the camera (yaw 0.15)
Rebuilt flights (score 4 or less: s2, s3, s4, s6): the staging above; the +/- enhancements were not added beyond these.

## Round 2: fix

Four round-1 issues remain (s2 HEAD/TAIL overlap, s3 clipped/passing wigs, s5 shrinking COLD WATER pill, s6 clipped scholar), plus s6 HOT CORE/HARD SHELL overlap and 50 TONS clipping. Narration, SFX, music, s1, s4, and s7 are strong.

Audio: Fast, clear Fenrir narration matches the script with no garbled words. Suspense music stays balanced under the voice and rises cleanly at the bursts. Hammer clangs, tail snap, water quench, and whip swishes land on beat.

Last round's issues: r1-1 fixed (Strong man's helmet and face are fully inside the frame from 0.00 s.); r1-2 still (Glass drop head is now inside the frame, but HEAD and TAIL pills still stack and overlap at 11.5 s.); r1-3 still (Left fellow's wig is still clipped at 12.0-12.5 s and the foreground grey wig still crosses the left frame at 13.0 s.); r1-4 fixed (Duplicate ROYAL SOCIETY pill was removed; only the wall sign remains.); r1-5 fixed (Strong man's face remains clean and unblocked when glancing at 23.5-25.0 s.); r1-6 fixed (Rupert no longer blocks the strong man's shocked face during the 33-34.5 s reaction.); r1-7 still (COLD WATER is centered mid-jar at 38.0-38.5 s, but still shrinks to an unreadable speck at 39.0 s.); r1-8 still (Scholar moved to 51.5-53.5 s but is still half-clipped on the right edge of the frame.); r1-9 fixed (HOT CORE, HARD SHELL, and 50 TONS / SQ INCH pills are now above the 69% caption zone.); r1-10 fixed (Rupert's head is whole at 56.5 s and the strong man's profile face is visible at bottom-left.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | high | 10-11.8 s | s2 | picture | While describing the fat round head and long thin tail, the glass drop's round head is cropped off the left edge of the frame and the HEAD and TAIL pills stack on top of each other at the left border. | Move the TAIL pill anchor up and left to point at the upper tapered tail tip (above the bulb) and offset HEAD slightly lower-left so the two pills have at least 40 px vertical separation at 11.2-11.8 s. |
| r2-2 | medium | 12-13.3 s | s3 | picture | At 12.00-12.50 s the fellow's wig is clipped at the top edge, and at 13.00 s a foreground fellow's grey wig swings across the left side of the frame during the pull-back. | Raise the s3 camera start height by ~0.15 m and start 0.35 m further back so the left fellow's white wig is unclipped at 12.0-12.5 s, and move the foreground left fellow out of the camera pull-back corridor so his grey wig does not cross the frame at 13.0 s. |
| r2-3 | medium | 38-39.2 s | s5 | labels | The COLD WATER pill sits at the very bottom-left edge at 38.00-38.50 s and shrinks to an unreadable speck at 39.00 s as the camera pushes past its anchor. | Lock COLD WATER pill scale in screen space (or move its anchor further back / fade it out by 38.7 s) so it stays readable at 38.0-39.0 s instead of shrinking to a speck at 39.0 s. |
| r2-4 | medium | 44-45.6 s | s6 | labels | HARD SHELL pill pops up directly on top of HOT CORE at 44.0-45.5 s, covering the word CORE. | Fade out HOT CORE at 43.8 s before HARD SHELL appears at 44.0 s, or shift HOT CORE to the left side of the core and HARD SHELL to the right outer shell so they do not overlap. |
| r2-5 | low | 48.5-48.8 s | s6 | labels | 50 TONS / SQ INCH pill clips off the top-right edge of the frame at 48.5 s as the camera pushes down toward the bulb. | Fade out the 50 TONS / SQ INCH pill by 48.2 s or anchor it slightly lower so it does not clip off the top-right edge of the frame at 48.5 s. |
| r2-6 | medium | 51.5-53.6 s | s6 | picture | The scholar on the right is half-clipped by the right edge of the frame, leaving only a sliver of his glasses and arm visible. | Move the scholar in s6 ~0.35 m left (from x=1.4 to ~1.05) or widen the wide-shot pull-back at 51.5-53.5 s so his full head, both glasses lenses, and arm stay inside the right frame edge. |

Flight scores: s1 5, s2 4, s3 3, s4 5, s5 4, s6 3, s7 5

- **s1** (5): 
  - Add subtle dust motes catching the warm court light above the anvil before the strike.
- **s2** (4): Continuous push flight along the court red carpet from 2.52 s to 11.94 s. Camera starts behind Rupert walking up the carpet carrying a velvet cushion with two clear glass drops (1660 pill pops up top-right at 3.2 s). Rupert stops in profile at the dais step so the lens line to King Charles II on the throne remains clear. King takes one drop at 7.36 s and holds it up to his right-hand side (frame-left) at eye level, whole drop clearly inside the frame. Place the HEAD pill to the left of the round bulb at 10.0 s and the TAIL pill well above and to the upper-left pointing at the thin tapered tail at 11.2 s so the two pills never touch or overlap. Warm court lighting with glossy floor reflections and subtle woodwind/strings suspense bed.
  - Have the king tilt the glass drop slightly as he inspects it so specular highlights glide across the curved bulb.
  - Add subtle background chatter reactions from two court guards flanking the throne dais.
- **s3** (3): Continuous pull-back flight in the Royal Society chamber from 11.94 s to 15.58 s. Start slightly wider and higher (pull-back start around y=1.18, z further back by 0.35 m) on the closed wooden casket on the green baize table so both seated fellows' full white/brown wigs remain completely inside the top frame edge at 12.0-12.5 s. Remove or reposition any foreground fellow from the left camera corridor so no wig passes across the lens at 13.0 s. As the casket lid opens on 'sent some' (13.5 s) revealing the glass drops on velvet, pull straight back along the lens axis to frame both fellows sweating and scratching their heads beneath the full ROYAL SOCIETY wall sign at 14.0-15.5 s. Soft library lamplight, crisp parchment and brass props, and soft wood-creak on lid open.
  - Add a brass quill stand and rolled parchment scrolls on the left side of the green baize table to enrich foreground depth.
  - Have the left fellow adjust his monocle or squint closer at 14.5 s as sweat drops appear.
- **s4** (5): 
  - Keep the strong man's slight chest heave and sweat sheen visible during his embarrassed pause at 24.0 s.
- **s5** (4): Continuous push-in flight in the brick glasshouse from 34.96 s to 40.63 s. Start framing the glassmaker in overalls on the left holding the iron blowpipe with a glowing molten drop above a clear cylindrical jar of cold water on a wooden stool, brick furnace glowing behind. At 36.94 s the drop detaches and splashes into the water at 37.17 s with steam and bubbles. Keep pushing smoothly toward the submerged drop; anchor the COLD WATER pill in screen-space or give it a constant camera-relative scale/late anchor so it stays full-sized and readable from 38.0 to 39.2 s instead of shrinking past the camera, then fade it out cleanly before SKIN SETS pops up bottom-right at 39.5 s as the outer glass turns clear around the glowing core. Warm furnace glow contrasting with cool water rim light; crisp hiss and plop SFX at 37.17 s.
  - Add rising steam wisps above the water jar rim at 37.5-39.0 s as the molten drop quenches.
  - Add subtle glowing embers pulsing inside the brick furnace mouth in the background.
- **s6** (3): Continuous flight around the giant cutaway glass drop on its blue pedestal from 40.63 s to 56.28 s. Start on the glowing head with HOT CORE anchored near the upper bulb (41.5-43.5 s), then fade or offset HOT CORE to the left side before HARD SHELL pops up on the right shell wall at 44.0 s so the two pills never overlap. Pull out as blue inward-pressing arrows and rainbow stress bands appear; anchor 50 TONS / SQ INCH lower (around 22% from top, centered above the bulb shoulder) or fade it out by 48.2 s so it never clips at the top-right edge at 48.5 s. Push toward the lower-right shell for the blocked crack and CAN'T OPEN pill (50.0 s), then pull far out and up to frame the full drop and tail with WEAK POINT at 52.0 s. Position the scholar further left (around x=1.05) or pull the wide framing slightly further back so his full head, glasses, and pointing hand are completely inside the right frame at 51.5-53.5 s. At 53.5 s the tail snaps and white crack fronts race down to the head, shattering into sparkling fragments and smoke with 4,000 MPH centered cleanly at 55.0 s.
  - Add faint concentric stress-wave ripples radiating from the tail snap down the drop at 53.5-54.8 s.
  - Add a subtle glass-tinkle shimmer under the rising suspense music as the rainbow stress bands appear at 45.5 s.
- **s7** (5): 
  - Add a tiny glint on the fresh glass drop as Rupert holds it aloft at 58.0 s.

### Fixes after round 2

r2-1: the king holds the drop closer (x -0.36), the flight is wider (fov 40 to 42) and centred between his face and the drop; the TAIL pill sits 14 cm lower so the pills no longer stack
r2-2: society flight starts 0.85 m further back and higher (z 1.9, y 1.75), the page was already moved out in round 1; pace 'push' added
r2-3: COLD WATER pill ends 0.5 s earlier, before the camera passes its anchor
r2-4: HOT CORE ends as HARD SHELL begins; HARD SHELL moved to the right of the neck
r2-5: 50 TONS / SQ INCH ends at 48.1 s, before the dive toward the head
r2-6: scholar moved to x 1.05, z -0.6 so he is whole in the wide shots at the weak point

## Round 3: fix

Five of six round-2 issues are fixed and audio/captions are clean, but Royal Society wigs still clip/block at 12-13 s, the scholar clips on the right at 48-50.5 s and 55 s, and the TAIL pill is misplaced.

Audio: Narration is crisp, energetic, and matches the script. Suspense music sits cleanly under the voice throughout and fades at the end. Hammer clangs, court laughter, glass snap, water sizzle, and whip swishes land on their beats.

Last round's issues: r2-1 fixed (Glass drop head is now fully inside the frame and HEAD/TAIL pills no longer stack.); r2-2 still (Wigs are still clipped at the top at 12.0-12.5 s and the left fellow's grey wig still blocks the left side at 13.0 s.); r2-3 fixed (COLD WATER is centered at 38.0 s and gone by 39.0 s, though it still shrinks briefly at 38.5 s.); r2-4 fixed (HOT CORE ends before HARD SHELL appears on the right; no overlap.); r2-5 fixed (50 TONS / SQ INCH ends cleanly at 47.8 s before the push toward the bulb.); r2-6 fixed (Scholar is whole in frame at 51.5-54.5 s (though still half-clipped at 48.0-50.5 s and 55.0-55.5 s).)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 11.5-11.9 s | s2 | labels | TAIL pill only appears for ~0.4 s at 11.50 s and sits below the HEAD pill in empty space rather than pointing to the drop's up-left tail. | Move the TAIL pill anchor onto the thin glass tail pointing up-left above the drop's head and start it at 10.80 s so it is readable for a full second. |
| r3-2 | medium | 12-13.2 s | s3 | picture | At 12.00-12.50 s the fellow's wig is clipped at the top edge, and at 13.00 s a foreground fellow's grey wig swings across the left side of the frame during the pull-back. | Start the s3 Royal Society camera 0.4 m higher/further back (or widen fov to 46) so both wigs clear the top edge at 12.0-12.5 s, and keep the left fellow leaning straight down rather than swinging into the left foreground at 13.0 s. |
| r3-3 | low | 29-30 s | s4 | picture | Strong man's red face is clipped at the top-left edge at 29.0-30.0 s as the camera slides toward the anvil for the pinch. | Reduce the upward/leftward offset during the 28.5-30.0 s push toward the anvil so the strong man's head stays clear of the top-left border. |
| r3-4 | low | 38.5-38.7 s | s5 | labels | COLD WATER pill shrinks to a tiny unreadable speck in the center of the frame at 38.50 s as it exits. | End the COLD WATER pill at 38.20 s (before it scales down) or keep its scale fixed until removal. |
| r3-5 | medium | 48-50.5 s | s6 | picture | The scholar on the right is half-clipped by the right edge of the frame at 48.0-50.5 s and again at 55.0-55.5 s. | During the tight push-in to the lower-right bulb at 48.0-50.5 s and the burst at 55.0-55.5 s, move the scholar slightly further right (x +0.25) or widen the framing so he is either fully inside or cleanly out of frame rather than half-clipped. |

Flight scores: s1 5, s2 4, s3 3, s4 4, s5 4, s6 4, s7 5

- **s1** (5): 
  - Add a brief metallic ring tail after the hammer bounces off the drop.
- **s2** (4): Start behind Rupert walking up the red carpet toward King Charles II on the throne (`1660` pill top-right at 3.0-4.8 s), pushing smoothly past Rupert as he stops in profile at the dais (7.0 s). Keep the camera centered between the king and his raised hand so the full drop stays inside the left-center frame. Place `HEAD` beside the round bulb at 10.0-11.8 s and anchor `TAIL` directly to the thin glass tip pointing up-left at 10.8-11.8 s so both parts read clearly before the whip pan.
  - Add a subtle velvet cushion bounce when the king lifts the drop.
- **s3** (3): Open on the Royal Society table from slightly further back and higher (fov 46) so both seated fellows' wigs have full headroom at 12.0-12.5 s. Keep the left fellow leaning straight down toward the casket rather than swinging toward the lens at 13.0 s so his grey wig stays clear of the left foreground. Pull back smoothly on the lens line as the casket lid opens, revealing the `ROYAL SOCIETY` wall sign above them at 14.0-15.5 s while both fellows scratch their heads with sweat drops.
  - Add a subtle dust mote drift in the sunlit window beam over the table.
- **s4** (4): Start medium-wide on the laughing strong man with two rows of courtiers behind him and the king on the throne in the back. Push in as he lays the drop on the anvil (18.6 s), strikes (20.1 s, `NOT A CHIP`), strikes harder (22.6 s), pulls back to the laughing court (23.5 s), then pushes in on his red face for the third blow (27.2 s). Ease the sideways slide from 28.5-30.0 s slightly right/higher so his face is not clipped at the top-left edge as Rupert's hand enters from the right to pinch and snap the tail at 32.5 s, then pull back to the stunned strong man over the powder.
  - Add a few extra glass-dust sparkles drifting down from the anvil at 33.5-34.5 s.
- **s5** (4): Push smoothly along the lens line from the glassmaker by the glowing furnace toward the clear water jar on the foreground stool. Drop the molten glass blob at 36.9 s so it splashes into the water at 37.2 s with a steam puff. Keep the `COLD WATER` pill at constant readable scale until it cleanly disappears at 38.3 s instead of shrinking to a speck at 38.5 s, then pop `SKIN SETS` at bottom-right at 39.4-40.4 s as the outer glass turns clear around the glowing core.
  - Add tiny rising bubbles in the cold water jar around the quenched drop at 38.5-40.0 s.
- **s6** (4): Start close on the cutaway drop's glowing core (`HOT CORE` 41.4-43.6 s), pull back as the core shrinks and blue compression arrows press inward (`HARD SHELL` 44.0-45.6 s, `50 TONS / SQ INCH` 47.0-47.8 s). During the push-in to the lower-right bulb crack (`CAN'T OPEN` 49.8-50.8 s) and the final explosion (`4,000 MPH` 54.9-55.8 s), shift the scholar 20 cm further right or off-frame during the tight bulb push so he is never half-clipped by the right border, keeping him fully in frame for the wide `WEAK POINT` beat (51.5-54.5 s).
  - Add a faint heat-shimmer glow on the hot core before it cools at 41.0-42.5 s.
- **s7** (5): 
  - Add a tiny victorious glint on the fresh glass drop in Rupert's hand at 57.5 s.

## Still open after the last review

- r3-1 (medium) 11.5 s s2 labels: TAIL pill only appears for ~0.4 s at 11.50 s and sits below the HEAD pill in empty space rather than pointing to the drop's up-left tail.
- r3-2 (medium) 12 s s3 picture: At 12.00-12.50 s the fellow's wig is clipped at the top edge, and at 13.00 s a foreground fellow's grey wig swings across the left side of the frame during the pull-back.
- r3-3 (low) 29 s s4 picture: Strong man's red face is clipped at the top-left edge at 29.0-30.0 s as the camera slides toward the anvil for the pinch.
- r3-4 (low) 38.5 s s5 labels: COLD WATER pill shrinks to a tiny unreadable speck in the center of the frame at 38.50 s as it exits.
- r3-5 (medium) 48 s s6 picture: The scholar on the right is half-clipped by the right edge of the frame at 48.0-50.5 s and again at 55.0-55.5 s.

## Ideas (not built)

- s6: Have the music bed swell slightly louder with a tense rising shimmer from 52.0 to 54.9 s right before the 4,000 mph shatter.
- s1: Add a brief metallic ring tail to the hammer bounce at 1.8 s to accentuate the strong man shaking his stung hand.
- s6: Pulse the inward blue arrows slightly in sync with the 50 TONS / SQ INCH beat at 46.5-48.0 s.
- s4: Add a subtle darker shadow backing behind the caption zone during 32.5-33.5 s so white captions pop even more clearly over the bright white glass powder.
