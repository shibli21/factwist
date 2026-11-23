# Factwist house style: Storybook Diorama

The fixed look of every Factwist video. It came from the `animated-3d-story-video` skill (whose own file now points here) and the prompt guide in `docs/3d-animation-prompt-guide.md`. The pipeline that uses it is in `CLAUDE.md`. Brand colours and the mascot are in `brand/BRAND.md`.

In one line: every location is a real 3D world of painted flat-colour models with ink outlines, flat 2D cartoon people stand inside it, and the camera always moves. It is all code (Remotion and three.js); no image or model files.

## Art style (fixed)
- One ink colour for every outline: #351f22.
- Models built in code with real depth: extruded walls with window reveals and sills, door panels, awnings, cornices, chimneys, threaded jackscrews, timber crib stacks, brick vaults. Textures are painted flat colours with wear (stains, chips, scratches) drawn on a canvas. Outline = inverted hull plus edge lines.
- Toon shading with a 3-band gradient. One warm key light from the upper left with shadows, a hemisphere fill, a light vignette, fog colour per location.
- Depth: blurred foreground object near the lens, sharp midground with characters, softly blurred background (depth-of-field pass focused at the look-at distance).
- Labels live inside the world (painted signs, a banner on two poles, names on crates, a map title, a desk nameplate). Never floating pills or captions.
- No flat sky or ground strips, no side-on cardboard buildings.
- Cuts: a 0.4 s dip to cream at location changes; continuous camera moves where one shot flows into the next.

## Characters (2D flat people in the 3D world)
- Built in code from flat shapes: large round pale head, calm half-lidded eyes, tiny smile, hair fringe, white collar, tie, small pear-shaped two-tone torso with a pocket patch, thin tapered stick limbs, dark disc hands. Hand-drawn ink band with varying, slightly wobbly thickness around every shape.
- Variants by palette, hat (top hat, bowler, cap, none) and glasses only. Never redesign the base character.
- Flat shading. Idle bob and nod, arm sway. Turn toward the camera with limited yaw (clamp about 0.7 rad) so they are never edge-on. Soft contact-shadow blob on the ground.
- Size: body 40-60% of frame height in medium shots, 70%+ in close shots. Three people side by side need the camera about 4 m away.

## 3D worlds
- Put every location in one scene at different x offsets (for example 0, 40, 80, 120, 200, 300, 400) so the camera can travel and light can switch per location.
- Build shared helpers once: facade (extruded wall with window and door openings and an interior backdrop), liftable building (facade + needle beams + jackscrews + timber stacks + a brick foundation under it), lamp post, barrel, plank sidewalk, mud ground, brick tunnel, room.
- Procedural models only: no downloaded models or images.
- A door opening must be a notch in the outline, not a hole touching the bottom edge, or triangulation breaks.
- The shared helpers already exist in `engine/src/kit/` (`kit.js` models and textures, `char.js` people, `camera.js` paths and the time warp, `post.js` ink and blur, `stage.jsx` light and sky). Use them; add a new helper to the kit when a second video would want it.

## Camera plan and animation
- Write `camera_plan.md` in the video's folder: per shot, the time, location, camera path (start -> end), speed, foreground / midground / background objects and in-world labels.
- Rules: net travel in every shot; about 10% of frame width per second on average (25-40% travel or push per shot); mix of push (about half), crane (a third), sideways track (a fifth); carry the camera from one subject to the next inside a location; dissolve between locations.
- Geometry for an 80 degree vertical field of view at 9:16: frame width at the subject = 0.93 x distance, frame height = 1.68 x distance.
- Sync to the words: for each camera key set a beat time from the sentence timing (word positions by proportion) so the camera reaches each subject as it is named. Smooth with a monotone cubic time warp, zero speed at first and last key (ease in, ease out), no straight-line blending, almost no wobble:
```js
function warpU(T, t) { // T = beat times per path key; returns path position 0..1
  const n = T.length; if (t <= T[0]) return 0; if (t >= T[n-1]) return 1;
  const sec = []; for (let i = 0; i < n-1; i++) sec.push((1/(n-1)) / (T[i+1]-T[i]));
  const m = [0]; for (let i = 1; i < n-1; i++) m.push(2*sec[i-1]*sec[i]/(sec[i-1]+sec[i])); m.push(0);
  let i = 0; while (t > T[i+1]) i++;
  const h = T[i+1]-T[i], x = (t-T[i])/h, x2 = x*x, x3 = x2*x;
  return (2*x3-3*x2+1)*(i/(n-1)) + (x3-2*x2+x)*h*m[i] + (-2*x3+3*x2)*((i+1)/(n-1)) + (x3-x2)*h*m[i+1];
}
```
- Tie on-screen events to words: a label appears on its number word, a street rises on "raised", water pools on "couldn't drain", an arrow is drawn on "go up".
- Keep the camera clear of characters and props; end every move at rest.
- Drive all animation from the frame number (`useCurrentFrame`), never wall-clock time. Render the 3D scene in a `ThreeCanvas`, with the post-processing composer in a `useFrame` at priority 1.

## Realism (from the prompt guide, step 3.9)

- The main event is shown step by step with physical cause and effect: small steps, a growing shudder, dust, debris, a splash.
- People have weight: walk cycles with planted feet, weight shifts, breathing, blinks, head turns, gestures that match the words, and reactions to what happens.
- Secondary motion: flags, cloth, ropes, water ripples, dust in the light.
- Light follows the story: warm and bright for the setup, cooler and bluer at the "You see" pivot, warm again for the ending.
- Background people react, so the world feels alive.

## What goes wrong, and the fix

| What you see | Fix |
|---|---|
| Everything is made of boxes | Rebuild the prop as a real model with its parts; add window reveals, sills, trim |
| A person looks pasted on | Soft contact shadow under the feet, hair and clothing detail, matching outline weight |
| A label, face or name is hidden | Move the object out of the camera's line of sight; never shrink the label |
| A person is cut by the frame edge or edge-on | Move the camera or the person; keep the turn-to-camera clamp |
| Black polygons, empty openings, camera inside a wall | Fix the geometry or the camera key; never ship it |
| Workers or crowds too small after a crane move | End the move lower or closer; a body should stay above about 15% of frame height |
| The last sign is smaller than an earlier one | End the final push on the sign, at least a third of frame width, for the last 2 seconds |
| A splash or hit is hidden by the dip to cream | Start the dip at least 0.6 s after the event |
| Numbers pass but it still looks wrong | Trust your eyes on the contact sheet |
