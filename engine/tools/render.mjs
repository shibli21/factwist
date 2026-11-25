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
remotion('render', v.id, silent, { extra: ['--jpeg-quality=92', '--crf=17'] });
if (fs.existsSync(path.join(v.dir, 'sentence_times.json'))) execFileSync('python', [path.join(ENGINE, 'tools', 'captions.py'), v.name], { stdio: 'inherit' });
if (fs.existsSync(path.join(v.dir, 'sounds.py'))) execFileSync('python', [path.join(ENGINE, 'tools', 'mix.py'), v.name], { stdio: 'inherit' });
else console.log('No sounds.py: picture only, at', silent);
