// 018 place: the Bank of Portugal's branch in PORTO, a December night in 1925. One flight (CUT.s8 to s9):
//   three officials sort piles of new 500-escudo notes by number under green lamps (the clock past three, the calendar
//   on the weekend); on "two notes with the same number" the first pair slides out side by side and lights up; then
//   "another pair", "and another", each lighting up beneath the first.
// Local space: floor y = 0, back wall (the vault door) at z = -2.6, side walls at x = -3.4 and +3.4, camera side +z.
// The table runs along x at z = 0; the officials stand behind it, facing the camera.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, band, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease, back } from '@kit/actor';
import { note, noteBrick } from '../props.js';
import { OFFICIAL, OFFICIAL2, OFFICIAL3 } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const NIGHT_BANK = {
  ...MOOD.ROOM, sunDir: dir(18, 50), sun: '#fff0d0', sunI: 2.4,
  top: '#3a4a5a', hor: '#c9b48c', gnd: '#2e2a2a', glow: 0.6, disc: 0, envI: 0.9,
  haze: '#5a5a6a', hazeD: 0.01, charTint: '#fff4e0', charShadow: [0.64, 0.62, 0.7], bloom: 0.75, exposure: 1.08, sat: 1.08,
};
const ZB = -2.6, X0 = -3.4, X1 = 3.4, H = 3.6, TH = 0.8;
const NW = 0.27, NH = 0.144; // the notes on the table, a little smaller than in the hand
// three pairs in a column down the table's front half: [serial, z, times the two notes land]
const PAIRS = [
  { serial: '7G 04117', z: 0.42, t: [W.found - 0.05, W.two + 0.12], lit: W.same },
  { serial: '3K 22850', z: 0.2, t: [W.another - 0.08, W.pair + 0.02], lit: W.pair + 0.08 },
  { serial: '5B 61394', z: -0.02, t: [W.another2 - 0.1, W.another2 + 0.05], lit: W.another2 + 0.1 },
];
const SLOT_X = [-0.145, 0.145];

