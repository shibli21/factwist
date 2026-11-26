// 011: the yakhchal and everything round it, used by the site, the market and the reveal.
//   makeDome({ cut })      the stepped mud-brick cone over the ice pit: plinth, steps, two wooden doors, a vent cap,
//                          putlog sticks, drain spouts, a ladder, a sign. cut: the back half only, with the cut faces.
//   makeWall(len, h)       the long shade wall in segments that can rise one after another (setRise)
//   makePond(len, w)       a long shallow pond: mud kerbs, water that can spread (setWater), an ice sheet of tiles
//   makeQanat()            the tunnel mouth, the open channel and the wooden sluice gate
//   props: shovel, pole, iceBlock, coin, fan, lantern, basket, jar, strawBale, palm, brickRows, cart, shaftMound
// Everything is geometry and canvas textures made in code. Pure functions of t where anything moves.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, copper, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, scatter, plankTex, signTex } from '@kit/toy/parts.js';

export const SAND = '#dcc097', MUD = '#b08868', MUD_DARK = '#94683f', STRAW = '#e2c06a', ICE = '#cfeaf6';

// ---- textures -------------------------------------------------------------------
// Mud plaster over sun-dried brick: faint courses with staggered joints, straw flecks, darker damp patches and
// rain streaks. One tile is 2 m square.
const texCache = new Map();
export function adobeTex(seed = 1, base = MUD, repeat = [1, 1]) {
  const k = seed + base;
  if (!texCache.has(k)) {
    const r = rng(seed), col = new THREE.Color();
    texCache.set(k, canvasTex(512, 512, (c, w, h) => {
      col.set(base).offsetHSL(0, -0.05, -0.1);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(0, 0, w, h); // the mortar
      const bh = 43, bw = 128;
      for (let row = 0; row * bh < h; row++) {
        const off = (row % 2) * bw * 0.5 + (r() - 0.5) * 20;
        for (let x = -bw; x < w + bw; x += bw) {
          col.set(base).offsetHSL((r() - 0.5) * 0.01, (r() - 0.5) * 0.04, (r() - 0.5) * 0.05);
          c.fillStyle = '#' + col.getHexString();
          c.beginPath(); c.roundRect(x + off + 2, row * bh + 2, bw - 4, bh - 4, 6); c.fill();
        }
      }
      // a thin wash of plaster over the bricks, thicker in patches
      for (let i = 0; i < 26; i++) {
        col.set(base).offsetHSL(0, -0.04, 0.03 + r() * 0.04);
        c.fillStyle = `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},${0.08 + r() * 0.1})`;
        c.beginPath(); c.ellipse(r() * w, r() * h, 40 + r() * 90, 26 + r() * 60, r() * 3, 0, 6.283); c.fill();
      }
      for (let i = 0; i < 900; i++) { // straw flecks
        c.strokeStyle = `rgba(${226 + r() * 20},${190 + r() * 30},${110 + r() * 30},${0.35 + r() * 0.4})`;
        c.lineWidth = 1.4;
        const x = r() * w, y = r() * h, a = r() * 6.283, l = 3 + r() * 7;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
      }
      for (let i = 0; i < 8; i++) { // rain streaks
        const x = r() * w, g2 = c.createLinearGradient(0, 0, 0, h * 0.6);
        g2.addColorStop(0, 'rgba(70,45,30,0.18)'); g2.addColorStop(1, 'rgba(70,45,30,0)');
        c.fillStyle = g2; c.fillRect(x, 0, 6 + r() * 10, h * 0.6);
      }
    }, { repeat }));
  }
  const t = texCache.get(k).clone();
  t.repeat.set(repeat[0], repeat[1]);
  t.needsUpdate = true;
  return t;
}
export function sandTex(seed = 2, base = SAND, repeat = [60, 60]) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { // soft mottling
      col.set(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.1, (r() - 0.5) * 0.08);
      c.fillStyle = `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.14)`;
      c.beginPath(); c.ellipse(r() * w, r() * h, 30 + r() * 80, 20 + r() * 50, r() * 3, 0, 6.283); c.fill();
    }
    c.lineWidth = 2.2; // wind ripples
    for (let i = 0; i < 34; i++) {
      const y = r() * h, x = r() * w, l = 80 + r() * 160;
      c.strokeStyle = `rgba(150,110,70,${0.06 + r() * 0.07})`;
      c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y - 8, x + l * 0.7, y + 8, x + l, y); c.stroke();
    }
    for (let i = 0; i < 4000; i++) { const v = r(); c.fillStyle = v > 0.5 ? 'rgba(255,240,210,0.35)' : 'rgba(120,80,50,0.25)'; c.fillRect(r() * w, r() * h, 1.6, 1.6); }
  }, { repeat });
}
export function iceTex(seed = 3) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#e9f7fc'); g.addColorStop(0.5, '#c4e4f2'); g.addColorStop(1, '#ddf1f8');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.3})`; c.beginPath(); c.ellipse(r() * w, r() * h, 10 + r() * 50, 4 + r() * 16, r() * 3, 0, 6.283); c.fill(); }
    c.strokeStyle = 'rgba(120,170,200,0.45)'; c.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) { let x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; c.lineTo(x, y); } c.stroke(); }
  });
}
const strawTex = () => canvasTex(256, 256, (c, w, h) => {
  const r = rng(5);
  c.fillStyle = '#d9b45e'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { c.strokeStyle = r() > 0.5 ? 'rgba(250,225,140,0.8)' : 'rgba(160,120,50,0.6)'; c.lineWidth = 1.5; const x = r() * w, y = r() * h, a = (r() - 0.5) * 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); c.stroke(); }
});

