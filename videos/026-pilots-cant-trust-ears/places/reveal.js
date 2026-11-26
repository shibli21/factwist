// 026 place: the REVEAL. A dark showroom with a giant see-through stickman head on a brass turntable. Inside it,
// by the right ear, a big glass model of the inner ear: a vestibule, the cochlea, the nerve and three loops filled
// with fluid. The flat loop has gold beads floating in its fluid and a soft flap (the cupula) with hair tufts.
// ONE flight (flight 8): push in to the loops; the table starts to turn and the fluid lags (the flap bends: a turn is
// felt); in the steady turn the fluid catches up (the flap stands: nothing is felt); the table slows, the fluid keeps
// going (the flap bends the other way: a turn the other way is felt). The camera turns with the table, so the
// loops stay in frame and the showroom (posts, floor grid, the white turn arrow) wheels round behind them.
// The fluid is a first-order lag of the table, worked out once as a table at build time, so all is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xrayMat } from '@kit/toy/labels.js';
import { glint } from '@kit/toy/fx.js';
import { profile, rotY, smooth, lerp, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(35, 55), sun: '#e6ecff', sunI: 3.0,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.0, sat: 1.08,
};
const TOP = 1.0, HR = 1.5, HY = TOP + 0.1 + HR; // plinth top, head radius, head centre
const EAR = [0.78, 0.05, 0.05]; // the inner ear in the head's space
const OMAX = 1.5;
const TS = W.starts - 0.3, TSL = W.slow - 0.05;
const TABLE = profile([[TS, 0], [TS + 0.6, OMAX], [TSL, OMAX], [TSL + 1.1, 0]]);
const alpha = (t) => TABLE.angle(t);

// the fluid: it follows the table's turn with a lag (faster to catch up early, slower to stop later, as a toy)
function fluidTable() {
  const t0 = CUT.s8 - 0.5, t1 = CUT.s9 + 0.5, dt = 1 / 240, n = Math.ceil((t1 - t0) / dt) + 1;
  const WF = new Float64Array(n), REL = new Float64Array(n);
  let wf = 0, rel = 0;
  for (let i = 0; i < n; i++) {
    const t = t0 + i * dt, om = TABLE.omega(t), tau = t < TSL - 0.2 ? 0.95 : 2.1;
    WF[i] = wf; REL[i] = rel;
    wf += ((om - wf) / tau) * dt;
    rel += (wf - om) * dt;
  }
  const get = (A, t) => { const f = Math.min(n - 1.001, Math.max(0, (t - t0) / dt)), i = Math.floor(f); return lerp(A[i], A[i + 1], f - i); };
  return { wf: (t) => get(WF, t), rel: (t) => get(REL, t) };
}

