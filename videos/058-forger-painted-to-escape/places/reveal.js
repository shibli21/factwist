// 058 place: THE REVEAL. Two flights, joined by a push (a crash zoom into the oven's glowing window):
//   OVEN  (CUT.s7)   his own studio at night: he pours amber Bakelite from a jar into his paint ("mixed his paint with
//                    Bakelite"); behind him the finished picture slides into the oven, the door shuts, the coils glow
//                    and the thermometer climbs past 100 ("100 degrees or more")
//   SLAB  (CUT.s8)   a giant cutaway of the painting's layers on a plinth in a dark studio (x = SX): canvas weave, white
//                    ground, and the paint with amber Bakelite grains in it. The heat arrows fade, the paint sets hard
//                    and crazes ("rock hard"); the grains light up ("what the scientists found"); a Vermeer-era paint pot
//                    with no plastic in it; then a giant hot needle comes down and bounces off ("couldn't tell")
// Local space: floor y = 0, cameras at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import { puffs, sparks } from '@kit/toy/fx.js';
import {
  M, G, at, rbox, cyl, lathe, pipe, F, paint, matte, mapped, metal, brass, steel, iron, glass, glow, canvasTex, signTex, rng, TAU, seg, sm, lerp, lerp3, clamp01,
  HAN, roomShell, canalView, painting, drawWindowGirl, palette, brush, brushJar, paintPot, paintTube, rag, bakeliteJar, oven, needleTool,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const NIGHT_STUDIO = {
  ...MOOD.ROOM, sunDir: dir(-30, 50), sun: '#ffd4a0', sunI: 1.7, top: '#5a4a50', hor: '#c8a07a', gnd: '#3a2c26', envI: 0.9,
  haze: '#8a6a5a', hazeD: 0.004, charTint: '#ffe8cc', charShadow: [0.6, 0.55, 0.62], bloom: 0.7, exposure: 1.02, sat: 1.1,
};
const STAGE = {
  sunDir: dir(30, 48), sun: '#fff0dc', sunI: 2.6,
  top: '#1c2650', hor: '#3e4f8a', gnd: '#12162c', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#141c3c', hazeD: 0.008, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8], bloom: 0.75, exposure: 1.08, sat: 1.12,
};
const BACK = -3.2;
const TABLE = [0.3, 0, -0.05];
const HAN_AT = [0.42, 0, -0.58], HAN_YAW = -0.25;
const OVEN_AT = [-0.62, 0, -2.25];
const SX = 40; // the cutaway stage, far off along x
const S8 = W.plastic2 - 0.13; // (the push join into the cutaway, in the gap before "The plastic set")

export function buildReveal() {
  const g = new THREE.Group(), timed = [];

  // ================= OVEN: his studio at night =================
  const room = roomShell({ x0: -3.2, x1: 3.0, back: BACK, front: 5, h: 3.4, wall: '#b8a080', dado: '#4a3020', floor: '#6a4a30', windows: [{ x: 1.7, w: 1.3, y0: 1.0, y1: 2.9 }], view: canalView(11, { night: true }), ceiling: '#c8b8a0', seed: 13 });
  g.add(room.g);
  g.add(at(F.rug(2.6, 1.8, { seed: 8, field: '#5a2a2a', border: '#2a3a4a' }), 0.1, 0.004, -0.3));
  // the worktable: the paint dish he mixes in, the jar of Bakelite, the palette, tubes, a lamp
  const table = F.smallTable({ w: 1.0, d: 0.55, h: 0.8, shelf: true });
  at(table, ...TABLE, 0.1); g.add(table);
  const TT = 0.8;
  const dish = G(M(lathe([[0.001, 0], [0.09, 0.003], [0.11, 0.035], [0.105, 0.04]], 24), paint('#e8e2d6')), M(new THREE.CircleGeometry(0.092, 24), paint('#2f4f8a', { roughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.028, 0], cast: false }));
  const DISH = [TABLE[0] - 0.12, TT, TABLE[2] + 0.1];
  at(dish, ...DISH); g.add(dish);
  const amber = M(new THREE.CircleGeometry(0.06, 24), new THREE.MeshPhysicalMaterial({ color: '#d98a1e', roughness: 0.05, clearcoat: 1, emissive: '#6a2a04', emissiveIntensity: 0.4, transparent: true, opacity: 0 }), { rot: [-Math.PI / 2, 0, 0], at: [DISH[0] + 0.01, TT + 0.0295, DISH[2]], cast: false });
  g.add(amber);
  const jar = bakeliteJar(0.75);
  const JAR0 = [TABLE[0] + 0.15, TT, TABLE[2] - 0.08];
  at(jar, ...JAR0); g.add(jar);
  g.add(at(brushJar(4), TABLE[0] + 0.38, TT, TABLE[2] - 0.15), at(paintPot('#8a2a22', 3), TABLE[0] - 0.4, TT, TABLE[2] + 0.16));
  for (let i = 0; i < 3; i++) g.add(at(paintTube(['#e8b83a', '#2f4f8a', '#f4f1ea'][i], i + 2), TABLE[0] - 0.15 + i * 0.08, TT, TABLE[2] - 0.19, i * 0.6));
    const lampL = new THREE.PointLight('#ffd49a', 2.4, 4.0, 2); lampL.position.set(TABLE[0] - 0.3, 1.3, TABLE[2] - 0.1); g.add(lampL);
  // the oven at the back left; the finished picture on a tray that runs into it on rails
  const ov = oven({ w: 1.3, h: 0.95, d: 0.75 });
  at(ov, ...OVEN_AT); g.add(ov);
  const OY = OVEN_AT[1] + ov.userData.rackY;
  const rails = new THREE.Group();
  for (const s of [-1, 1]) rails.add(M(rbox(0.03, 0.03, 0.9, 0.006), steel(0.3), { at: [s * 0.45, 0, 0.45] }));
  for (const s of [-1, 1]) for (const z of [0.25, 0.75]) rails.add(M(cyl(0.02, OY, 8), iron(), { at: [s * 0.45, -OY / 2, z] }));
  at(rails, OVEN_AT[0], OY - 0.015, OVEN_AT[2] + ov.userData.d / 2 + 0.02); g.add(rails);
  const tray = new THREE.Group();
  tray.add(M(rbox(0.95, 0.02, 0.62, 0.006), steel(0.35), { at: [0, 0.01, 0] }));
  const pic = painting(0.8, 0.52, drawWindowGirl, { gilt: false, frame: '#7a5a3a' });
  pic.rotation.x = -Math.PI / 2; pic.position.y = 0.02;
  tray.add(pic);
  tray.userData.floats = true; // (it runs on the two thin rails)
  g.add(tray);
  const TRAY_OUT = [OVEN_AT[0], OY + 0.005, OVEN_AT[2] + ov.userData.d / 2 + 0.5], TRAY_IN = [OVEN_AT[0], OY + 0.005, OVEN_AT[2] + 0.02];
  const IN0 = W.baked - 0.1, IN1 = W.finished + 0.55, SHUT0 = IN1 + 0.05, SHUT1 = W.oven - 0.05;
  timed.push((t) => {
    tray.position.set(...lerp3(TRAY_OUT, TRAY_IN, sm(seg(t, IN0, IN1))));
    ov.userData.door.rotation.x = lerp(1.45, 0, sm(seg(t, SHUT0, SHUT1)));
    ov.userData.setHeat(sm(seg(t, W.oven - 0.1, W.degrees + 0.6)));
  });
  // heat shimmer puffs out of the flue once it is hot
  const steam = puffs(); g.add(steam.g);
  for (let i = 0; i < 6; i++) steam.burst(W.oven + 0.3 + i * 0.35, [OVEN_AT[0] + 0.39, OVEN_AT[1] + 0.5 + 0.95 + 1.25, OVEN_AT[2] - 0.15], { count: 2, size: 0.18, spread: 0.05, life: 1.4, rise: 0.5, color: '#b8a89a', opacity: 0.3, seed: 30 + i });
  timed.push((t) => steam.update(t));
  // round the room: canvases, an easel with a covered picture, the coat stand, a shelf of jars, a stool, pictures
  for (let i = 0; i < 4; i++) g.add(M(rbox(0.8 - i * 0.08, 0.95 - i * 0.1, 0.04, 0.01), matte(i % 2 ? '#d9cfb8' : '#8a6a44', 0.8), { at: [2.6 - i * 0.04, 0.47 - i * 0.05, -2.3 + i * 0.1], rot: [0, -Math.PI / 2 + 0.3, 0.15] }));
  const easel = F.easel({ w: 0.9, h: 0.85, bottom: 0.62 }); at(easel, 1.35, 0, -1.9, -0.4); g.add(easel);
  easel.userData.board.add(painting(0.82, 0.78, (c, w, h) => { c.fillStyle = '#3a2a22'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2b892'; c.beginPath(); c.arc(w * 0.45, h * 0.4, w * 0.1, 0, TAU); c.fill(); c.fillStyle = '#8a2a22'; c.beginPath(); c.moveTo(w * 0.25, h); c.quadraticCurveTo(w * 0.45, h * 0.5, w * 0.7, h); c.fill(); }, { gilt: null }).translateZ(0.025));
  const shelf = new THREE.Group();
  shelf.add(M(rbox(1.4, 0.04, 0.3, 0.01), F.wood('#5a3a24', 5), { at: [0, 0, 0] }));
  const r = rng(17);
  for (let i = 0; i < 8; i++) shelf.add(M(cyl(0.05, 0.12 + r() * 0.08, 14), new THREE.MeshPhysicalMaterial({ color: ['#d98a1e', '#8a2a22', '#2f4f8a', '#e8b83a', '#3a5a3a'][i % 5], roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 }), { at: [-0.6 + i * 0.17, 0.08, 0] }));
  room.wall(-1.9, 1.75, shelf, 0.18);
  room.wall(-1.9, 1.2, M(rbox(1.4, 0.04, 0.3, 0.01), F.wood('#5a3a24', 6)), 0.18);
  g.add(at(F.coatStand({ coat: '#4a3a2c', scarf: '#2f5a6a', hat: '#3a2a20' }), 2.6, 0, -0.6));
  const stool = G(M(cyl(0.18, 0.05, 20), F.wood('#9a6a3c', 5), { at: [0, 0.6, 0] }), ...[0, 1, 2].map((i) => M(cyl(0.016, 0.6, 8), F.wood('#7a5030', 6), { at: [Math.cos(i * 2.1) * 0.13, 0.3, Math.sin(i * 2.1) * 0.13] })));
  g.add(at(stool, 1.1, 0, -0.5));
  room.wall(0.35, 2.4, painting(0.6, 0.5, drawWindowGirl), 0.02);
  g.add(at(F.wasteBasket({ color: '#5a4a3a', seed: 9 }), -1.7, 0, -1.0));
  const pend = F.pendant({ drop: 0.9 }); at(pend, 0.0, 3.4, -0.9); g.add(pend);
  const pl = new THREE.PointLight('#ffd8a8', 2.4, 5.5, 2); pl.position.set(0.0, 2.45, -0.9); g.add(pl);

  // ---- Han ----
  const cast = makeCast(g, { ground: () => 0 });
  const han = cast.add('han', makeStickman(HAN), { at: HAN_AT, yaw: HAN_YAW, face: 'smug' });
  han.at(-20).lookAt([0.3, 1.45, 2.4], { dur: 20 + W.mixed - 0.5 });
  han.at(W.trick - 0.3).says(0.01);
  const POUR = [DISH[0] + 0.04, TT - 0.12, DISH[2]];
  han.at(W.mixed - 0.55).pickUp(jar, { hand: 'R', grip: 'cup', dur: 0.4 });
  han.at(W.mixed - 0.1).pour(jar, POUR, { hand: 'R', dur: 1.45, grip: { ...{ pos: [0, 0.02, 0.03], rot: [0.3, 0, 0] } }, tilt: 1.6 });
  han.at(W.mixed - 0.2).lookAt(DISH, { dur: 1.9 });
  han.at(W.plastic - 0.15).putDown(jar, JAR0, { hand: 'R', dur: 0.4 });
  han.at(W.plastic + 0.1).lookAt([0.3, 1.45, 2.4], { dur: 6 }).face('smug');
  // the resin stream from the jar's mouth into the dish while it tips
  const stream = M(cyl(0.006, 1, 8), new THREE.MeshPhysicalMaterial({ color: '#e09a2a', roughness: 0.05, clearcoat: 1, emissive: '#7a3a08', emissiveIntensity: 0.5 }), { cast: false });
  stream.userData.floats = true;
  g.add(stream);
  const _m = new THREE.Vector3(), _a = new THREE.Vector3(), _q = new THREE.Quaternion(), UPV = new THREE.Vector3(0, 1, 0);
  const P0 = W.mixed + 0.35, P1 = W.mixed + 1.15;
  timed.push((t) => {
    const on = t > P0 && t < P1;
    stream.visible = on;
    amber.material.opacity = 0.9 * sm(seg(t, P0 + 0.1, P1));
    amber.scale.setScalar(0.4 + 0.6 * sm(seg(t, P0 + 0.1, P1)));
    if (!on) return;
    jar.updateWorldMatrix(true, false);
    _m.set(0, 0.2 * 0.75, 0.06); jar.localToWorld(_m); g.worldToLocal(_m);
    _a.set(DISH[0] + 0.01, TT + 0.03, DISH[2]);
    const len = _m.distanceTo(_a);
    stream.position.copy(_m).add(_a).multiplyScalar(0.5);
    stream.scale.set(1, Math.max(0.01, len), 1);
    stream.quaternion.copy(_q.setFromUnitVectors(UPV, _a.clone().sub(_m).normalize()));
  });

  // ================= SLAB: the cutaway of the paint layers =================
  const S = new THREE.Group();
  S.position.set(SX, 0, 0);
  g.add(S);
  S.add(M(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.4)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [20, 20] }), roughness: 0.25, metalness: 0.3 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  S.add(M(new THREE.PlaneGeometry(30, 14), matte('#1c2752', 1), { at: [0, 7, -6], cast: false }));
  for (const [x, z, c, k] of [[-1.6, 3.5, '#ffe8c8', 12], [1.8, 1.0, '#ffe8c8', 9], [2.4, -2.5, '#9fd0ff', 9]]) { const p = new THREE.PointLight(c, k, 9, 2); p.position.set(x, 3.4, z); S.add(p); }
  // the plinth
  const PL = 0.55, SW = 2.0, SD = 1.0;
  S.add(M(rbox(SW + 0.4, PL, SD + 0.4, 0.04), paint('#22346a', { roughness: 0.2 }), { at: [0, PL / 2, 0] }));
  S.add(M(rbox(SW + 0.46, 0.04, SD + 0.46, 0.015), brass(0.2), { at: [0, PL, 0] }), M(rbox(SW + 0.5, 0.05, SD + 0.5, 0.015), brass(0.2), { at: [0, 0.025, 0] }));
  S.add(M(new THREE.PlaneGeometry(1.3, 0.2), mapped(signTex(['HIS PAINT, MAGNIFIED'], { w: 640, h: 100, bg: '#d9b25a', fg: '#1a1410', border: null }), 0.4, { metalness: 0.3 }), { at: [0, PL * 0.5, (SD + 0.4) / 2 + 0.003], cast: false }));
  // the layers, bottom up: canvas weave, white ground, the paint (with Bakelite grains)
  const Y0 = PL + 0.02, HC = 0.14, HG = 0.16, HP = 0.26;
  const weave = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#c8a878'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 16) { c.fillStyle = (x / 16 + y / 16) % 2 ? '#b0905e' : '#dcc090'; c.beginPath(); c.ellipse(x + 8, y + 8, 7, 5, 0, 0, TAU); c.fill(); } }, { repeat: [3, 1] });
  S.add(M(rbox(SW, HC, SD, 0.02), mapped(weave, 0.9), { at: [0, Y0 + HC / 2, 0] }));
  S.add(M(rbox(SW, HG, SD, 0.015), paint('#f2eee2', { roughness: 0.6, clearcoat: 0.1 }), { at: [0, Y0 + HC + HG / 2, 0] }));
  // the paint layer: glossy wet blue that sets hard (darker, a little amber) and crazes
  const paintMat = new THREE.MeshPhysicalMaterial({ color: '#2f5aa8', roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 });
  const PY = Y0 + HC + HG;
  // the wet top ripples a little (geometry built once; its waves fade as it sets)
  const top = new THREE.PlaneGeometry(SW, SD, 40, 20); top.rotateX(-Math.PI / 2);
  const tp = top.attributes.position, base = Float32Array.from(tp.array);
  const slabP = M(rbox(SW, HP - 0.02, SD, 0.015), paintMat, { at: [0, PY + (HP - 0.02) / 2, 0] });
  const topM = M(top, paintMat, { at: [0, PY + HP - 0.02, 0], cast: false });
  S.add(slabP, topM);
  let lastWave = -1;
  const setWave = (k) => {
    const q = Math.round(k * 20) / 20;
    if (q === lastWave) return;
    lastWave = q;
    for (let i = 0; i < tp.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; const edge = Math.min(1, (SW / 2 - Math.abs(x)) * 8, (SD / 2 - Math.abs(z)) * 8); tp.setY(i, q * edge * 0.012 * (Math.sin(x * 9) + Math.sin(z * 11 + x * 3))); }
    tp.needsUpdate = true; top.computeVertexNormals();
  };
  // the craquelure: dark cracks over the top and down the cut face, faded in as it sets
  const crackTex = canvasTex(1024, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const q = rng(31); c.strokeStyle = 'rgba(20,14,10,0.95)'; c.lineCap = 'round';
    for (let i = 0; i < 70; i++) { let x = q() * w, y = q() * h; c.lineWidth = 2 + q() * 3; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (q() - 0.5) * 90; y += (q() - 0.5) * 90; c.lineTo(x, y); } c.stroke(); }
  }, { srgb: true });
  const crackMat = new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, opacity: 0, depthWrite: false });
  const cracks = M(new THREE.PlaneGeometry(SW - 0.02, SD - 0.02), crackMat, { rot: [-Math.PI / 2, 0, 0], at: [0, PY + HP - 0.02 + 0.016, 0], cast: false });
  cracks.userData.floats = true;
  const cracksF = M(new THREE.PlaneGeometry(SW - 0.02, HP - 0.03), crackMat, { at: [0, PY + HP / 2, SD / 2 + 0.002], cast: false });
  S.add(cracks, cracksF);
  // Bakelite grains in the paint, showing on the cut face; they glow on "what the scientists found"
  const grainMat = new THREE.MeshPhysicalMaterial({ color: '#e0901e', roughness: 0.05, clearcoat: 1, emissive: '#ff8a1a', emissiveIntensity: 0.15 });
  const gr = rng(41);
  for (let i = 0; i < 34; i++) {
    const m = M(new THREE.SphereGeometry(0.028 + gr() * 0.02, 12, 8), grainMat, { at: [-SW / 2 + 0.08 + gr() * (SW - 0.16), PY + 0.04 + gr() * (HP - 0.1), SD / 2 - 0.02 + gr() * 0.01], scale: [1, 0.7, 0.5], cast: false });
    S.add(m);
  }
  // heat arrows over the slab (the oven's heat), fading as it sets
  const arrowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff5a2a').multiplyScalar(2.5), transparent: true, opacity: 0, fog: false });
  const arrows = [];
  for (let i = 0; i < 5; i++) {
    const a = G(M(cyl(0.025, 0.36, 10), arrowMat, { at: [0, 0.18, 0], cast: false }), M(new THREE.ConeGeometry(0.07, 0.14, 14).rotateX(Math.PI), arrowMat, { at: [0, -0.06, 0], cast: false }));
    a.position.set(-0.8 + i * 0.4, PY + HP + 0.42, -0.1 + (i % 2) * 0.2); a.userData.floats = true;
    S.add(a); arrows.push(a);
  }
  // the Vermeer-era paint pot (a glazed clay pot of pigment and oil), on a small stand beside the slab
  const pot = new THREE.Group();
  pot.add(M(rbox(0.5, 0.5, 0.5, 0.03), paint('#22346a', { roughness: 0.2 }), { at: [0, 0.25, 0] }), M(rbox(0.54, 0.03, 0.54, 0.01), brass(0.2), { at: [0, 0.5, 0] }));
  pot.add(M(lathe([[0.001, 0], [0.14, 0.01], [0.18, 0.12], [0.16, 0.24], [0.12, 0.28], [0.13, 0.3]], 28), paint('#a8603a', { roughness: 0.4 }), { at: [0, 0.515, 0] }));
  pot.add(M(new THREE.CircleGeometry(0.115, 24), paint('#2a4a8a', { roughness: 0.2 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.515 + 0.27, 0], cast: false }));
  pot.add(M(new THREE.PlaneGeometry(0.44, 0.1), mapped(signTex(['1660s PAINT'], { w: 400, h: 90, bg: '#d9b25a', fg: '#1a1410', border: null }), 0.4), { at: [0, 0.3, 0.253], cast: false }));
  at(pot, -0.35, 0, 1.4, 0.2); S.add(pot);
  // the giant hot needle, coming down onto the hard paint and bouncing off
  const needle = needleTool(0.2); needle.scale.setScalar(9); needle.userData.setHeat(1); needle.userData.floats = true; // (1.8 m long)
  S.add(needle);
  const N_TIP = [0.35, PY + HP + 0.005, 0.12];
  const ND = new THREE.Vector3(0.18, -1, 0.12).normalize(), NU = new THREE.Vector3(0, 1, 0);
  needle.quaternion.setFromUnitVectors(NU, ND);
  const NA = W.needle2 - 0.45, NB = W.needle2 + 0.05;
  const needleGap = (t) => {
    if (t < NA) return 2.2;
    if (t < NB) return 2.2 * (1 - sm(seg(t, NA, NB)));
    const lt = t - NB;
    return 0.09 * Math.abs(Math.sin(lt * 9)) * Math.exp(-lt * 3.5);
  };
  timed.push((t) => {
    const gap = needleGap(t);
    needle.position.set(N_TIP[0] - ND.x * (1.8 + gap), N_TIP[1] - ND.y * (1.8 + gap), N_TIP[2] - ND.z * (1.8 + gap));
    needle.visible = t > NA - 0.05;
  });
  const sp = sparks(); S.add(sp.g);
  sp.burst(NB, N_TIP, { count: 26, speed: 1.6, life: 0.5, gravity: 4, color: '#ffd080', dir: [0, 1, 0.3], cone: 1.2, seed: 5 });
  timed.push((t) => sp.update(t));
  // the setting, as a pure function of t
  const wet = new THREE.Color('#2f5aa8'), hard = new THREE.Color('#2a4682');
  timed.push((t) => {
    const k = sm(seg(t, W.set - 0.1, W.hard2 + 0.2));
    paintMat.color.copy(wet).lerp(hard, k);
    paintMat.roughness = lerp(0.05, 0.3, k);
    setWave(1 - k);
    crackMat.opacity = 0.85 * sm(seg(t, W.rock2 - 0.1, W.hard2 + 0.5));
    const heat = (1 - sm(seg(t, W.set, W.hard2 + 0.4)));
    arrowMat.opacity = 0.9 * heat;
    for (let i = 0; i < arrows.length; i++) arrows[i].position.y = PY + HP + 0.42 - 0.08 * ((t * 1.5 + i * 0.2) % 1);
    grainMat.emissiveIntensity = 0.15 + 1.6 * Math.max(0, Math.sin(Math.PI * seg(t, W.found - 0.6, W.plastic3 + 0.3)));
  });

  const shots = [
    { name: 'reveal: Bakelite into the paint; the picture baked in the oven at 100 degrees or more', from: CUT.s7, to: S8, in: 'flash', mood: NIGHT_STUDIO, shadow: 8, pace: 'push',
      T: [CUT.s7, W.bakelite, W.baked, W.oven, W.degrees + 0.3, S8],
      pos: [[0.5, 1.72, 2.5], [0.42, 1.58, 2.0], [0.15, 1.68, 2.0], [-0.15, 1.62, 1.2], [-0.25, 1.55, 0.95], [-0.26, 1.55, 0.9]],
      look: [[0.3, 1.05, -0.3], [0.18, 0.98, -0.05], [-0.35, 1.05, -1.6], [-0.5, 1.08, -2.0], [-0.48, 1.1, -2.1], [-0.48, 1.1, -2.1]],
      fov: [42, 40, 42, 40, 40, 40], focus: [2.95, 2.25, 4.0, 3.4, 3.25, 3.2], K: 40, band: 0.08 },
    { name: 'reveal: the cutaway; the paint sets rock hard; the grains; no plastic in 1660s paint; the needle bounces', from: S8, to: CUT.back, in: 'push', mood: STAGE, shadow: 10, pace: 'push',
      T: [S8, W.hard2, W.years, W.found, W.never + 0.2, W.needle2 + 0.2, W.believe, CUT.back],
      pos: [[0.25, 2.15, 3.3], [0.2, 2.05, 3.6], [0.1, 1.85, 3.2], [0.05, 1.45, 2.45], [-0.05, 1.72, 3.35], [0.2, 1.95, 3.3], [0.15, 2.0, 3.6], [0.15, 2.0, 3.65]],
      look: [[0.1, 1.0, 0.0], [0.0, 1.0, 0.0], [0.0, 1.0, 0.1], [0.0, 0.95, 0.5], [-0.2, 0.78, 1.3], [0.25, 1.15, 0.1], [0.05, 1.1, 0.0], [0.05, 1.1, 0.0]],
      fov: [42, 44, 42, 38, 40, 42, 44, 44], focus: [3.55, 3.75, 3.25, 2.1, 2.25, 3.35, 3.75, 3.8], K: 40, band: 0.08 },
  ];
  // (the second shot's points are written in the cutaway's own space: moved out to x = SX here)
  for (const k of ['pos', 'look']) shots[1][k] = shots[1][k].map(([x, y, z]) => [x + SX, y, z]);
  const labels = [
    ['BAKELITE', { at: [JAR0[0] + 0.05, 1.25, JAR0[2]], from: W.bakelite, to: W.plastic - 0.1, size: 0.05, rim: '#f6a23a' }],
    ['AN EARLY PLASTIC', { at: [DISH[0], 1.2, DISH[2]], from: W.plastic, to: W.baked - 0.1, size: 0.045, rim: '#f6a23a' }],
    ['BAKED', { at: [OVEN_AT[0], 1.9, OVEN_AT[2] + 0.4], from: W.baked, to: W.hundred - 0.1, size: 0.05, rim: '#ff8a3a' }],
    ['100–120 °C', { at: [OVEN_AT[0] + 0.1, 1.9, OVEN_AT[2] + 0.4], from: W.hundred, to: S8 - 0.03, size: 0.06, rim: '#ff6b5a' }],
    ['ROCK HARD', { at: [SX + 0.0, PY + HP + 0.55, 0.3], from: W.rock2, to: W.years - 0.1, size: 0.06, icon: 'tick', rim: '#49d67c' }],
    ['LIKE 300-YEAR-OLD PAINT', { at: [SX + 0.0, PY + HP + 0.55, 0.3], from: W.years - 0.05, to: W.found - 0.3, size: 0.045, rim: '#f6c35a' }],
    ['BAKELITE FOUND', { at: [SX + 0.2, PY - 0.25, SD / 2 + 0.3], from: W.found - 0.25, to: W.vermeer4 - 0.1, size: 0.05, rim: '#f6a23a' }],
    ['VERMEER: NO PLASTIC', { at: [SX - 0.35, 1.25, 1.4], from: W.never - 0.1, to: W.but - 0.05, size: 0.045, icon: 'x', rim: '#ff6b5a' }],
    ['NEEDLE TEST: FOOLED', { at: [SX + 0.35, PY + HP + 0.75, 0.2], from: W.needle2 + 0.1, to: CUT.back - 0.05, size: 0.045, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
