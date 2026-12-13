// 021 place: the WORKSHOP where the medals are struck again, warm brick and furnace glow. One flight (CUT.press):
//   "The Nobel Foundation struck both medals again."
//   The plaque THE NOBEL FOUNDATION over a fly press ("Foundation"); the worker hauls the lever and the ram strikes a
//   gold blank into a medal with a shower of sparks ("struck"); the push comes down onto the velvet tray in front, where
//   both new medals lie, names up, and glint ("medals").
// Local space: floor y = 0, brick back wall at z = ZB, cameras at +z.
import * as THREE from 'three';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { sparks, glint, smoke } from '@kit/toy/fx.js';
import { drum, crate } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman, back } from '@kit/actor';
import { makeMedal, ingot } from '../props.js';
import { LOOK, brickTex, signBoard, M, G, at, rbox, cyl, lathe, rng, paint, matte, mapped, metal, brass, steel, glow, canvasTex, inked, seg, sm, lerp, clamp01, TAU } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const SHOP = { ...sunAt(MOOD.R_ROOM, -20, 44), sunI: 2.0, sat: 1.32, bloom: 1.0, vig: 0.2 };
const ZB = -3.0, DIE = 1.02, PX = 0.0, PZ = -1.55, TRAY = [0.0, 0.9, -0.85];
const PULL = { t0: W.struck - 0.3 - 0.32, dur: 0.32 }; // pullLever: the handle reaches the bottom at t0 + 0.3 + dur = "struck"
const STRIKE = W.struck;
const leverK = (t) => clamp01(back((t - PULL.t0 - 0.3) / PULL.dur)) * (t < STRIKE + 0.5 ? 1 : 1 - sm(seg(t, STRIKE + 0.5, STRIKE + 1.1)));
const PIV = [PX + 0.08, 1.55, PZ], ARM = 0.62;

