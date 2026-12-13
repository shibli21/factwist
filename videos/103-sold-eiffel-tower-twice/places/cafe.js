// 103 place: a cafe terrace on a Paris pavement, morning (CUT.cafe to CUT.arrive), ONE flight:
//   the paper fills the frame (LA GAZETTE, MAI 1925, TOWER REPAIRS COST A FORTUNE, a rusty tower drawing) -> push to the
//   headline on "fortune" -> the paper folds down onto the table on "con man": Lustig behind it, grinning -> he taps the
//   headline ("read it") and looks across at the forger -> the forger stamps MINISTERE DES POSTES letterhead twice
//   ("print", "letterhead") and the push lands on the stamped sheet.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, at, rbox, cyl, pebbles, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { rubberStamp, inkPad, blackboard, CHALK } from '@kit/toy/furniture.js';
import { paverTex } from '@kit/toy/town.js';
import { makeCast, makeStickman, ease, back } from '@kit/actor';
import { LUSTIG, FORGER, WAITER, paperTex, rustyTowerPicture, letterTex, bistroTable, bistroChair, coffeeCup, cardStand, parisLamp } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const CAFE = { ...sunAt(MOOD.DAY, 22, 36), hazeD: 0.004, exposure: 1.02 };
const TOP = 0.74;
const PAPER = { w: 0.66, h: 0.86 }; // (a toy broadsheet: big enough to hide a stickman's head)
const LX = -0.2, LZ = -0.72; // Lustig's seat (his topper's brim is 0.9 m across: the forger keeps clear of it)
const UP = [LX, 1.2, -0.3], FLAT = [LX, TOP + 0.004, -0.08]; // FLAT: folded in half, the headline up
const DOWN0 = W.conman - 0.2, DOWN1 = W.conman + 0.22;
const LET = [0.36, TOP + 0.008, 0.16], PAD = [0.46, TOP, -0.06];
const FG = [0.78, 0, 0.12]; // the forger's seat
const HIT1 = W.print, HIT2 = W.letterhead - 0.06;

