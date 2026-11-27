// Render a video's picture, burn in its captions, then build its sound and attach it.
//   node tools/render.mjs 005-missing-bullet-holes        (run from engine/)
// Writes out/.build/silent.mp4 (the bare render), out/.build/captioned.mp4 (tools/captions.py) and out/final.mp4
// (tools/mix.py runs the video's sounds.py). out/.build/ can be deleted once final.mp4 is checked.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ENGINE, videoInfo, remotion } from './common.mjs';

const v = videoInfo(process.argv[2]);
const silent = path.join(v.dir, 'out', '.build', 'silent.mp4');
// FACTWIST_CHUNK=N renders N frames at a time, each with a fresh browser, and joins the pieces without re-encoding: for
// when this PC is short of memory (Chrome "ran out of memory" partway through 027 on 2026-11-27 with other sessions open)
const CHUNK = Number(process.env.FACTWIST_CHUNK || 0);
if (CHUNK > 0) {
  const parts = [], list = path.join(v.dir, 'out', '.build', 'parts.txt');
  for (let a = 0; a < v.frames; a += CHUNK) {
    const b = Math.min(v.frames, a + CHUNK) - 1, part = path.join(v.dir, 'out', '.build', `part-${String(a).padStart(5, '0')}.mp4`);
    if (!fs.existsSync(part)) remotion('render', v.id, part, { extra: ['--jpeg-quality=92', '--crf=17', `--frames=${a}-${b}`] }); // (a piece already made is kept: a retry resumes)
    parts.push(part);
  }
  fs.writeFileSync(list, parts.map((f) => `file '${f.split(path.sep).join('/')}'`).join('\n') + '\n');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent], { stdio: 'inherit' });
  for (const f of [...parts, list]) fs.rmSync(f, { force: true });
} else remotion('render', v.id, silent, { extra: ['--jpeg-quality=92', '--crf=17'] });
if (fs.existsSync(path.join(v.dir, 'sentence_times.json'))) execFileSync('python', [path.join(ENGINE, 'tools', 'captions.py'), v.name], { stdio: 'inherit' });
if (fs.existsSync(path.join(v.dir, 'sounds.py'))) execFileSync('python', [path.join(ENGINE, 'tools', 'mix.py'), v.name], { stdio: 'inherit' });
else console.log('No sounds.py: picture only, at', silent);
