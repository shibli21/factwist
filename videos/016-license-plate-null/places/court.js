// 016 place: the traffic office of the San Francisco Municipal Court, about two years later. ONE flight (CUT.s9):
// an officer lays the DMV's bulletin on the court official's desk: NO PLATE? WRITE "NONE". The official reads it,
// sighs, and looks up at us: let's hope nobody asks for NONE.
// Local space: the desk faces +z at z = -1, the back wall at z = -3 with the court's sign and a noticeboard,
// windows on the right wall over the city. Cameras stand at +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { FONT, HAND, once } from '../props.js';
import { COP, OFFICIAL } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const fd = (P, L) => P.map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1], p[2] - L[i][2]));
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;

const COURT_MOOD = {
  ...MOOD.ROOM, sunDir: dir(-70, 26), sun: '#ffd9a6', sunI: 3.8,
  top: '#a89a80', hor: '#ead8b8', gnd: '#5c4a3a', glow: 1.0, disc: 0, envI: 1.0,
  haze: '#d2b894', hazeD: 0.014, charTint: '#fff2dc', charShadow: [0.82, 0.78, 0.8], bloom: 0.6, exposure: 1.0, sat: 1.1,
};
const X0 = -4, X1 = 4, ZB = -3, ZF = 6, H = 3.5, WT = 0.24;
const DESK = { x: 0.2, z: -1.0, h: 0.85 };
const MEMO_DESK = [0.45, DESK.h + 0.006, -0.72];
const LAY = W.dmv2 + 0.1; // the bulletin lands on the desk

const memoTex = () => once('memo', () => canvasTex(512, 640, (c, w, h) => {
  c.fillStyle = '#f6f1e4'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#2f6f73'; c.fillRect(0, 0, w, 96);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(44); c.fillText('DMV BULLETIN', w / 2, 50);
  c.fillStyle = '#2a2430'; c.font = FONT(30); c.fillText('TO ALL POLICE', w / 2, 150);
  c.font = FONT(40); c.fillText('CAR HAS NO PLATE?', w / 2, 250);
  c.fillText('DO NOT WRITE', w / 2, 330);
  c.fillStyle = '#8a8478'; c.fillText('"NO PLATE"', w / 2, 390);
  c.strokeStyle = '#8a8478'; c.lineWidth = 6; c.beginPath(); c.moveTo(130, 390); c.lineTo(382, 390); c.stroke();
  c.fillStyle = '#2a2430'; c.font = FONT(40); c.fillText('WRITE', w / 2, 470);
  c.fillStyle = '#d23b32'; c.font = FONT(84); c.fillText('"NONE"', w / 2, 560);
  c.strokeStyle = '#d23b32'; c.lineWidth = 7; c.beginPath(); c.ellipse(w / 2, 560, 180, 58, -0.04, 0, 6.283); c.stroke();
}));

