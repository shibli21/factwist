// 022: the desert test tracks. Shared by the California track (places/muroc.js) and the New Mexico track
// (places/holloman.js): sand and lakebed ground, a rail track with sleepers, far mountain ranges, a concrete
// blockhouse, desert shrubs and Joshua trees, distance boards, a film-camera tower and a water-brake trough.
// Everything is geometry and canvas textures made in code. The track runs along +x, centred on z = 0; rail tops at RAIL.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, scatter, signTex, sandbags, drum, crate, concreteTex } from '@kit/toy/parts.js';

export const RAIL = 0.52; // rail top above the ground
export const GAUGE = 1.5; // rail centre to rail centre

// sand / dry lakebed with mottling, wind ripples, grit and (for a lakebed) mud cracks
export function sandTex(seed = 2, base = '#d9c3a0', { repeat = [40, 40], cracks = false, ripples = true } = {}) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.12, (r() - 0.5) * 0.09);
      c.fillStyle = `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.16)`;
      c.beginPath(); c.ellipse(r() * w, r() * h, 30 + r() * 90, 20 + r() * 50, r() * 3, 0, 6.283); c.fill();
    }
    if (ripples) {
      c.lineWidth = 2.2;
      for (let i = 0; i < 30; i++) {
        const y = r() * h, x = r() * w, l = 80 + r() * 160;
        c.strokeStyle = `rgba(140,105,80,${0.05 + r() * 0.06})`;
        c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y - 8, x + l * 0.7, y + 8, x + l, y); c.stroke();
      }
    }
    if (cracks) {
      c.lineWidth = 1.6;
      for (let i = 0; i < 90; i++) {
        let x = r() * w, y = r() * h;
        c.strokeStyle = `rgba(120,95,80,${0.14 + r() * 0.12})`;
        c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; c.lineTo(x, y); }
        c.stroke();
      }
    }
    for (let i = 0; i < 4200; i++) { const v = r(); c.fillStyle = v > 0.5 ? 'rgba(255,244,222,0.32)' : 'rgba(110,80,60,0.22)'; c.fillRect(r() * w, r() * h, 1.6, 1.6); }
  }, { repeat });
}

// the ground: a big sand plane, with the track bed's gravel strip along it
export function desertGround({ base = '#d9c3a0', seed = 2, cracks = false, x0 = -400, x1 = 700, z0 = -500, z1 = 300 } = {}) {
  const g = new THREE.Group();
  const w = x1 - x0, d = z1 - z0;
  g.add(M(new THREE.PlaneGeometry(w, d), mapped(sandTex(seed, base, { repeat: [w / 9, d / 9], cracks }), 0.96), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], cast: false }));
  // a gravel strip under the track
  const grav = canvasTex(256, 64, (c, W, H) => {
    c.fillStyle = '#9a8f86'; c.fillRect(0, 0, W, H);
    const r = rng(seed + 5);
    for (let i = 0; i < 1500; i++) { const v = 90 + r() * 90; c.fillStyle = `rgba(${v},${v - 8},${v - 14},0.7)`; c.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3); }
  }, { repeat: [w / 4, 1] });
  g.add(M(new THREE.PlaneGeometry(w, 4.6), mapped(grav, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0.006, 0], cast: false }));
  return g;
}

