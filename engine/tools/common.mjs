// Shared by the tools: what a video is (its manifest), how Remotion is run on this PC, and contact sheets.
//   videoInfo('005-missing-bullet-holes') -> { name, dir, id, look, width, height, fps, frames, timing }
//   remotion('render' | 'still', id, out, { frame, scale, extra })   bunx remotion with this PC's flags
//   contactSheet(files, out, { cols, w, h })                          tiles frames into one jpg with ffmpeg
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT = path.resolve(ENGINE, '..');
export const SIZES = { toy: [1080, 1920] };

// The composition id is the folder name without its number (src/index.jsx registers it that way).
export const idOf = (name) => name.replace(/^\d{3}-/, '');
// The look read from video.js. Glossy Toy is the only look (the Painted Cel look and its kit were removed 2026-11-26).
export const lookOf = (source) => { const m = /look:\s*['"](\w+)['"]/.exec(source); return m ? m[1] : 'toy'; };

export function videoInfo(name) {
  if (!name) throw new Error('Give a video folder name, e.g. 005-missing-bullet-holes');
  const dir = path.join(ROOT, 'videos', name);
  const file = path.join(dir, 'video.js');
  if (!fs.existsSync(file)) throw new Error(`No video.js in ${dir}`);
  const look = lookOf(fs.readFileSync(file, 'utf8'));
  const tf = path.join(dir, 'timing.json');
  const timing = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf, 'utf8')) : null;
  fs.mkdirSync(path.join(dir, 'out', '.build'), { recursive: true });
  const [width, height] = SIZES[look];
  return { name, dir, id: idOf(name), look, width, height, fps: timing?.fps, frames: timing?.frames, timing };
}
export const findVideo = videoInfo;

// The command line for one Remotion render or still (pure, so it can be tested).
export function remotionArgs(kind, id, out, { frame, scale, extra = [] } = {}) {
  // a heavy frame on this shared integrated card can take over Remotion's 30 s default
  const args = ['remotion', kind, 'src/index.jsx', id, out, '--gl=angle', '--timeout=120000'];
  if (kind === 'still') args.push(`--frame=${frame ?? 0}`, '--log=error');
  // two tabs: four full-size tabs on this PC's shared Intel graphics lost WebGL (white frames, black textures)
  else args.push(`--concurrency=${process.env.FACTWIST_CONCURRENCY || 2}`, '--image-format=jpeg');
  if (scale && scale !== 1) args.push(`--scale=${scale}`);
  return [...args, ...extra];
}

// The video folder a composition id belongs to (null for a gym scene).
export function folderOf(id) {
  const vids = path.join(ROOT, 'videos');
  return (fs.existsSync(vids) ? fs.readdirSync(vids) : []).find((d) => idOf(d) === id) || null;
}

// A single video's still or render bundles only that video's folder (see webpack-override.mjs), so another
// video that is half built cannot break it.
// A video render gets motion blur: up to FACTWIST_MB moments a frame (default 8, fewer on slow shots; 1 turns it off), passed to the stage as the
// input prop motionBlur through a small JSON file (stage.jsx). Stills stay sharp unless FACTWIST_MB is set.
export function remotion(kind, id, out, opts = {}) {
  const only = process.env.FACTWIST_ONLY || folderOf(id) || '';
  const mb = Number(process.env.FACTWIST_MB || (kind === 'render' ? 8 : 1));
  const extra = [...(opts.extra || [])];
  if (mb > 1) {
    const props = path.join(os.tmpdir(), `factwist-props-mb${mb}.json`);
    fs.writeFileSync(props, JSON.stringify({ motionBlur: mb }));
    extra.push(`--props=${props}`);
  }
  execFileSync('bunx', remotionArgs(kind, id, out, { ...opts, extra }), { cwd: ENGINE, stdio: 'inherit', shell: true, env: { ...process.env, FACTWIST_ONLY: only } });
}

// ffmpeg filter that scales n inputs to w x h and tiles them in rows of `cols` (pure, so it can be tested).
export function xstackFilter(n, { cols = 5, w = 360, h = 640 } = {}) {
  if (n < 2) throw new Error('A contact sheet needs at least two frames');
  const lay = Array.from({ length: n }, (_, i) => `${(i % cols) * w}_${Math.floor(i / cols) * h}`).join('|');
  const scaled = Array.from({ length: n }, (_, i) => `[${i}:v]scale=${w}:${h}[s${i}]`).join(';');
  return `${scaled};${Array.from({ length: n }, (_, i) => `[s${i}]`).join('')}xstack=inputs=${n}:layout=${lay}:fill=black`;
}

export function contactSheet(files, out, opts = {}) {
  const cols = Math.min(files.length, opts.cols ?? 5);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap((f) => ['-i', f]), '-filter_complex', xstackFilter(files.length, { ...opts, cols }), '-q:v', '3', out]);
  return out;
}

// One graphics card, several builders: every tool that draws (stills, render, thumbnail, regress) takes this lock
// first and holds it until its process exits. A lock whose owner process is gone is taken over.
//   await gpuLock('stills 021-dissolved-nobel-medals')
export async function gpuLock(what) {
  const dir = path.join(os.tmpdir(), 'factwist-gpu.lock'), owner = path.join(dir, 'owner.json');
  let said = false;
  for (;;) {
    try {
      fs.mkdirSync(dir);
      fs.writeFileSync(owner, JSON.stringify({ pid: process.pid, what, since: new Date().toISOString() }));
      const release = () => { try { if (JSON.parse(fs.readFileSync(owner, 'utf8')).pid === process.pid) fs.rmSync(dir, { recursive: true, force: true }); } catch { /* gone */ } };
      process.on('exit', release);
      for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { release(); process.exit(130); });
      return;
    } catch {
      let o = null;
      try { o = JSON.parse(fs.readFileSync(owner, 'utf8')); } catch { /* being written */ }
      let alive = true;
      if (o) { try { process.kill(o.pid, 0); } catch { alive = false; } }
      if (!alive) { fs.rmSync(dir, { recursive: true, force: true }); continue; }
      if (!said) { console.log(`waiting for the graphics card (${o ? o.what : 'busy'})...`); said = true; }
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}
