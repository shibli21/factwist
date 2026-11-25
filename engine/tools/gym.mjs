// The gym: check the animation framework without rendering a whole video.
//   node tools/gym.mjs              renders the action reel (every action, 2.6 s each, about 65 s) at half size to
//                                   out-gym/actions.mp4, then tiles two moments of each action into out-gym/actions.jpg
//   node tools/gym.mjs --full       the reel at 1080x1920
// Run from engine/. The maths tests are separate: `bun test`.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ENGINE } from './common.mjs';

const NAMES = ['stand', 'walkTo', 'runTo', 'turnTo', 'sit', 'kneel', 'climbTo', 'fall', 'point', 'wave', 'pickUp', 'carry', 'putDown', 'pour', 'pullLever', 'hammer', 'write', 'laugh', 'shrug', 'flinch', 'facepalm', 'cheer', 'nod', 'shakeHead', 'gasp'];
const SEG = 2.6;
const full = process.argv.includes('--full');
const out = path.join(ENGINE, 'out-gym');
fs.mkdirSync(path.join(out, 'actions'), { recursive: true });
const reel = path.join(out, 'actions.mp4');
execFileSync('bunx', ['remotion', 'render', 'src/index.jsx', 'gym-actions', 'out-gym/actions.mp4', '--gl=angle', '--concurrency=4', '--image-format=jpeg', '--jpeg-quality=90', '--crf=20', `--scale=${full ? 1 : 0.5}`, '--log=error'], { cwd: ENGINE, stdio: 'inherit', shell: true });
// two moments per action, so a movement shows as two poses
const files = [];
NAMES.forEach((n, i) => {
  for (const [k, at] of [['a', 0.42], ['b', 0.74]]) {
    const file = path.join(out, 'actions', `${String(i).padStart(2, '0')}-${n}-${k}.jpg`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', ((i + at) * SEG).toFixed(3), '-i', reel, '-frames:v', '1', '-q:v', '2', file]);
    files.push(file);
  }
});
const cols = 10, w = 216, h = 384;
const lay = files.map((_, i) => `${(i % cols) * w}_${Math.floor(i / cols) * h}`).join('|');
const filter = files.map((_, i) => `[${i}:v]scale=${w}:${h}[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${files.length}:layout=${lay}:fill=black`;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap((f) => ['-i', f]), '-filter_complex', filter, '-q:v', '3', path.join(out, 'actions.jpg')]);
console.log('reel:', reel, '\nsheet:', path.join(out, 'actions.jpg'));
