// 033 place: the REVEAL (flight CUT.s9). A glossy diorama of a slice of a river bend on a plinth in a dark studio, cut
// open at the bend's apex so the bank is seen in section. Water flows round the bend (out of the cut face, toward the
// far end). The outer bank's foot is washed out grain by grain (an undercut), the overhang above loses its support and
// slumps, and the grains are carried on and dropped on the point bar on the inside of the bend.
// Plan: an annular sector round the origin, angle a from A0 (far end) to 0 (the cut face, the plane x = 0, facing +x);
// a point (r, a) is at x = r sin a, z = -r cos a. Section profiles are [r, y]. Water level WL.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, lathe, cyl, rbox, rng, tree } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { sandTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const STAGE = {
  sunDir: dir(70, 48), sun: '#fff0dc', sunI: 3.0,
  top: '#141a36', hor: '#3a4a86', gnd: '#10142a', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0e1430', hazeD: 0.01, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.8, exposure: 1.05, sat: 1.1,
};
const A0 = -1.45, NA = 48, WL = 0.42, BOT = -0.7;
// the inside of the bend (fixed but for the point bar, which grows) and the outer bank, in four stages
const INNER = [[0.8, 1.0], [1.5, 0.98], [1.95, 0.6], [2.35, 0.2], [3.0, -0.12]];
const INNER_END = [[0.8, 1.0], [1.5, 0.98], [2.05, 0.66], [2.55, 0.36], [3.05, -0.02]];
const K = [
  [[3.6, -0.18], [3.95, 0.0], [4.0, 0.3], [4.03, 0.6], [4.07, 0.9], [4.12, 1.3], [4.2, 1.6], [4.6, 1.6], [6, 1.6]], // solid
  [[3.6, -0.18], [4.3, -0.1], [4.62, 0.22], [4.58, 0.6], [4.3, 0.92], [4.14, 1.3], [4.2, 1.6], [4.6, 1.6], [6, 1.6]], // undercut
  [[3.6, -0.18], [3.98, 0.12], [4.3, 0.42], [4.52, 0.66], [4.72, 0.98], [4.86, 1.36], [5.0, 1.6], [5.3, 1.6], [6, 1.6]], // slumped
  [[3.6, -0.18], [4.35, -0.1], [4.66, 0.2], [4.82, 0.6], [4.9, 0.96], [4.96, 1.36], [5.05, 1.6], [5.3, 1.6], [6, 1.6]], // carried away
];
const T_UNDER = [W.flowing, W.grains + 0.6], T_SLUMP = [W.lose - 0.05, W.slide + 0.2], T_AWAY = [W.water4, W.time + 0.2];
const lerpP = (a, b, k) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * k, p[1] + (b[i][1] - p[1]) * k]);
function outerAt(t) {
  if (t < T_UNDER[0]) return K[0];
  if (t < T_SLUMP[0]) return lerpP(K[0], K[1], smooth((t - T_UNDER[0]) / (T_UNDER[1] - T_UNDER[0])));
  if (t < T_AWAY[0]) return lerpP(K[1], K[2], (() => { const u = Math.min(1, (t - T_SLUMP[0]) / (T_SLUMP[1] - T_SLUMP[0])); return u * u; })());
  return lerpP(K[2], K[3], smooth((t - T_AWAY[0]) / (T_AWAY[1] - T_AWAY[0])));
}
const innerAt = (t) => lerpP(INNER, INNER_END, smooth((t - W.water4) / 4));
// how much of the change reaches angle a: all of it at the apex (the cut), none at the far end
const reach = (a) => smooth((a - A0) / -A0 * 1.7 - 0.55);
const profileAt = (t, a) => { const w = reach(a), o = lerpP(K[0], outerAt(t), w), i = lerpP(INNER, innerAt(t), Math.max(w, 0.35)); return [...i, ...o]; };
const P = INNER.length + K[0].length;
const xz = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];

