// 047 place: THE REVEAL. A toy diorama of the trick: a big wooden duck on its wire stake on a mud slab, a mud bank
// behind it, a glowing sun straight overhead with light arrows falling from it, and a glossy eye on a brass stand in
// front. One visit (CUT.s8):
//   "Sunlight comes from above"        the arrows fall from the sun onto the duck's back
//   "bright on top, shadowed under"    the plain brown duck really is lit that way (the scene's own sun, nearly overhead)
//   "how your eye spots a solid thing" the camera eases back to show the eye in front, sight lines to the duck's edges
//   "dark on top, white below"         a big dark brush strokes the back, a white one the belly: the countershading
//   "cancelled the shadow ... flat"    the duck goes flat, one even tone, the same as the mud bank behind: it melts away
// Depth plan: the eye low and near, the duck in the middle, the bank behind, the sun above (stacked in the tall frame).
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { pebbles, tufts } from '@kit/toy/parts.js';
import {
  M, G, at, rbox, cyl, F, paint, matte, mapped, brass, steel, glow, glass, canvasTex, rng, TAU, seg, sm, lerp,
  makeDecoy, mudTex, brush,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const NOON = {
  ...MOOD.DAY, sunDir: dir(12, 80), sun: '#fff2d8', sunI: 3.0, envI: 0.5, top: '#6f98c8', hor: '#d6e2ea', gnd: '#3a3028',
  haze: '#c8d4dc', hazeD: 0.006, glow: 0.8, disc: 0, charTint: '#fffaf0', bloom: 0.55, exposure: 1.0, sat: 1.12,
};
const BANK = '#6a5546'; // the mud bank and the flat duck share this one unlit colour
const L = 2.0, STAKE = 0.42;
const SUN = [0, 7.2, -0.6];

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // the mud slab and the bank behind
  const mt = mudTex(9, { repeat: [5, 3] });
  g.add(M(new THREE.CylinderGeometry(6, 6.2, 0.4, 64), new THREE.MeshPhysicalMaterial({ map: mt, roughness: 0.55, clearcoat: 0.3 }), { at: [0, -0.2, 0.5] }));
  g.add(M(rbox(12.6, 0.12, 12.6, 0.05), F.wood('#5a3a24', 3), { at: [0, -0.46, 0.5] }));
  const bankTex = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = BANK; c.fillRect(0, 0, w, h);
    const r = rng(4); for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '90,70,56' : '120,100,84'},0.18)`; c.beginPath(); c.ellipse(r() * w, r() * h, 10 + r() * 30, 4 + r() * 10, 0, 0, TAU); c.fill(); }
  });
  const bank = M(new THREE.CylinderGeometry(5.0, 5.0, 5.2, 64, 1, true, -1.05, 2.1), new THREE.MeshBasicMaterial({ map: bankTex, side: THREE.BackSide, fog: false }), { at: [0, 2.6, 2.6], rot: [0, Math.PI, 0], cast: false, receive: false });
  g.add(bank);
  g.add(pebbles([-4, -2.4, 4, -1.6], 260, 3, ['#5a4a3e', '#6a5a4c', '#4a3e34']), tufts([-4.5, -2.5, 4.5, -2.0], 260, 4, null, ['#6a7a4a', '#5f6e40', '#7d8a54']));
  g.add(pebbles([-4, 1.5, 4, 5], 300, 5, ['#5a4a3e', '#6a5a4c', '#4a3e34']));

  // the duck
  const duck = makeDecoy({ L, stake: STAKE, flatColor: BANK });
  at(duck, 0, 0, 0, -Math.PI / 2); // beak toward -x, side-on to the camera
  duck.traverse((o) => { if (o.isMesh) o.castShadow = false; }); // (no cast shadow on the slab: when it goes flat, nothing of it may stay; its own top-and-belly shading is from the light, not a shadow map)
  g.add(duck);
  const BACKY = STAKE + 0.38 * L * 0.5 + 0.19 * L; // the top of its back
  const P0 = W.dark2 - 0.12, P1 = W.white2 - 0.1, F0 = W.cancelled, F1 = W.mud2 + 0.15;
  timed.push((t) => {
    duck.userData.setPaint(sm(seg(t, P0, P0 + 0.55)), sm(seg(t, P1, P1 + 0.55)));
    duck.userData.setFlat(0.55 * sm(seg(t, F0, W.flat)) + 0.45 * sm(seg(t, W.flat + 0.1, F1)));
  });

  // the sun overhead and its light arrows
  const sun = G(M(new THREE.SphereGeometry(0.75, 32, 20), glow('#ffe39a', 3.2), { cast: false }), M(new THREE.SphereGeometry(1.05, 32, 20), new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0.25, depthWrite: false, fog: false }), { cast: false }));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; sun.add(M(new THREE.ConeGeometry(0.12, 0.55, 8), glow('#ffd76a', 2.2), { at: [Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0], rot: [0, 0, a - Math.PI / 2], cast: false })); }
  at(sun, ...SUN);
  sun.userData.floats = true;
  g.add(sun);
  const arrows = [];
  for (const [x, z] of [[-0.8, 0.1], [0, 0.25], [0.8, 0.1], [-0.4, -0.25], [0.45, -0.3]]) {
    const a = G(M(cyl(0.045, 1.1, 10), glow('#ffe7a8', 2.0), { at: [0, 0.55, 0], cast: false }), M(new THREE.ConeGeometry(0.12, 0.3, 12).rotateX(Math.PI), glow('#ffe7a8', 2.0), { at: [0, -0.15, 0], cast: false }));
    a.userData.floats = true;
    g.add(a);
    arrows.push({ a, x, z, k: arrows.length });
  }
  timed.push((t) => {
    for (const { a, x, z, k } of arrows) {
      // each arrow falls from under the sun to just above the back, again and again (from "sunlight"), shrinking as it lands
      const on = sm(seg(t, W.sunlight - 0.3, W.sunlight + 0.2));
      const u = ((t * 0.55 + k * 0.23) % 1 + 1) % 1, top = SUN[1] - 1.4, bot = BACKY + 0.45;
      a.position.set(x, lerp(top, bot, u), z);
      const s = on * Math.min(1, (1 - u) * 6) * Math.min(1, u * 8);
      a.scale.setScalar(Math.max(0.001, s));
      a.visible = s > 0.01;
    }
  });

  // the eye on its stand, low in front, and its sight lines to the duck's top and belly edges
  const eye = new THREE.Group();
  eye.add(M(new THREE.SphereGeometry(0.26, 32, 24), paint('#f6f3ee', { roughness: 0.35, clearcoatRoughness: 0.3 })));
  eye.add(M(new THREE.CircleGeometry(0.13, 32), paint('#2f7ab0'), { at: [0, 0, 0.259], cast: false }), M(new THREE.CircleGeometry(0.065, 24), paint('#141016'), { at: [0, 0, 0.262], cast: false }), M(new THREE.CircleGeometry(0.025, 12), glow('#ffffff', 1.4), { at: [0.05, 0.05, 0.264], cast: false }));
  for (const s of [-1, 1]) eye.add(M(new THREE.TorusGeometry(0.255, 0.03, 8, 32, Math.PI * 0.8), paint('#e9b8a0'), { rot: [0, 0, s > 0 ? Math.PI * 0.1 : Math.PI * 1.1], at: [0, 0, 0.04], scale: [1, 1, 0.6] }));
  const EYE = [-0.75, 0.42, 2.7];
  eye.position.set(...EYE);
  eye.lookAt(new THREE.Vector3(0.6, 0.9, 6.5)); // turned between us and the duck, so its iris shows
  eye.scale.setScalar(0.8);
  const stand = G(M(cyl(0.18, 0.04, 24), brass(0.25), { at: [0, 0.02, 0] }), M(cyl(0.022, 0.2, 10), brass(0.2), { at: [0, 0.12, 0] }), M(new THREE.TorusGeometry(0.14, 0.02, 8, 24, Math.PI), brass(0.2), { at: [0, 0.3, 0], rot: [0, 0, Math.PI] }));
  at(stand, EYE[0], 0, EYE[2]);
  g.add(eye, stand);
  const sight = [[-0.2, BACKY + 0.02, 0.3], [-0.2, STAKE + 0.03, 0.3]].map((p) => {
    const from = new THREE.Vector3(...EYE), to = new THREE.Vector3(...p), len = from.distanceTo(to);
    const line = M(cyl(0.012, 1, 8).translate(0, 0.5, 0), glow('#7fd4ff', 2.2), { cast: false });
    line.position.copy(from);
    line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
    line.userData.floats = true;
    g.add(line);
    return { line, len };
  });
  timed.push((t) => {
    const k = sm(seg(t, W.spots - 0.1, W.solid)) * (1 - sm(seg(t, W.thayers, W.paint + 0.2)));
    for (const { line, len } of sight) { line.scale.set(1, Math.max(0.001, k * len), 1); line.visible = k > 0.01; }
  });

  // the two big brushes: dark along the back, then white under the belly
  const dark = brush(0.26, '#4a3626'), white = brush(0.26, '#f4f1ea');
  for (const b of [dark, white]) { b.scale.setScalar(6.5); b.userData.floats = true; g.add(b); }
  timed.push((t) => {
    // dark: down from above onto the tail end of the back, along to the neck, then up and away
    const d = seg(t, P0 - 0.35, P0 + 0.8), dIn = sm(seg(t, P0 - 0.35, P0)), dOut = sm(seg(t, P0 + 0.55, P0 + 0.8));
    dark.visible = d > 0 && d < 1;
    const dx = lerp(0.75, -0.55, sm(seg(t, P0, P0 + 0.55)));
    dark.position.set(dx + 0.42, BACKY + 0.02 + 1.54 + (1 - dIn) * 2.2 + dOut * 2.2, 0.15 - 0.56); // (the group's origin is the handle end: the tip lands on the back)
    dark.rotation.set(Math.PI - 0.35, 0, 0.25);
    // white: in from the front, low, under the belly, along, and back out
    const w = seg(t, P1 - 0.35, P1 + 0.8), wIn = sm(seg(t, P1 - 0.35, P1)), wOut = sm(seg(t, P1 + 0.55, P1 + 0.8));
    white.visible = w > 0 && w < 1;
    const wx = lerp(0.7, -0.5, sm(seg(t, P1, P1 + 0.55)));
    white.position.set(wx + 1.69 + (1 - wIn) * 2.4 + wOut * 2.4, STAKE + 0.03, 0.2); // (origin = handle end; the tip runs under the belly)
    white.rotation.set(0, 0, Math.PI / 2 - 0.04); // the tip toward -x, along under the belly
  });

  const shots = [
    { name: 'reveal: sunlight from above, the shading, the paint that cancels it', from: CUT.s8, to: CUT.back, in: 'cut', mood: NOON, shadow: 9, pace: 'push',
      T: [CUT.s8, W.above, W.round, W.underneath2, W.eye, W.solid, W.thayers + 0.3, W.white2, W.flat, W.mud2, CUT.back],
      pos: [[0.5, 2.7, 10.6], [0.45, 2.5, 9.6], [0.35, 1.15, 6.2], [0.3, 0.95, 5.3], [0.22, 1.55, 7.6], [0.2, 1.58, 7.9], [0.3, 1.05, 5.9], [0.3, 0.98, 5.7], [0.28, 0.95, 5.6], [0.27, 0.94, 5.5], [0.26, 0.94, 5.45]],
      look: [[0, 3.8, -0.4], [0, 3.3, -0.4], [0, 0.95, 0], [0, 0.85, 0], [0, 0.75, 0.6], [0, 0.75, 0.6], [0, 0.9, 0], [0, 0.88, 0], [0, 0.88, 0], [0, 0.88, 0], [0, 0.88, 0]],
      fov: [46, 44, 34, 33, 40, 40, 36, 40, 42, 43, 43], focus: [10.4, 9.4, 6.2, 5.3, 7.0, 7.3, 5.9, 5.7, 5.6, 5.5, 5.45], K: 40, band: 0.05 },
  ];
  const labels = [
    ['SUNLIGHT', { at: [SUN[0] + 1.8, SUN[1] - 0.2, SUN[2]], from: W.sunlight - 0.05, to: W.round - 0.2, size: 0.06, rim: '#f6c35a' }],
    ['BRIGHT TOP', { at: [0.2, BACKY + 0.55, 0.3], from: W.bright - 0.05, to: W.shading - 0.1, size: 0.05, rim: '#f6c35a' }],
    ['SHADOW BELOW', { at: [0.2, STAKE - 0.18, 0.4], from: W.shadowed - 0.05, to: W.shading - 0.1, size: 0.05, rim: '#7fc4f0' }],
    ['= SOLID SHAPE', { at: [0, BACKY + 0.6, 0.3], from: W.solid - 0.05, to: W.thayers + 0.4, size: 0.052, icon: 'tick', rim: '#49d67c' }],
    ['DARK PAINT', { at: [0.1, BACKY + 0.55, 0.3], from: W.dark2 - 0.05, to: W.cancelled - 0.1, size: 0.05 }],
    ['WHITE PAINT', { at: [0.1, STAKE - 0.18, 0.4], from: W.white2 - 0.05, to: W.cancelled - 0.1, size: 0.05, rim: '#f6f3ec' }],
    ['SHADOW CANCELLED', { at: [0, BACKY + 0.6, 0.3], from: W.cancelled - 0.05, to: W.flat - 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['FLAT = NO DUCK', { at: [0, BACKY + 0.6, 0.3], from: W.flat - 0.05, to: CUT.back - 0.05, size: 0.055, rim: '#f6c35a' }],
  ];
  return {
    g, shots, labels,
    update(t) { for (const f of timed) f(t); },
  };
}
