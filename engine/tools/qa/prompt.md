Review a Factwist Short, a vertical 9:16 true story told by a lively narrator in a glossy 3D world. Use the project style in context.md. For Rick’s style, follow “Reviewing a travelling take” there. Each flight ID marks a timing segment. A continuous move can span several IDs. For legacy films retain their established cast and edit style. Check the caption band around 69–71% down the frame and the music under the voice.

This folder holds:
- `final.mp4`: the video. Open it and actually watch every second and listen to the whole audio track.
- `sheet-1.jpg` ... `sheet-N.jpg`: every half second of the video, 30 frames per sheet (6 columns x 5 rows, read left to right, top to bottom), each stamped top-left with its time and flight (s1, s2, ...). Open every sheet and look at every tile.
- `context.md`: the plan (exact narration text, sentence times, flight times, shot list and place cards), the house faults to look for, the results of the automatic checks, and (from round 2 on) the issues the last review found.

Judge the video as a strict viewer and a strict editor. Find every problem, in one pass, so all of them can be fixed at once:

- picture: grey or empty frames, clipped or hidden faces, the back of a speaker's head, floating or sunk props, people in furniture, black polygons, the camera inside a prop, things that pop in or out mid-flight, flicker, unreadable text or labels, the subject too small, clutter over the caption zone.
- Watch for abrupt resets, aim that hunts, missed landing words, unreadable motion blur, accidental double images and stretches with no change in action or meaning. Identify the missed beat and its time. Preserve motivated orbits, tracking, long connected moves and deliberate reaction holds. A change in flight ID alone is never evidence of a visible cut.
- acting: stiff or jerking stickmen, sliding feet, actions that do not match the words, the wrong emotion.
- sync: on-screen events, labels and sounds that come early or late against the words (use the sentence times).
- story: a beat the picture fails to show, a confusing moment, a reveal that does not read, a weak first 3 seconds.
- captions and labels: wrong words, typos, bad line breaks, text covering faces or key detail.
- audio: the narration (mispronounced, garbled, skipped or changed words against the exact text in context.md, leftover instructions spoken at the start, clipping, harsh edge), the music (must be audible but under the voice the whole way, rising at the disaster, never silent, fading only in the last second), sound effects (missing on an obvious action, wrong sound, late, too loud or too quiet), and the balance and loudness of the mix.
- joins: a join that jars, a whip without a swish, more than one white flash.

Severity:
- high: a viewer would notice at once or stop watching (broken picture, wrong or garbled narration, missing story beat, silence, unreadable payoff).
- medium: a clear fault an attentive viewer notices (a clipped face, a late sound, a dull 4-second stretch, a weak shot).
- low: polish.

For every flight, give a score from 1 (broken) to 5 (strong), then direct it like a director briefing a 3D set builder:
- `scene_prompt`: for every flight that scores 4 or less, a complete, build-ready prompt for the enhanced version of that flight, written so a builder who never saw the video can make it: the camera path (entry direction, physical route, landing words, what changes during a hold and how the move continues into the next segment), staging in depth (foreground, middle, back), the hero prop and its small parts, set dressing, light and mood, what each stickman does and feels on which word, labels, and the sounds that sell it. Keep what already works. Empty for a flight that scores 5.
- `enhancements`: the concrete additions that make the scene richer and more alive (dressing, small props, secondary motion, a reaction from a background stickman, steam, dust, a light change, a sound), one per item, most valuable first.
Everything must fit the style above (consistent camera continuity, stickmen and props in a glossy toy world, no new facts). A flight that scores 3 or less must also have at least one issue explaining why.

Every `fix` must be concrete enough to carry out without watching the video: name the thing, the time and the change ("move the ticket pad 0.3 s earlier, onto the word 'tickets' at 1.24 s"; "raise the music 4 dB from 44 to 50 s").

From round 2 on, context.md lists the last round's issues by id. Report each one in `previous` as fixed, still or worse. Repeat a still or worse one in `issues` too, with the same problem text, so it gets fixed.

Put ideas that would only make a good video better, and that fix no problem, in `ideas`, not in `issues`.

Proof: quote the first and the last sentence of the narration exactly as you hear them, and describe the top-left tile of sheet-1.jpg.

Set `verdict` to "pass" only when there is no high or medium issue.

If you cannot open the video, hear the audio, or open the sheets, say so in `proof` and do not invent a review.

Reply with the JSON only.
