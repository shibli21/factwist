// 035 place: the FACTORY, two ends of one works, two visits:
//   WAREHOUSE  x = 0    flight 2 (CUT.s2)  1992: towers of unsold boxed vacuums; the manager points at them, shrugs
//   LINE       x = 70   flight 5 (CUT.s5)  orders pour in: the belt runs flat out, the seven-day board lights up
// Local space: floor y = 0; cameras stand at +z and look toward -z, the back walls are at z = -12.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, concreteTex, signTex, drum, crate, ladder } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { puffs, glint, smoke } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { vacuumBox, boxStack, unionFlagTex, fit, seg, smooth, RED, NAVY, GOLDY, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;

// a big shed lit from high skylights behind the camera (the roof does not cast)
export const SHED = {
  ...MOOD.DAY, sunDir: dir(18, 52), sun: '#fff0d8', sunI: 2.2,
  top: '#9aa6b8', hor: '#e2ddd2', gnd: '#5e5a56', glow: 0.6, disc: 0, envI: 1.0,
  haze: '#cfcac2', hazeD: 0.012, charTint: '#fff8ec', charShadow: [0.68, 0.68, 0.76], bloom: 0.45, exposure: 0.84, sat: 1.1,
};
const LX = 70; // the line end
const between = (t, a, b) => t >= a && t < b;

