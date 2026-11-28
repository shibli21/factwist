// 015 place: the REVEAL. A dark stage with the tower as a glowing x-ray model on a plinth (its hidden chevrons in gold)
// and, beside it, one of its joints at full size on a stand, with a welder. One visit (s8, 43.72-53.70), one flight:
//   "Here is the flaw. Wind on a corner pushes two walls at once." Red wind arrows fly at the model's corner and split
//   onto its two walls, which light up
//   "By his sums, that pulled one hundred and sixty percent harder on the bolts." Over to the big joint: it strains,
//   its splice opens, the bolts glow red
//   "So steel plates were welded over more than two hundred joints." A thick plate drops onto the joint and the welder
//   seals it in sparks; back to the model, where the joints light up one after another
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xray } from '@kit/toy/labels.js';
import { sparks, smoke } from '@kit/toy/fx.js';
import { makeStickman, makeCast, back } from '@kit/actor';
import { makeTower, makeBraces, makeJoint, T } from '../tower.js';
import { torch } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;

const STAGE = {
  sunDir: dir(30, 50), sun: '#dfe8ff', sunI: 3.0,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.014, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.0, sat: 1.08,
};
const S = 0.03; // the model's scale: 6.5 m tall
const PL = 1.0; // plinth height
const JT = [3.6, 1.45, 3.8]; // the big joint (on the camera's line, between the lens and the model: one push passes both)
const T_HIT = W.corner2 + 0.05, T_SPLIT = W.twoWalls - 0.05;
const T_PLATE = W.plates - 0.1, T_WELD = W.welded2;
const T_LIGHTS = W.n200 - 0.3; // joints on the model light up from here
export { T_HIT, T_SPLIT, T_PLATE, T_WELD };
export const WELD_SPARKS = [];
for (let t = T_WELD; t < CUT.s9 - 0.3; t += 0.22) WELD_SPARKS.push(+t.toFixed(2));

