// 020: a room with three walls and a ceiling; the camera side (+z) is open. Floor y = 0.
//   buildRoom({ x0, x1, zb, zf, h, wall, floor, tiles, dado, holes }) -> { g, plaster }
//   holes: openings cut in a wall: { wall: 'back' | 'left' | 'right', a, b, y0, y1 } (a..b along the wall: x for the back
//   wall, z for the side walls). Whatever fills an opening (a window, a door, a backdrop) is the caller's.
import * as THREE from 'three';
import { matte, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, rbox, scatter } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

export const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

// a black-and-white chequer of small tiles (a shop or office floor)
export function tileTex(a = '#e9e1cd', b = '#2f3440', n = 8) {
  return canvasTex(256, 256, (c, w, h) => {
    const s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? b : a; c.fillRect(i * s, j * s, s, s); }
    c.strokeStyle = 'rgba(40,30,30,0.25)'; c.lineWidth = 2;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); }
  });
}

// a wall from a to b (along its own axis) and 0..h high, with rectangular holes; returns boxes
function wallWithHoles(a, b, h, holes, mk) {
  const parts = [];
  const xs = [a, b, ...holes.flatMap((o) => [o.a, o.b])].sort((p, q) => p - q);
  for (let i = 0; i < xs.length - 1; i++) {
    const u0 = xs[i], u1 = xs[i + 1];
    if (u1 - u0 < 1e-4) continue;
    const mid = (u0 + u1) / 2, cut = holes.filter((o) => mid > o.a && mid < o.b).sort((p, q) => p.y0 - q.y0);
    let y = 0;
    for (const o of cut) { if (o.y0 > y) parts.push(mk(u0, u1, y, o.y0)); y = o.y1; }
    if (h > y) parts.push(mk(u0, u1, y, h));
  }
  return parts;
}

export function buildRoom({ x0 = -3.4, x1 = 3.4, zb = -2.8, zf = 6, h = 3.4, wall = '#b9b08e', floor = '#9a6a3c', tiles = null, dado = '#5c3722', holes = [], WT = 0.24 } = {}) {
  const g = new THREE.Group(), plaster = matte(wall, 0.92), ceil = matte('#ddd2b8', 0.95), trim = F.wood(dado, 204);
  let fm;
  if (tiles) {
    const t = tileTex(...tiles);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set((x1 - x0) / 1.6, (zf - zb) / 1.6);
    fm = new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.1 });
  } else {
    const fl = F.parquetTex(floor, 5).clone();
    fl.wrapS = fl.wrapT = THREE.RepeatWrapping;
    fl.repeat.set((x1 - x0) / 1.6, (zf - zb) / 1.6);
    fl.needsUpdate = true;
    fm = new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 1.1 });
  }
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 1, zf - zb + 0.4), fm, { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (zb + zf) / 2], cast: false }));
  const H = h + 0.2, of = (w) => holes.filter((o) => o.wall === w);
  for (const b of wallWithHoles(x0 - WT, x1 + WT, H, of('back'), (u0, u1, y0, y1) => box(u0, u1, y0, y1, zb - WT, zb, plaster))) g.add(b);
  for (const b of wallWithHoles(zb - WT, zf, H, of('left'), (u0, u1, y0, y1) => box(x0 - WT, x0, y0, y1, u0, u1, plaster))) g.add(b);
  for (const b of wallWithHoles(zb - WT, zf, H, of('right'), (u0, u1, y0, y1) => box(x1, x1 + WT, y0, y1, u0, u1, plaster))) g.add(b);
  g.add(box(x0 - WT, x1 + WT, h, h + 0.2, zb - WT, zf, ceil));
  // dado panelling to 1 m (skipping holes that reach the floor), dado rail, picture rail, cornice
  const dadoH = 1.0, wd = F.wood(dado, 205), dk = F.wood('#4a2c1a', 206);
  const run = (wallName, a, b, mk) => {
    const xs = [a, b, ...of(wallName).filter((o) => o.y0 < dadoH).flatMap((o) => [o.a, o.b])].sort((p, q) => p - q);
    for (let i = 0; i < xs.length - 1; i++) {
      const u0 = xs[i], u1 = xs[i + 1], mid = (u0 + u1) / 2;
      if (u1 - u0 < 0.05 || of(wallName).some((o) => o.y0 < dadoH && mid > o.a && mid < o.b)) continue;
      mk(u0, u1);
    }
  };
  run('back', x0, x1, (u0, u1) => {
    g.add(box(u0, u1, 0, dadoH, zb, zb + 0.03, wd, { cast: false }), box(u0, u1, dadoH - 0.03, dadoH + 0.03, zb, zb + 0.06, dk, { cast: false }), box(u0, u1, 0, 0.16, zb, zb + 0.05, dk, { cast: false }));
    const n = Math.max(1, Math.round((u1 - u0) / 0.62)), st = (u1 - u0) / n;
    g.add(scatter(rbox(st - 0.18, dadoH - 0.4, 0.014, 0.005, 1), F.wood('#7a4c2e', 207), n, (i, d) => d.position.set(u0 + (i + 0.5) * st, dadoH / 2 + 0.05, zb + 0.036), { cast: false }));
  });
  for (const [name, x, s] of [['left', x0, 1], ['right', x1, -1]]) run(name, zb, zf, (u0, u1) => {
    g.add(box(x + (s < 0 ? -0.03 : 0), x + (s > 0 ? 0.03 : 0), 0, dadoH, u0, u1, wd, { cast: false }), box(x + (s < 0 ? -0.06 : 0), x + (s > 0 ? 0.06 : 0), dadoH - 0.03, dadoH + 0.03, u0, u1, dk, { cast: false }), box(x + (s < 0 ? -0.05 : 0), x + (s > 0 ? 0.05 : 0), 0, 0.16, u0, u1, dk, { cast: false }));
  });
  for (const [y, t, d] of [[2.55, 0.045, 0.03], [h - 0.07, 0.14, 0.09]]) {
    g.add(box(x0, x1, y - t / 2, y + t / 2, zb, zb + d, trim, { cast: false }));
    g.add(box(x0, x0 + d, y - t / 2, y + t / 2, zb, zf, trim, { cast: false }));
    g.add(box(x1 - d, x1, y - t / 2, y + t / 2, zb, zf, trim, { cast: false }));
  }
  return { g, plaster };
}

// a painted backdrop on a plane behind a window or a door (a street, palms and hills): draw(c, w, h)
export function backdrop(w, h, draw) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(1024, Math.round((1024 * h) / w), (c, W, H) => draw(c, W, H)), fog: false }));
  return m;
}
