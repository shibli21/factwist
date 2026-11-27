// 028 place: INSIDE THE KEEP, a hall on an upper floor: the east half, with the cross-wall's arcade of round arches on
// the west side (x = 0), the door from the forebuilding stair in the north wall, window embrasures in the east wall.
// Two flights:
//   s5  the defenders fall back inside; the last one shuts the door and drops the bar   ("The defenders fell back into the tower and held on.")
//   s8  after the fall: they peer out from behind the arcade; the south-east corner is open sky and rubble   ("The defenders drew back...")
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, plankTex, forestHill, grassTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { fire, smoke, puffs } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { stoneMat, worldUV } from '../keep.js';
import { beam, barrel, sack, brazier, torch, shieldProp, spearRack, flag, rebelTex, rubble, spear, helm, coif, house, DARKW, OAKW } from '../props.js';
import { REBEL } from './castle.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const INSIDE = { ...sunAt(MOOD.ROOM, 18, 52), envI: 1.25 };
const BREACH = { ...sunAt(MOOD.GOLDEN, 135, 34), envI: 1.2, hazeD: 0.0015 };
const H = 7.5;
const DOOR_X = 3.5, SHUT = [W.heldOn - 1.1, W.heldOn - 0.65], BAR = [W.heldOn - 0.5, W.heldOn - 0.2]; // the bar lands just before "held on"

function archShape(w, hRect) {
  const s = new THREE.Path();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, hRect); s.absarc(0, hRect, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0);
  return s;
}

