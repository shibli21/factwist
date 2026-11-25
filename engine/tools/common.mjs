// Shared by the tools: what a video is (its manifest), how Remotion is run on this PC, and contact sheets.
//   videoInfo('005-missing-bullet-holes') -> { name, dir, id, look, width, height, fps, frames, timing }
//   remotion('render' | 'still', id, out, { frame, scale, extra })   bunx remotion with this PC's flags
//   contactSheet(files, out, { cols, w, h })                          tiles frames into one jpg with ffmpeg
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT = path.resolve(ENGINE, '..');
export const SIZES = { toy: [1080, 1920], painted: [720, 1280] };

// The composition id is the folder name without its number (src/index.jsx registers it that way).
export const idOf = (name) => name.replace(/^\d{3}-/, '');
// The look is the one thing read from video.js: `look: 'toy'` or `look: 'painted'` (Painted Cel if left out).
export const lookOf = (source) => /look:\s*['"]toy['"]/.test(source) ? 'toy' : 'painted';

export function videoInfo(name) {
  if (!name) throw new Error('Give a video folder name, e.g. 005-missing-bullet-holes');
  const dir = path.join(ROOT, 'videos', name);
  const file = path.join(dir, 'video.js');
  if (!fs.existsSync(file)) throw new Error(`No video.js in ${dir}`);
  const look = lookOf(fs.readFileSync(file, 'utf8'));
  const tf = path.join(dir, 'timing.json');
  const timing = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf, 'utf8')) : null;
  fs.mkdirSync(path.join(dir, 'out', '.build'), { recursive: true });
  const [width, height] = SIZES[look];
  return { name, dir, id: idOf(name), look, width, height, fps: timing?.fps, frames: timing?.frames, timing };
}
export const findVideo = videoInfo;

// The command line for one Remotion render or still (pure, so it can be tested).
export function remotionArgs(kind, id, out, { frame, scale, extra = [] } = {}) {
  const args = ['remotion', kind, 'src/index.jsx', id, out, '--gl=angle'];
  if (kind === 'still') args.push(`--frame=${frame ?? 0}`, '--log=error');
  else args.push('--concurrency=4', '--image-format=jpeg');
  if (scale && scale !== 1) args.push(`--scale=${scale}`);
  return [...args, ...extra];
}

export function remotion(kind, id, out, opts) {
  execFileSync('bunx', remotionArgs(kind, id, out, opts), { cwd: ENGINE, stdio: 'inherit', shell: true });
}

// ffmpeg filter that scales n inputs to w x h and tiles them in rows of `cols` (pure, so it can be tested).
export function xstackFilter(n, { cols = 5, w = 360, h = 640 } = {}) {
  if (n < 2) throw new Error('A contact sheet needs at least two frames');
  const lay = Array.from({ length: n }, (_, i) => `${(i % cols) * w}_${Math.floor(i / cols) * h}`).join('|');
  const scaled = Array.from({ length: n }, (_, i) => `[${i}:v]scale=${w}:${h}[s${i}]`).join(';');
  return `${scaled};${Array.from({ length: n }, (_, i) => `[s${i}]`).join('')}xstack=inputs=${n}:layout=${lay}:fill=black`;
}

export function contactSheet(files, out, opts = {}) {
  const cols = Math.min(files.length, opts.cols ?? 5);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap((f) => ['-i', f]), '-filter_complex', xstackFilter(files.length, { ...opts, cols }), '-q:v', '3', out]);
  return out;
}
