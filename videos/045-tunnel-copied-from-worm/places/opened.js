// 045 place: the tunnel OPENED, 1843. Two spots:
//   ARCHES x = 0    flight 7 (CUT.s7)  the finished twin passages, gas-lit, paved; visitors stroll under the Thames
//   SHAFT  x = SX   flight 9 (CUT.s9)  the round entrance shaft: visitors come down the spiral stairs, reach the twin
//                                      arches at the bottom and walk in, looking up at the brick vault
// Tunnel space as in props.js (passages along z, floor y = 0). Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, signTex, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { GENT, LADY, LADY2, BOY, BRUNEL, PW, WH, PX, TW, TH, twinTunnel, sectionShape, gasLamp, brickTex, pavingTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const GASLIT = {
  sunDir: dir(8, 28), sun: '#ffe2b8', sunI: 2.2,
  top: '#7a6048', hor: '#c8a078', gnd: '#4a3a2e', glow: 0.5, disc: 0, envI: 1.1,
  haze: '#7a5c42', hazeD: 0.012, charTint: '#fff0d8', charShadow: [0.66, 0.62, 0.64], bloom: 0.8, exposure: 1.3, sat: 1.12,
};
const SHAFT_MOOD = { ...GASLIT, sunDir: dir(25, 64), sunI: 2.8, top: '#9ab0c8', hor: '#e0c8a8', envI: 1.25, hazeD: 0.008 };
const SX = 90, SR = 8.5, CHORD = 6.0, TOPY = 17; // the shaft: centre x, radius, the arches' face at z = -CHORD, its rim
const STEP = 0.18, RIN = 6.5, ROUT = SR - 0.05;
const TH1 = Math.PI + 0.82, DROP = 3.4; // the stairs end at angle TH1 (three.js cylinder angle), DROP m of fall per radian
const helix = (a) => [SX + Math.sin(TH1 + a) * 7.3, a > 0.02 ? a * DROP + 0.09 : 0, Math.cos(TH1 + a) * 7.3]; // a = radians above the bottom
const between = (t, a, b) => t >= a && t < b;

