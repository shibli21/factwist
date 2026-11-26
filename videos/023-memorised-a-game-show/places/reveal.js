// 023 place: the REVEAL. A dark showroom where the board is shown as a model, in ONE flight (CUT.s8):
//   the board's frame turns to x-ray, the light hops round and leaves its trail (never random); five coloured paths
//   arc from tile to tile, a puck running each loop (five fixed paths); squares 4 and 8 push out, gold, with a coin
//   over each (cash plus another spin); Larson at a podium in front presses without even looking, and square 4 lights.
// Local space: floor y = 0, the board stands at the origin facing +z; the camera side is +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { sparks, glint } from '@kit/toy/fx.js';
import { xray } from '@kit/toy/labels.js';
import { makeStickman, makeCast, back } from '@kit/actor';
import { makeBoard, makePodium, lightAt, tileXY, PATTERNS, FONT, POD } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const STAGE = {
  sunDir: dir(20, 50), sun: '#dfe8ff', sunI: 3.0,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.02, sat: 1.08,
};
const COLS = ['#ff5a5a', '#5ad0ff', '#ffd25a', '#7aff8a', '#d07aff'];
const HOPS = 4; // hops shown of each path
const PODIUM = [0.75, 0, 3.4];
const PRESS = W.press2 - 0.05;

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy panels; a far dark wall
  g.add(M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 30), matte('#0b1024', 1), { at: [0, 15, -10], cast: false }));
  // a round plinth under the board
  g.add(M(lathe([[0, 0], [3.6, 0], [3.6, 0.12], [3.4, 0.22], [0, 0.22]], 64), paint('#22346a', { roughness: 0.2 })), M(new THREE.TorusGeometry(3.6, 0.05, 10, 96), brass(0.18), { at: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] }));

  // ---- the board: its frame in x-ray, the tiles solid ----
  const board = makeBoard();
  board.g.position.y = 0.22;
  g.add(board.g);
  const tileSet = new Set(board.tiles.map((t) => t.g));
  const frameParts = new THREE.Group();
  for (const c of [...board.g.children]) if (!tileSet.has(c) && !c.isInstancedMesh) { board.g.remove(c); frameParts.add(c); }
  board.g.add(frameParts);
  const xmat = xray(frameParts, '#59d8ff', { gain: 0.9, fill: 0.05 });
  const T = (n, dz = 0.12) => { const [x, y] = tileXY(n); return new THREE.Vector3(x, y + 0.22, dz); };

  // ---- the five paths: glowing tubes that arc from tile to tile, each with a running puck ----
  const paths = PATTERNS.map((pat, p) => {
    const pts = [];
    for (let k = 0; k <= HOPS; k++) {
      const a = T(pat[k], 0.25 + p * 0.1), b = T(pat[(k + 1) % 16], 0.25 + p * 0.1);
      pts.push(a);
      if (k < HOPS) pts.push(a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 0, 0.35 + 0.1 * p)));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4);
    const geo = new THREE.TubeGeometry(curve, HOPS * 24, 0.03, 8, false);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(COLS[p]).multiplyScalar(2.6), transparent: true, fog: false });
    const tube = M(geo, mat, { cast: false });
    g.add(tube);
    const puck = M(new THREE.SphereGeometry(0.09, 14, 10), glow(COLS[p], 5), { cast: false });
    g.add(puck);
    return { tube, geo, curve, puck, mat, n: geo.index.count };
  });
  const PATH_T = (p) => W.fiveFixed - 0.1 + p * 0.22; // each path draws in
  // the trail left by the hopping light, before the five paths (path 1's first hops)
  const trailCurve = paths[0].curve;
  timed.push((t) => {
    paths.forEach((P, p) => {
      const draw = p === 0 ? Math.max(clamp01((t - W.lights2) / 1.4) * 0.6, clamp01((t - PATH_T(p)) / 0.35)) : clamp01((t - PATH_T(p)) / 0.35);
      P.tube.visible = draw > 0.001;
      P.mat.opacity = 1 - 0.88 * clamp01((t - W.twoSquares) / 0.4); // the paths dim so the two squares stand out
      P.geo.setDrawRange(0, Math.floor((P.n * draw) / 6) * 6);
      const u = ((t - PATH_T(p)) * 0.16 + p * 0.13) % 1;
      P.puck.visible = t > PATH_T(p) + 0.35;
      if (P.puck.visible) P.puck.position.copy(P.curve.getPointAt(Math.max(0, u)));
    });
  });

  // ---- squares 4 and 8: pushed out, gold, a coin over each ----
  const halo = [4, 8].map((n) => {
    const grp = new THREE.Group(), p = T(n, 0.05);
    grp.position.copy(p);
    grp.add(M(new THREE.RingGeometry(0.62, 0.78, 40), glow('#ffd25a', 3.2), { cast: false }));
    const coin = new THREE.Group();
    coin.add(M(cyl(0.26, 0.05, 32), brass(0.12), { rot: [Math.PI / 2, 0, 0] }));
    coin.add(M(new THREE.PlaneGeometry(0.36, 0.36), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#7a3a10'; c.font = FONT(96); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', w / 2, h / 2 + 6); }), transparent: true }), { at: [0, 0, 0.03], cast: false }));
    coin.position.set(0.95, 0.15, 0.6);
    grp.add(coin);
    g.add(grp);
    return { grp, coin, n };
  });
  timed.push((t) => {
    halo.forEach((h, i) => {
      const k = back(clamp01((t - (W.twoSquares + i * 0.2)) / 0.3));
      h.grp.visible = k > 0.01;
      h.grp.scale.setScalar(Math.max(0.01, k));
      const ck = back(clamp01((t - (W.cash2 + i * 0.15)) / 0.3));
      h.coin.visible = ck > 0.01;
      h.coin.scale.setScalar(Math.max(0.01, ck));
      h.coin.rotation.y = t * 3 + i;
      const tl = board.tiles[h.n - 1];
      tl.g.position.z = 0.45 * k;
    });
  });

  // ---- Larson at a podium in front: he presses without looking ----
  const pod = makePodium({ color: '#c8262c', names: ['MICHAEL'] });
  at(pod.g, PODIUM[0], 0, PODIUM[2], 0);
  g.add(pod.g);
  const cast = makeCast(g);
  const larson = cast.add('larson', makeStickman({ costume: { kind: 'plain', color: '#3f8fc0', button: '#f4efe2' }, hair: 'side', hairColor: '#4a3020' }), { at: [PODIUM[0], 0, PODIUM[2] - 0.5], yaw: 0, face: 'smug' });
  const BTN = [PODIUM[0], POD.h + 0.12, PODIUM[2] - 0.02];
  larson.at(-10).lookAt([2.6, 1.8, 9.5]);
  larson.at(W.knew - 0.3).face('smug').nod(1);
  larson.at(PRESS - 0.3).tap(BTN, [PRESS], { hand: 'R', after: 0.4 });
  for (const [x, c] of [[-3, '#59d8ff'], [3, '#ffd25a']]) { const pl = new THREE.PointLight(c, 3, 9, 2); pl.position.set(x, 4, 3); g.add(pl); } // every place has two point lights
  const sp = sparks();
  g.add(sp.g);
  sp.burst(PRESS + 0.04, T(4, 0.7).toArray(), { count: 16, speed: 3, life: 0.5, streak: 0.05, dir: [0, 0.3, 1], cone: 0.9, seed: 2 });
  const stars = glint([{ at: T(4, 0.8).toArray(), size: 1.2, t0: PRESS + 0.05 }, { at: T(8, 0.8).toArray(), size: 0.9, t0: W.twoSquares + 0.4 }]);
  g.add(stars.g);
  timed.push((t) => { sp.update(t); stars.update(t); });

  const STOPS = [{ at: PRESS + 0.02, n: 4, hold: 9 }];
  const shots = [{
    name: 'reveal: five fixed paths, two squares always pay', from: CUT.s8, to: CUT.s9, in: 'flash', mood: STAGE, shadow: 12, hazeD: 0.01,
    T: [CUT.s8, W.never, W.paths, W.always, W.knew - 0.2, CUT.s9],
    pos: [[0.6, 4.3, 13.0], [2.4, 4.5, 11.0], [5.0, 4.6, 9.6], [4.4, 4.8, 8.6], [2.9, 2.1, 8.2], [2.6, 2.0, 7.4]],
    look: [[0, 4.1, 0], [0.2, 4.1, 0.3], [0.1, 4.0, 0.5], [1.6, 4.8, 0.4], [0.9, 2.0, 2.2], [0.85, 1.9, 2.4]],
    fov: [40, 38, 36, 36, 34, 32], focus: [13, 10.9, 10.2, 8.6, 6.5, 5.6], K: 50, band: 0.05,
  }];
  const labels = [
    ['NOT RANDOM', { at: [0, 8.9, 0.5], from: W.never - 0.05, to: W.fiveFixed - 0.15, icon: 'x', rim: '#ff6b5a', size: 0.06 }],
    ['5 FIXED PATHS', { at: [0, 8.9, 0.5], from: W.fiveFixed, to: W.twoSquares - 0.1, size: 0.06 }],
    ['SQUARE 4', { at: T(4, 0.6).add(new THREE.Vector3(-1.25, -0.35, 0)).toArray(), from: W.twoSquares, to: W.knew - 0.3, icon: 'tick', size: 0.05 }],
    ['SQUARE 8', { at: T(8, 0.6).add(new THREE.Vector3(-1.25, 0.35, 0)).toArray(), from: W.twoSquares + 0.2, to: W.knew - 0.3, icon: 'tick', size: 0.05 }],
    ['CASH + SPIN', { at: T(6, 0.9).add(new THREE.Vector3(-1.1, -0.55, 0)).toArray(), from: W.cash2 - 0.05, to: W.knew - 0.3, rim: '#ffd25a', size: 0.055 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      board.update(t, lightAt(t, { pattern: 0, stops: STOPS, t0: CUT.s8 }));
      xmat.uniforms.uGain.value = 0.9 + 0.25 * Math.sin(t * 2);
      pod.update(t, { pressT: [PRESS], score: '$110,237' });
      for (const f of timed) f(t);
      cast.update(t);
    },
    events: () => cast.events(),
  };
}
