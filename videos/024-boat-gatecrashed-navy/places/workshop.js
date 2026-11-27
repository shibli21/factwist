// 024 place: THE WORKS on the Tyne, a long brick shop with a glazed back wall. Two bays along x:
//   BAY A  x = -10 to 6   flight 2 (CUT.s2): Parsons by his turbine on its test stand; the piston engine beside it
//   BAY B  x = 10 to 40   flight 4 (CUT.s4): Turbinia on a cradle, re-engined: three turbines going in on the crane
// The camera side is +z (open); the back wall is at z = -7. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, drum, crate, ladder, concreteTex, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, sparks, glint } from '@kit/toy/fx.js';
import { blackboard, wallClock, pendant, smallTable, filingCabinet, CHALK } from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { turbineStand, casingTop, turbineUnit, pistonEngine, boiler, crane, spinAngle } from '../machines.js';
import { makeTurbinia } from '../ships.js';
import { PARSONS, MECH, MECH2, spanner, SPANNER_GRIP } from '../crew.js';
import timing from '../timing.json';
import { rt } from '../retime.js';

const { W, CUT } = timing;
const WORKS = { ...MOOD.ROOM, top: '#a69482', hor: '#efdcbc', gnd: '#5a4a3e', sunI: 2.4, envI: 1.0, hazeD: 0.006, haze: '#cdb79a', bloom: 0.6, exposure: 0.9 };
const SUN = sunAt(WORKS, 28, 38);
const BACK = -7, LEN = [-16, 44];
const TURB = [2.2, 0, -1.6]; // the turbine stand
const ENG = [-5.6, 0, -2.2]; // the piston engine
const HULL = [28, 2.35, 0]; // Turbinia on her cradle
const DROP = [rt(26.6), rt(29.0)]; // the turbine is lowered into her

// brick wall texture
function brickTex(seed, repeat) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#c9b8a2'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) {
      col.set('#9a4e38').offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect((x + (y % 2) * 0.5) * 64 + 3, y * 32 + 3, 58, 26);
    }
  }, { repeat });
}

