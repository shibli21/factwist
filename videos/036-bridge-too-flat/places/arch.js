// 036 place: UNDER THE FIRST ARCH, on the timber staging at the downstream face, golden hour. Two visits:
//   CUT.s1  the hook: a navvy knocks out the folding wedges with a maul while Brunel points; the whole frame drops
//           and a thin dark gap opens between the timber and the brick
//   CUT.s6  later (the frame already lowered): Brunel, pleased with himself; the camera runs along the gap, then pulls
//           back to the whole arch standing on its own
// The frame's drop and the wedges are pure functions of t.
import * as THREE from 'three';
import { matte, paint, brass, steel, iron, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, drum, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { bob } from '@kit/toy/water.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeBridge, XC, HW, GAP, intrados, postTop, timberMat } from '../bridge.js';
import { maul, MAUL_GRIP, rowingBoat, timberStack } from '../props.js';
import { BRUNEL, NAVVY } from '../people.js';
import { makeRiverSet } from '../set.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, -12, 28);
export const STRIKES = [0.2, 0.62, 1.04]; // the maul lands (a sound goes on each)
export const DROP_T = 1.12; // the wedges fly out and the frame drops
const ease = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const dropAt = (t) => GAP * ease((t - DROP_T) / 0.28);

export function buildArch() {
  const g = new THREE.Group(), timed = [];
  const env = makeRiverSet();
  g.add(env.g);
  const b = makeBridge({ centring: true, staging: true });
  g.add(b.g);
  const c0 = b.centring[0];
  const { x: SX, top: TOP } = c0.stage.userData;
  const WEDGE = [SX + 0.02, postTop(XC[0], -11) + 0.18, 4.2]; // the wedges the navvy strikes

  // ---- on the staging: tools and odds and ends ----
  const st = new THREE.Group();
  g.add(st);
  const bucket = G(M(cyl(0.16, 0.32, 16, 0.13), timberMat('#8a6238', 3), { at: [0, 0.16, 0] }), M(new THREE.TorusGeometry(0.16, 0.012, 6, 18), iron(0.4), { at: [0, 0.3, 0], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.13, 0.012, 6, 18), iron(0.4), { at: [0, 0.06, 0], rot: [Math.PI / 2, 0, 0] }));
  st.add(at(bucket, SX + 2.1, TOP, 5.6));
  st.add(at(G(M(new THREE.TorusGeometry(0.26, 0.06, 8, 20), matte('#c9a86a', 0.8), { rot: [Math.PI / 2, 0, 0], at: [0, 0.06, 0] }), M(new THREE.TorusGeometry(0.2, 0.06, 8, 20), matte('#c9a86a', 0.8), { rot: [Math.PI / 2, 0, 0], at: [0, 0.16, 0] })), SX - 2.2, TOP, 4.0)); // rope coil
  const spare = timberMat('#d3a86c', 9);
  for (let i = 0; i < 5; i++) st.add(M(rbox(0.58, 0.12, 0.32, 0.015), spare, { at: [SX + 1.7 + (i % 2) * 0.05, TOP + 0.06 + i * 0.12, 4.0 + (i % 3) * 0.03], rot: [0, 0.1 * i, 0] })); // spare wedges
  const box = G(M(rbox(0.8, 0.36, 0.4, 0.03), timberMat('#7a5232', 11), { at: [0, 0.18, 0] }), M(rbox(0.04, 0.3, 0.04, 0.01), iron(0.4), { at: [0, 0.5, 0] }), M(rbox(0.7, 0.04, 0.04, 0.01), iron(0.4), { at: [0, 0.65, 0] }));
  st.add(at(box, SX - 2.0, TOP, 5.8, 0.2)); // tool box
  const lantern = G(M(cyl(0.09, 0.03, 12), brass(0.2), { at: [0, 0.015, 0] }), M(cyl(0.07, 0.2, 12), new THREE.MeshPhysicalMaterial({ color: '#ffe2a8', roughness: 0.1, transmission: 0, transparent: true, opacity: 0.7 }), { at: [0, 0.13, 0] }), M(cyl(0.025, 0.07, 8), glow('#ffb45a', 2.5), { at: [0, 0.12, 0], cast: false }), M(new THREE.ConeGeometry(0.1, 0.1, 12), brass(0.2), { at: [0, 0.28, 0] }));
  st.add(at(lantern, SX + 2.35, TOP, 4.3));
  st.add(at(drum('#c44140', 0.6, 0.22), SX - 2.3, TOP, 4.9));
  st.add(at(timberStack(4, 2.4, 5), SX - 0.4, TOP, 3.75, 0.05));
  // a boat tied at the foot of the ladder
  const boat = rowingBoat('#2f6b3a');
  at(boat, SX + 4.0, 0.12, 8.2, 0.2);
  g.add(boat);
  timed.push((t) => { const o = bob(t, 5, 0.6); boat.position.y = 0.12 + o.y; boat.rotation.x = o.roll; });

  // ---- people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const navvy = add('navvy', NAVVY[0], { at: [SX + 0.85, TOP, 4.3], yaw: -1.2, face: 'stern' });
  const m = maul();
  g.add(m);
  cast.attach(m, -10, navvy.actor.sockets.handR, MAUL_GRIP);
  navvy.at(-1).hammer(WEDGE, { times: STRIKES, hand: 'R', lift: 0.8 }).lookAt(WEDGE);
  navvy.at(DROP_T + 0.05).flinch(0.6);
  navvy.at(W.bosses - 0.2).lookAt([SX - 3.6, 6.6, 11], { dur: 1.6 }).face('happy');
  const brunel = add('brunel', BRUNEL, { at: [SX - 0.95, TOP, 5.3], yaw: 0.5, face: 'calm' });
  brunel.at(-0.4).point(WEDGE, { hand: 'R', hold: 1.9 }).lookAt(WEDGE, { dur: 1.9 });
  brunel.at(W.bridge - 0.1).lookAt([SX + 1.2, 7.5, 4.8], { dur: 0.6 }).then.lookAt([SX - 3.8, 7.0, 11.5], { dur: 2.0 }).face('smug');
  // visit 6: Brunel alone, the frame already lowered
  const brunel6 = add('brunel6', BRUNEL, { at: [SX - 0.9, TOP, 5.35], yaw: 0.5, face: 'smug' });
  brunel6.at(CUT.s6 - 1).handsOnHips().lookAt([SX - 3.4, 6.8, 11.5]);
  brunel6.at(W.quietly - 0.15).nod(2);
  brunel6.at(W.lowered2 - 0.2).point([SX + 1.4, 7.45, 4.8], { hand: 'R', hold: 1.6 }).lookAt([SX + 1.4, 7.45, 4.8], { dur: 1.7 });
  brunel6.at(W.wood - 0.2).lookAt([SX - 3.4, 6.8, 11.5], { dur: 2 });

  // ---- effects: a splash where the knocked-out wedges land, dust off the staging ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#c9b79a', life: 0.5, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  STRIKES.forEach((st2, i) => dust.burst(st2, WEDGE, { count: 5, size: 0.14, color: '#d9c39a', life: 0.45, spread: 0.25, opacity: 0.55, seed: 40 + i }));
  dust.burst(DROP_T + 0.28, [SX, intrados(SX) - GAP, 4.6], { count: 9, size: 0.3, color: '#cbb69a', life: 0.9, spread: 1.6, opacity: 0.45, seed: 61 });
  dust.burst(DROP_T + 0.32, [SX + 6, intrados(SX + 6) - GAP, 4.6], { count: 9, size: 0.3, color: '#cbb69a', life: 0.9, spread: 1.6, opacity: 0.4, seed: 62 });
  for (const k of [0, 1, 2]) dust.burst(DROP_T + 0.62 + k * 0.05, [SX + (k - 1) * 0.6, 0.15, 4.2], { count: 6, size: 0.35, color: '#e8eef0', life: 0.6, spread: 0.6, opacity: 0.6, seed: 70 + k }); // splashes

  // ---- flights ----
  const shots = [
    { name: 'arch: Brunel has the wedges knocked out; the frame drops', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 22, hazeD: 0.004,
      T: [CUT.s1, 1.0, W.bridge, W.bosses + 0.3, CUT.s2],
      pos: [[SX - 1.9, 6.9, 14.6], [SX - 1.75, 6.95, 14.3], [SX - 0.4, 7.25, 13.6], [SX + 1.6, 7.45, 13.0], [SX + 3.0, 7.6, 13.0]],
      look: [[SX - 0.05, 6.45, 4.9], [SX + 0.05, 6.5, 4.9], [SX + 1.0, 7.0, 4.8], [SX + 2.6, 7.35, 4.7], [SX + 3.8, 7.55, 4.7]],
      fov: [29, 29, 30, 31, 31], focus: [9.8, 9.5, 8.9, 8.3, 8.3], K: 60, band: 0.04 },
    { name: 'arch: he had quietly lowered it; a thin gap; it stands on its own', from: CUT.s6, to: CUT.s7, in: 'whip', mood: SUN, shadow: 30, hazeD: 0.004,
      T: [CUT.s6, W.lowered2, W.gap, W.brick2, W.tell, W.crutch, W.standing + 0.2, CUT.s7],
      pos: [[SX - 2.5, 6.75, 13.4], [SX - 2.2, 6.9, 13.1], [SX + 1.2, 7.6, 12.0], [SX + 6.0, 8.3, 12.0], [SX + 12.0, 8.6, 13.0], [SX + 2, 7.2, 30], [SX - 8, 6.6, 40], [SX - 10, 6.5, 42]],
      look: [[SX - 0.85, 6.3, 5.3], [SX - 0.4, 6.55, 5.2], [SX + 1.9, 7.6, 4.7], [SX + 7.5, 8.3, 4.7], [SX + 13.5, 8.5, 4.7], [SX + 11, 6.6, 3], [SX + 11, 6.0, 2], [SX + 11.5, 6.0, 2]],
      fov: [31, 31, 32, 32, 32, 34, 34, 34], focus: [8.3, 8.0, 7.3, 7.3, 8.3, 28, 40, 42], K: [60, 60, 60, 60, 60, 45, 40, 40], band: 0.04 },
  ];
  const labels = [
    ['THIN GAP', { at: (t) => { const x = SX + 2.4 + 4.5 * Math.min(1, Math.max(0, (t - W.gap) / (W.brick2 - W.gap))); return [x, intrados(x) + 0.95, 5.0]; }, from: W.gap, to: W.tell, size: 0.06, rim: '#ffd36a' }],
    ['STANDING ON ITS OWN', { at: [XC[0], 11.6, HW + 0.5], from: W.standing, to: CUT.s7 - 0.05, size: 0.05, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const first = t < CUT.s2;
      for (const c of b.centring) { c.setDrop(first ? dropAt(t) : GAP); c.setWedges(first ? t : 99, DROP_T); }
      const show = { navvy: first, brunel: first, brunel6: !first };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      m.visible = first;
      env.sea.update(t);
      for (const f of timed) f(t);
      cast.update(t);
      dust.update(t);
    },
  };
}
