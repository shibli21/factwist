// 019 v2 place: the MAP. A glossy relief model of eastern Utah and western Colorado on a big table in a warm amber
// Ricks room (MOOD.R_ROOM). It plants the geography early and carries the reveal:
//   map   (CUT.map)      "far from any railroad": the VERNAL board ("Vernal, Utah"), then south over the empty basin to
//                        the END OF TRACK board at Watson, where the rails stop ("railroad")
//   crow  (CUT.crow)     the PARCEL POST card ("priced"); a toy crow flies the straight line from Salt Lake City to
//                        Vernal ("crow flies"); a 125 MILES board rises under the line ("125 miles")
//   long  (CUT.long)     the toy mail train goes the long way: south, east into Colorado past the COLORADO board
//                        ("Colorado"), north to Watson; a NEARLY 400 MILES board rises on the route ("400 miles")
//   postage (CUT.postage) the toy crate at Watson with its 54-cent stamp ("54 cents"); the toy truck takes the last
//                        road to Vernal past the burnt-out wreck of the crash, and a 75 CENTS board rises there ("75")
// The route is drawn from the USPS Historian's description (via Mack, Colorado, to Watson, then 54 miles by truck);
// the bends are schematic. Local space: the table top at y = TT, x = east, z = south, lon/lat mapped by P().
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { back } from '@kit/actor';
import { makeMailTruck, mailCrate, PRESSED, POSTAL, HEAVY, clamp01, smooth } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const MAP_ROOM = sunAt(MOOD.R_ROOM, -30, 52);
const TT = 0.9; // table top
const LON0 = -110.3, LAT0 = 39.9, SX = 1.38, SZ = 1.8;
const MAPW = 5.8, MAPD = 4.8;
export const P = (lon, lat) => [(lon - LON0) * SX, (LAT0 - lat) * SZ]; // -> [x, z]
const gauss = (d, w) => Math.exp(-(d * d) / (w * w));
// relief height (m above the table) at a lon/lat: the Wasatch, the Uintas, the Book Cliffs and Tavaputs, the plateaus
function relief(lon, lat) {
  let h = 0.06;
  h += 0.34 * gauss(lon + 111.62, 0.13) * (lat > 39.3 ? 1 : 0.4); // Wasatch Front
  h += 0.42 * gauss(lat - 40.72, 0.16) * gauss(lon + 110.3, 0.75); // Uinta Mountains
  h += 0.2 * gauss(lat - 39.55, 0.18) * (lon > -111.1 ? 1 : 0.2); // Book Cliffs / Roan Plateau
  h += 0.12 * gauss(lon + 108.6, 0.4) * gauss(lat - 40.2, 0.5); // hills east
  h -= 0.05 * gauss(lat - 40.25, 0.22) * gauss(lon + 109.9, 0.6); // Uinta Basin
  h -= 0.05 * gauss(lat - 40.7, 0.18) * gauss(lon + 111.95, 0.18); // Salt Lake valley
  h += 0.025 * Math.sin(lon * 9.1) * Math.sin(lat * 7.3) + 0.015 * Math.sin(lon * 23 + lat * 17);
  return Math.max(0.06, h); // (above the table top at 0.02: lower, the wood z-fought through the plain)
}
const lonOf = (x) => x / SX + LON0, latOf = (z) => LAT0 - z / SZ;
const H = (x, z) => TT + relief(lonOf(x), latOf(z));
const pt = (lon, lat, up = 0.03) => { const [x, z] = P(lon, lat); return new THREE.Vector3(x, H(x, z) + up, z); };

// places on the model
const SLC = [-111.89, 40.76], VERNAL = [-109.53, 40.46], MACK = [-108.86, 39.22], WATSON = [-109.18, 39.86];
const RAIL1 = [SLC, [-111.8, 40.5], [-111.66, 40.23], [-111.35, 40.05], [-111.08, 39.93], [-110.81, 39.6], [-110.55, 39.25], [-110.16, 38.99], [-109.71, 38.97], [-109.32, 38.97], [-109.05, 39.08], MACK];
const RAIL2 = [MACK, [-108.93, 39.42], [-108.98, 39.58], [-109.06, 39.7], WATSON];
const ROAD3 = [WATSON, [-109.2, 40.0], [-109.3, 40.18], [-109.42, 40.32], VERNAL];
const curveOf = (pts, up) => new THREE.CatmullRomCurve3(pts.map(([lon, lat]) => pt(lon, lat, up)), false, 'catmullrom', 0.3);
// a curve that also clears the relief everywhere along it
function clearCurve(pts, up, n = 120) {
  const c = curveOf(pts, 0), out = [];
  for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n); p.y = H(p.x, p.z) + up; out.push(p); }
  return new THREE.CatmullRomCurve3(out, false, 'catmullrom', 0.2);
}

