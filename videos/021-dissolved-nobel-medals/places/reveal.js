// 021 place: the REVEAL. A dark showroom, ONE flight (CUT.s8), the camera orbiting a giant see-through model:
//   an x-ray flask nine times life size, full of orange acid, with a slab of gold atoms on its floor (the medal's
//   surface). Green chloride ions swarm in the acid. One by one, top layer first, a surface atom is pulled off, four
//   chloride ions close round it, and it drifts up into the liquid. By "the shape is gone" the slab has gone; on "the
//   gold is still there" every atom in the liquid glows.
// Pure function of t: every atom's departure time and path are fixed at build time from a seeded stream.
import * as THREE from 'three';
import { paint, matte, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, at, cyl, lathe, rbox, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xrayMat } from '@kit/toy/labels.js';
import { FLASK, TAU, seg, sm, lerp } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(30, 55), sun: '#fff0dc', sunI: 2.8,
  top: '#141a36', hor: '#3a4a8a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.4,
  haze: '#0e1328', hazeD: 0.01, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8], bloom: 0.9, exposure: 1.0, sat: 1.1,
};
const S = 9, Y0 = 1.25; // model scale; the plinth top
const NX = 5, NY = 3, NZ = 5, SP = 0.26, AR = 0.115; // the slab of atoms
const LEAVE = [W.pull - 0.1, W.gone - 0.15]; // the first and last atom leave
const rIn = (y) => (y < FLASK.CONE0 * S ? FLASK.R0 * S : y > FLASK.CONE1 * S ? FLASK.NECK * S : lerp(FLASK.R0 * S, FLASK.NECK * S, (y - FLASK.CONE0 * S) / ((FLASK.CONE1 - FLASK.CONE0) * S))) - 0.18;

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor and backdrop
  g.add(M(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2148'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,170,240,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [30, 20] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(60, 30), matte('#0d1230', 1), { at: [0, 15, -12], cast: false }));
  // plinth with brass rings
  g.add(M(lathe([[0, 0], [2.3, 0], [2.3, 0.15], [2.05, 0.3], [1.9, 1.1], [2.0, Y0 - 0.05], [2.1, Y0], [0, Y0]], 56), paint('#22346a', { roughness: 0.18 })));
  for (const y of [0.15, Y0 - 0.02]) g.add(M(new THREE.TorusGeometry(y < 1 ? 2.3 : 2.1, 0.05, 10, 72), brass(0.18), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  // the x-ray flask
  const P = [[0.001, 0], [FLASK.R0 - 0.02, 0], [FLASK.R0, 0.012], [FLASK.R0, FLASK.CONE0], [FLASK.NECK, FLASK.CONE1], [FLASK.NECK, FLASK.H - 0.012], [FLASK.NECK + 0.012, FLASK.H - 0.006], [FLASK.NECK + 0.01, FLASK.H]].map(([r, y]) => [r * S, y * S]);
  const shellMat = xrayMat('#7fe0ff', { gain: 1.1, fill: 0.03 });
  const shell = M(lathe(P, 64), shellMat, { at: [0, Y0, 0], cast: false });
  shell.renderOrder = 6;
  g.add(shell);
  for (const y of [0.6, 1.2, 1.8]) g.add(M(new THREE.TorusGeometry(rIn(y) + 0.19, 0.012, 6, 64), glow('#bff0ff', 1.6), { at: [0, Y0 + y, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  // the acid
  const LV = 2.15, lq = [[0.001, 0.05], [rIn(0.06), 0.05], [rIn(FLASK.CONE0 * S), FLASK.CONE0 * S], [rIn(1.0), 1.0], [rIn(1.6), 1.6], [rIn(LV), LV], [0.001, LV]];
  const acid = M(lathe(lq, 64), new THREE.MeshPhysicalMaterial({ color: '#f29a3a', roughness: 0.08, transparent: true, opacity: 0.26, clearcoat: 1, depthWrite: false, emissive: '#5a2a08', emissiveIntensity: 0.5 }), { at: [0, Y0, 0], cast: false });
  acid.renderOrder = 5;
  g.add(acid);

  // ---- the atoms ----
  const r = rng(79), atoms = [];
  for (let iy = 0; iy < NY; iy++) for (let ix = 0; ix < NX; ix++) for (let iz = 0; iz < NZ; iz++) {
    const p0 = new THREE.Vector3((ix - (NX - 1) / 2) * SP + (iy % 2) * SP * 0.5 - SP * 0.25, Y0 + 0.18 + AR + iy * SP * 0.82, (iz - (NZ - 1) / 2) * SP + (iy % 2) * SP * 0.5 - SP * 0.25);
    atoms.push({ p0, iy, k: r() });
  }
  // top layer first, then down; within a layer the outer atoms first (they are the most exposed)
  atoms.sort((a, b) => (b.iy - a.iy) || ((Math.hypot(b.p0.x, b.p0.z) - Math.hypot(a.p0.x, a.p0.z)) + (a.k - b.k) * 0.15));
  atoms.forEach((a, i) => {
    a.t0 = lerp(LEAVE[0], LEAVE[1], (i / (atoms.length - 1)) ** 0.85);
    const yy = 0.9 + r() * 1.05, ang = r() * TAU, rr = Math.sqrt(r()) * (rIn(yy) - 0.15);
    a.p1 = new THREE.Vector3(Math.cos(ang) * rr, Y0 + yy, Math.sin(ang) * rr);
    a.ph = r() * TAU;
    a.q = new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * TAU, r() * TAU, r() * TAU));
    // where its four chloride ions wait in the acid before they close in
    a.cl = [0, 1, 2, 3].map(() => { const yc = 0.5 + r() * 1.5, ac = r() * TAU, rc = Math.sqrt(r()) * (rIn(yc) - 0.1); return new THREE.Vector3(Math.cos(ac) * rc, Y0 + yc, Math.sin(ac) * rc); });
  });
  const goldMat = new THREE.MeshPhysicalMaterial({ color: '#f5c04a', metalness: 0.35, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, emissive: '#ffb340', emissiveIntensity: 0.12, envMapIntensity: 1.3 });
  const AU = new THREE.InstancedMesh(new THREE.SphereGeometry(AR, 20, 14), goldMat, atoms.length);
  const clMat = new THREE.MeshPhysicalMaterial({ color: '#4fd06a', roughness: 0.18, clearcoat: 1, emissive: '#1c6a2a', emissiveIntensity: 0.4 });
  const CL = new THREE.InstancedMesh(new THREE.SphereGeometry(0.042, 12, 9), clMat, atoms.length * 4);
  AU.castShadow = CL.castShadow = false;
  g.add(AU, CL);
  // a few free hydrogen and nitrate ions drifting about, for life
  const free = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#4fd06a', roughness: 0.18, clearcoat: 1, emissive: '#1c6a2a', emissiveIntensity: 0.4 }), 40);
  g.add(free);
  const fr = Array.from({ length: 40 }, () => { const yc = 0.4 + r() * 1.7, ac = r() * TAU, rc = Math.sqrt(r()) * (rIn(yc) - 0.1); return [Math.cos(ac) * rc, Y0 + yc, Math.sin(ac) * rc, r() * TAU]; });
  const SQ = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].map((v) => new THREE.Vector3(...v).multiplyScalar(AR + 0.05));
  const d = new THREE.Object3D(), pos = new THREE.Vector3(), tmp = new THREE.Vector3(), cen = new THREE.Vector3();
  function atomAt(a, t, out) {
    const u = sm(seg(t, a.t0, a.t0 + 1.4));
    out.copy(a.p0).lerp(a.p1, u);
    if (u > 0) { out.y += Math.sin(Math.PI * u) * 0.15; const w = sm(seg(t, a.t0 + 0.8, a.t0 + 2)); out.x += Math.sin(t * 0.9 + a.ph) * 0.06 * w; out.y += Math.sin(t * 0.7 + a.ph * 2) * 0.05 * w; out.z += Math.cos(t * 0.8 + a.ph) * 0.06 * w; }
    // a shiver while it is being pulled loose
    const s = seg(t, a.t0 - 0.35, a.t0);
    if (s > 0 && s < 1) out.y += Math.sin(s * 40) * 0.012 * s;
    return out;
  }
  timed.push((t) => {
    const glowK = sm(seg(t, W.stillThere - 0.1, W.stillThere + 0.35));
    goldMat.emissiveIntensity = 0.12 + 0.45 * glowK + 0.1 * glowK * Math.sin(t * 5);
    atoms.forEach((a, i) => {
      atomAt(a, t, pos);
      d.position.copy(pos); d.quaternion.identity(); d.scale.setScalar(1); d.updateMatrix(); AU.setMatrixAt(i, d.matrix);
      // its four chloride ions: waiting in the acid, then closing in as it leaves, then riding with it
      const close = sm(seg(t, a.t0 - 0.5, a.t0 + 0.2));
      for (let k = 0; k < 4; k++) {
        tmp.copy(a.cl[k]);
        tmp.x += Math.sin(t * 0.8 + k + a.ph) * 0.05; tmp.y += Math.cos(t * 0.6 + k * 2 + a.ph) * 0.05;
        cen.copy(SQ[k]).applyQuaternion(a.q).add(pos);
        tmp.lerp(cen, close);
        d.position.copy(tmp); d.scale.setScalar(sm(seg(t, a.t0 - 1.1, a.t0 - 0.5))); d.updateMatrix(); CL.setMatrixAt(i * 4 + k, d.matrix); d.scale.setScalar(1);
      }
    });
    fr.forEach(([x, y, z, ph], i) => { d.position.set(x + Math.sin(t * 0.7 + ph) * 0.1, y + Math.sin(t * 0.5 + ph * 2) * 0.08, z + Math.cos(t * 0.6 + ph) * 0.1); d.updateMatrix(); free.setMatrixAt(i, d.matrix); });
    AU.instanceMatrix.needsUpdate = CL.instanceMatrix.needsUpdate = free.instanceMatrix.needsUpdate = true;
    shellMat.uniforms.uGain.value = 1.1 + 0.3 * Math.sin(t * 2);
  });
  // spotlights' rims on the floor
  for (const [x, z] of [[-3.5, 1.5], [3.5, 1.5]]) g.add(M(new THREE.RingGeometry(1.1, 1.18, 48), glow('#9fb8ff', 1.2), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.01, z], cast: false }));
  const fill = new THREE.PointLight('#ffd7a0', 6, 9, 2);
  fill.position.set(0, Y0 + 1.0, 0);
  g.add(fill);

  const top = Y0 + 0.18 + AR + 2 * SP * 0.82;
  const shots = [{
    name: 'reveal: aqua regia pulls the gold atoms off the surface into the liquid', from: CUT.s8, to: CUT.s9, in: 'flash', mood: STAGE, shadow: 8, hazeD: 0.01, band: 0.05,
    T: [CUT.s8, W.aqua + 0.3, W.atoms + 0.2, W.hold, W.liquid + 0.3, W.gone + 0.2, W.stillThere + 0.2, CUT.s9],
    pos: [[0.6, 4.2, 10.5], [0.9, 3.4, 7.2], [1.4, 2.5, 3.6], [0.4, 2.45, 3.4], [-1.2, 2.8, 3.8], [-1.6, 3.1, 4.8], [-0.6, 3.6, 6.8], [0.2, 3.8, 7.6]],
    look: [[0, 2.6, 0], [0, 2.4, 0], [0, top - 0.05, 0], [0, top, 0], [0, 2.4, 0], [0, 2.2, 0], [0, 2.4, 0], [0, 2.5, 0]],
    fov: [36, 36, 34, 34, 36, 37, 38, 38], focus: [10.7, 7.5, 3.75, 3.55, 4.1, 5.15, 7.0, 7.7], K: [40, 45, 55, 55, 50, 45, 40, 40],
  }];
  const labels = [
    ['AQUA REGIA', { at: [1.2, Y0 + 2.5, 0.6], from: W.aqua, to: W.atoms - 0.3, size: 0.055, rim: '#f6c35a' }],
    ['GOLD ATOMS', { at: [0.4, top + 0.35, 0.8], from: W.atoms, to: W.liquid - 0.3, size: 0.05, rim: '#f6c35a' }],
    ['IN THE LIQUID', { at: [-0.6, Y0 + 2.1, 0.8], from: W.liquid, to: W.gone - 0.1, size: 0.05, rim: '#7fc4f0' }],
    ['SHAPE: GONE', { at: [0.3, Y0 + 0.7, 1.3], from: W.gone, to: CUT.s9 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['GOLD: STILL THERE', { at: [-0.2, Y0 + 2.5, 1.0], from: W.stillThere, to: CUT.s9 - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, shots, labels,
    update(t) { for (const f of timed) f(t); },
  };
}
