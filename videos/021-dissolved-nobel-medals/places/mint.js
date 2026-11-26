// 021 place: after the war, the WORKSHOP where the medals are made again. ONE flight (CUT.s9):
//   on the bench, the flask (now clear, the gold settled out of it as a brown-gold powder), a dish of the recovered
//   gold and a small ingot; then the screw press: a worker swings its bar and the ram strikes a gold blank into a medal.
// Local space: floor y = 0, brick back wall at z = ZB, cameras at +z. A pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, metal, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, drum, crate } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { sparks, glint, smoke } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeMedal, makeFlask, FLASK, ingot, beaker, WORKER, TAU, seg, sm, lerp } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SHOP = {
  ...MOOD.ROOM, sunDir: dir(-25, 42), sun: '#ffe2bc', sunI: 2.5, top: '#9a7a60', hor: '#e8caa0', gnd: '#4d3a2e',
  envI: 0.95, haze: '#c9a57c', hazeD: 0.008, charTint: '#fff0d8', charShadow: [0.78, 0.72, 0.74], bloom: 0.65, exposure: 0.95, sat: 1.1,
};
const ZB = -3.0, TOP = 0.8;
const PRESS = { x: 0.7, z: -1.2, die: 0.8, ram0: 1.12, bar: 1.38 };
const STRIKE = W.struck + 0.05;

