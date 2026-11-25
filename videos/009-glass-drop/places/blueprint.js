// 009, place: blueprint stage (x = 200): the giant cross-section of the drop. Built in world coordinates (origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, woodTex, signTex, hullMat, plasterTex, brickTex,
  Batch, boxMesh, stoneTex, ironTex,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import {
  W, TAU, clamp01, smooth, lerp, pop, V3, TM, label, makePuffs, makeBurst, PROFILE, HEAD_C, TAIL_TOP, TIP_FROM, dropLathe, GLASS, makeDrop, dropShape, floorTex, boardTex,
  makePlace,
} from './layout.js';

export function buildBlueprint() {
  // =============================================================================
  // BLUEPRINT STAGE (x = 200): the giant cross-section
  // =============================================================================
  const { p: BP, regChar, anims, update } = makePlace('blueprint');
  const BX = 200, Y0 = 0.4, HY = HEAD_C + Y0; // head centre at y = 2.0
  {
    const B = new Batch();
    B.box(toonMap(boardTex()), 12, 24, 0.14, BX, 5.0, -0.25, { noEdge: true });
    B.box(toon('#1b3350'), 40, 0.2, 30, BX, -7.1, 4, { noEdge: true });
    B.box(toon('#1f3a5c'), 40, 34, 0.3, BX, 5, -0.6, { noEdge: true });
    B.plane(label(['INSIDE THE DROP'], { w: 1024, h: 200, bg: '#1f3d4f', fg: '#f6efdc' }), 2.6, 0.5, BX, 0.62, -0.16);
    BP.add(B.build({ cast: false }));
  }
  const mk = (shape, color, z) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24), flat(color)); m.position.set(BX, Y0, z); BP.add(m); return m; };
  // outline, shell and tail (below the break), and the tail tip above it
  const BREAK_Y = 5.6;
  const clipBelow = dropShape(1, BREAK_Y), clipInk = dropShape(1, BREAK_Y);
  const inkM = new THREE.Mesh(new THREE.ShapeGeometry(clipInk, 24), flat(INK));
  inkM.position.set(BX, Y0, -0.14); inkM.scale.set(1.07, 1, 1);
  BP.add(inkM);
  const inkBottom = new THREE.Mesh(new THREE.CircleGeometry(0.86, 28), flat(INK));
  inkBottom.position.set(BX, HY, -0.142);
  BP.add(inkBottom);
  const shell = mk(clipBelow, '#cfeff7', -0.13);
  const coreMat = new THREE.MeshBasicMaterial({ color: '#ffb347' });
  const coreG = new THREE.Group();
  const coreM = new THREE.Mesh(new THREE.ShapeGeometry(dropShape(0.74, 4.6), 24), coreMat);
  coreM.position.y = -HEAD_C;
  coreG.add(coreM);
  coreG.position.set(BX, HY, -0.12);
  BP.add(coreG);
  const tipG = new THREE.Group();
  {
    const a = new THREE.Mesh(new THREE.PlaneGeometry(0.14, TAIL_TOP - BREAK_Y), flat('#cfeff7')), b = new THREE.Mesh(new THREE.PlaneGeometry(0.24, TAIL_TOP - BREAK_Y + 0.06), flat(INK));
    a.position.set(0, (TAIL_TOP - BREAK_Y) / 2, 0.005); b.position.set(0, (TAIL_TOP - BREAK_Y) / 2, 0);
    tipG.add(b, a);
    tipG.position.set(BX, BREAK_Y + Y0, -0.135);
    BP.add(tipG);
  }
  // squeezing arrows round the head
  const arrows = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + 0.3, grp = new THREE.Group(), s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(0.17, 0.2); s.lineTo(0.06, 0.2); s.lineTo(0.06, 0.52); s.lineTo(-0.06, 0.52); s.lineTo(-0.06, 0.2); s.lineTo(-0.17, 0.2); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), flat('#f5be32')), o = new THREE.Mesh(new THREE.ShapeGeometry(s), flat(INK));
    o.scale.set(1.25, 1.1, 1); o.position.set(0, -0.025, -0.004);
    grp.add(o, m);
    grp.rotation.z = a - Math.PI / 2;
    BP.add(grp);
    arrows.push({ grp, a });
  }
  const plaque = (lines, w, h, x, y, bg = '#f5be32', fg = INK) => {
    const p = new THREE.Group(), b = new Batch();
    b.box(flat(INK), w + 0.1, h + 0.1, 0.05, 0, 0, 0, { noEdge: true });
    b.plane(label(lines, { w: 900, h: Math.round(900 * h / w), bg, fg }), w, h, 0, 0, 0.03);
    p.add(b.build({ cast: false }));
    p.position.set(x, y, 0.1);
    BP.add(p);
    return p;
  };
  const pHot = plaque(['HOT CORE'], 1.0, 0.3, BX, HY - 0.05, '#fbf6e6');
  const pShell = plaque(['HARD SHELL'], 1.25, 0.3, BX + 1.3, HY + 1.05, '#fbf6e6');
  const p50 = plaque(['50 TONS', 'PER SQ INCH'], 1.5, 0.74, BX + 1.2, 3.85);
  const pWeak = plaque(['WEAK POINT'], 1.3, 0.34, BX + 1.05, 6.25 + Y0, '#e8392c', '#fff6e6');
  const pMph = plaque(['4,000 MPH'], 1.7, 0.54, BX + 1.15, 4.85);
  // a crack that tries to open at the head and is pressed shut
  const zig = (pts, wdt = 0.05) => {
    const grp = new THREE.Group();
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(len + 0.02, wdt), flat(INK));
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
      m.rotation.z = Math.atan2(y1 - y0, x1 - x0);
      grp.add(m);
    }
    return grp;
  };
  const crack1 = zig([[-0.8, 0.02], [-0.6, 0.1], [-0.46, -0.04], [-0.3, 0.06], [-0.16, 0]], 0.06);
  crack1.position.set(BX, HY, -0.1);
  BP.add(crack1);
  const tapHammer = new THREE.Group();
  {
    const b = new Batch();
    b.cyl(toonMap(woodTex('#a9794d', 6, 1)), 0.035, 0.04, 0.9, -0.45, 0, 0, { rz: Math.PI / 2, seg: 8, hull: 0.012, noEdge: true });
    b.box(toonMap(ironTex('#8f9aa4', 9)), 0.26, 0.42, 0.22, 0, 0, 0, { hull: 0.015 });
    tapHammer.add(b.build({ cast: false }));
    BP.add(tapHammer);
  }
  // the crack web that races from the tail to the head
  const web = [];
  {
    const r = rng(17);
    let y = BREAK_Y, x = 0;
    while (y > 0.95) {
      const ny = y - (0.16 + r() * 0.16), rad = PROFILE.reduce((acc, [py, pr], i) => (i && y <= py && y >= PROFILE[i - 1][0] ? lerp(PROFILE[i - 1][1], pr, (y - PROFILE[i - 1][0]) / (py - PROFILE[i - 1][0])) : acc), 0.06);
      const nx = (r() - 0.5) * rad * 1.1;
      const seg = zig([[x, y], [nx, ny]], 0.035);
      seg.position.set(BX, Y0, -0.1);
      BP.add(seg);
      web.push({ m: seg, y });
      if (rad > 0.2) for (const sgn of [-1, 1]) {
        const br = zig([[nx, ny], [nx + sgn * rad * (0.5 + r() * 0.4), ny - 0.1 + r() * 0.3]], 0.03);
        br.position.set(BX, Y0, -0.1);
        BP.add(br);
        web.push({ m: br, y: ny });
      }
      x = nx; y = ny;
    }
  }
  const shatter = makeBurst(BP, 60, '#eaf7ff', 0.05, 71, { spread: 2.6, up: 1.6, life: 1.2 });
  const cHotB = new THREE.Color('#ffb347'), cWarm = new THREE.Color('#ffd9a8');
  anims.push((t) => {
    const show = (p, at, until = 1e9) => { const u = pop((t - at) / 0.25) * (t < until ? 1 : 1 - smooth((t - until) / 0.25)); p.visible = u > 0.01; p.scale.setScalar(u); };
    show(pHot, W.hot - 0.1, W.squeezed - 0.4); show(pShell, W.inward - 0.75, W.squeezed - 0.4); show(p50, W.fifty); show(pWeak, W.weak - 0.1, W.cracksRace + 0.4); show(pMph, W.fourThousand);
    const sh = smooth((t - W.shrinks + 0.1) / 1.3);
    coreG.scale.setScalar(1 - 0.12 * sh + 0.008 * Math.sin(t * 6) * (1 - sh));
    coreMat.color.copy(cHotB).lerp(cWarm, sh);
    const boom = t > W.fourThousand + 0.75;
    const sq = smooth((t - W.inward + 0.5) / 0.5), pulse = t > W.squeezed - 0.2 ? 0.07 * Math.abs(Math.sin((t - W.squeezed) * 6)) : 0;
    arrows.forEach(({ grp, a }) => {
      const rad = lerp(1.75, 0.92, sq) - pulse;
      grp.visible = sq > 0.02 && !boom && t < W.weak + 0.3;
      grp.position.set(BX + Math.cos(a) * rad, HY + Math.sin(a) * rad, 0.02);
    });
    // hammer tap and the crack that cannot open
    const tap = t - W.crack - 0.25, on = t > W.crack - 0.5 && t < W.tight + 0.5;
    tapHammer.visible = on;
    const sw = tap < 0 ? lerp(0.9, 0, Math.pow(clamp01((tap + 0.3) / 0.3), 2)) : Math.min(0.9, 0.5 * smooth(tap / 0.3) + 0.4 * smooth((tap - 1.2) / 0.6));
    tapHammer.position.set(BX - 0.94 - sw * 1.0, HY + 0.02 + sw * 0.3, 0.15);
    tapHammer.rotation.z = -sw * 0.5;
    const open = smooth(tap / 0.12) * (1 - smooth((tap - 0.5) / 1.3));
    crack1.visible = tap > 0 && open > 0.02;
    crack1.scale.set(open, 0.4 + open, 1);
    crack1.position.x = BX - 0.8 * (1 - open);
    // the tail breaks; cracks race down
    const br = t - W.breakIt - 0.1;
    tipG.rotation.z = br > 0 ? -1.2 * Math.min(1, br * 4) : 0;
    tipG.position.x = BX + (br > 0 ? 0.35 * Math.min(1, br * 3) : 0);
    tipG.position.y = BREAK_Y + Y0 + (br > 0 ? 0.3 * Math.min(1, br * 3) - 2.0 * Math.max(0, br - 0.3) ** 2 : 0);
    tipG.visible = br < 1.2;
    const front = lerp(BREAK_Y, 0.8, clamp01((t - W.cracksRace + 0.1) / 1.2));
    for (const w of web) w.m.visible = t > W.cracksRace - 0.1 && w.y >= front && !boom;
    for (const m of [inkM, inkBottom, shell, coreG]) m.visible = !boom;
    shatter(W.fourThousand + 0.75, t, BX, HY + 1.0, 0.1, 0.05);
  });
  const shots = [
    {
      name: 'place 5 (shots 9-10): the giant cross-section — the core shrinks, arrows squeeze, 50 TONS; a crack is pressed shut; up the tail, the break, cracks race down, pull back for 4,000 MPH',
      from: 42.50, to: 61.50,
      T: [42.50, 44.40, 46.50, 48.20, 50.20, 52.40, 53.80, 55.40, 56.70, 58.00, 59.60, 61.50],
      pos: [[200.0, 2.3, 3.6], [200.0, 2.4, 4.6], [200.2, 2.3, 4.7], [200.0, 2.1, 4.5], [200.2, 2.7, 4.9], [199.9, 2.1, 4.5], [199.85, 2.0, 4.2], [200.1, 3.8, 5.6], [200.2, 6.0, 4.6], [200.2, 6.2, 4.4], [200.2, 4.0, 6.8], [200.2, 3.4, 6.4]],
      look: [[200.0, 2.3, 0.0], [200.0, 2.4, 0.0], [200.2, 2.3, 0.0], [200.0, 2.1, 0.0], [200.2, 2.7, 0.0], [199.9, 2.1, 0.0], [199.85, 2.0, 0.0], [200.1, 3.8, 0.0], [200.2, 6.0, 0.0], [200.2, 6.2, 0.0], [200.2, 4.0, 0.0], [200.2, 3.5, 0.0]],
      focus: [3.6, 4.6, 4.7, 4.5, 4.9, 4.5, 4.2, 5.6, 4.6, 4.4, 6.8, 6.4], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 120],
    },
  ];
  return { g: BP, update, shots };
}
