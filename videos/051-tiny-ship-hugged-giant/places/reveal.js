// 051 place: THE REVEAL, on a cool blue stage. Both hulls cut straight across, side by side on a sea that is cut too
// (the water's section glows under the cut). The cut plane is x = 0; the hulls run back toward -x; the camera looks at
// the cut from +x. The Gamo (right of frame, z < 0) is tall: her deck and her gun stand high; her +z side faces Speedy.
// Speedy (left, z > 0) is low. The words are on the props: TALL and LOW painted on the cut faces, STOP on the Gamo's
// gun-carriage (the wedge that stops it tilting further), BLOCK chalked on the block under Speedy's gun. One flight,
// CUT.reveal..massed, the longest in the video:
//   "Here's the trick. The Gamo was tall, and her guns sat high in her side": on the Gamo, her gun high up
//   "They could only tilt down so far": the gun tilts down to its stop; its red aim line runs down and hits Speedy's
//      side, 13 m off (a puff of splinters)
//   "Up close, they fired right over Speedy's low deck": Speedy slides in to a metre off; the line now passes over her
//      deck; a ball flies along it over the head of her gunner, who ducks and grins
//   "But Speedy's little guns, propped on blocks, fired up through the Gamo's side": her gun, its front on a block,
//      fires; its blue line runs up into the Gamo's side (a puff of splinters)
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, glow, canvasTex } from '@kit/toy/mat.js';
import { M, rbox, cyl, plankTex, signTex } from '@kit/toy/parts.js';
import { puffs } from '@kit/toy/fx.js';
import { makeSea } from '@kit/toy/water.js';
import { makeCast, makeStickman } from '@kit/actor';
import { carriageGun, cask, shotRack, squareSail, grating, shot, SPAR } from '../ships.js';
import { SPANISH, TAR, REVEAL, sunAt, smooth } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LIGHT = sunAt(REVEAL, 70, 40); // a clean side light from the cut side
const SLAB = 14;

// a hull's cross-section, extruded back from the cut (x = 0) to x = -SLAB: a U of planking `th` thick
function hullSlab({ half, keel, deck, th = 0.24, side = '#1f2028', cut = '#e2be8a' }) {
  const s = new THREE.Shape(), N = 18;
  const outer = [], inner = [];
  for (let i = 0; i <= N; i++) {
    const v = i / N, y = deck + (keel - deck) * v, x = half * Math.pow(Math.max(0, 1 - Math.pow(v, 2.4)), 0.45);
    outer.push([x, y]);
    const yi = deck + (keel + th - deck) * v, xi = Math.max(0, (half - th) * Math.pow(Math.max(0, 1 - Math.pow(v, 2.4)), 0.45));
    inner.push([xi, yi]);
  }
  const ring = [...outer.map(([x, y]) => [-x, y]), ...outer.slice().reverse().map(([x, y]) => [x, y])];
  const ringIn = [...inner.map(([x, y]) => [-x, y]), ...inner.slice().reverse().map(([x, y]) => [x, y])];
  s.moveTo(...ring[0]);
  for (const p of ring.slice(1)) s.lineTo(...p);
  for (const p of ringIn.slice().reverse()) s.lineTo(...p);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: SLAB, bevelEnabled: false, curveSegments: 4 });
  geo.rotateY(-Math.PI / 2);
  const caps = mapped(plankTex(cut, 7, 6, [0.2, 0.2]), 0.7);
  const m = new THREE.Mesh(geo, [caps, paint(side, { roughness: 0.32 })]);
  m.castShadow = m.receiveShadow = true;
  return m;
}
const block = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
// a word painted on a cut face (a plane facing +x just in front of x = 0)
const word = (text, w, h, at, { bg = '#f6c35a', fg = '#1a1420' } = {}) => { const m = M(new THREE.PlaneGeometry(w, h), mapped(signTex([text], { w: 512, h: Math.round(512 * h / w), bg, fg, border: fg, pad: 0.12 }), 0.6), { at, rot: [0, Math.PI / 2, 0], cast: false }); m.userData.floats = true; return m; }; // (painted on the cut face)

