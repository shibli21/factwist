// 012 place: the PANTHEON in Rome, on a bright morning. The portico of granite columns, the brick drum and the grey
// stepped dome with its open eye, on a cobbled piazza with the obelisk fountain, café umbrellas and old house fronts.
// ONE flight (flight 2): from the piazza up past the portico, over the dome and round its eye.
// Local space: piazza floor y = 0, the rotunda's centre at (0, 0, RZ), the portico faces +z. Toy scale (about 0.7 of
// the real thing, with the people at full size).
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, metal, iron, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, scatter, lampPole, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint, smoke } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { cobbleTex, facadeTex, stonePine, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.DAY, 40, 40);
const RZ = -16, R = 18, DRUM = 16; // rotunda centre z, radius, drum height
const COL_H = 8.4, COL_R = 0.55;
const MARBLE = '#e6dccb', GRANITE = '#8d8590', BRICK = '#c99a72', LEAD = '#9aa1ab';

function brickTex() {
  const r = rng(17);
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#b98a64'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = ((y / 16) % 2) * 24 - 24; x < w; x += 48) {
      const v = r();
      c.fillStyle = v < 0.33 ? '#c99a72' : v < 0.66 ? '#be8c66' : '#d2a780';
      c.fillRect(x + 2, y + 2, 44, 12);
    }
    for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(80,60,50,${r() * 0.12})`; c.fillRect(r() * w, r() * h, 10 + r() * 50, 4 + r() * 30); }
  }, { repeat: [24, 6] });
}

function column(h = COL_H, r0 = COL_R) {
  const g = new THREE.Group(), marble = paint(MARBLE, { roughness: 0.45, clearcoat: 0.4 });
  g.add(M(rbox(r0 * 2.7, 0.3, r0 * 2.7, 0.03), marble, { at: [0, 0.15, 0] })); // plinth
  g.add(M(lathe([[r0 * 1.32, 0], [r0 * 1.32, 0.12], [r0 * 1.2, 0.2], [r0 * 1.12, 0.26], [r0 * 1.22, 0.34], [r0 * 1.05, 0.45], [r0 * 1.0, 0.5]], 32), marble, { at: [0, 0.3, 0] })); // base mouldings
  g.add(M(lathe([[r0, 0], [r0 * 0.98, h * 0.4], [r0 * 0.86, h * 0.86], [r0 * 0.84, h * 0.86 + 0.01]], 32), paint(GRANITE, { roughness: 0.32, clearcoat: 0.8 }), { at: [0, 0.8, 0] })); // granite shaft
  g.add(M(new THREE.TorusGeometry(r0 * 0.87, 0.05, 8, 28), marble, { at: [0, 0.8 + h * 0.86, 0], rot: [Math.PI / 2, 0, 0] })); // necking ring
  const cap = lathe([[r0 * 0.86, 0], [r0 * 1.0, 0.35], [r0 * 1.3, 0.75], [r0 * 1.5, 0.95], [r0 * 0.2, 0.95]], 16);
  g.add(M(cap, paint('#efe4cf', { roughness: 0.5 }), { at: [0, 0.8 + h * 0.86, 0] })); // capital bell
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; g.add(M(new THREE.SphereGeometry(r0 * 0.28, 8, 6), paint('#efe4cf', { roughness: 0.5 }), { at: [Math.cos(a) * r0 * 1.05, 0.8 + h * 0.86 + 0.35, Math.sin(a) * r0 * 1.05], scale: [1, 1.6, 0.6] })); } // acanthus leaves
  g.add(M(rbox(r0 * 3.1, 0.24, r0 * 3.1, 0.03), marble, { at: [0, 0.8 + h * 0.86 + 1.07, 0] })); // abacus
  g.userData.top = 0.8 + h * 0.86 + 1.19;
  return g;
}

export function buildPantheon() {
  const g = new THREE.Group(), r = rng(22);
  const cast = makeCast(g);
  const timed = [];
  const marble = paint(MARBLE, { roughness: 0.45, clearcoat: 0.4 });

  // ---- piazza ----
  g.add(M(new THREE.PlaneGeometry(400, 400), mapped(cobbleTex(4, [140, 140]), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));

  // ---- the rotunda: brick drum with cornices, the stepped lead dome and the eye ----
  const rot = new THREE.Group();
  rot.position.set(0, 0, RZ);
  g.add(rot);
  rot.add(M(new THREE.CylinderGeometry(R, R, DRUM, 72, 1, true), mapped(brickTex(), 0.85), { at: [0, DRUM / 2, 0] }));
  for (const [y, d] of [[5.5, 0.35], [11, 0.45], [DRUM, 0.6]]) rot.add(M(lathe([[R, -0.25], [R + d, -0.12], [R + d, 0.15], [R + d * 0.4, 0.25], [R, 0.25]], 72), marble, { at: [0, y, 0] }));
  // the dome: lead-grey, shallow, with seven steps round its foot
  const steps = [];
  for (let i = 0; i < 7; i++) steps.push([R - i * 0.55, i * 0.62], [R - i * 0.55 - 0.08, (i + 1) * 0.62]);
  rot.add(M(lathe([[R + 0.05, 0], ...steps, [R - 4.2, 4.4]], 72), paint('#cfc4b2', { roughness: 0.7, clearcoat: 0.2 }), { at: [0, DRUM, 0] }));
  const domePts = [];
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * (Math.PI / 2 - 0.13); domePts.push([Math.cos(a) * (R - 3.4), 2.8 + Math.sin(a) * 11]); }
  domePts.push([2.6, 2.8 + 11 * Math.sin(Math.PI / 2 - 0.13)]);
  const dome = M(lathe(domePts, 96), paint(LEAD, { roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3, metalness: 0.1 }), { at: [0, DRUM, 0] });
  rot.add(dome);
  const topY = DRUM + 2.8 + 11 * Math.sin(Math.PI / 2 - 0.13);
  // lead seams: ribs down the dome
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * TAU, pts = [];
    for (let i = 0; i <= 12; i++) { const b = (i / 12) * (Math.PI / 2 - 0.15); const rr = Math.cos(b) * (R - 3.4) + 0.06, y = DRUM + 2.8 + Math.sin(b) * 11 + 0.03; pts.push(new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr)); }
    rot.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.06, 5), metal('#aab1ba', 0.35), { cast: false }));
  }
  // the eye: a dark round hole with a bronze lip
  rot.add(M(new THREE.CircleGeometry(2.62, 48), new THREE.MeshBasicMaterial({ color: '#1a1620' }), { at: [0, topY - 0.25, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  rot.add(M(new THREE.TorusGeometry(2.7, 0.18, 12, 64), brass(0.25), { at: [0, topY - 0.05, 0], rot: [Math.PI / 2, 0, 0] }));
  // a shaft of sun goes in through the eye: a soft beam inside (seen only from above, through the hole)
  rot.add(M(cyl(2.5, 6, 32), new THREE.MeshBasicMaterial({ color: '#fff3d2', transparent: true, opacity: 0.18, depthWrite: false }), { at: [0, topY - 3.4, 0], cast: false }));

  // ---- the block between drum and portico, and the portico ----
  const PZ0 = RZ + R - 3, PZ1 = 10.5;
  g.add(M(rbox(22, 15.5, 6, 0.1), mapped(brickTex(), 0.85), { at: [0, 7.75, PZ0 - 3] }));
  g.add(M(rbox(22.6, 0.5, 7, 0.05), marble, { at: [0, 15.6, PZ0 + 0.5] }));
  const tri = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }); geo.translate(0, 0, -d / 2); return geo; };
  g.add(M(tri(21, 4.2, 1), marble, { at: [0, 15.85, PZ0 + 0.5] })); // the upper, set-back pediment
  // steps up to the portico
  for (let i = 0; i < 4; i++) g.add(M(rbox(23 - i * 0.2, 0.22, PZ1 - PZ0 + 3.5 - i * 0.5, 0.02), marble, { at: [0, 0.11 + i * 0.22, (PZ0 + PZ1) / 2 + 1.3 - i * 0.25] }));
  const FLOOR = 0.88;
  // sixteen columns: eight across the front, two rows of four behind
  const cols = [];
  for (let i = 0; i < 8; i++) cols.push([-9.1 + i * 2.6, PZ1]);
  for (const z of [PZ1 - 3.4, PZ1 - 6.8]) for (const x of [-9.1, -6.5, 6.5, 9.1]) cols.push([x, z]);
  const top = column().userData.top;
  for (const [x, z] of cols) g.add(at(column(), x, FLOOR, z));
  const ENT = FLOOR + top;
  // entablature: architrave, the inscribed frieze, a cornice with dentils
  g.add(M(rbox(21.4, 0.8, 1.6, 0.03), marble, { at: [0, ENT + 0.4, PZ1] }));
  const inscr = signTex(['M·AGRIPPA·L·F·COS·TERTIVM·FECIT'], { w: 2048, h: 128, bg: '#e9dfcd', fg: '#2a2430', border: null, pad: 0.16 });
  g.add(M(rbox(21.4, 1.0, 1.5, 0.02), marble, { at: [0, ENT + 1.3, PZ1 - 0.02] }));
  g.add(M(new THREE.PlaneGeometry(20.4, 0.85), mapped(inscr, 0.6), { at: [0, ENT + 1.3, PZ1 + 0.74], cast: false }));
  g.add(M(rbox(22.4, 0.45, 2.0, 0.03), marble, { at: [0, ENT + 2.05, PZ1 + 0.1] }));
  const dent = scatter(new THREE.BoxGeometry(0.16, 0.2, 0.16), matte('#dcd2bf', 0.6), 70, (i, d) => { d.position.set(-10.9 + i * 0.316, ENT + 1.72, PZ1 + 0.95); });
  g.add(dent);
  g.add(M(rbox(21.4, 2.2, PZ1 - PZ0 + 0.6, 0.05), marble, { at: [0, ENT + 1.1, (PZ0 + PZ1) / 2] })); // the portico's roof block
  g.add(M(tri(22.4, 4.6, PZ1 - PZ0 + 0.8), marble, { at: [0, ENT + 2.25, (PZ0 + PZ1) / 2 + 0.1] })); // pediment
  g.add(M(tri(19.8, 3.7, 0.2), paint('#d8cebd', { roughness: 0.7 }), { at: [0, ENT + 2.55, PZ1 + 0.62] })); // the tympanum, set back
  g.add(M(new THREE.TorusGeometry(1.0, 0.18, 10, 32), brass(0.3), { at: [0, ENT + 4.0, PZ1 + 0.76] })); // bronze wreath
  // the great bronze doors with studs, set in the back wall of the portico
  const doorZ = PZ0 + 0.55;
  g.add(M(rbox(4.6, 7.0, 0.3, 0.03), marble, { at: [0, FLOOR + 3.5, doorZ] }));
  for (const s of [-1, 1]) {
    const d = M(rbox(2.0, 6.4, 0.2, 0.02), metal('#7a5a32', 0.35), { at: [s * 1.05, FLOOR + 3.2, doorZ + 0.2] });
    g.add(d);
    const studs = scatter(new THREE.SphereGeometry(0.05, 8, 6), brass(0.25), 40, (i, o) => { o.position.set(s * 1.05 + ((i % 5) - 2) * 0.36, FLOOR + 0.6 + Math.floor(i / 5) * 0.75, doorZ + 0.32); });
    g.add(studs);
  }

  // ---- the piazza: fountain with obelisk, umbrellas, house fronts, pines ----
  const FZ = 30, FX = -11;
  const fountain = new THREE.Group();
  at(fountain, FX, 0, FZ);
  g.add(fountain);
  fountain.add(M(lathe([[0, 0], [3.4, 0], [3.5, 0.6], [3.3, 0.7], [3.1, 0.3], [0, 0.3]], 48), paint('#ded3c0', { roughness: 0.5 })));
  fountain.add(M(cyl(3.15, 0.04, 48), new THREE.MeshPhysicalMaterial({ color: '#5fa6c9', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }), { at: [0, 0.52, 0], cast: false }));
  fountain.add(M(lathe([[1.3, 0], [1.3, 1.6], [1.0, 1.8], [0.9, 2.6], [1.1, 2.8], [0, 2.8]], 4), paint('#e0d6c4', { roughness: 0.5 }), { rot: [0, Math.PI / 4, 0] }));
  fountain.add(M(lathe([[0.55, 0], [0.42, 6.5], [0.01, 7.2]], 4), paint('#d9a77a', { roughness: 0.45 }), { at: [0, 2.8, 0], rot: [0, Math.PI / 4, 0] })); // obelisk
  fountain.add(M(new THREE.SphereGeometry(0.25, 12, 8), brass(0.2), { at: [0, 10.15, 0] }));
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4; fountain.add(M(new THREE.SphereGeometry(0.32, 12, 8), paint('#c7bba8', { roughness: 0.6 }), { at: [Math.cos(a) * 1.4, 1.2, Math.sin(a) * 1.4] })); }
  const jets = [0, 1, 2, 3].map((k) => { const a = (k / 4) * TAU + Math.PI / 4; return smoke({ at: [FX + Math.cos(a) * 1.75, 1.15, FZ + Math.sin(a) * 1.75], rate: 18, life: 0.7, rise: -0.8, drift: [Math.cos(a) * 1.4, Math.sin(a) * 1.4], size: [0.12, 0.35], color: '#e9f4fb', opacity: 0.5, soft: true, seed: 3 + k }); });
  jets.forEach((j) => g.add(j.g));
  // café umbrellas and tables
  const umb = (c1) => { const u = new THREE.Group(); u.add(M(cyl(0.04, 2.4, 8), steel(0.3), { at: [0, 1.2, 0] }), M(new THREE.ConeGeometry(1.5, 0.6, 8, 1, true), paint(c1, { side: THREE.DoubleSide, roughness: 0.6 }), { at: [0, 2.5, 0] }), M(cyl(0.5, 0.05, 16), paint('#efe6d0', { roughness: 0.5 }), { at: [0, 0.75, 0] }), M(cyl(0.05, 0.75, 8), iron(), { at: [0, 0.37, 0] })); return u; };
  [[-16, 18, '#c44140'], [-18.5, 21.5, '#efe6d0'], [-17, 38, '#c44140'], [13, 23, '#1f6e7a'], [15.4, 26.6, '#efe6d0'], [12.5, 28.5, '#1f6e7a']].forEach(([x, z, c]) => g.add(at(umb(c), x, 0, z)));
  // house fronts round the square
  const houses = ['#d49a5a', '#c66e4a', '#e0b86a', '#b9785a', '#d8a070', '#c98a5a', '#e6c48a', '#b56a4a'];
  const house = (w, h, d, c, seed) => { const b = new THREE.Group(); b.add(M(new THREE.BoxGeometry(w, h, d), mapped(facadeTex(c, seed % 3, Math.round(h / 3.2), Math.round(w / 3)), 0.9), { at: [0, h / 2, 0] })); b.add(M(rbox(w + 0.4, 0.5, d + 0.4, 0.05), paint('#a8503a', { roughness: 0.7 }), { at: [0, h + 0.2, 0] })); b.add(M(rbox(w + 0.2, 0.3, 0.4, 0.03), matte('#e9dcc4', 0.8), { at: [0, h - 0.4, d / 2 + 0.1] })); return b; };
  for (let i = 0; i < 6; i++) { g.add(at(house(9, 14 + r() * 6, 8, houses[i], i), -24 - (i % 2) * 2, 0, 34 - i * 10, Math.PI / 2)); g.add(at(house(9, 14 + r() * 6, 8, houses[(i + 3) % 8], i + 10), 24 + (i % 2) * 2, 0, 34 - i * 10, -Math.PI / 2)); }
  for (let i = 0; i < 6; i++) g.add(at(house(9, 15 + r() * 5, 8, houses[(i + 5) % 8], i + 20), -22 + i * 9, 0, 48));
  for (let i = 0; i < 10; i++) g.add(at(house(12, 16 + r() * 8, 10, houses[i % 8], i + 40), -60 + i * 13, 0, -46 - r() * 6));
  for (const [x, z] of [[-30, -22], [32, -18], [-38, 6], [40, 0]]) g.add(at(stonePine(13 + r() * 3, Math.round(x)), x, 0, z));
  for (const [x, z] of [[-9, 18], [9, 18], [-9, 36], [9, 36]]) g.add(at(lampPole(4.4, false), x, 0, z, x < 0 ? 0 : Math.PI));
  // bollards along the portico steps
  for (let i = 0; i < 9; i++) g.add(M(cyl(0.18, 0.8, 12), paint('#e1d7c4', { roughness: 0.5 }), { at: [-12 + i * 3, 0.4, PZ1 + 5.2] }));

  // ---- people on the piazza ----
  const TOUR = [
    { costume: { kind: 'plain', color: '#e2573a', button: '#e2573a' }, hat: 'cap', hatOpt: { color: '#2f5d8a' }, hairColor: '#3a2a20' },
    { costume: { kind: 'plain', color: '#f0c23a', button: '#f0c23a' }, hair: 'bun', hairColor: '#6b3a22', glasses: true },
    { costume: { kind: 'suit', jacket: '#2f6d6a', tie: '#f0b83a' }, hair: 'side', hairColor: '#2b2420' },
  ];
  const t1 = cast.add('t1', makeStickman(TOUR[0]), { at: [-0.8, 0, 34.2], yaw: 1.6 });
  const t2 = cast.add('t2', makeStickman(TOUR[1]), { at: [5.6, 0, 32.2], yaw: -1.6 });
  const t3 = cast.add('t3', makeStickman(TOUR[2]), { at: [2.6, 0, 33.0], yaw: 2.8 });
  t1.at(CUT.s2 - 0.8).walkTo([1.3, 0, 33.7], { yaw: 2.7 }).then.point([0, 22, RZ], { hand: 'L', hold: 2.0 }).lookAt([0, 22, RZ], { dur: 3 });
  t2.at(CUT.s2 - 0.8).walkTo([3.6, 0, 32.4], { yaw: -2.9 }).then.lookAt([0, 18, RZ], { dur: 3 });
  t2.at(W.largest).gasp(1.0);
  t3.at(CUT.s2).lookAt([0, 18, RZ], { dur: 3 });
  t1.at(W.pantheon).face('happy');
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.2, color: '#b8b0a6', life: 0.5, spread: 0.18, opacity: 0.25, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [6, topY - 0.6, RZ + 9.5], size: 1.6, t0: 8.54 }, { at: [0, topY + 0.1, RZ + 2.7], size: 1.4, t0: 9.8 }, { at: [FX, 10.15, FZ], size: 0.8, t0: 6.77 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); jets.forEach((j) => j.update(t)); });

  const shots = [
    // ONE flight: from the fountain, up past the pediment, over the dome, round its eye
    { name: 'pantheon: the largest concrete dome, no steel, 1,900 years', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN, shadow: 45, hazeD: 0.0035,
      // depth plan: tourists and fountain near, the portico middle, the dome far; the camera stays on the axis (x about 0),
      // pushes toward the dome and climbs over it, so the push passes all three
      T: [CUT.s2, W.largest, W.dome + 0.2, W.steel, W.y1900, CUT.s3],
      pos: [[2.6, 2.0, 49], [2.2, 3.0, 45], [1.2, 8, 38], [0.6, 22, 30], [0.3, 38, 18], [0, 44, 5]],
      look: [[0.3, 5.0, 22], [0.2, 6.5, 16], [0, 13, 0], [0, 24, -12], [0, 27, -14], [0, 28, -15]],
      fov: [46, 44, 42, 40, 40, 40], focus: [20, 38, 44, 38, 26, 18], K: [80, 60, 50, 40, 40, 40], pace: 'push', band: 0.02 },
  ];
  const labels = [
    ['NO STEEL', { at: [0, topY + 3.2, RZ], from: W.steel, to: W.stood, rim: '#ff6b5a', icon: 'x', size: 0.052 }],
    ['1,900 YEARS', { at: [0, topY + 3.2, RZ], from: W.y1900, to: CUT.s3 - 0.05, rim: '#f6c35a', size: 0.06 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
