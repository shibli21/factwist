// The hero prop of 002: the Indiana Bell building, Indianapolis, 1930, as a toy. A seven-storey brick office block
// with a cream stone ground floor, window rows with sills, lintels and keystones, corner quoins, a deep cornice with
// dentils, a brass-trimmed entrance under a canopy, a sign band, copper drainpipes, a flag and a water tank on the roof.
// Behind every window is a real room: floor, ceiling lights, desks with lamps, chairs, a lit back wall (the core).
//
// Under it, for the move: a riveted steel grillage, lift jacks round the edge, and (in `makeUnder`) three ring runways
// on timber cribbing with steel rollers that roll at half the building's turn. `makeWalkway` is the hinged ramp at the
// front door; `makeHose` a flexible pipe or cable from a street main to the basement that pays out its slack.
//
// Building space: origin at the centre of the footprint on the ground-floor level (the building group is lifted by
// LIFT onto the rollers); the front (entrance) faces +z, the side with the operators faces +x.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { paint, matte, mapped, brass, steel, iron, copper, glass, glow, canvasTex, metal } from '@kit/toy/mat.js';
import { M, G, at, lathe, pipe, rbox, cyl, scatter, rivets, rivetLine, plankTex, signTex, rng } from '@kit/toy/parts.js';

export const B = { W: 24, D: 16, GF: 4.0, FH: 3.0, NF: 7, WT: 0.35, CORE: 3.6, LIFT: 1.4, RAIL: 0.75, ROLL_R: 0.15, GRILL: 0.35 };
B.H = B.GF + (B.NF - 1) * B.FH; // 22 m to the cornice
export const floorY = (k) => (k === 0 ? 0 : B.GF + (k - 1) * B.FH);
export const RINGS = [3.0, 5.5, 7.6];
export const BRICK = '#b5513b', STONE = '#e7dbc0', TRIM = '#f1ece0';
const TAU = Math.PI * 2;
const Y = new THREE.Vector3(0, 1, 0);

