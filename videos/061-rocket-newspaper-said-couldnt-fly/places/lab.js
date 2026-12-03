// 061 place: GODDARD'S LAB. Three visits:
//   flight 1 (CUT.lab)    the hook and the 1919 lines: Goddard behind his bench, his left hand on the glass vacuum tank;
//                         the camera pushes onto his paper in front of him (1919, ROBERT GODDARD), rises to the chalk
//                         Earth-to-Moon line on the blackboard behind him (he points up at the Moon), and comes down to
//                         the tank as he works the pump and the little rocket fires inside it (VACUUM TEST)
//   flight 5 (CUT.empty)  1945, dusk: the same room empty, the stool pushed in, the lamps out, the yellowed newspaper
//   loop (CUT.back)       the correction: close on the newspaper (CORRECTION pill), pulling back into frame 0's picture;
//                         the place plays at t - LENGTH there, so Goddard is in his opening pose
// Room: floor y = 0, back wall z = -3; the bench runs along x at z = -0.4, Goddard stands behind it facing +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, plankTex, pipe } from '@kit/toy/parts.js';
import { placeOn } from '@kit/toy/anchors.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { GODDARD, vacuumTank, labBench, newspaper, booklet, flask, beaker, bottle } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LENGTH = timing.frames / timing.fps;
const WARM = { ...sunAt(MOOD.ROOM, 38, 34), sunI: 1.9, exposure: 1.05 };
const DUSKY = { ...sunAt(MOOD.DUSK, -48, 13), sunI: 1.7, envI: 0.75, haze: '#8a6a6a', hazeD: 0.004, exposure: 1.08 };
const BACK = -3.0, LEFT = -2.8, RIGHT = 2.8, WH = 3.2;
const BZ = -0.4, BD = 0.8; // the bench's middle and depth
const GZ = -1.08; // where Goddard stands
const between = (t, a, b) => t >= a && t < b;

// the chalk drawing: Earth with its air, a dotted climb to the Moon, a little rocket on the way, sums in the corner
function chalk(c, w, h) {
  const r = rng(4);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const ch = (col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.fillStyle = col; };
  // Earth
  ch('rgba(160,210,240,0.9)', 7);
  c.beginPath(); c.arc(w * 0.17, h * 0.8, w * 0.09, 0, 6.283); c.stroke();
  ch('rgba(150,200,120,0.75)', 5);
  for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(w * (0.15 + i * 0.03), h * (0.77 + (i % 2) * 0.05), w * 0.025, h * 0.03, r(), 0, 6.283); c.stroke(); }
  // the air: a dashed ring
  ch('rgba(240,240,230,0.85)', 5);
  c.setLineDash([18, 14]);
  c.beginPath(); c.arc(w * 0.17, h * 0.8, w * 0.15, 0, 6.283); c.stroke();
  c.setLineDash([4, 22]);
  ch('rgba(250,240,200,0.95)', 9);
  c.beginPath(); c.moveTo(w * 0.24, h * 0.66); c.bezierCurveTo(w * 0.42, h * 0.3, w * 0.6, h * 0.16, w * 0.76, h * 0.2); c.stroke();
  c.setLineDash([]);
  // the arrow head at the Moon
  ch('rgba(250,240,200,0.95)', 7);
  c.beginPath(); c.moveTo(w * 0.73, h * 0.15); c.lineTo(w * 0.77, h * 0.2); c.lineTo(w * 0.72, h * 0.24); c.stroke();
  // the Moon
  ch('rgba(250,248,235,0.95)', 7);
  c.beginPath(); c.arc(w * 0.86, h * 0.22, w * 0.065, 0, 6.283); c.stroke();
  for (const [x, y, s] of [[0.85, 0.2, 0.012], [0.88, 0.25, 0.008], [0.83, 0.25, 0.007]]) { c.beginPath(); c.arc(w * x, h * y, w * s, 0, 6.283); c.stroke(); }
  c.font = 'bold 54px "Comic Sans MS", "Segoe Print", sans-serif'; c.textAlign = 'center';
  c.fillText('MOON', w * 0.86, h * 0.4);
  c.fillText('AIR', w * 0.36, h * 0.88);
  c.fillText('EARTH', w * 0.17, h * 0.98);
  // a little rocket on the path
  ch('rgba(240,180,170,0.95)', 6);
  c.save(); c.translate(w * 0.47, h * 0.33); c.rotate(0.75);
  c.beginPath(); c.moveTo(0, -36); c.lineTo(12, -16); c.lineTo(12, 26); c.lineTo(-12, 26); c.lineTo(-12, -16); c.closePath(); c.stroke();
  c.beginPath(); c.moveTo(-12, 18); c.lineTo(-24, 34); c.moveTo(12, 18); c.lineTo(24, 34); c.stroke();
  c.restore();
  // sums in the corner
  ch('rgba(240,240,230,0.7)', 3);
  c.font = '38px "Segoe Print", "Comic Sans MS", sans-serif'; c.textAlign = 'left';
  c.fillText('v = u ln(m₀/m₁)', w * 0.03, h * 0.12);
  c.fillText('F = m a', w * 0.03, h * 0.22);
}

