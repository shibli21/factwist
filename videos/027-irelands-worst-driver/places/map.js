// 027 place: the MAP. A glossy toy model of Ireland in a toy sea, with towns, roads, forests, hills, lighthouses and
// ferries. Two flights:
//   flight 2 (CUT.s2)  "by 2007, Ireland's Garda records held a puzzle": down onto a stack of record cards by a toy
//                      police station; a glossy question mark rises out of it
//   flight 5 (CUT.s5)  "every new address made it look like the same person had moved again": red pins pop up at
//                      town after town, each tagged PRAWO JAZDY, and one toy car hops from pin to pin
// Local space: the island lies on y = 0 with north toward -z and east toward +x; 1 degree of latitude = S metres.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { back, ease } from '@kit/actor';
import { groundFromMeshes } from '@kit/actor/ground.js';
import { islandShape, geo, TOWNS, once } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const S = 4, TOP = 0.42; // scale, height of the island's top
const SUN = sunAt(MOOD.GOLDEN, 25, 34);
const P = (name) => { const t = TOWNS.find((x) => x[0] === name); const [x, y] = geo(t[1], t[2]); return [x * S, TOP, -y * S]; };
// the pins, in the order they pop up, and when
const ROUTE = ['Cork', 'Galway', 'Sligo', 'Limerick', 'Dublin', 'Tralee', 'Kilkenny', 'Dundalk', 'Athlone'];
const PIN_T = ROUTE.map((_, i) => W.every - 0.15 + i * ((W.moved + 0.2 - W.every) / (ROUTE.length - 1)));
const Q_T = W.records + 0.1; // the question mark rises out of the records

