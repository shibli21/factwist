// 050 place: the COLD LAB under a meat market (CUT.lab to CUT.quebec). One flight, staged in depth along -z:
//   near   Pyke at his easel chart of an iceberg: "build ships from ice" (he points at it, says it)
//   middle the bench with a block of plain ice: a scientist taps it with a hammer on "shatters" and it bursts
//   beyond the freezer trays: two scientists stir wood pulp into the water, then lift out a cloudy block on "pykrete"
//   far    the cold-store doorway: two naval officers step in, laugh at the trays and say their line
// The camera pushes from Pyke past the bench to the trays and on to the doorway.
// Room: floor y = 0, back wall z = -5.2 with the door at x = 0.3; walls at x = -2.6 and 2.6.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, crate } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { shatter, smoke, puffs } from '@kit/toy/fx.js';
import { makeCast, ease } from '@kit/actor';
import { PYKE, SCI_A, SCI_B, SCI_C, NAVY_A, NAVY_B, person, iceBlock, icebergTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const COLDLAB = { ...sunAt(MOOD.DAY, 25, 62), sun: '#eef4ff', sunI: 1.5, top: '#7a8a9a', hor: '#d8e2ea', gnd: '#556070', haze: '#b8c6d2', hazeD: 0.003, charTint: '#f4f8ff', envI: 1.1, bloom: 0.45 };
const BACK = -5.2, LEFT = -2.6, RIGHT = 2.6, DOOR_X = 0.3, DOOR_W = 1.3, DOOR_H = 2.3, WH = 3.2;
const tileTex = (base = '#e4ebee') => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#a9b4ba'; c.fillRect(0, 0, w, h);
  const r = rng(4);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const k = 0.95 + r() * 0.07; c.fillStyle = '#' + new THREE.Color(base).multiplyScalar(k).getHexString(); c.fillRect(x * 32 + 2, y * 32 + 2, 28, 28); }
});
export function hammerProp() {
  return G(M(cyl(0.014, 0.32, 8), matte('#a7774a', 0.6), { at: [0, 0.1, 0] }), M(rbox(0.05, 0.05, 0.13, 0.008), steel(0.3), { at: [0, 0.27, 0] }));
}

