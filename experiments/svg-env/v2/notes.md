# Version 2: rebuilt to match the user's SVG (2026-12-02)

- Source: `../station.svg` (rasterised with headless Chrome to `../station-svg.png`). Scene: `station.js`, gym scene `gym-svg-station-v2`. Render: `station-v2.png`. Side by side: `../compare-v2.jpg`; all four: `../compare-all.jpg` (picture, v1, SVG, v2).
- `bboxes.txt`: the screen box of every named SVG group (measured in Chrome, `measure.html`).

## What the SVG gave
- A named list of objects with their designs: hipped booth roof with a sign band, steep (about 50 degree) station roof, curled eave brackets, a hooded clock, a narrow track, white posts between platform and track, three short iron lamps, a litter bin, a lone chair, a small trolley, a square-framed water tower. All of these were built from it.
- Measured proportions: door 1.34x the visitor's height, a nearly square front, tank about 0.75 as tall as wide.
- Placement: under our camera, each group's bottom edge cast onto the platform or the ground (`../tools/place_by_screen.py`) put the lamps, bin, benches, chair, visitor, cart, trolley, fence, posts, bushes and rocks where the SVG draws them, without trial and error. It also gave the scale: the camera had to zoom in 1.3x before the visitor came out 1.75 m tall.

## What it could not give
- A true 3D layout. Fitting one real camera to the drawing (`../tools/fit_camera.py`) failed: free, it ran off to infinity (an almost flat map view); with sensible limits it missed by 14 px on average and pinned its limits. The track is drawn nearly flat while the buildings are in perspective, the track is not parallel to the platform, and the building and booth face the viewer more than the track allows. v2 keeps the track and platform parallel and turns the building 17 degrees and the booth 26 degrees toward the viewer as a compromise.
- Depth of buildings (the gable end is foreshortened), back sides, and anything hidden.

## Left as it is
- Sky paler than the SVG's, no clouds in frame, the far hills still larger; the track sits a little higher and further right at the bottom than drawn; the booth is cut at the left edge.
