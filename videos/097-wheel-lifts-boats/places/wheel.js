// 097 place: THE WHEEL. A glossy toy rotating boat lift, 28 m across, with the lower canal basin on its -x side and
// the canal in the air (the aqueduct) on its +x side. Five flights (timing.json CUT):
//   wheel    18.7   "replace them with one giant wheel": it grows out of the ground; 1,800 tonnes; two arms; a gondola;
//                   the boat floats in at the bottom and the gates close
//   kettles  39.9   "must take enormous power. It doesn't.": eight giant kettles come to the boil, one by one
//   turn     47.4   "the wheel turns, the boat rises 24 metres": the half turn
//   top      51.7   the gates open and the boat sails out onto the canal in the air
//   hero     55.7   "This is the Falkirk Wheel, in Scotland": the whole wheel from the basin (the reveal place has 29.2 to 39.9)
// The axle runs along x. The two gondolas ride the ends of the arms and stay level (they counter-turn), so a gondola
// at the bottom (water level y = 0) is exactly 24 m below the one at the top (y = 24). Everything is a function of t.
import * as THREE from 'three';
import { paint, matte, brass, steel, iron, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, band, forestHill, tufts, pebbles, lampPole, hangar, signTex, tree, grassTex, concreteTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea } from '@kit/toy/water.js';
import { smoke } from '@kit/toy/fx.js';
import { makeBoat } from '../boat.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LENGTH = timing.frames / timing.fps;

export const R = 12, AXY = 12, GL = 20, GW = 7.4, GD = 2.4; // arm radius, axle height, gondola length / width / depth
export const PLATE_X = 11.2, EDGE = 11.9; // the arm plates stand at x = +-11.2; the canals start at x = +-11.9
const T_ROT0 = 47.5, T_ROT1 = 52.0; // the half turn ("So the wheel turns")
const T_GATE_CLOSE = W.gates + 0.3, T_GATE_OPEN = W.open; // the gates close on "close", open on "open"
const T_BUILD = CUT.wheel + 0.2; // the wheel grows out of the ground on "one giant wheel"
export const SUN = { ...sunAt(MOOD.DAY, -58, 36), sunI: 2.6, haze: '#cfe0ec', hazeD: 0.0016 };
const sm = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// ---- the boat's path (world x; y and z follow the gondola while it rides in it) ----
const V = 3.5, XIN = -3.25;
function boatA(t) {
  const xr = -13.5 + V * (t - 26.0); // it reaches the gondola's mouth at 26.0 and floats in ("a boat floats in at the bottom")
  const ts = 26.0 + (-4.3 + 13.5) / V, T = 0.6; // then slows to rest in the middle
  let x = xr;
  if (t >= ts) x = -4.3 + (XIN + 4.3) * (1 - Math.pow(1 - Math.min(1, (t - ts) / T), 2));
  if (t >= T_GATE_OPEN + 0.9) { const s = t - (T_GATE_OPEN + 0.9); x = XIN + (s < 1.4 ? 0.5 * 2.5 * s * s : 2.45 + V * (s - 1.4)); } // sails out at the top
  return { x, y: 0, z: 0, riding: t >= ts - 0.2 };
}

function plateGeo() { // one arm plate: a bar with a head at each end; each head has a U notch the boat passes through
  const hw = 5.6, nw = 3.95, cw = 1.4, vt = R + 2.4, vh = R - 3.2;
  // walk the outline once: right side up, across the notch, left side down, then the same under the axle
  const top = [[cw, 0], [cw, vh - 3.0], [hw * 0.72, vh - 0.5], [hw, vh + 1.0], [hw, vt - 0.9], [hw - 0.9, vt], [nw, vt], [nw, vt - 5.4], [-nw, vt - 5.4], [-nw, vt], [-hw + 0.9, vt], [-hw, vt - 0.9], [-hw, vh + 1.0], [-hw * 0.72, vh - 0.5], [-cw, vh - 3.0], [-cw, 0]];
  const bottom = top.map(([u, v]) => [-u, -v]);
  const sh = new THREE.Shape();
  const all = [...top, ...bottom];
  all.forEach(([u, v], i) => (i ? sh.lineTo(u, v) : sh.moveTo(u, v)));
  sh.closePath();
  for (const sv of [-1, 1]) for (const u of [-3.1, 0, 3.1]) { const h = new THREE.Path(); h.absarc(u, sv * 7.0, 1.0, 0, Math.PI * 2, true); sh.holes.push(h); } // lightening holes under each notch
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 2, curveSegments: 4 });
  geo.translate(0, 0, -0.4);
  geo.rotateY(Math.PI / 2); // shape u -> -z, v -> y, thickness -> x
  return geo;
}

