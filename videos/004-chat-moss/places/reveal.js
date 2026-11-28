// 004 place: THE REVEAL. A slice of Chat Moss cut open like a museum diorama on a dark stage: 30 ft of wet peat
// down to the clay. Nobody digs to the bottom: on the surface the mat goes down layer by layer (heather, branches,
// woven hurdles), then gravel, sleepers and rails. A navvy on board pattens shows the snowshoe; Rocket rolls on and
// glowing arrows on the cut face show its weight spread wide and shallow; the whole line rides on the peat: it floats.
// Local space: the moss top at y = 0, the cut face at z = 3 (the camera side), the clay at y = -9. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, scatter, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { makeStickman, makeCast, ease, back } from '@kit/actor';
import { NAVVY } from '../crew.js';
import { mossTex, heather, cotton, hurdle, heatherBundle, matTex, gravelTex, sleeperMat, railMat, plank, MAT_H, GRAVEL_H, SLEEPER_H, RAIL_H, RAIL_Y, GAUGE } from '../bog.js';
import { makeRocket } from '../rocket.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
// a dark showroom with a warm key from the front and above, navy all round
const STAGE = {
  sunDir: dir(20, 48), sun: '#ffe6c8', sunI: 4.4,
  top: '#1a2650', hor: '#4a5c9a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.6,
  haze: '#0b1024', hazeD: 0.008, charTint: '#fff1dc', charShadow: [0.62, 0.62, 0.78],
  bloom: 0.85, exposure: 1.3, sat: 1.1,
};
const X0 = -30, X1 = 30, FACE = 3, BACK = -14, DEPTH = 9, CLAY = 1.2, PLINTH = 0.5;
const BOT = -DEPTH - CLAY - PLINTH;
const TRAIN_STOP = -1.2; // where the loco comes to rest

function peatFace() {
  const r = rng(23);
  return canvasTex(1024, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#8a6a42'); g.addColorStop(0.06, '#74532f'); g.addColorStop(0.35, '#5a3c22'); g.addColorStop(0.7, '#46301c'); g.addColorStop(1, '#2e1e12');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    // living moss on top, roots below it
    c.fillStyle = '#8c8a40'; c.fillRect(0, 0, w, h * 0.03);
    c.strokeStyle = 'rgba(200,170,110,0.55)'; c.lineWidth = 3;
    for (let i = 0; i < 220; i++) { const x = r() * w; c.beginPath(); c.moveTo(x, h * 0.025); c.bezierCurveTo(x + (r() - 0.5) * 30, h * 0.06, x + (r() - 0.5) * 30, h * 0.09, x + (r() - 0.5) * 40, h * (0.07 + r() * 0.1)); c.stroke(); }
    // bands of half-rotted moss, light and dark, wavy
    for (let y = h * 0.1; y < h; y += 26 + r() * 34) {
      const light = r() < 0.45, a = 0.25 + r() * 0.25, th = 5 + r() * 16, ph = r() * 6;
      c.fillStyle = light ? `rgba(170,130,80,${a})` : `rgba(25,14,8,${a})`;
      c.beginPath(); c.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x * 0.012 + ph) * 6);
      for (let x = w; x >= 0; x -= 32) c.lineTo(x, y + th + Math.sin(x * 0.012 + ph) * 6);
      c.fill();
    }
    for (let i = 0; i < 2600; i++) { const x = r() * w, y = h * 0.08 + r() * h * 0.92, l = 6 + r() * 26; c.strokeStyle = `rgba(${170 + r() * 60},${125 + r() * 50},${70 + r() * 30},${0.18 + r() * 0.3})`; c.lineWidth = 1 + r() * 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + (r() - 0.5) * 6); c.stroke(); }
    // buried wood: old roots and branches, dark
    for (let i = 0; i < 16; i++) { const x = r() * w, y = h * 0.2 + r() * h * 0.75, l = 40 + r() * 120, a = (r() - 0.5) * 0.8; c.strokeStyle = '#1e140c'; c.lineWidth = 6 + r() * 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    // pockets of water that catch the light
    for (let i = 0; i < 22; i++) { const x = r() * w, y = h * 0.15 + r() * h * 0.8, rx = 16 + r() * 46, ry = 5 + r() * 10; c.fillStyle = 'rgba(40,60,70,0.7)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.283); c.fill(); c.fillStyle = 'rgba(160,200,220,0.5)'; c.beginPath(); c.ellipse(x - rx * 0.3, y - ry * 0.4, rx * 0.4, ry * 0.25, 0, 0, 6.283); c.fill(); }
  }, { repeat: [6, 1] });
}
function clayFace() {
  const r = rng(29);
  return canvasTex(512, 128, (c, w, h) => {
    c.fillStyle = '#8a8c90'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { const v = 110 + r() * 60; c.fillStyle = `rgba(${v},${v},${v + 6},0.5)`; c.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 3); }
    c.strokeStyle = 'rgba(40,40,50,0.4)'; c.lineWidth = 3; for (let x = 0; x < w; x += 18) { c.beginPath(); c.moveTo(x, 4); c.lineTo(x + 12, h - 4); c.stroke(); }
  }, { repeat: [12, 1] });
}
// a glowing arrow lying in the cut face (pointing down), drawn flat so it reads on the section
function arrowMesh(len, w, mat) {
  const s = new THREE.Shape();
  const hw = w / 2, hl = Math.min(len * 0.45, w * 1.6);
  s.moveTo(-hw * 0.45, 0); s.lineTo(hw * 0.45, 0); s.lineTo(hw * 0.45, -(len - hl)); s.lineTo(hw, -(len - hl)); s.lineTo(0, -len); s.lineTo(-hw, -(len - hl)); s.lineTo(-hw * 0.45, -(len - hl)); s.closePath();
  return M(new THREE.ShapeGeometry(s), mat, { cast: false, receive: false });
}

