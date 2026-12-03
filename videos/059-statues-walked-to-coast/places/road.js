// 059 place: an OLD ROAD from the quarry (flight 7, CUT.s7, a whip). A worn, dished road climbs a grassy rise to a crest
// and runs down the far side. Broken statues lie along it, abandoned on the way: on the uphill stretch one lies on its
// back (it was walking uphill, away from us, and fell backward), on the downhill stretch one lies on its face (it fell
// forward). On "like they fell while standing up" a glowing ghost of the standing statue tips forward onto the fallen
// one. The camera flies low up the road, over the crest and down to the second. Pure function of t.
//   travel is toward -z (uphill to the crest at z = CREST, downhill beyond)
import * as THREE from 'three';
import { matte, mapped } from '@kit/toy/mat.js';
import { M, at, pebbles, tufts, rng } from '@kit/toy/parts.js';
import { xray } from '@kit/toy/labels.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { moai, terrain, smooth, rock, bush, tuffTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 115, 26);
const CREST = -16, TOP = 6.5;
const prof = (z) => TOP * (smooth(22, CREST, z) - smooth(CREST, -64, z));
const ROADW = 2.4;
const hR = (x, z) => prof(z) - 0.16 * Math.max(0, 1 - (x / ROADW) ** 2) + smooth(6, 40, Math.abs(x)) * (2.5 + 2 * Math.sin(z * 0.06 + x * 0.03));
const slopeAt = (z) => Math.atan2(prof(z - 0.5) - prof(z + 0.5), 1); // > 0 where the road rises toward -z

