// 054 place: ALASKA. An old railway on frozen ground that thawed: the track rolls up and down in waves and wanders
// left and right through the spruce, on tilted wooden sleepers; an abandoned handcar lies beside it; a crooked
// telegraph line; snow peaks far off under a grey northern sky. ONE flight (CUT.s5): a fast low run along the waves.
// The line runs from the camera away along -z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, tufts, rng, plankTex, poleLine, grassTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { peaks, gravelTex, spruce, handcar } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const GREY = sunAt({ ...MOOD.OVERCAST, sunI: 1.4, exposure: 1.12, hazeD: 0.006, top: '#7d8494', hor: '#c2c6cc', sat: 1.08 }, 20, 40);
const G0 = 1.435;
// the wave: height and sideways wander of the track at z (it is level near the camera, z > 0)
const amp = (z) => Math.min(1, Math.max(0, (2 - z) / 8));
const yAt = (z) => 0.55 + amp(z) * (0.5 * Math.sin(z * 0.42 + 0.6) + 0.22 * Math.sin(z * 1.05 + 2.0));
const xAt = (z) => amp(z) * 0.55 * Math.sin(z * 0.19 + 0.4);
const tilt = (z) => amp(z) * 0.12 * Math.sin(z * 0.8 + 1.1);

function bed(z0, z1, n = 260) {
  const pos = [], idx = [], uv = [];
  for (let i = 0; i <= n; i++) {
    const z = z0 + ((z1 - z0) * i) / n, y = yAt(z), x = xAt(z);
    pos.push(x - 2.4, -0.05, z, x - 1.5, y - 0.12, z, x + 1.5, y - 0.12, z, x + 2.4, -0.05, z);
    uv.push(0, z / 2, 0.4, z / 2, 0.8, z / 2, 1.2, z / 2);
    if (i) for (let k = 0; k < 3; k++) { const a = (i - 1) * 4 + k, b = i * 4 + k; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const t = gravelTex(41, '#7a746a');
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return M(geo, mapped(t, 0.95), { cast: false });
}

export function buildAlaska() {
  const g = new THREE.Group();
  const gr = grassTex(5, '#6f7d52', [80, 80]);
  g.add(M(new THREE.PlaneGeometry(800, 800), mapped(gr, 1), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -300], cast: false }));
  g.add(peaks({ x0: -600, x1: 600, z: -450, n: 12, hMin: 120, hMax: 260, seed: 51, snow: 0.55 }));
  const Z0 = 14, Z1 = -150;
  g.add(bed(Z0, Z1));
  // sleepers (old timber, each tilted with the wave) and two rails following the waves
  const sleepers = [], sr = rng(52);
  for (let z = Z0 - 0.3; z > Z1; z -= 0.85) {
    const e = 0.02, slope = (yAt(z + e) - yAt(z - e)) / (2 * e), yaw = Math.atan((xAt(z + e) - xAt(z - e)) / (2 * e));
    const s = M(rbox(2.3, 0.12, 0.2, 0.02), mapped(plankTex(['#5a4434', '#6a5040', '#4e3a2e'][sleepers.length % 3], 21 + (sleepers.length % 5), 1), 0.9), { at: [xAt(z), yAt(z) - 0.06, z], rot: [-Math.atan(slope), yaw + (sr() - 0.5) * 0.1, tilt(z)] });
    s.rotation.order = 'YXZ';
    g.add(s);
    sleepers.push(s);
  }
  for (const side of [-1, 1]) {
    const pts = [];
    for (let z = Z0; z >= Z1; z -= 0.5) pts.push(new THREE.Vector3(xAt(z) + side * (G0 / 2) * Math.cos(tilt(z)), yAt(z) + 0.07 + side * (G0 / 2) * Math.sin(tilt(z)), z));
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(M(new THREE.TubeGeometry(curve, pts.length * 3, 0.035, 6, false), steel(0.35)));
  }
  // an abandoned handcar beside the line, a rusty drum, a pile of old ties
  const hc = handcar();
  hc.position.set(3.4, 0, -9);
  hc.rotation.set(0, 0.6, 0.12);
  g.add(hc);
  g.add(G(M(cyl(0.3, 0.88, 18), paint('#8a4a2e', { roughness: 0.6 }), { at: [0, 0.44, 0] })).translateX(-3.2).translateZ(-4));
  for (let k = 0; k < 5; k++) g.add(M(rbox(2.4, 0.13, 0.24, 0.02), mapped(plankTex('#5a4434', 30 + k, 1), 0.9), { at: [-3.6, 0.07 + Math.floor(k / 3) * 0.13, 1.5 + (k % 3) * 0.3], rot: [0, 0.3 + k * 0.05, 0] }));
  g.add(poleLine([-5.2, 0, 12], [-6.5, 0, -130], 9, 6));
  // spruce on both sides, closer toward the far end; tufts and stones
  const r = rng(53);
  for (let i = 0; i < 130; i++) {
    const side = i % 2 ? 1 : -1, z = 8 - r() * 150, x = side * (5 + r() * 26 + Math.max(0, -z) * 0.05);
    g.add(at(spruce(6 + r() * 8, 60 + i), x, 0, z, r() * 6));
  }
  g.add(tufts([-14, -60, 14, 14], 6000, 54, (x, z) => Math.abs(x - xAt(z)) > 2.5), pebbles([-6, -30, 6, 12], 1800, 55));
  // patches of old snow
  for (const [x, z, s] of [[-6, -6, 1.8], [7, -16, 2.6], [-8, -30, 3]]) g.add(M(new THREE.CircleGeometry(s, 20), new THREE.MeshPhysicalMaterial({ color: '#eef2f8', roughness: 0.4 }), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.02, z], scale: [1.5, 1, 1], cast: false }));

  const shots = [
    { name: 'alaska: an old railway on frozen ground bent like a roller coaster', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: GREY, shadow: 30, hazeD: 0.006, pace: 'push',
      T: [CUT.s5, W.old, W.bent, CUT.s6],
      pos: [[2.4, 3.3, 12.0], [2.2, 3.0, 8.0], [1.9, 2.8, 4.4], [1.85, 2.78, 3.6]],
      look: [[-0.4, 0.4, -22], [-0.5, 0.4, -24], [-0.5, 0.4, -26], [-0.5, 0.4, -26.5]],
      fov: [36, 35, 34, 34], focus: [14, 13, 12, 12], K: 50, band: 0.03 },
  ];
  const labels = [['ALASKA', { at: [0.6, 3.6, -16], from: W.alaska, to: CUT.s6 - 0.05, size: 0.065 }]];
  return { g, shots, labels, update() {} };
}
