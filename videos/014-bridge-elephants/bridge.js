// The hero prop of 014: a toy Brooklyn Bridge (1883). Two granite towers with pointed Gothic arches, pilasters, a
// cornice and steel cable saddles; four main cables with brass cable bands; vertical suspenders and the diagonal stays
// that fan from the tower tops; lattice trusses, an iron floor, two roadways and the raised plank promenade in the
// middle with its iron railing and lamp posts; masonry anchorages and an arched approach viaduct at each end.
// The span is shortened for the toy world (people and elephants stay full size).
//
//   const b = makeBrooklynBridge();  g.add(b.g)
//   b.cableY(x, z) height of the main cable above x (z picks the inner or outer pair)
//   b.lamps        the lamp globes (their material is lit at night: b.setNight(true))
//   b.flags        flags on the tower tops; b.update(t) waves them
//
// Bridge space: the deck runs along x (Manhattan at -x, Brooklyn at +x); promenade top y = 0; +z is the downstream side.
// Everything is set from the arguments of update(), so the prop is a pure function of time.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, plankTex, rng } from '@kit/toy/parts.js';

// ---- measures (metres) ----
export const TX = 110;            // the towers stand at x = -TX and +TX
export const AX = 190;            // the anchorages' river faces
export const END = 252;           // the end of the approach viaducts (the Manhattan stairs go down from x = -END)
export const TD = 6;              // tower half depth along x
export const TW = 17;             // tower half width along z
export const TOP = 34;            // cable height over the saddles
export const ROAD = -1.6;         // roadway top
export const WATER = -16, LAND = -10, SHORE = 135;
export const ZI = 4.2, ZO = 12.8; // inner and outer cable planes
export const PW = 3.4;            // promenade half width on the span
export const FORK = 26, FW = 8;   // by a tower (|x -+ TX| < FORK) the promenade widens to |z| < FW and passes through the arches
const ARCH = { z0: 3.4, z1: 13.4, yb: -3.8, ys: 17, r: 8 };
export const STONE = '#c2b49c', STONE_DK = '#a3957f', IRONC = '#3c4a48';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _d = new THREE.Vector3();
const AY = new THREE.Vector3(0, 1, 0);

// many copies of one unit shape: instance i is a rod of the shape's length 1 (along y) from a to b, radius scale r
function rods(geo, mat, list, { cast = true } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach(([a, b, r = 1], i) => {
    _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const L = _d.length() || 1e-6;
    _q.setFromUnitVectors(AY, _d.multiplyScalar(1 / L));
    _p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    im.setMatrixAt(i, _m.compose(_p, _q, _s.set(r, L, r)));
  });
  im.castShadow = cast;
  im.receiveShadow = true;
  im.instanceMatrix.needsUpdate = true;
  return im;
}
// boxes: [cx, cy, cz, sx, sy, sz, ry]
function boxes(mat, list, { cast = true, geo = new THREE.BoxGeometry(1, 1, 1) } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, list.length);
  const e = new THREE.Euler();
  list.forEach(([x, y, z, sx, sy, sz, ry = 0], i) => { e.set(0, ry, 0); _q.setFromEuler(e); im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz))); });
  im.castShadow = cast;
  im.receiveShadow = true;
  im.instanceMatrix.needsUpdate = true;
  return im;
}
const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

// dressed granite: courses of blocks, a little colour in each, pale arrises, weathering
export function ashlarTex(seed = 1, base = STONE, { rows = 8, repeat = null, cols = 4 } = {}) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#857a6c'; c.fillRect(0, 0, w, h);
    const rh = h / rows;
    for (let y = 0; y < rows; y++) {
      let x = -((y % 2) * 0.5 + r() * 0.2) * (w / cols);
      while (x < w) {
        const bw = (w / cols) * (0.7 + r() * 0.6);
        col.set(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.06, (r() - 0.5) * 0.08);
        c.fillStyle = '#' + col.getHexString();
        c.fillRect(x + 2.5, y * rh + 2.5, bw - 5, rh - 5);
        c.fillStyle = 'rgba(255,250,240,0.1)'; c.fillRect(x + 2.5, y * rh + 2.5, bw - 5, 4);
        c.fillStyle = 'rgba(50,40,36,0.1)'; c.fillRect(x + 2.5, y * rh + rh - 7, bw - 5, 4);
        for (let k = 0; k < 5; k++) { c.fillStyle = `rgba(70,60,56,${0.05 + r() * 0.08})`; c.fillRect(x + 4 + r() * (bw - 12), y * rh + 5 + r() * (rh - 12), 2 + r() * 7, 2 + r() * 4); }
        x += bw;
      }
    }
  }, { repeat });
}
const stoneMat = (seed, base, tile) => { const t = ashlarTex(seed, base); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / tile, 1 / tile); return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.78, metalness: 0, clearcoat: 0.15, clearcoatRoughness: 0.6 }); };

