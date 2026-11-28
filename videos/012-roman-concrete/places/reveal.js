// 012 place: the REVEAL. A dark showroom with a giant cut-open block of Roman concrete on a plinth. Its cut face
// shows the grey mortar, the rock pieces and one big white lime lump.
// ONE flight (flight 8): a crack runs down from the top and through the lump; water gets in (blue drops run down the
// crack); lime dissolves out of the lump into the water (white specks join the flow); then crystals grow along the
// crack until it is plugged and the water stops.
// Local space: plinth top at y = PL, the cut face at z = FACE, cameras at +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman, back, ease } from '@kit/actor';
import { lumpyTex, lumpsOn, LIME, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(20, 50), sun: '#e6ecff', sunI: 3.0,
  top: '#0c1430', hor: '#2f4486', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.0, sat: 1.1,
};
const PL = 0.4, BW = 4.2, BH = 5.0, BD = 1.8, FACE = BD / 2 + 0.002;
const LUMP = [0.05, PL + 2.0], LR = 0.95;
const DIS0 = timing.W.dissolves, DIS1 = timing.W.hardens + 0.2;
// the crack, top to bottom, in (x, y) on the face
const CRACK = [[0.32, PL + BH], [0.1, PL + 4.45], [0.3, PL + 3.85], [0.05, PL + 3.25], [0.18, PL + 2.75], [-0.08, PL + 2.2], [0.12, PL + 1.6], [-0.06, PL + 1.05], [0.1, PL + 0.5]];
const CRACK_T = W.crack, CRACK_DUR = 0.75;
const WATER_T = W.water2 - 0.1, DISSOLVE_T = W.dissolves, HARD_T = W.hardens, PLUG_T = W.plugs;

// cumulative length along the crack, and the point at a share u of it
const SEG = CRACK.slice(1).map((p, i) => Math.hypot(p[0] - CRACK[i][0], p[1] - CRACK[i][1]));
const TOTAL = SEG.reduce((a, b) => a + b, 0);
function along(u) {
  let d = Math.max(0, Math.min(1, u)) * TOTAL;
  for (let i = 0; i < SEG.length; i++) {
    if (d <= SEG[i] || i === SEG.length - 1) { const k = Math.min(1, d / SEG[i]); return [CRACK[i][0] + (CRACK[i + 1][0] - CRACK[i][0]) * k, CRACK[i][1] + (CRACK[i + 1][1] - CRACK[i][1]) * k]; }
    d -= SEG[i];
  }
  return CRACK[CRACK.length - 1];
}
// where the crack leaves the lump going down: from here on the water is stopped once it is plugged
const inLump = (p) => Math.hypot(p[0] - LUMP[0], p[1] - LUMP[1]) < LR;

function faceTex() {
  const r = rng(77), w = 840, h = 1000, S = w / BW;
  return canvasTex(w, h, (c) => {
    c.fillStyle = '#8f8a84'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { const v = r(); c.fillStyle = v < 0.5 ? `rgba(60,56,60,${0.08 + r() * 0.1})` : `rgba(200,192,180,${0.06 + r() * 0.1})`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); }
    const lx = (LUMP[0] + BW / 2) * S, ly = (PL + BH - LUMP[1]) * S;
    for (let i = 0; i < 70; i++) { // rock pieces, kept off the lump
      const x = r() * w, y = r() * h, s = 14 + r() * 40;
      if (Math.hypot(x - lx, y - ly) < LR * S + s) continue;
      c.fillStyle = ['#5d5860', '#7a5446', '#4c4852', '#6e665e', '#8a6a52'][Math.floor(r() * 5)];
      c.beginPath(); for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + r() * 0.4, q = s * (0.6 + r() * 0.45); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.85); } c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,240,220,0.14)'; c.beginPath(); c.arc(x - s * 0.25, y - s * 0.25, s * 0.3, 0, TAU); c.fill();
    }
    for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, s = 4 + r() * 8; if (Math.hypot(x - lx, y - ly) < LR * S + 10) continue; c.fillStyle = '#f2eee4'; c.beginPath(); c.ellipse(x, y, s, s * 0.8, r() * 3, 0, TAU); c.fill(); } // small lumps
  });
}
function lumpTex() {
  const r = rng(78);
  return canvasTex(512, 512, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#fffdf6'); g.addColorStop(0.8, '#f1ece0'); g.addColorStop(0.97, '#d9d1c0'); g.addColorStop(1, 'rgba(200,190,170,0)');
    c.fillStyle = g; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, TAU); c.fill();
    for (let i = 0; i < 160; i++) { const a = r() * TAU, q = Math.sqrt(r()) * w * 0.44, s = 1.5 + r() * 5; c.fillStyle = `rgba(170,160,145,${0.25 + r() * 0.3})`; c.beginPath(); c.arc(w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q, s, 0, TAU); c.fill(); } // pores
  });
}

