// 010, Jagger's hotel room with the six lists pinned up (x = 200).
import * as THREE from 'three';
import { INK, toon, toonMap, flat, woodTex, Batch } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import {
  GOLD, HOT, HOTEL, label, listTex, people, pop, show, smooth, tagMesh, wallpaperTex, placeKit,
} from './common.js';
import timing from '../timing.json';

const { W } = timing;

export function buildHotel() {
  const { g: HR, regChar, anims, update } = placeKit('hotel');
  const { jagCalm } = people();
  const HX = 200, LIST_X = (i) => HX - 1.75 + i * 0.64;
  const ticks = [], rings = [];
  let tag6 = null;
  {
    const B = new Batch();
    const paper = toonMap(wallpaperTex('#2f6f6a', '#285f5b', 3)), wood = toonMap(woodTex('#6a4428', 4, 3)), floor = toonMap(woodTex('#a9794d', 8, 6, [5, 5]));
    B.box(floor, 12, 0.2, 10, HX, -0.1, 1.5, { noEdge: true });
    B.box(paper, 12, 5, 0.3, HX, 2.5, -2.2, { noEdge: true });
    const pn = toonMap(wallpaperTex('#2f6f6a', '#285f5b', 4)); pn.userData.noCast = true;
    B.box(pn, 0.3, 5, 10, HX - 5, 2.5, 1.5, { noEdge: true });
    B.box(pn, 0.3, 5, 10, HX + 5, 2.5, 1.5, { noEdge: true });
    const ceil = toon('#e9dcc0'); ceil.userData.noCast = true;
    B.box(ceil, 12, 0.3, 10, HX, 4.6, 1.5, { noEdge: true });
    B.box(wood, 11.6, 0.3, 0.1, HX, 0.15, -2.02, { noEdge: true });
    B.box(wood, 11.6, 0.1, 0.08, HX, 3.75, -2.03, { noEdge: true });
    // six lists pinned to the wall, numbered
    for (let i = 0; i < 6; i++) {
      const x = LIST_X(i);
      B.box(flat(INK), 0.56, 2.24, 0.02, x, 1.95, -2.03, { noEdge: true });
      B.plane(new THREE.MeshBasicMaterial({ map: listTex(40 + i, i === 5 ? HOT : null) }), 0.52, 2.2, x, 1.95, -2.015);
      B.sph('#d8312a', 0.035, x, 3.02, -1.99);
      B.box(flat(INK), 0.48, 0.34, 0.03, x, 3.32, -2.03, { noEdge: true });
      B.plane(label([String(i + 1)], { w: 300, h: 220, bg: GOLD }), 0.42, 0.29, x, 3.32, -2.01);
    }
    // side table with lamp, bed end, window with moon, travelling trunk
    B.box(wood, 0.8, 0.06, 0.6, HX + 3.0, 0.8, -1.5, { hull: 0.015 });
    for (const dx of [-0.32, 0.32]) for (const dz of [-0.22, 0.22]) B.cyl(wood, 0.03, 0.03, 0.78, HX + 3.0 + dx, 0.39, -1.5 + dz, { seg: 6 });
    B.cyl(GOLD, 0.1, 0.12, 0.04, HX + 3.0, 0.85, -1.5, { seg: 10, hull: 0.01 });
    B.cyl(GOLD, 0.02, 0.02, 0.4, HX + 3.0, 1.05, -1.5, { seg: 6 });
    B.cyl('#f3d9a0', 0.12, 0.24, 0.3, HX + 3.0, 1.38, -1.5, { seg: 12, hull: 0.012 });
    B.sph(flat('#fff0b8'), 0.09, HX + 3.0, 1.26, -1.5);
    B.box(flat('#1c2a48'), 1.3, 1.9, 0.06, HX - 3.6, 2.4, -2.02, { noEdge: true });
    B.sph(flat('#fff6d8'), 0.2, HX - 3.3, 2.9, -1.98, { sx: 1, sy: 1, sz: 0.1 });
    for (const dx of [-0.68, 0, 0.68]) B.box(wood, 0.08, 2.0, 0.1, HX - 3.6 + dx, 2.4, -1.99, { noEdge: true });
    for (const y of [1.42, 2.4, 3.38]) B.box(wood, 1.44, 0.08, 0.1, HX - 3.6, y, -1.99, { noEdge: true });
    B.box('#8a3c34', 0.5, 2.3, 0.08, HX - 4.5, 2.4, -1.96, { noEdge: true }); B.box('#8a3c34', 0.5, 2.3, 0.08, HX - 2.7, 2.4, -1.96, { noEdge: true });
    B.box(toonMap(woodTex('#a26a3c', 14, 1)), 1.1, 0.6, 0.6, HX - 3.4, 0.3, -1.3, { ry: 0.15, hull: 0.02 });
    B.box(toon('#8a3c34'), 5.0, 0.02, 3.0, HX, 0.012, 0.3, { noEdge: true });
    HR.add(B.build());
    const F = new Batch(); // foreground bed end, soft in the bokeh
    F.box(wood, 2.4, 1.0, 0.12, HX - 2.6, 0.5, 3.0, { hull: 0.02 });
    F.box('#e9dcc0', 2.2, 0.3, 1.4, HX - 2.6, 0.75, 3.8, { hull: 0.02 });
    for (const dx of [-1.2, 1.2]) F.sph(GOLD, 0.1, HX - 2.6 + dx, 1.08, 3.0, { hull: 0.012 });
    HR.add(F.build());
    for (let i = 0; i < 5; i++) { // green ticks on the five fair wheels
      const tk = new THREE.Group(), m = flat('#2f9a55');
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.02), m), b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.02), m);
      a.rotation.z = 0.75; a.position.set(-0.12, -0.08, 0); b.rotation.z = -0.6; b.position.set(0.06, 0.02, 0);
      tk.add(a, b);
      tk.position.set(LIST_X(i), 0.62, -1.98);
      HR.add(tk); ticks.push(tk);
    }
    for (const [row, col] of HOT.cells) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 6, 22), flat('#e8392c'));
      r.scale.set(1.25, 0.8, 1);
      r.position.set(LIST_X(5) + (col ? 0.114 : -0.114) + (0.52 * (72 - 128) / 256) * 0 + (col ? 0 : 0) - 0.0, 1.95 + 1.1 - ((44 + row * 58) / 1024) * 2.2, -1.99);
      HR.add(r); rings.push(r);
    }
    tag6 = tagMesh(HR, ['TABLE 6'], 0.9, 0.36, LIST_X(5), 0.6, -1.95, { bg: '#e8392c', fg: '#fff6e6' });
  }
  // list number x positions: texture columns at 72 and 184 of 256 px across a 0.52 m strip
  rings.forEach((r, i) => { const col = HOT.cells[i][1]; r.position.x = LIST_X(5) + ((col ? 184 : 72) / 256 - 0.5) * 0.52; });
  const jHotel = regChar(HR, makeCharacter(jagCalm), LIST_X(5) + 0.85, 0, -1.3, -0.2, (t) => {
    const found = smooth((t - W.sixth) / 0.4), bet = smooth((t - W.bet + 0.15) / 0.3);
    const scan = Math.sin(t * 2.2) * 0.12 * (1 - found);
    jHotel.pose({ hip: 0.008 * Math.sin(t * 2.3) + 0.03 * bet * Math.abs(Math.sin(t * 8)), lean: -0.05, head: -0.12 + 0.2 * bet,
      armL: bet > 0.5 ? { x: -0.35, y: 1.55, bend: -1 } : { x: -0.5, y: 1.35 + scan + 0.2 * found, bend: 1 }, armR: bet > 0.5 ? { x: 0.35, y: 1.5, bend: 1 } : { hang: 0.12 }, mouth: bet > 0.5 ? 'grin' : found > 0.5 ? 'o' : 'smile', blink: Math.abs((t % 3.0) - 1.3) < 0.07 });
  });
  anims.push((t) => {
    ticks.forEach((tk, i) => show(tk, t, W.five + i * 0.13, 0.2));
    rings.forEach((r, i) => { const u = pop((t - (W.few + i * 0.14)) / 0.2); r.visible = u > 0.01; r.scale.set(1.25 * u, 0.8 * u, 1); });
    show(tag6, t, W.sixth, 0.25);
  });

  const shots = [
    {
      name: 'place 4 (shot 5): pull out of Jagger, across the six pinned lists, in on list 6 as its numbers are ringed',
      from: 22.35, to: 29.30,
      T: [22.35, 23.90, 25.30, 26.80, 28.30, 29.30],
      pos: [[202.2, 1.5, 0.9], [200.3, 1.9, 2.9], [199.9, 2.0, 2.6], [201.3, 2.0, 1.0], [201.8, 1.75, 0.9], [202.1, 1.6, 0.7]],
      look: [[202.3, 1.4, -1.3], [199.9, 2.0, -2.0], [199.7, 2.0, -2.0], [201.4, 2.0, -2.0], [201.8, 1.7, -1.7], [202.25, 1.5, -1.3]],
      focus: [2.2, 4.9, 4.6, 3.0, 2.6, 2.0], K: [5, 5, 5, 5, 5, 5], light: HOTEL, shadow: 12, fogD: [30, 90],
    },
  ];
  return { g: HR, update, shots };
}
