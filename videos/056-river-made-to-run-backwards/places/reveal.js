// 056 place: THE REVEAL (CUT.s10): the land cut in half along the river, a toy diorama on a plinth. From the camera's end
// (east, +x) to the far end (west): Lake Michigan, the river with toy Chicago on its bank, the ridge, and the canal.
// The front face (z = 0) is cut open, so the earth and the water show in section; glowing lines run along the water.
// Heights are exaggerated (NOT TO SCALE).
//   "Here's the trick. Rivers really don't run uphill."   low over the lake, pushing west along the section
//   "The old river sat almost level with the lake"         the river's line tilts only a little toward the lake;
//                                                          arrows drift east into it (ALMOST LEVEL)
//   "The new canal was dug deep enough"                    the ridge and the prairie are dug away down to the deep bed
//   "to sit lower than the lake"                           water fills the cut below the lake's dashed level line
//   "So the lake now pours downhill into the river"        the river's line tips down to the west; the arrows swing
//                                                          round and run west (DOWNHILL = WEST); the camera pulls back
//   "Drop the lake six inches, and it would flow back"     the lake sinks; the arrows turn back east (-6 INCHES)
// Space: the plinth's top at y = 0 at the back; lake water at y = L(t); the section spans x = X0..X1.
import * as THREE from 'three';
import { paint, matte, mapped, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, tree, signTex, forestHill } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { ease } from '@kit/actor';
import { earthTex, rockTex, arrowGeo, intakeCrib, warehouse, steamShovel } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LIGHT = { ...sunAt(MOOD.DAY, 60, 38), top: '#6f8fb8', hor: '#d9dde4', haze: '#c8ccd6', hazeD: 0.004 };
const X0 = -36, X1 = 36, LAKE = 18, RIVW = -8, RIDGE = -20; // lake from LAKE east; river LAKE..RIVW; ridge RIVW..RIDGE; canal RIDGE..X0
const ZF = 0, ZM = -6, ZB = -13; // the front (cut) face, the river's far edge, the back of the block
const BOT = -9, DEEPBED = -5, RIVBED = -2.5, CITY = 2.2, PRAIRIE = 1.4, RTOP = 5.5;
const N = 73;
const XS = Array.from({ length: N }, (_, i) => X0 + ((X1 - X0) * i) / (N - 1));
const cl = (u) => Math.max(0, Math.min(1, u));
const lerp = (a, b, k) => a + (b - a) * k;
// the land before the dig (for x west of the river): the ridge's bump, the prairie
const ridgeY = (x) => (x > RIVW ? RIVBED : x > RIDGE ? PRAIRIE + (RTOP - PRAIRIE) * Math.sin(Math.PI * cl((RIVW - x) / (RIVW - RIDGE))) ** 0.8 : PRAIRIE);
// the times
const digK = (t) => ease((t - W.canal4) / (W.deep + 0.7 - W.canal4));        // the cut dug down (0..1)
const fillK = (t) => ease((t - (W.deep + 0.45)) / 1.2);                         // the cut fills to the canal level
const tipK = (t) => ease((t - (W.so3 + 0.25)) / 1.3);                           // the river tips down to the west
const sixK = (t) => ease((t - (W.six - 0.1)) / 0.8);                            // the lake drops
const L = (t) => -0.8 * sixK(t);                                                // the lake's level (exaggerated)
const CANAL = -2.4;                                                             // the canal's level after the dig
// the water's surface along x (west of the lake), before and after
const oldSurf = (x, t) => (x >= RIVW ? lerp(0.9, L(t) + 0.02, (x - RIVW) / (LAKE - RIVW)) : DEEPBED - 1);
const newSurf = (x, t) => (x >= RIDGE ? lerp(CANAL + 0.25, L(t) + 0.02, (x - RIDGE) / (LAKE - RIDGE)) : CANAL + 0.25 * (x - X0) / (RIDGE - X0));
// the river's own surface: old -> dug channel filling -> tipped to the west
function surf(x, t) {
  if (x >= LAKE) return L(t);
  const f = fillK(t), k = tipK(t);
  const old = oldSurf(x, t);
  if (x >= RIVW) return lerp(old, newSurf(x, t), Math.max(k, f * 0.35));
  // west of the river: water only once the cut is dug; it fills from the bed to the canal level
  return lerp(DEEPBED, newSurf(x, t), f);
}
const bedAt = (x, t) => (x >= LAKE ? DEEPBED : x >= RIVW ? RIVBED : lerp(ridgeY(x), DEEPBED, digK(t)));
// the flow: +1 east (into the lake), -1 west; the arrows' drift distance is its integral (sampled, pure)
const flowAt = (t) => {
  const west = ease((t - (W.so3 + 0.3)) / 0.7), back = ease((t - (W.flow - 0.5)) / 0.6);
  return 0.5 * (1 - west) - 1.6 * west * (1 - back) + 1.2 * back;
};
const driftAt = (t) => { const a = CUT.s10 - 1, n = 60; let s = 0; for (let i = 0; i < n; i++) s += flowAt(a + ((t - a) * (i + 0.5)) / n); return (s * (t - a)) / n; };