// ---- materials -------------------------------------------------------------------
export const mudMat = (seed = 1, rep = [1, 1], base = MUD) => mapped(adobeTex(seed, base, rep), 0.93);
export const iceMat = () => new THREE.MeshPhysicalMaterial({ color: '#d6f0fa', roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.6, emissive: '#6fb6d8', emissiveIntensity: 0.12, transparent: true, opacity: 0.94 });
const WOOD = '#8a5a34';

// ---- the dome -------------------------------------------------------------------
export const DOME = { R: 6.5, H: 12.2, steps: 11, thick0: 2.1, thick1: 0.5 };
const domeR = (y) => DOME.R * (1 - Math.pow(Math.min(1, y / DOME.H), 1.55)) + 0.35 * Math.min(1, y / DOME.H);
const domeIn = (y) => Math.max(0.15, domeR(y) - (DOME.thick0 + (DOME.thick1 - DOME.thick0) * Math.min(1, y / (DOME.H * 0.92))));
function outerProfile() {
  const pts = [[DOME.R + 0.4, 0], [DOME.R + 0.4, 0.5], [DOME.R + 0.05, 0.5]]; // a low plinth ring round the base
  const n = DOME.steps;
  for (let i = 0; i < n; i++) {
    const y0 = 0.5 + ((DOME.H - 0.5) * i) / n, y1 = 0.5 + ((DOME.H - 0.5) * (i + 1)) / n;
    pts.push([domeR(y0), y0 + 0.01], [domeR(y0) - 0.06, y1], [domeR(y1), y1 + 0.005]);
  }
  pts.push([0.45, DOME.H + 0.02], [0.45, DOME.H + 0.03]);
  return pts;
}
// door: a wooden double door in a brick arch. Returns { g, leaves: [left, right] } (leaves swing about their hinges)
export function makeDoor(w = 1.5, h = 2.2) {
  const g = new THREE.Group();
  const frame = mapped(plankTex('#6e4127', 21, 3), 0.75);
  const arch = new THREE.Shape();
  arch.moveTo(-w / 2 - 0.45, 0); arch.lineTo(-w / 2 - 0.45, h); arch.absarc(0, h, w / 2 + 0.45, Math.PI, 0, true); arch.lineTo(w / 2 + 0.45, 0); arch.lineTo(w / 2, 0); arch.lineTo(w / 2, h); arch.absarc(0, h, w / 2, 0, Math.PI, false); arch.lineTo(-w / 2, 0); arch.closePath();
  g.add(M(new THREE.ExtrudeGeometry(arch, { depth: 0.35, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 18 }), mudMat(4, [0.6, 0.6], '#c79a68'), { at: [0, 0, -0.1] }));
  g.add(M(new THREE.CircleGeometry(w / 2, 20, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#1b1214' }), { at: [0, h, 0.02], cast: false })); // dark over the leaves
  g.add(M(rbox(w + 0.2, 0.14, 0.4, 0.02), frame, { at: [0, 0.07, 0.05] })); // threshold
  const leaves = [-1, 1].map((s) => {
    const hinge = new THREE.Group();
    hinge.position.set(s * w / 2, 0, 0.12);
    const leaf = M(rbox(w / 2 - 0.03, h - 0.06, 0.1, 0.015), mapped(plankTex('#8a5a34', 30 + s, 4), 0.7), { at: [-s * (w / 4), h / 2, 0] });
    for (const y of [0.35, h / 2, h - 0.4]) leaf.add(M(rbox(w / 2 - 0.05, 0.08, 0.04, 0.01), iron(), { at: [0, y - h / 2, 0.06] })); // iron straps
    for (let i = 0; i < 6; i++) leaf.add(M(new THREE.SphereGeometry(0.025, 8, 6), brass(0.25), { at: [(i % 2 ? 0.18 : -0.18) * w / 1.5, (Math.floor(i / 2) - 1) * 0.55, 0.075], cast: false })); // studs
    leaf.add(M(new THREE.TorusGeometry(0.07, 0.014, 8, 16), brass(0.2), { at: [-s * (w / 4 - 0.12), 0, 0.09] })); // ring pull, by the seam
    hinge.add(leaf);
    g.add(hinge);
    return hinge;
  });
  return { g, leaves };
}
// The dome. o: { cut: true for the back half only with the cut faces showing, sign: true }
export function makeDome(o = {}) {
  const g = new THREE.Group();
  const pts = outerProfile(), half = !!o.cut;
  const geo = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 56, half ? Math.PI / 2 : 0, half ? Math.PI : Math.PI * 2);
  // UVs: wrap the brick texture round the dome so courses stay level
  const uv = geo.attributes.uv, pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) { uv.setX(i, uv.getX(i) * 18 * (half ? 0.5 : 1)); uv.setY(i, pos.getY(i) / 2); }
  geo.computeVertexNormals();
  const mat = mudMat(2, [1, 1]);
  mat.side = half ? THREE.DoubleSide : THREE.FrontSide;
  g.add(M(geo, mat));
  // vent cap on the top
  g.add(M(lathe([[0.5, 0], [0.5, 0.7], [0.62, 0.72], [0.62, 0.86], [0, 0.9]], 20), mudMat(3, [0.5, 0.5], MUD_DARK), { at: [0, DOME.H, 0] }));
  // putlog sticks: short wooden poles sticking out of the steps (left from the building)
  const stick = new THREE.CylinderGeometry(0.06, 0.06, 0.7, 6);
  stick.rotateZ(Math.PI / 2);
  const r = rng(9);
  g.add(scatter(stick, matte('#6e4b30', 0.9), 70, (i, d) => {
    const lvl = 1 + Math.floor(r() * (DOME.steps - 2)), y = 0.5 + ((DOME.H - 0.5) * lvl) / DOME.steps - 0.35, a = r() * Math.PI * 2;
    if (half && Math.sin(a) > -0.15) return false; // keep to the half that stands
    const rr = domeR(y) + 0.2;
    d.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr);
    d.rotation.y = -a;
  }, { cast: true }));
  if (!half) {
    // two doors: west (the ice goes in from the ponds) and south (ice is sold in summer)
    const doors = {};
    for (const [name, a] of [['south', 0], ['west', -Math.PI / 2]]) {
      // a vaulted porch through the thick wall: hollow, so an open door shows the passage and the ice in it
      const p = new THREE.Group();
      const rr = DOME.R + 3.0; // a vestibule in front of the dome, so the passage is clear of the dome's wall
      p.position.set(Math.sin(a) * rr, 0, Math.cos(a) * rr);
      p.rotation.y = a;
      const pm = mudMat(5, [1.2, 1.6], '#c08f60'), dw = 1.5, ph = 3.0, L = 2.6;
      for (const s of [-1, 1]) p.add(M(rbox(0.8, ph + 0.6, L, 0.08), pm, { at: [s * (dw / 2 + 0.4), (ph + 0.6) / 2, -L / 2 + 0.1] }));
      p.add(M(rbox(dw + 1.6, 0.7, L, 0.1), pm, { at: [0, ph + 0.35, -L / 2 + 0.1] }));
      p.add(M(new THREE.PlaneGeometry(dw, ph), matte('#2a1e1c', 1), { at: [0, ph / 2, -L + 0.12], cast: false }));
      p.add(M(new THREE.PlaneGeometry(dw, L), matte('#3a2a22', 1), { at: [0, 0.52, -L / 2 + 0.1], rot: [-Math.PI / 2, 0, 0], cast: false }));
      const d = makeDoor(dw, 2.2);
      d.g.position.set(0, 0.5, 0.12);
      p.add(d.g);
      g.add(p);
      d.porch = p;
      doors[name] = d;
    }
    g.userData.doors = doors;
    // drain spouts and a wooden ladder up the steps
    for (const a of [0.8, 2.4, 4.0, 5.4]) { const s = M(cyl(0.08, 0.6, 8), matte('#7a5236', 0.9), { at: [Math.sin(a) * (DOME.R + 0.5), 0.45, Math.cos(a) * (DOME.R + 0.5)], rot: [Math.PI / 2 - 0.3, a, 0] }); g.add(s); }
    const lad = G();
    for (const s of [-1, 1]) lad.add(M(cyl(0.05, 6.2, 6), matte('#7a5236', 0.9), { at: [s * 0.3, 3.1, 0] }));
    for (let i = 0; i < 14; i++) lad.add(M(cyl(0.03, 0.62, 6), matte('#7a5236', 0.9), { at: [0, 0.3 + i * 0.43, 0], rot: [0, 0, Math.PI / 2] }));
    lad.position.set(Math.sin(1.6) * (DOME.R - 0.4), 0.4, Math.cos(1.6) * (DOME.R - 0.4));
    lad.rotation.set(0, 1.6, 0);
    lad.rotateX(-0.42);
    g.add(lad);
  } else {
    // the cut faces: the thick wall in section, in a warmer brick colour, both sides of the opening
    const sec = new THREE.Shape();
    const ys = [];
    for (let i = 0; i <= 40; i++) ys.push(0.5 + ((DOME.H - 0.5) * i) / 40);
    sec.moveTo(DOME.R + 0.4, 0); sec.lineTo(DOME.R + 0.4, 0.5);
    ys.forEach((y) => sec.lineTo(domeR(y), y));
    sec.lineTo(0.45, DOME.H + 0.03);
    [...ys].reverse().forEach((y) => sec.lineTo(Math.max(0.42, domeIn(y)), y));
    sec.lineTo(domeIn(0.5), 0);
    sec.closePath();
    const cutTex = adobeTex(6, '#c9773f', [1, 1]);
    cutTex.repeat.set(0.5, 0.5);
    const cutMat = mapped(cutTex, 0.9, { side: THREE.DoubleSide });
    for (const s of [1, -1]) g.add(M(new THREE.ShapeGeometry(sec, 8), cutMat, { scale: [s, 1, 1], at: [0, 0, 0.002] }));
    // inner skin
    const inPts = ys.map((y) => new THREE.Vector2(Math.max(0.42, domeIn(y)), y));
    inPts.unshift(new THREE.Vector2(domeIn(0.5), 0));
    const ig = new THREE.LatheGeometry(inPts, 48, Math.PI / 2, Math.PI);
    g.add(M(ig, mapped(adobeTex(7, '#a07a54', [6, 6]), 0.95, { side: THREE.BackSide })));
  }
  if (o.sign !== false && !half) {
    const s = M(new THREE.PlaneGeometry(2.4, 0.8), mapped(signTex([{ t: 'یخچال', size: 0.8 }], { w: 512, h: 170, bg: '#e9d9b4', fg: '#3a2418', border: '#6e4127', font: 'Tahoma, Arial, sans-serif' }), 0.8), { at: [0, 3.55, domeR(3.5) - 0.05], cast: false, rot: [-0.08, 0, 0] });
    g.add(s);
  }
  return g;
}