// the track: a concrete bed, two steel rails with clips, sleepers every metre (one draw call each)
export function track(x0, x1, { seed = 1 } = {}) {
  const g = new THREE.Group(), L = x1 - x0, cx = (x0 + x1) / 2;
  const bed = mapped(concreteTex(seed, 3), 0.85);
  bed.map.repeat.set(L / 3, 1);
  g.add(M(new THREE.BoxGeometry(L, 0.3, GAUGE + 0.9), bed, { at: [cx, 0.15, 0] }));
  const railM = steel(0.22);
  for (const s of [-1, 1]) {
    g.add(M(new THREE.BoxGeometry(L, 0.07, 0.14), railM, { at: [cx, RAIL - 0.035, (s * GAUGE) / 2] }));
    g.add(M(new THREE.BoxGeometry(L, 0.12, 0.05), railM, { at: [cx, RAIL - 0.13, (s * GAUGE) / 2] }));
    g.add(M(new THREE.BoxGeometry(L, 0.03, 0.24), iron(0.5), { at: [cx, 0.315, (s * GAUGE) / 2] }));
  }
  const n = Math.floor(L / 1.0);
  g.add(scatter(new THREE.BoxGeometry(0.22, 0.05, GAUGE + 0.7), matte('#6e6258', 0.9), n, (i, d) => { d.position.set(x0 + 0.5 + i, 0.31, 0); }, { receive: true }));
  // rail clips: little iron blocks each side of each rail every 2 m
  const clips = Math.floor(L / 2) * 4;
  g.add(scatter(new THREE.BoxGeometry(0.1, 0.06, 0.06), iron(0.45), clips, (i, d) => {
    const k = Math.floor(i / 4), j = i % 4, s = j < 2 ? -1 : 1, side = j % 2 ? 1 : -1;
    d.position.set(x0 + 1 + k * 2, 0.36, (s * GAUGE) / 2 + side * 0.1);
  }));
  return g;
}

// a water-brake trough between the rails, with dams that hold water at rising depths
export function trough(x0, x1) {
  const g = new THREE.Group(), L = x1 - x0, cx = (x0 + x1) / 2;
  g.add(M(new THREE.BoxGeometry(L, 0.06, 0.62), matte('#5f6670', 0.6), { at: [cx, 0.33, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(L, 0.22, 0.05), steel(0.35), { at: [cx, 0.42, s * 0.32] }));
  const water = new THREE.MeshPhysicalMaterial({ color: '#5fb6d6', roughness: 0.05, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.72, envMapIntensity: 2 });
  g.add(M(new THREE.PlaneGeometry(L, 0.58), water, { rot: [-Math.PI / 2, 0, 0], at: [cx, 0.49, 0], cast: false }));
  for (let x = x0 + 4; x < x1; x += 6) g.add(M(rbox(0.04, 0.2, 0.58, 0.01), paint('#e2622c', { roughness: 0.4 }), { at: [x, 0.43, 0] }));
  return g;
}

// a far mountain range: low-poly peaks in hazy violet, as a backdrop along the far side
export function range({ x0 = -300, x1 = 600, z = -260, h = 60, seed = 3, colors = ['#8c7f97', '#7d7290', '#988aa0'], n = 18, snow = false } = {}) {
  const r = rng(seed), g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + r() * 0.6) / n) * (x1 - x0), hh = h * (0.55 + r() * 0.6), w = (x1 - x0) / n * (1.6 + r());
    const geo = new THREE.ConeGeometry(1, 1, 6 + Math.floor(r() * 3), 3);
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) { const y = pos.getY(k); if (y > -0.49 && y < 0.49) { pos.setX(k, pos.getX(k) * (0.85 + r() * 0.3)); pos.setZ(k, pos.getZ(k) * (0.85 + r() * 0.3)); pos.setY(k, y + (r() - 0.5) * 0.08); } }
    geo.computeVertexNormals();
    const m = M(geo, new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 1, flatShading: true }), { at: [x, hh / 2 - 1, z - r() * 40], scale: [w / 2, hh, w / 3], cast: false });
    m.rotation.y = r() * 3;
    g.add(m);
    if (snow && hh > h * 0.8) g.add(M(new THREE.ConeGeometry(1, 1, 7), matte('#eef0f4', 0.9), { at: [x, hh - 1 - hh * 0.09, m.position.z], scale: [w * 0.09, hh * 0.18, w * 0.06], cast: false }));
  }
  return g;
}

// a flat-topped mesa for the middle distance
export function mesa({ w = 60, h = 14, d = 30, seed = 1, color = '#b48a6a', cap = '#9c7458' } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const geo = new THREE.CylinderGeometry(0.42, 0.5, 1, 9, 3);
  const pos = geo.attributes.position;
  for (let k = 0; k < pos.count; k++) { const y = pos.getY(k); if (y < 0.49) { pos.setX(k, pos.getX(k) * (0.88 + r() * 0.24)); pos.setZ(k, pos.getZ(k) * (0.88 + r() * 0.24)); } }
  geo.computeVertexNormals();
  g.add(M(geo, new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true }), { at: [0, h / 2, 0], scale: [w, h, d], cast: false }));
  g.add(M(new THREE.CylinderGeometry(0.44, 0.44, 0.05, 9), new THREE.MeshStandardMaterial({ color: cap, roughness: 1, flatShading: true }), { at: [0, h, 0], scale: [w, h, d], cast: false }));
  return g;
}