export function buildRoad() {
  const g = new THREE.Group();
  const land = terrain([-90, -110, 90, 50], hR, { n: 180, col: (x, z, y, sl) => (Math.abs(x) < ROADW * 0.92 ? (Math.abs(x) < 0.5 ? '#9a7a54' : '#a8875e') : Math.abs(x) < ROADW * 1.25 ? '#9a9a5a' : Math.sin(x * 0.12) + Math.cos(z * 0.1) > 0.6 ? '#8aa05a' : '#7d9a4e'), seed: 61 });
  g.add(land);
  const gnd = land.userData.groundAt;
  // kerb stones along the road's edges, stones in the road
  const r = rng(63);
  for (let z = 30; z > -80; z -= 1.6) for (const s of [1, -1]) if (r() < 0.7) { const x = s * (ROADW + 0.2 + r() * 0.3); g.add(at(rock(0.16 + r() * 0.12, 1300 + Math.round(z * 3) + (s > 0 ? 1 : 0), ['#4a4650', '#5a5662'][s > 0 ? 0 : 1]), x, gnd(x, z) + 0.06, z)); }
  g.add(pebbles([-ROADW, -80, ROADW, 30], 2200, 64, ['#6a5e52', '#7a6a5a', '#5a5048', '#8a7a66']));
  g.add(tufts([-30, -80, -ROADW - 0.4, 30], 2600, 65, null, ['#8aa05a', '#7d9a4e', '#a0a862', '#6f8a46']), tufts([ROADW + 0.4, -80, 30, 30], 2600, 66, null, ['#8aa05a', '#7d9a4e', '#a0a862', '#6f8a46']));
  for (let i = 0; i < 26; i++) { const x = (r() < 0.5 ? -1 : 1) * (5 + r() * 30), z = -80 + r() * 105; g.add(at(rock(0.3 + r() * 0.8, 1400 + i, ['#4a4650', '#6a6470', '#5a5662'][i % 3]), x, gnd(x, z) + 0.1, z)); }
  for (let i = 0; i < 16; i++) { const x = (r() < 0.5 ? -1 : 1) * (7 + r() * 28), z = -80 + r() * 100; g.add(at(bush(0.7 + r() * 0.6, 1450 + i), x, gnd(x, z), z)); }
  // the quarry hill far behind us is out of view; ahead, beyond the crest, the sea and a platform on the coast
  for (let i = 0; i < 6; i++) g.add(at(moai({ h: 5, base: false, eyes: true, seed: 190 + i }), -8 + i * 2.4, 1.2, -150, 0));
  g.add(M(new THREE.BoxGeometry(16, 1.2, 3), matte('#4a4650', 0.9), { at: [-2, 0.6, -150] }));
  g.add(M(new THREE.PlaneGeometry(900, 400), matte('#3f7a8a', 0.4), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.5, -360], cast: false }));

  // a fallen road moai lying along the road: head toward headZ (+1 or -1 along z), face up or down, on the slope
  const fallen = (z, x, h, headZ, faceUp, seed, yawJ = 0) => {
    const m = moai({ h, base: true, seed, stone: ['#86745f', '#7d6e60', '#8a7866'][seed % 3] });
    const holder = new THREE.Group();
    // Ry(pi) turns its face to -z (the way it was walking); then it falls: backward (head to +z, face up) or forward
    // (head to -z, face down)
    if (headZ > 0) m.rotation.set(Math.PI / 2, Math.PI, 0); else m.rotation.set(-Math.PI / 2, Math.PI, 0);
    m.position.set(0, faceUp ? 0.095 * h : 0.12 * h, -headZ * h * 0.48);
    holder.add(m);
    const zc = z, sl = slopeAt(zc);
    holder.position.set(x, gnd(x, zc) - 0.02, zc);
    holder.rotation.set(sl, yawJ, 0);
    g.add(holder);
    // broken: chunks of tuff round its neck and at its base
    for (let i = 0; i < 4; i++) { const cx = x + (i - 1.5) * 0.4, cz = zc + headZ * (h * 0.2 + (i % 2) * 0.3); g.add(at(M(new THREE.DodecahedronGeometry(0.14 + (i % 3) * 0.05, 0), new THREE.MeshStandardMaterial({ map: tuffTex(seed + 5), roughness: 0.9, flatShading: true })), cx + 0.9 * (i % 2 ? 1 : -1), gnd(cx, cz) + 0.08, cz)); }
    return { m, holder, z: zc, x, h };
  };
  const A = fallen(-2.5, 0.25, 5.6, +1, true, 201, 0.06);  // uphill: on its back
  const B = fallen(-32, -0.2, 5.6, -1, false, 202, -0.05); // downhill: on its face
  fallen(15, 3.6, 4.4, +1, false, 203, 0.5);              // a broken one at the roadside near the bottom, on its side
  fallen(-60, -3.8, 5.0, -1, true, 204, -0.4);             // further down the far slope
  void A;

  // the ghost: the statue standing where B's base is, tipping forward onto its face (an x-ray, a diagram)
  const ghost = moai({ h: 5.6, base: true, seed: 202 });
  const gmat = xray(ghost, '#7fe0ff', { gain: 1.6, fill: 0.08 });
  const pivot = new THREE.Group();
  ghost.rotation.y = Math.PI; // facing -z, the way it walked
  ghost.position.z = 0.84 * 0.95; // its curved front edge on the pivot
  pivot.add(ghost);
  // B's base end is at its +z end (its head is downhill, toward -z)
  const baseZ = B.z + 5.6 * 0.48;
  pivot.position.set(B.x, gnd(B.x, baseZ), baseZ - 0.84 * 0.95);
  pivot.traverse((o) => { o.userData.floats = true; o.userData.noOcclude = true; });
  g.add(pivot);
  const slB = slopeAt(B.z);
  const T0 = W.like - 0.05, T1 = W.standing + 0.35;
  const fall = (t) => { const u = Math.min(1, Math.max(0, (t - T0) / (T1 - T0))); return u * u; }; // falls faster and faster

  const shots = [
    { name: 'road: broken statues along the old road; uphill on their backs, downhill on their faces', from: CUT.s7, to: CUT.s8, in: 'whip', dir: -1, mood: SUN, shadow: 40, pace: 'push',
      T: [CUT.s7, W.statues4, W.up + 0.3, W.faces, W.standing, CUT.s8],
      pos: [[2.6, 2.4, 25], [2.2, 4.0, 15], [1.8, 7.5, 5.5], [1.4, 10.6, -16.5], [1.1, 10.0, -20.5], [1.05, 9.9, -21.0]],
      look: [[0, 3.2, 0], [0, 3.4, -5], [0, 4.6, -3], [-0.6, 6.6, -29.5], [-0.3, 6.8, -31.5], [-0.3, 6.8, -31.8]],
      fov: [44, 44, 42, 44, 46, 46], focus: [20, 15, 9, 15, 12, 12], K: [50, 50, 60, 55, 55, 55], band: 0.03 },
  ];
  const labels = [
    ['OLD ROAD', { at: [0, 3.0, 8], from: W.old - 0.05, to: W.broken - 0.05, size: 0.055 }],
    ['ABANDONED', { at: [0, prof(-2.5) + 2.2, -2.5], from: W.abandoned, to: W.up - 0.05, size: 0.05 }],
    ['UPHILL: ON ITS BACK', { at: [0, prof(-2.5) + 2.0, -1.5], from: W.up, to: W.down - 0.05, size: 0.05, rim: '#ffd25a' }],
    ['DOWNHILL: ON ITS FACE', { at: [0, prof(-32) + 2.4, -31], from: W.down, to: W.like - 0.05, size: 0.05, rim: '#ffd25a' }],
    ['FELL WHILE STANDING', { at: [0, prof(-32) + 4.0, -30], from: W.like, to: CUT.s8 - 0.05, size: 0.05, rim: '#7fe0ff' }],
  ];

  return {
    g, shots, labels,
    update(t) {
      const on = t >= T0 - 0.05;
      pivot.visible = on;
      if (on) {
        const k = fall(t);
        // from standing (tilted to the slope's vertical: none) to lying along the downhill slope, face down
        pivot.rotation.set(-(Math.PI / 2 + Math.abs(slB)) * k, 0, 0);
        gmat.uniforms.uOpacity.value = Math.min(1, (t - T0 + 0.05) / 0.2);
      }
    },
  };
}
