// 033: the video's own props. The sand wall (a height field whose breach is a pure function of t), the pump pontoon
// (the hero prop: a water cannon on a float), inflatable boats, palms, the sand-table model, held props.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, scatter, drum, crate } from '@kit/toy/parts.js';

export const SAND = '#d8c6a4', WET = '#8f6a45', CANAL = '#2a8c8f';
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const memo = new Map();
const once = (k, f) => (memo.has(k) ? memo.get(k) : (memo.set(k, f()), memo.get(k)));

// sand with mottling, wind ripples and grit
export function sandTex(seed = 2, base = SAND, repeat = [30, 30]) {
  return once(`sand|${seed}|${base}|${repeat}`, () => {
    const r = rng(seed), col = new THREE.Color();
    return canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) {
        col.set(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.12, (r() - 0.5) * 0.1);
        c.fillStyle = `rgba(${col.r * 255 | 0},${col.g * 255 | 0},${col.b * 255 | 0},0.18)`;
        c.beginPath(); c.ellipse(r() * w, r() * h, 30 + r() * 90, 20 + r() * 50, r() * 3, 0, 6.283); c.fill();
      }
      c.lineWidth = 2.2;
      for (let i = 0; i < 34; i++) {
        const y = r() * h, x = r() * w, l = 80 + r() * 160;
        c.strokeStyle = `rgba(130,95,60,${0.06 + r() * 0.07})`;
        c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y - 8, x + l * 0.7, y + 8, x + l, y); c.stroke();
      }
      for (let i = 0; i < 2600; i++) {
        const v = r();
        c.fillStyle = v < 0.5 ? 'rgba(120,88,58,0.35)' : 'rgba(255,240,210,0.35)';
        c.fillRect(r() * w, r() * h, 1.5 + r() * 2, 1.5 + r() * 2);
      }
    }, { repeat });
  });
}