export function buildMap() {
  const g = new THREE.Group(), timed = [];
  const r = rng(17);

  // ---- the sea: glossy teal with ripple lines ----
  const seaTex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#2f7f9a'; c.fillRect(0, 0, w, h);
    const rr = rng(3);
    c.strokeStyle = 'rgba(190,235,240,0.22)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const x = rr() * w, y = rr() * h, l = 20 + rr() * 50; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 6, x + l, y); c.stroke(); }
  }, { repeat: [14, 14] });
  g.add(M(new THREE.PlaneGeometry(160, 160), new THREE.MeshPhysicalMaterial({ map: seaTex, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.3 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));

  // ---- the island: a sand rim, then the green land on top ----
  const shape = islandShape(S);
  const sand = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.28, bevelSegments: 3, curveSegments: 4 });
  sand.rotateX(-Math.PI / 2);
  g.add(M(sand, paint('#e8d4a2', { roughness: 0.5, clearcoat: 0.3 }), { at: [0, 0.0, 0] }));
  const land = new THREE.ExtrudeGeometry(shape, { depth: TOP - 0.12, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3, curveSegments: 4 });
  land.rotateX(-Math.PI / 2);
  g.add(M(land, paint('#6fa24a', { roughness: 0.32, clearcoat: 0.8 }), { at: [0, 0.04, 0] }));
  // hills and mountains (west and south-west higher), forests, fields
  const inIsland = (() => { const pts = shape.getPoints(); return (x, z) => { let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const xi = pts[i].x, yi = -pts[i].y, xj = pts[j].x, yj = -pts[j].y; if ((yi > z) !== (yj > z) && x < ((xj - xi) * (z - yi)) / (yj - yi) + xi) inside = !inside; } return inside; }; })();
  const HILLS = [[-9.6, 51.95, 1.2], [-9.9, 52.15, 1.0], [-9.6, 53.55, 1.1], [-9.7, 53.75, 0.9], [-8.1, 54.8, 1.0], [-7.9, 54.95, 0.8], [-6.35, 53.1, 0.9], [-7.9, 52.3, 0.8], [-6.0, 54.2, 0.7], [-8.6, 52.25, 0.7]];
  const hillMat = paint('#5f8f42', { roughness: 0.38, clearcoat: 0.6 }), peakMat = paint('#8f9a78', { roughness: 0.4, clearcoat: 0.4 });
  const hillMeshes = [];
  for (const [lo, la, s] of HILLS) {
    const [x, y] = geo(lo, la);
    g.add(hillMeshes[hillMeshes.push(M(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), hillMat, { at: [x * S, TOP - 0.02, -y * S], scale: [s * 1.3, s * 0.55, s * 1.0] })) - 1]);
    g.add(M(new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), peakMat, { at: [x * S, TOP + s * 0.38, -y * S], scale: [s * 0.45, s * 0.25, s * 0.38] }));
  }
  // forest clumps: instanced cones
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(0.12, 0.38, 7), paint('#2f6a3a', { roughness: 0.45, clearcoat: 0.5 }), 900);
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3();
  let nT = 0;
  for (let k = 0; k < 40 && nT < 900; k++) {
    const cx = (r() - 0.5) * 12, cz = (r() - 0.5) * 16;
    if (!inIsland(cx, cz)) continue;
    for (let i = 0; i < 22 && nT < 900; i++) {
      const x = cx + (r() - 0.5) * 1.6, z = cz + (r() - 0.5) * 1.6;
      if (!inIsland(x, z)) continue;
      const s = 0.7 + r() * 0.6;
      mm.compose(pv.set(x, TOP + 0.17 * s, z), q, sc.set(s, s, s));
      trees.setMatrixAt(nT++, mm);
    }
  }
  trees.count = nT;
  trees.castShadow = true;
  g.add(trees);
  // fields: flat patches in two greens and a yellow
  const fieldCols = ['#82b454', '#5c9440', '#d8c35a', '#9cc260'];
  for (let i = 0; i < 70; i++) {
    const x = (r() - 0.5) * 11, z = (r() - 0.5) * 15;
    if (!inIsland(x, z)) continue;
    g.add(M(new THREE.PlaneGeometry(0.5 + r() * 0.6, 0.4 + r() * 0.5), matte(fieldCols[i % 4], 0.8), { rot: [-Math.PI / 2, 0, r() * 3], at: [x, TOP + 0.005, z], cast: false }));
  }

  // ---- towns: little clusters of coloured houses, a bigger one for Dublin ----
  const house = (c, s) => G(M(rbox(0.16 * s, 0.14 * s, 0.14 * s, 0.015), paint(c, { roughness: 0.35 }), { at: [0, 0.07 * s, 0] }), M(new THREE.ConeGeometry(0.13 * s, 0.09 * s, 4), paint('#4a4e5c', { roughness: 0.4 }), { at: [0, 0.18 * s, 0], rot: [0, Math.PI / 4, 0] }));
  const HC = ['#d9443a', '#f2c12e', '#3f7fbf', '#e9e0cc', '#e2862c', '#c44a8a', '#2f8a5c'];
  for (const [name] of TOWNS) {
    const [x, , z] = P(name), n = name === 'Dublin' ? 16 : 6;
    for (let i = 0; i < n; i++) { const a = r() * 6.28, d = 0.12 + r() * (name === 'Dublin' ? 0.6 : 0.3); g.add(at(house(HC[i % HC.length], 1 + r() * 0.5), x + Math.cos(a) * d, TOP, z + Math.sin(a) * d, r() * 3)); }
  }
  // roads between towns: grey ribbons a little above the land
  const ROADS = [['Dublin', 'Navan', 'Athlone', 'Galway'], ['Dublin', 'Kilkenny', 'Cork'], ['Dublin', 'Waterford'], ['Dublin', 'Dundalk'], ['Athlone', 'Sligo'], ['Cork', 'Limerick', 'Ennis', 'Galway'], ['Limerick', 'Tralee'], ['Cork', 'Waterford']];
  // (they follow the land over the hills: through them they were hidden, spatialcheck 2026-11-27)
  const roadPts = [];
  const roadMat = matte('#8a8690', 0.6), landAt = groundFromMeshes(hillMeshes, { defaultY: TOP });
  for (const rd of ROADS) for (let i = 0; i < rd.length - 1; i++) {
    const a = P(rd[i]), b = P(rd[i + 1]), mx = (a[0] + b[0]) / 2 + (r() - 0.5) * 0.4, mz = (a[2] + b[2]) / 2 + (r() - 0.5) * 0.4;
    const pts = [];
    for (let k = 0; k <= 12; k++) { const u = k / 12, x = (1 - u) ** 2 * a[0] + 2 * u * (1 - u) * mx + u * u * b[0], z = (1 - u) ** 2 * a[2] + 2 * u * (1 - u) * mz + u * u * b[2]; pts.push([x, Math.max(TOP, landAt(x, z)) + 0.02, z]); }
    g.add(M(pipe(pts, 0.03, 6, 48), roadMat, { cast: false }));
    roadPts.push(...pts);
  }
  // no tree stands on a road (spatialcheck found one): drop the trees within 12 cm of any road point
  {
    const keep = [], m4 = new THREE.Matrix4(), p3 = new THREE.Vector3();
    for (let i = 0; i < trees.count; i++) { trees.getMatrixAt(i, m4); p3.setFromMatrixPosition(m4); if (!roadPts.some((q) => Math.hypot(q[0] - p3.x, q[2] - p3.z) < 0.12)) keep.push(m4.clone()); }
    keep.forEach((k, i) => trees.setMatrixAt(i, k));
    trees.count = keep.length;
    trees.instanceMatrix.needsUpdate = true;
  }
  // lighthouses on the coast, ferries and buoys in the sea
  const lighthouse = () => G(M(lathe([[0, 0], [0.12, 0], [0.09, 0.6], [0.1, 0.62], [0, 0.62]], 16), paint('#f4efe2')), M(cyl(0.095, 0.08, 16), paint('#d2322a'), { at: [0, 0.3, 0] }), M(cyl(0.08, 0.1, 12), glow('#fff2c2', 2.4), { at: [0, 0.67, 0] }), M(new THREE.ConeGeometry(0.1, 0.1, 12), paint('#d2322a'), { at: [0, 0.77, 0] }));
  for (const [lo, la] of [[-10.45, 52.1], [-6.0, 53.35], [-9.55, 51.4], [-7.35, 55.42], [-6.3, 52.15]]) { const [x, y] = geo(lo, la); g.add(at(lighthouse(), x * S, 0.2, -y * S)); }
  const ferry = (c) => G(M(rbox(1.2, 0.22, 0.36, 0.06), paint(c), { at: [0, 0.11, 0] }), M(rbox(0.6, 0.2, 0.3, 0.04), paint('#f4efe2'), { at: [-0.1, 0.32, 0] }), M(cyl(0.05, 0.22, 10), paint('#1c1a20'), { at: [0.1, 0.5, 0] }));
  const ferries = [ferry('#1f3a6e'), ferry('#c44140'), ferry('#2f8a5c')];
  ferries.forEach((f, i) => { f.userData.floats = true; g.add(f); }); // (afloat: they bob on the sea)
  const buoy = () => G(M(new THREE.SphereGeometry(0.1, 12, 8), paint('#f2c12e'), { at: [0, 0.06, 0] }), M(cyl(0.012, 0.2, 6), steel(0.3), { at: [0, 0.2, 0] }));
  for (const [x, z] of [[5.5, 2.0], [-6.5, 4.0], [6.2, -6.0], [-3.5, 9.0], [3.2, 8.0]]) g.add(at(buoy(), x, 0, z));
  // cotton clouds on brass rods over the model (the far layer)
  const cloud = (s) => { const c = G(); const rr = rng(Math.round(s * 10)); for (let i = 0; i < 6; i++) c.add(M(new THREE.SphereGeometry(0.5 + rr() * 0.4, 16, 12), paint('#f6f2ee', { roughness: 0.5, clearcoat: 0.3 }), { at: [(i - 2.5) * 0.55, rr() * 0.3, (rr() - 0.5) * 0.4], cast: false })); c.scale.setScalar(s); return c; };
  for (const [x, y, z, s] of [[-12, 7, -14, 1.6], [10, 8, -18, 2.0], [-16, 6, -2, 1.3], [14, 7, -4, 1.4], [0, 9, -26, 2.4]]) { g.add(at(cloud(s), x, y, z)); g.add(M(cyl(0.03, y, 8), brass(0.3), { at: [x, y / 2, z], cast: false })); }
  // a brass plaque in the sea: IRELAND
  const plaque = G(M(rbox(2.4, 0.7, 0.12, 0.04), paint('#1f3a6e', { roughness: 0.3 }), { at: [0, 0.55, 0] }), M(new THREE.PlaneGeometry(2.2, 0.55), mapped(signTex(['IRELAND'], { w: 1024, h: 256, bg: '#1f3a6e', fg: '#f6d27a', border: '#f6d27a' }), 0.4), { at: [0, 0.55, 0.065], cast: false }), M(cyl(0.05, 0.3, 10), brass(0.25), { at: [-0.8, 0.12, 0] }), M(cyl(0.05, 0.3, 10), brass(0.25), { at: [0.8, 0.12, 0] }));
  const [plx, ply] = geo(-8.3, 51.0);
  g.add(at(plaque, plx * S, 0, -ply * S, -0.15));

  // ---- flight 2: the records by the toy police station in Dublin, the question mark ----
  const D = P('Dublin');
  const REC = [D[0] - 0.9, TOP, D[2] + 0.5];
  const station = G(M(rbox(0.7, 0.4, 0.5, 0.03), paint('#e9e0cc', { roughness: 0.35 }), { at: [0, 0.2, 0] }), M(rbox(0.76, 0.06, 0.56, 0.02), paint('#24304f'), { at: [0, 0.43, 0] }), M(rbox(0.2, 0.26, 0.02, 0.01), paint('#24304f'), { at: [0, 0.13, 0.26] }), M(new THREE.SphereGeometry(0.05, 12, 8), glow('#6aa8ff', 3), { at: [0, 0.34, 0.29] }), M(cyl(0.012, 0.06, 6), steel(0.3), { at: [0, 0.3, 0.27] }));
  for (let i = 0; i < 3; i++) station.add(M(new THREE.PlaneGeometry(0.1, 0.12), paint('#33465e', { roughness: 0.05 }), { at: [-0.25 + i * 0.25 + (i === 1 ? 0.0 : 0), 0.28, 0.252], cast: false }));
  g.add(at(station, D[0] - 0.2, TOP, D[2] - 0.1, 0.2));
  // a tall stack of index cards: the records
  const cards = G();
  const cardCols = ['#f4efe2', '#efe2c6', '#f6e7b4', '#e9e3d4'];
  for (let i = 0; i < 26; i++) cards.add(M(rbox(0.5, 0.018, 0.32, 0.004, 1), paint(cardCols[i % 4], { roughness: 0.6, clearcoat: 0.2 }), { at: [(r() - 0.5) * 0.04, 0.012 + i * 0.022, (r() - 0.5) * 0.04], rot: [0, (r() - 0.5) * 0.12, 0] }));
  cards.add(M(new THREE.PlaneGeometry(0.44, 0.26), mapped(canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f3a6e'; c.fillRect(0, 0, w, 34); c.fillStyle = '#fff'; c.font = '800 24px Poppins, "Arial Black", sans-serif'; c.fillText('RECORDS', 12, 25); c.fillStyle = 'rgba(40,36,52,0.5)'; for (let k = 0; k < 4; k++) c.fillRect(12, 56 + k * 24, 120 + k * 22, 10); }), 0.6), { at: [0, 0.026 * 26 + 0.002, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(at(cards, REC[0], REC[1], REC[2], 0.3));
  // the question mark: a glossy red tube and dot that rise out of the stack
  const qm = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([[-0.28, 0.62], [-0.22, 0.86], [0, 0.96], [0.24, 0.86], [0.26, 0.64], [0.06, 0.48], [0, 0.32], [0, 0.22]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const qMat = paint('#e2382c', { roughness: 0.15 });
  qm.add(M(new THREE.TubeGeometry(curve, 48, 0.07, 12), qMat), M(new THREE.SphereGeometry(0.085, 16, 12), qMat, { at: [0, 0.03, 0] }));
  qm.position.set(REC[0], REC[1] + 0.6, REC[2]);
  qm.userData.floats = true; // it rises out of the records
  g.add(qm);
  timed.push((t) => {
    const k = (t - Q_T) / 0.45;
    qm.visible = k > 0 && t < CUT.s3 + 0.2;
    qm.scale.setScalar(Math.max(0.001, back(k)) * 0.9);
    qm.position.y = REC[1] + 0.62 + 0.25 * ease(k) + 0.03 * Math.sin(t * 4);
    qm.rotation.y = -0.4 + 0.3 * Math.sin(t * 1.5);
  });

  // ---- flight 5: pins pop at town after town; one toy car hops from pin to pin ----
  const pinMat = paint('#d2322a', { roughness: 0.15 }), tagTex = signTex(['PRAWO JAZDY'], { w: 512, h: 128, bg: '#fbf7ea', fg: '#1d2f8a', border: '#1f3a6e' });
  const pins = ROUTE.map((name, i) => {
    const p = new THREE.Group();
    p.add(M(cyl(0.025, 0.7, 8, 0.004), steel(0.2), { at: [0, 0.35, 0] }), M(new THREE.SphereGeometry(0.16, 18, 12), pinMat, { at: [0, 0.78, 0] }));
    p.add(M(new THREE.TorusGeometry(0.05, 0.012, 6, 16), steel(0.2), { at: [0, 0.92, 0], rot: [0, Math.PI / 2, 0], cast: false }));
    const tag = G(M(rbox(0.88, 0.24, 0.02, 0.01), paint('#fbf7ea', { roughness: 0.5 })), M(new THREE.PlaneGeometry(0.84, 0.21), mapped(tagTex, 0.5), { at: [0, 0, 0.012], cast: false }));
    tag.position.set(0.55, 0.78, 0);
    p.add(tag, M(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 4).rotateZ(Math.PI / 2), steel(0.3), { at: [0.12, 0.78, 0], cast: false }));
    const [x, y, z] = P(name);
    p.position.set(x, y, z);
    p.rotation.y = 0.35;
    g.add(p);
    return { p, tag, at: [x, y, z], t0: PIN_T[i] };
  });
  // dashed trail between consecutive pins
  const dashes = [];
  for (let i = 0; i < pins.length - 1; i++) {
    const a = pins[i].at, b = pins[i + 1].at, n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.5));
    for (let k = 1; k < n; k++) {
      const u = k / n, m = M(new THREE.SphereGeometry(0.05, 8, 6), glow('#ffd23a', 2.2), { at: [a[0] + (b[0] - a[0]) * u, TOP + 0.08 + Math.sin(u * Math.PI) * 0.5, a[2] + (b[2] - a[2]) * u], cast: false });
      m.userData.floats = true; // the route arcs through the air, like the car's hop
      g.add(m);
      dashes.push({ m, i, u });
    }
  }
  const car = makeCar({ color: '#3f7fbf', detail: false });
  car.scale.setScalar(0.17);
  car.userData.floats = true; // it hops from pin to pin
  g.add(car);
  const dust = puffs();
  g.add(dust.g);
  pins.forEach((pn, i) => dust.burst(pn.t0 + (i ? 0.3 : 0), [pn.at[0] + 0.15, TOP + 0.05, pn.at[2] + 0.15], { count: 5, size: 0.18, color: '#e9e0cc', life: 0.6, spread: 0.25, opacity: 0.4, seed: 30 + i }));
  const stars = glint(pins.map((pn) => ({ at: [pn.at[0] - 0.06, pn.at[1] + 0.86, pn.at[2] + 0.1], size: 0.4, t0: pn.t0 + 0.12 })));
  g.add(stars.g);
  const carAt = (t) => {
    // sits at pin i from its pop until the next; hops along the arc in the last 0.3 s
    let i = 0;
    while (i < pins.length - 1 && t >= pins[i + 1].t0) i++;
    const a = pins[i].at, nx = pins[Math.min(i + 1, pins.length - 1)];
    const hop = i < pins.length - 1 ? clamp01((t - (nx.t0 - 0.3)) / 0.3) : 0;
    const b = nx.at, e = ease(hop);
    return { x: a[0] + (b[0] - a[0]) * e + 0.25, y: TOP + Math.sin(hop * Math.PI) * 0.7, z: a[2] + (b[2] - a[2]) * e + 0.25, yaw: Math.atan2(-(b[2] - a[2]), b[0] - a[0] || 1e-3), i };
  };
  timed.push((t) => {
    const on = t >= CUT.s5 - 0.2;
    for (const pn of pins) {
      const k = (t - pn.t0) / 0.28;
      pn.p.visible = on && k > 0;
      if (!pn.p.visible) continue;
      pn.p.scale.setScalar(Math.max(0.001, back(k)));
      pn.tag.rotation.y = 0.12 * Math.sin(t * 3 + pn.t0);
    }
    for (const d of dashes) { const t1 = pins[d.i + 1].t0 - 0.3; d.m.visible = on && t > t1 + d.u * 0.3; }
    car.visible = on && t >= pins[0].t0;
    if (car.visible) { const c = carAt(t); car.position.set(c.x, c.y, c.z); car.rotation.y = c.yaw; }
    ferries.forEach((f, i) => { const a = t * 0.04 + i * 2.1; f.position.set(Math.cos(a) * (9 + i) , 0.02 + 0.02 * Math.sin(t * 2 + i), Math.sin(a) * (11 + i) + 1); f.rotation.y = -a - Math.PI / 2; });
    dust.update(t); stars.update(t);
  });

  // ---- flights ----
  const shots = [
    // ONE flight: in from the south over the sea, past the plaque, down to the records in Dublin and the question mark
    { name: 'map: Ireland, 2007, the records held a puzzle', from: CUT.s2, to: CUT.s3, in: 'cut', mood: SUN, shadow: 22, hazeD: 0.006,
      T: [CUT.s2, W.y2007 + 0.2, W.records, CUT.s3],
      pos: [[REC[0] + 3.1, 7.4, REC[2] + 11.0], [REC[0] + 2.5, 6.0, REC[2] + 8.8], [REC[0] + 1.6, 3.6, REC[2] + 5.0], [REC[0] + 1.2, 2.7, REC[2] + 3.5]],
      look: [[REC[0], 0.6, REC[2]], [REC[0], 0.7, REC[2]], [REC[0], 1.0, REC[2]], [REC[0], 1.25, REC[2]]],
      fov: [40, 38, 34, 32], focus: [17, 12, 4.8, 3.4], K: [30, 40, 70, 80], pace: 'push', band: 0.05 },
    // ONE flight: high over the island, turning slowly, as the pins pop up from Cork round to Athlone
    { name: 'map: every new address, the same name', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: SUN, shadow: 26, hazeD: 0.006,
      T: [CUT.s5, W.samePerson, CUT.s6],
      pos: [[-9.0, 15.5, 13.0], [-4.0, 16.5, 15.5], [1.0, 15.0, 16.5]],
      look: [[0.2, 0, -0.2], [0.4, 0, -0.6], [0.6, 0, -1.0]],
      fov: [44, 43, 42], focus: [20, 21, 21], K: 25, pace: 'push', band: 0.06 },
  ];
  const labels = [
    ['IRELAND, 2007', { at: [2.6, 2.6, -1.5], from: W.y2007, to: CUT.s3 - 0.02, size: 0.06, rim: '#f6c35a' }],
    ['SAME NAME', { at: [0.4, 2.6, -8.0], from: W.every + 0.1, to: CUT.s6 - 0.02, size: 0.055, rim: '#f6c35a' }],
    ['NEW ADDRESS', { at: (t) => { const c = carAt(Math.max(t, W.address)); return [c.x, c.y + 1.6, c.z]; }, from: W.address, to: W.moved - 0.15, size: 0.045 }], // rides on the car (it jumped from pin to pin: 027 QA)
    ['MOVED AGAIN?', { at: [pins[pins.length - 1].at[0], 2.0, pins[pins.length - 1].at[2]], from: W.moved - 0.1, to: CUT.s6 - 0.02, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
