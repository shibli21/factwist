// 021 place: Niels Bohr's OFFICE at the institute, April 1940. Teal walls, a warm green-shaded lamp, the red medal
// boxes the glossiest things in the room. Two flights:
//   2 (CUT.office)  "It was April 1940. The medals belonged to two German physicists, Max von Laue and James Franck."
//                   High over the desk: the desk calendar APRIL 1940 ("1940"), down to the two open red boxes
//                   ("medals"), the names on their lids glinting in turn ("Laue", "Franck").
//   3 (CUT.bohr)    "They had left them with Niels Bohr, to keep them from the Nazis. Taking gold out of Germany was a
//                   serious crime. And Laue's name was engraved right on his." From the front: Bohr lifts Laue's medal
//                   out of its box ("Bohr"), looks round at the window as a column of soldiers passes in the street
//                   ("Nazis"), goes pale ("crime"), turns the medal over, and the push lands on the name engraved on
//                   its back ("engraved", "his").
// Local space: floor y = 0, back wall's room face at z = ZB, cameras at +z.
import * as THREE from 'three';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint, smoke } from '@kit/toy/fx.js';
import { facade, streetLamp } from '@kit/toy/town.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeMedal } from '../props.js';
import {
  LOOK, medalBox, marchColumn, plasterTex, cobbleTex, signBoard,
  M, G, at, rbox, cyl, lathe, rng, paint, matte, mapped, metal, brass, steel, glass, glow, canvasTex, inked, seg, sm, lerp, lerp3, clamp01, TAU,
} from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const OFFICE = { ...sunAt(MOOD.R_ROOM, -25, 44), top: '#3a78e0', hor: '#c2def4', gnd: '#4a3a2a', glow: 0.6, disc: 0, sunI: 2.2, hazeD: 0.004, sat: 1.3, bloom: 0.95 };

const ZB = -2.6, WT = 0.24, H = 3.3, X0 = -2.7, X1 = 2.7;
const WIN = { x: 1.8, w: 1.2, sill: 0.85, top: 2.65 };
const DESK = { x: 0, z: -0.9, w: 1.7, d: 0.85, h: 0.78 };
const TOP = DESK.h;
const BOHR = [0.0, 0, -1.57];
const BOX = { laue: [-0.05, TOP, -1.15], franck: [0.28, TOP, -1.15] };
const CAL = [-0.42, TOP, -1.12];
const LIFT = [W.bohr + 0.1, W.bohr + 0.6]; // Bohr lifts Laue's medal out of its box
const HOLDP = [0.02, 1.02, -1.33]; // where he holds it, low over the desk's back edge
const TURN = [W.laues - 0.15, W.name + 0.05]; // he lays it back in its box, the engraved back up

