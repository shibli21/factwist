// 035 place: the REVEAL (flight 8). A dark showroom with a big brass balance. On one pan the purchase (a boxed vacuum),
// on the other the offer (two return tickets and a model jet). On "worth more" the offer side drops; a claim form lands
// on it on "finish the claim"; on "no use" the vacuum turns to a see-through ghost and the beam drops further.
// Local space: the balance's pivot at (0, 3.0, 0); the camera circles at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { xrayMat } from '@kit/toy/labels.js';
import { back } from '@kit/actor';
import { vacuumBox, ticketPair, airliner, formTex, seg, smooth, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const STAGE = {
  sunDir: dir(20, 50), sun: '#eef2ff', sunI: 3.4,
  top: '#1a2a5a', hor: '#4a64b0', gnd: '#141a36', glow: 0.5, disc: 0, envI: 1.6,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.9, exposure: 1.32, sat: 1.1,
};
const PY = 2.8, ARM = 1.6, CH = 1.3; // pivot height, half beam, chain length
// the beam's tilt (radians, + = the offer side, at +x, goes up)
const tilt = (t) => {
  const a = -0.2 * back(seg(t, W.worth, W.worth + 0.5));
  const b = -0.1 * back(seg(t, W.noUse, W.noUse + 0.45));
  const wob = 0.015 * Math.sin((t - W.worth) * 9) * Math.exp(-Math.max(0, t - W.worth) * 2.5) * (t > W.worth ? 1 : 0);
  return a + b + wob + 0.006 * Math.sin(t * 1.3);
};

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy panels with a glowing ring, a curved back wall, light posts
  const floor = M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#2c3c7c'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(160,200,250,0.55)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(floor);
  g.add(M(new THREE.RingGeometry(3.6, 3.75, 64), glow('#59d8ff', 1.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.01, 0], cast: false }));
  g.add(M(new THREE.CylinderGeometry(14, 14, 12, 48, 1, true, Math.PI * 0.6, Math.PI * 0.8), matte('#24346e', 1, { side: THREE.BackSide }), { at: [0, 6, 0], cast: false }));
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (0.65 + (i / 11) * 0.7), x = Math.cos(a) * 9, z = -Math.sin(a) * 9 + 1;
    g.add(at(G(M(cyl(0.08, 3, 10), brass(0.25), { at: [0, 1.5, 0] }), M(new THREE.SphereGeometry(0.2, 14, 10), glow(i % 2 ? '#59d8ff' : '#ffd27a', 2.2), { at: [0, 3.1, 0] })), x, 0, z));
  }

  // ================= the balance =================
  const bal = new THREE.Group();
  g.add(bal);
  bal.add(M(lathe([[0.001, 0], [1.3, 0], [1.3, 0.14], [1.1, 0.26], [0.4, 0.32], [0.22, 0.5], [0.001, 0.5]], 48), paint('#22346a', { roughness: 0.2 })));
  bal.add(M(new THREE.TorusGeometry(1.3, 0.05, 10, 64), brass(0.18), { at: [0, 0.14, 0], rot: [Math.PI / 2, 0, 0] }));
  bal.add(M(cyl(0.1, PY - 0.5, 20), brass(0.15), { at: [0, 0.5 + (PY - 0.5) / 2, 0] }));
  for (const y of [0.9, 1.8, 2.5]) bal.add(M(new THREE.TorusGeometry(0.12, 0.035, 10, 24), steel(0.2), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  bal.add(M(rbox(0.5, 0.36, 0.3, 0.06), brass(0.15), { at: [0, PY, 0] })); // pivot housing
  // the dial: an arc with ticks behind the pointer
  const dialT = canvasTex(512, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = '#f6efe0'; c.lineWidth = 10; c.beginPath(); c.arc(256, 250, 210, Math.PI * 1.18, Math.PI * 1.82); c.stroke();
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.18 + (0.64 * i) / 10); c.lineWidth = i === 5 ? 10 : 5; c.beginPath(); c.moveTo(256 + Math.cos(a) * 175, 250 + Math.sin(a) * 175); c.lineTo(256 + Math.cos(a) * 210, 250 + Math.sin(a) * 210); c.stroke(); }
  });
  bal.add(M(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({ map: dialT, transparent: true, color: new THREE.Color('#ffffff').multiplyScalar(1.4) }), { at: [0, PY - 1.05, 0.16], cast: false }));
  const pointer = new THREE.Group();
  pointer.position.set(0, PY, 0.2);
  pointer.add(M(rbox(0.05, 1.2, 0.03, 0.01), glow('#ff6a3c', 2.2), { at: [0, -0.6, 0], cast: false }), M(cyl(0.07, 0.06, 16), brass(0.15), { rot: [Math.PI / 2, 0, 0] }));
  bal.add(pointer);
  const beam = new THREE.Group();
  beam.position.y = PY;
  bal.add(beam);
  beam.add(M(rbox(ARM * 2 + 0.3, 0.16, 0.16, 0.05), brass(0.16)));
  for (const s of [-1, 1]) beam.add(M(new THREE.SphereGeometry(0.14, 16, 12), steel(0.18), { at: [s * (ARM + 0.15), 0, 0] }), M(cyl(0.05, 0.3, 10), steel(0.2), { at: [s * ARM, -0.1, 0] }));
  // two pans on chains: they hang straight down from the beam's ends
  const pan = () => {
    const p = new THREE.Group();
    p.add(M(lathe([[0.001, -0.06], [0.72, -0.06], [0.8, 0.04], [0.78, 0.07], [0.7, 0.0], [0.001, 0.0]], 40), brass(0.18)));
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5, x = Math.cos(a) * 0.72, z = Math.sin(a) * 0.72; const len = Math.hypot(x, CH, z); const ch = M(cyl(0.015, len, 6), steel(0.2)); ch.position.set(x / 2, CH / 2, z / 2); ch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-x, CH, -z).normalize()); p.add(ch); }
    p.add(M(new THREE.TorusGeometry(0.08, 0.02, 8, 16), steel(0.2), { at: [0, CH, 0] }));
    return p;
  };
  const panL = pan(), panR = pan();
  bal.add(panL, panR);
  // the purchase: a boxed vacuum (solid, then its ghost)
  const solid = vacuumBox({ seed: 5, w: 0.6, h: 1.1, d: 0.46 });
  solid.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.transparent = true; }); });
  const ghost = vacuumBox({ seed: 5, w: 0.6, h: 1.1, d: 0.46 });
  const gmat = xrayMat('#59d8ff', { gain: 1.0, fill: 0.04 });
  ghost.traverse((o) => { if (o.isMesh) { o.material = gmat; o.castShadow = false; } });
  panL.add(solid, ghost);
  // the offer: two big tickets on a stand, a model jet above them, then a claim form
  const tix = ticketPair({ s: 2.4 });
  tix.position.set(-0.1, 0.6, 0.1);
  tix.rotation.set(-0.25, 0, 0);
  const stand = G(M(cyl(0.05, 0.5, 10), brass(0.2), { at: [0, 0.25, -0.1] }));
  const jet = airliner();
  jet.scale.setScalar(0.035);
  jet.position.set(0.15, 1.3, -0.2);
  jet.rotation.set(0, -0.5, 0.18);
  const jstand = M(cyl(0.025, 0.9, 8), steel(0.2), { at: [0.15, 0.45, -0.2] });
  panR.add(tix, stand, jet, jstand);
  const form = M(new THREE.PlaneGeometry(0.6, 0.84), new THREE.MeshStandardMaterial({ map: formTex(), roughness: 0.5, side: THREE.DoubleSide }), { cast: false });
  panR.add(form);
  const FORM_T = W.finish - 0.25;
  const fms = [solid, ghost];
  timed.push((t) => {
    const th = tilt(t);
    beam.rotation.z = th;
    pointer.rotation.z = th * 1.6;
    const c = Math.cos(th), s = Math.sin(th);
    panL.position.set(-ARM * c, PY - ARM * s - CH - 0.1, 0);
    panR.position.set(ARM * c, PY + ARM * s - CH - 0.1, 0);
    for (const p of [panL, panR]) p.rotation.z = 0.01 * Math.sin(t * 2.1 + p.position.x);
    // the ghost comes up as the box fades on "no use"
    const k = smooth(seg(t, W.noUse - 0.05, W.noUse + 0.45));
    solid.visible = k < 0.999;
    solid.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.opacity = 1 - k; m.depthWrite = k < 0.5; }); });
    ghost.visible = k > 0.001;
    gmat.uniforms.uOpacity.value = k;
    // the form drops onto the offer pan
    const f = seg(t, FORM_T, FORM_T + 0.45);
    form.visible = t > FORM_T;
    form.position.set(0.25 - 0.2 * (1 - f), 0.07 + 2.2 * (1 - f) * (1 - f) + 0.02, 0.3);
    form.rotation.set(-Math.PI / 2 + 0.25 * (1 - f) * Math.sin(t * 9), 0.3 + 0.8 * (1 - f), 0);
  });
  // labels' anchors follow the pans
  const panAt = (p, dy) => (t) => { const th = tilt(t), x = p === 'L' ? -ARM * Math.cos(th) : ARM * Math.cos(th), y = PY + (p === 'L' ? -1 : 1) * ARM * Math.sin(th) - CH - 0.1 + dy; return [x, y, 0.3]; };
  const stars = glint([{ at: [ARM + 0.15, PY + 0.05, 0.15], size: 0.6, t0: W.worth + 0.3 }, { at: [0, PY + 0.2, 0.2], size: 0.5, t0: W.here }, { at: (t) => panAt('R', 0.1)(t), size: 0.7, t0: W.claim }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    { name: 'reveal: the offer outweighs the purchase', from: CUT.s8, to: CUT.s9, in: 'flash', mood: STAGE, shadow: 14,
      T: [CUT.s8, W.offered, W.worth + 0.4, W.purchase, W.reason, W.claim, W.noUse + 0.3, CUT.s9],
      pos: [[-0.6, 3.3, 14.5], [1.5, 2.5, 6.8], [0.2, 2.9, 12.8], [-1.5, 2.4, 6.4], [0.1, 2.8, 9.6], [1.5, 2.4, 6.2], [-0.6, 2.7, 11.6], [0.0, 3.0, 13.6]],
      look: [[0, 1.9, 0], [1.6, 1.5, 0], [0, 1.8, 0], [-1.6, 1.5, 0], [0.2, 1.6, 0], [1.6, 1.25, 0], [-0.4, 1.7, 0], [0, 1.8, 0]],
      fov: [34, 32, 34, 32, 33, 32, 34, 34], focus: [14.5, 6.9, 12.8, 6.5, 9.6, 6.3, 11.6, 13.6], K: 45, band: 0.06 },
  ];
  const labels = [
    ['THE OFFER', { at: panAt('R', 1.85), from: W.offered, to: W.purchase - 0.1, size: 0.05, icon: 'tick' }],
    ['WORTH MORE', { at: [0, PY + 0.75, 0.3], from: W.worth + 0.1, to: W.reason, size: 0.055, rim: '#ffb35a', icon: 'tri' }],
    ['THE PURCHASE', { at: panAt('L', 1.55), from: W.purchase, to: W.noUse - 0.1, size: 0.05 }],
    ['FINISH THE CLAIM', { at: panAt('R', 1.5), from: W.claim, to: W.noUse - 0.2, size: 0.05, icon: 'tick' }],
    ['NO USE', { at: panAt('L', 1.6), from: W.noUse + 0.1, to: CUT.s9 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, shots, labels,
    update(t) { for (const f of timed) f(t); },
  };
}
