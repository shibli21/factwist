// Load a video (videos/NNN-slug) or a gym scene (an id starting 'gym-', from src/gym/*.video.js) in bun, without a
// browser: the same scene code the render runs, with canvas drawing stubbed. Used by the checks that run before any
// render (flightcheck.mjs, spatialcheck.mjs, preflight.mjs).
//   const { v, label, done } = await loadScene('027-irelands-worst-driver');   ... finally done()
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const VIDEOS = path.resolve(HERE, '../../videos');
export const GYM = path.resolve(HERE, '../src/gym');

// where a scene's code lives, or null
export function sceneFile(id) {
  if (!id) return null;
  if (id.startsWith('gym-')) {
    for (const f of fs.readdirSync(GYM).filter((x) => x.endsWith('.video.js'))) {
      if (new RegExp(`id:\\s*['"]${id.replace(/[-]/g, '\\-')}['"]`).test(fs.readFileSync(path.join(GYM, f), 'utf8'))) return path.join(GYM, f);
    }
    return null;
  }
  const f = path.join(VIDEOS, id, 'video.js');
  return fs.existsSync(f) ? f : null;
}

function stubCanvas() {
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
}

export async function loadScene(id) {
  const file = sceneFile(id);
  if (!file) throw new Error(`No scene "${id}": give a videos/ folder name (NNN-slug) or a gym id (gym-...)`);
  // the places import '@kit/...' (a webpack alias in Remotion); bun reads the same alias from a tsconfig next to them,
  // written for this run only
  const TS = path.join(VIDEOS, 'tsconfig.json');
  const hadTs = fs.existsSync(TS);
  if (!hadTs) fs.writeFileSync(TS, JSON.stringify({ compilerOptions: { baseUrl: '.', paths: { '@kit/actor': ['../engine/src/kit/actor/index.js'], '@kit/physics': ['../engine/src/kit/physics/index.js'], '@kit/*': ['../engine/src/kit/*'] } } }));
  stubCanvas();
  const mod = await import(pathToFileURL(file).href);
  const v = id.startsWith('gym-') ? [mod.default, ...Object.values(mod)].find((x) => x && x.id === id) : mod.default;
  if (typeof v.prepare === 'function') await v.prepare(); // (Rapier WASM, for a scene that bakes physics)
  return { v, file, label: id, done: () => { if (!hadTs) fs.rmSync(TS, { force: true }); } };
}
