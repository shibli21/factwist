// 044 place: the FOUL GALLERY at Killingworth, where gas hisses out of a crack in the roof (a "blower"). Three flights:
//   s1  (CUT.s1)   the hook: Stephenson walks toward the blower with his first lamp burning
//   s5  (CUT.s5)   the trial, October 1815: flame in the lamp, gas in the mine; he holds the lamp up to the blower; the
//                  flame swells, flickers and goes out; no explosion; the first lamp barely lit the mine
//   s10 (CUT.s10)  the last line (November): the better lamp burns steadily at the same blower
// Local space: the gallery runs along z, floor y = 0, roof at H; cameras at +z look toward -z; people face +z.
// The crack is in the roof at the right-hand wall (x = +W/2) at z = BLOWER. Everything is a pure function of t.
import * as THREE from 'three';
import { matte, mapped, glow, iron } from '@kit/toy/mat.js';
import { dir } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, lathe, rng, seg, sm, STEPH, PITMAN, hang, geordieLamp, tunnel, crackTex, gasJet, lumps,
  tub, pick, shovel, bucket, propPile, brattice, board,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
// warm lamp-lit gloom, kept bright enough to read: the key comes from the camera side, warm fill all round
export const GALLERY = {
  sunDir: dir(-18, 34), sun: '#ffd8a8', sunI: 2.3,
  top: '#c8a47c', hor: '#d9b48a', gnd: '#6a5444', glow: 0.3, disc: 0, envI: 1.25,
  haze: '#5a4638', hazeD: 0.035, charTint: '#ffe6c4', charShadow: [0.66, 0.6, 0.62], bloom: 0.85, exposure: 1.2, sat: 0.98,
};
const WD = 3.0, H = 2.35, BLOWER = -1.0;
const CRACK = [WD / 2 - 0.06, H - 0.45, BLOWER]; // where the gas comes out
const SPOT = [0.1, 0, -2.0]; // where he stands for the trial
const PIT_HIDE = [-1.0, 0, -7.4]; // the pitman keeps well back, behind a prop
// the first lamp's flame: burning; swells in the gas; flickers; goes out (no explosion)
const SWELL = W.moment - 0.2, FLICK = W.warned - 0.2, OUT = W.no + 0.05;
export const flame1 = (t) => {
  if (t < CUT.s5 || t < SWELL) return 1;
  if (t < FLICK) return 1 + 0.45 * sm((t - SWELL) / 0.6);
  if (t < OUT) { const k = 1 - seg(t, FLICK, OUT); return 1.45 * k * (0.55 + 0.45 * Math.abs(Math.sin(t * 23))); }
  return 0;
};

