// 045 place: the REVEAL. A dark showroom with two glossy models side by side, in ONE flight (CUT.s9):
//   left   a block of ship timber cut open, the top half see-through: a shipworm in its burrow, two hard shell
//          valves at its head rasping the wood away as it goes forward
//   right  a toy model of the tunnel (a fifth of full size): the iron shield at the front holding up the ground (arrows
//          press on it and stop), moving forward; behind it the bricklayers line the space it leaves, ring by ring
// The flight ends close on the brick lining; the last line ("And it all started with a worm.") is the loop shot on the quay.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { xray, xrayMat } from '@kit/toy/labels.js';
import { makeCast, makeStickman, ease, back } from '@kit/actor';
import { BRICKIE, MINERS, TW, TH, SD, CW, CH, makeShield, shipworm, ringGeo, brickTex, earthTex, boredTimberTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(22, 50), sun: '#e6ecff', sunI: 3.0,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.9, exposure: 1.05, sat: 1.1,
};
const WZ = 3.2, TZ = -3.0, PLINTH = 0.8; // the worm exhibit in front, the tunnel model behind it (both bore toward -z)
const S = 0.2; // the tunnel model's scale
const GO0 = W.crept - 0.2, GO1 = W.behind + 0.3, RUN = 3.6; // the shield moves RUN m (full size) between GO0 and GO1
const RD = 0.6; // a ring of the lining, full size
const prog = (t) => ease((t - GO0) / (GO1 - GO0));
const MZ = -0.4; // the model's place on its plinth

