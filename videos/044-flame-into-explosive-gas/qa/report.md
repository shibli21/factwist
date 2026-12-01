# QA report: 044-flame-into-explosive-gas

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Clear narration and strong X-ray reveal (s7-s8), but needs fixes for NOVEMBER 1815 pill covering Stephenson's face (s6), lamp/hand blocking faces (s1, s3, s5, s6), obscured companions/miner back-of-head (s2, s4), and clipped label (s8).

Audio: Fast, clear Fenrir narration matches exact script with no mispronunciations or clipping. Suspense music bed stays audible under voice throughout. Gas hiss and flame-out SFX at 18-19.8 s and 30-34.8 s are too faint.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 2-2.6 s | s1 | picture | Stephenson's hand and the brass lamp cap sit directly over his left eye when he raises the lamp. | In s1 (places/gallery.js), offset Stephenson's lamp-holding hand 15 cm to camera-right and forward from 1.80 s to 2.70 s so the lamp cap clears his face and both eyes stay visible. |
| r1-2 | medium | 2-3 s | s1 | story | The hook says 'to a crack leaking explosive gas', but no crack is visible in frame and Stephenson does not look up at the gas. | In s1 (places/gallery.js), frame a visible jagged crack in the upper-right roof leaking pale-green gas wisps by 2.00 s and aim Stephenson's lookAt up toward it from 1.90 s to 2.70 s. |
| r1-3 | medium | 9-11.3 s | s2 | picture | The left foreground miner is clipped at the left edge at 6.5 s and turns away from the camera from 9.0 to 11.3 s, showing the back of his head. | In s2 (places/roadway.js), shift the left foreground miner 0.35 m right toward center and angle him 45 degrees toward the camera from 6.50 s to 11.50 s so his face stays visible instead of the back of his head. |
| r1-4 | low | 4.5-5.5 s | s2 | labels | The KILLINGWORTH COLLIERY wall sign in the background is mostly hidden behind the two miners' hats. | In s2 (places/roadway.js), raise the KILLINGWORTH COLLIERY / HIGH PIT wall sign by 0.45 m or shift it 0.5 m right so it reads clearly above the miners' hats from 3.50 s to 5.50 s. |
| r1-5 | medium | 15-15.7 s | s3 | picture | Stephenson's hand and lamp cap cover his mouth and right eye when he holds up his lamp. | In s3 (places/engine.js), offset Stephenson's lamp-holding hand 15 cm to camera-right between 14.80 s and 16.00 s so the lamp sits beside his face rather than in front of his mouth and right eye. |
| r1-6 | medium | 23.5-25.8 s | s4 | picture | Stephenson stands directly in front of both companions, partially hiding the firedamp expert's face behind Stephenson's shoulder and hat brim during his sniff and warning. | In s4 (places/roadway.js), widen the three-shot spacing by 0.45 m per actor from 21.00 s to 25.80 s so the firedamp expert on the left is unobstructed when sniffing at 22.0 s and warning at 23.5-25.7 s. |
| r1-7 | medium | 32-34.5 s | s5 | picture | Stephenson's fist and lamp cap overlap his nose and eye during the close-up gas test. | In s5 (places/gallery.js), extend Stephenson's lamp-holding arm 15 cm further forward (camera-right) from 30.50 s to 34.80 s so his fist and lamp cap clear his nose and eye in profile. |
| r1-8 | low | 31-34.8 s | s5 | sfx | Gas hissing and the flame flickering/going out lack clear, audible sound effects. | Raise the pressurized gas hiss SFX by +4 dB at 18.00-19.80 s and 30.20-32.50 s, and add a crisp flame flicker-and-out poof SFX at 33.30-34.80 s. |
| r1-9 | high | 39-39.8 s | s6 | labels | The NOVEMBER 1815 pill label spawns directly over Stephenson's eyes and nose, hiding his face. | In s6 (places/pithead.js), raise the NOVEMBER 1815 pill anchor 0.45 m above Stephenson's top hat (or to the upper-right empty space) from 38.80 s to 40.00 s. |
| r1-10 | medium | 42.5-42.8 s | s6 | picture | Stephenson's hand blocks his left eye at 41.0-42.0 s, the three air tubes are hidden behind captions, and Stephenson is cut in half by the left frame edge at 42.5 s. | In s6 (places/pithead.js), hold the better lamp 15 cm to camera-right and higher above the 69% caption zone at 40.6-42.0 s so the three copper tubes and his face are clear, and finish the camera slide right before 42.30 s so he is not clipped on the left edge. |
| r1-11 | medium | 44.5-45.2 s | s6 | story | The DAVY'S LAMP pill appears over a miner holding an identical-looking lamp, making the comparison unclear, and the lampman is hidden behind the miners. | In s6 (places/pithead.js), place a distinct wire-gauze Davy lamp prop on the right side of the table under the DAVY'S LAMP pill while the miners lift Stephenson's three-tube lamp on the left, and shift the lampman 0.4 m left so his face is visible. |
| r1-12 | medium | 53-53.5 s | s8 | labels | The INSIDE THE LAMP pill label is partially clipped by the top edge of the frame. | In s8 (reveal), lower the INSIDE THE LAMP pill anchor by 0.25 m (about 8% down from the top edge) from 52.40 s to 53.80 s so the full pill stays inside the frame. |

