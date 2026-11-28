// 018 place: a LISBON street of tiled townhouses, 1924-25. Four visits, each one flight:
//   flight 2  (CUT.s2)   1924: Reis walks out of the jail gate; the guard shakes his head
//   flight 5  (CUT.s5)   Romer, Waterlow's man in Lisbon, posts letter after letter to London; "This is illegal."
//   flight 7  (CUT.s7)   Reis's palace, the Bank shares piling up, then along to the Bank of Portugal: people whisper,
//                        an official checks a note: GENUINE
//   flight 10 (CUT.s10)  December 1925: a queue at the Bank hands the 500-escudo notes in
// Local space: house fronts at z = 0 facing +z, the pavement from z = 0 to 4.2 at y = 0, the cobbled road below it
// (y = -0.14) from z = 4.2 to 12, tram rails at z = 7.6. Every camera stands in the road and looks toward -z.
// Spots along x: jail 0, Romer's office 22 (post box 23.6), palace 50, bank 71.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, scatter, rng, signTex, pebbles } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { townhouse, tram, postBox, lampPost, lisbonHill, cafeTable, ironChair, palm, calcadaTex, cobbleTex, stuccoTex, note, noteBrick } from '../props.js';
import { REIS, ROMER, GUARD, OFFICIAL, LADY, MAN, MAN2, BUTLER, OFFICIAL2 } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const SUN = sunAt(MOOD.GOLDEN, 24, 30);
const WINTER = { ...sunAt(MOOD.DAY, 28, 26), sunI: 1.9, exposure: 0.98, sat: 1.02 };
const PV = 4.2, ROAD = -0.14, RAIL_Z = 7.6;
const JAIL = 0, OFFICE = 22, BOX = [23.7, 0, 1.9], PALACE = 50, BANK = 71;
const NOTE_GRIP = { pos: [0.02, 0.09, 0.05], rot: [-0.2, 0.1, 0.1] };
const local = (g, o, d) => g.worldToLocal(o.getWorldPosition(new THREE.Vector3())).toArray().map((v, i) => v + d[i]);

