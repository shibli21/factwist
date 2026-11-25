// 014, the bridge over the river (x = -150..150; deck top y = 0, water y = -12; Manhattan is -x, Brooklyn +x).
// One model serves the night crossing (shots 1, 9, 10), the 1883 day (shots 2 to 6: river bank, gate, the stairs at
// x = -111..-106) and today (shot 12). Era dressing is switched by time.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, woodTex, mudTex, Batch, building, lampPost, canopyTree,
  foregroundCanopy, stoneTex, waterTex,
} from '@kit/kit.js';
import { makeCharacter, walkPose } from '@kit/char.js';
import {
  AX, CZ, END, HS, LANE, MOOD, NS, PROM_LAMPS, RAIL_LAMPS, RISE, RUN, TAU, TM, TOP, TT, V3, WY, XB, _Y, arrowTex,
  boat, buildBridge, camelProto, carProto, clamp01, elephantPosterTex, elephantProto, glassTex, glowTex, labMat,
  lerp, makeAnimal, people, show, sign, smooth, stairY, placeKit,
} from './common.js';
import timing from '../timing.json';

const { W, CUT: CUTS } = timing;

export function buildBridgePlace() {
  const isNight = (t) => t < CUTS[1] || (t >= CUTS[8] && t < CUTS[10]);
  const isDay83 = (t) => t >= CUTS[1] && t < CUTS[6];
  const isToday = (t) => t >= CUTS[11];
  const { g: BR, place, regChar, anims, update } = placeKit('bridge', (t, camPos) => {
    NIGHT.visible = isNight(t);
    DAY83.visible = isDay83(t);
    TODAY.visible = isToday(t);
    skyNight.position.set(camPos.x, 0, camPos.z);
  });
  const { CROWD, barnumHappy, barnumSmug, doubtSet, screamCalm, screamWide, womanCalm, womanWide } = people();
  const NIGHT = place('night', BR), DAY83 = place('day83', BR), TODAY = place('today', BR);
  const bridge = buildBridge();
  BR.add(bridge.structure, bridge.cables);
  {
    const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 700), toonMap(waterTex('#3aa6cf', 2, [36, 28])));
    water.rotation.x = -Math.PI / 2; water.position.y = WY; water.receiveShadow = true;
    BR.add(water);
    const B = new Batch();
    const paving = toonMap(stoneTex('#cdbfa6', 6, [6, 5])), stoneA = toonMap(stoneTex('#c3ac8e', 5, [4, 3]));
    const land = toonMap(mudTex('#a9b784', 3, [30, 60]));
    B.box(land, 260, 2, 700, -208, -11, 0, { noEdge: true }); // Manhattan bank
    B.box(land, 260, 2, 700, 208, -11, 0, { noEdge: true }); // Brooklyn bank
    B.box(stoneA, 20, 12, 20, -96, -6, 0, { hull: 0.05 }); // Manhattan approach (top y = 0)
    B.box(stoneA, 26, 12, 20, 99, -6, 0, { hull: 0.05 }); // Brooklyn approach
    B.box(paving, 44, 7, 32, -128, -6.5, 0, { hull: 0.05 }); // plaza at the foot of the stairs (top y = -3)
    for (const sx of [-1, 1]) for (const z of CZ) B.box('#4a5160', 1.4, 1.1, 1.2, sx * (AX + 0.2), 0.55, z, { hull: 0.04 }); // cable anchors
    // the gate at the Manhattan end of the promenade
    for (const z of [-2.7, 2.7]) {
      B.box(stoneA, 1.0, 4.0, 1.0, -96, 2.0, z, { hull: 0.04 });
      B.box(stoneA, 1.3, 0.3, 1.3, -96, 4.15, z, { hull: 0.03 });
      B.box(flat('#ffe9a8'), 0.36, 0.5, 0.36, -96, 4.6, z, { hull: 0.03 });
    }
    const arch = new THREE.TorusGeometry(2.7, 0.09, 6, 22, Math.PI);
    B.add(arch, toon('#4a5160'), TM(-96, 4.0, 0, { ry: Math.PI / 2 }));
    // the stairs: twelve wooden steps from the plaza (y = -3) up to the approach (y = 0)
    const stepW = toonMap(woodTex('#a57c52', 11, 3)), rail = toonMap(woodTex('#7a5636', 12, 1));
    for (let i = 0; i < NS; i++) B.box(stepW, RUN, RISE * (i + 1), 3.3, XB + RUN * (i + 0.5), -3 + RISE * (i + 1) / 2, 0, { hull: 0.012 });
    const sl = Math.atan2(NS * RISE, NS * RUN), len = Math.hypot(NS * RISE, NS * RUN);
    for (const z of [-1.72, 1.72]) {
      B.box(rail, len + 0.4, 0.5, 0.14, XB + NS * RUN / 2, -1.5 + 0.2, z, { rz: sl, hull: 0.02 });
      B.box(rail, len + 0.2, 0.1, 0.12, XB + NS * RUN / 2 - 0.1, -1.5 + 1.25, z, { rz: sl, hull: 0.02 });
      for (let i = 0; i <= NS; i += 2) B.box(rail, 0.09, 1.0, 0.09, XB + RUN * i, -3 + RISE * i + 0.72, z, { noEdge: true });
    }
    // lamps: along the promenade and the outer rails
    for (const x of PROM_LAMPS) lampPost(B, x, 1.0, 0, 4.6);
    for (const x of RAIL_LAMPS) for (const z of [-7.3, 7.3]) lampPost(B, x, 0, z, 3.6);
    for (const x of [-100, 100]) for (const z of [-8.5, 8.5]) lampPost(B, x, 0, z, 3.6);
    for (const [x, z] of [[-112.5, -4.5], [-112.5, 4.5], [-124, -9], [-124, 9]]) lampPost(B, x, -3, z, 3.4);
    // toy boats on the river
    boat(B, -18, 48, 1.5, '#f6efe0', 0.3); boat(B, 14, 70, 1.2, '#f0c9a0', -0.4); boat(B, 26, 34, 1.0, '#f6efe0', 0.9);
    boat(B, -8, -40, 1.4, '#f6efe0', 2.6); boat(B, 30, -70, 1.6, '#e9d9b8', 0.2); boat(B, -30, 90, 1.3, '#f6efe0', -0.2);
    // trees on the Manhattan bank (shot 2 looks out from under them)
    for (const [x, z, s, h] of [[-96.2, 63.5, 21, 6.4], [-92, 76, 22, 5.6], [-112, 50, 23, 6.0], [-118, 72, 24, 6.6], [-94, -52, 25, 6.2], [-108, -66, 26, 5.8], [96, 48, 27, 6.4], [104, -44, 28, 6.0], [118, 66, 29, 6.4]]) {
      canopyTree(BR, B, x, -10, z, { h, seed: s, leanX: ((s % 3) - 1) * 0.5, canopyScale: 4.2 });
    }
    BR.add(B.build());
    foregroundCanopy(BR, -96.5, -2.6, 57.7, { scale: 6, seed: 41, ry: -0.99 });
    // brick city on both banks
    const blds = [
      [-120, -3, -23, 8, 0.0, 1], [-133, -3, -24, 6, 0.0, 2], [-121, -3, 23, 7, Math.PI, 3], [-134, -3, 24, 9, Math.PI, 4], [-146, -10, -44, 9, 0.6, 5], [-150, -10, 40, 8, 2.4, 6],
      [-160, -10, 0, 10, Math.PI / 2, 11], [128, -10, -26, 6, -0.4, 7], [130, -10, 26, 7, 3.4, 8], [150, -10, -4, 8, -Math.PI / 2, 9], [142, -10, 52, 6, 3.0, 10],
    ];
    for (const [x, y, z, floors, ry, seed] of blds) {
      const b = building({ W: 10 + (seed % 3) * 2, D: 9, floors, seed, litRatio: 0.45, brick: ['#a9573f', '#b8694a', '#96503f'][seed % 3] });
      b.position.set(x, y, z); b.rotation.y = ry;
      BR.add(b);
    }
  }

  // ---- 1883 dressing: banner, flags, the tape measure, bunting, the MAY 30 board --------
  const banner = new THREE.Group(), tapeTag = sign(['1,595 FEET'], 34, 8.6, { k: 8, bg: '#f5d23a' }), may30 = new THREE.Group();
  {
    const B = new Batch();
    for (const sx of [-1, 1]) for (const z of [-8.6, 8.6]) { // flags on the towers
      B.cyl('#e9e2d0', 0.08, 0.1, 5, sx * HS, TOP + 3.8, z, { seg: 6, noEdge: true });
      B.box('#e8392c', 2.6, 1.5, 0.06, sx * HS + 1.4, TOP + 5.4, z, { hull: 0.03, noEdge: true });
    }
    // yellow tape measure along the main span, tower to tower
    const tapeT = tex(1024, 64, (c, w, h) => {
      c.fillStyle = '#f5d23a'; c.fillRect(0, 0, w, h);
      c.fillStyle = INK;
      for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 5, x % 128 ? h * 0.4 : h * 0.75);
    }, [6, 1]);
    B.box(new THREE.MeshBasicMaterial({ map: tapeT }), 2 * HS - TT, 1.1, 0.12, 0, -1.25, 7.42, { hull: 0.03, noEdge: true });
    for (const sx of [-1, 1]) B.box('#e8392c', 0.5, 1.9, 0.5, sx * (HS - TT / 2 - 0.2), -1.25, 7.5, { hull: 0.04 });
    // bunting on the stair rails and across the gate
    const bunt = ['#e8392c', '#f6efe0', '#3f6fb4'].map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    const sl = Math.atan2(NS * RISE, NS * RUN);
    for (const z of [-1.8, 1.8]) for (let i = 0; i < 16; i++) {
      const x = XB - 0.2 + i * 0.36;
      B.add(new THREE.CircleGeometry(0.17, 3), bunt[i % 3], TM(x, -3 + (x - XB) * Math.tan(sl) + 0.98, z, { ry: -Math.PI / 2, rz: -Math.PI / 2 }));
    }
    for (let i = 0; i < 13; i++) {
      const z = -2.4 + i * 0.4;
      B.add(new THREE.CircleGeometry(0.2, 3), bunt[i % 3], TM(-96.02, 3.55 - 0.5 * Math.cos((z / 2.4) * Math.PI / 2), z, { ry: -Math.PI / 2, rz: -Math.PI / 2 }));
    }
    DAY83.add(B.build());
    // OPENED MAY 1883: unrolls down the Manhattan tower's river... its west face, above the arches
    const bn = sign(['OPENED', 'MAY 1883'], 14, 4.6, { k: 3, bg: '#f6efe0', fg: '#b3262e' });
    bn.position.y = 2.75;
    banner.add(bn);
    const bp = new Batch();
    for (const dx of [-6.2, 6.2]) bp.box('#7a5636', 0.3, 5.6, 0.3, dx, 2.8, -0.25, { noEdge: true });
    banner.add(bp.build({ cast: false }));
    banner.position.set(-HS, TOP + 1.3, 0);
    banner.rotation.y = -0.69;
    DAY83.add(banner);
    tapeTag.position.set(0, -6.6, 9.5);
    tapeTag.rotation.y = -1.08;
    DAY83.add(tapeTag);
    // MAY 30 calendar board on the wall beside the stairs
    const mb = new Batch();
    for (const z of [2.75, 5.45]) mb.box(toonMap(woodTex('#7a5636', 12, 1)), 0.14, 3.0, 0.14, -105.7, 1.5, z, { hull: 0.02 });
    may30.add(mb.build());
    const s30 = sign(['MAY', '30'], 2.7, 2.0, { bg: '#fbf6e6', fg: '#b3262e', k: 1.4 });
    s30.position.set(-105.8, 2.0, 4.1);
    s30.rotation.y = -Math.PI / 2;
    may30.add(s30);
    DAY83.add(may30);
  }
  anims.push((t) => {
    banner.scale.set(1, Math.max(0.02, smooth((t - W.may + 0.25) / 0.35)), 1);
    show(tapeTag, t, W.longest, 0.3);
    may30.visible = t >= CUTS[3] - 0.05;
  });
  // two watchers on the bank (shot 2)
  for (const [x, z, k] of [[-98.05, 59.86, 2], [-97.65, 56.84, 5]]) {
    const c = regChar(DAY83, makeCharacter(CROWD[k]), x, -10, z, -0.99, (t) => {
      c.pose({ hip: 0.01 * Math.sin(t * 2.2 + k), head: -0.12 * (k === 2 ? 1 : -1), armR: k === 2 ? { x: 0.42, y: 1.5 + 0.03 * Math.sin(t * 4), bend: 1 } : { hang: 0.12 }, armL: { hang: -0.1 }, mouth: 'o', blink: Math.abs((t % 2.9) - 1.4) < 0.07 });
    }, (t) => t < CUTS[2]);
  }

  // ---- shot 3: the group at the gate -------------------------------------------------
  {
    const spots = [[-100.9, 1.9, 0], [-100.1, 0.5, 1], [-99.3, 1.6, 3], [-98.9, -0.3, 5], [-99.9, -1.0, 6]];
    spots.forEach(([x, z, k], i) => {
      const doubter = i === 0;
      const c = regChar(DAY83, makeCharacter(doubter ? doubtSet : CROWD[k]), x, 0, z, -0.95, (t) => {
        if (doubter) {
          const back = smooth((t - W.trust + 0.45) / 0.5);
          c.g.position.x = x - 0.45 * back;
          c.pose({ hip: 0.012 * Math.sin(t * 2.4), lean: 0.06 * back, head: 0.2 * Math.sin(t * 9) * (t > W.trust - 0.5 ? 1 : 0.15),
            armR: { x: 0.42, y: lerp(0.9, 1.25, back), bend: 1 }, armL: { x: -0.42, y: lerp(0.9, 1.25, back), bend: -1 }, mouth: 'o', blink: false });
        } else {
          c.pose({ hip: 0.01 * Math.sin(t * 2.2 + i), lean: -0.05, head: -0.22 + 0.04 * Math.sin(t * 1.6 + i),
            armR: i === 1 ? { x: 0.4, y: 1.62 + 0.03 * Math.sin(t * 4), bend: 1 } : { hang: 0.12 }, armL: { hang: -0.12 }, mouth: i % 2 ? 'o' : 'smile', blink: Math.abs(((t + i) % 2.7) - 1.3) < 0.07 });
        }
      }, (t) => t >= CUTS[2] - 0.1 && t < CUTS[3]);
    });
  }

  // ---- shots 4 to 6: the crowd on the stairs -----------------------------------------
  const stairs = [];
  {
    const r = rng(77);
    const add = (set, x, z, o = {}) => {
      const m = { x0: x, z, seed: r() * 10, dir: z < 0 ? -1 : 1, ...o };
      m.c = regChar(DAY83, makeCharacter(set), x, stairY(x), z, -Math.PI / 2, null, (t) => t >= CUTS[3] - 0.1);
      stairs.push(m);
      return m;
    };
    let n = 0;
    const row = (x, zs) => zs.forEach((z) => add(CROWD[[0, 1, 3, 4, 5, 7, 8, 9][(n++ * 3 + 1) % 8]], x + (r() - 0.5) * 0.12, z + (r() - 0.5) * 0.1));
    row(XB - 0.9, [-1.5, -0.6]);
    row(XB + RUN * 1.5, [-1.25, -0.5]);
    row(XB + RUN * 3.5, [-1.2, -0.45, 1.3]);
    row(XB + RUN * 5.5, [-1.25, -0.5, 1.2]);
    row(XB + RUN * 7.5, [-1.2, -0.4, 1.3]);
    row(XB + RUN * 9.5, [-1.25, -0.45, 0.4, 1.2]);
    row(XB + RUN * 11.5, [-1.2, -0.4, 0.45, 1.25]);
    row(-105.3, [-1.3, -0.3, 0.7, 1.6]);
    row(-104.4, [-0.8, 0.3, 1.2]);
    const woman = add(womanCalm, XB + RUN * 5.5, 0.3, { role: 'woman' }), womanW = add(womanWide, XB + RUN * 5.5, 0.3, { role: 'woman', wide: true });
    const scr = add(screamCalm, XB + RUN * 8.5, 0.5, { role: 'scream' }), scrW = add(screamWide, XB + RUN * 8.5, 0.5, { role: 'scream', wide: true });
    anims.push((t) => {
      if (t < CUTS[3] - 0.1 || t >= CUTS[6]) return;
      const walkT = Math.min(t, W.fell) - 11.0, moving = t < W.fell;
      const press = smooth((t - W.crush + 0.25) / 1.7);
      woman.c.g.visible = t < W.fell - 0.05 || t >= CUTS[5]; womanW.c.g.visible = !woman.c.g.visible;
      scr.c.g.visible = t < W.screamed - 0.1; scrW.c.g.visible = !scr.c.g.visible;
      for (const m of stairs) {
        const c = m.c;
        let x = m.x0;
        if (!m.role) x += m.dir * 0.2 * walkT * (0.5 + 0.1 * m.seed);
        x = Math.max(XB - 1.6, Math.min(-104.0, x));
        const top = (x - (XB - 1.2)) / 7.4; // 0 at the foot, 1 at the head of the stairs
        x = lerp(x, XB - 1.3 + (x - (XB - 1.3)) * 0.58, press) + 0.05 * press * Math.sin(t * 9 + m.seed * 3);
        c.g.position.set(x, stairY(x), m.z * (1 - 0.06 * press));
        const alarm = smooth((t - W.screamed - 0.1 - (1 - clamp01(top)) * 0.7) / 0.25);
        const blink = Math.abs(((t + m.seed) % 2.8) - 1.3) < 0.07;
        if (m.role === 'woman' && t < CUTS[5]) {
          const f = smooth((t - W.fell + 0.3) / 0.38), wob = Math.sin((t - W.fell) * 14) * 0.08 * Math.exp(-Math.max(0, t - W.fell) * 4);
          c.pose({ hip: -0.44 * f, lean: 0.3 * f * (1 - 0.5 * f) + wob * f, head: -0.12 * f,
            legs: f > 0.15 ? { L: { x: lerp(-0.08, -0.36, f), y: 0.02 }, R: { x: lerp(0.08, 0.3, f), y: 0.04 } } : null,
            armR: { x: lerp(0.3, 0.52, f), y: lerp(0.9, 1.3 - 0.44 * f, f), bend: 1 }, armL: { x: lerp(-0.3, -0.5, f), y: lerp(0.9, 1.25 - 0.44 * f, f), bend: -1 }, mouth: f > 0.2 ? 'o' : 'smile', blink: false });
          continue;
        }
        if (m.role === 'scream' && t < CUTS[5]) {
          const u = smooth((t - W.screamed + 0.12) / 0.2), sh = 0.03 * Math.sin(t * 22) * u;
          c.pose({ hip: 0.02 * u, lean: -0.05 * u, head: -0.1 * u,
            armR: { x: lerp(0.2, 0.36, u) + sh, y: lerp(0.8, 1.78, u), bend: 1 }, armL: { x: lerp(-0.2, -0.36, u) - sh, y: lerp(0.8, 1.76, u), bend: -1 }, mouth: u > 0.3 ? 'open' : 'smile', blink: false });
          continue;
        }
        if (press > 0.02) {
          const up = m.seed % 3 < 1;
          c.pose({ hip: 0.035 * Math.abs(Math.sin(t * 10 + m.seed * 4)) * press, lean: 0.1 * press * m.dir * -1, head: 0.1 * Math.sin(t * 5 + m.seed),
            armR: up ? { x: 0.34, y: 1.5 + 0.08 * Math.sin(t * 8 + m.seed), bend: 1 } : { x: 0.36, y: 1.02, bend: 1 }, armL: up ? { x: -0.34, y: 1.45 + 0.08 * Math.cos(t * 8 + m.seed), bend: -1 } : { x: -0.36, y: 1.0, bend: -1 }, mouth: 'o', blink: false });
        } else if (moving) {
          c.pose({ ...walkPose(t * 1.5 + m.seed, 0.6), mouth: 'smile', blink });
        } else {
          c.pose({ hip: 0.008 * Math.sin(t * 3 + m.seed), head: lerp(0.04 * Math.sin(t * 1.5 + m.seed), -0.2, alarm), lean: -0.04 * alarm,
            armR: alarm > 0.5 && m.seed % 2 < 1 ? { x: 0.3, y: 1.2, bend: 1 } : { hang: 0.12 }, armL: { hang: -0.12 }, mouth: alarm > 0.4 ? 'o' : 'smile', blink: alarm < 0.3 && blink });
        }
      }
    });
  }
  // hats that come off in the press and roll down the steps
  {
    const defs = [[-107.6, -0.9, 18.95, '#2f2b33', 1], [-108.4, 0.6, 19.2, '#3b3340', 0], [-107.0, 0.9, 19.45, '#4a3a30', 1], [-108.9, -0.3, 19.7, '#2b2a30', 0], [-107.9, 1.2, 19.95, '#3f5d52', 1], [-109.3, 0.9, 20.2, '#2f2b33', 0]];
    for (const [x0, z, at, col, top] of defs) {
      const b = new Batch();
      b.cyl(col, 0.15, 0.16, top ? 0.3 : 0.17, 0, 0, 0, { rx: Math.PI / 2, seg: 12, hull: 0.02 });
      b.cyl(col, 0.26, 0.26, 0.03, 0, 0, -(top ? 0.15 : 0.085), { rx: Math.PI / 2, seg: 14, hull: 0.02 });
      const h = new THREE.Group();
      h.add(b.build());
      DAY83.add(h);
      anims.push((t) => {
        const dt = t - at;
        h.visible = dt > 0 && t < CUTS[6];
        if (!h.visible) return;
        const x = Math.max(XB - 2.6 - z * 0.3, x0 - 1.9 * dt + 0.25 * dt * dt * (dt < 2 ? 1 : 0));
        const fall = Math.max(0, 1.75 - 5 * dt * dt);
        h.position.set(x, stairY(x) + 0.27 + fall + 0.22 * Math.abs(Math.sin(dt * 8)) * Math.exp(-dt * 0.7), z + 0.25 * dt * (z > 0 ? 1 : -1));
        h.rotation.set(0, Math.PI / 2 + 0.4 * Math.sin(dt * 3), dt * 7);
      });
    }
  }

  // ---- the night crossing ------------------------------------------------------------
  const paradeX0 = (t) => (t < 10 ? -12.5 + 1.4 * t : 77 + 1.4 * (t - 34));
  const parade = [];
  {
    const eA = elephantProto('#9ea6b6', '#c8383a'), eB = elephantProto('#aab1be', '#3f7fb4'), eJ = elephantProto('#939cae', '#b3262e');
    const cA = camelProto('#cfa468', '#3f7fb4', 1), cB = camelProto('#c49758', '#c8383a', 2);
    for (let k = 0; k < 20; k++) parade.push({ a: makeAnimal(k % 2 ? eB : eA, 1 - (k % 3) * 0.04), off: 3.6 * k, seed: k * 0.37 });
    for (let j = 0; j < 17; j++) parade.push({ a: makeAnimal(j % 2 ? cB : cA, 0.96 - (j % 3) * 0.03, 1.3), off: 72.5 + 2.8 * j, seed: j * 0.41 });
    const jumbo = makeAnimal(eJ, 1.5);
    parade.push({ a: jumbo, off: 127, seed: 0.2 });
    for (const p of parade) NIGHT.add(p.a.g);
    // JUMBO name board, carried on his back
    const jb = new THREE.Group(), b = new Batch();
    for (const dx of [-0.6, 0.6]) b.box(toonMap(woodTex('#7a5636', 12, 1)), 0.06, 0.8, 0.06, dx, 0.4, -0.05, { noEdge: true });
    jb.add(b.build());
    const js = sign(['JUMBO'], 1.55, 0.56, { bg: '#f5be32', fg: '#7a1c22' });
    js.position.y = 1.05;
    jb.add(js);
    jb.position.set(0.0, 2.68, 0);
    jb.rotation.y = 1.0;
    jumbo.body.add(jb);
    anims.push((t) => {
      if (!isNight(t)) return;
      const x0 = paradeX0(t);
      for (const p of parade) {
        const x = x0 - p.off;
        p.a.g.visible = x > -88 && x < 110;
        if (!p.a.g.visible) continue;
        p.a.g.position.set(x, 0, LANE);
        p.a.walk(x, p.seed);
      }
      show(jb, t, W.jumbo, 0.3);
    });
  }
  // lamp glows, moon and stars
  const skyNight = new THREE.Group();
  {
    const gm = new THREE.SpriteMaterial({ map: glowTex(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
    const glow = (x, y, z, s) => { const sp = new THREE.Sprite(gm); sp.position.set(x, y, z); sp.scale.setScalar(s); NIGHT.add(sp); };
    for (const x of PROM_LAMPS) glow(x, 5.9, 0, 3.4);
    for (const x of RAIL_LAMPS) for (const z of [-7.3, 7.3]) glow(x, 3.9, z, 3.0);
    for (const z of [-2.7, 2.7]) glow(-96, 4.6, z, 3.0);
    for (const [x, z] of [[-18, 48], [14, 70], [26, 34], [-8, -40], [30, -70], [-30, 90]]) glow(x, WY + 1.8, z, 5);
    const far = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
    const moon = new THREE.Mesh(new THREE.CircleGeometry(9, 28), far('#fff6d8'));
    moon.position.set(-150, 84, -78); moon.lookAt(0, 0, 0);
    skyNight.add(moon);
    const sb = new Batch(), r = rng(5), sm = far('#eef4ff');
    for (let i = 0; i < 110; i++) {
      const az = r() * TAU, el = 0.2 + r() * 1.1, d = 300;
      const m = new THREE.Matrix4().lookAt(V3(d * Math.cos(el) * Math.cos(az), d * Math.sin(el), d * Math.cos(el) * Math.sin(az)), V3(0, 0, 0), _Y);
      m.setPosition(d * Math.cos(el) * Math.cos(az), d * Math.sin(el), d * Math.cos(el) * Math.sin(az));
      sb.add(new THREE.CircleGeometry(0.5 + r() * 0.7, 5), sm, m);
    }
    skyNight.add(sb.build({ cast: false }));
    NIGHT.add(skyNight);
  }
  // the counters, the fingerpost and the poster on the promenade
  const count21 = [], count17 = [];
  const armM = new THREE.Group(), armB = new THREE.Group(), posterPost = new THREE.Group();
  {
    const wood = toonMap(woodTex('#7a5636', 12, 1));
    const counter = (x, title, n, list) => {
      const grp = new THREE.Group(), b = new Batch();
      b.box(wood, 0.16, 3.6, 0.16, 0, 2.8, -0.12, { hull: 0.02 });
      b.box(flat(INK), 3.3, 2.5, 0.08, 0, 5.6, -0.04, { noEdge: true });
      b.plane(labMat([title], { w: 1024, h: 250, bg: '#b3262e', fg: '#fff6e6' }), 3.1, 0.75, 0, 6.38, 0.02);
      grp.add(b.build());
      for (let i = 0; i <= n; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.5), labMat([String(i)], { w: 512, h: 250, bg: '#fbf6e6', border: false, pad: 0.04 }));
        m.position.set(0, 5.2, 0.02);
        grp.add(m);
        list.push(m);
      }
      grp.position.set(x, 0, 0);
      grp.rotation.y = 1.01;
      NIGHT.add(grp);
    };
    counter(10, 'ELEPHANTS', 21, count21);
    counter(1, 'CAMELS', 17, count17);
    const b = new Batch();
    b.box(wood, 0.18, 6.0, 0.18, -12, 4.0, 0, { hull: 0.02 });
    b.sph('#f5be32', 0.2, -12, 7.15, 0, { hull: 0.02 });
    NIGHT.add(b.build());
    for (const [grp, text, dir, y] of [[armM, 'MANHATTAN', -1, 6.45], [armB, 'BROOKLYN', 1, 5.4]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 0.94), new THREE.MeshBasicMaterial({ map: arrowTex(text, dir), transparent: true, alphaTest: 0.5 }));
      m.position.x = dir * 1.7;
      grp.add(m);
      grp.position.set(-12 + 0.12, y, 0.12);
      grp.rotation.y = 1.01;
      NIGHT.add(grp);
    }
    // the poster on the lamp post at x = -20
    const pb = new Batch();
    pb.box(flat(INK), 2.42, 3.12, 0.06, 0, 0, 0, { noEdge: true });
    pb.plane(new THREE.MeshBasicMaterial({ map: elephantPosterTex() }), 2.3, 3.0, 0, 0, 0.04);
    posterPost.add(pb.build({ cast: false }));
    posterPost.position.set(-20 - 0.14, 3.95, 0.2);
    posterPost.rotation.y = -0.64;
    NIGHT.add(posterPost);
  }
  anims.push((t) => {
    if (!isNight(t)) return;
    const n21 = Math.round(21 * clamp01((t - 30.4) / (W.n21 - 30.4))), n17 = Math.round(17 * clamp01((t - W.n21 - 0.25) / (W.n17 - W.n21 - 0.25)));
    count21.forEach((m, i) => { m.visible = i === n21; });
    count17.forEach((m, i) => { m.visible = i === n17; });
    show(armM, t, W.manhattan, 0.25);
    show(armB, t, W.brooklyn, 0.25);
  });
  // spectators on the promenade
  {
    const r = rng(31);
    const xs = [];
    for (let x = -45; x <= 25; x += 1.25) {
      if (x > -23.5 && x < -17.5) continue; // Barnum and his poster
      if (PROM_LAMPS.some((l) => Math.abs(l - x) < 0.5) || Math.abs(x - 10) < 0.6 || Math.abs(x - 1) < 0.6 || Math.abs(x + 12) < 0.6) continue;
      xs.push(x);
    }
    xs.forEach((x, i) => {
      const z = i % 2 ? 0.55 : -0.45, seed = r() * 10;
      const c = regChar(NIGHT, makeCharacter(CROWD[(i * 7 + 2) % CROWD.length]), x + (r() - 0.5) * 0.3, 1.0, z, 0.2, (t) => {
        const cheer = 0.35 + 0.65 * smooth((t - W.thousands + 0.5) / 0.5) * (t < W.broke + 0.6 ? 1 : 0.5);
        const up = seed % 3 < 1.6;
        c.pose({ hip: 0.03 * cheer * Math.abs(Math.sin(t * 6 + seed)), head: 0.06 * Math.sin(t * 2 + seed),
          armR: up ? { x: 0.34, y: 1.3 + 0.35 * cheer + 0.06 * Math.sin(t * 7 + seed), bend: 1 } : { hang: 0.14 },
          armL: up && seed % 2 < 1 ? { x: -0.34, y: 1.25 + 0.35 * cheer + 0.06 * Math.cos(t * 7 + seed), bend: -1 } : { hang: -0.14 },
          mouth: up ? 'grin' : 'o', blink: Math.abs(((t + seed) % 3.1) - 1.5) < 0.07 });
      }, (t, cam) => Math.abs(cam.x - x) < 34);
    });
  }
  // Barnum: at the roadside in the hook, by his poster in shot 10
  for (const [set, when] of [[barnumHappy, (t) => t < 10], [barnumSmug, (t) => t >= 10]]) {
    const c = regChar(NIGHT, makeCharacter(set), 0, 0, 0, 0.3, (t) => {
      if (t < 10) {
        c.g.position.set(-8.9, 0, 5.95);
        const wv = Math.sin(t * 7);
        c.pose({ hip: 0.014 * Math.abs(Math.sin(t * 3.5)), lean: 0.06, head: 0.1,
          armR: { x: 0.44 + 0.12 * wv, y: 1.55 + 0.1 * Math.cos(t * 7), bend: 1 }, armL: { x: -0.4, y: 1.0, bend: -1 }, mouth: 'grin', blink: Math.abs((t % 2.6) - 1.2) < 0.07 });
      } else {
        c.g.position.set(-21.6, 1.0, 0.75);
        const pt = smooth((t - W.advertising + 0.4) / 0.4);
        c.pose({ hip: 0.01 * Math.sin(t * 2.4), lean: -0.04, head: -0.08,
          armR: { x: lerp(0.3, 0.55, pt), y: lerp(0.9, 1.55, pt) + 0.02 * Math.sin(t * 5), bend: -1 }, armL: { x: -0.36, y: 1.0, bend: -1 }, mouth: 'grin', blink: Math.abs((t % 2.9) - 1.2) < 0.07 });
      }
    }, when);
  }

  // ---- today: cars and glass towers, the sign --------------------------------------------
  const cars = [], sign100 = sign(['100,000', 'A DAY'], 4.6, 2.3, { k: 1.6, bg: '#1f7a4a', fg: '#fff6e6' });
  {
    const protos = ['#e8392c', '#f5be32', '#3f7fb4', '#f6efe0', '#4f8a72', '#2f2b33'].map(carProto);
    const r = rng(12);
    for (const [z, dir] of [[3.0, 1], [5.4, 1], [-3.0, -1], [-5.4, -1]]) {
      for (let i = 0; i < 12; i++) {
        const m = protos[Math.floor(r() * protos.length)].clone();
        m.scale.setScalar(1.15);
        m.rotation.y = dir > 0 ? 0 : Math.PI;
        TODAY.add(m);
        cars.push({ m, z, dir, x0: i * 17.5 + r() * 6, v: 8 + (Math.abs(z) < 4 ? 2.5 : 0) });
      }
    }
    const B = new Batch();
    const towers = [[122, -38, 16, 62, 14, '#5f93b8', 1], [140, -12, 18, 84, 16, '#6aa3c2', 2], [128, 22, 15, 54, 15, '#4f86ae', 3], [150, 44, 18, 72, 16, '#6aa3c2', 4], [162, -52, 20, 96, 18, '#5f93b8', 5],
      [170, 10, 18, 66, 18, '#7ab0c8', 6], [136, 70, 16, 58, 14, '#5f93b8', 7], [150, -90, 18, 70, 16, '#4f86ae', 8], [120, -70, 14, 46, 14, '#7ab0c8', 9]];
    for (const [x, z, w, h, d, c, s] of towers) {
      B.box(toonMap(glassTex(c, s)), w, h, d, x, -10 + h / 2, z, { hull: 0.08 });
      B.box(shade(c, -0.1), w * 0.5, 4, d * 0.5, x, -10 + h + 2, z, { hull: 0.06 });
    }
    TODAY.add(B.build());
    sign100.position.set(HS - TT / 2 - 0.3, 9.4, 4.2);
    sign100.rotation.y = -Math.PI / 2;
    TODAY.add(sign100);
  }
  anims.push((t) => {
    if (!isToday(t)) return;
    for (const c of cars) {
      const x = ((c.x0 + c.v * t * c.dir) % 210 + 210) % 210 - 104;
      c.m.position.set(x, 0, c.z);
    }
    show(sign100, t, W.n100, 0.3);
  });

  const shots = [
    {
      name: 'place 1 (shot 1): low on the roadway at night, backing away as the elephants come on past Barnum',
      from: 0.00, to: 4.34,
      T: [0.00, 2.20, 4.34],
      pos: [[-5.6, 0.9, 6.4], [-3.6, 1.1, 6.3], [-1.6, 1.4, 6.0]],
      look: [[-12.0, 2.5, 3.9], [-9.8, 2.4, 3.9], [-7.6, 2.3, 3.8]],
      focus: [6.5, 6.0, 5.0], K: [7, 7, 7], light: MOOD.NIGHT, shadow: 26, fogD: [45, 230],
    },
    {
      name: 'place 2 (shot 2): pull out of the banner on top of the Manhattan tower, down and back to the river bank; the whole bridge',
      from: 4.34, to: 9.51,
      T: [4.34, 5.60, 6.80, 8.10, 9.51],
      pos: [[-58.5, 31, 10.5], [-62, 30, 15], [-88, 6, 42], [-99.5, -6, 57.5], [-102, -7.6, 62]],
      look: [[-50, 30, 0], [-50, 29.5, 0], [-42, 14, 0], [-18, 7, 0], [-8, 5.5, 0]],
      focus: [13, 19, 50, 90, 100], K: [8, 8, 8, 8, 8], light: MOOD.SPRING, shadow: 70, fogD: [90, 460],
    },
    {
      name: 'place 3 (shot 3): the group at the gate, the cables and tower above them',
      from: 9.51, to: 11.32,
      T: [9.51, 11.32],
      pos: [[-104.2, 1.25, 3.4], [-103.0, 1.45, 2.7]],
      look: [[-97, 3.4, -0.2], [-95, 4.6, -0.4]],
      focus: [4.2, 4.2], K: [7, 7], light: MOOD.SPRING, shadow: 26, fogD: [90, 460],
    },
    {
      name: 'place 4 (shots 4-6): up the packed stairs, close on the fall and the scream, over the pressing crowd, lift to the bridge',
      from: 11.32, to: 22.59,
      T: [11.32, 13.00, 14.40, 15.20, 16.40, 17.90, 18.90, 20.30, 21.50, 22.59],
      pos: [[-117.5, -1.8, 1.4], [-115.5, -1.6, 1.0], [-113.5, -1.2, 1.0], [-112.0, -0.9, 0.9], [-112.2, -0.6, 0.8], [-112.6, -0.3, 0.6], [-114.0, 1.4, 1.0], [-114.8, 2.4, 1.4], [-116.5, 6.5, 3.0], [-117.5, 8.5, 4.0]],
      look: [[-107, 0.2, 0.2], [-107, 0.0, 0.3], [-108.5, -0.9, 0.3], [-108.9, -1.2, 0.3], [-108.3, -0.5, 0.4], [-108.0, -0.6, 0.3], [-109.2, -1.7, 0], [-109.4, -1.8, 0], [-70, 10, 0], [-50, 14, 0]],
      focus: [10, 8, 5, 3.2, 4, 4.6, 5.6, 6.4, 40, 66], K: [7, 7, 7, 6, 6, 6, 7, 7, 8, 8], light: MOOD.GREY, shadow: 30, fogD: [90, 460],
    },
    {
      name: 'place 6 (shot 9): track back down the line at night, elephants then camels, past the counters and the signpost',
      from: 30.13, to: 36.85,
      T: [30.13, 32.90, 34.10, 35.70, 36.85],
      pos: [[24, 2.0, 6.4], [20, 2.0, 6.4], [12, 2.1, 6.4], [0, 2.2, 6.4], [-3, 2.3, 6.4]],
      look: [[17, 2.3, 2.0], [13, 2.4, 2.0], [5, 2.5, 2.0], [-7, 2.9, 2.0], [-10, 3.2, 2.0]],
      focus: [5.5, 5.5, 5.5, 5.5, 5.5], K: [7, 7, 7, 7, 7], light: MOOD.NIGHT, shadow: 26, fogD: [45, 230],
    },
    {
      name: 'place 7 (shot 10): back away in front of Jumbo, rise to him and the crowd, on down the line to Barnum and the poster, up the ropes to a main cable',
      from: 36.85, to: 46.80,
      T: [36.85, 38.30, 39.50, 40.60, 41.80, 43.00, 44.20, 45.40, 46.80],
      pos: [[-40.0, 1.5, 6.4], [-38.1, 1.8, 6.5], [-36.1, 2.4, 6.5], [-34.3, 3.0, 6.5], [-32.0, 3.4, 6.4], [-22.0, 3.9, 3.9], [-21.8, 4.0, 4.0], [-21.2, 5.2, 4.6], [-21.5, 6.6, 4.6]],
      look: [[-45.0, 3.4, 3.8], [-43.3, 3.6, 3.6], [-41.7, 3.4, 3.0], [-40.1, 3.0, 2.2], [-38.0, 2.9, 2.0], [-20.4, 3.1, 0.4], [-20.4, 3.2, 0.4], [-24, 7.5, 1.4], [-27, 9.6, 1.4]],
      focus: [5.6, 5.8, 6.2, 6.8, 7.0, 3.8, 3.7, 5.5, 6.5], K: [7, 7, 7, 7, 7, 7, 7, 7, 7], light: MOOD.NIGHT, shadow: 26, fogD: [45, 230],
    },
    {
      name: 'place 9 (shot 12): golden hour today, down between the cables over the traffic to the sign in the Brooklyn tower arch',
      from: 64.91, to: END,
      T: [64.91, 66.30, 67.50, END],
      pos: [[-22, 13, 4.4], [8, 8, 4.4], [33, 4.6, 4.4], [37, 4.2, 4.4]],
      look: [[10, 2, 3.6], [36, 5, 4.2], [47, 6.3, 4.2], [47, 6.5, 4.2]],
      focus: [30, 26, 13, 10], K: [8, 8, 8, 8], light: MOOD.GOLDEN, shadow: 70, fogD: [90, 460],
    },
  ];
  return { g: BR, update, shots };
}