Flight scores: s1 3, s2 3, s3 4, s4 3, s5 4, s6 2, s7 5, s8 4, back 5

- **s1** (3): Vertical 9:16 glossy 3D toy mine gallery. Camera starts medium-full in front of Stephenson in the open wooden doorway at 0.00 s and pushes slowly in while tilting slightly up toward a visible jagged crack in the upper-right timber roof leaking pale-green wisps of firedamp by 2.00 s. Depth: puddles, loose coal, and timber wedge in foreground; Stephenson centered in green coat and top hat; DANGER FOUL AIR sign and coal tub in middle; dark doorway behind. Stephenson walks two steps forward holding his brass-and-glass oil lamp 15 cm to his left (camera-right) so his face and both eyes stay completely clear, then looks up toward the roof crack on 'explosive gas' (2.00-2.80 s). Pill: EXPLOSIVE GAS upper-right at 2.00 s. Warm lamp key light, cool green gas tint above, gentle gas hiss SFX at 1.80-3.00 s.
  - Visible jagged roof crack with pale-green gas wisps streaming along the timber ceiling
  - Soft pressurized gas hiss SFX rising from 1.8 s to 3.0 s
  - Subtle dust motes drifting in the warm lamp light
- **s2** (3): Vertical 9:16 glossy 3D toy mine roadway. Camera starts near the pit bottom and pushes steadily back along the timbered tunnel ahead of two miners carrying clay-held tallow candles (3.34-7.00 s), then settles on a three-shot with the third miner (hewer in green overalls) staged 0.35 m right of the left edge and angled 45 degrees toward camera so his face stays visible in three-quarter profile. Raise the KILLINGWORTH COLLIERY / HIGH PIT sign 0.45 m higher on the back wall so it reads cleanly above the miners' hats. On 'firedamp' (8.80 s), pale-green gas creeps from an upper-left seam; the two background miners gasp with sweat drops while the foreground miner looks up in alarm without turning his back, raising his candle cautiously. Pills: 1815 (4.0 s), KILLINGWORTH, N. ENGLAND (5.5 s), CANDLELIGHT (7.5 s), FIREDAMP (9.0 s), ONE FLAME SETS IT OFF (10.5 s). Warm candlelight, cool daylight shaft behind.
  - Pickaxe sparks on the coal seam from the foreground hewer before he reacts
  - Faint creak of timber and distant pickaxe clinks under the narration
  - Clearer green firedamp creep along the ceiling timbers