// ---- the sand wall ------------------------------------------------------------------------------------------------
// Runs along x. Its toe stands in the water at z = toe (water level y = 0); its steep face rises toward -z to the
// crest, then a back slope down to the desert at y = ground. breaches: [{ x, w, t0, t1, slump }] a gap washed
// through it between t0 and t1 (w = half width at the end, m). Everything about it is a function of t.
export function makeSandWall({ x0 = -120, x1 = 120, toe = -14, H = 10, face = 7, crest = 3, back = 9, ground = 2.2, depth = 60, breaches = [], seed = 3, fine = [-30, 30] } = {}) {
  // profile across: d = distance from the toe into the bank (toward -z)
  const prof = (d) => {
    if (d < 0) return -1.2 + d * 0.05;
    if (d < face) { const u = d / face; return -0.8 + (H + 0.8) * (1 - Math.pow(1 - u, 1.25)) * (0.94 + 0.06 * u); }
    if (d < face + crest) return H + 0.15 * Math.sin((d - face) * 2);
    if (d < face + crest + back) { const u = (d - face - crest) / back; return H + (ground - H) * smooth(u); }
    return ground + 0.6 * Math.sin(d * 0.21) * Math.sin(d * 0.07 + 1);
  };
  // the washed-out gap: a muddy ramp from the water up to the desert
  const mud = (d) => (d < 0 ? -1.2 : Math.min(ground, -0.5 + d * 0.16));
  // x samples: fine near the breaches, coarse elsewhere; d samples: fine on the face
  const xs = [];
  for (let x = x0; x <= x1 + 1e-6;) { xs.push(x); x += x > fine[0] && x < fine[1] ? 0.45 : 1.6; }
  const ds = [];
  for (let d = -6; d <= depth + 1e-6;) { ds.push(d); d += d < face + crest + 1 ? 0.35 : d < face + crest + back + 2 ? 0.8 : 3; }
  const nx = xs.length, nd = ds.length;
  const r = rng(seed);
  const bump = new Float32Array(nx * nd);
  for (let i = 0; i < bump.length; i++) bump[i] = (r() - 0.5);
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(nx * nd * 3), col = new Float32Array(nx * nd * 3), uv = new Float32Array(nx * nd * 2);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const idx = [];
  for (let i = 0; i < nx - 1; i++) for (let j = 0; j < nd - 1; j++) {
    const a = i * nd + j, b = (i + 1) * nd + j;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  geo.setIndex(idx);
  const dry = new THREE.Color('#ffffff'), wet = new THREE.Color('#9c8170'), damp = new THREE.Color('#d9c4ad'), tmp = new THREE.Color();
  // a breach: from t0 the jets wash out the lower face (an undercut notch); at tb the upper face breaks and slides
  // down (stage 2), then the gap widens to w by t1. A(x, d, t) is how far the surface at (x, d) has gone to mud.
  const span = face + crest + back;
  const shapeX = (x, b, w) => { const s = Math.abs(x - b.x) / w; return s >= 1 ? 0 : Math.pow(1 - s * s, 0.45); };
  const amount = (x, d, t) => {
    let A = 0;
    for (const b of breaches) {
      if (t <= b.t0) continue;
      const k1 = smooth((t - b.t0) / (b.tb - b.t0)), low = 1 - smooth((d - 0.3 * face) / (0.3 * face));
      const a1 = k1 * shapeX(x, b, 1.2 + (b.w1 ?? 3.2) * Math.pow(k1, 0.6)) * low;
      const k2 = smooth((t - b.tb) / 0.9), k3 = smooth((t - b.tb) / (b.t1 - b.tb));
      const a2 = Math.min(1, k2 * shapeX(x, b, (b.w1 ?? 3.2) + 0.6 + (b.w - (b.w1 ?? 3.2)) * Math.pow(k3, 0.8)) * (1.15 - 0.15 * smooth(d / span)));
      A = Math.max(A, a1, a2);
    }
    return Math.min(1, A);
  };
  const cutAt = (x, t) => amount(x, face * 0.8, t);
  const height = (x, d, t, i, j) => {
    const base = prof(d) + (d > -1 && d < span ? 0.07 : 0.2) * bump[i * nd + j];
    const A = amount(x, d, t);
    if (A <= 0) return base;
    const m = mud(d) + 0.12 * bump[i * nd + j];
    return Math.min(base, base + (m - base) * A);
  };
  const zOf = (d) => toe - d;
  let lastKey = null;
  function build(t) {
    const key = breaches.map((b) => (t <= b.t0 ? 0 : t >= b.t1 + 1 ? 'end' : Math.round(t * 30))).join('|');
    if (key === lastKey) return;
    lastKey = key;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nd; j++) {
      const v = i * nd + j, x = xs[i], d = ds[j], y = height(x, d, t, i, j);
      pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = zOf(d);
      uv[v * 2] = x / 3.5; uv[v * 2 + 1] = (zOf(d) - y * 0.9) / 3.5;
      const c = amount(x, d, t), wetness = Math.max(smooth((0.7 - y) / 0.9), Math.min(1, c * 1.6) * smooth((H * 0.75 - y) / (H * 0.6)) * 0.95);
      const gully = d > 0 && d < face ? 0.35 * Math.pow(Math.max(0, Math.sin(x * 0.83 + Math.sin(x * 0.21) * 2)), 6) * smooth(d / 2) : 0;
      tmp.copy(dry).lerp(damp, 0.15 + 0.1 * bump[v] + 0.2 * smooth((y - 3) / -3) + gully).lerp(wet, wetness);
      col[v * 3] = tmp.r; col[v * 3 + 1] = tmp.g; col[v * 3 + 2] = tmp.b;
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
    geo.attributes.uv.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  }
  build(-1e9);
  const tex = sandTex(seed, SAND, [1, 1]).clone();
  tex.needsUpdate = true;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const mesh = M(geo, new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.93, metalness: 0 }), { cast: true });
  const g = new THREE.Group();
  g.add(mesh);
  return {
    g, mesh, prof, cutAt, amount, toe, H, face,
    heightAt: (x, d, t) => { const base = prof(d), A = amount(x, d, t); return Math.min(base, base + (mud(d) - base) * A); },
    update(t) { build(t); },
  };
}

