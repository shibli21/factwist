// 054 place: the GROUND SECTION. The plateau cut open like a cake under a railway bank: a thin brown top layer, a
// thick icy-blue frozen layer with ice lenses, grey rock below. The bank and the track run away from us along -z on
// top; the cut face is the plane z = 0, facing +z (the camera side). ONE flight (CUT.s4):
//   "550 km of frozen ground"   the camera sinks from the surface to the layers
//   "barely below freezing"     a buried thermometer, its red column just under the 0 mark
//   "soaks up the summer sun"   the bank glows warm; heat arrows press down into it
//   "the ice underneath melts"  a bulb of thawed mud grows down into the blue under the bank; the column passes 0
//   "sinks and buckles"         the bank sags and the rails bend; the camera rises to see them
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, tufts, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { ease } from '@kit/actor';
import { plateauTex, peaks, earthTex, gravelTex, thermometer, ZERO, DRY, BANK_H, TOP_HW, FOOT_HW, BAL_H, BAL_HW, GAUGE, SLEEPER_Y, RAIL_Y } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt({ ...MOOD.DAY, hazeD: 0.003, sunI: 2.5, sat: 1.12 }, 28, 48);
const TOPL = -0.9, ICEL = -6.4, ROCK = -10; // layer boundaries
const ZB = -70; // how far back the block and the bank go
const ZC = -5.5, ZW = 5.5; // where the bank sags most, and how wide
const sinkK = (t) => ease((t - W.sinks + 0.15) / 0.9);
const buckK = (t) => ease((t - W.buckles + 0.25) / 0.8);
const meltK = (t) => ease((t - W.ice + 0.2) / 2.2);
const heatK = (t) => ease((t - W.soaks + 0.3) / 1.1);
const sagAt = (z, t) => -1.1 * sinkK(t) * Math.exp(-(((z - ZC) / ZW) ** 2));
const bendAt = (z, t) => 0.55 * buckK(t) * Math.sin((z - ZC) * 0.55) * Math.exp(-(((z - ZC) / (ZW + 1)) ** 2));

function layerTex(seed, base, spots, { lens = false } = {}) {
  return canvasTex(512, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.fillStyle = spots[i % spots.length]; const s = 1 + r() * 4; c.fillRect(r() * w, r() * h, s, s); }
    if (lens) for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(236,246,255,0.75)'; c.beginPath(); c.ellipse(r() * w, r() * h, 16 + r() * 40, 2 + r() * 4, (r() - 0.5) * 0.2, 0, 6.283); c.fill(); }
  });
}
// a block of one layer from x0..x1, y0..y1, from the face (z = 0) back to ZB
function block(y0, y1, mat) {
  return M(new THREE.BoxGeometry(160, y1 - y0, -ZB), mat, { at: [0, (y0 + y1) / 2, ZB / 2], cast: false });
}
// a bank cross-section (half-widths at foot and top) extruded along -z with many steps, so it can sag
function sagPrism(hw0, hw1, h, y0, mat, steps = 70) {
  const s = new THREE.Shape();
  s.moveTo(-hw0, 0); s.lineTo(-hw1, h); s.lineTo(hw1, h); s.lineTo(hw0, 0); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: -ZB, steps, bevelEnabled: false });
  geo.translate(0, y0, ZB); // from z = ZB to z = 0
  const m = M(geo, mat, { cast: true });
  m.userData.base = Float32Array.from(geo.attributes.position.array);
  return m;
}
function deform(m, t, lateral = false) {
  const p = m.geometry.attributes.position, b = m.userData.base;
  for (let i = 0; i < p.count; i++) {
    const z = b[i * 3 + 2];
    p.setXYZ(i, b[i * 3] + (lateral ? bendAt(z, t) : 0), b[i * 3 + 1] + sagAt(z, t), z);
  }
  p.needsUpdate = true;
  m.geometry.computeVertexNormals();
}

