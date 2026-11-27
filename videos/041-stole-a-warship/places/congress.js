// 041 place: the HOUSE OF REPRESENTATIVES, 1875 (flight 10, CUT.s10). The chamber: rows of desks facing the Speaker's
// rostrum (at -z), columns, a gallery rail, tall windows, a chandelier, the flag. Robert Smalls sits at his desk in
// the front row among other members. One short push in on him.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, plankTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { swivelChair, rug, framed, inkwell, paperStack, pendant, WALNUT } from '@kit/toy/furniture.js';
import { makeCast } from '@kit/actor';
import { actor, SMALLS_1875, MEMBERS } from '../people.js';
import { cloth, usFlagTex } from '../ships.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const HALL = { ...MOOD.ROOM, sunDir: dir(-30, 55), sun: '#fff0d8', sunI: 2.6, envI: 1.0, top: '#9a8a70', hor: '#e8d6b4', haze: '#d8c4a0', hazeD: 0.004, exposure: 1.05 };
const SEAT = 0.46;

function memberDesk() {
  const g = new THREE.Group(), wd = matte('#6a3c24', 0.5);
  g.add(M(rbox(0.95, 0.05, 0.55, 0.015), paint('#6a3c24', { roughness: 0.35 }), { at: [0, 0.74, 0] }));
  g.add(M(rbox(0.95, 0.66, 0.04, 0.01), wd, { at: [0, 0.38, -0.25] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.04, 0.72, 0.52, 0.01), wd, { at: [s * 0.45, 0.36, 0] }));
  g.add(M(rbox(0.6, 0.012, 0.36, 0.004), mapped(canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#2f4a3b'; c.fillRect(0, 0, w, h); }), 0.6), { at: [0, 0.772, 0.02] }));
  return g;
}

export function buildCongress() {
  const g = new THREE.Group();
  // floor, carpet, walls, columns, windows, gallery
  const fl = plankTex('#8a5a34', 3, 10, [1, 1]); fl.repeat.set(6, 6);
  g.add(M(new THREE.PlaneGeometry(24, 24), mapped(fl, 0.5), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(at(rug(9, 8, { field: '#7a2a2c', border: '#2a3a5a', cream: '#d9c49a' }), 0, 0.006, 1.2));
  const wall = matte('#d9c6a2', 0.85);
  g.add(M(rbox(24, 9, 0.3, 0.05), wall, { at: [0, 4.5, -8] }), M(rbox(24, 9, 0.3, 0.05), wall, { at: [0, 4.5, 8] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.3, 9, 16, 0.05), wall, { at: [s * 9, 4.5, 0] }));
  for (const [x, z] of [[-6, -7.4], [6, -7.4], [-8.4, -3], [8.4, -3], [-8.4, 3], [8.4, 3], [-6, 7.4], [6, 7.4]]) {
    g.add(M(cyl(0.35, 6.2, 20), paint('#f0e6d2', { roughness: 0.4 }), { at: [x, 3.1, z] }), M(rbox(1.0, 0.35, 1.0, 0.05), paint('#f0e6d2'), { at: [x, 6.35, z] }), M(rbox(0.9, 0.3, 0.9, 0.05), paint('#f0e6d2'), { at: [x, 0.15, z] }));
    g.add(M(lathe([[0.35, 0], [0.5, 0.2], [0.5, 0.3], [0, 0.3]], 20), brass(0.25), { at: [x, 5.9, z] }));
  }
  // the gallery: a balcony along the back and sides at 4.2 m with a brass rail and red bunting
  for (const [x, z, w, d] of [[0, 6.6, 18, 2.4], [-7.8, 0, 2.4, 13], [7.8, 0, 2.4, 13]]) {
    g.add(M(rbox(w, 0.3, d, 0.05), paint('#e8dcc4'), { at: [x, 4.2, z] }));
    const ex = d > w ? x + (x > 0 ? -1.2 : 1.2) : x, ez = d > w ? z : z - 1.2;
    g.add(M(rbox(d > w ? 0.08 : w, 0.9, d > w ? d : 0.08, 0.02), matte('#6a3c24', 0.6), { at: [ex, 4.8, ez] }));
    g.add(M(rbox(d > w ? 0.1 : w, 0.08, d > w ? d : 0.1, 0.02), brass(0.25), { at: [ex, 5.28, ez] }));
    g.add(M(rbox(d > w ? 0.05 : w * 0.96, 0.45, d > w ? d * 0.96 : 0.05, 0.02), matte('#8a1f2c', 0.8), { at: [ex + (d > w ? (x > 0 ? -0.06 : 0.06) : 0), 4.05, ez + (d > w ? 0 : -0.06)] }));
  }
  // tall windows with light, portraits, a clock
  for (const z of [-5, 0, 5]) for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(1.6, 3.2), glow('#fff2d8', 1.3), { at: [s * 8.84, 6.8, z], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  for (const [x, i] of [[-4, 0], [4, 1]]) { const f = framed(1.3, 1.6, (c, w, h) => { c.fillStyle = ['#4a3a30', '#3a4038'][i]; c.fillRect(0, 0, w, h); c.fillStyle = '#e0c8a8'; c.beginPath(); c.arc(w / 2, h * 0.38, w * 0.2, 0, 6.28); c.fill(); c.fillStyle = '#1d1c22'; c.fillRect(w * 0.25, h * 0.6, w * 0.5, h * 0.4); }, { gilt: true, seed: i }); at(f, x, 5.6, -7.84); g.add(f); }
  // the Speaker's rostrum and the flag behind it
  const ros = G(M(rbox(4.2, 1.2, 1.4, 0.05), paint('#5a3220', { roughness: 0.3 }), { at: [0, 0.6, 0] }), M(rbox(4.4, 0.08, 1.5, 0.02), brass(0.2), { at: [0, 1.22, 0] }), M(rbox(2.4, 0.9, 1.0, 0.05), paint('#5a3220', { roughness: 0.3 }), { at: [0, 1.7, -0.9] }), M(rbox(2.6, 0.07, 1.1, 0.02), brass(0.2), { at: [0, 2.17, -0.9] }));
  ros.add(M(new THREE.PlaneGeometry(2.6, 0.5), mapped(canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#5a3220'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8a24a'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); }), 0.4), { at: [0, 0.6, 0.71], cast: false }));
  at(ros, 0, 0, -5.6);
  g.add(ros);
  const flag = cloth(usFlagTex(), { w: 3.2, h: 1.9, seed: 2, amp: 0.05 });
  flag.position.set(-1.6, 4.6, -7.75);
  g.add(flag, M(cyl(0.04, 4, 8), brass(0.2), { at: [-1.6, 3.6, -7.7] }));
  const chand = pendant({ drop: 2.4, r: 0.45, lit: true });
  at(chand, 0, 9, 0.5);
  g.add(chand);
  // desks and chairs: two rows facing the rostrum (-z), papers and inkwells on them
  const deskSpots = [];
  for (let row = 0; row < 2; row++) for (let i = -3; i <= 3; i++) {
    const x = i * 1.25, z = -1.2 + row * 1.7 + Math.abs(i) * 0.12, a = -i * 0.07;
    const d = memberDesk(); at(d, x, 0, z, a); g.add(d);
    const sx = x + Math.sin(a) * 0.55, sz = z + Math.cos(a) * 0.55;
    const ch = swivelChair({ seat: SEAT, base: WALNUT, pad: '#7a2a2c' }); at(ch, sx, 0, sz + 0.05, a + Math.PI); g.add(ch);
    const ink = inkwell(); at(ink, x + 0.3, 0.775, z - 0.05, a); g.add(ink);
    const ps = paperStack({ w: 0.24, d: 0.32, h: 0.03, seed: row * 7 + i + 4 }); at(ps, x - 0.15, 0.775, z, a + 0.2); g.add(ps);
    deskSpots.push({ x: sx, z: sz, yaw: a + Math.PI, row, i });
  }
  // members: Smalls in the front row, others round him
  const cast = makeCast(g);
  const who = [[0, 1, 'smalls', SMALLS_1875], [0, -1, 'm0', MEMBERS[0]], [0, 3, 'm1', MEMBERS[1]], [1, 0, 'm2', MEMBERS[2]], [1, 2, 'm3', MEMBERS[3]], [0, -2, 'm4', MEMBERS[4]], [1, -1, 'm5', MEMBERS[1]], [1, 3, 'm6', MEMBERS[0]], [0, 2, 'm7', MEMBERS[4]], [1, 1, 'm8', MEMBERS[2]]];
  const roles = {};
  for (const [row, i, name, look] of who) {
    const s = deskSpots.find((d) => d.row === row && d.i === i);
    const ro = cast.add(name, actor(look), { at: [s.x, 0, s.z], yaw: s.yaw, face: 'calm' });
    ro.at(-10).sit({ seat: SEAT + 0.02, feet: 0.5 });
    roles[name] = ro;
  }
  const sm = roles.smalls;
  sm.at(CUT.s10 - 0.5).lookAt([0, 1.9, -5.6], { dur: 1.2 });
  sm.at(W.smalls4 - 0.15).lookAt([-1.6, 1.8, -3.4], { dur: 1.6 }).face('happy');
  sm.at(W.sat).nod(1);
  roles.m0.at(CUT.s10).lookAt([0, 2.0, -5.6], { dur: 3 });
  roles.m1.at(CUT.s10).lookAt(sm, { dur: 3 });
  roles.m2.at(CUT.s10).lookAt([0, 2.0, -5.6], { dur: 3 });
  roles.m3.at(CUT.s10 + 0.3).lookAt(sm, { dur: 3 });
  roles.m4.at(CUT.s10).lookAt([0, 2.0, -5.6], { dur: 3 });

  const F10 = [CUT.s10, W.smalls4, CUT.end];
  const shots = [
    { name: 'congress, 1875: Smalls at his desk in the House', from: CUT.s10, to: CUT.end, in: 'flash', mood: HALL, shadow: 9, hazeD: 0.003,
      T: F10,
      pos: [[-1.4, 2.6, -3.6], [-0.9, 2.2, -3.1], [-0.6, 2.0, -2.7]],
      look: [[1.1, 1.05, -0.4], [1.2, 1.05, -0.5], [1.25, 1.05, -0.55]],
      fov: [36, 33, 31], focus: [4.0, 3.2, 2.7], K: [60, 60, 60], band: 0.04 },
  ];
  const labels = [
    ['U.S. CONGRESS, 1875', { at: [0.1, 2.05, -1.5], from: W.thirteen + 0.05, to: CUT.end, size: 0.046, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      flag.userData.update(t, 0.3);
      cast.update(t);
    },
  };
}
