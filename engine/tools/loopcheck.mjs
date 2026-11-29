// Check a looping video's seam: does the end lead straight back into the start when the Short replays?
//   node tools/loopcheck.mjs 043-fining-late-parents            (run from engine/; timing.json needs "loop": true)
//   node tools/loopcheck.mjs 043-fining-late-parents --no-render (compare stills already in out/stills/)
// 1. Picture: renders frame 0 and the last frame and compares them. The last frame should be one step before frame 0
//    (the closing shot from loopBack() in flight.js), so they differ only by one frame of motion.
// 2. Voice: the speech starts by 0.15 s and stops within 0.2 s of the end (measured on audio/voiceover.wav).
// Prints PASS or FAIL per check; exits 1 on any FAIL.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ENGINE, videoInfo } from './common.mjs';

export const LIMITS = { mean: 3.0, off: 0.02, head: 0.15, tail: 0.2 };

// The voice half of the check, pure so it can be tested: words [{s, e}], video length in seconds.
export function voiceSeam(words, length, limits = LIMITS) {
  const head = words[0].s, tail = length - words[words.length - 1].e;
  return { head, tail, ok: head <= limits.head && tail >= 0 && tail <= limits.tail };
}

if (import.meta.main ?? process.argv[1]?.endsWith('loopcheck.mjs')) {
  const [name, ...flags] = process.argv.slice(2);
  const v = videoInfo(name);
  if (!v.timing?.loop) console.warn(`warning: ${name}/timing.json has no "loop": true; checking the seam anyway`);
  const last = v.frames - 1, pad = (f) => `f${String(f).padStart(4, '0')}.png`;
  const stills = path.join(v.dir, 'out', 'stills');
  if (!flags.includes('--no-render')) {
    const r = spawnSync('node', [path.join(ENGINE, 'tools/stills.mjs'), name, '0', String(last)], { cwd: ENGINE, stdio: 'inherit' });
    if (r.status !== 0) process.exit(r.status ?? 1);
  }
  let failed = false;
  const py = spawnSync('python', [path.join(ENGINE, 'tools/imgdiff.py'), path.join(stills, pad(0)), path.join(stills, pad(last))], { encoding: 'utf8' });
  const m = /mean ([\d.]+), ([\d.]+)% pixels off/.exec(py.stdout || '');
  if (!m) { console.log(`FAIL picture: could not compare (${(py.stderr || py.stdout).trim()})`); failed = true; }
  else {
    const mean = Number(m[1]), off = Number(m[2]) / 100, ok = mean < LIMITS.mean && off < LIMITS.off;
    failed ||= !ok;
    console.log(`${ok ? 'PASS' : 'FAIL'} picture: frame 0 vs frame ${last}: mean difference ${mean.toFixed(2)} (under ${LIMITS.mean}), ` +
      `${(off * 100).toFixed(2)}% pixels far off (under ${LIMITS.off * 100}%)`);
  }
  // the voice: measured on the narration's sound (transcriber word times run early at the end), else sentence_times.json
  const wav = path.join(v.dir, 'audio', 'voiceover.wav'), stf = path.join(v.dir, 'sentence_times.json');
  let words = null;
  if (fs.existsSync(wav)) {
    const e = spawnSync('python', [path.join(ENGINE, 'tools/speechedges.py'), wav], { encoding: 'utf8' });
    const [a, b] = (e.stdout || '').trim().split(/\s+/).map(Number);
    if (Number.isFinite(a) && Number.isFinite(b)) words = [{ s: a, e: b }];
  }
  if (!words && fs.existsSync(stf)) words = JSON.parse(fs.readFileSync(stf, 'utf8')).words;
  if (!words) { console.log('FAIL voice: no audio/voiceover.wav or sentence_times.json (run narrate.py)'); failed = true; }
  else {
    const vs = voiceSeam(words, v.frames / v.fps);
    failed ||= !vs.ok;
    console.log(`${vs.ok ? 'PASS' : 'FAIL'} voice: speech starts at ${vs.head.toFixed(2)} s (by ${LIMITS.head}), ` +
      `ends ${vs.tail.toFixed(2)} s before the end (0 to ${LIMITS.tail})`);
  }
  console.log('Also: play out/final.mp4 on repeat (on a phone) and listen across the join; the music should not jump in level.');
  process.exit(failed ? 1 : 0);
}
