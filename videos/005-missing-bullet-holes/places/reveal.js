// 005 place: the REVEAL. A dark stage where Wald's worked example is shown with toys, in ONE flight (CUT.s6):
//   a cyan x-ray bomber with gold engines: one hit lands on its body
//   twenty toy bombers, each hit once on the body: one goes down           (1 in 20)
//   ten toy bombers, each hit once on an engine: four go down               (nearly 4 in 10)
// The numbers are from the hypothetical example in Wald's memo, so a pill "WALD'S EXAMPLE" is up over each group.
import * as THREE from 'three';
import { paint, matte, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xray, xrayMat } from '@kit/toy/labels.js';
import { back } from '@kit/actor';
import { makeBomber, miniBomber, rAt } from '../bomber.js';
import timing from '../timing.json';

const { W, CUT } = timing;

// a dark showroom: cool key from the front, deep navy all round, strong bloom on anything that glows
const STAGE = {
  sunDir: dir(25, 52), sun: '#dfe8ff', sunI: 3.1,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.0, sat: 1.08,
};
const X15 = 11, X16 = 21; // the two counting rows stand beside the x-ray, so one flight covers all three
const DOWN20 = 13; // which of the twenty goes down
const DOWN10 = [1, 4, 6, 8]; // which four of the ten
const AT20 = W.down - 0.27, AT10 = W.engineHit + 0.38; // the camera is over the twenty, then over the ten

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy panels that catch the glow
  const floor = M(new THREE.PlaneGeometry(260, 80), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [130, 40] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [40, 0, 0], cast: false });
  g.add(floor);
  g.add(M(new THREE.PlaneGeometry(260, 40), matte('#0b1024', 1), { at: [40, 20, -14], cast: false }));

  // ================= the x-ray bomber =================
  const plinth = new THREE.Group();
  g.add(plinth);
  plinth.add(M(lathe([[0, 0], [1.5, 0], [1.5, 0.12], [1.3, 0.22], [0.3, 0.27], [0.12, 0.45], [0.1, 1.2], [0, 1.2]], 48), paint('#22346a', { roughness: 0.2 })));
  plinth.add(M(new THREE.TorusGeometry(1.5, 0.045, 10, 64), brass(0.18), { at: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] }));
  // the bomber as a see-through model about four metres long, turning slowly above its plinth
  const spin = new THREE.Group();
  spin.position.y = 2.4;
  spin.scale.setScalar(0.3);
  plinth.add(spin);
  const plane = makeBomber({ flying: true, holes: 0, detail: false, seed: 5, propTurn: () => 0.4 });
  spin.add(plane);
  const bodyMat = xray(plane, '#59d8ff', { gain: 0.8, fill: 0.03 });
  const engMat = xrayMat('#ffd27a', { gain: 0.9, fill: 0.05 });
  for (const e of plane.userData.engines) e.traverse((o) => { if (o.isMesh) o.material = engMat; });
  // "one hit on the body": a hot dot pops onto the skin, on top of the body where the camera looks down on it
  const hot = glow('#ff6a3c', 3.2);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), hot);
  const HIT_X = 0.9, HIT_A = 0.35;
  hit.position.set(HIT_X, Math.cos(HIT_A) * (rAt(HIT_X) + 0.02), Math.sin(HIT_A) * (rAt(HIT_X) + 0.02));
  plane.userData.air.add(hit);
  timed.push((t) => {
    spin.rotation.y = -0.75 + 0.1 * (t - CUT.s6);
    spin.position.y = 2.4 + 0.05 * Math.sin(t * 1.3);
    const k = (t - W.oneHit) / 0.12;
    hit.visible = k > 0;
    hit.scale.setScalar(k < 1 ? 0.4 + 1.3 * Math.max(0, k) : 1 + 0.5 * Math.exp(-(k - 1) * 0.6));
    // the body glows brighter for a moment as it is hit
    bodyMat.uniforms.uGain.value = 0.8 + 0.9 * Math.exp(-Math.max(0, t - W.oneHit) * 2.2) * (k > 0 ? 1 : 0);
  });

  // ================= toy rows =================
  const standGeo = cyl(0.014, 0.42, 8), baseGeo = cyl(0.11, 0.03, 16);
  const charred = new THREE.MeshStandardMaterial({ color: '#2a2530', roughness: 0.85, side: THREE.DoubleSide });
  const cross = () => { const m = glow('#ff4a3a', 3); return G(M(rbox(0.5, 0.075, 0.03, 0.01), m, { rot: [0, 0, 0.785], cast: false }), M(rbox(0.5, 0.075, 0.03, 0.01), m, { rot: [0, 0, -0.785], cast: false })); };
  function row(X, cols, rows, sx, sz, sc, hitEngine, downs, downT) {
    const grp = new THREE.Group();
    grp.position.x = X;
    g.add(grp);
    const toys = [];
    for (let i = 0; i < cols * rows; i++) {
      const cx = (i % cols - (cols - 1) / 2) * sx, cz = (Math.floor(i / cols) - (rows - 1) / 2) * sz, yaw = -0.6;
      grp.add(M(standGeo, brass(0.2), { at: [cx, 0.21, cz] }), M(baseGeo, brass(0.2), { at: [cx, 0.015, cz] }));
      const toy = new THREE.Group(), good = miniBomber(), dead = miniBomber({ mat: charred });
      toy.add(good, dead);
      dead.visible = false;
      // its one hit: a hot dot on the body, or on an engine
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), hot);
      if (hitEngine) { const e = good.userData.engines[(i * 7 + 1) % 4]; dot.position.copy(e.position).add(new THREE.Vector3(0.04, 0.05, 0)); } else dot.position.set(-0.3 + ((i * 37) % 10) * 0.055, 0.085, 0);
      toy.add(dot);
      const x = cross();
      x.visible = false;
      grp.add(x);
      at(toy, cx, 0.46, cz, yaw);
      toy.scale.setScalar(sc);
      grp.add(toy);
      toys.push({ toy, good, dead, x, cx, cz, yaw, k: downs.indexOf(i) });
    }
    timed.push((t) => {
      for (const o of toys) {
        const s = o.k < 0 ? -1 : t - (downT + o.k * 0.1);
        const f = s < 0 ? 0 : Math.min(1, s / 0.42);
        // hit: tips over its nose, drops off the stand and lies there, dark
        o.toy.position.set(o.cx + 0.3 * f, 0.46 - 0.38 * f * f + (f >= 1 ? 0.03 * Math.abs(Math.sin((s - 0.42) * 16)) * Math.exp(-(s - 0.42) * 7) : 0), o.cz + 0.22 * f);
        o.toy.rotation.set(1.9 * f, o.yaw, -1.0 * f);
        o.good.visible = f < 0.25;
        o.dead.visible = f >= 0.25;
        o.x.visible = s > 0.3;
        o.x.position.set(o.cx, 1.05 + 0.04 * Math.sin(t * 5 + o.cx), o.cz);
        o.x.scale.setScalar(back(Math.max(0, s - 0.3) / 0.16));
        if (o.k < 0) o.toy.position.y = 0.46 + 0.012 * Math.sin(t * 1.7 + o.cx * 2 + o.cz);
      }
    });
    return { grp, toys };
  }
  row(X15, 4, 5, 1.3, 1.3, 1, false, [DOWN20], W.down);
  row(X16, 2, 5, 1.95, 1.4, 1.3, true, DOWN10, W.fourIn10);

  const shots = [
    // ONE flight: round the x-ray while the hit lands, then up and over the twenty, and across to the ten
    { name: 'reveal: one in twenty, nearly four in ten', from: CUT.s6, to: CUT.s7, in: 'flash', mood: STAGE, shadow: 14, hazeD: 0.012,
      T: [CUT.s6, W.example + 0.1, W.oneHit + 0.25, AT20, W.oneIn20 + 0.86, AT10, CUT.s7],
      pos: [[4.6, 6.4, 12.6], [3.6, 6.0, 11.8], [2.6, 5.6, 11.2], [X15 - 1.6, 15.5, 13.4], [X15 + 0.6, 14.2, 11.8], [X16 + 1.8, 15.2, 13.2], [X16 - 0.2, 13.8, 11.6]],
      look: [[0.3, 1.7, 0.9], [0.4, 1.65, 0.9], [0.5, 1.6, 0.9], [X15 + 0.3, 0, 1.2], [X15 + 0.5, 0, 1.2], [X16 + 0.4, 0, 1.3], [X16 + 0.3, 0, 1.3]],
      fov: [34, 33.5, 33, 34, 32, 33, 31], focus: [13.5, 12.3, 11.4, 19.9, 17.8, 19.6, 17.7], K: 60, band: 0.06 },
  ];
  // pill labels, in this place's own space
  const labels = [
    ["WALD'S EXAMPLE", { at: [0, 4.3, -1.5], from: W.example, to: AT20 - 0.4, size: 0.05 }],
    ["WALD'S EXAMPLE", { at: [X15 + 0.2, 0.5, -4.9], from: AT20 - 0.1, to: AT10 - 0.7, size: 0.042 }],
    ['1 IN 20', { at: [X15 + 0.2, 0.5, -3.75], from: W.oneIn20, to: AT10 - 0.7, size: 0.075, icon: 'x', rim: '#ff6b5a' }],
    ["WALD'S EXAMPLE", { at: [X16 + 0.2, 0.5, -5.0], from: AT10 - 0.2, to: CUT.s7 - 0.05, size: 0.042 }],
    ['NEARLY 4 IN 10', { at: [X16 + 0.2, 0.5, -3.85], from: W.fourIn10 + 0.4, to: CUT.s7 - 0.05, size: 0.07, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, shots, labels,
    update(t) {
      for (const f of timed) f(t);
    },
  };
}
