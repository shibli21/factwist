// 052 props: the people, the concrete boats (the model in Hadley's hand, the bridge pontoons, the WWI barge), the
// floating bridge, rain, the 1990 repair site and the TV camera. Everything is geometry and canvas textures made here.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, rng, signTex, plankTex, lampPole } from '@kit/toy/parts.js';

// ---- people ----
export const HADLEY = { costume: { kind: 'waistcoat', vest: '#4a5a78', shirt: '#f1ebdd' }, hat: 'flat', hatOpt: { color: '#7a6448' }, hair: 'short', hairColor: '#3a2a20', shoes: '#3a2a20' };
export const RICH = { costume: { kind: 'suit', jacket: '#2e2838', shirt: '#f4efe4', tie: '#a32a36' }, hair: 'balding', hairColor: '#d8d2c8', moustache: { style: 'walrus', color: '#e2ddd4' }, wrinkles: true, shoes: '#1d1a20' };
export const OLDMAN = { costume: { kind: 'suit', jacket: '#b8955a', shirt: '#e9e2d2', tie: '#2f4466' }, hat: 'fedora', hatOpt: { color: '#4a4a52', band: '#1e1e24' }, hair: 'balding', hairColor: '#c9c2b8', wrinkles: true, glasses: true, shoes: '#2a2420' };
export const POURERS = [
  { costume: { kind: 'overalls', denim: '#4b6b96', shirt: '#e8dcc0' }, hat: 'cap', hatOpt: { color: '#5a4a3a' }, hairColor: '#3a2a20' },
  { costume: { kind: 'worker', shirt: '#b8784a', braces: '#3a2a22', check: '#9a5a36' }, hat: 'flat', hatOpt: { color: '#3f4a5a' }, hairColor: '#5a3a22', moustache: true },
  { costume: { kind: 'overalls', denim: '#6a5a44', shirt: '#d8c8a0' }, hat: 'cap', hatOpt: { color: '#2f3f5a' }, hairColor: '#2a2018' },
];

// ---- concrete: pale grey cast concrete with board marks from the formwork, stains and a few patches ----
export function castTex(seed = 1, { base = '#b4b0a8', boards = 8, w = 512, h = 512, repeat = [1, 1], stain = 0.12 } = {}) {
  const r = rng(seed);
  return canvasTex(w, h, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const k = r();
      c.fillStyle = k > 0.5 ? `rgba(255,255,255,${0.03 + r() * 0.05})` : `rgba(40,36,44,${0.03 + r() * 0.06})`;
      c.beginPath(); c.ellipse(r() * w, r() * h, 1 + r() * 10, 1 + r() * 6, r() * 3, 0, 6.283); c.fill();
    }
    // board marks: faint horizontal lines and a grain between them
    for (let b = 1; b < boards; b++) {
      const y = (b / boards) * h;
      c.strokeStyle = 'rgba(60,56,64,0.22)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
    }
    // tie-rod holes in a grid
    for (let x = w / 8; x < w; x += w / 4) for (let y = h / 8; y < h; y += h / 4) { c.fillStyle = 'rgba(50,46,54,0.45)'; c.beginPath(); c.arc(x, y, 3, 0, 6.283); c.fill(); }
    // run-down stains
    for (let i = 0; i < 5; i++) {
      const x = r() * w, len = h * (0.15 + r() * 0.3), g = c.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, `rgba(70,70,76,${stain})`); g.addColorStop(1, 'rgba(70,70,76,0)');
      c.fillStyle = g; c.fillRect(x, 0, 14 + r() * 30, len);
    }
  }, { repeat });
}
const CONC = {};
export const concrete = (seed = 1, rep = [1, 1], base = '#b4b0a8', rough = 0.7) => {
  const k = seed + '|' + rep + '|' + base + '|' + rough;
  return CONC[k] || (CONC[k] = mapped(castTex(seed, { base, repeat: rep }), rough));
};

