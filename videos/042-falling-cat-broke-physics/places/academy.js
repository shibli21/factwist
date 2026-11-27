// 042 place: the hall of the ACADEMY of Sciences, Paris, 1894. Blue-green panelled walls with cream pilasters and
// gilt, a red carpet, a green-baize table where four academicians sit facing us, a bust, a clock, tall curtained
// windows. Marey stands with a pointer beside his pictures: ten dark frames in a gilt rack, each holding a small
// model of the cat where it was in that picture. Frames 1 to 3: below the hands, back down, NOT turned. Then the body
// bends, turns over, and in frame 10 the feet point down. The sceptic peers along them with a magnifying glass.
//   flight 5 (CUT.s5)  "Marey showed his pictures to the Academy. In the first pictures the cat had left the hands
//                      without turning. Now watch the body between those frames. The sceptic would have to find his
//                      push somewhere in there."
// The fourth wall is missing: cameras stand at +z. The academicians are illustrative (no named people). Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, charMat, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeCat, fallPose, smooth } from '../cat.js';
import { beard, MAREY, SCEPTIC, HEAVY } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const MOOD_A = { ...sunAt(MOOD.ROOM, -35, 40), sunI: 2.2, envI: 1.05, exposure: 1.02 };
const ZB = -3.4, X0 = -4.6, X1 = 5.6, H = 4.6;
const BOARD = { z: -0.8, y0: 1.2, x0: 0.1, n: 10, fw: 0.36, gap: 0.03, fh: 0.5 }; // the rack of frames
const fx = (i) => BOARD.x0 + i * (BOARD.fw + BOARD.gap) + BOARD.fw / 2;
// each frame: how far the righting has gone (s) and how far the cat has dropped (0..1 of the frame)
const S = [0, 0, 0.03, 0.15, 0.3, 0.46, 0.62, 0.78, 0.92, 1];
const DROP = S.map((_, i) => (i / 9) ** 2);