export function buildGallery() {
  const g = new THREE.Group(), timed = [];
  g.add(tunnel({ z0: -14, z1: 9, w: WD, h: H, seed: 3, wall: '#9a8e84', roof: '#8e8a86', floor: '#7e7066', seam: '#2e2a36', seamY: 0.4, step: 2.6, skip: [[BLOWER - 0.9, BLOWER + 0.9]], timber: '#8a7458' }));
  // the crack: a dark split in the roof that runs down into the wall, with loose shale round it
  const ct = crackTex(11);
  g.add(M(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshStandardMaterial({ map: ct, transparent: true, alphaTest: 0.2, roughness: 0.6 }), { at: [WD / 2 - 0.55, H - 0.005, BLOWER], rot: [Math.PI / 2, 0, Math.PI / 2], cast: false }));
  g.add(M(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshStandardMaterial({ map: crackTex(13), transparent: true, alphaTest: 0.2, roughness: 0.6 }), { at: [WD / 2 - 0.005, H - 0.5, BLOWER], rot: [0, -Math.PI / 2, -1.3], cast: false }));
  const shale = lumps([-0.3, -0.35, 0.3, 0.35], 26, 7, ['#4a4448', '#5a5458', '#2a2630'], [0.03, 0.09]);
  shale.rotation.z = Math.PI; shale.position.set(WD / 2 - 0.35, H + 0.01, BLOWER); g.add(shale);
  g.add(at(lumps([-0.4, -0.6, 0.4, 0.6], 40, 9, ['#5a5458', '#6e6256', '#3a3440'], [0.03, 0.1]), WD / 2 - 0.45, 0, BLOWER));
  // dressing down the gallery: a tub, timber props, brattice cloth, a door, tools, a bucket, a warning board
  g.add(at(tub({ seed: 6 }), 0, 0, -10.5), at(tub({ seed: 8, coal: false }), 0, 0, -12.0));
  g.add(at(propPile(6, 1.8, 4), -1.05, 0, -4.6), at(propPile(5, 1.6, 9), 1.08, 0, 3.2));
  g.add(at(brattice(1.2, 1.9, 6), -WD / 2 + 0.08, H - 0.15, -5.4, Math.PI / 2));
  const door = G(M(rbox(1.5, 1.95, 0.08, 0.02), matte('#7a5636', 0.8), { at: [0, 0.98, 0] }));
  for (const y of [0.4, 1.0, 1.6]) door.add(M(rbox(1.5, 0.08, 0.1, 0.01), matte('#5a4030', 0.85), { at: [0, y, 0.03] }));
  door.add(M(new THREE.TorusGeometry(0.05, 0.01, 6, 12), iron(), { at: [0.55, 1.0, 0.09] }));
  g.add(at(door, 0, 0, -13.2));
  const sp = shovel(); sp.rotation.set(0.0, 0, -0.32); g.add(at(sp, -WD / 2 + 0.28, 0, -0.4, 0.2));
  const pk = pick(); pk.rotation.set(Math.PI / 2, 0, 0.3); g.add(at(pk, -0.9, 0.03, 1.4, 0.5));
  g.add(at(bucket(), 1.15, 0, -3.3), at(lumps([-1.4, -12, 1.4, 8], 320, 21), 0, 0, 0));
  const warn = board(['DANGER', { t: 'FOUL AIR', size: 0.6 }], 0.9, 0.44, { bg: '#f3e0a0' });
  g.add(at(warn, -0.75, 1.9, -6.95));
  // puddles on the floor that catch the lamp light
  const wet = new THREE.MeshPhysicalMaterial({ color: '#3a3430', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4 });
  for (const [x, z, s] of [[-0.8, 0.6, 0.6], [0.7, -4.2, 0.45], [-0.3, -8.0, 0.7]]) g.add(M(new THREE.CircleGeometry(s, 24), wet, { at: [x, 0.006, z], rot: [-Math.PI / 2, 0, 0], scale: [1, 0.55, 1], cast: false }));

  // the gas: always hissing out of the crack and spreading along the roof
  const gas = gasJet({ at: CRACK, drift: [-0.42, 0.12], rate: 26, size: [0.1, 0.85], opacity: 0.42, seed: 5 });
  const gas2 = gasJet({ at: [CRACK[0], CRACK[1] + 0.25, CRACK[2] - 0.25], drift: [-0.3, -0.1], rate: 14, size: [0.1, 0.75], opacity: 0.34, seed: 9 });
  g.add(gas.g, gas2.g);

  // ---- people ----
  const cast = makeCast(g);
  const st = cast.add('steph', makeStickman(STEPH), { at: [0.15, 0, -7.2], yaw: 0, face: 'calm' });
  const pit = cast.add('pitman', makeStickman(PITMAN), { at: PIT_HIDE, yaw: 0.35, face: 'worried' });
  const lamp1 = geordieLamp({ better: false, lightI: 2.6, seed: 1 });
  const lamp2 = geordieLamp({ better: true, lightI: 2.8, seed: 2 });
  g.add(lamp1, lamp2);
  const grip = { spin: hang(0, 1) };
  st.at(-10).hold(lamp1, { hand: 'L', grip, carry: [0.42, 0.0, 0.62] });
  cast.attach(lamp2, -10, st.actor.sockets.handL, grip);
  const crackAim = [CRACK[0] - 0.25, CRACK[1] - 0.3, CRACK[2]];

  // s1, the hook: he walks up the gallery toward the blower, the lamp burning in his hand
  st.at(0).walkTo([SPOT[0], 0, SPOT[2]], { speed: 1.5, yaw: 0 });
  st.at(0).lookAt([0.4, 1.3, 2], { dur: 2.7 });
  st.at(W.explosive - 0.25).lookAt(crackAim, { dur: 0.9 }).face('think');

  // s5, the trial: on the spot under the blower, the lamp at his chest
  st.at(CUT.s5).stand({ at: SPOT, yaw: 0.1 }).face('calm');
  st.at(CUT.s5).carry({ hand: 'L', carry: [0.4, -0.02, 0.66], in: 0.01 });
  st.at(CUT.s5).lookAt(() => lamp1, { dur: W.gas3 - CUT.s5 - 0.15 });
  st.at(W.gas3 - 0.1).lookAt(crackAim, { dur: W.moment - W.gas3 + 0.5 });
  // "the moment the pitman had warned about": he lifts the lamp up into the gas
  st.at(W.moment - 0.55).carry({ hand: 'L', carry: [0.7, 0.95, 0.45], in: 0.55 }).face('worried');
  st.at(W.moment + 0.4).lookAt(() => lamp1, { dur: OUT - W.moment - 0.2 });
  // no explosion: relief, a look at us; then he lowers the dead lamp and frowns at it
  st.at(W.no - 0.05).lookAt([0.3, 1.4, 4], { dur: 1.2 }).face('happy');
  st.at(W.barely - 0.35).carry({ hand: 'L', carry: [0.38, -0.05, 0.7], in: 0.4 }).face('think');
  st.at(W.barely - 0.2).lookAt(() => lamp1, { dur: CUT.s6 - W.barely }).face('sad');
  // the pitman peeks round the prop, covers his ears at "the moment", then lets out his breath
  pit.at(CUT.s5).lookAt(st, { dur: 30 });
  pit.at(W.moment - 0.1).coverEars(W.no - W.moment + 0.1, { face: 'angry' });
  pit.at(W.no + 0.15).face('happy').after(0.1).nod(2);
  pit.at(W.barely + 0.1).shrug(1.0, { face: 'smug' });

  // s10, November: the better lamp held up into the gas, burning steadily; the pitman beside him now
  st.at(CUT.s10).stand({ at: SPOT, yaw: 0.15 }).face('happy');
  st.at(CUT.s10).carry({ hand: 'L', carry: [0.7, 0.9, 0.45], in: 0.01 });
  st.at(CUT.s10).lookAt(() => lamp2, { dur: W.kept - CUT.s10 - 0.1 });
  st.at(W.kept).lookAt([0.6, 1.4, 4.5], { dur: 3 }).face('smug');
  pit.at(CUT.s10).stand({ at: [-0.72, 0, -2.9], yaw: 0.55 }).face('happy');
  pit.at(CUT.s10).lookAt(() => lamp2, { dur: 1.2 });
  pit.at(W.kept + 0.1).nod(2).lookAt([0.4, 1.4, 4], { dur: 2 });

  // dust on footfalls; star glints on the brass when it catches the light
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#8a7a6a', life: 0.6, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  const lampAt = (l) => () => { const v = new THREE.Vector3(); l.getWorldPosition(v); g.worldToLocal(v); return [v.x, v.y - 0.12, v.z]; };
  const stars = glint([{ at: lampAt(lamp2), size: 0.16, t0: W.kept + 0.1, dur: 0.4 }]);
  g.add(stars.g);
  timed.push((t) => { gas.update(t); gas2.update(t); dust.update(t); stars.update(t); });

  const shots = [
    // the hook: he walks up the gallery toward us; at "explosive gas" the camera tips up to the hissing crack
    { name: 'gallery: a burning lamp into a mine full of gas', from: CUT.s1, to: CUT.s2, in: 'cut', mood: GALLERY, shadow: 8, hazeD: 0.03,
      T: [CUT.s1, 1.8, CUT.s2],
      pos: [[0.55, 1.5, 6.4], [0.45, 1.55, 5.7], [0.15, 1.6, 4.9]],
      look: [[0.05, 1.15, -5.0], [0.1, 1.25, -3.5], [0.45, 1.6, -1.8]],
      fov: [32, 32, 33], focus: [13.2, 10.2, 6.8], K: 55, band: 0.05 },
    // the trial: close on the flame in the lamp, up to the gas, out to the raised lamp and the pitman far behind
    { name: 'gallery: the trial at the blower', from: CUT.s5, to: CUT.s6, in: 'cut', mood: GALLERY, shadow: 8, hazeD: 0.03,
      T: [CUT.s5, W.gas3 - 0.1, W.moment, W.no, W.barely + 0.2, CUT.s6],
      pos: [[1.15, 1.3, 1.6], [0.95, 1.4, 3.3], [0.2, 1.55, 4.3], [-0.35, 1.5, 4.2], [-0.2, 1.4, 3.2], [-0.05, 1.38, 2.8]],
      look: [[0.4, 0.95, -1.8], [0.6, 1.55, -1.6], [0.25, 1.4, -3.2], [0.15, 1.35, -2.8], [0.35, 1.05, -1.9], [0.4, 1.0, -1.9]],
      fov: [30, 33, 33, 33, 31, 30], focus: [3.7, 5.3, 6.4, 6.3, 5.2, 4.8], K: 55, band: 0.05 },
    // the last line: the better lamp burning in the gas, a slow drift round him
    { name: 'gallery: the lamp kept the fire inside', from: CUT.s10, to: CUT.end, in: 'flash', mood: GALLERY, shadow: 8, hazeD: 0.03,
      T: [CUT.s10, CUT.end],
      pos: [[1.3, 1.45, 3.9], [0.7, 1.5, 4.6]],
      look: [[0.1, 1.4, -1.8], [0.0, 1.35, -2.0]],
      fov: [32, 32], focusOn: [0.2, 1.3, -1.9], K: 55, band: 0.05 },
  ];
  const labels = [
    ['GEORGE STEPHENSON', { at: (t) => { const r = st.rootAt(t); return [r.x, 2.25, r.z]; }, from: 0.15, to: W.explosive - 0.1, size: 0.048 }],
    ['EXPLOSIVE GAS', { at: [0.75, 1.95, BLOWER], from: W.explosive, to: CUT.s2 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['FLAME INSIDE', { at: lampAt(lamp1), from: W.flame3 - 0.05, to: W.gas3 - 0.2, size: 0.05, icon: 'dot', rim: '#f6c35a' }],
    ['FIREDAMP', { at: [0.8, 2.05, BLOWER], from: W.gas3, to: W.moment - 0.1, size: 0.05, rim: '#8fe0a8' }],
    ['NO EXPLOSION', { at: [0.1, 2.2, -2.4], from: W.no - 0.05, to: W.barely - 0.15, size: 0.055, icon: 'tick', rim: '#49d67c' }],
    ['BARELY LIT', { at: [0.1, 2.15, -2.4], from: W.barely, to: CUT.s6 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['FIRE KEPT INSIDE', { at: [0.1, 2.2, -2.3], from: W.kept - 0.05, to: CUT.end - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const late = t >= CUT.s10;
      lamp1.visible = !late;
      lamp2.visible = late;
      lamp1.userData.setFlame(flame1(t), t);
      lamp2.userData.setFlame(1, t);
      if (lamp1.userData.light) lamp1.userData.light.visible = !late;
      if (lamp2.userData.light) lamp2.userData.light.visible = late;
      // the pitman only watches the trial and stands by for the last line
      pit.actor.g.visible = t >= CUT.s5;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
