// 041 props: the Planter (a wooden side-wheel steamer: two stacks abreast, paddle boxes, an open pilothouse on the
// hurricane deck, a foremast), the USS Onward (a three-masted sailing warship with a broadside of carriage guns),
// Fort Sumter, the white bedsheet, and a few small things for the water.
// Every vessel is built in its own space: x along the length (stern -L/2, bow +L/2), y up with the waterline at y = 0,
// z across (+z is port on the Planter, the side the camera mostly sees). Nothing moves by itself: places drive it from t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, metal, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, rivets, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { hullGeometry, bandTex } from '@kit/toy/hull.js';

export const C = {
  hull: '#2b2d36', stripe: '#efe6d2', bottom: '#8a3a2c', boot: '#1c1b22', house: '#efe6d2', trim: '#3f6f73',
  stack: '#24232b', box: '#e9dfc8', fan: '#c8a24a', deck: '#b58e5e', wood: '#8a5a34', sheet: '#f7f5ee',
  onHull: '#1f2028', onStripe: '#f0ebdf', copper: '#b8673c', mastC: '#c9a874', sail: '#efe8d6',
};

const deckMats = new Map();
function deckMat(base, seed, rep = 1) {
  const k = base + seed + rep;
  if (!deckMats.has(k)) { const t = plankTex(base, seed, 8, [rep, rep]); deckMats.set(k, mapped(t, 0.72)); }
  return deckMats.get(k);
}

// ---- cloth that waves (a pure function of t): the white sheet, an ensign ---------------------------------------
// The cloth hangs from its left edge (x = 0) and flies toward +x. update(t, wind) sets its shape.
export function cloth(tex, { w = 2.2, h = 1.6, seed = 1, color = '#ffffff', rough = 0.85, amp = 0.2, emissive = 0 } = {}) {
  const geo = new THREE.PlaneGeometry(w, h, 10, 4);
  geo.translate(w / 2, 0, 0);
  const base = geo.attributes.position.array.slice();
  const mat = new THREE.MeshStandardMaterial({ color, map: tex || null, roughness: rough, side: THREE.DoubleSide, emissive: emissive ? '#ffffff' : '#000000', emissiveMap: emissive ? tex : null, emissiveIntensity: emissive });
  const m = M(geo, mat);
  m.userData.update = (t, wind = 1) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = base[i], y = base[i + 1], k = x / w;
      p[i + 2] = k * amp * w * wind * Math.sin(t * 4.6 - x * 2.1 + seed) + k * 0.05 * Math.sin(t * 7.3 + y * 3 + seed);
      p[i + 1] = y - k * k * 0.12 * h * (1.2 - wind);
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  };
  return m;
}
// a plain cotton sheet: a faint weave and a hem
export const sheetTex = () => canvasTex(256, 192, (c, w, h) => {
  c.fillStyle = '#f7f5ee'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) { c.fillStyle = 'rgba(180,170,150,0.08)'; c.fillRect(0, y, w, 1); }
  c.strokeStyle = 'rgba(170,160,140,0.45)'; c.lineWidth = 5; c.strokeRect(5, 5, w - 10, h - 10);
});
// the United States flag of 1862, simplified: thirteen stripes and a canton of stars
export const usFlagTex = () => canvasTex(256, 136, (c, w, h) => {
  for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4f0e6' : '#c8202e'; c.fillRect(0, (i * h) / 13, w, h / 13 + 1); }
  c.fillStyle = '#1f3a7a'; c.fillRect(0, 0, w * 0.42, (h * 7) / 13);
  c.fillStyle = '#f4f0e6';
  for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(9 + k * 14.5, 8 + r * 14, 3.2, 0, 6.283); c.fill(); }
});

// ---- a paddle wheel: hub, two rings of spokes, buckets; turns round z -------------------------------------------
function paddleWheel(R = 2.6, wdt = 1.3, n = 12) {
  const g = new THREE.Group(), wood = matte('#5a3a26', 0.8), ironM = iron(0.45);
  g.add(M(cyl(0.22, wdt + 0.4, 16).rotateX(Math.PI / 2), ironM));
  for (const s of [-1, 1]) {
    g.add(M(new THREE.TorusGeometry(R * 0.92, 0.05, 6, 40), ironM, { at: [0, 0, s * wdt * 0.45] }));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      g.add(M(rbox(0.07, R * 0.95, 0.07, 0.02), ironM, { at: [Math.cos(a) * R * 0.47, Math.sin(a) * R * 0.47, s * wdt * 0.45], rot: [0, 0, a - Math.PI / 2] }));
    }
  }
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    g.add(M(rbox(0.5, 0.08, wdt, 0.02), wood, { at: [Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86, 0], rot: [0, 0, a] }));
  }
  return g;
}
// the painted face of a paddle box: gold sunburst slats, a dark rim and the ship's name in an arch
function fanTex(name) {
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#e9dfc8'; c.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h;
    for (let i = 0; i < 15; i++) {
      const a0 = Math.PI + (i / 15) * Math.PI, a1 = Math.PI + ((i + 0.55) / 15) * Math.PI;
      c.fillStyle = i % 2 ? '#c8a24a' : '#3f6f73';
      c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, w * 0.33, a0, a1); c.closePath(); c.fill();
    }
    c.fillStyle = '#e9dfc8'; c.beginPath(); c.arc(cx, cy, w * 0.12, Math.PI, 0); c.fill();
    c.strokeStyle = '#2b2d36'; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, w * 0.495, Math.PI, 0); c.stroke();
    c.fillStyle = '#2b2d36'; c.font = '800 46px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const letters = name.split(''), span = 1.1;
    letters.forEach((ch, i) => {
      const a = -Math.PI / 2 - span / 2 + (span * (i + 0.5)) / letters.length, r = w * 0.415;
      c.save(); c.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.rotate(a + Math.PI / 2); c.fillText(ch, 0, 0); c.restore();
    });
  });
}
// a row of windows and doors for a deckhouse side (lit: the glass glows warm at night)
function houseTex(n, { door = [] } = {}) {
  return canvasTex(64 * n, 64, (c, w, h) => {
    c.fillStyle = '#efe6d2'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const x = i * 64;
      if (door.includes(i)) { c.fillStyle = '#3f6f73'; c.fillRect(x + 16, 8, 32, 56); c.fillStyle = '#c8a24a'; c.fillRect(x + 40, 36, 4, 4); continue; }
      c.fillStyle = '#3f6f73'; c.fillRect(x + 8, 14, 10, 32); c.fillRect(x + 46, 14, 10, 32);
      c.fillStyle = '#2a2b33'; c.fillRect(x + 20, 14, 24, 32);
      c.strokeStyle = '#efe6d2'; c.lineWidth = 2; c.strokeRect(x + 20, 14, 24, 32); c.beginPath(); c.moveTo(x + 32, 14); c.lineTo(x + 32, 46); c.stroke();
    }
    c.fillStyle = 'rgba(90,70,50,0.25)'; c.fillRect(0, h - 4, w, 4);
  });
}
const windowGlow = () => new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc874').multiplyScalar(2.2), transparent: true, opacity: 0, depthWrite: false });