function terrain() {
  const geo = new THREE.PlaneGeometry(MAPW, MAPD, 190, 160);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, cols = [];
  const c = new THREE.Color();
  const lowC = new THREE.Color('#d98a52'), sage = new THREE.Color('#a8b850'), green = new THREE.Color('#4fae4a'), rock = new THREE.Color('#a88ad8'), snow = new THREE.Color('#ffffff');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = relief(lonOf(x), latOf(z));
    p.setY(i, TT + h);
    if (h < 0.1) c.copy(lowC).lerp(sage, h / 0.1);
    else if (h < 0.24) c.copy(sage).lerp(green, (h - 0.1) / 0.14);
    else if (h < 0.34) c.copy(green).lerp(rock, (h - 0.24) / 0.1);
    else c.copy(rock).lerp(snow, clamp01((h - 0.34) / 0.06));
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  return M(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { cast: false });
}
function tube(curve, r, mat, seg = 200) {
  const m = M(new THREE.TubeGeometry(curve, seg, r, 8, false), mat, { cast: false });
  m.userData.seg = seg;
  return m;
}
const revealTube = (m, k) => { m.geometry.setDrawRange(0, Math.floor(clamp01(k) * m.userData.seg) * 8 * 6); m.visible = k > 0.001; };
// rails: two thin steel lines and sleepers along a curve
function railway(curve, n = 220) {
  const g = new THREE.Group(), side = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.008, 0.062), matte('#3a2418', 0.9), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  const railL = [], railR = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = curve.getPoint(u), tg = curve.getTangent(u);
    side.crossVectors(up, tg).normalize();
    railL.push(p.clone().addScaledVector(side, 0.014)); railR.push(p.clone().addScaledVector(side, -0.014));
    if (i < n) { q.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tg); sleepers.setMatrixAt(i, m.compose(p, q, new THREE.Vector3(1, 1, 1))); }
  }
  g.add(sleepers);
  for (const pts of [railL, railR]) g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, 0.006, 5), steel(0.25), { cast: false }));
  g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve.getPoints(n).map((p) => p.clone().add(new THREE.Vector3(0, -0.006, 0)))), n, 0.03, 6), matte('#4a3a34', 0.95), { cast: false, scale: [1, 1, 1] })); // (dark ballast under the track, so the rails read from afar)
  return g;
}
function town(lon, lat, n, seed, { red = false, spire = false } = {}) {
  const g = new THREE.Group(), r = rng(seed), [x, z] = P(lon, lat);
  const cols = ['#fff4dc', '#5fb4ec', '#f6b83a', '#ff8a6a'];
  for (let i = 0; i < n; i++) {
    const w = 0.04 + r() * 0.04, h = 0.03 + r() * 0.05, d = 0.04 + r() * 0.03;
    const bx = x + (r() - 0.5) * 0.06 * Math.sqrt(n), bz = z + (r() - 0.5) * 0.06 * Math.sqrt(n);
    g.add(M(rbox(w, h, d, 0.006), paint(red && i === 0 ? PRESSED : cols[i % 4], { roughness: 0.4 }), { at: [bx, Math.max(H(bx, bz), H(bx - w / 2, bz - d / 2), H(bx + w / 2, bz - d / 2), H(bx - w / 2, bz + d / 2), H(bx + w / 2, bz + d / 2)) + h / 2 - 0.005, bz] }));
  }
  if (spire) g.add(M(new THREE.ConeGeometry(0.015, 0.12, 6), paint('#efe6d2'), { at: [x, H(x, z) + 0.06, z] }));
  return g;
}
function nameBoard(text, lon, lat, { w = 0.62, h = 0.15, color = '#efe6d0', fg = '#2a2430', dx = 0, dz = 0.1, post = 0.2, yaw = -1.4 } = {}) {
  const [x0, z0] = P(lon, lat), x = x0 + dx, z = z0 + dz, y = H(x, z);
  const g = new THREE.Group(), wd = matte('#6a4a30', 0.8);
  g.add(M(cyl(0.008, post, 6), wd, { at: [x, y + post / 2, z] }));
  const tex = signTex([text], { w: 512, h: Math.round((512 * h) / w), bg: color, fg, border: fg, pad: 0.16 });
  g.add(M(rbox(w, h, 0.015, 0.005), [wd, wd, wd, wd, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), wd], { at: [x, y + post + h / 2 - 0.02, z], rot: [0, yaw, 0] }));
  return g;
}
function toyTrain() {
  const g = new THREE.Group(), bk = paint('#1d1c22', { roughness: 0.25 });
  // locomotive along +x
  g.add(M(cyl(0.022, 0.12, 14), bk, { at: [0.03, 0.04, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(0.05, 0.05, 0.05, 0.006), paint('#7a2f2b', { roughness: 0.3 }), { at: [-0.05, 0.05, 0] }));
  g.add(M(cyl(0.008, 0.03, 8, 0.012), bk, { at: [0.07, 0.075, 0] }));
  g.add(M(cyl(0.012, 0.006, 10), brass(0.2), { at: [0.093, 0.04, 0], rot: [0, 0, Math.PI / 2] }));
  for (const x of [-0.05, 0.0, 0.05]) for (const s of [-1, 1]) g.add(M(cyl(0.012, 0.006, 10), paint('#b3262a'), { at: [x, 0.014, s * 0.02], rot: [Math.PI / 2, 0, 0] }));
  // a mail car behind
  const car = G(M(rbox(0.1, 0.045, 0.045, 0.006), paint(POSTAL, { roughness: 0.3 }), { at: [-0.15, 0.045, 0] }), M(rbox(0.105, 0.008, 0.05, 0.003), bk, { at: [-0.15, 0.07, 0] }));
  g.add(car);
  return g;
}
function toyCrow() {
  const g = new THREE.Group(), bk = paint('#16151a', { roughness: 0.3 });
  g.add(M(new THREE.SphereGeometry(0.03, 12, 8), bk, { scale: [1.6, 0.8, 0.8] }));
  g.add(M(new THREE.SphereGeometry(0.018, 10, 8), bk, { at: [0.05, 0.012, 0] }));
  g.add(M(new THREE.ConeGeometry(0.008, 0.025, 6), paint('#e9b84a'), { at: [0.07, 0.01, 0], rot: [0, 0, -Math.PI / 2] }));
  const wings = [];
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.add(M(rbox(0.04, 0.004, 0.07, 0.002), bk, { at: [0, 0, s * 0.035] })); g.add(w); wings.push({ w, s }); }
  g.userData.flap = (t) => wings.forEach(({ w, s }) => { w.rotation.x = s * 0.6 * Math.sin(t * 22); });
  return g;
}

// a board that rises out of the model on its word (it grows from the ground with an overshoot: nothing pops in)
function riseBoard(lines, lon, lat, { w = 0.7, h = 0.24, color = '#fff4dc', fg = '#2a2430', post = 0.3, yaw = -1.4, dx = 0, dz = 0 } = {}) {
  const [x0, z0] = P(lon, lat), x = x0 + dx, z = z0 + dz;
  const g = new THREE.Group(), wd = matte('#6a4a30', 0.8);
  g.position.set(x, H(x, z) - 0.01, z);
  const inner = new THREE.Group();
  inner.rotation.y = yaw;
  g.add(inner);
  for (const s of [-1, 1]) inner.add(M(cyl(0.01, post, 6), wd, { at: [s * w * 0.35, post / 2, -0.012] }));
  const tex = signTex(lines, { w: 512, h: Math.round((512 * h) / w), bg: color, fg, border: fg, pad: 0.12 });
  const ed = paint(color, { roughness: 0.35 });
  inner.add(M(rbox(w, h, 0.02, 0.006), [ed, ed, ed, ed, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), ed], { at: [0, post + h / 2 - 0.02, 0] }));
  g.userData.top = new THREE.Vector3(x, H(x, z) + post + h, z);
  g.userData.raise = (k) => { g.visible = k > 0.001; g.scale.set(1, Math.max(0.001, k), 1); };
  return g;
}
// a toy parcel-post crate with a big 54-cent stamp on its face
function stampedCrate() {
  const c = mailCrate({ seed: 2 });
  const tex = canvasTex(256, 256, (cx, w, h) => {
    cx.fillStyle = '#fff4dc'; cx.fillRect(0, 0, w, h);
    cx.fillStyle = '#c8302a';
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; cx.beginPath(); cx.arc(w / 2 + Math.cos(a) * w * 0.47, h / 2 + Math.sin(a) * h * 0.47, w * 0.04, 0, Math.PI * 2); cx.fill(); }
    cx.fillRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8);
    cx.fillStyle = '#fff4dc'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.font = `${w * 0.36}px ${HEAVY}`; cx.fillText('54¢', w / 2, h * 0.46);
    cx.font = `${w * 0.1}px ${HEAVY}`; cx.fillText('PARCEL POST', w / 2, h * 0.76);
  });
  c.add(M(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), { at: [-0.08, 0.17, 0.215], rot: [0, 0, 0.06], cast: false }));
  return c;
}

