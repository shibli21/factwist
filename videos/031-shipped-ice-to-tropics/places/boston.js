// 031 place: the BOSTON WHARF. Three visits, one flight each:
//   CUT.s1  February 1806, snow: a rough slab of pond ice swings down into the brig's hatch; Tudor watches from the wharf
//   CUT.s4  1806: the brig sails south; a merchant reads the Gazette's joke and laughs
//   CUT.s7  1833, no snow: square blocks stacked like bricks on the wharf, the Tuscany's hold packed with them
// The ships are separate models, each shown only in its own visit (the joins hide the swap). Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, lampPole, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint, snowfall, smoke } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { makeSailShip, iceBlock, rod, newspaper, warehouse, bollard, barrel, hayBale, sack, derrick, snowTex, WALNUT } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const WY = 1.5; // the wharf's top
const between = (t, a, b) => t >= a && t < b;

const WINTER = { ...MOOD.GOLDEN, sun: '#ffe4c0', sunI: 3.1, top: '#97a3c4', hor: '#e2dde4', gnd: '#6a6878', haze: '#bcbfcd', hazeD: 0.0075, charTint: '#fffaf0', charShadow: [0.62, 0.64, 0.8], exposure: 1.0, sat: 1.08 };
const SUN1 = sunAt(WINTER, 150, 26); // from over the water, onto Tudor's face and the slab
const SUN4 = sunAt(WINTER, 120, 22);
const SUN7 = sunAt(MOOD.GOLDEN, 140, 30);