- **s3** (4): Vertical 9:16 glossy 3D toy engine room. Camera glides from right across the green-and-brass winding engine with turning flywheel (11.67-13.50 s) and pushes into a medium shot of Stephenson at his wooden workbench (13.50-16.42 s). Keep GEORGE STEPHENSON and ENGINEWRIGHT pills clear above his top hat. Stephenson pours oil into the brass cup on 'engines', turns to the bench on 'built a lamp', and lifts his prototype lamp 15 cm to his left (camera-right) between 14.80 s and 16.00 s so the glowing flame sits beside his cheek while both eyes and mouth remain unobstructed. Pill: KEEP THE FLAME IN above his hat at 15.00 s. Warm daylight shafts from tall brick-wall windows, firebox glow, light engine chug SFX.
  - Thin steam puffs from the copper steam pipe and valve chest
  - Gentle mechanical chug and oil-can clink SFX
- **s4** (3): Vertical 9:16 glossy 3D toy mine roadway leading into the foul gallery. Camera pushes back ahead of Stephenson and two companions walking through the timber doorway (16.42-21.00 s), then holds a wide-enough three-shot (fov 48) from 21.00 s to 26.03 s with the three men spaced 0.45 m apart horizontally: the firedamp expert in brown cap and overalls unobstructed on the left, Stephenson slightly right of center holding the lit lamp low, and the suited man clear on the right. On 'sniffed the air' (22.00 s), the expert tilts his nose up toward the green roof gas; on 'Bring a light in here, and this whole gallery explodes' (23.54-25.72 s), he gestures urgently with both hands while his full face and worried expression remain visible. Pills: OCTOBER 1815 (16.5 s), FOUL GALLERY (19.0 s), FIREDAMP EXPERT (21.5 s).
  - Faint gas hiss growing louder as the three men approach the foul gallery
  - Lantern light glinting off wet coal chunks on the floor
- **s5** (4): Vertical 9:16 glossy 3D toy foul gallery. Camera starts wide as the two companions back out through the doorway (26.03-28.50 s), then pushes in to a close-up as Stephenson walks forward alone and raises the lamp into the green gas stream (29.60-34.80 s). Extend Stephenson's arm 15 cm further forward (camera-right) so his hand and the lamp's brass cap clear his nose and eyes in profile while he watches the flame swell (32.08 s), flicker (33.28 s), and die (34.00-34.80 s). Pull slightly back as he beams in relief on 'never exploded' (35.02 s), then lowers the dark lamp and frowns on 'useless underground' (36.52 s), keeping USELESS IN THE DARK pill 8% below the top edge. Add gas hiss SFX at 30.2-32.5 s and flame-out poof at 34.0 s.
  - Crisper gas hiss at 30.2-32.5 s and a subtle flame sputter/poof at 33.3-34.8 s
  - Warm-to-dim lighting shift on Stephenson's face as the lamp dies at 34.5 s
- **s6** (2): Vertical 9:16 glossy 3D toy pithead lamp cabin in November. Camera starts on Stephenson holding his improved lamp on the left (38.38-42.00 s), then slides right to two miners at a trestle table of lamps with the lampman visible between/beside them (42.30-45.40 s). Place NOVEMBER 1815 pill 0.45 m higher above Stephenson's hat at 38.80 s. Have Stephenson hold the lamp 15 cm to his left and slightly higher (above the 69% caption line) so his face is clear and the three copper air tubes at the lamp's base are clearly visible on 'three narrow air tubes' (40.64 s). Complete the slide right before 42.30 s so Stephenson is cleanly out of frame rather than half-clipped. On the table, stage Stephenson's three-tube lamps on the left (picked up by the two smiling miners on 'some miners chose it') and a distinct wire-gauze Davy lamp on the right under the DAVY'S LAMP pill (44.50 s), with the lampman shifted 0.4 m left so his face is unobstructed.
  - Clear view of the three copper air tubes at the base of Stephenson's lamp above the caption zone
  - Distinct wire-gauze cylinder on Davy's lamp on the right side of the trestle table
- **s7** (5): 
  - Subtle warm-amber glow pulsing inside the X-ray glass chimney as the gas burns at 50.0 s