export function buildReveal() {
  const g = new THREE.Group(), r = rng(81);
  const cast = makeCast(g);
  const timed = [];
  // floor and back
  const floor = M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(floor);
  g.add(M(new THREE.PlaneGeometry(80, 30), matte('#0b1024', 1), { at: [0, 15, -10], cast: false }));
  // the plinth, with brass trim
  g.add(M(rbox(BW + 1.2, PL, BD + 1.2, 0.05), paint('#22346a', { roughness: 0.25 }), { at: [0, PL / 2, 0] }));
  for (const y of [0.06, PL - 0.04]) g.add(M(rbox(BW + 1.26, 0.05, BD + 1.26, 0.02), brass(0.2), { at: [0, y, 0] }));
  // the block: lumpy sides, the cut face in front
  const side = mapped(lumpyTex(83, { base: '#8f8a84', clasts: 10, rocks: 70, repeat: [2, 2], dull: true }), 0.9);
  const cut = new THREE.MeshPhysicalMaterial({ map: faceTex(), roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 1.2 }); // the polished cut face
  g.add(M(new THREE.BoxGeometry(BW, BH, BD), [side, side, side, side, cut, side], { at: [0, PL + BH / 2, 0] }));
  // a stage light above: its housing, the beam, a pool of light on the floor
  const lamp = G(M(cyl(0.35, 0.6, 24, 0.5), paint('#22232a', { roughness: 0.4 }), { rot: [0.5, 0, 0] }), M(cyl(0.42, 0.04, 24), glow('#fff6e0', 4), { at: [0, -0.3, 0.15], rot: [0.5, 0, 0], cast: false }));
  lamp.position.set(0.3, PL + BH + 4.2, 3.4);
  g.add(lamp);
  const beam = M(new THREE.ConeGeometry(3.2, 6.2, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), { at: [0.3, PL + BH + 1.1, 2.0], rot: [-0.5, 0, 0], cast: false });
  g.add(beam);
  g.add(M(new THREE.CircleGeometry(4.5, 48), new THREE.MeshBasicMaterial({ color: '#5a78c8', transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending }), { at: [0, 0.01, 2.2], rot: [-Math.PI / 2, 0, 0], cast: false }));
  // lime lumps standing proud on the rough sides of the block
  const spots = [];
  for (let i = 0; i < 40; i++) spots.push([-BW / 2 - 0.01, PL + 0.3 + r() * (BH - 0.6), (r() - 0.5) * (BD - 0.2), 0.05 + r() * 0.05]);
  const sideLumps = new THREE.Group();
  sideLumps.add(lumpsOn(spots.map(([x, y, z, s0]) => [z, y, 0, s0]), { seed: 4 }));
  sideLumps.rotation.y = Math.PI / 2;
  sideLumps.position.x = BW / 2 + 0.005;
  g.add(sideLumps);
  // a rough broken top edge
  for (let i = 0; i < 9; i++) { const s = 0.3 + r() * 0.35; g.add(M(new THREE.IcosahedronGeometry(s, 0), new THREE.MeshStandardMaterial({ color: '#8a857f', roughness: 0.95, flatShading: true }), { at: [-BW / 2 + 0.25 + i * 0.47, PL + BH - 0.05, (r() - 0.5) * 1.2], rot: [r() * 3, r() * 3, r() * 3], scale: [1.2, 0.6, 1] })); }
  // the lump, cut flat by the face, with a little relief
  const lump = M(new THREE.CircleGeometry(LR, 64), mapped(lumpTex(), 0.55, { emissive: '#fff8e8', emissiveIntensity: 0.3 }), { at: [LUMP[0], LUMP[1], FACE + 0.004], cast: false });
  g.add(lump);
  g.add(M(new THREE.TorusGeometry(LR, 0.03, 8, 64), matte('#d9d1c0', 0.6), { at: [LUMP[0], LUMP[1], FACE], cast: false }));

  // ---- the crack: dark segments that run down on "crack" ----
  const crackMat = new THREE.MeshBasicMaterial({ color: '#0b0910' });
  const cracks = [];
  let acc = 0;
  CRACK.slice(1).forEach((p, i) => {
    const a = CRACK[i], dx = p[0] - a[0], dy = p[1] - a[1], L = SEG[i];
    const geo = new THREE.PlaneGeometry(0.1, L);
    geo.translate(0, -L / 2, 0); // anchored at its top
    const m = M(geo, crackMat, { at: [a[0], a[1], FACE + 0.008], rot: [0, 0, Math.atan2(dx, -dy)], cast: false });
    g.add(m);
    cracks.push({ m, u0: acc / TOTAL, u1: (acc + L) / TOTAL, inside: inLump([(a[0] + p[0]) / 2, (a[1] + p[1]) / 2]) });
    acc += L;
  });
  // the glow of dissolved lime round the crack inside the lump
  const haloT = canvasTex(128, 512, (c, w, h) => { const gg = c.createLinearGradient(0, 0, w, 0); gg.addColorStop(0, 'rgba(120,230,255,0)'); gg.addColorStop(0.5, 'rgba(160,240,255,0.9)'); gg.addColorStop(1, 'rgba(120,230,255,0)'); c.fillStyle = gg; c.fillRect(0, 0, w, h); });
  const halo = M(new THREE.PlaneGeometry(0.55, LR * 2), new THREE.MeshBasicMaterial({ map: haloT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), { at: [LUMP[0] + 0.03, LUMP[1], FACE + 0.006], cast: false });
  g.add(halo);
  // crystals that grow along the crack from the lump out, and the white fill they leave
  const XN = 34, crystals = [];
  const xMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.15, metalness: 0, emissive: '#cfe8ff', emissiveIntensity: 0.25 });
  for (let i = 0; i < XN; i++) {
    const u = 0.12 + (i / (XN - 1)) * 0.82, p = along(u);
    const m = M(new THREE.OctahedronGeometry(0.06 + r() * 0.04, 0), xMat, { at: [p[0] + (r() - 0.5) * 0.06, p[1], FACE + 0.03], rot: [r() * 3, r() * 3, r() * 3], cast: false });
    m.visible = false;
    g.add(m);
    // the lump is at u about 0.45 to 0.75: crystals start there and spread both ways
    const mid = 0.6, delay = Math.abs(u - mid) * 1.6;
    crystals.push({ m, t0: HARD_T + delay, u });
  }
  // water drops and lime specks running down the crack
  const dropMat = glow('#59c8ff', 2.2), limeMat = glow('#eaffff', 2.4);
  const dropG = new THREE.SphereGeometry(0.045, 10, 8);
  const flow = [];
  for (let i = 0; i < 36; i++) { const m = M(dropG, dropMat, { cast: false }); m.visible = false; g.add(m); flow.push({ m, t0: WATER_T + i * 0.09, lime: false }); }
  for (let i = 0; i < 30; i++) { const m = M(dropG, limeMat, { cast: false }); m.scale.setScalar(0.6 + (i % 3) * 0.15); m.visible = false; g.add(m); flow.push({ m, t0: DISSOLVE_T + i * 0.045, lime: true, j: (i % 5 - 2) * 0.025 }); }
  const plugU = (t) => (t < PLUG_T - 0.2 ? 1 : 0.45 + 0.55 * (1 - ease((t - (PLUG_T - 0.2)) / 0.5))); // below this share the water can no longer pass
  timed.push((t) => {
    const kc = (t - CRACK_T) / CRACK_DUR;
    // inside the lump the crack widens as the lime dissolves away, and the lump shrinks a little
    const kd = ease((t - DIS0) / (DIS1 - DIS0));
    for (const c of cracks) { const k = Math.max(0, Math.min(1, (kc - c.u0) / (c.u1 - c.u0))); c.m.visible = k > 0; c.m.scale.y = Math.max(0.001, k); c.m.scale.x = c.inside ? 1 + 2.6 * kd : 1; }
    lump.scale.setScalar(1 - 0.07 * kd);
    crackMat.color.set('#0b0910').lerp(new THREE.Color('#e9f2f4'), ease((t - PLUG_T) / 0.45) * 0.85);
    const hk = ease((t - DISSOLVE_T) / 0.35) * (1 - ease((t - HARD_T - 0.4) / 0.8));
    halo.visible = hk > 0.01;
    halo.material.opacity = hk * (0.75 + 0.25 * Math.sin(t * 9));
    crystals.forEach((x) => { const k = back((t - x.t0) / 0.25); x.m.visible = k > 0; x.m.scale.setScalar(Math.max(0.001, k)); x.m.rotation.y = x.u * 9 + t * 0.4; });
    for (const f of flow) {
      // drops loop down the crack while it is open; lime specks start inside the lump
      const per = 1.4, n = Math.floor((t - f.t0) / per), a = t - f.t0 - n * per;
      if (n < 0) { f.m.visible = false; continue; }
      const u = (f.lime ? 0.48 : 0) + a / per * (f.lime ? 0.52 : 1);
      const born = f.t0 + n * per, stopU = plugU(t);
      const p = along(u);
      f.m.visible = u <= stopU && born < PLUG_T + 0.3 && (!f.lime || t < HARD_T + 0.6);
      f.m.position.set(p[0] + (f.j || 0), p[1], FACE + 0.05);
    }
  });

  // ---- Masic beside the block ----
  const ma = cast.add('masic', makeStickman({ costume: { kind: 'labcoat', shirt: '#8fb3d9', tie: '#3d4a66' }, hair: 'side', hairColor: '#2b2420' }), { at: [1.9, PL, 1.55], yaw: -0.6, face: 'calm' });
  ma.at(CUT.s8).lookAt([0.3, PL + 4.5, FACE], { dur: 1.2 });
  ma.at(W.crack - 0.1).point([0.2, PL + 3.5, FACE], { hand: 'R', hold: 1.4 });
  ma.at(W.lump).lookAt([LUMP[0], LUMP[1], FACE], { dur: 3 });
  ma.at(W.plugs).nod(2).face('happy');

  const stars = glint([{ at: [0.05, LUMP[1], FACE + 0.1], size: 0.7, t0: PLUG_T + 0.15 }, { at: [0.1, PL + 3.3, FACE + 0.1], size: 0.5, t0: W.gap }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    // depth plan: the cut face is one flat plane facing the lens, the crack runs from its top down into the lump; one
    // straight push in on the axis (x 0 to 0.8), sinking with the crack, then easing back a hair on "gap" (no orbit)
    { name: 'reveal: the crack, the water, the lime, the plug', from: CUT.s8, to: CUT.s9, in: 'cut', mood: STAGE, shadow: 8, hazeD: 0.01,
      T: [CUT.s8, W.crack + 0.25, W.lump + 0.1, W.dissolves, W.hardens, W.gap, CUT.s9],
      pos: [[1.3, 4.2, 15.4], [0.9, 3.9, 10.6], [0.6, 3.2, 8.0], [0.4, 2.8, 6.7], [0.3, 2.65, 6.2], [0.4, 2.7, 6.5], [0.5, 2.75, 6.7]],
      look: [[0.4, 3.0, 0.6], [0.2, 3.7, FACE], [0.05, 2.5, FACE], [0.05, 2.2, FACE], [0.05, 2.1, FACE], [0.1, 2.2, FACE], [0.15, 2.3, FACE]],
      fov: [36, 36, 38, 38, 38, 38, 38], focus: [16.2, 11.4, 8.7, 7.4, 6.8, 7.1, 7.3], K: 60, pace: 'push', band: 0.06 },
  ];
  const labels = [
    ['INSIDE ROMAN CONCRETE', { at: [0.2, PL + BH + 0.6, 0.5], from: CUT.s8 + 0.15, to: W.crack - 0.05, rim: '#7fc4f0', size: 0.042 }],
    ['CRACK', { at: [0.75, PL + 3.6, FACE + 0.3], from: W.crack, to: W.lump - 0.05, rim: '#ff6b5a', icon: 'x', size: 0.055 }],
    ['LIME', { at: [LUMP[0] - 0.55, LUMP[1] + 0.7, FACE + 0.3], from: W.lump, to: W.dissolves - 0.05, rim: '#f6c35a', size: 0.055 }],
    ['WATER', { at: [0.7, LUMP[1] + 1.2, FACE + 0.3], from: W.water2, to: W.dissolves - 0.05, rim: '#59c8ff', icon: 'dot', size: 0.05 }],
    ['LIME DISSOLVES', { at: [LUMP[0] - 0.3, LUMP[1] + 0.7, FACE + 0.3], from: W.dissolves, to: W.hardens - 0.05, rim: '#59c8ff', size: 0.05 }],
    ['HARDENS AGAIN', { at: [LUMP[0] - 0.3, LUMP[1] + 0.7, FACE + 0.3], from: W.hardens, to: W.plugs - 0.05, rim: '#f6c35a', size: 0.05 }],
    ['SEALED', { at: [LUMP[0] - 0.3, LUMP[1] + 0.7, FACE + 0.3], from: W.plugs, to: CUT.s9 - 0.05, rim: '#49d67c', icon: 'tick', size: 0.06 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { cast.update(t); for (const f of timed) f(t); },
  };
}
