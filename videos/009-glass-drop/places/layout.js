// 009 shared: helpers, the glass drop, textures and the per-place actor bookkeeping.
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, woodTex, signTex, hullMat, plasterTex, brickTex,
  Batch, boxMesh, stoneTex, ironTex,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import timing from '../timing.json';

export const { W } = timing;

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  const s = o.s || 1;
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(s, s, s));
}
export const label = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));
export function makePuffs(parent, n, color, size, hull = true, basic = false) {
  const geo = new THREE.SphereGeometry(size, 14, 10), hg = new THREE.SphereGeometry(size * 1.08, 14, 10), mat = basic ? flat(color) : toon(color), out = [];
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, mat));
    if (hull) g.add(new THREE.Mesh(hg, hullMat));
    g.visible = false;
    parent.add(g);
    out.push(g);
  }
  return out;
}
// particles thrown out from a point at t0 with gravity
export function makeBurst(parent, n, color, size, seed, o = {}) {
  const { spread = 1, up = 1, life = 0.9, grav = 4.9 } = o;
  const r = rng(seed), geo = new THREE.SphereGeometry(size, 6, 4), mat = flat(color), parts = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.visible = false;
    parent.add(m);
    const a = r() * TAU, sp = (0.3 + r() * 1.0) * spread;
    parts.push({ m, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp * 0.7, vy: (0.4 + r() * 1.8) * up, s: 0.5 + r() });
  }
  return (t0, t, x, y, z, floor = -9) => {
    const dt = t - t0;
    for (const p of parts) {
      const py = Math.max(floor, y + p.vy * dt - grav * dt * dt);
      p.m.visible = dt > 0 && dt < life;
      if (!p.m.visible) continue;
      p.m.position.set(x + p.vx * dt, py, z + p.vz * dt);
      p.m.scale.setScalar(p.s * (1 - 0.5 * dt / life));
    }
  };
}

// ---- the drop -------------------------------------------------------------------
// profile [y, r]: the fat head at the bottom, the long thin tail going up. Head centre at y = 1.6.
export const PROFILE = [[0.8, 0.0], [0.86, 0.3], [1.0, 0.55], [1.25, 0.74], [1.6, 0.8], [1.95, 0.74], [2.3, 0.6], [2.7, 0.42], [3.2, 0.27], [3.8, 0.17], [4.6, 0.11], [5.4, 0.08], [6.4, 0.06], [6.45, 0.0]];
export const HEAD_C = 1.6, TAIL_TOP = 6.45, TIP_FROM = 5.5;
export function dropLathe(y0, y1, grow = 0, k = 1) {
  const pts = [];
  for (const [y, r] of PROFILE) if (y >= y0 - 1e-6 && y <= y1 + 1e-6) pts.push(new THREE.Vector2(Math.max(0.001, r * k + (r > 0.01 ? grow : 0)), y - HEAD_C));
  return new THREE.LatheGeometry(pts, 16);
}
export const GLASS = '#cfeff7';
// a small solid drop (body + breakable tail tip), axis along local +y, head centre at the origin; s = scale
export function makeDrop(s, o = {}) {
  const g = new THREE.Group(), body = new THREE.Group(), tip = new THREE.Group();
  const mat = o.mat || toon(o.color || GLASS), hk = 0.012 / s;
  body.add(new THREE.Mesh(dropLathe(0.8, TIP_FROM), mat), new THREE.Mesh(dropLathe(0.8, TIP_FROM, hk), hullMat));
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), flat('#ffffff'));
  hl.position.set(-0.3, 0.3, 0.62);
  hl.scale.set(1, 1.5, 0.4);
  body.add(hl);
  const tg = new THREE.Group();
  tg.position.y = TIP_FROM - HEAD_C;
  const tgeo = new THREE.CylinderGeometry(0.06, 0.08, TAIL_TOP - TIP_FROM, 8), th = new THREE.CylinderGeometry(0.06 + hk, 0.08 + hk, TAIL_TOP - TIP_FROM, 8);
  tgeo.translate(0, (TAIL_TOP - TIP_FROM) / 2, 0); th.translate(0, (TAIL_TOP - TIP_FROM) / 2, 0);
  tg.add(new THREE.Mesh(tgeo, mat), new THREE.Mesh(th, hullMat));
  tip.add(tg);
  g.add(body, tip);
  g.scale.setScalar(s);
  return { g, body, tip: tg };
}
export function dropShape(k = 1, yTop = TAIL_TOP) {
  const s = new THREE.Shape(), P = PROFILE.filter(([y]) => y <= yTop + 1e-6);
  s.moveTo(0, P[0][0]);
  for (const [y, r] of P) s.lineTo(r * k, y);
  s.lineTo(0, P[P.length - 1][0] + 0.02);
  for (let i = P.length - 1; i >= 0; i--) s.lineTo(-P[i][1] * k, P[i][0]);
  s.closePath();
  return s;
}

export function floorTex() {
  return tex(512, 512, (c, w, h) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#e9dcc0' : '#b98a62'; c.fillRect(i * 128, j * 128, 128, 128); }
    c.strokeStyle = 'rgba(60,40,40,0.45)'; c.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); }
  }, [5, 4]);
}
export function boardTex() {
  return tex(512, 512, (c, w, h) => {
    const r = rng(31);
    c.fillStyle = '#1f3d4f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.fillStyle = i % 2 ? 'rgba(210,235,240,0.06)' : 'rgba(10,20,30,0.12)'; c.beginPath(); c.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, (r() - 0.5) * 0.6, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(190,225,235,0.16)'; c.lineWidth = 2;
    for (let x = 32; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 32; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }, [3, 4]);
}

// One place: its group, the people in it and its animations. update(t, camPos) runs them.
export function makePlace(name) {
  const p = new THREE.Group(); p.name = name;
  const chars = [], anims = [];
  const regChar = (parent, c, x, y, z, baseYaw = 0, fn = null) => {
    c.g.position.set(x, y, z);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };
  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn, parent } of chars) {
      if (!parent.visible) continue;
      if (fn) fn(t);
      c.face(camV, baseYaw);
    }
  }
  return { p, regChar, anims, update };
}