- **s8** (4): Vertical 9:16 glossy 3D blueprint reveal. Keep the existing continuous push along the cut-open copper tube between the glass box (INSIDE THE LAMP) on the left and the MINE GAS box on the far right (52.40-59.00 s), with the orange flame front squeezing in, heat beads transferring into the metal walls, and the flame dying before reaching the gas. Lower the INSIDE THE LAMP pill anchor by 0.25 m (about 8% down from the top edge) from 52.40 s to 53.80 s so it is never clipped by the top frame border.
  - Subtle thermal shimmer along the copper walls as the orange heat beads absorb into the metal

### Fixes after round 1

# Fixes after QA round 1

- r1-9: NOVEMBER 1815, BETTER LAMP and BURNS BETTER pills moved from the lamp to a fixed point 0.25 m above his hat; 3 NARROW AIR TUBES sits beside the lamp, to its right.
- r1-1: in the hook the lamp is raised out to his side (carry x 0.55 -> 0.78, lower), clear of his eye.
- r1-2: the crack moved from the right-hand wall to the roof over the right of the walkway (x 0.85), so it and its gas are in frame; the hook ends tipped up onto it; he already looks up at it from 1.76 s.
- r1-3: the hewer turns toward the camera (turnTo 0.35) at "firedamp" and looks at where the gas drifts, in front of him, not behind him; his flinch replaced by a shocked face.
- r1-4: the KILLINGWORTH COLLIERY sign moved 0.9 m right and 0.23 m up, clear of the hats.
- r1-5: in the engine room the lamp is held out to his side (carry x 0.62 -> 0.82, lower), and he looks at us while presenting it instead of turning his head to it.
- r1-6: the three at the doorway spread out (expert x -0.42 -> -0.72, Stephenson 0.1 -> 0.2, viewer 0.55 -> 0.85); the camera aims a little further left.
- r1-7: in the trial the lamp is held further out and forward (LIFT 0.7/0.32 -> 0.88/0.42), under the crack, beside his face.
- r1-10: the lamp is held higher and out to the side (clear of the caption zone, tubes visible); after "burned better" he steps toward the table and the camera eases back to a wide shot that keeps him, the table and Davy's lamp in frame, so he is not cut by the left edge.
- r1-11: his three lamps on the left of the table, Davy's gauze lamp (15% larger) apart at the right end under its pill; the miners stand behind his lamps; the lampman moved 0.55 m left, clear of them.
- r1-12: INSIDE THE LAMP pill lowered 0.25 m.
- r1-8: gas hiss +4 dB at the doorway (s4) and in the trial (s5); the flicker doubled and louder (-12, -14); the flame-out poof raised to -9 dB.
- flights s1-s6, s8 (scored 2-4): rebuilt along their scene prompts through the fixes above (faces clear of lamps, crack in frame, spread three-shot, lamp cabin ending wide on the table and Davy's lamp). Not built: dust motes, pick sparks, steam puffs, thermal shimmer, a warm-to-dim light shift on the dead lamp (the shot's light is one mood for the whole flight in this engine).

## Round 2: fix

Strong round-2 fixes: faces are clear of lamps and pills, the trial flame and x-ray reveals read cleanly, and narration/mix are sharp. Two medium framing clips remain in s2 (6.5 s) and s4 (22-25.5 s), plus minor sign/lampman placement.

Audio: Lively, clear Fenrir narration matches script word-for-word at -14.1 LUFS. Suspense music bed sits cleanly under the voice throughout and fades smoothly at the end. Gas hiss, flame flicker/poof, and whip swishes land on cue.

