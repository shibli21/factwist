"""Optional voice-relative levels for Quipwick cue sheets. See template-ricks/sounds.py."""
from pathlib import Path
import numpy as np
from mixlib import db


def loud_part(x, samples):
    """RMS of the loudest contiguous window, counting silence after very short clips."""
    if not len(x) or samples < 1:
        raise ValueError('Empty effect or invalid window')
    sums = np.cumsum(np.concatenate(([0.], np.square(x, dtype=np.float64))))
    power = sums[-1] if len(x) <= samples else np.max(sums[samples:] - sums[:-samples])
    if power <= 1e-12:
        raise ValueError('Silent effect')
    return np.sqrt(power / samples)


class Foley:
    def __init__(self, m):
        self.m = m
        self.sr = m.sr
        voice = m.load(m.dir / 'audio/voiceover.wav')[:len(m.buf)]
        self.ref = float(np.sqrt(np.mean(voice.astype(float)**2)))
        if not np.isfinite(self.ref) or self.ref <= 1e-7:
            raise ValueError('Check the narration level before setting relative gains')

    def music(self, path, levels, note='music'):
        """Reference the portion actually played, including loops. Call before effects."""
        clip = self.m.load(path)
        rms = np.sqrt(np.mean(np.resize(clip, len(self.m.buf)).astype(float)**2))
        if rms < 1e-8:
            raise ValueError('Silent score')
        offset = 20 * np.log10(self.ref / rms)
        self.m.music(path, [(t, g+offset) for t,g in levels], note=note)

    def hit(self, source, at, level, note, *, rate=1., align='onset', limit=.48, span=.08):
        """Level is loudest span in dB vs narration RMS. Supply a path or mono floats at m.sr.
        Choose onset for hits, start for designed envelopes or peak for a swell's apex.
        """
        is_file = isinstance(source, (str, Path))
        x = self.m.load(source) if is_file else np.asarray(source)
        if x.ndim != 1 or not np.isfinite(x).all() or rate <= 0 or not len(x):
            raise ValueError(f'Bad source or rate for {note}')
        if rate != 1:
            x = np.interp(np.arange(0, len(x), rate), np.arange(len(x)), x)
        peak = float(np.max(np.abs(x)))
        rms = loud_part(x, round(span*self.sr))
        gain = min(limit / peak, self.ref * float(db(level)) / rms)
        if align == 'onset':
            lead = int(np.argmax(np.abs(x) >= .22 * peak))
        elif align == 'peak':
            lead = int(np.argmax(np.abs(x)))
        elif align == 'start':
            lead = 0
        else:
            raise ValueError(align)
        start = round(at*self.sr) - lead
        lo, hi = max(0, start), min(len(self.m.buf), start+len(x))
        if hi <= lo:
            raise ValueError(f'Cue outside video at {at} for {note}')
        data = x[lo-start:hi-start] * gain
        if start < 0:
            n = min(len(data), round(self.sr*.002))
            data[:n] *= np.linspace(0,1,n)
        if hi == len(self.m.buf):
            n = min(len(data), round(self.sr*.012))
            data[-n:] *= np.linspace(1,0,n)
        self.m.buf[lo:hi] += data
        name = Path(source).name if is_file else 'synth'
        self.m.log.append((lo/self.sr, name, float(20*np.log10(gain)),
                           f'{note} (cue {at:.3f}s, rate {rate:g}, target {level:g} dB vs voice)'))