export function buildOpened() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const lamps = [];
  const lampAt = (x, y, z, yaw) => { const l = gasLamp(); at(l, x, y, z, yaw); g.add(l); return l; };

  // ================= ARCHES =================
  const OPEN = [-27, -18, -9, 0, 9];
  g.add(twinTunnel(14, -40, { openings: OPEN, brick: '#c47a4e', floor: 'road', seed: 7 }));
  // gas lamps on the middle wall between the arches and on the outer walls, with their pools of light
  for (const z of [-22.5, -13.5, -4.5, 4.5]) for (const s of [-1, 1]) {
    lampAt(s * 0.6, 2.7, z, s > 0 ? Math.PI / 2 : -Math.PI / 2);
    lampAt(s * (PX + PW / 2), 2.7, z + 2, s > 0 ? -Math.PI / 2 : Math.PI / 2);
    if (z > -15) { const pl = new THREE.PointLight('#ffcf8a', 4.5, 9, 2); pl.position.set(s * 1.3, 2.4, z); g.add(pl); lamps.push(pl); }
  }
  // a kerb along each passage, benches, a plaque
  for (const s of [-1, 1]) for (const k of [-1, 1]) g.add(M(rbox(0.25, 0.12, 54, 0.03), matte('#cfc4b2', 0.7), { at: [s * PX + k * (PW / 2 - 0.5), 0.06, -13] }));
  const bench = () => G(M(rbox(1.6, 0.08, 0.45, 0.02), paint('#5a3a26', { roughness: 0.4 }), { at: [0, 0.48, 0] }), M(rbox(1.6, 0.4, 0.06, 0.02), paint('#5a3a26', { roughness: 0.4 }), { at: [0, 0.75, -0.2] }), ...[-0.7, 0.7].map((x) => M(rbox(0.06, 0.48, 0.4, 0.01), iron(0.4), { at: [x, 0.24, 0] })));
  for (const [x, z, y] of [[-4.2, -6, Math.PI / 2], [-4.2, -15, Math.PI / 2], [4.2, -10, -Math.PI / 2], [-1.0, 2, -Math.PI / 2]]) g.add(at(bench(), x, 0, z, y));
  g.add(M(new THREE.PlaneGeometry(1.6, 0.8), mapped(signTex(['THAMES TUNNEL', 'OPENED 1843'], { w: 512, h: 256, bg: '#24323a', fg: '#f2c25a', border: '#f2c25a' }), 0.4), { at: [-PX - PW / 2 + 0.02, 2.2, -1.2], rot: [0, Math.PI / 2, 0], cast: false }));
  // visitors walking toward us down the left passage
  const L = -PX;
  const v1 = add('gent', GENT, { at: [L + 0.5, 0, -9], yaw: 0, face: 'happy' });
  const v2 = add('lady', LADY, { at: [L - 0.45, 0, -8.6], yaw: 0, face: 'happy' });
  const v3 = add('boy', BOY, { at: [L - 1.2, 0, -7.6], yaw: 0.1, face: 'happy' });
  const v4 = add('lady2', LADY2, { at: [L + 1.0, 0, -15], yaw: 0, face: 'calm' });
  const v5 = add('gent2', BRUNEL, { at: [PX, 0, -12], yaw: Math.PI, face: 'calm' });
  v1.at(CUT.s7 - 1).walkTo([L + 0.5, 0, -2.4], { speed: 1.2 });
  v2.at(CUT.s7 - 1).walkTo([L - 0.45, 0, -2.0], { speed: 1.2 });
  v3.at(CUT.s7 - 1).walkTo([L - 1.2, 0, -1.0], { speed: 1.25 });
  v4.at(CUT.s7 - 1).walkTo([L + 1.0, 0, -9], { speed: 1.1 });
  v5.at(CUT.s7 - 1).walkTo([PX, 0, -22], { speed: 1.1 });
  v2.at(W.walk - 0.3).lookAt([L - 0.6, 5.2, -4.5], { dur: 1.4 });
  v1.at(W.y1843 + 0.2).lookAt(v2, { dur: 0.8 }).then.lookAt([L + 1, 3.6, 5], { dur: 1.2 });
  v3.at(W.walk).point([L - 0.8, 5.0, -6], { hand: 'R', hold: 1.1 }).lookAt([L - 0.8, 5.0, -6], { dur: 1.1 });

  // ================= SHAFT =================
  const sh = new THREE.Group();
  sh.position.x = SX;
  g.add(sh);
  const sbt = brickTex('#c47a4e', 21, 10); sbt.repeat.set(2 * Math.PI * SR / 1.3, TOPY / 1.3);
  const wallM = new THREE.MeshStandardMaterial({ map: sbt, roughness: 0.66, side: THREE.DoubleSide });
  const GAP = Math.acos(CHORD / SR); // half the angle the arches' face takes out of the round wall
  sh.add(M(new THREE.CylinderGeometry(SR, SR, TOPY + 1, 64, 1, true, Math.PI + GAP, 2 * Math.PI - 2 * GAP), wallM, { at: [0, (TOPY - 1) / 2, 0], cast: false }));
  // the face with the twin arches, and the wall above them
  const fb = brickTex('#c47a4e', 22, 10); fb.repeat.set(1 / 1.3, 1 / 1.3);
  const faceM = new THREE.MeshStandardMaterial({ map: fb, roughness: 0.66, side: THREE.DoubleSide });
  sh.add(M(new THREE.ShapeGeometry(sectionShape(), 16), faceM, { at: [0, 0, -CHORD], cast: false }));
  const halfC = Math.sqrt(SR * SR - CHORD * CHORD);
  const fill = (x0, x1, y0, y1) => { const p = new THREE.PlaneGeometry(x1 - x0, y1 - y0), uv = p.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 1.3, uv.getY(i) * (y1 - y0) / 1.3); return M(p, faceM, { at: [(x0 + x1) / 2, (y0 + y1) / 2, -CHORD], cast: false }); };
  sh.add(fill(-halfC - 0.1, halfC + 0.1, TH, TOPY), fill(-halfC - 0.1, -TW / 2, -0.6, TH), fill(TW / 2, halfC + 0.1, -0.6, TH));
  // a stone band and a keystone over each arch
  for (const xc of [-PX, PX]) {
    sh.add(M(new THREE.TorusGeometry(PW / 2 + 0.12, 0.14, 8, 28, Math.PI), matte('#e4d8c0', 0.6), { at: [xc, WH, -CHORD + 0.08] }));
    sh.add(M(rbox(0.5, 0.6, 0.3, 0.04), matte('#e4d8c0', 0.6), { at: [xc, WH + PW / 2 + 0.1, -CHORD + 0.1] }));
  }
  const tun = twinTunnel(-CHORD, -40, { openings: [-12, -21, -30], brick: '#c47a4e', floor: 'road', seed: 9 });
  sh.add(tun);
  const fl = pavingTex('#b8ab98', 12); fl.repeat.set(SR, SR);
  sh.add(M(new THREE.CircleGeometry(SR, 48), mapped(fl, 0.55), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.003, 0], cast: false }));
  // daylight at the top of the shaft
  sh.add(M(new THREE.CircleGeometry(SR, 48), glow('#fff6e0', 1.5), { rot: [Math.PI / 2, 0, 0], at: [0, TOPY + 0.5, 0], cast: false }));
  // the spiral stairs: treads round the wall, an iron rail on the inside, from the floor up to the top
  const dA = STEP / DROP;
  const NSTEP = Math.floor(4.45 / dA);
  const tread = new THREE.InstancedMesh(rbox(ROUT - RIN, 0.08, 0.42, 0.02), paint('#d9cdb4', { roughness: 0.4, clearcoat: 0.3 }), NSTEP);
  const riser = new THREE.InstancedMesh(new THREE.BoxGeometry(ROUT - RIN, STEP, 0.04), matte('#a8987e', 0.7), NSTEP);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < NSTEP; i++) {
    const a = (i + 0.5) * dA, th = TH1 + a, rm = (RIN + ROUT) / 2;
    q.setFromAxisAngle(Y, th + Math.PI / 2);
    tread.setMatrixAt(i, mtx.compose(v.set(Math.sin(th) * rm, (i + 1) * STEP - 0.04, Math.cos(th) * rm), q, one));
    riser.setMatrixAt(i, mtx.compose(v.set(Math.sin(th - dA / 2) * rm, (i + 0.5) * STEP, Math.cos(th - dA / 2) * rm), q, one));
  }
  tread.castShadow = true; tread.receiveShadow = true;
  sh.add(tread, riser);
  const railPts = [];
  for (let a = 0; a <= NSTEP * dA; a += 0.08) railPts.push([Math.sin(TH1 + a) * (RIN + 0.05), a * DROP + 1.0, Math.cos(TH1 + a) * (RIN + 0.05)]);
  sh.add(M(pipe(railPts, 0.035, 6, railPts.length * 2), paint('#24323a', { roughness: 0.3 })));
  for (let a = 0.1; a < NSTEP * dA; a += 0.22) sh.add(M(cyl(0.018, 1.0, 5), iron(0.4), { at: [Math.sin(TH1 + a) * (RIN + 0.05), a * DROP + 0.5, Math.cos(TH1 + a) * (RIN + 0.05)] }));
  // gas lamps round the shaft wall, lit
  for (let i = 0; i < 6; i++) {
    const a = TH1 + 0.3 + i * 0.75, y = 1.2 + (0.3 + i * 0.75) * DROP + 1.4;
    const l = gasLamp();
    l.position.set(Math.sin(a) * (SR - 0.02), y, Math.cos(a) * (SR - 0.02));
    l.rotation.y = a + Math.PI;
    sh.add(l);
  }
  for (const [x, y, z] of [[-3, 3.0, -3], [3, 3.0, -3], [0, 7, 3]]) { const pl = new THREE.PointLight('#ffcf8a', 6, 12, 2); pl.position.set(x, y, z); sh.add(pl); lamps.push(pl); }
  // the visitors: down the last of the stairs, across the floor, into the left arch
  const stairs = (r, a0, speed, t0, end) => {
    let c = r.at(t0);
    for (let a = a0 - 0.45; a > 0.01; a -= 0.45) c = c.walkTo(helix(a), { speed }).then;
    c = c.walkTo(helix(0), { speed }).then;
    c = c.walkTo([(SX - PX - 0.7 + end[0]) / 2, 0, -CHORD + 0.4], { speed: speed * 0.9 }).then;
    return c.walkTo(end, { speed: speed * 0.85 });
  };
  const s1 = add('s_gent', GENT, { at: helix(0.6), yaw: 0, face: 'happy' });
  const s2 = add('s_lady', LADY, { at: helix(0.75), yaw: 0, face: 'happy' });
  const s3 = add('s_boy', BOY, { at: helix(0.9), yaw: 0, face: 'happy' });
  const s4 = add('s_lady2', LADY2, { at: helix(1.4), yaw: 0, face: 'calm' });
  const WALK0 = CUT.s9 - 0.3;
  stairs(s1, 0.6, 2.6, WALK0, [SX - PX + 0.55, 0, -CHORD - 2.4]);
  stairs(s2, 0.75, 2.6, WALK0, [SX - PX - 0.4, 0, -CHORD - 2.0]);
  stairs(s3, 0.9, 2.7, WALK0, [SX - PX - 1.15, 0, -CHORD - 1.1]);
  stairs(s4, 1.4, 2.5, WALK0, [SX - PX + 1.1, 0, -CHORD - 0.2]);
  // while they come down the stairs the camera keeps them in the middle of the frame (the shot's adjust, below)
  const self = {};
  const _h = new THREE.Vector3();
  const track = (t, pos, look) => {
    const w = 1 - Math.min(1, Math.max(0, (t - 41.5) / 0.8));
    if (w <= 0) return;
    let x = 0, y = 0, z = 0;
    for (const r of [s1, s2, s3]) { const p = r.rootAt(t); x += p.x / 3; y += p.y / 3; z += p.z / 3; }
    const o = self.origin || [0, 0, 0];
    look.lerp(_h.set(x + o[0], y + 1.2 + o[1], z + o[2]), w * w * (3 - 2 * w));
  };
  s2.at(W.arches - 0.2).lookAt([SX - PX, WH + 1.2, -CHORD - 4], { dur: 1.6 }).face('happy');
  s2.at(W.river3 - 0.1).gasp(0.9);
  s1.at(W.brick).lookAt([SX - PX, WH + 1, -CHORD - 5], { dur: 1.5 });
  s1.at(W.river3 - 0.2).point([SX - PX + 0.2, WH + 1.4, -CHORD - 5], { hand: 'R', hold: 1.3 }).face('smug');
  s1.at(W.river3).says(1.0);
  s3.at(W.arches + 0.2).lookAt([SX - PX - 0.8, WH + 1.2, -CHORD - 3], { dur: 2.4 });

  // ---- footfall dust ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 2, size: 0.2, color: '#c9b9a0', life: 0.5, spread: 0.15, opacity: 0.22, seed: Math.round(e.t * 100) });
  timed.push((t) => { dust.update(t); lamps.forEach((l, i) => { l.intensity = l.intensity * 0 + (i < 6 ? 4.5 : 6) * (0.94 + 0.06 * Math.sin(t * 7 + i)); }); });

  const shots = [
    { name: 'opened: 1843, people walk under the Thames', from: CUT.s7, to: CUT.s8, in: 'flash', mood: GASLIT, shadow: 18, hazeD: 0.012,
      T: [CUT.s7, W.y1843, W.walk, CUT.s8],
      pos: [[L + 0.1, 1.7, 5.6], [L + 0.1, 1.75, 5.0], [L + 0.05, 1.9, 4.2], [L, 2.0, 3.6]],
      look: [[L, 1.5, -6], [L, 1.6, -6], [L, 2.4, -6], [L, 2.7, -6]],
      fov: [36, 36, 37, 38], focusOn: [L, 1.5, -1.6], K: 70, band: 0.05 },
    { name: 'opened: down the stairs to the brick arches', from: CUT.s9, to: CUT.s10, in: 'whip', dir: 1, mood: SHAFT_MOOD, shadow: 26, hazeD: 0.008,
      T: [CUT.s9, W.came, W.stairs, W.arches, W.river3, CUT.s10],
      adjust: track,
      pos: [[SX - 2.6, 4.4, -3.6], [SX - 2.8, 3.4, -4.6], [SX - 2.6, 2.4, -8.0], [SX - 2.7, 2.1, -9.8], [SX - 2.8, 1.8, -13.4], [SX - 2.7, 1.75, -14.6]],
      look: [[SX - 6.6, 2.8, 0.5], [SX - 6.2, 2.0, -1.2], [SX - 4.6, 1.4, -4.0], [SX - 3.8, 1.5, -5.0], [SX - 2.9, 2.0, -7.0], [SX - 2.8, 2.2, -7.6]],
      fov: [36, 36, 36, 36, 36, 36], focus: [6.4, 5.4, 5.6, 6.2, 5.6, 6.0], K: 60, band: 0.05 },
  ];
  const labels = [
    ['1843', { at: [L, 3.6, -3], from: W.y1843, to: CUT.s8 - 0.05, size: 0.065 }],
    ['BRICK ARCHES', { at: [SX - PX, WH + 1.3, -CHORD - 2.0], from: W.brick, to: W.river3 - 0.1, size: 0.05 }],
    ['THE RIVER IS UP THERE', { at: [SX - PX, WH + 1.6, -CHORD - 4.5], from: W.river3, to: CUT.s10 - 0.05, size: 0.045 }],
  ];
  return Object.assign(self, {
    g, cast, shots, labels,
    update(t) {
      const arches = t < CUT.s8;
      for (const r of cast.roles) r.actor.g.visible = r.name.startsWith('s_') ? !arches : arches;
      for (const f of timed) f(t);
      cast.update(t);
    },
  });
}