// round desert shrubs (creosote, saltbush) scattered over an area, skipping the track
export function shrubs(area, n = 600, seed = 1, colors = ['#7d8a52', '#8f9a5e', '#6c7a48', '#a3a06a'], keep = (x, z) => Math.abs(z) > 3) {
  const r = rng(seed), [x0, z0, x1, z1] = area;
  return scatter(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), n, (i, d) => {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), s = 0.25 + r() * 0.5;
    if (!keep(x, z)) return false;
    d.position.set(x, s * 0.45, z);
    d.scale.set(s * (1 + r() * 0.4), s * 0.75, s * (1 + r() * 0.4));
    d.rotation.y = r() * 6;
  }, { cast: true, colors });
}

// small desert stones
export function stones(area, n = 900, seed = 1, colors = ['#a39282', '#8f7f70', '#b8a690', '#7a6c60']) {
  const r = rng(seed), [x0, z0, x1, z1] = area;
  return scatter(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 1 }), n, (i, d) => {
    const s = 0.03 + r() * 0.07;
    d.position.set(x0 + r() * (x1 - x0), s * 0.35, z0 + r() * (z1 - z0));
    d.rotation.set(r() * 6, r() * 6, r() * 6);
    d.scale.set(s * (0.8 + r() * 0.8), s * 0.6, s * (0.8 + r() * 0.8));
  }, { cast: true, colors });
}

// a Joshua tree: a shaggy trunk that forks into arms ending in spiky leaf balls
export function joshua(h = 4.5, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), bark = matte('#7a6650', 0.95), leaf = new THREE.MeshStandardMaterial({ color: '#7f9150', roughness: 0.9, flatShading: true });
  const spike = new THREE.IcosahedronGeometry(0.42, 0);
  const arm = (p0, dir, len, depth) => {
    const p1 = p0.clone().addScaledVector(dir, len);
    g.add(M(pipe([p0, p0.clone().lerp(p1, 0.5).add(new THREE.Vector3(0, 0.1, 0)), p1], 0.16 - depth * 0.035, 7, 10), bark));
    if (depth >= 2) {
      const b = M(spike, leaf, { at: [p1.x, p1.y + 0.18, p1.z], scale: [1.0, 1.25, 1.0] });
      b.rotation.set(r() * 3, r() * 3, r() * 3);
      g.add(b);
      return;
    }
    const k = 2 + (r() > 0.6 ? 1 : 0);
    for (let i = 0; i < k; i++) {
      const a = r() * 6.28, up = 0.5 + r() * 0.5;
      arm(p1, new THREE.Vector3(Math.cos(a) * (1 - up), up, Math.sin(a) * (1 - up)).normalize(), len * (0.55 + r() * 0.2), depth + 1);
    }
  };
  arm(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0), h * 0.5, 0);
  return g;
}

// a yucca: a ball of stiff leaves on a stub
export function yucca(s = 1, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), mat = paint('#7f9a58', { roughness: 0.5, clearcoat: 0.2 });
  const blade = new THREE.ConeGeometry(0.03 * s, 0.7 * s, 4);
  blade.translate(0, 0.35 * s, 0);
  for (let i = 0; i < 26; i++) {
    const b = M(blade, mat);
    b.position.y = 0.1 * s;
    b.rotation.set((r() - 0.5) * 2.2, r() * 6.28, (r() - 0.5) * 2.2);
    g.add(b);
  }
  return g;
}