function plinth(w, d) {
  return G(M(rbox(w, PLINTH, d, 0.06), paint('#22346a', { roughness: 0.2 }), { at: [0, PLINTH / 2, 0] }), M(rbox(w + 0.06, 0.05, d + 0.06, 0.02), brass(0.2), { at: [0, PLINTH, 0] }), M(rbox(w + 0.1, 0.06, d + 0.1, 0.02), brass(0.2), { at: [0, 0.03, 0] }));
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor of dark glossy panels, a navy backdrop
  g.add(M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 30), matte('#0b1024', 1), { at: [0, 15, -14], cast: false }));
  // a warm spot over each exhibit
  for (const z of [WZ, TZ]) { const pl = new THREE.PointLight('#ffe2b8', 14, 9, 2); pl.position.set(1.6, 3.6, z + 0.6); g.add(pl); }
  const front = new THREE.PointLight('#fff0d8', 7, 7, 2); front.position.set(1.4, 3.4, TZ - 3.0); g.add(front);

  // ================= the worm in the timber =================
  const wx = new THREE.Group();
  wx.position.set(0, 0, WZ);
  g.add(wx);
  wx.add(plinth(1.5, 4.2));
  const BW = 1.1, BH = 0.55, BL = 3.8, TOP = PLINTH + BH; // the bottom half of the block; the worm lies on its cut face
  const wood = new THREE.MeshStandardMaterial({ map: boredTimberTex(8, 18), roughness: 0.75 });
  wx.add(M(rbox(BW, BH, BL, 0.03), wood, { at: [0, PLINTH + BH / 2, 0] }));
  // the cut face: wood grain with old burrows, and the burrow this worm has made so far (it grows behind the head)
  wx.add(M(new THREE.PlaneGeometry(BW - 0.04, BL - 0.04), mapped(canvasTex(256, 768, (c, w, h) => {
    c.fillStyle = '#c99a62'; c.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(120,80,40,${0.2 + r() * 0.3})`; c.lineWidth = 1 + r() * 3; const x = r() * w; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 10, h * 0.3, x - 10, h * 0.6, x + (r() - 0.5) * 20, h); c.stroke(); }
    for (const [x, y0, y1] of [[40, 60, 420], [215, 300, 760], [60, 520, 740]]) { c.strokeStyle = '#3a2414'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y0); c.bezierCurveTo(x + 20, (y0 + y1) / 2, x - 20, (y0 + y1) / 2, x + 6, y1); c.stroke(); }
  }), 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, TOP + 0.002, 0], cast: false }));
  const groove = M(new THREE.PlaneGeometry(0.3, 1), matte('#24160c', 0.9), { rot: [-Math.PI / 2, 0, 0], cast: false });
  wx.add(groove);
  // the top half, see-through
  const top = M(rbox(BW, BH, BL, 0.03), xrayMat('#ffc46a', { gain: 0.9, fill: 0.05 }), { at: [0, TOP + BH / 2 + 0.005, 0], cast: false });
  wx.add(top);
  const worm = shipworm({ len: 2.3, r: 0.13 });
  wx.add(worm);
  const W_Z0 = 1.55; // where the worm's tail sits at the start; its head is 2.3 m further toward -z
  const wormZ = (t) => W_Z0 - 0.35 * ease((t - W.shipworm2) / (W.shell + 0.6 - W.shipworm2)) - 0.25 * prog(t);
  const chips = puffs();
  wx.add(chips.g);
  for (let k = 0; k < 22; k++) { const tk = W.shipworm2 + k * 0.5; chips.burst(tk, [0, TOP + 0.12, wormZ(tk) - 2.3 - 0.18], { count: 5, size: 0.08, color: ['#e9c48a', '#c99a62'], life: 0.9, spread: 0.25, rise: 0.15, opacity: 0.85, seed: 70 + k }); }
  timed.push((t) => {
    const z = wormZ(t);
    worm.position.set(0, TOP + 0.1, z);
    worm.userData.rasp(0.55 * Math.sin(t * 7) * (0.7 + 0.3 * Math.sin(t * 2.3)));
    // the groove runs from the old end of the block to just behind the head
    const z0 = BL / 2 - 0.05, z1 = z - 2.3 + 0.1;
    groove.scale.y = z0 - z1; groove.position.set(0, TOP + 0.004, (z0 + z1) / 2);
    chips.update(t);
  });

  // ================= the tunnel model =================
  const tx = new THREE.Group();
  tx.position.set(0, 0, TZ);
  g.add(tx);
  tx.add(plinth(3.2, 5.0));
  const model = new THREE.Group();
  model.position.set(0, PLINTH + 0.6 * S + 0.02, MZ);
  model.scale.setScalar(S);
  tx.add(model);
  // the shield and its boards; a bed of earth under it; the earth in front of it and over it, see-through
  const shield = makeShield({ seed: 6, lamps: false, numbers: false });
  model.add(shield);
  model.add(M(rbox(TW + 4, 1.6, 22, 0.1), mapped(earthTex('#7a6046', 41, { grit: '#4a3a2e' }), 0.9), { at: [0, -0.6 - 0.8, 3] }));
  const ground = M(rbox(TW + 4, TH + 3.2, 3.5, 0.2), xrayMat('#ffb070', { gain: 0.3, fill: 0.02 }), { at: [0, (TH + 3.2) / 2 - 0.6, -SD - 1.8], cast: false });
  model.add(ground);
  // on "iron shield" a cool glowing outline of the shield's frames lights up over it, then fades
  const glowShield = shield.clone(true);
  const gm = xray(glowShield, '#8fe0ff', { gain: 1.4, fill: 0.06 });
  glowShield.scale.setScalar(1.015);
  model.add(glowShield);
  // the rings of brick: each appears as the shield moves off it
  const bt = brickTex('#c46a40', 33, 8); bt.repeat.set(0.35, 0.35);
  const bt2 = brickTex('#d07a4a', 34, 8); bt2.repeat.set(0.35, 0.35);
  const rg = ringGeo(RD - 0.04, true); // cut away down the right passage, so the bricklayers show
  const rings = [];
  for (let k = 0; k < 30; k++) {
    const m = M(rg, new THREE.MeshStandardMaterial({ map: k % 2 ? bt : bt2, roughness: 0.6 }), { at: [0, 0, 0.45 + k * RD - RUN] });
    model.add(m);
    rings.push(m);
  }
  // arrows of the ground pressing in on the shield's top and face, and stopping there
  const arrowM = glow('#ff6a3c', 2.6);
  const arrow = () => G(M(cyl(0.12, 1.4, 10), arrowM, { at: [0, 1.0, 0], cast: false }), M(new THREE.ConeGeometry(0.34, 0.6, 12), arrowM, { at: [0, 0.0, 0], rot: [Math.PI, 0, 0], cast: false }));
  const arrows = [];
  for (const x of [-4, -1.5, 1.5, 4]) { const a = arrow(); model.add(a); arrows.push({ a, kind: 'top', x }); }
  for (const [x, y] of [[-3, 1.4], [0, 3.6], [3, 1.4]]) { const a = arrow(); model.add(a); arrows.push({ a, kind: 'face', x, y }); }
  // two little bricklayers behind the shield, laying the next ring. They are built small (D = 0.6 * S) on an unscaled
  // group at the model's place, so their ink line keeps its weight; positions are model positions times S.
  const crew = new THREE.Group();
  crew.position.copy(model.position);
  tx.add(crew);
  const cast = makeCast(crew);
  const m = (x, y, z) => [x * S, y * S, z * S];
  // they stand in the open passage facing out of the cut (toward us) and tap the new rings in beside them
  const bk1 = cast.add('bk1', makeStickman({ ...BRICKIE, D: 0.6 * S }), { at: m(1.6, 0, 1.4), yaw: Math.PI / 2, face: 'happy' });
  const bk2 = cast.add('bk2', makeStickman({ ...BRICKIE, D: 0.6 * S, costume: { kind: 'overalls', denim: '#5a6f8a', shirt: '#e8dcc0', kerchief: '#c44140' } }), { at: m(3.0, 0, 2.6), yaw: Math.PI / 2 + 0.3, face: 'happy' });
  const shZ = (t) => -RUN * prog(t);
  // three little miners in the right passage's cells, digging at their boards from "each miner" (QA r1-12). They stand on
  // a group that moves with the shield, so they creep forward with it.
  const cells = new THREE.Group();
  crew.add(cells);
  const cellCast = makeCast(cells);
  const cellX = (i) => -TW / 2 + (i + 0.5) * CW;
  const diggers = [[7, 0], [8, 0], [8, 1]].map(([i, k], n) => {
    const r = cellCast.add('dig' + n, makeStickman({ ...MINERS[n % 4], D: 0.6 * S }), { at: m(cellX(i), k ? k * CH + 0.05 : 0.02, -1.25), yaw: Math.PI + (n % 2 ? 0.5 : -0.5), face: 'stern' });
    r.at(W.miner - 0.4).hammer(m(cellX(i), (k ? k * CH : 0) + 1.0, -1.9), { times: Array.from({ length: 9 }, (_, j) => W.miner + 0.05 + j * 0.42 + n * 0.13), hand: n % 2 ? 'L' : 'R', lift: 0.5 });
    return r;
  });
  const CAM = [2.5, 0.76, 0.8]; // where the camera is during the lining, in the crew group's space
  bk1.at(W.bricklayers - 0.3).tap(m(1.5, 1.2, 0.5), [W.lined, W.lined + 0.45, W.space, W.space + 0.45], { hand: 'L', lift: 0.3 }).lookAt(CAM, { dur: 2.6 });
  bk2.at(W.bricklayers - 0.2).tap(m(2.8, 1.1, 1.7), [W.lined + 0.2, W.lined + 0.65, W.space + 0.2, W.space + 0.65], { hand: 'L', lift: 0.3 }).lookAt(CAM, { dur: 2.6 });
  bk2.at(W.behind + 0.2).nod(0.8).face('happy');
  timed.push((t) => {
    const z = shZ(t);
    shield.position.z = z;
    glowShield.position.z = z;
    const gk = Math.max(0, Math.min(1, (t - W.shield + 0.1) / 0.2)) * (1 - Math.max(0, Math.min(1, (t - W.held - 0.2) / 0.6)));
    glowShield.visible = gk > 0.01;
    gm.uniforms.uOpacity.value = gk;
    ground.position.z = z - SD - 1.8;
    rings.forEach((m, k) => { const rz = 0.45 + k * RD - RUN; m.visible = rz >= z + 0.45 - 1e-3; m.scale.z = m.visible ? Math.min(1, (rz - z - 0.45) / 0.12 + 0.2) : 1; });
    // boards wobble as the ground pushes, and the arrows come in and stop at the iron
    const push = ease((t - W.held + 0.3) / 0.5) * (1 - 0.5 * ease((t - W.ground2 - 0.6) / 0.8));
    for (const o of arrows) {
      const k = back((t - W.held + 0.3 - (o.kind === 'face' ? 0.15 : 0)) / 0.45), bounce = 0.25 * Math.sin((t - W.held) * 9) * Math.exp(-Math.max(0, t - W.held) * 3);
      o.a.visible = push > 0.02;
      if (o.kind === 'top') { o.a.position.set(o.x, TH + 0.25 + 3.2 * (1 - k) + bounce, z - SD / 2); o.a.rotation.set(0, 0, 0); }
      else { o.a.position.set(o.x, o.y, z - SD - 0.25 - 3.2 * (1 - k) - bounce); o.a.rotation.set(-Math.PI / 2, 0, 0); }
      o.a.scale.setScalar(push);
    }
    cells.position.z = z * S;
    cellCast.update(t);
    cast.update(t);
  });

  const shots = [
    { name: 'reveal: the shipworm, the shield, the brick lining', from: CUT.s9, to: CUT.back, in: 'cut', mood: STAGE, shadow: 12, hazeD: 0.012,
      T: [CUT.s9, W.wood, W.brunel3, W.iron + 0.3, W.dug, W.ground2, W.forward, W.space, CUT.back],
      // (QA r1-10, r1-13: everything is seen looking toward -z, the worm in front and the model behind it, so the
      // camera pushes past the worm onto the model's cut-away right side instead of swinging round)
      pos: [[2.6, 2.6, 5.4], [1.9, 2.2, 4.0], [1.8, 2.15, 3.8], [2.9, 2.8, 1.2], [2.4, 2.2, -1.4], [2.3, 2.25, -1.7], [2.5, 1.95, -2.2], [2.4, 1.7, -2.6], [2.3, 1.68, -2.75]],
      look: [[0, 1.45, 2.4], [0, 1.5, 2.2], [0, 1.5, 2.15], [0.2, 1.5, -2.2], [0.2, 1.3, -3.4], [0.2, 1.3, -3.5], [0.3, 1.15, -3.3], [0.35, 1.1, -3.4], [0.35, 1.1, -3.45]],
      fov: [34, 32, 32, 36, 32, 30, 30, 30, 30], focus: [4.4, 2.8, 2.6, 3.9, 3.0, 3.0, 2.4, 2.2, 2.1], K: 60, band: 0.06 },
  ];
  const tl = (x, y, z) => [x * S, PLINTH + 0.6 * S + 0.02 + y * S, TZ + MZ + z * S];
  const labels = [
    ['HARD SHELL', { at: (t) => [0, TOP + 0.36, WZ + wormZ(t) - 2.3], from: W.shell - 0.05, to: W.brunel3 - 0.05, size: 0.05 }],
    ['IRON SHIELD', { at: (t) => tl(1.0, TH - 1.2, shZ(t) - 1), from: W.iron, to: W.cells - 0.1, size: 0.05 }],
    ['SPLIT INTO CELLS', { at: (t) => tl(1.0, TH - 1.6, shZ(t) - 1), from: W.cells - 0.05, to: W.held - 0.1, size: 0.045 }],
    ['HOLDS BACK THE GROUND', { at: (t) => tl(1.0, TH - 2.4, shZ(t) - 1), from: W.held, to: W.forward - 0.1, size: 0.045, icon: 'tick' }],
    ['BRICK LINING', { at: (t) => tl(0, TH + 1.6, shZ(t) + 3), from: W.lined, to: CUT.back - 0.05, size: 0.05 }],
  ];
  return {
    g, shots, labels,
    update(t) { for (const f of timed) f(t); },
  };
}
