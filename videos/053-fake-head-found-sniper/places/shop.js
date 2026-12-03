// 053 place: a LONDON THEATRE WIG MAKER's shop. The camera looks -z: Hesketh-Prichard in his tweeds near (he picks a
// painted dummy head off the counter and turns its face to us), the wig maker behind the counter in the middle, and
// the back wall of shelves full of wig blocks, painted heads, beards and masks behind them.  s5
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, glass } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, signTex, rng, plankTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { parquetTex, pendant, framed, rug, wallClock, typedTex, wood, WALNUT, OAK } from '@kit/toy/furniture.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { HP_LONDON, WIGMAKER, dummyHead, wigBlock, showHead, beardOnHook, stageMask } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const ZB = -3.2, CT = 0.98; // back wall, counter top

export function buildShop() {
  const g = new THREE.Group(), timed = [];
  const r = rng(21);
  g.add(M(new THREE.PlaneGeometry(10, 9), mapped(parquetTex('#9a6434', 3), 0.5), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.2], cast: false }));
  const paper = mapped(signTex([''], { w: 256, h: 256, bg: '#5a2a34', fg: '#5a2a34' }), 0.8);
  g.add(M(new THREE.PlaneGeometry(10, 3.6), matte('#4f6a5a', 0.8), { at: [0, 1.8, ZB], cast: false }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(9, 3.6), matte('#4f6a5a', 0.8), { at: [s * 3.6, 1.8, 1.2], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  g.add(M(rbox(10, 0.9, 0.04, 0.01), wood(WALNUT, 5), { at: [0, 0.45, ZB + 0.03] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.04, 0.9, 9, 0.01), wood(WALNUT, 6), { at: [s * 3.58, 0.45, 1.2] }));

  // ---- the back wall of shelves: wig blocks, painted heads, beards on hooks, masks ----
  const shelfW = wood(WALNUT, 11);
  for (const [y, k] of [[1.1, 0], [1.6, 1], [2.1, 2], [2.6, 3]]) {
    g.add(M(rbox(6.4, 0.05, 0.4, 0.01), shelfW, { at: [0, y, ZB + 0.22] }));
    for (let i = 0; i < 11; i++) {
      const x = -2.9 + i * 0.58 + (k % 2) * 0.18;
      if (x > 3.0) continue;
      const kind = (i + k) % 4;
      const hairs = ['#6a4426', '#d8c8a0', '#2a2024', '#b85a2a', '#e8e2d8', '#8a5a30'];
      const item = kind === 3 ? showHead(['#6a6440', '#3a3a5a', '#8a2a2a'][(i + k) % 3]) : wigBlock(hairs[(i * 3 + k) % 6], i * 7 + k, kind % 3);
      at(item, x, y + 0.025, ZB + 0.24, (r() - 0.5) * 0.4);
      g.add(item);
    }
  }
  for (const s of [-1, 1]) g.add(M(rbox(0.06, 2.0, 0.42, 0.01), shelfW, { at: [s * 3.25, 1.85, ZB + 0.22] }));
  // beards and moustaches on hooks along a rail, masks above
  g.add(M(rbox(6, 0.05, 0.04, 0.01), brass(0.25), { at: [0, 3.05, ZB + 0.06] }));
  for (let i = 0; i < 14; i++) g.add(at(beardOnHook(['#5a3a24', '#cfc8bc', '#2a2024', '#a05a2a'][i % 4]), -2.8 + i * 0.43, 3.02, ZB + 0.04));
  for (const x of [-2.0, 2.0]) { const m = stageMask(); m.position.set(x, 3.35, ZB + 0.06); g.add(m); }
  // the sign over the shelves
  g.add(M(new THREE.PlaneGeometry(2.6, 0.5), mapped(signTex(['THEATRICAL WIGS'], { w: 768, h: 148, bg: '#1e2a24', fg: '#f2c54e', border: '#f2c54e' }), 0.4), { at: [0, 3.55, ZB + 0.05], cast: false }));

  // ---- the counter: a mahogany counter with a glass case, a brass bell, a ledger, combs, two dummy heads ----
  const counter = G(M(rbox(4.2, CT - 0.04, 0.7, 0.02), wood('#5a2a20', 12), { at: [0, (CT - 0.04) / 2, 0] }), M(rbox(4.3, 0.04, 0.78, 0.01), wood(WALNUT, 13), { at: [0, CT - 0.02, 0] }));
  for (let i = 0; i < 4; i++) counter.add(M(rbox(0.9, 0.5, 0.01, 0.005), wood('#6a3424', 14 + i), { at: [-1.5 + i * 1.0, 0.45, 0.355] }));
  at(counter, 0.4, 0, -1.55);
  g.add(counter);
  const bell = G(M(cyl(0.06, 0.02, 16), wood(WALNUT, 3), { at: [0, 0.01, 0] }), M(new THREE.SphereGeometry(0.055, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), brass(0.15), { at: [0, 0.02, 0] }), M(cyl(0.008, 0.03, 8), brass(0.15), { at: [0, 0.09, 0] }));
  g.add(at(bell, 1.7, CT, -1.35));
  g.add(M(new THREE.PlaneGeometry(0.5, 0.34), mapped(typedTex({ seed: 6, head: 'ORDERS', lines: 10 }), 0.8), { rot: [-Math.PI / 2, 0, 0.15], at: [0.9, CT + 0.004, -1.5], cast: false }));
  g.add(M(rbox(0.16, 0.01, 0.04, 0.005), paint('#2a2024'), { at: [1.25, CT + 0.006, -1.3], rot: [0, 0.4, 0] }));
  const glassCase = G(M(rbox(1.0, 0.3, 0.5, 0.01), glass('#dff0f4', 0.25), { at: [0, 0.15, 0] }), M(rbox(1.02, 0.02, 0.52, 0.005), brass(0.25), { at: [0, 0.3, 0] }));
  for (let i = 0; i < 4; i++) glassCase.add(M(new THREE.SphereGeometry(0.05, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), matte(['#5a3a24', '#cfc8bc', '#2a2024', '#a05a2a'][i], 0.7), { at: [-0.36 + i * 0.24, 0.0, 0], scale: [1.2, 0.6, 0.8] }));
  g.add(at(glassCase, 2.1, CT, -1.6));
  // the other dummy head stays on its stand on the counter
  const spare = showHead('#6a6440');
  at(spare, -0.7, CT, -1.6, 0.3);
  g.add(spare);
  // a cheval mirror, a theatre bill in a frame, a hat stand, a gaslight pendant, a clock, a rug
  const mirror = G(M(rbox(0.7, 1.5, 0.04, 0.02), wood(WALNUT, 20), { at: [0, 1.0, 0] }), M(new THREE.PlaneGeometry(0.6, 1.4), new THREE.MeshPhysicalMaterial({ color: '#cfe0e6', roughness: 0.02, metalness: 1, envMapIntensity: 1.6 }), { at: [0, 1.0, 0.025], cast: false }), M(rbox(0.5, 0.05, 0.4, 0.01), wood(WALNUT, 21), { at: [0, 0.025, 0] }));
  g.add(at(mirror, 3.0, 0, -0.3, -0.9));
  g.add(at(framed(0.7, 1.0, (c, w, h) => { c.fillStyle = '#efe0c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a1e1a'; c.font = 'bold 54px Georgia, serif'; c.textAlign = 'center'; c.fillText('HAMLET', w / 2, 120); c.fillStyle = '#2a2430'; c.font = '30px Georgia, serif'; c.fillText('DRURY LANE', w / 2, 190); c.fillText('NIGHTLY', w / 2, 240); c.fillStyle = '#b5342c'; c.beginPath(); c.arc(w / 2, 360, 70, 0, 6.283); c.fill(); }, { seed: 4 }), -3.56, 2.0, -0.6, Math.PI / 2));
  g.add(at(framed(0.6, 0.8, (c, w, h) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2430'; c.font = 'bold 40px Georgia, serif'; c.textAlign = 'center'; c.fillText('WIGS', w / 2, 90); c.fillText('BEARDS', w / 2, 150); c.fillText('MASKS', w / 2, 210); }, { gilt: true }), -3.56, 2.0, 0.6, Math.PI / 2));
  for (const x of [-1.3, 1.6]) { const pd = pendant({ drop: 0.9, r: 0.17 }); pd.userData.floats = true; g.add(at(pd, x, 3.6, -0.6)); } // (hung from the ceiling)
  g.add(at(wallClock(0.2), 3.56, 2.6, -1.8, -Math.PI / 2));
  g.add(at(rug(2.6, 1.6, { seed: 2 }), -0.4, 0.004, 0.3));
  const lamp = new THREE.PointLight('#ffd8a0', 5, 7, 1.5); lamp.position.set(0, 2.8, 0); g.add(lamp);

  // ================= the people =================
  const cast = makeCast(g);
  const HPP = [-0.95, 0, -0.88], HPY = 0.75;
  const hp = cast.add('hp', makeStickman(HP_LONDON), { at: HPP, yaw: HPY, face: 'smug' });
  const wm = cast.add('wigmaker', makeStickman(WIGMAKER), { at: [0.25, 0, -2.25], yaw: 0.0, face: 'happy' });
  const head = dummyHead({ capColor: '#5a4a3a' });
  head.userData.cig.visible = false;
  head.userData.floats = true; // (on its stand on the counter, then in his hands)
  head.userData.carried = true;
  g.add(head);
  const HR = head.userData.R;
  const ON = [-0.9, CT + 0.12 + HR * 1.25, -1.22];
  const stand = G(M(cyl(0.08, 0.02, 18), paint('#3a2a24', { roughness: 0.35 }), { at: [0, 0.01, 0] }), M(cyl(0.025, 0.12, 10), paint('#3a2a24', { roughness: 0.35 }), { at: [0, 0.07, 0] }));
  g.add(at(stand, ON[0], CT, ON[2]));
  const fwd = (y, d) => [Math.sin(y) * d, Math.cos(y) * d];
  const T0 = W.bought - 0.15, T1 = W.dummy + 0.35, T2 = W.heads + 0.25;
  const held = (t) => {
    const k = ease((t - T0) / (T1 - T0)), [fx, fz] = fwd(HPY, 0.43);
    const b = [HPP[0] + fx, 0.86, HPP[2] + fz];
    return ON.map((v, i) => v + (b[i] - v) * k);
  };
  const yawH = (t) => -0.4 + (0.4 + 0.15) * ease((t - T1) / (T2 - T1)); // the face turns from the shelves to us (+z)
  const side = (t, s) => { const p = held(t), rx = -Math.cos(HPY), rz = Math.sin(HPY); return [p[0] - s * rx * (HR - 0.02), p[1] - 0.04, p[2] - s * rz * (HR - 0.02)]; }; // (along his shoulder line)
  hp.at(-10).lookAt([0.4, 1.45, 3.6], { dur: 10 + W.hesketh + 0.8 });
  hp.at(W.hunting).lookAt(() => held(W.dummy), { dur: 1.3 }).face('think');
  hp.at(T0 - 0.75).reach((t) => side(t, 1), { hand: 'L', in: 0.4 });
  hp.at(T0 - 0.75).reach((t) => side(t, -1), { hand: 'R', in: 0.4 });
  hp.at(T1).lookAt([0.4, 1.45, 3.6], { dur: 4 }).face('smug');
  wm.at(-10).lookAt(hp, { dur: 10 + W.heads });
  wm.at(W.heads).lookAt([0.4, 1.45, 3.6], { dur: 2.5 }).face('happy');
  wm.at(W.london).nod(2);
  wm.at(W.wig).reach([0.4, CT + 0.02, -1.8], { hand: 'R', hold: 1.0 });
  timed.push((t) => { head.position.set(...held(t)); head.rotation.set(0, yawH(t), 0); });

  const LIGHT = sunAt(MOOD.ROOM, 20, 55);
  const shots = [
    { name: 'shop: the big-game hunter buys dummy heads from a theatre wig maker', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: LIGHT, shadow: 10, pace: 'push',
      T: [CUT.s5, W.hesketh, W.bought, W.heads, W.london, CUT.s6],
      pos: [[0.2, 1.85, 5.6], [0.0, 1.72, 4.9], [-0.2, 1.62, 4.4], [-0.3, 1.58, 4.05], [-0.3, 1.58, 3.95], [-0.3, 1.58, 3.9]],
      look: [[-0.2, 1.6, -2.6], [-0.35, 1.35, -1.6], [-0.4, 1.2, -1.3], [-0.35, 1.15, -1.1], [-0.3, 1.2, -1.3], [-0.3, 1.2, -1.3]],
      fov: [40, 40, 40, 40, 40, 40], focusOn: [-0.6, 1.2, -1.0], K: 45, band: 0.05 },
  ];
  const labels = [
    ['BIG-GAME HUNTER', { at: [-0.95, 2.3, -0.85], from: W.hunter - 0.1, to: W.bought - 0.1, size: 0.045 }],
    ['HESKETH-PRICHARD', { at: [-0.95, 2.05, -0.85], from: W.hesketh - 0.05, to: W.bought - 0.1, size: 0.05 }],
    ['LONDON THEATRE WIG MAKER', { at: [0.25, 2.25, -2.25], from: W.london - 0.05, to: CUT.s6 - 0.05, size: 0.042 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