export function buildLab() {
  const g = new THREE.Group(), timed = [];

  // ---- the room: plank floor, cream plaster over dark wainscot, a picture rail ----
  g.add(M(new THREE.PlaneGeometry(12, 10), mapped(plankTex('#7a5a3e', 6, 10, [3, 3]), 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  const plaster = mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d9ceb4'; c.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${r() > 0.5 ? '255,250,235' : '150,130,100'},${r() * 0.06})`; c.beginPath(); c.arc(r() * w, r() * h, 6 + r() * 30, 0, 6.283); c.fill(); } }, { repeat: [3, 2] }), 0.9);
  const wainscot = F.wood('#5a3e2a', 21);
  const wall = (w, x, z, ry) => {
    const wg = new THREE.Group();
    wg.add(M(new THREE.BoxGeometry(w, WH, 0.2), plaster, { at: [0, WH / 2, -0.1] }));
    wg.add(M(rbox(w, 1.0, 0.04, 0.01), wainscot, { at: [0, 0.5, 0.02] }), M(rbox(w, 0.05, 0.06, 0.01), F.wood(F.WALNUT, 5), { at: [0, 1.02, 0.03] }), M(rbox(w, 0.05, 0.04, 0.01), F.wood(F.WALNUT, 6), { at: [0, 2.7, 0.02] }));
    return at(wg, x, 0, z, ry);
  };
  g.add(wall(RIGHT - LEFT, 0, BACK, 0), wall(4.2, LEFT, BACK + 2.1, Math.PI / 2), wall(3.0, RIGHT, BACK + 1.5, -Math.PI / 2));
  g.add(M(new THREE.PlaneGeometry(RIGHT - LEFT, 4.4), matte('#cfc4aa', 0.95), { rot: [Math.PI / 2, 0, 0], at: [0, WH, BACK + 2.2], cast: false }));

  // ---- the back wall: the blackboard, a clock, a shelf of glassware, the window, a coat stand with his hat ----
  const board = F.blackboard({ w: 1.7, h: 1.15, draw: chalk, seed: 2 });
  at(board, 0.2, 2.02, BACK + 0.005);
  g.add(board);
  const MOON = [0.2 + 0.85 * 0.36 * 2, 2.02 + 1.15 * 0.28, BACK + 0.04]; // (the Moon on the board, for his point)
  const clock = F.wallClock(0.19); at(clock, 1.55, 2.6, BACK + 0.01); g.add(clock);
  // a shelf of glassware and bottles on brackets
  const shelf = new THREE.Group();
  shelf.add(M(rbox(1.1, 0.04, 0.26, 0.01), F.wood(F.WALNUT, 11), { at: [0, 0, 0.13] }));
  for (const x of [-0.45, 0.45]) shelf.add(M(rbox(0.03, 0.18, 0.2, 0.01), iron(0.5), { at: [x, -0.1, 0.1] }));
  [[-0.42, flask('#9fd0e6', 0.9)], [-0.2, bottle('#6a3a1e')], [0.0, beaker(1)], [0.18, bottle('#2f5a3a')], [0.4, flask('#f2d08a', 0.8)]].forEach(([x, o]) => shelf.add(at(o, x, 0.02, 0.13)));
  at(shelf, 1.75, 1.75, BACK);
  g.add(shelf);
  const shelf2 = shelf.clone(); at(shelf2, 1.75, 1.25, BACK); g.add(shelf2);
  const win = F.sashWindow({ w: 1.2, sill: 1.0, top: 2.6, blind: 1.4, wall: 0.2, curtain: '#3a4a6a' });
  at(win, -1.7, 0, BACK + 0.02);
  g.add(win);
  // the view outside: a pale winter sky and bare branches (only seen through the window)
  const view = M(new THREE.PlaneGeometry(2.4, 2.0), new THREE.MeshBasicMaterial({ fog: false, map: canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#b9c8da'); gr.addColorStop(1, '#efe2c8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(80,70,70,0.55)'; c.lineWidth = 3; const r = rng(8); for (let i = 0; i < 9; i++) { c.beginPath(); let x = r() * w, y = h; c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 40; y -= 30 + r() * 30; c.lineTo(x, y); } c.stroke(); } }) }), { at: [-1.7, 1.8, BACK - 0.35], cast: false });
  view.userData.floats = true;
  g.add(view);
  const coat = F.coatStand({ coat: '#3a3f52', scarf: '#8a2e2a', hat: '#3a3a44' }); at(coat, -2.35, 0, BACK + 0.45); g.add(coat);
  const rad = F.radiator({ w: 1.1, h: 0.6 }); at(rad, -1.7, 0, BACK + 0.12); g.add(rad);
  // the left wall: a bookcase, a gas cylinder
  const books = F.bookcase({ w: 1.3, h: 2.3, d: 0.34, shelves: 5, seed: 7 }); at(books, LEFT + 0.2, 0, BACK + 1.6, Math.PI / 2); g.add(books);
  const cylg = G(M(cyl(0.12, 1.2, 20), paint('#2f5a3a'), { at: [0, 0.6, 0] }), M(new THREE.SphereGeometry(0.12, 16, 10, 0, 6.283, 0, Math.PI / 2), paint('#2f5a3a'), { at: [0, 1.2, 0] }), M(cyl(0.03, 0.12, 10), brass(0.2), { at: [0, 1.36, 0] }), M(cyl(0.05, 0.02, 12), brass(0.2), { at: [0.04, 1.4, 0], rot: [0, 0, Math.PI / 2] }));
  at(cylg, -1.95, 0, -1.6); g.add(cylg);
  // the right side: a desk with a green lamp and papers, a filing cabinet
  const desk = F.desk({ w: 1.4, d: 0.75, h: 0.78, seed: 9 }); at(desk, 2.0, 0, -2.2, -Math.PI / 2 + 0.25); g.add(desk);
  const lampD = F.bankersLamp(); g.add(lampD); placeOn(lampD, desk, 2.05, -2.5, { yaw: -1.0 });
  const pst = F.paperStack({ w: 0.3, d: 0.4, h: 0.08, seed: 5 }); g.add(pst); placeOn(pst, desk, 1.95, -1.9, { yaw: 0.3 });
  const cab = F.filingCabinet({ h: 1.3, color: '#5c6b72', seed: 2 }); at(cab, 2.45, 0, BACK + 0.4); g.add(cab);
  const box = F.paperStack({ w: 0.32, d: 0.4, h: 0.15, seed: 8, color: '#c9b892' }); g.add(box); placeOn(box, cab, 2.45, BACK + 0.4);
  g.add(at(F.wasteBasket({ seed: 4 }), 1.3, 0, -1.7));
  for (const [x, z, s] of [[1.15, -1.45, 3], [1.4, -1.25, 4], [-1.0, -1.7, 5]]) g.add(at(F.crumple(0.045, s), x, 0.045, z));
  g.add(at(F.rug(2.4, 1.4, { seed: 2, field: '#6a2e2a', border: '#27344f' }), 0.2, 0.004, -1.55));

  // ---- the bench and everything on it ----
  const bench = labBench({ w: 3.2, d: BD, h: 0.9, seed: 3 });
  at(bench, 0, 0, BZ);
  g.add(bench);
  const TOP = bench.userData.top;
  const tank = vacuumTank({ pumpX: 0.36 });
  const TX = 0.4, TZ = -0.66;
  at(tank, TX, TOP, TZ);
  g.add(tank);
  const tu = tank.userData;
  const paper = booklet(); at(paper, 0.04, TOP, -0.12, -0.12); g.add(paper);
  const news = newspaper({ w: 0.44, d: 0.32, seed: 3 }); at(news, -0.46, TOP, -0.15, 0.18); g.add(news);
  g.add(at(flask('#9fd0e6', 1.1), -1.35, TOP, -0.55), at(beaker(1.2), -1.12, TOP, -0.35), at(bottle('#6a3a1e'), -1.4, TOP, -0.25), at(flask('#f2d08a', 0.9), 1.35, TOP, -0.6));
  g.add(at(F.inkwell(), 0.95, TOP, -0.25), at(F.slideRule(0.3), 0.75, TOP + 0.002, -0.1, 1.3));
  const tools = new THREE.Group();
  tools.add(M(rbox(0.36, 0.14, 0.18, 0.012), paint('#a8342e'), { at: [0, 0.07, 0] }), M(rbox(0.3, 0.03, 0.04, 0.01), steel(0.3), { at: [0, 0.165, 0] }));
  at(tools, -0.95, TOP, -0.62, 0.2); g.add(tools);
  g.add(M(new THREE.TorusGeometry(0.07, 0.014, 8, 24), paint('#c8742a', { metalness: 0.6, roughness: 0.3 }), { at: [1.1, TOP + 0.015, -0.2], rot: [Math.PI / 2, 0, 0] }));
  // a gooseneck lamp at the right end, warm
  const gl = new THREE.Group();
  gl.add(M(cyl(0.08, 0.025, 20), iron(0.4), { at: [0, 0.012, 0] }), M(pipe([[0, 0.02, 0], [0, 0.3, 0], [-0.08, 0.45, 0.04], [-0.2, 0.47, 0.08]], 0.012, 8, 20), steel(0.25)));
  gl.add(M(new THREE.ConeGeometry(0.09, 0.12, 20, 1, true), paint('#2f5a3a'), { at: [-0.22, 0.42, 0.09], rot: [0.3, 0, 0.5] }), M(new THREE.SphereGeometry(0.03, 10, 8), glow('#ffd9a0', 3), { at: [-0.22, 0.39, 0.09], cast: false }));
  at(gl, 1.45, TOP, -0.55, -0.4); g.add(gl);
  const lampL = new THREE.PointLight('#ffc98a', 1.6, 3.5, 2); lampL.position.set(1.2, TOP + 0.4, -0.45); g.add(lampL);
  const lampD2 = new THREE.PointLight('#ffd49a', 0.8, 3, 2); lampD2.position.set(2.0, 1.25, -2.4); g.add(lampD2);
  const bulbs = [gl.children[3], lampD];
  // the stool: beside him in 1919, pushed in under the bench in 1945
  const stool = G(M(cyl(0.17, 0.05, 20), F.wood(F.WALNUT, 13), { at: [0, 0.62, 0] }), ...[0, 1, 2, 3].map((k) => M(cyl(0.018, 0.62, 8), F.wood(F.WALNUT, 14), { at: [Math.sin(k * 1.571 + 0.785) * 0.12, 0.31, Math.cos(k * 1.571 + 0.785) * 0.12], rot: [Math.cos(k * 1.571 + 0.785) * 0.1, 0, -Math.sin(k * 1.571 + 0.785) * 0.1] })), M(new THREE.TorusGeometry(0.13, 0.012, 6, 20), F.wood(F.WALNUT, 14), { at: [0, 0.22, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(stool);

  // ---- Goddard ----
  const cast = makeCast(g, { ground: () => 0 });
  const gd = cast.add('goddard', makeStickman(GODDARD), { at: [0, 0, GZ], yaw: 0, face: 'smug' });
  const CAM0 = [0.08, 1.55, 2.6];
  const BELL = [TX - 0.13, TOP + 0.36, TZ - 0.14]; // the bell's upper side toward him
  const HANDLE = (t) => [TX + 0.36, TOP + handleY(t) + 0.01, TZ + 0.02];
  const STROKES = [10.5, 10.9, 11.3];
  function handleY(t) {
    let d = 0;
    for (const s of STROKES) { const u = (t - (s - 0.2)) / 0.4; if (u > 0 && u < 1) d = Math.max(d, Math.sin(Math.PI * u)); }
    return 0.47 - 0.13 * d;
  }
  gd.at(-20).reach(BELL, { hand: 'L', hold: 27.62 });
  gd.at(-20).reach([-0.2, TOP + 0.005, BZ - 0.3], { hand: 'R', hold: 29.7, grip: false });
  gd.at(-20).lookAt(CAM0, { dur: 23.2 });
  gd.at(3.3).lookAt([0.04, TOP, -0.12], { dur: 1.7 }).face('think');
  gd.at(5.1).lookAt([0.06, 1.32, 1.05], { dur: 2.4 }).face('smug');
  // "...and reach the Moon": he points up at the chalk Moon behind him
  gd.at(7.62).point(MOON, { hand: 'L', hold: 1.95 }).lookAt([MOON[0], MOON[1], MOON[2]], { dur: 1.95 }).face('happy');
  // a step to his left, the left hand onto the pump; three strokes; the little rocket fires in the vacuum
  gd.at(9.62).walkTo([0.3, 0, GZ], { speed: 0.8, yaw: 0 });
  gd.at(10.05).reach(HANDLE, { hand: 'L', hold: 2.4 });
  gd.at(9.65).lookAt([TX, TOP + 0.3, TZ], { dur: 2.0 }).face('think');
  gd.at(11.6).lookAt([0.45, 1.5, 1.25], { dur: 1.0 }).face('happy');

  // ---- the vacuum test: the needle falls with each stroke, the little rocket fires inside ----
  const FIRE = 11.55;
  const puff = smoke({ at: [TX, TOP + 0.13, TZ], rate: 24, life: 0.9, rise: -0.05, drift: [0, 0], size: [0.03, 0.14], spread: 0.6, color: ['#f4eee6', '#b9b3ac'], opacity: 0.55, from: FIRE, to: FIRE + 0.5, seed: 4, soft: true });
  g.add(puff.g);
  const spark = glint([{ at: [TX + 0.2, TOP + 0.4, TZ + 0.14], size: 0.05, t0: 1.2, every: 4.6, dur: 0.4, color: '#ffffff' }, { at: [TX - 0.12, TOP + 0.5, TZ + 0.1], size: 0.04, t0: 3.3, every: 5.1, dur: 0.4, color: '#ffffff' }]);
  g.add(spark.g);
  timed.push((t) => {
    tu.handle.position.y = handleY(t);
    let p = 0;
    for (const s of STROKES) p += ease((t - s + 0.05) / 0.3);
    tu.needle.rotation.z = 1.1 - 0.85 * p;
    const on = t >= FIRE && t < FIRE + 0.65;
    tu.flame.visible = on;
    if (on) { const k = 0.8 + 0.3 * Math.sin(t * 61) * Math.sin(t * 23); tu.flame.scale.set(1, k * (1 - 0.4 * ease((t - FIRE - 0.4) / 0.25)), 1); }
    tu.rocket.position.y = 0.145 + (on ? 0.004 * Math.sin(t * 90) : 0);
    puff.update(t);
    spark.update(t);
  });

  // ---- the flights ----
  const A = { pos: CAM0, look: [0.1, 1.15, -0.8], fov: 40 };
  const open = { name: 'lab: Goddard and the vacuum tank, his paper, the chalk Moon, the vacuum test', from: CUT.lab, to: CUT.office, in: 'cut', mood: WARM, shadow: 7, pace: 'push',
    T: [CUT.lab, 2.6, 5.0, 6.9, 9.2, 11.3, CUT.office],
    pos: [A.pos, [0.07, 1.5, 2.2], [0.06, 1.32, 1.05], [0.07, 1.36, 0.92], [0.14, 2.0, 0.95], [0.45, 1.5, 1.25], [0.45, 1.47, 1.1]],
    look: [A.look, [0.09, 1.12, -0.7], [0.06, 1.02, -0.6], [0.07, 1.06, -0.7], [0.25, 1.75, -2.9], [0.45, 1.15, -0.7], [0.45, 1.14, -0.72]],
    fov: [40, 40, 38, 38, 40, 38, 38], focusOn: [0.1, 1.2, -0.9], K: 30, band: 0.08 };
  const empty = { name: 'lab, 1945: the empty bench at dusk, the yellowed newspaper', from: CUT.empty, to: CUT.pad, in: 'flash', mood: DUSKY, shadow: 7, pace: 'push',
    T: [CUT.empty, W.y1945 + 0.2, W.editorial, CUT.pad],
    pos: [[0.85, 1.7, 2.4], [0.5, 1.55, 1.75], [0.0, 1.38, 1.0], [-0.12, 1.33, 0.85]],
    look: [[0.15, 1.15, -0.9], [0.0, 1.08, -0.7], [-0.36, 0.97, -0.25], [-0.42, 0.95, -0.2]],
    fov: [40, 40, 38, 38], focusOn: [-0.2, 1.0, -0.4], K: 35, band: 0.08 };
  const loop = { name: 'loop: the correction, back into frame 0', from: CUT.back, to: CUT.end, in: 'cut', mood: WARM, shadow: 7, pace: 'push',
    T: [CUT.back, 60.3, 62.4, CUT.end - 1 / 30],
    pos: [[-0.38, 1.34, 0.72], [-0.16, 1.46, 1.75], A.pos, A.pos],
    look: [[-0.44, 0.95, -0.18], [-0.12, 1.08, -0.55], A.look, A.look],
    fov: [38, 39, 40, 40], focusOn: [0.1, 1.2, -0.9], K: 30, band: 0.08 };
  const shots = [open, empty, loop];
  const labels = [
    ['1919', { at: [0.3, TOP + 0.3, -0.05], from: W.y1919, to: W.robert - 0.1, size: 0.06 }],
    ['ROBERT GODDARD', { at: [-0.25, 1.85, GZ], from: W.robert - 0.05, to: W.climb - 0.1, size: 0.05 }],
    ['VACUUM TEST', { at: [TX + 0.05, TOP + 0.78, TZ + 0.1], from: W.vacuum, to: CUT.office - 0.05, size: 0.05, icon: 'tick' }],
    ['1945', { at: [0.05, 1.75, GZ + 0.2], from: W.y1945, to: CUT.pad - 0.05, size: 0.065 }],
    ['CORRECTION, 1969', { at: [-0.46, TOP + 0.32, -0.15], from: W.read + 0.4, to: W.regrets, size: 0.05, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - LENGTH : gt; // the loop shot shows the room just before frame 0
      const late = between(t, CUT.empty, CUT.pad);
      gd.actor.g.visible = !late;
      if (late) stool.position.set(0.85, 0, BZ - 0.12); else stool.position.set(0.9, 0, GZ - 0.18);
      news.userData.mat.color.set(late ? '#e9cf8c' : '#ffffff');
      news.userData.paperMat.color.set(late ? '#dcc58e' : '#efe8d6');
      lampL.intensity = late ? 0 : 1.6;
      lampD2.intensity = late ? 0 : 0.8;
      for (const b of bulbs) b.visible = true;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
void glow; void G; void steel;
