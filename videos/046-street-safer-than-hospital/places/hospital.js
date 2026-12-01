// 046 place: INSIDE THE HOSPITAL. A long vaulted corridor along z (x -1.8 to 1.8, z 6 to -14) with the door of WARD 1
// (right wall, z = -3.4) and WARD 2 (right wall, z = -9.6), and opposite WARD 1, on the left wall, the door of the
// POST-MORTEM ROOM (x -8.6 to -1.8, z -6.8 to 0.2). Three flights:
//   flight 2 (CUT.s2)  the corridor: two maternity wards, side by side; 1 in 10 and fewer than 1 in 25
//   flight 5 (CUT.s5)  the post-mortem room: Jakob is cut by a student's scalpel
//   flight 7 (CUT.s7, after the riddle)  the post-mortem room to WARD 1: the students cut open the dead, then walk straight over to the
//                      mothers, the dead still on their hands (a green glow); they show their hands at the ward door
// The post-mortem table stands on the line x (z = -3.3), so the camera in the room looks +x, through the room's door,
// across the corridor, into WARD 1's door: one push carries the students' walk. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { SEMMEL, JAKOB, STUDENTS, MIDWIVES, MOTHERS, PROFS, plasterTex, tileTex, bed, autopsyTable, jarShelf, baby } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const H = 3.9, WT = 0.2;
const CX0 = -1.8, CX1 = 1.8, CZ0 = -14, CZ1 = 6; // corridor
const D1 = -3.4, D2 = -9.6, DA = -3.3, DW = 1.4, DH = 2.6; // ward doors, post-mortem door, door width / height
const RX0 = -8.6, RZ0 = -6.8, RZ1 = 0.2; // post-mortem room
const TBL = [-4.7, 0, -3.3]; // the table's centre (long side along z)
const HALL = { ...MOOD.ROOM, sunDir: dir(-70, 34), sun: '#fff0d6', sunI: 2.4, top: '#a8a898', hor: '#efe4c8', gnd: '#5a5248', glow: 0.8, envI: 1.05, haze: '#d8ccb0', hazeD: 0.008, charTint: '#fffaf0', charShadow: [0.68, 0.66, 0.72], bloom: 0.5, exposure: 1.05, sat: 1.06 };
const ROOM = { ...HALL, sunDir: dir(-20, 40), sun: '#fff2dc', sunI: 2.5, exposure: 1.08 };
const between = (t, a, b) => t >= a && t < b;
const SMELL = W.still - 0.55; // "with the dead still on their hands": the glow brightens on "with"

