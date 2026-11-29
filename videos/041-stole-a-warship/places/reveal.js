// 041 place: the REVEAL (flight 7, CUT.s7). A dark showroom. Near side: a Confederate sentry at a big brass telescope
// on a tripod, behind a stretch of fort wall. Far side: a glossy model of the Planter on a round tile of water on a
// plinth, turning slowly, with a tiny Smalls in the pilothouse in the captain's straw hat, arms folded.
//   "straw hat" / "folded arms"   a line of sight runs from the lens to the pilothouse; each sign gets its pill
//   "right whistle"               a jet of steam from the model's whistle
//   "every sign said captain"     a gold x-ray glow rises over the steamer; "waved him through" turns it green
// One flight: from behind the sentry's shoulder, in to the pilothouse and the whistle, back out over both.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, glow, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, band, rivets, pipe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xrayMat } from '@kit/toy/labels.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { makeCast } from '@kit/actor';
import { makePlanter, HD } from '../ships.js';
import { actor, SOLDIER, SMALLS_HAT } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const STAGE = {
  sunDir: dir(30, 50), sun: '#e2e8ff', sunI: 3.0,
  top: '#101838', hor: '#3a4f92', gnd: '#0e1226', glow: 0.5, disc: 0, envI: 1.35,
  haze: '#0d132a', hazeD: 0.01, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.15, sat: 1.08,
};
const MS = 0.12; // the model's scale
const MY = 1.25; // the water tile's top
const SCOPE = [0.15, 0, 6.2]; // the tripod's foot centre
// the model holds still through the close-ups, and turns slowly once every sign has been checked
const turnAng = (t) => -0.55 + 0.09 * Math.max(0, t - W.every);
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// a big brass telescope on a wooden tripod, pointing along -z from its pivot. userData: { pivot, lens, eye }
function bigTelescope() {
  const g = new THREE.Group(), wood = matte('#6a4630', 0.6), b = brass(0.16), dark = matte('#1d1c22', 0.5);
  const H = 1.32;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3, fx = Math.sin(a) * 0.62, fz = Math.cos(a) * 0.62;
    g.add(M(pipe([[fx, 0, fz], [0, H, 0]], 0.035, 8, 2), wood));
    const leg = new THREE.Vector3(-fx, H, -fz).normalize();
    g.add(M(band(0.045, 0.06, 0.012, 12), b, { at: [fx + leg.x * 0.7, leg.y * 0.7, fz + leg.z * 0.7] }));
    g.add(M(new THREE.SphereGeometry(0.05, 10, 8), b, { at: [fx, 0.02, fz] }));
  }
  g.add(M(cyl(0.11, 0.08, 18), b, { at: [0, H, 0] }), M(cyl(0.05, 0.14, 12), b, { at: [0, H + 0.1, 0] }));
  const pivot = new THREE.Group();
  pivot.position.set(0, H + 0.22, 0);
  g.add(pivot);
  pivot.add(M(rbox(0.06, 0.16, 0.1, 0.02), b, { at: [0.14, 0, 0] }), M(rbox(0.06, 0.16, 0.1, 0.02), b, { at: [-0.14, 0, 0] }));
  const tube = new THREE.Group();
  pivot.add(tube);
  // main tube (glossy navy), draw tubes, rings, sunshade, lens, eyepiece, focus knob
  tube.add(M(cyl(0.1, 1.1, 24).rotateX(Math.PI / 2), paint('#22346a', { roughness: 0.2 }), { at: [0, 0, -0.25] }));
  tube.add(M(cyl(0.125, 0.32, 24, 0.11).rotateX(Math.PI / 2), b, { at: [0, 0, -0.95] }));
  for (const z of [-0.75, -0.25, 0.25]) tube.add(M(band(0.1, 0.05, 0.014, 24).rotateX(Math.PI / 2), b, { at: [0, 0, z] }));
  tube.add(M(cyl(0.075, 0.3, 20).rotateX(Math.PI / 2), b, { at: [0, 0, 0.45] }), M(cyl(0.055, 0.25, 18).rotateX(Math.PI / 2), b, { at: [0, 0, 0.72] }));
  tube.add(M(cyl(0.04, 0.12, 16).rotateX(Math.PI / 2), dark, { at: [0, 0, 0.88] }));
  const lens = M(new THREE.CircleGeometry(0.115, 24), glass('#bfe8ff', 0.6), { at: [0, 0, -1.11], rot: [0, Math.PI, 0], cast: false });
  tube.add(lens, M(cyl(0.022, 0.06, 10).rotateZ(Math.PI / 2), b, { at: [0.11, 0, 0.35] }), M(cyl(0.035, 0.02, 14).rotateZ(Math.PI / 2), b, { at: [0.15, 0, 0.35] }));
  for (const z of [-0.55, 0.05]) tube.add(M(new THREE.TorusGeometry(0.105, 0.012, 6, 20), b, { at: [0, 0, z] }));
  g.userData = { pivot, lens: new THREE.Vector3(0, 0, -1.11), eye: new THREE.Vector3(0, 0, 0.95) };
  return g;
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy panels that catch the glow; a back wall
  g.add(M(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 40] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 30), matte('#0b1024', 1), { at: [0, 15, -14], cast: false }));

  // ================= the plinth, the water tile, the model =================
  const plinth = G(M(lathe([[0, 0], [3.4, 0], [3.4, 0.2], [3.1, 0.35], [2.9, 0.9], [3.2, 1.0], [3.2, 1.15], [0, 1.15]], 64), paint('#22346a', { roughness: 0.2 })));
  plinth.add(M(new THREE.TorusGeometry(3.2, 0.06, 10, 72), brass(0.18), { at: [0, 1.15, 0], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(3.4, 0.05, 10, 72), brass(0.18), { at: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0] }));
  const spots = [];
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; spots.push({ p: new THREE.Vector3(Math.cos(a) * 3.0, 0.62, Math.sin(a) * 3.0), n: new THREE.Vector3(Math.cos(a), 0, Math.sin(a)) }); }
  plinth.add(rivets(spots, 0.05, brass(0.2)));
  const water = M(new THREE.CircleGeometry(3.12, 64), new THREE.MeshPhysicalMaterial({ color: '#2a7a94', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.3 }), { rot: [-Math.PI / 2, 0, 0], at: [0, MY, 0], cast: false });
  plinth.add(water);
  g.add(plinth);
  const turn = new THREE.Group();
  turn.position.y = MY;
  g.add(turn);
  const model = makePlanter({ seed: 2, sheet: false, detail: true });
  model.scale.setScalar(MS);
  turn.add(model);
  // the red / green glow over her: an x-ray copy just over the model
  const ghost = makePlanter({ seed: 2, sheet: false, detail: false });
  ghost.scale.setScalar(MS * 1.012);
  const xm = xrayMat('#ff4a3a', { gain: 1.1, fill: 0.05 });
  ghost.traverse((o) => { if (o.isInstancedMesh) { o.visible = false; return; } if (o.isMesh) { o.material = xm; o.castShadow = o.receiveShadow = false; } });
  turn.add(ghost);
  // the tiny Smalls in the model's pilothouse: the captain's straw hat, arms folded
  const mc = makeCast(model);
  model.add(M(rbox(0.7, 0.32, 0.8, 0.03), matte('#6a4a30', 0.8), { at: [3.3, HD + 0.16, 0.3] })); // a low step: his folded arms clear the sill
  const fig = mc.add('fig', actor(SMALLS_HAT), { at: [3.3, HD + 0.32, 0.3], yaw: Math.PI / 2, face: 'stern' }); // by the side window, beside the wheel
  fig.at(-10).foldArms();
  timed.push((t) => mc.update(t));
  const GOLD = new THREE.Color('#f6c35a'), GREEN = new THREE.Color('#49d67c');
  timed.push((t) => {
    turn.rotation.y = turnAng(t);
    const on = smooth((t - W.every + 0.15) / 0.35), green = smooth((t - W.waved2 + 0.1) / 0.4);
    xm.uniforms.uOpacity.value = on;
    xm.uniforms.uColor.value.copy(GOLD).lerp(GREEN, green);
    xm.uniforms.uGain.value = 1.1 + 0.6 * Math.exp(-Math.max(0, t - W.every) * 3) * (on > 0 ? 1 : 0) + 0.5 * Math.exp(-Math.max(0, t - W.waved2) * 3) * (green > 0 ? 1 : 0);
  });

  // ================= the telescope and the officer =================
  const scope = bigTelescope();
  at(scope, ...SCOPE, 0);
  g.add(scope);
  const SU = scope.userData;
  // aim at the sheet (pure function of t: the model turns slowly)
  const onModel = (t, [lx, ly, lz]) => {
    const a = turnAng(t), x = lx * MS, y = MY + ly * MS, z = lz * MS;
    return [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
  };
  const sheetWorld = (t) => onModel(t, [3.0, HD + 1.5, 0]); // (the telescope's aim: the pilothouse)
  const hatW = (t) => onModel(t, [3.3, HD + 2.37, 0.3]), whistleW = (t) => onModel(t, [-3.0, HD + 5.25, 0]);
  const pivotW = new THREE.Vector3(SCOPE[0], 1.54, SCOPE[2]);
  timed.push((t) => {
    const s = sheetWorld(t), d = new THREE.Vector3(s[0], s[1], s[2]).sub(pivotW);
    SU.pivot.rotation.set(Math.atan2(d.y, Math.hypot(d.x, d.z)), Math.atan2(-d.x, -d.z), 0, 'YXZ');
  });
  // the line of sight: a thin glowing beam from the lens to the sheet
  const beam = M(cyl(0.012, 1, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6d8').multiplyScalar(2.4), transparent: true, opacity: 0, depthWrite: false, fog: false }), { cast: false });
  g.add(beam);
  const lensW = new THREE.Vector3();
  timed.push((t) => {
    const k = smooth((t - W.saw + 0.2) / 0.5);
    beam.visible = k > 0.01;
    if (!beam.visible) return;
    scope.updateWorldMatrix(true, true);
    lensW.copy(SU.lens);
    SU.pivot.children[2].localToWorld(lensW); // the tube group
    g.worldToLocal(lensW);
    const s = new THREE.Vector3(...sheetWorld(t)), dd = s.clone().sub(lensW), L = dd.length() * k;
    beam.position.copy(lensW).addScaledVector(dd.normalize(), L / 2);
    beam.scale.set(1, L, 1);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dd);
    // the beam steps aside for the close-ups of the tiny Smalls (it would cross his face), and comes back for the wide
    const close = smooth((t - W.strawHat2 + 0.35) / 0.3) * (1 - smooth((t - W.every + 0.3) / 0.3));
    beam.material.opacity = 0.85 * (1 - close);
  });
  const cast = makeCast(g);
  const off = cast.add('sentry', actor(SOLDIER), { at: [SCOPE[0] + 0.75, 0, SCOPE[2] + 0.75], yaw: Math.PI + 0.13, face: 'deadpan' });
  off.at(CUT.s7 - 1).lookAt((t) => sheetWorld(t), { dur: W.captain3 - CUT.s7 + 1 });
  off.at(W.saw).face('stern');
  off.at(W.captain3).nod(1).face('calm');
  off.at(W.waved2 - 0.15).wave({ hand: 'R', dur: 1.3, high: 0.9 });
  // decor: two brass stanchions with a rope round the plinth, and two small lamps
  const brick = matte('#9a6a52', 0.85);
  const wall = G(M(rbox(3.4, 0.95, 0.55, 0.04), brick, { at: [0, 0.475, 0] }));
  for (const x of [-1.35, -0.45, 0.45, 1.35]) wall.add(M(rbox(0.5, 0.32, 0.55, 0.03), brick, { at: [x, 1.11, 0] }));
  at(wall, SCOPE[0] + 0.3, 0, SCOPE[2] + 1.55, 0.05);
  g.add(wall);
  // three miniature forts on the water tile, each with a tiny sentry who waves as the beam turns green
  const minis = [];
  for (const [k, ang] of [[0, 0.35], [1, 0.95], [2, 1.55]]) {
    const f = new THREE.Group(), R = 2.7;
    f.add(M(rbox(0.5, 0.22, 0.5, 0.02), brick, { at: [0, 0.11, 0] }));
    for (const [x, z] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) f.add(M(rbox(0.1, 0.07, 0.1, 0.01), brick, { at: [x, 0.255, z] }));
    at(f, Math.cos(ang) * R, MY, Math.sin(ang) * R, -ang);
    g.add(f);
    const sg = new THREE.Group(); sg.scale.setScalar(MS); sg.position.set(0, 0.22, 0); f.add(sg);
    const mc2 = makeCast(sg);
    const sen = mc2.add('mini' + k, actor(SOLDIER), { at: [0, 0, 0], yaw: Math.PI / 2, face: 'stern' });
    sen.at(W.waved2 - 0.1 + k * 0.15).wave({ hand: 'R', dur: 1.4, high: 0.9 }).face('calm');
    minis.push(mc2);
  }
  timed.push((t) => minis.forEach((mc2) => mc2.update(t)));
  // the whistle's jet of steam and a sparkle on the hat
  const steam = puffs();
  g.add(steam.g);
  for (let k = 0; k < 7; k++) { const tb = W.whistle2 - 0.05 + k * 0.08; steam.burst(tb, whistleW(tb), { count: 4, size: 0.16 + k * 0.015, color: '#f4f2ee', life: 1.2, spread: 0.035, opacity: 0.9, seed: 90 + k }); }
  timed.push((t) => steam.update(t));
  for (const [x, z] of [[-3.8, 3.4], [3.8, 3.4], [-4.5, -0.5], [4.5, -0.5]]) g.add(G(M(cyl(0.05, 1.0, 10), brass(0.2), { at: [0, 0.5, 0] }), M(new THREE.SphereGeometry(0.08, 10, 8), brass(0.15), { at: [0, 1.04, 0] }), M(cyl(0.18, 0.05, 16), brass(0.2), { at: [0, 0.025, 0] })).translateX(x).translateZ(z));
  for (const [a, b] of [[[-3.8, 3.4], [3.8, 3.4]], [[-4.5, -0.5], [-3.8, 3.4]], [[4.5, -0.5], [3.8, 3.4]]]) g.add(M(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(a[0], 0.95, a[1]), new THREE.Vector3((a[0] + b[0]) / 2, 0.7, (a[1] + b[1]) / 2), new THREE.Vector3(b[0], 0.95, b[1])), 20, 0.03, 6), matte('#8a1f2c', 0.7)));
  const stars = glint([{ at: [SCOPE[0], 1.66, SCOPE[2] - 0.6], size: 0.5, t0: W.fortWall }, { at: hatW, size: 0.05, t0: W.strawHat2 + 0.05 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  // ================= the flight =================
  const F7 = [CUT.s7, W.hatQ, W.fortWall, W.sentry + 0.3, W.strawHat2, W.folded2 + 0.5, W.heard + 0.25, W.every, W.waved2, CUT.s8];
  const shots = [
    { name: 'reveal: from a fort wall, a sentry sees the captain hat and folded arms and hears the right whistle', from: CUT.s7, to: CUT.s8, in: 'flash', mood: STAGE, shadow: 12, hazeD: 0.004,
      T: F7,
      pos: [[2.5, 1.95, 8.2], [2.3, 1.95, 8.0], [1.4, 2.0, 8.3], onModel(W.sentry + 0.3, [5.5, HD + 4.0, 14]), onModel(W.strawHat2, [4.7, HD + 3.6, 7.9]), onModel(W.folded2, [4.6, HD + 3.4, 7.7]), onModel(W.heard + 0.2, [3.6, HD + 6.6, 6.2]), [1.5, 2.6, 1.6], [3.8, 3.6, 5.2], [4.0, 3.7, 5.4]],
      look: [[0.7, 1.5, 6.8], [0.7, 1.55, 6.7], [0.4, 1.7, 4.0], [0.33, 1.83, 0.4], onModel(W.strawHat2, [3.05, HD + 2.0, 0.3]), onModel(W.folded2, [3.05, HD + 1.4, 0.3]), onModel(W.heard + 0.2, [-3.0, HD + 5.05, 0]), [0.1, 1.9, 0.0], [0.8, 1.35, 1.6], [0.8, 1.35, 1.7]],
      fov: [38, 37, 36, 34, 24, 22, 20, 34, 40, 40], focus: [2.3, 2.1, 4.5, 3.6, 0.92, 0.86, 1.0, 3.1, 4.4, 4.5], K: [35, 35, 30, 50, 30, 30, 40, 60, 60, 60], band: 0.04 },
  ];
  const labels = [
    ['STRAW HAT', { at: (t) => { const p = hatW(t); return [p[0] + 0.05, p[1] + 0.22, p[2] + 0.1]; }, from: W.strawHat2, to: W.folded2 - 0.1, size: 0.05, rim: '#f6c35a' }],
    ['ARMS FOLDED', { at: (t) => { const p = hatW(t); return [p[0] + 0.12, p[1] - 0.3, p[2] + 0.16]; }, from: W.folded2, to: W.heard - 0.05, size: 0.05, rim: '#f6c35a' }],
    ['RIGHT WHISTLE', { at: (t) => { const p = whistleW(t); return [p[0], p[1] + 0.3, p[2]]; }, from: W.whistle2 - 0.1, to: W.every - 0.05, size: 0.05, rim: '#f4f0e6' }],
    ['CAPTAIN', { at: [0.3, 2.9, 0.9], from: W.captain3 - 0.05, to: W.waved2 - 0.1, size: 0.058, rim: '#f6c35a' }],
    ['WAVED THROUGH', { at: [0.3, 2.9, 0.9], from: W.waved2, to: CUT.s8 - 0.05, size: 0.055, rim: '#49d67c', icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
void ink; void glow;
