// 038 place: THE PRIZE STAGE, 2009. A small theatre stage: red curtains, a gilt arch, a wooden lectern with a
// microphone, a banner, stage lamps, paper planes drifting in from the audience. ONE flight (CUT.s6):
// "He wrote it up": old Unger holds up his paper; "in 2009 he won an Ig Nobel Prize": the host walks over and hands
// him the prize, and he lifts it. (The prize object is generic; it is not a copy of the real one.)
// Local space: stage floor y = STAGE_H, back curtain z = BACK, cameras at +z (the audience side).
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  G, M, at, rbox, cyl, lathe, F, paint, matte, mapped, brass, steel, glow, canvasTex, rng, ink,
  TAU, seg, sm, FONT, UNGER_OLD, HOST, letterTex, heldCard, upright,
} from '../props.js';
import { signTex } from '@kit/toy/parts.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const THEATRE = {
  ...MOOD.ROOM, sunDir: dir(-15, 40), sun: '#fff0d8', sunI: 3.0,
  top: '#4a2a3a', hor: '#c88a6a', gnd: '#2a1a20', glow: 0.8, disc: 0, envI: 0.9,
  haze: '#5a3040', hazeD: 0.01, charTint: '#fff4e4', charShadow: [0.78, 0.72, 0.78], bloom: 0.7, exposure: 0.98, sat: 1.15,
};
const BACK = -2.6, SH = 0.6; // back curtain, stage height
const U_AT = [-0.4, SH, 0.1], H_IN = [1.8, SH, 0.7], H_AT = [0.45, SH, 0.6];
const GIVE = W.won - 0.05; // the prize changes hands

function curtain(w, h, color, seed = 1) {
  const g = new THREE.Group(), r = rng(seed), m = paint(color, { roughness: 0.55, clearcoat: 0.25 });
  for (let x = -w / 2; x < w / 2; x += 0.16) g.add(M(cyl(0.1, h, 12), m, { at: [x + r() * 0.02, h / 2, (r() - 0.5) * 0.06] }));
  return g;
}
function trophy() {
  const g = new THREE.Group(), gold = brass(0.12);
  g.add(M(rbox(0.12, 0.05, 0.12, 0.01), F.wood(F.EBONY, 5), { at: [0, 0.025, 0] }));
  g.add(M(lathe([[0, 0], [0.03, 0], [0.012, 0.03], [0.012, 0.08], [0.05, 0.12], [0.065, 0.2], [0, 0.2]], 24), gold, { at: [0, 0.05, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.03, 0.007, 6, 14, Math.PI), gold, { at: [s * 0.065, 0.2, 0], rot: [0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2] }));
  ink(g.children[1], 0.008);
  return g;
}
function lectern() {
  const g = new THREE.Group(), wd = F.wood(F.WALNUT, 17);
  g.add(M(rbox(0.6, 1.0, 0.45, 0.03), wd, { at: [0, 0.5, 0] }), M(rbox(0.66, 0.05, 0.55, 0.02), wd, { at: [0, 1.06, -0.02], rot: [0.25, 0, 0] }));
  g.add(M(new THREE.CircleGeometry(0.13, 32), mapped(canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f2c86a'; c.beginPath(); c.arc(64, 64, 62, 0, TAU); c.fill(); c.fillStyle = '#7a1e2a'; c.font = `800 52px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('IG', 64, 68); }), 0.3, { metalness: 0.4 }), { at: [0, 0.62, 0.228], cast: false }));
  g.add(M(cyl(0.008, 0.35, 8), steel(0.2), { at: [0.12, 1.2, 0.05], rot: [0.5, 0, 0] }), M(new THREE.SphereGeometry(0.03, 12, 8), matte('#2a2a30', 0.4), { at: [0.12, 1.36, 0.14] }));
  return g;
}
function plane() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#fbf7ee', roughness: 0.6, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.16, s * 0.07, 0.01, -0.08, 0, -0.03, -0.08], 3));
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, m));
  }
  return g;
}

