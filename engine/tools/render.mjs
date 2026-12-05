// Render a video: its picture with the captions drawn in, then its sound attached.
//   node tools/render.mjs 005-missing-bullet-holes        (run from engine/)
// 1. tools/captions.py writes out/captions.en.srt (for upload) and out/.build/captions.json (what to draw, and when).
// 2. tools/gpurender.mjs draws the frames with three.js on WebGPU, draws each frame's caption into it on the card, and
//    encodes it on the card (WebCodecs H.264, 20 Mbit/s): out/.build/captioned.mp4. Encoded once; no processor re-encode.
// 3. tools/mix.py runs the video's sounds.py and writes out/final.mp4 (the picture is copied, not re-encoded).
// FACTWIST_PAGES pages side by side (default 2: three filled the card's 6 GB), FACTWIST_MB motion-blur moments at most (8),
// FACTWIST_BITRATE bits a second (20e6). There is no WebGL path (2026-11-28). out/.build/ can be deleted once final.mp4 is checked.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ENGINE, videoInfo, gpuLock } from './common.mjs';

const v = videoInfo(process.argv[2]);
// the checks that need no render come first: a staging bug costs seconds here and minutes in a render
if (!process.argv.includes('--no-preflight') && !process.env.FACTWIST_NO_PREFLIGHT) {
  const { preflight } = await import('./preflight.mjs');
  if (!preflight(v.name, { quiet: true })) { console.error('render: preflight found problems (above); fix them, or pass --no-preflight'); process.exit(1); }
}
await gpuLock(`render ${v.name}`);
const build = path.join(v.dir, 'out', '.build'), picture = path.join(build, 'captioned.mp4'), caps = path.join(build, 'captions.json');
fs.mkdirSync(build, { recursive: true });
fs.rmSync(caps, { force: true });
const t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(1);
if (fs.existsSync(path.join(v.dir, 'sentence_times.json'))) execFileSync('python', [path.join(ENGINE, 'tools', 'captions.py'), v.name], { stdio: 'inherit' });
const pages = process.env.FACTWIST_PAGES || '2', mb = process.env.FACTWIST_MB || '8', bitrate = process.env.FACTWIST_BITRATE || '20e6';
execFileSync('bun', [path.join(ENGINE, 'tools', 'gpurender.mjs'), v.name, '--pages', pages, '--mb', mb, '--bitrate', bitrate, '--out', picture,
  ...(fs.existsSync(caps) ? ['--captions', caps] : [])], { stdio: 'inherit', cwd: ENGINE });
console.log(`picture done at ${secs()} s`);
if (fs.existsSync(path.join(v.dir, 'sounds.py'))) execFileSync('python', [path.join(ENGINE, 'tools', 'mix.py'), v.name], { stdio: 'inherit' });
else console.log('No sounds.py: picture only, at', picture);
console.log(`render ${v.name}: ${secs()} s in all`);
