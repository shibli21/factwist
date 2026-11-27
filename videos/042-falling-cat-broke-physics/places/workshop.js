// 042 place: Marey's WORKSHOP in Paris, 1894. A plaster room with panelling, a tall window on the Paris rooftops and
// the Eiffel Tower, shelves of plate boxes and bottles, framed motion studies (our own drawings of a bird and a
// horse), and in the middle the camera on its tripod, shutter disc toward us. Marey turns the crank; a film strip of
// pictures slides out of the magazine along a brass rail, the falling cat on it frame after frame.
//   flight 2 (CUT.s2)  "You see, in Paris in 1894, Etienne-Jules Marey had a camera that could take one picture after
//                      another fast enough to catch a falling cat."
// The fourth wall is missing: every camera stands at +z and looks toward -z. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeCat } from '../cat.js';
import { chronoCamera, beard, MAREY, HEAVY } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const MOOD_W = { ...sunAt(MOOD.ROOM, -28, 42), sunI: 2.3, envI: 1.0, exposure: 1.02 };
const X0 = -3.6, X1 = 3.6, ZB = -3.0, H = 3.6;
const WIN = { x: -1.4, w: 1.9, sill: 0.95, top: 3.05 };
const CAMP = [0.35, 0, -1.25]; // the camera, lens toward +z
const STRIP = { y: 1.6, z: -1.25, x0: 0.1, len: 2.3, h: 0.2 }; // the film runs out along -x from the magazine
const OUT0 = W.camera + 0.4, OUT1 = W.falling + 0.3; // when the strip slides out
const between = (t, a, b) => t >= a && t < b;
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// the film: ten frames of the falling cat, drawn pale on dark, sprocket holes along both edges
function filmTex() {
  return canvasTex(2300, 200, (c, w, h) => {
    c.fillStyle = '#2a2420'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d9cfb8';
    for (let x = 12; x < w; x += 34) { c.fillRect(x, 10, 16, 14); c.fillRect(x, h - 24, 16, 14); }
    const n = 10, fw = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * fw + 10, k = i / (n - 1);
      c.fillStyle = '#3a4466'; c.fillRect(x, 32, fw - 20, h - 64);
      c.save();
      c.beginPath(); c.rect(x, 32, fw - 20, h - 64); c.clip();
      // the cat: drops a little each frame; the first frames back down and not turning, then it turns over
      const turn = Math.PI * Math.min(1, Math.max(0, (k - 0.25) / 0.65));
      c.translate(x + (fw - 20) / 2, 58 + k * 70);
      c.rotate(Math.PI + turn);
      c.fillStyle = '#f5efe4'; c.strokeStyle = '#f5efe4'; c.lineCap = 'round'; c.lineWidth = 7;
      c.beginPath(); c.ellipse(0, 0, 58, 20, 0.25 * Math.sin(k * TAU), 0, TAU); c.fill();
      c.beginPath(); c.arc(58, -6, 17, 0, TAU); c.fill();
      for (const lx of [-40, -26, 26, 40]) { c.beginPath(); c.moveTo(lx, 12); c.lineTo(lx, 36); c.stroke(); }
      c.beginPath(); c.moveTo(-56, -4); c.quadraticCurveTo(-90, -24, -96, -44); c.stroke();
      c.restore();
      if (i < 2) { // the hands at the top of the first two frames, just letting go
        c.fillStyle = '#f0d7b8';
        for (const hx of [-30, 30]) { c.beginPath(); c.arc(x + (fw - 20) / 2 + hx, 44, 12, 0, TAU); c.fill(); }
      }
    }
    c.font = `22px ${HEAVY}`; c.fillStyle = '#d9cfb8';
    for (let i = 0; i < n; i++) c.fillText(String(i + 1), i * fw + 16, h - 34);
  });
}
// our own motion studies for the walls
function birdStudy(c, w, h) {
  c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#2a2430';
  for (let i = 0; i < 6; i++) {
    const x = 30 + i * (w - 60) / 6 + 20, y = h * 0.5 + Math.sin(i * 1.1) * 10, up = Math.cos(i * 1.05) * 26;
    c.beginPath(); c.ellipse(x, y, 16, 7, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(x - 6, y); c.quadraticCurveTo(x - 4, y - up, x + 8, y - up * 1.2); c.lineTo(x + 6, y); c.fill();
  }
  c.font = `20px ${F.TYPE}`; c.fillText('VOL DE L\'OISEAU', 24, h - 18);
}
function horseStudy(c, w, h) {
  c.fillStyle = '#e9dfc6'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#3a2e2a'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const x = 40 + i * (w - 60) / 4, y = h * 0.45, s = Math.sin(i * 1.6);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 50, y); c.stroke();
    c.beginPath(); c.moveTo(x + 50, y); c.lineTo(x + 64, y - 18); c.stroke();
    for (const [lx, a] of [[4, s], [12, -s], [42, -s], [50, s]]) { c.beginPath(); c.moveTo(x + lx, y); c.lineTo(x + lx + a * 12, y + 34); c.stroke(); }
  }
  c.font = `20px ${F.TYPE}`; c.fillStyle = '#3a2e2a'; c.fillText('LE GALOP', 24, h - 18);
}
// Paris through the window: sky, zinc roofs and chimneys, cream facades
function parisTex() {
  return canvasTex(1024, 768, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#8fb2d4'); sky.addColorStop(0.65, '#f1dcb6'); sky.addColorStop(1, '#e8c9a0');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    // the Eiffel Tower, hazy in the distance
    c.fillStyle = '#9a8c9a';
    const tx = w * 0.47, tb = h * 0.6, th = h * 0.34;
    c.beginPath(); c.moveTo(tx - th * 0.2, tb); c.quadraticCurveTo(tx - th * 0.05, tb - th * 0.45, tx - th * 0.012, tb - th * 0.92); c.lineTo(tx + th * 0.012, tb - th * 0.92); c.quadraticCurveTo(tx + th * 0.05, tb - th * 0.45, tx + th * 0.2, tb); c.lineTo(tx + th * 0.12, tb); c.quadraticCurveTo(tx, tb - th * 0.16, tx - th * 0.12, tb); c.closePath(); c.fill();
    c.fillRect(tx - th * 0.11, tb - th * 0.3, th * 0.22, th * 0.025); c.fillRect(tx - th * 0.06, tb - th * 0.55, th * 0.12, th * 0.02);
    c.fillRect(tx - 2, tb - th * 1.02, 4, th * 0.12);
    const r = rng(5);
    for (let row = 0; row < 3; row++) {
      const base = h * (0.58 + row * 0.14), tone = ['#c8b8a8', '#d8c6ae', '#e6d4b8'][row], roof = ['#8a93a6', '#7a8396', '#6a7286'][row];
      for (let x = -20; x < w; ) {
        const bw = 70 + r() * 110, bh = 60 + r() * 90 + row * 20;
        c.fillStyle = tone; c.fillRect(x, base - bh, bw, h);
        c.fillStyle = roof; c.beginPath(); c.moveTo(x - 4, base - bh); c.lineTo(x + 10, base - bh - 34); c.lineTo(x + bw - 10, base - bh - 34); c.lineTo(x + bw + 4, base - bh); c.fill();
        c.fillStyle = '#b06a4a'; c.fillRect(x + bw * 0.3, base - bh - 52, 12, 22);
        c.fillStyle = 'rgba(70,80,110,0.55)';
        for (let wx = x + 12; wx < x + bw - 16; wx += 24) for (let wy = base - bh + 14; wy < base; wy += 30) c.fillRect(wx, wy, 10, 16);
        x += bw + 4;
      }
    }
  });
}

