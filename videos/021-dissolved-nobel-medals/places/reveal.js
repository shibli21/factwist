// 021 place: the REVEAL, inside the picture of the jar. One flight (CUT.reveal, arriving by a push join out of the
// close-up on the real jar): "Because the gold never left. It was right there in the jar, broken into atoms too small
// to see." The jar twelve times life size glows orange on a dark violet stage, giant bottles behind it. The gold atoms
// float in the acid, dim; on "gold" they light up and gather into the two medals they were; on "broken" the medals burst
// back into loose atoms; on "atoms" the push is among them; on "small" they shrink to sparks.
// Pure function of t: every atom's places are fixed at build time from a seeded stream.
import * as THREE from 'three';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { JAR, bottleWall, M, G, at, rbox, cyl, lathe, rng, paint, matte, metal, brass, glow, canvasTex, inked, seg, sm, lerp, TAU } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const STAGE = { ...sunAt(MOOD.R_NIGHT, 20, 50), sunI: 1.4, top: '#1a1050', hor: '#4a2a8a', gnd: '#120c24', hazeD: 0.01, bloom: 1.25, sat: 1.35, vig: 0.3, exposure: 1.08 };
const S = 12, R = JAR.R * S, HJ = JAR.H * S, Y0 = 0.5, LV = 1.95; // the giant jar; its base; the liquid's height
const N = 180;
const GATHER = [W.gold3 - 0.15, W.never + 0.35], BURST = [W.broken - 0.05, W.broken + 0.75], SHRINK = [W.small - 0.15, W.small + 0.45];

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // the stage: a glossy floor, a plinth with brass bands, giant bottles in the dark behind
  const floorT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1c1446'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(150,120,255,0.35)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [24, 24] });
  g.add(M(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.2, metalness: 0.4 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(inked(M(lathe([[0.001, 0], [1.7, 0], [1.7, 0.1], [1.55, 0.2], [1.5, Y0 - 0.05], [1.6, Y0], [0.001, Y0]], 56), paint('#3a2a8a', { roughness: 0.2 })), 0.02));
  for (const y of [0.1, Y0 - 0.01]) g.add(M(new THREE.TorusGeometry(y < 0.3 ? 1.7 : 1.6, 0.04, 10, 72), brass(0.18), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  const wall = bottleWall({ w: 1.7, rows: 3, base: 0.95, step: 0.36, seed: 23 });
  wall.scale.setScalar(5.5); at(wall, 0, 0, -7.5); g.add(wall);
  g.add(M(new THREE.PlaneGeometry(60, 30), matte('#140c34', 1), { at: [0, 15, -8.0], cast: false }));
  // the giant jar: glass, a thick base, a rim, the glowing acid
  const gl = new THREE.MeshPhysicalMaterial({ color: '#eaf6fa', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.16, envMapIntensity: 2.4, depthWrite: false, side: THREE.DoubleSide });
  const shell = M(lathe([[0.001, 0], [R - 0.14, 0], [R, 0.12], [R, HJ - 0.3], [R - 0.14, HJ - 0.14], [R - 0.14, HJ], [R - 0.05, HJ], [R - 0.05, HJ + 0.07]], 64), gl, { at: [0, Y0, 0], cast: false });
  shell.renderOrder = 6; g.add(shell);
  g.add(M(new THREE.TorusGeometry(R - 0.1, 0.05, 10, 64), new THREE.MeshPhysicalMaterial({ color: '#f2fbff', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.5, depthWrite: false }), { at: [0, Y0 + HJ, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  for (let i = 1; i <= 3; i++) g.add(M(new THREE.TorusGeometry(R + 0.01, 0.014, 4, 64, 0.6), glow('#fff4dc', 1.2), { at: [0, Y0 + i * 0.54, 0], rot: [Math.PI / 2, 0, -1.9], cast: false }));
  const acidM = new THREE.MeshPhysicalMaterial({ color: '#ff7a12', roughness: 0.08, transparent: true, opacity: 0.42, clearcoat: 1, depthWrite: false, emissive: '#ff5a08', emissiveIntensity: 0.7 });
  const acid = M(cyl(R - 0.09, LV, 64), acidM, { at: [0, Y0 + 0.1 + LV / 2, 0], cast: false });
  acid.renderOrder = 5; g.add(acid);
  const surf = M(new THREE.CircleGeometry(R - 0.09, 64), new THREE.MeshPhysicalMaterial({ color: '#ffb050', roughness: 0.05, transparent: true, opacity: 0.55, emissive: '#ff8a20', emissiveIntensity: 0.6, depthWrite: false }), { rot: [-Math.PI / 2, 0, 0], at: [0, Y0 + 0.1 + LV, 0], cast: false });
  surf.renderOrder = 5; g.add(surf);
  const inner = new THREE.PointLight('#ff9a3a', 14, 6, 1.6); inner.position.set(0, Y0 + 1.0, 0.3); g.add(inner);
  const rim = new THREE.PointLight('#9a7aff', 8, 10, 1.6); rim.position.set(-2.5, 3.5, -2.0); g.add(rim);

  // ---- the gold atoms ----
  const r = rng(43), atoms = [];
  const disc = (cx, cy, cz, k, n) => { const ga = Math.PI * (3 - Math.sqrt(5)), rr = 0.42 * Math.sqrt((k + 0.5) / n); return new THREE.Vector3(cx + Math.cos(k * ga) * rr, cy + Math.sin(k * ga) * rr, cz); };
  for (let i = 0; i < N; i++) {
    const loose = () => { const a = r() * TAU, rr = Math.sqrt(r()) * (R - 0.25), y = Y0 + 0.3 + r() * (LV - 0.4); return new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr); };
    const half = i < N / 2, k = half ? i : i - N / 2;
    atoms.push({ p0: loose(), p1: half ? disc(-0.44, Y0 + 1.15, 0.15, k, N / 2) : disc(0.46, Y0 + 1.22, -0.05, k, N / 2), p2: loose(), ph: r() * TAU, d: r() * 0.25 });
  }
  const goldM = new THREE.MeshPhysicalMaterial({ color: '#f2a810', metalness: 0.85, roughness: 0.18, clearcoat: 1, emissive: '#b86a00', emissiveIntensity: 0.1, envMapIntensity: 1.6 }); // (deep gold: a bright emissive bloomed it to white)
  const AU = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 16, 12), goldM, N);
  AU.castShadow = false; AU.renderOrder = 7;
  g.add(AU);
  const d = new THREE.Object3D(), p = new THREE.Vector3();
  timed.push((t) => {
    const ga = sm(seg(t, GATHER[0], GATHER[1])), bu = sm(seg(t, BURST[0], BURST[1])), sh = sm(seg(t, SHRINK[0], SHRINK[1]));
    goldM.emissiveIntensity = 0.1 + 0.3 * ga + 0.05 * Math.sin(t * 6) * ga;
    atoms.forEach((a, i) => {
      const k1 = sm(seg(t, GATHER[0] + a.d, GATHER[1] + a.d * 0.5)), k2 = sm(seg(t, BURST[0] + a.d * 0.3, BURST[1] + a.d * 0.3));
      p.copy(a.p0).lerp(a.p1, k1).lerp(a.p2, k2);
      const wob = 0.04 * (1 - k1 + k2);
      p.x += Math.sin(t * 0.9 + a.ph) * wob; p.y += Math.sin(t * 0.7 + a.ph * 2) * wob; p.z += Math.cos(t * 0.8 + a.ph) * wob;
      d.position.copy(p);
      d.scale.setScalar((0.55 + 0.45 * ga) * (1 - 0.65 * sh));
      d.updateMatrix(); AU.setMatrixAt(i, d.matrix);
    });
    AU.instanceMatrix.needsUpdate = true;
    acidM.emissiveIntensity = 0.7 + 0.15 * Math.sin(t * 2.2);
  });
  // sparks: each medal flashes when it forms; atoms twinkle once they are too small to see
  const tw = glint([
    { at: [-0.44, Y0 + 1.15, 0.2], size: 0.7, t0: W.never + 0.1, dur: 0.45 },
    { at: [0.46, Y0 + 1.22, 0.0], size: 0.7, t0: W.left3, dur: 0.45 },
    ...atoms.slice(0, 14).map((a, i) => ({ at: [a.p2.x, a.p2.y, a.p2.z], size: 0.18, t0: W.small + i * 0.04, dur: 0.35, every: 0.9 })),
  ]);
  g.add(tw.g);
  timed.push((t) => tw.update(t));

  const shots = [
    // 9. out of the real jar into this one: the dim atoms; they light up and gather into the two medals ("gold",
    // "never left"); the push closes on the glass ("jar"); the medals burst back into atoms ("broken"); among them
    // ("atoms"); they shrink to sparks ("small")
    { name: 'reveal: the gold never left; atoms too small to see', from: CUT.reveal, to: CUT.back, in: 'push', mood: STAGE, shadow: 10, hazeD: 0.01,
      T: [CUT.reveal, W.gold3, W.left3, W.jar2, W.atoms, W.small, CUT.back],
      pos: [[0.0, 1.75, 6.6], [0.0, 1.72, 5.6], [0.0, 1.7, 4.6], [0.05, 1.68, 3.2], [0.14, 1.68, 1.75], [0.17, 1.68, 1.5], [0.18, 1.68, 1.42]],
      look: [[0.0, 1.55, 0], [0.0, 1.6, 0], [0.0, 1.65, 0], [0.02, 1.68, 0], [0.1, 1.7, 0], [0.12, 1.7, 0], [0.12, 1.7, 0]],
      fov: [40, 40, 40, 38, 34, 32, 32], focus: [6.6, 5.6, 4.5, 3.1, 1.6, 1.3, 1.25], K: [40, 40, 45, 55, 75, 85, 85], band: 0.04, pace: 'push' },
  ];
  return { g, shots, update(t) { for (const f of timed) f(t); } };
}
