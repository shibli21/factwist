# Factwist house style: Painted Cel 2.5D Diorama (v2 — Verified NPR Prompt)

The fixed look of every Factwist video. Upgraded on 2026-11-24 after reverse-engineering the exact visual craft of top-performing 2.5D story Shorts and verifying our text prompt reproduces the target frame 1:1 (`docs/style-reference-beach.png`; full breakdown and lighting presets in `docs/aesthetic-prompt-bible.md`). The pipeline that uses it is in `CLAUDE.md`. Brand colours and the new avatar/mascot are in `brand/BRAND.md`.

In one line: every location looks like a **Blender 3D Eevee non-photorealistic (NPR) painted anime/Ghibli diorama with subtle `00_clean_base` outlines (`#2b232c`, crisp, thin and even), lush multi-tone painted foliage, creamy foreground 3D camera bokeh, and charming 3D-shaded armless pill-bean stick characters**, and the camera never stops moving.

## Verified Master Style Prompt (Use for Concept Art, Keyframes & Style Matching)

> **Reference proof:** `docs/style-reference-beach.png` was generated purely from this exact prompt architecture with zero image reference input. Keep the rendering engine language (**Blender 3D Eevee NPR**, **subtle Grease Pencil outlines**, **NOT flat 2D vector or Western comic book**, **armless pill-bean 3D torso**, **thin angular 3D rod limbs with sunlit rim highlights**, **heavy creamy foreground camera bokeh**) intact on every prompt.

```text
A vertical 9:16 still frame rendered in Blender 3D Eevee using non-photorealistic (NPR) painted anime cel-shading and subtle Grease Pencil outlines, mimicking a hand-painted 2.5D Japanese anime diorama with shallow 3D camera depth-of-field bokeh. NOT a flat 2D vector illustration or Western comic book — real 3D spatial depth, soft atmospheric bloom, and painted gouache textures mapped onto 3D geometry.

CAMERA & FRAMING:
[SHOT TYPE & ANGLE — e.g. Medium-wide vertical shot at low eye-level looking slightly down across the scene.] The top 30–38% of the frame features an overhanging foreground frame (lush drooping 3D painted foliage canopy, timber beam, or architectural arch); the middle third holds crisp atmospheric sky/environment and the focal character (~26–45% height); the bottom 25–28% is expansive painted ground melting smoothly into heavy, creamy out-of-focus foreground camera bokeh.

ENVIRONMENT & FOLIAGE:
[LOCATION DETAILS] Curved, tapered 3D cel-shaded forms with smooth painted textures, crisp sunlit highlights on the lit face, clean dark espresso-charcoal silhouette outlines (#2b232c) along shaded edges, and zero harsh internal comic ink lines. Foliage built as dense 3D cluster canopies made of hundreds of small, fine, overlapping painted tapered leaves in three anime cel-shaded greens — deep cool forest pine underneath (#1a4f35), rich mid-emerald (#348244), and bright sunlit yellow-green highlights (#8ec442) — with delicate fine ink edges and sky peeking through the gaps. Soft painted horizontal gouache ground textures with subtle cool dappled shadows and tiny grounded micro-props.

CHARACTERS:
Stylized 3D-rendered minimalist pill-bean stick character(s) with chunky dark charcoal-purple ink outlines (#2b232c):
- Head: Large, smooth, slightly organic round bright ivory-white 3D sphere-like head shaded with a crisp soft cool-grey crescent shadow on the lower-right side, clean expressive hair tuft or hat, thick arched eyebrows, vivid emotion-matched eyes (happy '^ ^', wide shocked, smug, or knowing), soft light-pink oval cheek blushes, and simple expressive mouth.
- Torso: Compact, armless upright rounded pill/bean-shaped 3D body (NO separate cartoon shirt sleeves, NO separate pants legs) textured cleanly with the character's outfit/pattern and cel-shaded in two sunlit/shadow tones.
- Limbs: Very thin, crisp angular matte-charcoal 3D rod-like stick arms and legs poking straight out of the bean torso with crisp warm cream sunlit rim-highlights along their lit top edges, tiny rounded hands, and flat minimalist dark shoes with warm soles.

LIGHTING, COLOR & CAPTIONS:
Bright natural sunlight from upper-left [or mood preset: DAY / SUNSET / NIGHT / BLUEPRINT] with gentle atmospheric glow and clean cel-shaded contact shadows. Luminous, clean, saturated palette — zero grunge, zero muddy sepia washes, zero photorealism. [Optional caption: 1–3 lowercase words centered in lower-middle in bold chunky white sans-serif lettering with thick black outline and subtle drop shadow.] No UI icons, no borders, no watermarks.
```

