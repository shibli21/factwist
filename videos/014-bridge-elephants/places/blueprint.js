// 014, the blueprint cutaway (x = 900), shot 11: the model with its four cables, the sliced cable, LOAD, the gauge.
import * as THREE from 'three';
import { INK, rng, toon, toonMap, flat, tex, Batch, boxMesh, ironTex } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import {
  AX, CZ, HS, TAU, TM, TOP, WY, buildBridge, gaugeTex, labMat, lerp, people, pop, show, sign, smooth, wirePos,
  wiresTex, placeKit,
} from './common.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';

const { W, CUT: CUTS } = timing;

export function buildBlueprint() {
  const { g: BD, regChar, anims, update } = placeKit('blueprint');
  const { engineerSet } = people();
  const bridge = buildBridge(); // its own copy of the bridge model, to squeeze into the lit model
  const BX = 900, BZ = -0.5, DY = 4.2, RD = 1.2, PXW = RD / 512;
  const nums = [], model = new THREE.Group();
  const ring0 = new THREE.Mesh(new THREE.TorusGeometry(RD + 0.03, 0.045, 8, 64), flat(INK)), ring1 = new THREE.Mesh(new THREE.TorusGeometry(RD + 0.115, 0.05, 8, 64), flat(INK));
  const badWires = [], newWires = [];
  const tag5000 = sign(['5,000+ STEEL WIRES'], 2.9, 0.5, { bg: '#f5be32' }), tagBad = sign(['BAD WIRE'], 1.25, 0.36, { bg: '#e8392c', fg: '#fff6e6' }), tag150 = sign(['+150'], 1.0, 0.44, { bg: '#f5be32' });
  const tagSix = sign(['6x'], 0.86, 0.56, { bg: '#f5be32' });
  const load = new THREE.Group(), needle = new THREE.Group(), lens = new THREE.Group();
  {
    const B = new Batch();
    const navy = tex(512, 512, (c, w, h) => {
      const r = rng(31);
      c.fillStyle = '#1c3552'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? 'rgba(210,235,250,0.05)' : 'rgba(8,16,30,0.1)'; c.beginPath(); c.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, (r() - 0.5) * 0.6, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(170,215,240,0.2)'; c.lineWidth = 2;
      for (let x = 32; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      for (let y = 32; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    }, [10, 5]);
    B.box(toonMap(navy), 40, 16, 0.3, BX, 8, BZ - 0.15, { noEdge: true }); // the wall
    B.box(toon('#1b3350'), 60, 0.2, 40, BX, -0.1, 6, { noEdge: true }); // floor
    // shelf for the model, with a strip of river
    B.box('#2f4f78', 7.6, 0.16, 2.3, BX + 0.2, 6.78, 0.6, { hull: 0.02 });
    B.box(flat('#3aa6cf'), 3.6, 0.03, 2.0, BX, 6.875, 0.6, { noEdge: true });
    for (const dx of [-2.6, 3.0]) B.box('#345a86', 0.14, 0.9, 0.14, BX + dx, 6.3, 1.5, { rz: 0, noEdge: true });
    // the sliced cable: a short length of cable with the cut face toward us
    B.cyl('#6a7282', RD, RD, 0.5, BX, DY, BZ + 0.25, { rx: Math.PI / 2, seg: 48, hull: 0.03, noEdge: true });
    B.add(new THREE.CircleGeometry(RD, 64), new THREE.MeshBasicMaterial({ map: wiresTex(), transparent: true, alphaTest: 0.5 }), TM(BX, DY, BZ + 0.51));
    // the gauge
    B.cyl('#55606a', 0.6, 0.6, 0.12, BX + 1.85, 4.3, BZ + 0.2, { rx: Math.PI / 2, seg: 24, hull: 0.03 });
    B.add(new THREE.CircleGeometry(0.54, 28), new THREE.MeshBasicMaterial({ map: gaugeTex(), transparent: true, alphaTest: 0.5 }), TM(BX + 1.85, 4.3, BZ + 0.27));
    // the engineer's platform
    B.box('#2f4f78', 0.9, 0.1, 0.8, BX - 1.3, 0.95, 0.4, { hull: 0.02 });
    for (const [dx, dz] of [[-0.38, -0.3], [0.38, -0.3], [-0.38, 0.3], [0.38, 0.3]]) B.box('#345a86', 0.08, 0.95, 0.08, BX - 1.3 + dx, 0.47, 0.4 + dz, { noEdge: true });
    for (const dx of [-6.5, 6.5]) { B.box('#2f4f78', 1.4, 0.9, 1.0, BX + dx, 0.45, 1.2, { hull: 0.02 }); B.box('#345a86', 1.0, 0.7, 0.8, BX + dx * 0.97, 1.25, 1.15, { ry: 0.3, hull: 0.02 }); }
    BD.add(B.build({ cast: false }));
    // the model: the same bridge, squeezed short; its four cables light up gold
    const KX = 0.035, KY = 0.085;
    const ms = bridge.structure.clone(), mc = bridge.cables.clone(), mf = bridge.fat;
    for (const part of [ms, mc, mf]) part.scale.set(KX, KY, KY);
    mf.name = 'lit';
    model.add(ms, mc, mf);
    const ab = new Batch();
    for (const sx of [-1, 1]) ab.box('#b9a78c', 0.5, 1.0, 1.8, sx * (AX * KX + 0.2), -0.5, 0, { hull: 0.012 });
    model.add(ab.build({ cast: false }));
    model.position.set(BX, 6.9 - WY * KY, 0.6);
    BD.add(model);
    // 1 2 3 4 over the near tower, one above each cable
    const topY = 6.9 - WY * KY + (TOP + 2) * KY;
    CZ.forEach((z, i) => {
      const s = sign([String(i + 1)], 0.2, 0.24, { bg: '#f5be32', k: 0.4 });
      const zz = 0.6 + z * KY + (Math.abs(z) < 2 ? Math.sign(z) * 0.05 : 0);
      s.position.set(BX - HS * KX - 0.02, topY + 0.34 + (Math.abs(z) < 2 ? 0.3 : 0), zz);
      s.rotation.y = -Math.PI / 2;
      const ld = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.3 + (Math.abs(z) < 2 ? 0.3 : 0), 0.012), flat('#f5be32'));
      ld.position.set(BX - HS * KX - 0.02, topY + 0.07 + (Math.abs(z) < 2 ? 0.15 : 0), 0.6 + z * KY);
      BD.add(s, ld);
      nums.push(s, ld);
    });
    // wires that turn out to be bad, and the ring of new ones
    for (const [i, j] of [[-9, -11], [-8, -11], [-9, -10], [-7, -10], [-8, -9], [-10, -9], [-6, -11], [-7, -8]]) {
      const [px, py] = wirePos(i, j), m = new THREE.Group();
      const a = new THREE.Mesh(new THREE.CircleGeometry(15.5 * PXW, 14), flat(INK)), b = new THREE.Mesh(new THREE.CircleGeometry(12.5 * PXW, 14), flat('#a8473a'));
      b.position.z = 0.004;
      m.add(a, b);
      m.position.set(BX + px * PXW, DY + py * PXW, BZ + 0.52);
      BD.add(m);
      badWires.push(m);
    }
    const NW = 62;
    for (let i = 0; i < NW; i++) {
      const a = Math.PI / 2 - (i / NW) * TAU, m = new THREE.Group();
      const o = new THREE.Mesh(new THREE.CircleGeometry(0.042, 12), flat(INK)), f = new THREE.Mesh(new THREE.CircleGeometry(0.033, 12), flat('#ffd75a'));
      f.position.z = 0.004;
      m.add(o, f);
      m.position.set(BX + (RD + 0.055) * Math.cos(a), DY + (RD + 0.055) * Math.sin(a), BZ + 0.52);
      BD.add(m);
      newWires.push(m);
    }
    ring0.position.set(BX, DY, BZ + 0.52); ring1.position.set(BX, DY, BZ + 0.52);
    BD.add(ring0, ring1);
    tag5000.position.set(BX, 6.02, BZ + 0.6);
    tagBad.position.set(BX - 0.95, 5.42, BZ + 0.75);
    tag150.position.set(BX + 1.0, 5.42, BZ + 0.75);
    tagSix.position.set(BX + 1.85, 3.35, BZ + 0.45);
    BD.add(tag5000, tagBad, tag150, tagSix);
    // the LOAD: an iron weight on a hook under the cable
    const lb = new Batch();
    lb.box('#aab4c2', 0.05, 0.42, 0.05, 0, 0.6, 0, { noEdge: true });
    lb.add(new THREE.TorusGeometry(0.09, 0.025, 6, 14), toon('#aab4c2'), TM(0, 0.36, 0));
    lb.cyl(toonMap(ironTex('#55606e', 6)), 0.32, 0.5, 0.74, 0, -0.07, 0, { seg: 4, ry: Math.PI / 4, hull: 0.03 });
    lb.plane(labMat(['LOAD'], { w: 512, h: 220, bg: '#f6efe0' }), 0.5, 0.22, 0, -0.1, 0.34);
    load.add(lb.build({ cast: false }));
    load.position.set(BX, 2.3, BZ + 0.5);
    BD.add(load);
    const nd = boxMesh(flat(INK), 0.045, 0.44, 0.02, 0);
    nd.position.y = 0.19;
    needle.add(nd);
    needle.position.set(BX + 1.85, 4.3, BZ + 0.3);
    BD.add(needle);
    // the inspector's lens that catches the bad wire
    const lr = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 30), flat('#f5be32')), lh = boxMesh(flat('#f5be32'), 0.07, 0.4, 0.04, 0);
    lh.position.set(-0.33, -0.33, 0); lh.rotation.z = -0.78;
    lens.add(lr, lh);
    BD.add(lens);
  }
  const engineer = regChar(BD, makeCharacter(engineerSet), BX - 1.3, 1.0, 0.4, 0.1, (t) => {
    const pt = smooth((t - W.roebling + 0.2) / 0.4), six = smooth((t - W.six6 + 0.1) / 0.3);
    engineer.pose({ hip: 0.008 * Math.sin(t * 2.3), head: -0.1, lean: -0.03, armR: { x: lerp(0.3, 0.55, pt), y: lerp(0.9, 1.35 + 0.2 * six, pt), bend: -1 }, armL: { hang: -0.12 }, mouth: six > 0.5 ? 'grin' : 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
  }, (t) => t > W.designer - 0.6 && t < W.supplier - 0.4);
  const litCables = model.getObjectByName('lit');
  anims.push((t) => {
    if (t < CUTS[10] - 0.1 || t >= CUTS[11]) return;
    const lit = t >= W.four - 0.05;
    litCables.visible = lit;
    litCables.scale.set(0.035, 0.085 * (1 + 0.06 * Math.sin(t * 6)), 0.085);
    nums.forEach((n, i) => show(n, t, W.four + Math.floor(i / 2) * 0.12, 0.2));
    show(tag5000, t, W.n5000, 0.28);
    // load drops onto the hook and bounces; the needle swings to six
    const dt = t - W.designer - 0.1;
    load.visible = dt > 0;
    load.position.y = 2.3 + Math.max(0, 1.3 - 9 * dt * dt) + (dt > 0.38 ? 0.07 * Math.exp(-(dt - 0.38) * 5) * Math.sin((dt - 0.38) * 20) : 0);
    needle.rotation.z = lerp(1.9, -1.55, smooth((t - W.six6 + 0.5) / 0.5)) + 0.03 * Math.sin(t * 9) * (t > W.six6 ? Math.exp(-(t - W.six6) * 3) : 0);
    show(tagSix, t, W.six6, 0.25);
    badWires.forEach((m, i) => show(m, t, W.supplier + 0.45 + i * 0.09, 0.15));
    const lu = pop((t - W.caught + 0.05) / 0.25), off = smooth((t - W.son + 0.3) / 0.4);
    lens.visible = lu > 0.01 && off < 1;
    lens.position.set(BX - 0.2 + 0.02 * Math.sin(t * 5) - 0.9 * off, DY + 0.75 - 0.9 * off, BZ + 0.62);
    lens.scale.setScalar(lu * (1 - off));
    show(tagBad, t, W.bad, 0.25);
    newWires.forEach((m, i) => show(m, t, W.added + (i / newWires.length) * 0.75, 0.12));
    const done = t >= W.added + 0.8;
    ring0.visible = !done; ring1.visible = done;
    show(tag150, t, W.n150, 0.28);
  });

  const shots = [
    {
      name: 'place 8 (shot 11): the model end-on with its four cables, down to the sliced cable, back for the LOAD and the gauge, in on the wires',
      from: 46.80, to: 64.91,
      T: [46.80, 48.00, 49.60, 50.90, 52.60, 54.60, 56.90, 58.60, 60.40, 62.60, 64.91],
      pos: [[896.9, 9.0, 1.2], [896.0, 9.5, 1.9], [895.9, 9.8, 1.5], [900.1, 4.9, 5.0], [900.3, 4.5, 4.8], [900.3, 2.9, 4.9], [900.35, 2.95, 4.7], [900.2, 4.4, 4.6], [900.25, 4.5, 4.5], [900.35, 4.5, 4.6], [900.3, 4.4, 4.7]],
      look: [[899.5, 8.9, 0.6], [899.5, 8.9, 0.6], [899.5, 9.3, 0.6], [900.2, 4.4, -0.4], [900.3, 4.4, -0.4], [900.3, 2.9, -0.4], [900.3, 2.95, -0.4], [900.25, 4.4, -0.4], [900.25, 4.5, -0.4], [900.3, 4.5, -0.4], [900.3, 4.45, -0.4]],
      focus: [2.4, 2.8, 2.8, 5.0, 4.3, 5.2, 5.0, 4.9, 4.8, 4.9, 5.0], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 14, fogD: [40, 120],
    },
  ];
  return { g: BD, update, shots };
}
