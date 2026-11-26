// The hero prop of 015: the Citicorp Center, New York, 1978, as a toy. A square silver tower of ribbon windows and
// aluminium bands standing on four nine-storey stilts at the MIDDLE of each side (and a central core), so its four
// corners hang in the air; one corner hangs over a small granite church. The top is cut off by a 45-degree slope
// facing south, clad in louvres. Inside the skin, hidden: stacked steel chevrons ("V" braces) that carry the load down
// to the stilts, held together at bolted joints (makeBraces). makeJoint() is one of those joints at full size: two
// steel I-beams spliced with bolted plates, and the two-inch plate that was welded over it.
//
// Tower space: origin at the centre of the footprint at street level; +x east (Lexington Avenue side), +z south
// (53rd Street side), so the slope of the top faces +z. Real proportions at a storey of 3 m.
import * as THREE from 'three';
import { paint, matte, mapped, steel, metal, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, scatter, rng, signTex } from '@kit/toy/parts.js';

export const T = { FH: 3, STILT: 27, HALF: 20, TOP: 177, CROWN: 40, COL: 6, CORE: 12 };
T.PEAK = T.TOP + T.CROWN; // the north edge of the slope
export const roofY = (z) => T.TOP + (T.HALF - z) * (T.CROWN / (2 * T.HALF)); // the slope's height over a point
export const SILVER = '#c9cfd6';
const TAU = Math.PI * 2;

// ---- textures ----------------------------------------------------------------------
// One tile = one storey (3 m) by 6 m: a silver aluminium spandrel band and a band of dark glass, four mullions.
let _skin = null, _panel = null, _louvre = null, _soffit = null, _granite = null;
export function skinTex() {
  if (_skin) return _skin;
  const r = rng(15);
  _skin = canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#d7dce2'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '70,80,100'},${0.03 + r() * 0.05})`; c.fillRect(r() * w, r() * h * 0.45, 3 + r() * 20, 1 + r() * 3); }
    const g = c.createLinearGradient(0, h * 0.45, 0, h);
    g.addColorStop(0, '#2c3a52'); g.addColorStop(0.55, '#4f6584'); g.addColorStop(1, '#7d93ad');
    c.fillStyle = g; c.fillRect(0, h * 0.46, w, h * 0.5);
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(0, h * 0.48, w, h * 0.06);
    c.fillStyle = '#9aa3ae';
    for (let i = 0; i < 4; i++) c.fillRect(i * (w / 4), h * 0.46, 4, h * 0.5);
    c.fillStyle = 'rgba(40,50,70,0.35)'; c.fillRect(0, h * 0.44, w, 3); c.fillRect(0, h * 0.96, w, 3);
  }, { repeat: [1, 1] });
  _skin.wrapS = _skin.wrapT = THREE.RepeatWrapping;
  return _skin;
}
// lit at night: a few windows warm (pass a seed for a different scatter)
export function nightSkinTex(seed = 4, lit = 0.25) {
  const r = rng(seed);
  const t = canvasTex(512, 512, (c, w, h) => {
    const cols = 8, rows = 8, cw = w / cols, ch = h / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * cw, y = j * ch;
      c.fillStyle = '#5d6676'; c.fillRect(x, y, cw, ch * 0.46);
      const on = r() < lit;
      c.fillStyle = on ? (r() < 0.5 ? '#ffd78a' : '#ffeac0') : '#1a2236';
      c.fillRect(x, y + ch * 0.46, cw, ch * 0.5);
      c.fillStyle = '#3a4252'; c.fillRect(x, y + ch * 0.46, 3, ch * 0.5);
    }
  }, { repeat: [1, 1] });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function panelTex() {
  if (_panel) return _panel;
  _panel = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#d3d8de'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(60,70,90,0.35)';
    c.fillRect(0, 0, w, 3); c.fillRect(0, 0, 3, h);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(4, 4, w * 0.5, 4);
  });
  _panel.wrapS = _panel.wrapT = THREE.RepeatWrapping;
  return _panel;
}
function louvreTex() {
  if (_louvre) return _louvre;
  _louvre = canvasTex(64, 64, (c, w, h) => {
    for (let y = 0; y < h; y += 8) { c.fillStyle = '#e3e7ec'; c.fillRect(0, y, w, 5); c.fillStyle = '#6b7484'; c.fillRect(0, y + 5, w, 3); }
  });
  _louvre.wrapS = _louvre.wrapT = THREE.RepeatWrapping;
  return _louvre;
}
function soffitTex() {
  if (_soffit) return _soffit;
  _soffit = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#aeb5bf'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(50,60,80,0.5)'; c.lineWidth = 3;
    c.strokeRect(1, 1, w - 2, h - 2);
    c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 2; c.strokeRect(10, 10, w - 20, h - 20);
  });
  _soffit.wrapS = _soffit.wrapT = THREE.RepeatWrapping;
  return _soffit;
}
export function graniteTex(base = '#8f8a8e', seed = 9) {
  if (_granite && base === '#8f8a8e') return _granite;
  const r = rng(seed);
  const t = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = r(); c.fillStyle = v < 0.5 ? `rgba(40,30,40,${0.1 + r() * 0.2})` : `rgba(255,245,240,${0.08 + r() * 0.18})`; c.fillRect(r() * w, r() * h, 1 + r() * 2.5, 1 + r() * 2.5); }
    c.fillStyle = 'rgba(30,24,30,0.4)';
    for (let y = 0; y < h; y += 64) c.fillRect(0, y, w, 2);
    for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 0 : 64; x < w; x += 128) c.fillRect(x, y, 2, 64);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (base === '#8f8a8e') _granite = t;
  return t;
}

