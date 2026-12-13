// Render check frames and tile them into one contact sheet.
//   node tools/stills.mjs 005-missing-bullet-holes 0 150 300 ...      (run from engine/)
//   node tools/stills.mjs 005-missing-bullet-holes --every 45          (a frame every 45 frames, whole video)
//   node tools/stills.mjs 005-missing-bullet-holes --scale 0.5 0 150   (half size: quicker, enough for a sheet)
// Writes videos/<name>/out/stills/f<frame>.png and out/sheet.jpg. Look at the sheet before any full render.
// Bundles only this video (so another half-built video cannot break it) once, and reuses one browser.
// The bundle is kept (Temp/factwist-bundle/<video>-<hash>) and reused by the next call while nothing it is built from
// has changed (2026-12-06: a build calls stills 7 to 19 times, and each call bundled again). It is built before the
// graphics-card lock is taken, so bundling never holds up another builder's render.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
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
if (every && !gymScene) for (let f = 0; f < v.frames; f += every) frames.push(f);
if (!frames.length && !every) throw new Error('Give at least one frame number (or --every N)');
const out = path.join(v.dir, 'out', 'stills');
fs.mkdirSync(out, { recursive: true });

// the bundle: reused while its inputs are unchanged (the engine's code, public files, config and lock, and this
// video's folder without out/, audio/ and qa/); otherwise built anew
const BUNDLES = path.join(os.tmpdir(), 'factwist-bundle');
const tag = gymScene ? 'gym' : v.name;
function bundleKey() {
  const h = crypto.createHash('sha1');
  const add = (f, byContent) => { const s = fs.statSync(f); h.update(`${path.relative(ENGINE, f)} ${s.size}\n`); if (byContent) h.update(fs.readFileSync(f)); else h.update(String(s.mtimeMs)); };
  const walk = (dir, skip = new Set()) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) { if (!skip.has(e.name)) walk(f, skip); } else add(f, /\.(m?js|jsx|json|ts)$/.test(e.name));
    }
  };
  h.update(`${tag}\n`);
  walk(path.join(ENGINE, 'src'));
  walk(path.join(ENGINE, 'public'));
  for (const f of ['webpack-override.mjs', 'remotion.config.js', 'package.json', 'bun.lock']) if (fs.existsSync(path.join(ENGINE, f))) add(path.join(ENGINE, f), true);
  if (!gymScene) walk(v.dir, new Set(['out', 'audio', 'qa', 'node_modules']));
  return h.digest('hex').slice(0, 12);
}
const keep = path.join(BUNDLES, `${tag}-${bundleKey()}`);
let serveUrl;
if (fs.existsSync(path.join(keep, 'index.html'))) {
  serveUrl = keep;
  try { const now = new Date(); fs.utimesSync(keep, now, now); } catch {}
  console.log('bundle: reused (nothing it is built from has changed)');
} else {
  const t0 = Date.now(), tmp = `${keep}.tmp${process.pid}`;
  fs.mkdirSync(BUNDLES, { recursive: true });
  // two runs of the same video at once (stills while a thumbnail renders) can race on webpack's cache: try once more
  const bundleOnce = () => bundle({ entryPoint: path.join(ENGINE, 'src/index.jsx'), outDir: tmp, webpackOverride: (c) => narrowTo([v.name])(webpackOverride(c)) });
  await bundleOnce().catch((e) => { console.warn('bundle failed, retrying once:', e.message.split('\n')[0]); return bundleOnce(); });
  try { fs.renameSync(tmp, keep); serveUrl = keep; } catch { serveUrl = fs.existsSync(path.join(keep, 'index.html')) ? keep : tmp; if (serveUrl === keep) fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log(`bundle: built in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
// keep the disk clear (a bundle is about 50 MB): this video's older bundles once nothing can be using them (10 min),
// and any bundle unused for two days
try {
  for (const d of fs.readdirSync(BUNDLES)) {
    const f = path.join(BUNDLES, d);
    if (f === keep || f === serveUrl) continue;
    const age = Date.now() - fs.statSync(f).mtimeMs;
    if ((d.startsWith(`${tag}-`) && age > 10 * 60e3) || age > 2 * 86400e3) fs.rmSync(f, { recursive: true, force: true });
  }
} catch {}

await gpuLock(`stills ${name}`);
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
if (serveUrl !== keep) try { fs.rmSync(serveUrl, { recursive: true, force: true }); } catch {} // (a leftover from a race)
if (files.length > 1) console.log('sheet:', contactSheet(files, path.join(v.dir, 'out', 'sheet.jpg')));