// ---- the shade wall -------------------------------------------------------------------
// Runs along x from x0 to x0 - len (east to west), height h, centred on z = 0. Built in segments with buttresses on
// the south (+z) face and a rounded cap. setRise(k) with k 0..1 raises the segments one after another, east first.
export function makeWall(len = 58, h = 9, { seg = 12, thick = 1.5 } = {}) {
  const g = new THREE.Group(), segs = [];
  const sw = len / seg;
  for (let i = 0; i < seg; i++) {
    const s = new THREE.Group();
    s.position.x = -sw * (i + 0.5);
    const body = M(new THREE.BoxGeometry(sw + 0.02, 1, thick), mudMat(10 + (i % 3), [sw / 2, h / 2]), { at: [0, 0.5, 0] });
    const cap = M(rbox(sw + 0.04, 0.32, thick + 0.18, 0.12), mudMat(13, [sw / 2, 0.2], MUD_DARK));
    const butt = M(new THREE.BoxGeometry(1.0, 1, 0.8), mudMat(14, [0.5, h / 2]), { at: [sw / 2 - 0.5, 0.5, thick / 2 + 0.4] });
    const holes = scatter(new THREE.CylinderGeometry(0.05, 0.05, thick + 0.5, 6).rotateX(Math.PI / 2), matte('#6e4b30', 0.9), 4, (k, d) => { d.position.set(-sw / 2 + (k + 0.5) * (sw / 4), 0, 0); });
    s.add(body, cap, butt, holes);
    g.add(s);
    segs.push({ s, body, cap, butt, holes, tex: body.material.map, btex: butt.material.map });
  }
  const api = {
    g, segs, h, len,
    // k: 0 = nothing built, 1 = whole wall at full height. Segment i rises during its own share of k.
    setRise(k) {
      segs.forEach((o, i) => {
        const u = Math.min(1, Math.max(0, k * (seg + 2) / 3 - i / 3)); // three segments rise at a time
        const hh = Math.max(0.001, h * (u < 1 ? 1 - (1 - u) * (1 - u) : 1));
        o.s.visible = u > 0;
        o.body.scale.y = hh; o.body.position.y = hh / 2;
        o.butt.scale.y = hh * 0.92; o.butt.position.y = (hh * 0.92) / 2;
        o.tex.repeat.y = hh / 2; o.btex.repeat.y = (hh * 0.92) / 2;
        o.cap.position.y = hh + 0.1;
        o.holes.position.y = hh * 0.62;
        o.holes.visible = hh > 3;
      });
    },
  };
  api.setRise(1);
  return api;
}