export function buildAcademy() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const timed = [];
  const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

  // ---- shell: parquet, a red carpet, panelled walls, pilasters, cornice ----
  const fl = F.parquetTex('#9a6034', 13).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(7, 5); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(X1 - X0 + 1, 9), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0.5, 0, 0.5], cast: false }));
  g.add(at(F.rug(6.5, 3.2, { seed: 9, field: '#8a2a2e', border: '#2f3f5f', cream: '#e0c890' }), 0.2, 0.004, -0.2));
  const wall = matte('#5f8a8e', 0.9), cream = paint('#efe4c8', { roughness: 0.5, clearcoat: 0.3 }), gilt = brass(0.3);
  g.add(box(X0, X1, 0, H, ZB - 0.2, ZB, wall), box(X0 - 0.2, X0, 0, H, ZB, 2.5, wall), box(X1, X1 + 0.2, 0, H, ZB, 2.5, wall));
  g.add(box(X0, X1, 0, 1.0, ZB, ZB + 0.05, F.wood('#5a3420', 101, 0.4, 0.5)), box(X0, X1, 0.98, 1.06, ZB, ZB + 0.1, gilt));
  g.add(box(X0, X1, H - 0.3, H, ZB, ZB + 0.25, cream), box(X0, X1, H - 0.36, H - 0.3, ZB, ZB + 0.2, gilt));
  for (let x = X0 + 0.6; x < X1; x += 1.7) g.add(box(x - 0.18, x + 0.18, 1.06, H - 0.36, ZB, ZB + 0.12, cream), box(x - 0.22, x + 0.22, H - 0.62, H - 0.36, ZB, ZB + 0.16, gilt));
  // the name over the table, a clock, framed portraits (our own: plain silhouettes), a bust on a plinth
  g.add(M(new THREE.PlaneGeometry(3.4, 0.42), mapped(F.labelTex(['ACADÉMIE DES SCIENCES'], { w: 1024, h: 128, bg: '#1f3a3e', fg: '#f2c86a', border: '#c9a44a' }), 0.3, { metalness: 0.3 }), { at: [-2.1, 3.55, ZB + 0.14], cast: false }));
  const clock = F.wallClock(0.32);
  at(clock, 1.2, 3.4, ZB + 0.12);
  g.add(clock);
  const portrait = (c, w, h) => { c.fillStyle = '#3a2e2a'; c.fillRect(0, 0, w, h); const gr = c.createRadialGradient(w / 2, h * 0.4, 10, w / 2, h * 0.4, w * 0.7); gr.addColorStop(0, '#8a6a4a'); gr.addColorStop(1, '#2a201c'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#1c1614'; c.beginPath(); c.arc(w / 2, h * 0.38, w * 0.18, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(w / 2, h * 0.9, w * 0.38, h * 0.28, 0, 0, 6.283); c.fill(); c.fillStyle = '#efe4c8'; c.fillRect(w * 0.46, h * 0.6, w * 0.08, h * 0.12); };
  for (const x of [-3.6, -0.6, 3.0, 4.7]) { const p = F.framed(0.7, 0.9, portrait, { gilt: true, seed: Math.round(x * 3) }); at(p, x, 2.35, ZB + 0.14); g.add(p); }
  const bust = G(M(rbox(0.5, 1.1, 0.5, 0.02), paint('#d9d0be', { roughness: 0.35 }), { at: [0, 0.55, 0] }), M(new THREE.SphereGeometry(0.2, 20, 16), paint('#ece6da', { roughness: 0.3 }), { at: [0, 1.5, 0] }), M(lathe([[0.3, 0], [0.26, 0.15], [0.12, 0.3], [0, 0.32]], 20), paint('#ece6da', { roughness: 0.3 }), { at: [0, 1.12, 0] }));
  g.add(at(bust, -4.0, 0, -1.6));
  // tall windows with drapes in the left wall
  for (const z of [-1.8, 0.6]) {
    g.add(M(new THREE.PlaneGeometry(1.2, 2.6), new THREE.MeshBasicMaterial({ color: '#f4e4c0', fog: false }), { at: [X0 + 0.01, 2.2, z], rot: [0, Math.PI / 2, 0], cast: false }));
    for (const s of [-1, 1]) g.add(M(rbox(0.12, 3.1, 0.45, 0.04), paint('#7a2a2e', { roughness: 0.7, clearcoat: 0.1 }), { at: [X0 + 0.1, 2.1, z + s * 0.75] }));
  }
  const chandelier = F.pendant({ drop: 1.2, r: 0.3 });
  at(chandelier, 0.0, H, 0.2);
  g.add(chandelier);

  // ---- the academicians' table: green baize, inkwells, papers, a bell, a carafe ----
  const TBL = { x: -2.2, z: -2.0, w: 3.2 };
  g.add(M(rbox(TBL.w, 0.06, 0.9, 0.01), F.wood('#5a3420', 102, 0.4, 0.5), { at: [TBL.x, 0.78, TBL.z] }));
  g.add(M(new THREE.BoxGeometry(TBL.w + 0.04, 0.72, 0.94), matte('#2f6a46', 0.95), { at: [TBL.x, 0.42, TBL.z] }));
  for (let i = 0; i < 4; i++) {
    const x = TBL.x - 1.2 + i * 0.8;
    g.add(at(F.inkwell(), x + 0.2, 0.81, TBL.z + 0.15), at(F.paperStack({ seed: 20 + i, h: 0.03 }), x - 0.05, 0.81, TBL.z + 0.2, 0.1 * i));
  }
  const bell = G(M(lathe([[0, 0], [0.07, 0], [0.06, 0.03], [0.04, 0.08], [0.012, 0.1], [0.012, 0.14], [0, 0.15]], 18), brass(0.15)));
  g.add(at(bell, TBL.x + 0.15, 0.81, TBL.z + 0.3));
  g.add(at(G(M(lathe([[0, 0], [0.06, 0], [0.07, 0.12], [0.03, 0.22], [0.03, 0.27], [0, 0.27]], 18), glass('#d8ecf0', 0.45))), TBL.x - 0.5, 0.81, TBL.z + 0.32));
  // four academicians, seated behind the table, facing us
  const ACAD = [
    { costume: { kind: 'suit', jacket: '#2a2e3e', tie: '#c9a44a' }, hair: 'short', hairColor: '#e8e4dc', glasses: true },
    { costume: { kind: 'suit', jacket: '#3a2e2a', tie: '#7a2a2e' }, hair: 'bald', moustache: true },
    { costume: { kind: 'suit', jacket: '#2f3f2f', tie: '#c9a44a' }, hair: 'side', hairColor: '#9a948c', wrinkles: true },
    { costume: { kind: 'suit', jacket: '#3f3a4a', tie: '#2f6a8a' }, hair: 'short', hairColor: '#5a4030', glasses: true, moustache: true },
  ];
  const acad = ACAD.map((look, i) => {
    const x = TBL.x - 1.2 + i * 0.8;
    g.add(at(F.sideChair({ seat: 0.5, pad: '#7a2a2e' }), x, 0, TBL.z - 0.65));
    const r = cast.add('a' + i, makeStickman(look), { at: [x, 0, TBL.z - 0.62], yaw: 0, face: i === 1 ? 'think' : 'calm' });
    r.at(-1).sit({ seat: 0.52, lean: 0.06 });
    if (i === 2 || i === 0) beard(r.actor, i === 0 ? '#e8e4dc' : '#9a948c');
    return r;
  });
  acad.forEach((r, i) => {
    r.at(-1).lookAt([-0.6, 1.5, -0.2], { dur: W.first - 0.2 + 1 });
    r.at(W.first - 0.2 + i * 0.1).lookAt([fx(1), 1.5, BOARD.z], { dur: 3 });
    r.at(W.between + i * 0.15).lookAt([fx(6), 1.5, BOARD.z], { dur: 6 });
  });
  acad[0].at(W.without).nod(2);
  acad[2].at(W.without + 0.2).face('wide', 1.5);
  acad[3].at(W.between).face('think');

  // ---- the pictures: ten frames in a gilt rack on two legs ----
  const rackW = BOARD.n * (BOARD.fw + BOARD.gap) + 0.12, rackX = BOARD.x0 + rackW / 2 - 0.06;
  const walnut = F.wood(F.WALNUT, 103, 0.35, 0.7);
  g.add(M(rbox(rackW + 0.1, BOARD.fh + 0.22, 0.08, 0.02), walnut, { at: [rackX, BOARD.y0 + BOARD.fh / 2, BOARD.z - 0.12] }));
  g.add(M(rbox(rackW + 0.14, 0.05, 0.22, 0.01), gilt, { at: [rackX, BOARD.y0 - 0.1, BOARD.z] }), M(rbox(rackW + 0.14, 0.05, 0.22, 0.01), gilt, { at: [rackX, BOARD.y0 + BOARD.fh + 0.1, BOARD.z] }));
  for (const x of [rackX - rackW / 2 + 0.2, rackX + rackW / 2 - 0.2]) {
    g.add(M(rbox(0.08, BOARD.y0, 0.08, 0.01), walnut, { at: [x, BOARD.y0 / 2, BOARD.z - 0.12] }));
    g.add(M(rbox(0.5, 0.05, 0.5, 0.01), walnut, { at: [x, 0.025, BOARD.z - 0.12] }));
  }
  const slate = canvasTex(128, 192, (c, w, h) => { c.fillStyle = '#323a5a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(200,210,236,0.35)'; c.lineWidth = 2; for (let y = 0; y < h; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } });
  const numTex = (n) => canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#efe4c8'; c.beginPath(); c.arc(32, 32, 30, 0, 6.283); c.fill(); c.fillStyle = '#2a2026'; c.font = `38px ${HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 32, 34); });
  const skinM = charMat({ color: '#f0d7b8', tone: 0.9 });
  for (let i = 0; i < BOARD.n; i++) {
    const x = fx(i), y = BOARD.y0 + BOARD.fh / 2;
    g.add(M(new THREE.BoxGeometry(BOARD.fw, BOARD.fh, 0.01), mapped(slate, 0.9), { at: [x, y, BOARD.z - 0.08], cast: false }));
    for (const s of [-1, 1]) {
      g.add(M(rbox(0.025, BOARD.fh + 0.03, 0.06, 0.006), gilt, { at: [x + s * BOARD.fw / 2, y, BOARD.z - 0.05] }));
      g.add(M(rbox(BOARD.fw + 0.03, 0.025, 0.06, 0.006), gilt, { at: [x, y + s * BOARD.fh / 2, BOARD.z - 0.05] }));
    }
    g.add(M(new THREE.CircleGeometry(0.035, 20), mapped(numTex(i + 1), 0.6), { at: [x - BOARD.fw / 2 + 0.05, BOARD.y0 + 0.05, BOARD.z - 0.02], cast: false }));
    // the cat in this picture
    const c = makeCat({ L: 0.19, lite: true });
    const p = fallPose(S[i]);
    c.fall({ ...p, hold: i === 0 ? 1 : i === 1 ? 0.5 : 0 });
    c.g.rotation.y = Math.PI / 2;
    c.tail[0].scale.setScalar(0.55);
    c.g.position.set(x, BOARD.y0 + BOARD.fh - 0.15 - DROP[i] * (BOARD.fh - 0.28), BOARD.z - 0.02);
    g.add(c.g);
    // the hands in the first pictures: letting go, then above and apart
    if (i < 3) for (const s of [-1, 1]) {
      const h = ink(M(new THREE.SphereGeometry(0.022, 12, 10), skinM, { at: [x + s * (0.05 + i * 0.025), BOARD.y0 + BOARD.fh - 0.03 + i * 0.004, BOARD.z - 0.02] }), 0.005);
      g.add(h);
      g.add(M(new THREE.CylinderGeometry(0.004, 0.004, 0.06, 6), new THREE.MeshBasicMaterial({ color: '#130c10' }), { at: [x + s * (0.05 + i * 0.025), BOARD.y0 + BOARD.fh + 0.005, BOARD.z - 0.02] }));
    }
  }

  // ---- Marey with his pointer at the left end; the sceptic with a magnifying glass at the right end ----
  const marey = cast.add('marey', makeStickman(MAREY), { at: [-0.55, 0, -0.35], yaw: 0.55, face: 'calm' });
  beard(marey.actor);
  const ptr = F.pointer(0.7);
  g.add(ptr);
  cast.attach(ptr, -10, marey.actor.sockets.handR, { pos: [0, 0, 0.02], rot: [1.2, 0, 0] });
  marey.at(-1).carry({ hand: 'R', carry: [0.4, -0.4, 0.45] });
  marey.at(-1).lookAt([0.8, 1.6, 4], { dur: W.showed + 0.8 + 1 });
  marey.at(W.marey2).says(1.6).face('smug', 1.5);
  marey.at(W.first - 0.3).point([fx(0), 1.5, BOARD.z], { hand: 'R', hold: 1.3 }).lookAt([fx(0), 1.5, BOARD.z], { dur: 2.2 });
  marey.at(W.hands2 - 0.3).point([fx(2), 1.45, BOARD.z], { hand: 'R', hold: 1.4 });
  marey.at(W.without + 0.2).lookAt([1.5, 1.6, 4], { dur: 3 }).face('happy').says(0.8);
  const SC = [fx(9) + 0.7, 0, BOARD.z + 0.45];
  const sc = cast.add('sceptic', makeStickman(SCEPTIC), { at: SC, yaw: -1.2, face: 'think' });
  const mag = G(ink(M(new THREE.TorusGeometry(0.06, 0.01, 8, 24), brass(0.2)), 0.006), M(new THREE.CircleGeometry(0.06, 24), glass('#d8ecf0', 0.35), { cast: false }), ink(M(cyl(0.012, 0.14, 8), matte('#5a3420', 0.5), { at: [0, -0.13, 0] }), 0.006));
  g.add(mag);
  cast.attach(mag, -10, sc.actor.sockets.handR, { pos: [0, 0.1, 0.04], rot: [0, 0, 0] });
  sc.at(-1).carry({ hand: 'R', carry: [0.3, -0.25, 0.5] });
  sc.at(-1).lookAt([fx(8), 1.45, BOARD.z], { dur: 100 });
  sc.at(W.sceptic2 - 0.2).reach([fx(8) + 0.05, 1.5, BOARD.z + 0.3], { hand: 'R', hold: 1.2, in: 0.3 });
  sc.at(W.find - 0.2).reach([fx(9) + 0.0, 1.45, BOARD.z + 0.3], { hand: 'R', hold: 0.9, in: 0.3 });
  sc.at(W.push).lookAt([fx(9) + 0.3, 1.6, 3.0], { dur: 2 }).face('worried').shrug(1.0);

  const stars = glint([{ at: [-0.6, 1.0, -0.2], size: 0.35, t0: 31.2 }, { at: [rackX, BOARD.y0 + BOARD.fh + 0.12, BOARD.z + 0.1], size: 0.5, t0: W.first }, { at: [TBL.x + 0.15, 0.92, TBL.z + 0.3], size: 0.35, t0: 30.6 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    // ONE flight: the academicians and Marey; in on the first frames; along the frames; to the sceptic and his lens
    { name: 'academy: the first pictures, no turn; the body between; where is the push?', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: MOOD_A, shadow: 12, hazeD: 0.002,
      T: [CUT.s5, W.academy, W.first, W.without, W.between, W.find, CUT.s6],
      pos: [[-0.4, 2.3, 4.4], [-0.8, 1.9, 3.1], [0.35, 1.65, 1.0], [0.75, 1.6, 0.85], [1.9, 1.6, 0.85], [3.3, 1.8, 2.8], [3.45, 1.85, 3.1]],
      look: [[-1.4, 1.2, -1.6], [-1.1, 1.2, -1.2], [0.4, 1.45, -0.8], [0.75, 1.45, -0.8], [2.0, 1.45, -0.8], [4.0, 1.45, -0.4], [4.05, 1.45, -0.4]],
      fov: [38, 36, 30, 30, 32, 36, 36], focus: [6.1, 4.4, 1.8, 1.65, 1.65, 3.3, 3.6], K: 60, band: 0.06 },
  ];
  const labels = [
    ['NO TURN YET', { at: [fx(1) + 0.1, 1.32, BOARD.z + 0.05], from: W.without, to: W.between - 0.2, size: 0.05, icon: 'x' }],
    ['WHERE IS THE PUSH?', { at: [fx(9) + 0.3, 2.35, BOARD.z + 0.2], from: W.push, to: CUT.s6 - 0.05, size: 0.046 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