function pallet() {
  const g = new THREE.Group(), wd = matte('#b48a58', 0.85);
  for (const z of [-0.55, 0, 0.55]) g.add(M(rbox(1.2, 0.1, 0.12, 0.01), wd, { at: [0, 0.05, z] }));
  for (const x of [-0.5, -0.17, 0.17, 0.5]) g.add(M(rbox(0.14, 0.03, 1.25, 0.008), wd, { at: [x, 0.115, 0] }));
  return g;
}
// one pallet load: 3 x 4 boxes, n layers, on a pallet (as box spots for boxStack)
function load(x, z, n, ry, out, seed, y0 = 0) {
  for (let l = 0; l < n; l++) for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) {
    const lx = (i - 1) * 0.39, lz = (k - 1.5) * 0.31, c = Math.cos(ry), s = Math.sin(ry);
    out.push([x + lx * c + lz * s, y0 + 0.13 + l * 0.72, z - lx * s + lz * c, ry, (seed + i + k + l) % 3]);
  }
}
function forklift() {
  const g = new THREE.Group(), body = paint('#f2b83a'), dark = matte('#1d1c22', 0.75), ch = steel(0.25);
  g.add(M(rbox(1.3, 0.7, 1.0, 0.12), body, { at: [0, 0.6, 0] }));
  g.add(M(rbox(0.5, 0.75, 1.0, 0.15), paint('#2a2a30', { roughness: 0.4 }), { at: [-0.6, 0.75, 0] })); // counterweight
  for (const [x, r] of [[0.45, 0.3], [-0.45, 0.26]]) for (const z of [-0.5, 0.5]) { g.add(M(cyl(r, 0.22, 18), dark, { at: [x, r, z], rot: [Math.PI / 2, 0, 0] }), M(cyl(r * 0.5, 0.24, 12), ch, { at: [x, r, z], rot: [Math.PI / 2, 0, 0] })); }
  for (const z of [-0.45, 0.45]) { g.add(M(rbox(0.06, 2.0, 0.06, 0.01), ch, { at: [-0.1, 1.95, z] }), M(rbox(0.06, 2.0, 0.06, 0.01), ch, { at: [0.45, 1.95, z], rot: [0, 0, -0.05] })); }
  g.add(M(rbox(0.7, 0.05, 1.05, 0.02), ch, { at: [0.15, 2.95, 0] })); // overhead guard
  g.add(M(rbox(0.4, 0.12, 0.45, 0.04), matte('#2a2a30', 0.6), { at: [-0.15, 1.02, 0] }), M(rbox(0.1, 0.45, 0.45, 0.04), matte('#2a2a30', 0.6), { at: [-0.36, 1.25, 0] })); // seat
  g.add(M(new THREE.TorusGeometry(0.14, 0.02, 8, 18), dark, { at: [0.3, 1.25, 0], rot: [0, Math.PI / 2, 0.6] }));
  for (const z of [-0.36, 0.36]) g.add(M(rbox(0.12, 2.4, 0.1, 0.01), iron(), { at: [0.7, 1.3, z] })); // mast
  g.add(M(rbox(0.1, 0.4, 0.9, 0.01), iron(), { at: [0.78, 0.5, 0] }));
  for (const z of [-0.28, 0.28]) g.add(M(rbox(1.1, 0.05, 0.12, 0.01), iron(), { at: [1.33, 0.32, z] })); // forks
  g.add(M(cyl(0.06, 0.08, 12), glow('#ff9a3a', 2), { at: [-0.5, 3.0, 0] })); // beacon
  const haz = canvasTex(128, 32, (c, w, h) => { c.fillStyle = '#f2b83a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c1b20'; for (let x = -32; x < w; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, h); c.lineTo(x + 32, 0); c.lineTo(x + 16, 0); c.fill(); } });
  g.add(M(rbox(0.52, 0.12, 1.02, 0.02), mapped(haz, 0.6), { at: [-0.6, 1.08, 0] }));
  return g;
}
function shedWalls(g, x0, w, back, label) {
  const wall = mapped(canvasTex(512, 256, (c, ww, hh) => {
    c.fillStyle = '#d9d2c2'; c.fillRect(0, 0, ww, hh);
    c.fillStyle = '#5f7f9a'; c.fillRect(0, hh * 0.78, ww, hh * 0.22); // painted dado
    c.strokeStyle = 'rgba(80,70,60,0.18)'; c.lineWidth = 2;
    for (let y = 0; y < hh * 0.78; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(ww, y); c.stroke(); }
    for (let y = 0; y < hh * 0.78; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < ww; x += 32) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); }
  }, { repeat: [w / 8, 1] }), 0.9);
  g.add(M(new THREE.PlaneGeometry(w, 9), wall, { at: [x0, 4.5, back], cast: false }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(30, 9), wall, { at: [x0 + s * w / 2, 4.5, back + 15], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  // roof trusses and skylight strips (no shadows)
  for (let x = x0 - w / 2 + 2; x < x0 + w / 2; x += 4) {
    g.add(M(rbox(0.16, 0.5, 30, 0.02), paint('#3f6fb0', { roughness: 0.4 }), { at: [x, 8.6, back + 15], cast: false }));
    g.add(M(new THREE.PlaneGeometry(1.6, 30), glow('#fffaf0', 1.15), { at: [x + 2, 8.95, back + 15], rot: [Math.PI / 2, 0, 0], cast: false }));
  }
  g.add(M(new THREE.PlaneGeometry(w, 30), matte('#8f8a84', 0.9), { at: [x0, 9, back + 15], rot: [Math.PI / 2, 0, 0], cast: false }));
}

export function buildFactory() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  // ---- floor ----
  const fl = M(new THREE.PlaneGeometry(200, 60), new THREE.MeshPhysicalMaterial({ map: concreteTex(3, 6), roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.3 }), { rot: [-Math.PI / 2, 0, 0], at: [35, 0, 0], cast: false });
  fl.material.map.repeat.set(200 / 6, 60 / 6);
  g.add(fl);
  const yel = matte('#e3b23a', 0.7);
  for (const x of [-1.5, 1.5]) g.add(M(new THREE.PlaneGeometry(0.15, 22), yel, { rot: [-Math.PI / 2, 0, 0], at: [x, 0.005, -1], cast: false }));

  // ================= WAREHOUSE =================
  shedWalls(g, 0, 24, -12);
  const sign = M(new THREE.PlaneGeometry(5.2, 1.3), mapped(signTex(['HOOVER'], { w: 1024, h: 256, bg: '#f3ead6', fg: RED, border: RED }), 0.5), { at: [-0.2, 7.95, -11.9], cast: false });
  g.add(sign);
  const flag = new THREE.Group();
  const fgeo = new THREE.PlaneGeometry(2.4, 1.2, 24, 4);
  const fmesh = M(fgeo, new THREE.MeshStandardMaterial({ map: unionFlagTex(), roughness: 0.85, side: THREE.DoubleSide }), { cast: false });
  flag.add(fmesh, M(cyl(0.04, 2.8, 8), steel(), { at: [0, 0.65, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(at(flag, -0.2, 4.4, -11.7));
  const fp = fgeo.attributes.position, f0 = Float32Array.from(fp.array);
  timed.push((t) => { if (!between(t, CUT.s2 - 0.5, CUT.s3 + 0.5)) return; for (let i = 0; i < fp.count; i++) { const x = f0[i * 3], y = f0[i * 3 + 1]; fp.setZ(i, 0.06 * Math.sin(x * 2.2 + t * 3) * (0.5 - y / 1.2)); } fp.needsUpdate = true; });
  // towers of boxes on pallets, both sides of the aisle, plus a racking frame at the back
  const spots = [];
  const pals = new THREE.Group();
  const r = rng(12);
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) {
    const x = side * (2.2 + i * 1.45), z = 3.4 - k * 1.55, n = 3 + Math.floor(r() * 3) + (i > 1 ? 1 : 0);
    if (side < 0 && i === 0 && k === 0) continue; // a gap where the forklift stands
    pals.add(at(pallet(), x, 0, z));
    load(x, z, n, 0, spots, i + k);
  }
  g.add(pals, boxStack(spots));
  // racking at the back wall: blue uprights, orange beams, pallets of boxes up high
  const rack = new THREE.Group(), up = paint('#2f5f9a', { roughness: 0.4 }), beam = paint('#e2722c', { roughness: 0.35 });
  const rs = [];
  for (let x = -10; x <= 10; x += 2.8) for (const z of [-10.6, -11.6]) if (Math.abs(x + 0.2) > 0.1) rack.add(M(rbox(0.1, 7.2, 0.1, 0.01), up, { at: [x, 3.6, z] }));
  for (let x = -10; x < 10; x += 2.8) for (const y of [2.4, 4.8]) {
    if (Math.abs(x + 1.6) < 0.1) continue;
    for (const z of [-10.6, -11.6]) rack.add(M(rbox(2.8, 0.14, 0.08, 0.01), beam, { at: [x + 1.4, y, z] }));
    for (const dx of [0.7, 2.1]) { rack.add(at(pallet(), x + dx, y + 0.07, -11.1)); load(x + dx, -11.1, 3, 0, rs, Math.round(x + y), y + 0.07); }
  }
  for (let x = -10; x < 10; x += 2.8) for (const dx of [0.7, 2.1]) if (Math.abs(x + 1.6) > 0.1) { rack.add(at(pallet(), x + dx, 0, -11.1)); load(x + dx, -11.1, 3, 0, rs, Math.round(x)); }
  g.add(rack, boxStack(rs));
  // the forklift with a raised pallet, drums, a ladder, a cage trolley, a desk with a lamp, a clock
  const fk = forklift();
  g.add(at(fk, -2.4, 0, 6.2, Math.PI / 2));
  const fpal = G(pallet());
  const fspots = []; load(0, 0, 2, 0, fspots, 2);
  fpal.add(boxStack(fspots));
  fk.add(at(fpal, 1.4, 0.36, 0));
  g.add(at(drum('#c44140'), 6.0, 0, 6.0), at(drum('#1981a0'), 6.6, 0, 6.4), at(ladder(3.4), 1.6, 0, -6, 0.2));
  const desk = G(at(F.desk({ w: 1.5, d: 0.8, base: F.OAK }), 0, 0, 0), at(F.bankersLamp({ lit: true }), -0.5, 0.85, -0.1), at(F.paperStack({ seed: 5 }), 0.3, 0.85, 0.05), at(F.telephone(), 0.0, 0.85, -0.2, 0.4));
  g.add(at(desk, 5.6, 0, 7.6, -0.5));
  g.add(at(F.wallClock(0.5), -6, 6.0, -11.9));
  g.add(at(F.filingCabinet({ color: '#6a7a62' }), 7.2, 0, 7.0, -0.8));
  // loose boxes on the aisle floor
  for (const [x, z, ry, s] of [[1.2, 3.0, 0.3, 1], [-1.2, 3.4, -0.4, 2], [1.25, 3.6, 1.2, 3]]) g.add(at(vacuumBox({ seed: s }), x, 0, z, ry));
  // the manager in the aisle
  const MAN = { costume: { kind: 'suit', jacket: '#26365e', tie: RED }, hair: 'side', hairColor: '#7a7470', glasses: true };
  const man = cast.add('man', makeStickman(MAN), { at: [0.1, 0, 1.6], yaw: 0.2, face: 'worried' });
  man.at(CUT.s2).lookAt([-3, 4.6, -1], { dur: 1.4 });
  man.at(W.stock - 0.25).point([-3.2, 4.2, -0.5], { hand: 'L', hold: 1.0 }).face('worried');
  man.at(W.shift - 0.15).lookAt([0.4, 1.6, 9], { dur: 3 }).shrug(1.0, { face: 'worried' });
  man.at(W.shift - 0.1).says(0.8);

  // ================= LINE =================
  const line = new THREE.Group();
  line.position.x = LX;
  g.add(line);
  shedWalls(line, 0, 30, -12);
  // the belt: steel frame, rollers, a moving belt, side rails, a motor, strip curtains at both ends
  const BL = 20, BY = 0.55;
  const beltTex = canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#2a2a30'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.08)'; for (let y = 0; y < h; y += 16) c.fillRect(0, y, w, 4); }, { repeat: [1, 30] });
  beltTex.wrapS = beltTex.wrapT = THREE.RepeatWrapping;
  const beltM = M(new THREE.PlaneGeometry(0.9, BL), new THREE.MeshStandardMaterial({ map: beltTex, roughness: 0.6 }), { at: [0, BY + 0.005, 0], rot: [-Math.PI / 2, 0, Math.PI / 2], cast: false });
  line.add(beltM);
  for (const z of [-0.5, 0.5]) line.add(M(rbox(BL, 0.18, 0.08, 0.02), paint('#3f6fb0', { roughness: 0.35 }), { at: [0, BY - 0.02, z] }), M(rbox(BL, 0.04, 0.04, 0.01), steel(0.2), { at: [0, BY + 0.14, z * 1.02] }));
  for (let x = -BL / 2 + 0.5; x < BL / 2; x += 2) for (const z of [-0.45, 0.45]) line.add(M(rbox(0.08, BY, 0.08, 0.01), steel(0.35), { at: [x, BY / 2, z] }));
  line.add(M(rbox(0.8, 0.5, 0.6, 0.08), paint('#2f7d6a'), { at: [-6, 0.4, 0.9] }), M(cyl(0.18, 0.5, 16), steel(0.3), { at: [-6, 0.4, 0.9], rot: [Math.PI / 2, 0, 0] }));
  for (const x of [-BL / 2, BL / 2]) {
    line.add(M(rbox(0.2, 2.4, 2.0, 0.04), paint('#3f6fb0'), { at: [x, 1.2, 0] }));
    for (let k = 0; k < 7; k++) line.add(M(new THREE.PlaneGeometry(0.12, 1.2), matte('#c9d8d0', 0.5, { transparent: true, opacity: 0.75, side: THREE.DoubleSide }), { at: [x, BY + 0.6, -0.42 + k * 0.14], rot: [0, Math.PI / 2, 0], cast: false }));
  }
  // boxes riding the belt, fast from "orders"
  const N = 10, SP = BL / N, V = (t) => (t < W.orders ? 0.9 * t : 0.9 * W.orders + 2.6 * (t - W.orders) - 1.7 * 0.3 * (1 - Math.exp(-(t - W.orders) / 0.3)));
  const riders = [];
  for (let i = 0; i < N; i++) { const b = vacuumBox({ seed: i, w: 0.28, h: 0.48, d: 0.22 }); b.rotation.y = Math.PI / 2; line.add(b); riders.push(b); }
  timed.push((t) => {
    if (!between(t, CUT.s5 - 0.5, CUT.s6 + 0.5)) return;
    const d = V(t);
    riders.forEach((b, i) => { const x = ((i * SP + d) % BL) - BL / 2; b.position.set(x, BY, 0); b.visible = x > -BL / 2 + 0.15 && x < BL / 2 - 0.15; });
    beltTex.offset.y = -d / (BL / 30);
  });
  // a finished stack growing at the end, a seven-day board, an order board, signs, a clock, drums, crates
  const done = [];
  for (let l = 0; l < 4; l++) for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) done.push([7.4 + i * 0.39, 0.13 + l * 0.72, 2.2 + k * 0.31, 0, (i + k + l) % 3]);
  line.add(at(pallet(), 7.8, 0, 2.5), boxStack(done));
  const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const board = new THREE.Group();
  board.add(M(rbox(5.4, 1.9, 0.12, 0.04), paint('#1f3566', { roughness: 0.35 })));
  board.add(M(new THREE.PlaneGeometry(5.0, 0.5), mapped(signTex(['WORKING DAYS'], { w: 1024, h: 100, bg: '#1f3566', fg: '#fbf6ea', border: null }), 0.5), { at: [0, 0.6, 0.065], cast: false }));
  const lamps = DAYS.map((d, i) => {
    const x = -2.3 + i * 0.77;
    board.add(M(new THREE.PlaneGeometry(0.66, 0.32), mapped(signTex([d], { w: 192, h: 96, bg: '#1f3566', fg: '#fbf6ea', border: null }), 0.5), { at: [x, -0.55, 0.065], cast: false }));
    const off = M(new THREE.CircleGeometry(0.2, 24), matte('#3a3a40', 0.4), { at: [x, -0.05, 0.07], cast: false });
    const on = M(new THREE.CircleGeometry(0.2, 24), glow(i < 5 ? '#ffd27a' : '#ff6a3c', 2.2), { at: [x, -0.05, 0.072], cast: false });
    board.add(off, on, M(new THREE.TorusGeometry(0.21, 0.025, 8, 24), brass(0.2), { at: [x, -0.05, 0.075] }));
    return { on, i };
  });
  line.add(at(board, 1.5, 4.2, -11.85));
  const LIT = (i) => (i < 5 ? -1 : W.seven - 0.1 + (i - 5) * 0.3); // Saturday and Sunday come on with "seven days"
  timed.push((t) => lamps.forEach(({ on, i }) => { on.visible = t >= LIT(i); }));
  line.add(M(new THREE.PlaneGeometry(7, 1.3), mapped(signTex(['HOOVER  CAMBUSLANG'], { w: 1400, h: 260, bg: '#f3ead6', fg: RED, border: RED }), 0.5), { at: [-6.5, 6.8, -11.9], cast: false }));
  // the order board: slips pinned up, more arriving
  const ob = new THREE.Group();
  ob.add(M(rbox(2.6, 1.8, 0.08, 0.03), matte('#b98a55', 0.8)));
  ob.add(M(new THREE.PlaneGeometry(2.3, 0.35), mapped(signTex(['ORDERS'], { w: 512, h: 80, bg: '#b98a55', fg: '#2a2430', border: null }), 0.6), { at: [0, 0.65, 0.045], cast: false }));
  const slips = [];
  const sr = rng(31);
  for (let i = 0; i < 18; i++) { const s = M(new THREE.PlaneGeometry(0.34, 0.24), mapped(F.typedTex({ seed: i + 3, lines: 6, w: 128, h: 96 }), 0.8), { at: [-1.0 + (i % 6) * 0.4 + (sr() - 0.5) * 0.06, 0.25 - Math.floor(i / 6) * 0.36 + (sr() - 0.5) * 0.05, 0.05 + i * 0.001], rot: [0, 0, (sr() - 0.5) * 0.3], cast: false }); ob.add(s); slips.push(s); }
  line.add(at(ob, -4.2, 2.4, -11.85));
  timed.push((t) => slips.forEach((s, i) => { const t0 = i < 6 ? -1 : W.orders + (i - 6) * 0.12; const k = smooth(seg(t, t0, t0 + 0.12)); s.visible = t >= t0; s.scale.setScalar(0.3 + 0.7 * k); }));
  line.add(at(F.wallClock(0.5), 6.5, 5.2, -11.9), at(drum('#c44140'), -9, 0, 3.5), at(drum('#f2b83a'), -8.4, 0, 3.9), at(crate(0.8, 4), 10.5, 0, 3.2, 0.3), at(F.filingCabinet({ color: '#6a7a62' }), -10.5, 0, -6));
  for (const x of [-12, -3, 6]) line.add(M(rbox(1.6, 0.9, 0.7, 0.05), paint('#e9e4d8'), { at: [x, 0.45, -8] }), M(rbox(1.5, 0.8, 0.05, 0.03), glow('#a8d8ff', 0.25), { at: [x, 0.5, -7.64] }));
  // workers at the belt (behind it, facing us), taping boxes as they pass; a foreman with a clipboard
  const WORK = [{ costume: { kind: 'overalls', denim: '#3f6fb0' }, hat: 'cap', hatOpt: { color: '#c44140' }, hairColor: '#4a3020' },
    { costume: { kind: 'overalls', denim: '#2f7d6a', shirt: '#e9d9b8' }, hair: 'bun', hairColor: '#a0602a' },
    { costume: { kind: 'overalls', denim: '#5a6f8a', kerchief: '#f2b83a' }, hat: 'cap', hatOpt: { color: '#3f5488' }, hairColor: '#2b2420' }];
  const tapT = (k) => { const out = []; for (let t = CUT.s5 + 0.2 + k * 0.17; t < CUT.s6; t += 0.5) out.push(+t.toFixed(2)); return out; };
  WORK.forEach((wk, i) => {
    const x = LX - 6 + i * 3.2;
    const w = cast.add('w' + i, makeStickman(wk), { at: [x, 0, -1.05], yaw: 0, face: 'stern' });
    w.at(CUT.s5 - 0.3).tap([x + 0.1, BY + 0.62, -0.05], tapT(i), { hand: i % 2 ? 'L' : 'R', lift: 0.25 });
    w.at(CUT.s5).lookAt([x + 0.1, BY + 0.6, 0], { dur: 2.5 });
    w.at(W.seven - 0.1 + i * 0.12).lookAt([LX + 1.5, 4.2, -11.8], { dur: 1.2 });
  });
  const FORE = { costume: { kind: 'labcoat' }, hair: 'short', hairColor: '#5b3a26', moustache: true };
  const fore = cast.add('fore', makeStickman(FORE), { at: [LX + 3.6, 0, 1.5], yaw: -0.4, face: 'stern' });
  const cb = G(ink(M(rbox(0.26, 0.34, 0.014, 0.006), matte('#8a5a34', 0.7)), 0.012), M(new THREE.PlaneGeometry(0.22, 0.29), mapped(F.typedTex({ seed: 9, lines: 9, w: 128, h: 170 }), 0.8), { at: [0, -0.015, 0.009], cast: false }));
  g.add(cb);
  fore.at(-1).hold(cb, { hand: 'R', carry: [0.42, -0.32, 0.5], grip: { pos: [0.02, 0.16, 0.05], rot: [-0.5, 0.2, 0.15] } });
  fore.at(CUT.s5).lookAt([LX - 2, 1.3, 0], { dur: 1.5 });
  fore.at(W.factory - 0.2).lookAt([LX + 4, 1.6, 9], { dur: 0.9 });
  fore.at(W.seven - 0.35).point([LX + 1.5, 4.0, -11.8], { hand: 'L', hold: 1.4 }).lookAt([LX + 1.5, 4.0, -11.8], { dur: 1.2 });
  fore.at(W.fast - 0.1).says(0.9);

  // dust under steps, glints
  const stars = glint([{ at: [-2.1, 2.98, 2.8], size: 0.5, t0: 4.2 }, { at: [LX + 6, BY + 0.15, 0.5], size: 0.4, t0: 27.6, every: 1.3 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    // ONE flight: from high over the towers of boxes (1992, the stock) down the aisle to the manager, flag behind him
    { name: 'factory: 1992, stock it wanted to shift', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SHED, shadow: 22,
      T: [CUT.s2, W.y1992 + 0.1, W.stock + 0.2, W.shift, CUT.s3],
      pos: [[-5.5, 7.6, 11.5], [-4.0, 6.9, 10.6], [-1.8, 4.6, 9.0], [-0.3, 2.6, 7.0], [0.0, 2.6, 6.6]],
      look: [[0.5, 3.0, -4.0], [0.4, 3.0, -3.0], [-0.3, 2.6, -1.0], [0.1, 2.0, 0.0], [0.05, 2.25, 0.0]],
      fov: [36, 36, 35, 34, 34], focus: [15, 14, 11, 5.6, 5.1], K: [60, 60, 70, 60, 60], band: 0.04 },
    // ONE flight: along the belt with the boxes, past the workers, to the seven-day board
    { name: 'factory: orders, seven days a week', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: SHED, shadow: 24,
      T: [CUT.s5, W.fast, W.factory + 0.2, W.seven, CUT.s6],
      pos: [[LX - 6.5, 2.3, 4.8], [LX - 4.0, 2.3, 5.0], [LX - 1.6, 2.3, 5.6], [LX + 0.6, 2.2, 5.6], [LX + 0.9, 2.2, 5.3]],
      look: [[LX - 5.6, 1.1, -1.0], [LX - 3.0, 1.15, -1.0], [LX - 0.6, 1.6, -3.0], [LX + 1.0, 3.0, -11.8], [LX + 1.1, 3.05, -11.8]],
      fov: [34, 34, 35, 36, 36], focus: [6.0, 6.1, 7.0, 8.5, 8.5], K: [60, 60, 60, 30, 30], band: 0.04 },
  ];
  const labels = [
    ['1992', { at: [-1.6, 5.4, -4.0], from: W.y1992, to: W.stock + 0.2, size: 0.06 }],
    ['UNSOLD STOCK', { at: [-3.0, 4.6, -1.0], from: W.stock, to: W.britain - 0.1, size: 0.05, icon: 'tri' }],
    ['BRITAIN', { at: [1.9, 4.6, -11.0], from: W.britain - 0.05, to: CUT.s3 - 0.05, size: 0.05 }],
    ['ORDERS', { at: [LX - 4.2, 3.6, -11.0], from: W.orders + 0.15, to: W.factory, size: 0.05, icon: 'tick' }],
    ['7 DAYS A WEEK', { at: [LX + 1.5, 5.8, -11.0], from: W.seven, to: CUT.s6 - 0.05, size: 0.055, rim: '#ffb35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const wh = t < (CUT.s3 + CUT.s5) / 2;
      man.actor.g.visible = wh;
      for (const r of cast.roles) if (r.name !== 'man') r.actor.g.visible = !wh;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
