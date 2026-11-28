// 015 place: THE BANK'S BOARDROOM, 1978. A long table runs away from the camera toward a wall of windows over
// Manhattan; the bankers sit down both sides; LeMessurier stands at the head of the table under the windows with the
// desk model of the tower beside him.
// Two visits:
//   s1  0.00-3.70    the hook: "He told a bank that its brand-new skyscraper could blow over in a storm." He points at
//                    the model; on "blow over" it rocks; the bankers gasp on "storm"
//   s4  26.64-29.08  earlier that day: "He could have kept quiet. Instead, he told the bank himself." He hesitates by
//                    the table with his folder, then walks to the head of the table and puts it down on "himself"
// Local space: floor y = 0, back wall (windows) at z = -3.4, side walls x = -3.6 and +3.6 (door in the right wall),
// open toward +z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, metal, canvasTex } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeTower, T } from '../tower.js';
import { shell } from '../room.js';
import { folder, textTex } from '../props.js';
import { LEM } from './office.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

export const BOARD_MOOD = {
  ...MOOD.ROOM, sunDir: dir(-22, 44), sun: '#fff0dc', sunI: 2.4,
  top: '#9aa6bc', hor: '#e6e0d4', gnd: '#4d4642', glow: 0.8, disc: 0, envI: 0.95,
  haze: '#c8c2bc', hazeD: 0.01, charTint: '#fff6ea', charShadow: [0.78, 0.76, 0.82], bloom: 0.5, exposure: 0.62, sat: 1.1,
};
const TOP = 0.76;
const HEAD = [0.05, 0, -2.55]; // where LeMessurier stands
const MODEL = { x: 0.5, z: -1.3, s: 0.0034 };
const FOLDER_AT = [-0.28, TOP + 0.014, -1.72];
const BANKERS = [
  [-1.0, -1.25, Math.PI / 2, { costume: { kind: 'suit', jacket: '#2f3542', tie: '#c44140' }, hair: 'side', hairColor: '#8a8a8a', glasses: true }],
  [1.0, -1.25, -Math.PI / 2, { costume: { kind: 'suit', jacket: '#3d4a66', tie: '#e2b23a' }, hair: 'short', hairColor: '#2b2420', moustache: true }],
  [-1.0, -0.15, Math.PI / 2, { costume: { kind: 'suit', jacket: '#5a4a3c', tie: '#2f6fb0' }, hair: 'bun', hairColor: '#7a4a2a' }],
  [1.0, -0.15, -Math.PI / 2, { costume: { kind: 'suit', jacket: '#2a2a33', tie: '#2e7d4f' }, hair: 'side', hairColor: '#c9c2b8' }],
  [-1.0, 0.95, Math.PI / 2, { costume: { kind: 'suit', jacket: '#4a3a4a', tie: '#c44140' }, hair: 'short', hairColor: '#1c1a20', glasses: true }],
];
const T_GO = W.instead - 0.4, WALK_FROM = [2.35, 0, -2.55];