// a pointed (two-centred) arch outline in the (z, y) plane: up the left jamb, over the two arcs, down the right jamb
export function archOutline(z0, z1, yb, ys, r, n = 14) {
  const w = z1 - z0, mid = (z0 + z1) / 2, a = Math.acos((w / 2 - r) / r), pts = [[z0, yb], [z0, ys]];
  for (let i = 1; i <= n; i++) { const ang = Math.PI - ((Math.PI - a) * i) / n; pts.push([z0 + r + r * Math.cos(ang), ys + r * Math.sin(ang)]); }
  for (let i = 1; i <= n; i++) { const ang = Math.PI - a - ((Math.PI - a) * i) / n; pts.push([z1 - r + r * Math.cos(ang), ys + r * Math.sin(ang)]); }
  pts.push([z1, yb]);
  return { pts, apex: ys + Math.sqrt(r * r - (r - w / 2) ** 2), mid };
}
// a shape in (z, y) extruded along x, centred on x = 0
function extrudeZY(outline, holes, depth) {
  const s = new THREE.Shape(outline.map(([z, y]) => new THREE.Vector2(z, y)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([z, y]) => new THREE.Vector2(z, y))));
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 });
  geo.rotateY(-Math.PI / 2); // shape x -> +z, extrusion -> -x
  geo.translate(depth / 2, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

// a shape in (x, y) extruded along z, centred on z = 0
function extrudeXY(outline, holes, depth) {
  const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

// ---- one tower, centred on its own origin ----
function makeTower({ seed = 1, detail = true } = {}) {
  const g = new THREE.Group();
  const stone = stoneMat(seed, STONE, 7), dark = stoneMat(seed + 1, STONE_DK, 7), trimM = stoneMat(seed + 2, '#d8cbb2', 3);
  const arches = [[-ARCH.z1, -ARCH.z0], [ARCH.z0, ARCH.z1]].map(([z0, z1]) => archOutline(z0, z1, ARCH.yb, ARCH.ys, ARCH.r));
  // the body: one block with two pointed openings right through it
  const body = M(extrudeZY([[-TW, WATER + 4], [TW, WATER + 4], [TW, 29.6], [-TW, 29.6]], arches.map((a) => a.pts), TD * 2), stone);
  g.add(body);
  // base in the water: a wider plinth with a weathered band
  g.add(box(-TD - 2, TD + 2, WATER - 1, WATER + 4, -TW - 2, TW + 2, dark));
  g.add(box(-TD - 1.2, TD + 1.2, WATER + 4, WATER + 4.8, -TW - 1.2, TW + 1.2, trimM));
  if (!detail) return g;
  for (const s of [-1, 1]) {
    const fx = s * (TD + 0.25);
    // arch rings in pale stone, standing proud of both faces
    for (const a of arches) {
      const outer = archOutline(a.pts[0][0] - 0.9, a.pts[a.pts.length - 1][0] + 0.9, ARCH.yb, ARCH.ys, ARCH.r + 0.9).pts;
      const ring = [...outer, ...a.pts.slice().reverse()];
      g.add(M(extrudeZY(ring, [], 0.5), trimM, { at: [fx, 0, 0] }));
      // the keystone and the impost blocks
      g.add(box(fx - 0.35, fx + 0.35, a.apex - 0.4, a.apex + 1.4, (a.mid - 0.7), (a.mid + 0.7), trimM));
      for (const z of [a.pts[0][0] - 0.5, a.pts[a.pts.length - 1][0] + 0.5]) g.add(box(fx - 0.4, fx + 0.4, ARCH.ys - 0.5, ARCH.ys + 0.4, z - 1.1, z + 1.1, trimM));
    }
    // pilasters: the corners and the central pier run up to the cornice
    for (const [z0, z1] of [[-TW, -TW + 2.6], [TW - 2.6, TW], [-2.3, 2.3]]) g.add(box(fx - 0.3 * s - 0.3, fx - 0.3 * s + 0.3, WATER + 4.8, 29.6, z0, z1, stone));
    // blind lancets high on the piers: dark recessed slots with a pale sill
    for (const z of [-TW + 1.3, TW - 1.3, -0.9, 0.9]) {
      g.add(box(fx + 0.05, fx + 0.25, 21, 27, z - 0.45, z + 0.45, matte('#4a4048', 0.9), { cast: false }));
      g.add(box(fx, fx + 0.42, 20.7, 21.05, z - 0.65, z + 0.65, trimM, { cast: false }));
    }
  }
  // cornice: a band, a frieze course, a deep moulded cap
  g.add(box(-TD - 0.7, TD + 0.7, 29.6, 30.4, -TW - 0.7, TW + 0.7, trimM));
  g.add(box(-TD - 0.2, TD + 0.2, 30.4, 32.6, -TW - 0.2, TW + 0.2, stone));
  g.add(box(-TD - 0.9, TD + 0.9, 32.6, 33.4, -TW - 0.9, TW + 0.9, trimM));
  // cable saddles: steel housings on the top where the four cables cross, rivets along them
  const sm = steel(0.3);
  for (const z of [-ZO, -ZI, ZI, ZO]) {
    g.add(M(rbox(TD * 2 + 1.6, 1.0, 1.6, 0.2), sm, { at: [0, 33.85, z] }));
    g.add(M(rbox(TD * 2 + 1.9, 0.18, 1.85, 0.05), iron(0.35), { at: [0, 33.4, z] }));
  }
  const rv = [];
  for (const z of [-ZO, -ZI, ZI, ZO]) for (let i = 0; i < 12; i++) for (const s of [-1, 1]) rv.push([-TD + 0.2 + i * 1.05, 33.8, z + s * 0.82, 0.14, 0.14, 0.06]);
  g.add(boxes(brass(0.25), rv, { cast: false, geo: new THREE.SphereGeometry(0.5, 8, 6) }));
  return g;
}

// a waving flag on a pole (US colours, simplified); update(t) waves it
function makeFlag(seed = 1, w = 4.2, h = 2.6) {
  const g = new THREE.Group();
  g.add(M(cyl(0.09, 7, 10, 0.06), paint('#e9e4d8', { roughness: 0.4 }), { at: [0, 3.5, 0] }));
  g.add(M(new THREE.SphereGeometry(0.18, 12, 8), brass(0.2), { at: [0, 7.05, 0] }));
  const tex = canvasTex(256, 160, (c, W, H) => {
    for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4efe4' : '#b8323a'; c.fillRect(0, (i * H) / 13, W, H / 13 + 1); }
    c.fillStyle = '#28386a'; c.fillRect(0, 0, W * 0.42, H * 0.54);
    c.fillStyle = '#f4efe4';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { c.beginPath(); c.arc(10 + x * 17, 9 + y * 17, 3.2, 0, 6.283); c.fill(); }
  });
  const geo = new THREE.PlaneGeometry(w, h, 12, 4);
  geo.translate(w / 2, 0, 0);
  const base = geo.attributes.position.array.slice();
  const cloth = M(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, side: THREE.DoubleSide }), { at: [0.06, 5.6, 0] });
  g.add(cloth);
  return {
    g,
    update(t) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = base[i * 3], k = x / w;
        p.array[i * 3 + 2] = k * 0.55 * Math.sin(x * 1.6 - t * 5.2 + seed) + k * 0.2 * Math.sin(x * 3.1 - t * 8 + seed * 2);
        p.array[i * 3 + 1] = base[i * 3 + 1] - k * 0.25;
      }
      p.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}