export function buildHospital() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g, { ground: () => 0 });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

  // ---- floors ----
  const tiles = tileTex('#e6dfcf', '#9a5a44', 3, 4); tiles.repeat.set((CX1 - CX0) / 1.2, (CZ1 - CZ0) / 1.2);
  g.add(M(new THREE.PlaneGeometry(CX1 - CX0, CZ1 - CZ0), new THREE.MeshPhysicalMaterial({ map: tiles, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (CZ0 + CZ1) / 2], cast: false }));
  const stoneT = tileTex('#d8d4ca', '#c8c4ba', 5, 3); stoneT.repeat.set(5, 5);
  g.add(M(new THREE.PlaneGeometry(CX0 - RX0, RZ1 - RZ0), new THREE.MeshPhysicalMaterial({ map: stoneT, roughness: 0.35, clearcoat: 0.5 }), { rot: [-Math.PI / 2, 0, 0], at: [(RX0 + CX0) / 2, 0.001, (RZ0 + RZ1) / 2], cast: false }));
  const wardT = F.parquetTex('#9a6a3c', 4); wardT.repeat.set(3, 3);
  g.add(M(new THREE.PlaneGeometry(4, 3.4), mapped(wardT, 0.5), { rot: [-Math.PI / 2, 0, 0], at: [CX1 + 2, 0.001, D1], cast: false }), M(new THREE.PlaneGeometry(4, 3.4), mapped(wardT, 0.5), { rot: [-Math.PI / 2, 0, 0], at: [CX1 + 2, 0.001, D2], cast: false }));

  // ---- the corridor walls ----
  const wallT = plasterTex('#ece2c6', 2); wallT.repeat.set(6, 2);
  const wallM = mapped(wallT, 0.9), dadoM = paint('#6f8a76', { roughness: 0.5, clearcoat: 0.3 }), trimM = paint('#e9e2cc', { roughness: 0.4 });
  const nc = { cast: false };
  // right wall (x = 1.8), doors to WARD 1 and WARD 2
  const rightSegs = [[CZ0, D2 - DW / 2], [D2 + DW / 2, D1 - DW / 2], [D1 + DW / 2, CZ1]];
  for (const [z0, z1] of rightSegs) g.add(box(CX1, CX1 + WT, 0, H, z0, z1, wallM, nc), box(CX1 - 0.02, CX1, 0, 1.1, z0, z1, dadoM, nc), box(CX1 - 0.04, CX1, 1.1, 1.16, z0, z1, trimM, nc));
  for (const dz of [D1, D2]) g.add(box(CX1, CX1 + WT, DH, H, dz - DW / 2, dz + DW / 2, wallM, nc));
  // left wall (x = -1.8), the post-mortem room's door and three tall windows
  const WINZ = [2.8, -8.0, -11.6], WS = 1.0, WB = 3.2, WL = 1.0;
  const leftCuts = [[DA - DW / 2, DA + DW / 2, 0, DH], ...WINZ.map((z) => [z - WL / 2, z + WL / 2, WS, WB])];
  // build the left wall as strips between the openings
  let zs = [CZ0, CZ1, ...leftCuts.flatMap((c) => [c[0], c[1]])].sort((a, b) => a - b);
  for (let i = 0; i < zs.length - 1; i++) {
    const z0 = zs[i], z1 = zs[i + 1], cut = leftCuts.find((c) => z0 >= c[0] - 1e-6 && z1 <= c[1] + 1e-6);
    if (!cut) { g.add(box(CX0 - WT, CX0, 0, H, z0, z1, wallM, nc), box(CX0, CX0 + 0.02, 0, 1.1, z0, z1, dadoM, nc), box(CX0, CX0 + 0.04, 1.1, 1.16, z0, z1, trimM, nc)); continue; }
    if (cut[2] > 0) g.add(box(CX0 - WT, CX0, 0, cut[2], z0, z1, wallM, nc));
    g.add(box(CX0 - WT, CX0, cut[3], H, z0, z1, wallM, nc));
  }
  // window glass, frames and the light beyond
  for (const z of WINZ) {
    g.add(M(new THREE.PlaneGeometry(WL, WB - WS), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4dc').multiplyScalar(1.6) }), { at: [CX0 - WT - 0.05, (WS + WB) / 2, z], rot: [0, Math.PI / 2, 0], cast: false }));
    for (const dy of [0, 0.55, 1.1, 1.65, 2.2]) g.add(box(CX0 - WT, CX0 - 0.02, WS + dy - 0.02, WS + dy + 0.02, z - WL / 2, z + WL / 2, trimM, nc));
    g.add(box(CX0 - WT, CX0 - 0.02, WS, WB, z - 0.02, z + 0.02, trimM, nc), box(CX0 - 0.02, CX0 + 0.12, WS - 0.06, WS, z - WL / 2 - 0.08, z + WL / 2 + 0.08, trimM));
  }
  // vaulted ceiling: a flat top with arched ribs every 2.5 m, and a far end wall with a window
  g.add(box(CX0 - WT, CX1 + WT, H, H + 0.1, CZ0, CZ1, matte('#efe8d8', 0.95), nc));
  for (let z = CZ1 - 1; z > CZ0; z -= 2.5) g.add(M(new THREE.TorusGeometry(1.8, 0.09, 8, 24, Math.PI), trimM, { at: [0, H - 1.8, z], cast: false }));
  g.add(box(CX0 - WT, CX1 + WT, 0, H, CZ0 - WT, CZ0, wallM, nc), M(new THREE.PlaneGeometry(1.2, 2.0), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4dc').multiplyScalar(1.5) }), { at: [0, 2.2, CZ0 + 0.01], cast: false }));
  for (const dy of [0, 0.66, 1.33, 2.0]) g.add(box(-0.6, 0.6, 1.2 + dy - 0.02, 1.2 + dy + 0.02, CZ0, CZ0 + 0.03, trimM, nc));
  // door frames and signs
  const plate = (lines, w = 1.2) => M(new THREE.PlaneGeometry(w, 0.32), mapped(signTex(lines, { w: 768, h: 200, bg: '#f2e8cc', fg: '#2a2430', border: '#2a2430' }), 0.5), { cast: false });
  for (const [dz, name] of [[D1, 'WARD 1'], [D2, 'WARD 2']]) {
    g.add(box(CX1 - 0.06, CX1, 0, DH + 0.1, dz - DW / 2 - 0.1, dz - DW / 2, trimM), box(CX1 - 0.06, CX1, 0, DH + 0.1, dz + DW / 2, dz + DW / 2 + 0.1, trimM), box(CX1 - 0.06, CX1, DH, DH + 0.12, dz - DW / 2 - 0.1, dz + DW / 2 + 0.1, trimM));
    g.add(at(plate([name]), CX1 - 0.03, DH + 0.42, dz, -Math.PI / 2));
  }
  g.add(box(CX0, CX0 + 0.06, 0, DH + 0.1, DA - DW / 2 - 0.1, DA - DW / 2, trimM), box(CX0, CX0 + 0.06, 0, DH + 0.1, DA + DW / 2, DA + DW / 2 + 0.1, trimM), box(CX0, CX0 + 0.06, DH, DH + 0.12, DA - DW / 2 - 0.1, DA + DW / 2 + 0.1, trimM));
  g.add(at(plate(['ANATOMY']), CX0 + 0.03, DH + 0.42, DA, Math.PI / 2));
  // the wards seen through their doors: a little room each, a bed and its mother
  for (const dz of [D1, D2]) {
    g.add(box(CX1 + WT, CX1 + 4, 0, H, dz - 1.7 - WT, dz - 1.7, wallM, nc), box(CX1 + WT, CX1 + 4, 0, H, dz + 1.7, dz + 1.7 + WT, wallM, nc), box(CX1 + 4, CX1 + 4 + WT, 0, H, dz - 1.7, dz + 1.7, wallM, nc), box(CX1 + WT, CX1 + 4, H, H + 0.1, dz - 1.7, dz + 1.7, matte('#efe8d8', 0.95), nc));
    const b = bed({ seed: Math.round(-dz) });
    b.rotation.y = -Math.PI / 2;
    b.position.set(CX1 + 2.7, 0, dz - 0.6);
    g.add(b);
    g.add(at(F.radiator({ w: 1.0 }), CX1 + 3.85, 0, dz + 1.0, -Math.PI / 2));
  }
  // dressing along the corridor: benches, a stretcher, a cabinet, a clock, notices, lamps, a mop bucket, a plant
  const bench = (z) => at(G(M(rbox(1.6, 0.06, 0.4, 0.02), paint('#6a4a30', { roughness: 0.45 }), { at: [0, 0.45, 0] }), M(rbox(1.6, 0.5, 0.05, 0.02), paint('#6a4a30', { roughness: 0.45 }), { at: [0, 0.75, -0.2] }), ...[-0.7, 0.7].map((x) => M(rbox(0.06, 0.45, 0.38, 0.01), paint('#4a3020'), { at: [x, 0.22, 0] }))), CX0 + 0.3, 0, z, Math.PI / 2);
  g.add(bench(0.6), bench(-6.0), bench(-10.4));
  const stretcher = G(M(rbox(0.6, 0.06, 1.9, 0.02), matte('#d8ccaa', 0.85), { at: [0, 0.62, 0] }), ...[-0.28, 0.28].map((x) => M(cyl(0.02, 2.3, 6).rotateX(Math.PI / 2), paint('#6a4a30'), { at: [x, 0.62, 0] })), ...[-0.25, 0.25].flatMap((x) => [-0.8, 0.8].map((z) => M(cyl(0.02, 0.6, 6), paint('#6a4a30'), { at: [x, 0.3, z] }))));
  g.add(at(stretcher, CX1 - 0.45, 0, 1.6));
  g.add(at(F.filingCabinet({ color: '#5a6a5a', h: 1.3 }), CX1 - 0.4, 0, -6.4, -Math.PI / 2), at(F.wallClock(0.24), CX1 - 0.02, 2.95, -6.4, -Math.PI / 2));
  const notice = (z, x, ry, seed) => at(G(M(rbox(0.5, 0.66, 0.02, 0.01), paint('#6a4a30')), M(new THREE.PlaneGeometry(0.44, 0.6), mapped(F.typedTex({ seed, head: 'ORDER' }), 0.8), { at: [0, 0, 0.012], cast: false })), x, 1.7, z, ry);
  g.add(notice(-0.8, CX1 - 0.02, -Math.PI / 2, 3), notice(-12.3, CX1 - 0.02, -Math.PI / 2, 5), notice(-1.6, CX0 + 0.02, Math.PI / 2, 7));
  for (let z = CZ1 - 1; z > CZ0; z -= 5) {
    g.add(M(cyl(0.012, 0.8, 6), iron(), { at: [0, H - 0.4, z] }), M(cyl(0.16, 0.22, 12, 0.1), brass(0.25), { at: [0, H - 0.9, z] }), M(new THREE.SphereGeometry(0.09, 12, 8), glow('#ffd68a', 2.2), { at: [0, H - 1.05, z], cast: false }));
  }
  const bucket = G(M(cyl(0.16, 0.3, 14, 0.13), steel(0.4), { at: [0, 0.15, 0] }), M(cyl(0.012, 1.3, 6), paint('#9a7a52'), { at: [0.1, 0.7, 0], rot: [0, 0, 0.2] }));
  g.add(at(bucket, CX0 + 0.35, 0, -12.8));
  const plant = G(M(cyl(0.2, 0.36, 14, 0.15), paint('#a8503a', { roughness: 0.5 }), { at: [0, 0.18, 0] }), ...[0, 1, 2, 3, 4].map((i) => M(new THREE.SphereGeometry(0.2, 10, 8), matte('#4a7a3a', 0.8), { at: [Math.cos(i * 1.3) * 0.15, 0.55 + (i % 2) * 0.15, Math.sin(i * 1.3) * 0.15] })));
  g.add(at(plant, CX1 - 0.35, 0, -12.9));
  const lampA = new THREE.PointLight('#ffe4b0', 5, 8, 2); lampA.position.set(0, 3.0, -3.0); g.add(lampA);
  const lampB = new THREE.PointLight('#ffe4b0', 4, 8, 2); lampB.position.set(0, 3.0, -9.0); g.add(lampB);

  // ---- the post-mortem room ----
  const roomT = plasterTex('#d8dccc', 9); roomT.repeat.set(4, 2);
  const roomM = mapped(roomT, 0.9);
  // walls: far (x = -8.6), left (z = -6.8) with a tall window, right (z = 0.2); the corridor wall is its fourth
  g.add(box(RX0 - WT, RX0, 0, H, RZ0, RZ1, roomM, nc));
  g.add(box(RX0, CX0 - WT, 0, 1.0, RZ0 - WT, RZ0, roomM, nc), box(RX0, CX0 - WT, 3.3, H, RZ0 - WT, RZ0, roomM, nc), box(RX0, -6.2, 1.0, 3.3, RZ0 - WT, RZ0, roomM, nc), box(-4.2, CX0 - WT, 1.0, 3.3, RZ0 - WT, RZ0, roomM, nc));
  const winR = M(new THREE.PlaneGeometry(2.0, 2.3), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4dc').multiplyScalar(1.5) }), { at: [-5.2, 2.15, RZ0 - WT - 0.05], cast: false });
  winR.userData.floats = true;
  g.add(winR);
  for (const dx of [-0.5, 0.5]) g.add(box(-5.2 + dx - 0.02, -5.2 + dx + 0.02, 1.0, 3.3, RZ0 - WT, RZ0 - 0.02, trimM, nc));
  for (const y of [1.77, 2.53]) g.add(box(-6.2, -4.2, y - 0.02, y + 0.02, RZ0 - WT, RZ0 - 0.02, trimM, nc));
  g.add(box(RX0, CX0 - WT, 0, H, RZ1, RZ1 + WT, roomM, nc));
  g.add(box(RX0 - WT, CX0, H, H + 0.1, RZ0 - WT, RZ1 + WT, matte('#e4e2d8', 0.95), nc));
  for (const [z0, z1] of [[RZ0, RZ1]]) g.add(box(RX0, RX0 + 0.02, 0, 1.4, z0, z1, paint('#b8c4b8', { roughness: 0.3 }), nc));
  // the table on the line, the shelves of jars, a blackboard, a washstand nobody uses, a lamp, a skeleton cabinet
  const table = autopsyTable();
  table.rotation.y = Math.PI / 2;
  table.position.set(...TBL);
  g.add(table);
  g.add(at(jarShelf({ w: 2.4, seed: 3 }), -5.6, 0, RZ1 - 0.22, Math.PI));
  g.add(at(jarShelf({ w: 1.6, seed: 8 }), -3.0, 0, RZ1 - 0.22, Math.PI));
  g.add(at(F.blackboard({ w: 1.8, h: 1.2, seed: 4, draw: (c, w, h) => { c.strokeStyle = 'rgba(240,240,230,0.85)'; c.lineWidth = 5; c.beginPath(); c.ellipse(w * 0.3, h * 0.45, w * 0.12, h * 0.28, 0, 0, 6.28); c.stroke(); c.beginPath(); c.moveTo(w * 0.5, h * 0.3); c.lineTo(w * 0.85, h * 0.3); c.moveTo(w * 0.5, h * 0.5); c.lineTo(w * 0.8, h * 0.5); c.moveTo(w * 0.5, h * 0.7); c.lineTo(w * 0.75, h * 0.7); c.stroke(); } }), RX0 + 0.04, 1.0, -1.4, Math.PI / 2));
  g.add(at(F.smallTable({ w: 0.9, d: 0.5, h: 0.85 }), RX0 + 0.5, 0, -5.4, Math.PI / 2));
  g.add(M(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 20), steel(0.2), { at: [-4.7, H - 0.9, -3.3] }), M(cyl(0.012, 0.88, 6), iron(), { at: [-4.7, H - 0.45, -3.3] }), M(new THREE.SphereGeometry(0.1, 12, 8), glow('#fff0c8', 2.2), { at: [-4.7, H - 0.95, -3.3], cast: false }));
  const lampR = new THREE.PointLight('#fff2d8', 6, 7, 2); lampR.position.set(-4.7, 2.7, -3.3); g.add(lampR);
  const pail = G(M(cyl(0.18, 0.4, 14, 0.15), steel(0.35), { at: [0, 0.2, 0] }));
  g.add(at(pail, -7.6, 0, -6.0), at(G(M(rbox(0.5, 0.9, 0.5, 0.02), paint('#5a3a26', { roughness: 0.5 }), { at: [0, 0.45, 0] }), M(rbox(0.52, 0.04, 0.52, 0.01), brass(0.3), { at: [0, 0.92, 0] })), -7.9, 0, 0.6 - 1.0));
  for (const [x, z] of [[-7.4, -0.2], [-7.0, -0.3]]) g.add(M(rbox(0.32, 1.9, 0.3, 0.02), paint('#4a5a6a', { roughness: 0.45 }), { at: [x, 0.95, z - 0.0] }));
  // a coat rack by the door with two coats
  g.add(at(F.coatStand({ coat: '#3a4a5a', scarf: '#7a2a2a', hat: '#2a2430' }), CX0 - 0.6, 0, RZ1 - 0.4));

  // ================= flight 2: the corridor, the two wards =================
  // a student leads a mother into WARD 1; a midwife waits at WARD 2 with another
  const stuA = add('stuA', STUDENTS[0], { at: [0.4, 0, -8.6], yaw: 0, face: 'calm' });
  const momA = add('momA', MOTHERS[0], { at: [-0.3, 0, -8.2], yaw: 0, face: 'worried' });
  stuA.at(CUT.s2 - 0.5).walkTo([0.55, 0, D1 - 1.3], { speed: 0.9 }).then.walkTo([1.35, 0, D1 - 0.25], { speed: 0.9, yaw: 0.9 }); // round the cabinet
  momA.at(CUT.s2 - 0.3).walkTo([1.15, 0, D1 + 0.45], { speed: 0.85, yaw: 0.6 });
  momA.at(W.ten - 0.2).lookAt([0.2, 1.8, 5], { dur: 2.0 }).face('worried');
  stuA.at(W.died).point([CX1 + 2, 1.2, D1], { hand: 'L', hold: 1.4 });
  const midA = add('midA', MIDWIVES[0], { at: [1.3, 0, D2 + 0.9], yaw: -0.3, face: 'calm' });
  const momB = add('momB', MOTHERS[2], { at: [0.5, 0, D2 + 0.7], yaw: 0.3, face: 'calm' });
  midA.at(-2).lookAt([0.2, 1.4, D2 + 3.5], { dur: 40 }); // 3/4 to the camera, toward the mother
  momB.at(-2).lookAt([1.6, 1.4, D2 + 3.5], { dur: 40 });
  midA.at(W.twentyfive).nod(2);

  // ================= flight 5: Jakob is cut =================
  // behind the table, facing the camera (-x): Jakob, the student with the scalpel; Semmelweis at the end of the table
  const jakob = add('jakob', JAKOB, { at: [TBL[0] + 0.78, 0, TBL[2] - 0.12], yaw: -Math.PI / 2, face: 'calm' });
  const stuJ = add('stuJ', STUDENTS[1], { at: [TBL[0] + 0.72, 0, TBL[2] + 0.55], yaw: -Math.PI / 2 + 0.4, face: 'calm' });
  const semm = add('semm', SEMMEL, { at: [TBL[0] + 0.62, 0, TBL[2] - 0.78], yaw: -Math.PI / 2 - 0.5, face: 'calm' });
  const scalpel = G(M(rbox(0.012, 0.012, 0.12, 0.003), paint('#2a2228')), M(rbox(0.006, 0.014, 0.07, 0.002), steel(0.04), { at: [0, 0, 0.09] }));
  scalpel.scale.setScalar(2.4); // toy scale, so the blade reads in the shot
  g.add(scalpel);
  stuJ.at(-5).hold(scalpel, { hand: 'R', grip: 'pen', carry: [0.4, -0.3, 0.6] });
  const SHEET = [TBL[0] + 0.25, 1.0, TBL[2] + 0.15];
  jakob.at(-5).reach([TBL[0] + 0.3, 0.99, TBL[2] - 0.1], { hand: 'R', hold: W.cut - 0.1 + 5 });
  jakob.at(-5).reach([TBL[0] + 0.28, 0.99, TBL[2] + 0.2], { hand: 'L', hold: W.cut + 5 });
  jakob.at(CUT.s5 - 1).lookAt(SHEET, { dur: W.cut - CUT.s5 + 1 });
  stuJ.at(CUT.s5 - 1).lookAt(SHEET, { dur: 3 });
  stuJ.at(W.students - 0.5).tap([TBL[0] + 0.3, 1.0, TBL[2] + 0.22], [W.cut - 0.05, W.scalpel], { hand: 'R' });
  // the slip: Jakob pulls his hand back and clutches it
  const CLUTCH = [TBL[0] + 0.5, 1.02, TBL[2] - 0.1];
  // the nick reads even with the hands low behind the sheet: the blade flashes as it rises and as it slips (QA r1-3)
  const flash = glint([{ at: [TBL[0] + 0.32, 1.16, TBL[2] + 0.2], size: 0.4, t0: W.students - 0.1 }, { at: [TBL[0] + 0.3, 1.12, TBL[2] + 0.05], size: 0.6, t0: W.cut - 0.04 }]);
  g.add(flash.g);
  timed.push((t) => { flash.g.visible = between(t, CUT.s5, CUT.s8); flash.update(t); });
  jakob.at(W.cut).flinch(0.6).face('shock');
  jakob.at(W.cut + 0.05).reach(CLUTCH, { hand: 'L', hold: 4.2 }).reach([CLUTCH[0] - 0.04, CLUTCH[1] + 0.02, CLUTCH[2] - 0.08], { hand: 'R', hold: 4.2 });
  jakob.at(W.cut + 0.1).lookAt(CLUTCH, { dur: 1.2 });
  jakob.at(W.autopsy).lookAt([TBL[0] - 2.5, 1.6, TBL[2] + 0.1], { dur: 3 }).face('worried');
  jakob.at(W.died2).face('sad');
  stuJ.at(W.cut + 0.1).gasp(1.0).face('worried');
  stuJ.at(W.cut + 0.2).lookAt(jakob, { dur: 4 });
  semm.at(CUT.s5 - 1).lookAt(SHEET, { dur: W.cut - CUT.s5 + 1 });
  semm.at(W.cut + 0.15).lookAt(jakob, { dur: 2.4 }).face('shock');
  semm.at(W.died2).lookAt([TBL[0] - 2.4, 1.6, TBL[2] - 0.6], { dur: 2.2 }).face('worried');

  // ================= flight 7: they cut open the dead, then walk straight over to the mothers =================
  const prof = add('prof', { ...PROFS[0] }, { at: [TBL[0] + 0.2, 0, TBL[2] - 1.3], yaw: -0.2, face: 'stern' });
  const s1 = add('s1', STUDENTS[0], { at: [TBL[0] + 0.78, 0, TBL[2] - 0.28], yaw: -Math.PI / 2 - 0.12, face: 'calm' });
  const s2 = add('s2', STUDENTS[2], { at: [TBL[0] + 0.78, 0, TBL[2] + 0.42], yaw: -Math.PI / 2 + 0.15, face: 'calm' });
  prof.at(CUT.s7 - 1).lookAt(SHEET, { dur: 3 });
  prof.at(W.doctors - 0.1).point(SHEET, { hand: 'R', hold: 1.6 }).says(1.0);
  for (const [s, dz, delay] of [[s1, -0.15, 0], [s2, 0.3, 0.25]]) {
    s.at(-5).reach([TBL[0] + 0.32, 1.0, TBL[2] + dz], { hand: 'R', hold: W.walked - 0.55 + 5 });
    s.at(-5).reach([TBL[0] + 0.3, 1.0, TBL[2] + dz + 0.2], { hand: 'L', hold: W.walked - 0.55 + 5 });
    s.at(CUT.s7 - 1).lookAt([TBL[0] + 0.3, 1.0, TBL[2] + dz], { dur: W.dead - CUT.s7 + 1 });
    s.at(W.dead + 0.1 + delay).lookAt([TBL[0] - 2.4, 1.6, TBL[2]], { dur: 0.6 }).face('smug');
  }
  // the walk: round the table's end, out of the door, straight across the corridor, to WARD 1's door
  const OUT = W.walked - 0.5, V = 2.0;
  s1.at(OUT).walkTo([CX0 - 0.3, 0, DA - 0.25], { speed: V }).then.walkTo([CX1 - 0.55, 0, D1 - 0.3], { speed: V, yaw: -Math.PI / 2 - 0.25 });
  s2.at(OUT + 0.3).walkTo([CX0 - 0.3, 0, DA + 0.3], { speed: V }).then.walkTo([CX1 - 0.6, 0, D1 + 0.38], { speed: V, yaw: -Math.PI / 2 + 0.25 });
  for (const s of [s1, s2]) s.at(OUT + 0.7).lookAt([TBL[0] - 1.5, 1.7, TBL[2]], { dur: 1.0 }).face('smug');
  const momW = add('momW', MOTHERS[1], { at: [CX1 + 0.5, 0, D1 + 0.04], yaw: -Math.PI / 2, face: 'worried' });
  momW.at(-2).lookAt([CX1 - 0.6, 1.3, D1], { dur: 80 });
  const HANDS = SMELL + 0.75;
  for (const s of [s1, s2]) {
    s.at(HANDS).handsUp(1.2, { face: 'smug', high: 0.4 });
    s.at(HANDS - 0.4).lookAt([TBL[0] - 1.5, 1.7, TBL[2]], { dur: 1.6 }).face('smug');
    s.at(W.second2 - 0.2).walkTo([CX1 + 1.4, 0, D1 + (s === s1 ? -0.4 : 0.3)], { speed: 1.6 });
  }
  // the green "smell of the dead" on the students' hands: a glow on each hand, and wisps rising from it
  const glowMats = [];
  const wisp = (sock, seed) => {
    const grp = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#7dff6a').multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false, fog: false });
    glowMats.push(mat);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), mat);
    grp.add(core);
    const bits = [0, 1, 2].map((k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mat); grp.add(m); return { m, k }; });
    sock.add(grp);
    timed.push((t) => { for (const { m, k } of bits) { const ph = (t * 0.7 + k / 3 + seed * 0.13) % 1; m.position.set(0.04 * Math.sin(t * 2.3 + k * 2), 0.04 + ph * 0.28, 0.04 * Math.cos(t * 1.9 + k)); m.scale.setScalar(1 + ph); } });
    return grp;
  };
  const wisps = [s1, s2].flatMap((s, i) => [wisp(s.actor.sockets.handL, i * 2), wisp(s.actor.sockets.handR, i * 2 + 1)]);
  timed.push((t) => {
    const k = ease((t - (W.cutopen - 0.3)) / 0.6) * (0.55 + 0.45 * ease((t - SMELL) / 0.5));
    for (const m of glowMats) m.opacity = 0.75 * k;
  });

  // ---- dust ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.14, color: '#d8ccb4', life: 0.45, spread: 0.14, opacity: 0.18, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  // ---- the flights ----
  const shots = [
    // down the corridor: wide on the two doors; in on WARD 1 (1 in 10); on to WARD 2 (fewer than 1 in 25); back a little
    { name: 'hospital: two maternity wards, side by side', from: CUT.s2, to: CUT.s3, in: 'cut', mood: HALL, shadow: 18, hazeD: 0.008, pace: 'push',
      T: [CUT.s2, W.wards + 0.3, W.ten, W.methods, CUT.s3],
      pos: [[-0.6, 2.3, 6.0], [-0.48, 2.29, 4.8], [-0.34, 2.27, 3.4], [0.0, 2.25, 1.3], [0.0, 2.25, 1.1]], // stops short of the pair at WARD 1
      look: [[0.6, 1.5, -0.5], [0.72, 1.49, -1.7], [0.86, 1.47, -3.1], [1.4, 1.42, -8.5], [1.43, 1.42, -8.8]],
      fov: [44, 44, 42, 42, 42], focus: [8.2, 7.4, 6.9, 6.9, 6.9], K: 55, band: 0.04 },
    // the post-mortem room: the camera pushes in over the sheet to the three faces, then to Jakob as he clutches his hand
    { name: 'hospital: Jakob is cut by a student\'s scalpel', from: CUT.s5, to: CUT.s8, in: 'cut', mood: ROOM, shadow: 12, hazeD: 0.008, pace: 'push',
      T: [CUT.s5, W.cut, W.autopsy + 0.2, W.same2, CUT.s8],
      pos: [[TBL[0] - 3.4, 3.35, TBL[2] - 0.2], [TBL[0] - 2.75, 3.2, TBL[2] - 0.15], [TBL[0] - 2.6, 3.05, TBL[2] - 0.15], [TBL[0] - 2.5, 2.95, TBL[2] - 0.15], [TBL[0] - 2.45, 2.92, TBL[2] - 0.15]], // high, over the sheet, so the scalpel and the hands show
      look: [[TBL[0] + 0.9, 1.25, TBL[2] - 0.2], [TBL[0] + 0.9, 1.2, TBL[2] - 0.05], [TBL[0] + 1.0, 1.3, TBL[2] - 0.15], [TBL[0] + 1.0, 1.45, TBL[2] - 0.2], [TBL[0] + 1.0, 1.47, TBL[2] - 0.2]],
      fov: [48, 48, 46, 46, 46], focusOn: [TBL[0] + 0.85, 1.4, TBL[2] - 0.15], K: 60, band: 0.05 },
    // from the post-mortem room: the students at the table; they walk out of the door and straight across to WARD 1;
    // the camera follows to the door and lands on their glowing hands
    { name: 'hospital: they cut open the dead, then walked straight over to the mothers', from: CUT.s7, to: CUT.s7b, in: 'cut', mood: ROOM, shadow: 14, hazeD: 0.008, pace: 'push', foreground: true,
      T: [CUT.s7, W.dead, W.examine, HANDS - 0.15, W.hands + 0.1, CUT.s7b],
      pos: [[TBL[0] - 3.2, 2.9, TBL[2] - 0.1], [TBL[0] - 2.4, 2.7, TBL[2] - 0.1], [TBL[0] - 1.0, 1.9, TBL[2] - 0.05], [CX0 - 1.25, 1.75, DA - 0.05], [CX0 - 0.95, 1.72, DA - 0.05], [CX0 - 0.95, 1.72, DA - 0.05]],
      look: [[TBL[0] + 1.0, 1.25, TBL[2] - 0.1], [TBL[0] + 1.0, 1.3, TBL[2]], [CX1 - 0.4, 1.35, D1], [CX1 - 0.6, 1.4, D1], [CX1 - 0.6, 1.4, D1], [CX1 - 0.6, 1.4, D1]],
      fov: [40, 38, 36, 32, 30, 30], focus: [4.1, 3.4, 4.2, 3.4, 3.1, 3.1], K: 60, band: 0.05 },
  ];
  const labels = [
    ['1 IN 10 DIED', { at: [CX1 - 0.75, 2.5, D1 + 0.6], from: W.ten, to: CUT.s3 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['UNDER 1 IN 25', { at: [CX1 - 0.7, 2.55, D2 + 0.6], from: W.twentyfive, to: CUT.s3 - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['SCALPEL', { at: [TBL[0] + 0.35, 1.55, TBL[2] + 0.35], from: W.students, to: W.autopsy, size: 0.045, icon: 'x', rim: '#ff6b5a' }],
    ['SAME FEVER', { at: [TBL[0] + 0.9, 1.95, TBL[2] - 0.15], from: W.same2 - 0.1, to: CUT.s8 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['DOCTORS', { at: [TBL[0] + 0.5, 2.2, TBL[2] - 0.2], from: W.doctors, to: W.dead + 0.3, size: 0.055 }],
    ['ON THEIR HANDS', { at: [CX1 - 0.5, 1.95, D1], from: HANDS - 0.1, to: CUT.s7b - 0.05, size: 0.05, icon: 'dot', rim: '#7dff6a' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const hall = between(t, CUT.s2, CUT.s3), jak = between(t, CUT.s5, CUT.s8), walk = between(t, CUT.s7, CUT.s7b);
      const show = { stuA: hall, momA: hall, midA: hall, momB: hall, jakob: jak, stuJ: jak, semm: jak, prof: walk, s1: walk, s2: walk, momW: walk };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      scalpel.visible = jak;
      for (const w of wisps) w.visible = walk;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