// ---- small props ----
const envTex = canvasTex(256, 160, (c, w, h) => {
  c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#b8262c'; c.fillRect(w - 52, 12, 38, 44);
  c.fillStyle = '#3b3542'; for (let i = 0; i < 4; i++) c.fillRect(60, 70 + i * 18, 120 - i * 14, 6);
  c.font = `22px ${F.HEAVY}`; c.fillText('LONDON', 60, 60);
});
const envelope = () => ink(M(new THREE.BoxGeometry(0.24, 0.15, 0.006), [matte('#e6dcc2'), matte('#e6dcc2'), matte('#e6dcc2'), matte('#e6dcc2'), mapped(envTex, 0.8), matte('#e6dcc2')]), 0.005);
const shareTex = canvasTex(256, 180, (c, w, h) => {
  c.fillStyle = '#f2e9cc'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#2f6e70'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16);
  c.fillStyle = '#2f6e70'; c.textAlign = 'center'; c.font = `24px ${F.HEAVY}`; c.fillText('BANCO DE PORTUGAL', w / 2, 52);
  c.font = `34px ${F.HEAVY}`; c.fillStyle = '#7a3a2a'; c.fillText('ACÇÃO', w / 2, 100);
  c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(w / 2, 140, 18, 0, 6.28); c.fill();
});
const magnifier = () => { const g = G(M(new THREE.TorusGeometry(0.06, 0.012, 8, 24), brass(0.2)), M(new THREE.CircleGeometry(0.058, 24), new THREE.MeshPhysicalMaterial({ color: '#dff0f6', transparent: true, opacity: 0.35, roughness: 0.02, clearcoat: 1 }), { cast: false }), M(cyl(0.012, 0.14, 8), matte('#3a2418', 0.5), { at: [0, -0.13, 0] })); return g; };
function kiosk() {
  const g = new THREE.Group(), green = paint('#2f6a4a', { roughness: 0.25 });
  g.add(M(cyl(1.0, 2.4, 8), green, { at: [0, 1.2, 0] }), M(new THREE.ConeGeometry(1.3, 0.9, 8), green, { at: [0, 2.85, 0] }), M(new THREE.SphereGeometry(0.12, 12, 8), brass(0.2), { at: [0, 3.35, 0] }));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; g.add(M(new THREE.PlaneGeometry(0.7, 0.9), mapped(signTex([['JORNAIS', 'TABACO', 'DIÁRIO', 'NOTÍCIAS'][i % 4]], { w: 256, h: 320, bg: ['#f2c230', '#c4302c', '#f4efe2', '#2f63a8'][i % 4], fg: i % 4 === 2 ? '#2a2430' : '#f4efe2' }), 0.6), { at: [Math.sin(a) * 1.01, 1.6, Math.cos(a) * 1.01], rot: [0, a, 0], cast: false })); }
  g.add(M(cyl(1.08, 0.1, 8), brass(0.25), { at: [0, 2.42, 0] }));
  return g;
}
function bench() {
  const g = new THREE.Group(), wood = F.wood('#7a4a2a', 61);
  for (let i = 0; i < 3; i++) g.add(M(rbox(1.8, 0.04, 0.12, 0.01), wood, { at: [0, 0.45, -0.14 + i * 0.14] }));
  for (let i = 0; i < 2; i++) g.add(M(rbox(1.8, 0.1, 0.03, 0.01), wood, { at: [0, 0.62 + i * 0.16, -0.24], rot: [-0.15, 0, 0] }));
  for (const x of [-0.8, 0.8]) g.add(M(rbox(0.06, 0.45, 0.4, 0.02), iron(0.4), { at: [x, 0.22, 0] }), M(rbox(0.06, 0.4, 0.04, 0.02), iron(0.4), { at: [x, 0.65, -0.24] }));
  return g;
}
const flowerPot = (seed, col = '#d9342c') => { const r = rng(seed), g = G(M(lathe([[0, 0], [0.18, 0], [0.24, 0.42], [0.26, 0.46], [0, 0.44]], 16), paint('#b5603c', { roughness: 0.5 }))); for (let k = 0; k < 9; k++) g.add(M(new THREE.IcosahedronGeometry(0.1 + r() * 0.05, 0), matte(k % 3 ? '#4f8a3c' : col, 0.8), { at: [(r() - 0.5) * 0.36, 0.5 + r() * 0.2, (r() - 0.5) * 0.3] })); return g; };
function column(h = 4.0, r0 = 0.28) {
  const st = matte('#efe7d4', 0.6);
  return G(M(rbox(r0 * 2.6, 0.24, r0 * 2.6, 0.03), st, { at: [0, 0.12, 0] }), M(lathe([[r0, 0], [r0 * 0.9, h - 0.6]], 20), st, { at: [0, 0.24, 0] }), M(lathe([[r0 * 0.9, 0], [r0 * 1.3, 0.25], [r0 * 1.3, 0.35]], 20), st, { at: [0, h - 0.36, 0] }), M(rbox(r0 * 2.8, 0.18, r0 * 2.8, 0.02), st, { at: [0, h, 0] }));
}
function portico(x, w, h, depth = 2.2, n = 4, col = '#efe7d4') {
  const g = new THREE.Group(), st = matte(col, 0.6);
  for (let i = 0; i < n; i++) g.add(at(column(h), -w / 2 + (i * w) / (n - 1), 0.36, depth));
  g.add(M(rbox(w + 1.0, 0.5, depth + 0.6, 0.04), st, { at: [0, h + 0.6, depth / 2] }));
  const tri = new THREE.Shape(); tri.moveTo(-w / 2 - 0.5, 0); tri.lineTo(w / 2 + 0.5, 0); tri.lineTo(0, 1.4); tri.closePath();
  g.add(M(new THREE.ExtrudeGeometry(tri, { depth: 0.4, bevelEnabled: false }), st, { at: [0, h + 0.85, depth - 0.1] }));
  for (let k = 0; k < 3; k++) g.add(M(rbox(w + 1.4 - k * 0.3, 0.12, depth + 1.2 - k * 0.35, 0.02), matte('#d9cfb8', 0.7), { at: [0, 0.06 + k * 0.12, depth / 2 + 0.3 - k * 0.17] }));
  g.position.x = x;
  return g;
}