function strataTex() {
  return canvasTex(512, 512, (c, w, h) => {
    const bands = ['#7a5a3a', '#c9a46c', '#b58a58', '#dcbc84', '#a77a4c', '#d8b47c', '#8f6a45', '#e2c48e'];
    let y = 0, r = rng(9);
    while (y < h) { const bh = 18 + r() * 40; c.fillStyle = bands[Math.floor(r() * bands.length)]; c.fillRect(0, y, w, bh + 1); y += bh; }
    for (let i = 0; i < 5000; i++) { const v = r(); c.fillStyle = v < 0.5 ? 'rgba(90,60,35,0.35)' : 'rgba(255,240,210,0.4)'; c.fillRect(r() * w, r() * h, 2 + r() * 2, 2 + r() * 2); }
  }, { repeat: [1, 1] });
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // studio: glossy dark floor with a grid, a curved back wall, light posts with glowing caps
  const floor = M(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 40] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [0, -1.7, 0], cast: false });
  g.add(floor);
  g.add(M(new THREE.CylinderGeometry(16, 16, 14, 48, 1, true, Math.PI * 0.6, Math.PI * 1.3), new THREE.MeshStandardMaterial({ color: '#10173a', roughness: 0.9, side: THREE.BackSide }), { at: [0, 5, 0], cast: false }));
  for (let k = 0; k < 10; k++) { const a = Math.PI * 0.75 + (k / 9) * Math.PI * 1.1, x = Math.sin(a) * 10, z = Math.cos(a) * 10; g.add(M(cyl(0.06, 3, 8), brass(0.25), { at: [x, -0.2, z] }), M(new THREE.SphereGeometry(0.16, 12, 8), glow('#ffd27a', 3), { at: [x, 1.35, z], cast: false })); }
  // the plinth: a deep blue lathe with a brass ring, under the sector
  g.add(M(lathe([[0, -1.7], [7.2, -1.7], [7.2, -1.55], [6.9, -1.4], [6.6, BOT - 0.05], [0, BOT - 0.05]], 64), paint('#22346a', { roughness: 0.2 })));
  g.add(M(new THREE.TorusGeometry(7.05, 0.05, 10, 96), brass(0.18), { at: [0, -1.5, 0], rot: [Math.PI / 2, 0, 0] }));
  const plaque = M(new THREE.PlaneGeometry(1.6, 0.36), mapped(canvasTex(512, 116, (c, w, h) => { c.fillStyle = '#f2b24a'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2016'; c.font = '800 62px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('A RIVER BEND', w / 2, h / 2 + 3); }), 0.3, { metalness: 0.6 }), { at: [6.0, -1.1, 3.6], rot: [-0.2, 1.0, 0], cast: false });
  g.add(plaque);

  // ---- the swept bank surface: rebuilt from the profiles at t ----
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(NA * P * 3), col = new Float32Array(NA * P * 3), uv = new Float32Array(NA * P * 2);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const idx = [];
  for (let i = 0; i < NA - 1; i++) for (let j = 0; j < P - 1; j++) { const a = i * P + j, b = a + P; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  geo.setIndex(idx);
  const sandTx = sandTex(12, '#d8b47c', [1, 1]).clone();
  sandTx.wrapS = sandTx.wrapT = THREE.RepeatWrapping; sandTx.needsUpdate = true;
  const bank = M(geo, new THREE.MeshPhysicalMaterial({ map: sandTx, vertexColors: true, roughness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.35, side: THREE.DoubleSide }));
  g.add(bank);
  const grass = new THREE.Color('#7f9a4c'), sand = new THREE.Color('#ffffff'), wet = new THREE.Color('#a8876a'), c = new THREE.Color();
  // the section on the cut face (x = 0), and its water
  const strata = strataTex();
  const capMat = new THREE.MeshPhysicalMaterial({ map: strata, roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.3, side: THREE.DoubleSide });
  const cap = new THREE.Mesh(new THREE.BufferGeometry(), capMat);
  g.add(cap);
  const waterMat = new THREE.MeshPhysicalMaterial({ color: '#3fa8d8', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.72, side: THREE.DoubleSide, envMapIntensity: 1.3 });
  const wcap = new THREE.Mesh(new THREE.BufferGeometry(), waterMat);
  g.add(wcap);
  const shapeGeo = (pts, x) => {
    const s = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([r, y]) => new THREE.Vector2(r, y))));
    const p = s.attributes.position, u = new Float32Array(p.count * 2);
    for (let k = 0; k < p.count; k++) { const r = p.getX(k), y = p.getY(k); p.setXYZ(k, x, y, -r); u[k * 2] = r / 3; u[k * 2 + 1] = (y - BOT) / 2.6; }
    s.setAttribute('uv', new THREE.BufferAttribute(u, 2));
    s.computeVertexNormals();
    return s;
  };
  // the far end and the inner and outer walls of the block (they do not change)
  const farProf = profileAt(0, A0);
  const far = new THREE.Mesh(shapeGeo([...farProf, [6, BOT], [0.8, BOT]], 0), capMat);
  { // shapeGeo lays the section in the plane x = 0 with r along -z: swing each point round to the far end
    const p = far.geometry.attributes.position;
    for (let k = 0; k < p.count; k++) { const r = -p.getZ(k), y = p.getY(k), [x, z] = xz(r, A0); p.setXYZ(k, x, y, z); }
    far.geometry.computeVertexNormals();
  }
  g.add(far);
  for (const R of [0.8, 6]) {
    const y1 = R < 1 ? 1.0 : 1.6;
    const v = [], ix = [], uvs = [];
    for (let i = 0; i < NA; i++) { const a = A0 + (-A0 * i) / (NA - 1), [x, z] = xz(R, a); v.push(x, BOT, z, x, y1, z); uvs.push(i / 8, 0, i / 8, 1); if (i) { const b = (i - 1) * 2; ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); sg.setIndex(ix); sg.computeVertexNormals();
    g.add(new THREE.Mesh(sg, capMat));
  }
  // the water surface round the bend, with streaks that flow away from the cut
  const flowTex = canvasTex(256, 128, (cx, w, h) => { cx.fillStyle = '#7f7f7f'; cx.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 140; i++) { const x = r() * w, y = r() * h, l = 20 + r() * 60; cx.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.5})`; cx.fillRect(x, y, l, 1.5 + r() * 2); cx.fillRect(x - w, y, l, 1.5 + r() * 2); } }, { srgb: false, repeat: [6, 1] });
  const surfMat = new THREE.MeshPhysicalMaterial({ color: '#2f98c8', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.85, emissive: '#0d3a52', emissiveIntensity: 0.4, side: THREE.DoubleSide });
  const streakMat = new THREE.MeshBasicMaterial({ color: '#d8f4ff', alphaMap: flowTex, transparent: true, opacity: 0.55, depthWrite: false });
  const surf = (() => { const v = [], ix = [], uvs = [], R0 = 2.0, R1 = 4.75, NR = 6; for (let i = 0; i < NA; i++) for (let j = 0; j <= NR; j++) { const a = A0 + (-A0 * i) / (NA - 1), r = R0 + ((R1 - R0) * j) / NR, [x, z] = xz(r, a); v.push(x, WL, z); uvs.push((i / (NA - 1)) * 1, j / NR); if (i && j) { const b = (i - 1) * (NR + 1) + j - 1, d = i * (NR + 1) + j - 1; ix.push(b, d, b + 1, b + 1, d, d + 1); } } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); sg.setIndex(ix); sg.computeVertexNormals(); return sg; })();
  const water = M(surf, surfMat, { cast: false });
  const streaks = M(surf, streakMat, { cast: false });
  streaks.position.y = 0.004;
  streaks.renderOrder = 2;
  g.add(water, streaks);
  // flow arrows riding the current: faster on the outside of the bend
  const arrowGeo = new THREE.ShapeGeometry(new THREE.Shape([[0.18, 0], [-0.12, 0.12], [-0.05, 0], [-0.12, -0.12]].map(([x, y]) => new THREE.Vector2(x, y))));
  arrowGeo.rotateX(-Math.PI / 2);
  const arrowMat = glow('#9fe8ff', 2.2);
  const arrows = [];
  for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(arrowGeo, arrowMat); m.castShadow = false; g.add(m); arrows.push({ m, r: k % 2 ? 3.85 : 2.85, ph: k / 14 }); }
  // grains: lifted off the outer bank's foot, carried round the bend, dropped on the point bar
  const N = 230, rr = rng(31);
  const grainGeo = new THREE.SphereGeometry(0.045, 10, 8);
  const grainMat = new THREE.MeshPhysicalMaterial({ color: '#f2c15a', roughness: 0.25, clearcoat: 1, emissive: '#5a3a10', emissiveIntensity: 0.35 });
  const grains = new THREE.InstancedMesh(grainGeo, grainMat, N);
  grains.castShadow = true;
  grains.frustumCulled = false;
  g.add(grains);
  const G0 = [];
  for (let i = 0; i < N; i++) {
    const slump = i >= 190; // the burst of grains when the overhang comes down
    const b = slump ? T_SLUMP[0] + rr() * 1.0 : W.flowing + 0.2 + (i / 190) * (W.time - W.flowing) + rr() * 0.1;
    G0.push({ b, a0: -0.02 - rr() * 0.22, r0: 4.05 + rr() * 0.35, y0: 0.05 + rr() * 0.3, aEnd: -0.65 - rr() * 0.6, rEnd: 2.25 + rr() * 0.6, dur: 3.2 + rr() * 1.6, hop: 0.06 + rr() * 0.1, f: 2 + rr() * 2, s: 0.7 + rr() * 0.6 });
  }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  const barY = (r, t) => { const ip = innerAt(t); for (let k = 0; k < ip.length - 1; k++) if (r >= ip[k][0] && r <= ip[k + 1][0]) { const u = (r - ip[k][0]) / (ip[k + 1][0] - ip[k][0]); return ip[k][1] + (ip[k + 1][1] - ip[k][1]) * u; } return 0; };
  // a few small trees and reeds on the land so it reads as a riverbank
  const rt = rng(8);
  for (let k = 0; k < 7; k++) { const a = A0 + 0.15 + rt() * (-A0 - 0.45), r = 5.0 + rt() * 0.8, [x, z] = xz(r, a), tr = tree(0.9 + rt() * 0.5, k + 3); g.add(at(tr, x, 1.6, z)); }
  for (let k = 0; k < 4; k++) { const a = A0 + 0.1 + rt() * 0.8, r = 1.0 + rt() * 0.4, [x, z] = xz(r, a), tr = tree(0.7 + rt() * 0.3, k + 13); g.add(at(tr, x, 1.0, z)); }

  function build(t) {
    for (let i = 0; i < NA; i++) {
      const a = A0 + (-A0 * i) / (NA - 1), pr = profileAt(t, a);
      for (let j = 0; j < P; j++) {
        const [r, y] = pr[j], [x, z] = xz(r, a), v = i * P + j;
        pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
        uv[v * 2] = (a * 4.5); uv[v * 2 + 1] = r * 0.4 + y * 0.6;
        const top = (j === 0 || j === 1 || j >= P - 2) ? 1 : 0;
        c.copy(sand).lerp(wet, smooth((WL + 0.15 - y) / 0.4)).lerp(grass, top * 0.85);
        col[v * 3] = c.r; col[v * 3 + 1] = c.g; col[v * 3 + 2] = c.b;
      }
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.attributes.uv.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    // the cut face: the section down to the block's bottom
    const pr = profileAt(t, 0);
    cap.geometry.dispose();
    cap.geometry = shapeGeo([...pr, [6, BOT], [0.8, BOT]], 0.003);
    // its water: below WL and above the section
    let i0 = 0, i1 = pr.length - 1;
    for (let k = 0; k < pr.length - 1; k++) if (pr[k][1] >= WL && pr[k + 1][1] < WL) { i0 = k; break; }
    for (let k = pr.length - 1; k > 0; k--) if (pr[k][1] >= WL && pr[k - 1][1] < WL) { i1 = k; break; }
    const cross = (p, q) => { const u = (WL - p[1]) / (q[1] - p[1]); return [p[0] + (q[0] - p[0]) * u, WL]; };
    const wpts = [cross(pr[i0], pr[i0 + 1]), ...pr.slice(i0 + 1, i1), cross(pr[i1 - 1], pr[i1])];
    wcap.geometry.dispose();
    wcap.geometry = shapeGeo(wpts, 0.008);
  }
  let lastKey = null;
  timed.push((t) => {
    const key = Math.round(t * 30);
    if (key !== lastKey) { lastKey = key; build(t); }
    flowTex.offset.x = t * 0.25;
    for (const o of arrows) { const sp = o.r > 3.5 ? 0.22 : 0.13, u = (o.ph + t * sp) % 1, a = -0.05 + A0 * u, [x, z] = xz(o.r, a); o.m.position.set(x, WL + 0.02, z); o.m.rotation.y = -a + Math.PI; o.m.scale.setScalar(0.9 * Math.sin(Math.PI * u) + 0.1); }
    for (let i = 0; i < N; i++) {
      const q = G0[i], age = t - q.b;
      if (age < 0) { _s.setScalar(0.0001); _p.set(0, -5, 0); }
      else {
        const u = Math.min(1, age / q.dur), e = 1 - Math.pow(1 - u, 1.6);
        const a = q.a0 + (q.aEnd - q.a0) * e, r = q.r0 + (q.rEnd - q.r0) * smooth(u * 1.2);
        const settle = barY(r, t) + 0.03, y = u < 1 ? Math.max(settle * u, q.y0 * (1 - u) + Math.max(-0.05, settle) * u) + q.hop * Math.abs(Math.sin(age * q.f * Math.PI)) * (1 - u) : settle;
        const [x, z] = xz(r, a);
        _p.set(x, y, z); _s.setScalar(q.s);
      }
      _m.compose(_p, _q, _s);
      grains.setMatrixAt(i, _m);
    }
    grains.instanceMatrix.needsUpdate = true;
  });

  const p0 = (r, a, y) => { const [x, z] = xz(r, a); return [x, y, z]; };
  const shots = [
    { name: 'reveal: the river bend, its bank undercut and slumping', from: CUT.s9, to: CUT.s10, in: 'flash', mood: STAGE, shadow: 16, hazeD: 0.01,
      T: [CUT.s9, W.bend, W.looks, W.carrying, W.support + 0.2, W.lot, W.little, CUT.s10],
      pos: [[8.2, 5.6, 4.4], [7.0, 4.6, 2.6], [3.6, 1.9, -1.4], [2.2, 1.15, -2.6], [2.3, 1.5, -2.8], [4.6, 3.8, 0.2], [4.4, 4.6, 1.6], [4.1, 4.9, 2.2]],
      look: [[-1.6, 0.4, -2.6], [-1.6, 0.5, -2.8], [0, 0.55, -4.1], [0, 0.4, -4.25], [0, 0.85, -4.35], [-1.5, 0.3, -3.0], [-2.1, 0.3, -2.4], [-2.2, 0.3, -2.3]],
      fov: [34, 33, 34, 36, 36, 36, 35, 34], focus: [10.5, 9.0, 4.3, 2.8, 3.0, 7.4, 8.1, 8.3], K: [55, 55, 70, 90, 90, 60, 55, 55], band: 0.06 },
  ];
  const labels = [
    ['RIVER BEND', { at: p0(3.0, -0.8, 2.3), from: W.bend, to: W.looks - 0.3, size: 0.055 }],
    ['FLOWING WATER', { at: [0.4, 0.95, -3.0], from: W.flowing, to: W.grains2 - 0.2, size: 0.045 }],
    ['GRAINS CARRIED AWAY', { at: [0.3, 0.25, -3.75], from: W.carrying, to: W.grains2 - 0.05, size: 0.045, icon: 'dot' }],
    ['NO SUPPORT', { at: [0.35, 1.3, -3.95], from: W.support, to: W.water4 - 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['A LITTLE AT A TIME', { at: p0(2.5, -0.95, 1.2), from: W.little, to: CUT.s10 - 0.05, size: 0.05, icon: 'tri' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
