// 102 place: the Köpenick post office's telephone exchange, cool mint and teal, brass and polished wood. "He blocked
// every phone call to Berlin for an hour." The operator yanks the plugs out of the BERLIN row with both hands under
// a soldier's eye; on "hour" a card flips down over the board: LINES TO BERLIN CLOSED 1 HOUR.
//
// Local space: floor y = 0; the switchboard stands against the left wall, its face at x = -0.97 looking +x; the
// operator in front of it, the soldier behind her; the camera comes in from the front right.
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, signTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { soldierLook, rifle, plasterTex, inked, signBoard, seg, ease } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const POST = { ...sunAt(MOOD.R_COLD, 60, 40), sunI: 2.2, top: '#2a7a8a', hor: '#b6e8e2', haze: '#a8dcd4', sat: 1.32 };
const BX = -0.97; // the board's face

export function buildPost() {
  const g = new THREE.Group();
  // ---- the room ----
  const wall = mapped(plasterTex('#7ec4b4', 8, [3, 1]), 0.9);
  g.add(M(new THREE.PlaneGeometry(10, 10), mapped(F.parquetTex('#7a4a2a', 5), 0.55), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(10, 4), wall, { at: [-1.3, 2, 0], rot: [0, Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(10, 4), wall, { at: [2, 2, -2.6] }));
  g.add(M(new THREE.PlaneGeometry(10, 1.0), matte('#2a6a6a', 0.6), { at: [2, 0.5, -2.59] }));
  g.add(M(new THREE.PlaneGeometry(10, 10), matte('#e8f2ee'), { at: [0, 3.6, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  // ---- the switchboard: the hero prop. A wooden cabinet, a panel of jacks with brass rims and lamps, a shelf of cords ----
  const board = new THREE.Group(), wd = F.wood('#7a3a1e', 12);
  board.add(inked(M(rbox(0.5, 2.2, 1.8, 0.03), wd, { at: [-0.25, 1.1, 0] })));
  board.add(M(new THREE.PlaneGeometry(1.5, 0.9), matte('#1d1b22', 0.5), { at: [0.005, 1.45, 0], rot: [0, Math.PI / 2, 0] }));
  for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) {
    const y = 1.12 + r * 0.17, z = -0.64 + c * 0.16;
    board.add(M(new THREE.TorusGeometry(0.022, 0.006, 6, 14), brass(0.2), { at: [0.01, y, z], rot: [0, Math.PI / 2, 0], cast: false }));
    board.add(M(new THREE.SphereGeometry(0.012, 8, 6), (r + c) % 4 ? glow('#ffb84a', 1.3) : matte('#5a5048'), { at: [0.01, y + 0.06, z], cast: false }));
  }
  board.add(at(signBoard(['BERLIN'], 0.34, 0.09, { bg: '#f3e2b8', fg: '#7a1a1a', border: '#7a1a1a' }), 0.012, 1.07, 0.05));
  board.children[board.children.length - 1].rotation.y = Math.PI / 2;
  board.add(inked(M(rbox(0.5, 0.06, 1.8, 0.02), wd, { at: [0.05, 0.95, 0] })));
  board.add(inked(M(rbox(0.12, 2.4, 0.1, 0.02), wd, { at: [-0.2, 1.2, 0.95] })));
  board.add(inked(M(rbox(0.12, 2.4, 0.1, 0.02), wd, { at: [-0.2, 1.2, -0.95] })));
  board.add(inked(M(rbox(0.6, 0.14, 2.0, 0.03), wd, { at: [-0.22, 2.25, 0] })));
  board.add(at(signBoard(['TELEPHONE EXCHANGE'], 1.4, 0.18, { bg: '#2a6a6a', fg: '#ffd23a', border: '#ffd23a' }), 0.05, 2.25, 0));
  board.children[board.children.length - 1].rotation.y = Math.PI / 2;
  at(board, BX, 0, 0);
  g.add(board);
  // the plugs of the BERLIN row: in their jacks until the operator yanks them; their cords run up from the shelf
  const PLUGS = [0.32, 0.24, 0.16, 0.08, 0.0, -0.08].map((z, i) => ({ z, hand: 'R', t: W.blocked + i * 0.12 }));
  const plugGeo = new THREE.CylinderGeometry(0.012, 0.016, 0.09, 10);
  const plugs = PLUGS.map((p, i) => {
    const pl = G(inked(M(plugGeo, matte('#1d1b22', 0.4), { at: [0, 0.045, 0] }), 0.004), M(cyl(0.006, 0.03, 8), brass(0.15), { at: [0, -0.012, 0] }));
    pl.userData.floats = true;
    const cord = M(new THREE.CylinderGeometry(0.007, 0.007, 1, 6), paint(['#c8262e', '#2a5fd0', '#e6b52a'][i % 3], { roughness: 0.4 }), { cast: false });
    cord.userData.floats = true;
    g.add(pl, cord);
    return { ...p, pl, cord, home: new THREE.Vector3(BX + 0.04, 1.12, p.z), shelf: new THREE.Vector3(BX + 0.3, 0.98, p.z * 0.6) };
  });
  const plugAt = (p, t) => {
    const k = ease(seg(t, p.t, p.t + 0.22));
    const out = new THREE.Vector3(BX + 0.18, 1.12, p.z + 0.26);
    const fall = ease(seg(t, p.t + 0.25, p.t + 0.6));
    const hang = new THREE.Vector3(BX + 0.33, 0.7, p.z * 0.6);
    return p.home.clone().lerp(out, k).lerp(hang, fall);
  };
  // the card that flips down on "hour": LINES TO BERLIN CLOSED 1 HOUR
  const card = new THREE.Group();
  const cardFace = M(new THREE.PlaneGeometry(0.9, 0.5), new THREE.MeshStandardMaterial({ map: signTex(['LINES TO BERLIN', 'CLOSED', { t: '1 HOUR', color: '#c8262e' }], { w: 512, h: 288, bg: '#fff4dc', fg: '#26202a', border: '#c8262e' }), roughness: 0.6, side: THREE.DoubleSide }), { at: [0, -0.25, 0.012] });
  card.add(inked(M(rbox(0.94, 0.54, 0.02, 0.01), paint('#c8262e'), { at: [0, -0.25, 0] }), 0.006));
  card.add(cardFace);
  const hinge = new THREE.Group(); hinge.add(card); hinge.rotation.y = Math.PI / 2;
  hinge.position.set(BX + 0.07, 2.12, 0.05);
  g.add(hinge);
  // ---- the rest of the exchange: a second board, a stool, a desk with a ledger, a wall clock, a poster, a lamp ----
  const board2 = board.clone(); board2.position.set(BX, 0, -2.0); g.add(board2);
  const clock = F.wallClock(0.26); clock.rotation.y = Math.PI / 2; at(clock, -1.28, 2.9, 1.2); clock.rotation.y = Math.PI / 2; g.add(clock);
  g.add(at(signBoard(['SILENCE', 'PLEASE'], 0.6, 0.4, { bg: '#fff4dc', fg: '#2a6a6a' }), 1.4, 2.0, -2.58));
  const desk = F.smallTable({ w: 1.1, d: 0.55, h: 0.75 }); at(desk, 1.6, 0, -2.1); g.add(desk);
  const ledger = F.paperStack({ seed: 12, h: 0.06 }); at(ledger, 1.5, 0.75, -2.1); g.add(ledger);
  const phone = F.telephone(); at(phone, 1.9, 0.75, -2.15, -0.4); g.add(phone);
  const stool = G(inked(M(cyl(0.18, 0.05, 16), F.wood('#7a3a1e', 3), { at: [0, 0.6, 0] })), ...[0, 1, 2].map((i) => inked(M(cyl(0.018, 0.6, 6), metal('#2a2a32', 0.3), { at: [Math.cos(i * 2.1) * 0.13, 0.3, Math.sin(i * 2.1) * 0.13] }), 0.005)));
  at(stool, -0.55, 0, -0.75); g.add(stool);
  const pend = F.pendant({ drop: 0.9, lit: true }); at(pend, 0.0, 3.6, 0.2); g.add(pend);
  const lampL = new THREE.PointLight('#ffd8a0', 12, 7, 1.8); lampL.position.set(0, 2.6, 0.4); g.add(lampL);
  const bin = F.wasteBasket({ color: '#2a6a6a' }); at(bin, 0.9, 0, -1.4); g.add(bin);
  const mailbag = G(inked(M(new THREE.SphereGeometry(0.28, 16, 12), matte('#c9b48a', 0.9), { at: [0, 0.26, 0], scale: [1, 0.95, 0.8] })), M(new THREE.TorusGeometry(0.06, 0.012, 6, 12), brass(0.2), { at: [0, 0.52, 0], rot: [Math.PI / 2, 0, 0] }));
  at(mailbag, 2.4, 0, -1.6); g.add(mailbag);
  const mb2 = mailbag.clone(); at(mb2, 2.9, 0, -1.9); g.add(mb2);

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const op = cast.add('operator', makeStickman({ costume: { kind: 'dress', color: '#2a3a5a', cardigan: false, print: '#f4efe2' }, hair: 'bun', hairColor: '#6a3a22', glasses: false }), { at: [-0.4, 0, 0.0], yaw: 0.3, face: 'worried' });
  for (const p of plugs) op.at(p.t - (p === plugs[0] ? 0.35 : 0.1)).reach((t) => plugAt(p, Math.min(t, p.t + 0.22)).add(new THREE.Vector3(0.08, 0, 0)).toArray(), { hand: p.hand, hold: 0.2, in: p === plugs[0] ? 0.25 : 0.08 });
  op.at(W.blocked - 0.4).lookAt([BX, 1.15, 0.2], { dur: 0.75 });
  op.at(W.callPost).lookAt([1.8, 1.7, 2.8], { dur: 2.2 }).face('worried');
  op.at(W.berlinCall).face('worried').gag('sweat', { dur: 0.9 });
  const sol = cast.add('soldier', makeStickman(soldierLook(4)), { at: [0.55, 0, -0.75], yaw: -1.0, face: 'stern' });
  const rf = rifle({ seed: 2 }); g.add(rf);
  cast.attach(rf, -10, sol.actor.sockets.body, { pos: [-0.12, -0.33, -0.26], rot: [0.12, 0, 0.3] });
  sol.at(CUT.post).lookAt([BX, 1.25, 0.05], { dur: 3 });
  sol.at(W.hour - 0.2).point([BX + 0.1, 1.9, 0.05], { hand: 'L', hold: 0.9 }).face('smug');

  const shots = [
    // 10. into the board: the plugs come out on "blocked", the BERLIN row's label on "Berlin", the card on "hour"
    { name: 'post: every phone call to Berlin blocked for an hour', from: CUT.post, to: CUT.treasury, in: 'dissolve', mood: POST, shadow: 7, hazeD: 0.004,
      T: [CUT.post, W.blocked, W.berlinCall, W.hour, CUT.treasury],
      pos: [[2.3, 1.8, 3.4], [2.05, 1.76, 3.05], [1.82, 1.73, 2.68], [1.66, 1.71, 2.4], [1.63, 1.71, 2.36]],
      look: [[-0.85, 1.45, 0.05], [-0.85, 1.45, 0.05], [-0.85, 1.48, 0.05], [-0.85, 1.55, 0.05], [-0.85, 1.55, 0.05]],
      fov: [46, 46, 44, 42, 42], focus: [4.4, 4.0, 3.6, 3.3, 3.25], K: [50, 70, 90, 90, 90], band: 0.05, pace: 'push' },
  ];
  const _q = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  function update(t) {
    for (const p of plugs) {
      const pos = plugAt(p, t);
      p.pl.position.copy(pos);
      p.pl.rotation.set(0, 0, pos.y < 1.0 ? 0 : -Math.PI / 2 * (1 - seg(t, p.t + 0.2, p.t + 0.5)));
      _q.subVectors(pos, p.shelf);
      const len = _q.length();
      p.cord.position.copy(p.shelf).addScaledVector(_q, 0.5);
      p.cord.scale.set(1, len, 1);
      p.cord.quaternion.setFromUnitVectors(Y, _q.normalize());
    }
    hinge.rotation.x = 0; // the card hangs from its top edge: folded up flat against the board's crown until "hour"
    card.rotation.x = -Math.PI / 2 * (1 - ease(seg(t, W.hour - 0.25, W.hour + 0.05)));
    cast.update(t);
  }
  return { g, cast, shots, update };
}
