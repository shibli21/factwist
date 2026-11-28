// 014's own props and people: a toy camel, the people of 1883-84 New York, a crowd caster, the wooden stairs,
// loose hats, banners and posters, the river set (bridge, water, shores, cities, boats) shared by two places.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, plankTex, signTex, pebbles, rng } from '@kit/toy/parts.js';
import { makeStickman } from '@kit/actor';
import { makeBrooklynBridge, makeWater, makeCity, steamer, schooner, tug, ashlarTex, TX, AX, END, WATER, LAND, SHORE, STONE, STONE_DK } from './bridge.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const HEAVY = 'Archivo Black, "Arial Black", Impact, sans-serif';

// ---- people ------------------------------------------------------------------------------------------------------
export const BARNUM = { costume: { kind: 'suit', jacket: '#6a2c44', tie: '#f2b24a', shirt: '#f6f1e4', square: '#f2b24a' }, hat: 'topper', hatOpt: { color: '#1d1c24', band: '#8a2a34' }, hair: 'side', hairColor: '#e2dcd2' };
export const OFFICIAL = { costume: { kind: 'suit', jacket: '#2f3b52', tie: '#7a2f2b' }, glasses: true, moustache: true, hair: 'side', hairColor: '#6a5440' };
const JACKETS = ['#3d4a66', '#5a4636', '#2f3b52', '#6b4a2e', '#4a5a48', '#3a3440', '#7a5a3a', '#384a5e'];
const TIES = ['#b5342c', '#2f6a4e', '#c9a24a', '#5a2a5a', '#2a3a6a'];
const DRESSES = ['#5f7fb0', '#a3485a', '#3f6a5a', '#8a6a9a', '#b86a3a', '#4a5a8a', '#9a3a3a', '#6a8a5a'];
const HAIRS = ['#3a2a20', '#6a4428', '#22201e', '#8a5a2e', '#4a3020', '#a0703a', '#2b2420'];
const MEN_HATS = [['fedora', { color: '#2a2622', band: '#14100e' }], ['topper', { color: '#1d1c24', band: '#2a2a30' }], ['fedora', { color: '#5a4a3a' }], ['cap', { color: '#4a4a52', band: '#2a2a30' }], ['fedora', { color: '#3a3430' }]];
// a varied New Yorker of the 1880s: men in suits and hats, women in dresses with their hair up
export function townLook(i, seed = 1) {
  const k = i * 7 + seed * 13, woman = (k % 5) === 1 || (k % 5) === 3;
  if (woman) return { costume: { kind: 'dress', color: DRESSES[k % DRESSES.length], cardigan: (k % 3) ? false : '#efe4cc', print: '#f3e6c8' }, hair: 'bun', hairColor: HAIRS[(k * 3) % HAIRS.length] };
  const [hat, hatOpt] = MEN_HATS[k % MEN_HATS.length];
  return { costume: { kind: 'suit', jacket: JACKETS[k % JACKETS.length], tie: TIES[(k * 5) % TIES.length] }, hat, hatOpt, hairColor: HAIRS[k % HAIRS.length], moustache: k % 4 === 0 };
}
// cast a list of spots: [x, y, z, yaw] -> roles named `${name}${i}`
export function castCrowd(cast, name, spots, { seed = 1, face = 'calm', look = townLook } = {}) {
  return spots.map(([x, y, z, yaw], i) => cast.add(`${name}${i}`, makeStickman(look(i, seed)), { at: [x, y, z], yaw, face, seed: i * 3.7 + seed }));
}
// a distant crowd: many tiny two-tone figures in one instanced mesh each for bodies, heads and hats
export function farCrowd(spots, { seed = 1, scale = 1, mood = 'happy' } = {}) {
  const g = new THREE.Group(), r = rng(seed), col = new THREE.Color();
  const body = new THREE.InstancedMesh(lathe([[0, 0], [0.17, 0], [0.22, 0.12], [0.23, 0.32], [0.2, 0.46], [0.13, 0.52], [0, 0.54]], 10), matte('#ffffff', 0.85), spots.length);
  const legs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.6, 0.1), matte('#2a2430', 0.9), spots.length);
  // a face drawn on the head's front (+z at u = 0.25 of a sphere's map)
  const faceTex = canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#f6efe4'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#130c10';
    for (const dx of [-15, 15]) { c.beginPath(); c.ellipse(w * 0.25 + dx, h * 0.45, 5.5, 9, 0, 0, TAU); c.fill(); }
    c.lineWidth = 5; c.strokeStyle = '#130c10'; c.beginPath();
    if (mood === 'worried') {   // wide eyes, slanted brows, a small frown
      for (const dx of [-15, 15]) { c.beginPath(); c.moveTo(w * 0.25 + dx * 1.5, h * (dx < 0 ? 0.2 : 0.14)); c.lineTo(w * 0.25 + dx * 0.5, h * (dx < 0 ? 0.14 : 0.2)); c.stroke(); }
      c.beginPath(); c.arc(w * 0.25, h * 0.7, 11, Math.PI + 0.35, 2 * Math.PI - 0.35); c.stroke();
    } else c.arc(w * 0.25, h * 0.56, 12, 0.35, Math.PI - 0.35), c.stroke();
  });
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.29, 14, 10), mapped(faceTex, 0.8), spots.length);
  const hat = new THREE.InstancedMesh(cyl(0.22, 0.26, 10), matte('#ffffff', 0.85), spots.length);
  const d = new THREE.Object3D();
  const clothes = [...JACKETS, ...DRESSES];
  spots.forEach(([x, y, z, yaw = 0], i) => {
    const s = scale * (0.92 + r() * 0.16);
    d.rotation.set(0, yaw, 0); d.scale.setScalar(s);
    d.position.set(x, y + 0.3 * s, z); d.updateMatrix(); legs.setMatrixAt(i, d.matrix);
    d.position.set(x, y + 0.6 * s, z); d.updateMatrix(); body.setMatrixAt(i, d.matrix);
    body.setColorAt(i, col.set(clothes[Math.floor(r() * clothes.length)]));
    d.position.set(x, y + 1.38 * s, z); d.updateMatrix(); head.setMatrixAt(i, d.matrix);
    const hatOn = r() > 0.35;
    d.position.set(x, y + 1.66 * s, z); d.scale.setScalar(hatOn ? s : 0.001); d.updateMatrix(); hat.setMatrixAt(i, d.matrix);
    hat.setColorAt(i, col.set(r() > 0.5 ? '#2a2622' : '#4a3a30'));
  });
  for (const m of [body, legs, head, hat]) { m.castShadow = false; m.receiveShadow = true; m.instanceMatrix.needsUpdate = true; g.add(m); }
  return g;
}

