# 107 · The Pigeon That Beat the Internet 🐦

A two-stage race. The flight looks like a finish. Copying gives the line a second chance. Hold the number until the check and play the last line on a bird who has already gone to lunch.

| Take | Camera and action | Sound |
| --- | --- | --- |
| 1 · 0–6.04 s | Mouse button to the matching card at Winston's ankle, up with his wings | Click, snap, flutter |
| 2 · 6.04–14.95 s | Track the queue at the Howick desk up to the employee's joke | Fan, tick, sleeve |
| 3 · 14.95–18.23 s | Find the chosen bird, close on his proud face | Two-note coo |
| 4 · 18.23–23.42 s | Follow the card to its band, then follow Winston through the window | Lock, send, first strokes |
| 5 · 23.42–27.18 s | Bank through mist and rain over the hills | Wind, wings, rain |
| 6 · 27.18–30.49 s | Back to the stationary computer, creep along its bar | Fan, clock |
| 7 · 30.49–34.87 s | Touch down at the Hillcrest desk, celebrate too soon | Brake, claws, short music accent |
| 8 · 34.87–43.17 s | Follow the card into the reader and see the copy finish | Release, slot, copy chime |
| 9 · 43.17–54 s | Go with the worker to the other screen. Push to 4%, pull back to the seeds | Steps, score drops, one beep, crunch, coo |

The simultaneous opening beats a date-led opening and a question about the winner because the two deliveries are visible immediately. The reaction, mouse, office layout, seed snack and elapsed-time displays are dramatised. No implication about typical internet speeds today.

[South African reporting](https://iol.co.za/news/south-africa/2009-09-09-winston-the-pigeon-wings-it/) gives the employee's remark, choice from a local owner's birds, weather, flight and total. Purchase unconfirmed so use “picked”. [Reuters](https://iol.co.za/technology/2009-09-10-pigeon-transfers-data-faster-than-telkom/) gives 80 km (about 50 miles), 4 GB and 4% after 2:06:57 on 9 September 2009. Some reports give 60 miles or different MB totals. Use the contemporary approximate percentage and omit exact byte counts.

## Rebuilding 107

The selected offline Kokoro recording and its settings are in audio/voiceover.raw.wav and audio/voiceover.preset.json. The engine reads the saved take before contacting a service. Keep those files together. The shared fallback preset name in style.json is only for the engine’s preset lookup. To recreate the original offline recording, run python videos/107-pigeon-beats-internet/local_voice.py from the workspace root with the existing local model, then run python engine/tools/narrate.py 107-pigeon-beats-internet --wpm 0. Check timing before any rerender.

Run bun tools/render.mjs 107-pigeon-beats-internet from engine with FACTWIST_MB=5 and FACTWIST_BITRATE=20000000. The cover has a separate 3D composition. From engine use bun tools/gpurender.mjs 107-pigeon-beats-internet/cover --pages 1 --mb 1 --from 12 --to 12 --png --out ../videos/107-pigeon-beats-internet/out/.build/cover.mp4 and then node ../videos/107-pigeon-beats-internet/cover/badge.mjs.