// ---- a pond -------------------------------------------------------------------
// Long along x (from x = 0 to -len), w wide (z from -w/2 to w/2). Mud kerbs round a sunken-looking floor.
// setWater(front, level): water from x = -len (the west end, where the channel comes in) up to x = -len + front.
// setDig(k): kerbs rise from the sand (0 = flat ground, 1 = built). ice: a sheet of tiles, setIce(on).
export function makePond(len = 54, w = 3.2, { seed = 1 } = {}) {
  const g = new THREE.Group();
  const floor = M(new THREE.PlaneGeometry(len, w), mapped(sandTex(seed + 20, '#a98058', [len / 3, w / 3]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [-len / 2, 0.012, 0], cast: false });
  g.add(floor);
  const kerb = new THREE.Group();
  for (const s of [-1, 1]) kerb.add(M(rbox(len + 0.6, 0.34, 0.36, 0.12), mudMat(16, [len / 2, 0.2], '#b88a58'), { at: [-len / 2, 0.17, s * (w / 2 + 0.18)] }));
  for (const x of [0.18, -len - 0.18]) kerb.add(M(rbox(0.36, 0.34, w + 0.72, 0.12), mudMat(16, [0.2, w / 2], '#b88a58'), { at: [x, 0.17, 0] }));
  g.add(kerb);
  const water = M(new THREE.PlaneGeometry(1, w - 0.04), new THREE.MeshPhysicalMaterial({ color: '#3f7f9e', roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.8, transparent: true, opacity: 0.86 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.14, 0], cast: false });
  g.add(water);
  water.visible = false;
  const front = M(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#7fb6cc', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.7 }), { cast: false });
  front.scale.set(0.6, 0.08, w / 2 - 0.05);
  g.add(front);
  front.visible = false;
  // the ice: tiles about 1.1 m long, so a few can be lifted out
  const tile = 1.1, nx = Math.floor(len / tile), nz = 3, tz = (w - 0.06) / nz;
  const iceG = new THREE.Group(), iceM = new THREE.MeshPhysicalMaterial({ map: iceTex(seed), color: '#dcf0fa', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.5, emissive: '#5f9ec4', emissiveIntensity: 0.14 });
  const loose = new Map(); // tile index -> Mesh, for the ones the workers take
  const geoT = rbox(tile - 0.012, 0.1, tz - 0.012, 0.01, 2);
  const keepLoose = new Set();
  const api = {
    g, len, w, tile, nx, nz, tz,
    // tiles listed here become their own meshes (so they can be picked up); call before buildIce
    looseTile(ix, iz) { keepLoose.add(ix * 10 + iz); return api.tileAt(ix, iz); },
    tileAt(ix, iz) { return [-len + 0.03 + (ix + 0.5) * tile, 0.13, -w / 2 + 0.03 + (iz + 0.5) * tz]; },
    buildIce() {
      g.add(iceG);
      g.add(scatter(geoT, iceM, nx * nz, (i, d) => {
        const ix = Math.floor(i / nz), iz = i % nz;
        if (keepLoose.has(ix * 10 + iz)) return false;
        d.position.set(...api.tileAt(ix, iz));
      }));
      api.iceAll = g.children[g.children.length - 1];
      for (const key of keepLoose) {
        const ix = Math.floor(key / 10), iz = key % 10;
        const m = M(geoT, iceM, { at: api.tileAt(ix, iz) });
        iceG.add(m);
        loose.set(key, m);
      }
      api.setIce(false);
      return loose;
    },
    loose,
    setIce(on) { iceG.visible = on; if (api.iceAll) api.iceAll.visible = on; },
    setWater(reach, level = 0.14) {
      const f = Math.max(0, Math.min(len, reach));
      water.visible = f > 0.05;
      water.scale.x = f;
      water.position.set(-len + f / 2, level, 0);
      front.visible = f > 0.05 && f < len - 0.2;
      front.position.set(-len + f, level - 0.01, 0);
    },
    setDig(k) {
      const u = Math.max(0.001, Math.min(1, k));
      kerb.scale.y = u;
      kerb.visible = k > 0.001;
      floor.material.opacity = 1;
      floor.visible = k > 0.3;
    },
  };
  return api;
}

// ---- the qanat outlet and its channel -------------------------------------------------------------------
// The tunnel comes out of a low mound at x = 0 and runs along +x as an open channel (len long). The sluice gate stands
// at x = gateX. setGate(k): 0 = shut, 1 = lifted. setFlow(on): water running in the channel (texture moves with t).
export function makeQanat(len = 8, { gateX = 2.2 } = {}) {
  const g = new THREE.Group();
  // the mound with a stone arch mouth, facing +x
  g.add(M(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), mapped(sandTex(31, '#c9a06a', [3, 3]), 0.95), { scale: [3.2, 1.8, 3.2], at: [-1.6, 0, 0] }));
  const arch = new THREE.Shape();
  arch.moveTo(-0.95, 0); arch.lineTo(-0.95, 0.75); arch.absarc(0, 0.75, 0.95, Math.PI, 0, true); arch.lineTo(0.95, 0); arch.lineTo(0.62, 0); arch.lineTo(0.62, 0.75); arch.absarc(0, 0.75, 0.62, 0, Math.PI, false); arch.lineTo(-0.62, 0); arch.closePath();
  const stone = mapped(canvasTex(256, 256, (c, w, h) => { const r = rng(4); c.fillStyle = '#9a8a78'; c.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(${100 + r() * 70},${90 + r() * 60},${80 + r() * 50},1)`; c.beginPath(); c.roundRect(r() * w, r() * h, 40 + r() * 40, 24 + r() * 20, 8); c.fill(); } }), 0.85);
  g.add(M(new THREE.ExtrudeGeometry(arch, { depth: 0.5, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, curveSegments: 14 }), stone, { at: [0.9, 0, 0], rot: [0, Math.PI / 2, 0] }));
  g.add(M(new THREE.CircleGeometry(0.62, 18, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#120c0e' }), { at: [1.15, 0.75, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(1.24, 0.75), new THREE.MeshBasicMaterial({ color: '#120c0e' }), { at: [1.15, 0.375, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  // the channel: two kerbs and moving water
  for (const s of [-1, 1]) g.add(M(rbox(len, 0.3, 0.3, 0.1), stone, { at: [1.2 + len / 2, 0.15, s * 0.55] }));
  const flowTex = canvasTex(256, 64, (c, w, h) => { const r = rng(8); c.fillStyle = '#3f86a6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(220,245,255,${0.2 + r() * 0.4})`; c.lineWidth = 2; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18 + r() * 24, y); c.stroke(); } }, { repeat: [len / 1.5, 1] });
  const flow = M(new THREE.PlaneGeometry(len, 0.8), new THREE.MeshPhysicalMaterial({ map: flowTex, roughness: 0.05, clearcoat: 1, envMapIntensity: 1.6 }), { rot: [-Math.PI / 2, 0, 0], at: [1.2 + len / 2, 0.08, 0], cast: false });
  g.add(flow);
  // the sluice gate: two posts, a crossbar and a board that lifts
  const wood = mapped(plankTex(WOOD, 12, 3), 0.8);
  for (const s of [-1, 1]) g.add(M(rbox(0.16, 1.6, 0.16, 0.02), wood, { at: [gateX, 0.8, s * 0.62] }));
  g.add(M(rbox(0.2, 0.16, 1.5, 0.02), wood, { at: [gateX, 1.6, 0] }));
  const board = M(rbox(0.08, 0.6, 1.08, 0.02), wood, { at: [gateX, 0.32, 0] });
  board.add(M(cyl(0.025, 0.7, 6), wood, { at: [0, 0.6, 0] }));
  board.add(M(rbox(0.06, 0.06, 0.4, 0.02), wood, { at: [0, 0.95, 0] })); // handle
  g.add(board);
  return {
    g, flow, board, gateX,
    handle: () => board.localToWorld(new THREE.Vector3(0, 0.95, 0)),
    setGate(k) { board.position.y = 0.32 + 0.75 * k; },
    setFlow(t, on, from = 0) {
      flow.visible = on;
      flowTex.offset.x = -t * 0.8;
      flow.scale.x = 1;
      void from;
    },
  };
}