function calendarTent() {
  const g = new THREE.Group();
  const tex = canvasTex(256, 320, (c, w, h) => {
    c.fillStyle = '#f8f2e2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c8262e'; c.fillRect(0, 0, w, h * 0.34);
    c.fillStyle = '#fff6e0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * 0.2}px "Arial Black", Poppins, sans-serif`; c.fillText('APRIL', w / 2, h * 0.18);
    c.fillStyle = '#26202a'; c.font = `900 ${h * 0.3}px "Arial Black", Poppins, sans-serif`; c.fillText('1940', w / 2, h * 0.56);
    c.font = `700 ${h * 0.07}px Arial, sans-serif`; for (let i = 0; i < 7; i++) c.fillText(String(i + 7), w * 0.1 + i * w * 0.133, h * 0.84);
    c.strokeStyle = '#c8262e'; c.lineWidth = 5; c.beginPath(); c.arc(w * 0.1 + 2 * w * 0.133, h * 0.84, h * 0.05, 0, TAU); c.stroke(); // the 9th
  });
  const page = M(new THREE.PlaneGeometry(0.22, 0.27), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), { at: [0, 0.13, 0.04], rot: [-0.3, 0, 0], cast: false });
  g.add(page);
  g.add(inked(M(rbox(0.24, 0.29, 0.012, 0.004), paint('#2a2430', { roughness: 0.4 }), { at: [0, 0.13, 0.034], rot: [-0.3, 0, 0] }), 0.004));
  g.add(inked(M(rbox(0.24, 0.29, 0.012, 0.004), paint('#2a2430', { roughness: 0.4 }), { at: [0, 0.13, -0.034], rot: [0.3, 0, 0] }), 0.004));
  for (const x of [-0.08, 0, 0.08]) g.add(M(new THREE.TorusGeometry(0.012, 0.003, 6, 12), steel(0.2), { at: [x, 0.265, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  return g;
}
function newspaper() {
  const tex = canvasTex(384, 512, (c, w, h) => {
    c.fillStyle = '#efe8d6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#26202a'; c.textAlign = 'center'; c.font = '900 40px "Times New Roman", serif'; c.fillText('THE DAILY NEWS', w / 2, 48);
    c.fillRect(20, 62, w - 40, 4);
    c.font = '900 50px "Arial Black", sans-serif'; c.fillText('GERMAN', w / 2, 128); c.fillText('TROOPS IN', w / 2, 184); c.fillText('COPENHAGEN', w / 2, 240);
    c.font = '700 22px Arial, sans-serif'; c.fillText('9 APRIL 1940', w / 2, 278);
    c.fillStyle = 'rgba(40,32,40,0.45)'; for (let i = 0; i < 12; i++) c.fillRect(24 + (i % 2) * (w / 2 - 12), 300 + Math.floor(i / 2) * 32, w / 2 - 36, 10);
  });
  return M(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), { rot: [-Math.PI / 2, 0, 0.35], cast: false });
}
function blackboardAtom(c, w, h) { // Bohr's atom in chalk
  c.strokeStyle = 'rgba(236,240,226,0.9)'; c.lineWidth = 6;
  for (let i = 1; i <= 3; i++) { c.beginPath(); c.arc(w * 0.5, h * 0.5, i * h * 0.13, 0, TAU); c.stroke(); }
  c.fillStyle = 'rgba(255,140,120,0.95)'; c.beginPath(); c.arc(w * 0.5, h * 0.5, h * 0.05, 0, TAU); c.fill();
  c.fillStyle = 'rgba(140,210,255,0.95)'; for (const [i, a] of [[1, 0.6], [2, 2.4], [3, 4.4]]) { c.beginPath(); c.arc(w * 0.5 + Math.cos(a) * i * h * 0.13, h * 0.5 + Math.sin(a) * i * h * 0.13, h * 0.025, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(236,240,226,0.9)'; c.font = `${h * 0.12}px ${F.CHALK}`; c.fillText('E = hν', w * 0.04, h * 0.2); c.fillStyle = 'rgba(240,214,122,0.95)'; c.fillText('n = 1, 2, 3', w * 0.62, h * 0.9);
}

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  // ---- the room ----
  const wallM = mapped(plasterTex('#2f8a7a', 7, [3, 2]), 0.9), panel = F.wood('#6a3a22', 31);
  const fl = F.parquetTex('#a56c38', 31).clone(); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(3, 3); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 6), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.35, clearcoat: 0.6 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, ZB + 3], cast: false }));
  const wall = (x0, x1, y0, y1) => { if (x1 - x0 > 0.01 && y1 - y0 > 0.01) g.add(M(new THREE.BoxGeometry(x1 - x0, y1 - y0, WT), y1 <= 1.0 ? panel : wallM, { at: [(x0 + x1) / 2, (y0 + y1) / 2, ZB - WT / 2], cast: false })); };
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  wall(X0, wx0, 1.0, H); wall(wx1, X1, 1.0, H); wall(wx0, wx1, WIN.top, H);
  wall(X0, wx0, 0, 1.0); wall(wx1, X1, 0, 1.0); wall(wx0, wx1, 0, WIN.sill);
  g.add(M(new THREE.BoxGeometry(X1 - X0, 0.06, 0.06), paint('#c9a24a', { roughness: 0.3 }), { at: [0, 1.0, ZB + 0.03], cast: false })); // the dado rail
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(6, H), wallM, { at: [s < 0 ? X0 : X1, H / 2, ZB + 3], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 6), matte('#f2e6c8'), { at: [0, H, ZB + 3], rot: [Math.PI / 2, 0, 0], cast: false }));
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: 2.45, wall: WT, color: '#f4efe2', curtain: '#c8452c', cols: 2, rows: 1 });
  at(win, WIN.x, 0, ZB); g.add(win);
  // the street outside: cobbles and the houses opposite, and the column that passes on "Nazis"
  g.add(M(new THREE.PlaneGeometry(40, 16), mapped(cobbleTex(5, [12, 6]), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [2, 0, -11], cast: false }));
  ['#f2b53a', '#d9533a', '#f4e2b8', '#3fa39a'].forEach((c, i) => { const f = facade({ color: c, w: 5, h: 8 + (i % 2), seed: 50 + i, sign: i === 2 ? 'APOTEK' : null }); f.position.set(-5 + i * 5.05, 0, -16); g.add(f); });
  { const l = streetLamp(); l.position.set(2.6, 0, -4.4); g.add(l); }
  // back wall: a bookcase, the blackboard with Bohr's atom behind his head, a framed picture, a clock
  const bc = F.bookcase({ w: 1.5, h: 2.3, base: F.WALNUT, seed: 6 }); at(bc, -1.75, 0, ZB); g.add(bc);
  const bb = F.blackboard({ w: 1.25, h: 0.9, draw: blackboardAtom }); at(bb, -0.15, 1.85, ZB); g.add(bb);
  const clk = F.wallClock(0.2); at(clk, 0.75, 2.75, ZB); g.add(clk);
  const pic = F.framed(0.5, 0.4, (c, w, h) => { c.fillStyle = '#7ab8e0'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a8a4a'; c.fillRect(0, h * 0.62, w, h); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(w * 0.75, h * 0.3, h * 0.12, 0, TAU); c.fill(); }, { gilt: true, seed: 3 });
  at(pic, -2.69, 1.9, -1.0, Math.PI / 2); g.add(pic);
  const rad = F.radiator({ w: 1.0, h: 0.5, color: '#e6dcc8' }); at(rad, WIN.x, 0.12, ZB + 0.08); g.add(rad);
  // dressing on the floor: a rug, a globe, a coat stand with Bohr's hat, a palm, a side table with a tea tray
  const rug = F.rug(3.0, 2.2, { seed: 3, field: '#9a2a2e', border: '#1e2a5a', cream: '#e6d2a2' }); at(rug, 0, 0.004, -0.9); g.add(rug);
  const gl = F.globe({ r: 0.24 }); at(gl, -1.85, 0, -0.9); g.add(gl);
  const cs = F.coatStand({ coat: '#7a4e32', scarf: '#2a5fd0', hat: '#4a3a2c' }); at(cs, 2.25, 0, -0.35); g.add(cs);
  const palm = G(inked(M(lathe([[0.001, 0], [0.16, 0], [0.2, 0.42], [0.001, 0.42]], 20), paint('#c8642a', { roughness: 0.4 })))); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; palm.add(M(new THREE.ConeGeometry(0.07, 0.9, 6), paint(['#3fa34d', '#5ec25a'][i % 2], { roughness: 0.5 }), { at: [Math.cos(a) * 0.24, 0.9, Math.sin(a) * 0.24], rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] })); }
  at(palm, 2.3, 0, -1.25); g.add(palm);
  const chair = F.swivelChair({ seat: 0.5, base: F.WALNUT, pad: '#9a2a2e' }); at(chair, -0.55, 0, -2.15, 0.4); g.add(chair);
  const pend = F.pendant({ drop: 0.8 }); at(pend, 0, H, -1.0); g.add(pend);
  const warm = new THREE.PointLight('#ffcf8a', 7, 6, 1.8); warm.position.set(0, 2.5, -0.6); g.add(warm);

  // ---- the desk and what is on it ----
  const desk = F.desk({ w: DESK.w, d: DESK.d, h: DESK.h, base: F.WALNUT, leather: '#2f5a4a', seed: 33 });
  at(desk, DESK.x, 0, DESK.z); g.add(desk);
  const lamp = F.bankersLamp({ lit: true }); at(lamp, 0.62, TOP, -1.05, -0.3); g.add(lamp);
  const ll = new THREE.PointLight('#c8ffb0', 1.6, 2.5, 2); ll.position.set(0.6, TOP + 0.45, -0.85); g.add(ll);
  const cal = calendarTent(); at(cal, ...CAL, 0.25); g.add(cal);
  const boxL = medalBox('MAX VON LAUE', 1914, { medalName: 'MAX VON LAUE' }), boxF = medalBox('JAMES FRANCK', 1925, { color: '#b8302e', medalName: 'JAMES FRANCK' });
  at(boxL, ...BOX.laue, 0.06); at(boxF, ...BOX.franck, -0.06);
  g.add(boxL, boxF);
  const paper = newspaper(); paper.position.set(-0.4, TOP + 0.003, -0.66); g.add(paper);
  const ink_ = F.inkwell(); at(ink_, 0.45, TOP, -0.62); g.add(ink_);
  const phone = F.telephone(); at(phone, -0.7, TOP, -0.72, 0.4); g.add(phone);
  const pipe = G(inked(M(cyl(0.022, 0.05, 14, 0.026), paint('#5a2e16', { roughness: 0.35 }), { at: [0, 0.025, 0] }), 0.004), M(cyl(0.006, 0.14, 8), paint('#2a1a10'), { at: [0.07, 0.012, 0], rot: [0, 0, Math.PI / 2 - 0.15] }));
  at(pipe, 0.42, TOP, -0.82, 0.6); g.add(pipe); // Bohr's pipe

  // Laue's medal: on its velvet bed, then in Bohr's hands, then turned over (a pure function of t)
  const medal = boxL.userData.medal;
  boxL.remove(medal);
  g.add(medal);
  medal.userData.floats = true; medal.userData.carried = true;
  const bed = [BOX.laue[0], TOP + 0.056, BOX.laue[2]];
  const medalAt = (t) => {
    const k = sm(seg(t, LIFT[0], LIFT[1])), f = sm(seg(t, TURN[0], TURN[1]));
    const p = lerp3(lerp3(bed, HOLDP, k), [bed[0], bed[1] + 0.003, bed[2]], f);
    p[1] += Math.sin(Math.PI * k) * 0.16 + Math.sin(Math.PI * f) * 0.08;
    medal.position.set(...p);
    // flat in the box (obverse up), stood up facing us, then laid back in the box with the engraved back up
    medal.rotation.set(f > 0 ? lerp(-0.35, Math.PI / 2, f) : lerp(-Math.PI / 2, -0.35, k), 0, 0);
    return p;
  };
  timed.push(medalAt);
  const side = (dx) => (t) => { const p = medalAt(t); return [p[0] + dx, p[1] - 0.01, p[2] - 0.02]; };

  // ---- Bohr ----
  const cast = makeCast(g, { ground: () => 0 });
  // he stands at the window while the camera is on the desk, and comes to it before his flight
  // (he walks in from the right at the start of his own flight: in flight 2 he would fill the top of the frame)
  const bohr = cast.add('bohr', makeStickman(LOOK.bohr), { at: [1.0, 0, -1.9], yaw: Math.PI * 0.9, face: 'worried' });
  bohr.at(CUT.bohr + 0.03).walkTo(BOHR, { yaw: 0, speed: 1.15 });
  bohr.at(CUT.bohr - 0.2).lookAt([0.05, TOP + 0.05, -1.1], { dur: W.bohr - CUT.bohr + 0.3 });
  bohr.at(LIFT[0] - 0.3).reach(side(-0.075), { hand: 'R', hold: TURN[1] - LIFT[0] + 0.45, in: 0.3 });
  bohr.at(LIFT[0] - 0.25).reach(side(0.075), { hand: 'L', hold: TURN[1] - LIFT[0] + 0.4, in: 0.3 });
  bohr.at(TURN[1] + 0.2).face('worried');
  bohr.at(W.bohr + 0.1).lookAt([0.6, 1.4, 1.6], { dur: W.nazis - W.bohr - 0.35 }).face('stern');
  bohr.at(W.nazis - 0.3).lookAt([2.0, 1.45, 0.6], { dur: 1.8 }).face('worried'); // (a glance toward the window side: his face stays three-quarter to the lens)
  bohr.at(W.serious).lookAt([0.6, 1.35, 1.5], { dur: 1.2 }).face('shock').gag('pale', { dur: 1.6 }).gag('sweat', { dur: 0.9 });
  bohr.at(W.laues - 0.2).lookAt(() => [medal.position.x, medal.position.y, medal.position.z], { dur: 3 }).face('worried');
  // the column passing in the street (small, through the glass) on "Nazis"
  // (each man is shown only while he can be seen through the window; elsewhere the wall hides him anyway)
  const column = marchColumn(cast, g, { n: 6, from: [-3.5, 0, -9.0], to: [12, 0, -9.0], t0: 9.43, speed: 1.5, gap: 1.15, file: 1.0, seed: 7 });
  timed.push(() => column.forEach((r) => { const x = r.actor.g.position.x; r.actor.g.visible = x > 1.9 && x < 5.2; }));

  // glints on the names: Laue's on "Laue", Franck's on "Franck"; on the engraving on "engraved"
  const tw = glint([
    { at: [BOX.laue[0] + 0.03, TOP + 0.15, BOX.laue[2] - 0.06], size: 0.1, t0: W.laue, dur: 0.4 },
    { at: [BOX.franck[0] + 0.03, TOP + 0.15, BOX.franck[2] - 0.06], size: 0.1, t0: W.franck, dur: 0.4 },
    { at: () => [medal.position.x + 0.03, medal.position.y + 0.03, medal.position.z + 0.02], size: 0.1, t0: W.engraved, dur: 0.4 },
  ]);
  g.add(tw.g);
  timed.push((t) => tw.update(t));
  const pipeSmoke = smoke({ at: [0.42, TOP + 0.06, -0.82], rate: 3, life: 3, rise: 0.12, size: [0.02, 0.12], color: '#e8e4dc', opacity: 0.25, seed: 3, soft: true });
  g.add(pipeSmoke.g); timed.push((t) => pipeSmoke.update(t));

  const shots = [
    // 2. high over the desk: the calendar ("1940"), down to the open boxes ("medals"), the names glint in turn
    { name: 'office: April 1940; the medals of Max von Laue and James Franck', from: CUT.office, to: CUT.bohr, in: 'dissolve', mood: OFFICE, shadow: 6, hazeD: 0.004,
      T: [CUT.office, W.y1940, W.medals2, W.laue, CUT.bohr],
      pos: [[-0.02, 1.68, 0.75], [-0.01, 1.62, 0.6], [0.08, 1.42, -0.12], [0.11, 1.32, -0.36], [0.12, 1.31, -0.4]],
      look: [[-0.06, 0.95, -1.15], [-0.05, 0.95, -1.15], [0.1, 0.9, -1.15], [0.11, 0.9, -1.15], [0.12, 0.9, -1.15]],
      fov: [42, 42, 44, 46, 46], focus: [2.0, 1.85, 1.15, 0.86, 0.82], K: [60, 70, 80, 85, 85], band: 0.06, pace: 'push' },
    // 3. from the front: Bohr lifts Laue's medal ("Bohr"), looks round at the window ("Nazis"), goes pale ("crime");
    // the push comes down over the desk onto the medal as he turns it over: the name engraved on its back ("his")
    { name: 'office: Bohr; the Nazis; the name engraved on Laue\'s medal', from: CUT.bohr, to: CUT.garden, in: 'cut', mood: OFFICE, shadow: 6, hazeD: 0.004,
      T: [CUT.bohr, W.bohr, W.nazis, W.crime, W.name, W.his, CUT.garden],
      pos: [[0.75, 1.5, 2.1], [0.7, 1.48, 1.85], [0.62, 1.46, 1.55], [0.35, 1.62, 0.6], [0.1, 1.32, -0.52], [0.08, 1.3, -0.62], [0.08, 1.295, -0.64]],
      look: [[-0.05, 1.28, -1.57], [-0.05, 1.27, -1.57], [0.05, 1.27, -1.65], [-0.02, 0.92, -1.25], [-0.05, 0.85, -1.15], [-0.05, 0.845, -1.15], [-0.05, 0.845, -1.15]],
      fov: [44, 44, 44, 42, 34, 30, 30], focus: [4.3, 4.05, 3.8, 2.8, 0.95, 0.75, 0.73], K: [45, 48, 50, 55, 90, 110, 110], band: 0.05, pace: 'push', tight: true },
  ];
  return { g, cast, shots, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
