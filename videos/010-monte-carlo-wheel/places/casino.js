// 010 place: the CASINO hall at Monte Carlo. Six roulette tables in one row under chandeliers, columns, mirrors and
// curtains behind, palms and side tables in front. Six visits, each its own flight:
//   A  CUT.s1  the hook: the ball lands on table 6, a clerk writes the number down, Jagger watches
//   C  CUT.s3  along the six tables, clerks writing at each, to the manager who smiles at a notebook
//   F  CUT.s5  Jagger bets at table 6 and wins, again and again; the manager stops smiling
//   G  CUT.s6  that night: two porters carry wheels 6 and 5 past each other (the swap)
//   H  CUT.s7  next morning: Jagger loses twice at table 6, sees no scratch, walks to table 5, finds it, wins
//   J  CUT.s9  later: a wheel maker lifts the rotor of the scratched wheel; Jagger passes and leaves
// Local space: floor y = 0, back wall at z = -6.5, the camera side is +z. Table k (1..6) stands at x = TX[k-1], z = 0,
// its long axis along x and its wheel at x + 0.78. Clerks, croupiers and Jagger sit or stand on the -z side, facing +z.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, glass, metal, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir, sunAt } from '@kit/toy/env.js';
import { smoke, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { makeWheel, makeTable, chipStack, liveStack, notebook, pencil, chandelier, palm, column, stanchion, rope, curtain, gold, pocketOf, TABLE, WHEEL, CHIP } from '../roulette.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const between = (t, a, b) => t >= a && t < b;

// ---- light ----
export const CASINO = {
  ...MOOD.ROOM, sunDir: dir(25, 48), sun: '#ffe2b4', sunI: 2.7,
  top: '#7a5a48', hor: '#f0d6a8', gnd: '#4d3a2e', glow: 0.8, disc: 0, envI: 1.05,
  haze: '#c9a57c', hazeD: 0.01, charTint: '#fff4de', charShadow: [0.72, 0.68, 0.72], bloom: 0.62, exposure: 1.05, sat: 1.1,
};
export const HALL_NIGHT = {
  sunDir: dir(-35, 42), sun: '#a9bcf0', sunI: 2.0,
  top: '#1c2650', hor: '#56679a', gnd: '#161a2c', glow: 0.3, disc: 0, envI: 1.0,
  haze: '#22305a', hazeD: 0.01, charTint: '#cdd8f6', charShadow: [0.6, 0.62, 0.78], bloom: 0.85, exposure: 1.12, sat: 1.0,
};
const EVENING = { ...CASINO, sun: '#ffcf98', sunI: 2.5, hor: '#f0c48e', charTint: '#fff0d6' };

// ---- measures ----
export const TX = [-9.5, -5.7, -1.9, 1.9, 5.7, 9.5];
const H = TABLE.H, X0 = -13, X1 = 13, ZB = -6.5;
const wheelX = (k) => TX[k - 1] + TABLE.wheelX; // table k's wheel centre x
const SEAT = (k) => [TX[k - 1] - 0.45, 0, -0.98]; // the player's seat at table k
const NOTE = (k) => [TX[k - 1] - 0.45, H + 0.006, -0.47]; // the notebook in front of it
const CROUP = (k) => [wheelX(k) + (k === 6 ? 0.4 : 0), 0, -1.0]; // the croupier, behind the wheel
// a number's cell on the felt of table k (table space -> place space)
function cell(k, num) {
  const col = Math.floor((num - 1) / 3), row = 3 - (num - col * 3);
  const u = (230 + col * 82 + 41) * (1.75 / 1536), v = (120 + row * 130 + 65) * (1.12 / 800);
  return [TX[k - 1] - 1.19 + u, H + 0.002, -0.56 + v];
}
const BIAS = [18, 15, 12]; // the numbers Jagger backs (set dressing; the script names none)

// times
const SWAP0 = CUT.s6, DOWN = 0.25; // porters walking (until SWAP1, when both have arrived), then setting the wheels down
const T_LIFT = W.rebuilt - 0.1; // the wheel maker lifts the rotor
const T_TURN = W.rearranged - 0.2; // and turns it to a new place

// ---- the people ----
const JAGGER = { costume: { kind: 'suit', jacket: '#7a5234', tie: '#2e5f8a', shirt: '#f4efe2' }, hair: 'side', moustache: true, hairColor: '#6a4a30' };
const CLERKS = [
  { costume: { kind: 'suit', jacket: '#56606e', tie: '#a3322e' }, hair: 'side', hairColor: '#3a2a20', glasses: true },
  { costume: { kind: 'suit', jacket: '#3f5a46', tie: '#e0b040' }, hair: 'short', hairColor: '#6a4a30' },
  { costume: { kind: 'suit', jacket: '#5a4a3c', tie: '#2e5f8a' }, hair: 'side', hairColor: '#2b2420', moustache: true },
  { costume: { kind: 'suit', jacket: '#3d4a66', tie: '#c44140' }, hair: 'tuft', hairColor: '#8a5a34', glasses: true },
  { costume: { kind: 'suit', jacket: '#6a5a4a', tie: '#2f8a4c' }, hair: 'short', hairColor: '#4a3020' },
  { costume: { kind: 'suit', jacket: '#4a4458', tie: '#e07a3a' }, hair: 'side', hairColor: '#5b3a26', glasses: true },
];
const CROUPIER = { costume: { kind: 'suit', jacket: '#1f1c26', tie: '#c8262c', shirt: '#f6f2e6' }, hair: 'side', hairColor: '#2b2420' };
const MANAGER = { costume: { kind: 'suit', jacket: '#2a2846', tie: '#e0b040', shirt: '#f6f2e6' }, hair: 'side', hairColor: '#9a9aa2', moustache: true, glasses: true };
const PORTER = [{ costume: { kind: 'overalls', denim: '#4a5f8a' }, hat: 'cap', hatOpt: { color: '#3a3a4a' }, hairColor: '#3a2a20', moustache: true }, { costume: { kind: 'overalls', denim: '#6a4a3a', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#5a3a2a' }, hairColor: '#7a4a2a' }];
const MAKER = { costume: { kind: 'labcoat' }, hair: 'side', hairColor: '#8a8a90', glasses: true };

// ---- dressing helpers ----
function settee(w = 1.8, color = '#8e1c2a') {
  const vel = new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, sheen: 1, sheenColor: '#ff8a90' });
  const g = G(M(rbox(w, 0.22, 0.7, 0.08), vel, { at: [0, 0.46, 0] }), M(rbox(w, 0.62, 0.18, 0.08), vel, { at: [0, 0.82, -0.28] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.16, 0.4, 0.7, 0.06), vel, { at: [s * (w / 2 - 0.05), 0.62, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(lathe([[0.04, 0], [0.03, 0.2], [0.05, 0.35]], 10), gold(0.25), { at: [x * (w / 2 - 0.1), 0, z * 0.28] }));
  return g;
}
function sideTable(seed = 1) {
  const g = G(M(cyl(0.38, 0.04, 28), new THREE.MeshPhysicalMaterial({ color: '#efe6d4', roughness: 0.15, clearcoat: 1 }), { at: [0, 0.76, 0] }), M(lathe([[0.2, 0], [0.04, 0.1], [0.03, 0.6], [0.08, 0.74]], 16), gold(0.2)));
  const r = rng(seed);
  for (let i = 0; i < 3; i++) {
    const a = r() * 6, gl = G(M(lathe([[0.03, 0], [0.004, 0.012], [0.004, 0.1], [0.025, 0.13], [0.03, 0.2]], 14), glass('#f2ecd8', 0.4)), M(cyl(0.024, 0.05, 12), matte('#e8c86a', 0.3), { at: [0, 0.16, 0], cast: false }));
    gl.position.set(Math.cos(a) * 0.18, 0.78, Math.sin(a) * 0.18);
    g.add(gl);
  }
  g.add(M(lathe([[0.1, 0], [0.11, 0.02], [0.08, 0.03], [0, 0.03]], 18), brass(0.2), { at: [-0.12, 0.78, 0.1] })); // ashtray
  return g;
}
function mirror(w = 1.6, h = 3.2) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(w / 2, h - w / 2); shape.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); shape.lineTo(-w / 2, 0);
  g.add(M(new THREE.ShapeGeometry(shape, 24), metal('#c9d2da', 0.06), { cast: false }));
  const fr = new THREE.Shape();
  const o = 0.14;
  fr.moveTo(-w / 2 - o, -o); fr.lineTo(w / 2 + o, -o); fr.lineTo(w / 2 + o, h - w / 2); fr.absarc(0, h - w / 2, w / 2 + o, 0, Math.PI, false); fr.lineTo(-w / 2 - o, -o);
  fr.holes.push(shape);
  g.add(M(new THREE.ExtrudeGeometry(fr, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 24 }), gold(0.22), { at: [0, 0, -0.04] }));
  return g;
}
function sconce() {
  return G(M(rbox(0.12, 0.3, 0.06, 0.02), gold(0.2)), M(pipe([[0, 0, 0.03], [0, 0.05, 0.2], [0, 0.18, 0.24]], 0.012, 6, 10), gold(0.2)), M(new THREE.SphereGeometry(0.075, 14, 10), glow('#ffe2a8', 2.2), { at: [0, 0.27, 0.24], cast: false }));
}
function cashier() {
  const g = new THREE.Group(), wd = F.wood('#5a2a1a', 441, 0.3, 0.9);
  g.add(M(rbox(2.6, 1.1, 0.8, 0.03), wd, { at: [0, 0.55, 0] }), M(rbox(2.7, 0.06, 0.9, 0.02), new THREE.MeshPhysicalMaterial({ color: '#e9dcc4', roughness: 0.2, clearcoat: 1 }), { at: [0, 1.13, 0] }));
  g.add(scatter(cyl(0.012, 1.0, 6), brass(0.2), 26, (i, d) => d.position.set(-1.25 + i * 0.1, 1.66, 0.25)));
  g.add(M(rbox(2.6, 0.06, 0.06, 0.01), brass(0.2), { at: [0, 2.17, 0.25] }), M(rbox(2.6, 0.06, 0.06, 0.01), brass(0.2), { at: [0, 1.18, 0.25] }));
  g.add(M(new THREE.PlaneGeometry(1.2, 0.36), mapped(signTex(['CAISSE'], { w: 512, h: 160, bg: '#16213f', fg: '#f2c54e', border: '#f2c54e' }), 0.5), { at: [0, 2.45, 0.28], cast: false }));
  for (let i = 0; i < 4; i++) { const s = chipStack(8 + i * 3, ['#c8262c', '#f0c03a', '#2b5fae', '#efe6d6'][i], 70 + i); s.position.set(-0.6 + i * 0.4, 1.16, 0.1); g.add(s); }
  return g;
}

export function buildCasino() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

  // ================= the hall =================
  const fl = F.parquetTex('#a2683a', 7).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping;
  fl.repeat.set((X1 - X0) / 1.6, 16 / 1.6);
  fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 16), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.1 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.5], cast: false }));
  // the runner along the aisle, and a rug under every table
  const runT = canvasTex(1024, 128, (c, w, h) => {
    c.fillStyle = '#8e1c2a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d9a640'; c.fillRect(0, 0, w, 12); c.fillRect(0, h - 12, w, 12);
    for (let x = 30; x < w; x += 90) { c.beginPath(); c.moveTo(x, h / 2); c.lineTo(x + 24, h / 2 - 28); c.lineTo(x + 48, h / 2); c.lineTo(x + 24, h / 2 + 28); c.closePath(); c.fill(); }
  }, { repeat: [6, 1] });
  g.add(M(new THREE.PlaneGeometry(24, 1.5), mapped(runT, 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, 2.3], cast: false }));
  TX.forEach((x, i) => g.add(at(F.rug(3.3, 2.7, { seed: 10 + i, field: '#2a4a7a', border: '#7c1424', cream: '#e0c48a' }), x, 0, -0.3, 0)));
  // walls: dark wood wainscot, cream plaster, gilt rails and pilasters
  const plaster = matte('#e2cfaa', 0.9), panel = F.wood('#5a2a1a', 450, 0.4, 0.6);
  g.add(box(X0, X1, 0, 7, ZB - 0.3, ZB, plaster), box(X0 - 0.3, X0, 0, 7, ZB, 9, plaster), box(X1, X1 + 0.3, 0, 7, ZB, 9, plaster));
  g.add(box(X0, X1, 0, 1.2, ZB, ZB + 0.06, panel), box(X0, X0 + 0.06, 0, 1.2, ZB, 9, panel), box(X1 - 0.06, X1, 0, 1.2, ZB, 9, panel));
  for (const y of [1.2, 6.2]) g.add(box(X0, X1, y - 0.04, y + 0.04, ZB, ZB + 0.12, gold(0.3)), box(X0, X0 + 0.12, y - 0.04, y + 0.04, ZB, 9, gold(0.3)), box(X1 - 0.12, X1, y - 0.04, y + 0.04, ZB, 9, gold(0.3)));
  g.add(scatter(rbox(0.5, 0.75, 0.02, 0.01), F.wood('#6a3420', 451, 0.45, 0.5), 40, (i, d) => d.position.set(X0 + 0.4 + i * 0.65, 0.6, ZB + 0.075), { cast: false }));
  const lights = [];
  for (const x of [-11.4, -7.6, -3.8, 0, 3.8, 7.6, 11.4]) {
    const mr = mirror(1.5, 3.4);
    mr.position.set(x, 1.45, ZB + 0.05);
    g.add(mr);
    for (const s of [-1, 1]) {
      const cu = curtain(0.9, 5.2, '#8e1c2a');
      cu.position.set(x + s * 1.2, 0, ZB + 0.28);
      g.add(cu);
    }
  }
  for (const x of [-13, -9.5, -5.7, -1.9, 1.9, 5.7, 9.5, 13]) {
    if (Math.abs(x) < 13) g.add(box(x - 0.24, x + 0.24, 1.2, 6.2, ZB, ZB + 0.16, matte('#efe0c2', 0.8)), box(x - 0.28, x + 0.28, 5.9, 6.2, ZB, ZB + 0.2, gold(0.25)));
    if (Math.abs(x) < 13) { const s = sconce(); s.position.set(x, 2.6, ZB + 0.18); g.add(s); lights.push([x, 2.9, ZB + 0.5, 1.2]); }
  }
  const sign = M(new THREE.PlaneGeometry(4.2, 0.7), mapped(signTex(['CASINO DE MONTE-CARLO'], { w: 1536, h: 256, bg: '#16213f', fg: '#f2c54e', border: '#f2c54e' }), 0.4), { at: [-3.8, 5.45, ZB + 0.2], cast: false });
  g.add(sign, M(rbox(4.4, 0.85, 0.06, 0.02), gold(0.22), { at: [-3.8, 5.45, ZB + 0.16] }));
  // side walls: tall windows with curtains (left) and paintings (right)
  for (const z of [-3.5, 0.5, 4.5]) {
    g.add(M(new THREE.PlaneGeometry(1.8, 3.6), glow('#cfe0f2', 0.9), { at: [X0 + 0.02, 3.2, z], rot: [0, Math.PI / 2, 0], cast: false }));
    g.add(box(X0, X0 + 0.1, 1.35, 1.45, z - 1.0, z + 1.0, gold(0.25)), box(X0, X0 + 0.1, 4.95, 5.05, z - 1.0, z + 1.0, gold(0.25)));
    for (const s of [-1, 1]) { const cu = curtain(0.8, 5.0, '#7a1624'); cu.rotation.y = Math.PI / 2; cu.position.set(X0 + 0.25, 0, z + s * 1.15); g.add(cu); }
    const art = F.framed(1.6, 1.1, (c, w, h) => { const gg = c.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, '#7fa6c8'); gg.addColorStop(0.6, '#f0d6a0'); c.fillStyle = gg; c.fillRect(0, 0, w, h); c.fillStyle = '#4f7a6a'; c.beginPath(); c.moveTo(0, h * 0.7); c.quadraticCurveTo(w * 0.4, h * 0.4, w, h * 0.65); c.lineTo(w, h); c.lineTo(0, h); c.fill(); c.fillStyle = '#2f5a8a'; c.fillRect(0, h * 0.82, w, h * 0.18); }, { gilt: true, seed: Math.round(z + 9) });
    art.position.set(X1, 3.0, z); art.rotation.y = -Math.PI / 2; g.add(art);
  }
  // columns between the tables, behind them; palms, settees, the cashier
  for (const x of [-11.4, -7.6, -3.8, 0, 3.8, 7.6, 11.4]) g.add(at(column(6.6, 0.26), x, 0, -4.2));
  for (const x of [-9.5, -1.9, 1.9]) g.add(at(settee(1.9), x, 0, ZB + 0.7));
  for (const [x, z, s] of [[-12.0, -2.6, 1], [12.2, -2.4, 2], [-5.7, -5.4, 3], [-11.8, 4.0, 7]]) g.add(at(palm(2.0 + (s % 3) * 0.3, s), x, 0, z, s));
  const cs = cashier();
  cs.position.set(10.9, 0, ZB + 0.6);
  g.add(cs);
  for (const [x, z, s] of [[-7.6, 3.0, 1], [11.8, 3.2, 2], [-11.6, 1.6, 3]]) g.add(at(sideTable(s), x, 0, z));
  for (const x of [8.6, 10.2, 11.8, 13]) g.add(at(stanchion(), x - 0.05, 0, -4.6));
  g.add(rope([8.55, 0.92, -4.6], [10.15, 0.92, -4.6]), rope([10.15, 0.92, -4.6], [11.75, 0.92, -4.6]));
  g.add(at(F.wallClock(0.35), 7.6, 5.0, -4.0 + 0.27));
  g.add(at(F.coatStand(), -12.3, 0, -5.4, 0.4));
  // dropped things on the floor: a few chips and cards
  const fr = rng(31);
  g.add(scatter(new THREE.CylinderGeometry(CHIP.r, CHIP.r, CHIP.h, 14), paint('#c8262c', { roughness: 0.3 }), 26, (i, d) => { d.position.set(-11 + fr() * 23, CHIP.h / 2, -2 + fr() * 6); d.rotation.set(0, fr() * 6, 0); }, { cast: false }));
  g.add(scatter(new THREE.PlaneGeometry(0.06, 0.09).rotateX(-Math.PI / 2), matte('#f4efe2', 0.6), 14, (i, d) => { d.position.set(-11 + fr() * 23, 0.003 + i * 0.0002, -1.5 + fr() * 5); d.rotation.y = fr() * 6; }, { cast: false }));

  // ================= tables, wheels, chandeliers =================
  const wells = TX.map((x, i) => { const tb = makeTable({ n: i + 1 }); tb.g.position.set(x, 0, 0); g.add(tb.g); return [x + tb.wheelAt[0], tb.wheelAt[1], tb.wheelAt[2]]; });
  for (const [i, x] of TX.entries()) {
    const ch = chandelier({ drop: 3.6, r: 0.75, seed: i + 1 });
    ch.position.set(x + 0.3, 3.5, -0.1);
    g.add(ch);
    lights.push([x + 0.3, 3.2, -0.1, 3.2]);
  }
  for (const [x, y, z, i] of lights) { const L = new THREE.PointLight('#ffd49a', i, 8, 2); L.position.set(x, y, z); g.add(L); }
  // the spins of every wheel (the ball runs from t0 and lands on `land`)
  const P = (n) => pocketOf(n);
  const wheels = {
    1: makeWheel({ seed: 1, spins: [{ t0: 10.87, land: 14.18, pocket: P(11) }], phase: 0.4 }),
    2: makeWheel({ seed: 2, spins: [{ t0: 11.67, land: 14.88, pocket: P(30) }], phase: 1.7 }),
    3: makeWheel({ seed: 3, spins: [{ t0: 12.88, land: 15.98, pocket: P(2) }], phase: 2.5 }),
    4: makeWheel({ seed: 4, spins: [{ t0: 13.18, land: 16.68, pocket: P(25) }], phase: 3.1 }),
    // wheel 5 goes to table 6 in the night and takes Jagger's losing spin there
    5: makeWheel({ seed: 5, spins: [{ t0: -0.75, land: 2.66, pocket: P(33) }, { t0: 14.58, land: 17.89, pocket: P(8) }, { t0: 34.27, land: W.lost - 0.02, pocket: P(4) }], phase: 0.9 }),
    // wheel 6 is Jagger's, with the scratch: the hook's number, his first wins, then the win at table 5
    6: makeWheel({ seed: 6, scratch: true, spins: [{ t0: -1.4, land: W.number - 0.06, pocket: P(17) }, { t0: 12.27, land: 15.68, pocket: P(19) }, { t0: 24.35, land: W.won - 0.02, pocket: P(19) }, { t0: 40.58, land: W.winning - 0.02, pocket: P(7) }], phase: 2.2 }),
  };
  for (const w of Object.values(wheels)) g.add(w.g);
  const home = (k) => V(...wells[k - 1]);

  // ================= the people =================
  // clerks (A and C), each at his table with a notebook and a pencil
  const notes = [];
  for (const k of [1, 2, 3, 4, 5, 6]) g.add(at(F.sideChair({ pad: '#8e1c2a' }), SEAT(k)[0], 0, SEAT(k)[2] - 0.06));
  const clerks = CLERKS.map((look, i) => {
    const k = i + 1, c = add('clerk' + k, look, { at: SEAT(k), yaw: 0, face: 'calm' });
    c.at(-10).sit({ seat: 0.52 });
    const nb = notebook(i + 1);
    nb.position.set(...NOTE(k));
    nb.rotation.y = 0.12 - i * 0.05;
    g.add(nb);
    notes.push(nb);
    const pc = pencil();
    g.add(pc);
    cast.attach(pc, -10, c.actor.sockets.handR, { pos: [0, 0.03, 0], rot: [1.2, 0, 0] });
    const wr = [NOTE(k)[0] - 0.02, NOTE(k)[1] + 0.03, NOTE(k)[2] + 0.02];
    // they write after each landing, and look up at the wheel in between
    c.at(-1).lookAt(home(k).clone().setY(0.9).toArray(), { dur: 1.5 });
    c.at(W.number - 1.25 + i * 0.13).write(wr, { dur: 2.4 + (i % 3) * 0.3 });
    c.at(11.47 + i * 0.5).lookAt(home(k).clone().setY(0.9).toArray(), { dur: 1.2 });
    c.at(12.88 + i * 0.45).write(wr, { dur: 6.5 - i * 0.3 });
    return c;
  });
  // croupiers behind their wheels
  const crou = TX.map((x, i) => add('croup' + (i + 1), CROUPIER, { at: CROUP(i + 1), yaw: 0, face: 'deadpan' }));
  // they give the turret a spin just before each ball is thrown
  for (const k of [1, 2, 3, 4, 5, 6]) for (const s of wheels[k].spins) {
    const kk = k === 5 && s.t0 > 30 ? 6 : k === 6 && s.t0 > 38 ? 5 : k; // after the swap the wheels stand at each other's tables
    if (s.t0 < 0) continue;
    crou[kk - 1].at(s.t0 - 0.45).reach(() => home(kk).clone().add(V(0.12, 0.38, 0.1)).toArray(), { hand: 'R', hold: 0.45 });
  }
  // Jagger
  const jag = add('jagger', JAGGER, { at: [7.0, 0, -1.7], yaw: 0.45, face: 'calm' });
  // the manager
  const man = add('manager', MANAGER, { at: [7.6, 0, -2.4], yaw: 0.35, face: 'smug' });
  // porters (G) and the wheel maker (J)
  const por = PORTER.map((look, i) => add('porter' + i, look, { at: i ? [6.9, 0, 0.95] : [9.6, 0, 1.65], yaw: i ? Math.PI / 2 : -2.2, face: 'stern' }));
  const maker = add('maker', MAKER, { at: [wheelX(5) + 0.72, 0, -0.5], yaw: -1.0, face: 'think' });

  // ---- A: the hook (CUT.s1 to s2) ----
  jag.at(W.paid).lookAt(NOTE(6), { dur: 1.2 }).after(1.3).point(NOTE(6), { hand: 'L', hold: 1.2 }).face('smug');
  jag.at(-1).handsOnHips({ dur: CUT.s2 + 1 });

  // ---- C: along the tables to the manager (CUT.s3 to s4) ----
  man.at(CUT.s3 - 0.01).stand({ at: [6.9, 0, 1.1], yaw: -Math.PI / 2 });
  man.at(CUT.s3).lookAt(clerks[4], { dur: 2.2 });
  man.at(W.manager - 0.1).lookAt([2.5, 1.7, 1.8], { dur: 1.2 }).face('smug');
  man.at(W.smiled - 0.15).face('happy');
  man.at(W.notebook - 0.25).point(NOTE(5), { hand: 'R', hold: 1.3 }).lookAt(NOTE(5), { dur: 1.2 });
  man.at(W.notebook - 0.2).says(1.4);
  man.at(W.scribble - 0.45).lookAt([2.5, 1.7, 1.8], { dur: 1.2 }).wave({ hand: 'L', dur: 0.9, high: 0.4 }).after(0.15).laugh(1.0);
  man.at(W.scribble - 0.45).says(1.0);

  // ---- F: Jagger bets and wins (CUT.s5 to s6) ----
  const BET_T = [W.bet - 0.3, W.bet - 0.05, W.bet + 0.22];
  jag.at(CUT.s5 - 0.01).sit({ seat: 0.52, at: SEAT(6), yaw: 0 });
  jag.at(CUT.s5).lookAt(home(6).clone().setY(0.9).toArray(), { dur: 0.6 }).face('calm');
  BET_T.forEach((tt, i) => jag.at(tt - 0.3).tap(cell(6, BIAS[i]).map((v, j) => (j === 1 ? v + 0.03 : v)), [tt], { hand: i === 2 ? 'L' : 'R', after: 0.15 }));
  jag.at(W.won - 0.1).lookAt(home(6).clone().setY(0.8).toArray(), { dur: 0.6 }).face('happy');
  jag.at(W.again).lookAt([8.6, 1.5, 2.6], { dur: 1.6 }).face('smug');
  jag.at(W.day + 0.2).nod(2);
  jag.at(W.fortune - 0.3).lookAt(home(6).clone().setY(0.8).toArray(), { dur: 1.5 });
  man.at(CUT.s5 - 0.01).stand({ at: [11.3, 0, -1.55], yaw: -0.4 });
  man.at(CUT.s5).lookAt(jag, { dur: 3 }).face('happy');
  man.at(W.stopped - 0.2).lookAt([10.4, 1.7, 3.0], { dur: 1.2 }).face('stern').handsOnHips();
  // croupier 6 pays out twice with the rake
  const PAY = [W.won + 0.2, W.again + 0.05]; // a pile slides over from the bank, 0.45 s each
  PAY.forEach((tt) => crou[5].at(tt - 0.15).reach(() => payAt(Math.min(tt + 0.45, Math.max(tt, cur.t))).toArray(), { hand: 'R', hold: 0.7 }));
  // ---- G: the swap at night (CUT.s6 to s7) ----
  por[0].at(SWAP0 - 0.01).stand({ at: [10.0, 0, 2.0], yaw: -1.82 });
  const A0 = por[0].at(SWAP0).walkTo([wheelX(5) + 0.55, 0, 1.25], { speed: 1.9 }).then.t;
  por[1].at(SWAP0 - 0.01).stand({ at: [7.3, 0, -1.75], yaw: Math.PI / 2 });
  const A1 = por[1].at(SWAP0).walkTo([9.6, 0, -1.75], { speed: 2.0 }).then.walkTo([wheelX(6) - 0.1, 0, -1.05], { speed: 2.0 }).then.t;
  const SWAP1 = Math.max(A0, A1);
  por[0].at(SWAP0).face('stern'); por[1].at(SWAP0).face('worried');
  // ---- H: next morning (CUT.s7 to s8) ----
  jag.at(CUT.s7 - 0.01).stand({ at: [10.45, 0, -1.6], yaw: -0.6 });
  jag.at(CUT.s7).walkTo([SEAT(6)[0], 0, SEAT(6)[2]], { speed: 1.3, yaw: 0 }).then.sit({ seat: 0.52 });
  jag.at(CUT.s7).face('happy').lookAt(home(6).clone().setY(0.9).toArray(), { dur: 1.6 });
  const LBET_T = [W.sat + 0.35, W.sat + 0.62];
  LBET_T.forEach((tt, i) => jag.at(tt - 0.28).tap(cell(6, BIAS[i]).map((v, j) => (j === 1 ? v + 0.03 : v)), [tt], { hand: 'R', after: 0.12 }));
  const RAKE_T = [W.lost + 0.1, W.lost2 + 0.05]; // each bet is raked away over 0.4 s
  jag.at(W.lost).gasp(0.6);
  jag.at(W.lost2).face('sad');
  jag.at(W.remembered - 0.5).lookAt(() => home(6).clone().add(V(0.13, 0.2, 0.48)).toArray(), { dur: 1.9 }).face('think');
  jag.at(W.scratch + 0.1).shakeHead(2);
  const toTable5 = [wheelX(5) + 0.78, 0, -0.72];
  const T_AT5 = jag.at(W.walked - 0.42).walkTo([8.0, 0, -0.78], { speed: 1.7 }).then.walkTo(toTable5, { speed: 1.7, yaw: -0.1 }).then.t;
  jag.at(W.walked - 0.4).face('stern');
  jag.at(T_AT5 - 0.25).lookAt(() => home(5).clone().add(V(0.13, 0.2, 0.48)).toArray(), { dur: 1.0 }).point(() => home(5).clone().add(V(0.13, 0.22, 0.48)).toArray(), { hand: 'L', hold: 0.75 }).face('wide');
  jag.at(T_AT5 + 0.2).turnTo(-0.55, { dur: 0.4 });
  jag.at(W.started - 0.1).lookAt(home(5).clone().setY(0.85).toArray(), { dur: 1.0 }).face('smug');
  jag.at(W.winning + 0.35).cheer(1.1);
  // the croupiers rake his bets away at 6, and pay him at 5
  RAKE_T.forEach((tt, i) => crou[5].at(tt - 0.2).reach(() => betH(i, Math.max(tt, Math.min(cur.t, tt + 0.4))).clone().add(V(0, 0.05, -0.05)).toArray(), { hand: 'R', hold: 0.75 }));
  crou[4].at(W.winning + 0.15).reach(() => pay5At(cur.t).toArray(), { hand: 'R', hold: 0.7 });
  crou[5].at(W.lost2 + 0.5).face('smug');
  crou[4].at(CUT.s7 - 0.01).stand({ at: [wheelX(5) - 0.62, 0, -1.0], yaw: 0.25 });
  // ---- J: the wheel maker (CUT.s9 to end) ----
  maker.at(CUT.s9).lookAt(() => home(5).clone().setY(0.9).toArray(), { dur: 2 });
  for (const s of ['L', 'R']) maker.at(T_LIFT - 0.3).reach(() => rotorGrip(cur.t, s).toArray(), { hand: s, hold: W.night - T_LIFT + 0.6 });
  maker.at(W.never - 0.2).lookAt(jag, { dur: 1.2 }).after(0.2).face('stern');
  jag.at(CUT.s9 - 0.01).stand({ at: [3.6, 0, 1.2], yaw: Math.PI / 2 });
  jag.at(W.never - 1.45).walkTo([5.65, 0, 1.0], { speed: 1.3, yaw: 0.3 });
  jag.at(W.never + 0.3).turnTo(0.1, { dur: 0.4 });
  jag.at(W.never - 0.1).lookAt([5.6, 1.6, 4.6], { dur: 1.2 }).face('smug');
  jag.at(W.beat - 0.3).lookAt([7.8, 1.45, 1.3], { dur: 1.2 }).after(0.4).nod(1); // a profile glance toward the wheel, never the back of his head

  // a cursor clock the reach targets above read (they are functions of the role's own time)
  const cur = { t: 0 };

  // ================= chips =================
  // F: Jagger's own pile grows; three bets on the felt; two payouts slide over from the bank
  const piles = [0, 1, 2].map((i) => { const s = liveStack(16, ['#f0c03a', '#c8262c', '#2b5fae'][i], 90 + i); s.position.set(SEAT(6)[0] - 0.1 + i * 0.08, H + 0.004, -0.4 + (i % 2) * 0.05); g.add(s); return s; });
  const pileCount = (t) => 6 + (t > PAY[0] + 0.45 ? 10 : 0) + (t > PAY[1] + 0.45 ? 10 : 0) + Math.round(16 * seg(t, W.day, W.fortune));
  const bets = BIAS.map((n, i) => { const s = chipStack(4, ['#c8262c', '#2b5fae', '#f0c03a'][i], 100 + i); g.add(s); return s; });
  const bank = V(wheelX(6) - 0.55, H + 0.004, -0.42), mine = V(SEAT(6)[0] + 0.12, H + 0.004, -0.38);
  const pays = PAY.map((tt, i) => { const s = chipStack(10, '#f0c03a', 110 + i); g.add(s); return s; });
  function payAt(tt) {
    const i = tt < PAY[1] - 0.2 ? 0 : 1, k = ease(seg(tt, PAY[i], PAY[i] + 0.45));
    return bank.clone().lerp(mine, k).add(V(0, 0.05, 0.02));
  }
  // H: two losing bets raked to the croupier at table 6; a winning pile pushed to him at table 5
  const lbets = [0, 1].map((i) => { const s = chipStack(6, ['#c8262c', '#2b5fae'][i], 120 + i); g.add(s); return s; });
  const rakeTo = V(wheelX(6) - 0.5, H + 0.004, -0.45);
  function betH(i, tt) { return V(...cell(6, BIAS[i])).lerp(rakeTo, ease(seg(tt, RAKE_T[i], RAKE_T[i] + 0.4))); }
  const win5 = chipStack(12, '#f0c03a', 130), win5b = chipStack(9, '#c8262c', 131);
  g.add(win5, win5b);
  const bank5 = V(wheelX(5) - 0.55, H + 0.004, -0.6), mine5 = V(wheelX(5) + 0.42, H + 0.004, -0.58);
  const pay5At = (tt) => bank5.clone().lerp(mine5, ease(seg(tt, W.winning + 0.35, W.winning + 0.85))).add(V(0, 0.05, 0.02));
  // the porters' wheels: carried at chest height in front of them
  const _f = V(0, 0, 0);
  function carried(role, t) {
    const r = role.rootAt(t);
    return V(r.x + Math.sin(r.yaw) * 0.55, 0.92, r.z + Math.cos(r.yaw) * 0.55);
  }
  function wheelPos(k, t) {
    // k = 6 goes to table 5 with porter 0; k = 5 goes to table 6 with porter 1
    const from = home(k === 6 ? 6 : 5), to = home(k === 6 ? 5 : 6), who = por[k === 6 ? 0 : 1];
    if (t < SWAP0) return from;
    if (t >= SWAP1 + DOWN) return to;
    if (t < SWAP1) return carried(who, t);
    return carried(who, SWAP1).lerp(to, ease(seg(t, SWAP1, SWAP1 + DOWN)));
  }
  // where the porters hold their wheel: either side of it
  for (const [i, k] of [[0, 6], [1, 5]]) for (const s of ['L', 'R']) {
    por[i].at(SWAP0 - 0.02).reach(() => {
      const r = por[i].rootAt(cur.t), c = wheelPos(k, cur.t), sg = s === 'L' ? 1 : -1;
      return [c.x + Math.cos(r.yaw) * 0.47 * sg, c.y + 0.12, c.z - Math.sin(r.yaw) * 0.47 * sg];
    }, { hand: s, in: 0.01, hold: SWAP1 + DOWN - SWAP0 + 0.1 });
  }
  // J: the wheel maker lifts the scratched wheel's rotor by its turret and turns it to a new place
  const lift = (t) => 0.22 * ease(seg(t, T_LIFT, T_LIFT + 0.6)) * (1 - ease(seg(t, W.night + 0.3, W.night + 0.8)));
  const turn = (t) => 1.6 * ease(seg(t, T_TURN, T_TURN + 1.0));
  function rotorGrip(t, s) { const c = home(5); return V(c.x + 0.13, c.y + 0.3 + lift(t), c.z + (s === 'L' ? 0.15 : -0.15)); }

  // ================= effects =================
  const cigar = smoke({ at: [11.7, 0.82, 3.3], rate: 4, life: 4.5, rise: 0.35, drift: [0.06, -0.02], size: [0.06, 0.5], color: ['#e8e2e6', '#c9c2ce'], opacity: 0.32, soft: true, seed: 3 });
  const cigar2 = smoke({ at: [-7.72, 0.82, 3.1], rate: 4, life: 4.5, rise: 0.35, drift: [0.05, 0.02], size: [0.06, 0.5], color: ['#e8e2e6', '#c9c2ce'], opacity: 0.32, soft: true, seed: 5 });
  g.add(cigar.g, cigar2.g);
  const stars = glint([
    { at: () => home(6).clone().add(V(0.05, 0.37, 0)).toArray(), size: 0.22, t0: 0.65, every: 3.1 },
    { at: () => home(6).clone().add(V(0.1, 0.36, 0.05)).toArray(), size: 0.25, t0: W.won + 0.05 },
    { at: () => home(5).clone().add(V(0.13, 0.2, 0.49)).toArray(), size: 0.3, t0: W.scratch2 - 0.05 },
    { at: () => home(5).clone().add(V(0.05, 0.4, 0)).toArray(), size: 0.28, t0: W.machine2 - 0.3 },
    { at: () => home(1).clone().add(V(0.05, 0.37, 0)).toArray(), size: 0.3, t0: 11.27 },
    { at: () => home(4).clone().add(V(0.05, 0.37, 0)).toArray(), size: 0.3, t0: 15.18 },
  ]);
  g.add(stars.g);

  // ================= shots =================
  const S1 = sunAt(CASINO, 20, 50), S2 = sunAt(CASINO, 35, 46), SN = sunAt(HALL_NIGHT, -30, 44), SE = sunAt(EVENING, 30, 40);
  const w6 = home(6), w5 = home(5);
  // a flight written as aim points and camera points, then pulled back from each aim by k (the people are big toys:
  // 35 to 50% of frame height wants the camera 5 to 7 m away); focus follows the distance
  const fly = (o, k) => {
    const pos = o.pos.map((p, i) => o.look[i].map((l, j) => l + (p[j] - l) * (k[i] ?? 1)));
    return { ...o, pos, focus: pos.map((p, i) => Math.hypot(p[0] - o.look[i][0], p[1] - o.look[i][1], p[2] - o.look[i][2]) * (o.fk ?? 1)) };
  };
  // Camera plans (ricks-camera: pushes along the lens, subjects staged in depth, no cut inside a visit).
  // 1 hook: the camera sits on the line clerk 6 -> wheel 6 (the wheel in front, the clerk behind, Jagger behind him) and pushes in.
  // 3 tables: it pushes along the row from the left end, so the six tables and clerks stand one behind another, to the manager.
  // 5 wins: from in front of table 6, in over the felt to the piles; the manager stands behind the croupier.
  // 6 night: a slow push on the porters. 7 morning: along the row from the left (table 6 behind table 5); the one deliberate
  //   sideways move is the follow of Jagger's walk to table 5 (W.walked to W.scratch2, 1.1 s). 9 later: in from the front.
  const NB6 = NOTE(6), DL = [0.79, 0.28, 0.54];
  const onLine = (D) => [NB6[0] + D * DL[0], NB6[1] + D * DL[1] + 0.05, NB6[2] + D * DL[2]];
  const shots = [
    { name: 'casino: the ball lands, the clerk writes it down', from: CUT.s1, to: CUT.s2, in: 'cut', mood: S1, shadow: 10, pace: 'push',
      T: [CUT.s1, W.number - 0.06, W.landed - 0.15, CUT.s2],
      pos: [onLine(5.3), onLine(4.9), onLine(4.6), onLine(4.2)],
      look: [[9.65, 0.9, -0.3], [9.65, 0.9, -0.3], [9.6, 0.92, -0.35], [9.5, 0.98, -0.45]],
      fov: [32, 32, 32, 32], focus: [5.3, 4.9, 4.6, 4.2], K: [30, 34, 44, 50], band: 0.05 },
    { name: 'casino: six tables, a clerk at each, the manager smiles', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: S2, shadow: 18, pace: 'push',
      T: [CUT.s3, W.sixTables + 0.1, W.days + 0.1, W.result, W.smiled - 0.1, W.chance, CUT.s4],
      pos: [[-12.2, 3.4, 3.4], [-11.6, 2.9, 3.0], [-9.4, 2.2, 2.5], [-5.2, 2.0, 2.2], [-1.6, 1.9, 1.9], [1.2, 1.85, 1.7], [1.8, 1.85, 1.65]],
      look: [[0.0, 1.0, -0.8], [1.0, 1.0, -0.8], [3.4, 1.0, -0.6], [5.2, 1.15, -0.4], [6.1, 1.3, 0.3], [6.8, 1.4, 1.0], [6.9, 1.4, 1.1]],
      fov: [40, 40, 36, 34, 32, 28, 28], focus: [14, 13, 11, 9, 7.2, 5.4, 5.2], K: [60, 60, 55, 50, 50, 50, 50], band: 0.04 },
    { name: 'casino: he bets, he wins, the manager stops smiling', from: CUT.s5, to: CUT.s6, in: 'cut', mood: S1, shadow: 12, pace: 'push',
      T: [CUT.s5, W.bet + 0.1, W.won + 0.1, W.day + 0.1, W.fortune, W.stopped, CUT.s6],
      pos: [[9.0, 2.0, 5.9], [9.2, 2.0, 5.2], [9.5, 2.0, 4.6], [9.7, 2.0, 4.3], [10.2, 2.0, 4.5], [10.4, 2.0, 4.8], [10.5, 2.0, 5.0]],
      look: [[9.4, 1.25, -0.6], [9.4, 1.2, -0.5], [9.5, 1.15, -0.4], [9.6, 1.15, -0.4], [9.9, 1.2, -0.7], [10.3, 1.3, -1.2], [10.5, 1.35, -1.4]],
      fov: [38, 37, 36, 36, 38, 40, 40], focus: [6.7, 6.0, 5.3, 5.0, 5.3, 6.6, 6.9], K: [44, 44, 40, 44, 50, 50, 50], band: 0.05 },
    { name: 'casino at night: the wheels are swapped', from: CUT.s6, to: CUT.s7, in: 'whip', dir: -1, mood: SN, shadow: 14, pace: 'push',
      T: [CUT.s6, W.swapped, CUT.s7],
      pos: [[3.6, 2.4, 5.8], [3.4, 2.35, 5.5], [3.2, 2.3, 5.2]], look: [[8.6, 1.1, 0.6], [8.5, 1.05, 0.7], [8.4, 1.05, 0.8]],
      fov: [40, 38, 36], focus: [6.6, 6.2, 5.9], K: 50, band: 0.05 },
    { name: 'casino next morning: lost, no scratch, he finds his wheel', from: CUT.s7, to: CUT.s8, in: 'flash', mood: S1, shadow: 12, pace: 'push',
      T: [CUT.s7, W.sat, W.lost, W.remembered, W.scratch + 0.05, W.walked + 0.1, W.scratch2 + 0.1, W.started - 0.3, W.winning + 0.3, CUT.s8],
      pos: [[2.0, 1.9, 2.4], [2.4, 1.9, 2.3], [2.8, 1.9, 2.2], [3.8, 1.8, 2.1], [4.2, 1.7, 2.1], [3.4, 1.8, 2.3], [2.7, 1.8, 2.2], [2.8, 1.8, 2.3], [3.0, 1.8, 2.4], [3.1, 1.8, 2.4]],
      look: [[8.8, 1.2, -0.6], [8.8, 1.1, -0.5], [8.8, 1.0, -0.4], [9.6, 0.95, -0.1], [10.0, 0.9, 0.2], [8.6, 1.2, -0.5], [7.3, 1.1, -0.2], [6.9, 1.1, -0.3], [6.8, 1.2, -0.4], [6.8, 1.2, -0.4]],
      fov: [40, 38, 36, 31, 27, 36, 34, 34, 34, 34], focus: [7.5, 7.0, 6.6, 6.6, 6.0, 5.4, 5.1, 4.9, 4.8, 4.7], K: [60, 60, 56, 50, 40, 50, 46, 46, 46, 46], band: 0.05 },
    { name: 'casino, later: the rotor lifted, rearranged; he leaves', from: CUT.s9, to: CUT.end, in: 'whip', dir: 1, mood: SE, shadow: 12, pace: 'push',
      T: [CUT.s9, W.rebuilt + 0.1, W.rearranged + 0.1, W.never, W.beat, CUT.end],
      pos: [[3.4, 2.5, 7.2], [3.9, 2.4, 6.8], [4.4, 2.3, 6.4], [5.0, 2.1, 6.0], [5.3, 2.0, 5.8], [5.4, 2.0, 5.7]],
      look: [[6.7, 1.1, -0.4], [6.7, 1.1, -0.3], [6.55, 1.1, -0.1], [6.0, 1.35, 0.5], [6.25, 1.35, 0.4], [6.35, 1.35, 0.3]],
      fov: [34, 33, 31, 36, 35, 34], focus: [8.0, 7.5, 7.0, 5.7, 5.4, 5.4], K: [44, 40, 30, 44, 44, 44], band: 0.05 },
  ];
  const labels = [
    ['6 CLERKS', { at: [w6.x - 0.85, 1.45, -0.4], from: W.clerks, to: CUT.s2 - 0.05, size: 0.06 }],
    ['6 TABLES', { at: [-1.9, 2.7, -0.4], from: W.sixTables, to: W.days, size: 0.07 }],
    ['WON', { at: [w6.x - 0.3, 1.0, 0.45], from: W.won, to: W.won + 1.3, icon: 'tick', size: 0.06 }],
    ['A FORTUNE', { at: [9.2, 1.15, 0.0], from: W.day + 0.6, to: W.stopped - 0.4, icon: 'tri', size: 0.06 }],
    ['SWAPPED', { at: [8.2, 2.3, 1.2], from: W.swapped, to: CUT.s7 - 0.05, size: 0.07, rim: '#ff6b5a' }],
    ['LOST', { at: [w6.x - 0.5, 1.4, -0.4], from: W.lost, to: W.remembered - 0.4, icon: 'x', rim: '#ff6b5a', size: 0.06 }],
    ['NO SCRATCH', { at: [w6.x + 0.13, 1.05, 0.42], from: W.scratch, to: W.walked - 0.15, icon: 'x', rim: '#ff6b5a', size: 0.055 }],
    ['HIS WHEEL', { at: [w5.x + 0.3, 1.2, 0.25], from: W.scratch2, to: W.started - 0.2, icon: 'tick', size: 0.055 }],
    ['REARRANGED NIGHTLY', { at: [w5.x - 0.1, 1.55, -0.1], from: W.rearranged - 0.1, to: W.never - 0.3, size: 0.05 }],
  ];

  // ================= time =================
  // who is in which visit
  const SHOW = {
    clerk: (t) => t < CUT.s4,
    croup: (k) => (t) => (t < CUT.s4) || (between(t, CUT.s5, CUT.s6) && k >= 5) || (between(t, CUT.s7, CUT.s8) && k >= 4),
    jagger: (t) => t < CUT.s2 || between(t, CUT.s5, CUT.s6) || between(t, CUT.s7, CUT.s8) || t >= CUT.s9,
    manager: (t) => between(t, CUT.s3, CUT.s4) || between(t, CUT.s5, CUT.s6),
    porter: (t) => between(t, CUT.s6, CUT.s7),
    maker: (t) => t >= CUT.s9,
  };
  function update(t) {
    cur.t = t;
    // the wheels: at their tables, or carried (the swap), the scratched one's rotor lifted at the end
    for (const k of [1, 2, 3, 4, 5, 6]) {
      const w = wheels[k];
      const p = k >= 5 ? wheelPos(k, t) : home(k);
      w.g.position.copy(p);
      const moving = k >= 5 && between(t, SWAP0, SWAP1 + DOWN);
      w.update(t, { spin: !moving });
      w.g.visible = true;
    }
    const w6r = wheels[6];
    if (t >= CUT.s9) { w6r.rotor.rotation.y = 2.2 + 1.3 * T_LIFT + turn(t); w6r.rotor.position.y = lift(t); w6r.ball.visible = false; } else { w6r.rotor.position.y = 0; w6r.ball.visible = true; }
    // chips
    const n = pileCount(t);
    piles.forEach((s, i) => { s.visible = between(t, CUT.s5, CUT.s6); s.userData.show(Math.max(0, Math.min(16, n - i * 12 + (i ? 6 : 0)))); });
    bets.forEach((s, i) => { s.visible = between(t, BET_T[i], CUT.s6); s.position.set(...cell(6, BIAS[i])); });
    pays.forEach((s, i) => { s.visible = between(t, PAY[i], PAY[i] + 0.45); s.position.copy(payAt(t)).y -= 0.05; });
    lbets.forEach((s, i) => { s.visible = between(t, LBET_T[i], RAKE_T[i] + 0.42); s.position.copy(betH(i, t)); });
    win5.visible = win5b.visible = between(t, W.winning + 0.3, CUT.s8 + 0.5);
    win5.position.copy(pay5At(t)).y -= 0.05; win5b.position.copy(win5.position).add(V(0.07, 0, 0.02));
    // people
    for (const r of cast.roles) {
      const nm = r.name;
      r.actor.g.visible = nm.startsWith('clerk') ? SHOW.clerk(t) : nm.startsWith('croup') ? SHOW.croup(Number(nm.slice(5)))(t) : nm.startsWith('porter') ? SHOW.porter(t) : SHOW[nm](t);
    }
    // the clerks' notebooks go with them
    cigar.update(t); cigar2.update(t); stars.update(t);
    cast.update(t);
  }
  return {
    g, cast, shots, labels,
    update(t) {
      update(t);
      for (const nb of notes) nb.visible = t < CUT.s4;
    },
  };
}
