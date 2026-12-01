// 044 place: the FOUL GALLERY at Killingworth, where gas hisses out of a crack in the roof (a "blower"). Three flights:
//   s1   (CUT.s1)    the hook: Stephenson steps out of the doorway in the stopping and walks up the gallery toward us,
//                    his lamp burning; at "explosive gas" he looks up at the hissing crack and lifts the lamp toward it
//   s5   (CUT.s5)    the trial, October 1815: the two men back off through the doorway, out of sight; he walks on alone,
//                    holds the lamp in the stream of gas; the flame grows, flickers and goes out; no explosion; a dead
//                    lamp is useless underground
//   back (CUT.back)  the loop: the last line cuts back here and flies into flight 1's first pose; the place plays at
//                    t - LENGTH, so it shows the moment just before frame 0 (he is stepping out of the doorway)
// Local space: the gallery runs along z, floor y = 0, roof at H; cameras at +z look toward -z; people face +z. A plank
// stopping with a doorway closes the gallery at z = WALLZ. The crack is in the roof at the right-hand wall at
// z = BLOWER. Everything is a pure function of t.
import * as THREE from 'three';
import { matte, mapped, iron } from '@kit/toy/mat.js';
import { dir } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import {
  M, G, at, rbox, seg, sm, plankTex, STEPH, PITMAN, VIEWER, hang, geordieLamp, tunnel, crackTex, gasJet, lumps,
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
const WD = 3.0, H = 2.35, BLOWER = -2.6, WALLZ = -8.6;
const CRACK = [0.85, H - 0.06, BLOWER]; // where the gas comes out: a crack in the roof over the right of the walkway
const CRACK2 = [0.5, H - 0.05, -4.25]; // a second leak, just ahead of where the hook's walk ends (in the hook's frame)
const SPOT = [0.1, 0, -3.5]; // where he stands to hold the lamp in the gas
const START = [0.0, 0, -8.45]; // the doorway, where the hook's walk begins
const HOOK_TO = [0.12, 0, -4.6];
const LIFT = [0.88, 1.2, 0.42]; // the lamp held up into the gas (his left hand, in his own space)
const CHEST = [0.42, 0.0, 0.62];
// the first lamp's flame: burning; swells in the gas; flickers; goes out (no explosion)
const SWELL = W.grew - 0.25, FLICK = W.flickered - 0.12, OUT = W.out2 + 0.05;
export const flame1 = (t) => {
  if (t < CUT.s5 || t < SWELL) return 1;
  if (t < FLICK) return 1 + 0.5 * sm((t - SWELL) / 0.6);
  if (t < OUT) { const k = 1 - seg(t, FLICK, OUT); return 1.5 * k * (0.5 + 0.5 * Math.abs(Math.sin(t * 23))); }
  return 0;
};

// the stopping: a plank wall across the gallery with a doorway (DOOR wide), its door swung back against the wall
export function stopping(DOOR = 1.0, { WD = 3.0, H = 2.35, beyond = true } = {}) {
  const g = new THREE.Group(), wood = mapped(plankTex('#7a5a3a', 81, 6), 0.85), dark = matte('#4a3626', 0.85);
  const side = (WD - DOOR) / 2;
  for (const s of [-1, 1]) g.add(M(rbox(side, H, 0.08, 0.01), wood, { at: [s * (DOOR / 2 + side / 2), H / 2, 0] }));
  g.add(M(rbox(DOOR, H - 1.95, 0.08, 0.01), wood, { at: [0, 1.95 + (H - 1.95) / 2, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.12, 1.98, 0.14, 0.02), dark, { at: [s * (DOOR / 2 + 0.05), 0.99, 0.02] }));
  g.add(M(rbox(DOOR + 0.22, 0.12, 0.14, 0.02), dark, { at: [0, 1.98, 0.02] }));
  // the door, open, swung back toward the camera against the left panel
  const leaf = G(M(rbox(DOOR - 0.04, 1.9, 0.06, 0.02), mapped(plankTex('#8a6440', 82, 4), 0.85), { at: [(DOOR - 0.04) / 2, 0.97, 0] }));
  for (const y of [0.4, 1.0, 1.6]) leaf.add(M(rbox(DOOR - 0.04, 0.08, 0.08, 0.01), dark, { at: [(DOOR - 0.04) / 2, y, 0.03] }));
  leaf.add(M(new THREE.TorusGeometry(0.05, 0.01, 6, 12), iron(), { at: [DOOR - 0.14, 1.0, 0.07] }));
  leaf.position.set(-DOOR / 2, 0, 0.06);
  leaf.rotation.y = -1.75;
  g.add(leaf);
  // the dark beyond the doorway
  if (beyond) g.add(M(new THREE.PlaneGeometry(WD, H), matte('#120e10', 1), { at: [0, H / 2, -2.4], cast: false }));
  return g;
}

export function buildGallery() {
  const g = new THREE.Group(), timed = [];
  g.add(tunnel({ z0: WALLZ - 2.6, z1: 9, w: WD, h: H, seed: 3, wall: '#9a8e84', roof: '#8e8a86', floor: '#7e7066', seam: '#2e2a36', seamY: 0.4, step: 2.6, skip: [[BLOWER - 0.9, BLOWER + 0.9], [WALLZ - 0.6, WALLZ + 0.6]], timber: '#8a7458', rails: false }));
  g.add(at(stopping(), 0, 0, WALLZ));
  // the crack: a dark split in the roof that runs down into the wall, with loose shale round it
  g.add(M(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshStandardMaterial({ map: crackTex(11), transparent: true, alphaTest: 0.2, roughness: 0.6 }), { at: [CRACK[0] + 0.1, H - 0.005, BLOWER], rot: [Math.PI / 2, 0, Math.PI / 2], cast: false }));
  g.add(M(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshStandardMaterial({ map: crackTex(13), transparent: true, alphaTest: 0.2, roughness: 0.6 }), { at: [WD / 2 - 0.005, H - 0.5, BLOWER], rot: [0, -Math.PI / 2, -1.3], cast: false }));
  const shale = lumps([-0.3, -0.35, 0.3, 0.35], 26, 7, ['#4a4448', '#5a5458', '#2a2630'], [0.03, 0.09]);
  shale.rotation.z = Math.PI; shale.position.set(CRACK[0], H + 0.01, BLOWER); g.add(shale);
  g.add(at(lumps([-0.3, -0.5, 0.3, 0.5], 34, 9, ['#5a5458', '#6e6256', '#3a3440'], [0.03, 0.1]), WD / 2 - 0.4, 0, BLOWER));
  // dressing down the gallery: a derailed tub by the stopping, timber props, brattice cloth, tools, a bucket, a board
  g.add(at(tub({ seed: 6 }), -0.98, 0, WALLZ + 0.75, 0.08));
  g.add(at(propPile(6, 1.8, 4), -1.05, 0, -5.6), at(propPile(5, 1.6, 9), 1.08, 0, 3.2));
  g.add(at(brattice(1.2, 1.9, 6), -WD / 2 + 0.08, H - 0.15, -6.4, Math.PI / 2));
  const sp = shovel(); sp.rotation.set(0.0, 0, -0.32); g.add(at(sp, -WD / 2 + 0.28, 0, -1.2, 0.2));
  const pk = pick(); pk.rotation.set(Math.PI / 2, 0, 0.3); g.add(at(pk, -0.9, 0.03, 1.4, 0.5));
  // loose coal along the foot of each wall (the walkway down the middle is clear)
  g.add(at(bucket(), 1.15, 0, -5.0), at(lumps([-1.45, WALLZ + 0.2, -0.95, 8], 160, 21), 0, 0, 0), at(lumps([0.95, WALLZ + 0.2, 1.45, 8], 160, 22), 0, 0, 0));
  const warn = board(['DANGER', { t: 'FOUL AIR', size: 0.6 }], 0.8, 0.4, { bg: '#f3e0a0' });
  g.add(at(warn, 0.98, 1.45, WALLZ + 0.07));
  // puddles on the floor that catch the lamp light
  const wet = new THREE.MeshPhysicalMaterial({ color: '#3a3430', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4 });
  for (const [x, z, s] of [[-0.8, -0.4, 0.6], [0.7, -6.2, 0.45], [-0.45, 1.6, 0.5]]) g.add(M(new THREE.CircleGeometry(s, 24), wet, { at: [x, 0.006, z], rot: [-Math.PI / 2, 0, 0], scale: [1, 0.55, 1], cast: false }));

  // the second leak: a split in the roof with its own wisps
  g.add(M(new THREE.PlaneGeometry(1.1, 0.8), new THREE.MeshStandardMaterial({ map: crackTex(17), transparent: true, alphaTest: 0.2, roughness: 0.6 }), { at: [CRACK2[0], H - 0.004, CRACK2[2]], rot: [Math.PI / 2, 0, 0.5], cast: false }));
  const gas3 = gasJet({ at: CRACK2, drift: [-0.15, 0.25], rate: 22, size: [0.1, 0.75], opacity: 0.46, seed: 13 });
  g.add(gas3.g);
  // the gas: always hissing out of the crack and spreading along the roof
  const gas = gasJet({ at: CRACK, drift: [-0.3, 0.12], rate: 28, size: [0.1, 0.85], opacity: 0.46, seed: 5 });
  const gas2 = gasJet({ at: [CRACK[0] + 0.35, CRACK[1], CRACK[2] - 0.25], drift: [0.2, -0.1], rate: 14, size: [0.1, 0.75], opacity: 0.36, seed: 9 });
  g.add(gas.g, gas2.g);

  // ---- people ----
  const cast = makeCast(g);
  const st = cast.add('steph', makeStickman(STEPH), { at: START, yaw: 0, face: 'calm' });
  const moodie = cast.add('moodie', makeStickman(PITMAN), { at: [-0.55, 0, -6.3], yaw: 0.1, face: 'worried' });
  const wood = cast.add('wood', makeStickman(VIEWER), { at: [0.62, 0, -6.6], yaw: -0.15, face: 'worried' });
  const lamp1 = geordieLamp({ better: false, lightI: 2.6, seed: 1 });
  g.add(lamp1);
  const grip = { spin: hang(0, 1) };
  st.at(-10).hold(lamp1, { hand: 'L', grip, carry: CHEST });
  const crackAim = [CRACK[0] - 0.25, CRACK[1] - 0.3, CRACK[2]];

  // s1, the hook (and the loop before it): out of the doorway and up the gallery, slowly, the lamp burning in his hand
  const WALK0 = -2.65;
  st.at(WALK0).walkTo(HOOK_TO, { speed: 0.85, yaw: 0 });
  st.at(WALK0).lookAt([0.3, 1.3, 2], { dur: W.crack - WALK0 });
  st.at(W.crack).lookAt([CRACK2[0], CRACK2[1] - 0.2, CRACK2[2]], { dur: CUT.s2 - W.crack + 0.4 }).face('think');
  st.at(W.crack + 0.05).carry({ hand: 'L', carry: [0.85, 1.05, 0.45], in: 0.75 }); // the lamp up toward the leak

  // s5, the trial: all three inside the doorway; the men back off; he walks on alone to the blower
  st.at(CUT.s5).stand({ at: [0.1, 0, -5.0], yaw: 0 }).face('calm');
  st.at(CUT.s5).carry({ hand: 'L', carry: CHEST, in: 0.01 });
  st.at(CUT.s5).lookAt(crackAim, { dur: W.backed - CUT.s5 + 0.2 });
  st.at(W.walked - 0.35).walkTo(SPOT, { speed: 1.1, yaw: 0.05 }).face('stern');
  st.at(W.walked - 0.3).lookAt(crackAim, { dur: W.held2 - W.walked + 0.5 });
  // "right in the stream of gas": the lamp goes up into it, and he watches the flame
  st.at(W.held2 - 0.1).carry({ hand: 'L', carry: LIFT, in: 0.6 });
  st.at(W.held2 + 0.6).lookAt([1.2, 2.1, -2.6], { dur: OUT - W.held2 + 0.1 }).face('worried'); // up at the lamp in the gas
  // no explosion: a look at us, relief; then he lowers the dead lamp and frowns at it
  st.at(W.never - 0.1).lookAt([0.6, 1.5, 4], { dur: 1.3 }).face('happy');
  st.at(W.dead - 0.3).carry({ hand: 'L', carry: CHEST, in: 0.5 }).face('think');
  st.at(W.dead).lookAt(() => lamp1, { dur: CUT.s6 - W.dead }).face('sad');
  // the men: the firedamp man shakes his head; both turn and go back out through the doorway, out of sight
  moodie.at(CUT.s5).lookAt(() => lamp1, { dur: W.backed - CUT.s5 - 0.4 });
  moodie.at(CUT.s5 + 0.2).shakeHead(2);
  moodie.at(W.backed - 0.4).walkTo([-0.08, 0, WALLZ - 0.6], { speed: 1.7 }).then.walkTo([-1.0, 0, WALLZ - 0.75], { speed: 1.5 });
  wood.at(CUT.s5).lookAt(() => lamp1, { dur: W.backed - CUT.s5 });
  wood.at(W.backed + 0.05).walkTo([0.12, 0, WALLZ - 0.6], { speed: 1.7 }).then.walkTo([1.0, 0, WALLZ - 0.75], { speed: 1.5 });

  // dust on footfalls; star glints on the brass when it catches the light
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#8a7a6a', life: 0.6, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100 + 5000) });
  const lampAt = (l, dy = -0.12) => () => { const v = new THREE.Vector3(); l.getWorldPosition(v); g.worldToLocal(v); return [v.x, v.y + dy, v.z]; };
  const stars = glint([{ at: lampAt(lamp1), size: 0.16, t0: W.held2 + 0.5, dur: 0.35 }]);
  g.add(stars.g);
  timed.push((t) => { gas.update(t); gas2.update(t); gas3.update(t); dust.update(t); stars.update(t); });

  const open = {
    // the hook: he comes out of the doorway toward us; at "explosive gas" the camera tips up to the hissing crack
    name: 'gallery: a burning lamp at a crack leaking gas', from: CUT.s1, to: CUT.s2, in: 'cut', mood: GALLERY, shadow: 8, hazeD: 0.03,
    T: [CUT.s1, W.explosive - 0.1, CUT.s2],
    pos: [[0.5, 1.45, 0.9], [0.44, 1.5, 0.35], [0.38, 1.55, -0.1]],
    look: [[0.05, 1.3, -8.0], [0.2, 1.5, -5.2], [0.42, 1.85, -4.3]],
    fov: [27, 30, 33], focus: [8.9, 5.6, 3.5], K: 55, band: 0.05, pace: 'push',
  };
  const shots = [
    open,
    // the trial: the three by the doorway; push in as the men leave; up to the lamp in the gas; close on the flame as
    // it swells, flickers and dies; ease back for "no explosion" and the dead lamp
    { name: 'gallery: alone, the lamp in the gas', from: CUT.s5, to: CUT.s6, in: 'cut', mood: GALLERY, shadow: 8, hazeD: 0.03,
      T: [CUT.s5, W.sight, W.held2 + 0.5, W.grew, W.wentout + 0.2, W.never + 0.3, CUT.s6],
      pos: [[0.6, 1.45, 1.9], [0.5, 1.45, 1.0], [0.7, 1.5, 0.9], [0.66, 1.52, 0.25], [0.64, 1.52, 0.1], [0.5, 1.5, 0.4], [0.45, 1.48, 0.2]],
      look: [[0.05, 1.2, -5.6], [0.1, 1.3, -4.8], [0.4, 1.62, -3.2], [0.38, 1.62, -3.3], [0.38, 1.6, -3.3], [0.2, 1.45, -3.5], [0.2, 1.32, -3.5]],
      fov: [32, 31, 31, 29, 29, 31, 30], focus: [7.2, 6.0, 4.0, 2.9, 2.8, 3.9, 3.7], K: 55, band: 0.05, pace: 'push' },
  ];
  // the loop: the last line cuts back here and flies into flight 1's first pose, frame 0's picture
  shots.push(loopBack(open, CUT.back, CUT.end - 1 / 30, { lead: 0.9, name: 'loop: back to the doorway, frame 0' }));
  const labels = [
    ['EXPLOSIVE GAS', { at: [CRACK2[0] - 0.25, 1.95, CRACK2[2] + 0.2], from: W.explosive, to: CUT.s2 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['ALONE', { at: (t) => { const r = st.rootAt(t); return [r.x, 2.2, r.z]; }, from: W.alone - 0.05, to: W.stream - 0.1, size: 0.055 }],
    ['FIREDAMP', { at: [0.45, 2.0, BLOWER + 0.2], from: W.stream, to: W.grew - 0.15, size: 0.05, rim: '#8fe0a8' }],
    ['NO EXPLOSION', { at: [0.1, 2.2, -3.6], from: W.never - 0.1, to: W.dead - 0.15, size: 0.055, icon: 'tick', rim: '#49d67c' }],
    ['USELESS IN THE DARK', { at: [0.1, 2.2, -3.6], from: W.useless - 0.3, to: CUT.s6 - 0.05, size: 0.048, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - CUT.end : gt; // the loop shot shows this place just before frame 0
      lamp1.userData.setFlame(flame1(t), t);
      // the men are only in the trial
      moodie.actor.g.visible = wood.actor.g.visible = t >= CUT.s5;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
