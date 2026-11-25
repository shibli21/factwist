// 012, place: the Roman site: the finished cut-open wall (x -16) and the building site (x -3..7). Built in world coordinates (origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, sandTex, meadowTex, waterTex, stoneTex,
  Batch, boxMesh, crate, canopyTree, foregroundCanopy, building, lampPost,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import {
  W, TAU, clamp01, smooth, lerp, pop, V3, kf, show, TM, _tc, once, indexed, overlay, glass, concTex, romanBrickTex, tileTex, signMat, plaque, tbox, shapeWall, jagged, lumpInk, lumpWhite, addLump, lumpMesh, makeTrail, makePuffs, sparkle, makeChunk, miniPantheon,
  makePlace,
} from './layout.js';

const AFTERNOON = { key: '#ffe7b8', keyI: 2.15, sky: '#c9e6ff', gnd: '#c2a474', hemiI: 1.5, fog: '#dcecf5', dome: '#fff6e6' };
const DUSK = { key: '#ffb76a', keyI: 2.25, sky: '#ffd2aa', gnd: '#8a5a60', hemiI: 1.35, fog: '#f6bd8e', dome: '#ffc694' };

export function buildSite(S) {
  const { builderSets, foremanSet, scholarSet, masonSet, touristSets, workerSets, sciSets, resSets, asstSets, lumpy, plainConc, brick } = S;
  // =============================================================================
  // ROMAN SITE (x = 0)
  // =============================================================================
  const { p: SITE, regChar, multi, blink, anims, update } = makePlace('site');
  const FX = -16, FL = 7.5, FH = 3.7, FZF = -0.55; // the finished wall: centre x, length, height, z of its cut face
  const COURSE = [7.5, 4.4, 4.1, 3.6, 3.2, 2.6, 2.2, 1.5, 1.0, 0.6]; // brick facing left on each course, from the left end
  const PX0 = 0.75, PX1 = 2.9, PY0 = 1.2, PY1 = 2.2, PZ = -1.15; // the fresh patch on the half-built wall
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 150), toonMap(sandTex('#dcc08c', 3, [26, 16])));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -10); ground.receiveShadow = true;
    SITE.add(ground);
    const B = new Batch();
    for (const [dx, dz, r] of [[-80, -100, 50], [-25, -108, 58], [40, -100, 52], [95, -96, 46]]) B.sph('#b9cf9c', r, dx, -r * 0.78, dz, { ws: 16, hs: 9 });
    for (const [dx, dz, r] of [[-55, -66, 32], [5, -70, 36], [62, -64, 32]]) B.sph('#96bd72', r, dx, -r * 0.74, dz, { ws: 16, hs: 9 });
    // aqueduct on the skyline
    {
      const holes = [];
      for (let i = -9; i <= 9; i++) holes.push({ x: i * 5, y: 0.4, w: 3.4, h: 4.6 });
      shapeWall(B, toon('#e3d2ae'), [[-50, 0], [50, 0], [50, 8.6], [-50, 8.6]], 1.6, -4, -32, holes);
      B.box('#d2bf98', 101, 0.4, 2.0, -4, 8.8, -32.8, { noEdge: true });
    }
    // cypresses and umbrella pines
    for (const [x, z, h] of [[-24, -9, 7], [-21.5, -11, 8.2], [-9, -12, 7.4], [9.5, -11, 8], [12, -13, 6.8], [-6.5, -7.5, 6.6], [16, -8, 7.2]]) {
      B.cyl('#7a5a40', 0.12, 0.16, 1.0, x, 0.5, z, { seg: 7, hull: 0.02 });
      B.cyl('#2f6b45', 0.04, 0.95, h, x, 1.0 + h / 2, z, { seg: 9, hull: 0.04, noEdge: true });
      B.cyl('#3f8550', 0.03, 0.6, h * 0.7, x - 0.18, 1.2 + h * 0.4, z + 0.3, { seg: 8, noEdge: true });
    }
    for (const [x, z, s, h] of [[-17.5, -4.2, 21, 5.4], [-12.8, -5.0, 22, 6.0], [-28, -6, 23, 5.2], [3.5, -8, 24, 6.2], [20, -6, 25, 5.4], [-2, -16, 26, 6], [26, -14, 27, 5.6]]) {
      canopyTree(SITE, B, x, 0, z, { h, seed: s, leanX: ((s % 3) - 1) * 0.5, canopyScale: 4.2, dark: '#1f5a3a', mid: '#3d8a4a', light: '#9ccf4c' });
    }
    // ---- the finished wall, cut open: grey core with white lumps, brick facing in steps on the left ----
    tbox(B, lumpy, FL, FH, 0.9, FX, FH / 2, FZF - 0.45, 2, { hull: 0.03 });
    const left = FX - FL / 2;
    COURSE.forEach((L, i) => tbox(B, brick, L, 0.37, 0.14, left + L / 2, 0.185 + i * 0.37, FZF + 0.07, 1, { hull: 0.018, uo: i * 0.37 }));
    tbox(B, brick, FL + 0.1, FH, 0.14, FX, FH / 2, FZF - 0.97, 1, { noEdge: true });
    {
      const r = rng(8);
      let n = 0;
      while (n < 46) {
        const x = lerp(-17.6, -12.42, r()), y = lerp(0.5, 3.58, r()), row = Math.min(9, Math.floor(y / 0.37));
        if (x < left + COURSE[row] + 0.12) continue;
        if (Math.abs(x + 14.55) < 0.62 && y > 1.7 && y < 2.65) continue; // keep the SLOPPY tag's spot clear
        addLump(B, x, y, FZF, 0.03 + r() * 0.035);
        n++;
      }
    }
    for (const [x, z, s] of [[-12.0, 0.2, 0.3], [-11.6, -0.3, 0.22], [-12.3, 0.9, 0.16], [-19.9, 0.3, 0.2]]) B.sph('#a5a29a', s, x, s * 0.5, z, { sx: 1.2, sy: 0.7, sz: 1, hull: 0.02 });

    // ---- the building site: half-built wall, scaffold, sack, trough, water pit ----
    tbox(B, brick, 9.6, 1.2, 0.9, 2.3, 0.6, -1.6, 1, { hull: 0.03 });
    tbox(B, brick, 3.2, 1.2, 0.9, -0.9, 1.8, -1.6, 1, { hull: 0.03 });
    tbox(B, plainConc, 3.0, 0.08, 0.7, -0.9, 2.44, -1.6, 2, { noEdge: true });
    tbox(B, plainConc, 4.2, 0.08, 0.7, 5.0, 1.24, -1.6, 2, { noEdge: true });
    tbox(B, toonMap(concTex('fresh', { base: '#8f9292', lumps: 0, agg: 60, seed: 9 })), PX1 - PX0, PY1 - PY0, 0.9, (PX0 + PX1) / 2, (PY0 + PY1) / 2, -1.6, 2, { hull: 0.025 });
    const wood = toonMap(woodTex('#b98a54', 6, 2)), woodD = toonMap(woodTex('#8a6440', 7, 1));
    B.box(woodD, 0.1, 1.15, 0.12, PX1 + 0.06, 1.75, PZ + 0.06, { hull: 0.012 }); // formwork board at the patch's right end
    B.box(woodD, PX1 - PX0 + 0.2, 0.1, 0.12, (PX0 + PX1) / 2, PY1 + 0.06, PZ + 0.06, { hull: 0.012 });
    // scaffold
    const SXP = [-2.3, 0.55, 3.4, 6.25];
    for (const x of SXP) for (const z of [-0.95, -2.35]) B.cyl(wood, 0.06, 0.07, 6.0, x, 3.0, z, { seg: 8, hull: 0.018 });
    for (const y of [2.85, 4.55]) for (const z of [-0.95, -2.35]) B.cyl(wood, 0.05, 0.05, 9.0, 1.975, y, z, { rz: Math.PI / 2, seg: 7, hull: 0.015 });
    for (const x of SXP) for (const y of [2.85, 4.55]) B.cyl(wood, 0.045, 0.045, 1.6, x, y + 0.06, -1.65, { rx: Math.PI / 2, seg: 7, hull: 0.012 });
    B.box(wood, 2.95, 0.07, 1.5, -0.875, 2.99, -1.65, { hull: 0.015 });
    B.box(wood, 2.95, 0.07, 1.5, 4.825, 2.99, -1.65, { hull: 0.015 });
    B.box(wood, 2.95, 0.07, 1.5, 1.975, 4.69, -1.65, { hull: 0.015 });
    B.cyl(wood, 0.035, 0.035, 3.5, 4.825, 3.75, -0.95, { rz: 1.05, seg: 6 });
    B.cyl(wood, 0.035, 0.035, 3.5, -0.875, 3.75, -0.95, { rz: -1.05, seg: 6 });
    for (const dx of [-0.22, 0.22]) B.cyl(wood, 0.035, 0.035, 3.3, 6.75 + dx, 1.5, -0.55, { rx: -0.22, seg: 6, hull: 0.012 }); // ladder
    for (let i = 0; i < 7; i++) B.cyl(wood, 0.025, 0.025, 0.46, 6.75, 0.3 + i * 0.42, -0.24 - i * 0.094, { rz: Math.PI / 2, seg: 5 });
    for (let i = 0; i < 5; i++) tbox(B, brick, 0.5, 0.12, 0.26, 6.2 + (i % 2) * 0.12, 1.34 + i * 0.12, -1.55, 1, { ry: (i % 3) * 0.08, hull: 0.01, noEdge: true });
    // sacks of quicklime: one on a crate with its label, one open on the ground
    crate(B, -1.9, 0, -0.05, 0.72, 0.1);
    B.sph('#e2d2ac', 0.55, -1.9, 1.1, -0.05, { sx: 1, sy: 0.72, sz: 0.72, ws: 12, hs: 9, hull: 0.025 });
    B.cyl('#e2d2ac', 0.1, 0.16, 0.16, -1.9, 1.52, -0.05, { seg: 8, hull: 0.015 });
    B.cyl('#e2d2ac', 0.3, 0.34, 0.62, -1.55, 0.31, 0.75, { seg: 12, hull: 0.02 });
    B.sph(flat('#fffdf2'), 0.27, -1.55, 0.6, 0.75, { sx: 1, sy: 0.35, sz: 1, ws: 10, hs: 6 });
    // mixing trough with wet grey mix
    B.box(woodD, 1.4, 0.5, 0.85, 0.35, 0.25, 0.45, { hull: 0.02 });
    B.box(toon('#8f9494'), 1.24, 0.05, 0.69, 0.35, 0.5, 0.45, { noEdge: true });
    for (const dx of [-0.6, 0.6]) B.box(woodD, 0.1, 0.12, 1.0, 0.35 + dx, 0.06, 0.45, { noEdge: true });
    // water pit for soaking lime, and the posts of its sign
    const stone = toonMap(stoneTex('#bdb5a2', 3, [1, 1]));
    for (const [w, d, x, z] of [[1.9, 0.22, 5.3, 1.05], [1.9, 0.22, 5.3, 0.05], [0.22, 0.8, 4.46, 0.55], [0.22, 0.8, 6.14, 0.55]]) B.box(stone, w, 0.34, d, x, 0.17, z, { hull: 0.02 });
    B.box(toonMap(waterTex('#3fb4dc', 2, [1, 1])), 1.5, 0.04, 0.8, 5.3, 0.25, 0.55, { noEdge: true });
    for (const [x, z, s] of [[5.0, 0.5, 0.13], [5.5, 0.65, 0.1], [5.7, 0.4, 0.08]]) B.sph('#fffdf2', s, x, 0.27, z, { hull: 0.012 });
    for (const dx of [-0.7, 0.7]) B.box(woodD, 0.1, 2.75, 0.1, 5.3 + dx, 1.375, -0.3, { hull: 0.015 });
    // dressing: amphora-like jars, a bucket, timber
    for (const [x, z] of [[7.4, 0.9], [7.9, 0.5], [-3.4, 0.8]]) { B.cyl('#c9764e', 0.2, 0.12, 0.6, x, 0.3, z, { seg: 10, hull: 0.02 }); B.cyl('#c9764e', 0.09, 0.2, 0.22, x, 0.71, z, { seg: 10, hull: 0.02 }); }
    for (let i = 0; i < 4; i++) B.cyl(wood, 0.07, 0.07, 3.2, -3.9 + i * 0.16, 0.08 + (i % 2) * 0.13, 1.6 + i * 0.1, { rx: Math.PI / 2, ry: 0.3, seg: 7, hull: 0.012 });
    SITE.add(B.build());
    foregroundCanopy(SITE, -13.4, 4.5, 0.2, { scale: 2.6, seed: 33, dark: '#1f5a3a' });
  }
  // QUICKLIME on the sack
  {
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.28), signMat(['QUICKLIME'], { w: 1024, h: 341, bg: '#e9dcb8', fg: '#8a2f24', border: false, pad: 0.1 }));
    l.position.set(-1.9, 1.08, 0.352);
    SITE.add(l);
  }
  // SLOPPY tag: hung on "sloppy" in shot 1, falls off in shot 12
  const tagG = new THREE.Group();
  {
    const b = new Batch();
    b.box(flat(INK), 0.012, 0.26, 0.012, 0, -0.13, 0, { noEdge: true });
    b.sph('#8a8f92', 0.03, 0, 0, 0.01, {});
    tagG.add(b.build({ cast: false }));
    const p = plaque(['SLOPPY'], 0.96, 0.4, { bg: '#fff3e6', fg: '#d8312a', frame: '#d8312a' });
    p.position.set(0, -0.47, 0.02);
    tagG.add(p);
    SITE.add(tagG);
  }
  const TAGX = -14.55, TAGY = 2.5;
  anims.push((t) => {
    if (t < 30) {
      const u = pop((t - W.sloppy + 0.1) / 0.25), dt = Math.max(0, t - W.sloppy);
      show(tagG, u);
      tagG.position.set(TAGX, TAGY, FZF + 0.03);
      tagG.rotation.set(0, 0, 0.22 * Math.exp(-dt * 2.2) * Math.cos(dt * 9));
    } else {
      const dt = Math.max(0, t - W.never), y = TAGY - 7 * dt * dt, down = y < 0.62;
      show(tagG, 1);
      tagG.position.set(TAGX - 0.25 * Math.min(dt, 0.42), down ? 0.62 : y, FZF + 0.03 + Math.min(dt, 0.52) * 1.1);
      tagG.rotation.set(down ? -1.25 : -0.4 * dt, 0, down ? 0.5 : -1.6 * dt + (dt === 0 ? 0.04 * Math.sin(t * 2.2) : 0));
    }
  });
  // shot 1: the scholar with his magnifying glass
  const scholar = regChar(SITE, scholarSet, -15.55, 0, 0.35, 0.1, (t, c) => {
    c.g.visible = t < 30;
    if (!c.g.visible) return;
    const shake = t > W.experts - 0.1 && t < W.sloppy - 0.2 ? Math.sin((t - W.experts) * 15) * 0.1 : 0;
    const hang = smooth((t - W.sloppy + 0.5) / 0.35) * (1 - 0.6 * smooth((t - W.sloppy - 0.5) / 0.5));
    c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: lerp(-0.1, -0.02, smooth((t - 2.6) / 0.5)), head: lerp(-0.12, 0.04, smooth((t - 2.6) / 0.5)) + shake,
      armL: { x: -0.36 + 0.03 * Math.sin(t * 1.8), y: 1.3 + 0.03 * Math.sin(t * 2.3), bend: -1 },
      armR: hang > 0.02 ? { x: lerp(0.3, 0.62, hang), y: lerp(0.9, 1.6, hang), bend: 1 } : { hang: 0.14 },
      mouth: t > W.experts ? 'open' : 'o', blink: blink(t, 3.1, 1.2) });
  });
  {
    const m = new THREE.Group(), b = new Batch();
    b.add(new THREE.TorusGeometry(0.115, 0.02, 6, 20), toon('#3a3340'), TM(0, 0.12, 0));
    b.cyl('#7a5234', 0.02, 0.024, 0.2, 0, -0.1, 0, { seg: 6, hull: 0.008 });
    m.add(b.build({ cast: false }));
    m.add(new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), glass('#bfe6f5', 0.5)));
    m.children[1].position.set(0, 0.12, 0);
    m.position.set(-0.36, 1.33, 0.05);
    m.rotation.z = 0.35;
    scholar.body.add(m);
  }
  // shots 5-6: the builder shovels dry quicklime into the trough, then trowels the lumpy mix onto the wall
  const BX0 = -0.65, BZ0 = 0.35, BX1 = 0.5, BZ1 = -0.45;
  const TOSS = [21.55, W.into + 0.02];
  const shTh = (t) => kf(t, [[W.shovels, -0.4], [W.shovels + 0.17, -0.85], [TOSS[0], 1.15], [TOSS[0] + 0.2, 1.15], [22.2, -0.85], [TOSS[1], 1.15], [TOSS[1] + 0.25, 1.15], [23.3, 0.45]]);
  const shY = (t) => kf(t, [[W.shovels, 0.95], [W.shovels + 0.17, 0.86], [TOSS[0], 0.84], [TOSS[0] + 0.2, 0.84], [22.2, 0.86], [TOSS[1], 0.84], [TOSS[1] + 0.25, 0.84], [23.3, 0.95]]); // kept low so the handle never crosses his face
  const makeShovel = () => {
    const s = new THREE.Group(), b = new Batch();
    b.cyl(toonMap(woodTex('#b98a54', 6, 1)), 0.022, 0.022, 1.15, 0, -0.1, 0, { seg: 6, hull: 0.008 });
    b.box('#8a9299', 0.22, 0.28, 0.03, 0, -0.8, 0, { hull: 0.012 });
    s.add(b.build({ cast: false }));
    return s;
  };
  const builderFn = (t, c) => {
    if (t > 40) return false;
    const walk = smooth((t - 25.0) / 1.5);
    c.g.position.set(lerp(BX0, BX1, walk), 0, lerp(BZ0, BZ1, walk));
    const sh = c.userData.shovel, tr = c.userData.trowel;
    sh.visible = walk <= 0; tr.visible = walk >= 1;
    if (walk > 0 && walk < 1) { c.pose({ ...walkPose(t * 2.6), mouth: 'smile', blink: false }); return true; }
    if (walk >= 1) {
      const work = t < W.lumps3 + 0.5 ? Math.sin(t * 9) : 0, done = smooth((t - W.lumps3 - 0.1) / 0.3);
      c.pose({ hip: 0.008 * Math.sin(t * 2.6), lean: -0.06, head: 0.06 - 0.12 * done,
        armR: { x: 0.52 + 0.06 * work, y: 1.4 + 0.1 * Math.cos(t * 9) * (1 - done), bend: 1 }, armL: done > 0.5 ? { x: -0.42, y: 1.05, bend: -1 } : { hang: -0.12 },
        mouth: done > 0.5 ? 'grin' : 'smile', blink: blink(t) });
      return true;
    }
    const th = shTh(t), oy = shY(t), ox = 0.36, s = Math.sin(th), co = Math.cos(th);
    const back = smooth((t - W.hisses) / 0.3);
    sh.position.set(ox + 0.22 * back, oy, 0.03); sh.rotation.z = lerp(th, -0.25, back);
    const th2 = sh.rotation.z, s2 = Math.sin(th2), c2 = Math.cos(th2), ox2 = sh.position.x;
    c.pose({ hip: 0.01 * Math.sin(t * 2.8) - 0.03 * Math.max(0, -s) * (1 - back), lean: lerp(-0.1 * s, 0.16, back), head: lerp(-0.06 * s, 0.1, back),
      armL: { x: ox2 - 0.36 * s2, y: oy + 0.36 * c2, bend: -1 }, armR: back > 0.5 ? { x: 0.45, y: 1.35, bend: 1 } : { x: ox2 + 0.12 * s2, y: oy - 0.12 * c2, bend: 1 },
      mouth: back > 0.3 ? 'o' : 'smile', blink: back < 0.3 && blink(t) });
    void co;
    return true;
  };
  const builders = multi(SITE, builderSets, BX0, 0, BZ0, 0, builderFn, (t) => (t > W.hisses - 0.05 && t < 25.2 ? 1 : 0), (c) => {
    c.userData = {};
    c.userData.shovel = makeShovel(); c.body.add(c.userData.shovel);
    const tr = new THREE.Group(), b = new Batch();
    b.box('#8a9299', 0.2, 0.11, 0.02, 0.1, 0, 0, { hull: 0.01 });
    b.cyl('#7a5234', 0.02, 0.02, 0.12, -0.04, 0, 0, { rz: Math.PI / 2, seg: 6 });
    tr.add(b.build({ cast: false }));
    tr.position.set(0.56, 1.42, 0.04);
    c.body.add(tr); c.userData.trowel = tr;
  });
  void builders;
  // powder off the shovel, white on the mix, steam on "hisses"
  const powder = TOSS.map(() => makePuffs(SITE, 6, '#fffdf2', 0.05, false));
  const limeOnMix = [[0.15, 0.4], [0.5, 0.55]].map(([x, z]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 6), flat('#fffdf2')); m.scale.set(1, 0.3, 0.8); m.position.set(x, 0.53, z); SITE.add(m); return m; });
  const steam = makePuffs(SITE, 14, '#f6fafc', 0.2, false);
  Object.assign(steam[0].children[0].material, { transparent: true, opacity: 0.8, depthWrite: false }); // soft steam, not snowballs (the puffs share one material)
  anims.push((t) => {
    TOSS.forEach((T, k) => powder[k].forEach((p, i) => {
      const u = (t - T + 0.06 - i * 0.03) / 0.32;
      p.visible = u > 0 && u < 1;
      if (!p.visible) return;
      p.position.set(lerp(0.3, 0.42 + i * 0.07, u), lerp(0.78, 0.55, u * u) + 0.1 * Math.sin(Math.PI * u), 0.42 + (i % 3) * 0.05);
      p.scale.setScalar(1 - 0.4 * u);
    }));
    limeOnMix.forEach((m, k) => { const u = pop((t - TOSS[k] - 0.25) / 0.2) * (1 - smooth((t - W.hisses) / 0.5)); m.visible = u > 0.02 && t < 30; m.scale.set(u, 0.3 * u, 0.8 * u); });
    steam.forEach((p, i) => {
      const life = 1.5, dt = (t - W.hisses - i * 0.08);
      const cyc = dt > 0 && t < 28.6 ? dt % (life + 0.7) : -1;
      p.visible = cyc >= 0 && cyc < life;
      if (!p.visible) return;
      const u = cyc / life;
      p.position.set(0.35 + Math.sin(i * 2.4) * 0.45 + 0.15 * Math.sin(u * 3 + i), 0.6 + u * 2.3, 0.45 + Math.cos(i * 1.7) * 0.2);
      p.scale.setScalar((0.5 + 1.3 * u) * (1 - smooth((u - 0.6) / 0.4)) + 0.01);
    });
  });
  // the foreman with his scroll, and SOAK FIRST over the water pit
  const foreman = regChar(SITE, foremanSet, 3.25, 0, 0.4, -0.15, (t, c) => {
    const pt = smooth((t - W.soak + 0.35) / 0.3), laugh = t > W.doubter - 0.1 ? Math.abs(Math.sin(t * 11)) : 0;
    c.pose({ hip: 0.02 * laugh, lean: 0.05 - 0.1 * pt, head: 0.08 - 0.14 * pt,
      armR: pt > 0.02 ? { x: lerp(0.3, 0.72, pt), y: lerp(0.9, 1.5, pt), bend: 1 } : { hang: 0.14 }, armL: { x: -0.38, y: 0.98 + 0.02 * laugh, bend: -1 },
      mouth: t > W.doubter - 0.1 ? 'grin' : 'smile', blink: blink(t, 3.3, 1.6) });
  });
  {
    const s = new THREE.Group(), b = new Batch();
    b.cyl('#fbf6e6', 0.045, 0.045, 0.36, 0, 0, 0, { rz: 0.5, seg: 8, hull: 0.01 });
    for (const d of [-0.12, 0.12]) b.cyl('#b23a2e', 0.05, 0.05, 0.04, -Math.sin(0.5) * d, Math.cos(0.5) * d, 0, { rz: 0.5, seg: 8, noEdge: true });
    s.add(b.build({ cast: false }));
    s.position.set(-0.4, 0.97, 0.05);
    foreman.body.add(s);
  }
  const soakSign = plaque(['SOAK FIRST'], 1.75, 0.62, { bg: '#efe2c0' });
  soakSign.position.set(5.3, 2.4, -0.22);
  SITE.add(soakSign);
  anims.push((t) => show(soakSign, pop((t - W.soak + 0.08) / 0.25)));
  // a mason up on the scaffold
  regChar(SITE, masonSet, -1.0, 3.03, -1.6, 0, (t, c) => {
    const k = Math.max(0, Math.sin(t * 5));
    c.pose({ hip: 0.006 * Math.sin(t * 2), lean: 0.05, head: 0.08, armR: { x: 0.35, y: 1.0 + 0.25 * k, bend: 1 }, armL: { hang: -0.1 }, mouth: 'smile', blink: blink(t, 2.6, 1.0) });
  });
  // the lumps that show in the fresh wall on "He gets lumps"
  const freshLumps = [];
  {
    const r = rng(19);
    for (let i = 0; i < 15; i++) freshLumps.push(lumpMesh(SITE, lerp(PX0 + 0.15, PX1 - 0.15, (i * 0.618) % 1), lerp(PY0 + 0.1, PY1 - 0.1, r()), PZ, 0.045 + r() * 0.035));
    anims.push((t) => freshLumps.forEach((m, i) => show(m, pop((t - W.lumps3 + 0.12 - i * 0.03) / 0.2))));
  }
  // shot 12: the builder leans on his shovel by the finished wall; glints on the lumps
  const endBuilder = regChar(SITE, builderSets[0], -13.85, 0, 0.4, -0.1, (t, c) => {
    c.g.visible = t > 60;
    if (!c.g.visible) return;
    const nod = smooth((t - W.repair + 0.2) / 0.3);
    c.pose({ hip: 0.008 * Math.sin(t * 2.5), lean: 0.07, head: -0.08 + 0.06 * nod, armR: { x: 0.5, y: 1.08, bend: 1 }, armL: { x: -0.3, y: 0.95, bend: -1 },
      legs: { L: { x: -0.1, y: 0 }, R: { x: 0.12, y: 0 } }, mouth: nod > 0.5 ? 'grin' : 'smile', blink: blink(t, 2.2, 0.9) });
  });
  {
    const s = makeShovel();
    s.position.set(0.54, 0.95, 0.03); s.rotation.z = 0.06;
    endBuilder.body.add(s);
  }
  const glints = [[-14.9, 2.9, 0.16], [-13.0, 2.55, 0.2], [-14.3, 1.35, 0.15], [-12.8, 1.5, 0.13], [-13.9, 3.25, 0.14], [-15.3, 1.75, 0.12]].map(([x, y, s]) => sparkle(SITE, x, y, FZF + 0.03, s));
  anims.push((t) => glints.forEach((m, i) => {
    const a = t < 30 ? W.lumps - 0.2 + i * 0.22 : W.mistake + 0.25 + i * 0.16;
    const u = t < 30 ? pop((t - a) / 0.2) * (1 - smooth((t - a - 0.5) / 0.4)) : pop((t - a) / 0.22);
    m.visible = u > 0.02 && (t < 30 ? i < 3 : true);
    m.scale.setScalar(m.userData.s * u * (1 + 0.18 * Math.sin(t * 7 + i * 2)));
    m.rotation.z = 0.3 * Math.sin(t * 2 + i);
  }));

  const shots = [
    {
      name: 'place 1 (shot 1): close along the cut-open wall and its white lumps, round to the scholar as he hangs SLOPPY',
      from: 0.00, to: 4.88,
      T: [0.00, 1.70, 3.20, 4.88],
      pos: [[-12.9, 1.85, 1.2], [-13.6, 1.8, 2.1], [-14.5, 1.7, 3.0], [-15.0, 1.75, 3.5]],
      look: [[-15.0, 1.7, -0.3], [-15.0, 1.75, -0.5], [-15.05, 1.8, -0.5], [-15.0, 1.85, -0.5]],
      focus: [2.6, 3.0, 3.6, 4.0], K: [7, 7, 6, 6], light: AFTERNOON, shadow: 18, fogD: [30, 150],
    },
    {
      name: 'place 5 (shots 5-6): pull out of the builder, the site, the QUICKLIME sack and the steaming trough, over to the foreman and SOAK FIRST, back to the fresh wall',
      from: 18.63, to: 29.68,
      T: [18.63, 20.30, 21.90, 23.50, 24.70, 25.80, 26.80, 27.90, 28.75, 29.68],
      pos: [[-0.6, 1.5, 2.2], [-0.9, 1.9, 4.6], [-1.15, 1.5, 3.2], [0.25, 1.6, 3.3], [0.4, 1.8, 3.7], [2.9, 1.6, 3.4], [4.4, 1.75, 4.9], [4.6, 1.8, 4.5], [2.0, 1.7, 3.1], [1.3, 1.75, 2.6]],
      look: [[-0.7, 1.25, 0.2], [-0.6, 1.9, -0.8], [-1.05, 1.2, 0.1], [0.1, 1.4, 0.3], [0.15, 1.7, 0.3], [3.2, 1.4, 0.3], [4.55, 1.8, 0.0], [4.65, 1.85, 0.0], [1.7, 1.65, -1.1], [1.45, 1.7, -1.1]],
      focus: [2.0, 5.0, 3.2, 3.0, 3.4, 3.1, 4.8, 4.5, 4.0, 3.6], K: [7, 7, 7, 7, 7, 7, 7, 7, 7, 7], light: LIGHT.DAY, shadow: 18, fogD: [30, 150],
    },
    {
      name: 'place 9 (shot 12): the finished wall at sunset — the tag falls, push in on the builder and the lumps',
      from: 65.11, to: 68.76,
      T: [65.11, 66.60, 68.40],
      pos: [[-15.1, 1.6, 4.1], [-14.6, 1.65, 3.4], [-14.1, 1.7, 2.9]],
      look: [[-14.3, 1.85, -0.5], [-14.2, 1.8, -0.5], [-14.0, 1.75, -0.5]],
      focus: [4.4, 3.9, 3.4], K: [7, 6, 6], light: DUSK, shadow: 18, fogD: [30, 150],
    },
  ];
  return { g: SITE, update, shots };
}
