// 102 place: Köpenick town hall, a red-brick neo-Gothic Rathaus on a cobbled square, a sunny October day.
// Three flights at three times: the doors sealed with crossed bayonets ("sealed the town hall"), the mayor marched to a
// hired cab marked TO BERLIN while the captain strolls off ("sent the mayor to Berlin under guard"), and the last line
// (the empty uniform in the doorway, saluted: "His uniform did").
//
// Local space: the square's floor y = 0; the facade's front at z = -8 facing +z (the camera side); the main door at
// x = 0, a side door at x = -5, the clock tower at x = +7.5.
import * as THREE from 'three';
import { paint, matte, mapped, metal, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, scatter, rng, signTex } from '@kit/toy/parts.js';
import { facade, planter, bench, mailbox, streetLamp, tree, crate } from '@kit/toy/town.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { LOOK, soldierLook, makeEmptyUniform, rifle, dressCaptain, brickTex, cobbleTex, signBoard, inked, seg, ease } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const SQUARE = { ...sunAt(MOOD.R_DAY, -28, 38), sun: '#ffe6bc', top: '#2f6fd8', hor: '#a9d2f4' };

const FZ = -8; // the facade's front
const CREAM = '#efe2c2', BRICK = '#b5452c';

// a pointed (Gothic) arch outline, w wide, h tall to the point, as a Shape centred on x = 0, standing on y = 0
function archShape(w, h, inset = 0) {
  const s = new THREE.Shape(), hw = w / 2 - inset, spring = h - w * 0.62 - inset * 0.3;
  s.moveTo(-hw, inset); s.lineTo(hw, inset); s.lineTo(hw, spring);
  s.quadraticCurveTo(hw, spring + (h - spring - inset) * 0.75, 0, h - inset);
  s.quadraticCurveTo(-hw, spring + (h - spring - inset) * 0.75, -hw, spring);
  s.lineTo(-hw, inset);
  return s;
}
const ext = (shape, d) => { const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 12 }); return g; };

function gothicWindow(w, h, seed = 1) {
  const g = new THREE.Group();
  g.add(inked(M(ext(archShape(w + 0.24, h + 0.18), 0.08), paint(CREAM, { roughness: 0.55 }), { at: [0, -0.09, 0] })));
  g.add(M(ext(archShape(w, h), 0.04), glass('#2a4f9a', 0.92), { at: [0, 0, 0.05], cast: false }));
  g.add(M(rbox(0.05, h * 0.9, 0.05, 0.01), paint(CREAM), { at: [0, h * 0.45, 0.1] }));
  g.add(M(rbox(w, 0.05, 0.05, 0.01), paint(CREAM), { at: [0, h * 0.42, 0.1] }));
  g.add(inked(M(rbox(w + 0.36, 0.1, 0.22, 0.02), paint(CREAM), { at: [0, -0.12, 0.1] })));
  if (seed % 3 === 0) g.add(M(rbox(w * 0.8, 0.22, 0.2, 0.04), paint('#d8402c'), { at: [0, 0.04, 0.2] })); // a window box of red geraniums
  return g;
}
// a stepped brick gable, w wide at its foot, h tall, with cream copings
function gable(w, h, brick) {
  const g = new THREE.Group(), steps = 4;
  for (let i = 0; i < steps; i++) {
    const sw = w * (1 - i / steps), sh = h / steps;
    g.add(inked(M(rbox(sw, sh, 0.7, 0.02), brick, { at: [0, sh * (i + 0.5), -0.35] })));
    for (const s of [-1, 1]) g.add(inked(M(rbox(0.32, 0.1, 0.8, 0.02), paint(CREAM), { at: [s * (sw / 2 - 0.12), sh * (i + 1) + 0.05, -0.33] })));
  }
  g.add(M(new THREE.ConeGeometry(0.12, 0.5, 8), metal('#f2c14a', 0.2), { at: [0, h + 0.35, -0.35] }));
  return g;
}
function clockTex() {
  return canvasTex(512, 512, (c, w) => {
    c.fillStyle = '#f6efdc'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.48, 0, 7); c.fill();
    c.strokeStyle = '#1e1a24'; c.lineWidth = 14; c.stroke();
    c.fillStyle = '#1e1a24';
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.save(); c.translate(w / 2 + Math.sin(a) * w * 0.4, w / 2 - Math.cos(a) * w * 0.4); c.rotate(a); c.fillRect(-6, -18, 12, 36); c.restore(); }
    c.lineCap = 'round';
    c.lineWidth = 18; c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w / 2 + w * 0.2, w / 2 - w * 0.08); c.stroke();
    c.lineWidth = 12; c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w / 2 - w * 0.05, w / 2 - w * 0.33); c.stroke();
  });
}
// the hall seen through the open door: warm lamplight, a red carpet up a stair, the doors folded back
function interiorTex() {
  return canvasTex(512, 800, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#4a1e14'); gr.addColorStop(0.45, '#c8642c'); gr.addColorStop(0.75, '#ffb862'); gr.addColorStop(1, '#a8502a');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(40,14,8,0.55)'; c.fillRect(0, 0, 70, h); c.fillRect(w - 70, 0, 70, h);
    for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#7a2a1e' : '#8e3424'; c.fillRect(150 - i * 4, 560 + i * 34, 212 + i * 8, 34); }
    c.fillStyle = '#c8262e'; c.beginPath(); c.moveTo(210, 560); c.lineTo(302, 560); c.lineTo(340, h); c.lineTo(172, h); c.fill();
    const rg = c.createRadialGradient(w / 2, 300, 10, w / 2, 300, 200); rg.addColorStop(0, 'rgba(255,236,170,0.95)'); rg.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = rg; c.fillRect(0, 0, w, h);
    c.fillStyle = '#5a2414'; c.fillRect(8, 260, 56, 540); c.fillRect(w - 64, 260, 56, 540);
    c.fillStyle = '#f2c14a'; c.beginPath(); c.arc(w / 2, 300, 16, 0, 7); c.fill();
  });
}
function flagTex(cols) { return canvasTex(256, 160, (c, w, h) => { cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, (i * h) / cols.length, w, h / cols.length + 1); }); }); }