// ---- small props -------------------------------------------------------------------
// held props get the ink line, like the people
export function shovel() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.022, 1.25, 8), matte('#a8794a', 0.8), { at: [0, 0.3, 0] }), 0.012));
  g.add(ink(M(rbox(0.24, 0.3, 0.03, 0.04), steel(0.35), { at: [0, -0.42, 0.02], rot: [0.2, 0, 0] }), 0.012));
  g.add(ink(M(rbox(0.18, 0.04, 0.04, 0.01), matte('#a8794a', 0.8), { at: [0, 0.94, 0] }), 0.01));
  return g;
}
export const SHOVEL_GRIP = { pos: [0, -0.25, 0.03], rot: [0.3, 0, 0] };
export function pole() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.025, 2.2, 8), matte('#9a6a3c', 0.8), { at: [0, 0.2, 0] }), 0.012));
  g.add(ink(M(new THREE.ConeGeometry(0.04, 0.22, 8), iron(), { at: [0, -0.99, 0], rot: [Math.PI, 0, 0] }), 0.01));
  return g;
}
export function iceBlock(w = 0.9, h = 0.12, d = 0.6, inked = true) {
  const m = M(rbox(w, h, d, 0.02, 2), iceMat());
  return inked ? ink(m, 0.012) : m;
}
export const coin = () => ink(M(cyl(0.05, 0.012, 16), brass(0.2), { rot: [Math.PI / 2, 0, 0] }), 0.006);
export function fan() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.012, 0.28, 6), matte('#8a5a34', 0.8), { at: [0, 0.1, 0] }), 0.008));
  g.add(ink(M(new THREE.CircleGeometry(0.17, 20), matte('#e2c06a', 0.85, { side: THREE.DoubleSide }), { at: [0, 0.36, 0] }), 0.01));
  return g;
}
export function lantern() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.09, 0.03, 12), brass(0.25), { at: [0, 0, 0] }), 0.008));
  g.add(ink(M(cyl(0.09, 0.03, 12), brass(0.25), { at: [0, 0.26, 0] }), 0.008));
  for (let i = 0; i < 4; i++) g.add(M(cyl(0.008, 0.26, 4), brass(0.25), { at: [Math.cos(i * 1.57) * 0.085, 0.13, Math.sin(i * 1.57) * 0.085] }));
  g.add(M(new THREE.SphereGeometry(0.055, 12, 8), glow('#ffc46a', 6), { at: [0, 0.12, 0], cast: false }));
  g.add(M(new THREE.TorusGeometry(0.05, 0.008, 6, 12), brass(0.25), { at: [0, 0.32, 0] }));
  const light = new THREE.PointLight('#ffb35a', 5, 9, 2);
  light.position.y = 0.14;
  g.add(light);
  return g;
}
export function basket(r = 0.32, h = 0.3, color = '#b48a4e') {
  const tex = canvasTex(256, 64, (c, w, hh) => { c.fillStyle = color; c.fillRect(0, 0, w, hh); c.strokeStyle = 'rgba(90,60,30,0.6)'; c.lineWidth = 3; for (let x = 0; x < w; x += 12) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 6, hh); c.stroke(); } for (let y = 6; y < hh; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, { repeat: [3, 1] });
  return G(M(lathe([[0, 0], [r * 0.8, 0], [r, h * 0.7], [r * 1.02, h], [r * 0.95, h]], 20), mapped(tex, 0.9, { side: THREE.DoubleSide })), M(new THREE.TorusGeometry(r * 1.0, 0.02, 6, 20), matte('#8a6234', 0.9), { at: [0, h, 0], rot: [Math.PI / 2, 0, 0] }));
}
export function jar(h = 0.7, color = '#b8623a', seed = 0) {
  return G(M(lathe([[0, 0], [0.12, 0], [0.24, h * 0.25], [0.26, h * 0.5], [0.18, h * 0.82], [0.1, h * 0.9], [0.13, h], [0.1, h]], 20), paint(color, { roughness: 0.55, clearcoat: 0.3 })), M(new THREE.TorusGeometry(0.115, 0.018, 6, 16), paint(color, { roughness: 0.55 }), { at: [0, h, 0], rot: [Math.PI / 2, 0, seed] }));
}
let _straw = null;
export function strawBale(w = 1.0, h = 0.5, d = 0.6) {
  _straw ||= strawTex();
  const g = G(M(rbox(w, h, d, 0.08), mapped(_straw, 0.95), { at: [0, h / 2, 0] }));
  for (const x of [-w * 0.3, w * 0.3]) g.add(M(new THREE.TorusGeometry(0.5, 0.012, 4, 16), matte('#7a5a2a', 0.9), { at: [x, h / 2, 0], rot: [0, Math.PI / 2, 0], scale: [d * 1.05, h * 1.05, 1] }));
  return g;
}
// loose straw scattered on the ground
export function strawScatter(area, n = 300, seed = 3) {
  const r = rng(seed), [x0, z0, x1, z1] = area;
  return scatter(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 3).rotateZ(Math.PI / 2), matte(STRAW, 0.9), n, (i, d) => { d.position.set(x0 + r() * (x1 - x0), 0.01, z0 + r() * (z1 - z0)); d.rotation.y = r() * 6.28; });
}
export function palm(h = 7, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), lean = (r() - 0.5) * 0.3;
  const pts = [];
  for (let i = 0; i <= 8; i++) pts.push(new THREE.Vector3(Math.sin(lean) * h * (i / 8) ** 1.6, (h * i) / 8, 0));
  const trunk = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.2, 8, false);
  g.add(M(trunk, mapped(canvasTex(64, 256, (c, w, hh) => { c.fillStyle = '#8a6a48'; c.fillRect(0, 0, w, hh); c.fillStyle = '#6e5238'; for (let y = 0; y < hh; y += 14) c.fillRect(0, y, w, 5); }, { repeat: [1, 6] }), 0.9)));
  const top = pts[8];
  const greens = ['#5f8a3c', '#6f9a44', '#4f7a34'];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + r() * 0.3, len = 2.6 + r() * 0.8, droop = 0.6 + r() * 0.5;
    const curve = new THREE.QuadraticBezierCurve3(top, top.clone().add(new THREE.Vector3(Math.cos(a) * len * 0.5, 0.7, Math.sin(a) * len * 0.5)), top.clone().add(new THREE.Vector3(Math.cos(a) * len, -droop, Math.sin(a) * len)));
    const geo = new THREE.TubeGeometry(curve, 10, 0.13, 3, false);
    geo.scale(1, 0.35, 1);
    const f = M(geo, matte(greens[i % 3], 0.85), {});
    f.position.y = top.y * 0.65; // tube scale squashed y about the origin; put it back on top
    g.add(f);
  }
  for (let i = 0; i < 5; i++) g.add(M(new THREE.SphereGeometry(0.1, 8, 6), matte('#b5642c', 0.7), { at: [top.x + (r() - 0.5) * 0.4, top.y - 0.3, (r() - 0.5) * 0.4] })); // dates
  return g;
}
// rows of mud bricks drying in the sun
export function brickRows(nx = 8, nz = 4, seed = 2) {
  const r = rng(seed);
  return scatter(rbox(0.36, 0.09, 0.36, 0.02, 1), matte('#b07d52', 0.95), nx * nz, (i, d) => {
    d.position.set((i % nx) * 0.46 + (r() - 0.5) * 0.04, 0.045, Math.floor(i / nx) * 0.46 + (r() - 0.5) * 0.04);
    d.rotation.y = (r() - 0.5) * 0.12;
  }, { cast: true, colors: ['#b07d52', '#a87449', '#bb8a5e'] });
}
// a wooden hand cart with two spoked wheels and sacks
export function cart(seed = 3) {
  const g = new THREE.Group(), wood = mapped(plankTex('#9a6a3c', seed, 5), 0.8);
  g.add(M(rbox(1.8, 0.1, 1.1, 0.02), wood, { at: [0, 0.75, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(1.8, 0.3, 0.06, 0.02), wood, { at: [0, 0.92, s * 0.55] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.04, 1.6, 6), matte('#7a5236', 0.9), { at: [1.5, 0.7, s * 0.42], rot: [0, 0, Math.PI / 2 - 0.25] }));
  for (const s of [-1, 1]) {
    const wh = new THREE.Group();
    wh.position.set(-0.2, 0.55, s * 0.68);
    wh.add(M(new THREE.TorusGeometry(0.5, 0.05, 8, 24), matte('#6e4b30', 0.85)));
    for (let i = 0; i < 6; i++) wh.add(M(cyl(0.025, 1.0, 5), matte('#7a5236', 0.9), { rot: [0, 0, (i / 6) * Math.PI] }));
    wh.add(M(cyl(0.09, 0.14, 10), iron(), { rot: [Math.PI / 2, 0, 0] }));
    g.add(wh);
  }
  const sackM = ['#d8c49a', '#c9b085', '#e2d2a8'].map((c) => matte(c, 0.95));
  [[-0.5, 0.2], [0.1, -0.22], [0.5, 0.25], [-0.1, 0.2]].forEach(([x, z], i) => g.add(M(new THREE.SphereGeometry(0.32, 14, 10), sackM[i % 3], { at: [x, 1.0 + (i === 3 ? 0.3 : 0), z], scale: [1, 0.75, 0.8] })));
  g.add(at(jar(0.5, '#a0522d'), 0.75, 0.8, -0.2));
  return g;
}
// a qanat access shaft: a ring of spoil round a dark hole
export function shaftMound(r = 1.8) {
  return G(M(lathe([[r * 0.35, 0.5], [r * 0.6, 0.62], [r, 0.15], [r * 1.15, 0]], 20), mapped(sandTex(41, '#c69d68', [2, 1]), 0.95)), M(new THREE.CircleGeometry(r * 0.36, 16), new THREE.MeshBasicMaterial({ color: '#1a1012' }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.45, 0], cast: false }));
}
// far desert mountains: soft violet ridges
export function ridge(w = 600, h = 60, seed = 5, color = '#a58f9a') {
  const r = rng(seed), s = new THREE.Shape();
  s.moveTo(-w / 2, -5);
  for (let i = 0; i <= 40; i++) s.lineTo(-w / 2 + (w * i) / 40, h * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.55 + r() * 0.8)) * (0.6 + 0.4 * r())));
  s.lineTo(w / 2, -5);
  return M(new THREE.ShapeGeometry(s), matte(color, 1), { cast: false });
}
// ---- the caravan, the village -------------------------------------------------------------------
// A camel standing (or kneeling) facing +x: body, hump, neck, head, four legs, a striped blanket and two packs.
export function camel({ color = '#c49a64', kneel = false, packs = true, blanket = '#b8402e', seed = 1 } = {}) {
  const g = new THREE.Group(), fur = matte(color, 0.9), dark = matte('#8a6a44', 0.9);
  const leg = kneel ? 0.15 : 1.25, by = leg + 0.45;
  g.add(M(new THREE.SphereGeometry(1, 20, 14), fur, { scale: [0.95, 0.5, 0.42], at: [0, by, 0] }));
  g.add(M(new THREE.SphereGeometry(1, 18, 12), fur, { scale: [0.42, 0.42, 0.34], at: [-0.05, by + 0.42, 0] }));
  g.add(M(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.75, by + 0.05, 0), new THREE.Vector3(1.25, by, 0), new THREE.Vector3(1.3, by + 0.85, 0)), 12, 0.13, 8, false), fur));
  g.add(M(new THREE.SphereGeometry(1, 16, 12), fur, { scale: [0.3, 0.15, 0.14], at: [1.45, by + 0.92, 0], rot: [0, 0, -0.25] }));
  for (const s of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.035, 8, 6), matte('#1a1214', 0.5), { at: [1.5, by + 1.0, s * 0.11] }));
  if (!kneel) for (const [x, z] of [[0.55, 0.22], [0.55, -0.22], [-0.6, 0.22], [-0.6, -0.22]]) {
    g.add(M(cyl(0.07, leg, 8, 0.09), fur, { at: [x, leg / 2, z] }));
    g.add(M(cyl(0.11, 0.06, 10), dark, { at: [x + 0.04, 0.03, z] }));
  }
  else for (const s of [-1, 1]) g.add(M(new THREE.SphereGeometry(1, 12, 8), fur, { scale: [0.7, 0.14, 0.14], at: [0.1, 0.12, s * 0.35] }));
  g.add(M(cyl(0.03, 0.5, 6), dark, { at: [-0.92, by - 0.1, 0], rot: [0, 0, 0.5] }));
  const stripes = canvasTex(128, 64, (c, w, h) => { const cols = [blanket, '#e9c46a', '#2f5d7a', '#efe4cc']; for (let i = 0; i < 8; i++) { c.fillStyle = cols[i % 4]; c.fillRect((i * w) / 8, 0, w / 8 + 1, h); } });
  g.add(M(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2.2), mapped(stripes, 0.9), { scale: [0.62, 0.5, 0.5], at: [-0.05, by + 0.12, 0] }));
  if (packs) for (const s of [-1, 1]) g.add(M(rbox(0.55, 0.45, 0.28, 0.08), matte(['#d8c49a', '#a87449'][(seed + (s > 0 ? 1 : 0)) % 2], 0.95), { at: [-0.05, by + 0.05, s * 0.55] }));
  return g;
}
// a small grey donkey facing +x, with saddle baskets
export function donkey(color = '#8a8078') {
  const g = new THREE.Group(), fur = matte(color, 0.9);
  g.add(M(new THREE.SphereGeometry(1, 18, 12), fur, { scale: [0.55, 0.3, 0.25], at: [0, 0.85, 0] }));
  g.add(M(cyl(0.1, 0.5, 8, 0.13), fur, { at: [0.5, 1.1, 0], rot: [0, 0, -0.7] }));
  g.add(M(new THREE.SphereGeometry(1, 14, 10), fur, { scale: [0.24, 0.13, 0.12], at: [0.72, 1.28, 0], rot: [0, 0, -0.4] }));
  for (const s of [-1, 1]) g.add(M(new THREE.ConeGeometry(0.04, 0.22, 6), fur, { at: [0.62, 1.48, s * 0.06], rot: [s * 0.3, 0, 0] }));
  for (const [x, z] of [[0.35, 0.12], [0.35, -0.12], [-0.35, 0.12], [-0.35, -0.12]]) g.add(M(cyl(0.045, 0.7, 6), fur, { at: [x, 0.35, z] }));
  for (const s of [-1, 1]) g.add(at(basket(0.18, 0.3), 0, 0.72, s * 0.32));
  return g;
}
// a mud-brick house: a box with a parapet or a low dome, a dark door, small windows, optionally a wind tower (badgir)
export function house({ w = 5, h = 3.5, d = 4.5, dome = false, tower = false, seed = 1, color = '#cfae84' } = {}) {
  const g = new THREE.Group();
  g.add(M(new THREE.BoxGeometry(w, h, d), mudMat(seed, [w / 2, h / 2], color), { at: [0, h / 2, 0] }));
  if (dome) g.add(M(new THREE.SphereGeometry(Math.min(w, d) * 0.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mudMat(seed + 1, [2, 1], color), { at: [0, h, 0] }));
  else g.add(M(rbox(w + 0.15, 0.3, d + 0.15, 0.06), mudMat(seed + 1, [w / 2, 0.2], MUD_DARK)));
  g.children[g.children.length - 1].position.y = dome ? h : h + 0.1;
  g.add(M(new THREE.PlaneGeometry(0.9, 1.8), matte('#24170f', 1), { at: [-w * 0.2, 0.9, d / 2 + 0.01], cast: false }));
  for (const x of [w * 0.15, w * 0.35]) g.add(M(new THREE.PlaneGeometry(0.45, 0.55), matte('#2a1c14', 1), { at: [x, h * 0.62, d / 2 + 0.01], cast: false }));
  if (tower) {
    const t = new THREE.Group();
    t.add(M(new THREE.BoxGeometry(1.5, 4.0, 1.5), mudMat(seed + 2, [0.8, 2], color), { at: [0, 2.0, 0] }));
    for (let side = 0; side < 4; side++) for (let k = 0; k < 2; k++) {
      const a = (side * Math.PI) / 2, slit = M(new THREE.PlaneGeometry(0.22, 1.3), matte('#24170f', 1), { cast: false });
      slit.position.set(Math.sin(a) * 0.76 + Math.cos(a) * (k - 0.5) * 0.5, 3.1, Math.cos(a) * 0.76 - Math.sin(a) * (k - 0.5) * 0.5);
      slit.rotation.y = a;
      t.add(slit);
    }
    t.add(M(rbox(1.7, 0.22, 1.7, 0.05), mudMat(seed + 3, [1, 0.2], MUD_DARK), { at: [0, 4.05, 0] }));
    t.position.set(w * 0.25, h, -d * 0.2);
    g.add(t);
  }
  return g;
}
// a heap of wet mud for brick-making, and a wooden brick mould
export const mudHeap = (r = 0.8) => M(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), paint('#8a5e3c', { roughness: 0.55, clearcoat: 0.3 }), { scale: [r, r * 0.45, r * 0.8] });
export function brickMold() {
  const g = new THREE.Group(), wd = matte('#9a6a3c', 0.8);
  for (const s of [-1, 1]) { g.add(M(rbox(0.5, 0.1, 0.04, 0.01), wd, { at: [0, 0.05, s * 0.14] })); g.add(M(rbox(0.04, 0.1, 0.3, 0.01), wd, { at: [s * 0.25, 0.05, 0] })); }
  g.add(M(rbox(0.46, 0.08, 0.24, 0.02), paint('#8a5e3c', { roughness: 0.6 }), { at: [0, 0.04, 0] }));
  return g;
}
export { copper, steel, brass, paint, matte, mapped, glow };