// ---- THE PLANTER -----------------------------------------------------------------------------------------------
// 147 ft side-wheeler; here 34 m. userData:
//   deckY(x)       main deck height at x            HD   hurricane deck top (4.05)
//   wheelSpot      where the helmsman stands at the wheel (pilothouse, facing +x)
//   wheels         the two paddle wheels (turn them: .rotation.z)
//   stackTops      [[x,y,z], [x,y,z]] for smoke      sheet  the white sheet (hidden unless shown)
//   lamps          window glows and lanterns: setNight(k) turns them up (0 = day, 1 = night)
export const P_L = 34, P_B = 7;
export const HD = 4.05;
export function makePlanter({ name = 'PLANTER', detail = true, sheet = false, hullCol = C.hull, trim = C.trim, seed = 1 } = {}) {
  const L = P_L, B = P_B, g = new THREE.Group(), r = rng(seed);
  const half = (u) => (B / 2) * Math.pow(Math.sin(Math.min(1, (u + 0.05) / 0.22) * Math.PI / 2), 0.5) * (u > 0.62 ? Math.pow(Math.cos(((u - 0.62) / 0.38) * Math.PI / 2), 0.62) : 1);
  const top = (u) => 1.5 + 0.4 * u ** 4;
  const keel = (u) => (u > 0.9 ? -1.1 + 1.0 * ((u - 0.9) / 0.1) ** 1.6 : -1.1);
  const h = hullGeometry({ L, half, top, keel, n: 64, m: 8, fullness: 0.35, camber: 0.015 });
  const tex = bandTex(h.ymin, h.ymax, [[-9, C.bottom], [-0.08, C.boot], [0.14, hullCol], [1.18, C.stripe], [1.3, hullCol]]);
  g.add(M(h.geo, paint('#ffffff', { map: tex, side: THREE.DoubleSide, roughness: 0.3 })), M(h.deck, deckMat(C.deck, 3 + seed)));
  const deckY = (x) => top(Math.min(1, Math.max(0, (x + L / 2) / L))) + 0.03;
  const houseP = paint(C.house, { roughness: 0.34 }), trimP = paint(trim, { roughness: 0.3 }), woodM = matte(C.wood, 0.75);
  const lampMats = [];

  // guards: the deck runs out over the paddle wheels on both sides
  for (const s of [1, -1]) {
    const gd = M(rbox(15, 0.22, 2.2, 0.06), deckMat(C.deck, 7 + seed), { at: [-2.5, 1.43, s * (B / 2 + 0.5)] });
    g.add(gd);
    g.add(M(rbox(15.2, 0.12, 0.12, 0.03), trimP, { at: [-2.5, 1.36, s * (B / 2 + 1.6)] }));
  }

  // deckhouse (the main cabin) under the hurricane deck
  const HX0 = -11, HX1 = 3, HW = 2.6;
  g.add(M(rbox(HX1 - HX0, 2.45, HW * 2, 0.08), houseP, { at: [(HX0 + HX1) / 2, 1.5 + 1.22, 0] }));
  const sideTex = houseTex(12, { door: [5] });
  const glowM = windowGlow();
  lampMats.push([glowM, 1]);
  for (const s of [1, -1]) {
    g.add(M(new THREE.PlaneGeometry(HX1 - HX0 - 0.4, 2.0), mapped(sideTex, 0.6), { at: [(HX0 + HX1) / 2, 2.62, s * (HW + 0.005)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
    for (let i = 0; i < 12; i++) {
      if (i === 5) continue;
      const x = HX0 + 0.2 + ((i + 0.5) / 12) * (HX1 - HX0 - 0.4) - (s < 0 ? 0 : 0);
      const xx = s > 0 ? x : HX0 + HX1 - x;
      g.add(M(new THREE.PlaneGeometry(0.4, 0.5), glowM, { at: [xx, 2.58, s * (HW + 0.012)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
    }
  }
  // front of the deckhouse: two doors, a lantern
  g.add(M(new THREE.PlaneGeometry(HW * 2 - 0.3, 2.0), mapped(houseTex(4, { door: [1, 2] }), 0.6), { at: [HX1 + 0.005, 2.62, 0], rot: [0, Math.PI / 2, 0], cast: false }));

  // hurricane deck on posts, with a rail
  const HDX0 = -12.6, HDX1 = 4.8, HDW = 3.6;
  g.add(M(rbox(HDX1 - HDX0, 0.16, HDW * 2, 0.05), houseP, { at: [(HDX0 + HDX1) / 2, HD - 0.08, 0] }));
  g.add(M(new THREE.PlaneGeometry(HDX1 - HDX0 - 0.2, HDW * 2 - 0.2), deckMat('#c9a874', 5, 3), { at: [(HDX0 + HDX1) / 2, HD + 0.004, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (const s of [1, -1]) {
    g.add(M(rbox(HDX1 - HDX0, 0.16, 0.08, 0.03), trimP, { at: [(HDX0 + HDX1) / 2, HD - 0.12, s * HDW] }));
    for (let x = HDX0 + 0.4; x < HDX1; x += 2.2) g.add(M(cyl(0.07, HD - 1.5, 8), houseP, { at: [x, 1.5 + (HD - 1.5) / 2, s * (HDW - 0.12)] }));
  }
  {
    const posts = [];
    const ring = [[HDX0 + 0.1, -HDW + 0.1], [HDX1 - 0.1, -HDW + 0.1], [HDX1 - 0.1, HDW - 0.1], [HDX0 + 0.1, HDW - 0.1], [HDX0 + 0.1, -HDW + 0.1]];
    for (let k = 0; k < 4; k++) {
      const [x0, z0] = ring[k], [x1, z1] = ring[k + 1], len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(len / 0.9));
      for (let i = 0; i < n; i++) posts.push(new THREE.Vector3(x0 + ((x1 - x0) * i) / n, HD, z0 + ((z1 - z0) * i) / n));
      g.add(M(pipe([[x0, HD + 0.78, z0], [x1, HD + 0.78, z1]], 0.03, 5, 4), houseP, { cast: false }));
    }
    const stG = cyl(0.022, 0.78, 6); stG.translate(0, 0.39, 0);
    const st = new THREE.InstancedMesh(stG, houseP, posts.length), d = new THREE.Object3D();
    posts.forEach((p, i) => { d.position.copy(p); d.updateMatrix(); st.setMatrixAt(i, d.matrix); });
    st.castShadow = true;
    g.add(st);
  }

  // paddle boxes and wheels
  const PX = -3, PR = 2.7, PZ = B / 2 + 0.75, PW = 1.4;
  const wheels = [];
  const fan = mapped(fanTex(name), 0.5);
  for (const s of [1, -1]) {
    const boxG = new THREE.Group();
    boxG.position.set(PX, 1.6, s * PZ);
    boxG.add(M(new THREE.CylinderGeometry(PR, PR, PW, 36, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), paint(C.box, { side: THREE.DoubleSide, roughness: 0.32 })));
    const face = M(new THREE.CircleGeometry(PR, 36, 0, Math.PI), fan, { at: [0, 0, s * (PW / 2 + 0.01)], rot: [0, s > 0 ? 0 : Math.PI, 0] });
    face.material.map.offset.set(0, 0);
    boxG.add(face);
    // the face's uv runs over the full disc; remap to the upper half
    const uv = face.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) - 0.5) * 2);
    boxG.add(M(new THREE.TorusGeometry(PR, 0.08, 8, 36, Math.PI), brass(0.22), { at: [0, 0, s * (PW / 2 + 0.02)] }));
    boxG.add(M(new THREE.TorusGeometry(PR, 0.06, 8, 36, Math.PI), trimP, { at: [0, 0, -s * (PW / 2)] }));
    boxG.add(M(rbox(PR * 2 + 0.3, 0.14, PW + 0.2, 0.04), trimP, { at: [0, 0.02, 0] }));
    g.add(boxG);
    const wh = paddleWheel(2.5, PW - 0.25, 12);
    wh.position.set(PX, 1.6, s * PZ);
    g.add(wh);
    wheels.push(wh);
  }

  // two stacks side by side, with flared crowns, brass bands and guys
  const SX = -2.4, SZ = 1.35, STOP = 14.2;
  const stackTops = [];
  const stackP = paint(C.stack, { roughness: 0.3 });
  for (const s of [1, -1]) {
    const f = new THREE.Group();
    at(f, SX, HD, s * SZ);
    f.add(M(cyl(0.46, STOP - HD, 24), stackP, { at: [0, (STOP - HD) / 2, 0] }));
    f.add(M(lathe([[0.46, 0], [0.5, 0.2], [0.78, 0.75], [0.84, 0.9], [0.8, 0.92], [0.44, 0.3]], 24), paint(C.stack, { side: THREE.DoubleSide, roughness: 0.3 }), { at: [0, STOP - HD - 0.6, 0] }));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; f.add(M(new THREE.ConeGeometry(0.09, 0.32, 4), stackP, { at: [Math.cos(a) * 0.8, STOP - HD + 0.45, Math.sin(a) * 0.8] })); }
    f.add(M(band(0.46, 0.28, 0.03, 24), brass(0.2), { at: [0, 4.2, 0] }), M(band(0.46, 0.2, 0.03, 24), brass(0.2), { at: [0, 0.4, 0] }));
    g.add(f);
    stackTops.push([SX, STOP + 0.5, s * SZ]);
    for (const [dx, dz] of [[-2.8, s * 2.2], [2.4, s * 2.2]]) g.add(M(pipe([[SX, 10.5, s * SZ], [SX + dx, HD + 0.05, s * SZ + dz]], 0.012, 4, 4), iron(), { cast: false }));
  }
  // steam whistle and pipe between the stacks
  g.add(M(cyl(0.06, 4.5, 8), brass(0.24), { at: [SX - 0.6, HD + 2.25, 0] }), M(lathe([[0.06, 0], [0.13, 0.1], [0.13, 0.5], [0.06, 0.62]], 14), brass(0.15), { at: [SX - 0.6, HD + 4.5, 0] }));
  // bell on a frame on the hurricane deck
  const bell = G(M(rbox(0.08, 1.2, 0.08, 0.02), woodM, { at: [0, 0.6, -0.35] }), M(rbox(0.08, 1.2, 0.08, 0.02), woodM, { at: [0, 0.6, 0.35] }), M(rbox(0.1, 0.1, 0.8, 0.02), woodM, { at: [0, 1.2, 0] }), M(lathe([[0.04, 0.0], [0.17, -0.05], [0.22, -0.32], [0.26, -0.4]], 18), brass(0.14), { at: [0, 1.12, 0] }));
  at(bell, -6.5, HD, 0);
  g.add(bell);

  // the pilothouse: open above a waist-high panel, so the helmsman shows from the chest up
  const PHX = 3.0, PHW = 1.15, PHL = 1.1, PANEL = 0.95, ROOF = 2.25;
  const ph = new THREE.Group();
  at(ph, PHX, HD, 0);
  for (const s of [1, -1]) {
    ph.add(M(rbox(PHL * 2, PANEL, 0.08, 0.03), houseP, { at: [0, PANEL / 2, s * PHW] }));
    if (s > 0) ph.add(M(rbox(0.08, PANEL, PHW * 2, 0.03), houseP, { at: [s * PHL, PANEL / 2, 0] })); // the aft side is open: the way in
    for (const s2 of [1, -1]) ph.add(M(rbox(0.1, ROOF, 0.1, 0.02), trimP, { at: [s2 * PHL, ROOF / 2, s * PHW] }));
    ph.add(M(rbox(PHL * 2 + 0.06, 0.07, 0.12, 0.02), trimP, { at: [0, PANEL, s * PHW] }));
    if (s > 0) ph.add(M(rbox(0.12, 0.07, PHW * 2, 0.02), trimP, { at: [s * PHL, PANEL, 0] }));
  }
  ph.add(M(lathe([[0, 0], [1.75, 0], [1.7, 0.1], [1.2, 0.3], [0, 0.38]], 4).rotateY(Math.PI / 4), houseP, { at: [0, ROOF, 0], scale: [1.02, 1, 1.0] }));
  ph.add(M(new THREE.SphereGeometry(0.13, 14, 10), brass(0.15), { at: [0, ROOF + 0.45, 0] }));
  const board = signTex([name], { w: 512, h: 96, bg: '#2b2d36', fg: '#f6c35a', border: null });
  ph.add(M(new THREE.PlaneGeometry(1.9, 0.34), mapped(board, 0.4), { at: [PHL + 0.07, ROOF - 0.25, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  // the steering wheel: rim, spokes with handles, hub, on a stand
  const wheel = new THREE.Group();
  wheel.add(M(new THREE.TorusGeometry(0.4, 0.032, 8, 32), woodM), M(cyl(0.07, 0.12, 12).rotateX(Math.PI / 2), brass(0.2)));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; wheel.add(M(rbox(0.035, 0.56, 0.035, 0.01), woodM, { at: [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0], rot: [0, 0, a - Math.PI / 2] }), M(cyl(0.022, 0.14, 6), woodM, { at: [Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0], rot: [0, 0, a - Math.PI / 2] })); }
  wheel.position.set(0.5, 0.72, 0);
  wheel.rotation.y = Math.PI / 2;
  ph.add(wheel, M(rbox(0.28, 0.62, 0.22, 0.04), woodM, { at: [0.66, 0.31, 0] }));
  // running lights: red on the port (+z) side, green on the starboard side
  const red = glow('#ff4a3a', 2.4), green = glow('#3cff8a', 2.2);
  for (const [s, m] of [[1, red], [-1, green]]) ph.add(G(M(rbox(0.22, 0.3, 0.22, 0.04), brass(0.25), { at: [0.2, PANEL + 0.25, s * (PHW + 0.16)] }), M(new THREE.SphereGeometry(0.09, 10, 8), m, { at: [0.2, PANEL + 0.25, s * (PHW + 0.28)], cast: false })));
  g.add(ph);
  const wheelSpot = [PHX - 0.05, HD, 0];
  const helmHands = [PHX + 0.5, HD + 0.72, 0];

  // the foremast with a yard, shrouds, and the white sheet (shown only where a place asks for it)
  const MX = 10.2, MTOP = 16;
  const my = deckY(MX);
  g.add(M(cyl(0.13, MTOP - my, 10, 0.2), matte(C.mastC, 0.6), { at: [MX, (MTOP + my) / 2, 0] }));
  g.add(M(cyl(0.07, 5.4, 8).rotateX(Math.PI / 2), matte(C.mastC, 0.6), { at: [MX, 12.6, 0] }), M(new THREE.SphereGeometry(0.15, 10, 8), brass(0.2), { at: [MX, MTOP + 0.05, 0] }));
  for (const s of [1, -1]) for (const dx of [-0.6, 0.4]) g.add(M(pipe([[MX, 13.6, 0], [MX + dx, my + 0.05, s * (half((MX + dx + L / 2) / L) - 0.1)]], 0.014, 4, 4), iron(), { cast: false }));
  g.add(M(pipe([[MX, MTOP - 0.3, 0], [PHX + 0.5, HD + ROOF + 0.3, 0]], 0.012, 4, 4), iron(), { cast: false })); // stay to the pilothouse roof
  const sh = cloth(sheetTex(), { w: 3.0, h: 2.1, seed: seed * 3 + 1, amp: 0.14, emissive: 0.35 });
  sh.position.set(MX - 0.12, 13.9, 0);
  sh.rotation.y = Math.PI; // flies aft (toward -x)
  sh.visible = sheet;
  g.add(sh);
  g.add(M(pipe([[MX - 0.12, 15.0, 0.0], [MX - 0.12, 14.95, 0.08], [MX - 0.1, my + 1.0, 0.12]], 0.01, 4, 6), matte('#c9b28a', 0.8), { cast: false })); // halyard

  // the forecastle: capstan, bitts, anchor, jackstaff, coils
  g.add(G(M(lathe([[0.32, 0], [0.26, 0.15], [0.22, 0.55], [0.3, 0.7], [0, 0.72]], 18), iron(0.4)), M(band(0.3, 0.06, 0.02, 18), brass(0.2), { at: [0, 0.66, 0] })));
  g.children[g.children.length - 1].position.set(13.6, deckY(13.6), 0);
  for (const s of [1, -1]) {
    g.add(G(M(cyl(0.12, 0.5, 10), iron(0.4), { at: [0, 0.25, 0] }), M(cyl(0.12, 0.5, 10), iron(0.4), { at: [0.45, 0.25, 0] }), M(cyl(0.05, 0.7, 6).rotateZ(Math.PI / 2), iron(0.4), { at: [0.22, 0.38, 0] })));
    g.children[g.children.length - 1].position.set(12, deckY(12), s * 1.5);
  }
  if (detail) {
    const anchor = G(M(cyl(0.07, 1.4, 8), iron(0.45), { at: [0, 0.7, 0] }), M(new THREE.TorusGeometry(0.5, 0.06, 6, 16, Math.PI), iron(0.45), { at: [0, 0.1, 0], rot: [0, 0, Math.PI] }), M(cyl(0.05, 1.0, 6).rotateZ(Math.PI / 2), woodM, { at: [0, 1.25, 0] }));
    anchor.position.set(14.8, deckY(14.8) + 0.1, 0.9);
    anchor.rotation.set(Math.PI / 2, 0.3, 0);
    g.add(anchor);
    g.add(M(cyl(0.05, 2.2, 6), matte(C.mastC, 0.6), { at: [16.5, deckY(16.5) + 1.1, 0] }), M(new THREE.SphereGeometry(0.08, 8, 6), brass(0.2), { at: [16.5, deckY(16.5) + 2.2, 0] }));
    g.add(M(cyl(0.05, 2.6, 6), matte(C.mastC, 0.6), { at: [-16.6, deckY(-16.6) + 1.3, 0] }), M(new THREE.SphereGeometry(0.08, 8, 6), brass(0.2), { at: [-16.6, deckY(-16.6) + 2.6, 0] }));
    const coil = (x, z) => g.add(M(new THREE.TorusGeometry(0.3, 0.08, 8, 20), matte('#c9b28a', 0.9), { at: [x, deckY(x) + 0.08, z], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.7] }));
    coil(12.6, 2.1); coil(12.7, -2.1); coil(-15.5, 1.6); coil(6.2, -2.6);
    // firewood stacked by the deckhouse front (the boilers burned wood) and a few barrels
    for (const s of [1, -1]) for (let k = 0; k < 14; k++) {
      const row = Math.floor(k / 5), i = k % 5;
      g.add(M(cyl(0.11, 1.1, 7).rotateX(Math.PI / 2), matte(['#7a5236', '#8a6040', '#6a4630'][k % 3], 0.95), { at: [HX1 + 0.4 + i * 0.23 + row * 0.11, 1.62 + row * 0.2, s * 2.0], rot: [0, 0, r() * 3] }));
    }
    for (const [x, z, c] of [[5.4, -2.9, '#7a5236'], [6.0, -2.95, '#6a4a3a'], [-14.2, -2.2, '#7a5236']]) g.add(G(M(lathe([[0, 0], [0.26, 0], [0.31, 0.35], [0.26, 0.7], [0, 0.7]], 16), matte(c, 0.8)), M(band(0.3, 0.05, 0.015, 16), iron(), { at: [0, 0.2, 0] }), M(band(0.3, 0.05, 0.015, 16), iron(), { at: [0, 0.5, 0] })).translateX(x).translateY(deckY(x)).translateZ(z));
    // a lifeboat on davits over the port quarter
    const lb = hullGeometry({ L: 4.2, half: (u) => 0.7 * Math.pow(Math.sin(Math.min(1, u + 0.1) * Math.PI), 0.55), top: () => 0.45, keel: () => -0.3, n: 16, m: 4, fullness: 0.6 });
    const boat = G(M(lb.geo, paint('#f2ede0', { side: THREE.DoubleSide })), M(lb.deck, matte('#a37b4e', 0.8)));
    at(boat, -14.6, 3.0, B / 2 + 0.2);
    g.add(boat);
    for (const x of [-16, -13.2]) g.add(M(pipe([[x, 1.6, B / 2 - 0.3], [x, 3.9, B / 2 - 0.1], [x, 3.8, B / 2 + 0.3]], 0.04, 6, 8), iron(), { cast: false }));
    // portholes in the hull and the name on the bow
    const ports = [];
    for (let i = 0; i < 10; i++) for (const s of [1, -1]) { const x = -13 + i * 2.6, u = (x + L / 2) / L; ports.push({ p: new THREE.Vector3(x, 0.8, s * half(u) * 0.99), n: new THREE.Vector3(0, 0, s) }); }
    g.add(rivets(ports, 0.11, brass(0.2)));
    const nameT = signTex([name], { w: 512, h: 96, bg: null, border: null, fg: '#f6c35a' });
    for (const s of [1, -1]) { const u = 0.88, x = -L / 2 + u * L; g.add(M(new THREE.PlaneGeometry(2.2, 0.4), new THREE.MeshStandardMaterial({ map: nameT, transparent: true, roughness: 0.4 }), { at: [x, 1.1, s * (half(u) + 0.04)], rot: [0, s > 0 ? 0.2 : Math.PI - 0.2, 0], cast: false })); }
    // rudder
    g.add(M(rbox(1.2, 1.3, 0.1, 0.03), woodM, { at: [-17.4, -0.4, 0] }));
  }
  // lanterns hung at the deckhouse front and the stern: dim by day, warm by night
  const lampG = glow('#ffcf7a', 3);
  for (const p of [[HX1 + 0.25, 3.5, 1.8], [HX1 + 0.25, 3.5, -1.8], [-12.4, 3.5, 0]]) {
    const L1 = G(M(rbox(0.22, 0.32, 0.22, 0.04), brass(0.25), { at: [0, 0, 0] }), M(new THREE.SphereGeometry(0.08, 10, 8), lampG, { cast: false }), M(cyl(0.015, 0.4, 5), iron(), { at: [0, 0.35, 0] }));
    L1.position.set(...p);
    g.add(L1);
  }
  g.userData = {
    L, deckY, HD, wheels, stackTops, sheet: sh, wheelSpot, helmHands, mast: [MX, my, 0], sheetAt: [MX - 1.6, 13.9, 0], pilot: [PHX, HD, 0], half,
    setNight(k) { for (const [m, a] of lampMats) m.opacity = a * k; },
  };
  return g;
}

// ---- carriage gun (a smoothbore on a wooden truck carriage). The barrel points +x. ------------------------------
export function carriageGun({ len = 2.4 } = {}) {
  const g = new THREE.Group(), wood = matte('#6a4630', 0.75), ironM = metal('#2a2b33', 0.32);
  for (const s of [1, -1]) g.add(M(rbox(1.5, 0.55, 0.12, 0.03), wood, { at: [0, 0.42, s * 0.32] }));
  g.add(M(rbox(1.3, 0.12, 0.7, 0.03), wood, { at: [0, 0.2, 0] }));
  for (const x of [-0.55, 0.55]) for (const s of [1, -1]) g.add(M(cyl(0.18, 0.1, 14).rotateX(Math.PI / 2), wood, { at: [x, 0.18, s * 0.44] }));
  const barrel = new THREE.Group();
  barrel.add(M(lathe([[0, -0.15], [0.26, -0.1], [0.27, 0.3], [0.22, 0.9], [0.17, len - 0.1], [0.2, len - 0.05], [0.2, len], [0.12, len]], 24).rotateZ(-Math.PI / 2), ironM));
  barrel.add(M(new THREE.SphereGeometry(0.1, 10, 8), ironM, { at: [-0.2, 0, 0] }), M(cyl(0.06, 0.8, 8).rotateX(Math.PI / 2), ironM, { at: [0.3, 0, 0] }));
  barrel.position.set(-0.1, 0.78, 0);
  g.add(barrel);
  g.userData.barrel = barrel;
  return g;
}

// ---- THE USS ONWARD ------------------------------------------------------------------------------------------
// A clipper bought for the blockade: a black hull with a white band of painted ports, three masts with furled sails,
// a broadside of carriage guns. Deck at y = 2.6 with a bulwark to 3.55. userData: { deckY, gunPort: [x, z] of the
// hero gun's port on the +z side, flags: [ensign] }. The hero gun is not included (the place drives its own).
export const O_L = 44, O_B = 9.4, O_DECK = 2.6;
export function makeOnward({ detail = true, heroPortX = 1.5 } = {}) {
  const L = O_L, B = O_B, g = new THREE.Group();
  const half = (u) => (B / 2) * Math.pow(Math.sin(Math.min(1, (u + 0.06) / 0.24) * Math.PI / 2), 0.55) * (u > 0.56 ? Math.pow(Math.cos(((u - 0.56) / 0.44) * Math.PI / 2), 0.66) : 1);
  const top = (u) => O_DECK + 0.7 * u ** 3 + 0.3 * (1 - u) ** 3;
  const keel = (u) => (u > 0.92 ? -2.4 + 2.2 * ((u - 0.92) / 0.08) ** 1.5 : -2.4);
  const h = hullGeometry({ L, half, top, keel, n: 64, m: 8, fullness: 0.4, camber: 0.012 });
  const tex = bandTex(h.ymin, h.ymax, [[-9, C.copper], [-0.1, C.boot], [0.15, C.onHull], [1.55, C.onStripe], [2.2, C.onHull]]);
  g.add(M(h.geo, paint('#ffffff', { map: tex, side: THREE.DoubleSide, roughness: 0.32 })), M(h.deck, deckMat('#c2a274', 11, 1)));
  const deckY = (x) => top(Math.min(1, Math.max(0, (x + L / 2) / L))) + 0.02;
  const hullP = paint(C.onHull, { roughness: 0.32 }), rail = matte('#a8865a', 0.6), woodM = matte('#7a5236', 0.75);
  // bulwarks: a wall along each deck edge, black outside, white inside, with a wooden cap rail; the hero port is a gap
  const BH = 0.95;
  for (const s of [1, -1]) {
    const segs = s > 0 ? [[0.03, (heroPortX - 0.55 + L / 2) / L], [(heroPortX + 0.55 + L / 2) / L, 0.97]] : [[0.03, 0.97]];
    for (const [ua, ub] of segs) {
      const pos = [], idx = [], n = Math.max(2, Math.round((ub - ua) * 60));
      for (let i = 0; i <= n; i++) {
        const u = ua + ((ub - ua) * i) / n, x = -L / 2 + u * L, z = s * half(u), y = top(u);
        pos.push(x, y - 0.05, z, x, y + BH, z);
      }
      for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      g.add(M(geo, paint(C.onHull, { side: THREE.DoubleSide, roughness: 0.34 })));
      const inner = M(geo.clone(), matte('#e9e1cc', 0.7, { side: THREE.BackSide }));
      inner.scale.set(1, 1, 0.985);
      g.add(inner);
      const cap = [];
      for (let i = 0; i <= n; i++) { const u = ua + ((ub - ua) * i) / n; cap.push([-L / 2 + u * L, top(u) + BH + 0.03, s * half(u) * 0.995]); }
      g.add(M(pipe(cap, 0.07, 6, n * 3), rail));
    }
  }
  // painted gun ports along the white band, both sides
  const ports = [];
  for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const x = -15 + i * 3.6, u = (x + L / 2) / L; if (s > 0 && Math.abs(x - heroPortX) < 1.5) continue; ports.push([x, s, u]); }
  const portG = new THREE.PlaneGeometry(0.7, 0.55);
  for (const [x, s, u] of ports) g.add(M(portG, matte('#16151a', 0.6), { at: [x, top(u) - 0.7, s * (half(u) + 0.02)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  // masts: lower mast, top, topmast; yards with furled sails; shrouds
  const flags = [];
  const mast = (x, hgt, yards) => {
    const m = new THREE.Group(), y0 = deckY(x);
    at(m, x, y0, 0);
    m.add(M(cyl(0.26, hgt, 12, 0.36), matte(C.mastC, 0.6), { at: [0, hgt / 2, 0] }));
    m.add(M(rbox(1.6, 0.14, 2.4, 0.04), woodM, { at: [0, hgt * 0.55, 0] }));
    m.add(M(new THREE.SphereGeometry(0.2, 10, 8), brass(0.2), { at: [0, hgt + 0.1, 0] }));
    for (const [yy, len] of yards) {
      m.add(M(cyl(0.11, len, 8).rotateX(Math.PI / 2), matte(C.mastC, 0.6), { at: [0, yy, 0] }));
      m.add(M(new THREE.CapsuleGeometry(0.26, len * 0.8, 4, 10).rotateX(Math.PI / 2), matte(C.sail, 0.9), { at: [0.12, yy - 0.22, 0], scale: [1, 0.8, 1] }));
    }
    g.add(m);
    for (const s of [1, -1]) for (const dx of [-2.2, -1.6, -1.0]) { // shrouds lead aft of the mast
      const u = (x + dx + L / 2) / L;
      g.add(M(pipe([[x, y0 + hgt * 0.55, s * 0.3], [x + dx, top(u) + BH, s * half(u)]], 0.02, 4, 4), matte('#2a2430', 0.7), { cast: false }));
    }
    return [x, y0 + hgt, 0];
  };
  const fore = mast(13, 25, [[9, 12], [15, 10], [20.5, 7]]);
  const main = mast(0.5, 28, [[10, 14], [16.5, 11.5], [22.5, 8]]);
  const miz = mast(-12, 21, [[9, 10], [14.5, 8]]);
  g.add(M(pipe([fore, main, miz].map((p) => [p[0], p[1] - 1.5, 0]), 0.02, 4, 20), matte('#2a2430', 0.7), { cast: false }));
  // bowsprit and jib stay
  g.add(M(cyl(0.18, 10, 10, 0.24).rotateZ(-Math.PI / 2 + 0.25), matte(C.mastC, 0.6), { at: [L / 2 + 3.2, top(1) + 1.6, 0] }));
  g.add(M(pipe([[L / 2 + 7.5, top(1) + 2.8, 0], [fore[0], fore[1] - 2, 0]], 0.02, 4, 4), matte('#2a2430', 0.7), { cast: false }));
  // a gaff and the ensign at the stern
  const ens = cloth(usFlagTex(), { w: 3.2, h: 1.75, seed: 4, amp: 0.2 });
  ens.position.set(-L / 2 - 0.2, deckY(-L / 2) + 7.6, 0);
  ens.rotation.y = Math.PI;
  g.add(ens, M(cyl(0.08, 7, 8), matte(C.mastC, 0.6), { at: [-L / 2 + 1.2, deckY(-L / 2 + 1) + 4.8, 0], rot: [0, 0, 0.45] }));
  flags.push(ens);
  if (detail) {
    // the wheel at the stern, a binnacle, a capstan, hatch gratings, casks, shot racks, coils, a boat on skids
    const wheel = new THREE.Group();
    wheel.add(M(new THREE.TorusGeometry(0.6, 0.04, 8, 32), woodM), M(cyl(0.1, 0.14, 12).rotateX(Math.PI / 2), brass(0.2)));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; wheel.add(M(rbox(0.05, 0.82, 0.05, 0.01), woodM, { at: [Math.cos(a) * 0.41, Math.sin(a) * 0.41, 0], rot: [0, 0, a - Math.PI / 2] }), M(cyl(0.03, 0.18, 6), woodM, { at: [Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0], rot: [0, 0, a - Math.PI / 2] })); }
    at(wheel, -17.5, deckY(-17.5) + 1.2, 0, Math.PI / 2);
    g.add(wheel, M(rbox(0.3, 1.1, 0.5, 0.04), woodM, { at: [-17.5, deckY(-17.5) + 0.55, 0] }));
    g.add(G(M(cyl(0.3, 1.0, 14), woodM, { at: [0, 0.5, 0] }), M(new THREE.SphereGeometry(0.3, 14, 8, 0, 6.283, 0, 1.6), brass(0.15), { at: [0, 1.0, 0] })).translateX(-15.6).translateY(deckY(-15.6)));
    g.add(G(M(lathe([[0.42, 0], [0.34, 0.2], [0.3, 0.7], [0.4, 0.9], [0, 0.92]], 18), woodM), M(band(0.38, 0.08, 0.02, 18), brass(0.2), { at: [0, 0.82, 0] })).translateX(7).translateY(deckY(7)));
    const grate = canvasTex(128, 128, (c, w, hh) => { c.fillStyle = '#5a3a26'; c.fillRect(0, 0, w, hh); c.fillStyle = '#c2a274'; for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) c.fillRect(i * 16 + 3, k * 16 + 3, 10, 10); });
    for (const x of [-6, 9.5]) g.add(M(rbox(2.4, 0.3, 2.0, 0.05), mapped(grate, 0.8), { at: [x, deckY(x) + 0.15, 0] }));
    for (const [x, z] of [[-9, 2.2], [-8.3, 2.5], [-9.2, -2.3], [10.8, -2.4]]) g.add(G(M(lathe([[0, 0], [0.3, 0], [0.36, 0.4], [0.3, 0.8], [0, 0.8]], 16), matte('#8a6040', 0.8)), M(band(0.34, 0.05, 0.015, 16), iron(), { at: [0, 0.22, 0] }), M(band(0.34, 0.05, 0.015, 16), iron(), { at: [0, 0.58, 0] })).translateX(x).translateY(deckY(x)).translateZ(z));
    for (const x of [-3.5, 5.0]) {
      const rack = G(M(rbox(1.2, 0.12, 0.3, 0.02), woodM, { at: [0, 0.3, 0] }));
      for (let i = 0; i < 5; i++) rack.add(M(new THREE.SphereGeometry(0.1, 10, 8), metal('#2a2b33', 0.35), { at: [-0.45 + i * 0.22, 0.44, 0] }));
      at(rack, x, deckY(x), 3.3);
      g.add(rack);
    }
    const boat = hullGeometry({ L: 5, half: (u) => 0.8 * Math.pow(Math.sin(Math.min(1, u + 0.1) * Math.PI), 0.55), top: () => 0.5, keel: () => -0.3, n: 16, m: 4, fullness: 0.6 });
    const bt = G(M(boat.geo, paint('#f2ede0', { side: THREE.DoubleSide })), M(boat.deck, matte('#a37b4e', 0.8)));
    at(bt, -3, deckY(-3) + 1.0, -1.6);
    g.add(bt);
    for (const x of [-4.5, -1.5]) g.add(M(rbox(0.2, 0.7, 2.2, 0.03), woodM, { at: [x, deckY(x) + 0.35, -1.6] }));
    // the broadside on the far side, and two more on the near side
    for (const x of [-11, -7.4, 5.1, 8.7]) { const gun = carriageGun(); at(gun, x, deckY(x), -half((x + L / 2) / L) + 2.0, Math.PI / 2); g.add(gun); }
    for (const x of [-8, 8.6]) { const gun = carriageGun(); at(gun, x, deckY(x), half((x + L / 2) / L) - 2.0, -Math.PI / 2); g.add(gun); }
    // a lantern and a bell by the mainmast
    g.add(G(M(rbox(0.25, 0.35, 0.25, 0.04), brass(0.25)), M(new THREE.SphereGeometry(0.09, 10, 8), glow('#ffcf7a', 2.4), { cast: false })).translateX(0.5).translateY(deckY(0) + 2.0).translateZ(0.4));
    g.add(G(M(lathe([[0.04, 0], [0.17, -0.05], [0.22, -0.32], [0.26, -0.4]], 18), brass(0.14))).translateX(12.2).translateY(deckY(12) + 1.6).translateZ(0.5));
  }
  g.userData = { L, deckY, half, top, gunPort: [heroPortX, half((heroPortX + L / 2) / L)], flags, BH };
  return g;
}

// ---- FORT SUMTER: a five-sided brick fort with two tiers of arched gun embrasures, on a rocky island -----------
export function makeFort({ side = 34, h = 13, seed = 3 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const brick = canvasTex(512, 256, (c, w, hh) => {
    c.fillStyle = '#9a5a44'; c.fillRect(0, 0, w, hh);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = r(); c.fillStyle = `rgb(${150 + v * 30 | 0},${84 + v * 20 | 0},${62 + v * 14 | 0})`; c.fillRect(x * 16 + (y % 2) * 8, y * 8, 15, 7); }
    for (const row of [0.34, 0.68]) for (let i = 0; i < 6; i++) { // arched embrasures
      const x = (i + 0.5) * (w / 6), y = hh * row, aw = 26, ah = 40;
      c.fillStyle = '#2a1e22'; c.beginPath(); c.moveTo(x - aw / 2, y + ah / 2); c.lineTo(x - aw / 2, y - ah / 6); c.arc(x, y - ah / 6, aw / 2, Math.PI, 0); c.lineTo(x + aw / 2, y + ah / 2); c.closePath(); c.fill();
      c.strokeStyle = '#d9b49a'; c.lineWidth = 3; c.stroke();
    }
    c.fillStyle = '#c9a48a'; c.fillRect(0, 0, w, 10); c.fillRect(0, hh * 0.5, w, 5);
  }, { repeat: [1, 1] });
  const R = side / (2 * Math.sin(Math.PI / 5));
  const pts = Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2 + Math.PI / 2; return [Math.cos(a) * R, Math.sin(a) * R]; });
  for (let i = 0; i < 5; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % 5], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0);
    const wall = new THREE.Group();
    wall.position.set(mx, 0, mz);
    wall.rotation.y = -ang;
    const outN = Math.sign(mx * Math.cos(ang + Math.PI / 2) + mz * Math.sin(ang + Math.PI / 2)) || 1;
    wall.add(M(rbox(len + 2.4, h, 3.2, 0.2), mapped(brick, 0.9), { at: [0, h / 2, 0] }));
    wall.add(M(rbox(len + 2.6, 0.6, 3.6, 0.1), matte('#c9a48a', 0.85), { at: [0, h + 0.3, 0] }));
    for (let k = -4; k <= 4; k++) wall.add(M(rbox(1.2, 0.7, 0.5, 0.06), matte('#c9a48a', 0.85), { at: [k * (len / 9), h + 0.95, outN * 1.5] }));
    g.add(wall);
  }
  g.add(M(cyl(R * 0.86, h - 2, 5), matte('#7a6a5e', 0.95), { at: [0, (h - 2) / 2, 0] }));
  // a bare flagstaff and a sentry box on the parapet
  g.add(M(cyl(0.12, 12, 8), matte(C.mastC, 0.6), { at: [0, h + 6, 0] }), M(new THREE.SphereGeometry(0.2, 10, 8), brass(0.2), { at: [0, h + 12.1, 0] }));
  // rocks round the foot
  const rock = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2, d = R * (1.05 + r() * 0.25), s = 1 + r() * 2.2;
    g.add(M(rock, matte(['#6e6670', '#857c84', '#5f5862'][i % 3], 0.95, { flatShading: true }), { at: [Math.cos(a) * d, 0.1, Math.sin(a) * d], rot: [r() * 3, r() * 3, r() * 3], scale: [s * 1.4, s * 0.6, s], cast: false }));
  }
  g.userData = { R, h, top: h + 0.6, pts };
  return g;
}

// ---- small craft: a far-off sailing warship of the blockade, as a simple shape (for the horizon) -------------------
export function farShip({ seed = 1 } = {}) {
  const g = new THREE.Group();
  const hh = hullGeometry({ L: 36, half: (u) => 4 * Math.pow(Math.sin(Math.min(1, (u + 0.06) / 0.3) * Math.PI / 2), 0.5) * (u > 0.6 ? Math.cos(((u - 0.6) / 0.4) * Math.PI / 2) ** 0.7 : 1), top: () => 2.6, keel: () => -2, n: 24, m: 4, fullness: 0.4 });
  g.add(M(hh.geo, paint(C.onHull, { side: THREE.DoubleSide, roughness: 0.4 }), { cast: false }));
  for (const [x, hgt] of [[10, 22], [0, 25], [-10, 18]]) {
    g.add(M(cyl(0.25, hgt, 6), matte(C.mastC, 0.7), { at: [x, hgt / 2 + 2.6, 0], cast: false }));
    for (const yy of [hgt * 0.45, hgt * 0.7]) g.add(M(new THREE.CapsuleGeometry(0.3, 8, 3, 6).rotateX(Math.PI / 2), matte(C.sail, 0.9), { at: [x, yy + 2.6, 0], cast: false }));
  }
  void seed;
  return g;
}
void band; void steel; void cyl;
