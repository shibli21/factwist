// 011, the edge of Isfahan (x = 200): mud wall, thermometer, blue dome, Chardin on his bench.
import * as THREE from 'three';
import {
  INK, toon, toonMap, flat, tex, woodTex, mudTex, stoneTex, Batch, crate, canopyTree, foregroundCanopy,
} from '@kit/kit.js';
import { sitPose } from '@kit/char.js';
import {
  NOON, TAU, TM, TX, at, blinkAt, clamp01, headCard, horizon, label, lerp, makePuffs, people, plaque, sandGround,
  show, smooth, turban, placeKit,
} from './common.js';
import timing from '../timing.json';

const { W } = timing;

export function buildTown() {
  const { g: TW, actor, anims, late, update } = placeKit('town');
  const { slSets, chSet } = people();
  const mercury = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 10), flat('#e0352b'));
  {
    sandGround(TW, TX, 0, '#e4c690', 4);
    const B = new Batch();
    horizon(B, TX, 0, 9);
    const mud = toonMap(mudTex('#d6ad78', 41, [5, 1])), mud2 = toonMap(mudTex('#c69a66', 42, [5, 1])), wood = toonMap(woodTex('#7a5636', 6, 2)), stone = toonMap(stoneTex('#b9ad98', 5, [2, 1]));
    B.box(mud, 22, 4.5, 0.6, TX + 2, 2.25, -0.3, { hull: 0.03 });
    B.box(mud2, 22.2, 0.24, 0.84, TX + 2, 4.62, -0.3, { hull: 0.03 });
    B.box(mud2, 22.1, 0.3, 0.7, TX + 2, 0.15, -0.28, { hull: 0.02 });
    for (let x = -8.2; x <= 12.4; x += 1.25) if (Math.abs(x - 0.2) > 1.7) B.cyl(wood, 0.07, 0.07, 0.5, TX + x, 4.12, 0.18, { rx: Math.PI / 2, seg: 8, hull: 0.012, noEdge: true });
    // arched door, lattice window
    B.box(wood, 1.15, 1.7, 0.08, TX - 3.7, 0.85, 0.04, { hull: 0.015 });
    B.add(new THREE.CircleGeometry(0.575, 16, 0, Math.PI), wood, TM(TX - 3.7, 1.7, 0.085));
    B.add(new THREE.TorusGeometry(0.64, 0.09, 6, 16, Math.PI), toon('#1fa3b5'), TM(TX - 3.7, 1.7, 0.06));
    B.box(flat('#3b3040'), 0.9, 1.1, 0.04, TX + 3.3, 2.75, 0.02, { noEdge: true });
    for (let i = 0; i < 4; i++) { B.box(wood, 0.05, 1.1, 0.05, TX + 2.97 + i * 0.22, 2.75, 0.05, { noEdge: true }); B.box(wood, 0.9, 0.05, 0.05, TX + 3.3, 2.33 + i * 0.28, 0.05, { noEdge: true }); }
    B.box(mud2, 1.1, 0.14, 0.2, TX + 3.3, 2.13, 0.08, { hull: 0.015 });
    // the blue-tiled dome and minarets on the skyline
    const tile = toonMap(tex(256, 256, (c, w, h) => {
      c.fillStyle = '#1fa8bd'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        const cx = x * 64 + 32, cy = y * 64 + 32;
        c.fillStyle = '#0f6f96'; c.beginPath(); c.moveTo(cx, cy - 26); c.lineTo(cx + 22, cy); c.lineTo(cx, cy + 26); c.lineTo(cx - 22, cy); c.closePath(); c.fill();
        c.fillStyle = '#f5d76e'; c.beginPath(); c.arc(cx, cy, 6, 0, TAU); c.fill();
        c.fillStyle = '#eafcff'; c.beginPath(); c.arc(x * 64, y * 64, 5, 0, TAU); c.fill();
      }
    }, [10, 4]));
    const plaster = toonMap(mudTex('#ead9b4', 43, [4, 2]));
    const dx = TX + 2.2, dz = -11.5;
    B.cyl(plaster, 4.5, 4.7, 9.5, dx, 4.75, dz, { seg: 24, hull: 0.04 });
    B.cyl(tile, 4.6, 4.6, 1.3, dx, 8.9, dz, { seg: 24, hull: 0.04 });
    B.sph(tile, 4.7, dx, 9.4, dz, { sy: 1.18, sx: 1, sz: 1, ws: 22, hs: 14, hull: 0.04 });
    B.cyl('#f5be32', 0.06, 0.1, 1.5, dx, 15.5, dz, { seg: 8, hull: 0.015, noEdge: true });
    B.sph('#f5be32', 0.26, dx, 15.3, dz, { hull: 0.015 });
    for (const mx of [-5.6, 10.2]) {
      B.cyl(plaster, 0.62, 0.78, 14.5, TX + mx, 7.25, dz + 2, { seg: 14, hull: 0.03 });
      B.cyl(tile, 0.72, 0.72, 1.0, TX + mx, 11.6, dz + 2, { seg: 14, hull: 0.03 });
      B.cyl(plaster, 0.95, 0.72, 0.4, TX + mx, 14.2, dz + 2, { seg: 14, hull: 0.03 });
      B.sph(tile, 0.62, TX + mx, 14.9, dz + 2, { sy: 1.3, sx: 1, sz: 1, ws: 12, hs: 8, hull: 0.025 });
    }
    // flat-roofed houses and a wind tower behind the wall
    for (const [hx, hw, hh, hz] of [[-9.5, 6, 6.2, -6], [9.5, 5, 5.6, -5], [14.5, 5, 7.0, -8], [-15, 6, 5.4, -4]]) {
      B.box(mud2, hw, hh, 5, TX + hx, hh / 2, hz, { hull: 0.03 });
      B.box(mud, hw + 0.3, 0.3, 5.3, TX + hx, hh + 0.1, hz, { hull: 0.03 });
    }
    B.box(mud, 1.5, 10, 1.5, TX - 9.8, 5, -6.5, { hull: 0.03 });
    for (let i = 0; i < 3; i++) B.box(flat('#3b3040'), 0.22, 1.6, 0.04, TX - 10.2 + i * 0.4, 8.6, -5.73, { noEdge: true });
    // thermometer on the wall
    B.box(wood, 0.92, 2.4, 0.07, TX, 2.35, 0.04, { hull: 0.02 });
    B.plane(toonMap(tex(256, 700, (c, w, h) => {
      c.fillStyle = '#f6eed8'; c.fillRect(0, 0, w, h);
      c.fillStyle = INK;
      for (let i = 0; i < 13; i++) c.fillRect(132, 80 + i * 42, i % 2 ? 40 : 72, 7);
      c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 8;
      c.beginPath(); c.roundRect(62, 44, 46, 560, 22); c.fill(); c.stroke();
    })), 0.8, 2.2, TX, 2.37, 0.08);
    B.sph(flat('#e0352b'), 0.14, TX - 0.207, 1.52, 0.16, { hull: 0.018 });
    B.box(flat(INK), 0.5, 0.035, 0.02, TX + 0.2, 2.98, 0.11, { noEdge: true });
    // stone bench, Chardin's seat, crate and satchel, banner poles
    B.box(stone, 2.3, 0.4, 0.7, TX - 1.35, 0.2, 0.62, { hull: 0.02 });
    B.box(stone, 1.3, 0.45, 0.6, TX + 5.2, 0.225, 0.85, { hull: 0.02 });
    crate(B, TX + 6.45, 0, 0.95, 0.8, 0.1);
    B.box('#8a5a34', 0.56, 0.36, 0.2, TX + 6.45, 0.99, 0.95, { hull: 0.015 });
    B.box('#6f4424', 0.6, 0.17, 0.23, TX + 6.45, 1.1, 0.96, { hull: 0.012 });
    B.box('#f5be32', 0.07, 0.07, 0.03, TX + 6.45, 1.02, 1.09, { noEdge: true });
    for (const px of [4.55, 6.95]) B.cyl(wood, 0.05, 0.06, 3.2, TX + px, 1.6, 0.42, { hull: 0.012, seg: 8, noEdge: true });
    B.box(wood, 2.5, 0.05, 0.05, TX + 5.75, 3.08, 0.42, { noEdge: true });
    canopyTree(TW, B, TX - 5.6, 0, 1.8, { h: 5.2, seed: 5, leanX: 0.7, canopyScale: 3.2 });
    canopyTree(TW, B, TX + 9.0, 0, 1.6, { h: 4.8, seed: 8, leanX: -0.6, canopyScale: 3.0 });
    TW.add(B.build());
    foregroundCanopy(TW, TX - 1.3, 5.9, 1.2, { scale: 2.5, seed: 12 });
    mercury.position.set(TX - 0.207, 2, 0.15);
    TW.add(mercury);
  }
  const signIsf = plaque(TW, ['ISFAHAN'], 2.6, 0.62, TX + 0.2, 3.92, 0.12, { bg: '#1fa3b5', fg: '#fbf6e6' });
  const tag100 = plaque(TW, ['100°F'], 1.05, 0.46, TX + 1.02, 2.98, 0.16, { bg: '#e8392c', fg: '#fff6e6' });
  const tagCh = plaque(TW, ['J. CHARDIN'], 1.05, 0.34, TX + 6.5, 1.5, 1.02, { bg: '#fbf6e6', rz: -0.06 });
  const banner = plaque(TW, ['1600s'], 1.9, 0.62, TX + 5.75, 2.72, 0.46, { bg: '#b5452f', fg: '#fff6e6' });
  const sweat = makePuffs(TW, 4, '#7fd0f2', 0.035);
  anims.push((t) => {
    const top = lerp(2.05, 3.14, smooth((t - 4.4) / 3.2)), y0 = 1.55;
    mercury.scale.y = top - y0; mercury.position.y = (top + y0) / 2;
    show(tag100, t, W.hundred, 0.28);
    show(tagCh, t, W.chardin, 0.28);
    show(banner, t, W.y1600, 0.3);
    signIsf.scale.setScalar(1 + 0.04 * Math.sin(Math.PI * clamp01((t - W.isfahan) / 0.4)));
    sweat.forEach((s, i) => {
      const u = ((t * 0.9 + i * 0.37) % 1), who = i % 2;
      s.visible = true;
      s.position.set(who ? TX + 1.92 - 0.3 * (i > 1) : TX - 0.8 - 0.3 * (i > 1), (who ? 1.4 : 1.25) - 0.45 * u * u, 0.9);
    });
  });
  const sl1 = actor(TW, slSets[0], (t, c) => {
    c.g.position.set(TX - 1.15, 0.4, 0.66);
    c.pose({ ...sitPose({ t, dir: 1, lean: 0.2, head: 0.16, mouth: 'o' }), blink: (t % 3.1) < 1.2 });
    return 0;
  });
  turban(sl1, '#e9e2d0', '#3f8f6a');
  const sl2 = actor(TW, slSets[1], (t, c) => {
    c.g.position.set(TX + 1.7, 0, 0.8);
    const fan = Math.sin(t * 11);
    c.pose({ hip: -0.04 + 0.006 * Math.sin(t * 2), lean: 0.1, head: -0.18, armR: { x: 0.26 + 0.05 * fan, y: 1.3 + 0.03 * fan, bend: 1 }, armL: { hang: -0.08 }, mouth: 'o', blink: (t % 2.7) < 0.9 });
    return 0;
  });
  turban(sl2, '#d8402f', '#f4efe2');
  const chardin = actor(TW, chSet, (t, c) => {
    c.g.position.set(TX + 5.15, 0, 1.12);
    const watch = smooth((t - W.watched + 0.25) / 0.3) * (1 - smooth((t - W.isfahan - 0.5) / 0.4)), sk = (1 - watch);
    c.pose({ hip: -0.17 + 0.006 * Math.sin(t * 2.2), lean: -0.04, head: lerp(0.1, -0.12, watch),
      legs: { L: { x: 0.3, y: 0.02 }, R: { x: 0.42, y: 0.02 } },
      armL: { x: 0.1, y: 0.7, bend: -1 }, armR: { x: 0.28 + 0.035 * Math.sin(t * 13) * sk, y: 0.78 + 0.02 * Math.cos(t * 9) * sk + 0.2 * watch, bend: 1 },
      mouth: watch > 0.5 ? 'o' : 'smile', blink: blinkAt(t, 3.4) });
    return 0;
  });
  headCard(chardin, 'hat', '#4a3a30', '#b5452f');
  {
    const nb = new Batch();
    nb.box('#7a4c2a', 0.3, 0.36, 0.02, 0, 0, 0, { hull: 0.01 });
    nb.plane(label(['~~~', '~~', '~~~'], { w: 256, h: 320, bg: '#fbf6e6', border: false, pad: 0.2 }), 0.25, 0.31, 0, 0, 0.012);
    const m = nb.build({ cast: false });
    m.position.set(0.2, 0.74, 0.045); m.rotation.z = -0.3;
    chardin.body.add(m);
  }

  const shots = [
    {
      name: 'town (shots 2-3): pull out of the thermometer to the wall, ISFAHAN and the blue dome; track along to Chardin, his tag and the 1600s banner',
      from: 4.20, to: 15.16,
      T: [4.20, 6.00, 8.30, 10.20, 11.60, 13.20, 15.16],
      pos: at(TX, [[0.25, 2.5, 2.2], [0.4, 2.2, 4.2], [0.4, 1.9, 5.0], [2.6, 1.7, 4.6], [5.0, 1.5, 4.3], [5.8, 1.45, 4.0], [6.0, 1.45, 3.8]]),
      look: at(TX, [[0.3, 2.6, 0], [0.3, 2.45, 0], [0.2, 2.25, 0], [2.6, 1.9, 0.3], [5.3, 1.55, 0.8], [5.75, 1.6, 0.9], [5.8, 1.62, 0.9]]),
      focus: [2.2, 4.2, 5.0, 4.5, 3.6, 3.2, 3.0], K: [6, 6, 6, 6, 6, 6, 6], light: NOON, shadow: 16, fogD: [40, 170],
    },
  ];
  return { g: TW, update, shots };
}
