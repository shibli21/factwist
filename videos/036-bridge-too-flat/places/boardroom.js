// 036 place: the GREAT WESTERN RAILWAY BOARDROOM, a panelled room in the afternoon. ONE flight (CUT.s4): three
// directors round a model of the flat arch; one shakes his head at the shape, the chairman taps the timber under it:
// "Leave the timber in."
// Local space: floor y = 0, back wall at z = -3.2, side walls at x = -4.2 and +4.2, the camera at +z (no fourth wall).
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { fire } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { archModel } from '../props.js';
import { DIRECTORS_IN, DIRECTORS } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const ROOM = { ...MOOD.ROOM, sunDir: dir(24, 46), sun: '#ffd9a6', sunI: 2.6, envI: 1.0, haze: '#c9a57c', hazeD: 0.01, charTint: '#fff4de', charShadow: [0.8, 0.76, 0.78], bloom: 0.55 };
const ZB = -3.2, XW = 4.2, H = 3.8;

function wallpaper() {
  const r = rng(5);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#4e6a52'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) { c.fillStyle = 'rgba(255,240,200,0.06)'; c.fillRect(x, 0, 30, h); }
    c.fillStyle = 'rgba(235,215,160,0.16)';
    for (let y = 32; y < h; y += 96) for (let x = 32; x < w; x += 128) {
      const ox = (Math.floor(y / 96) % 2) * 64;
      c.beginPath(); c.ellipse(x + ox, y, 14, 26, 0, 0, 6.283); c.fill();
      c.beginPath(); c.ellipse(x + ox, y + 30, 6, 10, 0, 0, 6.283); c.fill();
    }
    for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(20,30,20,${r() * 0.05})`; c.fillRect(r() * w, r() * h, 3, 3); }
  }, { repeat: [3, 1.5] });
}
function mapTex() {
  return canvasTex(768, 480, (c, w, h) => {
    c.fillStyle = '#ece0c2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7a5a3a'; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, h - 24);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = `46px ${F.HEAVY}`;
    c.fillText('GREAT WESTERN RAILWAY', w / 2, 74);
    c.strokeStyle = '#4f7d8a'; c.lineWidth = 10; c.beginPath(); c.moveTo(60, 300); c.bezierCurveTo(200, 250, 330, 360, 420, 300); c.bezierCurveTo(520, 240, 620, 330, 720, 280); c.stroke(); // the Thames
    c.strokeStyle = '#2a2430'; c.lineWidth = 7; c.setLineDash([22, 10]); c.beginPath(); c.moveTo(80, 220); c.lineTo(700, 230); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#b3262a';
    for (const [x, y, t] of [[90, 220, 'LONDON'], [410, 226, 'MAIDENHEAD'], [690, 230, 'BRISTOL']]) { c.beginPath(); c.arc(x, y, 12, 0, 6.283); c.fill(); c.fillStyle = '#2a2430'; c.font = `30px ${F.HEAVY}`; c.fillText(t, x, y - 26); c.fillStyle = '#b3262a'; }
  });
}
function engineering() { // a framed elevation drawing of a flat arch
  return (c, w, h) => {
    c.fillStyle = '#dfe6ee'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#25406a'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(20, h * 0.75); c.lineTo(w * 0.18, h * 0.75); c.ellipse(w / 2, h * 0.75, w * 0.32, h * 0.18, 0, Math.PI, 0); c.lineTo(w - 20, h * 0.75); c.stroke();
    c.beginPath(); c.moveTo(20, h * 0.42); c.lineTo(w - 20, h * 0.42); c.stroke();
    for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(w * 0.22 + i * w * 0.07, h * 0.75); c.lineTo(w * 0.22 + i * w * 0.07, h * 0.9); c.stroke(); }
  };
}

export function buildBoardroom() {
  const g = new THREE.Group(), timed = [];
  // ---- the room ----
  const floor = M(new THREE.PlaneGeometry(9, 9), new THREE.MeshPhysicalMaterial({ map: F.parquetTex('#8a5a32', 3), roughness: 0.35, clearcoat: 0.6 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.3], cast: false });
  floor.material.map.repeat.set(4, 4);
  g.add(floor);
  const wp = mapped(wallpaper(), 0.9);
  const panel = F.wood(F.WALNUT, 7, 0.5, 0.4);
  g.add(M(new THREE.BoxGeometry(2 * XW, H, 0.24), wp, { at: [0, H / 2, ZB - 0.12] }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.24, H, 8), wp, { at: [s * (XW + 0.12), H / 2, 0.8] }));
  // dado panelling, chair rail, skirting and cornice on all three walls
  g.add(M(rbox(2 * XW, 1.0, 0.06, 0.01), panel, { at: [0, 0.5, ZB + 0.03] }), M(rbox(2 * XW, 0.07, 0.1, 0.02), panel, { at: [0, 1.02, ZB + 0.05] }), M(rbox(2 * XW, 0.2, 0.12, 0.03), matte('#e9dcc0', 0.6), { at: [0, H - 0.1, ZB + 0.06] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.06, 1.0, 8, 0.01), panel, { at: [s * (XW - 0.03), 0.5, 0.8] }), M(rbox(0.1, 0.07, 8, 0.02), panel, { at: [s * (XW - 0.05), 1.02, 0.8] }), M(rbox(0.12, 0.2, 8, 0.03), matte('#e9dcc0', 0.6), { at: [s * (XW - 0.06), H - 0.1, 0.8] }));
  for (let i = 0; i < 9; i++) g.add(M(rbox(0.7, 0.62, 0.02, 0.01), F.wood(F.WALNUT, 8, 0.45, 0.5), { at: [-XW + 0.6 + i * 0.88, 0.5, ZB + 0.07] })); // raised panels
  g.add(M(new THREE.PlaneGeometry(2 * XW, 8), matte('#efe6d0', 0.9), { rot: [Math.PI / 2, 0, 0], at: [0, H, 0.8], cast: false })); // ceiling
  // back wall: two sash windows with the light outside, the line map between them under a gilt name board
  for (const x of [-2.6, 2.6]) {
    const w = F.sashWindow({ w: 1.3, sill: 1.0, top: 3.0, blind: 2.6, curtain: '#6e3632' });
    at(w, x, 0, ZB);
    g.add(w);
    g.add(M(new THREE.PlaneGeometry(1.3, 2.0), new THREE.MeshBasicMaterial({ color: '#f4e2bd', fog: false }), { at: [x, 2.0, ZB - 0.4], cast: false }));
  }
  const map = F.framed(1.7, 1.06, (c, w, h) => { const t = mapTex().image; c.drawImage(t, 0, 0, w, h); }, { gilt: true });
  at(map, 0, 2.1, ZB + 0.01);
  g.add(map);
  g.add(M(new THREE.PlaneGeometry(2.6, 0.36), mapped(signTex(['GREAT WESTERN RAILWAY'], { w: 1024, h: 140, bg: '#2a2026', fg: '#f6c35a', border: '#f6c35a' }), 0.4, { metalness: 0.2 }), { at: [0, 3.1, ZB + 0.02], cast: false }));
  // sideboard under the map with a decanter, glasses and a clock
  const sb = new THREE.Group();
  sb.add(M(rbox(1.8, 0.86, 0.5, 0.02), F.wood(F.WALNUT, 11), { at: [0, 0.43, 0] }), M(rbox(1.9, 0.05, 0.56, 0.012), F.wood(F.WALNUT, 12), { at: [0, 0.885, 0] }));
  for (const x of [-0.6, 0, 0.6]) sb.add(M(rbox(0.5, 0.6, 0.02, 0.01), F.wood(F.WALNUT, 13), { at: [x, 0.42, 0.26] }), M(cyl(0.02, 0.03, 10), brass(0.2), { at: [x + 0.18, 0.5, 0.28], rot: [Math.PI / 2, 0, 0] }));
  sb.add(M(lathe([[0, 0], [0.08, 0], [0.09, 0.08], [0.05, 0.2], [0.025, 0.26], [0.03, 0.3], [0, 0.3]], 20), new THREE.MeshPhysicalMaterial({ color: '#c98a4a', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.75 }), { at: [-0.5, 0.91, 0] }));
  for (const x of [-0.3, -0.2]) sb.add(M(lathe([[0, 0], [0.03, 0], [0.01, 0.02], [0.01, 0.06], [0.035, 0.1], [0, 0.1]], 14), matte('#dfeef2', 0.1), { at: [x, 0.91, 0.05] }));
  const mantelClock = F.wallClock(0.13);
  at(mantelClock, 0.55, 1.05, 0.0);
  sb.add(mantelClock, M(rbox(0.34, 0.3, 0.12, 0.03), F.wood(F.EBONY, 14), { at: [0.55, 1.05, -0.07] }));
  at(sb, 0, 0, ZB + 0.3);
  g.add(sb);
  // left wall: fireplace with a fire and a painting of an engine over it
  const fp = new THREE.Group();
  fp.add(M(rbox(1.6, 1.2, 0.4, 0.02), matte('#e6dccb', 0.5), { at: [0, 0.6, 0] }), M(rbox(1.8, 0.08, 0.5, 0.02), matte('#efe6d6', 0.4), { at: [0, 1.24, 0.03] }));
  fp.add(M(rbox(0.9, 0.8, 0.42, 0.02), matte('#1a1618', 0.9), { at: [0, 0.4, 0.02] }));
  for (const x of [-0.25, 0, 0.25]) fp.add(M(cyl(0.05, 0.4, 8), matte('#4a3020', 0.9), { at: [x, 0.12, 0.1], rot: [0, 0, Math.PI / 2 + 0.2] }));
  for (const x of [-0.55, 0.55]) fp.add(M(lathe([[0.04, 0], [0.04, 0.02], [0.012, 0.04], [0.012, 0.2], [0.03, 0.22], [0, 0.22]], 14), brass(0.2), { at: [x, 1.28, 0] }), M(cyl(0.018, 0.12, 8), matte('#f4efe2', 0.5), { at: [x, 1.56, 0] }), M(new THREE.SphereGeometry(0.02, 8, 6), glow('#ffb45a', 3), { at: [x, 1.64, 0], cast: false }));
  const pic = F.framed(1.0, 0.7, (c, w, h) => { c.fillStyle = '#9fb7c6'; c.fillRect(0, 0, w, h); c.fillStyle = '#5d7a44'; c.fillRect(0, h * 0.68, w, h); c.fillStyle = '#2f6b3a'; c.fillRect(w * 0.3, h * 0.45, w * 0.36, h * 0.18); c.fillStyle = '#1d1c22'; c.fillRect(w * 0.6, h * 0.3, w * 0.04, h * 0.18); c.beginPath(); c.arc(w * 0.42, h * 0.66, h * 0.08, 0, 6.283); c.fill(); c.fillStyle = 'rgba(240,240,240,0.8)'; c.beginPath(); c.arc(w * 0.68, h * 0.22, h * 0.07, 0, 6.283); c.arc(w * 0.76, h * 0.17, h * 0.06, 0, 6.283); c.fill(); }, { gilt: true });
  at(pic, 0, 2.1, -0.2);
  fp.add(pic);
  at(fp, -XW + 0.2, 0, -1.2, Math.PI / 2);
  g.add(fp);
  const flame = fire({ at: [-XW + 0.45, 0.2, -1.2], size: 0.32, smoke: false, seed: 4 });
  g.add(flame.g);
  // right wall: a bookcase, the coat stand with the directors' top hats, a wall clock, an engineering drawing
  g.add(at(F.bookcase({ w: 1.5, h: 2.3, seed: 6 }), XW - 0.2, 0, -1.6, -Math.PI / 2));
  const clock = F.wallClock(0.24);
  at(clock, XW - 0.02, 2.75, 0.2, -Math.PI / 2);
  g.add(clock);
  const draw = F.framed(1.1, 0.6, engineering(), {});
  at(draw, XW - 0.02, 2.0, 0.6, -Math.PI / 2);
  g.add(draw);
  const stand = F.coatStand({ coat: '#3a3438', scarf: '#7a2a32', hat: '#1d1c24' });
  at(stand, XW - 0.45, 0, 1.6);
  g.add(stand);
  g.add(at(F.rug(4.2, 3.0, { seed: 4, field: '#6a2a2a', border: '#27344f' }), 0, 0.002, 0.0));
  g.add(at(F.globe({ r: 0.22 }), -3.3, 0, 1.4), at(F.wasteBasket({ seed: 3 }), 3.2, 0, -0.4));

  // ---- the table and what is on it ----
  const TY = 0.82;
  const tbl = new THREE.Group();
  tbl.add(M(rbox(2.6, 0.07, 1.0, 0.02), F.wood(F.WALNUT, 21), { at: [0, TY - 0.035, 0] }));
  tbl.add(M(new THREE.PlaneGeometry(2.3, 0.75), mapped(F.leatherTex('#2f5a3b', 4, '#c9a24a'), 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, TY + 0.002, 0], cast: false }));
  for (const x of [-1.15, 1.15]) for (const z of [-0.38, 0.38]) tbl.add(M(lathe([[0.05, 0], [0.06, 0.06], [0.035, 0.12], [0.05, 0.3], [0.03, 0.55], [0.045, 0.7], [0.04, TY - 0.07], [0, TY - 0.07]], 14), F.wood(F.WALNUT, 22), { at: [x, 0, z] }));
  tbl.position.z = 0.05;
  g.add(tbl);
  const model = archModel();
  at(model, 0.5, TY, 0.3, -0.25);
  model.scale.setScalar(0.72);
  g.add(model);
  model.updateMatrix();
  const MODEL_C = new THREE.Vector3(0, 0.2, 0).applyMatrix4(model.matrix).toArray();
  g.add(at(F.paperStack({ w: 0.3, d: 0.4, h: 0.04, seed: 3 }), -0.98, TY, 0.2, 0.3), at(F.paperStack({ w: 0.3, d: 0.4, h: 0.06, seed: 5 }), 0.98, TY, -0.1, -0.2));
  g.add(at(F.inkwell(), -0.85, TY, -0.2), at(F.fountainPen(), -0.72, TY + 0.01, -0.12, 0.8));
  for (const x of [-1.05, 1.05]) g.add(at(G(M(lathe([[0.05, 0], [0.05, 0.02], [0.015, 0.04], [0.015, 0.2], [0.035, 0.22], [0, 0.22]], 14), brass(0.2)), M(cyl(0.016, 0.14, 8), matte('#f4efe2', 0.5), { at: [0, 0.29, 0] }), M(new THREE.SphereGeometry(0.02, 8, 6), glow('#ffb45a', 3), { at: [0, 0.37, 0], cast: false })), x, TY, -0.25));
  for (const [x, z, ry] of [[-1.7, -0.9, 0.5], [1.75, 0.4, -1.4]]) g.add(at(F.sideChair({ base: F.WALNUT, pad: '#2f4a3b' }), x, 0, z, ry));
  const drawing = F.card(canvasTex(512, 300, engineering()), 0.6, 0.36, { flat: true });
  drawing.position.set(0.85, TY + 0.004, 0.3); drawing.rotation.z = 0.15;
  g.add(drawing);

  // ---- the directors ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const MODEL_T = new THREE.Vector3(...model.userData.timber).applyMatrix4(model.matrix).toArray(); // the timber under the model arch
  const chair = add('chair', DIRECTORS_IN[0], { at: [-0.05, 0, -0.62], yaw: 0.15, face: 'stern' });
  const d1 = add('d1', DIRECTORS_IN[1], { at: [-0.64, 0, -0.8], yaw: 0.45, face: 'stern' });
  const d2 = add('d2', DIRECTORS_IN[2], { at: [0.74, 0, -0.86], yaw: -0.4, face: 'calm' });
  chair.at(CUT.s4 - 1).lookAt(MODEL_C).after(W.shape - CUT.s4 + 0.6).lookAt([0.3, 1.75, 4.0], { dur: 2.2 });
  d1.at(CUT.s4 - 1).lookAt(MODEL_C).after(W.trust - CUT.s4 + 0.9).shakeHead(2).face('worried');
  d2.at(W.shape - 0.5).point(MODEL_C, { hand: 'R', hold: 1.2 }).lookAt(MODEL_C, { dur: 1.4 });
  chair.at(W.leave - 0.1).point(MODEL_T, { hand: 'R', hold: 1.5 });
  chair.at(W.leave - 0.05).says(1.35);
  chair.at(W.leave - 0.3).face('stern');
  d1.at(W.said - 0.2).nod(2).face('stern');
  d2.at(W.said - 0.1).nod(2).face('smug');

  const shots = [
    { name: 'boardroom: the directors did not trust the shape; leave the timber in', from: CUT.s4, to: CUT.s5, in: 'whip', mood: ROOM, shadow: 9,
      T: [CUT.s4, W.shape, W.timber, CUT.s5],
      pos: [[0.95, 2.05, 5.1], [0.65, 2.0, 4.75], [0.4, 1.95, 4.5], [0.3, 1.92, 4.4]],
      look: [[0.0, 1.42, -0.5], [0.0, 1.42, -0.55], [0.0, 1.44, -0.6], [0.0, 1.45, -0.62]],
      fov: [34, 34, 34, 34], focus: [5.7, 5.35, 5.1, 5.0], K: 60, band: 0.05 },
  ];
  const labels = [
    ['DIRECTORS', { at: [-0.3, 2.45, -0.8], from: W.directors, to: W.leave - 0.1, size: 0.045 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      flame.update(t);
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
