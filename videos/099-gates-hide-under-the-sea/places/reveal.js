// 099 place: THE REVEAL. A lit glass tank holds the sea, a slab of seabed and ONE gate, cut open so you can see inside
// (timing.json CUT.reveal, one flight, 23.24 to 34.12):
//   23.7  "These are steel boxes": the gate lies flat in its concrete housing on the seabed
//   24.8  "hinged at the bottom": brass hinge pins and lugs light up
//   26.1  "full of water": the sea floods the box (blue water level in the glass side)
//   28.3  "far too heavy to lift": a red arrow pulls up and the gate does not move
//   29.6  "you pump in air": a compressor sends air down a pipe; bubbles enter the box and the water runs out through the
//         drain port (the drops are baked with Rapier: they spill out and sink to the seabed)
//   31.8  "each gate floats up and swings upright like a door": the gate angle is a pure function of time (gateAngle)
import * as THREE from 'three';
import { paint, matte, brass, steel, iron, glass, glow, canvasTex, mapped } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, scatter, pipe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { bakePhysics } from '@kit/physics';
import { sm, back, keyed, makeShip } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(24, 50), sun: '#fff1dc', sunI: 2.6,
  top: '#7fa8d4', hor: '#cfe2f2', gnd: '#8fa6bb', glow: 1.0, disc: 0, envI: 1.15,
  haze: '#dbe8f2', hazeD: 0.0026, charTint: '#fff8ec', charShadow: [0.66, 0.7, 0.8],
  bloom: 0.55, exposure: 1.0, sat: 1.08,
};
const GLEN = 9, GTH = 1.4, GWD = 4.0, HX = -4.8, HY = 1.3; // the gate: length, thickness, width; hinge position
const SEC = 11, SEA_Y = 9.0, TANK_W = 18.4, TANK_H = 11.6, TANK_D = 9;
const T_FLOOD = W.water - 0.4, T_DRAIN = W.runs - 0.2;
// the water left inside the gate (0 empty .. 1 full), and the gate's tilt up from flat (radians)
const FILL = [[T_FLOOD - 0.6, 0], [W.water + 0.5, 1], [W.runs - 0.3, 1], [W.floats + 0.1, 0]];
export const fill = (t) => keyed(FILL, t);
export const gateAngle = (t) => 1.43 * back((t - (W.floats - 0.3)) / 2.1);

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  const R = rng(5);
  // floor and backdrop, like the studio of 097
  g.add(M(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#b4cadb'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,150,180,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [50, 50] }), roughness: 0.18, metalness: 0.25 }), { rot: [-Math.PI / 2, 0, 0], at: [0, -SEC - 0.9, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(300, 90), new THREE.MeshBasicMaterial({ color: '#9ec3e2', fog: false }), { at: [0, 30, -45], cast: false }));

  // ---- the tank: navy plinth, a slab of seabed with a concrete housing, brass corner posts and a glass front ----
  // a cross-section of the ground under the seabed: sand, clay and rock, with the piles under the housing
  const strata = canvasTex(512, 320, (c, w, h) => {
    const layers = [['#cdbb8c', 0.0], ['#b9a272', 0.18], ['#a98f72', 0.4], ['#8e7a66', 0.62], ['#77706a', 0.82]];
    layers.forEach(([col, y], i) => { c.fillStyle = col; c.fillRect(0, y * h, w, (layers[i + 1] ? layers[i + 1][1] : 1) * h - y * h + 1); });
    for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${60 + (i * 37) % 80},${50 + (i * 17) % 60},${40},0.16)`; c.fillRect((i * 97) % w, (i * 53) % h, 6 + (i % 9), 3 + (i % 4)); }
    c.fillStyle = '#c6c2b4'; c.strokeStyle = '#7d7a6e'; c.lineWidth = 3;
    for (let i = 0; i < 7; i++) { const x = w * (0.5 + (i - 3) * 0.062); c.fillRect(x - 9, 0, 18, h * 0.6); c.strokeRect(x - 9, 0, 18, h * 0.6); }
    c.strokeStyle = 'rgba(40,30,20,0.5)'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
  });
  const secMats = [matte('#a98f72', 0.95), matte('#a98f72', 0.95), matte('#cdbb8c', 0.95), matte('#77706a', 0.95), mapped(strata, 0.9), matte('#a98f72', 0.95)];
  g.add(M(new THREE.BoxGeometry(TANK_W, SEC, TANK_D), secMats, { at: [0, -SEC / 2, 0] }));
  g.add(M(rbox(TANK_W + 1.6, 0.9, TANK_D + 1.6, 0.2), paint('#27406b', { roughness: 0.25 }), { at: [0, -SEC - 0.45, 0] }));
  const seaMat = new THREE.MeshStandardMaterial({ color: '#2a9fd0', roughness: 0.06, metalness: 0, transparent: true, opacity: 0.2, envMapIntensity: 1.4, depthWrite: false });
  g.add(M(new THREE.BoxGeometry(TANK_W, SEA_Y, TANK_D), seaMat, { at: [0, SEA_Y / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(TANK_W, TANK_D), new THREE.MeshStandardMaterial({ color: '#6fd0f0', roughness: 0.05, transparent: true, opacity: 0.5, envMapIntensity: 1.8, depthWrite: false }), { at: [0, SEA_Y + 0.01, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(TANK_W, SEA_Y), new THREE.MeshBasicMaterial({ color: '#7cc0e0', fog: false }), { at: [0, SEA_Y / 2, -TANK_D / 2 + 0.05], cast: false }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(rbox(0.5, TANK_H, 0.5, 0.1), brass(0.2), { at: [sx * TANK_W / 2, TANK_H / 2, sz * TANK_D / 2] }));
  for (const y of [0.05, TANK_H]) for (const sz of [-1, 1]) g.add(M(rbox(TANK_W, 0.35, 0.35, 0.08), brass(0.2), { at: [0, y, sz * TANK_D / 2] }));
  for (const y of [0.05, TANK_H]) for (const sx of [-1, 1]) g.add(M(rbox(0.35, 0.35, TANK_D, 0.08), brass(0.2), { at: [sx * TANK_W / 2, y, 0] }));
  g.add(M(rbox(TANK_W, 0.2, 0.2, 0.05), glow('#ffffff', 1.2), { at: [0, SEA_Y, TANK_D / 2], cast: false })); // the waterline marked on the front rim

  // ---- the concrete housing: a floor, a back wall, end blocks, brackets, and the hinge pin ----
  g.add(M(rbox(13.4, 0.5, GWD + 2.4, 0.08), matte('#bdb7a6', 0.85), { at: [0, 0.25, 0] }));
  g.add(M(rbox(13.4, 1.8, 1.0, 0.08), matte('#bdb7a6', 0.85), { at: [0, 0.9 + 0.2, -(GWD / 2 + 0.5 + 0.2)] })); // the back wall (the front is left open)
  g.add(M(rbox(1.2, 2.0, GWD + 2.4, 0.08), matte('#a9a594', 0.85), { at: [6.3, 1.0, 0] }), M(rbox(1.2, 2.0, GWD + 2.4, 0.08), matte('#a9a594', 0.85), { at: [-6.3, 1.0, 0] })); // the end blocks
  const pin = M(cyl(0.34, GWD + 0.9, 16), brass(0.2), { at: [HX, HY, 0], rot: [Math.PI / 2, 0, 0] });
  g.add(pin);
  for (const s of [-1, 1]) g.add(M(rbox(0.9, 1.5, 0.5, 0.08), steel(0.3), { at: [HX, 0.8, s * (GWD / 2 + 0.3)] }), M(cyl(0.45, 0.16, 16), brass(0.2), { at: [HX, HY, s * (GWD / 2 + 0.5)], rot: [Math.PI / 2, 0, 0] }));
  // seabed dressing: crates, a barrel, shells, pebbles and sea-grass
  const dress = (x, z, ry, mk) => { const o = mk(); at(o, x, 0, z, ry); g.add(o); };
  dress(7.7, 2.2, 0.4, () => M(rbox(1.2, 1.2, 1.2, 0.08), matte('#a9855a', 0.8), { at: [0, 0.6, 0] }));
  dress(7.9, -1.6, 0.9, () => M(cyl(0.5, 1.0, 14), paint('#c93a35'), { at: [0, 0.5, 0] }));
  dress(-7.7, 2.0, 0.3, () => M(rbox(1.0, 0.8, 1.0, 0.08), matte('#8a7a5a', 0.8), { at: [0, 0.4, 0] }));
  for (let i = 0; i < 26; i++) { const x = (R() - 0.5) * 16.4, z = (R() - 0.5) * 7.6; if (Math.abs(x) < 6.9 && Math.abs(z) < 3.4) continue; dress(x, z, R() * 6, () => M(new THREE.ConeGeometry(0.1 + R() * 0.08, 0.7 + R() * 0.8, 5), matte('#3c8a58', 0.9), { at: [0, 0.4, 0] })); }
  g.add(scatter(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), 90, (i, d) => {
    const s = 0.08 + R() * 0.14, x = (R() - 0.5) * 17.6, z = (R() - 0.5) * 8.2;
    if (Math.abs(x) < 7 && Math.abs(z) < 3.4) return false;
    d.position.set(x, s * 0.3, z); d.rotation.set(R() * 6, R() * 6, R() * 6); d.scale.set(s, s * 0.7, s);
  }, { cast: true, colors: ['#e6d8b8', '#b9a98a', '#d8c8a8', '#8a7a5e'] }));

  // ---- THE GATE: a hollow steel box with a glass side, hinged at the bottom of the sea ----
  const gate = G();
  gate.position.set(HX, HY, 0);
  g.add(gate);
  const orange = paint('#f0a21a', { roughness: 0.32 }), dark = paint('#b9650e');
  gate.add(M(rbox(GLEN, 0.14, GWD, 0.04), orange, { at: [GLEN / 2, GTH / 2, 0] }), M(rbox(GLEN, 0.14, GWD, 0.04), orange, { at: [GLEN / 2, -GTH / 2, 0] })); // top and bottom plates
  gate.add(M(rbox(GLEN, GTH, 0.14, 0.04), orange, { at: [GLEN / 2, 0, -GWD / 2 + 0.07] })); // the back side
  gate.add(M(rbox(0.14, GTH, GWD, 0.04), orange, { at: [GLEN - 0.07, 0, 0] })); // the far end
  gate.add(M(rbox(0.14, GTH, GWD, 0.04), orange, { at: [0.07, 0, 0] })); // the hinge end
  gate.add(M(rbox(GLEN, GTH - 0.04, 0.05, 0.01), glass('#cfe8f4', 0.2), { at: [GLEN / 2, 0, GWD / 2 - 0.03], cast: false })); // the glass side (the cutaway)
  for (const y of [GTH / 2, -GTH / 2]) gate.add(M(rbox(GLEN, 0.16, 0.16, 0.04), brass(0.22), { at: [GLEN / 2, y, GWD / 2 - 0.02] }));
  for (const x of [0.07, GLEN - 0.07]) gate.add(M(rbox(0.16, GTH, 0.16, 0.04), brass(0.22), { at: [x, 0, GWD / 2 - 0.02] }));
  for (let i = 1; i <= 5; i++) gate.add(M(rbox(0.16, GTH - 0.1, GWD - 0.3, 0.03), steel(0.3), { at: [i * GLEN / 6, 0, 0] })); // inside ribs
  for (const x of [GLEN * 0.34, GLEN * 0.68]) gate.add(M(new THREE.BoxGeometry(0.5, GTH + 0.22, GWD + 0.06), dark, { at: [x, 0, 0] })); // dark bands
  gate.add(M(new THREE.BoxGeometry(0.4, GTH + 0.18, GWD + 0.06), matte('#2a2c34', 0.6), { at: [GLEN - 0.2, 0, 0] }));
  for (const z of [-0.9, 0.9]) gate.add(M(cyl(0.16, 0.38, 12), paint('#c93a35'), { at: [GLEN * 0.55, GTH / 2 + 0.26, z] })); // air valves
  gate.add(M(cyl(0.26, 0.3, 14), iron(0.4), { at: [-0.05, -0.25, 0.8], rot: [0, 0, Math.PI / 2] })); // the drain port on the hinge end
  gate.add(M(cyl(0.34, GWD + 0.5, 16), brass(0.22), { at: [0, 0, 0], rot: [Math.PI / 2, 0, 0] }));
  gate.add(scatter(cyl(0.05, 0.1, 6), brass(0.25), 60, (i, d) => { d.position.set(0.5 + (i % 30) * (GLEN - 1) / 29, i < 30 ? GTH / 2 + 0.1 : -GTH / 2 - 0.1, GWD / 2 - 0.25); }, { cast: false }));
  // the water inside (it floods in on "full of water", runs out through the drain on "the water runs out") and the air above it
  const inW = GLEN - 0.3, inH = GTH - 0.2, inD = GWD - 0.3;
  const wGeo = new THREE.BoxGeometry(inW, inH, inD); wGeo.translate(inW / 2, 0, 0);
  const water = M(wGeo, new THREE.MeshStandardMaterial({ color: '#35b6ee', roughness: 0.08, transparent: true, opacity: 0.9, emissive: '#1b6fa8', emissiveIntensity: 0.5, envMapIntensity: 1.6, depthWrite: false }), { at: [0.18, 0, 0], cast: false });
  gate.add(water);
  const bubbles = [];
  for (let i = 0; i < 34; i++) { const b = M(new THREE.SphereGeometry(0.1 + R() * 0.07, 10, 8), glow('#ffffff', 1.5), { cast: false }); b.userData.ph = R(); b.userData.z = (R() - 0.5) * (inD - 0.4); b.userData.s = 0.5 + R() * 0.8; gate.add(b); bubbles.push(b); }
  const T_AIR = W.air - 0.15;
  timed.push((t) => {
    const f = fill(t), th = gateAngle(t) + (t > W.heavy && t < W.pump ? 0.0 : 0);
    gate.rotation.z = th;
    water.scale.x = Math.max(0.0001, f);
    water.visible = f > 0.002;
    // flooding: the water rises along the box; draining: it falls back toward the hinge end
    bubbles.forEach((b, i) => {
      const on = t >= T_AIR && t < W.upright + 0.4, u = ((t - T_AIR) * 0.55 * b.userData.s + b.userData.ph) % 1;
      b.visible = on;
      b.position.set(0.5 + u * (GLEN - 1.0), -GTH * 0.32 + 0.6 * Math.abs(Math.sin(u * 5 + i)) * (0.3 + u), b.userData.z);
      b.scale.setScalar(Math.min(1, u * 8) * (0.6 + 0.5 * u));
    });
  });
  // the pull that fails: a red arrow at the far end pulls up on "far too heavy to lift"
  const arrow = G(M(cyl(0.18, 2.6, 10), glow('#ff4a3a', 2.4), { at: [0, 1.3, 0], cast: false }), M(new THREE.ConeGeometry(0.55, 1.0, 14), glow('#ff4a3a', 2.4), { at: [0, 3.1, 0], cast: false }));
  arrow.position.set(HX + GLEN - 0.7, HY + 1.2, GWD / 2 + 0.3);
  arrow.userData.floats = true;
  g.add(arrow);
  timed.push((t) => {
    const k = sm((t - (W.heavy - 0.1)) / 0.3) * (1 - sm((t - (W.pump - 0.2)) / 0.3)), p = (t - W.heavy) * 6;
    arrow.visible = k > 0.01;
    arrow.scale.set(1, Math.max(0.01, k), 1);
    arrow.position.y = HY + 1.2 + 0.35 * Math.max(0, Math.sin(p)) * k;
  });

  // ---- the compressor on a gantry, and the air pipe down to the hinge, with a pulse of air running along it ----
  const comp = G(
    M(rbox(5.2, 0.4, 3.2, 0.06), paint('#27406b'), { at: [0, 0, 0] }),
    M(rbox(2.8, 1.6, 2.0, 0.12), paint('#f0b83a'), { at: [-0.7, 1.0, 0] }),
    M(cyl(0.7, 2.2, 18), paint('#c93a35'), { at: [1.4, 1.1, 0], rot: [0, 0, Math.PI / 2] }),
    M(cyl(0.3, 0.12, 14), glass('#ffffff', 0.9), { at: [-0.7, 1.4, 1.05], rot: [Math.PI / 2, 0, 0] }),
    M(cyl(0.12, 1.2, 8), steel(0.3), { at: [-1.6, 2.4, 0.4] }),
  );
  comp.position.set(6.3, TANK_H + 0.4, -TANK_D / 2 + 1.4);
  g.add(comp);
  g.add(M(rbox(0.5, TANK_H + 0.4, 0.5, 0.06), iron(0.4), { at: [6.3 + 2.2, (TANK_H + 0.4) / 2, -TANK_D / 2 + 1.4] }));
  const pts = [[5.4, TANK_H + 0.2, -3.2], [5.4, 9.4, -3.3], [5.4, 4.0, -3.3], [5.4, 0.9, -3.3], [-3.0, 0.9, -3.3], [-4.7, 0.9, -2.3], [-4.8, 1.15, -1.6]];
  const airPipe = M(pipe(pts, 0.2, 10, 120), paint('#f0b83a'), { cast: true });
  g.add(airPipe);
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.3);
  const beads = [];
  for (let i = 0; i < 14; i++) { const b = M(new THREE.SphereGeometry(0.34, 10, 8), glow('#ffffff', 2.0), { cast: false }); b.userData.floats = true; g.add(b); beads.push(b); }
  timed.push((t) => beads.forEach((b, i) => {
    const on = t >= W.pump && t < W.upright + 0.6, u = (((t - W.pump) * 0.4 + i / beads.length) % 1);
    b.visible = on;
    if (on) b.position.copy(curve.getPoint(u));
  }));

  // ---- the water drops that run out of the drain port, baked with Rapier ----
  const T_DROP = W.runs - 0.05, N = 80;
  const drops = [], bodies = [], impulses = [];
  const dropMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#9ae8ff').multiplyScalar(1.25) });
  for (let i = 0; i < N; i++) {
    const r = 0.13 + R() * 0.1, px = HX - 0.35 - R() * 0.3, pz = 0.8 + (R() - 0.5) * 0.4, py = HY - 0.25 + (R() - 0.5) * 0.2;
    const m = M(new THREE.SphereGeometry(r, 12, 9), dropMat, { cast: false });
    m.position.set(px, py, pz); m.visible = false; m.userData.floats = true;
    g.add(m); drops.push(m);
    bodies.push({ id: 'd' + i, mesh: m, shape: 'sphere', radius: r, at: [px, py, pz], mass: 0.05, friction: 0.2, restitution: 0.1, linearDamping: 2.2, angularDamping: 1.0 });
    impulses.push({ t: i * 0.019, body: 'd' + i, impulse: [-(0.06 + R() * 0.07), -0.01, (R() - 0.2) * 0.06] });
  }
  const colliders = [
    { shape: 'box', size: [0.4, 0.1, 2.4], at: [HX - 0.5, HY - 0.55, 0.8], friction: 0.0 }, // the lip the drops rest on until they are released
    { shape: 'box', size: [13.4, 0.5, GWD + 2.4], at: [0, 0.25, 0] }, // the housing floor
    { shape: 'box', size: [TANK_W, 0.2, TANK_D], at: [0, -0.1, 0], friction: 0.6 }, // the seabed
    { shape: 'box', size: [0.2, TANK_H, TANK_D], at: [-TANK_W / 2 + 0.1, TANK_H / 2, 0] }, { shape: 'box', size: [TANK_W, TANK_H, 0.2], at: [0, TANK_H / 2, TANK_D / 2 - 0.1] }, { shape: 'box', size: [TANK_W, TANK_H, 0.2], at: [0, TANK_H / 2, -TANK_D / 2 + 0.1] },
    { shape: 'box', size: [1.2, 2.0, GWD + 2.4], at: [-6.3, 1.0, 0] },
  ];
  const sim = bakePhysics({ duration: CUT.barrier - T_DROP + 0.3, fps: 60, colliders, bodies, impulses });
  timed.push((t) => {
    drops.forEach((m, i) => { m.visible = t >= T_DROP + i * 0.019 - 0.02; });
    if (t >= T_DROP - 0.1) sim.apply(Math.max(0, t - T_DROP));
  });

  // life in the sea behind the gate: a school of fish, and a ship passing over on the surface
  const fish = [];
  const fishGeo = new THREE.SphereGeometry(0.28, 10, 8); fishGeo.scale(1.6, 0.8, 0.5);
  for (let i = 0; i < 16; i++) {
    const f = G(M(fishGeo, paint(['#f0b83a', '#e8742a', '#c9e8f0', '#ff8a7a'][i % 4], { roughness: 0.3 }), { cast: false }), M(new THREE.ConeGeometry(0.2, 0.4, 4), paint('#e8742a'), { at: [-0.5, 0, 0], rot: [0, 0, Math.PI / 2], cast: false }));
    f.userData = { floats: true, y: 3.2 + R() * 4.8, z: -3.4 + R() * 1.1, v: 0.5 + R() * 0.6, ph: R() * 20, dir: i % 3 ? 1 : -1 };
    g.add(f); fish.push(f);
  }
  timed.push((t) => fish.forEach((f) => { const { y, z, v, ph, dir } = f.userData, u = ((t * v * 0.05 + ph) % 1 + 1) % 1; f.position.set(dir * (-8 + 16 * u), y + 0.4 * Math.sin(t * 1.3 + ph), z); f.rotation.y = dir > 0 ? 0 : Math.PI; }));
  const ship = makeShip({ kind: 'ferry', L: 30, hull: '#c93a35', seed: 2 });
  ship.scale.setScalar(0.12);
  g.add(ship);
  timed.push((t) => { ship.position.set(-9 + 20 * ((t - CUT.reveal) / (CUT.barrier - CUT.reveal)), SEA_Y + 0.3, -3.0); ship.rotation.y = 0; });

  // ---- one flight ----
  const shots = [
    { name: 'reveal: the gate lying flat; hinged; flooded; too heavy; air in; the water runs out; it floats up and stands', from: CUT.reveal, to: CUT.barrier, in: 'cut', mood: STAGE, shadow: 24, hazeD: 0.0026,
      T: [CUT.reveal, 25.0, 26.4, 28.5, 30.3, 31.9, 33.3, CUT.barrier],
      pos: [[9, 6.0, 34], [2, 4.0, 26], [2, 4.0, 24], [1, 4.0, 28], [-3, 3.4, 22], [-1, 4.6, 29], [-4, 5.2, 33], [-1, 6.4, 38]],
      look: [[0, 0.6, 0], [-2, 0.3, 0], [-1, 0.2, 0], [-1, 1.0, 0], [-4, 0, 0], [-3, 2.6, 0], [-3.2, 4.2, 0], [-2.5, 4.2, 0]],
      fov: [42, 42, 42, 42, 42, 42, 42, 44], focus: [36, 26, 24, 28, 22, 28, 34, 38], K: 50, band: 0.02, pace: 'push', drift: 0.15 },
  ];
  const labels = [
    ['STEEL BOX', { at: [2, 3.6, 2], from: W.steel, to: W.hinged - 0.1, size: 0.062, rim: '#f2b24a' }],
    ['HINGED', { at: [HX, 3.2, 2], from: W.hinged, to: W.water - 0.2, size: 0.066, rim: '#f2b24a' }],
    ['FULL OF WATER', { at: [2, 3.8, 2], from: W.water, to: W.heavy - 0.15, size: 0.058, rim: '#59d8ff' }],
    ['TOO HEAVY', { at: [4.5, 5.5, 2], from: W.heavy, to: W.pump - 0.1, size: 0.066, rim: '#ff6b5a', icon: 'x' }],
    ['AIR IN', { at: [5.4, 6.4, -3.2], from: W.pump, to: W.runs - 0.1, size: 0.066, rim: '#7fe3ff' }],
    ['WATER OUT', { at: [-6.6, 2.8, 1], from: W.runs, to: W.floats - 0.1, size: 0.062, rim: '#59d8ff' }],
    ['LIKE A DOOR', { at: (t) => [HX + 2, 6.0, 1.5], from: W.upright + 0.3, to: CUT.barrier - 0.05, size: 0.062, rim: '#49d67c', icon: 'tick' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