## Art style (fixed)
- **Ink colour & the `00_clean_base` stroke (CRITICAL, user's choice 2026-11-24):** warm dark charcoal `#2b232c` on every silhouette outline and dark border, drawn as a **crisp, thin, even line all round**, like `brand/avatar-800.png` (the `00_clean_base` avatar). No jitter, noise or brushy sweep. It was chosen over the `01_exact_beach_taper` sweep (thin sunlit rim, bold lower-right) after rendering 004 both ways; that version is still available with `setStroke('taper')`. One switch drives every outline:
  - `STYLE.stroke` / `setStroke()` in `engine/src/kit/kit.js` (default `'clean'`): the inverted-hull `hullMat` extrudes an even thin line
  - `calligraphicSilhouette()` in `engine/src/kit/post.js`: an even ~1 px depth silhouette, gated so foreground bokeh stays creamy and distant hills stay atmospheric
  - even polygon outlines in `engine/src/kit/char.js`, and `taperRing()` / `taperLine()` in `brand/build.mjs` (`STROKE = 'clean'`) for 2D brand art
  Avoid busy internal comic crosshatching — let smooth cel shading and painterly gouache gradients carry interior detail.
- **Vibrant painterly colour:** Target mean saturation `0.42–0.48` with `35–45%` rich-colour pixels. Avoid muddy sepia/beige washes; keep shadows colourful and luminous (cool blue/violet in daylight, deep indigo at night, warm umber in golden interiors).
- **Models built with organic and architectural craft:**
  - Architecture: extruded walls with window reveals, sills, door panels, awnings, cornices, chimneys, timber crib stacks, real mechanical linkages.
  - Nature: never use bare low-poly sphere blobs for hero trees — build sweeping tapered trunks with layered 3-tone cel leaf clusters (`canopyTree`, `foregroundCanopy`), soft painterly brushstroke ground (`sandTex`, `meadowTex`, `waterTex`), dappled ground shadows, and scattered foreground micro-props (fallen leaves, fruit, pebbles, tools).
  - Outlines = even inverted hull + clean crease lines + an even post-processed depth silhouette (`00_clean_base`).
- **Cel shading & lighting moods:** 3-band toon ramp with a lifted shadow floor so shaded surfaces stay clean and saturated. Switch lighting mood across the story using `LIGHT` presets in `camera.js`:
  - `LIGHT.DAY` — soft luminous anime cerulean-to-white-horizon sky, horizontal wispy clouds, warm upper-left sunlight, cool sky bounce (hooks, outdoor setups, payoffs).
  - `LIGHT.SUNSET` — golden-amber raking light & warm coral-violet shadows (escalation, rising tension).
  - `LIGHT.NIGHT` — deep slate-indigo ambient shadows + warm tungsten pools (interiors, secrets, night tension).
  - `LIGHT.BLUEPRINT` — clean dark-navy cutaway stage with crisp cyan/gold callout arrows (mechanism reveals).
  - Legacy `LIGHT.WARM`, `LIGHT.COOL`, `LIGHT.GOLD` remain available when a historical set specifically needs them.
- **Depth & vertical 9:16 framing:**
  - Top 25–38%: overhanging foreground frame when outdoors/indoors (canopy branch arch, rafter, doorway).
  - Middle 35–65%: razor-sharp hero character and story prop with strong silhouette contrast.
  - Bottom 20–28%: pronounced creamy foreground bokeh (depth-of-field pass focused at look-at distance, weighted stronger on foreground ground closer than focus).
- **Labels & captions:**
  - World context lives inside the world (painted signs, plaques, map titles, gauges).
  - Spoken captions (when burned in): `Archivo Black`, 1 to 3 words at a time, lowercase/sentence-case, crisp `#ffffff` fill with heavy `#2b232c` stroke (`0.22×` font size) + subtle dark drop shadow, placed in the **lower-center third** (`64%–70%` down from top) where the viewer's eye locks.
- **Cuts (Ricks Clips camera language, measured 2026-11-24 in `research/RicksClips3000/transitions/`):** one long continuous 3D flight per place (their shots run up to 10 to 33 s; fewer than 5% of frames are still), so a 60 s video has only about 6 to 16 real cuts. Change place with a **kinetic cut, never a fade**: `push` (crash forward into the subject with a zoom blur; the next place starts close and pulls back out) or `whip` (fast pan with a motion smear that carries across the cut). Set them in `camera.js` `TRANSITIONS`; `DIPS` stays empty.

## Characters (3D-lit pill-bean stick people)
- **Head:** large smooth bright ivory-white 3D-shaded round head (`#faf8f5`) with a crisp **cool-grey crescent shadow** (`#d2d8e6`) along the bottom-right curve so the character feels physically lit inside the 3D scene (never flat/pasted on). Bold graphic `#2b232c` ink outline (~5–6% of head width).
- **Expressive faces:** match the story beat — never lock every character into the same deadpan half-lidded stare. Supported eye styles in `char.js`: `calm` (default), `happy` (`^ ^` curved smile arcs), `wide` (shocked/surprised), `smug` (knowing eyebrow arch), `stern`, plus expressive arched eyebrows and soft light-pink oval cheek blushes.
- **Torso:** compact **armless upright rounded pill/bean shape** (NO separate cartoon shirt sleeves or separate pants legs) with a vertical 2-tone cel-shadow split down the shaded edge; supports crisp patterns (`solid`, `floral`, `stripes`, plus collar/tie/pocket variants).
- **Limbs:** very thin angular jointed matte-charcoal 3D rod stick arms and legs poking straight out of the bean body with a **crisp warm cream sunlit rim highlight** along the lit top edge, tiny dark rounded hands, and minimalist dark shoes with warm gold soles.
- **Dynamic poses:** sit relaxed leaning back on hands with crossed ankles, lounge, lean against trees/walls, crouch, kneel, point, flail (`sitPose` and `walkPose` in `char.js`) — don't leave everyone standing stiffly upright.
- **Identity:** variants by outfit palette, pattern, hair/fringe, hat (top hat, bowler, cap, shako, bicorne, none) and glasses. Factwist's channel mascot **Twist** wears a sleek swept-back dark hair tuft with one subtle golden-amber accent curl (`#f5be32`), lively knowing grin, deep-teal collared jacket (`#1f8a88`), golden-orange tie, and tiny golden gear pin (see `brand/avatar-800.png`).
- **Placement:** turn toward the camera with limited yaw (clamp ~0.7 rad) so they are never edge-on. Soft elliptical contact shadow on the ground directly beneath feet/seat.
- **Size:** body 26–55% of frame height in medium/medium-wide shots, 65%+ in close reaction shots. Three people side by side need the camera ~4 m away.

## 3D worlds
- Put every location in one scene at different `x` offsets (e.g. `0, 80, 160, 240, 320, 400, 490`) so the camera can travel and light/mood can switch cleanly per location.
- Shared helpers live in `engine/src/kit/` (`kit.js` materials, textures, buildings, canopy trees & props; `char.js` 3D-lit cutout people & pose helpers; `camera.js` paths, time warp & `LIGHT` presets; `post.js` foreground-weighted bokeh DoF, vignette & dip; `stage.jsx` anime sky dome & directional rig). Add a new helper to the kit whenever a second video would use it.
- Procedural models and canvas textures only — no downloaded copyrighted models or competitor assets.
- A door opening in `facadeGeo` must be a notch in the outline, not a hole touching the bottom edge, or triangulation breaks.

## Camera plan and animation
- Write `camera_plan.md` in the video's folder: per shot, the time, location, lighting mood, camera path (`start -> end`), speed, foreground / midground / background objects, and in-world labels.
- Rules: net travel in every shot; ~10% of frame width per second on average (25–40% travel or push per shot); mix of push (~50%), crane (~30%), sideways track (~20%); carry the camera from one subject to the next inside a location as one continuous flight (fly over the set between beats, pass close to characters); alternate `push` and `whip` cuts between locations/times. Frame characters close: 30–45% of frame height when they speak or react, so faces and outlines read.
- Geometry for an 80-degree vertical field of view at 9:16: frame width at the subject = `0.93 × distance`, frame height = `1.68 × distance`.
- Sync to the words with `warpU(T, t)` (monotone cubic time warp, zero speed at first and last key, ease-in / ease-out).
- Tie on-screen events to words: a label appears on its number word, a branch drops or a mechanism triggers on its exact verb.
- Keep the camera clear of characters and props; end every move at rest.
- Drive all animation from `useCurrentFrame`, never wall-clock time. Render in `ThreeCanvas` with the post-processing composer in `useFrame` at priority 1.

## Realism & polish
- Show cause and effect step by step: micro-anticipation, impact, recoil, splash, dust, falling leaves.
- People have weight: planted feet, breathing bob, blinks, expression swaps on reaction words, seated/leaning body language.
- Secondary motion: gentle swaying canopy leaves, drifting steam/dust, water ripples, flags/ropes.
- Light follows the story arc: bright `DAY` for setup, tense `SUNSET` or `NIGHT` for escalation, crisp `BLUEPRINT` for the mechanism reveal, triumphant `DAY`/`GOLD` for the finale.

## What goes wrong, and the fix

| What you see | Fix |
|---|---|
| Scene looks muddy, dusty, or sepia-washed | Switch to `LIGHT.DAY` / `LIGHT.NIGHT` / `LIGHT.BLUEPRINT`, raise colour saturation toward `0.42–0.48`, brighten sky horizon |
| Trees look like low-poly balls on sticks | Use `canopyTree()` + `foregroundCanopy()` with 3-tone painted leaf clusters instead of bare spheres |
| Everything is made of boxes | Rebuild the prop with extruded parts, reveals, bevels, and painted brushstroke textures |
| Character looks pasted-on or flat | Keep the crescent head shadow, torso cel split, limb rim highlight, and soft contact shadow blob |
| Every character looks sleepy or stiff | Vary `eye` (`happy`, `wide`, `smug`, `stern`), `mouth`, and use `sitPose` / leaning / gesturing |
| A label, face or name is hidden | Move the obstructing prop or elevate the sign; never shrink the label |
| A person is cut by the frame edge or edge-on | Adjust camera distance or character `x`; keep the `face()` yaw clamp |
| Black polygons, empty openings, camera inside a wall | Fix the geometry or camera key; never ship it |
| Workers or crowds too small after a crane move | End the move lower or closer; keep bodies above ~15% of frame height |
| The last sign is smaller than an earlier one | End the final push on the sign, at least a third of frame width, for the last 2 seconds |
| A splash or hit is hidden by a transition | Keep the event at least 0.4 s before a `push`/`whip` cut (each blurs ±0.3 s) |
| Faces and outlines look tiny or faint | The camera is too far: bring characters to 30–45% of frame height |
| Numbers pass but it still looks wrong | Trust your eyes on the contact sheet |