// lumps of the face that break off and slide down into the water at tb (the "face that broke apart and slid down").
// Before tb each sits flush in the face, the same sand; after, it tumbles to the toe and slowly melts in the water.
export function slumpChunks(wall, { x, w = 3, tb = 0, n = 9, seed = 5 } = {}) {
  const g = new THREE.Group(), r = rng(seed), list = [];
  const mat = new THREE.MeshStandardMaterial({ map: sandTex(seed + 1, SAND, [1, 1]), roughness: 0.95 });
  for (let i = 0; i < n; i++) {
    const s = 0.6 + r() * 0.8, xi = x + (r() - 0.5) * 2 * w, d = wall.face * (0.6 + r() * 0.38) + s * 1.1; // buried in the face until it breaks away
    const geo = new THREE.SphereGeometry(s, 14, 10);
    const p = geo.attributes.position, sq = [1 + (r() - 0.5) * 0.4, 0.55 + r() * 0.2, 0.8 + (r() - 0.5) * 0.3];
    for (let k = 0; k < p.count; k++) { const w = 1 + 0.12 * Math.sin(p.getX(k) * 5 + i) * Math.cos(p.getZ(k) * 4); p.setXYZ(k, p.getX(k) * sq[0] * w, p.getY(k) * sq[1] * w, p.getZ(k) * sq[2] * w); }
    geo.computeVertexNormals();
    const m = M(geo, mat);
    g.add(m);
    const y0 = wall.prof(d - s * 1.1) - s * 0.9;
    list.push({ m, xi, d, s, y0, delay: r() * 0.35, spin: [(r() - 0.5) * 3, (r() - 0.5) * 2, (r() - 0.5) * 3], rest: -1.6 - r() * 2.5 });
  }
  return {
    g,
    update(t) {
      for (const c of list) {
        const a = t - tb - c.delay;
        const k = a <= 0 ? 0 : Math.min(1, a / 1.1); // slides down the face in about a second
        const e = k * k * (1.6 - 0.6 * k);
        const d = c.d + (c.rest - c.d) * e, y = c.y0 + (-0.5 - c.y0) * e;
        const melt = a > 1.1 ? Math.max(0.25, 1 - (a - 1.1) * 0.12) : 1;
        c.m.position.set(c.xi, y - (1 - melt) * c.s * 0.6, wall.toe - d);
        c.m.rotation.set(c.spin[0] * e, c.spin[1] * e, c.spin[2] * e);
        c.m.scale.setScalar(melt);
        c.m.visible = a < 14;
      }
    },
  };
}