export const TUDOR = { costume: { kind: 'suit', jacket: '#2f3f6a', tie: '#c44140', shirt: '#f4efe2' }, hat: 'topper', hatOpt: { color: '#1f1c24', band: '#3a3040' }, hair: 'side', hairColor: '#5a3a24', scarf: '#c44140' };
export const TUDOR_OLD = { ...TUDOR, hairColor: '#b9b4ae', wrinkles: true, costume: { kind: 'suit', jacket: '#2a3550', tie: '#7a2a2a', shirt: '#f4efe2' }, scarf: undefined };
const HAND1 = { costume: { kind: 'overalls', denim: '#4a6890', shirt: '#e9d9b8', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#4a3a30', band: '#2a2224' }, hairColor: '#3a2a20', scarf: '#d9a03a' };
const HAND2 = { costume: { kind: 'overalls', denim: '#7a5a3a', shirt: '#dfe6ee', kerchief: '#2f6a8a' }, hat: 'cap', hatOpt: { color: '#2f3a4a', band: '#1a1a22' }, hairColor: '#6a4a2a', moustache: true };
const READER = { costume: { kind: 'suit', jacket: '#6a4a30', tie: '#2f6a4a', shirt: '#efe8d8' }, hat: 'fedora', hatOpt: { color: '#4a3a30', band: '#1e1a20' }, hairColor: '#2a2024', moustache: true, glasses: true };

export function buildBoston() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const v1 = (t) => t < CUT.s2, v4 = (t) => between(t, CUT.s4, CUT.s5), v7 = (t) => t >= CUT.s7;

  // ---- the harbour and the wharf ----
  const sea = makeSea({ size: 900, color: '#2c6372', seed: 5, swell: 22, ripple: 5, chop: 0.55, patches: 0.08 });
  sea.mesh.position.set(0, 0, 200);
  g.add(sea.mesh);
  const planks = plankTex('#9a7a58', 4, 8, [70, 15]);
  planks.rotation = Math.PI / 2;
  const deckM = M(new THREE.PlaneGeometry(140, 30), mapped(planks, 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, WY, -15], cast: false });
  g.add(deckM);
  g.add(M(rbox(140, 0.35, 0.35, 0.05), paint(WALNUT, { roughness: 0.6, clearcoat: 0.2 }), { at: [0, WY - 0.1, 0.05] })); // the edge timber
  for (let x = -68; x <= 68; x += 2.4) g.add(M(cyl(0.2, 4, 8), matte('#4f3a2e', 0.9), { at: [x, WY - 2, 0.25], cast: false }));
  for (let x = -66; x <= 66; x += 7.2) g.add(at(bollard(), x, WY, -0.4));
  // the town: brick warehouses with their signs
  const houses = [[-34, 'J. TUDOR & CO.', '#9a4a34', 3], [-15, 'SHIP CHANDLER', '#8a4632', 5], [4, 'LONG WHARF', '#a5553a', 7], [23, 'SAIL LOFT', '#94503a', 9], [42, null, '#8a4a36', 11]];
  const roofs = [];
  houses.forEach(([x, label, col, seed], i) => {
    const w = warehouse({ w: 15, h: 8 + (i % 2) * 2, d: 10, color: col, label, seed });
    at(w, x, WY, -17);
    g.add(w);
    roofs.push([x, 8 + (i % 2) * 2]);
  });
  // a church spire behind the town
  g.add(M(rbox(5, 14, 5, 0.1), mapped(signTex([''], { bg: '#e6dfd0', border: null }), 0.9), { at: [-6, WY + 7, -38] }), M(new THREE.ConeGeometry(2.6, 9, 8), paint('#5a6a7a', { roughness: 0.5 }), { at: [-6, WY + 18.5, -38] }), M(new THREE.SphereGeometry(0.35, 10, 8), brass(0.2), { at: [-6, WY + 23.2, -38] }));
  // dressing along the wharf: barrels, crates, coils, sacks, a hand cart, lamps, a capstan
  const r = rng(31);
  for (const [x, z] of [[-9.5, -5.2], [-8.8, -5.6], [-9.1, -4.6], [7.5, -4.8], [8.2, -5.3], [-24, -4.4], [-23.4, -4.9], [15.5, -6]]) g.add(at(barrel(1, Math.round(x * 3)), x, WY, z, r() * 3));
  for (const [x, z, s] of [[5.8, -6.2, 0.8], [6.5, -6.6, 0.7], [-26.5, -6.2, 0.8], [-27, -5.4, 0.6], [12, -3.6, 0.7]]) g.add(at(crate(s, Math.round(x)), x, WY, z, r() * 0.6));
  const coil = (x, z) => { const c = new THREE.Group(); for (let i = 0; i < 4; i++) c.add(M(new THREE.TorusGeometry(0.3 - i * 0.05, 0.04, 6, 20), matte('#c8b088', 0.85), { at: [0, 0.04 + i * 0.06, 0], rot: [Math.PI / 2, 0, 0] })); return at(c, x, WY, z); };
  g.add(coil(-4.2, -0.9), coil(9.6, -1.0), coil(-16.5, -1.1));
  for (const [x, z] of [[-11.3, -6.8], [-10.7, -7.1], [14.6, -5.2]]) g.add(at(sack(), x, WY, z, r()));
  const cart = G(M(rbox(1.6, 0.1, 0.9, 0.02), paint('#6a3c24', { roughness: 0.4 }), { at: [0, 0.6, 0] }), M(rbox(1.6, 0.4, 0.06, 0.02), paint('#6a3c24'), { at: [0, 0.82, 0.42] }), M(rbox(1.6, 0.4, 0.06, 0.02), paint('#6a3c24'), { at: [0, 0.82, -0.42] }));
  for (const s of [1, -1]) cart.add(M(new THREE.TorusGeometry(0.42, 0.05, 6, 18), paint('#3a2a22'), { at: [0, 0.42, s * 0.52] }), M(cyl(0.06, 0.1, 10).rotateX(Math.PI / 2), brass(0.2), { at: [0, 0.42, s * 0.55] }));
  cart.add(M(cyl(0.035, 1.6, 6).rotateZ(Math.PI / 2 - 0.2), paint('#6a3c24'), { at: [1.5, 0.5, 0.3] }), M(cyl(0.035, 1.6, 6).rotateZ(Math.PI / 2 - 0.2), paint('#6a3c24'), { at: [1.5, 0.5, -0.3] }));
  g.add(at(cart, 10.5, WY, -3.2, 0.3));
  for (const x of [-20, -2, 16]) g.add(at(lampPole(4.2, false), x, WY, -8.5, Math.PI / 2));
  const capstan = G(M(cyl(0.38, 0.9, 16, 0.3), paint('#2f3a3a', { roughness: 0.4 }), { at: [0, 0.45, 0] }), M(cyl(0.45, 0.12, 16), brass(0.2), { at: [0, 0.92, 0] }));
  g.add(at(capstan, -12.5, WY, -1.2));

  // ---- snow (1806 only) ----
  const snow = new THREE.Group();
  g.add(snow);
  const sm = mapped(snowTex(3, [3, 3]), 0.9);
  const drift = canvasTex(512, 512, (c, w, h) => {
    const rr = rng(12);
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const x = rr() * w, y = rr() * h, rad = 20 + rr() * 70;
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
        const gr = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, 'rgba(244,246,251,0.95)'); gr.addColorStop(0.7, 'rgba(236,240,248,0.75)'); gr.addColorStop(1, 'rgba(236,240,248,0)');
        c.fillStyle = gr; c.fillRect(0, 0, w, h);
      }
    }
  }, { repeat: [14, 3] });
  snow.add(M(new THREE.PlaneGeometry(140, 30), new THREE.MeshStandardMaterial({ map: drift, transparent: true, roughness: 0.85, depthWrite: false }), { rot: [-Math.PI / 2, 0, 0], at: [0, WY + 0.012, -15], cast: false }));
  void sm;
  snow.add(M(rbox(140, 0.06, 0.5, 0.02), matte('#eef1f6', 0.9), { at: [0, WY + 0.04, -0.35], cast: false }));
  roofs.forEach(([x, h]) => { for (const s of [-1, 1]) snow.add(M(rbox(9.2, 0.12, 10.9, 0.05), matte('#f2f4f8', 0.85), { at: [x + s * 3.9, WY + h + 2.25, -17 - 5], rot: [0, 0, -s * 0.52] })); });
  for (const x of [-9.5, -8.8, 7.5, 8.2]) snow.add(M(cyl(0.29, 0.06, 14), matte('#f4f6fa', 0.85), { at: [x, WY + 0.8, x < 0 ? (x < -9 ? -5.2 : -5.6) : (x < 8 ? -4.8 : -5.3)] }));
  const flakes = snowfall({ box: [-30, 14, 0, 14, -10, 14], count: 2200, size: 0.07, speed: 0.8, drift: [0.35, 0.12], seed: 6, opacity: 0.85 });
  g.add(flakes.g);
  const breath = smoke({ at: [-2.92, WY + 1.25, -0.28], rate: 2, life: 1.4, rise: 0.2, drift: [0.15, 0.25], size: [0.08, 0.45], color: '#f4f6fa', opacity: 0.3, seed: 2, soft: true, from: 0, to: CUT.s2 });
  g.add(breath.g);

  // ================= visit 1: the slab goes into the brig (furled) =================
  const SHIP_Z = 4.3;
  const brigA = makeSailShip({ name: 'FAVORITE', sails: 'furled', seed: 1 });
  at(brigA, 0, 0, SHIP_Z);
  g.add(brigA);
  const gang = G(M(rbox(0.8, 0.08, 2.4, 0.02), mapped(plankTex('#a8865a', 9, 4), 0.85)), M(cyl(0.03, 2.4, 6).rotateX(Math.PI / 2), matte('#c8b088', 0.8), { at: [0.38, 0.5, 0] }));
  gang.position.set(-6.5, WY + 0.55, 0.9);
  gang.rotation.x = -0.4;
  g.add(gang);
  const der = derrick(8.4, SHIP_Z + 1.4);
  at(der, 0, WY, -1.4);
  g.add(der);
  const hook = [0, WY + der.userData.hookAt[1], -1.4 + der.userData.hookAt[2]];
  const slab = iceBlock(0.95, 0.6, { rough: true, seed: 3 });
  g.add(slab);
  const rope = M(cyl(0.025, 1, 6), matte('#c8b088', 0.8), { cast: false });
  g.add(rope);
  // the slab: hangs high at the start, lowers steadily into the hatch, gone below the coaming by 2.6 s
  const slabY = (t) => WY + 3.4 - 3.9 * ease((t - 0.1) / 2.6);
  timed.push((t) => {
    const on = v1(t);
    brigA.visible = der.visible = slab.visible = rope.visible = gang.visible = on;
    if (!on) return;
    const b = bob(t, 1, 0.25);
    brigA.position.y = b.y * 0.5; brigA.rotation.x = b.roll * 0.4;
    const y = slabY(t), sw = 0.05 * Math.sin(t * 2.1);
    slab.position.set(hook[0] + sw, y, hook[2]);
    slab.rotation.set(0, 0.3 + 0.08 * Math.sin(t * 1.4), sw);
    const top = y + 0.62, len = hook[1] - top;
    rope.scale.set(1, len, 1);
    rope.position.set(hook[0] + sw / 2, top + len / 2, hook[2]);
  });
  // rough slabs waiting on a sled
  const sled = G(M(rbox(2.4, 0.12, 1.2, 0.03), mapped(plankTex('#8a6a48', 13, 5), 0.85), { at: [0, 0.22, 0] }));
  for (const s of [1, -1]) sled.add(M(rbox(2.7, 0.1, 0.1, 0.04), iron(), { at: [0.1, 0.06, s * 0.5] }), M(new THREE.TorusGeometry(0.15, 0.05, 6, 10, Math.PI), iron(), { at: [1.3, 0.18, s * 0.5], rot: [0, 0, -Math.PI / 2] }));
  [[-0.6, 0.28, 0.1, 4], [0.5, 0.28, -0.1, 5], [-0.1, 0.72, 0.05, 6]].forEach(([x, y, z, s]) => sled.add(at(iceBlock(0.85, 0.5, { rough: true, seed: s }), x, y, z, s)));
  at(sled, -5.4, WY, -2.6, 0.2);
  g.add(sled);

  // Tudor on the brig's deck by the hatch, watching his ice go in; then he points south (out to sea, camera right)
  const deckY = brigA.userData.deckY;
  const tudor = add('tudor', TUDOR, { at: [-0.7, deckY(-0.7) + 0.02, SHIP_Z - 1.75], yaw: 0.12, face: 'calm' });
  tudor.at(-1).lookAt(() => [slab.position.x, slab.position.y + 0.3, slab.position.z], { dur: 2.3 }).face('smug');
  tudor.at(W.sailed - 0.15).point([40, 4, 60], { hand: 'R', hold: 1.5 }).lookAt([14, 4.5, 30], { dur: 1.4 });
  tudor.at(W.sailed).says(1.0);
  const hand1 = add('hand1', HAND1, { at: [1.85, deckY(1.85) + 0.02, SHIP_Z + 0.1], yaw: -1.0, face: 'stern' });
  hand1.at(-1).reach(() => [slab.position.x + 0.45, Math.max(slab.position.y + 0.3, deckY(0) + 0.95), slab.position.z + 0.2], { hand: 'R', hold: 2.4 }).lookAt(() => [slab.position.x, slab.position.y + 0.3, slab.position.z], { dur: 2.6 });
  hand1.at(2.75).lookAt(tudor, { dur: 1.2 }).nod(1);

  // ================= visit 4: the brig sails, the Gazette laughs =================
  const brigB = makeSailShip({ name: 'FAVORITE', sails: 'set', seed: 1 });
  g.add(brigB);
  const go = (t) => Math.max(0, t - CUT.s4 + 0.6); // she is already moving off as the shot opens
  const shipPos = (t) => { const s = go(t); return [2 + 0.55 * s * s + 1.2 * s, 0, SHIP_Z + 0.25 * s * s]; };
  timed.push((t) => {
    const on = v4(t);
    brigB.visible = on;
    if (!on) return;
    const p = shipPos(t), b = bob(t, 4, 0.5);
    brigB.position.set(p[0], b.y * 0.6, p[2]);
    brigB.rotation.set(b.roll * 0.6 + 0.03, -0.06 * go(t), b.pitch * 0.4);
    brigB.userData.setFill(0.75 + 0.2 * Math.sin(t * 1.7));
  });
  // a merchant on a barrel at the wharf edge reads the Gazette's joke, the brig sailing off behind him
  const paper = newspaper('BOSTON GAZETTE');
  g.add(paper);
  const RD = [-3.0, WY, -1.6], RYAW = -2.2;
  g.add(at(barrel(1, 77), RD[0], WY, RD[2] + 0.1));
  const reader = add('reader', READER, { at: RD, yaw: RYAW, face: 'calm' });
  reader.at(-1).sit({ seat: 0.78, at: RD, yaw: RYAW });
  cast.attach(paper, -1, reader.actor.sockets.handR, { pos: [-0.12, 0.08, 0.1], rot: [-0.25, 0.4, 0.1] });
  reader.at(-1).carry({ hand: 'R', carry: [0.2, -0.05, 0.62] });
  reader.at(CUT.s4 - 0.5).lookAt([RD[0] - 0.1, WY + 1.25, RD[2] - 0.7], { dur: W.joked - CUT.s4 + 0.4 });
  reader.at(W.joked - 0.05).laugh(1.5).says(1.3).lookAt([-7, 3.0, -4.6], { dur: 2.0 });
  reader.at(W.joked + 1.3).shakeHead(2).face('smug');
  reader.at(W.slippery - 0.2).says(0.6);

  // ================= visit 7: 1833, square blocks like bricks; the Tuscany's hold =================
  const TZ = 5.8, TX = -2;
  const tus = makeSailShip({ L: 30, B: 8, masts: [[9.6, 21], [-0.8, 23.5], [-9.8, 19]], name: 'TUSCANY', hull: '#1f2430', stripe: '#efe6d0', ports: 11, hatch: [2.2, 5.4, 1.35], hold: true, seed: 2, boat: false });
  at(tus, TX, 0, TZ);
  g.add(tus);
  // the hold, packed: blocks laid tight, a wall of tan bark down the sides
  const holdU = tus.userData.hold.userData, hx = (2.2 + 5.4) / 2;
  const packed = new THREE.Group();
  const S = 0.5;
  for (let ix = -3; ix <= 3; ix++) for (let iz = -2; iz <= 2; iz++) for (let iy = 0; iy < 3; iy++) packed.add(at(iceBlock(S, S, { seed: 40 + ix * 9 + iz * 3 + iy }), hx + ix * (S + 0.012), holdU.floor + iy * (S + 0.012), iz * (S + 0.012)));
  for (const s of [1, -1]) packed.add(M(rbox(4.2, 1.6, 0.45, 0.08), mapped(canvasTex(128, 128, (c, w, h) => { const rr = rng(3); c.fillStyle = '#8a5a34'; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${60 + rr() * 80},${36 + rr() * 40},${20 + rr() * 20},0.8)`; c.fillRect(rr() * w, rr() * h, 2 + rr() * 5, 1 + rr() * 3); } }), 1), { at: [hx, holdU.floor + 0.8, s * 1.55] }));
  tus.add(packed);
  tus.userData.cover.visible = false;
  // the wall of blocks on the wharf: two courses, laid like brickwork (the top course offset by half a block)
  const B7 = 0.46, STACK = [-5.6, -2.5]; // centre x, z
  const wall = new THREE.Group();
  for (let iy = 0; iy < 2; iy++) for (let ix = 0; ix < 9 - iy; ix++) for (let iz = 0; iz < 2; iz++) {
    if (iy === 1 && ix === 0 && iz === 0) continue; // the gap he fills
    const b = iceBlock(B7, B7, { seed: 60 + ix * 5 + iy * 17 + iz });
    b.position.set(STACK[0] + (ix - 4 + iy * 0.5) * (B7 + 0.01), WY + iy * (B7 + 0.01), STACK[1] + (iz - 0.5) * (B7 + 0.01));
    wall.add(b);
  }
  g.add(wall);
  // the one he lays: on a sled behind the end of the wall, then into the gap in the top course on "stacked"
  const lay = iceBlock(B7, B7, { seed: 99 });
  const SL = [STACK[0] - 2.75, STACK[1] - 1.05];
  at(lay, SL[0], WY + 0.26, SL[1]);
  g.add(lay);
  const sled7 = G(M(rbox(1.0, 0.1, 0.8, 0.03), mapped(plankTex('#8a6a48', 14, 5), 0.85), { at: [0, 0.2, 0] }));
  for (const s of [1, -1]) sled7.add(M(rbox(1.2, 0.08, 0.08, 0.03), iron(), { at: [0, 0.06, s * 0.33] }));
  at(sled7, SL[0], WY, SL[1]);
  g.add(sled7);
  // hay bales and bark sacks for the packing, waiting by the gangway
  const hay7 = [[0.6, -2.0, 0.2], [1.4, -2.3, -0.2], [1.0, -1.9, 0.1]].map(([x, z, ry], i) => at(hayBale(0.95, 0.46, 0.5, i + 3), x, WY + (i === 2 ? 0.46 : 0), z, ry));
  const sacks7 = [[2.6, -1.6], [3.1, -1.9], [2.8, -2.4]].map(([x, z], i) => at(sack('#8a6440'), x, WY, z, i));
  hay7.forEach((h) => g.add(h)); sacks7.forEach((s) => g.add(s));
  const gang7 = G(M(rbox(0.9, 0.08, 2.0, 0.02), mapped(plankTex('#a8865a', 10, 4), 0.85)));
  gang7.position.set(TX - 6.5, WY + 0.6, 0.6);
  gang7.rotation.x = -0.45;
  g.add(gang7);
  const GAP = [STACK[0] + (-4 + 0.5) * (B7 + 0.01), WY + B7 + 0.01, STACK[1] - 0.5 * (B7 + 0.01)]; // the space he fills
  const mason = add('mason', HAND1, { at: [SL[0] + 0.55, WY, SL[1] - 0.3], yaw: -1.2, face: 'calm' });
  mason.at(25.35).pickUp(lay, { hand: 'R', grip: { pos: [0, -0.05, 0.12], rot: [0, 0, 0] } });
  mason.at(W.suppliers - 0.1).walkTo([GAP[0], WY, STACK[1] - 0.98], { yaw: 0.05, speed: 1.2 });
  mason.at(W.stacked - 0.36).putDown(lay, GAP);
  mason.at(W.bricks - 0.2).lookAt([-3.5, 2.8, 2.5], { dur: 1.6 }).face('happy');
  // a second hand on the Tuscany's deck lowers a block into the hold on "cargo"
  const tDeck = tus.userData.deckY;
  const low = iceBlock(S, S, { seed: 120 });
  // he stands on the packed ice inside the hold, laying the next course
  const ICE_TOP = holdU.floor + 3 * (S + 0.012);
  at(low, hx + 0.45, ICE_TOP, -0.8);
  tus.add(low);
  void tDeck;
  const deckhand = add('deckhand', HAND2, { at: [TX + hx - 0.1, ICE_TOP, TZ + 0.1], yaw: 2.95, face: 'stern' });
  deckhand.at(W.cargo - 0.6).pickUp(low, { hand: 'R', dur: 0.45 }).then.putDown(low, [TX + hx - 0.65, ICE_TOP, TZ - 0.8], { dur: 0.45 });
  deckhand.at(30.65).lookAt([1.7, 4.5, 0.6], { dur: 1.3 }).face('happy');
  // older Tudor, hands on hips, proud of the wall
  const tudor33 = add('tudor33', TUDOR_OLD, { at: [-2.7, WY, -1.7], yaw: 0.55, face: 'smug' });
  tudor33.at(-1).handsOnHips().lookAt([STACK[0] + 1, WY + 0.8, STACK[1]], { dur: 3.0 });
  tudor33.at(W.y1833 - 0.2).lookAt([-2.2, 3.4, 1.2], { dur: 1.5 }).nod(1);
  tudor33.at(W.calcutta - 0.6).point([30, 5, 30], { hand: 'L', hold: 1.0 });
  timed.push((t) => {
    const on = v7(t);
    tus.visible = wall.visible = sled7.visible = gang7.visible = on;
    hay7.forEach((h) => { h.visible = on; }); sacks7.forEach((s) => { s.visible = on; });
    lay.visible = on;
    if (!on) return;
    const b = bob(t, 7, 0.2);
    tus.position.y = b.y * 0.4; tus.rotation.x = b.roll * 0.3;
  });

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: e.t < CUT.s7 ? '#f2f4f8' : '#c9b8a0', life: 0.5, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  dust.burst(W.stacked, [STACK[0] - 0.95, WY + B7 + 0.05, STACK[1] - 0.24], { count: 6, size: 0.3, color: '#eaf6fb', life: 0.6, spread: 0.35, opacity: 0.5, seed: 7 });
  const stars = glint([
    { at: (t) => [slab.position.x + 0.3, slab.position.y + 0.55, slab.position.z + 0.4], size: 0.7, t0: 0.55 },
    { at: (t) => [slab.position.x - 0.3, slab.position.y + 0.4, slab.position.z + 0.45], size: 0.5, t0: 1.6 },
    { at: [STACK[0] + 0.8, WY + 0.92, STACK[1] + 0.24], size: 0.6, t0: W.blocks },
    { at: [STACK[0] - 1.5, WY + 0.9, STACK[1] + 0.24], size: 0.45, t0: W.bricks - 0.1 },
    { at: [TX + hx + 0.6, 1.6, TZ + 0.5], size: 0.7, t0: W.cargo + 0.2 },
  ]);
  g.add(stars.g);

  const shots = [
    // ONE flight: on deck by the hatch, the slab swings down past Tudor into the hold; then up and out over the
    // starboard rail as he points south, to show the whole brig
    { name: 'boston 1806: pond ice into the brig', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN1, shadow: 22,
      T: [CUT.s1, 1.6, W.sailed, CUT.s2],
      pos: [[0.9, 4.5, 7.3], [0.6, 3.9, 7.1], [1.6, 5.0, 9.8], [7.5, 6.8, 19.5]],
      look: [[-0.3, 3.6, 3.4], [-0.4, 2.7, 2.9], [-0.5, 3.1, 2.6], [-0.5, 5.0, 3.5]],
      fov: [40, 40, 42, 50], focus: [4.8, 4.7, 7.4, 17.5], K: [70, 70, 90, 120], band: 0.04 },
    // ONE flight: wide on the brig sailing off, then in to the merchant laughing at the Gazette with her behind him
    { name: 'boston 1806: she sails south; the Gazette jokes', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: SUN4, shadow: 26,
      T: [CUT.s4, W.south, W.joked + 0.3, CUT.s5],
      pos: [[-10.5, 4.8, -8.6], [-8.8, 3.7, -6.4], [-6.9, 2.9, -4.4], [-6.3, 2.75, -3.9]],
      look: [[5, 5.5, 5.5], [1.5, 4.0, 3.0], [-2.3, 2.5, -1.0], [-2.6, 2.4, -1.1]],
      fov: [44, 40, 36, 33], focus: [16, 12, 5.0, 4.4], K: [110, 100, 80, 80], band: 0.04 },
    // ONE flight: low along the wall of blocks as the gap is filled, past old Tudor, then up over the rail to look down
    // into the packed hold
    { name: 'boston 1833: blocks like bricks; the Tuscany loads for Calcutta', from: CUT.s7, to: CUT.s8, in: 'flash', mood: SUN7, shadow: 26,
      T: [CUT.s7, W.stacked, W.y1833 + 0.2, W.cargo + 0.2, CUT.s8],
      pos: [[-4.9, 3.7, 1.7], [-5.6, 3.5, 1.2], [-1.6, 3.2, 1.3], [1.4, 4.4, 0.5], [1.8, 4.6, 0.7]],
      look: [[-6.8, 1.9, -2.9], [-7.0, 1.9, -3.0], [-2.8, 2.5, -1.6], [TX + 3.6, 2.2, TZ - 0.8], [TX + 3.6, 2.1, TZ - 0.7]],
      fov: [38, 36, 36, 40, 38], focus: [5.4, 5.1, 3.1, 5.6, 5.9], K: [70, 70, 70, 60, 60], band: 0.04 },
  ];
  const labels = [
    ['TO THE CARIBBEAN', { at: [-1.0, 6.4, 3.0], from: W.sailed, to: CUT.s2 - 0.04, size: 0.05 }],
    ['1806', { at: (t) => { const p = shipPos(t); return [p[0] - 2, 11, p[2]]; }, from: CUT.s4 + 0.15, to: W.newspaper, size: 0.055 }],
    ['SLIPPERY SPECULATION?', { at: [-3.1, WY + 2.3, -1.9], from: W.slippery, to: CUT.s5 - 0.04, size: 0.045, rim: '#ff6b5a' }],
    ['SQUARE BLOCKS', { at: [STACK[0] + 0.2, WY + 1.45, STACK[1]], from: W.blocks, to: W.y1833 - 0.2, size: 0.048, icon: 'tick' }],
    ['1833', { at: [-2.7, WY + 2.45, -1.7], from: W.y1833, to: W.cargo, size: 0.055 }],
    ['BOSTON TO CALCUTTA', { at: [TX + hx, 3.6, TZ], from: W.boston2, to: CUT.s8 - 0.04, size: 0.05 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      snow.visible = flakes.g.visible = t < CUT.s7;
      const show = { tudor: v1(t), hand1: v1(t), reader: v4(t), mason: v7(t), deckhand: v7(t), tudor33: v7(t) };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      paper.visible = v4(t);
      der.visible = v1(t);
      for (const f of timed) f(t);
      cast.update(t);
      sea.update(t); dust.update(t); stars.update(t); flakes.update(t); breath.update(t);
    },
  };
}