function arrow(color = '#ff5a4a') {
  const g = new THREE.Group(), m = paint(color, { roughness: 0.2 });
  g.add(M(cyl(0.07, 1.1, 14), m, { at: [0, 0, -0.55], rot: [Math.PI / 2, 0, 0] }), M(new THREE.ConeGeometry(0.2, 0.42, 16), m, { at: [0, 0, 0.2], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.075, 0.12, 14), paint('#f4efe2', { roughness: 0.2 }), { at: [0, 0, -0.9], rot: [Math.PI / 2, 0, 0] }));
  return g; // points along +z
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  const floor = M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [40, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(floor);
  g.add(M(new THREE.PlaneGeometry(80, 40), matte('#0b1024', 1), { at: [0, 20, -12], cast: false }));

  // ---- the plinth and the x-ray tower ----
  const plinth = new THREE.Group();
  plinth.add(M(lathe([[0, 0], [1.9, 0], [1.9, 0.14], [1.7, 0.24], [1.5, PL - 0.05], [1.55, PL], [0, PL]], 48), paint('#22346a', { roughness: 0.2 })));
  plinth.add(M(new THREE.TorusGeometry(1.9, 0.05, 10, 64), brass(0.18), { at: [0, 0.14, 0], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(1.55, 0.04, 10, 64), brass(0.18), { at: [0, PL, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(plinth);
  const model = new THREE.Group();
  model.position.y = PL;
  model.scale.setScalar(S);
  model.rotation.y = 0; // the +x,+z corner faces the camera side
  g.add(model);
  const tower = makeTower({ detail: false, church: true });
  model.add(tower);
  const skin = xray(tower, '#59d8ff', { gain: 0.7, fill: 0.025 });
  const braces = makeBraces({ mat: glow('#ffc35a', 1.5), r: 1.0 });
  model.add(braces.g);
  // the two walls the corner wind pushes (+x and +z faces), as glowing sheets that light up on "two walls"
  const wallMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff7a3a').multiplyScalar(1.6), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const hgt = T.TOP - T.STILT;
  model.add(M(new THREE.PlaneGeometry(2 * T.HALF, hgt), wallMat, { at: [0, T.STILT + hgt / 2, T.HALF + 0.5], cast: false }), M(new THREE.PlaneGeometry(2 * T.HALF, hgt), wallMat, { at: [T.HALF + 0.5, T.STILT + hgt / 2, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  // the joints: little gold beads that light up one after another, ordered bottom to top
  const jts = braces.joints.slice().sort((a, b) => a.y - b.y);
  const beadMat = glow('#ffe39a', 3.2);
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(1.6, 8, 6), beadMat, jts.length);
  beads.count = 0;
  model.add(beads);
  const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
  timed.push((t) => {
    model.rotation.y = 0.08 * Math.sin((t - CUT.s8) * 0.4);
    // walls light on "two walls", fade under the bolts
    wallMat.opacity = 0.32 * ease(seg(t, T_SPLIT, T_SPLIT + 0.3)) * (1 - ease(seg(t, W.pulled, W.n160)));
    skin.uniforms.uGain.value = 0.7 + 0.5 * Math.exp(-Math.max(0, t - T_HIT) * 3) * (t > T_HIT ? 1 : 0);
    const n = Math.floor(jts.length * ease(seg(t, T_LIGHTS, W.joints2 + 0.15)));
    beads.count = n;
    for (let i = 0; i < n; i++) {
      const pop = back(seg(t, T_LIGHTS + (i / jts.length) * (W.joints2 + 0.15 - T_LIGHTS), T_LIGHTS + (i / jts.length) * (W.joints2 + 0.15 - T_LIGHTS) + 0.15));
      _s.setScalar(Math.max(0.01, pop));
      beads.setMatrixAt(i, _m.compose(_p.copy(jts[i]), _q, _s));
    }
    beads.instanceMatrix.needsUpdate = true;
  });

  // ---- the wind: arrows fly at the corner, then split onto the two walls ----
  const CORNER = new THREE.Vector3(T.HALF * S, PL + 110 * S, T.HALF * S); // the corner, mid-height
  const arrows = [arrow(), arrow(), arrow('#ff8a5a')];
  arrows.forEach((a) => { a.scale.setScalar(0.9); a.userData.floats = true; g.add(a); }); // the wind arrows fly
  const diag = new THREE.Vector3(1, 0, 1).normalize();
  timed.push((t) => {
    const on = t >= W.wind - 0.2 && t < W.n160;
    arrows.forEach((a) => { a.visible = on; });
    if (!on) return;
    // in toward the corner along the diagonal, three abreast at different heights
    const k = ease(seg(t, W.wind - 0.2, T_HIT));
    const split = ease(seg(t, T_SPLIT - 0.15, T_SPLIT + 0.35));
    arrows.forEach((a, i) => {
      const dy = (i - 1) * 0.9, dist = lerp(6, 0.55, k);
      const p = CORNER.clone().addScaledVector(diag, dist).add(new THREE.Vector3(0, dy, 0));
      // after the hit: the outer two swing round to press flat on the +x wall and the +z wall; the middle one fades
      const wall = i === 0 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
      const pressAt = CORNER.clone().add(new THREE.Vector3(0, dy, 0)).addScaledVector(i === 0 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(-1, 0, 0), 0.6).addScaledVector(wall, 0.55);
      if (i === 1) { a.position.copy(p); a.scale.setScalar(0.9 * (1 - split)); a.visible = split < 0.98; }
      else a.position.copy(p).lerp(pressAt, split);
      const d = diag.clone().negate().lerp(wall.clone().negate(), i === 1 ? 0 : split).normalize();
      a.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
      a.position.addScaledVector(d, -0.08 * Math.sin(t * 18) * (t > T_HIT ? 1 : 0));
    });
  });

  // ---- the big joint on its stand, and the welder ----
  const stand = G(M(cyl(0.08, JT[1] - 0.25, 12), brass(0.2), { at: [0, (JT[1] - 0.25) / 2, 0] }), M(cyl(0.6, 0.08, 32), paint('#22346a', { roughness: 0.2 }), { at: [0, 0.04, 0] }), M(new THREE.TorusGeometry(0.6, 0.03, 8, 40), brass(0.2), { at: [0, 0.08, 0], rot: [Math.PI / 2, 0, 0] }));
  at(stand, JT[0], 0, JT[2]);
  g.add(stand);
  const joint = makeJoint();
  joint.position.set(...JT);
  joint.rotation.set(0, -0.35, 0.42);
  g.add(joint);
  const J = joint.userData;
  const plateDrop = J.plates.children.slice();
  timed.push((t) => {
    // strain: the splice opens a little and the bolts glow hot as the pull rises
    const pull = ease(seg(t, W.pulled, W.n160 + 0.2)) * (1 - ease(seg(t, T_PLATE - 0.2, T_PLATE + 0.2)));
    J.gap(0.035 * pull + 0.006 * pull * Math.sin(t * 30));
    J.boltMat.emissive = J.boltMat.emissive || new THREE.Color();
    J.boltMat.emissive.set('#ff3a1a');
    J.boltMat.emissiveIntensity = 2.2 * pull;
    // the plates come down onto the flanges on "plates"
    const drop = back(seg(t, T_PLATE, T_PLATE + 0.3));
    J.plates.visible = t >= T_PLATE;
    J.plates.position.y = (1 - drop) * 0.6;
    // the weld beads glow orange while welded, then cool
    for (const m of J.seams) m.emissiveIntensity = t < T_WELD ? 0 : 2.6 * Math.exp(-Math.max(0, t - T_WELD - 0.8) * 1.2);
    void plateDrop;
  });
  const cast = makeCast(g);
  const welder = cast.add('welder', makeStickman({ costume: { kind: 'overalls', denim: '#4a5a6a', shirt: '#c9b98a', kerchief: '#c44140' }, hat: 'welder', hatOpt: { down: true }, gloves: '#c9a26a' }), { at: [JT[0] - 0.55, 0, JT[2] - 0.95], yaw: 0.55, face: 'stern' });
  const tch = torch();
  g.add(tch);
  cast.attach(tch, -10, welder.actor.sockets.handR, { pos: [0, 0, 0.03], rot: [1.4, 0, 0] });
  welder.at(-10).carry({ hand: 'R', carry: [0.4, -0.4, 0.45] });
  welder.at(-10).lookAt(JT);
  welder.at(T_WELD - 0.35).reach([JT[0] - 0.35, JT[1] + 0.2, JT[2] - 0.1], { hand: 'R', hold: CUT.s9 - T_WELD + 0.5, in: 0.3 });
  const sp = sparks();
  g.add(sp.g);
  WELD_SPARKS.forEach((wt, i) => sp.burst(wt, [JT[0] - 0.12 + (i % 3) * 0.08, JT[1] + 0.36, JT[2] - 0.05], { count: 14, speed: 3.0, life: 0.5, streak: 0.04, width: 0.012, gravity: 9, seed: 80 + i }));
  const fume = smoke({ at: [JT[0], JT[1] + 0.45, JT[2]], rate: 6, life: 1.8, rise: 0.45, size: [0.1, 0.6], color: ['#cfd4dc', '#9aa0aa'], opacity: 0.25, seed: 9, from: T_WELD, soft: true });
  g.add(fume.g);
  const arcL = new THREE.PointLight('#ffb070', 0, 5, 2);
  arcL.position.set(JT[0] - 0.1, JT[1] + 0.5, JT[2] + 0.1);
  g.add(arcL);
  timed.push((t) => { sp.update(t); fume.update(t); arcL.intensity = t >= T_WELD ? 5 * (0.6 + 0.4 * Math.abs(Math.sin(t * 37))) : 0; });

  const shots = [{
    // ONE flight: round the x-ray model as the wind hits its corner, over to the big joint for the bolts and the weld,
    // then back up to the model as its joints light up
    name: 'reveal: wind on a corner, 160% on the bolts, plates welded over 200+ joints', from: CUT.s8, to: CUT.s9, in: 'cut', pace: 'push',
    mood: STAGE, shadow: 10, hazeD: 0.014, band: 0.05,
    T: [CUT.s8, W.wind, T_HIT, W.once, W.sums2 + 0.2, W.n160, W.bolts, T_PLATE + 0.2, T_WELD + 0.25, W.joints2 + 0.3, CUT.s9],
    pos: [[9.0, 4.3, 10.6], [8.5, 4.3, 10.0], [7.9, 4.2, 9.3], [7.5, 4.0, 8.8], [6.4, 2.8, 7.4], [5.6, 2.1, 6.3], [5.3, 2.0, 6.0], [5.2, 2.0, 5.9], [5.5, 2.1, 6.3], [7.0, 3.0, 8.3], [8.2, 3.7, 9.8]],
    look: [[0.4, 3.8, 0.4], [0.4, 3.9, 0.4], [0.5, 4.2, 0.5], [0.5, 4.2, 0.5], [1.6, 3.2, 1.8], [3.5, 1.6, 3.7], [3.6, 1.5, 3.8], [3.5, 1.5, 3.8], [3.3, 1.6, 3.5], [1.8, 2.6, 1.6], [1.0, 3.2, 0.8]],
    fov: [44, 44, 42, 42, 40, 36, 35, 38, 40, 46, 48], focus: [14, 13, 11.5, 11, 8, 3.6, 2.7, 2.6, 2.8, 10, 12], K: 50,
  }];
  const labels = [
    ['WIND ON A CORNER', { at: () => [CORNER.x + 1.6, CORNER.y + 1.4, CORNER.z + 1.6], from: W.wind, to: W.twoWalls - 0.1, size: 0.042 }],
    ['TWO WALLS AT ONCE', { at: [CORNER.x + 0.6, CORNER.y + 1.6, CORNER.z + 0.6], from: W.twoWalls, to: W.sums2 - 0.2, icon: 'x', rim: '#ff6b5a', size: 0.042 }],
    ['BY HIS SUMS', { at: [JT[0] - 0.2, JT[1] + 1.0, JT[2] - 0.3], from: W.sums2, to: W.n160 - 0.1, size: 0.045 }],
    ['+160% ON THE BOLTS', { at: [JT[0], JT[1] + 0.35, JT[2]], from: W.n160, to: T_PLATE - 0.1, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
    ['2-INCH STEEL PLATE', { at: [JT[0] + 0.1, JT[1] + 0.4, JT[2]], from: T_PLATE + 0.1, to: T_LIGHTS - 0.2, icon: 'tick', size: 0.045 }],
    ['200+ JOINTS', { at: [0.8, PL + 3.8, 0.8], from: W.n200, to: CUT.s9 + 0.2, icon: 'tick', size: 0.055 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
