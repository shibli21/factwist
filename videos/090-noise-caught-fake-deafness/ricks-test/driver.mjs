// GPU renderer (option B, 2026-11-28): render a video's picture with the graphics card doing the drawing AND the H.264
// encoding, with no per-frame screenshots. Run with bun (it bundles with Bun.build):
//   bun tools/gpurender.mjs 027-irelands-worst-driver                       -> videos/<v>/out/.build/silent.mp4
//   bun tools/gpurender.mjs 004-chat-moss --from 600 --to 1499 --out x.mp4  (a range, anywhere)
//   options: --pages N (browsers side by side, each with its own GPU process; default 2), --mb N (most motion-blur
//            moments a frame; default 8), --bitrate N (bits a second; default 20e6), --captions file (captions.json from
//            tools/captions.py: the word captions are drawn into each frame on the card, so this IS the final picture)
// How: src/gpu/page.js is bundled for this one video and served from localhost (WebCodecs needs a secure origin);
// Remotion's own headless Chrome opens it once per page with a range of frames; each page draws its frames with
// frame.js (the same code as the Remotion stage), encodes them on the card (VideoEncoder) and posts the MP4 bytes back
// here; the parts are joined without re-encoding.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ENGINE = 'J:/VIDEO_FACTORY/Quipwick/engine';
const VIDEOS = path.resolve(ENGINE, '../videos');
const args = process.argv.slice(2);
const name = args.shift();
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
if (!name || !fs.existsSync(path.join(VIDEOS, name, 'video.js'))) { console.error('usage: bun tools/gpurender.mjs NNN-slug [--from A --to B --out file --pages N --mb N]'); process.exit(2); }
const timing = JSON.parse(fs.readFileSync(path.join(VIDEOS, name, 'timing.json'), 'utf8'));
const from = Number(opt('from', 0)), to = Number(opt('to', timing.frames - 1));
const pages = Math.max(1, Number(opt('pages', 2))), mb = Number(opt('mb', 8)), bitrate = Number(opt('bitrate', 20e6)), hw = opt('hw', 'prefer-hardware'), png = args.includes('--png') ? 1 : 0, caps = opt('captions', null);
const out = path.resolve(opt('out', path.join(VIDEOS, name, 'out', '.build', 'silent.mp4')));
fs.mkdirSync(path.dirname(out), { recursive: true });
const t0 = Date.now();

// ---- bundle the page for this video ----
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'factwist-gpu-'));
const entry = path.join(work, 'entry.js');
const fwd = (p) => p.split(path.sep).join('/');
fs.writeFileSync(entry, `import video from '${fwd(path.join(VIDEOS, name, 'video.js'))}';\nimport { run } from '${fwd(path.join(VIDEOS,name,'page.js'))}';\nrun(video);\n`);
const KIT = path.join(ENGINE, 'src/kit');
const resolver = {
  name: 'factwist',
  setup(b) {
    // '@kit/...' as in webpack-override.mjs; every bare package from the engine's node_modules (one three.js for all)
    b.onResolve({ filter: /^@kit(\/.*)?$/ }, (a) => {
      const rest = a.path.slice(5);
      const p = path.join(KIT, rest);
      return { path: fs.existsSync(p) && fs.statSync(p).isFile() ? p : fs.existsSync(p + '.js') ? p + '.js' : path.join(p, 'index.js') };
    });
    b.onResolve({ filter: /^[^./@][^:]*$|^@(?!kit)[^/]+\/[^:]+$/ }, (a) => ({ path: Bun.resolveSync(a.path, ENGINE) }));
  },
};
const built = await Bun.build({ entrypoints: [entry], outdir: work, target: 'browser', format: 'esm', plugins: [resolver], naming: 'bundle.js' });
if (!built.success) { for (const l of built.logs) console.error(l); process.exit(1); }
const tBundle = Date.now();