// ---- textures -------------------------------------------------------------------
function brickTex(seed = 3) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#d8c6ad'; c.fillRect(0, 0, w, h);
    const rows = 24, per = 8, bh = h / rows, bw = w / per;
    for (let y = 0; y < rows; y++) for (let i = -1; i <= per; i++) {
      col.set(BRICK).offsetHSL((r() - 0.5) * 0.025, (r() - 0.5) * 0.12, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      const x = i * bw + (y % 2) * bw * 0.5;
      c.fillRect(x + 2, y * bh + 2, bw - 4, bh - 4);
      if (r() < 0.25) { c.fillStyle = 'rgba(40,16,12,0.12)'; c.fillRect(x + 2, y * bh + 2, bw - 4, (bh - 4) * 0.4); }
    }
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(60,30,24,${0.04 + r() * 0.06})`; c.fillRect(r() * w, r() * h, 2 + r() * 30, 40 + r() * 140); } // soot streaks
  }, { repeat: [1, 1] });
}
function stoneTex(seed = 5) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = STONE; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) { const v = r(); c.fillStyle = `rgba(${150 + v * 60},${130 + v * 50},${100 + v * 40},0.08)`; c.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 4); }
    const rows = 4, bh = h / rows;
    c.strokeStyle = 'rgba(120,98,70,0.55)'; c.lineWidth = 5;
    for (let y = 0; y <= rows; y++) { c.beginPath(); c.moveTo(0, y * bh); c.lineTo(w, y * bh); c.stroke(); }
    for (let y = 0; y < rows; y++) for (let i = 0; i <= 2; i++) { const x = i * (w / 2) + (y % 2) * (w / 4); c.beginPath(); c.moveTo(x, y * bh); c.lineTo(x, (y + 1) * bh); c.stroke(); }
    c.strokeStyle = 'rgba(255,250,236,0.35)'; c.lineWidth = 2;
    for (let y = 0; y < rows; y++) { c.beginPath(); c.moveTo(0, y * bh + 5); c.lineTo(w, y * bh + 5); c.stroke(); }
  }, { repeat: [1, 1] });
}
// sash window: white frame and glazing bars, the panes transparent (so the room shows)
function sashTex(tall = false) {
  return canvasTex(256, tall ? 384 : 320, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = TRIM;
    const b = 16, mid = h * 0.5;
    c.fillRect(0, 0, w, b); c.fillRect(0, h - b, w, b); c.fillRect(0, 0, b, h); c.fillRect(w - b, 0, b, h);
    c.fillRect(0, mid - 9, w, 18);
    c.fillRect(w / 2 - 5, 0, 10, h);
    c.fillRect(0, mid * 0.5 - 4, w, 8);
    if (tall) c.fillRect(0, mid * 1.5 - 4, w, 8);
  }, { srgb: true });
}
// the lit office wall behind the rooms: one floor is 3 m of texture
function officeWallTex(seed = 9) {
  const r = rng(seed);
  return canvasTex(512, 384, (c, w, h) => {
    c.fillStyle = '#efe2c4'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#7a4c2e'; c.fillRect(0, h * 0.7, w, h * 0.3); // wainscot (bottom 0.9 m)
    c.fillStyle = '#5c3722'; c.fillRect(0, h * 0.69, w, 8);
    for (let i = 0; i < 4; i++) { // filing cabinets, a door, framed things
      const x = 20 + i * 124;
      if (i === 1) { c.fillStyle = '#6a4a32'; c.fillRect(x, h * 0.25, 70, h * 0.75); c.fillStyle = '#e8d8a6'; c.fillRect(x + 12, h * 0.3, 46, 40); c.fillStyle = '#f2b24a'; c.beginPath(); c.arc(x + 58, h * 0.66, 5, 0, TAU); c.fill(); }
      else if (i === 2) { c.fillStyle = '#566b5c'; c.fillRect(x, h * 0.42, 64, h * 0.58); c.fillStyle = '#3f5048'; for (let k = 0; k < 4; k++) c.fillRect(x + 4, h * 0.45 + k * 46, 56, 40); c.fillStyle = '#f2b24a'; for (let k = 0; k < 4; k++) c.fillRect(x + 26, h * 0.47 + k * 46, 12, 5); }
      else { c.fillStyle = '#6a4a32'; c.fillRect(x + 8, h * 0.18, 64, 50); c.fillStyle = ['#8fb0c8', '#d9a45a', '#7c8f7a'][Math.floor(r() * 3)]; c.fillRect(x + 14, h * 0.18 + 6, 52, 38); }
    }
    c.fillStyle = 'rgba(255,240,200,0.25)'; c.fillRect(0, 0, w, h * 0.12);
  }, { repeat: [1, 1] });
}
function flagTex() {
  return canvasTex(380, 200, (c, w, h) => {
    for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4f1ea' : '#b8302e'; c.fillRect(0, (i * h) / 13, w, h / 13 + 1); }
    c.fillStyle = '#26386e'; c.fillRect(0, 0, w * 0.42, (h * 7) / 13);
    c.fillStyle = '#f4f1ea';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { c.beginPath(); c.arc(12 + x * 25, 11 + y * 19, 3.5, 0, TAU); c.fill(); }
  });
}
// steel roller: dark stripes along its length, so it can be seen to roll
function rollerTex() {
  return canvasTex(256, 32, (c, w, h) => {
    c.fillStyle = '#c3c9cb'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3a3c44';
    for (let i = 0; i < 4; i++) c.fillRect(i * 64, 0, 14, h);
  });
}

// ---- geometry helpers ----------------------------------------------------------------
// Many axis-aligned boxes [x0, x1, y0, y1, z0, z1] merged into one geometry with world-scaled planar UVs (tile metres).
export function boxesGeo(list, tile = 2, vOff = 0) {
  const geos = list.filter((b) => b[1] - b[0] > 1e-4 && b[3] - b[2] > 1e-4 && b[5] - b[4] > 1e-4).map(([x0, x1, y0, y1, z0, z1]) => {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return g;
  });
  const m = mergeGeometries(geos);
  const p = m.attributes.position, n = m.attributes.normal, uv = m.attributes.uv;
  const tu = Array.isArray(tile) ? tile[0] : tile, tv = Array.isArray(tile) ? tile[1] : tile;
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (nx > 0.5) uv.setXY(i, z / tu, (y - vOff) / tv);
    else if (ny > 0.5) uv.setXY(i, x / tu, z / tv);
    else uv.setXY(i, x / tu, (y - vOff) / tv);
  }
  return m;
}
// A wall from u0..u1, y0..y1 in a face's own plane (outer surface z = 0, inside z < 0), minus rectangular openings.
function wallWithHoles(u0, u1, y0, y1, holes, z0, z1, out) {
  const xs = [u0, u1];
  for (const h of holes) xs.push(Math.max(u0, h[0]), Math.min(u1, h[1]));
  const X = [...new Set(xs.map((v) => +v.toFixed(5)))].sort((a, b) => a - b);
  for (let i = 0; i < X.length - 1; i++) {
    const a = X[i], b = X[i + 1], mid = (a + b) / 2;
    const hs = holes.filter((h) => h[0] < mid && h[1] > mid).sort((p, q) => p[2] - q[2]);
    let y = y0;
    for (const h of hs) { out.push([a, b, y, Math.max(y, h[2]), z0, z1]); y = Math.max(y, h[3]); }
    out.push([a, b, y, y1, z0, z1]);
  }
}

// The four faces. len is the outside length along the face; the side walls sit between the front and back walls.
export const FACES = [
  { name: 'front', len: B.W, bays: 7, pos: [0, 0, B.D / 2], ry: 0, door: 3 },
  { name: 'right', len: B.D - 2 * B.WT, bays: 5, pos: [B.W / 2, 0, 0], ry: Math.PI / 2 },
  { name: 'back', len: B.W, bays: 7, pos: [0, 0, -B.D / 2], ry: Math.PI },
  { name: 'left', len: B.D - 2 * B.WT, bays: 5, pos: [-B.W / 2, 0, 0], ry: -Math.PI / 2 },
];
export const face = (name) => FACES.find((f) => f.name === name);
// a point in a face's own space (u along it, y up, z out of the wall) -> building space
export function onFace(f, u, y, z, out = new THREE.Vector3()) {
  if (typeof f === 'string') f = face(f);
  out.set(u, y, z).applyAxisAngle(Y, f.ry);
  return out.set(out.x + f.pos[0], out.y + f.pos[1], out.z + f.pos[2]);
}
export const bayU = (f, i) => { if (typeof f === 'string') f = face(f); return -f.len / 2 + (i + 0.5) * (f.len / f.bays); };
// where a worker sits at the desk by window `bay` of floor k on face f: { pos, yaw, desk (writing point), phone }
export function seatAt(fname, bay, k) {
  const f = face(fname), u = bayU(f, bay), y0 = floorY(k);
  return {
    pos: onFace(f, u, y0, -B.WT - 1.32).toArray(), yaw: f.ry,
    desk: onFace(f, u - 0.08, y0 + 0.86, -B.WT - 0.82).toArray(),
    phone: onFace(f, u - 0.42, y0 + 0.9, -B.WT - 0.72).toArray(),
    window: onFace(f, u, y0 + 1.6, 0.1).toArray(),
  };
}

// ---- the building ----------------------------------------------------------------------
// opt: { detail: true (rooms, desks, dressing; false for a model or the x-ray), seed }
// userData: { grill, jacks: [{ g, setLift(lift), lever }], door, threshold, sign, steps }
export function makeBuilding({ detail = true, seed = 2 } = {}) {
  const g = new THREE.Group();
  const brickM = new THREE.MeshPhysicalMaterial({ map: brickTex(seed), roughness: 0.62, clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.9 });
  const stoneM = new THREE.MeshPhysicalMaterial({ map: stoneTex(seed + 1), roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  const trimM = paint(STONE, { roughness: 0.42, clearcoat: 0.5 });
  const sashM = new THREE.MeshStandardMaterial({ map: sashTex(), transparent: false, alphaTest: 0.5, roughness: 0.4, side: THREE.DoubleSide });
  const sashTallM = new THREE.MeshStandardMaterial({ map: sashTex(true), alphaTest: 0.5, roughness: 0.4, side: THREE.DoubleSide });
  const glassM = glass('#cfe6f0', 0.16);
  const ud = { jacks: [] };
  g.userData = ud;

  const stoneBoxes = [], brickBoxes = [], trimBoxes = [];
  for (const f of FACES) {
    const fg = new THREE.Group();
    fg.position.set(...f.pos);
    fg.rotation.y = f.ry;
    g.add(fg);
    const bay = f.len / f.bays, ww = bay * 0.56, wins = [];
    const fb = { stone: [], brick: [] };
    for (let k = 0; k < B.NF; k++) {
      const y0 = floorY(k), h = k ? B.FH : B.GF, sill = k ? 0.85 : 0.9, wh = k ? 1.75 : 2.5;
      const holes = [];
      for (let i = 0; i < f.bays; i++) {
        const u = bayU(f, i);
        if (k === 0 && i === f.door) { holes.push([-1.15, 1.15, 0, 3.2]); continue; }
        holes.push([u - ww / 2, u + ww / 2, y0 + sill, y0 + sill + wh]);
        wins.push({ u, y: y0 + sill, w: ww, h: wh, k });
      }
      wallWithHoles(-f.len / 2, f.len / 2, y0, y0 + h, holes, -B.WT, 0, k ? fb.brick : fb.stone);
    }
    // the parapet above the cornice
    fb.brick.push([-f.len / 2, f.len / 2, B.H + 0.45, B.H + 1.2, -0.3, 0]);
    fg.add(M(boxesGeo(fb.brick, 2), brickM), M(boxesGeo(fb.stone, 2), stoneM));
    // window parts, instanced
    const box = new THREE.BoxGeometry(1, 1, 1), plane = new THREE.PlaneGeometry(1, 1);
    const each = (list, fn) => (i, d) => fn(list[i], d);
    const up = wins.filter((w) => w.k > 0), gf = wins.filter((w) => w.k === 0);
    fg.add(scatter(box, trimM, wins.length, each(wins, (w, d) => { d.position.set(w.u, w.y - 0.06, 0.02); d.scale.set(w.w + 0.26, 0.12, 0.3); }), { cast: true }));
    fg.add(scatter(box, trimM, up.length, each(up, (w, d) => { d.position.set(w.u, w.y + w.h + 0.12, 0.03); d.scale.set(w.w + 0.32, 0.24, 0.12); }), { cast: true }));
    fg.add(scatter(box, paint('#f4ecd6', { roughness: 0.4 }), up.length, each(up, (w, d) => { d.position.set(w.u, w.y + w.h + 0.12, 0.07); d.scale.set(0.26, 0.38, 0.14); }), { cast: true }));
    fg.add(scatter(plane, sashM, up.length, each(up, (w, d) => { d.position.set(w.u, w.y + w.h / 2, -0.13); d.scale.set(w.w, w.h, 1); })));
    fg.add(scatter(plane, sashTallM, gf.length, each(gf, (w, d) => { d.position.set(w.u, w.y + w.h / 2, -0.13); d.scale.set(w.w, w.h, 1); })));
    fg.add(scatter(plane, glassM, wins.length, each(wins, (w, d) => { d.position.set(w.u, w.y + w.h / 2, -0.15); d.scale.set(w.w, w.h, 1); })));
    f.wins = wins;
    if (detail) furnishFace(fg, f, wins);
  }

  // cornice, frieze, string course, parapet cap: perimeter rings that do not overlap at the corners
  const ring = (y0, y1, out, inset, list) => {
    const hw = B.W / 2, hd = B.D / 2;
    list.push([-hw - out, hw + out, y0, y1, hd - inset, hd + out], [-hw - out, hw + out, y0, y1, -hd - out, -hd + inset]);
    list.push([hw - inset, hw + out, y0, y1, -hd + inset, hd - inset], [-hw - out, -hw + inset, y0, y1, -hd + inset, hd - inset]);
  };
  ring(B.H - 0.75, B.H, 0.1, 0.3, trimBoxes); // frieze
  ring(B.H, B.H + 0.45, 0.62, 0.3, trimBoxes); // cornice
  ring(B.GF - 0.05, B.GF + 0.3, 0.14, 0.3, trimBoxes); // string course over the ground floor
  ring(B.H + 1.2, B.H + 1.34, 0.06, 0.36, trimBoxes); // parapet cap
  ring(-0.02, 0.35, 0.08, 0.3, trimBoxes); // plinth course
  // corner quoins, alternating long and short, from the string course to the frieze
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let y = B.GF + 0.35, i = 0; y < B.H - 0.9; y += 0.62, i++) {
    const lx = i % 2 ? 0.95 : 0.5, lz = i % 2 ? 0.5 : 0.95, x0 = sx * B.W / 2, z0 = sz * B.D / 2;
    trimBoxes.push([Math.min(x0 - sx * lx, x0 + sx * 0.05), Math.max(x0 - sx * lx, x0 + sx * 0.05), y, y + 0.52, Math.min(z0 - sz * lz, z0 + sz * 0.05), Math.max(z0 - sz * lz, z0 + sz * 0.05)]);
  }
  g.add(M(boxesGeo(trimBoxes, 2), stoneM));
  // dentils under the cornice
  {
    const spots = [];
    const hw = B.W / 2 + 0.32, hd = B.D / 2 + 0.32;
    for (let x = -hw + 0.2; x <= hw - 0.1; x += 0.36) spots.push([x, hd, 0], [x, -hd, 0]);
    for (let z = -hd + 0.2; z <= hd - 0.1; z += 0.36) spots.push([hw, z, 1], [-hw, z, 1]);
    g.add(scatter(new THREE.BoxGeometry(0.16, 0.2, 0.16), trimM, spots.length, (i, d) => { d.position.set(spots[i][0], B.H - 0.1, spots[i][1]); }, { cast: true }));
    // brackets (modillions) every 1.8 m
    const mods = [];
    for (let x = -hw + 0.6; x <= hw - 0.4; x += 1.8) mods.push([x, hd + 0.12, 0], [x, -hd - 0.12, Math.PI]);
    for (let z = -hd + 0.6; z <= hd - 0.4; z += 1.8) mods.push([hw + 0.12, z, Math.PI / 2], [-hw - 0.12, z, -Math.PI / 2]);
    g.add(scatter(new THREE.BoxGeometry(0.22, 0.32, 0.5), trimM, mods.length, (i, d) => { d.position.set(mods[i][0], B.H - 0.12, mods[i][1]); d.rotation.y = mods[i][2]; }, { cast: true }));
  }

  // floors (top = floor, underside = a lit ceiling), the roof, and the lit core
  const floorM = mapped(plankTex('#8b6a48', seed + 4, 8, [6, 4]), 0.6);
  const ceilM = new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.9, emissive: '#ffe7bf', emissiveIntensity: 0.32 });
  const edgeM = matte('#6d625a', 0.9);
  for (let k = 0; k <= B.NF; k++) {
    const y = k === B.NF ? B.H + 0.3 : floorY(k);
    const top = k === B.NF ? matte('#4a4450', 0.85) : floorM;
    g.add(M(new THREE.BoxGeometry(B.W - 2 * B.WT + 0.02, 0.26, B.D - 2 * B.WT + 0.02), [edgeM, edgeM, top, ceilM, edgeM, edgeM], { at: [0, y - 0.13, 0], cast: k === B.NF }));
  }
  const coreTex = officeWallTex(seed + 7);
  const coreM = new THREE.MeshStandardMaterial({ map: coreTex, emissive: '#ffffff', emissiveMap: coreTex, emissiveIntensity: 0.42, roughness: 0.9 });
  const cw = B.W / 2 - B.CORE, cd = B.D / 2 - B.CORE;
  g.add(M(boxesGeo([[-cw, cw, 0, B.H, -cd, cd]], [4, 3], B.GF), coreM, { cast: false }));

  // ---- the entrance: brass-framed doors standing open, a canopy, lamps, a plaque, the steps (before the move) ----
  const front = face('front');
  const door = new THREE.Group();
  onFace(front, 0, 0, 0, door.position);
  g.add(door);
  const brassM = brass(0.22);
  door.add(M(rbox(2.5, 0.16, 0.3, 0.03), brassM, { at: [0, 3.25, -0.12] }));
  for (const s of [-1, 1]) door.add(M(rbox(0.14, 3.25, 0.3, 0.03), brassM, { at: [s * 1.2, 1.62, -0.12] }));
  door.add(M(new THREE.PlaneGeometry(2.25, 0.62), glassM, { at: [0, 2.85, -0.16], cast: false }));
  door.add(M(rbox(2.3, 0.07, 0.14, 0.01), brassM, { at: [0, 2.52, -0.14] }));
  const leafM = paint('#2c4a3e', { roughness: 0.35 });
  for (const s of [-1, 1]) {
    const leaf = new THREE.Group();
    leaf.position.set(s * 1.1, 0, -0.2);
    leaf.rotation.y = s * -1.25; // swung into the lobby
    const lf = new THREE.Group();
    lf.position.x = -s * 0.53;
    lf.add(M(rbox(1.06, 2.45, 0.07, 0.02), leafM, { at: [0, 1.25, 0] }));
    lf.add(M(new THREE.PlaneGeometry(0.7, 1.2), glassM, { at: [0, 1.62, 0.04], cast: false }));
    lf.add(M(rbox(0.9, 0.18, 0.09, 0.02), brassM, { at: [0, 0.12, 0] }), M(cyl(0.025, 0.5, 10), brassM, { at: [-s * 0.38, 1.15, 0.07] }));
    leaf.add(lf);
    door.add(leaf);
  }
  // canopy on two brass rods, with a brass edge
  door.add(M(rbox(3.4, 0.16, 1.5, 0.04), paint('#2c4a3e', { roughness: 0.4 }), { at: [0, 3.52, 0.72] }));
  door.add(M(rbox(3.44, 0.06, 1.54, 0.02), brassM, { at: [0, 3.62, 0.72] }));
  for (const s of [-1, 1]) door.add(M(pipe([[s * 1.6, 3.6, 1.4], [s * 1.6, 4.9, 0.02]], 0.025, 6, 4), brassM));
  // lamps either side
  for (const s of [-1, 1]) {
    const l = G(M(pipe([[0, 0, 0], [0, 0.06, 0.25], [0, 0.0, 0.42]], 0.022, 6, 12), brassM), M(lathe([[0.02, 0.2], [0.12, 0.12], [0.13, -0.12], [0.06, -0.2], [0.02, -0.24]], 16), glow('#ffe0a6', 1.8), { at: [0, -0.12, 0.42], cast: false }), M(lathe([[0.0, 0.24], [0.14, 0.2], [0.15, 0.17]], 16), brassM, { at: [0, -0.12, 0.42] }));
    l.position.set(s * 1.75, 2.75, 0);
    door.add(l);
  }
  // the plaque by the door
  door.add(M(new THREE.PlaneGeometry(0.5, 0.36), mapped(signTex(['INDIANA BELL', 'TELEPHONE CO.'], { w: 256, h: 184, bg: '#c89a3e', fg: '#3a2a14', border: '#7a5a20' }), 0.3, { metalness: 0.7 }), { at: [-2.1, 1.6, 0.012], cast: false }));
  // the threshold slab the walkway hinges on
  door.add(M(rbox(2.9, 0.12, 0.75, 0.02), trimM, { at: [0, -0.04, 0.38] }));
  ud.door = door;
  ud.threshold = onFace(front, 0, 0, 0.75).toArray();
  // the sign band over the ground floor
  const signM = mapped(signTex(['INDIANA BELL TELEPHONE COMPANY'], { w: 2048, h: 128, bg: STONE, fg: '#2a2430', border: null, pad: 0.1 }), 0.5);
  g.add(M(new THREE.PlaneGeometry(15, 0.4), signM, { at: [0, B.GF + 0.125, B.D / 2 + 0.145], cast: false }));
  ud.sign = [0, B.GF + 0.125, B.D / 2 + 0.15];
  // copper drainpipes at the two front corners, with brackets and a hopper head
  for (const s of [-1, 1]) {
    const x = s * (B.W / 2 - 0.7), z = B.D / 2 + 0.14;
    g.add(M(cyl(0.075, B.H - 0.2, 12), copper(0.32), { at: [x, (B.H - 0.2) / 2 + 0.1, z] }));
    g.add(M(rbox(0.32, 0.36, 0.3, 0.04), copper(0.3), { at: [x, B.H - 0.85, z] }));
    for (let y = 1.5; y < B.H - 1; y += 3) g.add(M(rbox(0.22, 0.06, 0.16, 0.01), copper(0.3), { at: [x, y, z - 0.05] }));
  }

  // ---- the roof: flag, water tank, lift house, chimney ----
  if (detail) {
    const roofY = B.H + 0.3;
    const penthouse = M(boxesGeo([[-2.2, 2.2, 0, 3.2, -1.6, 1.6]], 2), brickM, { at: [-6, roofY, -2] });
    g.add(penthouse, M(rbox(4.7, 0.25, 3.5, 0.03), trimM, { at: [-6, roofY + 3.25, -2] }));
    const tank = new THREE.Group();
    tank.position.set(6.5, roofY, -3);
    for (const x of [-1, 1]) for (const z of [-1, 1]) tank.add(M(cyl(0.08, 2.6, 8), iron(), { at: [x * 1.0, 1.3, z * 1.0] }));
    tank.add(M(lathe([[0, 0], [1.45, 0], [1.4, 2.4], [0, 2.4]], 28), mapped(plankTex('#9a7350', 21, 18, [3, 1]), 0.85), { at: [0, 2.6, 0] }));
    for (const y of [0.4, 1.2, 2.0]) tank.add(M(new THREE.TorusGeometry(1.44 - y * 0.02, 0.03, 6, 32), steel(0.4), { at: [0, 2.6 + y, 0], rot: [Math.PI / 2, 0, 0] }));
    tank.add(M(new THREE.ConeGeometry(1.6, 1.0, 28), paint('#3f5a4c', { roughness: 0.5 }), { at: [0, 5.5, 0] }));
    g.add(tank);
    g.add(M(boxesGeo([[0, 1.0, 0, 2.2, 0, 1.0]], 2), brickM, { at: [2, roofY, -5.5] }));
    // flagpole over the entrance
    const pole = G(M(cyl(0.06, 7, 10, 0.04), paint('#f1ece0', { roughness: 0.3 }), { at: [0, 3.5, 0] }), M(new THREE.SphereGeometry(0.13, 14, 10), brass(0.15), { at: [0, 7.05, 0] }));
    const flagG = new THREE.PlaneGeometry(2.6, 1.4, 16, 4);
    const fp = flagG.attributes.position;
    for (let i = 0; i < fp.count; i++) { const x = fp.getX(i) + 1.3; fp.setZ(i, Math.sin(x * 2.2) * 0.12 * x * 0.5); fp.setY(i, fp.getY(i) - x * 0.06); }
    flagG.computeVertexNormals();
    pole.add(M(flagG, matte('#ffffff', 0.8, { map: flagTex(), side: THREE.DoubleSide }), { at: [1.36, 6.15, 0] }));
    pole.position.set(0, roofY, B.D / 2 - 1.2);
    g.add(pole);
  }

  // ---- underneath: the riveted steel grillage the building rides on ----
  const grill = new THREE.Group();
  const oxide = paint('#7c3a2b', { roughness: 0.55, clearcoat: 0.3 });
  const gb = [];
  const gy0 = -B.GRILL, gy1 = 0;
  for (const z of [-B.D / 2 + 0.2, -4, 0, 4, B.D / 2 - 0.2]) gb.push([-B.W / 2 + 0.05, B.W / 2 - 0.05, gy0, gy1, z - 0.18, z + 0.18]);
  for (const x of [-B.W / 2 + 0.2, -6, 0, 6, B.W / 2 - 0.2]) gb.push([x - 0.18, x + 0.18, gy0 + 0.01, gy1 - 0.01, -B.D / 2 + 0.38, B.D / 2 - 0.38]);
  grill.add(M(boxesGeo(gb, 1), oxide));
  // a flange lip along the outer beams and rivets on them
  const spots = [];
  const lip = [];
  for (const s of [-1, 1]) {
    lip.push([-B.W / 2, B.W / 2, gy0 - 0.03, gy0 + 0.03, s * (B.D / 2 - 0.2) - 0.24, s * (B.D / 2 - 0.2) + 0.24]);
    lip.push([s * (B.W / 2 - 0.2) - 0.24, s * (B.W / 2 - 0.2) + 0.24, gy0 - 0.03, gy0 + 0.03, -B.D / 2 + 0.44, B.D / 2 - 0.44]);
    rivetLine(new THREE.Vector3(-B.W / 2 + 0.2, -0.08, s * (B.D / 2 + 0.0)), new THREE.Vector3(B.W / 2 - 0.2, -0.08, s * (B.D / 2 + 0.0)), 70, new THREE.Vector3(0, 0, s), spots);
    rivetLine(new THREE.Vector3(-B.W / 2 + 0.2, -0.27, s * (B.D / 2 + 0.0)), new THREE.Vector3(B.W / 2 - 0.2, -0.27, s * (B.D / 2 + 0.0)), 70, new THREE.Vector3(0, 0, s), spots);
    rivetLine(new THREE.Vector3(s * B.W / 2, -0.08, -B.D / 2 + 0.2), new THREE.Vector3(s * B.W / 2, -0.08, B.D / 2 - 0.2), 46, new THREE.Vector3(s, 0, 0), spots);
    rivetLine(new THREE.Vector3(s * B.W / 2, -0.27, -B.D / 2 + 0.2), new THREE.Vector3(s * B.W / 2, -0.27, B.D / 2 - 0.2), 46, new THREE.Vector3(s, 0, 0), spots);
  }
  grill.add(M(boxesGeo(lip, 1), oxide), rivets(spots, 0.028, steel(0.3)));
  g.add(grill);
  ud.grill = grill;

  // ---- lift jacks round the edge (they stand on timber blocks on the ground; ground is at y = -lift here) ----
  if (detail) {
    const jackBlue = paint('#2f6fa8', { roughness: 0.32 });
    const cribM = mapped(plankTex('#9a7a52', 14, 4), 0.85);
    const spotsJ = [];
    for (const x of [-9, -3, 3, 9]) spotsJ.push({ p: [x, B.D / 2 - 0.55], face: 'front' }, { p: [x, -B.D / 2 + 0.55], face: 'back' });
    for (const z of [-4.5, 0, 4.5]) spotsJ.push({ p: [B.W / 2 - 0.55, z], face: 'right' }, { p: [-B.W / 2 + 0.55, z], face: 'left' });
    for (const s of spotsJ) {
      const j = new THREE.Group();
      j.position.set(s.p[0], 0, s.p[1]);
      const crib = G();
      for (let i = 0; i < 3; i++) crib.add(M(rbox(0.8, 0.15, 0.22, 0.02), cribM, { at: [0, 0.075 + i * 0.15, (i % 2 ? 0 : 0.24) - 0.12], rot: [0, i % 2 ? Math.PI / 2 : 0, 0] }), M(rbox(0.8, 0.15, 0.22, 0.02), cribM, { at: [0, 0.075 + i * 0.15, (i % 2 ? 0 : -0.24) + 0.12], rot: [0, i % 2 ? Math.PI / 2 : 0, 0] }));
      const body = G(M(cyl(0.2, 0.42, 20), jackBlue, { at: [0, 0.21, 0] }), M(new THREE.TorusGeometry(0.2, 0.025, 6, 20), brass(0.25), { at: [0, 0.38, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.26, 0.05, 20), steel(0.35), { at: [0, 0.025, 0] }));
      const socket = M(rbox(0.12, 0.12, 0.16, 0.02), steel(0.3), { at: [0, 0.3, 0.24] });
      body.add(socket);
      const ram = M(cyl(0.11, 1, 16), steel(0.18));
      const cap = M(cyl(0.2, 0.06, 16), steel(0.3));
      // the pump lever: pivots at the socket; lever.rotation.x lifts it
      const lever = new THREE.Group();
      lever.position.set(0, 0.32, 0.3);
      lever.add(M(cyl(0.022, 0.95, 8), steel(0.25), { at: [0, 0, 0.47], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.035, 0.18, 8), matte('#2a2026', 0.6), { at: [0, 0, 0.9], rot: [Math.PI / 2, 0, 0] }));
      body.add(lever);
      j.add(crib, body, ram, cap);
      // face the jack's lever outward
      j.rotation.y = face(s.face).ry;
      j.position.set(s.p[0], 0, s.p[1]);
      const rec = {
        g: j, lever, face: s.face, at: s.p,
        setLift(lift) {
          crib.position.y = body.position.y = -lift;
          body.position.y = -lift + 0.45;
          const top = -B.GRILL - 0.03, bot = body.position.y + 0.42;
          ram.scale.set(1, Math.max(0.02, top - bot), 1);
          ram.position.y = (top + bot) / 2;
          cap.position.y = top - 0.03;
        },
        // the lever grip, in building space, for a hand to hold
        grip(out = new THREE.Vector3()) { j.updateMatrix(); body.updateMatrix(); lever.updateMatrix(); return out.set(0, 0, 0.9).applyMatrix4(lever.matrix).applyMatrix4(body.matrix).applyMatrix4(j.matrix); },
      };
      rec.setLift(B.LIFT);
      g.add(j);
      ud.jacks.push(rec);
    }
  }
  return g;
}

// Rooms behind the windows of one face: desks with lamps, chairs, paper, ceiling lights.
function furnishFace(fg, f, wins) {
  const inside = wins.filter((w) => !(w.k === 0 && Math.abs(w.u) < 1.6));
  const box = new THREE.BoxGeometry(1, 1, 1);
  const deskM = paint('#6a4026', { roughness: 0.45, clearcoat: 0.4 });
  const put = (mat, fn, cast = false) => fg.add(scatter(box, mat, inside.length, (i, d) => fn(inside[i], d, floorY(inside[i].k)), { cast }));
  put(deskM, (w, d, y0) => { d.position.set(w.u, y0 + 0.82, -B.WT - 0.8); d.scale.set(1.2, 0.06, 0.62); }, true);
  put(deskM, (w, d, y0) => { d.position.set(w.u + 0.36, y0 + 0.4, -B.WT - 0.8); d.scale.set(0.42, 0.8, 0.56); });
  put(matte('#f2ecdc', 0.8), (w, d, y0) => { d.position.set(w.u - 0.05, y0 + 0.858, -B.WT - 0.82); d.scale.set(0.3, 0.012, 0.22); d.rotation.y = 0.2 * Math.sin(w.u * 3 + w.k); });
  put(matte('#3a2e2a', 0.7), (w, d, y0) => { d.position.set(w.u, y0 + 0.5, -B.WT - 1.38); d.scale.set(0.46, 0.06, 0.44); });
  put(matte('#3a2e2a', 0.7), (w, d, y0) => { d.position.set(w.u, y0 + 0.8, -B.WT - 1.62); d.scale.set(0.44, 0.52, 0.05); });
  // green banker's lamps, lit, and their brass stems
  fg.add(scatter(new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, Math.PI / 2), glow('#38c070', 1.6), inside.length, (i, d) => { const w = inside[i]; d.position.set(w.u - 0.42, floorY(w.k) + 1.12, -B.WT - 0.62); d.scale.set(0.16, 0.08, 0.1); }));
  fg.add(scatter(new THREE.CylinderGeometry(1, 1, 1, 8), brass(0.25), inside.length, (i, d) => { const w = inside[i]; d.position.set(w.u - 0.42, floorY(w.k) + 0.98, -B.WT - 0.62); d.scale.set(0.02, 0.26, 0.02); }));
  // a ceiling globe over every window bay
  fg.add(scatter(new THREE.SphereGeometry(1, 12, 8), glow('#fff0c8', 1.9), inside.length, (i, d) => { const w = inside[i]; d.position.set(w.u, floorY(w.k) + (w.k ? B.FH : B.GF) - 0.42, -B.WT - 1.7); d.scale.setScalar(0.17); }));
  // filing cabinets between some windows
  const cab = inside.filter((w, i) => i % 3 === 1);
  fg.add(scatter(box, paint('#566b5c', { roughness: 0.45 }), cab.length, (i, d) => { const w = cab[i]; d.position.set(w.u + (f.len / f.bays) / 2, floorY(w.k) + 0.65, -B.WT - 0.35); d.scale.set(0.5, 1.3, 0.55); }));
}

// ---- the ring runways, cribbing and rollers (place space, on the ground) ----
// update(psi): psi = the building's turn; the rollers turn half as far and spin as they roll.
export function makeUnder({ seed = 4 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const cribM = mapped(plankTex('#9a7a52', 17, 4), 0.85), cribM2 = mapped(plankTex('#8a6a46', 18, 4), 0.85);
  const railM = new THREE.MeshStandardMaterial({ color: '#4a4c56', roughness: 0.35, metalness: 0.85 });
  const rollM = new THREE.MeshStandardMaterial({ map: rollerTex(), roughness: 0.25, metalness: 0.95 });
  const rollers = [];
  for (const R of RINGS) {
    // cribbing: crossed timber pairs every 1.1 m round the ring
    const n = Math.round((TAU * R) / 1.1);
    const box = new THREE.BoxGeometry(1, 1, 1);
    for (let layer = 0; layer < 3; layer++) {
      g.add(scatter(box, layer % 2 ? cribM : cribM2, n * 2, (i, d) => {
        const a = ((Math.floor(i / 2) + 0.5) / n) * TAU + (r() - 0.5) * 0.02, side = i % 2 ? 1 : -1;
        const radial = layer % 2 === 0;
        const off = side * 0.28;
        d.position.set(Math.sin(a) * (R + (radial ? 0 : off)), 0.075 + layer * 0.15, Math.cos(a) * (R + (radial ? 0 : off)));
        if (radial) { d.position.x += Math.cos(a) * off; d.position.z -= Math.sin(a) * off; }
        d.rotation.y = a + (radial ? 0 : Math.PI / 2);
        d.scale.set(0.2, 0.15, 0.9);
      }, { cast: true }));
    }
    // the runway: a steel ring beam with a flange
    g.add(M(lathe([[R - 0.22, 0.45], [R + 0.22, 0.45], [R + 0.22, 0.5], [R + 0.06, 0.5], [R + 0.06, 0.7], [R + 0.2, 0.7], [R + 0.2, B.RAIL], [R - 0.2, B.RAIL], [R - 0.2, 0.7], [R - 0.06, 0.7], [R - 0.06, 0.5], [R - 0.22, 0.5], [R - 0.22, 0.45]], 120), railM));
    // rollers: radial, between the runway and the grillage
    const nr = Math.round((TAU * R) / 0.62);
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(B.ROLL_R, B.ROLL_R, 0.9, 16), rollM, nr);
    im.castShadow = true; im.receiveShadow = true;
    g.add(im);
    rollers.push({ im, R, n: nr });
  }
  const d = new THREE.Object3D(), q = new THREE.Quaternion(), qs = new THREE.Quaternion(), rad = new THREE.Vector3();
  function update(psi) {
    for (const ro of rollers) {
      const spin = (psi * ro.R) / (2 * B.ROLL_R);
      for (let i = 0; i < ro.n; i++) {
        const a = (i / ro.n) * TAU + psi / 2;
        rad.set(Math.sin(a), 0, Math.cos(a));
        d.position.set(rad.x * ro.R, B.RAIL + B.ROLL_R, rad.z * ro.R);
        q.setFromUnitVectors(Y, rad);
        qs.setFromAxisAngle(Y, spin);
        d.quaternion.copy(q).multiply(qs);
        d.scale.set(1, 1, 1);
        d.updateMatrix();
        ro.im.setMatrixAt(i, d.matrix);
      }
      ro.im.instanceMatrix.needsUpdate = true;
    }
  }
  update(0);
  return { g, update };
}

// ---- the walkway: a plank ramp hinged at the front door, its wheeled foot riding a curved plank walk ----
// Built in building space (add it to the building). Returns { g, foot: [x, y, z] building space, at(k) point along it }.
export function makeWalkway() {
  const g = new THREE.Group();
  const th = face('front');
  const top = onFace(th, 0, 0, 0.75), len = 4.2, foot = top.clone().add(new THREE.Vector3(0, -B.LIFT, len));
  const deck = mapped(plankTex('#a8865a', 23, 7, [1, 3]), 0.85);
  const ramp = new THREE.Group();
  ramp.position.copy(top);
  const slope = Math.atan2(B.LIFT, len), L = Math.hypot(B.LIFT, len);
  ramp.rotation.x = slope;
  ramp.add(M(rbox(1.9, 0.1, L, 0.02), deck, { at: [0, -0.05, L / 2] }));
  for (let i = 0; i < 9; i++) ramp.add(M(rbox(1.9, 0.03, 0.05, 0.01), matte('#6a5038', 0.8), { at: [0, 0.01, 0.3 + i * (L - 0.5) / 8] })); // cleats
  const rail = paint('#2c4a3e', { roughness: 0.4 });
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 4; i++) ramp.add(M(cyl(0.03, 1.0, 8), rail, { at: [s * 0.9, 0.5, 0.15 + (i * (L - 0.3)) / 4], rot: [-slope, 0, 0] }));
    ramp.add(M(pipe([[s * 0.9, 1.0, 0.0], [s * 0.9, 1.0, L - 0.1]], 0.035, 8, 4), rail));
    ramp.add(M(pipe([[s * 0.9, 0.55, 0.0], [s * 0.9, 0.55, L - 0.1]], 0.025, 8, 4), rail));
    ramp.add(M(cyl(0.07, 0.3, 12), brass(0.2), { at: [s * 0.7, -0.05, 0.02], rot: [0, 0, Math.PI / 2] })); // hinge knuckles
  }
  g.add(ramp);
  // the wheeled foot
  const wheelM = matte('#1c1b20', 0.7);
  for (const s of [-1, 1]) {
    g.add(M(new THREE.TorusGeometry(0.14, 0.05, 8, 18), wheelM, { at: [foot.x + s * 0.8, foot.y + 0.19, foot.z - 0.05], rot: [0, Math.PI / 2, 0] }));
    g.add(M(cyl(0.06, 0.08, 12), brass(0.2), { at: [foot.x + s * 0.8, foot.y + 0.19, foot.z - 0.05], rot: [0, 0, Math.PI / 2] }));
  }
  g.add(M(rbox(1.9, 0.12, 0.3, 0.02), steel(0.4), { at: [foot.x, foot.y + 0.2, foot.z - 0.12] }));
  const along = (k) => top.clone().lerp(foot, k).add(new THREE.Vector3(0, 0.0, 0)).toArray();
  return { g, top: top.toArray(), foot: foot.toArray(), along };
}

// ---- a flexible pipe or cable from a street main to the building: it hangs in a slack loop that pays out as the
// building turns away. from: place-space point; attach: building-space point. update(buildingObject) rebuilds it.
export function makeHose({ attach, color = '#20242c', r = 0.07, slack = 1.6, coil = 0.25, metalic = false, seed = 1, mat: given = null } = {}) {
  const mat = given || (metalic ? metal(color, 0.3) : new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 }));
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const P0 = new THREE.Vector3(), A = new THREE.Vector3(...attach), P1 = new THREE.Vector3(), Q = new THREE.Vector3(), o = new THREE.Object3D();
  const pts = [];
  for (let i = 0; i < 26; i++) pts.push(new THREE.Vector3());
  const side = new THREE.Vector3();
  // from: the main (place space); psi0, lift0: the building's pose when the line was laid, which fixes its length
  function update(bld, from, psi0 = 0, lift0 = B.LIFT, sl = null) {
    P0.set(...from);
    o.position.set(0, lift0, 0); o.rotation.set(0, psi0, 0); o.updateMatrix();
    const L = P0.distanceTo(Q.copy(A).applyMatrix4(o.matrix)) * (sl ?? slack);
    bld.updateMatrix();
    P1.copy(A).applyMatrix4(bld.matrix);
    const d = P0.distanceTo(P1);
    const extra = Math.max(0, L - d);
    const sag = Math.sqrt((3 / 8) * d * extra);
    side.subVectors(P1, P0).cross(Y).normalize();
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const p = pts[i].lerpVectors(P0, P1, u);
      const s = Math.sin(Math.PI * u);
      p.y -= sag * s * 0.9;
      p.addScaledVector(side, Math.sin(u * Math.PI * 3 + seed) * coil * Math.min(1, extra / (d + 0.5)) * 3 * s);
      p.y = Math.max(p.y, r + 0.01);
    }
    pts[n - 1].copy(P1);
    mesh.geometry.dispose();
    mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4), 80, r, 8, false);
    return P1;
  }
  return { mesh, update };
}
// the cast-iron cover and collar of a street main
export function manhole(r0 = 0.45) {
  return G(M(cyl(r0, 0.06, 28), iron(0.5), { at: [0, 0.03, 0] }), M(new THREE.TorusGeometry(r0, 0.04, 6, 28), steel(0.5), { at: [0, 0.06, 0], rot: [Math.PI / 2, 0, 0] }));
}
