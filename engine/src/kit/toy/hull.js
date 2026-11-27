// "Glossy toy" look: ship hulls. A smooth hull made from three profile functions, with a planked deck, and a paint
// texture in bands by height (bottom paint, boot-top, topsides, a sheer stripe). Lifted from 024's ships.js (where the
// same code still lives) so any video with a ship can use it; added for 041.
//
//   const h = hullGeometry({ L: 34, half: (u) => ..., top: (u) => ..., keel: (u) => ... });
//   g.add(M(h.geo, paint('#ffffff', { map: bandTex(h.ymin, h.ymax, [[-9, '#b23a2e'], [-0.1, '#1c1b22'], [0.2, '#2a2c34']]), side: THREE.DoubleSide })));
//   g.add(M(h.deck, mapped(plankTex(...))));
//
// The hull lies along x (stern at -L/2, bow at +L/2), y up with the waterline at y = 0, z across.
// half(u), top(u), keel(u): half-beam, deck-edge height and keel height at u = 0 (stern) .. 1 (bow).
import * as THREE from 'three';
import { canvasTex } from './mat.js';

// Returns { geo (sides, uv.y = height share), deck (cambered top), ymin, ymax }.
export function hullGeometry({ L, half, top, keel, n = 56, m = 9, fullness = 0.55, camber = 0.08 }) {
  const ring = 2 * m + 1, pos = [], uv = [], idx = [];
  let ymin = Infinity, ymax = -Infinity;
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = -L / 2 + u * L, hb = half(u), yt = top(u), yk = keel(u);
    for (let j = 0; j < ring; j++) {
      const s = j <= m ? 1 : -1, v = j <= m ? j / m : (2 * m - j) / m;
      const y = yt + (yk - yt) * v;
      const z = s * hb * Math.pow(Math.max(0, 1 - Math.pow(v, 2.4)), fullness);
      pos.push(x, y, z); uv.push(u, y);
      ymin = Math.min(ymin, y); ymax = Math.max(ymax, y);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < ring - 1; j++) {
    const a = i * ring + j, b = a + ring;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  // transom: a fan from the middle of the stern ring
  const c0 = pos.length / 3, y0 = (top(0) + keel(0)) / 2;
  pos.push(-L / 2, y0, 0); uv.push(0, y0);
  for (let j = 0; j < ring - 1; j++) idx.push(c0, j + 1, j);
  for (let k = 1; k < uv.length; k += 2) uv[k] = (uv[k] - ymin) / (ymax - ymin);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // deck: starboard edge, middle (cambered), port edge at every station
  const dp = [], du = [], di = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = -L / 2 + u * L, hb = half(u), yt = top(u);
    for (const [z, dy] of [[hb, 0], [0, camber * hb], [-hb, 0]]) { dp.push(x, yt + dy, z); du.push(x / 3, z / 3); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
    const a = i * 3 + j, b = a + 3;
    di.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const deck = new THREE.BufferGeometry();
  deck.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
  deck.setAttribute('uv', new THREE.Float32BufferAttribute(du, 2));
  deck.setIndex(di);
  deck.computeVertexNormals();
  return { geo, deck, ymin, ymax };
}

// A hull paint texture in bands by height. bands: [[yFrom, colour], ...] from the keel up.
export function bandTex(ymin, ymax, bands) {
  return canvasTex(8, 1024, (c, w, h) => {
    for (let i = 0; i < bands.length; i++) {
      const [y0, col] = bands[i], y1 = i + 1 < bands.length ? bands[i + 1][0] : ymax;
      const p0 = (Math.max(y0, ymin) - ymin) / (ymax - ymin), p1 = (Math.min(y1, ymax) - ymin) / (ymax - ymin);
      c.fillStyle = col;
      c.fillRect(0, h * (1 - p1), w, h * (p1 - p0) + 1);
    }
  });
}