function brickTex() {
  const r = rng(17);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#c9b8a0'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const v = r(); c.fillStyle = `rgb(${150 + v * 40},${74 + v * 26},${54 + v * 20})`; c.fillRect(x * 64 + (y % 2) * 32 + 3, y * 32 + 3, 58, 26); }
  }, { repeat: [5, 3] });
}
function screwPress() {
  const g = new THREE.Group(), irn = metal('#2e2f38', 0.42, { metalness: 0.75 }), red = paint('#7a2a2e', { roughness: 0.3 });
  g.add(M(rbox(1.0, PRESS.die - 0.06, 0.8, 0.04), red, { at: [0, (PRESS.die - 0.06) / 2, 0] }));
  g.add(M(rbox(1.04, 0.06, 0.84, 0.02), irn, { at: [0, PRESS.die - 0.03, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.12, 0.56, 0.16, 0.03), red, { at: [s * 0.36, PRESS.die + 0.28, 0] }));
  g.add(M(rbox(0.9, 0.14, 0.2, 0.04), red, { at: [0, PRESS.die + 0.6, 0] })); // crossbeam
  for (const s of [-1, 1]) for (const y of [0.1, 0.5]) g.add(M(new THREE.SphereGeometry(0.018, 8, 6), brass(0.2), { at: [s * 0.36, PRESS.die + y, 0.085], cast: false })); // bolts
  g.add(M(cyl(0.07, 0.04, 24), steel(0.2), { at: [0, PRESS.die + 0.02, 0] })); // the die
  g.add(M(rbox(0.3, 0.02, 0.3, 0.01), brass(0.3), { at: [0, PRESS.die + 0.01, 0.0] }));
  const moving = new THREE.Group(); // the screw, ram and bar: they turn and drop together
  moving.add(M(cyl(0.045, 0.62, 16), steel(0.25), { at: [0, 0.31, 0] }));
  for (let i = 0; i < 8; i++) moving.add(M(new THREE.TorusGeometry(0.05, 0.01, 6, 20), steel(0.3), { at: [0, 0.15 + i * 0.05, 0], rot: [Math.PI / 2 + 0.15, 0, 0], cast: false }));
  moving.add(M(cyl(0.075, 0.08, 24), steel(0.2), { at: [0, 0.0, 0] })); // ram face
  moving.add(M(cyl(0.05, 0.1, 16), brass(0.2), { at: [0, PRESS.bar - PRESS.ram0, 0] }));
  moving.add(M(cyl(0.03, 2.3, 12), irn, { at: [0, PRESS.bar - PRESS.ram0, 0], rot: [0, 0, Math.PI / 2] }));
  for (const s of [-1, 1]) moving.add(M(new THREE.SphereGeometry(0.15, 20, 14), irn, { at: [s * 1.15, PRESS.bar - PRESS.ram0, 0] }));
  moving.position.y = PRESS.ram0;
  g.add(moving);
  g.userData.moving = moving;
  return g;
}

export function buildMint() {
  const g = new THREE.Group(), timed = [];
  // room
  const fl = F.parquetTex('#7a5a3a', 11).clone(); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(4, 4); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(8, 7), mapped(fl, 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0.5], cast: false }));
  g.add(M(new THREE.BoxGeometry(8, 3.4, 0.2), mapped(brickTex(), 0.85), { at: [0, 1.7, ZB - 0.1] }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.2, 3.4, 6), mapped(brickTex(), 0.85), { at: [s * 3.6, 1.7, ZB + 3] }));
  // a tall arched window with frosted panes
  g.add(M(new THREE.PlaneGeometry(1.2, 1.7), new THREE.MeshBasicMaterial({ color: new THREE.Color('#f8e6c0').multiplyScalar(1.15) }), { at: [-1.6, 2.0, ZB + 0.01], cast: false }));
  for (let i = 0; i < 3; i++) g.add(M(new THREE.BoxGeometry(1.24, 0.04, 0.05), matte('#3a3036', 0.6), { at: [-1.6, 1.15 + i * 0.85, ZB + 0.03] }));
  g.add(M(new THREE.BoxGeometry(0.04, 1.74, 0.05), matte('#3a3036', 0.6), { at: [-1.6, 2.0, ZB + 0.03] }));
  // the press
  const press = screwPress();
  at(press, PRESS.x, 0, PRESS.z);
  g.add(press);
  const mv = press.userData.moving;
  // angle of the bar and drop of the ram (the worker swings it on "struck")
  const ang = (t) => { const a = sm(seg(t, STRIKE - 0.55, STRIKE)); const reb = t > STRIKE ? 0.12 * Math.sin(Math.min(1, (t - STRIKE) / 0.35) * Math.PI) : 0; return 1.0 * a * a - reb; };
  const ramY = (t) => { const a = Math.max(0, ang(t)); return lerp(PRESS.ram0, PRESS.die + 0.08, a); };
  const rot = (t) => -0.35 - ang(t) * 0.6;
  timed.push((t) => { mv.rotation.y = rot(t); mv.position.y = ramY(t); });
  const barEnd = (t) => { const th = rot(t); return [PRESS.x + Math.cos(th) * 1.15, ramY(t) + (PRESS.bar - PRESS.ram0) + 0.03, PRESS.z - Math.sin(th) * 1.15]; };
  press.rotation.y = 0; mv.rotation.order = 'YXZ';
  // blank, then the new medal
  const blank = M(cyl(0.055, 0.012, 32), new THREE.MeshStandardMaterial({ color: '#f2bd4c', metalness: 1, roughness: 0.25 }), { at: [PRESS.x, PRESS.die + 0.046, PRESS.z] });
  const medal = makeMedal({ name: 'J. FRANCK' });
  medal.rotation.x = -Math.PI / 2; medal.position.set(PRESS.x, PRESS.die + 0.046, PRESS.z);
  g.add(blank, medal);
  timed.push((t) => { blank.visible = t < STRIKE; medal.visible = t >= STRIKE; });

  // the bench: the flask (clear now, the gold settled out), a dish of gold powder, an ingot, blanks, tongs
  const bench = G(M(rbox(2.0, 0.06, 0.8, 0.015), F.wood(F.OAK, 401), { at: [0, TOP - 0.03, 0] }), M(rbox(1.9, 0.6, 0.7, 0.02), F.wood('#6a4a30', 402), { at: [0, 0.4, 0] }));
  for (const s of [-1, 1]) bench.add(M(rbox(0.06, TOP, 0.06, 0.01), F.wood('#5a3a24', 403), { at: [s * 0.95, TOP / 2, 0.36] }));
  at(bench, -1.35, 0, -1.05);
  g.add(bench);
  const flask = makeFlask();
  flask.position.set(-1.75, TOP + FLASK.GRIP, -1.15);
  flask.userData.setColor('#f4eed6', 0.1, 0.25);
  flask.userData.setLevel(0.17);
  flask.userData.inside.add(M(cyl(FLASK.R0 - 0.02, 0.012, 40), new THREE.MeshStandardMaterial({ color: '#b07a2a', roughness: 0.9, metalness: 0.4 }), { at: [0, 0.008, 0] }));
  g.add(flask);
  const dish = G(M(lathe([[0.001, 0], [0.1, 0], [0.14, 0.04], [0.15, 0.045], [0.001, 0.02]], 28), paint('#efece4', { roughness: 0.4 })), M(lathe([[0.001, 0.07], [0.09, 0.025], [0.11, 0.02], [0.001, 0.02]], 24), new THREE.MeshStandardMaterial({ color: '#c99a3a', metalness: 0.6, roughness: 0.75 })));
  g.add(at(dish, -1.3, TOP, -0.95));
  const ing = ingot(0.14); ing.position.set(-0.95, TOP, -0.9); ing.rotation.y = 0.3; g.add(ing);
  for (let i = 0; i < 5; i++) g.add(M(cyl(0.055, 0.012, 28), new THREE.MeshStandardMaterial({ color: '#f2bd4c', metalness: 1, roughness: 0.25 }), { at: [-0.75 + (i % 2) * 0.004, TOP + 0.006 + i * 0.013, -1.25] }));
  g.add(at(beaker(0.14, 0.055, '#e8f0f2', 0.3), -1.95, TOP, -0.8), at(F.paperStack({ w: 0.22, d: 0.3, h: 0.03, seed: 8 }), -0.6, TOP, -0.8, 0.2));
  const tongs = G(M(pipe([[0, 0, 0], [0.3, 0.02, 0.02], [0.42, 0.01, 0.04]], 0.008, 6, 8), steel(0.3)), M(pipe([[0, 0, 0.02], [0.3, 0.02, 0.0], [0.42, 0.01, -0.02]], 0.008, 6, 8), steel(0.3)));
  g.add(at(tongs, -1.6, TOP + 0.02, -0.75, 0.4));
  // a small furnace with a glowing crucible, on the left
  const furn = G(M(rbox(0.8, 1.0, 0.7, 0.04), mapped(brickTex(), 0.85), { at: [0, 0.5, 0] }), M(rbox(0.36, 0.26, 0.05, 0.02), glow('#ff8a2a', 2.2), { at: [0, 0.45, 0.34], cast: false }), M(cyl(0.12, 1.6, 12), metal('#3a3a40', 0.5), { at: [0, 1.8, -0.15] }));
  furn.add(M(cyl(0.11, 0.14, 20, 0.08), matte('#6a6a70', 0.7), { at: [0, 1.07, 0.05] }), M(cyl(0.085, 0.01, 20), glow('#ffb84a', 2.6), { at: [0, 1.135, 0.05], cast: false }));
  g.add(at(furn, -2.9, 0, -2.2, 0.4));
  const heat = smoke({ at: [-2.9 + 0.02, 1.2, -2.15], rate: 5, life: 2, rise: 0.4, size: [0.1, 0.5], color: ['#f0c890', '#c9b8a8'], opacity: 0.15, seed: 4, soft: true });
  g.add(heat.g);
  const fp = new THREE.PointLight('#ff9a4a', 2.5, 3.5, 2); fp.position.set(-2.8, 1.0, -1.7); g.add(fp);
  // dressing: shelves of moulds and boxes, a drum, crates, a work lamp, a wall clock, tool rack
  const shelf = G(); for (const y of [1.3, 1.75, 2.2]) shelf.add(M(rbox(1.6, 0.04, 0.3, 0.01), F.wood(F.WALNUT, 411), { at: [0, y, 0] }));
  for (let i = 0; i < 9; i++) shelf.add(M(rbox(0.22, 0.16, 0.2, 0.02), i % 3 ? matte('#8a6a4a', 0.7) : paint('#2f5a4a'), { at: [-0.6 + (i % 3) * 0.6 + (i % 2) * 0.08, 1.4 + Math.floor(i / 3) * 0.45, 0] }));
  g.add(at(shelf, 1.9, 0, ZB + 0.2));
  g.add(at(drum('#2f5a4a', 0.8, 0.26), 2.7, 0, -2.0), at(crate(0.6, 5), 2.4, 0, -0.9, 0.3), at(crate(0.45, 6), 2.45, 0.6, -0.9, -0.2));
  const clk = F.wallClock(0.2); clk.position.set(0.4, 2.6, ZB); g.add(clk);
  const rack = G(M(rbox(1.0, 0.05, 0.04, 0.01), F.wood(F.OAK, 421), { at: [0, 0, 0] }));
  for (let i = 0; i < 5; i++) rack.add(M(cyl(0.012, 0.35, 6), steel(0.3), { at: [-0.4 + i * 0.2, -0.2, 0.03] }), M(rbox(0.06, 0.06, 0.03, 0.01), i % 2 ? steel(0.3) : matte('#a8794a', 0.7), { at: [-0.4 + i * 0.2, -0.4, 0.03] }));
  g.add(at(rack, -0.4, 1.9, ZB + 0.02));
  const lamp = F.pendant({ drop: 0.9 }); lamp.position.set(0.5, 3.4, -1.0); g.add(lamp);
  const ll = new THREE.PointLight('#ffe0b0', 3.5, 6, 2); ll.position.set(0.5, 2.4, -1.0); g.add(ll);

  // the worker at the press bar
  const cast = makeCast(g);
  const wk = cast.add('worker', makeStickman(WORKER), { at: [1.75, 0, 0.05], yaw: -0.9, face: 'calm' });
  wk.at(-1).reach(barEnd, { hand: 'R', hold: 100 }).lookAt([PRESS.x, PRESS.die, PRESS.z], { dur: 100 });
  wk.at(STRIKE - 0.6).face('stern');
  wk.at(STRIKE + 0.1).lookAt([1.2, 1.5, 3.2], { dur: 100 }).face('happy');
  // strike: sparks and a glint on the new medal
  const sp = sparks();
  sp.burst(STRIKE, [PRESS.x, PRESS.die + 0.06, PRESS.z + 0.05], { count: 16, speed: 2.4, life: 0.35, streak: 0.04, dir: [0, 0.5, 1], cone: 0.8, seed: 2 });
  g.add(sp.g);
  const st = glint([{ at: [PRESS.x + 0.02, PRESS.die + 0.07, PRESS.z + 0.04], size: 0.2, t0: STRIKE + 0.12, dur: 0.4 }, { at: [-0.95, TOP + 0.05, -0.88], size: 0.14, t0: W.recovered + 0.1, dur: 0.4 }]);
  g.add(st.g);
  timed.push((t) => { sp.update(t); st.update(t); heat.update(t); });

  const shots = [{
    name: 'workshop: the gold recovered; the press strikes a new medal', from: CUT.s9, to: CUT.s10, in: 'flash', mood: SHOP, shadow: 6, band: 0.04,
    T: [CUT.s9, W.recovered + 0.2, W.foundation + 0.2, STRIKE - 0.1, CUT.s10],
    pos: [[-1.15, 1.75, 1.7], [-1.0, 1.65, 1.35], [0.95, 1.9, 3.5], [1.45, 1.8, 3.3], [0.95, 1.5, 1.8]],
    look: [[-1.35, 0.95, -1.0], [-1.25, 0.95, -1.0], [1.05, 1.1, -0.9], [1.32, 1.0, -0.9], [0.8, 0.92, -1.15]],
    fov: [34, 33, 35, 36, 31], focus: [2.85, 2.45, 4.4, 4.2, 2.85], K: [50, 55, 45, 45, 50],
  }];
  const labels = [
    ['GOLD RECOVERED', { at: [-1.25, TOP + 0.5, -0.9], from: W.recovered, to: W.foundation - 0.15, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['NOBEL FOUNDATION', { at: [1.15, 2.05, -1.0], from: W.foundation, to: CUT.s10 - 0.05, size: 0.048, rim: '#f6c35a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
