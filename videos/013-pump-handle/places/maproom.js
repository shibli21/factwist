// 013 place: the MAP ROOM. A lit model of Soho on a big table, with the deaths as black bars at the houses (the way
// Snow marked them), and beside it a cut-open model of the pavement at No. 40 Broad Street: the pump, its well, and
// the leaking cesspool less than three feet away. Two visits:
//   flight 2 (CUT.s2)  1854 over the model: the bars rise round one street corner; two doctors blame bad air (green fog)
//   flight 8 (CUT.s8)  the reveal: BREWERY 0 and WORKHOUSE 5 on the model, then the cutaway: the earth front drops away
//                      on "dug", UNDER 3 FEET, the leak glows from the cesspool into the well; a mother pours a pail
//                      into the drain at No. 40 and it runs down into the cesspool
// Local space: floor y = 0; the table's top at y = TH, centred on the origin, long side along z (Broad Street runs
// along z at x = 0); the cutaway stands on its plinth at x = DX. Nobody dies on screen: the dead are only bars.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex, iron } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, signTex, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { smoke, glint, puffs } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman, back } from '@kit/actor';
import { groundMax, boxGround } from '@kit/actor/ground.js';
import { DOCTOR, WOMAN, makePump, terraceHouse, brickTex, earthTex, flagTex, bucket, hanky, rep, HEAVY } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const MAPLIGHT = {
  sunDir: dir(18, 52), sun: '#fff0dc', sunI: 2.9,
  top: '#1c2444', hor: '#45568a', gnd: '#12162c', glow: 0.4, disc: 0, envI: 1.25,
  haze: '#161c36', hazeD: 0.008, charTint: '#fff4e4', charShadow: [0.64, 0.64, 0.8],
  bloom: 0.8, exposure: 1.08, sat: 1.1,
};
const TH = 0.9; // table top
const TX = 1.8, TZ = 2.7; // half sizes
const PUMPM = [0.12, TH, 0.12]; // the pump on the model
const BREW = [0.13, 0.62, -0.78, -0.12]; // x0 x1 z0 z1 of the brewery on the model
const WORK = [-1.68, -1.22, -1.15, -0.2]; // the workhouse
const DX = 0, DZ = -4.2, PH = 0.35; // the cutaway's plinth: behind the table, in line with the lens (the camera pushes over the model onto it)
const DS = 0.25; // the cutaway's scale against the street (1 : 4)
const G0 = 0.8; // street level in the cutaway, above the plinth
// the cutaway, in its own space -> this place
const C = (x, y, z) => [DX + x, PH + y, DZ + z];
const BARS0 = W.corner, BARS1 = W.tenDays + 0.35;

