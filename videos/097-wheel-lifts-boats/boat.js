// 097: the toy narrowboat. One model, used by the wheel place, the lock staircase and the reveal.
// Built along x (stern -L/2, bow +L/2), waterline at y = 0, so a bob() from water.js can sit it on the water.
import * as THREE from 'three';
import { paint, matte, brass, steel, glass } from '@kit/toy/mat.js';
import { M, G, rbox, cyl, band } from '@kit/toy/parts.js';
import { hullGeometry, bandTex } from '@kit/toy/hull.js';

export const BOAT_L = 12, BOAT_HALF = 1.05;

export function makeBoat({ hull = '#c8372f', cabin = '#f2e6c9', roof = '#2f7d5b', trim = '#f2b24a', L = BOAT_L, half = BOAT_HALF } = {}) {
  const g = new THREE.Group();
  const taper = (u) => (u > 0.86 ? 1 - Math.pow((u - 0.86) / 0.14, 2) * 0.82 : u < 0.06 ? 0.82 + (u / 0.06) * 0.18 : 1);
  const h = hullGeometry({ L, half: (u) => half * taper(u), top: (u) => 0.5 + 0.18 * Math.pow(u, 3) + 0.06 * Math.pow(1 - u, 2), keel: (u) => -0.38 + 0.08 * u, fullness: 0.5, camber: 0.04 });
  g.add(M(h.geo, paint('#ffffff', { map: bandTex(h.ymin, h.ymax, [[-9, '#1b1a22'], [-0.1, hull], [0.46, trim]]), side: THREE.DoubleSide })));
  g.add(M(h.deck, matte('#7d6244', 0.8, { side: THREE.DoubleSide })));
  // cabin: cream sides with a green roof, brass portholes, a chimney, a roof rack of planks and a lamp
  const cx = -L * 0.08, cl = L * 0.5, ch = 1.15;
  g.add(M(rbox(cl, ch, half * 1.7, 0.12), paint(cabin, { roughness: 0.34 }), { at: [cx, 0.62 + ch / 2, 0] }));
  g.add(M(rbox(cl + 0.35, 0.16, half * 1.95, 0.07), paint(roof), { at: [cx, 0.62 + ch + 0.08, 0] }));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = cx - cl * 0.36 + i * (cl * 0.24);
    g.add(M(cyl(0.2, 0.06, 18), brass(0.25), { at: [x, 1.25, s * (half * 0.85 + 0.012)], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.15, 0.07, 18), glass('#a8d8ee', 0.7), { at: [x, 1.25, s * (half * 0.85 + 0.02)], rot: [Math.PI / 2, 0, 0], cast: false }));
  }
  g.add(M(cyl(0.12, 0.7, 14), brass(0.3), { at: [cx + cl * 0.3, 0.62 + ch + 0.5, 0.25] }));
  g.add(M(cyl(0.17, 0.08, 14), brass(0.3), { at: [cx + cl * 0.3, 0.62 + ch + 0.88, 0.25] }));
  for (let i = 0; i < 3; i++) g.add(M(rbox(cl * 0.7, 0.07, 0.2, 0.02), matte('#a07a4e', 0.8), { at: [cx - cl * 0.05, 0.62 + ch + 0.2, -0.45 + i * 0.45] }));
  // fore deck: a brass-trimmed bow locker, a rope fender and a lantern
  g.add(M(rbox(L * 0.16, 0.38, half * 1.4, 0.08), paint(roof), { at: [L * 0.36, 0.78, 0] }));
  g.add(M(new THREE.TorusGeometry(half * 0.95, 0.09, 10, 28, Math.PI), matte('#cdb88a', 0.9), { at: [L / 2 - 0.08, 0.32, 0], rot: [0, Math.PI / 2, 0] }));
  g.add(M(cyl(0.1, 0.22, 12), brass(0.25), { at: [L * 0.43, 1.08, 0] }), M(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffd98a' }), { at: [L * 0.43, 1.24, 0], cast: false }));
  // stern: tiller, rudder post, a pot plant
  g.add(M(cyl(0.05, 1.0, 8), steel(0.3), { at: [-L / 2 + 0.7, 1.05, 0], rot: [0, 0, 0.95] }));
  g.add(M(cyl(0.18, 0.28, 12), paint('#c25a2c'), { at: [-L / 2 + 1.1, 0.78, half * 0.55] }));
  g.add(M(new THREE.SphereGeometry(0.22, 10, 8), matte('#4f8a3f', 0.9), { at: [-L / 2 + 1.1, 1.04, half * 0.55] }));
  // brass gunwale rails along both sides, and name plates
  for (const s of [-1, 1]) g.add(M(rbox(L * 0.8, 0.05, 0.06, 0.02), brass(0.25), { at: [0, 0.57, s * (half - 0.02)] }));
  return g;
}
