// 025 place: the REVEAL. A dark showroom where the mine's receiver is shown as an x-ray model, in ONE flight (CUT.s8):
//   a small red mast on the left sends the command: a thin three-note wave that runs to the aerial and down into the
//   case, where the three tuned reeds swing together and glow ("the mines depended on hearing a radio command")
//   a glossy accordion on the right starts to play: fat gold polka waves pour into the same aerial and fill the case;
//   the red thread is buried, the reeds only shiver ("drowned that command out")
//   the camera pushes in to the reeds inside the case ("drown the order inside the mine")
import * as THREE from 'three';
import { paint, matte, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xray, xrayMat } from '@kit/toy/labels.js';
import { ease } from '@kit/actor';
import { radioMine, accordion, ribbon } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(20, 50), sun: '#dfe8ff', sunI: 3.0,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.0, sat: 1.08,
};
const S = 5; // the case, five times life size
const MASTX = -6.5, ACCX = 6.5;
const CMD_T = W.mines, POLKA_T = W.broadcast - 0.1, FLOOD_T = W.drowned + 0.25;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const chord = (x) => (Math.sin(x) + Math.sin(x * 1.25) + Math.sin(x * 1.5)) / 3; // a major triad, 4:5:6
const busy = (x, s) => (Math.sin(x + s) * 0.5 + Math.sin(x * 2.3 + s * 3) * 0.3 + Math.sin(x * 3.7 + s * 5) * 0.25 + Math.sin(x * 6.1 + s * 7) * 0.18 + Math.sin(x * 0.6 + s) * 0.3);

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy panels; a navy wall far behind
  g.add(M(new THREE.PlaneGeometry(120, 80), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [60, 40] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(120, 40), matte('#0b1024', 1), { at: [0, 20, -16], cast: false }));

  // ---- the x-ray case on a plinth ----
  const plinth = G(M(rbox(4.4, 0.3, 3.0, 0.08), paint('#22346a', { roughness: 0.2 }), { at: [0, 0.15, 0] }), M(rbox(4.5, 0.04, 3.1, 0.02), brass(0.2), { at: [0, 0.3, 0] }));
  g.add(plinth);
  const mine = radioMine({ lidOpen: 0 });
  mine.scale.setScalar(S);
  mine.position.y = 0.32;
  g.add(mine);
  const { outer, inner, reeds, D } = mine.userData;
  const caseMat = xray(outer, '#59d8ff', { gain: 0.75, fill: 0.03 });
  const worksMat = xray(inner, '#ffd27a', { gain: 0.7, fill: 0.05 });
  // the reeds stay solid and glow: red while the command rings them, dim gold once the polka floods in
  const reedMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff5a3a').multiplyScalar(1.5), fog: false });
  for (const rd of reeds) rd.traverse((o) => { if (o.isMesh) o.material = reedMat; });
  const toW = (p) => [p[0] * S, 0.32 + p[1] * S, p[2] * S];
  const REED = toW([0.06, 0.12, 0.06]);
  // the aerial: a rod up from the gland on the right side, with a ball on top
  const GLAND = toW([0.33 + 0.05, 0.28, -0.12]), TOP = [GLAND[0] + 0.2, 5.2, GLAND[2]];
  g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(...GLAND), new THREE.Vector3(GLAND[0] + 0.25, GLAND[1] + 0.3, GLAND[2]), new THREE.Vector3(TOP[0], GLAND[1] + 1.0, TOP[2]), new THREE.Vector3(...TOP)]), 30, 0.035, 8), steel(0.2)));
  const ball = M(new THREE.SphereGeometry(0.16, 16, 12), glow('#ffffff', 1.2), { at: TOP, cast: false });
  g.add(ball);

  // ---- the command mast (left) and the accordion (right) ----
  const mast = new THREE.Group();
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; mast.add(M(cyl(0.035, 4.6, 6, 0.02), paint('#c4382c', { roughness: 0.3 }), { at: [Math.cos(a) * 0.32, 2.3, Math.sin(a) * 0.32], rot: [Math.sin(a) * 0.06, 0, -Math.cos(a) * 0.06] })); }
  for (let k = 0; k < 7; k++) mast.add(M(new THREE.TorusGeometry(0.32 - k * 0.035, 0.018, 4, 3), paint('#f4efe0', { roughness: 0.3 }), { at: [0, 0.4 + k * 0.62, 0], rot: [Math.PI / 2, 0, 0] }));
  mast.add(M(lathe([[0.001, 0], [0.7, 0], [0.7, 0.14], [0.4, 0.22], [0.001, 0.24]], 32), paint('#22346a', { roughness: 0.2 })), M(new THREE.TorusGeometry(0.7, 0.03, 8, 40), brass(0.2), { at: [0, 0.14, 0], rot: [Math.PI / 2, 0, 0] }));
  const mastLamp = M(new THREE.SphereGeometry(0.14, 12, 10), glow('#ff4a3a', 3), { at: [0, 4.75, 0], cast: false });
  mast.add(mastLamp);
  at(mast, MASTX, 0, -2.5);
  g.add(mast);
  const MTOP = [MASTX, 4.75, -2.5];
  const acc = accordion();
  acc.scale.setScalar(4.2);
  const ped = G(M(lathe([[0.001, 0], [1.1, 0], [1.1, 0.12], [0.9, 0.2], [0.4, 0.26], [0.35, 0.95], [0.9, 1.0], [0.001, 1.02]], 40), paint('#22346a', { roughness: 0.2 })), M(new THREE.TorusGeometry(1.1, 0.035, 8, 48), brass(0.2), { at: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] }));
  at(ped, ACCX, 0, -1.8);
  g.add(ped);
  at(acc, ACCX, 1.02, -1.8, -0.35);
  g.add(acc);
  const ATOP = [ACCX - 0.2, 2.2, -1.5];
  // a soft key light on each so they read in the dark
  for (const [x, c] of [[MASTX, '#ff8a7a'], [ACCX, '#ffe0a0'], [0, '#cfe6ff']]) { const l = new THREE.PointLight(c, 3.5, 9, 1.6); l.position.set(x + 1, 4.5, 2.5); g.add(l); }

  // ---- the signals ----
  const cmd = ribbon(140, { color: '#ff4a3a', gain: 3.2 });
  const cmdIn = ribbon(90, { color: '#ff4a3a', gain: 3.2 });
  const polka = [0, 1, 2, 3, 4].map((i) => ribbon(160, { color: ['#ffd27a', '#ffb84a', '#fff0b0', '#ffc86a', '#ffe08a'][i], gain: 2.2 }));
  const flood = [0, 1, 2].map((i) => ribbon(160, { color: ['#ffd27a', '#ffb84a', '#fff0b0'][i], gain: 2.0 }));
  for (const rb of [cmd, cmdIn, ...polka, ...flood]) g.add(rb.mesh);
  const v = new THREE.Vector3();
  // a wave along a straight run from A to B: transverse sway in y (and a little z), grown to `grow` of its length
  const run = (A, B, grow, amp, wave, w) => (u) => {
    const k = Math.min(u, grow);
    const x = A[0] + (B[0] - A[0]) * k, y = A[1] + (B[1] - A[1]) * k, z = A[2] + (B[2] - A[2]) * k;
    const taper = Math.sin(Math.PI * Math.min(1, k / Math.max(0.001, grow))) ** 0.3;
    const d = wave(k) * amp * taper;
    return { p: [x, y + d, z + d * 0.25], w: u > grow ? 0 : w };
  };
  // down the aerial and into the case to the reeds
  const PATH = [TOP, [TOP[0], GLAND[1] + 1.0, TOP[2]], [GLAND[0] + 0.25, GLAND[1] + 0.3, GLAND[2]], GLAND, [REED[0] + 0.8, REED[1] + 0.4, REED[2] - 0.3], REED];
  const curve = new THREE.CatmullRomCurve3(PATH.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.3);
  const down = (grow, amp, wave, w, coil = 0) => (u) => {
    const k = Math.min(u, grow);
    curve.getPoint(k, v);
    const d = wave(k) * amp, c = coil * (k > 0.7 ? (k - 0.7) / 0.3 : 0);
    return { p: [v.x + d * 0.4 + c * Math.cos(k * 40), v.y + d, v.z + d * 0.4 + c * Math.sin(k * 40)], w: u > grow ? 0 : w };
  };

  timed.push((t, cam) => {
    // the command: grows from the mast to the aerial in 0.8 s, then down to the reeds in 0.5 s; dims under the polka
    const gc = clamp01((t - CMD_T) / 0.8), gi = clamp01((t - CMD_T - 0.8) / 0.5);
    const drown = clamp01((t - POLKA_T - 0.5) / 0.9);
    const ph = t * 9;
    cmd.mesh.visible = t > CMD_T;
    cmdIn.mesh.visible = gi > 0;
    cmd.mat.opacity = 1 - 0.75 * drown;
    cmdIn.mat.opacity = 1 - 0.85 * drown;
    if (cmd.mesh.visible) cmd.set(run(MTOP, TOP, gc, 0.28, (k) => chord(k * 46 - ph), 0.07 * (1 - 0.5 * drown)), cam);
    if (cmdIn.mesh.visible) cmdIn.set(down(gi, 0.06, (k) => chord(k * 30 - ph), 0.05 * (1 - 0.5 * drown)), cam);
    // the polka: five fat strands from the accordion, then a flood down the aerial that coils round the reeds
    const gp = clamp01((t - POLKA_T) / 0.7);
    polka.forEach((rb, i) => {
      rb.mesh.visible = gp > 0;
      if (!rb.mesh.visible) return;
      const A = [ATOP[0] + (i - 2) * 0.12, ATOP[1] + (i - 2) * 0.18, ATOP[2]];
      rb.set(run(A, TOP, gp, 0.55 + 0.12 * i, (k) => busy(k * 26 - t * (11 + i), i * 1.7), 0.11 + 0.02 * (i % 2)), cam);
    });
    const gf = clamp01((t - FLOOD_T) / 0.7);
    flood.forEach((rb, i) => {
      rb.mesh.visible = gf > 0;
      if (!rb.mesh.visible) return;
      rb.set(down(gf, 0.14 + 0.05 * i, (k) => busy(k * 24 - t * (10 + i * 2), i * 2.3), 0.09, 0.35 + 0.12 * i), cam);
    });
    // the reeds: a big swing together while the clean command rings them; a small shiver once the polka floods in
    const ring = clamp01((t - CMD_T - 1.1) / 0.3) * (1 - clamp01((t - FLOOD_T - 0.2) / 0.5));
    const shiver = clamp01((t - FLOOD_T) / 0.5);
    reeds.forEach((rd, i) => { rd.rotation.z = 0.32 * ring * Math.sin(t * 26) + 0.05 * shiver * busy(t * (19 + i * 7), i * 4.1); });
    const glowK = 0.35 + 1.4 * ring;
    reedMat.color.setRGB(glowK * (1 - 0.3 * shiver) + 0.6 * shiver, glowK * 0.33 * (1 - shiver) + 0.45 * shiver, glowK * 0.22 * (1 - shiver) + 0.15 * shiver);
    // the case glows a little brighter as each signal arrives; the aerial ball flashes red, then gold
    caseMat.uniforms.uGain.value = 0.75 + 0.5 * Math.exp(-Math.max(0, t - CMD_T - 1.3) * 2) * (t > CMD_T + 1.3 ? 1 : 0) + 0.35 * gf;
    worksMat.uniforms.uGain.value = 0.7 + 0.5 * gf;
    ball.material = glow(t < POLKA_T + 0.7 ? (gc >= 1 ? '#ff6a4a' : '#d9e6ff') : '#ffd27a', gc >= 1 || t > POLKA_T ? 3 : 1.2);
    // the bellows pump while the polka plays; the mast lamp blinks while it sends
    acc.userData.set(t < POLKA_T - 0.3 ? 0.35 : 0.5 + 0.45 * Math.sin((t - POLKA_T) * 6.5));
    mastLamp.visible = t < CMD_T || Math.sin(t * 12) > -0.3;
  });

  const shots = [
    // ONE flight: on the x-ray case; left to the mast as the command runs to the aerial; back with it into the case;
    // right to the accordion as the polka pours out; back to the case; in to the reeds
    { name: 'reveal: the command, drowned by the polka inside the mine', from: CUT.s8, to: CUT.s9, in: 'flash', mood: STAGE, shadow: 14, hazeD: 0.012,
      T: [CUT.s8, W.mines, CMD_T + 0.5, W.command, POLKA_T + 0.3, W.command2, W.clearly, W.radioMen + 0.4, W.order, CUT.s9],
      pos: [[0.4, 3.0, 8.0], [-2.0, 4.2, 9.0], [-3.0, 4.4, 9.0], [-0.6, 4.4, 10.0], [3.0, 3.6, 10.0], [1.8, 3.8, 9.6], [0.8, 3.4, 7.6], [0.75, 3.0, 6.2], [0.7, 2.6, 5.2], [0.7, 2.4, 4.7]],
      look: [[0.0, 1.6, 0.0], [-4.5, 3.6, -1.5], [-3.2, 4.0, -1.5], [0.6, 3.2, -0.6], [4.6, 2.6, -1.4], [1.6, 3.0, -0.6], [0.6, 1.6, 0.0], [0.5, 1.3, 0.2], [0.4, 1.1, 0.3], [0.35, 1.05, 0.3]],
      fov: [40, 42, 42, 42, 42, 42, 40, 38, 36, 35], focus: [8.2, 10.6, 10.6, 10.6, 11.0, 10.0, 7.7, 6.1, 5.0, 4.5], K: 55, band: 0.06 },
  ];
  const labels = [
    ['RADIO COMMAND', { at: [-3.6, 6.0, -1.8], from: W.command - 0.05, to: POLKA_T + 0.5, size: 0.055, rim: '#ff6b5a' }],
    ['SÄKKIJÄRVI POLKA', { at: [ACCX - 0.3, 4.4, -1.8], from: POLKA_T + 0.15, to: W.signal, size: 0.05, rim: '#f6c35a' }],
    ['DROWNED OUT', { at: [0.4, 2.9, 0.6], from: W.through - 0.05, to: CUT.s9 - 0.05, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, shots, labels,
    update(t, camPos) {
      const cam = camPos ? [camPos.x - g.position.x, camPos.y - g.position.y, camPos.z - g.position.z] : [0, 3, 10];
      for (const f of timed) f(t, cam);
    },
  };
}