// a strip of boxes along x: front face at z0, back face at z1, a top and a bottom per sample, updated in place
function strip(z0, z1, mat, { sides = true } = {}) {
  const geo = new THREE.BufferGeometry(), V = N * 4;
  const pos = new Float32Array(V * 3), uv = new Float32Array(V * 2), idx = [];
  // vertex k*4 + 0: front bottom, 1: front top, 2: back top, 3: back bottom
  for (let k = 0; k < N - 1; k++) {
    const a = k * 4, b = (k + 1) * 4;
    idx.push(a, b, a + 1, a + 1, b, b + 1); // front (facing +z)
    idx.push(a + 1, b + 1, a + 2, a + 2, b + 1, b + 2); // top
    if (sides) idx.push(a + 3, a + 2, b + 3, b + 3, a + 2, b + 2); // back
  }
  if (sides) { // the end caps: east (+x) and west (-x)
    const e = (N - 1) * 4;
    idx.push(e, e + 3, e + 1, e + 1, e + 3, e + 2);
    idx.push(0, 1, 3, 1, 2, 3);
  }
  geo.setIndex(idx);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = false; mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return {
    mesh,
    set(top, bot) {
      for (let k = 0; k < N; k++) {
        const x = XS[k], t0 = top(x, k), b0 = bot(x, k), y1 = Math.max(t0, b0 + 0.001);
        pos.set([x, b0, z0, x, y1, z0, x, y1, z1, x, b0, z1], k * 12);
        uv.set([x / 8, b0 / 8, x / 8, y1 / 8, x / 8, y1 / 8 + 1, x / 8, b0 / 8 + 1], k * 8);
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.uv.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}
// a glowing ribbon along a line y = f(x) on the front face
function ribbon(color, h = 0.14, z = ZF + 0.03) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 2 * 3), idx = [];
  for (let k = 0; k < N - 1; k++) { const a = k * 2, b = a + 2; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  geo.setIndex(idx);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mesh = new THREE.Mesh(geo, glow(color, 1.6));
  mesh.frustumCulled = false; mesh.castShadow = false;
  return {
    mesh,
    set(f, from = X0, to = X1) {
      for (let k = 0; k < N; k++) { const x = Math.max(from, Math.min(to, XS[k])), y = f(x); pos.set([x, y - h / 2, z, x, y + h / 2, z], k * 6); }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];

  // ---- the plinth and the room-like backdrop: a table under the diorama ----
  g.add(M(rbox(X1 - X0 + 6, 1.2, ZF - ZB + 6, 0.2), paint('#3a3440', { roughness: 0.35 }), { at: [(X0 + X1) / 2, BOT - 0.6, (ZF + ZB) / 2] }));
  g.add(M(rbox(X1 - X0 + 6.4, 0.3, ZF - ZB + 6.4, 0.1), paint('#d9a640', { roughness: 0.3 }), { at: [(X0 + X1) / 2, BOT - 0.05, (ZF + ZB) / 2] }));
  g.add(M(new THREE.PlaneGeometry(600, 600), matte('#6f8462', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, BOT - 14, 0], cast: false }));
  g.add(at(forestHill({ w: 500, h: 30, d: 120, trees: 2600, seed: 5, size: 1.6, base: '#4a6a4a' }), 0, BOT - 14, -200));

  // ---- the earth: the static block under everything, the back half (banks, city ground, ridge, prairie) ----
  const earthM = new THREE.MeshStandardMaterial({ map: earthTex('#a2703f', 7, { grit: '#7a5230', n: 700, strata: 22 }), roughness: 0.95 });
  earthM.map.wrapS = earthM.map.wrapT = THREE.RepeatWrapping;
  const rockM = new THREE.MeshStandardMaterial({ map: rockTex(5, '#8a8690'), roughness: 0.9 });
  rockM.map.wrapS = rockM.map.wrapT = THREE.RepeatWrapping;
  const base = strip(ZF, ZB, rockM);
  base.set(() => DEEPBED - 0.2, () => BOT);
  g.add(base.mesh);
  const back = strip(ZM, ZB, earthM);
  back.set((x) => (x >= LAKE ? DEEPBED : x >= RIVW ? CITY : ridgeY(x) + (x < RIVW && x > RIDGE ? 0.6 : 0)), () => DEEPBED - 0.2);
  g.add(back.mesh);
  // grass on the back half's top
  const grassM = matte('#7a9a4a', 1);
  const grass = strip(ZM - 0.01, ZB + 0.01, grassM, { sides: false });
  grass.set((x) => (x >= LAKE ? DEEPBED - 1 : (x >= RIVW ? CITY : ridgeY(x) + (x < RIVW && x > RIDGE ? 0.6 : 0)) + 0.05), (x) => (x >= LAKE ? DEEPBED - 1 : (x >= RIVW ? CITY : ridgeY(x) + (x < RIVW && x > RIDGE ? 0.6 : 0)) + 0.04));
  g.add(grass.mesh);
  // the front half's earth: under the river (static) and the ridge and prairie that the dig removes
  const front = strip(ZF, ZM, earthM);
  g.add(front.mesh);
  timed.push((t) => front.set((x) => bedAt(x, t), () => DEEPBED - 0.2));

  // ---- the water: river and canal (front half), and the lake (both halves) ----
  const waterM = new THREE.MeshPhysicalMaterial({ color: '#3d97c4', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.86, depthWrite: true });
  const water = strip(ZF + 0.005, ZM + 0.005, waterM);
  g.add(water.mesh);
  const lake = strip(ZM + 0.01, ZB + 0.01, waterM);
  g.add(lake.mesh);
  const lineW = ribbon('#cff6ff');
  g.add(lineW.mesh);
  // the lake's level, dashed, carried across the whole section once the canal is dug (to compare)
  const dashes = [];
  for (let i = 0; i < 24; i++) { const d = M(new THREE.BoxGeometry(1.4, 0.1, 0.06), glow('#ffd24a', 1.5), { cast: false }); d.userData.floats = true; g.add(d); dashes.push(d); }
  timed.push((t) => {
    water.set((x) => { const s = surf(x, t), b = x >= LAKE ? DEEPBED : bedAt(x, t); return s > b + 0.02 ? s : BOT + 0.1; }, (x) => { const s = surf(x, t), b = x >= LAKE ? DEEPBED : bedAt(x, t); return s > b + 0.02 ? b : BOT + 0.1; });
    lake.set((x) => (x >= LAKE ? L(t) : DEEPBED - 0.5), () => DEEPBED - 0.5);
    lineW.set((x) => Math.max(surf(x, t), bedAt(x, t) + 0.02), surf(RIVW - 0.1, t) > bedAt(RIVW - 0.1, t) + 0.05 ? X0 : RIVW);
    const on = ease((t - (W.lower - 0.4)) / 0.4);
    dashes.forEach((d, i) => { const x = X1 - 1 - i * 3; d.visible = on > 0.01 && x > X0; d.position.set(x, L(t), ZF + 0.06); d.scale.set(on, 1, 1); });
  });

  // ---- flow arrows on the river's surface (the front half), and a few on the lake ----
  const AG = arrowGeo(1.8, 1.4, 0.45), arrows = [], SPAN = LAKE + 4 - X0;
  for (let i = 0; i < 16; i++) {
    const m = M(AG, new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff3c0').multiplyScalar(1.5), transparent: true, opacity: 0.9, depthWrite: false }), { cast: false });
    m.renderOrder = 4;
    m.userData.floats = true;
    g.add(m);
    arrows.push({ m, x0: (i * SPAN) / 16, z: -1.6 - (i % 2) * 2.4 });
  }
  timed.push((t) => {
    const s = driftAt(t) * 2.2, f = flowAt(t);
    const turn = Math.PI * cl((0.5 - f) / 2.1); // 0 when flowing east, pi when west
    for (const a of arrows) {
      const x = X0 + ((((a.x0 + s) % SPAN) + SPAN) % SPAN);
      const y = surf(x, t), wet = y > bedAt(x, t) + 0.15;
      const edge = Math.min(1, (x - X0) / 3, (LAKE + 4 - x) / 3);
      a.m.visible = wet && edge > 0.02;
      a.m.position.set(x, y + 0.06, a.z);
      a.m.rotation.set(0, turn, 0);
      a.m.material.opacity = 0.9 * Math.max(0, edge);
    }
  });

  // ---- dressing on the diorama: toy Chicago on the river bank, trees on the ridge, the crib in the lake, signs ----
  const cr = rng(13), cols = ['#a8633e', '#b9a58a', '#9a4a34', '#d6c8ae', '#c9a27a'];
  for (let i = 0; i < 14; i++) {
    const w = 1.4 + cr() * 1.4, h = 1.2 + cr() * 2.6, x = RIVW + 2 + i * 1.75;
    if (x > LAKE - 1.5) break;
    g.add(M(rbox(w, h, w, 0.06), paint(cols[i % 5], { roughness: 0.5, clearcoat: 0.3 }), { at: [x, CITY + h / 2, ZM - 2.2 - cr() * 3] }));
  }
  g.add(M(rbox(0.8, 5.5, 0.8, 0.05), matte('#c9bca8', 0.7), { at: [4, CITY + 2.75, ZM - 4] }), M(new THREE.ConeGeometry(0.6, 2.2, 4), matte('#5a5a66'), { at: [4, CITY + 6.6, ZM - 4], rot: [0, Math.PI / 4, 0] }));
  for (let i = 0; i < 10; i++) { const x = RIDGE + 1 + cr() * (RIVW - RIDGE - 2); g.add(at(tree(2.2 + cr() * 1.2, 90 + i), x, ridgeY(x) + 0.6, ZM - 1.5 - cr() * 4.5)); }
  for (let i = 0; i < 6; i++) { const x = X0 + 1.5 + cr() * (RIDGE - X0 - 3); g.add(at(tree(1.8 + cr(), 110 + i), x, PRAIRIE, ZM - 2 - cr() * 4)); }
  const crib = intakeCrib(); crib.scale.setScalar(0.28); g.add(at(crib, 30, 0, ZM - 3));
  // a toy steam shovel on the ridge that digs on "dug"
  const shov = steamShovel({ color: '#c8862c' }); shov.scale.setScalar(0.32); shov.userData.floats = true; g.add(shov);
  const dust = puffs();
  g.add(dust.g);
  for (let k = 0; k < 8; k++) dust.burst(W.canal4 + k * 0.17, [RIDGE + 2 + k * 1.4, 2.5 - k * 0.5, ZF - 2.5], { count: 5, size: 1.6, spread: 1.4, life: 1.1, rise: 0.8, color: ['#c9a27a', '#a2703f'], opacity: 0.6, seed: 300 + k });
  timed.push((t) => {
    const k = digK(t), x = lerp(RIDGE + 1, RIVW - 1, k);
    shov.position.set(x, Math.max(bedAt(x, t), DEEPBED) + 0.01, ZM - 1.6);
    shov.rotation.y = Math.PI / 2;
    shov.visible = t > W.canal4 - 0.6 && t < W.so3 + 0.4;
    shov.userData.dig(0.5 + 0.5 * Math.sin(t * 6));
    dust.update(t);
  });
  const sign = (text, x, y, z, w = 3.4) => {
    const s = G(M(new THREE.PlaneGeometry(w, 0.9), mapped(signTex([text], { w: Math.round(w * 150), h: 136 }), 0.6), { at: [0, 1.4, 0.03], cast: false }), M(rbox(w + 0.1, 1.0, 0.06, 0.02), matte('#5a4434'), { at: [0, 1.4, 0] }), M(cyl(0.06, 1.0, 6), matte('#5a4434'), { at: [0, 0.5, 0] }));
    return at(s, x, y, z);
  };
  g.add(sign('LAKE MICHIGAN', 27, 0.3, ZB + 1.4, 4.4), sign('CHICAGO', 9, CITY, ZB + 1.6), sign('RIDGE', -14, RTOP + 0.5, ZB + 1.8, 2.4), sign('CANAL', -30, PRAIRIE, ZB + 1.6, 2.4));

  const shots = [
    { name: 'reveal: the land in section: almost level, the canal dug lower, the lake pours west, six inches', from: CUT.s10, to: CUT.back, in: 'whip', mood: LIGHT, shadow: 70, pace: 'push',
      T: [CUT.s10, W.rivers2, W.almost, W.dug, W.lake4, W.downhill, W.west, W.inches, CUT.back],
      pos: [[54, 8.5, 15], [51, 8.2, 15], [46, 7.6, 14.5], [40, 6.4, 12.5], [32, 6.8, 12.5], [50, 11, 17], [51, 10.6, 16.8], [50, 5.8, 11.5], [49.5, 5.5, 11.2]],
      look: [[22, -1.2, -2.5], [12, -0.6, -2.5], [2, -0.3, -2.5], [-20, -1, -2.5], [-26, -1.6, -2.5], [-4, -0.6, -2.5], [-5, -0.6, -2.5], [20, -0.5, -2.5], [20.5, -0.5, -2.5]],
      fov: [36, 36, 36, 36, 36, 40, 40, 36, 36], focus: [36, 43, 47, 62, 60, 58, 58, 32, 31], K: 22, band: 0.02 },
  ];
  const labels = [
    ['NOT TO SCALE', { at: [30, 3.4, -2], from: CUT.s10 + 0.3, to: W.old - 0.1, size: 0.032 }],
    ['ALMOST LEVEL', { at: [4, 3.0, -2], from: W.almost, to: W.new - 0.1, size: 0.05 }],
    ['LOWER THAN THE LAKE', { at: [-26, 0.6, -2], from: W.lower, to: W.so3 + 0.2, size: 0.045 }],
    ['DOWNHILL = WEST', { at: [0, 3.2, -2], from: W.downhill - 0.05, to: W.drop - 0.1, size: 0.05 }],
    ['−6 INCHES', { at: [27, 2.2, -2], from: W.six, to: CUT.back - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