// the blockhouse: a squat concrete bunker with slit windows, a steel door, a periscope, sandbags and a sign
export function blockhouse({ w = 7, d = 5, h = 3, sign = null, seed = 1, door = '#3f6f8a' } = {}) {
  const g = new THREE.Group();
  const con = mapped(concreteTex(seed + 2, 2), 0.82);
  con.map.repeat.set(2, 1);
  g.add(M(rbox(w, h, d, 0.12), con, { at: [0, h / 2, 0] }));
  g.add(M(rbox(w + 0.6, 0.35, d + 0.6, 0.1), con, { at: [0, h + 0.15, 0] }));
  // slit windows of thick glass facing +z (toward the track)
  for (const x of [-w * 0.28, w * 0.05, w * 0.32]) {
    g.add(M(rbox(1.2, 0.3, 0.2, 0.03), matte('#2a2a32', 0.6), { at: [x, h * 0.68, d / 2 + 0.02] }));
    g.add(M(new THREE.PlaneGeometry(1.1, 0.22), glass('#8fc2d8', 0.6), { at: [x, h * 0.68, d / 2 + 0.13], cast: false }));
  }
  // steel door on the end
  g.add(M(rbox(0.1, 2.0, 1.0, 0.02), paint(door, { roughness: 0.4 }), { at: [w / 2 + 0.03, 1.0, d * 0.15] }));
  g.add(M(cyl(0.03, 0.18, 8), steel(), { at: [w / 2 + 0.1, 1.0, d * 0.15 + 0.35], rot: [Math.PI / 2, 0, 0] }));
  // a periscope and an aerial on the roof
  g.add(M(cyl(0.09, 1.1, 10), iron(), { at: [w * 0.25, h + 0.8, 0.6] }), M(rbox(0.3, 0.22, 0.22, 0.03), iron(), { at: [w * 0.25, h + 1.4, 0.68] }));
  g.add(M(cyl(0.02, 3.2, 6), steel(), { at: [-w * 0.35, h + 1.9, -0.8] }));
  g.add(M(new THREE.SphereGeometry(0.09, 10, 8), glow('#ff4a3a', 3.5), { at: [-w * 0.35, h + 3.5, -0.8], cast: false }));
  // sandbag wall in front
  g.add(at(sandbags(10, 3, seed + 4), 0, 0, d / 2 + 1.1));
  if (sign) {
    const tex = signTex(sign, { w: 768, h: 192, bg: '#efe6d0', fg: '#2a2430', border: '#2a2430' });
    g.add(M(rbox(w * 0.62, 0.68, 0.06, 0.02), matte('#2a2430', 0.6), { at: [-w * 0.05, h + 0.62, d / 2 + 0.05] }));
    g.add(M(new THREE.PlaneGeometry(w * 0.6, 0.64), mapped(tex, 0.7), { at: [-w * 0.05, h + 0.62, d / 2 + 0.085], cast: false }));
  }
  return g;
}

// a distance board on two posts beside the track
export function distanceBoard(text, seed = 1) {
  const g = new THREE.Group(), post = matte('#5a4638', 0.9);
  for (const x of [-0.45, 0.45]) g.add(M(cyl(0.04, 1.5, 8), post, { at: [x, 0.75, 0] }));
  g.add(M(rbox(1.2, 0.5, 0.05, 0.01), matte('#efe6d0', 0.6), { at: [0, 1.3, 0] }));
  g.add(M(new THREE.PlaneGeometry(1.12, 0.42), mapped(signTex([text], { w: 384, h: 144, bg: '#efe6d0', fg: '#c44140', border: null }), 0.6), { at: [0, 1.3, 0.03], cast: false }));
  return g;
}