export function buildWorkshop() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ================= the shop =================
  const floor = M(new THREE.PlaneGeometry(LEN[1] - LEN[0], 22), mapped(concreteTex(6, 1.5), 0.9), { rot: [-Math.PI / 2, 0, 0], at: [(LEN[0] + LEN[1]) / 2, 0, 4], cast: false });
  floor.material.map.repeat.set((LEN[1] - LEN[0]) / 3, 22 / 3);
  g.add(floor);
  const wallM = mapped(brickTex(3, [(LEN[1] - LEN[0]) / 4, 3]), 0.92);
  g.add(M(new THREE.PlaneGeometry(LEN[1] - LEN[0], 10), wallM, { at: [(LEN[0] + LEN[1]) / 2, 5, BACK], cast: false }));
  const endM = mapped(brickTex(4, [4, 3]), 0.92);
  g.add(M(new THREE.PlaneGeometry(22, 10), endM, { at: [LEN[0], 5, 4], rot: [0, Math.PI / 2, 0], cast: false }));
  // tall windows along the back wall: daylight panes, cream frames, glazing bars
  const frame = paint('#e9dfc8', { roughness: 0.45 }), pane = glow('#e6eef0', 1.15);
  for (let x = LEN[0] + 3; x < LEN[1] - 1; x += 4.2) {
    if (x > -8.5 && x < -6.5) continue;
    g.add(M(new THREE.PlaneGeometry(2.2, 3.6), pane, { at: [x, 4.6, BACK + 0.02], cast: false }));
    g.add(M(rbox(2.5, 0.16, 0.2, 0.03), frame, { at: [x, 2.72, BACK + 0.1] }), M(rbox(2.5, 0.16, 0.2, 0.03), frame, { at: [x, 6.48, BACK + 0.1] }));
    for (const dx of [-1.17, -0.39, 0.39, 1.17]) g.add(M(rbox(dx === -1.17 || dx === 1.17 ? 0.14 : 0.05, 3.7, 0.08, 0.01), frame, { at: [x + dx, 4.6, BACK + 0.06] }));
    for (const y of [3.5, 4.6, 5.7]) g.add(M(rbox(2.3, 0.05, 0.08, 0.01), frame, { at: [x, y, BACK + 0.06] }));
  }
  // roof trusses, purlins, the crane rails
  const truss = iron(0.45);
  for (let x = LEN[0] + 2; x < LEN[1]; x += 5) {
    g.add(M(rbox(0.18, 0.22, 22, 0.02), truss, { at: [x, 8.6, 4] }));
    for (const s of [-1, 1]) g.add(M(rbox(0.12, 0.12, 11.5, 0.02), truss, { at: [x, 9.9, 4 + s * 5.4], rot: [s * 0.22, 0, 0] }));
    g.add(M(rbox(0.1, 2.4, 0.1, 0.02), truss, { at: [x, 9.8, 4] }));
  }
  for (const z of [-6.5, -2, 2.5]) g.add(M(rbox(LEN[1] - LEN[0], 0.14, 0.14, 0.02), truss, { at: [(LEN[0] + LEN[1]) / 2, 8.5 + 0.0 * z, z] }));
  g.add(M(rbox(LEN[1] - LEN[0], 0.35, 0.3, 0.03), paint('#5a5f6e'), { at: [(LEN[0] + LEN[1]) / 2, 7.6, -5.2] }));
  // gas pendants down the shop
  for (let x = LEN[0] + 4; x < LEN[1]; x += 7) { const p = pendant({ drop: 2.4, r: 0.22 }); p.position.set(x, 8.5, 1.4); g.add(p); }
  // signs over each bay
  const sign = (lines, x, w) => {
    const s = G(M(rbox(w + 0.2, 1.1, 0.1, 0.04), paint('#2f5d50'), { at: [0, 0, 0] }), M(new THREE.PlaneGeometry(w, 0.9), new THREE.MeshStandardMaterial({ map: signTex(lines, { w: 1024, h: Math.round((1024 * 0.9) / w), bg: '#2f5d50', fg: '#f6c35a', border: '#f6c35a' }), roughness: 0.5 }), { at: [0, 0, 0.06], cast: false }));
    s.position.set(x, 7.25, BACK + 0.25);
    g.add(s);
  };
  sign(['C. A. PARSONS & CO.  HEATON WORKS'], 1.2, 8.6);
  sign(['MARINE STEAM TURBINE CO.'], 24, 7.2);

  // ================= BAY A: the turbine and the piston engine =================
  const tur = turbineStand();
  at(tur, ...TURB);
  g.add(tur);
  const top = casingTop();
  at(top, TURB[0] + 0.2, 0, TURB[2] + 2.0);
  top.position.y = 0.05;
  top.rotation.x = 0;
  g.add(G(M(rbox(3.4, 0.16, 0.5, 0.03), mapped(plankTex('#a8865a', 3, 3), 0.85), { at: [TURB[0] + 4.25, 0.08, TURB[2] + 0.6], rot: [0, Math.PI / 2, 0] }), M(rbox(3.4, 0.16, 0.5, 0.03), mapped(plankTex('#a8865a', 5, 3), 0.85), { at: [TURB[0] + 5.15, 0.08, TURB[2] + 0.6], rot: [0, Math.PI / 2, 0] })));
  top.position.set(TURB[0] + 4.7, 0.84, TURB[2] + 0.6);
  top.rotation.y = Math.PI / 2;
  top.rotation.x = Math.PI; // set down upside-up on two baulks: its open side up
  g.add(top);
  const eng = pistonEngine();
  at(eng, ...ENG, 0.25);
  g.add(eng);
  const boil = boiler();
  at(boil, TURB[0] - 3.4, 0, BACK + 1.6);
  g.add(boil);
  // a steam main from the boiler to the turbine inlet, and one to the engine
  const inlet = tur.userData.inlet;
  g.add(M(pipe([[TURB[0] - 3.4 + 0.5, 2.6, BACK + 1.9], [TURB[0] - 2.2, 3.1, BACK + 2.6], [TURB[0] + inlet[0], TURB[1] + inlet[1] + 0.55, TURB[2] + inlet[2] - 0.9]], 0.09, 12, 40), steel(0.3)));
  g.add(M(pipe([[TURB[0] - 3.9, 2.4, BACK + 1.7], [ENG[0] + 1.6, 3.9, BACK + 3.2], [ENG[0] + 1.1, 3.7, ENG[2] - 0.6]], 0.08, 12, 40), steel(0.3)));
  // the workbench along the wall: a vice, tools, a lathe, a drawing table, a blackboard, a clock, shelves
  const bench = G(M(rbox(5, 0.12, 1.0, 0.03), mapped(plankTex('#8a6a44', 8, 6), 0.8), { at: [0, 0.95, 0] }), M(rbox(4.8, 0.06, 0.9, 0.02), mapped(plankTex('#8a6a44', 9, 6), 0.85), { at: [0, 0.3, 0] }));
  for (const x of [-2.3, 2.3]) for (const z of [-0.4, 0.4]) bench.add(M(rbox(0.1, 0.95, 0.1, 0.02), matte('#6a4a30', 0.8), { at: [x, 0.47, z] }));
  bench.add(M(rbox(0.3, 0.2, 0.25, 0.03), paint('#2f5d50'), { at: [-1.6, 1.12, 0.3] }), M(cyl(0.02, 0.4, 8).rotateZ(Math.PI / 2), steel(0.3), { at: [-1.6, 1.14, 0.5] }));
  for (let i = 0; i < 5; i++) bench.add(M(rbox(0.06, 0.3 + i * 0.04, 0.02, 0.01), steel(0.3), { at: [0.6 + i * 0.25, 1.6 + i * 0.02, -0.46] }));
  bench.add(M(rbox(2.2, 1.0, 0.04, 0.02), matte('#7a5a3a', 0.85), { at: [1.1, 1.75, -0.49] }));
  bench.add(at(drum('#c44140', 0.4, 0.12), 1.8, 1.01, 0.1), at(drum('#1981a0', 0.3, 0.1), 2.1, 1.01, 0.25));
  at(bench, -10.5, 0, BACK + 0.55);
  g.add(bench);
  const lathe = G(M(rbox(2.6, 0.18, 0.5, 0.03), iron(0.4), { at: [0, 0.95, 0] }), M(rbox(0.5, 0.5, 0.5, 0.05), paint('#2f5d50'), { at: [-1.1, 1.25, 0] }), M(rbox(0.3, 0.35, 0.4, 0.04), paint('#2f5d50'), { at: [1.0, 1.2, 0] }), M(cyl(0.05, 1.6, 10).rotateZ(Math.PI / 2), steel(0.2), { at: [0, 1.25, 0] }));
  for (const x of [-1.1, 1.1]) lathe.add(M(rbox(0.3, 0.9, 0.4, 0.04), iron(0.4), { at: [x, 0.45, 0] }));
  at(lathe, 7.8, 0, BACK + 1.2);
  g.add(lathe);
  const bb = blackboard({ w: 2.4, h: 1.5, seed: 5, draw: (c, w, h) => {
    c.strokeStyle = '#f2efe4'; c.fillStyle = '#f2efe4'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(w * 0.1, h * 0.55); c.lineTo(w * 0.9, h * 0.55); c.stroke();
    for (let i = 0; i < 9; i++) { const x = w * (0.16 + i * 0.08), hh = h * (0.1 + i * 0.012); c.beginPath(); c.moveTo(x, h * 0.55 - hh); c.lineTo(x + w * 0.03, h * 0.55 + hh); c.stroke(); }
    c.font = `${h * 0.12}px ${CHALK}`; c.fillText('STEAM  →', w * 0.08, h * 0.2); c.fillText('ROTOR', w * 0.62, h * 0.88);
  } });
  at(bb, -3.6, 4.0, BACK + 0.03);
  g.add(bb);
  const clock = wallClock(0.32);
  at(clock, 5.2, 5.4, BACK + 0.02);
  g.add(clock);
  const table = smallTable({ w: 1.6, d: 0.9, h: 0.95 });
  at(table, -1.4, 0, BACK + 3.0, 0.2);
  g.add(table);
  g.add(M(new THREE.PlaneGeometry(1.2, 0.7), new THREE.MeshStandardMaterial({ map: canvasTex(512, 300, (c, w, h) => {
    c.fillStyle = '#2b5c9a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8f0ff'; c.lineWidth = 3;
    c.strokeRect(30, 60, w - 60, h - 120); for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(60 + i * 50, 60); c.lineTo(80 + i * 50, h - 60); c.stroke(); }
    c.beginPath(); c.arc(w / 2, h / 2, 50, 0, 6.283); c.stroke();
  }), roughness: 0.7 }), { at: [-1.4, 0.96, BACK + 3.0], rot: [-Math.PI / 2, 0, 0.2], cast: false }));
  const cab = filingCabinet({ color: '#566b5c' });
  at(cab, -13.6, 0, BACK + 0.4);
  g.add(cab);
  // crates, drums, coal, a ladder, rope, spare blades on a rack
  g.add(at(crate(0.8, 2), -1.5, 0, 2.4, 0.3), at(crate(0.6, 3), -1.4, 0.8, 2.35, -0.2), at(crate(0.7, 4), 7.0, 0, 1.8, 0.1));
  g.add(at(drum('#c44140'), -8.6, 0, 1.6), at(drum('#1981a0'), -8.0, 0, 2.1), at(drum('#f0b83a'), 6.4, 0, 0.6));
  g.add(at(ladder(3.2), -12.5, 0, BACK + 0.4, 0.1));
  const coal = new THREE.Group();
  for (let i = 0; i < 30; i++) { const rr = rng(70 + i); coal.add(M(new THREE.IcosahedronGeometry(0.08 + rr() * 0.1, 0), matte('#1d1c22', 0.6), { at: [(rr() - 0.5) * 1.2, rr() * 0.2, (rr() - 0.5) * 0.8] })); }
  at(coal, TURB[0] - 2.6, 0, BACK + 2.9);
  g.add(coal);
  g.add(M(new THREE.TorusGeometry(0.35, 0.1, 8, 20), matte('#c9b28a', 0.9), { at: [5.3, 0.1, 1.8], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.6] }));
  const rack = new THREE.Group();
  rack.add(M(rbox(1.6, 0.08, 0.4, 0.02), matte('#6a4a30', 0.8), { at: [0, 1.0, 0] }), M(rbox(1.6, 0.08, 0.4, 0.02), matte('#6a4a30', 0.8), { at: [0, 1.6, 0] }));
  for (const x of [-0.75, 0.75]) rack.add(M(rbox(0.06, 1.7, 0.4, 0.01), matte('#6a4a30', 0.8), { at: [x, 0.85, 0] }));
  for (let i = 0; i < 12; i++) rack.add(M(rbox(0.04, 0.22, 0.09, 0.01), brass(0.18), { at: [-0.6 + i * 0.11, 1.17, 0], rot: [0, 0.5, 0] }), M(rbox(0.04, 0.28, 0.09, 0.01), brass(0.18), { at: [-0.6 + i * 0.11, 1.78, 0], rot: [0, 0.5, 0] }));
  at(rack, 5.8, 0, BACK + 0.5);
  g.add(rack);

  // ================= BAY B: Turbinia on her cradle, being re-engined =================
  const hull = makeTurbinia({ shafts: 3 });
  at(hull, ...HULL);
  g.add(hull);
  for (const lx of [-8, 0, 8]) {
    const cr = new THREE.Group();
    for (let k = 0; k < 4; k++) cr.add(M(rbox(0.5, 0.3, 3.6 - k * 0.5, 0.03), mapped(plankTex('#a8865a', 10 + k, 2), 0.85), { at: [0, 0.15 + k * 0.3, 0] }));
    at(cr, HULL[0] + lx, 0, 0);
    g.add(cr);
  }
  // an open hatch on her deck where the engines go
  const dy = hull.userData.deckY;
  const HX = -6; // hull-local x of the hatch
  g.add(M(rbox(2.6, 0.04, 1.3, 0.02), matte('#1a1820', 0.9), { at: [HULL[0] + HX, HULL[1] + dy(HX) + 0.03, 0], cast: false }), M(rbox(2.8, 0.22, 1.5, 0.04), paint('#1f5d4c'), { at: [HULL[0] + HX, HULL[1] + dy(HX) + 0.11, 0] }));
  // the staging along her far side, and the three new turbines (two on the floor, one on the crane)
  g.add(M(rbox(14, 0.08, 0.9, 0.02), mapped(plankTex('#a8865a', 12, 2), 0.85), { at: [HULL[0] - 2, 2.4, -2.4] }));
  for (const x of [-8, -2, 4]) g.add(M(cyl(0.05, 2.4, 8), steel(0.35), { at: [HULL[0] + x, 1.2, -2.4] }));
  const units = [turbineUnit(), turbineUnit({ len: 2.0, R: 0.56 })];
  at(units[0], HULL[0] - 4, 0.55, -4.6); at(units[1], HULL[0] + 1.2, 0.6, -4.8);
  units.forEach((u) => g.add(u, M(rbox(1.6, 0.1, 0.9, 0.02), mapped(plankTex('#a8865a', 13, 2), 0.85), { at: [u.position.x, 0.05, u.position.z] })));
  const cr = crane({ span: 13 });
  at(cr, HULL[0] + HX, 0, 0.5);
  g.add(cr);
  const lifted = turbineUnit({ len: 2.2, R: 0.5 });
  g.add(lifted);
  const hookFor = (t) => { const k = Math.min(1, Math.max(0, (t - DROP[0]) / (DROP[1] - DROP[0]))); const e = k * k * (3 - 2 * k); return 0.4 + 1.9 * e; };
  timed.push((t) => {
    const d = hookFor(t);
    cr.userData.setDrop(d);
    lifted.position.set(HULL[0] + HX, cr.userData.hookY(d) - 0.55 + 0.0, 0.5);
    lifted.rotation.z = 0.02 * Math.sin(t * 2.2);
  });
  g.add(at(drum('#c44140'), 13.4, 0, 3.2), at(drum('#f0b83a'), 12.8, 0, 3.6), at(crate(0.7, 9), 36, 0, 2.8, 0.2), at(crate(0.6, 11), 36.2, 0.7, 2.7, -0.3), at(ladder(3.0), HULL[0] - 9.5, 0, -1.6, 0.3));
  // big doors open at the far end onto the river
  g.add(M(new THREE.PlaneGeometry(10, 8), glow('#dfe9ee', 1.1), { at: [LEN[1] - 0.05, 4, 1], rot: [0, -Math.PI / 2, 0], cast: false }));
  for (const z of [-4.5, 6.5]) g.add(M(rbox(0.3, 8.4, 1.0, 0.04), mapped(brickTex(6, [1, 3]), 0.9), { at: [LEN[1], 4.2, z] }));

  // ================= people =================
  const parsons = add('parsons', PARSONS, { at: [0.4, 0, 0.7], yaw: 0.15, face: 'calm' });
  const turbAim = [TURB[0] - 0.4, 1.4, TURB[2] + 0.4];
  parsons.at(CUT.s2 - 0.25).lookAt([1.6, 1.6, 9], { dur: 2.0 });
  parsons.at(W.show - 0.1).face('happy');
  parsons.at(W.engine - 0.45).turnTo(0.8, { dur: 0.35 });
  parsons.at(W.engine - 0.25).point(turbAim, { hand: 'L', hold: 1.4 }).lookAt([3, 1.6, 8], { dur: 1.2 });
  parsons.at(W.pistons - 0.2).turnTo(-0.5, { dur: 0.4 });
  parsons.at(W.pistons).lookAt([ENG[0], 2.6, ENG[2]], { dur: 1.6 }).shrug(1.1).face('smug');
  parsons.at(W.steam - 0.2).turnTo(0.5, { dur: 0.4 });
  parsons.at(W.blades - 0.1).lookAt([TURB[0], 1.2, TURB[2]], { dur: 1.2 }).face('happy');
  parsons.at(W.round + 0.2).lookAt([3, 1.7, 7], { dur: 2 });
  const mech = add('mech', MECH, { at: [TURB[0] - 2.4, 0, TURB[2] + 0.1], yaw: 0.6, face: 'calm' });
  mech.at(W.steam - 0.35).reach(() => [TURB[0] + inlet[0], TURB[1] + inlet[1], TURB[2] + inlet[2] + 0.05], { hand: 'L', hold: 1.1 }).lookAt([TURB[0], 1.2, TURB[2]], { dur: 2.2 });
  mech.at(W.blades + 0.5).face('happy');
  // bay B
  const p2 = add('parsons2', PARSONS, { at: [14.4, 0, 2.3], yaw: 0.3, face: 'stern' });
  const sp = spanner();
  g.add(sp);
  cast.attach(sp, -10, p2.actor.sockets.handR, SPANNER_GRIP);
  const prop = [HULL[0] - 13.2, HULL[1] - 1.14, -0.62];
  p2.at(CUT.s4 - 0.3).lookAt(prop, { dur: 0.7 }).after(0.75).lookAt([11.6, 1.9, 7.6], { dur: 0.9 }).handsOnHips({ dur: 1.4 });
  p2.at(W.engines - 0.3).lookAt([HULL[0] + HX, 4.6, 0.5], { dur: 1.6 }).face('calm');
  p2.at(W.trials - 0.1).nod(2);
  const m2 = add('mech2', MECH2, { at: [HULL[0] - 9.2, HULL[1] + dy(-9.2), 0.45], yaw: 0.75, face: 'calm' });
  m2.at(CUT.s4 + 0.05).lookAt(lifted, { dur: 3 }).wave({ hand: 'L', dur: 1.4, high: 0.9 });
  m2.at(rt(28.4)).point(lifted, { hand: 'R', hold: 0.7 });

  // ================= effects =================
  const steam = smoke({ at: [TURB[0] + inlet[0] - 0.1, TURB[1] + inlet[1] + 0.2, TURB[2] + inlet[2] + 0.3], rate: 14, life: 1.4, rise: 1.2, drift: [0.4, 0.5], size: [0.15, 1.1], color: '#f4f4f6', opacity: 0.35, soft: true, from: W.steam - 0.1, to: CUT.s3 + 0.2, seed: 3 });
  const stack = smoke({ at: [TURB[0] - 3.4, 8.9, BACK + 1.6], rate: 3, life: 3, rise: 1.0, drift: [0.3, 0.1], size: [0.3, 1.6], color: '#d8d2d6', opacity: 0.2, seed: 5 });
  const dust = puffs(), sp2 = sparks();
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#b9ae9e', life: 0.5, spread: 0.18, opacity: 0.28, seed: Math.round(e.t * 100) });
  for (const tt of [27.0, 27.4, 27.8, 28.2].map(rt)) sp2.burst(tt, prop, { count: 9, speed: 2.6, life: 0.3, streak: 0.05, dir: [0, 0.4, 1], cone: 0.6, seed: Math.round(tt * 10) });
  const stars = glint([{ at: [TURB[0] + 1.0, 1.5, TURB[2] + 0.5], size: 0.5, t0: W.blades + 0.3 }, { at: [HULL[0] + HX + 1, 5.0, 0.9], size: 0.6, t0: W.engines + 0.2 }]);
  for (const f of [steam, stack, dust, sp2, stars]) { g.add(f.g); timed.push((t) => f.update(t)); }
  timed.push((t) => {
    tur.userData.rotor.rotation.x = -spinAngle(t, { w0: 0.6, w1: 16, t0: W.steam, D: 1.1 });
    eng.userData.update(t, 4.2);
    const k = Math.min(1, Math.max(0, (t - W.steam + 0.35) / 0.5));
    tur.userData.wheel.rotation.x = -k * 2.4;
  });

  const shots = [
    { name: 'works: Parsons and his turbine; the pistons go back and forth; his blades go round', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN, shadow: 9, hazeD: 0.004,
      T: [CUT.s2, W.show, W.engine, W.pistons, W.backForth + 0.3, W.blades, CUT.s3],
      pos: [[2.6, 5.2, 9.0], [1.4, 2.2, 7.0], [3.2, 2.5, 7.0], [-3.0, 3.0, 6.9], [-4.6, 2.7, 6.5], [1.0, 3.6, 5.6], [1.8, 3.7, 5.3]],
      look: [[1.4, 5.6, BACK], [0.6, 1.25, 0.2], [1.6, 1.15, -0.6], [-5.4, 2.1, -2.0], [-5.6, 2.2, -2.2], [1.7, 1.0, -1.2], [2.1, 1.0, -1.4]],
      fov: [32, 31, 32, 33, 32, 33, 32], focus: [12, 6.8, 7.6, 9.2, 8.8, 6.9, 7.0], K: [50, 80, 80, 80, 80, 80, 80], band: 0.04 },
    { name: 'works: he tried again; rebuilt the engines (three turbines go in); more trials', from: CUT.s4, to: CUT.s5, in: 'flash', mood: SUN, shadow: 11, hazeD: 0.004,
      T: [CUT.s4, W.rebuilt, W.engines + 0.2, CUT.s5],
      pos: [[10.8, 2.2, 7.6], [14.6, 4.6, 11.0], [17.2, 6.0, 12.0], [19.6, 6.6, 12.6]],
      look: [[14.0, 1.3, 1.4], [19.5, 3.9, 0.3], [21.8, 4.4, 0.3], [23.6, 4.0, 0]],
      fov: [32, 34, 34, 34], focus: [6.9, 12.0, 12.6, 13.0], K: [80, 80, 70, 70], band: 0.04 },
  ];
  const labels = [
    ['CHARLES PARSONS', { at: [0.4, 2.35, 0.7], from: W.parsons - 0.1, to: W.engine - 0.3, size: 0.05, rim: '#f6c35a' }],
    ['PISTONS', { at: [ENG[0], 4.3, ENG[2]], from: W.pistons, to: W.steam - 0.2, size: 0.055, icon: 'dot' }],
    ['TURBINE', { at: [TURB[0], 2.5, TURB[2]], from: W.blades, to: CUT.s3 - 0.05, size: 0.055, icon: 'tick' }],
    ['3 TURBINES', { at: [HULL[0] + HX, 6.0, 0.5], from: W.engines, to: CUT.s5 - 0.05, size: 0.055, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const bayB = t >= CUT.s4 - 0.5 && t < CUT.s5 + 0.5;
      const show = { parsons: !bayB, mech: !bayB, parsons2: bayB, mech2: bayB };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
void iron; void glow;
