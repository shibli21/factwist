// 011 place: the REVEAL. The whole yakhchal built as a cut-open model on a dark stage: a block of desert cut down the
// middle, so the pit and its stacked ice show in section under the dome, and the dome itself is cut in half to show how
// thick its mud-brick wall is. Two flights:
//   flight 8 (CUT.s8)  night, under real stars: heat rises off the pond straight up into the sky, and the water freezes
//   flight 9 (CUT.s9)  day: sunlight stops on the wall, the pond stays in shade; then the dome, cut open; the builder
//                      stands by its wall and his own height, laid along it, is shorter than the wall is thick
// The model is compact and every view is from the cut side (+z): the pond lies in front of the wall, the dome's section
// beside them, so pond, wall, arrows and the ice stack share the frame. The model's sun stands behind the wall (-z) and
// its shadow falls forward over the pond; a front fill keeps the cut faces lit.
import * as THREE from 'three';
import { matte, mapped, paint, glow, brass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, scatter, signTex } from '@kit/toy/parts.js';
import { sunAt } from '@kit/toy/env.js';
import { starField, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease, back } from '@kit/actor';
import { makeDome, makeWall, makePond, sandTex, mudMat, iceMat, strawBale, palm, shaftMound, jar, DOME, SAND } from '../yakhchal.js';
import { BUILDER } from './site.js';
import { STAGE_NIGHT, STAGE_DAY } from '../moods.js';
import timing from '../timing.json';

const { W, CUT } = timing;
// a compact model, so the camera can orbit close and keep it filling the frame: the wall and pond sit right beside the dome
const X0 = -22, X1 = 10, Z0 = -16, DEPTH = 6, PIT_R = 4.3, PIT_D = 5;
// the pond lies in front of the wall (on the camera side), so every view from the cut side sees pond, wall and dome
// together; the model's sun stands behind the wall and its shadow falls forward over the pond
const WALL_Z = -9.0, WALL_X = -7.4, POND = { x: -8.0, len: 9.5, z: -5.0, w: 3.6 };
const PC = [POND.x - POND.len / 2, 0, POND.z]; // the pond's centre
const HEAT_T = W.heat - 0.15, FREEZE = [W.escapes, W.sky + 0.1];
const RAYS_T = W.wall - 0.05;
const SWING = [W.man - 0.25, W.tall + 0.1]; // the height bar lies down along the wall
const DAY_SUN = sunAt(STAGE_DAY, 190, 35);

