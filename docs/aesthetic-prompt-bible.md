# Factwist Aesthetic Prompt Bible — Painted Cel 2.5D Diorama

Reverse-engineered on 2026-11-24 from:
- The reference sunlit beach-tree frame (cel-shaded painterly canopy, turquoise horizon, crescent-shaded stick-bean character, creamy foreground DoF, lower-center caption)
- Visual and quantitative audit of all 20 top Shorts in `research/RicksClips3000/videos/` (57 extracted frames + thumbnail sheets)
- Side-by-side comparison against Factwist's earlier *Storybook Diorama v1* render (`videos/004-chat-moss/out/final.mp4`)

> **Brand boundary:** Never copy Rick's character, scripts, or sets. This document extracts the **rendering aesthetic, color science, lighting moods, composition, and cel-shading craft** and translates them into **Factwist's own brand identity** (`@Factwist`, mascot **Twist**, deep plum-charcoal ink `#2b232c`, vibrant teal/flame/tangerine accents).

---

## 1. Quantitative Audit: Why the Reference Pops Twice as Hard

Measured across the attached beach shot, 57 frames from all 20 Rick's Clips videos, and 12 frames from Factwist `004-chat-moss`:

| Metric | Attached Beach Shot | Rick's Clips (20 videos, n=57) | Factwist v1 (`004-chat-moss`, n=12) | Factwist v2 Target |
|---|---:|---:|---:|---:|
| Mean HSV Saturation | `0.42` | `0.44` | `0.31` | **`0.42 – 0.48`** |
| Rich-Color Pixels (`S > 0.45, V > 0.25`) | `27.7%` (bright sky/sand) | `42.8%` | `21.6%` | **`35% – 45%`** |
| Mean Value / Brightness | `0.71` | `0.59` | `0.56` | **`0.62 – 0.74`** (day), **`0.35 – 0.48`** (night/drama) |
| Dynamic Range (`p95 − p05` luma) | `180.9` | `156.5` | `181.4` | **`160 – 190`** (clean highlights, rich colored shadows — never muddy) |

### The 6 Visual Ingredients Driving the Aesthetic
1. **Painted Anime / Ghibli-Style 2.5D Environments (Not Boxy Primitives):**
   - Sweeping organic silhouettes (curved trunks, layered individual cel-shaded leaf clusters in 3 tones: deep forest shadow `#1d5434`, mid emerald `#3a8b45`, sunlit chartreuse tips `#94cc44` + specular rim fruit/accents).
   - Soft painterly brushstroke terrain (sand, grass, cobblestone, wood grain) with dappled cast shadows and scattered micro-details (fallen leaves, pebbles, tools, crumbs) — never flat geometric blotches.
2. **Vibrant Atmospheric Skies & Per-Beat Lighting Moods:**
   - Crisp anime azure-to-horizon-cyan daylight (`#2f96e8 → #8bd6f8 → #e8f7ff`) with soft horizontal cumulus bands, switching dramatically to magenta-amber sunset, deep indigo + warm tungsten night pools, or dark-navy technical blueprint cutaways at the reveal.
3. **3D-Lit Cutout Characters (Never "Pasted-On" Flat Discs):**
   - Bright clean ivory/white round head (`#faf8f5`) with a **subtle cool crescent shadow** (`#d2d8e6`) along the bottom-right rim so the character sits physically inside the directional scene light.
   - Bold, graphic `#2b232c` ink outline (~5–6% of head width).
   - Expressive anime-clean faces that actually change shape (`^ ^` happy arcs, wide shocked ovals, furrowed brows, smug half-lids, soft pink cheek ovals) — never frozen in one sleepy expression.
   - Patterned / cel-split tapered bean torsos (vertical 2-tone cel shadow down the shadow side + simple bold patterns like floral, stripes, uniforms, or Factwist teal/tangerine accents).
   - Angular jointed stick limbs with a **thin sunlit rim highlight along the lit edge** so thin arms/legs read as crisp 3D cel-shaded limbs.
   - Natural body language: leaning against trunks, sitting cross-legged, lounging, kneeling, crouching, peeking — not always standing stiffly upright.
4. **Cinematic Vertical 9:16 Layering & Foreground Bokeh:**
   - **Top 25–35%:** Natural overhanging foreground frame (leaf canopy arch, beam, doorway, rafters).
   - **Center 35–65%:** Razor-sharp hero character & story prop with clean silhouette separation against a calmer midground/horizon.
   - **Bottom 15–22%:** Pronounced creamy shallow depth-of-field foreground blur (soft sand/grass/table edge + one sharp scattered prop like a fallen fruit/leaf near the focus plane).