// ---- the pump pontoon: a water cannon on a float ---------------------------------------------------------------------
// Deck on drum floats; a petrol engine (fins, flywheel, exhaust) driving a red pump with a pressure gauge; a suction
// pipe into the canal; a brass manifold; hoses to a monitor nozzle on a swivel. Deck top at y = 0.62 (floats in the
// water at y = 0). Front (where the monitor aims) is -z. userData: nozzle (local), exhaust (local), deckY.
export function pumpPontoon({ seed = 1, monitor = true, hull = '#3f6f8a' } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const DY = 0.62, Wd = 2.8, Ld = 4.6;
  const deck = M(rbox(Wd, 0.1, Ld, 0.02), mapped(plankDeck(seed), 0.85), { at: [0, DY - 0.05, 0] });
  g.add(deck);
  for (const s of [-1, 1]) g.add(M(rbox(0.12, 0.2, Ld + 0.08, 0.02), paint(hull, { roughness: 0.4 }), { at: [s * (Wd / 2 + 0.02), DY - 0.12, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(Wd + 0.2, 0.2, 0.12, 0.02), paint(hull, { roughness: 0.4 }), { at: [0, DY - 0.12, s * (Ld / 2 + 0.02)] }));
  // floats: drums lying along z, half in the water
  for (const x of [-0.95, 0.95]) for (const z of [-1.5, 0, 1.5]) {
    const f = drum(['#c44140', '#e2a52c', '#c44140'][(z / 1.5 + 1) | 0], 1.35, 0.3);
    f.rotation.x = Math.PI / 2;
    at(f, x, 0.18, z + 0.67); f.rotation.x = -Math.PI / 2;
    g.add(f);
  }
  // engine: block with cooling fins, a flywheel with spokes, an exhaust stack with a cap
  const eng = new THREE.Group();
  eng.position.set(0.55, DY, 1.15);
  g.add(eng);
  eng.add(M(rbox(0.9, 0.55, 0.7, 0.05), paint('#3c6b4a', { roughness: 0.35 }), { at: [0, 0.38, 0] }));
  eng.add(M(rbox(1.0, 0.1, 0.8, 0.02), iron(), { at: [0, 0.06, 0] }));
  for (let i = 0; i < 6; i++) eng.add(M(rbox(0.04, 0.32, 0.74, 0.01), steel(0.35), { at: [-0.3 + i * 0.12, 0.78, 0] }));
  const fly = G(M(cyl(0.34, 0.07, 32), iron(0.3), { rot: [0, 0, Math.PI / 2] }), M(new THREE.TorusGeometry(0.34, 0.035, 8, 32), steel(0.25), { rot: [0, Math.PI / 2, 0] }));
  for (let k = 0; k < 5; k++) fly.add(M(rbox(0.03, 0.56, 0.05, 0.01), steel(0.3), { rot: [(k / 5) * Math.PI, 0, 0] }));
  fly.position.set(0.52, 0.42, 0);
  eng.add(fly);
  eng.add(M(cyl(0.06, 1.3, 12), iron(0.45), { at: [-0.25, 1.1, -0.15] }), M(cyl(0.1, 0.06, 14), iron(0.4), { at: [-0.25, 1.78, -0.15] }));
  eng.add(M(cyl(0.12, 0.22, 16), paint('#c44140'), { at: [0.25, 0.75, 0.25] })); // fuel tank cap
  // pump: a red volute with a brass gauge, a suction pipe over the side into the water
  const pump = new THREE.Group();
  pump.position.set(-0.55, DY, 1.05);
  g.add(pump);
  pump.add(M(cyl(0.38, 0.4, 28), paint('#c8402f', { roughness: 0.3 }), { at: [0, 0.42, 0], rot: [0, 0, Math.PI / 2] }));
  pump.add(M(new THREE.TorusGeometry(0.38, 0.03, 8, 28), brass(0.25), { at: [0.2, 0.42, 0], rot: [0, Math.PI / 2, 0] }), M(new THREE.TorusGeometry(0.38, 0.03, 8, 28), brass(0.25), { at: [-0.2, 0.42, 0], rot: [0, Math.PI / 2, 0] }));
  pump.add(M(rbox(0.6, 0.12, 0.6, 0.02), iron(), { at: [0, 0.06, 0] }));
  pump.add(M(cyl(0.05, 0.6, 12), steel(0.3), { at: [0.55, 0.42, 0], rot: [0, 0, Math.PI / 2] })); // drive shaft to the engine
  const gauge = G(M(cyl(0.11, 0.05, 24), brass(0.18), { rot: [Math.PI / 2, 0, 0] }), M(new THREE.CircleGeometry(0.09, 24), matte('#f4efe2', 0.5), { at: [0, 0, 0.027], cast: false }), M(rbox(0.012, 0.075, 0.006, 0.002), paint('#c44140'), { at: [0.02, 0.02, 0.032], rot: [0, 0, -0.7], cast: false }));
  gauge.position.set(0, 0.95, 0.05);
  pump.add(gauge, M(cyl(0.02, 0.15, 8), brass(0.25), { at: [0, 0.85, 0.05] }));
  // suction pipe: down over the starboard side into the canal, with a strainer
  g.add(M(pipe([[-0.55, DY + 0.42, 1.25], [-1.0, DY + 0.5, 1.5], [-1.55, DY + 0.3, 1.6], [-1.75, -0.2, 1.6], [-1.8, -1.0, 1.6]], 0.09, 10, 40), matte('#2c2f2a', 0.55)));
  for (const y of [DY + 0.05, -0.4]) g.add(M(new THREE.TorusGeometry(0.1, 0.025, 8, 16), brass(0.25), { at: [-1.72, y, 1.6], rot: [Math.PI / 2, 0, 0] }));
  // manifold and hoses forward to the monitor
  g.add(M(cyl(0.09, 0.7, 14), brass(0.2), { at: [-0.55, DY + 0.42, 0.55] , rot: [Math.PI / 2, 0, 0] }));
  for (const x of [-0.7, -0.4]) g.add(M(cyl(0.05, 0.12, 10), brass(0.2), { at: [x, DY + 0.5, 0.22] }));
  const hoseM = matte('#b8452e', 0.6);
  const nozzleAt = [0.15, DY + 1.25, -1.6];
  if (monitor) {
    g.add(M(pipe([[-0.55, DY + 0.42, 0.2], [-0.5, DY + 0.1, -0.3], [-0.1, DY + 0.08, -0.9], [0.15, DY + 0.08, -1.3]], 0.07, 10, 40), hoseM));
    // monitor: a swivel post, a brass elbow, a tapered barrel with a hand wheel
    const mon = new THREE.Group();
    mon.position.set(0.15, DY, -1.6);
    g.add(mon);
    mon.add(M(cyl(0.16, 0.1, 18), iron(), { at: [0, 0.05, 0] }), M(cyl(0.09, 0.7, 14), paint('#c8402f'), { at: [0, 0.45, 0] }), M(new THREE.TorusGeometry(0.11, 0.025, 8, 18), brass(0.2), { at: [0, 0.82, 0], rot: [Math.PI / 2, 0, 0] }));
    const barrel = G(M(cyl(0.05, 0.9, 14, 0.09), brass(0.16), { at: [0, 0.45, 0] }), M(cyl(0.06, 0.08, 12), steel(0.2), { at: [0, 0.92, 0] }), M(new THREE.TorusGeometry(0.12, 0.016, 6, 20), steel(0.3), { at: [0, 0.18, 0] }));
    barrel.position.set(0, 0.88, 0);
    barrel.rotation.x = -1.2; // aims forward and up (toward -z)
    mon.add(barrel);
    g.userData.barrel = barrel;
    nozzleAt[1] = DY + 0.88 + Math.cos(1.2) * 0.96; nozzleAt[2] = -1.6 - Math.sin(1.2) * 0.96;
  }
  // a second hose flaked on deck for a hand line, rails, cleats, a rope coil, a fuel can, a tool box
  for (let k = 0; k < 3; k++) g.add(M(new THREE.TorusGeometry(0.32 - k * 0.07, 0.035, 8, 26), hoseM, { at: [0.9, DY + 0.04 + k * 0.05, -0.4], rot: [Math.PI / 2, 0, 0] }));
  for (const [x, z] of [[-1.3, -2.15], [1.3, -2.15], [-1.3, 2.15], [1.3, 2.15], [1.3, 0], [-1.3, -0.9]]) g.add(M(cyl(0.025, 0.7, 8), steel(0.3), { at: [x, DY + 0.35, z] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.02, 4.3, 8), steel(0.3), { at: [s * 1.3, DY + 0.68, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const [x, z] of [[-1.15, -2.1], [1.15, 2.1]]) g.add(M(rbox(0.22, 0.06, 0.07, 0.02), iron(0.3), { at: [x, DY + 0.04, z] }));
  for (let k = 0; k < 4; k++) g.add(M(new THREE.TorusGeometry(0.2, 0.025, 6, 20), matte('#d8c48f', 0.9), { at: [-0.9, DY + 0.03 + k * 0.045, -1.7], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(0.3, 0.42, 0.18, 0.03), paint('#e2a52c'), { at: [1.05, DY + 0.21, 1.9] }), M(cyl(0.03, 0.06, 8), brass(0.3), { at: [1.12, DY + 0.45, 1.9] }));
  g.add(M(rbox(0.55, 0.22, 0.28, 0.02), paint('#2f5d8a'), { at: [-0.2, DY + 0.11, 2.0] }), M(rbox(0.3, 0.03, 0.04, 0.01), steel(0.3), { at: [-0.2, DY + 0.25, 2.0] }));
  g.userData = { ...g.userData, nozzle: nozzleAt, exhaust: [0.55 - 0.25, DY + 1.85, 1.15 - 0.15], deckY: DY, fly };
  return g;
}
function plankDeck(seed) {
  return once('deck' + seed, () => canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed + 40);
    for (let i = 0; i < 8; i++) {
      const v = 0.85 + r() * 0.25;
      c.fillStyle = `rgb(${158 * v | 0},${122 * v | 0},${84 * v | 0})`; c.fillRect(i * 32, 0, 32, h);
      c.fillStyle = 'rgba(60,40,25,0.55)'; c.fillRect(i * 32, 0, 2, h);
      for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(90,60,35,0.2)'; c.fillRect(i * 32 + 4 + r() * 24, r() * h, 1.5, 30 + r() * 60); }
    }
  }, { repeat: [2, 3] }));
}

// ---- an inflatable assault boat (olive), seen from any side. Floor at y = 0.18, tubes round the edge. +x forward.
export function rubberBoat({ color = '#5f6b45', L = 4.4, W = 1.7, seed = 1 } = {}) {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([[L / 2, 0, 0], [L / 2 - 0.5, 0, W / 2], [-L / 2 + 0.3, 0, W / 2], [-L / 2, 0, W / 2 - 0.25], [-L / 2, 0, -W / 2 + 0.25], [-L / 2 + 0.3, 0, -W / 2], [L / 2 - 0.5, 0, -W / 2]].map((p) => new THREE.Vector3(...p)), true, 'catmullrom', 0.5);
  const tube = M(new THREE.TubeGeometry(curve, 60, 0.26, 12, true), paint(color, { roughness: 0.55, clearcoat: 0.3 }), { at: [0, 0.26, 0] });
  g.add(tube);
  const floor = M(new THREE.ShapeGeometry(new THREE.Shape(curve.getPoints(40).map((p) => new THREE.Vector2(p.x, p.z)))), matte('#3f4632', 0.8), { rot: [Math.PI / 2, 0, 0], at: [0, 0.1, 0] });
  g.add(floor);
  // a grab line along the tube, seams, a bow patch, two thwart seats
  g.add(M(new THREE.TubeGeometry(curve, 60, 0.018, 6, true), matte('#d8c48f', 0.9), { at: [0, 0.48, 0], scale: [1.0, 1, 1.0] }));
  for (const x of [-0.6, 0.6]) g.add(M(rbox(0.3, 0.06, W - 0.2, 0.02), matte('#4a5038', 0.8), { at: [x, 0.3, 0] }));
  g.add(M(new THREE.SphereGeometry(0.27, 14, 10), paint(color, { roughness: 0.55, clearcoat: 0.3 }), { at: [L / 2 - 0.15, 0.27, 0], scale: [1.2, 1, 1.6] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.04, 0.06, 10), matte('#2a2d24', 0.6), { at: [0.2, 0.5, s * W / 2] }));
  g.userData.seats = [[0.6, 0.3, 0.45], [0.6, 0.3, -0.45], [-0.6, 0.3, 0.45], [-0.6, 0.3, -0.45]];
  return g;
}
// a paddle (held prop: inked)
export function paddle() {
  return G(ink(M(cyl(0.02, 1.2, 8), matte('#a8794a', 0.8), { at: [0, 0.2, 0] }), 0.008), ink(M(rbox(0.16, 0.36, 0.025, 0.02), matte('#8a6a3a', 0.8), { at: [0, -0.52, 0] }), 0.01));
}

// ---- a date palm: a leaning ringed trunk and a crown of drooping fronds
export function palm(h = 7, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), lean = (r() - 0.5) * 0.5;
  const pts = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new THREE.Vector3(Math.sin(lean) * h * u * u * 0.4, h * u, 0)); }
  const trunkC = new THREE.CatmullRomCurve3(pts);
  g.add(M(new THREE.TubeGeometry(trunkC, 24, 0.2, 8), matte('#8a6a4a', 0.95)));
  for (let i = 1; i < 14; i++) { const p = trunkC.getPoint(i / 14); g.add(M(new THREE.TorusGeometry(0.21, 0.035, 5, 10), matte('#6f5238', 0.95), { at: [p.x, p.y, p.z], rot: [Math.PI / 2, 0, 0] })); }
  const top = trunkC.getPoint(1), greens = ['#4f7a3a', '#5f8a40', '#6c9446', '#3f6a32'];
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * Math.PI * 2 + r() * 0.3, len = 2.6 + r() * 1.0, droop = 0.7 + r() * 0.5;
    const f = new THREE.Group();
    const leafPts = [];
    for (let i = 0; i <= 6; i++) { const u = i / 6; leafPts.push(new THREE.Vector3(u * len, Math.sin(u * 1.6) * 0.9 - u * u * droop * 2.2, 0)); }
    const c = new THREE.CatmullRomCurve3(leafPts);
    f.add(M(new THREE.TubeGeometry(c, 10, 0.04, 5), matte('#6f8a3a', 0.9)));
    // leaflets: a flat strip that narrows to the tip
    const geo = new THREE.BufferGeometry(), v = [], id = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, p = c.getPoint(u), w = 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.15));
      v.push(p.x, p.y + 0.02, -w, p.x, p.y - 0.12 * w, 0, p.x, p.y + 0.02, w);
      if (i) { const b = (i - 1) * 3; id.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5); }
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(id); geo.computeVertexNormals();
    f.add(M(geo, new THREE.MeshStandardMaterial({ color: greens[k % 4], roughness: 0.8, side: THREE.DoubleSide })));
    f.position.copy(top);
    f.rotation.set(0, a, 0);
    g.add(f);
  }
  for (let k = 0; k < 5; k++) g.add(M(new THREE.SphereGeometry(0.09, 8, 6), matte('#c27a2a', 0.6), { at: [top.x + Math.cos(k) * 0.25, top.y - 0.3, Math.sin(k) * 0.25] }));
  return g;
}

