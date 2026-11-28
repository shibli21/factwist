// 007 place: the REVEAL. A dark showroom. In the middle, a model signal (lit green on both faces) beside a short
// length of track; behind it, on brass stands in an arc, four glossy models that all check that one lamp:
//   an EYE        a glance: its beam reaches the lamp ("eyes"); tired, its lid droops and the beam wanders ("autopilot")
//   an ARM        a uniform sleeve and a white glove that swings up and points ("arm")
//   a MOUTH       red lips that open and call; rings of sound fly to the lamp ("mouth"), then round to the ear
//   an EAR        lights as the rings arrive ("ears")
// On "four parts", all four beams lock and pulse and a ring bursts round the lamp. ONE flight (CUT.s6 to s7).
import * as THREE from 'three';
import { paint, matte, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { back } from '@kit/actor';
import { makeSignal, makeTrack } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(20, 48), sun: '#e6edff', sunI: 3.2,
  top: '#0e1636', hor: '#34498e', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.35,
  haze: '#1a2550', hazeD: 0.01, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.3, sat: 1.1,
};
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const S = 0.75; // the signal model's scale
const LAMP = new THREE.Vector3(0, (4.85 + 0.44) * S, 0);
const R0 = 2.6;
const ring = (deg, y) => new THREE.Vector3(Math.sin((deg * Math.PI) / 180) * R0, y, Math.cos((deg * Math.PI) / 180) * R0);
const EYE = ring(222, 2.95), ARM = ring(196, 2.0), MOUTH = ring(164, 2.45), EAR = ring(138, 2.95);
const SKIN = '#f3d2b4';
const T_EYE = W.eyes2 - 0.25, T_AUTO = W.autopilot - 0.45, T_ARM = W.arm - 0.3, T_CALL = W.calling, T_EAR = W.ears - 0.15, T_ALL = W.four - 0.1;
const RINGS_OUT = [0, 1, 2, 3, 4, 5].map((i) => T_CALL + 0.05 + i * 0.22); // sound to the lamp
const RINGS_EAR = [0, 1, 2, 3].map((i) => W.hear - 1.0 + i * 0.22); // and round to the ear

