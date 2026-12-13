// "Glossy toy" look: landmarks. Added for 103 (the man who sold the Eiffel Tower); any video in Paris can use them.
//   eiffelTower({ h })   the Eiffel Tower built of real iron members: four curved lattice legs on stone piers, the arches,
//                        the first and second platforms with their friezes, railings and pavilions, the upper column,
//                        the top cabin, lantern and flagpole. Origin at the centre of its base; h = height to the tip.
//   members(segs, mat)   many straight iron members (girders, struts, braces) in one draw call.
import * as THREE from 'three';
import { paint, matte, mapped, glow, canvasTex } from './mat.js';
import { M, G, rbox, cyl, lathe, rng } from './parts.js';

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4();

// Many straight members in one draw call (an InstancedMesh of a unit box). segs: [[a, b, w, n?], ...]: from point a to
// point b, w wide and w * 0.6 deep; n (optional) is the normal of the face the member lies in, so a flat bar lies flat
// in its face. Points are [x, y, z] arrays.
export function members(segs, mat, { cast = true, depth = 0.6 } = {}) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, segs.length);
  segs.forEach(([a, b, w, n], i) => {
    _a.set(...a); _b.set(...b);
    _y.subVectors(_b, _a);
    const len = _y.length();
    _y.normalize();
    if (n) _z.set(...n); else _z.set(Math.abs(_y.y) > 0.9 ? 1 : 0, Math.abs(_y.y) > 0.9 ? 0 : 1, 0);
    _z.addScaledVector(_y, -_z.dot(_y));
    if (_z.lengthSq() < 1e-8) _z.set(_y.y, -_y.x, 0);
    _z.normalize();
    _x.crossVectors(_y, _z);
    _m.makeBasis(_x.multiplyScalar(w), _y.multiplyScalar(len), _z.multiplyScalar(w * depth));
    _c.addVectors(_a, _b).multiplyScalar(0.5);
    _m.setPosition(_c);
    im.setMatrixAt(i, _m);
  });
  im.instanceMatrix.needsUpdate = true;
  im.castShadow = cast;
  im.receiveShadow = true;
  im.computeBoundingBox?.();
  im.computeBoundingSphere?.();
  return im;
}

