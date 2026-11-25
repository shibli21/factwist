// 002, the boardroom at x = BX (made part of the site place by places/site.js): the table model, the architect, the two managers. Built in world coordinates (origin [0, 0, 0] in scene.js), as before.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, brickTex, woodTex, mudTex, plasterTex, signTex,
  Batch, boxMesh, cylMesh, building, lampPost, barrel, crate, cribStack, hullMat,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import {
  PHI, L, BX, OX, P_HOOK, P_WHY, P_DOOR, TAU, DEG, clamp01, smooth, lerp, frac, hash, BW, BD, BASE, LIFT, STONE, IRON, TIMBER, JX, RW, A0, RAMP_LEN, RAMP_A, story, noCast, circleMat, _up, rod, signBoard, makeHose, idle, room,
} from './layout.js';

const { W, CUT: SH } = timing;
const h = (x, y, z) => L(P_HOOK, x, y, z), w = (x, y, z) => L(P_WHY, x, y, z), d = (x, y, z) => L(P_DOOR, x, y, z);
const SITE = { shadow: 30, fogD: [40, 190] }, ROOM = { shadow: 12, fogD: [40, 190] };

export function buildBoardroom() {
  const g = new THREE.Group();
  const B = new Batch();
  const wall = noCast(toonMap(plasterTex('#d6c59d', 5, '#ccb98e')));
  const floorM = toonMap(woodTex('#b98f5e', 3, 6, [5, 4]));
  room(B, BX, 0, 16, 12, 5, wall, floorM);
  B.box(wall, 16, 5, 0.3, BX, 2.5, -3.35);
  B.box(noCast(toonMap(woodTex('#7a5338', 4, 3, [8, 1]))), 16, 1.15, 0.1, BX, 0.575, -3.15);
  B.box('#6a4530', 16, 0.1, 0.16, BX, 1.2, -3.14);
  for (const x of [BX - 4.6, BX + 4.6]) { // tall windows
    B.plane(flat('#cfe4e0'), 1.7, 2.4, x, 2.8, -3.18);
    B.box('#6a4530', 1.9, 0.12, 0.12, x, 4.06, -3.16);
    B.box('#6a4530', 1.9, 0.12, 0.16, x, 1.56, -3.14);
    for (const dx of [-0.9, 0, 0.9]) B.box('#6a4530', 0.1, 2.5, 0.1, x + dx, 2.8, -3.16);
    B.box('#6a4530', 1.8, 0.07, 0.08, x, 2.8, -3.16, { noEdge: true });
  }
  // framed city map (its title is a label inside the world)
  B.box('#6a4530', 2.5, 1.6, 0.08, BX - 0.9, 2.75, -3.16, { hull: 0.02 });
  B.plane(toonMap(tex(640, 400, (c, w, h) => {
    const r = rng(15);
    c.fillStyle = '#efe2c0'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#b9a987'; c.lineWidth = 5;
    for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(i * 70, 70); c.lineTo(i * 70 + (r() - 0.5) * 16, h); c.stroke(); }
    for (let j = 1; j < 6; j++) { c.beginPath(); c.moveTo(0, 60 + j * 58); c.lineTo(w, 60 + j * 58 + (r() - 0.5) * 16); c.stroke(); }
    c.strokeStyle = '#7fa6ac'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 330); c.bezierCurveTo(200, 250, 380, 390, w, 300); c.stroke();
    c.fillStyle = '#b5372c'; c.beginPath(); c.arc(330, 215, 13, 0, TAU); c.fill();
    c.fillStyle = INK; c.font = 'bold 44px Georgia'; c.textAlign = 'center'; c.fillText('INDIANAPOLIS', w / 2, 48);
  })), 2.3, 1.4, BX - 0.9, 2.75, -3.11);

  // table
  const tableM = toonMap(woodTex('#8c5a3c', 6, 3, [2, 1]));
  B.box(tableM, 4.4, 0.08, 1.3, BX - 0.2, 0.78, 0, { hull: 0.02 });
  for (const [x, z] of [[-2.2, -0.5], [1.8, -0.5], [-2.2, 0.5], [1.8, 0.5]]) B.box('#6a4530', 0.12, 0.74, 0.12, BX + x, 0.37, z, { hull: 0.015 });
  // the model of the block on a green board
  B.box(toonMap(tex(256, 160, (c, w, h) => {
    c.fillStyle = '#8fae84'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e6dcc0'; c.lineWidth = 12;
    c.strokeRect(22, 20, w - 44, h - 40);
    c.beginPath(); c.moveTo(w * 0.62, 20); c.lineTo(w * 0.62, h - 20); c.stroke();
  })), 1.5, 0.04, 0.85, BX + 0.2, 0.84, -0.18, { hull: 0.012 });
  for (const [x, z, w, h, d, col] of [[-0.42, -0.45, 0.2, 0.2, 0.18, '#d9c9a3'], [-0.4, 0.05, 0.22, 0.14, 0.2, '#c9a25a'], [0.78, -0.4, 0.18, 0.26, 0.2, '#c98f6a'], [0.8, 0.02, 0.2, 0.16, 0.22, '#d9c9a3']]) B.box(col, w, h, d, BX + 0.2 + x, 0.86 + h / 2, -0.18 + z, { hull: 0.008 });
  // nameplate
  const NM = new THREE.Matrix4().makeTranslation(BX + 1.05, 0.82, -0.03).multiply(new THREE.Matrix4().makeRotationX(-0.3));
  B.box('#6a4530', 0.68, 0.05, 0.12, BX + 1.05, 0.845, -0.05, { hull: 0.01 });
  signBoard(B, ['K. VONNEGUT', 'ARCHITECT'], 0.6, 0.18, 0, 0.13, 0, { M: NM, bg: '#2f5a5a', fg: '#f3e6c2', seed: 12, pad: 0.14, worn: false });
  // candlestick telephone, papers
  const px = BX - 2.0, pz = 0.2;
  B.cyl('#2b2a30', 0.09, 0.11, 0.04, px, 0.84, pz, { hull: 0.01 });
  B.cyl('#2b2a30', 0.02, 0.025, 0.3, px, 1.0, pz, { hull: 0.008, seg: 8 });
  B.cyl('#2b2a30', 0.045, 0.03, 0.07, px, 1.17, pz + 0.03, { rx: Math.PI / 2, hull: 0.008, seg: 10 });
  B.cyl('#2b2a30', 0.03, 0.04, 0.16, px + 0.09, 1.02, pz, { hull: 0.008, seg: 8 });
  B.box('#f3ead6', 0.3, 0.008, 0.4, BX + 1.7, 0.826, -0.1, { ry: 0.2, hull: 0.006 });
  B.box('#f3ead6', 0.3, 0.008, 0.4, BX - 1.75, 0.826, -0.25, { ry: -0.3, hull: 0.006 });
  g.add(B.build());

  // the brick block: knocked over, stood up, turned about its corner
  const BK = { x: BX + 0.15, z: -0.28, w: 0.24, h: 0.4, d: 0.3 };
  const turn = new THREE.Group(), tip = new THREE.Group();
  const block = boxMesh(toonMap(brickTex('#a9573f', 5)), BK.w, BK.h, BK.d, 0.01);
  block.position.set(-BK.w / 2, BK.h / 2, BK.d / 2);
  const roofCap = boxMesh('#e6d6b4', BK.w + 0.02, 0.03, BK.d + 0.02, 0.006);
  roofCap.position.set(-BK.w / 2, BK.h + 0.015, BK.d / 2);
  tip.add(block, roofCap);
  turn.add(tip);
  turn.position.set(BK.x + BK.w / 2, 0.86, BK.z - BK.d / 2);
  g.add(turn);
  // the dinner plate
  const plate = new THREE.Group();
  const pl = cylMesh('#f3ead6', 0.16, 0.1, 0.03, 0.01, 22);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.012, 6, 22), flat('#3d6fa5'));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.017;
  const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 10), flat('#3d6fa5'));
  dot.position.set(0.06, 0.017, 0);
  plate.add(pl, rim, dot);
  const PLX = BX - 1.0, PLZ = 0.25;
  g.add(plate);

  const mgrA = makeCharacter(makeSet({ seed: 51, jacket: '#3d4a5c', trousers: '#2f3a44', tie: '#b5372c', hair: '#8a8d92', look: 0.9 }));
  const mgrB = makeCharacter(makeSet({ seed: 52, jacket: '#6b4a3a', trousers: '#4a3a34', tie: '#5a8a6a', hair: '#c9c2b6', skin: '#f1d3b0', look: 0.9 }));
  const arch = makeCharacter(makeSet({ seed: 53, jacket: '#2f7d74', trousers: '#3f4a5c', tie: '#f2b632', hair: '#4a2f22', glasses: true, look: -0.9 }));
  mgrA.g.position.set(BX - 0.6, 0, -0.8);
  mgrB.g.position.set(BX - 1.15, 0, -0.85);
  arch.g.position.set(BX + 0.95, 0, -0.8);
  g.add(mgrA.g, mgrB.g, arch.g);

  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    const second = t >= SH.idea; // the second visit: shots 5 and 6
    arch.g.visible = second;
    // block
    const fall = clamp01((t - W.knock - 0.08) / 0.4), up = smooth((t - W.dont) / 0.55), tn = smooth((t - W.turn + 0.1) / 0.9);
    const bounce = fall >= 1 ? 0.06 * Math.exp(-(t - W.knock - 0.48) * 9) * Math.abs(Math.sin((t - W.knock - 0.48) * 22)) : 0;
    tip.rotation.z = -(Math.PI / 2) * (fall * fall - bounce) * (1 - up);
    turn.rotation.y = (Math.PI / 2) * tn;
    // plate: spun on "dinner plate", wobbles down
    const ps = t - (W.plate - 0.75);
    const spin = ps > 0 ? 26 * (1 - Math.exp(-ps * 0.9)) : 0, wob = ps > 0 ? 0.32 * Math.exp(-ps * 0.55) * smooth(ps / 0.15) : 0;
    plate.position.set(PLX, 0.835 + 0.16 * Math.sin(wob), PLZ);
    plate.rotation.set(wob * Math.cos(spin), spin * 0.3, wob * Math.sin(spin));

    const laugh = t >= W.laughed - 0.25 && t < SH.cup, lb = Math.sin(t * 19);
    // manager A: knocks the block over, later laughs
    const reach = smooth((t - (W.knock - 0.45)) / 0.4) * (1 - smooth((t - W.knock - 0.5) / 0.5));
    if (laugh) mgrA.pose({ hip: 0.02 * Math.abs(lb), lean: 0.05 * Math.sin(t * 6), head: 0.1 + 0.05 * lb, mouth: lb > 0 ? 'open' : 'grin', armR: { x: 0.14, y: 0.8, bend: 1 }, armL: { x: -0.1, y: 0.78, bend: -1 }, blink: lb > 0.2 });
    else mgrA.pose(idle(t, 0.3, { lean: -0.1 * reach, armR: { x: lerp(0.2, 0.6, reach), y: lerp(0.5, 1.02, reach), bend: 1 }, mouth: !second && t > W.knock ? 'grin' : 'smile', head: second ? -0.08 : 0.04 }));
    // manager B: laughs and spins the plate
    const pr = smooth((t - (W.plate - 1.3)) / 0.4) * (1 - smooth((ps - 0.25) / 0.5));
    if (laugh) mgrB.pose({ hip: 0.02 * Math.abs(Math.sin(t * 17)), lean: -0.04 * Math.sin(t * 5.5), head: -0.1 + 0.05 * Math.sin(t * 17), mouth: Math.sin(t * 17) > 0 ? 'open' : 'grin', armR: { x: lerp(0.16, 0.42, pr), y: lerp(0.8, 0.95, pr), bend: 1 }, armL: { x: -0.12, y: 0.8, bend: -1 }, blink: Math.sin(t * 17) > 0.3 });
    else mgrB.pose(idle(t, 1.9, { mouth: !second && t > W.knock + 0.3 ? 'grin' : 'smile' }));
    // the architect: stands the block up, turns it
    const ar = smooth((t - (W.dont - 0.6)) / 0.5) * (1 - smooth((t - W.turn - 1.0) / 0.5));
    const ty = lerp(0.95, 1.12, up);
    arch.pose(idle(t, 3.1, {
      lean: 0.1 * ar, head: 0.06 * ar, mouth: t > W.turn + 0.8 ? 'grin' : t > W.dont - 0.2 && t < W.turn + 0.8 && Math.sin(t * 14) > 0 ? 'o' : 'smile',
      armL: { x: lerp(-0.2, -0.56 - 0.08 * tn, ar), y: lerp(0.5, ty, ar), bend: -1 },
    }));
    for (const c of [mgrA, mgrB, arch]) c.face(camV, 0, 0.6, 0.25);
  }

  // ---- the camera (world coordinates)
  const shots = [
    { name: 'shot 3 plan: push in on the table model as the block is knocked over', from: SH.plan, to: SH.problem,
      T: [11.13, 12.9],
      pos: [[BX - 0.1, 1.4, 1.9], [BX - 0.3, 1.3, 1.5]],
      look: [[BX - 0.45, 1.15, -0.6], [BX - 0.4, 1.1, -0.5]],
      focus: [2.7, 2.3], K: [6, 6], light: LIGHT.WARM, ...ROOM },
    { name: 'shot 5 idea: track from the architect to the block he stands up and turns', from: SH.idea, to: SH.laugh,
      T: [18.16, 21.2, 23.9],
      pos: [[BX + 2.0, 1.45, 1.7], [BX + 1.5, 1.42, 1.6], [BX + 0.95, 1.4, 1.5]],
      look: [[BX + 1.0, 1.2, -0.8], [BX + 0.85, 1.15, -0.65], [BX + 0.68, 1.1, -0.5]],
      focus: [2.5, 2.2, 1.9], K: [5, 5, 5], light: LIGHT.WARM, ...ROOM },
    { name: 'shot 6 laugh: push in on the two managers and the spinning plate', from: SH.laugh, to: SH.cup,
      T: [24.08, 25.8, 27.3],
      pos: [[BX - 0.5, 1.4, 1.5], [BX - 0.7, 1.38, 1.25], [BX - 0.85, 1.35, 1.0]],
      look: [[BX - 0.9, 1.2, -0.8], [BX - 0.89, 1.16, -0.65], [BX - 0.88, 1.12, -0.5]],
      focus: [2.3, 2.0, 1.8], K: [5, 5, 5], light: LIGHT.WARM, ...ROOM },
  ];
  return { g, update, shots };
}
