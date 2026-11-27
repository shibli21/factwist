// 037 place: THE REVEAL, a dark showroom. One flight (CUT.s9):
//   a brass balance with two glass boxes of air: cold air on the left, dense blue specks; a flame heats the right box,
//   its specks turn orange, race about and spill out of its open bottom, so it holds less air: it rises (lighter)
//   then across to an x-ray of the balloon full of hot air: it grows (a bigger balloon holds more of it)
//   and lifts its platform and its eight passengers off the plinth (enough lift for both families)
import * as THREE from 'three';
import { paint, matte, brass, steel, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xray } from '@kit/toy/labels.js';
import { makeCast, makeStickman } from '@kit/actor';
import { TAU, seg, sm, lerp, hash, PETER, DORIS, FRANK, ANDREAS, GUNTER, PETRA, PETER_W, ANDI, PLAT, makeBalloon } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(25, 50), sun: '#dfe8ff', sunI: 3.0,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.08, sat: 1.1,
};
const BX = 4.2; // the balloon stands here
const BS = 0.42; // the model balloon's scale
const HEAT = W.heating, LIGHT = W.lighter;
const GROW = [W.bigger2 - 0.1, W.bigger2 + 0.8];
const RISE = W.lift - 0.1;
const COLD = new THREE.Color('#6fd0ff'), HOT = new THREE.Color('#ffa24a');

