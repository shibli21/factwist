// 054 place: the REVEAL. The ground at the foot of the bank cut open again, with ONE pipe cut open down its length
// (drawn larger than life so its inside reads): the sealed steel tube from deep in the frozen layer up past the
// surface to its finned top. Two flights, one place, two seasons:
//   WINTER (CUT.s8)  snow on the ground, snow falling, a cold blue sky. A pool of ammonia at the pipe's foot; orange
//                    heat flows in from the soil, the ammonia boils, bubbles of gas rise up the tube, the fins glow and
//                    give the heat to the freezing air, drops run back down the wall; a bulb of hard frost grows round
//                    the pipe's foot.
//   SUMMER (CUT.s9, the one white flash)  green-brown ground and sun: the pipe stands still, no bubbles. The sun's heat
//                    sinks into the top layer and stops at the blue frozen layer; a one-way arrow up the pipe.
// The cut face is the plane z = 0 facing +z; the pipe's axis is at x = 0 in that plane; the bank stands to the right.
import * as THREE from 'three';
import { paint, matte, mapped, steel, metal, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, band, lathe, pebbles, tufts, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { snowfall, glint } from '@kit/toy/fx.js';
import { ease, back } from '@kit/actor';
import { plateauTex, peaks, railBank, earthTex, DRY, FOOT_HW, RAIL_Y } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const WINTER = sunAt({ ...MOOD.OVERCAST, sun: '#dfe8ff', sunI: 1.6, top: '#3e5288', hor: '#a8b6d6', gnd: '#4a5068', envI: 1.15, haze: '#9aa6c4', hazeD: 0.004, exposure: 1.18, sat: 1.1, charTint: '#e8f0ff' }, 30, 30);
const SUMMER = sunAt({ ...MOOD.DAY, hazeD: 0.003, sunI: 2.4, top: '#4a86d0', sat: 1.14 }, 30, 50);
const TOPL = -0.9, ICEL = -6.4, ROCK = -10;
const R = 0.3, Y0 = -5.4, Y1 = 2.7; // the model pipe's radius, foot and top
const FIN0 = 1.25, FIN1 = 2.45; // the fin stack
const POOL = Y0 + 1.1; // the ammonia's surface
const BX = 6.6; // the bank's centre line
const winter = (t) => t < CUT.s9;
const frac = (x) => x - Math.floor(x);
const hsh = (i, k) => frac(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

function layerTex(seed, base, spots, { lens = false } = {}) {
  return canvasTex(512, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.fillStyle = spots[i % spots.length]; const s = 1 + r() * 4; c.fillRect(r() * w, r() * h, s, s); }
    if (lens) for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(236,246,255,0.75)'; c.beginPath(); c.ellipse(r() * w, r() * h, 16 + r() * 40, 2 + r() * 4, (r() - 0.5) * 0.2, 0, 6.283); c.fill(); }
  });
}
// a layer from the face (z = 0) back to z = -60, with a slot cut round the pipe (|x| < SW, back to z = -SD) so the cut
// pipe shows in front of the soil
const SW = 0.36, SD = 0.42;
const block = (y0, y1, mat) => {
  const h = y1 - y0, y = (y0 + y1) / 2;
  return G(
    M(new THREE.BoxGeometry(60 - SW, h, 60), mat, { at: [-(60 + SW) / 2, y, -30], cast: false }),
    M(new THREE.BoxGeometry(60 - SW, h, 60), mat, { at: [(60 + SW) / 2, y, -30], cast: false }),
    M(new THREE.BoxGeometry(2 * SW, h, 60 - SD), mat, { at: [0, y, -SD - (60 - SD) / 2], cast: false }),
  );
};

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // ---- the ground, cut open ----
  const topT = layerTex(21, '#7a5e3e', ['rgba(50,36,22,0.5)', 'rgba(150,120,80,0.5)', 'rgba(110,120,70,0.4)']); topT.wrapS = topT.wrapT = THREE.RepeatWrapping; topT.repeat.set(12, 1);
  const iceT = layerTex(22, '#6f9cc8', ['rgba(220,236,250,0.5)', 'rgba(70,110,160,0.4)', 'rgba(120,150,190,0.5)']); iceT.wrapS = iceT.wrapT = THREE.RepeatWrapping; iceT.repeat.set(8, 1);
  const rockT = layerTex(23, '#7d7884', ['rgba(60,58,66,0.5)', 'rgba(150,146,156,0.5)']); rockT.wrapS = rockT.wrapT = THREE.RepeatWrapping; rockT.repeat.set(9, 1);
  const topMat = mapped(topT, 0.9);
  topMat.emissive = new THREE.Color('#ff7a2a');
  g.add(block(TOPL, 0, topMat));
  g.add(block(ICEL, TOPL, new THREE.MeshPhysicalMaterial({ map: iceT, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.3 })));
  g.add(block(ROCK, ICEL, mapped(rockT, 0.85)));
  const r = rng(25);
  const lensMat = new THREE.MeshStandardMaterial({ color: '#d6e8f8', roughness: 0.35 });
  for (let i = 0; i < 10; i++) { const x = -14 + r() * 28; if (Math.abs(x) < 1.6) continue; g.add(M(new THREE.SphereGeometry(1, 16, 8), lensMat, { at: [x, ICEL + 0.6 + r() * (TOPL - ICEL - 1.2), 0], scale: [0.3 + r() * 0.6, 0.05 + r() * 0.04, 0.06], cast: false })); }
  // the surface: summer grass and tufts; in winter a snow cover and drifts over it
  const surf = M(new THREE.PlaneGeometry(120, 60), mapped(plateauTex(26, [30, 15]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.005, -30], cast: false });
  g.add(surf);
  const far = M(new THREE.PlaneGeometry(1600, 900), mapped(plateauTex(27, [60, 40]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, -500], cast: false });
  g.add(far);
  const tf = tufts([-20, -30, 20, -0.3], 3000, 28, (x) => Math.abs(x - BX) > FOOT_HW + 0.2 && Math.abs(x) > 0.6, DRY);
  g.add(tf);
  const snowMat = new THREE.MeshPhysicalMaterial({ color: '#f2f5fa', roughness: 0.35, clearcoat: 0.4 });
  const snowCover = G(
    M(new THREE.BoxGeometry(120, 0.12, 60), snowMat, { at: [0, 0.06, -30], cast: false }),
    M(new THREE.PlaneGeometry(1600, 900), snowMat, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.0, -500], cast: false }),
  );
  g.add(snowCover);
  g.add(peaks({ x0: -900, x1: 900, z: -520, n: 14, hMin: 110, hMax: 240, seed: 29 }));
  // the bank and the track on the right, running back from the face
  const bank = railBank(0, 60, { seed: 30 });
  bank.rotation.y = Math.PI / 2;
  bank.position.x = BX;
  g.add(bank);
  const bankSnow = M(new THREE.BoxGeometry(5.0, 0.1, 60), snowMat, { at: [BX, 1.85, -30], cast: false });
  bankSnow.userData.floats = true;
  g.add(bankSnow);

  // ---- the pipe, cut open: the back half of the tube (we see its inside), the fins, the cap ----
  const galv = metal('#c4cacd', 0.3, { side: THREE.DoubleSide });
  const shell = M(new THREE.CylinderGeometry(R, R, Y1 - Y0, 40, 1, true, Math.PI / 2, Math.PI), galv, { at: [0, (Y0 + Y1) / 2, 0] });
  g.add(shell);
  const inner = M(new THREE.CylinderGeometry(R - 0.03, R - 0.03, Y1 - Y0, 40, 1, true, Math.PI / 2, Math.PI), matte('#8c96a4', 0.45, { side: THREE.BackSide }), { at: [0, (Y0 + Y1) / 2, 0], cast: false });
  g.add(inner);
  // the cut edges of the wall, painted red so the cut reads
  for (const s of [-1, 1]) g.add(M(rbox(0.035, Y1 - Y0, 0.012, 0.005), paint('#e0402e', { roughness: 0.3 }), { at: [s * (R - 0.015), (Y0 + Y1) / 2, 0.004] }));
  g.add(M(new THREE.CircleGeometry(R, 32, 0, Math.PI), galv, { at: [0, Y0, 0], rot: [-Math.PI / 2, 0, 0] }));
  // the fins: half discs round the back half, so the inside still shows
  const finMat = new THREE.MeshPhysicalMaterial({ color: '#dfe3e6', metalness: 0.8, roughness: 0.25, emissive: new THREE.Color('#ff6a2a'), emissiveIntensity: 0 });
  for (let y = FIN0; y <= FIN1; y += 0.1) g.add(M(new THREE.CylinderGeometry(0.78, 0.78, 0.045, 36, 1, false, Math.PI / 2, Math.PI), finMat, { at: [0, y, 0] }));
  const capM = M(new THREE.SphereGeometry(R + 0.03, 24, 12, Math.PI, Math.PI, 0, Math.PI / 2), paint('#d0402e', { roughness: 0.25, side: THREE.DoubleSide }), { at: [0, Y1, 0] });
  capM.userData.floats = true; // welded onto the open top of the cut tube
  g.add(capM);
  g.add(M(cyl(0.05, 0.25, 12), brass(0.25), { at: [0, Y1 + 0.38, 0] }));
  g.add(M(new THREE.CylinderGeometry(R + 0.04, R + 0.04, 0.16, 32, 1, false, Math.PI / 2, Math.PI), paint('#f2c22e', { roughness: 0.3 }), { at: [0, FIN0 - 0.2, 0] }));
  g.add(M(new THREE.CylinderGeometry(0.62, 0.66, 0.26, 32, 1, false, Math.PI / 2, Math.PI), matte('#b9b4aa', 0.8), { at: [0, 0.1, 0] }));
  // the ammonia: a pool in the foot, faintly glowing
  const ammonia = new THREE.MeshPhysicalMaterial({ color: '#9fe8ff', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9, emissive: new THREE.Color('#5ad4ff'), emissiveIntensity: 1.3 });
  g.add(M(new THREE.CylinderGeometry(R - 0.035, R - 0.035, POOL - Y0, 32, 1, false, Math.PI / 2, Math.PI), ammonia, { at: [0, (POOL + Y0) / 2, -0.005], cast: false }));
  const surfA = M(new THREE.CircleGeometry(R - 0.035, 32, 0, Math.PI), ammonia, { at: [0, POOL, -0.005], rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(surfA);

  // ---- the moving parts: bubbles of gas, drops, heat in, heat out ----
  const NB = 46, ND = 20, NH = 30, NO = 26;
  const ball = new THREE.SphereGeometry(1, 12, 8);
  const bubbles = new THREE.InstancedMesh(ball, new THREE.MeshPhysicalMaterial({ color: '#f4fbff', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85, emissive: new THREE.Color('#bfeeff'), emissiveIntensity: 0.5 }), NB);
  const drops = new THREE.InstancedMesh(ball, new THREE.MeshPhysicalMaterial({ color: '#4ac8f0', roughness: 0.05, clearcoat: 1, emissive: new THREE.Color('#2a9ad0'), emissiveIntensity: 0.6 }), ND);
  const heatIn = new THREE.InstancedMesh(ball, glow('#ff7a2a', 2.6), NH);
  const heatOut = new THREE.InstancedMesh(ball, glow('#ff8a3a', 2.4), NO);
  for (const im of [bubbles, drops, heatIn, heatOut]) { im.castShadow = false; im.frustumCulled = false; g.add(im); }
  const d = new THREE.Object3D(), hide = () => { d.scale.setScalar(1e-4); };
  // the frost bulb: a pale, glossy halo in the frozen layer round the pipe's foot, growing through the winter
  const bulbTex = canvasTex(256, 256, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(240,250,255,0.85)'); gr.addColorStop(0.65, 'rgba(200,230,255,0.55)'); gr.addColorStop(1, 'rgba(200,230,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); });
  const bulb = M(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bulbTex, transparent: true, depthWrite: false, opacity: 0.38 }), { at: [0, -3.4, 0.02], cast: false });
  g.add(bulb);
  // the sun's heat in summer: arrows press into the top layer and stop on the frozen layer
  const arrowM = glow('#ff7a2a', 2.4);
  const arrow = (c = arrowM) => G(M(cyl(0.08, 0.8, 10), c, { at: [0, 0.6, 0], cast: false }), M(new THREE.ConeGeometry(0.2, 0.36, 12), c, { at: [0, 0, 0], rot: [Math.PI, 0, 0], cast: false }));
  const sunArrows = [-2.0, 1.7, 2.5].map((x) => { const a = arrow(); a.userData.floats = true; g.add(a); return { a, x }; });
  // the one-way arrow up beside the pipe (green), and a red barred arrow pointing down
  const upM = glow('#49d67c', 2.4), downM = glow('#ff5a4a', 2.2);
  const up = G(M(cyl(0.09, 4.6, 12), upM, { at: [0, 2.3, 0], cast: false }), M(new THREE.ConeGeometry(0.26, 0.5, 14), upM, { at: [0, 4.8, 0], cast: false }));
  up.position.set(-0.95, -3.6, 0.3);
  up.userData.floats = true;
  g.add(up);
  const down = G(M(cyl(0.07, 1.8, 12), downM, { at: [0, 0.9, 0], cast: false }), M(new THREE.ConeGeometry(0.22, 0.42, 14), downM, { at: [0, -0.1, 0], rot: [Math.PI, 0, 0], cast: false }), M(rbox(0.9, 0.12, 0.08, 0.02), downM, { at: [0, 0.9, 0.05], rot: [0, 0, 0.7], cast: false }), M(rbox(0.9, 0.12, 0.08, 0.02), downM, { at: [0, 0.9, 0.05], rot: [0, 0, -0.7], cast: false }));
  down.position.set(1.05, 0.9, 0.3);
  down.userData.floats = true;
  g.add(down);
  const snow = snowfall({ box: [-8, 8, 0, 9, -6, 5], count: 700, size: 0.07, speed: 1.0, drift: [0.4, 0.05], seed: 4 });
  g.add(snow.g);
  const gl = glint([{ at: [0.5, FIN1 - 0.05, 0.2], size: 0.5, t0: CUT.s9 + 0.6, every: 1.9 }, { at: [-0.5, FIN0 + 0.3, 0.15], size: 0.4, t0: CUT.s9 + 1.4, every: 2.3 }]);
  g.add(gl.g);

  timed.push((t) => {
    const win = winter(t);
    snowCover.visible = win; bankSnow.visible = win; snow.g.visible = win; tf.visible = !win; gl.g.visible = !win;
    if (win) snow.update(t); else gl.update(t);
    // winter: heat comes in, boils, bubbles rise, fins glow, drops return
    const hin = win ? ease((t - W.heat + 0.4) / 0.6) : 0;
    const boil = win ? ease((t - W.boils + 0.2) / 0.5) : 0;
    const dump = win ? ease((t - W.dumps + 0.3) / 0.6) : 0;
    const drip = win ? ease((t - W.drips + 0.6) / 0.5) : 0;
    for (let i = 0; i < NB; i++) {
      const ph = frac(t * (0.32 + 0.12 * hsh(i, 1)) + hsh(i, 2)), y = POOL - 0.1 + ph * (FIN1 - POOL);
      const reach = Math.min(1, (t - W.boils) * 0.55); // the first bubbles take a moment to climb
      if (boil < 0.02 || ph > reach) { hide(); } else {
        const a = hsh(i, 3) * Math.PI - Math.PI, rr = (R - 0.1) * Math.sqrt(hsh(i, 4));
        d.position.set(Math.cos(a) * rr + 0.03 * Math.sin(t * 5 + i), y, Math.sin(a) * rr * 0.6 + 0.02);
        d.scale.setScalar((0.035 + 0.04 * hsh(i, 5)) * boil * (0.7 + 0.6 * ph));
      }
      d.updateMatrix(); bubbles.setMatrixAt(i, d.matrix);
    }
    for (let i = 0; i < ND; i++) {
      const ph = frac(t * (0.25 + 0.08 * hsh(i, 6)) + hsh(i, 7)), a = Math.PI + (0.15 + 0.7 * hsh(i, 8)) * Math.PI;
      if (drip < 0.02) hide(); else {
        d.position.set(Math.cos(a) * (R - 0.05), FIN0 + 0.4 - ph * (FIN0 + 0.4 - POOL), -Math.abs(Math.sin(a)) * (R - 0.05));
        d.scale.set(0.035 * drip, 0.06 * drip, 0.035 * drip);
      }
      d.updateMatrix(); drops.setMatrixAt(i, d.matrix);
    }
    for (let i = 0; i < NH; i++) {
      const side = i % 2 ? 1 : -1, ph = frac(t * 0.45 + hsh(i, 9)), y = Y0 + 0.4 + hsh(i, 10) * 3.4;
      if (hin < 0.02) hide(); else {
        d.position.set(side * (3.4 - 3.0 * ph), y, 0.12);
        d.scale.setScalar(0.07 * hin * Math.sin(Math.PI * ph));
      }
      d.updateMatrix(); heatIn.setMatrixAt(i, d.matrix);
    }
    for (let i = 0; i < NO; i++) {
      const ph = frac(t * 0.5 + hsh(i, 11)), a = (hsh(i, 12) - 0.5) * 2.6 + (i % 2 ? 0 : Math.PI), y0 = FIN0 + hsh(i, 13) * (FIN1 - FIN0);
      if (dump < 0.02) hide(); else {
        d.position.set(Math.cos(a) * (0.8 + 1.6 * ph), y0 + 1.2 * ph, 0.25 + Math.abs(Math.sin(a)) * 0.3);
        d.scale.setScalar(0.08 * dump * Math.sin(Math.PI * ph));
      }
      d.updateMatrix(); heatOut.setMatrixAt(i, d.matrix);
    }
    for (const im of [bubbles, drops, heatIn, heatOut]) im.instanceMatrix.needsUpdate = true;
    finMat.emissiveIntensity = 0.55 * dump;
    surfA.position.y = POOL + 0.03 * boil * Math.sin(t * 9);
    // the frost bulb grows through the winter and stays in the summer
    const fb = win ? ease((t - W.heat) / 5) : 1;
    bulb.scale.set(1.4 + 1.8 * fb, 2.4 + 1.8 * fb, 1);
    bulb.position.y = -3.6 + 0.2 * fb;
    // summer: the sun's heat comes down and stops at the frozen layer; the one-way arrows
    const sum = win ? 0 : ease((t - CUT.s9 - 0.3) / 0.6);
    topMat.emissiveIntensity = 0.16 * sum;
    for (const o of sunArrows) {
      const ph = frac((t - CUT.s9) * 0.7 + o.x * 0.13);
      o.a.visible = sum > 0.02;
      o.a.position.set(o.x, 2.4 - (2.4 - TOPL - 0.05) * Math.min(1, ease(ph * 1.25)), 0.25);
      o.a.scale.setScalar(Math.max(1e-3, sum * (ph < 0.85 ? 1 : (1 - ph) / 0.15)));
    }
    const k1 = win ? 0 : back((t - W.heat2 + 0.1) / 0.4), k2 = win ? 0 : back((t - W.never2) / 0.4);
    up.visible = k1 > 0.01; up.scale.set(1, Math.max(1e-3, k1), 1);
    down.visible = k2 > 0.01; down.scale.setScalar(Math.max(1e-3, k2));
  });

  const shots = [
    { name: 'reveal: winter, the pipe at work', from: CUT.s8, to: CUT.s9, in: 'cut', mood: WINTER, shadow: 20, hazeD: 0.004, pace: 'push',
      T: [CUT.s8, W.ammonia, W.boils, W.gas + 0.7, W.air - 0.2, W.down, CUT.s9],
      pos: [[2.4, -1.0, 12.8], [1.4, -3.0, 7.0], [1.5, -2.9, 7.6], [2.1, -1.3, 11.0], [1.5, 1.2, 7.2], [1.9, -0.2, 9.6], [1.92, -0.22, 9.8]],
      look: [[0.4, -1.4, 0], [0.1, -3.6, 0], [0.1, -3.4, 0], [0.2, -1.2, 0], [0.1, 1.0, 0], [0.2, -0.6, 0], [0.2, -0.62, 0]],
      fov: [42, 38, 39, 42, 38, 42, 42], focusOn: [0, -1, 0.1], K: 40, band: 0.04 },
    { name: 'reveal: summer, the pipe stops; heat gets out but never back in', from: CUT.s9, to: CUT.back, in: 'flash', mood: SUMMER, shadow: 20, hazeD: 0.003, pace: 'push',
      T: [CUT.s9, W.stops, W.heat2, W.so, CUT.back],
      pos: [[2.7, -1.0, 12.4], [2.4, -0.8, 10.8], [2.25, -0.8, 10.2], [1.9, -1.9, 8.6], [1.85, -2.0, 8.4]],
      look: [[0.3, -1.3, 0], [0.3, -1.1, 0], [0.2, -1.1, 0], [0.2, -2.5, 0], [0.2, -2.55, 0]],
      fov: [42, 42, 42, 40, 40], focusOn: [0, -1, 0.1], K: 40, band: 0.04 },
  ];
  const labels = [
    ['SEALED PIPE', { at: [-0.9, 0.9, 0.3], from: W.sealed, to: W.ammonia - 0.1, size: 0.05 }],
    ['AMMONIA', { at: [-0.85, POOL + 0.35, 0.3], from: W.ammonia, to: W.heat - 0.05, size: 0.055 }],
    ['GROUND HEAT', { at: [-1.9, Y0 + 2.6, 0.3], from: W.heat, to: W.gas - 0.05, size: 0.05 }],
    ['BOILS INTO GAS', { at: [-0.9, -2.6, 0.3], from: W.gas - 0.1, to: W.dumps - 0.1, size: 0.05 }],
    ['INTO THE AIR', { at: [-1.2, FIN1 + 0.75, 0.3], from: W.air - 0.3, to: W.drips - 0.05, size: 0.05 }],
    ['DRIPS BACK', { at: [-0.95, 0.4, 0.3], from: W.drips, to: CUT.s9 - 0.05, size: 0.05 }],
    ['SUMMER: OFF', { at: [-1.5, FIN0 - 0.5, 0.3], from: W.stops - 0.1, to: W.heat2 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['HEAT OUT, NEVER IN', { at: [-1.5, FIN0 - 0.5, 0.3], from: W.heat2, to: W.so - 0.05, size: 0.05, icon: 'tick' }],
    ['STAYS FROZEN', { at: [1.6, -2.3, 0.3], from: W.stays - 0.1, to: CUT.back - 0.05, size: 0.055, icon: 'tick' }],
  ];
  return {
    g, shots, labels,
    update(t) { for (const f of timed) f(t); },
  };
}