// The frieze round a platform: a brown band with a row of pale arches.
function friezeTex(base, seed) {
  return canvasTex(1024, 96, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    const n = 14, r = rng(seed);
    c.fillStyle = 'rgba(255,226,170,0.32)';
    for (let i = 0; i < n; i++) {
      const x0 = (i + 0.12) * (w / n), x1 = (i + 0.88) * (w / n), cx = (x0 + x1) / 2, rr = (x1 - x0) / 2;
      c.beginPath(); c.moveTo(x0, h * 0.86); c.lineTo(x0, h * 0.5); c.arc(cx, h * 0.5, rr, Math.PI, 0); c.lineTo(x1, h * 0.86); c.closePath(); c.fill();
    }
    c.strokeStyle = 'rgba(30,14,8,0.55)'; c.lineWidth = 4;
    for (const y of [3, h - 3]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(20,10,4,${0.06 + r() * 0.08})`; c.fillRect(r() * w, r() * h, 2 + r() * 6, 1 + r() * 3); }
  });
}
// A small pavilion's wall: cream with tall windows.
function pavilionTex(seed) {
  return canvasTex(256, 96, (c, w, h) => {
    c.fillStyle = '#efe0bf'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { const x = 14 + i * 40; c.fillStyle = '#4a6b8a'; c.fillRect(x, 22, 24, 52); c.fillStyle = 'rgba(255,240,200,0.5)'; c.fillRect(x + 2, 24, 8, 48); c.beginPath(); c.fillStyle = '#4a6b8a'; c.arc(x + 12, 22, 12, Math.PI, 0); c.fill(); }
    c.fillStyle = '#b8a07a'; c.fillRect(0, h - 10, w, 10);
  });
}

// The Eiffel Tower. o: { h (height to the tip, m), color (the iron), stone (the piers), lights (lamps along the
// platforms and up the corners, for night: userData.lamps, a group to show or hide), flag (a tricolour on the tip),
// chunk (multiplies the members' widths; raise it for a tiny model so the lattice still reads), seed }.
// userData: { h, w(u) / wi(u) (outer and inner half-width at height u * h), L1, L2 (platform heights, m), pier(sx, sz)
// (the centre of the top of the pier under that leg, [x, y, z]), pierTop (m), lamps }
export function eiffelTower({ h = 96, color = '#7d4a32', stone = '#cdb894', lights = false, flag = true, chunk = 1, seed = 3 } = {}) {
  const g = new THREE.Group();
  const H = h;
  const w = (u) => H * (0.013 + 0.195 * Math.exp(-3.2 * u)); // outer half-width
  const U2 = 0.386, U1 = 0.192, UT = 0.905;
  const wi = (u) => (u >= U2 ? 0 : H * 0.158 * Math.pow(1 - u / U2, 1.3)); // inner half-width (the gap between the legs)
  const PIER = 0.026 * H;
  const iron = paint(color, { roughness: 0.42, clearcoatRoughness: 0.2 });
  const segs = [];
  const k = chunk;
  const CH = 0.0062 * H * k, ST = 0.0038 * H * k, DI = 0.003 * H * k, FI = 0.0014 * H * k; // chord, strut, diagonal, fine
  const P = (x, u, z) => [x, u * H, z];
  // a lattice face between two edges e0(u) and e1(u) (functions -> [x, y, z]) over stations us; n = the face's normal
  function face(e0, e1, us, n, fine = 3) {
    for (let i = 0; i < us.length; i++) {
      segs.push([e0(us[i]), e1(us[i]), ST, n]);
      if (i === us.length - 1) break;
      const a0 = e0(us[i]), a1 = e1(us[i]), b0 = e0(us[i + 1]), b1 = e1(us[i + 1]);
      segs.push([a0, b1, DI, n], [a1, b0, DI, n]);
      // the fine lattice inside each panel
      for (let f = 1; f <= fine; f++) {
        const s = f / (fine + 1);
        const L = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
        segs.push([L(a0, a1, s), L(b0, b1, s), FI, n]);
        segs.push([L(a0, b0, s), L(a1, b1, s), FI, n]);
      }
    }
  }
  const pierAt = {};
  // ---- the four legs, from the piers to the second platform ----
  const legUs = [PIER / H];
  for (let i = 1; i <= 9; i++) legUs.push(PIER / H + ((U2 - PIER / H) * i) / 9);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const c0 = (u) => P(sx * w(u), u, sz * w(u)), c1 = (u) => P(sx * w(u), u, sz * wi(u)), c2 = (u) => P(sx * wi(u), u, sz * w(u)), c3 = (u) => P(sx * wi(u), u, sz * wi(u));
    for (const c of [c0, c1, c2, c3]) for (let i = 0; i < legUs.length - 1; i++) segs.push([c(legUs[i]), c(legUs[i + 1]), CH]);
    face(c0, c1, legUs, [sx, 0.5, 0]);
    face(c0, c2, legUs, [0, 0.5, sz]);
    face(c2, c3, legUs, [sx, 0, 0], 2);
    face(c1, c3, legUs, [0, 0, sz], 2);
    // the stone pier under the leg
    const x0 = sx * wi(0), x1 = sx * w(0), z0 = sz * wi(0), z1 = sz * w(0), mg = 0.006 * H;
    const pw = Math.abs(x1 - x0) + 2 * mg, pd = Math.abs(z1 - z0) + 2 * mg;
    const pier = M(rbox(pw, PIER, pd, 0.02 * PIER), matte(stone, 0.85), { at: [(x0 + x1) / 2, PIER / 2, (z0 + z1) / 2] });
    const cap = M(rbox(pw + 0.004 * H, 0.08 * PIER, pd + 0.004 * H, 0.01), matte('#b9a27c', 0.8), { at: [(x0 + x1) / 2, PIER * 0.96, (z0 + z1) / 2] });
    g.add(pier, cap);
    pierAt[`${sx},${sz}`] = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: pw, d: pd };
  }
  // ---- the arches, one in each face below the first platform ----
  const archY0 = 0.035, archY1 = 0.132, archX = wi(0.035);
  for (const [ax, s] of [['z', 1], ['z', -1], ['x', 1], ['x', -1]]) {
    const pt = (th, grow) => {
      const x = (archX + grow) * Math.cos(th), y = archY0 * H + ((archY1 - archY0) * H + grow) * Math.sin(th);
      const zz = s * w(y / H) * 0.995;
      return ax === 'z' ? [x, y, zz] : [zz, y, x];
    };
    const n = ax === 'z' ? [0, 0.4, s] : [s, 0.4, 0];
    const N = 22, band = 0.012 * H;
    for (let i = 0; i < N; i++) {
      const t0 = (Math.PI * i) / N, t1 = (Math.PI * (i + 1)) / N;
      segs.push([pt(t0, 0), pt(t1, 0), ST * 1.3, n], [pt(t0, band), pt(t1, band), ST * 1.3, n], [pt(t0, 0), pt(t0, band), FI * 1.5, n], [pt(t0, 0), pt(t1, band), FI * 1.5, n]);
    }
  }
  // ---- the upper column, from the second platform to the top ----
  const topUs = [];
  for (let i = 0; i <= 16; i++) topUs.push(U2 + ((UT - U2) * i) / 16);
  const q = (sx, sz) => (u) => P(sx * w(u), u, sz * w(u));
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) for (let i = 0; i < topUs.length - 1; i++) segs.push([q(sx, sz)(topUs[i]), q(sx, sz)(topUs[i + 1]), CH * 0.85]);
  face(q(1, 1), q(-1, 1), topUs, [0, 0.2, 1]);
  face(q(1, -1), q(-1, -1), topUs, [0, 0.2, -1]);
  face(q(1, 1), q(1, -1), topUs, [1, 0.2, 0]);
  face(q(-1, 1), q(-1, -1), topUs, [-1, 0.2, 0]);
  // girders under the first platform, joining the legs
  for (const s of [-1, 1]) {
    const y = U1 * H - 0.012 * H;
    for (const d of [0, 0.01 * H]) {
      segs.push([[-w(U1), y - d, s * w(U1)], [w(U1), y - d, s * w(U1)], ST * 1.4, [0, 0, s]]);
      segs.push([[s * w(U1), y - d, -w(U1)], [s * w(U1), y - d, w(U1)], ST * 1.4, [s, 0, 0]]);
    }
  }
  g.add(members(segs, iron));

  // ---- the platforms: decks, friezes, railings, pavilions ----
  const deckMat = paint(color, { roughness: 0.5 });
  function platform(u, out, hole, frH, fr) {
    const y = u * H, th = 0.007 * H;
    const half = out, mid = (out + hole) / 2, wid = out - hole;
    for (const s of [-1, 1]) {
      g.add(M(rbox(2 * half, th, wid, 0.002 * H), deckMat, { at: [0, y, s * mid] }));
      g.add(M(rbox(wid, th, 2 * hole, 0.002 * H), deckMat, { at: [s * mid, y, 0] }));
    }
    // the frieze band round the outside
    const tex = friezeTex(color, seed + Math.round(u * 100));
    tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(Math.max(1, Math.round((2 * half) / (frH * 6))), 1);
    const fm = mapped(tex, 0.5);
    for (const [rx, px, pz] of [[0, 0, half + 0.001], [Math.PI, 0, -half - 0.001], [Math.PI / 2, half + 0.001, 0], [-Math.PI / 2, -half - 0.001, 0]]) {
      g.add(M(new THREE.PlaneGeometry(2 * half, frH), fm, { at: [px, y - th / 2 - frH / 2 + th, pz], rot: [0, rx, 0], cast: false }));
    }
    g.add(M(rbox(2 * half - 0.002 * H, frH, 2 * half - 0.002 * H, 0.001 * H), deckMat, { at: [0, y - th / 2 - frH / 2 + th, 0], scale: [1, 1, 1] }));
    // railings: posts and a top rail
    const rail = [], rh = 0.012 * H, n = Math.max(8, Math.round((2 * half) / (0.01 * H)));
    for (const s of [-1, 1]) for (let i = 0; i <= n; i++) {
      const a = -half + (2 * half * i) / n;
      rail.push([[a, y + th / 2, s * half], [a, y + th / 2 + rh, s * half], FI * 0.8], [[s * half, y + th / 2, a], [s * half, y + th / 2 + rh, a], FI * 0.8]);
    }
    for (const s of [-1, 1]) {
      rail.push([[-half, y + th / 2 + rh, s * half], [half, y + th / 2 + rh, s * half], FI * 1.4], [[s * half, y + th / 2 + rh, -half], [s * half, y + th / 2 + rh, half], FI * 1.4]);
    }
    g.add(members(rail, iron, { cast: false }));
    return y + th / 2;
  }
  const y1 = platform(U1, w(U1) + 0.008 * H, wi(U1) * 0.7, 0.022 * H, 1);
  const y2 = platform(U2, w(U2) + 0.006 * H, 0.0001 * H + 0.02 * H, 0.012 * H, 2);
  // the four pavilions of the first floor, one along each side
  const pavC = ['#c44140', '#2f6f9a', '#3f7a52', '#c98a2a'];
  [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dx, dz], i) => {
    const pw = 0.09 * H, pd = 0.022 * H, ph = 0.017 * H;
    const pav = new THREE.Group();
    const wall = mapped(pavilionTex(seed + i), 0.7);
    pav.add(M(rbox(pw, ph, pd, 0.001 * H), wall, { at: [0, ph / 2, 0] }));
    // a pitched roof: a three-sided prism along the pavilion, its ridge up
    const roof = M(new THREE.CylinderGeometry(pd * 0.62, pd * 0.62, pw * 1.04, 3, 1), paint(pavC[i], { roughness: 0.3 }), { at: [0, ph + pd * 0.3, 0] });
    roof.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'YXZ');
    pav.add(roof);
    const off = w(U1) - pd * 0.9;
    pav.position.set(dx * off, y1, dz * off);
    pav.rotation.y = dx ? Math.PI / 2 : 0;
    g.add(pav);
  });
  // ---- the top: cabin, lantern, flagpole ----
  const yT = UT * H, cw = w(UT) * 1.35;
  g.add(M(rbox(2 * cw, 0.006 * H, 2 * cw, 0.001 * H), deckMat, { at: [0, yT, 0] }));
  const cabTex = canvasTex(256, 64, (c, W, Hh) => { c.fillStyle = color; c.fillRect(0, 0, W, Hh); for (let i = 0; i < 8; i++) { c.fillStyle = '#f3dca0'; c.fillRect(8 + i * 31, 14, 20, 36); } });
  g.add(M(rbox(2 * cw * 0.8, 0.02 * H, 2 * cw * 0.8, 0.001 * H), mapped(cabTex, 0.5), { at: [0, yT + 0.013 * H, 0] }));
  g.add(M(lathe([[cw * 0.75, 0], [cw * 0.6, 0.01 * H], [cw * 0.3, 0.02 * H], [cw * 0.25, 0.03 * H], [cw * 0.12, 0.035 * H], [0, 0.04 * H]], 16), deckMat, { at: [0, yT + 0.023 * H, 0] }));
  const mast = M(cyl(0.0012 * H * k, 0.06 * H, 8, 0.0025 * H * k), paint('#5a3524', { roughness: 0.4 }), { at: [0, yT + 0.06 * H + 0.03 * H, 0] });
  g.add(mast);
  if (flag) {
    const ft = canvasTex(96, 64, (c) => { c.fillStyle = '#2a4aa0'; c.fillRect(0, 0, 32, 64); c.fillStyle = '#f4f1ea'; c.fillRect(32, 0, 32, 64); c.fillStyle = '#d23a32'; c.fillRect(64, 0, 32, 64); });
    g.add(M(new THREE.PlaneGeometry(0.03 * H, 0.02 * H), new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: 0.8 }), { at: [0.015 * H, yT + 0.105 * H, 0], cast: false }));
  }
  // ---- lamps for night ----
  const lamps = new THREE.Group();
  if (lights) {
    const lm = glow('#ffd58a', 4.5), dot = new THREE.SphereGeometry(0.0022 * H, 8, 6);
    const add = (x, y, z) => lamps.add(M(dot, lm, { at: [x, y, z], cast: false }));
    for (const [y, half] of [[y1 + 0.012 * H, w(U1) + 0.008 * H], [y2 + 0.012 * H, w(U2) + 0.006 * H]]) {
      const n = Math.round((2 * half) / (0.012 * H));
      for (let i = 0; i <= n; i++) { const a = -half + (2 * half * i) / n; add(a, y, half); add(a, y, -half); add(half, y, a); add(-half, y, a); }
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 1; i < 40; i++) {
      const u = (PIER / H) + ((UT - PIER / H) * i) / 40;
      add(sx * w(u) * 1.01, u * H, sz * w(u) * 1.01);
    }
    add(0, yT + 0.065 * H, 0);
    g.add(lamps);
  }
  g.userData = {
    h: H, w, wi, L1: y1, L2: y2, pierTop: PIER, lamps,
    pier: (sx, sz) => { const p = pierAt[`${sx},${sz}`]; return [p.x, PIER, p.z]; },
    pierSize: (sx, sz) => { const p = pierAt[`${sx},${sz}`]; return [p.w, PIER, p.d]; },
  };
  return g;
}