// ---- a toy camel: one hump or two, long neck, knobbly legs; a pacing gait (both legs of a side move together) ----
export function makeCamel({ size = 1.9, color = '#c9a06a', humps = 1, seed = 1, blanket = null } = {}) {
  const L = size, BALL = new THREE.SphereGeometry(1, 22, 14);
  const fur = paint(color, { roughness: 0.55, clearcoatRoughness: 0.35 });
  const dark = paint(new THREE.Color(color).multiplyScalar(0.8).getStyle(), { roughness: 0.6 });
  const g = new THREE.Group(), body = new THREE.Group();
  g.add(body);
  body.add(M(BALL, fur, { at: [0, 0.8 * L, 0], scale: [0.24 * L, 0.25 * L, 0.46 * L] }));
  const humpZ = humps === 2 ? [0.14, -0.16] : [0];
  for (const z of humpZ) body.add(M(BALL, fur, { at: [0, (humps === 2 ? 0.98 : 1.0) * L, z * L], scale: [0.15 * L, (humps === 2 ? 0.15 : 0.2) * L, (humps === 2 ? 0.13 : 0.22) * L] }));
  if (blanket) body.add(M(new THREE.SphereGeometry(1, 24, 8, 0, TAU, 0, 1.15), new THREE.MeshPhysicalMaterial({ color: blanket, roughness: 0.6, clearcoat: 0.4, side: THREE.DoubleSide }), { at: [0, 0.83 * L, 0], scale: [0.215 * L, 0.215 * L, 0.3 * L] }));
  // the neck: a curved tube up and forward, then the head
  const neckCurve = new THREE.CatmullRomCurve3([[0, 0.86, 0.34], [0, 0.92, 0.52], [0, 1.12, 0.62], [0, 1.28, 0.64]].map(([x, y, z]) => new THREE.Vector3(x * L, y * L, z * L)));
  const neck = new THREE.Group();
  body.add(neck);
  neck.add(M(new THREE.TubeGeometry(neckCurve, 16, 0.09 * L, 12, false), fur));
  const head = new THREE.Group();
  head.position.set(0, 1.3 * L, 0.66 * L);
  neck.add(head);
  head.add(M(BALL, fur, { at: [0, 0, 0.06 * L], scale: [0.075 * L, 0.08 * L, 0.15 * L] }));
  head.add(M(BALL, dark, { at: [0, -0.02 * L, 0.19 * L], scale: [0.06 * L, 0.055 * L, 0.06 * L] }));
  for (const s of [-1, 1]) {
    head.add(M(BALL, paint('#141016', { roughness: 0.08 }), { at: [s * 0.06 * L, 0.035 * L, 0.08 * L], scale: 0.016 * L, cast: false }));
    head.add(M(BALL, fur, { at: [s * 0.055 * L, 0.08 * L, -0.03 * L], scale: [0.015 * L, 0.035 * L, 0.02 * L] }));
  }
  if (blanket) head.add(M(new THREE.TorusGeometry(0.08 * L, 0.012 * L, 6, 16), paint(blanket), { at: [0, 0, 0.08 * L], rot: [0, 0, 0], scale: [1, 1, 1.6] }));
  const legs = [];
  for (const [x, z, front, off] of [[0.1, 0.3, 1, 0], [-0.1, 0.3, 1, 0.5], [0.1, -0.3, 0, 0], [-0.1, -0.3, 0, 0.5]]) {
    const hip = new THREE.Group();
    hip.position.set(x * L * 1.2, 0.72 * L, z * L);
    g.add(hip);
    hip.add(M(cyl(0.05 * L, 0.38 * L, 10, 0.085 * L), fur, { at: [0, -0.17 * L, 0] }));
    const knee = new THREE.Group();
    knee.position.y = -0.36 * L;
    hip.add(knee);
    knee.add(M(BALL, fur, { scale: 0.05 * L }));
    knee.add(M(cyl(0.036 * L, 0.34 * L, 10, 0.042 * L), fur, { at: [0, -0.17 * L, 0] }));
    knee.add(M(BALL, dark, { at: [0, -0.35 * L, 0.02 * L], scale: [0.055 * L, 0.02 * L, 0.07 * L] }));
    legs.push({ hip, knee, front, off });
  }
  const tail = new THREE.Group();
  tail.position.set(0, 0.9 * L, -0.4 * L);
  tail.rotation.x = 0.4;
  body.add(tail);
  tail.add(M(cyl(0.01 * L, 0.25 * L, 6, 0.018 * L), dark, { at: [0, -0.12 * L, 0] }));
  const A = 0.32, DUTY = 0.62, LEG = 0.72 * L, q = seed * 1.9;
  const camel = {
    g, body, head, neck, legs, size: L, stride: (2 * LEG * Math.sin(A)) / DUTY,
    pose({ walk, run, phase = 0, t = 0 } = {}) {
      const w = clamp01(walk ?? run ?? 0), id = 1 - w, a = phase * TAU;
      body.position.y = 0.012 * L * w * Math.cos(2 * a);
      body.rotation.z = 0.04 * w * Math.sin(a);
      neck.rotation.x = 0.06 * w * Math.sin(2 * a + 0.8) + 0.04 * id * Math.sin(t * 0.8 + q);
      head.rotation.y = 0.1 * id * Math.sin(t * 0.6 + q);
      for (const l of legs) {
        const p = phase + l.off - Math.floor(phase + l.off);
        let hipA, knee = 0;
        if (p < DUTY) hipA = -A + (2 * A * p) / DUTY;
        else { const s = (p - DUTY) / (1 - DUTY); hipA = A - 2 * A * smooth(s); knee = 0.7 * Math.sin(Math.PI * s); }
        l.hip.rotation.x = hipA * w;
        l.knee.rotation.x = knee * w;
      }
      tail.rotation.z = 0.25 * Math.sin(t * 1.4 + q);
      return camel;
    },
  };
  camel.pose();
  return camel;
}