5. **Punchy Lower-Center Captions:**
   - Bold heavy sans-serif (`Archivo Black`), 1–3 words synced to voice, crisp `#ffffff` fill, heavy `#2b232c` outline (`0.22×` font size) + subtle dark drop shadow, anchored in the **lower-center third** (`64%–70%` down from top).
6. **Clean Technical Cutaways at the Reveal:**
   - Instead of grey-blue flat blocks, the mechanism reveal uses a crisp **dark-navy schematic / cutaway diorama** (`#182b46` backdrop, clean glowing `#64d2ff` / `#f5be32` callout arrows, crisp cross-section layers).

---

## 2. Master Aesthetic Prompts (Copy-Paste Ready)

### A. Master Style Prompt (Image / Storyboard / 2.5D Concept Generation)

```text
A vertical 9:16 still frame rendered in Blender 3D Eevee using non-photorealistic (NPR) painted anime cel-shading and subtle Grease Pencil outlines, mimicking a hand-painted 2.5D Japanese anime diorama with shallow 3D camera depth-of-field bokeh. NOT a flat 2D vector illustration or Western comic book — real 3D spatial depth, soft atmospheric bloom, and painted gouache textures mapped onto 3D geometry.

CAMERA & FRAMING:
[SHOT TYPE & ANGLE — e.g., Medium-wide vertical shot at low eye-level looking slightly down across the scene.] The top 30–38% of the frame is filled with an overhanging foreground frame (dense drooping 3D painted foliage canopy, timber rafter, or arch); the middle third shows bright atmospheric sky/horizon and the focal character (~26–45% of frame height); the bottom 25–28% is expansive painted ground melting smoothly into heavy, creamy out-of-focus foreground camera bokeh.

ENVIRONMENT & FOLIAGE:
[LOCATION DETAILS] Smooth cel-shaded 3D geometry with painted gouache textures, warm sunlit highlights on the lit face, clean dark espresso-charcoal silhouette outlines (#2b232c) along shaded edges, and zero harsh internal comic ink lines. Foliage built as dense 3D cluster canopies made of hundreds of small, fine, overlapping painted tapered leaves hanging in natural sprays using three crisp anime cel-shaded greens — deep cool forest pine underneath (#1a4f35), rich mid-emerald (#348244), and bright sunlit yellow-green highlights (#8ec442) — with delicate fine ink edges and sky peeking through the gaps. Soft horizontal brushstroke ground textures with subtle cool dappled shadows and tiny grounded micro-props.

CHARACTERS:
Stylized 3D-rendered minimalist pill-bean stick character(s) with chunky dark charcoal-purple ink outlines (#2b232c):
- Head: Large, smooth, slightly organic round bright ivory-white 3D sphere-like head shaded with a crisp soft cool-grey crescent shadow on the lower-right side, clean hair tuft or hat, thick arched eyebrows, vivid emotion-matched eyes (happy '^ ^', wide shocked, smug, or knowing), soft light-pink oval cheek blushes, and simple expressive mouth.
- Torso: Compact, armless upright rounded pill/bean-shaped 3D body (NO separate cartoon shirt sleeves, NO separate pants legs) textured cleanly with the character's outfit/pattern and cel-shaded in two sunlit/shadow tones.
- Limbs: Very thin, crisp angular matte-charcoal 3D rod-like stick arms and legs poking straight out of the bean body with crisp warm cream sunlit rim-highlights along their lit top edges, tiny dark rounded hands, and flat minimalist dark shoes with warm soles.

LIGHTING, COLOR & CAPTIONS:
Bright natural sunlight from upper-left with gentle atmospheric glow and clean cel-shaded contact shadows. Crisp, luminous, saturated palette — zero grunge, zero muddy sepia washes, zero photorealism. [Optional caption: 1–3 lowercase words centered in lower-middle in bold chunky white sans-serif typography with thick black outline and subtle drop shadow.] No UI icons, no overlays, no borders.
```

### A2. Verified 1:1 Benchmark Prompt (`docs/style-reference-beach.png`)

The exact text prompt below was tested with **zero image reference input** and reproduced the sunlit beach/tree reference frame in `docs/style-reference-beach.png`:

```text
A vertical 9:16 still frame rendered in Blender 3D Eevee using non-photorealistic (NPR) painted anime cel-shading and subtle Grease Pencil outlines, mimicking a hand-painted 2.5D Japanese anime diorama with shallow 3D camera depth-of-field bokeh. NOT a flat 2D vector illustration or Western comic book — real 3D spatial depth, soft atmospheric bloom, and painted gouache textures mapped onto 3D geometry.

CAMERA & FRAMING:
Medium-wide vertical shot at low eye-level looking slightly down across a sunlit coastal beach toward the horizon. The ocean horizon sits halfway up the frame (50% height). The top 38% of the frame is filled with an overhanging lush green tree canopy drooping down from the upper left and upper right; the middle third shows the bright breezy sky, turquoise sea, sunlit beach, and a small seated character in center-midground; the bottom 28% is expansive golden beach sand melting smoothly into heavy, creamy out-of-focus foreground camera bokeh.

TREE & FOLIAGE (LEFT & TOP):
Along the far left edge of the frame stands a sturdy, gently curving 3D cel-shaded tree trunk with smooth warm taupe-tan painted bark, a bright creamy sunlit vertical highlight on its left face, a clean dark espresso-brown silhouette outline along its shaded right edge, zero harsh internal ink lines, and a gently flared base meeting the sand cleanly. Above, heavy brown branches spread diagonally across the upper edge supporting a dense, lush 3D cluster canopy made of hundreds of small, fine, overlapping painted tapered leaves hanging in natural drooping sprays. The foliage uses three crisp anime cel-shaded greens — deep cool forest pine underneath (#1a4f35), rich mid-emerald (#348244), and bright sunlit yellow-green highlights (#8ec442) — with delicate fine ink edges and subtle sky peeking through the gaps. Five small glossy lime-yellow round fruits with crisp white specular dots hang nestled inside the canopy, and one fallen lime-yellow fruit with a tiny vertical stem sits on the sunlit sand on the far lower-left.

SKY, OCEAN & SAND:
Soft bright pastel cerulean sky fading gently into luminous white haze near the horizon, painted with layered horizontal wispy anime cumulus cloud streaks. Beneath the sky lies a crisp, vibrant turquoise-aqua ocean band with a bright white shoreline foam line. Stretching from the ocean to the bottom edge is wide warm golden-tan beach sand textured with soft painterly horizontal brushstrokes, subtle cool dappled shadows, two tiny pebbles near the tree roots, and a few thin fallen green leaves scattered on the right. The bottom foreground sand has strong, smooth, dreamy camera out-of-focus blur.

CHARACTER (CENTER MIDGROUND, SMALLER SCALE):
Sitting relaxed on the sunlit sand near the center — leaving a clear sunlit gap between itself and the tree trunk on the left — is a small stylized 3D-rendered minimalist pill-bean stick character (~26% of frame height) with chunky dark charcoal-purple ink outlines (#2b232c).
- Head: A large, smooth, slightly irregular round bright-white 3D sphere-like head tilted slightly upward, shaded with a crisp soft cool-grey crescent shadow on the lower-right side, three tiny spiky ink hair tufts on the top-left edge, arched dark eyebrows, joyful closed '^ ^' curved happy eyes, soft light-pink oval cheek blushes, and a tiny happy curved smile.
- Torso: A compact, armless upright rounded pill/bean-shaped 3D body (no shirt sleeves, no separate pants legs) textured like a burnt-orange button-front shirt with cute flat cream-white and pale-blue five-petal flower motifs and cel-shaded down the right side, with a dark navy-blue bottom base.
- Limbs: Very thin, crisp angular matte-charcoal 3D rod-like stick arms and legs poking straight out of the bean body with crisp warm cream sunlit rim-highlights along their lit top edges. Both thin arms brace casually behind the character on the sand; the two thin legs extend forward to the right, bent slightly at the knees and casually crossed at the ankles, ending in flat minimalist dark shoes with thin golden-yellow soles.

CAPTION & LIGHTING:
Bright natural coastal midday sunlight from upper-left with gentle atmospheric glow and clean cel-shaded contact shadows. Crisp, clean, luminous palette — zero grunge, zero muddy shadows. Centered directly over the character's lower torso/lap is the single lowercase word "tree," in bold chunky white sans-serif typography with a thick black outline and subtle drop shadow. No UI icons, no overlays, no borders.
```

### B. Modular Lighting Mood Presets (Append One Per Beat)

1. **Sunlit Azure Daylight (Hook / Setup / Payoff):**
   ```text
   LIGHTING MOOD — SUNLIT DAYLIGHT: Soft luminous anime cerulean sky grading gently into bright white horizon haze with layered horizontal wispy anime cumulus clouds; bright warm sunlight (#fff4d8) from upper left; cool sky-blue shadows (#6892b8); emerald-to-chartreuse 3-tone foliage; sparkling turquoise water or warm sunlit sand/meadow ground; high-key cheerful clarity.
   ```

2. **Amber-Magenta Escalation (Mockery / Rising Stakes / Danger):**
   ```text
   LIGHTING MOOD — DRAMATIC SUNSET: Rich golden-amber horizon (#ff9e4a) blending into warm coral-magenta upper sky (#8f4f78); long dramatic raking shadows in deep violet-plum (#3d2948); strong warm orange rim lighting along character and prop silhouettes; rising tension.
   ```

