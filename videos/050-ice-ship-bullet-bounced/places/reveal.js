// 050 place: the REVEAL (CUT.reveal to CUT.back). A dark studio with two giant blocks, each built of glassy ice crystals
// (hexagonal columns packed side by side), in ONE flight staged in depth:
//   near   PLAIN ICE (left): a glowing crack runs straight across it ("a crack runs straight through it"), and the block
//          splits apart in a burst of chips ("so the block shatters")
//   far    PYKRETE (right, behind): the same crystals with brown wood fibres lying between them and the bullet's dent in
//          its face; a crack starts at the dent, hits a fibre and has to go round it, reaches another, slows and dies out
// The camera pushes on the plain block, then past it to the pykrete and in on the crack.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, rng } from '@kit/toy/parts.js';
import { placeOn } from '@kit/toy/anchors.js';
import { dir } from '@kit/toy/env.js';
import { shatter, puffs, glint } from '@kit/toy/fx.js';
import { ease } from '@kit/actor';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(35, 50), sun: '#fff2e0', sunI: 2.6,
  top: '#16204a', hor: '#3a4f96', gnd: '#10142c', glow: 0.5, disc: 0, envI: 1.4,
  haze: '#121a3a', hazeD: 0.008, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.8, exposure: 1.1, sat: 1.1,
};
const BW = 1.8, BH = 1.8, BD = 0.9, PL = 0.3; // block size, plinth height
const A = [-0.55, 0, 1.3], B = [0.75, 0, -1.9];
const R = 0.125, GAP = 0.018;
const sm = (a, b, t) => ease((t - a) / (b - a));