export function makeBrooklynBridge({ seed = 3, flags = true } = {}) {
  const g = new THREE.Group();
  const lowAt = (z) => (Math.abs(z) < 8 ? 5.4 : 4.2);
  // the main cable over the main span (a parabola) and over a side span (a chord with a little sag)
  const mainY = (x, z) => { const k = x / (TX - TD - 0.9); return lowAt(z) + (TOP - lowAt(z)) * k * k; };
  const sideY = (x, z) => { const s = (Math.abs(x) - (TX + TD + 0.9)) / (AX - (TX + TD + 0.9)); return TOP + (1.2 - TOP) * s - 3.5 * 4 * s * (1 - s); };
  const cableY = (x, z) => (Math.abs(x) <= TX - TD - 0.9 ? mainY(x, z) : Math.abs(x) <= TX + TD + 0.9 ? TOP : Math.abs(x) <= AX ? sideY(x, z) : 1.2);

  // ---- towers ----
  const towers = [-TX, TX].map((x, i) => { const t = makeTower({ seed: seed + i * 7 }); t.position.x = x; g.add(t); return t; });

  // ---- main cables: steel tubes with wrapping, brass cable bands at every suspender ----
  const cableM = new THREE.MeshPhysicalMaterial({ color: '#b9c0c4', roughness: 0.3, metalness: 0.85, clearcoat: 0.3 });
  const cables = [];
  for (const z of [-ZO, -ZI, ZI, ZO]) {
    const pts = [];
    for (let x = -AX; x <= AX + 0.01; x += 2) pts.push(new THREE.Vector3(x, cableY(x, z), z));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1);
    const c = M(new THREE.TubeGeometry(curve, 380, 0.42, 12, false), cableM);
    g.add(c);
    cables.push(c);
  }
  // ---- suspenders (vertical) and stays (diagonal from the tower tops) ----
  const hang = [], stays = [], bands = [];
  const inFork = (x) => Math.abs(Math.abs(x) - TX) < FORK;
  const deckY = (z) => (Math.abs(z) < 8 ? 0 : ROAD + 1.2);
  for (const z of [-ZO, -ZI, ZI, ZO]) {
    for (let x = -AX + 4; x <= AX - 4; x += 3.6) {
      if (Math.abs(Math.abs(x) - TX) < TD + 4) continue;
      if (Math.abs(z) < 8 && inFork(x)) continue; // the promenade platform passes here
      const y0 = cableY(x, z) - 0.35, y1 = deckY(z);
      if (y0 - y1 < 0.6) continue;
      hang.push([[x, y0, z], [x, y1, z], 0.055]);
      bands.push([[x, y0 + 0.05, z], [x, y0 + 0.62, z], 0.46]);
    }
    for (const tx of [-TX, TX]) for (const side of [-1, 1]) for (let k = 0; k < 11; k++) {
      const d = 12 + k * 5.8, x1 = tx + side * (TD + d);
      if (Math.abs(z) < 8 && Math.abs(x1 - tx) < FORK) continue;
      if (Math.abs(x1) > AX - 3) continue;
      stays.push([[tx + side * (TD + 0.6), 32.4 - k * 0.25, z], [x1, deckY(z) + 0.2, z], 0.07]);
    }
  }
  const rodGeo = cyl(1, 1, 6);
  g.add(rods(rodGeo, steel(0.35), hang, { cast: false }));
  g.add(rods(rodGeo, new THREE.MeshStandardMaterial({ color: '#9aa3a8', roughness: 0.35, metalness: 0.9 }), stays, { cast: false }));
  g.add(rods(cyl(1, 1, 12), steel(0.25), bands, { cast: false }));

  // ---- deck ----
  const planks = plankTex('#a98458', seed, 8);
  planks.wrapS = planks.wrapT = THREE.RepeatWrapping;
  const plankM = new THREE.MeshPhysicalMaterial({ map: planks, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const road = canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed + 40);
    c.fillStyle = '#5b5560'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { const v = 78 + r() * 22; c.fillStyle = `rgb(${v},${v - 6},${v + 4})`; c.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); }
  }, { repeat: [AX * 2 / 6, 2] });
  const roadM = mapped(road, 0.8);
  const ironM = paint(IRONC, { roughness: 0.5, clearcoat: 0.4 });
  const floorM = matte('#3a3a44', 0.7);
  // the promenade: a strip on the spans, a wide platform by each tower, two lanes through the arches
  const promX = [[-END, -TX - FORK], [-TX + FORK, TX - FORK], [TX + FORK, END]];
  const plank = (x0, x1, z0, z1) => {
    const m = box(x0, x1, -0.32, 0, z0, z1, plankM.clone());
    m.material.map = planks.clone();
    m.material.map.repeat.set((x1 - x0) / 4, (z1 - z0) / 4);
    m.material.map.needsUpdate = true;
    g.add(m);
  };
  for (const [x0, x1] of promX) plank(x0, x1, -PW, PW);
  for (const tx of [-TX, TX]) {
    plank(tx - FORK, tx - TD, -FW, FW);
    plank(tx + TD, tx + FORK, -FW, FW);
    for (const s of [-1, 1]) plank(tx - TD, tx + TD, s > 0 ? ARCH.z0 + 0.1 : -FW, s > 0 ? FW : -ARCH.z0 - 0.1);
  }
  // roadways, floor, trusses
  for (const s of [-1, 1]) {
    g.add(M(new THREE.PlaneGeometry(AX * 2, 7.8), roadM, { rot: [-Math.PI / 2, 0, 0], at: [0, ROAD, s * 8.5], cast: false }));
    g.add(box(-AX, AX, -3.6, ROAD, s * 4.4, s * 12.9, floorM));
  }
  g.add(box(-AX, AX, -3.6, -0.32, -PW, PW, floorM));
  // lattice trusses at the inner and outer cable planes, and under the promenade edges
  const bars = [], chords = [];
  const truss = (x0, x1, z, y0, y1, step = 3) => {
    chords.push([(x0 + x1) / 2, y1, z, x1 - x0, 0.22, 0.26], [(x0 + x1) / 2, y0, z, x1 - x0, 0.26, 0.3]);
    for (let x = x0; x < x1 - 0.1; x += step) {
      if (Math.abs(Math.abs(x) - TX) < TD + 0.4) continue;
      bars.push([[x, y0, z], [x + step, y1, z], 0.06], [[x, y1, z], [x + step, y0, z], 0.06], [[x, y0, z], [x, y1, z], 0.08]);
    }
  };
  for (const s of [-1, 1]) {
    truss(-AX, AX, s * ZO, -3.5, -0.4);
    truss(-AX, AX, s * ZI, -3.5, -0.05);
  }
  g.add(rods(rodGeo, ironM, bars, { cast: false }));
  g.add(boxes(ironM, chords));
  // the promenade railing: posts, a top rail and a mid rail
  const posts = [], rails = [];
  const railRun = (x0, x1, z) => {
    for (let x = x0; x <= x1; x += 1.8) posts.push([x, 0.55, z, 0.09, 1.1, 0.09]);
    rails.push([(x0 + x1) / 2, 1.1, z, x1 - x0, 0.08, 0.12], [(x0 + x1) / 2, 0.55, z, x1 - x0, 0.05, 0.05]);
  };
  for (const s of [-1, 1]) {
    for (const [x0, x1] of promX) railRun(x0, x1, s * (PW - 0.05));
    for (const tx of [-TX, TX]) { railRun(tx - FORK, tx - TD, s * (FW - 0.05)); railRun(tx + TD, tx + FORK, s * (FW - 0.05)); }
  }
  g.add(boxes(ironM, posts, { cast: false }), boxes(ironM, rails, { cast: false }));
  // lamp posts along the promenade: an iron post with a fluted base, a crossarm and a glass globe
  const lampXs = [];
  for (let x = -END + 10; x <= END - 10; x += 16) if (!inFork(x) && Math.abs(Math.abs(x) - TX) > FORK + 2) lampXs.push(x);
  const lampPosts = [], lampArms = [], globes = [], caps = [];
  lampXs.forEach((x, i) => {
    const z = (i % 2 ? 1 : -1) * (PW - 0.25);
    lampPosts.push([[x, 0, z], [x, 4.6, z], 0.075], [[x, 0, z], [x, 0.7, z], 0.16]);
    lampArms.push([x, 4.55, z, 0.12, 0.12, 1.0]);
    for (const dz of [-0.45, 0.45]) { globes.push([x, 4.3, z + dz, 0.34, 0.4, 0.34]); caps.push([x, 4.58, z + dz, 0.26, 0.12, 0.26]); }
  });
  g.add(rods(cyl(1, 1, 10), ironM, lampPosts, { cast: true }), boxes(ironM, lampArms, { cast: false }));
  const globeLit = glow('#ffd79a', 3.2), globeOff = paint('#efe7d6', { roughness: 0.15, transmission: 0 });
  const lampGlobes = boxes(globeLit, globes, { cast: false, geo: new THREE.SphereGeometry(0.5, 14, 10) });
  g.add(lampGlobes, boxes(brass(0.25), caps, { cast: false, geo: new THREE.ConeGeometry(0.5, 1, 12) }));

  // ---- anchorages and approach viaducts (stone, with arches the streets pass under) ----
  const anchorM = stoneMat(seed + 20, STONE, 6), dkM = stoneMat(seed + 21, STONE_DK, 6), paleM = stoneMat(seed + 22, '#d8cbb2', 3);
  for (const s of [-1, 1]) {
    const x0 = s * AX, x1 = s * (AX + 26);
    g.add(box(Math.min(x0, x1), Math.max(x0, x1), LAND, -0.32, -TW - 1, TW + 1, anchorM));
    g.add(box(Math.min(x0, x1) - 0.5, Math.max(x0, x1) + 0.5, -2.2, -1.4, -TW - 1.5, TW + 1.5, paleM));
    for (const z of [-TW - 0.6, TW + 0.6]) g.add(box(Math.min(x0, x1), Math.max(x0, x1), -0.32, 1.0, z - 0.4, z + 0.4, paleM)); // parapets
    // blind arches on the river face
    for (const z of [-9, 0, 9]) g.add(M(extrudeZY(archOutline(z - 2.6, z + 2.6, LAND + 0.5, -7.5, 4).pts, [], 0.3), matte('#5a5058', 0.9), { at: [x0 - s * 0.02, 0, 0], rot: [0, 0, 0] }));
    // the approach: a viaduct with three street arches
    const va0 = s * (AX + 26), va1 = s * END;
    const holes = [];
    const len = Math.abs(va1 - va0);
    for (let k = 0; k < 3; k++) { const c = -len / 2 + (len * (k + 0.5)) / 3; holes.push(archOutline(c - 4, c + 4, LAND, -6.5, 5.5).pts); }
    const via = extrudeXY([[-len / 2, LAND - 1], [len / 2, LAND - 1], [len / 2, -0.32], [-len / 2, -0.32]], holes, 26);
    g.add(M(via, dkM, { at: [(va0 + va1) / 2, 0, 0] }));
    for (const z of [-13.4, 13.4]) g.add(box(Math.min(va0, va1), Math.max(va0, va1), -0.32, 0.9, z - 0.35, z + 0.35, paleM));
  }
  // the roadway ends at the anchorage: the approach carries the promenade only (the stairs are on it)

  // ---- flags on the towers ----
  const flagList = [];
  if (flags) for (const tx of [-TX, TX]) for (const z of [-TW + 1.5, TW - 1.5]) { const f = makeFlag(tx + z, 4.4, 2.7); at(f.g, tx, 33.4, z, Math.PI / 2 * 0); g.add(f.g); flagList.push(f); }

  const b = {
    g, towers, cables, cableY, lampXs,
    flags: flagList,
    setNight(on) { lampGlobes.material = on ? globeLit : globeOff; },
    update(t) { for (const f of flagList) if (f.g.visible) f.update(t); },
  };
  return b;
}