// a film-camera tower: a lattice tower with a platform and a big camera on a tripod head, aimed along -z (at the track)
export function cameraTower(h = 3.2) {
  const g = new THREE.Group(), fr = paint('#d9a33a', { roughness: 0.4 });
  for (const x of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) g.add(M(cyl(0.04, h, 8), fr, { at: [x, h / 2, z] }));
  for (let y = 0.6; y < h; y += 0.9) for (const s of [-1, 1]) {
    g.add(M(cyl(0.02, 1.2, 6), fr, { at: [0, y, s * 0.6], rot: [0, 0, Math.PI / 2] }));
    g.add(M(cyl(0.02, 1.2, 6), fr, { at: [s * 0.6, y, 0], rot: [Math.PI / 2, 0, 0] }));
  }
  g.add(M(rbox(1.6, 0.08, 1.6, 0.02), matte('#8a6a48', 0.8), { at: [0, h, 0] }));
  const cam = filmCamera();
  at(cam, 0, h + 0.04, 0, Math.PI);
  g.add(cam);
  return g;
}
// a high-speed film camera on a tripod head; lens along +z
export function filmCamera() {
  const g = new THREE.Group();
  g.add(M(rbox(0.36, 0.34, 0.5, 0.05), paint('#2b3440', { roughness: 0.3 }), { at: [0, 0.55, 0] }));
  for (const z of [-0.1, 0.12]) g.add(M(cyl(0.14, 0.08, 18), paint('#2b3440', { roughness: 0.3 }), { at: [0, 0.84, z], rot: [0, 0, Math.PI / 2] }));
  g.add(M(cyl(0.07, 0.2, 16), steel(0.2), { at: [0, 0.55, 0.33], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.CircleGeometry(0.06, 16), glass('#5c8ad0', 0.8), { at: [0, 0.55, 0.435], cast: false }));
  g.add(M(cyl(0.05, 0.3, 10), iron(), { at: [0, 0.25, 0] }));
  for (let i = 0; i < 3; i++) { const a = i * 2.094; g.add(M(cyl(0.015, 0.5, 6), iron(), { at: [Math.cos(a) * 0.12, 0.12, Math.sin(a) * 0.12], rot: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5] })); }
  return g;
}

// a striped barrier on trestles
export function barrier(w = 2.4) {
  const g = new THREE.Group();
  const tex = canvasTex(256, 32, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4efe2' : '#d9342c'; c.fillRect((i * W) / 8, 0, W / 8 + 1, H); } });
  g.add(M(rbox(w, 0.16, 0.06, 0.02), mapped(tex, 0.6), { at: [0, 0.9, 0] }));
  for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) for (const s of [-1, 1]) g.add(M(cyl(0.03, 1.0, 6), matte('#8a6a48', 0.8), { at: [x, 0.48, s * 0.18], rot: [s * 0.35, 0, 0] }));
  return g;
}

// a rocket trailer: a low cart with spare rocket tubes on it
export function rocketCart(n = 3, seed = 1) {
  const g = new THREE.Group();
  g.add(M(rbox(2.2, 0.12, 1.0, 0.03), paint('#5c6a48', { roughness: 0.5 }), { at: [0, 0.5, 0] }));
  for (const x of [-0.8, 0.8]) for (const z of [-0.5, 0.5]) {
    g.add(M(new THREE.TorusGeometry(0.2, 0.08, 8, 16), matte('#1c1b20', 0.85), { at: [x, 0.24, z], rot: [0, 0, 0] }));
    g.add(M(cyl(0.1, 0.1, 12), steel(), { at: [x, 0.24, z], rot: [Math.PI / 2, 0, 0] }));
  }
  for (let i = 0; i < n; i++) {
    const tube = rocketTube(1.7);
    tube.rotation.z = Math.PI / 2;
    tube.position.set(0.85, 0.72 + (i === 2 ? 0.2 : 0), -0.25 + (i % 2) * 0.5 - (i === 2 ? 0.25 : 0) + (i === 2 ? 0.25 : 0));
    g.add(tube);
  }
  g.add(M(pipe([[-1.1, 0.5, 0], [-1.6, 0.35, 0]], 0.03, 6, 6), iron()));
  return g;
}

// one rocket motor: a painted tube with steel bands, a brass nose cap and a dark nozzle bell; along -y from its top
// (stand it up, or turn it so -y points back)
export function rocketTube(len = 1.4, r = 0.13, color = '#e9e4d8') {
  const g = new THREE.Group();
  g.add(M(cyl(r, len, 20), paint(color, { roughness: 0.3 }), { at: [0, -len / 2, 0] }));
  for (const y of [-0.12, -len * 0.5, -len + 0.14]) g.add(M(cyl(r * 1.07, 0.05, 20), steel(0.25), { at: [0, y, 0] }));
  g.add(M(lathe([[0, 0], [r * 0.96, 0], [r * 0.7, 0.1], [0, 0.13]], 20), paint('#c44140', { roughness: 0.3 })));
  g.add(M(lathe([[r * 0.55, 0], [r * 0.7, -0.06], [r * 1.05, -0.26], [r * 0.98, -0.27], [r * 0.5, -0.05]], 20), iron(0.35), { at: [0, -len, 0] }));
  return g;
}

export { drum, crate };
