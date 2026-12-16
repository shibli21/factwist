"""Inspect a trusted Quipwick cue sheet without replacing the film or its mix-log.
Cue sheets run as in mix.py and can regenerate their own local effect assets.
"""
import argparse
import json
from pathlib import Path

import numpy as np

from mix import ROOT, cue_scope
from mixlib import Timeline, write_wav


def rms_db(x):
    return float(10 * np.log10(max(1e-12, np.mean(np.square(x, dtype=np.float64)))))


def blocks(x, sr, ms=80):
    n = round(sr * ms / 1000)
    a = np.pad(x, (0, (-len(x)) % n)).reshape(-1, n)
    return 10 * np.log10(np.maximum(1e-12, np.mean(np.square(a, dtype=np.float64), axis=1)))


def measure(voice, music, effects, sr, events=None):
    """Mean levels and nonoverlapping 80 ms windows referenced to the complete narration."""
    ref = rms_db(voice)
    out = dict(voice_dbfs=round(ref, 2), music_vs_voice=round(rms_db(music)-ref, 2),
               fx_vs_voice=round(rms_db(effects)-ref, 2))
    peaks = blocks(effects, sr) - ref
    out['fx_p95_vs_voice'], out['fx_p99_vs_voice'] = np.percentile(peaks, [95, 99]).round(2).tolist()
    out['fx_loudest_vs_voice'] = round(float(peaks.max()), 2)
    out['fx_loudest_s'] = round(float(peaks.argmax()) * .08, 2)
    out['events'] = {}
    for name, t in (events or {}).items():
        # A nearby transient can belong to another event. Confirm the actual sound by ear.
        center = round(sr*t)
        lo, hi = max(0, center-round(.08*sr)), min(len(effects), center+round(.16*sr))
        if hi <= lo:
            raise ValueError(f'Event {name} outside the timeline at {t}')
        out['events'][name] = dict(s=round(t, 3), **{k: round(rms_db(v[lo:hi])-ref, 2)
            for k, v in [('voice',voice), ('music',music), ('effects',effects)]})
    return out


def inspect(vdir, preview=False):
    scope = cue_scope(vdir)
    m = scope['m']
    # Mirror music into a second bus. Subtract it from the engine mix before voice and limiting.
    score = Timeline(m.length, m.load, m.sr)
    original = m.music
    def music(*args, **kwargs):
        original(*args, **kwargs)
        score.music(*args, **kwargs)
    m.music = music
    sheet = vdir / 'sounds.py'
    exec(compile(sheet.read_text(encoding='utf-8-sig'), str(sheet), 'exec'),
         {'__name__':'cues', '__file__':str(sheet), **scope})
    voice = m.load(vdir / 'audio/voiceover.wav')
    voice = np.pad(voice, (0, max(0, len(m.buf)-len(voice))))[:len(m.buf)]
    effects = m.buf - score.buf
    result = measure(voice, score.buf, effects, m.sr, scope['W'])
    result['pre_limit_peak'] = round(float(np.max(np.abs(m.buf+voice))), 4)
    if preview:
        build = vdir / 'out/.build'
        build.mkdir(exist_ok=True, parents=True)
        for name, data in [('fx',effects), ('music',score.buf), ('mix',m.buf+voice)]:
            write_wav(build / f'check-{name}.wav', data / max(1, float(np.max(np.abs(data)))), m.sr)
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video')
    parser.add_argument('--preview', action='store_true', help='Write dry FX, music and full previews to out/.build')
    parser.add_argument('--out', type=Path, help='Write metrics to a JSON file')
    args = parser.parse_args()
    result = inspect(ROOT / 'videos' / args.video, args.preview)
    if args.out:
        if args.out.suffix.lower() != '.json':
            parser.error('Use a JSON report path')
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(json.dumps(result, indent=2)+'\n', encoding='utf-8')
    print(json.dumps({k:v for k,v in result.items() if k!='events'},indent=2))