export function buildCafe() {
  const g = new THREE.Group(), timed = [];
  // ---- the pavement and the street edge ----
  g.add(M(new THREE.PlaneGeometry(40, 14), mapped(paverTex('#b9ae9c', 7, [24, 8]), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 4.6], cast: false }));
  g.add(M(rbox(40, 0.14, 0.3, 0.02), matte('#9a9488', 0.8), { at: [0, 0.07, 11.5] }));
  g.add(pebbles([-6, -2, 6, 5], 260, 4, ['#a09684', '#8a8070', '#c2b8a4']));

  // ---- the facade: cream stone, two shop windows, a door, the awning and the sign ----
  const ZW = -2.4;
  const stone = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,120,90,0.35)'; c.lineWidth = 3; for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, { repeat: [5, 3] });
  g.add(M(new THREE.BoxGeometry(14, 7, 0.4), mapped(stone, 0.8), { at: [0, 3.5, ZW - 0.2] }));
  g.add(M(rbox(14, 0.5, 0.2, 0.03), paint('#2f4a3e', { roughness: 0.35 }), { at: [0, 0.25, ZW + 0.05] })); // green base board
  const shop = new THREE.MeshStandardMaterial({ color: '#f6d9a0', emissive: '#f0b860', emissiveIntensity: 0.35, roughness: 0.1 });
  for (const x of [-2.4, 2.6]) {
    g.add(M(rbox(2.4, 2.0, 0.12, 0.02), paint('#2f4a3e', { roughness: 0.3 }), { at: [x, 1.55, ZW + 0.04] }));
    g.add(M(new THREE.PlaneGeometry(2.1, 1.7), shop, { at: [x, 1.55, ZW + 0.105], cast: false }));
    for (let i = 1; i < 3; i++) g.add(M(rbox(0.04, 1.7, 0.04, 0.01), brass(0.3), { at: [x - 1.05 + i * 0.7, 1.55, ZW + 0.12] }));
    // pastries and bottles on a shelf inside the window
    const r = rng(x > 0 ? 3 : 4);
    for (let i = 0; i < 7; i++) g.add(M(cyl(0.05, 0.28 + r() * 0.08, 10), glass(['#3f7a52', '#7a2e2a', '#c9963a'][i % 3], 0.85), { at: [x - 0.9 + i * 0.3, 1.0, ZW + 0.03], cast: false }));
  }
  g.add(M(rbox(1.1, 2.3, 0.1, 0.02), paint('#7a2e2a', { roughness: 0.3 }), { at: [0.1, 1.15, ZW + 0.03] })); // the door
  g.add(M(new THREE.PlaneGeometry(0.7, 1.0), shop, { at: [0.1, 1.55, ZW + 0.085], cast: false }));
  g.add(M(new THREE.SphereGeometry(0.035, 10, 8), brass(0.2), { at: [0.5, 1.1, ZW + 0.1] }));
  // the striped awning, sloping out over the terrace, with a scalloped valance
  const stripes = canvasTex(512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#f4ead2' : '#c23a34'; c.fillRect((i * w) / 16, 0, w / 16, h); } });
  const aw = M(new THREE.PlaneGeometry(9, 1.7), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.7, side: THREE.DoubleSide }), { at: [0.1, 2.95, ZW + 0.8], rot: [-Math.PI / 2 + 0.42, 0, 0] });
  g.add(aw);
  for (let i = 0; i < 18; i++) { const sc = M(new THREE.CircleGeometry(0.25, 12, Math.PI, Math.PI), new THREE.MeshStandardMaterial({ color: i % 2 ? '#f4ead2' : '#c23a34', roughness: 0.7, side: THREE.DoubleSide }), { at: [-4.15 + i * 0.5, 2.62, ZW + 1.58], cast: false }); sc.userData.floats = true; g.add(sc); }
  g.add(M(new THREE.PlaneGeometry(4.2, 0.6), mapped(signTex(['CAFÉ DU MATIN'], { w: 1024, h: 140, bg: '#1f3a30', fg: '#f2c76a', border: '#c9963a', font: 'Georgia, serif' }), 0.4), { at: [0.1, 3.75, ZW + 0.02], cast: false }));
  // planters with bay trees either side of the door, a chalk menu board
  for (const x of [-1.0, 1.25]) {
    g.add(M(rbox(0.42, 0.42, 0.42, 0.03), paint('#2f4a3e', { roughness: 0.3 }), { at: [x, 0.21, ZW + 0.4] }));
    g.add(M(cyl(0.02, 0.6, 8), matte('#5a3a22'), { at: [x, 0.7, ZW + 0.4] }));
    g.add(M(new THREE.SphereGeometry(0.34, 16, 12), paint('#4f7a3a', { roughness: 0.6 }), { at: [x, 1.25, ZW + 0.4] }));
  }
  const menu = blackboard({ w: 0.6, h: 0.8, draw: (c, w, h) => { c.fillStyle = '#f4f0e6'; c.textAlign = 'center'; c.font = `bold 46px ${CHALK}`; c.fillText('CAFÉ', w / 2, h * 0.25); c.fillText('30 c', w / 2, h * 0.45); c.font = `34px ${CHALK}`; c.fillText('CROISSANT', w / 2, h * 0.65); c.fillText('20 c', w / 2, h * 0.82); } });
  menu.position.set(-2.1, 0.62, -1.1); menu.rotation.set(-0.15, 0.35, 0);
  g.add(menu);
  for (const s of [-1, 1]) g.add(M(rbox(0.04, 1.1, 0.04, 0.01), matte('#6a4a2e'), { at: [-2.1 + s * 0.26 * Math.cos(0.35), 0.55, -1.1 - s * 0.26 * Math.sin(0.35) + 0.05], rot: [-0.15, 0, 0] }));
  const lamp = parisLamp(3.6, false); at(lamp, 2.9, 0, 1.4); g.add(lamp);

  // ---- the terrace: our table and two more ----
  const table = bistroTable({ r: 0.56 }); g.add(table);
  const ch1 = bistroChair(); at(ch1, LX, 0, LZ - 0.02); g.add(ch1);
  const ch2 = bistroChair({ color: '#4a2c1a' }); at(ch2, FG[0], 0, FG[2], -0.95); g.add(ch2);
  for (const [x, z, ry] of [[-1.55, 0.5, 0.4], [1.75, -0.75, -0.3]]) {
    g.add(at(bistroTable(), x, 0, z));
    g.add(at(bistroChair(), x - 0.05, 0, z - 0.6, ry * 0.3));
    g.add(at(bistroChair({ color: '#4a2c1a' }), x + 0.55, 0, z + 0.1, -1.4));
    g.add(at(coffeeCup(), x + 0.1, TOP, z + 0.05));
  }
  g.add(at(cardStand(signTex(['MENU'], { w: 256, h: 340, bg: '#f4ead2', fg: '#7a2e2a', font: 'Georgia, serif' }), 0.12, 0.16), -1.6, TOP, 0.4));
  g.add(at(coffeeCup(), -0.4, TOP, 0.2), at(coffeeCup('#e8dcc0'), 0.18, TOP, -0.36));
  // a sugar bowl and a croissant on a plate
  g.add(M(cyl(0.035, 0.05, 16), paint('#f4efe2', { roughness: 0.15 }), { at: [-0.3, TOP + 0.025, 0.36] }));
  g.add(M(cyl(0.08, 0.008, 24), paint('#f4efe2', { roughness: 0.15 }), { at: [0.06, TOP + 0.004, 0.36] }));
  g.add(M(new THREE.TorusGeometry(0.035, 0.022, 8, 16, Math.PI * 1.3), paint('#d99a48', { roughness: 0.5 }), { at: [0.06, TOP + 0.03, 0.36], rot: [Math.PI / 2, 0, 0.6] }));

  // ---- the paper ----
  const ptex = paperTex({ mast: 'LA GAZETTE', head: 'TOWER REPAIRS|COST A FORTUNE', sub: 'Paris, mai 1925', seed: 5, picture: rustyTowerPicture });
  const paper = new THREE.Group();
  const pm = new THREE.MeshStandardMaterial({ map: ptex, roughness: 0.85, side: THREE.DoubleSide });
  const sheetM = M(new THREE.PlaneGeometry(PAPER.w, PAPER.h), pm, { cast: false });
  sheetM.position.y = PAPER.h / 2; // the group's origin is the paper's bottom edge
  paper.userData.floats = true; // (held up in his hands)
  paper.traverse((o) => { o.userData.carried = true; });
  paper.add(sheetM);
  // folded in half (the top half, with the headline): it takes the full sheet's place while the paper swings down
  const halfG = new THREE.PlaneGeometry(PAPER.w, PAPER.h / 2);
  const uv = halfG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 0.5 + uv.getY(i) * 0.5);
  const halfM = M(halfG, pm, { cast: false });
  halfM.position.y = PAPER.h / 4;
  paper.add(halfM);
  g.add(paper);
  const sway = (t) => 0.01 * Math.sin(t * 1.7);
  const paperAt = (t) => {
    const k = ease((t - DOWN0) / (DOWN1 - DOWN0));
    // up: bottom edge at UP - h/2, facing +z; down: lying flat with its top toward -z, bottom edge toward +z
    const bUp = [UP[0], UP[1] - PAPER.h / 2, UP[2]], bFlat = [FLAT[0], FLAT[1], FLAT[2] + PAPER.h / 4];
    return { p: [bUp[0] + (bFlat[0] - bUp[0]) * k, bUp[1] + (bFlat[1] - bUp[1]) * k + 0.12 * Math.sin(Math.PI * k), bUp[2] + (bFlat[2] - bUp[2]) * k], rx: -Math.PI / 2 * k, sw: sway(t) * (1 - k) };
  };
  timed.push((t) => { const s = paperAt(t); paper.position.set(...s.p); paper.rotation.set(s.rx, 0, s.sw); const half = t > DOWN0 + 0.45 * (DOWN1 - DOWN0); sheetM.visible = !half; halfM.visible = half; });
  // the paper's side edges while it is up, for his hands
  const edge = (side) => (t) => { const s = paperAt(t); return [LX + side * (PAPER.w / 2 - 0.02), s.p[1] + PAPER.h * 0.45, s.p[2] - 0.03]; };

  // ---- the letterhead, the ink pad, the stamp ----
  const letter = M(new THREE.PlaneGeometry(0.26, 0.35).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: letterTex(3, false), roughness: 0.8 }), { cast: false });
  letter.position.set(...LET); letter.rotation.y = 0.25;
  g.add(letter);
  const mark = M(new THREE.PlaneGeometry(0.13, 0.13).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(200,40,40,0.9)'; c.lineWidth = 8; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(64, 64, 40, 0, 7); c.stroke(); c.fillStyle = 'rgba(200,40,40,0.9)'; c.font = 'bold 20px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OFFICIEL', 64, 66); }) }), { cast: false });
  const MARK = [LET[0] + 0.03, LET[1] + 0.0015, LET[2] + 0.08];
  mark.position.set(...MARK); mark.rotation.y = 0.25 - 0.2;
  g.add(mark);
  const pad = inkPad(0.12, 0.08); at(pad, PAD[0], PAD[1], PAD[2], 0.3); g.add(pad);
  const stamp = rubberStamp({ w: 0.14, d: 0.08 }); g.add(stamp);
  stamp.traverse((o) => { o.userData.floats = true; o.userData.carried = true; }); // (in the forger's hand: lifted, and not a surface his hand stops on)
  const PADTOP = [PAD[0], PAD[1] + 0.032, PAD[2]];
  const ABOVE = (y) => [MARK[0], MARK[1] + y, MARK[2]];
  const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const stampAt = (t) => {
    const L0 = HIT1 - 0.55, L1 = HIT1 - 0.2;
    if (t < L0) return PADTOP;
    if (t < L1) { const k = ease((t - L0) / (L1 - L0)); const p = lerp3(PADTOP, ABOVE(0.14), k); p[1] += 0.08 * Math.sin(Math.PI * k); return p; }
    const hop = (a, b, y) => (t >= a && t < b ? Math.sin(Math.PI * ((t - a) / (b - a))) * y : 0);
    if (t < HIT1) return ABOVE(0.14 * (1 - ease((t - L1) / (HIT1 - L1))));
    if (t < HIT2) return ABOVE(hop(HIT1, HIT2, 0.13));
    return ABOVE(0.16 * ease((t - HIT2) / 0.35));
  };
  timed.push((t) => { stamp.position.set(...stampAt(t)); stamp.rotation.y = 0.25; mark.visible = t >= HIT1; });
  const grip = (t) => { const p = stampAt(t); return [p[0] + 0.02, p[1] + 0.19, p[2]]; }; // (the knob, on his side)

  // ---- the cast ----
  const cast = makeCast(g);
  const lus = cast.add('lustig', makeStickman(LUSTIG), { at: [LX, 0, LZ], yaw: 0, face: 'smug' });
  const forger = cast.add('forger', makeStickman(FORGER), { at: FG, yaw: -0.95, face: 'calm' });
  const waiter = cast.add('waiter', makeStickman(WAITER), { at: [-3.6, 0, -1.5], yaw: Math.PI / 2, face: 'calm' });
  lus.at(-5).sit({ seat: 0.45, lean: 0.05 });
  forger.at(-5).sit({ seat: 0.45, lean: 0.12 });
  // he holds the paper up, then lowers it onto the table
  lus.at(-1).reach(edge(1), { hand: 'L', hold: DOWN0 + 1 }).reach(edge(-1), { hand: 'R', hold: DOWN0 + 1 });
  lus.at(DOWN1 + 0.05).face('smug').lookAt([0.6, 1.4, 3.4], { dur: 1.0 });
  lus.at(W.lustig).face('laugh', 0.4);
  lus.at(W.read - 0.25).point([LX - 0.02, TOP + 0.03, -0.28], { hand: 'R', hold: 0.7 });
  lus.at(W.hired - 0.1).lookAt([FG[0], 1.15, FG[2]], { dur: 1.3 }).face('smug');
  lus.at(W.forger + 0.3).lookAt([0.3, 1.4, 3.4], { dur: 1.4 });
  lus.at(W.letterhead + 0.1).lookAt([0.6, 1.4, 3.4], { dur: 1.2 }).face('smug');
  forger.at(-1).lookAt([LX, 1.2, LZ + 0.1]);
  forger.at(W.hired + 0.05).face('smug').nod(1);
  forger.at(HIT1 - 1.05).reach(grip, { hand: 'R', hold: HIT2 - HIT1 + 1.7 }).lookAt([MARK[0], TOP, MARK[2]], { dur: 1.6 });
  // the waiter passes behind with a tray of cups
  const tray = new THREE.Group();
  tray.add(M(cyl(0.17, 0.012, 24), brass(0.2), { at: [0, 0, 0] }), at(coffeeCup(), -0.05, 0.006, 0.03), at(coffeeCup(), 0.06, 0.006, -0.04));
  g.add(tray);
  waiter.at(-1).hold(tray, { hand: 'L', grip: { pos: [0, 0.06, 0.05], rot: [-Math.PI / 2, 0, 0] }, carry: [0.55, -0.05, 0.7] });
  waiter.at(W.lustig - 0.2).walkTo([-1.35, 0, -1.5], { speed: 1.0, yaw: 0.35 }).face('smug');

  timed.push((t) => cast.update(t));

  const shots = [
    { name: 'cafe: the paper, the fortune, Lustig grins, the forger stamps the letterhead', from: CUT.cafe, to: CUT.arrive, in: 'cut', mood: CAFE, shadow: 7, pace: 'push', drift: 0.04,
      tight: true, // (the opening frames the paper close; his head is behind it. Later landings are framed at 3.5 m and more)
      T: [CUT.cafe, W.fortune, W.lustig, W.forger, W.letterhead + 0.1, CUT.arrive],
      pos: [[-0.1, 1.3, 2.25], [-0.18, 1.34, 1.75], [-0.5, 1.6, 3.7], [-0.1, 1.68, 3.6], [0.15, 1.75, 3.25], [0.16, 1.74, 3.1]],
      look: [[LX, 1.2, -0.3], [LX, 1.36, -0.3], [-0.05, 1.05, -0.3], [0.2, 0.98, -0.05], [0.24, 0.92, 0.05], [0.24, 0.91, 0.06]],
      fov: [40, 40, 40, 38, 38, 38], focus: [2.55, 2.05, 4.0, 3.75, 3.3, 3.15], K: 30, band: 0.05 },
  ];
  return { g, cast, casts: [cast], shots, update(t) { for (const f of timed) f(t); } };
}
