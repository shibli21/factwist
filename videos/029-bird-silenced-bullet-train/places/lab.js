// 029 place: the TEST HALL. A long clear test pipe on steel stands across the room, an air launcher at its left end
// and a padded catcher at its right, pressure sensors wired to an oscilloscope on a cart, a table of model noses
// (blunt, cone, wedge, beak), a blackboard with a kingfisher's head sketched beside a train nose.
// ONE flight (CUT.s5): Nakatsu at the model table ("tested different shapes"); along the pipe to the launcher, the
// technician pulls the lever, the blunt model shoots down the pipe ("fired models down a pipe"); the camera runs back
// with it to the oscilloscope: a tall sharp spike (PRESSURE WAVE); the beak model fires; a low gentle hump; Nakatsu
// holds the beak model up beside the screen (BEST).
// Local space: floor y = 0, back wall at z = -4, the open side at +z where the camera works. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { xrayMat } from '@kit/toy/labels.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, pipe, scatter, concreteTex, signTex, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman, back } from '@kit/actor';
import { noseModel } from '../train.js';
import { NAKATSU_LAB, TECH, TECH2 } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const HALL = { ...MOOD.ROOM, sunDir: dir(18, 40), sun: '#fff0d8', sunI: 2.6, top: '#a89a8a', hor: '#efe2c8', gnd: '#5c5048', envI: 1.0, haze: '#d8c8b0', hazeD: 0.006, charTint: '#fff6e8', charShadow: [0.74, 0.72, 0.78], bloom: 0.6, exposure: 1.02, sat: 1.08 };
const PIPE = { x0: -6.2, x1: 6.0, y: 1.35, z: -1.5, r: 0.2 };
export const FIRE = [W.fired + 0.4, W.shape + 0.15]; // the models leave the launcher (a sound on each)
const RUN = 1.0; // seconds down the pipe
const KINDS = ['blunt', 'beak'];
const SCOPE = [2.75, 0, 0.55];
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
// the two traces on the screen (u 0..1 across, returns height): a tall sharp spike, a low gentle hump
const TRACE = [(u) => 0.3 * Math.exp(-Math.pow((u - 0.42) / 0.022, 2)) + 0.04 * Math.exp(-Math.pow((u - 0.47) / 0.05, 2)), (u) => 0.1 * Math.exp(-Math.pow((u - 0.5) / 0.13, 2))];
const DRAW = [FIRE[0] + RUN * 0.6, FIRE[1] + RUN * 0.6]; // each trace sweeps across from then

function gridTex() {
  return canvasTex(512, 340, (c, w, h) => {
    c.fillStyle = '#0a2418'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,220,160,0.22)'; c.lineWidth = 2;
    for (let x = 0; x <= w; x += w / 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y <= h; y += h / 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.font = '800 26px Poppins, "Arial Black", sans-serif';
    c.fillStyle = '#ff6a4a'; c.fillText('BLUNT', 16, 34);
    c.fillStyle = '#5ff0ff'; c.fillText('BEAK', 16, 66);
    c.fillStyle = 'rgba(160,240,190,0.8)'; c.fillText('PRESSURE', w - 160, h - 16);
  });
}
// a glowing line on the screen, drawn from the left up to `upto` (0..1) of its width
function ribbon(color, fn, wd, ht, th = 0.012, n = 160) {
  const geo = new THREE.PlaneGeometry(1, 1, n, 1);
  const m = M(geo, glow(color, 2.2), { cast: false, receive: false });
  const pos = geo.attributes.position;
  m.userData.set = (upto) => {
    const k = Math.max(1e-3, clamp01(upto));
    for (let i = 0; i <= n; i++) {
      const u = Math.min(i / n, k), x = -wd / 2 + u * wd, y = -ht / 2 + 0.06 + fn(u) * ht * 1.9;
      pos.setXYZ(i, x, y + th / 2, 0); // top row
      pos.setXYZ(i + n + 1, x, y - th / 2, 0); // bottom row
    }
    pos.needsUpdate = true;
    geo.computeBoundingSphere();
  };
  m.userData.set(0);
  return m;
}