Last round's issues: r1-1 fixed (Lamp is now held out to the side, clear of his face and eyes.); r1-2 fixed (Stephenson looks up at the gas and the roof crack/gas plume is visible at upper right by 2.5 s.); r1-3 still (He now faces the camera from 9.5 s onward, but he is still clipped in half by the left frame edge at 6.5 s.); r1-4 still (The KILLINGWORTH COLLIERY wall sign is still not readable in the background behind the miners and pills.); r1-5 fixed (Lamp is held out to his right, completely clear of his face.); r1-6 fixed (Firedamp expert on the left is completely unobstructed during his sniff and warning.); r1-7 fixed (Lamp is held out to the side under the gas, leaving Stephenson's face and eyes clear.); r1-8 fixed (Gas hiss, flame flicker, and flame-out poof are all clearly audible.); r1-9 fixed (NOVEMBER 1815 pill is positioned high above his hat, clear of his face.); r1-10 fixed (Hand/lamp are clear of his eye, three air tubes are visible above captions, and Stephenson stays inside the frame.); r1-11 fixed (Davy's larger gauze lamp sits separately on the right under its pill, making the comparison clear.); r1-12 fixed (INSIDE THE LAMP pill is lowered cleanly into frame.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 6.5-7.5 s | s2 | picture | The left foreground miner is clipped at the left edge at 6.5 s and turns away from the camera from 9.0 to 11.3 s, showing the back of his head. | Widen the s2 camera fov from 46 to 50 or shift the hewer 0.35 m right (away from the left coal wall) so his body is not clipped by the left frame edge at 6.5-7.5 s. |
| r2-2 | low | 4.5-6 s | s2 | labels | The KILLINGWORTH COLLIERY wall sign in the background is mostly hidden behind the two miners' hats. | Move the KILLINGWORTH COLLIERY wall sign 0.5 m higher and 0.4 m left on the back timber wall in s2 so it sits cleanly above the miners' hats between 3.5 and 6.0 s. |
| r2-3 | medium | 22-25.5 s | s4 | picture | The right-hand companion in the brown suit is clipped in half by the right frame edge and partially hidden behind Stephenson's shoulder from 22.0 to 25.5 s. | Pull the s4 camera back 0.4 m (or widen fov to 48) and shift the right-hand companion 0.25 m left/back from 21.5 to 25.8 s so all three faces sit comfortably inside the frame. |
| r2-4 | low | 43.5-45 s | s6 | picture | The lampman behind the cabin counter is mostly hidden behind Stephenson's top hat during the wide shot from 43.5 to 45.0 s. | Move the lampman 0.4 m further left behind the counter (or 0.5 m right between the miners and Davy's lamp) from 43.0 to 45.4 s so his face is unobstructed. |

Flight scores: s1 4, s2 3, s3 5, s4 3, s5 5, s6 4, s7 5, s8 5, back 5

