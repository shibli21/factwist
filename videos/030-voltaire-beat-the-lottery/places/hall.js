// 030 place: the DRAW HALL at the Hotel de Ville, Paris, 1729. Two visits, one flight each:
//   flight 1 (CUT.s1)  the hook: Voltaire drops another bundle of bonds on his pile; the drum stops, a slip is drawn,
//                      he cheers: "kept winning the king's lottery"
//   flight 6 (CUT.s6)  the draws: a slip is drawn, the winners board opens panel by panel and La Condamine's name is
//                      on every one; thirteen wins; Desforts storms in and points: "they must have broken the rules"
// Local space: floor y = 0, back wall at z = -5, side walls at x = -6 and +6, the fourth wall missing (cameras at +z).
// The drum stands on a dais, its axle along x. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { drawDrum, bondPile, bondStack, coinChest, candelabrum, chandelier, flames, banner, frenchWindow, panelRoom, person, slip, quill, gold, ROYAL, CLARET, SERIF, fleurTex, drawFleur } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const between = (t, a, b) => t >= a && t < b;

// warm afternoon light from the open side, a little from the right, so faces toward the camera are lit
export const HALL_MOOD = {
  ...MOOD.ROOM, sunDir: dir(28, 34), sun: '#ffe2b8', sunI: 3.2,
  top: '#a8906c', hor: '#f0dcb4', gnd: '#5a4636', glow: 1.0, disc: 0, envI: 0.9,
  haze: '#d8c09a', hazeD: 0.01, charTint: '#fff4e0', charShadow: [0.82, 0.78, 0.82], bloom: 0.6, exposure: 0.9, sat: 1.1,
};
const DAIS = { x: 0, z: -2.4, w: 4.8, d: 2.8, h: 0.36 };
const DRUM = { x: 0, z: -2.5 };
const HATCH_A = 0.6; // the drum stops with its hatch low at the front, where the drawer can reach it
const BOARD = { x: -3.55, z: -2.6, yaw: 0.55 };
// the drum's turn: spinning, slowing to a stop with the hatch at the front for each draw, then turning again
const STOP1 = 1.95, STOP6 = CUT.s6 + 0.45, GO6 = STOP6 + 1.2;
function drumAngle(t) {
  if (t < CUT.s2 + 0.5) { // flight 1
    if (t < STOP1) { const u = clamp01(t / STOP1); return HATCH_A - TAU * 1.6 * (1 - u) * (1 - u); }
    return HATCH_A + (t > 2.9 ? TAU * 0.4 * ((t - 2.9) ** 2) : 0);
  }
  if (t < STOP6) { const u = clamp01((t - CUT.s6) / (STOP6 - CUT.s6)); return HATCH_A - TAU * 0.4 * (1 - u) * (1 - u); }
  if (t < GO6) return HATCH_A;
  const x = t - GO6;
  return HATCH_A + (TAU * 0.25 * x * x) / (1 + x);
}
// the drawn slip: picked from the hatch, held up
const PICK1 = 2.05, PICK6 = STOP6 + 0.05;

// the winners board: three panels of names, one per draw, each behind a blue shutter that opens on its word
const OPEN = [W.names - 0.15, W.again - 0.1, W.again2 - 0.1];
function listTex(n) {
  const r = rng(40 + n);
  return canvasTex(256, 512, (c, w, h) => {
    c.fillStyle = '#f2e9d2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#6a4a2a'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = ROYAL; c.textAlign = 'center'; c.font = `700 34px ${SERIF}`; c.fillText(`TIRAGE ${n}`, w / 2, 54);
    c.fillRect(30, 70, w - 60, 4);
    const rows = 9, his = [1, 4, 7].map((k) => (k + n) % rows); // his name, three times on each list
    for (let i = 0; i < rows; i++) {
      const y = 104 + i * 44;
      if (his.includes(i)) {
        c.fillStyle = '#ffe9a0'; c.fillRect(16, y - 26, w - 32, 38);
        c.fillStyle = '#b3262a'; c.font = `700 30px ${SERIF}`; c.fillText('La Condamine', w / 2, y + 2);
      } else {
        c.fillStyle = 'rgba(58,42,34,0.55)';
        const lw = 110 + r() * 70; c.fillRect((w - lw) / 2, y - 10, lw, 9);
      }
    }
  });
}

