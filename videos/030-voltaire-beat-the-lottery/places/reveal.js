// 030 place: the REVEAL. A dark showroom where the lottery is built as a toy, in ONE flight (CUT.s7):
//   left: a small bond on a plinth, and its cheap ticket (one coin);  right: a big bond, and its dear ticket (a tall
//   column of coins). Both tickets fly into the x-ray drum in the middle: one slip each. Then a stream of cheap slips
//   pours in from the group's side: more chances. Behind, a glass pot of gold rises as the state's chute tops it up.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex, glass } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xray } from '@kit/toy/labels.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { back } from '@kit/actor';
import { drawDrum, bondStack, bookTower, fleurTex, ticketTex, gold, ROYAL, SERIF } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

const STAGE = {
  sunDir: dir(16, 48), sun: '#f6eeff', sunI: 3.2,
  top: '#221c44', hor: '#5a4a8e', gnd: '#15122a', glow: 0.5, disc: 0, envI: 1.45,
  haze: '#1a1636', hazeD: 0.008, charTint: '#ece6ff', charShadow: [0.62, 0.6, 0.8],
  bloom: 0.85, exposure: 1.45, sat: 1.08,
};
const DRUM_Y = 0.42; // the drum's plinth
const DZ = -0.7; // the drum stands a little back
const SMALL = { x: -1.25, z: 1.0 }, CHEAPT = { x: -1.25, y: 1.42, z: 1.0 };
const BIG = { x: 1.25, z: 1.0 }, DEART = { x: 1.25, y: 1.86, z: 1.0 };
const POT = { x: 1.75, z: -1.9 };
const SRC = [-1.85, 1.55, -1.8]; // the group's ticket books: where the flood of cheap slips comes from
const FLY0 = W.either + 0.1, FLY1 = W.one - 0.1; // both tickets fly into the drum
const SPIN0 = W.one;
const FLOOD0 = W.cheap3 + 0.05, FLOOD1 = W.chances + 0.3, NFLOOD = 64;
const TOP0 = W.pot2 - 0.2, TOP1 = CUT.s8 - 0.1; // the state's coins fall into the pot

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy panels with a faint glowing grid; a soft back wall
  const floor = M(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#3c3670'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(190,170,255,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [30, 20] }), roughness: 0.22, metalness: 0.3 }), { rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(floor);
  const wallTex = canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2c2558'); gr.addColorStop(1, '#6a58a8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  g.add(M(new THREE.PlaneGeometry(60, 16), new THREE.MeshBasicMaterial({ map: wallTex, fog: false }), { at: [0, 8, -6], cast: false }));
  for (let i = 0; i < 22; i++) g.add(M(new THREE.SphereGeometry(0.05, 10, 8), glow('#ffe2a6', 2.2), { at: [-5 + i * 0.48, 0.06, 2.6], cast: false }));
  const plinth = (r, h, c = '#2e2860') => G(M(lathe([[0, 0], [r, 0], [r, h - 0.06], [r * 0.92, h], [0, h]], 40), paint(c, { roughness: 0.2 })), M(new THREE.TorusGeometry(r, 0.03, 8, 48), brass(0.18), { at: [0, h - 0.04, 0], rot: [Math.PI / 2, 0, 0] }));

  // ================= the drum, in x-ray, on its plinth =================
  g.add(at(plinth(1.5, DRUM_Y), 0, 0, DZ));
  const drum = drawDrum({ r: 0.8, len: 1.4, ax: 1.45, slips: 0 });
  drum.position.set(0, DRUM_Y, DZ);
  g.add(drum);
  const D = drum.userData;
  const drumMat = xray(D.spin, '#59d8ff', { gain: 0.9, fill: 0.04 });
  const AXY = DRUM_Y + D.ax; // the axle height in place space
  const angle = (t) => (t < SPIN0 ? 0 : (0.9 * (t - SPIN0) ** 2) / (1 + (t - SPIN0)));
  // slips inside: one gold (dear) and the cheap ones, tumbling at the bottom of the drum
  const slipGeo = rbox(0.2, 0.012, 0.1, 0.004, 1);
  const cheapM = paint('#6fd8ff', { roughness: 0.25, emissive: new THREE.Color('#1a6a8a') });
  const dearM = paint('#ffcf4a', { roughness: 0.2, emissive: new THREE.Color('#8a5a10') });
  const NC = NFLOOD + 1;
  const cheapIn = new THREE.InstancedMesh(slipGeo, cheapM, NC);
  cheapIn.castShadow = true;
  g.add(cheapIn);
  const dear = M(slipGeo, dearM);
  const dearFly = M(new THREE.BoxGeometry(0.44, 0.22, 0.014), [dearM, dearM, dearM, dearM, new THREE.MeshStandardMaterial({ map: ticketTex(4, { color: '#ffe08a' }), roughness: 0.35, emissive: new THREE.Color('#ffffff'), emissiveMap: ticketTex(4, { color: '#ffe08a' }), emissiveIntensity: 0.25 }), dearM]);
  g.add(dear, dearFly);
  const q = rng(17);
  const tumble = Array.from({ length: NC + 1 }, () => ({ ph: q() * TAU, u: q(), x: (q() - 0.5) * 1.1, lift: 0.3 + q() * 0.8, sp: 0.6 + q() * 0.8 }));
  const inside = (i, a, out) => {
    const s = tumble[i], th = Math.PI + s.lift * Math.sin(a * s.sp + s.ph) * 0.8 + 0.2 * Math.sin(a * 0.7 + s.ph), rr = D.r * (0.3 + 0.45 * s.u);
    out.position.set(s.x, AXY + Math.cos(th) * rr, DZ + Math.sin(th) * rr);
    out.rotation.set(a * 1.1 + s.ph, s.ph, a * 0.5 + i);
    out.scale.setScalar(1);
  };
  // where a slip flying from p0 into the drum is, k = 0..1 (an arc over the top, then down inside)
  const TOPIN = [0, AXY + D.r + 0.55, DZ];
  const _a = new THREE.Vector3(), _b = new THREE.Vector3();
  const flyPos = (p0, k, out) => {
    if (k < 0.75) { const u = k / 0.75; _a.set(...p0).lerp(_b.set(...TOPIN), u); _a.y += Math.sin(Math.PI * u) * 0.9; out.position.copy(_a); out.rotation.set(u * 6, 0.3, u * 3); out.scale.setScalar(1 - 0.55 * u); }
    else { const u = (k - 0.75) / 0.25; out.position.set(TOPIN[0], TOPIN[1] - u * (TOPIN[1] - AXY + D.r * 0.5), TOPIN[2]); out.rotation.set(6 + u * 3, 0.3, 3); out.scale.setScalar(0.45); }
  };
  const floodT = (i) => FLOOD0 + ((FLOOD1 - FLOOD0) * i) / (NFLOOD - 1);
  const _o = new THREE.Object3D();

  // ================= the two bonds and their tickets =================
  // the small bond: a thin bundle; the big bond: a tall one
  g.add(at(plinth(0.42, 0.9), SMALL.x, 0, SMALL.z), at(plinth(0.42, 0.9), BIG.x, 0, BIG.z));
  const small = bondStack({ w: 0.28, d: 0.36, h: 0.03, seed: 61 });
  at(small, SMALL.x, 0.9, SMALL.z, 0.3);
  g.add(small);
  const big = bondStack({ w: 0.46, d: 0.6, h: 0.42, seed: 62 });
  at(big, BIG.x, 0.9, BIG.z, -0.3);
  g.add(big);
  // ticket stands: a slim brass post with a cradle; the ticket sits in it; the price as coins beside it
  const cardGeo = new THREE.BoxGeometry(0.44, 0.22, 0.014);
  const cardMat = (tex, edge) => [matte(edge, 0.5), matte(edge, 0.5), matte(edge, 0.5), matte(edge, 0.5), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, emissive: new THREE.Color('#ffffff'), emissiveMap: tex, emissiveIntensity: 0.25 }), matte(edge, 0.5)];
  const cheap = M(cardGeo, cardMat(ticketTex(3, { color: '#d4f2ff' }), '#6fd8ff'));
  g.add(cheap);
  const coinGeo = cyl(0.06, 0.016, 20);
  const oneCoin = M(coinGeo, gold(0.16), { at: [SMALL.x + 0.6, 0.008, SMALL.z + 0.35] });
  g.add(oneCoin);
  const NCOL = 40;
  const column = new THREE.InstancedMesh(coinGeo, gold(0.16), NCOL);
  column.castShadow = true;
  g.add(column);
  const COL = [BIG.x - 0.6, 0, BIG.z + 0.35];
  const T_CHEAP = W.cheap2 - 0.1, T_DEAR = W.dear - 0.1;
  // the group's ticket books, on a plinth at the back left, where the flood comes from
  g.add(at(plinth(0.4, 0.75), SRC[0], 0, SRC[2]));
  const books = bookTower(5, 21, false);
  at(books, SRC[0], 0.75, SRC[2], 0.2);
  g.add(books);

  // ================= the pot and the state's chute =================
  g.add(at(plinth(0.62, 0.3), POT.x, 0, POT.z));
  const potGlass = M(lathe([[0.42, 0], [0.48, 0.1], [0.5, 0.8], [0.44, 1.0], [0.46, 1.05]], 40), glass('#dff2ff', 0.25), { at: [POT.x, 0.3, POT.z], cast: false });
  const goldFill = paint('#f6c35a', { roughness: 0.18, emissive: new THREE.Color('#4a3006') });
  const fill = M(cyl(0.45, 1, 40), goldFill, { at: [POT.x, 0.3, POT.z] });
  const heap = M(new THREE.SphereGeometry(0.45, 32, 10, 0, TAU, 0, Math.PI / 2), goldFill, { at: [POT.x, 0.3, POT.z], scale: [1, 0.25, 1] });
  g.add(fill, heap, potGlass);
  g.add(M(new THREE.TorusGeometry(0.47, 0.025, 8, 48), brass(0.18), { at: [POT.x, 1.36, POT.z], rot: [Math.PI / 2, 0, 0] }));
  const chute = new THREE.Group();
  chute.add(M(lathe([[0.06, 0], [0.08, 0.1], [0.3, 0.45], [0.32, 0.5]], 24), brass(0.18)), M(new THREE.PlaneGeometry(0.75, 0.32), mapped(signTex(['ÉTAT'], { w: 384, h: 160, bg: ROYAL, fg: '#f2c86a', border: '#f2c86a', font: SERIF }), 0.4), { at: [0, 0.85, 0], cast: false }));
  chute.add(M(cyl(0.02, 1.6, 8), steel(0.3), { at: [0.42, 0.6, 0] }));
  at(chute, POT.x, 2.35, POT.z);
  g.add(chute);
  const levelAt = (t) => 0.38 + 0.4 * ease((t - TOP0) / (TOP1 - TOP0));
  const NP = 50;
  const potCoins = new THREE.InstancedMesh(cyl(0.04, 0.012, 14), gold(0.14), NP);
  g.add(potCoins);
  const pq = rng(5), pc = Array.from({ length: NP }, (_, i) => ({ t0: TOP0 + ((TOP1 - TOP0 - 0.3) * i) / NP, dx: (pq() - 0.5) * 0.2, dz: (pq() - 0.5) * 0.2, sp: pq() * 9 }));

  // lights
  const f1 = new THREE.PointLight('#c8b8ff', 20, 16, 2); f1.position.set(-1.5, 4.0, 4.0);
  const f2 = new THREE.PointLight('#ffd8a8', 16, 14, 2); f2.position.set(2.2, 3.5, 3.5);
  g.add(f1, f2);

  // ================= time =================
  timed.push((t) => {
    const a = angle(t);
    D.update(t, a);
    drumMat.uniforms.uGain.value = 0.9 + 0.6 * Math.exp(-Math.max(0, t - FLY1) * 2) * (t > FLY1 ? 1 : 0);
    // the cheap ticket rises into its cradle on "cheap"; the dear one on "dear", with its coin column
    const kc = back(clamp01((t - T_CHEAP) / 0.3)), kd = back(clamp01((t - T_DEAR) / 0.3));
    const fly = clamp01((t - FLY0) / (FLY1 - FLY0));
    cheap.visible = t >= T_CHEAP && t < FLY0 + (FLY1 - FLY0) * 0.999;
    if (t < FLY0) { cheap.position.set(CHEAPT.x, 0.95 + (CHEAPT.y - 0.95) * kc + 0.03 * Math.sin(t * 2), CHEAPT.z); cheap.rotation.set(0, 0.1 * Math.sin(t * 1.3), 0); cheap.scale.setScalar(Math.max(0.01, Math.min(1, kc * 1.2))); }
    else flyPos([CHEAPT.x, CHEAPT.y, CHEAPT.z], ease(fly), cheap);
    dearFly.visible = t >= T_DEAR && t < FLY0 + (FLY1 - FLY0) * 0.999;
    if (t < FLY0) { dearFly.position.set(DEART.x, 1.35 + (DEART.y - 1.35) * kd + 0.03 * Math.sin(t * 2 + 1), DEART.z); dearFly.rotation.set(0, 0.1 * Math.sin(t * 1.3 + 1), 0); dearFly.scale.setScalar(Math.max(0.01, Math.min(1, kd * 1.2))); }
    else flyPos([DEART.x, DEART.y, DEART.z], ease(fly), dearFly);
    // the dear ticket's price: a column of coins that stacks up on "dear"
    const nCol = t < T_DEAR ? 0 : Math.min(NCOL, Math.floor(((t - T_DEAR) / 0.5) * NCOL));
    for (let i = 0; i < nCol; i++) { _o.position.set(COL[0] + 0.004 * Math.sin(i * 2.1), 0.008 + i * 0.017, COL[2] + 0.004 * Math.cos(i * 1.7)); _o.rotation.set(0, i, 0); _o.updateMatrix(); column.setMatrixAt(i, _o.matrix); }
    column.count = nCol; column.instanceMatrix.needsUpdate = true;
    oneCoin.visible = t >= T_CHEAP;
    oneCoin.scale.setScalar(Math.max(0.01, kc));
    // inside the drum: the dear slip and the first cheap one after they land, then the flood
    dear.visible = t >= FLY1;
    if (dear.visible) inside(NC, a, dear);
    let n = 0;
    if (t >= FLY1) { inside(0, a, _o); _o.updateMatrix(); cheapIn.setMatrixAt(n++, _o.matrix); }
    for (let i = 0; i < NFLOOD; i++) {
      const ti = floodT(i), k = (t - (ti - 0.7)) / 0.7;
      if (k < 0) continue;
      if (k < 1) { flyPos(SRC.map((v, j) => v + (j === 1 ? 0.45 : 0)), k, _o); _o.scale.setScalar(0.45); }
      else inside(i + 1, a, _o);
      _o.updateMatrix(); cheapIn.setMatrixAt(n++, _o.matrix);
    }
    cheapIn.count = n; cheapIn.instanceMatrix.needsUpdate = true;
    // the pot
    const lv = levelAt(t);
    fill.scale.y = lv; heap.position.y = 0.3 + lv;
    let m = 0;
    for (const c of pc) {
      const a2 = t - c.t0, fall = 2.3 - (0.3 + lv), dur = Math.sqrt((2 * fall) / 9.8);
      if (a2 < 0 || a2 > dur) continue;
      _o.position.set(POT.x + c.dx, 2.33 - 4.9 * a2 * a2, POT.z + c.dz); _o.rotation.set(c.sp + a2 * 8, 0, a2 * 6); _o.updateMatrix();
      potCoins.setMatrixAt(m++, _o.matrix);
    }
    potCoins.count = m; potCoins.instanceMatrix.needsUpdate = true;
  });
  const stars = glint([{ at: [0, AXY + D.r + 0.1, DZ + 0.3], size: 0.6, t0: FLY1 + 0.05 }, { at: [DEART.x + 0.2, DEART.y + 0.1, DEART.z + 0.05], size: 0.4, t0: W.dear + 0.2 }, { at: [POT.x, 1.4, POT.z + 0.4], size: 0.5, t0: W.state2 + 0.2 }]);
  const pf = puffs();
  g.add(stars.g, pf.g);
  pf.burst(W.small, [SMALL.x, 0.98, SMALL.z], { count: 5, size: 0.2, color: '#d8ccff', life: 0.6, spread: 0.3, opacity: 0.35, seed: 3 });
  pf.burst(W.big, [BIG.x, 1.36, BIG.z], { count: 6, size: 0.25, color: '#d8ccff', life: 0.6, spread: 0.35, opacity: 0.35, seed: 4 });
  timed.push((t) => { stars.update(t); pf.update(t); });

  const shots = [{
    name: 'reveal: cheap ticket, dear ticket, one slip each, more chances, a pot topped up', from: CUT.s7, to: CUT.s8, in: 'flash', mood: STAGE, shadow: 9, hazeD: 0.008, band: 0.05,
    T: [CUT.s7, W.trick, W.bond + 0.2, W.ticket2, W.bond2 + 0.2, W.dear + 0.2, W.one, W.draw + 0.2, W.chances, W.state2, CUT.s8],
    pos: [[0.0, 2.8, 8.6], [0.0, 2.6, 7.8], [-1.25, 1.9, 4.6], [-1.2, 1.85, 4.4], [1.25, 2.1, 4.8], [1.2, 2.1, 4.6], [0.0, 2.5, 5.6], [-0.2, 2.4, 5.3], [-0.4, 2.5, 5.4], [1.9, 2.6, 2.4], [1.95, 2.55, 2.2]],
    look: [[0.0, 1.5, -0.3], [0.0, 1.5, -0.3], [-1.25, 1.15, 1.0], [-1.25, 1.2, 1.0], [1.25, 1.45, 1.0], [1.25, 1.45, 1.0], [0.0, 1.9, -0.7], [-0.1, 1.85, -0.7], [-0.4, 1.8, -0.8], [1.75, 1.15, -1.9], [1.75, 1.15, -1.9]],
    fov: [38, 37, 33, 33, 33, 33, 36, 35, 36, 34, 33], focus: [8.9, 8.1, 3.7, 3.5, 3.9, 3.7, 6.3, 6.0, 6.2, 4.6, 4.4], K: 55,
  }];
  const labels = [
    ['SMALL BOND', { at: [SMALL.x, 1.85, SMALL.z], from: W.small, to: W.cheap2 - 0.12, size: 0.05 }],
    ['CHEAP TICKET', { at: [SMALL.x, 1.85, SMALL.z], from: W.cheap2, to: W.big - 0.2, size: 0.05, rim: '#6fd8ff' }],
    ['BIG BOND', { at: [BIG.x, 2.3, BIG.z], from: W.big, to: W.dear - 0.12, size: 0.05 }],
    ['DEAR TICKET', { at: [BIG.x, 2.3, BIG.z], from: W.dear, to: W.either - 0.1, size: 0.05, rim: '#ffcf4a', icon: 'tri' }],
    ['ONE SLIP EACH', { at: [0, AXY + D.r + 0.75, DZ], from: W.one, to: W.cheap3 - 0.1, size: 0.055, rim: '#ffffff' }],
    ['MORE CHANCES', { at: [-0.2, AXY + D.r + 0.75, DZ], from: W.more, to: W.pot2 - 0.3, size: 0.058, rim: '#6fd8ff', icon: 'tick' }],
    ['+ STATE MONEY', { at: [POT.x, 1.85, POT.z + 0.3], from: W.state2 - 0.05, to: CUT.s8 - 0.03, size: 0.05, rim: '#f6c35a', icon: 'tri' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