export function buildMint() {
  const g = new THREE.Group(), timed = [];
  // the room: brick walls, a scrubbed plank floor
  const fl = F.parquetTex('#8a6038', 41).clone(); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(3, 3); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(8, 7), mapped(fl, 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0.5], cast: false }));
  const br = mapped(brickTex('#c0502e', 5, [5, 3]), 0.85);
  g.add(M(new THREE.BoxGeometry(8, 3.6, 0.2), br, { at: [0, 1.8, ZB - 0.1], cast: false }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.2, 3.6, 7), br, { at: [s * 3.6, 1.8, ZB + 3.5], cast: false }));
  g.add(at(signBoard(['THE NOBEL', 'FOUNDATION'], 1.5, 0.6, { bg: '#f2d07a', fg: '#3a2410', border: '#7a4a1a', frame: '#7a4a1a' }), 0, 2.45, ZB + 0.03));
  g.add(M(new THREE.PlaneGeometry(8, 7), matte('#4a3226'), { at: [0, 3.6, 0.5], rot: [Math.PI / 2, 0, 0], cast: false })); // the ceiling
  // the fly press: a red cast frame on an iron stand, a screw, the ram, a lever arm with a ball handle
  const press = new THREE.Group(), red = paint('#c8262e', { roughness: 0.28 }), irn = metal('#2e2f38', 0.42, { metalness: 0.75 });
  press.add(inked(M(rbox(0.7, DIE - 0.05, 0.55, 0.03), irn, { at: [0, (DIE - 0.05) / 2, 0] })));
  press.add(inked(M(rbox(0.74, 0.06, 0.6, 0.02), red, { at: [0, DIE - 0.03, 0] })));
  for (const s of [-1, 1]) press.add(inked(M(rbox(0.1, 0.6, 0.14, 0.03), red, { at: [s * 0.26, DIE + 0.3, 0] })));
  press.add(inked(M(rbox(0.66, 0.14, 0.2, 0.04), red, { at: [0, DIE + 0.62, 0] })));
  for (const s of [-1, 1]) for (const y of [0.1, 0.5]) press.add(M(new THREE.SphereGeometry(0.016, 8, 6), brass(0.2), { at: [s * 0.26, DIE + y, 0.075], cast: false }));
  press.add(M(cyl(0.065, 0.04, 24), steel(0.2), { at: [0, DIE + 0.02, 0] }));
  at(press, PX, 0, PZ); g.add(press);
  const ram = new THREE.Group();
  ram.add(M(cyl(0.035, 0.6, 16), steel(0.22), { at: [0, 0.3, 0] }));
  for (let i = 0; i < 7; i++) ram.add(M(new THREE.TorusGeometry(0.04, 0.008, 6, 18), steel(0.3), { at: [0, 0.22 + i * 0.05, 0], rot: [Math.PI / 2 + 0.15, 0, 0], cast: false }));
  ram.add(inked(M(cyl(0.06, 0.07, 24), steel(0.18), { at: [0, 0, 0] }), 0.005));
  g.add(ram);
  const arm = new THREE.Group();
  arm.add(inked(M(cyl(0.025, ARM, 10), irn, { at: [ARM / 2, 0, 0], rot: [0, 0, Math.PI / 2] }), 0.006));
  arm.add(inked(M(new THREE.SphereGeometry(0.06, 16, 12), red, { at: [ARM, 0, 0] }), 0.006));
  arm.add(M(cyl(0.05, 0.08, 16), brass(0.2), { at: [0, 0, 0], rot: [Math.PI / 2, 0, 0] }));
  at(arm, ...PIV); g.add(arm);
  arm.traverse((o) => { o.userData.noCollide = true; }); // (the worker's hand closes round the ball; the hands do not bounce off it)
  const RAM0 = DIE + 0.24, RAM1 = DIE + 0.075;
  const handle = (t) => { const a = -Math.asin(0.38 * leverK(t) / ARM); return [PIV[0] + Math.cos(a) * ARM, PIV[1] + Math.sin(a) * ARM, PZ]; };
  timed.push((t) => { const k = leverK(t); ram.position.set(PX, lerp(RAM0, RAM1, k), PZ); arm.rotation.z = -Math.asin(0.38 * k / ARM); });
  // the blank on the die, then the struck medal
  const goldM = new THREE.MeshStandardMaterial({ color: '#f2bd4c', metalness: 1, roughness: 0.25 });
  const blank = M(cyl(0.055, 0.012, 32), goldM, { at: [PX, DIE + 0.046, PZ] });
  const struck = makeMedal({ name: 'JAMES FRANCK' }); struck.rotation.x = -Math.PI / 2; struck.position.set(PX, DIE + 0.046, PZ);
  blank.userData.floats = struck.userData.floats = true;
  g.add(blank, struck);
  timed.push((t) => { blank.visible = t < STRIKE; struck.visible = t >= STRIKE; });
  // the bench in front: a velvet tray with both new medals, names up; blanks, an ingot, tongs, a loupe
  const bench = G(inked(M(rbox(1.8, 0.06, 0.55, 0.015), F.wood(F.OAK, 401), { at: [0, 0.87, 0] })), inked(M(rbox(1.7, 0.6, 0.45, 0.02), F.wood('#6a4a30', 402), { at: [0, 0.5, 0] })));
  for (const s of [-1, 1]) bench.add(M(rbox(0.06, 0.84, 0.06, 0.01), F.wood('#5a3a24', 403), { at: [s * 0.85, 0.42, 0.22] }));
  at(bench, TRAY[0], 0, TRAY[2]); g.add(bench);
  const tray = G(inked(M(rbox(0.42, 0.03, 0.26, 0.01), paint('#5a2a1a', { roughness: 0.35 }), { at: [0, 0.015, 0] }), 0.005), M(rbox(0.38, 0.008, 0.22, 0.004), matte('#1e2a6a', 0.95), { at: [0, 0.032, 0], cast: false }));
  const newMedals = [makeMedal({ name: 'MAX VON LAUE' }), makeMedal({ name: 'JAMES FRANCK' })];
  newMedals.forEach((m, i) => { m.rotation.set(Math.PI / 2, 0, i ? 0.15 : -0.1); m.position.set(-0.1 + i * 0.2, 0.043, 0); tray.add(m); }); // backs up: the engraved names
  at(tray, TRAY[0], TRAY[1], TRAY[2] + 0.02); g.add(tray);
  for (let i = 0; i < 4; i++) g.add(M(cyl(0.055, 0.012, 28), goldM, { at: [-0.62, 0.906 + i * 0.013, TRAY[2] - 0.08] }));
  const ing = ingot(0.14); ing.position.set(0.55, 0.9, TRAY[2] - 0.05); ing.rotation.y = 0.3; g.add(ing);
  const tongs = G(M(lathe([[0.004, 0], [0.004, 0.4]], 6), steel(0.3), { rot: [0, 0, Math.PI / 2 - 0.1] }), M(lathe([[0.004, 0], [0.004, 0.4]], 6), steel(0.3), { rot: [0, 0, Math.PI / 2 + 0.1] }));
  at(tongs, 0.62, 0.91, TRAY[2] + 0.12, 0.3); tongs.userData.floats = true; g.add(tongs);
  // dressing: a furnace with a glowing crucible, shelves of dies and boxes, a drum, crates, a clock, a tool rack
  const furn = G(inked(M(rbox(0.8, 1.0, 0.7, 0.04), mapped(brickTex('#8a3a24', 9, [2, 2]), 0.85), { at: [0, 0.5, 0] })), M(rbox(0.36, 0.26, 0.05, 0.02), glow('#ff8a2a', 2.4), { at: [0, 0.45, 0.34], cast: false }), inked(M(cyl(0.12, 1.6, 12), metal('#3a3a40', 0.5), { at: [0, 1.8, -0.15] })));
  at(furn, -2.6, 0, -2.3, 0.4); g.add(furn);
  const heat = smoke({ at: [-2.55, 1.15, -2.0], rate: 5, life: 2, rise: 0.4, size: [0.1, 0.5], color: ['#ffd090', '#c9b8a8'], opacity: 0.15, seed: 4, soft: true });
  g.add(heat.g);
  const fp = new THREE.PointLight('#ff8a3a', 4, 4, 2); fp.position.set(-2.4, 1.0, -1.6); g.add(fp);
  const shelf = G(); for (const y of [1.3, 1.75, 2.2]) shelf.add(inked(M(rbox(1.5, 0.04, 0.3, 0.01), F.wood(F.WALNUT, 411), { at: [0, y, 0] }), 0.006));
  for (let i = 0; i < 9; i++) shelf.add(M(rbox(0.22, 0.16, 0.2, 0.02), i % 3 ? matte('#8a6a4a', 0.7) : paint('#2f5a8a'), { at: [-0.5 + (i % 3) * 0.5, 1.4 + Math.floor(i / 3) * 0.45, 0] }));
  at(shelf, 2.2, 0, ZB + 0.2); g.add(shelf);
  g.add(at(drum('#2f8f5a', 0.8, 0.26), 2.8, 0, -1.6), at(crate(0.6, 5), 2.5, 0, -0.5, 0.3));
  const clk = F.wallClock(0.2); at(clk, -1.4, 2.5, ZB); g.add(clk);
  const lamp = F.pendant({ drop: 0.8 }); at(lamp, 0.9, 3.6, -0.6); g.add(lamp);
  const ll = new THREE.PointLight('#ffe0b0', 5, 6, 2); ll.position.set(0, 2.5, -0.9); g.add(ll);

  // the worker on the lever
  const cast = makeCast(g, { ground: () => 0 });
  const wk = cast.add('worker', makeStickman(LOOK.worker), { at: [0.86, 0, -1.28], yaw: -0.6, face: 'calm' });
  wk.at(-1).reach(handle, { hand: 'R', hold: 100 });
  wk.at(-1).lookAt([0.25, 1.2, 0.6], { dur: 100 }); // (half to the press, half to us: his face, not his cap)
  wk.at(STRIKE - 0.6).face('stern');
  wk.at(STRIKE + 0.15).face('happy').lookAt([0.3, 1.5, 1.5], { dur: 3 });
  const sp = sparks();
  sp.burst(STRIKE, [PX, DIE + 0.06, PZ + 0.05], { count: 18, speed: 2.4, life: 0.4, streak: 0.04, dir: [0, 0.5, 1], cone: 0.9, seed: 2 });
  g.add(sp.g);
  const st = glint([{ at: [PX + 0.02, DIE + 0.07, PZ + 0.04], size: 0.2, t0: STRIKE + 0.1, dur: 0.4 }, { at: [TRAY[0] - 0.1, TRAY[1] + 0.06, TRAY[2] + 0.05], size: 0.16, t0: W.medals4, dur: 0.4 }, { at: [TRAY[0] + 0.1, TRAY[1] + 0.06, TRAY[2] + 0.05], size: 0.16, t0: W.medals4 + 0.12, dur: 0.4 }]);
  g.add(st.g);
  timed.push((t) => { sp.update(t); st.update(t); heat.update(t); });

  const shots = [
    // 12. the plaque over the press ("Foundation"), down to the strike ("struck"), on down to the tray of new medals ("medals")
    { name: 'workshop: the Nobel Foundation strikes both medals again', from: CUT.press, to: CUT.y1952, in: 'dissolve', mood: SHOP, shadow: 6, hazeD: 0.004,
      T: [CUT.press, W.foundation, W.struck, W.medals4, CUT.y1952],
      pos: [[0.4, 1.97, 2.6], [0.38, 1.92, 2.4], [0.3, 1.69, 1.5], [0.18, 1.4, 0.3], [0.17, 1.38, 0.22]],
      look: [[0.12, 1.0, -1.2], [0.12, 1.0, -1.2], [0.12, 1.0, -1.2], [0.12, 1.0, -1.2], [0.12, 1.0, -1.2]],
      fov: [46, 46, 44, 38, 38], focus: [4.3, 4.1, 2.8, 1.2, 1.15], K: [40, 40, 50, 80, 80], band: 0.05, pace: 'push' },
  ];
  return { g, cast, shots, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