export function buildSection() {
  const g = new THREE.Group(), timed = [];
  // ---- the layers ----
  const topT = layerTex(1, '#7a5e3e', ['rgba(50,36,22,0.5)', 'rgba(150,120,80,0.5)', 'rgba(110,120,70,0.4)']); topT.wrapS = topT.wrapT = THREE.RepeatWrapping; topT.repeat.set(16, 1);
  const iceT = layerTex(2, '#6f9cc8', ['rgba(220,236,250,0.5)', 'rgba(70,110,160,0.4)', 'rgba(120,150,190,0.5)'], { lens: true }); iceT.wrapS = iceT.wrapT = THREE.RepeatWrapping; iceT.repeat.set(10, 1);
  const rockT = layerTex(3, '#7d7884', ['rgba(60,58,66,0.5)', 'rgba(150,146,156,0.5)']); rockT.wrapS = rockT.wrapT = THREE.RepeatWrapping; rockT.repeat.set(12, 1);
  g.add(block(TOPL, 0, mapped(topT, 0.9)));
  g.add(block(ICEL, TOPL, new THREE.MeshPhysicalMaterial({ map: iceT, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.3 })));
  g.add(block(ROCK, ICEL, mapped(rockT, 0.85)));
  // ice lenses standing a little out of the face, and stones in the top layer
  const r = rng(5);
  const lensMat = new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 34; i++) g.add(M(new THREE.SphereGeometry(1, 16, 8), lensMat, { at: [-24 + r() * 48, ICEL + 0.6 + r() * (TOPL - ICEL - 1.2), 0], scale: [0.5 + r() * 1.2, 0.07 + r() * 0.07, 0.12], cast: false }));
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#8a8290', roughness: 0.9, flatShading: true });
  for (let i = 0; i < 40; i++) { const s = 0.08 + r() * 0.16; g.add(M(new THREE.DodecahedronGeometry(s, 0), stoneMat, { at: [-24 + r() * 48, TOPL + 0.15 + r() * 0.6, 0.02], rot: [r() * 3, r() * 3, 0], scale: [1, 0.7, 0.5] })); }
  // the surface behind the face: grass, tufts, the plateau running off to the peaks
  const gt = plateauTex(6, [40, 30]);
  g.add(M(new THREE.PlaneGeometry(160, -ZB), mapped(gt, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.005, ZB / 2], cast: false }));
  const far = plateauTex(7, [60, 40]);
  g.add(M(new THREE.PlaneGeometry(1600, 900), mapped(far, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, ZB - 450], cast: false }));
  g.add(tufts([-30, -40, 30, -0.3], 4500, 8, (x) => Math.abs(x) > FOOT_HW + 0.2, DRY));
  g.add(peaks({ x0: -900, x1: 900, z: -520, n: 14, hMin: 110, hMax: 240, seed: 9 }));

  // ---- the bank and the track on top (they sag) ----
  const et = earthTex(11, '#8e7a58'); et.repeat.set(0.25, 0.25);
  const bankMat = mapped(et, 0.95);
  bankMat.emissive = new THREE.Color('#ff7a2a');
  const bank = sagPrism(FOOT_HW, TOP_HW, BANK_H, 0, bankMat);
  const bt = gravelTex(12); bt.repeat.set(0.6, 0.6);
  const ballast = sagPrism(BAL_HW + 0.5, BAL_HW, BAL_H, BANK_H - 0.01, mapped(bt, 0.95));
  g.add(bank, ballast);
  const NS = Math.floor(-ZB / 0.62) - 1;
  const sl = new THREE.InstancedMesh(rbox(2.5, 0.13, 0.26, 0.02, 1), matte('#b5b0a6', 0.8), NS);
  sl.castShadow = sl.receiveShadow = true;
  g.add(sl);
  const rails = [-1, 1].map((s) => {
    const geo = new THREE.BoxGeometry(0.075, 0.15, -ZB - 0.4, 1, 1, 140);
    geo.translate(s * GAUGE / 2, RAIL_Y - 0.075, ZB / 2 - 0.2);
    const m = M(geo, steel(0.22), { cast: true });
    m.userData.base = Float32Array.from(geo.attributes.position.array);
    g.add(m);
    return m;
  });
  const dm = new THREE.Object3D();
  // ---- the buried thermometer, the thaw bulb, the heat ----
  const th = thermometer({ h: 2.2, w: 0.6 });
  at(th, -1.4, -3.0, 0.06);
  th.userData.floats = true; // set into the cut face
  g.add(th);
  const bulbShape = new THREE.Shape();
  bulbShape.moveTo(-1, 0);
  for (let i = 0; i <= 32; i++) { const a = Math.PI + (i / 32) * Math.PI; bulbShape.lineTo(Math.cos(a), Math.sin(a)); }
  bulbShape.closePath();
  const bulbTex = canvasTex(256, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#d0702e'); gr.addColorStop(0.35, '#7a4a2a'); gr.addColorStop(1, '#4a3424');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const rr = rng(4); for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(30,20,14,0.35)'; c.fillRect(rr() * w, rr() * h, 3, 3); }
  });
  const bg = new THREE.ShapeGeometry(bulbShape);
  { const uv = bg.attributes.uv, p = bg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + 1) / 2, 1 + p.getY(i)); }
  const bulb = M(bg, new THREE.MeshPhysicalMaterial({ map: bulbTex, roughness: 0.15, clearcoat: 1 }), { at: [0, TOPL + 0.02, 0.03], cast: false });
  g.add(bulb);
  const arrowM = glow('#ff7a2a', 2.4);
  const arrow = () => G(M(cyl(0.09, 1.0, 10), arrowM, { at: [0, 0.7, 0], cast: false }), M(new THREE.ConeGeometry(0.24, 0.42, 12), arrowM, { at: [0, 0, 0], rot: [Math.PI, 0, 0], cast: false }));
  const arrows = [-1.6, 0, 1.6].map((x, i) => { const a = arrow(); a.userData.floats = true; g.add(a); return { a, x, z: -1.5 - i * 1.2 }; });
  // the sun disc glow above
  timed.push((t) => {
    deform(bank, t); deform(ballast, t);
    for (const m of rails) deform(m, t, true);
    for (let i = 0; i < NS; i++) {
      const z = -0.5 - i * 0.62, e = 1e-3;
      const slope = (sagAt(z - e, t) - sagAt(z + e, t)) / (2 * e), turn = (bendAt(z - e, t) - bendAt(z + e, t)) / (2 * e);
      dm.position.set(bendAt(z, t), SLEEPER_Y + 0.065 + sagAt(z, t), z);
      dm.rotation.set(-Math.atan(slope), Math.atan(turn), 0.06 * buckK(t) * Math.sin(z * 1.7) * Math.exp(-(((z - ZC) / ZW) ** 2)));
      dm.updateMatrix();
      sl.setMatrixAt(i, dm.matrix);
    }
    sl.instanceMatrix.needsUpdate = true;
    const h = heatK(t) * (1 - 0.4 * ease((t - W.melts) / 1.2));
    bankMat.emissiveIntensity = 0.42 * h;
    for (const o of arrows) {
      const ph = ((t - W.soaks) * 0.9 + o.x * 0.21) % 1, on = heatK(t) * (1 - ease((t - W.buckles) / 0.5));
      o.a.visible = on > 0.02;
      o.a.position.set(o.x, BANK_H + 3.4 - 1.6 * ease(ph), o.z);
      o.a.scale.setScalar(on * Math.sin(Math.PI * Math.min(1, ph * 1.4)) + 1e-3);
    }
    const m = meltK(t);
    bulb.visible = m > 0.01;
    bulb.scale.set(1.2 + 3.4 * m, 0.2 + 2.9 * m, 1);
    bulb.position.y = TOPL + 0.02 + sagAt(0, t);
    // the thermometer: just under 0, then over it as the thaw reaches it
    th.userData.set(ZERO - 0.05 + 0.16 * ease((t - W.melts + 0.2) / 1.4));
  });

  const shots = [
    { name: 'section: frozen ground under the bank; it thaws, the track sinks and buckles', from: CUT.s4, to: CUT.s5, in: 'cut', mood: SUN, shadow: 40, hazeD: 0.003, pace: 'push',
      T: [CUT.s4, W.crosses, W.barely, W.soaks, W.melts, W.buckles, CUT.s5],
      pos: [[4.2, 3.6, 16.5], [2.6, -0.4, 13.0], [0.1, -2.3, 5.6], [0.6, -0.6, 10.5], [1.6, 0.4, 13.0], [3.6, 3.2, 10.8], [3.8, 3.4, 10.4]],
      look: [[0.0, 1.2, 0.3], [-0.6, -2.6, 0.0], [-1.3, -2.9, 0.0], [-0.2, 0.6, 0.0], [0.0, -1.0, 0.0], [0.2, 2.2, 0.4], [0.2, 2.2, 0.3]],
      fov: [38, 38, 34, 38, 40, 36, 36], focus: [18, 13.5, 5.6, 10.6, 13, 18, 18.2], K: 50, band: 0.03 },
  ];
  const labels = [
    ['550 KM OF FROZEN GROUND', { at: [2.0, -1.6, 0.2], from: W.f550, to: W.half - 0.1, size: 0.05 }],
    ['BARELY BELOW FREEZING', { at: [-1.4, -1.55, 0.2], from: W.barely, to: W.bank - 0.1, size: 0.05 }],
    ['SUMMER SUN', { at: [1.6, BANK_H + 3.6, -2], from: W.soaks, to: W.ice - 0.1, size: 0.05 }],
    ['ICE MELTS', { at: [3.0, -2.8, 0.2], from: W.melts, to: W.sinks - 0.1, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['TRACK SINKS', { at: [2.2, RAIL_Y + 1.2, -6], from: W.sinks, to: CUT.s5 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, shots, labels,
    update(t) { for (const f of timed) f(t); },
  };
}
