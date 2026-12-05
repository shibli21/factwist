// Render check frames and tile them into one contact sheet.
//   node tools/stills.mjs 005-missing-bullet-holes 0 150 300 ...      (run from engine/)
//   node tools/stills.mjs 005-missing-bullet-holes --every 45          (a frame every 45 frames, whole video)
//   node tools/stills.mjs 005-missing-bullet-holes --scale 0.5 0 150   (half size: quicker, enough for a sheet)
// Writes videos/<name>/out/stills/f<frame>.png and out/sheet.jpg. Look at the sheet before any full render.
// Bundles only this video (so another half-built video cannot break it) once, and reuses one browser.
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { getCompositions, renderStill, openBrowser } from '@remotion/renderer';
import { ENGINE, videoInfo, contactSheet, gpuLock } from './common.mjs';
import { webpackOverride, narrowTo } from '../webpack-override.mjs';

const args = process.argv.slice(2);
const name = args.shift();
let every = 0, scale = 1;
const frames = [];
while (args.length) {
  const a = args.shift();
  if (a === '--every') every = Number(args.shift());
  else if (a === '--scale') scale = Number(args.shift());
  else if (a === '--no-preflight') continue;
  else frames.push(Number(a));
}
// a gym scene (src/gym/*.video.js, id 'gym-...'): stills go to out-gym/<id>/, and no video folder is bundled
const gymScene = name?.startsWith('gym-');
const v = gymScene ? { name: 'none', id: name, dir: path.join(ENGINE, 'out-gym', name), frames: 0 } : videoInfo(name);
// the checks that need no render come first (tools/preflight.mjs); --no-preflight to look at a broken frame on purpose
if (!process.argv.includes('--no-preflight') && !process.env.FACTWIST_NO_PREFLIGHT) {
  const { preflight } = await import('./preflight.mjs');
  if (!preflight(name, { quiet: true })) { console.error('stills: preflight found problems (above); fix them first, or pass --no-preflight'); process.exit(1); }
}
await gpuLock(`stills ${name}`);
if (every && !gymScene) for (let f = 0; f < v.frames; f += every) frames.push(f);
if (!frames.length && !every) throw new Error('Give at least one frame number (or --every N)');
const out = path.join(v.dir, 'out', 'stills');
fs.mkdirSync(out, { recursive: true });

// two runs of the same video at once (stills while a thumbnail renders) can race on webpack's cache: try once more
const bundleOnce = () => bundle({ entryPoint: path.join(ENGINE, 'src/index.jsx'), webpackOverride: (c) => narrowTo([v.name])(webpackOverride(c)) });
const serveUrl = await bundleOnce().catch((e) => { console.warn('bundle failed, retrying once:', e.message.split('\n')[0]); return bundleOnce(); });
const chromiumOptions = { gl: 'angle' };
const browser = await openBrowser('chrome', { chromiumOptions });
const comp = (await getCompositions(serveUrl, { puppeteerInstance: browser, chromiumOptions })).find((c) => c.id === v.id);
if (!comp) throw new Error(`No composition "${v.id}" (is video.js there?)`);
if (every && gymScene) for (let f = 0; f < comp.durationInFrames; f += every) frames.push(f);
const files = [];
for (const f of frames) {
  const file = path.join(out, `f${String(f).padStart(4, '0')}.png`);
  await renderStill({ composition: comp, serveUrl, output: file, frame: Math.min(f, comp.durationInFrames - 1), puppeteerInstance: browser, chromiumOptions, imageFormat: 'png', overwrite: true, scale, timeoutInMilliseconds: 120000, inputProps: { motionBlur: Number(process.env.FACTWIST_MB || 1) } }); // (FACTWIST_MB=4: motion blur as in a render)
  files.push(file);
  console.log('still', file);
}
await browser.close({ silent: true });
// the bundle is a ~50 MB folder in Temp; leaving one per run fills the disk
try { fs.rmSync(serveUrl, { recursive: true, force: true }); } catch {}
if (files.length > 1) console.log('sheet:', contactSheet(files, path.join(v.dir, 'out', 'sheet.jpg')));