export function buildReveal() {
  const g = new THREE.Group(), r = rng(41), timed = [];
  const cast = makeCast(g);
  // ---- the stage and the slice ----
  const floor = M(new THREE.PlaneGeometry(220, 120), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#18213f'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.4)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [55, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [0, BOT, 10], cast: false });
  g.add(floor);
  const W_ = X1 - X0, D_ = FACE - BACK;
  const peat = M(new THREE.BoxGeometry(W_, DEPTH, D_), [matte('#3a281a'), matte('#3a281a'), matte('#3a281a'), matte('#3a281a'), mapped(peatFace(), 0.95), matte('#3a281a')], { at: [0, -DEPTH / 2, (FACE + BACK) / 2] });
  g.add(peat);
  g.add(M(new THREE.BoxGeometry(W_, CLAY, D_), [matte('#6a6c70'), matte('#6a6c70'), matte('#6a6c70'), matte('#6a6c70'), mapped(clayFace(), 0.9), matte('#6a6c70')], { at: [0, -DEPTH - CLAY / 2, (FACE + BACK) / 2] }));
  g.add(M(rbox(W_ + 0.6, PLINTH, D_ + 0.6, 0.06), paint('#22346a', { roughness: 0.25 }), { at: [0, BOT + PLINTH / 2, (FACE + BACK) / 2] }));
  g.add(M(rbox(W_ + 0.7, 0.07, 0.07, 0.02), brass(0.18), { at: [0, BOT + PLINTH, FACE + 0.32] }));
  // the moss on top
  const top = M(new THREE.PlaneGeometry(W_, D_), mapped(mossTex(4, [W_ / 9, D_ / 9]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.001, (FACE + BACK) / 2], cast: false });
  g.add(top);
  const keep = (x, z) => Math.abs(z) > 1.95 && !(x > 4.4 && x < 6.6 && z > 1.6) && !(x > -4 && x < 3 && z > 1.8);
  g.add(heather([X0 + 1, BACK + 0.5, X1 - 1, FACE - 0.15], 3600, 43, keep, 0.8), cotton([X0 + 1, BACK + 0.5, X1 - 1, FACE - 0.2], 500, 44, keep));
  // depth marker on the face: a brass rule with ticks
  const rule = new THREE.Group();
  rule.add(M(rbox(0.08, DEPTH, 0.05, 0.02), brass(0.2), { at: [0, -DEPTH / 2, 0] }));
  for (let i = 0; i <= 10; i++) rule.add(M(rbox(i % 5 ? 0.25 : 0.45, 0.05, 0.05, 0.01), brass(0.2), { at: [0.12, -i * 0.9, 0] }));
  at(rule, -6.2, 0, FACE + 0.04);
  g.add(rule);
  // the dashed glowing line down to the bottom ("never tried to reach the bottom")
  const cyan = glow('#59d8ff', 2.4);
  const dashes = [];
  for (let i = 0; i < 14; i++) { const d = M(rbox(0.09, 0.4, 0.02, 0.01), cyan, { at: [-4.6, -0.4 - i * 0.62, FACE + 0.03], cast: false }); g.add(d); dashes.push(d); }
  const xMark = G(M(rbox(0.9, 0.14, 0.02, 0.02), glow('#ff4a3a', 3), { rot: [0, 0, 0.785], cast: false }), M(rbox(0.9, 0.14, 0.02, 0.02), glow('#ff4a3a', 3), { rot: [0, 0, -0.785], cast: false }));
  at(xMark, -4.6, -DEPTH - 0.3, FACE + 0.05);
  g.add(xMark);
  timed.push((t) => {
    dashes.forEach((d, i) => { const k = (t - (44.82 + i * 0.055)) / 0.12; d.visible = k > 0 && t < 51.24; d.scale.y = clamp01(k); });
    const k = (t - W.bottom2) / 0.18; xMark.visible = k > 0 && t < 51.24; xMark.scale.setScalar(back(clamp01(k)));
  });

  // ---- the line, layer by layer (each grows from the left, or drops into place) ----
  const LEN = W_;
  const grow = (mesh, t0, t1, y) => { mesh.geometry.translate(LEN / 2, 0, 0); mesh.position.set(X0, y, 0); timed.push((t) => { const k = ease(clamp01((t - t0) / (t1 - t0))); mesh.visible = k > 0.001; mesh.scale.x = Math.max(0.001, k); }); return mesh; };
  const mt = matTex().clone(); mt.needsUpdate = true; mt.repeat.set(LEN / 2.4, 1);
  const matL = grow(M(rbox(LEN, MAT_H * 0.6, 3.4, 0.03), mapped(mt, 0.95)), W.heather - 0.25, W.branches + 0.2, MAT_H * 0.3);
  g.add(matL);
  // branches: brushwood sticks falling onto the heather as the front passes
  const brT = (x) => W.branches - 0.15 + ((x - X0) / LEN) * 1.1;
  const sticks = [];
  for (let i = 0; i < 150; i++) {
    const x = X0 + 0.5 + r() * (LEN - 1), z = (r() - 0.5) * 3.0, a = (r() - 0.5) * 2.2;
    const s = M(cyl(0.035, 1.1 + r() * 0.8, 5), matte(['#6a4a32', '#5a3c28', '#7a5a3c'][i % 3], 0.9), { rot: [Math.PI / 2, a, 0], cast: false });
    s.rotation.set(0, a, Math.PI / 2);
    g.add(s);
    sticks.push({ s, x, z, t0: brT(x) + r() * 0.12 });
  }
  timed.push((t) => { for (const o of sticks) { const k = clamp01((t - o.t0) / 0.22); o.s.visible = k > 0; o.s.position.set(o.x, MAT_H * 0.6 + 0.03 + 0.9 * (1 - ease(k)), o.z); } });
  // hurdles: woven panels laid end to end, overlapping
  const hurT = (x) => W.hurdles - 0.25 + ((x - X0) / LEN) * 1.15;
  const hurdles = [];
  for (let x = X0 + 1.2; x < X1; x += 2.35) for (const z of [-0.8, 0.8]) {
    const h = hurdle(2.6, 1.6);
    g.add(h);
    hurdles.push({ h, x, z, t0: hurT(x) + (z > 0 ? 0.06 : 0), yaw: (r() - 0.5) * 0.06 });
  }
  timed.push((t) => { for (const o of hurdles) { const k = clamp01((t - o.t0) / 0.24); o.h.visible = k > 0; o.h.position.set(o.x, MAT_H * 0.6 + 0.06 + 1.0 * (1 - ease(k)), o.z); o.h.rotation.set(0.25 * (1 - k), o.yaw, 0); } });
  const gt = gravelTex().clone(); gt.needsUpdate = true; gt.repeat.set(LEN / 3, 1);
  const gravel = grow(M(rbox(LEN, GRAVEL_H, 2.6, 0.04), mapped(gt, 0.95)), W.gravel - 0.15, W.rails - 0.1, MAT_H + GRAVEL_H / 2);
  g.add(gravel);
  const slT = (x) => W.rails - 0.3 + ((x - X0) / LEN) * 0.5;
  const sleepers = [];
  for (let x = X0 + 0.4; x < X1; x += 0.85) { const s = M(rbox(0.24, SLEEPER_H, 1.9, 0.02), sleeperMat()); g.add(s); sleepers.push({ s, x, t0: slT(x) }); }
  timed.push((t) => { for (const o of sleepers) { const k = clamp01((t - o.t0) / 0.18); o.s.visible = k > 0; o.s.position.set(o.x, MAT_H + GRAVEL_H + SLEEPER_H / 2 + 0.6 * (1 - ease(k)), 0); } });
  const rails = [-1, 1].map((s) => { const m = grow(M(rbox(LEN, RAIL_H, 0.07, 0.015), railMat()), W.rails + 0.05, W.top + 0.05, RAIL_Y - RAIL_H / 2); m.position.z = s * GAUGE / 2; g.add(m); return m; });

  // the whole line rides on the peat: it settles a hair under the train and bobs once on "floats"
  const lineParts = [matL, gravel, ...rails];
  const bob = (t) => -0.05 * ease(clamp01((t - 52.23) / 0.8)) + 0.05 * Math.sin((t - W.floats) * 5) * Math.exp(-Math.max(0, t - W.floats) * 1.1) * (t > W.floats ? 1 : 0);

  // ---- people: two navvies lay the mat; one stands on pattens beside it ----
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const n1 = add('n1', NAVVY[0], { at: [-2.5, 0, -2.45], yaw: 0.3, face: 'calm' }); // far side of the mat: he works facing us
  const n2 = add('n2', NAVVY[1], { at: [1.7, 0, 2.5], yaw: -0.25, face: 'calm' });
  const bundle = heatherBundle(14);
  g.add(bundle);
  cast.attach(bundle, -10, n2.actor.sockets.handR, { pos: [0, 0, 0.1], rot: [0, 1.4, 0] });
  n2.at(-10).carry({ hand: 'R', carry: [0.45, -0.45, 0.55] });
  n1.at(W.wove - 0.2).kneel({ yaw: 0.1 });
  // two blows at the mat edge, then he looks up at us as the hurdles go down (hammering low bows his head: only the cap shows)
  n1.at(W.wove).hammer([-2.3, 0.4, -1.5], { times: [46.83, 47.13], hand: 'R', lift: 0.35 }).lookAt([-2.2, 0.9, 0.6], { dur: 1.2 });
  n1.at(47.28).lookAt([-1.0, 1.6, 5.0], { dur: 0.5 }).face('smug');
  n2.at(46.58).putDown(bundle, [1.6, MAT_H * 0.6 + 0.12, 1.3], { hand: 'R' });
  n2.at(47.38).lookAt([-6, 0.2, 0], { dur: 1.4 }).after(1.6).nod(2);
  n1.at(49.55).lookAt([0, 1.6, 12], { dur: 1.5 }).face('happy');
  n2.at(49.55).lookAt([2, 0.4, 0], { dur: 3 });
  n1.at(52.33).lookAt([TRAIN_STOP, 1.6, 0], { dur: 2 }).face('wide');
  n2.at(52.33).lookAt([TRAIN_STOP, 1.6, 0], { dur: 2 }).after(1.0).cheer(1.4);
  // pattens: a board under each foot, so he stands on the soft moss and does not sink
  const PX = -3.0, PZ = 2.35;
  const pat = add('pat', NAVVY[3], { at: [PX, 0.05, PZ], yaw: 0.15, face: 'calm' });
  for (const s of [-1, 1]) g.add(at(plank(0.75, 0.3), PX + s * 0.13, 0, PZ + 0.02, Math.PI / 2 + 0.15));
  pat.at(W.snowshoe - 0.2).lookAt([PX, 0, PZ + 0.4], { dur: 0.8 }).after(0.8).point([PX - 0.2, 0.0, PZ + 0.5], { hand: 'R', hold: 1.0 }).face('smug');
  pat.at(W.snowshoe + 1.6).lookAt([TRAIN_STOP, 1.6, 0], { dur: 2.5 });

  // ---- Rocket rolls on and stops over the middle ----
  const loco = makeRocket();
  g.add(loco);
  const LU = loco.userData;
  const T_IN = 51.75, T_STOP = 53.45, XS = X0 + 2;
  const lx = (t) => { const u = clamp01((t - T_IN) / (T_STOP - T_IN)); return XS + (TRAIN_STOP - XS) * (1 - (1 - u) * (1 - u)); };
  timed.push((t) => {
    loco.visible = t >= T_IN - 0.5;
    loco.position.set(lx(t), RAIL_Y + bob(t), 0);
    LU.roll(lx(t) - XS);
    for (const m of lineParts) m.position.y = (m === matL ? MAT_H * 0.3 : m === gravel ? MAT_H + GRAVEL_H / 2 : RAIL_Y - RAIL_H / 2) + bob(t);
  });

  // ---- the weight on the cut face: heavy arrows at the wheels, then a wide shallow fan of small ones ----
  const gold = glow('#ffd27a', 2.8), cy2 = glow('#59d8ff', 2.2);
  const wheelArrows = [0.75, -0.85, -2.25, -3.45].map((dx) => { const a = arrowMesh(1.1, 0.42, gold); g.add(a); return { a, dx }; });
  const fan = [];
  for (let i = 0; i < 19; i++) {
    const x = -5.4 + i * 0.5, d = Math.abs(x + 1.6) / 5;
    const a = arrowMesh(0.75 - 0.35 * d, 0.26, cy2);
    g.add(a);
    fan.push({ a, x: TRAIN_STOP - 0.4 + x + 1.6 - 1.6, t0: W.spread + 0.15 + d * 0.7 });
  }
  const shoe = [-0.35, -0.12, 0.12, 0.35].map((dx, i) => { const a = arrowMesh(0.55, 0.2, cy2); g.add(a); return { a, x: PX + dx, t0: W.snowshoe + 0.1 + i * 0.05 }; });
  timed.push((t) => {
    for (const w of wheelArrows) { const k = clamp01((t - W.spread + 0.05) / 0.2); w.a.visible = k > 0 && t < CUT.s9; w.a.position.set(lx(t) + w.dx, -0.05 + bob(t) + 0.25 * Math.sin(t * 6) * 0, FACE + 0.06); w.a.scale.set(1, back(k), 1); }
    for (const f of fan) { const k = clamp01((t - f.t0) / 0.22); f.a.visible = k > 0 && t < CUT.s9; f.a.position.set(f.x, -0.35 + bob(t), FACE + 0.05); f.a.scale.set(1, back(k) * (1 + 0.06 * Math.sin(t * 4 + f.x)), 1); }
    for (const f of shoe) { const k = clamp01((t - f.t0) / 0.2); f.a.visible = k > 0 && t < 52.82; f.a.position.set(f.x, -0.1, FACE + 0.05); f.a.scale.set(1, back(k), 1); }
  });

  const shots = [
    { name: 'reveal: not to the bottom; heather, branches, hurdles; gravel and rails; a snowshoe; it floats', from: CUT.s8, to: CUT.s9, in: 'cut', mood: STAGE, shadow: 16, hazeD: 0.008,
      // one push at the cut face, all on one line: down to the bottom, in to the mat, on to the snowshoe man and the loco
      T: [CUT.s8, 45.9, 47.4, 50.3, W.snowshoe, W.spread + 0.2, W.peat2, CUT.s9],
      pos: [[-1.2, 1.0, 16.5], [-1.4, -1.6, 12.5], [-1.6, 2.0, 8.0], [-1.6, 2.6, 9.0], [-1.9, 1.9, 9.2], [-1.2, 2.2, 12.5], [-1.2, 2.2, 14.5], [-1.2, 2.8, 17]],
      look: [[-1.6, -1.5, 3], [-1.9, -3.8, 3], [-1.6, 0.5, -0.5], [-1.6, 0.4, 0], [PX + 0.7, 0.8, 1.6], [-1.4, 0.0, 2.5], [-1.4, -0.3, 3], [-1.4, -0.3, 3]],
      fov: [44, 46, 32, 34, 38, 38, 36, 36], focus: [13.6, 9.6, 8.3, 9.4, 6.5, 10.5, 12.5, 15], K: [40, 45, 110, 100, 120, 90, 80, 60], pace: 'push', drift: 0.5, band: 0.05 },
  ];
  const labels = [
    ['30 FT OF PEAT', { at: [-3.0, -3.6, FACE + 0.3], from: W.never - 0.1, to: W.wove - 0.05, size: 0.058 }],
    ['THE BOTTOM', { at: [-2.4, -DEPTH + 2.2, FACE + 0.3], from: W.bottom2, to: W.wove - 0.05, size: 0.058, icon: 'x', rim: '#ff6b5a' }],
    ['HEATHER', { at: [-2.7, 0.8, -0.4], from: W.heather, to: W.gravel - 0.05, size: 0.042 }],
    ['BRANCHES', { at: [-1.5, 0.55, -0.2], from: W.branches, to: W.gravel - 0.05, size: 0.042 }],
    ['HURDLES', { at: [-1.7, 1.9, -0.8], from: W.hurdles, to: W.gravel - 0.05, size: 0.042 }],
    ['GRAVEL', { at: [2.6, 1.1, 1.3], from: W.gravel, to: W.snowshoe - 0.2, size: 0.045 }],
    ['RAILS', { at: [2.4, 1.7, 0.6], from: W.rails, to: W.snowshoe - 0.2, size: 0.045 }],
    ['LIKE A SNOWSHOE', { at: [PX - 0.2, 2.15, PZ], from: W.snowshoe, to: W.spread, size: 0.05, icon: 'tick' }],
    ['WEIGHT SPREAD WIDE', { at: [TRAIN_STOP + 0.2, 3.45, 0.5], from: W.spread, to: W.floats - 0.1, size: 0.05 }],
    ['IT FLOATS', { at: [TRAIN_STOP - 0.3, 3.45, 0.5], from: W.floats, to: CUT.s9 - 0.05, size: 0.07, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