// ---- held props (inked) ---------------------------------------------------------------------------------------------
// a tin water jug with a spout and a handle (Youssef's prop at the meeting)
export function jug() {
  const g = new THREE.Group();
  g.add(ink(M(lathe([[0, 0], [0.085, 0], [0.095, 0.05], [0.09, 0.15], [0.065, 0.22], [0.07, 0.24], [0, 0.24]], 24), metal2('#b9c4c9')), 0.008));
  g.add(ink(M(cyl(0.018, 0.14, 8, 0.03), metal2('#b9c4c9'), { at: [0.1, 0.17, 0], rot: [0, 0, -0.9] }), 0.006));
  g.add(ink(M(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI), metal2('#9aa6ab'), { at: [-0.09, 0.13, 0], rot: [0, 0, Math.PI / 2] }), 0.006));
  g.add(M(new THREE.CircleGeometry(0.066, 20), new THREE.MeshPhysicalMaterial({ color: '#5fb6d6', roughness: 0.05, clearcoat: 1 }), { at: [0, 0.232, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  return g;
}
const metal2 = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.25, metalness: 0.9 });
// a pair of field binoculars (held prop)
export function binocs() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) g.add(ink(M(cyl(0.032, 0.13, 12), matte('#2a2d26', 0.6), { at: [s * 0.04, 0, 0], rot: [Math.PI / 2, 0, 0] }), 0.006));
  g.add(M(rbox(0.05, 0.03, 0.05, 0.01), matte('#2a2d26', 0.6)));
  return g;
}
// a buff folder with a typed tab (handed to the commanders)
export function folder(text = 'WATER') {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.32, 0.02, 0.24, 0.005), matte('#d9b878', 0.8)), 0.006));
  g.add(M(new THREE.PlaneGeometry(0.2, 0.07), mapped(canvasTex(256, 90, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2430'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    c.fillStyle = '#2a2430'; c.font = '800 54px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 2);
  }), 0.7), { at: [0, 0.012, 0.02], rot: [-Math.PI / 2, 0, 0], cast: false }));
  return g;
}

