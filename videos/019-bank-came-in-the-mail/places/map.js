// 019 place: the MAP. The mechanism reveal: a glossy relief model of eastern Utah and western Colorado on a big table
// in a dark room. ONE flight (CUT.s8):
//   "priced by distance as the crow flies"   a glowing straight line from Salt Lake City to Vernal, a toy crow along it
//   "the long way round through Colorado"     a toy mail train runs the real route: south-east by the Denver & Rio
//                                             Grande to Mack, Colorado, then north on the Uintah Railway to Watson
//   "and a truck"                             a toy mail truck takes the last stretch, Watson to Vernal, over the hills
//   "75 cents ... 54"                         pills over the truck's road
// The route is drawn from the USPS Historian's description (via Mack, Colorado, to Watson, then 54 miles by truck);
// the bends are schematic. Local space: the table top at y = TT, x = east, z = south, lon/lat mapped by P().
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { smoke, glint } from '@kit/toy/fx.js';
import { xrayMat } from '@kit/toy/labels.js';
import * as F from '@kit/toy/furniture.js';
import { makeMailTruck, PRESSED, POSTAL, HEAVY, clamp01, smooth } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const MAP_MOOD = {
  sunDir: dir(-28, 50), sun: '#fff0dc', sunI: 2.5,
  top: '#1c2444', hor: '#4a5a8a', gnd: '#14182c', glow: 0.4, disc: 0, envI: 1.2,
  haze: '#1a2038', hazeD: 0.01, charTint: '#fff4e4', charShadow: [0.64, 0.64, 0.8],
  bloom: 0.7, exposure: 1.0, sat: 1.12,
};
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
  const lowC = new THREE.Color('#d8b88a'), sage = new THREE.Color('#b4ad7c'), green = new THREE.Color('#6f9a4e'), rock = new THREE.Color('#a49cae'), snow = new THREE.Color('#f4f4f8');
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
const reveal = (m, k) => { m.geometry.setDrawRange(0, Math.floor(clamp01(k) * m.userData.seg) * 8 * 6); m.visible = k > 0.001; };
// rails: two thin steel lines and sleepers along a curve
function railway(curve, n = 220) {
  const g = new THREE.Group(), side = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.006, 0.05), matte('#5a4030', 0.9), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  const railL = [], railR = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = curve.getPoint(u), tg = curve.getTangent(u);
    side.crossVectors(up, tg).normalize();
    railL.push(p.clone().addScaledVector(side, 0.014)); railR.push(p.clone().addScaledVector(side, -0.014));
    if (i < n) { q.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tg); sleepers.setMatrixAt(i, m.compose(p, q, new THREE.Vector3(1, 1, 1))); }
  }
  g.add(sleepers);
  for (const pts of [railL, railR]) g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, 0.004, 4), steel(0.3), { cast: false }));
  return g;
}
function town(lon, lat, n, seed, { red = false, spire = false } = {}) {
  const g = new THREE.Group(), r = rng(seed), [x, z] = P(lon, lat);
  const cols = ['#efe6d2', '#d9cdb0', '#c9b58e', '#e6dcc4'];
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

export function buildMap() {
  const g = new THREE.Group(), timed = [];
  // the room: dark floor and panelled walls far round, the table in a pool of light
  g.add(M(new THREE.PlaneGeometry(40, 40), mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#2a2026'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(200,170,140,0.12)'; c.lineWidth = 2; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }, { repeat: [20, 20] }), 0.4), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(40, 8), matte('#2a2228', 0.8), { at: [0, 4, -7] }), M(new THREE.PlaneGeometry(40, 8), matte('#2a2228', 0.8), { at: [-9, 4, 0], rot: [0, Math.PI / 2, 0] }));
  const wd = F.wood('#6a3c24', 61);
  g.add(M(rbox(MAPW + 0.3, 0.12, MAPD + 0.3, 0.03), wd, { at: [0, TT - 0.04, 0] }));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    g.add(M(rbox(0.14, TT - 0.1, 0.14, 0.02), wd, { at: [sx * (MAPW / 2 - 0.1), (TT - 0.1) / 2, sz * (MAPD / 2 - 0.1)] }));
    g.add(M(rbox(0.2, 0.14, 0.2, 0.02), brass(0.2), { at: [sx * (MAPW / 2 + 0.08), TT - 0.02, sz * (MAPD / 2 + 0.08)] }));
  }
  for (const s of [-1, 1]) { g.add(M(rbox(MAPW + 0.3, 0.05, 0.05, 0.01), brass(0.22), { at: [0, TT + 0.04, s * (MAPD / 2 + 0.12)] })); g.add(M(rbox(0.05, 0.05, MAPD + 0.3, 0.01), brass(0.22), { at: [s * (MAPW / 2 + 0.12), TT + 0.04, 0] })); }
  g.add(terrain());
  // the Great Salt Lake and Utah Lake, the Green River
  const lake = (lon, lat, rx, rz) => { const [x, z] = P(lon, lat); g.add(M(new THREE.CircleGeometry(1, 40), paint('#4f86a8', { roughness: 0.05 }), { at: [x, TT + 0.035, z], rot: [-Math.PI / 2, 0, 0], scale: [rx, rz, 1], cast: false })); };
  lake(-112.35, 41.05, 0.55, 0.45); lake(-111.78, 40.22, 0.1, 0.13);
  const river = clearCurve([[-109.4, 40.95], [-109.45, 40.55], [-109.55, 40.2], [-109.85, 39.95], [-110.0, 39.5], [-110.1, 39.2], [-110.16, 38.99], [-110.1, 38.7]], 0.004);
  g.add(tube(river, 0.012, paint('#4f86a8', { roughness: 0.05 }), 160));
  // the state lines (white dashes) and the state names
  const dash = matte('#f4efe2', 0.6);
  const line = (a, b, n) => { for (let i = 0; i < n; i += 2) { const p0 = new THREE.Vector3().lerpVectors(a, b, i / n), p1 = new THREE.Vector3().lerpVectors(a, b, (i + 1) / n); p0.y = H(p0.x, p0.z) + 0.012; p1.y = H(p1.x, p1.z) + 0.012; g.add(M(new THREE.TubeGeometry(new THREE.LineCurve3(p0, p1), 1, 0.008, 5), dash, { cast: false })); } };
  line(pt(-109.05, 38.6), pt(-109.05, 41.0), 60);
  line(pt(-111.05, 41.0), pt(-108.3, 41.0), 50);
  line(pt(-111.05, 41.0), pt(-111.05, 41.25), 6);
  g.add(nameBoard('UTAH', -110.9, 39.15, { w: 0.6, h: 0.18, color: '#2f4a3a', fg: '#f4ecd8', post: 0.26 }));
  g.add(nameBoard('COLORADO', -108.62, 39.75, { w: 0.72, h: 0.17, color: '#7a2f2b', fg: '#f4ecd8', post: 0.26 }));
  // towns and their boards
  g.add(town(...SLC, 16, 3, { spire: true }), town(...VERNAL, 7, 5, { red: true }), town(...MACK, 3, 7), town(...WATSON, 3, 9), town(-110.81, 39.6, 4, 11), town(-110.16, 38.99, 3, 13), town(-111.66, 40.23, 5, 15));
  g.add(nameBoard('SALT LAKE CITY', ...SLC, { w: 0.86, dz: 0.16, dx: 0.05 }), nameBoard('VERNAL', ...VERNAL, { w: 0.5, dz: -0.16 }), nameBoard('MACK, COLO.', ...MACK, { w: 0.62, dz: 0.15 }), nameBoard('WATSON', ...WATSON, { w: 0.5, dx: -0.36, dz: 0.04 }));
  // the routes: rails all the way to Watson, the dirt road on to Vernal
  const rail1 = curveOf(RAIL1, 0.02), rail2 = curveOf(RAIL2, 0.02), road3 = clearCurve(ROAD3, 0.012, 60);
  for (const c of [rail1, rail2]) { const pts = c.getPoints(200).map((p) => { p.y = H(p.x, p.z) + 0.016; return p; }); g.add(railway(new THREE.CatmullRomCurve3(pts), 240)); }
  g.add(tube(road3, 0.014, matte('#c9a67a', 0.9), 80));
  // the glowing highlights, drawn on as the narration names each
  const crowLine = (() => { const a = pt(...SLC, 0.06), b = pt(...VERNAL, 0.06), pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, p = new THREE.Vector3().lerpVectors(a, b, u); p.y = Math.max(p.y, H(p.x, p.z) + 0.07) + 0.75 * Math.sin(Math.PI * u); pts.push(p); } return new THREE.CatmullRomCurve3(pts); })();
  const crowT = tube(crowLine, 0.016, glow('#59d8ff', 3.2), 120);
  const hl1 = tube(clearCurve(RAIL1, 0.035, 200), 0.016, glow('#ffb347', 3), 200);
  const hl2 = tube(clearCurve(RAIL2, 0.035, 80), 0.016, glow('#ffd27a', 3), 80);
  const hl3 = tube(clearCurve(ROAD3, 0.035, 80), 0.02, glow('#ff5a4a', 3.4), 80);
  g.add(crowT, hl1, hl2, hl3);
  // the toy crow, the toy train, the toy truck
  const CROW0 = W.crow - 0.35, CROW1 = W.flies + 0.55;
  const T1 = [W.mail3, W.colorado + 0.3], T2 = [W.colorado + 0.3, W.railways + 0.35], T3 = [W.truck2 - 0.2, W.postOffice + 0.2];
  const crow = toyCrow(), train = toyTrain(), mini = makeMailTruck({ seed: 4 });
  mini.scale.setScalar(0.065);
  const miniG = new THREE.Group();
  miniG.add(mini);
  g.add(crow, train, miniG);
  const ride = (obj, curve, u, lift = 0) => {
    const p = curve.getPoint(clamp01(u)), tg = curve.getTangent(clamp01(u));
    obj.position.copy(p);
    obj.position.y += lift;
    obj.rotation.set(0, Math.atan2(-tg.z, tg.x), Math.atan2(tg.y, Math.hypot(tg.x, tg.z)));
  };
  const trainCurve1 = clearCurve(RAIL1, 0.02, 200), trainCurve2 = clearCurve(RAIL2, 0.02, 80), truckCurve = clearCurve(ROAD3, 0.018, 80);
  const puff = smoke({ at: (b) => { const u = b < T1[1] ? (b - T1[0]) / (T1[1] - T1[0]) : (b - T2[0]) / (T2[1] - T2[0]); const c = b < T1[1] ? trainCurve1 : trainCurve2; const p = c.getPoint(clamp01(u)); return [p.x, p.y + 0.1, p.z]; }, rate: 12, life: 1.2, rise: 0.12, drift: [0.03, 0.02], size: [0.03, 0.16], color: ['#e8e4ec', '#b9b3bf'], opacity: 0.5, from: T1[0], to: T2[1], seed: 5 });
  g.add(puff.g);
  const stars = glint([{ at: pt(...VERNAL, 0.12).toArray(), size: 0.35, t0: T3[1] - 0.05 }, { at: pt(...SLC, 0.15).toArray(), size: 0.35, t0: W.sender }]);
  g.add(stars.g);
  timed.push((t) => {
    reveal(crowT, (t - CROW0) / (CROW1 - CROW0));
    const k1 = (t - T1[0]) / (T1[1] - T1[0]), k2 = (t - T2[0]) / (T2[1] - T2[0]), k3 = (t - T3[0]) / (T3[1] - T3[0]);
    reveal(hl1, k1); reveal(hl2, k2); reveal(hl3, k3);
    crow.visible = t > CROW0 - 0.2 && t < CROW1 + 0.6;
    if (crow.visible) { ride(crow, crowLine, (t - CROW0) / (CROW1 - CROW0), 0.05); crow.userData.flap(t); }
    train.visible = t >= T1[0] - 0.3 && t < T2[1] + 0.8;
    if (train.visible) { if (t < T2[0]) ride(train, trainCurve1, smooth(clamp01(k1)) * 0.98 + 0.01, 0.03); else ride(train, trainCurve2, clamp01(k2) * 0.97 + 0.01, 0.03); }
    miniG.visible = t >= T3[0] - 0.4;
    if (miniG.visible) { ride(miniG, truckCurve, smooth(clamp01(k3)) * 0.96 + 0.02); mini.userData.roll(t * 0.5); }
    puff.update(t); stars.update(t);
  });
  // a lamp over the table
  const lampL = new THREE.PointLight('#ffe2b8', 3.5, 12, 1.6);
  lampL.position.set(0.4, 4.2, 0.6);
  g.add(lampL);

  const V = pt(...VERNAL), S = pt(...SLC), Mk = pt(...MACK), Wt = pt(...WATSON);
  const mid3 = truckCurve.getPoint(0.5);
  const shots = [
    { name: 'map: as the crow flies, then the long way round, and the last stretch by truck', from: CUT.s8, to: CUT.s9, in: 'flash', mood: MAP_MOOD, shadow: 5, hazeD: 0.008,
      T: [CUT.s8, W.parcel2, W.crow, W.flies + 0.45, W.long + 0.3, W.colorado + 0.2, W.railways + 0.2, W.last, W.seventyFive, W.fiftyPound, CUT.s9],
      // the table seen from the west, over SLC: the crow line, the rails and the truck road run away along the lens, so one slow push lands on Vernal
      pos: [[-7.6, 5.9, -0.1], [-6.01, 5.39, -0.12], [-5.42, 5.14, -0.13], [-4.83, 4.89, -0.15], [-4.15, 4.59, -0.17], [-3.56, 4.34, -0.19], [-2.97, 4.09, -0.21], [-2.58, 3.92, -0.22], [-2.09, 3.71, -0.24], [-1.8, 3.58, -0.24], [-1.6, 3.5, -0.25]],
      look: [[-0.2, 0.9, 0.0], [-0.06, 0.91, -0.03], [0.11, 0.91, -0.08], [0.28, 0.92, -0.12], [0.47, 0.92, -0.17], [0.64, 0.93, -0.21], [0.81, 0.94, -0.25], [0.92, 0.94, -0.28], [1.06, 0.94, -0.32], [1.14, 0.95, -0.34], [1.2, 0.95, -0.35]],
      fov: [54, 54, 53, 52, 51, 49, 47, 44, 41, 40, 40], focus: [7.9, 7.4, 7.0, 6.5, 5.9, 5.4, 4.9, 4.6, 4.2, 3.9, 3.8], K: 55, pace: 'push', band: 0.12 },
  ];
  const labels = [
    ['PRICED BY DISTANCE', { at: () => crowLine.getPoint(0.3).add(new THREE.Vector3(0, 0.35, 0)).toArray(), from: W.priced, to: W.crow - 0.05, size: 0.048 }],
    ['ABOUT 125 MILES', { at: () => crowLine.getPoint(0.5).add(new THREE.Vector3(0, 0.32, 0)).toArray(), from: W.flies, to: W.long - 0.1, size: 0.052, rim: '#59d8ff' }],
    ['NEARLY 400 MILES', { at: pt(-110.6, 39.35, 0.6).toArray(), from: W.long, to: W.truck2 - 0.1, size: 0.052, rim: '#ffb347' }],
    ['POST OFFICE PAID 75¢', { at: [1.25, 1.45, -0.6], from: W.seventyFive, to: CUT.s9 - 0.05, size: 0.05, rim: '#ff6b5a', icon: 'x' }],
    ['SENDER PAID 54¢', { at: [0.5, 1.05, 0.1], from: W.fiftyFour - 0.05, to: CUT.s9 - 0.05, size: 0.05, rim: '#49d67c' }],
  ];
  return {
    g, shots, labels,
    update(t) { for (const f of timed) f(t); },
  };
}