// an arc arrow (a torus piece and a cone head) round the vertical axis, going the +yaw way
function arcArrow(R, color, tube = 0.035, arc = 1.6) {
  const g = new THREE.Group(), m = glow(color, 2.2);
  const tor = M(new THREE.TorusGeometry(R, tube, 8, 40, arc), m, { rot: [Math.PI / 2, 0, 0], cast: false });
  g.add(tor);
  const head = M(new THREE.ConeGeometry(tube * 2.8, tube * 6, 12), m, { cast: false });
  // the arc runs from angle 0 to arc in the torus' plane; after the rotation that is from +x toward -z... put the head at its end
  const a = arc, p = new THREE.Vector3(Math.cos(a) * R, 0, -Math.sin(a) * R);
  head.position.copy(p);
  const tan = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a));
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
  g.add(head);
  return g;
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [], self = { g };
  const FL = fluidTable();

  // ---- the showroom: glossy floor with a grid, a ring of light posts, a curved back wall ----
  g.add(M(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#18224a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,180,240,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [40, 40] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU, r = 10.5, x = Math.sin(a) * r, z = Math.cos(a) * r;
    g.add(M(cyl(0.18, 5, 16), paint('#22346a', { roughness: 0.25 }), { at: [x, 2.5, z] }));
    g.add(M(cyl(0.06, 4.2, 8), glow(i % 2 ? '#59d8ff' : '#ffcf7a', 1.6), { at: [x + Math.sin(a) * -0.17, 2.5, z + Math.cos(a) * -0.17], cast: false }));
    g.add(M(new THREE.TorusGeometry(0.22, 0.03, 8, 24), brass(0.2), { at: [x, 5.0, z], rot: [Math.PI / 2, 0, 0] }));
  }
  g.add(M(new THREE.CylinderGeometry(18, 18, 14, 64, 1, true), new THREE.MeshStandardMaterial({ color: '#0e1634', roughness: 0.9, side: THREE.BackSide }), { at: [0, 7, 0], cast: false }));
  g.add(M(new THREE.TorusGeometry(3.2, 0.03, 8, 96), glow('#59d8ff', 1.4), { at: [0, 0.02, 0], rot: [Math.PI / 2, 0, 0], cast: false }));

  // ---- plinth and turntable ----
  g.add(M(lathe([[0, 0], [2.3, 0], [2.3, 0.14], [2.05, 0.26], [1.85, 0.3], [1.85, TOP - 0.05], [1.95, TOP], [0, TOP]], 64), paint('#22346a', { roughness: 0.2 })));
  g.add(M(new THREE.TorusGeometry(2.3, 0.05, 10, 72), brass(0.18), { at: [0, 0.14, 0], rot: [Math.PI / 2, 0, 0] }));
  const turn = new THREE.Group();
  turn.position.y = TOP;
  g.add(turn);
  const rimTex = canvasTex(1024, 32, (c, w, h) => { for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#f2b24a' : '#1c2a58'; c.fillRect((i / 24) * w, 0, w / 24 + 1, h); } });
  turn.add(M(cyl(1.75, 0.1, 64), new THREE.MeshStandardMaterial({ map: rimTex, roughness: 0.3, metalness: 0.6 }), { at: [0, 0.05, 0] }));
  turn.add(M(cyl(1.6, 0.02, 64), brass(0.15), { at: [0, 0.105, 0] }));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; turn.add(M(new THREE.SphereGeometry(0.04, 10, 8), brass(0.2), { at: [Math.cos(a) * 1.45, 0.12, Math.sin(a) * 1.45] })); }

  // ---- the x-ray head on a brass collar ----
  const head = new THREE.Group();
  head.position.y = HY - TOP;
  turn.add(head);
  turn.add(M(lathe([[0.55, 0], [0.7, 0.04], [0.62, 0.12], [0.42, 0.2], [0, 0.2]], 40), brass(0.18), { at: [0, 0.1, 0] }));
  const xm = xrayMat('#59d8ff', { gain: 0.9, fill: 0.025 });
  head.add(new THREE.Mesh(new THREE.SphereGeometry(HR, 64, 40), xm));
  // the face: two half-shut eyes and a smile, as glowing lines on the front
  const faceM = glow('#9fe8ff', 1.8);
  for (const s of [-1, 1]) {
    const eye = M(new THREE.TorusGeometry(0.2, 0.025, 6, 20, Math.PI), faceM, { at: [s * 0.45, 0.25, HR * 0.93], rot: [0, 0, Math.PI], cast: false });
    head.add(eye);
  }
  head.add(M(new THREE.TorusGeometry(0.32, 0.025, 6, 24, Math.PI * 0.7), faceM, { at: [0.05, -0.35, HR * 0.9], rot: [0.15, 0, Math.PI * 1.15], cast: false }));
  // hair: a darker x-ray cap
  const hairM = xrayMat('#3a6bd0', { gain: 0.8, fill: 0.06 });
  head.add(M(new THREE.SphereGeometry(HR * 1.03, 48, 24, 0, TAU, 0, 1.0), hairM, { rot: [-0.55, 0, 0.25], cast: false }));

  // ---- the inner ear ----
  const ear = new THREE.Group();
  ear.position.set(...EAR);
  head.add(ear);
  const tubeGlass = new THREE.MeshPhysicalMaterial({ color: '#cfeeff', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.32, depthWrite: false, envMapIntensity: 2 });
  const fluidM = new THREE.MeshStandardMaterial({ color: '#2fb3a4', emissive: '#1f8a8a', emissiveIntensity: 0.9, transparent: true, opacity: 0.55, depthWrite: false, roughness: 0.3 });
  const RC = 0.3, RT = 0.05;
  // the vestibule: a bean of glass with fluid in it
  ear.add(M(new THREE.SphereGeometry(0.16, 24, 16), tubeGlass, { scale: [1, 0.8, 1.2], cast: false }));
  ear.add(M(new THREE.SphereGeometry(0.13, 20, 14), fluidM, { scale: [1, 0.8, 1.2], cast: false }));
  // a loop: a glass torus with a fluid core, its centre at c, its plane given by the rotation
  const loop = (c, rot) => {
    const l = new THREE.Group();
    l.position.set(...c);
    l.rotation.set(...rot);
    l.add(M(new THREE.TorusGeometry(RC, RT, 16, 64), tubeGlass, { cast: false }));
    l.add(M(new THREE.TorusGeometry(RC, RT * 0.62, 12, 64), fluidM, { cast: false }));
    ear.add(l);
    return l;
  };
  // the flat loop lies level (its axis is the turn's axis), out from the vestibule toward +x
  const flat = loop([RC * 0.95, 0.02, 0.02], [Math.PI / 2, 0, 0]);
  // the two upright loops, at right angles to it and to each other
  loop([0.05, RC * 0.95, -RC * 0.55], [0, Math.PI / 4, 0]);
  loop([-0.1, RC * 0.85, RC * 0.55], [0, -Math.PI / 4, 0]);
  // the cochlea: a gold snail below
  const spiral = [];
  for (let i = 0; i <= 80; i++) { const a = (i / 80) * TAU * 2.6, r = 0.15 * (1 - i / 110); spiral.push(new THREE.Vector3(Math.cos(a) * r, -0.04 * (i / 80), Math.sin(a) * r)); }
  const coch = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral), 200, 0.035, 10), new THREE.MeshPhysicalMaterial({ color: '#f2b24a', roughness: 0.25, clearcoat: 1, emissive: '#7a4a10', emissiveIntensity: 0.4 }), { at: [-0.05, -0.27, 0.2], rot: [0.5, 0, 0.3], cast: false });
  ear.add(coch);
  ear.add(M(pipe([[-0.05, -0.05, 0], [-0.28, -0.08, 0.02], [-0.6, -0.15, 0.05]], 0.03, 8, 12), new THREE.MeshStandardMaterial({ color: '#f6d36a', emissive: '#a07a20', emissiveIntensity: 0.5, roughness: 0.4 }), { cast: false })); // the nerve
  ear.add(M(pipe([[-0.05, 0.02, 0.03], [-0.3, 0.05, 0.08], [-0.6, 0.0, 0.1]], 0.02, 8, 12), new THREE.MeshStandardMaterial({ color: '#f6d36a', emissive: '#a07a20', emissiveIntensity: 0.5, roughness: 0.4 }), { cast: false }));
  // the ampulla: a swelling where the flat loop meets the vestibule, with the flap (cupula) and its hair tufts
  // In the flat loop's group the torus lies in its x-y plane; after the loop's rotation that plane is level.
  const AMP_A = Math.PI; // the point of the loop nearest the vestibule
  const amp = new THREE.Group();
  amp.position.set(Math.cos(AMP_A) * RC, Math.sin(AMP_A) * RC, 0);
  amp.rotation.z = AMP_A;
  flat.add(amp);
  amp.add(M(new THREE.SphereGeometry(RT * 1.9, 20, 14), tubeGlass, { scale: [1.0, 1.6, 1.0], cast: false }));
  const flap = new THREE.Group(); // pivots at the inner wall of the swelling and leans along the loop (its local y)
  flap.position.set(-RT * 1.5, 0, 0);
  amp.add(flap);
  const flapM = new THREE.MeshStandardMaterial({ color: '#ffe6a8', emissive: '#ffb84a', emissiveIntensity: 0.9, transparent: true, opacity: 0.85, roughness: 0.4 });
  flap.add(M(new THREE.BoxGeometry(RT * 2.6, 0.012, RT * 2.4), flapM, { at: [RT * 1.3, 0, 0], cast: false }));
  for (let i = 0; i < 5; i++) flap.add(M(cyl(0.004, RT * 0.9, 5), glow('#ffd27a', 2), { at: [RT * 0.4, 0, (i - 2) * RT * 0.35], rot: [0, 0, Math.PI / 2], cast: false }));
  // gold beads in the fluid, so its motion shows
  const beads = new THREE.Group();
  flat.add(beads);
  const beadM = glow('#ffd27a', 2.6);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + 0.22;
    if (Math.abs(((a - AMP_A + Math.PI) % TAU) - Math.PI) < 0.3) continue;
    beads.add(M(new THREE.SphereGeometry(0.018, 10, 8), beadM, { at: [Math.cos(a) * RC, Math.sin(a) * RC, (i % 3 - 1) * 0.012], cast: false }));
  }
  // what is felt: an arrow round the flat loop (gold: the right way, red: the wrong way), and the table's real turn (white)
  const feelOK = arcArrow(RC + 0.22, '#ffcf7a', 0.026, 1.5), feelBad = arcArrow(RC + 0.22, '#ff5a4a', 0.026, 1.5);
  for (const f of [feelOK, feelBad]) { f.position.set(RC * 0.95, 0.24, 0.02); ear.add(f); }
  const turnArrow = arcArrow(2.0, '#eef4ff', 0.04, 1.2);
  turnArrow.position.y = TOP + 0.2;
  g.add(turnArrow);

  timed.push((t) => {
    const a = alpha(t);
    turn.rotation.y = a;
    // the fluid's angle against the loop: the flat loop's own axis points up after its rotation, so a turn about
    // the loop's z axis is a turn about the vertical; the sign is flipped by the x rotation of PI/2
    beads.rotation.z = -FL.rel(t);
    const s = (TABLE.omega(t) - FL.wf(t)) / OMAX; // + : the table turns faster than the fluid (a turn is felt its way)
    flap.rotation.z = Math.max(-0.75, Math.min(0.75, -s * 1.3));
    const k = Math.min(1, Math.abs(s) * 2.2);
    feelOK.visible = s > 0.03; feelBad.visible = s < -0.03;
    feelOK.scale.set(1, 1, 1).multiplyScalar(0.4 + 0.6 * k);
    feelBad.scale.set(1, 1, -1).multiplyScalar(0.4 + 0.6 * k);
    feelOK.rotation.y = t * 0.9; feelBad.rotation.y = -t * 0.9;
    const om = TABLE.omega(t) / OMAX;
    turnArrow.visible = om > 0.05;
    turnArrow.scale.setScalar(0.5 + 0.5 * om);
    turnArrow.rotation.y = a + 2.2;
    xm.uniforms.uGain.value = 0.9;
  });
  const stars = glint([{ at: [1.2, TOP + 0.12, 1.2], size: 0.5, t0: CUT.s8 + 0.8, every: 2.4 }, { at: [-1.5, 0.14, 1.7], size: 0.6, t0: CUT.s8 + 1.9, every: 3.1 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  // ---- the flight: the camera turns with the table (points are in the table's frame at a = 0) ----
  const psi = (t) => alpha(t); // locked on: the loops stay put in frame and the showroom wheels round behind them
  const adjust = (t, pos, look) => { const C = self.origin || [0, 0, 0], a = psi(t); rotY(pos, C, a); rotY(look, C, a); };
  const E = [EAR[0], HY + EAR[1], EAR[2]];
  const shots = [
    { name: 'reveal: the loops in the inner ear; the fluid lags, catches up, keeps going', from: CUT.s8, to: CUT.s9, in: 'flash', mood: STAGE, shadow: 8, hazeD: 0.012,
      T: [CUT.s8, W.ear, W.loops, W.fluid, W.lags, W.steady, W.slow, W.suddenly, CUT.s9], adjust,
      pos: [[0.6, 3.6, 9.0], [3.3, 3.6, 5.0], [2.3, 4.1, 2.4], [1.95, 4.1, 2.0], [1.9, 4.15, 1.9], [1.9, 4.15, 1.9], [1.9, 4.15, 1.95], [2.0, 4.2, 2.1], [2.3, 4.5, 2.8]],
      look: [[0, 2.5, 0], [0.6, 2.65, 0], [E[0] + 0.15, E[1], E[2]], [E[0] + 0.2, E[1], E[2]], [E[0] + 0.25, E[1] + 0.05, E[2]], [E[0] + 0.25, E[1] + 0.05, E[2]], [E[0] + 0.25, E[1] + 0.05, E[2]], [E[0] + 0.25, E[1] + 0.05, E[2]], [E[0] + 0.1, E[1] + 0.1, E[2]]],
      fov: [36, 34, 32, 30, 30, 30, 30, 31, 33], focusOn: [E[0] + 0.25, E[1], E[2]], K: 60, band: 0.06 },
  ];
  // labels ride on the turning table
  const onTable = (p) => (t) => rotY(new THREE.Vector3(...p), [0, 0, 0], alpha(t)).toArray();
  const UP = [E[0] + 0.35, E[1] + 0.35, E[2] + 0.5], LO = [E[0] + 0.25, E[1] - 0.4, E[2] + 0.35];
  const labels = [
    ['INNER EAR', { at: onTable(UP), from: W.ear, to: W.fluid - 0.05, size: 0.05 }],
    ['FLUID', { at: onTable(LO), from: W.fluid, to: W.lags - 0.05, size: 0.05, rim: '#2fd3c4' }],
    ['FLUID LAGS', { at: onTable(LO), from: W.lags, to: W.steady - 0.05, size: 0.05, rim: '#2fd3c4' }],
    ['FEELS THE TURN', { at: onTable(UP), from: W.feel, to: W.steady - 0.05, icon: 'tick', size: 0.05 }],
    ['STEADY TURN', { at: onTable(LO), from: W.steady, to: W.slow - 0.05, size: 0.05 }],
    ['FEELS NOTHING', { at: onTable(UP), from: W.up - 0.1, to: W.slow - 0.05, icon: 'dot', size: 0.05, rim: '#ff6b5a' }],
    ['SLOWING DOWN', { at: onTable(LO), from: W.slow, to: CUT.s9 - 0.05, size: 0.05 }],
    ['FEELS THE OTHER WAY', { at: onTable(UP), from: W.suddenly, to: CUT.s9 - 0.05, icon: 'x', rim: '#ff6b5a', size: 0.045 }],
  ];

  Object.assign(self, {
    shots, labels,
    update(t) { for (const f of timed) f(t); },
  });
  return self;
}