export function buildMap() {
  const g = new THREE.Group(), timed = [];
  // the room: a warm floor, red-papered walls with shelves of rolled maps, the table in a pool of lamplight
  g.add(M(new THREE.PlaneGeometry(40, 40), mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7a3a22'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,200,140,0.16)'; c.lineWidth = 2; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }, { repeat: [20, 20] }), 0.4), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const wallM = matte('#9a2a2a', 0.8);
  g.add(M(new THREE.PlaneGeometry(40, 8), wallM, { at: [0, 4, -7] }), M(new THREE.PlaneGeometry(40, 8), wallM, { at: [-9, 4, 0], rot: [0, Math.PI / 2, 0] }), M(new THREE.PlaneGeometry(40, 8), wallM, { at: [9, 4, 0], rot: [0, -Math.PI / 2, 0] }));
  for (const [x, z, ry] of [[-8.7, -2.5, Math.PI / 2], [-8.7, 2.5, Math.PI / 2], [-3, -6.75, 0], [3, -6.75, 0]]) {
    const bc = F.bookcase({ w: 1.8, h: 2.6, seed: Math.round(x * 3 + z) });
    at(bc, x, 0, z, ry);
    g.add(bc);
  }
  g.add(at(F.globe({ r: 0.32 }), -4.2, 0, -3.5), at(F.coatStand({ coat: '#1e2a6e', scarf: '#ffd23a', hat: '#5a3a26' }), 4.6, 0, -4.4));
  const wd = F.wood('#8a4a22', 61);
  g.add(M(rbox(MAPW + 0.3, 0.12, MAPD + 0.3, 0.03), wd, { at: [0, TT - 0.04, 0] }));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    g.add(M(rbox(0.14, TT - 0.1, 0.14, 0.02), wd, { at: [sx * (MAPW / 2 - 0.1), (TT - 0.1) / 2, sz * (MAPD / 2 - 0.1)] }));
    g.add(M(rbox(0.2, 0.14, 0.2, 0.02), brass(0.2), { at: [sx * (MAPW / 2 + 0.08), TT - 0.02, sz * (MAPD / 2 + 0.08)] }));
  }
  for (const s of [-1, 1]) { g.add(M(rbox(MAPW + 0.3, 0.05, 0.05, 0.01), brass(0.22), { at: [0, TT + 0.04, s * (MAPD / 2 + 0.12)] })); g.add(M(rbox(0.05, 0.05, MAPD + 0.3, 0.01), brass(0.22), { at: [s * (MAPW / 2 + 0.12), TT + 0.04, 0] })); }
  g.add(terrain());
  // the Great Salt Lake and Utah Lake, the Green River
  const water = paint('#1f8fd8', { roughness: 0.05 });
  const lake = (lon, lat, rx, rz) => { const [x, z] = P(lon, lat); g.add(M(new THREE.CircleGeometry(1, 40), water, { at: [x, TT + 0.035, z], rot: [-Math.PI / 2, 0, 0], scale: [rx, rz, 1], cast: false })); };
  lake(-112.35, 41.05, 0.55, 0.45); lake(-111.78, 40.22, 0.1, 0.13);
  const river = clearCurve([[-109.4, 40.95], [-109.45, 40.55], [-109.55, 40.2], [-109.85, 39.95], [-110.0, 39.5], [-110.1, 39.2], [-110.16, 38.99], [-110.1, 38.7]], 0.004);
  g.add(tube(river, 0.012, water, 160));
  // the state lines (white dashes) and the state names
  const dash = matte('#fff4dc', 0.6);
  const line = (a, b, n) => { for (let i = 0; i < n; i += 2) { const p0 = new THREE.Vector3().lerpVectors(a, b, i / n), p1 = new THREE.Vector3().lerpVectors(a, b, (i + 1) / n); p0.y = H(p0.x, p0.z) + 0.012; p1.y = H(p1.x, p1.z) + 0.012; g.add(M(new THREE.TubeGeometry(new THREE.LineCurve3(p0, p1), 1, 0.008, 5), dash, { cast: false })); } };
  line(pt(-109.05, 38.6), pt(-109.05, 41.0), 60);
  line(pt(-111.05, 41.0), pt(-108.3, 41.0), 50);
  line(pt(-111.05, 41.0), pt(-111.05, 41.25), 6);
  g.add(nameBoard('UTAH', -110.9, 39.15, { w: 0.6, h: 0.18, color: '#1f8a5a', fg: '#fff4dc', post: 0.26 }));
  g.add(nameBoard('COLORADO', -108.62, 39.75, { w: 0.72, h: 0.17, color: '#c8302a', fg: '#fff4dc', post: 0.26 }));
  // towns and their boards
  g.add(town(...SLC, 16, 3, { spire: true }), town(...VERNAL, 7, 5, { red: true }), town(...MACK, 3, 7), town(...WATSON, 3, 9), town(-110.81, 39.6, 4, 11), town(-110.16, 38.99, 3, 13), town(-111.66, 40.23, 5, 15));
  g.add(nameBoard('SALT LAKE CITY', ...SLC, { w: 0.86, dz: 0.16, dx: 0.05 }), nameBoard('VERNAL', ...VERNAL, { w: 0.5, dz: -0.16, color: '#ffd23a' }), nameBoard('MACK, COLO.', ...MACK, { w: 0.62, dz: 0.15 }), nameBoard('WATSON', ...WATSON, { w: 0.5, dx: 0.05, dz: -0.2 }));
  g.add(nameBoard('END OF TRACK', ...WATSON, { w: 0.62, h: 0.13, dx: 0.1, dz: 0.24, color: '#2a2430', fg: '#ffd23a', post: 0.12 }));
  // the routes: rails all the way to Watson (a buffer stop at the end), the dirt road on to Vernal
  const rail1 = curveOf(RAIL1, 0.02), rail2 = curveOf(RAIL2, 0.02), road3 = clearCurve(ROAD3, 0.012, 60);
  for (const c of [rail1, rail2]) { const pts = c.getPoints(200).map((p) => { p.y = H(p.x, p.z) + 0.016; return p; }); g.add(railway(new THREE.CatmullRomCurve3(pts), 240)); }
  const wt = pt(...WATSON, 0.04);
  g.add(M(rbox(0.04, 0.05, 0.07, 0.008), paint('#c8302a'), { at: [wt.x, wt.y, wt.z] }));
  g.add(tube(road3, 0.014, matte('#e8b070', 0.9), 80));
  // the PARCEL POST card standing by Salt Lake City (it faces west, toward the camera's side)
  const cardTex = canvasTex(256, 320, (c, w, h) => {
    c.fillStyle = '#fff4dc'; c.fillRect(0, 0, w, h); c.strokeStyle = POSTAL; c.lineWidth = 12; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = POSTAL; c.textAlign = 'center'; c.font = `46px ${HEAVY}`; c.fillText('PARCEL', w / 2, 70); c.fillText('POST', w / 2, 118);
    c.fillStyle = '#c8302a'; c.font = `26px ${HEAVY}`; c.fillText('PRICED BY', w / 2, 178); c.fillText('DISTANCE', w / 2, 210);
    c.fillStyle = '#2a2430'; c.font = `20px ${HEAVY}`; c.fillText('AS THE CROW FLIES', w / 2, 262);
  });
  const ppCard = G(M(rbox(0.36, 0.45, 0.012, 0.004), [matte('#fff4dc'), matte('#fff4dc'), matte('#fff4dc'), matte('#fff4dc'), new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.5 }), matte('#fff4dc')], { at: [0, 0.24, 0], rot: [-0.12, 0, 0] }), M(rbox(0.04, 0.3, 0.02, 0.004), wd, { at: [0, 0.15, -0.09], rot: [0.5, 0, 0] }));
  const [cx, cz] = P(-112.3, 40.45);
  at(ppCard, cx, H(cx, cz), cz, -Math.PI / 2);
  g.add(ppCard);
  // the glowing highlights, drawn on as the narration names each
  const crowLine = (() => { const a = pt(...SLC, 0.06), b = pt(...VERNAL, 0.06), pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, p = new THREE.Vector3().lerpVectors(a, b, u); p.y = Math.max(p.y, H(p.x, p.z) + 0.07) + 0.75 * Math.sin(Math.PI * u); pts.push(p); } return new THREE.CatmullRomCurve3(pts); })();
  const crowT = tube(crowLine, 0.016, glow('#59d8ff', 3.2), 120);
  const hl1 = tube(clearCurve(RAIL1, 0.035, 200), 0.016, glow('#ffb347', 3), 200);
  const hl2 = tube(clearCurve(RAIL2, 0.035, 80), 0.016, glow('#ffd27a', 3), 80);
  const hl3 = tube(clearCurve(ROAD3, 0.035, 80), 0.02, glow('#ff5a4a', 3.4), 80);
  g.add(crowT, hl1, hl2, hl3);
  // the boards that rise on their words
  const B125 = riseBoard(['125 MILES'], -110.71, 40.55, { w: 0.62, h: 0.2, color: '#1e9ad8', fg: '#fff4dc', post: 0.22 });
  const B400 = riseBoard(['NEARLY 400 MILES'], -109.12, 39.55, { w: 0.84, h: 0.2, color: '#f28a1a', fg: '#fff4dc', post: 0.22 });
  const B75 = riseBoard([{ t: 'THE MAIL PAID', size: 0.2 }, { t: '75¢ A CRATE', size: 0.36 }], -109.27, 40.13, { w: 0.62, h: 0.3, color: '#c8302a', fg: '#fff4dc', post: 0.2, dx: -0.22 });
  g.add(B125, B400, B75);
  const R125 = W.m125 - 0.15, R400 = W.m400 - 0.15, R75 = W.c75 - 0.15;
  // the toy crate at Watson with its stamp, and the burnt-out wreck on the last road (the crash, seen from above)
  const crate54 = stampedCrate();
  crate54.scale.setScalar(0.3);
  const [kx, kz] = P(-109.24, 39.86);
  at(crate54, kx, H(kx, kz) + 0.002, kz + 0.02, -Math.PI / 2 + 0.1);
  g.add(crate54);
  const wreckP = clearCurve(ROAD3, 0.0, 80).getPoint(0.45);
  const wreck = makeMailTruck({ color: '#3a2a26', seed: 5, load: false });
  wreck.traverse((o) => { if (o.isMesh && o.material && o.material.color) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.45); } });
  wreck.scale.setScalar(0.065);
  const wreckG = new THREE.Group();
  wreckG.add(wreck);
  wreck.rotation.x = -1.42;
  wreck.position.y = 0.055;
  at(wreckG, wreckP.x + 0.06, wreckP.y, wreckP.z, 0.9);
  g.add(wreckG);
  const wreckSmoke = smoke({ at: [wreckP.x + 0.06, wreckP.y + 0.08, wreckP.z], rate: 6, life: 2.2, rise: 0.35, drift: [0.05, 0.02], size: [0.04, 0.22], color: ['#3a3438', '#6a6268'], opacity: 0.45, seed: 12 });
  g.add(wreckSmoke.g);
  // the toy crow, the toy train, the toy truck
  const CROW0 = W.crow - 0.35, CROW1 = W.flies + 0.55;
  const T1 = [W.long - 0.2, W.colorado + 0.2], T2 = [W.colorado + 0.2, W.m400 + 0.3], T3 = [W.last - 0.3, W.c75 + 0.3];
  const crow = toyCrow(), train = toyTrain(), mini = makeMailTruck({ color: '#d8342a', seed: 4 });
  mini.scale.setScalar(0.065);
  const miniG = new THREE.Group();
  miniG.add(mini);
  const parked = toyTrain(); // (the map take: a toy train stands at the END OF TRACK, so 'railroad' reads at once)
  for (const o of [crow, train, miniG, parked]) o.userData.floats = true; // (the crow flies; the train and truck ride just over their rails and road)
  g.add(crow, train, miniG, parked);
  const ride = (obj, curve, u, lift = 0) => {
    const p = curve.getPoint(clamp01(u)), tg = curve.getTangent(clamp01(u));
    obj.position.copy(p);
    obj.position.y += lift;
    obj.rotation.set(0, Math.atan2(-tg.z, tg.x), Math.atan2(tg.y, Math.hypot(tg.x, tg.z)));
  };
  const trainCurve1 = clearCurve(RAIL1, 0.02, 200), trainCurve2 = clearCurve(RAIL2, 0.02, 80), truckCurve = clearCurve(ROAD3, 0.018, 80);
  ride(parked, trainCurve2, 0.86, 0.03);
  const puff = smoke({ at: (b) => { const u = b < T1[1] ? (b - T1[0]) / (T1[1] - T1[0]) : (b - T2[0]) / (T2[1] - T2[0]); const c = b < T1[1] ? trainCurve1 : trainCurve2; const p = c.getPoint(clamp01(u)); return [p.x, p.y + 0.1, p.z]; }, rate: 12, life: 1.2, rise: 0.12, drift: [0.03, 0.02], size: [0.03, 0.16], color: ['#fff4ee', '#d9d0e0'], opacity: 0.5, from: T1[0], to: T2[1], seed: 5 });
  g.add(puff.g);
  const stars = glint([{ at: pt(...VERNAL, 0.12).toArray(), size: 0.35, t0: T3[1] - 0.05 }, { at: [kx, H(kx, kz) + 0.12, kz + 0.02], size: 0.3, t0: W.c54 }, { at: () => B125.userData.top.toArray(), size: 0.3, t0: W.miles }]);
  g.add(stars.g);
  const reveal = (t) => t >= CUT.crow;
  timed.push((t) => {
    const on = reveal(t);
    parked.visible = !on;
    crowT.visible = hl1.visible = hl2.visible = hl3.visible = on;
    crate54.visible = wreckG.visible = on;
    if (on) {
      revealTube(crowT, (t - CROW0) / (CROW1 - CROW0));
      const k1 = (t - T1[0]) / (T1[1] - T1[0]), k2 = (t - T2[0]) / (T2[1] - T2[0]), k3 = (t - T3[0]) / (T3[1] - T3[0]);
      revealTube(hl1, k1); revealTube(hl2, k2); revealTube(hl3, k3);
      // (the train waits at Salt Lake City, then runs; the truck waits at Watson, then drives to Vernal)
      train.visible = true;
      if (t < T2[0]) ride(train, trainCurve1, smooth(clamp01(k1)) * 0.98 + 0.01, 0.03); else ride(train, trainCurve2, clamp01(k2) * 0.97 + 0.01, 0.03);
      miniG.visible = true;
      ride(miniG, truckCurve, smooth(clamp01(k3)) * 0.96 + 0.02);
      mini.userData.roll(Math.max(0, t - T3[0]) * 0.5);
      crow.visible = t > CROW0 - 0.6 && t < CROW1 + 0.8;
      if (crow.visible) { ride(crow, crowLine, (t - CROW0) / (CROW1 - CROW0), 0.05); crow.userData.flap(t); }
    } else train.visible = miniG.visible = crow.visible = false;
    B125.userData.raise(on ? back(clamp01((t - R125) / 0.3)) : 0);
    B400.userData.raise(on ? back(clamp01((t - R400) / 0.3)) : 0);
    B75.userData.raise(on ? back(clamp01((t - R75) / 0.3)) : 0);
    puff.update(t); stars.update(t); wreckSmoke.update(t);
  });
  // the lamp over the table
  const lampL = new THREE.PointLight('#ffd2a0', 3.5, 12, 1.6);
  lampL.position.set(0.4, 4.2, 0.6);
  g.add(lampL);
  for (const x of [-1.6, 1.6]) { const p = F.pendant({ drop: 1.2, r: 0.26, lit: true }); p.position.set(x, 4.6, -0.4); p.userData.floats = true; g.add(p); } // (hung from the ceiling)

  const S = pt(...SLC), V = pt(...VERNAL), Wt = pt(...WATSON), Mk = pt(...MACK);
  const b125 = pt(-110.71, 40.55, 0.32), b400 = pt(-109.12, 39.55, 0.32), b75 = pt(-109.27, 40.13, 0.34);
  b75.x -= 0.22;
  const co = pt(-108.62, 39.75, 0.3);
  const shots = [
    // FAR FROM ANY RAILROAD: from the west onto the VERNAL board ("Vernal, Utah"), then south over the basin to the END
    // OF TRACK board at Watson ("railroad")
    { name: 'map: Vernal, Utah, was far from any railroad', from: CUT.map, to: CUT.office2, in: 'dissolve', mood: MAP_ROOM, shadow: 6, hazeD: 0.004,
      T: [CUT.map, W.utah + 0.1, W.railroad + 0.1, CUT.office2],
      pos: [[-1.5, 3.2, -1.2], [V.x - 1.35, V.y + 1.35, V.z + 0.1], [Wt.x - 1.45, Wt.y + 1.35, Wt.z + 0.6], [Wt.x - 1.42, Wt.y + 1.33, Wt.z + 0.58]],
      look: [[V.x, V.y + 0.1, V.z], [V.x, V.y + 0.2, V.z - 0.16], [Wt.x + 0.05, Wt.y + 0.12, Wt.z + 0.18], [Wt.x + 0.05, Wt.y + 0.12, Wt.z + 0.18]],
      fov: [46, 42, 42, 42], focus: [3.4, 1.95, 2.05, 2.0], K: [50, 80, 80, 80], band: 0.06, pace: 'push', drift: 0.04 },
    // AS THE CROW FLIES: the PARCEL POST card ("priced"), up after the toy crow on its straight line ("crow flies"),
    // onto the 125 MILES board as it rises ("125 miles")
    { name: 'map: parcel post was priced as the crow flies, 125 miles', from: CUT.crow, to: CUT.long, in: 'flash', mood: MAP_ROOM, shadow: 6, hazeD: 0.004,
      T: [CUT.crow, W.priced + 0.1, W.flies + 0.15, W.miles, CUT.long],
      pos: [[cx - 1.5, H(cx, cz) + 0.75, cz + 0.15], [cx - 1.15, H(cx, cz) + 0.6, cz + 0.08], [S.x - 0.6, S.y + 1.6, S.z + 1.0], [b125.x - 1.45, b125.y + 0.5, b125.z + 0.55], [b125.x - 1.4, b125.y + 0.48, b125.z + 0.52]],
      look: [[cx, H(cx, cz) + 0.22, cz], [cx, H(cx, cz) + 0.18, cz], [S.x + 1.2, S.y + 0.6, S.z + 0.15], [b125.x, b125.y, b125.z], [b125.x, b125.y, b125.z]],
      fov: [42, 40, 46, 40, 40], focus: [1.55, 1.2, 2.2, 1.6, 1.55], K: [80, 100, 50, 90, 90], band: 0.06, pace: 'push', drift: 0.04 },
    // THE LONG WAY: back over Salt Lake City as the train sets off south ("long way"), across to the COLORADO board as
    // it crosses the line ("Colorado"), onto the NEARLY 400 MILES board ("400 miles")
    { name: 'map: but the bricks went the long way through Colorado, nearly 400 miles', from: CUT.long, to: CUT.postage, in: 'fly', w: 0.45, mood: MAP_ROOM, shadow: 6, hazeD: 0.004,
      T: [CUT.long, W.colorado + 0.3, W.miles2 + 0.1, CUT.postage], // (it follows the train from Salt Lake City on 'the long way' and lands on Colorado)
      pos: [[S.x - 0.9, S.y + 2.1, S.z + 1.9], [co.x - 2.1, co.y + 1.2, co.z + 1.5], [b400.x - 1.5, b400.y + 0.55, b400.z + 0.65], [b400.x - 1.45, b400.y + 0.54, b400.z + 0.62]],
      look: [[S.x + 0.35, S.y, S.z + 0.6], [co.x - 0.2, co.y - 0.1, co.z + 0.2], [b400.x, b400.y, b400.z], [b400.x, b400.y, b400.z]],
      fov: [46, 44, 40, 40], focus: [2.6, 2.7, 1.7, 1.65], K: [40, 40, 80, 80], band: 0.06, pace: 'push', drift: 0.04 },
    // 54 AND 75: on the toy crate at Watson with its 54-cent stamp ("54 cents ... a crate"), then after the toy truck
    // up the last road past the burnt-out wreck to the 75 CENTS board ("75")
    { name: 'map: postage was 54 cents a crate; just the last truck ride cost the mail 75', from: CUT.postage, to: CUT.payoff, in: 'fly', w: 0.45, mood: MAP_ROOM, shadow: 6, hazeD: 0.004,
      T: [CUT.postage, W.c54 + 0.1, W.crate3, W.ride + 0.1, W.c75 + 0.12, CUT.payoff],
      pos: [[kx - 1.25, H(kx, kz) + 0.7, kz + 0.35], [kx - 0.78, H(kx, kz) + 0.38, kz + 0.1], [kx - 0.76, H(kx, kz) + 0.37, kz + 0.09], [Wt.x - 1.3, Wt.y + 0.95, Wt.z - 0.05], [b75.x - 1.45, b75.y + 0.45, b75.z + 0.25], [b75.x - 1.42, b75.y + 0.44, b75.z + 0.22]],
      look: [[kx, H(kx, kz) + 0.06, kz + 0.02], [kx, H(kx, kz) + 0.05, kz + 0.02], [kx, H(kx, kz) + 0.05, kz + 0.02], [wreckP.x, wreckP.y + 0.05, wreckP.z + 0.1], [b75.x + 0.1, b75.y - 0.08, b75.z], [b75.x + 0.1, b75.y - 0.08, b75.z]],
      fov: [42, 38, 38, 44, 40, 40], focus: [1.3, 0.8, 0.8, 1.6, 1.5, 1.45], K: [80, 120, 120, 70, 90, 90], band: 0.06, pace: 'push', drift: 0.04 },
  ];
  return {
    g, shots,
    update(t) { for (const f of timed) f(t); },
  };
}
