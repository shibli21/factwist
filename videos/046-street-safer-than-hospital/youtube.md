# YouTube upload: 046-street-safer-than-hospital

Files: `out/final.mp4` (1080x1920, 30 fps, 63.70 s, burned-in captions, loops: the last frame leads into the first), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (42 characters)

Why the Street Was Safer Than the Hospital

## Description

Pregnant women in 1840s Vienna gave birth in the street rather than enter one maternity ward, and they were safer there. Can you work out why? 🤔

Vienna General Hospital had two maternity clinics. In the first, taught by doctors and medical students, about one mother in ten died of childbed fever (1841 to 1846). In the second, taught by midwives, fewer than one in twenty-five. In 1847 Ignaz Semmelweis saw his friend Jakob Kolletschka die of the same disease after a cut from a student's scalpel during a post-mortem. The students went from the dead to the mothers. From mid-May 1847 he made them wash in chlorinated lime: deaths fell from 18.3% in April to 1.2% in July, and in March 1848 not one mother died. He was mocked, and his post in Vienna was not renewed in 1849.

Based on real events. Dialogue and the scenes are dramatised; the green glow is a picture of the idea (Semmelweis knew nothing of germs and spoke of "cadaverous particles").

Sources: Ignaz Semmelweis, "Etiology, Concept and Prophylaxis of Childbed Fever" (1861), his yearly and monthly tables; Wikipedia, "Ignaz Semmelweis" and "Historical mortality rates of puerperal fever"; Medical Journal of Australia, "Ignaz Philipp Semmelweis (1818-1865): herald of hygienic medicine" (2018).

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

Voice: ElevenLabs (elevenlabs.io)

#shorts #riddle #truestory #history

## Tags

why the street was safer than the hospital, semmelweis, ignaz semmelweis, hand washing, childbed fever, puerperal fever, vienna general hospital, history of medicine, riddle, true story riddle, can you solve it, medical history, history facts, true story, animated history, science shorts, Factwist

## Thumbnail

- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel, so the option may be missing; then pick the frame named below in the frame selector.
- Text: SAFER IN THE / *STREET*? over the riddle stage (the gold question mark above the two dioramas). Made with `node tools/thumbnail.mjs 046-street-safer-than-hospital --frame 1305 --text "SAFER IN THE|*STREET*?"` (in `engine/`; looping version, 2026-11-30). Frame 20 (the mother on the cart) was tried: the text covered her.
- If custom thumbnails are missing, pick the frame at about 0:43.5 in the frame selector.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Visibility: not uploaded yet.
- Pinned comment: "Did you solve it before the answer? The numbers are Semmelweis's own tables: https://en.wikipedia.org/wiki/Historical_mortality_rates_of_puerperal_fever"

## Known faults (checked on still frames, a 12-frame contact sheet of the final file and motion strips of the walk and the post-mortem shot; nobody has watched it in motion at full length or listened to it)

- In the post-mortem shots the sheet-covered table fills the lower third of the frame; the people stand behind it, so they show from the chest up.
- The students walk away from the camera (backs) from "then walked" to "examine mothers"; their faces come back as they turn at the ward door.
- In the corridor the ward doors sit at the right edge of a narrow frame; the pills carry the numbers.
- The midwives' ward and the 1847 ward are the same room model (by design, two places in one file).
- **Voice:** ElevenLabs "Factwist Storyteller Bright 2" (preset `el_bright2`), a re-design of 041's Bright in the free ElevenLabs account (the original lives only in the paid account). It sounds close to 041 but not identical (median pitch 176 Hz against 203 Hz). The free plan has no commercial licence: the description carries "Voice: ElevenLabs" for that; before monetising, re-narrate in the paid account with `el_bright` (or upgrade this account).
- The Bright 2 take came back at 209 wpm (kept as generated); wordcheck 99.5%, and a medium.en re-transcription confirmed "scrub", "Doctors" and "One professor scoffed". Not checked by ear.
- Open after QA round 3 (`qa/report.md`): the tap grazes the surgeon's lower lip for about half a second as the today shot opens; in the corridor the walking pair overlap at 9 to 11.5 s, the WARD 1 sign is clipped at the right edge and the two pills touch at 14 to 16 s.
- The mix is normalised to -14 LUFS by `mix.py`; nobody has listened to it.
