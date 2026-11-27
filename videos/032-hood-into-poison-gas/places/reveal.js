// 032 place: the REVEAL. What the hood was designed to do, shown in a fire, not in the tunnel (the record does not
// say the tunnel floor had clean air). A cut-open toy room on a plinth in a dark showroom: a chair burning in the
// corner, hot smoke rising and spreading down from the ceiling, a firefighter in the hood with his head in the smoke and
// the tail's mouth down in the clearer air near the floor. The tail turns to x-ray and beads of air run up it. One flight:
//   8 (CUT.s8)  round the room; up to the smoke; down to the floor and the tube's mouth; along the tube to the hood
// Local space: room floor at y = 0.3 (on the plinth), open toward +z and +x. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { smoke, fire, glint } from '@kit/toy/fx.js';
import { xrayMat } from '@kit/toy/labels.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { wearHood, clamp01, smooth } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
// a dark showroom: a cool key from the front, deep navy all round, strong bloom (as in 005's reveal)
const STAGE = {
  sunDir: dir(30, 50), sun: '#e8ecff', sunI: 3.0,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.35,
  haze: '#0b1024', hazeD: 0.01, charTint: '#eef0ff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.9, exposure: 1.05, sat: 1.08,
};
const Y0 = 0.3, RW = 5.0, RD = 4.0, RH = 2.8; // floor height, room width, depth, height
const FF = { costume: { kind: 'uniform', cloth: '#22304e', shirt: '#d8d4c8', tie: '#1c2238', ribbons: false, belt: '#1a1a22' }, hair: 'none', moustache: true };
// the bottom of the smoke layer (room space, above the room floor) over time
const smokeBottom = (t) => RH - (RH - 1.05) * smooth((t - (W.smoke - 0.2)) / 2.2);

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  // showroom floor and a far wall
  g.add(M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 30), matte('#0b1024', 1), { at: [0, 15, -14], cast: false }));
  // the plinth with a brass edge
  g.add(M(rbox(RW + 0.8, Y0, RD + 0.8, 0.05), paint('#22346a', { roughness: 0.2 }), { at: [0, Y0 / 2, 0] }));
  g.add(M(rbox(RW + 0.86, 0.05, RD + 0.86, 0.02), brass(0.2), { at: [0, Y0 - 0.02, 0] }));
  const room = new THREE.Group();
  room.position.y = Y0;
  g.add(room);
  // floorboards, two walls with wallpaper and a skirting board, a ceiling over the back half (the cut edge is gold)
  const boards = F.wood(F.OAK, 81);
  room.add(M(new THREE.PlaneGeometry(RW, RD), mapped(canvasTex(256, 256, (c, w, h) => { const r = rng(4); for (let i = 0; i < 8; i++) { c.fillStyle = '#' + new THREE.Color('#9a6a3c').offsetHSL(0, 0, (r() - 0.5) * 0.08).getHexString(); c.fillRect(0, i * 32, w, 31); } }), 0.55), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.002, 0], cast: false }));
  const paper = mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9b48a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(122,59,52,0.35)'; for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) { c.beginPath(); c.arc(x + 16 + ((y / 32) % 2) * 16, y + 16, 5, 0, 6.283); c.fill(); } }, { repeat: [3, 2] }), 0.85);
  room.add(M(new THREE.PlaneGeometry(RW, RH), paper, { at: [0, RH / 2, -RD / 2], cast: false }));
  room.add(M(new THREE.PlaneGeometry(RD, RH), paper, { at: [-RW / 2, RH / 2, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  for (const [w, x, z, ry] of [[RW, 0, -RD / 2 + 0.02, 0], [RD, -RW / 2 + 0.02, 0, Math.PI / 2]]) room.add(M(rbox(w, 0.16, 0.04, 0.01), F.wood(F.WALNUT, 82), { at: [x, 0.08, z], rot: [0, ry, 0] }));
  room.add(M(rbox(RW, 0.12, RD / 2, 0.02), matte('#e9e1cd', 0.8), { at: [0, RH + 0.06, -RD / 4] }));
  room.add(M(rbox(RW + 0.02, 0.14, 0.06, 0.02), brass(0.2), { at: [0, RH + 0.06, 0] }));
  for (const [w, h, d, x, y, z] of [[0.06, RH + 0.12, 0.06, RW / 2, (RH + 0.12) / 2, -RD / 2], [0.06, 0.06, RD, -RW / 2, RH + 0.1, 0], [RW, 0.06, 0.06, 0, 0.03, RD / 2], [0.06, 0.06, RD, RW / 2, 0.03, 0]]) room.add(M(rbox(w, h, d, 0.01), brass(0.2), { at: [x, y, z] }));
  // furniture: the burning armchair in the back-left corner, a bookcase, a table with a lamp, a window, a clock, a rug
  const chair = F.sideChair({ pad: '#7a3b34' });
  at(chair, -1.8, 0, -1.35, 0.7);
  room.add(chair);
  room.add(at(F.bookcase({ w: 1.3, h: 2.1, seed: 5 }), 0.9, 0, -RD / 2 + 0.2, 0));
  const tbl = F.smallTable({ w: 0.9, d: 0.55, h: 0.72 });
  at(tbl, -1.95, 0, 0.6, Math.PI / 2);
  room.add(tbl);
  room.add(at(F.wallClock(0.22), -0.6, 2.1, -RD / 2 + 0.03, 0));
  room.add(at(F.rug(2.6, 1.8, { seed: 3 }), 0.2, 0.004, 0.2, 0));
  const pic = F.framed(0.7, 0.5, (c, w, h) => { c.fillStyle = '#6a8a9a'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a6a3a'; c.fillRect(0, h * 0.6, w, h * 0.4); }, { gilt: true, seed: 2 });
  at(pic, -RW / 2 + 0.03, 1.7, 0.9, Math.PI / 2);
  room.add(pic);
  const win = G(M(rbox(1.1, 1.3, 0.08, 0.02), paint('#e9dfc4'), {}), M(new THREE.PlaneGeometry(0.9, 1.1), glow('#ff9a5a', 1.4), { at: [0, 0, 0.045], cast: false }));
  at(win, 2.0, 1.5, -RD / 2 + 0.04, 0);
  room.add(win);
  // the fire: in and round the armchair, with a dark plume that climbs to the ceiling
  const flames = fire({ at: [-1.8, 0.7 + Y0, -1.35], size: 0.9, seed: 8, smoke: false });
  g.add(flames.g);
  const plume = smoke({ at: [-1.8, 1.1 + Y0, -1.35], rate: 12, life: 2.6, rise: 0.9, drift: [0.5, 0.35], size: [0.4, 1.6], color: ['#6a6268', '#a49ca6'], opacity: 0.55, seed: 9 });
  g.add(plume.g);
  // the smoke layer under the ceiling: a soft dark slab whose bottom comes down, and slow puffs inside it
  const layerMat = new THREE.MeshStandardMaterial({ color: '#a69ea8', transparent: true, opacity: 0.5, depthWrite: false, roughness: 1 });
  const layer = M(new THREE.BoxGeometry(RW - 0.04, 1, RD - 0.04), layerMat, { cast: false, receive: false });
  layer.renderOrder = 4;
  room.add(layer);
  const puffsIn = [0, 1, 2, 3, 4, 5].map((i) => smoke({ at: (b) => [-2.0 + i * 0.8, Y0 + Math.max(smokeBottom(b) + 0.3, 1.2) + (i % 2) * 0.4, -1.2 + (i % 3) * 1.1], rate: 2.5, life: 6, rise: 0.02, drift: [0.12, 0.05], size: [1.0, 2.2], color: ['#b0a8b2', '#8a828e'], opacity: 0.45, from: W.smoke - 0.3, seed: 60 + i, soft: true }));
  puffsIn.forEach((s) => g.add(s.g));

  // the firefighter: standing, head in the smoke, the tail down behind him to the floor
  const ff = cast.add('ff', makeStickman(FF), { at: [0.55, Y0, 0.75], yaw: -0.45, face: 'stern' });
  const hood = wearHood(ff.actor);
  ff.at(-10).lookAt([-0.6, Y0 + 1.5, 4], { dur: Infinity });
  ff.at(W.rises - 0.2).lookAt([-1.0, Y0 + RH, -0.6], { dur: 1.4 });
  ff.at(W.air - 0.3).lookAt([1.6, Y0 + 1.2, 4], { dur: Infinity }).face('calm');
  ff.at(W.draw - 0.1).point([0.8, Y0 + 0.1, 0.32], { hand: 'R', hold: 1.4 });
  // the tail turns to x-ray as it is named; beads of air run up it from the mouth to the hood
  const tubeMesh = hood.tail.children[0];
  const tubeMat0 = tubeMesh.material, xm = xrayMat('#59d8ff', { gain: 1.4, fill: 0.12 });
  const curve = hood.tail.userData.curve;
  const beads = Array.from({ length: 9 }, () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), glow('#9ff0ff', 4)); b.visible = false; hood.tail.add(b); return b; });
  // clearer air near the floor drifting into the mouth: little cyan motes (room space)
  const motes = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), glow('#9ff0ff', 3.2)); m.visible = false; g.add(m); return m; });
  const mr = rng(77), moteStart = motes.map(() => [0.55 + (mr() - 0.5) * 2.6, Y0 + 0.08 + mr() * 0.4, 0.75 + (mr() - 0.3) * 1.8, mr()]);
  const _w = new THREE.Vector3();
  timed.push((t) => {
    flames.update(t); plume.update(t); puffsIn.forEach((s) => s.update(t));
    const bot = smokeBottom(t), th = Math.max(0.02, RH - bot);
    layer.scale.y = th;
    layer.position.y = RH - th / 2;
    layer.visible = th > 0.05;
    layerMat.opacity = 0.32 + 0.22 * smooth((t - W.smoke) / 1.5);
    const xr = t >= W.tail2;
    tubeMesh.material = xr ? xm : tubeMat0;
    xm.uniforms.uGain.value = 1.4 + 1.2 * Math.exp(-Math.max(0, t - W.tail2) * 2);
    beads.forEach((b, i) => {
      b.visible = xr;
      if (!xr) return;
      const u = 1 - (((t - W.tail2) * 0.45 + i / beads.length) % 1);
      b.position.copy(curve.getPoint(u));
    });
  });
  // the mouth's place in room space is read after the pose is set (for the motes and the point)
  const mouthAt = () => { const m = hood.tail.children[hood.tail.children.length - 1 - beads.length]; m.getWorldPosition(_w); g.worldToLocal(_w); return _w.toArray(); };
  const stars = glint([{ at: [0.55, Y0 + 1.6, 0.9], size: 0.5, t0: W.designed, every: 3 }]);
  g.add(stars.g);

  const shots = [
    { name: 'reveal: the hood in a fire; smoke rises; air from below through the tail', from: CUT.s8, to: CUT.s9, in: 'flash', mood: STAGE, shadow: 12, hazeD: 0.01,
      T: [CUT.s8, W.designed, W.rises, W.firefighters2, W.below2, W.tail2 + 0.2, W.tube + 0.4, W.hang, CUT.s9],
      pos: [[5.6, 3.6, 7.4], [4.6, 3.1, 6.6], [3.6, 2.2, 5.6], [3.2, 1.6, 4.6], [2.4, 0.75, 3.4], [2.6, 1.15, 2.6], [2.9, 1.45, 2.0], [2.4, 0.75, 3.1], [2.35, 0.72, 3.05]],
      look: [[0.0, 1.5, -0.2], [0.1, 1.5, -0.1], [-0.6, 2.4, -0.6], [0.2, 1.6, 0.3], [0.3, 0.5, 0.4], [0.35, 1.0, 0.45], [0.4, 1.1, 0.5], [0.3, 0.75, 0.4], [0.3, 0.8, 0.4]],
      fov: [36, 36, 38, 38, 40, 40, 38, 40, 40], focus: [8.9, 7.6, 6.1, 5.0, 3.5, 3.1, 3.0, 2.8, 2.7], K: 55, band: 0.06 },
  ];
  const labels = [
    ["MORGAN'S PATENT, 1914", { at: [0, Y0 + RH + 0.65, -0.6], from: W.designed - 0.1, to: W.fireR, size: 0.048 }],
    ['HOT SMOKE RISES', { at: [-0.6, Y0 + RH + 0.35, -0.2], from: W.rises, to: W.below2 - 0.3, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['AIR BELOW THE SMOKE', { at: [0.4, Y0 + 0.35, 1.9], from: W.below2, to: W.tail2, size: 0.045, icon: 'tick' }],
    ['AIR TUBE', { at: [0.1, Y0 + 0.55, 1.4], from: W.airTube, to: CUT.s9 - 0.05, size: 0.05, rim: '#59d8ff' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
      g.updateMatrixWorld(true);
      const mp = mouthAt();
      motes.forEach((m, i) => {
        const s0 = moteStart[i], on = t >= W.air - 0.3;
        m.visible = on;
        if (!on) return;
        const u = ((t - W.air) * 0.5 + s0[3]) % 1, k = u * u;
        m.position.set(s0[0] + (mp[0] - s0[0]) * k, s0[1] + (mp[1] - s0[1]) * k, s0[2] + (mp[2] - s0[2]) * k);
        m.scale.setScalar(Math.min(1, u * 6) * (1 - k * 0.6));
      });
      stars.update(t);
    },
    events: () => cast.events(),
  };
}