- **s1** (4): Vertical 9:16 glossy 3D toy mine gallery doorway. Foreground/midground: George Stephenson in a green coat and brown top hat walks steadily toward the camera holding a lit brass-and-glass safety lamp out to his right (viewer's right, clear of his face). Background: timber doorway, coal tub on the left, DANGER FOUL AIR sign on the right wall, dark fissure in the roof timbers at upper right leaking pale green wisps of firedamp. Camera starts medium on Stephenson at 0.0 s, retreats smoothly ahead of him, and tips up 4 degrees from 1.7 to 2.6 s onto the roof crack as he looks up at the gas on 'leaking explosive gas', before whip-panning right at 2.9 s with a crisp swish. Warm key light, lamp glow, audible gas hiss from 1.8 s.
  - Tip the camera up 4 degrees by 2.2 s so the roof fissure and green gas plume fill the upper third cleanly before the whip pan.
  - Add subtle drifting coal-dust motes caught in the warm lamp light.
- **s2** (3): Vertical 9:16 glossy 3D toy mine roadway. Background: pit bottom with daylight shaft beam, corf, and KILLINGWORTH COLLIERY / HIGH PIT sign mounted high on the back timber wall above hat level. Middle: two miners in flat caps and overalls walk forward carrying lit tallow candles ('1815', 'KILLINGWORTH, N. ENGLAND'). Foreground left: a kneeling/standing hewer swings a pickaxe at the coal seam by candlelight ('CANDLELIGHT'), staged 0.35 m inward from the left wall with camera fov 50 so his entire body stays inside the frame as the camera pushes past at 6.5-7.5 s. At 9.0 s ('firedamp'), pale green gas drifts down from the roof; the hewer turns to face the camera alongside the two miners, all three showing wide-eyed shock ('FIREDAMP', 'ONE FLAME SETS IT OFF') before a whip pan at 11.4 s.
  - Shift the hewer 0.35 m right or widen fov to 50 so he is never clipped at the left edge at 6.5-7.5 s.
  - Raise the KILLINGWORTH COLLIERY sign above the miners' hats on the back timber wall.
  - Add a faint pickaxe clink and tiny coal sparks when the hewer strikes the seam at 7.5-8.5 s.
- **s3** (5): 
  - Add a small puff of white steam from the winding engine's copper pipe at 12.5 s.
- **s4** (3): Vertical 9:16 glossy 3D toy mine roadway at the doorway to the foul gallery. Three stickmen walk toward the camera through the timber doorway ('OCTOBER 1815', 'FOUL GALLERY'): the mustached firedamp expert on the left, Stephenson with his lit lamp in the center, and the second companion on the right. Pale green gas hisses visibly from the roof beam above them. From 21.5 to 25.8 s, pull the camera back 0.4 m (fov 48) and tuck the right companion 0.25 m inward so all three faces and shoulders stay inside the frame while the expert ('FIREDAMP EXPERT') sniffs the air and warns Stephenson with wide eyes and raised hand, Stephenson scowling slightly before the cut at 26.0 s.
  - Pull the camera back 0.4 m (or widen fov to 48) from 21.5 to 25.8 s so the right-hand companion is not clipped in half at the right edge.
- **s5** (5): 
  - Add subtle heat shimmer above the lamp chimney as the flame swells at 32.0-33.5 s.
- **s6** (4): Vertical 9:16 glossy 3D toy pithead lamp cabin exterior. Stephenson stands left-center in front of a wooden counter and LAMP CABIN sign, holding up his better lamp with three visible copper air tubes out to his right ('NOVEMBER 1815', 'BETTER LAMP', '3 NARROW AIR TUBES', 'BURNS BETTER'). At 42.5 s, the camera eases back to a wide shot showing a trestle table with three Stephenson lamps on the left and a taller, distinct gauze Davy's lamp alone on the right ('DAVY'S LAMP'). Two miners step up behind Stephenson's lamps and pick them up happily ('SOME MINERS CHOSE IT'), while the lampman stands behind the counter 0.4 m further left, clearly visible beside Stephenson rather than behind his top hat.
  - Move the lampman 0.4 m further left behind the counter (or right toward the center gap) so Stephenson's top hat does not hide him at 43.5-45.0 s.
- **s7** (5): 
  - Add a faint metallic chime/hum as the air and gas particles enter the copper tubes.
- **s8** (5): 
  - Add tiny orange heat-absorption sparkles along the inner copper tube wall as the fireball dies.
- **back** (5): 
  - Keep the seamless match to frame 0 of s1.

### Fixes after round 2

# Fixes after QA round 2

- r2-1 (r1-3 still): looked at stills at 6.5 and 7.5 s. The hewer worked at the left wall right beside the camera's path, so the camera always passed his back at the frame edge; a restaging with a coal block put him and the block in the foreground instead. Removed the hewer: the 1815 flight is the two candle-carrying miners and the gas creeping out of the crack.
- r2-2 (r1-4 still): looked at a still at 4.7 s. The colliery board sat in the shaft's daylight behind the miners' caps, and the 1815 / KILLINGWORTH, N. ENGLAND pills say the same thing over it; removed the board.
- r2-3: the viewer moved in from the right edge (x 0.85 -> 0.7) and back 0.25 m; the camera eases 0.4 m further back and aims 0.17 m right, so all three faces sit inside the frame.
- r2-4: removed the lampman (still hidden behind the miners after one move); the cabin shot is Stephenson, the two miners, his lamps and Davy's lamp.

## Round 3: fix

All four round-2 issues are fixed and flights s2 through back are clean and well-paced. Only s1 still needs the roof crack and green gas wisps visible in frame as Stephenson raises his lamp during the opening hook.