export function buildBoardroom() {
  const g = new THREE.Group(), timed = [];
  const { g: room } = shell({ x0: -3.6, x1: 3.6, zb: -3.4, zf: 6, h: 3.3, wall: '#bfb5a4', ribbon: { y0: 0.9, y1: 2.7 }, floor: mapped(F.parquetTex('#7a5232', 3), 0.3), door: { z0: 0.6, z1: 1.7, h: 2.3 }, seed: 3 });
  room.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  g.add(room);
  g.add(at(F.rug(3.4, 5.6, { seed: 11, field: '#6a2a2e', border: '#2a2a3a', cream: '#d9c8a2' }), 0, 0, -0.5));
  // CITICORP in brass letters over the windows
  const sign = M(new THREE.PlaneGeometry(2.4, 0.42), new THREE.MeshStandardMaterial({ map: textTex(['CITICORP'], { w: 1024, h: 180, bg: null, fg: '#e8b84a', border: null }), transparent: true, roughness: 0.25, metalness: 0.7 }), { at: [0, 2.98, -3.38], cast: false });
  g.add(sign);

  // ---- the table ----
  const wd = F.wood('#5a2e1c', 31, 0.2, 0.9);
  g.add(M(rbox(1.35, 0.07, 4.0, 0.03), wd, { at: [0, TOP - 0.035, -0.45] }));
  g.add(M(rbox(1.25, 0.05, 3.9, 0.02), F.wood('#3f2014', 32), { at: [0, TOP - 0.1, -0.45] }));
  for (const z of [-1.9, 1.0]) g.add(M(rbox(0.5, TOP - 0.12, 0.5, 0.03), F.wood('#3f2014', 33), { at: [0, (TOP - 0.12) / 2, z] }));
  // things on the table: pads, pens, water, glasses, name cards, an ashtray, a phone at the far end
  const r = rng(5);
  BANKERS.forEach(([x, z], i) => {
    const s = Math.sign(x);
    const pad = F.sheet(F.typedTex({ seed: 60 + i, lines: 8, paper: '#f3eccc' }), 0.22, 0.3);
    pad.position.set(s * 0.42, TOP + 0.003, z); pad.rotation.y = s * Math.PI / 2 + (r() - 0.5) * 0.2;
    g.add(pad);
    g.add(M(cyl(0.006, 0.14, 6), paint('#1c1a20'), { at: [s * 0.32, TOP + 0.008, z + 0.12], rot: [Math.PI / 2, 0.3, 0] }));
    g.add(M(lathe([[0, 0], [0.032, 0], [0.036, 0.11], [0, 0.11]], 12), glass('#d8eef6', 0.35), { at: [s * 0.5, TOP, z - 0.2], cast: false }));
  });
  const jug = M(lathe([[0, 0], [0.07, 0], [0.08, 0.08], [0.06, 0.2], [0.04, 0.26], [0.05, 0.28], [0, 0.28]], 16), glass('#cfe7f0', 0.5), { at: [0.05, TOP, -0.7], cast: false });
  g.add(jug, M(lathe([[0, 0], [0.065, 0], [0.07, 0.1], [0, 0.1]], 16), new THREE.MeshPhysicalMaterial({ color: '#9fd0e6', transparent: true, opacity: 0.35, roughness: 0.1 }), { at: [0.05, TOP + 0.005, -0.7], cast: false }));
  g.add(at(F.telephone(), -0.35, TOP, 1.2, 2.8), at(F.cup('#1981a0'), 0.3, TOP, 0.4, 0.4));
  g.add(M(lathe([[0, 0], [0.09, 0], [0.1, 0.03], [0.07, 0.03], [0.06, 0.015], [0, 0.015]], 18), glass('#e8d6a0', 0.7), { at: [-0.3, TOP, 0.2], cast: false }));
  g.add(at(F.paperStack({ w: 0.26, d: 0.34, h: 0.05, seed: 3 }), -0.35, TOP, -0.9, 0.2));
  // the desk model on its board, at the head of the table
  const base = M(rbox(0.26, 0.03, 0.26, 0.01), F.wood('#b98a55', 4), { at: [MODEL.x, TOP + 0.015, MODEL.z] });
  g.add(base);
  const pivot = new THREE.Group();
  pivot.position.set(MODEL.x, TOP + 0.03, MODEL.z - 0.075);
  g.add(pivot);
  const model = makeTower({ detail: false, church: true });
  model.scale.setScalar(MODEL.s);
  model.position.set(0, 0, 0.075);
  model.rotation.y = 0.5;
  pivot.add(model);
  timed.push((t) => {
    // on "blow over" the model rocks back (away from him) and settles
    const k = t - W.blowOver - 0.05;
    pivot.rotation.x = t < CUT.s2 && k > 0 ? -0.32 * Math.sin(Math.min(k, 0.35) / 0.35 * Math.PI / 2) * Math.exp(-Math.max(0, k - 0.35) * 2.5) * (k < 0.35 ? 1 : Math.cos((k - 0.35) * 9)) : 0;
  });
  // chairs
  const chairAt = (x, z, yaw) => { const c = F.swivelChair({ seat: 0.5, pad: '#2a2430' }); at(c, x, 0, z, yaw + Math.PI); g.add(c); };
  BANKERS.forEach(([x, z, yaw]) => chairAt(x * 1.32, z, yaw));
  chairAt(1.32, 0.95, -Math.PI / 2);

  // ---- round the room ----
  const cred = new THREE.Group();
  cred.add(M(rbox(3.0, 0.75, 0.5, 0.03), wd, { at: [0, 0.375, 0] }));
  for (let i = 0; i < 4; i++) cred.add(M(rbox(0.7, 0.6, 0.02, 0.01), F.wood('#6a3a24', 40 + i), { at: [-1.1 + i * 0.73, 0.4, 0.26] }), at(F.pull(0.12), -1.1 + i * 0.73, 0.55, 0.27));
  cred.add(M(lathe([[0, 0], [0.08, 0], [0.12, 0.15], [0.06, 0.35], [0.08, 0.4], [0, 0.4]], 16), paint('#1f6a8a', { roughness: 0.2 }), { at: [-1.0, 0.75, 0] }));
  for (let i = 0; i < 3; i++) cred.add(M(lathe([[0, 0], [0.045, 0], [0.045, 0.2], [0.015, 0.28], [0.015, 0.32], [0, 0.32]], 12), glass(['#8a4a2a', '#c9a24a', '#2f6a4c'][i], 0.75), { at: [0.8 + i * 0.13, 0.75, 0], cast: false }));
  at(cred, -1.6, 0, -3.1);
  g.add(cred);
  const onLeft = (o, y, z) => { o.position.set(-3.6, y, z); o.rotation.y = Math.PI / 2; g.add(o); };
  const portrait = (c, w, h) => { c.fillStyle = '#4a3a30'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9d6b8'; c.beginPath(); c.arc(w / 2, h * 0.38, w * 0.2, 0, 6.28); c.fill(); c.fillStyle = '#2a2a33'; c.fillRect(w * 0.22, h * 0.62, w * 0.56, h * 0.38); c.fillStyle = '#f4efe2'; c.beginPath(); c.moveTo(w * 0.42, h * 0.62); c.lineTo(w * 0.58, h * 0.62); c.lineTo(w / 2, h * 0.8); c.fill(); };
  onLeft(F.framed(0.7, 0.9, portrait, { gilt: true }), 1.75, -1.6);
  onLeft(F.framed(0.7, 0.9, portrait, { gilt: true, seed: 2 }), 1.75, 0.2);
  onLeft(F.framed(0.9, 0.6, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fa8d0'); gr.addColorStop(1, '#e8d8c0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#5f6c84'; for (let i = 0; i < 9; i++) c.fillRect(i * w / 9, h * (0.35 + (i % 3) * 0.12), w / 11, h); }, { seed: 4 }), 1.75, 2.0);
  const onRight = (o, y, z) => { o.position.set(3.6, y, z); o.rotation.y = -Math.PI / 2; g.add(o); };
  onRight(F.wallClock(0.24), 2.5, -1.4);
  onRight(F.framed(0.8, 0.55, (c, w, h) => { c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f4a8a'; c.font = '800 60px Poppins, sans-serif'; c.textAlign = 'center'; c.fillText('1812', w / 2, h * 0.6); }, { gilt: true }), 1.8, -0.2);
  // a flag on a stand, a tall plant, a coat stand by the door, a side table with a globe
  const flag = new THREE.Group();
  flag.add(M(cyl(0.02, 2.3, 8), brass(0.2), { at: [0, 1.15, 0] }), M(new THREE.SphereGeometry(0.05, 10, 8), brass(0.2), { at: [0, 2.32, 0] }), M(cyl(0.2, 0.06, 16), brass(0.25), { at: [0, 0.03, 0] }));
  const ft = canvasTex(256, 160, (c, w, h) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4efe2' : '#b3262a'; c.fillRect(0, (i * h) / 13, w, h / 13 + 1); } c.fillStyle = '#2a3a6a'; c.fillRect(0, 0, w * 0.42, h * 0.54); });
  const cloth = M(new THREE.PlaneGeometry(0.7, 1.1, 1, 8), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.8, side: THREE.DoubleSide }), { at: [0.06, 1.6, 0.0], rot: [0, 0, 0] });
  const p = cloth.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getY(i) * 5) * 0.05);
  cloth.geometry.computeVertexNormals();
  cloth.rotation.z = -0.1;
  flag.add(cloth);
  at(flag, -3.1, 0, -2.8, 0.5);
  g.add(flag);
  const plant = G(M(lathe([[0, 0], [0.2, 0], [0.24, 0.5], [0, 0.5]], 18), paint('#2a2a33', { roughness: 0.3 })));
  const pr = rng(8);
  for (let i = 0; i < 12; i++) plant.add(M(new THREE.IcosahedronGeometry(0.2 + pr() * 0.1, 0), matte(['#4f7a3c', '#6a8f45', '#3f6a34'][i % 3], 0.8), { at: [(pr() - 0.5) * 0.5, 0.7 + pr() * 1.1, (pr() - 0.5) * 0.5] }));
  g.add(at(plant, -3.0, 0, -2.4));
  g.add(at(F.coatStand({ coat: '#2a2a33' }), 3.15, 0, 2.3));
  g.add(at(F.smallTable({ w: 0.7, d: 0.5, h: 0.7 }), -3.1, 0, 1.4, Math.PI / 2), at(F.globe(), -3.1, 0.7, 1.4));
  const fill = new THREE.PointLight('#fff0dc', 2.4, 9, 2);
  fill.position.set(0.5, 2.9, 1.6);
  g.add(fill);

  // ---- the people ----
  const cast = makeCast(g);
  const lem = cast.add('lem', makeStickman(LEM), { at: HEAD, yaw: 0, face: 'stern' });
  const fo = folder('#2f5f9e');
  g.add(fo);
  fo.position.set(...FOLDER_AT);
  fo.rotation.set(-Math.PI / 2, 0, 0.2);
  // the hook: he points at the model, sweeps his hand across it ("blow over"), and warns them
  lem.at(0).lookAt([0.0, 1.2, 0.4], { dur: 1.6 });
  lem.at(W.skyscraper - 0.45).point([MODEL.x, TOP + 0.45, MODEL.z], { hand: 'L', hold: 0.75 });
  lem.at(W.blowOver - 0.2).lookAt([MODEL.x, TOP + 0.5, MODEL.z], { dur: 0.9 });
  lem.at(W.storm - 0.45).lookAt([0.3, 1.5, 3], { dur: 1.2 }).face('worried');
  lem.at(0.05).says(3.6);
  // s4: earlier, the same room: he stands by the table with his folder, hesitates, then walks to its head
  lem.at(CUT.s4 - 0.02).stand({ at: WALK_FROM, yaw: -1.3 });
  cast.attach(fo, CUT.s4 - 0.02, lem.actor.sockets.handR, { pos: [0, -0.02, 0.06], rot: [-0.2, 0.2, 0] });
  lem.at(CUT.s4 - 0.02).carry({ hand: 'R', carry: [0.4, -0.25, 0.55] });
  lem.at(CUT.s4).face('worried').lookAt([2.55, 1.0, -2.1], { dur: 1.3 });
  lem.at(W.quiet - 0.2).lookAt([3.0, 1.7, 0.9], { dur: 0.6 });
  lem.at(T_GO).walkTo([0.35, 0, -2.5], { speed: 2.2, yaw: 0.15 }).face('stern');
  lem.at(W.himself - 0.32).putDown(fo, FOLDER_AT, { hand: 'R', rot: [-Math.PI / 2, 0, 0.2], dur: 0.3 });
  lem.at(W.toldBank - 0.1).says(1.0);
  // the bankers: seated, hands on the table, watching him; a gasp on "storm"; in s4 they look up as he comes
  const bankers = BANKERS.map(([x, z, yaw, look], i) => {
    const b = cast.add('b' + i, makeStickman(look), { at: [x * 1.32, 0, z], yaw, face: 'calm' });
    b.at(-10).sit({ seat: 0.5 });
    const s = Math.sign(x);
    b.at(-10).reach([s * 0.48, TOP + 0.03, z + 0.15], { hand: s > 0 ? 'R' : 'L', hold: 1e4, in: 0.01 });
    b.at(0).lookAt([HEAD[0], 1.45, HEAD[2]], { dur: W.storm - 0.4 });
    b.at(W.storm - 0.3 + i * 0.05).gasp(1.2);
    b.at(W.storm - 0.25 + i * 0.04).lookAt(i % 2 ? [-1.2, 1.2, z] : [0.4, 1.3, 2.8], { dur: 1.2 });
    b.at(CUT.s4).lookAt(() => { const r0 = lem.rootAt(CUT.s4 + 0.01); return [r0.x, 1.35, r0.z]; }, { dur: T_GO - CUT.s4 + 0.4 });
    b.at(T_GO + 0.4).lookAt(lem, { dur: 2 });
    if (i === 1) b.at(W.himself - 0.1).face('worried');
    return b;
  });
  void bankers;

  const shots = [
    // ONE flight: close on him and the model, then up and back down the table as the bankers gasp
    { name: 'boardroom: he told a bank its skyscraper could blow over', from: CUT.s1, to: CUT.s2, in: 'cut', pace: 'push', mood: BOARD_MOOD, shadow: 6, hazeD: 0.01, band: 0.04,
      T: [CUT.s1, W.skyscraper, W.blowOver + 0.3, W.storm, CUT.s2],
      pos: [[0.85, 1.6, 0.9], [0.75, 1.65, 1.2], [0.5, 1.9, 1.9], [0.3, 2.4, 3.1], [0.25, 2.55, 3.6]],
      look: [[0.15, 1.3, -2.45], [0.18, 1.25, -2.3], [0.1, 1.15, -2.0], [0.0, 1.0, -1.4], [0.0, 0.95, -1.3]],
      fov: [36, 36, 42, 52, 55], focus: [3.5, 3.6, 4.1, 4.9, 5.2], K: 45 },
    // ONE flight: he stands with his folder, then walks to the head of the table and puts it down
    { name: 'boardroom: he could have kept quiet; he told the bank himself', from: CUT.s4, to: CUT.s5, in: 'cut', pace: 'push', mood: BOARD_MOOD, shadow: 6, hazeD: 0.01, band: 0.04,
      // a still-ish frame the walker crosses (ricks-camera rule 4): the camera only pushes in, aimed at the middle of his walk
      T: [CUT.s4, W.quiet, T_GO + 0.5, W.himself, CUT.s5],
      pos: [[-2.5, 1.75, -2.75], [-2.4, 1.75, -2.75], [-2.2, 1.72, -2.72], [-2.0, 1.7, -2.7], [-1.9, 1.7, -2.7]],
      look: [[1.4, 1.2, -2.5], [1.3, 1.2, -2.5], [1.0, 1.2, -2.5], [0.6, 1.2, -2.5], [0.5, 1.2, -2.5]],
      fov: [40, 40, 42, 44, 44], focus: [5.0, 4.8, 4.4, 3.9, 3.8], K: 45 },
  ];
  return {
    g, cast, shots,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
