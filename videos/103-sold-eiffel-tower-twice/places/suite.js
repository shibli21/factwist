// 103 place: the gilded hotel suite (CUT.suite to CUT.doubt), ONE flight seen from the front-left corner, so the row of
// dealers recedes in depth and the camera pushes rather than pans:
//   wide on the room: Lustig at the near end of the long table, four dealers in bowler hats behind it ("posing as a
//   ministry official": he points at the MINISTERE DES POSTES letter) -> in on Lustig, a finger to his lips ("secret")
//   -> he pushes the model of the tower over on its tray ("tear the tower down") -> along the table to the bid card
//   7,000 TONS ("tons") -> back on the row of nodding dealers ("nodded") -> up to the framed permit, 1889 - 1909, on
//   the wall ("twenty years").
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, at, rbox, cyl, lathe } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { sideChair, rug, parquetTex, wood, WALNUT, HEAVY, inkwell, coatStand } from '@kit/toy/furniture.js';
import { eiffelTower } from '@kit/toy/landmarks.js';
import { makeCast, makeStickman, ease, back } from '@kit/actor';
import { LUSTIG, POISSON, DEALERS, letterTex, bidTex, cardStand, roomShell, hotelWallTex, sconce, chandelier, giltFrame, landscape, portrait } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUITE = { ...MOOD.ROOM, sunDir: dir(-25, 52), sunI: 1.9, envI: 1.0, hazeD: 0.006, exposure: 1.02 };
const TOP = 0.76, TX = 0.75, TZ = -0.35, TL = 3.6, TD = 1.0; // the table
const LUS = [-1.45, 0, 0.1];
const MOD = [-0.85, TOP + 0.02, -0.08]; // the model tower stands here (its tray)
const MH = 0.8, MB = 0.208 * MH * 0.96; // model height, half its base
const TIP0 = W.tear + 0.35, TIP1 = W.down + 0.05;
const DZ = -1.17, DX = [-0.1, 0.7, 1.5, 2.3]; // the dealers' seats (Poisson at 0.45); indoors their hats are on the stand
const BID = [0.88, TOP, -0.02];
const PERMIT = [0.85, 2.2, -2.2];