export function buildTownhall() {
  const g = new THREE.Group();
  const brick = mapped(brickTex(BRICK, 3, [6, 4]), 0.82);
  const brickS = mapped(brickTex(BRICK, 5, [2, 2]), 0.82);

  // ---- the square: cobbles, a pavement of flags along the facade, autumn leaves ----
  g.add(M(new THREE.PlaneGeometry(80, 70), mapped(cobbleTex(2, [36, 32]), 0.75), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(40, 2.2), mapped(signTex([''], { w: 256, h: 64, bg: '#b8ad9c', border: '#8a8072' }), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, FZ + 1.1], cast: false }));
  const r = rng(11);
  const leaf = new THREE.CircleGeometry(0.06, 6);
  leaf.rotateX(-Math.PI / 2);
  g.add(scatter(leaf, new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), 900, (i, d) => {
    d.position.set(-14 + r() * 28, 0.008 + r() * 0.004, -7 + r() * 16);
    d.rotation.y = r() * 6; d.scale.set(0.7 + r(), 1, 0.5 + r() * 0.6);
  }, { colors: ['#e0782a', '#d4482a', '#f0b23a', '#b8542a', '#e89a30'] }));

  // ---- the town hall ----
  const hall = new THREE.Group();
  hall.add(inked(M(new THREE.BoxGeometry(16, 9, 6), brick, { at: [0, 4.5, FZ - 3] })));
  for (const y of [3.35, 7.0]) hall.add(inked(M(rbox(16.3, 0.22, 0.3, 0.03), paint(CREAM, { roughness: 0.5 }), { at: [0, y, FZ + 0.05] })));
  hall.add(inked(M(rbox(16.5, 0.4, 0.5, 0.05), paint(CREAM, { roughness: 0.5 }), { at: [0, 9.1, FZ - 0.1] })));
  hall.add(inked(M(rbox(16.4, 0.5, 0.3, 0.03), paint('#8a2f22', { roughness: 0.6 }), { at: [0, 0.25, FZ + 0.08] }))); // plinth
  // gables on the roof line, the big one over the door
  hall.add(at(gable(6.2, 4.2, brickS), 0, 9.3, FZ + 0.25));
  for (const x of [-5.5, 4.2]) hall.add(at(gable(3.6, 2.6, brickS), x, 9.3, FZ + 0.25));
  hall.add(M(new THREE.BoxGeometry(16, 2.4, 6), matte('#6e3a32', 0.7), { at: [0, 10.1, FZ - 3.6], rot: [0, 0, 0] })); // the roof behind the gables
  // windows: two floors of pointed arches
  let k = 0;
  for (const x of [-7, -2.6, 2.6, 5.0]) hall.add(at(gothicWindow(1.1, 2.0, k++), x, 1.15, FZ + 0.02));
  for (const x of [-6.6, -4.4, -2.2, 0, 2.2, 4.4]) hall.add(at(gothicWindow(1.0, 2.2, k++), x, 4.4, FZ + 0.02));
  // the main portal: a pointed arch standing open, the warm hall inside painted on the opening
  const portal = archShape(3.2, 4.4);
  portal.holes.push(archShape(2.5, 3.9));
  hall.add(inked(M(ext(portal, 0.3), paint(CREAM, { roughness: 0.5 }), { at: [0, 0, FZ - 0.05] })));
  const opening = new THREE.ShapeGeometry(archShape(2.5, 3.9), 16);
  { const uv = opening.attributes.uv, ps = opening.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + 1.25) / 2.5, ps.getY(i) / 3.9); }
  hall.add(M(opening, new THREE.MeshBasicMaterial({ map: interiorTex(), fog: false }), { at: [0, 0, FZ + 0.012], cast: false }));
  // the name over the door: a fact on a prop
  hall.add(at(signBoard(['RATHAUS KÖPENICK'], 4.2, 0.62, { bg: '#f3e2b8', fg: '#2a1e18', border: '#b8862c' }), 0, 4.85, FZ + 0.18));
  // the side door
  hall.add(inked(M(ext(archShape(1.7, 3.0), 0.2), paint(CREAM, { roughness: 0.5 }), { at: [-5, 0, FZ - 0.02] })));
  hall.add(inked(M(ext(archShape(1.2, 2.6), 0.1), paint('#6a2a1a', { roughness: 0.4 }), { at: [-5, 0, FZ + 0.12] })));
  // the clock tower with a copper spire, a clock and flags
  const tower = new THREE.Group();
  tower.add(inked(M(new THREE.BoxGeometry(3, 17, 3), mapped(brickTex(BRICK, 7, [2, 9]), 0.82), { at: [0, 8.5, 0] })));
  for (const y of [9.2, 16.9]) tower.add(inked(M(rbox(3.3, 0.3, 3.3, 0.04), paint(CREAM), { at: [0, y, 0] })));
  tower.add(inked(M(new THREE.ConeGeometry(2.3, 6, 4), paint('#4f9a86', { roughness: 0.3 }), { at: [0, 20, 0], rot: [0, Math.PI / 4, 0] })));
  tower.add(M(new THREE.SphereGeometry(0.22, 14, 10), metal('#f2c14a', 0.2), { at: [0, 23.1, 0] }));
  tower.add(M(cyl(0.04, 1.4, 6), metal('#f2c14a', 0.2), { at: [0, 23.8, 0] }));
  tower.add(inked(M(cyl(1.0, 0.12, 40), paint('#2a2430'), { at: [0, 13.2, 1.53], rot: [Math.PI / 2, 0, 0] })));
  tower.add(M(new THREE.CircleGeometry(0.92, 40), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.4 }), { at: [0, 13.2, 1.6], cast: false }));
  for (const x of [-0.7, 0.7]) tower.add(at(gothicWindow(0.5, 1.4, 1), x, 10.3, 1.52));
  tower.position.set(7.5, 0, FZ - 1.2);
  hall.add(tower);
  g.add(hall);
  // flags on poles from the facade (black and white Prussia, black white red Empire): they ripple with t
  const flags = [];
  for (const [x, cols] of [[-3.4, ['#151318', '#f4f2ea']], [3.4, ['#151318', '#f4f2ea', '#d22a2e']]]) {
    const pole = M(cyl(0.035, 2.4, 8), metal('#f2c14a', 0.25), { at: [x, 7.9, FZ + 0.9], rot: [0.75, 0, 0] });
    g.add(pole);
    const geo = new THREE.PlaneGeometry(1.4, 0.9, 12, 1);
    const fl = M(geo, new THREE.MeshStandardMaterial({ map: flagTex(cols), roughness: 0.7, side: THREE.DoubleSide }), { at: [x + 0.72, 8.3, FZ + 1.75] });
    fl.userData.base = geo.attributes.position.array.slice();
    fl.userData.floats = true;
    g.add(fl);
    flags.push(fl);
  }

  // ---- the square's dressing, in three depths ----
  const put = (o, x, z, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o; };
  for (const [x, z] of [[-4.6, -5.6], [4.6, -5.6], [-5.2, 2.4], [5.6, 2.6]]) put(streetLamp(), x, z);
  put(tree(7.5, 2, ['#e08a2a', '#d4562a', '#f0b23a']), -10.5, -4.5);
  put(tree(7, 5, ['#e8a030', '#c8462a', '#f2c24a']), 11.8, -3.2);
  put(tree(6, 8, ['#d4562a', '#f0b23a', '#e08a2a']), -12.5, 4);
  put(planter('#c8262e', 1), -1.9, FZ + 0.6); put(planter('#c8262e', 2), 1.9, FZ + 0.6);
  put(bench('#2a4a3a'), -7.2, -2.0, 0.4);
  put(mailbox(), 5.9, FZ + 0.9, -0.2);
  // houses either side of the hall, and a second row behind for depth
  [[-13.6, '#e6b24a', 'BÄCKEREI'], [-18.8, '#7fb0c8', null], [13.4, '#e88a5a', 'APOTHEKE'], [18.6, '#9ac27a', null]].forEach(([x, color, sign], i) => {
    const f = facade({ color, w: 5, h: 7 + (i % 2) * 1.5, seed: i + 3, sign, signBg: '#1e2a6e', signFg: '#ffd23a', shutter: '#2f6a5a', awning: ['#c8262e', '#fff4dc'] });
    f.position.set(x, 0, FZ - 0.5);
    g.add(f);
  });
  // a sentry box in Prussian stripes beside the door
  const sentry = new THREE.Group();
  const stripes = canvasTex(128, 512, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f2ea' : '#151318'; c.save(); c.translate(0, (i * h) / 8); c.transform(1, 0.35, 0, 1, 0, 0); c.fillRect(-w, 0, w * 3, h / 8); c.restore(); } });
  sentry.add(inked(M(new THREE.BoxGeometry(0.9, 2.2, 0.9), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.5 }), { at: [0, 1.1, 0] })));
  sentry.add(inked(M(new THREE.ConeGeometry(0.75, 0.5, 4), paint('#151318', { roughness: 0.3 }), { at: [0, 2.45, 0], rot: [0, Math.PI / 4, 0] })));
  sentry.add(M(new THREE.SphereGeometry(0.07, 10, 8), metal('#f2c14a', 0.2), { at: [0, 2.75, 0] }));
  put(sentry, 3.3, FZ + 0.75);
  // an advertising column (a Litfaß column) with posters, in the near foreground
  const lit = new THREE.Group();
  const posters = canvasTex(1024, 512, (c, w, h) => {
    const P = [['ZIRKUS', 'BUSCH', '#e8452c'], ['KÖPENICK', 'OKTOBER 1906', '#2a5fd0'], ['BIER', 'GARTEN', '#2f8f5a'], ['THEATER', 'HEUTE', '#e6b52a']];
    P.forEach(([a, b, col], i) => { c.fillStyle = col; c.fillRect(i * 256 + 6, 10, 244, h - 20); c.fillStyle = '#fff4dc'; c.textAlign = 'center'; c.font = '900 58px "Arial Black", sans-serif'; c.fillText(a, i * 256 + 128, 190); c.font = '900 38px "Arial Black", sans-serif'; c.fillText(b, i * 256 + 128, 300); });
  });
  lit.add(inked(M(cyl(0.6, 2.6, 32), new THREE.MeshStandardMaterial({ map: posters, roughness: 0.6 }), { at: [0, 1.3, 0] })));
  lit.add(inked(M(cyl(0.68, 0.18, 32), paint('#2a4a3a', { roughness: 0.3 }), { at: [0, 0.09, 0] })));
  lit.add(inked(M(new THREE.SphereGeometry(0.66, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), paint('#2a4a3a', { roughness: 0.3 }), { at: [0, 2.62, 0] })));
  lit.add(M(new THREE.SphereGeometry(0.09, 10, 8), metal('#f2c14a', 0.2), { at: [0, 3.3, 0] }));
  put(lit, 3.4, 2.8);
  // a green iron street pump
  const pump = new THREE.Group(), pg = paint('#2f6a4a', { roughness: 0.3 });
  pump.add(inked(M(cyl(0.14, 1.5, 16, 0.12), pg, { at: [0, 0.75, 0] })));
  pump.add(inked(M(new THREE.SphereGeometry(0.17, 14, 10), pg, { at: [0, 1.55, 0] })));
  pump.add(inked(M(cyl(0.035, 0.5, 8), pg, { at: [0, 1.0, 0.2], rot: [1.2, 0, 0] })));
  pump.add(inked(M(cyl(0.025, 0.8, 8), pg, { at: [0.2, 1.4, 0], rot: [0, 0, 1.1] })));
  pump.add(M(cyl(0.3, 0.08, 18), matte('#6a6a70'), { at: [0, 0.04, 0.35] }));
  put(pump, -3.4, 1.6, 0.4);
  // a handcart with barrels and crates, pigeons pecking
  const cart = new THREE.Group(), cw = paint('#9a5a2a', { roughness: 0.45 });
  cart.add(inked(M(rbox(1.4, 0.12, 0.9, 0.02), cw, { at: [0, 0.55, 0] })));
  for (const s of [-1, 1]) cart.add(inked(M(new THREE.TorusGeometry(0.32, 0.035, 8, 20), paint('#3a2a22'), { at: [0, 0.32, s * 0.5] })));
  cart.add(inked(M(cyl(0.025, 1.3, 6), cw, { at: [-1.2, 0.6, 0.3], rot: [0, 0, 1.4] })));
  cart.add(inked(M(cyl(0.23, 0.55, 16, 0.2), paint('#8a5a2a', { roughness: 0.5 }), { at: [0.3, 0.885, 0.1] })));
  const cr = crate(0.42, 3, '#c98a4e'); cr.position.set(-0.3, 0.61, -0.1); cart.add(cr);
  for (let i = 0; i < 6; i++) cart.add(M(new THREE.SphereGeometry(0.06, 10, 8), paint(['#e8322d', '#ff9a1f', '#ffd23a'][i % 3], { roughness: 0.3 }), { at: [-0.42 + (i % 3) * 0.12, 1.06, -0.2 + Math.floor(i / 3) * 0.14] }));
  put(cart, 6.4, 0.2, -0.5);
  const pigeon = () => { const p = new THREE.Group(), gr = paint('#8a8c9a', { roughness: 0.4 }); p.add(inked(M(new THREE.SphereGeometry(0.08, 12, 10), gr, { at: [0, 0.09, 0], scale: [0.8, 0.8, 1.3] }), 0.006)); p.add(inked(M(new THREE.SphereGeometry(0.045, 10, 8), paint('#5a6a7a'), { at: [0, 0.17, 0.08] }), 0.005)); p.add(M(new THREE.ConeGeometry(0.012, 0.04, 6), paint('#e8a030'), { at: [0, 0.165, 0.13], rot: [Math.PI / 2, 0, 0] })); return p; };
  const pigeons = [[-1.8, 3.4, 0.3], [-1.3, 3.9, 2.4], [1.6, 3.6, -0.8], [2.0, 4.2, 1.2]].map(([x, z, y]) => put(pigeon(), x, z, y));
  for (const [x, z] of [[-8.5, -6.4], [8.8, -5.2]]) put(crate(0.6, x > 0 ? 4 : 2, '#a9855a'), x, z, 0.3);

  // ---- a hired cab (a Droschke) waiting at the kerb, its horse out of the picture to the right: TO BERLIN ----
  const cab = new THREE.Group(), lac = paint('#1d1b22', { roughness: 0.18 }), cabRed = paint('#7a1a1a', { roughness: 0.3 }), br = metal('#f2c14a', 0.2);
  cab.add(inked(M(rbox(1.7, 1.05, 1.1, 0.08), lac, { at: [-0.2, 1.05, 0] })));
  cab.add(inked(M(rbox(1.72, 0.12, 1.12, 0.03), cabRed, { at: [-0.2, 0.56, 0] })));
  cab.add(inked(M(new THREE.CylinderGeometry(0.62, 0.62, 1.16, 20, 1, false, 0, Math.PI), paint('#2a2830', { roughness: 0.5 }), { at: [-0.55, 1.55, 0], rot: [Math.PI / 2, 0, Math.PI / 2], scale: [1, 1, 0.55] })));
  cab.add(inked(M(rbox(0.5, 0.5, 1.0, 0.04), lac, { at: [0.95, 1.25, 0] })));
  cab.add(inked(M(rbox(0.55, 0.08, 1.05, 0.02), cabRed, { at: [0.95, 1.52, 0] })));
  for (const [x, r] of [[-0.7, 0.55], [0.85, 0.4]]) for (const z of [-0.62, 0.62]) {
    const wh = G(inked(M(new THREE.TorusGeometry(r, 0.04, 8, 28), paint('#7a1a1a', { roughness: 0.3 })), 0.006), M(cyl(0.07, 0.1, 12), br, { rot: [Math.PI / 2, 0, 0] }));
    for (let k = 0; k < 6; k++) wh.add(M(rbox(0.03, r * 2, 0.025, 0.008), paint('#7a1a1a', { roughness: 0.3 }), { rot: [0, 0, (k / 6) * Math.PI] }));
    wh.position.set(x, r, z); cab.add(wh);
  }
  cab.add(M(new THREE.PlaneGeometry(0.85, 0.32), new THREE.MeshStandardMaterial({ map: signTex(['TO BERLIN'], { w: 512, h: 192, bg: '#fff4dc', fg: '#1e2a6e', border: '#b8862c' }), roughness: 0.6 }), { at: [-0.25, 1.15, 0.556], cast: false }));
  cab.add(inked(M(rbox(0.06, 0.6, 0.04, 0.02), br, { at: [-0.95, 1.2, 0.57] }), 0.005)); // the door's brass handle bar
  for (const z of [-0.6, 0.6]) cab.add(M(new THREE.SphereGeometry(0.07, 12, 10), glow('#ffd88a', 2.0), { at: [1.25, 1.35, z], cast: false }));
  cab.add(inked(M(rbox(0.3, 0.06, 0.4, 0.02), lac, { at: [-0.95, 0.38, 0.62] }), 0.006)); // the step
  cab.add(inked(M(cyl(0.025, 2.4, 6), matte('#6a4a2c'), { at: [2.4, 0.75, 0.3], rot: [0, 0, Math.PI / 2 - 0.12] }), 0.005)); // the shafts, out to the horse
  cab.add(inked(M(cyl(0.025, 2.4, 6), matte('#6a4a2c'), { at: [2.4, 0.75, -0.3], rot: [0, 0, Math.PI / 2 - 0.12] }), 0.005));
  cab.position.set(4.25, 0, -5.4);
  g.add(cab);

  // ---- the cast ----
  const cast = makeCast(g, { ground: () => 0 });
  const voigt = cast.add('voigt', makeStickman(LOOK.voigt), { at: [14, 0, 6], yaw: 0, face: 'smug' });
  const sold = [0, 1, 2, 3, 4, 5].map((i) => cast.add('s' + i, makeStickman(soldierLook(i)), { at: [i % 2 ? 0.55 : -0.55, 0, -3.3 - Math.floor(i / 2) * 1.3], yaw: 0, face: 'stern' }));
  const ghost = cast.add('ghost', makeEmptyUniform(), { at: [0, 0, FZ + 0.7], yaw: 0, idle: 0 });
  const townMayor = cast.add('mayor', makeStickman(LOOK.mayor), { at: [16, 0, 6], yaw: 0, face: 'worried' });
  // slung rifles on every back; the door guards' rifles held across the doors while the building is sealed
  const slung = sold.map((s, i) => { const rf = rifle({ seed: i }); g.add(rf); cast.attach(rf, -10, s.actor.sockets.body, { pos: [-0.12, -0.33, -0.26], rot: [0.12, 0, 0.3] }); return rf; });
  dressCaptain(cast, voigt, g);
  const SEAL = 19, OPEN = [40.0, 40.4], FINAL = 54; // guards at the doors from SEAL; the bayonets lowered (off screen) at OPEN; the end from FINAL

  // 7. sealed: two guards cross bayonets at each door (from t = 19, while the place is off screen, they stand there)
  const DOORS = [{ x: 0, z: FZ + 1.25, t: W.sealed }, { x: -5, z: FZ + 1.25, t: W.townhall }];
  const guards = [];
  DOORS.forEach((d, di) => [-1, 1].forEach((side) => {
    const i = di * 2 + (side < 0 ? 0 : 1), s = sold[i], sign = -side; // sign +1: the guard on the left, his tip goes to +x
    const P = [d.x + side * 0.75, 0, d.z];
    s.at(SEAL).stand({ at: P, yaw: 0 });
    const rf = rifle({ seed: i + 3 });
    rf.userData.carried = true; // (held: not part of the set the hands meet)
    g.add(rf);
    const low = sign > 0 ? 'R' : 'L', high = sign > 0 ? 'L' : 'R';
    const HL = new THREE.Vector3(P[0] - sign * 0.12, 0.95, P[2] + 0.3 + sign * 0.02), HH = new THREE.Vector3(P[0] + sign * 0.3, 1.15, P[2] + 0.35 + sign * 0.02);
    const dirX = HH.clone().sub(HL).normalize();
    const crossButt = HL.clone().addScaledVector(dirX, -0.35);
    const orderButt = new THREE.Vector3(P[0] - sign * 0.3, 0.0, P[2] + 0.14);
    const k = (t) => ease(seg(t, d.t - 0.42, d.t)) * (1 - ease(seg(t, OPEN[0], OPEN[1])));
    const pose = (t) => {
      const kk = k(t), butt = orderButt.clone().lerp(crossButt, kk), dir = new THREE.Vector3(0, 1, 0).lerp(dirX, kk).normalize();
      return { butt, dir, a: 0.82 + (0.35 - 0.82) * kk };
    };
    guards.push({ rf, pose, from: SEAL, to: FINAL });
    s.at(SEAL + 0.2).reach((t) => { const p = pose(t); return p.butt.clone().addScaledVector(p.dir, p.a).toArray(); }, { hand: low, hold: FINAL - SEAL - 0.2 });
    s.at(d.t - 0.45).reach((t) => { const p = pose(t); return p.butt.clone().addScaledVector(p.dir, p.a + 0.47).toArray(); }, { hand: high, hold: OPEN[1] - d.t + 0.45, in: 0.3 });
    s.at(d.t).face('stern');
  }));
  sold[4].at(20).stand({ at: [-2.4, 0, FZ + 1.5], yaw: 0.15 });
  sold[5].at(20).stand({ at: [2.05, 0, FZ + 1.6], yaw: -0.15 });

  // 13. "He sent the mayor to Berlin under guard": two soldiers march the mayor, hands up, to the cab; the captain
  // strolls off the other way
  const GO = 41.45, SPEED = 0.8, D = [0.9, 0, 0.43], PERP = [-0.43, 0, 0.9];
  const M0 = [1.0, 0, -5.2], along = (P0, k) => [P0[0] + D[0] * k, 0, P0[2] + D[2] * k];
  const A0 = [M0[0] - D[0] * 0.95, 0, M0[2] - D[2] * 0.95], B0 = [M0[0] - PERP[0] * 0.8, 0, M0[2] - PERP[2] * 0.8];
  const WALK = SPEED * 1.75;
  townMayor.at(40.5).stand({ at: M0, yaw: Math.atan2(D[0], D[2]) });
  townMayor.at(GO).walkTo(along(M0, WALK), { speed: SPEED, yaw: Math.atan2(D[0], D[2]) });
  townMayor.at(40.6).handsUp(4.0, { face: 'worried', high: 0.55 }).lookAt([0.8, 1.6, 2.0], { dur: 3.5 });
  townMayor.at(W.mayorSent - 0.1).gag('sweat', { dur: 1.2 });
  sold[4].at(40.5).stand({ at: A0, yaw: Math.atan2(D[0], D[2]) });
  sold[5].at(40.5).stand({ at: B0, yaw: Math.atan2(D[0], D[2]) });
  sold[4].at(GO).walkTo(along(A0, WALK), { speed: SPEED, yaw: Math.atan2(D[0], D[2]) });
  sold[5].at(GO).walkTo(along(B0, WALK), { speed: SPEED, yaw: Math.atan2(D[0], D[2]) });
  townMayor.at(45).stand({ at: [16, 0, 6], yaw: 0 });
  voigt.at(40.5).stand({ at: [0.7, 0, -4.1], yaw: -0.96 }); // (he strolls off the other way, out of the left of the frame)
  voigt.at(GO).walkTo([-1.6, 0, -2.5], { speed: 1.2, yaw: -0.96 }).face('smug');
  voigt.at(45).stand({ at: [14, 0, 6], yaw: 0 });

  // 16. the end: the empty uniform stands in the doorway, and every soldier salutes it
  sold.forEach((s, i) => {
    const P = [[-0.85, FZ + 1.3, 0.7], [0.85, FZ + 1.3, -0.7], [-2.4, FZ + 1.7, 0.6], [2.4, FZ + 1.7, -0.6], [-3.5, FZ + 2.3, 0.5], [3.5, FZ + 2.4, -0.5]][i];
    s.at(FINAL).stand({ at: [P[0], 0, P[1]], yaw: P[2] });
    s.at(FINAL + 1.2 + i * 0.06).salute(Infinity, { face: 'stern' });
  });
  ghost.at(-10).stand({ at: [0, 0, FZ + 0.7], yaw: 0 });

  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' && e.t > 41 && e.t < 44) dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#c9b8a2', life: 0.5, spread: 0.18, opacity: 0.3, seed: Math.round(e.t * 100) });

  // ---- the flights ----
  const shots = [
    // 7. SEALED: from the name over the door ("Köpenick") down to the crossed bayonets at the door ("town hall")
    { name: 'townhall: they sealed the town hall', from: CUT.sealed, to: CUT.mayor, in: 'dissolve', mood: SQUARE, shadow: 22,
      T: [CUT.sealed, W.kopenick, W.sealed, W.townhall, CUT.mayor],
      pos: [[0.45, 2.5, 6.2], [0.42, 2.4, 4.6], [0.36, 2.1, 1.6], [0.32, 1.9, -0.4], [0.32, 1.89, -0.6]],
      look: [[0, 2.8, FZ], [0, 2.7, FZ], [0, 2.1, FZ + 0.6], [0, 1.7, FZ + 1.2], [0, 1.7, FZ + 1.2]],
      fov: [40, 38, 40, 42, 42], focus: [12, 10.6, 8.5, 5.6, 5.3], K: [40, 60, 80, 90, 90], band: 0.05, pace: 'push' },
    // 13. UNDER GUARD: the mayor marched to the TO BERLIN cab, the captain strolling off the other way
    { name: 'townhall: he sent the mayor to Berlin under guard', from: CUT.guard, to: CUT.train, in: 'dissolve', mood: SQUARE, shadow: 22,
      T: [CUT.guard, W.mayorSent, W.berlinSent, W.guard, CUT.train],
      pos: [[1.2, 1.75, 3.0], [1.3, 1.7, 2.2], [1.42, 1.65, 1.2], [1.56, 1.59, 0.1], [1.57, 1.58, 0.0]],
      look: [[2.6, 1.25, -4.9], [2.6, 1.25, -4.9], [2.6, 1.25, -4.9], [2.6, 1.25, -4.9], [2.6, 1.25, -4.9]],
      fov: [54, 54, 54, 54, 54], focus: [8.0, 7.2, 6.2, 5.1, 5.0], K: [40, 50, 60, 70, 70], band: 0.04, pace: 'push' },
    // 16. THE END: a hard cut to the doorway: the empty uniform, saluted; the push lands on it on "did"
    { name: 'townhall: his uniform did', from: CUT.final, to: CUT.end, in: 'cut', mood: SQUARE, shadow: 22,
      T: [CUT.final, W.did, CUT.end],
      pos: [[0.15, 1.65, 0.2], [0.05, 1.5, -1.8], [0.04, 1.49, -2.0]],
      look: [[0, 1.25, FZ + 0.7], [0, 1.2, FZ + 0.7], [0, 1.2, FZ + 0.7]],
      fov: [44, 42, 42], focus: [7.5, 5.5, 5.3], K: [60, 80, 80], band: 0.05, pace: 'push' },
  ];

  function update(t) {
    voigt.actor.g.visible = t > 40.4 && t < 44.8;
    townMayor.actor.g.visible = t > 40.4 && t < 44.8;
    cab.visible = t > 40.4 && t < 44.8;
    ghost.actor.g.visible = t > FINAL;
    slung.forEach((rf, i) => { rf.visible = i >= 4 || t < SEAL || t > FINAL; });
    cast.update(t);
    for (const gd of guards) {
      gd.rf.visible = t >= gd.from && t < gd.to;
      if (!gd.rf.visible) continue;
      const p = gd.pose(t);
      gd.rf.position.copy(p.butt);
      gd.rf.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.dir);
    }
    for (const fl of flags) {
      const a = fl.geometry.attributes.position, b = fl.userData.base;
      for (let i = 0; i < a.count; i++) { const x = b[i * 3] + 0.7; a.array[i * 3 + 2] = b[i * 3 + 2] + Math.sin(x * 5 - t * 6) * 0.06 * x; }
      a.needsUpdate = true;
    }
    pigeons.forEach((p, i) => { p.rotation.x = Math.max(0, Math.sin(t * 5 + i * 1.7)) * 0.5; });
    dust.update(t);
  }
  return { g, cast, shots, update };
}
