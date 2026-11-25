// 014, the bridge office (x = 600), shots 7 and 8: Barnum, the elephant poster, the official, NO, 1883 to 1884, YES.
import * as THREE from 'three';
import { INK, rng, toon, toonMap, flat, woodTex, plasterTex, Batch } from '@kit/kit.js';
import { makeCharacter, walkPose } from '@kit/char.js';
import { MOOD, V3, clamp01, elephantPosterTex, labMat, lerp, people, pop, sign, smooth, placeKit } from './common.js';
import timing from '../timing.json';

const { W } = timing;

export function buildOffice() {
  const { g: OF, regChar, anims, update } = placeKit('office');
  const { barnumHappy, barnumSmug, officialHappy, officialStern } = people();
  const OX = 600;
  const cardNo = sign(['NO'], 0.52, 0.38, { bg: '#e8392c', fg: '#fff6e6' }), cardYes = sign(['YES'], 0.52, 0.38, { bg: '#3f9a5a', fg: '#fff6e6' });
  const cal83 = sign(['1883'], 0.78, 0.62, { bg: '#fbf6e6', fg: '#b3262e' }), cal84 = sign(['1884'], 0.78, 0.62, { bg: '#fbf6e6', fg: '#b3262e' });
  const calFlip = new THREE.Group();
  {
    const B = new Batch();
    const wall = toonMap(plasterTex('#e3cfa4', 4)), wood = toonMap(woodTex('#7a5234', 4, 2)), woodL = toonMap(woodTex('#b98a54', 6, 3));
    B.box(toonMap(woodTex('#a9794d', 8, 6, [5, 5])), 10, 0.2, 10, OX, -0.1, 1.5, { noEdge: true });
    B.box(wall, 10, 4.2, 0.3, OX, 2.1, -3.15, { noEdge: true });
    B.box(wall, 0.3, 4.2, 10, OX - 4.85, 2.1, 1.5, { noEdge: true });
    B.box(wall, 0.3, 4.2, 10, OX + 4.85, 2.1, 1.5, { noEdge: true });
    B.box(toon('#efe6d0'), 10, 0.2, 10, OX, 4.3, 1.5, { noEdge: true });
    B.box(wood, 9.4, 0.24, 0.1, OX, 0.12, -2.95, { noEdge: true });
    B.box(wood, 9.4, 0.1, 0.08, OX, 1.02, -2.96, { noEdge: true });
    for (const z of [-1.2, 1.6]) B.box(wood, 9.6, 0.26, 0.3, OX, 4.07, z, { noEdge: true });
    // door and its plate
    B.box(toonMap(woodTex('#6a4a34', 12, 2)), 1.15, 2.3, 0.1, OX - 3.1, 1.15, -2.95, { hull: 0.02 });
    B.box(wood, 1.35, 0.12, 0.14, OX - 3.1, 2.36, -2.95, { noEdge: true });
    B.sph('#e0b354', 0.06, OX - 2.68, 1.1, -2.86, { hull: 0.01 });
    B.box(flat(INK), 1.62, 0.5, 0.04, OX - 3.1, 2.78, -2.95, { noEdge: true });
    B.plane(labMat(['BRIDGE OFFICE'], { w: 1024, h: 290, bg: '#e9d49a' }), 1.54, 0.43, OX - 3.1, 2.78, -2.92);
    // the elephant poster
    B.box(wood, 1.86, 2.46, 0.06, OX - 1.25, 1.98, -2.96, { hull: 0.02 });
    B.plane(new THREE.MeshBasicMaterial({ map: elephantPosterTex() }), 1.7, 2.3, OX - 1.25, 1.98, -2.92);
    // desk, with a brass lamp, ink and ledgers
    const DX = OX + 1.5, DZ = -1.3;
    B.box(woodL, 2.0, 0.08, 0.95, DX, 0.8, DZ, { hull: 0.02 });
    B.box(wood, 1.84, 0.74, 0.06, DX, 0.4, DZ + 0.42, { hull: 0.015 });
    for (const dx of [-0.9, 0.9]) B.box(wood, 0.1, 0.76, 0.84, DX + dx, 0.38, DZ, { hull: 0.015 });
    B.cyl('#2f6f6a', 0.13, 0.15, 0.04, DX + 0.7, 0.86, DZ - 0.1, { seg: 12, hull: 0.012 });
    B.cyl('#2f6f6a', 0.02, 0.02, 0.46, DX + 0.7, 1.08, DZ - 0.1, { seg: 6 });
    B.cyl('#2f6f6a', 0.1, 0.22, 0.2, DX + 0.64, 1.36, DZ - 0.08, { rz: 0.5, seg: 12, hull: 0.012 });
    B.sph(flat('#fff0b8'), 0.08, DX + 0.6, 1.29, DZ - 0.08);
    for (let i = 0; i < 3; i++) B.box(i % 2 ? '#8a3c34' : '#3f5f86', 0.36, 0.07, 0.26, DX + 0.2, 0.875 + i * 0.07, DZ + 0.12, { ry: (i - 1) * 0.14, hull: 0.008, noEdge: true });
    B.cyl('#2b2a30', 0.05, 0.06, 0.08, DX - 0.1, 0.88, DZ - 0.2, { seg: 8, hull: 0.01 });
    // calendar backing, shelves, cabinet, pendant lamps
    B.box(wood, 0.92, 1.0, 0.05, OX + 2.7, 2.4, -2.96, { hull: 0.015 });
    B.box(wood, 0.5, 3.0, 2.6, OX + 4.45, 1.5, 0.6, { hull: 0.02 });
    const r = rng(5);
    for (let s = 0; s < 4; s++) for (let i = 0; i < 9; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354', '#2f6f6a', '#b5452f'][Math.floor(r() * 5)], 0.3, 0.42 + r() * 0.12, 0.2, OX + 4.17, 0.52 + s * 0.7, -0.45 + i * 0.26, { noEdge: true });
    B.box('#6f7a84', 0.7, 1.3, 0.6, OX + 4.3, 0.65, -2.4, { hull: 0.02 });
    for (const x of [OX - 1.8, OX + 1.6]) { B.cyl('#2b2a30', 0.012, 0.012, 0.75, x, 3.7, 0.2, { seg: 5, noEdge: true }); B.cyl('#2f6f6a', 0.1, 0.36, 0.22, x, 3.25, 0.2, { seg: 14, hull: 0.012 }); B.sph(flat('#fff0b8'), 0.11, x, 3.16, 0.2); }
    // a rolled plan and a coat stand, soft in the foreground
    B.cyl(wood, 0.035, 0.05, 1.9, OX - 4.2, 0.95, -2.3, { seg: 8, hull: 0.012 });
    B.box('#5d6a78', 0.42, 0.9, 0.12, OX - 4.15, 1.32, -2.2, { rz: 0.05, hull: 0.015, noEdge: true });
    OF.add(B.build());
    cal84.position.set(OX + 2.7, 2.35, -2.9);
    OF.add(cal84);
    cal83.position.y = -0.31;
    calFlip.add(cal83);
    calFlip.position.set(OX + 2.7, 2.66, -2.86);
    OF.add(calFlip);
    OF.add(cardNo, cardYes);
  }
  // Barnum and the official
  const BPX = OX - 0.2, BSX = OX + 0.3, OFX = OX + 1.5;
  const barnumPose = (c, t) => {
    const walk = smooth((t - W.answer + 0.5) / 0.7), x = lerp(BPX, BSX, walk);
    c.g.position.set(x, 0, lerp(-1.95, -1.75, walk));
    if (walk > 0 && walk < 1) { c.pose({ ...walkPose(t * 2.4), mouth: 'grin', blink: false }); return; }
    if (walk >= 1) {
      const sh = smooth((t - W.yes - 0.15) / 0.3), pump = 0.04 * Math.sin((t - W.yes) * 16) * sh;
      c.pose({ hip: 0.01 * Math.sin(t * 2.4), lean: -0.05 * sh, head: -0.06, armR: { x: lerp(0.3, 0.62, sh), y: lerp(0.9, 1.05, sh) + pump, bend: 1 }, armL: { hang: -0.14 }, mouth: 'grin', blink: Math.abs((t % 2.6) - 1.2) < 0.07 });
      return;
    }
    const pt = smooth((t - W.barnum + 0.2) / 0.4), sag = smooth((t - W.turned) / 0.4);
    c.pose({ hip: 0.012 * Math.sin(t * 2.6), lean: lerp(0.05, -0.02, sag), head: lerp(0.1, -0.14, sag),
      armL: sag > 0.5 ? { hang: -0.14 } : { x: lerp(-0.3, -0.58, pt), y: lerp(0.9, 1.5, pt) + 0.02 * Math.sin(t * 6), bend: -1 }, armR: sag > 0.5 ? { hang: 0.14 } : { x: 0.34, y: 1.0, bend: 1 },
      mouth: sag > 0.5 ? 'o' : 'grin', blink: Math.abs((t % 2.6) - 1.2) < 0.07 });
  };
  const barnO1 = regChar(OF, makeCharacter(barnumHappy), BPX, 0, -1.95, 0, (t) => barnumPose(barnO1, t), (t) => t < W.turned + 0.1 || t > W.answer - 0.5);
  const barnO2 = regChar(OF, makeCharacter(barnumSmug), BPX, 0, -1.95, 0, (t) => barnumPose(barnO2, t), (t) => !(t < W.turned + 0.1 || t > W.answer - 0.5));
  const cardAt = V3(OFX - 0.52, 1.52, -1.9);
  const officialPose = (c, t) => {
    const no = smooth((t - W.turned + 0.25) / 0.25), yes = t > W.yes - 0.3, sh = smooth((t - W.yes - 0.15) / 0.3), pump = 0.04 * Math.sin((t - W.yes) * 16) * sh;
    const shake = t > W.turned - 0.1 && t < W.year - 0.3 ? 0.14 * Math.sin((t - W.turned) * 12) : 0;
    c.pose({ hip: 0.008 * Math.sin(t * 2.2), head: shake + (yes ? 0.06 : -0.04), lean: 0.04 * sh,
      armL: sh > 0.01 ? { x: lerp(-0.5, -0.6, sh), y: lerp(1.5, 1.05, sh) + pump, bend: -1 } : { x: -0.5, y: lerp(0.95, 1.5, no), bend: -1 },
      armR: yes && sh < 0.6 ? { x: 0.4, y: 1.5, bend: 1 } : { x: 0.3, y: 0.95, bend: 1 }, mouth: yes ? 'grin' : 'smile', blink: Math.abs((t % 3.0) - 1.4) < 0.07 });
  };
  const off1 = regChar(OF, makeCharacter(officialStern), OFX, 0, -2.0, 0, (t) => officialPose(off1, t), (t) => t < W.yes - 0.15);
  const off2 = regChar(OF, makeCharacter(officialHappy), OFX, 0, -2.0, 0, (t) => officialPose(off2, t), (t) => t >= W.yes - 0.15);
  anims.push((t) => {
    // the card: NO on "turned down", flips to YES on "yes"; then it goes to the other hand for the handshake
    const no = pop((t - W.turned + 0.05) / 0.25), flip = smooth((t - W.yes + 0.2) / 0.25), sh = smooth((t - W.yes - 0.15) / 0.3);
    const p = cardAt.clone().lerp(V3(OFX + 0.42, 1.56, -1.9), sh);
    cardNo.position.copy(p); cardYes.position.copy(p);
    cardNo.visible = no > 0.01 && flip < 0.5;
    cardYes.visible = flip >= 0.5;
    const sx = Math.max(0.03, Math.abs(1 - 2 * flip));
    cardNo.scale.set(no * sx, no, no);
    cardYes.scale.set(sx, 1, 1);
    // the calendar page: 1883 lifts off and drops away on "year"
    const u = clamp01((t - W.year + 0.12) / 0.5);
    calFlip.visible = u < 1;
    calFlip.rotation.x = -1.9 * smooth(u);
    calFlip.position.y = 2.66 - 1.2 * Math.max(0, u - 0.6);
  });

  const shots = [
    {
      name: 'place 5 (shots 7-8): door plate, Barnum and the poster, the official and the NO card, the calendar, YES and the handshake',
      from: 22.59, to: 30.13,
      T: [22.59, 23.90, 25.20, 26.40, 27.50, 28.50, 29.30, 30.13],
      pos: [[597.3, 2.3, -0.6], [598.9, 1.7, 0.7], [599.0, 1.8, 0.3], [601.6, 1.7, 0.9], [601.65, 1.8, 0.95], [601.7, 1.85, 0.9], [601.5, 1.7, 1.4], [601.5, 1.7, 1.5]],
      look: [[596.9, 2.75, -3], [599.2, 1.75, -2.4], [598.95, 1.9, -2.6], [601.6, 1.7, -2.0], [601.65, 1.85, -2.4], [601.7, 1.9, -2.5], [601.5, 1.65, -2.0], [601.5, 1.65, -2.0]],
      focus: [2.4, 3.1, 2.9, 2.9, 3.1, 3.1, 3.4, 3.5], K: [5, 5, 5, 5, 5, 5, 5, 5], light: MOOD.ROOM, shadow: 12, fogD: [30, 90],
    },
  ];
  return { g: OF, update, shots };
}
