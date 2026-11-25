// The gym: check the animation framework without rendering a whole video.
//   node tools/gym.mjs              renders the action reel (every action, 2.6 s each) at half size to
//                                   out-gym/actions.mp4, then tiles two moments of each action into out-gym/actions.jpg
//   node tools/gym.mjs --full       the reel at 1080x1920
// Run from engine/. The maths tests are separate: `bun test`.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ENGINE, remotion, contactSheet } from './common.mjs';
import { ACTION_NAMES } from '../src/kit/actor/actions.js';

const SEG = 2.6; // seconds per action: the same as src/gym/actions.video.js
const full = process.argv.includes('--full');
const out = path.join(ENGINE, 'out-gym');
fs.mkdirSync(path.join(out, 'actions'), { recursive: true });
const reel = path.join(out, 'actions.mp4');
remotion('render', 'gym-actions', 'out-gym/actions.mp4', { scale: full ? 1 : 0.5, extra: ['--jpeg-quality=90', '--crf=20', '--log=error'] });
// two moments per action, so a movement shows as two poses
const files = [];
ACTION_NAMES.forEach((n, i) => {
  for (const [k, at] of [['a', 0.42], ['b', 0.74]]) {
    const file = path.join(out, 'actions', `${String(i).padStart(2, '0')}-${n}-${k}.jpg`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', ((i + at) * SEG).toFixed(3), '-i', reel, '-frames:v', '1', '-q:v', '2', file]);
    files.push(file);
  }
});
contactSheet(files, path.join(out, 'actions.jpg'), { cols: 10, w: 216, h: 384 });
console.log('reel:', reel, '\nsheet:', path.join(out, 'actions.jpg'));
