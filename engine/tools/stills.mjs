// Render check frames and tile them into one contact sheet.
//   node tools/stills.mjs 005-missing-bullet-holes 0 150 300 ...      (run from engine/)
// Writes videos/<name>/out/stills/f<frame>.png and out/sheet.jpg. Look at the sheet before any full render.
import fs from 'node:fs';
import path from 'node:path';
import { videoInfo, remotion, contactSheet } from './common.mjs';

const [name, ...frames] = process.argv.slice(2);
const v = videoInfo(name);
if (!frames.length) throw new Error('Give at least one frame number');
const out = path.join(v.dir, 'out', 'stills');
fs.mkdirSync(out, { recursive: true });
const files = frames.map((f) => {
  const file = path.join(out, `f${String(f).padStart(4, '0')}.png`);
  remotion('still', v.id, file, { frame: f });
  return file;
});
if (files.length > 1) console.log('sheet:', contactSheet(files, path.join(v.dir, 'out', 'sheet.jpg')));