export function buildLab() {
  const g = new THREE.Group(), timed = [];

  // ---- the room: wet concrete floor with a drain, tiled walls, a ceiling rail with meat hooks, frosted pipes ----
  const floorT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8d949a'; c.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '60,66,72' : '200,210,216'},${0.05 + r() * 0.12})`; c.beginPath(); c.arc(r() * w, r() * h, 2 + r() * 14, 0, 6.28); c.fill(); } }, { repeat: [4, 4] });
  g.add(M(new THREE.PlaneGeometry(10, 12), mapped(floorT, 0.35, { metalness: 0.1 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  g.add(M(cyl(0.18, 0.012, 20), iron(0.5), { at: [-0.9, 0.006, -0.9], cast: false }));
  const tt = tileTex(); tt.repeat.set(4, 2);
  const wallM = mapped(tt, 0.25, { metalness: 0.05 });
  const wall = (x0, x1, y0, y1) => g.add(M(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.24), wallM, { at: [(x0 + x1) / 2, (y0 + y1) / 2, BACK - 0.12] }));
  wall(LEFT - 0.3, DOOR_X - DOOR_W / 2, 0, WH); wall(DOOR_X + DOOR_W / 2, RIGHT + 0.3, 0, WH); wall(DOOR_X - DOOR_W / 2, DOOR_X + DOOR_W / 2, DOOR_H, WH);
  g.add(M(new THREE.BoxGeometry(0.24, WH, 9), wallM, { at: [LEFT - 0.12, WH / 2, BACK + 4.5] }));
  g.add(M(new THREE.BoxGeometry(0.24, WH, 9), wallM, { at: [RIGHT + 0.12, WH / 2, BACK + 4.5] }));
  // the corridor beyond the door: lit, a far wall
  g.add(M(new THREE.PlaneGeometry(6, 3.2), mapped(tileTex('#d9cfbe'), 0.5), { at: [DOOR_X, 1.6, BACK - 2.6], cast: false }));
  g.add(M(new THREE.PlaneGeometry(6, 3), matte('#7a7470', 0.8), { at: [DOOR_X, 0.001, BACK - 1.3], rot: [-Math.PI / 2, 0, 0], cast: false }));
  const corridor = new THREE.PointLight('#ffe8c8', 4, 5, 2); corridor.position.set(DOOR_X, 2.6, BACK - 1.3); g.add(corridor);
  // the heavy insulated cold-store door, swung open, with its lever latch
  const leaf = new THREE.Group();
  leaf.add(M(rbox(DOOR_W - 0.05, DOOR_H - 0.04, 0.16, 0.02), paint('#d9dcd8', { roughness: 0.4 }), { at: [(DOOR_W - 0.05) / 2, DOOR_H / 2, 0] }));
  leaf.add(M(rbox(0.4, 0.06, 0.06, 0.01), steel(0.3), { at: [DOOR_W - 0.3, 1.1, 0.11] }));
  for (const y of [0.35, 1.9]) leaf.add(M(rbox(0.16, 0.18, 0.08, 0.01), steel(0.3), { at: [0.02, y, 0.06] }));
  leaf.position.set(DOOR_X + DOOR_W / 2, 0, BACK + 0.02);
  leaf.rotation.y = 1.29; // (swung out into the corridor, to the right of the officers' way in)
  g.add(leaf);
  for (const s of [-1, 1]) g.add(M(rbox(0.1, DOOR_H + 0.1, 0.3, 0.02), steel(0.35), { at: [DOOR_X + s * (DOOR_W / 2 + 0.05), DOOR_H / 2, BACK] }));
  g.add(M(rbox(DOOR_W + 0.3, 0.1, 0.3, 0.02), steel(0.35), { at: [DOOR_X, DOOR_H + 0.05, BACK] }));
  g.add(M(new THREE.PlaneGeometry(0.9, 0.3), mapped(canvasTex(256, 86, (c, w, h) => { c.fillStyle = '#f2c54e'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1c22'; c.font = 'bold 40px Arial Black, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('COLD STORE', w / 2, h / 2 + 2); }), 0.5), { at: [DOOR_X, DOOR_H + 0.35, BACK + 0.01], cast: false }));
  // tube lights on chains under the ceiling
  for (const z of [1.2, -1.6, -3.8]) {
    g.add(M(rbox(1.4, 0.08, 0.16, 0.03), paint('#e9ebe6'), { at: [0, 2.9, z] }), M(rbox(1.3, 0.04, 0.1, 0.02), glow('#f4fbff', 2.2), { at: [0, 2.85, z], cast: false }));
    for (const x of [-0.6, 0.6]) g.add(M(cyl(0.006, 0.3, 4), steel(), { at: [x, 3.08, z] }));
    const pl = new THREE.PointLight('#eef6ff', 3.2, 6, 2); pl.position.set(0, 2.7, z); g.add(pl);
  }
  // the meat rail and its hooks along the left wall; a side of beef hung at the back corner
  g.add(M(rbox(0.06, 0.08, 8.5, 0.01), steel(0.3), { at: [LEFT + 0.5, 2.75, BACK + 4.6] }));
  for (let z = BACK + 0.8; z < 3.5; z += 0.55) {
    const hook = G(M(cyl(0.008, 0.3, 6), steel(0.25), { at: [0, -0.15, 0] }), M(new THREE.TorusGeometry(0.05, 0.008, 6, 12, Math.PI * 1.3), steel(0.25), { at: [0, -0.34, 0], rot: [0, Math.PI / 2, 0.5] }));
    hook.userData.floats = true;
    g.add(at(hook, LEFT + 0.5, 2.71, z));
  }
  // frosted pipes along the right wall, a dial thermometer
  for (const y of [2.5, 2.7]) g.add(M(cyl(0.06, 9, 10).rotateX(Math.PI / 2), matte('#eef4f6', 0.6), { at: [RIGHT - 0.12, y, BACK + 4.5] }));
  const therm = G(M(cyl(0.16, 0.05, 24).rotateX(Math.PI / 2), steel(0.3), { at: [0, 0, 0.025] }), M(new THREE.CircleGeometry(0.14, 24), mapped(canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f4f1e6'; c.beginPath(); c.arc(64, 64, 62, 0, 6.28); c.fill(); c.strokeStyle = '#1d1c22'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28; c.beginPath(); c.moveTo(64 + 50 * Math.cos(a), 64 + 50 * Math.sin(a)); c.lineTo(64 + 58 * Math.cos(a), 64 + 58 * Math.sin(a)); c.stroke(); } c.fillStyle = '#2f5f9e'; c.font = 'bold 22px Arial'; c.textAlign = 'center'; c.fillText('-16°C', 64, 92); c.strokeStyle = '#b3262a'; c.lineWidth = 4; c.beginPath(); c.moveTo(64, 64); c.lineTo(30, 40); c.stroke(); }), 0.6), { at: [0, 0, 0.052], cast: false }));
  at(therm, -1.4, 1.75, BACK + 0.01);
  g.add(therm);
  // chalkboard on the back wall: the recipe
  const board = F.blackboard({ w: 1.3, h: 0.9, draw: (c, w, h) => { c.fillStyle = '#f0ede2'; c.font = 'bold 84px Georgia, serif'; c.textAlign = 'center'; c.fillText('ICE + WOOD PULP', w / 2, h * 0.3); c.font = 'bold 110px Georgia, serif'; c.fillStyle = '#f0d67a'; c.fillText('14%', w / 2, h * 0.62); c.font = 'italic 64px Georgia, serif'; c.fillStyle = '#f0ede2'; c.fillText('freeze at -16°C', w / 2, h * 0.86); } });
  at(board, 1.65, 1.6, BACK + 0.01);
  g.add(board);
  // crates of pulp and stacked sacks, a sack trolley, ice blocks stacked by the wall
  g.add(at(crate(0.7, 3, '#a9855a'), 2.0, 0, -3.6, 0.2), at(crate(0.6, 4, '#9a7a4e'), 2.0, 0.7, -3.6, -0.3), at(crate(0.7, 5, '#a9855a'), 2.05, 0, -2.7, 0.1));
  const sackM = matte('#c9b48a', 0.95);
  for (let i = 0; i < 5; i++) g.add(M(new THREE.SphereGeometry(0.3, 12, 8), sackM, { at: [-1.75 + (i % 3) * 0.42, 0.2 + Math.floor(i / 3) * 0.32, -2.3 - (i % 2) * 0.15], scale: [1, 0.62, 0.72] }));
  g.add(M(new THREE.PlaneGeometry(0.4, 0.2), mapped(canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#c9b48a'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a3a22'; c.font = 'bold 26px Georgia'; c.textAlign = 'center'; c.fillText('PULP', w / 2, h * 0.62); }), 0.9), { at: [-1.75, 0.22, -2.07], cast: false }));
  for (let i = 0; i < 3; i++) { const b = iceBlock({ w: 0.5, h: 0.4, d: 0.42, kind: 'ice', seed: 20 + i }); at(b, 1.95, i * 0.4, 0.9, 0.1 * i); g.add(b); }

  // ---- near: the easel with the iceberg chart ----
  const easel = F.easel({ w: 0.9, h: 1.15, bottom: 0.65, lean: 0.12 });
  at(easel, -1.6, 0, 1.15, 0.55);
  g.add(easel);
  easel.userData.board.add(M(new THREE.PlaneGeometry(0.8, 1.0), mapped(icebergTex(), 0.8), { at: [0, 0, 0.014], cast: false }));

  // ---- middle: the bench and the block of plain ice ----
  const bench = F.smallTable({ w: 1.1, d: 0.6, h: 0.86, shelf: true });
  at(bench, 0.62, 0, 0.05);
  g.add(bench);
  const BT = 0.86;
  const plain = iceBlock({ w: 0.42, h: 0.34, d: 0.34, kind: 'ice', seed: 3 });
  at(plain, 0.72, BT + 0.005, 0.12, 0.2);
  g.add(plain);
  const ham = hammerProp();
  g.add(ham);

  // ---- beyond: the freezer trays on a low steel table ----
  const TT = 0.72, TRAY_Z = -1.9;
  const table = new THREE.Group();
  table.add(M(rbox(1.7, 0.05, 0.8, 0.01), steel(0.3), { at: [0, TT - 0.025, 0] }));
  for (const x of [-0.8, 0.8]) for (const z of [-0.35, 0.35]) table.add(M(cyl(0.025, TT - 0.05, 8), steel(0.3), { at: [x, (TT - 0.05) / 2, z] }));
  table.add(M(rbox(1.6, 0.03, 0.7, 0.01), steel(0.35), { at: [0, 0.18, 0] }));
  at(table, 0, 0, TRAY_Z);
  g.add(table);
  const tray = (x) => {
    const t = new THREE.Group(), sm = steel(0.22);
    t.add(M(rbox(0.66, 0.012, 0.5, 0.004), sm, { at: [0, 0.006, 0] }));
    for (const s of [-1, 1]) { t.add(M(rbox(0.66, 0.12, 0.012, 0.004), sm, { at: [0, 0.06, s * 0.25] })); t.add(M(rbox(0.012, 0.12, 0.5, 0.004), sm, { at: [s * 0.33, 0.06, 0] })); }
    at(t, x, TT, TRAY_Z);
    g.add(t);
    return t;
  };
  tray(-0.38); tray(0.38);
  // the left tray: water clouding with pulp as it is stirred
  const waterM = new THREE.MeshPhysicalMaterial({ color: '#9fc8d6', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.85 });
  const water = M(new THREE.BoxGeometry(0.63, 0.08, 0.47), waterM, { at: [-0.38, TT + 0.05, TRAY_Z], cast: false });
  g.add(water);
  const cloudy = new THREE.Color('#cdbf9e'), clear = new THREE.Color('#9fc8d6');
  timed.push((t) => { waterM.color.copy(clear).lerp(cloudy, ease((t - W.froze) / 2.2)); });
  const paddle = G(M(cyl(0.012, 0.6, 8), matte('#b08a5a', 0.6), { at: [0, 0.1, 0] }), M(rbox(0.07, 0.14, 0.012, 0.004), matte('#b08a5a', 0.6), { at: [0, -0.24, 0] }));
  g.add(paddle);
  paddle.userData.floats = true; // (held, or laid across the tray rims)
  paddle.position.set(-0.36, TT + 0.3, TRAY_Z - 0.12); paddle.rotation.z = 0.3; // (leaning in the left tray)
  // the right tray: the cloudy pykrete block, lifted out on "pykrete"
  const pyk = iceBlock({ w: 0.5, h: 0.12, d: 0.4, kind: 'pyk', seed: 4 });
  g.add(pyk);
  const LIFT0 = W.called - 0.2, LIFT1 = W.pykrete + 0.3;
  const DOWN0 = W.melt - 0.3, DOWN1 = W.lunch + 0.2;
  const pykY = (t) => TT + 0.013 + 0.32 * ease((t - LIFT0) / (LIFT1 - LIFT0)) * (1 - ease((t - DOWN0) / (DOWN1 - DOWN0)));
  timed.push((t) => pyk.position.set(0.38, pykY(t), TRAY_Z));
  // a scoop of pulp in a bucket by the table, a ladle hanging, steam-like cold mist off the trays
  const bucket = G(M(cyl(0.16, 0.3, 16, 0.13), steel(0.3), { at: [0, 0.15, 0] }), M(cyl(0.15, 0.02, 16), matte('#c9b48a', 0.9), { at: [0, 0.27, 0] }));
  g.add(at(bucket, -1.05, 0, TRAY_Z + 0.25));
  const mist = smoke({ at: [0, TT + 0.12, TRAY_Z], rate: 4, life: 4, rise: 0.08, drift: [0.05, 0.08], size: [0.4, 1.1], color: '#f4f8fc', opacity: 0.18, seed: 5, soft: true, spread: 1.2 });
  g.add(mist.g); timed.push((t) => mist.update(t));

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  // Pyke at his chart: to camera, then points at the iceberg and says it
  const pyke = cast.add('pyke', person(PYKE), { at: [-0.85, 0, 1.75], yaw: 0.35, face: 'smug' });
  const chartPt = () => { easel.userData.board.updateWorldMatrix(true, false); return easel.userData.board.localToWorld(new THREE.Vector3(0, 0.05, 0.05)).sub(g.getWorldPosition(new THREE.Vector3())).toArray(); };
  pyke.at(-5).lookAt([0.6, 1.6, 4.5], { dur: 5 + W.build - 0.4 });
  pyke.at(W.build - 0.45).point(chartPt, { hand: 'R', hold: 1.6 }).lookAt([0.4, 1.6, 4.6], { dur: 1.8 }).face('smug');
  pyke.at(W.build - 0.05).says(0.85);
  pyke.at(W.but).lookAt([0.72, 1.1, 0.1], { dur: 9 }).face('think');
  // scientist A at the bench: hammer in hand, one tap and the block bursts
  const sa = cast.add('sciA', person(SCI_A), { at: [1.32, 0, 0.02], yaw: -1.2, face: 'calm' });
  sa.at(-5).hold(ham, { hand: 'R', grip: 'tool', carry: [0.4, -0.5, 0.3] });
  sa.at(-5).lookAt([0.72, BT + 0.2, 0.12], { dur: 30 });
  const TAP = W.shatters - 0.08;
  sa.at(W.plain - 0.3).hammer([0.82, BT + 0.38, 0.12], { hand: 'R', times: [TAP], lift: 0.6 });
  sa.at(TAP + 0.1).flinch(0.6).face('shock', 1.0);
  sa.at(TAP + 1.2).face('worried');
  // scientists B and C at the trays: B stirs the pulp in; both lift the cloudy block out
  const sb = cast.add('sciB', person(SCI_B), { at: [-0.22, 0, TRAY_Z - 0.5], yaw: 0.05 });
  const sc = cast.add('sciC', person(SCI_C), { at: [0.48, 0, TRAY_Z - 0.52], yaw: -0.05 });
  const stir = (t) => { const a = (t - W.froze) * 6; return [-0.4 + 0.09 * Math.cos(a), TT + 0.32, TRAY_Z - 0.12 + 0.07 * Math.sin(a)]; };
  sb.at(-5).lookAt([-0.38, TT, TRAY_Z], { dur: 40 });
  sb.at(W.team - 0.4).pickUp(paddle, { hand: 'R', grip: 'tool', dur: 0.35 });
  sb.at(W.team + 0.1).reach(stir, { hand: 'R', hold: LIFT0 - W.team - 0.6, in: 0.3 });
  sb.at(W.p14).face('think');
  sc.at(-5).lookAt([0.38, TT, TRAY_Z], { dur: 40 });
  // (paddle laid across the left tray before the lift)
  sb.at(LIFT0 - 0.55).putDown(paddle, [-0.62, TT + 0.13, TRAY_Z - 0.12], { hand: 'R', rot: [0, 0, Math.PI / 2], dur: 0.3 });
  const side = (s) => (t) => [0.38 + s * 0.27, pykY(t) + 0.06, TRAY_Z];
  sb.at(LIFT0 - 0.2).reach(side(-1), { hand: 'L', hold: DOWN1 + 0.3 - LIFT0, in: 0.25 });
  sc.at(LIFT0 - 0.2).reach(side(1), { hand: 'L', hold: DOWN1 + 0.3 - LIFT0, in: 0.25 });
  sb.at(W.pykrete).lookAt([0.3, 1.6, 2], { dur: 1.2 }).face('smug');
  sc.at(W.pykrete).lookAt([0.3, 1.6, 2], { dur: 1.2 }).face('smug');
  sb.at(W.laughed + 0.1).lookAt([0.3, 1.2, 0.5], { dur: 3.5 }).face('worried');
  sc.at(W.laughed + 0.1).lookAt([0.3, 1.2, 0.5], { dur: 3.5 }).face('stern');
  // the naval officers step in from the corridor, laugh, and one says the line
  const na = cast.add('navyA', person(NAVY_A), { at: [DOOR_X - 0.2, 0, BACK - 1.6], yaw: 0, face: 'smug' });
  const nb = cast.add('navyB', person(NAVY_B), { at: [DOOR_X + 0.15, 0, BACK - 2.2], yaw: 0, face: 'smug' });
  na.at(W.officers - 1.6).walkTo([DOOR_X - 0.35, 0, BACK + 0.85], { speed: 1.5, yaw: 0.1 });
  nb.at(W.officers - 1.4).walkTo([DOOR_X + 0.55, 0, BACK + 0.65], { speed: 1.5, yaw: -0.15 });
  na.at(W.laughed - 0.1).laugh(1.0).face('laugh');
  nb.at(W.laughed - 0.05).laugh(1.3).face('laugh');
  na.at(W.shipofice - 0.25).point([0.38, TT + 0.3, TRAY_Z], { hand: 'R', hold: 1.6 }).face('smug');
  na.at(W.shipofice).says(W.lunch + 0.35 - W.shipofice);
  na.at(W.shipofice).lookAt([0.2, 1.5, 0.5], { dur: 2.2 });
  nb.at(W.melt).laugh(0.9);
  nb.at(W.shipofice).lookAt([0.2, 1.5, 0.5], { dur: 2.2 });

  // the plain block bursts on the tap
  const sh = shatter();
  sh.burst(TAP + 0.02, [0.72, BT + 0.17, 0.12], { count: 140, size: 0.05, speed: 1.6, life: Infinity, floor: BT + 0.004, seed: 4, dust: 6, dustSize: 0.35 });
  g.add(sh.g);
  timed.push((t) => { plain.visible = t < TAP + 0.02; sh.update(t); });
  const dust = puffs(); g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.2, color: '#d6dde2', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  const shots = [
    { name: 'lab: Pyke and his iceberg, the ice that shatters, the pulp, the officers', from: CUT.lab, to: CUT.quebec, in: 'whip', mood: COLDLAB, shadow: 8, pace: 'push',
      T: [CUT.lab, W.build, W.plain, W.shatters + 0.7, W.team + 0.4, W.pykrete - 0.4, W.laughed + 0.5, W.lunch, CUT.quebec],
      pos: [[0.0, 1.62, 4.9], [-0.05, 1.6, 4.35], [0.25, 1.62, 2.8], [0.22, 1.72, 2.45], [0.15, 2.0, 1.3], [0.0, 2.05, 0.9], [0.05, 2.15, 0.45], [0.05, 2.15, 0.2], [0.05, 2.15, 0.15]],
      look: [[-0.35, 1.28, 1.0], [-0.4, 1.3, 1.0], [0.55, 1.1, 0.05], [0.55, 1.08, 0.05], [0.3, 0.95, TRAY_Z], [0.15, 1.08, TRAY_Z - 0.5], [0.2, 1.35, BACK + 0.9], [0.2, 1.4, BACK + 0.8], [0.2, 1.4, BACK + 0.8]],
      fov: [40, 40, 40, 40, 42, 42, 46, 46, 46], focus: [3.6, 3.1, 2.8, 2.6, 3.5, 3.0, 5.0, 5.2, 5.2], K: 14, band: 0.06 },
  ];
  const labels = [
    ['GEOFFREY PYKE', { at: [-0.8, 2.15, 1.75], from: W.pyke - 0.05, to: W.but - 0.1, size: 0.05 }],
    ['SHATTERS', { at: [0.6, BT + 0.75, 0.12], from: W.shatters + 0.05, to: W.team - 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['14% WOOD PULP', { at: [-0.38, TT + 0.75, TRAY_Z], from: W.p14, to: W.called - 0.1, size: 0.05, icon: 'dot' }],
    ['PYKRETE', { at: (t) => [0.38, pykY(t) + 0.45, TRAY_Z], from: W.pykrete, to: W.officers + 0.25, size: 0.06, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
void glass;
