// Render check frames and tile them into one contact sheet.
//   node tools/stills.mjs 001-break-step 0 150 300 ...      (run from engine/)
// Writes videos/<name>/out/stills/f<frame>.png and out/sheet.jpg. Look at the sheet before any full render.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ENGINE, findVideo } from './common.mjs';

const [name, ...frames] = process.argv.slice(2);
const { dir, id } = findVideo(name);
if (!frames.length) throw new Error('Give at least one frame number');
const out = path.join(dir, 'out', 'stills');
fs.mkdirSync(out, { recursive: true });
const files = [];
for (const f of frames) {
  const file = path.join(out, `f${String(f).padStart(4, '0')}.png`);
  execFileSync('bunx', ['remotion', 'still', 'src/index.jsx', id, file, `--frame=${f}`, '--gl=angle', '--log=error'], { cwd: ENGINE, stdio: 'inherit', shell: true });
  files.push(file);
}
if (files.length > 1) {
  const cols = Math.min(files.length, 5);
  const lay = files.map((_, i) => `${(i % cols) * 360}_${Math.floor(i / cols) * 640}`).join('|');
  const filter = files.map((_, i) => `[${i}:v]scale=360:640[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${files.length}:layout=${lay}:fill=black`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap((f) => ['-i', f]), '-filter_complex', filter, '-q:v', '3', path.join(dir, 'out', 'sheet.jpg')]);
  console.log('sheet:', path.join(dir, 'out', 'sheet.jpg'));
}