function soilTex() {
  const r = rng(12);
  return canvasTex(512, 512, (c, w, h) => {
    const bands = [['#d9b984', 0.06], ['#b98a5c', 0.22], ['#a06a48', 0.2], ['#8a5a3c', 0.18], ['#b07a50', 0.14], ['#7a4e34', 0.2]];
    let y = 0;
    for (const [col, k] of bands) { c.fillStyle = col; c.fillRect(0, y, w, k * h + 2); y += k * h; }
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${60 + r() * 120},${40 + r() * 80},${30 + r() * 50},${0.2 + r() * 0.3})`; c.beginPath(); c.ellipse(r() * w, 30 + r() * (h - 30), 2 + r() * 7, 1.5 + r() * 4, r() * 3, 0, 6.283); c.fill(); }
  }, { repeat: [1, 1] });
}

export function buildReveal() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const timed = [];

  // ---- the stage: a dark glossy floor round the model ----
  g.add(M(new THREE.CircleGeometry(90, 64), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#18224a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [45, 45] }), roughness: 0.25, metalness: 0.3 }), { rot: [-Math.PI / 2, 0, 0], at: [-13, -DEPTH, -6], cast: false }));

  // ---- the block of desert, cut along z = 0 (soil strata on the cut face, the pit in section) ----
  const soil = soilTex();
  const soilM = (wid) => { const t = soil.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(wid / 6, 1); t.needsUpdate = true; return mapped(t, 0.95); };
  const sideM = matte('#8a5a3c', 0.95);
  const block = (x0, x1, y0, y1, z0, z1) => {
    const w = x1 - x0, h = y1 - y0, d = z1 - z0;
    const mats = [sideM, sideM, sideM, sideM, soilM(w), sideM]; // +x -x +y -y +z -z
    return M(new THREE.BoxGeometry(w, h, d), mats, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  };
  g.add(block(X0, -PIT_R, -DEPTH, -0.02, Z0, 0), block(PIT_R, X1, -DEPTH, -0.02, Z0, 0), block(-PIT_R, PIT_R, -DEPTH, -PIT_D, Z0, 0), block(-PIT_R, PIT_R, -PIT_D, -0.02, Z0, -PIT_R));
  // the sand on top, with a half-round hole over the pit
  const top = new THREE.Shape();
  top.moveTo(X0, 0); top.lineTo(-PIT_R, 0); top.absarc(0, 0, PIT_R, Math.PI, 0, true); top.lineTo(X1, 0); top.lineTo(X1, -Z0); top.lineTo(X0, -Z0); top.closePath();
  const sT = sandTex(61, SAND, [1, 1]);
  sT.repeat.set(1 / 6, 1 / 6);
  g.add(M(new THREE.ShapeGeometry(top, 32), mapped(sT, 0.95), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  // the pit in section: a half-cylinder of earth, and the ice stacked in it in layers with straw between
  const pitWall = M(new THREE.CylinderGeometry(PIT_R, PIT_R, PIT_D, 40, 1, true, Math.PI / 2, Math.PI), mudMat(62, [4, 2], '#9a6a48'), { at: [0, -PIT_D / 2, 0] });
  pitWall.material.side = THREE.BackSide;
  g.add(pitWall);
  const iceGeo = new THREE.BoxGeometry(0.92, 0.36, 0.7), ice = iceMat();
  const spots = [];
  for (let layer = 0; layer < 11; layer++) {
    const y = -PIT_D + 0.2 + layer * 0.42;
    for (let x = -PIT_R + 0.5; x < PIT_R - 0.4; x += 0.98) for (let z = -0.4; z > -PIT_R; z -= 0.76) if (Math.hypot(x, z) < PIT_R - 0.45) spots.push([x + (layer % 2) * 0.2, y, z]);
  }
  g.add(scatter(iceGeo, ice, spots.length, (i, d) => { d.position.set(...spots[i]); }, { cast: true }));
  const strawT = canvasTex(128, 32, (c, w, h) => { const r = rng(3); c.fillStyle = '#d9b45e'; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.fillStyle = r() > 0.5 ? '#f0d78a' : '#a8843c'; c.fillRect(r() * w, r() * h, 6, 1.5); } });
  for (let layer = 1; layer < 11; layer++) {
    const y = -PIT_D + layer * 0.42 - 0.01;
    g.add(M(new THREE.CircleGeometry(PIT_R - 0.1, 32, 0, Math.PI), mapped(strawT, 0.95, { side: THREE.DoubleSide }), { rot: [-Math.PI / 2, 0, 0], at: [0, y, 0], cast: false }));
  }
  // the dome, cut in half, on the block
  const dome = makeDome({ cut: true });
  g.add(dome);
  // the wall and the pond
  const wall = makeWall(10.5, 9, { seg: 3 });
  wall.g.position.set(WALL_X, 0, WALL_Z);
  g.add(wall.g);
  const pond = makePond(POND.len, POND.w, { seed: 4 });
  pond.g.position.set(POND.x, 0, POND.z);
  pond.setDig(1);
  pond.setWater(POND.len);
  pond.g.children.forEach((c) => { if (c.material && c.material.opacity === 0.86) { c.material.emissive = new THREE.Color('#1d5a7a'); c.material.emissiveIntensity = 0.6; } });
  g.add(pond.g);
  const water = pond.g.children.find((c) => c.material && c.material.opacity === 0.86);
  // dressing on the block: straw, jars, a palm, qanat shafts, a ladder of steps; a brass plaque on the cut face
  g.add(at(strawBale(), 8.0, 0, -4.0, 0.4), at(strawBale(0.9), 8.4, 0, -5.2, -0.2), at(jar(0.7), -6.4, 0, -10.8), at(jar(0.55, '#c47a48'), -5.8, 0, -11.5), at(strawBale(), -19.5, 0, -6.0, 1.4));
  g.add(at(palm(5, 9), 5, 0, -12.5), at(palm(6, 4), -20, 0, -13.5));
  for (const x of [-16, -10]) g.add(at(shaftMound(1.2), x, 0, -12.8));
  g.add(M(new THREE.PlaneGeometry(3.0, 0.7), mapped(signTex(['MEYBOD, IRAN'], { w: 640, h: 150, bg: '#c9a04a', fg: '#2a1c10', border: '#7a5a20' }), 0.35, { metalness: 0.6 }), { at: [7.0, -0.9, 0.02], cast: false }));
  g.add(M(new THREE.PlaneGeometry(3.4, 0.7), mapped(signTex(['ICE PIT'], { w: 640, h: 140, bg: '#c9a04a', fg: '#2a1c10', border: '#7a5a20' }), 0.35, { metalness: 0.6 }), { at: [-7.0, -0.9, 0.02], cast: false }));

  // ---- night: heat rising off the pond in wavy arrows ----
  const arrows = [];
  const heatMat = (k) => new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a3a').multiplyScalar(2.6), transparent: true, opacity: 0, depthWrite: false, fog: false });
  for (let i = 0; i < 6; i++) {
    const pts = [];
    for (let k = 0; k <= 24; k++) pts.push(new THREE.Vector3(0.35 * Math.sin(k * 0.9 + i), k * 0.25, 0.2 * Math.cos(k * 0.7 + i)));
    const mat = heatMat(i);
    const a = G(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.09, 6, false), mat, { cast: false }), M(new THREE.ConeGeometry(0.32, 0.7, 12), mat, { at: [0.35 * Math.sin(24 * 0.9 + i), 6.3, 0.2 * Math.cos(24 * 0.7 + i)], cast: false }));
    a.position.set(POND.x - 1.0 - i * 1.5, 0.2, POND.z + ((i * 37) % 3 - 1) * 0.7);
    g.add(a);
    arrows.push({ a, mat, d: (i * 0.29) % 1 });
  }
  timed.push((t) => {
    const on = t >= HEAT_T && t < CUT.s9;
    for (const o of arrows) {
      o.a.visible = on;
      if (!on) continue;
      const age = t - HEAT_T - o.d * 0.6;
      const u = ((age / 2.0) % 1 + 1) % 1, first = age >= 0;
      o.a.position.y = 0.2 + u * 11;
      o.mat.opacity = first ? 0.95 * Math.min(1, u / 0.12) * (1 - Math.max(0, (u - 0.7) / 0.3)) : 0;
    }
    // the water goes from blue to white ice as the heat leaves it
    const k = ease((t - FREEZE[0]) / (FREEZE[1] - FREEZE[0]));
    if (water) { water.material.color.set('#3f7f9e').lerp(new THREE.Color('#eaf7fc'), t < CUT.s9 ? k : 0); water.material.opacity = 0.86 + 0.12 * (t < CUT.s9 ? k : 0); }
  });
  const stars = starField({ count: 1600, seed: 5, gain: 3.6 });
  // night fill: a cool light from the front and one from the north, so the cut face and the pond side both read
  const fills = [[18, 30, 40, 2.8], [-30, 24, -40, 1.7]].map(([x, y, z, i]) => {
    const l = new THREE.DirectionalLight('#9fb6ff', i);
    l.position.set(x, y, z);
    const tg = new THREE.Object3D();
    tg.position.set(-8, 0, -4);
    g.add(l, tg);
    l.target = tg;
    return l;
  });
  const moon = M(new THREE.SphereGeometry(5, 24, 16), glow('#e8eeff', 2.2), { cast: false });
  moon.position.set(25, 40, -140);
  g.add(moon);
  g.add(stars.g);

  // ---- day: sunbeams that stop on the wall ----
  const sd = DAY_SUN.sunDir.clone();
  const beams = [];
  const beamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe9a8').multiplyScalar(1.7), transparent: true, opacity: 0.0, depthWrite: false, fog: false });
  const ends = [];
  for (let i = 0; i < 6; i++) ends.push([WALL_X - 0.8 - i * 1.75, 9.3, WALL_Z]); // on the wall top
  const sunBall = M(new THREE.SphereGeometry(4, 24, 16), glow('#fff2c4', 3.2), { cast: false });
  sunBall.position.set(PC[0] + sd.x * 120, sd.y * 120, PC[2] + sd.z * 120);
  g.add(sunBall);
  for (const e of ends) {
    const len = 70, geo = new THREE.CylinderGeometry(0.07, 0.07, 1, 6, 1, true);
    geo.translate(0, 0.5, 0);
    const b = new THREE.Mesh(geo, beamMat);
    b.position.set(...e);
    b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sd);
    b.userData.len = len;
    g.add(b);
    beams.push(b);
  }
  // little bright splashes where the beams land
  const splash = glint(ends.map((e, i) => ({ at: [e[0], e[1] + 0.05, e[2]], size: 0.9, t0: RAYS_T + 0.5 + i * 0.05, every: 1.3 })));
  g.add(splash.g);
  timed.push((t) => {
    const k = t >= CUT.s9 ? ease((t - RAYS_T) / 0.6) : 0;
    beamMat.opacity = 0.55 * k * (t < W.overPit ? 1 : Math.max(0, 1 - (t - W.overPit) / 0.6));
    for (const b of beams) { b.visible = k > 0; b.scale.y = Math.max(0.001, b.userData.len * k); }
    sunBall.visible = t >= CUT.s9;
  });

  // ---- the builder, for scale, and his height laid along the wall's thickness ----
  const man = cast.add('man', makeStickman(BUILDER), { at: [-9.6, 0, -1.4], yaw: -0.45, face: 'calm' });
  man.at(W.night).lookAt([PC[0], 0.3, PC[2]], { dur: 0.9 });
  man.at(W.heat - 0.05).point([PC[0] + 1, 5.5, PC[2]], { hand: 'L', hold: 2.2 }).lookAt([PC[0] + 1, 6, PC[2]], { dur: 1.4 }).face('smug');
  man.at(W.coldSky).lookAt([-20, 9, 26], { dur: 1.2 });
  man.at(CUT.s9 - 0.02).stand({ at: [7.35, 0, -0.45], yaw: 0.55 }).face('calm');
  man.at(W.surviving - 0.1).point([5.4, 0.8, 0], { hand: 'R', hold: 1.0 }).lookAt([5.4, 0.8, 0], { dur: 1.1 });
  man.at(W.thicker + 0.4).lookAt([9.5, 1.7, 3.2], { dur: 2 }).face('smug');
  const H = man.spec.height, R_IN = DOME.R - DOME.thick0 + 0.05;
  const goldM = glow('#ffcf5a', 2.4), blueM = glow('#7fd4ff', 2.6);
  const bar = (len, mat) => { const b = G(M(new THREE.BoxGeometry(len, 0.07, 0.07), mat, { at: [len / 2, 0, 0], cast: false })); for (const x of [0, len]) b.add(M(new THREE.BoxGeometry(0.06, 0.34, 0.07), mat, { at: [x, 0, 0], cast: false })); return b; };
  const thickBar = bar(DOME.thick0 + 0.02, goldM);
  thickBar.position.set(R_IN, 0.78, 0.08);
  g.add(thickBar);
  const hBar = bar(H, blueM);
  g.add(hBar);
  timed.push((t) => {
    thickBar.visible = t >= W.thicker - 0.2;
    thickBar.scale.x = back((t - W.thicker + 0.2) / 0.3) || 0.001;
    hBar.visible = t >= W.man - 0.6;
    // stands upright beside the man, then swings down and slides onto the wall, just above the gold bar
    const k = ease((t - SWING[0]) / (SWING[1] - SWING[0]));
    hBar.position.set(7.95 + (R_IN - 7.95) * k, 0.02 + 1.18 * k, -0.1 + 0.18 * k);
    hBar.rotation.set(0, 0, (Math.PI / 2) * (1 - k));
    hBar.scale.setScalar(back((t - W.man + 0.6) / 0.25) || 0.001);
  });

  const shots = [
    { name: 'reveal: night, heat escapes straight up to the cold sky', from: CUT.s8, to: CUT.s9, in: 'flash', mood: sunAt(STAGE_NIGHT, 250, 45), shadow: 40, hazeD: 0.003,
      T: [CUT.s8, W.dry, W.clear + 0.5, W.heat, W.straight + 0.3, W.coldSky + 0.3, CUT.s9],
      pos: [[4, 8, 28], [-6, 9, 28], [-14, 9, 27], [-20, 9, 26], [-20.5, 8.5, 25.5], [-21, 8, 25], [-21.2, 8, 24.8]],
      look: [[-4, 2.5, -4], [-6, 4.5, -5], [-7.5, 4, -4.5], [-9.3, 4.2, -4], [-9.3, 5.2, -4], [-9.3, 6.6, -4], [-9.3, 7, -4]],
      fov: [40, 40, 42, 42, 42, 42, 42], focus: [32, 33, 32, 32, 32, 32, 32], K: 30, pace: 'push', band: 0.03 },
    { name: 'reveal: day, the wall shades the pond; the dome cut open; thicker than a man is tall', from: CUT.s9, to: CUT.s10, in: 'cut', mood: DAY_SUN, shadow: 40, hazeD: 0.003,
      T: [CUT.s9, W.allDay + 0.1, W.overPit, W.mudBrick, W.surviving, W.thicker + 0.2, CUT.s10],
      // from far and wide (the wall, the pond in its shade and the dome in one frame) straight in to the man at the dome's wall
      pos: [[-5, 9, 38], [-3.5, 8, 31], [0.5, 6.2, 22], [4.5, 4.2, 13], [9.0, 2.2, 6.8], [9.4, 2.0, 6.0], [9.5, 1.95, 5.8]],
      look: [[-7, 3.6, -4], [-6, 3.4, -3.8], [-1.5, 3.4, -2], [2.5, 3.2, -0.8], [6.6, 1.0, -0.3], [6.6, 1.0, -0.3], [6.6, 1.0, -0.3]],
      fov: [46, 44, 40, 40, 44, 44, 44], focus: [44, 36, 26, 19, 6.8, 6.2, 6.0], K: [30, 30, 30, 30, 60, 60, 60], pace: 'push', band: 0.04 },
  ];
  const labels = [
    ['DRY, CLEAR AIR', { at: [PC[0] + 5, 10.5, PC[2]], from: W.dry - 0.1, to: W.night - 0.2, size: 0.052 }],
    ['HEAT OUT', { at: [PC[0] + 2.8, 3.6, PC[2] + 1], from: W.escapes, to: CUT.s9 - 0.05, rim: '#ff8a4a', size: 0.056 }],
    ['COLD SKY', { at: [PC[0] + 1.5, 12.0, PC[2]], from: W.coldSky, to: CUT.s9 - 0.05, size: 0.056 }],
    ['SHADE', { at: [PC[0] + 2.8, 1.8, PC[2] + 0.5], from: W.sun, to: W.overPit - 0.1, icon: 'tick', size: 0.056 }],
    ['MUD BRICK', { at: [5.2, 4.4, 0.3], from: W.mudBrick, to: W.surviving - 0.1, size: 0.05 }],
    ['OVER 6 FT THICK', { at: [6.7, 2.35, 0.3], from: W.thicker, to: CUT.s10 - 0.05, rim: '#ffcf5a', size: 0.05 }],
  ];
  return {
    g, shots, labels,
    update(t, camPos) {
      const night = t < CUT.s9;
      stars.g.visible = night;
      if (night) stars.update(t, camPos ? g.worldToLocal(camPos.clone()) : null);
      fills.forEach((l, i) => { l.visible = night || i === 0; l.color.set(night ? '#9fb6ff' : '#fff4e0'); l.intensity = night ? [2.8, 1.7][i] : 1.6; });
      moon.visible = night;
      for (const f of timed) f(t);
      cast.update(t);
      splash.update(t);
    },
  };
}