export function buildLisbon() {
  const g = new THREE.Group(), timed = [];
  // ---- ground: calçada pavement, kerb, cobbled road with tram rails ----
  const pav = calcadaTex(4, [60, 2.6]);
  g.add(M(new THREE.PlaneGeometry(130, PV), mapped(pav, 0.75), { rot: [-Math.PI / 2, 0, 0], at: [40, 0, PV / 2], cast: false }));
  g.add(M(new THREE.BoxGeometry(130, 0.16, 0.24), matte('#cfc6b4', 0.7), { at: [40, -0.07, PV + 0.1] }));
  g.add(M(new THREE.PlaneGeometry(130, 14), mapped(cobbleTex(5, [80, 9]), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [40, ROAD, PV + 7], cast: false }));
  for (const dz of [-0.5, 0.5]) g.add(M(new THREE.BoxGeometry(130, 0.04, 0.08), steel(0.25), { at: [40, ROAD + 0.01, RAIL_Z + dz] }));
  g.add(pebbles([-20, PV + 0.3, 100, PV + 10], 2600, 8));
  // ---- the houses ----
  const houses = [
    [-15, { w: 9, cols: 3, floors: 4, tiles: ['#2f63a8', '#f3f1ea'], seed: 11, door: 1, shutter: '#2f5a4a' }],
    [12, { w: 8, cols: 3, floors: 4, color: '#f2d38a', seed: 12, door: 2, shop: { label: 'TABACARIA', color: '#2f6a4a' }, shutter: '#2f63a8', balconies: true }],
    [OFFICE, { w: 10, cols: 3, floors: 4, tiles: ['#3f8a5a', '#f1efe4'], seed: 13, door: 0, shutter: '#7a3a2a', sign: { text: 'WATERLOW & SONS  ·  LISBOA', bg: '#1d3a5a', fg: '#f2d38a' } }],
    [32.5, { w: 9, cols: 3, floors: 4, color: '#e9a9a0', seed: 14, door: 2, shop: { label: 'CAFÉ', color: '#7a2f3a' }, shutter: '#2f5a4a', balconies: true }],
    [PALACE, { w: 18, cols: 5, floors: 3, ground: 4.4, storey: 3.4, color: '#eaa7a2', seed: 15, door: 2, shutter: '#f4efe2', balconies: true, roof: '#a9553a' }],
    [BANK, { w: 20, cols: 5, floors: 3, ground: 4.4, storey: 3.4, color: '#e6dcc6', seed: 16, door: 2, shutter: '#4a5a6e', sign: { text: 'BANCO DE PORTUGAL', bg: '#efe7d4', fg: '#24484c' }, doorColor: '#3a2a22' }],
    [88.5, { w: 9, cols: 3, floors: 4, tiles: ['#2f63a8', '#f3f1ea'], seed: 17, door: 1, shutter: '#7a3a2a', balconies: true }],
  ];
  for (const [x, o] of houses) g.add(at(townhouse(o), x, 0, 0));
  // the gaps between houses: lower plain buildings so nothing shows through
  for (const [x, w, c] of [[-5, 4, '#e9e2d2'], [4.5, 7, '#ece1c4'], [17, 1.5, '#d8cfc0'], [27.2, 1.4, '#e2d6c0'], [39, 4, '#efe4cc'], [60.2, 2.4, '#e2d6c0'], [81.5, 1.2, '#efe4cc']]) g.add(M(new THREE.BoxGeometry(w, 9, 6), mapped(stuccoTex(c, Math.round(x * 3) + 50, [w / 4, 2]), 0.92), { at: [x, 4.5, -3.2] }));
  // the jail: a high stone wall with an arched gate, a sentry box, the sign; a grey block behind
  const stone = mapped(canvasTex(256, 256, (c, w, h) => { const r = rng(7); c.fillStyle = '#8f8a84'; c.fillRect(0, 0, w, h); for (let y = 0, k = 0; y < h; y += 32, k++) for (let x = k % 2 ? -24 : 0; x < w; x += 48) { const v = 140 + r() * 30; c.fillStyle = `rgb(${v},${v - 4},${v - 10})`; c.fillRect(x + 2, y + 2, 44, 28); } }, { repeat: [5, 2] }), 0.9);
  const jail = new THREE.Group();
  for (const s of [-1, 1]) jail.add(M(new THREE.BoxGeometry(5.6, 5.4, 0.9), stone, { at: [s * 4.2, 2.7, -0.45] }));
  jail.add(M(new THREE.BoxGeometry(2.8, 1.6, 0.9), stone, { at: [0, 4.6, -0.45] }));
  jail.add(M(new THREE.CylinderGeometry(1.4, 1.4, 0.9, 24, 1, false, Math.PI / 2, Math.PI), stone, { at: [0, 3.4, -0.45], rot: [Math.PI / 2, 0, 0] }));
  jail.add(M(new THREE.BoxGeometry(2.8, 3.6, 3.2), matte('#5a5260', 0.95), { at: [0, 1.6, -2.3] })); // the dark passage behind
  jail.add(M(new THREE.PlaneGeometry(2.8, 3.8), matte('#6a6270', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.01, -1.7], cast: false })); // the passage floor
  jail.add(M(new THREE.PlaneGeometry(2.6, 3.4), glow('#e9dfc8', 0.55), { at: [0, 1.7, -3.85], cast: false })); // the yard beyond, lit
  for (const s of [-1, 1]) { const leaf = new THREE.Group(); for (let k = 0; k < 7; k++) leaf.add(M(cyl(0.025, 3.2, 6), iron(0.45), { at: [s * (0.1 + k * 0.18), 1.6, 0] })); leaf.add(M(new THREE.BoxGeometry(1.3, 0.08, 0.05), iron(0.45), { at: [s * 0.65, 0.4, 0] }), M(new THREE.BoxGeometry(1.3, 0.08, 0.05), iron(0.45), { at: [s * 0.65, 2.9, 0] })); leaf.position.set(s * 1.35, 0, 0.05); leaf.rotation.y = s * -1.35; jail.add(leaf); }
  jail.add(M(new THREE.BoxGeometry(14.4, 0.3, 1.1), matte('#7a7670', 0.9), { at: [0, 5.55, -0.45] }));
  jail.add(M(new THREE.PlaneGeometry(2.8, 0.6), mapped(signTex(['CADEIA'], { w: 512, h: 112, bg: '#2a2430', fg: '#f2d38a', border: '#f2d38a' }), 0.4), { at: [0, 4.75, 0.01], cast: false }));
  const box = G(M(rbox(1.2, 2.5, 1.0, 0.04), paint('#3f5a7a', { roughness: 0.3 }), { at: [0, 1.25, 0] }), M(new THREE.ConeGeometry(0.95, 0.6, 4), paint('#c4302c', { roughness: 0.3 }), { at: [0, 2.8, 0], rot: [0, Math.PI / 4, 0] }), M(new THREE.BoxGeometry(0.8, 1.6, 0.02), matte('#1c1a20', 0.9), { at: [0, 1.1, 0.51], cast: false }));
  jail.add(at(box, 3.0, 0, 0.9));
  const block = townhouse({ w: 13, cols: 5, floors: 3, color: '#a39e96', seed: 18, door: -1, shutter: '#5a5f68', detail: false, roof: '#7a6a5e' });
  block.position.set(0, 0, -6);
  jail.add(block);
  jail.position.x = JAIL;
  g.add(jail);
  // porticoes on the palace and the bank
  g.add(portico(PALACE, 5.0, 4.0, 2.0, 4, '#f4ece0'));
  g.add(portico(BANK, 8.0, 4.4, 2.2, 6, '#efe7d4'));
  for (const x of [PALACE - 4.6, PALACE + 4.6]) g.add(at(palm(2.6, Math.round(x)), x, 0, 1.2));
  // the far hill, lamp posts, a kiosk, benches, flower pots, café tables, the tram at the stop
  g.add(at(lisbonHill({ seed: 4, span: 160 }), 40, 0, 0));
  for (const x of [-11, -2.8, 10.5, 17.2, 28, 37.6, 44.2, 80.2, 86.2]) g.add(at(lampPost(4.2, false), x, 0, PV - 0.45));
  const pb = postBox(); pb.position.set(BOX[0], 0, BOX[2]); g.add(pb);
  g.add(at(kiosk(), 7.2, 0, 2.8), at(bench(), 15.5, 0, 2.6, 0), at(bench(), 76, 0, 2.6, 0));
  for (const [x, s, c] of [[-8.5, 1, '#d9342c'], [10, 2, '#e88aa0'], [19.4, 3, '#f2c230'], [44.5, 4, '#d9342c'], [56.4, 5, '#e88aa0'], [78, 6, '#f2c230'], [84, 7, '#d9342c']]) g.add(at(flowerPot(s, c), x, 0, 0.6));
  for (const [x, z] of [[30.4, 2.3], [33.2, 2.6], [35.6, 2.2]]) { g.add(at(cafeTable(), x, 0, z)); g.add(at(ironChair('#2f5a4a'), x - 0.55, 0, z + 0.1, 1.3), at(ironChair('#7a2f3a'), x + 0.55, 0, z - 0.05, -1.4)); }
  const tr = tram({ number: '28' });
  tr.rotation.y = Math.PI;
  g.add(tr);
  timed.push((t) => { const x = -9.5 - 1.2 * Math.max(0, t - CUT.s2); tr.position.set(x, ROAD + 0.04, RAIL_Z); tr.userData.roll(9.5 + x); });

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 }) // feet rest on the floor (ground.js);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  // flight 2: Reis walks out of the gate; the guard shakes his head
  const reis = add('reis', REIS, { at: [JAIL + 0.5, 0, -0.45], yaw: 0, face: 'calm' }); // starts just outside the passage block, not inside it
  const guard = add('guard', GUARD, { at: [JAIL - 0.6, 0, 1.3], yaw: 0.5, face: 'stern' });
  reis.at(CUT.s2).walkTo([JAIL + 0.5, 0, 2.3], { speed: 1.1, yaw: 0.05 }).then.lookAt([JAIL + 1.6, 1.7, 9], { dur: 0.8 }).face('smug');
  reis.at(W.conMan - 0.1).nod(1).face('smug');
  reis.at(W.jail - 0.4).point([JAIL, 2.2, -0.5], { hand: 'R', hold: 0.9 }).face('happy');
  guard.at(CUT.s2 - 1).handsOnHips().lookAt(reis);
  guard.at(W.conMan + 0.3).shakeHead(2);
  // flight 5: Romer posts letter after letter by the Waterlow office; "This is illegal."; ignored
  const romer = add('romer', ROMER, { at: [BOX[0] - 0.75, 0, BOX[2] + 0.55], yaw: 0.25, face: 'think' });
  const env = envelope();
  g.add(env);
  cast.attach(env, -10, romer.actor.sockets.handL, { pos: [0.02, 0.07, 0.04], rot: [-0.2, 0.2, 0.3] });
  const pile = G(...[0, 1, 2].map((i) => at(envelope(), 0, i * 0.008, 0)));
  pile.children.forEach((e) => { e.rotation.x = -Math.PI / 2; });
  g.add(pile);
  cast.attach(pile, -10, romer.actor.sockets.handR, { pos: [0.02, 0.06, 0.05], rot: [0.3, 0, 0.2] });
  romer.at(-10).carry({ hand: 'R', carry: [-0.15, -0.25, 0.5] });
  romer.at(-10).carry({ hand: 'L', carry: [0.12, -0.05, 0.55] });
  const POST_T = [W.wrote + 0.2, W.again + 0.18, W.again2 + 0.06];
  const slot = [BOX[0], 1.15, BOX[2] + 0.34];
  romer.at(CUT.s5 - 0.5).lookAt([BOX[0] - 0.5, 1.2, BOX[2] + 1.1], { dur: 1.2 }).face('think');
  romer.at(W.smelled - 0.1).lookAt([BOX[0] + 0.8, 1.6, 9], { dur: 0.9 }).face('stern');
  romer.at(POST_T[0] - 0.35).tap(slot, POST_T, { hand: 'L', after: 0.18, lift: 0.08 }).lookAt(slot, { dur: 1.4 });
  romer.at(W.illegal - 0.35).lookAt([BOX[0] + 0.4, 1.6, 9], { dur: 0.8 }).point([BOX[0] + 0.3, 1.5, 7], { hand: 'R', hold: 0.6 }).face('angry');
  romer.at(W.illegal - 0.3).says(0.75);
  romer.at(W.ignored + 0.05).facepalm(1.0).face('sad');
  // flight 7: Reis at his palace with the Bank shares piling up; the whisperers; the official with the note
  const reis7 = add('reis7', REIS, { at: [PALACE + 3.2, 0, 3.1], yaw: -0.75, face: 'smug' });
  const butler = add('butler', BUTLER, { at: [PALACE + 4.9, 0, 2.5], yaw: -0.8, face: 'deadpan' });
  const SHARE_T = [0, 1, 2, 3, 4, 5].map((k) => W.buying - 0.1 + k * 0.2);
  const TABLE = [PALACE + 4.1, 0, 3.25];
  const shares = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.012, 0.2), [matte('#e9e0c4'), matte('#e9e0c4'), mapped(shareTex, 0.7), matte('#e9e0c4'), matte('#e9e0c4'), matte('#e9e0c4')], 40);
  shares.castShadow = true;
  g.add(shares, at(cafeTable(), TABLE[0], 0, TABLE[2]));
  const _d = new THREE.Object3D();
  const sharesAt = (t) => { const base = 6; let n = base; SHARE_T.forEach((st) => { if (t >= st) n += 5; }); return n; };
  timed.push((t) => {
    const n = sharesAt(t);
    for (let i = 0; i < n; i++) { _d.position.set(TABLE[0] + Math.sin(i * 2.1) * 0.012, 0.77 + i * 0.013, TABLE[2] + Math.cos(i * 1.7) * 0.01); _d.rotation.set(0, Math.sin(i * 3.3) * 0.15, 0); _d.updateMatrix(); shares.setMatrixAt(i, _d.matrix); }
    shares.count = n; shares.instanceMatrix.needsUpdate = true;
  });
  reis7.at(CUT.s7 - 1).handsOnHips().lookAt([PALACE, 6, 0], { dur: 1.5 });
  reis7.at(W.palace - 0.2).lookAt([PALACE + 2.4, 1.7, 11], { dur: 0.8 }).face('happy');
  reis7.at(SHARE_T[0] - 0.3).tap([TABLE[0], 0.95, TABLE[2]], SHARE_T, { hand: 'L', after: 0.15, lift: 0.15 }).lookAt([TABLE[0], 0.9, TABLE[2]], { dur: 1.4 }).face('smug');
  butler.at(CUT.s7 - 1).lookAt(reis7).after(W.buying - CUT.s7 + 1.3).nod(2);
  const lady = add('lady', LADY, { at: [PALACE + 8.6, 0, 2.55], yaw: -0.9, face: 'worried' });
  const man = add('man', MAN, { at: [PALACE + 9.0, 0, 3.45], yaw: -1.05, face: 'think' });
  const n1 = note('2M 41708', { inked: true });
  g.add(n1);
  cast.attach(n1, -10, man.actor.sockets.handR, NOTE_GRIP);
  man.at(-10).carry({ hand: 'R', carry: [-0.2, -0.1, 0.6] });
  lady.at(CUT.s7).lookAt(man, { dur: 1 });
  man.at(CUT.s7).lookAt(n1, { dur: 1 });
  lady.at(W.whispered - 0.1).says(0.9).lookAt(man, { dur: 1 }).face('worried');
  man.at(W.fake).lookAt([PALACE + 9.5, 1.6, 2.8], { dur: 1.2 }).face('worried');
  const official = add('official', OFFICIAL, { at: [PALACE + 12.0, 0, 3.0], yaw: -1.35, face: 'think' });
  const n2 = note('2M 41708', { inked: true }), mag = magnifier();
  g.add(n2, mag);
  cast.attach(n2, -10, official.actor.sockets.handR, NOTE_GRIP);
  cast.attach(mag, -10, official.actor.sockets.handL, { pos: [0, 0.12, 0.03], rot: [0.1, 0, 0] });
  official.at(-10).carry({ hand: 'R', carry: [-0.25, -0.05, 0.62] });
  official.at(-10).carry({ hand: 'L', carry: [0.05, -0.02, 0.68] });
  official.at(W.checked - 0.3).lookAt(n2, { dur: 1.3 }).face('think');
  official.at(W.nothingWrong - 0.1).lookAt([PALACE + 7.0, 1.7, 8], { dur: 0.8 }).nod(1).face('calm');
  official.at(W.nothingWrong - 0.15).says(0.8);
  official.at(W.nothingWas - 0.05).face('smug');
  // flight 10: December 1925. The notes are called in: a clerk at a table, a queue
  const clerk = add('clerk', OFFICIAL2, { at: [BANK - 2.3, 0, 3.3], yaw: 0.7, face: 'stern' });
  const Q = [[BANK - 0.9, 3.35, -1.15], [BANK - 0.1, 3.55, -1.0], [BANK + 0.7, 3.7, -0.9], [BANK + 1.4, 3.8, -0.85]];
  const qLooks = [LADY, MAN2, MAN, { ...LADY, costume: { kind: 'dress', color: '#2f63a8', print: '#f4efe2' }, hairColor: '#7a4a2a' }];
  const queue = Q.map(([x, z, yaw], i) => add('q' + i, qLooks[i], { at: [x, 0, z], yaw, face: i ? 'worried' : 'sad' }));
  const qn = queue.map((q) => { const n = note('2M 41708', { inked: true }); g.add(n); cast.attach(n, -10, q.actor.sockets.handR, NOTE_GRIP); q.at(-10).carry({ hand: 'R', carry: [-0.1, 0.1, 0.55] }); return n; });
  const CRATE = [BANK - 2.0, 0.78, 3.85];
  const table = G(M(rbox(1.6, 0.06, 0.8, 0.01), F.wood(F.OAK, 71), { at: [0, 0.75, 0] }));
  for (const x of [-0.72, 0.72]) for (const z of [-0.34, 0.34]) table.add(M(rbox(0.06, 0.75, 0.06, 0.01), F.wood(F.OAK, 72), { at: [x, 0.375, z] }));
  table.add(M(rbox(0.7, 0.32, 0.5, 0.02), F.wood('#8a6a42', 73), { at: [0.2, 0.94, 0] }));
  for (let i = 0; i < 2; i++) { const b = noteBrick({ h: 0.05 }); b.position.set(-0.45, 0.78 + i * 0.05, 0.1); table.add(b); }
  const ledger = F.sheet(F.typedTex({ seed: 9, lines: 12 }), 0.34, 0.44); ledger.position.set(-0.45, 0.79, -0.22); table.add(ledger);
  table.position.set(CRATE[0], 0, CRATE[2]);
  g.add(table);
  const inCrate = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.004, 0.16), matte('#d6e2c4', 0.6), 60);
  g.add(inCrate);
  const DROP_T = [W.called - 0.2, W.called + 0.45, W.over + 0.1, W.thousand + 0.05, W.back - 0.1];
  timed.push((t) => {
    let n = 0;
    for (const d of DROP_T) if (t >= d) n += 12;
    for (let i = 0; i < n; i++) { _d.position.set(CRATE[0] + 0.2 + Math.sin(i * 2.7) * 0.15, 1.0 + Math.min(0.1, i * 0.002), CRATE[2] + Math.cos(i * 1.9) * 0.1); _d.rotation.set(0, i * 0.7, 0); _d.updateMatrix(); inCrate.setMatrixAt(i, _d.matrix); }
    inCrate.count = n; inCrate.instanceMatrix.needsUpdate = true;
  });
  queue[0].at(W.called - 0.55).tap([CRATE[0] + 0.25, 1.15, CRATE[2]], [W.called - 0.2], { hand: 'R', after: 0.2 });
  queue[0].at(W.called - 0.2 + 0.02).face('sad');
  clerk.at(CUT.s10).lookAt(queue[0], { dur: 1 }).after(1.4).lookAt([BANK - 1.6, 1.6, 10], { dur: 1 }).face('stern');
  queue.forEach((q, i) => { if (i) q.at(CUT.s10 + i * 0.2).lookAt(qn[i], { dur: 1.2 }).after(1.3).lookAt([BANK - 2, 1.6, 9], { dur: 1 }); });
  // a poster on the bank's wall
  const poster = M(new THREE.PlaneGeometry(1.3, 1.8), mapped(canvasTex(260, 360, (c, w, h) => {
    c.fillStyle = '#f2ecd8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c2242a'; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = `40px ${F.HEAVY}`; c.fillText('AVISO', w / 2, 60);
    c.font = `28px ${F.HEAVY}`; c.fillText('NOTAS DE', w / 2, 120); c.fillStyle = '#c2242a'; c.font = `64px ${F.HEAVY}`; c.fillText('500$', w / 2, 190);
    c.fillStyle = '#2a2430'; c.font = `22px ${F.HEAVY}`; c.fillText('RETIRADAS DE', w / 2, 250); c.fillText('CIRCULAÇÃO', w / 2, 280); c.font = `18px ${F.HEAVY}`; c.fillText('DEZEMBRO 1925', w / 2, 330);
  }), 0.8), { at: [BANK - 3.2, 2.1, 0.04], cast: false });
  g.add(poster);

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 3, size: 0.2, color: '#cfc4b0', life: 0.55, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [JAIL + 1.3, 3.0, 0.1], size: 0.5, t0: W.see }, { at: [BOX[0], 1.55, BOX[2] + 0.2], size: 0.5, t0: POST_T[1] + 0.1 }, { at: [PALACE, 5.6, 2.4], size: 0.7, t0: W.palace }, { at: [PALACE + 12.0, 1.7, 3.4], size: 0.4, t0: W.nothingWrong + 0.2 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  const shots = [
    // flight 2: one push down Reis's line (no pan): he walks out of the gate toward us, the jail wall behind him
    { name: 'lisbon: 1924, Reis walks out of jail', from: CUT.s2, to: CUT.s3, in: 'whip', dir: -1, mood: SUN, shadow: 9,
      T: [CUT.s2, W.artur, W.conMan, CUT.s3],
      pos: [[JAIL + 0.5, 2.3, 11.0], [JAIL + 0.5, 2.0, 9.6], [JAIL + 0.5, 1.85, 7.9], [JAIL + 0.5, 1.85, 7.4]],
      look: [[JAIL + 0.3, 2.2, 1.2], [JAIL + 0.3, 2.0, 1.2], [JAIL + 0.3, 1.9, 1.2], [JAIL + 0.3, 1.9, 1.2]],
      fov: [48, 46, 44, 44], focus: [10.0, 8.6, 6.0, 5.6], K: [60, 50, 44, 44], pace: 'push', band: 0.05 },
    // flight 5: one push toward Romer at the post box, the WATERLOW plaque above and behind him
    { name: "lisbon: Waterlow's man posts letter after letter; ignored", from: CUT.s5, to: CUT.s6, in: 'cut', mood: SUN, shadow: 9,
      T: [CUT.s5, W.rat, W.wrote + 0.3, W.illegal, CUT.s6],
      pos: [[BOX[0] - 0.6, 2.7, 11.2], [BOX[0] - 0.6, 2.3, 9.8], [BOX[0] - 0.6, 2.0, 8.4], [BOX[0] - 0.6, 1.85, 7.4], [BOX[0] - 0.6, 1.85, 7.1]],
      look: [[BOX[0] - 0.6, 2.3, 1.8], [BOX[0] - 0.6, 2.0, 1.8], [BOX[0] - 0.6, 1.5, 1.8], [BOX[0] - 0.6, 1.5, 1.8], [BOX[0] - 0.6, 1.5, 1.8]],
      fov: [40, 38, 34, 34, 34], focus: [9.4, 8.0, 6.6, 5.6, 5.3], K: [60, 50, 44, 44, 44], pace: 'push', band: 0.05 },
    // flight 7: one push along the pavement toward the people: Reis at his palace (near), the whisperers, the bank's
    // official (far), all on one line of sight from the road; the camera stays on the road side and never passes them
    { name: 'lisbon: the palace, the Bank shares, the whispers, GENUINE', from: CUT.s7, to: CUT.s8, in: 'cut', mood: SUN, shadow: 11,
      T: [CUT.s7, W.palace, W.buying + 0.4, W.whispered, W.nothingWrong, CUT.s8],
      pos: [[PALACE - 14.0, 2.1, 11.2], [PALACE - 10.0, 2.0, 10.8], [PALACE - 5.5, 1.95, 10.0], [PALACE, 1.9, 8.8], [PALACE + 5.0, 1.85, 8.2], [PALACE + 6.0, 1.85, 8.1]],
      look: [[PALACE + 6.0, 1.5, 3.0], [PALACE + 6.0, 1.5, 3.0], [PALACE + 7.0, 1.5, 3.0], [PALACE + 9.5, 1.5, 3.0], [PALACE + 11.0, 1.5, 3.0], [PALACE + 11.0, 1.5, 3.0]],
      fov: [38, 36, 34, 33, 33, 32], focus: [19.5, 15.5, 12.7, 11.1, 8.7, 8.0], K: [70, 60, 50, 44, 44, 44], pace: 'push', band: 0.05 },
    // flight 10: one push toward the clerk and the crate; the queue stands in the line behind
    { name: 'lisbon: December 1925, every note called in', from: CUT.s10, to: CUT.s11, in: 'cut', mood: WINTER, shadow: 9,
      T: [CUT.s10, W.called, W.thousand, CUT.s11],
      pos: [[BANK - 2.6, 2.3, 13.4], [BANK - 2.3, 2.05, 11.4], [BANK - 2.1, 1.9, 9.8], [BANK - 2.0, 1.88, 9.5]],
      look: [[BANK - 0.8, 1.3, 3.4], [BANK - 0.8, 1.3, 3.4], [BANK - 0.8, 1.3, 3.4], [BANK - 0.8, 1.3, 3.4]],
      fov: [52, 50, 50, 50], focus: [10.2, 8.2, 6.5, 6.2], K: [60, 50, 44, 44], pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['1924', { at: [JAIL - 0.2, 3.3, 0.8], from: W.y1924 - 0.05, to: CUT.s3 - 0.05, size: 0.07 }],
    ['ARTUR ALVES REIS', { at: [JAIL + 0.5, 2.25, 2.3], from: W.artur, to: W.jail - 0.5, size: 0.048 }],
    ["WATERLOW'S MAN", { at: [BOX[0] - 0.75, 2.25, BOX[2] + 0.55], from: W.ownMan - 0.05, to: W.wrote, size: 0.05 }],
    ['IGNORED', { at: [BOX[0] - 0.2, 2.2, BOX[2] + 0.5], from: W.ignored, to: CUT.s6 - 0.03, icon: 'x', rim: '#ff6b5a', size: 0.06 }],
    ['BANK SHARES', { at: [TABLE[0] + 0.1, 1.75, TABLE[2]], from: W.bank2 - 0.1, to: W.whispered - 0.4, icon: 'tri', size: 0.05 }],
    ['FAKE?', { at: [PALACE + 8.8, 2.3, 2.9], from: W.fake - 0.1, to: W.checked - 0.1, icon: 'x', rim: '#ff6b5a', size: 0.055 }],
    ['GENUINE', { at: [PALACE + 12.0, 2.3, 3.0], from: W.nothingWrong - 0.05, to: CUT.s8 - 0.05, icon: 'tick', size: 0.06 }],
    ['CALLED IN', { at: [CRATE[0] + 0.9, 2.0, CRATE[2]], from: W.called - 0.1, to: W.over - 0.2, size: 0.055 }],
    ['200,000+ CAME BACK', { at: [CRATE[0] + 0.9, 2.0, CRATE[2]], from: W.over, to: CUT.s11 - 0.05, icon: 'tri', size: 0.05 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const v2 = between(t, CUT.s2, CUT.s3), v5 = between(t, CUT.s5, CUT.s6), v7 = between(t, CUT.s7, CUT.s8), v10 = t >= CUT.s10;
      const show = { reis: v2, guard: v2, romer: v5, reis7: v7, butler: v7, lady: v7, man: v7, official: v7, clerk: v10, q0: v10, q1: v10, q2: v10, q3: v10 };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      env.visible = v5 && !POST_T.some((pt) => t >= pt && t < pt + 0.3);
      pile.visible = v5;
      n1.visible = v7; n2.visible = mag.visible = v7;
      shares.visible = v7;
      qn.forEach((n, i) => { n.visible = v10 && !(i === 0 && t >= W.called - 0.2); });
      table.visible = inCrate.visible = poster.visible = v10;
      tr.visible = t < CUT.s4;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