// ---- the sand-table model of the canal (on the meeting-room table) --------------------------------------------------
// A wooden tray with a glossy blue canal, a scale copy of the wall (the same shape as the real one, at SCALE), dunes
// behind it and the green west bank with tiny palms. Built in model space and scaled into the tray. Tray top y = 0.
export const MODEL_SCALE = 0.028;
export function sandModel({ len = 1.9, wid = 1.2, seed = 4 } = {}) {
  const g = new THREE.Group();
  const S = MODEL_SCALE;
  // tray
  const wood = matte('#7a4a2a', 0.6);
  g.add(M(rbox(len + 0.12, 0.08, wid + 0.12, 0.02), wood, { at: [0, -0.04, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(len + 0.16, 0.12, 0.06, 0.015), wood, { at: [0, 0.02, s * (wid / 2 + 0.06)] }), M(rbox(0.06, 0.12, wid + 0.18, 0.015), wood, { at: [s * (len / 2 + 0.08), 0.02, 0] }));
  for (const s of [-1, 1]) for (const z of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.016, 8, 6), brass(0.25), { at: [s * (len / 2 + 0.08), 0.085, z * (wid / 2 + 0.06)] }));
  // the landscape, in model space (metres of the real thing), scaled down
  const land = new THREE.Group();
  land.scale.setScalar(S);
  land.position.y = 0.04;
  g.add(land);
  const X = len / 2 / S, Z = wid / 2 / S; // half extents in model space
  const wall = makeSandWall({ x0: -X, x1: X, toe: -3, depth: Z - 3 - 0.2, breaches: [], seed, fine: [-X, -X] });
  land.add(wall.g);
  const water = M(new THREE.PlaneGeometry(2 * X, 9), new THREE.MeshPhysicalMaterial({ color: CANAL, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 }), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.3, 1.4], cast: false });
  land.add(water);
  // the west bank: a green strip with palms and a road
  const west = M(rbox(2 * X, 2.6, Z - 5.9, 0.4), matte('#8b9a5a', 0.9), { at: [0, -1.4, 5.9 + (Z - 5.9) / 2] });
  land.add(west, M(new THREE.PlaneGeometry(2 * X, 1.4), matte('#b9a682', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.02, 9], cast: false }));
  const r = rng(seed + 9);
  for (let i = 0; i < 9; i++) { const p = palm(3 + r() * 1.5, seed + i); p.scale.setScalar(0.9); land.add(at(p, -X + 2 + r() * (2 * X - 4), 0, 11 + r() * (Z - 12))); }
  // cards: SUEZ CANAL on a little flag post at the corner
  g.userData = { wall, water, land };
  return g;
}