const CT_POS = [[0.55, 1.9, 5.0], [0.55, 1.8, 3.6], [0.5, 1.7, 2.0], [0.42, 1.6, 1.1], [0.4, 1.55, 0.8]];
const CT_LOOK = [[0.5, 1.2, -1.2], [0.45, 1.0, -0.9], [0.4, 0.95, -0.8], [0.25, 1.15, -1.7], [0.25, 1.15, -1.75]];
export function buildCourt() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

  // ---- the room: panelled walls, parquet, windows on the right over the city ----
  const plaster = matte('#d8c9a8', 0.92), panel = F.wood('#6e4127', 71), ceil = matte('#e8dfcc', 0.95);
  const fl = F.parquetTex('#9a6438', 7).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(5, 6); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZF + ZB) / 2], cast: false }));
  g.add(box(X0 - WT, X1 + WT, 0, H, ZB - WT, ZB, plaster), box(X0 - WT, X0, 0, H, ZB, ZF, plaster), box(X0 - WT, X1 + WT, H, H + 0.2, ZB - WT, ZF, ceil));
  // right wall with two tall windows
  const WINS = [[-2.4, -0.4], [0.8, 2.8]];
  let z = ZB;
  for (const [a, b] of WINS) { g.add(box(X1, X1 + WT, 0, H, z, a, plaster), box(X1, X1 + WT, 0, 0.9, a, b, plaster), box(X1, X1 + WT, 3.0, H, a, b, plaster)); z = b; }
  g.add(box(X1, X1 + WT, 0, H, z, ZF, plaster));
  for (const [a, b] of WINS) {
    const win = F.sashWindow({ w: b - a, sill: 0.9, top: 3.0, blind: 2.7, wall: WT, curtain: '#2f4a5a' });
    win.position.set(X1, 0, (a + b) / 2);
    win.rotation.y = -Math.PI / 2;
    g.add(win);
  }
  const city = F.cityBackdrop({ seed: 21, hazeColor: '#f0d8b0', skyTop: '#86a4c8' });
  city.position.set(X1 + WT, 0, 0.0);
  city.rotation.y = -Math.PI / 2;
  g.add(city);
  // wood panelling to dado height, a picture rail
  g.add(box(X0, X1, 0, 1.1, ZB, ZB + 0.04, panel), box(X0, X0 + 0.04, 0, 1.1, ZB, ZF, panel));
  g.add(box(X0, X1, 2.5, 2.56, ZB, ZB + 0.05, F.wood('#5c3722', 72)), box(X0, X0 + 0.05, 2.5, 2.56, ZB, ZF, F.wood('#5c3722', 72)));
  for (const zz of [-1.6, 0.4]) { const p = F.pendant({ drop: 0.7, r: 0.2 }); p.position.set(zz < 0 ? -0.2 : 1.6, H, zz); g.add(p); }

  // ---- the back wall: the court's sign, a noticeboard, a flag, a clock ----
  const sg = signTex(['SAN FRANCISCO MUNICIPAL COURT', 'TRAFFIC DIVISION'], { w: 1024, h: 220, bg: '#2a3550', fg: '#f6c35a', border: '#f6c35a', font: 'Poppins, Arial Black, sans-serif' });
  g.add(M(rbox(4.0, 0.88, 0.06, 0.03), F.wood(F.WALNUT, 73), { at: [0.2, 2.95, ZB + 0.04] }), M(new THREE.PlaneGeometry(3.9, 0.84), mapped(sg, 0.4), { at: [0.2, 2.95, ZB + 0.075], cast: false }));
  const cork = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b08458'; c.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '90,60,30' : '220,190,150'},0.25)`; c.fillRect(r() * w, r() * h, 2, 2); } });
  g.add(M(rbox(2.2, 1.3, 0.05, 0.02), F.wood(F.OAK, 74), { at: [-2.2, 1.75, ZB + 0.03] }), M(new THREE.PlaneGeometry(2.08, 1.18), mapped(cork, 0.9), { at: [-2.2, 1.75, ZB + 0.06], cast: false }));
  const r = rng(9);
  for (let i = 0; i < 7; i++) {
    const n = F.card(F.typedTex({ seed: 50 + i, lines: 8, head: ['NOTICE', 'MEMO', 'BULLETIN', 'ROSTER', 'NOTICE', 'MEMO', 'FINES'][i] }), 0.36, 0.46, { rough: 0.8 });
    n.position.set(-3.0 + (i % 4) * 0.52, 2.0 - Math.floor(i / 4) * 0.55 + r() * 0.04, ZB + 0.065);
    n.rotation.z = (r() - 0.5) * 0.12;
    g.add(n, at(F.pin(['#b3262a', '#27344f', '#d2a640'][i % 3]), n.position.x, n.position.y + 0.19, ZB + 0.07));
  }
  const flag = new THREE.Group();
  flag.add(M(cyl(0.025, 2.4, 10), brass(0.2), { at: [0, 1.2, 0] }), M(new THREE.SphereGeometry(0.05, 12, 8), brass(0.15), { at: [0, 2.43, 0] }));
  const fc = canvasTex(256, 160, (c, w, h) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4efe2' : '#b3262a'; c.fillRect(0, (i * h) / 13, w, h / 13 + 1); } c.fillStyle = '#27344f'; c.fillRect(0, 0, w * 0.42, h * 0.54); });
  const cloth = new THREE.PlaneGeometry(0.9, 0.6, 12, 4);
  { const p = cloth.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin((x + 0.45) * 7) * 0.05 * (x + 0.45)); p.setY(i, p.getY(i) - (x + 0.45) * 0.2); } cloth.computeVertexNormals(); }
  flag.add(M(cloth, new THREE.MeshStandardMaterial({ map: fc, roughness: 0.8, side: THREE.DoubleSide }), { at: [0.47, 2.0, 0] }));
  g.add(at(flag, 2.7, 0, ZB + 0.4, -0.3));
  const clock = F.wallClock(0.26);
  clock.position.set(2.6, 2.95, ZB + 0.01);
  g.add(clock);

  // ---- the desk and what is on it; cabinets, a mail cart of tickets, a bench, a coat stand, a plant ----
  const desk = F.desk({ w: 2.0, d: 1.0, h: DESK.h });
  desk.position.set(DESK.x, 0, DESK.z);
  g.add(desk);
  const onDesk = (o, x, zz, ry = 0) => { o.position.set(x, DESK.h, zz); o.rotation.y = ry; g.add(o); return o; };
  onDesk(F.bankersLamp(), -0.55, -1.3, 0.4); onDesk(F.telephone(), 0.95, -1.2, -0.4); onDesk(F.tray('IN', 4), -0.5, -0.8, 0.1);
  onDesk(F.paperStack({ w: 0.24, d: 0.32, h: 0.22, seed: 11 }), 0.9, -0.8, 0.1); onDesk(F.paperStack({ w: 0.24, d: 0.32, h: 0.16, seed: 12 }), 1.05, -0.95, -0.2);
  onDesk(F.rubberStamp({ w: 0.2, d: 0.1 }), -0.15, -0.65, 0.4); onDesk(F.cup('#2f6f73'), -0.85, -0.6, 0);
  g.add(at(F.swivelChair({ seat: 0.55 }), DESK.x, 0, DESK.z - 0.85, 0));
  for (let i = 0; i < 3; i++) g.add(at(F.filingCabinet({ seed: i + 5, color: '#5a6a5c' }), -3.6, 0, -1.6 + i * 0.62, Math.PI / 2));
  const cartG = new THREE.Group();
  cartG.add(M(rbox(1.1, 0.06, 0.6, 0.02), steel(0.35), { at: [0, 0.3, 0] }), M(rbox(1.1, 0.7, 0.04, 0.02), matte('#8a7050', 0.9), { at: [0, 0.65, -0.28] }), M(rbox(1.1, 0.7, 0.04, 0.02), matte('#8a7050', 0.9), { at: [0, 0.65, 0.28] }));
  for (const s of [-1, 1]) cartG.add(M(rbox(0.04, 0.7, 0.6, 0.02), matte('#8a7050', 0.9), { at: [s * 0.55, 0.65, 0] }));
  for (const x of [-0.45, 0.45]) for (const zz of [-0.25, 0.25]) cartG.add(M(cyl(0.06, 0.04, 12).rotateX(Math.PI / 2), matte('#1c1b20', 0.8), { at: [x, 0.06, zz] }));
  for (let i = 0; i < 3; i++) cartG.add(M(new THREE.SphereGeometry(0.28, 12, 8).scale(1, 0.9, 0.85), matte('#a08a5a', 0.95), { at: [-0.3 + i * 0.3, 1.0, (i - 1) * 0.06] }));
  g.add(at(cartG, 2.6, 0, -1.6, -0.4));
  const bench = G(M(rbox(1.8, 0.06, 0.45, 0.02), F.wood(F.WALNUT, 75), { at: [0, 0.45, 0] }), M(rbox(1.8, 0.5, 0.05, 0.02), F.wood(F.WALNUT, 75), { at: [0, 0.78, -0.22] }), ...[-0.8, 0.8].map((x) => M(rbox(0.06, 0.45, 0.4, 0.01), F.wood(F.WALNUT, 75), { at: [x, 0.22, 0] })));
  g.add(at(bench, -3.5, 0, 2.0, Math.PI / 2));
  g.add(at(F.coatStand({ coat: '#2c3a5e', scarf: '#c9a24a', hat: '#2c3a5e' }), -3.2, 0, -2.5));
  g.add(at(G(M(lathe([[0, 0], [0.2, 0], [0.25, 0.45], [0, 0.45]], 18), paint('#7a5838', { roughness: 0.5 })), ...[0, 1, 2, 3, 4].map((i) => M(new THREE.IcosahedronGeometry(0.24, 1), new THREE.MeshStandardMaterial({ color: i % 2 ? '#4f7a3c' : '#5f8a44', roughness: 1, flatShading: true }), { at: [Math.cos(i * 1.3) * 0.2, 0.65 + (i % 3) * 0.2, Math.sin(i * 1.3) * 0.2] }))), 3.4, 0, -2.4));
  g.add(at(F.rug(3.2, 2.2, { seed: 5, field: '#2f4a5a', border: '#7a3530' }), 0.2, 0, 0.6));
  g.add(at(F.wasteBasket({ seed: 4 }), -1.0, 0, -1.7));

  // ---- the bulletin, and the people ----
  const memo = F.sheet(memoTex(), 0.4, 0.5);
  g.add(memo);
  const off = add('official', OFFICIAL, { at: [DESK.x + 0.05, 0, DESK.z - 0.75], yaw: 0, face: 'deadpan' });
  off.at(CUT.s9).lookAt([1.6, 1.4, 0.4], { dur: LAY - CUT.s9 });
  off.at(LAY - 0.1).lookAt(MEMO_DESK, { dur: W.sighed - LAY - 0.1 });
  off.at(W.none1 - 0.3).face('wide');
  off.at(W.sighed - 0.1).shrug(1.0, { face: 'sad' });
  off.at(W.hope - 0.3).lookAt([0.3, 1.6, 4], { dur: 2.5 }).face('worried');
  off.at(W.hope - 0.2).says(W.none2 - W.hope + 0.5);
  const cop = add('cop', COP, { at: [2.4, 0, 1.2], yaw: -2.2, face: 'stern' });
  cop.at(CUT.s9 - 0.4).walkTo([1.45, 0, -0.25], { speed: 1.4, yaw: -1.0 });
  cop.at(-10).reach([2.2, 1.1, 1.2], { hand: 'R', hold: 0.01 });
  cop.at(LAY - 0.45).reach([MEMO_DESK[0] + 0.15, MEMO_DESK[1] + 0.05, MEMO_DESK[2] + 0.1], { hand: 'R', hold: 0.55 });
  cop.at(LAY + 0.3).point(MEMO_DESK, { hand: 'R', hold: 1.1 }).lookAt([0.3, 1.6, 4], { dur: 1.6 });
  cop.at(W.sighed).lookAt(off, { dur: 3 }).face('smug');
  const _h = new THREE.Vector3();
  function placeMemo(t) {
    memo.visible = between(t, CUT.s9, CUT.s10);
    if (!memo.visible) return;
    const k = smooth((t - (LAY - 0.4)) / 0.4);
    if (k <= 0) {
      cop.actor.sockets.handR.getWorldPosition(_h); g.worldToLocal(_h);
      memo.position.set(_h.x, _h.y + 0.02, _h.z); memo.rotation.set(1.1, -1.0, 0);
      return;
    }
    cop.actor.sockets.handR.getWorldPosition(_h); g.worldToLocal(_h);
    const src = k < 1 ? _h : null;
    memo.position.set(lerp(src ? src.x : 0, MEMO_DESK[0], k), lerp(src ? src.y : 0, MEMO_DESK[1], k), lerp(src ? src.z : 0, MEMO_DESK[2], k));
    memo.rotation.set(1.1 * (1 - k), -1.0 * (1 - k) + 0.08 * k, 0);
  }

  const shots = [
    // ONE push down the room along the line to the desk: the officer walks in and lays the bulletin, the camera pushes on
    // it for NONE, then on to the official behind it, who sighs (bulletin and face stand one behind the other)
    { name: 'court: write NONE instead, hope nobody asks for NONE', from: CUT.s9, to: CUT.s10, in: 'cut', mood: COURT_MOOD, shadow: 8, hazeD: 0.012,
      T: [CUT.s9, W.dmv2, W.none1 - 0.2, W.sighed, CUT.s10],
      pos: CT_POS, look: CT_LOOK,
      fov: [34, 33, 32, 32, 30], focus: fd(CT_POS, CT_LOOK), K: 50, pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['2 YEARS IN', { at: [0.2, 2.3, -2.6], from: W.years - 0.1, to: W.police2, size: 0.05 }],
    ['WRITE "NONE"', { at: [MEMO_DESK[0] - 0.05, MEMO_DESK[1] + 0.1, MEMO_DESK[2]], from: W.none1, to: W.official - 0.05, size: 0.056, icon: 'tick' }],
  ];
  const VIS = { official: [CUT.s9, CUT.s10], cop: [CUT.s9, CUT.s10] };
  return {
    g, cast, shots, labels,
    update(t) {
      for (const r2 of cast.roles) { const v = VIS[r2.name]; r2.actor.g.visible = !!v && between(t, v[0], v[1]); }
      cast.update(t);
      g.updateMatrixWorld(true);
      placeMemo(t);
      const mins = 15 * 60 + 40 + t / 60, hands = clock.userData.hands;
      if (hands) { hands.s.rotation.z = -((t % 60) / 60) * Math.PI * 2; hands.m.rotation.z = -((mins % 60) / 60) * Math.PI * 2; hands.h.rotation.z = -((mins / 60) / 12) * Math.PI * 2; }
    },
  };
}