// one ship's section: hull, bands, decks, bulwarks with a port at the cut on the `face` side, cargo below
function section({ half, keel, deck, BH, sill, ptop, face, bands, wood = '#b8956a', seed = 1 }) {
  const g = new THREE.Group();
  g.add(hullSlab({ half, keel, deck }));
  for (const [y0, y1, c] of bands) for (const s of [1, -1]) {
    const hz = (y) => half * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (deck - y) / (deck - keel)), 2.4)), 0.45);
    g.add(block(-SLAB, 0.002, y0, y1, s * hz((y0 + y1) / 2) - 0.01 * s, s * (hz((y0 + y1) / 2) + 0.03), paint(c, { roughness: 0.3 })));
  }
  const deckM = mapped(plankTex(wood, 3 + seed, 10, [SLAB / 3, 1]), 0.68);
  g.add(block(-SLAB, 0, deck - 0.16, deck, -half + 0.2, half - 0.2, deckM));
  const low = keel + (deck - keel) * 0.42;
  const hzL = half * Math.pow(Math.max(0, 1 - Math.pow((deck - low) / (deck - keel), 2.4)), 0.45) - 0.25;
  g.add(block(-SLAB, 0, low - 0.14, low, -hzL, hzL, mapped(plankTex('#9a7a56', 9 + seed, 8, [SLAB / 3, 1]), 0.7)));
  for (let x = -0.6; x > -SLAB; x -= 2.2) g.add(block(x - 0.22, x, deck - 0.4, deck - 0.16, -half + 0.25, half - 0.25, matte('#6a4630', 0.7)));
  g.add(block(-2.6, -2.35, low, deck - 0.16, -0.12, 0.12, matte('#6a4630', 0.7)));
  const inner = matte('#a8402c', 0.6), capM = paint('#1d1c24', { roughness: 0.4 }), outM = paint(bands[bands.length - 1][2], { roughness: 0.3 });
  for (const s of [1, -1]) {
    const z0 = s * (half - 0.22), z1 = s * half;
    const [za, zb] = s > 0 ? [z0, z1] : [z1, z0];
    if (s === face) g.add(block(-SLAB, -1.6, deck, deck + BH, za, zb, outM), block(-1.6, 0, deck, deck + sill, za, zb, outM), block(-1.6, 0, deck + ptop, deck + BH, za, zb, outM));
    else g.add(block(-SLAB, 0, deck, deck + BH, za, zb, outM));
    g.add(block(-SLAB, 0, deck, deck + BH - 0.05, s > 0 ? za - 0.04 : zb, s > 0 ? za : zb + 0.04, inner));
    g.add(block(-SLAB, 0, deck + BH - 0.02, deck + BH + 0.1, za - 0.03, zb + 0.03, capM));
  }
  for (const [x, z, k] of [[-1.4, -0.9, 1], [-1.5, 0.4, 2], [-3.4, -0.3, 3], [-4.6, 0.9, 4]]) { const c = cask(0.9, seed + k); c.position.set(x, low, z * (hzL / 2)); g.add(c); }
  const gr = grating(1.6, 1.2); gr.position.set(-5.0, deck, 0); g.add(gr);
  const rack = shotRack(5); rack.position.set(-2.6, deck, -face * (half - 0.7)); g.add(rack);
  return { g, deck, low };
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // the sea behind the cut; its section under the cut, glowing blue
  const sea = makeSea({ size: 600, color: '#1a86c0', swell: 70, ripple: 14, chop: 0.45, rough: 0.22 });
  sea.mesh.position.set(-300, 0, 0);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const deepTex = canvasTex(4, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fd8f0'); gr.addColorStop(0.25, '#2f9cd0'); gr.addColorStop(1, '#0f2f6a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const waterFace = M(new THREE.PlaneGeometry(600, 16), new THREE.MeshBasicMaterial({ map: deepTex, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, fog: false }), { at: [0.02, -8, 0], rot: [0, Math.PI / 2, 0], cast: false });
  waterFace.renderOrder = 3;
  g.add(waterFace, M(new THREE.PlaneGeometry(600, 0.07), glow('#c8f6ff', 1.8), { at: [0.03, 0.0, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(600, 600), matte('#0f2f6a', 1), { at: [-300, -16, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (let i = 0; i < 14; i++) g.add(M(new THREE.SphereGeometry(0.5 + (i % 3) * 0.3, 10, 6), matte(['#e2c48a', '#c9ad7a', '#3f8a5a'][i % 3], 0.9), { at: [-1.5, -15.6, -24 + i * 3.6], scale: [1.6, 0.6, 1], cast: false }));
  for (const [y, z, k] of [[-5, 8, 1], [-7, -6, 2], [-4.2, 3, 3], [-9, 14, 4]]) { const f = M(new THREE.SphereGeometry(0.22, 10, 8), paint(['#ffc531', '#ff6a3a', '#9ad8f0', '#ffc531'][k - 1]), { at: [-0.6, y, z], scale: [0.6, 0.8, 1.8], cast: false }); f.userData.floats = true; g.add(f); timed.push((t) => { f.position.z = z + Math.sin(t * 0.4 + k) * 1.5; f.position.y = y + 0.2 * Math.sin(t * 1.3 + k); }); }
  // ---- the Gamo: centred at z = -5, her +z side at z = 0 ----
  const GAMO = section({ half: 5, keel: -2.6, deck: 3.6, BH: 1.25, sill: 0.32, ptop: 0.92, face: 1, seed: 4,
    bands: [[-2.6, -0.06, '#8a4430'], [-0.06, 0.25, '#1c1b22'], [2.55, 3.6, '#f0b53a'], [3.6, 4.85, '#f0b53a']] });
  GAMO.g.position.z = -5;
  g.add(GAMO.g);
  g.add(word('TALL', 1.7, 0.62, [0.012, 1.6, -1.6]));
  const GS = 1.1;
  const gGun = carriageGun({ len: 2.2, s: GS, wood: '#7a3a24' });
  gGun.position.set(-0.8, 3.6, -1.75);
  gGun.rotation.y = -Math.PI / 2;
  g.add(gGun);
  // the quoin (the wedge under the breech) pulled right out: the stop, painted red and lettered
  const quoin = M(new THREE.BoxGeometry(0.3, 0.12, 0.5), paint('#d8262e'));
  gGun.userData.inner.add(quoin);
  quoin.position.set(-0.35, 0.68, 0);
  const stopTag = M(new THREE.PlaneGeometry(0.52, 0.22), mapped(signTex(['STOP'], { w: 256, h: 110, bg: '#d8262e', fg: '#fff4dc', border: '#fff4dc', pad: 0.1 }), 0.6), { at: [-0.3, 0.42, -0.362], rot: [0, Math.PI, 0], cast: false });
  gGun.userData.inner.add(stopTag);
  const gMast = M(cyl(0.32, 24, 12, 0.18), matte(SPAR, 0.55), { at: [-4, 3.6 + 12, -5] });
  g.add(gMast, M(rbox(1.6, 0.1, 2.4, 0.03), matte('#6a4630', 0.6), { at: [-4, 3.6 + 13, -5] }));
  { const sl = squareSail(9, 11, 6, -0.6); sl.position.set(-3.6, 25, -5); g.add(sl, M(cyl(0.1, 9.6, 8).rotateX(Math.PI / 2), matte(SPAR, 0.55), { at: [-3.7, 25.05, -5] })); const s2 = squareSail(11, 12.5, 7, -0.7); s2.position.set(-3.6, 18.4, -5); g.add(s2, M(cyl(0.12, 11.6, 8).rotateX(Math.PI / 2), matte(SPAR, 0.55), { at: [-3.7, 18.45, -5] })); }
  // ---- Speedy: low; she slides in from 13 m off to 1 m off on "Up close" ----
  const SPD = section({ half: 3.1, keel: -1.7, deck: 1.45, BH: 0.95, sill: 0.34, ptop: 0.8, face: -1, seed: 1, wood: '#d4b07a',
    bands: [[-1.7, -0.06, '#8a4a30'], [-0.06, 0.2, '#1c1b22'], [1.0, 1.45, '#e9b24a'], [1.45, 2.4, '#e9b24a']] });
  const spd = new THREE.Group();
  spd.add(SPD.g);
  g.add(spd);
  spd.add(word('LOW', 1.3, 0.5, [0.012, 0.55, 0.9]));
  const SS = 0.85;
  const sGun = carriageGun({ len: 1.6, s: SS, block: true });
  sGun.position.set(-0.8, 1.45, -3.1 + 1.15);
  sGun.rotation.y = Math.PI / 2; // points -z, at the Gamo
  spd.add(sGun);
  const blockTag = M(new THREE.PlaneGeometry(0.3, 0.17), mapped(signTex(['BLOCK'], { w: 256, h: 140, bg: '#9a6a3c', fg: '#fbf6ea', border: null, pad: 0.08 }), 0.7), { at: [0.48, 0.11, 0.478], cast: false });
  sGun.add(blockTag);
  const bigTag = M(new THREE.PlaneGeometry(0.75, 0.3), mapped(signTex(['BLOCK'], { w: 512, h: 205, bg: '#fff4dc', fg: '#7a3a24', border: '#7a3a24', pad: 0.1 }), 0.6), { at: [-0.05, 1.45 + 0.42, -1.55], rot: [0, Math.PI / 2, 0], cast: false });
  bigTag.userData.floats = true; // (a paper tag tied to the block)
  spd.add(bigTag);
  spd.add(M(cyl(0.24, 15, 12, 0.12), matte(SPAR, 0.55), { at: [-4, 1.45 + 7.5, 0] }));
  for (const [y, w0, w1, h] of [[9.4, 8.2, 9.6, 3.2], [12.8, 6.0, 8.0, 3.2]]) {
    spd.add(M(cyl(0.08, w0 + 0.4, 8).rotateX(Math.PI / 2), matte(SPAR, 0.55), { at: [-3.7, y, 0] }));
    const sl = squareSail(w0, w1, h, -0.5);
    sl.position.set(-3.6, y - 0.05, 0);
    spd.add(sl);
  }
  // a gun crew on each: a Spanish gunner at the Gamo's gun, one of Speedy's hands by hers
  const gc = makeCast(g, { ground: (x, z) => (Math.abs(z + 5) < 4.6 && x < -0.1 ? 3.6 : -Infinity) });
  const gunner = gc.add('gunner', makeStickman(SPANISH(0)), { at: [-1.75, 3.6, -2.75], yaw: 0.45, face: 'stern' });
  gunner.at(-10).lookAt([-0.6, 4.0, 2], { dur: 0.1 });
  gunner.at(W.tilt - 0.2).reach([-1.52, 3.6 + 1.0, -2.42], { hand: 'R', hold: 1.0 }).face('angry');
  gunner.at(W.fired2 - 0.05).face('smug');
  gunner.at(W.over2).lookAt([-0.6, 3.2, 8], { dur: 0.6 }).face('shock');
  gunner.at(W.through + 0.05).flinch().face('shock');
  const sc = makeCast(spd, { ground: (x, z) => (Math.abs(z) < 2.8 && x < -0.1 ? 1.45 : -Infinity) });
  const hand = sc.add('hand', makeStickman(TAR(1)), { at: [-1.15, 1.45, -0.55], yaw: 1.95, face: 'calm' });
  hand.at(-10).lookAt([-0.6, 3.4, -6], { dur: 0.1 });
  hand.at(W.fired2 + 0.05).coverEars(0.7, { face: 'shock' });
  hand.at(W.over2 + 0.1).lookAt([-0.6, 4.6, 1.0], { dur: 0.4 }).face('wide');
  hand.at(W.low).lookAt([2.0, 2.6, 0.5], { dur: 0.5 }).face('happy');
  hand.at(W.propped - 0.25).point([-0.4, 1.6, -1.8], { hand: 'L', hold: 2.6 }).face('smug');
  const GAP_FAR = 13, GAP_NEAR = 1.0;
  const SLIDE = [W.up - 0.05, W.up + 0.75];
  const gap = (t) => GAP_FAR + (GAP_NEAR - GAP_FAR) * smooth((t - SLIDE[0]) / (SLIDE[1] - SLIDE[0]));
  const mark = (gun, len) => { const a = new THREE.Object3D(), b = new THREE.Object3D(); a.position.set(len, 0, 0); b.position.set(len + 1, 0, 0); gun.userData.barrel.add(a, b); return [a, b]; };
  const gM = mark(gGun, 2.2), sM = mark(sGun, 1.6);
  const beam = (color) => {
    const grp = new THREE.Group();
    grp.add(M(cyl(0.05, 1, 8).translate(0, 0.5, 0), glow(color, 3.4), { cast: false }), M(cyl(0.16, 1, 10).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, depthWrite: false, fog: false }), { cast: false }));
    grp.userData.floats = true;
    g.add(grp);
    return grp;
  };
  const gBeam = beam('#ff4a3a'), sBeam = beam('#4ae0ff');
  const ball = shot(0.13, true); ball.userData.floats = true; g.add(ball);
  const hitFx = puffs();
  g.add(hitFx.g);
  const TILT = [W.tilt - 0.05, W.far - 0.1];
  const GBEAM = [W.down + 0.05, W.far - 0.02];
  const SBEAM = [W.fired3 + 0.02, W.through];
  const BALL = [W.fired2 + 0.02, W.over2 + 0.35];
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
  const gLine = (t) => {
    g.updateMatrixWorld(true);
    gM[0].getWorldPosition(_a); gM[1].getWorldPosition(_b);
    g.worldToLocal(_a); g.worldToLocal(_b);
    _d.subVectors(_b, _a).normalize();
    const zSide = gap(t), yAt = _a.y + ((zSide - _a.z) / _d.z) * _d.y;
    const hits = yAt < 2.35;
    const len = hits ? (zSide - _a.z) / _d.z : (zSide + 6.2 + 5 - _a.z) / _d.z;
    return { from: _a.clone(), dir: _d.clone(), len, hits };
  };
  hitFx.burst(W.far, [-0.4, 2.1, GAP_FAR + 0.05], { count: 10, size: 0.8, color: '#e2be8a', life: 1.2, spread: 1.0, opacity: 0.85, seed: 3, flash: 0.9, flashColor: '#ff8a5a' });
  hitFx.burst(W.fired2, [-0.6, 4.3, 0.9], { count: 7, size: 0.8, color: ['#ffffff', '#d6dde6'], life: 1.2, spread: 0.8, opacity: 0.8, seed: 4, flash: 0.7 });
  hitFx.burst(W.fired3, [-0.6, 2.1, GAP_NEAR + 3.1 - 2.6], { count: 7, size: 0.6, color: ['#ffffff', '#d6dde6'], life: 1.1, spread: 0.6, opacity: 0.8, seed: 6, flash: 0.6 });
  hitFx.burst(W.through + 0.02, [-0.4, 2.55, 0.05], { count: 9, size: 0.55, color: '#e2be8a', life: 1.2, spread: 0.8, opacity: 0.85, seed: 5, flash: 0.5 });
  const place = (grp, from, dir, len) => { grp.position.copy(from); grp.quaternion.setFromUnitVectors(_Y, dir); grp.scale.set(1, Math.max(0.001, len), 1); };

  const shots = [
    // THE REVEAL: one long push. Wide on the tall Gamo and her high gun; across to Speedy far off as the line hits her;
    // Speedy slides in and the camera pushes after her, ending on her propped gun firing up into the Gamo's side
    { name: 'reveal: tall, high guns, the stop; close, over the low deck; propped on blocks, up through her side', from: CUT.reveal, to: CUT.massed, in: 'dissolve', mood: LIGHT, shadow: 40, pace: 'push',
      T: [CUT.reveal, W.tall, W.high, W.far, W.close, W.deck, W.blocks, W.side3, CUT.massed],
      pos: [[30, 5.4, -3.4], [29.5, 5.4, -3.0], [30.5, 5.6, -1.2], [36, 5.9, 5.6], [33, 5.6, 4.6], [27, 5.0, 3.4], [20, 4.2, 2.4], [16.2, 3.7, 1.8], [15.8, 3.65, 1.75]],
      look: [[-1, 4.6, -3.6], [-1, 4.6, -3.0], [-1, 4.5, -1.2], [-1, 3.9, 5.6], [-1, 3.7, 4.4], [-1, 3.4, 3.0], [-1, 2.9, 2.0], [-1, 2.85, 1.4], [-1, 2.85, 1.35]],
      fov: [44, 44, 44, 44, 43, 42, 41, 40, 40], focus: [31, 30.5, 31.5, 37, 34, 28, 21, 17.3, 16.9], K: [12, 12, 12, 12, 15, 20, 28, 34, 34], band: 0.02 },
  ];

  return {
    g, cast: gc, casts: [gc, sc], shots,
    update(t) {
      spd.position.z = gap(t) + 3.1;
      const k = smooth((t - TILT[0]) / (TILT[1] - TILT[0])), bump = t > TILT[1] ? 0.02 * Math.sin((t - TILT[1]) * 30) * Math.exp(-(t - TILT[1]) * 10) : 0;
      gGun.userData.elev(-0.16 * k + bump);
      quoin.position.x = -0.35 - 0.3 * k;
      const L = gLine(t);
      gBeam.visible = t >= GBEAM[0];
      place(gBeam, L.from, L.dir, L.len * smooth((t - GBEAM[0]) / (GBEAM[1] - GBEAM[0])));
      // the ball along the red line, over Speedy's deck
      const bk = (t - BALL[0]) / (BALL[1] - BALL[0]);
      ball.visible = bk > 0 && bk < 1;
      if (ball.visible) ball.position.copy(L.from).addScaledVector(L.dir, bk * L.len);
      g.updateMatrixWorld(true);
      sM[0].getWorldPosition(_a); sM[1].getWorldPosition(_b);
      g.worldToLocal(_a); g.worldToLocal(_b);
      _d.subVectors(_b, _a).normalize();
      const sLen = Math.max(0.01, (0.0 - _a.z) / _d.z + 0.5);
      sBeam.visible = t >= SBEAM[0];
      place(sBeam, _a, _d, sLen * smooth((t - SBEAM[0]) / (SBEAM[1] - SBEAM[0])));
      for (const f of timed) f(t);
      hitFx.update(t);
      gc.update(t); sc.update(t);
    },
  };
}