export function buildSuite() {
  const g = new THREE.Group(), timed = [];
  // ---- the room: parquet, striped wallpaper, a rug ----
  g.add(roomShell({ x0: -3.6, x1: 3.9, zb: -2.2, zf: 5, h: 3.8, wallTex: hotelWallTex(2), floorTex: parquetTex('#a56c38', 3), left: true, right: true }));
  g.add(at(rug(5.2, 3.0, { seed: 4, field: '#7a2e3a', border: '#1f3a5a', cream: '#e0cba0' }), 0.6, 0.006, -0.4));
  // ---- the long table: walnut top, turned legs, a green baize runner ----
  const tw = wood(WALNUT, 21);
  g.add(M(rbox(TL, 0.06, TD, 0.02), tw, { at: [TX, TOP - 0.03, TZ] }));
  g.add(M(rbox(TL - 0.1, 0.1, TD - 0.1, 0.02), wood('#5a3220', 22), { at: [TX, TOP - 0.11, TZ] }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(lathe([[0.04, 0], [0.05, 0.05], [0.035, 0.15], [0.045, 0.4], [0.03, 0.55], [0.05, TOP - 0.16], [0.05, TOP - 0.06], [0, TOP - 0.06]], 14), tw, { at: [TX + sx * (TL / 2 - 0.12), 0, TZ + sz * (TD / 2 - 0.1)] }));
  g.add(M(new THREE.PlaneGeometry(TL - 0.6, 0.42), mapped(canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#2f5a3e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9a24a'; c.lineWidth = 3; c.strokeRect(4, 4, w - 8, h - 8); }), 0.9), { rot: [-Math.PI / 2, 0, 0], at: [TX + 0.2, TOP + 0.002, TZ - 0.05], cast: false }));
  // things on the table: the letter, a sealed file, an inkwell, a decanter and glasses, a cigar box, the bid card
  const letter = M(new THREE.PlaneGeometry(0.3, 0.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: letterTex(5, true), roughness: 0.8 }), { cast: false });
  letter.position.set(-0.45, TOP + 0.004, 0.0); letter.rotation.y = 0.35; g.add(letter);
  const file = new THREE.Group();
  file.add(M(rbox(0.34, 0.04, 0.26, 0.006), matte('#c9a86a', 0.7), { at: [0, 0.02, 0] }), M(rbox(0.36, 0.045, 0.03, 0.004), matte('#b3262a', 0.6), { at: [0, 0.021, 0] }), M(cyl(0.035, 0.012, 16), paint('#9a1e22', { roughness: 0.3 }), { at: [0.0, 0.046, 0.0] }));
  g.add(at(file, -0.1, TOP, -0.42, 0.2));
  g.add(at(inkwell(), 0.3, TOP, -0.62, 0.3));
  for (const [x, z] of [[1.55, -0.6], [2.15, -0.55], [0.0, -0.6]]) g.add(M(lathe([[0, 0], [0.03, 0], [0.032, 0.02], [0.012, 0.04], [0.01, 0.1], [0.04, 0.16], [0.045, 0.2], [0, 0.2]], 16), glass('#f4e2b0', 0.5), { at: [x, TOP, z], cast: false }));
  g.add(M(lathe([[0, 0], [0.08, 0], [0.11, 0.08], [0.1, 0.18], [0.04, 0.26], [0.035, 0.34], [0.05, 0.36], [0, 0.36]], 20), glass('#c98a3a', 0.6), { at: [1.85, TOP, -0.7], cast: false }));
  g.add(M(rbox(0.3, 0.09, 0.18, 0.01), wood('#7a3a22', 23), { at: [2.4, TOP + 0.045, -0.3] }));
  g.add(at(cardStand(bidTex(), 0.36, 0.48), BID[0], BID[1], BID[2], -0.15));
  // the model tower on a silver tray: it tips over on "down"
  g.add(M(cyl(0.3, 0.02, 32), steel(0.15), { at: [MOD[0], TOP + 0.01, MOD[2]] }));
  const pivot = new THREE.Group(); pivot.position.set(MOD[0] + MB, MOD[1], MOD[2]); g.add(pivot);
  const model = eiffelTower({ h: MH, chunk: 3.2, flag: false, seed: 5 }); model.position.set(-MB, 0, 0); pivot.add(model);
  pivot.traverse((o) => { o.userData.floats = true; o.userData.carried = true; });
  const tipAt = (t) => (Math.PI / 2 - 0.2) * Math.min(1, ease(Math.max(0, (t - TIP0) / (TIP1 - TIP0))) ** 1.6);
  timed.push((t) => { pivot.rotation.z = -tipAt(t) + 0.04 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - TIP1) / 0.25))); });
  const modelUp = (t) => { const a = -tipAt(t), p = [-MB + 0.04, MH * 0.55, 0]; return [pivot.position.x + p[0] * Math.cos(a) - p[1] * Math.sin(a), pivot.position.y + p[0] * Math.sin(a) + p[1] * Math.cos(a), pivot.position.z]; };

  // ---- the walls: the permit, paintings, a mirror, sconces, a fireplace, a chandelier ----
  const permit = giltFrame(0.95, 0.66, (c, w, h) => {
    c.fillStyle = '#f2e8cc'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `bold ${w * 0.075}px Georgia, serif`; c.fillText('PERMIS - TOUR EIFFEL', w / 2, h * 0.2);
    c.font = `${w * 0.13}px ${HEAVY}`; c.fillText('1889 - 1909', w / 2, h * 0.55);
    c.save(); c.translate(w * 0.8, h * 0.82); c.rotate(-0.2); c.strokeStyle = 'rgba(180,40,40,0.85)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, h * 0.1, 0, 7); c.stroke(); c.restore();
  });
  g.add(at(permit, PERMIT[0], PERMIT[1], PERMIT[2]));
  g.add(at(giltFrame(1.1, 0.8, landscape(3)), -1.9, 2.1, -2.2), at(giltFrame(0.55, 0.75, portrait('#2a3a5a')), 2.6, 2.15, -2.2));
  g.add(at(giltFrame(0.7, 1.1, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#dfe8ec'); gr.addColorStop(1, '#9fb0bc'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), -3.6, 1.9, -0.6, Math.PI / 2)); // a mirror on the left wall
  for (const x of [-0.6, 2.25]) g.add(at(sconce(true), x, 2.05, -2.2));
  // the fireplace: a marble surround on the right wall, a clock and candlesticks on the mantel
  const fp = new THREE.Group(), marble = paint('#efe6d8', { roughness: 0.2 });
  fp.add(M(rbox(1.5, 0.08, 0.36, 0.02), marble, { at: [0, 1.18, 0.18] }), M(rbox(0.22, 1.14, 0.28, 0.02), marble, { at: [-0.62, 0.57, 0.14] }), M(rbox(0.22, 1.14, 0.28, 0.02), marble, { at: [0.62, 0.57, 0.14] }), M(rbox(1.02, 0.84, 0.06, 0.01), matte('#2a2224', 0.9), { at: [0, 0.42, 0.03] }));
  fp.add(M(rbox(0.3, 0.32, 0.12, 0.04), brass(0.2), { at: [0, 1.38, 0.18] }), M(cyl(0.1, 0.01, 24), paint('#f4efe2', { roughness: 0.2 }), { at: [0, 1.4, 0.245], rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) fp.add(M(lathe([[0, 0], [0.06, 0], [0.03, 0.05], [0.02, 0.25], [0.04, 0.28], [0, 0.28]], 14), brass(0.2), { at: [s * 0.5, 1.22, 0.18] }), M(cyl(0.012, 0.12, 8), matte('#f4efe2', 0.6), { at: [s * 0.5, 1.56, 0.18] }));
  g.add(at(fp, 3.9, 0, 0.9, -Math.PI / 2));
  const ch = chandelier(0.6, 0.9); ch.position.set(TX, 3.6, TZ); ch.traverse((o) => { o.userData.floats = true; }); g.add(ch);
  const lamp = new THREE.PointLight('#ffd9a0', 16, 9, 2); lamp.position.set(TX, 2.55, TZ + 0.2); g.add(lamp);
  const fill = new THREE.PointLight('#ffe6c0', 6, 7, 2); fill.position.set(-2.2, 2.2, 1.6); g.add(fill);
  // the dealers' bowler hats on a stand by the door
  g.add(at(coatStand({ coat: '#4a3a5a', scarf: '#5a6b3a', hat: '#22252e' }), -3.0, 0, 0.9, 0.8));
  // a potted palm in the corner and a side table with a vase of roses
  g.add(M(cyl(0.25, 0.45, 16, 0.2), paint('#2f5a6a', { roughness: 0.25 }), { at: [-3.1, 0.225, -1.8] }));
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; g.add(M(new THREE.ConeGeometry(0.09, 1.0, 6), paint('#3f7a3a', { roughness: 0.6 }), { at: [-3.1 + Math.cos(a) * 0.25, 1.05, -1.8 + Math.sin(a) * 0.25], rot: [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6] })); }
  g.add(M(rbox(0.6, 0.7, 0.4, 0.02), wood(WALNUT, 24), { at: [3.3, 0.35, -1.85] }), M(lathe([[0, 0], [0.07, 0], [0.1, 0.12], [0.05, 0.22], [0.07, 0.28], [0, 0.28]], 16), paint('#2f6aa0', { roughness: 0.15 }), { at: [3.3, 0.7, -1.85] }));
  for (let i = 0; i < 5; i++) g.add(M(new THREE.SphereGeometry(0.06, 10, 8), paint('#c23a34', { roughness: 0.5 }), { at: [3.3 + Math.cos(i * 1.3) * 0.08, 1.02 + (i % 2) * 0.05, -1.85 + Math.sin(i * 1.3) * 0.08] }));

  // ---- the cast ----
  const cast = makeCast(g);
  const lus = cast.add('lustig', makeStickman(LUSTIG), { at: LUS, yaw: 0.5, face: 'smug' });
  const looks = [DEALERS[0], POISSON, DEALERS[1], DEALERS[3]].map((l) => ({ ...l, hat: 'none' })), names = ['dealer1', 'poisson', 'dealer2', 'dealer4'];
  const dealers = DX.map((x, i) => {
    g.add(at(sideChair({ seat: 0.43, pad: '#7a2e3a' }), x, 0, DZ - 0.04));
    const d = cast.add(names[i], makeStickman(looks[i]), { at: [x, 0, DZ], yaw: 0, face: 'calm' });
    d.at(-5).sit({ seat: 0.455, lean: 0.08 });
    d.at(-1).lookAt([LUS[0], 1.35, LUS[2]], { dur: 0.5 });
    return d;
  });
  const lusHead = [LUS[0] + 0.12, 1.28, LUS[2] + 0.28]; // just in front of his mouth
  lus.at(W.posing - 0.2).point([-0.45, TOP + 0.05, 0.0], { hand: 'L', hold: 0.9 }).lookAt([0.8, 1.15, DZ], { dur: 1.0 });
  lus.at(W.told - 0.1).says(0.7);
  lus.at(W.secret - 0.25).reach(lusHead, { hand: 'R', hold: 0.9 }).face('smug').lookAt([-2.4, 1.6, 3.4], { dur: 1.0 });
  lus.at(W.tear - 0.3).reach(modelUp(W.tear), { hand: 'L', hold: TIP0 - W.tear + 0.4 }).lookAt([-1.3, 1.6, 3.5], { dur: 0.8 }).face('smug'); // (pushing it over without even looking)
  lus.at(W.sell2 - 0.1).point([BID[0], TOP + 0.3, BID[2]], { hand: 'L', hold: 1.3 }).lookAt([0.8, 1.2, DZ], { dur: 1.2 }).says(1.4);
  lus.at(W.nodded + 0.2).face('smug').lookAt([-2.4, 1.6, 3.4], { dur: 0.9 });
  lus.at(W.first - 0.2).point([PERMIT[0], PERMIT[1], PERMIT[2] + 0.1], { hand: 'L', hold: 1.6 }).lookAt([PERMIT[0], PERMIT[1], PERMIT[2]], { dur: 1.2 });
  dealers.forEach((d, i) => {
    d.at(W.tear + 0.1 + i * 0.07).face(i === 1 ? 'wide' : 'shock');
    d.at(W.tons + 0.05).lookAt([BID[0], TOP + 0.25, BID[2]], { dur: 0.8 }).face('happy');
    d.at(W.nodded - 0.1 + i * 0.08).nod(2).face(i === 1 ? 'laugh' : 'happy');
    d.at(W.first).lookAt([PERMIT[0], PERMIT[1], PERMIT[2]], { dur: 1.0 });
  });
  dealers[1].at(W.stand).face('think');

  timed.push((t) => cast.update(t));
  const shots = [
    { name: 'suite: the official, the secret, the tower down, 7,000 TONS, the nod, 1889 - 1909', from: CUT.suite, to: CUT.doubt, in: 'cut', mood: SUITE, shadow: 7, pace: 'push', drift: 0.04,
      T: [CUT.suite, W.told, W.secret, W.down, W.tons, W.nodded, W.years, CUT.doubt],
      pos: [[-2.7, 1.8, 4.2], [-2.5, 1.66, 3.45], [-2.45, 1.64, 3.3], [-1.3, 1.6, 3.5], [0.15, 1.45, 2.65], [-1.05, 1.7, 3.5], [-0.25, 1.8, 2.6], [-0.22, 1.82, 2.5]],
      look: [[0.3, 1.1, -0.6], [-1.25, 1.28, 0.0], [-1.25, 1.3, 0.0], [-1.1, 1.1, -0.05], [0.86, 1.0, -0.05], [0.8, 1.2, -0.9], [0.92, 2.08, -2.1], [0.93, 2.1, -2.1]],
      fov: [46, 40, 40, 40, 38, 42, 38, 38], focus: [5.4, 3.9, 3.7, 3.3, 3.0, 4.3, 5.0, 4.9], K: 32, band: 0.05 },
  ];
  return { g, cast, casts: [cast], shots, update(t) { for (const f of timed) f(t); } };
}