// ---- a path the parade follows, and where each animal is on it at a time -------------------------------------
// points [[x, y, z], ...]; at(s) gives { pos, yaw } at distance s along it (straight runs, the corners smoothed)
export function makePath(points) {
  const P = points.map((p) => new THREE.Vector3(...p)), cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1]));
  const len = cum[cum.length - 1], out = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  const pt = (s, o) => {
    s = Math.max(0, Math.min(len, s));
    let i = 1;
    while (i < cum.length - 1 && cum[i] < s) i++;
    return o.lerpVectors(P[i - 1], P[i], (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]));
  };
  return {
    len,
    at(s, look = 3) {
      // the average of points a little behind and ahead, so corners are rounded
      pt(s - look, a); pt(s + look, b);
      out.addVectors(a, b).multiplyScalar(0.5).lerp(pt(s, new THREE.Vector3()), 0.5);
      return { pos: out.clone(), yaw: Math.atan2(b.x - a.x, b.z - a.z) };
    },
    // distance along the path of the point nearest x on its first straight run (for placing by x)
    sOfX(x) { return x - P[0].x; },
  };
}

// ---- the wooden stairs at the Manhattan end: two flights and a landing, railings, bunting ----------------------
// They go down toward -x from (x0, y0) at the top. Returns { g, stepTop(x) the tread height at x, steps: [{ x, y }] }
export function makeStairs({ x0 = -END, y0 = 0, rise = 0.25, run = 0.4, n = 20, landing = 2.4, width = 5.2, seed = 4, bunting = true } = {}) {
  const g = new THREE.Group();
  const tread = new THREE.MeshPhysicalMaterial({ map: plankTex('#b08a5a', seed, 5), roughness: 0.6, clearcoat: 0.3 });
  const riser = matte('#7a5a3a', 0.8), stringer = paint('#5a3c2a', { roughness: 0.5, clearcoat: 0.3 }), rail = paint('#3c4a48', { roughness: 0.45 });
  const steps = [];
  const flight = (xs, ys) => {
    for (let i = 0; i < n; i++) {
      const x = xs - (i + 0.5) * run, y = ys - (i + 1) * rise;
      g.add(M(rbox(run + 0.04, 0.07, width, 0.02), tread, { at: [x, y - 0.035, 0] }));
      g.add(M(new THREE.BoxGeometry(0.04, rise, width - 0.1), riser, { at: [x + run / 2, y + rise / 2 - 0.07, 0], cast: false }));
      steps.push({ x, y });
    }
    const x1 = xs - n * run, y1 = ys - n * rise;
    // stringers and railings along both sides
    for (const s of [-1, 1]) {
      const z = s * (width / 2 + 0.06), len = Math.hypot(xs - x1, ys - y1), ang = Math.atan2(ys - y1, xs - x1);
      g.add(M(new THREE.BoxGeometry(len, 0.4, 0.12), stringer, { at: [(xs + x1) / 2, (ys + y1) / 2 - 0.3, z], rot: [0, 0, ang] }));
      g.add(M(new THREE.BoxGeometry(len, 0.09, 0.1), rail, { at: [(xs + x1) / 2, (ys + y1) / 2 + 1.0, z], rot: [0, 0, ang] }));
      for (let i = 0; i <= n; i += 2) { const x = xs - i * run, y = ys - i * rise; g.add(M(cyl(0.045, 1.05, 8), rail, { at: [x, y + 0.48, z] })); }
    }
    return [x1, y1];
  };
  const [lx, ly] = flight(x0, y0);
  // the landing on posts
  g.add(M(rbox(landing, 0.14, width + 0.2, 0.03), tread, { at: [lx - landing / 2, ly - 0.07, 0] }));
  steps.push({ x: lx - landing * 0.3, y: ly }, { x: lx - landing * 0.75, y: ly });
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(landing, 0.09, 0.1), rail, { at: [lx - landing / 2, ly + 1.0, s * (width / 2 + 0.06)] }));
  const [bx, by] = flight(lx - landing, ly);
  // timber trestle posts under the stair
  const post = paint('#5a3c2a', { roughness: 0.6 });
  for (const [x, y] of [[lx - 0.2, ly], [lx - landing + 0.2, ly], [x0 - n * run * 0.5, y0 - n * rise * 0.5]]) for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.26, y - LAND, 0.26), post, { at: [x, (y + LAND) / 2 - 0.1, s * (width / 2 - 0.2)] }));
  // bunting: little red-white-blue pennants on a line along each rail
  const flags = [];
  if (bunting) {
    const cols = ['#b8323a', '#f4efe4', '#28386a'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, side: THREE.DoubleSide }));
    const tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.14, 0, 0), new THREE.Vector3(0.14, 0, 0), new THREE.Vector3(0, -0.3, 0)]);
    tri.computeVertexNormals();
    for (const s of [-1, 1]) for (let i = 0; i < 44; i++) {
      const u = i / 43, x = x0 + (bx - x0) * u, yTop = y0 + (by - y0) * Math.min(1, Math.max(0, (x0 - x) / (x0 - bx)));
      const f = M(tri, cols[i % 3], { at: [x, yTop + 1.05 + 0.12 * Math.sin(u * 40), s * (width / 2 + 0.08)], rot: [0, Math.PI / 2, 0], cast: false });
      g.add(f);
      flags.push(f);
    }
  }
  const stepTop = (x) => {
    // the tread height under x (on the stairs), the landing, or the ground below
    if (x >= x0) return y0;
    if (x >= lx) return y0 - Math.min(n, Math.ceil((x0 - x) / run)) * rise;
    if (x >= lx - landing) return ly;
    if (x >= bx) return ly - Math.min(n, Math.ceil((lx - landing - x) / run)) * rise;
    return by;
  };
  return { g, steps, stepTop, landing: [lx, ly], bottom: [bx, by], flags };
}

