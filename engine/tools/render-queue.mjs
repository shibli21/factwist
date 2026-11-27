// Render several videos one after another (the graphics card is shared, so renders never run side by side), and
// check each finished file.
//   node tools/render-queue.mjs 001-break-step 002-building-turned ...      (run from engine/)
// For each video: tools/render.mjs (picture, captions, sound -> out/final.mp4), then ffprobe and a contact sheet of
// twelve frames from the final file (out/final-sheet.jpg) to look at. A video that fails is reported and skipped.
// Prints one line per video at the end: ok or FAILED, length, size, audio.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ENGINE, ROOT, contactSheet } from './common.mjs';

const names = process.argv.slice(2);
if (!names.length) throw new Error('Usage: node tools/render-queue.mjs <video> [<video> ...]');
const results = [];
for (const name of names) {
  const dir = path.join(ROOT, 'videos', name);
  const started = Date.now();
  try {
    console.log(`\n=== ${name} (${new Date().toLocaleTimeString()})`);
    execFileSync('node', [path.join(ENGINE, 'tools', 'render.mjs'), name], { cwd: ENGINE, stdio: 'inherit' });
    const final = path.join(dir, 'out', 'final.mp4');
    const probe = (entries, stream) => execFileSync('ffprobe', ['-v', 'error', ...(stream ? ['-select_streams', stream] : []), '-show_entries', entries, '-of', 'csv=p=0', final], { encoding: 'utf8' }).trim().replace(/,\s*$/, '');
    const [w, h, fps] = probe('stream=width,height,r_frame_rate', 'v:0').split(',');
    const dur = Number(probe('format=duration'));
    const audio = probe('stream=codec_name', 'a:0') || 'NONE';
    // twelve frames spread over the whole video, for a look
    const shots = path.join(dir, 'out', '.build', 'sheet');
    fs.mkdirSync(shots, { recursive: true });
    const files = Array.from({ length: 12 }, (_, i) => {
      const f = path.join(shots, `s${String(i).padStart(2, '0')}.png`);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(((i + 0.5) / 12) * dur), '-i', final, '-frames:v', '1', f]);
      return f;
    });
    contactSheet(files, path.join(dir, 'out', 'final-sheet.jpg'), { cols: 6, w: 270, h: 480 });
    // a lost WebGPU device renders white (or black) frames with only the captions on them: catch that here
    const flat = files.filter((f) => {
      const s = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-vf', 'signalstats,metadata=print:file=-', '-f', 'null', '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      const v = (k) => Number((new RegExp(`${k}=([\\d.]+)`).exec(s) || [])[1]);
      return v('YHIGH') - v('YLOW') < 6; // a failed frame is one flat colour; soft skies and flash joins have more spread
    });
    if (flat.length > 2) throw new Error(`${flat.length} of 12 sampled frames are blank (WebGPU failure?): render again`);
    results.push(`ok      ${name}: ${w}x${h} ${fps} fps, ${dur.toFixed(2)} s, audio ${audio}, ${((Date.now() - started) / 60000).toFixed(1)} min`);
  } catch (e) {
    results.push(`FAILED  ${name}: ${e.message.split('\n')[0]}`);
  }
}
console.log('\n' + results.join('\n'));
