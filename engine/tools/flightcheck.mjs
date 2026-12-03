// Check a video's camera flights against the Ricks Clips camera, without rendering (2026-11-27).
//   bun tools/flightcheck.mjs 027-irelands-worst-driver
// For every shot, sampled at 30 fps (joins left out): how fast the aim turns (degrees a second), how fast the picture
// slides at the subject's depth (frame widths a second, split into sideways and push/pull), and the speed when the shot
// starts and ends. It flags:
//   TURN   the aim turns faster than 45 degrees a second (a swing that strobes at 30 fps: 027's desk-to-door turn)
//   SLIDE  the sideways slide has a 90th percentile over 0.35 widths/s (Ricks Clips pans at about 0.09 median, 0.34 p90)
//   PAN    the shot slides sideways more than it pushes, at more than Ricks Clips' median pan (0.1 widths/s)
// Exit code 1 if any shot is flagged. The numbers are from geometry only: moving actors and effects are not counted.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VIDEOS = path.resolve(HERE, '../../videos');
const id = process.argv[2];
const checkOcc = process.argv.includes('--occlusion');
if (!id || !fs.existsSync(path.join(VIDEOS, id, 'video.js'))) {
  console.error('usage: bun tools/flightcheck.mjs NNN-slug [--occlusion]');
  process.exit(2);
}

// The places import '@kit/...' (a webpack alias in Remotion). Bun reads the same alias from a tsconfig next to them;
// it is written for this run only. Canvas drawing (labels, signs) is stubbed: only the camera is evaluated.
const TS = path.join(VIDEOS, 'tsconfig.json');
const hadTs = fs.existsSync(TS);
if (!hadTs) fs.writeFileSync(TS, JSON.stringify({ compilerOptions: { baseUrl: '.', paths: { '@kit/actor': ['../engine/src/kit/actor/index.js'], '@kit/*': ['../engine/src/kit/*'] } } }));
const noop = new Proxy(function () {}, {
  get: (t, k) => (k === 'measureText' ? () => ({ width: 10, actualBoundingBoxAscent: 5, actualBoundingBoxDescent: 2 })
    : k === 'getImageData' || k === 'createImageData' ? (x, y, w = 1, h = 1) => ({ data: new Uint8ClampedArray((w || 1) * (h || 1) * 4), width: w, height: h })
      : k === 'canvas' ? { width: 1, height: 1 } : noop),
  apply: () => noop, set: () => true,
});
const canvas = () => ({ width: 1, height: 1, style: {}, getContext: () => noop, addEventListener() {}, toDataURL: () => '' });
globalThis.document ??= { createElement: canvas, createElementNS: canvas, fonts: { load: async () => {}, check: () => true } };
globalThis.OffscreenCanvas ??= class { constructor(w, h) { this.width = w; this.height = h; } getContext() { return noop; } };
globalThis.window ??= globalThis;
globalThis.Image ??= class {};
globalThis.Path2D ??= class { constructor() { return noop; } };
globalThis.ImageData ??= class { constructor(a, w, h) { if (typeof a === 'number') { h = w; w = a; a = new Uint8ClampedArray(w * h * 4); } this.data = a; this.width = w; this.height = h; } };