// Specks of air: n glowing dots, each jiggling round its own home; hot ones jiggle faster and wider. Pure function of t.
function airDots(n, home, { size = 0.035 } = {}) {
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), glow('#ffffff', 2.4), n);
  im.castShadow = im.receiveShadow = false;
  im.frustumCulled = false;
  const H = Array.from({ length: n }, (_, i) => home(i)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < n; i++) im.setColorAt(i, COLD);
  return {
    im,
    // heat(i) 0..1 per dot; gone(i) 0..1 (1 = has left); shift(i, t) -> [dx, dy, dz] added
    update(t, heat, gone = () => 0, shift = null) {
      for (let i = 0; i < n; i++) {
        const h = heat(i), g = gone(i), [x, y, z] = H[i], a = 0.02 + 0.07 * h, f = 2 + 9 * h;
        p.set(x + a * Math.sin(t * f + i * 1.7), y + a * Math.sin(t * f * 1.13 + i * 2.3), z + a * Math.sin(t * f * 0.91 + i * 0.7));
        if (shift) { const d = shift(i, t); p.x += d[0]; p.y += d[1]; p.z += d[2]; }
        s.setScalar(g >= 1 ? 0 : size * (1 - g));
        im.setMatrixAt(i, m.compose(p, q, s));
        im.setColorAt(i, c.copy(COLD).lerp(HOT, h));
      }
      im.instanceMatrix.needsUpdate = true;
      im.instanceColor.needsUpdate = true;
    },
  };
}
function glassBox(sz) {
  const g = new THREE.Group();
  const gl = M(new THREE.BoxGeometry(sz, sz, sz), glass('#cfe6f8', 0.16), { cast: false });
  gl.renderOrder = 3;
  g.add(gl);
  const e = brass(0.2);
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    g.add(M(rbox(0.03, sz + 0.03, 0.03, 0.008), e, { at: [a * sz / 2, 0, b * sz / 2] }));
    g.add(M(rbox(sz + 0.03, 0.03, 0.03, 0.008), e, { at: [0, a * sz / 2, b * sz / 2] }));
    g.add(M(rbox(0.03, 0.03, sz + 0.03, 0.008), e, { at: [a * sz / 2, b * sz / 2, 0] }));
  }
  return g;
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor and back wall: dark glossy panels with a glowing grid, a row of lit posts
  const floor = M(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 20] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [4, 0, 0], cast: false });
  g.add(floor, M(new THREE.PlaneGeometry(80, 30), matte('#0b1024', 1), { at: [4, 15, -9] }));
  for (let i = 0; i < 9; i++) g.add(M(cyl(0.08, 1.6, 10), paint('#22346a'), { at: [-6 + i * 2.6, 0.8, -6] }), M(new THREE.SphereGeometry(0.13, 12, 8), glow(i % 2 ? '#ffb468' : '#6fd0ff', 3), { at: [-6 + i * 2.6, 1.7, -6], cast: false }));

  // ================= the balance =================
  const SZ = 0.62, ARM = 0.8, PIV = [0, 2.35, 0];
  g.add(M(lathe([[0, 0], [0.5, 0], [0.5, 0.08], [0.36, 0.14], [0.08, 0.2], [0.06, 2.3], [0, 2.3]], 32), paint('#22346a', { roughness: 0.2 }), { at: [0, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(0.5, 0.03, 8, 40), brass(0.18), { at: [0, 0.08, 0], rot: [Math.PI / 2, 0, 0] }));
  const beam = new THREE.Group();
  beam.position.set(...PIV);
  g.add(beam, M(new THREE.SphereGeometry(0.08, 14, 10), brass(0.15), { at: PIV }));
  beam.add(M(rbox(ARM * 2 + 0.1, 0.07, 0.07, 0.02), brass(0.18)));
  beam.add(M(new THREE.ConeGeometry(0.05, 0.3, 10), brass(0.18), { at: [0, 0.18, 0] })); // the pointer
  const hang = [-1, 1].map((sd) => {
    const h = new THREE.Group();
    h.position.set(sd * ARM, 0, 0);
    beam.add(h);
    const body = new THREE.Group(); // kept level whatever the beam does
    h.add(body);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) body.add(M(cyl(0.006, 0.5, 4), steel(0.25), { at: [a * SZ * 0.42, -0.25, b * SZ * 0.42], rot: [-b * 0.4, 0, a * 0.4], cast: false }));
    const box = glassBox(SZ);
    box.position.y = -0.5 - SZ / 2;
    body.add(box);
    return { h, body, box };
  });
  // the flame under the right-hand box
  const flame = new THREE.Group();
  hang[1].body.add(flame);
  flame.position.y = -0.5 - SZ - 0.38;
  flame.add(M(new THREE.ConeGeometry(0.09, 0.32, 12, 1, true), glow('#ff8a3a', 3), { at: [0, 0.16, 0], cast: false }), M(new THREE.ConeGeometry(0.045, 0.2, 10, 1, true), glow('#fff0c0', 5), { at: [0, 0.1, 0], cast: false }));
  hang[1].body.add(M(cyl(0.05, 0.14, 12), brass(0.2), { at: [0, -0.5 - SZ - 0.45, 0] }));
  // dots: 70 in each box
  const N = 70, inBox = (i) => [(hash(i) - 0.5) * SZ * 0.86, (hash(i + 99) - 0.5) * SZ * 0.86, (hash(i + 199) - 0.5) * SZ * 0.86];
  const cold = airDots(N, inBox), hot = airDots(N, inBox);
  hang[0].box.add(cold.im);
  hang[1].box.add(hot.im);
  const heatK = (t) => sm(seg(t, HEAT + 0.1, HEAT + 0.9));
  const leaves = (i) => i % 2 === 0; // half of the hot box's air spills out of its open bottom
  timed.push((t) => {
    const tilt = 0.22 * sm(seg(t, LIGHT - 0.35, LIGHT + 0.3)) + 0.012 * Math.sin(t * 2.3) * (1 - seg(t, LIGHT - 0.4, LIGHT));
    beam.rotation.z = tilt; // the right side (+x) rises
    for (const h of hang) h.body.rotation.z = -tilt;
    flame.visible = t >= HEAT;
    flame.scale.setScalar(t >= HEAT ? (0.6 + 0.4 * sm(seg(t, HEAT, HEAT + 0.3))) * (0.9 + 0.1 * hash(Math.floor(t * 24))) : 0.01);
    cold.update(t, () => 0);
    const hk = heatK(t);
    hot.update(t, () => hk, (i) => (leaves(i) ? sm(seg(t, HEAT + 0.4 + (i % 9) * 0.1, HEAT + 1.3 + (i % 9) * 0.1)) : 0),
      (i, tt) => (leaves(i) ? [0, -1.2 * sm(seg(tt, HEAT + 0.4 + (i % 9) * 0.1, HEAT + 1.3 + (i % 9) * 0.1)), 0] : [0, 0, 0]));
  });

  // ================= the x-ray balloon =================
  const plinth = G(M(lathe([[0, 0], [1.0, 0], [1.0, 0.08], [0.85, 0.14], [0.6, 0.18], [0.6, 0.4], [0, 0.4]], 40), paint('#22346a', { roughness: 0.2 })), M(new THREE.TorusGeometry(1.0, 0.03, 8, 48), brass(0.18), { at: [0, 0.08, 0], rot: [Math.PI / 2, 0, 0] }));
  at(plinth, BX, 0, 0);
  g.add(plinth);
  const lift = new THREE.Group();
  lift.position.set(BX, 0.4, 0);
  g.add(lift);
  const bal = makeBalloon({ R: 3.6, H: 10, seed: 9 });
  bal.g.scale.setScalar(BS);
  lift.add(bal.g);
  const xmat = xray(bal.env, '#59d8ff', { gain: 0.85, fill: 0.04 });
  bal.light.intensity = 0;
  // hot air inside: dots spread through the envelope's volume (in its own space, so they grow with it)
  const NB = 150, inEnv = (i) => {
    const u = 0.08 + 0.84 * hash(i + 7), rr = Math.sqrt(hash(i + 77)) * 0.8 * (Math.sin(Math.PI * Math.min(1, u * 1.05)) * 0.9 + 0.1) * 3.6, a = hash(i + 177) * TAU;
    return [Math.cos(a) * rr, u * 10, Math.sin(a) * rr];
  };
  const air = airDots(NB, inEnv, { size: 0.16 });
  bal.env.add(air.im);
  // eight passengers on the platform (inside the scaled group, so they come out small)
  const cast = makeCast(g);
  const SPOT = [[ANDI, -0.32, 0.6], [PETER_W, 0.26, 0.62], [DORIS, -0.68, -0.32], [PETRA, 0.7, -0.3], [FRANK, -0.2, -0.6], [ANDREAS, 0.28, -0.62], [PETER, -0.72, 0.36], [GUNTER, 0.72, 0.36]];
  const riders = SPOT.map(([look, x, z], i) => { const a = makeStickman(look); bal.g.add(a.g); const rr = cast.add('r' + i, a, { at: [x, PLAT.top, z], yaw: 0, face: 'calm', idle: 0.5 }); return rr; });
  riders.forEach((rr, i) => rr.at(W.lift + 0.1 + (i % 3) * 0.05).face('happy'));
  riders[6].at(W.lift + 0.2).cheer(1.1);
  riders[7].at(W.both).wave({ hand: 'L', dur: 0.9 });
  // an up arrow beside it when it lifts
  const arrow = G(M(rbox(0.16, 0.9, 0.06, 0.03), glow('#7dffa8', 2.2), { at: [0, 0.45, 0], cast: false }), M(new THREE.ConeGeometry(0.28, 0.42, 3), glow('#7dffa8', 2.2), { at: [0, 1.08, 0], cast: false }));
  at(arrow, BX - 0.8, 0.9, 1.0);
  g.add(arrow);
  timed.push((t) => {
    const grow = sm(seg(t, GROW[0], GROW[1]));
    bal.g.scale.setScalar(BS * (0.72 + 0.28 * grow));
    xmat.uniforms.uGain.value = 0.85 + 0.6 * Math.exp(-Math.max(0, t - GROW[0]) * 2) * (t > GROW[0] ? 1 : 0);
    bal.setBurn(0.75 + 0.25 * Math.sin(t * 7) ** 2, t);
    bal.light.intensity = 0;
    bal.mat && (bal.mat.emissiveIntensity = 0);
    air.update(t, () => 1);
    const up = sm(seg(t, RISE, RISE + 1.4));
    lift.position.y = 0.4 + 1.6 * up + 0.05 * Math.sin(t * 2) * up;
    arrow.visible = t > RISE;
    arrow.scale.setScalar(t > RISE ? Math.min(1, (t - RISE) / 0.25) : 0.01);
    arrow.position.y = 0.5 + 0.3 * ((t * 0.8) % 1) + 1.6 * up;
  });

  const shots = [
    // ONE flight: on the balance as the flame heats the right box and it rises; across to the x-ray balloon as it
    // grows; down to its passengers; up with them as it lifts
    { name: 'reveal: hot air is lighter; a bigger balloon lifts both families', from: CUT.s9, to: CUT.s10, in: 'flash', mood: STAGE, shadow: 10, hazeD: 0.012,
      T: [CUT.s9, HEAT, LIGHT + 0.3, W.around, W.bigger2 + 0.3, W.more + 0.4, W.enough, W.lift + 0.5, CUT.s10],
      pos: [[0.6, 2.0, 6.8], [0.5, 1.95, 6.5], [0.7, 2.05, 6.3], [2.6, 2.6, 8.4], [BX - 1.4, 3.4, 9.6], [BX - 1.0, 3.2, 9.0], [BX - 0.6, 1.8, 5.0], [BX - 0.5, 2.3, 5.0], [BX - 0.6, 3.1, 5.8]],
      look: [[0, 1.45, 0], [0.05, 1.4, 0], [0.2, 1.55, 0], [3.4, 2.4, 0], [BX, 2.9, 0], [BX, 2.9, 0], [BX, 1.15, 0], [BX, 1.95, 0], [BX, 2.7, 0]],
      fov: [40, 40, 40, 42, 44, 44, 38, 40, 42], focus: [6.9, 6.6, 6.4, 7.3, 9.7, 9.1, 5.1, 5.0, 5.8], K: 60, band: 0.06 },
  ];
  const labels = [
    ['COLD AIR', { at: [-ARM * 0.7, 0.75, 0.4], from: CUT.s9 + 0.25, to: W.around, size: 0.044 }],
    ['HEATED AIR', { at: [ARM * 0.7, 2.75, 0.4], from: HEAT + 0.25, to: LIGHT - 0.05, size: 0.044, rim: '#ffb468' }],
    ['LIGHTER', { at: [ARM * 0.7, 2.75, 0.4], from: LIGHT, to: W.around + 0.3, size: 0.054, icon: 'tick', rim: '#49d67c' }],
    ['BIGGER BALLOON', { at: [BX, 4.6, 1.2], from: W.bigger2, to: W.more - 0.05, size: 0.052, icon: 'tri' }],
    ['MORE HOT AIR', { at: [BX, 4.6, 1.2], from: W.more, to: W.this - 0.1, size: 0.056, rim: '#ffb468' }],
    ['ENOUGH LIFT FOR 8', { at: (t) => [BX, 0.4 + 1.6 * sm(seg(t, RISE, RISE + 1.4)) + 1.75, 0.6], from: W.lift, to: CUT.s10 - 0.04, size: 0.052, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
