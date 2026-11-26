// 006: a room with three walls (the camera side is open), a ceiling, a window in the back wall with a town behind it.
// Used by the commissioner's office (New York, 1990) and Braess's study (1968).
//   buildRoom({ x0, x1, zb, zf, h, wall, floor, win: { x, w, sill, top }, town }) -> group; floor y = 0, back wall at zb
import * as THREE from 'three';
import { matte, mapped } from '@kit/toy/mat.js';
import { M, at } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

export function buildRoom({ x0 = -3.2, x1 = 3.2, zb = -2.6, zf = 7, h = 3.3, wall = '#a9ad98', floor = '#a2683a', trim = '#5c3722', win = { x: 1.4, w: 1.8, sill: 0.95, top: 2.95 }, town = {}, WT = 0.24 } = {}) {
  const g = new THREE.Group(), plaster = matte(wall, 0.92), ceil = matte('#d9cfb6', 0.95), tr = F.wood(trim, 204);
  const fl = F.parquetTex(floor, 5).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping;
  fl.repeat.set((x1 - x0) / 1.6, (zf - zb) / 1.6);
  fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 1, zf - zb + 0.4), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 1.1 }), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (zb + zf) / 2], cast: false }));
  const wx0 = win.x - win.w / 2, wx1 = win.x + win.w / 2;
  g.add(box(x0 - WT, wx0, 0, h + 0.2, zb - WT, zb, plaster), box(wx1, x1 + WT, 0, h + 0.2, zb - WT, zb, plaster));
  g.add(box(wx0, wx1, 0, win.sill, zb - WT, zb, plaster), box(wx0, wx1, win.top, h + 0.2, zb - WT, zb, plaster));
  g.add(box(x0 - WT, x0, 0, h + 0.2, zb - WT, zf, plaster), box(x1, x1 + WT, 0, h + 0.2, zb - WT, zf, plaster));
  g.add(box(x0 - WT, x1 + WT, h, h + 0.2, zb - WT, zf, ceil));
  // skirting, picture rail, cornice
  for (const [y, t, d] of [[0.07, 0.14, 0.03], [2.5, 0.045, 0.03], [h - 0.07, 0.14, 0.09]]) {
    g.add(box(x0, x1, y - t / 2, y + t / 2, zb, zb + d, tr, { cast: false }));
    g.add(box(x0, x0 + d, y - t / 2, y + t / 2, zb, zf, tr, { cast: false }));
    g.add(box(x1 - d, x1, y - t / 2, y + t / 2, zb, zf, tr, { cast: false }));
  }
  const sw = F.sashWindow({ w: win.w, sill: win.sill, top: win.top, blind: win.top - 0.35, wall: WT });
  sw.position.set(win.x, 0, zb);
  g.add(sw);
  const city = F.cityBackdrop({ seed: 8, ...town });
  city.position.set(win.x, 0, zb - WT);
  g.add(city);
  const rad = F.radiator({ w: Math.min(1.3, win.w - 0.3) });
  rad.position.set(win.x, 0, zb + 0.12);
  g.add(rad);
  return g;
}
export { box };