export function buildMapRoom() {
  const g = new THREE.Group(), timed = [];
  // ---- the room: a dark showroom with a glossy floor, panelled back wall, lamp stands, a rope round the table ----
  const fl = rep(F.parquetTex('#3a2c3a', 7), 6, 6);
  g.add(M(new THREE.PlaneGeometry(30, 22), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }), { rot: [-Math.PI / 2, 0, 0], at: [1, 0, 0], cast: false }));
  const wallM = matte('#1d2542', 0.9);
  g.add(M(new THREE.PlaneGeometry(30, 9), wallM, { at: [1, 4.5, -5.2], cast: false }));
  for (let i = 0; i < 9; i++) g.add(M(rbox(1.5, 2.2, 0.06, 0.02), F.wood('#3a2430', 700 + i, 0.4, 0.6), { at: [-7 + i * 2.0, 1.2, -5.15] }));
  g.add(M(rbox(30, 0.1, 0.12, 0.02), brass(0.3), { at: [1, 2.4, -5.12] }));
  // the big framed map on the back wall
  const wallMap = F.framed(3.2, 2.0, (c, w, h) => {
    c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#9a8a6a'; c.lineWidth = 18;
    for (const x of [0.18, 0.5, 0.78]) { c.beginPath(); c.moveTo(w * x, 0); c.lineTo(w * x, h); c.stroke(); }
    for (const y of [0.3, 0.62]) { c.beginPath(); c.moveTo(0, h * y); c.lineTo(w, h * y); c.stroke(); }
    c.fillStyle = '#2a2430'; c.font = `${h * 0.1}px ${HEAVY}`; c.textAlign = 'center'; c.fillText('SOHO · 1854', w / 2, h * 0.14);
  }, { gilt: true });
  wallMap.position.set(0, 3.4, -5.15);
  g.add(wallMap);
  for (const x of [-3.2, 3.6]) {
    const st = G(M(lathe([[0.22, 0], [0.22, 0.05], [0.06, 0.12], [0.04, 2.3], [0.07, 2.35]], 18), paint('#1a1e2a', { roughness: 0.3 })));
    st.add(M(new THREE.SphereGeometry(0.2, 18, 12), glow('#ffd9a0', 2.2), { at: [0, 2.55, 0], cast: false }), M(new THREE.TorusGeometry(0.2, 0.02, 8, 24), brass(0.2), { at: [0, 2.45, 0], rot: [Math.PI / 2, 0, 0] }));
    at(st, x, 0, -3.8);
    g.add(st);
    const pl = new THREE.PointLight('#ffd9a0', 4, 7, 2);
    pl.position.set(x, 2.55, -3.6);
    g.add(pl);
  }
  // brass stanchions with a red rope
  const posts = [[-2.4, 3.4], [0, 3.6], [2.4, 3.4], [2.6, -3.5], [-2.6, -3.5]];
  for (const [x, z] of posts) g.add(M(lathe([[0.14, 0], [0.14, 0.04], [0.04, 0.1], [0.03, 0.9], [0.05, 0.95], [0.04, 1.0], [0, 1.02]], 16), brass(0.18), { at: [x, 0, z] }));
  for (let i = 0; i < 2; i++) { const a = posts[i], b = posts[i + 1]; const rope = M(pipe([[a[0], 0.9, a[1]], [(a[0] + b[0]) / 2, 0.7, (a[1] + b[1]) / 2], [b[0], 0.9, b[1]]], 0.025, 8, 20), matte('#a3222a', 0.6)); rope.userData.floats = true; g.add(rope); } // (slung between the posts)
  // chairs and a side table with ledgers along the back
  g.add(at(F.sideChair({ pad: '#7a3b34' }), -2.4, 0, -4.4, 0.3), at(F.sideChair({ pad: '#7a3b34' }), 2.2, 0, -4.4, -0.4));
  const side = F.smallTable({ w: 1.2, d: 0.55, h: 0.8, base: F.WALNUT });
  at(side, 4.4, 0, -3.6, -0.4);
  g.add(side);
  for (let i = 0; i < 3; i++) g.add(M(rbox(0.32, 0.06, 0.42, 0.01), matte(['#5a2a2a', '#2a3a5a', '#3a4a2a'][i], 0.6), { at: [4.3 + i * 0.05, 0.83 + i * 0.065, -3.55], rot: [0, -0.4 + i * 0.1, 0] }));
  g.add(at(F.globe(), 4.75, 0.8, -3.75), at(F.bookcase({ w: 1.6, h: 2.4, seed: 4 }), -4.6, 0, -4.8, 0));

  // ---- the table ----
  const tw = F.wood('#3a2418', 711, 0.35, 0.8);
  g.add(M(rbox(TX * 2 + 0.2, 0.14, TZ * 2 + 0.2, 0.04), tw, { at: [0, TH - 0.07, 0] }));
  g.add(M(rbox(TX * 2 + 0.24, 0.035, TZ * 2 + 0.24, 0.012), brass(0.22), { at: [0, TH - 0.1, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 0, 1]) g.add(M(lathe([[0.09, 0], [0.11, 0.05], [0.07, 0.15], [0.06, 0.55], [0.1, 0.65], [0.08, 0.76]], 16), tw, { at: [x * (TX - 0.1), 0, z * (TZ - 0.15)] }));
  g.add(M(new THREE.PlaneGeometry(1.1, 0.22), mapped(signTex(['SOHO · 1854'], { w: 640, h: 128, bg: '#2a2026', fg: '#f0c860', border: '#f0c860' }), 0.4), { at: [0, TH - 0.07, TZ + 0.105], cast: false }));

  // ---- the model of Soho ----
  const base = M(new THREE.PlaneGeometry(TX * 2, TZ * 2), matte('#d9cfbc', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, TH + 0.002, 0], cast: false });
  g.add(base);
  const SX = [-1.1, 0, 1.1], SZ = [-1.5, 0.25, 1.7]; // streets running along z (x =) and along x (z =)
  const road = matte('#8a8090', 0.75);
  for (const x of SX) g.add(M(new THREE.PlaneGeometry(x === 0 ? 0.18 : 0.15, TZ * 2), road, { rot: [-Math.PI / 2, 0, 0], at: [x, TH + 0.004, 0], cast: false }));
  for (const z of SZ) g.add(M(new THREE.PlaneGeometry(TX * 2, 0.15), road, { rot: [-Math.PI / 2, 0, 0], at: [0, TH + 0.005, z], cast: false }));
  const streetTag = (txt, x, z, ry) => g.add(at(M(new THREE.PlaneGeometry(0.42, 0.07), mapped(signTex([txt], { w: 512, h: 86, bg: null, fg: '#2a2430', border: null }), 0.6, { transparent: true }), { rot: [-Math.PI / 2, 0, 0], cast: false }), x, TH + 0.007, z, ry));
  streetTag('BROAD ST', 0, -2.15, Math.PI / 2); streetTag('POLAND ST', -1.1, 1.0, Math.PI / 2); streetTag('BERWICK ST', 1.1, 1.0, Math.PI / 2); streetTag('CAMBRIDGE ST', -0.6, 0.25, 0);
  // Golden Square: grass and little trees
  g.add(M(new THREE.PlaneGeometry(0.6, 0.8), matte('#6f9a4a', 0.8), { rot: [-Math.PI / 2, 0, 0], at: [-0.55, TH + 0.006, 0.95], cast: false }));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; g.add(M(new THREE.IcosahedronGeometry(0.045, 1), matte(['#4f8a3c', '#6aa04a'][i % 2], 0.9, { flatShading: true }), { at: [-0.55 + Math.cos(a) * 0.22, TH + 0.06, 0.95 + Math.sin(a) * 0.3] })); }
  // houses along every block edge, and the bars (one per death) stacked in front of them
  const blocksX = [[-TX, -1.1], [-1.1, 0], [0, 1.1], [1.1, TX]], blocksZ = [[-TZ, -1.5], [-1.5, 0.25], [0.25, 1.7], [1.7, TZ]];
  const houses = [], fronts = [];
  const r = rng(13);
  const inside = (x, z, R) => x > R[0] - 0.04 && x < R[1] + 0.04 && z > R[2] - 0.04 && z < R[3] + 0.04;
  for (const [x0, x1] of blocksX) for (const [z0, z1] of blocksZ) {
    if (x0 === -1.1 && z0 === 0.25) { // round Golden Square: houses on its outer edges only
    }
    const ins = 0.1, ax = x0 + ins, bx = x1 - ins, az = z0 + ins, bz = z1 - ins;
    const edges = [[ax, az, bx, az, 0, -1], [ax, bz, bx, bz, 0, 1], [ax, az, ax, bz, -1, 0], [bx, az, bx, bz, 1, 0]];
    for (const [ex0, ez0, ex1, ez1, nx, nz] of edges) {
      if (Math.abs(ex0) >= TX - 0.05 && nx !== 0 && Math.abs(ex0) > 1.6) continue;
      if (Math.abs(ez0) >= TZ - 0.15 && nz !== 0) continue;
      const len = Math.hypot(ex1 - ex0, ez1 - ez0), n = Math.max(1, Math.floor(len / 0.085));
      for (let i = 0; i < n; i++) {
        const k = (i + 0.5) / n, cx = ex0 + (ex1 - ex0) * k - nx * 0.06, cz = ez0 + (ez1 - ez0) * k - nz * 0.06;
        if (inside(cx, cz, BREW) || inside(cx, cz, WORK)) continue;
        if (x0 === -1.1 && z0 === 0.25 && Math.hypot(cx + 0.55, (cz - 0.95) * 0.8) < 0.38) continue;
        const h = 0.05 + r() * 0.07;
        houses.push({ x: cx, z: cz, h, w: (len / n) * 0.96, nx, nz });
        // the facade line: where the bars start
        fronts.push({ x: cx + nx * 0.075, z: cz + nz * 0.075, nx, nz, along: nx !== 0 ? 'z' : 'x', w: (len / n) * 0.96 });
      }
    }
  }
  const hGeo = new THREE.BoxGeometry(1, 1, 1);
  const houseIM = new THREE.InstancedMesh(hGeo, new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.4, clearcoat: 0.6 }), houses.length);
  const roofIM = new THREE.InstancedMesh(hGeo, new THREE.MeshPhysicalMaterial({ color: '#4a4e5e', roughness: 0.35, clearcoat: 0.8 }), houses.length);
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  const tones = ['#b0583e', '#9a4e3a', '#c06a48', '#a8604a', '#d9c8a8', '#8a4a3a'];
  houses.forEach((h, i) => {
    const sx = h.nx !== 0 ? 0.12 : h.w, sz = h.nx !== 0 ? h.w : 0.12;
    houseIM.setMatrixAt(i, mm.compose(new THREE.Vector3(h.x, TH + h.h / 2, h.z), q, new THREE.Vector3(sx, h.h, sz)));
    houseIM.setColorAt(i, col.set(tones[Math.floor(r() * tones.length)]));
    roofIM.setMatrixAt(i, mm.compose(new THREE.Vector3(h.x, TH + h.h + 0.006, h.z), q, new THREE.Vector3(sx + 0.008, 0.012, sz + 0.008)));
  });
  houseIM.castShadow = houseIM.receiveShadow = roofIM.castShadow = true;
  g.add(houseIM, roofIM);
  // the brewery: a tall hall with a copper vent and a chimney
  const bw = BREW[1] - BREW[0], bd = BREW[3] - BREW[2];
  const brewery = G(M(rbox(bw, 0.16, bd, 0.01), paint('#c9a46a', { roughness: 0.4 }), { at: [0, 0.08, 0] }), M(rbox(bw * 0.5, 0.06, bd * 0.4, 0.01), paint('#c9602c', { roughness: 0.3 }), { at: [0, 0.19, 0] }), M(cyl(0.025, 0.28, 10), matte('#8a4a3a', 0.8), { at: [bw * 0.35, 0.14, bd * 0.3] }));
  at(brewery, (BREW[0] + BREW[1]) / 2, TH, (BREW[2] + BREW[3]) / 2);
  g.add(brewery);
  // the workhouse: a grey stone U round a yard with its own little pump
  const ww = WORK[1] - WORK[0], wd = WORK[3] - WORK[2], stone = paint('#a8a8b4', { roughness: 0.45 });
  const workhouse = G(M(rbox(0.12, 0.13, wd, 0.01), stone, { at: [-ww / 2 + 0.06, 0.065, 0] }), M(rbox(ww, 0.13, 0.12, 0.01), stone, { at: [0, 0.065, -wd / 2 + 0.06] }), M(rbox(ww, 0.13, 0.12, 0.01), stone, { at: [0, 0.065, wd / 2 - 0.06] }), M(rbox(0.06, 0.1, wd * 0.6, 0.01), stone, { at: [ww / 2 - 0.03, 0.05, 0] }));
  workhouse.add(M(new THREE.PlaneGeometry(ww - 0.2, wd - 0.26), matte('#c9bca0', 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0.02, 0.004, 0], cast: false }));
  const wpump = makePump({ color: '#4a5a6a', scale: 0.045 });
  at(wpump, 0.02, 0, 0);
  workhouse.add(wpump);
  at(workhouse, (WORK[0] + WORK[1]) / 2, TH, (WORK[2] + WORK[3]) / 2);
  g.add(workhouse);
  // the pump on the model, with a glowing ring that comes up with the bars
  const mpump = makePump({ scale: 0.065 });
  at(mpump, PUMPM[0], TH, PUMPM[2], -Math.PI / 2);
  g.add(mpump);
  const ring = M(new THREE.TorusGeometry(0.1, 0.008, 8, 40), glow('#6fd0ff', 3), { rot: [Math.PI / 2, 0, 0], at: [PUMPM[0], TH + 0.012, PUMPM[2]], cast: false });
  g.add(ring);
  // the bars: more the nearer the pump; none at the brewery; five at the workhouse
  const bars = [];
  for (const f of fronts) {
    const d = Math.hypot(f.x - PUMPM[0], f.z - PUMPM[2]);
    const n = Math.floor((0.45 + r() * 1.0) * 11 * Math.exp(-d / 0.45));
    for (let k = 0; k < Math.min(n, 9); k++) bars.push({ x: f.x + f.nx * (0.03 + k * 0.032), z: f.z + f.nz * (0.03 + k * 0.032), along: f.along, len: Math.min(0.09, f.w * 0.9), d: d + k * 0.004 });
  }
  const wx = WORK[1] + 0.012;
  for (let k = 0; k < 5; k++) bars.push({ x: wx + 0.02 + k * 0.032, z: (WORK[2] + WORK[3]) / 2, along: 'z', len: 0.08, d: Math.hypot(wx - PUMPM[0], -0.65 - PUMPM[2]) + k * 0.004 });
  bars.sort((a, b) => a.d - b.d);
  const barIM = new THREE.InstancedMesh(hGeo, new THREE.MeshPhysicalMaterial({ color: '#0c0b10', roughness: 0.3, clearcoat: 1, emissive: new THREE.Color('#7a0c18'), emissiveIntensity: 0.9 }), bars.length);
  barIM.castShadow = true;
  g.add(barIM);
  const barT = (i) => BARS0 + ((BARS1 - BARS0) * i) / bars.length;
  const tmpP = new THREE.Vector3(), tmpS = new THREE.Vector3();
  timed.push((t) => {
    bars.forEach((b, i) => {
      const k = clamp01((t - barT(i)) / 0.18), s = k > 0 ? back(k) : 0.0001;
      tmpP.set(b.x, TH + 0.004 + 0.11 * s, b.z);
      tmpS.set(b.along === 'x' ? b.len : 0.03, 0.22 * s, b.along === 'x' ? 0.03 : b.len);
      barIM.setMatrixAt(i, mm.compose(tmpP, q, tmpS));
    });
    barIM.instanceMatrix.needsUpdate = true;
    const rk = clamp01((t - BARS0 + 0.4) / 0.4);
    ring.visible = rk > 0;
    ring.scale.setScalar(0.3 + 0.7 * rk + 0.06 * Math.sin(t * 4));
  });
  // bad air: green fog rolling over the model
  const fogs = [[-0.9, -1.2], [0.5, -1.6], [-0.2, -2.1], [0.9, -0.6], [-0.6, -0.2]].map(([x, z], i) => smoke({ at: [x, TH + 0.35, z], rate: 4, life: 3.4, rise: 0.14, drift: [0.14, 0.06], size: [0.4, 1.3], color: ['#a6d47e', '#6f9a5a'], opacity: 0.38, seed: 5 + i, from: W.doctors - 0.6, to: CUT.s3 + 0.2, soft: true }));
  fogs.forEach((f) => g.add(f.g));

  // ---- the doctors behind the table (flight 2) ----
  const cast = makeCast(g, { ground: groundMax(() => 0, boxGround({ x: DX, z: DZ, w: 1.6, d: 1.0, top: PH + G0 })) });
  const doc1 = cast.add('doc1', makeStickman(DOCTOR[0]), { at: [-0.4, 0, -TZ - 0.45], yaw: 0.12, face: 'stern' });
  const doc2 = cast.add('doc2', makeStickman(DOCTOR[1]), { at: [0.42, 0, -TZ - 0.4], yaw: -0.12, face: 'calm' });
  const hk = hanky();
  g.add(hk);
  cast.attach(hk, CUT.s2 - 0.1, doc1.actor.sockets.handR, { pos: [0, 0.05, 0.03] });
  doc1.at(CUT.s2).lookAt([0, TH, -0.5]);
  doc1.at(W.doctors - 0.4).reach([-0.4 - 0.05, 1.27, -TZ - 0.45 + 0.34], { hand: 'R' }).lookAt([0.3, 1.4, 1.5], { dur: 2 }).face('worried');
  doc2.at(CUT.s2).lookAt([0.1, TH, 0.1]);
  doc2.at(W.doctors - 0.1).point([0.1, TH + 0.5, -0.8], { hand: 'R', hold: 1.4 }).lookAt([0.0, TH + 0.4, -0.6], { dur: 0.8 }).face('smug');
  doc2.at(W.badAir).lookAt([0.3, 1.5, 1.6], { dur: 1.5 }).says(0.9);

  // ================= the cutaway of No. 40 Broad Street =================
  const cut = new THREE.Group();
  cut.position.set(DX, PH, DZ);
  g.add(cut);
  const shell = new THREE.Group(); // the plinth and its sign: shown only in the reveal
  g.add(shell);
  shell.add(M(rbox(2.0, PH, 1.4, 0.03), paint('#22305a', { roughness: 0.25 }), { at: [DX, PH / 2, DZ] }), M(rbox(2.04, 0.03, 1.44, 0.01), brass(0.2), { at: [DX, PH - 0.02, DZ] }));
  shell.add(M(new THREE.PlaneGeometry(1.0, 0.16), mapped(signTex(['40 BROAD STREET'], { w: 640, h: 104, bg: '#2a2026', fg: '#f0c860', border: '#f0c860' }), 0.4), { at: [DX, PH / 2, DZ + 0.705], cast: false }));
  const CES = [-0.32, -0.07, 0.33, 0.68]; // x0 x1 y0 y1 of the cesspool
  const WELL = { x: 0.25, r: 0.12, y0: 0.04 };
  const earth = mapped(rep(earthTex(3), 3, 2), 0.95);
  const ebox = (x0, x1, y0, y1, z0, z1, mat = earth) => cut.add(M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] }));
  ebox(-0.8, 0.8, 0, G0 - 0.04, -0.5, 0.0); // the back half
  ebox(-0.8, CES[0] - 0.03, 0, G0 - 0.04, 0, 0.5); ebox(CES[0] - 0.03, CES[1] + 0.03, 0, CES[2] - 0.03, 0, 0.5); ebox(CES[0] - 0.03, CES[1] + 0.03, CES[3] + 0.03, G0 - 0.04, 0, 0.5);
  ebox(CES[1] + 0.03, WELL.x - WELL.r - 0.03, 0, G0 - 0.04, 0, 0.5, earth); ebox(WELL.x + WELL.r + 0.03, 0.8, 0, G0 - 0.04, 0, 0.5);
  ebox(WELL.x - WELL.r - 0.03, WELL.x + WELL.r + 0.03, 0, WELL.y0, 0, 0.5);
  // a few stones in the cut face
  const sr = rng(91);
  for (let i = 0; i < 26; i++) { const x = -0.78 + sr() * 1.56, y = 0.03 + sr() * 0.68; if ((x > CES[0] - 0.05 && x < CES[1] + 0.05 && y > CES[2] - 0.05) || Math.abs(x - WELL.x) < WELL.r + 0.05) continue; cut.add(M(new THREE.IcosahedronGeometry(0.015 + sr() * 0.02, 0), matte(['#8a7a6a', '#6a5a4a', '#a09080'][i % 3], 0.9, { flatShading: true }), { at: [x, y, 0.5] })); }
  // the cesspool: a brick box, open at the front, with sludge in it, and a broken brick in its wall toward the well
  const bt = mapped(rep(brickTex('#8a4a36', 31), 0.5, 0.5), 0.8);
  cut.add(M(new THREE.BoxGeometry(CES[1] - CES[0] + 0.06, 0.03, 0.5), bt, { at: [(CES[0] + CES[1]) / 2, CES[2] - 0.015, 0.25] }));
  cut.add(M(new THREE.BoxGeometry(CES[1] - CES[0] + 0.06, 0.03, 0.5), bt, { at: [(CES[0] + CES[1]) / 2, CES[3] + 0.015, 0.25] }));
  cut.add(M(new THREE.BoxGeometry(0.03, CES[3] - CES[2], 0.5), bt, { at: [CES[0] - 0.015, (CES[2] + CES[3]) / 2, 0.25] }));
  cut.add(M(new THREE.BoxGeometry(0.03, CES[3] - CES[2], 0.5), bt, { at: [CES[1] + 0.015, (CES[2] + CES[3]) / 2, 0.25] }));
  cut.add(M(new THREE.PlaneGeometry(CES[1] - CES[0], CES[3] - CES[2]), bt, { at: [(CES[0] + CES[1]) / 2, (CES[2] + CES[3]) / 2, 0.005], cast: false }));
  const sludge = M(rbox(CES[1] - CES[0] - 0.005, 0.14, 0.48, 0.01), new THREE.MeshPhysicalMaterial({ color: '#4a5a2a', roughness: 0.15, clearcoat: 1, emissive: new THREE.Color('#3a5a1a'), emissiveIntensity: 0.2 }), { at: [(CES[0] + CES[1]) / 2, CES[2] + 0.07, 0.25] });
  cut.add(sludge);
  for (let i = 0; i < 3; i++) cut.add(M(rbox(0.026, 0.02, 0.05, 0.003), matte('#2a1a16', 0.9), { at: [CES[1] + 0.017, 0.4 + i * 0.03, 0.46 - i * 0.004], rot: [0, 0, 0.3 * (i - 1)] })); // the crack
  // the well: a brick-lined shaft, cut in half, water at the bottom
  const wellG = new THREE.Group();
  wellG.position.set(WELL.x, 0, 0.5);
  cut.add(wellG);
  const shaft = new THREE.CylinderGeometry(WELL.r + 0.025, WELL.r + 0.025, G0 - 0.04 - WELL.y0, 28, 1, true, Math.PI / 2, Math.PI);
  wellG.add(M(shaft, mapped(rep(brickTex('#9a5a40', 33), 0.6, 0.5), 0.8, { side: THREE.DoubleSide }), { at: [0, (G0 - 0.04 + WELL.y0) / 2, 0] }));
  const water = M(new THREE.CylinderGeometry(WELL.r, WELL.r, 0.2, 28, 1, false, Math.PI / 2, Math.PI), new THREE.MeshPhysicalMaterial({ color: '#4aa8d8', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85, emissive: new THREE.Color('#2a7ab0'), emissiveIntensity: 0.5 }), { at: [0, WELL.y0 + 0.1, 0], cast: false });
  wellG.add(water);
  const wl = new THREE.PointLight('#7ac8ff', 0.35, 0.5, 2);
  wl.position.set(0, WELL.y0 + 0.3, 0.05);
  wellG.add(wl);
  cut.add(M(pipe([[WELL.x, WELL.y0 + 0.06, 0.45], [WELL.x, G0, 0.45]], 0.012, 8, 4), iron(0.4))); // the pump's rising main
  // the street on top: flags, a kerb, the pump over the well, the drain grate by the door
  cut.add(M(new THREE.BoxGeometry(1.6, 0.04, 1.0), mapped(rep(flagTex(9), 1.6, 1), 0.7), { at: [0, G0 - 0.02, 0] }));
  const cpump = makePump({ scale: 0.75 * DS });
  at(cpump, WELL.x, G0, 0.42, 0);
  cut.add(cpump);
  const grate = G(M(rbox(0.1, 0.012, 0.07, 0.003), iron(0.5)));
  for (let i = 0; i < 4; i++) grate.add(M(new THREE.BoxGeometry(0.012, 0.014, 0.055), matte('#121014', 0.9), { at: [-0.03 + i * 0.02, 0.002, 0], cast: false }));
  at(grate, -0.4, G0 + 0.002, -0.22);
  cut.add(grate);
  cut.add(M(pipe([[-0.4, G0 - 0.02, -0.22], [-0.4, 0.66, -0.1], [-0.3, 0.6, 0.15], [-0.22, 0.56, 0.32]], 0.016, 10, 24), paint('#8a4a2a', { roughness: 0.3 }))); // the drain to the cesspool
  // No. 40's front at the back of the cutaway (a quarter-scale house front, one floor)
  const house = terraceHouse({ w: 6.4, floors: 1, base: '#9a5038', door: '#2f5a4a', seed: 12, number: 40, bow: true, side: -1, depth: 1.2 });
  house.scale.setScalar(DS);
  at(house, 0, G0, -0.5);
  cut.add(house);
  // the earth front that drops away on "dug"
  const lid = M(new THREE.BoxGeometry(1.6, G0 - 0.04, 0.03), earth, { at: [0, (G0 - 0.04) / 2, 0.515] });
  cut.add(lid);
  const DIG = W.well2 - 0.35;
  timed.push((t) => { const k = clamp01((t - DIG) / 0.55); lid.position.y = (G0 - 0.04) / 2 - k * k * 0.85; lid.visible = k < 0.99; });
  // the gap, measured: a brass caliper across it
  const gapX0 = CES[1] + 0.03, gapX1 = WELL.x - WELL.r - 0.025, my = 0.58;
  const caliper = G(M(rbox(gapX1 - gapX0, 0.012, 0.012, 0.004), brass(0.2), { at: [(gapX0 + gapX1) / 2, my, 0.53] }));
  for (const x of [gapX0, gapX1]) caliper.add(M(rbox(0.012, 0.07, 0.012, 0.004), brass(0.2), { at: [x, my, 0.53] }));
  cut.add(caliper);
  timed.push((t) => { const k = clamp01((t - W.three + 0.35) / 0.25); caliper.visible = k > 0; caliper.scale.set(1, back(k), 1); caliper.position.y = (1 - back(k)) * my; });
  // the leak: glowing drops creep from the crack through the earth into the well
  const LEAK = [[CES[1] + 0.02, 0.42, 0.5], [0.0, 0.36, 0.5], [0.07, 0.28, 0.5], [WELL.x - WELL.r, 0.2, 0.5]];
  const leakCurve = new THREE.CatmullRomCurve3(LEAK.map((p) => new THREE.Vector3(...p)));
  const DRAIN = [[-0.4, G0 - 0.01, -0.22], [-0.4, 0.66, -0.1], [-0.3, 0.6, 0.15], [-0.22, 0.52, 0.32], [-0.2, 0.44, 0.4]];
  const drainCurve = new THREE.CatmullRomCurve3(DRAIN.map((p) => new THREE.Vector3(...p)));
  const dropGeo = new THREE.SphereGeometry(0.01, 8, 6);
  const leakIM = new THREE.InstancedMesh(dropGeo, glow('#b8ff6a', 1.7), 12), drainIM = new THREE.InstancedMesh(dropGeo, glow('#c8ff7a', 2.6), 18);
  cut.add(leakIM, drainIM);
  const LEAK_T = W.leaking - 0.2, POUR_T = W.poured;
  timed.push((t) => {
    for (let i = 0; i < 12; i++) {
      const born = LEAK_T + i * 0.26, on = t > born, u = on ? ((t - born) * 0.32) % 1 : 0;
      leakIM.setMatrixAt(i, mm.compose(leakCurve.getPoint(u), q, tmpS.setScalar(on ? 1 : 0.0001)));
    }
    leakIM.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 18; i++) {
      const s = t - POUR_T - 0.35 - i * 0.07, u = s / 0.9, on = s > 0 && u < 1;
      drainIM.setMatrixAt(i, mm.compose(drainCurve.getPoint(clamp01(u)), q, tmpS.setScalar(on ? 1 : 0.0001)));
    }
    drainIM.instanceMatrix.needsUpdate = true;
    sludge.material.emissiveIntensity = 0.2 + 0.6 * clamp01((t - POUR_T - 1.0) / 0.6);
  });
  // the mother at the door of No. 40 (quarter scale), with her pail
  const mom = cast.add('mom', makeStickman({ ...WOMAN, D: 0.6 * DS }), { at: C(-0.52, G0, -0.33), yaw: 0.5, face: 'sad' });
  const pail = bucket({ r: 0.13, h: 0.24, water: true });
  pail.scale.setScalar(DS);
  g.add(pail);
  cast.attach(pail, -10, mom.actor.sockets.handR, { pos: [0, 0.01, 0.02] });
  mom.at(-10).carry({ hand: 'R', carry: [0.42, -0.45, 0.5] });
  mom.at(W.mother - 0.6).lookAt(C(-0.4, G0, -0.22));
  mom.at(POUR_T - 0.35).pour(pail, C(-0.4, G0, -0.2), { hand: 'R', dur: 1.5, tilt: 1.7 });
  mom.at(POUR_T + 1.3).lookAt(C(0.2, G0 + 0.3, 1.5), { dur: 2 });

  // ---- effects ----
  const stars = glint([{ at: [PUMPM[0], TH + 0.18, PUMPM[2]], size: 0.12, t0: W.corner + 0.2 }, { at: C(WELL.x, G0 + 0.5, 0.42), size: 0.12, t0: W.well2 }, { at: C(-0.2, 0.55, 0.5), size: 0.1, t0: W.three }]);
  g.add(stars.g);
  timed.push((t) => { fogs.forEach((f) => f.update(t)); stars.update(t); });

  // ---- flights ----
  const shots = [
    // flight 2: one push from above the table's end toward the doctors behind it: the model near, the doctors far
    { name: 'map room: Soho 1854, the bars round one corner, bad air', from: CUT.s2, to: CUT.s3, in: 'cut', mood: MAPLIGHT, shadow: 8, hazeD: 0.008,
      T: [CUT.s2, W.london, W.died, W.doctors, W.badAir + 0.2, CUT.s3],
      pos: [[1.1, 3.2, 4.8], [0.75, 2.4, 3.6], [0.4, 1.8, 2.7], [0.25, 1.6, 2.2], [0.2, 1.55, 2.0], [0.2, 1.55, 1.9]],
      look: [[0.05, 1.2, 0.1], [0.08, 1.2, 0.0], [0.1, 1.15, -0.3], [0.05, 1.4, -1.3], [0.05, 1.55, -1.8], [0.05, 1.6, -2.0]],
      fov: [36, 34, 34, 36, 36, 36], focus: [5.6, 4.0, 3.2, 4.4, 4.9, 5.1], K: [50, 58, 62, 56, 54, 54], pace: 'push', band: 0.07 },
    // flight 8: the camera starts over the model (brewery 0, workhouse 5) and pushes down the table onto the cutaway
    // standing behind it: no turn, one line of sight
    { name: 'map room: brewery 0, workhouse 5, then the cutaway of the well and the cesspool', from: CUT.s8, to: CUT.s9, in: 'whip', dir: -1, mood: MAPLIGHT, shadow: 8, hazeD: 0.008,
      T: [CUT.s8, W.well2 - 0.35, W.three + 0.2, W.leaking + 0.3, W.mother, W.poured + 0.6, CUT.s9],
      pos: [[-0.4, 2.7, 3.6], [0.0, 1.7, 0.5], [0.0, 1.5, -0.4], [0.0, 1.4, -0.9], [-0.05, 1.4, -1.3], [-0.05, 1.35, -1.6], [-0.05, 1.3, -1.8]],
      look: [[-0.2, 1.0, -2.8], [DX, 1.1, DZ + 0.7], [-0.05, 0.95, DZ + 0.8], [-0.12, 0.85, DZ + 0.8], [-0.15, 1.25, DZ + 0.6], [-0.15, 1.2, DZ + 0.65], [-0.15, 1.2, DZ + 0.7]],
      fov: [46, 34, 32, 32, 30, 32, 32], focus: [5.0, 4.0, 3.0, 2.5, 2.3, 2.1, 1.9], K: [50, 60, 66, 66, 66, 62, 60], pace: 'push', band: 0.08 },
  ];
  const labels = [
    ['LONDON 1854', { at: [0, TH + 0.45, -0.3], from: W.y1854, to: W.corner, size: 0.06 }],
    ['500+ DEAD IN 10 DAYS', { at: [0.1, TH + 0.3, -0.05], from: W.fiveHundred + 0.1, to: W.doctors - 0.1, size: 0.05, icon: 'dot', rim: '#ff6b5a' }],
    ['BAD AIR?', { at: [0.0, TH + 0.75, -1.6], from: W.badAir, to: CUT.s3 - 0.03, size: 0.06 }],
    ['BREWERY · 0', { at: [0.4, 2.0, (BREW[2] + BREW[3]) / 2], from: CUT.s8 + 0.1, to: W.dug - 0.15, size: 0.06, icon: 'tick' }],
    ['WORKHOUSE · 5', { at: [-0.9, 2.4, (WORK[2] + WORK[3]) / 2], from: CUT.s8 + 0.3, to: W.dug - 0.2, size: 0.06, icon: 'tick' }],
    ['1855', { at: C(0.3, G0 + 0.55, 0.3), from: W.well2 - 0.45, to: W.well2 + 0.3, size: 0.06 }],
    ['UNDER 3 FEET', { at: C(0.03, 0.76, 0.55), from: W.three, to: W.cesspool + 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['LEAKING CESSPOOL', { at: C(-0.2, 0.52, 0.55), from: W.leaking, to: W.mother - 0.2, size: 0.045, icon: 'dot', rim: '#ff6b5a' }],
    ['WELL', { at: C(WELL.x, 0.3, 0.6), from: W.leaking + 0.2, to: W.mother - 0.2, size: 0.05, icon: 'dot' }],
  ];
  const s2 = (t) => t < CUT.s4;
  return {
    g, cast, shots, labels,
    update(t) {
      const early = s2(t);
      doc1.actor.g.visible = doc2.actor.g.visible = hk.visible = early;
      fogs.forEach((f) => { f.g.visible = early; });
      cut.visible = shell.visible = pail.visible = mom.actor.g.visible = !early;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
