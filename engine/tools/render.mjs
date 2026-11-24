// Render a video's picture, then build its sound and attach it.
//   node tools/render.mjs 001-break-step        (run from engine/)
// Writes videos/<name>/out/silent.mp4, burns in captions (tools/captions.py), then runs the video's sounds.py, which writes out/final.mp4.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ENGINE, findVideo } from './common.mjs';

const { dir, id } = findVideo(process.argv[2]);
const silent = path.join(dir, 'out', 'silent.mp4');
execFileSync('bunx', ['remotion', 'render', 'src/index.jsx', id, silent, '--gl=angle', '--concurrency=4', '--image-format=jpeg', '--jpeg-quality=92', '--crf=17'], { cwd: ENGINE, stdio: 'inherit', shell: true });
// burned-in word captions go onto the silent picture first, so re-running sounds.py later keeps them
if (fs.existsSync(path.join(dir, 'sentence_times.json'))) execFileSync('python', [path.join(ENGINE, 'tools', 'captions.py'), path.basename(dir)], { stdio: 'inherit' });
if (fs.existsSync(path.join(dir, 'sounds.py'))) execFileSync('python', [path.join(dir, 'sounds.py')], { stdio: 'inherit' });
else console.log('No sounds.py: picture only, at', silent);
