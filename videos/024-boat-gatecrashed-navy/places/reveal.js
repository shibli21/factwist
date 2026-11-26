// 024 place: THE REVEAL, under the water. Two x-ray sterns of Turbinia hang side by side under a glittering surface,
// in ONE flight (CUT.s6):
//   A (z = +3.5)  the first boat: one big screw spinning so fast that glowing vapour pockets grow on its blades and
//                 stream off the tips; the water jet behind it shrinks and turns red ("it lost thrust")
//   B (z = -3.5)  re-engined: three shafts, three screws on each; strong steady jets and streaming water; she takes off
// The waterline is y = 0 (the surface plane); the propellers sit at about y = -1.2 to -1.45, at x = 0 to 2.3.
import * as THREE from 'three';
import { paint, matte, mapped, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { smoke, propDisc } from '@kit/toy/fx.js';
import { xrayMat } from '@kit/toy/labels.js';
import { lightShaft } from '@kit/toy/furniture.js';
import { makeTurbinia } from '../ships.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const UNDER = {
  sunDir: dir(20, 72), sun: '#d6f3ff', sunI: 2.2,
  top: '#4fc2cf', hor: '#14607a', gnd: '#062838', glow: 0.8, disc: 0, envI: 1.2,
  haze: '#0f5466', hazeD: 0.034, charTint: '#e6f6ff', charShadow: [0.6, 0.66, 0.78],
  bloom: 0.95, exposure: 0.86, sat: 1.12,
};
const AX = 13.2, AZ = 3.5, BZ = -3.5; // each model's group: its screws end up near x = 0
const TAKEOFF = W.tookOff - 0.15;
const bOff = (t) => (t < TAKEOFF ? 0 : 0.5 * 7 * (t - TAKEOFF) ** 2);
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// a glowing arrow along -x (the water the screw throws back), length 1 before scaling
function jetArrow(color) {
  const mat = glow(color, 2.0);
  const g = G(M(cyl(0.06, 0.8, 12).rotateZ(Math.PI / 2), mat, { at: [-0.4, 0, 0], cast: false }), M(new THREE.ConeGeometry(0.16, 0.25, 14).rotateZ(Math.PI / 2), mat, { at: [-0.9, 0, 0], cast: false }));
  return g;
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  const r = rng(31);

  // ================= the water world =================
  // the surface from below: a bright rippling sheet
  const surfTex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#2aa4b4'; c.fillRect(0, 0, w, h);
    const q = rng(4);
    c.strokeStyle = 'rgba(220,255,255,0.55)';
    for (let i = 0; i < 160; i++) {
      c.lineWidth = 2 + q() * 5;
      const x = q() * w, y = q() * h, rr = 14 + q() * 40;
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { c.beginPath(); c.ellipse(x + ox, y + oy, rr, rr * (0.5 + q() * 0.4), q() * 3, 0, 6.283); c.stroke(); }
    }
  }, { repeat: [14, 14] });
  const surf = M(new THREE.PlaneGeometry(160, 160), new THREE.MeshBasicMaterial({ map: surfTex, side: THREE.DoubleSide, color: new THREE.Color('#ffffff').multiplyScalar(1.25) }), { at: [8, 0.01, 0], rot: [Math.PI / 2, 0, 0], cast: false });
  g.add(surf);
  timed.push((t) => surfTex.offset.set(0.01 * t, 0.025 * t));
  // the sea bed: rippled sand, rocks, weed, pebbles
  const sand = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#c2a878'; c.fillRect(0, 0, w, h);
    const q = rng(6);
    for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(120,96,64,${0.15 + q() * 0.15})`; c.lineWidth = 6; c.beginPath(); const y = q() * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 20, w * 0.6, y - 20, w, y); c.stroke(); }
    for (let i = 0; i < 1500; i++) { const v = 150 + q() * 60; c.fillStyle = `rgba(${v},${v - 20},${v - 60},0.6)`; c.fillRect(q() * w, q() * h, 2, 2); }
  }, { repeat: [16, 16] });
  g.add(M(new THREE.PlaneGeometry(160, 160), mapped(sand, 0.95), { at: [8, -6, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  const rockMat = ['#5a6a6e', '#6e7a72', '#4a565c'].map((c) => matte(c, 0.85));
  for (let i = 0; i < 40; i++) {
    const s = 0.3 + r() * 1.6, x = -20 + r() * 50, z = -26 + r() * 40;
    if (z > -9 && z < 8 && x > -8 && x < 30) continue;
    g.add(M(new THREE.IcosahedronGeometry(s, 0), rockMat[i % 3], { at: [x, -6 + s * 0.4, z], rot: [r() * 3, r() * 3, r() * 3], scale: [1.2, 0.7, 1] }));
  }
  // weed: tall ribbons that sway (a pure function of t)
  const weeds = [];
  const weedMat = ['#2f8f58', '#4aa05a', '#6aaa48'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, side: THREE.DoubleSide }));
  for (let i = 0; i < 46; i++) {
    const x = -16 + r() * 44, z = -24 + r() * 34, h = 1.5 + r() * 3.5;
    if (z > -8 && z < 8 && x > -6 && x < 26) continue;
    const geo = new THREE.PlaneGeometry(0.22, h, 1, 8);
    geo.translate(0, h / 2, 0);
    const base = geo.attributes.position.array.slice();
    const m = M(geo, weedMat[i % 3], { at: [x, -6, z], rot: [0, r() * 3, 0], cast: false });
    g.add(m);
    weeds.push({ geo, base, ph: r() * 6, h });
  }
  timed.push((t) => weeds.forEach((w) => {
    const p = w.geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { const k = w.base[i + 1] / w.h; p[i] = w.base[i] + 0.35 * k * k * Math.sin(t * 1.3 + w.ph + k * 2); p[i + 2] = 0.2 * k * k * Math.cos(t * 1.1 + w.ph); }
    w.geo.attributes.position.needsUpdate = true;
  }));
  // a mooring chain from the surface to the bed, in the background
  for (let i = 0; i < 22; i++) g.add(M(new THREE.TorusGeometry(0.12, 0.035, 6, 12), matte('#4a4048', 0.6), { at: [24 + Math.sin(i * 0.2) * 0.4, -0.3 - i * 0.27, -12], rot: [0, (i % 2) * Math.PI / 2, 0] }));
  g.add(M(new THREE.ConeGeometry(0.9, 1.2, 4), matte('#4a4048', 0.6), { at: [24.4, -5.6, -12], rot: [Math.PI, 0, 0] }));
  // light shafts through the surface
  for (const [x, z] of [[-4, 8], [6, -10], [12, 6], [-8, -6], [20, -2]]) {
    const ls = lightShaft({ from: [-0.8, 0.8, -0.4, 0.4], dirn: [0.3, -1, 0.1], len: 7, color: '#bff6ff', opacity: 0.05, sheets: 4 });
    ls.position.set(x, 0, z);
    g.add(ls);
  }
  // motes drifting in the water
  const moteGeo = new THREE.SphereGeometry(0.025, 6, 4), motes = new THREE.InstancedMesh(moteGeo, glow('#d8fbff', 1.4), 260);
  const mote = [];
  for (let i = 0; i < 260; i++) mote.push([-14 + r() * 36, -5.5 + r() * 5.3, -12 + r() * 22, r() * 6]);
  const dd = new THREE.Object3D();
  g.add(motes);
  timed.push((t) => {
    mote.forEach(([x, y, z, ph], i) => {
      dd.position.set(x + 0.3 * Math.sin(t * 0.3 + ph), y + 0.2 * Math.sin(t * 0.5 + ph * 2), z + 0.3 * Math.cos(t * 0.4 + ph));
      dd.updateMatrix();
      motes.setMatrixAt(i, dd.matrix);
    });
    motes.instanceMatrix.needsUpdate = true;
  });
  // two fish wandering through the back
  const fishes = [0, 1, 2].map((i) => {
    const f = G(M(new THREE.SphereGeometry(0.3, 14, 10), paint(['#f0b83a', '#e2622c', '#f0b83a'][i]), { scale: [1.4, 0.7, 0.45] }), M(new THREE.ConeGeometry(0.25, 0.4, 3).rotateZ(Math.PI / 2), paint(['#e2622c', '#f0b83a', '#e2622c'][i]), { at: [-0.55, 0, 0] }));
    g.add(f);
    return f;
  });
  timed.push((t) => fishes.forEach((f, i) => { const a = t * (0.25 + 0.05 * i) + i * 2; f.position.set(12 + 9 * Math.cos(a), -3.2 - i * 0.6 + 0.2 * Math.sin(t * 2 + i), -9 + 4 * Math.sin(a)); f.rotation.y = -a - Math.PI / 2; }));

  // ================= the two x-ray sterns =================
  function model(shafts, z) {
    const b = makeTurbinia({ shafts, detail: false });
    const screwParts = new Set(), low = new Set();
    for (const s of b.userData.screws) s.traverse((o) => screwParts.add(o));
    b.children.forEach((o) => { if (o.isMesh && o.position.y < -0.3) low.add(o); });
    const mat = xrayMat('#59d8ff', { gain: 1.5, fill: 0.08 });
    const gold = paint('#f6c35a', { emissive: '#7a5a10', emissiveIntensity: 0.6 });
    const screwGold = paint('#f2b24a', { emissive: '#6a4408', emissiveIntensity: 0.55, roughness: 0.2 });
    b.traverse((o) => {
      if (!o.isMesh) return;
      if (screwParts.has(o)) { o.material = screwGold; return; }
      if (low.has(o)) { o.material = gold; return; }
      o.material = mat; o.castShadow = false; o.receiveShadow = false;
    });
    at(b, AX, 0, z);
    g.add(b);
    return { b, mat };
  }
  const A = model(1, AZ), B = model(3, BZ);
  const screwA = A.b.userData.screws[0], RA = 0.48;
  const discA = propDisc(RA * 1.05, '#d8f2ff', { tip: '#ffffff', opacity: 0.32, turn: 9 });
  discA.g.position.copy(screwA.position);
  A.b.add(discA.g);
  // vapour pockets: bright bubbles that grow on the backs of A's blades (children of the blades, so they turn with them)
  const bubbleMat = glow('#eaffff', 2.4), bub = [];
  const bubGeo = new THREE.SphereGeometry(1, 10, 8);
  screwA.userData.blades.forEach((holder, k) => {
    const blade = holder.children[0];
    for (let i = 0; i < 14; i++) {
      const y = RA * (0.5 + 0.45 * r()), wmax = RA * 0.22 * Math.sqrt(Math.max(0, 1 - ((y - 0.54 * RA) / (0.46 * RA)) ** 2));
      const m = M(bubGeo, bubbleMat, { at: [(r() - 0.5) * 2 * wmax, y, RA * 0.05], cast: false });
      blade.add(m);
      bub.push({ m, s: 0.018 + r() * 0.035, ph: r() * 6, late: r() * 0.6 });
    }
  });
  // shed vapour streaming off the tips in a helix, carried back by the water
  const WA = (t) => 14 * t; // A's screw turns at 14 rad/s (drawn), much faster than B's
  const AP = new THREE.Vector3(AX - 13.2, -1.45, AZ);
  const shed = [0, 1, 2].map((k) => smoke({ at: (b) => { const a = WA(b) + (k * Math.PI * 2) / 3; return [AP.x, AP.y + Math.cos(a) * RA * 0.95, AP.z + Math.sin(a) * RA * 0.95]; }, rate: 26, life: 1.3, rise: 0.15, drift: [-1.8, 0], size: [0.08, 0.5], grow: 0.5, color: ['#ffffff', '#c8f4ff'], opacity: (b) => 0.7 * smooth((b - W.pockets + 0.2) / 0.8), soft: true, spread: 0.3, seed: 80 + k }));
  shed.forEach((s) => { g.add(s.g); timed.push((t) => s.update(t)); });
  // the jets behind the screws
  const jetA = jetArrow('#6dffa0'), jetAr = jetArrow('#ff5a4a');
  for (const j of [jetA, jetAr]) { j.position.set(AP.x - 0.35, AP.y, AP.z); g.add(j); }
  const jetsB = [-0.62, 0, 0.62].map((z) => { const j = jetArrow('#6dffa0'); j.position.set(AX - 13.2 - 0.35, -1.2 + Math.abs(z) * 0.1, BZ + z); g.add(j); return j; });
  // water streaming back past B once its blades grip
  const streakGeo = rbox(0.5, 0.025, 0.025, 0.01, 1), NS = 70;
  const streaks = new THREE.InstancedMesh(streakGeo, glow('#bff6ff', 1.8), NS);
  const sp = [];
  for (let i = 0; i < NS; i++) sp.push([r() * 8, -1.2 + (r() - 0.5) * 1.1, BZ + (r() - 0.5) * 2.2, 3 + r() * 3]);
  g.add(streaks);
  timed.push((t) => {
    // A: spin, bubbles, jet
    const a = WA(t);
    screwA.rotation.x = a;
    discA.update(t);
    const grow = smooth((t - W.pockets + 0.3) / 1.3);
    bub.forEach((o) => { const k = smooth((grow - o.late * 0.5) / 0.5); o.m.visible = k > 0.02; o.m.scale.setScalar(o.s * k * (1 + 0.25 * Math.sin(t * 23 + o.ph))); });
    
    const lost = smooth((t - W.lost + 0.1) / 0.45);
    const flick = 1 + 0.12 * Math.sin(t * 31);
    jetA.visible = lost < 1; jetA.scale.set((1.6 - 1.2 * lost) * 1.0, 1, 1); jetA.children.forEach((c) => (c.material.opacity = 1));
    jetAr.visible = lost > 0; jetAr.scale.set(0.45 * flick, 0.8, 0.8);
    jetA.visible = lost < 0.5;
    // B: spin, jets, streaks, take-off
    const off = bOff(t);
    B.b.position.x = AX + off;
    B.b.userData.screws.forEach((s, i) => { s.rotation.x = 7 * t + i * 0.7; });
    const grip = smooth((t - W.gripped + 0.4) / 0.6);
    jetsB.forEach((j, i) => { j.position.x = AX - 13.2 - 0.35 + off; j.visible = grip > 0.02; j.scale.set(0.2 + 1.9 * grip + 0.08 * Math.sin(t * 9 + i), 1.25, 1.25); });
    sp.forEach(([x0, y, z, v], i) => {
      const x = AX - 13.2 + 2.4 + off - ((x0 + v * t) % 8);
      dd.position.set(x, y, z);
      dd.scale.setScalar(grip > 0.02 ? 1 : 0.0001);
      dd.updateMatrix();
      streaks.setMatrixAt(i, dd.matrix);
    });
    streaks.instanceMatrix.needsUpdate = true;
  });

  const shots = [
    { name: 'reveal: one screw spins so fast vapour pockets form, it loses thrust; nine screws grip, she takes off', from: CUT.s6, to: CUT.s7, in: 'flash', mood: UNDER, shadow: 10, hazeD: 0.034,
      T: [CUT.s6, W.propeller - 0.4, W.pockets + 0.1, W.blades2, W.thrust, W.spread + 0.4, W.nine, W.gripped + 0.2, W.tookOff, CUT.s7],
      pos: [[-9.0, -2.6, 9.5], [-3.6, -1.6, 6.4], [-2.2, -1.25, 5.1], [-2.0, -1.0, 4.9], [-3.0, -1.2, 5.8], [-4.6, -1.7, 1.2], [-3.9, -1.4, -0.2], [-4.2, -1.7, -1.4], [-3.0, -1.9, -1.2], [-1.8, -2.0, -0.6]],
      look: [[3.0, -0.8, 0.5], [0.3, -1.3, AZ], [0.1, -1.4, AZ], [0.05, -1.35, AZ], [-0.8, -1.4, AZ], [0.9, -1.1, BZ], [1.1, -1.1, BZ], [0.4, -1.2, BZ], [2.5, -1.0, BZ], [6.0, -0.9, BZ]],
      fov: [38, 33, 30, 30, 33, 33, 33, 33, 34, 36], focus: [12, 5.1, 3.0, 2.8, 4.0, 7.3, 6.2, 6.7, 6.4, 8.0], K: [50, 70, 80, 80, 70, 60, 60, 60, 60, 50], band: 0.06 },
  ];
  const labels = [
    ['VAPOUR POCKETS', { at: [AP.x, AP.y + 0.85, AP.z], from: W.vapour, to: W.lost - 0.1, size: 0.05, rim: '#bff6ff' }],
    ['LOST THRUST', { at: [AP.x - 1.0, AP.y + 0.6, AP.z], from: W.lost, to: W.spread + 0.2, size: 0.058, icon: 'x', rim: '#ff6b5a' }],
    ['3 SHAFTS', { at: (t) => [AX - 12 + bOff(t), -0.35, BZ], from: W.spread, to: CUT.s7 - 0.05, size: 0.045, rim: '#f6c35a' }],
    ['9 PROPELLERS', { at: (t) => [AX - 12 + bOff(t), -2.25, BZ], from: W.nine, to: CUT.s7 - 0.05, size: 0.055, icon: 'tick' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
void cyl;