export function buildHall() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const ST = stoneMat('#ab9c80', 15), TR = stoneMat('#cdbf9f', 16);
  const box = (x0, x1, y0, y1, z0, z1, mat = ST, o = {}) => { const m = M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o }); worldUV(m.geometry.translate(0, 0, 0)); return m; };
  const uvBox = (...a) => { const m = box(...a); const geo = m.geometry.clone(); geo.translate(m.position.x, m.position.y, m.position.z); worldUV(geo); geo.translate(-m.position.x, -m.position.y, -m.position.z); m.geometry = geo; return m; };

  // ---- floor and ceiling ----
  const fl = plankTex('#9a7650', 5, 8, [6, 6]);
  g.add(M(new THREE.PlaneGeometry(16, 16), mapped(fl, 0.75), { rot: [-Math.PI / 2, 0, 0], at: [1, 0, 0], cast: false }));
  for (let i = 0; i < 12; i++) g.add(M(rbox(9.2, 0.3, 0.3, 0.03), DARKW(), { at: [3.6, H - 0.15, -6.6 + i * 1.2], cast: false }));
  g.add(M(new THREE.PlaneGeometry(16, 16), mapped(plankTex('#7a5a3a', 6, 8, [5, 5]), 0.85, { side: THREE.DoubleSide }), { rot: [Math.PI / 2, 0, 0], at: [1, H + 0.02, 0], cast: false }));
  const straw = new THREE.Group();
  for (let i = 0; i < 40; i++) straw.add(M(cyl(0.006, 0.3, 4), matte('#d8b45a', 0.9), { at: [0.6 + ((i * 37) % 60) / 10, 0.01, -5 + ((i * 53) % 100) / 10], rot: [Math.PI / 2, (i * 1.3) % 3, 0], cast: false }));
  g.add(straw);

  // ---- the cross-wall: a wall with three round-headed arches, half columns with cushion capitals ----
  const cw = new THREE.Shape();
  cw.moveTo(-7.2, 0); cw.lineTo(7.2, 0); cw.lineTo(7.2, H); cw.lineTo(-7.2, H); cw.closePath();
  void cw;
  // the arcade: piers between the openings, the wall above, and a spandrel filling each arch head
  for (const [z0, z1] of [[-7.2, -4.9], [-2.3, -1.3], [1.3, 2.3], [4.9, 7.2]]) g.add(uvBox(-0.9, 0, 0, 4.8, z0, z1));
  g.add(uvBox(-0.9, 0, 4.8, H, -7.2, 7.2));
  for (const z of [-3.6, 0, 3.6]) {
    const sp = new THREE.Shape();
    sp.moveTo(-1.6, 0); sp.lineTo(-1.3, 0); sp.absarc(0, 0, 1.3, Math.PI, 0, true); sp.lineTo(1.6, 0); sp.lineTo(1.6, 1.42); sp.lineTo(-1.6, 1.42); sp.closePath();
    const sg = new THREE.ExtrudeGeometry(sp, { depth: 0.9, bevelEnabled: false, curveSegments: 20 });
    sg.rotateY(Math.PI / 2); sg.translate(-0.9, 3.4, z);
    worldUV(sg);
    g.add(M(sg, ST));
  }
  for (const z of [-5.0, -1.8, 1.8, 5.0]) {
    g.add(M(cyl(0.3, 4.0, 20), TR, { at: [0.1, 2.0, z] }), M(rbox(0.75, 0.4, 0.75, 0.06), TR, { at: [0.1, 4.15, z] }), M(rbox(0.8, 0.22, 0.8, 0.04), TR, { at: [0.1, 0.11, z] }));
  }
  for (const z of [-3.6, 0, 3.6]) { // a dressed arch ring on each opening
    const ring = new THREE.Shape(); ring.absarc(0, 0, 1.6, 0, Math.PI, false); ring.lineTo(-1.3, 0); ring.absarc(0, 0, 1.3, Math.PI, 0, true); ring.lineTo(1.6, 0);
    const rg = new THREE.ExtrudeGeometry(ring, { depth: 0.12, bevelEnabled: false, curveSegments: 20 });
    rg.rotateY(Math.PI / 2); rg.translate(0.02, 3.4, z);
    g.add(M(rg, TR));
  }
  // beyond the arcade: the west half, dimmer, with beds of straw, a table, stores and a banner
  g.add(uvBox(-8.4, -7.2, 0, H, -7.2, 7.2));
  g.add(at(barrel(), -3.2, 0, -5.6), at(barrel(0.95, 0.34, '#7a4a2a', 4), -3.9, 0, -5.2), at(sack(), -5.4, 0, 4.8), at(sack(1.1), -6, 0, 5.4, 0.7), at(crate(0.8, 6, '#9a7a50'), -6.2, 0, -3.4, 0.2));
  for (const z of [1.8, -0.8]) g.add(M(rbox(1.0, 0.25, 2.0, 0.08), matte('#d8b45a', 0.95), { at: [-6.2, 0.13, z] }));
  g.add(M(rbox(1.8, 0.08, 0.8, 0.02), OAKW(), { at: [-4.4, 0.78, 0.6] }), M(rbox(0.08, 0.76, 0.7, 0.02), OAKW(), { at: [-5.1, 0.38, 0.6] }), M(rbox(0.08, 0.76, 0.7, 0.02), OAKW(), { at: [-3.7, 0.38, 0.6] }));
  const bn = flag({ w: 2.0, h: 1.4, tex: rebelTex(), pole: 0, seed: 7, amp: 0.03, speed: 1 });
  bn.cloth.rotation.set(0, Math.PI / 2, -Math.PI / 2);
  at(bn.g, -8.1, 5.8, -1.0);
  g.add(bn.g);

  // ---- north wall with the door from the stair; east wall with window embrasures ----
  g.add(uvBox(-0.9, DOOR_X - 1.0, 0, H, -7.4, -6.0), uvBox(DOOR_X + 1.0, 8.6, 0, H, -7.4, -6.0), uvBox(DOOR_X - 1.0, DOOR_X + 1.0, 3.0, H, -7.4, -6.0));
  const doorArch = new THREE.Shape(); doorArch.absarc(0, 0, 1.15, 0, Math.PI, false); doorArch.lineTo(-0.95, 0); doorArch.absarc(0, 0, 0.95, Math.PI, 0, true); doorArch.lineTo(1.15, 0);
  g.add(M(new THREE.ExtrudeGeometry(doorArch, { depth: 0.12, bevelEnabled: false }).translate(DOOR_X, 2.2, -6.0), TR));
  g.add(M(new THREE.PlaneGeometry(2.0, 3.0), matte('#3a3036', 0.9), { at: [DOOR_X, 1.5, -7.3], cast: false }));
  for (let i = 0; i < 6; i++) g.add(box(DOOR_X - 1.0, DOOR_X + 1.0, 0, 0.2 + i * 0.2, -7.4 - i * 0.3, -7.1 - i * 0.3, ST)); // the stair beyond, going down
  // the door: oak planks, iron straps and studs, hinged on its west side
  const door = new THREE.Group();
  door.position.set(DOOR_X - 0.95, 0, -6.08);
  g.add(door);
  door.add(M(rbox(1.9, 2.9, 0.12, 0.02), mapped(plankTex('#7a5232', 9, 6), 0.7), { at: [0.95, 1.45, 0] }));
  for (const y of [0.5, 1.5, 2.5]) { door.add(M(rbox(1.7, 0.1, 0.03, 0.01), iron(0.45), { at: [0.9, y, 0.07] })); for (let k = 0; k < 6; k++) door.add(M(new THREE.SphereGeometry(0.03, 8, 6), iron(0.4), { at: [0.2 + k * 0.3, y, 0.09] })); }
  door.add(M(new THREE.TorusGeometry(0.09, 0.02, 6, 14), iron(0.4), { at: [1.55, 1.2, 0.1] }));
  const doorAngle = (t) => -1.45 * (1 - ease((t - SHUT[0]) / (SHUT[1] - SHUT[0])));
  // the drop bar: pivots on a pin east of the door and swings down into a bracket on the west side
  for (const x of [DOOR_X - 1.15, DOOR_X + 1.15]) g.add(M(rbox(0.16, 0.24, 0.24, 0.02), iron(0.4), { at: [x, 1.3, -5.86] }));
  const barG = new THREE.Group();
  barG.position.set(DOOR_X + 1.15, 1.3, -5.84);
  g.add(barG);
  barG.add(M(rbox(2.5, 0.16, 0.16, 0.03), OAKW(), { at: [-1.2, 0, 0] }));
  const barAngle = (t) => -1.35 * (1 - ease((t - BAR[0]) / (BAR[1] - BAR[0])));
  timed.push((t) => { door.rotation.y = doorAngle(t); barG.rotation.z = barAngle(t); });
  // east wall: two deep window embrasures with daylight in them
  const eastWall = G(uvBox(7.0, 8.6, 0, H, -7.4, -4.0), uvBox(7.0, 8.6, 0, 2.2, -4.0, 0.6), uvBox(7.0, 8.6, 4.6, H, -4.0, 0.6), uvBox(7.0, 8.6, 0, H, -2.2, -1.6));
  for (const z of [-3.1, -0.7]) eastWall.add(M(new THREE.PlaneGeometry(0.8, 2.0), glow('#f6e2be', 1.25), { at: [8.55, 3.4, z], rot: [0, -Math.PI / 2, 0], cast: false }));
  g.add(eastWall);
  // the south-east corner: whole for s5, broken open for s8
  const whole = G(uvBox(7.0, 8.6, 0, H, 0.6, 7.4), uvBox(-0.9, 7.0, 0, H, 6.0, 7.4));
  whole.traverse((m) => { if (m.isMesh) m.castShadow = false; });
  const broken = new THREE.Group();
  broken.add(uvBox(7.0, 8.6, 0, H, 0.6, 1.6), uvBox(7.0, 8.6, 0, 3.4, 1.6, 2.6), uvBox(7.0, 8.6, 5.6, H, 1.6, 2.2), uvBox(7.0, 8.6, 0, 1.2, 2.6, 3.4));
  broken.add(uvBox(-0.9, 3.0, 0, H, 6.0, 7.4), uvBox(3.0, 4.0, 0, 4.6, 6.0, 7.4), uvBox(3.0, 3.6, 6.2, H, 6.0, 7.4), uvBox(4.0, 4.9, 0, 1.6, 6.0, 7.4));
  broken.add(rubble([3.4, 1.4, 8.6, 7.4], 220, 3, { heap: 1.2, size: [0.25, 0.7] }), rubble([1.2, -0.4, 7.0, 5.0], 140, 4, { heap: 0.2, size: [0.08, 0.3] }));
  for (const [x, y, z, r] of [[5.6, 0.7, 4.8, 0.4], [6.6, 1.1, 3.4, -0.7], [4.2, 0.5, 5.9, 1.1]]) broken.add(uvBox(x - 0.8, x + 0.8, y - 0.5, y + 0.5, z - 0.6, z + 0.6, ST, { rot: [r, r * 0.6, 0.3] }));
  for (const [x, z, r] of [[6.0, 3.4, 0.5], [4.8, 4.6, 0.75]]) { const j = M(rbox(4.2, 0.3, 0.3, 0.03), DARKW(), { at: [x, H - 1.4, z] }); j.rotation.set(0, 0.3, r); broken.add(j); } // broken joists hanging
  // what shows through the hole: the bailey far below, the town, a ridge
  broken.add(M(new THREE.PlaneGeometry(400, 400), mapped(grassTex(5, '#76894a', [80, 80]), 1), { rot: [-Math.PI / 2, 0, 0], at: [60, -16, 60], cast: false }));
  for (let i = 0; i < 6; i++) broken.add(at(house({ w: 6, d: 5, h: 4, seed: 60 + i }), 34 + i * 9, -16, 40 + (i % 2) * 12, 0.3 * i));
  broken.add(at(forestHill({ w: 300, h: 60, d: 120, trees: 9000, seed: 44, size: 0.45 }), 160, -20, 160, -Math.PI * 0.75));
  g.add(whole, broken);
  const motes = smoke({ at: [5.4, 3.5, 4.0], rate: 6, life: 5, rise: -0.15, drift: [-0.4, -0.3], size: [1.5, 4.5], color: ['#e8dcc4', '#c9bca4'], opacity: 0.22, soft: true, from: CUT.s8 - 3, seed: 5 });
  g.add(motes.g);
  timed.push((t) => motes.update(t));

  // ---- dressing round the hall: torches, a brazier, stores, weapons, a table, the well head ----
  for (const [x, z, ry] of [[6.95, -1.9, -Math.PI / 2], [1.4, -5.95, 0], [6.95, -5.0, -Math.PI / 2]]) {
    const tc = torch(); at(tc, x, 2.4, z, ry); g.add(tc);
    const tip = new THREE.Vector3(...tc.userData.tip).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(new THREE.Vector3(x, 2.4, z));
    const f = fire({ at: tip.toArray(), size: 0.22, rate: 30, smoke: false, seed: Math.round(x * 10) });
    g.add(f.g); timed.push((t) => f.update(t));
  }
  const bz = brazier(); at(bz, 5.6, 0, -3.6); g.add(bz);
  const bf = fire({ at: [5.6, 1.0, -3.6], size: 0.55, rate: 36, smokeLife: 2.4, rise: 0.8, seed: 3 });
  g.add(bf.g); timed.push((t) => bf.update(t));
  g.add(at(barrel(), 6.2, 0, -5.4), at(barrel(0.95, 0.34, '#7a4a2a', 5), 5.5, 0, -5.6), at(sack(), 1.1, 0, -5.2), at(sack(1.1, '#b8a27a'), 1.6, 0, -5.5, 0.8));
  g.add(at(spearRack(5, 3), 0.9, 0, 3.6, Math.PI / 2));
  for (const [x, y, z, ry, c] of [[6.98, 3.0, 2.2, -Math.PI / 2, '#2c4f9e'], [6.98, 3.0, -3.9, -Math.PI / 2, '#7a2f8a']]) { const sh = shieldProp(c, '#f2c54e'); at(sh, x - 0.05, y, z, ry); g.add(sh); }
  const table = G(M(rbox(2.0, 0.08, 0.8, 0.02), OAKW(), { at: [0, 0.78, 0] }), M(rbox(0.08, 0.76, 0.7, 0.02), OAKW(), { at: [-0.85, 0.38, 0] }), M(rbox(0.08, 0.76, 0.7, 0.02), OAKW(), { at: [0.85, 0.38, 0] }));
  for (const [x, z] of [[-0.5, 0.1], [-0.2, -0.15]]) table.add(M(new THREE.SphereGeometry(0.13, 12, 8), paint('#c9883e', { roughness: 0.5 }), { at: [x, 0.88, z], scale: [1.2, 0.7, 1] }));
  table.add(M(cyl(0.09, 0.26, 14, 0.12), paint('#9a5a38', { roughness: 0.35 }), { at: [0.4, 0.95, 0] }), M(cyl(0.12, 0.05, 16), matte('#e9dfc6', 0.6), { at: [0.1, 0.84, 0.2] }));
  at(table, 4.4, 0, 3.4, 0.2); g.add(table);
  g.add(M(rbox(1.8, 0.08, 0.35, 0.02), OAKW(), { at: [4.4, 0.45, 2.6] }));
  const well = G(M(cyl(0.7, 0.8, 20), TR, { at: [0, 0.4, 0] }), M(cyl(0.55, 0.02, 20), matte('#1a2230', 0.2), { at: [0, 0.81, 0] }), beam([-0.7, 0.8, 0], [-0.7, 1.9, 0], 0.1, 0.1, DARKW()), beam([0.7, 0.8, 0], [0.7, 1.9, 0], 0.1, 0.1, DARKW()), M(cyl(0.08, 1.6, 10), DARKW(), { at: [0, 1.8, 0], rot: [0, 0, Math.PI / 2] }), M(cyl(0.18, 0.28, 12, 0.15), DARKW(), { at: [0, 1.1, 0] }));
  at(well, 1.3, 0, -3.3); g.add(well);

  // ---- the defenders ----
  const looks = [REBEL('#2c4f9e'), REBEL('#7a2f8a'), REBEL('#2e7a4a')];
  const men = looks.map((lk, i) => {
    const a = makeStickman(lk);
    coif(a); helm(a, { band: i === 1 ? '#c9c9c9' : '#f2b24a' });
    return cast.add('d' + i, a, { at: [[3.0, 0, -5.4], [DOOR_X + 0.2, 0, -7.6], [DOOR_X + 0.1, 0, -7.7]][i], yaw: 0, face: 'worried' });
  });
  const sp = spear(2.2, { inked: true });
  g.add(sp);
  cast.attach(sp, -10, men[0].actor.sockets.handR, { pos: [0, -0.7, 0] });
  // s5: two run in toward us, the third shuts the door behind them and drops the bar
  men[0].at(CUT.s5 - 0.2).runTo([2.5, 0, -3.0], { speed: 3.4, yaw: 0.2 });
  men[1].at(CUT.s5 + 0.05).runTo([4.2, 0, -3.7], { speed: 3.6, yaw: -0.25 });
  men[2].at(CUT.s5 - 0.25).walkTo([4.35, 0, -5.05], { speed: 3.0 }).then.turnTo(Math.PI + 0.5, { dur: 0.3 });
  const handle = (t) => { const a = doorAngle(t); return [DOOR_X - 0.95 + Math.cos(a) * 1.55, 1.2, -6.0 - Math.sin(a) * 1.55]; };
  men[2].at(SHUT[0] - 0.25).reach(handle, { hand: 'R', hold: SHUT[1] - SHUT[0] + 0.25 });
  men[2].at(BAR[0] - 0.2).reach([DOOR_X - 0.2, 1.4, -5.75], { hand: 'L', hold: 0.5 });
  men[2].at(BAR[1] + 0.02).turnTo(-0.2, { dur: 0.3 });
  men[2].at(W.heldOn + 0.1).nod(1).face('stern');
  men[0].at(W.fellBack + 0.6).turnTo(-0.4, { dur: 0.35 });
  men[0].at(W.fellBack + 0.95).lookAt([3.5, 1.8, 3.4], { dur: 1.6 });
  men[1].at(W.intoTower + 0.1).lookAt([3.5, 1.8, 3.4], { dur: 1.4 });
  men[0].at(W.heldOn).face('stern').nod(1);
  men[1].at(W.heldOn + 0.15).face('stern');
  // s8: behind the arcade, peering out at the open corner
  const S8 = [[-1.3, 0, -0.6, Math.PI / 2 + 0.1], [-1.7, 0, 0.75, Math.PI / 2 + 0.3], [-1.5, 0, 2.9, Math.PI / 2 + 0.2]];
  men.forEach((r, i) => { const [x, y, z, yaw] = S8[i]; r.at(CUT.s8 - 0.5).stand({ at: [x, y, z], yaw }); r.at(CUT.s8 - 0.5).lookAt([5.8, 1.4, 4.8], { dur: 3.6 }).face('worried'); });
  men[0].at(W.drewBack + 0.1).gasp(1.0);
  men[1].at(W.rubble - 0.2).point([5.8, 1.2, 4.6], { hand: 'R', hold: 1.2 }).face('shock');
  men[2].at(W.inner).flinch(0.8);
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#b9ae9e', life: 0.5, spread: 0.2, opacity: 0.28, seed: Math.round(e.t * 100) });
  dust.burst(CUT.s8 - 1, [5.8, 1.2, 4.6], { count: 10, size: 2.4, spread: 3, life: 4.5, rise: 0.2, color: ['#d8ccb4', '#b0a48e'], opacity: 0.4, seed: 9 });
  timed.push((t) => dust.update(t));

  const shots = [
    { name: 'hall: they fall back inside and bar the door', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: INSIDE, shadow: 12, hazeD: 0.004,
      T: [CUT.s5, 18.9, CUT.s6],
      pos: [[3.7, 1.95, 5.0], [3.6, 1.85, 4.0], [3.5, 1.8, 3.1]], look: [[3.6, 1.35, -5], [3.6, 1.4, -5], [3.6, 1.45, -5]],
      fov: [37, 37, 38], focus: [6.6, 6.6, 6.4], K: 70, band: 0.05 },
    { name: 'hall: behind the inner wall; rubble where the corner was', from: CUT.s8, to: CUT.s9, in: 'cut', mood: BREACH, shadow: 12, hazeD: 0.0015,
      T: [CUT.s8, 34.3, 35.1, CUT.s9],
      pos: [[5.8, 1.9, 0.2], [4.8, 1.85, 0.4], [1.6, 2.4, -1.2], [1.0, 2.6, -1.8]], look: [[-1.3, 1.5, 0.2], [-1.3, 1.5, 0.4], [6.0, 3.2, 5.0], [6.2, 3.6, 5.8]],
      fov: [40, 38, 42, 44], focus: [7.1, 6.1, 6.6, 7.6], K: 70, band: 0.05 },
  ];
  const labels = [['INNER WALL', { at: [-0.4, 5.6, 0.4], from: W.inner, to: W.rubble - 0.1, size: 0.05, icon: 'tick' }]];
  return {
    g, cast, shots, labels,
    update(t) {
      const after = t >= CUT.s7;
      whole.visible = !after; broken.visible = after;
      for (const f of timed) f(t);
      cast.update(t);
      bn.update(t);
    },
  };
}