// ---- serve it, and take the parts back ----
const ranges = [];
const per = Math.ceil((to - from + 1) / pages);
for (let k = 0; k < pages && from + k * per <= to; k++) ranges.push({ k, a: from + k * per, b: Math.min(to, from + (k + 1) * per - 1), file: path.join(work, `part${k}.mp4`) });
for (const r of ranges) r.fd = fs.openSync(r.file, 'w');
let finish, fail;
const finished = new Promise((res, rej) => { finish = res; fail = rej; });
const doneParts = new Map();
const PUBLIC = path.join(ENGINE, 'public');
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'GET') {
    if (u.pathname === '/captions.json' && caps) { res.writeHead(200, { 'content-type': 'application/json' }); fs.createReadStream(caps).pipe(res); return; }
    if (u.pathname === '/') { res.writeHead(200, { 'content-type': 'text/html' }); res.end('<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000"><script type="module" src="/bundle.js"></script></body>'); return; }
    const file = u.pathname === '/bundle.js' ? path.join(work, 'bundle.js') : path.join(PUBLIC, decodeURIComponent(u.pathname));
    if (!file.startsWith(work) && !file.startsWith(PUBLIC)) { res.writeHead(403); res.end(); return; }
    if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
    const type = file.endsWith('.js') ? 'text/javascript' : file.endsWith('.ttf') ? 'font/ttf' : file.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream';
    res.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(res); return;
  }
  const bufs = [];
  req.on('data', (d) => bufs.push(d));
  req.on('end', () => {
    const body = Buffer.concat(bufs), part = Number(u.searchParams.get('part') ?? 0);
    if (u.pathname === '/chunk') { const r = ranges[part]; fs.writeSync(r.fd, body, 0, body.length, Number(u.searchParams.get('pos'))); }
    else if (u.pathname === '/log') console.log(body.toString());
    else if (u.pathname === '/png') fs.writeFileSync(out.replace(/[.]mp4$/, '') + `.f${u.searchParams.get('f')}.png`, body);
    else if (u.pathname === '/done') { doneParts.set(part, Number(u.searchParams.get('ms'))); if (doneParts.size === ranges.length) finish(); }
    else if (u.pathname === '/error') fail(new Error(`page ${part}: ${body.toString()}`));
    res.writeHead(200); res.end();
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

// ---- one headless Chrome per range (Remotion's own build), each with its own GPU process ----
const chromeRoot = path.join(ENGINE, 'node_modules/.remotion/chrome-headless-shell');
const findExe = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { const f = findExe(p); if (f) return f; } else if (e.name === 'chrome-headless-shell.exe' || e.name === 'chrome-headless-shell') return p; } return null; };
const exe = findExe(chromeRoot);
if (!exe) { console.error('No chrome-headless-shell under', chromeRoot, '(render once with Remotion to download it)'); process.exit(1); }
const kids = ranges.map((r) => spawn(exe, [
  '--enable-unsafe-webgpu', '--use-gl=angle', '--use-angle=default', '--ignore-gpu-blocklist', '--enable-gpu', '--remote-debugging-port=0',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  `--user-data-dir=${path.join(work, `profile${r.k}`)}`, '--window-size=1080,1920',
  `http://localhost:${port}/?from=${r.a}&to=${r.b}&part=${r.k}&mb=${mb}&bitrate=${bitrate}&hw=${hw}&png=${png}&cap=${caps ? 1 : 0}`,
], { stdio: 'ignore' }));
const cleanup = async () => {
  server.close();
  await Promise.all(kids.map((c) => new Promise((r) => { if (c.exitCode !== null) return r(); c.once('exit', r); try { c.kill(); } catch { r(); } setTimeout(r, 5000); })));
};
try {
  await finished;
} catch (e) {
  await cleanup(); console.error(e.message); process.exit(1);
}
const tRender = Date.now();
await cleanup();
for (const r of ranges) fs.closeSync(r.fd);

// ---- join the parts without re-encoding ----
if (ranges.length === 1) fs.copyFileSync(ranges[0].file, out);
else {
  const list = path.join(work, 'parts.txt');
  fs.writeFileSync(list, ranges.map((r) => `file '${fwd(r.file)}'`).join('\n') + '\n');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out], { stdio: 'inherit' });
}
try { fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); } catch {} // (Chrome can hold its profile a moment longer)
const n = to - from + 1;
console.log(`gpurender ${name}: ${n} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s (bundle ${((tBundle - t0) / 1000).toFixed(1)} s, render ${((tRender - tBundle) / 1000).toFixed(1)} s = ${(n / ((tRender - tBundle) / 1000)).toFixed(1)} fps) with ${ranges.length} page(s) -> ${out}`);
