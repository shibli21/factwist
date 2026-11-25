// 010, the casino hall (x = 0): six roulette tables in two columns, the hook area at the front (z = 9).
import * as THREE from 'three';
import { INK, toon, toonMap, flat, woodTex, hullMat, plasterTex, Batch } from '@kit/kit.js';
import { makeCharacter, walkPose } from '@kit/char.js';
import {
  CASINO, GOLD, GOLDL, TAU, TM, V3, carpetTex, clamp01, feltTex, label, lerp, makeStacks, makeWheel, people, pop,
  setBall, smooth, placeKit,
} from './common.js';
import timing from '../timing.json';

const { W } = timing;

export function buildCasino() {
  const { g: CA, regChar, anims, update } = placeKit('casino');
  const { clerkA, clerkB, croupSet, jagCalm, jagHappy, jagSmug, jagWide, mgrHappy, mgrSmug, mgrWide, porterSet } = people();
  const TABLES = [0, 1, 2, 3, 4, 5].map((i) => ({ n: i + 1, x: i % 2 ? 2.3 : -2.3, z: [-6.5, -2.0, 2.5][Math.floor(i / 2)], side: i % 2 ? 1 : -1 }));
  for (const T of TABLES) T.wx = T.x - T.side * 0.65; // the wheel sits at the aisle end
  {
    const B = new Batch();
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(15, 25), toonMap(carpetTex()));
    carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0, 1.5); carpet.receiveShadow = true;
    CA.add(carpet);
    const wall = toonMap(plasterTex('#efdcb4', 5)), wood = toonMap(woodTex('#6a4428', 4, 3)), ceilM = toon('#f3e6c8');
    ceilM.userData.noCast = true;
    const wallN = toonMap(plasterTex('#efdcb4', 6)); wallN.userData.noCast = true;
    B.box(wall, 15, 7, 0.4, 0, 3.5, -11.2, { noEdge: true });
    B.box(wallN, 0.4, 7, 25, -7.4, 3.5, 1.5, { noEdge: true });
    B.box(wallN, 0.4, 7, 25, 7.4, 3.5, 1.5, { noEdge: true });
    B.box(ceilM, 15, 0.3, 25, 0, 6.6, 1.5, { noEdge: true });
    B.box(wood, 14.6, 0.9, 0.12, 0, 0.45, -10.95, { noEdge: true });
    for (const sx of [-1, 1]) B.box(wood, 0.12, 0.9, 24, sx * 7.15, 0.45, 1.5, { noEdge: true });
    // gilt pilasters and tall mirrors on the back and side walls
    for (const x of [-6, -3, 0, 3, 6]) { B.box(GOLD, 0.34, 5.6, 0.16, x, 3.7, -10.95, { hull: 0.02 }); B.box(GOLD, 0.6, 0.28, 0.24, x, 6.3, -10.9, { hull: 0.02 }); }
    for (const x of [-4.5, -1.5, 1.5, 4.5]) { B.box(GOLD, 1.9, 3.5, 0.08, x, 3.4, -10.96, { hull: 0.02 }); B.box(flat('#bfe4ee'), 1.66, 3.26, 0.1, x, 3.4, -10.94, { noEdge: true }); B.box(flat('#e9f7fa'), 0.3, 3.26, 0.11, x - 0.35, 3.4, -10.935, { rz: 0.0, noEdge: true }); }
    for (const sx of [-1, 1]) for (const z of [-7.5, -3, 1.5, 6, 10.5]) {
      B.box(GOLD, 0.16, 5.6, 0.34, sx * 7.15, 3.7, z, { hull: 0.02 });
      if (z < 10) { B.box(GOLD, 0.08, 3.5, 1.9, sx * 7.16, 3.4, z + 2.25, { hull: 0.02 }); B.box(flat('#bfe4ee'), 0.1, 3.26, 1.66, sx * 7.14, 3.4, z + 2.25, { noEdge: true }); }
    }
    // brass plate MONTE CARLO over the back wall and on a stand by the hook
    B.box(flat(INK), 5.3, 1.0, 0.08, 0, 5.75, -10.9, { noEdge: true });
    B.plane(label(['MONTE CARLO'], { w: 1200, h: 220, bg: GOLD }), 5.2, 0.9, 0, 5.75, -10.85);
    B.cyl(GOLD, 0.04, 0.04, 2.3, 3.3, 1.15, 7.4, { seg: 8, hull: 0.012 });
    B.cyl(GOLD, 0.26, 0.3, 0.06, 3.3, 0.03, 7.4, { seg: 12, hull: 0.012 });
    B.box(flat(INK), 2.1, 0.66, 0.06, 3.3, 2.45, 7.4, { noEdge: true });
    B.plane(label(['MONTE CARLO'], { w: 1000, h: 300, bg: GOLD }), 2.0, 0.58, 3.3, 2.45, 7.44);
    // chandeliers
    for (const [x, z] of [[-2.3, -6.5], [2.3, -6.5], [-2.3, -2], [2.3, -2], [-2.3, 2.5], [2.3, 2.5], [0, 7.4]]) {
      B.cyl('#8a7038', 0.02, 0.02, 1.5, x, 5.7, z, { seg: 5, noEdge: true });
      B.add(new THREE.TorusGeometry(0.62, 0.045, 6, 22), toon(GOLD), TM(x, 4.9, z, { rx: Math.PI / 2 }));
      B.add(new THREE.TorusGeometry(0.34, 0.035, 6, 18), toon(GOLD), TM(x, 4.55, z, { rx: Math.PI / 2 }));
      for (let i = 0; i < 8; i++) B.sph(flat('#fff0b8'), 0.09, x + 0.62 * Math.cos(i * TAU / 8), 5.03, z + 0.62 * Math.sin(i * TAU / 8));
      for (let i = 0; i < 5; i++) B.sph(flat('#fff6d8'), 0.07, x + 0.34 * Math.cos(i * TAU / 5), 4.66, z + 0.34 * Math.sin(i * TAU / 5));
      B.sph(GOLD, 0.1, x, 4.4, z, { hull: 0.012 });
    }
    // potted palms and velvet-rope posts for depth
    for (const [x, z] of [[-6.3, 9.5], [6.3, 4.5], [-6.3, -0.5], [6.3, -9]]) {
      B.cyl('#8a3c34', 0.32, 0.24, 0.6, x, 0.3, z, { seg: 12, hull: 0.02 });
      for (let i = 0; i < 7; i++) B.box(i % 2 ? '#3a8b45' : '#1d5434', 0.16, 1.5, 0.03, x + 0.28 * Math.cos(i * 0.9), 1.25, z + 0.28 * Math.sin(i * 0.9), { rz: 0.5 * Math.cos(i * 0.9), rx: -0.5 * Math.sin(i * 0.9), noEdge: true });
    }
    // tables
    const felt = toonMap(feltTex()), legW = toonMap(woodTex('#5a3a26', 9, 1));
    for (const T of TABLES) {
      B.box(legW, 2.5, 0.16, 1.3, T.x, 0.76, T.z, { hull: 0.02 });
      B.plane(felt, 2.36, 1.16, T.x, 0.842, T.z, { rx: -Math.PI / 2, ry: 0, rz: T.side > 0 ? 0 : Math.PI });
      for (const dx of [-1.05, 1.05]) for (const dz of [-0.5, 0.5]) B.cyl(legW, 0.07, 0.05, 0.7, T.x + dx, 0.35, T.z + dz, { seg: 8, hull: 0.012 });
      // table number on a brass post at the outer end
      const px = T.x + T.side * 1.45;
      B.cyl(GOLD, 0.03, 0.03, 2.0, px, 1.0, T.z - 0.5, { seg: 8, hull: 0.01 });
      B.box(flat(INK), 0.98, 0.42, 0.05, px, 2.15, T.z - 0.5, { noEdge: true });
      B.plane(label(['TABLE ' + T.n], { w: 700, h: 280, bg: GOLD }), 0.9, 0.36, px, 2.15, T.z - 0.47);
    }
    CA.add(B.build());
  }
  // wheels: one per table. wheels[5] (table 6) carries the scratch; it is swapped with table 5's overnight.
  const wheels = TABLES.map((T, i) => {
    const wh = makeWheel({ scratched: i === 5 });
    wh.g.position.set(T.wx, 0.845, T.z);
    CA.add(wh.g);
    return wh;
  });
  const scratchRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 6, 24), flat(GOLDL));
  scratchRing.rotation.x = Math.PI / 2;
  scratchRing.position.set(0.07, 0.14, 0.39);
  wheels[5].g.add(scratchRing);

  // clerks (one per table) with notebooks, croupiers at tables 5 and 6
  const notebook = () => {
    const n = new THREE.Group(), b = new Batch();
    b.box('#fbf6e6', 0.2, 0.26, 0.02, 0, 0, 0, { hull: 0.01 });
    b.box('#3d4a5a', 0.21, 0.035, 0.025, 0, 0.12, 0, { noEdge: true });
    n.add(b.build());
    n.position.set(-0.2, 0.93, 0.05); n.rotation.z = 0.1;
    return n;
  };
  TABLES.forEach((T, i) => {
    const c = regChar(CA, makeCharacter(i % 2 ? clerkA : clerkB), T.x + T.side * 0.55, 0, T.z - 0.98, 0, (t) => {
      const sc = Math.sin(t * 12 + i * 2) * 0.03;
      c.pose({ hip: 0.008 * Math.sin(t * 2.2 + i), head: -0.12 + 0.04 * Math.sin(t * 1.1 + i), armL: { x: -0.2, y: 0.95, bend: -1 }, armR: { x: -0.02 + sc, y: 0.98 + Math.abs(sc) * 0.5, bend: 1 }, mouth: 'smile', blink: Math.abs(((t + i) % 3.1) - 1.5) < 0.07 });
    });
    c.body.add(notebook());
  });
  for (const i of [4, 5]) {
    const T = TABLES[i];
    const c = regChar(CA, makeCharacter(croupSet), T.wx - T.side * 0.05, 0, T.z - 0.98, 0, (t) => {
      c.pose({ hip: 0.006 * Math.sin(t * 2 + i), head: 0.05 * Math.sin(t * 0.9 + i), armR: { x: 0.3, y: 0.98 + 0.03 * Math.sin(t * 3 + i), bend: 1 }, armL: { hang: -0.1 }, mouth: 'smile', blink: Math.abs(((t + i) % 2.7) - 1.1) < 0.07 });
    });
  }

  // hook: Jagger pays six clerks in a row
  const hookClerks = [0, 1, 2, 3, 4, 5].map((i) => {
    const c = regChar(CA, makeCharacter(i % 2 ? clerkB : clerkA), -0.75 + i * 0.74, 0, 9.25 - i * 0.42, -0.15, (t) => {
      const got = smooth((t - (0.25 + i * 0.5)) / 0.25);
      c.g.visible = t < 4.4;
      c.pose({ hip: 0.01 * Math.sin(t * 2.4 + i), head: -0.06 * got, armR: { x: lerp(0.2, 0.36, 1 - got), y: lerp(0.98, 1.08, 1 - got), bend: 1 }, armL: { x: -0.2, y: 0.95, bend: -1 }, mouth: got > 0.5 ? 'grin' : 'smile', blink: Math.abs(((t + i * 0.4) % 2.6) - 1.2) < 0.07 });
    });
    c.body.add(notebook());
    return c;
  });
  const coins = hookClerks.map((c, i) => {
    const m = new THREE.Group();
    m.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.014, 12), toon(GOLDL)), new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.02, 12), hullMat));
    m.rotation.x = Math.PI / 2;
    CA.add(m);
    return { m, at: 0.08 + i * 0.5, to: V3(-0.75 + i * 0.74 + 0.3, 1.02, 9.25 - i * 0.42 + 0.05) };
  });
  const JH = V3(-1.75, 0, 9.35);
  anims.push((t) => {
    for (const k of coins) {
      const u = clamp01((t - k.at) / 0.34);
      k.m.visible = t < 4.4 && u > 0 && u < 1;
      k.m.position.lerpVectors(V3(JH.x + 0.4, 1.15, JH.z + 0.05), k.to, u);
      k.m.position.y += 0.35 * Math.sin(Math.PI * u);
      k.m.rotation.z = t * 20;
    }
  });

  // Jagger in the casino: hook -> table 6 -> table 5 (the scratch)
  const J6 = V3(TABLES[5].x + 1.55, 0, 2.75), J5 = V3(-0.55, 0, 2.3);
  const jagAt = (t) => {
    if (t < 8) return { p: JH, walk: 0 };
    const u = smooth((t - W.losing - 0.25) / 1.6);
    const p = V3(lerp(J6.x, J5.x, u), 0, lerp(J6.z, J5.z, u) + 1.4 * Math.sin(Math.PI * u));
    return { p, walk: u > 0 && u < 1 ? 1 : 0, u };
  };
  const jagPose = (c, t) => {
    const { p, walk, u } = jagAt(t);
    c.g.position.copy(p);
    if (walk) { c.pose({ ...walkPose(t * 2.6), mouth: 'smile', blink: false }); return; }
    if (t < 8) { // paying out
      const k = (t - 0.08) / 0.5, f = k - Math.floor(k), toss = t < 3.1 ? Math.sin(Math.PI * clamp01(f * 2.2)) : 0;
      c.pose({ hip: 0.01 * Math.sin(t * 2.5), lean: 0.03, head: -0.05, armR: { x: 0.36 + 0.14 * toss, y: 1.05 + 0.12 * toss, bend: 1 }, armL: { hang: -0.12 }, mouth: 'smile', blink: Math.abs((t % 2.9) - 1.4) < 0.07 });
      return;
    }
    const win = (t > W.won - 0.2 && t < W.fought + 1.5) || t > W.wonAgain - 0.3;
    const cheer = win ? 0.04 * Math.abs(Math.sin(t * 7)) : 0;
    const peer = u >= 1 && t < W.wonAgain - 0.3;
    c.pose({ hip: cheer, lean: peer ? -0.14 : 0, head: peer ? -0.22 : 0.02 * Math.sin(t * 1.3),
      armR: win ? { x: 0.4, y: 1.5 + cheer * 3, bend: 1 } : { x: 0.3, y: 0.98, bend: 1 }, armL: peer ? { x: -0.45, y: 1.05, bend: -1 } : win ? { x: -0.4, y: 1.45, bend: -1 } : { x: -0.3, y: 0.98, bend: -1 },
      mouth: win ? 'grin' : (t > W.losing - 0.1 && !peer ? 'o' : 'smile'), blink: Math.abs((t % 3.1) - 1.4) < 0.07 });
  };
  const jC = regChar(CA, makeCharacter(jagCalm), JH.x, 0, JH.z, 0.1, (t) => jagPose(jC, t));
  const jH = regChar(CA, makeCharacter(jagHappy), JH.x, 0, JH.z, 0.1, (t) => jagPose(jH, t));
  const jW = regChar(CA, makeCharacter(jagWide), JH.x, 0, JH.z, 0.1, (t) => jagPose(jW, t));
  const jS = regChar(CA, makeCharacter(jagSmug), JH.x, 0, JH.z, 0.1, (t) => jagPose(jS, t));
  anims.push((t) => {
    const inCasino = t < 4.4 || t > 28.8;
    const happy = (t > W.won - 0.2 && t < W.fought + 0.6) || t > W.wonAgain - 0.3;
    const wide = t > W.losing - 0.15 && t < W.losing + 0.95;
    const smug = t > W.losing + 0.95 && t <= W.wonAgain - 0.3;
    jH.g.visible = inCasino && happy;
    jW.g.visible = inCasino && !happy && wide;
    jS.g.visible = inCasino && !happy && !wide && smug;
    jC.g.visible = inCasino && !happy && !wide && !smug;
  });
  // chips: his pile at table 6 grows, then shrinks; a new pile at table 5 grows on "won again"
  const pile6 = makeStacks(12, 5), pile5 = makeStacks(12, 6), bank6 = makeStacks(8, 7);
  pile6.g.position.set(TABLES[5].x + 0.75, 0.845, 2.82);
  pile5.g.position.set(-1.05, 0.845, 2.9);
  bank6.g.position.set(TABLES[5].wx + 0.45, 0.845, 2.25);
  CA.add(pile6.g, pile5.g, bank6.g);
  anims.push((t) => {
    const up = smooth((t - W.won) / 2.6), down = smooth((t - W.losing + 0.1) / 1.0);
    pile6.set(t < 28.8 ? 0 : 0.12 + 0.88 * up * (1 - down) - 0.1 * down);
    bank6.set(t < 28.8 ? 1 : 1 - 0.85 * up * (1 - down));
    pile5.set(smooth((t - W.wonAgain + 0.35) / 1.1));
  });
  // manager: smirks, sweats, smiles, and finally stares
  const MG = V3(0.45, 0, 1.55);
  const mgrPose = (c, t) => {
    const shrug = t > W.letBe - 0.2 && t < 22.3 ? 0.5 + 0.5 * Math.sin((t - W.letBe) * 3) : 0;
    const sweat = t > W.kept && t < W.fought + 0.4, order = t >= W.fought + 0.4 && t < W.moved + 1.4;
    c.pose({ hip: 0.008 * Math.sin(t * 2.1) + (sweat ? 0.02 * Math.sin(t * 17) : 0), lean: sweat ? 0.08 : 0, head: 0.05 * Math.sin(t * 1.2),
      armR: order ? { x: 0.5, y: 1.45, bend: 1 } : { x: 0.36, y: 0.95 + 0.25 * shrug, bend: 1 }, armL: sweat ? { x: -0.2, y: 1.5, bend: -1 } : { x: -0.36, y: 0.95 + 0.25 * shrug, bend: -1 },
      mouth: sweat || t > W.wonAgain - 0.3 ? 'o' : 'grin', blink: Math.abs((t % 2.8) - 1.2) < 0.07 });
  };
  const mS = regChar(CA, makeCharacter(mgrSmug), MG.x, 0, MG.z, 0, (t) => mgrPose(mS, t));
  const mW = regChar(CA, makeCharacter(mgrWide), MG.x, 0, MG.z, 0, (t) => mgrPose(mW, t));
  const mH = regChar(CA, makeCharacter(mgrHappy), MG.x, 0, MG.z, 0, (t) => mgrPose(mH, t));
  anims.push((t) => {
    const wide = (t > W.kept && t < W.fought + 0.4) || t > W.wonAgain - 0.3, happy = t > W.losing - 0.2 && t < W.wonAgain - 0.3;
    mW.g.visible = t > 8 && wide; mH.g.visible = t > 8 && !wide && happy; mS.g.visible = t > 8 && !wide && !happy;
  });
  // porters swap the wheels of tables 5 and 6 on "moved"
  const SW0 = W.moved - 0.35, SW1 = W.tables + 0.35;
  const porters = [0, 1].map((k) => {
    const dir = k ? 1 : -1, z = k ? 4.25 : 3.55; // k = 0 carries the scratched wheel from table 6 to table 5
    const x0 = -dir * TABLES[5].wx, x1 = dir * TABLES[5].wx;
    const c = regChar(CA, makeCharacter(porterSet), 0, 0, z, 0, (t) => {
      const a = smooth((t - (SW0 - 0.9)) / 0.9), b = clamp01((t - SW0) / (SW1 - SW0)), d = smooth((t - SW1) / 0.9);
      const x = lerp(-dir * 6.3, x0, a) + (x1 - x0) * smooth(b) + (dir * 6.3 - x1) * d;
      c.g.position.x = x;
      c.g.visible = t > SW0 - 0.9 && t < SW1 + 0.9;
      const carrying = b > 0 && b < 1;
      c.pose({ ...walkPose(t * 2.5 + k * 0.5), ...(carrying ? { armR: { x: 0.28, y: 1.25, bend: 1 }, armL: { x: -0.28, y: 1.25, bend: -1 } } : {}), mouth: 'smile', blink: false });
    });
    return { c, k, z, x0, x1 };
  });
  anims.push((t) => {
    const b = clamp01((t - SW0) / (SW1 - SW0)), lift = Math.sin(Math.PI * clamp01(b * 6)) > 0 && b < 1 / 6 ? smooth(b * 6) : b > 5 / 6 ? smooth((1 - b) * 6) : 1;
    const A = wheels[5], Bw = wheels[4];
    const swapped = t >= SW1, moving = b > 0 && b < 1;
    for (const [wh, P, home, away] of [[A, porters[0], TABLES[5], TABLES[4]], [Bw, porters[1], TABLES[4], TABLES[5]]]) {
      if (moving) wh.g.position.set(P.c.g.position.x, 0.845 + 0.45 * lift, lerp(home.z, P.z - 0.25, lift));
      else { const T = swapped ? away : home; wh.g.position.set(T.wx, 0.845, T.z); }
    }
    // rotors turn, balls circle; on the biased wheel the ball keeps settling on the same side
    wheels.forEach((wh, i) => {
      const spinning = !(moving && i >= 4);
      wh.rotor.rotation.y = spinning ? -t * (1.6 + 0.2 * i) : 0;
      const cyc = (t * 0.45 + i * 0.37) % 1, fast = Math.min(1, cyc / 0.65);
      const settle = i === 5 ? 2.2 + 0.25 * Math.sin(Math.floor(t * 0.45 + i * 0.37) * 5) : (Math.floor(t * 0.45 + i * 0.37) * 2.4 + i) % TAU;
      const ang = settle + (1 - fast) * (1 - fast) * 22;
      setBall(wh, ang, lerp(0.385, 0.285, smooth((fast - 0.6) / 0.4)), lerp(0.15, 0.135, smooth((fast - 0.6) / 0.4)));
    });
    const u = pop((t - W.scratch + 0.1) / 0.3) * (1 - smooth((t - W.wonAgain - 0.2) / 0.4));
    scratchRing.visible = u > 0.01; scratchRing.scale.setScalar(u * (1 + 0.1 * Math.sin(t * 8)));
  });

  const shots = [
    {
      name: 'place 1 (shot 1): along the row as Jagger tosses a coin to each of six clerks, ending on MONTE CARLO',
      from: 0.00, to: 4.08,
      T: [0.00, 1.40, 2.80, 4.08],
      pos: [[-2.0, 1.5, 11.8], [-0.4, 1.5, 12.2], [1.4, 1.6, 11.6], [2.6, 1.8, 10.8]],
      look: [[-1.4, 1.2, 9.3], [0.0, 1.2, 8.9], [1.4, 1.25, 8.2], [2.7, 1.8, 7.4]],
      focus: [2.6, 3.3, 3.4, 3.4], K: [6, 6, 6, 6], light: CASINO, shadow: 16, fogD: [30, 90],
    },
    {
      name: 'place 3 (shots 3-4): down over the six tables to the clerk at table 6, across to the smirking manager',
      from: 11.94, to: 22.35,
      T: [11.94, 13.70, 15.20, 17.20, 18.60, 20.40, 22.35],
      pos: [[0.0, 5.0, 11.2], [0.0, 4.2, 9.6], [1.6, 2.2, 5.8], [1.9, 1.65, 4.6], [0.9, 1.65, 4.6], [0.5, 1.6, 4.3], [0.5, 1.55, 3.9]],
      look: [[0.0, 0.8, -3.0], [0.0, 0.9, -2.5], [2.7, 1.2, 1.6], [2.85, 1.25, 1.5], [0.9, 1.35, 1.5], [0.5, 1.4, 1.5], [0.45, 1.4, 1.55]],
      focus: [14.0, 12.0, 4.4, 3.2, 3.1, 2.8, 2.4], K: [7, 7, 6, 6, 6, 6, 6], light: CASINO, shadow: 18, fogD: [30, 90],
    },
    {
      name: 'place 5 (shots 6-8): Jagger wins at table 6, the manager sweats, porters swap the wheels, he loses, crosses to the scratch, wins again',
      from: 29.30, to: 42.55,
      T: [29.30, 31.00, 32.60, 33.90, 35.40, 36.60, 37.90, 39.00, 39.90, 41.00, 42.55],
      pos: [[3.4, 1.9, 5.6], [3.2, 1.8, 5.0], [2.4, 1.7, 5.0], [1.2, 1.6, 4.6], [0.0, 2.7, 8.0], [0.0, 2.6, 7.6], [3.0, 1.8, 5.4], [0.6, 1.9, 5.2], [-1.45, 1.85, 3.55], [-1.5, 1.8, 3.7], [-0.9, 1.8, 5.0]],
      look: [[3.3, 1.1, 2.7], [3.4, 1.15, 2.7], [2.2, 1.2, 2.2], [0.6, 1.4, 1.6], [0.0, 1.2, 2.8], [0.0, 1.2, 2.8], [3.4, 1.15, 2.7], [0.5, 1.2, 2.6], [-1.62, 0.95, 2.6], [-1.6, 0.95, 2.5], [-0.9, 1.15, 2.4]],
      focus: [3.0, 2.4, 2.9, 3.1, 5.4, 5.0, 2.8, 2.7, 1.3, 1.5, 2.7], K: [6, 6, 6, 6, 7, 7, 6, 6, 5, 5, 6], light: CASINO, shadow: 16, fogD: [30, 90],
    },
  ];
  return { g: CA, update, shots };
}