// ---- one wall, as a quad strip with UVs in tiles (6 m by one storey) ------------------------------------------------
// pts: the wall's outline as [a, b] along the bottom and a top height for each end; n: outward normal
function wallGeo(a, b, y0a, y1a, y0b, y1b, tw = 6, th = T.FH) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
  const n = new THREE.Vector3().subVectors(B, A).cross(new THREE.Vector3(0, 1, 0)).normalize();
  const geo = new THREE.BufferGeometry();
  const P = [A.x, y0a, A.z, B.x, y0b, B.z, B.x, y1b, B.z, A.x, y1a, A.z];
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute([...n.toArray(), ...n.toArray(), ...n.toArray(), ...n.toArray()], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, y0a / th, len / tw, y0b / th, len / tw, y1b / th, 0, y1a / th], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  return geo;
}

// ---- the church that kept its corner -----------------------------------------------------------------------------
// A small modern church of grey granite with a steep slanted roof, a tall slit of coloured glass, bronze doors,
// steps, a cross and a name sign. Its own origin is at its south-east foot; it occupies x -20..0, z -18..0.
export function makeChurch({ detail = true } = {}) {
  const g = new THREE.Group();
  const gran = new THREE.MeshStandardMaterial({ map: graniteTex(), roughness: 0.62, metalness: 0 });
  gran.map.repeat.set(4, 4);
  // the body: a box whose roof slopes from 7 m at the avenue side (x = 0) up to 16 m at the west (x = -20)
  const shape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 7), new THREE.Vector2(-20, 16), new THREE.Vector2(-20, 0)]);
  const body = new THREE.ExtrudeGeometry(shape, { depth: 18, bevelEnabled: false });
  body.translate(0, 0, -18);
  g.add(M(body, gran));
  // roof: dark copper-patina standing seams on the slope
  const slope = Math.atan2(9, 20), len = Math.hypot(20, 9);
  const roof = M(rbox(len + 0.6, 0.35, 18.6, 0.1), paint('#3d6a64', { roughness: 0.4, clearcoat: 0.6 }), { at: [-10, 11.6, -9], rot: [0, 0, -slope] });
  g.add(roof);
  if (detail) {
    const seam = rbox(len + 0.4, 0.12, 0.12, 0.04);
    g.add(scatter(seam, paint('#5c8c84', { roughness: 0.35 }), 12, (i, d) => { d.position.set(-10, 11.85, -17.4 + i * 1.6); d.rotation.z = -slope; }, { cast: false }));
  }
  // the slit of coloured glass up the avenue face, and the bronze doors under a canopy
  const stained = canvasTex(64, 512, (c, w, h) => {
    const cols = ['#d23b32', '#f0b83a', '#2f6fb0', '#2f8a4c', '#7a3b6c', '#f6e2a0'], r = rng(5);
    for (let y = 0; y < h; y += 24) for (let x = 0; x < w; x += 16) { c.fillStyle = cols[Math.floor(r() * cols.length)]; c.fillRect(x, y, 16, 24); }
    c.strokeStyle = '#1c1820'; c.lineWidth = 3;
    for (let y = 0; y < h; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  });
  const slitMat = new THREE.MeshStandardMaterial({ map: stained, emissive: '#ffffff', emissiveMap: stained, emissiveIntensity: 0.55, roughness: 0.2 });
  g.add(M(new THREE.PlaneGeometry(1.6, 6.2), slitMat, { at: [0.03, 3.6, -5], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(M(rbox(0.3, 6.6, 2.0, 0.05), matte('#6a656c', 0.6), { at: [0.05, 3.6, -5] }));
  const bronze = metal('#8a5a34', 0.32);
  g.add(M(rbox(0.2, 3.0, 3.2, 0.03), bronze, { at: [0.1, 1.5, -11.5] }));
  if (detail) {
    for (const z of [-11.5 - 0.8, -11.5 + 0.8]) g.add(M(cyl(0.04, 0.6, 8), metal('#f2b24a', 0.2), { at: [0.25, 1.4, z] }));
    g.add(M(rbox(1.6, 0.25, 4.4, 0.05), steel(0.3), { at: [0.8, 3.3, -11.5] })); // canopy
    for (let i = 0; i < 3; i++) g.add(M(rbox(0.5, 0.17, 4.6 - i * 0.4, 0.03), gran, { at: [0.9 + (2 - i) * 0.45, 0.085 + i * 0.17, -11.5] })); // steps
  }
  // the cross, on the high west corner, and the name sign by the door
  const cross = G(M(rbox(0.32, 3.2, 0.32, 0.05), metal('#f2b24a', 0.22), { at: [0, 1.6, 0] }), M(rbox(1.6, 0.32, 0.32, 0.05), metal('#f2b24a', 0.22), { at: [0, 2.3, 0] }));
  at(cross, -18, 16.2, -9, Math.PI / 2);
  g.add(cross);
  if (detail) {
    const sign = M(new THREE.PlaneGeometry(3.6, 1.0), new THREE.MeshStandardMaterial({ map: signTex(["ST PETER'S CHURCH"], { w: 1024, h: 256, bg: '#2a2a33', fg: '#f2d79a', border: '#f2b24a' }), roughness: 0.4 }), { at: [0.12, 4.4, -14.6], rot: [0, Math.PI / 2, 0], cast: false });
    g.add(sign);
  }
  g.userData = { sign: [0.2, 4.4, -14.6], cross: [-18, 18.5, -9], door: [0.4, 1.4, -11.5] };
  return g;
}

// ---- the tower ----------------------------------------------------------------------------------------------------
// opt: { detail (soffit lights, louvres, plaza dressing), church, night (lit windows), skin (material override) }
export function makeTower({ detail = true, church = true, night = false, seed = 4 } = {}) {
  const g = new THREE.Group(), H = T.HALF, S0 = T.STILT;
  const skin = night ? nightSkinTex(seed) : skinTex();
  const skinMat = new THREE.MeshPhysicalMaterial({ map: skin, roughness: 0.22, metalness: night ? 0.2 : 0.62, clearcoat: 0.6, clearcoatRoughness: 0.12, envMapIntensity: 1.25 });
  if (night) { skinMat.emissive = new THREE.Color('#ffffff'); skinMat.emissiveMap = skin; skinMat.emissiveIntensity = 0.5; }
  const panMat = new THREE.MeshPhysicalMaterial({ map: panelTex(), roughness: 0.25, metalness: 0.7, clearcoat: 0.5, envMapIntensity: 1.3 });
  const alum = metal(SILVER, 0.22);
  // four walls of windows from the stilt tops to the start of the crown
  const corners = [[-H, -H], [H, -H], [H, H], [-H, H]]; // NW NE SE SW, walking round with the wall facing out on the left
  const walls = [[corners[3], corners[2]], [corners[2], corners[1]], [corners[1], corners[0]], [corners[0], corners[3]]]; // S, E, N, W
  for (const [a, b] of walls) g.add(M(wallGeo([a[0], 0, a[1]], [b[0], 0, b[1]], S0, T.TOP, S0, T.TOP), skinMat));
  // the crown: solid panels from TOP up to the slope (the south wall has none)
  const ry = (z) => roofY(z);
  for (const [a, b] of walls) {
    const ya = ry(a[1]), yb = ry(b[1]);
    if (ya - T.TOP < 0.01 && yb - T.TOP < 0.01) continue;
    g.add(M(wallGeo([a[0], 0, a[1]], [b[0], 0, b[1]], T.TOP, ya, T.TOP, yb, 4, 4), panMat));
  }
  // the slope: louvres between a coping frame
  const sl = Math.hypot(2 * H, T.CROWN), ang = Math.atan2(T.CROWN, 2 * H);
  const lv = new THREE.MeshStandardMaterial({ map: louvreTex(), roughness: 0.35, metalness: 0.6 });
  lv.map.repeat.set(10, sl / 1.2);
  const slope = M(new THREE.PlaneGeometry(2 * H, sl), lv, { at: [0, T.TOP + T.CROWN / 2, 0], rot: [-Math.PI / 2 + ang, 0, 0] });
  slope.rotation.order = 'XYZ';
  g.add(slope);
  // coping round the slope and down the corners, bands at the stilt tops and the crown base
  const cop = (x0, y0, z0, x1, y1, z1, r = 0.45) => {
    const A = new THREE.Vector3(x0, y0, z0), B = new THREE.Vector3(x1, y1, z1), d = B.clone().sub(A);
    const m = M(new THREE.BoxGeometry(r, d.length(), r), alum);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    g.add(m);
  };
  for (const s of [-1, 1]) cop(s * H, T.TOP, H, s * H, T.PEAK, -H, 0.6);
  cop(-H, T.PEAK, -H, H, T.PEAK, -H, 0.6);
  cop(-H, T.TOP, H, H, T.TOP, H, 0.6);
  for (const [x, z] of corners) cop(x, S0, z, x, ry(z), z, 0.55);
  for (const y of [S0, S0 + 0.9, T.TOP]) {
    g.add(M(rbox(2 * H + 0.9, 0.7, 2 * H + 0.9, 0.12), y === S0 + 0.9 ? matte('#2a3242', 0.5) : alum, { at: [0, y, 0] }));
  }
  // mechanical floors: a darker louvred band, a little proud, every 16 storeys
  if (detail) {
    const lt = louvreTex().clone();
    lt.repeat.set(30, 2);
    lt.needsUpdate = true;
    const lm = new THREE.MeshStandardMaterial({ map: lt, roughness: 0.4, metalness: 0.5, color: '#9aa2ad' });
    for (const k of [16, 32]) g.add(M(new THREE.BoxGeometry(2 * H + 0.4, 2.4, 2 * H + 0.4), lm, { at: [0, S0 + k * T.FH, 0] }));
  }
  // the underside of the tower (the soffit you see from the street) with a grid of lights
  const sof = new THREE.MeshStandardMaterial({ map: soffitTex(), roughness: 0.5, metalness: 0.3 });
  sof.map.repeat.set(10, 10);
  g.add(M(new THREE.PlaneGeometry(2 * H, 2 * H), sof, { at: [0, S0 - 0.01, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  if (detail) {
    const lights = [];
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) lights.push([-H + 2 + i * 4, -H + 2 + j * 4]);
    g.add(scatter(new THREE.CircleGeometry(0.35, 12).rotateX(Math.PI / 2), glow('#fff2d0', 2.2), lights.length, (i, d) => { const [x, z] = lights[i]; if (Math.abs(x) < 7 && Math.abs(z) < 7) return false; d.position.set(x, S0 - 0.05, z); }, { cast: false, receive: false }));
  }
  // the four stilts at the middle of each side, and the core
  const cl = metal('#bfc6ce', 0.26), cap = metal('#e2e6ea', 0.2);
  const gran = new THREE.MeshStandardMaterial({ map: graniteTex('#6f6a72', 12), roughness: 0.5 });
  const stilts = [];
  for (const [x, z] of [[0, H - T.COL / 2], [H - T.COL / 2, 0], [0, -H + T.COL / 2], [-H + T.COL / 2, 0]]) {
    g.add(M(rbox(T.COL, S0, T.COL, 0.25), cl, { at: [x, S0 / 2, z] }));
    if (detail) {
      // vertical seams, the granite plinth and the cap
      for (const s of [-1, 1]) for (const ax of ['x', 'z']) {
        const off = s * (T.COL / 2 + 0.02);
        g.add(M(new THREE.BoxGeometry(ax === 'x' ? 0.05 : 0.12, S0 - 2, ax === 'x' ? 0.12 : 0.05), matte('#6d7482', 0.5), { at: [x + (ax === 'x' ? off : 0), S0 / 2 + 0.8, z + (ax === 'z' ? off : 0)], cast: false }));
      }
      g.add(M(rbox(T.COL + 0.8, 1.2, T.COL + 0.8, 0.12), gran, { at: [x, 0.6, z] }));
      g.add(M(rbox(T.COL + 0.5, 0.6, T.COL + 0.5, 0.1), cap, { at: [x, S0 - 0.7, z] }));
    }
    stilts.push([x, z]);
  }
  // core: glass lobby at the foot, aluminium above
  const C = T.CORE / 2;
  g.add(M(rbox(T.CORE, S0 - 7, T.CORE, 0.2), cl, { at: [0, 7 + (S0 - 7) / 2, 0] }));
  const lobbyGlass = glass('#9fc2d8', 0.5);
  g.add(M(new THREE.BoxGeometry(T.CORE + 2, 7, T.CORE + 2), lobbyGlass, { at: [0, 3.5, 0], cast: false }));
  g.add(M(new THREE.BoxGeometry(T.CORE - 0.4, 6.9, T.CORE - 0.4), matte('#e9dcc0', 0.8), { at: [0, 3.45, 0] })); // the lit lobby inside
  if (detail) {
    for (let i = 0; i <= 7; i++) for (const s of [-1, 1]) {
      const v = -C - 1 + i * ((T.CORE + 2) / 7);
      g.add(M(new THREE.BoxGeometry(0.16, 7, 0.16), alum, { at: [v, 3.5, s * (C + 1)], cast: false }), M(new THREE.BoxGeometry(0.16, 7, 0.16), alum, { at: [s * (C + 1), 3.5, v], cast: false }));
    }
    g.add(M(rbox(T.CORE + 2.6, 0.5, T.CORE + 2.6, 0.08), alum, { at: [0, 7.1, 0] }));
    // red lights on the crown corners
    for (const [x, z] of [[-H, -H], [H, -H]]) g.add(M(new THREE.SphereGeometry(0.6, 10, 8), glow('#ff4a3a', 3), { at: [x, T.PEAK + 0.8, z], cast: false }));
  }
  if (church) {
    const ch = makeChurch({ detail });
    at(ch, H + 6, 0, -6);
    g.add(ch);
    g.userData.church = ch;
  }
  g.userData = { ...g.userData, stilts, skinMat };
  return g;
}

// ---- the hidden steel: stacked chevrons on every face ------------------------------------------------------------
// Each face has six tiers of eight storeys; in each tier two diagonals run from the face's middle at the tier's foot
// up to its two corners at the tier's head (a "V"), so the load comes down to the stilt under the middle of the face.
// Returns { g, members: [{ a, b, face }], joints: [Vector3] } (more than two hundred joints, in tower space).
export function makeBraces({ mat = null, r = 0.9 } = {}) {
  const g = new THREE.Group(), H = T.HALF, tier = (T.TOP - T.STILT) / 6;
  const members = [], joints = [];
  const m = mat || steel(0.3);
  const bar = (A, B, rr = r) => {
    const d = B.clone().sub(A), o = M(new THREE.BoxGeometry(rr, d.length(), rr), m, { cast: false });
    o.position.copy(A).add(B).multiplyScalar(0.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    g.add(o);
  };
  // faces: an origin at the face's middle and the direction along it
  const faces = [
    { c: [0, H], u: [1, 0] }, { c: [H, 0], u: [0, -1] }, { c: [0, -H], u: [-1, 0] }, { c: [-H, 0], u: [0, 1] },
  ];
  faces.forEach((f, fi) => {
    const P = (s, y) => new THREE.Vector3(f.c[0] + f.u[0] * s * H, y, f.c[1] + f.u[1] * s * H);
    bar(P(0, T.STILT), P(0, T.TOP), r * 0.8); // the mast down the middle of the face
    for (let k = 0; k < 6; k++) {
      const y0 = T.STILT + k * tier, y1 = y0 + tier;
      for (const s of [-1, 1]) {
        const A = P(0, y0), B = P(s, y1);
        bar(A, B);
        members.push({ a: A, b: B, face: fi, tier: k });
        for (const q of [0.2, 0.4, 0.6, 0.8]) joints.push(A.clone().lerp(B, q));
      }
      bar(P(-1, y1), P(1, y1), r * 0.7); // the tie along the tier's head
      joints.push(P(0, y0).clone(), P(1, y1).clone());
    }
  });
  return { g, members, joints };
}

// ---- one joint, full size ----------------------------------------------------------------------------------------
// Two I-beams meet end to end along x at x = 0; splice plates on both flanges and both sides of the web, each held by
// a grid of bolts. `plates` are the two-inch steel cover plates (hidden until welded), `seams` their weld beads
// (glow, driven by the scene), `gap(k)` opens the splice by k metres (the bolts straining), `bolts` the bolt heads.
export function makeJoint({ len = 1.5, h = 0.6, b = 0.42 } = {}) {
  const g = new THREE.Group();
  const beamMat = paint('#7a5446', { roughness: 0.5, clearcoat: 0.25 }); // red-oxide primer
  const plateMat = metal('#9aa0a8', 0.38), boltMat = new THREE.MeshStandardMaterial({ color: '#4a4e58', roughness: 0.35, metalness: 1, emissive: '#ff3a1a', emissiveIntensity: 0 });
  const halves = [-1, 1].map((s) => {
    const hg = new THREE.Group();
    const tf = 0.05, tw = 0.035;
    hg.add(M(rbox(len, tf, b, 0.01), beamMat, { at: [s * len / 2, h / 2 - tf / 2, 0] }));
    hg.add(M(rbox(len, tf, b, 0.01), beamMat, { at: [s * len / 2, -h / 2 + tf / 2, 0] }));
    hg.add(M(rbox(len, h - 2 * tf, tw, 0.008), beamMat, { at: [s * len / 2, 0, 0] }));
    g.add(hg);
    return hg;
  });
  // splice plates (they ride with the left half; the right half pulls away from them when the joint strains)
  const sp = new THREE.Group();
  g.add(sp);
  sp.add(M(rbox(0.7, 0.03, b * 0.95, 0.008), plateMat, { at: [0, h / 2 + 0.015, 0] }), M(rbox(0.7, 0.03, b * 0.95, 0.008), plateMat, { at: [0, -h / 2 - 0.015, 0] }));
  for (const s of [-1, 1]) sp.add(M(rbox(0.62, h * 0.7, 0.025, 0.008), plateMat, { at: [0, 0, s * 0.03] }));
  const spots = [];
  const hex = new THREE.CylinderGeometry(0.028, 0.028, 0.026, 6);
  for (const x of [-0.25, -0.13, 0.13, 0.25]) {
    for (const z of [-0.12, 0.12]) { spots.push([x, h / 2 + 0.043, z, 0]); spots.push([x, -h / 2 - 0.043, z, 1]); }
    for (const y of [-0.14, 0, 0.14]) for (const s of [-1, 1]) spots.push([x, y, s * 0.056, 2 + (s > 0 ? 0 : 1)]);
  }
  const bolts = scatter(hex, boltMat, spots.length, (i, d) => {
    const [x, y, z, k] = spots[i];
    d.position.set(x, y, z);
    if (k >= 2) d.rotation.x = Math.PI / 2;
  });
  sp.add(bolts);
  // the welded fix: thick cover plates over each flange, each with a weld bead round its edge
  const plates = new THREE.Group(), seams = [];
  for (const s of [-1, 1]) {
    const p = M(rbox(0.95, 0.05, b * 1.02, 0.01), metal('#b8bec6', 0.3), { at: [0, s * (h / 2 + 0.085), 0] });
    plates.add(p);
    const beadMat = new THREE.MeshStandardMaterial({ color: '#8a8f98', roughness: 0.5, metalness: 0.6, emissive: '#ff7a2a', emissiveIntensity: 0 });
    for (const z of [-1, 1]) {
      const bead = M(cyl(0.016, 0.95, 8), beadMat, { at: [0, s * (h / 2 + 0.066), z * b * 0.51], rot: [0, 0, Math.PI / 2], cast: false });
      plates.add(bead);
    }
    for (const x of [-1, 1]) plates.add(M(cyl(0.016, b, 8), beadMat, { at: [x * 0.475, s * (h / 2 + 0.066), 0], rot: [Math.PI / 2, 0, 0], cast: false }));
    seams.push(beadMat);
  }
  g.add(plates);
  plates.visible = false;
  g.userData = {
    halves, plates, seams, bolts, splice: sp, boltMat,
    gap(k) { halves[1].position.x = k; halves[0].position.x = -k * 0.3; sp.position.x = -k * 0.3; },
  };
  return g;
}