// ---- the river and the two shores --------------------------------------------------------------------------------
export function makeWater(w, d, { color = '#4f7a92', seed = 1 } = {}) {
  const r = rng(seed);
  const bump = canvasTex(512, 512, (c, W, H) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 600; i++) {
      const x = r() * W, y = r() * H, rx = 10 + r() * 40, ry = 2 + r() * 5, v = r() > 0.5 ? 255 : 0;
      const gr = c.createRadialGradient(x, y, 0, x, y, rx);
      gr.addColorStop(0, `rgba(${v},${v},${v},0.32)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      c.fillStyle = gr; c.save(); c.translate(x, y); c.scale(1, ry / rx); c.beginPath(); c.arc(0, 0, rx, 0, 6.283); c.restore(); c.fill();
    }
  }, { repeat: [w / 12, d / 12], srgb: false });
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, bumpMap: bump, bumpScale: 1.4, envMapIntensity: 1.6 });
  const mesh = M(new THREE.PlaneGeometry(w, d), mat, { rot: [-Math.PI / 2, 0, 0], cast: false });
  return { mesh, mat, update(t) { bump.offset.set(0.003 * t, -0.02 * t); } };
}

// an 1880s city block face: brick or brownstone, rows of windows, a cornice line. mask: only the lit windows, white
export function facadeTex(seed, base, { floors = 5, bays = 4, lit = 0, mask = false } = {}) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(256, 256, (c, w, h) => {
    col.set(base); c.fillStyle = mask ? '#000' : '#' + col.getHexString(); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { const a = r() > 0.5, b = r() > 0.5, x = r() * w, y = r() * h; if (!mask) { c.fillStyle = `rgba(${a ? 255 : 0},${b ? 240 : 0},220,0.04)`; c.fillRect(x, y, 6, 3); } }
    const fh = h / floors, bw = w / bays;
    for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) {
      const x = b * bw + bw * 0.28, y = f * fh + fh * 0.22, ww = bw * 0.44, hh = fh * 0.56;
      const on = r() < lit;
      if (mask) { if (on) { c.fillStyle = '#fff'; c.fillRect(x, y, ww, hh); } continue; }
      c.fillStyle = on ? '#ffd58e' : '#2c3442'; c.fillRect(x, y, ww, hh);
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x, y - 4, ww, 4);
      c.fillStyle = 'rgba(30,24,26,0.4)'; c.fillRect(x - 2, y + hh, ww + 4, 4);
    }
    if (!mask) { c.fillStyle = 'rgba(20,16,20,0.35)'; c.fillRect(0, 0, w, 10); }
  });
}
// city blocks on a shore: instanced boxes with facades, cornices and chimneys, and church spires. keep(x, z, w, d)
// says where a block may stand (off the line of the bridge). night: about a third of the windows lit.
export function makeCity({ x0, x1, z0, z1, seed = 1, night = false, keep = () => true, spires = [] }) {
  const g = new THREE.Group(), r = rng(seed);
  const bases = ['#a3584a', '#8e4c3e', '#b88b6a', '#7d6a5c', '#c9b48e', '#9c6a52'];
  const mats = bases.map((c, i) => {
    const o = { map: facadeTex(seed * 10 + i, c, { lit: night ? 0.35 : 0 }), roughness: 0.85 };
    if (night) Object.assign(o, { emissiveMap: facadeTex(seed * 10 + i, c, { lit: 0.35, mask: true }), emissive: new THREE.Color('#ffcf8a'), emissiveIntensity: 1.6 });
    return new THREE.MeshStandardMaterial(o);
  });
  const lists = bases.map(() => []), cornice = [], chim = [], roofs = [];
  for (let x = x0; x < x1; x += 13 + r() * 6) for (let z = z0; z < z1; z += 12 + r() * 8) {
    const w = 9 + r() * 5, d = 8 + r() * 6, h = 12 + r() * 12, mi = Math.floor(r() * bases.length), ch = r(), cx = r(), cz = r();
    if (!keep(x + w / 2, z + d / 2, w, d)) continue;
    lists[mi].push([x + w / 2, LAND + h / 2, z + d / 2, w, h, d]);
    roofs.push([x + w / 2, LAND + h + 0.15, z + d / 2, w, 0.3, d]);
    cornice.push([x + w / 2, LAND + h - 0.3, z + d / 2, w + 0.6, 0.6, d + 0.6]);
    if (ch > 0.4) chim.push([x + w * (0.2 + cx * 0.6), LAND + h + 1.0, z + d * (0.2 + cz * 0.6), 0.8, 2, 0.8]);
  }
  lists.forEach((l, i) => { if (l.length) g.add(boxes(mats[i], l)); });
  g.add(boxes(matte('#4b4650', 0.8), roofs, { cast: false }), boxes(matte('#d9cfbc', 0.7), cornice, { cast: false }), boxes(matte('#7a4a3e', 0.85), chim, { cast: false }));
  // church spires: a stone tower and a tall spire (the tallest things on the skyline in 1883)
  for (const [x, z, hgt] of spires) {
    g.add(M(new THREE.BoxGeometry(8, hgt * 0.45, 8), matte('#9a8f86', 0.8), { at: [x, LAND + hgt * 0.225, z] }));
    g.add(M(new THREE.ConeGeometry(4.6, hgt * 0.6, 8), matte('#7d746e', 0.75), { at: [x, LAND + hgt * 0.45 + hgt * 0.3, z] }));
    g.add(M(new THREE.SphereGeometry(0.4, 8, 6), brass(0.2), { at: [x, LAND + hgt * 1.05, z], cast: false }));
  }
  return g;
}

// boats on the river: a sidewheel steamer, a schooner, a tug. Each faces +x and floats at y = 0.
export function steamer({ hull = '#f2ede2', band = '#b8323a', seed = 1 } = {}) {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-9, 0); s.lineTo(8, 0); s.quadraticCurveTo(11, 0, 12, 1.6); s.lineTo(-9.6, 1.6); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 4.4, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 2 });
  geo.translate(0, -0.6, -2.2);
  g.add(M(geo, paint(hull)));
  g.add(M(new THREE.BoxGeometry(20, 0.3, 4.6), paint(band), { at: [1, 0.85, 0] }));
  g.add(M(rbox(12, 2.0, 3.6, 0.15), paint('#efe7d4'), { at: [-1, 2.6, 0] }));
  g.add(M(rbox(6, 1.4, 3.0, 0.12), paint('#e2d6bc'), { at: [-2, 4.3, 0] }));
  for (let i = 0; i < 9; i++) g.add(M(new THREE.PlaneGeometry(0.7, 0.7), matte('#2c3442', 0.4), { at: [-6.2 + i * 1.3, 2.7, 1.82], cast: false }));
  g.add(M(cyl(0.55, 4.5, 14), paint('#1d1c24'), { at: [0.5, 6.5, 0] }), M(cyl(0.62, 0.4, 14), paint(band), { at: [0.5, 8.4, 0] }));
  for (const z of [-2.5, 2.5]) g.add(M(new THREE.CylinderGeometry(2.4, 2.4, 0.9, 20, 1, false, 0, Math.PI), paint('#efe7d4'), { at: [1, 1.6, z], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.06, 5, 6), matte('#5b4636', 0.8), { at: [7, 4.5, 0] }));
  return { g, funnel: [0.5, 9, 0] };
}
export function schooner({ hull = '#2f4a5a', sail = '#efe6d2' } = {}) {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-6, 0.3); s.lineTo(5, 0.3); s.quadraticCurveTo(7.5, 0.6, 8, 2); s.lineTo(-6.5, 2); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 });
  geo.translate(0, -1.0, -1.5);
  g.add(M(geo, paint(hull)));
  g.add(M(new THREE.BoxGeometry(13, 0.2, 3.1), paint('#c9a46a'), { at: [0.6, 1.05, 0] }));
  const sm = new THREE.MeshStandardMaterial({ color: sail, roughness: 0.7, side: THREE.DoubleSide });
  for (const [x, h] of [[-2.4, 12], [2.6, 13.5]]) {
    g.add(M(cyl(0.12, h, 8), matte('#7a5a3a', 0.7), { at: [x, h / 2 + 1, 0] }));
    const ss = new THREE.Shape(); ss.moveTo(0, 0); ss.lineTo(-4.2, 0); ss.lineTo(-0.2, h - 2.4); ss.closePath();
    g.add(M(new THREE.ShapeGeometry(ss), sm, { at: [x - 0.1, 2.2, 0.05] }));
  }
  return { g };
}
export function tug({ hull = '#8e2f2b' } = {}) {
  const g = new THREE.Group();
  g.add(M(rbox(9, 1.6, 3.4, 0.5), paint(hull), { at: [0, 0.3, 0] }));
  g.add(M(rbox(4, 1.8, 2.6, 0.2), paint('#efe7d4'), { at: [-0.5, 1.9, 0] }));
  g.add(M(cyl(0.4, 2.6, 12), paint('#1d1c24'), { at: [0.6, 3.6, 0] }));
  g.add(M(new THREE.TorusGeometry(1.75, 0.18, 8, 24), matte('#3a2a22', 0.8), { at: [0, 0.9, 0], rot: [Math.PI / 2, 0, 0], scale: [2.6, 1, 1] }));
  return { g, funnel: [0.6, 5, 0] };
}