function calendarTex() {
  return canvasTex(384, 520, (c, w, h) => {
    c.fillStyle = '#f3ecda'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2f6e70'; c.fillRect(0, 0, w, 160);
    c.fillStyle = '#fbf4e2'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `112px ${F.HEAVY}`; c.fillText('1925', w / 2, 86);
    c.fillStyle = '#2a2430'; c.font = `46px ${F.HEAVY}`; c.fillText('DEZEMBRO', w / 2, 200);
    for (let d = 0; d < 31; d++) {
      const x = 44 + ((d + 1) % 7) * 49, y = 262 + Math.floor((d + 1) / 7) * 50;
      c.fillStyle = '#3b3542'; c.font = `28px ${F.HEAVY}`; c.fillText(String(d + 1), x, y);
      if (d + 1 === 5 || d + 1 === 6) { c.strokeStyle = '#c2242a'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 22, 0, 6.28); c.stroke(); }
    }
  });
}
function vaultDoor() {
  const g = new THREE.Group(), st = steel(0.22);
  g.add(M(cyl(1.15, 0.1, 48), iron(0.4), { rot: [Math.PI / 2, 0, 0] }), M(cyl(1.0, 0.22, 48), st, { at: [0, 0, 0.1], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(band(1.0, 0.22, 0.03, 48), brass(0.2), { at: [0, 0, 0.1], rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.add(M(cyl(0.05, 0.06, 12), brass(0.2), { at: [Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0.24], rot: [Math.PI / 2, 0, 0] })); }
  const wheel = G(M(new THREE.TorusGeometry(0.32, 0.03, 8, 28), brass(0.15)), M(cyl(0.08, 0.1, 16), brass(0.15), { rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 3; i++) wheel.add(M(cyl(0.02, 0.9, 8), brass(0.15), { rot: [0, 0, (i * Math.PI) / 3] }));
  wheel.position.z = 0.3; g.add(wheel);
  g.add(M(cyl(0.12, 0.08, 20), paint('#2a2430'), { at: [0.55, 0.4, 0.26], rot: [Math.PI / 2, 0, 0] }));
  return g;
}

export function buildPorto() {
  const g = new THREE.Group(), timed = [];
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  const fl = F.parquetTex('#6a4a32', 11).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(4, 5); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 9), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.8], cast: false }));
  const wall = matte('#c9c2a8', 0.85), panel = F.wood('#3f2a1e', 1101, 0.4, 0.6);
  const WIN = { x: 2.1, w: 1.2, sill: 1.0, top: 2.9 };
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0, wx0, 0, H, ZB - 0.24, ZB, wall), box(wx1, X1, 0, H, ZB - 0.24, ZB, wall), box(wx0, wx1, 0, WIN.sill, ZB - 0.24, ZB, wall), box(wx0, wx1, WIN.top, H, ZB - 0.24, ZB, wall));
  g.add(box(X0 - 0.24, X0, 0, H, ZB, 6, wall), box(X1, X1 + 0.24, 0, H, ZB, 6, wall));
  g.add(box(X0, X1, 0, 1.0, ZB, ZB + 0.05, panel), box(X0, X0 + 0.05, 0, 1.0, ZB, 6, panel), box(X1 - 0.05, X1, 0, 1.0, ZB, 6, panel));
  g.add(box(X0, X1, H - 0.2, H, ZB, ZB + 0.1, matte('#e6dcc4', 0.7)));
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: WIN.top - 0.3, wall: 0.24, curtain: '#2f4a6a' });
  win.position.set(WIN.x, 0, ZB); g.add(win);
  const city = F.cityBackdrop({ seed: 9, hazeColor: '#2a3a6a', skyTop: '#0a1230', skyLow: '#2a2a5a' });
  city.position.set(WIN.x, 0, ZB - 0.24); g.add(city);
  // the plaque, the vault, the clock (past three), the calendar, cabinets, a bench with a coat, a coffee tray
  g.add(M(new THREE.PlaneGeometry(2.4, 0.5), mapped(signTex([{ t: 'BANCO DE PORTUGAL' }, { t: 'FILIAL DO PORTO', size: 0.6 }], { w: 768, h: 160, bg: '#1d3a5a', fg: '#f2d38a', border: '#f2d38a', pad: 0.1 }), 0.3), { at: [-0.9, 2.95, ZB + 0.02], cast: false }));
  const vd = vaultDoor(); vd.position.set(-1.0, 1.45, ZB + 0.02); g.add(vd);
  const clock = F.wallClock(0.24); clock.position.set(0.75, 2.55, ZB); g.add(clock);
  const cal = F.card(calendarTex(), 0.4, 0.54, { rough: 0.8 }); cal.position.set(0.75, 1.75, ZB + 0.012); g.add(cal);
  for (const [x, s] of [[-2.9, 1], [-2.35, 2]]) { const fc = F.filingCabinet({ seed: s, color: '#4a5a4c' }); fc.position.set(x, 0, ZB + 0.33); g.add(fc); }
  g.add(at(F.coatStand({ coat: '#3a3a44', scarf: '#2e5f8a', hat: '#2a2228' }), 3.0, 0, -1.6));
  const bc = F.bookcase({ w: 1.4, h: 2.2, d: 0.34, shelves: 5, seed: 12 }); bc.position.set(X0 + 0.19, 0, 0.2); bc.rotation.y = Math.PI / 2; g.add(bc);
  const side = G(M(rbox(0.9, 0.05, 0.5, 0.01), F.wood(F.WALNUT, 1102), { at: [0, 0.75, 0] }));
  for (const x of [-0.4, 0.4]) for (const z of [-0.2, 0.2]) side.add(M(rbox(0.05, 0.75, 0.05, 0.01), F.wood(F.WALNUT, 1103), { at: [x, 0.375, z] }));
  side.add(at(G(M(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 16), steel(0.2), { at: [0, 0.11, 0] }), M(new THREE.ConeGeometry(0.07, 0.08, 16), steel(0.2), { at: [0, 0.26, 0] })), -0.2, 0.78, 0));
  for (let i = 0; i < 3; i++) side.add(at(F.cup(['#2f6e70', '#7a3530', '#2f6e70'][i]), 0.05 + i * 0.12, 0.78, (i % 2) * 0.1, i));
  g.add(at(side, 2.75, 0, 0.6, -Math.PI / 2));
  g.add(at(F.rug(3.4, 2.2, { seed: 11, field: '#3a4a6a' }), 0, 0, 0.3, 0));
  // the table: a long sorting table with green lamps, piles of notes, ledgers
  const table = F.desk({ w: 3.0, d: 1.25, h: TH, leather: '#2f4a3b', seed: 9 });
  table.position.set(0, 0, 0.1); g.add(table);
  const lamps = [-1.0, 1.0].map((x) => { const l = F.bankersLamp(); l.position.set(x, TH, -0.35); g.add(l); return l; });
  for (const x of [-1.0, 1.0]) { const L = new THREE.PointLight('#ffeec8', 2.6, 4, 2); L.position.set(x, 1.3, 0.0); g.add(L); }
  const L2 = new THREE.PointLight('#ffd9a0', 1.6, 7, 2); L2.position.set(0, 2.6, 2.2); g.add(L2);
  const r = rng(21);
  const piles = [];
  for (const [x, z, n] of [[-1.25, -0.2, 6], [-0.85, -0.3, 4], [-0.55, -0.15, 5], [0.55, -0.15, 5], [0.9, -0.3, 6], [1.3, -0.15, 3], [-1.3, 0.35, 2], [1.25, 0.35, 3]]) {
    const pile = new THREE.Group();
    for (let k = 0; k < n; k++) { const b = noteBrick({ h: 0.045, band: k % 2 === 0, serial: ['1A 30215', '2M 41708', '4C 77012'][k % 3] }); b.position.set((r() - 0.5) * 0.02, k * 0.045, (r() - 0.5) * 0.02); b.rotation.y = (r() - 0.5) * 0.08; pile.add(b); }
    pile.position.set(x, TH, z); pile.rotation.y = (r() - 0.5) * 0.3; g.add(pile); piles.push(pile);
  }
  const ledger = F.sheet(F.typedTex({ seed: 31, lines: 16, head: 'REGISTO' }), 0.36, 0.48); ledger.position.set(1.0, TH + 0.003, 0.3); ledger.rotation.y = -0.2; g.add(ledger);
  g.add(at(F.inkwell(), 1.25, TH, 0.0, 0.2), at(F.fountainPen(), 0.85, TH + 0.01, 0.32, 0.6));
  // the pairs: each note slides out from the nearest pile to its slot, lies there, and the pair lights up
  const pairs = PAIRS.map((p, i) => {
    const notes = SLOT_X.map((sx, k) => {
      const n = note(p.serial, { w: NW, h: NH, big: true });
      g.add(n);
      const from = new THREE.Vector3(k ? 0.55 : -0.55, TH + 0.25, -0.15), to = new THREE.Vector3(sx, TH + 0.006 + i * 0.0005, p.z);
      return { n, from, to, t: p.t[k] };
    });
    const ring = new THREE.Group(), red = glow('#ff4a3a', 2.4);
    const RW = NW * 2 + 0.06, RD = NH + 0.04;
    ring.add(M(new THREE.BoxGeometry(RW, 0.006, 0.012), red, { at: [0, 0, -RD / 2], cast: false }), M(new THREE.BoxGeometry(RW, 0.006, 0.012), red, { at: [0, 0, RD / 2], cast: false }), M(new THREE.BoxGeometry(0.012, 0.006, RD), red, { at: [-RW / 2, 0, 0], cast: false }), M(new THREE.BoxGeometry(0.012, 0.006, RD), red, { at: [RW / 2, 0, 0], cast: false }), M(new THREE.BoxGeometry(0.012, 0.006, RD), red, { at: [0, 0, 0], cast: false }));
    ring.position.set(0, TH + 0.012, p.z); g.add(ring);
    return { ...p, notes, ring };
  });
  timed.push((t) => {
    for (const p of pairs) {
      for (const o of p.notes) {
        const k = clamp01((t - (o.t - 0.3)) / 0.3);
        o.n.visible = t >= o.t - 0.3;
        o.n.position.lerpVectors(o.from, o.to, ease(k));
        o.n.position.y += Math.sin(k * Math.PI) * 0.12;
        o.n.rotation.set(-Math.PI / 2, 0, (1 - k) * 0.6);
      }
      const kl = t - p.lit;
      p.ring.visible = kl > 0;
      p.ring.scale.setScalar(kl > 0 ? 1 + 0.12 * Math.exp(-kl * 8) : 1);
    }
    // the clock: past three in the morning
    const mins = 3 * 60 + 12 + t / 60, hands = clock.userData.hands;
    hands.s.rotation.z = -((t % 60) / 60) * Math.PI * 2;
    hands.m.rotation.z = -((mins % 60) / 60) * Math.PI * 2;
    hands.h.rotation.z = -((mins / 60) / 12) * Math.PI * 2;
  });

  // ---- the officials ----
  const cast = makeCast(g, { ground: () => 0 }) // feet rest on the floor (ground.js);
  const finder = cast.add('finder', makeStickman(OFFICIAL), { at: [0.0, 0, -0.95], yaw: 0, face: 'deadpan' });
  const left = cast.add('left', makeStickman(OFFICIAL2), { at: [-0.95, 0, -0.95], yaw: 0.2, face: 'deadpan' });
  const right = cast.add('right', makeStickman(OFFICIAL3), { at: [0.95, 0, -0.95], yaw: -0.2, face: 'deadpan' });
  // sorting: taps on the piles in turn, all night
  const sortT = (t0, n, step) => Array.from({ length: n }, (_, i) => t0 + i * step);
  const LT = sortT(CUT.s8 - 0.3, 10, 0.55), RT = sortT(CUT.s8 - 0.05, 10, 0.6);
  left.at(CUT.s8 - 0.6).tap((tt) => [Math.floor((tt - LT[0] + 0.25) / 0.55) % 2 ? -0.85 : -0.55, TH + 0.26, -0.25], LT, { hand: 'L', after: 0.2, lift: 0.12 }).lookAt([-0.7, TH, -0.2], { dur: 4 });
  right.at(CUT.s8 - 0.3).tap((tt) => [Math.floor((tt - RT[0] + 0.25) / 0.6) % 2 ? 0.9 : 0.55, TH + 0.27, -0.25], RT, { hand: 'R', after: 0.2, lift: 0.12 }).lookAt([0.7, TH, -0.2], { dur: 4 });
  // a yawn-like stretch for "sat up through the night"
  left.at(W.night - 0.1).face('sad');
  right.at(W.night + 0.2).face('sad');
  // the finder lays out the first pair, then gasps; the others lay the next two pairs
  finder.at(CUT.s8).lookAt([0, TH, 0.2], { dur: 3 }).face('think');
  finder.at(PAIRS[0].t[0] - 0.35).tap([SLOT_X[0], TH + 0.03, PAIRS[0].z], [PAIRS[0].t[0]], { hand: 'L', after: 0.12, lift: 0.15 });
  finder.at(PAIRS[0].t[1] - 0.3).tap([SLOT_X[1], TH + 0.03, PAIRS[0].z], [PAIRS[0].t[1]], { hand: 'R', after: 0.12, lift: 0.15 });
  finder.at(W.same - 0.05).gasp(1.0).face('shock');
  finder.at(W.another).lookAt([0, TH, 0.1], { dur: 1.5 }).face('wide');
  left.at(PAIRS[1].t[0] - 0.3).tap([SLOT_X[0] - 0.05, TH + 0.03, PAIRS[1].z], [PAIRS[1].t[0], PAIRS[1].t[1]], { hand: 'L', after: 0.15, lift: 0.12 }).lookAt([0, TH, PAIRS[1].z], { dur: 1.2 }).face('worried');
  right.at(PAIRS[2].t[0] - 0.3).tap([SLOT_X[1] + 0.05, TH + 0.03, PAIRS[2].z], [PAIRS[2].t[0], PAIRS[2].t[1]], { hand: 'R', after: 0.15, lift: 0.12 }).lookAt([0, TH, PAIRS[2].z], { dur: 0.8 }).face('shock');

  const stars = glint([...PAIRS.map((p, i) => ({ at: [0.3, TH + 0.05, p.z], size: 0.25, t0: p.lit + 0.05 })), { at: [-1.0, 1.95, ZB + 0.4], size: 0.5, t0: CUT.s8 + 0.6 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [{
    name: 'porto: sorting all night; two notes with the same number, another pair, another', from: CUT.s8, to: CUT.s9, in: 'cut', mood: NIGHT_BANK, shadow: 5, hazeD: 0.01,
    T: [CUT.s8, W.december + 0.2, W.night, W.found, W.same + 0.2, W.another2, CUT.s9],
    pos: [[1.6, 2.1, 5.2], [0.9, 2.0, 4.4], [0.3, 2.1, 3.4], [0.05, 2.05, 2.25], [0.0, 2.1, 2.15], [0.0, 2.2, 2.2], [0.0, 2.25, 2.25]],
    look: [[0.2, 1.3, -1.0], [0.5, 1.55, -1.8], [0.0, 1.15, -0.4], [0.0, 1.05, -0.1], [0.0, 1.05, -0.1], [0.0, 1.1, -0.2], [0.0, 1.12, -0.25]],
    fov: [38, 36, 36, 40, 40, 40, 40], focus: [6.6, 6.5, 3.9, 2.3, 2.2, 2.3, 2.35], K: [50, 50, 40, 30, 30, 32, 32], pace: 'push', band: 0.06,
  }];
  const labels = [
    ['DEC 1925', { at: [0.75, 2.2, ZB + 0.2], from: W.december - 0.05, to: W.night - 0.3, size: 0.06 }],
    ['SAME NUMBER', { at: [0.0, TH + 0.2, PAIRS[0].z + 0.05], from: W.same, to: CUT.s9 - 0.05, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
