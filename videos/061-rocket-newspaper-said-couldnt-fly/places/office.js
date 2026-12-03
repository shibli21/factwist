// 061 place: the NEWSPAPER OFFICE (no real masthead anywhere). Two visits, one room:
//   flight 2 (CUT.office)   January 1920: the editor at his typewriter types, laughs, reads his own lines aloud with a
//                           grin and taps the page on "high schools" (JANUARY 1920, NO AIR, NO PUSH?)
//   flight 7 (CUT.office2)  July 1969: a younger editor stands beside the same desk holding up the fresh paper,
//                           sheepish (JULY 17, 1969, CORRECTION). The calendar and a few things on the desks have changed.
// Room: floor y = 0, back wall z = -3.2; the editor's desk is at z = -1.0, its sitter faces +z (toward the camera).
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, plankTex, signTex } from '@kit/toy/parts.js';
import { placeOn } from '@kit/toy/anchors.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import { EDITOR, EDITOR69, newspaper, newsTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LAMP = { ...sunAt(MOOD.ROOM, 30, 38), sunI: 1.8, exposure: 1.05 };
const BRIGHT = { ...sunAt(MOOD.ROOM, -25, 42), sun: '#fff3e2', sunI: 2.0, top: '#9a8a78', hor: '#e8dcc4', exposure: 1.08 };
const BACK = -3.2, LEFT = -2.6, RIGHT = 2.6, WH = 3.3;
const DZ = -1.0; // the editor's desk
const between = (t, a, b) => t >= a && t < b;

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  const r = rng(17);

  // ---- the room ----
  g.add(M(new THREE.PlaneGeometry(12, 10), mapped(plankTex('#6a4a34', 8, 12, [3, 3]), 0.65), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const upper = mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#dcd2b8'; c.fillRect(0, 0, w, h); const q = rng(5); for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(${q() > 0.5 ? '255,250,235' : '140,120,90'},${q() * 0.05})`; c.beginPath(); c.arc(q() * w, q() * h, 8 + q() * 30, 0, 6.283); c.fill(); } }, { repeat: [3, 2] }), 0.9);
  const lower = paint('#3f5a4a', { roughness: 0.5, clearcoat: 0.3 });
  const wall = (w, x, z, ry) => {
    const wg = new THREE.Group();
    wg.add(M(new THREE.BoxGeometry(w, WH, 0.2), upper, { at: [0, WH / 2, -0.1] }));
    wg.add(M(rbox(w, 1.1, 0.04, 0.01), lower, { at: [0, 0.55, 0.02] }), M(rbox(w, 0.05, 0.06, 0.01), F.wood(F.WALNUT, 7), { at: [0, 1.12, 0.03] }));
    return at(wg, x, 0, z, ry);
  };
  // the back wall has a wide window on the left: built round the hole
  const WX0 = -2.2, WX1 = -0.9, WY0 = 1.05, WY1 = 2.75;
  const back = new THREE.Group();
  const seg = (x0, x1, y0, y1) => { back.add(M(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.2), upper, { at: [(x0 + x1) / 2, (y0 + y1) / 2, -0.1] })); };
  seg(LEFT, WX0, 0, WH); seg(WX0, WX1, 0, WY0); seg(WX0, WX1, WY1, WH); seg(WX1, RIGHT, 0, WH);
  back.add(M(rbox(RIGHT - LEFT, 1.1, 0.04, 0.01), lower, { at: [0, 0.55, 0.02] }), M(rbox(RIGHT - LEFT, 0.05, 0.06, 0.01), F.wood(F.WALNUT, 7), { at: [0, 1.12, 0.03] }));
  at(back, 0, 0, BACK);
  g.add(back);
  g.add(wall(4.0, LEFT, BACK + 2.0, Math.PI / 2), wall(2.6, RIGHT, BACK + 1.3, -Math.PI / 2));
  g.add(M(new THREE.PlaneGeometry(RIGHT - LEFT, 4.4), matte('#cfc4aa', 0.95), { rot: [Math.PI / 2, 0, 0], at: [0, WH, BACK + 2.2], cast: false }));
  const win = F.sashWindow({ w: WX1 - WX0, sill: WY0, top: WY1, blind: WY1 - 0.4, wall: 0.2, curtain: '#7a3430', cols: 3 });
  at(win, (WX0 + WX1) / 2, 0, BACK + 0.0);
  g.add(win);
  // the city outside (a painted skyline of brick blocks with lit windows; only seen through the window)
  const city = M(new THREE.PlaneGeometry(6, 4), new THREE.MeshBasicMaterial({ fog: false, map: canvasTex(512, 340, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8aa0c0'); gr.addColorStop(1, '#f2dcb0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const q = rng(12);
    for (let layer = 0; layer < 2; layer++) for (let x = 0; x < w;) {
      const bw = 40 + q() * 60, bh = (layer ? 120 : 70) + q() * 120;
      c.fillStyle = layer ? ['#8a5a4a', '#7a5040', '#9a6a52'][Math.floor(q() * 3)] : '#a89aa0';
      c.fillRect(x, h - bh, bw, bh);
      if (layer) for (let wy = h - bh + 12; wy < h - 8; wy += 18) for (let wx = x + 6; wx < x + bw - 8; wx += 14) { c.fillStyle = q() > 0.7 ? '#f6d48a' : '#3a2a2a'; c.fillRect(wx, wy, 7, 10); }
      x += bw + 4;
    }
  }) }), { at: [-1.55, 2.0, BACK - 1.4], cast: false });
  city.userData.floats = true;
  g.add(city);

  // ---- the back wall: a corkboard of pinned proofs, a clock, the calendar (one per year) ----
  const cork = new THREE.Group();
  cork.add(M(rbox(1.5, 1.0, 0.03, 0.01), mapped(canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#b88a5a'; c.fillRect(0, 0, w, h); const q = rng(2); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(90,60,30,${q() * 0.3})`; c.fillRect(q() * w, q() * h, 2, 2); } }, { repeat: [3, 2] }), 0.9), { at: [0, 0, 0.015] }));
  for (const s of [-1, 1]) cork.add(M(rbox(0.05, 1.06, 0.04, 0.01), F.wood(F.WALNUT, 3), { at: [s * 0.77, 0, 0.02] }), M(rbox(1.56, 0.05, 0.04, 0.01), F.wood(F.WALNUT, 3), { at: [0, s * 0.52, 0.02] }));
  [[-0.48, 0.18, 0.05], [-0.05, 0.22, -0.04], [0.42, 0.15, 0.06], [-0.3, -0.24, -0.03], [0.2, -0.22, 0.04]].forEach(([x, y, a], i) => {
    const sh = F.card(newsTex({ seed: 30 + i }), 0.36, 0.27, { flat: false });
    sh.position.set(x, y, 0.035 + i * 0.002); sh.rotation.z = a;
    cork.add(sh, at(F.pin(i % 2 ? '#2f4f9e' : '#b3262a'), x, y + 0.11, 0.04 + i * 0.002));
  });
  at(cork, 0.35, 1.95, BACK + 0.01);
  g.add(cork);
  const clock = F.wallClock(0.2); at(clock, 1.65, 2.55, BACK + 0.01); g.add(clock);
  const calTex = (a, b) => signTex([a, b], { w: 256, h: 300, bg: '#f2ece0', fg: '#8a2e2a', border: '#3a2430' });
  const cal20 = M(new THREE.PlaneGeometry(0.34, 0.4), mapped(calTex('JAN', '1920'), 0.7), { at: [1.65, 1.95, BACK + 0.012], cast: false });
  const cal69 = M(new THREE.PlaneGeometry(0.34, 0.4), mapped(calTex('JULY', '1969'), 0.7), { at: [1.65, 1.95, BACK + 0.012], cast: false });
  g.add(cal20, cal69);

  // ---- the back of the room: a second desk with its typewriter and an empty chair, filing cabinets, bundles ----
  const desk2 = F.desk({ w: 1.3, d: 0.7, h: 0.76, seed: 12 }); at(desk2, 1.5, 0, -2.4); g.add(desk2);
  const tw2 = F.typewriter({ seed: 11 }); g.add(tw2); placeOn(tw2, desk2, 1.45, -2.45, { yaw: Math.PI + 0.2 });
  const ch2 = F.swivelChair({ seat: 0.46 }); at(ch2, 1.3, 0, -2.95, 0.3); g.add(ch2);
  const ps2 = F.paperStack({ w: 0.3, d: 0.4, h: 0.1, seed: 9 }); g.add(ps2); placeOn(ps2, desk2, 1.95, -2.35, { yaw: 0.2 });
  const cabs = [0, 1].map((k) => { const cab = F.filingCabinet({ h: 1.35, color: '#56635a', seed: 4 + k }); at(cab, -0.55 + k * 0.6, 0, BACK + 0.35); g.add(cab); return cab; });
  const bundle = (seed) => { const b = new THREE.Group(); for (let k = 0; k < 6; k++) b.add(at(newspaper({ w: 0.46, d: 0.32, seed: seed + k }), (r() - 0.5) * 0.03, k * 0.0135, (r() - 0.5) * 0.03, (r() - 0.5) * 0.1)); b.add(M(rbox(0.012, 0.1, 0.34, 0.004, 1), matte('#c9a874', 0.8), { at: [0.1, 0.045, 0], cast: false }), M(rbox(0.48, 0.1, 0.012, 0.004, 1), matte('#c9a874', 0.8), { at: [0, 0.045, 0.06], cast: false })); return b; };
  g.add(at(bundle(40), -1.9, 0, -2.3, 0.3), at(bundle(50), -1.85, 0.083, -2.3, -0.1), at(bundle(60), -1.35, 0, -2.55, 0.8));
  const coat = F.coatStand({ coat: '#4a4a3a', scarf: '#2f5a6a', hat: '#3a3a40' }); at(coat, 2.25, 0, -1.2); g.add(coat);
  g.add(at(F.wasteBasket({ seed: 7 }), 0.85, 0, -1.45));
  for (const [x, z, s] of [[0.95, -1.15, 1], [1.15, -1.5, 2], [-0.8, -1.7, 3]]) g.add(at(F.crumple(0.045, s), x, 0.045, z));
  // two pendant lamps
  const lamps = [];
  for (const [x, z] of [[-0.2, -1.2], [1.4, -2.3]]) { const p = F.pendant({ drop: 0.9, r: 0.17 }); at(p, x, WH, z); g.add(p); const pl = new THREE.PointLight('#ffd9a0', 2.2, 5, 2); pl.position.set(x, WH - 1.0, z); g.add(pl); lamps.push(pl); }
  // a 1969 television on the cabinet (that year only) and a modern desk fan
  const tv = G(M(rbox(0.5, 0.38, 0.38, 0.04), paint('#6a4a32', { roughness: 0.35 }), { at: [0, 0.19, 0] }), M(rbox(0.34, 0.26, 0.02, 0.05), new THREE.MeshPhysicalMaterial({ color: '#6a7a84', roughness: 0.1, clearcoat: 1, emissive: '#9ab0c0', emissiveIntensity: 0.4 }), { at: [-0.05, 0.2, 0.19] }), M(cyl(0.02, 0.02, 10), steel(0.3), { at: [0.19, 0.25, 0.195], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.005, 0.4, 6), steel(0.2), { at: [0.1, 0.55, 0], rot: [0, 0, 0.4] }), M(cyl(0.005, 0.4, 6), steel(0.2), { at: [-0.1, 0.55, 0], rot: [0, 0, -0.4] }));
  g.add(tv); placeOn(tv, cabs[0], -0.55, BACK + 0.35, { yaw: 0.25 });
  const bundleCab = bundle(70); g.add(bundleCab); placeOn(bundleCab, cabs[0], -0.55, BACK + 0.35);

  // ---- the editor's desk ----
  const desk = F.desk({ w: 1.5, d: 0.8, h: 0.76, seed: 5 }); at(desk, 0, 0, DZ); g.add(desk);
  const TOP = desk.userData.top;
  const tw = F.typewriter({ seed: 3 }); g.add(tw); placeOn(tw, desk, 0, DZ - 0.05, { yaw: Math.PI });
  const spike = G(M(cyl(0.05, 0.02, 16), iron(0.4), { at: [0, 0.01, 0] }), M(cyl(0.004, 0.22, 6), steel(0.2), { at: [0, 0.12, 0] }), ...[0, 1, 2, 3].map((k) => { const p = M(new THREE.PlaneGeometry(0.12, 0.16), matte('#efe8d6', 0.9), { at: [0, 0.04 + k * 0.012, 0], rot: [-Math.PI / 2, 0, k * 0.5], cast: false }); return p; }));
  g.add(spike); placeOn(spike, desk, 0.55, DZ + 0.2);
  const ink = F.inkwell(); g.add(ink); placeOn(ink, desk, -0.45, DZ + 0.22);
  const phone = F.telephone(); g.add(phone); placeOn(phone, desk, -0.55, DZ - 0.15, { yaw: 0.6 });
  const tray = F.tray('IN', 2); g.add(tray); placeOn(tray, desk, 0.5, DZ - 0.2, { yaw: 0.1 });
  const ps = F.paperStack({ w: 0.26, d: 0.34, h: 0.05, seed: 4 }); g.add(ps); placeOn(ps, desk, -0.28, DZ + 0.25, { yaw: -0.2 });
  const cup = F.cup('#8a2e2a'); g.add(cup); placeOn(cup, desk, 0.32, DZ + 0.3);
  const lampG = F.bankersLamp(); g.add(lampG); placeOn(lampG, desk, -0.6, DZ - 0.3, { yaw: 0.5 });
  const chair = F.swivelChair({ seat: 0.46 }); at(chair, 0, 0, DZ - 0.62); g.add(chair);

  // ---- 1920: the editor at the typewriter ----
  const cast = makeCast(g, { ground: () => 0 });
  const ed = cast.add('editor', makeStickman(EDITOR), { at: [0, 0, DZ - 0.6], yaw: 0, face: 'calm' });
  ed.at(-10).sit({ seat: 0.46 });
  const KEY = (dx) => [dx, TOP + 0.1, DZ - 0.2];
  const keys = (t0, t1, off) => { const a = []; for (let t = t0 + off; t < t1; t += 0.3) a.push(t); return a; };
  const PAGE = [0.02, TOP + 0.36, DZ - 0.08];
  ed.at(CUT.office - 1.2).tap(KEY(0.07), keys(CUT.office - 0.9, W.laughed - 0.2, 0), { hand: 'L', lift: 0.18 });
  ed.at(CUT.office - 1.0).tap(KEY(-0.07), keys(CUT.office - 0.9, W.laughed - 0.2, 0.15), { hand: 'R', lift: 0.18 });
  ed.at(CUT.office - 2).lookAt(PAGE, { dur: W.laughed - CUT.office + 1.6 }).face('smug');
  ed.at(W.laughed - 0.05).laugh(1.2).face('laugh', 1.3);
  ed.at(W.laughed + 0.2).lookAt([0.6, 1.5, 1.6], { dur: 1.0 });
  ed.at(W.once - 0.3).tap(KEY(0.07), keys(W.once, W.blasts - 0.2, 0), { hand: 'L', lift: 0.18 });
  ed.at(W.once - 0.2).tap(KEY(-0.07), keys(W.once, W.blasts - 0.2, 0.15), { hand: 'R', lift: 0.18 });
  ed.at(W.once).lookAt(PAGE, { dur: W.blasts - W.once }).face('smug');
  ed.at(W.blasts).lookAt([0.35, 1.38, 0.85], { dur: 6 }).face('smug');
  ed.at(W.blasts + 0.1).shakeHead(2);
  ed.at(W.itsaid).says(W.schools + 0.3 - W.itsaid).face('talk');
  ed.at(W.knowledge - 0.1).face('smug');
  ed.at(W.high - 0.35).tap(PAGE, [W.high, W.schools + 0.18], { hand: 'R', lift: 0.25 });
  ed.at(W.schools + 0.25).face('laugh');

  // ---- 1969: a younger editor holds up the paper with the correction ----
  const E2 = [0.95, 0, DZ - 0.35];
  const ed2 = cast.add('editor69', makeStickman(EDITOR69), { at: E2, yaw: -0.25, face: 'worried' });
  const sheet = new THREE.Group();
  const page = F.card(newsTex({ seed: 77, head: 'CORRECTION' }), 0.56, 0.42, { double: true, flat: false });
  sheet.add(page);
  sheet.userData.floats = true; // held up in both hands
  g.add(sheet);
  const SH = [E2[0] - 0.08, 1.0, E2[2] + 0.38];
  sheet.position.set(...SH);
  sheet.rotation.y = -0.25;
  const edge = (s) => [SH[0] + s * 0.27 * Math.cos(-0.25), SH[1] + 0.12, SH[2] - s * 0.27 * Math.sin(-0.25)];
  ed2.at(-10).reach(edge(1), { hand: 'L' });
  ed2.at(-10).reach(edge(-1), { hand: 'R' });
  ed2.at(CUT.office2 - 1).lookAt([1.1, 1.45, 1.4], { dur: 1.6 }).face('worried');
  ed2.at(W.printed - 0.2).lookAt([0.85, 1.05, -0.9], { dur: 1.2 }).face('sad');

  const shots = [
    { name: 'office, 1920: the editor laughs at Goddard', from: CUT.office, to: CUT.steps, in: 'cut', mood: LAMP, shadow: 7, pace: 'push',
      T: [CUT.office, W.laughed, W.itsaid, CUT.steps],
      pos: [[0.95, 1.68, 2.7], [0.62, 1.52, 1.65], [0.36, 1.4, 0.9], [0.26, 1.36, 0.62]],
      look: [[0.0, 1.05, -1.3], [0.0, 1.1, -1.35], [0.0, 1.12, -1.4], [0.0, 1.12, -1.42]],
      fov: [40, 39, 38, 36], focusOn: [0, 1.1, -1.5], K: 30, band: 0.08 },
    { name: 'office, 1969: the correction', from: CUT.office2, to: CUT.reveal, in: 'cut', mood: BRIGHT, shadow: 7, pace: 'push',
      T: [CUT.office2, W.printed, CUT.reveal],
      pos: [[1.55, 1.55, 1.75], [1.25, 1.45, 1.0], [1.18, 1.43, 0.85]],
      look: [[0.85, 1.2, -1.3], [0.86, 1.18, -1.3], [0.86, 1.18, -1.3]],
      fov: [40, 36, 35], focusOn: [0.9, 1.15, -1.2], K: 30, band: 0.08 },
  ];
  const labels = [
    ['JANUARY 1920', { at: [-0.45, 1.75, DZ - 0.6], from: W.january, to: W.once - 0.1, size: 0.055 }],
    ['NO AIR, NO PUSH?', { at: [0.35, TOP + 0.45, DZ - 0.1], from: W.blasts, to: W.itsaid - 0.05, size: 0.05, icon: 'dot' }],
    ['JULY 17, 1969', { at: [0.6, 1.72, DZ - 0.4], from: W.day, to: W.printed - 0.1, size: 0.055 }],
    ['CORRECTION', { at: [0.85, 1.42, DZ + 0.05], from: W.printed, to: CUT.reveal - 0.03, size: 0.055, icon: 'tick' }],
  ];
  void timed;
  return {
    g, cast, shots, labels,
    update(t) {
      const late = t >= CUT.office2 - 0.5 && t < CUT.reveal + 1;
      ed.actor.g.visible = !late;
      ed2.actor.g.visible = late;
      sheet.visible = late;
      chair.visible = true;
      cal20.visible = !late; cal69.visible = late;
      tv.visible = late; bundleCab.visible = !late;
      for (const l of lamps) l.intensity = late ? 1.4 : 2.2;
      cast.update(t);
    },
  };
}
void brass; void glow; void between;