export function buildHall() {
  const g = new THREE.Group(), timed = [];
  const X0 = -6, X1 = 6, ZB = -5, H = 5.6;
  g.add(panelRoom({ X0, X1, ZB, ZF: 9, H, wall: '#e2d6b8', gilt: '#c2913a', floor: '#8e5a32', seed: 11 }));
  // a chequered stone floor over the parquet in the middle of the hall
  const chk = canvasTex(256, 256, (c, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#2e2a36' : '#e8e0cc'; c.fillRect(i * 64, j * 64, 64, 64); } }, { repeat: [5, 6] });
  g.add(M(new THREE.PlaneGeometry(10, 12), new THREE.MeshPhysicalMaterial({ map: chk, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, 1], cast: false }));

  // ---- back wall: two tall windows, two banners, a crest; pilasters ----
  const view = (c, w, h) => { c.fillStyle = 'rgba(120,130,150,0.55)'; for (let i = 0; i < 6; i++) c.fillRect(i * 46, h * (0.55 + (i % 3) * 0.05), 40, h); c.fillStyle = 'rgba(90,100,120,0.6)'; c.fillRect(0, h * 0.8, w, h); };
  for (const x of [-3.6, 3.6]) g.add(at(frenchWindow({ w: 1.3, h: 2.9, sill: 0.9, view }), x, 0, ZB));
  for (const x of [-1.6, 1.6]) g.add(at(banner(1.0, 2.2), x, H - 0.5, ZB + 0.06));
  const crest = new THREE.Group();
  crest.add(M(new THREE.CircleGeometry(0.62, 40), mapped(fleurTex(ROYAL, '#e8b84a', 1), 0.4), { cast: false }), M(new THREE.TorusGeometry(0.64, 0.06, 10, 40), gold(0.18)));
  for (let i = 0; i < 5; i++) crest.add(M(new THREE.ConeGeometry(0.06, 0.2, 6), gold(0.2), { at: [-0.3 + i * 0.15, 0.78, 0] }));
  at(crest, 0, 4.2, ZB + 0.08);
  g.add(crest);
  const pil = matte('#d8caa8', 0.8);
  for (const x of [-5.0, -2.6, 2.6, 5.0]) g.add(M(rbox(0.36, H - 0.3, 0.16, 0.03), pil, { at: [x, (H - 0.3) / 2, ZB + 0.08] }), M(rbox(0.5, 0.3, 0.24, 0.03), gold(0.3), { at: [x, H - 0.45, ZB + 0.1] }));
  const sign = M(new THREE.PlaneGeometry(2.6, 0.5), mapped(signTex(['LOTERIE ROYALE'], { w: 1024, h: 196, bg: ROYAL, fg: '#f2c86a', border: '#f2c86a', font: SERIF }), 0.4), { at: [0, 3.3, ZB + 0.07], cast: false });
  g.add(sign);

  // ---- the dais, its carpet and steps, the rope ----
  const dais = new THREE.Group();
  g.add(dais);
  dais.add(M(rbox(DAIS.w, DAIS.h, DAIS.d, 0.03), F.wood('#6a3c24', 12, 0.4, 0.7), { at: [DAIS.x, DAIS.h / 2, DAIS.z] }));
  dais.add(M(new THREE.PlaneGeometry(DAIS.w - 0.2, DAIS.d - 0.2), matte(CLARET, 0.75), { rot: [-Math.PI / 2, 0, 0], at: [DAIS.x, DAIS.h + 0.003, DAIS.z], cast: false }));
  dais.add(M(rbox(DAIS.w + 0.04, 0.05, 0.05, 0.01), gold(0.25), { at: [DAIS.x, DAIS.h, DAIS.z + DAIS.d / 2] }));
  for (let i = 0; i < 2; i++) dais.add(M(rbox(1.6, DAIS.h * (2 - i) / 3, 0.3, 0.02), F.wood('#6a3c24', 13, 0.4, 0.7), { at: [0.0, (DAIS.h * (2 - i)) / 6, DAIS.z + DAIS.d / 2 + 0.15 + i * 0.3] }));
  dais.add(M(new THREE.PlaneGeometry(1.2, 3.4), matte(CLARET, 0.75), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.008, DAIS.z + DAIS.d / 2 + 1.6], cast: false }));
  for (const x of [-2.6, -1.0, 1.0, 2.6]) { const z = DAIS.z + DAIS.d / 2 + 0.6; if (Math.abs(x) < 1.2) continue; dais.add(M(lathe([[0.16, 0], [0.14, 0.04], [0.04, 0.08], [0.03, 0.9], [0.06, 0.95], [0, 1.0]], 16), gold(0.2), { at: [x, 0, z] })); }
  for (const s of [-1, 1]) g.add(M(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 2.6, 0.92, DAIS.z + DAIS.d / 2 + 0.6), new THREE.Vector3(s * 1.8, 0.62, DAIS.z + DAIS.d / 2 + 0.6), new THREE.Vector3(s * 1.0, 0.92, DAIS.z + DAIS.d / 2 + 0.6)), 16, 0.03, 8), matte(CLARET, 0.6)));
  for (const x of [-1.0, 1.0]) g.add(M(lathe([[0.16, 0], [0.14, 0.04], [0.04, 0.08], [0.03, 0.9], [0.06, 0.95], [0, 1.0]], 16), gold(0.2), { at: [x, 0, DAIS.z + DAIS.d / 2 + 0.6] }));

  // ---- the drum ----
  const drum = drawDrum({ r: 0.78, len: 1.36, ax: 1.5, slips: 80 });
  at(drum, DRUM.x, DAIS.h, DRUM.z);
  g.add(drum);
  const D = drum.userData;
  timed.push((t) => D.update(t, drumAngle(t)));
  // the hatch at the stop, in place space (where the drawn slip comes from)
  const hatchAt = (() => { const y = Math.sin(Math.PI / 8) * D.r * 0.95, z = Math.cos(Math.PI / 8) * D.r * 0.95, a = HATCH_A; return [DRUM.x, DAIS.h + D.ax + y * Math.cos(a) - z * Math.sin(a), DRUM.z + y * Math.sin(a) + z * Math.cos(a) + 0.06]; })();

  // ---- around the drum: the prize chest, the clerk's table, the bonds on Voltaire's side table ----
  const chest = coinChest({ w: 0.8, d: 0.5, h: 0.45 });
  at(chest, 1.6, DAIS.h, -1.95, -0.35);
  g.add(chest);
  const table = new THREE.Group();
  at(table, 2.9, 0, -1.0, -0.5);
  g.add(table);
  table.add(M(rbox(1.6, 0.06, 0.8, 0.02), F.wood('#6a3c24', 14, 0.4, 0.7), { at: [0, 0.8, 0] }));
  table.add(M(new THREE.BoxGeometry(1.64, 0.4, 0.84), matte(ROYAL, 0.7), { at: [0, 0.62, 0] }));
  for (let i = 0; i < 16; i++) table.add(M(new THREE.ConeGeometry(0.025, 0.07, 6), gold(0.3), { at: [-0.8 + i * 0.107, 0.39, 0.43], rot: [Math.PI, 0, 0], cast: false }));
  for (const x of [-0.7, 0.7]) for (const z of [-0.32, 0.32]) table.add(M(lathe([[0.04, 0], [0.05, 0.1], [0.03, 0.3], [0.045, 0.42]], 12), gold(0.25), { at: [x, 0, z] }));
  const ledger = F.sheet(canvasTex(512, 384, (c, w, h) => { c.fillStyle = '#f1e8d2'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(58,42,34,0.7)'; for (let y = 40; y < h; y += 26) c.fillRect(30, y, w / 2 - 60, 5), c.fillRect(w / 2 + 30, y, w / 2 - 60, 5); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(w / 2 - 3, 0, 6, h); }), 0.6, 0.45);
  ledger.position.set(-0.1, 0.835, 0.05);
  table.add(ledger);
  table.add(at(F.inkwell(), 0.45, 0.83, -0.18), at(candelabrum(0.55, 5), -0.6, 0.83, -0.2));
  const q1 = quill(); q1.position.set(0.5, 0.92, -0.16); q1.rotation.z = -0.3; table.add(q1);
  const tray = G(M(rbox(0.32, 0.05, 0.22, 0.01), gold(0.25)));
  for (let i = 0; i < 6; i++) tray.add(M(cyl(0.016, 0.1, 8), matte('#f3ead2', 0.7), { at: [-0.1 + i * 0.04, 0.04, (i % 2) * 0.05], rot: [0, 0.3 * i, Math.PI / 2] }));
  table.add(at(tray, 0.3, 0.83, 0.2));
  const pile = bondPile(6, 3);
  const side = new THREE.Group();
  at(side, -2.5, 0, 0.45, -0.35);
  g.add(side);
  side.add(M(rbox(0.9, 0.05, 0.6, 0.02), F.wood('#6a3c24', 15, 0.4, 0.7), { at: [0, 0.74, 0] }));
  for (const x of [-0.38, 0.38]) for (const z of [-0.24, 0.24]) side.add(M(lathe([[0.03, 0], [0.04, 0.1], [0.025, 0.5], [0.035, 0.72]], 10), F.wood('#5a3220', 16), { at: [x, 0, z] }));
  at(pile, 0, 0.765, 0);
  side.add(pile);
  const pile2 = bondPile(4, 8);
  at(pile2, -0.15, 0, 0.5, 0.4);
  side.add(pile2);

  // ---- the sides: benches, spectators, candelabra on stands, portraits, chandeliers ----
  const bench = () => G(M(rbox(1.8, 0.08, 0.45, 0.02), F.wood('#6a3c24', 17, 0.45, 0.6), { at: [0, 0.45, 0] }), M(rbox(1.8, 0.1, 0.46, 0.02), matte(CLARET, 0.7), { at: [0, 0.52, 0] }), ...[-0.8, 0.8].map((x) => M(rbox(0.08, 0.45, 0.4, 0.01), F.wood('#5a3220', 18), { at: [x, 0.22, 0] })));
  g.add(at(bench(), -4.7, 0, 0.6, Math.PI / 2 - 0.25), at(bench(), 4.7, 0, 0.6, -Math.PI / 2 + 0.25), at(bench(), -4.9, 0, 2.8, Math.PI / 2 - 0.25));
  for (const [x, z] of [[-5.3, -3.6], [5.3, -3.6]]) { const st = G(M(lathe([[0.25, 0], [0.22, 0.05], [0.06, 0.12], [0.05, 1.1], [0.1, 1.15]], 16), gold(0.25))); const cb = candelabrum(0.7, 5); cb.position.y = 1.15; st.add(cb); at(st, x, 0, z); g.add(st); }
  const portrait = (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a4a5a'); gr.addColorStop(1, '#6a5a3a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#7a8a5a'; c.beginPath(); c.moveTo(0, h * 0.7); c.quadraticCurveTo(w * 0.5, h * 0.5, w, h * 0.68); c.lineTo(w, h); c.lineTo(0, h); c.fill(); c.fillStyle = '#c9b08a'; c.fillRect(w * 0.4, h * 0.4, w * 0.2, h * 0.3); c.fillStyle = '#8a3a3a'; c.beginPath(); c.moveTo(w * 0.36, h * 0.42); c.lineTo(w * 0.5, h * 0.3); c.lineTo(w * 0.64, h * 0.42); c.fill(); };
  for (const [x, z, ry] of [[X0 + 0.03, -1.5, Math.PI / 2], [X1 - 0.03, -1.5, -Math.PI / 2], [X1 - 0.03, 1.8, -Math.PI / 2]]) { const p = F.framed(1.3, 1.0, portrait, { gilt: true }); at(p, x, 2.9, z, ry); g.add(p); }
  const chands = [[-2.0, -1.0], [2.0, -1.0], [0, 2.0]].map(([x, z]) => { const c = chandelier({ r: 0.55, n: 8, drop: 0.7 }); at(c, x, H, z); g.add(c); return c; });
  const allFlames = [];
  g.updateMatrixWorld(true);
  const worldOf = (obj, list) => list.map((p) => obj.localToWorld(new THREE.Vector3(...p)).toArray());
  for (const c of chands) allFlames.push(...worldOf(c, c.userData.flames));
  g.traverse((o) => { if (o !== g && o.userData.flames && !chands.includes(o)) allFlames.push(...worldOf(o, o.userData.flames)); });
  const fl = flames(allFlames, { size: 1.2 });
  g.add(fl.g);
  timed.push((t) => fl.update(t));
  const lampA = new THREE.PointLight('#ffd9a0', 8, 12, 2); lampA.position.set(-2, 4.2, -0.6);
  const lampB = new THREE.PointLight('#ffd9a0', 8, 12, 2); lampB.position.set(2, 4.2, -0.6);
  const lampC = new THREE.PointLight('#ffe6c0', 6, 10, 2); lampC.position.set(0, 3.0, 2.5);
  g.add(lampA, lampB, lampC);

  // ---- the winners board ----
  const board = new THREE.Group();
  at(board, BOARD.x, 0, BOARD.z, BOARD.yaw);
  g.add(board);
  const bw = 2.5, by0 = 0.95, bh = 2.2;
  board.add(M(rbox(bw + 0.2, bh + 0.2, 0.12, 0.03), F.wood('#4a2a1a', 19, 0.4, 0.7), { at: [0, by0 + bh / 2, 0] }));
  for (const s of [-1, 1]) board.add(M(rbox(0.1, by0 + 0.1, 0.1, 0.02), F.wood('#4a2a1a', 20), { at: [s * (bw / 2 - 0.1), by0 / 2, 0] }), M(rbox(0.5, 0.06, 0.3, 0.02), F.wood('#4a2a1a', 21), { at: [s * (bw / 2 - 0.1), 0.03, 0] }));
  board.add(M(rbox(bw + 0.3, 0.06, 0.18, 0.02), gold(0.25), { at: [0, by0 + bh + 0.12, 0] }));
  board.add(M(new THREE.PlaneGeometry(1.8, 0.4), mapped(signTex(['GAGNANTS'], { w: 768, h: 170, bg: ROYAL, fg: '#f2c86a', border: '#f2c86a' }), 0.4), { at: [0, by0 + bh + 0.42, 0.02], cast: false }));
  const pw = (bw - 0.2) / 3, shutters = [];
  for (let i = 0; i < 3; i++) {
    const x = -bw / 2 + 0.1 + pw * (i + 0.5);
    board.add(M(new THREE.PlaneGeometry(pw - 0.08, bh - 0.1), mapped(listTex(i + 1), 0.6), { at: [x, by0 + bh / 2, 0.065], cast: false }));
    const sh = new THREE.Group();
    sh.position.set(x - (pw - 0.06) / 2, by0 + bh / 2, 0.09);
    sh.add(M(rbox(pw - 0.06, bh - 0.06, 0.04, 0.01), mapped(fleurTex(ROYAL, '#e8b84a', 2), 0.4), { at: [(pw - 0.06) / 2, 0, 0] }));
    sh.add(M(rbox(0.04, 0.12, 0.03, 0.01), brass(0.2), { at: [pw - 0.12, 0, 0.03] }));
    board.add(sh);
    shutters.push(sh);
  }
  timed.push((t) => shutters.forEach((sh, i) => { sh.rotation.y = -1.95 * ease((t - OPEN[i]) / 0.4) - (t > OPEN[i] + 0.4 ? 0.04 * Math.sin((t - OPEN[i] - 0.4) * 12) * Math.exp(-(t - OPEN[i] - 0.4) * 5) : 0); }));

  // ---- the people ----
  const cast = makeCast(g);
  const add = (name, key, o, extra) => cast.add(name, person(makeStickman, key, extra), o);
  const volt = add('voltaire', 'voltaire', { at: [-1.45, 0, 0.05], yaw: -0.15, face: 'smug' });
  const cond = add('condamine', 'condamine', { at: [-2.15, 0, -1.25], yaw: 0.55, face: 'calm' });
  const drawer = add('drawer', 'clerk', { at: [0.72, DAIS.h, -1.3], yaw: -1.15, face: 'calm' });
  const scribe = add('scribe', 'friendA', { at: [3.0, 0, -0.2], yaw: -0.9, face: 'calm' }, { costume: { kind: 'suit', jacket: '#2a2a34', shirt: '#f6f0e0', tie: '#f6f0e0' } });
  const desf = add('desforts', 'desforts', { at: [3.6, 0, 1.4], yaw: -1.9, face: 'stern' });
  const extras = [
    ['e1', 'passer', [-4.6, 0, 0.0], 1.2], ['e2', 'holder', [-4.5, 0, 1.4], 1.1], ['e3', 'friendB', [4.6, 0, 0.2], -1.2], ['e4', 'passer', [4.4, 0, -1.0], -1.0, { costume: { kind: 'dress', color: '#3f6a5a', print: '#f3e6c8', cardigan: '#c98a2e' }, hairColor: '#2a1d18' }],
  ].map(([n, k, p, y, ex]) => add(n, k, { at: p, yaw: y, face: 'calm' }, ex));

  // flight 1: he drops one more bundle on his pile; the drawer takes a slip from the hatch and holds it up; he cheers
  const bundle = bondStack({ h: 0.1, seed: 77 });
  g.add(bundle);
  cast.attach(bundle, -10, volt.actor.sockets.handR, { pos: [0, 0.05, 0.08], rot: [0.3, 0, 0] });
  volt.at(-10).carry({ hand: 'R', carry: [0.5, -0.3, 0.55] });
  const PILE_TOP = new THREE.Vector3(0, 0.765 + pile.userData.h + 0.01, 0).applyMatrix4(side.matrixWorld).toArray();
  volt.at(0).lookAt([0.2, 1.6, 6], { dur: 3.4 });
  volt.at(W.stacks - 0.2).putDown(bundle, PILE_TOP, { hand: 'R', dur: 0.4 });
  volt.at(W.winning + 0.2).cheer(1.1).face('happy');
  const ticket1 = slip({ w: 0.2, d: 0.09 });
  at(ticket1, ...hatchAt);
  g.add(ticket1);
  drawer.at(0.0).lookAt(hatchAt);
  drawer.at(PICK1 - 0.3).pickUp(ticket1, { hand: 'R', dur: 0.32, grip: { pos: [0, 0.04, 0.02], rot: [0, 0, Math.PI / 2] } });
  drawer.at(W.winning).point([0.2, 3.3, 0.2], { hand: 'R', hold: 1.3 }).lookAt([-1.0, 1.8, 6], { dur: 1 }).face('happy');
  scribe.at(0).lookAt(drawer);
  extras.forEach((e, i) => { e.at(0).lookAt(drawer); e.at(W.winning + 0.3 + i * 0.08).gasp(0.9); });

  // flight 6: the drum slows and stops; a slip is drawn; the shutters open on the same name; Desforts storms in
  const ticket6 = slip({ w: 0.2, d: 0.09 });
  at(ticket6, ...hatchAt);
  g.add(ticket6);
  ticket6.visible = false;
  drawer.at(CUT.s6 - 0.5).lookAt(hatchAt);
  drawer.at(PICK6 - 0.3).pickUp(ticket6, { hand: 'R', dur: 0.32, grip: { pos: [0, 0.04, 0.02], rot: [0, 0, Math.PI / 2] } });
  drawer.at(W.draws + 0.05).point([0.2, 3.3, 0.2], { hand: 'R', hold: 1.4 }).lookAt([-1.0, 1.8, 6], { dur: 1.2 });
  scribe.at(CUT.s6).lookAt(drawer).after(W.same - CUT.s6).write([2.75, 0.84, -0.95], { dur: 2.5 }).lookAt([2.75, 0.84, -0.95]);
  // the pair by the board: La Condamine looks at his name going up, then at us; Voltaire beside him
  cond.at(CUT.s6 - 1).stand({ at: [-1.45, 0, -0.45], yaw: 0.25 });
  volt.at(CUT.s6 - 1).stand({ at: [-2.3, 0, -1.15], yaw: 0.5 });
  cond.at(CUT.s6).lookAt([BOARD.x + 0.3, 2.1, BOARD.z + 0.3], { dur: 3.4 }).face('smug');
  volt.at(CUT.s6).lookAt([BOARD.x + 0.3, 2.1, BOARD.z + 0.3], { dur: 3.2 });
  cond.at(W.laCondamine2 - 0.1).lookAt([0.4, 1.6, 6], { dur: 2.0 }).face('smug');
  cond.at(W.thirteen - 0.1).point([BOARD.x + 0.2, 2.2, BOARD.z + 0.2], { hand: 'R', hold: 1.0 });
  volt.at(W.alone).nod(2);
  // Desforts: in from the right while the camera is on the board, then points at the pair
  desf.at(CUT.s6 - 1).stand({ at: [4.6, 0, 0.3], yaw: -1.6 });
  desf.at(W.object - 2.35).walkTo([-0.25, 0, 0.35], { speed: 2.2, yaw: -0.6 });
  desf.at(W.object - 0.15).point(cond, { hand: 'R', hold: 2.2 }).lookAt([0.6, 1.6, 6], { dur: 1.0 }).face('angry');
  desf.at(W.must - 0.1).lookAt([0.6, 1.6, 6], { dur: 1.6 }).says(1.65);
  cond.at(W.object + 0.1).lookAt(desf, { dur: 2.5 }).face('calm');
  volt.at(W.object + 0.2).lookAt(desf, { dur: 1.2 }).after(1.2).shrug(1.0).face('smug');
  extras.forEach((e, i) => { e.at(CUT.s6 - 1).stand(); e.at(CUT.s6).lookAt(drawer, { dur: 2 }).after(W.object - CUT.s6 + i * 0.1).lookAt(desf, { dur: 2 }); });

  // ---- effects: a glint on the drum's brass, dust under feet ----
  const stars = glint([{ at: [DRUM.x + 0.4, DAIS.h + D.ax + 0.8, DRUM.z + 0.3], size: 0.5, t0: 1.0 }, { at: [DRUM.x - 0.9, DAIS.h + D.ax + 0.2, DRUM.z + 0.6], size: 0.4, t0: W.same }, { at: [-1.55, DAIS.h + 0.55, -1.4], size: 0.4, t0: 3.0 }]);
  const dust = puffs();
  g.add(stars.g, dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.16, color: '#d8c8a8', life: 0.5, spread: 0.15, opacity: 0.22, seed: Math.round(e.t * 100) });
  timed.push((t) => { stars.update(t); dust.update(t); });

  const shots = [
    { name: 'hall: one more bundle, a slip is drawn, he cheers', from: CUT.s1, to: CUT.s2, in: 'cut', mood: HALL_MOOD, shadow: 9, band: 0.04,
      T: [CUT.s1, 1.4, W.winning + 0.2, CUT.s2],
      pos: [[-0.9, 1.8, 6.1], [-1.0, 1.9, 6.1], [-1.2, 2.1, 6.4], [-1.3, 2.2, 6.8]],
      look: [[-1.75, 1.15, 0.0], [-1.2, 1.35, -0.3], [-0.4, 1.6, -0.7], [-0.3, 1.65, -0.8]],
      fov: [32, 32, 34, 35], focus: [6.1, 6.2, 7.2, 7.7], K: 70 },
    { name: 'hall: the draws, the same name, thirteen wins, Desforts objects', from: CUT.s6, to: CUT.s7, in: 'whip', dir: 1, mood: HALL_MOOD, shadow: 9, band: 0.04,
      T: [CUT.s6, W.draws, W.names, W.again2, W.alone, W.wins, W.object, W.rules, CUT.s7],
      pos: [[-1.6, 2.3, 5.6], [-1.5, 2.2, 5.3], [0.0, 2.2, 3.9], [-0.5, 2.1, 3.5], [-0.4, 1.7, 5.0], [-0.1, 1.75, 5.4], [0.6, 1.8, 6.2], [0.7, 1.75, 5.9], [0.75, 1.75, 5.7]],
      look: [[0.3, 1.9, -1.8], [0.4, 1.85, -1.6], [-3.2, 2.05, -2.5], [-3.4, 2.0, -2.6], [-1.6, 1.25, -0.6], [-1.4, 1.25, -0.5], [-0.85, 1.2, -0.3], [-0.8, 1.15, -0.3], [-0.8, 1.15, -0.3]],
      fov: [34, 33, 34, 33, 31, 31, 34, 33, 33], focus: [7.6, 7.0, 7.2, 7.2, 6.0, 6.3, 6.9, 6.6, 6.4], K: 70 },
  ];
  const labels = [
    ["KING'S LOTTERY", { at: [DRUM.x + 0.7, DAIS.h + D.ax + 0.95, DRUM.z + 0.6], from: W.kings - 0.05, to: CUT.s2 - 0.03, size: 0.05, rim: '#f6c35a' }],
    ['SAME NAME', { at: [-2.9, 2.6, -1.9], from: W.same, to: W.laCondamine2 - 0.2, size: 0.05, icon: 'dot', rim: '#ff6b5a' }],
    ['13 WINS', { at: [-1.45, 2.25, -0.45], from: W.thirteen, to: W.object - 0.1, size: 0.062, icon: 'tri', rim: '#f6c35a' }],
    ['DESFORTS', { at: (t) => { const r = desf.rootAt(t); return [r.x + 0.1, 2.05, r.z]; }, from: W.object - 0.05, to: CUT.s7 - 0.05, size: 0.045 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const v1 = t < CUT.s2, v6 = t >= CUT.s6;
      const show = { voltaire: true, condamine: v6, drawer: true, scribe: true, desforts: v6, e1: true, e2: true, e3: true, e4: true };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      ticket1.visible = v1;
      side.visible = v1;
      ticket6.visible = v6;
      bundle.visible = v1;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