export function buildTheatre() {
  const g = new THREE.Group(), timed = [];
  // the house: dark floor, the stage, its lip, footlights
  g.add(M(new THREE.PlaneGeometry(30, 30), matte('#3a2228', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 6], cast: false }));
  const boards = F.woodTex(F.OAK, 4, [3, 2]);
  g.add(M(new THREE.BoxGeometry(7, SH, 4.4), new THREE.MeshPhysicalMaterial({ map: boards, roughness: 0.35, clearcoat: 0.6 }), { at: [0, SH / 2, -0.4] }));
  g.add(M(rbox(7.05, 0.08, 0.08, 0.02), brass(0.2), { at: [0, SH - 0.02, 1.82] }), M(rbox(7, SH - 0.1, 0.05, 0.01), paint('#6a1e28', { roughness: 0.4 }), { at: [0, (SH - 0.1) / 2, 1.82] }));
  for (let i = 0; i < 9; i++) g.add(M(new THREE.SphereGeometry(0.045, 10, 8), glow('#ffe2a6', 2.2), { at: [-3 + i * 0.75, SH + 0.03, 1.72], cast: false }));
  // curtains: the back drape, two side legs gathered, a valance; a gilt arch round it all
  g.add(at(curtain(6.4, 3.6, '#a3222e', 3), 0, SH, BACK));
  for (const s of [-1, 1]) g.add(at(curtain(1.1, 3.6, '#8a1c28', 5 + s), s * 2.9, SH, 0.9));
  g.add(M(rbox(6.8, 0.55, 0.2, 0.06), paint('#8a1c28', { roughness: 0.5 }), { at: [0, SH + 3.4, 1.0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.3, 4.4, 0.3, 0.05), brass(0.3), { at: [s * 3.55, 2.2, 1.4] }));
  g.add(M(rbox(7.4, 0.32, 0.32, 0.05), brass(0.3), { at: [0, 4.3, 1.4] }));
  // the banner
  const ban = M(new THREE.PlaneGeometry(2.6, 0.55), mapped(signTex(['IG NOBEL PRIZES'], { w: 1024, h: 216, bg: '#f6efe0', fg: '#7a1e2a', border: '#c9a24a' }), 0.5), { at: [0, SH + 2.65, BACK + 0.25], cast: false });
  g.add(ban, M(cyl(0.02, 2.9, 8), brass(0.2), { at: [0, SH + 2.95, BACK + 0.26], rot: [0, 0, Math.PI / 2] }));
  // lectern, a table with the other prizes, chairs, a potted palm, stage lamps
  g.add(at(lectern(), -1.15, SH, 0.0, 0.25));
  const tbl = F.smallTable({ w: 1.1, d: 0.5, h: 0.75, base: F.WALNUT });
  g.add(at(tbl, 1.9, SH, -1.2, -0.2));
  for (let i = 0; i < 3; i++) { const tr = trophy(); at(tr, 1.55 + i * 0.32, SH + 0.75, -1.2 + (i % 2) * 0.08); g.add(tr); }
  for (let i = 0; i < 4; i++) g.add(at(F.sideChair({ pad: '#2f5d8a' }), -2.4 + i * 0.6, SH, -1.7, 0));
  for (const s of [-1, 1]) {
    const lamp = G(M(cyl(0.02, 1.7, 8), iron(), { at: [0, 0.85, 0] }), M(cyl(0.16, 0.3, 16, 0.1), paint('#1d1c22', { roughness: 0.3 }), { at: [0, 1.75, 0.05], rot: [0.9, 0, 0] }), M(cyl(0.14, 0.01, 16), glow('#fff0cc', 2.5), { at: [0, 1.7, 0.18], rot: [0.9, 0, 0], cast: false }), M(cyl(0.25, 0.04, 16), iron(), { at: [0, 0.02, 0] }));
    g.add(at(lamp, s * 2.5, SH, 0.9, -s * 0.4));
  }
  // paper planes, thrown from the audience: each flies a gentle arc and lands on the stage
  const planes = [];
  const r = rng(13);
  for (let i = 0; i < 8; i++) {
    const p = plane();
    p.scale.setScalar(1.4);
    g.add(p);
    planes.push({ p, t0: CUT.s6 - 0.6 + i * 0.5 + r() * 0.3, a: [(r() - 0.5) * 5, 2.2 + r() * 1.0, 3.6], b: [(r() - 0.5) * 4, SH + 0.02, -0.6 - r() * 1.4], dur: 1.6 + r() * 0.6 });
  }
  timed.push((t) => {
    for (const o of planes) {
      const u = Math.min(1, Math.max(0, (t - o.t0) / o.dur));
      o.p.visible = t >= o.t0;
      const x = o.a[0] + (o.b[0] - o.a[0]) * u, z = o.a[2] + (o.b[2] - o.a[2]) * u;
      const y = o.a[1] + (o.b[1] - o.a[1]) * u + 1.2 * Math.sin(Math.PI * u) * (1 - u * 0.3);
      o.p.position.set(x, y, z);
      o.p.rotation.set(u < 1 ? 0.15 - 0.5 * u : 0, Math.atan2(o.b[0] - o.a[0], o.b[2] - o.a[2]), u < 1 ? 0.2 * Math.sin(t * 5 + o.t0) : 0.3);
    }
  });

  // ---- the people ----
  const cast = makeCast(g);
  const u = cast.add('unger', makeStickman(UNGER_OLD), { at: U_AT, yaw: 0.15, face: 'happy' });
  const host = cast.add('host', makeStickman(HOST), { at: H_IN, yaw: -1.2, face: 'happy' });
  const paper = heldCard(letterTex(), 0.24, 0.32), prize = trophy();
  g.add(paper, prize);
  cast.attach(paper, -10, u.actor.sockets.handL, { spin: upright(u.actor, [0, 0.16, 0.03], 0) });
  u.at(-10).carry({ hand: 'L', carry: [0.45, -0.22, 0.72] });
  cast.attach(prize, -10, host.actor.sockets.handR, { spin: upright(host.actor, [0, -0.02, 0.02], 0) });
  host.at(-10).carry({ hand: 'R', carry: [0.4, -0.2, 0.6] });
  u.at(CUT.s6).lookAt([0.4, 1.9, 6], { dur: 1.2 });
  u.at(W.y2009 - 0.2).lookAt(host, { dur: 1.0 }).face('happy');
  host.at(W.y2009 - 0.6).walkTo(H_AT, { yaw: -1.0 });
  host.at(GIVE - 0.4).reach(() => { const q = u.rootAt(GIVE); return [q.x + 0.22, SH + 0.98, q.z + 0.3]; }, { hand: 'R', hold: 0.5 });
  u.at(GIVE - 0.35).reach(() => { const q = u.rootAt(GIVE); return [q.x + 0.18, SH + 0.98, q.z + 0.32]; }, { hand: 'R', hold: 0.4 });
  cast.attach(prize, GIVE, u.actor.sockets.handR, { spin: upright(u.actor, [0, -0.02, 0.02], 0) });
  u.at(GIVE + 0.05).carry({ hand: 'R', carry: [0.75, 0.45, 0.3], in: 0.35 }).lookAt([0.3, 1.9, 6], { dur: 1.5 }).face('laugh');
  host.at(GIVE + 0.12).carry({ hand: 'R', carry: [0.3, -0.45, 0.3], in: 0.3 });
  host.at(GIVE + 0.35).cheer(1.0);

  const shots = [{
    name: 'theatre: 2009, the Ig Nobel Prize', from: CUT.s6, to: CUT.s7, in: 'whip', dir: 1, mood: THEATRE, shadow: 8,
    T: [CUT.s6, W.won, CUT.s7],
    pos: [[0.5, 2.1, 6.4], [0.1, 2.0, 5.9], [-0.05, 1.95, 5.6]],
    look: [[-0.15, 1.65, 0.0], [-0.05, 1.68, 0.2], [-0.1, 1.7, 0.2]],
    fov: [32, 31, 30], focusOn: [0.0, 1.7, 0.2], K: 50, band: 0.05,
  }];
  const labels = [
    ['2009', { at: [-0.4, SH + 2.05, 0.1], from: W.y2009, to: W.ig - 0.1, size: 0.07, rim: '#f6c35a' }],
    ['IG NOBEL PRIZE', { at: [-0.1, SH + 2.05, 0.15], from: W.ig, to: CUT.s7 - 0.04, size: 0.055, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
const iron = () => steel(0.5);