3. **Indigo & Tungsten Pool (Night / Interior / Secret System):**
   ```text
   LIGHTING MOOD — TUNGSTEN NIGHT/INTERIOR: Deep slate-indigo ambient shadows (#1b2845) contrasted against warm glowing amber-gold pools of lamp or window light (#ffbe55); crisp light beams and soft volumetric glow; cool blue rim light separating silhouettes from dark backgrounds.
   ```

4. **Dark-Navy Blueprint Cutaway (Mechanism Reveal — Last Quarter):**
   ```text
   LIGHTING MOOD — TECHNICAL CUTAWAY: Clean architectural cross-section diorama floating against a deep midnight-navy studio gradient (#162842 to #223b5e); crisp luminous cyan (#68d8ff) and flame-gold (#f5be32) force arrows and minimal callout lines; bright rim-lit cutaway layers with unmistakable material contrast.
   ```

### C. Scene Prompt Template (Fill the Brackets)

```text
[PASTE VERIFIED MASTER STYLE PROMPT]
[PASTE ONE LIGHTING MOOD PRESET]
SCENE: [Specific historical or real-world location, time period, and physical action].
FOREGROUND (top/bottom framing): [Overhanging painted branches / beam / blurred ground edge with 1-2 small sharp fallen props].
MIDGROUND (sharp focus): [Factwist character(s) — armless pill-bean 3D torso, pose: sitting/leaning/crouching/gesturing, facial expression: happy ^ ^ arcs / shocked wide eyes / smug / determined, outfit color & pattern, interacting with hero mechanical prop].
BACKGROUND (soft atmospheric depth): [Distant horizon, sea/hills/buildings in softer desaturated atmospheric perspective].
IN-WORLD SIGNAGE (if any): [Crisp hand-painted wooden/enamel sign integrated naturally into the set, large legible bold lettering].
```

### D. Negative Prompt (What to Explicitly Avoid)

```text
Avoid: flat 2D Flash/SVG vector art, Western comic-book crosshatching, shirt sleeves or separate pants legs on characters, muddy sepia or beige wash, desaturated grey shadows, boxy untextured low-poly primitives, sphere-blob trees, stiff identical standing characters, flat unshaded pasted-on stickers, frozen sleepy half-lidded eyes on every character, cluttered busy backgrounds behind the character's head, photorealistic 3D humans, plastic CGI gloss, watermark, YouTube UI icons.
```

---

## 3. Three.js / Remotion Engine Translation (`engine/src/kit/`)

How this prompt maps directly into Factwist's procedural code pipeline:

| Aesthetic Layer | Engine Implementation |
|---|---|
| **Ink & `00_clean_base` stroke** | `INK = '#2b232c'` in `kit.js`; `STYLE.stroke = 'clean'` (`setStroke()`): `hullMat` extrudes an even thin inverted hull, `post.js` adds an even ~1 px depth silhouette gated off for bokeh and distant mist, `char.js` draws even polygon outlines with sunlit rim edges on ink-dark limbs. `setStroke('taper')` restores the `01_exact_beach_taper` sweep. |
| **3-Band Cel Ramp** | Lifted luminous ramp `[88, 88, 178, 178, 255, 255]` in `kit.js` so shaded faces keep vibrant color instead of turning muddy black. |
| **Sky & Mood Presets** | `LIGHT.DAY`, `LIGHT.SUNSET`, `LIGHT.NIGHT`, `LIGHT.BLUEPRINT` in `camera.js` + luminous anime azure-cyan `skyDome()` in `stage.jsx`. |
| **Painted Foliage & Terrain** | `canopyTree()`, `leafClusterTex()`, `foregroundCanopy()`, `sandTex()`, `meadowTex()`, `waterTex()` in `kit.js` — layered cel leaves instead of bare spheres. |
| **3D-Lit Characters** | Crescent cool shadow on head + vertical cel shadow on torso + sunlit limb rim + `eye: 'calm' \| 'happy' \| 'wide' \| 'stern' \| 'smug'` + `pattern: 'solid' \| 'floral' \| 'stripes'` + `sitPose()` in `char.js`. |
| **Foreground Bokeh** | `uMaxR = 15 * k` in `post.js` with stronger foreground CoC multiplier (`1.35×` for `d < uFocus`) so bottom-edge ground & top-edge leaves melt into creamy bokeh without muddying the background. |
| **Captions** | `Archivo Black`, `#ffffff` fill, `#2b232c` outline (`0.22×` size) + drop shadow, 1–3 words, **lower-center third** (`64%–70%` down). |
