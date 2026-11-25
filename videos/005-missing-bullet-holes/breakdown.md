### 1) TITLE-TOPIC
**"The Bullet Holes That Weren't There"**: Abraham Wald's 1943 survivorship-bias analysis: hits on returning planes show where a plane can be hit and survive; the danger is where hits are missing.

Script version 2 (rewrite of 2026-11-26), in `voiceover.v2.txt`. The words in `voiceover.txt` stay as they are, because they match the finished `out/final.mp4`. This plan is for a remake in the current look.

### 2) VISUAL STYLE
- **Medium**: Glossy Toy 3D world (physically lit, no outlines) with flat two-tone stickmen in near-black ink, per `docs/house-style.md`.
- Glossy Toy: an airfield of returning four-engine bombers dotted with patches, a New York office of desks and data sheets, an x-ray plane for the reveal.
- Palette: olive drab, sky blue, warm desk lamps, red hit markers.
- Camera: a flight down the line of parked bombers; in the reveal the empty runway where the missing planes should be.
- Labels: `1943`, `TOO HEAVY`, `ARMOUR HERE?`, `WALD'S EXAMPLE`, `1 IN 20`, `4 IN 10`.
- **Captions Style**: Poppins ExtraBold, sentence case, 1 to 2 words, white with a black outline, 69% down.
- **Seconds Per Shot**: one continuous flight per place, a new beat in view every 1.5 to 4 s, joins only between places (7 beats).

### 3) AUDIO
- **Narrator**: the channel's Fenrir style (preset `fenrir` in `engine/tools/voices.json`): Gemini Fenrir, fast and playful, raised one semitone, every pause cut to 0.06 s; about 215 to 220 wpm.
- **Character Voices**: none; the narrator speaks the dramatised lines.
- **Music**: `music/bgm-decisions.mp3` suspense bed from the first second, about -24 dB, rising to about -17 at the disaster beat, back to -24 under the reveal.
- **SFX**: Propeller drone landing, rivet taps, typewriters, a pencil scratch, wind over an empty runway, a deep hit on the twist.

### 4) HOOK
- **First 5s Spoken**: *"He counted the bullet holes on warplanes, and said the danger was where the holes..."*
- **Formula**: the baffling act; "You see," opens the setup.

### 5) BEATS
- **0:00–0:06 (Hook)**: *"He counted the bullet holes on warplanes, and said the danger was where the holes were missing."*
- **0:06–0:22 (Setup and stakes)**: *"You see, in 1943, America was losing planes to enemy fire. Armour could save them, but it was too heavy to put everywhere. So the military studied the planes that came back, and wanted to armour the parts with the most holes. It seemed obvious. Cover the places where the bullets land."*
- **0:22–0:35 (Mockery)**: *"The problem reached Abraham Wald, a mathematician in New York who had fled Nazi Austria. Officially he was an enemy alien, banned from secret papers. Colleagues joked that every page he wrote should be snatched away from him."*
- **0:35–0:42 (Escalation)**: *"But Wald noticed what the count left out. Every plane on it had made it home. So where were the ones that didn't?"*
- **0:42–0:56 (Twist)**: *"Here is the catch. Bullets don't aim. They hit every part of a plane about equally. So for their size, the engines should have had just as many holes. The planes hit there were missing from the count. They never came back."*
- **0:56–1:05 (Mechanism reveal)**: *"In his worked example, one hit on the body brought a plane down about one time in twenty. One hit on an engine, nearly four times in ten."*
- **1:05–1:11 (Last line)**: *"The holes didn't show where planes were weak. They showed where a plane could be hit, and still come home."*

### 6) ENDING
- **Last Line**: *"The holes didn't show where planes were weak. They showed where a plane could be hit, and still come home."*
- **Type**: Inversion of the obvious reading, landing on the survivors. No call to action, no outro.

### 7) LENGTH & PACING
- **Length**: about 61 seconds (estimated at 218 wpm, the Fenrir style's pace, plus 0.5 s). The beat times above were estimated at 185 wpm and will come out about 15% earlier.
- **Pacing**: 220 spoken words (about 218 words per minute in the Fenrir style).

### 8) WHY IT HOLDS ATTENTION
1. **The obvious answer is given first** so the viewer believes it, then loses it.
2. **The question "where are the ones that didn't?"** is the turning point in one line.
3. **Two numbers only** in the reveal, both said as odds a viewer can hear.

### 9) FACT NOTES FOR VERSION 2
Every fact comes from the fact map in `script.md`. What is new, changed or dramatised:

- "fled Nazi Austria": he lost his post in Austria as a Jew after the 1938 takeover and was at Columbia by September 1938.
- No confrontation with officers is invented; the doubters are the obvious logic and the colleagues' real joke (Hotelling).
- "for their size" keeps the claim to hits per area: engines had 39 of 202 hits in the example, few for their share of the plane.
- "They never came back" is Wald's inference, not a count of lost planes.
- "worked example": the 1-in-20 and 4-in-10 are .05 and .39 from a hypothetical example, not combat records.

### 10) FULL SCRIPT (version 2)
He counted the bullet holes on warplanes, and said the danger was where the holes were missing. You see, in 1943, America was losing planes to enemy fire. Armour could save them, but it was too heavy to put everywhere. So the military studied the planes that came back, and wanted to armour the parts with the most holes. It seemed obvious. Cover the places where the bullets land. The problem reached Abraham Wald, a mathematician in New York who had fled Nazi Austria. Officially he was an enemy alien, banned from secret papers. Colleagues joked that every page he wrote should be snatched away from him. But Wald noticed what the count left out. Every plane on it had made it home. So where were the ones that didn't? Here is the catch. Bullets don't aim. They hit every part of a plane about equally. So for their size, the engines should have had just as many holes. The planes hit there were missing from the count. They never came back. In his worked example, one hit on the body brought a plane down about one time in twenty. One hit on an engine, nearly four times in ten. The holes didn't show where planes were weak. They showed where a plane could be hit, and still come home.