Audio: Crisp, lively narration matches the script word for word. The suspense music bed stays audible under the voice, swells nicely at the trial and reveal, and SFX (whips, engine, gas hiss, flame puff) sit cleanly in the -14.1 LUFS mix.

Last round's issues: r2-1 fixed (The foreground hewer was removed; both candle miners face forward and stay inside the frame throughout s2.); r2-2 fixed (The background colliery board was removed; the 1815 and Killingworth pills read cleanly above the miners' caps.); r2-3 fixed (All three characters remain inside the frame in s4 with clear faces and expressions.); r2-4 fixed (The hidden lampman was removed from s6; Stephenson and the two miners read clearly.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 1.5-3.16 s | s1 | story | The opening hook says he held a burning lamp to a crack leaking explosive gas, but no crack or green gas is visible in s1 and Stephenson keeps the lamp down at waist level. | In s1 (places/gallery.js), keep the upper-right roof crack and pale green firedamp wisps visible in the gallery from 0.00 to 3.34 s, and have Stephenson raise the lit lamp up toward the gas stream from 1.40 to 3.00 s on "to a crack leaking explosive gas" while the camera pushes slightly closer and tips up toward the crack. |

Flight scores: s1 3, s2 5, s3 5, s4 5, s5 5, s6 5, s7 5, s8 5, back 5

- **s1** (3): Start at 0.00 s in the timbered foul gallery matching the end loop frame: George Stephenson in his green coat and brown top hat stands center-left in front of the open doorway, holding his lit brass lamp, with the DANGER FOUL AIR sign on the right wall, a coal tub on the left, puddles on the floor, and a jagged crack in the upper-right roof timber/wall leaking faint pale green firedamp wisps. From 0.00 to 1.40 s the camera slowly pushes in as he speaks "He held a burning lamp". From 1.40 to 3.00 s on "to a crack leaking explosive gas", Stephenson steps slightly forward, raises the lit lamp up toward the upper-right green gas stream, and looks up intently at it while the EXPLOSIVE GAS pill pops above the crack and the camera tips slightly upward before whipping right at 3.16 s. Keep the warm key light, lamp glow, and subtle gas hiss.
  - Visible upper-right roof crack with drifting pale green firedamp wisps from 0.00 s.
  - Stephenson raising the lit lamp toward the gas stream between 1.40 and 3.00 s.
  - Subtle gas hiss SFX swelling as he lifts the lamp toward the crack.

### Fixes after round 3

# Fixes after QA round 3 (the last review; checked on stills and loopcheck, not reviewed again)

- r3-1: the first crack (over the trial spot) sat about 16 degrees above the hook camera's aim, out of frame. Added a second leak in the roof just ahead of where the hook's walk ends (x 0.5, z -4.25) with its own pale-green wisps; the hook camera aims a little higher (frame 0 and the loop end with it, loopcheck PASS); he looks up at the leak from "crack" (1.34 s) and raises the lamp toward it over 0.75 s. Stills at 0, 1.0, 1.7, 2.3, 2.8 s show the gas in the top of the frame and the lamp held up.

## Still open after the last review

- r3-1 (medium) 1.5 s s1 story: The opening hook says he held a burning lamp to a crack leaking explosive gas, but no crack or green gas is visible in s1 and Stephenson keeps the lamp down at waist level.

## Ideas (not built)

- s7: Add a faint blueprint scale ruler or subtle depth grid pulse when the flame extinguishes at 52.0 s to emphasize the air running out.
- s3: Have a framed chalk sketch of the three-tube lamp visible on the back wall behind the workbench as foreshadowing.
- s2: Add subtle floating coal dust motes in the shaft daylight beam and a soft pickaxe clink on the coal seam at 7.5-8.5 s.
- s3: Add a small rhythmic puff of white steam from the winding engine's brass valve chest while Stephenson oils the pillar.
- s6: Have the left miner step 5 cm further left behind the table at 44.0 s so his eyes never pass directly behind the glowing lamp chimney.
