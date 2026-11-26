// 015: the shell of an interior. A floor, three walls and a ceiling round an open front (cameras stand at +z and look
// toward -z), an optional band of ribbon windows across the back wall with a painted skyline far behind it, a door in
// the right wall, ceiling light panels. Every interior of the video is built on it.
//   shell({ x0, x1, zb, zf, h, wall, floor, ribbon: { y0, y1 }, night, door: { z0, z1, h }, panels }) -> { g, box }
import * as THREE from 'three';
import { matte, mapped, metal, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, rbox, scatter, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

export const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

// a far skyline painted on one canvas: day (blue sky, sunlit towers) or night (navy sky, lit windows)
export function skylineTex({ night = false, seed = 5, w = 2048, h = 1024 } = {}) {
  const r = rng(seed);
  return canvasTex(w, h, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    if (night) { sky.addColorStop(0, '#0b1230'); sky.addColorStop(0.55, '#1c2a58'); sky.addColorStop(0.8, '#3a3a6a'); sky.addColorStop(1, '#4a3a5a'); }
    else { sky.addColorStop(0, '#6f97c8'); sky.addColorStop(0.55, '#a9c4de'); sky.addColorStop(0.8, '#e8d8c0'); sky.addColorStop(1, '#efd8b8'); }
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    if (night) for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(255,255,240,${0.2 + r() * 0.5})`; c.fillRect(r() * w, r() * h * 0.4, 2, 2); }
    // three rows of towers, far to near
    const rows = night ? [['#1a2244', 0.55, 0.06], ['#151b36', 0.42, 0.14], ['#0f1428', 0.3, 0.22]] : [['#9fb0c8', 0.55, 0], ['#7d8ea8', 0.42, 0], ['#5f6c84', 0.3, 0]];
    rows.forEach(([col, top, lit], ri) => {
      let x = -20;
      while (x < w) {
        const bw = 40 + r() * 110, bh = h * (top * (0.4 + r() * 0.9));
        const y = h - bh - ri * 10;
        c.fillStyle = col; c.fillRect(x, y, bw, h - y);
        if (r() < 0.25) { c.fillRect(x + bw * 0.3, y - bh * 0.15, bw * 0.4, bh * 0.15); }
        // windows
        for (let wy = y + 8; wy < h - 10; wy += 14) for (let wx = x + 6; wx < x + bw - 8; wx += 12) {
          if (night) { if (r() < lit + 0.08) { c.fillStyle = r() < 0.6 ? '#ffd98a' : '#fff1c8'; c.fillRect(wx, wy, 6, 7); } }
          else if (r() < 0.6) { c.fillStyle = `rgba(40,50,80,${0.18 + ri * 0.07})`; c.fillRect(wx, wy, 6, 7); }
        }
        x += bw + r() * 12;
      }
    });
    if (!night) { c.fillStyle = 'rgba(255,240,220,0.18)'; c.fillRect(0, h * 0.6, w, h * 0.4); }
  });
}

export function shell({ x0 = -4, x1 = 4, zb = -3, zf = 7, h = 3.2, wall = '#d2cab8', floor = null, ceil = '#e8e2d4', ribbon = null, night = false, door = null, panels = true, WT = 0.24, seed = 5 } = {}) {
  const g = new THREE.Group();
  const wm = matte(wall, 0.9), cm = matte(ceil, 0.95);
  const fm = floor || mapped(F.parquetTex('#9a6a3c', 5), 0.4);
  if (fm.map) { const t = fm.map.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((x1 - x0) / 1.6, (zf - zb) / 1.6); t.needsUpdate = true; fm.map = t; }
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 0.4, zf - zb + 0.4), fm, { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (zb + zf) / 2], cast: false }));
  // back wall: solid, or split round a ribbon window
  if (ribbon) {
    const { y0, y1 } = ribbon;
    g.add(box(x0 - WT, x1 + WT, 0, y0, zb - WT, zb, wm), box(x0 - WT, x1 + WT, y1, h + 0.2, zb - WT, zb, wm));
    const frame = metal('#aab2bc', 0.3);
    g.add(box(x0, x1, y0 - 0.06, y0, zb - 0.02, zb + 0.08, frame), box(x0, x1, y1, y1 + 0.06, zb - 0.02, zb + 0.08, frame));
    const n = Math.round((x1 - x0) / 1.5);
    g.add(scatter(new THREE.BoxGeometry(0.07, y1 - y0, 0.1), frame, n + 1, (i, d) => { d.position.set(x0 + (i * (x1 - x0)) / n, (y0 + y1) / 2, zb - 0.02); }, { cast: false }));
    g.add(M(new THREE.PlaneGeometry(x1 - x0, y1 - y0), glass(night ? '#26345a' : '#cfe4ee', night ? 0.18 : 0.12), { at: [(x0 + x1) / 2, (y0 + y1) / 2, zb - 0.1], cast: false }));
    // the sill and a convector under it
    g.add(box(x0, x1, y0 - 0.1, y0 - 0.06, zb, zb + 0.3, matte('#bfb6a4', 0.7)), box(x0, x1, 0, y0 - 0.12, zb, zb + 0.25, matte('#c9c2b2', 0.8)));
    g.add(scatter(new THREE.BoxGeometry(0.02, 0.3, 0.01), matte('#8f887a', 0.8), Math.round((x1 - x0) / 0.12), (i, d) => { d.position.set(x0 + 0.06 + i * 0.12, y0 - 0.35, zb + 0.255); }, { cast: false }));
    const sky = M(new THREE.PlaneGeometry(140, 70), new THREE.MeshBasicMaterial({ map: skylineTex({ night, seed }), fog: false }), { at: [(x0 + x1) / 2, (y0 + y1) / 2 + 8, zb - 40], cast: false, receive: false });
    if (!night) sky.material.color.setScalar(1.1);
    g.add(sky);
  } else g.add(box(x0 - WT, x1 + WT, 0, h + 0.2, zb - WT, zb, wm));
  // side walls (a doorway in the right one)
  g.add(box(x0 - WT, x0, 0, h + 0.2, zb - WT, zf, wm));
  if (door) {
    g.add(box(x1, x1 + WT, 0, h + 0.2, zb - WT, door.z0, wm), box(x1, x1 + WT, 0, h + 0.2, door.z1, zf, wm), box(x1, x1 + WT, door.h, h + 0.2, door.z0, door.z1, wm));
    g.add(box(x1 + WT, x1 + 2.4, 0, h, door.z0 - 1, door.z1 + 1, matte('#9a9080', 0.9), { cast: false })); // the corridor behind
  } else g.add(box(x1, x1 + WT, 0, h + 0.2, zb - WT, zf, wm));
  g.add(box(x0 - WT, x1 + WT, h, h + 0.2, zb - WT, zf, cm));
  // skirting
  const sk = matte('#5a4a3e', 0.7);
  g.add(box(x0, x1, 0, 0.1, zb, zb + 0.02, sk, { cast: false }), box(x0, x0 + 0.02, 0, 0.1, zb, zf, sk, { cast: false }), box(x1 - 0.02, x1, 0, 0.1, zb, zf, sk, { cast: false }));
  // ceiling light panels
  if (panels) {
    const pts = [];
    for (let x = x0 + 1.2; x < x1 - 0.6; x += 2.4) for (let z = zb + 1.2; z < zf - 0.6; z += 2.4) pts.push([x, z]);
    g.add(scatter(new THREE.PlaneGeometry(1.2, 0.6).rotateX(Math.PI / 2), glow(night ? '#9fb4d8' : '#fff6e4', night ? 0.6 : 1.6), pts.length, (i, d) => { d.position.set(pts[i][0], h - 0.01, pts[i][1]); }, { cast: false, receive: false }));
  }
  return { g };
}
