// 008, the bounty office (x = 0): counter, jar of tails, 1 CENT PER TAIL (shots 1, 5-6, 10-11).
import * as THREE from 'three';
import { rng, toon, toonMap, flat, woodTex, hullMat, plasterTex, mudTex, Batch } from '@kit/kit.js';
import { makeCharacter, walkPose } from '@kit/char.js';
import {
  ROOM, V3, chartTex, clamp01, lerp, looseTail, makeRat, people, pop, scurry, smooth, tagMesh, tileTex, placeKit,
} from './common.js';
import timing from '../timing.json';

const { W } = timing;

export function buildOffice() {
  const { g: OF, regChar, anims, update } = placeKit('office');
  const { clerkSet, officialHappy, officialSmug, officialWide, townA, townB } = people();
  const JX = 0.95;
  {
    const B = new Batch();
    const wall = toonMap(plasterTex('#e6d2a2', 5)), wood = toonMap(woodTex('#7a5234', 4, 3)), woodL = toonMap(woodTex('#a9794d', 6, 2));
    B.box(toonMap(tileTex('#d9c9a8', '#b98a62', 6, [6, 5])), 11.2, 0.2, 9.5, 1.2, -0.1, 1.2, { noEdge: true });
    B.box(wall, 11.2, 4.2, 0.3, 1.2, 2.1, -1.65, { noEdge: true });
    B.box(wall, 0.3, 4.2, 9.5, -4.4, 2.1, 1.2, { noEdge: true });
    B.box(wall, 0.3, 4.2, 9.5, 6.8, 2.1, 1.2, { noEdge: true });
    B.box(toon('#f1e8d2'), 11.2, 0.2, 9.5, 1.2, 4.3, 1.2, { noEdge: true });
    B.box(wood, 11.0, 0.9, 0.08, 1.2, 0.45, -1.48, { noEdge: true }); // dado panel
    B.box(wood, 11.0, 0.1, 0.12, 1.2, 0.95, -1.46, { noEdge: true });
    for (const z of [-0.6, 2.0]) B.box(wood, 11.2, 0.24, 0.3, 1.2, 4.08, z, { noEdge: true });
    // shuttered windows
    for (const x of [-2.9, 4.9]) {
      B.box(flat('#bfe6f5'), 1.1, 1.7, 0.04, x, 2.2, -1.48, { noEdge: true });
      for (const s of [-1, 1]) {
        B.box('#3f8a6a', 0.56, 1.8, 0.07, x + s * 0.86, 2.2, -1.44, { ry: s * 0.25, hull: 0.012 });
        for (let i = 0; i < 7; i++) B.box('#2f6f55', 0.46, 0.03, 0.03, x + s * 0.86, 1.5 + i * 0.23, -1.39, { ry: s * 0.25, noEdge: true });
      }
      B.box(wood, 1.3, 0.1, 0.16, x, 1.3, -1.42, { hull: 0.012 });
    }
    // the counter
    B.box(woodL, 3.8, 0.1, 0.72, 0, 1.0, 0, { hull: 0.02 });
    B.box(wood, 3.6, 0.95, 0.5, 0, 0.475, 0, { hull: 0.02 });
    for (const x of [-1.2, 0, 1.2]) B.box(woodL, 0.9, 0.6, 0.03, x, 0.5, 0.26, { noEdge: true });
    // brass scale, ledger, ink, coin stack
    B.box('#3a2c24', 0.42, 0.05, 0.3, -0.25, 1.075, -0.08, { ry: 0.1, hull: 0.008, noEdge: true });
    B.box('#fbf6e6', 0.38, 0.02, 0.26, -0.25, 1.11, -0.08, { ry: 0.1, noEdge: true });
    B.cyl('#2b2a30', 0.04, 0.05, 0.07, -0.62, 1.085, -0.15, { seg: 8, hull: 0.008 });
    for (let i = 0; i < 6; i++) B.cyl('#e8b53a', 0.05, 0.05, 0.016, 0.42 + (i % 2) * 0.005, 1.058 + i * 0.016, -0.14, { seg: 10, noEdge: true });
    B.cyl('#e8b53a', 0.05, 0.05, 0.016, 0.53, 1.058, -0.1, { seg: 10, hull: 0.006, noEdge: true });
    // pendant lamps, filing shelves
    for (const x of [-0.6, 2.4]) { B.cyl('#2b2a30', 0.012, 0.012, 0.8, x, 3.7, 0.9, { seg: 5, noEdge: true }); B.cyl('#2f6f6a', 0.1, 0.38, 0.22, x, 3.25, 0.9, { seg: 14, hull: 0.012 }); B.sph(flat('#fff0b8'), 0.11, x, 3.16, 0.9); }
    B.box(wood, 1.5, 2.6, 0.45, -2.9, 1.3, -1.2, { hull: 0.02 });
    const r = rng(5);
    for (let s = 0; s < 4; s++) for (let i = 0; i < 6; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354', '#2f6f6a'][Math.floor(r() * 4)], 0.2, 0.42 + r() * 0.1, 0.3, -3.5 + i * 0.24, 0.45 + s * 0.62, -1.08, { noEdge: true });
    // notice-board stand (the notice itself is animated)
    for (const dx of [-0.6, 0.6]) B.box(wood, 0.08, 2.5, 0.08, 3.7 + dx, 1.25, 0.12, { hull: 0.012 });
    B.box(wood, 1.5, 1.7, 0.06, 3.7, 1.7, 0.16, { hull: 0.015 });
    OF.add(B.build());
  }
  // wall sign (comes down at the end)
  const wallSign = tagMesh(OF, ['1 CENT PER TAIL'], 2.3, 0.6, 0.2, 2.45, -1.42, '#f5be32');
  // chart with bars that grow
  const chartG = new THREE.Group();
  {
    const b = new Batch();
    b.box(toonMap(woodTex('#7a5234', 4, 1)), 1.26, 1.06, 0.05, 0, 0, -0.03, { hull: 0.012 });
    b.plane(new THREE.MeshBasicMaterial({ map: chartTex() }), 1.2, 1.0, 0, 0, 0);
    chartG.add(b.build({ cast: false }));
    chartG.position.set(2.05, 2.5, -1.44);
    OF.add(chartG);
  }
  const bars = [0.1, 0.16, 0.26, 0.4, 0.58].map((h, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1, 0.02), flat('#e8392c'));
    m.position.set(-0.36 + i * 0.19, -0.38, 0.015);
    chartG.add(m);
    return { m, h };
  });
  // the jar of tails
  const jar = new THREE.Group();
  const jarTails = new THREE.Group();
  {
    const b = new Batch();
    b.cyl('#b98a54', 0.185, 0.185, 0.04, 0, 0.46, 0, { seg: 16, hull: 0.01 });
    b.cyl('#a8dcec', 0.18, 0.18, 0.015, 0, 0.008, 0, { seg: 16, noEdge: true });
    jar.add(b.build());
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.44, 18, 1, true), new THREE.MeshBasicMaterial({ color: '#d6f0f8', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }));
    glass.position.y = 0.22;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.176, 0.44, 18, 1, true), hullMat);
    rim.position.y = 0.22;
    const r = rng(8);
    for (let i = 0; i < 26; i++) {
      const t = looseTail(jarTails, 0.75);
      t.position.set((r() - 0.5) * 0.2, 0.03 + (i / 26) * 0.36, (r() - 0.5) * 0.2);
      t.rotation.set(r() * 3, r() * 6.28, r() * 3);
    }
    jar.add(jarTails, rim, glass);
    jar.position.set(JX, 1.05, 0);
    OF.add(jar);
  }
  // the notice and its correction
  const notice = tagMesh(OF, ['REWARD', '1 CENT', 'PER RAT'], 1.3, 1.5, 3.7, 1.7, 0.21, '#fbf6e6');
  const tailOnly = tagMesh(OF, ['TAIL ONLY'], 1.2, 0.42, 3.7, 1.22, 0.27, '#e8392c', '#fff6e6');
  tailOnly.rotation.z = -0.07;
  // the smelly sack
  const sack = new THREE.Group();
  {
    const b = new Batch();
    b.sph(toonMap(mudTex('#9a7a4c', 3, [2, 2])), 0.36, 0, 0.3, 0, { sx: 1, sy: 0.9, sz: 0.9, ws: 12, hs: 9, hull: 0.02 });
    b.cyl('#7a5a34', 0.07, 0.13, 0.16, 0.04, 0.63, 0, { seg: 8, hull: 0.012 });
    sack.add(b.build());
    const tl = looseTail(sack, 1.0); tl.position.set(0.08, 0.7, 0.05); tl.rotation.z = -1.2;
    sack.position.set(1.85, 0, 1.0);
    OF.add(sack);
  }
  const stink = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 5, 12, 4.2), flat('#8fae4a'));
    OF.add(m);
    return m;
  });
  // coin and tail for the hook; rats along the counter; the last rat
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.018, 12), toon('#e8b53a'));
  coin.rotation.x = Math.PI / 2;
  OF.add(coin);
  const hookTail = looseTail(OF, 1.1);
  const counterRats = [0, 1, 2].map((i) => makeRat(OF, { col: i, s: 0.9 }));
  const lastRat = makeRat(OF, { tail: false, col: 1, s: 1.0 });

  const clerk = regChar(OF, makeCharacter(clerkSet), 0.3, 0, -0.75, 0, (t) => {
    const give = t < 5 ? smooth((t - W.paid) / 0.3) * (1 - smooth((t - W.coin - 0.4) / 0.4)) : 0;
    const reach = smooth((t - W.cancelled + 0.1) / 0.35) * (1 - smooth((t - W.cancelled - 0.8) / 0.4));
    const busy = t > 40 && t < 44 ? Math.sin(t * 9) * 0.04 : 0;
    clerk.pose({ hip: 0.006 * Math.sin(t * 2.2), head: reach > 0.3 ? 0.25 : -0.06,
      armL: reach > 0.05 ? { x: -0.25, y: lerp(1.0, 1.75, reach), bend: -1 } : { x: lerp(-0.25, -0.62, give), y: lerp(1.0, 1.25, give) + busy, bend: -1 },
      armR: reach > 0.05 ? { x: 0.2, y: lerp(1.0, 1.72, reach), bend: 1 } : { x: 0.3, y: 1.0 - busy, bend: 1 },
      mouth: 'smile', blink: Math.abs((t % 3.1) - 1.4) < 0.07 });
  });
  const custA = regChar(OF, makeCharacter(townA), -0.85, 0, 0.45, 0.25, (t) => {
    const give = t < 5 ? smooth((t - W.ratTail + 0.25) / 0.3) * (1 - smooth((t - W.ratTail - 0.5) / 0.4)) : (t > 40 && t < 44 ? 0.5 + 0.5 * Math.sin(t * 5) : 0);
    custA.g.visible = t < 5 || (t > 40.2 && t < 50);
    custA.pose({ hip: 0.006 * Math.sin(t * 2.4 + 1), head: 0.05,
      armR: { x: lerp(0.3, 0.6, give), y: lerp(1.0, 1.3, give), bend: 1 }, armL: { hang: -0.12 }, mouth: 'smile', blink: Math.abs((t % 2.7) - 1.1) < 0.07 });
  });
  const custB = regChar(OF, makeCharacter(townB), -1.4, 0, 0.62, 0.3, (t) => {
    custB.g.visible = t > 40.2 && t < 50;
    custB.pose({ hip: 0.01 * Math.abs(Math.sin(t * 3)), head: -0.05, armR: { x: 0.35, y: 1.15 + 0.03 * Math.sin(t * 4), bend: 1 }, armL: { hang: -0.12 }, mouth: 'smile', blink: Math.abs((t % 3.3) - 1.6) < 0.07 });
  });
  const custBTails = [0, 1, 2].map((i) => { const m = looseTail(custB.body, 1.0); m.position.set(0.36, 1.12, 0.03); m.rotation.z = -1.5 + i * 0.25; return m; });
  const flyTails = [0, 1, 2, 3, 4, 5].map(() => looseTail(OF, 1.0));
  // the official: smug with his notice, nose pinched at the sack, delighted at the counter
  const offPose = (c, t) => {
    const mv = smooth((t - W.poured + 0.1) / 0.9);
    c.g.position.set(lerp(2.6, 1.8, mv), 0, lerp(0.7, 0.8, mv));
    if (mv > 0 && mv < 1) { c.pose({ ...walkPose(t * 2.6), mouth: 'grin', blink: false }); return; }
    const present = smooth((t - W.anyone + 0.2) / 0.35) * (1 - smooth((t - W.messy + 0.5) / 0.3));
    const pinch = smooth((t - W.messy + 0.35) / 0.25) * (1 - smooth((t - W.handIn + 0.3) / 0.25));
    const slap = 1 - clamp01(Math.abs(t - W.tail + 0.25) / 0.3);
    const joy = smooth((t - W.delighted + 0.3) / 0.3);
    c.pose({ hip: 0.008 * Math.sin(t * 2.3) + 0.03 * joy * Math.abs(Math.sin(t * 8)), lean: -0.04 * present + 0.08 * pinch, head: 0.05 - 0.1 * pinch,
      armR: joy > 0.3 ? { x: 0.4, y: 1.7, bend: 1 } : slap > 0.1 || present > 0.3 ? { x: 0.6, y: 1.45 + 0.1 * slap, bend: 1 } : { hang: 0.14 },
      armL: joy > 0.3 ? { x: -0.4, y: 1.7, bend: -1 } : pinch > 0.3 ? { x: -0.06, y: 1.34, bend: -1 } : { hang: -0.14 },
      mouth: joy > 0.3 ? 'grin' : pinch > 0.3 ? 'o' : 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
  };
  const offSmug = regChar(OF, makeCharacter(officialSmug), 2.6, 0, 0.7, -0.15, (t) => offPose(offSmug, t));
  const offWide = regChar(OF, makeCharacter(officialWide), 2.6, 0, 0.7, -0.15, (t) => offPose(offWide, t));
  const offHappy = regChar(OF, makeCharacter(officialHappy), 2.6, 0, 0.7, -0.15, (t) => offPose(offHappy, t));
  anims.push((t) => {
    const mid = t > 31 && t < 44.5;
    const pinching = t > W.messy - 0.3 && t < W.handIn - 0.15, happy = t > W.poured - 0.1;
    offSmug.g.visible = mid && !pinching && !happy;
    offWide.g.visible = mid && pinching;
    offHappy.g.visible = mid && happy;
    sack.visible = mid;
    stink.forEach((m, i) => {
      m.visible = mid && t < W.poured;
      const u = ((t * 0.7 + i * 0.33) % 1);
      m.position.set(1.85 + Math.sin(t * 2 + i * 2) * 0.12, 0.8 + u * 0.7, 1.0);
      m.rotation.z = t * 2 + i;
      m.scale.setScalar(0.6 + u * 0.8);
    });
    // notice pops on "one cent", the correction slaps on "tail"
    let u = pop((t - W.oneCent + 0.4) / 0.3);
    notice.visible = mid && u > 0.01; notice.scale.setScalar(u);
    u = clamp01((t - W.tail + 0.3) / 0.16);
    tailOnly.visible = mid && u > 0;
    tailOnly.position.z = 0.27 + 0.5 * (1 - u) * (1 - u);
    tailOnly.scale.setScalar(1 + 0.3 * (1 - u));
    // hook: coin to the customer, tail to the jar
    u = clamp01((t - W.paid - 0.1) / 0.5);
    coin.visible = t < 5 && u > 0 && t < W.ratTail + 0.4;
    coin.position.lerpVectors(V3(-0.2, 1.3, -0.3), V3(-0.55, 1.28, 0.38), smooth(u));
    coin.position.y += 0.22 * Math.sin(Math.PI * u);
    coin.rotation.z = u * 9;
    u = clamp01((t - W.ratTail - 0.05) / 0.5);
    hookTail.visible = t < 5 && t > W.coin && u < 1;
    hookTail.position.lerpVectors(V3(-0.5, 1.3, 0.4), V3(JX, 1.55, 0), smooth(u));
    hookTail.position.y += 0.2 * Math.sin(Math.PI * u) - (u > 0.9 ? (u - 0.9) * 3 : 0);
    hookTail.rotation.z = -0.6 + u * 2;
    // jar level: half full in the hook, filling as tails pour in, full at the end
    const level = t < 5 ? 0.5 + 0.06 * smooth((t - W.ratTail - 0.5) / 0.2) : lerp(0.45, 1, smooth((t - W.poured + 0.2) / 1.8));
    jarTails.scale.set(1, level, 1);
    jar.scale.setScalar(1 + (t < 5 ? 0.06 * (1 - clamp01(Math.abs(t - W.ratTail - 0.55) / 0.15)) : 0));
    // tails flying from the queue into the jar
    flyTails.forEach((m, i) => {
      const k = clamp01((t - (W.poured - 0.15 + i * 0.3)) / 0.45);
      m.visible = k > 0 && k < 1;
      m.position.lerpVectors(V3(-0.5 - (i % 2) * 0.5, 1.3, 0.45), V3(JX, 1.55, 0), smooth(k));
      m.position.y += 0.35 * Math.sin(Math.PI * k);
      m.rotation.z = k * 5 + i;
    });
    custBTails.forEach((m) => { m.visible = true; });
    bars.forEach(({ m, h }, i) => { const k = smooth((t - W.poured - i * 0.28) / 0.3); m.visible = k > 0.01; m.scale.y = Math.max(0.001, h * k); m.position.y = -0.38 + h * k / 2; });
    // rats along the counter top on "more rats"
    counterRats.forEach((r, i) => {
      const x = 2.2 - (t - (W.moreRats - 0.55) - i * 0.28) * 3.4;
      r.g.visible = t < 5 && x < 2.0 && x > -2.0;
      scurry(r, t, x, 1.05, 0.2 + (i % 2) * 0.08, -1, i * 2);
    });
    // end: the sign comes down, a tailless rat hops up beside the jar
    u = smooth((t - W.cancelled) / 0.55);
    wallSign.position.y = 2.45 - 1.6 * u * u;
    wallSign.rotation.z = -0.5 * u;
    wallSign.visible = t < W.cancelled + 0.6;
    const hop = clamp01((t - W.payFor - 0.1) / 0.5);
    lastRat.g.visible = t > 60 && hop > 0;
    lastRat.g.position.set(lerp(1.95, 1.42, smooth(hop)), 1.05 + 0.3 * Math.sin(Math.PI * hop) - 0.4 * (1 - smooth(hop * 1.5)), 0.08);
    lastRat.g.rotation.y = Math.PI;
    lastRat.inner.rotation.z = hop >= 1 ? -0.28 + 0.03 * Math.sin(t * 9) : 0; // sits up and sniffs
    lastRat.inner.position.y = hop >= 1 ? 0.03 : 0;
  });

  const shots = [
    {
      name: 'place 1 (shot 1): the counter — coin for a tail, the jar, rats along the counter top',
      from: 0.00, to: 3.90,
      T: [0.00, 1.40, 2.70, 3.90],
      pos: [[-0.3, 1.55, 3.1], [0.2, 1.5, 2.8], [0.6, 1.45, 2.5], [0.75, 1.4, 2.3]],
      look: [[-0.2, 1.35, 0.0], [0.3, 1.3, 0.0], [0.6, 1.25, 0.0], [0.8, 1.22, 0.0]],
      focus: [3.0, 2.7, 2.4, 2.2], K: [5, 5, 5, 5], light: ROOM, shadow: 12, fogD: [30, 90],
    },
    {
      name: 'place 3 (shots 5-6): pull out of the official, his notice, the smelly sack, TAIL ONLY, then the queue, the filling jar and the chart',
      from: 31.30, to: 43.50,
      T: [31.30, 33.40, 35.40, 37.70, 39.80, 41.40, 43.50],
      pos: [[2.5, 1.5, 2.9], [2.9, 1.55, 3.5], [3.4, 1.6, 3.2], [2.6, 1.4, 3.4], [3.5, 1.6, 3.0], [0.3, 1.6, 4.4], [0.5, 1.55, 4.2]],
      look: [[2.6, 1.4, 0.7], [3.0, 1.5, 0.5], [3.7, 1.7, 0.2], [2.3, 1.1, 0.9], [3.7, 1.65, 0.2], [0.1, 1.4, 0.0], [0.4, 1.4, 0.0]],
      focus: [2.2, 3.0, 3.0, 2.6, 2.8, 4.4, 4.2], K: [5, 5, 5, 5, 5, 5, 5], light: ROOM, shadow: 12, fogD: [30, 90],
    },
    {
      name: 'place 7 (shots 10-11): the sign comes down; push in and rest on the jar and the tailless rat',
      from: 60.00, to: 64.30,
      T: [60.00, 61.30, 62.80, 64.30],
      pos: [[0.1, 1.9, 3.4], [0.3, 1.75, 3.0], [0.8, 1.45, 2.3], [0.9, 1.4, 2.0]],
      look: [[0.2, 2.2, -1.2], [0.3, 1.9, -1.0], [0.9, 1.2, 0.0], [0.95, 1.2, 0.0]],
      focus: [4.6, 4.0, 2.3, 2.0], K: [5, 5, 5, 5], light: ROOM, shadow: 12, fogD: [30, 90],
    },
  ];
  return { g: OF, update, shots };
}