export function buildWorkshop() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const timed = [];

  // ---- shell: parquet floor, plaster walls with dark panelling, cornice ----
  const fl = F.parquetTex('#a2683a', 9).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping;
  fl.repeat.set(5, 4);
  fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(X1 - X0 + 1, 7), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0.3], cast: false }));
  const plaster = matte('#d8ccaa', 0.92), panel = F.wood('#6a4228', 81, 0.5, 0.3), trim = F.wood('#5c3722', 82, 0.4, 0.4);
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0, wx0, 0, H, ZB - 0.2, ZB, plaster), box(wx1, X1, 0, H, ZB - 0.2, ZB, plaster), box(wx0, wx1, 0, WIN.sill, ZB - 0.2, ZB, plaster), box(wx0, wx1, WIN.top, H, ZB - 0.2, ZB, plaster));
  g.add(box(X0 - 0.2, X0, 0, H, ZB - 0.2, 2.5, plaster), box(X1, X1 + 0.2, 0, H, ZB - 0.2, 2.5, plaster));
  // panelling to dado height along the back and side walls
  g.add(box(X0, wx0, 0, 0.95, ZB, ZB + 0.04, panel), box(wx1, X1, 0, 0.95, ZB, ZB + 0.04, panel), box(wx0, wx1, 0, WIN.sill, ZB, ZB + 0.04, panel));
  g.add(box(X0, X0 + 0.04, 0, 0.95, ZB, 2.5, panel), box(X1 - 0.04, X1, 0, 0.95, ZB, 2.5, panel));
  for (const y of [0.95, H - 0.08]) g.add(box(X0, X1, y - 0.04, y + 0.04, ZB, ZB + 0.08, trim), box(X0, X0 + 0.08, y - 0.04, y + 0.04, ZB, 2.5, trim), box(X1 - 0.08, X1, y - 0.04, y + 0.04, ZB, 2.5, trim));
  for (let x = X0 + 0.5; x < X1; x += 0.7) if (x < wx0 - 0.1 || x > wx1 + 0.1) g.add(M(rbox(0.5, 0.6, 0.02, 0.01), F.wood('#7a4c2e', 83, 0.5, 0.3), { at: [x, 0.5, ZB + 0.05], cast: false }));
  // the window, and Paris beyond it
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: 2.95, wall: 0.2, color: '#e4dcc6', curtain: '#7a3532' });
  at(win, WIN.x, 0, ZB);
  g.add(win);
  g.add(M(new THREE.PlaneGeometry(14, 10.5), new THREE.MeshBasicMaterial({ map: parisTex(), fog: false }), { at: [WIN.x, 2.6, ZB - 6], cast: false, receive: false }));
  // ---- the back wall: bookcase, the motion studies, a clock, a name plate ----
  g.add(at(F.bookcase({ w: 1.5, h: 2.5, d: 0.36, shelves: 5, seed: 7 }), 2.4, 0, ZB + 0.2));
  const fb = F.framed(1.2, 0.5, birdStudy, { gilt: true, seed: 2 });
  at(fb, 0.55, 2.35, ZB + 0.03);
  g.add(fb);
  const fh = F.framed(1.0, 0.5, horseStudy, { seed: 3 });
  at(fh, X0 + 0.03, 2.1, -1.0, Math.PI / 2);
  g.add(fh);
  const clock = F.wallClock(0.26);
  at(clock, -3.0, 2.6, ZB + 0.03);
  g.add(clock);
  const plate = M(new THREE.PlaneGeometry(1.4, 0.32), mapped(F.labelTex(['STATION PHYSIOLOGIQUE · PARIS'], { w: 1024, h: 234, bg: '#e9cf82', fg: '#2a2026', border: '#7a5a22' }), 0.35, { metalness: 0.3 }), { at: [0.55, 3.0, ZB + 0.03], cast: false });
  g.add(plate);
  // ---- the right wall: a long bench of bottles and plate boxes, a shelf above ----
  const bench = new THREE.Group();
  at(bench, X1 - 0.45, 0, -1.2, -Math.PI / 2);
  g.add(bench);
  bench.add(M(rbox(2.6, 0.07, 0.7, 0.01), F.wood(F.OAK, 84, 0.45, 0.5), { at: [0, 0.88, 0] }));
  for (const x of [-1.2, 1.2]) for (const z of [-0.28, 0.28]) bench.add(M(rbox(0.07, 0.86, 0.07, 0.01), F.wood(F.WALNUT, 85, 0.5, 0.3), { at: [x, 0.43, z] }));
  const r = rng(31);
  for (let i = 0; i < 9; i++) {
    const c = ['#6a3a1e', '#2f5a8a', '#3f6a3a', '#8a2a2a'][i % 4], hgt = 0.18 + r() * 0.14;
    bench.add(M(lathe([[0, 0], [0.06, 0], [0.06, hgt * 0.7], [0.025, hgt * 0.85], [0.022, hgt], [0, hgt]], 16), glass(c, 0.72), { at: [-1.0 + i * 0.22, 0.915, -0.15 + (i % 2) * 0.12] }));
    bench.add(M(cyl(0.025, 0.03, 10), matte('#e8dcc0', 0.6), { at: [-1.0 + i * 0.22, 0.93 + hgt, -0.15 + (i % 2) * 0.12] }));
  }
  for (let i = 0; i < 4; i++) bench.add(M(rbox(0.3, 0.08, 0.22, 0.01), paint(['#3a3f58', '#7a3b34', '#2f6a5a', '#8a6a3a'][i]), { at: [0.7, 0.96 + i * 0.085, 0.15], rot: [0, (i - 1.5) * 0.12, 0] }));
  bench.add(M(rbox(2.6, 0.04, 0.3, 0.01), F.wood(F.OAK, 86, 0.45, 0.5), { at: [0, 1.9, -0.2] }));
  for (let i = 0; i < 7; i++) bench.add(M(rbox(0.16, 0.22, 0.2, 0.01), paint(['#c44140', '#2f8ac4', '#f0b83a', '#4aa86a'][i % 4], { roughness: 0.5 }), { at: [-1.1 + i * 0.36, 2.03, -0.2] }));
  // ---- the left side: coat stand with Marey's top hat, the cat asleep in its basket, a globe ----
  g.add(at(F.coatStand({ coat: '#3b3f58', scarf: '#8a2a34', hat: '#2a2026' }), X0 + 0.5, 0, 0.6));
  const basket = G(M(lathe([[0, 0], [0.3, 0], [0.36, 0.2], [0.34, 0.22], [0.28, 0.03]], 24), paint('#b8894e', { side: THREE.DoubleSide, roughness: 0.6 })), M(cyl(0.27, 0.06, 20), paint('#3f6fb0', { roughness: 0.6 }), { at: [0, 0.07, 0] }));
  at(basket, -2.3, 0, 0.6);
  g.add(basket);
  const sleeper = makeCat({ L: 0.45, ink: true });
  sleeper.stand({ crouch: 1.0 });
  sleeper.legs.forEach((l) => { l.hip.rotation.x = l.front ? -1.3 : 1.3; l.knee.rotation.x = 0; });
  at(sleeper.g, -2.3, 0.1 + 0.1 * 0.45, 0.6, 0.6);
  sleeper.head.rotation.set(0.35, 0.5, 0.2);
  g.add(sleeper.g);
  timed.push((t) => { sleeper.rollG.scale.set(1, 1 + 0.025 * Math.sin(t * 2.4), 1); sleeper.tail.forEach((j, i) => j.rotation.set(0.05, 0.35 + 0.04 * Math.sin(t * 1.3 - i), 0)); });
  g.add(at(F.globe({ r: 0.24 }), 2.7, 0, 0.7));
  g.add(at(F.rug(3.2, 2.2, { seed: 4 }), 0.2, 0, -0.6));
  const st = F.smallTable({ w: 0.9, d: 0.5, h: 0.72 });
  at(st, 1.9, 0, -0.1, -0.3);
  g.add(st);
  g.add(at(F.paperStack({ seed: 3 }), 1.85, 0.72, -0.1, 0.2), at(F.inkwell(), 2.15, 0.72, 0.0), at(F.slideRule(), 1.7, 0.73, 0.05, 0.4));

  // ---- the camera, the rail and the film ----
  const turn = (t) => (t < W.camera - 0.6 ? 0 : 9 * (t - (W.camera - 0.6)));
  const cam = chronoCamera({ turn });
  at(cam.g, CAMP[0], 0, CAMP[2], 0);
  g.add(cam.g);
  timed.push((t) => cam.update(t));
  // the brass rail the film slides along, on two stands
  g.add(M(cyl(0.012, STRIP.len + 0.1, 10), brass(0.2), { at: [STRIP.x0 - STRIP.len / 2, STRIP.y - STRIP.h / 2 - 0.02, STRIP.z + 0.03], rot: [0, 0, Math.PI / 2] }));
  for (const x of [STRIP.x0 - 1.0, STRIP.x0 - STRIP.len + 0.05]) g.add(M(cyl(0.015, STRIP.y - 0.1, 10), brass(0.25), { at: [x, (STRIP.y - 0.1) / 2, STRIP.z + 0.03] }), M(cyl(0.12, 0.03, 18), F.wood(F.WALNUT, 87, 0.4, 0.5), { at: [x, 0.015, STRIP.z + 0.03] }));
  // a take-up reel at the far end
  g.add(M(cyl(0.12, 0.05, 24), brass(0.2), { at: [STRIP.x0 - STRIP.len - 0.05, STRIP.y, STRIP.z], rot: [Math.PI / 2, 0, 0] }));
  const ftex = filmTex();
  ftex.wrapS = THREE.ClampToEdgeWrapping;
  const film = M(new THREE.PlaneGeometry(1, STRIP.h), new THREE.MeshPhysicalMaterial({ map: ftex, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide }), { cast: false });
  g.add(film);
  timed.push((t) => {
    const L = Math.max(0.001, STRIP.len * smooth((t - OUT0) / (OUT1 - OUT0)) * 0.98 + 0.02);
    film.scale.x = L;
    film.position.set(STRIP.x0 - L / 2, STRIP.y, STRIP.z);
    ftex.repeat.x = L / STRIP.len;
    ftex.offset.x = 0; // the leading frames (1, 2, ...) are at the leading edge, as they come out first
  });

  // ---- Marey ----
  const marey = cast.add('marey', makeStickman(MAREY), { at: [CAMP[0] + 0.8, 0, CAMP[2] + 0.05], yaw: -0.25, face: 'calm' });
  beard(marey.actor);
  const crankAt = (t) => cam.crankHandle(t).add(new THREE.Vector3(CAMP[0], 0, CAMP[2])).toArray();
  marey.at(-1).lookAt([0.4, 1.6, 4], { dur: 100 });
  marey.at(W.marey - 0.25).face('smug', 0.9).nod(1);
  marey.at(W.camera - 0.85).reach(crankAt, { hand: 'R', in: 0.25 });
  marey.at(W.picture).lookAt([STRIP.x0 - 1.0, STRIP.y, STRIP.z], { dur: 2.2 }).face('happy');
  marey.at(W.falling - 0.2).lookAt([0.4, 1.6, 4], { dur: 3 }).face('smug');
  marey.at(W.fast).says(1.2);

  const stars = glint([{ at: [CAMP[0], 1.3, CAMP[2] + 0.53], size: 0.45, t0: W.camera + 0.1 }, { at: [0.55, 3.0, ZB + 0.06], size: 0.6, t0: 4.0 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    // ONE flight: Paris through the window; round to Marey at his camera; in on the spinning disc; along the film
    { name: 'workshop: Paris, 1894, Marey and his camera', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: MOOD_W, shadow: 9, hazeD: 0.002,
      T: [CUT.s2, 4.5, W.marey, W.camera + 0.2, W.another, W.falling, CUT.s3],
      pos: [[-0.9, 2.0, 1.3], [-0.6, 1.95, 1.8], [0.9, 1.75, 3.1], [0.95, 1.6, 2.1], [-0.4, 1.65, 1.4], [-1.5, 1.6, 0.75], [-1.7, 1.6, 0.65]],
      look: [[-1.3, 2.0, -3.0], [-1.1, 1.85, -3.0], [0.75, 1.45, -1.2], [0.75, 1.4, -1.0], [-0.5, 1.55, -1.25], [-1.6, 1.58, -1.25], [-1.75, 1.58, -1.25]],
      fov: [38, 38, 36, 34, 34, 32, 32], focus: [4.3, 4.8, 4.3, 2.8, 2.7, 2.0, 1.9], K: 60, band: 0.05 },
  ];
  const labels = [
    ['PARIS, 1894', { at: [WIN.x, 2.45, ZB + 0.2], from: W.paris - 0.05, to: W.marey - 0.3, size: 0.06 }],
    ['ÉTIENNE-JULES MAREY', { at: [CAMP[0] + 0.6, 2.05, CAMP[2]], from: W.marey - 0.05, to: W.camera + 0.6, size: 0.046 }],
    ['PICTURE AFTER PICTURE', { at: [STRIP.x0 - 0.8, STRIP.y + 0.32, STRIP.z], from: W.picture, to: CUT.s3 - 0.05, size: 0.046 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