const beam = (a, b, w, d, mat) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
  const m = M(rbox(w, len, d, 0.08), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
};
const metreUV = (geo, sx, sy) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy); return geo; };

export function buildWheel() {
  const g = new THREE.Group(), timed = [];
  const WHITE = paint('#e4ebf1', { roughness: 0.3 }), ORANGE = paint('#e8742a', { roughness: 0.3 }), TEAL = paint('#1f9aa8', { roughness: 0.28 }), NAVY = paint('#27406b', { roughness: 0.3 });
  const concrete = mapped(concreteTex(3, 5), 0.88);
  concrete.map.repeat.set(0.18, 0.18);
  // the ripples slide a whole number of tiles in LENGTH seconds, so the water at the last frame is the water at frame 0 (the loop)
  const sea = makeSea({ size: 1, swell: 30, ripple: 9, color: '#3aa9c9', chop: 0.3, patches: 0.0, rough: 0.08, env: 1.6, flow: [[1 / LENGTH, 2 / LENGTH], [-3 / LENGTH, 5 / LENGTH]] });
  timed.push((t) => sea.update(t));
  const waterMat = sea.mat;

  // ---------------- ground: grass with the canal slot cut out of it ----------------
  const PIT = 15; // the wheel dips into a pool 30 m wide: its arm heads swing out to about 14 m either side
  const SLOT = [[-300, -3.9], [-EDGE, -3.9], [-EDGE, -PIT], [EDGE, -PIT], [EDGE, PIT], [-EDGE, PIT], [-EDGE, 3.9], [-300, 3.9]];
  const land = new THREE.Shape();
  land.moveTo(-300, -140); land.lineTo(170, -140); land.lineTo(170, 140); land.lineTo(-300, 140); land.closePath();
  const hole = new THREE.Path();
  SLOT.forEach(([x, z], i) => (i ? hole.lineTo(x, -z) : hole.moveTo(x, -z))); // (shape y becomes -z after the turn)
  hole.closePath();
  land.holes.push(hole);
  const grass = grassTex(2, '#7d9a4e', [1, 1]);
  grass.repeat.set(0.1, 0.1);
  const ground = M(new THREE.ShapeGeometry(land), mapped(grass, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.8, 0], cast: false });
  g.add(ground);
  // canal water, in the slot shape, and the bed below
  const wsh = new THREE.Shape();
  SLOT.forEach(([x, z], i) => (i ? wsh.lineTo(x, -z) : wsh.moveTo(x, -z)));
  wsh.closePath();
  g.add(M(new THREE.ShapeGeometry(wsh), waterMat, { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  g.add(M(new THREE.ShapeGeometry(wsh), matte('#4a5a4c', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -3, 0], cast: false }));
  // canal walls (stone) and a coping stone along the edge
  const wall = (x0, x1, z, h = 4.0) => g.add(M(rbox(x1 - x0, h, 0.5, 0.04), concrete, { at: [(x0 + x1) / 2, 0.8 - h / 2, z], cast: false }), M(rbox(x1 - x0, 0.2, 0.9, 0.04), paint('#c9c2b0', { roughness: 0.6, clearcoat: 0.2 }), { at: [(x0 + x1) / 2, 0.86, z + Math.sign(z) * 0.1], cast: false }));
  wall(-300, -EDGE, -4.15); wall(-300, -EDGE, 4.15);
  wall(-EDGE, EDGE, -PIT - 0.25); wall(-EDGE, EDGE, PIT + 0.25);
  for (const s of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.5, 4, PIT - 3.9, 0.04), concrete, { at: [s * (EDGE + 0.25), -1.2, z * (PIT + 3.9) / 2], cast: false }));
  g.add(M(rbox(0.5, 3.6, 2 * PIT, 0.04), concrete, { at: [EDGE + 0.25, -1.0, 0], cast: false })); // the end of the pool, under the aqueduct
  g.add(tufts([-290, -130, 160, -8], 9000, 5), tufts([-290, 8, 160, 130], 9000, 6), pebbles([-120, 4.6, 40, 40], 1400, 7));

  // ================= the hero: the wheel =================
  const i0 = g.children.length; // everything added to g from here to the gondolas is the wheel, and grows out of the ground
  const rotor = new THREE.Group(); // turns with theta
  rotor.position.y = AXY;
  g.add(rotor);
  const pg = plateGeo();
  for (const s of [-1, 1]) {
    const pl = M(pg, WHITE, { at: [s * PLATE_X, 0, 0] });
    rotor.add(pl);
    // orange trim: a hub, a bolt ring, and a boss at each end of the bar
    rotor.add(M(cyl(2.7, 1.15, 40), ORANGE, { at: [s * PLATE_X, 0, 0], rot: [0, 0, Math.PI / 2] }));
    rotor.add(M(cyl(1.6, 1.4, 32), brass(0.2), { at: [s * (PLATE_X + 0.1), 0, 0], rot: [0, 0, Math.PI / 2] }));
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; rotor.add(M(cyl(0.16, 0.34, 8), steel(0.3), { at: [s * (PLATE_X + s * 0.55), Math.cos(a) * 2.1, Math.sin(a) * 2.1], rot: [0, 0, Math.PI / 2] })); }
    for (const sv of [-1, 1]) {
      rotor.add(M(cyl(0.95, 1.05, 24), ORANGE, { at: [s * PLATE_X, sv * (R - 3.9), 0], rot: [0, 0, Math.PI / 2] })); // pivot bosses
      rotor.add(M(cyl(0.5, 1.25, 18), brass(0.2), { at: [s * PLATE_X, sv * (R - 3.9), 0], rot: [0, 0, Math.PI / 2] }));
      // hazard edge on the notch walls
      for (const sz of [-1, 1]) rotor.add(M(rbox(0.9, 4.6, 0.16, 0.02), paint('#f0b83a', { roughness: 0.4 }), { at: [s * PLATE_X, sv * (R - 0.7), sz * 3.95] }));
    }
  }
  // two cross-braces tie the plates together along the bar (a long steel tube each)
  rotor.add(M(cyl(0.6, 2 * PLATE_X, 20), steel(0.3), { at: [0, 0, 0], rot: [0, 0, Math.PI / 2] }));
  for (const sv of [-1, 1]) for (const sz of [-1, 1]) rotor.add(M(cyl(0.22, 2 * PLATE_X - 1.6, 12), steel(0.35), { at: [0, sv * 4.5, sz * 1.0], rot: [0, 0, Math.PI / 2] }));

  // the fixed frame: two A-frames carrying the axle in brass bearings, with a gear and a motor
  const axleTube = M(cyl(1.15, 2 * 15.4, 28), steel(0.25), { at: [0, AXY, 0], rot: [0, 0, Math.PI / 2] });
  g.add(axleTube);
  for (const s of [-1, 1]) {
    const X = s * 14.2;
    g.add(M(cyl(1.9, 1.5, 32), brass(0.2), { at: [X, AXY, 0], rot: [0, 0, Math.PI / 2] }));
    g.add(M(band(1.55, 0.3, 0.14), steel(0.3), { at: [X, AXY, 0], rot: [0, 0, Math.PI / 2] }));
    for (const sz of [-1, 1]) {
      g.add(beam([X, 0.8, sz * 8.2], [X, AXY - 1.6, sz * 1.2], 1.5, 1.1, NAVY));
      g.add(M(rbox(2.4, 0.9, 2.6, 0.12), concrete, { at: [X, 1.25, sz * 8.4] })); // footing
      g.add(M(cyl(0.2, 3.0, 10), brass(0.25), { at: [X + s * 0.9, 1.4, sz * 8.4] }));
    }
    g.add(M(rbox(1.7, 1.0, 3.0, 0.16), NAVY, { at: [X, AXY + 2.2, 0] }));
  }
  // drive: a big gear on the axle outside the left plate, a pinion and a red motor
  const gear = G();
  gear.position.set(-13.1, AXY, 0);
  gear.add(M(cyl(4.0, 0.6, 48), steel(0.35), { rot: [0, 0, Math.PI / 2] }));
  for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283; gear.add(M(rbox(0.7, 0.9, 0.9, 0.08), steel(0.3), { at: [0, Math.cos(a) * 4.3, Math.sin(a) * 4.3], rot: [a, 0, 0] })); }
  g.add(gear);
  timed.push((t) => { gear.rotation.x = -3.0 * theta(t); });

  // ---------------- the gondolas ----------------
  const gate = [];
  function gondola() {
    const gd = new THREE.Group();
    gd.add(M(rbox(GL, 0.34, GW, 0.1), TEAL, { at: [0, -GD + 0.17, 0] }));
    for (const s of [-1, 1]) {
      gd.add(M(rbox(GL, GD + 0.6, 0.34, 0.1), TEAL, { at: [0, (-GD + 0.6) / 2, s * (GW / 2 - 0.17)] }));
      gd.add(M(rbox(GL + 0.1, 0.12, 0.6, 0.04), brass(0.22), { at: [0, 0.62, s * (GW / 2 - 0.17)] }));
      gd.add(M(rbox(GL - 0.4, 0.12, 0.12, 0.02), paint('#f0b83a', { roughness: 0.4 }), { at: [0, 1.5, s * (GW / 2 - 0.12)] })); // safety rail
      for (let k = 0; k < 6; k++) gd.add(M(cyl(0.05, 0.9, 8), paint('#f0b83a', { roughness: 0.4 }), { at: [-GL / 2 + 1.2 + k * ((GL - 2.4) / 5), 1.05, s * (GW / 2 - 0.12)] }));
      gd.add(M(rbox(GL - 1, 0.5, 0.06, 0.02), WHITE, { at: [0, -0.5, s * (GW / 2 + 0.03)] })); // a white stripe along the side
    }
    for (let k = 0; k < 7; k++) gd.add(M(rbox(0.3, 0.5, GW - 0.5, 0.05), NAVY, { at: [-GL / 2 + 1.4 + k * ((GL - 2.8) / 6), -GD - 0.12, 0] }));
    const w = M(new THREE.PlaneGeometry(GL - 0.4, GW - 0.7), waterMat, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.04, 0], cast: false });
    metreUV(w.geometry, GL - 0.4, GW - 0.7);
    gd.add(w);
    // a sliding gate at each end, in steel guides with a winch drum on top
    const gates = [];
    for (const s of [-1, 1]) {
      const gt = M(rbox(0.34, GD + 0.6, GW - 0.7, 0.05), paint('#e9eef0', { roughness: 0.3 }), { at: [s * (GL / 2 + 0.05), (-GD + 0.6) / 2, 0] });
      gd.add(gt);
      gates.push({ m: gt, s, y0: (-GD + 0.6) / 2 });
      for (const sz of [-1, 1]) gd.add(M(rbox(0.45, GD + 4.6, 0.3, 0.04), steel(0.3), { at: [s * (GL / 2 + 0.05), (-GD + 4.2) / 2 + 0.2, sz * (GW / 2 - 0.45)] }));
      gd.add(M(rbox(0.5, 0.35, GW - 0.2, 0.05), NAVY, { at: [s * (GL / 2 + 0.05), 4.1, 0] }));
      gd.add(M(cyl(0.3, GW - 1.6, 16), brass(0.22), { at: [s * (GL / 2 + 0.05), 4.55, 0], rot: [Math.PI / 2, 0, 0] }));
    }
    gate.push(gates);
    return gd;
  }
  const g1 = gondola(), g2 = gondola();
  g.add(g1, g2);
  const WR = new THREE.Group();
  WR.add(...g.children.slice(i0));
  g.add(WR);
  timed.push((t) => { // "replace them with one giant wheel": it rises out of the pit, with a little overshoot
    const u = Math.min(1, Math.max(0, (t - T_BUILD) / 1.5)), e = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
    WR.scale.set(1, Math.max(0.001, u <= 0 ? 0.001 : e), 1);
    WR.visible = t >= T_BUILD - 0.01;
  });
  const theta = (t) => Math.PI * sm((t - T_ROT0) / (T_ROT1 - T_ROT0));
  timed.push((t) => {
    const th = theta(t);
    rotor.rotation.x = th;
    g1.position.set(0, AXY - R * Math.cos(th), -R * Math.sin(th));
    g2.position.set(0, AXY + R * Math.cos(th), R * Math.sin(th));
    const open = t < T_GATE_CLOSE ? 1 : t < T_GATE_CLOSE + 0.55 ? 1 - sm((t - T_GATE_CLOSE) / 0.55) : t < T_GATE_OPEN ? 0 : sm((t - T_GATE_OPEN) / 0.55);
    for (const gs of gate) for (const o of gs) o.m.position.y = o.y0 - (1 - open) * 0 - (open) * (GD + 0.6); // an open gate sinks into the floor
  });

  // ---------------- the canal in the air ----------------
  const TX0 = EDGE, TX1 = 175;
  const trLen = TX1 - TX0;
  g.add(M(rbox(trLen, 0.7, 7.4, 0.1), concrete, { at: [(TX0 + TX1) / 2, 22.2 - 0.35 + 0.0, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(trLen, 2.8, 0.5, 0.08), concrete, { at: [(TX0 + TX1) / 2, 23.6, s * 3.45] }));
    g.add(M(rbox(trLen, 0.14, 0.9, 0.04), paint('#c9c2b0', { roughness: 0.6, clearcoat: 0.2 }), { at: [(TX0 + TX1) / 2, 25.05, s * 3.45] }));
  }
  const aw = M(new THREE.PlaneGeometry(trLen, 6.4), waterMat, { rot: [-Math.PI / 2, 0, 0], at: [(TX0 + TX1) / 2, 24, 0], cast: false });
  metreUV(aw.geometry, trLen, 6.4);
  g.add(aw);
  const pierAt = [18, 40, 62, 84, 106, 128, 150];
  for (const px of pierAt) {
    g.add(M(rbox(2.6, 21.4, 4.8, 0.12), concrete, { at: [px, 11.3, 0] }));
    g.add(M(rbox(3.6, 1.0, 7.4, 0.1), paint('#c9c2b0', { roughness: 0.6, clearcoat: 0.2 }), { at: [px, 21.9, 0] }));
    g.add(M(rbox(4.6, 1.2, 6.0, 0.1), concrete, { at: [px, 0.9, 0] }));
  }
  // a tunnel mouth far along the canal, where the boat goes (the boat is long gone by the closing shot)
  g.add(M(rbox(12, 12, 2, 0.2), concrete, { at: [TX1 - 8, 28.5, 0] }), M(rbox(9, 6.4, 2.2, 0.2), matte('#15151c', 1), { at: [TX1 - 8, 24.4 + 3.0, 0], cast: false }));
  // handrail posts along the aqueduct, with a few lamps
  for (let x = TX0 + 4; x < 100; x += 8) for (const s of [-1, 1]) g.add(M(cyl(0.06, 1.0, 8), steel(0.3), { at: [x, 25.7, s * 3.45] }));

  // ---------------- the boats ----------------
  const boatBase = { hull: '#c8372f', cabin: '#f2e6c9', roof: '#2f7d5b' };
  const A = makeBoat(boatBase);
  g.add(A);
  timed.push((t) => {
    const p = boatA(t);
    let y = p.y ?? 0, z = p.z ?? 0;
    if (p.riding) { y = g1.position.y; z = g1.position.z; }
    A.position.set(p.x, y, z);
    A.visible = t >= CUT.wheel - 0.01;
  });
  // a second boat moored along the quay and a rowing skiff, for company
  const moored = makeBoat({ hull: '#2f6fa8', cabin: '#f6efe0', roof: '#c8372f', trim: '#f2b24a' });
  at(moored, -118, 0, 2.6, 0.02);
  g.add(moored);

  // ---------------- the bank: lamps, benches, the visitor centre, trees ----------------
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const lp = lampPole(4.4, true); at(lp, -22 - i * 24, 0.8, s * 7.8, 0); g.add(lp); }
  for (const [x, z, ry] of [[-30, 9, 0], [-46, -9, Math.PI], [-62, 9.5, 0], [-84, -9.5, Math.PI]]) {
    const bench = G(M(rbox(2.2, 0.1, 0.6, 0.03), matte('#9a7a56', 0.8), { at: [0, 0.5, 0] }), M(rbox(2.2, 0.55, 0.08, 0.03), matte('#9a7a56', 0.8), { at: [0, 0.82, -0.28] }));
    for (const sx of [-1, 1]) bench.add(M(rbox(0.1, 0.5, 0.5, 0.02), iron(0.4), { at: [sx * 0.95, 0.25, 0] }));
    g.add(at(bench, x, 0.8, z, ry));
  }
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) g.add(M(cyl(0.18, 0.7, 10), paint('#c93a35'), { at: [-16 - i * 14, 1.15, s * 4.5] }), M(cyl(0.2, 0.08, 10), brass(0.3), { at: [-16 - i * 14, 1.55, s * 4.5] })); // bollards
  const vc = hangar({ w: 26, d: 16, h: 6, roof: '#46607d', wall: '#e8e0cd', label: 'VISITOR CENTRE' });
  at(vc, -128, 0.8, 44, 0.1);
  g.add(vc);
  for (const [x, z, h, sd] of [[-8, 22, 9, 1], [-70, 20, 11, 2], [-96, -22, 10, 3], [-24, -26, 12, 4], [-120, 24, 9, 5], [12, -22, 10, 6], [22, 24, 11, 7], [-55, -30, 9, 8]]) { const tr = tree(h, sd); at(tr, x, 0.8, z, sd); g.add(tr); }
  const hills = [forestHill({ w: 460, h: 64, d: 130, trees: 16000, seed: 4, size: 2.4, base: '#4a6a44' }), forestHill({ w: 460, h: 50, d: 120, trees: 14000, seed: 5, size: 2.2, base: '#587448' })];
  at(hills[0], -80, -8, -150, 0);
  at(hills[1], -80, -8, 150, Math.PI);
  const farHill = forestHill({ w: 360, h: 60, d: 120, trees: 12000, seed: 6, size: 2.4, base: '#4a6a44' });
  at(farHill, 210, -8, 0, -Math.PI / 2);
  const nearHill = forestHill({ w: 360, h: 50, d: 120, trees: 12000, seed: 9, size: 2.4, base: '#587448' });
  at(nearHill, -330, -8, 0, Math.PI / 2);
  g.add(hills[0], hills[1], farHill, nearHill);
  // a sign by the basin
  const sign = G(M(cyl(0.08, 2.4, 8), iron(0.4), { at: [0, 1.2, 0] }), M(rbox(3.2, 1.5, 0.12, 0.04), mapped(signTex(['THE FALKIRK', 'WHEEL'], { w: 512, h: 256, bg: '#27406b', fg: '#f6efe0', border: '#f2b24a' }), 0.5), { at: [0, 2.6, 0] }));
  at(sign, -26, 0.8, -8.6, 0.5);
  g.add(sign);

  // ---------------- eight kettles (the energy of half a turn) on a long steel counter ----------------
  const counter = G(M(rbox(32, 1.4, 4.0, 0.12), steel(0.3), { at: [0, 0.7, 0] }), M(rbox(32.4, 0.22, 4.3, 0.06), paint('#27406b'), { at: [0, 1.5, 0] }));
  for (let i = 0; i < 9; i++) counter.add(M(rbox(0.5, 1.3, 3.6, 0.05), iron(0.4), { at: [-15.5 + i * 3.9, 0.65, 0] }));
  at(counter, -30, 0.8, -17, -0.05);
  g.add(counter);
  const KC = ['#c93a35', '#f0b83a', '#1f9aa8', '#7a4fb0', '#e8742a', '#4aa86a', '#d9548a', '#3b6fb5'];
  const kettles = [];
  for (let i = 0; i < 8; i++) {
    const k = new THREE.Group();
    k.add(M(new THREE.SphereGeometry(1.15, 26, 18), paint(KC[i], { roughness: 0.22 }), { at: [0, 1.15, 0], scale: [1, 0.95, 1] }));
    k.add(M(cyl(0.6, 0.35, 20, 0.9), steel(0.2), { at: [0, 2.2, 0] }), M(new THREE.SphereGeometry(0.3, 14, 10), brass(0.2), { at: [0, 2.5, 0] }));
    k.add(M(cyl(0.2, 1.2, 12, 0.35), steel(0.25), { at: [1.5, 1.7, 0], rot: [0, 0, -0.9] })); // spout
    k.add(M(new THREE.TorusGeometry(0.75, 0.09, 10, 24, Math.PI), brass(0.25), { at: [0, 2.1, 0], rot: [0, 0, 0] })); // handle
    k.add(M(cyl(1.18, 0.22, 28), iron(0.4), { at: [0, 0.18, 0] }));
    k.position.set(-14 + i * 3.9, 1.62, 0);
    counter.add(k);
    kettles.push(k);
  }
  for (let i = 0; i < 8; i++) {
    const w = counter.localToWorld(new THREE.Vector3(-14 + i * 3.9 + 1.7, 3.8, 0));
    const wl = g.worldToLocal(w.clone());
    const sm2 = smoke({ at: [wl.x, wl.y, wl.z], rate: 12, life: 1.6, rise: 3.2, size: [0.7, 3.2], color: '#ffffff', opacity: 0.6, seed: 30 + i, from: W.half + 0.14 + i * 0.34, to: CUT.top, spread: 0.3, soft: true });
    g.add(sm2.g);
    timed.push((t) => sm2.update(t));
  }
  // each kettle shivers a little once it is boiling
  timed.push((t) => kettles.forEach((k, i) => { const on = t > W.half + 0.14 + i * 0.34; k.rotation.z = on ? 0.03 * Math.sin(t * 22 + i) : 0; }));

  // ---------------- the 24 m ruler: a glowing line from the basin water up to the canal in the air ----------------
  const ruler = new THREE.Group();
  ruler.position.set(-19, 0.8, -9.5);
  const glowY = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd23a').multiplyScalar(2.2), fog: false });
  const rod = M(cyl(0.16, 1, 10), glowY, { cast: false });
  const capLo = M(rbox(2.2, 0.2, 0.2, 0.05), glowY, { cast: false }), capHi = M(rbox(2.2, 0.2, 0.2, 0.05), glowY, { cast: false });
  ruler.add(rod, capLo, capHi);
  g.add(ruler);
  timed.push((t) => {
    const k = sm((t - (W.m24 - 0.3)) / 0.9), top = 23.3 * k;
    ruler.visible = t >= W.m24 - 0.3 && t < CUT.top + 0.05;
    rod.scale.set(1, Math.max(0.01, top), 1);
    rod.position.y = top / 2 - 0.8;
    capLo.position.y = -0.8;
    capHi.position.y = top - 0.8;
  });

  // ---------------- the flights ----------------
  const shots = [
    { name: 'wheel: it rises out of the ground; 1,800 tonnes; two arms; a gondola; the boat floats in, the gates close', from: CUT.wheel, to: CUT.reveal, in: 'whip', dir: 1, mood: SUN, shadow: 36, hazeD: 0.0016,
      T: [CUT.wheel, W.tons - 0.3, W.gondola, W.floatsIn - 0.3, CUT.reveal],
      pos: [[-70, 9, 40], [-52, 12, 34], [-42, 10, 20], [-36, 7, 6], [-27, 5.0, 3.2]],
      look: [[0, 8, 0], [0, 13, 0], [-4, 8, 0], [-8, 2.2, 0], [-6, 1.4, 0]],
      fov: [40, 36, 36, 34, 32], focus: [76, 62, 46, 30, 22], K: 60, band: 0.02, pace: 'push', drift: 0.2 },
    { name: 'wheel: enormous power? no: eight kettles come to the boil', from: CUT.kettles, to: CUT.turn, in: 'cut', mood: SUN, shadow: 36, hazeD: 0.0016,
      T: [CUT.kettles, W.half, W.eight, CUT.turn],
      pos: [[-52, 6, -38], [-47, 7, -35], [-43, 9, -31], [-41, 11, -29]],
      look: [[-6, 9, 0], [-6, 9, 0], [-6, 9, 0], [-5, 10, 0]],
      fov: [40, 40, 42, 42], focus: [54, 50, 46, 44], K: 50, band: 0.012, pace: 'push', drift: 0.25 },
    { name: 'wheel: the wheel turns, the boat rises 24 m, the next one comes down', from: CUT.turn, to: CUT.top, in: 'cut', mood: SUN, shadow: 36, hazeD: 0.0016,
      T: [CUT.turn, W.rises, CUT.top],
      pos: [[-42, 10, -30], [-41, 17, -29], [-38, 27, -26]],
      look: [[-6, 9, 0], [-4, 14, 0], [-2, 21, 0]],
      fov: [42, 42, 40], focus: [50, 46, 36], K: 50, band: 0.012, pace: 'push', drift: 0.25 },
    { name: 'wheel: the gates open at the top and the boat sails onto the canal in the air', from: CUT.top, to: CUT.hero, in: 'cut', mood: SUN, shadow: 36, hazeD: 0.0016,
      T: [CUT.top, W.open + 0.4, W.sails + 0.6, CUT.hero],
      pos: [[22, 29.5, 2.6], [26, 29, 2.4], [32, 28.5, 2.2], [36, 28.2, 2.0]],
      look: [[-3, 25, 0], [-3, 25, 0], [0, 25, 0], [4, 25, 0]],
      fov: [38, 38, 38, 38], focus: [27, 30, 33, 34], K: 50, band: 0.014, pace: 'push', drift: 0.25 },
    { name: 'wheel: this is the Falkirk Wheel; congratulations, you have built a boat lift', from: CUT.hero, to: CUT.end, in: 'cut', mood: SUN, shadow: 34, hazeD: 0.0016,
      T: [CUT.hero, W.scotland, CUT.end],
      pos: [[-88, 3.6, 1.4], [-82, 5.6, -1.6], [-70, 11, -11]],
      look: [[-20, 8, 0], [-8, 12, 0], [-2, 18, 0]],
      fov: [38, 38, 40], focus: [38, 52, 60], K: 40, band: 0.012, pace: 'push', drift: 0.3 },
  ];
  const labels = [
    ['1,800 TONNES', { at: [-6, 11, 0], from: W.tons - 0.1, to: W.arms - 0.2, size: 0.058, rim: '#f2b24a' }],
    ['2 ARMS', { at: [-6, 18, 0], from: W.arms, to: W.gondola - 0.3, size: 0.058 }],
    ['ENORMOUS POWER?', { at: [-6, 14, 0], from: W.power - 0.9, to: W.power + 1.3, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['8 KETTLES', { at: [-30, 7.2, -17], from: W.eight - 0.2, to: CUT.turn - 0.05, size: 0.07, rim: '#f2b24a' }],
    ['24 M', { at: [-19, 11, -9.5], from: W.m24, to: CUT.top - 0.05, size: 0.062 }],
    ['CANAL IN THE AIR', { at: [14, 28, 0], from: W.sails + 0.9, to: CUT.hero - 0.05, size: 0.055 }],
    ['FALKIRK WHEEL', { at: [-8, 21, 0], from: W.falkirk, to: W.scotland + 0.4, size: 0.062, rim: '#f2b24a' }],
    ['SCOTLAND', { at: [-8, 21, 0], from: W.scotland + 0.4, to: W.built - 0.3, size: 0.062 }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); }, boatA, theta };
}