// ---- loose things -------------------------------------------------------------------------------------------------
export function looseHat(kind = 'bowler', color = '#2a2622') {
  const m = matte(color, 0.8);
  const g = new THREE.Group();
  if (kind === 'topper') g.add(M(lathe([[0.18, 0], [0.19, 0.02], [0.11, 0.03], [0.105, 0.2], [0.115, 0.22], [0, 0.22]], 18), paint(color, { roughness: 0.4 })));
  else g.add(M(lathe([[0.17, 0], [0.175, 0.015], [0.11, 0.025], [0.11, 0.08], [0.09, 0.12], [0, 0.13]], 18), m));
  return g;
}
export function banner(lines, w, h, { bg = '#b8323a', fg = '#f6e7b4', border = '#f2b24a' } = {}) {
  const tex = signTex(lines, { w: 1024, h: Math.round((1024 * h) / w), bg, fg, border, font: HEAVY });
  const geo = new THREE.PlaneGeometry(w, h, 16, 2);
  const m = M(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, side: THREE.DoubleSide }), { cast: false });
  return m;
}
// a circus poster: a drawn elephant, a headline and a name
export function posterTex(head = 'JUMBO', sub = 'THE GREATEST ELEPHANT', { bg = '#f3e2b8', ink = '#2a2430', red = '#b8323a' } = {}) {
  return canvasTex(512, 720, (c, w, h) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = red; c.lineWidth = 14; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = red; c.fillRect(30, 30, w - 60, 120);
    c.fillStyle = '#f6efdc'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `92px ${HEAVY}`; c.fillText(head, w / 2, 94);
    // the elephant
    c.fillStyle = '#7d7684';
    c.beginPath(); c.ellipse(w * 0.46, h * 0.5, 150, 105, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(w * 0.72, h * 0.42, 70, 78, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(w * 0.8, h * 0.45); c.quadraticCurveTo(w * 0.92, h * 0.6, w * 0.84, h * 0.7); c.lineWidth = 34; c.strokeStyle = '#7d7684'; c.stroke();
    c.fillStyle = '#6a6472'; c.beginPath(); c.ellipse(w * 0.64, h * 0.43, 46, 64, -0.2, 0, TAU); c.fill();
    for (const x of [0.3, 0.42, 0.55, 0.64]) c.fillRect(w * x - 22, h * 0.56, 44, 120);
    c.fillStyle = '#f1e6cc'; c.beginPath(); c.moveTo(w * 0.76, h * 0.5); c.quadraticCurveTo(w * 0.86, h * 0.56, w * 0.9, h * 0.5); c.lineWidth = 12; c.strokeStyle = '#f1e6cc'; c.stroke();
    c.fillStyle = '#141016'; c.beginPath(); c.arc(w * 0.74, h * 0.39, 7, 0, TAU); c.fill();
    c.fillStyle = ink; c.font = `40px ${HEAVY}`; c.fillText(sub, w / 2, h * 0.86);
    c.font = `30px ${HEAVY}`; c.fillStyle = red; c.fillText("P. T. BARNUM'S", w / 2, h * 0.93);
  });
}

// ---- the river set: bridge, water, both shores with quays, wharves, cities and boats -------------------------
// night: lit lamps and windows. Returns { g, bridge, water, boats: [{ g, funnel? }], update(t) }
export function riverSet({ seed = 3, night = false, flags = true } = {}) {
  const g = new THREE.Group();
  const bridge = makeBrooklynBridge({ seed, flags });
  bridge.setNight(night);
  g.add(bridge.g);
  const water = makeWater(1400, 1400, { color: night ? '#2c4a66' : '#4f7a92', seed });
  water.mesh.position.y = WATER;
  g.add(water.mesh);
  // the shores: land blocks with quay walls, cobbled streets on top
  const quayM = new THREE.MeshPhysicalMaterial({ map: ashlarTex(seed + 30, STONE_DK, { repeat: [80, 1] }), roughness: 0.8 });
  const cob = canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed + 31);
    c.fillStyle = '#6e6670'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = 100 + r() * 40; c.fillStyle = `rgb(${v},${v - 8},${v - 2})`; c.beginPath(); c.ellipse(x * 16 + 8 + (y % 2) * 8, y * 16 + 8, 7, 6, 0, 0, TAU); c.fill(); }
  }, { repeat: [120, 120] });
  const groundM = mapped(cob, 0.8);
  for (const s of [-1, 1]) {
    g.add(M(new THREE.BoxGeometry(700, LAND - WATER + 1, 1400), quayM, { at: [s * (SHORE + 350), (LAND + WATER) / 2 - 0.5, 0] }));
    g.add(M(new THREE.PlaneGeometry(700, 1400), groundM, { rot: [-Math.PI / 2, 0, 0], at: [s * (SHORE + 350), LAND + 0.01, 0], cast: false }));
    // wharves: timber piers out into the river with posts and sheds
    const r = rng(seed + 50 + s);
    for (let k = 0; k < 7; k++) {
      const z = -200 + k * 62 + r() * 10;
      if (Math.abs(z) < 30) continue;
      const len = 30 + r() * 20;
      g.add(M(new THREE.BoxGeometry(len, 0.6, 10), matte('#6a5038', 0.8), { at: [s * (SHORE - len / 2), LAND - 1.5, z] }));
      for (let i = 0; i < 6; i++) g.add(M(cyl(0.3, LAND - WATER, 8), matte('#4a3a2a', 0.8), { at: [s * (SHORE - (i + 0.5) * (len / 6)), (LAND + WATER) / 2 - 1.5, z + 4.6] }));
      g.add(M(rbox(len * 0.6, 4, 7, 0.2), paint(['#8e4c3e', '#5a6a7a', '#9a7a4a'][k % 3], { roughness: 0.6 }), { at: [s * (SHORE - len * 0.35), LAND + 0.8, z] }));
    }
  }
  // the two cities, off the line of the bridge and its approaches
  const keep = (x, z, w, d) => Math.abs(z) - d / 2 > (Math.abs(x) < END + 30 ? 22 : 16);
  const cityM = makeCity({ x0: -620, x1: -SHORE - 6, z0: -420, z1: 420, seed: seed + 60, night, keep, spires: [[-300, 120, 64], [-420, -150, 52], [-240, -90, 40]] });
  const cityB = makeCity({ x0: SHORE + 6, x1: 620, z0: -420, z1: 420, seed: seed + 70, night, keep, spires: [[320, 160, 48], [260, -140, 44]] });
  g.add(cityM, cityB);
  // boats
  const boats = [];
  const add = (b, x, z, ry) => { at(b.g, x, WATER + 0.6, z, ry); g.add(b.g); boats.push({ ...b, x, z, ry }); };
  add(steamer({ seed: 1 }), -75, 130, 0.3);
  add(steamer({ hull: '#efe7d4', band: '#28386a', seed: 2 }), 60, -110, Math.PI + 0.2);
  add(schooner({}), 20, 150, -0.4);
  add(schooner({ hull: '#5a3a2a' }), -80, -60, 2.6);
  add(tug({}), 90, 60, 1.2);
  add(tug({ hull: '#2f4a5a' }), -95, 210, 0.1);
  return {
    g, bridge, water, boats,
    update(t) {
      water.update(t);
      bridge.update(t);
      boats.forEach((b, i) => { b.g.position.y = WATER + 0.6 + 0.08 * Math.sin(t * 1.3 + i); b.g.rotation.z = 0.015 * Math.sin(t * 1.1 + i * 2); });
    },
  };
}