let bad = 0;
try {
  const THREE = await import('three');
  const v = (await import(pathToFileURL(path.join(VIDEOS, id, 'video.js')).href)).default;
  if (typeof v.prepare === 'function') await v.prepare(); // (Rapier WASM, for a video that bakes physics)
  const w = v.buildWorld(), fps = v.fps, N = v.frames, ASP = 1080 / 1920;
  const cam = (c) => { const k = new THREE.PerspectiveCamera(c.fov, ASP, 0.05, 5000); k.position.copy(c.pos); k.lookAt(c.look); k.updateMatrixWorld(); k.updateProjectionMatrix(); return k; };
  const per = w.shots.map(() => ({ turn: [], side: [], push: [], sp: [], t: [] }));
  for (let f = 0; f + 1 < N; f++) {
    const a = w.cameraAt(f / fps), b = w.cameraAt((f + 1) / fps);
    if (a.shot !== b.shot || a.whip || b.whip || a.flash || b.flash || a.zoomBlur || b.zoomBlur) continue;
    const da = a.look.clone().sub(a.pos).normalize(), db = b.look.clone().sub(b.pos).normalize();
    const turn = (Math.acos(Math.min(1, da.dot(db))) * 180) / Math.PI * fps;
    // the picture at the subject's depth: sideways from the screen shift of the aim point, push from the change in its size
    const ka = cam(a), kb = cam(b), dA = a.pos.distanceTo(a.look), dB = b.pos.distanceTo(b.look);
    const s = a.look.clone().project(kb);
    const side = (Math.hypot(s.x, s.y / ASP) / 2) * fps;
    const scale = (dA / dB) * (Math.tan((a.fov * Math.PI) / 360) / Math.tan((b.fov * Math.PI) / 360));
    const push = Math.abs(scale - 1) * fps * 0.5; // a 1% change in size counts like a 0.5% slide
    const p = per[a.shot];
    p.turn.push(turn); p.side.push(side); p.push.push(push); p.sp.push(side + push); p.t.push(f / fps);
    void ka;
  }
  const q = (arr, x) => { const s = [...arr].sort((m, n) => m - n); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * x))] : 0; };
  const mean = (arr) => (arr.length ? arr.reduce((m, n) => m + n, 0) / arr.length : 0);
  console.log(`${id}: ${w.shots.length} shots`);
  console.log('shot  from   to     turn p90 / max   side med / p90   push med   start  end   worst at  flags   name');
  w.shots.forEach((s, i) => {
    const p = per[i];
    if (!p.sp.length) return;
    const k = Math.max(1, Math.round(0.3 * fps));
    const flags = [];
    if (q(p.turn, 1) > 45) flags.push('TURN');
    if (q(p.side, 0.9) > 0.35) flags.push('SLIDE');
    if (mean(p.side) > 1.3 * mean(p.push) && q(p.side, 0.5) > 0.1) flags.push('PAN'); // (0.1: the Ricks Clips median pan, camera.md)
    if (flags.length) bad++;
    console.log(`${String(i).padStart(4)}  ${s.from.toFixed(2).padStart(5)}  ${(w.shots[i + 1]?.from ?? N / fps).toFixed(2).padStart(5)}   `
      + `${q(p.turn, 0.9).toFixed(0).padStart(4)} / ${q(p.turn, 1).toFixed(0).padStart(4)}     ${q(p.side, 0.5).toFixed(3)} / ${q(p.side, 0.9).toFixed(3)}    `
      + `${q(p.push, 0.5).toFixed(3)}    ${mean(p.sp.slice(0, k)).toFixed(2)}  ${mean(p.sp.slice(-k)).toFixed(2)}  ${p.t[p.sp.indexOf(Math.max(...p.sp))].toFixed(2).padStart(6)} s  ${flags.join(',').padEnd(14)}  ${s.name.slice(0, 48)}`);
  });
  if (checkOcc) {
    const { checkOcclusion } = await import('../src/kit/stage/framing.js');
    const occ = checkOcclusion(w.g, w.cameraAt, { from: 0, to: N / fps, fps: 4 });
    if (occ.length) {
      bad++;
      console.log(`OCCLUSION: ${occ.length} sampled frame(s) blocked (first at t=${occ[0].t}s, dist=${occ[0].dist}m/${occ[0].totalDist}m, blocker=${occ[0].blocker})`);
    } else {
      console.log('occlusion: clear');
    }
  }
  console.log(bad ? `${bad} shot(s) flagged` : 'no shot flagged');
} finally {
  if (!hadTs) fs.rmSync(TS, { force: true });
}
process.exit(bad ? 1 : 0);
