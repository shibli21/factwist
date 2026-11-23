import json, re, sys
from faster_whisper import WhisperModel
m = WhisperModel("base.en", device="cpu", compute_type="int8")
segs, _ = m.transcribe("audio/voiceover.wav", word_timestamps=True)
words = [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in s.words]
sents, cur = [], []
for w in words:
    cur.append(w)
    if re.search(r"[.!?]$", w["w"]):
        sents.append({"text": " ".join(x["w"] for x in cur), "start": cur[0]["s"], "end": cur[-1]["e"]}); cur = []
if cur: sents.append({"text": " ".join(x["w"] for x in cur), "start": cur[0]["s"], "end": cur[-1]["e"]})
json.dump({"sentences": sents, "words": words}, open("sentence_times.json", "w"), indent=1)
for s in sents: print(s["start"], s["end"], s["text"])