// ---- the model concrete boat: Hadley's pontoon, a grey hollow box with a hatch ----
// Origin at the middle of its bottom; length along x. userData: { L, Wd, H, hatch: [x, y, z] (top of the lid) }
export function modelBoat({ L = 0.9, Wd = 0.42, H = 0.28, number = '7', seed = 3 } = {}) {
  const g = new THREE.Group();
  const conc = concrete(seed, [1, 1], '#a4a7aa', 0.55);
  g.add(M(rbox(L, H, Wd, 0.03), conc, { at: [0, H / 2, 0] }));
  // the deck: a slightly paler slab on top with a raised lip
  g.add(M(rbox(L - 0.04, 0.012, Wd - 0.04, 0.005), concrete(seed + 1, [1, 1], '#bfc1c2', 0.5), { at: [0, H + 0.004, 0] }));
  // a red painted water line round the hull, and a white draft mark
  const wl = paint('#b2302c', { roughness: 0.35 });
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(L + 0.004, 0.022, 0.004), wl, { at: [0, H * 0.38, s * (Wd / 2 + 0.001)] }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.004, 0.022, Wd + 0.004), wl, { at: [s * (L / 2 + 0.001), H * 0.38, 0] }));
  // the hatch: coaming, lid, a ring handle, two hinge knuckles
  const hx = -L * 0.12;
  g.add(M(rbox(0.2, 0.035, 0.2, 0.008), concrete(seed + 2, [1, 1], '#9a968e', 0.6), { at: [hx, H + 0.02, 0] }));
  g.add(M(rbox(0.18, 0.022, 0.18, 0.006), paint('#5a6a5a', { roughness: 0.4 }), { at: [hx, H + 0.048, 0] }));
  g.add(M(new THREE.TorusGeometry(0.028, 0.006, 8, 18), steel(0.25), { at: [hx, H + 0.062, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const z of [-0.05, 0.05]) g.add(M(cyl(0.008, 0.03, 8).rotateX(Math.PI / 2), iron(), { at: [hx - 0.095, H + 0.05, z] }));
  // rebar ends at one corner (rusty), a tow eye at the bow, two bollards, a coil of rope
  const rust = matte('#8a4a2a', 0.7);
  for (const [x, z] of [[0.4, 0.17], [0.38, 0.13], [0.42, 0.13]]) g.add(M(cyl(0.005, 0.05, 6), rust, { at: [x * L / 0.9, H + 0.03, z * Wd / 0.42] }));
  g.add(M(new THREE.TorusGeometry(0.025, 0.007, 8, 16), steel(0.3), { at: [L / 2 + 0.02, H * 0.7, 0], rot: [0, Math.PI / 2, 0] }));
  for (const x of [L * 0.3, -L * 0.38]) g.add(M(cyl(0.016, 0.04, 12), iron(0.35), { at: [x, H + 0.022, -Wd * 0.32] }), M(cyl(0.022, 0.008, 12), iron(0.35), { at: [x, H + 0.045, -Wd * 0.32] }));
  g.add(M(new THREE.TorusGeometry(0.03, 0.009, 6, 18), matte('#c9a874', 0.8), { at: [L * 0.18, H + 0.012, Wd * 0.25], rot: [Math.PI / 2, 0, 0] }));
  // a stencilled number on each side
  const num = mapped(signTex([number], { w: 128, h: 128, bg: null, border: null, fg: '#f1ece0' }), 0.6, { transparent: true });
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(0.11, 0.11), num, { at: [L * 0.28 * s, H * 0.68, s * (Wd / 2 + 0.003)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  g.userData = { L, Wd, H, hatch: [hx, H + 0.06, 0] };
  return g;
}

// ---- the floating bridge ----
// One pontoon with its stretch of road on top. Origin at the middle of the pontoon's bottom; length along x.
// The pontoon floats with BP.draft under water (the water is at y = 0 in the bridge place).
export const BP = { L: 30, Wd: 12, H: 4.4, draft: 2.2, gap: 0.5 };
let _road = null;
// the road surface of one pontoon: asphalt, white lane dashes, a yellow double line down the middle
function roadTex() {
  return _road || (_road = canvasTex(1024, 256, (c, w, h) => {
    c.fillStyle = '#3d3b42'; c.fillRect(0, 0, w, h);
    const r = rng(17);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.05})`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); }
    c.fillStyle = '#e8c24a'; c.fillRect(0, h / 2 - 7, w, 4); c.fillRect(0, h / 2 + 3, w, 4);
    c.fillStyle = '#e9e4d6';
    for (const y of [h * 0.25, h * 0.75]) for (let x = 20; x < w; x += 170) c.fillRect(x, y - 2, 90, 5);
  }));
}
const _q = new THREE.Quaternion(), _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
function instanced(geo, mat, spots) {
  const im = new THREE.InstancedMesh(geo, mat, spots.length);
  spots.forEach((p, k) => im.setMatrixAt(k, _m4.compose(_p.set(p[0], p[1], p[2]), _q.identity(), _s)));
  im.castShadow = true; im.receiveShadow = true;
  im.instanceMatrix.needsUpdate = true;
  return im;
}
export function bridgePontoon(i, { lamps = true } = {}) {
  const { L, Wd, H } = BP;
  const g = new THREE.Group();
  const side = concrete(40 + (i % 3), [L / 10, 1], '#aca89f', 0.75);
  g.add(M(new THREE.BoxGeometry(L, H, Wd), side, { at: [0, H / 2, 0] }));
  // a green weed line at the water line
  g.add(M(new THREE.BoxGeometry(L + 0.04, 0.35, Wd + 0.04), matte('#3f4d3a', 0.9), { at: [0, BP.draft + 0.05, 0], cast: false }));
  // the road deck: a slab overhanging a little, the asphalt with its lines, two sidewalks
  g.add(M(new THREE.BoxGeometry(L, 0.3, Wd + 0.6), concrete(44, [L / 8, 1], '#bcb8ae', 0.75), { at: [0, H + 0.15, 0] }));
  const rt = roadTex();
  g.add(M(new THREE.PlaneGeometry(L, Wd - 2.4), mapped(rt, 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, H + 0.31, 0], cast: false }));
  const posts = [];
  for (const s of [-1, 1]) {
    g.add(M(new THREE.BoxGeometry(L, 0.25, 1.2), concrete(45, [L / 6, 1], '#c9c5bb', 0.7), { at: [0, H + 0.42, s * (Wd / 2 - 0.6)] }));
    for (let x = -L / 2 + 0.5; x < L / 2; x += 2.5) posts.push([x, H + 1.05, s * (Wd / 2 + 0.1)]);
    for (const y of [H + 1.5, H + 1.05]) g.add(M(new THREE.BoxGeometry(L, 0.1, 0.1), paint('#d8d4c6', { roughness: 0.4 }), { at: [0, y, s * (Wd / 2 + 0.1)] }));
    // anchor cable fairleads at the water line, the cable going down into the lake
    for (const x of [-L * 0.3, L * 0.3]) {
      g.add(M(cyl(0.35, 0.5, 14).rotateX(Math.PI / 2), iron(0.35), { at: [x, BP.draft - 0.4, s * (Wd / 2 + 0.2)] }));
      g.add(M(cyl(0.07, 9, 6), steel(0.4), { at: [x, BP.draft - 4.5, s * (Wd / 2 + 2.4)], rot: [s * 0.5, 0, 0] }));
    }
  }
  g.add(instanced(new THREE.BoxGeometry(0.12, 1.0, 0.12), paint('#d8d4c6', { roughness: 0.4 }), posts));
  // deck hatches in the sidewalks (iron lids): userData.hatches, so the repair scene can open them
  const hatches = [];
  for (const s of [-1, 1]) for (const x of [-L * 0.35, L * 0.05]) { const h = M(rbox(0.9, 0.06, 0.9, 0.02), iron(0.4), { at: [x, H + 0.57, s * (Wd / 2 - 0.6)] }); g.add(h); hatches.push(h); }
  // steel joint plates at the ends, a stencilled number on each side
  for (const sx of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.12, H * 0.8, Wd * 0.9), iron(0.45), { at: [sx * (L / 2 + 0.06), H * 0.55, 0] }));
  const num = mapped(signTex([String(i + 1)], { w: 128, h: 128, bg: null, border: null, fg: '#f4efe2' }), 0.6, { transparent: true });
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(1.4, 1.4), num, { at: [L * 0.32, H * 0.7, s * (Wd / 2 + 0.02)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  if (lamps) for (const [x, s] of [[-L * 0.25, 1], [L * 0.25, -1]]) {
    const lp = lampPole(6, false);
    at(lp, x, H + 0.55, s * (Wd / 2 - 0.3), s > 0 ? Math.PI / 2 : -Math.PI / 2);
    g.add(lp);
  }
  g.userData = { i, hatches };
  return g;
}

// ---- the WWI concrete barge on its slipway ----
// Origin at the middle of the keel; length along x (bow to +x). userData: { L, Wd, H }
export function concreteBarge({ L = 16, Wd = 5, H = 3.2, seed = 5, base = '#b2aea4' } = {}) {
  const g = new THREE.Group();
  const s = new THREE.Shape(); // side profile, extruded across the beam
  s.moveTo(-L / 2, 0.4); s.lineTo(-L / 2 + 0.9, 0); s.lineTo(L / 2 - 2.2, 0); s.lineTo(L / 2, H * 0.75); s.lineTo(L / 2, H); s.lineTo(-L / 2, H); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: Wd, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 });
  geo.translate(0, 0, -Wd / 2);
  // planar UVs from x and y, so the cast texture runs along the side
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / 6, p.getY(k) / 3);
  const hullM = new THREE.MeshStandardMaterial({ map: castTex(seed, { base, repeat: [1, 1] }), roughness: 0.7 });
  hullM.map.wrapS = hullM.map.wrapT = THREE.RepeatWrapping;
  g.add(M(geo, hullM));
  // a painted band and name
  for (const sz of [-1, 1]) g.add(M(new THREE.BoxGeometry(L - 2.6, 0.22, 0.02), paint('#2f4a6a', { roughness: 0.35 }), { at: [-0.9, H - 0.35, sz * (Wd / 2 + 0.07)] }));
  const name = mapped(signTex(['FAITH No. 2'], { w: 512, h: 96, bg: null, border: null, fg: '#f1ece0' }), 0.6, { transparent: true });
  g.add(M(new THREE.PlaneGeometry(3.2, 0.6), name, { at: [-L * 0.3, H * 0.55, Wd / 2 + 0.07], cast: false }));
  // the deck: coaming of the hold, bollards, a deckhouse at the stern
  g.add(M(rbox(L * 0.5, 0.5, Wd * 0.6, 0.05), concrete(seed + 3, [1, 1], '#a6a298'), { at: [0.5, H + 0.25, 0] }));
  g.add(M(rbox(L * 0.48, 0.08, Wd * 0.56, 0.02), mapped(plankTex('#7a5a3e', 12, 8), 0.8), { at: [0.5, H + 0.53, 0] }));
  for (const x of [-L / 2 + 1.2, L / 2 - 2.8]) for (const z of [-Wd * 0.35, Wd * 0.35]) g.add(M(cyl(0.16, 0.45, 12), iron(0.35), { at: [x, H + 0.22, z] }), M(cyl(0.22, 0.06, 12), iron(0.35), { at: [x, H + 0.47, z] }));
  const dh = G(M(rbox(2.2, 1.8, 2.6, 0.05), paint('#e9e1cf', { roughness: 0.45 }), { at: [0, 0.9, 0] }), M(rbox(2.5, 0.12, 2.9, 0.03), paint('#4a3a32'), { at: [0, 1.86, 0] }));
  for (const z of [-0.6, 0.6]) dh.add(M(new THREE.PlaneGeometry(0.5, 0.5), glow('#9cc6d6', 0.9), { at: [1.11, 1.15, z], rot: [0, Math.PI / 2, 0], cast: false }));
  dh.add(M(cyl(0.18, 1.5, 12), paint('#2a2a30'), { at: [-0.4, 2.6, 0] }), M(cyl(0.2, 0.12, 12), paint('#b2302c'), { at: [-0.4, 3.2, 0] }));
  g.add(at(dh, -L / 2 + 2.2, H, 0));
  // a red and white lifebuoy on the deckhouse, a mast with a pennant
  g.add(M(new THREE.TorusGeometry(0.3, 0.09, 10, 20), paint('#e9e4d8'), { at: [-L / 2 + 3.33, H + 1.0, 0.0], rot: [0, Math.PI / 2, 0] }));
  g.add(M(cyl(0.06, 6, 8), paint('#6a4a30'), { at: [L / 2 - 4, H + 3, 0] }));
  g.userData = { L, Wd, H };
  return g;
}

// ---- rain: thin bright streaks falling through a box, slanted by the wind (a pure function of t) ----
export function rain({ box = [-40, 40, 0, 30, -20, 40], count = 2600, speed = 16, len = 0.9, wind = [0.25, 0.1], color = '#d8e2ee', opacity = 0.55, seed = 3 } = {}) {
  const r = rng(seed), [x0, x1, y0, y1, z0, z1] = box, H = y1 - y0;
  const drops = Array.from({ length: count }, () => ({ x: x0 + r() * (x1 - x0), z: z0 + r() * (z1 - z0), ph: r() * H, sp: speed * (0.85 + r() * 0.3) }));
  const pos = new Float32Array(count * 6);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  lines.userData.floats = true;
  return {
    g: lines,
    update(t) {
      drops.forEach((d, i) => {
        const fall = (((d.ph + t * d.sp) % H) + H) % H, y = y1 - fall, drift = fall / d.sp;
        const x = d.x + wind[0] * d.sp * drift, z = d.z + wind[1] * d.sp * drift;
        pos.set([x, y, z, x - wind[0] * len, y + len, z - wind[1] * len], i * 6);
      });
      geo.attributes.position.needsUpdate = true;
    },
  };
}

// ---- a traffic cone, a sawhorse barrier, a site hut, scaffolding ----
export function cone(h = 0.7) {
  return G(M(cyl(0.03, h, 16, 0.17), paint('#f06a2a', { roughness: 0.35 }), { at: [0, h / 2 + 0.03, 0] }), M(cyl(0.11, 0.1, 16, 0.12), paint('#f4f1e8', { roughness: 0.35 }), { at: [0, h * 0.55, 0] }), M(rbox(0.42, 0.05, 0.42, 0.01), matte('#2a2628'), { at: [0, 0.025, 0] }));
}
export function barrier(w = 2.2, text = 'ROAD CLOSED') {
  const g = new THREE.Group();
  const tex = canvasTex(512, 64, (c, W, H) => { for (let i = -2; i < 20; i++) { c.fillStyle = i % 2 ? '#f4f1e8' : '#e0472c'; c.beginPath(); c.moveTo(i * 40, H); c.lineTo(i * 40 + 40, H); c.lineTo(i * 40 + 80, 0); c.lineTo(i * 40 + 40, 0); c.fill(); } });
  g.add(M(rbox(w, 0.22, 0.05, 0.01), mapped(tex, 0.4), { at: [0, 0.95, 0] }));
  for (const s of [-1, 1]) for (const k of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.06, 1.1, 0.06), paint('#e9e4d8'), { at: [s * (w / 2 - 0.15), 0.5, k * 0.18], rot: [k * 0.2, 0, 0] }));
  if (text) g.add(M(new THREE.PlaneGeometry(1.2, 0.4), mapped(signTex([text], { w: 384, h: 128, bg: '#f4f1e8', fg: '#c02a20', border: '#c02a20' }), 0.5), { at: [0, 0.6, 0.04], cast: false }));
  return g;
}
export function siteHut(seed = 1) {
  const g = new THREE.Group();
  g.add(M(rbox(3.2, 2.4, 2.2, 0.04), paint('#e0b23a', { roughness: 0.45 }), { at: [0, 1.25, 0] }));
  g.add(M(rbox(3.4, 0.12, 2.4, 0.03), paint('#5a5a62'), { at: [0, 2.5, 0] }));
  g.add(M(rbox(0.8, 1.8, 0.04, 0.01), paint('#5a5a62'), { at: [0.9, 1.0, 1.11] }));
  g.add(M(new THREE.PlaneGeometry(0.9, 0.6), glow('#ffd99a', 1.2), { at: [-0.6, 1.5, 1.111], cast: false }));
  g.add(M(new THREE.PlaneGeometry(1.4, 0.4), mapped(signTex(['WSDOT'], { w: 256, h: 72, bg: '#f4f1e8', fg: '#2a4a2a', border: '#2a4a2a' }), 0.5), { at: [-0.6, 2.1, 1.112], cast: false }));
  for (const x of [-1.4, 1.4]) g.add(M(rbox(0.3, 0.14, 2.0, 0.02), matte('#4a4248'), { at: [x, 0.07, 0] }));
  return g;
}
export function scaffold(w = 6, h = 4, d = 1.4) {
  const g = new THREE.Group(), pm = steel(0.35), pl = mapped(plankTex('#b08a58', 21, 6), 0.8);
  for (let x = -w / 2; x <= w / 2 + 1e-6; x += w / 3) for (const z of [-d / 2, d / 2]) g.add(M(cyl(0.04, h, 8), pm, { at: [x, h / 2, z] }));
  for (let y = 1.2; y < h; y += 1.4) {
    for (const z of [-d / 2, d / 2]) g.add(M(cyl(0.035, w, 8).rotateZ(Math.PI / 2), pm, { at: [0, y, z] }));
    g.add(M(rbox(w, 0.05, d, 0.01), pl, { at: [0, y + 0.06, 0] }));
  }
  for (let x = -w / 2; x < w / 2 - 0.1; x += w / 3) g.add(M(cyl(0.03, Math.hypot(w / 3, h - 1), 8), pm, { at: [x + w / 6, h / 2, d / 2], rot: [0, 0, Math.atan2(w / 3, h - 1)] }));
  return g;
}

// ---- the 1990 TV camera on a tripod, and a news van ----
export function tvCamera() {
  const g = new THREE.Group();
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; g.add(M(cyl(0.025, 1.45, 8), matte('#2a2a30', 0.5), { at: [Math.sin(a) * 0.3, 0.7, Math.cos(a) * 0.3], rot: [Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22] })); }
  g.add(M(cyl(0.08, 0.12, 12), iron(0.3), { at: [0, 1.42, 0] }));
  const body = G(M(rbox(0.6, 0.3, 0.22, 0.04), paint('#2c2c34', { roughness: 0.3 }), { at: [0, 0, 0] }), M(cyl(0.085, 0.3, 18).rotateZ(Math.PI / 2), paint('#1a1a1e'), { at: [0.42, 0.0, 0] }), M(new THREE.CircleGeometry(0.075, 18), new THREE.MeshPhysicalMaterial({ color: '#2a3a5a', roughness: 0.05, clearcoat: 1 }), { at: [0.571, 0, 0], rot: [0, Math.PI / 2, 0], cast: false }), M(rbox(0.16, 0.1, 0.1, 0.02), paint('#2c2c34'), { at: [-0.1, 0.2, 0] }), M(new THREE.SphereGeometry(0.03, 8, 6), glow('#ff3a2a', 3), { at: [0.2, 0.17, 0.0], cast: false }));
  body.add(M(new THREE.PlaneGeometry(0.3, 0.12), mapped(signTex(['KING 5'], { w: 256, h: 96, bg: '#f4f1e8', fg: '#1f3a7a', border: null }), 0.5), { at: [0.0, 0.0, 0.111], cast: false }));
  g.add(at(body, 0, 1.63, 0));
  g.userData.lens = [0.57, 1.63, 0];
  return g;
}
export function newsVan(seed = 1) {
  const g = new THREE.Group();
  g.add(M(rbox(5.0, 2.2, 2.0, 0.15), paint('#f2efe6', { roughness: 0.3 }), { at: [0, 1.5, 0] }));
  g.add(M(rbox(1.6, 1.2, 1.96, 0.12), new THREE.MeshPhysicalMaterial({ color: '#2a3442', roughness: 0.05, clearcoat: 1 }), { at: [1.9, 1.85, 0] }));
  for (const x of [-1.6, 1.6]) for (const z of [-1, 1]) g.add(M(cyl(0.38, 0.28, 18).rotateX(Math.PI / 2), matte('#1c1a1e', 0.8), { at: [x, 0.38, z * 0.92] }), M(cyl(0.18, 0.3, 12).rotateX(Math.PI / 2), steel(0.3), { at: [x, 0.38, z * 0.93] }));
  for (const z of [-1, 1]) g.add(M(new THREE.PlaneGeometry(3.4, 0.5), mapped(signTex(['KING 5 NEWS'], { w: 512, h: 72, bg: '#1f3a7a', fg: '#f4f1e8', border: null }), 0.5), { at: [-0.6, 1.6, z * 1.005], rot: [0, z > 0 ? 0 : Math.PI, 0], cast: false }));
  // a dish mast on the roof
  g.add(M(cyl(0.06, 1.6, 8), steel(0.3), { at: [-1.2, 3.4, 0] }), M(new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 3), paint('#e9e4d8', { side: THREE.DoubleSide }), { at: [-1.2, 4.2, 0], rot: [-0.6, 0, 0] }));
  return g;
}

// ---- an arrow (a glowing shaft and head) pointing along +y, length 1 ----
export function arrow(color, gain = 2.4, r = 0.08) {
  const m = glow(color, gain);
  return G(M(cyl(r, 0.7, 12), m, { at: [0, 0.35, 0], cast: false }), M(new THREE.ConeGeometry(r * 2.6, 0.3, 16), m, { at: [0, 0.85, 0], cast: false }));
}

// ---- the newspaper on the club table: "HADLEY'S FOLLY" ----
export function newspaperTex() {
  return canvasTex(512, 640, (c, w, h) => {
    c.fillStyle = '#efe8d6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.textAlign = 'center';
    c.font = '700 44px Georgia, "Times New Roman", serif'; c.fillText('THE SEATTLE DAILY', w / 2, 58);
    c.fillRect(24, 74, w - 48, 4); c.fillRect(24, 82, w - 48, 1.5);
    c.font = '900 80px "Archivo Black", "Arial Black", sans-serif'; c.fillText("HADLEY'S", w / 2, 178); c.fillText('FOLLY', w / 2, 260);
    c.font = '600 26px Georgia, serif'; c.fillText('A Road on Concrete Boats?', w / 2, 306);
    const r = rng(5);
    c.fillStyle = 'rgba(42,36,48,0.55)';
    for (let col = 0; col < 3; col++) for (let y = 340; y < h - 30; y += 14) c.fillRect(30 + col * 160, y, 130 - (r() < 0.12 ? 50 : r() * 12), 6);
    c.fillStyle = '#9a948a'; c.fillRect(190, 340, 140, 110);
  });
}