export function buildLab() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ---- the room: concrete floor with a painted walkway, plaster walls, a window band, roof beams ----
  const floor = M(new THREE.PlaneGeometry(24, 16), mapped(concreteTex(6, 2), 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 2], cast: false });
  floor.material.map.repeat.set(6, 4);
  g.add(floor);
  for (const z of [0.15, 2.4]) g.add(M(new THREE.PlaneGeometry(18, 0.1), matte('#e3b23a', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, z], cast: false }));
  const plaster = paint('#ddd3bf', { roughness: 0.8, clearcoat: 0.1 });
  g.add(M(rbox(20, 5.5, 0.3, 0.03), plaster, { at: [0, 2.75, -4.15] }));
  g.add(M(rbox(20, 1.1, 0.32, 0.03), paint('#5a7a6a', { roughness: 0.6 }), { at: [0, 0.55, -4.12] })); // a painted dado
  for (const s of [-1, 1]) g.add(M(rbox(0.3, 5.5, 7, 0.03), plaster, { at: [s * 10, 2.75, -0.8] }));
  // the window band: dark glass with steel mullions, light coming through on to the back wall
  for (let i = 0; i < 6; i++) {
    const x = -7.5 + i * 3;
    g.add(M(rbox(2.4, 1.3, 0.06, 0.02), paint('#9fc4dc', { roughness: 0.05, emissive: '#cfe6f2', emissiveIntensity: 0.35 }), { at: [x, 3.85, -3.98], cast: false }));
    g.add(M(rbox(2.5, 1.4, 0.04, 0.02), steel(0.35), { at: [x, 3.85, -4.0] }), M(rbox(0.05, 1.3, 0.08, 0.01), steel(0.35), { at: [x, 3.85, -3.96] }));
  }
  for (let i = 0; i < 6; i++) g.add(M(rbox(0.25, 0.4, 9, 0.02), paint('#7a8490', { roughness: 0.4 }), { at: [-8 + i * 3.2, 5.3, -0.5] }));
  for (const x of [-5, -1, 3, 7]) { const p = F.pendant({ drop: 1.4, r: 0.22 }); at(p, x, 5.1, 0.2); g.add(p); }
  const lamp = new THREE.PointLight('#ffe6c0', 6, 14, 2);
  lamp.position.set(0, 4, 1.5);
  g.add(lamp);

  // ---- the test pipe: clear tube, flanges, stands, sensors and their cables ----
  const len = PIPE.x1 - PIPE.x0, pcx = (PIPE.x0 + PIPE.x1) / 2;
  // clear acrylic: a faint fill and bright edges, so the tube reads and what flies inside it shows
  g.add(M(new THREE.CylinderGeometry(PIPE.r, PIPE.r, len, 40, 1, true), xrayMat('#cfefff', { gain: 0.9, fill: 0.05 }), { at: [pcx, PIPE.y, PIPE.z], rot: [0, 0, Math.PI / 2], cast: false }));
  for (const s of [-1, 1]) g.add(M(cyl(0.015, len, 6), steel(0.25), { at: [pcx, PIPE.y - PIPE.r * 0.7, PIPE.z + s * PIPE.r * 0.7], rot: [0, 0, Math.PI / 2] }));
  for (let x = PIPE.x0; x <= PIPE.x1 + 0.01; x += len / 6) {
    g.add(M(cyl(PIPE.r + 0.05, 0.08, 28), steel(0.25), { at: [x, PIPE.y, PIPE.z], rot: [0, 0, Math.PI / 2] }));
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; g.add(M(cyl(0.012, 0.1, 6), brass(0.2), { at: [x, PIPE.y + Math.cos(a) * (PIPE.r + 0.035), PIPE.z + Math.sin(a) * (PIPE.r + 0.035)], rot: [0, 0, Math.PI / 2], cast: false })); }
    // an A-frame stand
    const st = G(M(rbox(0.06, 1.2, 0.06, 0.01), paint('#2f6fb3', { roughness: 0.35 }), { at: [0, 0.6, -0.3], rot: [0.25, 0, 0] }), M(rbox(0.06, 1.2, 0.06, 0.01), paint('#2f6fb3', { roughness: 0.35 }), { at: [0, 0.6, 0.3], rot: [-0.25, 0, 0] }), M(rbox(0.1, 0.06, 0.5, 0.01), paint('#2f6fb3', { roughness: 0.35 }), { at: [0, PIPE.y - PIPE.r - 0.05, 0] }), M(rbox(0.3, 0.04, 0.9, 0.01), iron(0.5), { at: [0, 0.02, 0] }));
    g.add(at(st, x, 0, PIPE.z));
  }
  const sensors = [-2.5, 0.5, 3.5];
  for (const x of sensors) {
    g.add(M(cyl(0.05, 0.14, 14), brass(0.2), { at: [x, PIPE.y + PIPE.r + 0.07, PIPE.z] }), M(cyl(0.03, 0.04, 10), matte('#1c1b20', 0.6), { at: [x, PIPE.y + PIPE.r + 0.16, PIPE.z] }));
    g.add(M(pipe([[x, PIPE.y + PIPE.r + 0.17, PIPE.z], [x + 0.3, PIPE.y + 0.9, PIPE.z + 0.5], [SCOPE[0] - 0.3, 1.5, SCOPE[2] - 0.3]], 0.012, 5, 30), matte(['#c8312c', '#f0b83a', '#1c1b20'][sensors.indexOf(x)], 0.6), { cast: false }));
  }
  // the launcher: a red air tank, a valve wheel, a gauge, the barrel into the pipe, the firing lever
  const L0 = PIPE.x0;
  g.add(M(cyl(0.38, 1.5, 28), paint('#c8312c', { roughness: 0.25 }), { at: [L0 - 1.05, PIPE.y, PIPE.z], rot: [0, 0, Math.PI / 2] }));
  for (const dx of [-1.8, -0.3]) g.add(M(new THREE.SphereGeometry(0.38, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), paint('#c8312c', { roughness: 0.25 }), { at: [L0 - 1.05 + (dx < -1 ? -0.75 : 0.75), PIPE.y, PIPE.z], rot: [0, 0, dx < -1 ? Math.PI / 2 : -Math.PI / 2] }));
  g.add(M(cyl(0.24, 0.35, 20), steel(0.25), { at: [L0 - 0.15, PIPE.y, PIPE.z], rot: [0, 0, Math.PI / 2] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.1, PIPE.y - 0.3, 0.1, 0.02), iron(0.5), { at: [L0 - 1.05 + s * 0.5, (PIPE.y - 0.3) / 2, PIPE.z] }));
  g.add(M(new THREE.TorusGeometry(0.18, 0.025, 8, 24), paint('#f0b83a'), { at: [L0 - 1.05, PIPE.y + 0.55, PIPE.z], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.02, 0.18, 8), steel(0.3), { at: [L0 - 1.05, PIPE.y + 0.45, PIPE.z] }));
  const gauge = G(M(cyl(0.1, 0.04, 24), steel(0.2), { rot: [Math.PI / 2, 0, 0] }), M(new THREE.CircleGeometry(0.085, 24), paint('#f4f1e8', { roughness: 0.5 }), { at: [0, 0, 0.021], cast: false }), M(rbox(0.008, 0.07, 0.004, 0.002), paint('#c8312c'), { at: [0.02, 0.02, 0.025], rot: [0, 0, -0.6], cast: false }));
  g.add(at(gauge, L0 - 0.6, PIPE.y + 0.38, PIPE.z + 0.15));
  const lever = new THREE.Group();
  const LEV = [L0 + 1.2, PIPE.z + 1.0]; // the firing post stands in front of the technician
  lever.position.set(LEV[0], 0.95, LEV[1]);
  g.add(lever, M(rbox(0.2, 0.95, 0.2, 0.03), paint('#3a4a5a', { roughness: 0.4 }), { at: [LEV[0], 0.47, LEV[1]] }));
  g.add(M(pipe([[LEV[0], 0.3, LEV[1]], [LEV[0] - 0.4, 0.05, LEV[1] - 0.6], [L0 - 0.6, 0.05, PIPE.z + 0.2], [L0 - 0.6, PIPE.y - 0.3, PIPE.z]], 0.02, 6, 30), matte('#1c1b20', 0.6), { cast: false }));
  lever.add(M(cyl(0.022, 0.5, 8), steel(0.25), { at: [0, 0.25, 0] }), M(new THREE.SphereGeometry(0.06, 12, 8), paint('#1c1b20', { roughness: 0.3 }), { at: [0, 0.5, 0] }));
  const grip = new THREE.Object3D();
  grip.position.set(0, 0.5, 0);
  lever.add(grip);
  // the catcher at the far end: a padded box on a frame
  g.add(M(rbox(0.9, 0.9, 0.9, 0.06), paint('#f0b83a', { roughness: 0.4 }), { at: [PIPE.x1 + 0.5, PIPE.y, PIPE.z] }), M(rbox(0.7, 0.7, 0.92, 0.1), matte('#2a2c32', 0.95), { at: [PIPE.x1 + 0.55, PIPE.y, PIPE.z] }));
  g.add(M(rbox(0.1, PIPE.y - 0.45, 0.8, 0.02), iron(0.5), { at: [PIPE.x1 + 0.5, (PIPE.y - 0.45) / 2, PIPE.z] }));
  g.add(M(new THREE.PlaneGeometry(1.4, 0.4), mapped(signTex(['DANGER: TEST'], { w: 512, h: 140, bg: '#f0b83a', fg: '#1c1b20', border: '#1c1b20' }), 0.5), { at: [PIPE.x1 + 0.5, 2.15, PIPE.z], cast: false }));

  // ---- the models in flight and the glow of the wave in front of each ----
  const flying = KINDS.map((k) => { const m = noseModel(k, { r: 0.11, body: 0.35 }); m.visible = false; g.add(m); return m; });
  const waves = KINDS.map((k, i) => { const m = M(cyl(PIPE.r * 0.92, i ? 0.9 : 0.08, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(i ? '#5ff0ff' : '#ff6a3a').multiplyScalar(i ? 1.2 : 2.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), { rot: [0, 0, Math.PI / 2], cast: false }); g.add(m); return m; });
  const puff = puffs();
  g.add(puff.g);
  FIRE.forEach((tf, i) => { puff.burst(tf + RUN, [PIPE.x1 + 0.1, PIPE.y, PIPE.z + 0.4], { count: i ? 3 : 9, size: i ? 0.25 : 0.5, color: '#efe9e0', life: 0.8, spread: i ? 0.3 : 0.8, rise: 0.2, opacity: i ? 0.3 : 0.6, seed: 120 + i }); puff.burst(tf, [L0 - 0.2, PIPE.y + 0.1, PIPE.z + 0.3], { count: 5, size: 0.3, color: '#f4f1ea', life: 0.6, spread: 0.4, opacity: 0.45, seed: 130 + i }); });
  timed.push((t) => {
    FIRE.forEach((tf, i) => {
      const u = (t - tf) / RUN, m = flying[i];
      m.visible = u > -0.6 && u < 1.15;
      const x = u < 0 ? L0 - 0.05 : PIPE.x0 + 0.2 + (len - 0.4) * Math.min(1, u * u * 0.4 + u * 0.6);
      m.position.set(x + (u < 0 ? -0.2 * clamp01(-u / 0.6) : 0), PIPE.y, PIPE.z);
      const wv = waves[i], wu = (t - tf) / (RUN * 0.55); // the wave runs ahead, faster than the model
      wv.visible = wu > 0 && wu < 1.25;
      wv.position.set(PIPE.x0 + 0.5 + (len - 0.6) * Math.min(1, wu), PIPE.y, PIPE.z);
      wv.material.opacity = (i ? 0.35 : 0.85) * (wu < 1 ? 1 : 1 - (wu - 1) / 0.25);
    });
    puff.update(t);
  });

  // ---- the oscilloscope cart and its screen ----
  const cart = new THREE.Group();
  at(cart, SCOPE[0], 0, SCOPE[2], -0.2);
  g.add(cart);
  cart.add(M(rbox(1.2, 0.06, 0.8, 0.02), steel(0.3), { at: [0, 0.8, 0] }), M(rbox(1.2, 0.06, 0.8, 0.02), steel(0.3), { at: [0, 0.25, 0] }));
  for (const [x, z] of [[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.35], [0.55, 0.35]]) cart.add(M(cyl(0.025, 0.8, 8), steel(0.3), { at: [x, 0.43, z] }), M(cyl(0.05, 0.04, 10), matte('#1c1b20', 0.8), { at: [x, 0.04, z], rot: [Math.PI / 2, 0, 0] }));
  cart.add(M(rbox(1.05, 0.78, 0.7, 0.06), paint('#c9c4b6', { roughness: 0.45 }), { at: [0, 1.24, -0.05] }));
  cart.add(M(rbox(0.9, 0.62, 0.04, 0.05), matte('#1c1b20', 0.6), { at: [-0.04, 1.26, 0.3] }));
  const scr = new THREE.Group();
  scr.position.set(-0.06, 1.26, 0.325);
  cart.add(scr);
  const SW = 0.76, SH = 0.5;
  scr.add(M(new THREE.PlaneGeometry(SW, SH), new THREE.MeshStandardMaterial({ map: gridTex(), emissive: '#ffffff', emissiveMap: gridTex(), emissiveIntensity: 0.6, roughness: 0.3 }), { cast: false }));
  const traces = [ribbon('#ff6a3a', TRACE[0], SW * 0.94, SH * 0.9), ribbon('#5ff0ff', TRACE[1], SW * 0.94, SH * 0.9)];
  traces.forEach((r, i) => { r.position.z = 0.003 + i * 0.001; scr.add(r); });
  for (let i = 0; i < 5; i++) cart.add(M(cyl(0.035, 0.03, 12), paint(['#e8e6e0', '#e8e6e0', '#f0b83a', '#2f9e5a', '#c8312c'][i], { roughness: 0.3 }), { at: [0.45, 1.5 - i * 0.12, 0.3], rot: [Math.PI / 2, 0, 0] }));
  cart.add(M(rbox(0.5, 0.3, 0.5, 0.04), paint('#3a4a5a', { roughness: 0.4 }), { at: [0, 0.45, 0] }), M(rbox(0.3, 0.04, 0.24, 0.01), paint('#f4f1e8', { roughness: 0.6 }), { at: [0.3, 0.84, 0.2], rot: [0, 0.3, 0] }));
  timed.push((t) => { traces.forEach((r, i) => r.userData.set((t - DRAW[i]) / 0.7)); });

  // ---- the model table: four noses on little brass stands, with name cards ----
  const table = G(M(rbox(2.0, 0.06, 0.8, 0.02), paint('#9a6a3c', { roughness: 0.45, clearcoat: 0.5 }), { at: [0, 0.82, 0] }), ...[[-0.9, -0.33], [0.9, -0.33], [-0.9, 0.33], [0.9, 0.33]].map(([x, z]) => M(rbox(0.06, 0.82, 0.06, 0.01), iron(0.5), { at: [x, 0.41, z] })));
  const TX = 0.4, TZ = 0.75;
  at(table, TX, 0, TZ);
  g.add(table);
  const models = {};
  ['blunt', 'cone', 'wedge', 'beak'].forEach((k, i) => {
    const x = TX - 0.75 + i * 0.5;
    const stand = G(M(cyl(0.07, 0.02, 16), brass(0.2), { at: [0, 0.86, 0] }), M(cyl(0.012, 0.12, 8), brass(0.2), { at: [0, 0.92, 0] }));
    at(stand, x, 0, TZ - 0.05);
    g.add(stand);
    const m = noseModel(k, { r: 0.07, body: 0.12 });
    m.rotation.y = 0.55; // noses to the right, a little toward the camera, so their profiles show
    const holder = new THREE.Group();
    holder.position.set(x, 1.05, TZ - 0.05);
    holder.add(m);
    m.position.set(...[0, 0, 0]);
    g.add(holder);
    models[k] = holder;
    g.add(M(new THREE.PlaneGeometry(0.34, 0.1), mapped(signTex([k.toUpperCase()], { w: 256, h: 76, bg: '#f4f1e8', fg: '#1c2a4a', border: '#1c2a4a' }), 0.6), { at: [x, 0.856, TZ + 0.25], rot: [-Math.PI / 2 + 0.4, 0, 0], cast: false }));
  });

  // ---- dressing: blackboard with the kingfisher sketch, shelves, cabinets, clock, a desk, gas bottles, posters ----
  const bb = F.blackboard({ w: 2.6, h: 1.4, seed: 3, draw: (c, w, h) => {
    c.strokeStyle = 'rgba(244,241,230,0.9)'; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
    // a kingfisher's head and beak, left
    c.beginPath(); c.arc(w * 0.2, h * 0.42, h * 0.16, Math.PI * 0.55, Math.PI * 2.2); c.stroke();
    c.beginPath(); c.moveTo(w * 0.27, h * 0.36); c.lineTo(w * 0.46, h * 0.43); c.lineTo(w * 0.27, h * 0.5); c.stroke();
    c.beginPath(); c.arc(w * 0.22, h * 0.38, 9, 0, Math.PI * 2); c.fill();
    // "=" and a train nose, right
    c.beginPath(); c.moveTo(w * 0.5, h * 0.4); c.lineTo(w * 0.56, h * 0.4); c.moveTo(w * 0.5, h * 0.47); c.lineTo(w * 0.56, h * 0.47); c.stroke();
    c.beginPath(); c.moveTo(w * 0.95, h * 0.3); c.lineTo(w * 0.78, h * 0.3); c.quadraticCurveTo(w * 0.66, h * 0.36, w * 0.6, h * 0.5); c.lineTo(w * 0.95, h * 0.55); c.stroke();
    c.fillStyle = 'rgba(240,214,122,0.95)'; c.font = `bold ${h * 0.11}px "Segoe Print", "Comic Sans MS", cursive`;
    c.fillText('less shove?', w * 0.08, h * 0.85);
  } });
  at(bb, -2.6, 2.4, -3.98);
  g.add(bb);
  const shelf = F.bookcase({ w: 1.6, h: 2.4, seed: 4 });
  at(shelf, -8.4, 0, -3.6);
  g.add(shelf);
  g.add(at(F.filingCabinet({ seed: 2 }), 6.0, 0, -3.6), at(F.filingCabinet({ seed: 3, color: '#4a5a6a' }), 6.65, 0, -3.6));
  const clock = F.wallClock(0.3);
  at(clock, 2.6, 3.3, -3.98);
  g.add(clock);
  const desk = F.desk({ w: 1.6, d: 0.8 });
  at(desk, 8.2, 0, -2.6, -Math.PI / 2 + 0.2);
  g.add(desk);
  // a 1990s computer: a beige box and a deep monitor
  g.add(at(G(M(rbox(0.5, 0.42, 0.45, 0.04), paint('#d9d3c0', { roughness: 0.5 }), { at: [0, 1.06, 0] }), M(rbox(0.36, 0.28, 0.02, 0.02), paint('#1f3a4a', { roughness: 0.1, emissive: '#2a6a8a', emissiveIntensity: 0.5 }), { at: [0, 1.08, 0.23] }), M(rbox(0.5, 0.08, 0.4, 0.02), paint('#d9d3c0', { roughness: 0.5 }), { at: [0, 0.82, 0] })), 8.0, 0, -2.4, -Math.PI / 2 + 0.3));
  for (const [x, c] of [[8.9, '#2f6fb3'], [9.3, '#2f9e5a'], [9.6, '#c8312c']]) g.add(M(cyl(0.16, 1.4, 16), paint(c, { roughness: 0.3 }), { at: [x, 0.7, -3.5] }), M(cyl(0.05, 0.16, 8), brass(0.2), { at: [x, 1.48, -3.5] }));
  g.add(M(new THREE.PlaneGeometry(1.1, 1.5), mapped(signTex(['SAFETY', { t: 'FIRST', size: 0.9 }, { t: 'EYES ON THE PIPE', size: 0.32 }], { w: 300, h: 420, bg: '#f0b83a', fg: '#1c1b20', border: '#1c1b20' }), 0.6), { at: [4.6, 2.5, -3.98], cast: false }));
  g.add(M(new THREE.PlaneGeometry(1.4, 1.0), mapped(signTex(['NOSE SHAPE', { t: 'TESTS', size: 0.8 }], { w: 420, h: 300, bg: '#f4f1e8', fg: '#1c2a4a', border: '#2f6fb3' }), 0.6), { at: [-6.4, 2.6, -3.98], cast: false }));
  g.add(at(F.wasteBasket({ seed: 3 }), -4.6, 0, -0.4), at(F.deskFan({}), 8.5, 0.86, -2.0));
  g.add(at(G(M(rbox(0.6, 0.35, 0.35, 0.04), paint('#c8312c', { roughness: 0.3 }), { at: [0, 0.18, 0] }), M(rbox(0.62, 0.05, 0.37, 0.02), steel(0.3), { at: [0, 0.36, 0] })), -2.0, 0, 1.6, 0.3)); // a toolbox
  g.add(M(cyl(0.09, 0.5, 14), paint('#c8312c', { roughness: 0.3 }), { at: [-9.5, 0.25, 0.5] }));
  g.add(at(F.swivelChair({}), 4.6, 0, 1.9, 2.6));
  for (const [x, z, s] of [[-3.8, -2.6, 0.6], [-3.2, -2.7, 0.5], [4.6, -2.6, 0.7]]) g.add(M(rbox(s, s, s, 0.03), paint('#a9855a', { roughness: 0.6, clearcoat: 0.2 }), { at: [x, s / 2, z] }));
  g.add(at(G(M(cyl(0.45, 0.08, 24), paint('#c8312c', { roughness: 0.4 }), { at: [0, 0.45, -0.25], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.45, 0.08, 24), paint('#c8312c', { roughness: 0.4 }), { at: [0, 0.45, 0.25], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.3, 0.45, 20), matte('#1c1b20', 0.7), { at: [0, 0.45, 0], rot: [Math.PI / 2, 0, 0] })), -1.4, 0, -2.9, 0.2)); // a cable reel
  g.add(at(G(M(rbox(1.6, 0.05, 0.7, 0.01), paint('#e9e6de', { roughness: 0.4 }), { at: [0, 0.75, 0] }), ...[[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]].map(([x, z]) => M(cyl(0.02, 0.75, 6), steel(0.3), { at: [x, 0.375, z] })), M(rbox(0.32, 0.03, 0.42, 0.01), paint('#f4f1e8', { roughness: 0.6 }), { at: [-0.3, 0.79, 0], rot: [0, 0.2, 0] }), M(cyl(0.05, 0.1, 12), paint('#2f6fb3'), { at: [0.4, 0.82, 0.1] }), M(rbox(0.4, 0.12, 0.3, 0.02), paint('#3a4a5a', { roughness: 0.4 }), { at: [0.2, 0.84, -0.15] })), -3.6, 0, 0.9, 0.15)); // a bench with papers and an instrument
  g.add(at(F.easel ? F.easel({}) : new THREE.Group(), -8.2, 0, 0.5, 0.6));

  // ---- people ----
  const nak = cast.add('nakatsu', makeStickman(NAKATSU_LAB), { at: [TX + 0.9, 0, TZ - 0.85], yaw: -0.1, face: 'calm' });
  const tech = cast.add('tech', makeStickman(TECH), { at: [L0 + 0.45, 0, PIPE.z + 1.35], yaw: 0.45, face: 'stern' });
  const tech2 = cast.add('tech2', makeStickman(TECH2), { at: [SCOPE[0] + 1.15, 0, SCOPE[2] + 0.35], yaw: -0.75, face: 'calm' });
  // "tested different shapes": Nakatsu runs a hand along the models, then looks left to the launcher
  nak.at(CUT.s5 - 0.3).lookAt(models.blunt, { dur: 0.9 }).face('think');
  nak.at(W.team).point(models.blunt, { hand: 'R', hold: 0.5 }).then.point(models.cone, { hand: 'R', hold: 0.4 }).then.point(models.wedge, { hand: 'R', hold: 0.4 });
  nak.at(W.team + 0.6).lookAt(models.wedge, { dur: 0.8 });
  nak.at(W.fired - 0.2).lookAt([L0, PIPE.y, PIPE.z], { dur: 1.2 });
  nak.at(FIRE[0] + 0.2).lookAt(() => flying[0], { dur: 0.6 }).after(0.6).lookAt(traces[0], { dur: 1.6 });
  // "a shape like the kingfisher's beak": he picks up the beak model and holds it up beside the screen; "on top"
  nak.at(W.shape - 0.35).pickUp(models.beak, { hand: 'L', carry: [0.55, 0.15, 0.62] }).lookAt(models.beak, { dur: 0.8 });
  nak.at(W.beak + 0.1).lookAt(traces[1], { dur: 0.9 }).face('happy');
  nak.at(W.top - 0.3).lookAt([TX + 0.6, 1.6, 6], { dur: 1.2 }).face('smug');
  // the technician fires each shot; the other one watches the scope and points at the spike
  FIRE.forEach((tf) => tech.at(tf - 0.6).pullLever(grip, { hand: 'L', dur: 0.3, dir: [-0.2, 0, -0.8], dist: 0.25, hold: 0.5 }).lookAt([L0 + 4, 1.4, 3], { dur: 1.5 }));
  tech.at(CUT.s5 - 0.5).lookAt(grip, { dur: 1.5 });
  tech2.at(CUT.s5 - 0.5).lookAt(traces[0], { dur: 10 });
  tech2.at(W.pressure - 0.1).point(() => scr.localToWorld(new THREE.Vector3(-0.05, 0.18, 0)).sub(g.position), { hand: 'R', hold: 1.0 }).face('wide');
  tech2.at(W.top - 0.2).nod(2).face('happy');
  timed.push((t) => {
    // the lever moves with the pull
    let k = 0;
    FIRE.forEach((tf) => { const a = (t - (tf - 0.3)) / 0.3; if (a > 0 && a < 1.6) k = Math.max(k, a < 1 ? back(a) : 1 - (a - 1) / 0.6); });
    lever.rotation.x = -0.55 * k;
  });

  // ---- sparkle on the pipe, and the flights ----
  const stars = glint([{ at: [-1.2, PIPE.y + PIPE.r, PIPE.z + 0.1], size: 0.4, t0: FIRE[0] + 0.15 }, { at: [1.8, PIPE.y + PIPE.r, PIPE.z + 0.1], size: 0.4, t0: FIRE[1] + 0.3 }, { at: [TX + 0.75, 1.15, TZ], size: 0.3, t0: W.top }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    { name: 'lab: tested shapes; fired down a pipe; measured; the beak came out on top', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: HALL, shadow: 16, hazeD: 0.006,
      T: [CUT.s5, W.shapes, W.fired, FIRE[0] + 0.1, FIRE[0] + 0.55, W.measured + 0.1, W.pressure + 0.5, W.shape + 0.45, W.beak + 0.3, CUT.s6],
      pos: [[1.0, 1.95, 6.2], [0.6, 1.95, 6.0], [-4.0, 1.9, 4.6], [-4.2, 1.9, 4.4], [-1.6, 1.85, 4.8], [1.9, 1.6, 3.5], [2.1, 1.58, 3.3], [0.6, 1.75, 5.0], [1.95, 1.85, 6.5], [2.0, 1.86, 6.3]],
      look: [[1.0, 1.15, 0.0], [0.8, 1.15, 0.0], [-6.4, 1.2, -1.0], [-6.2, 1.25, -1.1], [-1.8, 1.3, -1.5], [SCOPE[0] - 0.1, 1.25, SCOPE[2]], [SCOPE[0] - 0.1, 1.25, SCOPE[2]], [0.9, 1.3, -1.2], [1.95, 1.2, 0.2], [2.0, 1.2, 0.2]],
      fov: [36, 35, 36, 36, 36, 31, 30, 35, 35, 35], focus: [5.6, 5.5, 5.8, 5.7, 6.4, 2.9, 2.7, 5.4, 6.5, 6.3], K: [60, 60, 50, 50, 45, 80, 80, 55, 60, 60], band: 0.05 },
  ];
  const labels = [
    ['PRESSURE WAVE', { at: () => scr.localToWorld(new THREE.Vector3(0, 0.38, 0)).sub(g.position).toArray(), from: W.pressure, to: W.shape - 0.1, size: 0.05, rim: '#ff6b5a' }],
    ['BEST', { at: () => models.beak.getWorldPosition(new THREE.Vector3()).sub(g.position).add(new THREE.Vector3(0.15, 0.62, 0)).toArray(), from: W.top - 0.05, to: CUT.s6 - 0.05, size: 0.065, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