// a block of hexagonal crystal columns, w x h in the face, d deep; returns { g, cells: [{ m, x, y }] } in block space
// (face centre at x = 0, base at y = 0, front face at z = d/2)
function crystalBlock({ kind, seed }) {
  const g = new THREE.Group(), r = rng(seed), cells = [];
  const mats = (kind === 'ice' ? ['#bfe4f4', '#cdebf7', '#b2dcef', '#d8f0fa'] : ['#dfe6e6', '#e8ecea', '#d4dcdc', '#eef0ec']).map((c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.8, emissive: kind === 'ice' ? '#4a86a8' : '#6a7a7a', emissiveIntensity: 0.12 }));
  const cols = Math.floor(BW / (1.5 * R)), rows = Math.floor(BH / (Math.sqrt(3) * R));
  const ox = -((cols - 1) * 1.5 * R) / 2, oy = (BH - (rows - 0.5) * Math.sqrt(3) * R) / 2 + (Math.sqrt(3) * R) / 2;
  for (let c = 0; c < cols; c++) for (let k = 0; k < rows; k++) {
    const x = ox + c * 1.5 * R, y = oy + k * Math.sqrt(3) * R + (c % 2 ? (Math.sqrt(3) * R) / 2 : 0);
    if (y > BH - R * 0.6) continue;
    const len = BD + r() * 0.07;
    const geo = new THREE.CylinderGeometry(R - GAP / 2, R - GAP / 2, len, 6).rotateX(Math.PI / 2);
    const m = M(geo, mats[Math.floor(r() * mats.length)], { at: [x, y, len / 2 - BD / 2] });
    g.add(m);
    cells.push({ m, x, y, z: len / 2 - BD / 2, len });
  }
  // a dark core behind the columns, so the gaps read as grain boundaries
  g.add(M(new THREE.BoxGeometry(BW - 0.1, BH - 0.1, BD - 0.2), matte(kind === 'ice' ? '#1d3a52' : '#3a3430', 0.6), { at: [0, BH / 2, 0] }));
  return { g, cells };
}
// a tube along points that can be drawn growing (drawRange by tubular segment)
function growTube(points, r, mat, segs = 160) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const geo = new THREE.TubeGeometry(curve, segs, r, 6, false);
  const m = M(geo, mat, { cast: false });
  m.userData.floats = true;
  // the chord-length share of each input point along the curve, for timing the waypoints
  const L = [0];
  for (let i = 1; i < points.length; i++) L.push(L[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1], points[i][2] - points[i - 1][2]));
  return { m, curve, share: L.map((x) => x / L[L.length - 1]), show(u) { m.geometry.setDrawRange(0, 36 * Math.max(0, Math.round(segs * u))); m.visible = u > 0.002; } };
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // dark glossy floor, a navy backdrop, warm spots and a cold rim light
  g.add(M(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [30, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(40, 16), matte('#1c2752', 1), { at: [0, 8, -8], cast: false }));
  for (const [x, z] of [[-1.5, 4.5], [1.8, 1.5]]) { const pl = new THREE.PointLight('#ffe8c8', 14, 9, 2); pl.position.set(x, 3.6, z); g.add(pl); }
  const rim = new THREE.PointLight('#9fd0ff', 10, 8, 2); rim.position.set(3.5, 2.4, -3.5); g.add(rim);

  // ---- the plinths and the two blocks ----
  const plinth = (p, label, rimCol) => {
    const pg = new THREE.Group();
    pg.add(M(rbox(BW + 0.4, PL, BD + 0.4, 0.04), paint('#22346a', { roughness: 0.2 }), { at: [0, PL / 2, 0] }));
    pg.add(M(rbox(BW + 0.46, 0.04, BD + 0.46, 0.015), brass(0.2), { at: [0, PL, 0] }), M(rbox(BW + 0.5, 0.05, BD + 0.5, 0.015), brass(0.2), { at: [0, 0.025, 0] }));
    pg.add(M(new THREE.PlaneGeometry(0.9, 0.16), mapped(canvasTex(512, 92, (c, w, h) => { c.fillStyle = rimCol; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1410'; c.font = 'bold 54px Arial Black, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, w / 2, h / 2 + 3); }), 0.4, { metalness: 0.4 }), { at: [0, PL * 0.5, (BD + 0.4) / 2 + 0.003], cast: false }));
    at(pg, p[0], 0, p[2]);
    g.add(pg);
  };
  plinth(A, 'PLAIN ICE', '#d9b25a'); plinth(B, 'PYKRETE', '#d9b25a');
  const blockA = crystalBlock({ kind: 'ice', seed: 3 }), blockB = crystalBlock({ kind: 'pyk', seed: 5 });
  g.add(blockA.g, blockB.g);
  placeOn(blockA.g, PL + 0.02, A[0], A[2]); placeOn(blockB.g, PL + 0.02, B[0], B[2]);
  const BYA = blockA.g.position.y, BYB = blockB.g.position.y; // (the blocks' bases, sitting on the plinths)
  const FRONT = BD / 2 + 0.075; // a little in front of the longest column

  // ---- plain ice: the crack runs straight across, the block splits ----
  const crackY = (x) => 1.02 + 0.32 * (x / (BW / 2)) + 0.012 * Math.sin(x * 23); // (block space: a straight, slightly tilted line)
  const ptsA = [];
  for (let i = 0; i <= 24; i++) { const x = -BW / 2 - 0.02 + (i / 24) * (BW + 0.04); ptsA.push([x, crackY(x), FRONT]); }
  const hot = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), fog: false });
  const hotA = hot('#ff5a3a', 4.5), hotB = hot('#ff5a3a', 4.5);
  const crA = growTube(ptsA, 0.014, hotA);
  blockA.g.add(crA.m);
  const CA0 = W.crack - 0.05, CA1 = W.through + 0.25, SPLIT = W.shatters2 - 0.08;
  const tipA = M(new THREE.SphereGeometry(0.035, 12, 10), hot('#ffd0a0', 6), { cast: false }); tipA.userData.floats = true; blockA.g.add(tipA);
  timed.push((t) => {
    const u = sm(CA0, CA1, t);
    crA.show(u);
    tipA.visible = u > 0.01 && u < 0.999;
    if (tipA.visible) tipA.position.copy(crA.curve.getPointAt(u));
    hotA.color.set('#ff5a3a').multiplyScalar(4.5 * (1 - 0.7 * sm(SPLIT + 0.3, SPLIT + 1.5, t)));
    // the split: columns above the crack go up-right, those below down-left; both halves tip apart
    const k = sm(SPLIT, SPLIT + 0.35, t);
    for (const c of blockA.cells) {
      const up = c.y > crackY(c.x);
      c.m.position.set(c.x + (up ? 0.1 : -0.1) * k, c.y + (up ? 0.12 : -0.02) * k, c.z + (up ? 0.04 : 0.02) * k);
      c.m.rotation.z = (up ? -0.06 : 0.03) * k * (c.x + 1);
    }
    crA.m.position.set(0, 0.05 * k, 0.03 * k);
  });
  const sh = shatter(); g.add(sh.g);
  sh.burst(SPLIT, [A[0] - BW / 2, BYA + crackY(-BW / 2), A[2] + FRONT - 0.05], { count: 160, size: 0.06, speed: 1.8, life: Infinity, floor: PL + 0.04, seed: 9, dust: 8, dustSize: 0.5, along: [BW, crackY(BW / 2) - crackY(-BW / 2), 0], dir: [0, 0.3, 1], cone: 0.8 });
  timed.push((t) => sh.update(t));

  // ---- pykrete: the fibres, the dent, the crack that goes round a fibre and dies ----
  const fibreM = paint('#8a5a2e', { roughness: 0.45, clearcoat: 0.4 }), fibreM2 = paint('#a8743e', { roughness: 0.45, clearcoat: 0.4 });
  const fz = FRONT - 0.035;
  const fibres = [];
  const r = rng(21);
  // fibres wander through the grooves: mostly across, some on a slant
  const fibrePaths = [
    [[-0.92, 1.38], [-0.55, 1.22], [-0.2, 1.02], [0.15, 0.96], [0.5, 1.05], [0.92, 0.98]], // F1: the one the crack hits
    [[-0.9, 0.62], [-0.4, 0.74], [-0.05, 0.62], [0.35, 0.7], [0.92, 0.55]], // F2: where it dies
    [[-0.9, 1.62], [-0.3, 1.66], [0.3, 1.55], [0.9, 1.68]],
    [[-0.9, 0.3], [-0.2, 0.22], [0.5, 0.36], [0.92, 0.25]],
    [[-0.6, 1.75], [-0.75, 1.2], [-0.62, 0.7], [-0.78, 0.15]],
    [[0.6, 1.75], [0.75, 1.3], [0.62, 0.85], [0.7, 0.2]],
    [[-0.2, 1.75], [0.05, 1.45], [-0.1, 1.2]],
    [[0.2, 0.5], [0.05, 0.3], [0.25, 0.1]],
  ];
  fibrePaths.forEach((pts, i) => {
    const p3 = pts.map(([x, y]) => [x, y, fz + 0.01 * Math.sin(x * 9 + i)]);
    const f = growTube(p3, 0.022 - (i > 3 ? 0.005 : 0), i % 2 ? fibreM2 : fibreM, 120);
    f.show(1);
    blockB.g.add(f.m);
    fibres.push(f);
    // little splinters off each fibre
    for (let k = 0; k < 4; k++) { const p = f.curve.getPointAt(0.15 + 0.2 * k); blockB.g.add(M(new THREE.CylinderGeometry(0.006, 0.006, 0.09, 5).rotateZ(r() * 3), fibreM, { at: [p.x, p.y + 0.02, p.z], cast: false })); }
  });
  // the dent: a crater with the flattened bullet in it, glowing a little
  const DENT = [-0.55, 1.5, FRONT - 0.01];
  const dent = G(M(new THREE.RingGeometry(0.03, 0.08, 20), matte('#5a4a3e', 0.6), { cast: false }), M(new THREE.SphereGeometry(0.03, 12, 8), brass(0.15), { at: [0, 0, 0.01], scale: [1, 1, 0.45], cast: false }));
  at(dent, ...DENT); dent.userData.floats = true;
  blockB.g.add(dent);
  const shine = glint([{ at: [B[0] + DENT[0], BYB + DENT[1], B[2] + DENT[2] + 0.03], size: 0.25, t0: W.pykrete5 - 0.2, every: 1.6, dur: 0.45 }]);
  g.add(shine.g); timed.push((t) => shine.update(t));
  // crack B: from the dent down to F1, along F1 (round the fibre), off its end down to F2, a little way along it, stop
  const F1 = fibres[0].curve, F2 = fibres[1].curve;
  const along = (c, a, b, n, dy) => Array.from({ length: n + 1 }, (_, i) => { const p = c.getPointAt(a + ((b - a) * i) / n); return [p.x, p.y + dy, FRONT]; });
  const hit1 = F1.getPointAt(0.28);
  const seg1 = [[DENT[0] + 0.03, DENT[1] - 0.06, FRONT], [DENT[0] + 0.12, DENT[1] - 0.14, FRONT], [hit1.x, hit1.y + 0.05, FRONT]];
  const seg2 = along(F1, 0.3, 0.62, 10, 0.05);
  const p62 = F1.getPointAt(0.64), hit2 = F2.getPointAt(0.62);
  const seg3 = [[p62.x + 0.02, p62.y - 0.04, FRONT], [(p62.x + hit2.x) / 2 + 0.06, (p62.y + hit2.y) / 2, FRONT], [hit2.x, hit2.y + 0.05, FRONT]];
  const seg4 = along(F2, 0.64, 0.72, 3, 0.05);
  const ptsB = [...seg1, ...seg2, ...seg3, ...seg4];
  const crB = growTube(ptsB, 0.012, hotB, 220);
  blockB.g.add(crB.m);
  const idx = (n) => crB.share[n];
  const K = [ // [video time, share of the crack drawn]
    [W.crack2 - 0.05, 0], [W.hits + 0.1, idx(seg1.length - 1)], [W.fibre2 + 0.15, idx(seg1.length + 1)],
    [W.around + 0.25, idx(seg1.length + seg2.length - 1)], [W.force - 0.3, idx(seg1.length + seg2.length + seg3.length - 1)],
    [W.stops - 0.1, 1],
  ];
  const uB = (t) => {
    if (t <= K[0][0]) return 0;
    for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i], x = (t - a[0]) / (b[0] - a[0]); const e = i === K.length - 1 ? 1 - (1 - x) * (1 - x) : x; return a[1] + (b[1] - a[1]) * e; }
    return 1;
  };
  const tipB = M(new THREE.SphereGeometry(0.03, 12, 10), hot('#ffd0a0', 6), { cast: false }); tipB.userData.floats = true; blockB.g.add(tipB);
  const tipMat = tipB.material;
  timed.push((t) => {
    const u = uB(t);
    crB.show(u);
    const fade = 1 - sm(W.stops - 0.3, W.stops + 0.35, t);
    tipB.visible = u > 0.002 && fade > 0.02;
    if (tipB.visible) { tipB.position.copy(crB.curve.getPointAt(u)); tipB.scale.setScalar(0.4 + 0.6 * fade); }
    hotB.color.set('#ff5a3a').multiplyScalar(4.5 * (0.35 + 0.65 * fade));
    tipMat.color.set('#ffd0a0').multiplyScalar(6 * fade);
  });
  // a spark where the crack meets each fibre
  const pops = puffs(); g.add(pops.g);
  const toW = (p) => [p[0] + B[0], p[1] + BYB, p[2] + B[2]];
  pops.burst(W.hits + 0.1, toW([hit1.x, hit1.y + 0.05, FRONT]), { count: 3, size: 0.1, spread: 0.06, life: 0.5, rise: 0.05, color: '#ffd8b0', opacity: 0.6, seed: 5, flash: 0.12, flashColor: '#ffb070' });
  pops.burst(W.force - 0.3, toW([hit2.x, hit2.y + 0.05, FRONT]), { count: 3, size: 0.1, spread: 0.06, life: 0.5, rise: 0.05, color: '#ffd8b0', opacity: 0.5, seed: 6, flash: 0.1, flashColor: '#ffb070' });
  timed.push((t) => pops.update(t));

  const fA = [A[0], PL + 1.0, A[2] + BD / 2], fB = [B[0], PL + 1.0, B[2] + BD / 2];
  const shots = [
    { name: 'reveal: plain ice cracks straight through; in pykrete the crack goes round the fibres and stops', from: CUT.reveal, to: CUT.back, in: 'cut', mood: STAGE, shadow: 8, pace: 'push',
      T: [CUT.reveal, W.crack, W.shatters2 + 0.3, W.pykrete5 + 0.45, W.between, W.tougher, W.crack2, W.around, CUT.back],
      pos: [[-0.3, 1.6, 6.0], [-0.5, 1.42, 4.5], [-0.45, 1.42, 4.2], [0.75, 1.46, 3.5], [0.95, 1.48, 2.3], [0.75, 1.44, 0.5], [0.7, 1.42, 0.05], [0.7, 1.4, -0.2], [0.7, 1.4, -0.25]],
      look: [[-0.35, 1.2, A[2] + 0.7], [-0.55, 1.25, A[2] + 0.7], [-0.55, 1.2, A[2] + 0.7], [0.75, 1.25, A[2] + 0.65], [0.8, 1.2, B[2] + 0.6], [0.68, 1.36, B[2] + 0.6], [0.66, 1.38, B[2] + 0.6], [0.68, 1.36, B[2] + 0.6], [0.68, 1.36, B[2] + 0.6]],
      fov: [42, 40, 40, 40, 40, 40, 38, 38, 38], focus: [4.8, 3.3, 3.1, 5.2, 3.8, 2.0, 1.55, 1.3, 1.25], K: 10, band: 0.08 },
  ];
  const labels = [
    ['BRITTLE', { at: [A[0], PL + BH + 0.32, A[2]], from: W.brittle, to: W.pykrete5 - 0.1, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['WOOD FIBRES', { at: [B[0] + 0.1, PL + BH + 0.2, B[2] + BD / 2], from: W.wood, to: W.tougher - 0.1, size: 0.05, icon: 'dot', rim: '#d9a640' }],
    ['FAR TOUGHER', { at: [B[0] + 0.1, PL + BH + 0.2, B[2] + BD / 2], from: W.tougher, to: W.crack2 + 0.5, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['CRACK STOPPED', { at: [B[0] + 0.2, PL + 0.62, B[2] + BD / 2 + 0.2], from: W.force, to: CUT.back - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];
  void fA; void fB;
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