// a glowing beam from a to b: a unit cylinder along +y, scaled by length; k = how far it has grown
function beam(color) {
  const geo = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
  geo.translate(0, 0.5, 0);
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2), transparent: true, opacity: 0.8, depthWrite: false, fog: false });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = false;
  const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  m.userData.set = (a, b, k, r = 0.035, op = 0.8) => {
    d.subVectors(b, a);
    const L = d.length();
    m.visible = k > 0.01;
    m.position.copy(a);
    m.quaternion.setFromUnitVectors(up, d.normalize());
    m.scale.set(r, L * k, r);
    mat.opacity = op;
  };
  return m;
}
// a brass stand from the floor up to h, with a cup on top
function stand(h) {
  return G(M(cyl(0.32, 0.05, 28), brass(0.2), { at: [0, 0.025, 0] }), M(cyl(0.035, h - 0.25, 12), brass(0.2), { at: [0, (h - 0.25) / 2, 0] }), M(lathe([[0.02, 0], [0.16, 0.02], [0.2, 0.1], [0.18, 0.12], [0, 0.08]], 24), brass(0.18), { at: [0, h - 0.26, 0] }));
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor of dark glossy panels with a glowing grid; a navy back wall with brass ribs; two glowing lamp stands
  g.add(M(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#26357a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [30, 20] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(60, 22), matte('#1c2858', 1), { at: [0, 11, -9], cast: false }));
  for (let i = -7; i <= 7; i++) g.add(M(rbox(0.12, 10, 0.12, 0.03), brass(0.3), { at: [i * 2.2, 5, -8.9] }));
  for (const s of [-1, 1]) {
    g.add(at(G(M(cyl(0.05, 3.6, 10), brass(0.2), { at: [0, 1.8, 0] }), M(cyl(0.25, 0.06, 20), brass(0.2), { at: [0, 0.03, 0] }), M(new THREE.SphereGeometry(0.22, 16, 12), glow('#ffe2a8', 2.4), { at: [0, 3.7, 0], cast: false })), s * 4.4, 0, -3.6));
    const L = new THREE.PointLight('#ffd49a', 6, 11, 2);
    L.position.set(s * 4.4, 3.6, -3.2);
    g.add(L);
  }
  // a short length of track in front of the signal, on a low glossy plinth
  g.add(M(rbox(9.6, 0.12, 3.6, 0.05), paint('#22346a', { roughness: 0.2 }), { at: [0, 0.06, 1.7] }));
  const trk = makeTrack(-4.6, 4.6, { seed: 2 });
  trk.position.set(0, 0.12, 1.7);
  trk.scale.set(1, 1, 1);
  g.add(trk);
  // the model signal, lit green front and back
  const sig = makeSignal({ plate: '1', both: true });
  sig.rotation.y = Math.PI / 2;
  sig.scale.setScalar(S);
  g.add(sig);
  sig.userData.set('G');
  const halo = M(new THREE.SphereGeometry(0.2, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color('#3cff8a').multiplyScalar(2.5), transparent: true, opacity: 0, depthWrite: false, fog: false }), { at: LAMP.toArray(), cast: false });
  const burst = M(new THREE.TorusGeometry(0.4, 0.03, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fffc8').multiplyScalar(2.5), transparent: true, opacity: 0, depthWrite: false, fog: false }), { at: LAMP.toArray(), cast: false });
  g.add(halo, burst);

  const face = (obj, p) => { obj.position.copy(p); obj.lookAt(LAMP); }; // +z of the model looks at the lamp

  // ================= the EYE =================
  g.add(at(stand(EYE.y - 0.29), EYE.x, 0, EYE.z));
  const eye = new THREE.Group();
  face(eye, EYE);
  g.add(eye);
  eye.add(M(new THREE.SphereGeometry(0.42, 40, 28), paint('#f8f6ef', { roughness: 0.12 })));
  eye.add(M(new THREE.CircleGeometry(0.2, 32), paint('#3a7fd0', { roughness: 0.1 }), { at: [0, 0, 0.405], cast: false }));
  eye.add(M(new THREE.CircleGeometry(0.1, 24), paint('#0c0d12', { roughness: 0.05 }), { at: [0, 0, 0.41], cast: false }));
  eye.add(M(new THREE.CircleGeometry(0.035, 12), glow('#ffffff', 1.6), { at: [0.06, 0.06, 0.415], cast: false }));
  eye.add(M(new THREE.TorusGeometry(0.43, 0.03, 10, 40), brass(0.2), { rot: [0, 0, 0] }));
  // the upper lid: a shell over the top of the ball that rolls down over it
  const lid = new THREE.Group();
  eye.add(lid);
  lid.add(M(new THREE.SphereGeometry(0.45, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), paint(SKIN, { roughness: 0.3 })));
  lid.add(M(new THREE.TorusGeometry(0.45, 0.035, 8, 40, Math.PI), paint('#1c1b22', { roughness: 0.3 }), { rot: [Math.PI / 2, 0, 0] }));
  const lidAt = (t) => {
    let k = -1.35; // open: the shell rolled up and back
    k += 0.95 * ease(seg(t, T_AUTO, T_AUTO + 0.4)) - 0.95 * ease(seg(t, T_ALL, T_ALL + 0.3)); // droops on autopilot, opens again
    k += t < T_EYE - 0.4 ? 0.5 : 0.5 * (1 - ease(seg(t, T_EYE - 0.4, T_EYE)));
    return k;
  };
  const bEye = beam('#59d8ff');
  g.add(bEye);

  // ================= the ARM =================
  g.add(at(stand(ARM.y - 0.13), ARM.x, 0, ARM.z));
  const shoulder = new THREE.Group();
  face(shoulder, ARM);
  g.add(shoulder);
  shoulder.add(M(new THREE.SphereGeometry(0.2, 20, 14), brass(0.2)));
  const arm = new THREE.Group();
  shoulder.add(arm);
  const sleeve = M(cyl(0.15, 0.9, 24, 0.17), paint('#22305a', { roughness: 0.3 }), { at: [0, 0, 0.45], rot: [Math.PI / 2, 0, 0] });
  arm.add(sleeve);
  arm.add(M(cyl(0.165, 0.09, 24), paint('#c9a23a', { roughness: 0.2, metalness: 0.4 }), { at: [0, 0, 0.86], rot: [Math.PI / 2, 0, 0] }));
  const white = paint('#fbfaf6', { roughness: 0.25 });
  const hand = new THREE.Group();
  hand.position.z = 1.0;
  hand.scale.setScalar(1.5);
  arm.add(hand);
  hand.add(M(rbox(0.26, 0.2, 0.3, 0.09), white, { at: [0, 0, 0.12] }));
  hand.add(M(new THREE.CapsuleGeometry(0.05, 0.3, 6, 12), white, { at: [0.02, 0.05, 0.42], rot: [Math.PI / 2, 0, 0] })); // the index finger
  for (let i = 0; i < 3; i++) hand.add(M(new THREE.CapsuleGeometry(0.045, 0.08, 4, 10), white, { at: [-0.02 + 0.0, -0.06 - i * 0.0, 0.29], rot: [0.9, 0, 0], scale: [1, 1, 1] }));
  for (let i = 0; i < 3; i++) hand.children[hand.children.length - 1 - i].position.set(-0.08 + i * 0.075, -0.07, 0.27);
  hand.add(M(new THREE.CapsuleGeometry(0.045, 0.1, 4, 10), white, { at: [0.14, 0.02, 0.18], rot: [Math.PI / 2, 0, -0.6] })); // thumb
  for (let i = 0; i < 3; i++) hand.add(M(rbox(0.012, 0.16, 0.01, 0.004), matte('#c9c6bc', 0.6), { at: [-0.06 + i * 0.06, 0.1, 0.05], rot: [Math.PI / 2, 0, 0], cast: false })); // glove stitching
  const armAt = (t) => { const k = back(seg(t, T_ARM, T_ARM + 0.45)); arm.rotation.x = 1.15 * (1 - k); };
  const bArm = beam('#ffd27a');
  g.add(bArm);
  const tip = new THREE.Object3D();
  tip.position.set(0.02, 0.05, 0.62);
  hand.add(tip);

  // ================= the MOUTH =================
  g.add(at(stand(MOUTH.y - 0.06), MOUTH.x, 0, MOUTH.z));
  const mouth = new THREE.Group();
  face(mouth, MOUTH);
  g.add(mouth);
  mouth.add(M(new THREE.SphereGeometry(0.34, 32, 20), paint(SKIN, { roughness: 0.3 }), { scale: [1, 0.75, 0.55] }));
  const red = paint('#d23a44', { roughness: 0.15 });
  const upper = M(new THREE.TorusGeometry(0.17, 0.065, 12, 32, Math.PI), red, { at: [0, 0.0, 0.17], scale: [1.15, 0.7, 1] });
  const lower = M(new THREE.TorusGeometry(0.17, 0.07, 12, 32, Math.PI), red, { at: [0, 0.0, 0.17], rot: [0, 0, Math.PI], scale: [1.15, 0.6, 1] });
  const inside = M(new THREE.CircleGeometry(0.16, 24), matte('#3a0e16', 0.6), { at: [0, 0, 0.165], scale: [1.1, 0.1, 1], cast: false });
  mouth.add(upper, lower, inside);
  const openAt = (t) => (t > T_CALL - 0.05 && t < T_CALL + 1.5 ? 0.5 + 0.5 * Math.abs(Math.sin((t - T_CALL) * 9)) : t > W.four && t < W.agree ? 0.4 : 0);
  const bMouth = beam('#ff7ab0');
  g.add(bMouth);
  const ringMat = () => new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9ac6').multiplyScalar(2.2), transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const rings = [...RINGS_OUT.map((t0) => ({ t0, to: LAMP })), ...RINGS_EAR.map((t0) => ({ t0, to: EAR }))].map((o) => { const m = M(new THREE.TorusGeometry(0.16, 0.02, 6, 32), ringMat(), { cast: false }); g.add(m); return { ...o, m }; });

  // ================= the EAR =================
  g.add(at(stand(EAR.y - 0.38), EAR.x, 0, EAR.z));
  const ear = new THREE.Group();
  face(ear, EAR);
  ear.rotateY(-0.5); // turned a little toward the mouth
  g.add(ear);
  const earM = paint(SKIN, { roughness: 0.3 });
  ear.add(M(new THREE.TorusGeometry(0.28, 0.1, 14, 32, Math.PI * 1.45), earM, { rot: [0, 0, -0.6], scale: [0.8, 1.15, 0.7] }));
  ear.add(M(new THREE.TorusGeometry(0.13, 0.05, 10, 24, Math.PI * 1.2), earM, { at: [0.02, 0.02, 0.04], rot: [0, 0, -0.3], scale: [0.8, 1.1, 0.7] }));
  ear.add(M(new THREE.SphereGeometry(0.11, 16, 12), earM, { at: [0.02, -0.35, 0.0], scale: [0.8, 1, 0.6] }));
  ear.add(M(new THREE.CircleGeometry(0.08, 16), matte('#7a4a3a', 0.6), { at: [0.03, 0.0, -0.02], cast: false }));
  const earGlow = M(new THREE.SphereGeometry(0.44, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color('#7dffa0').multiplyScalar(1.8), transparent: true, opacity: 0, depthWrite: false, fog: false }), { cast: false });
  ear.add(earGlow);
  const bEar = beam('#7dffa0');
  g.add(bEar);

  // ---- time ----
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _w = new THREE.Vector3();
  timed.push((t) => {
    lid.rotation.x = lidAt(t);
    armAt(t);
    g.updateWorldMatrix(true, true); // the beams start from parts that move
    const o = openAt(t);
    lower.position.y = -0.11 * o; inside.scale.y = 0.1 + 0.9 * o;
    const all = ease(seg(t, T_ALL, T_ALL + 0.3)), pulse = all * (0.5 + 0.5 * Math.sin((t - T_ALL) * 9));
    // the eye's beam: reaches the lamp, then wanders and flickers on autopilot, locks again with the others
    const wander = ease(seg(t, T_AUTO, T_AUTO + 0.4)) * (1 - all);
    _b.copy(LAMP).add(_w.set(Math.sin(t * 2.3) * 0.9 * wander, -0.6 * wander + Math.cos(t * 1.7) * 0.4 * wander, 0));
    eye.localToWorld(_a.set(0, 0, 0.42)); g.worldToLocal(_a);
    bEye.userData.set(_a, _b, back(seg(t, T_EYE, T_EYE + 0.35)), 0.035 + 0.02 * pulse, wander > 0.1 ? 0.25 + 0.4 * Math.abs(Math.sin(t * 13)) : 0.85);
    tip.getWorldPosition(_a); g.worldToLocal(_a);
    bArm.userData.set(_a, LAMP, back(seg(t, T_ARM + 0.35, T_ARM + 0.7)), 0.035 + 0.02 * pulse);
    mouth.localToWorld(_a.set(0, 0, 0.25)); g.worldToLocal(_a);
    bMouth.userData.set(_a, LAMP, back(seg(t, W.mouth - 0.1, W.mouth + 0.25)), 0.035 + 0.02 * pulse);
    ear.localToWorld(_a.set(0, 0, 0.15)); g.worldToLocal(_a);
    bEar.userData.set(_a, LAMP, back(seg(t, T_EAR + 0.2, T_EAR + 0.55)), 0.035 + 0.02 * pulse);
    // rings of sound from the mouth
    mouth.localToWorld(_b.set(0, 0, 0.3)); g.worldToLocal(_b);
    for (const r of rings) {
      const u = (t - r.t0) / 0.7;
      r.m.visible = u > 0 && u < 1;
      if (!r.m.visible) continue;
      r.m.position.lerpVectors(_b, r.to, u);
      if (r.to === EAR) r.m.position.y += Math.sin(u * Math.PI) * 0.6;
      r.m.lookAt(r.to);
      r.m.scale.setScalar(1 + u * 1.6);
      r.m.material.opacity = 0.9 * Math.sin(u * Math.PI);
    }
    earGlow.material.opacity = 0.35 * Math.max(ease(seg(t, T_EAR - 0.1, T_EAR + 0.2)) * Math.exp(-Math.max(0, t - T_EAR - 0.2) * 1.5), pulse);
    // the lamp: a halo and a ring bursting out as all four agree
    halo.material.opacity = 0.5 * all;
    halo.scale.setScalar(1 + 1.2 * all + 0.3 * pulse);
    const bu = seg(t, T_ALL, T_ALL + 0.9);
    burst.visible = bu > 0 && bu < 1;
    burst.scale.setScalar(1 + bu * 5);
    burst.material.opacity = 0.9 * (1 - bu);
    burst.lookAt(0, LAMP.y, 20);
  });
  const stars = glint([{ at: LAMP.toArray(), size: 1.2, t0: T_ALL + 0.05, dur: 0.4 }, { at: [EYE.x, EYE.y + 0.4, EYE.z], size: 0.5, t0: T_EYE + 0.1 }, { at: [ARM.x, ARM.y + 0.3, ARM.z + 0.9], size: 0.5, t0: T_ARM + 0.45 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [{
    name: 'reveal: eyes, then arm, mouth and ears, all on one signal', from: CUT.s6, to: CUT.s7, in: 'cut', mood: STAGE, shadow: 12, hazeD: 0.01,
    T: [CUT.s6, W.why, W.glance2, W.eyes2, W.autopilot, W.arm, W.mouth, W.ears, W.four, W.agree, CUT.s7],
    pos: [[0.0, 4.4, 11.5], [0.3, 4.1, 10.2], [-0.5, 3.7, 7.4], [-0.9, 3.5, 5.6], [-0.8, 3.4, 5.2], [-1.5, 3.0, 5.6], [1.2, 2.9, 5.4], [1.1, 3.4, 5.4], [0.6, 3.9, 8.2], [0.0, 4.3, 10.2], [0.0, 4.35, 10.4]],
    look: [[0, 2.9, -1.0], [0, 2.9, -1.0], [-0.9, 3.0, -1.2], [-1.4, 3.0, -1.5], [-1.45, 2.95, -1.6], [-0.6, 2.4, -1.8], [0.55, 2.55, -1.8], [1.3, 2.9, -1.5], [0, 3.0, -1.2], [0, 3.05, -1.0], [0, 3.05, -1.0]],
    fov: [36, 36, 36, 34, 34, 34, 34, 34, 36, 36, 36], focus: [12.5, 11.1, 8.7, 7.4, 7.0, 7.6, 7.3, 7.1, 9.5, 11.3, 11.5], K: 50, band: 0.06,
  }];
  const labels = [
    ['EYES', { at: [EYE.x, EYE.y + 0.75, EYE.z], from: W.eyes2, to: CUT.s7 - 0.05, size: 0.048, rim: '#59d8ff' }],
    ['AUTOPILOT', { at: [EYE.x, EYE.y - 0.7, EYE.z + 0.2], from: W.autopilot - 0.1, to: W.arm - 0.3, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
    ['ARM', { at: [ARM.x, ARM.y - 0.55, ARM.z + 0.6], from: W.arm, to: CUT.s7 - 0.05, size: 0.048, rim: '#ffd27a' }],
    ['MOUTH', { at: [MOUTH.x, MOUTH.y - 0.6, MOUTH.z + 0.3], from: W.mouth, to: CUT.s7 - 0.05, size: 0.048, rim: '#ff7ab0' }],
    ['EARS', { at: [EAR.x, EAR.y + 0.7, EAR.z], from: W.ears, to: CUT.s7 - 0.05, size: 0.048, rim: '#7dffa0' }],
    ['4 CHECKS AGREE', { at: [0, LAMP.y + 1.2, 0], from: W.four, to: CUT.s7 - 0.05, icon: 'tick', rim: '#49d67c', size: 0.058 }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
