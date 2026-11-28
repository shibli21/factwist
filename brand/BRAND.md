# Factwist brand kit: Glossy Toy

Name chosen 2026-11-23. Redrawn on 2026-11-26 in the **Glossy Toy** look the videos use (`docs/house-style.md`). The earlier Painted Cel art is in git history. Channel text to paste into YouTube is in `CHANNEL.md`.

- **Line:** True stories with a twist.
- **Mascot:** **Twist**, a Factwist stickman: off-white ball head with the near-black ink line, a knowing half-lidded smirk, dark hair with one golden fringe, deep-teal jacket, golden-orange tie, gold lapel pin and pocket square, holding up a lit bulb. He is the same 3D character the videos use, so he can appear in any of them (`TWIST` and `makeTwist()` in `engine/src/gym/brand.video.js`).
- **Wordmark:** `FACTWIST` in Poppins ExtraBold, cream with an ink outline. The middle `T`, shared by "fact" and "twist", is gold and tilted.
- **Look:** a glossy, physically lit toy world with no outlines; flat two-tone stickmen with an ink line; golden-hour light.

## Files

Every file below is written by one command, from the workspace root: `python brand/build.py` (about a minute). Change Twist in `brand.video.js`; change words and colours in `build.py`.

| File | Use | Size |
|---|---|---|
| `avatar-800.png` | Channel picture (circle-crop safe) | 800 x 800 |
| `watermark-150.png` | Video watermark: the avatar in an ink ring, transparent outside | 150 x 150 |
| `banner-2560x1440.png` | Channel banner; Twist, the name and the line sit inside the 1546 x 423 safe centre | 2560 x 1440 |
| `mascot-twist.png` | Twist, full figure, in a scene (not transparent) | 1080 x 1920 |
| `palette.png`, `brand-tokens.json` | Colours and type for people and code | |

Thumbnails are made per video by `engine/tools/thumbnail.mjs` (one template: the avatar badge and wordmark top-left, a hook of 2 to 4 words with one word in gold).

## Colours

| Name | Hex | Use |
|---|---|---|
| Ink | `#130c10` | The line on people, hats and held props; caption outline. Never on the world |
| Head | `#fef9e8` | Stickman heads (they take the colour of the scene light) |
| Twist Teal | `#1f8a88` | Twist's jacket |
| Twist Gold | `#f5be32` | Twist's fringe and pin, the tilted T, the key word on a thumbnail |
| Tie Orange | `#f59e2d` | Twist's tie |
| Hero Teal / Red / Green | `#1981a0` / `#c44140` / `#35873a` | Glossy hero paint |
| Brass / Steel | `#f2b24a` / `#c3c9cb` | Polished trim on every hero prop |
| Sky Lilac | `#b9b1bf` | Golden-hour sky and haze |
| Shade Violet | `#3b334c` | Ground in shadow |
| Pill Navy / Rim | `#141a33` / `#7fc4f0` | Pill labels |
| Cream | `#f6efe0` | Wordmark, paper, signs |

## Type

Poppins ExtraBold (SIL Open Font License; `engine/public/fonts/`): captions, pill labels, thumbnails, the wordmark.

## Not done

- The banner, picture and watermark were rendered again (current characters) and uploaded on 2026-11-29 to `@FactwistStories`.
- The mascot picture has a scene behind it. A cut-out with a transparent background would need a render pass the engine does not have.
