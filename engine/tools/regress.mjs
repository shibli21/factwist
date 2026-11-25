// Picture regression check: render the same frames of every composition and compare them with saved references.
//   node tools/regress.mjs save [id ...]     render references into out-regress/ref/
//   node tools/regress.mjs check [id ...]    render again into out-regress/new/ and compare (run from engine/)
// With no ids it covers every video and gym scene. Besides nine frames spread over each composition it renders the
// frames just before and after every CUT in the video's timing.json, so whips, flashes and dips are covered too. A frame passes when its mean difference is under 0.25 (0-255 scale)
// and no more than 0.05% of its pixels differ by more than 24. Bundles once and reuses one browser.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import webpack from 'webpack';
import { getCompositions, renderStill, openBrowser } from '@remotion/renderer';
import { ENGINE } from './common.mjs';
import { webpackOverride } from '../webpack-override.mjs';

const [mode, ...only] = process.argv.slice(2);
if (!['save', 'check'].includes(mode)) throw new Error('Usage: node tools/regress.mjs save|check [id ...]');
const FRACS = [0.01, 0.12, 0.25, 0.38, 0.5, 0.63, 0.76, 0.9, 0.99];
const OUT = path.join(ENGINE, 'out-regress', mode === 'save' ? 'ref' : 'new');
// where to read timing.json from (REGRESS_VIDEOS lets a checkout of older code use this tree's timing)
const VIDEOS = process.env.REGRESS_VIDEOS || path.join(ENGINE, '..', 'videos');
const folders = fs.existsSync(VIDEOS) ? fs.readdirSync(VIDEOS) : [];

function framesOf(c) {
  const last = c.durationInFrames - 1;
  const set = new Set(FRACS.map((f) => Math.min(last, Math.round(f * last))));
  const dir = folders.find((d) => d.replace(/^\d{3}-/, '') === c.id);
  const file = dir && path.join(VIDEOS, dir, 'timing.json');
  if (file && fs.existsSync(file)) {
    const T = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const cut of Object.values(T.CUT)) {
      const f = Math.round(cut * T.fps);
      for (const k of [f - 3, f + 2]) if (k > 0 && k < last) set.add(k);
    }
  }
  return [...set].sort((a, b) => a - b);
}

// Given ids, only those videos are bundled, so a half-edited video elsewhere cannot break the check.
const own = fs.readdirSync(path.join(ENGINE, '..', 'videos')).filter((d) => only.includes(d.replace(/^\d{3}-/, '')));
const narrow = (c) => (only.length ? { ...c, plugins: [...(c.plugins || []), new webpack.ContextReplacementPlugin(/[\\/]videos$/, new RegExp(`^\\./(${own.join('|') || '__none__'})/video\\.js$`))] } : c);
const serveUrl = await bundle({
  entryPoint: path.join(ENGINE, 'src/index.jsx'),
  webpackOverride: (c) => narrow(webpackOverride(c)),
});
const chromiumOptions = { gl: 'angle' };
const browser = await openBrowser('chrome', { chromiumOptions });
const comps = (await getCompositions(serveUrl, { puppeteerInstance: browser, chromiumOptions })).filter((c) => !only.length || only.includes(c.id));
let failed = 0;
for (const c of comps) {
  fs.mkdirSync(path.join(OUT, c.id), { recursive: true });
  for (const frame of framesOf(c)) {
    const file = path.join(OUT, c.id, `f${String(frame).padStart(4, '0')}.png`);
    await renderStill({ composition: c, serveUrl, output: file, frame, puppeteerInstance: browser, chromiumOptions, imageFormat: 'png', overwrite: true });
  }
  if (mode === 'check') {
    const res = execFileSync('python', [path.join(ENGINE, 'tools', 'imgdiff.py'), path.join(ENGINE, 'out-regress', 'ref', c.id), path.join(OUT, c.id)], { encoding: 'utf8' });
    const bad = res.includes('FAIL');
    if (bad) failed++;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${c.id}\n${res.trim().split('\n').map((l) => '     ' + l).join('\n')}`);
  } else console.log('saved', c.id);
}
await browser.close({ silent: true });
if (failed) { console.log(`${failed} composition(s) changed`); process.exit(1); }
